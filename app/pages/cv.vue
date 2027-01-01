<script setup lang="ts">
definePageMeta({ viewTransition: { enabled: true } })

// One CV, edited in one place. This page shows what is on FlowCV, in the same order and words.
const { data, error, refresh } = await useFetch('/api/cv/sheet')
const sheet = computed(() => data.value?.sheet)
const source = computed(() => data.value?.source)
// FlowCV fills the left column first.
const columnsOf = <T>(groups: T[]) => [groups.slice(0, Math.ceil(groups.length / 2)), groups.slice(Math.ceil(groups.length / 2))]
const print = () => window.print()
const shown = ref(true)

const { opened } = useGalleryDoor()
opened.value = DESK.key

useSeoMeta({
  title: () => `${sheet.value?.name ?? PERSON.name.en} - ${sheet.value?.title ?? PERSON.title} - CV`,
  description: () => `CV của ${PERSON.name.vi}, ${sheet.value?.title ?? PERSON.title}. Luôn khớp với bản gốc trên FlowCV.`,
})
</script>

<template>
  <div class="desk container-page">
    <div class="tools">
      <NuxtLink to="/portfolio" class="tool"><Icon name="lucide:arrow-left" class="h-4 w-4" />Về phòng tranh</NuxtLink>
      <span class="flex flex-wrap items-center gap-2">
        <a v-if="source" :href="source" target="_blank" rel="noopener" class="tool"><Icon name="lucide:external-link" class="h-4 w-4" />Bản gốc trên FlowCV</a>
        <button v-if="sheet" type="button" class="tool main" @click="print()"><Icon name="lucide:printer" class="h-4 w-4" />In hoặc lưu PDF</button>
      </span>
    </div>

    <div v-if="!sheet" class="mx-auto max-w-[52rem] py-16">
      <p class="text-lg text-slate-200">Chưa đọc được CV từ FlowCV.</p>
      <p class="mt-2 text-slate-300">Bạn có thể mở thẳng bản gốc, hoặc thử lại sau ít phút.</p>
      <button type="button" class="mt-5 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-500" @click="refresh()">Thử lại</button>
      <p v-if="error" class="sr-only">{{ error.message }}</p>
    </div>

    <article v-else class="paper" lang="en" :style="{ '--cv': sheet.accent }">
      <header>
        <img v-if="sheet.photo && shown" :src="sheet.photo" :alt="sheet.name" width="145" height="145" referrerpolicy="no-referrer" class="photo" @error="shown = false">
        <div class="min-w-0">
          <h1>{{ sheet.name }}</h1>
          <p class="title">{{ sheet.title }}</p>
          <ul class="details">
            <li v-for="d in sheet.details" :key="d.key">
              <svg v-if="d.icon" :viewBox="d.icon.box" aria-hidden="true"><path v-for="p in d.icon.paths" :key="p" :d="p" /></svg>
              <a v-if="d.url" :href="d.url">{{ d.text }}</a><template v-else>{{ d.text }}</template>
            </li>
          </ul>
        </div>
      </header>

      <section v-for="s in sheet.sections" :key="s.id">
        <h2>
          <svg v-if="s.icon" :viewBox="s.icon.box" aria-hidden="true"><path v-for="p in s.icon.paths" :key="p" :d="p" /></svg>{{ s.heading }}
        </h2>
        <svg class="zigzag" aria-hidden="true"><defs><pattern :id="`z-${s.id}`" width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0 5 4 1 8 5" fill="none" stroke="currentColor" stroke-width="1.4" /></pattern></defs><rect width="100%" height="6" :fill="`url(#z-${s.id})`" /></svg>

        <div v-for="(e, i) in s.entries" :key="i" class="entry" :class="{ wide: !e.date && !e.place }">
          <div class="min-w-0">
            <h3><a v-if="e.url" :href="e.url" target="_blank" rel="noopener">{{ e.title }}<Icon name="lucide:link" class="chain" /></a><template v-else>{{ e.title }}</template></h3>
            <p v-if="e.subtitle" class="italic"><a v-if="e.subtitleUrl" :href="e.subtitleUrl" target="_blank" rel="noopener">{{ e.subtitle }}<Icon name="lucide:link" class="chain" /></a><template v-else>{{ e.subtitle }}</template></p>
            <CvLines :lines="e.lines" />
          </div>
          <div v-if="e.date || e.place" class="when"><p class="date">{{ e.date }}</p><p>{{ e.place }}</p></div>
        </div>

        <div v-if="s.groups.length" class="groups">
          <div v-for="(column, i) in columnsOf(s.groups)" :key="i">
            <div v-for="g in column" :key="g.name" class="group-of">
              <h3>{{ g.name }}</h3>
              <CvLines :lines="g.lines" />
            </div>
          </div>
        </div>
      </section>
    </article>

    <p v-if="sheet" class="note">CV này lấy trực tiếp từ FlowCV. Số điện thoại, ngày sinh và địa chỉ chỉ có ở bản gốc.</p>
  </div>
