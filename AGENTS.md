# Instructions for AI assistants working on this repo

This repo is edited from several AI platforms (Claude, Claude Code, ChatGPT, Cursor and others). Follow these rules so every tool produces consistent work.

## What this is
Astro static site for techpalmbeaches.com. Pushes to `main` deploy to production on SiteGround automatically. Treat `main` as live.

## Workflow
- For anything beyond a typo, work on a branch and open a pull request. PRs run a build check but do not deploy.
- Run `npm run build` before pushing. A failing build blocks the deploy.
- Never commit secrets. `public/api/config.php` lives only on the server.

## Adding or editing marketplace listings
- The owner also edits listings through the admin dashboard (`/admin/`), which commits straight to `main` with messages starting "Marketplace:". Pull before editing listing files, and keep the frontmatter fields defined in `src/content.config.ts` so the dashboard can read them.
- One file per listing in `src/content/products/`. The file name is the URL slug (lowercase, hyphens).
- Start from `docs/product-template.md`. Fields are validated by `src/content.config.ts`; the build fails on bad data.
- `category` is one of: `agent`, `skill`, `tool`, `integration`, `service`.
- `stripeLink` present = "Buy now" button. Absent = "Request this build". Only paste real Stripe Payment Links (`https://buy.stripe.com/...`).
- Body sections, in order: `## What it does`, `## How we build it` (or `## How it works`), `## What you get`, `## Good fit if`.

## Copy rules (brand voice)
- Plain, confident, specific. Short sentences. Outcomes over buzzwords.
- No em dashes. Use commas, colons or full stops.
- Never describe Gregg as an attorney or lawyer, or imply legal advice. Use "30 years in technology and the legal field".
- Never promise specific savings or results as guarantees. Examples must read as examples.
- Regions: in person in South Florida and Northern California; remote worldwide.
- Sister brands: Capitol CoDesign (parent), Web Palm Beaches, Grand Strand Digital. Tech Palm Beaches is the specialist custom-AI build brand.

## Design rules
- Use tokens in `src/styles/global.css` (`--palm`, `--lagoon`, `--sun`, `--coral`, `--ink*`, `--sand*`). Do not add new colours ad hoc.
- Fonts: Bricolage Grotesque (display), Instrument Sans (body), JetBrains Mono (labels).
- Reuse existing classes: `.section`, `.section--sand`, `.card`, `.grid-3`, `.btn`, `.btn--ghost`, `.eyebrow`, `.lede`.
- Keep pages accessible: one `h1`, ordered headings, alt text, visible focus.

## Do not
- Do not change `.github/workflows/deploy.yml` excludes or enable `--delete` without the owner's approval.
- Do not add a CMS, database or framework (React, Tailwind) without discussing it first.
