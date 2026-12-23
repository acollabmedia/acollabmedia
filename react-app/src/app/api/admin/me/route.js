import { isAdminRequest } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Unauthorized. Please enter the admin password.' }, { status: 401 });
  }
  return Response.json({ ok: true });
}
