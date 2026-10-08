// Blog API client — talks to /api/* Vercel serverless functions
// In local dev, proxies to the Express dev server on :3001
const IS_DEV = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const BASE = IS_DEV ? 'http://localhost:3001/api' : '/api';

function getStudioPass() {
  return sessionStorage.getItem('rise_studio_pass') || '';
}

function studioHeaders() {
  return {
    'Content-Type': 'application/json',
    'X-Studio-Pass': getStudioPass(),
  };
}

// ─── Public ──────────────────────────────────────────────────────────────────

export async function getPosts({ tag, limit = 20, page = 1, search } = {}) {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (limit) params.set('limit', limit);
  if (page > 1) params.set('page', page);
  if (search) params.set('search', search);
  const qs = params.toString();
  const res = await fetch(`${BASE}/posts${qs ? `?${qs}` : ''}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.details || data.error || 'Failed to fetch posts');
  }
  return res.json();
}

export async function getPost(idOrSlug) {
  const pass = getStudioPass();
  const headers = {};
  if (pass) {
    headers['X-Studio-Pass'] = pass;
  }
  const res = await fetch(`${BASE}/posts?id=${encodeURIComponent(idOrSlug)}`, {
    headers,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.details || data.error || 'Post not found');
  }
  return res.json();
}

export async function recordPostView(idOrSlug) {
  try {
    const res = await fetch(`${BASE}/posts?action=view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: idOrSlug }),
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// ─── Studio (authenticated) ───────────────────────────────────────────────────

export async function verifyPasscode(passcode) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${BASE}/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
      signal: controller.signal,
    });
    return res.ok;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Request timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function getAllPostsStudio({ limit = 50, page = 1, filter, search } = {}) {
  const params = new URLSearchParams({ limit, page });
  if (filter && filter !== 'ALL') params.set('filter', filter);
  if (search) params.set('search', search);
  const res = await fetch(`${BASE}/posts?${params}`, {
    headers: studioHeaders(),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.details || data.error || 'Failed to fetch posts');
  }
  return res.json();
}

export async function duplicatePost(id) {
  const res = await fetch(`${BASE}/posts?action=duplicate&id=${encodeURIComponent(id)}`, {
    method: 'POST',
    headers: studioHeaders(),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.details || data.error || 'Failed to duplicate post');
  }
  return res.json();
}

export async function createPost(data) {
  const res = await fetch(`${BASE}/posts`, {
    method: 'POST',
    headers: studioHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create post');
  return res.json();
}

export async function updatePost(id, data) {
  const res = await fetch(`${BASE}/posts?id=${id}`, {
    method: 'PATCH',
    headers: studioHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update post');
  return res.json();
}

export async function deletePost(id) {
  const res = await fetch(`${BASE}/posts?id=${id}`, {
    method: 'DELETE',
    headers: studioHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete post');
  return res.json();
}

export async function uploadImage(base64File, fileName) {
  const res = await fetch(`${BASE}/upload`, {
    method: 'POST',
    headers: studioHeaders(),
    body: JSON.stringify({ file: base64File, fileName }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Upload failed');
  }
  return res.json();
}

export async function deleteImage(fileId) {
  if (!fileId) return { success: true };
  const res = await fetch(`${BASE}/upload?fileId=${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: studioHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Delete image failed');
  }
  return res.json();
}

// Slugify helper (mirror of server)
export function slugify(text) {
  if (!text) return '';
  return String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/['’‘"`]/g, '')
    .replace(/[^\p{L}\p{N}\p{M}-]+/gu, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function estimateReadTime(content) {
  const words = (content || '').replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}
