import { describe, expect, it } from 'vitest'
import { ogSvg, wrapText } from '../server/utils/ogImage'

describe('the share picture', () => {
  it('breaks a title into lines and never cuts a word', () => {
    const title = 'Tech stack của Nexora: vì sao chọn từng mảnh'
    const lines = wrapText(title, 58, 640, 3)
    expect(lines.join(' ')).toBe(title)
    expect(lines.length).toBeLessThanOrEqual(3)
  })

  it('ends a long text with an ellipsis', () => {
    const lines = wrapText('một hai ba bốn năm sáu bảy tám chín mười '.repeat(8), 29, 620, 2)
    expect(lines).toHaveLength(2)
    expect(lines[1]).toMatch(/\S…$/)
  })

  it('escapes what people write', () => {
    expect(ogSvg({ title: '<script setup> & "ref"', island: 'learn' })).toContain('&lt;script')
  })

  it('draws the whole sea when no island is named', () => {
    const count = (svg: string) => svg.match(/<polygon/g)!.length
    expect(count(ogSvg({ title: 'Nexora' }))).toBeGreaterThan(count(ogSvg({ title: 'Nexora', island: 'blog' })) * 3)
  })
})
