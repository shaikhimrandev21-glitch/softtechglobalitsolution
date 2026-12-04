import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Blog } from '@/lib/blog/types';
import { articleSchema, extractYouTubeId, publicMediaUrl, safeHref, type ContentNode } from '@/lib/blog/schema';
import { CONTACT } from '@/lib/site-data';
export const coverUrl = (b: Pick<Blog,'featured_media_id'|'legacy_image'>) => b.featured_media_id ? publicMediaUrl(b.featured_media_id) : b.legacy_image;
const fallbackCover = (category: string) => {
 const value=category.toLowerCase();
 if(value.includes('website'))return '/img/blog-website-development.jpg';
 if(value.includes('digital')||value.includes('marketing'))return '/img/blog-digital-marketing.jpg';
 return '/img/blog-it-services.jpg';
};
export const dateLabel = (v:string) => new Date(v).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'});
export function BlogCard({blog}: {blog:Blog}) {
 const image=coverUrl(blog);
 return <article className="group overflow-hidden rounded-lg border border-border bg-card">
  <Link to="/blog/$slug" params={{slug:blog.slug}} className="block">{image ? <img src={image} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=fallbackCover(blog.category);}} alt={blog.image_alt || blog.title} loading="lazy" className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"/> : <div className="flex aspect-video items-center justify-center bg-secondary font-display text-2xl text-primary">SoftTech Global</div>}
  <div className="p-6"><p className="text-xs font-semibold uppercase tracking-wide text-primary">{blog.category}</p><h2 className="mt-3 break-words text-xl font-bold">{blog.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{blog.excerpt}</p><div className="mt-6 flex items-center justify-between gap-3 text-xs text-muted-foreground"><span>{dateLabel(blog.publish_at)}</span><span className="flex items-center gap-1 font-semibold text-foreground">Read more<ArrowUpRight className="size-4"/></span></div></div></Link>
 </article>;
}
export function ArticleContent({content,media={}}: {content: ContentNode;media?:Record<string,string>}) {
 const render=(node:ContentNode,key:string):ReactNode=>{
  const children=node.content?.map((c,i)=>render(c,`${key}-${i}`));
  if(node.type==='text') {let text:ReactNode=node.text ?? ''; for(const [i,mark] of (node.marks??[]).entries()) {const k=`${key}-m${i}`; switch(mark.type){case 'bold':text=<strong key={k}>{text}</strong>;break;case 'italic':text=<em key={k}>{text}</em>;break;case 'strike':text=<s key={k}>{text}</s>;break;case 'underline':text=<u key={k}>{text}</u>;break;case 'code':text=<code key={k}>{text}</code>;break;case 'link':{const href=safeHref(mark.attrs?.['href']);if(href)text=<a key={k} href={href} rel="noopener noreferrer" target="_blank">{text}</a>;break;}}} return <span key={key}>{text}</span>;}
  switch(node.type){case 'doc':return <div key={key}>{children}</div>;case 'heading':return node.attrs?.['level']===3?<h3 key={key}>{children}</h3>:<h2 key={key}>{children}</h2>;case 'paragraph':return <p key={key}>{children?.length?children:<br/>}</p>;case 'bulletList':return <ul key={key}>{children}</ul>;case 'orderedList':return <ol key={key}>{children}</ol>;case 'listItem':return <li key={key}>{children}</li>;case 'blockquote':return <blockquote key={key}>{children}</blockquote>;case 'codeBlock':return <pre key={key}><code>{children}</code></pre>;case 'hardBreak':return <br key={key}/>;case 'horizontalRule':return <hr key={key}/>;case 'image':case 'video':{if(node.type==='video'&&typeof node.attrs?.['youtubeId']==='string')return <iframe key={key} src={`https://www.youtube-nocookie.com/embed/${node.attrs['youtubeId']}`} title="YouTube video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="aspect-video w-full rounded-lg"/>;const id=node.attrs?.['mediaId'];if(typeof id!=='string')return null;const src=media[id]??publicMediaUrl(id);return node.type==='image'?<img key={key} src={src} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src='/img/blog-it-services.jpg';}} alt={typeof node.attrs?.['alt']==='string'?node.attrs['alt']:''} loading="lazy"/>:<video key={key} src={src} controls preload="metadata"/>;}default:return null;}
 };
 return <div className="article-content">{render(content,'doc')}</div>;
}
export function ArticleView({blog,media={}}:{blog:Blog;media?:Record<string,string>}) {
 const parsed=articleSchema.shape.content.safeParse(blog.content); const cover=blog.featured_media_id?(media[blog.featured_media_id]??publicMediaUrl(blog.featured_media_id)):blog.legacy_image;
 return <article className="mx-auto max-w-4xl"><p className="text-sm font-semibold uppercase tracking-wide text-primary">{blog.category}</p><h1 className="mt-4 break-words text-4xl font-bold leading-tight md:text-5xl">{blog.title}</h1><div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground"><span className="flex items-center gap-2"><CalendarDays className="size-4"/>{dateLabel(blog.publish_at)}</span>{blog.author&&<span>By {blog.author}</span>}</div>
 {cover&&<img src={cover} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=fallbackCover(blog.category);}} alt={blog.image_alt||blog.title} className="mt-8 aspect-video w-full rounded-lg object-cover"/>}
 <p className="my-8 text-xl leading-relaxed text-muted-foreground">{blog.excerpt}</p>
 {(blog.video_youtube_url||blog.video_media_id)&&<div className="mb-8">{extractYouTubeId(blog.video_youtube_url??'')?<iframe src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(blog.video_youtube_url??'')}`} title={blog.video_title||blog.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="aspect-video w-full rounded-lg bg-secondary"/>:<video src={media[blog.video_media_id!]??publicMediaUrl(blog.video_media_id!)} title={blog.video_title||blog.title} controls preload="metadata" className="aspect-video w-full rounded-lg bg-secondary"/>}{blog.video_title&&<h2 className="mt-3 text-xl font-bold">{blog.video_title}</h2>}{blog.video_description&&<p className="mt-2 text-muted-foreground">{blog.video_description}</p>}</div>}
 {parsed.success&&<ArticleContent content={parsed.data} media={media}/>}
 <div className="mt-12 flex flex-wrap items-center justify-between gap-5 border-y border-border py-8"><div><h2 className="text-2xl font-bold">Let’s grow your business</h2><p className="mt-2 text-muted-foreground">Talk to SoftTech about {blog.category.toLowerCase()}.</p></div><Button asChild><a href={`${CONTACT.whatsapp}?text=${encodeURIComponent(`Hello SoftTech, I'm interested in ${blog.category}.`)}`} target="_blank" rel="noopener noreferrer">Contact us<ArrowUpRight/></a></Button></div>
 </article>;
}
