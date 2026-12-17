# Roadmap frontend · LingoMe UI v1

17/12/2026 · [Kế hoạch chung](./PLAN.md) · [UI chi tiết](./ui-v1/LingoMe-UI.pdf) · [Kiến trúc](./UI_UX_ARCHITECTURE.md) · [Audit](./UI_UX_AUDIT.md) · [A1 v1.2](./A1_PROGRAM.md)

**Mục tiêu đầu tiên** là học được [A1.1 buổi 1](./A1_1_LESSON_PLAN.md) từ Dashboard đến khi nghỉ rồi quay lại ngày hôm sau. Sau khi luồng đó chạy ổn, dùng cùng giao diện cho chín buổi còn lại. Số trang chỉ bản PDF UI chi tiết.

## Mốc 1 đã triển khai · 16/12/2026

- [Nền giao diện](../../src/theme/foundation.css) dùng Noto Sans cục bộ, màu theo vai trò, nền sáng và tối. [Layout](../../src/components/layout/AppLayout.tsx) dùng thanh trên từ 1024 px, thanh dưới trên màn hình nhỏ và ẩn điều hướng ở trang chi tiết bài học trên mobile. Nghe tạm ở vị trí Lộ trình cho tới khi có trang thật. Thư viện mở các kho hiện có. Dashboard và nội dung bài vẫn thuộc các mốc sau.
- Chạy `npm run storybook` và xem UI/ButtonGallery, Default và Dark. Dùng `VITE_QUERY_DEVTOOLS=true` khi cần công cụ React Query trong môi trường dev. Storybook loại plugin PWA để không tạo service worker của ứng dụng.
- Build app, build Storybook, lint các component đã sửa và 60 kiểm thử đạt. Chrome desktop và giả lập đã kiểm tra điều hướng, mở Thư viện, Escape, focus và mẫu giao diện sáng/tối. Đã mở mẫu bài từ vựng, đọc, nghe và ngữ pháp ở 390 px. Chưa kiểm tra điện thoại thật hoặc nộp bài. Không xóa lịch sử.

## Mốc 2 đã triển khai · 16/12/2026

- [Dashboard](../../src/pages/Dashboard.tsx) có một hành động học chính, các bước của buổi, mục tiêu phút trong ngày, truy cập nhanh nghe, đọc và nhạc ngoài LyrLoop, số từ đến hạn và kết quả đã lưu. Không tải danh sách toàn bộ bài để dựng trang chủ. Thời gian là mục tiêu lưu trên trình duyệt theo ngày, chưa dùng để tự xếp lịch.
- [Thẻ buổi học](../../src/pages/learning/TodayPlanCard.tsx) vẫn mở nhiệm vụ từ hai bài thử. Mẫu A1.1 Đọc hồ sơ chỉ dùng trong Storybook ở Dashboard/Buổi học. Chờ mốc 3 cho trang Lộ trình và dữ liệu chương, mốc 4 cho hoạt động nhiều bước.
- [Vị trí nghe tự do](../../src/pages/listening/podcast/freeListening.ts) được lưu riêng theo từng truyện trên trình duyệt, bỏ khi nghe hết, không can thiệp bài được giao. Đặt trình phát trước danh sách trên mobile.
- Build app, Storybook, lint phần sửa và 63 kiểm thử đạt. Chrome đã mở trang chủ, kiểm tra 320, 390, 768, 1024, 1440 px giả lập, chọn 45 phút rồi hủy, mở truyện và xem mẫu A1.1. Chưa nộp bài, chưa thử điện thoại thật. Không xóa dữ liệu học tập.

## Mốc 3 đã triển khai · 16/12/2026

- [Dashboard](../../src/pages/learning/TodayPlanCard.tsx) và [Lộ trình](../../src/pages/learning/CurriculumPage.tsx) dùng chung GET /learning/curriculum. API lấy A1 v1.2 từ MongoDB. Chi tiết tải theo chương. Đường dẫn /curriculum/A1.1/A1.1.s3 mở buổi 6, giữ mã gốc sau khi đổi thứ tự.
- Trang chương cho xem thời lượng, số buổi đã học, phần ôn đã tính và học liệu tự chọn. Xem trước không đổi buổi đang học. Đề tự kiểm chỉ hiện trong giao diện khi đến buổi hoặc khi xem lại. Lịch sử thử tách riêng, không quy đổi sang giáo trình mới.
- [Hướng dẫn](../../src/pages/learning/SessionGuide.tsx) mở nguồn và hiển thị tự kiểm. PUT /learning/curriculum/sessions/:key ghi bắt đầu hoặc xác nhận tự học theo hồ sơ, phiên bản và mã buổi. Chỉ buổi hiện tại mới có thể thay đổi. Chưa chấm điểm hay lưu nháp theo từng hoạt động. Hai mốc A1.7 buổi 15 và A1.14 buổi 12 đã bổ sung bốn bước từ giáo án vào MongoDB và script đồng bộ.
- Đối chiếu API thật với 14 chương, 169 mã buổi, 5.250 phút chính gồm 540 phút ôn, 290 phút tự chọn. Kiểm tra bằng Chrome desktop và giả lập. Lưu và chuyển buổi đã thử với MongoDB kiểm thử, không làm thay đổi tiến độ hồ sơ thật. 66 kiểm thử đạt, build app, Storybook và lint phần triển khai đạt.

## Mốc 4 đã triển khai · 16/12/2026

