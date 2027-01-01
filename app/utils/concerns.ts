export type Concern = 'search' | 'saved' | 'online'
// [line of code, what it is about]. Lines without a concern are the frame around them.
export type Line = [code: string, about?: Concern]

export const CONCERNS: { key: Concern; label: string; color: string }[] = [
  { key: 'search', label: 'Tìm bến', color: '#38bdf8' },
  { key: 'saved', label: 'Lưu bến yêu thích', color: '#fbbf24' },
  { key: 'online', label: 'Báo mất mạng', color: '#f472b6' },
]

// The same component twice.
export const OPTIONS: Line[] = [
  ['export default {'],
  ['  data() {'],
  ['    return {'],
  ["      keyword: '',", 'search'],
  ['      saved: [],', 'saved'],
  ['      online: true,', 'online'],
  ['    }'],
  ['  },'],
  ['  computed: {'],
  ['    found() {', 'search'],
  ['      return PORTS.filter((p) => p.includes(this.keyword))', 'search'],
  ['    },', 'search'],
  ['    savedCount() {', 'saved'],
  ['      return this.saved.length', 'saved'],
  ['    },', 'saved'],
  ['  },'],
  ['  methods: {'],
  ['    clear() {', 'search'],
  ["      this.keyword = ''", 'search'],
  ['    },', 'search'],
  ['    save(port) {', 'saved'],
  ['      this.saved.push(port)', 'saved'],
  ['    },', 'saved'],
  ['    check() {', 'online'],
  ['      this.online = navigator.onLine', 'online'],
  ['    },', 'online'],
  ['  },'],
  ['  mounted() {'],
  ["    window.addEventListener('offline', this.check)", 'online'],
  ['  },'],
  ['  unmounted() {'],
  ["    window.removeEventListener('offline', this.check)", 'online'],
  ['  },'],
  ['}'],
]

export const COMPOSITION: Line[] = [
  ["const keyword = ref('')", 'search'],
  ['const found = computed(() =>', 'search'],
  ['  PORTS.filter((p) => p.includes(keyword.value)),', 'search'],
  [')', 'search'],
  ['function clear() {', 'search'],
  ["  keyword.value = ''", 'search'],
  ['}', 'search'],
  [''],
  ['const saved = ref([])', 'saved'],
  ['const savedCount = computed(() => saved.value.length)', 'saved'],
  ['function save(port) {', 'saved'],
  ['  saved.value.push(port)', 'saved'],
  ['}', 'saved'],
  [''],
  ['const online = ref(true)', 'online'],
  ['function check() {', 'online'],
  ['  online.value = navigator.onLine', 'online'],
  ['}', 'online'],
  ['onMounted(() => {', 'online'],
  ["  window.addEventListener('offline', check)", 'online'],
  ['})', 'online'],
  ['onUnmounted(() => {', 'online'],
  ["  window.removeEventListener('offline', check)", 'online'],
  ['})', 'online'],
]

// How many separate places in the file you have to visit for one concern.
export const places = (lines: Line[], about: Concern) => lines.filter(([, a], i) => a === about && lines[i - 1]?.[1] !== about).length
