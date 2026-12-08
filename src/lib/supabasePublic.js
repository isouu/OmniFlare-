import { captureException } from './sentry.js';

export const SUPABASE_URL = 'https://arkvtdsgseymnhiolgka.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_sm6IWAn76AZvJGd3g6ATxQ_0pZEm_Eq';

const PUBLIC_PROJECT_COLUMNS =
  'id,title,description,cover_url,gallery,category,offer_tier,live_url,featured,status,sort_order,created_at';
const PUBLIC_PROJECT_COLUMNS_LEGACY =
  'id,title,description,cover_url,gallery,category,live_url,featured,status,sort_order,created_at';

function getHeaders(extra = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export function sanitizePublicUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

export function getLocalizedField(value, lang = 'en') {
  let parsed = value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = value;
      }
    }
  }
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return (
      (typeof parsed[lang] === 'string' && parsed[lang].trim()) ||
      (typeof parsed.en === 'string' && parsed.en.trim()) ||
      (typeof parsed.fr === 'string' && parsed.fr.trim()) ||
      (typeof parsed.ar === 'string' && parsed.ar.trim()) ||
      ''
    );
  }
  return typeof parsed === 'string' ? parsed : '';
}

export async function fetchPublishedProjects() {
  const endpoint = `${SUPABASE_URL}/rest/v1/projects?select=${PUBLIC_PROJECT_COLUMNS}&status=eq.published&order=sort_order.asc,created_at.desc`;
  let res = await fetch(endpoint, { headers: getHeaders() });
  if (res.status === 400) {
    const legacyEndpoint = `${SUPABASE_URL}/rest/v1/projects?select=${PUBLIC_PROJECT_COLUMNS_LEGACY}&status=eq.published&order=sort_order.asc,created_at.desc`;
    res = await fetch(legacyEndpoint, { headers: getHeaders() });
  }
  if (!res.ok) {
    const err = new Error(`Failed to fetch projects (${res.status})`);
    captureException(err, { scope: 'fetchPublishedProjects', status: res.status });
    throw err;
  }
  const rows = await res.json();
  if (!Array.isArray(rows)) return [];
  return rows.map((proj, idx) => ({
    ...proj,
    serialIndex: idx + 1,
  }));
}

export async function trackOrderByCode(orderCode) {
  const code = String(orderCode || '').trim().toUpperCase();
  const res = await fetch(`/api/orders/track?code=${encodeURIComponent(code)}`);
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload.error || `Failed to track order (${res.status})`);
    err.code = payload.code || null;
    err.status = res.status;
    if (res.status >= 500 && payload.code !== 'TRACKING_NOT_INITIALIZED') {
      captureException(err, { scope: 'trackOrderByCode', status: res.status });
    }
    throw err;
  }
  return payload.order;
}

export async function submitContactMessage({
  name,
  email,
  phone,
  projectType,
  budget,
  subject,
  message,
  lang = 'en',
}) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: String(name || '').trim(),
      email: String(email || '').trim(),
      phone: String(phone || '').trim(),
      projectType: String(projectType || '').trim(),
      budget: String(budget || '').trim(),
      subject: String(subject || '').trim(),
      message: String(message || '').trim(),
      lang,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload.error || `Failed to submit message (${res.status})`);
    err.code = payload.code || null;
    err.status = res.status;
    if (res.status >= 500) {
      captureException(err, { scope: 'submitContactMessage', status: res.status });
    }
    throw err;
  }
  return payload;
}

export async function fetchPublishedReviews() {
  try {
    const res = await fetch('/api/reviews');
    if (!res.ok) return [];
    const payload = await res.json().catch(() => ({}));
    return Array.isArray(payload.reviews) ? payload.reviews : [];
  } catch {
    return [];
  }
}

export async function submitClientReview({ author, business, rating = 5, quote, lang = 'en' }) {
  const res = await fetch('/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      author: String(author || '').trim(),
      business: String(business || '').trim(),
      rating: Number(rating) || 5,
      quote: String(quote || '').trim(),
      lang,
    }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload.error || `Failed to submit review (${res.status})`);
    err.code = payload.code || null;
    err.status = res.status;
    throw err;
  }
  return payload.review;
}