- [10 buổi A1.1](./A1_1_LESSON_PLAN.md) gồm 40 bước tính cả phần kết thúc. [Cấu hình bước](../../backend/services/a11Steps.js) dùng mã buổi gốc, lấy liên kết từ hướng dẫn và hoạt động nghe lại trong MongoDB. [Giao diện](../../src/pages/learning/GuidedLesson.tsx) hiển thị bước dở và kết quả từng lượt. Dashboard tiếp tục đúng bước. Từ A1.2 và các buổi đã tự xác nhận trước mốc 4 giữ luồng cũ.
- [Biểu mẫu](../../src/pages/learning/StepForm.tsx) lưu nháp theo thiết bị, lần học và bước. Mở nguồn ngoài hoặc bộ từ trong tab mới. Bài ngoài tự ghi kết quả, số lượt, trợ giúp và mức hiểu. Nói tự đánh giá, không cần mic. Buổi 6 dùng audio, ba câu và đáp án VOA trong app. Buổi 10 ghi riêng điểm đọc và nghe. Giới hạn hai lượt trước khi xem chữ do người học tự báo, app không điều khiển trình phát của trang ngoài.
- [API kết quả](../../backend/services/guidedLearning.js) dùng GET và PUT /learning/curriculum/sessions/:key/work. Lưu theo hồ sơ, phiên bản và buổi. Một mã lượt gửi lại chỉ ghi một lần. Bước cuối ghi số phút thực học, độ khó và hứng thú, kết thúc buổi cùng lần ghi. Có thể luyện lại từng bước sau khi hoàn thành, không thay điểm đầu. Sau buổi 6, Dashboard nhắc ôn tên và quê ở ngày +2/+7 theo giờ Việt Nam, mỗi lượt 10 phút. Kết quả ôn gồm số cụm nhớ trên 4 và trợ giúp.
- [Kiểm thử tích hợp](../../backend/__tests__/routes/guidedLearning.test.js) dùng MongoDB kiểm thử, 10 buổi, thứ tự, lượt trùng, cách ly hồ sơ, VOA, chữ số 0 đầu dãy, tự kiểm, ôn và làm lại. Tổng 68 kiểm thử đạt, build ứng dụng và Storybook, lint phần thay đổi đạt. Chrome kiểm tra Dashboard, màn hình trước khi bắt đầu và mẫu Storybook A1/GuidedLesson. Chưa làm bài tại các nguồn ngoài, kiểm tra điện thoại thật hay ghi thử trên hồ sơ cá nhân.

## Mốc 5 đã triển khai · 16/12/2026

- [Thư viện](../../src/pages/library/LibraryPage.tsx) lọc theo kho, cấp độ, chủ đề và thời lượng tùy nội dung. Ước tính đọc theo 80 từ/phút. Nghe theo câu, đọc theo đoạn, lưu bài và cụm trên trình duyệt. Không yêu cầu quiz. Danh sách nhạc dùng tên bài và ca sĩ từ [catalog cá nhân](./LYRLOOP.md), mở bài tại nguồn. Máy thiếu catalog vẫn có liên kết kho gốc.
- [Ôn tập](../../src/pages/review/DailyReview.tsx) có lượt từ đến hạn, cụm cá nhân và lịch +2/+7 sau buổi 6 A1.1. Phút ôn chương do người học ghi. Mục tiêu mặc định 30 phút đổi trong Cài đặt, thời lượng riêng từng ngày đổi từ Hôm nay hoặc Tiến độ.
- [Tiến độ](../../src/pages/progress/ProgressPage.tsx) đọc lịch sử theo hồ sơ và phiên bản chương trình. Tách từng lần làm, cách chấm, hỗ trợ, thời gian học chính và ôn. Buổi tự xác nhận thiếu số phút không dùng phút dự kiến thay thế. Biểu đồ bảy ngày ước tính thời gian tự do trên trình duyệt khi phát podcast hoặc mở bài đọc ở tab hiện, dừng đếm đọc sau 90 giây không tương tác. Không đo trang ngoài.
- Build app, Storybook, lint phạm vi sửa và 72 kiểm thử đạt. Chrome hồ sơ hiện tại ở cổng 3000, desktop và giả lập 320, 390, 768, 1280, 1440 px trên các màn hình mẫu. Đã mở lượt 5 từ rồi thoát, kiểm tra tìm My Cozy Home và quay lại, xem danh mục 239 bài. Không nộp kết quả thật. Việc mở bài đọc khi kiểm tra có ghi thời gian đọc tự do. Chưa thử thiết bị di động thật.

## Mốc 6 · Đã triển khai bốn buổi đại diện ngày 16/12/2026

- A1.4 buổi 1 dùng nhóm 32, hai trích đoạn R18 trong MongoDB và ELLLO. Máy chủ chỉ gửi hai đoạn, chấm ba cặp đồ vật và phòng. Nếu thiếu trích đoạn thì không trả bài đầy đủ.
- A1.5 buổi 4 dùng [đoạn âm thanh riêng](../../public/listening/a1/red-key-preview.wav) tạo từ MP3 có sẵn đến hết câu 5 ở 15,184 giây. Sau khi lưu dự đoán mới mở phần kết. Dự đoán không chấm điểm. Vị trí nghe tự do độc lập.
- A1.7 buổi 15 và A1.14 buổi 12 lưu ghi chú nghe lần đầu trước khi đối chiếu. Người học tự ghi số lượt nghe ở nguồn, kết quả trên 3 cho từng lượt, đọc, viết và nói theo tiêu chí. Không quy đổi điểm CEFR. Chỉ bước kết thúc tính phút thực học.
- Đã kiểm tra trang ELLLO và mở bốn trang British Council bằng Chrome. Trình phát ngoài không thuộc quyền điều khiển của ứng dụng. Đã thử trạng thái chưa đến lượt trên app và luồng mẫu [Storybook](../../src/pages/learning/GuidedLesson.stories.tsx) ở 320, 390, 768 và 1440 px, gồm tải lại nháp dự đoán và chuyển sang phần kết. Chưa thử điện thoại thật.
- [Kiểm thử tích hợp](../../backend/__tests__/routes/guidedLearning.test.js) chạy với MongoDB tạm, bao gồm nộp lặp, luyện lại, giới hạn điểm, thiếu R18 và thời lượng đoạn âm thanh. 78 kiểm thử, build app, Storybook và lint phần sửa đạt. Chưa di chuyển tiến độ học thật. 14/169 buổi có luồng từng bước.

