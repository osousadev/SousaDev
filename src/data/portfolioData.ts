export type Locale = 'pt' | 'en';

export interface LocalizedText {
  pt: string;
  en: string;
}

export type ServiceCategory = 'all' | 'web' | 'systems' | 'enterprise';

export interface SolutionPlan {
  id: string;
  number: string;
  category: Exclude<ServiceCategory, 'all'>;
  title: LocalizedText;
  description: LocalizedText;
  usdPrice: number;
  weeks: number;
  maintenanceLabel: LocalizedText;
  maintenanceUsd: number;
}

export interface ScopeAddonModule {
  id: string;
  title: LocalizedText;
  usdPrice: number;
  extraWeeks: number;
  onlyForPlanId?: string;
  note?: LocalizedText;
}

export type MaybeLocalized = string | LocalizedText;

export interface ProjectVisualSlot {
  type: 'logo3d' | 'architecture';
  logoVariant?: 'nuvio' | 'inovamind' | 'petroleiro' | 'alergia';
  alt: string;
  title?: MaybeLocalized;
  subtitle?: MaybeLocalized;
  rows?: { label: MaybeLocalized; value: MaybeLocalized }[];
}

export interface ProjectItem {
  number: string;
  category: LocalizedText;
  name: string;
  summary: LocalizedText;
  year: string;
  liveUrl?: string;
  deliverables: LocalizedText[];
  visuals: ProjectVisualSlot[];
}

export const SOCIAL_LINKS = {
  github: 'https://github.com/osousadev',
  linkedin: 'https://www.linkedin.com/in/osousadev/',
  instagram: 'https://www.instagram.com/offcadu/',
};

export const ABOUT_CONTENT = {
  heading: {
    pt: 'Sobre mim',
    en: 'About me',
  },
  lead: {
    pt: 'Sou Desenvolvedor de Software graduado em Análise e Desenvolvimento de Sistemas, focado em construir aplicações web modernas, escaláveis e centradas no usuário.',
    en: "I'm a Software Developer with a degree in Systems Analysis and Development, focused on building modern, scalable, and user-centered web applications.",
  },
  paragraphs: [
    {
      pt: 'Tenho experiência com tecnologias como Java, Spring Boot, TypeScript e Angular, atuando tanto no front-end quanto no back-end, e expandindo continuamente meus conhecimentos em arquitetura de software, bancos de dados, cloud computing e boas práticas.',
      en: "I have experience working with technologies such as Java, Spring Boot, TypeScript, and Angular, with an interest in both front-end and back-end development. I'm continuously expanding my knowledge in software architecture, databases, cloud computing, and development best practices.",
    },
    {
      pt: 'Sou movido por aprendizado contínuo e pelo desafio de transformar problemas complexos em soluções tecnológicas eficientes, entregando valor real em cada projeto.',
      en: "I'm driven by continuous learning and the challenge of turning complex problems into efficient technological solutions. My goal is to grow as a software engineer while contributing to meaningful projects and delivering real value through technology.",
    },
  ],
  stack: ['Java 21', 'Spring Boot', 'TypeScript', 'Angular', 'React', 'SQL & Cloud'],
};

