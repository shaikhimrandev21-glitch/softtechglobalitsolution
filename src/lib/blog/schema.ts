import { z } from 'zod';
export const CATEGORIES = ['Digital Marketing','Website Development','Search Engine Optimisation','Social Media Marketing','Paid Advertising','PPC Consulting','Lead Generation','Graphic Design','Logo Design & Branding','Email Marketing','YouTube Marketing','Google Business Profile','Content Marketing','WhatsApp Marketing','Online Reputation','IT Solutions'] as const;
export interface ContentNode { type: string; text?: string | undefined; attrs?: Record<string, unknown> | undefined; marks?: {type:string;attrs?: Record<string,unknown> | undefined}[] | undefined; content?: ContentNode[] | undefined; }
const nodeSchema: z.ZodType<ContentNode> = z.lazy(() => z.object({
 type:z.enum(['doc','paragraph','text','heading','bulletList','orderedList','listItem','blockquote','codeBlock','hardBreak','horizontalRule','image','video']),
 text:z.string().max(100000).optional(),
 attrs:z.object({level:z.number().int().min(1).max(3).optional(),mediaId:z.uuid().optional(),youtubeId:z.string().regex(/^[a-zA-Z0-9_-]{11}$/).optional(),src:z.string().max(2048).nullable().optional(),alt:z.string().max(500).nullable().optional(),title:z.string().max(500).nullable().optional(),start:z.number().int().optional(),language:z.string().nullable().optional()}).optional(),
 marks:z.array(z.object({type:z.enum(['bold','italic','strike','code','underline','link']),attrs:z.object({href:z.string().max(2048).optional(),target:z.string().nullable().optional(),rel:z.string().nullable().optional(),class:z.string().nullable().optional()}).optional()})).optional(),
 content:z.array(nodeSchema).max(2000).optional(),
}));
export const articleSchema=z.object({
 id:z.uuid().optional(),title:z.string().trim().min(3).max(200),slug:z.string().min(1).max(200).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
 author:z.string().max(100),category:z.enum(CATEGORIES),excerpt:z.string().max(1000),content:nodeSchema,
 featured_media_id:z.uuid().nullable(),video_media_id:z.uuid().nullable(),video_youtube_url:z.string().max(2048),legacy_image:z.string().max(2048).nullable(),image_alt:z.string().max(500),video_title:z.string().max(200),video_description:z.string().max(1000),meta_title:z.string().max(200),meta_description:z.string().max(500),publish_at:z.iso.datetime({offset:true}),status:z.enum(['draft','published']),
}).superRefine((value,ctx)=>{
 if(value.content.type!=='doc') ctx.addIssue({code:'custom',message:'Article must be a document',path:['content']});
 if(value.video_youtube_url && !isYouTubeUrl(value.video_youtube_url)) ctx.addIssue({code:'custom',message:'Enter a valid YouTube URL.',path:['video_youtube_url']});
 if(JSON.stringify(value.content).length>1000000) ctx.addIssue({code:'custom',message:'Article is too large',path:['content']});
 if(value.status==='published' && (!value.excerpt.trim() || !hasText(value.content))) ctx.addIssue({code:'custom',message:'Add an excerpt and article content before publishing.'});
});
export type ArticleInput=z.infer<typeof articleSchema>;
export function hasText(node:ContentNode):boolean {return Boolean(node.text?.trim()) || Boolean(node.content?.some(hasText));}
export function slugify(title:string){return title.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
export function isPublic(status:string,publishAt:string,now=new Date()){return status==='published' && new Date(publishAt).getTime()<=now.getTime();}
export function safeHref(value:unknown){return typeof value==='string' && /^(https?:\/\/|mailto:|tel:)/i.test(value)?value:undefined;}
export function mediaIds(node:ContentNode):string[]{const own=(node.type==='image'||node.type==='video')&& typeof node.attrs?.['mediaId']==='string'?[node.attrs['mediaId']]:[];return [...own,...(node.content??[]).flatMap(mediaIds)];}
export const MEDIA_TYPES={'image/jpeg':{kind:'image',ext:'jpg',limit:10*1024*1024},'image/png':{kind:'image',ext:'png',limit:10*1024*1024},'image/webp':{kind:'image',ext:'webp',limit:10*1024*1024},'video/mp4':{kind:'video',ext:'mp4',limit:100*1024*1024},'video/webm':{kind:'video',ext:'webm',limit:100*1024*1024}} as const;

export const YOUTUBE_URL_REGEX = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch|embed|shorts|live)|youtu\.be\/)/i;

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\.|^m\./i, '').toLowerCase();
  let candidate: string | null = null;
  if (host === 'youtu.be') {
    candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') {
      candidate = parsed.searchParams.get('v');
    } else {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
        candidate = parts[1] ?? null;
      }
    }
  }
  return candidate && /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

export function isYouTubeUrl(url: string): boolean {
  return Boolean(extractYouTubeId(url));
}

export function validateMedia(type:string,size:number,bytes?:Uint8Array){
 const spec=MEDIA_TYPES[type as keyof typeof MEDIA_TYPES];
 if(!spec) throw new Error('Use JPG, PNG, WEBP, MP4 or WEBM files.');
 if(size<=0 || size>spec.limit) throw new Error(`Maximum ${spec.kind} size is ${spec.limit/1024/1024} MB.`);
 if(bytes){const str=(start:number,end:number)=>String.fromCharCode(...bytes.slice(start,end));
 const valid=type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:type==='image/png'?bytes[0]===137&&str(1,4)==='PNG':type==='image/webp'?str(0,4)==='RIFF'&&str(8,12)==='WEBP':type==='video/mp4'?str(4,8)==='ftyp':bytes[0]===26&&bytes[1]===69&&bytes[2]===223&&bytes[3]===163;
 if(!valid) throw new Error('The file contents do not match its file type.');}
 return spec;
}
export const publicMediaUrl=(id:string)=>`/api/public/media/${id}`;
export const EMPTY_CONTENT:ContentNode={type:'doc',content:[{type:'paragraph'}]};

export interface PublicMediaItem {
  id: string;
  kind: 'image' | 'video';
  url: string;
  label: string;
  created_at: string;
  youtube_id?: string;
  thumbnail?: string;
}
