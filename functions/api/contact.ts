import {
  type ContactPayloadInput,
  maskEmailForDisplay,
  validateAndSanitizeContactPayload,
} from '../_lib/validation.ts';
import {
  checkGlobalApiRateLimit,
  checkJsonAndOrigin,
  contactSubmitLimiter,
  createWebPayloadFingerprint,
  dispatchResendEmail,
  duplicatePayloadCache,
  generateReferenceId,
  getClientIp,
  jsonResponse,
  type PagesContext,
  parseJsonWithSizeCap,
} from '../_lib/security.ts';

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const rateLimited = checkGlobalApiRateLimit(context.request);
  if (rateLimited) return rateLimited;

  const originViolation = checkJsonAndOrigin(context.request);
  if (originViolation) return originViolation;

  const nowMs = Date.now();
  const ip = getClientIp(context.request);

  const rateDecision = contactSubmitLimiter.check(`contact:${ip}`, nowMs);
  if (!rateDecision.allowed) {
    return jsonResponse(
      {
        ok: false,
        code: 'RATE_LIMITED',
        retryAfterSeconds: rateDecision.retryAfterSeconds,
        error: 'Please wait before sending another proposal.',
      },
      429,
      { 'Retry-After': String(rateDecision.retryAfterSeconds) }
    );
  }

  const parsedBody = await parseJsonWithSizeCap(context.request, 16 * 1024);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }

  const validation = validateAndSanitizeContactPayload(
    (parsedBody.data ?? {}) as ContactPayloadInput,
    nowMs
  );
  if (!validation.ok || !validation.data) {
    return jsonResponse(
      {
        ok: false,
        code: validation.code ?? 'INVALID_INPUT',
        error: validation.error ?? 'Invalid submission.',
      },
      400
    );
  }

  const fingerprint = await createWebPayloadFingerprint(validation.data);
  if (duplicatePayloadCache.isDuplicateAndMark(fingerprint, nowMs)) {
    return jsonResponse(
      {
        ok: false,
        code: 'DUPLICATE_SUBMISSION',
        retryAfterSeconds: 60,
        error: 'Duplicate inquiry detected. Please wait before sending again.',
      },
      409
    );
  }

  const referenceId = generateReferenceId();
  const emailDelivered = await dispatchResendEmail(context.env, referenceId, validation.data);

  return jsonResponse(
    {
      ok: true,
      referenceId,
      maskedEmail: maskEmailForDisplay(validation.data.email),
      emailDelivered,
      cooldownSeconds: 30,
      sanitized: validation.data,
    },
    201
  );
}
