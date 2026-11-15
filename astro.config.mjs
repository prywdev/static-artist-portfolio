// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { DEFAULT_LOCALE, LOCALES } from './src/i18n/routes.ts';

/**
 * The canonical origin. Comes from the environment so no domain is hardcoded;
 * the fallback only exists so `astro build` works before a domain is assigned.
 */
const site = process.env.PUBLIC_SITE_URL ?? 'https://artist-portfolio.pages.dev';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',

  // Keeps every stylesheet external so the CSP can stay `style-src 'self'`
  // without needing 'unsafe-inline'. See public/_headers.
  build: {
    inlineStylesheets: 'never',
  },

  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...LOCALES],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },

  image: {
    // Only local images are used; no remote patterns are allowed on purpose.
    responsiveStyles: true,
    layout: 'constrained',
  },

  integrations: [
    sitemap({
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: Object.fromEntries(LOCALES.map((l) => [l, l])),
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    // Forces every bundled script to its own file instead of being inlined,
    // so the CSP can stay `script-src 'self'` with no hashes or 'unsafe-inline'.
    build: {
      assetsInlineLimit: 0,
    },
    resolve: {
      alias: {
        '~': new URL('./src', import.meta.url).pathname,
      },
    },
  },
});
