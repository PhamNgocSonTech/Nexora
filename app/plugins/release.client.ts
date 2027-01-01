import type { Release } from '#shared/utils/releases'

// Nuxt already asks for the latest build every `checkOutdatedBuildInterval` and calls
// app:manifest:update when it changed. This adds a check on returning to the tab,
// because browsers slow timers down while a tab is hidden.
export default defineNuxtPlugin((nuxtApp) => {
  if (import.meta.dev || import.meta.test) return
  const { incoming, checkedAt } = useRelease()
  const { buildId, buildAssetsDir, baseURL } = useRuntimeConfig().app
  let found = false

  nuxtApp.hook('app:manifest:update', async () => {
    found = true
    // A new build without a new entry is a small fix; the notice then says just that.
    incoming.value = await $fetch<Release>('/api/release').catch(() => CURRENT)
  })

  async function check() {
    if (found || document.hidden) return
    try {
      const latest = await $fetch<{ id: string; timestamp: number }>(`${baseURL}${buildAssetsDir.replace(/^\//, '')}builds/latest.json?${Date.now()}`)
      checkedAt.value = Date.now()
      if (latest.id !== buildId && !found) await nuxtApp.callHook('app:manifest:update', latest)
    } catch {
      // Offline, or the server is restarting. The next check will tell.
    }
  }
  // Not on app:mounted: an async page may still be hydrating then, and the answer would change
  // the panel before Vue has matched it with the HTML from the server.
  onNuxtReady(() => {
    void check()
    document.addEventListener('visibilitychange', check)
  })
  return { provide: { checkRelease: check } }
})
