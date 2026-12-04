import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Copy, Loader2, Pencil, Search, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { adminBlogsQuery, mediaQuery } from '@/lib/blog/queries';
import { deleteBlog, deleteMedia } from '@/lib/blog/admin.functions';
import { CATEGORIES, isPublic } from '@/lib/blog/schema';
import { dateLabel } from '@/components/blog/article';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useMediaUpload } from './use-upload';

export function ArticlesAdminPanel() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const { data, isLoading, error } = useQuery(adminBlogsQuery(search, category, status, page));
  const remove = useServerFn(deleteBlog);
  const qc = useQueryClient();

  async function erase(id: string, title: string) {
    if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
    try {
      await remove({ data: { id } });
      await qc.invalidateQueries({ queryKey: ['admin-blogs'] });
      await qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Article deleted');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  return <section aria-labelledby="articles-heading">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h2 id="articles-heading" className="text-2xl font-bold">Blog articles</h2><p className="mt-1 text-sm text-muted-foreground">Create, edit, publish and schedule posts.</p></div>
      <Button asChild><Link to="/admin/new">Create article</Link></Button>
    </div>
    <div className="mt-6 flex flex-wrap gap-3">
      <form className="flex min-w-0 flex-1 gap-2" onSubmit={(event) => { event.preventDefault(); setSearch(String(new FormData(event.currentTarget).get('search') ?? '')); setPage(0); }}>
        <Input name="search" placeholder="Search articles" aria-label="Search articles" />
        <Button size="icon" aria-label="Search"><Search /></Button>
      </form>
      <select className="max-w-full rounded-md border border-input bg-background px-3 text-sm" aria-label="Category filter" value={category} onChange={(event) => { setCategory(event.target.value); setPage(0); }}><option value="">All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
      <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" aria-label="Status filter" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}><option value="">All statuses</option><option value="draft">Draft</option><option value="published">Published / scheduled</option></select>
    </div>
    {isLoading ? <p className="py-12 text-center text-muted-foreground">Loading articles…</p> : error ? <p role="alert" className="py-12 text-center text-destructive">Articles could not be loaded.</p> : !data ? <p className="py-12 text-center text-muted-foreground">No article data available.</p> : <>
      <p className="mt-5 text-sm text-muted-foreground">{data.total} articles</p>
      <div className="mt-4 divide-y divide-border border-y border-border">{data.blogs.map((blog) => <div key={blog.id} className="flex items-center justify-between gap-4 py-5"><div className="min-w-0"><Link to="/admin/edit/$id" params={{ id: blog.id }} className="break-words font-semibold hover:text-primary">{blog.title}</Link><p className="mt-2 text-xs text-muted-foreground">{blog.category} · {blog.status === 'draft' ? 'Draft' : isPublic(blog.status, blog.publish_at) ? 'Published' : 'Scheduled'} · {dateLabel(blog.publish_at)}</p></div><div className="flex shrink-0 gap-1"><Button size="icon" variant="ghost" title="Edit article" aria-label={`Edit ${blog.title}`} asChild><Link to="/admin/edit/$id" params={{ id: blog.id }}><Pencil /></Link></Button><Button size="icon" variant="ghost" title="Delete article" aria-label={`Delete ${blog.title}`} onClick={() => void erase(blog.id, blog.title)}><Trash2 className="text-destructive" /></Button></div></div>)}</div>
      {!data.blogs.length && <p className="py-12 text-center text-muted-foreground">No articles found.</p>}
      <div className="mt-8 flex justify-center gap-4"><Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>Previous</Button><span className="self-center text-sm">Page {page + 1}</span><Button variant="outline" disabled={(page + 1) * 12 >= data.total} onClick={() => setPage(page + 1)}>Next</Button></div>
    </>}</section>;
}

export function MediaAdminPanel() {
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { data, isLoading, error } = useQuery(mediaQuery(page));
  const upload = useMediaUpload();
  const remove = useServerFn(deleteMedia);
  const qc = useQueryClient();

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      try { await upload(file); toast.success(`Uploaded ${file.name}`); }
      catch (e) { toast.error(`${file.name}: ${e instanceof Error ? e.message : 'Upload failed'}`); }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
  }

  async function erase(id: string, label: string) {
    if (!window.confirm(`Delete "${label}" permanently?`)) return;
    try {
      await remove({ data: { id } });
      await qc.invalidateQueries({ queryKey: ['admin-media'] });
      await qc.invalidateQueries({ queryKey: ['admin-overview'] });
      toast.success('Media deleted');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Delete failed'); }
  }

  return <section aria-labelledby="media-heading">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 id="media-heading" className="text-2xl font-bold">Media library</h2><p className="mt-1 text-sm text-muted-foreground">Manage images and videos used in your blog posts.</p></div>
      <input ref={input} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(event) => void onFiles(event.target.files)} />
      <Button onClick={() => input.current?.click()} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Upload />}Upload files</Button></div>
    <p className="mt-5 text-sm text-muted-foreground">Images: JPG, PNG, WEBP up to 10 MB · Videos: MP4, WEBM up to 100 MB{data ? ` · ${data.total} files` : ''}</p>
    {isLoading ? <p className="py-12 text-center text-muted-foreground">Loading media…</p> : error ? <p role="alert" className="py-12 text-center text-destructive">Media could not be loaded.</p> : !data ? <p className="py-12 text-center text-muted-foreground">No media data available.</p> : data.media.length === 0 ? <p className="py-12 text-center text-muted-foreground">No media yet. Upload your first image or video.</p> : <>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{data.media.map((media) => <div key={media.id} className="overflow-hidden rounded-lg border border-border bg-card">{media.kind === 'image' ? <img src={media.url} alt={media.label} loading="lazy" className="aspect-video w-full object-cover" /> : <video src={media.url} controls preload="none" className="aspect-video w-full bg-secondary" />}<div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-3"><div className="min-w-0"><p className="truncate text-sm font-medium">{media.label || 'Untitled'}</p><p className="text-xs text-muted-foreground">{media.kind} · {(media.size_bytes / 1024 / 1024).toFixed(1)} MB</p></div><div className="flex shrink-0"><Button size="icon" variant="ghost" title="Copy file ID" aria-label={`Copy ID of ${media.label}`} onClick={() => void navigator.clipboard.writeText(media.id).then(() => toast.success('ID copied'))}><Copy /></Button><Button size="icon" variant="ghost" title="Delete" aria-label={`Delete ${media.label}`} onClick={() => void erase(media.id, media.label || 'Untitled')}><Trash2 className="text-destructive" /></Button></div></div></div>)}</div>
      <div className="mt-8 flex justify-center gap-4"><Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>Previous</Button><span className="self-center text-sm">Page {page + 1}</span><Button variant="outline" disabled={(page + 1) * 24 >= data.total} onClick={() => setPage(page + 1)}>Next</Button></div>
    </>}
  </section>;
}
