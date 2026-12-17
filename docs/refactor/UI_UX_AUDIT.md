# Kiểm định UI/UX · LingoMe và A1 v1.2

16/12/2026 · [Giáo trình](./A1_PROGRAM.md) · [Buổi học A1.1](./A1_1_LESSON_PLAN.md) · [Học tự do](./FREE_LISTENING_READING.md) · [Roadmap](./PLAN.md)

**Ưu tiên đầu tiên là giúp người học đi hết một buổi nhiều hoạt động và quay lại đúng chỗ.** App đã có nhiều công cụ luyện riêng tốt. Hiện người học phải tự làm công việc của giáo án — chọn bài, tìm đúng đoạn, đổi kỹ năng, nhớ kết quả rồi quyết định ôn gì. Đổi màu hoặc đưa thêm 14 thẻ chương lên Dashboard vẫn để lại các khó khăn này.

## Phạm vi và độ tin cậy

- Mở app local qua MCP Chrome, hồ sơ đang dùng, desktop 1854 × 871 và giả lập màn hình hẹp 390 × 844. Đã xem 19/20 mẫu đường dẫn trong [App](../../src/App.tsx), lấy mẫu nội dung A1 tại các trang động. Có trang mở trực tiếp bằng URL để kiểm tra khả năng tìm thấy từ giao diện.
- Trang đọc được giao cần nhiệm vụ hợp lệ. Chỉ đối chiếu [mã trang](../../src/pages/learning/AssignedReadingPage.tsx) và mã xử lý kết quả. Không nộp bài, đánh dấu thuộc, đổi thiết lập, phục hồi hoặc xóa dữ liệu. Chưa kiểm chứng toàn bộ 169 buổi, lỗi mạng, chất lượng phát âm thanh, chế độ tối, trình đọc màn hình, bàn phím ảo hay điện thoại thật. Các tình huống nghiệm thu bên dưới là đề xuất.
- Ảnh cục bộ ngoài Git có dữ liệu cá nhân trong thư mục ui-audit.local ở gốc dự án. Các số đếm trên Dashboard phụ thuộc hồ sơ. Các số đo chiều dài là tại thời điểm kiểm tra.

## Bốn điểm dễ khiến người học đi sai hướng

| Khi người học muốn | App đang làm | Hệ quả và quyết định |
|---|---|---|
| Bắt đầu A1 | Hôm nay ghi A1 · Nơi ở, giao nghe Hello, I’m Anna! rồi đọc My Cozy Home. Ngay dưới lại mời tiếp tục Academic Skills 16/16 và ôn 32 từ. | Hai học liệu lần lượt thuộc A1.1 buổi 6 và A1.4 buổi 1. Thay hàng đợi thử bằng đúng thứ tự phiên bản. Chỉ có một nút chính dẫn vào bước cần làm. |
| Nghe hiểu | Vào Listening → A1 chủ yếu gặp Listen and type. Nghe theo chủ đề nằm ở nhánh khác. | Gõ sai chính tả có thể che mất việc đã hiểu. Mở bằng tình huống và một ý cần nghe. Chuyển chép chính tả vào luyện thêm. |
| Học 30 phút rồi nghỉ | Settings đặt số từ. Người học mở Review là vào ngay câu 1/32, thiếu dự toán và điểm dừng. | Hiện thời gian còn lại, cho dừng giữa buổi. Ví dụ có 10 phút ôn theo chương thì gợi ý 20 phút học tiếp. Học xong sớm được kết thúc. |
| Biết mình tiến bộ ở đâu | 233 từ đã học, 62 đã thuộc, 17 ngày hoạt động và số module hoàn thành. | Chưa trả lời được “mình có nghe được số điện thoại khi chưa xem chữ?”. Bổ sung kết quả theo tình huống và mức trợ giúp. Giữ thống kê cũ ở phần chi tiết. |

## Quyết định theo màn hình

