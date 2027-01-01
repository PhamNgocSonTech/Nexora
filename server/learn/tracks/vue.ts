import type { Track } from '../types'
import { mdn, owasp, ts, vue } from '../sources'

export const VUE: Track = {
  id: 'vue',
  name: 'Vue',
  question: 'Học Vue theo thứ tự nào?',
  intro: 'Từ JavaScript cần biết trước, tới một ứng dụng Vue nhiều trang có kiểm thử. Mỗi chương nói điều cần nhớ nhất, kèm code mẫu, một hình để bấm thử và đường dẫn tới tài liệu chính thức.',
  checkedOn: '2026-12-31',
  stages: [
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
          demos: ['fetch-ok'],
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
          demos: ['narrowing'],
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
          demos: ['plain-vs-ref'],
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
          demos: ['keyed-list'],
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
          demos: ['computed'],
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
          demos: ['props-down'],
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
          demos: ['composable-scope'],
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
          demos: ['scoped-style'],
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
          demos: ['store-refs'],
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
          demos: ['route-trip'],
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
          demos: ['stale-clock'],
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
          demos: ['guard-place'],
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
          demos: ['test-smell'],
        },
      ],
    },
  ],
}
