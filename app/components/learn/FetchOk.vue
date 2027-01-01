<script setup lang="ts">
// Three real requests. The last address can never exist: .invalid is reserved for that.
const CASES = [
  { value: '/api/learn', text: 'Địa chỉ đúng' },
  { value: '/api/learn/chua-co-chu-de-nay', text: 'Trang không có' },
  { value: 'https://may-chu-nay.invalid/', text: 'Sai máy chủ' },
]
const url = ref(CASES[0]!.value)
const result = ref<{ status: number; ok: boolean } | 'threw'>()
const busy = ref(false)
watch(url, () => (result.value = undefined))

async function send() {
  const asked = url.value
  busy.value = true
  let got: typeof result.value
  try {
    const response = await fetch(asked)
    got = { status: response.status, ok: response.ok }
  } catch {
    got = 'threw'
  }
  busy.value = false
  if (asked === url.value) result.value = got
}
const sides = computed(() => {
  const r = result.value
  const careless = !r ? '' : r === 'threw' ? 'Báo lỗi' : 'Thành công!'
  const careful = !r ? '' : r === 'threw' ? 'Báo lỗi' : r.ok ? 'Thành công!' : `Lỗi ${r.status}`
  return [
    { name: 'Chỉ dùng try/catch', says: careless, wrong: careless === 'Thành công!' && careful !== careless },
    { name: 'Có kiểm tra response.ok', says: careful, wrong: false },
  ]
})
</script>

<template>
  <LearnFigure title="Lúc nào fetch mới báo lỗi?">
    <div class="mt-5 flex flex-wrap items-center gap-3">
      <LearnPick v-model="url" label="Gửi tới đâu" :options="CASES" />
      <LearnButton :disabled="busy" @click="send">{{ busy ? 'Đang chờ' : 'Gửi request thật' }}</LearnButton>
    </div>
    <p class="mt-4 break-all font-mono text-sm text-slate-300">fetch('{{ url }}')</p>
    <dl class="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
      <div v-for="s in sides" :key="s.name" class="rounded-lg bg-slate-950 p-4">
        <dt class="text-sm text-slate-300">{{ s.name }}</dt>
        <dd class="mt-1 min-h-7 text-lg font-semibold" :class="s.wrong ? 'text-amber-300' : 'text-slate-50'" data-says>{{ s.says || '…' }}<span v-if="s.wrong"> (sai)</span></dd>
      </div>
    </dl>
    <template #says>
      <template v-if="!result">Chọn một địa chỉ rồi gửi.</template>
      <template v-else-if="result === 'threw'">Không tới được máy chủ nào, nên fetch báo lỗi và catch bắt được.</template>
      <template v-else-if="result.ok">Server trả {{ result.status }}, cả hai cách đều đúng.</template>
      <template v-else>Server đã trả lời {{ result.status }}, nên với fetch thì chuyến đi vẫn là thành công.</template>
    </template>
  </LearnFigure>
</template>
