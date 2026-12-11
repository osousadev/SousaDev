import { jsonResponse } from '../_lib/security.ts';

export async function onRequest(): Promise<Response> {
  return jsonResponse({ ok: false, error: 'Endpoint not found.' }, 404);
}
