import { describe, expect, it } from 'vitest'
import { MIDAUTUMN, SEASONS, TET, lunarYear, nextDays, occasionNote, seasonAt, seasonInfo, vietnamDay } from '../shared/utils/seasons'

// A moment on a Vietnamese clock.
const vn = (s: string) => Date.parse(`${s}+07:00`)
const at = (s: string) => {
  const now = seasonAt(vn(s))
  return now && `${now.key} ${now.year}`
}

describe('the occasion of the day', () => {
  it('changes at midnight in Vietnam, not in UTC', () => {
    expect(at('2026-12-30T23:59:59')).toBeNull()
    expect(at('2026-12-31T00:00:00')).toBe('newyear 2027')
    expect(at('2027-01-29T23:59:59')).toBeNull()
    expect(at('2027-01-30T00:00:00')).toBe('tet 2027')
  })

  it('keeps the same new year on both sides of the countdown', () => {
    expect(at('2026-12-31T23:59:59')).toBe('newyear 2027')
    expect(at('2027-01-01T00:00:00')).toBe('newyear 2027')
    expect(at('2027-12-31T23:59:59')).toBe('newyear 2028')
  })

  it.each([
    ['2027-01-07T23:59:59', 'newyear 2027'],
    ['2027-01-08T00:00:00', null],
    ['2027-02-05T23:59:59', 'tet 2027'],
    ['2027-02-06T00:00:00', 'tet 2027'],
    ['2027-02-12T23:59:59', 'tet 2027'],
    ['2027-02-13T00:00:00', null],
    ['2027-09-08T12:00:00', null],
    ['2027-09-15T22:00:00', 'midautumn 2027'],
    ['2027-09-16T00:00:00', null],
    ['2027-10-25T08:00:00', 'halloween 2027'],
    ['2027-11-01T00:00:00', null],
    ['2027-12-18T00:00:00', 'christmas 2027'],
    ['2027-12-27T00:00:00', null],
    ['2028-06-09T00:00:00', 'euro 2028'],
    ['2028-07-10T04:00:00', 'euro 2028'],
    ['2028-07-12T12:00:00', null],
    ['2028-07-31T09:00:00', 'olympic 2028'],
    ['2028-08-01T00:00:00', null],
  ])('%s is %s', (moment, season) => expect(at(moment)).toBe(season))

  it('leaves the World Cup off until its days are known', () => {
    expect(at('2030-07-01T12:00:00')).toBeNull()
    expect(nextDays(seasonInfo('worldcup'), vn('2027-01-01T12:00:00'))).toBeUndefined()
  })
})

describe('lunar days', () => {
  // Day in Vietnam of the new moon nearest to a date: the formula of Ho Ngoc Duc's Vietnamese
  // calendar, from Meeus. Good to a few minutes. Intl's Chinese calendar is a day off for Tết 2027.
  const newMoon = (near: string) => {
    const k = Math.round((Date.parse(near) / 86_400_000 + 2440587.5 - 2415020.75933) / 29.53058868)
    const t = k / 1236.85
    const sin = (deg: number) => Math.sin((deg * Math.PI) / 180)
    const m = 359.2242 + 29.10535608 * k
    const a = 306.0253 + 385.81691806 * k + 0.0107306 * t * t
    const f = 21.2964 + 390.67050646 * k - 0.0016528 * t * t
    const day =
      2415020.75933 + 29.53058868 * k + 0.0001178 * t * t + 0.00033 * sin(166.56 + 132.87 * t) +
      (0.1734 - 0.000393 * t) * sin(m) + 0.0021 * sin(2 * m) - 0.4068 * sin(a) + 0.0161 * sin(2 * a) - 0.0004 * sin(3 * a) +
      0.0104 * sin(2 * f) - 0.0051 * sin(m + a) - 0.0074 * sin(m - a) + 0.0004 * sin(2 * f + m) - 0.0004 * sin(2 * f - m) -
      0.0006 * sin(2 * f + a) + 0.001 * sin(2 * f - a) + 0.0005 * sin(2 * a + m) + 0.000278 - 0.000265 * t
    return vietnamDay((day - 2440587.5) * 86_400_000)
  }

  it('start with a new moon in Vietnam', () => {
    for (const d of TET) expect(newMoon(d), d).toBe(d)
    for (const d of MIDAUTUMN) {
      const first = new Date(Date.parse(d) - 14 * 86_400_000).toISOString().slice(0, 10)
      expect(newMoon(first), d).toBe(first)
    }
  })

  it('give each year its name', () => {
    expect([2026, 2027, 2028, 2030].map(lunarYear)).toEqual(['Bính Ngọ', 'Đinh Mùi', 'Mậu Thân', 'Canh Tuất'])
  })
})

it('finds the next days of an occasion', () => {
  const now = vn('2027-01-01T12:00:00')
  expect(nextDays(seasonInfo('newyear'), now)).toEqual({ year: 2027, days: ['2026-12-31', '2027-01-07'] })
  expect(nextDays(seasonInfo('newyear'), vn('2027-01-08T12:00:00'))).toEqual({ year: 2028, days: ['2027-12-31', '2028-01-07'] })
  expect(nextDays(seasonInfo('tet'), now)?.days).toEqual(['2027-01-30', '2027-02-12'])
})

it('has one entry per occasion', () => {
  expect(new Set(SEASONS.map((s) => s.key)).size).toBe(SEASONS.length)
})

it('says in one line which occasion is on, or comes next', () => {
  const note = (at: string) => occasionNote(seasonAt(vn(at)), vn(at))
  expect(note('2027-01-02T12:00:00')).toBe('Đang là dịp Năm mới, đến hết 7/1')
  expect(note('2027-01-08T00:30:00')).toBe('Dịp tới: Tết, từ 30/1')
  expect(note('2027-12-27T12:00:00')).toBe('Dịp tới: Năm mới, từ 31/12')
  // Shown early on the admin page.
  expect(occasionNote({ key: 'tet', year: 2027 }, vn('2027-01-02T12:00:00'))).toBe('Đang là dịp Tết')
})
