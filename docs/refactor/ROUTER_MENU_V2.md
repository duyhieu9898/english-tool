# LingoMe · Đề xuất router và menu v2

17/12/2026 · [Hiện trạng sau 8.6](./ROUTER_MENU.md) · [Kiến trúc trải nghiệm](./UI_UX_ARCHITECTURE.md)

**Đã duyệt, đã triển khai 9.1–9.4.** [Tiến độ từng đợt](./FRONTEND_ROADMAP.md). Giữ năm mục chính. Thay đổi lớn nhất nằm ở lần bấm thứ hai. Người có kế hoạch mở đúng việc cần làm. Người muốn nghe hoặc đọc tự do mở ngay nội dung và được quay lại đúng danh sách.

## 1. Menu người học nhìn thấy

```text
LingoMe      Hôm nay    Lộ trình    Thư viện    Ôn tập    Tiến độ       Tra từ   Cài đặt
               │           │            │          │          │
               │           │            │          │          ├─ Lịch học và streak
               │           │            │          │          ├─ Tiến độ theo chương
               │           │            │          │          └─ Lịch sử và bài học thử
               │           │            │          ├─ Đến hạn (chương và từ)
               │           │            │          └─ Tự luyện (cụm đã lưu, ôn tổng hợp)
               │           │            ├─ Nghe     • Nghe tự do / Chép chính tả
               │           │            ├─ Đọc      • Đọc tự do / Có câu hỏi
               │           │            ├─ Nhạc
               │           │            ├─ Bộ từ
               │           │            ├─ Ngữ pháp
               │           │            └─ Đã lưu   • Học liệu / Cụm từ
               │           └─ A1 → Chương → Buổi → Hoạt động
               ├─ Kế hoạch ngày và một nút hành động chính
               ├─ Nghe tiếp · Đọc tiếp · Nhạc
               └─ Lịch 7 ngày và tóm tắt ôn tập
```

Đây là cây nội dung. Các nhánh con có thể là bộ lọc, khu vực trên trang hoặc nút thao tác. Không dựng menu xổ xuống nhiều tầng.

- **Desktop** giữ thanh ngang. **Mobile** giữ năm mục cùng thứ tự ở thanh dưới, tiện ích ở đầu trang. Thư viện dùng dải tab cuộn ngang có đánh dấu tab đang chọn.
- **Khi đang làm bài** hiện Quay lại, tên bài, tiến độ, Tra từ và Lưu và nghỉ. Mobile thay thanh dưới bằng thao tác của bài, kể cả podcast và vòng ôn. Desktop giữ menu và lưu nháp khi chuyển mục. Xem lịch sử chỉ hiện Đóng hoặc Quay lại.
- **Thời lượng** chọn hoặc đổi cho hôm nay tại Hôm nay, mặc định cho ngày sau ở Cài đặt. Tiến độ chỉ hiển thị kết quả và liên kết về kế hoạch ngày. Cả hai nơi chỉnh dùng cùng bộ chọn.
- **Học tự do** luôn truy cập được, kể cả khi chưa nhận bài. Nghe và đọc có điểm dừng riêng. Đã lưu quản lý cụm từ, nút luyện mở cùng vòng ôn cụm tại Ôn tập. Không lập thêm danh sách cá nhân thứ hai.

## 2. Sơ đồ điều hướng đích

```mermaid
flowchart TD
  H["Hôm nay · /"] --> N{"Trạng thái ngày"}
  N -->|Chưa có| A["Chọn thời lượng và xác nhận"]
  A --> T["Việc bắt buộc tiếp theo"]
  N -->|Đang học| T
  N -->|Đã xong| E["Nghỉ hoặc học thêm"]
  T -->|Học| U["Hoạt động cụ thể"]
  T -->|Ôn| O["Buổi và mốc +2 hoặc +7"]
  C["Lộ trình · /curriculum"] --> B["Chương và buổi"]
  B --> U
  R["Ôn tập · /review"] --> O
  R --> W["Ôn từ · Ôn cụm · Tổng hợp"]
  H -->|Theo sở thích| F["Bài tự do"]
  L["Thư viện · /library"] --> D["Danh sách và bộ lọc"]
  D --> F
  D -->|Luyện cụm đã lưu| W
  P["Tiến độ · /progress"] --> I["Xem lại kết quả"]
  I -->|Chủ động học tiếp| B
  U -.-> Q["Lưu và trở về nơi mở"]
  O -.-> Q
  W -.-> Q
  F -.-> Q
```

