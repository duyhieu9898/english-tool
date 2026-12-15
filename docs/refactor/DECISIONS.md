# Nhật ký quyết định refactor

[Định hướng sản phẩm](./README.md) · [Kế hoạch và trạng thái](./PLAN.md)

## QĐ-01 · Giáo trình là đường học chính

**2026-12-15 · Đã chốt.** Phạm vi đích là A1–B2 với bốn kỹ năng, lấy mô tả năng lực CEFR làm đầu ra và Four Strands làm cơ sở để cân bằng hoạt động. Một chu kỳ 28 ngày dùng để học và đánh giá định kỳ. Đường học đầy đủ bao gồm xếp lớp, học theo chương, luyện lại và bài cuối cấp. [Giáo trình](../CURRICULUM_A1_B2.md)

## QĐ-02 · Mức khởi điểm và chương kiểm thử

**2026-12-15 · Đã chốt mức khởi điểm.** Hồ sơ cá nhân tạm bắt đầu ở A1. A2.2 – Đổi lịch hẹn là ứng viên kiểm thử luồng kỹ thuật vì dễ nối bốn kỹ năng trong một tình huống. Việc chọn chương thử được chốt sau bước kiểm kê bài. Khi có xếp lớp, mức học có thể điều chỉnh riêng theo từng kỹ năng.

## QĐ-03 · Thư viện nghe song ngữ

**2026-12-15 · Đã chốt cho bản đầu.** Giữ bảy chủ đề đã chọn. Mỗi bài nghe có audio và mốc phụ đề Anh–Việt theo câu, kèm tra cứu trong ngữ cảnh. Bản đầu dùng danh mục trong repo và tải lời thoại theo từng bài. Cách này đã phục vụ bảy bài A1 và cho phép thử cách thêm bài trước khi quyết định công cụ biên tập. [Cách thêm bài](../CURRICULUM_A1_B2.md#thư-viện-nghe-theo-sở-thích--a1)

## QĐ-04 · Thay đổi dần qua luồng học thật

**2026-12-15 · Định hướng triển khai.** Đưa một chương qua các bước giao bài, học, lưu kết quả, xem tiến độ và ôn trước khi nhân rộng. Giữ kết quả học đang có và xác minh luồng cũ khi thay từng phần. Quyết định schema hoặc lưu trữ chi tiết sẽ được ghi khi có đủ dữ kiện của lát cắt tương ứng.

## QĐ-05 · Hôm nay theo thứ tự buổi học

**2026-12-15 · Đã triển khai bản thử.** Dashboard mở buổi kế tiếp còn dở theo giáo trình. Ngày học và thứ tự buổi được tính riêng, nên người học có thể tiếp tục sau ngày vắng hoặc học hai buổi trong một ngày. Bản đầu có bài nghe VOA và bài đọc “My Cozy Home”, cố định lịch thứ Hai đến thứ Sáu theo giờ Việt Nam. Bài nộp được chấm và lưu từng lượt trên server. Nháp lượt đầu lưu trong trình duyệt.

## QĐ-06 · Hoàn thiện web trước khi gửi thông báo

**2026-12-15 · Đã chốt phạm vi.** Trạng thái buổi học trên server là dữ liệu dùng chung cho web và phần nhắc học về sau. Telegram, cơ chế gửi và liên kết hồ sơ vẫn thuộc kế hoạch. Chốt nội dung, giờ gửi, tần suất và các trường hợp bỏ qua trước khi tích hợp. [Điểm nối cho nhắc học](./LEARNING_DATA.md#nhịp-học-học-bù-và-học-tiếp)

## QĐ-07 · Biên soạn theo tiến độ học

**2026-12-15 · Ưu tiên A1 và A2.** Chọn chương mẫu ở A1 để người học dùng ngay, thay cho ứng viên A2.2 trong QĐ-02. Giữ bản đồ 32 chương làm định hướng dài hạn. Chỉ soạn chi tiết B1 khi người học hoàn thành A2 và B2 khi hoàn thành B1. Kết quả cuối mỗi cấp giúp điều chỉnh giáo án cấp sau. [Phạm vi biên soạn](./PLAN.md#phạm-vi-biên-soạn)

## QĐ-08 · Nghiên cứu trước khi thiết kế giáo án mẫu

**2026-12-15 · Đã chốt.** Phiên kế tiếp rà bằng chứng về phương pháp học và cách các ứng dụng triển khai chúng. Dùng kết quả để thiết kế A1.1, sau đó tìm học liệu còn thiếu và refactor web theo nhu cầu của giáo án. Thứ tự này giúp xác định tiêu chí chọn bài và đo hiệu quả trước khi mở rộng kho. [Phạm vi và đầu ra phiên nghiên cứu](./PLAN.md#bước-tiếp-theo)
