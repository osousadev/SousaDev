import { Github, Instagram, Linkedin, Lock, ShieldCheck } from 'lucide-react';
import { SOCIAL_LINKS, type Locale } from '../data/portfolioData';
import { sanitizeExternalUrl } from '../utils/security';

export interface FooterSectionProps {
  locale: Locale;
  onContactClick: () => void;
  onOpenInbox: () => void;
}

export function FooterSection({ locale, onContactClick, onOpenInbox }: FooterSectionProps) {
  const githubUrl = sanitizeExternalUrl(SOCIAL_LINKS.github);
  const linkedinUrl = sanitizeExternalUrl(SOCIAL_LINKS.linkedin);
  const instagramUrl = sanitizeExternalUrl(SOCIAL_LINKS.instagram);

  return (
    <footer className="bg-[#0A0614] border-t border-[#EFEAFD]/15 px-5 sm:px-8 md:px-10 py-12 sm:py-16">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex flex-col gap-1.5">
          <span className="hero-heading text-2xl sm:text-3xl font-black uppercase tracking-tight">
            SousaDev
          </span>
          <p className="text-xs sm:text-sm font-light text-[#EFEAFD]/65">
            {locale === 'pt'
              ? 'Engenharia de Software Full-Stack · Sistemas Corporativos, ERP, Fiscal & Web'
              : 'Full-Stack Software Engineering · Enterprise Systems, ERP, Tax & Web'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-normal text-[#EFEAFD]/85">
          <button
            type="button"
            onClick={onContactClick}
            className="min-h-[44px] inline-flex items-center gap-2 hover:text-[#D4BFFF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#9D8FD6]" aria-hidden="true" />
            <span>{locale === 'pt' ? 'Contato Protegido' : 'Protected Contact'}</span>
          </button>
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="min-h-[44px] inline-flex items-center gap-2 hover:text-[#D4BFFF] transition-colors whitespace-nowrap"
            >
              <Github className="w-4 h-4 text-[#9D8FD6]" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="min-h-[44px] inline-flex items-center gap-2 hover:text-[#D4BFFF] transition-colors whitespace-nowrap"
            >
              <Linkedin className="w-4 h-4 text-[#9D8FD6]" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
          )}
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="min-h-[44px] inline-flex items-center gap-2 hover:text-[#D4BFFF] transition-colors whitespace-nowrap"
            >
              <Instagram className="w-4 h-4 text-[#9D8FD6]" aria-hidden="true" />
              <span>Instagram</span>
            </a>
          )}
          <button
            type="button"
            onClick={onContactClick}
            className="min-h-[44px] inline-flex items-center text-xs uppercase tracking-widest text-[#D4BFFF] underline underline-offset-4 cursor-pointer hover:opacity-80 whitespace-nowrap"
          >
            {locale === 'pt' ? 'Abrir Formulário' : 'Open Inquiry Form'}
          </button>
          <button
            type="button"
            onClick={onOpenInbox}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#EFEAFD]/60 hover:text-[#D4BFFF] cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{locale === 'pt' ? 'Propostas' : 'Inbox'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
