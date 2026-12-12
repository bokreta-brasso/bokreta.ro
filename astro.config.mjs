import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://bokreta.ro',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
});
