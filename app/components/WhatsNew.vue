<script setup lang="ts">
const SEEN = 'nexora-release-seen'
const { incoming, checkedAt, dismissed } = useRelease()
const { $checkRelease } = useNuxtApp()

const tab = ref<'new' | 'soon'>('new')
const TABS = [
  { key: 'new', text: 'Mới cập nhật' },
  { key: 'soon', text: 'Sắp có' },
] as const

// Entries after this one are marked as unread. A first visit has nothing to catch up on.
const seen = ref(CURRENT.n)
const unread = computed(() => seen.value < CURRENT.n)
const marked = ref(CURRENT.n)
onMounted(() => {
  const saved = Number(localStorage.getItem(SEEN))
  if (saved) seen.value = saved
  else localStorage.setItem(SEEN, String(CURRENT.n))
  marked.value = seen.value
})
function onToggle(e: Event) {
  if ((e as ToggleEvent).newState !== 'open') return
  marked.value = seen.value
  seen.value = CURRENT.n
  localStorage.setItem(SEEN, String(CURRENT.n))
  void $checkRelease?.()
}

const panel = useTemplateRef<HTMLElement>('panel')
const route = useRoute()
watch(() => route.fullPath, () => panel.value?.hidePopover?.())

const tabs = useTemplateRef<HTMLElement>('tabs')
function swap() {
  tab.value = tab.value === 'new' ? 'soon' : 'new'
  void nextTick(() => tabs.value?.querySelector<HTMLElement>('[aria-selected=true]')?.focus())
}

const isNext = computed(() => (incoming.value?.n ?? 0) > CURRENT.n)
const clock = computed(() => checkedAt.value && new Date(checkedAt.value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }))
const reload = () => location.reload()
</script>

