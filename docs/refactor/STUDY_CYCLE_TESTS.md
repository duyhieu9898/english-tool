# Mốc 8.6 · Kiểm thử kế hoạch ngày

Ngày 17/12/2026. Toàn bộ 112 kiểm thử trong 24 tệp đạt. Build và ESLint trên các tệp đã sửa đạt.

## Phạm vi đã kiểm tra

- [Vòng học qua HTTP](../../backend/__tests__/routes/studyCycle.test.js) dùng Supertest, MongoDB tạm và đồng hồ mô phỏng theo giờ Việt Nam. Bộ kiểm thử dùng cùng [bộ đọc giáo án](../../backend/scripts/publishedChapters.mjs) với lệnh đồng bộ. Chạy mốc 60 phút qua 169 buổi, 14 buổi hướng dẫn với 60 bước và 155 buổi tự học. Kiểm đủ 454 hoạt động và 54 lượt ôn, không trùng mã, không vượt chương trong kế hoạch, đối chiếu danh sách đã giao với lịch sau từng ngày. Hết nội dung thì không giao kế hoạch rỗng.
- Hai yêu cầu sửa cùng phiên bản chỉ một yêu cầu được ghi. Gửi lại mã cũ sau nhiều lần sửa không đổi phiên bản mới. Thử giảm xuống đủ bài đã xong, tăng lại, giảm tiếp, làm thêm và học lại. Giữ nguyên số bài bắt buộc và ngày đã chốt. Kiểm chuỗi hai ngày, bỏ một ngày rồi kiểm lại chuỗi hiện tại và kỷ lục.
- Tách giờ nộp 00:59:59 và 01:00:00, có và không giao lại hoạt động. Gửi muộn dữ liệu thời gian của ngày trước kèm nhạc ngày sau, gửi trùng và kiểm mỗi giây chỉ ghi một lần. Không cộng một kết quả cho hai ngày.
- Thiếu đoạn đọc A1.4.s1 thì không cho xác nhận tắt hoặc chốt ngày. Nội dung đọc dùng mẫu riêng trong DB tạm. Chưa kiểm tra khả năng truy cập từng dịch vụ bên ngoài.
- [Đồng hồ](../../src/hooks/activityClock.test.ts) khôi phục 245 giây chờ, gửi đồng thời hai lần và mô phỏng lỗi ở lô thứ hai. Đã sửa lỗi chỉ gửi lô đầu khi mở lịch. Mỗi lô tối đa 120 giây, giữ lại phần chưa xác nhận để thử tiếp.
- [Lịch React](../../src/components/common/HeatmapCalendar.test.tsx) kiểm cả sáu mức màu, ngày 29/2, bảy ngày gần nhất, 60 phút chưa hoàn thành và 0 phút đã xong. Trên Chrome đang dùng, chọn thử 45 phút rồi đóng hộp thoại, không ghi kế hoạch thật.

## Chạy lại

Từ thư mục gốc chạy `npm test -- --run` và `npm run build`. Để kiểm riêng luồng ngày, chạy `npx vitest run backend/__tests__/routes/studyCycle.test.js src/hooks/activityClock.test.ts src/components/common/HeatmapCalendar.test.tsx`. Lệnh `npm run sync:chapters -- --simulate` chỉ mô phỏng phân bổ, không ghi dữ liệu.

## Giới hạn

Hai tab được mô phỏng bằng yêu cầu HTTP cùng hồ sơ. Mất mạng dùng lỗi gửi giả lập, qua ngày dùng đồng hồ kiểm thử. Chưa chạy trình duyệt thật xuyên đêm, ngắt mạng trên điện thoại hoặc thử hai tab thật cùng sửa. Hàng đợi thời gian dùng sessionStorage, có thể mất khi đóng tab lúc ngoại tuyến. Chưa có cơ chế tự thay học liệu tương đương khi nguồn hỏng.
