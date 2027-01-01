<script setup lang="ts">
// Each change is judged by both tests. `broken` is whether the visitor would notice.
const CHANGES = [
  { value: 'none', text: 'Chưa đổi gì', broken: false, inner: true, outer: true },
  { value: 'rename', text: 'Đổi tên biến count', broken: false, inner: false, outer: true },
  { value: 'store', text: 'Chuyển count vào Pinia', broken: false, inner: false, outer: true },
  { value: 'bug', text: 'Nút quên gọi hàm trong template', broken: true, inner: true, outer: false },
]
const picked = ref('none')
const change = computed(() => CHANGES.find((c) => c.value === picked.value)!)
const TESTS = [
  { key: 'inner' as const, name: 'Kiểm tra bên trong', lines: ['counter.vm.add()', 'expect(counter.vm.count).toBe(1)'] },
  { key: 'outer' as const, name: 'Kiểm tra như người dùng', lines: ["await counter.get('button').trigger('click')", "expect(counter.text()).toContain('1 lần')"] },
]
const right = (passes: boolean) => passes !== change.value.broken
</script>

<template>
  <LearnFigure title="Sửa code xong, test nào báo đúng?">
    <LearnPick v-model="picked" class="mt-5" label="Thay đổi" :options="CHANGES" />
    <p class="mt-5 text-slate-200">Nút đếm trên trang: <strong class="font-semibold text-slate-50">{{ change.broken ? 'hỏng' : 'vẫn chạy' }}</strong></p>
    <div class="mt-5 grid gap-x-8 gap-y-6 lg:grid-cols-2">
      <div v-for="t in TESTS" :key="t.key" class="min-w-0">
        <p class="flex flex-wrap items-baseline justify-between gap-x-4"><span class="font-medium text-slate-50">{{ t.name }}</span>
          <span class="text-sm font-medium" :class="right(change[t.key]) ? 'text-slate-200' : 'text-amber-300'" :data-test="t.key">{{ change[t.key] ? 'Qua' : 'Báo lỗi' }}{{ right(change[t.key]) ? '' : ', báo sai' }}</span>
        </p>
        <LearnCodeLines class="mt-3" :lines="t.lines" />
      </div>
    </div>
    <template #says>
      {{ change.broken ? 'Test bên trong tự gọi hàm nên không biết nút đã hỏng. Test như người dùng bấm nút thật nên phát hiện ra.' : picked === 'none' ? 'Chọn một thay đổi để xem hai test phản ứng ra sao.' : 'Trang vẫn chạy đúng mà test bên trong lại đỏ, vì nó bám vào tên biến.' }}
    </template>
  </LearnFigure>
</template>
