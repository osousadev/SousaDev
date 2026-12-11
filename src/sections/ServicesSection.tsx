import { useMemo, useState } from 'react';
import { Check, Handshake } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import {
  ACCOUNTING_PARTNERSHIP,
  SCOPE_ADDONS,
  SOLUTIONS_LIST,
  type Locale,
} from '../data/portfolioData';
import {
  computeScopeSummary,
  formatUsdPrice,
  formatWeeksLabel,
  isAddonEligibleForPlan,
} from '../utils/portfolioMath';

export interface ServicesSectionProps {
  locale: Locale;
  onRequestScopeQuote: (prefilledMessage: string) => void;
}

export function ServicesSection({ locale, onRequestScopeQuote }: ServicesSectionProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(SOLUTIONS_LIST[1].id);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [includeMaintenance, setIncludeMaintenance] = useState<boolean>(true);

  const selectedPlan = useMemo(
    () => SOLUTIONS_LIST.find((p) => p.id === selectedPlanId) ?? SOLUTIONS_LIST[0],
    [selectedPlanId]
  );

  const scopeSummary = useMemo(
    () => computeScopeSummary(selectedPlan, selectedAddonIds, SCOPE_ADDONS, includeMaintenance),
    [selectedPlan, selectedAddonIds, includeMaintenance]
  );

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const handleSelectPlanForCalculator = (planId: string) => {
    setSelectedPlanId(planId);
    const calcEl = document.getElementById('scope-calculator');
    calcEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRequestScope = () => {
    const activeAddonsText = SCOPE_ADDONS.filter((a) =>
      scopeSummary.activeAddonIds.includes(a.id)
    )
      .map((a) => `- ${a.title[locale]} (+${formatUsdPrice(a.usdPrice)})`)
      .join('\n');

    const totalText = formatUsdPrice(scopeSummary.totalUsd);
    const weeksText = formatWeeksLabel(scopeSummary.totalWeeks, locale);
    const maintText = includeMaintenance
      ? formatUsdPrice(scopeSummary.monthlyUsd)
      : locale === 'pt'
        ? 'Não incluída'
        : 'Not included';

    const message =
      locale === 'pt'
        ? `Olá SousaDev, gostaria de solicitar proposta para o seguinte escopo:\n\nPlano base: ${selectedPlan.number}. ${selectedPlan.title.pt}\nMódulos adicionais:\n${activeAddonsText || '- Nenhum adicional selecionado'}\n\nInvestimento estimado: ${totalText}\nPrazo estimado: ${weeksText}\nManutenção mensal: ${maintText}`
        : `Hi SousaDev, I'd like to request a proposal for the following scope:\n\nBase plan: ${selectedPlan.number}. ${selectedPlan.title.en}\nAdditional modules:\n${activeAddonsText || '- No add-ons selected'}\n\nEstimated investment: ${totalText}\nEstimated timeline: ${weeksText}\nMonthly maintenance: ${maintText}`;

    onRequestScopeQuote(message);
  };

  return (
    <section
      id="services"
      className="relative z-0 bg-[#130B26] text-[#EFEAFD] border-t border-[#EFEAFD]/15 rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <div className="max-w-5xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="hero-heading font-black uppercase leading-none tracking-tight text-center"
            style={{ fontSize: 'clamp(2.75rem, 10vw, 132px)' }}
          >
            {locale === 'pt' ? 'Planos & Soluções' : 'Plans & Solutions'}
          </h2>
        </FadeIn>

        <div className="mt-8 mb-14 sm:mb-20 flex justify-center">
          <p className="text-sm sm:text-base font-light text-[#EFEAFD]/75 text-center max-w-2xl">
            {locale === 'pt'
              ? 'Planos, combos e soluções principais com valores transparentes em Dólar (US$).'
              : 'Core plans, compliance combos, and tailored systems with transparent USD (US$) pricing.'}
          </p>
        </div>

        <div>
          {SOLUTIONS_LIST.map((plan, index) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <FadeIn key={plan.id} delay={Math.min(index * 0.06, 0.3)} y={24}>
                <article
                  className={`flex flex-col md:flex-row md:items-start gap-4 sm:gap-8 md:gap-12 py-8 sm:py-10 border-b border-[#EFEAFD]/15 first:border-t transition-colors ${
                    plan.featured
                      ? 'bg-[#191033] border border-[#9D8FD6]/35 -mx-4 sm:-mx-6 px-4 sm:px-6 rounded-3xl my-2'
                      : ''
                  }`}
                >
                  <span
                    className="font-black text-[#EFEAFD] leading-none tabular-nums shrink-0"
                    style={{ fontSize: 'clamp(2.75rem, 8vw, 112px)' }}
                  >
                    {plan.number}
                  </span>

                  <div className="flex-1 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-x-6 gap-y-2">
                      <div>
                        {plan.featured && (
                          <p className="text-xs font-semibold uppercase tracking-widest text-[#D4BFFF] mb-1">
                            {locale === 'pt' ? 'Destaque · DNIT / SIFEN 2027' : 'Featured · DNIT / SIFEN 2027'}
                          </p>
                        )}
                        <h3
                          className="font-medium uppercase text-[#EFEAFD] leading-tight"
                          style={{ fontSize: 'clamp(1.05rem, 2vw, 1.85rem)' }}
                        >
                          {plan.title[locale]}
                        </h3>
                      </div>

                      <p className="text-lg sm:text-xl font-bold text-[#D4BFFF] tabular-nums whitespace-nowrap">
                        {formatUsdPrice(plan.usdPrice)}
                      </p>
                    </div>

                    <p className="font-light leading-relaxed max-w-3xl text-[#EFEAFD]/75 text-sm sm:text-base">
                      {plan.description[locale]}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm text-[#EFEAFD]/65 tabular-nums">
                        <span>
                          {locale === 'pt' ? 'Prazo:' : 'Timeline:'}{' '}
                          <strong className="font-medium text-[#EFEAFD]">
                            {formatWeeksLabel(plan.weeks, locale)}
                          </strong>
                        </span>
                        <span aria-hidden="true" className="mx-2">
                          ·
                        </span>
                        <span>
                          {plan.maintenanceLabel[locale]}:{' '}
                          <strong className="font-medium text-[#EFEAFD]">
                            {formatUsdPrice(plan.maintenanceUsd)}
                            {locale === 'pt' ? '/mês' : '/mo'}
                          </strong>
                        </span>
                      </p>

                      <button
                        type="button"
                        onClick={() => handleSelectPlanForCalculator(plan.id)}
                        className={`px-4 py-2 rounded-full text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? 'bg-[#D4BFFF] text-[#0A0614]'
                            : 'border border-[#EFEAFD]/30 text-[#EFEAFD] hover:bg-[#EFEAFD]/10'
                        }`}
                      >
                        {isSelected
                          ? locale === 'pt'
                            ? 'Ativo no Calculador'
                            : 'Active in Calculator'
                          : locale === 'pt'
                            ? 'Simular Escopo'
                            : 'Simulate Scope'}
                      </button>
                    </div>
                  </div>
                </article>
              </FadeIn>
            );
          })}
        </div>

        <div
          id="scope-calculator"
          className="mt-16 sm:mt-24 rounded-[32px] sm:rounded-[44px] border border-[#EFEAFD]/20 bg-[#0A0614] p-6 sm:p-8 md:p-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#EFEAFD]/15">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#D4BFFF] font-medium">
                {locale === 'pt' ? 'Módulos Adicionais' : 'Additional Modules'}
              </p>
              <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-[#EFEAFD] mt-1">
                {locale === 'pt' ? 'Calculadora de Escopo' : 'Scope Calculator'}
              </h3>
            </div>
            <p className="text-sm font-light text-[#EFEAFD]/70 max-w-md">
              {locale === 'pt'
                ? 'Combine um plano base com módulos adicionais para estimar investimento e prazo total.'
                : 'Combine a base plan with optional add-ons to estimate total investment and timeline.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-8 items-start">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="calc-base-plan"
                  className="text-xs uppercase tracking-widest font-medium text-[#EFEAFD]/75"
                >
                  {locale === 'pt' ? '1. Escolha o Plano Base' : '1. Select Base Plan'}
                </label>
                <select
                  id="calc-base-plan"
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full rounded-2xl border border-[#EFEAFD]/25 bg-[#130B26] px-4 py-3 text-sm sm:text-base font-medium text-[#EFEAFD] focus:border-[#D4BFFF] focus:outline-none"
                >
                  {SOLUTIONS_LIST.map((plan) => (
                    <option key={plan.id} value={plan.id} className="bg-[#0A0614] text-[#EFEAFD]">
                      {plan.number}. {plan.title[locale]} — {formatUsdPrice(plan.usdPrice)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs uppercase tracking-widest font-medium text-[#EFEAFD]/75">
                  {locale === 'pt' ? '2. Módulos Adicionais' : '2. Optional Add-On Modules'}
                </span>

                <div className="flex flex-col divide-y divide-[#EFEAFD]/12 border border-[#EFEAFD]/20 rounded-2xl bg-[#130B26] overflow-hidden">
                  {SCOPE_ADDONS.map((addon) => {
                    const eligible = isAddonEligibleForPlan(addon, selectedPlanId);
                    const checked = eligible && selectedAddonIds.includes(addon.id);

                    return (
                      <label
                        key={addon.id}
                        className={`flex items-start justify-between gap-4 p-4 transition-colors ${
                          eligible
                            ? 'cursor-pointer hover:bg-[#191033]'
                            : 'opacity-45 cursor-not-allowed bg-[#0A0614]/40'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!eligible}
                            onChange={() => toggleAddon(addon.id)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#D4BFFF] border-[#D4BFFF] text-[#0A0614]'
                                : 'border-[#EFEAFD]/35 bg-[#0A0614]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" />}
                          </span>

                          <div>
                            <span className="text-sm sm:text-base font-medium text-[#EFEAFD] block">
                              {addon.title[locale]}
                            </span>
                            {addon.note && (
                              <span className="text-xs text-[#9D8FD6] block mt-0.5">
                                {addon.note[locale]}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0 tabular-nums">
                          <span className="text-xs sm:text-sm font-semibold text-[#D4BFFF] block">
                            +{formatUsdPrice(addon.usdPrice)}
                          </span>
                          <span className="text-xs text-[#EFEAFD]/60 block">
                            {addon.extraWeeks > 0
                              ? `+${formatWeeksLabel(addon.extraWeeks, locale)}`
                              : formatWeeksLabel(0, locale)}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-[#EFEAFD]/20 bg-[#130B26] hover:bg-[#191033] transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeMaintenance}
                    onChange={(e) => setIncludeMaintenance(e.target.checked)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      includeMaintenance
                        ? 'bg-[#D4BFFF] border-[#D4BFFF] text-[#0A0614]'
                        : 'border-[#EFEAFD]/35 bg-[#0A0614]'
                    }`}
                  >
                    {includeMaintenance && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-sm font-medium text-[#EFEAFD]">
                    {selectedPlan.maintenanceLabel[locale]}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-[#D4BFFF] tabular-nums">
                  {formatUsdPrice(selectedPlan.maintenanceUsd)}
                  {locale === 'pt' ? '/mês' : '/mo'}
                </span>
              </label>
            </div>

            <div className="rounded-[28px] border border-[#9D8FD6]/30 bg-[#130B26] text-[#EFEAFD] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#9D8FD6]">
                  {locale === 'pt' ? 'Resumo da Estimativa' : 'Estimated Scope Summary'}
                </p>
                <h4 className="text-lg sm:text-xl font-semibold uppercase tracking-tight mt-2 text-[#EFEAFD]">
                  {selectedPlan.number}. {selectedPlan.title[locale]}
                </h4>

                <div className="mt-6 pt-6 border-t border-[#EFEAFD]/15 flex flex-col gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#EFEAFD]/60">
                      {locale === 'pt' ? 'Investimento Total (Setup)' : 'Total Setup Investment'}
                    </p>
                    <p
                      data-testid="calc-total-price"
                      className="hero-heading text-2xl sm:text-3xl font-black tabular-nums mt-1"
                    >
                      {formatUsdPrice(scopeSummary.totalUsd)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#EFEAFD]/60">
                        {locale === 'pt' ? 'Prazo Total' : 'Total Timeline'}
                      </p>
                      <p
                        data-testid="calc-total-weeks"
                        className="text-lg sm:text-xl font-semibold text-[#EFEAFD] tabular-nums mt-0.5"
                      >
                        {formatWeeksLabel(scopeSummary.totalWeeks, locale)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#EFEAFD]/60">
                        {locale === 'pt' ? 'Módulos Extras' : 'Add-Ons'}
                      </p>
                      <p className="text-lg sm:text-xl font-semibold text-[#EFEAFD] tabular-nums mt-0.5">
                        {scopeSummary.activeAddonIds.length}
                      </p>
                    </div>
                  </div>

                  {includeMaintenance && (
                    <div className="pt-2 border-t border-[#EFEAFD]/10">
                      <p className="text-xs uppercase tracking-widest text-[#EFEAFD]/60">
                        {selectedPlan.maintenanceLabel[locale]}
                      </p>
                      <p className="text-base font-medium text-[#D4BFFF] tabular-nums mt-0.5">
                        {formatUsdPrice(scopeSummary.monthlyUsd)}
                        {locale === 'pt' ? '/mês' : '/mo'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRequestScope}
                className="contact-button-surface w-full rounded-full text-[#0A0614] font-medium uppercase tracking-widest px-6 py-4 text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                {locale === 'pt' ? 'Solicitar Proposta' : 'Request Proposal'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 sm:mt-16 pt-10 border-t border-[#EFEAFD]/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[#D4BFFF]">
              <Handshake className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-[#EFEAFD]">
                {ACCOUNTING_PARTNERSHIP.title[locale]}
              </h3>
            </div>
            <p className="mt-2 text-sm sm:text-base font-light text-[#EFEAFD]/75 leading-relaxed">
              {ACCOUNTING_PARTNERSHIP.description[locale]}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onRequestScopeQuote(
                locale === 'pt'
                  ? 'Olá SousaDev, represento um escritório de contabilidade e gostaria de saber mais sobre o Programa de Parcerias SIFEN 2027 (Grupos 18 a 24 DNIT).'
                  : 'Hi SousaDev, I represent an accounting firm and would like details on the SIFEN 2027 B2B Partnership Program.'
              )
            }
            className="rounded-full border-2 border-[#EFEAFD]/60 text-[#EFEAFD] font-medium uppercase tracking-widest px-7 py-3 text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#D4BFFF] hover:border-[#D4BFFF] hover:text-[#0A0614]"
          >
            {ACCOUNTING_PARTNERSHIP.cta[locale]}
          </button>
        </div>
      </div>
    </section>
  );
}
