import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import { CHECKED_ON, ROADMAP } from '~~/server/learn/roadmap'

const build = async () => ({
  checkedOn: CHECKED_ON,
  stages: await Promise.all(
    ROADMAP.map(async (stage) => ({
      ...stage,
      chapters: await Promise.all(
        stage.chapters.map(async (c) => ({
          ...c,
          body: (await parseMarkdown(c.body, { highlight: { theme: { default: 'github-dark', dark: 'github-dark' } } })).body,
        })),
      ),
    })),
  ),
})

// The text only changes with a new build, so it is parsed once.
let ready: ReturnType<typeof build> | undefined

export default defineEventHandler(() => (ready ??= build()))
