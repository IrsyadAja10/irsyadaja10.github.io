import { defineConfig } from 'astro/config';

// The address of the site. The social preview image, the canonical links and the
// sitemap need it. Set SITE_URL when you build for another address.
const site = process.env.SITE_URL ?? 'https://justindcosta.github.io';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  // The styles are small, so they go in the page and nothing blocks the first paint.
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // Rewrites newer CSS, such as light-dark(), for browsers from 2022 onwards.
  vite: { build: { cssTarget: ['chrome107', 'edge107', 'firefox104', 'safari16'] } },
});
