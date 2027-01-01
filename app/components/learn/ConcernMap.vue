<script setup lang="ts">
const picked = ref<Concern>('search')
const concern = computed(() => CONCERNS.find((c) => c.key === picked.value)!)
const SIDES = [
  { name: 'Options API', lines: OPTIONS },
  { name: 'Composition API', lines: COMPOSITION },
]
</script>

<template>
  <figure class="rounded-xl bg-slate-900 p-5 sm:p-7">
    <figcaption class="text-lg font-semibold text-slate-50">Muốn sửa một tính năng, phải đọc mấy chỗ?</figcaption>
    <p class="mt-2 max-w-[62ch] leading-relaxed text-slate-300">Cùng một component có ba tính năng. Chọn một tính năng để xem code của nó nằm ở đâu.</p>
    <div class="mt-5 flex flex-wrap gap-3">
      <button
        v-for="c in CONCERNS" :key="c.key" type="button" :aria-pressed="c.key === picked"
        class="rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors"
        :class="c.key === picked ? 'border-transparent text-ink' : 'border-slate-600 text-slate-100 hover:border-slate-400'"
        :style="c.key === picked ? { background: c.color } : undefined"
        @click="picked = c.key"
      >
        {{ c.label }}
      </button>
    </div>

    <div class="mt-7 grid gap-x-10 gap-y-8 lg:grid-cols-2">
      <div v-for="s in SIDES" :key="s.name" class="min-w-0">
        <p class="flex flex-wrap items-baseline justify-between gap-x-4 text-slate-50" aria-live="polite">
          <span class="font-semibold">{{ s.name }}</span>
          <span class="tabular text-sm text-tint" :style="{ '--c': concern.color }" :data-places="s.name">{{ places(s.lines, picked) }} chỗ trong file</span>
        </p>
        <pre class="mt-3 overflow-x-auto rounded-lg bg-slate-950 py-3 text-[13px] leading-[1.6]" tabindex="0"><code class="block w-max min-w-full"><span
          v-for="([text, about], i) in s.lines" :key="i" class="line block px-4"
          :class="about === picked ? 'on' : ''" :style="{ '--tint': concern.color }"
        >{{ text || ' ' }}</span></code></pre>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.line {
  color: #8391a7;
  transition: color 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.on {
  color: rgb(var(--slate-50));
  background-color: color-mix(in srgb, var(--tint) 24%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  .line {
    transition: none;
  }
}
</style>
