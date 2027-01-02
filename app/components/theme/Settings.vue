<script setup lang="ts">
const { theme, festive, glass, clear, motion, usual, reset } = useAppearance()
const { season, now } = useSeason()

const THEMES: { value: Theme; text: string }[] = [
  { value: 'auto', text: 'Theo thiết bị' },
  { value: 'light', text: 'Sáng' },
  { value: 'dark', text: 'Tối' },
]
const occasion = computed(() => occasionNote(season.value ?? seasonAt(now.value), now.value))

const panel = useTemplateRef<HTMLElement>('panel')
useLens(panel)
const route = useRoute()
watch(() => route.path, () => panel.value?.hidePopover?.())
</script>

<template>
  <section id="settings" ref="panel" popover aria-label="Cài đặt giao diện" class="settings glass print:hidden">
    <div class="mb-3 flex items-center justify-between">
      <h2 class="text-xl font-semibold tracking-tight text-slate-50">Giao diện</h2>
      <button type="button" popovertarget="settings" popovertargetaction="hide" aria-label="Đóng" class="close"><Icon name="lucide:x" class="h-5 w-5" /></button>
    </div>

    <fieldset class="themes">
      <legend class="sr-only">Nền trang</legend>
      <label v-for="t in THEMES" :key="t.value">
        <input v-model="theme" type="radio" name="theme" :value="t.value" class="sr-only" />
        <svg viewBox="0 0 120 76" aria-hidden="true">
          <rect width="120" height="76" :fill="t.value === 'dark' ? '#0a2c49' : '#bdeaf6'" />
          <path v-if="t.value === 'auto'" d="M74 0h46v76H46z" fill="#0a2c49" />
          <path d="M13 29h30M13 40h20" stroke-width="6" stroke-linecap="round" :stroke="t.value === 'dark' ? '#b9c6d6' : '#3b465e'" />
          <path d="M56 52l34-17 34 17-34 17z" fill="#5fe0dc" opacity=".35" />
          <path d="M64 48l26-13 26 13v6L90 67 64 54z" fill="#c9935a" />
          <path d="M64 48l26-13 26 13-26 13z" fill="#34d399" />
          <path d="M92 38l12-6v14l-12 6z" fill="#8a5cff" />
          <path d="M80 32l12 6v14l-12-6z" fill="#b79bff" />
          <path d="M80 32l12-6 12 6-12 6z" fill="#fbbf24" />
        </svg>
        {{ t.text }}
      </label>
    </fieldset>

    <div class="item">
      <ThemeToggle v-model="glass" title="Kính lỏng" note="Thanh menu và bảng nổi trong như kính" />
      <div class="reveal" :class="{ open: glass }" :inert="!glass">
        <label>
          <span class="sr-only">Độ trong của kính</span>
          <input v-model.number="clear" type="range" min="0" max="100" :style="{ '--at': `${clear}%` }" />
          <span class="flex justify-between text-[13px] text-slate-300" aria-hidden="true"><span>Mờ</span><span>Trong</span></span>
        </label>
      </div>
    </div>
    <div class="item"><ThemeToggle v-model="festive" title="Hiệu ứng theo dịp" :note="occasion" /></div>
    <div class="item"><ThemeToggle v-model="motion" title="Chuyển động" note="Sóng và hạt rơi. Tắt nếu máy chậm" /></div>

    <button type="button" class="reset" :disabled="usual" @click="reset">Đặt lại mặc định</button>
  </section>
</template>

<style scoped>
.settings {
  position: fixed;
  inset: 4.75rem max(0.75rem, calc(50vw - 38rem)) auto auto;
  width: 23.25rem;
  max-height: calc(100dvh - 5.75rem);
  margin: 0;
  overflow: auto;
  border: 1px solid rgb(var(--slate-700));
  border-radius: 1.75rem;
  background: rgb(var(--slate-900));
  padding: 1rem 1.25rem 0.75rem;
  font-size: 0.875rem;
  line-height: 1.45;
  color: rgb(var(--slate-200));
  box-shadow: 0 18px 50px -14px rgb(0 0 0 / 0.6);
  scrollbar-width: none;
  /* Shut. */
  opacity: 0;
  translate: 0 -0.5rem;
  scale: 0.97;
  transform-origin: 92% 0;
  transition:
    opacity 200ms,
    translate 300ms cubic-bezier(0.16, 1, 0.3, 1),
    scale 300ms cubic-bezier(0.16, 1, 0.3, 1),
    display 300ms allow-discrete,
    overlay 300ms allow-discrete;
}
.settings:popover-open {
  opacity: 1;
  translate: 0;
  scale: 1;
}
@starting-style {
  .settings:popover-open {
    opacity: 0;
    translate: 0 -0.5rem;
    scale: 0.97;
  }
}
.close {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  margin-right: -0.625rem;
  place-items: center;
  border-radius: 50%;
  transition: background-color 200ms;
}
.close:hover {
  background: rgb(var(--slate-400) / 0.22);
}
.themes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.625rem;
  margin-bottom: 0.875rem;
}
.themes label {
  position: relative;
  cursor: pointer;
  text-align: center;
  font-size: 0.8125rem;
}
.themes svg {
  display: block;
  width: 100%;
  margin-bottom: 0.375rem;
  border-radius: 0.875rem;
  outline: 2px solid transparent;
  outline-offset: 2px;
  transition: outline-color 200ms;
}
.themes label:has(:checked) {
  font-weight: 600;
  color: rgb(var(--slate-50));
}
.themes input:checked + svg {
  outline-color: rgb(var(--accent-hi));
}
.themes input:focus-visible + svg {
  outline: 3px solid rgb(var(--slate-50));
}
.item {
  border-top: 1px solid rgb(var(--slate-400) / 0.22);
  padding: 0.75rem 0;
}
.reveal {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 250ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms;
}
.reveal.open {
  grid-template-rows: 1fr;
  opacity: 1;
}
.reveal > label {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
input[type='range'] {
  display: block;
  width: 100%;
  height: 2.75rem;
  margin: 0;
  appearance: none;
  border-radius: 0.5rem;
  background: none;
  cursor: pointer;
}
input[type='range']::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(90deg, rgb(var(--accent-hi)) var(--at), rgb(var(--slate-400) / 0.4) var(--at));
}
input[type='range']::-webkit-slider-thumb {
  width: 2.25rem;
  height: 1.5rem;
  margin-top: -9px;
  appearance: none;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.35);
}
input[type='range']::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: rgb(var(--slate-400) / 0.4);
}
input[type='range']::-moz-range-progress {
  height: 6px;
  border-radius: 3px;
  background: rgb(var(--accent-hi));
}
input[type='range']::-moz-range-thumb {
  width: 2.25rem;
  height: 1.5rem;
  border: 0;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.35);
}
input[type='range']:focus-visible {
  outline: 2px solid rgb(var(--slate-50));
  outline-offset: -4px;
}
.reset {
  min-height: 2.75rem;
  font-weight: 500;
  color: rgb(var(--accent-hi));
}
.reset:disabled {
  color: rgb(var(--slate-400));
}
/* From the bottom on a phone, within reach of the thumb. */
@media (max-width: 767px) {
  .settings {
    inset: auto 0.625rem 0.625rem;
    width: auto;
    max-height: 84dvh;
    translate: 0 2.5rem;
    scale: 1;
  }
  @starting-style {
    .settings:popover-open {
      opacity: 0;
      translate: 0 2.5rem;
      scale: 1;
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .settings,
  .reveal {
    transition: none;
  }
}
</style>
