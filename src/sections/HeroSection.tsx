import { ContactButton } from '../components/ContactButton';
import { FadeIn } from '../components/FadeIn';
import { HeroSculpture3D } from '../components/HeroSculpture3D';
import { Magnet } from '../components/Magnet';
import type { Locale } from '../data/portfolioData';

export interface HeroSectionProps {
  locale: Locale;
  onLocaleChange: (nextLocale: Locale) => void;
  onContactClick: () => void;
}

export function HeroSection({
  locale,
  onLocaleChange,
  onContactClick,
}: HeroSectionProps) {
  const navLabels =
    locale === 'pt'
      ? { about: 'Sobre', projects: 'Projetos', price: 'Soluções', contact: 'Contato' }
      : { about: 'About', projects: 'Projects', price: 'Solutions', contact: 'Contact' };

  return (
    <section
      id="hero"
      className="relative min-h-[100dvh] flex flex-col justify-between overflow-x-clip bg-[#0A0614]"
    >
      <FadeIn delay={0} y={-20} immediate className="relative z-20 w-full">
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-between gap-2 sm:gap-6 w-full px-4 sm:px-8 md:px-10 pt-5 sm:pt-7 md:pt-8"
        >
          <a
            href="#about"
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-xs sm:text-base md:text-lg lg:text-[1.3rem] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 underline-offset-8 hover:underline hover:opacity-80 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.about}
          </a>
          <a
            href="#projects"
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-xs sm:text-base md:text-lg lg:text-[1.3rem] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 underline-offset-8 hover:underline hover:opacity-80 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.projects}
          </a>
          <a
            href="#services"
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-xs sm:text-base md:text-lg lg:text-[1.3rem] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 underline-offset-8 hover:underline hover:opacity-80 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.price}
          </a>
          <button
            type="button"
            onClick={onContactClick}
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-xs sm:text-base md:text-lg lg:text-[1.3rem] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer underline-offset-8 hover:underline hover:opacity-80 transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.contact}
          </button>
        </nav>
      </FadeIn>

      <div className="flex-1 flex flex-col items-center justify-center w-full px-3 sm:px-6 py-4 sm:py-6">
        <div className="w-full overflow-hidden">
          <FadeIn delay={0.15} y={32} immediate>
            <h1
              className={`hero-heading font-black uppercase tracking-[-0.02em] leading-[0.88] whitespace-nowrap w-full text-center select-none ${
                locale === 'pt'
                  ? 'text-[14vw] sm:text-[14.2vw] md:text-[14.6vw] lg:text-[14.8vw]'
                  : 'text-[17vw] sm:text-[17.6vw] md:text-[18vw] lg:text-[18.4vw]'
              }`}
            >
              {locale === 'pt' ? 'Bem vindo' : 'Welcome'}
            </h1>
          </FadeIn>
        </div>

        <div className="relative z-10 w-[94vw] max-w-[380px] sm:max-w-[540px] md:max-w-[640px] lg:max-w-[720px] -mt-1 sm:-mt-5 md:-mt-8 pointer-events-auto">
          <FadeIn delay={0.35} y={24} immediate>
            <Magnet
              padding={140}
              strength={3}
              activeTransition="transform 0.3s ease-out"
              inactiveTransition="transform 0.6s ease-in-out"
            >
              <HeroSculpture3D />
            </Magnet>
          </FadeIn>
        </div>
      </div>

      <div className="relative z-20 flex flex-col sm:flex-row sm:items-end justify-between w-full px-5 sm:px-8 md:px-10 pb-6 sm:pb-8 md:pb-10 gap-5">
        <FadeIn delay={0.35} y={20} immediate>
          <div className="flex flex-col items-start gap-2.5 sm:gap-3">
            <div
              role="group"
              aria-label={locale === 'pt' ? 'Selecionar idioma' : 'Select language'}
              className="inline-flex items-center gap-1 p-1 rounded-full border border-[#EFEAFD]/25 bg-[#130B26]/85"
            >
              <button
                type="button"
                onClick={() => onLocaleChange('pt')}
                aria-pressed={locale === 'pt'}
                className={`min-h-[36px] px-3.5 py-1 text-xs font-medium uppercase tracking-wider rounded-full cursor-pointer transition-colors duration-150 ${
                  locale === 'pt'
                    ? 'bg-[#D4BFFF] text-[#0A0614]'
                    : 'text-[#EFEAFD]/75 hover:text-[#EFEAFD]'
                }`}
              >
                PT
              </button>
              <button
                type="button"
                onClick={() => onLocaleChange('en')}
                aria-pressed={locale === 'en'}
                className={`min-h-[36px] px-3.5 py-1 text-xs font-medium uppercase tracking-wider rounded-full cursor-pointer transition-colors duration-150 ${
                  locale === 'en'
                    ? 'bg-[#D4BFFF] text-[#0A0614]'
                    : 'text-[#EFEAFD]/75 hover:text-[#EFEAFD]'
                }`}
              >
                EN
              </button>
            </div>

            <p
              className="text-[#EFEAFD]/90 font-light uppercase tracking-wide leading-snug max-w-xs sm:max-w-[300px] md:max-w-[360px]"
              style={{ fontSize: 'clamp(0.78rem, 1.25vw, 1.15rem)' }}
            >
              {locale === 'pt'
                ? 'SousaDev · Engenharia full-stack criando sistemas web e fiscais escaláveis'
                : 'SousaDev · Full-stack engineer crafting scalable web & fiscal systems'}
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.45} y={20} immediate>
          <div className="self-start sm:self-end">
            <ContactButton
              label={locale === 'pt' ? 'Falar Comigo' : 'Contact Me'}
              onClick={onContactClick}
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
