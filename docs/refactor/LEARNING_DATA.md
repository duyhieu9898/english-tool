# Giao bài và lưu bằng chứng học tập

**Trạng thái đề xuất.** Thiết kế này dùng cho lộ trình của một người học trong LingoMe. Nội dung hiện có vẫn là kho bài để học lẻ. Lộ trình chọn bài từ kho, còn lịch sử ghi lại người học thực sự đã làm gì và làm được đến đâu. Đọc là trọng tâm của giáo trình. Bài hội thoại VOA A1 là luồng thử đầu tiên vì đã có audio, phụ đề và câu hỏi.

**Phạm vi đã triển khai.** Hôm nay dùng hai buổi A1 chủ đề nơi ở, bài nghe VOA và bài đọc có sẵn “My Cozy Home”. Mỗi buổi đã mở có ID theo hồ sơ và theo vị trí trong lộ trình, giữ nguyên qua nhiều ngày. MongoDB lưu từng lượt nộp. Cookie nhận diện hồ sơ trong cùng trình duyệt. Câu đang chọn ở lượt đầu được lưu trong trình duyệt. Kết quả bài VOA trước đó còn ở liên kết cũ và kết quả gần nhất có thể mở từ Dashboard. Progress toàn khóa, lịch tùy chỉnh, đồng bộ giữa thiết bị và AI vẫn thuộc kế hoạch.

## 1. App đang biết gì?

| Dữ liệu hiện có | Dùng được cho | Giới hạn khi đánh giá năng lực |
| --- | --- | --- |
| `LessonProgress` | Hiển thị bài đã hoàn thành. | Lưu theo bài, chưa có từng lần làm, câu trả lời hoặc điều kiện làm bài. |
| `SessionProgress` | Mở lại vị trí đang học. | Luồng quiz xóa phiên khi hoàn thành. Vị trí trong bài không cho biết những gì người học đã làm được. |
| `WordProgress`, `StudyLog`, `Stats` | Ôn cách quãng, đếm từ, số ngày và hoạt động học. | Kết quả chủ yếu là tổng hợp. Một ngày ôn nhiều từ không xác định được năng lực nghe, nói, đọc hoặc viết. |
| Bài thử trong **Hôm nay** | Server lưu từng lượt và giờ nộp, đọc lại lịch sử nhiệm vụ trong cùng trình duyệt. | Progress chưa tổng hợp các lượt này. |

[Schema MongoDB hiện tại](../../backend/models/UserModels.js) · [Luồng quiz dùng chung](../../src/hooks/useQuizFlow.ts) · [API lưu bài VOA](../../backend/routes/learning.js) · [Progress hiện tại](../../src/pages/progress/useProgressData.ts)

## 2. Thiết kế cho lộ trình đầy đủ

1. **Chương xác định mục tiêu.** Ví dụ A1 có mục tiêu nghe và xác định tên, địa chỉ hoặc mã căn hộ. Hoạt động trong chương tham chiếu bài trong kho bằng ID và phiên bản. Bảy nhóm nghe theo sở thích tiếp tục là lựa chọn bổ sung trong lịch.
2. **Hôm nay có ba phần.** Đầu tiên là một lượng ôn vừa thời gian từ bộ ôn hiện có. Tiếp theo là một nhiệm vụ chính theo thứ tự chương. Cuối cùng có thể thêm đoạn nghe hoặc đọc tự chọn theo sở thích. Bản đầu giao theo quy tắc rõ ràng, chẳng hạn ưu tiên nhiệm vụ bắt buộc chưa hoàn thành và dùng phần thời gian còn lại cho ôn. Có thể hiển thị lý do bài xuất hiện ngay trên thẻ.
3. **Buổi đã giao có bản ghi riêng.** Tải lại trong cùng ngày lấy lại các nhiệm vụ đã giao. Ngày học tính theo múi giờ hồ sơ, mặc định đề xuất `Asia/Ho_Chi_Minh`. Dời bài giữ nguyên nhiệm vụ và lịch sử, đồng thời lưu ngày được giao ban đầu và ngày dự kiến mới. App ghi riêng ngày thực tế khi nộp.
4. **Sau khi làm có hai kết luận.** Trạng thái *đã làm* trả lời bài đã được nộp hay chưa. Mức *đã làm được* cần bằng chứng đủ trên nhiều bài. Làm đúng ít câu vẫn được ghi nhận là đã thực hiện nhiệm vụ và là tín hiệu để giao bài củng cố.

