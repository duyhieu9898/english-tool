# 8.1a · Tiêu chí hoàn thành và ngoại lệ

17/12/2026 · [Roadmap](./FRONTEND_ROADMAP.md) · [Thời lượng](./ACTIVITY_TIMES.md) · [Quy tắc v1](../../backend/services/completion.js) · [Kiểm thử](../../backend/__tests__/completion.test.js)

## Đã triển khai

Mỗi hoạt động và lượt ôn có completionRule. API chi tiết chương có hướng dẫn tự kiểm. API 14 buổi mẫu trả completedUnitIds từ bài đã nộp theo thứ tự. Điểm và số phút không quyết định hoàn thành. Bài đã hoàn thành theo cơ chế cũ vẫn giữ lịch sử, không suy diễn thành các lần nộp riêng.

| Quy tắc | Điều kiện |
| --- | --- |
| guided, finish | Server đã nhận bước tương ứng. Hoạt động cuối cần cả bước finish. Không bỏ qua bước trước. Nộp lại không tăng số phần hoàn thành. |
| checkpoint | Ở buổi tự học cuối chương, ghi câu trả lời đầu trước khi xem đáp án và xác nhận tự kiểm. Nguồn đã gặp vẫn phải ghi nhận lần làm này. Các bài đánh giá có hướng dẫn dùng trình tự nộp có sẵn. |
| vocabulary, grammar | Tự xác nhận đã thực hành toàn bộ nhóm từ hoặc mẫu và bài tập trong hướng dẫn. |
| reading, listening | Đọc hoặc nghe phần được giao và làm yêu cầu của phần đó. Tự xác nhận khi học trên nguồn ngoài. Phát tự động, tua đến cuối, mở liên kết và hết giờ không đủ điều kiện. |
| writing, speaking | Tự xác nhận đã viết và rà lại hoặc đã nói thử. Không đòi thu âm, chấm AI hay phát âm chuẩn. |
| review | Có kết quả hợp lệ đúng buổi gốc, đúng lượt +2 hay +7, kể cả khi không nhớ được cụm nào. |
| items | Bộ từ, ôn từ, cụm và chép chính tả có danh sách cụ thể. Cần thực hành từng mã mục, không dùng tổng số lượt thay cho độ phủ. |
| practice | Đã xem nội dung và làm đủ câu hỏi của bài ngữ pháp hoặc bài đọc có câu hỏi. Đọc tự do dùng free, chế độ bài tập đọc dùng practiceRule. |
| free | Podcast, nhạc và đọc theo sở thích không tạo nhiệm vụ bắt buộc. Khi giao trích đoạn trong giáo án, ưu tiên quy tắc của hoạt động đó. |

## Ràng buộc tích hợp từ 8.2

Các hàm kiểm điều kiện chỉ nhận bằng chứng đã xác thực cùng hồ sơ, phiên bản, nhiệm vụ và lượt giao. Không cho client tự gửi danh sách đã hoàn thành, quyền chốt ngày hay mốc thời gian tùy ý. [Mốc 8.2](./ACTIVITY_PROGRESS.md) đã lưu riêng từng phần và xác nhận tự kiểm cho 155 buổi.

- **P0 · Lưu và khôi phục.** Mỗi lần nộp có mã duy nhất, cùng mã và dữ liệu trả cùng kết quả. Xung đột thì tải phiên bản mới nhất, giữ bản nháp. Không lấy số câu đúng làm điều kiện hoàn thành hay ép luyện lại. Ghi điểm đầu riêng. Chỉ nhận hoạt động đã mở khóa. Chống cộng trùng khoảng thời gian giữa tab, audio và đọc phụ đề.
- **P0 · Kế hoạch.** Lưu mục tiêu đầu, mục tiêu hiện tại, mã hoạt động và học liệu, phiên bản giáo trình và quy tắc, thời lượng, danh sách mục cần làm. Khi đổi mốc, tính lại từ dữ liệu đã lưu, bảo toàn bài dở. Tăng sau khi chốt chỉ thêm bài tùy chọn. Thay mặc định chỉ tác động ngày chưa lập kế hoạch. Không truy tạo ngày bỏ lỡ. Không thay đổi lịch sử khi đổi nguồn hay tách bài.
- **P0 · Chốt ngày.** Server dùng dayComplete trên tập bắt buộc không rỗng và kết quả hợp lệ của đúng kế hoạch. Không gỡ bài lỗi, bỏ qua bài hoặc gộp lượt học lại để lấy streak. Một ngày đã chốt vẫn đóng. Chỉ hoạt động thật sự bắt đầu hôm trước có thể được ghi về hôm trước khi nộp trước 01:00 giờ Việt Nam. Từ 01:00 tính cho ngày nộp nếu có nhiệm vụ tương ứng. Dùng creditDay với thời điểm hoạt động, không dùng thời điểm mở tab hoặc bắt đầu cả buổi. Một kết quả chỉ thuộc một ngày, số phút thực phân theo ngày thực tế. Không kết luận đứt chuỗi khi còn lượt đủ điều kiện gia hạn.
- **P1 · Gián đoạn và nguồn lỗi.** Lưu nháp, cho gửi lại sau mất mạng. Bằng chứng offline chưa xác minh không tự chốt ngày. Nguồn lỗi hoặc quá khó được đổi sang nguồn tương đương giữ mục tiêu, không ghi nhận hoàn thành giả. Thiếu transcript vẫn có thể nghe nếu nhiệm vụ không cần đối chiếu. Nếu nguồn kiểm tra đã quen, ưu tiên đề tương đương và lưu cờ đã gặp.
- **P1 · Biên giáo trình.** Thiếu bài cuối chương thì cho học tiếp sau khi đạt điều kiện mở khóa. Nếu chưa thể làm bài đánh giá, có thể ôn và giữ nguyên bài kiểm tra. Hết A1 thì ưu tiên ôn và học tự do. Giới hạn phần ôn đề xuất, tránh bắt trả toàn bộ nợ ôn.
- **P2.** Nhận biết nghe thụ động, quảng cáo và các ngoại lệ đồng bộ phức tạp hơn. Không tự đổi ước tính theo tốc độ cá nhân.

8.5 đã triển khai kế hoạch MongoDB, kiểm phiên bản khi đổi mốc, lịch và chuỗi. Khi tải lịch, máy chủ đối chiếu lần nộp đầu của từng phần, bước finish của phần cuối và đúng lượt ôn. Màu lịch chỉ dùng giây hoạt động đã đồng bộ, không cộng số phút tự ghi hay dữ liệu cũ trên thiết bị. Chuỗi giữ đến hết hôm nay nếu hôm qua đã xong. Trước 01:00, nếu có hoạt động đã ghi đúng mã phần hôm qua thì còn cơ hội hoàn thành hôm qua. Nếu chủ động giao lại cùng phần trong kế hoạch mới trước khi nộp, kết quả thuộc ngày mới. 8.6 cần thử thêm việc mất kết nối, đổi ngày và nhiều tab trên trình duyệt thật.
