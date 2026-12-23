import { getPostsCollection } from '@/lib/db.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const posts = await getPostsCollection();
    await posts.findOne({}, { projection: { _id: 1 } });
    return Response.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error?.message || error);
    const code = /MONGODB_URI is required/.test(error?.message || '')
      ? 'MissingMONGODB_URI'
      : error?.name || 'Error';
    return Response.json(
      {
        ok: false,
        database: 'disconnected',
        error: 'Database connection failed.',
        code,
      },
      { status: 503 }
    );
  }
}
