<script setup lang="ts">
definePageMeta({ viewTransition: { enabled: true } })

const WORDS = {
  vi: { jobs: 'Kinh nghiệm', projects: 'Dự án cá nhân', skills: 'Kỹ năng', school: 'Học vấn', save: 'In hoặc lưu PDF', back: 'Về phòng tranh', other: 'English' },
  en: { jobs: 'Experience', projects: 'Personal projects', skills: 'Skills', school: 'Education', save: 'Print or save PDF', back: 'Back to the gallery', other: 'Tiếng Việt' },
}

const route = useRoute()
const lang = computed<Lang>(() => (route.query.lang === 'en' ? 'en' : 'vi'))
const t = computed(() => WORDS[lang.value])
const { data: cv } = await useFetch<Cv>('/api/cv')
const { data } = await useFetch<{ items: PortfolioItem[] }>('/api/portfolio')

const title = computed(() => cv.value?.title ?? PERSON.title)
const stints = computed(() => cv.value?.stints ?? STINTS)
const jobs = computed(() => stints.value.filter((s) => s.kind === 'job'))
const schools = computed(() => stints.value.filter((s) => s.kind === 'school'))
// Links and stack of each project come from the portfolio itself.
const projects = computed(() =>
  STINTS.filter((s) => s.kind === 'own' && !s.minor).map((s) => ({
    ...s,
    items: (data.value?.items ?? []).filter((i) => s.slugs?.includes(i.slug)),
  })),
)
const print = () => window.print()
const short = (url: string) => url.replace(/^https:\/\//, '').replace(/\/$/, '')

const { opened } = useGalleryDoor()
opened.value = DESK.key

useHead({
  htmlAttrs: { lang },
  title: () => `${PERSON.name[lang.value]} - ${title.value} - CV`,
  meta: [{ name: 'description', content: () => PERSON.summary[lang.value] }],
})
</script>

<template>
  <div class="desk container-page">
    <div class="tools">
      <NuxtLink to="/portfolio" class="tool">
        <Icon name="lucide:arrow-left" class="h-4 w-4" />
        {{ t.back }}
      </NuxtLink>
      <span class="flex flex-wrap items-center gap-2">
        <NuxtLink :to="{ path: '/cv', query: lang === 'vi' ? { lang: 'en' } : {} }" replace class="tool">
          <Icon name="lucide:languages" class="h-4 w-4" />
          {{ t.other }}
        </NuxtLink>
        <button type="button" class="tool main" @click="print()">
          <Icon name="lucide:printer" class="h-4 w-4" />
          {{ t.save }}
        </button>
      </span>
    </div>

    <article class="paper">
      <header>
        <h1>{{ PERSON.name[lang] }}</h1>
        <p class="title">{{ title }}</p>
        <ul class="reach">
          <li><a :href="`mailto:${PERSON.email}`">{{ PERSON.email }}</a></li>
          <li>{{ PERSON.city[lang] }}</li>
          <li><a :href="PERSON.github">{{ short(PERSON.github) }}</a></li>
          <li><a :href="PERSON.gitlab">{{ short(PERSON.gitlab) }}</a></li>
        </ul>
        <p class="summary">{{ PERSON.summary[lang] }}</p>
      </header>

      <section>
        <h2>{{ t.jobs }}</h2>
        <div v-for="s in jobs" :key="s.key" class="entry">
          <h3><a v-if="s.url" :href="s.url">{{ s.place[lang] }}</a><template v-else>{{ s.place[lang] }}</template>, {{ s.role[lang] }}</h3>
          <p class="when tabular">{{ periodOf(s, lang) }}</p>
          <ul>
            <li v-for="p in s.points" :key="p.vi">{{ p[lang] }}</li>
          </ul>
          <p v-if="s.tech" class="tech">{{ s.tech.join(', ') }}</p>
        </div>
      </section>

      <section>
        <h2>{{ t.projects }}</h2>
        <div v-for="s in projects" :key="s.key" class="entry">
          <h3>{{ s.place[lang] }}</h3>
          <p class="when tabular">{{ periodOf(s, lang) }}</p>
          <p class="role">{{ s.role[lang] }}</p>
          <p v-for="i in s.items" :key="i.slug" class="tech">
            {{ i.techStack?.join(', ') }}<template v-if="i.repoUrl">. <a :href="i.repoUrl">{{ short(i.repoUrl) }}</a></template>
          </p>
        </div>
      </section>

      <section>
        <h2>{{ t.skills }}</h2>
        <dl>
          <div v-for="s in cv?.skills ?? SKILLS" :key="s.name.en">
            <dt>{{ s.name[lang] }}</dt>
            <dd>{{ s.items }}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2>{{ t.school }}</h2>
        <div v-for="s in schools" :key="s.key" class="entry">
          <h3>{{ s.place[lang] }}</h3>
          <p class="when tabular">{{ periodOf(s, lang) }}</p>
          <p class="role">{{ s.role[lang] }}</p>
        </div>
      </section>
    </article>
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
  color: rgb(226 232 240);
  transition: background-color 200ms;
}
.tool:first-child {
  margin-left: -0.9rem;
}
.tool:hover {
  background: rgb(15 23 42);
}
.main {
  background: rgb(var(--accent));
  font-weight: 500;
  color: rgb(2 6 23);
}
.main:hover {
  background: rgb(var(--accent-hi));
}

