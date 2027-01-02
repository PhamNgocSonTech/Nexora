// Tells the page its theme and its occasion. A plugin, so the error page gets them too.
export default defineNuxtPlugin(() => {
  const { theme, festive, glass, clear, motion } = useAppearance()
  const { season } = useSeason()

  useHead({
    htmlAttrs: {
      'data-theme': theme,
      'data-glass': () => (glass.value ? 'on' : 'off'),
      'data-motion': () => (motion.value ? undefined : 'off'),
      style: () => `--clear:${clear.value / 100}`,
      // For the small badge, which stays when the decorations are off.
      'data-occasion': () => season.value?.key,
      'data-season': () => (festive.value ? season.value?.key : undefined),
    },
    meta: [
      { name: 'theme-color', content: () => (theme.value === 'light' ? '#f8fcfe' : '#020617'), media: () => (theme.value === 'auto' ? '(prefers-color-scheme: dark)' : undefined) },
      { name: 'theme-color', key: 'theme-color-light', content: () => (theme.value === 'dark' ? '#020617' : '#f8fcfe'), media: '(prefers-color-scheme: light)' },
    ],
    script: [
      {
        // Before the first paint: only the browser knows what the device prefers.
        innerHTML: `(e=>{const d=matchMedia('(prefers-color-scheme: light)'),s=()=>e.classList.toggle('light',e.dataset.theme==='light'||e.dataset.theme==='auto'&&d.matches);s();d.addEventListener('change',s);new MutationObserver(s).observe(e,{attributes:true,attributeFilter:['data-theme']})})(document.documentElement)`,
        tagPriority: 'critical',
      },
    ],
  })
})
