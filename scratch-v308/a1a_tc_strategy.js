/* ============================================================================
   A1a — Đợt A(1) v308 — CHIẾN THUẬT TOEIC Part 1 / Part 2 / Part 6
   ----------------------------------------------------------------------------
   Nguồn yêu cầu: AUDIT_DU_DUNG_v307.md §5.2 nhóm BẮT BUỘC (TOEIC 3 mục);
   AUDIT_TOEIC.md §4 V-01/V-02/V-03; AUDIT_VIDEO_GAME.md §4.2 #5 (tc-w5).
   Format đề đối chiếu ETS TOEIC Listening & Reading Examinee Handbook
   (Part 1: 6 tranh, 4 câu mô tả; Part 2: 25 câu hỏi-đáp, 3 câu trả lời;
   Part 6: 16 câu, 4 đoạn văn, mỗi đoạn 4 chỗ trống; Nghe ~45 phút,
   Đọc 75 phút; Part 1/Part 2 chỉ nghe 1 lần, không in chữ).
   Mọi ví dụ + câu luyện TỰ SOẠN, không dùng câu hỏi đề thi thật, không
   trùng câu luyện đã có trong cây (đã grep kiểm từng câu tiếng Anh).
   Shape = đúng shape TC_GRAMMAR (name/level/explain/examples/rule/
   mistakes/quiz) để dùng chung màn bài ngữ pháp: ví dụ trước, quy tắc
   trong <details class="rule-more">, bẫy ở "Lỗi hay gặp", quiz 6 câu.
   Thêm 2 trường riêng: part (1/2/6), video (khóa VIDEO_NEW liên quan).
   CHƯA ÁP DỤNG — xem a1a_APPLY.md (E1). Không sửa trực tiếp cây nháp.
   ========================================================================== */

/* v308 A1a: TC +3 bài chiến thuật TOEIC (Part 1/2/6) — trước đây chỉ có
   trong video (tc-w2/tc-w3/tc-w11), thiếu trong nội dung viết. */
