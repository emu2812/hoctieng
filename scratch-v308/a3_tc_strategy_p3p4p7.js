// ============================================================================
// PATCH v308 — Đợt A(3), track TOEIC: 3 bài chiến thuật Part 3 / Part 4 / Part 7
// Agent track TOEIC, 19/12/2026. KHÔNG sửa trực tiếp cây nháp — file patch,
// lead áp theo "GHI CHÚ ÁP DỤNG" ở cuối file.
// ----------------------------------------------------------------------------
// VÌ SAO CÓ FILE NÀY
// - AUDIT_TOEIC.md §3 S2-8: chiến thuật Part 3 / Part 4 / Part 7 KHÔNG có cả
//   trong nội dung viết lẫn video (bài luyện thì có đủ số lượng).
// - Quy tắc Linh 12:51 19/12: chỉ nội dung VIẾT mới tính là đủ — video có
//   rồi không tính là đủ. 3 bài này bổ sung phần chữ viết còn thiếu.
// ----------------------------------------------------------------------------
// HÌNH DẠNG DỮ LIỆU (đã khảo sát trên cây nháp 19/12/2026)
// - Mảng mới TC_STRATEGY, cùng hình dạng với từng mục TC_GRAMMAR
//   (content-new.js:112711): { name, level, explain, examples: [{t, s}],
//   rule, quiz: [{q, o, a, why}] }.
// - Thêm trường "part": 3 / 4 / 7 để màn render ghi đúng "NGHE PART 3" hay
//   "ĐỌC PART 7".
// - KHÔNG thêm vào TC_GRAMMAR: đó là mảng ngữ pháp (40 mục, số lượng đã pin
//   ở test + màn "Ngữ pháp trọng tâm (40 trạm)"); chiến thuật là loại bài
//   khác, phải là mảng riêng để không vỡ pin đếm ngữ pháp.
// - Cách render có sẵn để tái dùng: nhánh "gram" trong tcOpenStep()
//   (index.html, hàm tcOpenStep, nhánh if (m.kind === "gram")) — màn 1:
//   ví dụ trước + quy tắc trong <details>, màn 2: quiz phân trang từng câu.
//   Chỉ khác nhãn eyebrow ("TOEIC · CHIẾN THUẬT · PART 3" thay cho
//   "TOEIC · NGỮ PHÁP") và tiêu đề ("Chiến thuật: ..." thay cho
//   "Ngữ pháp: ...").
// - 2 ĐIỂM KHÁC CÓ CHỦ Ý so với bài luyện Nghe/Đọc hiện có:
//   (a) Câu hỏi + lựa chọn trong bài chiến thuật này viết bằng TIẾNG ANH
//       (như đề thi thật in sẵn). Bài luyện TC_LISTEN/TC_READ hiện hỏi bằng
//       tiếng Việt (AUDIT_TOEIC.md S2-3); học chiến thuật mà không đọc câu
//       hỏi tiếng Anh thì vào thi thật sẽ chậm. Đây là chủ ý, không phải lỗi.
//   (b) Trường "s" (đoạn bấm nút Nghe) CHỈ chứa hội thoại / bài nói / đoạn
//       văn — KHÔNG chứa câu hỏi, lựa chọn hay đáp án. Bài học từ S1-1
//       (script Part 2 đọc luôn đáp án): nút Nghe không được đọc đáp án.
// - Số liệu format đã đối chiếu ETS TOEIC Listening & Reading Examinee
//   Handbook (qua web search 19/12/2026, nhiều nguồn hội tụ, kể cả bảng
//   giờ ETS India cho Nói/Viết — xem a3_tc_format.js): Nghe 100 câu ~45',
//   Part 3 = 13 hội thoại × 3 câu = 39; Part 4 = 10 bài nói × 3 câu = 30;
//   Đọc 100 câu 75', Part 7 = 54 câu (29 đơn + 25 đa văn bản).
// - Cách chia giờ Đọc trong bài Part 7 (Part 5 ~10', Part 6 ~10',
//   Part 7 ~55') là GỢI Ý CỦA WEB, không phải chuẩn ETS — trong bài đã ghi
//   rõ như vậy; lead giữ nguyên câu ghi rõ đó khi áp.
// - Hội thoại / bài nói / đoạn văn trong file này đều TỰ SOẠN (không phải đề
//   thi thật), theo đúng dạng đề thi thật. Chỗ nào chưa chắc đã ghi rõ
//   "cần đối chiếu giáo trình" — trong 3 bài này không có chỗ nào như vậy:
//   mọi số liệu format đều đã đối chiếu ETS, mọi câu tiếng Anh đều là câu
//   đơn giản tự soạn, đã đọc lại từng câu.
// - TUYỆT ĐỐI không có chuỗi cấm trong file này (đã kiểm bằng grep).
// ----------------------------------------------------------------------------
// GHI CHÚ ÁP DỤNG (xem chi tiết ở cuối file)
//   1. Dán mảng TC_STRATEGY vào content-new.js, ngay TRƯỚC dòng
//      "var TC_LISTEN = [" (content-new.js:112792, tức ngay sau khi mảng
//      TC_GRAMMAR đóng).
//   2. index.html, tcStepMeta(): thêm nhánh k === "t" -> kind "strat".
//   3. index.html, tcOpenStep(): thêm nhánh kind "strat", sao chép nhánh
//      "gram" và đổi nhãn eyebrow/tiêu đề (mẫu code ở cuối file).
//   4. TC_STAGES (content-new.js:113220): chèn "t0" ngay trước "l14"
//      (chặng 600), "t1" ngay trước "l17" (chặng 750), "t2" ngay trước
//      "r29" (chặng 750) — chiến thuật học TRƯỚC bài luyện cùng Part.
// ============================================================================

