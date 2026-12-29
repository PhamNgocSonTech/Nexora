export type Quote = { text: string; vi: string; author: string; source: string }

// Each one is traceable to a named work or speech. Keep it that way: famous lines are often misattributed.
export const QUOTES: Quote[] = [
  {
    text: 'To strive, to seek, to find, and not to yield.',
    vi: 'Gắng sức, kiếm tìm, khám phá, và không chịu khuất phục.',
    author: 'Alfred Tennyson', source: 'Ulysses, 1842',
  },
  {
    text: 'I am the master of my fate, I am the captain of my soul.',
    vi: 'Tôi là chủ nhân của số phận mình, tôi là thuyền trưởng của tâm hồn mình.',
    author: 'William Ernest Henley', source: 'Invictus, 1888',
  },
  {
    text: 'We can only see a short distance ahead, but we can see plenty there that needs to be done.',
    vi: 'Ta chỉ nhìn được một quãng ngắn phía trước, nhưng ở đó đã thấy rất nhiều việc cần làm.',
    author: 'Alan Turing', source: 'Computing Machinery and Intelligence, 1950',
  },
  {
    text: 'Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.',
    vi: 'Nỗi nghi ngờ là kẻ phản bội: vì sợ không dám thử, ta đánh mất điều tốt đẹp vốn có thể giành được.',
    author: 'William Shakespeare', source: 'Measure for Measure',
  },
  {
    text: 'If I have seen further it is by standing on the shoulders of giants.',
    vi: 'Nếu tôi nhìn được xa hơn, đó là nhờ đứng trên vai những người khổng lồ.',
    author: 'Isaac Newton', source: 'Thư gửi Robert Hooke, 1675',
  },
  {
    text: 'The only thing we have to fear is fear itself.',
    vi: 'Điều duy nhất ta phải sợ chính là nỗi sợ.',
    author: 'Franklin D. Roosevelt', source: 'Diễn văn nhậm chức, 1933',
  },
  {
    text: 'If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them.',
    vi: 'Nếu bạn đã xây lâu đài trên không, công sức ấy không uổng; chỗ của chúng là ở đó. Giờ hãy đặt nền móng bên dưới.',
    author: 'Henry David Thoreau', source: 'Walden, 1854',
  },
  {
    text: 'It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better.',
    vi: 'Người đáng kể không phải là kẻ phê bình, không phải người chỉ ra kẻ mạnh đã vấp ngã thế nào, hay người làm việc đáng lẽ có thể làm tốt hơn ở đâu.',
    author: 'Theodore Roosevelt', source: 'Citizenship in a Republic, 1910',
  },
  {
    text: 'We may say most aptly that the Analytical Engine weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves.',
    vi: 'Có thể nói rất xác đáng rằng Cỗ máy Giải tích dệt nên những hoa văn đại số, như khung cửi Jacquard dệt nên hoa và lá.',
    author: 'Ada Lovelace', source: 'Ghi chú về Analytical Engine, 1843',
  },
  {
    text: 'Simplicity is prerequisite for reliability.',
    vi: 'Đơn giản là điều kiện tiên quyết của đáng tin cậy.',
    author: 'Edsger W. Dijkstra', source: 'EWD498, 1975',
  },
  {
    text: 'There is nothing either good or bad, but thinking makes it so.',
    vi: 'Chẳng có gì tốt hay xấu, chỉ có suy nghĩ khiến nó thành ra như vậy.',
    author: 'William Shakespeare', source: 'Hamlet',
  },
  {
    text: "That's one small step for a man, one giant leap for mankind.",
    vi: 'Đó là một bước nhỏ của một con người, nhưng là bước nhảy vọt của nhân loại.',
    author: 'Neil Armstrong', source: 'Trên Mặt Trăng, 1969',
  },
  {
    text: 'I am not afraid of storms, for I am learning how to sail my ship.',
    vi: 'Tôi không sợ bão tố, vì tôi đang học cách lái con tàu của mình.',
    author: 'Louisa May Alcott', source: 'Little Women, 1869',
  },
  {
    text: 'No man is an island, entire of itself; every man is a piece of the continent, a part of the main.',
    vi: 'Không ai là một hòn đảo, tự mình trọn vẹn; mỗi người là một mảnh của lục địa, một phần của đất liền.',
    author: 'John Donne', source: 'Devotions, 1624',
  },
  {
    text: 'There is nothing, absolutely nothing, half so much worth doing as simply messing about in boats.',
    vi: 'Không có gì, tuyệt đối không có gì, đáng làm bằng nửa việc cứ loay hoay với những con thuyền.',
    author: 'Kenneth Grahame', source: 'The Wind in the Willows, 1908',
  },
  {
    text: 'What\'s past is prologue.',
    vi: 'Những gì đã qua chỉ là khúc dạo đầu.',
    author: 'William Shakespeare', source: 'The Tempest',
  },
  {
    text: 'This above all: to thine own self be true.',
    vi: 'Điều này trên hết: hãy thành thật với chính mình.',
    author: 'William Shakespeare', source: 'Hamlet',
  },
  {
    text: 'Some are born great, some achieve greatness, and some have greatness thrust upon \'em.',
    vi: 'Có người sinh ra đã vĩ đại, có người tự đạt tới sự vĩ đại, và có người bị sự vĩ đại đặt lên vai.',
    author: 'William Shakespeare', source: 'Twelfth Night',
  },
  {
    text: 'The fault, dear Brutus, is not in our stars, but in ourselves, that we are underlings.',
    vi: 'Brutus thân mến, lỗi không nằm ở những vì sao, mà ở chính ta, nên ta mới là kẻ dưới.',
    author: 'William Shakespeare', source: 'Julius Caesar',
  },
  {
    text: 'Nothing great was ever achieved without enthusiasm.',
    vi: 'Chưa từng có điều lớn lao nào đạt được mà thiếu lòng nhiệt thành.',
    author: 'Ralph Waldo Emerson', source: 'Circles, 1841',
  },
  {
    text: 'The only way to have a friend is to be one.',
    vi: 'Cách duy nhất để có một người bạn là hãy làm một người bạn.',
    author: 'Ralph Waldo Emerson', source: 'Friendship, 1841',
  },
  {
    text: 'Ah, but a man\'s reach should exceed his grasp, or what\'s a heaven for?',
    vi: 'Con người phải vươn tới xa hơn tầm tay mình, nếu không thì thiên đường để làm gì?',
    author: 'Robert Browning', source: 'Andrea del Sarto, 1855',
  },
  {
    text: 'Two roads diverged in a wood, and I, I took the one less traveled by, and that has made all the difference.',
    vi: 'Hai lối rẽ trong rừng, và tôi, tôi chọn lối ít người đi, và điều đó đã làm nên tất cả khác biệt.',
    author: 'Robert Frost', source: 'The Road Not Taken, 1916',
  },
  {
    text: 'Hope is the thing with feathers that perches in the soul.',
    vi: 'Hy vọng là sinh thể có lông vũ, đậu lại trong tâm hồn.',
    author: 'Emily Dickinson', source: 'Bài thơ số 314, khoảng 1861',
  },
  {
    text: 'Not all those who wander are lost.',
    vi: 'Không phải ai lang thang cũng là lạc lối.',
    author: 'J. R. R. Tolkien', source: 'The Fellowship of the Ring, 1954',
  },
  {
    text: 'If you can meet with Triumph and Disaster and treat those two impostors just the same.',
    vi: 'Nếu con có thể gặp cả Chiến thắng lẫn Tai ương, và đối xử với hai kẻ mạo danh ấy như nhau.',
    author: 'Rudyard Kipling', source: 'If, 1910',
  },
  {
    text: 'We choose to go to the Moon in this decade and do the other things, not because they are easy, but because they are hard.',
    vi: 'Chúng ta chọn lên Mặt Trăng trong thập niên này và làm những việc khác, không phải vì chúng dễ, mà vì chúng khó.',
    author: 'John F. Kennedy', source: 'Diễn văn tại Đại học Rice, 1962',
  },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    vi: 'Chương trình phải được viết cho con người đọc, và chỉ tiện thể để máy chạy.',
    author: 'Harold Abelson, Gerald Jay Sussman', source: 'Structure and Interpretation of Computer Programs, 1985',
  },
  {
    text: 'Program testing can be used to show the presence of bugs, but never to show their absence!',
    vi: 'Kiểm thử có thể cho thấy chương trình có lỗi, nhưng không bao giờ chứng minh được là không có lỗi!',
    author: 'Edsger W. Dijkstra', source: 'Notes on Structured Programming, 1970',
  },
  {
    text: 'Premature optimization is the root of all evil.',
    vi: 'Tối ưu hóa quá sớm là gốc rễ của mọi tai họa.',
    author: 'Donald Knuth', source: 'Structured Programming with go to Statements, 1974',
  },
  {
    text: 'There are two ways of constructing a software design: One way is to make it so simple that there are obviously no deficiencies, and the other way is to make it so complicated that there are no obvious deficiencies.',
    vi: 'Có hai cách thiết kế phần mềm: một là làm đơn giản đến mức hiển nhiên không có khiếm khuyết, hai là làm phức tạp đến mức không có khiếm khuyết nào hiển nhiên.',
    author: 'C. A. R. Hoare', source: 'The Emperor\'s Old Clothes, 1980',
  },
]

const DAY = 86_400_000
const VIETNAM = 7 * 3_600_000

// The same line for everyone all day, changing at midnight in Vietnam. Each is used once before any repeats.
export const quoteOfDay = (now: number) => QUOTES[Math.floor((now + VIETNAM) / DAY) % QUOTES.length]!
