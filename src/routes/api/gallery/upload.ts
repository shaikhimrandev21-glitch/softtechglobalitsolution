import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { getAdminSession } from '@/lib/blog/local-auth.server';
import { addGalleryPhoto, registerImageKitGalleryPhoto, replaceGalleryPhoto } from '@/lib/gallery/gallery-store.server';

export const Route = createFileRoute('/api/gallery/upload')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get('origin');
        if (!origin || new URL(origin).host !== new URL(request.url).host) {
          return Response.json({ error: 'Request origin is not allowed.' }, { status: 403 });
        }
        if (!getAdminSession(request.headers.get('cookie') ?? '')) {
          return Response.json({ error: 'Sign in to manage media.' }, { status: 401 });
        }
        try {
          if (request.headers.get('content-type')?.includes('application/json')) {
            const body = await request.json() as { upload?: unknown; replace_id?: unknown };
            const upload = z.object({ fileId: z.string().min(1).max(100), name: z.string().max(255), url: z.string().url(), filePath: z.string().max(2048), size: z.number().int().positive().max(10 * 1024 * 1024), fileType: z.literal('image'), mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']) }).parse(body.upload);
            const item = await registerImageKitGalleryPhoto(upload, typeof body.replace_id === 'string' ? body.replace_id : undefined);
            return Response.json({ item }, { headers: { 'Cache-Control': 'no-store' } });
          }
          const form = await request.formData();
          const file = form.get('file');
          if (!(file instanceof File)) {
            return Response.json({ error: 'Choose an image file.' }, { status: 400 });
          }

          const replaceId = form.get('replace_id');
          if (typeof replaceId === 'string' && replaceId.trim()) {
            const parsed = z.uuid().safeParse(replaceId.trim());
            if (!parsed.success) return Response.json({ error: 'Invalid photo ID.' }, { status: 400 });
            const item = await replaceGalleryPhoto(parsed.data, file);
            return Response.json({ item }, { headers: { 'Cache-Control': 'no-store' } });
          }

          const item = await addGalleryPhoto(file);
          return Response.json({ item }, { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          return Response.json({ error: error instanceof Error ? error.message : 'Upload failed.' }, { status: 400 });
        }
      },
    },
  },
});
