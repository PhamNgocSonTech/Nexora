<script setup lang="ts">
const CHOICES = [
  {
    title: 'Một ứng dụng thay vì nhiều dịch vụ',
    why: 'Giao diện và API nằm chung một dự án Nuxt, nên kiểu dữ liệu đi thẳng từ database ra tới trang.',
    cost: 'Một phần hỏng nặng có thể kéo theo cả trang. Khi một đảo đủ lớn, tôi mới tách nó ra.',
  },
  {
    title: 'Tự giữ dữ liệu trong PostgreSQL',
    why: 'Không phụ thuộc dịch vụ thuê ngoài. Cấu trúc bảng viết bằng TypeScript với Drizzle, đọc cùng chỗ với code.',
    cost: 'Sao lưu và nâng cấp là việc của tôi, không ai làm hộ.',
  },
  {
    title: 'Thuyền của khách nằm trong bộ nhớ',
    why: 'Mỗi người ghé là một chiếc thuyền, gửi vị trí qua WebSocket. Không lưu gì về khách, tối đa 40 thuyền cùng lúc.',
    cost: 'Chỉ chạy được một tiến trình. Muốn chạy nhiều thì phải thêm Redis để các bên thấy nhau.',
  },
  {
    title: 'Kiểm tra trước khi gộp code',
    why: 'Mỗi pull request đều phải qua kiểm tra kiểu, test và build trên GitHub Actions.',
    cost: 'Mỗi thay đổi nhỏ cũng phải chờ vài phút.',
  },
]

useSeoMeta({
  title: 'Nexora chạy thế nào — Nexora',
  description: 'Một request đi qua những đâu trong Nexora, đo thật trên máy bạn, và những lựa chọn kỹ thuật kèm cái giá của chúng.',
})
</script>

<template>
  <div class="container-page pb-10 pt-16 sm:pt-20">
    <h1 class="text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">Nexora chạy thế nào?</h1>
    <p class="mt-5 max-w-[58ch] text-lg leading-relaxed text-slate-300">
      Chọn một thứ bạn đã thấy trên trang, xem nó đi qua những đâu, rồi gửi thử một request thật.
    </p>
    <RequestTrace class="mt-14" />

    <section class="pt-28">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">Tôi chọn gì, và phải trả giá gì</h2>
      <dl class="mt-8 divide-y divide-slate-800 border-y border-slate-800">
        <div v-for="c in CHOICES" :key="c.title" class="grid gap-x-16 gap-y-3 py-7 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <dt class="text-lg font-semibold leading-snug text-slate-50">{{ c.title }}</dt>
          <dd class="max-w-[62ch] leading-relaxed text-slate-300">
            {{ c.why }}
            <span class="mt-2 block text-slate-400"><strong class="font-medium text-slate-200">Cái giá:</strong> {{ c.cost }}</span>
          </dd>
        </div>
      </dl>
      <div class="mt-8 flex flex-wrap gap-x-8 gap-y-2">
        <a href="https://github.com/PhamNgocSonTech/Nexora" target="_blank" rel="noopener" class="py-2 font-medium text-slate-100 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">Mã nguồn Nexora</a>
        <NuxtLink to="/learn" class="py-2 font-medium text-slate-100 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">Lộ trình học Vue và Nuxt</NuxtLink>
      </div>
    </section>
  </div>
</template>