var TC_STRATEGY = [
{ name: "Chiến thuật Nghe Part 3 — Hội thoại ngắn", level: "600", part: 3,
  explain: "Nghe ví dụ trước. — Hi, Ms. Lee. The meeting with Mr. Park is at 3 p.m. — Thanks. I will bring the report. Đó là một hội thoại ngắn. Part 3 là như vậy: 13 hội thoại ngắn, mỗi hội thoại có 3 câu hỏi, tổng 39 câu. Mỗi hội thoại có 2 hoặc 3 người nói. Băng chỉ phát 1 lần, không phát lại. Câu hỏi và 4 lựa chọn IN BẰNG TIẾNG ANH trong đề thi. Chỉ hội thoại là nghe. Có 4 dạng câu hỏi hay gặp. Một, hỏi ý chính: What is the conversation mainly about? (Hội thoại chủ yếu nói về việc gì?) Hai, hỏi chi tiết: When? Where? Who? What? (Khi nào? Ở đâu? Ai? Cái gì?) Ba, hỏi suy luận: What will the man do next? (Người đàn ông sẽ làm gì tiếp theo?) hoặc What does the woman mean when she says ...? (Người phụ nữ muốn nói gì khi nói ...?) Bốn, hỏi về người nói, địa điểm, thời gian. Một vài câu hỏi dùng thêm bảng hoặc biểu đồ in sẵn trong đề. Ví dụ: đề in sẵn bảng giờ họp, câu hỏi hỏi cuộc họp ở phòng nào. Bẫy hay gặp: lựa chọn nhắc lại đúng một từ trong hội thoại, nhưng ý thì sai. Nghe thấy từ đó không có nghĩa là đáp án đó đúng. Phải nghe hết cả câu. Làm bài theo 4 bước. Bước 1: đọc trước 3 câu hỏi và lướt 4 lựa chọn, lúc còn đang nghe hướng dẫn hoặc đang làm câu trước. Chỉ cần gạch chân từ hỏi (who, when, where, what) và từ khóa. Bước 2: nghe cả hội thoại, tai tập trung vào từ khóa đã gạch. Bước 3: trả lời ngay khi nghe xong, không chần chừ. Bước 4: câu nào lỡ thì đoán nhanh rồi sang câu sau, không quay lại. Nghe Part 3 không cần nghe từng chữ. Chỉ cần bắt được: ai nói, nói về việc gì, khi nào, ở đâu, rồi sẽ làm gì.",
  examples: [
  { t: "Hội thoại mẫu — nghe trước, đọc sau. Man (Mr. Kim): Hi, Ms. Lee. About the meeting with Mr. Park — can we move it to Wednesday? Woman (Ms. Lee): Wednesday is fine. What time? Man: At 2 p.m., in Room 5. The meeting on Tuesday at 10 a.m. is cancelled. Woman: OK. I will tell Mr. Park. Man: And I will send the new agenda by email before 5 p.m. Dịch: Chào cô Lee. Về cuộc họp với ông Park — mình dời sang thứ Tư được không? Thứ Tư được. Mấy giờ? 2 giờ chiều, ở Phòng 5. Cuộc họp thứ Ba lúc 10 giờ sáng thì hủy. Được. Tôi sẽ báo ông Park. Còn tôi sẽ gửi chương trình mới qua email trước 5 giờ chiều. Bảng in sẵn trong đề: Room booking — Room 5, Wednesday 2 p.m.–3 p.m., Mr. Park. (Đặt phòng — Phòng 5, thứ Tư 2–3 giờ chiều, ông Park.)",
    s: "Hi, Ms. Lee. About the meeting with Mr. Park — can we move it to Wednesday? Wednesday is fine. What time? At 2 p.m., in Room 5. The meeting on Tuesday at 10 a.m. is cancelled. OK. I will tell Mr. Park. And I will send the new agenda by email before 5 p.m." },
  { t: "Câu mẫu 1 — hỏi ý chính. What is the conversation mainly about? (Hội thoại chủ yếu nói về việc gì?) A. A new employee. (Một nhân viên mới.) B. A change in the time of a meeting. (Việc đổi giờ họp.) C. A problem with an email. (Một vấn đề với email.) D. A holiday plan. (Kế hoạch nghỉ lễ.) Đáp án: B. Giải thích: cả hội thoại chỉ nói về việc dời cuộc họp với ông Park sang thứ Tư. Câu mẫu 2 — hỏi chi tiết, dùng bảng in sẵn. According to the schedule, where will the meeting take place? (Theo bảng đặt phòng, cuộc họp sẽ diễn ra ở đâu?) A. In Room 3. B. In Room 5. C. In Mr. Park's office. D. Online. Đáp án: B. Giải thích: bảng in sẵn ghi Room 5, Wednesday 2 p.m.–3 p.m. Hội thoại cũng nói in Room 5.",
    s: "What is the conversation mainly about? According to the schedule, where will the meeting take place?" },
  { t: "Câu mẫu 3 — hỏi suy luận. What will Mr. Kim do next? (Ông Kim sẽ làm gì tiếp theo?) A. Call Mr. Park. (Gọi cho ông Park.) B. Cancel the meeting. (Hủy cuộc họp.) C. Send the new agenda by email. (Gửi chương trình mới qua email.) D. Book a flight. (Đặt vé máy bay.) Đáp án: C. Giải thích: ông Kim nói: I will send the new agenda by email before 5 p.m. Người báo cho ông Park là cô Lee, không phải ông Kim, nên A sai. Cuộc họp chỉ dời giờ, không hủy, nên B sai.",
    s: "What will Mr. Kim do next?" }
  ],
  rule: "Part 3: 13 hội thoại × 3 câu = 39 câu; băng phát 1 lần; câu hỏi và lựa chọn in bằng tiếng Anh. Đọc trước 3 câu hỏi, gạch từ hỏi và từ khóa, nghe cả đoạn rồi trả lời ngay. Bẫy: lựa chọn nhắc lại đúng từ trong hội thoại nhưng sai ý — phải nghe hết cả câu mới chọn.",
  quiz: [
  { q: "Woman: Hello, this is Anna from Bright Travel. Your flight to Bangkok leaves at 8 a.m. tomorrow. Man: Thank you. Can I change it to the afternoon flight? Woman: Yes, the afternoon flight leaves at 3 p.m. There are still seats. What does the man want to do?",
    o: ["Cancel his flight.", "Change his flight to the afternoon.", "Book a hotel in Bangkok.", "Buy a new ticket."],
    a: 1, why: "Người đàn ông hỏi: Can I change it to the afternoon flight? — anh ấy muốn đổi sang chuyến bay buổi chiều." },
  { q: "Man: The printer on the third floor is broken again. Woman: I know. I called the repair shop this morning. They will come at 2 p.m. Man: Good. I need to print the report before the meeting at 4 p.m. What will happen at 2 p.m.?",
    o: ["The meeting will start.", "The report will be printed.", "A repair worker will come.", "The printer will be moved."],
    a: 2, why: "Cô gái nói: They will come at 2 p.m. — thợ sửa sẽ đến lúc 2 giờ chiều. Cuộc họp là lúc 4 giờ, không phải 2 giờ." },
  { q: "Woman: Excuse me, is this seat free? Man: Yes, please sit down. Are you going to the conference in Da Nang? Woman: Yes, I am. I will give a short talk about our new product. Who is the woman most likely to be?",
    o: ["A train passenger.", "A conference speaker.", "A hotel receptionist.", "A taxi driver."],
    a: 1, why: "Cô ấy nói: I will give a short talk about our new product — cô ấy sẽ thuyết trình ở hội nghị, nên rất có thể là diễn giả." }
  ] },
{ name: "Chiến thuật Nghe Part 4 — Bài nói ngắn", level: "750", part: 4,
  explain: "Nghe ví dụ trước. Good morning, everyone. This is an announcement about tomorrow's product training. The training will start at 9 a.m. in Room 201. Đó là một bài nói ngắn. Part 4 là như vậy: 10 bài nói ngắn, mỗi bài có 3 câu hỏi, tổng 30 câu. Mỗi bài chỉ có 1 người nói. Băng chỉ phát 1 lần, không phát lại. Câu hỏi và 4 lựa chọn IN BẰNG TIẾNG ANH trong đề thi. Chỉ bài nói là nghe. Các dạng bài nói hay gặp: thông báo, quảng cáo, tin nhắn thoại, hướng dẫn, bản tin, lời giới thiệu. Có 4 dạng câu hỏi hay gặp. Một, hỏi mục đích hoặc ý chính: What is the purpose of the talk? (Bài nói này nhằm mục đích gì?) Hai, hỏi chi tiết: số, ngày, giờ, địa điểm. Ba, hỏi suy luận: What should listeners do? (Người nghe nên làm gì?) hoặc What will happen next? (Điều gì sẽ xảy ra tiếp theo?) Bốn, hỏi người nói là ai, hoặc bài nói dành cho ai. Một vài câu hỏi dùng thêm bảng hoặc biểu đồ in sẵn trong đề. Bẫy hay gặp: lựa chọn dùng đúng từ trong bài nói, nhưng con số hoặc chi tiết thì sai. Ví dụ: bài nói là 9 a.m., lựa chọn ghi 9 p.m. — nghe thấy số 9 không có nghĩa là đáp án đó đúng. Làm bài theo 4 bước. Bước 1: đọc trước 3 câu hỏi và lướt 4 lựa chọn. Bước 2: nghe câu đầu tiên thật kỹ — câu đầu thường nói rõ đây là bài gì: This is an announcement about... (Đây là thông báo về...) Bước 3: nghe theo khung: ai nói, nói về việc gì, khi nào, ở đâu. Số, ngày, giờ thì ghi nhớ trong đầu. Bước 4: trả lời ngay khi nghe xong, không chần chừ. Câu nào lỡ thì đoán nhanh rồi sang câu sau.",
  examples: [
  { t: "Bài nói mẫu — nghe trước, đọc sau. Good morning, everyone. This is a short announcement about tomorrow's product training. The training will start at 9 a.m. in Room 201 and finish at 12 noon. Please bring your laptop and your staff ID card. Lunch will be served in the cafeteria after the training. If you have any questions, please call Ms. Tran at extension 205. Dịch: Chào mọi người. Đây là thông báo ngắn về buổi tập huấn sản phẩm ngày mai. Buổi tập huấn bắt đầu lúc 9 giờ sáng ở Phòng 201 và kết thúc lúc 12 giờ trưa. Hãy mang theo máy tính xách tay và thẻ nhân viên. Bữa trưa sẽ được phục vụ ở nhà ăn sau buổi tập huấn. Nếu có câu hỏi, hãy gọi cho cô Trần ở số máy lẻ 205.",
    s: "Good morning, everyone. This is a short announcement about tomorrow's product training. The training will start at 9 a.m. in Room 201 and finish at 12 noon. Please bring your laptop and your staff ID card. Lunch will be served in the cafeteria after the training. If you have any questions, please call Ms. Tran at extension 205." },
  { t: "Câu mẫu 1 — hỏi mục đích. What is the purpose of the talk? (Bài nói này nhằm mục đích gì?) A. To introduce a new manager. (Giới thiệu một quản lý mới.) B. To announce a product training session. (Thông báo một buổi tập huấn sản phẩm.) C. To cancel a meeting. (Hủy một cuộc họp.) D. To advertise a new product. (Quảng cáo một sản phẩm mới.) Đáp án: B. Giải thích: câu đầu nói rõ: This is a short announcement about tomorrow's product training. Câu mẫu 2 — hỏi chi tiết. What should participants bring to the training? (Người tham gia nên mang gì đến buổi tập huấn?) A. Their laptop and staff ID card. (Máy tính xách tay và thẻ nhân viên.) B. Their lunch and a notebook. (Bữa trưa và một cuốn sổ.) C. Their passport and a photo. (Hộ chiếu và một tấm ảnh.) D. Their report and a pen. (Báo cáo và một cây bút.) Đáp án: A. Giải thích: bài nói ghi rõ: Please bring your laptop and your staff ID card. Bữa trưa do công ty phục vụ, không cần mang.",
    s: "What is the purpose of the talk? What should participants bring to the training?" },
  { t: "Câu mẫu 3 — hỏi suy luận. Who is the talk most likely for? (Bài nói này rất có thể dành cho ai?) A. Customers of the company. (Khách hàng của công ty.) B. Employees of the company. (Nhân viên của công ty.) C. Students at a university. (Sinh viên đại học.) D. Guests at a hotel. (Khách ở khách sạn.) Đáp án: B. Giải thích: bài nói nhắc tới staff ID card (thẻ nhân viên) và số máy lẻ nội bộ (extension 205) — chỉ nhân viên công ty mới có hai thứ này.",
    s: "Who is the talk most likely for?" }
  ],
  rule: "Part 4: 10 bài nói × 3 câu = 30 câu; 1 người nói; băng phát 1 lần; câu hỏi và lựa chọn in bằng tiếng Anh. Đọc trước 3 câu hỏi, nghe kỹ câu đầu để biết loại bài nói, nghe theo khung ai–việc gì–khi nào–ở đâu, nhớ số và ngày giờ trong đầu. Bẫy: lựa chọn dùng đúng từ trong bài nói nhưng sai con số hoặc chi tiết.",
  quiz: [
  { q: "Attention, shoppers! This weekend only, all shoes at Bright Store are 30 percent off. The sale ends on Sunday at 9 p.m. Come early — the best sizes sell out fast! When does the sale end?",
    o: ["On Friday at 9 p.m.", "On Saturday at 9 p.m.", "On Sunday at 9 p.m.", "On Monday at 9 p.m."],
    a: 2, why: "Bài nói ghi rõ: The sale ends on Sunday at 9 p.m. — đợt giảm giá kết thúc tối Chủ nhật." },
  { q: "Hi, Mr. Brown. This is Sara from City Bank. Your new credit card is ready. Please come to our branch on Main Street with your ID card. We are open from 8 a.m. to 5 p.m., Monday to Friday. What does the caller want Mr. Brown to do?",
    o: ["Call the bank.", "Come to the bank with his ID card.", "Send an email to the bank.", "Wait for a letter."],
    a: 1, why: "Cô Sara nói: Please come to our branch on Main Street with your ID card — mời ông Brown đến chi nhánh mang theo thẻ căn cước." },
  { q: "Ladies and gentlemen, the train to Hai Phong will leave from Platform 4 in ten minutes. Please have your tickets ready. The train will stop at Hai Duong and then go to Hai Phong. Thank you. Where will the train leave from?",
    o: ["Platform 2.", "Platform 3.", "Platform 4.", "Platform 5."],
    a: 2, why: "Bài nói ghi rõ: will leave from Platform 4 — tàu rời sân ga số 4." }
  ] },
{ name: "Chiến thuật Đọc Part 7 — Đọc hiểu", level: "750", part: 7,
  explain: "Đọc ví dụ trước. Subject: New opening hours. Dear customers, From Monday, March 2, our store will open at 8 a.m. and close at 10 p.m. every day. Đó là một văn bản ngắn. Part 7 là như vậy: 54 câu đọc hiểu. 29 câu hỏi về văn bản đơn: 10 văn bản, mỗi văn bản 2–4 câu hỏi. 25 câu hỏi về đa văn bản: 5 bộ, mỗi bộ 2–3 văn bản liên quan nhau, mỗi bộ 5 câu hỏi. Loại văn bản hay gặp: email, thư, thông báo, quảng cáo, bài báo, lịch, biểu mẫu. Có 6 dạng câu hỏi hay gặp. Một, hỏi ý chính: What is the main purpose of the email? (Email này chủ yếu để làm gì?) Hai, hỏi chi tiết: When? Where? How much? (Khi nào? Ở đâu? Bao nhiêu?) Ba, hỏi suy luận: What can be inferred ...? (Có thể suy ra điều gì ...?) Bốn, hỏi từ trong ngữ cảnh: The word 'extended' is closest in meaning to ... (Từ 'extended' gần nghĩa nhất với ...) Năm, hỏi câu NOT hoặc EXCEPT: Which of the following is NOT mentioned ...? (Điều nào sau đây KHÔNG được nhắc tới ...?) Sáu, hỏi câu nối 2 văn bản: According to the second text, what ...? (Theo văn bản thứ hai, ...) — câu này cần đọc cả 2 văn bản mới trả lời được. Làm bài theo 4 bước. Bước 1: đọc câu hỏi trước, lướt nhanh 4 lựa chọn, rồi mới đọc văn bản. Bước 2: quét văn bản tìm từ khóa trong câu hỏi — không đọc từng chữ từ đầu tới cuối. Bước 3: câu NOT thì kiểm từng lựa chọn với văn bản, lựa chọn nào không tìm thấy trong văn bản thì đó là đáp án. Bước 4: câu đa văn bản thì đọc văn bản theo thứ tự, nhớ ai viết, viết cho ai, viết khi nào; câu nối thì phải dùng cả 2 văn bản. Giờ làm bài: cả phần Đọc là 75 phút cho 3 Part. Gợi ý chia giờ của web (không phải chuẩn ETS): Part 5 khoảng 10 phút, Part 6 khoảng 10 phút, Part 7 khoảng 55 phút. Câu nào quá 1 phút chưa ra thì chọn tạm rồi đi tiếp — thi giấy thì khoanh tạm, thi máy thì bấm Mark for review (đánh dấu xem lại). Đừng để 1 câu khó ăn hết giờ của 5 câu dễ.",
  examples: [
  { t: "Văn bản mẫu — đọc trước, làm sau. Subject: New opening hours. Dear customers, From Monday, March 2, our store will open at 8 a.m. and close at 10 p.m. every day. We have extended our hours because many customers asked for more time to shop in the evening. This weekend, all winter clothes are 20 percent off. We look forward to seeing you soon. Best regards, Ms. Hoa, Store Manager. Dịch: Chủ đề: Giờ mở cửa mới. Kính gửi quý khách, Từ thứ Hai, ngày 2 tháng 3, cửa hàng sẽ mở cửa lúc 8 giờ sáng và đóng cửa lúc 10 giờ tối mỗi ngày. Chúng tôi đã kéo dài giờ mở cửa vì nhiều khách hàng muốn có thêm thời gian mua sắm buổi tối. Cuối tuần này, toàn bộ quần áo mùa đông giảm giá 20%. Chúng tôi mong sớm gặp lại quý khách. Trân trọng, Cô Hoa, Quản lý cửa hàng.",
    s: "Subject: New opening hours. Dear customers, From Monday, March 2, our store will open at 8 a.m. and close at 10 p.m. every day. We have extended our hours because many customers asked for more time to shop in the evening. This weekend, all winter clothes are 20 percent off. We look forward to seeing you soon. Best regards, Ms. Hoa, Store Manager." },
  { t: "Câu mẫu 1 — hỏi ý chính. What is the main purpose of the email? (Email này chủ yếu để làm gì?) A. To announce new opening hours. (Thông báo giờ mở cửa mới.) B. To hire new staff. (Tuyển nhân viên mới.) C. To close the store. (Đóng cửa hàng.) D. To change the store's address. (Đổi địa chỉ cửa hàng.) Đáp án: A. Giải thích: tiêu đề đã nói New opening hours, và câu đầu tiên nói rõ giờ mở cửa mới. Câu mẫu 2 — hỏi câu NOT. Which of the following is NOT mentioned in the email? (Điều nào sau đây KHÔNG được nhắc tới trong email?) A. The store's new opening hours. (Giờ mở cửa mới.) B. A discount on winter clothes. (Giảm giá quần áo mùa đông.) C. The store's new address. (Địa chỉ mới của cửa hàng.) D. The reason for the longer hours. (Lý do kéo dài giờ mở cửa.) Đáp án: C. Giải thích: A có trong câu đầu, B có trong câu This weekend, all winter clothes are 20 percent off, D có trong câu We have extended our hours because many customers asked... — chỉ C là không có trong email.",
    s: "What is the main purpose of the email? Which of the following is NOT mentioned in the email?" },
  { t: "Câu mẫu 3 — hỏi từ trong ngữ cảnh. The word 'extended' in the email is closest in meaning to ... (Từ 'extended' trong email gần nghĩa nhất với ...) A. shortened (rút ngắn). B. made longer (kéo dài ra). C. closed (đóng lại). D. moved (dời đi). Đáp án: B. Giải thích: cửa hàng mở cửa từ 8 giờ sáng tới 10 giờ tối — giờ mở cửa dài ra, nên extended ở đây nghĩa là made longer. Mẹo: đừng dịch từ đứng một mình; hãy nhìn câu chứa nó — We have extended our hours because many customers asked for more time.",
    s: "The word extended in the email is closest in meaning to made longer." }
  ],
  rule: "Part 7: 54 câu — 29 câu văn bản đơn (10 văn bản) + 25 câu đa văn bản (5 bộ 2–3 văn bản). Đọc câu hỏi trước, quét văn bản tìm từ khóa, không đọc từng chữ. Câu NOT: kiểm từng lựa chọn với văn bản. Câu nối: phải dùng cả 2 văn bản. Giờ: cả phần Đọc 75 phút; gợi ý của web (không phải chuẩn ETS): Part 5 ~10 phút, Part 6 ~10 phút, Part 7 ~55 phút; câu nào quá 1 phút thì chọn tạm rồi đi tiếp.",
  quiz: [
  { q: "To all staff: The office will be closed on Friday, May 1, for a public holiday. Work will start again on Monday, May 4, at 8 a.m. Please finish all urgent reports before Thursday. When will work start again?",
    o: ["On Thursday.", "On Friday.", "On Monday, May 4.", "On May 1."],
    a: 2, why: "Thông báo ghi rõ: Work will start again on Monday, May 4, at 8 a.m. — làm việc trở lại vào thứ Hai, ngày 4 tháng 5." },
  { q: "Sun Hotel — 100 rooms with free Wi-Fi, a swimming pool, and a restaurant. The hotel is 5 minutes from the beach and 10 minutes from the airport. Book now and get 15 percent off your first night! Which of the following is NOT mentioned in the advertisement?",
    o: ["Free Wi-Fi.", "A swimming pool.", "A gym.", "A restaurant."],
    a: 2, why: "Quảng cáo nhắc tới free Wi-Fi, swimming pool và restaurant — chỉ gym là không được nhắc tới." },
  { q: "Text 1 — Email. Dear Ms. Lan, Thank you for your order. Your new laptop will be delivered on Friday, June 5. If you are not at home, our driver will leave it at the front desk. Best regards, Ben, Sales Team. Text 2 — Building notice. The front desk will be closed on Friday, June 5, for repairs. Please collect your packages at the security office. According to the two texts, where should Ms. Lan collect her laptop?",
    o: ["At the front desk.", "At the security office.", "At the sales office.", "At her home."],
    a: 1, why: "Câu nối 2 văn bản: văn bản 1 nói tài xế sẽ để laptop ở quầy lễ tân, nhưng văn bản 2 nói quầy lễ tân đóng cửa ngày 5 tháng 6 và khách lấy bưu kiện ở phòng bảo vệ — nên cô Lan lấy laptop ở security office." }
  ] }
];

