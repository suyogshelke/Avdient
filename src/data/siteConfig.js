// Centralized company configuration for AVDIENT.
// Update founder profiles, contact email, social links, or case studies here.

export const companyInfo = {
  name: 'AVDIENT',
  tagline: 'Building beyond possibilities.',
  subtitle:
    'We engineer resilient software systems, intelligent AI platforms, and category-defining SaaS products for ambitious teams worldwide.',
  email: 'avdientbusiness@gmail.com',
  responseSla: 'Within 24 business hours',
  headquarters: 'Global Remote · India & Distributed Edge',
  foundedYear: 2026,
  socials: [
    {
      label: 'GitHub',
      handle: '@suyogshelke',
      href: 'https://github.com/suyogshelke/Avdient',
    },
    {
      label: 'LinkedIn',
      handle: 'AVDIENT',
      href: 'https://linkedin.com',
    },
    {
      label: 'X / Twitter',
      handle: '@Avdient',
      href: 'https://x.com/Avdient',
    },
    {
      label: 'Instagram',
      handle: '@avdient.tech',
      href: 'https://www.instagram.com/avdient.tech?dmpr=MWZqMDVoaTk2b2RjZQ==',
    },
  ],
};

export const heroMetrics = [
  { label: 'Core Engineering Pillars', value: '6+' },
  { label: 'Edge Deployment Latency', value: '<50ms' },
  { label: 'Architecture Standard', value: '99.95%' },
  { label: 'Flagship Platforms', value: 'CiviGo · SubTrack' },
];

export const servicesData = [
  {
    id: 'web-development',
    title: 'Web Development',
    shortDesc:
      'High-craft web platforms built with React, modern edge rendering, and sub-second Core Web Vitals.',
    description:
      'We architect fast, accessible web applications and enterprise marketing portals designed for effortless conversion, crisp motion, and global edge delivery.',
    icon: 'Globe',
    category: 'Product Engineering',
    deliverables: [
      'React & Vite / Next-gen Edge SPAs',
      'Design Systems & Glassmorphic UI',
      'WebGL & 3D Interactive Experiences',
      'SEO & Core Web Vitals Optimization',
    ],
    stack: ['React', 'Vite', 'Tailwind CSS', 'Motion', 'Three.js'],
  },
  {
    id: 'custom-software',
    title: 'Custom Software',
    shortDesc:
      'Bespoke internal platforms, distributed APIs, and mission-critical systems tailored to your domain.',
    description:
      'When off-the-shelf software limits growth, we engineer clean, maintainable systems around your exact operational workflows and security posture.',
    icon: 'Cpu',
    category: 'Systems & Cloud',
    deliverables: [
      'Domain-Driven Backend APIs',
      'Cloudflare Workers & Edge Compute',
      'Role-Based Client Portals',
      'Legacy Modernization & Migration',
    ],
    stack: ['TypeScript', 'Cloudflare Workers', 'D1 SQLite', 'REST / GraphQL'],
  },
  {
    id: 'mobile-applications',
    title: 'Mobile Applications',
    shortDesc:
      'Fluid iOS and Android experiences engineered with native responsiveness and offline-first sync.',
    description:
      'From consumer mobility tools to enterprise field apps, we ship cross-platform and native mobile applications backed by real-time cloud synchronization.',
    icon: 'Smartphone',
    category: 'Product Engineering',
    deliverables: [
      'Cross-Platform iOS & Android Apps',
      'Offline-First Telemetry & Sync',
      'Biometric Auth & Push Pipelines',
      'App Store & Play Store Release Ops',
    ],
    stack: ['React Native', 'Flutter', 'Edge APIs', 'WebSockets'],
  },
  {
    id: 'ai-integration',
    title: 'AI Integration',
    shortDesc:
      'Production-grade LLM workflows, grounded RAG knowledge engines, and autonomous AI agents.',
    description:
      'We embed measurable AI capabilities directly into your product — combining retrieval pipelines, structured tool calling, and strict evaluation guardrails.',
    icon: 'Sparkles',
    category: 'AI & Automation',
    deliverables: [
      'Grounded RAG & Vector Search',
      'Multi-Model Agent Orchestration',
      'Document & Voice Intelligence',
      'Guardrails, Eval & Cost Telemetry',
    ],
    stack: ['Gemini API', 'Workers AI', 'Vectorize', 'Python / TS'],
  },
  {
    id: 'saas-development',
    title: 'SaaS Development',
    shortDesc:
      'End-to-end multi-tenant SaaS products from architecture blueprint to billing, auth, and scale.',
    description:
      'Having built flagship SaaS platforms like SubTrack and CiviGo, we guide founders from zero-to-one MVP launch through multi-region enterprise readiness.',
    icon: 'Layers',
    category: 'SaaS Studio',
    deliverables: [
      'Multi-Tenant Data Isolation',
      'Subscription & Usage Billing',
      'Team RBAC, SSO & Audit Logs',
      'Analytics & Admin Control Planes',
    ],
    stack: ['React', 'Cloudflare D1', 'Stripe / Billing', 'Zero-Trust Auth'],
  },
  {
    id: 'business-automation',
    title: 'Business Automation',
    shortDesc:
      'Eliminate manual bottlenecks with event-driven pipelines, ERP bridges, and automated reporting.',
    description:
      'We connect disparate tools, automate repetitive back-office reconciliations, and deploy reliable background queues so teams focus on high-leverage work.',
    icon: 'Workflow',
    category: 'AI & Automation',
    deliverables: [
      'Event-Driven Webhook Pipelines',
      'CRM, ERP & Ledger Synchronization',
      'Automated Document Processing',
      'Scheduled Audits & Alerting',
    ],
    stack: ['Cloudflare Queues', 'Workflows', 'REST Integrations', 'SQLite'],
  },
];