Một bài có thể được dùng trong nhiều chương và cũng có thể mở tự do. Lượt học tự do vẫn có thể tạo bằng chứng, với nguồn là **tự chọn** và không gắn nhiệm vụ được giao. Việc hoàn tất một nhiệm vụ cụ thể dựa vào lượt làm có liên kết với nhiệm vụ đó.

### Nhịp học, học bù và học tiếp

**Bản web đầu tiên.** Hôm nay hiển thị hai buổi theo thứ tự và số buổi hoàn thành trong tuần. Dùng thứ Hai đến thứ Sáu làm ngày học mặc định. Buổi đang làm luôn có thể mở lại. Bài ôn từ và nghe theo sở thích có lối vào ngay bên dưới; chúng được thực hiện theo luồng hiện có. Lịch nghỉ tùy chỉnh, dời lịch có ngày dự kiến, các hoạt động ghép trong buổi và mốc đánh giá thuộc lát cắt sau.

**Tiến độ giáo trình đi theo buổi.** Lịch dự kiến ngày nào dành cho việc học. Hôm nay hiển thị buổi kế tiếp của chương, ưu tiên buổi đang dở. Đề xuất giữ nhịp mặc định trong giáo trình là 5 buổi/tuần, khoảng 25–35 phút mỗi buổi, chỉnh được. Áp dụng lịch theo múi giờ hồ sơ, hiện là `Asia/Ho_Chi_Minh`.

**Hôm nay thay vai trò của Daily Goal trên Dashboard.** Bản thử tính buổi hoàn thành ở lần nộp đầu tiên, ở bất kỳ mức điểm nào. Khi buổi có nhiều hoạt động, checklist sẽ đánh dấu riêng từng việc bắt buộc và có thể đề xuất bài củng cố theo kết quả. Số từ đã học và ôn vẫn hiển thị trong thống kê từ vựng.

| Tình huống | Hành vi đề xuất |
| --- | --- |
| Đang học dở | Hiện **Tiếp tục** ở bước đang làm. Lưu nháp khi bổ sung tính năng khôi phục giữa bài. Sang ngày, dùng lại ID buổi và nhiệm vụ, giữ các bước đã hoàn tất, kết quả và nháp đã lưu. |
| Bỏ lỡ ngày đã lên lịch | Giữ ngày đó trong lịch sử. Ngày học kế tiếp đưa buổi chưa xong lên đầu, dịch các buổi dự kiến phía sau. Sau nhiều ngày vắng vẫn hiện một buổi chính và một lượng ôn vừa sức. |
| Học vào ngày nghỉ hoặc cần nghỉ thêm | Ngày nghỉ có thể mở **Học thêm** theo ý muốn. Nếu chọn bắt đầu buổi giáo trình và hoàn tất, ghi ngày học thực tế và tính buổi một lần. Cho đổi ngày dự kiến trong lịch. |
| Hoàn thành sớm | Hiện **Xong buổi hôm nay**. Đề xuất một bài đọc ngắn, bài nghe theo sở thích hoặc bài củng cố. **Học buổi kế tiếp** là lựa chọn rõ ràng. Nếu hoàn thành buổi đó sớm, giáo trình tiến một buổi. Lần mở sau lấy buổi kế tiếp còn lại. |
| Chương có mốc đánh giá | Đến mốc 4 tuần, hiển thị lựa chọn đánh giá hoặc dời lịch. Ghi đúng chương và các kỹ năng đã có bằng chứng tại thời điểm nộp. Điều kiện đánh giá giữ theo thiết kế của mốc. |

