import { createMediaRecord, handleApiError, isAdminRequest } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Unauthorized. Please enter the admin password.' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const media = await createMediaRecord(body);
    return Response.json(media, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
