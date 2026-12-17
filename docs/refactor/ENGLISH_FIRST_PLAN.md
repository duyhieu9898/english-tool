# Kế hoạch English-first cho giao diện và nội dung học

Cập nhật ngày **2026-12-17**. Đây là kế hoạch riêng cho quy tắc ngôn ngữ xuyên suốt LingoMe. Checklist sửa lỗi UI/UX tạm thời chỉ ghi các chỗ phát hiện chưa theo quy tắc; kế hoạch này quyết định cách xử lý chung trước khi sửa hàng loạt.

## Mục tiêu

Mặc định web dùng tiếng Anh. Tiếng Việt chỉ xuất hiện ở những chỗ có tác dụng hỗ trợ người học hiểu nghĩa, phân biệt cấu trúc hoặc làm theo hướng dẫn cần thiết. Thiết kế hướng đến đọc hiểu và nghe hiểu, không buộc người mới phải tự đoán mọi thứ bằng tiếng Anh.

## Quy tắc ngôn ngữ

| Loại nội dung | Ngôn ngữ mặc định | Khi dùng tiếng Việt |
|---|---|---|
| Menu, điều hướng, tên trang, nút, bộ lọc, cài đặt | Tiếng Anh | Không dùng, trừ khi có lý do hỗ trợ tiếp cận đã xác định |
| Tải, lưu, lỗi, xác nhận và trạng thái hệ thống | Tiếng Anh | Chỉ thêm bản dịch nếu nội dung lỗi ảnh hưởng trực tiếp tới việc hoàn thành và câu tiếng Anh không đủ rõ |
| Hướng dẫn học | Tiếng Anh ngắn, câu đơn giản | Kèm chú giải Việt ngắn khi nhiệm vụ mới hoặc có thể bị hiểu sai |
| Từ vựng | Từ và ví dụ tiếng Anh | Nghĩa tiếng Việt, phát âm và loại từ được hiện như hỗ trợ học |
| Ngữ pháp | Mẫu câu và ví dụ tiếng Anh | Giải thích đối chiếu tiếng Việt khi giúp hiểu một khác biệt quan trọng |
| Đọc và nghe | Nội dung gốc tiếng Anh | Bản dịch/phụ đề Việt tùy chọn, không thay thế nội dung tiếng Anh |
| Viết và nói | Đề bài tiếng Anh | Có thể thêm diễn giải ngắn bằng tiếng Việt ở A1–A2 nếu thiếu nó sẽ cản trở thực hành |
| Hệ thống ngày giờ, tên riêng, mã và nguồn gốc học liệu | Theo dạng dữ liệu hoặc tên gốc | Không dịch các tên riêng hay tên tài liệu |

Không dịch từng câu máy móc. Ưu tiên câu tiếng Anh tự nhiên, dễ hiểu theo cấp độ. Không dùng tiếng Việt để làm giao diện song ngữ toàn diện khi chỉ cần một chú giải ngắn.

## Phạm vi rà soát

1. Điều hướng chung, Hôm nay, Lộ trình, Thư viện, Ôn tập, Tiến độ, Tra từ và Cài đặt.
2. Trạng thái tải, lỗi, xác nhận, thông báo rỗng, biểu đồ và lịch.
3. Bài từ vựng, ngữ pháp, đọc, nghe, chép chính tả, nhạc và các bài có hướng dẫn.
4. Phụ đề, bản dịch, nghĩa từ, hướng dẫn và dữ liệu học liệu. Phân biệt chuỗi giao diện với nội dung được lưu hoặc lấy từ nguồn.
5. Nội dung hiển thị trên chiều rộng hẹp, chữ hỗ trợ bằng screen reader và tên truy cập.

## Các bước triển khai

### 1. Kiểm kê chuỗi hiện có

- Rà chuỗi nhìn thấy được trong giao diện và nhóm theo chức năng, màn hình và nguồn dữ liệu.
- Đánh dấu chuỗi tiếng Việt, tiếng Anh, chuỗi trộn ngôn ngữ, Markdown hiện nguyên dấu và nội dung học liệu không thuộc quyền chỉnh sửa của giao diện.
- Lập bảng ánh xạ chuỗi cũ sang tiếng Anh thống nhất. Ưu tiên dùng tên gọi phổ biến và câu ngắn.

