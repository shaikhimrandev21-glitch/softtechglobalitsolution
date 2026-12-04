import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export const Route = createFileRoute('/_authenticated/admin/media')({
  component: MediaRedirect,
});

function MediaRedirect() {
  const navigate = useNavigate();
  useEffect(() => { void navigate({ to: '/admin', search: { section: 'media' }, replace: true }); }, [navigate]);
  return <p className="py-12 text-center text-muted-foreground">Opening media library…</p>;
}
