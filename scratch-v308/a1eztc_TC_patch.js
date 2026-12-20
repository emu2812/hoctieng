// a1eztc_TC_patch.js — Đợt A(1) v308, nhóm A1e-ZH-TC (V-BB-6).
// 8 thẻ TC còn thiếu (tính từ đầu — headword) trong 7 bài Barron's 600 mà 8 video dạy
// (tc-w1 phần 1 + tc-w8/w9/w10/w12/w13/w14/w15: Lessons 1, 3, 4, 5, 6, 9, 10).
// Đo bằng script trên runtime cây nháp (md5 content-new.js ff0c95d7… = live v307):
// 76/84 từ có thẻ viết, thiếu 8 từ dưới đây. KHÔNG sửa trực tiếp cây nháp:
// file này là patch để integrator áp theo a1eztc_APPLY.md.
// Format: đúng format thẻ TC_VOCAB (một dòng một thẻ: { w, ipa, vi, col, ex, exv, use, err }).
// IPA Mỹ: đối chiếu thẻ cùng âm vị đã có trong kho (xem APPLY.md §V-BB-6):
//   specify <- specification /ˌspesɪfɪˈkeɪʃən/ (bo230); warn <- warning /ˈwɔːɹnɪŋ/ (bo293);
//   storage <- "cloud storage" /klaʊd ˈstɔːɹɪdʒ/ (bo78); registered <- register /ˈɹedʒɪstɚ/ (bo342);
//   complicated <- complication /ˌkɑmplɪˈkeɪʃn/ (bo375); primary <- primarily /ˈpɹaɪmɚəli/ (bo292);
//   strong: theo quy ước /ɔː/ của kho (store /stɔːɹ/, foreign /ˈfɔːɹən/, warning /ˈwɔːɹnɪŋ/);
//   disk: /dɪsk/ (Cambridge US).
// Nghĩa: theo định nghĩa gốc sách Barron's (thuvienso PDF + Word Index Scribd + Answer Key).
// Ví dụ: tự soạn, câu đời thật trong công sở (ghi rõ trong APPLY.md; không trích đề thi thật).
// Chữ viết: tiếng Việt đơn giản, câu ngắn (tiêu chuẩn Linh 13:10 19/12).

// ============ NHÓM 1 — 2 động từ: chèn cuối bộ "Barron's 600 — Bổ sung: Động từ"
// (content-new.js dòng 216174; thẻ cuối hiện tại là "suit", dòng 216190).
// Thẻ cuối mới (warn) KHÔNG có dấu phẩy cuối; thẻ specify có dấu phẩy cuối. Xem APPLY.md.
{ w: "specify", ipa: "/ˈspesɪfaɪ/", vi: "nói rõ, chỉ rõ (chi tiết, điều khoản)", col: "specify the terms / specify in the contract", ex: "The contract specifies the delivery date and the payment terms.", exv: "Hợp đồng ghi rõ ngày giao hàng và điều khoản thanh toán.", use: "Specify dùng khi nói rõ một chi tiết, điều khoản hay yêu cầu trong hợp đồng, văn bản; thường gặp dạng specifies và specify that.", err: "Người Việt hay nhầm specify với specific; specify là động từ (nói rõ), specific là tính từ (cụ thể)." },
{ w: "warn", ipa: "/wɔːɹn/", vi: "cảnh báo (về nguy hiểm, sự cố)", col: "warn about a problem / warn customers", ex: "The manual warns users not to open the computer while it is running.", exv: "Sách hướng dẫn cảnh báo người dùng không mở máy tính khi máy đang chạy.", use: "Warn dùng khi báo trước về một nguy hiểm hay sự cố có thể xảy ra; cấu trúc warn somebody about something hoặc warn somebody not to do something.", err: "Người Việt hay nhầm warn với warning; warn là động từ (cảnh báo), warning là danh từ (lời cảnh báo)." }