</template>

<style scoped>
.desk {
  padding-top: 2rem;
}
.tools {
  margin: 0 auto 1.25rem;
  display: flex;
  max-width: 52rem;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.tool {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.6rem;
  padding: 0 0.9rem;
  font-size: 0.9375rem;
  color: rgb(var(--slate-200));
  transition: background-color 200ms;
}
.tool:first-child {
  margin-left: -0.9rem;
}
.tool:hover {
  background: rgb(var(--slate-900));
}
.main {
  background: rgb(var(--accent));
  font-weight: 500;
  color: #020617;
}
.main:hover {
  background: rgb(var(--accent-hover));
}
.note {
  margin: 1.25rem auto 0;
  max-width: 52rem;
  font-size: 0.875rem;
  color: rgb(var(--slate-400));
}

/* The look of the CV on FlowCV: its font, sizes, colours and spacing. */
.paper {
  view-transition-name: painting;
  margin: 0 auto;
  max-width: 52rem;
  border-radius: 6px;
  background: rgb(249 250 251);
  padding: clamp(1.5rem, 8vw, 5.2rem) clamp(1.25rem, 9vw, 5.2rem);
  font-family: 'Source Code Pro', ui-monospace, monospace;
  font-size: 10pt;
  line-height: 19px;
  color: rgb(17 24 39);
}
header {
  display: flex;
  gap: 1.75rem;
}
.photo {
  flex: none;
  align-self: flex-start;
  margin-top: 5px;
  border-radius: 50%;
  object-fit: cover;
}
h1,
.title {
  letter-spacing: 0;
  color: var(--cv);
  overflow-wrap: anywhere;
}
h1 {
  font-size: 24pt;
  font-weight: 700;
  line-height: 38px;
}
.title {
  margin-top: 0.2rem;
  font-size: 18pt;
  font-style: italic;
  line-height: 28px;
}
.details {
  margin-top: 0.8rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.4rem;
}
.details li {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.63em;
  overflow-wrap: anywhere;
}
.details svg {
  flex: none;
  width: 1em;
  height: 1em;
  fill: currentColor;
}
section {
  margin-top: 1.6rem;
}
h2 {
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: 12pt;
  font-weight: 700;
  letter-spacing: 0.5px;
  line-height: 22px;
  color: var(--cv);
}
h2 svg {
  width: 1.2em;
  height: 1em;
  fill: currentColor;
}
.zigzag {
  display: block;
  width: 100%;
  height: 6px;
  color: var(--cv);
}
.entry {
  margin-top: 0.8rem;
  display: grid;
  grid-template-columns: minmax(0, 78fr) minmax(0, 22fr);
}
.entry + .entry {
  margin-top: 1.1rem;
}
.entry.wide {
  grid-template-columns: minmax(0, 1fr);
}
h3 {
  font-size: inherit;
  font-weight: 700;
  letter-spacing: 0;
}
.when {
  padding-left: 1em;
  text-align: right;
}
.date {
  color: var(--cv);
}
.groups {
  margin-top: 0.8rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 2rem;
}
.group-of {
  break-inside: avoid;
  padding-bottom: 1.1rem;
}
.chain {
  display: inline-block;
  width: 0.85em;
  height: 0.85em;
  margin-left: 0.25em;
  vertical-align: -0.1em;
  color: var(--cv);
}
.paper a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 640px) {
  header {
    flex-direction: column;
    gap: 1rem;
  }
  .photo {
    width: 7rem;
    height: 7rem;
  }
  h1 {
    font-size: 20pt;
    line-height: 32px;
  }
  .title {
    font-size: 14pt;
    line-height: 24px;
  }
  /* The dates go between the name and the text, where they are still easy to find. */
  .entry {
    grid-template-columns: minmax(0, 1fr);
  }
  .when {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1rem;
    order: -1;
    padding: 0;
    text-align: left;
  }
  .groups {
    grid-template-columns: 1fr;
  }
}

@media print {
  .desk {
    max-width: none;
    padding: 0;
  }
  .tools,
  .note {
    display: none;
  }
  .paper {
    max-width: none;
    padding: 0;
    background: #fff;
    print-color-adjust: exact;
  }
  h2,
  h3,
  .zigzag {
    break-after: avoid;
  }
  .groups {
    break-inside: avoid;
  }
}
</style>

<style>
@page {
  margin: 14mm 20mm;
}
</style>
