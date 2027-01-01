<script setup lang="ts">
type Item = { name: string; does: string; moves?: boolean }
const ITEMS: Item[] = [
  { name: 'assets/', does: 'CSS, ảnh và font đi qua bước build.', moves: true },
  { name: 'components/', does: 'Component, dùng được ngay không cần import.', moves: true },
  { name: 'composables/', does: 'Hàm useXxx dùng chung.', moves: true },
  { name: 'layouts/', does: 'Khung chung quanh các trang.', moves: true },
  { name: 'middleware/', does: 'Chạy trước khi vào một trang.', moves: true },
  { name: 'pages/', does: 'Mỗi file là một địa chỉ trang.', moves: true },
  { name: 'plugins/', does: 'Chạy một lần lúc ứng dụng khởi động.', moves: true },
  { name: 'utils/', does: 'Hàm nhỏ dùng trong giao diện.', moves: true },
  { name: 'app.vue', does: 'Component ngoài cùng.', moves: true },
  { name: 'public/', does: 'File gửi nguyên trạng, như favicon.' },
  { name: 'server/', does: 'API và code chạy ở server.' },
  { name: 'shared/', does: 'Code dùng được ở cả giao diện lẫn server.' },
  { name: 'nuxt.config.ts', does: 'Cấu hình của cả dự án.' },
]
const four = ref(false)
const picked = ref('pages/')
const item = computed(() => ITEMS.find((i) => i.name === picked.value)!)
const path = computed(() => (four.value && item.value.moves ? 'app/' : '') + item.value.name)
</script>

<template>
  <figure class="rounded-xl bg-slate-900 p-5 sm:p-7">
    <figcaption class="text-lg font-semibold text-slate-50">Lên Nuxt 4 thì file nào dời chỗ?</figcaption>
    <div class="mt-5 inline-flex rounded-lg bg-slate-950 p-1" role="group" aria-label="Phiên bản">
      <button
        v-for="v in [false, true]" :key="String(v)" type="button" :aria-pressed="four === v"
        class="rounded-md px-4 py-2 text-sm font-medium transition-colors"
        :class="four === v ? 'bg-accent text-slate-950' : 'text-slate-300 hover:text-slate-50'"
        @click="four = v"
      >
        {{ v ? 'Nuxt 4' : 'Nuxt 3' }}
      </button>
    </div>

    <div class="mt-7 grid gap-x-12 gap-y-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <ul class="font-mono text-sm" aria-label="Thư mục của dự án">
        <li class="app grid text-accent-hi" :class="{ open: four }" :aria-hidden="!four"><span class="overflow-hidden"><span class="block px-3 py-1.5">app/</span></span></li>
        <li v-for="i in ITEMS" :key="i.name" class="row" :class="{ in: four && i.moves }">
          <button
            type="button" class="w-full rounded-md px-3 py-1.5 text-left transition-colors"
            :class="i.name === picked ? 'bg-slate-800 text-slate-50' : i.moves ? 'text-slate-200 hover:text-slate-50' : 'text-slate-400 hover:text-slate-50'"
            :aria-pressed="i.name === picked" @click="picked = i.name"
          >
            {{ i.name }}
          </button>
        </li>
      </ul>
      <div class="self-start md:sticky md:top-24" aria-live="polite">
        <p class="break-all font-mono text-xl text-slate-50" data-path>{{ path }}</p>
        <p class="mt-2 max-w-[48ch] leading-relaxed text-slate-300">{{ item.does }}</p>
        <p class="mt-4 max-w-[48ch] leading-relaxed text-slate-400">
          {{ item.moves ? 'Thuộc về giao diện, nên Nuxt 4 dời vào app/. Đường dẫn bắt đầu bằng ~ vẫn đúng, vì ~ cũng trỏ vào app/.' : 'Không dời. Nó không thuộc riêng phần giao diện.' }}
        </p>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.app {
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s;
}
.app.open {
  grid-template-rows: 1fr;
  opacity: 1;
}
.row {
  transition: padding-left 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.row.in {
  padding-left: 1.5rem;
}
@media (prefers-reduced-motion: reduce) {
  .app,
  .row {
    transition: none;
  }
}
</style>
