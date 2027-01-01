import type { Track } from '../types'
import { nuxt, vue } from '../sources'

export const NUXT: Track = {
  id: 'nuxt',
  name: 'Nuxt',
  question: 'Biết Vue rồi, học Nuxt thế nào?',
  intro: 'Nuxt thêm vào Vue phần dựng trang ở server, địa chỉ theo tên file, lấy dữ liệu và viết API. Học xong phần Vue rồi hãy vào đây.',
  after: 'vue',
  checkedOn: '2026-12-31',
  stages: [
    {
      id: 'nuxt-co-ban',
      title: 'Render và route',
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
          demos: ['hydration-race', 'hydration'],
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
          demos: ['file-routes'],
        },
      ],
    },
    {
      id: 'nuxt-du-lieu',
      title: 'Dữ liệu và server',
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
          demos: ['double-fetch'],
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
          demos: ['server-share'],
        },
      ],
    },
    {
      id: 'nuxt-production',
      title: 'Bảo mật, tốc độ và production',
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
          demos: ['secret-place'],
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
          demos: ['lazy-scroll'],
        },
      ],
    },
  ],
}
