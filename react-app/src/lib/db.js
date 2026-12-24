import 'server-only';
import { MongoClient } from 'mongodb';

const DEFAULT_DB = 'acollabmedia';

const globalForMongo = globalThis;
const mongoState =
  globalForMongo.__acollabMongo ||
  (globalForMongo.__acollabMongo = {
    clientPromise: null,
    indexesReady: false,
  });

function getUri() {
  const uri = String(process.env.MONGODB_URI || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  if (!uri) {
    throw new Error('MONGODB_URI is required. Add your live MongoDB connection string.');
  }
  return uri;
}

function getDbName() {
  return (
    String(process.env.MONGODB_DB || DEFAULT_DB)
      .trim()
      .replace(/^["']|["']$/g, '') || DEFAULT_DB
  );
}

async function connect() {
  if (!mongoState.clientPromise) {
    const client = new MongoClient(getUri(), {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    });
    mongoState.clientPromise = client.connect().catch((error) => {
      mongoState.clientPromise = null;
      throw error;
    });
  }
  return mongoState.clientPromise;
}

export async function getDb() {
  const client = await connect();
  const db = client.db(getDbName());

  if (!mongoState.indexesReady) {
    mongoState.indexesReady = true;
    try {
      await db.collection('posts').createIndex({ slug: 1 }, { unique: true });
      await db.collection('posts').createIndex({ status: 1, publishedAt: -1 });
      await db.collection('posts').createIndex({ updatedAt: -1 });
      await db.collection('blog_analytics').createIndex({ slug: 1, date: 1 }, { unique: true });
      await db.collection('blog_analytics').createIndex({ date: 1 });
    } catch (error) {
      mongoState.indexesReady = false;
      throw error;
    }
  }

  return db;
}

export async function getPostsCollection() {
  const db = await getDb();
  return db.collection('posts');
}

export async function getMediaCollection() {
  const db = await getDb();
  return db.collection('media');
}

export async function getBlogAnalyticsCollection() {
  const db = await getDb();
  return db.collection('blog_analytics');
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || 'acollabmedia2026';
}