**Một việc tiếp theo** do dữ liệu kế hoạch ngày quyết định. Khi việc tiếp theo là ôn, thẻ buổi chỉ cung cấp ngữ cảnh và liên kết phụ. Khi hoàn thành, hiển thị kết quả ngay tại chỗ, cho chọn tiếp tục hoặc về nơi mở. Nếu đã hết giáo trình và không còn lượt ôn, gợi ý Thư viện. Nếu chưa tải được kế hoạch, cho thử lại, tránh mời nhận bài trùng.

## 3. Đối chiếu toàn bộ 24 route

Số thứ tự khớp [bảng hiện trạng](./ROUTER_MENU.md). Mỗi dòng có một quyết định chính. **Bỏ** nghĩa là bỏ màn trung gian. **Gộp** nghĩa là đưa chức năng vào màn dùng chung. URL cũ vẫn mở được qua chuyển hướng nội bộ.

| # | Hiện tại | Quyết định | Đích và thay đổi |
|---|---|---|---|
| 1 | `/` | Giữ | Gộp thẻ kế hoạch và buổi hiện tại, một nút chính theo trạng thái ngày |
| 2 | `/curriculum/:chapterId?/:sessionKey?` | Giữ | Giữ cả ba mức URL. Thêm đích hoạt động, chuyển lịch sử thử sang Tiến độ |
| 3 | `/learning/reading/:taskId` | Di chuyển | `/progress/trials/reading/:taskId` dùng lại bài thử, giữ kết quả đầu và khả năng tiếp tục bài dở |
| 4 | `/vocabulary` | Bỏ | `/library?tab=vocab` có bộ lọc cấp độ |
| 5 | `/vocabulary/:level` | Gộp | `/library?tab=vocab&level=:level` |
| 6 | `/vocabulary/:level/:lessonId` | Di chuyển | `/library/vocab/:level/:lessonId` giữ bài luyện và tiến độ từ |
| 7 | `/grammar` | Bỏ | `/library?tab=grammar` |
| 8 | `/grammar/:level` | Gộp | `/library?tab=grammar&level=:level` |
| 9 | `/grammar/:level/:lessonId` | Di chuyển | `/library/grammar/:level/:lessonId` |
| 10 | `/reading` | Bỏ | `/library?tab=read&mode=quiz` |
| 11 | `/reading/:level` | Gộp | `/library?tab=read&mode=quiz&level=:level` |
| 12 | `/reading/:level/:lessonId` | Di chuyển | `/library/quiz/:level/:lessonId` giữ câu hỏi và kết quả |
| 13 | `/listening` | Bỏ | `/library?tab=listen&mode=dictation` cho liên kết chép chính tả cũ. Đổi sang nghe tự do ngay trên tab |
| 14 | `/listening/podcasts` | Di chuyển | Không có tập → tab Nghe. Có episode → `/library/listen/:episodeId`. Có practice=today và task → `/progress/trials/listening/:taskId` |
| 15 | `/listening/:level` | Gộp | `/library?tab=listen&mode=dictation&level=:level` |
| 16 | `/listening/:level/:lessonId` | Di chuyển | `/library/dictation/:level/:lessonId` |
| 17 | `/library` | Giữ | Một danh sách dùng chung, mặc định Nghe tự do, nhớ lọc theo tab |
| 18 | `/library/music/:id` | Giữ | Giữ trình nhạc và phụ đề, đổi bài vẫn nhớ nguồn vào |
| 19 | `/library/read/:id` | Giữ | Mở thẳng trình đọc, chỉ hiện tùy chọn câu hỏi khi có bài tương ứng |
| 20 | `/review` | Giữ | Gom việc đến hạn và tự luyện theo hai nhóm. Mở riêng từng lượt |
| 21 | `/review/general` | Gộp | `/review/words?mode=general` dùng chung khung ôn từ, giữ cách chọn tối đa 20 từ từ bài đã học ngoài danh sách đang theo dõi |
| 22 | `/progress` | Giữ | Lịch, tiến độ chương, lịch sử. Nhận bài thử cũ, bỏ bộ chỉnh thời lượng tại đây |
| 23 | `/settings` | Giữ | Mặc định ngày sau, giao diện và dữ liệu. Tách vùng thao tác xóa |
| 24 | `/search` | Giữ | Tra từ độc lập và dùng chung kết quả với bảng tra trong bài |

**Tổng cộng** 9 giữ, 5 gộp, 6 di chuyển, 4 bỏ. Bốn màn chọn cấp độ dùng chung LevelSelector, bốn danh sách cũ dùng chung LessonSelector. Đây là số mẫu URL, không phải số component cần xóa.

## 4. Phần cần xây mới

