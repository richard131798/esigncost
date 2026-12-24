export type BillingCycle = 'annual' | 'monthly';

export interface OverageDiffInput {
  seats: number;
  annualEnvelopes: number;
  heaviestSenderSharePct: number;
  billing: BillingCycle;
  needPdfEditing: boolean;
  needTemplates: boolean;
  needWorkflow: boolean;
  overageRateUsd?: number;
}

export interface ProviderDiffRow {
  id: 'docusign' | 'signnow' | 'airslate' | 'dochub' | 'pdffiller';
  vendor: string;
  planLabel: string;
  affiliateSlug: string;
  ctaLabel: string;
  badge: string;
  isBenchmark: boolean;
  isBestMatch: boolean;
  featureMatchNote: string;
  baseAnnualUsd: number;
  overageAnnualUsd: number;
  overageEnvelopes: number;
  pdfAddOnAnnualUsd: number;
  totalAnnualUsd: number;
  effectivePerEnvelopeUsd: number;
  savingsVsDocuSignAnnualUsd: number;
  savingsPct: number;
  threeYearTotalUsd: number;
  threeYearSavingsVsDocuSignUsd: number;
  hasPdfEditor: boolean;
  hasWorkflow: boolean;
  honestTradeOff: string;
}

export interface ThreeYearPoint {
  year: 1 | 2 | 3;
  docusign: number;
  signnow: number;
  dochub: number;
  pdffiller: number;
  airslate: number;
}

export interface OverageDiffResult {
  inputs: {
    seats: number;
    annualEnvelopes: number;
    heaviestSenderSharePct: number;
    effectiveHeaviestSharePct: number;
    heaviestSenderEnvelopes: number;
    billing: BillingCycle;
    needPdfEditing: boolean;
    needTemplates: boolean;
    needWorkflow: boolean;
    overageRateUsd: number;
  };
  docusignPooledAllowance: number;
  docusignPooledExcess: number;
  docusignSkewExcess: number;
  docusignTrapTriggered: boolean;
  docusignOverageLowUsd: number;
  docusignOverageHighUsd: number;
  rows: ProviderDiffRow[];
  benchmarkRow: ProviderDiffRow;
  bestMatch: ProviderDiffRow;
  threeYearTrajectory: ThreeYearPoint[];
}

export interface EnvelopeOverageInput {
  seats: number;
  annualEnvelopes: number;
  heaviestSenderSharePct: number;
  planTier: 'standard' | 'business_pro';
  billing: BillingCycle;
  overageRateUsd: number;
  poolingEnabled: boolean;
}

export interface EnvelopeOverageResult {
  seats: number;
  annualEnvelopes: number;
  planName: string;
  seatRateMo: number;
  baseAnnualUsd: number;
  heaviestSenderEnvelopes: number;
  remainingUserAvgEnvelopes: number;
  pooledAllowance: number;
  pooledExcessEnvelopes: number;
  skewExcessEnvelopes: number;
  billableExcessEnvelopes: number;
  overagePenaltyUsd: number;
  overageLowUsd: number;
  overageHighUsd: number;
  totalAnnualUsd: number;
  effectiveCostPerEnvelopeUsd: number;
  signNowTotalAnnualUsd: number;
  annualSavingsSwitchingToSignNowUsd: number;
  threeYearSavingsUsd: number;
  skewTrapDeltaUsd: number;
}

export interface ApiCostInput {
  monthlyEnvelopes: number;
  needEmbeddedSigning: boolean;
  needBulkSend: boolean;
  needHipaa: boolean;
}

export interface ApiProviderRow {
  id: 'docusign-api' | 'signnow-api' | 'dropbox-sign-api';
  vendor: string;
  tierName: string;
  affiliateSlug: string;
  ctaLabel: string;
  includedMonthlyEnvelopes: number;
  baseMonthlyUsd: number;
  overageEnvelopesMo: number;
  overageRateUsd: number;
  overageMonthlyUsd: number;
  totalMonthlyUsd: number;
  totalAnnualUsd: number;
  costPerEnvelopeUsd: number;
  savingsVsDocuSignAnnualUsd: number;
  tradeOff: string;
}

