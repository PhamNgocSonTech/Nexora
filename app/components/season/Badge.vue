<script setup lang="ts">
const props = defineProps<{ season: Season; text: string }>()

const info = computed(() => seasonInfo(props.season.key))
const button = useTemplateRef<HTMLElement>('button')
const { festive } = useAppearance()
const left = ref('1rem')

// Opens under the badge, or as near as the screen allows.
function place() {
  const at = button.value?.getBoundingClientRect().left ?? 16
  left.value = `${Math.max(16, Math.min(at, innerWidth - 356))}px`
}
</script>

<template>
  <div class="flex min-w-0 max-[419px]:hidden">
    <!-- eslint-disable vue/no-v-html -- drawings from seasonArt.ts -->
    <button ref="button" type="button" class="badge" popovertarget="season-note" :aria-label="text">
      <svg viewBox="0 0 24 24" aria-hidden="true" v-html="seasonIcon(season.key)" />
      <span class="max-md:hidden">{{ text }}</span>
    </button>
    <div id="season-note" popover class="note glass" :style="{ left }" @beforetoggle="place">
      <div class="flex items-start gap-3.5 border-b border-slate-800 pb-3.5">
        <svg viewBox="0 0 24 24" class="h-10 w-10 flex-none" aria-hidden="true" v-html="seasonIcon(season.key)" />
        <div>
          <p class="text-[15px] font-semibold text-slate-50">{{ text }}</p>
          <p>{{ info.wish }}</p>
        </div>
      </div>
      <ThemeToggle v-model="festive" title="Hiệu ứng theo dịp" class="mt-2" />
    </div>
  </div>
</template>

<style scoped>
.badge {
  display: flex;
  height: 2.125rem;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
  border-radius: 0.6rem;
  background: color-mix(in oklab, var(--season) 15%, transparent);
  padding: 0 0.75rem 0 0.5rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: color-mix(in oklab, var(--season), #fff 62%);
  transition: background-color 200ms;
}
.badge:hover {
  background: color-mix(in oklab, var(--season) 26%, transparent);
}
.badge svg {
  width: 1.3rem;
  flex: none;
}
.light .badge {
  background: color-mix(in oklab, var(--season) 20%, #fff);
  color: color-mix(in oklab, var(--season), #1a0d05 66%);
}
.note {
  position: fixed;
  inset: 4.75rem auto auto;
  width: min(21.25rem, calc(100vw - 2rem));
  margin: 0;
  border: 1px solid rgb(var(--slate-700));
  border-radius: 1.25rem;
  background: rgb(var(--slate-900));
  padding: 1rem;
  font-size: 0.875rem;
  line-height: 1.5;
  color: rgb(var(--slate-300));
  box-shadow: 0 18px 40px -12px rgb(0 0 0 / 0.45);
}
@media (max-width: 767px) {
  .badge,
  .light .badge {
    width: 1.875rem;
    height: 2.75rem;
    justify-content: center;
    background: none;
    padding: 0;
  }
  .badge svg {
    width: 1.5rem;
  }
}
</style>
