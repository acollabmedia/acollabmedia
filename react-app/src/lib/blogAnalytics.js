import 'server-only';
import { getBlogAnalyticsCollection, getPostsCollection } from './db.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const ALLOWED_DAYS = [7, 30, 90];
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toDateKey(date = new Date()) {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function shiftDateKey(key, days) {
  const [year, month, day] = key.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS);
  return shifted.toISOString().slice(0, 10);
}

export function normalizeAnalyticsDays(value) {
  const days = Number(value);
  return ALLOWED_DAYS.includes(days) ? days : 30;
}

export async function recordBlogEvent({ type, slug } = {}) {
  const eventType = type === 'view' || type === 'click' ? type : '';
  const cleanSlug = String(slug || '').trim().toLowerCase();
  if (!eventType || !cleanSlug || cleanSlug.length > 200 || !SLUG_PATTERN.test(cleanSlug)) {
    const error = new Error('Invalid analytics event.');
    error.status = 400;
    throw error;
  }

  const posts = await getPostsCollection();
  const published = await posts.findOne(
    { slug: cleanSlug, status: 'published' },
    { projection: { _id: 1 } }
  );
  if (!published) {
    const error = new Error('Post not found.');
    error.status = 404;
    throw error;
  }

  const analytics = await getBlogAnalyticsCollection();
  const date = toDateKey();
  const field = eventType === 'view' ? 'views' : 'clicks';
  const update = {
    $inc: { [field]: 1 },
    $set: { updatedAt: new Date() },
    $setOnInsert: { createdAt: new Date() },
  };

  try {
    await analytics.updateOne({ slug: cleanSlug, date }, update, { upsert: true });
  } catch (error) {
    if (error?.code === 11000) {
      await analytics.updateOne({ slug: cleanSlug, date }, {
        $inc: { [field]: 1 },
        $set: { updatedAt: new Date() },
      });
    } else {
      throw error;
    }
  }

  return { ok: true, type: eventType, slug: cleanSlug };
}

function toIsoDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export async function getBlogAnalytics(daysInput = 30) {
  const days = normalizeAnalyticsDays(daysInput);
  const endDate = toDateKey();
  const startDate = shiftDateKey(endDate, -(days - 1));
  const match = { date: { $gte: startDate, $lte: endDate } };

  const posts = await getPostsCollection();
  const analytics = await getBlogAnalyticsCollection();
  const [postDocs, postStats, dayStats] = await Promise.all([
    posts
      .find(
        {},
        {
          projection: {
            title: 1,
            slug: 1,
            status: 1,
            category: 1,
            publishedAt: 1,
          },
        }
      )
      .sort({ publishedAt: -1, updatedAt: -1 })
      .toArray(),
    analytics
      .aggregate([
        { $match: match },
        {
          $group: {
            _id: '$slug',
            views: { $sum: '$views' },
            clicks: { $sum: '$clicks' },
          },
        },
      ])
      .toArray(),
    analytics
      .aggregate([
        { $match: match },
        {
          $group: {
            _id: '$date',
            views: { $sum: '$views' },
            clicks: { $sum: '$clicks' },
          },
        },
      ])
      .toArray(),
  ]);

  const statsBySlug = new Map();
  postStats.forEach((item) => {
    statsBySlug.set(item._id, {
      views: Number(item.views) || 0,
      clicks: Number(item.clicks) || 0,
    });
  });

  const seenSlugs = new Set();
  const rows = postDocs.map((post) => {
    seenSlugs.add(post.slug);
    const stat = statsBySlug.get(post.slug) || { views: 0, clicks: 0 };
    return {
      _id: post._id.toString(),
      title: post.title || '(Untitled)',
      slug: post.slug,
      status: post.status,
      category: post.category || '',
      publishedAt: toIsoDate(post.publishedAt),
      views: stat.views,
      clicks: stat.clicks,
      clickRate: stat.views > 0 ? Math.round((stat.clicks / stat.views) * 1000) / 10 : 0,
    };
  });

  statsBySlug.forEach((stat, slug) => {
    if (seenSlugs.has(slug)) return;
    rows.push({
      _id: `removed-${slug}`,
      title: slug,
      slug,
      status: 'removed',
      category: '',
      publishedAt: null,
      views: stat.views,
      clicks: stat.clicks,
      clickRate: stat.views > 0 ? Math.round((stat.clicks / stat.views) * 1000) / 10 : 0,
    });
  });

  rows.sort(
    (a, b) =>
      b.views - a.views ||
      b.clicks - a.clicks ||
      String(a.title).localeCompare(String(b.title))
  );

  const dailyStats = new Map(dayStats.map((item) => [item._id, item]));
  const trend = [];
  for (let index = 0; index < days; index += 1) {
    const date = shiftDateKey(startDate, index);
    const stat = dailyStats.get(date);
    trend.push({
      date,
      views: Number(stat?.views) || 0,
      clicks: Number(stat?.clicks) || 0,
    });
  }

  const totals = rows.reduce(
    (acc, row) => {
      acc.views += row.views;
      acc.clicks += row.clicks;
      if (row.views > 0 || row.clicks > 0) acc.activePosts += 1;
      return acc;
    },
    { views: 0, clicks: 0, activePosts: 0 }
  );

  return {
    days,
    startDate,
    endDate,
    totals: {
      ...totals,
      clickRate: totals.views > 0 ? Math.round((totals.clicks / totals.views) * 1000) / 10 : 0,
      publishedPosts: postDocs.filter((post) => post.status === 'published').length,
      totalPosts: postDocs.length,
    },
    trend,
    rows,
  };
}
