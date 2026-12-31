<script setup lang="ts">
const price = ref(20)
const likes = ref(0)

// Plain numbers on purpose: counting must not make anything reactive.
const runs = { computed: 0, method: 0 }
const viaComputed = computed(() => {
  runs.computed++
  return price.value * 3
})
const viaMethod = () => {
  runs.method++
  return price.value * 3
}
</script>

<template>
  <figure class="mt-8 rounded-xl bg-slate-900 p-5">
    <figcaption class="font-medium text-slate-100">Thử xem: hàm nào phải chạy lại?</figcaption>
    <div class="mt-4 flex flex-wrap gap-3">
      <button type="button" class="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi" @click="price += 5">
        Tăng giá ({{ price }})
      </button>
      <button type="button" class="rounded-lg border border-slate-600 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-400" @click="likes++">
        Bấm thích ({{ likes }})
      </button>
    </div>
    <table class="tabular mt-5 w-full max-w-md text-left text-sm">
      <thead class="text-slate-400">
        <tr><th class="py-2 font-normal">Cách viết</th><th class="py-2 font-normal">Giá × 3</th><th class="py-2 font-normal">Số lần chạy</th></tr>
      </thead>
      <tbody class="text-slate-100">
        <tr class="border-t border-slate-800"><td class="py-2">computed</td><td>{{ viaComputed }}</td><td data-runs="computed">{{ runs.computed }}</td></tr>
        <tr class="border-t border-slate-800"><td class="py-2">hàm thường</td><td>{{ viaMethod() }}</td><td data-runs="method">{{ runs.method }}</td></tr>
      </tbody>
    </table>
    <p class="mt-4 max-w-[60ch] text-sm leading-relaxed text-slate-300">
      Lượt thích không liên quan tới giá, nên computed dùng lại kết quả cũ. Hàm thường thì chạy lại mỗi lần giao diện cập nhật.
    </p>
  </figure>
</template>
