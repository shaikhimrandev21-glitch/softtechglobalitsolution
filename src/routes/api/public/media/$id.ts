import { createFileRoute } from '@tanstack/react-router';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { mediaById, mediaFilePath, publicMedia } from '@/lib/blog/local-store.server';
import { getAdminSession } from '@/lib/blog/local-auth.server';

export const Route = createFileRoute('/api/public/media/$id')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        if (!z.uuid().safeParse(params.id).success) return new Response('Not found', { status: 404 });
        const media = getAdminSession(request.headers.get('cookie') ?? '') ? await mediaById(params.id) : await publicMedia(params.id);
        if (!media) return new Response('Not found', { status: 404 });
        if (media.url && /^https:\/\//i.test(media.url)) return Response.redirect(media.url, 302);
        try {
          const file = await readFile(await mediaFilePath(media));
          return new Response(file, { headers: { 'Content-Type': media.mime_type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=300', 'Content-Length': String(file.byteLength) } });
        } catch {
          return new Response('Not found', { status: 404 });
        }
      },
    },
  },
});