| Đích | Hình thức | Hành vi bắt buộc |
|---|---|---|
| `/curriculum/:chapterId/:sessionKey/units/:unitId` | Liên kết sâu vào màn buổi hiện có | Xác thực hoạt động thuộc buổi và được phép học. URL buổi cũ vẫn tiếp tục đúng bước dở. Không bỏ qua bước cuối của bài có hướng dẫn |
| `/review/chapter/:sessionKey/:offset` | Màn làm một lượt ôn | Offset 2 hoặc 7. Hiển thị đúng hạn, đã ôn hay chưa mở. Không tự ghi kết quả khi vào |
| `/review/words` và `/review/phrases` | Tách vòng ôn khỏi trang danh sách | Mặc định từ đến hạn, tổng hợp là chế độ khác. Giữ hàng đợi khi tải lại, có lối về khi trống |
| `/progress/sessions/:sessionKey` | Chi tiết lịch sử chỉ đọc | Xem câu trả lời, kết quả và lượt ôn. Bấm Học tiếp mới vào giáo trình |
| `*` | Trang không tìm thấy | Về nhóm gần nhất hoặc Hôm nay. Bài đã gỡ có thông báo riêng |
| Tra từ trong bài, kết quả cuối lượt, chọn thời lượng | Bảng phụ hoặc trạng thái tại chỗ | Đóng trả tiêu điểm, giữ bản nháp, vị trí đọc và giây phát. Không thêm mục menu |

## 5. Hợp đồng điều hướng

1. **URL xác định nội dung.** Dùng khóa tab ổn định `listen/read/music/vocab/grammar/saved`, nhận cả sáu tên tiếng Việt cũ. Giữ `level, q, topic, short` khi chuyển link cũ. Cấp độ lấy từ URL, sau đó từ lựa chọn gần nhất của tab, dự phòng A1. Đã lưu dùng `mode=phrases` cho cụm từ.
2. **Nơi mở xác định đường về.** Lưu đường dẫn nội bộ, bộ lọc, vị trí cuộn và mục vừa chọn theo từng lượt điều hướng. Đổi tập hoặc bài hát giữ nguồn ban đầu. Nút trong app ghi rõ “Về Hôm nay”, “Về Đã lưu” hoặc “Về chương 4”. Back của trình duyệt theo lịch sử tự nhiên. Link mở trực tiếp thiếu nguồn thì về chương, tab tương ứng, Ôn tập hoặc Tiến độ. Không dựa duy nhất vào Back.
3. **Dữ liệu xác định tiến độ.** Đọc lại kế hoạch khi mở link từ tab cũ. Nếu việc đã xong hoặc bị rút sau khi đổi thời lượng, báo trạng thái và gợi ý việc hiện tại. Không tự giao lại, không đổi streak. Xem lịch sử không chạy đồng hồ học. Học tự do vẫn tách khỏi nghĩa vụ ngày.
4. **Chuyển hướng một lần** bằng thay thế mục lịch sử. Xử lý podcast thử trước podcast tự do và route cấp độ. Chuyển cả URL trong Đã lưu, giữ ID bài, vị trí nghe đọc và bản nháp. Dùng chung định nghĩa nhóm menu, chế độ tập trung và trang cha dự phòng cho desktop và mobile.

## 6. Thứ tự triển khai và tiêu chí duyệt

| Đợt | Làm trước | Tình huống cần vượt qua |
|---|---|---|
| 1 | Nguồn vào, đường về, một nút chính và link sâu | Từ Hôm nay một chạm vào hoạt động dở hoặc đúng lượt +7. Đổi thời lượng ở tab khác rồi mở link cũ vẫn an toàn |
| 2 | Danh mục Thư viện, bộ lọc và chuyển hướng | Đã lưu → bộ từ → quay về đúng thẻ. Link đọc có câu hỏi cũ còn câu hỏi. Podcast thử không bị mở thành nghe tự do |
| 3 | Vòng ôn, khung học và tra từ | Tra từ giữa bài rồi đóng không mất nháp. Làm xong một lượt ôn không tự bắt đầu lượt khác |
| 4 | Tiến độ, lịch sử, phục hồi link lỗi | Xem kết quả không tăng thời gian, không ghi đè điểm. Thử tải lại, Back/Forward và URL sai trên desktop lẫn mobile |

Chỉ gỡ màn cũ sau khi kiểm tra các đường dẫn tương ứng. Chưa cần xây trang riêng cho từng kỹ năng viết, nói hay các cấp chưa có giáo trình. Hoạt động viết và nói hiện có vẫn nằm trong buổi học.
