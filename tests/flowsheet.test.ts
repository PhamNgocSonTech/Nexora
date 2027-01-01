import { describe, expect, it } from 'vitest'

const id = (n: number) => `0000000${n}-0000-4000-8000-000000000000`
const dot = '<span style="font-size: 1px; color: white;">•</span>'
const li = (n: number, i: number, html: string, indent = '') => `<div id="${id(n)}-${i}"><li id="tag-${id(n)}-${i}" style="display: flex;${indent}"><svg viewBox="0 0 20 20"><circle/></svg><span>${dot}${html}</span></li></div>`
const head = (key: string, name: string) => `<div id="${key}Heading" style="x"><span><svg viewBox="0 0 24 24"><path d="M1 2h3"></path></svg></span><span>${name}</span><div style="background-image: url(x)"></div></div>`
const PAGE = `<div id="resumeHeaderId"><img src="https://images.flowcv.com/img/me.jpg">
  <span class="js-fullName" style="color: rgb(1, 2, 3);">Pham Ngoc Son </span><span class="js-jobTitle">Frontend Developer</span>
  <span id="detailItem-birthday">01/01/1999</span><a id="detailItem-displayEmail" href="mailto:a@b.co">a@b.co</a>
  <a id="detailItem-phone" href="tel:0912345678">0912345678</a><span id="detailItem-address">1 Secret Street</span>
  <span id="detailItem-website">https://example.com/</span></div>
  ${head('work', 'Professional Experience')}
  <div id="${id(1)}"><div id="${id(1)}-title"><span data-role="title-word">Web </span><span data-role="title-word">Dev</span></div>
    <span data-role="subTitle-container"><a href="https://work.example/"><span data-role="subTitle-word">R&amp;D </span><span data-role="subTitle-word">Ltd</span></a></span>
    <p id="tag-${id(1)}-9"><strong>Technologies:</strong> Nuxt</p><span id="${id(1)}-date">11/2025 – Present</span><span id="${id(1)}-location">Ho Chi Minh</span></div>
  ${li(1, 1, '<strong>Key:</strong>')}${li(1, 2, 'Built a <em>map</em> (<a href="https://map.example/"><span>Link\u2060</span></a>).', ' padding-inline-start: 0.98em;')}${li(1, 3, '<a href="javascript:alert(1)">bad</a><img src=x onerror=alert(1)>')}
  <div id="workBottomSpace"></div>
  ${head('skill', 'Skills')}<span id="${id(2)}-word">Frontend</span><div id="${id(2)}-info"><p>${dot}HTML &amp; CSS</p><p>${dot}Vue 3</p></div><div id="skillBottomSpace"></div>`

describe('the CV sheet', () => {
  const sheet = readSheet(PAGE)!

  it('keeps the words, the order and the formatting', () => {
    expect(sheet).toMatchObject({ name: 'Pham Ngoc Son', title: 'Frontend Developer', accent: 'rgb(1, 2, 3)' })
    expect(sheet.sections.map((s) => s.heading)).toEqual(['Professional Experience', 'Skills'])
    const job = sheet.sections[0]!.entries[0]!
    expect(job).toMatchObject({ title: 'Web Dev', subtitle: 'R&D Ltd', subtitleUrl: 'https://work.example/', date: '11/2025 – Present', place: 'Ho Chi Minh' })
    expect(job.lines[0]).toEqual({ bullet: false, level: 0, spans: [{ text: 'Technologies:', bold: true }, { text: ' Nuxt' }] })
    expect(job.lines[2]).toEqual({ bullet: true, level: 1, spans: [{ text: 'Built a ' }, { text: 'map', italic: true }, { text: ' (' }, { text: 'Link', url: 'https://map.example/' }, { text: ').' }] })
    expect(sheet.sections[1]!.groups).toEqual([{ name: 'Frontend', lines: ['HTML & CSS', 'Vue 3'].map((text) => ({ bullet: true, level: 0, spans: [{ text }] })) }])
  })

  it('never lets personal details through', () => {
    expect(sheet.details.map((d) => d.key)).toEqual(['displayEmail', 'website'])
    expect(JSON.stringify(sheet)).not.toMatch(/0912345678|01\/01\/1999|Secret Street/)
  })

  it('carries no script, only text and web links', () => {
    expect(JSON.stringify(sheet)).not.toMatch(/javascript:|onerror|</)
  })

  it('says so when the page is not a CV', () => {
    expect(readSheet('<html>Just a moment...</html>')).toBeNull()
  })
})