export interface ApiCostResult {
  monthlyEnvelopes: number;
  annualEnvelopes: number;
  rows: ApiProviderRow[];
  bestApiProvider: ApiProviderRow;
}

export interface PdfBundleInput {
  seats: number;
  annualEnvelopes: number;
  currentPdfTool: 'acrobat-pro' | 'acrobat-standard' | 'foxit' | 'none';
  currentEsignTool: 'docusign-standard' | 'docusign-business-pro' | 'dropbox-sign-standard';
}

export interface PdfBundleOption {
  id: string;
  label: string;
  affiliateSlug: string;
  ctaLabel: string;
  annualCostUsd: number;
  perSeatMoUsd: number;
  annualSavingsUsd: number;
  threeYearSavingsUsd: number;
  tradeOff: string;
}

export interface PdfBundleResult {
  seats: number;
  annualEnvelopes: number;
  currentPdfAnnualUsd: number;
  currentEsignBaseAnnualUsd: number;
  currentEsignOverageAnnualUsd: number;
  currentStackTotalAnnualUsd: number;
  options: PdfBundleOption[];
  bestOption: PdfBundleOption;
}

const STANDALONE_PDF_EDITOR_ANNUAL_PER_SEAT = 239.88; // Adobe Acrobat Pro $19.99/user/mo annual

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round0(n: number): number {
  return Math.round(n);
}

/**
 * Computes DocuSign's 100-envelope/user/yr overage exposure under both
 * team-pooled and single-heavy-sender skew scenarios.
 */
export function computePerSeatCapExcess(
  seats: number,
  annualEnvelopes: number,
  heaviestSenderSharePct: number,
  capPerSeat = 100
): {
  effectiveHeaviestSharePct: number;
  heaviestSenderEnvelopes: number;
  pooledAllowance: number;
  pooledExcess: number;
  skewExcess: number;
} {
  const safeSeats = Math.max(1, Math.round(seats));
  const safeEnvelopes = Math.max(0, Math.round(annualEnvelopes));
  const minShare = safeSeats === 1 ? 100 : Math.ceil(100 / safeSeats);
  const effectiveShare = safeSeats === 1 ? 100 : clamp(heaviestSenderSharePct, minShare, 100);

  const heaviestEnvelopes = Math.round((safeEnvelopes * effectiveShare) / 100);
  const remainingEnvelopes = Math.max(0, safeEnvelopes - heaviestEnvelopes);
  const remainingSeats = Math.max(0, safeSeats - 1);

  const pooledAllowance = safeSeats * capPerSeat;
  const pooledExcess = Math.max(0, safeEnvelopes - pooledAllowance);

  const heaviestExcess = Math.max(0, heaviestEnvelopes - capPerSeat);
  const remainingExcess =
    remainingSeats > 0 ? Math.max(0, remainingEnvelopes - remainingSeats * capPerSeat) : 0;
  const skewExcess = heaviestExcess + remainingExcess;

  return {
    effectiveHeaviestSharePct: effectiveShare,
    heaviestSenderEnvelopes: heaviestEnvelopes,
    pooledAllowance,
    pooledExcess,
    skewExcess,
  };
}

/**
 * Main 5-Provider Overage Diff Engine (Home Workbench)
 */
