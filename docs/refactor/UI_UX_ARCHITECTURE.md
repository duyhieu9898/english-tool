# LingoMe · Kiến trúc trải nghiệm A1

Bản đề xuất 01, 16/12/2026 · [14 wireframe](./LINGOME_WIREFRAMES.pdf) · [Kiểm định UI](./UI_UX_AUDIT.md) · [A1 v1.2](./A1_PROGRAM.md) · [Nguồn đã khảo sát](./CONTENT_SOURCE_INVENTORY.md) · [Router và menu sau mốc 8.6](./ROUTER_MENU.md)

## Quyết định thiết kế

Mở app để làm tiếp một việc cụ thể hoặc tìm thứ mình muốn nghe, đọc. Hai việc có vị trí nhớ độc lập. Ví dụ, sáng dừng ở bài đánh vần tên, tối nghe nửa truyện. Sáng hôm sau **Tiếp tục học** mở bài đánh vần, **Nghe tiếp** mở đúng giây của truyện. Kể cả khi hai nơi dùng chung một tệp audio, mỗi nơi giữ điểm dừng và thiết lập phụ đề riêng. Chỉ ghi chung dấu hiệu đã gặp nội dung để tự kiểm trung thực.

Bản đầu dự kiến chia trang chủ theo kỹ năng. Khi thử đặt buổi Đọc hồ sơ vào đó, người học lại phải chọn giữa Đọc và Nghe dù buổi này cần cả hai. Bản vẽ vì vậy đặt mục tiêu đời thường lên trước. Các công cụ theo kỹ năng vẫn có mặt trong Thư viện.

## Sơ đồ và quy tắc quay lại

| Điểm vào | Phân cấp | Khi quay lại |
|---|---|---|
| Hôm nay | Thời gian có thể học → hoạt động kế tiếp → kết quả → nghỉ hoặc tiếp tục | Bỏ qua các tầng đã chọn. Hồ sơ mới bắt đầu A1.1 buổi 1. Nếu còn lịch sử thử, cho xem lại và chọn điểm bắt đầu. Nếu cần đặt lại dữ liệu, mở A1.1 buổi 1 theo [roadmap](./FRONTEND_ROADMAP.md). |
| Lộ trình | A1 → 14 chương → 169 buổi → hoạt động → tự kiểm | Giữ chương đang xem và bước đang học riêng. Xem trước chương khác không làm mất chỗ. A2–B2 ghi rõ phạm vi đã soạn. |
| Thư viện | Nghe, đọc, nhạc, bộ từ → lọc → mở nội dung. Luyện thêm gồm ngữ pháp, chép chính tả, thử thách | Nhớ bộ lọc và vị trí cuộn. Mở bài đã lưu vào thẳng nội dung. |
| Ôn tập | Mốc +2/+7 → chọn lượt hoặc dời. Từ đến hạn → chọn số từ → ôn | Sau một lượt trở về nơi đã gọi. Không tự mở tiếp cả hàng đợi. |
| Tiến độ | Chương → tình huống → từng lượt → phần cần luyện | Xem lại không ghi đè điểm đầu. Thời gian nghe đọc tự do nằm riêng. |
| Tiện ích | Tra từ, cài đặt, trợ giúp nguồn ngoài | Mở bên cạnh bài trên máy tính, bảng kéo từ dưới trên điện thoại. Đóng trả tiêu điểm về đúng từ hoặc nút vừa bấm. |

Thanh ngang trên máy tính và thanh dưới trên điện thoại dùng cùng thứ tự. Trong buổi học trên điện thoại, thay thanh dưới bằng thao tác của bước hiện tại. Luôn có đường về buổi và Lưu và nghỉ. Điều hướng ra khỏi buổi trên máy tính cũng lưu nháp.

## Cách xem sáu trang PDF

Các khung là tình huống độc lập, số liệu minh họa. Số ở chân trang có liên kết chuyển trang. Các nút trong khung là bản vẽ tĩnh.

