<script setup lang="ts">
const SEEN = 'nexora-release-seen'
const { incoming, checkedAt, dismissed } = useRelease()
const { $checkRelease } = useNuxtApp()

const tab = ref<'new' | 'soon'>('new')
const picked = ref(CURRENT)
const months = computed(() => {
  const groups: { name: string; releases: Release[] }[] = []
  for (const r of RELEASES) {
    const [year, month] = r.date.split('-')
    const name = `Tháng ${Number(month)}/${year}`
    const last = groups.at(-1)
    if (last?.name === name) last.releases.push(r)
    else groups.push({ name, releases: [r] })
  }
  return groups
})
const island = computed(() => ISLANDS.find((i) => i.key === picked.value.island) ?? CORE)
const groups = computed(() => CHANGE_KINDS.flatMap((k) => (picked.value[k.key]?.length ? [{ ...k, lines: picked.value[k.key]! }] : [])))

const list = useTemplateRef<HTMLElement>('list')
function pick(r: Release) {
  picked.value = r
  list.value?.scrollTo?.({ top: 0 })
}

const TABS = [
  { key: 'new', text: 'Mới cập nhật' },
  { key: 'soon', text: 'Sắp có' },
] as const

// Entries after this one are marked as unread. A first visit has nothing to catch up on.
const seen = ref(CURRENT.version)
const unread = computed(() => releasesSince(seen.value))
const marked = ref(0)
onMounted(() => {
  const saved = localStorage.getItem(SEEN)
  if (saved) seen.value = saved
  else localStorage.setItem(SEEN, CURRENT.version)
  marked.value = unread.value
})
function onToggle(e: Event) {
  if ((e as ToggleEvent).newState !== 'open') return
  marked.value = unread.value
  picked.value = CURRENT
  seen.value = CURRENT.version
  localStorage.setItem(SEEN, CURRENT.version)
  void $checkRelease?.()
}

const panel = useTemplateRef<HTMLElement>('panel')
const route = useRoute()
watch(() => route.fullPath, () => panel.value?.hidePopover?.())

// Says its name for a moment on the first page of a visit, then shrinks to the icon.
const hello = ref(false)
let quiet: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (sessionStorage.getItem('nexora-hello')) return
  sessionStorage.setItem('nexora-hello', '1')
  hello.value = true
  quiet = setTimeout(() => (hello.value = false), 7000)
})
onBeforeUnmount(() => clearTimeout(quiet))

const { y } = useWindowScroll()
const away = ref(false)
watch(y, (now, before) => {
  if (Math.abs(now - before) > 4) away.value = now > before && now > 120
})

const tabs = useTemplateRef<HTMLElement>('tabs')
function swap() {
  tab.value = tab.value === 'new' ? 'soon' : 'new'
  void nextTick(() => tabs.value?.querySelector<HTMLElement>('[aria-selected=true]')?.focus())
}

const isNext = computed(() => incoming.value && !RELEASES.some((r) => r.version === incoming.value!.version))
const clock = computed(() => checkedAt.value && new Date(checkedAt.value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }))
const reload = () => location.reload()
</script>