export function calculateOverageDiff(raw: OverageDiffInput): OverageDiffResult {
  const seats = Math.round(clamp(raw.seats, 1, 100));
  const annualEnvelopes = Math.round(clamp(raw.annualEnvelopes, 50, 15000));
  const billing: BillingCycle = raw.billing === 'monthly' ? 'monthly' : 'annual';
  const needPdfEditing = Boolean(raw.needPdfEditing);
  const needTemplates = Boolean(raw.needTemplates);
  const needWorkflow = Boolean(raw.needWorkflow);
  const overageRateUsd = clamp(raw.overageRateUsd ?? 5.5, 4.5, 7.0);

  const capStats = computePerSeatCapExcess(seats, annualEnvelopes, raw.heaviestSenderSharePct, 100);
  const pdfAddOnPerSeat = needPdfEditing ? STANDALONE_PDF_EDITOR_ANNUAL_PER_SEAT : 0;
  const totalPdfAddOn = round0(pdfAddOnPerSeat * seats);

  // 1. DocuSign Benchmark (Standard $25/$45 or Business Pro $40/$65 when workflow is toggled)
  const dsMonthlyRate = needWorkflow
    ? billing === 'annual'
      ? 40
      : 65
    : billing === 'annual'
      ? 25
      : 45;
  const dsPlanLabel = needWorkflow ? 'Business Pro' : 'Standard';
  const dsBaseAnnual = round0(seats * dsMonthlyRate * 12);
  const dsOverageEnvelopes = capStats.skewExcess;
  const dsOverageAnnual = round0(dsOverageEnvelopes * overageRateUsd);
  const dsOverageLowUsd = round0(dsOverageEnvelopes * 4.5);
  const dsOverageHighUsd = round0(dsOverageEnvelopes * 7.0);
  const dsTotalAnnual = dsBaseAnnual + dsOverageAnnual + totalPdfAddOn;

  // 2. signNow (Business $8/$20 or Business Premium $15/$30 when workflow is toggled)
  // Pooled 100 invites/user/yr included, extra invites billed at $1.50/invite pack
  const snMonthlyRate = needWorkflow
    ? billing === 'annual'
      ? 15
      : 30
    : billing === 'annual'
      ? 8
      : 20;
  const snPlanLabel = needWorkflow ? 'Business Premium' : 'Business';
  const snBaseAnnual = round0(seats * snMonthlyRate * 12);
  const snOverageEnvelopes = capStats.pooledExcess;
  const snOverageAnnual = round0(snOverageEnvelopes * 1.5);
  const snTotalAnnual = snBaseAnnual + snOverageAnnual + totalPdfAddOn;

  // 3. airSlate WorkFlow (Team Bundle: $399/mo annual or $499/mo monthly up to 20 seats + 6,000 runs/yr; +$20/mo/seat above 20)
  // Includes built-in PDF editing, templates, CRM bots & eSign -> $0 PDF add-on
  const asBaseMo = billing === 'annual' ? 399 : 499;
  const asExtraSeats = Math.max(0, seats - 20);
  const asBaseAnnual = round0((asBaseMo + asExtraSeats * 20) * 12);
  const asOverageEnvelopes = Math.max(0, annualEnvelopes - 6000);
  const asOverageAnnual = round0(asOverageEnvelopes * 0.75);
  const asTotalAnnual = asBaseAnnual + asOverageAnnual;

  // 4. DocHub Pro ($8/user/mo annual, $14/user/mo monthly; built-in PDF editor + unlimited fair-use eSign)
  const dhMonthlyRate = billing === 'annual' ? 8 : 14;
  const dhBaseAnnual = round0(seats * dhMonthlyRate * 12);
  const dhTotalAnnual = dhBaseAnnual;

  // 5. pdfFiller (Plus $12/$30 or Premium $15/$40 when workflow is toggled; built-in PDF editor + fillable forms + eSign)
  const pfMonthlyRate = needWorkflow
    ? billing === 'annual'
      ? 15
      : 40
    : billing === 'annual'
      ? 12
      : 30;
  const pfPlanLabel = needWorkflow ? 'Premium' : 'Plus';
  const pfBaseAnnual = round0(seats * pfMonthlyRate * 12);
  const pfTotalAnnual = pfBaseAnnual;

  // 3-Year Cumulative Trajectory (DocuSign models 7% annual renewal uplift on base seats; alternatives model 3%)
  const buildThreeYear = (baseAnnual: number, overageAnnual: number, pdfAnnual: number, uplift: number) => {
    const y1 = baseAnnual + overageAnnual + pdfAnnual;
    const y2 = round0(baseAnnual * (1 + uplift) + overageAnnual + pdfAnnual);
    const y3 = round0(baseAnnual * Math.pow(1 + uplift, 2) + overageAnnual + pdfAnnual);
    return { y1, y2: y1 + y2, y3: y1 + y2 + y3 };
  };

  const ds3 = buildThreeYear(dsBaseAnnual, dsOverageAnnual, totalPdfAddOn, 0.07);
  const sn3 = buildThreeYear(snBaseAnnual, snOverageAnnual, totalPdfAddOn, 0.03);
  const as3 = buildThreeYear(asBaseAnnual, asOverageAnnual, 0, 0.03);
  const dh3 = buildThreeYear(dhBaseAnnual, 0, 0, 0.03);
  const pf3 = buildThreeYear(pfBaseAnnual, 0, 0, 0.03);

  const threeYearTrajectory: ThreeYearPoint[] = [
    { year: 1, docusign: ds3.y1, signnow: sn3.y1, dochub: dh3.y1, pdffiller: pf3.y1, airslate: as3.y1 },
    { year: 2, docusign: ds3.y2, signnow: sn3.y2, dochub: dh3.y2, pdffiller: pf3.y2, airslate: as3.y2 },
    { year: 3, docusign: ds3.y3, signnow: sn3.y3, dochub: dh3.y3, pdffiller: pf3.y3, airslate: as3.y3 },
  ];

  const makeRow = (
    id: ProviderDiffRow['id'],
    vendor: string,
    planLabel: string,
    affiliateSlug: string,
    ctaLabel: string,
    badge: string,
    isBenchmark: boolean,
    baseAnnualUsd: number,
    overageAnnualUsd: number,
    overageEnvelopes: number,
    pdfAddOnAnnualUsd: number,
    threeYearTotalUsd: number,
    hasPdfEditor: boolean,
    hasWorkflow: boolean,
    featureMatchNote: string,
    honestTradeOff: string
  ): ProviderDiffRow => {
    const totalAnnualUsd = baseAnnualUsd + overageAnnualUsd + pdfAddOnAnnualUsd;
    const savingsVsDocuSignAnnualUsd = dsTotalAnnual - totalAnnualUsd;
    const savingsPct = dsTotalAnnual > 0 ? round0((savingsVsDocuSignAnnualUsd / dsTotalAnnual) * 100) : 0;
    return {
      id,
      vendor,
      planLabel,
      affiliateSlug,
      ctaLabel,
      badge,
      isBenchmark,
      isBestMatch: false,
      featureMatchNote,
      baseAnnualUsd,
      overageAnnualUsd,
      overageEnvelopes,
      pdfAddOnAnnualUsd,
      totalAnnualUsd,
      effectivePerEnvelopeUsd: round2(totalAnnualUsd / annualEnvelopes),
      savingsVsDocuSignAnnualUsd,
      savingsPct,
      threeYearTotalUsd,
      threeYearSavingsVsDocuSignUsd: ds3.y3 - threeYearTotalUsd,
      hasPdfEditor,
      hasWorkflow,
      honestTradeOff,
    };
  };

  const rows: ProviderDiffRow[] = [
    makeRow(
      'docusign',
      'DocuSign',
      dsPlanLabel,
      'docusign-standard',
      'View Benchmark →',
      dsOverageEnvelopes > 0 ? 'Overage Trap' : 'Benchmark',
      true,
      dsBaseAnnual,
      dsOverageAnnual,
      dsOverageEnvelopes,
      totalPdfAddOn,
      ds3.y3,
      false,
      needWorkflow,
      needPdfEditing ? 'No PDF editor (+Acrobat Pro modeled)' : '100 env/user/yr cap enforced',
      '100 envelopes/user/yr cap triggers $4.50–$7.00 overages or forced mid-term Sales upgrades.'
    ),
    makeRow(
      'signnow',
      'signNow',
      snPlanLabel,
      'signnow-business',
      'Check signNow Plans →',
      'Best Team Savings',
      false,
      snBaseAnnual,
      snOverageAnnual,
      snOverageEnvelopes,
      totalPdfAddOn,
      sn3.y3,
      false,
      needWorkflow,
      needPdfEditing ? 'Team eSign (+Acrobat Pro modeled)' : 'Pooled quota + ~$1.50 extra invites',
      'Minimalist UI without a built-in PDF text editor; best paired with pre-built templates.'
    ),
    makeRow(
      'airslate',
      'airSlate WorkFlow',
      'Growth Bundle',
      'airslate-workflow',
      'Explore airSlate →',
      'Workflow + CRM',
      false,
      asBaseAnnual,
      asOverageAnnual,
      asOverageEnvelopes,
      0,
      as3.y3,
      true,
      true,
      'Includes PDF editor, CRM bots & 6,000 runs/yr',
      'Flat bundle only beats per-seat tools once you pass ~8–10 seats or need CRM automation.'
    ),
    makeRow(
      'dochub',
      'DocHub',
      'Pro',
      'dochub-pro',
      'Try DocHub Pro →',
      'Best Solo / PDF',
      false,
      dhBaseAnnual,
      0,
      0,
      0,
      dh3.y3,
      true,
      false,
      needWorkflow ? 'PDF + eSign (no multi-step CRM bots)' : 'Built-in PDF editor + unlimited web sign',
      'No multi-step conditional CRM workflow routing; strongest for solo & Google Drive teams.'
    ),
    makeRow(
      'pdffiller',
      'pdfFiller',
      pfPlanLabel,
      'pdffiller-plus',
      'Check pdfFiller →',
      'Fillable Forms + Sign',
      false,
      pfBaseAnnual,
      0,
      0,
      0,
      pf3.y3,
      true,
      needWorkflow,
      'Fillable legal PDFs + templates + eSign',
      'Monthly billing is costly ($30–$40/mo); lock annual billing to capture full savings.'
    ),
  ];

  // Select best alternative respecting feature toggles
  const alternatives = rows.filter((r) => !r.isBenchmark);
  const eligible = alternatives.filter((r) => {
    if (needWorkflow && !r.hasWorkflow) return false;
    return true;
  });
  const pool = eligible.length > 0 ? eligible : alternatives;
  const bestMatch = [...pool].sort((a, b) => a.totalAnnualUsd - b.totalAnnualUsd)[0];
  bestMatch.isBestMatch = true;

  return {
    inputs: {
      seats,
      annualEnvelopes,
      heaviestSenderSharePct: raw.heaviestSenderSharePct,
      effectiveHeaviestSharePct: capStats.effectiveHeaviestSharePct,
      heaviestSenderEnvelopes: capStats.heaviestSenderEnvelopes,
      billing,
      needPdfEditing,
      needTemplates,
      needWorkflow,
      overageRateUsd,
    },
    docusignPooledAllowance: capStats.pooledAllowance,
    docusignPooledExcess: capStats.pooledExcess,
    docusignSkewExcess: capStats.skewExcess,
    docusignTrapTriggered: dsOverageEnvelopes > 0,
    docusignOverageLowUsd: dsOverageLowUsd,
    docusignOverageHighUsd: dsOverageHighUsd,
    rows,
    benchmarkRow: rows[0],
    bestMatch,
    threeYearTrajectory,
  };
}

