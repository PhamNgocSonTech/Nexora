<script setup lang="ts">
const copied = ref(1)
const shared = ref(1)
const SIDES = computed(() => [
  { key: 'copy', name: 'Con chép props ra ref riêng', code: 'const mine = ref(props.sails)', parent: copied.value },
  { key: 'event', name: 'Con báo cho cha', code: "emit('change', props.sails + 1)", parent: shared.value },
])
const apart = ref(false)
function parentAdds() {
  copied.value++
  shared.value++
}
</script>

<template>
  <LearnFigure title="Cha và con có còn nói cùng một con số?">
    <div class="mt-5"><LearnButton @click="parentAdds">Cha thêm một cánh buồm</LearnButton></div>
    <div class="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <div v-for="s in SIDES" :key="s.key" :data-side="s.key">
        <p class="font-medium text-slate-50">{{ s.name }}</p>
        <p class="mt-1 font-mono text-[13px] text-slate-300">{{ s.code }}</p>
        <div class="mt-3 rounded-lg border border-slate-600 p-4">
          <p class="tabular text-slate-200">Cha: <strong class="font-semibold text-slate-50" data-parent>{{ s.parent }}</strong> cánh buồm</p>
          <LearnCopyingChild v-if="s.key === 'copy'" :sails="copied" @apart="apart = $event" />
          <LearnAskingChild v-else :sails="shared" @change="shared = $event" />
        </div>
      </div>
    </div>
    <template #says>
      {{ apart ? 'Bên trái đã lệch: ref(props.sails) chỉ lấy số lúc đầu, sau đó cha và con mỗi người giữ một số.' : 'Bấm thêm buồm ở cha rồi ở con, xem bên nào lệch trước.' }}
    </template>
  </LearnFigure>
</template>
