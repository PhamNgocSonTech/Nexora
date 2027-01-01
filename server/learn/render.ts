import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import { COMPARES, LESSONS, TRACKS } from './index'

const html = async (md: string) => (await parseMarkdown(md, { highlight: { theme: { default: 'github-dark', dark: 'github-dark' } } })).body

const brief = (c: (typeof COMPARES)[number]) => ({ id: c.id, from: c.from, to: c.to, question: c.question, verdict: c.verdict })
const comparesOf = (track: string) => COMPARES.filter((c) => c.track === track).map(brief)

const lessonsOf = (track: string) => LESSONS.filter((l) => l.track === track).map((l) => ({ id: l.id, chapter: l.chapter, title: l.title, intro: l.intro }))

async function track(id: string) {
  const t = TRACKS.find((t) => t.id === id)
  if (!t) return
  const near = (other?: (typeof TRACKS)[number]) => other && { id: other.id, name: other.name }
  return {
    ...t,
    after: near(TRACKS.find((o) => o.id === t.after)),
    next: near(TRACKS.find((o) => o.after === t.id)),
    compares: comparesOf(t.id),
    lessons: lessonsOf(t.id),
    stages: await Promise.all(
      t.stages.map(async (s) => ({ ...s, chapters: await Promise.all(s.chapters.map(async (c) => ({ ...c, body: await html(c.body) }))) })),
    ),
  }
}

async function compare(id: string) {
  const c = COMPARES.find((c) => c.id === id)
  if (!c) return
  return {
    ...c,
    track: { id: c.track, name: TRACKS.find((t) => t.id === c.track)!.name },
    others: COMPARES.filter((o) => o !== c).map(brief),
    changes: await Promise.all(c.changes.map(async (x) => ({ ...x, before: x.before ? await html(x.before) : undefined, after: await html(x.after) }))),
  }
}

async function lesson(path: string) {
  const l = LESSONS.find((l) => `${l.track}/${l.id}` === path)
  if (!l) return
  return {
    ...l,
    track: { id: l.track, name: TRACKS.find((t) => t.id === l.track)!.name },
    sections: await Promise.all(l.sections.map(async (s) => ({ ...s, body: await html(s.body), after: s.after ? await html(s.after) : undefined }))),
  }
}

// The text only changes with a new build, so each page is parsed once. Unknown ids are not kept.
const once = <T>(make: (id: string) => Promise<T | undefined>) => {
  const ready = new Map<string, T>()
  return async (id: string) => {
    const made = ready.get(id) ?? (await make(id))
    if (made) ready.set(id, made)
    return made
  }
}
export const readTrack = once(track)
export const readCompare = once(compare)
export const readLesson = once(lesson)

export const readHub = () =>
  TRACKS.map((t) => ({
    id: t.id,
    name: t.name,
    intro: t.intro,
    chapters: t.stages.reduce((n, s) => n + s.chapters.length, 0),
    stages: t.stages.map((s) => ({ id: s.id, title: s.title })),
    lessons: lessonsOf(t.id),
    compares: comparesOf(t.id),
  }))
