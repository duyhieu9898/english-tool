# LingoMe · Sơ đồ router và menu sau mốc 8.6

17/12/2026 · [Kiến trúc UI](./UI_UX_ARCHITECTURE.md) · [Roadmap](./FRONTEND_ROADMAP.md) · [Đề xuất router và menu v2](./ROUTER_MENU_V2.md)

Ảnh chụp hiện trạng từ mã nguồn. 24 khai báo đường dẫn trong một AppLayout. Sơ đồ nhóm theo cách người học tìm đến màn hình. Các nhóm này chưa phải route lồng nhau trong React Router.

## 1. Menu nhìn thấy

```text
Desktop (lg trở lên)
LingoMe  |  Hôm nay   Lộ trình   Thư viện   Ôn tập   Tiến độ  |  Tra từ   Cài đặt
   /           /     /curriculum /library   /review  /progress   /search  /settings

Mobile và tablet dưới lg
Trên    LingoMe                                          Tra từ   Cài đặt
Dưới    Hôm nay      Lộ trình      Thư viện      Ôn tập      Tiến độ
```

- Logo về Hôm nay. Dưới sm, Tra từ chỉ hiện biểu tượng. Cài đặt luôn dùng biểu tượng.
- Dưới lg, cả hai thanh ẩn khi vào buổi học, bài đọc thử, trình đọc, trình nhạc và chi tiết bài của bốn kỹ năng cũ. Podcast và các vòng ôn vẫn hiện menu. Desktop luôn có header.
- Quy tắc ẩn dựa trên đường dẫn có đúng hai đoạn sau tên nhóm. Thư viện được tô sáng thêm cho bốn nhánh kỹ năng bằng CSS. Nhánh /learning không có mục chính tương ứng.
- Nguồn [AppLayout](../../src/components/layout/AppLayout.tsx) và [BottomNav](../../src/components/layout/BottomNav.tsx).

## 2. Luồng đi từ năm mục chính

Mũi tên liền là lối vào. Nét đứt chỉ một số đường quay lại dễ làm mất ngữ cảnh. Các nút trong cùng một màn hình có thể dùng chung URL.

```mermaid
flowchart TD
  H["Hôm nay"] --> A["Việc tiếp theo trong ngày"]
  H --> B["Thẻ buổi hiện tại"]
  A -->|Học| S["Buổi học"]
  B --> S
  A -->|Ôn đến hạn| R["Ôn tập chung"]
  H -->|Lịch 7 ngày| P["Tiến độ"]
  H -->|Theo sở thích| L["Thư viện"]
  H -->|Mở thẳng| F["Podcast · Đọc · Nhạc"]
  C["Lộ trình"] --> K["Chương được chọn"]
  K --> S
  P --> K
  P --> S
  C --> X["Lịch sử hai bài học thử"]
  X --> Y["Đọc thử · Podcast có nhiệm vụ"]
  Y -.-> H
  S -.-> K
  S -.-> H
  R --> D["Ôn chương · Từ đến hạn · Cụm cá nhân"]
  R --> G["Ôn tổng hợp"]
  L --> F
  F -.-> L
  L -->|Bộ từ · Ngữ pháp| V["Chi tiết bài"]
  V -.-> T["Danh sách theo cấp độ"]
  L -->|Chép chính tả · Đọc kèm câu hỏi| M["Chọn cấp độ"]
  M --> T
  T --> E["Bài luyện theo kỹ năng"]
  L -->|Bộ cá nhân| R
```

**Cách đọc luồng**

- Hôm nay có hai điểm bắt đầu. Trong danh sách giao bài chỉ việc tiếp theo là link. Thẻ buổi hiện tại vẫn có thể mở buổi học khi việc kế tiếp là ôn. Các thẻ ôn riêng dẫn tới Ôn tập hoặc Từ vựng. Chọn thời lượng ngay tại Hôm nay hoặc Tiến độ.
- Lộ trình tự chọn chương đang học, dự phòng chương đầu. Danh sách chương và danh sách buổi nằm cùng trang. Chọn buổi mở SessionGuide, gồm 14 buổi có hướng dẫn tương tác và 155 buổi xác nhận từng hoạt động. Bước nhỏ chưa có URL riêng.
- Ôn chương, vòng từ đến hạn và vòng cụm cá nhân dùng chung /review. Ôn tổng hợp có trang riêng. Tiến độ mở lại chương hoặc buổi. Lịch tháng và streak nằm trong trang.
- Lịch sử hai bài học thử nằm trong phần mở rộng ở Lộ trình. Podcast thử dùng tham số `practice=today&task=…&episode=…`. Đây là luồng cũ, tách biệt với giao bài ngày ở mốc 8.

## 3. Bên trong Thư viện

