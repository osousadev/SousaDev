import {
  checkGlobalApiRateLimit,
  jsonResponse,
  type PagesContext,
} from '../_lib/security.ts';

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const rateLimited = checkGlobalApiRateLimit(context.request);
  if (rateLimited) return rateLimited;

  return jsonResponse({ ok: true }, 200);
}
