import crypto from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DeduplicationCache,
  maskEmailForDisplay,
  normalizePayloadForFingerprint,
  resolveResendFromAddress,
  SlidingWindowRateLimiter,
  validateAndSanitizeContactPayload,
} from '../../functions/_lib/validation.ts';
import { onRequestGet as healthGet } from '../../functions/api/health.ts';
import { onRequestPost as channelPost } from '../../functions/api/contact-channel.ts';
import { onRequestPost as contactPost } from '../../functions/api/contact.ts';
import { onRequest as catchAll } from '../../functions/api/[[catchall]].ts';
import { sanitizeExternalUrl } from './security.ts';

test('validateAndSanitizeContactPayload blocks bots, sub-second floods, invalid solutions, and header injection', () => {
  const now = 1_700_000_010_000;

  const botAttempt = validateAndSanitizeContactPayload(
    {
      name: 'Bot',
      email: 'bot@spam.example',
      projectType: 'Network / Parceria',
      message: 'Buy cheap traffic right now please.',
      website: 'https://spam.example',
      formOpenedAt: now - 5000,
    },
    now
  );
  assert.equal(botAttempt.ok, false);
  assert.equal(botAttempt.code, 'BOT_DETECTED');

  const fastAttempt = validateAndSanitizeContactPayload(
    {
      name: 'Fast Script',
      email: 'script@example.com',
      projectType: 'Network / Parceria',
      message: 'Automated burst submission test payload.',
      website: '',
      formOpenedAt: now - 300,
    },
    now
  );
  assert.equal(fastAttempt.ok, false);
  assert.equal(fastAttempt.code, 'TOO_FAST');

  const invalidSolution = validateAndSanitizeContactPayload(
    {
      name: 'Tester',
      email: 'tester@example.com',
      projectType: 'Injected Arbitrary Option',
      message: 'Valid length message for solution allowlist check.',
      website: '',
      formOpenedAt: now - 5000,
    },
    now
  );
  assert.equal(invalidSolution.ok, false);
  assert.equal(invalidSolution.code, 'UNSUPPORTED_SOLUTION');

  const validSanitized = validateAndSanitizeContactPayload(
    {
      name: 'Ana\r\nBcc: evil@attacker.example',
      email: 'ANA@Empresa.COM',
      projectType: 'Network / Parceria',
      message: 'Olá <script>alert(1)</script>, gostaria de conversar sobre parceria.',
      website: '',
      formOpenedAt: now - 4000,
    },
    now
  );
  assert.equal(validSanitized.ok, true);
  assert.ok(validSanitized.data);
  assert.equal(validSanitized.data.email, 'ana@empresa.com');
  assert.equal(validSanitized.data.name.includes('\r'), false);
  assert.equal(validSanitized.data.name.includes('\n'), false);
  assert.equal(validSanitized.data.message.includes('<'), false);
  assert.equal(validSanitized.data.message.includes('>'), false);
});

test('SlidingWindowRateLimiter blocks rapid repeat requests and enforces cooldown', () => {
  const limiter = new SlidingWindowRateLimiter({
    maxRequests: 3,
    windowMs: 60_000,
    minCooldownMs: 10_000,
  });

  const t0 = 1_000_000;
  assert.equal(limiter.check('198.51.100.1', t0).allowed, true);

  const repeat = limiter.check('198.51.100.1', t0 + 2_000);
  assert.equal(repeat.allowed, false);
  assert.ok(repeat.retryAfterSeconds >= 8);

  assert.equal(limiter.check('198.51.100.1', t0 + 11_000).allowed, true);
  assert.equal(limiter.check('198.51.100.1', t0 + 22_000).allowed, true);

  const fourth = limiter.check('198.51.100.1', t0 + 35_000);
  assert.equal(fourth.allowed, false);
});

