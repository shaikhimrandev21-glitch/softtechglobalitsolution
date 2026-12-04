import { createFileRoute } from '@tanstack/react-router';
import { blogHead } from '@/lib/blog/head';
import { ArticleForm } from '@/components/blog/article-form';
export const Route = createFileRoute('/_authenticated/admin/new')({ head: () => blogHead('New article', 'Write a new SoftTech Global blog article.'), component: () => <ArticleForm /> });
