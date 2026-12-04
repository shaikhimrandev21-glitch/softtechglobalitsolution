import { createFileRoute } from '@tanstack/react-router';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { galleryFilePath, galleryPhotoById } from '@/lib/gallery/gallery-store.server';

export const Route = createFileRoute('/api/public/gallery/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!z.uuid().safeParse(params.id).success) return new Response('Not found', { status: 404 });
        const item = await galleryPhotoById(params.id);
        if (item?.url && /^https:\/\//i.test(item.url)) return Response.redirect(item.url, 302);
        if (!item || !item.storage_path || !item.mime_type) return new Response('Not found', { status: 404 });
        try {
          const file = await readFile(galleryFilePath(item.storage_path));
          return new Response(file, {
            headers: {
              'Content-Type': item.mime_type,
              'X-Content-Type-Options': 'nosniff',
              'Cache-Control': 'public, max-age=300',
              'Content-Length': String(file.byteLength),
            },
          });
        } catch {
          return new Response('Not found', { status: 404 });
        }
      },
    },
  },
});