## Mốc 7 · Trải nghiệm học 14 buổi · 16/12/2026

- Theo [audit 14 buổi](./A1_GUIDED_UX_AUDIT.md), giữ 60 bước, giảm 146 xuống 98 trường bắt buộc theo cùng cách đếm. Gồm 3 câu VOA được bổ sung khi tải bài, chưa tính điểm lượt hai có điều kiện. Đây là số trường, chưa đo thời gian hay số lần chạm thực tế.
- [Học liệu trong bước](../../src/pages/learning/PracticeMedia.tsx) tích hợp 24/30 bước trước đây có liên kết gồm 9 bước [âm thanh trực tiếp](../../src/pages/learning/audioSources.json), 10 bước [khung nhúng](../../src/pages/learning/frameSources.json) và 5 bước với từ chọn lọc. Dùng URL nguồn, không tải kho về. Nhóm từ 7, 30, 32, 41 có phát âm, nghĩa, câu mẫu nếu có và chọn nhanh. Bổ sung zero, thirty, living room.
- Sáu bước vẫn cần trang ngoài gồm biểu mẫu, Meeting new people, âm thanh Phone Numbers, danh thiếp, thực đơn và áp phích. Trang British Council chặn nhúng toàn trang. ESL Lab dùng liên kết âm thanh ở nguồn, chỉ hiện bài tập Riddle ở bước đối chiếu. Luôn có liên kết gốc nếu khung hoặc media lỗi. Nguồn ngoài có thể thay đổi. App không đọc kết quả từ iframe.
- Bài luyện thường ẩn thông tin phụ. Đếm khi bắt đầu phát hoặc nghe lại trên trình phát âm thanh trực tiếp, không đếm khi tạm dừng rồi phát tiếp. Video bên thứ ba và lượt ngoài app không tự đếm. Người học có thể sửa số lượt. Mốc tự kiểm giữ điểm tự ghi riêng và chọn nhiều loại hỗ trợ. Hai mốc giữa và cuối có lựa chọn từng ý để tính điểm trên 3. Chỉ điểm tổng từng lượt được lưu vào lịch sử, chi tiết các ô chọn chỉ ở bản nháp.
- Sửa câu hỏi Syuzan, Pasadena, thêm nhánh cho người đã nghe truyện và đổi gợi ý Dashboard. Thu gọn lời thoại Anna, hiện lại ghi chú ở bước viết. Kết quả có gợi ý luyện lại theo lượt đầu. Chưa mở rộng sang 155 buổi.
- Đã chạy 79 kiểm thử, build app, Storybook và lint phần sửa. Chrome tại localhost:3000 và [14 mẫu Storybook](../../src/pages/learning/GuidedLesson.stories.tsx) ở 390 × 844. Kiểm tra điều hướng 60 bước bằng câu trả lời thử, tải khung, metadata và phát thử âm thanh. Chưa nghe hết mọi nguồn, chưa thử điện thoại thật, chưa đo hiệu quả học. Bản thử không nộp điểm vào hồ sơ thật.

## Mốc 8 · Kế hoạch linh hoạt theo ngày · 17/12/2026

Chọn thời lượng để lấy bài. Hoàn thành tất cả nhiệm vụ bắt buộc của ngày để giữ streak. Phút thực học chỉ phục vụ thống kê. Không tự điều chỉnh ước tính theo tốc độ cá nhân, không tự giao thêm bài khi học nhanh.

| Giai đoạn | Kết quả cần đạt |
| --- | --- |
| 8.1 · Chuẩn hóa · Đã đồng bộ | [Bảng thời lượng](./A1_ACTIVITY_TIMES.csv) và [quy tắc](./ACTIVITY_TIMES.md). Kiểm đủ 169 buổi, lượt ôn và học liệu tự do. Lưu DB cho nội dung trong DB và metadata tại danh mục cho media. |
| 8.1a · Đã chuẩn hóa | [Điều kiện hoàn thành và ngoại lệ](./ACTIVITY_COMPLETION.md). Kiểm theo nhiệm vụ, giữ điểm riêng, không tính trùng xác nhận cuối. Quy tắc ngày đã thử ở cấp hàm. |
| 8.2 · Đã triển khai | [Tiến độ từng phần](./ACTIVITY_PROGRESS.md) cho 155 buổi tự học và 14 buổi hướng dẫn. 54 lượt ôn, vị trí học tự do, thời gian hoạt động không trùng giây giữa các tab. |
| 8.3 · Giao bài · Đã triển khai | Từ Hôm nay hoặc Tiến độ, chọn thời lượng và xác nhận giao bài. Mở trang chỉ xem. Lưu một kế hoạch theo hồ sơ và ngày Việt Nam, gồm phiên bản, mốc đã chọn, danh sách mã hoạt động và số phút chụp tại lúc giao. Cùng đầu vào cho cùng kết quả. Mở lại không bốc lại. |
| 8.4 · Đã triển khai đổi thời lượng | Tăng hoặc giảm mốc tại Hôm nay và Tiến độ. Giữ nháp và lịch sử, phân biệt bài tự chọn sau khi chốt ngày. Đổi học liệu tương đương còn chờ triển khai. Ghi thay đổi có kiểm phiên bản và mã yêu cầu duy nhất, từ chối bản cũ khi hai tab cùng sửa. |
| 8.5 · Dashboard và lịch · Đã triển khai | Lịch 7 ngày ở Hôm nay, lịch tháng và chuỗi ở Tiến độ. Mặc định lưu trên thiết bị.  Hiện số hoạt động xong/tổng, thời lượng dự kiến, thời gian thực riêng. Tô lịch theo phút thực và đánh dấu ngày hoàn thành. Thiết lập mặc định và thay đổi riêng hôm nay. |
| 8.6 · Đã kiểm thử tích hợp | [Kết quả và giới hạn](./STUDY_CYCLE_TESTS.md). 169 buổi qua API, kiểm thời điểm chuyển ngày, gửi lại, hai yêu cầu đồng thời, thiếu nguồn, học lại, đổi mốc. Đã sửa đồng bộ nhiều lô khi mở lịch. |

