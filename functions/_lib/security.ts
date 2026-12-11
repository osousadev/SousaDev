import {
  DeduplicationCache,
  escapeHtml,
  normalizePayloadForFingerprint,
  resolveResendFromAddress,
  type SanitizedContactSubmission,
  SlidingWindowRateLimiter,
} from './validation.ts';

export interface PagesEnv {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  CONTACT_RECIPIENT_EMAIL?: string;
}

export interface PagesContext {
  request: Request;
  env: PagesEnv;
}

export const apiFloodLimiter = new SlidingWindowRateLimiter({
  maxRequests: 60,
  windowMs: 60 * 1000,
});

export const contactSubmitLimiter = new SlidingWindowRateLimiter({
  maxRequests: 3,
  windowMs: 10 * 60 * 1000,
  minCooldownMs: 30 * 1000,
});

export const channelRevealLimiter = new SlidingWindowRateLimiter({
  maxRequests: 6,
  windowMs: 5 * 60 * 1000,
  minCooldownMs: 2 * 1000,
});

export const duplicatePayloadCache = new DeduplicationCache(15 * 60 * 1000);

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('cf-connecting-ip');
  if (cfIp && cfIp.trim()) {
    return cfIp.trim().slice(0, 64);
  }
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return 'unknown';
}

export function resolveOwnerContactEmail(env: PagesEnv): string {
  const configured = env.CONTACT_RECIPIENT_EMAIL?.trim();
  if (configured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured)) {
    return configured;
  }
  return ['sousadev454', 'gmail.com'].join('@');
}

export function jsonResponse(
  body: Record<string, unknown>,
  status: number = 200,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });

  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }

  return new Response(JSON.stringify(body), { status, headers });
}

export function isSameOriginRequest(request: Request): boolean {
  const originHeader = request.headers.get('origin');
  const forwardedHost = request.headers.get('x-forwarded-host');
  let requestUrlHost = '';
  try {
    requestUrlHost = new URL(request.url).host.toLowerCase();
  } catch {
    requestUrlHost = '';
  }
  const hostHeader = (forwardedHost || request.headers.get('host') || requestUrlHost)
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (!originHeader) {
    return true;
  }

  try {
    const parsedOrigin = new URL(originHeader);
    if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
      return false;
    }
    const originHost = parsedOrigin.host.toLowerCase();
    if (!hostHeader && !requestUrlHost) {
      return false;
    }
    return originHost === hostHeader || (Boolean(requestUrlHost) && originHost === requestUrlHost);
  } catch {
    return false;
  }
}

export function checkJsonAndOrigin(request: Request): Response | null {
  const requestedWith = request.headers.get('x-requested-with');
  if (requestedWith !== 'SousaDev-Web') {
    return jsonResponse(
      {
        ok: false,
        code: 'FORBIDDEN_HEADER',
        error: 'Missing required request verification header.',
      },
      403
    );
  }

  if (!isSameOriginRequest(request)) {
    return jsonResponse(
      {
        ok: false,
        code: 'ORIGIN_MISMATCH',
        error: 'Cross-origin requests are not permitted.',
      },
      403
    );
  }

  if (request.method === 'POST') {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.toLowerCase().startsWith('application/json')) {
      return jsonResponse(
        {
          ok: false,
          code: 'UNSUPPORTED_MEDIA_TYPE',
          error: 'Content-Type must be application/json.',
        },
        415
      );
    }
  }

  return null;
}

export function checkGlobalApiRateLimit(request: Request): Response | null {
  const decision = apiFloodLimiter.check(`api:${getClientIp(request)}`);
  if (!decision.allowed) {
    return jsonResponse(
      {
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: decision.retryAfterSeconds,
        error: 'Too many requests. Please wait before trying again.',
      },
      429,
      { 'Retry-After': String(decision.retryAfterSeconds) }
    );
  }
  return null;
}

export async function parseJsonWithSizeCap(
  request: Request,
  maxBytes: number = 16 * 1024
): Promise<{ ok: true; data: unknown } | { ok: false; response: Response }> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return {
        ok: false,
        response: jsonResponse(
          {
            ok: false,
            code: 'PAYLOAD_TOO_LARGE',
            error: 'Request payload exceeds size limit.',
          },
          413
        ),
      };
    }
  }

  const rawText = await request.text();
  const actualBytes = new TextEncoder().encode(rawText).byteLength;
  if (actualBytes > maxBytes) {
    return {
      ok: false,
      response: jsonResponse(
        {
          ok: false,
          code: 'PAYLOAD_TOO_LARGE',
          error: 'Request payload exceeds size limit.',
        },
        413
      ),
    };
  }

  try {
    const parsed: unknown = JSON.parse(rawText);
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: jsonResponse(
        {
          ok: false,
          code: 'MALFORMED_JSON',
          error: 'Malformed JSON payload.',
        },
        400
      ),
    };
  }
}

export async function createWebPayloadFingerprint(
  data: SanitizedContactSubmission
): Promise<string> {
  const bytes = new TextEncoder().encode(normalizePayloadForFingerprint(data));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateReferenceId(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `SD-${hex}`;
}

export async function dispatchResendEmail(
  env: PagesEnv,
  referenceId: string,
  submission: SanitizedContactSubmission
): Promise<boolean> {
  const resendKey = env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return false;
  }

  const recipient = resolveOwnerContactEmail(env);
  const fromAddress = resolveResendFromAddress(env.EMAIL_FROM);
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

  try {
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
    if (!res.ok) {
      console.warn('[Resend] delivery rejected with HTTP status:', res.status);
    }
    return res.ok;
  } catch {
    console.warn('[Resend] delivery network error');
    return false;
  }
}
