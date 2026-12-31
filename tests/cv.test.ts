import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Journey from '~/components/portfolio/Journey.vue'
import { PORTFOLIO } from '../server/db/portfolio-data'

describe('cv', () => {
  it('opens with the current job, then runs from the newest to the oldest', () => {
    expect(STINTS[0]).toMatchObject({ kind: 'job' })
    expect(STINTS[0]!.to).toBeUndefined()
    const work = STINTS.slice(1).filter((s) => s.kind !== 'school').map((s) => s.from)
    expect(work).toEqual([...work].sort().reverse())
    for (const s of STINTS) if (s.to) expect(s.from <= s.to, s.key).toBe(true)
  })

  it('mentions only projects that are published', () => {
    const live = PORTFOLIO.filter((p) => p.status === 'published').map((p) => p.slug)
    for (const slug of STINTS.flatMap((s) => s.slugs ?? [])) expect(live).toContain(slug)
  })

  it('keeps phone number, birth date and home address off a public repository', () => {
    const source = readFileSync('shared/utils/cv.ts', 'utf8')
    expect(source).not.toMatch(/\b0\d{9}\b|\+84|\d{2}\/\d{2}\/\d{4}/)
  })

  it('writes periods the way each language does', () => {
    expect(periodOf({ from: '2025-03', to: '2025-07' })).toBe('03/2025 – 07/2025')
    expect(periodOf({ from: '2026-11' }, 'en')).toBe('11/2026 – now')
  })

  it('tells every stop of the journey', async () => {
    const wrapper = await mountSuspended(Journey, { props: { stints: STINTS } })
    for (const s of STINTS) expect(wrapper.text()).toContain(s.place.vi)
  })
})

const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`
const entry = (n: number, role: string, place: string, date: string, points: string[], tag = '') => `
  <div id="${id(n)}"><div id="${id(n)}-title">
    <span class="title" data-role="title-word">${role}</span>
    <span class="subTitle" data-role="subTitle-container"><a href="https://example.com/"><span data-role="subTitle-word">${place}\u2060</span></a></span>
    ${tag && `<p id="tag-${id(n)}-0"><b>${tag}</b></p>`}
    <span id="${id(n)}-date">${date}</span><span id="${id(n)}-location">1 Secret Street</span>
  </div></div>
  ${points.map((p, i) => `<div id="${id(n)}-${i}"><li id="tag-${id(n)}-${i + 1}"><span>•</span>${p}</li></div>`).join('')}`
const page = (jobs: string) => `
  <span class="js-jobTitle">Junior Frontend Developer</span><span>0912345678</span>
  <div id="educationHeading"></div>${entry(9, 'Software Engineer', 'Gia Dinh University', '2019 – 2023', [], 'GPA: 3.4/4.0')}<div id="educationBottomSpace"></div>
  <div id="workHeading"></div>${jobs}<div id="workBottomSpace"></div>
  <div id="skillHeading"></div><span id="${id(8)}-word">Backend &amp; API</span><div id="${id(8)}-info"><p>•NodeJS, Vue 3 (Composition API), GraphQL</p></div><div id="skillBottomSpace"></div>`
const cloud = entry(1, 'Intern Odoo Dev', 'CloudMedia Company Ltd', '03/2025 – 08/2025', ['Built <b>co_portal_auth</b> module for secure user account info management.', 'Wrote R&amp;D notes (<a href="#">Link</a>).'], 'Technologies: Odoo 17, Python')

describe('cv from FlowCV', () => {
  const job = (cv: Cv, key: string) => cv.stints.find((s) => s.key === key)

  it('takes dates, title and new sentences from there', () => {
    const cv = buildCv(readFlowCv(page(cloud)))
    expect(cv.title).toBe('Junior Frontend Developer')
    expect(job(cv, 'cloudmedia')).toMatchObject({ from: '2025-03', to: '2025-08', place: { vi: 'CloudMedia' }, tech: ['Odoo 17', 'Python'] })
    const [known, fresh] = job(cv, 'cloudmedia')!.points!
    expect(known!.vi).toContain('co_portal_auth để người dùng')
    expect(fresh).toEqual({ en: 'Wrote R&D notes.', vi: 'Wrote R&D notes.' })
  })

  it('adds a new job on top and drops one that was removed', () => {
    const cv = buildCv(readFlowCv(page(entry(2, 'Frontend Developer', 'Công ty Long Vân', '11/2025 – Present', ['Ships things.']) + entry(3, 'Lead', 'New Place', '01/2027 – Present', []) + cloud)))
    expect(cv.stints.slice(0, 2).map((s) => s.place.en)).toEqual(['New Place', 'Long Van'])
    expect(cv.stints.filter((s) => s.key === 'longvan')).toHaveLength(1)
    expect(job(cv, 'mmsoft')).toBeUndefined()
  })

  it('keeps the current job until FlowCV has it', () => {
    expect(buildCv(readFlowCv(page(cloud))).stints[0]!.key).toBe('longvan')
  })

  it('adds only skills that are not listed yet', () => {
    const backend = buildCv(readFlowCv(page(cloud))).skills.find((s) => s.name.en === 'Backend')!.items
    expect(backend).toMatch(/GraphQL$/)
    expect(backend).not.toMatch(/NodeJS|Vue/)
  })

  it('never lets personal details through', () => {
    expect(JSON.stringify(buildCv(readFlowCv(page(cloud))))).not.toMatch(/0912345678|Secret Street/)
  })

  it('falls back to its own copy when the page makes no sense', () => {
    expect(readFlowCv('<html>Just a moment...</html>')).toBeNull()
    expect(buildCv(null)).toMatchObject({ live: false, stints: STINTS })
  })
})
