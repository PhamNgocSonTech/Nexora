// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/mdc',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nuxt-auth-utils',
  ],

  // Icons ship with the site. Asking the icon service at run time held pages back by over a second.
  icon: { serverBundle: 'local', clientBundle: { scan: true }, fallbackToApi: false },

  mdc: {
    highlight: {
      theme: { default: 'github-dark', dark: 'github-dark' },
      langs: ['ts', 'js', 'vue', 'bash', 'sql', 'json', 'yaml', 'md'],
    },
  },

  css: ['~/assets/css/main.css', '~/assets/css/seasons.css', '~/assets/css/glass.css'],

  runtimeConfig: {
    // The address people type, e.g. https://example.com. Empty means: whatever this request came to.
    // `preview` turns on /admin/seasons and the `?season=` and `?theme=` addresses, for whoever builds the site:
    // always in dev, and in a local build with NUXT_PUBLIC_PREVIEW=true. Never set it on the real site.
    public: { siteUrl: '', preview: false },
  },

  $development: { runtimeConfig: { public: { preview: true } } },

  // Lets TypeScript find a part of Nuxt's own head library that app/plugins/share.ts uses.
  typescript: { hoist: ['@unhead/vue/plugins'] },

  nitro: {
    experimental: { websocket: true },
  },

  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
      // The CV page follows FlowCV, which uses this one.
      { name: 'Source Code Pro', provider: 'google', weights: [400, 700], styles: ['normal', 'italic'] },
      { name: 'Outfit', provider: 'google', weights: [600] },
      { name: 'Oooh Baby', provider: 'google', weights: [400] },
    ],
  },

  // Only the pages that ask for it (`viewTransition` in definePageMeta) move into one another.
  experimental: {
    viewTransition: true,
    // Open tabs hear about a deploy within a minute. The file they ask for is tiny and static.
    checkOutdatedBuildInterval: 60_000,
  },

  app: {
    viewTransition: { enabled: false },
    head: {
      htmlAttrs: { lang: 'vi' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