### Hợp đồng giao bài từ 8.3

- Mốc 15, 30, 45, 60 phút có khoảng mong muốn 12–18, 25–35, 38–52, 50–70. Tùy chỉnh dùng khoảng ±20%. Chọn điểm dừng gần nhất theo thứ tự giáo trình, hòa thì ưu tiên ngắn hơn. Luôn có ít nhất một nhiệm vụ hợp lệ nếu còn bài. Không ép khớp bằng cách cắt audio, nhảy bước hay thêm bài vô ích.
- [Mô phỏng 454 điểm bắt đầu](./ACTIVITY_TIMES.md) cho thấy mốc 15 thường nằm giữa 10 và 20 phút. Chọn 10 phút, ghép ôn ngắn nếu có mục đến hạn phù hợp. Không biến học tự do thành yêu cầu bắt buộc để lấp thời gian.
- Ưu tiên bài dở, ôn đến hạn (gợi ý khoảng 25% ngân sách), bài tiếp theo trong chương. Xét cân bằng kỹ năng 7 ngày khi có lựa chọn tương đương. Giữ điều kiện tiên quyết, nguồn dành cho kiểm tra, lần nghe đầu và thứ tự tự kiểm. Không vượt mốc đánh giá còn khóa. Thiếu nguồn thì đề nghị thay tương đương hoặc báo rõ. Không tự bỏ qua kiến thức lõi.
- Ngân sách còn lại = max(0, mốc mới − tổng phút **ước tính** đã hoàn thành trong kế hoạch). Giữ bài đang làm nếu còn ngân sách, tính toàn bộ ước tính của bài đó một lần. Tăng thì nối thêm. Giảm thì bỏ từ cuối các bài chưa mở. Nếu đã đủ, chuyển bài dở sang tự chọn, giữ vị trí cho ngày sau. Không cộng trùng hoạt động học lại.
- Chỉ chốt ngày khi có ít nhất một bài bắt buộc đã hoàn thành và không còn bài bắt buộc chưa xong. Không tính kế hoạch trống, bỏ bài, mở bài hoặc chỉ phát nhạc tự do. Một khi đã chốt, mọi phần thêm là tự chọn, không thu hồi dấu tích kể cả khi tăng mốc. Chế độ tự do không tự tạo streak. Qua 00:00 Asia/Ho_Chi_Minh áp dụng gia hạn trước 01:00 cho hoạt động bắt đầu hôm trước theo 8.1a. Sau đó ưu tiên bài dở trong ngân sách mới, không cộng nợ. Không sửa ngày cũ khi đổi mặc định.
- Thử bắt buộc trước khi phát hành với kế hoạch 5+10+5+10, xong hai mục đầu, mục thứ ba đang làm. Đổi 30→20 giữ mục 3, 30→15 chốt ngày và giữ nháp, 30→60 nối thêm. Đổi 15→60 sau khi chốt không mở lại thành tích. Kết quả giống nhau dù thực học 6 hay 45 phút. Gửi lại cùng mã không tăng phút hoặc streak. Nộp muộn sau nửa đêm không tự hoàn thành cả hai ngày.
- Lịch có các mức 0, dưới 5, 5–14, 15–29, 30–59 và từ 60 phút. Streak đếm ngày hoàn thành liên tiếp, hôm nay đang học chưa cắt chuỗi hôm qua. Không dùng ngưỡng 5 phút để xét hoàn thành.

**Điều chỉnh sau khi dùng app:** đã ngừng tự đếm phút hoạt động trên frontend và bỏ bảng phút thực học khỏi Tiến độ. Chỉ hoạt động đã hoàn thành mới được tính. Lịch chỉ tô màu và tính streak khi hoàn thành toàn bộ kế hoạch bắt buộc trong ngày. Lưu bài dở để học tiếp. Thời lượng ước tính và mục tiêu phút vẫn dùng để giao bài, còn vị trí nghe và đọc có cơ chế lưu riêng. Dữ liệu phút đã ghi trước đây vẫn nằm trong cơ sở dữ liệu.

## Mốc 9 · Router và điều hướng · 17/12/2026

[Hiện trạng 24 route](./ROUTER_MENU.md) · [Thiết kế v2 đã thống nhất](./ROUTER_MENU_V2.md). Giữ năm mục chính, bảo toàn URL đã lưu, lịch sử và tiến độ.

