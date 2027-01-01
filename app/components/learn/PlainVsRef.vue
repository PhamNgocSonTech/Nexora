<script setup lang="ts">
const at = ref(10)
const plain = useTemplateRef('plain')
const tracked = useTemplateRef('tracked')
// What each variable really holds, read back after every change.
const memory = ref({ plain: 10, tracked: 10 })
watch(at, (now) => {
  plain.value!.set(now)
  tracked.value!.set(now)
  memory.value = { plain: plain.value!.read(), tracked: tracked.value!.read() }
})
</script>

<template>
  <LearnFigure title="Hai chiếc thuyền cùng nhận một vị trí">
    <LearnSlider v-model="at" class="mt-5" label="vị trí" :max="100" />
    <div class="mt-5 grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <div>
        <p class="mb-3 flex flex-wrap justify-between gap-x-4 text-sm"><code class="font-mono text-slate-50">let x = 10</code><span class="tabular text-slate-300">trong bộ nhớ: {{ memory.plain }}</span></p>
        <LearnPlainBoat ref="plain" />
      </div>
      <div>
        <p class="mb-3 flex flex-wrap justify-between gap-x-4 text-sm"><code class="font-mono text-slate-50">const x = ref(10)</code><span class="tabular text-slate-300">trong bộ nhớ: {{ memory.tracked }}</span></p>
        <LearnRefBoat ref="tracked" />
      </div>
    </div>
    <template #says>
      {{ at === 10 ? 'Kéo thanh trượt để đưa hai thuyền đi.' : 'Biến thường đã có số mới, nhưng không ai báo cho Vue, nên thuyền đứng yên.' }}
    </template>
  </LearnFigure>
</template>
