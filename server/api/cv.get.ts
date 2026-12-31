const FLOWCV = 'https://flowcv.com/resume/cqowhcpooded'

// The last good reading. FlowCV being down, or changing its page, never empties ours.
let last: FlowCv | null = null

const flowCv = defineCachedFunction(
  async (): Promise<FlowCv | null> => {
    try {
      const html = await $fetch<string>(FLOWCV, { responseType: 'text', headers: { 'User-Agent': 'node' }, timeout: 4000, retry: 0 })
      const read = readFlowCv(html)
      if (read) last = read
      else console.warn('[cv] FlowCV page could not be read, keeping the previous CV')
    } catch {
      console.warn('[cv] FlowCV did not answer, keeping the previous CV')
    }
    return last
  },
  // Edits on FlowCV show up here after a minute: the first visit then still gets the old CV and
  // starts the reading, the next one gets the new.
  { name: 'flowcv', getKey: () => 'cv', maxAge: 60, swr: true },
)

export default defineEventHandler(async () => buildCv(await flowCv()))
