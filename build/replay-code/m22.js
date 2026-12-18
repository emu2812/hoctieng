// m22.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L112047-112287 tru 4 lenh push. Muc dich: Roadmap: sua nhan/band + RB_READ_FORM_GUIDE.INF. 4 lenh push (grammar/roleplay/listening/reading) da bo (ban ghi da co trong JSON). Chay tren prefix da cat nhu #21.
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  /* ---- ROADMAP-1: can-do moi theo lo trinh chuan (N10, dau chuong) ---- */
  /* Can-do cuoi chuong hien o man ket qua kiem tra cuoi chuong (index.html). */
  var RB_CAN_ROADMAP = {
    "Band 0": ["Đọc đúng 44 âm tiếng Anh, nhận ra các âm cơ bản và đọc được từ đơn quen thuộc", "Chào hỏi, giới thiệu tên, hỏi thăm đơn giản", "Nghe và nhắc lại được từ đơn, cụm ngắn"],
    "Band 2,0": ["Giới thiệu bản thân, gia đình, công việc, thói quen hàng ngày bằng câu đơn", "Hỏi và trả lời câu hỏi đơn giản: bạn làm gì, bạn thích gì, bạn ở đâu", "Đọc được biển báo, tin nhắn ngắn; viết được đoạn 3-5 câu về bản thân"],
    "Band 2,5": ["Kể lại một ngày, một chuyến đi, một kỷ niệm bằng câu quá khứ đơn", "Hỏi về chuyện đã qua: “Bạn đã đi đâu cuối tuần rồi?”", "Đọc đoạn văn ngắn kể chuyện; viết đoạn văn kể chuyện có mở đầu và kết thúc"],
    "Band 3,0": ["Nói về kinh nghiệm: “Tôi đã từng đi Đà Lạt.” / “Tôi chưa bao giờ ăn món này.”", "So sánh: “Hà Nội đông hơn Huế.” / “Đây là cuốn sách hay nhất của tôi.”", "Viết thư ngắn hỏi thăm, cảm ơn, mời mọc"],
    "Band 3,5": ["Nói kế hoạch: “Cuối tuần này tôi sẽ về quê.” / “Tôi định học thêm tiếng Anh.”", "Đặt điều kiện đơn giản: “Nếu trời mưa, chúng ta ở nhà.”", "Mô tả người/vật bằng mệnh đề quan hệ: “Đây là người đã giúp tôi.”"],
    "Band 4,0": ["Kể chuyện có hai lớp thời gian: “Lúc tôi đang đi bộ thì trời đổ mưa.”", "Nói việc kéo dài tới giờ: “Tôi đã học tiếng Anh được 2 năm rồi.”", "Đọc bài văn miêu tả và tìm ý chính; viết đoạn văn có lập luận đơn giản"],
    "Band 4,5": ["Nhìn biểu đồ cột/đường đơn giản và viết đoạn mô tả: tăng, giảm, cao nhất, thấp nhất", "Viết bài luận: nêu ý kiến, cho lý do, cho ví dụ, kết luận", "Thảo luận ngắn về chủ đề quen thuộc: nêu ý kiến và giải thích vì sao"],
    "Band 5,0": ["So sánh hai biểu đồ/bảng: cái nào cao hơn, xu hướng nào khác nhau, vì sao", "Viết luận hai mặt: mặt lợi, mặt hại, rồi nêu ý kiến của mình", "Thảo luận: đồng ý một phần, phản đối một phần, có lý do"],
    "Band 5,5": ["Mô tả quy trình: các bước theo thứ tự, dùng câu bị động", "Mô tả bản đồ: thay đổi theo thời gian (trước đây - bây giờ)", "Viết luận: trình bày cả hai quan điểm rồi nêu quan điểm của mình có cân nhắc"],
    "Band 6,0": ["Viết luận: luận điểm rõ, luận cứ chặt, có phản biện lại ý trái chiều", "Nghe bài giảng 5-10 phút và ghi được ý chính + ý phụ", "Thảo luận: bảo vệ quan điểm bằng 2-3 luận cứ, có ví dụ cụ thể"],
    "Band 6,5": ["Viết luận học thuật: giọng khách quan, dùng bị động và danh hóa đúng chỗ, dùng từ làm mềm ý kiến (hedging) thay vì khẳng định tuyệt đối", "Thảo luận trừu tượng: so sánh quan điểm, dự đoán xu hướng, đánh giá giải pháp", "Đọc bài nghị luận dài và nắm được lập luận của tác giả, kể cả ý ngầm"],
    "Band 7,0": ["Viết luận: cân bằng 2-3 quan điểm, lập luận chặt, giọng học thuật ổn định từ đầu tới cuối, ít lỗi", "Nói: thảo luận trừu tượng trôi chảy, chuyển ý mượt, dùng cấu trúc phức mà không gượng", "Đọc và nghe: nắm ý ngầm, thái độ tác giả/người nói, lập luận ẩn sau câu chữ"],
    "Band 7,5+": ["Hiểu văn bản dài, khó, kể cả ý ngầm và sắc thái mỉa mai, hoài nghi", "Diễn đạt trôi chảy, không phải dừng tìm từ; dùng ngôn ngữ linh hoạt theo ngữ cảnh (trang trọng khi cần, thân mật khi phù hợp)", "Viết và nói: lập luận phức, cân bằng, có chiều sâu, ít lỗi, đa dạng cấu trúc"]
  };
  RB_CHAPTER_MAP.forEach(function (ch) { if (RB_CAN_ROADMAP[ch.band]) ch.can = RB_CAN_ROADMAP[ch.band]; });

  /* ---- ROADMAP-3: sua mach phat am P0 theo thang N1 (khong them buoc) ---- */
  /* Thang N1: A1 am don + trong am tu -> A2 trong am cau + dang yeu ->
     B1 noi am + ngu dieu cau hoi/tran thuat -> B2 noi lien + ngu dieu thai do ->
     C1 ngat cum + sac thai. P0 lech: ngu dieu o 3.0 (som), dang yeu o 4.0
     (muon), thai do o 4.5 (som), trong am tu dai/tu ghep o 5.0 (khong co
     trong thang N1 — bo vai tro buoc rieng, trong am tu da co o 2.0/2.5).
     Sua bang cach ghi de noi dung tung buoc (cung object nen ca
     RB_PRON_TOPICS va RB_PRON_TOPICS_BY_BAND deu doi theo); doneKey
     pronTopic:<band> giu nguyen nen tien trinh cu khong vo. */
  var RB_PRON_FIX = {
    "Band 2,5": { title: "Phát âm — Trọng âm từ (tiếp) + trọng âm câu (mở đầu)", explain: "Ví dụ trước: “I LOVE cats” nhấn LOVE, “I love CATS” nhấn CATS — nhấn từ nào thì ý nhấn vào đó. Quy tắc: ôn trọng âm từ trước (âm tiết được nhấn đọc to, rõ, dài hơn), rồi nghe trọng âm câu: từ mang nghĩa chính (danh từ, động từ, tính từ) đọc mạnh, từ chức năng (a, the, to, of) đọc nhẹ, lướt.", examples: ["I want a cup of COFFEE.", "She is going to SCHOOL.", "I bought a new BOOK."], quiz: [
      { q: "Trong câu “I bought a new BOOK”, từ nào đọc mạnh nhất?", o: ["a", "bought", "BOOK"], a: 2, why: "BOOK là từ mang nghĩa chính cuối câu nên đọc mạnh nhất; a là từ chức năng nên đọc nhẹ." },
      { q: "Câu “She is going to SCHOOL” — từ nào đọc mạnh nhất?", o: ["is", "going", "SCHOOL"], a: 2, why: "SCHOOL là từ mang nghĩa chính cuối câu nên đọc mạnh nhất; is là từ chức năng nên đọc nhẹ." } ] },
    "Band 3,0": { title: "Phát âm — Trọng âm câu + dạng yếu", explain: "Ví dụ trước: “to” trong “I want to go” đọc /tə/, không phải /tu:/; “have” trong “I have seen it” đọc nhẹ, gần như không nghe rõ. Quy tắc: trong câu, từ mang nghĩa chính đọc mạnh, từ chức năng đọc nhẹ; từ chức năng khi không nhấn thì đọc dạng yếu — ngắn, nhẹ. Nghe quen dạng yếu thì nghe nhanh mới không bị mất dấu.", examples: ["She bought a NEW dress.", "We are going to the PARK.", "I want some bread and cheese."], quiz: [
      { q: "Trong câu “She bought a NEW dress”, từ nào được nhấn để nhấn mạnh?", o: ["She", "bought", "NEW"], a: 2, why: "NEW được nhấn để nhấn mạnh cái mới; She đọc nhẹ, bought đọc bình thường." },
      { q: "“and” trong “bread and cheese” đọc thế nào?", o: ["Rõ /ænd/", "Nhẹ /ən/"], a: 1, why: "“and” không nhấn nên đọc dạng yếu /ən/, nhẹ và lướt." } ] },
    "Band 3,5": { title: "Phát âm — Dạng yếu (tiếp) + nối âm đơn giản", explain: "Ví dụ trước: “go on” đọc liền thành “go-won”, “an apple” thành “a-napple”. Quy tắc: ôn dạng yếu trước — từ chức năng không nhấn đọc ngắn, nhẹ (“of” trong “a cup of tea” đọc /əv/). Rồi nối âm đơn giản: từ kết thúc bằng phụ âm + từ bắt đầu bằng nguyên âm thì nối liền, không ngắt.", examples: ["A cup of tea, please.", "Pick it up.", "Turn it off."], quiz: [
      { q: "“of” trong “a cup of tea” đọc thế nào?", o: ["Rõ /ɒv/", "Nhẹ /əv/"], a: 1, why: "“of” không nhấn nên đọc dạng yếu /əv/." },
      { q: "“Turn off” đọc nối thế nào?", o: ["Ngắt: turn / off", "Nối: tur-noff"], a: 1, why: "“turn” kết thúc bằng n (phụ âm), “off” bắt đầu bằng o (nguyên âm) nên nối liền: tur-noff." } ] },
    "Band 4,0": { title: "Phát âm — Nối âm + ngữ điệu câu hỏi và câu trần thuật", explain: "Ví dụ trước: “You are coming? ↗” là hỏi, “You are coming. ↘” là khẳng định. Quy tắc: nối âm — phụ âm cuối nối với nguyên âm đầu của từ sau (“come on” thành “co-mon”). Ngữ điệu — câu hỏi Yes/No lên giọng cuối câu, câu trần thuật xuống giọng cuối câu.", examples: ["Come on in.", "Are you ready?", "I am ready."], quiz: [
      { q: "“Come on” đọc nối thế nào?", o: ["Ngắt: come / on", "Nối: co-mon"], a: 1, why: "“come” kết thúc bằng m (phụ âm), “on” bắt đầu bằng o (nguyên âm) nên nối liền: co-mon." },
      { q: "Câu hỏi “Can you help me?” cuối câu lên hay xuống?", o: ["Lên giọng", "Xuống giọng"], a: 0, why: "Câu hỏi Yes/No lên giọng cuối câu để báo là đang hỏi." } ] },
    "Band 4,5": { title: "Phát âm — Ngữ điệu (tiếp) + nói nối liền trong cụm quen thuộc", explain: "Ví dụ trước: “You got the job? ↗” là ngạc nhiên hỏi lại, “You got the job. ↘” là khẳng định chắc chắn; “a lot of” nghe liền thành “a-lo-tof”. Quy tắc: cùng một câu, lên giọng cuối = hỏi lại, ngạc nhiên, chưa chắc; xuống giọng cuối = chắc chắn, kết luận. Nói nối liền: trong cụm quen thuộc, các từ nối liền thành một nhịp, không ngắt từng từ.", examples: ["You got the job?", "You got the job.", "I need a lot of time."], quiz: [
      { q: "“You got the job? ↗” — người nói đang...", o: ["Khẳng định chắc chắn", "Ngạc nhiên, hỏi lại"], a: 1, why: "Lên giọng cuối câu báo là người nói ngạc nhiên và đang hỏi lại, chưa tin hẳn." },
      { q: "“a lot of” nói nối liền nghe như...", o: ["Ngắt từng từ: a / lot / of", "Nối liền: a-lo-tof"], a: 1, why: "Trong cụm quen thuộc, các từ nối liền thành một nhịp, không ngắt từng từ." } ] },
    "Band 5,0": { title: "Phát âm — Nói nối liền + ngữ điệu biểu thái độ", explain: "Ví dụ trước: “You mean it? ↗” là ngạc nhiên hỏi lại, “You mean it. ↘” là đồng tình chắc chắn; “Come on in” nghe liền một nhịp. Quy tắc: nói nối liền — từ nối nhau thành nhịp tự nhiên, không ngắt từng từ. Ngữ điệu biểu thái độ — ngạc nhiên, đồng tình, hoài nghi cũng nằm ở ngữ điệu.", examples: ["Come on in, please.", "You mean it?", "You mean it."], quiz: [
      { q: "“Come on in” nói tự nhiên thì...", o: ["Ngắt từng từ rõ ràng", "Nối liền thành một nhịp"], a: 1, why: "Nói tự nhiên thì các từ trong cụm quen thuộc nối liền thành một nhịp." },
      { q: "Muốn tỏ ra đồng tình chắc chắn thì cuối câu...", o: ["Lên giọng", "Xuống giọng"], a: 1, why: "Xuống giọng cuối câu báo là khẳng định chắc chắn, đồng tình thật." } ] },
    "Band 5,5": { title: "Phát âm — Nói nối liền vững + trọng âm nhấn ý", explain: "Ví dụ trước: “I want COFFEE, not tea” — nhấn COFFEE để đối lập với tea; “I want coffee, not TEA” thì ý lại khác. Quy tắc: nói nối liền vững — cả câu dài cũng nối liền nhịp nhàng, từ không nhấn đọc nhanh, lướt. Trọng âm nhấn ý — nhấn từ nào thì ý nhấn vào đó.", examples: ["They are going to the cinema tonight.", "I want COFFEE, not tea.", "She bought a NEW car, not an old one."], quiz: [
      { q: "Câu dài nói nối liền vững thì từ không nhấn đọc thế nào?", o: ["Đọc to, chậm", "Đọc nhanh, lướt"], a: 1, why: "Từ không nhấn đọc nhanh, lướt để nhường nhịp cho từ được nhấn." },
      { q: "“I want COFFEE, not tea” — người nói nhấn ý nào?", o: ["Nhấn là muốn cà phê (không phải trà)", "Nhấn là muốn trà"], a: 0, why: "Nhấn COFFEE để đối lập với tea — ý là muốn cà phê, không phải trà." } ] },
    "Band 6,0": { title: "Phát âm — Ngữ điệu thái độ vững + ngắt cụm khi nói câu dài", explain: "Ví dụ trước: “When I finish my homework, | I will watch a film.” — ngắt nhẹ giữa hai nhóm ý. Quy tắc: ngữ điệu thái độ vững — cùng một câu, ngữ điệu khác nhau thì thái độ khác nhau (đồng tình chắc chắn, hoài nghi, mỉa mai nhẹ), phải nghe cả ngữ cảnh. Ngắt cụm — câu dài ngắt theo nhóm ý (thought groups), mỗi nhóm ý là một nhịp thở.", examples: ["That is interesting. ↘", "That is interesting? ↗", "When I finish my homework, I will watch a film."], quiz: [
      { q: "“That is interesting? ↗” khác “That is interesting. ↘” ở chỗ nào?", o: ["Khác từ ngữ", "Khác thái độ (hoài nghi so với đồng tình chắc chắn)"], a: 1, why: "Cùng một câu, lên giọng cuối báo hoài nghi, xuống giọng báo đồng tình chắc chắn — thái độ nằm ở ngữ điệu + ngữ cảnh." },
      { q: "Khi nói câu dài, nên...", o: ["Nói một hơi không ngắt", "Ngắt theo nhóm ý"], a: 1, why: "Ngắt theo nhóm ý giúp người nghe theo kịp câu dài." } ] },
    "Band 6,5": { title: "Phát âm — Ngắt cụm + ngữ điệu tinh tế (hỏi đuôi, lựa chọn)", explain: "Ví dụ trước: “Tea or coffee?” — tea ↗, coffee ↘. Quy tắc: ngắt cụm — câu dài ngắt theo nhóm ý, nhấn từ mang luận điểm. Ngữ điệu tinh tế — hỏi đuôi lên giọng = hỏi thật (chưa biết), xuống giọng = xác nhận (đã biết, chờ đồng tình); câu lựa chọn: lựa chọn đầu lên, lựa chọn cuối xuống.", examples: ["Although the cost is high, the benefits are greater.", "You like tea, don't you?", "Tea or coffee?"], quiz: [
      { q: "Câu dài “Although the cost is high, the benefits are greater” nên ngắt ở đâu?", o: ["Không ngắt, nói một hơi", "Ngắt nhẹ sau “high” (giữa hai nhóm ý)"], a: 1, why: "Ngắt nhẹ giữa hai nhóm ý (mệnh đề nhượng bộ và mệnh đề chính) giúp người nghe theo kịp." },
      { q: "“Coffee or tea?” — “coffee” lên hay xuống?", o: ["Lên giọng", "Xuống giọng"], a: 0, why: "Trong câu lựa chọn, lựa chọn đầu lên giọng, lựa chọn cuối xuống giọng." } ] },
    "Band 7,0": { title: "Phát âm — Ngữ điệu tinh tế + giọng điệu theo ngữ cảnh", explain: "Ví dụ trước: xin phép trang trọng nói “Could you please help me?” (lịch sự, nhẹ nhàng), rủ bạn thân mật nói “Can you help me?” (ngắn, tự nhiên). Quy tắc: nhấn từ đối lập để sửa hiểu lầm — “I said THIS book, not THAT book”. Giọng điệu theo ngữ cảnh — trang trọng, thân mật, thuyết phục dùng từ ngữ + ngữ điệu khác nhau; thái độ tạo bởi ngữ điệu + ngữ cảnh + từ ngữ, không phải chỉ giọng lên hay xuống.", examples: ["I wanted the RED one.", "Could you please help me?", "Can you help me?"], quiz: [
      { q: "Muốn sửa hiểu lầm từ “cuốn kia” thành “cuốn này” thì nhấn từ nào?", o: ["said", "THIS", "book"], a: 1, why: "Nhấn từ đối lập THIS để sửa đúng chỗ hiểu lầm." },
      { q: "“Could you please help me?” so với “Can you help me?” thì...", o: ["Giống nhau, chỉ khác từ", "Trang trọng và lịch sự hơn (hợp ngữ cảnh trang trọng)"], a: 1, why: "“Could you please...” lịch sự hơn, hợp ngữ cảnh trang trọng; “Can you...?” ngắn, tự nhiên, hợp bạn bè." } ] },
    "Band 7,5+": { title: "Phát âm — Giọng điệu tinh tế + ngắt cụm tự nhiên", explain: "Ví dụ trước: “Although the cost is high, | the benefits are greater.” — ngắt nhẹ giữa hai nhóm ý, xuống giọng cuối câu khẳng định. Quy tắc: nói học thuật — ngắt theo nhóm ý tự nhiên như người bản xứ, nhấn từ mang luận điểm, xuống giọng ở kết luận. Giọng điệu tinh tế — trang trọng khi cần, thân mật khi phù hợp, thuyết phục khi tranh luận, chuyển giọng mượt theo ngữ cảnh.", examples: ["Although the cost is high, the benefits are greater.", "On the one hand, it saves time. On the other hand, it costs a lot.", "The evidence suggests that this policy works."], quiz: [
      { q: "Khi trình bày luận điểm dài, nên...", o: ["Nói một hơi không ngắt", "Ngắt theo nhóm ý"], a: 1, why: "Ngắt theo nhóm ý giúp người nghe theo kịp luận điểm dài." },
      { q: "Kết luận khẳng định thì cuối câu...", o: ["Lên giọng", "Xuống giọng"], a: 1, why: "Kết luận khẳng định xuống giọng để báo là lập trường đã chốt." } ] }
  };
  Object.keys(RB_PRON_FIX).forEach(function (b) {
    var t = RB_PRON_TOPICS_BY_BAND[b];
    if (!t) return;
    var f = RB_PRON_FIX[b];
    t.title = f.title; t.explain = f.explain; t.examples = f.examples; t.quiz = f.quiz;
  });

  /* ---- ROADMAP-4: doi tram/bai ve dung band chuan ---- */
  /* Menh de quan he: chuan A2 day who/which/that o 3.5 (web de o 4.5,
     muon mot chang) -> doi tram "day" #8 ve 3.5. Tram on #85 o 5.5,
     nang cao #18/#48 o 6.5, khong xac dinh + rut gon #90 o 7.0 giu nguyen.
     doneKey gramOld:<chi so> khong doi nen tien trinh cu khong vo. */
  if (CONTENT.grammar[8]) CONTENT.grammar[8].level = "Band 3,5";
  /* Nhan manh bang do: "I do agree" la ngu phap B1, khong phai ngu phap
     moi C1 -> doi #33 ve 4.5 (B1-). 7.5+ chi con cau truc thuoc C1 that
     (dao ngu nang cao, gia dinh, cum tuyet doi, cau phuc nhieu tang,
     tu noi hoc thuat tinh te) + 2 ky nang viet (dau cau, paraphrase). */
  if (CONTENT.grammar[33]) CONTENT.grammar[33].level = "Band 4,5";
  /* San tai tu 6.0 (19 bo, cao nhat lo trinh): doi 3 bo chuyen nganh
     (lich su/khao co #21, logistics #83, y te chuyen sau #86) sang 6.5.
     Ket qua: 6.0: 19 -> 16 bo (320 the, ngang 5.0/5.5); 6.5: 8 -> 11 bo. */
  [21, 83, 86].forEach(function (i) { if (CONTENT.vocab[i]) CONTENT.vocab[i].band = "Band 6,5"; });
  /* Quy trinh/ban do Task 1 ve 5.5 (chuan B1+): doi bai quy trinh dau tien
     #85 (6.5) va bai ban do dau tien #5 (7.0) ve 5.5. 6.5 het bai quy trinh
     (da gap o 5.5); 7.0 con 2 quy trinh + 2 ban do luyen them; 7.5+ con 1
     quy trinh kho. Thu tu trong chuong 5.5 do rbWriteRank xep san: don ->
     quy trinh -> ban do -> hon hop. */
  if (CONTENT.writing[85]) CONTENT.writing[85].band = "Band 5,5";
  if (CONTENT.writing[5]) CONTENT.writing[5].band = "Band 5,5";

  /* ---- ROADMAP-5: san go cau band cao (chi ghi de chBand, KHONG doi level) ---- */
  /* Ly do nhu P0-7: doi level se xao tron setIdx/doneKey trong mode.
     Giu 8 bo dau moi band (mau cau cot loi); cac bo con lai chi con o tab
     Luyen tap (chia theo level, khong phu thuoc chBand) — van luyen duoc,
     chi khong con la buoc chuong. Ket qua: 6.0: 18 -> 8; 6.5: 16 -> 8;
     7.0: 14 -> 8; 7.5+: 14 -> 8 buoc go cau/chuong. */
  var TYPING_CHBAND_ROADMAP = { 62: "none", 63: "none", 64: "none", 65: "none", 66: "none", 67: "none", 68: "none", 69: "none", 123: "none", 124: "none", 72: "none", 73: "none", 74: "none", 75: "none", 76: "none", 77: "none", 125: "none", 126: "none", 80: "none", 81: "none", 82: "none", 83: "none", 127: "none", 128: "none", 86: "none", 87: "none", 88: "none", 89: "none", 129: "none", 130: "none" };
  Object.keys(TYPING_CHBAND_ROADMAP).forEach(function (k) { var s = CONTENT.typing[+k]; if (s) s.chBand = TYPING_CHBAND_ROADMAP[k]; });

  /* ---- ROADMAP-6a: mach ho tu N3 (tu 3.0+) + rut gon N3 (5.5) ---- */
  /* Ho tu: "mot goc, nhieu tu". Moi tram la 1 buoc Ngu phap trong chuong
     (doneKey gramOld:<chi so moi>, khong dung do tien trinh cu). */
  

  /* ---- ROADMAP-6b: mediation N4 (tu 4.5+) ---- */
  /* Mediation = doc/nghe thong tin roi chuyen lai bang loi cua minh cho
     nguoi khac (chuong trinh CEFR Companion Volume). Moi bai la 1 buoc
     Nhap vai trong chuong (doneKey roleplay:<chi so moi>). Tinh huong
     khong cham diem (nhu moi bai nhap vai tieng Anh cua web). */
  

  /* ---- ROADMAP-6c: mach nghe nhanh N5 (tu 4.0+) ---- */
  /* Moi bai la 1 cau nghe ngan (section rieng "Nghe nhanh" de dap an nhieu
     cung la cau nghe nhanh) + ghi chu noi am/nuot am. Nghe bang giong
     trinh duyet that (toc do 1.15 cho bai nghe nhanh); phan day "noi nhanh
     nghe nhu..." nam o ghi chu, vi giong may khong noi nhanh nhu nguoi that. */
  

  /* ---- ROADMAP-6d: doc suy luan N8 (dang rieng o 6.5+, muc don gian o 6.0) ---- */
  /* Cau hoi dang INF dung dinh dang options nhu cau MC cua kho Doc
     (quiz engine chuan hoa qua normSkillQ); nhan dang hien nho
     RB_READ_TYPE_VN.INF va ly thuyet dang bai RB_READ_FORM_GUIDE.INF. */
  

  /* ---- ROADMAP-7: dang doc suy luan cho ly thuyet dang bai ---- */
  RB_READ_FORM_GUIDE.INF = { t: "Suy luận — đọc ý ngầm", how: "Ví dụ: bài không nói thẳng “bà Lan tốt bụng” mà kể bà để súp trước cửa nhà người ốm. Cách làm: tìm chi tiết trong bài, rồi hỏi “chi tiết này cho thấy điều gì?” — đáp án suy luận phải có căn cứ trong bài, không đoán mò.", ex: "Bà Lan không dự tiệc nhưng luôn giúp người ốm → suy ra bà tốt bụng nhưng lặng lẽ.", trap: "Chọn suy luận quá xa (bài không có căn cứ) hoặc chọn ý bài nói thẳng (đó không phải suy luận)." };
})();
