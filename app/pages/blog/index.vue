<script setup lang="ts">
type PostCard = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  coverImageUrl: string | null
  readingTime: number | null
  publishedAt: string | null
  author: { displayName: string | null; avatarUrl: string | null } | null
  tags: { slug: string; name: string }[]
}

const route = useRoute()
const router = useRouter()
const activeTag = computed(() =>
  typeof route.query.tag === 'string' ? route.query.tag : null,
)

const { data, pending, error } = await useFetch<{ items: PostCard[]; filter: string | null }>(
  '/api/blog',
  { query: { tag: activeTag } },
)

const fmt = (iso: string | null) => {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const clearFilter = () => router.push({ path: '/blog' })

useHead({
  title: computed(() =>
    activeTag.value ? `#${activeTag.value} — Blog Nexora` : 'Blog — Nexora',
  ),
  meta: [{ name: 'description', content: 'Ghi chép của Sơn khi dựng Nexora: chọn công nghệ gì, vì sao, và đánh đổi những gì.' }],
  link: [
    { rel: 'alternate', type: 'application/rss+xml', title: 'Nexora Blog RSS', href: '/blog/rss.xml' },
  ],
})
</script>

<template>
  <div class="container-page py-20">
    <header class="max-w-[48rem] flex items-baseline justify-between gap-6">
      <h1 class="text-4xl sm:text-5xl font-semibold tracking-display text-slate-50">
        Blog
      </h1>
      <a
        href="/blog/rss.xml"
        class="font-mono text-xs text-slate-500 hover:text-accent-hi transition-colors inline-flex items-center gap-1.5"
      >
        <Icon name="lucide:rss" class="h-3.5 w-3.5" />
        rss
      </a>
    </header>
    <p class="mt-5 text-base leading-relaxed text-slate-400 max-w-[60ch]">
      Ghi chép về cách mình tự build Nexora: tại sao chọn stack này, trade-off gì, và những
      thứ học được khi tự host.
    </p>
    <NuxtLink to="/learn" class="mt-4 inline-block py-2 text-sm font-medium text-slate-100 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">
      Đang học Vue hoặc Nuxt? Xem lộ trình
    </NuxtLink>

    <!-- Active filter banner -->
    <div
      v-if="activeTag"
      class="mt-10 flex items-center gap-3 font-mono text-xs"
    >
      <span class="text-slate-500">lọc theo tag</span>
      <span class="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-accent-hi">
        #{{ activeTag }}
      </span>
      <button
        type="button"
        class="text-slate-500 hover:text-rose-400 transition-colors"
        @click="clearFilter"
      >
        xoá filter ×
      </button>
    </div>

    <section class="mt-14">
      <div v-if="pending" class="font-mono text-sm text-slate-500">loading…</div>
      <div v-else-if="error" class="font-mono text-sm text-rose-400">failed to load</div>
      <div
        v-else-if="!data?.items.length"
        class="font-mono text-sm text-slate-500"
      >
        không có bài nào {{ activeTag ? `cho tag #${activeTag}` : 'được publish' }}
      </div>
      <ul v-else class="divide-y divide-slate-900">
        <li v-for="post in data.items" :key="post.id">
          <div class="group relative py-8 transition-colors hover:bg-slate-900/30 -mx-5 px-5 rounded-lg">
            <article class="grid gap-6 sm:grid-cols-[1fr_200px] items-start">
              <div>
                <div class="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <time>{{ fmt(post.publishedAt) }}</time>
                  <span class="text-slate-700">·</span>
                  <span>{{ post.readingTime }} min read</span>
                </div>
                <h2
                  class="mt-3 text-2xl sm:text-3xl font-semibold tracking-display text-slate-100 group-hover:text-accent-hi transition-colors max-w-[22ch]"
                >
                  <NuxtLink
                    :to="`/blog/${post.slug}`"
                    class="after:absolute after:inset-0 after:rounded-lg"
                  >
                    {{ post.title }}
                  </NuxtLink>
                </h2>
                <p
                  v-if="post.excerpt"
                  class="mt-3 text-base leading-relaxed text-slate-400 max-w-[55ch]"
                >
                  {{ post.excerpt }}
                </p>
                <div class="mt-5 flex items-center gap-4 flex-wrap">
                  <div
                    v-if="post.author"
                    class="flex items-center gap-2 text-xs text-slate-400"
                  >
                    <img
                      v-if="post.author.avatarUrl"
                      :src="post.author.avatarUrl"
                      :alt="post.author.displayName || ''"
                      class="h-5 w-5 rounded-full"
                    />
                    <span>{{ post.author.displayName }}</span>
                  </div>
                  <div class="relative z-10 flex items-center gap-1.5 flex-wrap">
                    <NuxtLink
                      v-for="t in post.tags"
                      :key="t.slug"
                      :to="`/blog?tag=${t.slug}`"
                      class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-accent-hi hover:border-slate-700 transition-colors"
                    >
                      #{{ t.slug }}
                    </NuxtLink>
                  </div>
                </div>
              </div>
              <div
                v-if="post.coverImageUrl"
                class="aspect-[16/10] overflow-hidden rounded-lg border border-slate-800"
              >
                <img
                  :src="post.coverImageUrl"
                  alt=""
                  class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </article>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
