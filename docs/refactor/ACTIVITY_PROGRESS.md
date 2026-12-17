# Mốc 8.2 · Lưu tiến độ từng hoạt động

17/12/2026 · [Quy tắc](./ACTIVITY_COMPLETION.md) · [Roadmap](./FRONTEND_ROADMAP.md)

## Diễn biến một buổi

- Mở xem trước không ghi tiến độ. Bắt đầu theo đúng thứ tự của phiên bản A1 1.2. Dashboard và Lộ trình dùng chung thông tin từ GET /learning/curriculum. Mỗi buổi có unitCount và completedUnitIds. Buổi tự học đang mở có currentUnit.
- 155 buổi có 408 phần tự học. PUT /learning/curriculum/sessions/:key/unit nhận unitId, confirmed và answer khi cần. Phần đầu của buổi tự kiểm cuối chương yêu cầu ghi câu trả lời trước khi xác nhận. Phần cuối và trạng thái hoàn thành buổi lưu cùng một lần ghi. Không thể dùng lệnh complete cũ để bỏ qua các phần. Những buổi cũ đã xác nhận giữ nguyên lịch sử, không sinh lượt nộp giả.
- 14 buổi mẫu dùng 46 hoạt động trong 60 bước, gồm 14 bước finish tính chung với phần cuối. Giữ nguyên nháp, chấm điểm, luyện lại và API work. Phút tự ghi là tùy chọn. Các lần thử lại không tăng số hoạt động hoàn thành.
- Điều kiện ghi theo hồ sơ cookie, phiên bản và vị trí trong mảng submissions của curriculumProgress. Gửi lại cùng kết quả được chấp nhận, nội dung xung đột trả 409. Lịch sử trong Tiến độ gồm thời điểm, tên phần và câu trả lời tự kiểm. Bản nháp nằm trên trình duyệt, cần gửi thành công để chuyển phần.
- 27 mốc tạo 54 lượt ôn vào +2 và +7 theo ngày Việt Nam. A1.1 dùng bốn cụm đã chọn. [Các mốc khác](../../backend/services/reviewPrompts.js) có nhiệm vụ theo giáo án và tự xác nhận. Khóa lượt ôn theo buổi gốc và độ trễ. Từ đến hạn tiếp tục dùng lịch ôn từ hiện có. Bộ cụm cá nhân giữ vị trí trên thiết bị nếu danh sách không đổi.

## Học tự do và thời gian

- GET và PUT /learning/positions/:key lưu đoạn đọc hoặc giây phát theo từng bài, tách khỏi bài có hướng dẫn. learningPositions dùng cặp hồ sơ và mã nội dung. So dấu thời gian để tránh lần gửi chậm ghi đè vị trí mới. Khi cần dùng bản cục bộ. Cùng hồ sơ nghĩa là cùng cookie trình duyệt, chưa phải tài khoản đồng bộ đa thiết bị.
- [Bộ ghi thời gian](../../src/hooks/activityClock.ts) lấy mẫu theo giây khi đang học trong tab có focus. Ngừng sau 90 giây không tương tác, ngoại trừ nội dung đang phát được trình phát báo về. GET và PUT /learning/activity-time đọc tổng 7 ngày và ghi theo lô. learningMinutes dùng một bản ghi mỗi hồ sơ và phút UTC, mỗi giây chỉ có một hoạt động. Khi trùng, mẫu đã lưu trước được giữ. Trang Tiến độ hiển thị theo ngày Việt Nam và tách phút tự ghi khỏi số đo. Lịch sử nghe đọc cũ trên thiết bị vẫn được giữ.
- Thời gian là ước tính. Tab nền bị trình duyệt hạn chế, iframe và trang ngoài có thể thiếu thời gian. Chưa phân biệt được quảng cáo hoặc sự chú ý khi nghe. Mẫu chưa gửi được thử lại trong phiên, không bảo đảm phục hồi nếu đóng tab khi mất mạng. Không dùng các mẫu này để đánh dấu hoàn thành, đổi định mức hoặc tạo streak.

## Kiểm định

Kiểm thử API trên MongoDB tạm gồm cách ly hồ sơ, gửi đồng thời, lưu lần đầu, khôi phục, bài tự kiểm, lượt ôn đến hạn, ghi đè vị trí cũ và chống trùng giây. Chạy riêng dữ liệu 14 chương qua MongoDB tạm, đánh dấu sẵn 14 buổi có hướng dẫn để quét 408 phần tự học và kiểm đủ 54 lịch ôn. Chrome trên localhost:3000 kiểm tra Dashboard, xem trước A1.2, Ôn tập và Tiến độ. Không nộp bài vào hồ sơ cá nhân. Chưa thử điện thoại thật hoặc kiểm chứng thời lượng bằng một ngày học thật.
