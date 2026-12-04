import { MongoClient, type Collection, type Document, type OptionalUnlessRequiredId } from 'mongodb';
import { createSecureContext, getCACertificates } from 'node:tls';
import atlasRootAuthorities from './mongodb-atlas-roots.pem?raw';

type Row = { id: string; [key: string]: unknown };

const uri = process.env['MONGODB_URI'];
const dbName = process.env['MONGODB_DB'] || 'softtech_global';
let clientPromise: Promise<MongoClient> | undefined;

// Atlas certificates chain to Google Trust Services or Let's Encrypt. Add their
// public root CAs explicitly while retaining the normal Node trust store. On
// Windows development machines include the OS store too; Vercel's Linux
// runtime must use its bundled store (its OpenSSL system-cert path is absent).
const atlasRoots = atlasRootAuthorities.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g) ?? [];
const nodeAuthorities = getCACertificates('default');
const systemAuthorities = process.env['VERCEL'] === '1' ? [] : getCACertificates('system');
const mongoTlsContext = createSecureContext({ ca: [...new Set([...nodeAuthorities, ...systemAuthorities, ...atlasRoots])] });

export const cloudStorageEnabled = Boolean(uri);
export function assertStorageConfigured() {
  if (process.env['NODE_ENV'] === 'production' && !uri) {
    throw new Error('MONGODB_URI is required for the production content store.');
  }
}

function mongoClient() {
  if (!uri) throw new Error('MONGODB_URI is required for deployed content storage.');
  if (!clientPromise) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000, secureContext: mongoTlsContext });
    clientPromise = client.connect();
  }
  return clientPromise;
}

async function collection(name: string): Promise<Collection<Document>> {
  const client = await mongoClient();
  return client.db(dbName).collection<Document>(name);
}

const names: Record<string, string> = {
  'blogs.json': 'blogs',
  'media.json': 'blog_media',
  'gallery.json': 'gallery_media',
};

export function mongoCollectionName(file: string) {
  const name = names[file];
  if (!name) throw new Error(`Unknown content collection: ${file}`);
  return name;
}

export async function readCloudRows<T extends Row>(name: string): Promise<T[]> {
  const rows = await (await collection(name)).find({}, { projection: { _id: 0 } }).toArray();
  return rows as unknown as T[];
}

export async function replaceCloudRows<T extends Row>(name: string, rows: T[]) {
  const col = await collection(name);
  await col.deleteMany({});
  if (rows.length) {
    const documents = rows.map((row) => ({ ...row, _id: row.id })) as unknown as OptionalUnlessRequiredId<Document>[];
    await col.insertMany(documents);
  }
}
