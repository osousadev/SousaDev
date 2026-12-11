import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import { ContactButton } from './ContactButton';
import { ProjectLogo3D } from './ProjectLogo3D';
import type { Locale, ProjectItem } from '../data/portfolioData';
import { sanitizeExternalUrl } from '../utils/security';

export interface ProjectLightboxModalProps {
  project: ProjectItem | null;
  locale: Locale;
  onClose: () => void;
  onInquire: (projectName: string) => void;
}

export function ProjectLightboxModal({
  project,
  locale,
  onClose,
  onInquire,
}: ProjectLightboxModalProps) {
  const [activeVisualIndex, setActiveVisualIndex] = useState(0);

  useEffect(() => {
    setActiveVisualIndex(0);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        setActiveVisualIndex((prev) => (prev + 1) % project.visuals.length);
      } else if (event.key === 'ArrowLeft') {
        setActiveVisualIndex((prev) => (prev - 1 + project.visuals.length) % project.visuals.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const activeVisual = project.visuals[activeVisualIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[32px] sm:rounded-[44px] border-2 border-[#EFEAFD] bg-[#0A0614] p-5 sm:p-8 md:p-10 text-[#EFEAFD]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#EFEAFD]/15">
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="font-black text-3xl sm:text-5xl tabular-nums text-[#D4BFFF]">
              {project.number}
            </span>
            <div>
              <p className="text-xs sm:text-sm uppercase tracking-widest text-[#EFEAFD]/65">
                {project.category[locale]} · {project.year}
              </p>
              <h2
                id="lightbox-project-title"
                className="text-2xl sm:text-4xl font-bold uppercase tracking-tight text-[#EFEAFD]"
              >
                {project.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'pt' ? 'Fechar visualização do projeto' : 'Close project preview'}
            className="flex items-center justify-center w-11 h-11 rounded-full border border-[#EFEAFD]/40 text-[#EFEAFD] cursor-pointer transition-colors duration-200 hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
          <div className="flex flex-col gap-3">
            <div className="relative w-full aspect-[16/10] overflow-hidden rounded-[24px] sm:rounded-[32px] border border-[#EFEAFD]/20 bg-[#130B26]">
              {activeVisual.type === 'logo3d' ? (
                <div
                  className={`w-full h-full ${
                    activeVisual.logoVariant === 'inovamind' ? 'bg-[#08152C]' : 'bg-[#191D24]'
                  }`}
                >
                  <ProjectLogo3D variant={activeVisual.logoVariant ?? 'nuvio'} />
                </div>
              ) : (
                <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#9D8FD6]">
                      {activeVisual.subtitle}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#D4BFFF] mt-1">
                      {activeVisual.title}
                    </h3>
                  </div>

                  <div className="flex flex-col divide-y divide-[#EFEAFD]/12">
                    {activeVisual.rows?.map((row) => (
                      <div
                        key={row.label}
                        className="py-3 flex items-baseline justify-between gap-4 text-sm sm:text-base"
                      >
                        <span className="text-[#EFEAFD]/60 uppercase tracking-wider">
                          {row.label}
                        </span>
                        <span className="text-[#EFEAFD] font-medium text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {project.visuals.map((slot, idx) => (
                  <button
                    key={slot.alt}
                    type="button"
                    onClick={() => setActiveVisualIndex(idx)}
                    aria-label={`View slide ${idx + 1} of ${project.name}`}
                    className={`w-16 h-12 sm:w-20 sm:h-14 rounded-xl overflow-hidden border-2 cursor-pointer transition-opacity duration-200 ${
                      activeVisualIndex === idx
                        ? 'border-[#D4BFFF] opacity-100'
                        : 'border-[#EFEAFD]/20 opacity-55 hover:opacity-85'
                    }`}
                  >
                    {slot.type === 'logo3d' ? (
                      <div
                        className={`w-full h-full ${
                          slot.logoVariant === 'inovamind' ? 'bg-[#08152C]' : 'bg-[#191D24]'
                        } flex items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-[#D4BFFF] px-1 text-center`}
                      >
                        3D Logo
                      </div>
                    ) : (
                      <div className="w-full h-full bg-[#130B26] flex items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-[#D4BFFF] px-1 text-center">
                        Stack
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveVisualIndex(
                      (prev) => (prev - 1 + project.visuals.length) % project.visuals.length
                    )
                  }
                  aria-label="Previous project slide"
                  className="w-10 h-10 rounded-full border border-[#EFEAFD]/40 flex items-center justify-center cursor-pointer hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveVisualIndex((prev) => (prev + 1) % project.visuals.length)
                  }
                  aria-label="Next project slide"
                  className="w-10 h-10 rounded-full border border-[#EFEAFD]/40 flex items-center justify-center cursor-pointer hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF]"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-4">
              <p className="text-base sm:text-lg font-light leading-relaxed text-[#EFEAFD]/90">
                {project.summary[locale]}
              </p>

              <div className="pt-4 border-t border-[#EFEAFD]/15">
                <p className="text-xs uppercase tracking-widest text-[#9D8FD6] mb-1.5">
                  {locale === 'pt' ? 'Escopo & Tecnologias' : 'Scope & Stack'}
                </p>
                <p className="text-sm sm:text-base font-normal text-[#EFEAFD]">
                  {project.deliverables.map((d) => d[locale]).join(' / ')}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {(() => {
                const safeLiveUrl = sanitizeExternalUrl(project.liveUrl);
                if (!safeLiveUrl) return null;
                return (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#EFEAFD] text-[#EFEAFD] font-medium uppercase tracking-widest px-6 py-3 text-xs sm:text-sm hover:bg-[#EFEAFD]/10 transition-colors whitespace-nowrap"
                  >
                    <span>{locale === 'pt' ? 'Visitar Projeto' : 'Visit Live Site'}</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                );
              })()}

              <ContactButton
                label={locale === 'pt' ? 'Quero Algo Assim' : 'Start Similar Project'}
                onClick={() => onInquire(project.name)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
