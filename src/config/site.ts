export type MonetizationModel = 'paid' | 'affiliate' | 'ads' | 'leadgen' | 'hybrid';

export type KnitSiteType = 'tool' | 'xinyuan' | 'b2b' | 'game';

export interface SiteAuthor {
  slug: string;
  name: string;
  role: string;
  location: string;
  yearsExperience: string;
  bio: string;
  expertise: string[];
  sameAs: string[];
  isReviewer: boolean;
}

export interface ChangelogEntry {
  date: string;
  version: string;
  summary: string;
  items: string[];
}

export const SITE = {
  slug: 'esigncost',
  name: 'ESignCost',
  initials: 'ES',
  domain: 'esigncost.com',
  url: 'https://esigncost.com',
  email: 'legal@esigncost.com',
  archetype: 'calculator' as string,
  siteType: 'tool' as KnitSiteType,
  monetization: 'affiliate' as MonetizationModel,
  lang: 'en',
  productName: 'ESignCost Workbench',
  tagline: 'eSignature Envelope Overage & Seat Cost Calculator',
  description:
    'Calculate DocuSign 100-envelope overage fees and compare real 3-year team costs across signNow, airSlate, DocHub, and pdfFiller.',
  priceUsd: 0,
  priceDisplay: 'Free',
  cookieName: 'esigncost_admin',
  primaryCtaHref: '/',
  primaryCtaLabel: 'Run Cost Diff →',
  blogBasePath: '/guides',
  blogLabel: 'Guides',
  layoutVariant: 'compact-utility' as 'topbar-minimal' | 'centered-editorial' | 'compact-utility' | 'dark-command',
  chrome: 'default' as 'default' | 'immersive' | 'dock' | 'rail' | 'editorial',
  googleFontsUrl:
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap',
  payhipProductMatch: '',
  indexNowKey: '4094439baae4e8b18232da7ee0274e11',
  d1Id: '7d5f0a58-649b-49ad-8ef5-290610b37183',
  d1Name: 'esigncost-db',
  accountId: 'YOUR_CLOUDFLARE_ACCOUNT_ID',
  year: 2026,
  foundedYear: 2026,
  lastUpdated: '2026-12-24',
  authors: [
    {
      slug: 'claire-mercer',
      name: 'Claire Mercer',
      role: 'SaaS Procurement & Contract Ops Editor',
      location: 'Chicago, IL',
      yearsExperience: '8+ years in SMB software budgeting',
      bio: 'Reviews annual SaaS renewal quotes, per-seat licensing caps, and envelope overage schedules for real estate brokerages, agencies, and HR teams. Builds and maintains the browser-local eSignature cost models and pricing tables on ESignCost.',
      expertise: [
        'eSignature envelope cap & overage modeling',
        'Per-seat vs. flat-bundle SaaS renewal audits',
        'Real estate & HR contract stack procurement',
        'PDF editor + eSign bundle cost analysis',
      ],
      sameAs: [],
      isReviewer: false,
    },
    {
      slug: 'david-alvarez',
      name: 'David Alvarez',
      role: 'Legal-Tech Pricing & Compliance Reviewer',
      location: 'Seattle, WA',
      yearsExperience: '7+ years in legal operations tooling',
      bio: 'Audits eSignature vendor plan limits, ESIGN/UETA audit-trail provisions, and API envelope tier math against published pricing pages and order forms before formulas and comparisons go live on ESignCost.',
      expertise: [
        'DocuSign, signNow & Dropbox Sign plan-cap verification',
        'Embedded eSignature API volume & overage pricing',
        'ESIGN Act, UETA & HIPAA BAA tier requirements',
        'Deterministic calculator test-suite auditing',
      ],
      sameAs: [],
      isReviewer: true,
    },
  ] as SiteAuthor[],
  aboutMetrics: [
    { label: 'Launched', value: '2026', asOf: '2026-12' },
    { label: 'Verified Plans Tracked', value: '14 eSignature Plans (8 Vendors)', asOf: '2026-12' },
    { label: 'Execution Model', value: '100% Browser-Local (0 Bytes Uploaded)', asOf: '2026-12' },
    { label: 'Automated Formula Checks', value: '16 Deterministic Assertions', asOf: '2026-12' },
  ] as { label: string; value: string; asOf: string }[],
  dataHandling: {
    mode: 'browser-local' as 'browser-local' | 'server-ephemeral' | 'cloud-ai',
    oneLineSummary:
      'Every envelope count, seat count, and overage estimate runs locally in your browser. Inputs never leave your device and are never used to train AI models.',
    processing: 'Client-side inside your browser (deterministic TypeScript math)',
    thirdParties: 'None for calculator inputs. Privacy-respecting aggregate telemetry only (see Privacy Policy).',
    retention: 'Zero server retention for team seat counts, envelope volumes, or exported PNG/Markdown summaries.',
    encryption: 'HTTPS/TLS 1.3 in transit for static pages; calculator payloads are never sent to remote servers.',
    aiTraining: 'No. We never collect or use your inputs or exported cost tables to train AI models.',
    accountRequired: 'No account, email gate, or sales call required to run any calculator.',
    recommendation:
      'Enter team seat and annual envelope estimates only; never paste confidential contract text or customer signatures into any web calculator.',
    lastReviewed: '2026-12-24',
  },
  editorial: {
    aiDisclosure:
      'We may use AI tools to structure outlines and tighten wording. Every plan rate, envelope cap, overage formula, and vendor trade-off is verified by a named reviewer against published pricing schedules before publishing.',
    reviewCadence:
      'Published eSignature pricing tiers, envelope caps, API quotas, and overage rates are re-checked quarterly or whenever a vendor revises its public rate card.',
    responseTime: 'Within 2 business days',
    commercialFirewall:
      'Calculator math, overage triggers, and documented vendor trade-offs are never altered for partner placement. Tracked referral links are clearly disclosed and routed through /api/go.',
    lastUpdated: '2026-12-24',
  },
  changelog: [
    {
      date: '2026-12-24',
      version: '1.0.0',
      summary: 'Initial release of ESignCost Overage Diff Workbench & 14-Plan Dataset',
      items: [
        'Launched the 5-provider live eSignature Envelope & Seat Cost Diff Workbench with per-seat skew overage modeling and 3-year cumulative cost trajectory SVG.',
        'Added three specialized calculators: Envelope Overage Penalty Estimator, Embedded eSignature API Cost Calculator, and PDF Editor vs. eSign Bundle Calculator.',
        'Published the 14-plan eSignature pricing & cap matrix covering DocuSign, signNow, airSlate WorkFlow, DocHub, pdfFiller, Dropbox Sign, PandaDoc, and Adobe Acrobat Sign.',
        'Verified 16 deterministic formula test assertions across solo, 5-seat real estate, 12-seat HR/ops, and 25-seat agency volume profiles.',
      ],
    },
  ] as ChangelogEntry[],
  bannedCrossSiteTerms: [
    'Lorem ipsum',
    'Placeholder Brand',
    'Example.com',
    'Wedding',
    'GPMCalc',
    'StandbyKW',
    'VoIPFee',
  ],
  guideTheme: {
    bg: '#F8FAFC',
    cardBg: '#FFFFFF',
    border: '#CBD5E1',
    ink: '#0F172A',
    muted: '#475569',
    accent: '#3730A3',
    accentSoft: '#EEF2FF',
    serif: "'Plus Jakarta Sans', 'Inter', sans-serif",
    ctaPitch:
      'Model your exact seat count, annual envelope volume, and heaviest-sender skew locally in your browser with zero signup.',
    navLinks: [
      ['Cost Diff', '/'],
      ['Overage Trap', '/envelope-overage-calculator/'],
      ['API Cost', '/esignature-api-cost-calculator/'],
      ['PDF vs Bundle', '/pdf-editor-vs-esign-bundle/'],
      ['14-Plan Chart', '/chart/'],
      ['Guides', '/guides/'],
    ] as [string, string][],
  },
  feedbackChips: [
    'Vendor changed list pricing',
    'Add another eSignature plan',
    'API tier quota question',
    'Report a formula discrepancy',
  ] as string[],
  brandKit: {
    siteId: 'esigncost',
    recommendedBlogs: 'Telegraph (DR 89) + Substack (DR 93) + GitHub Gist (DR 96)',
    recommendedSocial: 'Official MCP Registry + Raindrop + 1,519 Knit Backlink Library',
    tags: 'esignature-cost, docusign-overage, signnow-pricing, legal-tech, saas-calculator',
  },
  radarProfile: {
    subreddits: ['smallbusiness', 'realtors', 'lawfirm', 'SaaS'],
    seedKeywords: ['docusign overage fee calculator', 'docusign 100 envelope limit', 'docusign vs signnow cost'],
    photoFallbackQuery: 'legal contract desk laptop',
  },
  defaultAffiliates: [
    {
      slug: 'signnow-business',
      name: 'signNow Business & Business Premium',
      desc: 'Flat low per-seat eSignature pricing with generous team templates and predictable ~$1.50 extra-invite scaling.',
      badge: 'Best Team Savings',
      bestFor: 'Teams replacing DocuSign',
      priceHint: '$8–$15/user/mo annual',
      ctaLabel: 'Check signNow Plans →',
      url: 'https://signnow.sjv.io/c/3637076/1308525/15964',
      is_primary: true,
      enabled: true,
    },
    {
      slug: 'airslate-workflow',
      name: 'airSlate WorkFlow Automation + eSign',
      desc: 'No-code document generation, CRM data routing bots, PDF editing, and eSignature bundled at flat team tiers.',
      badge: 'Workflow + CRM',
      bestFor: 'Ops & HR automation teams',
      priceHint: 'Custom / Team Bundles',
      ctaLabel: 'Explore airSlate →',
      url: 'https://airslate.sjv.io/c/3637076/1762482/20678',
      enabled: true,
    },
    {
      slug: 'dochub-pro',
      name: 'DocHub Pro PDF Editor + eSign',
      desc: 'Full browser PDF editing, Google Drive/Gmail integration, and fair-use eSignature requests at a single low seat rate.',
      badge: 'Best Solo / PDF',
      bestFor: 'Solo agents & PDF editing',
      priceHint: '$8–$10/user/mo',
      ctaLabel: 'Try DocHub Pro →',
      url: 'https://dochub.sjv.io/c/3637076/1551532/18108',
      enabled: true,
    },
    {
      slug: 'pdffiller-plus',
      name: 'pdfFiller Basic / Plus',
      desc: 'Fillable legal PDF creation, reusable intake forms, audit trails, and bundled eSignature without buying Acrobat separately.',
      badge: 'Fillable Forms + Sign',
      bestFor: 'Legal PDFs & intake packets',
      priceHint: '$8–$12/user/mo',
      ctaLabel: 'Check pdfFiller →',
      url: 'https://pdffiller.pxf.io/c/3637076/1308487/15962',
      enabled: true,
    },
    {
      slug: 'docusign-standard',
      name: 'DocuSign Standard / Business Pro',
      desc: 'Editorial market benchmark for comparing 100-envelope/user/yr caps, overage penalties, and annual renewal uplifts.',
      badge: 'Market Benchmark',
      bestFor: 'Enterprise counterparty mandates',
      priceHint: '$25–$40/user/mo (100 env cap)',
      ctaLabel: 'View DocuSign Pricing →',
      url: 'https://www.docusign.com/products-and-pricing',
      enabled: true,
    },
    {
      slug: 'dropbox-sign',
      name: 'Dropbox Sign Essentials / Standard',
      desc: 'Editorial benchmark offering unlimited web signature requests with straightforward per-seat billing and no envelope overage fees.',
      badge: 'Unlimited Web Sends',
      bestFor: 'Simple flat-rate web sending',
      priceHint: '$15–$25/user/mo',
      ctaLabel: 'View Dropbox Sign →',
      url: 'https://sign.dropbox.com/pricing',
      enabled: true,
    },
    {
      slug: 'pandadoc-essentials',
      name: 'PandaDoc Starter / Business',
      desc: 'Editorial benchmark pairing document eSignatures with interactive sales proposals, CPQ pricing tables, and CRM embeds.',
      badge: 'Proposals + CPQ',
      bestFor: 'Sales quotes & proposals',
      priceHint: '$19–$49/user/mo',
      ctaLabel: 'View PandaDoc Pricing →',
      url: 'https://www.pandadoc.com/pricing/',
      enabled: true,
    },
  ],
  defaultBacklinks: [
    { id: 'gravatar', name: 'Gravatar (DR 95)', url: 'https://gravatar.com/', dr: 95, note: 'Pure domain-email OTP profile link (?r=b1)' },
    { id: 'saashub', name: 'SaaSHub (DR 76)', url: 'https://www.saashub.com/submit', dr: 76, note: 'Submit via Free + 3 competitors (leave honeypot blank)' },
    { id: 'producthunt', name: 'Product Hunt (DR 91)', url: 'https://www.producthunt.com/posts/new', dr: 91, note: '1 isolated per-site Maker account via SITE_EMAIL inside esigncost Profile' },
    { id: 'alternativeto', name: 'AlternativeTo (DR 79)', url: 'https://alternativeto.net/', dr: 79, note: 'List as lightweight browser eSignature cost calculator' },
    { id: 'uneed', name: 'Uneed.best (DR 68)', url: 'https://www.uneed.best/', dr: 68, note: 'Free directory launch submission (async backlog)' },
    { id: 'pinterest', name: 'Pinterest Business (DR 94)', url: 'https://www.pinterest.com/business/create/', dr: 94, note: 'Claim domain first via p:domain_verify, then 1 Pin/day' },
  ],
} as const;
