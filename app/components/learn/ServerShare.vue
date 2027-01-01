<script setup lang="ts">
// One server, two visitors. `shared` lives as long as the server; the other is made per request.
const shared = ref(true)
const moduleName = ref('khách')
const GUESTS = ['An', 'Bình']
const seen = ref<(string | undefined)[]>([undefined, undefined])
const last = ref<number>()

function visit(i: number, signedIn: boolean) {
  const own = signedIn ? GUESTS[i]! : 'khách'
  if (signedIn) moduleName.value = own
  seen.value[i] = shared.value ? moduleName.value : own
  last.value = i
}
function reset() {
  moduleName.value = 'khách'
  seen.value = [undefined, undefined]
  last.value = undefined
}
watch(shared, reset)
const leaked = computed(() => seen.value.some((s, i) => s && s !== 'khách' && s !== GUESTS[i]))
</script>

<template>
  <LearnFigure title="Hai khách, một server: có lẫn tên nhau không?">
    <LearnPick v-model="shared" class="mt-5" label="Chỗ giữ tên" code :options="[{ value: true, text: 'ref ngoài component' }, { value: false, text: 'useState' }]" />
    <LearnCodeLines class="mt-4" :lines="[shared ? `export const name = ref('khách')` : `const name = useState('name', () => 'khách')`]" />
    <div class="mt-5 grid gap-6 sm:grid-cols-2">
      <div v-for="(g, i) in GUESTS" :key="g" class="rounded-lg bg-slate-950 p-4">
        <p class="font-medium text-slate-50">Máy của {{ g }}</p>
        <p class="mt-3 flex min-h-12 items-center text-lg" :class="seen[i] && seen[i] !== 'khách' && seen[i] !== g ? 'font-semibold text-amber-300' : 'text-slate-200'" :data-guest="g">{{ seen[i] ? `Xin chào, ${seen[i]}` : 'Chưa mở trang' }}</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <LearnButton quiet @click="visit(i, true)">Đăng nhập</LearnButton>
          <LearnButton quiet @click="visit(i, false)">Chỉ mở trang</LearnButton>
        </div>
      </div>
    </div>
    <template #says>{{ leaked ? 'Một khách vừa thấy tên của người khác, vì cả server dùng chung một biến.' : last === undefined ? 'Cho An đăng nhập, rồi cho Bình chỉ mở trang.' : shared ? 'Tên nằm lại trong server sau khi trang đã gửi xong. Thử mở bằng máy kia.' : 'Mỗi lượt mở trang có bản riêng, nên không lẫn được.' }}</template>
  </LearnFigure>
</template>
