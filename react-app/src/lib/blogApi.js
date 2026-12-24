const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
const PASSWORD_KEY = 'acm_blog_admin_password';

export function getStoredPassword() {
  try {
    return sessionStorage.getItem(PASSWORD_KEY) || '';
  } catch {
    return '';
  }
}

export function storePassword(password) {
  try {
    if (password) sessionStorage.setItem(PASSWORD_KEY, password);
    else sessionStorage.removeItem(PASSWORD_KEY);
  } catch {
    // ignore storage errors
  }
}

export function apiUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export function absoluteUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://acollabmedia.com';
  return `${origin}${apiUrl(path)}`;
}

async function request(path, { method = 'GET', body, password, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const adminPassword = password ?? getStoredPassword();
  if (adminPassword) headers['x-admin-password'] = adminPassword;

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new Error('Could not reach the blog API. Make sure the server is running.');
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const rawError = payload?.error;
    const message =
      typeof rawError === 'string'
        ? rawError
        : rawError?.message || `Request failed with status ${response.status}.`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function fetchPublishedPosts(signal) {
  const data = await request('/api/posts', { signal });
  return data?.posts || [];
}

export async function fetchPublishedPost(slug, signal) {
  const data = await request(`/api/posts/${encodeURIComponent(slug)}`, { signal });
  return data?.post || null;
}

export async function loginAdmin(password) {
  return request('/api/admin/login', { method: 'POST', body: { password }, password });
}

export async function checkAdmin(password) {
  return request('/api/admin/me', { password });
}

export async function fetchAdminPosts(password, signal) {
  const data = await request('/api/admin/posts', { password, signal });
  return data?.posts || [];
}

export async function fetchAdminPost(id, password, signal) {
  const data = await request(`/api/admin/posts/${encodeURIComponent(id)}`, { password, signal });
  return data?.post || null;
}

export async function createPost(post, password) {
  const data = await request('/api/admin/posts', { method: 'POST', body: post, password });
  return data?.post || null;
}

export async function updatePost(id, post, password) {
  const data = await request(`/api/admin/posts/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: post,
    password,
  });
  return data?.post || null;
}

export async function deletePost(id, password) {
  return request(`/api/admin/posts/${encodeURIComponent(id)}`, { method: 'DELETE', password });
}

export async function fetchBlogAnalytics(days = 30, password, signal) {
  const query = encodeURIComponent(days);
  return request(`/api/admin/analytics?days=${query}`, { password, signal });
}

export async function uploadImage(file, password) {
  if (!file) throw new Error('No file selected.');
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Image must be smaller than 8 MB.');

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.readAsDataURL(file);
  });

  return request('/api/admin/upload', {
    method: 'POST',
    body: { dataUrl, filename: file.name },
    password,
  });
}
