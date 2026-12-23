import 'server-only';
import { ObjectId } from 'mongodb';
import { getAdminPassword, getMediaCollection, getPostsCollection } from './db.js';
import { countWords, estimateReadingTime, slugify } from './blogSeo.js';

export const SITE_URL = (process.env.SITE_URL || 'https://acollabmedia.com').replace(/\/+$/, '');

export function cleanText(value, max = 5000) {
  return String(value ?? '')
    .trim()
    .slice(0, max);
}

export function cleanTags(value) {
  const list = Array.isArray(value) ? value : String(value || '').split(',');
  const seen = new Set();
  const tags = [];
  for (const raw of list) {
    const tag = cleanText(raw, 60);
    const key = tag.toLowerCase();
    if (tag && !seen.has(key)) {
      seen.add(key);
      tags.push(tag);
    }
  }
  return tags.slice(0, 20);
}

function normalizeDate(value, fallback = null) {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date;
}

function normalizeSeo(seo) {
  const input = seo && typeof seo === 'object' ? seo : {};
  const schemaTypes = ['BlogPosting', 'Article', 'NewsArticle'];
  return {
    metaTitle: cleanText(input.metaTitle, 120),
    metaDescription: cleanText(input.metaDescription, 320),
    focusKeyword: cleanText(input.focusKeyword, 120),
    canonicalUrl: cleanText(input.canonicalUrl, 500),
    ogTitle: cleanText(input.ogTitle, 120),
    ogDescription: cleanText(input.ogDescription, 320),
    ogImage: cleanText(input.ogImage, 1000),
    noIndex: Boolean(input.noIndex),
    schemaType: schemaTypes.includes(input.schemaType) ? input.schemaType : 'BlogPosting',
    keywords: cleanText(input.keywords, 300),
  };
}

function normalizePost(input, existing = null) {
  const title = cleanText(input.title, 240);
  const content = String(input.content ?? '');
  const wordCount = countWords(content);
  const status = input.status === 'published' ? 'published' : 'draft';
  const now = new Date();
  const publishedAt = normalizeDate(
    input.publishedAt,
    existing?.publishedAt || (status === 'published' ? now : null)
  );
  const readingTimeInput = Number(input.readingTime);

  return {
    title,
    slug: slugify(input.slug || title),
    excerpt: cleanText(input.excerpt, 600),
    content,
    coverImage: cleanText(input.coverImage, 1000),
    coverImageAlt: cleanText(input.coverImageAlt, 240),
    category: cleanText(input.category, 80),
    tags: cleanTags(input.tags),
    author: cleanText(input.author, 120) || 'A Collab Media',
    status,
    featured: Boolean(input.featured),
    publishedAt: status === 'published' ? publishedAt || now : publishedAt,
    updatedAt: now,
    readingTime:
      Number.isFinite(readingTimeInput) && readingTimeInput > 0
        ? Math.min(120, Math.round(readingTimeInput))
        : estimateReadingTime(wordCount),
    wordCount,
    seo: normalizeSeo(input.seo),
    ...(existing ? {} : { createdAt: now }),
  };
}

export function serializePost(doc) {
  if (!doc) return null;
  return {
    ...doc,
    _id: doc._id.toString(),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
  };
}

