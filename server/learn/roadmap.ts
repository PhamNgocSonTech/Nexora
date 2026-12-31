// The order of topics follows F8's public Vue/Nuxt outline. Every explanation is written
// from the official docs listed in `sources`: change a claim only after reading its source.
export type Source = { label: string; url: string }

export type Chapter = {
  id: string
  title: string
  // The one thing to remember.
  gist: string
  body: string
  sources: Source[]
  // Where this site really uses it. Leave out when it does not.
  nexora?: { text: string; file: string }
  demo?: 'computed' | 'hydration'
}

export type Stage = { id: string; title: string; goal: string; chapters: Chapter[] }

export const CHECKED_ON = '2026-12-31'

const vue = (path: string, label: string): Source => ({ label: `Vue: ${label}`, url: `https://vuejs.org/${path}.html` })
const nuxt = (path: string, label: string): Source => ({ label: `Nuxt: ${label}`, url: `https://nuxt.com/docs/4.x/${path}` })
const mdn = (path: string, label: string): Source => ({ label: `MDN: ${label}`, url: `https://developer.mozilla.org/en-US/docs/Web/${path}` })
const ts = (path: string, label: string): Source => ({ label: `TypeScript: ${label}`, url: `https://www.typescriptlang.org/docs/handbook/2/${path}.html` })
const owasp = (path: string, label: string): Source => ({ label: `OWASP: ${label}`, url: `https://cheatsheetseries.owasp.org/cheatsheets/${path}_Cheat_Sheet.html` })