<template>
  <div class="print:hidden">
    <!-- Beside the page where there is a margin for it. Narrower screens have the same button in the footer. -->
    <button type="button" popovertarget="whats-new" class="edge" :aria-label="`Nexora bản ${CURRENT.n}, xem có gì mới`">
      <Icon name="lucide:sparkles" class="h-4 w-4 shrink-0" /><span class="edge-text">Bản {{ CURRENT.n }}</span>
      <span v-if="unread" class="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-slate-950 bg-accent" />
    </button>

    <section id="whats-new" ref="panel" popover="auto" aria-label="Nexora có gì mới" class="panel" @toggle="onToggle">
      <div class="flex max-h-[inherit] flex-col">
        <header class="border-b border-slate-800 px-5 pb-0 pt-5">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="text-xl font-semibold text-slate-50">Nexora bản {{ CURRENT.n }}</h2>
              <p v-if="incoming" class="mt-1 text-sm font-medium text-amber-300">Đã có bản mới hơn trên server.</p>
              <p v-else-if="checkedAt" class="mt-1 flex items-center gap-1.5 text-sm text-slate-300"><Icon name="lucide:check" class="h-4 w-4 text-accent-hi" />Bạn đang ở bản mới nhất, kiểm tra lúc {{ clock }}</p>
              <p v-else class="mt-1 text-sm text-slate-300">Ra ngày {{ releaseDate(CURRENT) }}</p>
            </div>
            <button type="button" popovertarget="whats-new" popovertargetaction="hide" aria-label="Đóng" class="-mr-2 -mt-1 rounded-md p-2 text-slate-300 transition-colors hover:text-slate-50"><Icon name="lucide:x" class="block h-5 w-5" /></button>
          </div>
          <button v-if="incoming" type="button" class="mt-4 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi" @click="reload">Tải lại để lấy bản mới</button>
          <div ref="tabs" role="tablist" aria-label="Xem" class="mt-4 flex gap-6">
            <button
              v-for="t in TABS" :id="`whats-${t.key}`" :key="t.key" type="button" role="tab" :aria-selected="tab === t.key" :tabindex="tab === t.key ? 0 : -1" aria-controls="whats-list"
              class="border-b-2 pb-3 pt-1 text-sm font-medium transition-colors" :class="tab === t.key ? 'border-accent text-slate-50' : 'border-transparent text-slate-400 hover:text-slate-100'"
              @click="tab = t.key" @keydown.left.prevent="swap" @keydown.right.prevent="swap"
            >{{ t.text }}</button>
          </div>
        </header>

        <div id="whats-list" role="tabpanel" :aria-labelledby="`whats-${tab}`" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          <ol v-if="tab === 'new'" class="divide-y divide-slate-800">
            <li v-for="r in RELEASES" :key="r.n" class="py-5">
              <p class="tabular flex items-center gap-2 text-sm text-slate-400">Bản {{ r.n }}, {{ releaseDate(r) }}<span v-if="r.n > marked" class="rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-slate-950">Chưa xem</span></p>
              <h3 class="mt-1 font-semibold text-slate-50">{{ r.title }}</h3>
              <ul class="mt-1.5 space-y-1 text-sm leading-relaxed text-slate-300"><li v-for="c in r.changes" :key="c">{{ c }}</li></ul>
              <NuxtLink v-if="r.to" :to="r.to" class="mt-2 inline-block py-1 text-sm text-slate-100 underline decoration-accent underline-offset-4 transition-colors hover:text-accent-hi" @click="panel?.hidePopover()">Xem thử</NuxtLink>
            </li>
          </ol>
          <ul v-else class="divide-y divide-slate-800">
            <li v-for="s in SOON" :key="s.title" class="py-5">
              <h3 class="font-semibold text-slate-50">{{ s.title }}</h3>
              <p class="mt-1 text-sm leading-relaxed text-slate-300">{{ s.note }}</p>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <div role="status">
      <div v-if="incoming && !dismissed" class="notice">
        <p class="font-semibold text-slate-50">{{ isNext ? `Nexora vừa có bản ${incoming.n}` : 'Nexora vừa được sửa vài chỗ nhỏ' }}</p>
        <p class="mt-1 text-sm leading-relaxed text-slate-300">{{ isNext ? incoming.title : 'Tải lại để dùng bản mới nhất.' }}</p>
        <div class="mt-3 flex gap-3">
          <button type="button" class="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi" @click="reload">Tải lại</button>
          <button type="button" class="rounded-lg px-3 py-2.5 text-sm text-slate-200 transition-colors hover:text-slate-50" @click="dismissed = true">Để sau</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.edge {
  position: fixed;
  bottom: 1rem;
  left: 0.875rem;
  z-index: 40;
  display: none;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: #0f172a;
  color: #e2e8f0;
  font-size: 0.875rem;
  font-weight: 500;
  box-shadow: 0 4px 14px rgb(0 0 0 / 0.35);
  transition: background-color 0.2s, color 0.2s;
}
.edge:hover {
  background: #1e293b;
  color: #f8fafc;
}
.edge-text {
  display: none;
}
@media (min-width: 1280px) {
  .edge {
    display: inline-flex;
  }
}
@media (min-width: 1440px) {
  .edge-text {
    display: inline;
  }
}
.panel {
  position: fixed;
  inset: auto auto 0 0;
  width: 100%;
  max-width: 100vw;
  max-height: 80dvh;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 1rem 1rem 0 0;
  background: #0f172a;
  color: inherit;
  box-shadow: 0 -8px 40px rgb(0 0 0 / 0.5);
}
.panel:popover-open {
  animation: rise 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.notice {
  position: fixed;
  inset: auto 1rem 1rem;
  z-index: 50;
  padding: 1.25rem;
  border-radius: 1rem;
  background: #1e293b;
  box-shadow: 0 8px 32px rgb(0 0 0 / 0.5);
  animation: rise 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
@media (min-width: 640px) {
  .panel {
    inset: auto auto 1rem 1rem;
    width: 25rem;
    max-height: min(40rem, 82dvh);
    border-radius: 1rem;
  }
  .notice {
    right: auto;
    width: 22rem;
  }
}
@keyframes rise {
  from {
    transform: translateY(1.5rem);
    opacity: 0.4;
  }
}
@media (prefers-reduced-motion: reduce) {
  .panel:popover-open,
  .notice {
    animation: none;
  }
}
</style>
