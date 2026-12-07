import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://arkvtdsgseymnhiolgka.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || 'sb_publishable_sm6IWAn76AZvJGd3g6ATxQ_0pZEm_Eq';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_MESSAGES_PER_EMAIL_24H = 1;
const MAX_MESSAGES_PER_IP_24H = 3;

// Maps key -> array of submission timestamps within the rolling 24h window
const emailHistory = new Map<string, number[]>();
const ipHistory = new Map<string, number[]>();

const RATE_LIMIT_MESSAGES: Record<string, string> = {
  en: 'You have already sent a message. You can send a new message after 24 hours.',
  fr: 'Vous avez déjà envoyé un message. Vous pourrez en envoyer un nouveau après 24 heures.',
  ar: 'لقد أرسلت رسالة بالفعل. يمكنك إرسال رسالة جديدة بعد مرور 24 ساعة.',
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

  const baseBody = {
    name: payload.name,
    email: payload.email.toLowerCase(),
    subject: payload.subject,
    message: payload.message,
    status: 'new',
  };

  let res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...baseBody, ip_hash: payload.ipHash }),
  });

  if (res.ok) return { ok: true };

  let errPayload: { code?: string; message?: string; details?: string } = {};
  try {
    errPayload = (await res.json()) as { code?: string; message?: string; details?: string };
  } catch {
    errPayload = {};
  }

  const combinedMsg = `${errPayload.code || ''} ${errPayload.message || ''} ${errPayload.details || ''}`;

  // Fallback if schema.sql hasn't been re-run yet to add the ip_hash column
  if (
    res.status === 400 &&
    (combinedMsg.includes('ip_hash') || combinedMsg.includes('PGRST204') || combinedMsg.includes('42703'))
  ) {
    res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(baseBody),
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
    if (rawSubject.length < 1 || rawSubject.length > 200) {
      res.status(400).json({ ok: false, error: 'Please provide a valid subject (1-200 chars).' });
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

    // 1 message per Email per 24h AND max 3 messages per IP per 24h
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
      subject: rawSubject,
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
    const safeSubject = escapeHtml(rawSubject);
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
          subject: `[OmniFlare Contact] ${rawSubject}`,
          text: `New contact message from ${rawName} (${rawEmail})\n\nSubject: ${rawSubject}\n\n${rawMessage}`,
          html: `
            <div style="font-family:Arial,sans-serif;background:#090A0B;color:#F8FAFC;padding:24px;border-radius:12px;border:1px solid #1E293B;">
              <h2 style="margin:0 0 16px;color:#39FF14;">New Contact Message — OmniFlare</h2>
              <p style="margin:6px 0;"><strong>Name:</strong> ${safeName}</p>
              <p style="margin:6px 0;"><strong>Email:</strong> ${safeEmail}</p>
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
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Unable to reach email service right now.',
      });
    }
  });

  // Never let unmatched /api/* fall through to HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'Not found' });
  });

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
  console.error('Failed to start server:', err);
  process.exit(1);
});
