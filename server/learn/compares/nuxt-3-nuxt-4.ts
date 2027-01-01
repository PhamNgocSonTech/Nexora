import type { Compare } from '../types'
import { code } from '../code'
import { nuxt } from '../sources'

const upgrade = (anchor: string, label: string) => nuxt(`getting-started/upgrade#${anchor}`, label)

export const NUXT_3_NUXT_4: Compare = {
  id: 'nuxt-3-nuxt-4',
  track: 'nuxt',
  from: 'Nuxt 3',
  to: 'Nuxt 4',
  question: 'Nuxt 4 khác Nuxt 3 ở đâu?',
  intro: 'Nuxt 4 ra tháng 7/2025 và là bản chính hiện nay. Nuxt 3 ngừng hỗ trợ từ 31/07/2026. Nuxt 5 đang được làm, chưa phát hành.',
  verdict: 'Dự án mới dùng Nuxt 4. Dự án Nuxt 3 nên lên sớm, và nhiều bước đổi code có công cụ làm hộ.',
  demo: 'folder-move',
  same: [
    'Vẫn là Vue 3, và các hàm quen thuộc như useFetch, useState, definePageMeta giữ nguyên tên.',
    'Cấu trúc thư mục cũ vẫn chạy: Nuxt tự nhận ra, không bắt phải dời file.',
    'server/, public/ và nuxt.config.ts vẫn nằm ở thư mục gốc.',
  ],
  changes: [
    {
      id: 'thu-muc',
      title: 'Code giao diện dời vào app/',
      gist: 'Dấu ~ giờ trỏ tới app/, không còn là thư mục gốc.',
      kind: 'changed',
      before: code('text', `
components/
pages/
composables/
app.vue
server/
nuxt.config.ts
`),
      after: code('text', `
app/
  components/
  pages/
  composables/
  app.vue
server/
nuxt.config.ts
`),
      note: 'Hai lý do: máy không phải theo dõi cả node_modules và .git nên khởi động nhanh hơn, và trình soạn code phân biệt rõ phần server với phần giao diện.',
      sources: [upgrade('new-directory-structure', 'cấu trúc thư mục mới')],
    },
    {
      id: 'chung-key',
      title: 'Cùng key thì dùng chung dữ liệu',
      gist: 'Hai component gọi cùng key sẽ thấy cùng một data, error và status.',
      kind: 'changed',
      before: code('ts', `
// mỗi nơi một kiểu, không ai báo gì
useAsyncData('boats', getBoats, { deep: false })
useAsyncData('boats', getBoats, { deep: true })
`),
      after: code('ts', `
// gom vào một composable để tùy chọn luôn giống nhau
export const useBoats = () =>
  useAsyncData('boats', getBoats, { deep: true })
`),
      note: 'Cùng key mà khác tùy chọn thì Nuxt 4 sẽ cảnh báo. Khi component cuối cùng dùng dữ liệu đó biến mất, Nuxt cũng dọn nó khỏi bộ nhớ.',
      sources: [upgrade('singleton-data-fetching-layer', 'dữ liệu dùng chung theo key')],
    },
    {
      id: 'shallow',
      title: 'Sửa bên trong data không làm màn hình đổi',
      gist: 'data giờ là shallowRef: thay toàn bộ thì Vue nhận ra, sửa một phần thì không.',
      kind: 'changed',
      before: code('ts', `
const { data } = await useFetch('/api/boat')

data.value.name = 'Cá Cơm' // màn hình đổi
`),
      after: code('ts', `
const { data } = await useFetch('/api/boat')

data.value = { ...data.value, name: 'Cá Cơm' }

// hoặc xin lại cách cũ cho riêng chỗ này
useFetch('/api/boat', { deep: true })
`),
      note: 'Nhanh hơn rõ với dữ liệu lớn, vì Vue không phải theo dõi từng thuộc tính.',
      sources: [upgrade('shallow-data-reactivity-in-useasyncdata-and-usefetch', 'data thành shallowRef')],
    },
    {
      id: 'undefined',
      title: 'Chưa có dữ liệu thì là undefined',
      gist: 'data và error không còn bắt đầu bằng null.',
      kind: 'changed',
      before: code('ts', `
if (data.value === null) showEmpty()
`),
      after: code('ts', `
if (data.value === undefined) showEmpty()
`),
      sources: [upgrade('default-data-and-error-values-in-useasyncdata-and-usefetch', 'giá trị mặc định')],
    },
    {
      id: 'pending',
      title: 'pending chỉ đúng khi đang tải thật',
      gist: 'Với immediate: false, Nuxt 3 báo đang tải dù chưa gọi gì.',
      kind: 'changed',
      before: code('vue', `
<p v-if="pending">Đang tải</p>
<p v-else>{{ data }}</p>
`),
      after: code('vue', `
<p v-if="status === 'pending'">Đang tải</p>
<p v-else-if="status === 'success'">{{ data }}</p>
`),
      sources: [upgrade('alignment-of-pending-value-in-useasyncdata-and-usefetch', 'pending')],
    },
    {
      id: 'tsconfig',
      title: 'TypeScript tách theo từng phần',
      gist: 'App, server và file cấu hình được kiểm tra riêng, nên gợi ý không còn lẫn lộn.',
      kind: 'changed',
      before: code('json', `
{
  "extends": "./.nuxt/tsconfig.json"
}
`),
      after: code('json', `
{
  "files": [],
  "references": [
    { "path": "./.nuxt/tsconfig.app.json" },
    { "path": "./.nuxt/tsconfig.server.json" },
    { "path": "./.nuxt/tsconfig.shared.json" },
    { "path": "./.nuxt/tsconfig.node.json" }
  ]
}
`),
      note: 'Không bắt buộc đổi, file cũ vẫn chạy. Nexora đang dùng cách mới.',
      sources: [upgrade('typescript-configuration-splitting', 'tách cấu hình TypeScript')],
    },
  ],
  steps: {
    title: 'Nâng một dự án Nuxt 3 lên thế nào?',
    items: [
      'Cài nuxt@^4.0.0 bằng trình quản lý gói bạn đang dùng.',
      'Chạy bộ công cụ tự đổi code: npx codemod@0.18.7 nuxt/4/migration-recipe. Bước nào không muốn thì bỏ chọn.',
      'Tìm những chỗ so sánh data với null, sửa bên trong data, hoặc dùng chung một key.',
      'Dời file vào app/ khi rảnh. Chưa dời thì dự án vẫn chạy.',
      'Muốn thử trước Nuxt 5: từ bản 4.2, đặt future.compatibilityVersion thành 5 để bật sẵn nhiều thay đổi của bản đó.',
    ],
  },
  sources: [nuxt('getting-started/upgrade', 'hướng dẫn nâng cấp'), nuxt('community/roadmap', 'lịch phát hành và hỗ trợ'), { label: 'Nuxt: giới thiệu bản 4', url: 'https://nuxt.com/blog/v4' }],
  checkedOn: '2027-01-01',
}
