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
      ? { about: 'Sobre', price: 'Planos', projects: 'Projetos', contact: 'Contato' }
      : { about: 'About', price: 'Price', projects: 'Projects', contact: 'Contact' };

  return (
    <section
      id="hero"
      className="relative h-screen min-h-[640px] flex flex-col justify-between overflow-x-clip bg-[#0A0614]"
    >
      <FadeIn delay={0} y={-20} immediate className="relative z-20 w-full">
        <nav
          aria-label="Primary navigation"
          className="flex items-center justify-between w-full px-6 md:px-10 pt-6 md:pt-8"
        >
          <a
            href="#about"
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.about}
          </a>
          <a
            href="#services"
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.price}
          </a>
          <a
            href="#projects"
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.projects}
          </a>
          <button
            type="button"
            onClick={onContactClick}
            className="text-[#EFEAFD] font-medium uppercase tracking-wider text-sm md:text-lg lg:text-[1.4rem] whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4BFFF]"
          >
            {navLabels.contact}
          </button>
        </nav>
      </FadeIn>

      <div className="w-full overflow-hidden px-3 sm:px-6 mt-16 mb-auto sm:my-0">
        <FadeIn delay={0.15} y={40} immediate>
          <h1
            className={`hero-heading font-black uppercase tracking-[-0.02em] leading-[0.85] whitespace-nowrap w-full text-center mt-4 sm:mt-4 md:-mt-4 select-none ${
              locale === 'pt'
                ? 'text-[14vw] sm:text-[14.6vw] md:text-[15vw] lg:text-[15.4vw]'
                : 'text-[17.5vw] sm:text-[18.2vw] md:text-[18.6vw] lg:text-[19vw]'
            }`}
          >
            {locale === 'pt' ? 'Bem vindo' : 'Welcome'}
          </h1>
        </FadeIn>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 z-10 bottom-[22vh] sm:bottom-[12vh] w-[92vw] max-w-[760px] sm:w-[540px] md:w-[640px] lg:w-[740px] pointer-events-auto">
        <FadeIn delay={0.4} y={30} immediate>
          <Magnet
            padding={150}
            strength={3}
            activeTransition="transform 0.3s ease-out"
            inactiveTransition="transform 0.6s ease-in-out"
          >
            <HeroSculpture3D />
          </Magnet>
        </FadeIn>
      </div>

      <div className="relative z-20 flex justify-between items-end w-full px-6 md:px-10 pb-7 sm:pb-8 md:pb-10 gap-4">
        <FadeIn delay={0.35} y={20} immediate>
          <div className="flex flex-col items-start gap-3">
            <div
              role="group"
              aria-label={locale === 'pt' ? 'Selecionar idioma' : 'Select language'}
              className="inline-flex items-center gap-1 p-1 rounded-full border border-[#EFEAFD]/25 bg-[#130B26]/85"
            >
              <button
                type="button"
                onClick={() => onLocaleChange('pt')}
                aria-pressed={locale === 'pt'}
                className={`px-3 py-1 text-xs font-medium uppercase tracking-wider rounded-full cursor-pointer transition-colors duration-150 ${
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
                className={`px-3 py-1 text-xs font-medium uppercase tracking-wider rounded-full cursor-pointer transition-colors duration-150 ${
                  locale === 'en'
                    ? 'bg-[#D4BFFF] text-[#0A0614]'
                    : 'text-[#EFEAFD]/75 hover:text-[#EFEAFD]'
                }`}
              >
                EN
              </button>
            </div>

            <p
              className="text-[#EFEAFD] font-light uppercase tracking-wide leading-snug max-w-[180px] sm:max-w-[260px] md:max-w-[320px]"
              style={{ fontSize: 'clamp(0.75rem, 1.3vw, 1.35rem)' }}
            >
              {locale === 'pt'
                ? 'SousaDev · Engenharia full-stack criando sistemas web e fiscais escaláveis'
                : 'SousaDev · Full-stack engineer crafting scalable web & fiscal systems'}
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.45} y={20} immediate>
          <ContactButton
            label={locale === 'pt' ? 'Falar Comigo' : 'Contact Me'}
            onClick={onContactClick}
          />
        </FadeIn>
      </div>
    </section>
  );
}