var TC_STRATEGY = [
{ name: "Chiến thuật Nghe Part 1 — Mô tả tranh", level: "450", part: 1, video: "tc-w2",
  explain: "Đề thật Part 1 có 6 câu. Mỗi câu có 1 tranh. Bạn nghe 4 câu mô tả về tranh, chỉ nghe 1 lần, không có chữ in sẵn. Chọn 1 câu mô tả đúng nhất. Cách làm: Bước 1 — nhìn tranh trước khi nghe: có mấy người, họ đang làm gì, đồ vật ở đâu. Bước 2 — nghe cả 4 câu, đừng chọn ngay câu đầu tiên nghe giống. Bước 3 — loại câu sai: sai người làm, sai việc đang làm, sai chỗ của đồ vật, sai thì (việc đã xong mà nói như đang làm). Bước 4 — chọn câu khớp cả người, việc và chỗ. Từ khóa hay gặp: động từ thêm -ing (is typing, are talking), giới từ chỉ chỗ (on the desk, next to the door, in front of the building, at the counter). Bẫy thường gặp: câu có từ nghe giống từ đúng nhưng nghĩa khác; câu đúng một nửa (đúng người, sai việc); tranh không có người thì câu nào tả người đang làm gì cũng sai; tranh tả cảnh vật thì câu đúng thường dùng be + tính từ (The room is empty) hoặc there is/there are.",
  examples: [{ "t": "'A woman is handing a document to her colleague.' (Một phụ nữ đang đưa tài liệu cho đồng nghiệp.)", "s": "A woman is handing a document to her colleague." }, { "t": "'The meeting room is empty.' (Phòng họp đang trống.)", "s": "The meeting room is empty." }, { "t": "'A woman is arranging chairs in the meeting room.' (Một phụ nữ đang xếp ghế trong phòng họp.)", "s": "A woman is arranging chairs in the meeting room." }],
  rule: "Nhìn tranh trước: có mấy người, họ làm gì, đồ vật ở đâu. Nghe cả 4 câu rồi mới chọn. Loại câu sai người, sai việc, sai chỗ, sai thì. Từ khóa: động từ -ing (is typing, are talking) và giới từ chỉ chỗ (on the desk, next to the door, in front of the building). Tranh không có người thì câu tả người đang làm gì là sai. Tranh tả cảnh thì câu đúng hay dùng be + tính từ (The room is empty).",
  mistakes: "Ba lỗi hay gặp: (1) Chọn ngay câu đầu tiên nghe quen tai — câu sau mới là câu đúng. (2) Chọn câu đúng một nửa — đúng người nhưng sai việc (tranh là người phụ nữ đang xếp ghế, câu nói 'A woman is cleaning the table' là sai). (3) Nhầm từ nghe giống nhau — nghe kỹ âm cuối của động từ (typing khác talking, handing khác standing).",
  quiz: [
  { q: "Tranh: một người đàn ông đang khiêng thang vào nhà kho. Câu mô tả nào đúng?", o: ["A man is carrying a ladder into the warehouse.", "A man is painting the wall.", "A man is driving a truck."], a: 0, why: "Đúng cả người (a man), việc (carrying a ladder) và chỗ (into the warehouse)." },
  { q: "Tranh: phòng họp trống, không có người. Câu mô tả nào đúng?", o: ["Two men are having a meeting.", "The meeting room is empty.", "A man is cleaning the table."], a: 1, why: "Không có người nên câu tả người làm gì đều sai; câu đúng tả trạng thái phòng: The meeting room is empty." },
  { q: "Tranh: hai nhân viên đang nói chuyện ở quầy lễ tân. Câu mô tả nào đúng?", o: ["Two staff are talking at the reception desk.", "Two staff are having lunch.", "Two staff are cleaning the office."], a: 0, why: "Đúng cả người (two staff), việc (talking) và chỗ (at the reception desk)." },
  { q: "Nghe Part 1, câu nào sau đây là bẫy 'đúng một nửa'?", o: ["Câu sai hẳn cả người lẫn việc.", "Câu đúng người nhưng sai việc đang làm.", "Câu không nhắc gì tới tranh."], a: 1, why: "Bẫy đúng một nửa: đúng người nhưng sai việc — phải loại vì việc trong tranh khác." },
  { q: "Đề thật Part 1 có bao nhiêu câu, mỗi câu nghe mấy câu mô tả?", o: ["6 câu, mỗi câu nghe 4 câu mô tả.", "10 câu, mỗi câu nghe 3 câu mô tả.", "25 câu, mỗi câu nghe 3 câu mô tả."], a: 0, why: "Part 1: 6 tranh, mỗi tranh nghe 4 câu mô tả, chỉ nghe 1 lần (theo ETS TOEIC Handbook)." },
  { q: "Trước khi băng bắt đầu, bạn nên làm gì với tranh?", o: ["Nhìn tranh: có mấy người, họ làm gì, đồ vật ở đâu.", "Đọc trước 4 câu mô tả in trong sách.", "Nhắm mắt lại để nghe cho rõ."], a: 0, why: "Nhìn tranh trước giúp bạn biết cần nghe từ gì; 4 câu mô tả không in trong sách." }
  ] },
{ name: "Chiến thuật Nghe Part 2 — Hỏi và đáp", level: "450", part: 2, video: "tc-w2, tc-w3",
  explain: "Đề thật Part 2 có 25 câu. Mỗi câu bạn nghe 1 câu hỏi hoặc 1 câu nói, rồi nghe 3 câu trả lời. Không có tranh, không có chữ in sẵn. Chọn câu trả lời hợp nhất. Cách làm: Bước 1 — nghe từ đầu tiên: When (khi nào), Where (ở đâu), Who (ai), Why (vì sao), How (như thế nào), What (cái gì). Bước 2 — đoán trước loại đáp án: When thì đáp án là giờ; Where thì đáp án là chỗ; Who thì đáp án là người; Why thì đáp án là lý do (because...). Bước 3 — nghe cả 3 đáp án rồi mới chọn. Bước 4 — loại đáp án lạc loại (hỏi When mà trả lời chỗ) và đáp án lặp lại từ trong câu hỏi nhưng sai nghĩa. Câu hỏi Yes/No (Do/Did/Is/Are/Can/Would...?) thì đáp án thường bắt đầu bằng Yes hoặc No. Câu nói (không phải câu hỏi) thì đáp án là lời đề nghị hoặc phản ứng (vd 'The printer is broken.' — 'I'll call IT.'). Bẫy thường gặp: đáp án chứa đúng từ trong câu hỏi nhưng trả lời sai ý; đáp án 'I don't know' có thể đúng khi hai đáp án kia đều lạc loại; câu trả lời gián tiếp không có từ because vẫn đúng (hỏi 'Why are you late?' — 'The traffic was bad.').",
  examples: [{ "t": "'When will the report be ready?' — 'By Friday afternoon.' (Báo cáo sẽ xong khi nào? — Trước chiều thứ Sáu.)", "s": "When will the report be ready? By Friday afternoon." }, { "t": "'Who is in charge of the new project?' — 'Ms. Lan is.' (Ai phụ trách dự án mới? — Cô Lan.)", "s": "Who is in charge of the new project? Ms. Lan is." }, { "t": "'Would you like some coffee?' — 'Yes, please. Black, no sugar.' (Bạn có muốn uống cà phê không? — Có, cho tôi cà phê đen, không đường.)", "s": "Would you like some coffee? Yes, please. Black, no sugar." }],
  rule: "Nghe từ đầu tiên: When thì đáp án là giờ, Where thì đáp án là chỗ, Who thì đáp án là người, Why thì đáp án là lý do, How thì đáp án là cách. Đoán loại đáp án trước khi nghe 3 lựa chọn. Nghe cả 3 rồi mới chọn. Loại đáp án lạc loại và đáp án lặp từ trong câu hỏi nhưng sai nghĩa. Câu hỏi Yes/No thì đáp án bắt đầu bằng Yes/No. Câu nói thì đáp án là lời đề nghị hoặc phản ứng.",
  mistakes: "Ba lỗi hay gặp: (1) Chọn đáp án có từ giống trong câu hỏi — từ giống chưa chắc đúng ý (hỏi 'When does the bus leave?' mà đáp án 'The bus stop is over there' nhắc tới bus nhưng trả lời chỗ, không trả lời giờ). (2) Bỏ qua đáp án 'I don't know' — đôi khi đó là đáp án đúng. (3) Chỉ nghe 1 đáp án rồi chọn ngay — đáp án đúng có thể ở cuối.",
  quiz: [
  { q: "Nghe: 'When will the meeting start?' Đáp án nào đúng nhất?", o: ["In Room 3.", "At 9 a.m.", "Mr. Ba will."], a: 1, why: "Hỏi When (khi nào) thì đáp án phải là giờ: At 9 a.m." },
  { q: "Nghe: 'Where is the new office?' Đáp án nào đúng nhất?", o: ["On the 5th floor.", "At 9 a.m.", "Ms. Lan is."], a: 0, why: "Hỏi Where (ở đâu) thì đáp án phải là chỗ: On the 5th floor." },
  { q: "Nghe: 'Would you like some coffee?' Đáp án nào đúng nhất?", o: ["At 9 a.m.", "Yes, please. Black, no sugar.", "Beside the library."], a: 1, why: "Câu hỏi Yes/No (Would you...?) thì đáp án bắt đầu bằng Yes/No." },
  { q: "Nghe: 'When does the bus leave?' Đáp án nào là bẫy 'lặp từ nhưng sai ý'?", o: ["At half past eight in the morning.", "The bus stop is over there.", "By taxi."], a: 1, why: "'The bus stop is over there' có từ bus nhưng trả lời chỗ (where), không trả lời giờ (when)." },
  { q: "Đề thật Part 2 có bao nhiêu câu, mỗi câu nghe mấy câu trả lời?", o: ["6 câu, 4 câu trả lời.", "25 câu, 3 câu trả lời.", "30 câu, 4 câu trả lời."], a: 1, why: "Part 2: 25 câu hỏi-đáp, mỗi câu nghe 3 câu trả lời (theo ETS TOEIC Handbook)." },
  { q: "Nghe: 'The printer is broken.' (một câu nói, không phải câu hỏi). Đáp án nào hợp nhất?", o: ["At 9 a.m.", "I'll call IT right away.", "Yes, it is."], a: 1, why: "Câu nói thì đáp án là lời đề nghị hoặc phản ứng: I'll call IT right away." }
  ] },
{ name: "Chiến thuật Đọc Part 6 — Điền đoạn văn", level: "600", part: 6, video: "tc-w11",
  explain: "Đề thật Part 6 có 16 câu: 4 đoạn văn (email, thông báo, thư, quảng cáo), mỗi đoạn 4 chỗ trống, mỗi câu 4 lựa chọn. Có 3 dạng chỗ trống: (1) ngữ pháp — chọn đúng từ loại (danh từ, động từ, tính từ, trạng từ); (2) từ vựng — chọn đúng từ/cụm từ hợp nghĩa trong ngữ cảnh; (3) chèn cả câu — chọn 1 câu đặt vào chỗ trống sao cho mạch văn liền. Cách làm: Bước 1 — đọc cả đoạn trước, hiểu ý chung của đoạn. Bước 2 — làm chỗ trống ngữ pháp và từ vựng trước (nhanh, dễ). Bước 3 — chèn câu làm cuối: đọc câu trước và câu sau chỗ trống, chọn câu nối mạch — đại từ (this, that, they, it) phải có vật nó chỉ trong đoạn; từ nối (however, therefore, in addition) phải hợp logic. Bước 4 — đọc lại cả đoạn sau khi điền, kiểm tra mạch văn có liền không. Từ khóa: từ nối (however, therefore, for example, in addition), đại từ (this, these, it, they). Bẫy thường gặp: từ đúng ngữ pháp nhưng sai nghĩa trong ngữ cảnh; câu chèn đúng ngữ pháp nhưng lạc chủ đề; câu chèn có đại từ mà trong đoạn không có vật để chỉ.",
  examples: [{ "t": "'Please ___ the attached form and return it by Friday.' — 'complete' (Hãy điền mẫu đơn đính kèm rồi gửi lại trước thứ Sáu.)", "s": "Please complete the attached form and return it by Friday." }, { "t": "'The manager ___ the report yesterday.' — 'approved' (Quản lý đã phê duyệt báo cáo hôm qua.)", "s": "The manager approved the report yesterday." }, { "t": "'___ . The workshop will help new staff learn our system.' — 'We are pleased to invite you to a training workshop next Monday.' (Chúng tôi vui mừng mời bạn dự buổi đào tạo vào thứ Hai tới. Buổi này sẽ giúp nhân viên mới học hệ thống.)", "s": "We are pleased to invite you to a training workshop next Monday." }],
  rule: "Đọc cả đoạn trước để hiểu ý chung. Làm chỗ trống ngữ pháp và từ vựng trước. Chèn câu làm cuối: đọc câu trước và câu sau chỗ trống. Đại từ (this, they, it) phải có vật nó chỉ. Từ nối (however, therefore) phải hợp logic. Đọc lại cả đoạn sau khi điền để kiểm tra mạch văn.",
  mistakes: "Ba lỗi hay gặp: (1) Chỉ nhìn 1 câu quanh chỗ trống — phải đọc cả đoạn mới biết nghĩa đúng. (2) Chọn từ đúng ngữ pháp nhưng sai nghĩa trong ngữ cảnh (vd cần 'complete' (điền xong) mà chọn 'completion' (sự hoàn thành) là sai từ loại; cần 'increase' mà chọn 'decrease' là sai nghĩa). (3) Câu chèn có đại từ 'this' mà trong đoạn không có vật nào để 'this' chỉ — câu đó sai.",
  quiz: [
  { q: "Đoạn email: 'Please ___ the attached form before Friday.' Chọn từ đúng.", o: ["complete", "completing", "completion"], a: 0, why: "Sau please cần động từ nguyên mẫu: complete." },
  { q: "Đoạn email: 'We ___ the report to all clients last week.' Chọn từ đúng.", o: ["sent", "send", "sending"], a: 0, why: "'Last week' là dấu mốc quá khứ nên dùng quá khứ: sent." },
  { q: "Đoạn văn về buổi đào tạo, chỗ trống ở đầu đoạn: '___ . The workshop will help new staff learn our system.' Chọn câu chèn đúng.", o: ["We are pleased to invite you to a training workshop next Monday.", "The meeting room is on the 5th floor.", "Please complete the attached form.", "The canteen will open at noon."], a: 0, why: "Câu này mở đầu đúng chủ đề (mời dự buổi đào tạo) và nối mạch với câu sau (buổi đào tạo giúp nhân viên mới học hệ thống)." },
  { q: "Chỗ trống chèn câu, câu nào sau đây là bẫy vì đại từ không có vật để chỉ?", o: ["Câu nhắc lại đúng chủ đề của đoạn.", "Câu có 'This change' mà trong đoạn không nhắc tới thay đổi nào.", "Câu có từ nối however hợp logic."], a: 1, why: "'This change' cần một thay đổi đã nhắc trước đó; đoạn không có thì câu này sai." },
  { q: "Đề thật Part 6 có bao nhiêu câu, mỗi đoạn có mấy chỗ trống?", o: ["16 câu, 4 đoạn, mỗi đoạn 4 chỗ trống.", "30 câu, mỗi câu 1 chỗ trống.", "54 câu, 4 đoạn, mỗi đoạn 4 chỗ trống."], a: 0, why: "Part 6: 16 câu, 4 đoạn văn, mỗi đoạn 4 chỗ trống (theo ETS TOEIC Handbook)." },
  { q: "Làm Part 6, thứ tự nào đúng?", o: ["Chèn câu trước, rồi làm chỗ trống ngữ pháp.", "Đọc cả đoạn, làm chỗ trống ngữ pháp/từ vựng trước, chèn câu cuối cùng.", "Làm từng câu theo thứ tự từ trên xuống, không cần đọc cả đoạn."], a: 1, why: "Đọc cả đoạn để hiểu ý chung; chỗ trống ngữ pháp/từ vựng làm trước; chèn câu cần mạch văn nên làm cuối." }
  ] }
];