“Bỏ” dưới đây chỉ áp dụng cho cách trình bày hoặc hành vi trong luồng chính. Giữ dữ liệu gốc, lịch sử và quyền mở kho cũ.

| Màn hình | Giữ | Sửa hoặc bỏ khỏi luồng chính | Xây thêm |
|---|---|---|---|
| Điều hướng desktop và mobile | Sidebar, thanh dưới, truy cập nhanh nghe | Mobile có Vocab, Listen, Home, Review, Menu, đọc ít nổi bật. Bỏ bước chọn cấp mỗi lần học tiếp. | Hôm nay · Lộ trình · Thư viện · Ôn · Tiến độ. Đặt Nghe ngay và Đọc ngay trên Hôm nay, tìm kiếm và cài đặt ở đầu trang. |
| Dashboard / | Thẻ Hôm nay, buổi dở, số buổi tuần này, đường vào nghe tự do | Gộp hai lời mời ôn. Đổi Resume 16/16 thành Ôn lại khi đã xong. Hạ streak, Boss Battle và thẻ thành tích xuống dưới. | Hiện chương, mục tiêu đời thường, bước kế tiếp, phút dự kiến, thời gian có hôm nay. Khi hết buổi cho nghỉ hoặc học tiếp. |
| Bốn trang chọn cấp và bốn danh sách theo cấp | Kho A1–C1, trạng thái đã học, thử lại khi tải lỗi | Bỏ World/Stage làm thứ tự giáo trình. 60 bộ từ, 10 bài ngữ pháp, 40 bài đọc, 40 bài nghe A1 là số lượng trong kho. Tránh đưa toàn bộ vào lộ trình. | Lọc theo chủ đề, thời gian, cấp, nguồn, đã học. Trở lại đúng vị trí cuộn. Gắn “Dùng trong A1.x” khi khớp đoạn và nhiệm vụ. |
| Thẻ từ /vocabulary/a1/30 | Lật thẻ, phát âm, ví dụ, phím Space | Continue và Remembered chưa giải thích khác nhau thế nào. Nút thứ hai mờ giống bị khóa. Academic Skills đứng đầu kho dễ bị hiểu là buổi nhập môn. | Trong buổi cho chọn 3–5 cụm cần ôn khi giáo án yêu cầu. Hiện rõ “Cần ôn” và “Đã nhớ”, nghe lại IPA ngắn, quay về bước đang học. |
| Ngữ pháp /grammar/a1/a1-to-be-present | Giải thích tiếng Việt, ví dụ và luyện tập | Danh sách mở đầu bằng There is/are. Không lấy thứ tự kho để dạy. Trên mobile nút Practice ở khoảng y=1561. | Từ buổi học mở thẳng mẫu câu cần hiểu, có nút thử ngay và mở rộng lý thuyết. Rà nguồn cho quá khứ và going to ở A1.11–12 vì chưa thấy bài riêng trong 10 bài. |
| Đọc /reading/a1/a1-reading-9 | Chữ dễ đọc, dịch theo yêu cầu, phát âm | My Cozy Home hiện cả phần đồ ăn, vườn và Max. Nút quiz ở khoảng y=1977. Tránh tự động gắn quiz toàn bài cho trích đoạn. | A1.4 buổi 1 chỉ mở phần tả phòng đã chọn, ghép vật với phòng rồi chuyển sang ELLLO. Cho mở toàn bài khi đọc tự do. |
| Đọc được giao /learning/reading/:taskId | Về Hôm nay, bản nháp, điểm lần đầu, xem lại từng lượt, dịch khi xem lại theo mã nguồn | Đổi đích quay về thành đúng buổi và bước. Phân biệt tự kiểm với luyện có gợi ý. | Dùng chung phần xem lại kết quả cho nhiệm vụ trong app và kết quả tự ghi có nhãn nguồn. |
| Nghe chép chính tả /listening/a1/a1-listening-1 | Nghe lại, chỉnh tốc độ, hé từ, nhập câu | Bỏ yêu cầu gõ đúng làm điều kiện qua bài nghe hiểu. Ẩn mẹo bàn phím máy tính trên màn hình cảm ứng nếu không phù hợp. | Chọn đoạn khó để chép sau khi nghe ý chính. Tách phản hồi nghe sai và viết sai. |
| Nghe theo chủ đề /listening/podcasts | Phụ đề Anh–Việt đồng bộ, tua theo câu, tra từ, nhãn giọng, chọn chủ đề | Mở truyện vẫn thấy danh sách trước máy phát. The Little Red Key lộ phần kết trong lời thoại. | Đưa máy phát lên đầu khi đã chọn. A1.5 buổi 4 cho đọc 5 câu đầu, dừng khoảng 00:15 để đoán, sau đó mở tiếp. Cho tự chọn phụ đề trong nghe tự do. |
| /review và /review/general | Điền từ theo ngữ cảnh, ôn cách quãng, thử thách 20 câu tùy thích | “I already mastered this” gọi xóa tiến độ từ rồi sang câu khác. Làm rõ tác dụng, có hoàn tác. Đưa Boss Battle về luyện thêm. | Xem trước số lượng, phút, chọn lượt ngắn. Tách ôn từ và ôn tình huống +2/+7, tránh tính giờ hai lần. |
| /progress | Lịch hoạt động, lịch sử, mức nhớ từ, số bài | Ghi rõ Levels 1–5 là mức nhớ. Số đã thuộc hiện suy ra từ chênh lệch số từ, cần ghi rõ định nghĩa. | Xem 14 chương, buổi dở, phút thực và ước tính, kết quả nghe/đọc lần đầu có hay không trợ giúp, xu hướng theo tình huống. |
| /search | Tra Anh–Việt và phát âm trong kho 5.601 từ | Có URL nhưng chưa tìm thấy đường vào từ menu chính. | Mở tra cứu ngay trong bài, giữ vị trí đọc hoặc mốc nghe khi đóng. |
| /settings | Giao diện, âm thanh, xuất và khôi phục dữ liệu, xác nhận xóa | Theo mã, đổi theme/âm thanh có thể lưu kèm mục tiêu đang sửa. Tách thao tác lưu, báo lỗi rõ. Chuyển số từ thành mục tiêu phụ. | Đặt phút mặc định có thể đổi từng ngày, cách hiện phụ đề, tùy chọn nghe thêm. Kiểm tra phạm vi sao lưu gồm cả tiến độ mới trước chuyển đổi. |

