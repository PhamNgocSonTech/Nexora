import type { Lesson } from '../types'
import { code } from '../code'
import { vue } from '../sources'

const FUNDAMENTALS = vue('guide/essentials/reactivity-fundamentals', 'reactivity căn bản')
const IN_DEPTH = vue('guide/extras/reactivity-in-depth', 'reactivity hoạt động thế nào')

export const REACTIVITY: Lesson = {
  id: 'reactivity',
  track: 'vue',
  chapter: 'reactivity',
  title: 'Vue biết phải vẽ lại chỗ nào bằng cách nào?',
  intro: 'Bạn đổi một con số, màn hình đổi theo, mà chỉ đúng chỗ cần đổi. Bài này minh họa từng bước ở giữa bằng các mô phỏng tương tác.',
  sections: [
    {
      id: 'bien-thuong',
      title: 'Biến thường thì Vue không hay biết',
      body: `
JavaScript không có cách nào báo cho bạn biết một biến vừa đổi giá trị. Bạn gán số mới, con số nằm trong bộ nhớ, và hết.

Hai chiếc thuyền dưới đây cùng nhận một vị trí. Một chiếc giữ vị trí trong biến thường, chiếc kia giữ trong \`ref\`. Kéo thử xem chiếc nào đi.
`,
      demo: 'plain-vs-ref',
      after: `
Cả hai biến đều đã nhận số mới. Khác nhau là \`ref\` bọc giá trị trong một object có \`.value\`, và JavaScript **cho phép** chen vào lúc thuộc tính của object được đọc hay ghi. Vue đứng đúng ở chỗ đó.
`,
      sources: [FUNDAMENTALS],
    },
    {
      id: 'tin-hieu',
      title: 'Ai đọc thì người đó được báo',
      body: `
Khi một chỗ trên màn hình đọc \`speed.value\`, Vue ghi lại: chỗ này cần \`speed\`. Sau này \`speed\` đổi, Vue chỉ báo cho những chỗ đã ghi.

Đổi từng thứ rồi nhìn tín hiệu chạy. Con số trong mỗi ô là số lần nó thật sự phải chạy lại.
`,
      demo: 'signal-graph',
      after: `
Đổi màu buồm thì \`speed\` không tính lại, vì nó chưa bao giờ đọc màu. Bạn không khai báo điều đó ở đâu cả, Vue tự biết từ lần chạy trước.

Bên trong, ý tưởng chỉ dài chừng này. Đây là bản rút gọn để hiểu, \`ref\` thật còn lo thêm nhiều trường hợp:

${code('js', `
let running // việc đang chạy lúc này, nếu có

function ref(value) {
  const readers = new Set()
  return {
    get value() {
      if (running) readers.add(running) // có người đọc: ghi tên
      return value
    },
    set value(next) {
      value = next
      readers.forEach((run) => run()) // có thay đổi: báo từng người
    },
  }
}
`)}
`,
      sources: [IN_DEPTH],
    },
    {
      id: 'nho-ket-qua',
      title: 'Không ai đổi thì dùng lại kết quả cũ',
      body: `
\`computed\` vừa là người đọc, vừa là thứ để người khác đọc. Nó nhớ kết quả, và chỉ tính lại khi thứ nó đọc thay đổi. Hàm thường thì không nhớ gì.
`,
      demo: 'computed',
      sources: [vue('guide/essentials/computed', 'computed so với hàm')],
    },
    {
      id: 'dung-lai-giua-duong',
      title: 'Tín hiệu có thể dừng giữa đường',
      body: `
Từ Vue 3.4, \`computed\` tính ra **đúng kết quả cũ** thì những chỗ phía sau không bị báo nữa.

Kéo tốc độ qua lại. \`isFast\` tính lại mỗi lần, nhưng lá cờ chỉ vẽ lại khi bạn vượt mốc 10.
`,
      demo: 'threshold',
      after: `
Cách này chỉ có tác dụng với giá trị đơn như số, chữ, đúng sai. Nếu \`computed\` trả về một object mới mỗi lần thì với Vue, lần nào cũng là khác.
`,
      sources: [vue('guide/best-practices/performance', 'computed ổn định')],
    },
    {
      id: 'suong-mu',
      title: 'Chỉ tính những gì thật sự được đọc',
      body: `
Danh sách "ai đọc gì" được ghi lại ở mỗi lần chạy, không phải cố định một lần. Nhánh \`if\` nào không chạy tới thì thứ bên trong nó coi như chưa được đọc.

${code('ts', `
const message = computed(() =>
  foggy.value ? 'Không thấy bờ' : \`Cách bờ \${distance.value} km\`,
)
`)}

Bật sương mù, rồi kéo khoảng cách.
`,
      demo: 'fog',
      after: `
Có sương thì \`message\` không đọc tới \`distance\`, nên sợi dây đó biến mất. Tắt sương, \`message\` chạy lại, đọc \`distance\`, và dây nối lại.

Cũng vì vậy mà trong \`watchEffect\`, thứ bạn đọc **sau** \`await\` đầu tiên sẽ không được theo dõi: lúc đó phần chạy liền mạch đã xong.
`,
      sources: [IN_DEPTH, vue('guide/essentials/watchers', 'watchEffect')],
    },
    {
      id: 'gom-lai',
      title: 'Đổi bao nhiêu lần cũng chỉ vẽ một lần',
      body: `
Vue không vẽ lại ngay khi bạn gán. Nó gom các thay đổi, đợi code của bạn chạy xong, rồi mới cập nhật màn hình một lượt.
`,
      demo: 'batch',
      after: `
Đây là lý do đọc DOM ngay sau khi gán thì vẫn thấy số cũ. Cần số mới trên màn hình thì chờ \`nextTick\`:

${code('ts', `
speed.value = 12
// màn hình vẫn đang là số cũ
await nextTick()
// giờ màn hình mới đổi
`)}
`,
      sources: [FUNDAMENTALS],
    },
    {
      id: 'mat-ket-noi',
      title: 'Khi nào thì mất kết nối?',
      body: `
Hiểu chỗ Vue đứng rồi thì lỗi hay gặp nhất trở nên dễ đoán. \`reactive\` theo dõi việc đọc **thuộc tính của object**. Lấy một con số ra biến riêng là bạn chỉ còn bản sao, không còn đi qua object nữa.

${code('ts', `
const boat = reactive({ speed: 5 })

let { speed } = boat
speed++ // chỉ bản sao đổi, boat.speed vẫn là 5

const { speed: linked } = toRefs(boat)
linked.value++ // vẫn nối: boat.speed thành 6
`)}

Dùng \`ref\` ngay từ đầu thì ít gặp chuyện này hơn, vì bạn luôn mang theo cả cái hộp. Tài liệu Vue cũng khuyên lấy \`ref\` làm cách chính.
`,
      sources: [FUNDAMENTALS, vue('api/reactivity-utilities', 'toRefs')],
    },
  ],
  recap: [
    'Vue chen vào lúc .value được đọc và được ghi. Biến thường không có chỗ để chen.',
    'Đọc là ghi tên, ghi là báo cho những người đã ghi tên.',
    'computed nhớ kết quả. Kết quả không đổi thì phía sau đứng yên.',
    'Danh sách theo dõi được lập lại ở mỗi lần chạy.',
    'Màn hình cập nhật sau, gom thành một lượt.',
  ],
  checkedOn: '2027-01-01',
}
