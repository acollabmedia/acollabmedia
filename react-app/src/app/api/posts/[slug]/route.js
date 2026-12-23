import { getPublishedPostBySlug, handleApiError } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const post = await getPublishedPostBySlug(slug);
    if (!post) {
      return Response.json({ error: 'Post not found.' }, { status: 404 });
    }
    return Response.json(
      { post },
      { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