| Đợt | Phạm vi | Nghiệm thu |
|---|---|---|
| 9.1 · Đã triển khai | Chuẩn hóa nhóm menu, chế độ học, đường về, Dashboard và link hoạt động / ôn chương | Một hành động chính theo kế hoạch. Đúng phần còn dở, đúng lượt +2/+7. Link cũ không tự giao bài hoặc bỏ qua bước |
| 9.2 · Đã triển khai | Hợp nhất bốn bộ chọn cấp độ và danh sách vào Thư viện | Giữ bộ lọc, vị trí cuộn và liên kết cũ. Phân biệt nghe thử, nghe tự do và chép chính tả |
| 9.3 · Đã triển khai | Khung học, vòng ôn từ và cụm, tra từ trong bài | Giữ nháp và vị trí phát khi đóng bảng tra. Có lối về trên mobile |
| 9.4 · Đã triển khai | Tiến độ, lịch sử thử, phục hồi link lỗi và kiểm thử xuyên suốt | Xem lại không ghi điểm hoặc thời gian. Kiểm tra Back, Forward, tải lại và đổi ngày |

### Kết quả 9.1

- [Điều hướng](../../src/navigation.ts) dùng chung nhóm menu, chế độ tập trung, đích kế hoạch và đường về. Giữ URL buổi, bổ sung `/curriculum/:chapterId/:sessionKey/units/:unitId` và `/review/chapter/:sessionKey/:offset`. Dữ liệu máy chủ xác định phần tiếp theo, kể cả bước kết thúc gộp trong phần cuối.
- [Hôm nay](../../src/pages/learning/TodayPlanCard.tsx) kiểm tra lại ngày và phiên bản trước khi mở bài. Link từ kế hoạch mang ngày giao. Mở URL trực tiếp chưa bắt đầu buổi vẫn cần bấm Bắt đầu. Phần đã xong hiện trạng thái và lối tiếp tục nếu phù hợp. Giữ quyền tự học từ Lộ trình.
- 120 kiểm thử đạt trong 25 tệp, build và lint phần giao diện đã sửa đạt. Chrome hồ sơ hiện tại trên cổng 3000 đã thử trang chủ chưa giao bài, link phần đầu, phần chưa mở, ngày cũ và ôn chưa có lịch. Không nhận hay nộp bài thật. Các trạng thái đã giao, kết thúc và +2/+7 được kiểm tra bằng dữ liệu kiểm thử. Chưa thử điện thoại thật.

### Kết quả 9.2

- [Thư viện](../../src/pages/library/LibraryPage.tsx) thay LevelSelector và LessonSelector. Nghe tự do và chép chính tả chung tab Nghe. Đọc tự do và đọc có câu hỏi chung tab Đọc. Lọc cấp độ ngay trong danh sách, hiện thời lượng riêng theo chế độ và trạng thái đã học. Đã lưu tách học liệu và cụm từ. Mốc 9.3 nối thẳng tới vòng ôn cụm.
- [Quy tắc URL](../../src/libraryRoutes.ts) giữ liên kết cũ và khóa tính thời gian. URL nghe thử có nhiệm vụ mở theo taskId, lối vào lịch sử vẫn đặt ở Lộ trình đến 9.4. Giữ bộ lọc theo tab, vị trí cuộn và tiêu điểm thẻ bài. Link mở thẳng dùng tab và cấp độ tương ứng làm đường về.
- Kiểm tra Chrome trên tab hiện có ở cổng 3000. A1 có 60 bộ từ, 10 bài ngữ pháp, 40 bài đọc có câu hỏi và 40 bài chép chính tả. Đã thử chuyển chế độ, lọc chủ đề qua URL đọc cũ, mở podcast cũ, mở The First Flight rồi quay lại đúng thẻ. Không nộp bài. 127 kiểm thử đạt trong 25 tệp, build và lint phần sửa đạt. Chưa chạy Playwright với hồ sơ riêng hoặc thử điện thoại thật.

### Kết quả 9.3

- [Thanh học chung](../../src/components/layout/StudyBar.tsx) có đường về theo nơi mở, tiêu đề, tiến độ tùy bài và Tra từ. Các bài giáo trình đang học và bốn module luyện có thao tác nghỉ về Hôm nay. Bốn module dùng chung màn kết quả. Giữ cách lưu tiến độ từng module. Lựa chọn câu hỏi, bản nháp chép chính tả và vòng luyện lại từ được lưu trên trình duyệt.
- [Ôn tập](../../src/pages/review/DailyReview.tsx) chia Đến hạn và Tự luyện. Dùng chung [vòng ôn từ](../../src/pages/review/WordReview.tsx) tại `/review/words` và `?mode=general`, giữ link cũ `/review/general`. Ôn tổng hợp chọn tối đa 20 từ ngoài danh sách đang theo dõi trong các bài từ vựng đã hoàn thành. Mỗi câu chờ xác nhận lưu. Hàng đợi, câu gõ dở và kết quả từng từ được giữ theo ngày Việt Nam trên trình duyệt, tách hai chế độ. Hôm nay mở lượt dở hoặc tối đa 5 từ đến hạn. `/review/phrases` giữ thứ tự khi lưu thêm cụm, trở về Đã lưu hoặc Ôn tập.
- [Tra từ](../../src/pages/search/SearchVocab.tsx) dùng dữ liệu kho từ hiện tại cho cả trang riêng và hộp thoại. Chọn văn bản trước khi mở để điền sẵn. Giữ bài đang mở, tạm dừng audio/video nội bộ và YouTube của trình nhạc. Người học bấm phát tiếp khi sẵn sàng. Không điều khiển được mọi iframe nguồn ngoài.
- 133 kiểm thử đạt trong 26 tệp, build và lint phần sửa đạt. Trên tab Chrome hiện tại ở cổng 3000 đã thử Đến hạn, Tự luyện, bộ cụm rỗng, tra “flight” trong podcast và Escape khi đang nhập ghi chú. Bản nháp còn nguyên. Không lưu ghi chú thử hay nộp bài thật. Đã cập nhật kịch bản Playwright, chưa chạy với hồ sơ riêng. Chưa thử điện thoại thật, phát YouTube hoặc mất mạng khi máy chủ vừa nhận đáp án. Cần kiểm tra các tình huống này ở 9.4.