**Ghi nhận hai việc.** Bảng tuần hiển thị đã hoàn thành bao nhiêu buổi so với mục tiêu. Lịch hoạt động ghi ngày thực sự học, gồm buổi chính, ôn ngắn và luyện thêm. Hoàn thành hai buổi trong một ngày tính hai buổi và một ngày hoạt động. Ngày nghỉ đã lên lịch không tạo trạng thái bỏ lỡ. Nhắc ngày quay lại bằng bước tiếp theo cụ thể, ví dụ **Còn 2 câu để hoàn thành buổi A1**.

**Điểm nối cho nhắc học sau này.** Hôm nay đã dùng trạng thái tính ở server, gồm ngày và múi giờ hồ sơ, ngày học hay nghỉ, buổi kế tiếp, tình trạng đang dở và số buổi đã hoàn thành hôm nay. Khi làm nhắc học, dùng chung logic tính trạng thái ở backend để kiểm tra lúc định gửi. Endpoint web hiện dùng cookie hồ sơ. Việc liên kết Telegram với hồ sơ, giờ gửi, nội dung tin, điều kiện bỏ qua, tần suất và gửi trùng là các quyết định còn mở. Chưa có bot hay bộ lên lịch gửi.

**Đã kiểm tra qua API.** Bỏ lỡ nhiều ngày vẫn quay về cùng buổi. Nộp muộn giữ được ngày đã mở buổi và ngày nộp thực tế. Hoàn thành hai buổi trong ngày tính đúng hai buổi. Yêu cầu mở trùng trả cùng ID. Bài đọc chỉ mở sau bài nghe. Lượt làm lại giữ nguyên điểm lượt đầu.

## 3. Dữ liệu tối thiểu cần có

| Đối tượng | Trường cần có và cách dùng |
| --- | --- |
| **Nội dung và mục tiêu** | `lessonId`, `revision`, cấp đề xuất, kỹ năng, ID mục tiêu và ID câu hỏi ổn định. Mỗi mục tiêu diễn đạt một việc như tìm chi tiết hoặc nắm ý chính. Đáp án, phương án lựa chọn và rubric có phiên bản để điểm cũ vẫn đọc đúng sau khi sửa bài. Dùng lại ID ổn định trong kho hiện có. |
| **Nhiệm vụ được giao** | `taskId`, hồ sơ học, ngày được giao, ngày dự kiến, múi giờ, vị trí trong buổi, bài và phiên bản, lý do giao. Chương và mục tiêu có thể gắn ngay khi đã có bản đồ tương ứng. Giai đoạn đầu có thể lưu nhiệm vụ trực tiếp theo ngày mà chưa cần thêm thực thể buổi riêng. |
| **Lượt làm** | `attemptId`, hồ sơ, `taskId` nếu thuộc lộ trình, bài và phiên bản, nguồn (*được giao* hoặc *tự chọn*), chế độ, trạng thái nháp hoặc đã nộp, thời điểm bắt đầu và nộp. Lưu câu trả lời có **ID phương án** thay vì vị trí. Mỗi lần làm lại có ID riêng và có thể tham chiếu lượt trước. |
| **Kết quả và điều kiện** | Giữ điểm đúng/tổng số có thể chấm, kết quả từng câu, mục tiêu, phiên bản tiêu chí và nguồn chấm. Ghi điều kiện trước lúc nộp trong phạm vi player đo được, như đã mở phụ đề hoặc bản dịch chưa. Chỉ thêm số lượt nghe hoặc tốc độ khi định nghĩa được và ghi đáng tin cậy. Dùng trạng thái *chưa biết* khi dữ liệu thiếu. |
| **Bằng chứng viết và nói** | Khi có bài viết hoặc nói, giữ văn bản hoặc bản ghi theo quyền của hồ sơ, cùng rubric, phiên bản bài, người hoặc công cụ nhận xét và liên kết giữa các bản sửa. Một lượt làm có thể được nhận xét nhiều lần. Phần nội dung và điểm gốc đã nộp được giữ để đối chiếu. |

