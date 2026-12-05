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
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [remarkLegacyPaths],
    shikiConfig: { theme: 'github-light', wrap: true },
  },
});
