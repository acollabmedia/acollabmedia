import { recordBlogEvent } from '@/lib/blogAnalytics.js';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return Response.json({ error: 'Invalid payload.' }, { status: 400 });
    }
    await recordBlogEvent(body);
    return Response.json({ ok: true }, { status: 202 });
  } catch (error) {
    if (error?.status === 400 || error?.status === 404) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error('Blog analytics error:', error?.message || error);
    return Response.json({ error: 'Could not record analytics.' }, { status: 500 });
  }
}
