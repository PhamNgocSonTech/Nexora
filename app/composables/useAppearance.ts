export type Theme = 'auto' | 'light' | 'dark'
const THEMES: readonly unknown[] = ['auto', 'light', 'dark']

// What a visitor chose, kept in cookies so the server draws it right the first time.
// `auto` follows the device; the script in plugins/appearance.ts works that out before the first paint.
export function useAppearance() {
  const keep = { maxAge: 31_536_000, sameSite: 'lax', path: '/' } as const
  const themeCookie = useCookie<Theme>('nexora-theme', keep)
  const fxCookie = useCookie<'on' | 'off'>('nexora-season', keep)
  const route = useRoute()
  const { preview } = useRuntimeConfig().public

  const chosen = useState<Theme>('theme', () => (THEMES.includes(themeCookie.value) ? themeCookie.value : 'auto'))
  const shown = useState('season-fx', () => fxCookie.value !== 'off')
  const theme = computed<Theme>({
    get: () => (preview && THEMES.includes(route.query.theme) ? (route.query.theme as Theme) : chosen.value),
    set: (v) => (themeCookie.value = chosen.value = v),
  })
  const festive = computed<boolean>({
    get: () => shown.value,
    set: (v) => {
      shown.value = v
      fxCookie.value = v ? 'on' : 'off'
    },
  })
  return { theme, festive }
}
