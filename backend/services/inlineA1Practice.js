// Questions are authored for this app. Third-party recordings stay on their publishers' players.
const question = (label, options, correct) => ({ label, options, answer: options[correct] });
const practice = (prompt, questions, content = {}) => ({ prompt, questions, ...content });

const phone = 'My phone number is zero seven seven zero zero. Nine zero zero. One two three.';
const cities = ['Glasgow', 'Manchester', 'London'];
const todd = question('Where is Todd from?', ['Los Angeles', 'San Francisco', 'Glasgow'], 1);
const nickname = question('What short name does she use?', ['Susie', 'Sue', 'Anna'], 0);
const scripts = {
  'A1.1.s1': {
    hello: practice(
      'Nghe đoạn hội thoại. Nhận ra câu hỏi về quê quán và nghe số căn hộ của Anna.',
      [
        question('Which question do you hear?', ['What is your name?', 'Where are you from?', 'Where do you work?'], 1),
        question('Which apartment is Anna in?', ['B4', 'D7', 'C2'], 2),
      ],
    ),
    introduce: practice(
      'Dùng thông tin trên phiếu để điền tên và họ. Sau đó viết một câu theo mẫu “My name is …” với đầy đủ họ tên. Bạn có thể nói câu đó thành tiếng để tự luyện. App chấm phần điền và viết.',
      [
        { label: 'First name', answer: 'Mia' },
        { label: 'Surname', answer: 'Carter' },
        { label: 'Introduction', answer: 'My name is Mia Carter.' },
      ],
      { paragraphs: ['New student · Mia Carter'] },
    ),
  },
  'A1.1.s2': {
    spell: practice('Nghe cách Anna sửa tên của mình.', [
      question('How does Anna spell her name?', ['A-N-A', 'A-N-N-A', 'E-N-N-A'], 1),
    ]),
    letters: practice('Nghe lại và phân biệt hai chữ cái A và E.', [
      question('Which letter comes first in Anna?', ['E', 'A', 'N'], 1),
      question('Which letter appears twice in a row?', ['A', 'E', 'N'], 2),
    ]),
  },
  'A1.1.s4': {
    digits: practice(
      'Nghe rồi nhập dãy số. Có thể dùng dấu cách để chia nhóm.',
      [{ label: 'Phone number', answer: '07700900123' }],
      { speech: phone },
    ),
    compare: practice(
      'Đối chiếu ba số cuối rồi thử hỏi lại để xác nhận.',
      [question('What are the final three digits?', ['132', '123', '213'], 1)],
      { paragraphs: ['Phone number: 07700 900 123'], source: null },
    ),
  },
  'A1.1.s5': {
    read: practice(
      'Đọc hai danh thiếp và tìm thông tin liên hệ.',
      [
        question('Who works at North Street Café?', ['Maya Chen', 'Leo Park'], 0),
        question('Which email address is Leo’s?', ['maya@example.com', 'leo@example.com'], 1),
        question('Who can you call on 07700 900 214?', ['Leo Park', 'Maya Chen'], 1),
      ],
      {
        paragraphs: [
          'Maya Chen · North Street Café\n07700 900 214 · maya@example.com',
          'Leo Park · City Bike Shop\n07700 900 215 · leo@example.com',
        ],
        source: null,
      },
    ),
    listen: practice('Nghe cuộc làm quen rồi trả lời về ba người.', [
      question('Where is Cara from?', cities, 0),
      question('Which city does Robert live near?', cities, 1),
      question('Which city did Selim grow up near?', cities, 2),
    ]),
  },
  'A1.1.s6': {
    meeting: practice('Nghe Vanya gặp đồng nghiệp mới. Chú ý câu chào của Yuna.', [
      question(
        'How does Yuna welcome Vanya?',
        ['Welcome to the team!', 'How was your journey?', 'Can I get you a coffee?'],
        0,
      ),
    ]),
  },
  'A1.1.s7': {
    names: practice('Nghe tên đầy đủ và tên gọi ngắn.', [
      question('How does she spell her name?', ['S-U-Z-A-N', 'S-Y-U-Z-A-N', 'S-U-S-I-E'], 1),
      nickname,
    ]),
    double: practice('Nghe cách đánh vần họ của Anika.', [
      question('Which letter is doubled in Reeves?', ['E', 'A', 'S'], 0),
    ]),
  },
  'A1.1.s8': {
    again: practice('Nghe lại và nhận ra tên gọi ngắn.', [nickname]),
    confirm: practice('Nghe cảnh 2 và xác định ngôi nhà mới hay cũ.', [
      question('How does the woman describe her house?', ['New', 'Old'], 1),
    ]),
    city: practice('Nghe Maggie nói về quê của cô ấy.', [
      question('Which city is Maggie from?', ['Glasgow', 'Springfield', 'San Francisco'], 1),
    ]),
  },
  'A1.1.s9': {
    todd: practice('Nghe Todd nói về quê quán và công việc.', [
      todd,
      question(
        'What does Todd do?',
        ['He is a nurse.', 'He is a shop manager.', 'He is an English teacher.'],
        2,
      ),
    ]),
  },
  'A1.1.s10': {
    read: practice(
      'Đọc hội thoại và tìm thông tin về Pasadena.',
      [question('Which state is Pasadena in?', ['Texas', 'California', 'Florida'], 1)],
      {
        paragraphs: [
          'Lena: Where do you live?\nSam: I live in Pasadena.\nLena: Is that in California?\nSam: Yes. It’s near Los Angeles.',
        ],
        source: null,
      },
    ),
    place: practice('Nghe Dandara mô tả thành phố của cô ấy.', [
      question(
        'What does Dandara say about São Paulo?',
        ['It is a big city.', 'It is a small town.', 'Her whole family lives there.'],
        0,
      ),
    ]),
    again: practice('Thử nhớ quê của Todd rồi nghe lại kiểm tra.', [todd]),
  },
  'A1.4.s1': {
    apartment: practice('Nghe Miyu kể về căn hộ rồi chọn phòng rộng nhất được nhắc đến.', [
      question('Which room is big?', ['Kitchen', 'Living room', 'Bedroom'], 2),
    ]),
  },
  'A1.5.s4': {
    ending: practice('Nghe đoạn kết rồi xác định người trong ảnh.', [
      question('Who is the boy in the photo?', ['Mina’s brother', 'Mina’s dad', 'Mina’s friend'], 1),
    ]),
    articles: practice('So sánh “a red key” với “the red key” trong truyện.', [
      question('Why does the story use “the red key” later?', [
        'There is a second key.',
        'The key changes colour.',
        'The reader already knows which key it is.',
      ], 2),
    ]),
  },
  'A1.7.s15': {
    listen: practice('Có thể nghe lại một lần, rồi trả lời ba câu hỏi về đơn của Andi.', [
      question(
        'Which burger does Andi order?',
        ['Cheeseburger', 'Double cheeseburger', 'Chicken burger'],
        1,
      ),
      question('What does Andi drink?', ['Water', 'Orange juice', 'Apple juice'], 2),
      question('How much is the order?', ['£8.37', '£10.00', '£1.63'], 0),
    ]),
    read: practice(
      'Đọc menu. Chọn một món chay và một đồ uống trong £6, rồi tìm món dự phòng.',
      [
        question(
          'Which meal is vegetarian and costs less than £5?',
          ['Chicken wrap', 'Vegetable pizza', 'Fish sandwich'],
          1,
        ),
        question(
          'Which drink keeps the vegetable pizza order within £6?',
          ['Orange juice', 'Water'],
          1,
        ),
        question(
          'Which other vegetarian meal can you buy with water for under £6?',
          ['Tomato pasta', 'Fish sandwich', 'Chicken wrap'],
          0,
        ),
      ],
      {
        paragraphs: [
          'Lunch menu\nVegetable pizza (v) £4.80 · Tomato pasta (v) £4.20\nChicken wrap £4.50 · Fish sandwich £4.90',
          'Drinks\nWater £1.00 · Orange juice £1.40\n(v) Vegetarian',
        ],
        source: null,
      },
    ),
  },
  'A1.14.s12': {
    listen: practice('Có thể nghe lại một lần. Xác định việc gấp, thứ tự và việc có thể làm sau.', [
      question(
        'Which task is most urgent?',
        ['Write a report', 'Email the customer', 'Book a room'],
        1,
      ),
      question(
        'What comes before emailing the team?',
        ['Booking a room', 'Writing a report', 'Visiting Germany'],
        0,
      ),
      question(
        'What can Mario do in two or three weeks?',
        ['Invite the team', 'Email the customer', 'Write a report'],
        2,
      ),
    ]),
    read: practice(
      'Đọc thông báo thi và phân biệt giờ nên có mặt với giờ đóng cửa.',
      [
        question('What must you bring?', ['Photo ID', 'A notebook', 'A laptop'], 0),
        question('When should you arrive?', ['9:20', '9:30', '10:00'], 1),
        question('When do the doors close?', ['9:30', '10:00', '9:50'], 2),
      ],
      {
        paragraphs: [
          'English exam · Notice for candidates\nThe exam starts at 10:00. Please arrive by 9:30 and bring a photo ID.\nThe doors close at 9:50. Late candidates cannot enter.',
        ],
        source: null,
      },
    ),
  },
};

const replacedFields = new Set([
  'answer',
  'backup',
  'city',
  'confused',
  'correct',
  'detail',
  'double',
  'feature',
  'full',
  'greeting',
  'initial',
  'job',
  'math',
  'name',
  'number',
  'reads',
  'second',
  'short',
  'state',
  'total',
]);

export function inlineQuestions(sessionKey, stepId) {
  return scripts[sessionKey]?.[stepId]?.questions;
}

export function inlinePractice(sessionKey, step) {
  const content = scripts[sessionKey]?.[step.id];
  if (!content) {
    return sessionKey === 'A1.7.s15' && step.id === 'first'
      ? {
          ...step,
          prompt:
            'Nghe một lần và ghi món chính cùng chi tiết đi kèm của khách trước khi nghe lại.',
        }
      : step;
  }
  const { questions, ...material } = content;
  return {
    ...step,
    ...material,
    ...(material.speech ? { source: undefined } : {}),
    fields: [
      ...questions.map(({ label, options }, index) => ({
        id: 'answer' + index,
        label,
        options,
        required: true,
      })),
      ...step.fields.filter((field) => !replacedFields.has(field.id)),
    ],
  };
}
