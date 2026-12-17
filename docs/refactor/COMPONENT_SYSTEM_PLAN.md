# Kế hoạch chuẩn hóa component React

Cập nhật ngày **2026-12-17**. Mục tiêu là chuẩn hóa component dùng chung và thao tác bàn phím/khả năng truy cập trong khi vẫn giữ thiết kế riêng của LingoMe. Định hướng được thống nhất là dùng các component shadcn/ui với nền React Aria ở nơi cần hành vi tương tác hoàn chỉnh, sau đó custom theo design tokens hiện tại.

shadcn/ui cung cấp mã component để đưa vào dự án và tiếp tục chỉnh sửa, không phải một bộ giao diện đóng. React Aria đã có làm nền component trong shadcn/ui. [React Aria trong shadcn/ui](https://ui.shadcn.com/docs/changelog/2026-07-react-aria) · [Cấu hình shadcn](https://ui.shadcn.com/docs/components-json)

## Nguyên tắc

- Giữ bảng màu, kiểu chữ, bo góc, khoảng cách, trạng thái focus và cách trình bày riêng của LingoMe.
- Với viền bao quanh thẻ lớn, bảng, hộp thoại và ô nhập, dùng 2 px hoặc phân vùng bằng nền và khoảng cách. Dùng 1 px cho đường phân cách và chi tiết vốn nhỏ. Điểm nhấn trạng thái có thể dày hơn, như vạch 4 px ở cạnh thẻ đã hoàn thành.
- Dùng React Aria cho tương tác có nhiều trạng thái và yêu cầu accessibility. Bắt đầu từ Dialog, Select, Popover/Menu và Tabs khi phù hợp.
- Giữ các component đơn giản đã hoạt động tốt như Button, Card và bố cục nội dung. Chỉ thay khi có vấn đề cụ thể hoặc cần đồng bộ.
- Thêm component theo nhu cầu, tránh đưa thêm phụ thuộc mà không có màn hình sử dụng.
- Storybook là nơi xem và so sánh trạng thái trước khi đưa component mới vào các luồng thật.
- Không thay hàng loạt hoặc thay đổi hành vi học tập trong đợt chuẩn hóa component.

## Các bước

### 0. Chuẩn hóa kích thước control dùng chung

- Đặt thang kích thước theo vai trò cho Button và Input, giảm padding mặc định quá rộng.
- Nút phụ và control trong thanh công cụ dùng cỡ nhỏ; nút chính trong nội dung dùng cỡ vừa; chỉ hành động kết thúc phiên hoặc bắt đầu bài cần cỡ lớn.
- Giữ vùng bấm tối thiểu khoảng 44 px trên thiết bị có con trỏ cảm ứng.
- Thêm ví dụ các cỡ vào Storybook trước khi rà từng màn hình để bỏ class kích thước tự đặt không cần thiết.

**Đầu ra:** thang control dùng chung và ví dụ so sánh được trong Storybook.

### 1. Kiểm kê và chọn điểm thử

- Rà `src/components/ui`, các dialog/popover/menu/select hiện có và các điểm gọi chúng.
- Đánh giá component nào đang thiếu quản lý focus, bàn phím, đóng bằng Escape, nhãn truy cập hoặc trạng thái lỗi.
- Chọn một tương tác thường dùng làm mẫu thử. Ưu tiên Dialog hoặc Select tùy vào vấn đề rõ nhất trong audit.

**Đầu ra:** danh sách giữ, thay, bổ sung; cùng một component thử có màn hình sử dụng thực tế.

### 2. Thiết lập shadcn theo cấu trúc dự án

- Cấu hình Tailwind CSS 4, alias `@/` và thư mục `src/components/ui` hiện có.
- Chọn nền React Aria khi thêm component qua shadcn.
- Đối chiếu và ánh xạ CSS variables với design tokens hiện tại trước khi thêm styles.
- Không ghi đè toàn bộ theme hoặc đổi component đang dùng chỉ để làm cấu hình CLI giống mẫu mặc định.

**Đầu ra:** có thể thêm riêng component React Aria vào đúng vị trí mà không đổi giao diện toàn app.

### 3. Thử component trong Storybook

- Thêm story cho các trạng thái cơ bản, mở/đóng, focus, bàn phím, lỗi và màn hình hẹp.
- Dùng design tokens LingoMe để custom style.
- So sánh giao diện sáng/tối và kiểm tra addon accessibility nếu phù hợp.
- Xác nhận style không phụ thuộc vào một trang riêng và không làm hỏng component cũ.

**Đầu ra:** story đại diện và tương tác bàn phím có thể xem được, có ví dụ dùng cho app.

### 4. Tích hợp thử vào một màn hình

- Thay đúng một tương tác đang có vướng mắc bằng component đã thử.
- Giữ nháp, dữ liệu, URL và hành vi nghiệp vụ như hiện tại.
- Kiểm tra bàn phím, focus trap/restore khi cần, Escape, click ngoài nếu phù hợp, screen reader names, giao diện mobile và dark mode.
- Nếu cần nhiều sửa chữa nội bộ để tương thích hoặc giao diện lệch design system, điều chỉnh component mẫu trước khi mở rộng.

**Đầu ra:** một luồng thật chạy bằng component chuẩn hóa, còn đường quay lại nếu thử nghiệm không đạt.

### 5. Mở rộng có chọn lọc

- Chỉ sau khi thử thành công mới áp dụng component đó vào các màn hình khác.
- Bổ sung Field, Combobox, Tooltip, Toast hoặc các mẫu khác khi audit tìm thấy nhu cầu cụ thể.
- Cập nhật Storybook để trở thành danh mục component và trạng thái dùng thật.
- Không đặt mục tiêu thay thế mọi component hoặc tạo cùng một mẫu hiển thị cho nội dung khác loại.

**Đầu ra:** hệ component nhất quán, truy cập được và có ví dụ Storybook; mỗi lần áp dụng có phạm vi rõ.

## Tiêu chí hoàn tất

- Component mới tuân theo tokens của LingoMe và không tự đưa theme mặc định vào app.
- Tương tác bằng bàn phím và focus hoạt động như mong đợi.
- Component có story trạng thái thường dùng và trạng thái lỗi/disabled khi có áp dụng.
- Luồng ứng dụng giữ nguyên dữ liệu, đường dẫn và thao tác học đã có.
- Build và kiểm thử phần bị ảnh hưởng đạt trước khi áp dụng sang màn hình khác.

## Trạng thái

**Đã chốt phạm vi đợt UI v1.** Thang Button và Field đã được rà ở Storybook và app. Pilot Select tại bộ lọc Thư viện và pilot Dialog tại hộp đổi thời lượng đã tích hợp và kiểm tra bàn phím trên Chrome. Kế hoạch này được giữ làm quy ước khi thêm component tương tác mới. Các lần áp dụng tiếp theo được chọn theo luồng sử dụng.

### Pilot Select

Đã điều chỉnh Select từ registry shadcn/ui aria-vega theo token UI v1. Storybook có ví dụ bàn phím, disabled và invalid. Level và Topic trong Thư viện dùng component pilot, đồng bộ lựa chọn với URL như trước.

Trên Chrome desktop, đã kiểm tra Tab, Enter, phím mũi tên và Escape. Chọn Level và Topic cập nhật URL. Khi chọn hoặc đóng danh sách, focus trở về nút lọc. Build đạt.

### Pilot Dialog

Đã điều chỉnh Dialog từ registry shadcn/ui aria-vega theo UI v1. Hộp đổi thời lượng mặc định và thời lượng hôm nay dùng chung Dialog. Storybook có ví dụ mở bằng Enter, chuyển focus bằng Tab và đóng bằng Escape. Chrome desktop xác nhận focus đi vào ô phút, giữ trong modal và trở về nút mở khi đóng. Build đạt.


Sau pilot, các bộ chọn còn lại trong Lộ trình, Tiến độ, trình nghe, trình nhạc và bài học đã chuyển sang AriaSelect. Trigger cao 40 px trên desktop và 44 px khi cảm ứng. Bộ chọn ngắn co theo nhãn, bộ chọn chương trên mobile và chủ đề trong danh sách nghe dùng chiều rộng vùng chứa. Đã đo các màn hình đại diện trên Chrome ở 1854 px và 390 px.