function parseId(id) {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

async function uniqueSlug(posts, baseSlug, excludeId = null) {
  let slug = baseSlug || `post-${Date.now()}`;
  let suffix = 2;
  for (;;) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await posts.findOne(query, { projection: { _id: 1 } });
    if (!exists) return slug;
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

function adminError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function isAdminRequest(request, bodyPassword = '') {
  const headerPassword = request.headers.get('x-admin-password') || '';
  const authHeader = request.headers.get('authorization') || '';
  const bearerPassword = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const supplied = String(headerPassword || bearerPassword || bodyPassword || '');
  return supplied.length > 0 && supplied === getAdminPassword();
}

export async function getPublishedPosts() {
  const posts = await getPostsCollection();
  const docs = await posts
    .find({ status: 'published' })
    .sort({ publishedAt: -1, updatedAt: -1 })
    .toArray();
  return docs.map(serializePost);
}

export async function getPublishedPostBySlug(slug) {
  const posts = await getPostsCollection();
  const doc = await posts.findOne({ slug, status: 'published' });
  return serializePost(doc);
}

export async function getRelatedPosts(post, limit = 3) {
  const all = await getPublishedPosts();
  const others = all.filter((item) => item.slug !== post.slug);
  const sameCategory = others.filter((item) => post.category && item.category === post.category);
  const sameTags = others.filter(
    (item) =>
      !sameCategory.includes(item) &&
      (item.tags || []).some((tag) => (post.tags || []).includes(tag))
  );
  const rest = others.filter((item) => !sameCategory.includes(item) && !sameTags.includes(item));
  return [...sameCategory, ...sameTags, ...rest].slice(0, limit);
}

export async function getAdminPosts() {
  const posts = await getPostsCollection();
  const docs = await posts.find({}).sort({ updatedAt: -1 }).toArray();
  return docs.map(serializePost);
}

export async function getAdminPostById(id) {
  const objectId = parseId(id);
  if (!objectId) throw adminError('Invalid post id.', 400);
  const posts = await getPostsCollection();
  const doc = await posts.findOne({ _id: objectId });
  return serializePost(doc);
}

export async function createPostRecord(input = {}) {
  if (!cleanText(input.title)) throw adminError('Title is required.', 400);
  const posts = await getPostsCollection();
  const data = normalizePost(input);
  data.slug = await uniqueSlug(posts, data.slug);
  const result = await posts.insertOne(data);
  const saved = await posts.findOne({ _id: result.insertedId });
  return serializePost(saved);
}

export async function updatePostRecord(id, input = {}) {
  const objectId = parseId(id);
  if (!objectId) throw adminError('Invalid post id.', 400);
  const posts = await getPostsCollection();
  const existing = await posts.findOne({ _id: objectId });
  if (!existing) throw adminError('Post not found.', 404);
  if (!cleanText(input.title)) throw adminError('Title is required.', 400);
  const data = normalizePost(input, existing);
  data.slug = await uniqueSlug(posts, data.slug, objectId);
  await posts.updateOne({ _id: objectId }, { $set: data });
  const saved = await posts.findOne({ _id: objectId });
  return serializePost(saved);
}

export async function deletePostRecord(id) {
  const objectId = parseId(id);
  if (!objectId) throw adminError('Invalid post id.', 400);
  const posts = await getPostsCollection();
  const result = await posts.deleteOne({ _id: objectId });
  if (!result.deletedCount) throw adminError('Post not found.', 404);
  return { ok: true };
}

export async function createMediaRecord({ dataUrl, filename } = {}) {
  const match = /^data:([^;,]+);base64,(.+)$/.exec(String(dataUrl || ''));
  if (!match) throw adminError('Invalid image data.', 400);
  const contentType = match[1];
  if (!contentType.startsWith('image/')) throw adminError('Only image uploads are allowed.', 400);
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 8 * 1024 * 1024) throw adminError('Image must be smaller than 8 MB.', 413);
  const media = await getMediaCollection();
  const result = await media.insertOne({
    filename: cleanText(filename, 180) || 'image',
    contentType,
    size: buffer.length,
    data: buffer,
    createdAt: new Date(),
  });
  return {
    url: `/api/media/${result.insertedId.toString()}`,
    id: result.insertedId.toString(),
    filename: cleanText(filename, 180) || 'image',
    contentType,
    size: buffer.length,
  };
}

export async function getMediaBuffer(id) {
  const objectId = parseId(id);
  if (!objectId) return null;
  const media = await getMediaCollection();
  const doc = await media.findOne({ _id: objectId });
  if (!doc) return null;
  const raw = doc.data;
  const buffer = Buffer.isBuffer(raw)
    ? raw
    : raw?.buffer
      ? Buffer.from(raw.buffer)
      : Buffer.from(raw);
  return {
    contentType: doc.contentType,
    size: doc.size || buffer.length,
    buffer,
  };
}

export function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function getSitemapEntries() {
  const today = new Date().toISOString().slice(0, 10);
  const entries = [
    { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
    {
      loc: `${SITE_URL}/influencer-marketing-agency-india`,
      lastmod: today,
      changefreq: 'monthly',
      priority: '0.9',
    },
    { loc: `${SITE_URL}/blog`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_URL}/creators/jiya-kapoor`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/creators/kajal`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/creators/dianna`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/creators/gauri`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/creators/priyanka`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' },
    { loc: `${SITE_URL}/creators/riya`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' },
  ];

  try {
    const posts = await getPostsCollection();
    const docs = await posts
      .find(
        { status: 'published', 'seo.noIndex': { $ne: true } },
        { projection: { slug: 1, updatedAt: 1, publishedAt: 1 } }
      )
      .sort({ publishedAt: -1 })
      .toArray();

    for (const doc of docs) {
      const date = doc.updatedAt || doc.publishedAt;
      entries.push({
        loc: `${SITE_URL}/blog/${doc.slug}`,
        lastmod: date ? new Date(date).toISOString().slice(0, 10) : null,
        changefreq: 'monthly',
        priority: '0.8',
      });
    }
  } catch (error) {
    console.error('Sitemap database lookup failed:', error?.message || error);
  }

  return entries;
}

export function renderSitemapXml(entries) {
  const body = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${
          entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
        }\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export async function buildSitemapXml() {
  return renderSitemapXml(await getSitemapEntries());
}

export function handleApiError(error, fallbackMessage = 'Something went wrong.') {
  const isDuplicate = error?.code === 11000;
  const status = isDuplicate ? 409 : error?.status || error?.statusCode || 500;
  const message = isDuplicate
    ? 'A post with this slug already exists.'
    : process.env.NODE_ENV === 'production'
      ? fallbackMessage
      : error?.message || fallbackMessage;
  if (!isDuplicate) console.error(error);
  return Response.json({ error: message }, { status });
}