/**
 * Sub-Tool 1: DocuSign 100-Envelope Cap & Skew Penalty Estimator
 */
export function calculateEnvelopeOverage(raw: EnvelopeOverageInput): EnvelopeOverageResult {
  const seats = Math.round(clamp(raw.seats, 1, 100));
  const annualEnvelopes = Math.round(clamp(raw.annualEnvelopes, 50, 20000));
  const overageRateUsd = clamp(raw.overageRateUsd, 4.5, 7.0);
  const billing: BillingCycle = raw.billing === 'monthly' ? 'monthly' : 'annual';
  const planTier = raw.planTier === 'business_pro' ? 'business_pro' : 'standard';

  const seatRateMo =
    planTier === 'business_pro'
      ? billing === 'annual'
        ? 40
        : 65
      : billing === 'annual'
        ? 25
        : 45;
  const planName = planTier === 'business_pro' ? 'DocuSign Business Pro' : 'DocuSign Standard';
  const baseAnnualUsd = round0(seats * seatRateMo * 12);

  const capStats = computePerSeatCapExcess(seats, annualEnvelopes, raw.heaviestSenderSharePct, 100);
  const billableExcessEnvelopes = raw.poolingEnabled ? capStats.pooledExcess : capStats.skewExcess;
  const overagePenaltyUsd = round0(billableExcessEnvelopes * overageRateUsd);
  const overageLowUsd = round0(billableExcessEnvelopes * 4.5);
  const overageHighUsd = round0(billableExcessEnvelopes * 7.0);
  const totalAnnualUsd = baseAnnualUsd + overagePenaltyUsd;
  const skewTrapDeltaUsd = round0(Math.max(0, capStats.skewExcess - capStats.pooledExcess) * overageRateUsd);

  const snRateMo = planTier === 'business_pro' ? (billing === 'annual' ? 15 : 30) : billing === 'annual' ? 8 : 20;
  const signNowTotalAnnualUsd = round0(seats * snRateMo * 12 + capStats.pooledExcess * 1.5);
  const annualSavingsSwitchingToSignNowUsd = totalAnnualUsd - signNowTotalAnnualUsd;

  const remainingSeats = Math.max(1, seats - 1);
  const remainingUserAvgEnvelopes =
    seats === 1 ? capStats.heaviestSenderEnvelopes : round0((annualEnvelopes - capStats.heaviestSenderEnvelopes) / remainingSeats);

  return {
    seats,
    annualEnvelopes,
    planName,
    seatRateMo,
    baseAnnualUsd,
    heaviestSenderEnvelopes: capStats.heaviestSenderEnvelopes,
    remainingUserAvgEnvelopes,
    pooledAllowance: capStats.pooledAllowance,
    pooledExcessEnvelopes: capStats.pooledExcess,
    skewExcessEnvelopes: capStats.skewExcess,
    billableExcessEnvelopes,
    overagePenaltyUsd,
    overageLowUsd,
    overageHighUsd,
    totalAnnualUsd,
    effectiveCostPerEnvelopeUsd: round2(totalAnnualUsd / annualEnvelopes),
    signNowTotalAnnualUsd,
    annualSavingsSwitchingToSignNowUsd,
    threeYearSavingsUsd: round0(annualSavingsSwitchingToSignNowUsd * 3.15),
    skewTrapDeltaUsd,
  };
}

