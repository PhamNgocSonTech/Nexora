// Counts how often each part of a demo really ran, so the drawing shows what Vue did
// and not what we expect it to do. Call `ran` inside the computed or effect itself.
export function useSignals() {
  // Plain numbers on purpose: counting must not make anything reactive.
  const count: Record<string, number> = {}
  const start: Record<string, number> = {}
  const runs = ref<Record<string, number>>({})
  const fired = ref<string[]>([])
  const round = ref(0)

  const ran = (id: string) => void (count[id] = (count[id] ?? 0) + 1)
  // The first run on load is not a rerun.
  onMounted(() => void Object.assign(start, count))

  async function change(source: string, apply: () => void) {
    const before = { ...count }
    apply()
    await nextTick()
    fired.value = [source, ...Object.keys(count).filter((id) => count[id] !== before[id])]
    runs.value = Object.fromEntries(Object.keys(count).map((id) => [id, count[id]! - (start[id] ?? 0)]))
    round.value++
  }
  return { ran, change, fired, round, runs: (id: string) => runs.value[id] ?? 0 }
}
