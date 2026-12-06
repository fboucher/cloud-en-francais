// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkLegacyPaths from './src/lib/remark-legacy-paths.mjs';

export default defineConfig({
  site: 'https://www.cloudenfrancais.com',
  // "preserve" keeps the old Statiq URLs: posts/xyz.astro -> posts/xyz.html,
  // tags/[tag]/index.astro -> tags/xyz/index.html (served as /tags/xyz).
  build: { format: 'preserve' },
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // Same clean URLs Azure Static Web Apps serves (no ".html").
      serialize: (item) => ({ ...item, url: item.url.replace(/\.html$/, '').replace(/(\/tags\/[^/]+)$/, '$1/') }),
      filter: (page) => !page.endsWith('/404') && !page.endsWith('/404.html'),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkLegacyPaths],
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, wrap: true },
  },
});
