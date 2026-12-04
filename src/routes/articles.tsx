import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { zodValidator } from '@tanstack/zod-adapter';
import { ArrowUpRight, Search } from 'lucide-react';
import { publicBlogsQuery } from '@/lib/blog/queries';
import { blogHead } from '@/lib/blog/head';
import { CATEGORIES } from '@/lib/blog/schema';
import { BlogCard, coverUrl, dateLabel } from '@/components/blog/article';
import { BlogShell } from '@/components/blog/shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const Route = createFileRoute('/articles')({
  validateSearch: zodValidator(
    z.object({
      search: z.string().default(''),
      category: z.string().default(''),
      page: z.coerce.number().int().min(0).default(0),
    }),
  ),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(publicBlogsQuery(deps.search, deps.category, deps.page)),
  head: () =>
    blogHead(
      'Blog & Insights',
      'Digital marketing, websites, SEO and IT insights from SoftTech Global IT Solutions.',
    ),
  component: ArticlesPage,
});

function ArticlesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: '/articles' });
  const { data } = useSuspenseQuery(publicBlogsQuery(search.search, search.category, search.page));
  const featured = !search.search && !search.category && search.page === 0 ? data.blogs[0] : undefined;
  const image = featured ? coverUrl(featured) : null;

  return (
    <BlogShell>
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          SoftTech Global IT Solutions
        </p>
        <h1 className="mt-3 text-5xl font-bold">Blog &amp; insights</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Fresh perspectives on digital marketing, better websites, and business growth.
        </p>
      </div>
      {featured && (
        <Link
          to="/blog/$slug"
          params={{ slug: featured.slug }}
          className="mb-14 grid overflow-hidden border-y border-border py-8 md:grid-cols-2 md:gap-10"
        >
          {image && (
            <img
              src={image}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/img/blog-it-services.jpg';
              }}
              alt={featured.image_alt || featured.title}
              className="aspect-video w-full rounded-lg object-cover"
            />
          )}
          <div className="py-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Featured · {featured.category}
            </p>
            <h2 className="mt-4 text-3xl font-bold">{featured.title}</h2>
            <p className="mt-4 text-muted-foreground">{featured.excerpt}</p>
            <p className="mt-5 text-xs text-muted-foreground">{dateLabel(featured.publish_at)}</p>
            <span className="mt-6 flex items-center gap-2 font-semibold">
              Read article
              <ArrowUpRight className="size-4" />
            </span>
          </div>
        </Link>
      )}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-3xl font-bold">Latest articles</h2>
        <form
          className="flex w-full gap-2 sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            void navigate({ search: { ...search, search: String(f.get('search') ?? ''), page: 0 } });
          }}
        >
          <Input
            name="search"
            aria-label="Search articles"
            placeholder="Search articles"
            defaultValue={search.search}
          />
          <Button size="icon" aria-label="Search">
            <Search />
          </Button>
        </form>
      </div>
      <div className="mb-8 flex flex-wrap gap-2">
        <Button
          variant={search.category ? 'outline' : 'default'}
          onClick={() => void navigate({ search: { ...search, category: '', page: 0 } })}
        >
          All
        </Button>
        <select
          aria-label="Filter by category"
          className="max-w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={search.category}
          onChange={(e) => void navigate({ search: { ...search, category: e.target.value, page: 0 } })}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <span className="ml-auto self-center text-sm text-muted-foreground">{data.total} articles</span>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.blogs.map((blog) => (
          <BlogCard key={blog.id} blog={blog} />
        ))}
      </div>
      {!data.blogs.length && <p className="py-20 text-center text-muted-foreground">No articles found.</p>}
      <div className="mt-10 flex items-center justify-center gap-4">
        <Button
          variant="outline"
          disabled={search.page === 0}
          onClick={() => void navigate({ search: { ...search, page: search.page - 1 } })}
        >
          Previous
        </Button>
        <span className="text-sm">Page {search.page + 1}</span>
        <Button
          variant="outline"
          disabled={(search.page + 1) * 9 >= data.total}
          onClick={() => void navigate({ search: { ...search, page: search.page + 1 } })}
        >
          Next
        </Button>
      </div>
    </BlogShell>
  );
}
