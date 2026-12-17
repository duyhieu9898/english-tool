# Nhật ký quyết định refactor

[Định hướng sản phẩm](./README.md) · [Kế hoạch và trạng thái](./PLAN.md)

## QĐ-01 · Giáo trình là đường học chính

**2026-12-15 · Đã chốt.** Phạm vi đích là A1–B2 với bốn kỹ năng, lấy mô tả năng lực CEFR làm đầu ra và Four Strands làm cơ sở để cân bằng hoạt động. Một chu kỳ 28 ngày dùng để học và đánh giá định kỳ. Đường học đầy đủ bao gồm xếp lớp, học theo chương, luyện lại và bài cuối cấp. [Giáo trình](../CURRICULUM_A1_B2.md)

## QĐ-02 · Mức khởi điểm và chương kiểm thử

**2026-12-15 · Đã chốt mức khởi điểm.** Hồ sơ cá nhân tạm bắt đầu ở A1. A2.2 – Đổi lịch hẹn là ứng viên kiểm thử luồng kỹ thuật vì dễ nối bốn kỹ năng trong một tình huống. Việc chọn chương thử được chốt sau bước kiểm kê bài. Khi có xếp lớp, mức học có thể điều chỉnh riêng theo từng kỹ năng.

## QĐ-03 · Thư viện nghe song ngữ