<template>
  <div class="print:hidden">
    <!-- In the margin where there is one. On narrower screens it steps aside while scrolling down. -->
    <button type="button" popovertarget="whats-new" class="edge glass" :class="{ hello, away }" :aria-label="`Có gì mới, Nexora v${CURRENT.version}`" @focus="away = false">
      <Icon name="lucide:sparkles" class="h-5 w-5 shrink-0 text-accent-hi" />
      <span class="edge-text"><span>Có gì mới</span></span>
      <span v-if="unread" class="tabular absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-ink">{{ unread }}</span>
    </button>

    <section id="whats-new" ref="panel" popover="auto" aria-label="Nexora có gì mới" class="panel" @toggle="onToggle">
      <header class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-5 sm:px-7 sm:pt-6">
        <div class="min-w-0 flex-1">
          <h2 class="text-2xl font-semibold text-slate-50">Nexora có gì mới</h2>
          <p v-if="incoming" class="mt-1 text-sm font-medium text-amber-300">Bạn đang ở v{{ CURRENT.version }}, đã có phiên bản mới hơn.</p>
          <p v-else-if="checkedAt" class="mt-1 flex items-center gap-1.5 text-sm text-slate-300"><Icon name="lucide:check" class="h-4 w-4 shrink-0 text-emerald-400" />v{{ CURRENT.version }} là phiên bản mới nhất, kiểm tra lúc {{ clock }}</p>
          <p v-else class="mt-1 text-sm text-slate-300">Phiên bản v{{ CURRENT.version }}</p>
        </div>
        <button type="button" popovertarget="whats-new" popovertargetaction="hide" aria-label="Đóng" class="-mr-2 rounded-md p-2 text-slate-300 transition-colors hover:text-slate-50"><Icon name="lucide:x" class="block h-5 w-5" /></button>
        <button v-if="incoming" type="button" class="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent-hover" @click="reload">Tải lại để cập nhật</button>
      </header>
      <div ref="tabs" role="tablist" aria-label="Xem" class="mt-3 flex gap-6 border-b border-slate-800 px-5 sm:px-7">
        <button
          v-for="t in TABS" :id="`whats-tab-${t.key}`" :key="t.key" type="button" role="tab" :aria-selected="tab === t.key" :tabindex="tab === t.key ? 0 : -1" aria-controls="whats-list"
          class="-mb-px border-b-2 pb-3 pt-1 text-sm font-medium transition-colors" :class="tab === t.key ? 'border-accent text-slate-50' : 'border-transparent text-slate-400 hover:text-slate-100'"
          @click="tab = t.key" @keydown.left.prevent="swap" @keydown.right.prevent="swap"
        >{{ t.text }}</button>
      </div>

      <div class="body" :class="{ split: tab === 'new' }">
        <nav v-if="tab === 'new'" aria-label="Các phiên bản" class="rail">
          <div v-for="m in months" :key="m.name" class="month">
            <p class="month-name">{{ m.name }}</p>
            <ul class="contents sm:block">
              <li v-for="r in m.releases" :key="r.version">
                <button type="button" :data-release="r.version" :aria-current="r.version === picked.version" class="pick" @click="pick(r)">
                  <span class="tabular min-w-11 shrink-0 font-semibold">{{ r.version }}</span>
                  <span class="name">{{ r.title }}</span>
                  <span v-if="releasesSince(r.version) < marked" class="ml-auto h-2 w-2 shrink-0 rounded-full bg-accent"><span class="sr-only">chưa xem</span></span>
                </button>
              </li>
            </ul>
          </div>
        </nav>

        <div id="whats-list" ref="list" role="tabpanel" :aria-labelledby="`whats-tab-${tab}`" tabindex="0" class="min-h-0 min-w-0 overflow-y-auto overscroll-contain">
          <article v-if="tab === 'new'">
            <div class="sea dark-scene">
              <div class="relative z-10 max-w-[60%]">
                <p class="tabular text-sm text-cyan-100">v{{ picked.version }}, {{ releaseDate(picked) }}</p>
                <h3 class="mt-1 text-xl font-semibold leading-snug text-white sm:text-2xl">{{ picked.title }}</h3>
              </div>
              <div :key="picked.version" class="art" :class="{ tall: island.key === 'core' }"><HomeIslandArt :island="island" water /></div>
            </div>
            <div class="space-y-7 px-5 py-6 sm:px-7">
              <section v-for="g in groups" :key="g.key" class="group-row" :class="g.key">
                <h4><span class="pill">{{ g.text }}</span></h4>
                <ul class="line">
                  <li v-for="l in g.lines" :key="l">{{ l }}</li>
                </ul>
              </section>
              <NuxtLink v-if="picked.to" :to="picked.to" class="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-slate-400" @click="panel?.hidePopover()">Xem thử <Icon name="lucide:arrow-right" class="h-4 w-4" /></NuxtLink>
            </div>
          </article>

          <ol v-else class="line soon px-5 py-7 sm:px-7">
            <li v-for="(s, i) in SOON" :key="s.title">
              <h3 class="font-semibold text-slate-50">{{ s.title }}<span v-if="!i" class="pill ml-3">Tiếp theo</span></h3>
              <p class="mt-1 text-slate-300">{{ s.note }}</p>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <div role="status">
      <div v-if="incoming && !dismissed" class="notice">
        <p class="font-semibold text-slate-50">{{ isNext ? `Đã có Nexora v${incoming.version}` : 'Nexora vừa được cập nhật' }}</p>
        <p class="mt-1 text-sm leading-relaxed text-slate-300">{{ isNext ? incoming.title : 'Tải lại để dùng phiên bản mới nhất.' }}</p>
        <div class="mt-3 flex gap-3">
          <button type="button" class="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent-hover" @click="reload">Tải lại</button>
          <button type="button" class="rounded-lg px-3 py-2.5 text-sm text-slate-200 transition-colors hover:text-slate-50" @click="dismissed = true">Để sau</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.edge {
  position: fixed;
  bottom: 0.875rem;
  left: 0.875rem;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  padding: 0.6875rem;
  border: 1px solid rgb(var(--slate-600));
  border-radius: 0.875rem;
  background: rgb(var(--slate-900));
  color: rgb(var(--slate-100));
  font-size: 0.875rem;
  font-weight: 500;
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.45);
  transition: background-color 0.2s, border-color 0.2s, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s;
}
.edge:hover {
  border-color: rgb(var(--slate-400));
  background: rgb(var(--slate-800));
}
/* Opens to its name by animating the column, so the width follows the words. */
.edge-text {
  display: grid;
  grid-template-columns: 0fr;
  transition: grid-template-columns 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.edge-text > span {
  overflow: hidden;
  white-space: nowrap;
  text-indent: 0.5rem;
}
.hello .edge-text,
.edge:hover .edge-text,
.edge:focus-visible .edge-text {
  grid-template-columns: 1fr;
}
@media (max-width: 1279.98px) {
  .edge.away {
    transform: translateY(5rem);
    opacity: 0;
    pointer-events: none;
  }
}
@media (min-width: 1440px) {
  .edge-text {
    grid-template-columns: 1fr;
  }
}
.panel {
  position: fixed;
  inset: auto 0 0;
  width: 100%;
  max-width: 100vw;
  height: 88dvh;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 1.25rem 1.25rem 0 0;
  background: rgb(var(--slate-900));
  color: inherit;
  box-shadow: 0 12px 60px rgb(0 0 0 / 0.55);
  overflow: hidden;
}
.panel::backdrop {
  background: rgb(var(--slate-950) / 0.6);
}
/* Only while open: a display of our own would show a closed popover. */
.panel:popover-open {
  display: flex;
  flex-direction: column;
}
.body {
  display: grid;
  flex: 1;
  min-height: 0;
}
.body.split {
  grid-template-rows: auto minmax(0, 1fr);
}
/* A strip of numbers on a phone, a list with names beside the release on wider screens. */
.rail {
  display: flex;
  gap: 0.375rem;
  overflow-x: auto;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid rgb(var(--slate-800));
}
.month {
  display: contents;
}
.month-name,
.name {
  display: none;
}
.pick {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.875rem;
  border-radius: 0.5rem;
  color: rgb(var(--slate-300));
  font-size: 0.875rem;
  text-align: left;
  transition: background-color 0.15s, color 0.15s;
}
.pick:hover {
  color: rgb(var(--slate-50));
}
.pick[aria-current='true'] {
  background: rgb(var(--slate-700));
  color: rgb(var(--slate-50));
}
.sea {
  --shelf: #5fe0dc;
  --foam: #f0fdff;
  position: relative;
  display: flex;
  min-height: 9.5rem;
  align-items: center;
  overflow: hidden;
  padding: 1.25rem;
  background: linear-gradient(100deg, #0c4a6e, #0e7490);
}
.art {
  position: absolute;
  right: 1rem;
  top: 1.1rem;
  width: 7.5rem;
  animation: surface 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
/* The castle carries the logo above its roof. */
.art.tall {
  top: 2.4rem;
  width: 6rem;
}
.group-row {
  display: grid;
  gap: 0.875rem;
}
.added {
  --tone: var(--emerald-400);
}
.better {
  --tone: var(--violet-400);
}
.fixed {
  --tone: var(--amber-300);
  position: static;
}
.soon {
  --tone: var(--accent-hi);
}
.pill {
  display: inline-block;
  border-radius: 999px;
  padding: 0.2rem 0.75rem;
  background: rgb(var(--tone) / 0.16);
  color: rgb(var(--tone));
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0;
}
.line > li {
  position: relative;
  padding: 0 0 1.125rem 1.75rem;
  color: rgb(var(--slate-200));
  line-height: 1.6;
}
.line > li:last-child {
  padding-bottom: 0;
}
.line > li::before {
  content: '';
  position: absolute;
  left: 0.25rem;
  top: 0.55em;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: rgb(var(--tone));
}
.line > li:not(:last-child)::after {
  content: '';
  position: absolute;
  left: calc(0.5rem - 0.5px);
  top: calc(0.55em + 0.875rem);
  bottom: -0.15em;
  width: 1px;
  background: rgb(var(--slate-700));
}
.soon > li {
  padding-bottom: 1.75rem;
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
  background: rgb(var(--slate-800));
  box-shadow: 0 8px 32px rgb(0 0 0 / 0.5);
  animation: rise 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
@media (min-width: 640px) {
  .panel {
    inset: 0;
    width: min(56rem, calc(100vw - 3rem));
    height: min(40rem, 86dvh);
    margin: auto;
    border-radius: 1.25rem;
  }
  .body.split {
    grid-template: minmax(0, 1fr) / 17rem minmax(0, 1fr);
  }
  .rail {
    display: block;
    overflow: hidden auto;
    overscroll-behavior: contain;
    padding: 1rem 0.75rem 1.5rem;
    border-right: 1px solid rgb(var(--slate-800));
    border-bottom: 0;
  }
  .month {
    display: block;
  }
  .month + .month {
    margin-top: 1.25rem;
  }
  .month-name {
    display: block;
    padding: 0 0.875rem 0.375rem;
    color: rgb(var(--slate-400));
    font-size: 0.8125rem;
  }
  .name {
    display: block;
    line-height: 1.4;
  }
  .sea {
    padding: 1.5rem 1.75rem;
  }
  .art {
    right: 2.25rem;
    top: 1.1rem;
  }
  .group-row {
    grid-template-columns: 6.5rem minmax(0, 1fr);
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
@keyframes surface {
  from {
    transform: translateY(1.5rem);
    opacity: 0.3;
  }
}
@media (prefers-reduced-motion: reduce) {
  .edge,
  .edge-text {
    transition: none;
  }
  .art,
  .panel:popover-open,
  .notice {
    animation: none;
  }
}
</style>
