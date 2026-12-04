import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { extractYouTubeId, validateMedia } from '@/lib/blog/schema';
import { assertStorageConfigured, cloudStorageEnabled, readCloudRows, replaceCloudRows } from '@/lib/mongo-storage.server';
import { deleteImageKitFile, type ImageKitUploadResult } from '@/lib/imagekit.server';

export type StoredGalleryItem = {
  id: string;
  kind: 'photo' | 'video';
  storage_path?: string;
  mime_type?: string;
  size_bytes?: number;
  youtube_id?: string;
  thumbnail?: string;
  created_at: string;
  updated_at?: string;
  url?: string;
  imagekit_file_id?: string;
  file_path?: string;
};

export type GalleryItem = {
  id: string;
  kind: 'photo' | 'video';
  url: string;
  youtube_id?: string;
  thumbnail?: string;
  created_at: string;
  updated_at?: string;
};

const dataDir = path.join(process.cwd(), 'data');
const galleryDir = path.join(dataDir, 'gallery');
const galleryFile = path.join(dataDir, 'gallery.json');

export const publicGalleryUrl = (id: string) => `/api/public/gallery/${id}`;

async function readGalleryRows(): Promise<StoredGalleryItem[]> {
  assertStorageConfigured();
  if (cloudStorageEnabled) return readCloudRows<StoredGalleryItem>('gallery_media');
  try {
    const value: unknown = JSON.parse(await readFile(galleryFile, 'utf8'));
    if (!Array.isArray(value)) throw new Error('Gallery data file is not a list.');
    return value as StoredGalleryItem[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    await mkdir(dataDir, { recursive: true });
    await writeFile(galleryFile, '[]\n', { flag: 'wx' }).catch((writeError) => {
      if ((writeError as NodeJS.ErrnoException).code !== 'EEXIST') throw writeError;
    });
    return [];
  }
}

async function writeGalleryRows(rows: StoredGalleryItem[]) {
  assertStorageConfigured();
  if (cloudStorageEnabled) return replaceCloudRows('gallery_media', rows);
  await mkdir(dataDir, { recursive: true });
  const temp = `${galleryFile}.${randomUUID()}.tmp`;
  await writeFile(temp, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
  await rename(temp, galleryFile);
}

function versionedPhotoUrl(item: Pick<StoredGalleryItem, 'id' | 'updated_at'>) {
  const base = publicGalleryUrl(item.id);
  if (!item.updated_at) return base;
  const ts = Date.parse(item.updated_at);
  return Number.isNaN(ts) ? base : `${base}?v=${ts}`;
}

function toClientItem(item: StoredGalleryItem): GalleryItem {
  if (item.kind === 'video') {
    return {
      id: item.id,
      kind: 'video',
      url: `https://www.youtube.com/embed/${item.youtube_id}`,
      ...(item.youtube_id ? { youtube_id: item.youtube_id } : {}),
      thumbnail: item.thumbnail || `https://i.ytimg.com/vi/${item.youtube_id}/maxresdefault.jpg`,
      created_at: item.created_at,
      ...(item.updated_at ? { updated_at: item.updated_at } : {}),
    };
  }
  return {
    id: item.id,
    kind: 'photo',
    url: item.url || versionedPhotoUrl(item),
    created_at: item.created_at,
    ...(item.updated_at ? { updated_at: item.updated_at } : {}),
  };
}

export async function galleryPhotoById(id: string) {
  const rows = await readGalleryRows();
  const item = rows.find((row) => row.id === id && row.kind === 'photo');
  return item ?? null;
}

export function galleryFilePath(storagePath: string) {
  if (!storagePath) throw new Error('Photo file path is missing.');
  const filePath = path.resolve(galleryDir, storagePath);
  if (path.dirname(filePath) !== path.resolve(galleryDir)) throw new Error('Invalid gallery file path.');
  return filePath;
}

export async function listPublicGallery(page = 0, limit = 24, kind: 'photo' | 'video') {
  const rows = (await readGalleryRows())
    .filter((item) => item.kind === kind)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    items: rows.slice(page * limit, page * limit + limit).map(toClientItem),
    total: rows.length,
  };
}

export async function listAdminGallery() {
  const rows = (await readGalleryRows()).sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    photos: rows.filter((item) => item.kind === 'photo').map(toClientItem),
    videos: rows.filter((item) => item.kind === 'video').map(toClientItem),
  };
}

