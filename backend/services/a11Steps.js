import { inlinePractice, inlineQuestions } from './inlineA1Practice.js';

// Stable session keys are independent of teaching order. Resolve links from the
// published chapter rather than keeping a second catalog of changing URLs.
const field = (id, label, options = {}) => ({ id, label, ...options });
const text = (id, label) => field(id, label, { required: true });
const check = (label) => field('spoken', label, { kind: 'check', required: true });
const listen = field('plays', 'Số lượt nghe', { kind: 'number', min: 1, max: 99, required: true });
const help = field('help', 'Trợ giúp đã dùng', {
  options: ['Không dùng', 'Nghe lại', 'Xem chữ', 'Xem dịch', 'Khác'],
  required: true,
});
const score = [
  field('correct', 'Số đúng', { kind: 'number', min: 0, max: 999 }),
  field('total', 'Tổng số', { kind: 'number', min: 1, max: 999 }),
];
const step = (id, title, prompt, fields, source) => ({ id, title, prompt, fields, source });
const vocab = (group, prompt) =>
  step('words', 'Ôn từ trong ngữ cảnh', prompt, [text('words', 'Cụm muốn nhớ')], {
    title: 'Mở nhóm từ ' + group,
    url: '/vocabulary/a1/' + group,
  });
const speech = (prompt) =>
  step('speak', 'Thử nói', prompt, [
    check('Tôi đã thử nói thành tiếng'),
    field('clarity', 'Tự đánh giá', {
      options: ['Nói được ý chính', 'Cần gợi ý', 'Muốn luyện lại'],
      required: true,
    }),
  ]);
const feedback = step(
  'finish',
  'Kết quả buổi học',
  'Tự kiểm trước khi kết thúc. Có thể ghi thêm thời gian học ngoài ứng dụng.',
  [
    field('minutes', 'Phút tự ghi cho buổi học', { kind: 'number', min: 1, max: 1440 }),
    field('difficulty', 'Độ khó', { options: ['Dễ', 'Vừa sức', 'Khó'] }),
    field('interest', 'Hứng thú', { options: ['Ít thích', 'Bình thường', 'Rất thích'] }),
    field('note', 'Điều muốn luyện thêm'),
  ],
);
function assessment(id, title, prompt, source, listening = false) {
  return step(
    id,
    title,
    prompt,
    [
      field('familiar', 'Bạn đã gặp bài này chưa?', {
        options: ['Bài mới', 'Đã gặp · tính là ôn'],
        required: true,
      }),
      ...score.map((f) => ({ ...f, required: true })),
      ...(listening ? [{ ...listen, max: 2, label: 'Lượt nghe trước khi xem chữ (1–2)' }] : []),
      help,
      field('note', 'Chi tiết cần kiểm tra lại'),
    ],
    source,
  );
}

export const studentCard = {
  fields: {
    'First name': 'Nora',
    Surname: 'Reed',
    'Email address': 'nora.reed@example.com',
    'Phone number': '07700 900123',
  },
  questions: [
    { id: 'surname', label: 'What is Nora’s surname?', options: ['Reed', 'Nora', 'Lane'], answer: 'Reed' },
    { id: 'email', label: 'Which email address is on the form?', options: ['nora@example.com', 'nora.reed@example.com', 'reed@example.com'], answer: 'nora.reed@example.com' },
    { id: 'phone', label: 'What are the last three digits of her phone number?', options: ['321', '213', '123'], answer: '123' },
  ],
};

