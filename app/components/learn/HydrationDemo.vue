<script setup lang="ts">
// Only a full page load is rendered by the server; moving here from another page is not.
const fromServer = import.meta.server || useNuxtApp().isHydrating
const served = useState('learn-served', () => Date.now())
const awake = ref<number>()
onMounted(() => (awake.value = Date.now()))

const clock = (ms: number) =>
  new Date(ms).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false })
</script>

<template>
  <figure class="mt-8 rounded-xl bg-slate-900 p-5">
    <figcaption class="font-medium text-slate-100">Chính trang bạn đang xem</figcaption>
    <dl v-if="fromServer" class="tabular mt-4 grid max-w-md grid-cols-[1fr_auto] gap-y-2 text-sm">
      <dt class="text-slate-300">Server dựng HTML lúc</dt>
      <dd class="text-slate-50">{{ clock(served) }}</dd>
      <dt class="text-slate-300">Trình duyệt tiếp quản lúc</dt>
      <dd class="text-slate-50">{{ awake ? clock(awake) : 'đang chờ' }}</dd>
    </dl>
    <p v-else class="mt-3 max-w-[60ch] text-sm leading-relaxed text-slate-300">
      Bạn tới đây từ một trang khác của Nexora, nên trình duyệt tự dựng trang này. Tải lại trang để xem lần dựng ở server.
    </p>
  </figure>
</template>
