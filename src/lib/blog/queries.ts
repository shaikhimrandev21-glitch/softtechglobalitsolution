import { queryOptions } from '@tanstack/react-query';
import { listPublicBlogs, getPublicBlog } from './public.functions';
import { adminOverview, listAdminBlogs, getAdminBlog, listMedia } from './admin.functions';
export const publicBlogsQuery = (search = '', category = '', page = 0, limit = 9) => queryOptions({ queryKey: ['public-blogs', search, category, page, limit], queryFn: () => listPublicBlogs({ data: { search, category, page, limit } }), staleTime: 0 });
export const publicBlogQuery = (slug: string) => queryOptions({ queryKey: ['public-blog', slug], queryFn: () => getPublicBlog({ data: { slug } }), staleTime: 0 });
export const overviewQuery = () => queryOptions({ queryKey: ['admin-overview'], queryFn: () => adminOverview() });
export const adminBlogsQuery = (search = '', category = '', status = '', page = 0) => queryOptions({ queryKey: ['admin-blogs', search, category, status, page], queryFn: () => listAdminBlogs({ data: { search, category, status, page } }) });
export const adminBlogQuery = (id: string) => queryOptions({ queryKey: ['admin-blog', id], queryFn: () => getAdminBlog({ data: { id } }) });
export const mediaQuery = (page = 0) => queryOptions({ queryKey: ['admin-media', page], queryFn: () => listMedia({ data: { page } }) });