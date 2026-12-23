import {
  deletePostRecord,
  getAdminPostById,
  handleApiError,
  isAdminRequest,
  updatePostRecord,
} from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

function unauthorized() {
  return Response.json({ error: 'Unauthorized. Please enter the admin password.' }, { status: 401 });
}

export async function GET(request, { params }) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { id } = await params;
    const post = await getAdminPostById(id);
    if (!post) {
      return Response.json({ error: 'Post not found.' }, { status: 404 });
    }
    return Response.json({ post });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request, { params }) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const post = await updatePostRecord(id, body);
    return Response.json({ post });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request, { params }) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { id } = await params;
    const result = await deletePostRecord(id);
    return Response.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