export const SOLUTIONS_LIST: SolutionPlan[] = [
  {
    id: 'plan-01',
    number: '01',
    category: 'web',
    title: {
      pt: 'Landing Pages de Alta Conversão',
      en: 'High-Converting Landing Pages',
    },
    description: {
      pt: 'Páginas rápidas em React e TypeScript para lançamentos, captação de leads, serviços locais ou campanhas pagas, com SEO técnico, rastreamento e botão direto para WhatsApp.',
      en: 'Fast React & TypeScript pages built for launches, lead capture, local services, and paid campaigns with technical SEO, analytics tracking, and direct WhatsApp routing.',
    },
    usdPrice: 260,
    weeks: 1,
    maintenanceLabel: {
      pt: 'Suporte opcional',
      en: 'Optional support',
    },
    maintenanceUsd: 29,
  },
  {
    id: 'plan-02',
    number: '02',
    category: 'web',
    title: {
      pt: 'Site Corporativo & Institucional',
      en: 'Corporate & Institutional Website',
    },
    description: {
      pt: 'Presença profissional multipágina para empresas, escritórios e consultorias com arquitetura responsiva, formulários protegidos, SEO local e painel simples de edição.',
      en: 'Multi-page digital presence for companies, offices, and consultancies featuring responsive layout, shielded contact flows, local SEO, and easy content updates.',
    },
    usdPrice: 420,
    weeks: 2,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 45,
  },
  {
    id: 'plan-03',
    number: '03',
    category: 'web',
    title: {
      pt: 'Site de Vendas para Loja de Carros',
      en: 'Car Dealership & Auto Sales Portal',
    },
    description: {
      pt: 'Catálogo automotivo com busca avançada por marca, ano, km e faixa de preço, galeria de fotos, ficha técnica completa, simulador de parcelas e envio direto de proposta no WhatsApp.',
      en: 'Automotive inventory showcase with multi-filter search by make, year, mileage, and price, full spec sheets, financing estimator, and direct WhatsApp buyer leads.',
    },
    usdPrice: 590,
    weeks: 3,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 55,
  },
  {
    id: 'plan-04',
    number: '04',
    category: 'web',
    title: {
      pt: 'Loja Online (Moda, Roupas & Varejo)',
      en: 'Online Store (Fashion, Apparel & Retail)',
    },
    description: {
      pt: 'E-commerce completo para roupas, acessórios e varejo com grade de tamanhos e cores, controle de estoque, cupons, cálculo de frete e checkout via Pix, cartão ou Bancard.',
      en: 'Full e-commerce for clothing, accessories, and retail with size/color matrix variants, inventory tracking, promo codes, shipping rules, and Pix, card, or Bancard checkout.',
    },
    usdPrice: 790,
    weeks: 4,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 85,
  },
  {
    id: 'plan-05',
    number: '05',
    category: 'systems',
    title: {
      pt: 'Sistema de Orçamentos & Propostas',
      en: 'Quoting & Commercial Proposal System',
    },
    description: {
      pt: 'Aplicação focada em montagem rápida de orçamentos, composição de custos, tabelas de desconto, histórico de revisões, aprovação online do cliente e geração de PDF timbrado.',
      en: 'Dedicated quoting software with cost breakdown, discount rules, versioned proposal history, online client sign-off, and branded PDF document exports.',
    },
    usdPrice: 680,
    weeks: 3,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 60,
  },
  {
    id: 'plan-06',
    number: '06',
    category: 'systems',
    title: {
      pt: 'Sistema de Ponto Eletrônico (Apenas Ponto)',
      en: 'Time & Attendance Tracker (Standalone)',
    },
    description: {
      pt: 'Módulo exclusivo para registro e apuração de ponto: marcação web/mobile com validação de horário e IP/localização, banco de horas, justificativas e espelho mensal exportável.',
      en: 'Standalone time-clock module built for accurate attendance logs: timestamped check-in/out with IP/geo rules, overtime bank, absence notes, and payroll-ready exports.',
    },
    usdPrice: 520,
    weeks: 2,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 49,
  },
  {
    id: 'plan-07',
    number: '07',
    category: 'systems',
    title: {
      pt: 'Sistema de Controle de Escalas (Apenas Escala)',
      en: 'Shift & Roster Scheduler (Standalone)',
    },
    description: {
      pt: 'Ferramenta dedicada somente à gestão de escalas (5x2, 6x1, 12x36 e plantões), com bloqueio de conflitos, trocas de turno, feriados, cobertura por setor e visão semanal da equipe.',
      en: 'Focused shift-scheduling tool (5x2, 6x1, 12x36, on-call rotations) featuring conflict prevention, shift swap approvals, holiday calendars, and team coverage views.',
    },
    usdPrice: 540,
    weeks: 2,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 49,
  },
  {
    id: 'plan-08',
    number: '08',
    category: 'systems',
    title: {
      pt: 'CRM WhatsApp & Atendimento (Marca Própria)',
      en: 'White-Label WhatsApp CRM & Inbox',
    },
    description: {
      pt: 'Painel de atendimento com identidade visual e domínio próprios, funil Kanban de oportunidades, ficha completa de contatos, catálogo de itens e respostas rápidas sem taxa por usuário.',
      en: 'Custom-branded support and sales workspace with your own domain, Kanban deal pipeline, contact profiles, item catalog, and quick replies without per-seat fees.',
    },
    usdPrice: 450,
    weeks: 2,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 55,
  },
  {
    id: 'plan-09',
    number: '09',
    category: 'enterprise',
    title: {
      pt: 'Sistema Tributário & Adequação Fiscal (IBS/CBS · SIFEN)',
      en: 'Tax Engine & Fiscal Compliance (IBS/CBS · SIFEN)',
    },
    description: {
      pt: 'Motor de cálculo tributário e integração fiscal eletrônica (Reforma Tributária IBS/CBS, NF-e ou DNIT/SIFEN) com precisão decimal, regras por NCM/CFOP, XMLs e trilha de auditoria.',
      en: 'Fiscal calculation engine and e-invoicing integration (Tax Reform IBS/CBS, NF-e, or DNIT/SIFEN) with exact decimal precision, tax rule matrices, XML handling, and audit trails.',
    },
    usdPrice: 1490,
    weeks: 4,
    maintenanceLabel: {
      pt: 'Suporte fiscal opcional',
      en: 'Optional tax support',
    },
    maintenanceUsd: 95,
  },
  {
    id: 'plan-10',
    number: '10',
    category: 'enterprise',
    title: {
      pt: 'ERP Próprio Modular (Estoque, Financeiro & Vendas)',
      en: 'Custom Modular ERP (Inventory, Finance & Sales)',
    },
    description: {
      pt: 'Sistema de gestão próprio construído em Java/Spring Boot e React/Angular: compras, estoque multidepósito, contas a pagar/receber, fluxo de caixa, faturamento e perfis de acesso.',
      en: 'Tailored internal ERP engineered with Java/Spring Boot and React/Angular covering purchasing, multi-warehouse stock, AP/AR ledger, cash flow, billing, and role permissions.',
    },
    usdPrice: 2150,
    weeks: 6,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 135,
  },
  {
    id: 'plan-11',
    number: '11',
    category: 'enterprise',
    title: {
      pt: 'Plataforma Web & API Corporativa Sob Medida',
      en: 'Custom Web Platform & Enterprise API',
    },
    description: {
      pt: 'Portais de RH, sistemas internos de operação e APIs REST em arquitetura limpa com banco relacional, backups automáticos, relatórios gerenciais e integração com serviços terceiros.',
      en: 'HR portals, operational dashboards, and clean-architecture REST APIs backed by relational SQL databases, automated backups, reporting, and third-party integrations.',
    },
    usdPrice: 2690,
    weeks: 8,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 165,
  },
  {
    id: 'plan-12',
    number: '12',
    category: 'enterprise',
    title: {
      pt: 'Aplicativo Móvel iOS & Android',
      en: 'iOS & Android Mobile App',
    },
    description: {
      pt: 'Aplicativo publicado na App Store e Google Play para operação em campo, pedidos ou clientes, com autenticação segura, notificações push e sincronização com API própria.',
      en: 'Cross-platform app published to App Store and Google Play for field ops, orders, or customer self-service with secure auth, push notifications, and custom API sync.',
    },
    usdPrice: 2400,
    weeks: 7,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 140,
  },
];

