import express from 'express';
import cors from 'cors';
import { ObjectId } from 'mongodb';
import { getAdminPassword, getMediaCollection, getPostsCollection } from './db.js';

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '15mb' }));

const SITE_URL = process.env.SITE_URL || 'https://acollabmedia.com';

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function isAdmin(req) {
  const headerPassword = req.headers['x-admin-password'];
  const authHeader = req.headers.authorization || '';
  const bearerPassword = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const supplied = String(headerPassword || bearerPassword || req.body?.password || '');
  return supplied.length > 0 && supplied === getAdminPassword();
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) {
    res.status(401).json({ error: 'Unauthorized. Please enter the admin password.' });
    return;
  }
  next();
}

function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function cleanText(value, max = 5000) {
  return String(value ?? '').trim().slice(0, max);
}

function cleanTags(value) {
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

function countWords(markdown) {
  const plain = String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return 0;
  return plain.split(' ').filter(Boolean).length;
}

function estimateReadingTime(wordCount) {
  return Math.max(1, Math.ceil(wordCount / 200));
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
    publishedAt: status === 'published' ? (publishedAt || now) : publishedAt,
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

function serializePost(doc) {
  if (!doc) return null;
  return {
    ...doc,
    _id: doc._id.toString(),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
  };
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

function parseId(id) {
  if (!ObjectId.isValid(id)) return null;
  return new ObjectId(id);
}

app.get('/api/health', async (req, res) => {
  try {
    const posts = await getPostsCollection();
    await posts.findOne({}, { projection: { _id: 1 } });
    res.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error?.message || error);
    const code = /MONGODB_URI is required/.test(error?.message || '')
      ? 'MissingMONGODB_URI'
      : error?.name || 'Error';
    res.status(503).json({
      ok: false,
      database: 'disconnected',
      error: 'Database connection failed.',
      code,
    });
  }
});

app.post('/api/admin/login', (req, res) => {
  if (!isAdmin(req)) {
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }
  res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ ok: true });
});

app.get('/api/posts', asyncRoute(async (req, res) => {
  const posts = await getPostsCollection();
  const docs = await posts
    .find({ status: 'published' })
    .sort({ publishedAt: -1, updatedAt: -1 })
    .toArray();
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({ posts: docs.map(serializePost) });
}));

app.get('/api/posts/:slug', asyncRoute(async (req, res) => {
  const posts = await getPostsCollection();
  const doc = await posts.findOne({ slug: req.params.slug, status: 'published' });
  if (!doc) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({ post: serializePost(doc) });
}));

app.get('/api/admin/posts', requireAdmin, asyncRoute(async (req, res) => {
  const posts = await getPostsCollection();
  const docs = await posts.find({}).sort({ updatedAt: -1 }).toArray();
  res.json({ posts: docs.map(serializePost) });
}));

app.get('/api/admin/posts/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid post id.' });
    return;
  }
  const posts = await getPostsCollection();
  const doc = await posts.findOne({ _id: id });
  if (!doc) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  res.json({ post: serializePost(doc) });
}));

app.post('/api/admin/posts', requireAdmin, asyncRoute(async (req, res) => {
  const input = req.body || {};
  if (!cleanText(input.title)) {
    res.status(400).json({ error: 'Title is required.' });
    return;
  }
  const posts = await getPostsCollection();
  const data = normalizePost(input);
  data.slug = await uniqueSlug(posts, data.slug);
  const result = await posts.insertOne(data);
  const saved = await posts.findOne({ _id: result.insertedId });
  res.status(201).json({ post: serializePost(saved) });
}));

app.put('/api/admin/posts/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid post id.' });
    return;
  }
  const posts = await getPostsCollection();
  const existing = await posts.findOne({ _id: id });
  if (!existing) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  const input = req.body || {};
  if (!cleanText(input.title)) {
    res.status(400).json({ error: 'Title is required.' });
    return;
  }
  const data = normalizePost(input, existing);
  data.slug = await uniqueSlug(posts, data.slug, id);
  await posts.updateOne({ _id: id }, { $set: data });
  const saved = await posts.findOne({ _id: id });
  res.json({ post: serializePost(saved) });
}));

app.delete('/api/admin/posts/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid post id.' });
    return;
  }
  const posts = await getPostsCollection();
  const result = await posts.deleteOne({ _id: id });
  if (!result.deletedCount) {
    res.status(404).json({ error: 'Post not found.' });
    return;
  }
  res.json({ ok: true });
}));

