import { createHmac, randomUUID } from 'node:crypto';

export function imageKitConfigured() {
  return Boolean(process.env['IMAGEKIT_PUBLIC_KEY'] && process.env['IMAGEKIT_PRIVATE_KEY'] && process.env['IMAGEKIT_URL_ENDPOINT']);
}

export function imageKitUploadAuthorization() {
  const publicKey = process.env['IMAGEKIT_PUBLIC_KEY'];
  const privateKey = process.env['IMAGEKIT_PRIVATE_KEY'];
  if (!publicKey || !privateKey || !process.env['IMAGEKIT_URL_ENDPOINT']) {
    throw new Error('ImageKit environment variables are not configured.');
  }
  const token = randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 30 * 60;
  const signature = createHmac('sha1', privateKey).update(token + expire).digest('hex');
  return { publicKey, token, expire, signature };
}

export type ImageKitUploadResult = {
  fileId: string;
  name: string;
  url: string;
  filePath: string;
  size: number;
  fileType: string;
  mimeType: string;
};

export async function deleteImageKitFile(fileId: string) {
  const privateKey = process.env['IMAGEKIT_PRIVATE_KEY'];
  if (!privateKey) throw new Error('IMAGEKIT_PRIVATE_KEY is not configured.');
  const auth = Buffer.from(`${privateKey}:`).toString('base64');
  const response = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!response.ok && response.status !== 404) throw new Error(`ImageKit delete failed (${response.status}).`);
}
