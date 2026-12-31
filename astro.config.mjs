// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Every page is generated at build time: `dist/` can be served by any static host.
  site: process.env.PUBLIC_SITE_URL || 'https://subarudev.com',
  output: 'static',
  // `/es` is written as `es.html`, so URLs have no trailing slash.
  build: { format: 'file' },
  trailingSlash: 'never',
  // Languages the site no longer has.
  redirects: { '/pt': '/es', '/ja': '/en' },
  devToolbar: { enabled: false },
});