test('DeduplicationCache blocks identical repeated contact payloads', () => {
  const cache = new DeduplicationCache(15 * 60 * 1000);
  const fp = crypto
    .createHash('sha256')
    .update(
      normalizePayloadForFingerprint({
        name: 'Carlos',
        email: 'carlos@empresa.com',
        projectType: 'Network / Parceria',
        message: 'Proposta de parceria comercial entre equipes.',
      })
    )
    .digest('hex');

  const t0 = 2_000_000;
  assert.equal(cache.isDuplicateAndMark(fp, t0), false);
  assert.equal(cache.isDuplicateAndMark(fp, t0 + 5_000), true);
  assert.equal(cache.isDuplicateAndMark(fp, t0 + 16 * 60 * 1000), false);
});

test('maskEmailForDisplay masks local part safely', () => {
  assert.equal(maskEmailForDisplay('maria@cliente.com'), 'ma***@cliente.com');
  assert.equal(maskEmailForDisplay('ab@x.io'), 'a***@x.io');
});

test('URL sanitizer blocks dangerous schemes and enforces https', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeExternalUrl('http://insecure.example'), null);
  assert.equal(sanitizeExternalUrl('https://nuviodigitalgroup.com/'), 'https://nuviodigitalgroup.com/');
});

test('Cloudflare Pages Functions enforce security checks and return expected JSON contracts', async () => {
  const healthRes = await healthGet({
    request: new Request('https://sousadev.pages.dev/api/health', {
      headers: { 'cf-connecting-ip': '203.0.113.10' },
    }),
    env: {},
  });
  assert.equal(healthRes.status, 200);
  assert.deepEqual(await healthRes.json(), { ok: true });

  const forbiddenChannel = await channelPost({
    request: new Request('https://sousadev.pages.dev/api/contact-channel', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'https://sousadev.pages.dev',
        host: 'sousadev.pages.dev',
        'cf-connecting-ip': '203.0.113.11',
      },
    }),
    env: {},
  });
  assert.equal(forbiddenChannel.status, 403);

  const okChannel = await channelPost({
    request: new Request('https://sousadev.pages.dev/api/contact-channel', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-requested-with': 'SousaDev-Web',
        origin: 'https://sousadev.pages.dev',
        host: 'sousadev.pages.dev',
        'cf-connecting-ip': '203.0.113.12',
      },
    }),
    env: {},
  });
  assert.equal(okChannel.status, 200);
  const channelJson = (await okChannel.json()) as { ok: boolean; email: string };
  assert.equal(channelJson.ok, true);
  assert.equal(channelJson.email, 'sousadev454@gmail.com');

  const hugeRes = await contactPost({
    request: new Request('https://sousadev.pages.dev/api/contact', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-requested-with': 'SousaDev-Web',
        origin: 'https://sousadev.pages.dev',
        host: 'sousadev.pages.dev',
        'cf-connecting-ip': '203.0.113.13',
      },
      body: JSON.stringify({ filler: 'a'.repeat(18_000) }),
    }),
    env: {},
  });
  assert.equal(hugeRes.status, 413);

  const validContact = await contactPost({
    request: new Request('https://sousadev.pages.dev/api/contact', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-requested-with': 'SousaDev-Web',
        origin: 'https://sousadev.pages.dev',
        host: 'sousadev.pages.dev',
        'cf-connecting-ip': '203.0.113.14',
      },
      body: JSON.stringify({
        name: 'Lucas Edge',
        email: 'lucas@empresa.com',
        projectType: 'Network / Parceria',
        message: 'Teste de contato valido para validar Cloudflare Pages Functions.',
        website: '',
        formOpenedAt: Date.now() - 4000,
      }),
    }),
    env: {},
  });
  assert.equal(validContact.status, 201);
  const contactJson = (await validContact.json()) as {
    ok: boolean;
    referenceId: string;
    emailDelivered: boolean;
  };
  assert.equal(contactJson.ok, true);
  assert.match(contactJson.referenceId, /^SD-[A-F0-9]{8}$/);
  assert.equal(contactJson.emailDelivered, false);

  const missingRes = await catchAll();
  assert.equal(missingRes.status, 404);

  assert.equal(
    resolveResendFromAddress('sousadev454@gmail.com'),
    'SousaDev Portfolio <onboarding@resend.dev>'
  );
  assert.equal(
    resolveResendFromAddress('SousaDev <contato@sousadev.com>'),
    'SousaDev <contato@sousadev.com>'
  );
});
