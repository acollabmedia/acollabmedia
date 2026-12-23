import { isAdminRequest } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (!isAdminRequest(request, body?.password)) {
    return Response.json({ error: 'Incorrect password.' }, { status: 401 });
  }
  return Response.json({ ok: true });
}
