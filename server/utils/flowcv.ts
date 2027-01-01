import type { FlowCv } from '#shared/utils/flowcv'
import type { Sheet } from '#shared/utils/flowsheet'

export const FLOWCV_URL = 'https://flowcv.com/resume/cqowhcpooded'
type Reading = { flow: FlowCv | null; sheet: Sheet | null }

// The last good reading. FlowCV being down, or changing its page, never empties ours.
const last: Reading = { flow: null, sheet: null }

// Edits on FlowCV show up here after a minute: the first visit then still gets the old CV and
// starts the reading, the next one gets the new.
export const readCv = defineCachedFunction(
  async (): Promise<Reading> => {
    try {
      const html = await $fetch<string>(FLOWCV_URL, { responseType: 'text', headers: { 'User-Agent': 'node' }, timeout: 4000, retry: 0 })
      const flow = readFlowCv(html)
      const sheet = readSheet(html)
      if (!flow || !sheet) console.warn('[cv] FlowCV page could not be read, keeping the previous CV')
      last.flow = flow ?? last.flow
      last.sheet = sheet ?? last.sheet
    } catch {
      console.warn('[cv] FlowCV did not answer, keeping the previous CV')
    }
    return { ...last }
  },
  { name: 'flowcv', getKey: () => 'cv', maxAge: 60, swr: true },
)
