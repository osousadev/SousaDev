import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { LiveProjectButton } from '../components/LiveProjectButton';
import { ProjectLogo3D } from '../components/ProjectLogo3D';
import { PROJECTS_LIST, type Locale, type ProjectItem, type ProjectVisualSlot } from '../data/portfolioData';
import { computeStickyCardTargetScale } from '../utils/portfolioMath';
import { sanitizeExternalUrl } from '../utils/security';

export interface ProjectsSectionProps {
  locale: Locale;
  onSelectProject: (project: ProjectItem) => void;
}

interface StickyProjectCardProps {
  project: ProjectItem;
  locale: Locale;
  index: number;
  totalCards: number;
  scrollYProgress: MotionValue<number>;
  onSelectProject: (project: ProjectItem) => void;
}

function ProjectVisualTile({
  slot,
  className,
}: {
  slot: ProjectVisualSlot;
  className?: string;
}) {
  if (slot.type === 'logo3d') {
    const bgClass = slot.logoVariant === 'inovamind' ? 'bg-[#08152C]' : 'bg-[#191D24]';
    return (
      <div
        className={`w-full h-full ${bgClass} border border-[#EFEAFD]/15 relative flex items-center justify-center overflow-hidden ${className ?? ''}`}
      >
        <ProjectLogo3D variant={slot.logoVariant ?? 'nuvio'} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-[#130B26] border border-[#EFEAFD]/15 p-5 sm:p-6 md:p-7 flex flex-col justify-between text-left ${className ?? ''}`}
    >
      <div>
        <p className="text-[11px] sm:text-xs uppercase tracking-widest text-[#9D8FD6]">
          {slot.subtitle}
        </p>
        <h4 className="text-lg sm:text-xl md:text-2xl font-bold uppercase tracking-tight text-[#D4BFFF] mt-1">
          {slot.title}
        </h4>
      </div>

      <div className="mt-4 flex flex-col divide-y divide-[#EFEAFD]/10">
        {slot.rows?.map((row) => (
          <div
            key={row.label}
            className="py-2.5 flex items-baseline justify-between gap-4 text-xs sm:text-sm"
          >
            <span className="text-[#EFEAFD]/55 uppercase tracking-wider shrink-0">
              {row.label}
            </span>
            <span className="text-[#EFEAFD] font-medium text-right truncate">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StickyProjectCard({
  project,
  locale,
  index,
  totalCards,
  scrollYProgress,
  onSelectProject,
}: StickyProjectCardProps) {
  const targetScale = computeStickyCardTargetScale(index, totalCards);
  const rangeStart = index * (1 / totalCards);
  const scale = useTransform(scrollYProgress, [rangeStart, 1], [1, targetScale]);

  return (
    <div className="min-h-[85vh] flex items-start justify-center relative">
      <motion.article
        style={{
          scale,
          top: `calc(var(--sticky-base) + ${index * 28}px)`,
        }}
        className="sticky [--sticky-base:6rem] md:[--sticky-base:8rem] w-full max-w-6xl mx-auto rounded-[40px] sm:rounded-[50px] md:rounded-[60px] border-2 border-[#EFEAFD] bg-[#0A0614] p-4 sm:p-6 md:p-8 origin-top"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 sm:pb-6 md:pb-8">
          <div className="flex items-center gap-4 sm:gap-6 md:gap-8">
            <span
              className="font-black text-[#EFEAFD] leading-none tabular-nums"
              style={{ fontSize: 'clamp(2.5rem, 6.5vw, 5.25rem)' }}
            >
              {project.number}
            </span>
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm uppercase tracking-widest text-[#EFEAFD]/70 font-light">
                {project.category[locale]}
              </span>
              <h3 className="text-lg sm:text-2xl md:text-4xl font-semibold uppercase tracking-tight text-[#EFEAFD]">
                {project.name}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {(() => {
              const safeLiveUrl = sanitizeExternalUrl(project.liveUrl);
              if (!safeLiveUrl) return null;
              return (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  aria-label={`${project.name} live website`}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm uppercase tracking-widest text-[#D4BFFF] hover:opacity-75 transition-opacity px-3 py-2 whitespace-nowrap"
                >
                  <span>{locale === 'pt' ? 'Abrir Site' : 'Visit Site'}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              );
            })()}
            <LiveProjectButton
              label={locale === 'pt' ? 'Ver Projeto' : 'Live Project'}
              onClick={() => onSelectProject(project)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6 items-stretch">
          {project.visuals.map((slot, slotIdx) =>
            slot.type === 'logo3d' ? (
              <div
                key={slot.alt}
                aria-label={slot.alt}
                className="relative w-full h-[280px] sm:h-[340px] md:h-[400px] overflow-hidden rounded-[32px] sm:rounded-[44px] md:rounded-[52px]"
              >
                <ProjectVisualTile slot={slot} />
              </div>
            ) : (
              <button
                key={slot.alt}
                type="button"
                onClick={() => onSelectProject(project)}
                aria-label={`Preview ${project.name} detail ${slotIdx + 1}`}
                className="group relative w-full min-h-[260px] sm:min-h-[320px] md:min-h-[380px] overflow-hidden rounded-[32px] sm:rounded-[44px] md:rounded-[52px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF]"
              >
                <ProjectVisualTile slot={slot} />
              </button>
            )
          )}
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectsSection({ locale, onSelectProject }: ProjectsSectionProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id="projects"
      className="relative z-10 bg-[#0A0614] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-24 sm:pb-32"
    >
      <FadeIn delay={0} y={40}>
        <h2
          className="hero-heading font-black uppercase leading-none tracking-tight text-center mb-12 sm:mb-16 md:mb-20"
          style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
        >
          {locale === 'pt' ? 'Projetos' : 'Projects'}
        </h2>
      </FadeIn>

      <div ref={stackRef} className="relative flex flex-col gap-8 sm:gap-12">
        {PROJECTS_LIST.map((project, index) => (
          <StickyProjectCard
            key={project.number}
            project={project}
            locale={locale}
            index={index}
            totalCards={PROJECTS_LIST.length}
            scrollYProgress={scrollYProgress}
            onSelectProject={onSelectProject}
          />
        ))}
      </div>
    </section>
  );
}
