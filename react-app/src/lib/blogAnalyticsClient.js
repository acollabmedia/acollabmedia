import { apiUrl } from './blogApi.js';

const ENDPOINT = '/api/blog-analytics';

function sendEvent(payload) {
  if (typeof window === 'undefined') return;
  const url = apiUrl(ENDPOINT);
  const body = JSON.stringify(payload);
  try {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon && navigator.sendBeacon(url, blob)) return;
  } catch {
    // Fall back to fetch below.
  }
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function trackBlogView(slug) {
  if (!slug || typeof window === 'undefined') return;
  const key = `acm_blog_view:${slug}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    // Storage can be unavailable in private browsing; still count the view.
  }
  sendEvent({ type: 'view', slug });
}

export function trackBlogClick(slug) {
  if (!slug || typeof window === 'undefined') return;
  sendEvent({ type: 'click', slug });
}
