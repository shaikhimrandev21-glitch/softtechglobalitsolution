import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { MongoClient } from 'mongodb';

const required = ['MONGODB_URI', 'IMAGEKIT_PRIVATE_KEY', 'IMAGEKIT_URL_ENDPOINT'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);

const root = process.cwd();
const dbName = process.env.MONGODB_DB || 'softtech_global';
const client = new MongoClient(process.env.MONGODB_URI);
const imageKitEndpoint = 'https://upload.imagekit.io/api/v1/files/upload';
const auth = `Basic ${Buffer.from(`${process.env.IMAGEKIT_PRIVATE_KEY}:`).toString('base64')}`;
const replace = process.argv.includes('--replace');

async function rows(name) {
  return JSON.parse(await readFile(path.join(root, 'data', name), 'utf8'));
}

function safeFile(base, stored) {
  const directory = path.resolve(root, 'data', base);
  const resolved = path.resolve(directory, stored || '');
  if (path.dirname(resolved) !== directory) throw new Error(`Invalid local path in data: ${stored}`);
  return resolved;
}

async function uploadLocal(filePath, label, folder) {
  await access(filePath);
  const bytes = await readFile(filePath);
  const form = new FormData();
  form.append('file', new Blob([bytes]), path.basename(label));
  form.append('fileName', path.basename(label));
  form.append('folder', folder);
  form.append('useUniqueFileName', 'true');
  const response = await fetch(imageKitEndpoint, { method: 'POST', headers: { Authorization: auth }, body: form });
  const body = await response.json();
  if (!response.ok) throw new Error(`ImageKit upload failed for ${label}: ${body.message || response.status}`);
  return body;
}

await client.connect();
try {
  const db = client.db(dbName);
  const collections = ['blogs', 'blog_media', 'gallery_media'];
  const populated = [];
  for (const name of collections) if (await db.collection(name).countDocuments()) populated.push(name);
  if (populated.length && !replace) {
    throw new Error(`Cloud collection(s) already contain data: ${populated.join(', ')}. Back up the database, then rerun with --replace to overwrite them.`);
  }
  if (replace) for (const name of collections) await db.collection(name).deleteMany({});

  const blogs = await rows('blogs.json');
  const media = await rows('media.json');
  const gallery = await rows('gallery.json');

  for (const item of media) {
    if (!item.storage_path) continue; // YouTube references already live in MongoDB as metadata.
    const asset = await uploadLocal(safeFile('uploads', item.storage_path), item.label || item.storage_path, '/softtech-global/blog');
    item.imagekit_file_id = asset.fileId;
    item.file_path = asset.filePath;
    item.url = asset.url;
    item.storage_path = '';
  }
  for (const item of gallery) {
    if (item.kind !== 'photo' || !item.storage_path) continue;
    const asset = await uploadLocal(safeFile('gallery', item.storage_path), item.storage_path, '/softtech-global/gallery');
    item.imagekit_file_id = asset.fileId;
    item.file_path = asset.filePath;
    item.url = asset.url;
    item.storage_path = '';
  }

  for (const [name, items] of [['blogs', blogs], ['blog_media', media], ['gallery_media', gallery]]) {
    if (items.length) await db.collection(name).insertMany(items.map((item) => ({ ...item, _id: item.id })));
    console.log(`Migrated ${items.length} records into ${name}.`);
  }
  console.log('Local content migration finished. Keep a backup of the data/ folder until the deployed site is checked.');
} finally {
  await client.close();
}