export const SCOPE_ADDONS: ScopeAddonModule[] = [
  {
    id: 'nfe-sifen',
    title: {
      pt: 'Módulo Fiscal & Regras Tributárias (NF-e / IBS-CBS / SIFEN)',
      en: 'Fiscal & Tax Rules Module (NF-e / IBS-CBS / SIFEN)',
    },
    usdPrice: 490,
    extraWeeks: 1,
  },
  {
    id: 'payment-gateway',
    title: {
      pt: 'Checkout Pix, Cartão & Bancard',
      en: 'Pix, Card & Bancard Checkout',
    },
    usdPrice: 290,
    extraWeeks: 1,
  },
  {
    id: 'erp-sync',
    title: {
      pt: 'Integração com ERP, Estoque & Webhooks',
      en: 'ERP, Inventory & Webhook Sync',
    },
    usdPrice: 450,
    extraWeeks: 1,
  },
  {
    id: 'whatsapp-crm-routing',
    title: {
      pt: 'Roteamento de Leads & Alertas no WhatsApp',
      en: 'WhatsApp Lead Routing & Alerts',
    },
    usdPrice: 240,
    extraWeeks: 1,
  },
  {
    id: 'bilingual-pt-es',
    title: {
      pt: 'Suporte Multi-idiomas (PT / EN / ES)',
      en: 'Multi-Language Support (PT / EN / ES)',
    },
    usdPrice: 220,
    extraWeeks: 1,
  },
  {
    id: 'pdf-audit-reports',
    title: {
      pt: 'Relatórios Gerenciais em PDF/Excel & Auditoria',
      en: 'PDF/Excel Reports & Audit Trail',
    },
    usdPrice: 260,
    extraWeeks: 1,
  },
  {
    id: 'seo-google-shopping',
    title: {
      pt: 'Pacote SEO Técnico, Performance & Analytics',
      en: 'Technical SEO, Performance & Analytics Pack',
    },
    usdPrice: 180,
    extraWeeks: 0,
  },
];