/**
 * Sub-Tool 2: Embedded eSignature API Cost Calculator
 */
export function calculateApiCost(raw: ApiCostInput): ApiCostResult {
  const monthlyEnvelopes = Math.round(clamp(raw.monthlyEnvelopes, 20, 10000));
  const annualEnvelopes = monthlyEnvelopes * 12;

  // DocuSign API published web tiers:
  // Starter $50/mo (40 env/mo), Intermediate $300/mo (100 env/mo), Advanced $480/mo (100 env/mo + bulk/connect)
  // Extra envelopes above tier quota typically run $3.50–$4.50 on self-serve / custom overage ($4.00 midpoint)
  const dsTier =
    raw.needBulkSend || raw.needHipaa
      ? { name: 'API Advanced', baseMo: 480, included: 100, overageRate: 4.0 }
      : raw.needEmbeddedSigning || monthlyEnvelopes > 40
        ? { name: 'API Intermediate', baseMo: 300, included: 100, overageRate: 4.0 }
        : { name: 'API Starter', baseMo: 50, included: 40, overageRate: 4.5 };

  const dsOverageEnv = Math.max(0, monthlyEnvelopes - dsTier.included);
  const dsOverageMo = round0(dsOverageEnv * dsTier.overageRate);
  const dsTotalMo = dsTier.baseMo + dsOverageMo;
  const dsTotalAnnual = dsTotalMo * 12;

  // signNow API published developer tiers:
  // Starter $84/mo (250 invites/mo), Pro $167/mo (500 invites/mo), Enterprise $250/mo (1,000 invites/mo + HIPAA/bulk); extra ~$1.25/invite
  const snTier =
    raw.needHipaa || monthlyEnvelopes > 500
      ? { name: 'API Enterprise (1,000/mo)', baseMo: 250, included: 1000, overageRate: 1.1 }
      : raw.needBulkSend || monthlyEnvelopes > 250
        ? { name: 'API Pro (500/mo)', baseMo: 167, included: 500, overageRate: 1.25 }
        : { name: 'API Starter (250/mo)', baseMo: 84, included: 250, overageRate: 1.35 };

  const snOverageEnv = Math.max(0, monthlyEnvelopes - snTier.included);
  const snOverageMo = round0(snOverageEnv * snTier.overageRate);
  const snTotalMo = snTier.baseMo + snOverageMo;
  const snTotalAnnual = snTotalMo * 12;

  // Dropbox Sign API published tiers:
  // Essentials $99/mo (50 req/mo), Standard $299/mo (100 req/mo, embedded signing), Extra ~$2.50/req
  const dbTier =
    raw.needEmbeddedSigning || raw.needBulkSend || raw.needHipaa || monthlyEnvelopes > 50
      ? { name: 'API Standard (100/mo)', baseMo: 299, included: 100, overageRate: 2.5 }
      : { name: 'API Essentials (50/mo)', baseMo: 99, included: 50, overageRate: 2.5 };

  const dbOverageEnv = Math.max(0, monthlyEnvelopes - dbTier.included);
  const dbOverageMo = round0(dbOverageEnv * dbTier.overageRate);
  const dbTotalMo = dbTier.baseMo + dbOverageMo;
  const dbTotalAnnual = dbTotalMo * 12;

  const rows: ApiProviderRow[] = [
    {
      id: 'docusign-api',
      vendor: 'DocuSign API',
      tierName: dsTier.name,
      affiliateSlug: 'docusign-standard',
      ctaLabel: 'View DocuSign API →',
      includedMonthlyEnvelopes: dsTier.included,
      baseMonthlyUsd: dsTier.baseMo,
      overageEnvelopesMo: dsOverageEnv,
      overageRateUsd: dsTier.overageRate,
      overageMonthlyUsd: dsOverageMo,
      totalMonthlyUsd: dsTotalMo,
      totalAnnualUsd: dsTotalAnnual,
      costPerEnvelopeUsd: round2(dsTotalMo / monthlyEnvelopes),
      savingsVsDocuSignAnnualUsd: 0,
      tradeOff: 'Strict 100 env/mo ceiling on web API plans forces Enterprise sales negotiation at scale.',
    },
    {
      id: 'signnow-api',
      vendor: 'signNow API',
      tierName: snTier.name,
      affiliateSlug: 'signnow-business',
      ctaLabel: 'Check signNow API →',
      includedMonthlyEnvelopes: snTier.included,
      baseMonthlyUsd: snTier.baseMo,
      overageEnvelopesMo: snOverageEnv,
      overageRateUsd: snTier.overageRate,
      overageMonthlyUsd: snOverageMo,
      totalMonthlyUsd: snTotalMo,
      totalAnnualUsd: snTotalAnnual,
      costPerEnvelopeUsd: round2(snTotalMo / monthlyEnvelopes),
      savingsVsDocuSignAnnualUsd: dsTotalAnnual - snTotalAnnual,
      tradeOff: 'Smaller third-party SDK ecosystem than DocuSign, though REST webhooks and embedded signing are included.',
    },
    {
      id: 'dropbox-sign-api',
      vendor: 'Dropbox Sign API',
      tierName: dbTier.name,
      affiliateSlug: 'dropbox-sign',
      ctaLabel: 'View Dropbox Sign API →',
      includedMonthlyEnvelopes: dbTier.included,
      baseMonthlyUsd: dbTier.baseMo,
      overageEnvelopesMo: dbOverageEnv,
      overageRateUsd: dbTier.overageRate,
      overageMonthlyUsd: dbOverageMo,
      totalMonthlyUsd: dbTotalMo,
      totalAnnualUsd: dbTotalAnnual,
      costPerEnvelopeUsd: round2(dbTotalMo / monthlyEnvelopes),
      savingsVsDocuSignAnnualUsd: dsTotalAnnual - dbTotalAnnual,
      tradeOff: 'Clean developer docs and embedded iframe, but base 100/mo allowance costs more per extra envelope than signNow.',
    },
  ];

  const bestApiProvider = [...rows].sort((a, b) => a.totalAnnualUsd - b.totalAnnualUsd)[0];

  return {
    monthlyEnvelopes,
    annualEnvelopes,
    rows,
    bestApiProvider,
  };
}

