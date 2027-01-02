// Every occasion the site dresses up for. To add one: add an entry here, its drawings in
// app/utils/seasonArt.ts and its colours in app/assets/css/seasons.css.
// Days are Vietnamese days, first and last included.
export type SeasonKey = 'newyear' | 'tet' | 'midautumn' | 'halloween' | 'christmas' | 'worldcup' | 'euro' | 'olympic'
// The year an occasion is about: on 31/12/2026 that is already 2027.
export type Season = { key: SeasonKey; year: number }

type Days = [from: string, to: string]
export type SeasonInfo = {
  key: SeasonKey
  // What the admin page calls it.
  name: string
  kind: 'holiday' | 'sport'
  badge: (year: number) => string
  wish: string
  // Same days every year, as month-day.
  every?: Days
  // Days that change from year to year.
  on?: Record<number, Days>
}

const DAY = 86_400_000
const shift = (day: string, days: number) => new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10)
const around = (days: string[], before: number, after: number) =>
  Object.fromEntries(days.map((d): [number, Days] => [Number(d.slice(0, 4)), [shift(d, -before), shift(d, after)]]))

// First day of the first lunar month by the Vietnamese calendar, which counts in UTC+7. In 2030 it
// is one day before the Chinese one, so these cannot come from a Chinese calendar.
export const TET = ['2027-02-06', '2028-01-26', '2029-02-13', '2030-02-02', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08']
export const MIDAUTUMN = ['2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12', '2031-10-01', '2032-09-19', '2033-09-08', '2034-09-26', '2035-09-16']

const STEMS = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ']
const BRANCHES = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi']
export const lunarYear = (year: number) => `${STEMS[year % 10]} ${BRANCHES[year % 12]}`

// When two overlap, the one higher in this list shows.
export const SEASONS: SeasonInfo[] = [
  // From the day the Kitchen Gods leave to the seventh day of the new year.
  { key: 'tet', name: 'Tết', kind: 'holiday', badge: (y) => `Chúc mừng năm mới ${lunarYear(y)}`, wish: 'Chúc bạn và gia đình một năm mới an khang, thịnh vượng.', on: around(TET, 7, 6) },
  { key: 'newyear', name: 'Năm mới', kind: 'holiday', badge: (y) => `Chúc mừng năm mới ${y}`, wish: 'Chúc bạn một năm mới nhiều sức khỏe và niềm vui.', every: ['12-31', '01-07'] },
  { key: 'midautumn', name: 'Trung thu', kind: 'holiday', badge: () => 'Tết Trung thu đoàn viên', wish: 'Chúc bạn một mùa trăng tròn bên gia đình.', on: around(MIDAUTUMN, 6, 0) },
  { key: 'halloween', name: 'Halloween', kind: 'holiday', badge: () => 'Mùa Halloween', wish: 'Chúc bạn một mùa Halloween vui vẻ.', every: ['10-25', '10-31'] },
  { key: 'christmas', name: 'Giáng sinh', kind: 'holiday', badge: () => 'Chúc Giáng sinh an lành', wish: 'Chúc bạn một mùa Giáng sinh ấm áp.', every: ['12-18', '12-26'] },
  // Finals played in the evening over there end the next morning in Vietnam, hence the extra day.
  // FIFA has not published the full 2030 schedule yet. Add `2030: [...]` once it has.
  { key: 'worldcup', name: 'World Cup', kind: 'sport', badge: (y) => `World Cup ${y}`, wish: 'Chúc bạn có những trận bóng thật hay.', on: {} },
  { key: 'euro', name: 'Euro', kind: 'sport', badge: (y) => `Euro ${y}`, wish: 'Chúc bạn có những đêm bóng đá đáng nhớ.', on: { 2028: ['2028-06-09', '2028-07-10'] } },
  { key: 'olympic', name: 'Olympic', kind: 'sport', badge: (y) => `Olympic ${y}`, wish: 'Chúc các vận động viên thi đấu thành công.', on: { 2028: ['2028-07-14', '2028-07-31'] } },
]

export const seasonInfo = (key: SeasonKey) => SEASONS.find((s) => s.key === key)!
export const isSeasonKey = (v: unknown): v is SeasonKey => SEASONS.some((s) => s.key === v)

// Vietnam has no daylight saving.
export const vietnamDay = (ms: number) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10)

// Every stretch of days of one occasion that could touch `year`.
function stretches(s: SeasonInfo, year: number): { year: number; days: Days }[] {
  const fixed = Object.entries(s.on ?? {}).map(([y, days]) => ({ year: Number(y), days }))
  if (!s.every) return fixed
  const [from, to] = s.every
  const wraps = to < from ? 1 : 0
  return [year - 1, year].map((y) => ({ year: y + wraps, days: [`${y}-${from}`, `${y + wraps}-${to}`] }))
}

export function seasonAt(ms: number): Season | null {
  const day = vietnamDay(ms)
  for (const s of SEASONS)
    for (const { year, days } of stretches(s, Number(day.slice(0, 4)))) if (day >= days[0] && day <= days[1]) return { key: s.key, year }
  return null
}

// The next days of an occasion, today's included. Undefined while nobody has announced them.
export function nextDays(s: SeasonInfo, ms: number): { year: number; days: Days } | undefined {
  const day = vietnamDay(ms)
  const year = Number(day.slice(0, 4))
  return [...stretches(s, year), ...(s.every ? stretches(s, year + 1) : [])].sort((a, b) => a.days[0].localeCompare(b.days[0])).find((x) => x.days[1] >= day)
}

// One line for the settings: the occasion that is on and its last day, or the next one and its first.
export function occasionNote(season: Season | null, ms: number): string {
  const day = (d: string) => d.split('-').slice(1).reverse().map(Number).join('/')
  const coming = (s: SeasonInfo) => nextDays(s, ms)?.days
  if (season) {
    const info = seasonInfo(season.key)
    const days = coming(info)
    return days && days[0] <= vietnamDay(ms) ? `Đang là dịp ${info.name}, đến hết ${day(days[1])}` : `Đang là dịp ${info.name}`
  }
  const next = SEASONS.flatMap((s) => (coming(s) ? [{ name: s.name, from: coming(s)![0] }] : [])).sort((a, b) => a.from.localeCompare(b.from))[0]
  return next ? `Dịp tới: ${next.name}, từ ${day(next.from)}` : ''
}
