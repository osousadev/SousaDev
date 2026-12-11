import {
  channelRevealLimiter,
  checkGlobalApiRateLimit,
  checkJsonAndOrigin,
  getClientIp,
  jsonResponse,
  type PagesContext,
  resolveOwnerContactEmail,
} from '../_lib/security.ts';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const rateLimited = checkGlobalApiRateLimit(context.request);
  if (rateLimited) return rateLimited;

  const originViolation = checkJsonAndOrigin(context.request);
  if (originViolation) return originViolation;

  const ip = getClientIp(context.request);
  const decision = channelRevealLimiter.check(`channel:${ip}`);
  if (!decision.allowed) {
    return jsonResponse(
      {
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: decision.retryAfterSeconds,
        error: 'Too many requests. Please wait before copying again.',
      },
      429,
      { 'Retry-After': String(decision.retryAfterSeconds) }
    );
  }

  return jsonResponse(
    {
      ok: true,
      email: resolveOwnerContactEmail(context.env),
    },
    200
  );
}