const lessons = {
  'A1.1.s1': () => [
    {
      ...step(
        'form',
        'Đọc biểu mẫu',
        'Đọc thẻ mẫu và trả lời ba câu hỏi. Bạn có thể chọn tối đa năm cụm muốn ôn.',
        [
          ...studentCard.questions.map(({ id, label, options }) =>
            field(id, label, { options, required: true }),
          ),
          field('phrases', 'Cụm muốn ôn', {
            choices: ['first name', 'surname', 'email address', 'phone number', 'personal information'],
            min: 0,
            max: 5,
          }),
        ],
      ),
      readingCard: studentCard.fields,
    },
    step('hello', 'Nghe lời giới thiệu', '', [listen, help]),
    step('introduce', 'Điền thẻ và giới thiệu', '', [
      field('spoken', 'Tôi đã thử nói thành tiếng', { kind: 'check' }),
    ]),
  ],
  'A1.1.s2': ([voa]) => [
    step(
      'spell',
      'Nghe tên trước khi xem chữ',
      'Nghe Conversation đến khi người nói sửa cách đánh vần tên. Thử viết lại tên đã được sửa.',
      [text('name', 'Tên nghe được'), listen, help],
      voa,
    ),
    step(
      'letters',
      'Phân biệt A và E',
      'IPA · 2 phút trong buổi. So A /eɪ/ với E /iː/. Đối chiếu tên vừa ghi với lời thoại VOA. Ghi số chữ đúng.',
      [...score, field('pair', 'Cặp chữ còn nhầm')],
      voa,
    ),
    speech('Giới thiệu tên Anna rồi đánh vần từng chữ. Nghe lại bản thu để tự đối chiếu.'),
  ],
  'A1.1.s6': ([meeting]) => [
    vocab(
      30,
      '15 phút · Chọn những lời chào dùng được khi gặp một đồng nghiệp lần đầu. Thử nhớ trước khi lật thẻ.',
    ),
    step(
      'meeting',
      'Gặp đồng nghiệp mới',
      '10 phút · Nghe riêng cảnh gặp mặt. Chọn câu mở lời tự nhiên để chào một đồng nghiệp mới.',
      [text('greeting', 'Câu bạn chọn'), listen, help],
      meeting,
    ),
  ],
  'A1.1.s7': ([names, spelling]) => [
    step(
      'names',
      'Tên đầy đủ và tên gọi ngắn',
      '10 phút · Nghe Syuzan giới thiệu bản thân. Tên cô ấy đánh vần là gì? Bạn bè còn gọi cô ấy bằng tên ngắn nào?',
      [text('full', 'Tên đầy đủ'), text('short', 'Tên gọi ngắn'), listen, help],
      names,
    ),
    step(
      'double',
      'Nhận ra chữ lặp',
      '10 phút · Nghe phần đánh vần và tìm chữ xuất hiện hai lần. Ghi lại trước khi kiểm tra.',
      [text('double', 'Tên và chữ lặp'), listen, help],
      spelling,
    ),
    vocab(7, '10 phút · Chọn cách hỏi lại để xác nhận một tên vừa nghe.'),
  ],
  'A1.1.s8': ([scene, maggie], repeat) => [
    step(
      'again',
      'Nghe lại không chữ',
      '5 phút · Nghe lại không nhìn chữ. Tên gọi ngắn của Syuzan là gì?',
      [text('detail', 'Tên gọi ngắn'), listen, help],
      repeat('L01.1'),
    ),
    vocab(7, '5 phút · Nhớ lại cách hỏi để xác nhận thông tin.'),
    step(
      'confirm',
      'Đồng ý hay đính chính?',
      '15 phút · Nghe cảnh 2 về ngôi nhà trong ELLLO 2. Người trả lời nói nhà mới hay cũ?',
      [text('answer', 'Đặc điểm của ngôi nhà'), listen, help],
      scene,
    ),
    step(
      'city',
      'Quê của Maggie',
      '5 phút · Maggie đến từ thành phố nào?',
      [text('city', 'Thành phố'), listen, help],
      maggie,
    ),
  ],
  'A1.1.s3': () => [
    step(
      'anna',
      'Hello, I’m Anna!',
      'Nghe không chữ và trả lời ba câu hỏi về quê quán và căn hộ. Ghi lại lượt đầu trước khi xem giải thích.',
      [listen, help],
    ),
    step(
      'write',
      'Quê quán hay nơi ở?',
      'Đọc câu chỉ quê và câu chỉ căn hộ. Chú ý am, is, are. Nghe lại không chữ rồi viết hai câu về nhân vật.',
      [text('home', 'Câu về quê quán'), text('place', 'Câu về nơi ở')],
    ),
    speech('Tự hỏi và đáp về quê quán. Thử thay tên và nơi ở bằng thông tin giả.'),
    step(
      'recall',
      'Chọn bốn cụm để ôn',
      'Nhớ lại cụm đã chọn ở buổi 1. Chọn bốn cụm về tên và quê quán cho hai lượt ôn sau 2 và 7 ngày.',
      [
        field('phrases', 'Cụm sẽ ôn', {
          choices: [
            'my name is',
            'what’s your name',
            'where are you from',
            'I am from',
            'a small town',
          ],
          min: 4,
          max: 4,
          required: true,
        }),
      ],
    ),
  ],
  'A1.1.s9': ([teachers]) => [
    vocab(
      41,
      '15 phút · Đọc số 1–20 và nhóm chữ số điện thoại. IPA · 2 phút trong buổi. So thirteen /ˌθɜːˈtiːn/ nhấn cuối với thirty /ˈθɜːti/ nhấn đầu.',
    ),
    step(
      'todd',
      'Quê và nghề của Todd',
      '15 phút · Nghe đến khi Todd nói về công việc. Ghi thành phố và nghề nghiệp.',
      [
        text('city', 'Quê của Todd'),
        text('job', 'Nghề nghiệp'),
        listen,
        help,
        field('spoken', 'Đã đọc số theo nhóm', { kind: 'check' }),
      ],
      teachers,
    ),
  ],
  'A1.1.s4': ([numbers]) => [
    step(
      'digits',
      'Nghe từng nhóm số',
      'Ghi một số điện thoại theo từng nhóm. Giữ số 0 đầu nếu có.',
      [text('number', 'Dãy số trong bài nghe'), listen, help],
      numbers,
    ),
    step(
      'compare',
      'Đối chiếu và hỏi lại',
      'Đối chiếu với nguồn. Nếu ghi điểm, tính theo chữ số đúng vị trí trên tổng số chữ số đã nghe. Hỏi lại bằng số giả.',
      [...score, field('confused', 'Chữ số dễ nhầm'), check('Tôi đã thử hỏi lại')],
      numbers,
    ),
  ],
  'A1.1.s10': ([pasadena, dandara], repeat) => [
    step(
      'read',
      'Pasadena ở bang nào?',
      '10 phút · Chỉ đọc bốn lượt đầu. Tìm bang có thành phố Pasadena.',
      [field('city', 'Thành phố'), text('state', 'Bang'), help],
      pasadena,
    ),
    step(
      'place',
      'Nơi ở của Dandara',
      '10 phút · Ghi một đặc điểm của nơi được nhắc đến.',
      [text('feature', 'Đặc điểm'), listen, help],
      dandara,
    ),
    step(
      'again',
      'Nhớ lại thông tin về Todd',
      '10 phút · Nghe lại phần đầu Meet the Teachers không nhìn chữ. Thử nhớ thành phố của Todd, rồi nghe để kiểm tra.',
      [text('detail', 'Điều bạn nhớ được'), listen, help],
      repeat('L01.3'),
    ),
  ],
  'A1.1.s5': ([cards, students]) => [
    assessment(
      'read',
      'Tự kiểm đọc',
      '10 phút · Tìm thông tin liên hệ trên danh thiếp. Làm Task 1. Chỉ tính số câu đúng trên tổng số câu của Task 1 trước khi xem giải thích.',
      cards,
    ),
    assessment(
      'listen',
      'Tự kiểm nghe',
      '10 phút · Xác định ai đến từ đâu. Nghe tối đa hai lượt trước khi xem chữ. Chỉ ghi số câu đúng trên tổng số câu của Task 1 ở lượt đầu.',
      students,
      true,
    ),
    step(
      'write',
      'Viết lời giới thiệu',
      'Trong 10 phút cuối, viết rồi đóng vai gặp bạn mới. Dùng thông tin giả.',
      [
        text('intro', 'Lời giới thiệu cho lớp học mới'),
        field('writing', 'Tự kiểm phần viết', {
          options: ['Đủ tên và quê', 'Còn thiếu thông tin'],
          required: true,
        }),
      ],
    ),
    speech(
      'Giới thiệu tên và quê. Hỏi bạn cùng lớp một thông tin còn thiếu rồi đổi vai. Tự đánh giá mức rõ ý.',
    ),
  ],
};

