# CivicDataForge for n8n

Run 12 [CivicDataForge tools](https://apify.com/civicdataforge) from a self-hosted n8n workflow. Check citations, follow contract amendments or track a competitor’s ads. Each result becomes an item you can route to a spreadsheet, alert or review queue.

[CivicDataForge](https://civicdataforge.steellantern.com/) is a [Steel Lantern](https://steellantern.com/) product. For **short-term rental permits**, use [CivicDataForge Rental Permits](https://github.com/steel-lantern/n8n-nodes-civicdataforge-permits) instead. The building permit operation below is for construction leads.

**Before running:** Installation does not include Apify usage. Check the linked Actor’s pricing before you run it. The node sends a separate request for every incoming item. Start with one item and review the result before scheduling a batch.

## Resources & Operations

| Resource | Operation | Backing Actor |
|---|---|---|
| **Ad Intelligence** | Google Ads Transparency | [google-ads-transparency-all-in](https://apify.com/civicdataforge/google-ads-transparency-all-in) |
| **Ad Intelligence** | LinkedIn Ad Library | [linkedin-ad-change-watch](https://apify.com/civicdataforge/linkedin-ad-change-watch) |
| **Ad Intelligence** | Shortform Video Transcripts | [shortform-video-transcript-extractor](https://apify.com/civicdataforge/shortform-video-transcript-extractor) |
| **E-Commerce & App** | Amazon Review Defect Audit | [amazon-review-defect-alerts](https://apify.com/civicdataforge/amazon-review-defect-alerts) |
| **E-Commerce & App** | Mobile App Release Bugs | [mobile-release-incident-feed](https://apify.com/civicdataforge/mobile-release-incident-feed) |
| **E-Commerce & App** | Retail Price & Stock Watch | [retail-price-stock-watch](https://apify.com/civicdataforge/retail-price-stock-watch) |
| **Lead Generation** | ATS Jobs Scraper | [job-feed-cleanup](https://apify.com/civicdataforge/job-feed-cleanup) |
| **Lead Generation** | Bulk Email Verifier | [bulk-email-verifier-deliverability](https://apify.com/civicdataforge/bulk-email-verifier-deliverability) |
| **Lead Generation** | Reddit Buying-Intent Leads | [reddit-buying-intent-fast-scraper](https://apify.com/civicdataforge/reddit-buying-intent-fast-scraper) |
| **Public Records & AI QA** | AI Citation QA | [ai-citation-qa](https://apify.com/civicdataforge/ai-citation-qa) |
| **Public Records & AI QA** | Government RFP Tracker | [rfp-amendment-alerts](https://apify.com/civicdataforge/rfp-amendment-alerts) |
| **Public Records & AI QA** | US Building Permit Leads | [permit-milestone-leads](https://apify.com/civicdataforge/permit-milestone-leads) |

## Installation

### Self-Hosted n8n
1. Open **Settings → Community Nodes** in your n8n instance.
2. Select **Install** and enter `n8n-nodes-civicdataforge`.
3. Restart or reload the editor if prompted.

### Credential Setup
1. Create a free or paid Apify account at [apify.com](https://apify.com) and copy your personal API token from **Settings → Integrations**.
2. In n8n, create a new **CivicDataForge API** credential and paste your token into **Apify API Token**.
3. Click **Test** — n8n verifies the token with a read-only `GET https://api.apify.com/v2/users/me` request.

## First run: check one citation

1. Connect a Manual Trigger to **CivicDataForge** and select your saved credential.
2. Choose **Public Records & AI QA** → **AI Citation QA**.
3. Enter `https://steellantern.com/` in **Cited URLs**. Set **Expected Claim Terms** to `Steel Lantern`.
4. Execute the node once. Inspect the returned rows for the URL, response status and any redirect before forwarding the result. Finding a term does not prove a claim.

Keep your token in n8n credentials, never in a prompt or exported workflow. If a run times out, check your Apify run history before retrying to avoid a second billable request.

## AI Agent Tool Usage

This node sets `usableAsTool: true`, so you can attach **CivicDataForge** directly as a tool to any n8n AI Agent node alongside your workflows.

## Stateful Watchlists

Operations that support change-tracking (`Amazon Review Defect Audit`, `ATS Jobs Scraper`, `LinkedIn Ad Library`, `Reddit Buying-Intent Leads`, `Retail Price & Stock Watch`, and `Government RFP Tracker`) accept a **Watchlist Name**. Reuse the same watchlist name across scheduled n8n runs to track deltas, detect spikes, and avoid duplicate exports.

## Development & Verification

This package has **zero runtime dependencies** (`peerDependencies: { "n8n-workflow": "*" }`) and publishes from GitHub Actions with npm SLSA `--provenance` attestation.

```bash
npm ci --ignore-scripts
npm run typecheck
npm run build
npm test
npm run lint
```

## License

MIT — see [LICENSE](LICENSE).
