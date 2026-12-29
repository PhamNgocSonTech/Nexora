<script setup lang="ts">
import type { MDCRoot } from '@nuxtjs/mdc'

type PostFull = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  body: MDCRoot
  coverImageUrl: string | null
  readingTime: number | null
  publishedAt: string | null
  author: {
    displayName: string | null
    avatarUrl: string | null
    bio: string | null
  } | null
  tags: { slug: string; name: string }[]
}

type RelatedItem = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  coverImageUrl: string | null
  readingTime: number | null
  publishedAt: string | null
  tags: { slug: string; name: string }[]
}

const route = useRoute()
const { data, error } = await useFetch<PostFull>(`/api/blog/${route.params.slug}`)
const { data: related } = await useFetch<{ items: RelatedItem[] }>(
  `/api/blog/${route.params.slug}/related`,
)

const fmt = (iso: string | null) => {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Reading progress bar
const progress = ref(0)
const onScroll = () => {
  const h = document.documentElement
  const max = h.scrollHeight - h.clientHeight
  progress.value = max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

useHead({
  title: computed(() => (data.value ? `${data.value.title} — Nexora` : 'Not found')),
  meta: [
    {
      name: 'description',
      content: computed(() => data.value?.excerpt || '') as unknown as string,
    },
  ],
})
</script>

<template>
  <div>
    <!-- Reading progress -->
    <div
      v-if="data"
      class="fixed top-0 left-0 right-0 h-0.5 z-50 bg-transparent"
    >
      <div
        class="h-full bg-accent transition-[width] duration-100 ease-out"
        :style="{ width: progress + '%' }"
      />
    </div>

    <div class="container-page py-20">
      <NuxtLink
        to="/blog"
        class="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 hover:text-accent-hi transition-colors"
      >
        <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
        blog
      </NuxtLink>

      <div v-if="error" class="mt-12">
        <p class="font-mono text-xs text-rose-400">404</p>
        <h1 class="mt-3 text-4xl font-semibold tracking-display text-slate-50">
          Bài viết không tồn tại
        </h1>
      </div>

      <article v-else-if="data" class="mt-12">
        <!-- Header meta -->
        <div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-slate-500">
          <time>{{ fmt(data.publishedAt) }}</time>
          <span class="text-slate-700">·</span>
          <span>{{ data.readingTime }} min read</span>
        </div>

        <!-- Title -->
        <h1
          class="mt-4 text-4xl sm:text-5xl font-semibold tracking-display text-slate-50 leading-[1.1] max-w-[22ch]"
        >
          {{ data.title }}
        </h1>

        <!-- Excerpt -->
        <p
          v-if="data.excerpt"
          class="mt-6 text-lg leading-relaxed text-slate-400 max-w-[65ch]"
        >
          {{ data.excerpt }}
        </p>

        <!-- Byline + tags + share -->
        <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 justify-between">
          <div v-if="data.author" class="flex items-center gap-3">
            <img
              v-if="data.author.avatarUrl"
              :src="data.author.avatarUrl"
              :alt="data.author.displayName || ''"
              class="h-10 w-10 rounded-full"
            />
            <div>
              <div class="text-sm font-medium text-slate-200">
                {{ data.author.displayName }}
              </div>
              <div
                v-if="data.author.bio"
                class="text-xs text-slate-500 max-w-[42ch]"
              >
                {{ data.author.bio }}
              </div>
            </div>
          </div>
          <BlogShareBar :title="data.title" :slug="data.slug" />
        </div>

        <!-- Tags -->
        <ul v-if="data.tags.length" class="mt-6 flex flex-wrap gap-1.5">
          <li v-for="t in data.tags" :key="t.slug">
            <NuxtLink
              :to="`/blog?tag=${t.slug}`"
              class="font-mono text-xs px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-accent-hi hover:border-slate-700 transition-colors"
            >
              #{{ t.slug }}
            </NuxtLink>
          </li>
        </ul>

        <!-- Cover image -->
        <figure
          v-if="data.coverImageUrl"
          class="mt-12 overflow-hidden rounded-xl border border-slate-800"
        >
          <img
            :src="data.coverImageUrl"
            :alt="data.title"
            class="w-full h-auto"
          />
        </figure>

        <!-- Body -->
        <div class="mt-16 prose-editorial">
          <MDCRenderer v-if="data.body" :body="data.body" />
        </div>

        <!-- Related -->
        <section v-if="related?.items.length" class="mt-24 pt-10 border-t border-slate-900">
          <h2 class="text-sm font-mono uppercase tracking-wider text-slate-500">
            Đọc tiếp
          </h2>
          <ul class="mt-6 grid gap-5 sm:grid-cols-3">
            <li v-for="r in related.items" :key="r.id">
              <NuxtLink
                :to="`/blog/${r.slug}`"
                class="group block rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 hover:border-slate-700 transition-colors overflow-hidden"
              >
                <div
                  v-if="r.coverImageUrl"
                  class="aspect-[16/10] overflow-hidden border-b border-slate-800"
                >
                  <img
                    :src="r.coverImageUrl"
                    :alt="r.title"
                    class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div class="p-4">
                  <h3
                    class="text-base font-semibold tracking-display text-slate-100 group-hover:text-accent-hi transition-colors line-clamp-2"
                  >
                    {{ r.title }}
                  </h3>
                  <div class="mt-2 font-mono text-[11px] text-slate-500">
                    {{ r.readingTime }} min
                  </div>
                </div>
              </NuxtLink>
            </li>
          </ul>
        </section>

        <!-- Footer nav -->
        <div class="mt-20 pt-6 border-t border-slate-900 flex items-center justify-between font-mono text-xs text-slate-500">
          <NuxtLink to="/blog" class="hover:text-accent-hi transition-colors">
            ← tất cả bài viết
          </NuxtLink>
          <a
            href="/blog/rss.xml"
            class="hover:text-accent-hi transition-colors inline-flex items-center gap-1.5"
          >
            <Icon name="lucide:rss" class="h-3 w-3" />
            rss
          </a>
        </div>
      </article>
    </div>
  </div>
</template>
