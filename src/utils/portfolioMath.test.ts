import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS_LIST, SCOPE_ADDONS, SOLUTIONS_LIST } from '../data/portfolioData';
import {
  computeCharOpacityRange,
  computeMagnetDelta,
  computeScopeSummary,
  computeStickyCardTargetScale,
  formatUsdPrice,
  formatWeeksLabel,
  isAddonEligibleForPlan,
  validateContactForm,
} from './portfolioMath';

test('computeCharOpacityRange produces monotonically valid clamped bounds', () => {
  const first = computeCharOpacityRange(0, 100);
  assert.equal(first.start, 0);
  assert.equal(first.end, 0.05);

  const mid = computeCharOpacityRange(50, 100);
  assert.ok(Math.abs(mid.start - 0.4) < 1e-9);
  assert.ok(Math.abs(mid.end - 0.55) < 1e-9);
});

test('computeMagnetDelta activates inside padding and resets outside', () => {
  const rect = { left: 100, top: 100, width: 200, height: 200 };
  const inside = computeMagnetDelta(230, 170, rect, 150, 3);
  assert.equal(inside.active, true);
  assert.equal(inside.x, 10);
  assert.equal(inside.y, -10);

  const outside = computeMagnetDelta(600, 600, rect, 150, 3);
  assert.deepEqual(outside, { x: 0, y: 0, active: false });
});

test('computeStickyCardTargetScale calculates progressive depth scale', () => {
  assert.ok(Math.abs(computeStickyCardTargetScale(0, 3) - 0.94) < 1e-9);
  assert.ok(Math.abs(computeStickyCardTargetScale(1, 3) - 0.97) < 1e-9);
  assert.equal(computeStickyCardTargetScale(2, 3), 1);
});

test('SOLUTIONS_LIST contains 12 distinct non-duplicated services and realistic market pricing', () => {
  assert.equal(SOLUTIONS_LIST.length, 12);
  const ptTitles = new Set(SOLUTIONS_LIST.map((p) => p.title.pt));
  const enTitles = new Set(SOLUTIONS_LIST.map((p) => p.title.en));
  assert.equal(ptTitles.size, 12);
  assert.equal(enTitles.size, 12);

  const plan01 = SOLUTIONS_LIST[0]; // Landing Pages (US$ 260, 1w, US$ 29/mo)
  const plan09 = SOLUTIONS_LIST[8]; // Sistema Tributário (US$ 1.490, 4w, US$ 95/mo)
  assert.equal(isAddonEligibleForPlan(SCOPE_ADDONS[0], plan01.id), true);

  const summaryOnPlan01 = computeScopeSummary(
    plan01,
    ['whatsapp-crm-routing', 'seo-google-shopping'],
    SCOPE_ADDONS,
    true
  );
  assert.equal(summaryOnPlan01.totalUsd, 260 + 240 + 180);
  assert.equal(summaryOnPlan01.totalWeeks, 1 + 1 + 0);
  assert.equal(summaryOnPlan01.monthlyUsd, 29);
  assert.deepEqual(summaryOnPlan01.activeAddonIds, ['whatsapp-crm-routing', 'seo-google-shopping']);

  const summaryOnPlan09 = computeScopeSummary(
    plan09,
    ['erp-sync', 'pdf-audit-reports'],
    SCOPE_ADDONS,
    false
  );
  assert.equal(summaryOnPlan09.totalUsd, 1490 + 450 + 260);
  assert.equal(summaryOnPlan09.totalWeeks, 4 + 1 + 1);
  assert.equal(summaryOnPlan09.monthlyUsd, 0);
});

test('formatUsdPrice and formatWeeksLabel format accurately in PT and EN', () => {
  assert.equal(formatUsdPrice(1490), 'US$ 1.490');
  assert.equal(formatUsdPrice(260), 'US$ 260');
  assert.equal(formatWeeksLabel(1, 'pt'), '1 semana');
  assert.equal(formatWeeksLabel(4, 'en'), '4 weeks');
  assert.equal(formatWeeksLabel(0, 'pt'), 'sem acréscimo de prazo');
});

test('validateContactForm supports PT and EN validation messages', () => {
  const badPt = validateContactForm({ name: '', email: 'bad', message: 'oi' }, 'pt');
  assert.equal(badPt.valid, false);
  assert.match(badPt.errors.name || '', /Informe seu nome/);

  const okEn = validateContactForm(
    {
      name: 'Carlos Sousa',
      email: 'sousadev454@gmail.com',
      message: 'We need a DNIT/SIFEN cross-border store and CRM.',
    },
    'en'
  );
  assert.equal(okEn.valid, true);
});

test('Project 03 covers Java 11 to 21 + Spring upgrade, tax reform, documented QA, and 3D emblem', () => {
  const petroleumProject = PROJECTS_LIST.find((p) => p.number === '03');
  assert.ok(petroleumProject);
  assert.match(petroleumProject.summary.pt, /Java 11 para Java 21/);
  assert.match(petroleumProject.summary.pt, /Spring/);
  assert.match(petroleumProject.summary.pt, /Reforma Tributária/);
  assert.match(petroleumProject.summary.pt, /validação técnica documentada/i);
  assert.match(petroleumProject.summary.en, /Java 11 to Java 21/);
  assert.match(petroleumProject.summary.en, /Spring/);
  assert.match(petroleumProject.summary.en, /Tax Reform/);
  assert.match(petroleumProject.summary.en, /documented technical QA validation/i);
  assert.equal(petroleumProject.visuals[0]?.type, 'logo3d');
  assert.equal(petroleumProject.visuals[0]?.logoVariant, 'petroleiro');
  assert.equal(petroleumProject.visuals.length, 3);
});

test('Project 04 (alerg.ia) covers web/PWA, ANVISA RDC 727/2022, Mercado Pago, Cloud SQL/Drizzle, AI PDF scan, and 3D brand emblem', () => {
  assert.equal(PROJECTS_LIST.length, 4);
  const alergiaProject = PROJECTS_LIST.find((p) => p.number === '04');
  assert.ok(alergiaProject);
  assert.equal(alergiaProject.name, 'alerg.ia');
  assert.match(alergiaProject.summary.pt, /Aplicação web responsiva/i);
  assert.doesNotMatch(alergiaProject.summary.pt, /Capacitor|Android|iOS/);
  assert.match(alergiaProject.summary.pt, /ANVISA RDC 727\/2022/);
  assert.match(alergiaProject.summary.pt, /Mercado Pago/);
  assert.match(alergiaProject.summary.pt, /Cloud SQL \+ Drizzle ORM/);
  assert.match(alergiaProject.summary.pt, /extração de alérgenos em PDF por IA/i);
  assert.match(alergiaProject.summary.en, /Responsive web platform/i);
  assert.doesNotMatch(alergiaProject.summary.en, /Capacitor|Android|iOS/);
  assert.match(alergiaProject.summary.en, /ANVISA RDC 727\/2022/);
  assert.match(alergiaProject.summary.en, /Mercado Pago/);
  assert.match(alergiaProject.summary.en, /Cloud SQL \+ Drizzle ORM/);
  assert.match(alergiaProject.summary.en, /AI PDF menu allergen extraction/i);
  assert.equal(alergiaProject.visuals[0]?.type, 'logo3d');
  assert.equal(alergiaProject.visuals[0]?.logoVariant, 'alergia');
  assert.equal(alergiaProject.visuals.length, 3);
});

