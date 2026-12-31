// Optional: lists what the CV on FlowCV could use. The site updates itself without this.
import { buildCv, STINTS } from '../shared/utils/cv'
import { readFlowCv } from '../shared/utils/flowcv'

const FLOWCV = 'https://flowcv.com/resume/cqowhcpooded'

async function main() {
  const html = await (await fetch(FLOWCV)).text()
  const flow = readFlowCv(html)
  if (!flow) throw new Error('Không đọc được CV, có thể FlowCV đã đổi cách dựng trang.')
  const cv = buildCv(flow)
  const notes: string[] = []

  for (const s of STINTS.filter((s) => s.ahead))
    if (cv.stints.some((c) => c === s)) notes.push(`FlowCV chưa có ${s.place.vi}. Bản tiếng Anh:\n    ${s.role.en}\n${s.points!.map((p) => `    • ${p.en}`).join('\n')}`)
  for (const s of cv.stints.filter((s) => s.kind !== 'own'))
    for (const t of [s.role, ...(s.points ?? [])]) if (t.vi === t.en) notes.push(`Chưa có tiếng Việt: ${t.en}`)

  const links = new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]!).filter((u) => !/^https?:\/\/(www\.)?flowcv\.com/.test(u)))
  await Promise.all(
    [...links].map(async (url) => {
      const status = await fetch(url, { signal: AbortSignal.timeout(20_000) }).then((r) => r.status, () => 0)
      if ([0, 404, 410].includes(status)) notes.push(`Link không mở được: ${url}`)
    }),
  )
  console.log(notes.length ? notes.map((n) => `- ${n}`).join('\n') : 'CV ổn, không có gì cần sửa.')
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
