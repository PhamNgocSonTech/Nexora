<script setup lang="ts">
const FILES = [
  { file: 'index.vue', note: 'index là trang gốc của thư mục, nên không hiện trong địa chỉ.' },
  { file: 'blog/index.vue', note: 'Thư mục thành một đoạn địa chỉ.' },
  { file: 'blog/[slug].vue', note: 'Ngoặc vuông là phần thay đổi. Trong trang, lấy nó bằng useRoute().params.slug.' },
  { file: 'boats/[id]/edit.vue', note: 'Phần thay đổi đứng giữa cũng được.' },
  { file: '(admin)/boats.vue', note: 'Ngoặc tròn chỉ để gom file cho gọn, không có mặt trong địa chỉ.' },
  { file: '[...slug].vue', note: 'Ba chấm bắt mọi địa chỉ còn lại. Hợp để làm trang không tìm thấy.' },
]
const picked = ref(FILES[2]!.file)
const result = computed(() => pagePath(picked.value))
</script>

<template>
  <LearnFigure title="File này thành địa chỉ nào?">
    <div class="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
      <div>
        <p class="px-3 font-mono text-sm text-slate-400">app/pages/</p>
        <ul class="mt-1 font-mono text-sm">
          <li v-for="f in FILES" :key="f.file">
            <button type="button" :aria-pressed="f.file === picked" class="w-full rounded-md px-3 py-2 text-left transition-colors" :class="f.file === picked ? 'bg-accent text-slate-950' : 'text-slate-200 hover:text-slate-50'" @click="picked = f.file">{{ f.file }}</button>
          </li>
        </ul>
      </div>
      <div aria-live="polite">
        <p class="text-sm text-slate-300">Ví dụ một địa chỉ mở ra trang này</p>
        <p class="mt-2 break-all rounded-lg bg-slate-950 px-4 py-3 font-mono text-lg text-slate-50" data-sample><span class="text-slate-500">nexora</span>{{ result.sample }}</p>
        <p class="mt-4 text-sm text-slate-300">Mẫu địa chỉ</p>
        <p class="mt-1 break-all font-mono text-slate-200" data-route>{{ result.route }}</p>
        <p class="mt-4 max-w-[48ch] leading-relaxed text-slate-300">{{ FILES.find((f) => f.file === picked)!.note }}</p>
      </div>
    </div>
  </LearnFigure>
</template>