function checkpoint(session, links) {
  const mid = session.key === 'A1.7.s15';
  const [, read, write, say] = session.assessmentSteps ?? [];
  const clean = (s) => (s ?? '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const choice = (id, label, options) => field(id, label, { required: true, options });
  const familiar = choice('familiar', 'Bạn đã gặp bài này chưa?', [
    'Bài mới',
    'Đã gặp · tính là ôn',
  ]);
  const points = (id, label) =>
    field(id, label, { kind: 'number', min: 0, max: 3, required: true });
  const clear = (label, i) => choice('criterion' + i, label, ['Rõ', 'Cần sửa']);
  const rubric = mid
    ? ['Món cần mua', 'Đồ uống', 'Ngân sách']
    : ['Việc cần làm', 'Thứ tự', 'Mốc thời gian'];
  return [
    step(
      'first',
      'Nghe lần đầu',
      mid
        ? '12 phút cho cả hai bước nghe. Nghe một lần, chưa xem lời thoại. Ghi riêng món và chi tiết đi kèm của từng khách rồi lưu trước khi nghe lại.'
        : '15 phút cho cả hai bước nghe. Nghe một lần, chưa xem lời thoại. Ghi các việc quản lý giao, việc gấp, thứ tự hai việc và một việc có thể làm muộn. Lưu trước khi nghe lại.',
      [
        familiar,
        text('detail', 'Ghi chú lần đầu'),
        { ...listen, required: false, max: 1 },
        choice('understanding', 'Mức hiểu lần đầu', [
          'Chưa nắm ý',
          'Hiểu ý chính',
          'Hiểu cả chi tiết',
        ]),
        help,
      ],
      links[0],
    ),
    step(
      'listen',
      'Đối chiếu kết quả nghe',
      mid
        ? 'Nghe thêm tối đa một lần. Ghi phần sửa rồi làm câu hỏi tại nguồn. Mỗi ý đúng được một điểm gồm món cuối, yêu cầu kèm theo và thay đổi hoặc số tiền.'
        : 'Nghe thêm tối đa một lần. Mỗi ý đúng được một điểm gồm việc gấp, thứ tự hai việc và việc ít gấp.',
      [
        { ...listen, max: 2, label: 'Tổng lượt nghe trước khi xem chữ (1–2)' },
        field('note', 'Bổ sung sau lượt hai'),
        points('initial', 'Lượt đầu / 3'),
        { ...points('second', 'Lượt hai / 3 nếu nghe lại'), required: false },
        help,
        ...(mid ? score.map((f) => ({ ...f, label: f.label + ' tại nguồn · lượt đầu' })) : []),
      ],
      links[0],
    ),
    step(
      'read',
      'Đọc và tìm chi tiết',
      clean(read),
      [
        familiar,
        text('answer', 'Câu trả lời trước khi đối chiếu'),
        ...(mid
          ? [text('backup', 'Món dự phòng'), choice('math', 'Phép cộng tiền', ['Đúng', 'Cần sửa'])]
          : []),
        field('reads', 'Số lần đọc', { kind: 'number', min: 1, max: 99, required: true }),
        points('initial', 'Số ý đúng lần đầu / 3'),
        help,
      ],
      links[1],
    ),
    step('write', 'Viết tin nhắn', clean(write), [
      text('intro', 'Tin nhắn tiếng Anh'),
      ...rubric.map(clear),
    ]),
    step('speak', 'Nói và xác nhận', clean(say), [
      check('Tôi đã nói thành tiếng'),
      choice('judge', 'Người đánh giá', ['Tự đánh giá', 'Người nghe']),
      choice(
        'clarity',
        mid
          ? 'Người nghe xác định được món mới?'
          : 'Người nghe hiểu việc nhận làm và điều cần hỏi lại?',
        ['Rõ cả ý', 'Cần luyện thêm'],
      ),
      text('note', 'Điều muốn luyện tiếp'),
    ]),
  ];
}
const pilots = {
  'A1.4.s1': (_, links) => {
    const room = (id) =>
      field(id, 'Phòng có ' + id, {
        options: ['living room', 'bedroom', 'kitchen'],
        required: true,
      });
    return [
      step(
        'rooms',
        'Gọi tên các phòng',
        '10 phút · Nhóm 32. Thử dùng cụm open the door.',
        [text('words', 'Tên các phòng bạn nhớ')],
        { title: 'Home & Housing', url: '/vocabulary/a1/32' },
      ),
      step(
        'excerpt',
        'My Cozy Home · R18',
        '10 phút · Chỉ đọc hai đoạn dưới đây. Ghép mỗi đồ vật với phòng tương ứng.',
        [room('sofa'), room('bed'), room('chair')],
      ),
      step(
        'apartment',
        'Nghe về căn hộ',
        '10 phút · Phòng nào rộng dù căn hộ nhỏ?',
        [text('answer', 'Tên phòng'), listen, help],
        links[0],
      ),
    ];
  },
  'A1.5.s4': () => [
    step(
      'predict',
      'Dừng ở bức ảnh',
      'Đọc năm câu đầu và đoán người trong ảnh. Nếu đã nghe truyện, hãy chỉ ra một manh mối. Không tính điểm.',
      [text('answer', 'Dự đoán hoặc manh mối')],
    ),
    step(
      'ending',
      'Nghe phần còn lại',
      'Chi tiết nào ở cuối truyện giúp bạn xác nhận người trong ảnh?',
      [text('detail', 'Chi tiết bạn nghe được'), listen, help],
    ),
    step(
      'articles',
      'Từ a sang the',
      '10 phút · So sánh a red key với the red key và a small box với the box.',
      [text('answer', 'Khi nào người kể chuyển sang the?')],
    ),
  ],
  'A1.7.s15': checkpoint,
  'A1.14.s12': checkpoint,
};

export function stepsFor(chapter, session) {
  if (
    !chapter ||
    !session ||
    !session.key.startsWith(chapter._id + '.s') ||
    chapter.curriculumVersion !== '1.2' ||
    (!Object.hasOwn(lessons, session.key) && !Object.hasOwn(pilots, session.key))
  )
    return null;
  const links = Array.from(
    [session.instructions, ...(session.assessmentSteps ?? [])]
      .join(' ')
      .matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g),
    ([, title, url]) => ({ title, url }),
  );
  const repeat = (code) => {
    const item = chapter.activities.find((a) => a.code === code && a.type === 'Nghe lại');
    return item && { title: item.title, url: item.source };
  };
  const steps = Object.hasOwn(pilots, session.key)
    ? pilots[session.key](session, links)
    : lessons[session.key](links, repeat);
  for (const item of steps) {
    if (item.fields.some((f) => f.id === 'plays') && pilots[session.key] !== checkpoint) {
      item.fields.push(
        field('understanding', 'Mức hiểu ở lượt đầu', {
          options: ['Chưa nắm ý', 'Hiểu ý chính', 'Hiểu cả chi tiết'],
        }),
      );
    }
  }
  const exam = pilots[session.key] === checkpoint || session.key === 'A1.1.s5';
  return [...steps, feedback].map((item) => {
    const fields = item.fields.map((f) => {
      if (!exam && ['plays', 'help', 'words'].includes(f.id)) return { ...f, required: false };
      if (f.id === 'spoken' && item.fields.some((other) => other.id === 'clarity'))
        return { ...f, required: false };
      if (f.id === 'help' && item.id === 'listen' && pilots[session.key] === checkpoint)
        return { ...f, required: false, label: 'Trợ giúp bổ sung sau lần nghe đầu' };
      if (f.id === 'note' && item.id === 'speak') return { ...f, required: false };
      return f;
    });
    const unit = session.units?.find((u) => u.stepId === item.id);
    const unitId = unit?.id ?? (item.id === 'finish' ? session.units?.at(-1)?.id : undefined);
    const resolved = inlinePractice(session.key, {
      ...item, fields, unitId, ...(unit && { estimatedMinutes: unit.estimatedMinutes }),
    });
    const autoGraded = resolved.readingCard ||
      ['anna', 'excerpt'].includes(resolved.id) ||
      inlineQuestions(session.key, resolved.id);
    const assessment = autoGraded
      ? 'app'
      : resolved.fields.some((field) => ['initial', 'total'].includes(field.id))
        ? 'reported'
        : 'self';
    return { ...resolved, assessment };
  });
}
