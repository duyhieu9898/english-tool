# LyrLoop · Thư viện nhạc cá nhân

[Mở danh sách trên máy đã chạy crawler](../../lyrloop.local/README.md) · [Nguồn](https://lyrloop.com/bai-hat) · [Mã crawler](../../backend/scripts/lyrloop.mjs)

Ngày 16/12/2026, đối chiếu danh sách HTML và sitemap khớp 239 ID video riêng biệt. Có 239 bài học và 15 hướng dẫn. Cả 10.984 dòng đều có chữ tiếng Anh, nghĩa Việt, IPA, giải thích và thời điểm kết thúc lớn hơn thời điểm bắt đầu. Chưa kiểm độ chính xác của nội dung, đồng bộ với bản thu hoặc khả năng phát từng video. Dữ liệu video là liên kết YouTube. Không có tệp nhạc hoặc video ngoại tuyến.

## Cập nhật từ thư mục gốc với Node.js 22 hoặc mới hơn

- `npm run crawl:lyrloop` lấy sitemap, danh mục tĩnh và danh mục bổ sung công khai. Gộp theo ID, ưu tiên thông tin bổ sung. Tải bài còn thiếu hoặc tệp không đọc được. Có thể chạy lại sau gián đoạn.
- `npm run crawl:lyrloop -- --refresh` tải lại cả bài đã có để nhận sửa đổi tại nguồn.
- `npm run crawl:lyrloop -- --offline` kiểm tra tệp đã lưu theo sources.json và tạo lại danh sách không gọi mạng.

Dữ liệu nằm trong `lyrloop.local/`, được Git bỏ qua theo mẫu `*.local`. Không đưa thư mục này vào bản triển khai. Nhãn nguồn gồm 235 bài Personal study, 3 bài Usage managed by the publisher và 1 bài CC BY 3.0. Giữ nguyên credit và license từng tệp. Không suy rộng quyền phân phối lại toàn kho.

Tra catalog.json theo id, lessonFile và guideFile. Khi có lỗi tải bài, xem errors.json và partial.json. Crawler giữ danh mục hoàn chỉnh lần trước, không tự xóa bài cũ khỏi ổ đĩa. Chỉ dùng nguồn công khai, không cần cookie, khóa API hay quota AI.
