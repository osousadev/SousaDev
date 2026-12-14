import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { LiveProjectButton } from '../components/LiveProjectButton';
import { ProjectLogo3D } from '../components/ProjectLogo3D';
import {
  PROJECTS_LIST,
  type Locale,
  type MaybeLocalized,
  type ProjectItem,
  type ProjectVisualSlot,
} from '../data/portfolioData';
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

function resolveText(value: MaybeLocalized | undefined, locale: Locale): string {
  if (!value) return '';
  return typeof value === 'string' ? value : value[locale];
}

function ProjectVisualTile({
  slot,
  locale,
  interactive = false,
  className,
}: {
  slot: ProjectVisualSlot;
  locale: Locale;
  interactive?: boolean;
  className?: string;
}) {
  if (slot.type === 'logo3d') {
    const bgClass =
      slot.logoVariant === 'inovamind'
        ? 'bg-[#08152C]'
        : slot.logoVariant === 'petroleiro'
          ? 'bg-[#061810]'
          : slot.logoVariant === 'alergia'
            ? 'bg-[radial-gradient(circle_at_48%_48%,#2E4458_0%,#131F2C_72%,#0B131C_100%)]'
            : 'bg-[#191D24]';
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
      className={`w-full h-full bg-[#130B26] border border-[#EFEAFD]/15 group-hover:border-[#D4BFFF]/45 transition-colors p-5 sm:p-6 md:p-7 flex flex-col justify-between text-left gap-4 ${className ?? ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs uppercase tracking-widest text-[#9D8FD6]">
            {resolveText(slot.subtitle, locale)}
          </p>
          <h4 className="text-base sm:text-xl md:text-2xl font-bold uppercase tracking-tight text-[#D4BFFF] mt-1 leading-snug">
            {resolveText(slot.title, locale)}
          </h4>
        </div>
        {interactive && (
          <ArrowUpRight
            className="w-4 h-4 text-[#9D8FD6] group-hover:text-[#D4BFFF] shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="flex flex-col divide-y divide-[#EFEAFD]/10">
        {slot.rows?.map((row, idx) => (
          <div
            key={`${resolveText(row.label, locale)}-${idx}`}
            className="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4 text-xs sm:text-sm"
          >
            <span className="text-[#EFEAFD]/60 uppercase tracking-wider shrink-0">
              {resolveText(row.label, locale)}
            </span>
            <span className="text-[#EFEAFD] font-medium sm:text-right break-words">
              {resolveText(row.value, locale)}
            </span>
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
  const prefersReducedMotion = useReducedMotion();
  const targetScale = prefersReducedMotion
    ? 1
    : computeStickyCardTargetScale(index, totalCards);
  const rangeStart = index * (1 / totalCards);
  const scale = useTransform(scrollYProgress, [rangeStart, 1], [1, targetScale]);

  return (
    <div className="md:min-h-[82vh] flex items-start justify-center relative">
      <motion.article
        style={{
          scale,
          top: `calc(var(--sticky-base) + ${index * 20}px)`,
        }}
        className="relative md:sticky md:[--sticky-base:5.5rem] w-full max-w-6xl mx-auto rounded-[28px] sm:rounded-[44px] md:rounded-[56px] border-2 border-[#EFEAFD] bg-[#0A0614] p-5 sm:p-6 md:p-8 origin-top"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 sm:pb-5">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-6 min-w-0">
            <span
              className="font-black text-[#EFEAFD] leading-none tabular-nums shrink-0"
              style={{ fontSize: 'clamp(2.25rem, 6vw, 4.75rem)' }}
            >
              {project.number}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] sm:text-xs uppercase tracking-widest text-[#9D8FD6] font-medium">
                {project.category[locale]} · {project.year}
              </span>
              <h3 className="text-lg sm:text-2xl md:text-3xl font-semibold uppercase tracking-tight text-[#EFEAFD] leading-tight break-words">
                {project.name}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            {(() => {
              const safeLiveUrl = sanitizeExternalUrl(project.liveUrl);
              if (!safeLiveUrl) return null;
              return (
                <a
                  href={safeLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  aria-label={`${project.name} live website`}
                  className="inline-flex items-center gap-2 min-h-[44px] text-xs sm:text-sm uppercase tracking-widest text-[#D4BFFF] hover:opacity-75 transition-opacity px-3 py-2 whitespace-nowrap"
                >
                  <span>{locale === 'pt' ? 'Abrir Site' : 'Visit Site'}</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              );
            })()}
            <LiveProjectButton
              label={locale === 'pt' ? 'Ver Detalhes' : 'View Details'}
              onClick={() => onSelectProject(project)}
            />
          </div>
        </div>

        <div className="pb-5 sm:pb-6 border-b border-[#EFEAFD]/12 mb-5 sm:mb-6 flex flex-col items-center text-center gap-3">
          <p className="text-sm sm:text-base font-light text-[#EFEAFD]/85 leading-relaxed max-w-4xl mx-auto text-pretty">
            {project.summary[locale]}
          </p>
          <p className="text-[11px] sm:text-xs uppercase tracking-wider text-[#D4BFFF]/90 leading-relaxed max-w-4xl mx-auto text-balance">
            {project.deliverables.map((d) => d[locale]).join(' · ')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5 items-stretch">
          {project.visuals.slice(0, 2).map((slot, slotIdx) =>
            slot.type === 'logo3d' ? (
              <div
                key={slot.alt}
                aria-label={slot.alt}
                className="relative w-full h-[230px] sm:h-[310px] md:h-[360px] overflow-hidden rounded-[22px] sm:rounded-[34px] md:rounded-[42px]"
              >
                <ProjectVisualTile slot={slot} locale={locale} />
              </div>
            ) : (
              <button
                key={slot.alt}
                type="button"
                onClick={() => onSelectProject(project)}
                aria-label={`Preview ${project.name} detail ${slotIdx + 1}`}
                className="group relative w-full min-h-[230px] sm:min-h-[310px] md:min-h-[360px] overflow-hidden rounded-[22px] sm:rounded-[34px] md:rounded-[42px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF]"
              >
                <ProjectVisualTile slot={slot} locale={locale} interactive />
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
      className="relative z-10 bg-[#0A0614] border-t border-[#EFEAFD]/12 px-4 sm:px-8 md:px-10 pt-16 sm:pt-24 md:pt-28 pb-16 sm:pb-24 md:pb-28"
    >
      <FadeIn delay={0} y={40}>
        <h2
          className="hero-heading font-black uppercase leading-none tracking-tight text-center text-balance mb-10 sm:mb-14 md:mb-18"
          style={{ fontSize: 'clamp(2.5rem, 11vw, 148px)' }}
        >
          {locale === 'pt' ? 'Projetos' : 'Projects'}
        </h2>
      </FadeIn>

      <div ref={stackRef} className="relative flex flex-col gap-6 sm:gap-10 md:gap-12">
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
