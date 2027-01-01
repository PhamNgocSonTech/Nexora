<script setup lang="ts">
useHead({
  title: 'Thương hiệu — Nexora',
  meta: [{ name: 'description', content: 'Logo Nexora, bộ logo sản phẩm con và cách dùng.' }],
})

const PARENT = ['#cdb6ff', '#8a5cff', '#5a36f0', '#3f7dff', '#36cbff', '#0d0b2b']

const LOOP =
  'M8.5 32 V17.5 A9 9 0 0 1 23.98 11.25 L64.02 52.75 A9 9 0 0 0 79.5 46.5 V17.5 A9 9 0 0 0 64.02 11.25 L23.98 52.75 A9 9 0 0 1 8.5 46.5 Z'
const READINGS = [
  {
    title: 'Chữ N',
    text: 'Hai thân và nét chéo đặc, sáng, liền một nét. Đây là phần ai cũng đọc ra ngay.',
    path: 'M8.5 55.5 V17.5 A9 9 0 0 1 23.98 11.25 L64.02 52.75 A9 9 0 0 0 79.5 46.5 V8.5',
    color: '#cdb6ff',
  },
  {
    title: 'Dấu vô cực',
    text: 'Hai móc mờ nối chân chữ N về giữa. Nhìn lâu hơn một chút sẽ thấy đường đi không có điểm dừng.',
    path: LOOP,
    color: '#36cbff',
  },
  {
    title: 'Nexora',
    text: 'Rõ là một cái tên, và gợi thêm một lời hứa: cứ làm tiếp, không bỏ cuộc.',
  },
]
</script>

<template>
  <div>
    <section class="dark-scene relative overflow-hidden bg-[#0d0b2b]">
      <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="1040" cy="520" r="430" fill="#17124f" />
        <circle cx="1120" cy="600" r="330" fill="#231a78" />
        <circle cx="1180" cy="660" r="230" fill="#3827a8" />
      </svg>
      <div class="container-page relative py-24 sm:py-32">
        <h1 class="text-slate-50">
          <BrandLogo class="text-[clamp(2.6rem,9vw,6rem)]" />
        </h1>
        <p class="mt-10 max-w-[46ch] text-lg leading-relaxed text-indigo-100">
          Chữ N rõ nét, dấu vô cực ẩn phía sau. Sáng tạo không ngừng, không đặt giới hạn, gặp khó thì đi tiếp.
        </p>
      </div>
    </section>

    <section class="container-page pt-24">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50">Một nét vẽ, hai cách đọc</h2>
      <ul class="mt-10 grid gap-12 sm:grid-cols-3">
        <li v-for="r in READINGS" :key="r.title">
          <svg v-if="r.path" viewBox="0 0 88 64" fill="none" class="w-44" aria-hidden="true">
            <path :d="LOOP" stroke="rgb(var(--slate-800))" stroke-width="15" />
            <path :d="r.path" :stroke="r.color" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <BrandMark v-else class="w-44" />
          <h3 class="mt-6 text-xl font-semibold tracking-tight text-slate-50">{{ r.title }}</h3>
          <p class="mt-2 max-w-[36ch] leading-relaxed text-slate-400">{{ r.text }}</p>
        </li>
      </ul>
    </section>

    <section class="container-page pt-24">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50">Logo mẹ</h2>
      <div class="mt-8 grid gap-4 sm:grid-cols-2">
        <div class="flex h-52 items-center justify-center rounded-2xl bg-[#f8fafc] text-4xl text-[#0d0b2b]">
          <BrandLogo />
        </div>
        <div class="dark-scene flex h-52 items-center justify-center rounded-2xl bg-slate-900 text-4xl text-slate-50">
          <BrandLogo mono />
        </div>
        <div class="flex h-52 items-center justify-center gap-8 rounded-2xl bg-[#e9e6ff] sm:col-span-2 sm:gap-14">
          <span class="grid h-24 w-24 place-items-center rounded-[1.4rem] bg-[#0d0b2b]"><BrandMark class="w-16" /></span>
          <span class="grid h-24 w-24 place-items-center rounded-[1.4rem] bg-[#5a3df5] text-white"><BrandMark mono class="w-16" /></span>
          <span class="hidden h-24 w-24 place-items-center rounded-full border-2 border-[#0d0b2b] text-[#0d0b2b] sm:grid">
            <BrandMark mono class="w-14" />
          </span>
        </div>
      </div>
    </section>

    <section class="container-page pt-24">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50">Sản phẩm con</h2>
      <p class="mt-4 max-w-[60ch] text-lg leading-relaxed text-slate-400">
        Giữ nguyên chữ N, thay NEXORA bằng tên viết tay. Mỗi tên có màu và nét gạch riêng, trùng màu với đảo
        của nó ở trang chủ.
      </p>
      <ul class="mt-8 divide-y divide-slate-800/80 border-y border-slate-800/80">
        <li v-for="p in PRODUCTS" :key="p.key" class="grid sm:grid-cols-2">
          <div class="dark-scene flex h-36 items-center bg-slate-950 px-2 text-3xl text-slate-50 sm:px-6 lg:px-8 lg:text-4xl">
            <BrandLogo :product="p" />
          </div>
          <div
            class="flex h-36 items-center justify-between gap-4 bg-[#f8fafc] px-6 text-3xl text-[#0d0b2b] sm:px-6 lg:px-8 lg:text-4xl"
          >
            <BrandLogo :product="p" on-light />
            <code class="hidden font-mono text-xs text-[#475569] lg:block">{{ p.color }}</code>
          </div>
        </li>
      </ul>
    </section>

    <section class="container-page grid gap-12 pt-24 lg:grid-cols-2">
      <div>
        <h2 class="text-3xl font-semibold tracking-display text-slate-50">Màu của Nexora</h2>
        <ul class="mt-8 flex h-40 overflow-hidden rounded-2xl">
          <li v-for="c in PARENT" :key="c" class="flex flex-1 items-end p-2" :style="{ background: c }">
            <code class="hidden font-mono text-xs sm:block" :class="['#5a36f0', '#0d0b2b'].includes(c) ? 'text-white' : 'text-[#0d0b2b]'">{{ c }}</code>
          </li>
        </ul>
      </div>
      <div>
        <h2 class="text-3xl font-semibold tracking-display text-slate-50">Cách dùng</h2>
        <ul class="mt-8 space-y-4 leading-relaxed text-slate-300">
          <li>Hai móc luôn mờ hơn chữ N. Đừng tô đặc chúng, chữ N sẽ mất nét.</li>
          <li>Chữ N không đổi màu theo sản phẩm. Chỉ tên viết tay mới mang màu riêng.</li>
          <li>NEXORA và tên sản phẩm không đứng cạnh nhau: chữ N đã nói hộ phần Nexora.</li>
          <li>Chừa khoảng trống quanh logo ít nhất bằng nửa chiều cao chữ N.</li>
          <li>Dưới 20 px thì chỉ dùng chữ N, bỏ phần tên.</li>
        </ul>
      </div>
    </section>
  </div>
</template>
