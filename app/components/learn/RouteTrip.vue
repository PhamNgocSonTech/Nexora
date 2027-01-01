<script setup lang="ts">
type Page = { path: string; file: string; private?: boolean }
const PAGES: Page[] = [
  { path: '/', file: 'Home.js' },
  { path: '/account', file: 'Account.js', private: true },
  { path: '/login', file: 'Login.js' },
]
const signedIn = ref(false)
const here = ref('/')
const loaded = ref(['Home.js'])
const log = ref<string[]>([])

function go(path: string) {
  const steps = [`Bạn bấm ${path}`]
  let page = PAGES.find((p) => p.path === path)!
  if (page.private && !signedIn.value) {
    steps.push('beforeEach trả về /login: chuyển hướng')
    page = PAGES.find((p) => p.path === '/login')!
  } else steps.push('beforeEach không chặn')
  if (loaded.value.includes(page.file)) steps.push(`${page.file} đã tải rồi, dùng lại`)
  else {
    steps.push(`Tải ${page.file} lần đầu`)
    loaded.value.push(page.file)
  }
  steps.push(`Hiện ${page.path}`)
  here.value = page.path
  log.value = steps
}
</script>

<template>
  <LearnFigure title="Chuyện gì xảy ra giữa lúc bấm và lúc trang hiện?">
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <LearnButton v-for="p in PAGES" :key="p.path" :quiet="here !== p.path" class="font-mono" @click="go(p.path)">{{ p.path }}</LearnButton>
      <label class="flex cursor-pointer items-center gap-2.5 py-2 text-sm text-slate-200"><input v-model="signedIn" type="checkbox" class="h-5 w-5 accent-[rgb(var(--accent))]"> Đã đăng nhập</label>
    </div>
    <div class="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <ol class="min-h-32 space-y-2" data-log>
        <li v-for="(s, i) in log" :key="s" class="tabular grid grid-cols-[1.5rem_1fr] text-slate-200"><span class="text-slate-500">{{ i + 1 }}</span>{{ s }}</li>
      </ol>
      <div>
        <p class="text-sm text-slate-300">File trình duyệt đã tải</p>
        <ul class="mt-2 flex flex-wrap gap-2 font-mono text-sm">
          <li v-for="p in PAGES" :key="p.file" class="rounded-md px-3 py-1.5" :class="loaded.includes(p.file) ? 'bg-accent/20 text-slate-50' : 'bg-slate-950 text-slate-500'">{{ p.file }}</li>
        </ul>
      </div>
    </div>
    <template #says>{{ log.length ? 'Thử bấm lại trang vừa vào, rồi bật đăng nhập và vào /account lần nữa.' : 'Bấm /account khi chưa đăng nhập.' }}</template>
  </LearnFigure>
</template>