| Trang | Tình huống cần đánh giá |
|---|---|
| 1 | Desktop, bắt đầu A1 dù đã từng nghe truyện tự do. Nghe và đọc hiện cạnh buổi chính. |
| 2 | Desktop, A1.5 buổi 4. Đọc năm câu, dừng ở 00:15, dự đoán rồi nghe tiếp. Ẩn mọi câu phía sau, kể cả bản dịch. |
| 3 | Mobile, ba điểm vào cùng buổi 4. Từ Hôm nay đến hoạt động dở chỉ cần một lần chạm. |
| 4 | Mobile, ba thời điểm của A1.1 buổi 1. Sau khi tự ghi điểm, bước 2 mở VOA. Bước 3 cho viết và nói. Bước 4 ở trang 6. |
| 5 | Mobile, chọn truyện, nghe từng câu, đọc và tra cụm. Đoạn minh họa bố cục không đưa vào giáo trình. |
| 6 | Mobile, kết thúc buổi, ôn sau một mốc và xem tiến bộ. Phản hồi độ khó, hứng thú đều có thể bỏ qua. |

## Một không gian học dùng chung

- **Đầu bước** hiện việc cần làm, nguồn, loại giọng hoặc đoạn cần đọc và bước hiện tại. **Vùng chính** dành cho nội dung. **Cuối bước** là hành động có tên cụ thể như “Lưu và nghe VOA”. Khi chỉ xem lại, thay nút hoàn thành bằng “Về kết quả”.
- **Từ và ngữ pháp** mở ngay tại câu đang dùng. Với hình có thể tương tác, nghe rồi chọn vật, sau đó mới hiện từ và cụm. Nếu thiếu tranh, dùng câu gốc và audio có sẵn. Cho nghe chậm, mở IPA, xem một mẫu câu và thử lại. Bộ 224 mục làm căn cứ gợi ý ôn. Không giới hạn bài đọc bằng danh sách này.
- **Nghe và đọc** dùng cùng trình phát, trình đọc cho cả hai chế độ. Trong bài học, lấy quy tắc theo nhiệm vụ, chẳng hạn A1.4 buổi 1 chỉ đưa trích đoạn R18 và ghép đồ với phòng. Trong thư viện, mở toàn bài. Chép thử một câu luôn có đường quay lại đúng giây. Với bài hát, chỉ bật lời đồng bộ khi nguồn hỗ trợ, nếu không dẫn sang nguồn.
- **Viết và nói** bắt đầu bằng một ô nháp và một lời mời tự nói. Có mẫu đối chiếu sau khi thử. Nếu về sau dùng Azure, bật mic theo yêu cầu, cho sửa bản nhận dạng, ưu tiên phản hồi lỗi cản trở hiểu. Khi hết hạn mức hoặc từ chối mic, vẫn tiếp tục tự luyện.
- **Tự kiểm** lưu riêng lần đầu, số lượt nghe, trợ giúp và trạng thái đã gặp. A1.1 buổi 10 cho nghe tối đa hai lần trước khi xem chữ. A1.7 buổi 15 và A1.14 buổi 12 tách kỹ năng và giữ điều kiện từng đề. Kết quả tự ghi, tự đánh giá và app chấm có nhãn khác nhau. Không suy ra cấp CEFR từ số buổi.

## Các tình huống dễ bỏ sót

