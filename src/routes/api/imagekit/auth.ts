import { createFileRoute } from '@tanstack/react-router';
import { getAdminSession } from '@/lib/blog/local-auth.server';
import { imageKitConfigured, imageKitUploadAuthorization } from '@/lib/imagekit.server';
import { cloudStorageEnabled } from '@/lib/mongo-storage.server';

export const Route = createFileRoute('/api/imagekit/auth')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = request.headers.get('origin');
        if (origin && new URL(origin).host !== new URL(request.url).host) return Response.json({ error: 'Request origin is not allowed.' }, { status: 403 });
        if (!getAdminSession(request.headers.get('cookie') ?? '')) return Response.json({ error: 'Sign in to upload media.' }, { status: 401 });
        if (process.env['NODE_ENV'] === 'production' && (!cloudStorageEnabled || !imageKitConfigured())) {
          return Response.json({ error: 'Production media storage is not configured. Set MongoDB and ImageKit environment variables.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
        }
        if (!cloudStorageEnabled || !imageKitConfigured()) return Response.json({ enabled: false }, { headers: { 'Cache-Control': 'no-store' } });
        return Response.json({ enabled: true, ...imageKitUploadAuthorization() }, { headers: { 'Cache-Control': 'no-store' } });
      },
    },
  },
});
