import type { Locale, ScopeAddonModule, SolutionPlan } from '../data/portfolioData';

export interface RectMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ContactFormInput {
  name: string;
  email: string;
  projectType?: string;
  message: string;
}

export interface ContactFormValidation {
  valid: boolean;
  errors: Partial<Record<'name' | 'email' | 'message', string>>;
}

export interface ScopeSummary {
  totalUsd: number;
  totalWeeks: number;
  monthlyUsd: number;
  activeAddonIds: string[];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeCharOpacityRange(
  index: number,
  total: number
): { start: number; end: number } {
  if (total <= 0) {
    return { start: 0, end: 1 };
  }
  const base = index / total;
  const start = clamp(base - 0.1, 0, 0.99);
  const end = clamp(base + 0.05, start + 0.01, 1);
  return { start, end };
}

export function computeMagnetDelta(
  mouseX: number,
  mouseY: number,
  rect: RectMetrics,
  padding: number,
  strength: number
): { x: number; y: number; active: boolean } {
  const safeStrength = strength === 0 ? 1 : strength;
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const distX = Math.abs(mouseX - centerX);
  const distY = Math.abs(mouseY - centerY);

  const withinX = distX <= rect.width / 2 + padding;
  const withinY = distY <= rect.height / 2 + padding;

  if (!withinX || !withinY) {
    return { x: 0, y: 0, active: false };
  }

  return {
    x: (mouseX - centerX) / safeStrength,
    y: (mouseY - centerY) / safeStrength,
    active: true,
  };
}

export function computeStickyCardTargetScale(index: number, totalCards: number): number {
  return 1 - (totalCards - 1 - index) * 0.03;
}

export function isAddonEligibleForPlan(addon: ScopeAddonModule, planId: string): boolean {
  if (!addon.onlyForPlanId) return true;
  return addon.onlyForPlanId === planId;
}

export function computeScopeSummary(
  plan: SolutionPlan,
  selectedAddonIds: string[],
  allAddons: ScopeAddonModule[],
  includeMaintenance: boolean
): ScopeSummary {
  const activeAddons = allAddons.filter(
    (addon) => selectedAddonIds.includes(addon.id) && isAddonEligibleForPlan(addon, plan.id)
  );

  const totalUsd = plan.usdPrice + activeAddons.reduce((sum, item) => sum + item.usdPrice, 0);
  const totalWeeks = plan.weeks + activeAddons.reduce((sum, item) => sum + item.extraWeeks, 0);

  return {
    totalUsd,
    totalWeeks,
    monthlyUsd: includeMaintenance ? plan.maintenanceUsd : 0,
    activeAddonIds: activeAddons.map((item) => item.id),
  };
}

export function formatDotGroupedInt(value: number): string {
  const rounded = Math.round(value);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatUsdPrice(usd: number): string {
  return `US$ ${formatDotGroupedInt(usd)}`;
}

export function formatWeeksLabel(weeks: number, locale: Locale): string {
  if (weeks === 0) {
    return locale === 'pt' ? 'sem acréscimo de prazo' : 'no extra timeline';
  }
  if (locale === 'pt') {
    return weeks === 1 ? '1 semana' : `${weeks} semanas`;
  }
  return weeks === 1 ? '1 week' : `${weeks} weeks`;
}

export function validateContactForm(
  input: ContactFormInput,
  locale: Locale = 'en'
): ContactFormValidation {
  const errors: Partial<Record<'name' | 'email' | 'message', string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();

  if (trimmedName.length < 2) {
    errors.name =
      locale === 'pt'
        ? 'Informe seu nome (mínimo de 2 caracteres).'
        : 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email =
      locale === 'pt'
        ? 'Informe um endereço de e-mail válido.'
        : 'Please enter a valid email address.';
  }

  if (trimmedMessage.length < 10) {
    errors.message =
      locale === 'pt'
        ? 'Descreva brevemente seu projeto (mínimo de 10 caracteres).'
        : 'Please share a brief note about your project (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