| Tình huống | Hành vi đề xuất |
|---|---|
| Có 30 phút và một mốc ôn | Gợi ý 10 phút ôn, 20 phút cho bài dở. Cho đảo thứ tự, đổi phút hoặc nghỉ. Nếu nhiệm vụ dài, gợi ý dừng ở ranh giới bước. Không tự cắt bài kiểm tra. |
| Vắng vài ngày | Mở lại đúng bước, gộp lời nhắc ôn. Tính +2/+7 từ ngày hoàn thành mốc, không cộng trùng vào 87 giờ 30 chính. Tự chọn 4 giờ 50 và tự do tách riêng. |
| Trang ngoài không mở được | Lưu trước khi chuyển tab. Khi về cho mở lại, báo lỗi, đánh dấu để sau hoặc chọn nguồn thay thế đã duyệt. Giữ trạng thái chờ nếu chưa có kết quả. |
| Mất mạng, đóng tab, gửi hai lần | Phân biệt “Đã lưu trên máy”, “Đang đồng bộ” và “Đã lưu”. Giữ nháp khi lỗi. Lần gửi lại của cùng lượt không tạo thêm điểm hay mốc ôn. |
| Chưa có lịch sử | Hiện mục tiêu đầu tiên và một truyện ngắn. Thay biểu đồ trống bằng ví dụ kết quả sẽ được ghi. |
| Truyện đã gặp xuất hiện trong tự kiểm | Báo trước, cho ghi là ôn hoặc chọn bài tương đương đã duyệt. Không tính là lần đầu gặp. |
| Nghe quá khó hoặc quá dễ | Cho đổi tốc độ, bật chữ hoặc chọn bài khác. Dùng phản hồi để thay đổi đề xuất tự do trước. Chỉ đổi trọng tâm giáo trình khi người học đồng ý. |

## Ý tưởng từ app khác

Đã xem lại qua Chrome ngày 16/12, kết hợp ghi chép bài mẫu trước đây. Đây là lựa chọn thiết kế cho LingoMe.

| Nguồn | Quan sát và cách áp dụng |
|---|---|
| [Vietglot A1.1](https://vietglot.com/bai/a1-1-1) | Nghe câu và nhìn vùng sáng trong tranh. Dùng lại chính căn phòng trong bài đọc để ôn đồ vật, nếu có hình phù hợp. |
| [LyrLoop](https://lyrloop.com/) | Resume theo giây, thư viện bài hát. Mẫu đã khảo sát có song ngữ theo dòng. Đưa nút nghe tiếp lên Hôm nay và cho chọn nghe lại một câu. |
| [Luyện Từ](https://luyentu.com/home) | Lối tắt tới bộ từ và luyện tập. Đặt bộ cá nhân ngay trong Thư viện, cho lưu cụm từ nội dung đang xem. |
| [Bovit1](https://bovit1-ielts.vercel.app/) | Tách luyện nghe chép, thi và kỹ năng. Dùng điều khiển chậm, nghe lại, gợi ý của mẫu chép câu ở chế độ luyện sâu. |
| [Lingoland](https://english.lingolandedu.com/) | Chrome chưa đọc được màn hình bài học. Chưa dùng làm căn cứ cho tương tác cụ thể. |

## Quy ước hình ảnh và kiểm thử

- Nền trắng #FFFFFF, chữ xanh mực #182F44, liên kết #2449BA, hành động chính #CBF477, câu đang nghe #D4F4EF, nền phụ #EDF2FF. Dùng Noto Sans hỗ trợ dấu Việt. Tiêu đề mobile 28, nội dung 16–20, đoạn đọc 20–22, căn trái. Dạng sóng trong PDF chỉ minh họa vị trí.
- Desktop đặt nội dung bên trái, hướng dẫn bên phải. Khi thiếu chỗ, xếp nhiệm vụ trước nội dung, giữ nút phát trong màn hình đầu. Thử ở 320, 390, 768 và 1440 px. Vùng chạm tối thiểu đề xuất 44 px, trạng thái có chữ, focus rõ, hỗ trợ tăng cỡ chữ và tắt tự cuộn.
- Kiểm thử bản tương tác sau này bằng năm việc. Bắt đầu A1.1, quay lại sau liên kết ngoài, dừng rồi học tiếp hôm sau, nghe tự do mà vẫn giữ bài dở, phân biệt kết quả lần đầu và sau hỗ trợ. Quan sát người học có tự tìm được bước tiếp theo, có mất dữ liệu hoặc bị lộ đáp án không.
