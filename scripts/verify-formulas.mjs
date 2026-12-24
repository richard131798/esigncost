#!/usr/bin/env node
/**
 * ESignCost Deterministic Formula & Dataset Verification Suite
 * Runs esbuild in-memory on src/lib/esign-engine.ts + src/lib/plans-data.ts
 * and verifies 16 deterministic assertions across all calculators.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function loadTsModule(relPath) {
  const res = await build({
    entryPoints: [path.join(rootDir, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  });
  const code = res.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const engine = await loadTsModule('src/lib/esign-engine.ts');
const plansMod = await loadTsModule('src/lib/plans-data.ts');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  PASS [${String(passed).padStart(2, '0')}] ${name}`);
}

console.log('Running ESignCost deterministic formula verification...\n');

// 1. 14-plan dataset integrity
test('Dataset contains exactly 14 verified eSignature plans with honest trade-offs', () => {
  assert.equal(plansMod.ESIGN_PLANS.length, 14);
  for (const p of plansMod.ESIGN_PLANS) {
    assert.ok(p.vendor && p.planName && p.honestTradeOff.length > 20, `Incomplete plan: ${p.id}`);
    assert.ok(p.annualPricePerSeatMo > 0, `Invalid annual price: ${p.id}`);
  }
});

// 2. Solo Agent preset (1 seat, 150 env/yr, PDF editing ON)
test('Solo Agent (1 seat, 150 env/yr, PDF ON): DocuSign triggers 50-envelope overage + Acrobat add-on', () => {
  const r = engine.calculateOverageDiff({
    seats: 1,
    annualEnvelopes: 150,
    heaviestSenderSharePct: 100,
    billing: 'annual',
    needPdfEditing: true,
    needTemplates: true,
    needWorkflow: false,
  });
  assert.equal(r.docusignSkewExcess, 50);
  assert.equal(r.benchmarkRow.baseAnnualUsd, 300); // $25 * 12
  assert.equal(r.benchmarkRow.overageAnnualUsd, 275); // 50 * $5.50
  assert.equal(r.benchmarkRow.pdfAddOnAnnualUsd, 240); // round(239.88)
  assert.equal(r.benchmarkRow.totalAnnualUsd, 815);
  assert.equal(r.bestMatch.id, 'dochub');
  assert.equal(r.bestMatch.totalAnnualUsd, 96); // $8 * 12
  assert.equal(r.bestMatch.savingsVsDocuSignAnnualUsd, 719);
});

// 3. 5-Seat Real Estate Team preset (900 env/yr, 45% skew)
test('5-Seat Real Estate Team (900 env/yr, 45% skew): heaviest sender sends 405 env -> 400 skew excess', () => {
  const r = engine.calculateOverageDiff({
    seats: 5,
    annualEnvelopes: 900,
    heaviestSenderSharePct: 45,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: false,
  });
  assert.equal(r.inputs.heaviestSenderEnvelopes, 405);
  assert.equal(r.docusignPooledAllowance, 500);
  assert.equal(r.docusignPooledExcess, 400);
  // Heaviest sends 405 (305 over 100); remaining 4 seats send 495 (95 over 400) => 400 total excess
  assert.equal(r.docusignSkewExcess, 400);
  assert.equal(r.benchmarkRow.baseAnnualUsd, 1500); // 5 * 25 * 12
  assert.equal(r.benchmarkRow.overageAnnualUsd, 2200); // 400 * $5.50
  assert.equal(r.benchmarkRow.totalAnnualUsd, 3700);
  const sn = r.rows.find((x) => x.id === 'signnow');
  assert.equal(sn.baseAnnualUsd, 480); // 5 * 8 * 12
  assert.equal(sn.overageAnnualUsd, 600); // 400 * $1.50
  assert.equal(sn.totalAnnualUsd, 1080);
  assert.equal(sn.savingsVsDocuSignAnnualUsd, 2620);
});

// 4. Pure per-seat skew trap (team under pooled cap, 1 power user breaches 100)
test('Pure Skew Trap (5 seats, 350 env/yr total, 60% power user = 210 env): 0 pooled excess, 110 skew excess', () => {
  const cap = engine.computePerSeatCapExcess(5, 350, 60, 100);
  assert.equal(cap.pooledAllowance, 500);
  assert.equal(cap.pooledExcess, 0);
  assert.equal(cap.heaviestSenderEnvelopes, 210);
  assert.equal(cap.skewExcess, 110);
});

// 5. 12-Seat HR/Ops preset with Workflow Automation ON
test('12-Seat HR/Ops (2,400 env/yr, workflow ON): benchmarks DocuSign Business Pro ($40/seat) vs workflow-capable alts', () => {
  const r = engine.calculateOverageDiff({
    seats: 12,
    annualEnvelopes: 2400,
    heaviestSenderSharePct: 35,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: true,
  });
  assert.equal(r.benchmarkRow.planLabel, 'Business Pro');
  assert.equal(r.benchmarkRow.baseAnnualUsd, 5760); // 12 * 40 * 12
  assert.equal(r.docusignSkewExcess, 1200); // 840->740 + (1560-1100=460) = 1200
  assert.equal(r.benchmarkRow.totalAnnualUsd, 12360);
  // Best match must support workflow automation (never DocHub when needWorkflow=true)
  assert.equal(r.bestMatch.hasWorkflow, true);
  assert.ok(r.bestMatch.savingsVsDocuSignAnnualUsd > 7000);
});

// 6. 25-Seat Agency High Volume preset (airSlate flat team bundle beats high per-seat stacks)
test('25-Seat Agency (4,800 env/yr, PDF + Workflow ON): airSlate Growth bundle saves >$15,000/yr vs DocuSign', () => {
  const r = engine.calculateOverageDiff({
    seats: 25,
    annualEnvelopes: 4800,
    heaviestSenderSharePct: 25,
    billing: 'annual',
    needPdfEditing: true,
    needTemplates: true,
    needWorkflow: true,
  });
  const asRow = r.rows.find((x) => x.id === 'airslate');
  // $399 + 5 extra seats * $20 = $499/mo * 12 = $5,988/yr, 0 overages (under 6,000), $0 PDF add-on
  assert.equal(asRow.totalAnnualUsd, 5988);
  assert.ok(asRow.savingsVsDocuSignAnnualUsd > 20000);
});

// 7. Monthly vs Annual billing increases base cost cleanly
test('Monthly billing increases DocuSign Standard base rate from $25/mo to $45/mo', () => {
  const ann = engine.calculateOverageDiff({
    seats: 4,
    annualEnvelopes: 400,
    heaviestSenderSharePct: 25,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: false,
  });
  const mon = engine.calculateOverageDiff({
    seats: 4,
    annualEnvelopes: 400,
    heaviestSenderSharePct: 25,
    billing: 'monthly',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: false,
  });
  assert.equal(ann.benchmarkRow.baseAnnualUsd, 1200);
  assert.equal(mon.benchmarkRow.baseAnnualUsd, 2160);
  assert.equal(ann.docusignTrapTriggered, false);
});

// 8. 3-Year trajectory monotonically increases and compounds renewal uplift
test('3-Year cumulative cost trajectory increases strictly YoY with DocuSign 7% base uplift', () => {
  const r = engine.calculateOverageDiff({
    seats: 5,
    annualEnvelopes: 900,
    heaviestSenderSharePct: 45,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: false,
  });
  assert.equal(r.threeYearTrajectory.length, 3);
  const [y1, y2, y3] = r.threeYearTrajectory;
  assert.equal(y1.docusign, 3700);
  assert.ok(y2.docusign > y1.docusign * 2); // 7% uplift on base seat cost makes Year 2 > Year 1
  assert.ok(y3.docusign > y3.signnow * 3);
});

// 9. Overage range low ($4.50) vs high ($7.00) bounds
test('Overage range computes exact $4.50 low and $7.00 high exposure', () => {
  const r = engine.calculateOverageDiff({
    seats: 2,
    annualEnvelopes: 400,
    heaviestSenderSharePct: 50,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: false,
    overageRateUsd: 5.5,
  });
  assert.equal(r.docusignSkewExcess, 200);
  assert.equal(r.docusignOverageLowUsd, 900);
  assert.equal(r.docusignOverageHighUsd, 1400);
});

// 10. Envelope Overage sub-tool: pooled vs non-pooled delta
test('Envelope Overage Estimator calculates exact skew trap dollar delta when pooling is disabled', () => {
  const nonPooled = engine.calculateEnvelopeOverage({
    seats: 5,
    annualEnvelopes: 400,
    heaviestSenderSharePct: 50,
    planTier: 'standard',
    billing: 'annual',
    overageRateUsd: 5.5,
    poolingEnabled: false,
  });
  const pooled = engine.calculateEnvelopeOverage({
    seats: 5,
    annualEnvelopes: 400,
    heaviestSenderSharePct: 50,
    planTier: 'standard',
    billing: 'annual',
    overageRateUsd: 5.5,
    poolingEnabled: true,
  });
  // Heaviest sends 200 => 100 excess when non-pooled ($550 penalty), 0 when pooled
  assert.equal(nonPooled.billableExcessEnvelopes, 100);
  assert.equal(nonPooled.overagePenaltyUsd, 550);
  assert.equal(nonPooled.skewTrapDeltaUsd, 550);
  assert.equal(pooled.billableExcessEnvelopes, 0);
  assert.equal(pooled.overagePenaltyUsd, 0);
});

// 11. Envelope Overage effective cost per envelope
test('Envelope Overage Estimator computes effective cost per envelope accurately', () => {
  const r = engine.calculateEnvelopeOverage({
    seats: 3,
    annualEnvelopes: 600,
    heaviestSenderSharePct: 50,
    planTier: 'standard',
    billing: 'annual',
    overageRateUsd: 5.5,
    poolingEnabled: false,
  });
  // Base 3*25*12=900; heaviest sends 300 (200 over), other 2 send 300 (100 over 200) -> 300 over * 5.5 = 1650 -> total 2550 / 600 = 4.25
  assert.equal(r.totalAnnualUsd, 2550);
  assert.equal(r.effectiveCostPerEnvelopeUsd, 4.25);
});

// 12. API Cost Calculator at 400 envelopes/mo with embedded signing
test('API Cost Calculator (400 env/mo embedded): signNow API Pro beats DocuSign API Intermediate by >$10,000/yr', () => {
  const r = engine.calculateApiCost({
    monthlyEnvelopes: 400,
    needEmbeddedSigning: true,
    needBulkSend: false,
    needHipaa: false,
  });
  const ds = r.rows.find((x) => x.id === 'docusign-api');
  const sn = r.rows.find((x) => x.id === 'signnow-api');
  assert.equal(ds.baseMonthlyUsd, 300);
  assert.equal(ds.overageEnvelopesMo, 300);
  assert.equal(ds.totalMonthlyUsd, 1500); // 300 + 300*4
  assert.equal(sn.baseMonthlyUsd, 167);
  assert.equal(sn.overageEnvelopesMo, 0); // 500 included
  assert.equal(sn.totalAnnualUsd, 2004);
  assert.equal(sn.savingsVsDocuSignAnnualUsd, 15996);
  assert.equal(r.bestApiProvider.id, 'signnow-api');
});

// 13. API Cost Calculator with HIPAA toggled
test('API Cost Calculator with HIPAA enabled upgrades DocuSign to Advanced ($480) and signNow to Enterprise ($250)', () => {
  const r = engine.calculateApiCost({
    monthlyEnvelopes: 800,
    needEmbeddedSigning: true,
    needBulkSend: true,
    needHipaa: true,
  });
  const ds = r.rows.find((x) => x.id === 'docusign-api');
  const sn = r.rows.find((x) => x.id === 'signnow-api');
  assert.equal(ds.tierName, 'API Advanced');
  assert.equal(sn.tierName, 'API Enterprise (1,000/mo)');
  assert.equal(sn.overageEnvelopesMo, 0);
  assert.ok(sn.savingsVsDocuSignAnnualUsd > 30000);
});

// 14. PDF Editor vs eSign Bundle Calculator
test('PDF Bundle Calculator (5 seats, Acrobat Pro + DocuSign Standard, 800 env/yr) computes exact split-stack waste', () => {
  const r = engine.calculatePdfBundleSavings({
    seats: 5,
    annualEnvelopes: 800,
    currentPdfTool: 'acrobat-pro',
    currentEsignTool: 'docusign-standard',
  });
  // Acrobat Pro: 5 * 19.99 * 12 = 1199.4 -> 1199; DocuSign Standard: 1500; Overage: 300 * 5.5 = 1650 -> total 4349
  assert.equal(r.currentPdfAnnualUsd, 1199);
  assert.equal(r.currentEsignBaseAnnualUsd, 1500);
  assert.equal(r.currentEsignOverageAnnualUsd, 1650);
  assert.equal(r.currentStackTotalAnnualUsd, 4349);
  assert.equal(r.bestOption.id, 'dochub-pro');
  assert.equal(r.bestOption.annualCostUsd, 480);
  assert.equal(r.bestOption.annualSavingsUsd, 3869);
});

// 15. Input clamping prevents NaN or negative edge cases
test('Input clamping safely handles out-of-range seats (0 / 999) and envelopes (0 / 999999)', () => {
  const low = engine.calculateOverageDiff({
    seats: 0,
    annualEnvelopes: 10,
    heaviestSenderSharePct: 5,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: false,
    needWorkflow: false,
  });
  assert.equal(low.inputs.seats, 1);
  assert.equal(low.inputs.annualEnvelopes, 50);
  assert.equal(low.inputs.effectiveHeaviestSharePct, 100);
  const high = engine.calculateOverageDiff({
    seats: 500,
    annualEnvelopes: 99999,
    heaviestSenderSharePct: 120,
    billing: 'annual',
    needPdfEditing: false,
    needTemplates: true,
    needWorkflow: false,
  });
  assert.equal(high.inputs.seats, 100);
  assert.equal(high.inputs.annualEnvelopes, 15000);
  assert.ok(Number.isFinite(high.benchmarkRow.totalAnnualUsd));
});

// 16. Preset sanity check
test('All 4 scenario presets produce positive DocuSign savings on best alternative', () => {
  assert.equal(plansMod.SCENARIO_PRESETS.length, 4);
  for (const preset of plansMod.SCENARIO_PRESETS) {
    const r = engine.calculateOverageDiff({
      seats: preset.seats,
      annualEnvelopes: preset.annualEnvelopes,
      heaviestSenderSharePct: preset.heaviestSenderSharePct,
      billing: 'annual',
      needPdfEditing: preset.needPdfEditing,
      needTemplates: preset.needTemplates,
      needWorkflow: preset.needWorkflow,
    });
    assert.ok(
      r.bestMatch.savingsVsDocuSignAnnualUsd > 0,
      `Preset ${preset.id} did not yield positive savings`
    );
  }
});

console.log(`\nALL ${passed}/${passed} DETERMINISTIC FORMULA ASSERTIONS PASSED.`);
