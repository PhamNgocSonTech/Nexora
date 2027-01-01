import type { Compare } from '../types'
import { code } from '../code'
import { vue } from '../sources'

export const OPTIONS_COMPOSITION: Compare = {
  id: 'options-composition',
  track: 'vue',
  from: 'Options API',
  to: 'Composition API',
  question: 'Options API hay Composition API?',
  intro: 'Đây là hai cách viết cùng một component, không phải hai phiên bản. Vue 3 chạy được cả hai.',
  verdict: 'Làm cả một ứng dụng thì chọn Composition API với <script setup>. Trang nhỏ, không có bước build thì Options API vẫn ổn.',
  demo: 'concern-map',
  same: [
    'Cùng một hệ thống reactivity. Options API được dựng ngay trên Composition API.',
    'Template viết y như nhau.',
    'Cả hai đều là phần chính thức của Vue, không kiểu nào sắp bị bỏ.',
    'Trộn được trong một component qua hàm setup(), nhưng chỉ nên làm khi dự án cũ cần ghép với thư viện mới.',
  ],
  changes: [
    {
      id: 'co-ban',
      title: 'Cùng một component, hai cách viết',
      gist: 'Một bên điền vào từng ô có sẵn, một bên viết như JavaScript thường.',
      kind: 'changed',
      before: code('vue', `
<script>
export default {
  data() {
    return { count: 0 }
  },
  computed: {
    double() {
      return this.count * 2
    },
  },
  methods: {
    add() {
      this.count++
    },
  },
  mounted() {
    console.log('Đã hiện lên trang')
  },
}
</script>
`),
      after: code('vue', `
<script setup>
import { computed, onMounted, ref } from 'vue'

const count = ref(0)
const double = computed(() => count.value * 2)

function add() {
  count.value++
}

onMounted(() => {
  console.log('Đã hiện lên trang')
})
</script>
`),
      note: 'Options API dùng this, Composition API dùng .value. Người mới thường thấy Options API dễ vào hơn, vì chỗ nào đặt gì đã có sẵn.',
      sources: [vue('guide/introduction', 'hai kiểu API'), vue('guide/essentials/reactivity-fundamentals', 'ref')],
    },
    {
      id: 'dung-lai',
      title: 'Dùng lại logic ở nhiều nơi',
      gist: 'Mixin trộn mọi thứ vào this. Composable trả về đúng thứ bạn lấy.',
      kind: 'changed',
      before: code('js', `
import { mouseMixin } from './mouseMixin'
import { boatMixin } from './boatMixin'

export default {
  mixins: [mouseMixin, boatMixin],
  mounted() {
    // x này đến từ mixin nào?
    console.log(this.x)
  },
}
`),
      after: code('js', `
import { useMouse } from './useMouse'
import { useBoat } from './useBoat'

const { x } = useMouse()
// trùng tên thì đổi tên
const { x: boatX } = useBoat()
`),
      note: 'Tài liệu Vue nêu ba điểm yếu của mixin: không rõ giá trị đến từ đâu, dễ trùng tên, và các mixin ngầm phụ thuộc nhau. Vue 3 giữ mixin chỉ để nâng cấp dự án cũ.',
      sources: [vue('guide/reusability/composables', 'composable so với mixin')],
    },
    {
      id: 'typescript',
      title: 'Làm việc với TypeScript',
      gist: 'Composition API phần lớn là biến và hàm thường, nên TypeScript tự hiểu.',
      kind: 'changed',
      before: code('ts', `
import { defineComponent, type PropType } from 'vue'

type Boat = { name: string }

export default defineComponent({
  props: {
    boat: { type: Object as PropType<Boat>, required: true },
  },
})
`),
      after: code('ts', `
type Boat = { name: string }

const { boat } = defineProps<{ boat: Boat }>()
`),
      note: 'Options API ra đời năm 2013, khi chưa tính tới TypeScript. Kiểu có thể hỏng khi dùng mixin hoặc provide và inject.',
      sources: [vue('guide/typescript/composition-api', 'TypeScript với Composition API'), vue('guide/typescript/options-api', 'TypeScript với Options API'), vue('guide/extras/composition-api-faq', 'hỏi đáp về Composition API')],
    },
  ],
  steps: {
    title: 'Đang có dự án viết bằng Options API thì sao?',
    items: [
      'Không cần viết lại. Component đang chạy tốt thì để yên.',
      'Component mới viết bằng <script setup>. Hai kiểu sống chung trong một dự án được.',
      'Ưu tiên chuyển những component dài, làm nhiều việc cùng lúc, vì chúng được lợi nhất.',
      'Gặp mixin thì tách thành composable trước, rồi mới sửa nơi dùng nó.',
    ],
  },
  sources: [vue('guide/extras/composition-api-faq', 'hỏi đáp về Composition API'), vue('guide/introduction', 'nên chọn kiểu nào')],
  checkedOn: '2027-01-01',
}
