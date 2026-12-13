# Tech Palm Beaches

Source for **[techpalmbeaches.com](https://techpalmbeaches.com)**: a landing site and marketplace for custom AI agents, skills, MCP connectors and tools. Consulting in South Florida and Northern California, remote worldwide. Part of the Capitol CoDesign family alongside Web Palm Beaches and Grand Strand Digital.

- **Stack:** [Astro](https://astro.build) static site, plain CSS, one small PHP endpoint for the contact form
- **Hosting:** SiteGround (`public_html` for techpalmbeaches.com)
- **Deploys:** every push to `main` builds and publishes automatically via GitHub Actions

## Everyday tasks

| I want to... | Do this |
|---|---|
| Edit prices, wording, visibility (no code) | Use the dashboard at `/admin/` (see `docs/admin-dashboard.md`) |
| Add a marketplace listing | Copy `docs/product-template.md` to `src/content/products/<url-slug>.md`, fill it in, push |
| Sell a listing online | Create a Stripe Payment Link and paste it as `stripeLink:` in the listing |
| Hide a listing | Set `draft: true` |
| Change regions or brand family | Edit `src/data/site.ts` |
| Change public NAP, awards, reviews, clients | Edit via the marketing dashboard Profile module (see below), or hand-edit `data/business-profile.json` |
| Edit FAQ questions and answers | Edit `src/data/faq.ts` (mark `home: true` to show one on the homepage) |
| Change colours or type | Edit the tokens at the top of `src/styles/global.css` |
| Publish | Merge or push to `main`. Watch the **Actions** tab |

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs dist/
```

Requires Node 22 (see `.nvmrc`).

## Project layout

```
data/
  business-profile.json   published NAP / proof facts (dashboard Publish target)
src/
  content/products/   one Markdown file per marketplace listing
  content.config.ts   listing fields and validation
  data/site.ts        site name, nav, regions, sister brands (email/phone from profile)
  data/businessProfile.ts  typed import + helpers for the JSON above
  layouts/Base.astro  <head>, SEO, schema.org, header, footer
  components/         Header, Footer, ProductCard, CtaBand, BusinessProof, Icon, Logo
  pages/              routes (marketplace/[slug], locations/[region], admin/, ...)
  scripts/admin.ts    admin dashboard app
  styles/global.css   design system
public/
  .htaccess           HTTPS, trailing slashes, security and cache headers
  api/contact.php     contact form mailer (reads api/config.php on the server)
  api/admin.php       admin dashboard API (commits listing edits to GitHub)
.github/workflows/deploy.yml   build + rsync to SiteGround
docs/                deployment setup, listing template, roadmap
```

See `AGENTS.md` for conventions that AI assistants should follow, and `docs/deployment.md` for the one-time SiteGround setup.

## Business profile (NAP and proof)

Public address, phone, email, Google Business Profile URL, awards, permissioned reviews and client names live in **`data/business-profile.json`**. Astro imports that file at **build time** (see `src/data/businessProfile.ts` and `src/layouts/Base.astro`). Values are baked into HTML and JSON-LD (`ProfessionalService` / LocalBusiness-style `address`, `telephone`, `email`, `award`, `review`, `sameAs`). There is no client-side fetch of this file.

Empty fields are omitted from the page and schema so nothing blank or invented is shown. Reviews and clients only render when `permissionGranted` is `true`.

### How the marketing dashboard updates it

1. In the [GM marketing dashboard](https://github.com/oaklandunited/gm-marketing-dashboard), open the **Profile** module for Tech Palm Beaches.
2. Edit drafts (saved in the browser). Only publish facts you are ready to show publicly; mark review/client permission before publish.
3. Click **Publish to site**. The dashboard API opens a PR on this repo that updates `data/business-profile.json` (branch like `business-profile/v{N}-…`, title `chore: update business profile v{N}`).
4. Review and merge that PR into `main`. The usual deploy workflow rebuilds the site so the new facts appear in HTML and schema.

Hand-edits to `data/business-profile.json` on a branch work the same way for one-off fixes. Keep `schemaVersion: 1` and the field shape described in the dashboard design doc.

## Microsoft Clarity (analytics)

Session analytics via Microsoft Clarity, loaded only after visitor consent.

- **Project ID:** `zrfhj2splw`, defined once as `CLARITY_PROJECT_ID` in [`public/js/clarity-consent.js`](public/js/clarity-consent.js).
- **Consent:** Public pages load that shared script from `Base.astro`. First visit shows an Accept / Decline bar (with a Learn more link to `/privacy/`). The choice is stored in `localStorage` under `tpb-analytics-consent`. Clarity’s tag and Consent API (`consentv2`) run only after Accept (`analytics_Storage` granted, `ad_Storage` denied). Global Privacy Control and Do Not Track skip the tag. Forms that collect visitor details use `data-clarity-mask`. The privacy page has a Reset cookie choice control.
- **Insights:** [clarity.microsoft.com](https://clarity.microsoft.com) → project **zrfhj2splw**.
- **Headers:** This deploy uses SiteGround/`public/.htaccess` security headers. There is no Content-Security-Policy today; if one is added later, allow `https://www.clarity.ms`, `https://*.clarity.ms`, and `https://c.bing.com` for scripts and network calls.

