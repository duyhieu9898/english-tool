# Refactor LingoMe

LingoMe hướng tới một **khóa tự học tiếng Anh hoàn chỉnh, điều chỉnh được theo năng lực và sở thích của người học**. App cần trả lời được hôm nay học gì, người học đã tiến bộ ở kỹ năng nào và bước tiếp theo là gì. Mục tiêu sử dụng là đọc tài liệu độc lập, nghe hiểu, viết để xử lý việc thực tế, nói để trao đổi, rồi luyện thi khi có mục tiêu chứng chỉ cụ thể.

## Tiếp tục ở phiên sau

Khi cân nhắc điều chỉnh app cho người học, đọc [nhật ký trải nghiệm cá nhân](../personal/README.md) để hiểu cảm nhận gần đây và những thay đổi theo thời gian.

Đọc [việc ưu tiên cho phiên tới](./PLAN.md#bước-tiếp-theo) và [bảng 10 phương pháp](./PLAN.md#roadmap-phương-pháp-học), rồi đối chiếu với [quyết định mới nhất](./DECISIONS.md). Bản web tại commit `eaec8b4` thử hai buổi nghe và đọc. Ưu tiên A1–A2. Phiên tới nghiên cứu phương pháp học và khảo sát các ứng dụng bên ngoài. Sau khi tổng hợp kết quả mới thiết kế giáo án mẫu A1.1. Bản đồ B1–B2 giữ định hướng dài hạn.

## Định hướng đã chốt

- **Giáo trình A1–B2 là đường học chính.** Đầu ra từng chương mô tả việc người học làm được. Đọc hiểu được ưu tiên, cả bốn kỹ năng được luyện từ đầu. A1 là mức làm việc hiện tại của thư viện nghe và là mặc định cho hồ sơ cá nhân ở giai đoạn này.
- **Có nhịp học và bằng chứng tiến bộ.** Hôm nay giao việc cụ thể. Mốc hằng tháng và cuối cấp đối chiếu bài trên dữ kiện mới. Đọc, nghe, viết và nói có kết quả riêng để mỗi kỹ năng tiến ở tốc độ phù hợp.
- **Giữ tài liệu đúng sở thích trong lịch.** Thư viện nghe luân phiên truyện hư cấu, chuyện có thật, điều lạ đời thường, tâm lý, lịch sử, công nghệ, khoa học và vũ trụ. Người học có thể chọn bài, tốc độ và bật từng dòng phụ đề Anh–Việt. Tra từ và quay lại câu phải thuận tiện ở trình độ A1.
- **Người học tự điều chỉnh được.** Lịch, thời lượng, mức từng kỹ năng, trọng tâm và học liệu có thể đổi. Ưu tiên bài và dữ liệu hiện có khi chúng đáp ứng mục tiêu. Mỗi lần chuyển đổi cần kiểm tra luồng học và dữ liệu đang dùng.
- **Phần học cốt lõi tự vận hành.** Bài học, ôn tập và tự đối chiếu có thể dùng bằng nội dung có sẵn. Công cụ nhận xét nâng cao và nhánh luyện thi được thêm theo nhu cầu.

## Nơi cập nhật từng việc

| Tài liệu | Nội dung được duy trì |
| --- | --- |
| [Kế hoạch và trạng thái](./PLAN.md) | Việc đang làm, bước tiếp theo, thứ tự triển khai và bằng chứng nghiệm thu. |
| [Giao bài và dữ liệu học tập](./LEARNING_DATA.md) | Đề xuất về nhiệm vụ, lịch sử lượt làm, đánh giá năng lực và thời điểm tích hợp AI. |
| [Nhật ký quyết định](./DECISIONS.md) | Quyết định ảnh hưởng nhiều giai đoạn, lý do và mục nào đã được thay thế. |
| [Giáo trình A1–B2](../CURRICULUM_A1_B2.md) | Bản đồ 32 chương, nhịp học, tiêu chí đánh giá và cách thêm học liệu nghe. |

## Cách duy trì qua các vòng chỉnh sửa

- Khi thống nhất đổi hướng, ghi quyết định và lý do trong nhật ký, rồi sửa trực tiếp mục liên quan trong kế hoạch hoặc giáo trình. Giữ liên kết về quyết định cũ nếu có thay đổi. Các chỉnh sửa nhỏ có thể cập nhật thẳng vào tài liệu đang dùng.
- Sau mỗi lát cắt triển khai, cập nhật trạng thái, bằng chứng đã kiểm tra và bước kế tiếp trong kế hoạch. Ghi rõ phần còn chờ kiểm tra, nhất là khi mới thử trên máy local hoặc với dữ liệu giả lập.
- Mỗi hạng mục triển khai cần có luồng người học thực sự, chỗ xác minh và tác động tới dữ liệu đang dùng. Trước khi thêm màn hình hoặc cấu trúc dữ liệu, kiểm tra phần có thể dùng lại và phần mã cũ có thể thu gọn sau khi luồng thay thế chạy ổn.
- Mục còn đang cân nhắc nằm trong phần **Câu hỏi mở**. Khi chốt, chuyển kết luận vào đúng tài liệu và xóa câu hỏi khỏi danh sách đang mở. Dùng lịch sử Git để xem các bản kế hoạch cũ.
