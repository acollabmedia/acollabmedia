import { getPublishedPosts, handleApiError } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const posts = await getPublishedPosts();
    return Response.json(
      { posts },
      { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
