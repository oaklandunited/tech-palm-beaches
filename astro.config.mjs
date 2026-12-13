// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://techpalmbeaches.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // /quantum/ is the primary post-quantum hub; retire the overlapping URL.
  redirects: {
    '/quantum-ready': '/quantum/',
    '/quantum-ready/': '/quantum/',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(thank-you|404|admin|quantum-ready)\/?$/.test(page),
    }),
  ],
});
