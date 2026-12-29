export type Sky = 'day' | 'dusk' | 'night'

// Minutes since midnight in Vietnam, which has no daylight saving.
export function skyAt(ms: number): Sky {
  const minutes = Math.floor(ms / 60_000 + 7 * 60) % 1440
  if (minutes >= 6 * 60 && minutes < 17 * 60) return 'day'
  if ((minutes >= 17 * 60 && minutes < 18 * 60 + 30) || (minutes >= 5 * 60 && minutes < 6 * 60)) return 'dusk'
  return 'night'
}

const isSky = (v: unknown): v is Sky => v === 'day' || v === 'dusk' || v === 'night'

// `?sky=dusk` previews another time of day.
export function useSky() {
  const route = useRoute()
  const now = useState('sky-now', () => Date.now())
  useIntervalFn(() => (now.value = Date.now()), 60_000, { immediateCallback: false })
  onMounted(() => (now.value = Date.now()))
  return computed<Sky>(() => (isSky(route.query.sky) ? route.query.sky : skyAt(now.value)))
}
