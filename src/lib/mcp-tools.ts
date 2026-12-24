import type { McpToolDef } from '@mf/core/functions/api/_mcp';
import {
  calculateOverageDiff,
  calculateEnvelopeOverage,
  calculateApiCost,
  calculatePdfBundleSavings,
  type BillingCycle,
  type PdfBundleInput,
} from './esign-engine';
import { ESIGN_PLANS } from './plans-data';

export const SITE_MCP_QUERIES: string[] = [
  'eSignature envelope overage and seat cost calculator DocuSign vs signNow',
  'DocuSign 100 envelope limit per seat skew overage penalty estimator',
  'embedded eSignature API cost calculator DocuSign vs signNow vs Dropbox Sign',
  'standalone PDF editor plus eSign stack vs DocHub and pdfFiller bundle calculator',
  '14 eSignature plans pricing caps and overage fee comparison chart',
];

export const SITE_MCP_TOOLS: McpToolDef[] = [
  {
    name: 'calculate_esignature_overage_diff',
    description:
      'Compare annual and 3-year eSignature costs across DocuSign (Standard / Business Pro with 100-envelope cap overages), signNow, airSlate WorkFlow, DocHub Pro, and pdfFiller based on seat count, annual envelopes, heaviest-sender skew %, and PDF/workflow toggles.',
    inputSchema: {
      type: 'object',
      properties: {
        seats: { type: 'number', description: 'Team seat count (1 to 100, e.g. 5).' },
        annualEnvelopes: { type: 'number', description: 'Total annual envelopes sent by the team (50 to 15000, e.g. 900).' },
        heaviestSenderSharePct: {
          type: 'number',
          description: 'Percentage of total envelopes sent by the single busiest power user (10 to 100, default 45).',
        },
        billing: { type: 'string', enum: ['annual', 'monthly'], description: 'Billing cadence (default annual).' },
        needPdfEditing: { type: 'boolean', description: 'Include standalone PDF editor cost for eSign-only vendors (default false).' },
        needTemplates: { type: 'boolean', description: 'Require reusable templates (default true).' },
        needWorkflow: { type: 'boolean', description: 'Require multi-step workflow automation / bulk send (default false).' },
        overageRateUsd: { type: 'number', description: 'DocuSign per-envelope overage estimate between $4.50 and $7.00 (default 5.50).' },
      },
      required: ['seats', 'annualEnvelopes'],
    },
    handler: async (args: Record<string, unknown>) => {
      return calculateOverageDiff({
        seats: Number(args.seats),
        annualEnvelopes: Number(args.annualEnvelopes),
        heaviestSenderSharePct: args.heaviestSenderSharePct !== undefined ? Number(args.heaviestSenderSharePct) : 45,
        billing: (String(args.billing || 'annual') === 'monthly' ? 'monthly' : 'annual') as BillingCycle,
        needPdfEditing: Boolean(args.needPdfEditing),
        needTemplates: args.needTemplates !== undefined ? Boolean(args.needTemplates) : true,
        needWorkflow: Boolean(args.needWorkflow),
        overageRateUsd: args.overageRateUsd !== undefined ? Number(args.overageRateUsd) : 5.5,
      });
    },
  },
  {
    name: 'calculate_docusign_envelope_overage',
    description:
      'Estimate DocuSign 100-envelope/user/yr overage penalties ($4.50-$7.00/envelope), per-seat skew penalty delta vs pooled allowance, effective cost per envelope, and annual savings from switching to signNow.',
    inputSchema: {
      type: 'object',
      properties: {
        seats: { type: 'number', description: 'Licensed DocuSign seats (1 to 100).' },
        annualEnvelopes: { type: 'number', description: 'Annual envelopes sent across the account (50 to 20000).' },
        heaviestSenderSharePct: { type: 'number', description: 'Share % sent by top sender (default 45).' },
        planTier: { type: 'string', enum: ['standard', 'business_pro'], description: 'DocuSign tier (default standard).' },
        billing: { type: 'string', enum: ['annual', 'monthly'], description: 'Billing cycle (default annual).' },
        overageRateUsd: { type: 'number', description: 'Overage fee per extra envelope (4.5 to 7.0, default 5.5).' },
        poolingEnabled: { type: 'boolean', description: 'Whether Enterprise team envelope pooling is contracted (default false).' },
      },
      required: ['seats', 'annualEnvelopes'],
    },
    handler: async (args: Record<string, unknown>) => {
      return calculateEnvelopeOverage({
        seats: Number(args.seats),
        annualEnvelopes: Number(args.annualEnvelopes),
        heaviestSenderSharePct: args.heaviestSenderSharePct !== undefined ? Number(args.heaviestSenderSharePct) : 45,
        planTier: String(args.planTier) === 'business_pro' ? 'business_pro' : 'standard',
        billing: (String(args.billing || 'annual') === 'monthly' ? 'monthly' : 'annual') as BillingCycle,
        overageRateUsd: args.overageRateUsd !== undefined ? Number(args.overageRateUsd) : 5.5,
        poolingEnabled: Boolean(args.poolingEnabled),
      });
    },
  },
  {
    name: 'calculate_esignature_api_cost',
    description:
      'Compare monthly and annual embedded eSignature API costs across DocuSign API, signNow API, and Dropbox Sign API for a given monthly envelope volume and feature set.',
    inputSchema: {
      type: 'object',
      properties: {
        monthlyEnvelopes: { type: 'number', description: 'API envelopes sent per month (20 to 10000).' },
        needEmbeddedSigning: { type: 'boolean', description: 'Require in-app embedded signing iframe (default true).' },
        needBulkSend: { type: 'boolean', description: 'Require bulk send / webhook connect tier (default false).' },
        needHipaa: { type: 'boolean', description: 'Require HIPAA BAA eligibility (default false).' },
      },
      required: ['monthlyEnvelopes'],
    },
    handler: async (args: Record<string, unknown>) => {
      return calculateApiCost({
        monthlyEnvelopes: Number(args.monthlyEnvelopes),
        needEmbeddedSigning: args.needEmbeddedSigning !== undefined ? Boolean(args.needEmbeddedSigning) : true,
        needBulkSend: Boolean(args.needBulkSend),
        needHipaa: Boolean(args.needHipaa),
      });
    },
  },
  {
    name: 'calculate_pdf_editor_vs_esign_bundle',
    description:
      'Compare the annual and 3-year cost of paying separately for a standalone PDF editor (Adobe Acrobat Pro/Standard or Foxit) plus DocuSign/Dropbox Sign against all-in-one PDF + eSign bundles (DocHub Pro, pdfFiller, airSlate WorkFlow).',
    inputSchema: {
      type: 'object',
      properties: {
        seats: { type: 'number', description: 'Number of licensed seats (1 to 100).' },
        annualEnvelopes: { type: 'number', description: 'Annual envelopes sent across team (50 to 10000).' },
        currentPdfTool: {
          type: 'string',
          enum: ['acrobat-pro', 'acrobat-standard', 'foxit', 'none'],
          description: 'Current standalone PDF editor (default acrobat-pro).',
        },
        currentEsignTool: {
          type: 'string',
          enum: ['docusign-standard', 'docusign-business-pro', 'dropbox-sign-standard'],
          description: 'Current standalone eSign platform (default docusign-standard).',
        },
      },
      required: ['seats', 'annualEnvelopes'],
    },
    handler: async (args: Record<string, unknown>) => {
      return calculatePdfBundleSavings({
        seats: Number(args.seats),
        annualEnvelopes: Number(args.annualEnvelopes),
        currentPdfTool: (String(args.currentPdfTool || 'acrobat-pro') as PdfBundleInput['currentPdfTool']),
        currentEsignTool: (String(args.currentEsignTool || 'docusign-standard') as PdfBundleInput['currentEsignTool']),
      });
    },
  },
  {
    name: 'list_esignature_plans_dataset',
    description:
      'Return the verified 14-plan eSignature pricing, envelope cap, overage rate, and honest trade-off specification table across 8 major providers.',
    inputSchema: {
      type: 'object',
      properties: {
        vendor: { type: 'string', description: 'Optional vendor filter (e.g. DocuSign, signNow, DocHub, pdfFiller).' },
      },
    },
    handler: async (args: Record<string, unknown>) => {
      const q = String(args.vendor || '').trim().toLowerCase();
      const filtered = q ? ESIGN_PLANS.filter((p) => p.vendor.toLowerCase().includes(q)) : ESIGN_PLANS;
      return { count: filtered.length, plans: filtered };
    },
  },
];
