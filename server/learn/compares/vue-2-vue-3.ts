import type { Compare } from '../types'
import { code } from '../code'
import { vue, vue2, vueMigration } from '../sources'

export const VUE_2_VUE_3: Compare = {
  id: 'vue-2-vue-3',
  track: 'vue',
  from: 'Vue 2',
  to: 'Vue 3',
  question: 'Vue 3 khác Vue 2 ở đâu?',
  intro: 'Vue 2 ngừng hỗ trợ từ 31/12/2023, Vue 3 là bản mặc định từ 07/02/2022. Dự án cũ chưa nâng cấp thì vẫn còn chạy Vue 2.',
  verdict: 'Học thẳng Vue 3. Nắm vài điểm khác nhau là đọc được code Vue 2 khi gặp.',
  demo: 'reactivity-versions',
  same: [
    'Phần lớn cú pháp template, props và event vẫn như cũ.',
    'Options API vẫn dùng được trong Vue 3, và Vue không có kế hoạch bỏ.',
    'Composition API và <script setup> có cả trong Vue 2.7, nên có thể tập viết kiểu mới trước khi nâng cấp.',
    'Vuex 4 chạy với Vue 3 và gần như giữ nguyên cách viết của Vuex 3.',
  ],
  changes: [
    {
      id: 'theo-doi',
      title: 'Thêm thuộc tính mới không cần $set',
      gist: 'Vue 2 chỉ biết những thuộc tính có từ đầu. Vue 3 theo dõi cả object.',
      kind: 'changed',
      before: code('js', `
// this.boat = { name: 'Cá Cơm' }
this.boat.color = 'red' // màn hình không đổi

this.$set(this.boat, 'color', 'red')
this.$set(this.crew, 0, 'An')
`),
      after: code('js', `
// this.boat = { name: 'Cá Cơm' }
this.boat.color = 'red' // màn hình đổi theo

this.crew[0] = 'An' // mảng cũng vậy
`),
      note: 'Vue 2 gắn getter và setter vào từng thuộc tính lúc khởi tạo. Vue 3 bọc object bằng Proxy, nên $set và $delete bị bỏ vì không còn cần.',
      sources: [vue2('v2/guide/reactivity.html', 'giới hạn khi theo dõi thay đổi'), vue('guide/extras/reactivity-in-depth', 'reactivity hoạt động thế nào'), vueMigration('migration-build.html', 'các API bị bỏ')],
    },
    {
      id: 'khoi-tao',
      title: 'Khởi tạo bằng createApp',
      gist: 'Cấu hình thuộc về từng ứng dụng, không còn dùng chung cho cả trang.',
      kind: 'changed',
      before: code('js', `
import Vue from 'vue'
import App from './App.vue'

Vue.use(MyPlugin)
Vue.component('BaseButton', BaseButton)

new Vue({ render: (h) => h(App) }).$mount('#app')
`),
      after: code('js', `
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)
app.use(MyPlugin)
app.component('BaseButton', BaseButton)
app.mount('#app')
`),
      note: 'Ở Vue 2, mọi ứng dụng trên cùng trang chia nhau một cấu hình, nên test này dễ làm hỏng test kia.',
      sources: [vueMigration('breaking-changes/global-api.html', 'createApp')],
    },
    {
      id: 'v-model',
      title: 'v-model trên component đổi tên',
      gist: 'value và input thành modelValue và update:modelValue. Một component có được nhiều v-model.',
      kind: 'changed',
      before: code('vue', `
<!-- cha -->
<BoatName v-model="name" :color.sync="color" />

<!-- con: nhận value, báo input -->
<input
  :value="value"
  @input="$emit('input', $event.target.value)"
/>
`),
      after: code('vue', `
<!-- cha -->
<BoatName v-model="name" v-model:color="color" />

<!-- con: nhận modelValue, báo update:modelValue -->
<input
  :value="modelValue"
  @input="$emit('update:modelValue', $event.target.value)"
/>
`),
      note: 'Từ Vue 3.4, trong <script setup> chỉ cần defineModel(), Vue tự lo phần nhận và báo.',
      sources: [vueMigration('breaking-changes/v-model.html', 'v-model'), vue('guide/components/v-model', 'v-model trên component')],
    },
    {
      id: 'nhieu-goc',
      title: 'Template được có nhiều thẻ gốc',
      gist: 'Không cần bọc thêm một thẻ div chỉ để đủ điều kiện của Vue.',
      kind: 'added',
      before: code('vue', `
<template>
  <div>
    <header>...</header>
    <main>...</main>
  </div>
</template>
`),
      after: code('vue', `
<template>
  <header>...</header>
  <main v-bind="$attrs">...</main>
</template>
`),
      note: 'Có nhiều thẻ gốc thì phải tự chỉ ra thẻ nào nhận class và thuộc tính từ cha, bằng v-bind="$attrs".',
      sources: [vueMigration('new/fragments.html', 'nhiều thẻ gốc')],
    },
    {
      id: 'teleport',
      title: 'Teleport đưa hộp thoại ra ngoài',
      gist: 'Code nằm trong component, còn HTML hiện ở chỗ khác trên trang.',
      kind: 'added',
      after: code('vue', `
<template>
  <button @click="open = true">Xem bản đồ</button>

  <Teleport to="body">
    <div v-if="open" class="modal">...</div>
  </Teleport>
</template>
`),
      note: 'Hợp nhất với hộp thoại phủ kín màn hình, vì nó không còn bị kẹt trong CSS của các thẻ bao ngoài.',
      sources: [vue('guide/built-ins/teleport', 'Teleport')],
    },
    {
      id: 'filter',
      title: 'Bỏ filter',
      gist: 'Định dạng chữ thì dùng computed hoặc gọi hàm.',
      kind: 'removed',
      before: code('vue', `
<p>{{ price | vnd }}</p>

<script>
export default {
  filters: {
    vnd: (n) => n.toLocaleString('vi-VN') + ' đ',
  },
}
</script>
`),
      after: code('vue', `
<script setup>
const vnd = (n) => n.toLocaleString('vi-VN') + ' đ'
</script>

<template>
  <p>{{ vnd(price) }}</p>
</template>
`),
      sources: [vueMigration('breaking-changes/filters.html', 'filter')],
    },
    {
      id: 'event-bus',
      title: 'Bỏ $on, $off và $once',
      gist: 'Không còn lấy một Vue rỗng làm trạm phát tin chung.',
      kind: 'removed',
      before: code('js', `
export const bus = new Vue()

bus.$on('docked', onDocked)
bus.$off('docked', onDocked)
`),
      after: code('vue', `
<!-- cha con: props và event -->
<Boat @docked="onDocked" />

<!-- xa nhau: provide và inject, hoặc Pinia -->
`),
      note: 'Dự án cũ phụ thuộc nhiều vào kiểu này thì thay tạm bằng thư viện như mitt. Vue khuyên đừng dùng trạm tin chung về lâu dài vì khó bảo trì.',
      sources: [vueMigration('breaking-changes/events-api.html', '$on, $off, $once')],
    },
    {
      id: 'vong-doi',
      title: 'Hai tên trong vòng đời đổi',
      gist: 'destroy thành unmount, cho khớp với mount.',
      kind: 'changed',
      before: code('js', `
export default {
  beforeDestroy() {},
  destroyed() {},
}
`),
      after: code('js', `
export default {
  beforeUnmount() {},
  unmounted() {},
}
`),
      sources: [vueMigration('breaking-changes/', 'danh sách thay đổi')],
    },
    {
      id: 'cong-cu',
      title: 'Bộ công cụ đi kèm cũng đổi',
      gist: 'Dự án mới dùng Vite và Pinia.',
      kind: 'changed',
      before: code('text', `
Vue CLI
Vuex
Vetur
VuePress
`),
      after: code('text', `
Vite
Pinia
Volar
VitePress
`),
      note: 'Vue CLI chỉ còn được bảo trì, không khuyên dùng cho dự án mới.',
      sources: [vueMigration('recommendations.html', 'khuyến nghị mới')],
    },
  ],
  steps: {
    title: 'Nâng một dự án Vue 2 lên thế nào?',
    items: [
      'Lên Vue 2.7.16, bản cuối của Vue 2, rồi viết dần code mới bằng Composition API.',
      'Kiểm tra thư viện giao diện đã có bản cho Vue 3 chưa. Chưa có thì nên đợi.',
      'Đổi sang @vue/compat. Đây là Vue 3 chạy giống Vue 2, và báo từng chỗ cần sửa.',
      'Sửa hết cảnh báo, rồi chuyển sang bản Vue 3 thường.',
      'Còn phải chạy trên Internet Explorer 11 thì không lên được, vì Vue 3 không hỗ trợ.',
    ],
  },
  sources: [vueMigration('', 'hướng dẫn tổng'), vueMigration('migration-build.html', '@vue/compat'), vue2('eol/', 'kết thúc hỗ trợ'), vue('guide/extras/composition-api-faq', 'hỏi đáp về Composition API')],
  checkedOn: '2027-01-01',
}
