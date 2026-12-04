import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FileClock,
  FileText,
  Image,
  Moon,
  Pencil,
  Plus,
  Sun,
  Trash2,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { useBlogAuth } from '@/components/blog/auth-context';
import { dateLabel } from '@/components/blog/article';
import { BlogShell } from '@/components/blog/shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { deleteBlog } from '@/lib/blog/admin.functions';
import { blogHead } from '@/lib/blog/head';
import { getAdminSessionFn, loginAdmin } from '@/lib/blog/local-auth.functions';
import { adminBlogsQuery, overviewQuery } from '@/lib/blog/queries';
import { isPublic } from '@/lib/blog/schema';
import { applyTheme, isDarkMode } from '@/lib/theme';

export const Route = createFileRoute('/blog/')({
  ssr: false,
  loader: async () => {
    const { user } = await getAdminSessionFn();
    return { initialUser: user };
  },
  head: () => blogHead('Blog Admin', 'Sign in and manage SoftTech Global blog articles.'),
  component: BlogAdminEntryPage,
});

function BlogAdminEntryPage() {
  const { initialUser } = Route.useLoaderData();
  const { user, setSignedIn } = useBlogAuth();
  const activeUser = user ?? initialUser;
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(isDarkMode());
  }, []);

  if (!activeUser) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
            <Link to="/" className="flex min-w-0 items-center gap-3">
              <img src="/logo.png" alt="SoftTech Global" className="h-10 w-auto rounded-md bg-card" />
              <span className="hidden font-display font-bold sm:block">
                SoftTech <span className="text-primary">Global</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="ghost" asChild>
                <Link to="/articles">All articles</Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title={dark ? 'Light mode' : 'Dark mode'}
                aria-label={dark ? 'Light mode' : 'Dark mode'}
                onClick={() => {
                  applyTheme(dark ? 'light' : 'dark');
                  setDark(!dark);
                }}
              >
                {dark ? <Sun /> : <Moon />}
              </Button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-12">
          <BlogAdminSignIn onSignedIn={setSignedIn} />
        </main>
        <footer className="mt-12 border-t border-border px-5 py-8">
          <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 text-sm text-muted-foreground">
            <span>© {new Date().getFullYear()} SoftTech Global IT Solutions</span>
            <Link to="/" className="flex items-center gap-1 hover:text-foreground">
              Back to website
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <BlogShell admin>
      <BlogAdminDashboard />
    </BlogShell>
  );
}

function BlogAdminSignIn({ onSignedIn }: { onSignedIn: (user: { email: string }) => void }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const login = useServerFn(loginAdmin);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await login({
        data: {
          email: String(form.get('email')),
          password: String(form.get('password')),
        },
      });
      onSignedIn(result.user);
      toast.success('Signed in to Blog Admin');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">SoftTech Global · Blog Admin</p>
      <h1 className="mt-3 text-3xl font-bold">Blog admin sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in to create, edit, publish, or delete blog articles stored locally.
      </p>
      <form onSubmit={(event) => void submit(event)} className="mt-7 space-y-5">
        <label className="block text-sm font-medium">
          Email
          <Input
            name="email"
            type="email"
            autoComplete="username"
            defaultValue="shaikhimrandev21@gmail.com"
            required
            className="mt-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Password
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-2"
          />
        </label>
        <Button className="w-full" disabled={busy}>
          {busy ? 'Please wait…' : 'Sign in'}
        </Button>
      </form>
      {message && (
        <p role="alert" className="mt-4 rounded-md border border-border bg-secondary p-4 text-sm">
          {message}
        </p>
      )}
    </div>
  );
}

function BlogAdminDashboard() {
  const { data: overview, isLoading: loadingOverview } = useQuery(overviewQuery());
  const { data: recent, isLoading: loadingBlogs } = useQuery(adminBlogsQuery());
  const remove = useServerFn(deleteBlog);
  const qc = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function erase(id: string, title: string) {
    if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await remove({ data: { id } });
      await qc.invalidateQueries();
      toast.success('Article deleted');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  }

  const stats = overview
    ? [
        { label: 'Total articles', value: overview.total, Icon: FileText },
        { label: 'Published', value: overview.published, Icon: CheckCircle2 },
        { label: 'Drafts', value: overview.draft, Icon: FileClock },
        { label: 'Scheduled', value: overview.scheduled, Icon: CalendarClock },
        { label: 'Blog images', value: overview.images, Icon: Image },
        { label: 'Blog videos', value: overview.videos, Icon: Video },
      ]
    : [];

  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
        SoftTech Global · Blog management
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">Blog Admin</h1>
        <Button asChild>
          <Link to="/admin/new">
            <Plus />
            Create article
          </Link>
        </Button>
      </div>

      {loadingOverview ? (
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {stats.map(({ label, value, Icon }) => (
            <div key={label} className="rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                {label}
                <Icon className="size-5 shrink-0 text-primary" />
              </div>
              <p className="mt-4 font-display text-4xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-12 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Articles</h2>
        <Button variant="link" asChild>
          <Link to="/admin/articles">
            Manage all articles
            <ArrowRight />
          </Link>
        </Button>
      </div>

      {loadingBlogs ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : (recent?.blogs.length ?? 0) === 0 ? (
        <p className="mt-6 border-y border-border py-12 text-center text-muted-foreground">
          No articles yet. Create your first article above.
        </p>
      ) : (
        <div className="mt-5 divide-y divide-border border-y border-border">
          {recent?.blogs.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-5">
              <div className="min-w-0">
                <Link
                  to="/admin/edit/$id"
                  params={{ id: b.id }}
                  className="break-words font-semibold hover:text-primary"
                >
                  {b.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  {b.category} ·{' '}
                  {b.status === 'draft'
                    ? 'Draft'
                    : isPublic(b.status, b.publish_at)
                      ? 'Published'
                      : 'Scheduled'}{' '}
                  · Updated {dateLabel(b.updated_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button size="icon" variant="ghost" title="Edit article" aria-label={`Edit ${b.title}`} asChild>
                  <Link to="/admin/edit/$id" params={{ id: b.id }}>
                    <Pencil />
                  </Link>
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  title="Delete article"
                  aria-label={`Delete ${b.title}`}
                  disabled={deletingId === b.id}
                  onClick={() => void erase(b.id, b.title)}
                >
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