/* White like the sheet on the desk, on screen and in print. */
.paper {
  view-transition-name: painting;
  margin: 0 auto;
  max-width: 52rem;
  border-radius: 6px;
  background: #fff;
  padding: clamp(1.5rem, 6vw, 4rem);
  font-size: 0.96875rem;
  line-height: 1.55;
  color: #1e293b;
}
h1 {
  font-size: clamp(2rem, 6vw, 2.75rem);
  line-height: 1.1;
  color: #0f172a;
}
.title {
  margin-top: 0.35rem;
  font-size: 1.25rem;
  color: #047857;
}
.reach {
  margin-top: 0.9rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.2rem 1.4rem;
}
.summary {
  margin-top: 1rem;
  max-width: 68ch;
}
section {
  margin-top: 2rem;
}
h2 {
  border-bottom: 1px solid #cbd5e1;
  padding-bottom: 0.35rem;
  font-size: 1.25rem;
  letter-spacing: -0.02em;
  color: #047857;
}
.entry {
  margin-top: 1rem;
  display: grid;
  grid-template-columns: 1fr auto;
  column-gap: 1.5rem;
  break-inside: avoid;
}
.entry > :not(h3, .when) {
  grid-column: 1 / -1;
}
h3 {
  font-size: 1.03125rem;
  letter-spacing: -0.01em;
  color: #0f172a;
}
.when {
  color: #475569;
}
.entry ul {
  margin-top: 0.35rem;
  display: grid;
  gap: 0.2rem;
  list-style: disc;
  padding-left: 1.1rem;
}
.tech {
  margin-top: 0.3rem;
  font-size: 0.90625rem;
  color: #475569;
  overflow-wrap: anywhere;
}
.paper a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: #94a3b8;
  text-underline-offset: 3px;
}
.paper a:hover {
  color: #047857;
}
dl {
  margin-top: 0.8rem;
  display: grid;
  gap: 0.35rem;
}
dl div {
  display: grid;
  grid-template-columns: 7rem 1fr;
}
dt {
  font-weight: 600;
  color: #0f172a;
}

@media (max-width: 560px) {
  .entry {
    grid-template-columns: 1fr;
  }
}

@media print {
  .desk {
    max-width: none;
    padding: 0;
  }
  .tools {
    display: none;
  }
  .paper {
    max-width: none;
    padding: 0;
    font-size: 8.8pt;
    line-height: 1.3;
  }
  .summary {
    margin-top: 6pt;
    max-width: none;
  }
  .reach {
    margin-top: 6pt;
    gap: 0 14pt;
  }
  .entry ul,
  .tech {
    margin-top: 1pt;
    gap: 0;
  }
  dl {
    margin-top: 5pt;
    gap: 1pt;
  }
  h1 {
    font-size: 20pt;
  }
  .title {
    font-size: 13pt;
  }
  section {
    margin-top: 7.5pt;
  }
  h2 {
    font-size: 12pt;
    break-after: avoid;
  }
  .entry {
    margin-top: 4pt;
    grid-template-columns: 1fr auto;
  }
  h3 {
    font-size: 9.8pt;
  }
  .tech {
    font-size: 8.5pt;
  }
}
</style>
