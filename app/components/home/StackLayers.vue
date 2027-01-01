<script setup lang="ts">
const LAYERS = [
  { name: 'Giao diện', tech: 'Nuxt 4, Vue 3, Tailwind', note: 'Trang được dựng sẵn trên server, mở là đọc được ngay.', color: '#38bdf8' },
  { name: 'API', tech: 'Nitro, TypeScript', note: 'Nằm cùng codebase với giao diện, kiểu dữ liệu đi thẳng từ database ra trang.', color: '#34d399' },
  { name: 'Dữ liệu', tech: 'PostgreSQL 16, Drizzle', note: 'Schema viết bằng TypeScript, không qua dịch vụ database thuê ngoài.', color: '#fbbf24' },
  { name: 'Hạ tầng', tech: 'Docker, GitHub Actions', note: 'Mỗi pull request đều được kiểm tra kiểu, chạy test và build.', color: '#fb7185' },
]

const active = ref<number | null>(null)
const slabs = LAYERS.map((l, i) => {
  const z = (LAYERS.length - 1 - i) * 2.7
  return {
    faces: [
      ...loft(roundRect(-4.4, -4.4, 8.8, 8.8, 1.5), z, 0.8, l.color),
      floor(roundRect(-3.8, -3.8, 7.6, 7.6, 1.1), z + 0.8, shade(l.color, 0.84)),
      ...(i ? [] : [0, 1, 2].map((n) => floor(roundRect(-3 + n * 2.1, 1.6, 1.6, 1.6, 0.4), z + 0.8, shade(l.color, 1.35)))),
    ],
  }
}).reverse()
const indexOf = (rendered: number) => LAYERS.length - 1 - rendered
</script>

<template>
  <div class="grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
    <svg viewBox="-180 -290 360 400" aria-hidden="true" class="mx-auto w-full max-w-sm">
      <g
        v-for="(s, i) in slabs"
        :key="i"
        class="slab"
        :class="{ up: active === indexOf(i), dim: active !== null && active !== indexOf(i) }"
        @pointerenter="active = indexOf(i)"
        @pointerleave="active = null"
      >
        <polygon
          v-for="(f, j) in s.faces"
          :key="j"
          :points="f.p"
          :fill="f.f"
          :stroke="f.f"
          stroke-width="0.6"
          stroke-linejoin="round"
        />
      </g>
    </svg>
    <dl class="divide-y divide-slate-800/80">
      <div
        v-for="(l, i) in LAYERS"
        :key="l.name"
        class="grid gap-x-6 gap-y-1 py-5 transition-opacity sm:grid-cols-[8rem_1fr]"
        :class="{ 'opacity-60': active !== null && active !== i }"
        @pointerenter="active = i"
        @pointerleave="active = null"
      >
        <dt class="text-lg font-semibold text-tint" :style="{ '--c': l.color }">{{ l.name }}</dt>
        <dd>
          <span class="block text-slate-100">{{ l.tech }}</span>
          <span class="mt-1 block text-slate-400">{{ l.note }}</span>
        </dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.slab {
  transition:
    transform 450ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 250ms;
}
.up {
  transform: translate(14px, -6px);
}
.dim {
  opacity: 0.45;
}
@media (prefers-reduced-motion: reduce) {
  .up {
    transform: none;
  }
}
</style>
