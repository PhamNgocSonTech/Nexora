// The occasion on show, or null. The server picks it and the browser starts from the same moment,
// so both draw the same page. `?season=tet` previews one where previews are allowed.
export function useSeason() {
  const route = useRoute()
  const { preview } = useRuntimeConfig().public
  const now = useState('season-now', () => Date.now())
  const season = computed<Season | null>(() => {
    // The CV is a document people print and send on.
    if (route.path.replace(/\/+$/, '') === '/cv') return null
    const asked = route.query.season
    if (preview && asked === 'none') return null
    if (preview && isSeasonKey(asked)) {
      const info = seasonInfo(asked)
      return { key: asked, year: Number(route.query.year) || (nextDays(info, now.value)?.year ?? 2030) }
    }
    return seasonAt(now.value)
  })
  const info = computed(() => season.value && seasonInfo(season.value.key))
  const year = computed(() => vietnamDay(now.value).slice(0, 4))
  return { season, info, year, badge: computed(() => (season.value ? info.value!.badge(season.value.year) : '')), now }
}