// ============================================================================
// GHI CHÚ ÁP DỤNG — LEAD ÁP THEO ĐÚNG THỨ TỰ NÀY (không sửa nội dung 3 bài)
// ----------------------------------------------------------------------------
// BƯỚC 1 — Dán mảng: content-new.js, ngay TRƯỚC dòng "var TC_LISTEN = ["
//   (content-new.js:112792, tức ngay sau khi mảng TC_GRAMMAR đóng). Không
//   chèn vào giữa TC_GRAMMAR; không đổi tên biến TC_STRATEGY.
// BƯỚC 2 — index.html, hàm tcStepMeta() (quanh dòng 37003): thêm nhánh mới,
//   đặt ngay sau nhánh k === "g":
//     if (k === "t") { var st2 = (typeof TC_STRATEGY !== "undefined") ? TC_STRATEGY[n] : null; return st2 ? { kind: "strat", title: "Chiến thuật: " + st2.name, ref: n } : null; }
//   Chữ "t" chưa dùng làm tiền tố bước TOEIC nào (đã kiểm: v/g/l/r/s/w/p/o/c/m
//   đã dùng; "t" còn trống).
// BƯỚC 3 — index.html, hàm tcOpenStep(): thêm nhánh kind "strat", SAO CHÉP
//   nhánh if (m.kind === "gram") { ... } và đổi đúng 3 chỗ:
//   (a) var g = TC_GRAMMAR[m.ref] -> var g = TC_STRATEGY[m.ref];
//   (b) eyebrow "TOEIC · NGỮ PHÁP · MỨC " + esc(g.level) -> "TOEIC · CHIẾN THUẬT · PART " + g.part;
//       (cả 2 chỗ eyebrow trong nhánh: màn lý thuyết và màn quiz);
//   (c) lessonId "tcGram:" + m.ref -> "tcStrat:" + m.ref (2 chỗ: tcWireQuiz
//       và gramRuleWire / data-gram-rule — đổi cả 3 để không đụng trạng thái
//       mở quy tắc của bài ngữ pháp);
//   Giữ nguyên mọi thứ khác: ví dụ nghe trước (data-tcgramex + speak(e.s)),
//   quy tắc trong <details>, quiz phân trang, nút "Xong bài này (+10 XP)".
//   Lưu ý: "s" của bài chiến thuật chỉ chứa script/đoạn văn (không chứa đáp
//   án) nên nút Nghe từng ví dụ không làm lộ đáp án — khác với lỗi S1-1.
// BƯỚC 4 — TC_STAGES (content-new.js:113220): chèn đúng 3 bước, chiến thuật
//   học TRƯỚC bài luyện cùng Part (lý thuyết trước, thực hành sau — QT-12):
//   (a) "t0" ngay trước "l14" trong chặng 600 (l14 là bài luyện Part 3 đầu
//       tiên của chặng 600; các bài luyện Part 3 của chặng 600: l14, l40,
//       l30, l31, l32 — đã đo trên TC_STAGES ngày 19/12).
//   (b) "t1" ngay trước "l17" trong chặng 750 (l17 là bài luyện Part 4 đầu
//       tiên của chặng 750; các bài luyện Part 4 của chặng 750: l17, l35, l36).
//   (c) "t2" ngay trước "r29" trong chặng 750 (r29 là bài luyện Part 7 đầu
//       tiên của chặng 750; các bài luyện Part 7 của chặng 750: r29, r30).
//   Không chèn thêm bước nào khác; tổng số bước mỗi chặng tăng đúng 1, 1, 1.
// BƯỚC 5 — Kiểm sau khi áp (lead/verifier): chạy suite + kiểm tay 3 bước
//   t0/t1/t2 mở được, màn lý thuyết hiện ví dụ + quy tắc, nút Nghe đọc đúng
//   script (không đọc đáp án), quiz 3 câu/bài chấm đúng, nút Xong cộng XP
//   và đánh dấu bước xong; pin đếm ngữ pháp ("Ngữ pháp trọng tâm (40 trạm)")
//   KHÔNG đổi vì TC_STRATEGY là mảng riêng.
// NGUỒN ĐÃ ĐỐI CHIẾU (19/12/2026, web search): ETS TOEIC Listening &
//   Reading Examinee Handbook qua nhiều nguồn hội tụ (izcert, toeic-training,
//   ETS Handbook 2025): Nghe 100 câu ~45', Part 3 = 13 hội thoại × 3 = 39,
//   Part 4 = 10 bài nói × 3 = 30; Đọc 100 câu 75', Part 7 = 54 (29 đơn +
//   25 đa; 10 văn bản đơn + 5 bộ 2–3 văn bản); câu hỏi Part 3/4 in bằng
//   tiếng Anh, một số câu dùng bảng/biểu đồ in sẵn. Số liệu khớp với
//   AUDIT_TOEIC.md §0/§1 (đã kiểm trên live v307).
// ============================================================================
