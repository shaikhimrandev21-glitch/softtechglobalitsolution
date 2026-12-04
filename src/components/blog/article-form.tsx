import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useBlocker } from '@tanstack/react-router';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import { Eye, Pencil, Save, Send, ImagePlus, X, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { deleteBlog, saveBlog } from '@/lib/blog/admin.functions';
import { CATEGORIES, EMPTY_CONTENT, articleSchema, extractYouTubeId, slugify, type ArticleInput, type ContentNode } from '@/lib/blog/schema';
import type { Blog } from '@/lib/blog/types';
import { ArticleView } from './article';
import { ArticleEditor } from './editor';
import { MediaPicker } from './media-picker';
import { toStoredContent } from '@/lib/blog/content-storage';

function mapMedia(node: ContentNode, fn: (id: string, attrs: Record<string, unknown>) => Record<string, unknown>): ContentNode {
  const id = node.attrs?.['mediaId'];
  const attrs = (node.type === 'image' || node.type === 'video') && typeof id === 'string' && node.attrs ? fn(id, node.attrs) : node.attrs;
  const next: ContentNode = { ...node };
  if (attrs) next.attrs = attrs;
  if (node.content) next.content = node.content.map((c) => mapMedia(c, fn));
  return next;
}
function collect(node: ContentNode, into: Record<string, string>) {
  const id = node.attrs?.['mediaId']; const src = node.attrs?.['src'];
  if (typeof id === 'string' && typeof src === 'string') into[id] = src;
  node.content?.forEach((c) => collect(c, into));
  return into;
}
const toLocal = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

export function ArticleForm({ blog, media = {} }: { blog?: Blog; media?: Record<string, string> }) {
  const parsedContent = blog ? articleSchema.shape.content.safeParse(blog.content) : null;
  const initialContent = useMemo(() => parsedContent?.success ? mapMedia(parsedContent.data, (id, a) => ({ ...a, src: media[id] ?? null })) : EMPTY_CONTENT, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [v, setV] = useState({
    title: blog?.title ?? '', slug: blog?.slug ?? '', author: blog?.author ?? 'SoftTech Global', category: (blog?.category ?? CATEGORIES[0]) as ArticleInput['category'],
    excerpt: blog?.excerpt ?? '', featured_media_id: blog?.featured_media_id ?? null, video_media_id: blog?.video_media_id ?? null, video_youtube_url: blog?.video_youtube_url ?? '', legacy_image: blog?.legacy_image ?? null,
    image_alt: blog?.image_alt ?? '', video_title: blog?.video_title ?? '', video_description: blog?.video_description ?? '', meta_title: blog?.meta_title ?? '', meta_description: blog?.meta_description ?? '',
    publish_at: toLocal(blog?.publish_at ?? new Date().toISOString()), status: (blog?.status ?? 'draft') as ArticleInput['status'],
  });
  const [content, setContent] = useState<ContentNode>(initialContent);
  const [slugTouched, setSlugTouched] = useState(Boolean(blog));
  const [urls, setUrls] = useState<Record<string, string>>(media);
  const [picker, setPicker] = useState<'image' | null>(null);
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const leavingAfterSave = useRef(false);
  const save = useServerFn(saveBlog); const remove = useServerFn(deleteBlog); const qc = useQueryClient(); const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  useBlocker({ shouldBlockFn: () => !leavingAfterSave.current && dirty && !window.confirm('You have unsaved changes. Leave anyway?'), enableBeforeUnload: () => dirty });
  const set = <K extends keyof typeof v>(k: K, value: (typeof v)[K]) => { setV((p) => ({ ...p, [k]: value })); setDirty(true); };
  const mutation = useMutation({ mutationFn: (data: ArticleInput) => save({ data }), onSuccess: async (saved, input) => {
    leavingAfterSave.current = true;
    setDirty(false);
    await qc.invalidateQueries();
    toast.success(input.status === 'published' ? (new Date(input.publish_at) > new Date() ? 'Article scheduled' : 'Article published') : 'Draft saved');
    if (!blog) await navigate({ to: '/admin/edit/$id', params: { id: saved.id } });
    leavingAfterSave.current = false;
  }, onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not save') });
  async function handleDelete() {
    if (!blog || !window.confirm(`Permanently delete "${blog.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      leavingAfterSave.current = true;
      setDirty(false);
      await remove({ data: { id: blog.id } });
      await qc.invalidateQueries();
      toast.success('Article deleted');
      await navigate({ to: '/admin/articles', replace: true });
    } catch (e) {
      leavingAfterSave.current = false;
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setDeleting(false);
    }
  }
  function submit(status: ArticleInput['status']) {
    if (!v.publish_at || !Number.isFinite(new Date(v.publish_at).getTime())) { toast.error('Choose a valid publish date.'); return; }
    const input = { ...v, id: blog?.id, status, publish_at: new Date(v.publish_at).toISOString(), content: mapMedia(content, (_id, a) => ({ ...a, src: null })) };
    const check = articleSchema.safeParse(input);
    if (!check.success) { toast.error(check.error.issues[0]?.message ?? 'Please check the form'); return; }
    mutation.mutate(check.data);
  }
  const previewMedia = { ...urls, ...collect(content, {}) };
  const previewBlog: Blog = { ...v, id: blog?.id ?? 'preview', content: toStoredContent(content), publish_at: v.publish_at && Number.isFinite(new Date(v.publish_at).getTime()) ? new Date(v.publish_at).toISOString() : new Date().toISOString(), created_by: null, created_at: '', updated_at: '' };
  const busy = mutation.isPending || deleting;
  return <div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-bold md:text-4xl">{blog ? 'Edit article' : 'New article'}</h1>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => setPreview(!preview)}>{preview ? <><Pencil />Back to editing</> : <><Eye />Preview</>}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => submit('draft')}>{busy ? <Loader2 className="animate-spin" /> : <Save />}Save draft</Button>
        <Button type="button" disabled={busy} onClick={() => submit('published')}><Send />{new Date(v.publish_at) > new Date() ? 'Schedule' : 'Publish'}</Button>
        {blog && <Button type="button" variant="destructive" disabled={busy} onClick={() => void handleDelete()}><Trash2 />Delete</Button>}
      </div>
    </div>
    {blog && <p className="mt-2 text-sm text-muted-foreground">Currently: {blog.status === 'draft' ? 'Draft' : 'Published'}{dirty ? ' · unsaved changes' : ''}</p>}
    {preview ? <div className="mt-10"><ArticleView blog={previewBlog} media={previewMedia} /></div> :
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-5">
        <Field label="Title" id="title"><Input id="title" value={v.title} maxLength={200} onChange={(e) => { const t = e.target.value; setV((p) => ({ ...p, title: t, slug: slugTouched ? p.slug : slugify(t) })); setDirty(true); }} /></Field>
        <Field label="Web address" id="slug" hint={`/blog/${v.slug || 'your-article'}`}><Input id="slug" value={v.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value) || e.target.value.toLowerCase()); }} /></Field>
        <Field label="Short summary" id="excerpt"><Textarea id="excerpt" rows={3} maxLength={1000} value={v.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></Field>
        <div><Label className="mb-2 block">Article content</Label><ArticleEditor initial={content} onChange={(c) => { setContent(c); setDirty(true); }} /></div>
      </div>
      <aside className="space-y-5">
        <Field label="Category" id="category"><select id="category" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={v.category} onChange={(e) => set('category', e.target.value as ArticleInput['category'])}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Author" id="author"><Input id="author" maxLength={100} value={v.author} onChange={(e) => set('author', e.target.value)} /></Field>
        <Field label="Publish date" id="publish_at" hint="A future date schedules the article."><Input id="publish_at" type="datetime-local" value={v.publish_at} onChange={(e) => set('publish_at', e.target.value)} /></Field>
        <div className="space-y-2"><Label>Cover image</Label>
          {(v.featured_media_id || v.legacy_image) && <div className="relative"><img src={v.featured_media_id ? urls[v.featured_media_id] : v.legacy_image ?? ''} alt="" className="aspect-video w-full rounded-md object-cover" /><Button type="button" size="icon" variant="secondary" className="absolute right-2 top-2" aria-label="Remove cover image" onClick={() => { set('featured_media_id', null); set('legacy_image', null); }}><X /></Button></div>}
          <Button type="button" variant="outline" className="w-full" onClick={() => setPicker('image')}><ImagePlus />{v.featured_media_id || v.legacy_image ? 'Change cover' : 'Add cover image'}</Button>
          <Input aria-label="Cover image description" placeholder="Describe the image" maxLength={500} value={v.image_alt} onChange={(e) => set('image_alt', e.target.value)} />
        </div>
        <div className="space-y-2"><Label htmlFor="video_youtube_url">Featured YouTube video</Label>
          <Input id="video_youtube_url" type="url" aria-label="YouTube video URL" placeholder="Paste a YouTube video URL" value={v.video_youtube_url} onChange={(e) => { set('video_youtube_url', e.target.value); if (e.target.value) set('video_media_id', null); }} />
          {extractYouTubeId(v.video_youtube_url) && <div className="relative aspect-video overflow-hidden rounded-md bg-secondary"><iframe src={`https://www.youtube-nocookie.com/embed/${extractYouTubeId(v.video_youtube_url)}`} title={v.video_title || v.title || 'YouTube video preview'} className="absolute inset-0 h-full w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>}
          {!v.video_youtube_url && v.video_media_id && <div className="relative"><video src={urls[v.video_media_id]} controls preload="metadata" className="aspect-video w-full rounded-md bg-secondary" /><Button type="button" size="icon" variant="secondary" className="absolute right-2 top-2" aria-label="Remove legacy video" onClick={() => set('video_media_id', null)}><X /></Button></div>}
          {(v.video_youtube_url || v.video_media_id) && <><Input aria-label="Video title" placeholder="Video title" maxLength={200} value={v.video_title} onChange={(e) => set('video_title', e.target.value)} /><Textarea aria-label="Video description" placeholder="Video description" rows={2} maxLength={1000} value={v.video_description} onChange={(e) => set('video_description', e.target.value)} /></>}
        </div>
        <div className="space-y-3 rounded-md border border-border p-4"><p className="text-sm font-semibold">Search engine details</p>
          <Field label="Search title" id="meta_title" hint={`${v.meta_title.length}/60 recommended`}><Input id="meta_title" maxLength={200} placeholder={v.title} value={v.meta_title} onChange={(e) => set('meta_title', e.target.value)} /></Field>
          <Field label="Search description" id="meta_description" hint={`${v.meta_description.length}/160 recommended`}><Textarea id="meta_description" rows={3} maxLength={500} placeholder={v.excerpt} value={v.meta_description} onChange={(e) => set('meta_description', e.target.value)} /></Field>
        </div>
      </aside>
    </div>}
    <MediaPicker open={picker !== null} kind="image" onOpenChange={(o) => !o && setPicker(null)} onPick={(m) => {
      setUrls((p) => ({ ...p, [m.id]: m.url }));
      set('featured_media_id', m.id); set('legacy_image', null);
    }} />
  </div>;
}
function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: ReactNode }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label>{children}{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>;
}