export const engineeringPillars = [
  {
    step: '01',
    title: 'Architectural Discovery',
    summary:
      'We map domain constraints, user journeys, and unit economics before writing production code.',
    metric: 'Clear Blueprint',
  },
  {
    step: '02',
    title: 'Precision Design & 3D Craft',
    summary:
      'Every interface pairs Swiss typographic clarity with tactile glassmorphism and purposeful motion.',
    metric: '60fps Interactions',
  },
  {
    step: '03',
    title: 'Edge-Native Engineering',
    summary:
      'Built on React, modern TypeScript Workers, and distributed storage for resilient global speed.',
    metric: 'Global Edge',
  },
  {
    step: '04',
    title: 'AI & Continuous Scale',
    summary:
      'Observable telemetry, automated testing, and modular APIs ready to evolve into full enterprise suites.',
    metric: 'Future-Proof',
  },
];

export const projectsData = [
  {
    id: 'civigo',
    name: 'CiviGo',
    tagline: 'Civic Infrastructure & Urban Mobility Orchestration Platform',
    category: 'Civic & SaaS',
    year: '2026',
    status: 'Flagship Platform',
    featured: true,
    image: '/images/civigo-preview.svg',
    summary:
      'A unified real-time platform connecting citizens, municipal dispatch teams, and transit corridors with AI-assisted issue triage and live SLA telemetry.',
    problem:
      'Municipal service departments and urban mobility operators relied on fragmented ticket portals and manual spreadsheets, leading to slow response SLAs and zero visibility across field units.',
    solution:
      'AVDIENT engineered CiviGo as an edge-first SaaS control plane with live corridor routing, mobile field reporting, automated priority scoring, and real-time SLA dashboards.',
    impact: [
      { label: 'SLA Resolution Rate', value: '99.4%' },
      { label: 'Edge Sync Latency', value: '42ms' },
      { label: 'Active Civic Nodes', value: '1,480+' },
    ],
    stack: ['React', 'Cloudflare Workers', 'D1 SQLite', 'Geospatial Telemetry', 'AI Triage'],
  },
  {
    id: 'subtrack',
    name: 'SubTrack',
    tagline: 'Intelligent SaaS Subscription & Recurring Revenue Control Plane',
    category: 'SaaS Products',
    year: '2026',
    status: 'Flagship SaaS',
    featured: true,
    image: '/images/subtrack-preview.svg',
    summary:
      'Automated subscription intelligence, usage-metering pipelines, dunning recovery, and churn anomaly detection built for modern B2B SaaS finance and product teams.',
    problem:
      'Growing SaaS businesses lose silent revenue to failed renewals, fragmented seat usage data, and delayed churn signals buried across billing providers.',
    solution:
      'AVDIENT built SubTrack with real-time webhook ingestion, predictive churn scoring, automated recovery workflows, and an executive glassmorphic revenue cockpit.',
    impact: [
      { label: 'Revenue Recovery', value: '94.8%' },
      { label: 'Churn Reduction', value: '-38% YoY' },
      { label: 'Metering Accuracy', value: '99.99%' },
    ],
    stack: ['React', 'Tailwind CSS', 'Motion', 'Edge Queues', 'Billing Webhooks'],
  },
  {
    id: 'nexapulse-ai',
    name: 'NexaPulse AI',
    tagline: 'Enterprise Knowledge & Grounded Agentic Workflow Engine',
    category: 'AI & Data',
    year: '2026',
    status: 'Enterprise Case Study',
    featured: false,
    image: '/images/nexapulse-preview.svg',
    summary:
      'A high-trust enterprise intelligence platform unifying internal SOPs, technical documentation, and multi-model agent routing with verifiable source citations.',
    problem:
      'Distributed engineering and support teams struggled with ungrounded AI responses and scattered internal knowledge across wikis, PDFs, and ticketing tools.',
    solution:
      'We designed a hybrid semantic + lexical retrieval architecture with strict citation verification, PII redaction filters, and sub-400ms streaming responses.',
    impact: [
      { label: 'Citation Grounding', value: '98.7%' },
      { label: 'Avg Query Latency', value: '310ms' },
      { label: 'Indexed Documents', value: '1.2M+' },
    ],
    stack: ['Gemini API', 'Vector Search', 'React', 'Workers AI', 'Zero-Trust Auth'],
  },
  {
    id: 'flowledger',
    name: 'FlowLedger',
    tagline: 'Event-Driven Operations & Automated ERP Reconciliation Mesh',
    category: 'Automation',
    year: '2026',
    status: 'Automation Case Study',
    featured: false,
    image: '/images/flowledger-preview.svg',
    summary:
      'Zero-touch operational middleware synchronizing commerce orders, warehouse SKUs, and accounting ledgers across distributed cloud environments.',
    problem:
      'High-volume operations teams spent hundreds of hours monthly reconciling CSV exports between storefronts, logistics hubs, and financial ERPs.',
    solution:
      'AVDIENT architected an idempotent event bus on Cloudflare Workers and durable queues that reconciles every transaction automatically with audit-ready alerts.',
    impact: [
      { label: 'Manual Ops Saved', value: '1,840 hrs/mo' },
      { label: 'Edge Sync Speed', value: '18ms' },
      { label: 'Data Consistency', value: '99.99%' },
    ],
    stack: ['Cloudflare Workers', 'D1 SQLite', 'Queues', 'TypeScript', 'ERP APIs'],
  },
];