app.post('/api/admin/upload', requireAdmin, asyncRoute(async (req, res) => {
  const { dataUrl, filename } = req.body || {};
  const match = /^data:([^;,]+);base64,(.+)$/.exec(String(dataUrl || ''));
  if (!match) {
    res.status(400).json({ error: 'Invalid image data.' });
    return;
  }
  const contentType = match[1];
  if (!contentType.startsWith('image/')) {
    res.status(400).json({ error: 'Only image uploads are allowed.' });
    return;
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 8 * 1024 * 1024) {
    res.status(413).json({ error: 'Image must be smaller than 8 MB.' });
    return;
  }
  const media = await getMediaCollection();
  const result = await media.insertOne({
    filename: cleanText(filename, 180) || 'image',
    contentType,
    size: buffer.length,
    data: buffer,
    createdAt: new Date(),
  });
  res.status(201).json({
    url: `/api/media/${result.insertedId.toString()}`,
    id: result.insertedId.toString(),
    filename: cleanText(filename, 180) || 'image',
    contentType,
    size: buffer.length,
  });
}));

app.get('/api/media/:id', asyncRoute(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(404).end();
    return;
  }
  const media = await getMediaCollection();
  const doc = await media.findOne({ _id: id });
  if (!doc) {
    res.status(404).end();
    return;
  }
  res.set('Content-Type', doc.contentType);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.set('Content-Length', String(doc.size));
  res.send(Buffer.from(doc.data.buffer));
}));

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrlEntry(loc, lastmod, changefreq = 'monthly', priority = '0.7') {
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : ''}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

async function buildSitemap() {
  const posts = await getPostsCollection();
  const docs = await posts
    .find({ status: 'published' }, { projection: { slug: 1, updatedAt: 1, publishedAt: 1 } })
    .sort({ publishedAt: -1 })
    .toArray();

  const entries = [
    buildUrlEntry(`${SITE_URL}/`, new Date().toISOString().slice(0, 10), 'weekly', '1.0'),
    buildUrlEntry(`${SITE_URL}/influencer-marketing-agency-india/`, new Date().toISOString().slice(0, 10), 'monthly', '0.9'),
    buildUrlEntry(`${SITE_URL}/blog`, new Date().toISOString().slice(0, 10), 'weekly', '0.9'),
    buildUrlEntry(`${SITE_URL}/creators/jiya-kapoor`, '2026-12-22', 'monthly', '0.8'),
    buildUrlEntry(`${SITE_URL}/creators/kajal`, '2026-12-22', 'monthly', '0.8'),
    buildUrlEntry(`${SITE_URL}/creators/dianna`, '2026-12-22', 'monthly', '0.8'),
    buildUrlEntry(`${SITE_URL}/creators/gauri`, '2026-12-22', 'monthly', '0.8'),
    buildUrlEntry(`${SITE_URL}/creators/priyanka`, '2026-12-22', 'monthly', '0.8'),
    buildUrlEntry(`${SITE_URL}/creators/riya`, '2026-12-22', 'monthly', '0.8'),
  ];

  for (const doc of docs) {
    const date = doc.updatedAt || doc.publishedAt;
    entries.push(
      buildUrlEntry(
        `${SITE_URL}/blog/${doc.slug}`,
        date ? new Date(date).toISOString().slice(0, 10) : null,
        'monthly',
        '0.8'
      )
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

async function sendSitemap(req, res) {
  const xml = await buildSitemap();
  res.set('Content-Type', 'application/xml; charset=utf-8');
  res.set('Cache-Control', 'public, max-age=300');
  res.send(xml);
}

app.get('/sitemap.xml', asyncRoute(sendSitemap));
app.get('/api/sitemap.xml', asyncRoute(sendSitemap));

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const isDuplicate = error?.code === 11000;
  const status = isDuplicate ? 409 : error?.status || error?.statusCode || 500;
  const message = isDuplicate
    ? 'A post with this slug already exists.'
    : process.env.NODE_ENV === 'production'
      ? 'Something went wrong.'
      : error?.message || 'Something went wrong.';
  if (!isDuplicate) console.error(error);
  res.status(status).json({ error: message });
});

export default app;