/* --- v308 A1a: GRAMMAR_VIDEOS — gắn video dạy vào 3 bài chiến thuật ---
   Khóa "tcStrategy:N" để videoSlotIf("tcStrategy:"+ref) trong màn bài
   chiến thuật hiện khung video (id/title/channel/note chép y nguyên từ
   VIDEO_NEW tc-w2/tc-w3/tc-w11 trong content-new.js). */
var A1A_GRAMMAR_VIDEOS_ADD = {
  "tcStrategy:0": { id: "X87J_MStzYM", title: "Max điểm Listening Part 1 + Part 2", channel: "Ms Thắm TOEIC", note: "Chiến thuật max điểm Listening Part 1 và Part 2." },
  "tcStrategy:1": { id: "F4hCBTSM99U", title: "Chiến thuật Part 2 TOEIC Listening", channel: "Ms Thoa. TOEIC", note: "Chiến thuật Part 2: mẫu câu, mẹo, từ khóa và cách xử lý câu hỏi (dạy bằng tiếng Việt)." },
  "tcStrategy:2": { id: "qVp_YiFzxTA", title: "MAX ĐIỂM TOEIC READING PART 6 | CẬP NHẬT ĐỀ TOEIC 2026 | MS THẮM TOEIC", channel: "Ms Thắm TOEIC", note: "Cập nhật đề TOEIC Reading Part 6 (05/2026): chữa đề, phân tích đáp án; giáo viên lên hình." }
};