export const PORTFOLIO_PARTNERSHIP = {
  title: {
    pt: 'Projetos Sob Demanda, Network & Parcerias Técnicas',
    en: 'Custom Engineering, Networking & Technical Partnerships',
  },
  description: {
    pt: 'Os valores acima servem como referência transparente de mercado baseada em projetos reais. Aberto a parcerias técnicas, freelas full-stack (Java, Spring Boot, TypeScript, Angular e React) e consultoria em sistemas fiscais ou corporativos.',
    en: 'The ranges above serve as a transparent market reference based on real delivered software. Open to technical partnerships, full-stack contracts (Java, Spring Boot, TypeScript, Angular, React), and fiscal or enterprise architecture consulting.',
  },
  cta: {
    pt: 'Conversar sobre Projeto',
    en: 'Discuss a Project',
  },
};

export const PROJECTS_LIST: ProjectItem[] = [
  {
    number: '01',
    category: { pt: 'Produto & Cliente', en: 'Product & Client' },
    name: 'Nuvio Digital Group',
    summary: {
      pt: 'Plataforma digital da NUVIO Digital Experiences voltada a sites corporativos, loja transfronteiriça com adequação fiscal DNIT/SIFEN 2027, gateway Pix/Bancard e ecossistema CRM WhatsApp.',
      en: 'Digital platform for NUVIO Digital Experiences delivering corporate websites, DNIT/SIFEN 2027 cross-border compliance stores, Pix/Bancard checkouts, and WhatsApp CRM ecosystems.',
    },
    year: '2026',
    liveUrl: 'https://nuviodigitalgroup.com/',
    deliverables: [
      { pt: 'Soluções Corporativas & SIFEN', en: 'Corporate & SIFEN Solutions' },
      { pt: 'Calculadora & Planos', en: 'Scope Calculator & Plans' },
      { pt: 'Web & Arquitetura Cloud', en: 'Web & Cloud Architecture' },
    ],
    visuals: [
      {
        type: 'logo3d',
        logoVariant: 'nuvio',
        alt: 'Nuvio Digital Group interactive 3D cloud logo',
      },
      {
        type: 'architecture',
        alt: 'Nuvio Digital Group system architecture overview',
        title: 'NUVIO CORE STACK',
        subtitle: {
          pt: 'Plataforma web transfronteiriça & omnichannel',
          en: 'Cross-border web & omnichannel platform',
        },
        rows: [
          { label: 'Frontend', value: 'React · TypeScript · Tailwind' },
          { label: { pt: 'Fiscal', en: 'Compliance' }, value: 'DNIT / SIFEN 2027 + NF-e' },
          { label: { pt: 'Pagamentos', en: 'Payments' }, value: 'Pix · Bancard · Multi-Currency' },
          { label: { pt: 'Domínio', en: 'Domain' }, value: 'nuviodigitalgroup.com' },
        ],
      },
    ],
  },
  {
    number: '02',
    category: { pt: 'Plataforma Web', en: 'Web Platform' },
    name: 'InovaMind',
    summary: {
      pt: 'Plataforma web da InovaMind Consultoria / RH desenvolvida para apresentar soluções de recrutamento, estruturação de RH (Kit RH Start, InovaPass) e formação de lideranças pelo Método LDR.',
      en: 'Web platform for InovaMind Consultoria / RH designed to showcase structured recruitment, HR foundations (Kit RH Start, InovaPass), and leadership development through the LDR Method.',
    },
    year: '2026',
    liveUrl: 'https://inovamind.pages.dev/',
    deliverables: [
      { pt: 'Engenharia Front-End', en: 'Front-End Engineering' },
      { pt: 'Canvas & Animação Web', en: 'Interactive Web Canvas' },
      { pt: 'Design System', en: 'Design System' },
    ],
    visuals: [
      {
        type: 'logo3d',
        logoVariant: 'inovamind',
        alt: 'InovaMind interactive 3D neural network brain logo',
      },
      {
        type: 'architecture',
        alt: 'InovaMind platform capabilities breakdown',
        title: 'INOVAMIND ARCHITECTURE',
        subtitle: {
          pt: 'Aplicação web para consultoria de RH',
          en: 'High-conversion HR consultancy web app',
        },
        rows: [
          { label: 'Frontend', value: 'TypeScript · Responsive UI' },
          { label: { pt: 'Produtos', en: 'Products' }, value: 'Kit RH Start · InovaPass · LDR' },
          { label: 'Delivery', value: 'Cloudflare Pages Edge CDN' },
          { label: 'Live URL', value: 'inovamind.pages.dev' },
        ],
      },
    ],
  },
  {
    number: '03',
    category: { pt: 'Sistema Corporativo', en: 'Enterprise System' },
    name: 'Sistema Petroleiro · Orçamentos & Fiscal',
    summary: {
      pt: 'Atualização completa do sistema corporativo de orçamentos do setor petroleiro com migração de Java 11 para Java 21 LTS + Spring, adequação integral às regras da Reforma Tributária (IBS/CBS) e caderno de validação técnica documentada ponta a ponta.',
      en: 'End-to-end modernization of an enterprise oil & gas quoting platform upgrading from Java 11 to Java 21 LTS + Spring, full Brazil Tax Reform (IBS/CBS) calculation compliance, and documented technical QA validation.',
    },
    year: '2026',
    deliverables: [
      { pt: 'Upgrade Java 11 → 21 & Spring', en: 'Java 11 → 21 & Spring Upgrade' },
      { pt: 'Reforma Tributária (IBS/CBS)', en: 'Tax Reform (IBS/CBS)' },
      { pt: 'Validação Técnica Documentada', en: 'Documented Technical QA' },
    ],
    visuals: [
      {
        type: 'logo3d',
        logoVariant: 'petroleiro',
        alt: 'Interactive 3D emerald green and golden yellow petroleum barrel',
      },
      {
        type: 'architecture',
        alt: 'Java 11 to Java 21 Spring upgrade, tax reform engine, and documented QA validation',
        title: {
          pt: 'JAVA 21 · FISCAL · QA DOCUMENTADA',
          en: 'JAVA 21 · TAX ENGINE · DOCUMENTED QA',
        },
        subtitle: {
          pt: 'Upgrade de plataforma, Reforma Tributária e validação',
          en: 'Runtime upgrade, IBS/CBS compliance & traced QA',
        },
        rows: [
          {
            label: { pt: 'Upgrade Core', en: 'Core Upgrade' },
            value: 'Java 11 → Java 21 LTS · Spring Boot',
          },
          {
            label: { pt: 'Reforma Tributária', en: 'Tax Reform' },
            value: 'IBS / CBS · BigDecimal Precision',
          },
          {
            label: { pt: 'Validação Técnica', en: 'Technical QA' },
            value: {
              pt: 'Paridade Pré vs. Pós & Dossiê Documentado',
              en: 'Pre vs. Post Parity & Signed QA Dossier',
            },
          },
          {
            label: 'Frontend & Audit',
            value: 'Angular · TypeScript · Immutable Logs',
          },
        ],
      },
      {
        type: 'architecture',
        alt: 'Documented technical validation, parity checks and audit trail governance',
        title: {
          pt: 'CADERNO DE VALIDAÇÃO TÉCNICA',
          en: 'DOCUMENTED VALIDATION DOSSIER',
        },
        subtitle: {
          pt: 'Homologação rastreável, paridade de cálculo e auditoria',
          en: 'Traceable QA evidence, calculation parity & governance',
        },
        rows: [
          {
            label: { pt: 'Paridade', en: 'Parity Check' },
            value: {
              pt: 'Comparativo Orçamentos Pré vs. Pós-Migração',
              en: 'Pre vs. Post Migration Quote Parity',
            },
          },
          {
            label: { pt: 'Testes & QA', en: 'QA Suite' },
            value: {
              pt: 'Regressão Automatizada & Testes Integrados',
              en: 'Automated Regression & Integration Tests',
            },
          },
          {
            label: { pt: 'Documentação', en: 'Documentation' },
            value: {
              pt: 'Caderno Técnico & Evidências de Homologação',
              en: 'Technical Validation Dossier & Sign-Off',
            },
          },
          {
            label: { pt: 'Auditoria', en: 'Audit Trail' },
            value: {
              pt: 'Histórico Imutável & Logs de Revisão',
              en: 'Immutable Budget Revisions & Logs',
            },
          },
        ],
      },
    ],
  },
  {
    number: '04',
    category: { pt: 'Plataforma Web & IA', en: 'Web & AI Platform' },
    name: 'alerg.ia',
    summary: {
      pt: 'Aplicação web responsiva (e PWA instalável no navegador) para segurança alimentar de pessoas com alergias e intolerâncias, com consulta de cardápios, alerta de contaminação cruzada conforme ANVISA RDC 727/2022, Cartão Garçom Digital, busca fuzzy por geolocalização, plano alerg.ia Pro via Mercado Pago (PIX e Cartão), painel Merchant/Admin com extração de alérgenos em PDF por IA, PostgreSQL (Cloud SQL + Drizzle ORM), Google OAuth e conformidade LGPD.',
      en: 'Responsive web platform and installable browser PWA built for allergen food safety, menu lookup, and cross-contamination alerts aligned with ANVISA RDC 727/2022. Features personalized Digital Chef Card, typo-tolerant fuzzy geolocation search, alerg.ia Pro subscriptions via Mercado Pago (PIX & Card), Merchant/Admin portal with AI PDF menu allergen extraction, PostgreSQL (Cloud SQL + Drizzle ORM), Google OAuth, and full LGPD legal compliance.',
    },
    year: '2026',
    deliverables: [
      { pt: 'Plataforma Web & PWA', en: 'Web Platform & PWA' },
      { pt: 'IA Extração PDF · ANVISA RDC 727', en: 'AI PDF Scan · ANVISA RDC 727' },
      { pt: 'PostgreSQL · Mercado Pago & LGPD', en: 'PostgreSQL · Mercado Pago & LGPD' },
    ],
    visuals: [
      {
        type: 'logo3d',
        logoVariant: 'alergia',
        alt: 'Interactive 3D brand emblem for alerg.ia featuring the geometric a, leaf, and emerald dot',
      },
      {
        type: 'architecture',
        alt: 'alerg.ia core platform architecture, AI PDF extraction, and Pro checkout',
        title: {
          pt: 'ARQUITETURA & COMPLIANCE ANVISA',
          en: 'ARCHITECTURE & ANVISA COMPLIANCE',
        },
        subtitle: {
          pt: 'Plataforma Web + PWA, extração PDF por IA e Cloud SQL',
          en: 'Web Platform + PWA, AI PDF scanning & Cloud SQL',
        },
        rows: [
          {
            label: { pt: 'Plataforma', en: 'Platform' },
            value: {
              pt: 'Aplicação Web Responsiva & PWA',
              en: 'Responsive Web App & PWA',
            },
          },
          {
            label: { pt: 'IA & Norma', en: 'AI & Regulation' },
            value: {
              pt: 'Extração PDF por IA · ANVISA RDC 727/2022',
              en: 'AI PDF Allergen Scan · ANVISA RDC 727/2022',
            },
          },
          {
            label: 'Backend & Auth',
            value: 'PostgreSQL (Cloud SQL + Drizzle) · Google OAuth',
          },
          {
            label: { pt: 'Assinatura Pro', en: 'Pro Checkout' },
            value: 'Mercado Pago · PIX (QR/Copia e Cola) & Cartão',
          },
        ],
      },
      {
        type: 'architecture',
        alt: 'alerg.ia user features, Digital Chef Card, geolocation search, and Merchant panel',
        title: {
          pt: 'EXPERIÊNCIA, PRO & GESTÃO MERCHANT',
          en: 'USER FLOWS, PRO & MERCHANT ADMIN',
        },
        subtitle: {
          pt: 'Perfil clínico, busca fuzzy geo e painel de restaurantes',
          en: 'Allergen profile, geo fuzzy search & restaurant portal',
        },
        rows: [
          {
            label: { pt: 'Perfil & Alerta', en: 'Profile & Alerts' },
            value: {
              pt: 'Seguro / Traços / Risco + Cartão Garçom Digital',
              en: 'Safe / Traces / Risk + Digital Chef Card',
            },
          },
          {
            label: { pt: 'Busca & Geo', en: 'Search & Geo' },
            value: {
              pt: 'Busca Fuzzy Tolerante a Erros · Proximidade GPS',
              en: 'Typo-Tolerant Fuzzy Search · GPS Proximity',
            },
          },
          {
            label: 'Merchant / Admin',
            value: {
              pt: 'Validação CNPJ · Alertas de Cardápio Atualizado',
              en: 'CNPJ Verification · Live Menu Update Alerts',
            },
          },
          {
            label: { pt: 'Segurança Legal', en: 'Legal & LGPD' },
            value: {
              pt: 'Termos de Uso · Isenção Médica ANVISA · LGPD',
              en: 'Terms of Use · ANVISA Medical Disclaimer · LGPD',
            },
          },
        ],
      },
    ],
  },
];
