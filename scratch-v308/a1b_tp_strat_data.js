// ============================================================================
// TP_STRAT — Chiến thuật thi TOPIK II (Đợt A(1) v308, nhóm A1b, 19/12/2026)
// CHỈ SOẠN DỮ LIỆU — KHÔNG sửa cây nháp. File đích: content-new.js.
// VỊ TRÍ CHÈN: ngay sau dòng
//   TP_MOCK_R.push.apply(TP_MOCK_R, TP_MOCK_R_EXPAND);
// (cuối khối push.apply TP, trước dòng CONTENT.vocab.push.apply(...)).
// DẠNG DỮ LIỆU: cùng hình với TP_GRAMMAR { name, level, explain, examples,
//   rule, quiz } + 3 trường riêng: skill ("listen"/"read"), range (số câu),
//   tips (mẹo + từ khóa + bẫy — render ẩn gọn trong <details> đóng mặc định,
//   QT-34), map (chỉ bài tổng quan: 15 dòng bản đồ dạng câu).
// BƯỚC MỞ BÀI: id "y0".."y18" (xem a1b_tp_strat_index.js: tpStepMeta "y").
// NỘI DUNG TỰ SOẠN 100% — KHÔNG dùng câu hỏi đề thi thật (QT-28/QĐ-0612-20).
// ĐỐI CHIẾU FORMAT (đã kiểm 19/12/2026, 3 nguồn độc lập + mock của web):
//   [1] learnwithnatives.com/korean/topik/listening/ — đối chiếu đề chính
//       thức kỳ 91 và 102: Nghe 50 câu/60 phút, câu 1–3 tranh/biểu đồ,
//       4–8 câu nói tiếp theo, 9–12 hành động tiếp theo, 13–16 nội dung,
//       17–20 ý chính người nam, 21–50 cặp câu (bảng gốc câu 21–50).
//   [2] topik.wrstory.com/topik/08 — phân tích đề chính thức kỳ 60:
//       Nghe 50 câu, Đọc 50 câu; bảng dạng câu theo số câu.
//   [3] koreaposts.com/study/topik-ii-reading-strategy — khung NIIED từ
//       kỳ 75: Đọc 50 câu/70 phút, bảng dạng câu 1–2, 3–4, 5–8, 9–12,
//       13–15, 16–18, 19–20, 21–22, 23–24, 25–27, 28–31, 32–34, 35–38,
//       39–41, 42–43, 44–45, 46–47, 48–50.
//   [4] info.topiklab.com/ko/topik-reading/ — 9 kỳ thi PBT đã công bố:
//       Đọc 9–12 = thông báo/biểu đồ/bản tin, chọn câu đúng với nội dung.
//   [5] Mock TOPIK II của web (TP_MOCK2_L/R, câu 1–25): gốc câu hỏi
//       (그림/도표/이어질 말/이어서 할 행동/내용과 같은 것/중심 내용…)
//       khớp format trên. LƯU Ý: gốc câu 23 của mock web ghi "주제"
//       (chủ đề) nhưng đề chính thức kỳ 91/102 ghi "người nói đang làm
//       gì" (말하는 의도) — bài này theo đề chính thức, không theo mock.
//   Mỗi câu 2 điểm, 4 lựa chọn. Nghe 50 câu = 100 điểm, Đọc 50 câu =
//   100 điểm. Đề giấy: buổi 1 Nghe + Viết 110 phút, buổi 2 Đọc 70 phút.
// CÁCH VIẾT: ví dụ trước — quy tắc sau; tiếng Việt đơn giản, câu ngắn,
//   một màn một việc, một thông tin một lần (Linh 13:10 19/12).
// ============================================================================
var TP_STRAT = [
{ name: "Tổng quan 15 dạng câu Nghe TOPIK II", level: "TOPIK II", skill: "listen", range: "Câu 1–50",
  explain: "Ví dụ trước: nghe '남자: 내일 비가 온대요. 우산을 가져가세요. 여자: 네, 알겠어요.' (Nam: Mai nghe nói trời mưa. Mang ô đi nhé. Nữ: Vâng, em biết rồi.) Câu đáp tự nhiên nhất sau đó là '네, 우산을 챙길게요.' (Vâng, em sẽ mang ô.) — đó là dạng câu 4–8: câu nói tiếp theo. Biết dạng trước khi nghe thì biết mình phải tìm gì.",
  examples: [ { t: "'남자: 내일 비가 온대요. 우산을 가져가세요. 여자: 네, 알겠어요.' (Nam: Mai nghe nói trời mưa. Mang ô đi nhé. Nữ: Vâng, em biết rồi.) — Dạng câu 4–8: câu nói tiếp theo.", s: "내일 비가 온대요. 우산을 가져가세요." } ],
  map: [
    "Câu 1–2 — Chọn tranh đúng: nhìn 4 tranh trước, nghe rồi chọn tranh khớp.",
    "Câu 3 — Chọn biểu đồ đúng: đọc số trên biểu đồ trước, nghe rồi đối chiếu số.",
    "Câu 4–8 — Câu nói tiếp theo: nghe câu cuối, chọn câu đáp tự nhiên nhất.",
    "Câu 9–12 — Người nữ sẽ làm gì tiếp theo: nghe tới cuối, việc cô ấy quyết làm là đáp án.",
    "Câu 13–16 — Câu đúng với nội dung nghe: đọc 4 lựa chọn trước, nghe rồi loại câu sai sự thật.",
    "Câu 17–20 — Ý chính của người nam: tìm câu người nam lặp lại hoặc nhấn mạnh.",
    "Câu 21, 25, 31, 37 — Ý chính của bài nghe dài: tìm ý người nói quay lại nhiều lần.",
    "Câu 22, 24, 26, 28, 30, 34, 36, 38, 40, 42, 45, 47, 49 — Câu đúng với nội dung nghe (cặp câu): đối chiếu từng lựa chọn với bài nghe.",
    "Câu 23, 27, 35 — Người nói đang làm gì: nghe xem người nói muốn người nghe làm gì.",
    "Câu 29 — Người nam là ai: nghe nghề nghiệp và việc anh ấy đang làm.",
    "Câu 32, 48, 50 — Thái độ người nói: nghe giọng điệu và từ đánh giá, không nghe nội dung.",
    "Câu 33, 43 — Bài nói về cái gì: tìm chủ đề chung của cả bài.",
    "Câu 39 — Chuyện gì xảy ra trước đó: nghe manh mối về việc đã xong.",
    "Câu 41 — Ý chính của bài giảng: tìm câu kết luận của bài giảng.",
    "Câu 44, 46 — Chi tiết cụ thể và cách nói: câu 44 hỏi đối tượng được nói tới ra sao, câu 46 hỏi người nữ nói như thế nào."
  ],
  rule: "Nghe TOPIK II dạng giấy có 50 câu, 60 phút, mỗi câu 2 điểm, tổng 100 điểm. Mỗi câu có 4 lựa chọn. Cách dùng bản đồ 15 dạng: 1) Trước giờ thi, học thuộc 15 dạng theo số câu. 2) Khi làm bài, đọc câu hỏi trước khi nghe để biết dạng. 3) Câu 1–20 nghe đoạn ngắn, mỗi đoạn 1 câu hỏi. Câu 21–50 nghe 1 đoạn dài rồi trả lời 2 câu hỏi — nghe xong câu đầu đừng vội quên đoạn nghe, câu sau vẫn hỏi cùng đoạn đó. 4) Mỗi câu 2 điểm như nhau. Không bỏ câu nào: không biết thì chọn đáp án thấy hợp lý nhất rồi đi tiếp, đừng dừng lại.",
  tips: "Mẹo chung: đọc lựa chọn trước khi nghe ở dạng 13–16 và các cặp câu 21–50. Từ khóa: 중심 (ý chính), 같은 것 (giống nhau), 이어질 말 (câu tiếp theo), 태도 (thái độ). Bẫy chung: đáp án nhắc lại đúng một từ trong bài nghe nhưng đổi nghĩa; đáp án đúng một nửa, sai một nửa; đáp án nói chuyện không có trong bài nghe.",
  quiz: [
    { q: "Nghe TOPIK II dạng giấy có bao nhiêu câu, mỗi câu mấy điểm?", o: ["50 câu, mỗi câu 2 điểm", "40 câu, mỗi câu 2 điểm", "50 câu, mỗi câu 3 điểm", "30 câu, mỗi câu 2 điểm"], a: 0, why: "Nghe TOPIK II dạng giấy: 50 câu, 60 phút, mỗi câu 2 điểm, tổng 100 điểm." },
    { q: "Câu 21–50 khác câu 1–20 ở điểm nào?", o: ["1 đoạn nghe có 2 câu hỏi", "1 đoạn nghe có 1 câu hỏi", "Không có lựa chọn", "Nghe 2 lần"], a: 0, why: "Từ câu 21, mỗi đoạn nghe dài có 2 câu hỏi. Nghe xong câu đầu, câu sau vẫn hỏi cùng đoạn đó." },
    { q: "Câu nào hỏi về thái độ người nói?", o: ["Câu 32, 48, 50", "Câu 4–8", "Câu 1–3", "Câu 13–16"], a: 0, why: "Thái độ (태도) hỏi ở câu 32, 48 và 50. Dạng này hỏi người nói nói như thế nào, không hỏi nội dung." }
  ] },
{ name: "Nghe dạng 1 — Câu 1–2: Chọn tranh đúng", level: "TOPIK II", skill: "listen", range: "Câu 1–2",
  explain: "Ví dụ trước: nghe '여자: 내일 소풍을 가요. 도시락을 준비해야 해요. 남자: 네, 김밥을 싸 갈게요.' (Nữ: Mai đi dã ngoại. Phải chuẩn bị hộp cơm. Nam: Vâng, em sẽ gói kimbap mang đi.) Tranh đúng: người nam đang gói kimbap. Tranh sai: người nữ gói kimbap, hoặc người nam đang ăn kimbap.",
  examples: [ { t: "'여자: 내일 소풍을 가요. 도시락을 준비해야 해요. 남자: 네, 김밥을 싸 갈게요.' (Nữ: Mai đi dã ngoại. Phải chuẩn bị hộp cơm. Nam: Vâng, em sẽ gói kimbap mang đi.)", s: "내일 소풍을 가요. 도시락을 준비해야 해요." } ],
  rule: "Dạng bài: nghe đoạn nói ngắn, chọn 1 trong 4 tranh khớp với nội dung. Các bước: 1) Trước khi nghe, nhìn nhanh cả 4 tranh: ai làm gì, đồ vật nào, màu gì. 2) Nghe: chú ý tên đồ vật, màu sắc, người làm. 3) Chọn tranh khớp cả người + việc + đồ vật. 4) Loại tranh sai chỉ 1 chi tiết.",
  tips: "Mẹo: tranh khác nhau thường chỉ ở 1 chi tiết: màu ô, ai cầm ô, đang làm gì. Từ khóa: 색 (màu), 들고 있다 (đang cầm), 입고 있다 (đang mặc). Bẫy: tranh nhắc đúng đồ vật nhưng sai người làm; tranh đúng đồ vật nhưng sai màu; tranh vẽ việc chưa xảy ra.",
  quiz: [
    { q: "Trước khi nghe câu 1–2, nên làm gì trước?", o: ["Nhìn nhanh cả 4 tranh", "Đọc 4 lựa chọn chữ", "Nghe lại 2 lần", "Đoán tranh bất kỳ"], a: 0, why: "Câu 1–2 dùng tranh, không dùng chữ. Nhìn tranh trước để biết mình phải nghe chi tiết nào." },
    { q: "Nghe thấy '남자가 파란색 우산을 들고 있다' (người nam cầm ô màu xanh). Tranh nào đúng?", o: ["Tranh người nam cầm ô màu xanh", "Tranh người nam cầm ô màu đen", "Tranh người nữ cầm ô màu xanh", "Tranh người nam không cầm ô"], a: 0, why: "Tranh đúng phải khớp cả 3: người nam + cầm ô + màu xanh. Sai 1 chi tiết là sai." },
    { q: "Tranh vẽ đúng đồ vật nhưng sai người cầm. Chọn hay loại?", o: ["Loại", "Chọn", "Để lại xem sau", "Chọn nếu không còn tranh nào"], a: 0, why: "Sai 1 chi tiết là sai cả tranh. Loại ngay, đừng giữ lại." }
  ] },
{ name: "Nghe dạng 2 — Câu 3: Chọn biểu đồ đúng", level: "TOPIK II", skill: "listen", range: "Câu 3",
  explain: "Ví dụ trước: nghe '이번 달 우리 반 학생들이 가장 좋아하는 운동은 수영입니다. 수영을 좋아하는 학생은 열다섯 명입니다. 축구를 좋아하는 학생은 열 명이고, 농구를 좋아하는 학생은 다섯 명입니다.' (Tháng này, môn thể thao học sinh lớp chúng tôi thích nhất là bơi. 15 bạn thích bơi, 10 bạn thích bóng đá, 5 bạn thích bóng rổ.) Biểu đồ đúng: bơi 15, bóng đá 10, bóng rổ 5.",
  examples: [ { t: "'수영을 좋아하는 학생은 열다섯 명입니다. 축구를 좋아하는 학생은 열 명이고, 농구를 좋아하는 학생은 다섯 명입니다.' (15 bạn thích bơi, 10 bạn thích bóng đá, 5 bạn thích bóng rổ.)", s: "수영을 좋아하는 학생은 열다섯 명입니다." } ],
  rule: "Dạng bài: nghe con số, chọn biểu đồ khớp hết các số. Các bước: 1) Trước khi nghe, đọc tên các cột trên biểu đồ: mỗi cột là gì. 2) Nghe: ghi nhớ từng con số theo từng cột. 3) Đối chiếu từng số với từng biểu đồ. 4) Chỉ chọn biểu đồ khớp hết mọi số.",
  tips: "Mẹo: số hay bị đổi là số tăng/giảm ('늘었습니다' — tăng thêm). Từ khóa: 늘었습니다 (đã tăng), 줄었습니다 (đã giảm), 모두 (tổng cộng), 가장 (nhất). Bẫy: biểu đồ lấy số của tháng trước nữa; biểu đồ cộng nhầm số tăng thêm vào số gốc; biểu đồ hoán đổi 2 cột.",
  quiz: [
    { q: "Nghe được: bơi 15 người, bóng đá 10 người, bóng rổ 5 người. Biểu đồ nào đúng?", o: ["Bơi 15, bóng đá 10, bóng rổ 5", "Bơi 10, bóng đá 15, bóng rổ 5", "Bơi 15, bóng đá 5, bóng rổ 10", "Bơi 5, bóng đá 10, bóng rổ 15"], a: 0, why: "Biểu đồ đúng phải khớp hết cả 3 số. Hoán đổi 2 số là sai." },
    { q: "Nghe thấy '지난달보다 다섯 명 늘었습니다' (tăng thêm 5 người so với tháng trước). Số nào KHÔNG phải số của tháng này?", o: ["Số tháng trước", "Số tháng này", "Số tăng thêm", "Số tổng cộng"], a: 0, why: "'Tăng thêm 5 người' nghĩa là số tháng này = số tháng trước + 5. Biểu đồ ghi số tháng trước là bẫy." },
    { q: "Trước khi nghe câu 3, nên làm gì?", o: ["Đọc tên các cột trên biểu đồ", "Nhìn tranh đoán trước", "Nghe rồi mới xem biểu đồ", "Chọn biểu đồ cao nhất"], a: 0, why: "Đọc tên cột trước thì khi nghe số, biết ngay số đó thuộc cột nào." }
  ] },
{ name: "Nghe dạng 3 — Câu 4–8: Câu nói tiếp theo", level: "TOPIK II", skill: "listen", range: "Câu 4–8",
  explain: "Ví dụ trước: nghe '남자: 실례합니다. 우체국이 어디에 있어요? 여자: 이 길을 따라 쭉 가면 오른쪽에 있어요. 남자: 감사합니다.' (Nam: Xin lỗi, bưu điện ở đâu ạ? Nữ: Đi thẳng đường này, ở bên phải ạ. Nam: Cảm ơn ạ.) Câu nói tiếp tự nhiên nhất của người nữ là '별말씀을요. 조심해서 가세요.' (Không có gì ạ. Đi cẩn thận nhé.)",
  examples: [ { t: "'남자: 실례합니다. 우체국이 어디에 있어요? 여자: 이 길을 따라 쭉 가면 오른쪽에 있어요.' (Nam: Xin lỗi, bưu điện ở đâu ạ? Nữ: Đi thẳng đường này, ở bên phải ạ.) — Câu cuối quyết định câu đáp tiếp theo.", s: "실례합니다. 우체국이 어디에 있어요?" } ],
  rule: "Dạng bài: nghe đoạn nói ngắn (2–4 câu), chọn câu nói tiếp theo tự nhiên nhất. Các bước: 1) Nghe hết đoạn: ai nói gì, tình huống gì. 2) Tự đoán trước trong đầu: người kia sẽ nói gì tiếp. 3) Đọc 4 lựa chọn, chọn câu khớp với dự đoán. 4) Loại câu trái tình huống, trái cảm xúc, sai giờ giấc.",
  tips: "Mẹo: chỉ cần nghe câu cuối là đủ đoán. Từ khóa: 그럼 (vậy thì), 걱정하지 마세요 (đừng lo), 어떡해요? (làm sao đây?). Bẫy: câu đúng ngữ pháp nhưng trái tình huống; câu nhắc lại đúng từ trong bài nhưng sai ý; câu nói về chuyện khác.",
  quiz: [
    { q: "Nghe đoạn hỏi đường xong, người nam nói '감사합니다.' (Cảm ơn ạ.) Câu nói tiếp tự nhiên nhất là gì?", o: ["별말씀을요. (Không có gì ạ.)", "저도 몰라요. (Tôi cũng không biết.)", "우체국은 멀어요. (Bưu điện xa lắm.)", "내일 다시 오세요. (Mai hãy quay lại.)"], a: 0, why: "Sau lời cảm ơn, câu đáp tự nhiên là 'Không có gì'. Các câu còn lại trái tình huống." },
    { q: "Làm dạng câu nói tiếp theo, nghe tới đâu là đủ đoán?", o: ["Nghe hết đoạn, nhất là câu cuối", "Chỉ nghe câu đầu", "Chỉ nghe tên người nói", "Không cần nghe, đoán luôn"], a: 0, why: "Câu nói tiếp nối câu cuối. Nghe hết đoạn, nhất là câu cuối, rồi mới đoán." },
    { q: "Lựa chọn nào là bẫy hay gặp nhất ở dạng này?", o: ["Câu đúng ngữ pháp nhưng trái tình huống", "Câu có từ mới khó", "Câu ngắn nhất", "Câu dài nhất"], a: 0, why: "Bẫy hay gặp: câu viết đúng ngữ pháp, nhắc đúng từ trong bài, nhưng nói chuyện trái với tình huống." }
  ] },
{ name: "Nghe dạng 4 — Câu 9–12: Người nữ sẽ làm gì tiếp theo", level: "TOPIK II", skill: "listen", range: "Câu 9–12",
  explain: "Ví dụ trước: nghe '여자: 내일 시험이 있는데 아직 공부를 못 했어요. 남자: 오늘 밤에 같이 공부할래요? 도서관에서 만나요. 여자: 네, 좋아요. 오늘 밤 7시에 도서관에서 만나요.' (Nữ: Mai thi rồi mà em chưa học gì. Nam: Tối nay học cùng nhau nhé? Gặp ở thư viện. Nữ: Vâng, được ạ. Tối nay 7 giờ gặp ở thư viện.) Việc cô ấy làm tiếp theo: tối nay 7 giờ đến thư viện học cùng bạn.",
  examples: [ { t: "'여자: 네, 좋아요. 오늘 밤 7시에 도서관에서 만나요.' (Nữ: Vâng, được ạ. Tối nay 7 giờ gặp ở thư viện.) — Việc cô ấy quyết làm nằm ở câu cuối.", s: "오늘 밤 7시에 도서관에서 만나요." } ],
  rule: "Dạng bài: nghe hội thoại dài hơn (5–8 câu), chọn việc người nữ sẽ làm tiếp theo. Các bước: 1) Nghe: người nữ gặp vấn đề gì. 2) Nghe: người nam gợi ý cách gì. 3) Nghe tới cuối: người nữ đồng ý làm gì. 4) Chọn việc cô ấy nói sẽ làm — thường ở 1–2 câu cuối.",
  tips: "Mẹo: đáp án thường nằm ở câu cuối của người nữ ('-ㄹ게요' — tôi sẽ…). Từ khóa: -ㄹ게요 (tôi sẽ…), 가 볼게요 (tôi sẽ thử đi), 해야겠어요 (tôi phải…). Bẫy: việc người nam gợi ý nhưng người nữ không đồng ý; việc đã làm rồi (quá khứ); việc của người khác.",
  quiz: [
    { q: "Người nữ nói: '오늘 밤 7시에 도서관에서 만나요.' (Tối nay 7 giờ gặp ở thư viện.) Cô ấy sẽ làm gì tiếp theo?", o: ["Tối nay 7 giờ đến thư viện học", "Sáng mai đến thư viện", "Ở nhà học một mình", "Không học nữa"], a: 0, why: "Cô ấy đã hẹn rõ: tối nay 7 giờ, ở thư viện. Việc tiếp theo là việc cô ấy vừa hẹn." },
    { q: "Đáp án của dạng này thường nằm ở đâu?", o: ["1–2 câu cuối của người nữ", "Câu đầu tiên", "Giữa đoạn", "Tiêu đề bài nghe"], a: 0, why: "Người nữ quyết định làm gì ở cuối đoạn, sau khi nghe gợi ý. Đáp án thường ở 1–2 câu cuối." },
    { q: "Người nam gợi ý đi hiệu thuốc, người nữ nói '괜찮아요. 집에 약이 있어요.' (Không sao. Ở nhà có thuốc rồi.) Cô ấy sẽ làm gì?", o: ["Ở nhà uống thuốc đã có", "Đi hiệu thuốc mua thuốc", "Đi bệnh viện", "Không uống thuốc"], a: 0, why: "Cô ấy từ chối gợi ý: ở nhà đã có thuốc. Việc cô ấy làm là uống thuốc ở nhà, không phải đi mua." }
  ] },
{ name: "Nghe dạng 5 — Câu 13–16: Câu đúng với nội dung nghe", level: "TOPIK II", skill: "listen", range: "Câu 13–16",
  explain: "Ví dụ trước: nghe đoạn giới thiệu bảo tàng: '박물관은 오전 10시에 엽니다. 오후 6시에 닫습니다. 월요일에는 쉽니다. 입장료는 어른 5,000원, 학생 3,000원입니다.' (Bảo tàng mở cửa 10 giờ sáng, đóng cửa 6 giờ chiều, nghỉ thứ Hai. Vé người lớn 5.000 won, học sinh 3.000 won.) Câu đúng: '박물관은 월요일에 쉽니다.' (Bảo tàng nghỉ thứ Hai.) Câu sai: '박물관은 월요일에도 엽니다.' (đổi nghỉ thành mở).",
  examples: [ { t: "'박물관은 오전 10시에 엽니다. 오후 6시에 닫습니다. 월요일에는 쉽니다.' (Bảo tàng mở cửa 10 giờ sáng, đóng cửa 6 giờ chiều, nghỉ thứ Hai.)", s: "박물관은 오전 10시에 엽니다. 오후 6시에 닫습니다." } ],
  rule: "Dạng bài: nghe đoạn nói, chọn câu đúng với nội dung đã nghe. Các bước: 1) Trước khi nghe, đọc nhanh 4 lựa chọn: mỗi câu nói về gì. 2) Nghe: chú ý đúng chỗ mỗi lựa chọn nói tới. 3) Loại câu sai sự thật, dù chỉ sai 1 từ: số, giờ, người, nơi. 4) Câu còn lại là đáp án.",
  tips: "Mẹo: đọc lựa chọn trước khi nghe thì biết phải nghe chỗ nào. Từ khóa: 시간 (giờ), 장소 (nơi), 사람 (người), 이유 (lý do). Bẫy: đổi số (2 tuần thành 2 tháng); đổi người (người nam thành người nữ); câu đúng một nửa, sai một nửa; câu nói chuyện không có trong bài.",
  quiz: [
    { q: "Nghe: bảo tàng mở 10 giờ sáng, đóng 6 giờ chiều, nghỉ thứ Hai. Câu nào đúng?", o: ["Bảo tàng nghỉ vào thứ Hai", "Bảo tàng mở cửa lúc 9 giờ sáng", "Bảo tàng đóng cửa lúc 9 giờ tối", "Bảo tàng mở cửa cả thứ Hai"], a: 0, why: "Bài nghe nói rõ: nghỉ thứ Hai. Các câu còn lại đổi giờ hoặc đổi nghỉ thành mở." },
    { q: "Làm dạng này, nên làm gì TRƯỚC khi nghe?", o: ["Đọc nhanh 4 lựa chọn", "Nghe 2 lần rồi mới đọc", "Đoán đáp án trước", "Ghi chép mọi từ nghe được"], a: 0, why: "Đọc lựa chọn trước thì biết mỗi câu hỏi về giờ, người hay nơi — nghe đúng chỗ đó." },
    { q: "Lựa chọn nói đúng một nửa, sai một nửa. Chọn hay loại?", o: ["Loại", "Chọn", "Để lại cuối cùng", "Chọn nếu câu dài nhất"], a: 0, why: "Câu đúng với nội dung phải đúng hết. Đúng một nửa, sai một nửa vẫn là câu sai." }
  ] },
{ name: "Nghe dạng 6 — Câu 17–20: Ý chính của người nam", level: "TOPIK II", skill: "listen", range: "Câu 17–20",
  explain: "Ví dụ trước: người nam nói dài về việc đi xe đạp đi làm: '차를 타면 편하지만 운동이 안 돼요. 자전거를 타면 건강에도 좋고 돈도 아낄 수 있어요. 그래서 저는 자전거로 출근해요.' (Đi ô tô thì tiện nhưng không vận động. Đi xe đạp thì tốt cho sức khỏe lại tiết kiệm tiền. Vì vậy tôi đi làm bằng xe đạp.) Ý chính: đi xe đạp đi làm vừa khỏe vừa tiết kiệm.",
  examples: [ { t: "'그래서 저는 자전거로 출근해요.' (Vì vậy tôi đi làm bằng xe đạp.) — Câu sau 'vì vậy' là ý chính.", s: "그래서 저는 자전거로 출근해요." } ],
  rule: "Dạng bài: nghe người nam nói dài, chọn ý chính anh ấy muốn nói. Các bước: 1) Nghe: người nam nói về chuyện gì. 2) Tìm câu anh ấy lặp lại hoặc nói ở cuối ('그래서' — vì vậy). 3) Loại câu chỉ là ví dụ hoặc lý do nhỏ. 4) Chọn câu tóm gọn cả đoạn.",
  tips: "Mẹo: ý chính thường ở câu cuối sau '그래서' (vì vậy) hoặc '그러니까' (vì thế). Từ khóa: 그래서 (vì vậy), 가장 중요한 것은 (quan trọng nhất là), 저는 생각해요 (tôi nghĩ là). Bẫy: đáp án nhắc lại 1 ví dụ trong bài; đáp án nói ngược ý người nam; đáp án thêm chuyện không có trong bài.",
  quiz: [
    { q: "Người nam nói: đi xe đạp tốt cho sức khỏe, tiết kiệm tiền, vì vậy tôi đi làm bằng xe đạp. Ý chính là gì?", o: ["Đi xe đạp đi làm vừa khỏe vừa tiết kiệm", "Đi ô tô rất tiện", "Đi xe đạp rất mệt", "Tôi không thích đi làm"], a: 0, why: "Câu cuối sau 'vì vậy' là ý chính: đi xe đạp đi làm. Các câu còn lại là ví dụ hoặc nói ngược ý." },
    { q: "Tìm ý chính, nên chú ý từ nào nhất?", o: ["그래서 (vì vậy)", "예를 들어 (ví dụ)", "처음에 (lúc đầu)", "가끔 (thỉnh thoảng)"], a: 0, why: "'Vì vậy' mở đầu câu kết luận — ý chính thường nằm ngay sau đó." },
    { q: "Đáp án nhắc lại đúng 1 ví dụ trong bài nghe. Đó có phải ý chính không?", o: ["Không — ví dụ chỉ là chi tiết", "Có — ví dụ là ý chính", "Có nếu ví dụ dài", "Không biết được"], a: 0, why: "Ví dụ chỉ làm rõ ý chính, không phải ý chính. Ý chính là câu tóm gọn cả đoạn." }
  ] },
{ name: "Nghe dạng 7 — Câu 21, 25, 31, 37: Ý chính của bài nghe dài", level: "TOPIK II", skill: "listen", range: "Câu 21, 25, 31, 37",
  explain: "Ví dụ trước: nghe bài nói dài về đọc sách điện tử. Người nói kể nhiều ví dụ (đọc trên tàu, đọc trước khi ngủ, sách rẻ hơn) rồi kết: '그래서 전자책은 바쁜 현대인에게 가장 알맞은 독서 방법입니다.' (Vì vậy sách điện tử là cách đọc phù hợp nhất với người hiện đại bận rộn.) Ý chính: sách điện tử phù hợp với người bận rộn.",
  examples: [ { t: "'그래서 전자책은 바쁜 현대인에게 가장 알맞은 독서 방법입니다.' (Vì vậy sách điện tử là cách đọc phù hợp nhất với người hiện đại bận rộn.)", s: "그래서 전자책은 바쁜 현대인에게 가장 알맞은 독서 방법입니다." } ],
  rule: "Dạng bài: câu đầu tiên của mỗi cặp câu 21–50. Nghe 1 bài nói dài (2–3 phút), trả lời 2 câu. Câu này hỏi ý chính của cả bài. Các bước: 1) Nghe lần đầu: bài nói về chuyện gì. 2) Ghi nhớ câu mở đầu và câu kết luận. 3) Tìm ý người nói quay lại nhiều lần. 4) Chọn câu tóm gọn cả bài, không chọn câu chỉ đúng 1 đoạn.",
  tips: "Mẹo: nghe xong câu này thì giữ lại ý chính trong đầu — câu sau vẫn hỏi cùng bài nghe. Từ khóa: 결론적으로 (tóm lại), 결국 (cuối cùng), 가장 중요한 것은 (quan trọng nhất là). Bẫy: đáp án chỉ đúng 1 đoạn đầu; đáp án là ý phụ người nói nhắc qua; đáp án thêm ý ngoài bài.",
  quiz: [
    { q: "Câu 21, 25, 31, 37 hỏi gì?", o: ["Ý chính của bài nghe dài", "Câu nói tiếp theo", "Người nam là ai", "Thái độ người nói"], a: 0, why: "4 câu này đều hỏi ý chính (중심 내용) của bài nghe dài, mỗi bài nghe 2 câu hỏi." },
    { q: "Nghe bài nói dài, tìm ý chính ở đâu chắc nhất?", o: ["Câu mở đầu và câu kết luận", "Câu giữa bài", "Tên người nói", "Từ khó nhất"], a: 0, why: "Bài nói dài thường mở đầu bằng chủ đề và kết luận bằng ý chính. Nghe kỹ 2 chỗ đó." },
    { q: "Làm xong câu 21 rồi, câu 22 hỏi gì?", o: ["Vẫn hỏi cùng bài nghe vừa nghe", "Hỏi bài nghe khác", "Hỏi lại câu 21", "Hỏi về từ mới"], a: 0, why: "Câu 21–22 là 1 cặp: cùng 1 bài nghe, 2 câu hỏi. Đừng quên nội dung bài nghe sau câu 21." }
  ] },
{ name: "Nghe dạng 8 — Câu 22, 24, 26, 28, 30, 34, 36, 38, 40, 42, 45, 47, 49: Câu đúng với nội dung nghe (cặp câu)", level: "TOPIK II", skill: "listen", range: "Câu 22, 24, 26, 28, 30, 34, 36, 38, 40, 42, 45, 47, 49",
  explain: "Ví dụ trước: nghe bài nói về chợ truyền thống. Người nói kể: chợ mở từ sáng sớm, bán rau tươi, giá rẻ hơn siêu thị. Câu hỏi: '들은 내용과 같은 것을 고르십시오.' (Chọn câu đúng với nội dung đã nghe.) Câu đúng: '시장에서는 신선한 채소를 싸게 살 수 있습니다.' (Ở chợ mua được rau tươi với giá rẻ.) Câu sai: '시장은 오후에만 엽니다.' (Chợ chỉ mở buổi chiều — bài nghe nói mở từ sáng sớm.)",
  examples: [ { t: "'시장에서는 신선한 채소를 싸게 살 수 있습니다.' (Ở chợ mua được rau tươi với giá rẻ.) — Câu này khớp hết với bài nghe.", s: "시장에서는 신선한 채소를 싸게 살 수 있습니다." } ],
  rule: "Dạng bài: câu thứ hai của mỗi cặp câu 21–50. Hỏi câu nào đúng với nội dung bài nghe dài. Các bước: 1) Dùng lại trí nhớ về bài nghe vừa nghe ở câu đầu. 2) Đọc từng lựa chọn, đối chiếu với bài nghe. 3) Loại câu sai 1 chi tiết: giờ, số, người, nơi, lý do. 4) Câu còn lại là đáp án.",
  tips: "Mẹo: câu này KHÔNG cần nghe lại — dùng trí nhớ từ lúc làm câu đầu của cặp. Từ khóa: 같은 것 (giống nhau), 사실 (sự thật), 아닙니다 (không phải). Bẫy: đổi số lượng; đổi thứ tự trước–sau; câu đúng với lẽ thường nhưng bài nghe không nói; câu nói ngược bài nghe.",
  quiz: [
    { q: "Câu 22, 24, 26… hỏi gì?", o: ["Câu đúng với nội dung bài nghe", "Ý chính của bài nghe", "Thái độ người nói", "Câu nói tiếp theo"], a: 0, why: "Các câu chẵn này đều hỏi 'câu nào đúng với nội dung đã nghe' (들은 내용과 같은 것)." },
    { q: "Lựa chọn nói đúng với lẽ thường nhưng bài nghe không hề nói tới. Chọn hay loại?", o: ["Loại", "Chọn", "Chọn nếu nghe hợp lý", "Để lại xem sau"], a: 0, why: "Đáp án phải đúng với BÀI NGHE, không phải đúng với lẽ thường. Bài không nói tới thì loại." },
    { q: "Làm câu thứ hai của cặp, có cần nghe lại bài không?", o: ["Không — dùng trí nhớ lúc làm câu đầu", "Có — bài sẽ phát lại", "Có — nghe lại từ đầu", "Không — đoán luôn"], a: 0, why: "Bài nghe chỉ phát 1 lần cho cả cặp. Câu đầu đã nghe rồi thì dùng trí nhớ đó làm câu sau." }
  ] },
{ name: "Nghe dạng 9 — Câu 23, 27, 35: Người nói đang làm gì", level: "TOPIK II", skill: "listen", range: "Câu 23, 27, 35",
  explain: "Ví dụ trước: người nam nói: '여러분, 오늘은 우리 동네 환경 문제에 대해 이야기하려고 합니다. 먼저 사진을 보세요.' (Các bạn, hôm nay tôi muốn nói về vấn đề môi trường ở khu phố chúng ta. Trước hết hãy xem ảnh này.) Người nam đang làm gì? Anh ấy đang giới thiệu chủ đề bài nói. Đáp án: '주제를 소개하고 있다.' (Đang giới thiệu chủ đề.)",
  examples: [ { t: "'오늘은 우리 동네 환경 문제에 대해 이야기하려고 합니다.' (Hôm nay tôi muốn nói về vấn đề môi trường ở khu phố chúng ta.) — Câu mở đầu lộ mục đích nói.", s: "오늘은 우리 동네 환경 문제에 대해 이야기하려고 합니다." } ],
  rule: "Dạng bài: nghe bài nói, chọn xem người nói đang làm gì (mục đích nói). Các bước: 1) Nghe: người nói nói với ai, ở đâu. 2) Nghe câu đầu: anh ấy mở đầu bằng gì (giới thiệu, nhờ giúp, xin lỗi, thuyết phục). 3) Loại đáp án nói về nội dung, không nói về hành động. 4) Chọn hành động khớp với câu mở đầu.",
  tips: "Mẹo: đáp án thường là động từ: 소개하다 (giới thiệu), 부탁하다 (nhờ), 사과하다 (xin lỗi), 설득하다 (thuyết phục), 설명하다 (giải thích). Từ khóa: -려고 합니다 (tôi muốn…), -아/어 주세요 (xin hãy…), 죄송합니다 (xin lỗi). Bẫy: đáp án nói đúng nội dung nhưng sai hành động; đáp án là việc người nghe sẽ làm, không phải việc người nói đang làm.",
  quiz: [
    { q: "Người nói mở đầu: '오늘은 우리 동네 환경 문제에 대해 이야기하려고 합니다.' (Hôm nay tôi muốn nói về vấn đề môi trường.) Anh ấy đang làm gì?", o: ["Giới thiệu chủ đề bài nói", "Xin lỗi mọi người", "Nhờ mọi người giúp đỡ", "Kể chuyện cười"], a: 0, why: "'Tôi muốn nói về…' là câu giới thiệu chủ đề. Các đáp án khác không khớp câu mở đầu." },
    { q: "Dạng này hỏi 'người nói đang làm gì'. Nên nghe kỹ chỗ nào nhất?", o: ["Câu mở đầu của bài nói", "Câu cuối của bài nói", "Tên người nói", "Từ khó nhất"], a: 0, why: "Mục đích nói thường lộ ngay ở câu mở đầu: giới thiệu, nhờ, xin lỗi hay thuyết phục." },
    { q: "Đáp án nói đúng nội dung bài nghe nhưng không phải hành động của người nói. Chọn hay loại?", o: ["Loại", "Chọn", "Chọn nếu nội dung đúng", "Để lại cuối cùng"], a: 0, why: "Dạng này hỏi người nói ĐANG LÀM GÌ, không hỏi bài nói VỀ CÁI GÌ. Đáp án chỉ đúng nội dung thì loại." }
  ] },
{ name: "Nghe dạng 10 — Câu 29: Người nam là ai", level: "TOPIK II", skill: "listen", range: "Câu 29",
  explain: "Ví dụ trước: nghe người nam nói: '안녕하세요. 저는 서울대학교에서 한국 문학을 가르치고 있습니다. 오늘은 시에 대해 이야기하겠습니다.' (Xin chào. Tôi đang dạy văn học Hàn Quốc ở Đại học Quốc gia Seoul. Hôm nay tôi sẽ nói về thơ.) Người nam là ai? Giáo viên đại học (대학교수).",
  examples: [ { t: "'저는 서울대학교에서 한국 문학을 가르치고 있습니다.' (Tôi đang dạy văn học Hàn Quốc ở Đại học Quốc gia Seoul.) — Nghề lộ qua việc anh ấy làm và nơi anh ấy làm.", s: "저는 서울대학교에서 한국 문학을 가르치고 있습니다." } ],
  rule: "Dạng bài: nghe người nam tự giới thiệu hoặc nói về công việc, chọn xem anh ấy là ai. Các bước: 1) Nghe: anh ấy nói mình làm gì, ở đâu. 2) Tìm từ chỉ nghề: 가르치다 (dạy), 연구하다 (nghiên cứu), 치료하다 (chữa bệnh). 3) Loại nghề gần giống nhưng sai nơi làm. 4) Chọn nghề khớp cả việc làm + nơi làm.",
  tips: "Mẹo: nghề thường lộ ở câu đầu ('저는 …에서 일하고 있습니다' — tôi đang làm việc ở…). Từ khóa: 교수 (giáo sư), 의사 (bác sĩ), 기자 (phóng viên), 연구원 (nhà nghiên cứu). Bẫy: đáp án là nghề của người được nhắc tới, không phải của người nói; đáp án đúng nghề nhưng sai nơi làm; đáp án là nghề chung chung (vd '선생님' thay vì '대학교수').",
  quiz: [
    { q: "Người nam nói: '저는 병원에서 환자를 치료하고 있습니다.' (Tôi đang chữa bệnh cho bệnh nhân ở bệnh viện.) Anh ấy là ai?", o: ["Bác sĩ", "Giáo viên", "Phóng viên", "Đầu bếp"], a: 0, why: "Chữa bệnh cho bệnh nhân ở bệnh viện là việc của bác sĩ." },
    { q: "Tìm nghề của người nói, nên nghe kỹ từ nào?", o: ["Động từ chỉ công việc (dạy, chữa bệnh, nghiên cứu)", "Tên thành phố", "Giờ giấc", "Thời tiết"], a: 0, why: "Nghề lộ qua việc người đó làm: dạy → giáo viên, chữa bệnh → bác sĩ, nghiên cứu → nhà nghiên cứu." },
    { q: "Người nam nhắc tới '제 친구는 의사입니다.' (Bạn tôi là bác sĩ.) nhưng anh ấy dạy ở trường. Anh ấy là ai?", o: ["Giáo viên", "Bác sĩ", "Bạn của bác sĩ", "Không biết được"], a: 0, why: "Bác sĩ là nghề của bạn anh ấy, không phải của anh ấy. Anh ấy dạy ở trường nên là giáo viên." }
  ] },
{ name: "Nghe dạng 11 — Câu 32, 48, 50: Thái độ người nói", level: "TOPIK II", skill: "listen", range: "Câu 32, 48, 50",
  explain: "Ví dụ trước: nghe người nữ nói về quy định mới: '이 규정은 학생들에게 너무 엄격합니다. 저는 이 규정에 반대합니다.' (Quy định này quá nghiêm khắc với học sinh. Tôi phản đối quy định này.) Thái độ: phản đối (반대). Nếu cô ấy nói '이 규정은 필요하다고 생각합니다.' (Tôi nghĩ quy định này là cần thiết.) thì thái độ là tán thành (찬성).",
  examples: [ { t: "'저는 이 규정에 반대합니다.' (Tôi phản đối quy định này.) — Thái độ nằm ở từ đánh giá 'phản đối'.", s: "저는 이 규정에 반대합니다." } ],
  rule: "Dạng bài: nghe bài nói, chọn thái độ của người nói (tán thành, phản đối, lo lắng, tiếc nuối…). Các bước: 1) Nghe: người nói nói về chuyện gì. 2) Tìm từ đánh giá: 좋다/나쁘다 (tốt/xấu), 필요하다 (cần thiết), 반대하다 (phản đối), 걱정되다 (lo lắng). 3) Nghe giọng điệu: câu cảm thán, từ nhấn mạnh. 4) Chọn thái độ khớp với từ đánh giá.",
  tips: "Mẹo: thái độ nằm ở từ đánh giá, không nằm ở nội dung sự việc. Từ khóa: 찬성하다 (tán thành), 반대하다 (phản đối), 아쉽다 (tiếc), 걱정되다 (lo lắng), 만족하다 (hài lòng). Bẫy: đáp án nói đúng nội dung nhưng sai thái độ; đáp án là thái độ của người khác trong bài; đáp án dùng từ đánh giá trái ngược (vd 'tán thành' thay vì 'phản đối'). Lưu ý: câu 50 có kỳ thi hỏi thái độ, có kỳ thi hỏi cách nói của người nam — đọc kỹ câu hỏi.",
  quiz: [
    { q: "Người nói: '이 규정에 반대합니다.' (Tôi phản đối quy định này.) Thái độ của cô ấy là gì?", o: ["Phản đối", "Tán thành", "Không quan tâm", "Vui mừng"], a: 0, why: "'Phản đối' (반대합니다) nói thẳng thái độ. Các đáp án khác trái với từ cô ấy dùng." },
    { q: "Tìm thái độ, nên nghe từ loại nào nhất?", o: ["Từ đánh giá (tốt, xấu, cần thiết, phản đối)", "Tên riêng", "Con số", "Địa điểm"], a: 0, why: "Thái độ nằm ở từ đánh giá: tốt/xấu, cần thiết, phản đối, lo lắng. Nội dung sự việc không nói thái độ." },
    { q: "Câu 50 hỏi gì?", o: ["Thái độ hoặc cách nói của người nam (tùy kỳ thi)", "Luôn hỏi thái độ", "Luôn hỏi cách nói", "Hỏi ý chính"], a: 0, why: "Câu 50 có kỳ thi hỏi thái độ của người nam, có kỳ thi hỏi cách anh ấy nói. Đọc kỹ câu hỏi trước khi chọn." }
  ] },
{ name: "Nghe dạng 12 — Câu 33, 43: Bài nói về cái gì", level: "TOPIK II", skill: "listen", range: "Câu 33, 43",
  explain: "Ví dụ trước: nghe bài nói kể về một ngôi làng. Dân làng cùng nhau trồng cây, mở chợ cuối tuần, khách du lịch tới ngày càng đông. Bài nói về cái gì? Về sự thay đổi của ngôi làng (마을의 변화). Không phải về cây, về chợ hay về khách du lịch riêng — đó chỉ là chi tiết.",
  examples: [ { t: "'마을 사람들은 함께 나무를 심고 주말 장터를 열었습니다. 관광객도 점점 많아졌습니다.' (Dân làng cùng nhau trồng cây, mở chợ cuối tuần. Khách du lịch cũng ngày càng đông.) — Cả 3 chi tiết đều nói về 1 chủ đề chung.", s: "마을 사람들은 함께 나무를 심고 주말 장터를 열었습니다." } ],
  rule: "Dạng bài: nghe bài nói dài, chọn chủ đề chung của cả bài. Các bước: 1) Nghe hết bài: các đoạn đều nói về chuyện gì. 2) Tìm từ lặp lại nhiều lần trong bài. 3) Loại đáp án chỉ đúng 1 đoạn. 4) Chọn đáp án bao được cả bài.",
  tips: "Mẹo: chủ đề là từ chung nhất, bao được mọi chi tiết. Từ khóa: -에 대한 (về…), 주제 (chủ đề), 이야기 (câu chuyện). Bẫy: đáp án là 1 chi tiết trong bài (vd 'chợ cuối tuần'); đáp án quá rộng (vd 'cuộc sống' cho bài chỉ nói về 1 ngôi làng); đáp án thêm chuyện ngoài bài.",
  quiz: [
    { q: "Bài nói kể: dân làng trồng cây, mở chợ cuối tuần, khách du lịch tới đông. Bài nói về cái gì?", o: ["Sự thay đổi của ngôi làng", "Cách trồng cây", "Chợ cuối tuần", "Khách du lịch"], a: 0, why: "Trồng cây, mở chợ, khách tới đông đều là dấu hiệu ngôi làng thay đổi. Chủ đề chung là sự thay đổi của ngôi làng." },
    { q: "Tìm chủ đề, nên chú ý gì nhất?", o: ["Từ lặp lại nhiều lần trong bài", "Từ khó nhất", "Câu đầu tiên", "Tên người nói"], a: 0, why: "Từ lặp lại nhiều lần là sợi chỉ chung của cả bài — đó là chủ đề." },
    { q: "Đáp án chỉ đúng 1 đoạn trong bài. Đó có phải chủ đề không?", o: ["Không — chủ đề phải bao được cả bài", "Có — 1 đoạn là đủ", "Có nếu đoạn đó dài nhất", "Không biết được"], a: 0, why: "Chủ đề phải bao được cả bài. Đáp án chỉ đúng 1 đoạn là chi tiết, không phải chủ đề." }
  ] },
{ name: "Nghe dạng 13 — Câu 39: Chuyện gì xảy ra trước đó", level: "TOPIK II", skill: "listen", range: "Câu 39",
  explain: "Ví dụ trước: nghe đoạn hội thoại: '남자: 회의가 벌써 끝났어요? 여자: 네, 조금 전에 끝났어요. 남자: 아, 제가 늦었네요. 다음 회의는 언제예요?' (Nam: Cuộc họp đã kết thúc rồi à? Nữ: Vâng, vừa kết thúc lúc nãy. Nam: À, tôi đến muộn rồi. Cuộc họp sau khi nào?) Chuyện gì xảy ra trước đó? Người nam đến muộn nên lỡ cuộc họp. Đáp án: '남자가 회의에 늦었다.' (Người nam đến muộn cuộc họp.)",
  examples: [ { t: "'여자: 네, 조금 전에 끝났어요. 남자: 아, 제가 늦었네요.' (Nữ: Vâng, vừa kết thúc lúc nãy. Nam: À, tôi đến muộn rồi.) — 2 câu này là manh mối.", s: "조금 전에 끝났어요." } ],
  rule: "Dạng bài: nghe đoạn hội thoại đang diễn ra, đoán chuyện gì đã xảy ra TRƯỚC đó. Các bước: 1) Nghe: hai người đang nói về chuyện gì. 2) Tìm manh mối: '벌써' (đã rồi), '조금 전에' (lúc nãy), '늦었다' (đã muộn). 3) Ghép manh mối thành chuyện đã xảy ra. 4) Chọn đáp án khớp với manh mối, không thêm chuyện ngoài.",
  tips: "Mẹo: manh mối thường là từ chỉ thời gian đã qua. Từ khóa: 벌써 (đã rồi), 조금 전에 (lúc nãy), 어제 (hôm qua), 이미 (đã). Bẫy: đáp án nói chuyện sẽ xảy ra sau (tương lai); đáp án nói chuyện đang xảy ra; đáp án thêm chi tiết bài không hề nhắc.",
  quiz: [
    { q: "Người nữ nói: '회의가 조금 전에 끝났어요.' (Cuộc họp vừa kết thúc lúc nãy.) Người nam nói: '제가 늦었네요.' (Tôi đến muộn rồi.) Chuyện gì đã xảy ra trước đó?", o: ["Người nam đến muộn nên lỡ cuộc họp", "Cuộc họp sẽ bắt đầu", "Người nam đến sớm", "Cuộc họp bị hủy"], a: 0, why: "Cuộc họp đã kết thúc + người nam nói mình đến muộn = anh ấy lỡ cuộc họp vì đến muộn." },
    { q: "Tìm chuyện đã xảy ra trước đó, nên nghe từ nào nhất?", o: ["Từ chỉ thời gian đã qua (vừa rồi, đã, lúc nãy)", "Từ chỉ tương lai", "Tên người", "Con số"], a: 0, why: "Chuyện trước đó lộ qua từ chỉ thời gian đã qua: 'vừa rồi', 'đã', 'lúc nãy'." },
    { q: "Đáp án nói về chuyện sẽ xảy ra sau. Chọn hay loại?", o: ["Loại", "Chọn", "Chọn nếu nghe hợp lý", "Để lại cuối cùng"], a: 0, why: "Dạng này hỏi chuyện ĐÃ xảy ra TRƯỚC đó. Đáp án nói chuyện tương lai thì loại." }
  ] },
{ name: "Nghe dạng 14 — Câu 41: Ý chính của bài giảng", level: "TOPIK II", skill: "listen", range: "Câu 41",
  explain: "Ví dụ trước: nghe bài giảng về giấc ngủ. Giảng viên kể nhiều nghiên cứu (ngủ đủ giúp nhớ bài, thiếu ngủ làm giảm tập trung) rồi kết: '따라서 충분한 수면은 학습의 기본 조건입니다.' (Vì vậy ngủ đủ là điều kiện cơ bản của việc học.) Ý chính của bài giảng: ngủ đủ là điều kiện cơ bản của việc học.",
  examples: [ { t: "'따라서 충분한 수면은 학습의 기본 조건입니다.' (Vì vậy ngủ đủ là điều kiện cơ bản của việc học.) — Câu kết luận là ý chính của bài giảng.", s: "따라서 충분한 수면은 학습의 기본 조건입니다." } ],
  rule: "Dạng bài: nghe 1 bài giảng (강연), chọn ý chính của bài giảng. Các bước: 1) Nghe: bài giảng nói về chủ đề gì. 2) Nghe kỹ câu mở đầu (giới thiệu chủ đề) và câu kết luận (sau '따라서' — vì vậy). 3) Loại đáp án chỉ là 1 nghiên cứu hoặc 1 ví dụ trong bài. 4) Chọn câu tóm gọn kết luận của giảng viên.",
  tips: "Mẹo: bài giảng có cấu trúc rõ: chủ đề → ví dụ/nghiên cứu → kết luận. Ý chính nằm ở kết luận. Từ khóa: 따라서 (vì vậy), 결론적으로 (tóm lại), 오늘 강연의 핵심은 (điểm chính của bài giảng hôm nay là). Bẫy: đáp án là 1 nghiên cứu trong bài; đáp án là ý kiến của người khác được trích dẫn; đáp án thêm ý ngoài bài giảng.",
  quiz: [
    { q: "Bài giảng kết: '따라서 충분한 수면은 학습의 기본 조건입니다.' (Vì vậy ngủ đủ là điều kiện cơ bản của việc học.) Ý chính của bài giảng là gì?", o: ["Ngủ đủ là điều kiện cơ bản của việc học", "Thiếu ngủ làm giảm tập trung", "Ngủ giúp nhớ bài", "Học sinh nên ngủ trưa"], a: 0, why: "Câu sau 'vì vậy' là kết luận — ý chính của bài giảng. Các câu còn lại chỉ là nghiên cứu hoặc ví dụ trong bài." },
    { q: "Bài giảng thường có cấu trúc nào?", o: ["Chủ đề → ví dụ → kết luận", "Kết luận → ví dụ → chủ đề", "Ví dụ → chủ đề → ví dụ", "Không có cấu trúc"], a: 0, why: "Bài giảng mở đầu bằng chủ đề, đưa ví dụ và nghiên cứu, rồi kết luận. Ý chính nằm ở kết luận." },
    { q: "Đáp án là ý kiến của một nhà nghiên cứu được trích dẫn trong bài giảng. Đó có phải ý chính không?", o: ["Không — ý kiến trích dẫn chỉ là bằng chứng", "Có — trích dẫn là ý chính", "Có nếu trích dẫn dài", "Không biết được"], a: 0, why: "Ý kiến trích dẫn chỉ là bằng chứng cho kết luận của giảng viên. Ý chính là kết luận của chính giảng viên." }
  ] },
{ name: "Nghe dạng 15 — Câu 44, 46: Chi tiết cụ thể và cách nói", level: "TOPIK II", skill: "listen", range: "Câu 44, 46",
  explain: "Ví dụ trước: nghe bài nói về một loại cây mới: '이 나무는 일 년에 두 번 꽃이 피고, 꽃 색깔은 흰색입니다.' (Cây này một năm nở hoa hai lần, hoa màu trắng.) Câu 44 hỏi: cây này thế nào? Đáp án: '일 년에 두 번 꽃이 피고 꽃이 희다.' (Một năm nở hoa hai lần, hoa màu trắng.) Câu 46 hỏi cách người nữ nói: cô ấy nói chậm rãi, rõ ràng để giải thích.",
  examples: [ { t: "'이 나무는 일 년에 두 번 꽃이 피고, 꽃 색깔은 흰색입니다.' (Cây này một năm nở hoa hai lần, hoa màu trắng.) — Câu 44 kiểm tra từng đặc điểm này.", s: "이 나무는 일 년에 두 번 꽃이 피고, 꽃 색깔은 흰색입니다." } ],
  rule: "Dạng bài: 2 câu cuối của 2 cặp khác nhau. Câu 44 hỏi chi tiết cụ thể: đối tượng được nói tới có đặc điểm gì. Câu 46 hỏi cách nói: người nữ nói như thế nào (giọng điệu, tốc độ, mục đích). Các bước: 1) Câu 44: nghe lại trong đầu đặc điểm của đối tượng (màu, số, hình dạng). 2) Chọn đáp án khớp hết mọi đặc điểm. 3) Câu 46: nghe giọng điệu người nữ: cô ấy đang giải thích, thuyết phục hay kể chuyện. 4) Chọn cách nói khớp với giọng điệu.",
  tips: "Mẹo: câu 44 kiểm tra trí nhớ chi tiết — nghe kỹ số và màu. Câu 46 kiểm tra giọng điệu — không kiểm tra nội dung. Từ khóa câu 44: 특징 (đặc điểm), 색깔 (màu sắc), 크기 (kích thước). Từ khóa câu 46: 천천히 (chậm rãi), 강하게 (mạnh mẽ), 부드럽게 (nhẹ nhàng), 설명하듯이 (như đang giải thích). Bẫy: câu 44 đổi 1 đặc điểm (vd 'hai lần' thành 'một lần'); câu 46 chọn cách nói trái giọng điệu (vd 'nói nhanh' trong khi cô ấy nói chậm rãi).",
  quiz: [
    { q: "Nghe: cây này một năm nở hoa hai lần, hoa màu trắng. Câu 44 hỏi cây này thế nào. Đáp án nào đúng?", o: ["Một năm nở hoa hai lần, hoa màu trắng", "Một năm nở hoa một lần, hoa màu trắng", "Một năm nở hoa hai lần, hoa màu đỏ", "Một năm nở hoa ba lần, hoa màu trắng"], a: 0, why: "Đáp án đúng phải khớp hết: hai lần + hoa trắng. Sai 1 đặc điểm là sai." },
    { q: "Câu 46 hỏi gì?", o: ["Người nữ nói như thế nào", "Người nữ nói về cái gì", "Người nữ là ai", "Người nữ sẽ làm gì"], a: 0, why: "Câu 46 hỏi cách nói (말하는 방식): giọng điệu, tốc độ, mục đích nói — không hỏi nội dung." },
    { q: "Người nữ nói chậm rãi, rõ ràng để giải thích. Cách nói của cô ấy là gì?", o: ["Nói chậm rãi như đang giải thích", "Nói nhanh và mạnh mẽ", "Nói đùa", "Nói với giọng tức giận"], a: 0, why: "Chậm rãi + rõ ràng + giải thích = cách nói giải thích. Các đáp án khác trái giọng điệu." }
  ] },
{ name: "Chiến thuật Nghe câu 21–22", level: "TOPIK II", skill: "listen", range: "Câu 21–22",
  explain: "Ví dụ trước — nghe cả đoạn rồi làm 2 câu. Đoạn hội thoại về học trực tuyến hay học ở lớp: '여자: 요즘 온라인 수업이 많아졌어요. 남자: 네, 그런데 온라인 수업은 집중하기 어려워요. 직접 만나서 배우는 게 더 좋아요. 여자: 맞아요. 질문도 바로 할 수 있고요. 남자: 그래서 저는 오프라인 수업을 선택할 거예요.' (Nữ: Dạo này lớp học trực tuyến nhiều lên. Nam: Vâng, nhưng học trực tuyến khó tập trung. Gặp trực tiếp để học thì tốt hơn. Nữ: Đúng vậy. Hỏi cũng hỏi ngay được. Nam: Vì vậy tôi sẽ chọn lớp học trực tiếp.) Câu 21 (ý chính): '남자는 오프라인 수업을 더 좋아한다.' (Người nam thích lớp học trực tiếp hơn.) Câu 22 (nội dung): '온라인 수업은 집중하기 어렵다.' (Học trực tuyến khó tập trung.)",
  examples: [ { t: "'남자: 그래서 저는 오프라인 수업을 선택할 거예요.' (Nam: Vì vậy tôi sẽ chọn lớp học trực tiếp.) — Câu 21 hỏi ý chính này.", s: "그래서 저는 오프라인 수업을 선택할 거예요." }, { t: "'온라인 수업은 집중하기 어려워요.' (Học trực tuyến khó tập trung.) — Câu 22 hỏi chi tiết này.", s: "온라인 수업은 집중하기 어려워요." } ],
  rule: "Dạng bài: cặp câu đầu tiên của phần nghe dài (câu 21–22). 1 đoạn hội thoại dài → 2 câu hỏi. Câu 21 hỏi ý chính của đoạn. Câu 22 hỏi câu đúng với nội dung. Các bước: 1) Đọc trước câu 21 và 22: biết mình phải tìm ý chính + 1 chi tiết. 2) Nghe hết đoạn: ai nói gì, ý nào lặp lại. 3) Làm câu 21 trước: tìm ý người nói quay lại nhiều lần (thường ở câu cuối sau '그래서'). 4) Làm câu 22 sau: dùng trí nhớ về đoạn vừa nghe, loại câu sai 1 chi tiết. 5) Đừng dừng lại ở câu 21 quá lâu: mỗi câu 2 điểm như nhau.",
  tips: "Mẹo: câu 21–22 là cặp dễ nhất trong phần nghe dài — đoạn ngắn nhất, chủ đề đời sống. Lấy trọn 4 điểm ở đây. Từ khóa câu 21: 중심 내용 (ý chính). Từ khóa câu 22: 같은 것 (giống nhau). Bẫy câu 21: đáp án chỉ là 1 ý nhỏ trong đoạn. Bẫy câu 22: đáp án đổi 1 từ (vd 'khó tập trung' thành 'dễ tập trung').",
  quiz: [
    { q: "Câu 21 hỏi gì, câu 22 hỏi gì?", o: ["21 hỏi ý chính, 22 hỏi câu đúng với nội dung", "21 hỏi thái độ, 22 hỏi ý chính", "21 hỏi câu tiếp theo, 22 hỏi ý chính", "Cả 2 đều hỏi ý chính"], a: 0, why: "Cặp 21–22: câu 21 hỏi ý chính của đoạn hội thoại, câu 22 hỏi câu đúng với nội dung đã nghe." },
    { q: "Người nam nói: học trực tuyến khó tập trung, gặp trực tiếp học tốt hơn, vì vậy tôi chọn lớp trực tiếp. Ý chính (câu 21) là gì?", o: ["Người nam thích lớp học trực tiếp hơn", "Học trực tuyến rất tiện", "Người nam không thích học", "Lớp trực tuyến đông học viên"], a: 0, why: "Câu cuối sau 'vì vậy' là ý chính: anh ấy chọn lớp học trực tiếp. Các câu còn lại là lý do hoặc nói ngược ý." },
    { q: "Làm cặp 21–22, nên đọc gì trước khi nghe?", o: ["Đọc cả câu 21 và câu 22", "Chỉ đọc câu 21", "Chỉ đọc câu 22", "Không đọc gì, nghe luôn"], a: 0, why: "Đọc cả 2 câu trước thì biết mình phải tìm ý chính và 1 chi tiết — nghe 1 lần được cả 2 câu." }
  ] },
{ name: "Chiến thuật Nghe câu 49–50", level: "TOPIK II", skill: "listen", range: "Câu 49–50",
  explain: "Ví dụ trước — nghe cả bài rồi làm 2 câu. Bài nói về việc đọc sách giấy: '요즘 사람들은 책을 잘 읽지 않습니다. 스마트폰으로 짧은 글을 읽는 경우가 많습니다. 하지만 긴 글을 읽어야 깊이 생각할 수 있습니다. 그래서 저는 매일 30분씩 책을 읽으려고 노력합니다.' (Dạo này mọi người ít đọc sách. Nhiều người chỉ đọc bài ngắn trên điện thoại. Nhưng phải đọc bài dài mới suy nghĩ sâu được. Vì vậy tôi cố gắng mỗi ngày đọc sách 30 phút.) Câu 49 (nội dung): '긴 글을 읽어야 깊이 생각할 수 있다.' (Phải đọc bài dài mới suy nghĩ sâu được.) Câu 50 (thái độ): người nói tán thành việc đọc sách — thái độ tích cực với việc đọc sách giấy.",
  examples: [ { t: "'하지만 긴 글을 읽어야 깊이 생각할 수 있습니다.' (Nhưng phải đọc bài dài mới suy nghĩ sâu được.) — Câu 49 hỏi chi tiết này.", s: "긴 글을 읽어야 깊이 생각할 수 있습니다." }, { t: "'그래서 저는 매일 30분씩 책을 읽으려고 노력합니다.' (Vì vậy tôi cố gắng mỗi ngày đọc sách 30 phút.) — Việc anh ấy làm lộ thái độ: tích cực với việc đọc sách.", s: "매일 30분씩 책을 읽으려고 노력합니다." } ],
  rule: "Dạng bài: cặp câu cuối cùng của phần Nghe (câu 49–50). 1 bài nói dài (độc thoại) → 2 câu hỏi. Câu 49 hỏi câu đúng với nội dung. Câu 50 hỏi thái độ hoặc cách nói của người nam (tùy kỳ thi). Các bước: 1) Đọc trước câu 49 và 50: biết mình phải tìm 1 chi tiết + thái độ. 2) Nghe hết bài: người nói nói về chuyện gì, tán thành hay phản đối. 3) Làm câu 49: đối chiếu từng lựa chọn với bài nghe, loại câu sai 1 chi tiết. 4) Làm câu 50: tìm từ đánh giá (좋다, 필요하다, 아쉽다) để biết thái độ; nếu hỏi cách nói thì nghe giọng điệu (chậm rãi, mạnh mẽ). 5) Đây là cặp khó nhất — đừng dừng lại quá lâu: không làm được thì chọn đáp án hợp lý nhất rồi đi tiếp.",
  tips: "Mẹo: câu 49–50 là cặp cuối, bài nói dài nhất và khó nhất. Nhưng cách làm giống các cặp khác: đọc trước, nghe ý chính, đối chiếu chi tiết. Từ khóa câu 49: 같은 것 (giống nhau). Từ khóa câu 50: 태도 (thái độ), 말하는 방식 (cách nói). Bẫy câu 49: đáp án đúng với lẽ thường nhưng bài không nói. Bẫy câu 50: đáp án là thái độ của người khác được nhắc tới trong bài, không phải của người nói. Lưu ý: câu 50 có kỳ thi hỏi thái độ, có kỳ thi hỏi cách nói — đọc kỹ câu hỏi.",
  quiz: [
    { q: "Câu 49 hỏi gì, câu 50 hỏi gì?", o: ["49 hỏi câu đúng với nội dung, 50 hỏi thái độ hoặc cách nói", "49 hỏi ý chính, 50 hỏi câu tiếp theo", "49 hỏi người nam là ai, 50 hỏi ý chính", "Cả 2 đều hỏi ý chính"], a: 0, why: "Cặp 49–50: câu 49 hỏi câu đúng với nội dung đã nghe, câu 50 hỏi thái độ hoặc cách nói của người nam (tùy kỳ thi)." },
    { q: "Người nói: phải đọc bài dài mới suy nghĩ sâu được, vì vậy tôi cố đọc sách 30 phút mỗi ngày. Câu nào đúng với nội dung (câu 49)?", o: ["Phải đọc bài dài mới suy nghĩ sâu được", "Đọc bài ngắn là đủ", "Mọi người đều đọc sách nhiều", "Điện thoại tốt hơn sách"], a: 0, why: "Bài nói rõ: phải đọc bài dài mới suy nghĩ sâu được. Các câu còn lại nói ngược bài hoặc thêm chuyện ngoài." },
    { q: "Câu 50 hỏi thái độ. Người nói cố gắng đọc sách mỗi ngày vì thấy đọc sách tốt. Thái độ của anh ấy là gì?", o: ["Tích cực với việc đọc sách", "Phản đối việc đọc sách", "Không quan tâm tới sách", "Tiếc vì không có sách"], a: 0, why: "Anh ấy cố gắng đọc sách mỗi ngày vì thấy đọc sách tốt — thái độ tích cực. 'Phản đối' hay 'không quan tâm' đều trái với việc anh ấy làm." }
  ] },
{ name: "Chiến thuật Đọc TOPIK II dạng 9–12", level: "TOPIK II", skill: "read", range: "Câu 9–12",
  explain: "Ví dụ trước — cùng 1 dạng, 3 loại văn bản. (a) Thông báo: '우체국 안내: 우체국은 토요일 오후 1시에 닫습니다. 일요일에는 쉽니다.' (Thông báo bưu điện: Bưu điện đóng cửa 1 giờ chiều thứ Bảy, nghỉ Chủ nhật.) Câu đúng: '우체국은 일요일에 쉽니다.' (Bưu điện nghỉ Chủ nhật.) (b) Bảng số liệu: bảng '좋아하는 운동' — 수영 15명, 축구 10명, 농구 5명. Câu đúng: '학생들이 가장 좋아하는 운동은 수영입니다.' (Môn thể thao học sinh thích nhất là bơi.) (c) Bản tin ngắn: '어제 서울에 비가 많이 왔습니다. 비 때문에 지하철이 늦어졌습니다.' (Hôm qua ở Seoul mưa nhiều. Vì mưa nên tàu điện ngầm bị chậm.) Câu đúng: '비 때문에 지하철이 늦어졌습니다.' (Vì mưa nên tàu điện ngầm bị chậm.)",
  examples: [ { t: "'우체국은 일요일에 쉽니다.' (Bưu điện nghỉ Chủ nhật.) — Thông báo: câu đúng khớp ngày nghỉ.", s: "우체국은 일요일에 쉽니다." }, { t: "'학생들이 가장 좋아하는 운동은 수영입니다.' (Môn thể thao học sinh thích nhất là bơi.) — Bảng: môn có số cao nhất là môn thích nhất.", s: "학생들이 가장 좋아하는 운동은 수영입니다." }, { t: "'비 때문에 지하철이 늦어졌습니다.' (Vì mưa nên tàu điện ngầm bị chậm.) — Bản tin: nguyên nhân là mưa, kết quả là tàu chậm.", s: "비 때문에 지하철이 늦어졌습니다." } ],
  rule: "Dạng bài: Đọc TOPIK II câu 9–12. Đọc 1 thông báo, 1 biểu đồ/bảng hoặc 1 bản tin ngắn, chọn câu đúng với nội dung. Các bước: 1) Đọc kỹ đoạn văn/bảng: ghi nhớ số, giờ, ngày, người. 2) Đọc từng lựa chọn, đối chiếu với đoạn văn. 3) Loại câu sai 1 chi tiết: đổi số, đổi giờ, đổi ngày, đổi người. 4) Câu còn lại là đáp án. Riêng biểu đồ/bảng: đối chiếu từng số với từng cột. Riêng bản tin: tìm nguyên nhân → kết quả.",
  tips: "Mẹo: dạng 9–12 là dạng dễ lấy điểm nhất trong phần Đọc dài — đoạn ngắn, chỉ cần đối chiếu. Đọc kỹ trước khi chọn, đừng chọn theo trí nhớ. Từ khóa: 내용과 같은 것 (giống với nội dung), 사실 (sự thật). Bẫy: đổi số (15 thành 10); đổi ngày (thứ Hai thành thứ Ba); đảo nguyên nhân và kết quả (vd 'vì tàu chậm nên trời mưa'); câu đúng với lẽ thường nhưng đoạn văn không nói.",
  quiz: [
    { q: "Đọc: bưu điện đóng cửa 1 giờ chiều thứ Bảy, nghỉ Chủ nhật. Câu nào đúng?", o: ["Bưu điện nghỉ vào Chủ nhật", "Bưu điện mở cửa Chủ nhật", "Bưu điện đóng cửa 9 giờ tối thứ Bảy", "Bưu điện mở cửa cả tuần"], a: 0, why: "Đoạn văn nói rõ: nghỉ Chủ nhật. Các câu còn lại đổi ngày hoặc đổi giờ." },
    { q: "Đọc bảng: bơi 15 người, bóng đá 10 người, bóng rổ 5 người. Câu nào đúng?", o: ["Học sinh thích bơi nhất", "Học sinh thích bóng đá nhất", "Học sinh thích bóng rổ nhất", "Bơi và bóng đá bằng nhau"], a: 0, why: "Bơi 15 người là nhiều nhất. 'Thích nhất' phải là môn có số cao nhất." },
    { q: "Đọc bản tin: hôm qua Seoul mưa nhiều, vì mưa nên tàu điện ngầm bị chậm. Câu nào đúng?", o: ["Vì mưa nên tàu điện ngầm bị chậm", "Vì tàu chậm nên trời mưa", "Hôm qua Seoul nắng đẹp", "Tàu điện ngầm không bị chậm"], a: 0, why: "Nguyên nhân là mưa, kết quả là tàu chậm. Đảo ngược nguyên nhân — kết quả là sai." }
  ] }
];
