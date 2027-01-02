<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const lost = computed(() => props.error.statusCode === 404)
const boat = sailboat(-Math.PI / 5, '#fb923c')

useSeoMeta({ title: () => (lost.value ? 'Không tìm thấy trang — Nexora' : 'Có sự cố — Nexora'), robots: 'noindex' })
const leave = (to: string) => clearError({ redirect: to })
</script>

<template>
  <NuxtLayout>
    <div class="sea dark-scene under-bar relative overflow-hidden" data-sky="day">
      <div class="calm absolute inset-0" aria-hidden="true"><div class="waves" /></div>
      <div class="container-page relative grid min-h-[34rem] items-center gap-10 py-16 md:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <h1 class="max-w-[14ch] text-4xl font-semibold leading-[1.1] tracking-display text-white sm:text-6xl">{{ lost ? 'Vùng biển này chưa có đảo nào' : 'Nexora đang gặp sự cố' }}</h1>
          <p class="mt-5 max-w-[46ch] text-lg leading-relaxed text-cyan-50">
            {{ lost ? 'Địa chỉ này không tồn tại, hoặc trang đã được chuyển đi.' : 'Trang chưa tải được. Bạn thử lại sau ít phút, hoặc quay về trang chủ.' }}
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <button type="button" class="rounded-lg bg-white px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-cyan-50" @click="leave('/')">Về trang chủ</button>
            <button v-for="l in [['/portfolio', 'Portfolio'], ['/blog', 'Blog'], ['/learn', 'Academy']]" :key="l[0]" type="button" class="rounded-lg bg-slate-950/50 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-slate-950/70" @click="leave(l[0]!)">{{ l[1] }}</button>
          </div>
        </div>
        <svg viewBox="-45 -65 90 90" class="boat mx-auto w-full max-w-[20rem] overflow-visible" aria-hidden="true">
          <ellipse rx="30" ry="14" fill="#fff" opacity="0.16" />
          <polygon v-for="(f, i) in boat" :key="i" :points="f.p" :fill="f.f" />
        </svg>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.sea {
  background: radial-gradient(circle at 75% 45%, #0f7ea3, #0a4869);
}
.calm {
  mask-image: linear-gradient(90deg, transparent 30%, #000 65%);
}
.boat {
  animation: bob 5s ease-in-out infinite alternate;
}
@keyframes bob {
  from {
    transform: translateY(-4px) rotate(-1.5deg);
  }
  to {
    transform: translateY(5px) rotate(1.5deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .boat {
    animation: none;
  }
}
</style>
