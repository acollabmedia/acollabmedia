import {
  createPostRecord,
  getAdminPosts,
  handleApiError,
  isAdminRequest,
} from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

function unauthorized() {
  return Response.json({ error: 'Unauthorized. Please enter the admin password.' }, { status: 401 });
}

export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const posts = await getAdminPosts();
    return Response.json({ posts });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const body = await request.json().catch(() => ({}));
    const post = await createPostRecord(body);
    return Response.json({ post }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
