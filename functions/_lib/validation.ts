export const ALLOWED_PROJECT_TYPES = new Set<string>([
  'Landing Pages de Alta Conversão',
  'Site Corporativo & Institucional',
  'Site de Vendas para Loja de Carros',
  'Loja Online (Moda, Roupas & Varejo)',
  'Sistema de Orçamentos & Propostas',
  'Sistema de Ponto Eletrônico (Apenas Ponto)',
  'Sistema de Controle de Escalas (Apenas Escala)',
  'CRM WhatsApp & Atendimento (Marca Própria)',
  'Sistema Tributário & Adequação Fiscal (IBS/CBS · SIFEN)',
  'ERP Próprio Modular (Estoque, Financeiro & Vendas)',
  'Plataforma Web & API Corporativa Sob Medida',
  'Aplicativo Móvel iOS & Android',
  'Consultoria & Arquitetura de Software',
  'Network / Parceria',
]);

export interface ContactPayloadInput {
  name?: unknown;
  email?: unknown;
  projectType?: unknown;
  message?: unknown;
  website?: unknown;
  formOpenedAt?: unknown;
}

export interface SanitizedContactSubmission {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export interface ContactValidationResult {
  ok: boolean;
  code?: 'BOT_DETECTED' | 'TOO_FAST' | 'INVALID_INPUT' | 'UNSUPPORTED_SOLUTION';
  error?: string;
  data?: SanitizedContactSubmission;
}

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export function stripUnsafeText(input: string, allowNewlines: boolean): string {
  let cleaned = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[<>]/g, '');

  if (!allowNewlines) {
    cleaned = cleaned.replace(/[\r\n]+/g, ' ');
  } else {
    cleaned = cleaned.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n');
  }

  return cleaned.trim();
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function maskEmailForDisplay(email: string): string {
  const parts = email.split('@');
  if (parts.length !== 2) return '***';
  const local = parts[0];
  const domain = parts[1];
  if (local.length <= 2) {
    return `${local[0] ?? '*'}***@${domain}`;
  }
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(local.length - 2, 5))}@${domain}`;
}

export function validateAndSanitizeContactPayload(
  raw: ContactPayloadInput,
  nowMs: number = Date.now()
): ContactValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Invalid request body.' };
  }

  // Honeypot trap: bots commonly populate hidden "website" fields
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return { ok: false, code: 'BOT_DETECTED', error: 'Automated submission rejected.' };
  }

  // Human timing check: reject sub-1.2s script bursts or tampered timestamps
  if (typeof raw.formOpenedAt === 'number' && Number.isFinite(raw.formOpenedAt)) {
    const elapsed = nowMs - raw.formOpenedAt;
    if (elapsed < 1200 || elapsed > 24 * 60 * 60 * 1000) {
      return { ok: false, code: 'TOO_FAST', error: 'Please wait a moment before submitting.' };
    }
  } else {
    return { ok: false, code: 'TOO_FAST', error: 'Missing interaction verification.' };
  }

  if (
    typeof raw.name !== 'string' ||
    typeof raw.email !== 'string' ||
    typeof raw.projectType !== 'string' ||
    typeof raw.message !== 'string'
  ) {
    return { ok: false, code: 'INVALID_INPUT', error: 'All contact fields must be text.' };
  }

  const name = stripUnsafeText(raw.name, false);
  const email = stripUnsafeText(raw.email, false).toLowerCase();
  const projectType = stripUnsafeText(raw.projectType, false);
  const message = stripUnsafeText(raw.message, true);

  if (name.length < 2 || name.length > 80) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Name must be between 2 and 80 characters.' };
  }

  const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}$/i;
  if (email.length < 5 || email.length > 120 || !emailPattern.test(email)) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Invalid email address.' };
  }

  if (!ALLOWED_PROJECT_TYPES.has(projectType)) {
    return { ok: false, code: 'UNSUPPORTED_SOLUTION', error: 'Invalid solution selection.' };
  }

  if (message.length < 10 || message.length > 2000) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Message must be between 10 and 2000 characters.',
    };
  }

  return {
    ok: true,
    data: { name, email, projectType, message },
  };
}

export function normalizePayloadForFingerprint(data: SanitizedContactSubmission): string {
  return `${data.email}|${data.projectType}|${data.message.toLowerCase().replace(/\s+/g, ' ')}`;
}

export class SlidingWindowRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly minCooldownMs: number;
  private readonly buckets: Map<string, number[]> = new Map();

  constructor(options: { maxRequests: number; windowMs: number; minCooldownMs?: number }) {
    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
    this.minCooldownMs = options.minCooldownMs ?? 0;
  }

  check(key: string, nowMs: number = Date.now()): RateLimitDecision {
    const cutoff = nowMs - this.windowMs;
    const existing = (this.buckets.get(key) ?? []).filter((ts) => ts > cutoff);

    if (existing.length > 0 && this.minCooldownMs > 0) {
      const lastTs = existing[existing.length - 1];
      const sinceLast = nowMs - lastTs;
      if (sinceLast < this.minCooldownMs) {
        this.buckets.set(key, existing);
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((this.minCooldownMs - sinceLast) / 1000)),
          remaining: 0,
        };
      }
    }

    if (existing.length >= this.maxRequests) {
      const oldest = existing[0];
      const retryMs = oldest + this.windowMs - nowMs;
      this.buckets.set(key, existing);
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil(retryMs / 1000)),
        remaining: 0,
      };
    }

    existing.push(nowMs);
    this.buckets.set(key, existing);
    this.pruneIfNeeded(nowMs);

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, this.maxRequests - existing.length),
    };
  }

  private pruneIfNeeded(nowMs: number): void {
    if (this.buckets.size < 2000) return;
    const cutoff = nowMs - this.windowMs;
    for (const [k, list] of this.buckets.entries()) {
      const active = list.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        this.buckets.delete(k);
      } else {
        this.buckets.set(k, active);
      }
    }
  }
}

export class DeduplicationCache {
  private readonly ttlMs: number;
  private readonly seen: Map<string, number> = new Map();

  constructor(ttlMs: number) {
    this.ttlMs = ttlMs;
  }

  isDuplicateAndMark(fingerprint: string, nowMs: number = Date.now()): boolean {
    const expiresAt = this.seen.get(fingerprint);
    if (expiresAt !== undefined && expiresAt > nowMs) {
      return true;
    }

    this.seen.set(fingerprint, nowMs + this.ttlMs);

    if (this.seen.size > 1000) {
      for (const [k, exp] of this.seen.entries()) {
        if (exp <= nowMs) {
          this.seen.delete(k);
        }
      }
    }

    return false;
  }
}

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'yahoo.com',
  'icloud.com',
]);

export function resolveResendFromAddress(rawFrom?: string): string {
  const defaultSender = 'SousaDev Portfolio <onboarding@resend.dev>';
  const trimmed = rawFrom?.trim();
  if (!trimmed) {
    return defaultSender;
  }

  const emailMatch = trimmed.match(/<([^>]+)>/)?.[1] ?? trimmed;
  const domain = emailMatch.split('@')[1]?.trim().toLowerCase();
  if (!domain || FREE_EMAIL_DOMAINS.has(domain)) {
    return defaultSender;
  }

  return trimmed;
}

