import { createFileRoute, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicBlogQuery } from '@/lib/blog/queries';
import { blogHead } from '@/lib/blog/head';
import { ArticleView, BlogCard, coverUrl } from '@/components/blog/article';
import { BlogShell } from '@/components/blog/shell';

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(publicBlogQuery(params.slug));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) =>
    loaderData
      ? blogHead(
          loaderData.blog.meta_title || loaderData.blog.title,
          loaderData.blog.meta_description || loaderData.blog.excerpt,
          coverUrl(loaderData.blog),
          `${import.meta.env['VITE_SITE_URL'] || 'https://drkapilkhandelwal.com'}/blog/${loaderData.blog.slug}`,
        )
      : blogHead('Article unavailable', 'This SoftTech article is no longer available.'),
  component: Detail,
});

function Detail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(publicBlogQuery(slug));
  if (!data) return null;
  return (
    <BlogShell>
      <ArticleView blog={data.blog} />
      {data.related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-8 text-3xl font-bold">Related articles</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {data.related.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        </section>
      )}
    </BlogShell>
  );
}
