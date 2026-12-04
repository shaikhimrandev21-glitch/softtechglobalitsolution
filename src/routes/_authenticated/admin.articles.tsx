import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/_authenticated/admin/articles')({
  component: ArticlesRedirect,
});

function ArticlesRedirect() {
  const navigate = useNavigate();
  useEffect(() => { void navigate({ to: '/admin', search: { section: 'blog' }, replace: true }); }, [navigate]);
  return <p className="py-12 text-center text-muted-foreground">Opening blog articles…</p>;
}
