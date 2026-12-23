import { buildSitemapXml } from '@/lib/blogStore.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const xml = await buildSitemapXml();
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
