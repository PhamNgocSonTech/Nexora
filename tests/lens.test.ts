import { expect, it } from 'vitest'
import { bend } from '../app/utils/lens'

const at = (x: number, y: number) => bend(x, y, 400, 60, 28, 28)

it('leaves the middle of the glass alone', () => {
  expect(at(200, 30)).toEqual([0, 0])
})

it('looks inwards along every edge, and harder the closer it gets', () => {
  expect(at(0.5, 30)[0]).toBeGreaterThan(0.5)
  expect(at(399.5, 30)[0]).toBeLessThan(-0.5)
  expect(at(200, 0.5)[1]).toBeGreaterThan(0.5)
  expect(at(200, 59.5)[1]).toBeLessThan(-0.5)
  expect(at(6, 30)[0]).toBeLessThan(at(2, 30)[0])
})

it('never reaches further than the filter can', () => {
  for (let x = 0; x <= 400; x += 5) for (let y = 0; y <= 60; y += 5) expect(Math.hypot(...at(x, y))).toBeLessThanOrEqual(1.0001)
})
