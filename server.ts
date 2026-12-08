import * as Sentry from '@sentry/node';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const SENTRY_DSN = process.env.SENTRY_DSN?.trim() || '';

if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 0.1,
    sendDefaultPii: false,
  });
}

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://arkvtdsgseymnhiolgka.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || 'sb_publishable_sm6IWAn76AZvJGd3g6ATxQ_0pZEm_Eq';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_MESSAGES_PER_EMAIL_24H = 3;
const MAX_MESSAGES_PER_IP_24H = 3;

// Maps key -> array of submission timestamps within the rolling 24h window
const emailHistory = new Map<string, number[]>();
const ipHistory = new Map<string, number[]>();

const RATE_LIMIT_MESSAGES: Record<string, string> = {
  en: 'You have reached the message limit. You can send a new message after 24 hours.',
  fr: 'Vous avez atteint la limite de messages. Vous pourrez en envoyer un nouveau après 24 heures.',
  ar: 'لقد تجاوزت الحد المسموح به للرسائل. يمكنك إرسال رسالة جديدة بعد مرور 24 ساعة.',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex');
}

function getRecentTimestamps(store: Map<string, number[]>, key: string, now: number): number[] {
  const existing = store.get(key);
  if (!existing) return [];
  const valid = existing.filter((ts) => now - ts < DAY_MS);
  if (valid.length === 0) {
    store.delete(key);
  } else if (valid.length !== existing.length) {
    store.set(key, valid);
  }
  return valid;
}

function recordTimestamp(store: Map<string, number[]>, key: string, now: number) {
  const recent = getRecentTimestamps(store, key, now);
  recent.push(now);
  store.set(key, recent);
}

function getLocalizedRateLimitMsg(lang: unknown): string {
  if (lang === 'ar' || lang === 'fr' || lang === 'en') {
    return RATE_LIMIT_MESSAGES[lang];
  }
  return RATE_LIMIT_MESSAGES.en;
}

