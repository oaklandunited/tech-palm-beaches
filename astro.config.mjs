// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://techpalmbeaches.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      // quantum-ready.astro is a noindex legacy shim; keep it out of the sitemap.
      filter: (page) => !/\/(thank-you|404|admin|quantum-ready)\/?$/.test(page),
    }),
  ],
});