/**
 * Sub-Tool 3: Standalone PDF Editor + eSign Stack vs All-in-One Bundle
 */
export function calculatePdfBundleSavings(raw: PdfBundleInput): PdfBundleResult {
  const seats = Math.round(clamp(raw.seats, 1, 100));
  const annualEnvelopes = Math.round(clamp(raw.annualEnvelopes, 50, 10000));

  const pdfRates: Record<PdfBundleInput['currentPdfTool'], number> = {
    'acrobat-pro': 19.99,
    'acrobat-standard': 12.99,
    foxit: 10.99,
    none: 0,
  };
  const esignRates: Record<PdfBundleInput['currentEsignTool'], { mo: number; cap: number | null; overage: number }> = {
    'docusign-standard': { mo: 25, cap: 100, overage: 5.5 },
    'docusign-business-pro': { mo: 40, cap: 100, overage: 5.5 },
    'dropbox-sign-standard': { mo: 25, cap: null, overage: 0 },
  };

  const pdfMo = pdfRates[raw.currentPdfTool] ?? 19.99;
  const esignSpec = esignRates[raw.currentEsignTool] ?? esignRates['docusign-standard'];

  const currentPdfAnnualUsd = round0(seats * pdfMo * 12);
  const currentEsignBaseAnnualUsd = round0(seats * esignSpec.mo * 12);
  const pooledExcess = esignSpec.cap ? Math.max(0, annualEnvelopes - seats * esignSpec.cap) : 0;
  const currentEsignOverageAnnualUsd = round0(pooledExcess * esignSpec.overage);
  const currentStackTotalAnnualUsd = currentPdfAnnualUsd + currentEsignBaseAnnualUsd + currentEsignOverageAnnualUsd;

  const makeBundle = (
    id: string,
    label: string,
    affiliateSlug: string,
    ctaLabel: string,
    annualCostUsd: number,
    tradeOff: string
  ): PdfBundleOption => {
    const annualSavingsUsd = currentStackTotalAnnualUsd - annualCostUsd;
    return {
      id,
      label,
      affiliateSlug,
      ctaLabel,
      annualCostUsd,
      perSeatMoUsd: round2(annualCostUsd / (seats * 12)),
      annualSavingsUsd,
      threeYearSavingsUsd: round0(annualSavingsUsd * 3),
      tradeOff,
    };
  };

  const options: PdfBundleOption[] = [
    makeBundle(
      'dochub-pro',
      'DocHub Pro (PDF Editor + Unlimited Web eSign)',
      'dochub-pro',
      'Try DocHub Pro →',
      round0(seats * 8 * 12),
      'Browser-first editing; keep Acrobat only if you need print preflight or Bates numbering.'
    ),
    makeBundle(
      'pdffiller-plus',
      'pdfFiller Plus (Fillable Legal PDFs + eSign)',
      'pdffiller-plus',
      'Check pdfFiller →',
      round0(seats * 12 * 12),
      'Strongest for converting static forms to fillable packets; lock annual billing for $12/seat.'
    ),
    makeBundle(
      'pdffiller-premium',
      'pdfFiller Premium (PDF Editor + signNow + Legal Forms)',
      'pdffiller-plus',
      'Compare pdfFiller Premium →',
      round0(seats * 15 * 12),
      'Adds USLegal forms library and signNow templates; heavier UI for simple signing.'
    ),
    makeBundle(
      'airslate-workflow',
      'airSlate WorkFlow Growth (PDF + CRM Bots + eSign)',
      'airslate-workflow',
      'Explore airSlate →',
      round0((399 + Math.max(0, seats - 20) * 20) * 12 + Math.max(0, annualEnvelopes - 6000) * 0.75),
      'Flat team bundle wins once you cross 12+ seats needing automated document generation.'
    ),
  ];

  const bestOption = [...options].sort((a, b) => a.annualCostUsd - b.annualCostUsd)[0];

  return {
    seats,
    annualEnvelopes,
    currentPdfAnnualUsd,
    currentEsignBaseAnnualUsd,
    currentEsignOverageAnnualUsd,
    currentStackTotalAnnualUsd,
    options,
    bestOption,
  };
}
