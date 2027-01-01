<script setup lang="ts">
const isPublic = ref(true)
const lines = computed(() => [
  'runtimeConfig: {',
  ...(isPublic.value ? ["  public: { siteName: 'Nexora', mapKey: 'khoa-bi-mat' },"] : ["  mapKey: 'khoa-bi-mat',", "  public: { siteName: 'Nexora' },"]),
  '}',
])
const browser = computed(() => (isPublic.value ? ["siteName: 'Nexora'", "mapKey: 'khoa-bi-mat'"] : ["siteName: 'Nexora'"]))
const SERVER = ["siteName: 'Nexora'", "mapKey: 'khoa-bi-mat'"]
</script>

<template>
  <LearnFigure title="Ai đọc được khóa bí mật?">
    <LearnPick v-model="isPublic" class="mt-5" label="Chỗ đặt khóa" :options="[{ value: true, text: 'Để trong public' }, { value: false, text: 'Để ngoài public' }]" />
    <LearnCodeLines class="mt-4" :lines="lines" :lit="[1]" />
    <div class="mt-5 grid gap-6 sm:grid-cols-2">
      <div v-for="p in [{ name: 'Server đọc được', has: SERVER }, { name: 'Trình duyệt nhận được', has: browser }]" :key="p.name" class="rounded-lg bg-slate-950 p-4">
        <p class="text-sm text-slate-300">{{ p.name }}</p>
        <ul class="mt-2 min-h-14 space-y-1 font-mono text-sm text-slate-50" :data-has="p.name">
          <li v-for="h in p.has" :key="h" :class="p.has === browser && h.startsWith('mapKey') && 'text-amber-300'">{{ h }}</li>
        </ul>
      </div>
    </div>
    <template #says>{{ isPublic ? 'Khóa đã nằm trong trang gửi cho mọi khách. Ai mở công cụ của trình duyệt cũng đọc được.' : 'Khóa ở lại server. Trình duyệt cần gì thì hỏi API, và API dùng khóa hộ.' }}</template>
  </LearnFigure>
</template>
