<script setup lang="ts">
type Boat = { name: string; color?: string; crew: string[] }
const fresh = (): Boat => ({ name: 'Cá Cơm', crew: ['Mèo', 'Vịt'] })
const copy = (b: Boat): Boat => ({ ...b, crew: [...b.crew] })

// Each press writes a value the boat does not have yet.
const ACTIONS: { target: string; next: (b: Boat) => string; set: (b: Boat, v: string) => void }[] = [
  { target: 'boat.name', next: (b) => (b.name === 'Cá Cơm' ? 'Cá Mập' : 'Cá Cơm'), set: (b, v) => (b.name = v) },
  { target: 'boat.color', next: (b) => (b.color === 'đỏ' ? 'xanh' : 'đỏ'), set: (b, v) => (b.color = v) },
  { target: 'boat.crew[0]', next: (b) => (b.crew[0] === 'Mèo' ? 'Gấu' : 'Mèo'), set: (b, v) => (b.crew[0] = v) },
]

// Each side really runs its own way of watching: setters on the left, Vue's Proxy on the right.
const screens = ref<Boat[]>([])
const data = ref<Boat[]>([])
let old: Boat
let now: Boat
let stop = () => {}

function reset() {
  stop()
  const oldRaw = fresh()
  old = watchLikeVue2(oldRaw, () => (screens.value[0] = copy(oldRaw)))
  now = reactive(fresh())
  stop = watch(() => copy(now), (b) => (screens.value[1] = b), { flush: 'sync' })
  screens.value = [fresh(), fresh()]
  data.value = [fresh(), fresh()]
}
reset()

function run(action: (typeof ACTIONS)[number]) {
  const value = action.next(now)
  action.set(old, value)
  action.set(now, value)
  data.value = [copy(old), copy(now)]
}

const ROWS: { label: string; of: (b: Boat) => string }[] = [
  { label: 'name', of: (b) => b.name },
  { label: 'color', of: (b) => b.color ?? 'chưa có' },
  { label: 'crew[0]', of: (b) => b.crew[0]! },
]
const SIDES = ['Vue 2', 'Vue 3']
const stale = (side: number) => ROWS.filter((r) => r.of(data.value[side]!) !== r.of(screens.value[side]!)).length
const verdict = computed(() =>
  stale(0) ? 'Vue 2 đã có dữ liệu mới nhưng không hay biết. Giờ thử đổi name xem.' : 'Hai bên đang khớp. Thử gán một màu mới cho thuyền.',
)
</script>

<template>
  <figure class="rounded-xl bg-slate-900 p-5 sm:p-7">
    <figcaption class="text-lg font-semibold text-slate-50">Cùng một dòng code, màn hình nào đổi theo?</figcaption>
    <div class="mt-5 flex flex-wrap gap-3">
      <button
        v-for="a in ACTIONS" :key="a.target" type="button"
        class="rounded-lg bg-accent px-4 py-2.5 font-mono text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi"
        @click="run(a)"
      >
        {{ a.target }} = '{{ a.next(data[1]!) }}'
      </button>
      <button type="button" class="rounded-lg border border-slate-600 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-400" @click="reset">Làm lại</button>
    </div>

    <div class="mt-7 grid gap-x-12 gap-y-8 sm:grid-cols-2">
      <table v-for="(side, i) in SIDES" :key="side" :data-side="side" class="w-full table-fixed self-start text-left text-sm">
        <caption class="pb-2 text-left text-base font-semibold text-slate-50">{{ side }}</caption>
        <thead class="text-slate-400">
          <tr><th class="w-[30%] py-2 font-normal"><span class="sr-only">Thuộc tính</span></th><th class="py-2 font-normal">Dữ liệu</th><th class="py-2 font-normal">Màn hình</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in ROWS" :key="r.label" class="border-t border-slate-800">
            <th class="py-2.5 font-mono font-normal text-slate-300">{{ r.label }}</th>
            <td class="text-slate-50">{{ r.of(data[i]!) }}</td>
            <td :class="r.of(data[i]!) === r.of(screens[i]!) ? 'text-slate-50' : 'font-medium text-amber-300'">
              {{ r.of(screens[i]!) }}<span v-if="r.of(data[i]!) !== r.of(screens[i]!)" class="ml-1.5 whitespace-nowrap">(cũ)</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="mt-6 max-w-[62ch] leading-relaxed text-slate-300" aria-live="polite">{{ verdict }}</p>
    <p class="mt-2 max-w-[62ch] text-sm leading-relaxed text-slate-400">
      Trong Vue 2, lần cập nhật sau vẽ lại cả component nên kéo theo cả những thứ bị sót. Lỗi vì thế lúc có lúc không, rất khó tìm. Bên Vue 2 ở đây là bản mô phỏng cách theo dõi, bên Vue 3 chạy thật.
    </p>
  </figure>
</template>