### Kết quả 9.4

- [Tiến độ](../../src/pages/progress/ProgressPage.tsx) giữ chương qua `?chapter=A1.2`, liên kết về kế hoạch hôm nay. `/progress/sessions/:sessionKey` chỉ hiển thị câu trả lời đã lưu, điểm từng lần, thời gian và ôn +2/+7. Nút học chỉ mở hoạt động hiện tại. Không cộng thời gian trong nhánh Tiến độ.
- Hai bài thử nằm ở `/progress?trials=1`. GET danh sách theo hồ sơ. Chỉ nhập kết quả VOA cũ từ trình duyệt khi người học yêu cầu. Giữ liên kết đọc cũ bằng chuyển hướng thay thế. URL không khớp có đường về nhóm hoặc Hôm nay.
- 135 kiểm thử đạt trong 27 tệp, build và lint phạm vi giao diện đã sửa đạt. [Kiểm thử HTTP](../../backend/__tests__/routes/studyCycle.test.js) đọc lịch sử đủ 169 buổi và 54 lượt ôn hai lần, so sánh kết quả, lịch, streak và kế hoạch. Kiểm tra đổi ngày bằng đồng hồ giả lập.
- Chrome ở cổng 3000 trên hồ sơ hiện tại, desktop và giả lập 320 px. Đã thử Back, Forward, tải lại, URL lỗi, liên kết đọc cũ và năm mục chính. Lịch sử thực trống nên dùng dữ liệu kiểm thử cho trạng thái đã học. Chưa thử điện thoại thật, phát YouTube hoặc ngắt mạng ngay sau khi nộp trên Chrome.

## Mốc 9.5 · Tiếp tục chỉnh UI v1

Đã triển khai các hạng mục trong [checklist UI/UX](./UI_UX_REFACTOR_PLAN.md). Đã chuẩn hóa kích thước nút và ô nhập, chuyển phần lớn giao diện chính sang tiếng Anh, render Markdown ngữ pháp, cân Dashboard và thu gọn Tiến độ. Thư viện và các bài cũ dùng chung component và token UI v1. Select và Dialog dùng React Aria từ shadcn/ui trong phạm vi hai [pilot đã tích hợp](./COMPONENT_SYSTEM_PLAN.md).

Đã rà Chrome desktop, mobile giả lập 390 px, chế độ tối, bàn phím và focus. Đã lưu thử thời lượng mặc định, tạo kế hoạch hôm nay và đổi thời lượng qua Dialog. Bốn bài mẫu Đọc, Chép chính tả, Ngữ pháp và Từ vựng đã qua trạng thái tải, lỗi và rỗng với phản hồi API mô phỏng. Thiết bị thật và các buổi hướng dẫn ngoài mẫu vẫn cần rà theo đợt.

**Trạng thái:** Mở lại sau phản hồi rằng trải nghiệm vẫn chưa ổn. Lượt rà trước xác nhận một số trạng thái kỹ thuật và màn hình mẫu. Lượt tiếp theo cần đi trọn từ Today đến hoạt động được giao, nghỉ, học tiếp và xem kết quả, ghi lại màn hình, thao tác gây vướng và mức ưu tiên. Các vấn đề đã thấy trong mã gồm nhãn trộn Anh–Việt ở đường học tiếp và xem kết quả của Lộ trình.

## Mốc 10 · Mở rộng học có hướng dẫn cho 155 buổi A1

[Kế hoạch rà soát sâu 14 buổi đang dùng](./A1_GUIDED_FEEDBACK_REVIEW_PLAN.md) ghi kết quả vòng thử chấm điểm và tiêu chí kiểm tra học liệu, phản hồi và tổng kết trước đợt A1.2.

