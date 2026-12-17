// Ordered like the graded questions. Attach only after submission.
const nickname = ['Tên gọi ngắn', 'Syuzan dùng “for short” để giới thiệu tên gọi thân mật Susie.'];
const todd = [
  'Quê của Todd',
  'Todd nói mình đến từ San Francisco. Los Angeles là quê mẹ anh, Glasgow là quê Aimee.',
];
const feedback = {
  'A1.1.s1': {
    form: [
      [
        'Phân biệt họ và tên',
        'Surname là họ. Trên thẻ, Reed nằm ở dòng Surname, còn Nora là First name.',
      ],
      [
        'Đọc địa chỉ email',
        'Đọc đủ phần trước @. Trên thẻ có cả tên và họ nối bằng dấu chấm, nora.reed.',
      ],
      [
        'Đọc nhóm số cuối',
        'Last three digits là ba chữ số cuối. Tách 900123 thành 900 và 123 rồi đọc nhóm bên phải.',
      ],
    ],
    hello: [
      [
        'Nhận ra câu hỏi quê quán',
        'Câu trả lời có “from a small town”. Từ from cho biết người nói đang hỏi về quê quán.',
        7,
        11,
      ],
      [
        'Ghép người với căn hộ',
        'Jonathan nói B4 trước. Anna đáp C2 ngay sau đó. D7 là căn của Pete.',
        13.14,
        19.04,
      ],
    ],
    introduce: [
      ['Điền tên', 'Trong tên theo thứ tự tiếng Anh Mia Carter, Mia là tên riêng đứng trước.'],
      ['Điền họ', 'Carter là họ, đứng sau tên riêng Mia trong mẫu này.'],
      [
        'Giới thiệu đủ họ tên',
        'Theo mẫu bài này, đặt cả Mia Carter sau “My name is”. Các cách giới thiệu khác có thể vẫn đúng trong giao tiếp.',
      ],
    ],
  },
  'A1.1.s2': {
    spell: [
      ['Nghe cách đánh vần', 'Pete đoán A-N-A. Anna sửa lại bằng cách đọc hai chữ N liên tiếp.'],
    ],
    letters: [
      ['Nhận ra chữ đầu', 'Anna bắt đầu bằng A /eɪ/. Chữ E đọc là /iː/.'],
      [
        'Nhận ra chữ lặp liền nhau',
        'Trong A-N-N-A, hai chữ N đứng cạnh nhau. Hai chữ A nằm ở hai đầu.',
      ],
    ],
  },
  'A1.1.s3': {
    anna: [
      [
        'Quê của Anna',
        'Cụm “from a small town” chỉ nơi Anna lớn lên. D.C. là nơi cô vừa chuyển tới.',
        7,
        12,
      ],
      ['Căn hộ của Anna', 'Jonathan nói B4 trước, rồi Anna nói C2. Pete ở D7.', 13.14, 19.04],
      [
        'Quan hệ giữa các nhân vật',
        'Anna gọi Marsha là roommate, tức người ở cùng căn hộ.',
        19.04,
        21.55,
      ],
    ],
  },
  'A1.1.s4': {
    digits: [
      [
        'Nghe số điện thoại',
        'Nghe theo ba nhóm 07700 · 900 · 123. Mỗi lần nghe zero, ghi một số 0, kể cả ở đầu.',
      ],
    ],
    compare: [
      ['Kiểm tra thứ tự số', 'Nhóm cuối đọc one, two, three. Giữ nguyên thứ tự 1 rồi 2 rồi 3.'],
    ],
  },
  'A1.1.s5': {
    read: [
      [
        'Ghép tên với nơi làm việc',
        'North Street Café nằm trên thẻ của Maya Chen. Leo làm ở City Bike Shop.',
      ],
      [
        'Tìm email theo tên',
        'Trên thẻ thứ hai, phần trước @ là leo. Địa chỉ bắt đầu bằng maya thuộc thẻ đầu.',
      ],
      [
        'Ghép số với chủ thẻ',
        'Hai số chỉ khác chữ số cuối. Thẻ Maya kết thúc bằng 214, thẻ Leo bằng 215.',
      ],
    ],
    listen: [
      [
        'Quê của Cara',
        'Cara trả lời câu hỏi quê quán bằng Glasgow. Robert nhắc lại thành phố này khi nói về mẹ.',
      ],
      [
        'Nơi Robert đang sống',
        'Robert nói gia đình sống gần Manchester ở Anh. Glasgow gắn với mẹ anh.',
      ],
      [
        'Nơi Selim lớn lên',
        'Selim quê ở Leeds, nhưng cụm grew up near chỉ nơi lớn lên gần London.',
      ],
    ],
  },
  'A1.1.s6': {
    meeting: [
      [
        'Lời chào đồng nghiệp',
        'Yuna chào người mới vào nhóm bằng “Welcome to the team!”. Emir hỏi về chuyến đi và mời cà phê.',
      ],
    ],
  },
  'A1.1.s7': {
    names: [
      ['Đánh vần tên đầy đủ', 'Nghe kỹ hai chữ ngay sau S là Y rồi U. Susie là tên gọi ngắn.'],
      nickname,
    ],
    double: [['Nghe chữ đôi', 'Trong Reeves, double E nghĩa là viết E hai lần liên tiếp sau R.']],
  },
  'A1.1.s8': {
    again: [nickname],
    confirm: [
      [
        'Nghe lời đính chính',
        'New xuất hiện trong câu hỏi. Người trả lời nói No rồi mô tả nhà rất cũ, very old.',
      ],
    ],
    city: [
      [
        'Phân biệt thành phố và bang',
        'Maggie nói Springfield là thành phố của cô, còn Missouri là bang.',
      ],
    ],
  },
  'A1.1.s9': {
    todd: [
      todd,
      [
        'Nghề của Todd',
        'Sau câu hỏi về nghề, Todd nói mình dạy tiếng Anh. Anh nhắc đến công việc quản lý khi kể về bố mẹ.',
      ],
    ],
  },
  'A1.1.s10': {
    read: [
      [
        'Xác định địa điểm',
        'Sam đáp Yes khi Lena hỏi Pasadena có ở California không. Los Angeles là thành phố gần đó.',
      ],
    ],
    place: [
      [
        'Nghe mô tả thành phố',
        'Dandara nhắc nhiều người, bảo tàng và nhà hàng khi mô tả São Paulo là thành phố lớn.',
      ],
    ],
    again: [todd],
  },
  'A1.4.s1': {
    excerpt: [
      ['Vị trí sofa', 'Đoạn về phòng khách nhắc đến chiếc sofa mềm.'],
      ['Vị trí giường', 'Ở đoạn My bedroom, người kể nhắc chiếc giường và nơi ngủ mỗi tối.'],
      ['Vị trí ghế', 'Chair nằm trong đoạn mô tả phòng ngủ. Hãy theo tên phòng ở đầu đoạn.'],
    ],
    apartment: [
      [
        'Phân biệt kích thước phòng',
        'Miyu nói bedroom rộng. Trong bếp, thứ được mô tả là big chỉ là cửa sổ.',
      ],
    ],
  },
  'A1.5.s4': {
    ending: [
      [
        'Nhận ra chi tiết kết truyện',
        'Khi xem mặt sau ảnh, Mina nhận ra cậu bé chính là bố mình khi còn nhỏ.',
      ],
    ],
    articles: [
      [
        'Dùng a và the',
        'Lần đầu người đọc gặp a red key. Lần sau the chỉ lại chính chiếc chìa khóa đã biết.',
      ],
    ],
  },
  'A1.7.s15': {
    listen: [
      [
        'Nghe món đã chọn',
        'Nhân viên nêu hai lựa chọn. Andi chọn loại double và nhân viên đọc lại đúng loại này.',
      ],
      ['Nghe đồ uống', 'Andi gọi apple juice. Banana đi với cake, là món tráng miệng.'],
      [
        'Phân biệt tiền hàng và tiền thừa',
        'Khách đưa £10 và nhận lại £1.63. Tiền hàng là £10 − £1.63 = £8.37.',
      ],
    ],
    read: [
      [
        'Đọc ký hiệu món chay',
        'Trong ba lựa chọn, chỉ vegetable pizza có ký hiệu (v) và giá £4.80 dưới £5.',
      ],
      [
        'Chọn đồ uống theo ngân sách',
        'Sau pizza còn £1.20. Nước lọc £1 vừa đủ, nước cam £1.40 vượt £0.20.',
      ],
      ['Chọn món thay thế', 'Tomato pasta có (v). Cộng £4.20 và £1 tiền nước được £5.20, dưới £6.'],
    ],
  },
  'A1.14.s12': {
    listen: [
      [
        'Nhận ra việc gấp',
        'Susanne dùng first và urgent khi yêu cầu gửi email cho khách hàng để hẹn lịch.',
      ],
      ['Sắp thứ tự công việc', 'Cần đặt phòng trước để có thông tin gửi thư mời cho cả nhóm.'],
      [
        'Nhận ra việc có thể để sau',
        'Khi nói về báo cáo, Susanne cho Mario hai đến ba tuần và nói không cần vội.',
      ],
    ],
    read: [
      ['Giấy tờ cần mang', 'Sau từ bring là photo ID, giấy tờ tùy thân có ảnh.'],
      ['Giờ có mặt', 'Arrive by 9:30 nghĩa là đến chậm nhất lúc 9 giờ 30. Giờ thi là 10 giờ.'],
      [
        'Giờ đóng cửa',
        'Doors close là lúc đóng cửa, sớm hơn giờ thi 10 phút và muộn hơn giờ có mặt 20 phút.',
      ],
    ],
  },
};

