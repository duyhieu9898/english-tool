# Từ vựng A1 · Đối chiếu ngày 16/12/2026

[Bảng phân bổ 932 mục](./A1_VOCABULARY.csv) có ID bộ và vị trí từ 1 trong bộ, nghĩa và loại từ gốc, hạng ở hai nguồn, chương giới thiệu và hai chương ôn. [Bảng đối chiếu phần thiếu](./A1_FREQUENCY_GAPS.csv) ghi từng dạng, cấp đã có trong MongoDB, cách xử lý và lịch ôn khi được chọn. Mở CSV bằng UTF-8, lọc cột chương và mức học. Tên chương theo [bản đồ hiện hành](../CURRICULUM_A1_B2.md#ôn-nối-tiếp-trong-a1).

## Phạm vi và kết quả

Đếm theo dạng viết thường trong 60 bộ A1 của MongoDB. 932 mục có 898 cách viết. Giữ các dòng khác loại từ hoặc nghĩa để chọn theo ngữ cảnh, ví dụ *watch* chỉ đồng hồ ở chương 5 và xem phim ở chương 6. Cột nghĩa là dữ liệu gốc cần rà trước khi dùng.

Hai nguồn dùng thứ tự dòng từ 1 trong [FrequencyWords 2018, 50.000 dạng phụ đề](https://github.com/hermitdave/FrequencyWords/blob/master/content/2018/en/en_50k.txt) dựa trên [OpenSubtitles](https://github.com/hermitdave/FrequencyWords) và [10.000 dạng web Google](https://github.com/first20hours/google-10000-english/blob/master/google-10000-english.txt). Phụ đề thiên về thoại phim, web có nhiều thuật ngữ máy tính. Hạng áp dụng cho cách viết, có thể gộp nhiều nghĩa như *May/may*, *like* và *right*. Ô trống là không khớp nguyên dạng trong danh sách tương ứng, kể cả cụm như *next to*.

Chọn 300 dạng đầu mỗi nguồn cùng các dạng lọt 1.000 đầu ở cả hai. Trong 647 dạng duy nhất, 396 khớp trực tiếp kho A1. Trong 251 dạng còn lại:

- 72 dạng thuộc từ đã có, 3 số nhiều bất quy tắc, 2 số nhiều gắn với *kid/guy*, 5 biến thể hoặc cách dùng tương đương và 14 mảnh từ hay dạng rút gọn cần luyện trong cụm. Ví dụ học *went* với *go*, *doesn* trong *doesn’t*. Kiểm tra từng câu vì *won* có thể là quá khứ của *win* hoặc mảnh của *won’t*.
- 50 mục được đề xuất bổ sung. Thêm 17 mục ngoài ngưỡng theo nhu cầu từng chương, ghi “Theo đầu ra” trong CSV. Tổng cộng 67 mục. Trong đó 61 đã có cùng cách viết ở cấp khác. Sáu dạng chưa khớp toàn kho là *Mr.*, *English*, *American*, *these*, *those*, *p.m.* (tra dạng pm). Có thể dạy *these/those* cùng *this/that*. Rà nghĩa theo câu trước khi dùng dữ liệu cấp cao, nhất là *mine*, *hold* và *cell*.
- 105 dạng để ngoài lịch hiện tại, gồm 76 từ hoãn, 8 tên riêng và 21 mảnh, chữ viết tắt hoặc thán từ. Danh sách dùng để sàng lọc, chưa bao quát toàn bộ vốn từ giao tiếp.

## Phân bổ để chọn bài

| Chương | Mục gốc | Cốt lõi trong số đó | Bổ sung | Gợi ý tình huống ôn |
| --- | ---: | ---: | ---: | --- |
| 1 Làm quen | 115 | 56 | 6 | Đọc tên, số và liên hệ khi nhận tin nhắn |
| 2 Gia đình | 95 | 13 | 2 | Chọn đúng người qua mô tả |
| 3 Một ngày | 117 | 36 | 7 | Ghép giờ làm với chuyến xe |
| 4 Nhà cửa | 86 | 19 | 3 | Tìm đồ, chỉ đường đến quán |
| 5 Đồ dùng | 51 | 7 | 5 | Xác định đúng món khi mua đồ |
| 6 Sở thích | 89 | 9 | 4 | Chọn hoạt động cuối tuần |
| 7 Mua sắm | 97 | 11 | 4 | Đọc giá vé và chọn trong ngân sách |
| 8 Học và làm | 90 | 6 | 11 | Đọc thông báo lớp, nhận tin từ nơi làm |
| 9 Đi lại | 41 | 11 | 5 | Ghi thay đổi chuyến khi nhận cuộc gọi |
| 10 Lời nhắn | 22 | 7 | 5 | Chuyển lời rủ hoặc tin báo nghỉ |
| 11 Chuyện đã qua | 14 | 6 | 2 | So sánh hôm qua và kế hoạch mới |
| 12 Cuối tuần | 58 | 10 | 2 | Đổi kế hoạch vì sức khỏe |
| 13 Cảm giác | 43 | 8 | 6 | Nghe và nhắn lý do vắng mặt |
| 14 Nơi mới | 14 | 9 | 5 | Dùng lại trong chuyện cuối tuần và đổi lịch ở A2 |
| **Tổng** | **932** | **208** | **67** | |

Mức tần suất trong CSV gồm 419 mục đạt ngưỡng trên, 428 mục còn lại có hạng đến 3.000 ở ít nhất một nguồn và 85 mục khác. Mức học do người biên soạn đề xuất theo chức năng trong bài. Ưu tiên 208 mục cốt lõi và 16 mục bổ sung sớm, gặp 643 mục gốc và 51 bổ sung còn lại để hiểu trong ngữ cảnh, 81 mục gốc tự chọn. Khi đọc tin, chú ý *hold on*, *available*, *sign*. Khi hỏi đáp, ưu tiên *excuse me*, *these/those*, *mine/yours*. Với chương 8, nhóm công nghệ chỉ cần nhận diện khi dùng trang web.

Chương là lần giới thiệu đề xuất. Riêng chương 1 và 3 có nhiều từ chức năng, số và cụm quen. Kiểm tra nhanh và chỉ đưa hai nhóm 3–5 cụm chưa vững vào lịch ôn chủ động +2 và +7 ngày. Phần còn lại luyện qua câu. Lịch ôn xuyên chương trong CSV dùng quy tắc theo chủ đề và khoảng cách chương. Với mỗi lượt, thử nhận ra từ trong câu mới trước khi tra. Ưu tiên tái dùng ngay trong nhiệm vụ đã có, ghi đúng/tổng và trợ giúp. Cuối A1 có thể chuyển lượt ôn sang A2.1–2. Đã [đối chiếu mặt chữ và rà mẫu ngữ cảnh](./A1_REVIEW_AUDIT.md). Ưu tiên đối chiếu bằng chứng trước khi dùng lịch dự kiến.