Ở bản đầu, hai dữ liệu mới cần lưu trong MongoDB là **nhiệm vụ** và **lượt làm**. Bài VOA có thể vẫn được biên soạn trong repo. Backend phải nhận diện phiên bản bài, biết tiêu chí chấm và giữ được bản đã dùng để chấm lượt cũ. `LessonProgress` và bộ ôn tiếp tục phục vụ những màn hình hiện tại.

### Ghi một lượt làm và đọc lại

- Khi bắt đầu bài được giao, API trả một `attemptId`. Lưu nháp theo ID chỉ khi cần khôi phục giữa bài. Nếu bản đầu chỉ nộp cuối bài, nói rõ phạm vi đó trong giao diện và nghiệm thu.
- Khi nộp bài có đáp án cố định, server xác thực hồ sơ và phiên bản nội dung, kiểm tra câu trả lời, chấm và lưu kết quả. Khóa nộp theo `attemptId` và cập nhật có điều kiện từ nháp sang đã nộp. Gửi lại cùng lượt trả về kết quả đã lưu. Lượt làm lại được tạo có chủ đích với ID mới.
- Dùng lượt đã nộp để tính trạng thái nhiệm vụ và hiển thị trên Dashboard, thay vì ghi thêm một trạng thái hoàn thành dễ lệch khi một trong hai thao tác thất bại. Giao nhiệm vụ hằng ngày cần khóa duy nhất theo hồ sơ, ngày gốc và vị trí giao để tải lại hoặc mở hai tab vẫn đọc ra cùng công việc.
- Lưu ngày giờ thực tế theo UTC và ngày học theo múi giờ tại thời điểm đó. Trang lịch sử có thể lọc theo thời gian, kỹ năng hoặc chương và mở được chính lượt làm.
- Trước khi thay localStorage của bài VOA, hỗ trợ nhận lại lượt đầu đã có khi hợp lệ, ghi nguồn **bản thử local** và giữ đúng ngày nộp gốc. Chuyển đổi chỉ khi phiên bản câu hỏi khớp. Bản ghi từ kho cũ vẫn có giá trị *đã hoàn thành* hoặc *đã ôn*. Khi không có chi tiết, báo *chưa đủ dữ liệu để đánh giá*.

## 4. Từ nhật ký sang đánh giá có thể kiểm tra

| Loại bằng chứng | Đọc kết quả như thế nào? |
| --- | --- |
| **Hoạt động** | Đã học bài gì, học ngày nào, có ôn lại không. Dùng để hiểu mức độ đều đặn và chọn lịch. |
| **Luyện có trợ giúp** | Có phụ đề, gợi ý, bản dịch, làm lại sau phản hồi hoặc nghe tự do. Dùng để biết phương pháp nào có ích và nội dung nào cần củng cố. |
| **Bài kiểm tra theo điều kiện định trước** | Câu mới ở độ khó phù hợp, ghi lần nộp đầu và điều kiện như giới hạn lượt nghe. Dùng để đối chiếu giữa các mốc. |
| **Mẫu viết và nói** | So sánh nhiệm vụ tương đương theo rubric, kèm nhận xét và nguồn chấm. Lưu tự chấm, nhận xét của người khác hoặc AI như các nguồn riêng. |

Progress nên hiển thị **kỹ năng + việc làm được + bằng chứng + điều kiện + việc nên luyện tiếp**. Đọc/nghe có thể đếm đúng/tổng theo mục tiêu. Viết/nói cần dẫn tới đoạn hoặc bài mẫu cụ thể. Một điểm cao khi làm lại một bài hoặc một chủ đề quen cho thấy đã luyện tốt bài đó. Để đề xuất lên mức, cần xem thêm các nhiệm vụ mới, đủ đa dạng và có điều kiện so sánh được. Một kết luận có thể là *chưa đủ bằng chứng*, đặc biệt ở kỹ năng ít được ghi.

