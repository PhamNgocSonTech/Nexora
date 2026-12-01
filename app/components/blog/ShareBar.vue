<script setup lang="ts">
const props = defineProps<{ title: string; slug: string }>()

const url = computed(() => {
  if (import.meta.server) return `/blog/${props.slug}`
  return `${window.location.origin}/blog/${props.slug}`
})

const shareX = computed(() => {
  const u = encodeURIComponent(url.value)
  const t = encodeURIComponent(props.title)
  return `https://twitter.com/intent/tweet?text=${t}&url=${u}`
})

const copied = ref(false)
async function copyLink() {
  try {
    await navigator.clipboard.writeText(url.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1600)
  } catch {
    // ignore
  }
}
</script>

<template>
  <div class="flex items-center gap-2">
    <a
      :href="shareX"
      target="_blank"
      rel="noopener"
      class="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 hover:text-accent-hi transition-colors border border-slate-800 hover:border-slate-700 rounded-md px-2.5 py-1.5"
      aria-label="Share on X"
    >
      <Icon name="lucide:twitter" class="h-3.5 w-3.5" />
      share
    </a>
    <button
      type="button"
      class="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 hover:text-accent-hi transition-colors border border-slate-800 hover:border-slate-700 rounded-md px-2.5 py-1.5"
      aria-label="Copy link"
      @click="copyLink"
    >
      <Icon :name="copied ? 'lucide:check' : 'lucide:link'" class="h-3.5 w-3.5" />
      {{ copied ? 'copied' : 'copy link' }}
    </button>
  </div>
</template>
