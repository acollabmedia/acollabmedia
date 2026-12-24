import { getBlogAnalytics } from '@/lib/blogAnalytics.js';
import { handleApiError, isAdminRequest } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: 'Unauthorized. Please enter the admin password.' }, { status: 401 });
  }
  try {
    const days = new URL(request.url).searchParams.get('days');
    const analytics = await getBlogAnalytics(days);
    return Response.json(analytics);
  } catch (error) {
    return handleApiError(error);
  }
}
