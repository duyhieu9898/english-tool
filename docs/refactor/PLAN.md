# Kế hoạch và trạng thái refactor

[Nghe và đọc theo sở thích](./FREE_LISTENING_READING.md) mở tự do từ đầu, không giới hạn giờ và không phụ thuộc vào chương hay từ vựng. Thời lượng dưới đây chỉ tính giáo trình.

Cập nhật ngày **2026-12-17**. [Định hướng sản phẩm](./README.md) · [Nhật ký quyết định](./DECISIONS.md) · [Giáo trình](../CURRICULUM_A1_B2.md)

## Hiện tại

**Mốc 9.4** · [Tiến độ và lịch sử](./FRONTEND_ROADMAP.md) đã triển khai. Có thể xem lại từng buổi theo chương và mở hai bài học thử ở Tiến độ.

**Mốc 9.5 mở lại** · [Đợt chỉnh UI v1](./UI_UX_REFACTOR_PLAN.md) đã qua lượt rà đại diện trên Chrome. [English-first](./ENGLISH_FIRST_PLAN.md) và [hệ component](./COMPONENT_SYSTEM_PLAN.md) là tài liệu duy trì. Hai pilot Select và Dialog đã tích hợp.

**Chờ rà sâu · Mốc 10** · Đã kiểm chứng luồng trả lời sai và sửa đúng ở 28 bước app chấm trong 14 buổi mẫu. Vòng tiếp theo học trọn từng buổi để kiểm tra học liệu, chất lượng phản hồi và tổng kết trước khi chọn phạm vi đợt đầu ở A1.2. [Kế hoạch rà sâu](./A1_GUIDED_FEEDBACK_REVIEW_PLAN.md) · [Mở rộng 155 buổi A1 theo đợt](./FRONTEND_ROADMAP.md#mốc-10--mở-rộng-học-có-hướng-dẫn-cho-155-buổi-a1).

**Mốc 9.3** · [Khung học, Ôn tập và Tra từ](./FRONTEND_ROADMAP.md) đã triển khai.

**Mốc 9.2** · [Thư viện hợp nhất](./FRONTEND_ROADMAP.md) tiếp nhận bốn danh sách kỹ năng, lọc theo cấp độ, mở lại link cũ và trả về nơi chọn bài.

**Mốc 9.1** · [Roadmap điều hướng](./FRONTEND_ROADMAP.md) theo [thiết kế router v2](./ROUTER_MENU_V2.md). Dashboard dẫn tới hoạt động hoặc lượt ôn cụ thể.

**Mốc 8.6** · [Kiểm thử tích hợp](./STUDY_CYCLE_TESTS.md) cho giao bài, đổi thời lượng, chuỗi và lịch học. Đã kiểm tra toàn bộ A1 qua API với MongoDB tạm và sửa đồng bộ nhiều lô sau khi mất mạng.

**Mốc 8.2** · [Lưu tiến độ](./ACTIVITY_PROGRESS.md) cho 454 hoạt động, lịch ôn, vị trí tự do và thống kê thời gian.

**Mốc 8.1a** · [Điều kiện hoàn thành và ngoại lệ](./ACTIVITY_COMPLETION.md) đã chuẩn hóa.

**Mốc 8.1** · [Thời lượng hoạt động](./ACTIVITY_TIMES.md) cho 169 buổi và thư viện. [Các bước 8.3–8.6](./FRONTEND_ROADMAP.md) đã triển khai phần kế hoạch ngày. Tốc độ học cá nhân không thay đổi thời lượng giao bài.

**Mốc 7** đã tối ưu 14 buổi, với 24/30 bước có liên kết nay tích hợp học liệu trong app. [Chi tiết và giới hạn](./FRONTEND_ROADMAP.md). Cần phản hồi học thực tế trước khi mở rộng 155 buổi còn lại.

| Hạng mục | Trạng thái và bằng chứng |
| --- | --- |
| Nghiên cứu A1 | **Đã tổng hợp ngày 2026-12-16.** [9 phương pháp và 9 sản phẩm](./RESEARCH_A1.md), ví dụ dùng VOA cho bốn kỹ năng, lịch ôn, tiêu chí và dữ liệu cần lưu. Đã rà tài liệu công khai. Chưa thử trực tiếp các ứng dụng hoặc xác minh tỷ lệ 60/40 với người học. |
| Giáo trình A1–B2 | **Đã có bản đồ.** [Tham khảo 500–600 giờ tích lũy đến B2](../CURRICULUM_A1_B2.md#thời-lượng-và-cách-đánh-giá-giáo-trình), khung hiện có 95 giờ lõi dự kiến. Đã có giáo án mẫu 2,5 giờ. 38 chương, kết quả đầu ra cho bốn kỹ năng và tiêu chí đánh giá. Ưu tiên A1 và A2. B1 và B2 giữ ở mức bản đồ cho đến khi hoàn thành cấp liền trước. [Giáo trình](../CURRICULUM_A1_B2.md) |
| Thư viện nghe A1 | **Đã kiểm tra local.** Bảy bài ngắn bằng giọng tổng hợp và một hội thoại VOA thu âm. Có phụ đề Anh–Việt đồng bộ, tra từ, tua theo câu và chỉnh tốc độ. [Trình phát](../../src/pages/listening/podcast/PodcastPage.tsx) · [Danh mục bài](../../src/pages/listening/podcast/catalog.json) |
| Nền tảng app hiện tại | **Đang dùng trong code.** Có Dashboard, từ vựng, ngữ pháp, đọc, nghe chép chính tả, ôn từ và tiến độ hoàn thành bài. Frontend React, API Express, dữ liệu bài và tiến độ qua MongoDB/Mongoose. [Điều hướng](../../src/App.tsx) · [API](../../backend/server.js) · [Schema nội dung](../../backend/models/ContentModels.js) · [Schema tiến độ](../../backend/models/UserModels.js) |
| Hôm nay · Lộ trình A1 | **Đã nối MongoDB.** [Hôm nay](../../src/pages/learning/TodayPlanCard.tsx) và [Lộ trình](../../src/pages/learning/CurriculumPage.tsx) dùng chung 14 chương, 169 buổi. A1.1 và bốn buổi mẫu mốc 6 lưu từng bước. Các buổi còn lại tự xác nhận từng hoạt động. Lịch sử thử ở mục riêng. |
| Progress và lộ trình toàn khóa | **Đã có điểm lượt đầu và lịch sử theo nhiệm vụ.** Lộ trình hiển thị số buổi tự xác nhận theo chương. Progress toàn khóa, lịch tùy chỉnh, xếp lớp theo kỹ năng và mốc đánh giá hằng tháng vẫn thuộc kế hoạch. Cài đặt chỉ chọn thời lượng. Lịch từ vựng dùng thang màu riêng. [Dashboard](../../src/pages/Dashboard.tsx) · [Dữ liệu Progress](../../src/pages/progress/useProgressData.ts) |
| Viết, nói và luyện thi | **Chờ triển khai.** Giáo trình đã có nhiệm vụ và rubric đề xuất. Luồng viết nháp, thu âm, chấm theo kỹ năng và thi thử sẽ đi vào các giai đoạn bên dưới. |

Danh sách nghe theo chủ đề và trình phát đã hiển thị loại audio dựa trên danh mục. Bài VOA gắn **Hội thoại thu âm**, bảy bài mẫu gắn **Giọng tổng hợp**. Danh mục hỗ trợ **Người thật đọc** cho các bài kể hoặc đọc thành tiếng sau này. [Quy ước gắn nhãn](../CURRICULUM_A1_B2.md#thư-viện-nghe-theo-sở-thích--a1)

Bản xem trước local từng chạy riêng frontend, làm API bài học không phản hồi và các danh sách hiện 0 bài. Sau khi bật lại backend, MongoDB báo 723 bài. API xác nhận A1 có 60 bài từ vựng, 10 bài ngữ pháp, 40 bài đọc và 40 bài nghe. Danh sách nay báo lỗi cùng nút thử lại nếu lần tải bài thất bại. Để kiểm tra kho bài local cần cả frontend lẫn backend. [Lệnh chạy dev](../../package.json) · [Danh sách bài](../../src/components/common/LessonSelector.tsx)

### Xác minh bản thử hai buổi trước mốc 3

- Chrome ở `http://localhost:3000/` hiển thị thẻ Hôm nay, hai buổi A1 đúng thứ tự, nhãn hội thoại thu âm và số buổi hoàn thành tuần này. Bài VOA và bài đọc được nộp qua kiểm thử API với MongoDB dành riêng cho test.
- Kiểm thử API bao phủ đổi ngày Việt Nam, tiếp tục cùng buổi sau nhiều ngày vắng, tạo nhiệm vụ đồng thời, mở khóa bài đọc sau VOA, hoàn thành hai buổi trong cùng ngày, giữ điểm lượt đầu và mở kết quả bản thử trước.
- `npm test -- --run` đạt 60 kiểm thử. `npm run build` và lint các phần frontend đã sửa trong lát cắt Hôm nay chạy thành công. Phạm vi kiểm tra là môi trường local.

## Phạm vi biên soạn

1. **A1** — Hoàn thiện một chương mẫu đủ bốn kỹ năng, học thử và điều chỉnh trước khi mở rộng các chương còn lại. Ưu tiên đọc hiểu và bổ sung chuỗi nghe theo sở thích.
2. **A2** — Rà học liệu sẵn có để chuẩn bị chuyển cấp. Dùng kết quả cuối A1 để chọn độ khó, lượng ôn và thời lượng nghe cho giáo án A2.
3. **B1 và B2** — Bắt đầu soạn chi tiết B1 sau khi hoàn thành A2, rồi soạn B2 sau khi hoàn thành B1. Mỗi lần chuyển cấp, xem bài cuối cấp trên tình huống mới và kết quả từng kỹ năng để xác định nội dung cần củng cố.

## Bước tiếp theo

Đã hoàn thành [audit UI/UX](./UI_UX_AUDIT.md) trên desktop và màn hình giả lập, [kiến trúc](./UI_UX_ARCHITECTURE.md), [wireframe](./LINGOME_WIREFRAMES.pdf) và [UI v1](./ui-v1/LingoMe-UI.pdf). Đã triển khai mốc 1–4 gồm hệ thống thiết kế, layout chung, Dashboard, Lộ trình và 10 buổi học có hướng dẫn A1.1.

**Đã triển khai mốc 5**. Thư viện, Ôn tập và Tiến độ dùng UI v1. Mục tiêu thời lượng mặc định 30 phút, có thể đổi theo ngày. Lịch sử chi tiết và ôn theo chương hiện áp dụng cho A1.1.

**Mốc 6 của [roadmap frontend](./FRONTEND_ROADMAP.md)** đã triển khai A1.4 buổi 1, A1.5 buổi 4, A1.7 buổi 15 và A1.14 buổi 12. Đã thử Chrome giả lập, còn kiểm tra trên điện thoại thật. Các mốc ôn +2/+7 tự động vẫn giới hạn ở A1.1.

Đã chia buổi cho [A1.1 · Làm quen](./A1_1_LESSON_PLAN.md), [A1.2 · Gia đình và người quen](./A1_2_LESSON_PLAN.md), [A1.3 · Một ngày của tôi](./A1_3_LESSON_PLAN.md), [A1.4 · Nhà và khu phố](./A1_4_LESSON_PLAN.md), [A1.5 · Đồ dùng và quần áo](./A1_5_LESSON_PLAN.md), [A1.6 · Sở thích và khả năng](./A1_6_LESSON_PLAN.md), [A1.7 · Mua sắm và ăn uống](./A1_7_LESSON_PLAN.md), [A1.8 · Học và làm việc](./A1_8_LESSON_PLAN.md), [A1.9 · Đi lại](./A1_9_LESSON_PLAN.md), [A1.10 · Điện thoại và lời nhắn](./A1_10_LESSON_PLAN.md), [A1.11 · Chuyện đã qua](./A1_11_LESSON_PLAN.md), [A1.12 · Hẹn cuối tuần](./A1_12_LESSON_PLAN.md), [A1.13 · Cơ thể và sức khỏe](./A1_13_LESSON_PLAN.md) và [A1.14 · Đến một nơi mới](./A1_14_LESSON_PLAN.md). Tổng cộng 169 buổi, gồm hai mốc tự kiểm giữa và cuối cấp.

Sau mỗi giáo án mới, [đồng bộ metadata chương vào MongoDB](./LEARNING_DATA.md#chương-a1-trong-mongodb) và kiểm tra kết quả đọc lại.


[Danh mục đầy đủ 14 chương](./A1_PROGRAM.csv) dự kiến 87 giờ 30 phút chính và 4 giờ 50 phút tự chọn. Dùng số phút của bản hiện hành thay cho các bảng thành phần cũ.

## Roadmap phương pháp học

Màu phản ánh mức hỗ trợ trong app. Hiệu quả cá nhân sẽ được đánh giá qua [thử nghiệm 28 ngày](../CURRICULUM_A1_B2.md#thử-nghiệm-cá-nhân-trong-28-ngày-đầu). Xanh nghĩa là đã có nền tảng dùng được, vàng là đã có một phần, đỏ là đang ở mức thiết kế.

| Phương pháp | Hiện trạng | Mốc tiếp theo và cách kiểm tra |
| --- | --- | --- |
| Giáo trình CEFR | 🟢 Có bản đồ 38 chương | 1 · Mỗi đầu ra A1.1 có hoạt động luyện và cách kiểm tra trong tình huống mới. |
| Nội dung theo sở thích | 🟢 Có 7 chủ đề | 2 · Nghe liên tục một chuỗi bài ngắn, đóng rồi mở lại đúng vị trí. |
| Học linh hoạt | 🟢 Hai buổi giữ tiến độ qua ngày | 2 · Từ Progress mở lại từng lượt theo ngày, bài và phiên bản, phân biệt lượt đầu và làm lại. |
| Tự nhớ lại | 🟡 Chủ yếu trắc nghiệm | 2 · Tự viết hoặc nói lời giới thiệu trước khi xem mẫu và lưu được câu trả lời. |
| Nội dung vừa sức | 🟡 Có phụ đề và tra cứu | 2 · Ghi nhận mức hiểu lần đầu và trợ giúp đã dùng, cho chọn đoạn dễ hơn nếu mất mạch. |
| Ôn cách quãng | 🟡 Đã có ở từ vựng | 3 · Giao lại cụm từ đã học trong câu mới sau 2 và 7 ngày, kể cả khi người học bỏ lỡ lịch ôn. |
| Ghi nhớ dài hạn | 🔴 Chưa đo | 3 · Đối chiếu số cụm tự dùng đúng sau 7 và 28 ngày với lần đầu, kèm số cụm đã thử. |
| Hiệu quả theo thời gian | 🔴 Chưa đo | 3 · Chuẩn bị hai đề tương đương trước ngày đầu. Sau 28 ngày so kết quả bài mới với phút học tập trung, ghi riêng phút nghe nền. |
| Luyện điểm yếu | 🔴 Chưa triển khai | 4 · Tìm lỗi lặp ở nhiều bài, giao bài luyện đúng lỗi và kiểm tra lại bằng câu mới. |
| Điều chỉnh theo năng lực | 🔴 Chưa triển khai | 4 · Đề xuất một thay đổi theo kỹ năng, chỉ rõ lượt làm dùng làm căn cứ và cho người học điều chỉnh. |

**Thứ tự triển khai** bắt đầu bằng nghiên cứu phương pháp và ứng dụng, sau đó đến giáo án mẫu (1), học trọn chương trên web và lưu bằng chứng (2), thử nghiệm 28 ngày (3), đến điều chỉnh giáo án theo dữ liệu (4). Các mốc này áp dụng cho chương mẫu A1. Các giai đoạn bên dưới bao quát toàn sản phẩm.

Dashboard đã chuyển Daily Goal sang buổi học theo giáo trình. Nhắc trong app dựa vào trạng thái buổi. Telegram là bước sau, dùng chung trạng thái server. Nội dung, thời điểm và tần suất nhắc cần được thống nhất trước khi xây phần gửi. [Điểm nối cho nhắc học](./LEARNING_DATA.md#nhịp-học-học-bù-và-học-tiếp)

## Các giai đoạn và tiêu chí nghiệm thu

| Giai đoạn | Phạm vi | Nghiệm thu qua luồng người học |
| --- | --- | --- |
| 0 · Kiểm kê và chuẩn hóa | Đối chiếu bài hiện có với chương mẫu A1, chọn học liệu cho chương mẫu và dành riêng bài chưa học để kiểm tra, rà audio và quyền dùng học liệu liên kết. | Chỉ rõ bài nào dùng lại, bài nào cần bổ sung và bằng chứng cần nộp trong chương mẫu. |
| 1 · Lộ trình và Hôm nay | Thêm lịch theo ngày học, trạng thái buổi, liên kết đến bài hiện có và bài nghe theo chủ đề. Lấy ngày học theo múi giờ hồ sơ. `Asia/Ho_Chi_Minh` là mặc định đề xuất cho hồ sơ này. | Mở đúng bài, hoàn thành rồi trở về lộ trình. Tải lại, dời lịch, qua nửa đêm và gửi lại thao tác hoàn thành đều cho kết quả nhất quán. |
| 2 · Đủ bốn kỹ năng | Thêm bài nghe hiểu có câu hỏi, viết nháp và sửa, ghi âm và nghe lại, nhiệm vụ nói theo tình huống. Lưu kết quả theo từng lần làm. | Hoàn thành trọn một chương, mở lại cả bài hiện tại và bài cũ, thấy phản hồi và việc nên luyện lại. |
| 3 · Xếp lớp và đánh giá | Xếp mức riêng bốn kỹ năng, báo cáo theo mốc, lịch thích ứng và điều chỉnh thủ công. | Hồ sơ có mức lệch giữa các kỹ năng nhận đúng độ khó. Hai mốc cùng dạng có thể đối chiếu và dẫn tới một điều chỉnh lịch cụ thể. |
| 4 · Hoàn thiện giáo trình | Chọn, sắp xếp và rà học liệu A1 → A2 → B1 → B2, thêm nhánh chủ đề và công cụ thay học liệu. | Rà tỷ lệ giờ có hoạt động cụ thể theo từng cấp cùng kết quả bài mới. Đi trọn từng cấp đến bài cuối cấp. Cả 38 chương mở được và có bài luyện, phản hồi, đánh giá và nội dung củng cố. |
| 5 · Chuẩn bị chứng chỉ | Chọn kỳ thi theo mục đích, gắn đề mẫu, thi thử theo cấu trúc và lịch ôn theo kỹ năng. | Làm được đề thử đầy đủ, xem kết quả từng phần và xác định việc cần luyện trước khi đăng ký thi. |

## Điểm kỹ thuật cần theo dõi

- Dùng `LessonProgress` cho luồng hoàn thành hiện có. Lượt làm mới cần ID riêng, phiên bản nội dung, kỹ năng, kết quả và thời điểm. Dùng ID nhiệm vụ và yêu cầu nộp để tránh ghi trùng khi gửi lại, đồng thời giữ được nhiều lần làm thực sự. Dữ liệu cũ hiển thị phần đã học và tình trạng điểm theo dữ liệu có sẵn.
- Giữ ID ổn định giữa chương, bài, buổi học và lượt làm. Định nghĩa API với [Express](../../backend/server.js) và dùng cùng app qua [handler triển khai](../../api/index.js). Frontend đi qua [API client](../../src/services/api.ts) và React Query.
- Hướng đề xuất cho kho bài hiện có là giữ các mục từ vựng, ngữ pháp, đọc và nghe để học lẻ. Mỗi nhiệm vụ trong chương tham chiếu ID bài, bổ sung vai trò và mục tiêu của bài trong chương. Một bài có thể xuất hiện ở nhiều chương mà vẫn dùng cùng học liệu và tiến độ. Mở rộng dữ liệu khi có yêu cầu cụ thể, chẳng hạn câu hỏi nghe hiểu hoặc phụ đề theo mốc, sau khi đã kiểm tra khả năng dùng lại luồng hiện có.
- Tách điều kiện của bài luyện và bài kiểm tra. Bài luyện có thể cho dùng transcript và giải thích. Bài kiểm tra cần giữ đáp án ở server đến lúc nộp.
- Lưu metadata bản ghi nói cùng lượt làm. Chọn nơi lưu tệp có quyền truy cập, giới hạn dung lượng và thao tác xóa sau khi xác minh môi trường triển khai.
- Khi đổi lõi, kiểm tra luồng cũ lẫn luồng mới. Ưu tiên các ca có khả năng mất tiến độ như gửi lặp, đổi lịch, tải lại giữa bài, dùng dữ liệu cũ và chuyển đổi phiên bản nội dung.

## Câu hỏi mở

- Khi nào cần đưa danh mục nghe từ tệp trong repo lên công cụ biên tập hoặc MongoDB? Thư viện thử hiện tải lời thoại theo từng bài.
- Lưu bài nói ở đâu trong môi trường triển khai chính thức? Kỳ thi và điểm đích nào phù hợp khi bắt đầu nhánh chứng chỉ?