export const aboutData = {
  vision:
    'To become a globally trusted engineering partner and SaaS studio — building intelligent, resilient software that turns bold technical ideas into enduring digital infrastructure.',
  mission:
    'Empower organizations and founders with clean architecture, thoughtful AI integration, and high-craft digital products engineered without unnecessary complexity.',
  values: [
    {
      title: 'Clarity Over Complexity',
      description:
        'We choose clean, scalable architectures that teams can ship, inspect, and extend without bloated infrastructure.',
    },
    {
      title: 'Craft in Every Pixel & Endpoint',
      description:
        'From interactive 3D interfaces to sub-50ms edge APIs, precision at the surface reflects discipline underneath.',
    },
    {
      title: 'AI With Accountability',
      description:
        'We build measurable, grounded AI systems with observability, security boundaries, and human-centered UX.',
    },
  ],
  // Update or extend founders in this array as AVDIENT's leadership roster grows.
  founders: [
    {
      name: 'Suyog Shelke',
      role: 'Founder & Chief Systems Architect',
      initials: 'SS',
      bio: 'Leads product architecture, full-stack engineering, AI systems integration, and SaaS incubation across AVDIENT platforms including CiviGo and SubTrack.',
      focus: ['System Architecture', 'AI & SaaS', 'Edge Computing'],
      github: 'https://github.com/suyogshelke',
    },
    {
      name: 'AVDIENT Engineering Collective',
      role: 'Product, 3D Motion & AI Specialists',
      initials: 'AV',
      bio: 'A modular, senior-first engineering network collaborating across full-stack web, mobile systems, interactive WebGL motion, and cloud automation.',
      focus: ['WebGL & UI Craft', 'Mobile & APIs', 'Cloud Automation'],
      github: 'https://github.com/suyogshelke/Avdient',
    },
  ],
};

export const serviceOptions = servicesData.map((service) => service.title);

export const budgetOptions = [
  'Under $5,000 (MVP / Prototype)',
  '$5,000 – $15,000 (Core Product)',
  '$15,000 – $40,000 (Full SaaS / AI System)',
  '$40,000+ (Enterprise Platform)',
  'Let’s discuss scope first',
];

export const timelineOptions = [
  'Immediate (2–4 weeks)',
  'Standard (1–2 months)',
  'Quarter Roadmap (3+ months)',
  'Flexible / Advisory',
];

