<script setup lang="ts">
// Chat apps need full addresses. Behind a proxy the server cannot know its public one,
// so NUXT_PUBLIC_SITE_URL says it there; on a local machine the request is enough.
const route = useRoute()
const site = (useRuntimeConfig().public.siteUrl || useRequestURL().origin).replace(/\/$/, '')
const path = computed(() => route.path.replace(/\/+$/, ''))

useSeoMeta({
  ogSiteName: 'Nexora',
  ogType: 'website',
  ogLocale: 'vi_VN',
  ogUrl: () => site + (path.value || '/'),
  ogImage: () => `${site}/og${path.value || '/home'}.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
