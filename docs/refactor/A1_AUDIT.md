# Kiểm định A1 v1.1 · 14 chương, 169 buổi

[Đã có bản v1.2](./A1_PROGRAM.md). Báo cáo và ba bảng kiểm định bên dưới áp dụng cho [v1.1](./versions/1.1/A1_PROGRAM.md).

**Giữ 14 chương và các tình huống đời sống. Ưu tiên sửa câu hỏi thiếu căn cứ, thứ tự A1.1 và tính độc lập của bài kiểm tra trước khi đưa vào app.** 88 giờ 30 là dự toán. Chưa có số đo từ người học để chốt thời lượng hay kết luận đạt A1.

[Đề xuất từng buổi](./A1_AUDIT_SESSIONS.csv) · [485 mốc từ vựng](./A1_AUDIT_WORDS.csv) · [48 tệp âm thanh](./A1_AUDIT_AUDIO.csv) · [Bản được kiểm định](./versions/1.1/A1_PROGRAM.md)

Báo cáo đánh giá bản hiện hành. Các thay đổi bên dưới là đề xuất cho v1.2. Giữ nguyên giáo án, dữ liệu MongoDB và tiến độ cá nhân trong lượt rà này.

## 1. Phạm vi và kết quả

- Đọc lại 14 bản ghi MongoDB, đối chiếu thứ tự, tên và phút của 169 buổi với bảng Markdown. Đối chiếu loại, mã, tên, phút, phạm vi và nguồn của 285 dòng trong A1_PROGRAM.csv với danh sách hoạt động trong DB. Các trường trên khớp. 103 buổi 30 phút, 64 buổi 25 phút, hai mốc 35 và 45 phút. Tổng 79 giờ 30 trong buổi cộng 9 giờ ôn riêng. Ngoài ra có 21 hoạt động tự chọn, 4 giờ 50.
- Kiểm tra từng buổi có nhiệm vụ và câu tự kiểm, đối chiếu URL hoặc ID học liệu của từng chương với giáo án, kiểm tra ID nội bộ và tệp cục bộ. Mã trong bảng từng buổi là mã tìm được từ liên kết hoặc được nhắc trực tiếp, có thể bao gồm bài tham chiếu. Ô trống thường là luyện mẫu câu hoặc vận dụng. DB hiện chỉ lưu thứ tự, tên và phút ở cấp buổi. Học liệu, phạm vi và vai trò nằm ở cấp chương. Khi đưa vào app cần gắn từng hoạt động với buổi, đoạn sử dụng và điều kiện mở đáp án.
- Dùng lời thoại và văn bản lưu từ đợt khảo sát, kiểm tra trực tiếp một số trang nguồn, đo độ dài một mẫu audio. Chưa nghe thủ công toàn bộ bản thu, chưa xác minh mọi liên kết còn phát được, độ rõ, giọng đọc, mức thích thú hay thời gian người học thực sự cần.
- Mỗi buổi có một đề xuất ưu tiên. **104 giữ**, **32 sửa** câu hỏi, cách hướng dẫn hoặc thứ tự, **17 tách** đoạn hoặc nhiệm vụ, **16 đo thử** trước khi quyết định thời lượng hoặc độ khó. Đây là nhận định biên soạn. Tách đoạn vẫn có thể giữ nguyên buổi. Không có lý do loại cả chương.

## 2. Đối chiếu từng chương

Cột nghe và đọc là số phút riêng theo danh mục, chưa gồm bài kết hợp, tự kiểm và gói mẫu A1.1. Bảng chi tiết liên kết ở đầu báo cáo ghi lý do cho từng buổi cần chỉnh.

