<script setup lang="ts">
// Two composables that differ only in where the ref is made.
const useOwn = () => {
  const count = ref(0)
  return { count, add: () => count.value++ }
}
const kept = ref(0)
const useKept = () => ({ count: kept, add: () => kept.value++ })

const inside = ref(true)
const users = computed(() => (inside.value ? own : common))
const own = [useOwn(), useOwn()]
const common = [useKept(), useKept()]
const NAMES = ['Thuyền trưởng', 'Thủy thủ']
const CODE = {
  inside: ['export function useCount() {', '  const count = ref(0)', '  const add = () => count.value++', '  return { count, add }', '}'],
  outside: ['const count = ref(0)', '', 'export function useCount() {', '  const add = () => count.value++', '  return { count, add }', '}'],
}
</script>

<template>
  <LearnFigure title="Hai component gọi useCount, đếm chung hay riêng?">
    <LearnPick v-model="inside" class="mt-5" label="Chỗ đặt ref" :options="[{ value: true, text: 'ref trong hàm' }, { value: false, text: 'ref ngoài hàm' }]" />
    <div class="mt-5 grid items-start gap-x-8 gap-y-6 sm:grid-cols-2">
      <LearnCodeLines :lines="inside ? CODE.inside : CODE.outside" :lit="[inside ? 1 : 0]" />
      <ul class="space-y-3">
        <li v-for="(u, i) in users" :key="i" class="flex items-center justify-between gap-4 rounded-lg bg-slate-950 p-3 pl-4">
          <span class="text-slate-200">{{ NAMES[i] }}: <strong class="tabular font-semibold text-slate-50" data-count>{{ u.count.value }}</strong></span>
          <LearnButton quiet @click="u.add()">Đếm</LearnButton>
        </li>
      </ul>
    </div>
    <template #says>
      {{ inside ? 'Mỗi lần gọi hàm tạo một ref mới, nên mỗi component có số riêng.' : 'ref chỉ tạo một lần khi file được nạp, nên ai gọi cũng chung một số. Có server render thì cách này dễ lẫn dữ liệu giữa các khách.' }}
    </template>
  </LearnFigure>
</template>
