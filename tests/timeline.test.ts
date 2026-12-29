import { describe, it, expect } from 'vitest'
import { PORTFOLIO } from '../server/db/portfolio-data'
import { buildTimeline, rankOf } from '../shared/utils/timeline'
import { readWeather } from '../shared/utils/weather'
import { QUOTES, quoteOfDay } from '~/utils/quotes'

describe('timeline', () => {
  const eras = buildTimeline(PORTFOLIO.filter((p) => p.status === 'published'))

  it('runs from level 1 to 100 without ever going back', () => {
    expect(eras[0]!.level).toBe(1)
    expect(eras.at(-1)!.level).toBe(100)
    eras.reduce((prev, era) => {
      expect(era.level).toBeGreaterThanOrEqual(prev.level)
      expect(era.year!).toBeGreaterThanOrEqual(prev.year!)
      return era
    })
  })

  it('counts each technology once, whatever its version', () => {
    const all = eras.flatMap((e) => e.gained)
    expect(new Set(all).size).toBe(all.length)
    expect(all).toContain('Vue')
    expect(all.filter((t) => t.startsWith('Vue'))).toEqual(['Vue', 'Vuex', 'Vue Router'].filter((t) => all.includes(t)))
  })

  it('passes through every rank', () => {
    expect(new Set(eras.map((e) => rankOf(e.level))).size).toBe(5)
  })

  it('survives an empty portfolio', () => {
    expect(buildTimeline([])).toHaveLength(1)
  })
})

describe('weather', () => {
  const calm = { temperature_2m: 27.7, precipitation: 0, weather_code: 1, cloud_cover: 10, wind_speed_10m: 7 }
  it.each([
    [{}, 'clear'], [{ cloud_cover: 96, weather_code: 3 }, 'cloud'], [{ weather_code: 53 }, 'drizzle'],
    [{ weather_code: 63, precipitation: 3 }, 'rain'], [{ weather_code: 80, precipitation: 0.1 }, 'drizzle'], [{ weather_code: 95 }, 'storm'],
  ])('reads %o as %s', (change, kind) => expect(readWeather({ ...calm, ...change }).kind).toBe(kind))
})

describe('quotes', () => {
  const at = (time: string) => quoteOfDay(Date.parse(`${time}+07:00`))

  it('keeps one line all day and changes at midnight in Vietnam', () => {
    expect(at('2026-12-30T00:00:00')).toBe(at('2026-12-30T23:59:59'))
    expect(at('2026-12-31T00:00:00')).not.toBe(at('2026-12-30T23:59:59'))
  })

  it('goes a month without repeating', () => {
    const month = Array.from({ length: 31 }, (_, i) => quoteOfDay(Date.UTC(2027, 0, i + 1)))
    expect(new Set(month).size).toBe(31)
  })

  it('all have a translation, an author and a source', () => {
    for (const q of QUOTES) expect(q.text && q.vi && q.author && q.source).toBeTruthy()
  })
})