// ============ NHÓM 2 — 2 danh từ: chèn cuối bộ "Barron's 600 — Bổ sung: Danh từ"
// (content-new.js dòng 216192; thẻ cuối hiện tại là "appetite", dòng 216206).
// Thẻ cuối mới (storage) KHÔNG có dấu phẩy cuối; thẻ disk có dấu phẩy cuối. Xem APPLY.md.
{ w: "disk", ipa: "/dɪsk/", vi: "đĩa (đĩa cứng, đĩa lưu dữ liệu máy tính)", col: "a hard disk / save it on disk", ex: "Please save a copy of the file on a disk before you shut down the computer.", exv: "Xin lưu một bản sao của tập tin vào đĩa trước khi tắt máy tính.", use: "Disk chỉ đĩa dùng để lưu dữ liệu máy tính; hay gặp hard disk (ổ đĩa cứng) và floppy disk (đĩa mềm).", err: "Người Việt hay đọc disk thiếu âm /k/ cuối; nhớ phát âm đủ /dɪsk/." },
{ w: "storage", ipa: "/ˈstɔːɹɪdʒ/", vi: "sự lưu trữ; chỗ chứa, kho", col: "storage space / data storage", ex: "The new office has very little storage space for old files.", exv: "Văn phòng mới có rất ít chỗ chứa cho các hồ sơ cũ.", use: "Storage chỉ việc cất giữ hay chỗ để đồ; hay gặp storage space (chỗ chứa), data storage (lưu trữ dữ liệu), cloud storage (lưu trữ đám mây).", err: "Người Việt hay nhầm storage với store; storage là danh từ chỉ sự lưu trữ hay chỗ chứa, store là động từ (cất giữ) hoặc danh từ (cửa hàng)." }

// ============ NHÓM 3 — 4 tính từ: chèn cuối bộ "Barron's 600 — Bổ sung: Tính từ, trạng từ & danh từ"
// (content-new.js dòng 216208; thẻ cuối hiện tại là "housekeeper", dòng 216222).
// Thẻ cuối mới (registered) KHÔNG có dấu phẩy cuối; 3 thẻ trước có dấu phẩy cuối. Xem APPLY.md.
{ w: "primary", ipa: "/ˈpɹaɪmɚi/", vi: "chính, chủ yếu; đầu tiên", col: "the primary goal / the primary reason", ex: "Our primary goal this year is to improve customer service.", exv: "Mục tiêu chính của chúng tôi năm nay là cải thiện dịch vụ khách hàng.", use: "Primary nghĩa là chính, quan trọng nhất; hay gặp the primary goal, the primary reason, the primary cause. Dạng trạng từ là primarily (chủ yếu).", err: "Người Việt hay nhầm primary với primitive; primary là chính, chủ yếu, còn primitive là nguyên thủy, thô sơ." },
{ w: "strong", ipa: "/stɹɔːŋ/", vi: "mạnh; vững chắc (kinh tế, tài chính)", col: "a strong economy / strong sales", ex: "Strong sales in the first quarter helped the company hire more staff.", exv: "Doanh số cao trong quý đầu đã giúp công ty tuyển thêm nhân viên.", use: "Strong ngoài nghĩa mạnh, khỏe còn dùng cho kinh tế, doanh số, nhu cầu (a strong economy, strong demand); dạng danh từ là strength, dạng động từ là strengthen.", err: "Người Việt hay đọc strong thiếu âm /ŋ/ cuối; nhớ phát âm /stɹɔːŋ/ với âm mũi rõ ràng." },
{ w: "complicated", ipa: "/ˈkɑmplɪkeɪtɪd/", vi: "phức tạp, rắc rối", col: "a complicated problem / complicated instructions", ex: "The instructions for the new machine are too complicated for most users.", exv: "Hướng dẫn sử dụng máy mới quá phức tạp với hầu hết người dùng.", use: "Complicated chỉ việc gì khó hiểu, nhiều bước rắc rối; dạng danh từ là complication (sự rắc rối), dạng động từ là complicate.", err: "Người Việt hay nhầm complicated với complex; hai từ gần nghĩa, nhưng complicated nhấn mạnh khó làm, khó hiểu vì rắc rối, complex nhấn mạnh nhiều phần liên quan với nhau." },
{ w: "registered", ipa: "/ˈɹedʒɪstɚd/", vi: "đã đăng ký; (thư) bảo đảm", col: "registered mail / a registered trademark", ex: "Please send the contract by registered mail so we can track it.", exv: "Xin gửi hợp đồng bằng thư bảo đảm để chúng tôi có thể theo dõi.", use: "Registered là dạng quá khứ của register (đăng ký); hay gặp registered mail (thư bảo đảm) và registered trademark (nhãn hiệu đã đăng ký).", err: "Người Việt hay nhầm registered với regular; registered là đã đăng ký hay bảo đảm, regular là thường xuyên, đều đặn." }