| Tab hoặc lối tắt | Đích khi mở | Nút quay lại trong bài |
|---|---|---|
| Nghe (mặc định) | `/listening/podcasts?episode=…` | Thư viện, dùng bộ lọc đã truyền nếu có |
| Đọc | `/library/read/:id` | Thư viện, mặc định tab Đọc |
| Nhạc | `/library/music/:id` | Thư viện, mặc định tab Nhạc |
| Bộ từ | `/vocabulary/:level/:lessonId` | Danh sách từ theo cấp độ |
| Ngữ pháp | `/grammar/:level/:lessonId` | Danh sách ngữ pháp theo cấp độ |
| Đã lưu | Mở URL của mục đã lưu | Theo màn hình đích |
| Bộ cá nhân | `/review` | Chung trang với các loại ôn khác |
| Chép chính tả | `/listening` → cấp độ → bài | Danh sách bài → chọn cấp độ |
| Đọc kèm câu hỏi | `/reading` → cấp độ → bài | Danh sách bài → chọn cấp độ |

Bộ lọc nằm trong URL qua `tab`, `level`, `q`, `topic`, `short`. Chuyển tab xóa bộ lọc. Trang danh sách nhớ vị trí cuộn theo chuỗi truy vấn. Trình đọc, nhạc và podcast tự do nhận `location.state.librarySearch` khi đi từ danh sách. Link chia sẻ trực tiếp không mang theo state này. Màn chọn cấp độ Nghe cũng dẫn sang Podcast.

## 4. Đối chiếu đầy đủ với [App.tsx](../../src/App.tsx)

| # | Mẫu URL | Thành phần |
|---|---|---|
| 1 | `/` | Dashboard |
| 2 | `/curriculum/:chapterId?/:sessionKey?` | CurriculumPage |
| 3 | `/learning/reading/:taskId` | AssignedReadingPage |
| 4 | `/vocabulary` | LevelSelector |
| 5 | `/vocabulary/:level` | LessonSelector |
| 6 | `/vocabulary/:level/:lessonId` | VocabSession |
| 7 | `/grammar` | LevelSelector |
| 8 | `/grammar/:level` | LessonSelector |
| 9 | `/grammar/:level/:lessonId` | GrammarDetail |
| 10 | `/reading` | LevelSelector |
| 11 | `/reading/:level` | LessonSelector |
| 12 | `/reading/:level/:lessonId` | ReadingDetail |
| 13 | `/listening` | LevelSelector |
| 14 | `/listening/podcasts` | PodcastPage |
| 15 | `/listening/:level` | LessonSelector |
| 16 | `/listening/:level/:lessonId` | ListeningDetail |
| 17 | `/library` | LibraryPage |
| 18 | `/library/music/:id` | SongPlayer |
| 19 | `/library/read/:id` | Reader |
| 20 | `/review` | DailyReview |
| 21 | `/review/general` | GeneralReview |
| 22 | `/progress` | ProgressPage |
| 23 | `/settings` | SettingsPage |
| 24 | `/search` | SearchVocab |

Một mẫu Lộ trình nhận cả `/curriculum`, `/curriculum/A1.1` và `/curriculum/A1.1/A1.1.s1`. Podcast là đường dẫn tĩnh cùng cấp với tham số level. Chưa có route bắt toàn bộ URL sai. Lộ trình tự xử lý chương hoặc buổi không tồn tại.

## 5. Đề xuất thứ tự refactor

| Ưu tiên | Vấn đề hiện tại | Tiêu chí kiểm tra sau sửa |
|---|---|---|
| 1 | Hôm nay có hai lời mời học, bài ôn mở trang chung | Một nút chính dẫn tới đúng hoạt động hoặc đúng lượt ôn theo buổi và mốc +2/+7. Khi xong ngày, học thêm được ghi rõ là tùy chọn |
| 2 | Nút quay lại phụ thuộc loại bài | Từ Đã lưu → bài từ vựng → quay lại đúng Đã lưu và vị trí cuộn. Từ Hôm nay → bài nghe → quay lại Hôm nay. Mở link trực tiếp vẫn có trang cha dự phòng |
| 3 | Quy tắc chọn menu và ẩn thanh nằm rải rác | Mỗi route khai báo nhóm menu và chế độ học. Thử trên mobile với podcast, ôn, bài thử và bài theo chương. Luôn có lối thoát khi ẩn menu |
| 4 | Bốn nhánh cũ có bộ chọn riêng, lịch sử thử còn chung Lộ trình | Dùng Thư viện làm đầu mối lọc. Phân biệt đọc tự do với đọc có câu hỏi, nghe tự do với chép chính tả. Giữ liên kết cũ và lịch sử khi đổi URL |
| 5 | URL lạ thiếu trang phục hồi | Thử URL sai, tải lại và Back/Forward. Có đường về Hôm nay hoặc nhóm liên quan |

Giữ năm mục chính trong vòng đầu. Đo mức cải thiện bằng số lần phải tìm lại bài, chọn lại bộ lọc hoặc tự tìm đường quay về. Chưa thay đổi router hay dữ liệu người học.

**Mã nguồn để đối chiếu** · [Hôm nay](../../src/pages/Dashboard.tsx) · [Thẻ buổi](../../src/pages/learning/TodayPlanCard.tsx) · [Lộ trình](../../src/pages/learning/CurriculumPage.tsx) · [Thư viện](../../src/pages/library/LibraryPage.tsx) · [Podcast](../../src/pages/listening/podcast/PodcastPage.tsx) · [Ôn tập](../../src/pages/review/DailyReview.tsx) · [Tiến độ](../../src/pages/progress/ProgressPage.tsx)