const practiceHints = {
  'A1.1.s2.speak':
    'Thử nói “My name is Anna. A-N-N-A.” Người nghe có thể viết lại đúng tên từ lời đánh vần của bạn không?',
  'A1.1.s3.write':
    'Đối chiếu với “Anna is from a small town. She is in apartment C2.” Dùng from cho quê quán, in cho nơi ở.',
  'A1.1.s3.speak':
    'Tự hỏi “Where are you from?” rồi đáp “I’m from Hanoi.” Thử thay Hanoi bằng một địa danh khác.',
  'A1.1.s3.recall':
    'Che danh sách rồi thử dùng mỗi cụm trong một câu. Cụm cần xem lại là cụm nên ôn trước.',
  'A1.1.s5.write':
    'Ví dụ “Hi, I’m Alex. I’m from Leeds.” Kiểm tra xem người đọc có biết cả tên và quê của bạn không.',
  'A1.1.s5.speak': 'Thử nối lời giới thiệu với “What about you?” để mời người kia tự giới thiệu.',
  'A1.1.s6.words': 'Lần đầu gặp đồng nghiệp, thử “Hi, I’m Sam. Nice to meet you.”',
  'A1.1.s7.words': 'Khi nghe chưa rõ, thử “Can you spell that, please?” rồi nhắc lại từng chữ.',
  'A1.1.s8.words': 'Để xác nhận, thử “Did you say Susie?” và chờ người kia xác nhận hoặc sửa lại.',
  'A1.1.s9.words':
    'Nhấn âm cuối trong thirteen và âm đầu trong thirty. Đọc lại hai số theo thứ tự ngược.',
  'A1.4.s1.rooms':
    'Đối chiếu tên phòng với đồ vật quen thuộc như bed trong bedroom và sofa trong living room.',
  'A1.5.s4.predict': 'Nghe đoạn kết và so với dự đoán. Hãy tìm chi tiết xác nhận người trong ảnh.',
  'A1.7.s15.first': 'Giữ ghi chú đầu tiên để so với món, đồ uống và số tiền khi nghe lại.',
  'A1.7.s15.write':
    'Ví dụ “Please get me a vegetable pizza and water. I have £6.” Tin cần nêu món, đồ uống và số tiền tối đa.',
  'A1.7.s15.speak': 'Nếu hết pizza, thử “Can I have tomato pasta instead? How much is it?”',
  'A1.14.s12.first':
    'Đối chiếu ghi chú với ba dấu hiệu khi nghe lại là first, after that và no hurry.',
  'A1.14.s12.write':
    'Ví dụ “I’ll email the customer today, then book a room before I invite the team.” Kiểm tra việc gấp và thứ tự hai việc sau.',
  'A1.14.s12.speak':
    'Thử “I’ll email the customer today. What time is the meeting?” Người nghe cần hiểu cả việc bạn nhận và điều cần xác nhận.',
};

export function withFeedback(key, result) {
  if (result.source === 'self') {
    const guidance = practiceHints[key + '.' + result.stepId];
    return guidance ? { ...result, guidance } : result;
  }
  const notes = feedback[key]?.[result.stepId];
  if (!notes || result.source !== 'app' || !result.details) return result;
  const details = result.details.map((detail, index) => {
    const note = notes[index];
    if (!note) return detail;
    const [skill, reason, start, end] = note;
    return { ...detail, skill, reason, ...(end && { replay: [start, end] }) };
  });
  return { ...result, details };
}
