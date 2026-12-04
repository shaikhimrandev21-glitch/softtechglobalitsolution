import { createMiddleware, createServerFn } from '@tanstack/react-start';
import { getRequestHeader, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/blog/local-auth.server';
import {
  addGalleryVideo,
  deleteGalleryItem,
  listAdminGallery,
  listPublicGallery,
  updateGalleryVideo,
} from './gallery-store.server';

const requireGalleryAdmin = createMiddleware().server(async ({ next }) => {
  if (!getAdminSession(getRequestHeader('cookie') ?? '')) {
    throw new Error('Sign in to the media admin panel first.');
  }
  setResponseHeader('Cache-Control', 'no-store');
  return next();
});

export const listPublicGalleryPhotos = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) =>
    z.object({ page: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(50).default(24) }).parse(value),
  )
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    return listPublicGallery(data.page, data.limit, 'photo');
  });

export const listPublicGalleryVideos = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) =>
    z.object({ page: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(50).default(24) }).parse(value),
  )
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    return listPublicGallery(data.page, data.limit, 'video');
  });

export const listAdminGalleryFn = createServerFn({ method: 'GET' })
  .middleware([requireGalleryAdmin])
  .handler(() => listAdminGallery());

export const addGalleryVideoFn = createServerFn({ method: 'POST' })
  .middleware([requireGalleryAdmin])
  .inputValidator((value: unknown) => z.object({ url: z.string().trim().min(1).max(2048) }).parse(value))
  .handler(({ data }) => addGalleryVideo(data.url));

export const updateGalleryVideoFn = createServerFn({ method: 'POST' })
  .middleware([requireGalleryAdmin])
  .inputValidator((value: unknown) => z.object({ id: z.uuid(), url: z.string().trim().min(1).max(2048) }).parse(value))
  .handler(({ data }) => updateGalleryVideo(data.id, data.url));

export const deleteGalleryItemFn = createServerFn({ method: 'POST' })
  .middleware([requireGalleryAdmin])
  .inputValidator((value: unknown) => z.object({ id: z.uuid() }).parse(value))
  .handler(({ data }) => deleteGalleryItem(data.id));
