# CivicDataForge for n8n

Get official US government records in an n8n workflow: contractors, trucking companies, building permits, government bids, distressed property, inspections and sanctions lists.

[CivicDataForge](https://civicdataforge.steellantern.com/) is a [Steel Lantern](https://steellantern.com/) product. The site has [a page for each product](https://civicdataforge.steellantern.com/#records) with real rows and its price. To check whether one address has a **short-term rental permit**, use [CivicDataForge Rental Permits](https://github.com/steel-lantern/n8n-nodes-civicdataforge-permits) instead.

**Upgrading from 0.2.1 or older?** The products behind those versions are gone. Delete the old step, add the CivicDataForge node again and pick a product. An old step stops with that message and charges nothing.

## Products

| Product | What you get | On Apify |
|---|---|---|
| Building Permits | New permits with contractor, project value, trade and address | [Fields and price](https://apify.com/civicdataforge/building-permits-scraper) |
| Child Care Centers | License files of 15 states | [Fields and price](https://apify.com/civicdataforge/multistate-childcare-licensing) |
| Contractor Licenses | Check licenses in 14 states and New York City, or list licensed contractors | [Fields and price](https://apify.com/civicdataforge/contractor-license-lookup) |
| Distressed Property | Unpaid tax, foreclosure, vacant and code violation records with the owner | [Fields and price](https://apify.com/civicdataforge/property-violations) |
| EPA Facilities | Violations, penalties and inspections | [Fields and price](https://apify.com/civicdataforge/epa-echo-facility-compliance) |
| Florida Vacation Rental Licenses | State licenses joined to county tax rolls | [Fields and price](https://apify.com/civicdataforge/fl-dbpr-vacation-rentals) |
| Government Contracts and Bids | SAM.gov, state, city and school bids, and federal grants | [Fields and price](https://apify.com/civicdataforge/sam-gov-bids-scraper) |
| Healthcare Exclusions | Names against the OIG and New York Medicaid lists. A person must review each match | [Fields and price](https://apify.com/civicdataforge/leie-exclusion-screening) |
| New York City Film Permits | Shoots by borough, ZIP, street and date | [Fields and price](https://apify.com/civicdataforge/nyc-film-permits) |
| Restaurants | New openings and failed health inspections | [Fields and price](https://apify.com/civicdataforge/restaurant-inspection-scores) |
| Sanctions Check | Names against US, UK and EU lists. A person must review each match | [Fields and price](https://apify.com/civicdataforge/cross-border-restricted-party-evidence) |
| Short-Term Rental Permits | Rental owners and managers from official permit lists | [Fields and price](https://apify.com/civicdataforge/str-permit-registry) |
| Texas Child Care | Licensed operations with contacts and inspections | [Fields and price](https://apify.com/civicdataforge/texas-childcare-licensing) |
| Trucking Companies and Brokers | Check carriers by USDOT, MC number or name, or list them by insurance and license events | [Fields and price](https://apify.com/civicdataforge/fmcsa-carrier-authority-leads) |
| West Hollywood Film Permits | Productions with company, date and street | [Fields and price](https://apify.com/civicdataforge/la-film-permits) |

## Installation

The node installs from npm in a self-hosted n8n and needs an Apify token.

### Self-Hosted n8n
1. Open **Settings → Community Nodes** in your n8n instance.
2. Select **Install** and enter `n8n-nodes-civicdataforge`.
3. Restart or reload the editor if prompted.

### Credential Setup
1. Create a free or paid Apify account at [apify.com](https://apify.com) and copy your personal API token from **Settings → Integrations**.
2. In n8n, create a new **CivicDataForge API** credential and paste your token into **Apify API Token**.
3. Click **Test** — n8n verifies the token with a read-only `GET https://api.apify.com/v2/users/me` request.

## First run

1. Connect a Manual Trigger to **CivicDataForge** and select your saved credential.
2. Pick a **Product**. **Filters** opens with an example that works.
3. Set **Limit** to 5.
4. Execute the node and look at the rows.

You pay Apify for the results you get. **Limit** sets how many you buy in one run. **Spending Limit (USD)** is optional and off at 0; if you set it, the run stops there. The node starts one run for every incoming item, so start with one item. Keep your token in n8n credentials, never in a prompt or an exported workflow. A run may take up to 280 seconds. If it times out, look at your Apify run history before you retry.

## Filters

**Filters** is the product's own input as JSON. The Input tab on its Apify page lists every field. **Limit** sets the number of results for you, so leave that field out.

## AI Agent tool

This node sets `usableAsTool: true`, so you can attach **CivicDataForge** as a tool to an n8n AI Agent.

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
