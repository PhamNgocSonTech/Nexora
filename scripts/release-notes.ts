// Prints the current release for GitHub: its notes, or with `tag` / `title` just that line.
import { CHANGE_KINDS, CURRENT } from '../shared/utils/releases'

const parts: Record<string, string> = {
  tag: `v${CURRENT.version}`,
  title: `v${CURRENT.version}: ${CURRENT.title}`,
}
const notes = CHANGE_KINDS.filter((k) => CURRENT[k.key]?.length).map((k) => `## ${k.text}\n\n${CURRENT[k.key]!.map((l) => `- ${l}`).join('\n')}`)
console.log(parts[process.argv[2] ?? ''] ?? notes.join('\n\n'))
