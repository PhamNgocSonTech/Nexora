<script setup lang="ts">
const hidden = ref(true)
const checked = ref(false)
const how = ref<'button' | 'direct'>()
const gone = computed(() => how.value !== undefined && !checked.value)
const attempt = (by: 'button' | 'direct') => (how.value = by)
watch([hidden, checked], () => (how.value = undefined))
</script>

<template>
  <LearnFigure title="Khách không phải admin có xóa được bài không?">
    <div class="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm text-slate-200">
      <label class="flex cursor-pointer items-center gap-2.5 py-2"><input v-model="hidden" type="checkbox" class="h-5 w-5 accent-[rgb(var(--accent))]"> Ẩn nút xóa ở giao diện</label>
      <label class="flex cursor-pointer items-center gap-2.5 py-2"><input v-model="checked" type="checkbox" class="h-5 w-5 accent-[rgb(var(--accent))]"> Server kiểm tra quyền</label>
    </div>
    <div class="mt-5 grid gap-6 sm:grid-cols-2">
      <div class="rounded-lg bg-slate-950 p-4">
        <p class="text-sm text-slate-300">Khách nhìn thấy trang</p>
        <div class="mt-3 flex min-h-11 items-center justify-between gap-4"><span class="text-slate-50">Bài viết của Sơn</span><LearnButton v-if="!hidden" quiet @click="attempt('button')">Xóa bài</LearnButton></div>
      </div>
      <div class="rounded-lg bg-slate-950 p-4">
        <p class="text-sm text-slate-300">Khách tự gọi API, không cần nút</p>
        <div class="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-3"><code class="font-mono text-[13px] text-slate-50">DELETE /api/posts/1</code><LearnButton quiet @click="attempt('direct')">Gửi</LearnButton></div>
      </div>
    </div>
    <p class="mt-5 min-h-7 text-lg font-semibold" :class="gone ? 'text-amber-300' : 'text-slate-50'" data-result>{{ how === undefined ? '' : gone ? 'Đã xóa mất bài' : '403: server từ chối' }}</p>
    <template #says>
      <template v-if="how === undefined">Bắt đầu với nút đã ẩn, rồi thử gửi thẳng tới API.</template>
      <template v-else-if="gone">{{ hidden ? 'Nút đã ẩn mà bài vẫn mất, vì ai cũng gửi được request.' : 'Nút còn đó và server không hỏi gì.' }} Hãy bật phần kiểm tra ở server.</template>
      <template v-else>Chặn ở server thì đi đường nào cũng không qua. Ẩn nút chỉ để giao diện gọn.</template>
    </template>
  </LearnFigure>
</template>