export const ROADMAP: Stage[] = [
  {
    id: 'nen-tang',
    title: 'JavaScript và TypeScript',
    goal: 'Đọc được code Vue mà không vướng cú pháp.',
    chapters: [
      {
        id: 'javascript',
        title: 'JavaScript hiện đại',
        gist: 'fetch không báo lỗi khi server trả 404.',
        body: `
Ba thứ gặp trong gần như mọi file Vue: tách code bằng \`import\` và \`export\`, lấy giá trị ra khỏi object bằng destructuring, và chờ dữ liệu bằng \`async\`/\`await\`.

Chỗ hay vấp là \`fetch\`. Nó chỉ báo lỗi khi mất mạng hoặc địa chỉ sai. Server trả 404 hay 500 thì \`fetch\` vẫn coi là xong, nên phải tự kiểm tra \`response.ok\`.

\`\`\`js
export async function getPost(slug) {
  const response = await fetch(\`/api/blog/\${slug}\`)
  if (!response.ok) throw new Error(\`Lỗi \${response.status}\`)
  const { title, body } = await response.json()
  return { title, body }
}
\`\`\`
`,
        sources: [
          mdn('JavaScript/Guide/Modules', 'module'),
          mdn('JavaScript/Reference/Operators/Destructuring', 'destructuring'),
          mdn('JavaScript/Reference/Statements/async_function', 'async function'),
          mdn('API/Fetch_API/Using_Fetch', 'dùng fetch'),
        ],
      },
      {
        id: 'typescript',
        title: 'TypeScript cho frontend',
        gist: 'Mô tả đúng các trạng thái có thể xảy ra, phần còn lại TypeScript tự nhắc.',
        body: `
Kiểu hữu ích nhất khi làm giao diện là **union**: một giá trị chỉ được là một trong vài dạng. Mỗi dạng có một nhãn riêng thì khi kiểm tra nhãn, TypeScript tự biết đang ở dạng nào. Việc đó gọi là *narrowing*.

Tránh \`any\`, vì từ chỗ đó trở đi TypeScript ngừng kiểm tra.

\`\`\`ts
type Loading =
  | { state: 'pending' }
  | { state: 'done'; posts: string[] }
  | { state: 'failed'; reason: string }

function message(l: Loading) {
  if (l.state === 'pending') return 'Đang tải'
  if (l.state === 'failed') return l.reason
  return \`\${l.posts.length} bài\` // ở đây chắc chắn có posts
}
\`\`\`
`,
        sources: [ts('everyday-types', 'kiểu thường dùng'), ts('narrowing', 'narrowing'), ts('generics', 'generics')],
        nexora: { text: 'Trạng thái của mỗi đảo là union live, beta, building.', file: 'app/utils/islands.ts' },
      },
    ],
  },
  {
    id: 'vue-co-ban',
    title: 'Vue và reactivity',
    goal: 'Hiểu vì sao đổi dữ liệu thì màn hình đổi theo.',
    chapters: [
      {
        id: 'reactivity',
        title: 'ref và reactivity',
        gist: 'Mặc định dùng ref.',
        body: `
Bạn đổi dữ liệu, Vue tự cập nhật đúng chỗ đang dùng nó. Để Vue theo dõi được, dữ liệu phải nằm trong \`ref()\`. Trong script thì đọc và ghi qua \`.value\`, trong template thì không cần.

Còn \`reactive()\` có vài giới hạn: chỉ dùng cho object, và tách một giá trị đơn ra biến riêng là mất kết nối. Vì vậy tài liệu Vue khuyên lấy \`ref()\` làm cách chính.

Vue gom các thay đổi lại rồi mới cập nhật DOM. Cần đọc DOM ngay sau khi đổi dữ liệu thì chờ \`await nextTick()\`.

\`\`\`vue
<script setup lang="ts">
const count = ref(0)
</script>

<template>
  <button @click="count++">Đã bấm {{ count }} lần</button>
</template>
\`\`\`

Đoạn trên viết theo Nuxt. Dự án Vue thường thì thêm \`import { ref } from 'vue'\`.
`,
        sources: [
          vue('guide/quick-start', 'bắt đầu'),
          vue('guide/essentials/reactivity-fundamentals', 'reactivity căn bản'),
          vue('guide/extras/reactivity-in-depth', 'reactivity hoạt động thế nào'),
        ],
      },
      {
        id: 'template',
        title: 'Template, sự kiện và form',
        gist: 'Danh sách nào cũng cần key ổn định.',
        body: `
Bốn lệnh dùng hằng ngày: \`v-if\` để ẩn hiện, \`v-for\` để lặp, \`@click\` để nghe sự kiện, \`v-model\` để nối ô nhập với dữ liệu.

- \`v-if\` gỡ hẳn phần tử khỏi trang, \`v-show\` chỉ ẩn bằng CSS. Bật tắt liên tục thì chọn \`v-show\`.
- \`:key\` giúp Vue nhận ra từng dòng khi danh sách đổi thứ tự. Dùng id, đừng dùng số thứ tự nếu danh sách có thể xáo trộn.
- Đừng đặt \`v-if\` và \`v-for\` trên cùng một thẻ. Lọc trước bằng \`computed\`.

\`\`\`vue
<template>
  <form @submit.prevent="add">
    <input v-model.trim="title" aria-label="Việc cần làm" />
  </form>
  <ul>
    <li v-for="todo in openTodos" :key="todo.id">{{ todo.title }}</li>
  </ul>
</template>
\`\`\`
`,
        sources: [
          vue('guide/essentials/template-syntax', 'cú pháp template'),
          vue('guide/essentials/conditional', 'ẩn hiện'),
          vue('guide/essentials/list', 'danh sách'),
          vue('guide/essentials/event-handling', 'sự kiện'),
          vue('guide/essentials/forms', 'form'),
        ],
      },
      {
        id: 'computed',
        title: 'computed, watch và vòng đời',
        gist: 'Tính ra giá trị thì dùng computed, gây ra việc khác thì dùng watch.',
        body: `
\`computed\` nhớ kết quả và chỉ tính lại khi dữ liệu nó dùng thay đổi. Hàm bên trong chỉ nên tính toán, không gọi API hay sửa dữ liệu khác.

\`watch\` dành cho việc phụ khi dữ liệu đổi, như gọi API hay lưu lại. Việc cần tới trình duyệt thì để trong \`onMounted\`, và dọn dẹp trong \`onUnmounted\`.

\`\`\`ts
const total = computed(() => price.value * quantity.value)

watch(quantity, (now) => localStorage.setItem('quantity', String(now)))
\`\`\`
`,
        sources: [
          vue('guide/essentials/computed', 'computed'),
          vue('guide/essentials/watchers', 'watch'),
          vue('guide/essentials/lifecycle', 'vòng đời'),
        ],
        nexora: { text: 'Vị trí và hướng của từng chiếc thuyền là computed.', file: 'app/components/home/Sailboat.vue' },
        demo: 'computed',
      },
    ],
  },
  {
    id: 'component',
    title: 'Component, composable và style',
    goal: 'Chia giao diện thành phần nhỏ mà không rối.',
    chapters: [
      {
        id: 'thiet-ke-component',
        title: 'Thiết kế component',
        gist: 'Dữ liệu đi xuống bằng props, thông báo đi lên bằng event.',
        body: `
Component con không tự sửa props. Nó báo lên bằng event để component cha sửa. Khi cần nối hai chiều thì \`defineModel()\` làm gọn việc đó.

\`<slot>\` để cha quyết định nội dung bên trong. Khi phải truyền một giá trị qua nhiều tầng không dùng tới nó, hãy nghĩ tới \`provide\` và \`inject\`.

\`\`\`vue
<script setup lang="ts">
const { max = 5 } = defineProps<{ max?: number }>()
const stars = defineModel<number>({ required: true })
</script>

<template>
  <button v-for="n in max" :key="n" :aria-pressed="n <= stars" @click="stars = n">
    <slot :n="n">{{ n }}</slot>
  </button>
</template>
\`\`\`

Lấy props ra biến như trên chỉ giữ được reactivity từ Vue 3.5.
`,
        sources: [
          vue('guide/components/props', 'props'),
          vue('guide/components/events', 'event'),
          vue('guide/components/v-model', 'v-model trên component'),
          vue('guide/components/slots', 'slot'),
          vue('guide/components/provide-inject', 'provide và inject'),
        ],
        nexora: { text: 'Thanh thời gian ở trang chủ dùng defineModel.', file: 'app/components/home/TimeMachine.vue' },
      },
      {
        id: 'composable',
        title: 'Tái sử dụng logic bằng composable',
        gist: 'Composable là một hàm bắt đầu bằng use và giữ trạng thái.',
        body: `
Hai component cần cùng một logic thì tách nó thành hàm. Tên bắt đầu bằng \`use\`, trả về các \`ref\`, và tự dọn những gì nó đã gắn vào trang.

Gọi composable ngay trong \`<script setup>\`, đừng gọi trong \`setTimeout\` hay sau một thao tác bất đồng bộ tùy ý, vì lúc đó Vue không còn biết nó thuộc component nào.

\`\`\`ts
export function useOnline() {
  const online = ref(true)
  const update = () => (online.value = navigator.onLine)

  onMounted(() => {
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
  })
  onUnmounted(() => {
    window.removeEventListener('online', update)
    window.removeEventListener('offline', update)
  })
  return { online }
}
\`\`\`
`,
        sources: [vue('guide/reusability/composables', 'composable'), vue('guide/typescript/composition-api', 'TypeScript với Composition API')],
        nexora: { text: 'useSky cho biết đang là ngày, hoàng hôn hay đêm ở Việt Nam.', file: 'app/composables/useSky.ts' },
      },
      {
        id: 'style',
        title: 'Style trong Vue',
        gist: 'scoped giữ CSS ở trong component của nó.',
        body: `
Thêm \`scoped\` thì CSS chỉ áp dụng cho component đó, vì Vue gắn một thuộc tính riêng vào từng thẻ. Muốn chạm tới phần bên trong component con thì dùng \`:deep()\`.

\`v-bind()\` đưa giá trị từ script vào thẳng CSS. Hiệu ứng xuất hiện và biến mất thì bọc bằng \`<Transition>\`.

\`\`\`vue
<script setup lang="ts">
const tint = ref('#34d399')
</script>

<template>
  <p class="note"><slot /></p>
</template>

<style scoped>
.note { color: v-bind(tint); }
.note :deep(a) { text-decoration: underline; }
</style>
\`\`\`
`,
        sources: [vue('api/sfc-css-features', 'CSS trong component'), vue('guide/built-ins/transition', 'Transition')],
        nexora: { text: 'Mảnh giấy trong chai mở ra bằng Transition.', file: 'app/components/home/Bottles.vue' },
      },
    ],
  },
  {
    id: 'du-lieu',
    title: 'State, router, dữ liệu và bảo mật',
    goal: 'Từ vài component thành một ứng dụng nhiều trang.',
    chapters: [
      {
        id: 'pinia',
        title: 'State chung với Pinia',
        gist: 'Chỉ đưa vào store thứ mà nhiều nơi cùng cần.',
        body: `
Trạng thái chỉ một component dùng thì để ngay trong component đó. Khi nhiều nơi cùng đọc và sửa, Pinia cho một chỗ chung kèm công cụ xem trong DevTools.

Lấy dữ liệu ra khỏi store phải qua \`storeToRefs()\` để không mất reactivity. Riêng hàm thì lấy ra trực tiếp được. Với setup store, phải trả về mọi \`ref\` là state, nếu không SSR và DevTools sẽ sai.

\`\`\`ts
export const useCart = defineStore('cart', () => {
  const items = ref<string[]>([])
  const count = computed(() => items.value.length)
  const add = (id: string) => items.value.push(id)
  return { items, count, add }
})

const cart = useCart()
const { count } = storeToRefs(cart)
const { add } = cart
\`\`\`
`,
        sources: [
          { label: 'Pinia: định nghĩa store', url: 'https://pinia.vuejs.org/core-concepts/' },
          vue('guide/scaling-up/state-management', 'quản lý state'),
        ],
      },
      {
        id: 'vue-router',
        title: 'Vue Router',
        gist: 'Tải code của trang khi có người mở trang đó.',
        body: `
Router đổi trang mà không tải lại toàn bộ. Viết \`import()\` trong khai báo route thì mỗi trang thành một file riêng, và chỉ được tải khi cần.

Navigation guard chạy trước khi vào trang. Trả về \`false\` để chặn, trả về một địa chỉ để chuyển hướng.

\`\`\`ts
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/Home.vue') },
    { path: '/account', component: () => import('./pages/Account.vue'), meta: { private: true } },
    { path: '/login', component: () => import('./pages/Login.vue') },
  ],
})

router.beforeEach((to) => {
  if (to.meta.private && !isLoggedIn()) return '/login'
})
\`\`\`
`,
        sources: [
          { label: 'Vue Router: bắt đầu', url: 'https://router.vuejs.org/guide/' },
          { label: 'Vue Router: navigation guard', url: 'https://router.vuejs.org/guide/advanced/navigation-guards.html' },
          { label: 'Vue Router: tải trang khi cần', url: 'https://router.vuejs.org/guide/advanced/lazy-loading.html' },
        ],
      },
      {
        id: 'tanstack-query',
        title: 'REST API và TanStack Query',
        gist: 'Dữ liệu từ server là bản sao, và bản sao thì sẽ cũ.',
        body: `
TanStack Query lo phần khó của dữ liệu từ server: nhớ kết quả, tải lại khi cũ, thử lại khi lỗi.

Mặc định nó coi dữ liệu là cũ ngay khi vừa tải xong, nên quay lại tab là có thể tải lại. Đặt \`staleTime\` để bớt gọi. Request lỗi được thử lại 3 lần rồi mới báo. Sau khi sửa dữ liệu, gọi \`invalidateQueries\` để những chỗ liên quan tự làm mới.

\`\`\`ts
const queryClient = useQueryClient()

const { data, isPending, error } = useQuery({
  queryKey: ['posts'],
  queryFn: getPosts,
  staleTime: 60_000,
})

const { mutate } = useMutation({
  mutationFn: createPost,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
})
\`\`\`
`,
        sources: [
          { label: 'TanStack Query: giới thiệu', url: 'https://tanstack.com/query/latest/docs/framework/vue/overview' },
          { label: 'TanStack Query: mặc định cần biết', url: 'https://tanstack.com/query/latest/docs/framework/vue/guides/important-defaults' },
          { label: 'TanStack Query: làm mới dữ liệu', url: 'https://tanstack.com/query/latest/docs/framework/vue/guides/query-invalidation' },
        ],
      },
      {
        id: 'dang-nhap',
        title: 'Đăng nhập và phân quyền',
        gist: 'Ẩn nút không phải là bảo mật.',
        body: `
Đăng nhập trả lời "bạn là ai", phân quyền trả lời "bạn được làm gì". Kiểm tra ở trình duyệt chỉ để giao diện dễ dùng, vì ai cũng có thể bỏ qua nó. Server phải kiểm tra lại ở **mỗi request**.

OWASP khuyên không lưu token hay mã phiên trong \`localStorage\`: chỉ một lỗi XSS là lộ hết. Dùng cookie có \`HttpOnly\` để JavaScript không đọc được.

Vue tự vô hiệu hóa HTML trong \`{{ }}\`. \`v-html\` thì không, nên đừng dùng nó với nội dung người khác nhập.

\`\`\`http
Set-Cookie: session=...; HttpOnly; Secure; SameSite=Strict; Path=/
\`\`\`
`,
        sources: [
          owasp('Session_Management', 'quản lý phiên'),
          owasp('Authorization', 'phân quyền'),
          owasp('HTML5_Security', 'lưu trữ trong trình duyệt'),
          mdn('HTTP/Guides/Cookies', 'cookie'),
          vue('guide/best-practices/security', 'bảo mật'),
        ],
      },
    ],
  },
  {
    id: 'chat-luong',
    title: 'Kiểm thử và đưa lên mạng',
    goal: 'Sửa code mà không sợ hỏng chỗ khác.',
    chapters: [
      {
        id: 'kiem-thu',
        title: 'Kiểm thử, gỡ lỗi và build',
        gist: 'Kiểm tra component làm được gì, đừng kiểm tra nó làm bằng cách nào.',
        body: `
Test tốt nhìn component như người dùng: đưa props vào, bấm nút, rồi xem màn hình và event. Viết như vậy thì đổi code bên trong, test vẫn đúng.

Lúc gỡ lỗi, Vue DevTools cho xem state, props và route đang chạy. Khi build bằng Vite, file kết quả nằm trong thư mục \`dist\`.

\`\`\`ts
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Counter from './Counter.vue'

it('đếm số lần bấm', async () => {
  const counter = mount(Counter)
  await counter.get('button').trigger('click')
  expect(counter.text()).toContain('1 lần')
})
\`\`\`
`,
        sources: [
          vue('guide/scaling-up/testing', 'kiểm thử'),
          { label: 'Vue Test Utils: bắt đầu', url: 'https://test-utils.vuejs.org/guide/' },
          { label: 'Vitest: bắt đầu', url: 'https://vitest.dev/guide/' },
          { label: 'Vue DevTools', url: 'https://devtools.vuejs.org/' },
          { label: 'Vite: build', url: 'https://vite.dev/guide/build' },
        ],
        nexora: { text: 'Test của quần đảo ở trang chủ.', file: 'tests/components/Archipelago.test.ts' },
      },
    ],
  },
  {
    id: 'nuxt-co-ban',
    title: 'Nuxt: render và route',
    goal: 'Biết trang được dựng ở đâu và lúc nào.',
    chapters: [
      {
        id: 'hydration',
        title: 'Render ở server và hydration',
        gist: 'Lần dựng đầu ở server và ở trình duyệt phải ra cùng một kết quả.',
        body: `
Mặc định Nuxt dựng HTML ở server, nên nội dung có ngay từ đầu. Sau đó trình duyệt chạy lại Vue trên HTML đó để nút bấm hoạt động. Bước này gọi là **hydration**.

Hai lần dựng ra kết quả khác nhau thì sinh lỗi *hydration mismatch*. Thủ phạm thường là \`Math.random()\`, giờ hiện tại, hoặc \`localStorage\` vốn không có ở server. Đưa chúng vào \`onMounted\` hoặc \`<ClientOnly>\`.

Mỗi nhóm trang có thể chọn cách dựng riêng:

\`\`\`ts
export default defineNuxtConfig({
  routeRules: {
    '/': { prerender: true },      // dựng sẵn lúc build
    '/blog/**': { swr: 3600 },     // nhớ 1 giờ, rồi làm mới ở phía sau
    '/admin/**': { ssr: false },   // chỉ dựng trong trình duyệt
  },
})
\`\`\`
`,
        sources: [
          nuxt('getting-started/introduction', 'giới thiệu'),
          nuxt('guide/concepts/rendering', 'các kiểu render'),
          nuxt('guide/best-practices/hydration', 'hydration'),
          vue('guide/scaling-up/ssr', 'SSR'),
        ],
        nexora: { text: 'Chai thư trôi ở trang chủ nằm trong ClientOnly.', file: 'app/components/home/Archipelago.vue' },
        demo: 'hydration',
      },
      {
        id: 'nuxt-route',
        title: 'Route, layout và middleware',
        gist: 'Tên file chính là địa chỉ trang.',
        body: `
File \`app/pages/blog/[slug].vue\` tự thành địa chỉ \`/blog/ten-bai\`. Phần dùng chung như đầu trang và cuối trang đặt trong \`app/layouts\`.

Route middleware chạy trước khi vào trang. Nó thuộc phần Vue, khác hẳn server middleware, nên không bảo vệ được API. Khác với kiểu guard cũ, ở đây không có \`next()\`: trả về \`navigateTo()\` hoặc \`abortNavigation()\`.

\`\`\`ts
// app/middleware/signed-in.ts
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) return navigateTo('/login')
})

// trong trang cần đăng nhập
definePageMeta({ middleware: 'signed-in' })
\`\`\`

\`useUserSession\` đến từ module nuxt-auth-utils.
`,
        sources: [
          nuxt('getting-started/routing', 'routing'),
          nuxt('directory-structure/app/layouts', 'layout'),
          nuxt('directory-structure/app/middleware', 'middleware'),
          nuxt('getting-started/error-handling', 'xử lý lỗi'),
        ],
        nexora: { text: 'Mỗi dự án là một địa chỉ sinh từ một file.', file: 'app/pages/portfolio/[slug].vue' },
      },
    ],
  },
  {
    id: 'nuxt-du-lieu',
    title: 'Nuxt: dữ liệu và server',
    goal: 'Viết cả API lẫn giao diện trong một dự án.',
    chapters: [
      {
        id: 'nuxt-fetch',
        title: 'Lấy dữ liệu',
        gist: 'Dữ liệu ban đầu dùng useFetch, bấm nút thì dùng $fetch.',
        body: `
Gọi \`$fetch\` thẳng trong \`<script setup>\` thì server gọi một lần, trình duyệt lại gọi thêm lần nữa. \`useFetch\` gửi kết quả từ server kèm theo trang, nên trình duyệt không phải gọi lại.

- \`useAsyncData\` làm việc tương tự khi nguồn dữ liệu không phải một địa chỉ đơn giản.
- \`lazy: true\` để chuyển trang ngay, rồi tự hiện trạng thái đang tải.
- \`pick\` và \`transform\` giảm phần dữ liệu gửi kèm trang, nhưng server vẫn tải đủ.

\`\`\`vue
<script setup lang="ts">
const { data: posts, error, refresh } = await useFetch('/api/posts')

async function publish(title: string) {
  await $fetch('/api/posts', { method: 'POST', body: { title } })
  await refresh()
}
</script>
\`\`\`
`,
        sources: [
          nuxt('getting-started/data-fetching', 'lấy dữ liệu'),
          nuxt('api/composables/use-fetch', 'useFetch'),
          nuxt('api/composables/use-async-data', 'useAsyncData'),
        ],
        nexora: { text: 'Danh sách bài viết lấy bằng useFetch, đổi tag là tự tải lại.', file: 'app/pages/blog/index.vue' },
      },
      {
        id: 'nitro',
        title: 'API với Nitro và state trong Nuxt',
        gist: 'Đừng để ref chung ở ngoài component khi có SSR.',
        body: `
File trong \`server/api\` tự thành API. Dữ liệu từ người dùng thì kiểm tra trước khi dùng. Kết quả tốn công thì nhớ lại bằng \`defineCachedFunction\`.

Với state chung, đừng viết \`export const x = ref()\` ở ngoài. Trên server, biến đó dùng chung cho mọi khách, nên dữ liệu người này có thể lọt sang người kia. Dùng \`useState\` hoặc Pinia, mỗi request sẽ có bản riêng.

\`\`\`ts
// server/api/posts.post.ts
import { z } from 'zod'

const Post = z.object({ title: z.string().min(1).max(120) })

export default defineEventHandler(async (event) => {
  const { title } = await readValidatedBody(event, Post.parse)
  return { title }
})
\`\`\`
`,
        sources: [
          nuxt('getting-started/server', 'server'),
          nuxt('directory-structure/server', 'thư mục server'),
          { label: 'Nitro: cache', url: 'https://nitro.build/docs/cache' },
          nuxt('getting-started/state-management', 'state trong Nuxt'),
          { label: 'Pinia: dùng với Nuxt', url: 'https://pinia.vuejs.org/ssr/nuxt.html' },
        ],
        nexora: { text: 'Thời tiết thật được nhớ 15 phút, để không gọi nguồn liên tục.', file: 'server/api/weather.get.ts' },
      },
    ],
  },
  {
    id: 'nuxt-production',
    title: 'Nuxt: bảo mật, tốc độ và production',
    goal: 'Đưa ra cho người thật dùng.',
    chapters: [
      {
        id: 'nuxt-auth',
        title: 'Đăng nhập trong Nuxt',
        gist: 'Bảo vệ API trước, rồi mới tới trang.',
        body: `
Module nuxt-auth-utils giữ phiên đăng nhập trong cookie đã mã hóa. Khóa mã hóa lấy từ biến môi trường \`NUXT_APP_SECRET\`. Nhiều bài hướng dẫn, kể cả trang của Nuxt, còn ghi tên cũ là \`NUXT_SESSION_PASSWORD\`; với bản 0.6.2 đang cài ở Nexora thì tên đó không còn tác dụng.

Middleware ở trang chỉ để chuyển người dùng sang màn hình đăng nhập. Dữ liệu được bảo vệ ở API: gọi \`requireUserSession\` đầu tiên, chưa đăng nhập thì trả 401.

Khóa bí mật để ở \`runtimeConfig\`, ngoài phần \`public\`. Mọi thứ trong \`public\` đều được gửi tới trình duyệt.

\`\`\`ts
// server/api/me.get.ts
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  return user
})
\`\`\`
`,
        sources: [
          nuxt('guide/recipes/sessions-and-authentication', 'phiên và đăng nhập'),
          nuxt('guide/going-further/runtime-config', 'runtime config'),
          { label: 'nuxt-auth-utils: README', url: 'https://github.com/atinux/nuxt-auth-utils#readme' },
        ],
      },
      {
        id: 'toc-do',
        title: 'Tốc độ, SEO và triển khai',
        gist: 'Gửi ít JavaScript hơn, và gửi muộn hơn.',
        body: `
Thêm \`Lazy\` trước tên component thì code của nó được tách riêng. Với \`hydrate-on-visible\`, phần đó chỉ bắt đầu hoạt động khi người dùng cuộn tới.

Mỗi trang nên có tiêu đề và mô tả riêng qua \`useSeoMeta\`. Vì trang dựng ở server, máy tìm kiếm đọc được ngay.

\`nuxt build\` tạo thư mục \`.output\` chạy được trên mọi máy có Node.js, không cần dịch vụ riêng nào.

\`\`\`vue
<script setup lang="ts">
useSeoMeta({
  title: 'Bài viết mới',
  description: 'Ghi chép về Vue và Nuxt.',
})
</script>

<template>
  <LazyCommentList hydrate-on-visible />
</template>
\`\`\`

\`\`\`bash
npx nuxt build
node .output/server/index.mjs
\`\`\`
`,
        sources: [
          nuxt('guide/best-practices/performance', 'tốc độ'),
          nuxt('getting-started/seo-meta', 'SEO'),
          nuxt('getting-started/deployment', 'triển khai'),
          vue('guide/best-practices/performance', 'tốc độ'),
        ],
      },
    ],
  },
]
