export type Theme = 'auto' | 'light' | 'dark'
const THEMES: readonly unknown[] = ['auto', 'light', 'dark']
// How clear the glass is, 0 to 100.
const CLEAR = 60

// What a visitor chose, kept in cookies so the server draws it right the first time.
// `auto` follows the device; the script in plugins/appearance.ts works that out before the first paint.
export function useAppearance() {
  const keep = { maxAge: 31_536_000, sameSite: 'lax', path: '/' } as const
  const themeCookie = useCookie<Theme>('nexora-theme', keep)
  const clearCookie = useCookie<number>('nexora-clear', keep)
  const route = useRoute()
  const { preview } = useRuntimeConfig().public

  // On unless the visitor said otherwise.
  const toggle = (name: string) => {
    const cookie = useCookie<'on' | 'off'>(`nexora-${name}`, keep)
    const on = useState(`look-${name}`, () => cookie.value !== 'off')
    return computed<boolean>({
      get: () => on.value,
      set: (v) => {
        on.value = v
        cookie.value = v ? 'on' : 'off'
      },
    })
  }

  const chosen = useState<Theme>('theme', () => (THEMES.includes(themeCookie.value) ? themeCookie.value : 'auto'))
  const theme = computed<Theme>({
    get: () => (preview && THEMES.includes(route.query.theme) ? (route.query.theme as Theme) : chosen.value),
    set: (v) => (themeCookie.value = chosen.value = v),
  })
  const level = useState('look-clear', () => {
    const n = Number(clearCookie.value ?? CLEAR)
    return n >= 0 && n <= 100 ? n : CLEAR
  })
  const clear = computed<number>({
    get: () => level.value,
    set: (v) => (clearCookie.value = level.value = v),
  })
  const festive = toggle('season')
  const glass = toggle('glass')
  const motion = toggle('motion')

  const usual = computed(() => theme.value === 'auto' && clear.value === CLEAR && festive.value && glass.value && motion.value)
  function reset() {
    theme.value = 'auto'
    clear.value = CLEAR
    festive.value = glass.value = motion.value = true
  }
  return { theme, festive, glass, clear, motion, usual, reset }
}

// True when nothing should move: the device asks for that, or the visitor turned movement off here.
export function useCalm() {
  const { motion } = useAppearance()
  const device = usePreferredReducedMotion()
  return computed(() => !motion.value || device.value === 'reduce')
}