| Chương | Buổi | Nghe | Đọc | Ưu tiên điều chỉnh |
|---|---:|---:|---:|---|
| 1 Làm quen | 10 | 90 | 10 | Chuyển luyện số, đánh vần và giọng mới lên trước tự kiểm. Bỏ B2 khỏi buổi 4, giữ cho chương 10. |
| 2 Gia đình | 11 | 125 | 30 | Buổi 9 cho chọn giờ trên đồng hồ. Buổi 11 hỏi đặc điểm chung của cặp song sinh B31, tránh phân biệt họ bằng ngoại hình. |
| 3 Một ngày | 13 | 150 | 50 | Buổi 4 tách thức giấc và ra khỏi giường. Buổi 13 nêu rõ thứ cần tra trong lịch thư viện. |
| 4 Nhà và khu phố | 13 | 140 | 65 | Sửa câu hỏi tên làng buổi 6. Giữ bản đồ và tin thuê nhà cho người lớn. |
| 5 Đồ dùng | 11 | 120 | 20 | Giữ 20 phút kết hợp truyện P4 nếu có hứng thú. Hỏi sở thích từng người ở E11 thay vì suy ra quyết định chung. |
| 6 Sở thích | 12 | 135 | 60 | B30 tách điều ứng viên tự nhận và nhận xét của ban nhạc. Không chấm khả năng hiểu hài ý. |
| 7 Mua sắm | 15 | 170 | 65 | Tách phần thực đơn luyện và kiểm. Ghi lỗi cộng tiền riêng với lỗi đọc giá. |
| 8 Học và làm việc | 12 | 145 | 40 | Tách hai cặp tin B26. Bài nghề đầu tiên chỉ cần nhận diện quá khứ. |
| 9 Đi lại | 12 | 120 | 60 | B13 yêu cầu suy ra giờ đến dự kiến. Sửa phạm vi CSV cho khớp giáo án. Tách từng thông báo N04. |
| 10 Điện thoại | 12 | 175 | 20 | Sửa E10. Ưu tiên thêm tin nhắn ngắn chưa gặp nếu còn thời gian sau luyện nghe. |
| 11 Chuyện đã qua | 12 | 125 | 15 | Còn 60 phút truyện kết hợp. Giữ hai truyện, cho kể ý chính nếu chưa hiểu câu đùa. Cách ly đoạn E23 tự kiểm. |
| 12 Hẹn cuối tuần | 12 | 150 | 50 | Giữ B35. Phân biệt giờ gặp và giờ chiếu. Không dùng lại B28 làm đề mới. |
| 13 Sức khỏe | 12 | 140 | 25 | Sửa câu hỏi về tay đau. Đo lại thời gian cần cho hai hội thoại dưới 30 giây. |
| 14 Nơi mới | 12 | 100 | 70 | Sửa B27, tách bài đọc mới khỏi B8. Tránh để lỗi nghe kéo theo điểm viết và nói. |

### Câu hỏi nên thay trước khi chấm

