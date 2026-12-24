# ESignCost

Calculate DocuSign 100-envelope overage fees and compare real 3-year team costs across signNow, airSlate, DocHub, and pdfFiller.

**Live Web App:** [https://esigncost.com/](https://esigncost.com/)

## Key Highlights
- **Free & Browser-First**: Runs directly in the browser with zero signup required.
- **Fast Edge Delivery**: Built with Astro static generation and Cloudflare Workers.
- **Read-Only MCP Server**: Exposes a public Streamable HTTP Model Context Protocol endpoint at `https://esigncost.com/mcp` (server card: `https://esigncost.com/mcp/server-card`).

## Local Development
```bash
npm install
npm run dev
npm run build
```

## Configuration
Copy `wrangler.toml` / `wrangler.jsonc` placeholders (`YOUR_CLOUDFLARE_ACCOUNT_ID`, `YOUR_D1_DATABASE_ID`) to your own Cloudflare account before deploying.

---
Website: https://esigncost.com/
