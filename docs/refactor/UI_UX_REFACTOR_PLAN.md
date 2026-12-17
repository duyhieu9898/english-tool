# Checklist sửa lỗi và điểm bất tiện UI/UX

**Đang mở lại đợt chỉnh UI v1.** Checklist này lưu kết quả rà, các sửa đổi đã thực hiện và phản hồi mới. Các điểm còn ảnh hưởng đến việc mở rộng buổi học được theo dõi trong [roadmap frontend](./FRONTEND_ROADMAP.md#mốc-10--mở-rộng-học-có-hướng-dẫn-cho-155-buổi-a1).

## Nhận định từ lượt xem màn hình

- Hôm nay và Lộ trình làm rõ hành động học tiếp theo, thứ tự chương và thời lượng.
- Thư viện tập trung được nhiều nguồn học. Các chế độ nghe, đọc, nhạc, bộ từ, ngữ pháp và đã lưu vẫn cùng hệ điều hướng.
- Trang Nghe tự do có phụ đề song ngữ, phát lại câu, tốc độ, tra từ và lưu cụm tại chỗ.
- Một số màn hình học cũ còn kiểu chữ, khung và cách trình bày khác UI v1. Cài đặt còn nhãn tiếng Anh xen tiếng Việt. Tiến độ có khoảng trống lớn khi dữ liệu còn trống.
- Ảnh chụp các màn hình chính và một số bài mẫu nằm trong cuộc trò chuyện ngày 2026-12-17. Đây là quan sát desktop. Chưa xem đủ trạng thái bằng dữ liệu cá nhân đã học, chế độ tối hay điện thoại thật.

## Các vấn đề cần sửa

### P0 · Thống nhất ngôn ngữ và định dạng nội dung

**Màn hình:** Cài đặt, Ngữ pháp, Đọc và các bài học cũ còn dùng mẫu giao diện riêng.

- Cài đặt và một số màn hình đang trộn tiếng Anh với tiếng Việt theo cách chưa có quy tắc chung. Cần áp dụng định hướng English-first của sản phẩm. Dùng tiếng Việt ở nghĩa từ, bản dịch, giải thích hoặc hướng dẫn khi nó giúp người học hiểu bài.
- Xác định chính sách ngôn ngữ và phạm vi chuyển đổi trong một kế hoạch riêng trước khi sửa đồng loạt. Checklist này chỉ ghi nhận điểm giao diện đã phát hiện.
- Render nội dung Markdown đúng cách. Không để dấu `**` xuất hiện nguyên văn.
- Chuẩn hóa tiêu đề, kiểu chữ, khoảng cách, màu nhấn, viền và khung bài theo UI v1. Giữ minh họa và cấu trúc nội dung hữu ích.
- Rà các trang từ vựng, ngữ pháp, đọc và chép chính tả để tìm các mẫu cũ tương tự, không chỉ sửa riêng ảnh mẫu.

**Hoàn tất khi** giao diện áp dụng nhất quán chính sách ngôn ngữ đã thống nhất, nội dung định dạng đúng, các trang học vẫn đọc dễ trên desktop và màn hình hẹp.

### P1 · Cân lại bố cục Hôm nay trên desktop

**Màn hình:** Dashboard tại chiều rộng desktop.

- Kế hoạch hôm nay nằm ở cột trái, trong khi Chuỗi và Theo sở thích xếp thành cột bên phải. Phần dưới kế hoạch ở cột trái bị bỏ trống, làm trang lệch trọng tâm.
- Rà cách chia cột và thứ tự các thẻ để tận dụng chiều cao trang cân đối hơn, giữ kế hoạch học là nội dung chính.
- Đảm bảo bố cục xếp gọn tự nhiên trên điện thoại và không đẩy hành động học xuống quá sâu.

**Hoàn tất khi** Dashboard desktop không còn một khoảng trống lớn cạnh các thẻ đang xếp dọc; trên màn hình hẹp, kế hoạch và hành động chính vẫn xuất hiện sớm.

### P1 · Chuẩn hóa kích thước nút và ô nhập theo ngữ cảnh

**Phạm vi:** các nút, trường nhập, nút biểu tượng và vùng nhập trong toàn app.

- Kích thước điều khiển hiện không đồng đều. Nhiều nút và ô nhập lớn dù chỉ làm hành động phụ hoặc nhận câu trả lời ngắn; một số màn hình dùng nút rất nổi bật cho mọi thao tác.
- Định nghĩa các mức dùng chung theo mục đích: hành động chính, hành động phụ, điều khiển nhỏ trong thanh công cụ, trường nhập một dòng và vùng nhập nhiều dòng.
- Phân biệt nút chính bằng màu/độ nổi, không phải tăng kích thước tất cả nút. Bảo đảm vùng bấm vẫn thuận tiện trên cảm ứng.
- Rà riêng các màn hình Chép chính tả, Tra từ, Ôn từ và trang bài học để tránh vùng nhập ngắn chiếm nhiều diện tích hoặc nút phụ lấn át nội dung.

**Hoàn tất khi** cùng một loại hành động có kích thước và mức nổi nhất quán; nút chính dễ nhận biết; trường nhập vừa nội dung; thao tác cảm ứng vẫn đủ lớn và dễ bấm.

### P1 · Làm gọn Tiến độ và trạng thái chưa có dữ liệu

**Màn hình:** Tiến độ, Ôn tập, Thư viện đã lưu và các trạng thái rỗng.

- Thu gọn khoảng trống khi chưa có dữ liệu, đồng thời giữ lời giải thích ngắn và đường dẫn hành động phù hợp.
- Trình bày lịch sử bài học thử như một mục phụ gọn hơn, vẫn dễ tìm.
- Làm rõ khác biệt giữa chưa bắt đầu, đang học, đã hoàn thành, chưa đến hạn và không có dữ liệu.
- Kiểm tra nội dung dài, ngày giờ, lượt làm lại và điểm trên màn hình hẹp.

**Hoàn tất khi** người học hiểu được trạng thái hiện tại và bước tiếp theo mà không phải cuộn qua khoảng trống lớn hoặc đoán ý nghĩa nhãn.

### P2 · Rà thẻ và bộ lọc Thư viện

**Màn hình:** Nghe, Đọc, Nhạc, Bộ từ, Ngữ pháp, Đã lưu và các bộ chọn cấp độ/chủ đề.

- Thiết lập thứ bậc thị giác nhất quán cho tên bài, cấp độ, thời lượng, chủ đề và trạng thái đã học.
- Giữ rõ phân biệt giữa Nghe tự do và Chép chính tả, Đọc tự do và Có câu hỏi.
- Rà các bộ lọc trên chiều rộng nhỏ, đặc biệt khi nhiều nút nằm cùng một hàng.
- Chỉ dùng nhãn phụ và màu trạng thái khi chúng giúp chọn bài hoặc hiểu tiến độ.

**Hoàn tất khi** người học chọn được kỹ năng, chế độ và bài phù hợp; bộ lọc không bị tràn hoặc khó thao tác trên màn hình hẹp.

### P3 · Rà trải nghiệm trong bài

**Màn hình:** Bài đọc, Ngữ pháp, Bộ từ, Chép chính tả, Nghe có phụ đề và bài nhạc.

- Dùng chung thanh đầu bài, nút quay lại, Tra từ, Lưu và nghỉ, thông báo lỗi và trạng thái đang tải.
- Bảo đảm cỡ chữ, chiều rộng dòng, tương phản và vùng bấm thuận tiện cho đọc lâu hoặc thao tác cảm ứng.
- Khi không tải được nội dung, giải thích ngắn, giữ đường quay lại danh sách và nút thử lại.
- Giữ phụ đề, tốc độ, tua lại theo câu và tra từ trong luồng nghe khi nội dung hỗ trợ.

**Hoàn tất khi** các kỹ năng có cách điều khiển quen thuộc, nội dung đọc dễ theo dõi và người học luôn biết cách nghỉ hoặc quay lại.

### P4 · Kiểm tra chất lượng trên trạng thái và thiết bị

- Chụp lại Hôm nay, Lộ trình, Thư viện từng chế độ, Ôn tập, Tiến độ, Cài đặt, Tra từ và mẫu bài học sau khi sửa.
- Kiểm tra giao diện sáng/tối, dữ liệu rỗng/có dữ liệu, tải thành công/lỗi, nội dung dài và bàn phím/focus.
- Xem desktop và chiều rộng điện thoại giả lập. Đối chiếu ít nhất một phiên học nghe, một phiên đọc, một bài từ vựng và một bài ngữ pháp.
- Giữ nguyên lịch sử và nháp trong lúc kiểm tra. Không dùng nút khôi phục hoặc đặt lại dữ liệu.

**Hoàn tất khi** các màn hình trong phạm vi đạt cùng ngôn ngữ và hệ thống trình bày, không mất thao tác điều hướng, nội dung hay tiến độ đã lưu.

## Thứ tự ưu tiên đã chốt

1. Chuẩn hóa kích thước nút và input dùng chung để sửa nguyên nhân lặp trên nhiều trang. Đã hoàn tất theo [kế hoạch component](./COMPONENT_SYSTEM_PLAN.md).
2. Áp dụng chính sách English-first đã thống nhất; sửa Markdown trong Ngữ pháp để nội dung hiển thị đúng.
3. Đã cân bố cục Dashboard desktop và thu gọn Tiến độ khi chưa có dữ liệu.
4. Đã áp dụng component và token UI v1 cho Thư viện, Đọc, Ngữ pháp, Chép chính tả, Bộ từ, Nghe tự do và Nhạc. Bộ lọc và các bộ chọn trong trình phát dùng Select chung. Rà lại các trạng thái và kích thước màn hình ở bước 5.
5. Rà bộ lọc, chế độ trên màn hình hẹp, trạng thái tải/lỗi/rỗng, keyboard/focus và cập nhật ảnh sau khi sửa.

Khi bổ sung vấn đề, ghi màn hình, thao tác gây vướng và kết quả mong muốn nếu đã rõ. Đánh dấu mục đã sửa sau khi kiểm tra lại. Đây là checklist ngắn hạn, không thay thế roadmap sản phẩm hoặc giáo trình.

## Rà trên Chrome

- Đã mở Today, Curriculum, Library, Review, Progress, Settings và Look up a word ở chiều rộng desktop 1854 px và mobile giả lập 390 px. Không thấy cuộn ngang toàn trang tại hai chiều rộng này.
- Đã rà mobile với theme tối và mở một bài Ngữ pháp mẫu. Markdown in đậm hiển thị đúng. Tên bài tiếng Việt lấy từ học liệu.
- Đã lưu thời lượng mặc định từ 30 lên 45 phút qua Settings và xác nhận sau khi tải lại. Đã khôi phục cấu hình trình duyệt trước lượt rà.
- Hôm nay ban đầu chưa có kế hoạch. Đã tạo kế hoạch 30 phút, đổi sang 45 phút, xác nhận sau khi tải lại, rồi đổi về 30 phút. Kế hoạch vừa tạo vẫn tồn tại.
- Bàn phím và focus của Dialog và Select đã được kiểm tra trong pilot. Chưa rà hết học liệu, các trạng thái lỗi giả lập hoặc thiết bị thật.

### Kết quả lượt rà mục 5

Đã rà bốn bài đại diện trên Chrome ở mobile giả lập 390 px và chế độ tối: Writing Good Git Commit Messages, The Four Seasons, This/That/These/Those và Arts & Music. Đã mở câu hỏi Đọc và Ngữ pháp, đổi tốc độ Chép chính tả và lật thẻ Từ vựng bằng Space. Không thấy tràn ngang toàn trang ở các bài này.

Dùng phản hồi API mô phỏng trong tab Chrome để xác nhận trạng thái tải, lỗi kèm nút thử lại và nội dung rỗng ở cả bốn màn hình. Đã sửa lỗi khi bài Chép chính tả không có câu, bộ từ rỗng hiện nhầm là hoàn thành và nhãn bắt đầu quiz khi bài không có câu hỏi. Đã loại mặt thẻ ẩn khỏi thứ tự Tab và cập nhật điều kiện chặn phím tắt khi Dialog đang mở.

Đã thực hiện lượt rà đại diện. Phạm vi là các màn hình chính và bài mẫu, với mobile giả lập thay cho thiết bị thật.