| Buổi | Vấn đề trong nguồn | Câu hỏi đề xuất |
|---|---|---|
| 4.6 | [Where is your house?](https://www.elllo.org/video/A1BEG/A1-039-SYUZHAN-WHERE-IS-YOUR-HOUSE.html) có tên quốc gia và địa hình, không nói tên làng. | Người kể sống ở nước nào? Xung quanh làng có gì? |
| 5.11 | [ELLLO 11](https://www.elllo.org/class/A1/A1-11-Demonstratives.html) thể hiện hai sở thích khác nhau, chưa mua áo. | Người nữ thích áo màu nào? Người nam có đồng ý không? |
| 10.2 | [ELLLO 10](https://www.elllo.org/class/A1/A1-10-Object-Pronouns.html) hỏi về cuộc gọi trước và hẹn đón, không hẹn gọi lại. | Ai đã gọi ai? Ai sẽ đón ai, lúc mấy giờ? Chuyển nhiệm vụ gọi lại sang B2 buổi 4. |
| 13.4 | [A Sore Hand](https://www.eslfast.com/easydialogs/ec/health20.htm) nhắc thói quen viết, chưa nói rõ không làm được việc nào. | Tay nào đau? Người nói thường dùng tay nào để viết? |
| 14.8 | [Notes at work](https://learnenglish.britishcouncil.org/free-resources/reading/a1/notes-work) có ghi chú chỉ nêu thời gian và địa điểm. | Với mỗi ghi chú, tìm việc cần làm, hạn hoặc địa điểm. Chỉ ghi người khi văn bản cho biết. |

## 3. Trình tự, ôn tập và từ vựng

**A1.1 cần xếp lại trước tiên.** Buổi 5 từng là cuối gói mẫu, nay nằm giữa chương 10 buổi. Buổi 4 đã nghe số điện thoại nhưng nhóm số chính ở buổi 9–10. Lượt nghe lại L01.3 cũng đang nằm ngay sau lượt mới. Đề xuất thử thứ tự buổi cũ **1 → 2 → 6 → 7 → 8 → 3 → 9 → 4 → 10 → 5**. Ở buổi mang số cũ 9, dành 15 phút cho số và 15 phút nghe L01.3 lần đầu. Ở buổi mang số cũ 10, dùng T01, L01.2 và nghe lại L01.3, mỗi hoạt động 10 phút. Giữ tổng phút, tách ngày nghe lại. Khi sắp xếp chính thức, gắn ID ổn định để tránh đổi tiến độ theo số thứ tự.

Giữ trục hiện tại đơn → hiện tại tiếp diễn → quá khứ đơn → dự định. Cho nhận diện *a/an* khi giới thiệu nghề ở A1.2, *at* khi nghe giờ, và *was/were, did* qua các mẩu chuyện ở A1.8–10 trước khi luyện chủ động ở A1.11. Không yêu cầu thuộc bảng thì hoặc động từ. Quyết định học IPA A1–A2 chưa thành nhiệm vụ cụ thể trong 14 giáo án. Thử lồng 2 phút nghe đối chiếu âm vào buổi 1.2, 3.4 và 6.5, ưu tiên nghe ra tên, số, ý phủ định. Dùng IPA để tra chỗ nghe nhầm, không chấm giọng.

**932 mục từ trong 60 bộ** khớp từng từ với MongoDB theo ID bộ và vị trí. 45 bộ có thời lượng riêng. Trong 15 bộ còn lại có 174 mục, gồm 18 mục gắn cờ cốt lõi như *phone, email, some, much, money*. Vắng tên bộ trong lịch không đồng nghĩa thiếu ngữ cảnh. Kiểm tra cụm dùng thật trước khi thêm bất kỳ bài mới nào.

**Bản đồ 224 mục ưu tiên đã lệch với v1.1.** Đếm 201 mốc học và 284 mốc ôn có mã trong A1_PRIORITY_MAP.csv. Tách mã ghép, tính B5 và B24 ở gói mẫu là tự kiểm. Nếu mã vừa luyện vừa kiểm thì xếp vào phần luyện và vẫn phải kiểm tra đúng đoạn.

| Vai trò hiện tại của mã bài | Học | Ôn | Tổng |
|---|---:|---:|---:|
| Có trong phần luyện | 125 | 210 | 335 |
| Chỉ tự chọn | 40 | 36 | 76 |
| Ngoài danh mục | 23 | 34 | 57 |
| Chỉ tự kiểm | 13 | 4 | 17 |

150 mốc cần quyết định lại liên quan đến **115/224 mục**. Trong 335 mốc có mã luyện, 325 khớp chương, 10 cần mở lại bài khác chương. Đây là kiểm tra mã, chưa xác nhận từng nghĩa trong đoạn giao. Bảng 205 dòng A1_QUALITY_RECHECK cũ dùng tiêu chí khác, không cộng hai số. Ưu tiên bỏ liên kết luyện tới B5, E11 và B28. Chọn lại ví dụ từ bài đã học hoặc để người học đánh dấu cụm muốn ôn. Không ép truyện, hội thoại hay nghe tự do phải phủ từ.

Mỗi chương có lịch +2 và +7 nhưng 27 nhóm ôn mới là mô tả bằng chữ. 9 giờ ôn tương ứng 54 lượt 10 phút. Một ngày học 30 phút cộng lượt ôn có thể thành 40–50 phút. Cho phép tính lượt ôn trong quỹ thời gian hôm nay và dời phần còn lại. Khi triển khai, lưu mốc phát sinh, cụm đã chọn, ngày đến hạn, lần nhớ không cần gợi ý. Không tính trùng thời gian.

## 4. Độ khó và thời lượng thực hành

[Cambridge English](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours) ước tính khoảng 90–100 giờ học có hướng dẫn từ đầu đến A1. Không thể lấy độ gần của 88 giờ 30 với mốc này làm bằng chứng cho hiệu quả tự học. [Bảng tự đánh giá CEFR của Hội đồng châu Âu](https://book.coe.int/en/attachment?id_attachment=1870#page=35) nhấn mạnh lời nói chậm, rõ về điều quen thuộc và văn bản rất đơn giản. Tra thông tin, ghép người với việc và hiểu chỉ dẫn ngắn phù hợp mục tiêu. Suy ra hàm ý, xử lý nhiều lần thay đổi hoặc giải thích câu đùa nên là phần mở rộng.

- **Nghe riêng 31 giờ 25**, đọc riêng 9 giờ 40, kết hợp 1 giờ 35. Tỷ lệ nghe/đọc riêng khoảng 3,25 lần. Gói mẫu, bài kiểm và phần từ vựng còn có đọc nghe, chưa tách phút. Giữ ưu tiên nghe. Khi bài ngắn hoàn tất sớm, ưu tiên đọc thêm tin, thư hoặc truyện tự chọn ở chương 5, 10 và 13 nếu người học muốn.
- **Đo 48/56 bài nghe thêm** bằng cách giải mã tệp MP3 đầu tiên của trang ELLLO hoặc ESL Fast. Tổng độ dài 1 giờ 32 phút 11 giây cho 11 giờ 20 phút hoạt động. Trung vị 66 giây. 21 tệp dưới một phút được dự trù 4 giờ 25. Đây là thời gian toàn tệp, có bài chỉ giao một phần. 8 bài chưa đo, gồm L11.2 chưa giải mã được bằng công cụ thử. Chưa kết luận liên kết hỏng. Tỉ lệ này không áp cho toàn bộ khóa.
- Ví dụ L10.3 dài 27,5 giây, L13.1 dài 28 giây. Mỗi bài có 15 phút học và 10 phút nghe lại. Nếu hiểu sau hai lượt, đổi sang giọng khác hoặc dừng. Nếu cần gỡ từng câu thì giữ nguyên. Với 21 bài dưới một phút, giả sử chỉ cần 5 phút mỗi bài và giữ mọi phần khác, tổng còn **85 giờ 50**. Nếu đồng thời bỏ cả 28 lượt nghe lại thì còn **81 giờ 10**. Đây là hai phép thử độ nhạy, không phải dự báo.
- Audio trong app P4 khoảng 19 giây ở 162 từ/phút, P2 khoảng 17 giây ở 155 từ/phút, so với V2 khoảng 48 giây ở 111 từ/phút. Đếm từ trên nội dung cue chia cho thời lượng tệp. Giữ P4 và P2 để nghe kèm chữ, chưa dùng làm chuẩn nghe độc lập. Tốc độ không đo được độ rõ, ngắt câu hoặc độ khó từ vựng.
- Bảy bài đọc nội bộ R27, R1, R18, R6, R11, R17 và R3 chủ yếu dùng để lấy dữ kiện. Giữ dưới dạng đoạn ngắn và câu hỏi đã biên tập. Tránh mở lại bài trắc nghiệm cũ thay cho nhiệm vụ trong giáo án. Không cần sinh thêm văn bản bằng AI.

## 5. Hai mốc đánh giá và điều kiện chuyển cấp

**A1.7, 35 phút.** Giữ B36. Chỉ dùng phần B21 chưa xem nếu có thể tách trước. Nếu đã đọc cả trang thì ghi bài quen. Đo nghe bằng món cuối, chi tiết kèm theo và thay đổi trong đơn nếu có. Tách lỗi đọc giá, cộng tiền và diễn đạt. Không tiết lộ đáp án khi chấm viết.

**A1.14, 45 phút.** B1 là mã bài A1 về yêu cầu từ quản lý. Dùng hai lượt nghe như cũ nhưng phân biệt nhận ra hành động và suy ra thứ tự ưu tiên. Phần chỉ phòng B8 quá ngắn để đại diện đọc hiểu cuối cấp và đứng trước đoạn luyện. Đề xuất dùng B8 trọn vẹn khi luyện. Trong 12 phút đọc, thay bằng [A poster for exam candidates của British Council](https://learnenglish.britishcouncil.org/free-resources/reading/a1/poster-exam-candidates), chưa dùng trong v1.1. Chỉ đọc áp phích 1 và 2. Hỏi cần chuẩn bị gì, khi nào nên đến và khi nào cửa đóng. Tình huống là đọc nội quy, không luyện thi chứng chỉ. Giữ lại việc vẽ đường với B8 ở buổi 7.

**Chấm riêng kỹ năng.** Chốt ghi chú nghe trước, sau đó cho dữ kiện đúng khi đánh giá viết và nói để tránh trừ cùng một lỗi ba lần. Có thể thêm một lượt hỏi đáp ngắn trong 8 phút nói. Giữ hai cột “hiểu ngay” và “hiểu sau hỗ trợ”, ghi hứng thú, phút thật và mức tự tin. So xu hướng với giữa chặng, không so trực tiếp điểm thô giữa hai đề. Nếu chỉ một nguồn gây vướng, thử một bài mới cùng mức trước khi quyết định học lại. Không đặt hạn hoặc dùng một điểm tổng để chặn A2.

## 6. Thứ tự triển khai đề xuất

1. Sửa năm câu hỏi trên, sắp lại A1.1 và tách bài kiểm trước khi xuất bản. B26, E23, B21 và B8 phải ghi rõ đoạn đã dùng. Không tự đánh dấu bài là mới chỉ dựa vào URL.
2. Sửa liên kết từ vựng có nguy cơ lộ đề trước. Gắn mã hoạt động, nguồn, phần cần mở và tiêu chí tự kiểm với từng buổi. Giữ giờ ước tính riêng với giờ thật.
3. Học thử A1.1 theo khả năng hiện tại, ghi thời gian, số lượt nghe, điều còn nhầm và muốn nghe tiếp hay không. Khi đến các chương sau, ưu tiên theo dõi 16 buổi đánh dấu “Đo thử”. Không cần học vượt cấp chỉ để kiểm tra thiết kế.
