import { useQueryClient } from '@tanstack/react-query';
import { validateMedia } from '@/lib/blog/schema';
import { upload as imageKitUpload, type UploadResponse } from '@imagekit/javascript';

type ImageKitAuth = { enabled: true; publicKey: string; token: string; expire: number; signature: string };

async function uploadToImageKit(file: File): Promise<UploadResponse | null> {
  const response = await fetch('/api/imagekit/auth', { credentials: 'same-origin', cache: 'no-store' });
  const result = await response.json() as ImageKitAuth | { enabled?: false; error?: string };
  if (!response.ok) throw new Error('Sign in to upload media.');
  if (!result.enabled) return null;
  const auth = result as ImageKitAuth;
  return imageKitUpload({
    file,
    fileName: file.name,
    token: auth.token,
    expire: auth.expire,
    signature: auth.signature,
    publicKey: auth.publicKey,
    useUniqueFileName: true,
    folder: '/softtech-global',
  });
}

async function saveCloudUpload(endpoint: string, upload: UploadResponse & { mimeType: string }, label: string, replaceId?: string) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ upload, label, ...(replaceId ? { replace_id: replaceId } : {}) }),
  });
  const result = await response.json() as { media?: unknown; item?: unknown; error?: string };
  if (!response.ok) throw new Error(result.error ?? 'Could not save uploaded media.');
  return result;
}

/** Uploads a blog image or video to private blog storage. */
export function useMediaUpload() {
  const qc = useQueryClient();
  return async (file: File) => {
    validateMedia(file.type, file.size, new Uint8Array(await file.slice(0, 16).arrayBuffer()));
    const remote = await uploadToImageKit(file);
    if (remote) {
      const result = await saveCloudUpload('/api/media/upload', { ...remote, mimeType: file.type }, file.name.slice(0, 200));
      const media = result.media as { id: string; kind: 'image' | 'video'; url: string } | undefined;
      if (!media) throw new Error('Upload succeeded but media record could not be saved.');
      await qc.invalidateQueries({ queryKey: ['admin-media'] });
      await qc.invalidateQueries({ queryKey: ['admin-overview'] });
      return media;
    }
    const form = new FormData();
    form.append('file', file);
    form.append('label', file.name.slice(0, 200));
    const response = await fetch('/api/media/upload', { method: 'POST', body: form, credentials: 'same-origin' });
    const result = (await response.json()) as { media?: { id: string; kind: 'image' | 'video'; url: string }; error?: string };
    if (!response.ok || !result.media) throw new Error(result.error ?? 'Upload failed. Please try again.');
    await qc.invalidateQueries({ queryKey: ['admin-media'] });
    await qc.invalidateQueries({ queryKey: ['admin-overview'] });
    return result.media;
  };
}

/** Uploads a company gallery photo (independent of blog media). */
export function useGalleryPhotoUpload() {
  const qc = useQueryClient();
  return async (file: File) => {
    const spec = validateMedia(file.type, file.size, new Uint8Array(await file.slice(0, 16).arrayBuffer()));
    if (spec.kind !== 'image') throw new Error('Use JPG, PNG or WEBP image files.');
    const remote = await uploadToImageKit(file);
    if (remote) {
      const result = await saveCloudUpload('/api/gallery/upload', { ...remote, mimeType: file.type }, file.name);
      const item = result.item as { id: string; kind: 'photo' | 'video'; url: string } | undefined;
      if (!item) throw new Error('Upload succeeded but media record could not be saved.');
      await Promise.all([qc.invalidateQueries({ queryKey: ['gallery-admin'] }), qc.invalidateQueries({ queryKey: ['gallery-public-photos'] })]);
      return item;
    }
    const form = new FormData();
    form.append('file', file);
    const response = await fetch('/api/gallery/upload', { method: 'POST', body: form, credentials: 'same-origin' });
    const result = (await response.json()) as { item?: { id: string; kind: 'photo' | 'video'; url: string }; error?: string };
    if (!response.ok || !result.item) throw new Error(result.error ?? 'Upload failed. Please try again.');
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['gallery-admin'] }),
      qc.invalidateQueries({ queryKey: ['gallery-public-photos'] }),
    ]);
    return result.item;
  };
}

/** Replaces an existing company gallery photo in place. */
export function useGalleryPhotoReplace() {
  const qc = useQueryClient();
  return async (id: string, file: File) => {
    const spec = validateMedia(file.type, file.size, new Uint8Array(await file.slice(0, 16).arrayBuffer()));
    if (spec.kind !== 'image') throw new Error('Use JPG, PNG or WEBP image files.');
    const remote = await uploadToImageKit(file);
    if (remote) {
      const result = await saveCloudUpload('/api/gallery/upload', { ...remote, mimeType: file.type }, file.name, id);
      const item = result.item as { id: string; kind: 'photo' | 'video'; url: string } | undefined;
      if (!item) throw new Error('Upload succeeded but media record could not be updated.');
      await Promise.all([qc.invalidateQueries({ queryKey: ['gallery-admin'] }), qc.invalidateQueries({ queryKey: ['gallery-public-photos'] })]);
      return item;
    }
    const form = new FormData();
    form.append('file', file);
    form.append('replace_id', id);
    const response = await fetch('/api/gallery/upload', { method: 'POST', body: form, credentials: 'same-origin' });
    const result = (await response.json()) as { item?: { id: string; kind: 'photo' | 'video'; url: string }; error?: string };
    if (!response.ok || !result.item) throw new Error(result.error ?? 'Update failed. Please try again.');
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['gallery-admin'] }),
      qc.invalidateQueries({ queryKey: ['gallery-public-photos'] }),
    ]);
    return result.item;
  };
}