export async function addGalleryPhoto(file: File) {
  if (!file.size || file.size > 10 * 1024 * 1024) throw new Error('Maximum photo size is 10 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const spec = validateMedia(file.type, file.size, bytes.subarray(0, 16));
  if (spec.kind !== 'image') throw new Error('Use JPG, PNG or WEBP image files.');
  const id = randomUUID();
  const storage_path = `${id}.${spec.ext}`;
  await mkdir(galleryDir, { recursive: true });
  await writeFile(path.join(galleryDir, storage_path), bytes, { flag: 'wx' });
  const item: StoredGalleryItem = {
    id,
    kind: 'photo',
    storage_path,
    mime_type: file.type,
    size_bytes: file.size,
    created_at: new Date().toISOString(),
  };
  try {
    await writeGalleryRows([item, ...(await readGalleryRows())]);
  } catch (error) {
    await unlink(path.join(galleryDir, storage_path)).catch(() => undefined);
    throw error;
  }
  return toClientItem(item);
}

export async function replaceGalleryPhoto(id: string, file: File) {
  if (!file.size || file.size > 10 * 1024 * 1024) throw new Error('Maximum photo size is 10 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const spec = validateMedia(file.type, file.size, bytes.subarray(0, 16));
  if (spec.kind !== 'image') throw new Error('Use JPG, PNG or WEBP image files.');
  const rows = await readGalleryRows();
  const existing = rows.find((item) => item.id === id && item.kind === 'photo');
  if (!existing) throw new Error('Photo not found.');
  const storage_path = `${id}-${randomUUID().slice(0, 8)}.${spec.ext}`;
  await mkdir(galleryDir, { recursive: true });
  await writeFile(path.join(galleryDir, storage_path), bytes, { flag: 'wx' });
  const updated: StoredGalleryItem = {
    ...existing,
    storage_path,
    mime_type: file.type,
    size_bytes: file.size,
    updated_at: new Date().toISOString(),
  };
  try {
    await writeGalleryRows(rows.map((row) => (row.id === id ? updated : row)));
  } catch (error) {
    await unlink(path.join(galleryDir, storage_path)).catch(() => undefined);
    throw error;
  }
  if (existing.storage_path && existing.storage_path !== storage_path) {
    await unlink(galleryFilePath(existing.storage_path)).catch(() => undefined);
  }
  return toClientItem(updated);
}

export async function registerImageKitGalleryPhoto(upload: ImageKitUploadResult, replaceId?: string) {
  if (!cloudStorageEnabled) throw new Error('Configure MongoDB before using ImageKit uploads.');
  const rows = await readGalleryRows();
  const existing = replaceId ? rows.find((row) => row.id === replaceId && row.kind === 'photo') : undefined;
  if (replaceId && !existing) throw new Error('Photo not found.');
  const id = existing?.id ?? randomUUID();
  const item: StoredGalleryItem = {
    id,
    kind: 'photo',
    storage_path: '',
    mime_type: upload.mimeType,
    size_bytes: upload.size,
    url: upload.url,
    imagekit_file_id: upload.fileId,
    file_path: upload.filePath,
    created_at: existing?.created_at ?? new Date().toISOString(),
    ...(existing ? { updated_at: new Date().toISOString() } : {}),
  };
  await writeGalleryRows(existing ? rows.map((row) => row.id === id ? item : row) : [item, ...rows]);
  if (existing?.imagekit_file_id) await deleteImageKitFile(existing.imagekit_file_id);
  return toClientItem(item);
}

export async function addGalleryVideo(youtubeUrl: string) {
  const youtubeId = extractYouTubeId(youtubeUrl);
  if (!youtubeId) {
    throw new Error('Invalid YouTube URL. Use a valid YouTube link like https://youtu.be/VIDEO_ID or https://youtube.com/watch?v=VIDEO_ID');
  }
  const item: StoredGalleryItem = {
    id: randomUUID(),
    kind: 'video',
    youtube_id: youtubeId,
    thumbnail: `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
    created_at: new Date().toISOString(),
  };
  await writeGalleryRows([item, ...(await readGalleryRows())]);
  return toClientItem(item);
}

export async function updateGalleryVideo(id: string, youtubeUrl: string) {
  const youtubeId = extractYouTubeId(youtubeUrl);
  if (!youtubeId) {
    throw new Error('Invalid YouTube URL. Use a valid YouTube link like https://youtu.be/VIDEO_ID or https://youtube.com/watch?v=VIDEO_ID');
  }
  const rows = await readGalleryRows();
  const existing = rows.find((item) => item.id === id && item.kind === 'video');
  if (!existing) throw new Error('Video not found.');
  const updated: StoredGalleryItem = {
    ...existing,
    youtube_id: youtubeId,
    thumbnail: `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
    updated_at: new Date().toISOString(),
  };
  await writeGalleryRows(rows.map((row) => (row.id === id ? updated : row)));
  return toClientItem(updated);
}

export async function deleteGalleryItem(id: string) {
  const rows = await readGalleryRows();
  const existing = rows.find((item) => item.id === id);
  if (!existing) throw new Error('Media item not found.');
  if (existing.kind === 'photo' && existing.imagekit_file_id) {
    await deleteImageKitFile(existing.imagekit_file_id);
  } else if (existing.kind === 'photo' && existing.storage_path) {
    await unlink(galleryFilePath(existing.storage_path)).catch((error) => {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    });
  }
  await writeGalleryRows(rows.filter((row) => row.id !== id));
  return { ok: true };
}
