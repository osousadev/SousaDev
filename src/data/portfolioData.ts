export type Locale = 'pt' | 'en';

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface SolutionPlan {
  id: string;
  number: string;
  featured?: boolean;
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

export interface ProjectVisualSlot {
  type: 'logo3d' | 'architecture';
  logoVariant?: 'nuvio' | 'inovamind';
  alt: string;
  title?: string;
  subtitle?: string;
  rows?: { label: string; value: string }[];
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
  stack: ['Java', 'Spring Boot', 'TypeScript', 'Angular', 'React', 'SQL & Cloud'],
};

export const SOLUTIONS_LIST: SolutionPlan[] = [
  {
    id: 'plan-01',
    number: '01',
    title: {
      pt: 'Site Corporativo & Institucional',
      en: 'Corporate & Institutional Website',
    },
    description: {
      pt: 'Site multipágina em React, formulário integrado ao WhatsApp comercial, SEO técnico local, SSL e painel de atualização de conteúdo.',
      en: 'Multi-page React website with commercial WhatsApp form integration, local technical SEO, SSL certificate, and content management panel.',
    },
    usdPrice: 2690,
    weeks: 3,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 150,
  },
  {
    id: 'plan-02',
    number: '02',
    featured: true,
    title: {
      pt: 'Combo Adequação DNIT/SIFEN + Loja Transfronteriza',
      en: 'DNIT/SIFEN Compliance Combo + Cross-Border Store',
    },
    description: {
      pt: 'Solução completa para importadoras e comércios do Paraguai venderem para o Brasil dentro das normas DNIT/SIFEN 2027. Já inclui no pacote: Loja Virtual bilíngue (PT/ES), Gateway Pix + Bancard + Cartões e módulo fiscal NF-e / SIFEN, além de painel de estoque e roteamento de pedidos via WhatsApp.',
      en: 'Complete solution for Paraguayan importers and retailers selling to Brazil under DNIT/SIFEN 2027 standards. Includes bilingual online store (PT/ES), Pix + Bancard + Card gateway, NF-e / SIFEN tax module, inventory dashboard, and WhatsApp order routing.',
    },
    usdPrice: 8900,
    weeks: 4,
    maintenanceLabel: {
      pt: 'Manutenção e suporte fiscal',
      en: 'Maintenance & tax support',
    },
    maintenanceUsd: 490,
  },
  {
    id: 'plan-03',
    number: '03',
    title: {
      pt: 'E-commerce com Pix, Cartão & Bancard',
      en: 'E-commerce with Pix, Card & Bancard',
    },
    description: {
      pt: 'Loja online completa para varejo e atacado com variações de catálogo, listas B2B/B2C, checkout local (Pix, cartões, Bancard/Pagopar), cupons e notificações automáticas por WhatsApp e e-mail.',
      en: 'Complete retail and wholesale online store featuring catalog variants, B2B/B2C price lists, local checkout (Pix, cards, Bancard/Pagopar), coupons, and automated WhatsApp & email alerts.',
    },
    usdPrice: 5490,
    weeks: 5,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 490,
  },
  {
    id: 'plan-04',
    number: '04',
    title: {
      pt: 'CRM WhatsApp · Identidade NUVIO',
      en: 'WhatsApp CRM · NUVIO Edition',
    },
    description: {
      pt: 'CRM completo sob interface padrão NUVIO sem taxa por usuário: inbox unificado de WhatsApp (API oficial Meta ou QR), funil Kanban, ficha 360°, catálogo, agenda Google, IA (BYOK), financeiro gerencial, propostas PDF e rastreamento UTM.',
      en: 'Full CRM on the standard NUVIO interface with zero per-user fees: unified WhatsApp inbox (official Meta API or QR), Kanban funnel, 360° profile, catalog, Google Calendar sync, AI (BYOK), financial ledger, PDF proposals, and UTM tracking.',
    },
    usdPrice: 1590,
    weeks: 1,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 329,
  },
  {
    id: 'plan-05',
    number: '05',
    title: {
      pt: 'CRM WhatsApp · Identidade do Cliente (Marca Própria)',
      en: 'WhatsApp CRM · White-Label Client Brand',
    },
    description: {
      pt: 'Mesmo conjunto completo de recursos do CRM WhatsApp, porém 100% personalizado com logotipo, paleta de cores, domínio próprio e propostas/contratos PDF com o timbre da empresa cliente em nuvem dedicada.',
      en: 'The complete WhatsApp CRM feature set, 100% customized with your logo, color palette, custom domain, and branded PDF proposals/contracts hosted on dedicated cloud infrastructure.',
    },
    usdPrice: 2950,
    weeks: 3,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 389,
  },
  {
    id: 'plan-06',
    number: '06',
    title: {
      pt: 'Plataforma Web & Sistema Sob Medida',
      en: 'Custom Web Platform & Enterprise System',
    },
    description: {
      pt: 'Portais de clientes, sistemas de agendamento e automações internas com controle de permissões e auditoria, banco relacional com backups diários, relatórios exportáveis e integrações via API.',
      en: 'Client portals, scheduling platforms, and internal automations with role-based permissions and audit trails, relational database with daily backups, exportable reports, and API integrations.',
    },
    usdPrice: 19500,
    weeks: 10,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 1190,
  },
  {
    id: 'plan-07',
    number: '07',
    title: {
      pt: 'Aplicativo Móvel iOS & Android (Sob consulta)',
      en: 'iOS & Android Mobile App (On Request)',
    },
    description: {
      pt: 'Aplicativo híbrido publicado na App Store e Google Play com autenticação segura, notificações push e operação offline parcial.',
      en: 'Hybrid mobile application published on the App Store and Google Play with secure authentication, push notifications, and partial offline operation.',
    },
    usdPrice: 16500,
    weeks: 8,
    maintenanceLabel: {
      pt: 'Manutenção opcional',
      en: 'Optional maintenance',
    },
    maintenanceUsd: 890,
  },
];

export const SCOPE_ADDONS: ScopeAddonModule[] = [
  {
    id: 'nfe-sifen',
    title: {
      pt: 'Integração Nota Fiscal Eletrônica (NF-e / SIFEN)',
      en: 'Electronic Invoicing Integration (NF-e / SIFEN)',
    },
    usdPrice: 2990,
    extraWeeks: 1,
  },
  {
    id: 'payment-gateway',
    title: {
      pt: 'Gateway de Pagamento (Pix, Bancard & Cartão)',
      en: 'Payment Gateway (Pix, Bancard & Card)',
    },
    usdPrice: 2490,
    extraWeeks: 1,
  },
  {
    id: 'bilingual-pt-es',
    title: {
      pt: 'Estrutura Bilíngue (Português & Espanhol)',
      en: 'Bilingual Architecture (Portuguese & Spanish)',
    },
    usdPrice: 1590,
    extraWeeks: 1,
  },
  {
    id: 'erp-sync',
    title: {
      pt: 'Sincronização Bidirecional com ERP & Estoque',
      en: 'Bidirectional ERP & Inventory Sync',
    },
    usdPrice: 3790,
    extraWeeks: 2,
  },
  {
    id: 'whatsapp-crm-routing',
    title: {
      pt: 'Roteamento WhatsApp Business & CRM',
      en: 'WhatsApp Business Routing & CRM',
    },
    usdPrice: 1590,
    extraWeeks: 1,
  },
  {
    id: 'crm-white-label-combo2',
    title: {
      pt: 'CRM WhatsApp Marca Própria',
      en: 'White-Label WhatsApp CRM',
    },
    note: {
      pt: 'Adicional exclusivo do Combo #02',
      en: 'Exclusive add-on for Combo #02',
    },
    usdPrice: 2950,
    extraWeeks: 1,
    onlyForPlanId: 'plan-02',
  },
  {
    id: 'seo-google-shopping',
    title: {
      pt: 'Pacote SEO Local & Google Shopping',
      en: 'Local SEO & Google Shopping Pack',
    },
    usdPrice: 1290,
    extraWeeks: 0,
  },
];

export const ACCOUNTING_PARTNERSHIP = {
  title: {
    pt: 'Parcerias Contábeis (SIFEN 2027)',
    en: 'Accounting Partnerships (SIFEN 2027)',
  },
  description: {
    pt: 'Programa B2B para escritórios de contabilidade no Paraguai (Grupos 18 a 24 da DNIT), entregando a plataforma implantada e arquivos XML certificados com 15% a 20% de comissão por indicação fechada.',
    en: 'B2B partner program for accounting firms in Paraguay (DNIT Groups 18 to 24), delivering the deployed platform and certified XML files with 15% to 20% commission per closed referral.',
  },
  cta: {
    pt: 'Falar sobre Parceria',
    en: 'Discuss Partnership',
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
        subtitle: 'Cross-border web & omnichannel platform',
        rows: [
          { label: 'Frontend', value: 'React · TypeScript · Tailwind' },
          { label: 'Compliance', value: 'DNIT / SIFEN 2027 + NF-e' },
          { label: 'Payments', value: 'Pix · Bancard · Multi-Currency' },
          { label: 'Domain', value: 'nuviodigitalgroup.com' },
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
        subtitle: 'High-conversion HR consultancy web app',
        rows: [
          { label: 'Frontend', value: 'TypeScript · Responsive UI' },
          { label: 'Products', value: 'Kit RH Start · InovaPass · LDR' },
          { label: 'Delivery', value: 'Cloudflare Pages Edge CDN' },
          { label: 'Live URL', value: 'inovamind.pages.dev' },
        ],
      },
    ],
  },
  {
    number: '03',
    category: { pt: 'Sistema Corporativo', en: 'Enterprise System' },
    name: 'Sistema Petroleiro · Reforma Tributária',
    summary: {
      pt: 'Adequação completa de sistema corporativo de orçamentos do setor petroleiro às novas regras da Reforma Tributária, garantindo precisão fiscal no cálculo de alíquotas, cenários e trilhas de auditoria.',
      en: 'Full adaptation of an enterprise oil & gas budgeting system to Brazil Tax Reform rules, ensuring fiscal precision across multi-tier tax calculations, scenario modeling, and audit logs.',
    },
    year: '2026',
    deliverables: [
      { pt: 'Java & Spring Boot', en: 'Java & Spring Boot' },
      { pt: 'Motor de Cálculo Fiscal', en: 'Fiscal Calculation Engine' },
      { pt: 'Auditoria & Relatórios', en: 'Audit & Reporting' },
    ],
    visuals: [
      {
        type: 'architecture',
        alt: 'Fiscal engine pipeline for oil and gas budgeting',
        title: 'TAX REFORM ENGINE',
        subtitle: 'Dual-regime validation & calculation',
        rows: [
          { label: 'Backend Core', value: 'Java · Spring Boot REST' },
          { label: 'Precision', value: 'BigDecimal Tax Matrix' },
          { label: 'Compliance', value: 'IBS / CBS Transition Rules' },
        ],
      },
      {
        type: 'architecture',
        alt: 'Auditability and role-based governance metrics',
        title: 'ENTERPRISE GOVERNANCE',
        subtitle: 'Traceable budgeting & exports',
        rows: [
          { label: 'Persistence', value: 'Relational SQL + Backups' },
          { label: 'Audit Trail', value: 'Immutable Budget Revisions' },
          { label: 'Frontend', value: 'Angular · TypeScript' },
        ],
      },
    ],
  },
];
