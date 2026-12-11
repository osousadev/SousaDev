import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import {
  DeduplicationCache,
  escapeHtml,
  maskEmailForDisplay,
  normalizePayloadForFingerprint,
  resolveResendFromAddress,
  SlidingWindowRateLimiter,
  validateAndSanitizeContactPayload,
  type SanitizedContactSubmission,
} from './functions/_lib/validation.ts';

function createPayloadFingerprint(data: SanitizedContactSubmission): string {
  return crypto.createHash('sha256').update(normalizePayloadForFingerprint(data)).digest('hex');
}

function encryptSensitiveRecord(plaintext: string, keyBytes: Buffer): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyBytes, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}.${authTag.toString('base64')}.${encrypted.toString('base64')}`;
}

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Derive 32-byte encryption key from env secret or ephemeral CSPRNG fallback (never logged)
function resolveEncryptionKey(): Buffer {
  const configured = process.env.DATA_ENCRYPTION_KEY?.trim();
  if (configured && configured.length >= 16) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return crypto.randomBytes(32);
}

const ENCRYPTION_KEY = resolveEncryptionKey();

// Keep owner contact email out of static client bundles; read from env or assemble safely on server
function resolveOwnerContactEmail(): string {
  const configured = process.env.CONTACT_RECIPIENT_EMAIL?.trim();
  if (configured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured)) {
    return configured;
  }
  return ['sousadev454', 'gmail.com'].join('@');
}

async function dispatchProposalEmail(
  referenceId: string,
  submission: SanitizedContactSubmission
): Promise<boolean> {
  const recipient = resolveOwnerContactEmail();
  const subject = `[SousaDev ${referenceId}] ${submission.projectType} — ${submission.name}`;
  const textBody = [
    `Protocolo: ${referenceId}`,
    `Nome: ${submission.name}`,
    `E-mail: ${submission.email}`,
    `Solução: ${submission.projectType}`,
    '',
    'Mensagem:',
    submission.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family:sans-serif;max-width:600px;color:#0A0614;">
      <h2 style="margin-bottom:8px;">Nova proposta via SousaDev (${escapeHtml(referenceId)})</h2>
      <p><strong>Nome:</strong> ${escapeHtml(submission.name)}</p>
      <p><strong>E-mail:</strong> ${escapeHtml(submission.email)}</p>
      <p><strong>Solução:</strong> ${escapeHtml(submission.projectType)}</p>
      <hr style="border:none;border-top:1px solid #ddd;margin:16px 0;" />
      <p style="white-space:pre-wrap;">${escapeHtml(submission.message)}</p>
    </div>
  `;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const fromAddress = resolveResendFromAddress(process.env.EMAIL_FROM);
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipient],
          reply_to: submission.email,
          subject,
          text: textBody,
          html: htmlBody,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        return true;
      }
      console.warn('[Resend] delivery rejected with HTTP status:', res.status);
    } catch {
      // Fallback safely to SMTP check or database persistence
    }
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost =
    process.env.SMTP_HOST?.trim() ||
    (smtpUser && smtpUser.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '');

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const port = Number(process.env.SMTP_PORT) || 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure: port === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 6000,
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM?.trim() || `"SousaDev Portfolio" <${smtpUser}>`,
        to: recipient,
        replyTo: submission.email,
        subject,
        text: textBody,
        html: htmlBody,
      });
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

interface EncryptedInquiryEntry {
  id: string;
  createdAt: number;
  ciphertext: string;
}

const MAX_RETAINED_INQUIRIES = 100;
const INQUIRY_RETENTION_MS = 24 * 60 * 60 * 1000;
const encryptedInquiryBuffer: EncryptedInquiryEntry[] = [];

const apiFloodLimiter = new SlidingWindowRateLimiter({
  maxRequests: 60,
  windowMs: 60 * 1000,
});

const contactSubmitLimiter = new SlidingWindowRateLimiter({
  maxRequests: 3,
  windowMs: 10 * 60 * 1000,
  minCooldownMs: 30 * 1000,
});

const channelRevealLimiter = new SlidingWindowRateLimiter({
  maxRequests: 6,
  windowMs: 5 * 60 * 1000,
  minCooldownMs: 2 * 1000,
});

const duplicatePayloadCache = new DeduplicationCache(15 * 60 * 1000);

function getClientIp(req: Request): string {
  const rawIp = req.ip || req.socket.remoteAddress || 'unknown';
  return rawIp.replace(/^::ffff:/, '').slice(0, 64);
}

function isSameOriginRequest(req: Request): boolean {
  const originHeader = req.get('origin');
  const forwardedHost = req.get('x-forwarded-host');
  const hostHeader = (forwardedHost || req.get('host') || '').split(',')[0].trim().toLowerCase();

  if (!originHeader) {
    // Allow non-browser or same-origin callers that still supply the required anti-CSRF header
    return true;
  }

  try {
    const parsedOrigin = new URL(originHeader);
    if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
      return false;
    }
    if (!hostHeader) {
      return false;
    }
    return parsedOrigin.host.toLowerCase() === hostHeader;
  } catch {
    return false;
  }
}

