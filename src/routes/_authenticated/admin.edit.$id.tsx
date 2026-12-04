import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { adminBlogQuery } from '@/lib/blog/queries';
import { blogHead } from '@/lib/blog/head';
import { ArticleForm } from '@/components/blog/article-form';
export const Route = createFileRoute('/_authenticated/admin/edit/$id')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(adminBlogQuery(params.id)),
  head: () => blogHead('Edit article', 'Edit a SoftTech Global blog article.'),
  errorComponent: () => <p className="py-16 text-center text-muted-foreground">This article could not be loaded.</p>,
  notFoundComponent: () => <p className="py-16 text-center text-muted-foreground">Article not found.</p>,
  component: Edit,
});
function Edit() { const { id } = Route.useParams(); const { data } = useSuspenseQuery(adminBlogQuery(id)); return <ArticleForm key={data.blog.id} blog={data.blog} media={data.media} />; }