## Trải nghiệm cần xây

### Hôm nay → A1 → chương → buổi → kết quả

Người quay lại đi thẳng vào bước dở từ Hôm nay. Lộ trình dành cho lúc muốn xem toàn cảnh hoặc chọn lại. A1 có 14 chương, 169 buổi, 87 giờ 30 chính đã gồm 9 giờ ôn, 4 giờ 50 tự chọn. Hiện ước tính ngay ở từng chương và buổi. Không suy ra ngày phải hoàn thành. A2–B2 chỉ hiển thị mức chuẩn bị thực tế.

Ví dụ màn hình đầu cho người mới, dựa trên A1.1 buổi 1. Cách nhóm bước dưới đây là đề xuất giao diện.

> **Hôm nay · 30 phút**　Đổi thời gian  
> A1.1 Làm quen · Buổi 1/10 · Đọc hồ sơ  
> Mình có thể tìm tên và thông tin liên lạc trên biểu mẫu.  
> **[Mở biểu mẫu British Council ↗]**  
> Tiếp theo · Nghe lời giới thiệu VOA → Điền tên giả và tự giới thiệu → Tự kiểm  
> Nghe tự do　Đọc tự do

1. Trước khi ra ngoài, hiển thị việc cần tìm và lưu bước hiện tại. Quay về thấy “Ghi kết quả” cùng “Mở lại bài”. Có lối báo liên kết hỏng hoặc để sau. Mở liên kết chưa đủ để tính hoàn thành.
2. Ghi đúng/tổng nếu nguồn có chấm, trường còn nhầm và cụm muốn ôn. Khi thiếu điểm, cho ghi mức hiểu hoặc để trống. Phân biệt tự ghi với app chấm.
3. Chuyển sang đúng đoạn VOA, cho viết một dòng và tự nói. A1.1 buổi 2 tích hợp 2 phút IPA ngay trong bài. Giữ viết nháp, tự đối chiếu mẫu. Nói được phép tự đánh giá, không bắt buộc mic. Khi bổ sung Azure Speech cho xem/sửa bản nhận dạng trước phản hồi, có đường tiếp tục khi hết quota. Tránh suy diễn lỗi phát âm từ chữ nhận dạng.
4. Kết thúc bằng kết quả lần đầu, hỗ trợ đã dùng, phút thực có thể sửa và hai phản hồi tùy chọn về độ khó, hứng thú. Hỏi thêm nguyên nhân chỉ khi cần. Ưu tiên từ và mẫu câu hay gặp ở đầu cấp, tăng gợi ý nghe theo phản hồi.
5. Buổi 10 là tự kiểm. Tách điểm đọc và nghe, tối đa hai lượt nghe trước khi xem chữ theo giáo án. Nếu đã gặp bài thì ghi ôn. Áp dụng quy tắc từng bài cho A1.7 buổi 15 và A1.14 buổi 12, giữ điểm đầu khi làm lại. Lỗi nghe dữ kiện chỉ ghi một lần, tách khỏi khả năng diễn đạt.

