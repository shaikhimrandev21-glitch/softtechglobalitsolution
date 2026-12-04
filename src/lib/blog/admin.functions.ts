import { createMiddleware, createServerFn } from '@tanstack/react-start';
import { getRequestHeader, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { getAdminSession } from './local-auth.server';
import { articleSchema } from './schema';
import { adminBlog, adminBlogs, deleteBlog as removeBlog, deleteMedia as removeMedia, listMedia as readMedia, overview, saveBlog as writeBlog } from './local-store.server';

const requireAdmin = createMiddleware().server(async ({ next }) => {
  if (!getAdminSession(getRequestHeader('cookie') ?? '')) throw new Error('Sign in to the local admin panel first.');
  setResponseHeader('Cache-Control', 'no-store');
  return next();
});

export const adminOverview = createServerFn({ method: 'GET' }).middleware([requireAdmin]).handler(async () => overview());
export const listAdminBlogs = createServerFn({ method: 'GET' })
  .middleware([requireAdmin])
  .inputValidator((value: unknown) => z.object({ search: z.string().max(200).default(''), category: z.string().default(''), status: z.string().default(''), page: z.number().int().min(0).default(0) }).parse(value))
  .handler(({ data }) => adminBlogs(data));
export const getAdminBlog = createServerFn({ method: 'GET' })
  .middleware([requireAdmin])
  .inputValidator((value: unknown) => z.object({ id: z.uuid() }).parse(value))
  .handler(({ data }) => adminBlog(data.id));
export const saveBlog = createServerFn({ method: 'POST' })
  .middleware([requireAdmin])
  .inputValidator((value: unknown) => articleSchema.parse(value))
  .handler(({ data }) => writeBlog(data));
export const deleteBlog = createServerFn({ method: 'POST' })
  .middleware([requireAdmin])
  .inputValidator((value: unknown) => z.object({ id: z.uuid() }).parse(value))
  .handler(({ data }) => removeBlog(data.id));
export const listMedia = createServerFn({ method: 'GET' })
  .middleware([requireAdmin])
  .inputValidator((value: unknown) => z.object({ page: z.number().int().min(0).default(0) }).parse(value))
  .handler(({ data }) => readMedia(data.page));
export const deleteMedia = createServerFn({ method: 'POST' })
  .middleware([requireAdmin])
  .inputValidator((value: unknown) => z.object({ id: z.uuid() }).parse(value))
  .handler(({ data }) => removeMedia(data.id));
