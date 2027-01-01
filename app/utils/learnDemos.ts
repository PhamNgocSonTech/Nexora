// Things to play with inside the learn pages. The content names one by its key,
// and its code is only downloaded on pages that show it.
export const DEMOS = {
  computed: defineAsyncComponent(() => import('~/components/learn/ComputedDemo.vue')),
  hydration: defineAsyncComponent(() => import('~/components/learn/HydrationDemo.vue')),
  'plain-vs-ref': defineAsyncComponent(() => import('~/components/learn/PlainVsRef.vue')),
  'signal-graph': defineAsyncComponent(() => import('~/components/learn/SignalGraph.vue')),
  threshold: defineAsyncComponent(() => import('~/components/learn/Threshold.vue')),
  fog: defineAsyncComponent(() => import('~/components/learn/Fog.vue')),
  batch: defineAsyncComponent(() => import('~/components/learn/Batch.vue')),
  'reactivity-versions': defineAsyncComponent(() => import('~/components/learn/ReactivityVersions.vue')),
  'concern-map': defineAsyncComponent(() => import('~/components/learn/ConcernMap.vue')),
  'folder-move': defineAsyncComponent(() => import('~/components/learn/FolderMove.vue')),
}
export const demoOf = (key?: string) => DEMOS[key as keyof typeof DEMOS]
