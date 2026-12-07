export const SUPABASE_URL = 'https://arkvtdsgseymnhiolgka.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_sm6IWAn76AZvJGd3g6ATxQ_0pZEm_Eq';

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
  const endpoint = `${SUPABASE_URL}/rest/v1/projects?select=*&status=eq.published&order=sort_order.asc,created_at.desc`;
  const res = await fetch(endpoint, { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(`Failed to fetch projects (${res.status})`);
  }
  const rows = await res.json();
  if (!Array.isArray(rows)) return [];
  return rows.map((proj, idx) => ({
    ...proj,
    serialIndex: idx + 1,
  }));
}

export async function submitContactMessage({ name, email, subject, message, lang = 'en' }) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: String(name || '').trim(),
      email: String(email || '').trim(),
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
    throw err;
  }
  return payload;
}
