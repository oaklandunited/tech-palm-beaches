import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each marketplace listing is one Markdown file in src/content/products/.
// The file name becomes the URL: src/content/products/lead-intake-agent.md -> /marketplace/lead-intake-agent/
const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(['agent', 'skill', 'tool', 'integration', 'service']),
    summary: z.string().max(220),
    // Price shown as "From $X". Leave out to show "Custom quote".
    priceFrom: z.number().int().positive().optional(),
    priceNote: z.string().optional(), // e.g. "setup + $149/mo"
    // Stripe Payment Link. If present, the card shows "Buy now"; otherwise "Request this build".
    stripeLink: z.string().url().optional(),
    delivery: z.string(), // e.g. "Done for you in 2 to 3 weeks"
    platforms: z.array(z.string()).default([]),
    outcomes: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    // draft: true hides a listing from the production build.
    draft: z.boolean().default(false),
    // Optional search overrides. seoTitle replaces the title in the browser tab and search results
    // (the site name is added after it, so keep it to 40 characters). seoDescription replaces the
    // summary as the search snippet. subtitle shows under the page heading.
    seoTitle: z.string().max(40).optional(),
    seoDescription: z.string().max(155).optional(),
    subtitle: z.string().max(120).optional(),
  }),
});

// Build-log / field notes. Educational posts only; no invented client metrics.
const buildLog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/build-log' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(220),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    seoTitle: z.string().max(60).optional(),
    seoDescription: z.string().max(155).optional(),
  }),
});

export const collections = { products, 'build-log': buildLog };
