# Thời lượng hoạt động A1 · mốc 8.1

17/12/2026 · [Roadmap](./FRONTEND_ROADMAP.md) · [Bảng từng nhiệm vụ](./A1_ACTIVITY_TIMES.csv) · [Định mức chương](./A1_PROGRAM.csv)

## Đơn vị dùng để giao bài

- 14 chương, 169 buổi, 454 hoạt động chính (4–15 phút, tổng 4.710 phút). 27 buổi mốc có 54 lượt ôn × 10 phút vào +2 và +7 ngày. Tổng 5.250 phút, tức 87 giờ 30. Giữ 290 phút tự chọn riêng. Không cộng thêm kho tự do.
- Thời lượng gốc của từng buổi lấy từ giáo án. Khi một nhiệm vụ dài có hai lượt, có thể tách thành nghe ý chính rồi dò chi tiết hoặc đọc trước rồi nghe kết thúc. Các phần tách là ước tính biên tập. Giữ thứ tự, ghi chú và điều kiện xem đáp án giữa các phần. Không tách bằng cách cắt audio. IPA nằm trong lượt luyện. Cột skill là kỹ năng chính, không mô tả hết mọi thao tác.
- Dùng sessionKey ổn định, kể cả A1.1 đã xếp lại. Trong một phiên bản, không đổi số unit đã cấp. Ghép thành mã như A1.1.s1.u2. Đổi cấu trúc cần tăng phiên bản và ánh xạ tiến độ cũ. Các mã review2 và review7 gắn với buổi gốc. Mảng activities cấp chương chỉ là đối chiếu nguồn, không giao hoặc cộng lần thứ hai.
- 14 buổi mẫu có 46 nhiệm vụ gắn stepId. 14 bước finish là xác nhận cuối đã nằm trong thời lượng nhiệm vụ cuối, không giao riêng. Mốc giữa và cuối giữ nguyên phút từng kỹ năng. 155 buổi khác dùng tiêu đề hoạt động cùng hướng dẫn và tiêu chí của buổi. [Mốc 8.2](./ACTIVITY_PROGRESS.md) lưu từng phần và mở lịch ôn đủ chương. Giao bài thuộc 8.3.
- Ví dụ A1.1 buổi 1 gồm đọc biểu mẫu 10 phút, nghe giới thiệu 10 phút, điền thẻ và giới thiệu 10 phút. Người học mất 18 hay 42 phút đều hoàn thành cùng ba nhiệm vụ. Không suy ra đã học xong từ đồng hồ.

## Kho tự do

Ước tính cố định, làm tròn lên theo phút. Không điều chỉnh theo lịch sử cá nhân. Cùng một học liệu có thể có thời lượng khác khi đi kèm nhiệm vụ trong giáo án.

| Loại | Số mục | Quy ước |
| --- | ---: | --- |
| Bộ từ | 282 | 1 phút/từ mới, tính cả bộ khi mở độc lập |
| Ngữ pháp | 43 | 5 phút lý thuyết và 3 phút/5 câu |
| Đọc | 198 | 80 từ/phút ở Thư viện. Chế độ có câu hỏi cộng 3 phút/5 câu vào practiceMinutes |
| Chép chính tả | 200 | 2 phút/câu gồm nghe lại, gõ và so đáp án |
| Podcast | 8 | Một lượt đến mốc phụ đề cuối. Bảy bài có chủ đề trong Thư viện, một bài VOA trong luồng học |
| Nhạc | 239 | Một lượt đến mốc phụ đề cuối, có thể thiếu đoạn nhạc kết |
| Ôn từ và cụm riêng | Theo hàng đợi | 3 phút/10 mục, khác lượt ôn theo chương |

Có 970 mục trong các nguồn trên, không khẳng định tất cả là nội dung khác nhau hoặc đã kiểm định chất lượng. Dùng metadata ở lessons, catalog podcast và catalog nhạc cá nhân. Không đưa lời nhạc lên Git. Mốc thời gian không bảo đảm video ngoài cho phép nhúng.

## Mô phỏng lấy bài

Thử bắt đầu từ từng vị trí trong 454 hoạt động. Cộng các hoạt động kế tiếp trong cùng chương, chọn tổng gần mốc nhất, hòa thì lấy ít hơn. Đây là phép thử cách chia nhỏ nội dung, chưa xét lịch ôn, bài dở, khóa đánh giá, sở thích hay lịch sử thật.

| Mốc | Khoảng mong muốn | Nằm trong khoảng | Hết chương trước cận dưới | Khoảng cách giữa hai điểm dừng quá lớn |
| --- | --- | ---: | ---: | ---: |
| 15 | 12–18 | 201 | 18 | 235 |
| 30 | 25–35 | 432 | 22 | 0 |
| 45 | 38–52 | 405 | 49 | 0 |
| 60 | 50–70 | 391 | 63 | 0 |

246/454 hoạt động dài 10 phút. Với mốc 15, nếu chọn giữa 10 và 20 phút thì ưu tiên 10. Có thể ghép lượt ôn ngắn hợp lệ. Không tạo bài phụ bắt buộc cho đủ phút. Không coi tỷ lệ trên là dự báo tỷ lệ hoàn thành của người học.

## Đồng bộ và kiểm tra

- `npm run sync:chapters -- --simulate` kiểm giáo án, mã, thứ tự, phút, mốc ôn và mô phỏng, không ghi dữ liệu.
- `npm run sync:chapters -- --times-only --write` chỉ cập nhật units và reviewUnits cho bộ chương đã khớp giáo án. Dùng `--times-only --check` để đọc lại đối chiếu. Đồng bộ đầy đủ bằng `--write` dành cho khi phát hành lại giáo án.
- `npm run sync:free-times` xem số mục lệch sau khi đổi nội dung. Thêm `--write` để lưu, `--check` để kiểm. Nếu máy không có catalog nhạc cá nhân thì bỏ qua riêng kho này.
