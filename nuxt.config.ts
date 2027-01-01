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

  mdc: {
    highlight: {
      theme: { default: 'github-dark', dark: 'github-dark' },
      langs: ['ts', 'js', 'vue', 'bash', 'sql', 'json', 'yaml', 'md'],
    },
  },

  css: ['~/assets/css/main.css'],

  nitro: {
    experimental: { websocket: true },
  },

  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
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
      htmlAttrs: { lang: 'vi', class: 'dark' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#020617' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
