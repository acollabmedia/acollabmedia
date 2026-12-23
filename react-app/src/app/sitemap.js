import { getSitemapEntries } from '@/lib/blogStore.js';

export const revalidate = 300;

export default async function sitemap() {
  const entries = await getSitemapEntries();
  return entries.map((entry) => ({
    url: entry.loc,
    ...(entry.lastmod ? { lastModified: entry.lastmod } : {}),
    changeFrequency: entry.changefreq,
    priority: Number(entry.priority),
  }));
}