### Thư viện tự do

- Hai cửa Nghe và Đọc cùng cấp. Hiện tiếp tục gần đây, truyện ngắn, hội thoại người lớn, bài hát, kiến thức theo sở thích. Chọn theo độ khó cảm nhận, thời lượng thật, giọng và phụ đề. Nút “Dễ hơn”, “Thêm bài tương tự”, “Lưu lại” hữu ích hơn điểm sau mỗi bài.
- Mở ngay cả khi chưa xong buổi hoặc còn từ đến hạn. Không ép quiz, không lọc theo 224 mục ưu tiên, không cộng vào 87 giờ 30. Có thể tự lưu cụm hay. Đánh dấu nội dung đã gặp nếu dùng lại trong tự kiểm.
- Kho bài hát có danh mục riêng, chưa thấy lối vào trong app. Chỉ hiện khả năng nghe và phụ đề đã xác minh từng nguồn. Dùng liên kết gốc khi cần. Với kho AI cũ, gắn nguồn và trạng thái duyệt, chỉ đề xuất chính thức những đoạn đã chọn.

## Hiển thị, thao tác và khả năng tiếp cận

- Giữ nét nhận diện xanh chanh, viền đậm và nút phát lớn. Dành sắc nổi bật nhất cho hành động kế tiếp. Giảm bóng, chữ nghiêng in hoa, khoảng trống trên thẻ phụ. Dùng tiếng Việt nhất quán cho điều hướng A1, giữ tiếng Anh trong học liệu. Thay Retreat bằng “Về buổi học” hoặc “Về thư viện” theo nơi mở.
- Ở 390 × 844, kho từ A1 dài khoảng 13.740 px. Mở truyện đã chọn vẫn đặt tiêu đề gần y=736 và máy phát khoảng y=989. Ưu tiên đưa hành động chính vào màn hình đầu, thu gọn danh sách, chừa khoảng cho thanh dưới.
- Một số liên kết Hôm nay cao khoảng 20 px. Nhắm vùng chạm 44 × 44 cho thao tác chính. Rà nhãn nút chỉ có biểu tượng ở đọc, phát lại và Settings. Kiểm tra focus, tương phản chữ mờ, thao tác bàn phím, trạng thái đang lưu/lỗi và nút khi bàn phím ảo bật. Biểu tượng React Query che một phần Menu ở bản dev, cần kiểm tra riêng bản phát hành.

