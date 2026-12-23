import { getMediaBuffer } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const media = await getMediaBuffer(id);
    if (!media) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(media.buffer), {
      headers: {
        'Content-Type': media.contentType,
        'Content-Length': String(media.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error(error);
    return new Response(null, { status: 500 });
  }
}