**Việc cần làm trước đợt A1.2.** Rà điểm rời app trong 14 buổi. Làm pilot nhận xét một bài viết mở và một bài nói dựa trên câu trả lời thật. Dùng lỗi từ pilot để giao một câu ôn ngay trong app, rồi kiểm tra vòng làm lại và lưu bằng chứng. Mở rộng cơ chế chung trong 14 buổi sau khi pilot đạt. [QĐ-19](./DECISIONS.md#qđ-19--app-chịu-trách-nhiệm-hướng-dẫn-luyện-và-ôn)

**Hiện trạng:** 169 buổi đã có trong Lộ trình. Trong đó 14 buổi có bài học hướng dẫn theo bước, 155 buổi còn lại có luồng tự học và xác nhận tiến độ. Tạm hoãn mở đợt đầu cho đến khi các vướng mắc UX trong luồng học chính đã được xác định và xử lý. Việc chuyển sang học theo bước cần kiểm tra cả nội dung lẫn cách kế thừa tiến độ.

| Thứ tự | Việc cần xử lý | Điều kiện mở đợt |
| --- | --- | --- |
| 10.1 · Chọn đợt đầu | Dùng A1.2 làm ứng viên vì đây là chương tiếp theo sau A1.1. Chọn vài buổi có đọc, nghe và viết ngắn. Xem phản hồi học thực tế từ nhóm mẫu để điều chỉnh độ khó, thời lượng và số thao tác nhập. | Mỗi buổi có mục tiêu, chuỗi hoạt động, nguồn chính, thời lượng và cách hoàn thành. |
| 10.2 · Kiểm tra học liệu và khung học | Đối chiếu URL, quyền truy cập, khả năng nhúng, đoạn nghe/đọc được giao và phương án tiếp tục khi nguồn lỗi. Rà khung tự học và khung có hướng dẫn trên màn hình hẹp. Sửa nhãn hệ thống còn sót như “Tiếp tục activities kế tiếp” và “Xem kết quả sessions học”. | Mở được học liệu từ bước được giao, quay về đúng chỗ, dùng được trên thiết bị người học sẽ dùng. Giữ bản dịch, phụ đề và nghĩa từ khi chúng giúp học. |
| 10.3 · Xác minh tiến độ trước khi đổi dạng buổi | Giữ mã buổi và cách tham chiếu hoạt động. Chạy thử chuyển một buổi đã hoàn thành tự học, một buổi đang dở và một buổi đã nằm trong kế hoạch hôm nay. Chốt cách giữ hoặc chuyển tiến độ từng ca trước khi bật dạng mới. | Không mất bản nháp, lịch sử hay lượt ôn. Không giao lại phần đã xong hoặc tính lại streak vì đổi dạng buổi. Có cách quay về luồng tự học nếu đợt mới gặp lỗi. |
| 10.4 · Mở từng đợt | Thử vòng Hôm nay → học → nghỉ hoặc tải lại → học tiếp → hoàn thành → Tiến độ. Kiểm tra gửi lại sau mất mạng và nguồn nghe ngoài app bằng hồ sơ kiểm thử. Mở vài buổi đầu rồi mở phần còn lại theo chương dựa trên phản hồi. | Chỉ mở rộng tiếp khi các buổi vừa thêm qua luồng kiểm tra và học liệu phù hợp. Giữ các buổi chưa chuyển ở chế độ tự học. |

Việc mở thêm Dialog/Select, rà hết chuỗi tiếng Anh ở các màn hình ít dùng và chỉnh thẩm mỹ có thể thực hiện theo nhu cầu từng đợt. Sự cố mất tiến độ, luồng bị kẹt hoặc học liệu bắt buộc không mở được cần xử lý trước khi phát hành đợt liên quan.

## Trình tự triển khai

| Mốc | Việc cần làm | Đủ điều kiện chuyển tiếp khi |
|---|---|---|
| 1 · Nền giao diện, tr. 10 | Rà [UI dùng chung](../../src/components/ui) và [layout](../../src/components/layout). Chuẩn hóa màu, chữ, khoảng cách, nút, trường nhập, thanh tiến độ và thông báo. Dùng lại Storybook cho các trạng thái. | Xem được mẫu tiếng Việt dài, bàn phím, đang tải, trống, đã lưu và lỗi thử lại. Đổi giao diện từng màn hình mà các bài cũ vẫn mở được. |
| 2 · Hôm nay, tr. 1 và 8 | Sửa [Dashboard](../../src/pages/Dashboard.tsx), [TodayPlanCard](../../src/pages/learning/TodayPlanCard.tsx) và [điều hướng](../../src/App.tsx). Năm mục Hôm nay, Lộ trình, Thư viện, Ôn tập, Tiến độ. Giữ đường vào kho cũ, tra từ và cài đặt. | Một nút chính cho buổi học. Có thể đổi quỹ phút, tiếp tục truyện riêng và quay lại. Dùng dữ liệu mẫu trong Storybook đến khi mốc 3 cấp dữ liệu thật. |
| 3 · Chương và buổi, tr. 2 | Đọc [curriculumChapters](../../backend/models/CurriculumChapter.js) từ [API học](../../backend/routes/learning.js). Tách mã buổi khỏi thứ tự hiển thị. Dùng chung nguồn cho trang chủ và lộ trình. | Hiện đúng 14 chương, 169 buổi, 87 giờ 30 chính và 4 giờ 50 tự chọn. A1.1 có 10 buổi, 5 giờ 15 chính, 30 phút tùy chọn. Mở xem chương sau không đổi bước đang học. |
| 4 · Học trọn A1.1, tr. 6–9 | Thay hàng đợi hai bài thử bằng chuỗi hoạt động. Tái sử dụng [bài được giao](../../src/pages/learning/AssignedPractice.tsx), [trình nghe](../../src/pages/listening/podcast/PodcastPage.tsx), thẻ từ và mẫu câu. Thêm mở nguồn ngoài, tự ghi, nháp, tự nói, tự kiểm và phản hồi. | Qua các tình huống A1.1 bên dưới. Hoàn thành buổi 10 có kết quả đọc và nghe riêng. Lịch ôn, thời gian và kết quả hoạt động ngay cả trước khi có trang tổng hợp. |
| 5 · Thư viện, Ôn và Tiến độ, tr. 3–5, 8–9 | Lọc kho, nghe theo câu, đọc theo đoạn, lưu cụm, bộ từ, ôn +2/+7 và lịch sử từng lượt. Chuyển mục tiêu mặc định sang phút linh hoạt. | Nhớ vị trí riêng giữa tự do và giáo trình, kể cả cùng một nguồn. Phân biệt ôn từ với ôn chương, điểm đầu với điểm sau hỗ trợ. Không ép làm quiz khi nghe đọc tự do. |
| 6 · Kiểm thử và mở rộng | Kiểm thử tích hợp trên Chrome và điện thoại. Thử thêm A1.4 buổi 1 đọc trích đoạn R18, A1.5 buổi 4 dừng ở 00:15, hai mốc A1.7 và A1.14. | Không lộ phần kết, không chấm cả bài khi chỉ giao trích đoạn, không cộng trùng phút. Chỉ mở học các buổi đã kiểm tra đủ nguồn và thao tác. |
| 7 · Tối ưu 14 buổi | Giảm nhập liệu, dùng trình phát và bộ từ ngay trong bước, sửa nhiệm vụ sai ngữ cảnh. | Thử đủ 14 luồng, giữ lượt đầu và liên kết nguồn dự phòng. |
| 8 · Kế hoạch theo ngày | Chuẩn hóa thời lượng, lưu hoạt động, giao bài, đổi mốc, streak và biểu đồ. | Hoàn thành theo bài đã giao, không theo phút thực. Kiểm đủ tình huống 8.6. |
| 9 · Router và điều hướng | Hợp nhất điểm vào bài, Thư viện và khung học. | Kiểm tra liên kết cũ, đường về, lịch sử và tiến độ sau mỗi đợt. |
| 9.5 · UI v1 | Hai pilot đã tích hợp. Tiếp tục rà và chỉnh trải nghiệm học. | Người học xác nhận các vướng mắc chính đã được xử lý qua luồng thực tế. |
| 10 · Mở rộng A1 | Chuyển 155 buổi tự học sang luồng có hướng dẫn theo đợt. | Kiểm tra học liệu, tiến độ và khả năng học tiếp trước khi mở từng đợt. |

## Việc cần xử lý ở dữ liệu trước khi nối Dashboard

- Từ mốc 1 có thể chuẩn bị song song hợp đồng dữ liệu cho mốc 3. Danh sách chương chỉ cần tên, thứ tự, số buổi, phút và trạng thái. Chi tiết buổi cần mã ổn định, phiên bản, bước, nguồn, phạm vi, điều kiện hoàn thành và đích quay về.
- Schema hiện có hướng dẫn và tự kiểm dạng văn bản. Một hoạt động có thể tham chiếu nhiều buổi qua sessionOrders. Đối chiếu thủ công 10 buổi đầu để xác định trình tự, đoạn cần mở và cách ghi điểm. Không tự suy diễn mỗi nguồn thành một buổi hoặc cộng lại toàn bộ thời lượng khi một nguồn được dùng lại.
- [Mô hình hiện tại](../../backend/models/LearningModels.js) dùng episodeId và đáp án theo câu. Cần lưu được cả hoạt động ngoài, bản nháp, điểm tự ghi tùy chọn và tự đánh giá. Khóa lượt gửi lại phải ngăn tạo trùng. Lưu ngày hoàn thành thực tế để tính ôn.
- **Được phép xóa dữ liệu học cá nhân cũ khi cần chuyển đổi.** Nếu cấu trúc cũ gây xung đột, có thể bắt đầu sạch ở A1.1 buổi 1, bỏ bước chuyển lịch sử hai bài thử. Kiểm tra phạm vi hồ sơ, nhiệm vụ, lượt làm, tiến độ từ, lịch ôn và bộ nhớ trình duyệt tương ứng trước khi xóa. Không xóa kho từ, giáo trình, nguồn, tệp nghe hoặc dữ liệu hồ sơ khác. Ghi lại phần thực sự đã xóa. Không đặt lại dữ liệu mỗi lần khởi động.
- Nếu dữ liệu cũ vẫn tương thích, để nguyên. Không tự quy đổi hoàn thành một bài pilot thành hoàn thành cả buổi mới. Sau khi chuyển đổi, kết quả mới phải được giữ qua lần tải lại, đổi ngày và làm lại.

## Kịch bản nghiệm thu mốc 4

| Buổi | Tình huống cần thử |
|---|---|
| 1 | Mở Student card application, quay lại ghi đúng/tổng hoặc bỏ trống, nghe VOA, điền tên giả và tự giới thiệu. Thử đóng tab, nguồn hỏng, nghỉ qua đêm, gửi lại sau mất mạng. Chỉ mở liên kết chưa tính hoàn thành. |
| 2–3 | Nghe trước khi xem chữ, ghi cặp âm dễ nhầm, mở nhóm từ rồi quay về hội thoại. IPA tích hợp trong phút của buổi. |
| 4–5 | Hai nguồn ngoài trong một buổi, nghe lại không chữ, học tiếp trong ngày. Không ghi đè lượt nghe đầu. |
| 6 | Mở đúng bài VOA nội bộ theo thứ tự mới. Lịch sử thử cũ không khiến ứng dụng nhảy qua buổi này. |
| 7–9 | Kiểm tra số, tên, nơi ở. Giữ số 0 đầu dãy, chọn đúng đoạn và trở về bước dở sau khi nghe tự do. |
| 10 | Dành riêng tài liệu tự kiểm. Tối đa hai lượt nghe trước khi xem chữ. Ghi nhận tài liệu đã gặp, mức trợ giúp và điểm đầu riêng từng kỹ năng. |

## Kiểm tra sau mỗi mốc

- Chạy kiểm thử liên quan, npm test -- --run và npm run build khi có thay đổi ứng dụng. Thử lỗi gửi hai lần, lỗi mạng và qua ngày bằng dữ liệu kiểm thử.
- Đối chiếu bản vẽ ở 320, 390, 768 và 1440 px. Kiểm tra bàn phím, chữ phóng to, vùng chạm, focus, thanh dưới, độ tương phản và giao diện tối hiện có. Dùng cổng mặc định và hồ sơ trình duyệt hiện tại, ưu tiên tab có sẵn.
- Ghi rõ màn hình đã kiểm tra bằng giả lập và màn hình đã thử trên thiết bị thật. Thu phản hồi về phút thực, mức hiểu lần đầu, độ khó và hứng thú trước khi điều chỉnh các chương tiếp.
- Để sau vòng A1.1 các tính năng nhận dạng giọng nói Azure, cá nhân hóa nâng cao và luyện thi. Viết nháp và tự nói vẫn có từ mốc 4.
