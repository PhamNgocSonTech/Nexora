<script setup lang="ts">
// A model of TanStack Query's rules, with a clock you push by hand.
const staleTime = ref(0)
const now = ref(0)
const fetchedAt = ref<number>()
const requests = ref(0)
const last = ref('')

const age = computed(() => (fetchedAt.value === undefined ? undefined : now.value - fetchedAt.value))
const stale = computed(() => age.value !== undefined && age.value >= staleTime.value)
const load = () => {
  requests.value++
  fetchedAt.value = now.value
}
function open() {
  if (age.value === undefined) {
    load()
    last.value = 'Chưa có gì trong bộ nhớ nên phải chờ tải.'
  } else if (stale.value) {
    load()
    last.value = 'Hiện ngay bản cũ, đồng thời tải lại ở phía sau.'
  } else last.value = 'Dữ liệu còn mới, dùng luôn, không gọi server.'
}
function wait() {
  now.value += 10
  if (age.value !== undefined) last.value = stale.value ? 'Dữ liệu đã cũ. Lần mở trang tới sẽ tải lại.' : 'Dữ liệu vẫn còn trong hạn.'
}
function change() {
  load()
  last.value = 'invalidateQueries đánh dấu bản đang có là cũ, nên nó được tải lại ngay dù chưa hết hạn.'
}
const state = computed(() => (age.value === undefined ? 'chưa có' : stale.value ? 'đã cũ' : 'còn mới'))
const fresh = computed(() => (age.value === undefined ? 0 : staleTime.value ? Math.max(0, 1 - age.value / staleTime.value) * 100 : 0))
</script>

<template>
  <LearnFigure title="Mở lại trang thì có phải gọi server không?">
    <LearnSlider v-model="staleTime" class="mt-5" label="staleTime" :max="60" :shown="`${staleTime} giây`" />
    <div class="mt-4 flex flex-wrap gap-3">
      <LearnButton @click="open">Mở trang danh sách</LearnButton>
      <LearnButton quiet @click="wait">Chờ 10 giây</LearnButton>
      <LearnButton quiet :disabled="age === undefined" @click="change">Thêm một bài mới</LearnButton>
    </div>
    <div class="mt-6 h-3 overflow-hidden rounded-full bg-slate-950" aria-hidden="true"><div class="h-full origin-left rounded-full bg-accent transition-transform duration-300 motion-reduce:transition-none" :style="{ transform: `scaleX(${fresh / 100})` }" /></div>
    <dl class="tabular mt-4 flex flex-wrap gap-x-10 gap-y-2 text-slate-300">
      <div>Dữ liệu: <dd class="inline font-semibold text-slate-50" data-state>{{ state }}</dd></div>
      <div>Tuổi: <dd class="inline font-semibold text-slate-50">{{ age === undefined ? 'không có' : `${age} giây` }}</dd></div>
      <div>Số lần gọi server: <dd class="inline font-semibold text-slate-50" data-requests>{{ requests }}</dd></div>
    </dl>
    <template #says>{{ last || 'Mở trang vài lần với staleTime bằng 0, rồi kéo lên 30 và thử lại.' }}</template>
  </LearnFigure>
</template>
