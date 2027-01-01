// Things to play with inside the learn pages. The content names one by its key,
// and its code is only downloaded on pages that show it.
export const DEMOS = {
  computed: defineAsyncComponent(() => import('~/components/learn/ComputedDemo.vue')),
  hydration: defineAsyncComponent(() => import('~/components/learn/HydrationDemo.vue')),
  'reactivity-versions': defineAsyncComponent(() => import('~/components/learn/ReactivityVersions.vue')),
  'concern-map': defineAsyncComponent(() => import('~/components/learn/ConcernMap.vue')),
  'folder-move': defineAsyncComponent(() => import('~/components/learn/FolderMove.vue')),
}
export const demoOf = (key?: string) => DEMOS[key as keyof typeof DEMOS]
