import { useEffect, useState } from 'react';
import { ContactModal } from './components/ContactModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FooterSection } from './components/FooterSection';
import { OwnerInboxModal } from './components/OwnerInboxModal';
import { ProjectLightboxModal } from './components/ProjectLightboxModal';
import type { Locale, ProjectItem } from './data/portfolioData';
import { AboutSection } from './sections/AboutSection';
import { HeroSection } from './sections/HeroSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ServicesSection } from './sections/ServicesSection';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'pt';
  try {
    const params = new URLSearchParams(window.location.search);
    const queryLang = params.get('lang');
    if (queryLang === 'en' || queryLang === 'pt') return queryLang;
    const saved = window.localStorage.getItem('sousadev-locale');
    return saved === 'en' || saved === 'pt' ? saved : 'pt';
  } catch {
    return 'pt';
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const [contactPrefill, setContactPrefill] = useState('');
  const [contactProjectType, setContactProjectType] = useState('');

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem('sousadev-locale', locale);
    } catch {
      // Ignore storage access errors in restricted privacy modes
    }
  }, [locale]);

  const handleOpenContact = (prefill = '', projectType = '') => {
    setContactPrefill(prefill);
    setContactProjectType(projectType);
    setIsContactOpen(true);
  };

  return (
    <ErrorBoundary>
      <main
        className="min-h-screen w-full bg-[#0A0614] text-[#EFEAFD]"
        style={{ overflowX: 'clip' }}
      >
        <HeroSection
          locale={locale}
          onLocaleChange={setLocale}
          onContactClick={() => handleOpenContact('')}
        />
        <AboutSection locale={locale} onContactClick={() => handleOpenContact('')} />
        <ProjectsSection
          locale={locale}
          onSelectProject={(project) => setSelectedProject(project)}
        />
        <ServicesSection
          locale={locale}
          onRequestScopeQuote={(prefilled, selectedType) =>
            handleOpenContact(prefilled, selectedType)
          }
        />
        <FooterSection
          locale={locale}
          onContactClick={() => handleOpenContact('')}
          onOpenInbox={() => setIsInboxOpen(true)}
        />

        <ProjectLightboxModal
          project={selectedProject}
          locale={locale}
          onClose={() => setSelectedProject(null)}
          onInquire={(projectName) => {
            const matchedType = projectName.includes('Petroleiro')
              ? 'Sistema Tributário & Adequação Fiscal (IBS/CBS · SIFEN)'
              : projectName.includes('Nuvio')
                ? 'Loja Online (Moda, Roupas & Varejo)'
                : 'Plataforma Web & API Corporativa Sob Medida';
            setSelectedProject(null);
            const msg =
              locale === 'pt'
                ? `Olá SousaDev, gostaria de conversar sobre um projeto inspirado em ${projectName}.`
                : `Hi SousaDev, I'd like to discuss a project similar to ${projectName}.`;
            handleOpenContact(msg, matchedType);
          }}
        />

        <ContactModal
          isOpen={isContactOpen}
          locale={locale}
          initialMessage={contactPrefill}
          initialProjectType={contactProjectType}
          onClose={() => setIsContactOpen(false)}
        />

        <OwnerInboxModal
          isOpen={isInboxOpen}
          locale={locale}
          onClose={() => setIsInboxOpen(false)}
        />
      </main>
    </ErrorBoundary>
  );
}
