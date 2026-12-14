import { useMemo, useState } from 'react';
import { Check, Handshake } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import {
  PORTFOLIO_PARTNERSHIP,
  SCOPE_ADDONS,
  SOLUTIONS_LIST,
  type Locale,
  type ServiceCategory,
} from '../data/portfolioData';
import {
  computeScopeSummary,
  formatUsdPrice,
  formatWeeksLabel,
  isAddonEligibleForPlan,
} from '../utils/portfolioMath';

export interface ServicesSectionProps {
  locale: Locale;
  onRequestScopeQuote: (prefilledMessage: string, preselectedProjectType?: string) => void;
}

const CATEGORY_TABS: { id: ServiceCategory; label: { pt: string; en: string } }[] = [
  { id: 'all', label: { pt: 'Todos (12)', en: 'All (12)' } },
  { id: 'web', label: { pt: 'Web & Lojas (4)', en: 'Web & Stores (4)' } },
  { id: 'systems', label: { pt: 'Sistemas & RH (4)', en: 'Systems & Ops (4)' } },
  { id: 'enterprise', label: { pt: 'Fiscal, ERP & Mobile (4)', en: 'Fiscal, ERP & Mobile (4)' } },
];

export function ServicesSection({ locale, onRequestScopeQuote }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(SOLUTIONS_LIST[0].id);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [includeMaintenance, setIncludeMaintenance] = useState<boolean>(true);

  const visiblePlans = useMemo(
    () =>
      activeCategory === 'all'
        ? SOLUTIONS_LIST
        : SOLUTIONS_LIST.filter((plan) => plan.category === activeCategory),
    [activeCategory]
  );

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
        ? `Olá SousaDev, gostaria de conversar sobre um projeto com base neste escopo:\n\nSolução base: ${selectedPlan.number}. ${selectedPlan.title.pt}\nMódulos adicionais:\n${activeAddonsText || '- Nenhum adicional selecionado'}\n\nReferência estimada: ${totalText}\nPrazo estimado: ${weeksText}\nSuporte mensal: ${maintText}`
        : `Hi SousaDev, I'd like to discuss a project based on this scope:\n\nBase solution: ${selectedPlan.number}. ${selectedPlan.title.en}\nAdditional modules:\n${activeAddonsText || '- No add-ons selected'}\n\nEstimated reference: ${totalText}\nEstimated timeline: ${weeksText}\nMonthly support: ${maintText}`;

    onRequestScopeQuote(message, selectedPlan.title.pt);
  };

  return (
    <section
      id="services"
      className="relative z-0 bg-[#130B26] text-[#EFEAFD] border-t border-[#EFEAFD]/15 rounded-t-[32px] sm:rounded-t-[48px] md:rounded-t-[60px] px-4 sm:px-8 md:px-10 py-16 sm:py-24 md:py-32"
    >
      <div className="max-w-5xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="hero-heading font-black uppercase leading-none tracking-tight text-center text-balance"
            style={{ fontSize: 'clamp(2.2rem, 8.2vw, 112px)' }}
          >
            {locale === 'pt' ? 'Escopo & Soluções' : 'Scope & Solutions'}
          </h2>
        </FadeIn>

        <div className="mt-6 sm:mt-8 mb-8 sm:mb-12 flex justify-center">
          <p className="text-sm sm:text-base font-light text-[#EFEAFD]/75 text-center max-w-2xl leading-relaxed">
            {locale === 'pt'
              ? 'Especialidades de engenharia full-stack e referências transparentes de mercado em Dólar (US$), baseadas nas arquiteturas que desenvolvo no dia a dia.'
              : 'Full-stack engineering capabilities and transparent USD (US$) market reference ranges grounded in systems I build and maintain.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={locale === 'pt' ? 'Filtrar especialidades' : 'Filter capabilities'}
          className="mb-8 sm:mb-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(tab.id)}
                className={`min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-full text-xs sm:text-sm font-medium uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#D4BFFF] text-[#0A0614]'
                    : 'border border-[#EFEAFD]/25 text-[#EFEAFD]/80 hover:border-[#D4BFFF]/60 hover:text-[#EFEAFD]'
                }`}
              >
                {tab.label[locale]}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {visiblePlans.map((plan, index) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <FadeIn key={plan.id} delay={Math.min(index * 0.04, 0.24)} y={20}>
                <article
                  className={`h-full flex flex-col justify-between gap-4 rounded-[28px] border p-6 sm:p-7 transition-colors ${
                    isSelected
                      ? 'bg-[#191033] border-[#D4BFFF]/70'
                      : 'bg-[#0A0614] border-[#EFEAFD]/15 hover:border-[#9D8FD6]/50'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#9D8FD6] tabular-nums">
                        #{plan.number}
                      </span>
                      <p className="text-lg sm:text-xl font-bold text-[#D4BFFF] tabular-nums whitespace-nowrap">
                        {formatUsdPrice(plan.usdPrice)}
                      </p>
                    </div>

                    <h3 className="text-lg sm:text-xl font-semibold uppercase text-[#EFEAFD] leading-snug">
                      {plan.title[locale]}
                    </h3>

                    <p className="font-light leading-relaxed text-[#EFEAFD]/75 text-sm">
                      {plan.description[locale]}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFEAFD]/12 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#EFEAFD]/65 tabular-nums">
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
                      className={`min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-[#D4BFFF] text-[#0A0614]'
                          : 'border border-[#EFEAFD]/30 text-[#EFEAFD] hover:bg-[#EFEAFD]/10'
                      }`}
                    >
                      {isSelected
                        ? locale === 'pt'
                          ? 'Ativo no Simulador'
                          : 'Active in Estimator'
                        : locale === 'pt'
                          ? 'Simular Escopo'
                          : 'Estimate Scope'}
                    </button>
                  </div>
                </article>
              </FadeIn>
            );
          })}
        </div>

        <div
          id="scope-calculator"
          className="mt-14 sm:mt-20 rounded-[28px] sm:rounded-[40px] border border-[#EFEAFD]/20 bg-[#0A0614] p-5 sm:p-8 md:p-10 scroll-mt-6"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#EFEAFD]/15">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#D4BFFF] font-medium">
                {locale === 'pt' ? 'Simulação de Projeto' : 'Project Scope Simulation'}
              </p>
              <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-[#EFEAFD] mt-1">
                {locale === 'pt' ? 'Calculadora de Escopo' : 'Scope Estimator'}
              </h3>
            </div>
            <p className="text-sm font-light text-[#EFEAFD]/70 max-w-md">
              {locale === 'pt'
                ? 'Combine uma solução base com módulos técnicos para visualizar referência de investimento e prazo.'
                : 'Combine a base solution with technical modules to preview reference investment and delivery timeline.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-8 items-start">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="calc-base-plan"
                  className="text-xs uppercase tracking-widest font-medium text-[#EFEAFD]/75"
                >
                  {locale === 'pt' ? '1. Escolha a Solução Base' : '1. Select Base Solution'}
                </label>
                <select
                  id="calc-base-plan"
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="w-full min-h-[48px] rounded-2xl border border-[#EFEAFD]/25 bg-[#130B26] px-4 py-3 text-base font-medium text-[#EFEAFD] focus:border-[#D4BFFF] focus:outline-none"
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
                  {locale === 'pt' ? '2. Módulos Complementares' : '2. Optional Add-On Modules'}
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

            <div className="rounded-[24px] sm:rounded-[28px] border border-[#9D8FD6]/30 bg-[#130B26] text-[#EFEAFD] p-5 sm:p-8 flex flex-col justify-between gap-6 lg:sticky lg:top-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#9D8FD6]">
                  {locale === 'pt' ? 'Resumo de Referência' : 'Estimated Reference Summary'}
                </p>
                <h4 className="text-lg sm:text-xl font-semibold uppercase tracking-tight mt-2 text-[#EFEAFD]">
                  {selectedPlan.number}. {selectedPlan.title[locale]}
                </h4>

                <div className="mt-6 pt-6 border-t border-[#EFEAFD]/15 flex flex-col gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#EFEAFD]/60">
                      {locale === 'pt' ? 'Referência Total (Setup)' : 'Total Reference (Setup)'}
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
                        {locale === 'pt' ? 'Prazo Estimado' : 'Est. Timeline'}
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
                {locale === 'pt' ? 'Enviar Escopo' : 'Share Scope'}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 sm:mt-16 pt-10 border-t border-[#EFEAFD]/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-[#D4BFFF]">
              <Handshake className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-[#EFEAFD]">
                {PORTFOLIO_PARTNERSHIP.title[locale]}
              </h3>
            </div>
            <p className="mt-2 text-sm sm:text-base font-light text-[#EFEAFD]/75 leading-relaxed">
              {PORTFOLIO_PARTNERSHIP.description[locale]}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onRequestScopeQuote(
                locale === 'pt'
                  ? 'Olá SousaDev, gostaria de conversar sobre parceria técnica, network ou arquitetura de um projeto.'
                  : 'Hi SousaDev, I would like to discuss a technical partnership, networking, or project architecture.',
                'Network / Parceria'
              )
            }
            className="min-h-[44px] inline-flex items-center justify-center rounded-full border-2 border-[#EFEAFD]/60 text-[#EFEAFD] font-medium uppercase tracking-widest px-7 py-3 text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#D4BFFF] hover:border-[#D4BFFF] hover:text-[#0A0614]"
          >
            {PORTFOLIO_PARTNERSHIP.cta[locale]}
          </button>
        </div>
      </div>
    </section>
  );
}
