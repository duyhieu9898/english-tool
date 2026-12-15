# Kế hoạch và trạng thái refactor

Cập nhật ngày **2026-12-15**. [Định hướng sản phẩm](./README.md) · [Nhật ký quyết định](./DECISIONS.md) · [Giáo trình](../CURRICULUM_A1_B2.md)

## Hiện tại

| Hạng mục | Trạng thái và bằng chứng |
| --- | --- |
| Giáo trình A1–B2 | **Đã có bản đồ.** 32 chương, kết quả đầu ra cho bốn kỹ năng và tiêu chí đánh giá. Biên soạn đầy đủ học liệu và kiểm tra từng chương là việc tiếp theo của tuyến nội dung. [Giáo trình](../CURRICULUM_A1_B2.md) |
| Thư viện nghe A1 | **Đã kiểm tra local.** Bảy bài ngắn bằng giọng tổng hợp và một hội thoại VOA thu âm. Có phụ đề Anh–Việt đồng bộ, tra từ, tua theo câu và chỉnh tốc độ. [Trình phát](../../src/pages/listening/podcast/PodcastPage.tsx) · [Danh mục bài](../../src/pages/listening/podcast/catalog.json) |
| Nền tảng app hiện tại | **Đang dùng trong code.** Có Dashboard, từ vựng, ngữ pháp, đọc, nghe chép chính tả, ôn từ và tiến độ hoàn thành bài. Frontend React, API Express, dữ liệu bài và tiến độ qua MongoDB/Mongoose. [Điều hướng](../../src/App.tsx) · [API](../../backend/server.js) · [Schema nội dung](../../backend/models/ContentModels.js) · [Schema tiến độ](../../backend/models/UserModels.js) |
| Hôm nay · lộ trình thử A1 | **Đã triển khai trên web.** Dashboard giao hai buổi liên tiếp, nghe VOA rồi đọc “My Cozy Home”. Buổi đang dở giữ nguyên qua ngày. Có thể chọn học tiếp trong cùng ngày. API chấm và giữ từng lượt, hồ sơ dùng cookie của trình duyệt. [Thiết kế Hôm nay](./LEARNING_DATA.md#nhịp-học-học-bù-và-học-tiếp) · [API học tập](../../backend/routes/learning.js) |
| Progress và lộ trình toàn khóa | **Đã có điểm lượt đầu và lịch sử theo nhiệm vụ.** Dashboard hiện số buổi hoàn thành tuần này. Progress toàn khóa, lịch tùy chỉnh, xếp lớp theo kỹ năng và mốc đánh giá hằng tháng vẫn thuộc kế hoạch. Mục tiêu số từ còn dùng trong Settings và bản đồ hoạt động từ vựng. [Dashboard](../../src/pages/Dashboard.tsx) · [Dữ liệu Progress](../../src/pages/progress/useProgressData.ts) |
| Viết, nói và luyện thi | **Chờ triển khai.** Giáo trình đã có nhiệm vụ và rubric đề xuất. Luồng viết nháp, thu âm, chấm theo kỹ năng và thi thử sẽ đi vào các giai đoạn bên dưới. |

Thẻ **Hôm nay**, danh sách nghe theo chủ đề và trình phát đã hiển thị loại audio dựa trên danh mục. Bài VOA gắn **Hội thoại thu âm**, bảy bài mẫu gắn **Giọng tổng hợp**. Danh mục hỗ trợ **Người thật đọc** cho các bài kể hoặc đọc thành tiếng sau này. [Quy ước gắn nhãn](../CURRICULUM_A1_B2.md#thư-viện-nghe-theo-sở-thích--a1)

Bản xem trước local từng chạy riêng frontend, làm API bài học không phản hồi và các danh sách hiện 0 bài. Sau khi bật lại backend, MongoDB báo 723 bài. API xác nhận A1 có 60 bài từ vựng, 10 bài ngữ pháp, 40 bài đọc và 40 bài nghe. Danh sách nay báo lỗi cùng nút thử lại nếu lần tải bài thất bại. Để kiểm tra kho bài local cần cả frontend lẫn backend. [Lệnh chạy dev](../../package.json) · [Danh sách bài](../../src/components/common/LessonSelector.tsx)

### Xác minh bản web A1

- Chrome ở `http://localhost:3000/` hiển thị thẻ Hôm nay, hai buổi A1 đúng thứ tự, nhãn hội thoại thu âm và số buổi hoàn thành tuần này. Bài VOA và bài đọc được nộp qua kiểm thử API với MongoDB dành riêng cho test.
- Kiểm thử API bao phủ đổi ngày Việt Nam, tiếp tục cùng buổi sau nhiều ngày vắng, tạo nhiệm vụ đồng thời, mở khóa bài đọc sau VOA, hoàn thành hai buổi trong cùng ngày, giữ điểm lượt đầu và mở kết quả bản thử trước.
- `npm test -- --run` đạt 60 kiểm thử. `npm run build` và lint các phần frontend đã sửa trong lát cắt Hôm nay chạy thành công. Phạm vi kiểm tra là môi trường local.

## Bước tiếp theo

Ưu tiên xây **nền giao bài và lịch sử lượt làm**. [Đề xuất chi tiết và tiêu chí nghiệm thu](./LEARNING_DATA.md#6-phạm-vi-xây-nền-đầu-tiên)

1. Thêm lịch sử trên Progress cho bài nghe và đọc của lộ trình thử. Kiểm tra theo ngày học, phiên bản bài và điều kiện làm.
2. Rà kho bài và nối với mục tiêu của chương mẫu. **A2.2 – Đổi lịch hẹn** vẫn là một ứng viên kiểm thử cả bốn kỹ năng. Hồ sơ cá nhân tiếp tục mặc định A1. [Quyết định về mức khởi điểm](./DECISIONS.md#qđ-02--mức-khởi-điểm-và-chương-kiểm-thử)

Dashboard đã chuyển Daily Goal sang buổi học theo giáo trình. Nhắc trong app dựa vào trạng thái buổi. Telegram là bước sau, dùng chung trạng thái server. Nội dung, thời điểm và tần suất nhắc cần được thống nhất trước khi xây phần gửi. [Điểm nối cho nhắc học](./LEARNING_DATA.md#nhịp-học-học-bù-và-học-tiếp)

## Các giai đoạn và tiêu chí nghiệm thu

| Giai đoạn | Phạm vi | Nghiệm thu qua luồng người học |
| --- | --- | --- |
| 0 · Kiểm kê và chuẩn hóa | Đối chiếu bài hiện có với 32 chương, soạn chương mẫu và bộ tình huống kiểm tra riêng, rà audio và quyền dùng học liệu liên kết. | Chỉ rõ bài nào dùng lại, bài nào cần bổ sung và bằng chứng cần nộp trong chương mẫu. |
| 1 · Lộ trình và Hôm nay | Thêm lịch theo ngày học, trạng thái buổi, liên kết đến bài hiện có và bài nghe theo chủ đề. Lấy ngày học theo múi giờ hồ sơ. `Asia/Ho_Chi_Minh` là mặc định đề xuất cho hồ sơ này. | Mở đúng bài, hoàn thành rồi trở về lộ trình. Tải lại, dời lịch, qua nửa đêm và gửi lại thao tác hoàn thành đều cho kết quả nhất quán. |
| 2 · Đủ bốn kỹ năng | Thêm bài nghe hiểu có câu hỏi, viết nháp và sửa, ghi âm và nghe lại, nhiệm vụ nói theo tình huống. Lưu kết quả theo từng lần làm. | Hoàn thành trọn một chương, mở lại cả bài hiện tại và bài cũ, thấy phản hồi và việc nên luyện lại. |
| 3 · Xếp lớp và đánh giá | Xếp mức riêng bốn kỹ năng, báo cáo theo mốc, lịch thích ứng và điều chỉnh thủ công. | Hồ sơ có mức lệch giữa các kỹ năng nhận đúng độ khó. Hai mốc cùng dạng có thể đối chiếu và dẫn tới một điều chỉnh lịch cụ thể. |
| 4 · Hoàn thiện giáo trình | Biên soạn và rà A1 → A2 → B1 → B2, thêm nhánh chủ đề và công cụ thay học liệu. | Đi trọn từng cấp đến bài cuối cấp. Cả 32 chương mở được và có bài luyện, phản hồi, đánh giá và nội dung củng cố. |
| 5 · Chuẩn bị chứng chỉ | Chọn kỳ thi theo mục đích, gắn đề mẫu, thi thử theo cấu trúc và lịch ôn theo kỹ năng. | Làm được đề thử đầy đủ, xem kết quả từng phần và xác định việc cần luyện trước khi đăng ký thi. |

## Điểm kỹ thuật cần theo dõi

- Dùng `LessonProgress` cho luồng hoàn thành hiện có. Lượt làm mới cần ID riêng, phiên bản nội dung, kỹ năng, kết quả và thời điểm. Dùng ID nhiệm vụ và yêu cầu nộp để tránh ghi trùng khi gửi lại, đồng thời giữ được nhiều lần làm thực sự. Dữ liệu cũ hiển thị phần đã học và tình trạng điểm theo dữ liệu có sẵn.
- Giữ ID ổn định giữa chương, bài, buổi học và lượt làm. Định nghĩa API với [Express](../../backend/server.js) và dùng cùng app qua [handler triển khai](../../api/index.js). Frontend đi qua [API client](../../src/services/api.ts) và React Query.
- Hướng đề xuất cho kho bài hiện có là giữ các mục từ vựng, ngữ pháp, đọc và nghe để học lẻ. Mỗi nhiệm vụ trong chương tham chiếu ID bài, bổ sung vai trò và mục tiêu của bài trong chương. Một bài có thể xuất hiện ở nhiều chương mà vẫn dùng cùng học liệu và tiến độ. Mở rộng dữ liệu khi có yêu cầu cụ thể, chẳng hạn câu hỏi nghe hiểu hoặc phụ đề theo mốc, sau khi đã kiểm tra khả năng dùng lại luồng hiện có.
- Tách điều kiện của bài luyện và bài kiểm tra. Bài luyện có thể cho dùng transcript và giải thích. Bài kiểm tra cần giữ đáp án ở server đến lúc nộp.
- Lưu metadata bản ghi nói cùng lượt làm. Chọn nơi lưu tệp có quyền truy cập, giới hạn dung lượng và thao tác xóa sau khi xác minh môi trường triển khai.
- Khi đổi lõi, kiểm tra luồng cũ lẫn luồng mới. Ưu tiên các ca có khả năng mất tiến độ như gửi lặp, đổi lịch, tải lại giữa bài, dùng dữ liệu cũ và chuyển đổi phiên bản nội dung.

## Câu hỏi mở

- Sau khi rà kho bài, dùng A2.2 làm chương kiểm thử như dự kiến hay chọn một chương A1 để thử trực tiếp với hồ sơ hiện tại?
- Khi nào cần đưa danh mục nghe từ tệp trong repo lên công cụ biên tập hoặc MongoDB? Thư viện thử hiện tải lời thoại theo từng bài.
- Lưu bài nói ở đâu trong môi trường triển khai chính thức? Kỳ thi và điểm đích nào phù hợp khi bắt đầu nhánh chứng chỉ?
