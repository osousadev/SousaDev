import test from 'node:test';
import assert from 'node:assert/strict';
import { SCOPE_ADDONS, SOLUTIONS_LIST } from '../data/portfolioData';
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

test('scope calculator enforces Combo #02 exclusivity and sums USD, weeks, and maintenance', () => {
  const plan01 = SOLUTIONS_LIST[0];
  const plan02 = SOLUTIONS_LIST[1];
  const comboOnlyAddon = SCOPE_ADDONS.find((m) => m.id === 'crm-white-label-combo2')!;
  assert.equal(isAddonEligibleForPlan(comboOnlyAddon, plan01.id), false);
  assert.equal(isAddonEligibleForPlan(comboOnlyAddon, plan02.id), true);

  // Selecting comboOnlyAddon while on plan01 must ignore it
  const summaryOnPlan01 = computeScopeSummary(
    plan01,
    ['nfe-sifen', 'crm-white-label-combo2', 'seo-google-shopping'],
    SCOPE_ADDONS,
    true
  );
  assert.equal(summaryOnPlan01.totalUsd, 2690 + 2990 + 1290);
  assert.equal(summaryOnPlan01.totalWeeks, 3 + 1 + 0);
  assert.equal(summaryOnPlan01.monthlyUsd, 150);
  assert.deepEqual(summaryOnPlan01.activeAddonIds, ['nfe-sifen', 'seo-google-shopping']);

  // Selecting comboOnlyAddon while on plan02 includes it
  const summaryOnPlan02 = computeScopeSummary(
    plan02,
    ['crm-white-label-combo2'],
    SCOPE_ADDONS,
    false
  );
  assert.equal(summaryOnPlan02.totalUsd, 8900 + 2950);
  assert.equal(summaryOnPlan02.totalWeeks, 4 + 1);
  assert.equal(summaryOnPlan02.monthlyUsd, 0);
});

test('formatUsdPrice and formatWeeksLabel format accurately in PT and EN', () => {
  assert.equal(formatUsdPrice(8900), 'US$ 8.900');
  assert.equal(formatUsdPrice(1590), 'US$ 1.590');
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
