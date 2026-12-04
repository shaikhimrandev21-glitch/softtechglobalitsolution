import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ArticleInput, ContentNode } from './schema';
import { isPublic, mediaIds, publicMediaUrl, validateMedia } from './schema';
import { toStoredContent } from './content-storage';
import { assertStorageConfigured, cloudStorageEnabled, mongoCollectionName, readCloudRows, replaceCloudRows } from '@/lib/mongo-storage.server';
import { deleteImageKitFile, type ImageKitUploadResult } from '@/lib/imagekit.server';

export type Blog = Omit<ArticleInput, 'content'> & {
  id: string;
  content: ContentNode;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
export type Media = {
  id: string;
  kind: 'image' | 'video';
  bucket: 'blog-images' | 'blog-videos';
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  label: string;
  created_by: string | null;
  created_at: string;
  url?: string;
  imagekit_file_id?: string;
  file_path?: string;
};

const dataDir = path.join(process.cwd(), 'data');
const uploadsDir = path.join(dataDir, 'uploads');
const blogsFile = path.join(dataDir, 'blogs.json');
const mediaFile = path.join(dataDir, 'media.json');

async function readRows<T>(file: string): Promise<T[]> {
  assertStorageConfigured();
  if (cloudStorageEnabled) return readCloudRows<T & { id: string }>(mongoCollectionName(path.basename(file)));
  try {
    const value: unknown = JSON.parse(await readFile(file, 'utf8'));
    if (!Array.isArray(value)) throw new Error(`Local data file is not a list: ${path.basename(file)}`);
    return value as T[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    await mkdir(dataDir, { recursive: true });
    await writeFile(file, '[]\n', { flag: 'wx' }).catch((writeError) => {
      if ((writeError as NodeJS.ErrnoException).code !== 'EEXIST') throw writeError;
    });
    return [];
  }
}

async function writeRows<T>(file: string, rows: T[]) {
  assertStorageConfigured();
  if (cloudStorageEnabled) {
    await replaceCloudRows(mongoCollectionName(path.basename(file)), rows as (T & { id: string })[]);
    return;
  }
  await mkdir(dataDir, { recursive: true });
  const temp = `${file}.${randomUUID()}.tmp`;
  await writeFile(temp, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
  await rename(temp, file);
}

export const allBlogs = () => readRows<Blog>(blogsFile);
export const allMedia = () => readRows<Media>(mediaFile);

export async function publicBlogs({ search = '', category = '', page = 0, limit = 9 }: { search?: string; category?: string; page?: number; limit?: number }) {
  const rows = (await allBlogs()).filter((blog) => isPublic(blog.status, blog.publish_at));
  const filtered = rows.filter((blog) => (!category || blog.category === category) && (!search || blog.title.toLowerCase().includes(search.toLowerCase()))).sort((a, b) => b.publish_at.localeCompare(a.publish_at) || a.id.localeCompare(b.id));
  return { blogs: filtered.slice(page * limit, (page + 1) * limit), total: filtered.length };
}

export async function publicBlog(slug: string) {
  const blogs = (await allBlogs()).filter((blog) => isPublic(blog.status, blog.publish_at));
  const blog = blogs.find((row) => row.slug === slug);
  if (!blog) return null;
  const related = blogs.filter((row) => row.category === blog.category && row.id !== blog.id).sort((a, b) => b.publish_at.localeCompare(a.publish_at)).slice(0, 3);
  return { blog, related };
}

export async function overview() {
  const [blogs, media] = await Promise.all([allBlogs(), allMedia()]);
  const published = blogs.filter((blog) => blog.status === 'published' && new Date(blog.publish_at) <= new Date());
  return {
    total: blogs.length,
    published: published.length,
    draft: blogs.filter((blog) => blog.status === 'draft').length,
    scheduled: blogs.filter((blog) => blog.status === 'published' && new Date(blog.publish_at) > new Date()).length,
    images: media.filter((item) => item.kind === 'image').length,
    videos: media.filter((item) => item.kind === 'video').length,
  };
}

export async function adminBlogs({ search = '', category = '', status = '', page = 0 }: { search?: string; category?: string; status?: string; page?: number }) {
  const blogs = (await allBlogs()).filter((blog) => (!search || blog.title.toLowerCase().includes(search.toLowerCase())) && (!category || blog.category === category) && (!status || blog.status === status)).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return { blogs: blogs.slice(page * 12, page * 12 + 12), total: blogs.length };
}

export async function adminBlog(id: string) {
  const blog = (await allBlogs()).find((row) => row.id === id);
  if (!blog) throw new Error('Article not found.');
  const ids = new Set([blog.featured_media_id, blog.video_media_id, ...mediaIds(blog.content)].filter((value): value is string => Boolean(value)));
  const media = Object.fromEntries((await allMedia()).filter((item) => ids.has(item.id)).map((item) => [item.id, item.url || publicMediaUrl(item.id)]));
  return { blog, media };
}

export async function saveBlog(input: ArticleInput) {
  const blogs = await allBlogs();
  const ids = new Set([input.featured_media_id, input.video_media_id, ...mediaIds(input.content)].filter((value): value is string => Boolean(value)));
  const media = (await allMedia()).filter((item) => ids.has(item.id));
  if (media.length !== ids.size) throw new Error('Some article media could not be found.');
  if (input.featured_media_id && !media.some((item) => item.id === input.featured_media_id && item.kind === 'image')) throw new Error('Featured media must be an image.');
  if (input.video_media_id && !media.some((item) => item.id === input.video_media_id && item.kind === 'video')) throw new Error('Article video must be a video.');
  const { id, ...fields } = input;
  const now = new Date().toISOString();
  const existing = id ? blogs.find((blog) => blog.id === id) : undefined;
  if (id && !existing) throw new Error('Article not found.');
  if (blogs.some((blog) => blog.slug === input.slug && blog.id !== id)) throw new Error('This URL is already used by another article.');
  const saved: Blog = {
    ...fields,
    content: toStoredContent(input.content) as ContentNode,
    id: id ?? randomUUID(),
    created_by: existing?.created_by ?? null,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };
  await writeRows(blogsFile, existing ? blogs.map((blog) => blog.id === id ? saved : blog) : [saved, ...blogs]);
  return { id: saved.id, slug: saved.slug };
}

export async function deleteBlog(id: string) {
  const blogs = await allBlogs();
  if (!blogs.some((blog) => blog.id === id)) throw new Error('Article not found.');
  await writeRows(blogsFile, blogs.filter((blog) => blog.id !== id));
  return { ok: true };
}

export async function listMedia(page = 0) {
  const media = (await allMedia()).sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    media: media.slice(page * 24, page * 24 + 24).map((item) => ({ ...item, url: item.url || publicMediaUrl(item.id) })),
    total: media.length,
  };
}

export async function saveMedia(file: File, label: string) {
  if (!file.size || file.size > 100 * 1024 * 1024) throw new Error('Maximum file size is 100 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const spec = validateMedia(file.type, file.size, bytes.subarray(0, 16));
  const id = randomUUID();
  const storage_path = `${id}.${spec.ext}`;
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, storage_path), bytes, { flag: 'wx' });
  const item: Omit<Media, 'url'> = {
    id,
    kind: spec.kind,
    bucket: spec.kind === 'image' ? 'blog-images' : 'blog-videos',
    storage_path,
    mime_type: file.type,
    size_bytes: file.size,
    label: label.slice(0, 200),
    created_by: null,
    created_at: new Date().toISOString(),
  };
  try {
    await writeRows(mediaFile, [...await allMedia(), item]);
  } catch (error) {
    await unlink(path.join(uploadsDir, storage_path)).catch(() => undefined);
    throw error;
  }
  return { ...item, url: publicMediaUrl(id) };
}

export async function registerImageKitMedia(upload: ImageKitUploadResult, label: string) {
  if (!cloudStorageEnabled) throw new Error('Configure MongoDB before using ImageKit uploads.');
  const imageKitHost = process.env['IMAGEKIT_URL_ENDPOINT'] ? new URL(process.env['IMAGEKIT_URL_ENDPOINT']).hostname : '';
  if (new URL(upload.url).hostname !== imageKitHost) throw new Error('Uploaded file URL does not match the configured ImageKit endpoint.');
  if ((upload.fileType === 'image') !== upload.mimeType.startsWith('image/')) throw new Error('Uploaded media type does not match its file metadata.');
  const id = randomUUID();
  const kind = upload.fileType === 'image' ? 'image' : 'video';
  const item: Omit<Media, 'url'> & { url: string; imagekit_file_id: string; file_path: string } = {
    id,
    kind,
    bucket: kind === 'image' ? 'blog-images' : 'blog-videos',
    storage_path: '',
    mime_type: upload.mimeType,
    size_bytes: upload.size,
    label: label.slice(0, 200),
    created_by: null,
    created_at: new Date().toISOString(),
    url: upload.url,
    imagekit_file_id: upload.fileId,
    file_path: upload.filePath,
  };
  await writeRows(mediaFile, [...await allMedia(), item]);
  return item;
}

export async function mediaById(id: string) {
  return (await allMedia()).find((item) => item.id === id);
}

export async function mediaFilePath(item: Pick<Media, 'storage_path'>) {
  const filePath = path.resolve(uploadsDir, item.storage_path);
  if (path.dirname(filePath) !== path.resolve(uploadsDir)) throw new Error('Invalid media path.');
  return filePath;
}

export async function publicMedia(id: string) {
  const [item, blogs] = await Promise.all([mediaById(id), allBlogs()]);
  if (!item) return null;
  const linked = blogs.some((blog) => isPublic(blog.status, blog.publish_at) && (
    blog.featured_media_id === id || blog.video_media_id === id || mediaIds(blog.content).includes(id)
  ));
  return linked ? item : null;
}

export async function deleteMedia(id: string) {
  const [item, blogs, media] = await Promise.all([mediaById(id), allBlogs(), allMedia()]);
  if (!item) throw new Error('Media not found.');
  const linked = blogs.some((blog) => blog.featured_media_id === id || blog.video_media_id === id || mediaIds(blog.content).includes(id));
  if (linked) throw new Error('This media is used in an article. Remove or replace it there first.');
  await writeRows(mediaFile, media.filter((row) => row.id !== id));
  if ('imagekit_file_id' in item && typeof item.imagekit_file_id === 'string') await deleteImageKitFile(item.imagekit_file_id);
  else await unlink(await mediaFilePath(item)).catch((error) => {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  });
  return { ok: true };
}
