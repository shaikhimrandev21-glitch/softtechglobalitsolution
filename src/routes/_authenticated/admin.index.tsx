import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { zodValidator } from '@tanstack/zod-adapter';
import { useState } from 'react';
import { ArrowLeft, CalendarClock, CheckCircle2, FileClock, FileText, Image, Images, Video } from 'lucide-react';
import { blogHead } from '@/lib/blog/head';
import { overviewQuery } from '@/lib/blog/queries';
import { Button } from '@/components/ui/button';
import { ArticlesAdminPanel, MediaAdminPanel } from '@/components/blog/admin-panels';
import { MediaAdminDashboard } from '@/routes/media.index';

export const Route = createFileRoute('/_authenticated/admin/')({
  validateSearch: zodValidator(z.object({ section: z.enum(['home', 'blog', 'media']).default('home') })),
  loader: ({ context }) => context.queryClient.ensureQueryData(overviewQuery()),
  head: () => blogHead('Admin panel', 'Manage SoftTech Global blog articles and media in one place.'),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data } = useSuspenseQuery(overviewQuery());
  const { section } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [mediaType, setMediaType] = useState<'photos' | 'videos' | null>(null);
  const [blogTab, setBlogTab] = useState<'articles' | 'media'>('articles');

  const chooseSection = (next: 'home' | 'blog' | 'media') => {
    setMediaType(null);
    void navigate({ search: { section: next } });
  };

  return <>
    {section !== 'home' && <Button variant="ghost" onClick={() => chooseSection('home')}><ArrowLeft />Admin home</Button>}
    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">SoftTech Global · Admin</p>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-4xl font-bold">Admin panel</h1><p className="mt-2 text-muted-foreground">Manage your blog and website media in one place.</p></div></div>
    {section === 'home' ? <div className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
      <button type="button" onClick={() => chooseSection('blog')} className="group rounded-2xl border border-border bg-card p-9 text-left shadow-sm transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
        <FileText className="size-10 text-primary"/><h2 className="mt-6 text-2xl font-bold">Manage Blog</h2><p className="mt-2 text-muted-foreground">Create, update, publish and schedule articles.</p>
      </button>
      <button type="button" onClick={() => chooseSection('media')} className="group rounded-2xl border border-border bg-card p-9 text-left shadow-sm transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
        <Images className="size-10 text-primary"/><h2 className="mt-6 text-2xl font-bold">Manage Media</h2><p className="mt-2 text-muted-foreground">Manage homepage photos and YouTube videos.</p>
      </button>
    </div> : section === 'media' ? <>
      {!mediaType ? <div className="mx-auto mt-10 grid max-w-3xl gap-5 sm:grid-cols-2">
        <button type="button" onClick={() => setMediaType('photos')} className="rounded-2xl border border-border bg-card p-8 text-left transition hover:border-primary/50"><Image className="size-9 text-primary"/><h2 className="mt-4 text-xl font-bold">Manage Images</h2><p className="mt-2 text-sm text-muted-foreground">Upload, replace and remove website photos.</p></button>
        <button type="button" onClick={() => setMediaType('videos')} className="rounded-2xl border border-border bg-card p-8 text-left transition hover:border-primary/50"><Video className="size-9 text-primary"/><h2 className="mt-4 text-xl font-bold">Manage Videos</h2><p className="mt-2 text-sm text-muted-foreground">Add, update and remove YouTube links.</p></button>
      </div> : <div className="mt-8"><Button variant="outline" onClick={() => setMediaType(null)}><ArrowLeft/>Image / Video choices</Button><div className="mt-6"><MediaAdminDashboard initialTab={mediaType} key={mediaType}/></div></div>}
    </> : <>
    <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">{[
      { label: 'Total articles', value: data.total, Icon: FileText },
      { label: 'Published', value: data.published, Icon: CheckCircle2 },
      { label: 'Drafts', value: data.draft, Icon: FileClock },
      { label: 'Scheduled', value: data.scheduled, Icon: CalendarClock },
      { label: 'Images', value: data.images, Icon: Image },
      { label: 'Videos', value: data.videos, Icon: Video },
    ].map(({ label, value, Icon }) => <div key={label} className="rounded-lg border border-border bg-card p-5"><div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">{label}<Icon className="size-5 shrink-0 text-primary" /></div><p className="mt-4 font-display text-4xl font-bold">{value}</p></div>)}</div>

    <div className="mt-10 border-b border-border" role="tablist" aria-label="Blog admin sections">
      <Button id="admin-articles-tab" role="tab" aria-selected={blogTab === 'articles'} aria-controls="admin-panel" variant="ghost" className={`rounded-b-none ${blogTab === 'articles' ? 'border-b-2 border-primary text-primary' : ''}`} onClick={() => setBlogTab('articles')}><FileText />Blog articles</Button>
      <Button id="admin-media-tab" role="tab" aria-selected={blogTab === 'media'} aria-controls="admin-panel" variant="ghost" className={`rounded-b-none ${blogTab === 'media' ? 'border-b-2 border-primary text-primary' : ''}`} onClick={() => setBlogTab('media')}><Image />Blog media library</Button>
    </div>
    <div id="admin-panel" role="tabpanel" aria-labelledby={blogTab === 'articles' ? 'admin-articles-tab' : 'admin-media-tab'} className="mt-7">{blogTab === 'articles' ? <ArticlesAdminPanel /> : <MediaAdminPanel />}</div>
    </>}
  </>;
}