**Đầu ra:** danh mục chuỗi có vị trí trong mã hoặc dữ liệu, mức ưu tiên và cách xử lý dự kiến.

### 2. Chuẩn hóa từ vựng giao diện

- Chốt cách gọi nhất quán cho năm mục điều hướng, các hành động, tiến độ, hoàn tất, lượt ôn, lỗi và thời lượng.
- Việt hóa không còn là tiêu chí nghiệm thu. Tiêu chí là English-first, tự nhiên và dễ hiểu.
- Tách nhãn giao diện khỏi nội dung bài học để sau này sửa một nhóm mà không vô tình đổi nhóm còn lại.

**Đầu ra:** bảng thuật ngữ giao diện dùng chung.

### 3. Chuyển giao diện chính

- Chuyển menu, Hôm nay, Lộ trình, Thư viện, Ôn tập, Tiến độ, Cài đặt và thông báo hệ thống sang tiếng Anh.
- Giữ đúng tên chương trình, cấp độ, tên riêng và học liệu.
- Với nơi cần hỗ trợ tiếng Việt, ghi rõ mục tiêu học và cách hiển thị. Ví dụ nghĩa từ hoặc nút bật bản dịch.

**Đầu ra:** luồng điều hướng và trạng thái hệ thống dùng tiếng Anh nhất quán.

### 4. Chuẩn hóa bài học

- Sửa lỗi định dạng Markdown và kiểu tiêu đề trước khi dịch lại nội dung.
- Rà từng kỹ năng theo nguyên tắc ở bảng trên. Không dịch toàn bộ học liệu hoặc sinh lại nội dung chỉ để đổi nhãn.
- Giữ bản dịch/phụ đề tiếng Việt dưới dạng hỗ trợ có thể bật/tắt nếu học liệu hiện có cho phép.
- Kiểm tra hướng dẫn có đủ rõ cho trình độ A1 và không buộc người học viết/nói quá khả năng mục tiêu.

**Đầu ra:** bài học dùng tiếng Anh làm nội dung chính, tiếng Việt xuất hiện có chủ đích.

### 5. Xác minh và duy trì

- Rà các màn hình ở trạng thái rỗng, tải, lỗi, đã học và đang học.
- Kiểm tra tên truy cập, thông báo screen reader và nhãn điều khiển theo cùng quy tắc.
- Chụp ảnh trước/sau cho các luồng đại diện trên desktop và màn hình hẹp.
- Ghi lại ngoại lệ tiếng Việt và lý do. Khi thêm màn hình hoặc học liệu mới, áp dụng cùng quy tắc.

## Tiêu chí hoàn tất

- Các chuỗi điều hướng, cài đặt, hành động và trạng thái hệ thống trong phạm vi dùng tiếng Anh.
- Không còn trộn hai ngôn ngữ trong một nhãn hoặc thông báo nếu không có chủ đích sư phạm.
- Nội dung tiếng Việt còn lại có vai trò học tập cụ thể như nghĩa từ, dịch, giải thích ngắn hoặc hướng dẫn hỗ trợ.
- Nội dung gốc, tên riêng, liên kết, tiến độ và dữ liệu người học được giữ nguyên.
- Markdown được hiển thị đúng. Tiếng Anh dài không vỡ bố cục hay tràn nút trên màn hình hẹp.
- Các luồng học đại diện vẫn hoạt động sau đổi ngôn ngữ.

## Trạng thái

**Đã chốt phạm vi đợt UI v1 trên các luồng chính.** Điều hướng, nhãn thao tác và các trạng thái phổ biến dùng tiếng Anh. Ngữ pháp render Markdown ở phần lý thuyết, mẹo và giải thích đáp án. Nghĩa từ, bản dịch, phụ đề và hướng dẫn hỗ trợ trong học liệu tiếp tục dùng tiếng Việt khi cần. Rà chuỗi giao diện của từng đợt bài học trước khi mở. Nhãn lấy từ dữ liệu được xử lý theo vai trò của chúng trong bài học.