**Ví dụ cách đọc dữ liệu.** Trong ba hội thoại A1 khác nhau, bạn nghe đúng tên và địa điểm nhưng thường nhầm mã căn hộ ở lượt đầu. Sau khi bật phụ đề, bạn xác định đúng trong lượt luyện. App có thể đề xuất bài nghe số và chữ cái trong tuần sau, rồi kiểm lại bằng một hội thoại mới. Đây là nhận xét về một mục tiêu cụ thể. Mức nghe tổng thể vẫn cần thêm bằng chứng.

## 5. AI bổ sung sau khi dữ liệu đủ tốt

1. **Đánh giá và gợi ý.** Backend dựng bản tóm tắt theo kỹ năng, mục tiêu, điều kiện, thời gian và số bài khác nhau. Nếu bật tính năng AI, gửi bản tóm tắt và những mẫu cần thiết cho yêu cầu đó. Yêu cầu AI trả về nhận xét có ID bằng chứng, giới hạn của kết luận và bài luyện đề xuất. App kiểm tra ID và giữ riêng nhận xét của AI để có thể xem lại hoặc đánh giá lại.
2. **Chat trong bài học.** Cho hỏi về câu đang nghe, vì sao đáp án sai hoặc cách viết một câu khác. Dùng nội dung bài và lượt làm hiện tại làm ngữ cảnh mặc định. Có thể cho người học chọn thêm dữ liệu tiến độ. Trong lượt đánh giá, quyền xem đáp án và gợi ý theo chế độ của bài. Lịch sử chat được lưu riêng nếu người học chọn lưu. Chat có thể đề xuất lịch hoặc bài tập, sau đó người học chọn áp dụng.
3. **TOEIC hoặc IELTS.** Khi biết kỳ thi đích, xác định rõ loại bài, kỹ năng cần đo và cấu trúc dựa trên tài liệu chính thức. Có thể dùng AI để soạn câu luyện tập trung vào điểm yếu, kèm đáp án và giải thích. Rà câu hỏi, đáp án, độ khó và nguồn trước khi dùng cho mốc đánh giá. Giữ kết quả đề mẫu chính thức, đề tự soạn và bài thường ngày theo đúng nguồn. Ước lượng điểm thi cần đối chiếu với dữ liệu phù hợp của chính kỳ thi.

Hồ sơ, bản viết và bản thu có quyền truy cập theo người học. Lịch sử học cá nhân có thể tải ra hoặc xóa. Bản đầu ưu tiên dữ liệu có ích cho việc học, như đáp án và mức trợ giúp. Các thao tác phổ thông như từng lần nhấp hoặc mọi lời chat không cần thu để tính năng lực. Việc gửi bài viết, giọng nói hoặc lịch sử chi tiết cho dịch vụ AI cần nằm trong ngữ cảnh rõ ràng và do người học chọn.

## 6. Phạm vi xây nền đầu tiên

| Lát cắt | Bàn giao và nghiệm thu |
| --- | --- |
| **1 · Giao và chấm hai buổi A1** | Đã nối bài nghe VOA và bài đọc “My Cozy Home”. Server chấm, trả cùng kết quả khi nhận lại cùng ID lượt nộp, giữ lượt cũ khi làm lại và tính ngày học theo giờ Việt Nam. |
| **2 · Lịch sử tối thiểu** | Đã mở lại được từng lượt từ nhiệm vụ. Kết quả VOA cũ trong trình duyệt được nhập khi hợp lệ. Phần còn lại là danh sách lịch sử tập trung trên Progress. |
| **3 · Báo cáo dựa trên dữ liệu** | Lọc được bài mới/làm lại, có/không trợ giúp và mục tiêu hay sai. Hiện rõ khi dữ liệu còn thiếu. Dùng một mốc A1 với bài mới để thử đối chiếu trước và sau. Thêm viết, nói và rubric theo cùng quy tắc lưu bằng chứng. |

Có thể phát triển ba lát cắt này mà không cần chọn nhà cung cấp AI. Mốc bắt đầu thử AI là khi báo cáo đã truy được từ một nhận xét về đúng câu, bài hoặc bản nộp nguồn.
