import { theme } from '@whatsaaaa/ui-vue'
import { colorModeInitScript } from '@whatsaaaa/ui-vue/color-mode'

// Read here, not only through runtimeConfig, because @nuxt/scripts resolves the script's address
// while it builds: given the host at run time, it would load Rybbit Cloud's script instead
const rybbit = {
  host: process.env.NUXT_PUBLIC_RYBBIT_HOST || 'http://localhost:8080',
  siteId: process.env.NUXT_PUBLIC_RYBBIT_SITE_ID || '',
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/scripts'],
  compatibilityDate: '2025-07-15',
  // @nuxt/devtools is not installed, and enabled without it Nuxt asks in the page to install it
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  ui: { theme, fonts: false }, // the design system brings its fonts
  icon: {
    // The icons are bundled with the app, so the page asks no server for them
    provider: 'none',
    clientBundle: { scan: true },
  },
  runtimeConfig: {
    public: {
      // Set from NUXT_PUBLIC_RYBBIT_HOST and NUXT_PUBLIC_RYBBIT_SITE_ID in .env. Without a site
      // ID the page loads no Rybbit script.
      rybbit,
    },
  },
  scripts: {
    registry: rybbit.siteId
      ? {
          rybbitAnalytics: [
            {
              siteId: rybbit.siteId,
              analyticsHost: `${rybbit.host}/api`,
              // Rybbit serves script.js without CORS headers, which a crossorigin script needs
              scriptInput: { crossorigin: false },
            },
            { trigger: 'onNuxtReady', bundle: false },
          ],
        }
      : {},
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Rybbit demo',
      meta: [
        {
          name: 'description',
          content:
            'A one-page Nuxt demo of Rybbit analytics: pageviews, events, users, errors and feature flags',
        },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      // The theme-color tags come from the server only: server/plugins/theme-color.ts
      script: [{ innerHTML: colorModeInitScript }],
    },
  },
  typescript: {
    // Type-checks the root configs too
    nodeTsConfig: { include: ['../*.config.ts'] },
  },
})