**2026-12-15 · Đã chốt cho bản đầu.** Giữ bảy chủ đề đã chọn. Mỗi bài nghe có audio và mốc phụ đề Anh–Việt theo câu, kèm tra cứu trong ngữ cảnh. Bản đầu dùng danh mục trong repo và tải lời thoại theo từng bài. Cách này đã phục vụ bảy bài A1 và cho phép thử cách thêm bài trước khi quyết định công cụ biên tập. [Cách thêm bài](../CURRICULUM_A1_B2.md#thư-viện-nghe-theo-sở-thích--a1)

## QĐ-04 · Thay đổi dần qua luồng học thật

**2026-12-15 · Định hướng triển khai.** Đưa một chương qua các bước giao bài, học, lưu kết quả, xem tiến độ và ôn trước khi nhân rộng. Giữ kết quả học đang có và xác minh luồng cũ khi thay từng phần. Quyết định schema hoặc lưu trữ chi tiết sẽ được ghi khi có đủ dữ kiện của lát cắt tương ứng.

## QĐ-05 · Hôm nay theo thứ tự buổi học

**2026-12-15 · Đã triển khai bản thử.** Dashboard mở buổi kế tiếp còn dở theo giáo trình. Ngày học và thứ tự buổi được tính riêng, nên người học có thể tiếp tục sau ngày vắng hoặc học hai buổi trong một ngày. Bản đầu có bài nghe VOA và bài đọc “My Cozy Home”, cố định lịch thứ Hai đến thứ Sáu theo giờ Việt Nam. Bài nộp được chấm và lưu từng lượt trên server. Nháp lượt đầu lưu trong trình duyệt.

## QĐ-06 · Hoàn thiện web trước khi gửi thông báo

**2026-12-15 · Đã chốt phạm vi.** Trạng thái buổi học trên server là dữ liệu dùng chung cho web và phần nhắc học về sau. Telegram, cơ chế gửi và liên kết hồ sơ vẫn thuộc kế hoạch. Chốt nội dung, giờ gửi, tần suất và các trường hợp bỏ qua trước khi tích hợp. [Điểm nối cho nhắc học](./LEARNING_DATA.md#nhịp-học-học-bù-và-học-tiếp)

## QĐ-07 · Biên soạn theo tiến độ học

**2026-12-15 · Ưu tiên A1 và A2.** Chọn chương mẫu ở A1 để người học dùng ngay, thay cho ứng viên A2.2 trong QĐ-02. Giữ bản đồ 32 chương làm định hướng dài hạn. Chỉ soạn chi tiết B1 khi người học hoàn thành A2 và B2 khi hoàn thành B1. Kết quả cuối mỗi cấp giúp điều chỉnh giáo án cấp sau. [Phạm vi biên soạn](./PLAN.md#phạm-vi-biên-soạn)

## QĐ-08 · Nghiên cứu trước khi thiết kế giáo án mẫu

**2026-12-15 · Đã chốt.** Phiên kế tiếp rà bằng chứng về phương pháp học và cách các ứng dụng triển khai chúng. Dùng kết quả để thiết kế A1.1, sau đó tìm học liệu còn thiếu và refactor web theo nhu cầu của giáo án. Thứ tự này giúp xác định tiêu chí chọn bài và đo hiệu quả trước khi mở rộng kho. [Kết quả nghiên cứu ngày 2026-12-16](./RESEARCH_A1.md)

## QĐ-09 · Tăng nghe, giảm nói đầu A1

**2026-12-16 · Theo [nhu cầu cá nhân](../personal/2026-12.md).** Giữ đọc hiểu là mục tiêu dài hạn. Trong A1.1 dành nhiều phút hơn cho nghe, nói ngắn để duy trì phản xạ. [Phân bổ phút](./RESEARCH_A1.md#khung-thử-30-phút) là đề xuất thử, rà lại cuối chương. Phần nói cần dùng được miễn phí. Chỉ cân nhắc dịch vụ ngoài khi hạn mức miễn phí đủ cho nhu cầu thực tế và người học chọn gửi âm thanh. [Phương án kỹ thuật](./LEARNING_DATA.md#7-luyện-nói-đầu-a1)

## QĐ-10 · Thử Azure Speech từ A1 đến B2

**2026-12-16 · Cập nhật QĐ-09.** Ưu tiên kiểm chứng Azure Speech F0 ngay ở A1, dùng xuyên suốt đến B2 nếu đáp ứng nhu cầu. Dành 5 phút nói trong buổi lõi và thêm tối đa 5 phút tự chọn. Loại phương án chạy mô hình nhận dạng giọng nói trên thiết bị hoặc tự triển khai trên máy chủ khỏi roadmap vì nhu cầu cá nhân còn thấp và chưa có hạ tầng riêng. Giữ thu và nghe lại tại máy khi không gửi âm thanh hoặc hết hạn mức. [Cách kiểm chứng](./LEARNING_DATA.md#7-luyện-nói-đầu-a1)

## QĐ-11 · Chọn Azure Speech cho A1–B2

**2026-12-16 · Cập nhật QĐ-10.** Chọn Azure Speech F0 để chuyển lời nói thành văn bản từ A1 đến B2. Bỏ phiên trải nghiệm riêng. Kiểm tra hạn mức khi tích hợp. Học IPA trong A1–A2, chỉ bật chấm phát âm cơ bản khi nằm trong gói miễn phí. Ưu tiên truyền đạt đúng ý và hoàn thành nhiệm vụ. Lỗi phát âm nhẹ không cản trở giao tiếp vẫn được chấp nhận. AI có thể góp ý ngữ pháp và cách diễn đạt từ bản chép khi người học chọn. [Luồng luyện nói](./LEARNING_DATA.md#7-luyện-nói-đầu-a1)

## QĐ-12 · Ưu tiên học liệu và dịch vụ có sẵn

**2026-12-16 · Đã chốt.** Tập trung công sức vào chọn bài, xếp lịch và theo dõi tiến bộ. Xét cả kho hiện tại và giáo trình bên ngoài, kể cả dùng trọn một chuỗi bài nếu khớp mục tiêu. Khi gặp phần khó, tìm công cụ hoặc dịch vụ có sẵn trước khi tự xây. Ưu tiên phương án miễn phí hoặc có hạn mức miễn phí đủ dùng cá nhân.

Chỉ tự tạo dữ liệu học tập, kể cả bằng AI, khi một mục tiêu bắt buộc chưa có nguồn phù hợp. Ghi rõ phần thiếu, nguồn đã xem và lý do không dùng được. Chỉ bổ sung đúng phần đó. Bài kiểm tra mới có thể là bài có sẵn mà người học chưa gặp. [Cách chọn nguồn](./README.md#chọn-học-liệu-và-dịch-vụ)

## QĐ-13 · Ưu tiên học để hiểu

**2026-12-16 · Theo [nhật ký cá nhân](../personal/2026-12.md).** Cập nhật cách phân bổ thời gian trong QĐ-09 đến QĐ-11, giữ lựa chọn dịch vụ. Khi phải chọn, ưu tiên việc giúp đọc và nghe hiểu ý chính cùng thông tin cần thiết. Duy trì bốn kỹ năng song song. Chấp nhận lỗi nhỏ khi người học vẫn hiểu và truyền đạt đúng ý.

- **Ban đầu** ưu tiên từ vựng → ngữ pháp đủ hiểu cơ bản → nghe → viết → nói. Luyện đọc ngay trong lúc học từ, cụm và cấu trúc qua văn bản có nghĩa.
- **Khi nghe khá hơn một chút** ưu tiên từ vựng → nghe → ngữ pháp → viết → nói. Căn cứ vào cảm nhận của người học và việc theo được ý chính khi nghe đoạn mới quen chủ đề, ít cần nhìn chữ hơn. Không ấn định ngày hay điểm chuyển. Các bước sau sẽ bàn theo tiến bộ thực tế.
- **Ngữ pháp** chọn thì cơ bản và cấu trúc theo tần suất gặp trong tài liệu đọc, nghe thường dùng, kể cả khi giáo trình xếp chúng ở bài sau. Học phần giúp hiểu câu trước. Không cần học hết ngoại lệ hoặc dùng hoàn hảo mới chuyển bài.

## QĐ-14 · Dùng thời lượng để đánh giá giáo trình

**2026-12-16.** So khối lượng bài và thực hành với ước tính Cambridge từ đầu đến B2. Dùng 550 giờ làm mốc thiết kế thử. Quyết định chuyển cấp dựa trên khả năng thực hiện nhiệm vụ mới. [Cách tính](../CURRICULUM_A1_B2.md#thời-lượng-và-cách-đánh-giá-giáo-trình)

## QĐ-15 · Rà quy mô theo khoảng giờ

**2026-12-16 · Cập nhật QĐ-14.** Dùng khoảng giờ tích lũy để phát hiện giáo trình quá mỏng hoặc dàn trải. Thay cách chấm theo tỷ lệ so với trung điểm bằng rà độ phủ mục tiêu, cơ hội thực hành và khả năng hiểu bài mới. Nhịp cá nhân do người học chọn. [Cách đánh giá](../CURRICULUM_A1_B2.md#thời-lượng-và-cách-đánh-giá-giáo-trình)

## QĐ-16 · Giữ sự tự nhiên và hứng thú khi đọc, nghe và viết

**2026-12-16 · Bổ sung QĐ-13.** Chọn bài vừa sức, có cách diễn đạt tự nhiên và nội dung người học muốn khám phá. Có thể nghe một câu chuyện để biết kết thúc hoặc đọc tin nhắn để quyết định có nhận lời mời. Với bài viết, cho người học tự chọn cách diễn đạt phù hợp với người nhận và mục đích.

Dùng [bảng từ ưu tiên](./A1_PRIORITY.md) để nhận ra khoảng trống trên toàn khóa. Không ép từng bài chứa đủ từ, mẫu ngữ pháp hay số lượt ôn. Tránh sửa lời thoại hoặc thêm câu hỏi chỉ để đạt chỉ tiêu. Khi cần, ôn riêng hoặc chờ tình huống phù hợp ở chương sau.

## QĐ-17 · Nghe và đọc theo sở thích độc lập với giáo trình

**2026-12-16 · Áp dụng xuyên suốt A1–B2.** Mở [thư viện tự do](./FREE_LISTENING_READING.md) ngay từ đầu. Chọn theo hứng thú, giá trị giải trí hoặc kiến thức và khả năng theo dõi. Không yêu cầu khớp chương, từ vựng, ngữ pháp, kỹ năng cần ôn hoặc bài đã học. Không khóa theo cấp, hạn chế số bài, giao chỉ tiêu hay bắt kiểm tra.

Giữ riêng thời lượng giáo trình. Có thể ghi nhận thời gian nghe đọc tự do nếu người học muốn. Không tự tạo lịch ôn, trừ điểm khi bỏ dở hay buộc xem lại. Dùng phản hồi về độ khó và hứng thú để đề xuất thêm nội dung.

## QĐ-18 · Soạn cách phản hồi cùng lúc với bài tập

- Với câu có đáp án rõ, biên soạn câu hỏi, đáp án hợp lệ, chi tiết làm căn cứ và lời giải thích cùng lúc. Phản hồi cho biết nên đọc lại dòng nào hoặc nghe lại đoạn nào. Chấp nhận các cách viết tương đương khi mục tiêu cho phép.
- Với viết và nói mở, app nhận xét chính câu trả lời theo yêu cầu của bài. Dẫn một cụm từ cần sửa, giải thích ngắn và gợi ý cách diễn đạt. Câu mẫu hỗ trợ người học hiểu phản hồi. Khi luyện nói cơ bản, ưu tiên truyền đạt đủ ý và hiểu được. Nêu rõ nguồn đánh giá và báo khi bản thu hoặc bản nhận diện chưa đủ rõ.
- Theo dõi riêng việc hoàn thành buổi, kết quả từng lượt và nội dung còn cần luyện. Tổng kết dùng lượt gần nhất của từng bước để gợi ý luyện tiếp. Lượt đầu vẫn đọc được để đối chiếu. Muốn đánh giá khả năng vận dụng, dùng nhiệm vụ mới tương đương.
- Duyệt bài bằng hai vòng. Học trọn với học liệu thật để kiểm tra độ khó và căn cứ của đáp án. Sau đó thử sai, xem phản hồi, làm lại và mở lại kết quả để kiểm tra trải nghiệm tự học. Ưu tiên sửa cơ chế chung khi lỗi lặp lại. [Kế hoạch rà 14 buổi](./A1_GUIDED_FEEDBACK_REVIEW_PLAN.md)

## QĐ-19 · App chịu trách nhiệm hướng dẫn luyện và ôn

1. **Học trong app.** Hoạt động giáo trình mở được học liệu, nhận câu trả lời và trả phản hồi tại chỗ. Học liệu ngoài dùng trình phát nhúng hoặc tích hợp theo quyền sử dụng. Nếu nguồn yêu cầu rời app để hoàn thành bài, chọn nguồn tương đương cho luồng chính. Liên kết gốc dùng để ghi nguồn hoặc đọc thêm.
2. **Phản hồi ngay khi nộp.** Câu có đáp án rõ được chấm theo đáp án và có căn cứ giải thích. Bài viết và nói mở được nhận xét theo tiêu chí của đề. Với nói, hiển thị bản nhận diện và phân biệt lỗi có thể nằm ở nhận diện với nhận xét ngôn ngữ. Khi chưa chấm được, hiện trạng thái cụ thể và cho thử lại.
3. **Giao bài ôn từ kết quả.** App dùng lỗi theo mục tiêu để gợi hoặc giao một câu ôn cụ thể, ưu tiên mục còn sai hay đến hạn. Người học làm và nhận phản hồi ngay trong app. Ghi chú cá nhân và câu mẫu bổ sung ngữ cảnh cho vòng ôn.

Ba yêu cầu này là cơ sở để phát triển trợ lý tiếng Anh. Trợ lý cần biết người học vừa trả lời gì, gặp vướng mắc nào, đã sửa ra sao và nên luyện gì tiếp theo.
