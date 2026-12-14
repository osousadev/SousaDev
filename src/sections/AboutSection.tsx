import { AnimatedText } from '../components/AnimatedText';
import { ContactButton } from '../components/ContactButton';
import { FadeIn } from '../components/FadeIn';
import { ABOUT_CONTENT, type Locale } from '../data/portfolioData';

export interface AboutSectionProps {
  locale: Locale;
  onContactClick: () => void;
}

export function AboutSection({ locale, onContactClick }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-[#0A0614] px-5 sm:px-8 md:px-10 py-18 sm:py-24 md:py-32 lg:min-h-[82vh] flex flex-col items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-8 left-6 sm:left-10 w-10 h-10 border-t border-l border-[#9D8FD6]/30"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute top-8 right-6 sm:right-10 w-10 h-10 border-t border-r border-[#9D8FD6]/30"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute bottom-8 left-6 sm:left-10 w-10 h-10 border-b border-l border-[#9D8FD6]/30"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute bottom-8 right-6 sm:right-10 w-10 h-10 border-b border-r border-[#9D8FD6]/30"
      />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-3xl">
        <div className="flex flex-col items-center gap-8 sm:gap-11 md:gap-14">
          <FadeIn delay={0} y={40}>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center text-balance"
              style={{ fontSize: 'clamp(2.5rem, 10vw, 136px)' }}
            >
              {ABOUT_CONTENT.heading[locale]}
            </h2>
          </FadeIn>

          <div style={{ fontSize: 'clamp(1.05rem, 2.05vw, 1.42rem)' }}>
            <AnimatedText
              text={ABOUT_CONTENT.lead[locale]}
              className="text-[#EFEAFD] font-medium text-center leading-relaxed max-w-[660px]"
            />
          </div>

          <div className="flex flex-col gap-4 sm:gap-5 max-w-[640px] text-[#EFEAFD]/80 font-light text-sm sm:text-base md:text-lg leading-relaxed">
            {ABOUT_CONTENT.paragraphs.map((paragraph, idx) => (
              <FadeIn key={idx} delay={0.08 * (idx + 1)} y={18}>
                <p>{paragraph[locale]}</p>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.25} y={16}>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs sm:text-sm uppercase tracking-widest text-[#D4BFFF]/90 leading-relaxed">
              {ABOUT_CONTENT.stack.map((tech, idx) => (
                <span key={tech} className="inline-flex items-center gap-3">
                  <span>{tech}</span>
                  {idx < ABOUT_CONTENT.stack.length - 1 && (
                    <span aria-hidden="true" className="text-[#9D8FD6]/60">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </FadeIn>
        </div>

        <div className="mt-10 sm:mt-14">
          <FadeIn delay={0.2} y={20}>
            <ContactButton
              label={locale === 'pt' ? 'Falar Comigo' : 'Contact Me'}
              onClick={onContactClick}
            />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
