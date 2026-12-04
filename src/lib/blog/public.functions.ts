import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { publicBlog, publicBlogs } from './local-store.server';

export const listPublicBlogs = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ page: z.number().int().min(0).default(0), category: z.string().max(100).default(''), search: z.string().max(200).default(''), limit: z.number().int().min(1).max(24).default(9) }).parse(value))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    return publicBlogs(data);
  });

export const getPublicBlog = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ slug: z.string().max(200) }).parse(value))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    return publicBlog(data.slug);
  });
