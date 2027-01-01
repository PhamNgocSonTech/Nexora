<script setup lang="ts">
const START = [
  { id: 1, name: 'Cá Cơm' },
  { id: 2, name: 'Cá Nục' },
  { id: 3, name: 'Cá Mập' },
]
const boats = ref([...START])
const round = ref(0)
const moved = ref('')

const ACTIONS = [
  { text: 'Đảo ngược', run: () => boats.value.reverse() },
  { text: 'Xóa dòng đầu', run: () => boats.value.shift() },
]
function act(a: (typeof ACTIONS)[number]) {
  a.run()
  moved.value = a.text
}
function reset() {
  boats.value = [...START]
  moved.value = ''
  round.value++ // new key for both lists, so their inputs start over too
}
const SIDES = [
  { name: ':key="index"', key: (_: (typeof START)[number], i: number) => i },
  { name: ':key="boat.id"', key: (b: (typeof START)[number]) => b.id },
]
</script>

<template>
  <LearnFigure title="Ghi chú có đi theo đúng chiếc thuyền không?">
    <p class="mt-2 max-w-[62ch] leading-relaxed text-slate-300">Mỗi ô đã ghi sẵn tên thuyền của nó, bạn sửa được. Hai danh sách chỉ khác nhau ở key.</p>
    <div class="mt-5 flex flex-wrap gap-3">
      <LearnButton v-for="a in ACTIONS" :key="a.text" :disabled="boats.length < 2" @click="act(a)">{{ a.text }}</LearnButton>
      <LearnButton quiet @click="reset">Làm lại</LearnButton>
    </div>
    <div :key="round" class="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <div v-for="s in SIDES" :key="s.name" :data-side="s.name">
        <p class="font-mono text-sm text-slate-50">{{ s.name }}</p>
        <ul class="mt-3 space-y-2">
          <LearnNoteRow v-for="(b, i) in boats" :key="s.key(b, i)" :name="b.name" />
        </ul>
      </div>
    </div>
    <template #says>
      {{ moved ? 'Key theo số thứ tự: Vue tưởng dòng 1 vẫn là dòng 1, nên chỉ thay tên và bỏ quên ghi chú. Key theo id: cả dòng đi cùng nhau.' : 'Bấm đảo ngược rồi so tên với ghi chú ở từng dòng.' }}
    </template>
  </LearnFigure>
</template>