async function saveMessageToSupabase(payload: {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  subject: string;
  message: string;
  ipHash: string;
}): Promise<{ ok: true } | { ok: false; rateLimited: boolean; error: string }> {
  const endpoint = `${SUPABASE_URL}/rest/v1/messages`;
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=minimal',
  };

  const fullBody = {
    name: payload.name,
    email: payload.email.toLowerCase(),
    phone: payload.phone,
    project_type: payload.projectType,
    budget: payload.budget || null,
    subject: payload.subject,
    message: payload.message,
    ip_hash: payload.ipHash,
    status: 'new',
  };

  let res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(fullBody),
  });

  if (res.ok) return { ok: true };

  let errPayload: { code?: string; message?: string; details?: string } = {};
  try {
    errPayload = (await res.json()) as { code?: string; message?: string; details?: string };
  } catch {
    errPayload = {};
  }

  const combinedMsg = `${errPayload.code || ''} ${errPayload.message || ''} ${errPayload.details || ''}`;

  // Fallback if schema.sql hasn't been re-run yet to add phone/project_type/budget/ip_hash columns
  if (
    res.status === 400 &&
    (combinedMsg.includes('ip_hash') ||
      combinedMsg.includes('phone') ||
      combinedMsg.includes('project_type') ||
      combinedMsg.includes('budget') ||
      combinedMsg.includes('PGRST204') ||
      combinedMsg.includes('42703'))
  ) {
    const metaLines = [
      `Phone / WhatsApp: ${payload.phone}`,
      `Project Type: ${payload.projectType}`,
      payload.budget ? `Budget: ${payload.budget}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const fallbackBody = {
      name: payload.name,
      email: payload.email.toLowerCase(),
      subject: payload.subject,
      message: `${metaLines}\n\n${payload.message}`,
      status: 'new',
    };

    res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(fallbackBody),
    });
    if (res.ok) return { ok: true };
    try {
      errPayload = (await res.json()) as { code?: string; message?: string; details?: string };
    } catch {
      errPayload = {};
    }
  }

  const finalMsg = `${errPayload.code || ''} ${errPayload.message || ''}`;
  if (
    finalMsg.includes('RATE_LIMIT_EMAIL') ||
    finalMsg.includes('RATE_LIMIT_IP') ||
    errPayload.code === 'P0001'
  ) {
    return {
      ok: false,
      rateLimited: true,
      error: 'Database rate limit reached.',
    };
  }

  return {
    ok: false,
    rateLimited: false,
    error: 'Unable to save message to database.',
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Server-side Contact -> Database + Resend route
  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawLang = typeof body.lang === 'string' ? body.lang : 'en';
    const rawName = typeof body.name === 'string' ? stripHeaderBreaks(body.name) : '';
    const rawEmail = typeof body.email === 'string' ? stripHeaderBreaks(body.email).toLowerCase() : '';
    const rawPhone = typeof body.phone === 'string' ? stripHeaderBreaks(body.phone) : '';
    const rawProjectType =
      typeof body.projectType === 'string' ? stripHeaderBreaks(body.projectType) : '';
    const rawBudget = typeof body.budget === 'string' ? stripHeaderBreaks(body.budget) : '';
    const rawSubject = typeof body.subject === 'string' ? stripHeaderBreaks(body.subject) : '';
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

    if (rawName.length < 1 || rawName.length > 100) {
      res.status(400).json({ ok: false, error: 'Please provide a valid name (1-100 chars).' });
      return;
    }
    if (rawEmail.length < 3 || rawEmail.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      return;
    }
    const phoneDigits = rawPhone.replace(/[^\d]/g, '');
    if (
      rawPhone.length < 7 ||
      rawPhone.length > 25 ||
      phoneDigits.length < 7 ||
      !/^[+\d\s().-]+$/.test(rawPhone)
    ) {
      res.status(400).json({ ok: false, error: 'Please provide a valid phone or WhatsApp number.' });
      return;
    }
    if (rawProjectType.length < 1 || rawProjectType.length > 80) {
      res.status(400).json({ ok: false, error: 'Please select a project type.' });
      return;
    }
    if (rawBudget.length > 80) {
      res.status(400).json({ ok: false, error: 'Budget must be 80 characters or fewer.' });
      return;
    }
    const finalSubject = rawSubject || `${rawProjectType} — ${rawName}`;
    if (finalSubject.length > 200) {
      res.status(400).json({ ok: false, error: 'Subject must be 200 characters or fewer.' });
      return;
    }
    if (rawMessage.length < 10 || rawMessage.length > 5000) {
      res.status(400).json({ ok: false, error: 'Message must be between 10 and 5000 characters.' });
      return;
    }

    const now = Date.now();
    const ipHash = hashIp(getClientIp(req));
    const recentForEmail = getRecentTimestamps(emailHistory, rawEmail, now);
    const recentForIp = getRecentTimestamps(ipHistory, ipHash, now);

    // Max 3 messages per Email per 24h AND max 3 messages per IP per 24h
    if (
      recentForEmail.length >= MAX_MESSAGES_PER_EMAIL_24H ||
      recentForIp.length >= MAX_MESSAGES_PER_IP_24H
    ) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMIT_EXCEEDED',
        error: getLocalizedRateLimitMsg(rawLang),
      });
      return;
    }

    // Persist in Supabase DB (with DB-level 24h trigger enforcement as well)
    const dbResult = await saveMessageToSupabase({
      name: rawName,
      email: rawEmail,
      phone: rawPhone,
      projectType: rawProjectType,
      budget: rawBudget,
      subject: finalSubject,
      message: rawMessage,
      ipHash,
    });

    if (!dbResult.ok) {
      if (dbResult.rateLimited) {
        recordTimestamp(emailHistory, rawEmail, now);
        res.status(429).json({
          ok: false,
          code: 'RATE_LIMIT_EXCEEDED',
          error: getLocalizedRateLimitMsg(rawLang),
        });
        return;
      }
      res.status(502).json({
        ok: false,
        error: dbResult.error,
      });
      return;
    }

    // Record successful submission in rolling 24h quotas
    recordTimestamp(emailHistory, rawEmail, now);
    recordTimestamp(ipHistory, ipHash, now);

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!resendApiKey) {
      res.status(200).json({
        ok: true,
        sent: false,
        configured: false,
        message: 'Message saved. Set RESEND_API_KEY on the server to enable email notifications.',
      });
      return;
    }

    const fromAddress = (process.env.RESEND_FROM_EMAIL || 'OmniFlare <onboarding@resend.dev>').trim();
    const toAddress = (process.env.CONTACT_TO_EMAIL || 'omniflareit@gmail.com').trim();

    const safeName = escapeHtml(rawName);
    const safeEmail = escapeHtml(rawEmail);
    const safePhone = escapeHtml(rawPhone);
    const safeProjectType = escapeHtml(rawProjectType);
    const safeBudget = rawBudget ? escapeHtml(rawBudget) : 'Not specified';
    const safeSubject = escapeHtml(finalSubject);
    const safeMessage = escapeHtml(rawMessage).replace(/\r?\n/g, '<br />');

    try {
      const resendResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toAddress],
          reply_to: rawEmail,
          subject: `[OmniFlare Quote] ${finalSubject}`,
          text: [
            `New project inquiry from ${rawName}`,
            `Email: ${rawEmail}`,
            `Phone / WhatsApp: ${rawPhone}`,
            `Project Type: ${rawProjectType}`,
            `Budget: ${rawBudget || 'Not specified'}`,
            `Subject: ${finalSubject}`,
            '',
            rawMessage,
          ].join('\n'),
          html: `
            <div style="font-family:Arial,sans-serif;background:#090C12;color:#F8FAFC;padding:24px;border-radius:12px;border:1px solid #1E293B;">
              <h2 style="margin:0 0 16px;color:#38BDF8;">New Project Inquiry — OmniFlare</h2>
              <p style="margin:6px 0;"><strong>Name:</strong> ${safeName}</p>
              <p style="margin:6px 0;"><strong>Email:</strong> ${safeEmail}</p>
              <p style="margin:6px 0;"><strong>Phone / WhatsApp:</strong> ${safePhone}</p>
              <p style="margin:6px 0;"><strong>Project Type:</strong> ${safeProjectType}</p>
              <p style="margin:6px 0;"><strong>Budget:</strong> ${safeBudget}</p>
              <p style="margin:6px 0;"><strong>Subject:</strong> ${safeSubject}</p>
              <hr style="border:0;border-top:1px solid #1E293B;margin:16px 0;" />
              <p style="margin:0;line-height:1.6;color:#CBD5E1;">${safeMessage}</p>
            </div>
          `,
        }),
      });

      if (!resendResponse.ok) {
        let errorMessage =
          'Email delivery failed. Verify your Resend API key and sender/recipient settings.';
        if (resendResponse.status === 401) {
          errorMessage = 'Invalid Resend API key. Check RESEND_API_KEY in Secrets.';
        } else if (resendResponse.status === 403 || resendResponse.status === 422) {
          errorMessage =
            'Resend rejected the sender/recipient. When using onboarding@resend.dev, CONTACT_TO_EMAIL must match your Resend account email.';
        }
        res.status(502).json({
          ok: false,
          error: errorMessage,
        });
        return;
      }

      const data = (await resendResponse.json().catch(() => ({}))) as { id?: string };
      res.status(200).json({
        ok: true,
        sent: true,
        configured: true,
        id: data.id || null,
      });
    } catch (err) {
      if (SENTRY_DSN) {
        Sentry.captureException(err);
      }
      res.status(502).json({
        ok: false,
        error: 'Unable to reach email service right now.',
      });
    }
  });

  // Password-only Admin Sign-In -> authenticates configured ADMIN_EMAIL via Supabase Auth & verifies admins role
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password || password.length > 200) {
      res.status(400).json({ ok: false, error: 'Password is required.' });
      return;
    }

    const adminEmail = (
      process.env.ADMIN_EMAIL ||
      process.env.CONTACT_TO_EMAIL ||
      'omniflareit@gmail.com'
    )
      .trim()
      .toLowerCase();

    try {
      const authRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: adminEmail, password }),
      });

      const authData = (await authRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        user?: { id?: string };
      };

      if (!authRes.ok || !authData.access_token || !authData.refresh_token || !authData.user?.id) {
        res.status(401).json({ ok: false, error: 'Invalid password.' });
        return;
      }

      const roleRes = await fetch(
        `${SUPABASE_URL}/rest/v1/admins?select=user_id,role&user_id=eq.${encodeURIComponent(authData.user.id)}`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authData.access_token}`,
          },
        },
      );

      const roleRows = (await roleRes.json().catch(() => [])) as Array<{ role?: string }>;
      const role = Array.isArray(roleRows) && roleRows[0]?.role ? String(roleRows[0].role).toLowerCase() : '';
      if (!roleRes.ok || (role !== 'admin' && role !== 'editor')) {
        res.status(403).json({ ok: false, error: 'Access denied. Account is not an admin.' });
        return;
      }

      res.status(200).json({
        ok: true,
        role,
        session: {
          access_token: authData.access_token,
          refresh_token: authData.refresh_token,
        },
      });
    } catch (err) {
      if (SENTRY_DSN) {
        Sentry.captureException(err);
      }
      res.status(502).json({ ok: false, error: 'Unable to verify admin credentials right now.' });
    }
  });

  // Public Order Status Tracking -> calls SECURITY DEFINER track_order RPC
  app.get('/api/orders/track', async (req: Request, res: Response) => {
    const rawCode = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
    if (!rawCode || rawCode.length > 40 || !/^[A-Z0-9_-]+$/.test(rawCode)) {
      res.status(400).json({ ok: false, error: 'Please enter a valid order code.' });
      return;
    }

    try {
      const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/track_order`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ p_order_code: rawCode }),
      });

      if (!rpcRes.ok) {
        const errBody = await rpcRes.json().catch(() => ({}));
        const msg = String((errBody as { message?: string }).message || '');
        if (rpcRes.status === 404 || msg.includes('PGRST202')) {
          res.status(503).json({
            ok: false,
            code: 'TRACKING_NOT_INITIALIZED',
            error: 'Order tracking table is not initialized yet.',
          });
          return;
        }
        res.status(502).json({ ok: false, error: 'Unable to check order status right now.' });
        return;
      }

      const rows = (await rpcRes.json().catch(() => [])) as unknown[];
      if (!Array.isArray(rows) || rows.length === 0) {
        res.status(404).json({ ok: false, code: 'ORDER_NOT_FOUND', error: 'Order not found.' });
        return;
      }

      res.status(200).json({ ok: true, order: rows[0] });
    } catch (err) {
      if (SENTRY_DSN) {
        Sentry.captureException(err);
      }
      res.status(502).json({ ok: false, error: 'Unable to check order status right now.' });
    }
  });

  // Public Client Reviews -> fetch published reviews & allow visitors to submit a review
  app.get('/api/reviews', async (_req: Request, res: Response) => {
    try {
      const reviewsRes = await fetch(
        `${SUPABASE_URL}/rest/v1/reviews?select=id,author,business,rating,quote,created_at&status=eq.published&order=created_at.desc&limit=24`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        },
      );

      if (!reviewsRes.ok) {
        // Table not created yet -> return empty array gracefully
        res.status(200).json({ ok: true, reviews: [] });
        return;
      }

      const rows = (await reviewsRes.json().catch(() => [])) as unknown[];
      res.status(200).json({ ok: true, reviews: Array.isArray(rows) ? rows : [] });
    } catch {
      res.status(200).json({ ok: true, reviews: [] });
    }
  });

  app.post('/api/reviews', async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawAuthor = typeof body.author === 'string' ? stripHeaderBreaks(body.author) : '';
    const rawBusiness = typeof body.business === 'string' ? stripHeaderBreaks(body.business) : '';
    const rawQuote = typeof body.quote === 'string' ? body.quote.trim() : '';
    const rawRating = Number(body.rating);
    const rating = Number.isInteger(rawRating) && rawRating >= 1 && rawRating <= 5 ? rawRating : 5;
    const rawLang = typeof body.lang === 'string' ? body.lang : 'en';

    if (rawAuthor.length < 2 || rawAuthor.length > 80) {
      res.status(400).json({ ok: false, error: 'Please provide a valid name (2-80 chars).' });
      return;
    }
    if (rawBusiness.length < 2 || rawBusiness.length > 100) {
      res.status(400).json({ ok: false, error: 'Please provide your business or activity name.' });
      return;
    }
    if (rawQuote.length < 8 || rawQuote.length > 500) {
      res.status(400).json({ ok: false, error: 'Review must be between 8 and 500 characters.' });
      return;
    }

    const now = Date.now();
    const ipHash = hashIp(getClientIp(req));
    const recentForIp = getRecentTimestamps(ipHistory, `review:${ipHash}`, now);
    if (recentForIp.length >= MAX_MESSAGES_PER_IP_24H) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMIT_EXCEEDED',
        error: getLocalizedRateLimitMsg(rawLang),
      });
      return;
    }

    try {
      const insertReviewRes = await fetch(`${SUPABASE_URL}/rest/v1/reviews`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          author: rawAuthor,
          business: rawBusiness,
          rating,
          quote: rawQuote,
          status: 'published',
        }),
      });

      let savedRecord = {
        id: `rev-${Date.now()}`,
        author: rawAuthor,
        business: rawBusiness,
        rating,
        quote: rawQuote,
        created_at: new Date().toISOString(),
      };

      if (insertReviewRes.ok) {
        const rows = (await insertReviewRes.json().catch(() => [])) as Array<typeof savedRecord>;
        if (Array.isArray(rows) && rows[0]) {
          savedRecord = rows[0];
        }
      } else {
        // Fallback into messages table if reviews table is not initialized yet
        await fetch(`${SUPABASE_URL}/rest/v1/messages`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({
            name: rawAuthor,
            email: 'review@omniflare.local',
            phone: '-',
            project_type: 'Client Review',
            subject: `[Client Review] ${rawBusiness} (${rating}/5)`,
            message: rawQuote,
            ip_hash: ipHash,
            status: 'new',
          }),
        });
      }

      recordTimestamp(ipHistory, `review:${ipHash}`, now);
      res.status(201).json({ ok: true, review: savedRecord });
    } catch (err) {
      if (SENTRY_DSN) {
        Sentry.captureException(err);
      }
      res.status(502).json({ ok: false, error: 'Unable to save review right now.' });
    }
  });

  // Never let unmatched /api/* fall through to HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'Not found' });
  });

  if (SENTRY_DSN) {
    Sentry.setupExpressErrorHandler(app);
  }

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || path.extname(req.path)) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      res.status(404).send('Build output not found.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OmniFlare server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  if (SENTRY_DSN) {
    Sentry.captureException(err);
  }
  console.error('Failed to start server:', err);
  process.exit(1);
});
