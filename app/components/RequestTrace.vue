<script setup lang="ts">
type Step = { at: string; does: string }
type Trace = { url: string; asks: string; file: string; steps: Step[] }

const REPO = 'https://github.com/PhamNgocSonTech/Nexora/blob/main/'
const TRACES: Trace[] = [
  {
    url: '/api/blog',
    asks: 'Danh sách bài viết',
    file: 'server/api/blog/index.get.ts',
    steps: [
      { at: 'Trình duyệt', does: 'Gửi request tới chính Nexora.' },
      { at: 'Nitro', does: 'Chọn file API theo địa chỉ, rồi gọi Drizzle.' },
      { at: 'PostgreSQL', does: 'Lấy các bài đã đăng, kèm tác giả và tag.' },
    ],
  },
  {
    url: '/api/weather',
    asks: 'Thời tiết trên quần đảo',
    file: 'server/api/weather.get.ts',
    steps: [
      { at: 'Trình duyệt', does: 'Chỉ hỏi Nexora, không gọi thẳng nguồn thời tiết.' },
      { at: 'Bộ nhớ đệm', does: 'Số đo còn mới trong 15 phút thì trả ngay.' },
      { at: 'Open-Meteo', does: 'Hết 15 phút mới hỏi lại. Nguồn không trả lời thì trang bỏ phần thời tiết.' },
    ],
  },
  {
    url: '/api/cv',
    asks: 'CV của tôi',
    file: 'server/api/cv/index.get.ts',
    steps: [
      { at: 'Trình duyệt', does: 'Hỏi bản CV mới nhất.' },
      { at: 'Bộ nhớ đệm', does: 'Trả bản đang có. Quá 1 phút thì đọc lại ở phía sau.' },
      { at: 'FlowCV', does: 'Nơi duy nhất tôi sửa CV. Trang này hỏng thì dùng lại bản đọc được gần nhất.' },
    ],
  },
  {
    url: '/api/world',
    asks: 'Số nhà và container trên đảo',
    file: 'server/api/world.get.ts',
    steps: [
      { at: 'Trình duyệt', does: 'Hỏi quần đảo hôm nay trông thế nào.' },
      { at: 'PostgreSQL', does: 'Đếm bài viết: mỗi bài là một ngôi nhà.' },
      { at: 'GitHub', does: 'Đếm commit trong 30 ngày, nhớ lại 30 phút vì GitHub giới hạn lượt hỏi.' },
    ],
  },
]

type Result = { ms: number; bytes: number } | 'failed'
const picked = ref(0)
const trace = computed(() => TRACES[picked.value]!)
const runs = ref<Result[]>([])
const busy = ref(false)

const pick = (i: number) => {
  picked.value = i
  runs.value = []
}

async function send() {
  const asked = picked.value
  busy.value = true
  let result: Result
  try {
    const from = performance.now()
    const response = await fetch(trace.value.url, { cache: 'no-store' })
    const body = await response.arrayBuffer()
    result = response.ok ? { ms: Math.max(1, Math.round(performance.now() - from)), bytes: body.byteLength } : 'failed'
  } catch {
    result = 'failed'
  }
  busy.value = false
  // The visitor may have moved on to another request meanwhile.
  if (asked === picked.value) runs.value = [...runs.value, result].slice(-5)
}
const kb = (n: number) => (n / 1024).toLocaleString('vi-VN', { maximumFractionDigits: 1 })
</script>

<template>
  <div class="grid gap-x-16 gap-y-10 lg:grid-cols-[18rem_minmax(0,1fr)]">
    <ul class="self-start divide-y divide-slate-800 border-y border-slate-800">
      <li v-for="(t, i) in TRACES" :key="t.url">
        <button
          type="button"
          class="block w-full py-3.5 text-left transition-colors"
          :class="i === picked ? 'text-accent-hi' : 'text-slate-200 hover:text-slate-50'"
          :aria-pressed="i === picked"
          @click="pick(i)"
        >
          <span class="block font-medium">{{ t.asks }}</span>
          <code class="mt-0.5 block font-mono text-sm text-slate-400">{{ t.url }}</code>
        </button>
      </li>
    </ul>

    <div class="min-w-0">
      <ol :key="picked" class="path" :class="{ busy }">
        <li v-for="s in trace.steps" :key="s.at" class="stop">
          <span class="block text-xl font-semibold tracking-tight text-slate-50">{{ s.at }}</span>
          <span class="mt-1 block max-w-[52ch] leading-relaxed text-slate-300">{{ s.does }}</span>
        </li>
      </ol>

      <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          class="rounded-lg bg-accent px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-accent-hover disabled:opacity-60"
          :disabled="busy"
          @click="send"
        >
          {{ busy ? 'Đang chờ trả lời' : runs.length ? 'Gửi lần nữa' : 'Gửi request thật' }}
        </button>
        <a :href="REPO + trace.file" target="_blank" rel="noopener" class="py-2 text-sm text-slate-200 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-accent-hi">Xem code</a>
      </div>

      <ol v-if="runs.length" class="tabular mt-6 space-y-1.5 text-slate-200" aria-live="polite">
        <li v-for="(r, i) in runs" :key="i">
          <template v-if="r === 'failed'">Không nhận được trả lời. Thử gửi lại.</template>
          <template v-else><strong class="font-semibold text-slate-50">{{ r.ms }} ms</strong>, nhận {{ kb(r.bytes) }} KB</template>
        </li>
      </ol>
      <p v-else class="mt-6 text-sm text-slate-400">Thời gian đo ngay trên máy bạn, từ lúc gửi tới lúc nhận đủ.</p>
    </div>
  </div>
</template>

<style scoped>
.path {
  position: relative;
}
.stop {
  position: relative;
  padding: 0 0 2rem 2.25rem;
}
.stop:last-child {
  padding-bottom: 0;
}
.stop::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.5rem;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  background: rgb(var(--accent));
}
.stop:not(:last-child)::after {
  content: '';
  position: absolute;
  left: calc(0.4rem - 1px);
  top: 1.7rem;
  bottom: -0.1rem;
  width: 2px;
  background: rgb(var(--slate-700));
}
.busy .stop::before {
  animation: ping 700ms ease-in-out infinite alternate;
}
.busy .stop:nth-child(2)::before {
  animation-delay: 160ms;
}
.busy .stop:nth-child(3)::before {
  animation-delay: 320ms;
}
@keyframes ping {
  to { background: rgb(var(--accent-hi)); transform: scale(1.4); }
}
@media (prefers-reduced-motion: reduce) {
  .busy .stop::before {
    animation: none;
  }
}
</style>
