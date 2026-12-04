import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { getAdminSession } from '@/lib/blog/local-auth.server';
import { registerImageKitMedia, saveMedia } from '@/lib/blog/local-store.server';

export const Route = createFileRoute('/api/media/upload')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get('origin');
        if (!origin || new URL(origin).host !== new URL(request.url).host) return Response.json({ error: 'Request origin is not allowed.' }, { status: 403 });
        if (!getAdminSession(request.headers.get('cookie') ?? '')) return Response.json({ error: 'Sign in to upload media.' }, { status: 401 });
        try {
          if (request.headers.get('content-type')?.includes('application/json')) {
            const body = await request.json() as { upload?: unknown; label?: unknown };
            const upload = z.object({ fileId: z.string().min(1).max(100), name: z.string().max(255), url: z.string().url(), filePath: z.string().max(2048), size: z.number().int().positive().max(100 * 1024 * 1024), fileType: z.enum(['image', 'non-image']), mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']) }).parse(body.upload);
            const media = await registerImageKitMedia(upload, typeof body.label === 'string' ? body.label : upload.name);
            return Response.json({ media }, { headers: { 'Cache-Control': 'no-store' } });
          }
          const form = await request.formData();
          const file = form.get('file');
          if (!(file instanceof File)) return Response.json({ error: 'Choose an image or video file.' }, { status: 400 });
          const media = await saveMedia(file, String(form.get('label') ?? file.name));
          return Response.json({ media }, { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          return Response.json({ error: error instanceof Error ? error.message : 'Upload failed.' }, { status: 400 });
        }
      },
    },
  },
});