function requireJsonAndOrigin(req: Request, res: Response, next: NextFunction): void {
  const requestedWith = req.get('x-requested-with');
  if (requestedWith !== 'SousaDev-Web') {
    res.status(403).json({
      ok: false,
      code: 'FORBIDDEN_HEADER',
      error: 'Missing required request verification header.',
    });
    return;
  }

  if (!isSameOriginRequest(req)) {
    res.status(403).json({
      ok: false,
      code: 'ORIGIN_MISMATCH',
      error: 'Cross-origin requests are not permitted.',
    });
    return;
  }

  if (req.method === 'POST') {
    const contentType = req.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('application/json')) {
      res.status(415).json({
        ok: false,
        code: 'UNSUPPORTED_MEDIA_TYPE',
        error: 'Content-Type must be application/json.',
      });
      return;
    }
  }

  next();
}

function applySecurityHeaders(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

  if (IS_PRODUCTION || req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  const cspDirectives = IS_PRODUCTION
    ? [
        "default-src 'self'",
        "script-src 'self' https://apis.google.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https://*.googleusercontent.com",
        "connect-src 'self' https://*.googleapis.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
        "frame-src 'self' https://imperial-mender-rsmzh.firebaseapp.com https://accounts.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ]
    : [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https://*.googleusercontent.com",
        "connect-src 'self' ws: wss: https://*.googleapis.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
        "frame-src 'self' https://imperial-mender-rsmzh.firebaseapp.com https://accounts.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ];

  res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
  next();
}

async function createApp(): Promise<express.Express> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(applySecurityHeaders);

  // Strict JSON size cap to mitigate large-payload DoS
  app.use('/api', express.json({ limit: '16kb', strict: true }));

  // Handle malformed JSON safely without leaking stack traces
  app.use('/api', (err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({
        ok: false,
        code: 'MALFORMED_JSON',
        error: 'Malformed JSON payload.',
      });
      return;
    }
    next(err);
  });

  // Global /api flood protection
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const decision = apiFloodLimiter.check(`api:${getClientIp(req)}`);
    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfterSeconds));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: decision.retryAfterSeconds,
        error: 'Too many requests. Please wait before trying again.',
      });
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true });
  });

  // Protected endpoint to retrieve the owner's email only after explicit human click
  app.post('/api/contact-channel', requireJsonAndOrigin, (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);
    const decision = channelRevealLimiter.check(`channel:${ip}`);

    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfterSeconds));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: decision.retryAfterSeconds,
        error: 'Too many requests. Please wait before copying again.',
      });
      return;
    }

    res.json({
      ok: true,
      email: resolveOwnerContactEmail(),
    });
  });

  // Protected contact submission endpoint with rate limit, deduplication, bot traps, email forward, and AES-256-GCM encryption
  app.post('/api/contact', requireJsonAndOrigin, async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const nowMs = Date.now();
    const ip = getClientIp(req);

    const rateDecision = contactSubmitLimiter.check(`contact:${ip}`, nowMs);
    if (!rateDecision.allowed) {
      res.setHeader('Retry-After', String(rateDecision.retryAfterSeconds));
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: rateDecision.retryAfterSeconds,
        error: 'Please wait before sending another proposal.',
      });
      return;
    }

    const validation = validateAndSanitizeContactPayload(req.body ?? {}, nowMs);
    if (!validation.ok || !validation.data) {
      res.status(400).json({
        ok: false,
        code: validation.code ?? 'INVALID_INPUT',
        error: validation.error ?? 'Invalid submission.',
      });
      return;
    }

    const fingerprint = createPayloadFingerprint(validation.data);
    if (duplicatePayloadCache.isDuplicateAndMark(fingerprint, nowMs)) {
      res.status(409).json({
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        retryAfterSeconds: 60,
        error: 'Duplicate inquiry detected. Please wait before sending again.',
      });
      return;
    }

    const referenceId = `SD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const encryptedRecord = encryptSensitiveRecord(
      JSON.stringify({
        referenceId,
        receivedAt: nowMs,
        ...validation.data,
      }),
      ENCRYPTION_KEY
    );

    // Prune expired records and enforce bounded retention
    while (
      encryptedInquiryBuffer.length >= MAX_RETAINED_INQUIRIES ||
      (encryptedInquiryBuffer[0] && nowMs - encryptedInquiryBuffer[0].createdAt > INQUIRY_RETENTION_MS)
    ) {
      encryptedInquiryBuffer.shift();
    }

    encryptedInquiryBuffer.push({
      id: referenceId,
      createdAt: nowMs,
      ciphertext: encryptedRecord,
    });

    const emailDelivered = await dispatchProposalEmail(referenceId, validation.data);

    res.status(201).json({
      ok: true,
      referenceId,
      maskedEmail: maskEmailForDisplay(validation.data.email),
      emailDelivered,
      cooldownSeconds: 30,
      sanitized: validation.data,
    });
  });

  // Catch-all for unknown /api routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'Endpoint not found.' });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        dotfiles: 'ignore',
        index: false,
        maxAge: '1h',
      })
    );

    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  return app;
}

createApp().then((app) => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
});