/* --- v308 A1a: G34 bổ sung trường mistakes (không đổi explain/rule/quiz) ---
   Lý do: quy tắc -ING/-ED ĐÃ CÓ ĐẦY ĐỦ trong viết (TC_GRAMMAR g34
   "Phân từ làm tính từ — interested/interesting", explain 629 ký tự,
   3 ví dụ, rule, quiz 6 câu) — kết luận "thiếu trong viết" của
   AUDIT_VIDEO_GAME.md §4.2 #5 là do tìm chuỗi "tính từ đuôi"/"ING-ED"
   nên sót mục này. Không tạo mục ngữ pháp mới (QT-34: một thông tin
   một chỗ). Chỉ thêm trường mistakes mà màn bài ngữ pháp đã hỗ trợ
   sẵn ("Lỗi hay gặp") để phủ bẫy video tc-w5 nhấn mạnh. --- */
var A1A_G34_MISTAKES = "Ba lỗi hay gặp: (1) Thấy người thì chọn -ed, thấy vật/việc thì chọn -ing — nhưng người cũng dùng -ing khi người đó GÂY RA cảm giác: 'a boring teacher' (thầy giáo gây chán), 'an interesting speaker' (diễn giả gây hứng thú). (2) Sau feel luôn là -ed: 'I feel tired', không nói 'I feel tiring'. (3) interested đi với in + V-ing: 'interested in learning', không nói 'interested to learning'.";