## Dữ liệu và API cần hỗ trợ

[API học tập](../../backend/routes/learning.js) lấy thứ tự từ [curriculumPilot](../../backend/services/learningContent.js). [TodayPlanCard](../../src/pages/learning/TodayPlanCard.tsx) phân nhánh đọc hoặc nghe. Thêm một loại hoạt động vào dữ liệu hiện chưa đủ để mở đúng màn hình.

| Nhu cầu | Thay đổi đề nghị |
|---|---|
| Duyệt và tiếp tục | Đọc curriculumChapters theo phiên bản, trả thứ tự hiển thị riêng với ID ổn định. Cung cấp tóm tắt chương, buổi, bước hiện tại và kế tiếp. Đặc biệt kiểm tra A1.1 đã đổi thứ tự. |
| Mở đúng nhiệm vụ | Đối chiếu hướng dẫn và tự kiểm với từng nguồn. Chuẩn hóa loại bước, mục đích, thứ tự, đoạn văn/mốc audio, chế độ gợi ý, đích quay về. Một nguồn có thể dùng nhiều lần. Giữ tổng phút ở cấp buổi khi chưa có phút riêng. |
| Ghi và phục hồi | Lưu theo hồ sơ, phiên bản, buổi, bước và lượt. Phân biệt dở, hoãn, hoàn thành và ôn. Thử gửi lại không tạo bản ghi trùng. Giữ lịch sử pilot riêng, chỉ đối chiếu phần tương đương, tránh tự công nhận cả buổi. |
| Đo và điều chỉnh | Lưu điểm đầu, lần thử sau, nguồn điểm, trợ giúp, số lượt nghe, phút thật và phản hồi. Tạo lịch từ ngày hoàn thành thực tế của 27 nhóm mốc. Tách thời gian tự do, tự chọn và chính. |

## Thứ tự triển khai và tiêu chí nghiệm thu

| Ưu tiên | Phạm vi | Điều kiện kiểm tra |
|---|---|---|
| P0 · học trọn A1.1 | Hôm nay, khung lộ trình 14 chương, 10 buổi đầu, trình tự hoạt động, liên kết ngoài, tự ghi, viết/nói đơn giản, ôn và kết quả tối thiểu | Hồ sơ mới vào đúng biểu mẫu. Hồ sơ cũ còn lịch sử. Thử tải lại giữa buổi 1, nghỉ qua ngày, học hai buổi một ngày, gửi lại khi mất mạng, ôn +2/+7, tự kiểm buổi 10. Nghe đọc tự do vẫn mở được. |
| P1 · trước khi mở toàn A1 | Kho có bộ lọc, trình nghe/đọc theo đoạn, tiến độ theo kỹ năng, mục tiêu phút, truy cập và bố cục mobile, hai mốc đánh giá | Kiểm tra R18, điểm dừng truyện, phân biệt hai đoạn chung URL, mốc giữa và cuối cấp. Kiểm tra điện thoại thật, bàn phím, chế độ tối, lỗi nguồn ngoài, sao lưu và khôi phục. |
| P2 · sau phản hồi thực | Cá nhân hóa gợi ý, tích hợp bài hát sâu hơn, nhận dạng lời nói, phân tích dài hạn | So phút thật với dự toán, xem tỷ lệ tự quay lại nghe đọc và mức hiểu lần đầu trước khi ưu tiên thêm tính năng. |

**Quyết định đề xuất** — chạy thử một vòng hoàn chỉnh từ A1.1 buổi 1 đến lúc quay lại ngày hôm sau trước, sau đó mở đủ 10 buổi. Đây là cách kiểm tra sớm nhất liệu người học có cần tự tìm bài và tự nhớ bước tiếp theo hay không.
