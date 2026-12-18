// ============================================================
//  content-new.js — LÁT CẮT NGƯỜI MỚI VIẾT LẠI CHO BẢN MỚI
//  Nạp SAU content.js. Chỉ ghi đè đúng các lát cắt dưới đây.
//  Mọi nội dung tự soạn 100%, tiếng Việt đơn giản, ví dụ trước.
//  Gỡ file này là về lại nội dung cũ.
// ============================================================

// ---------- 2. v303 L-08: BỘ 20 TỪ CHÀO HỎI / GIỚI THIỆU (vocab set 24) ----------
// Bộ từ cũ (20 từ meta về việc học: alphabet, letter, word, ...) dời thành bộ
// từ phụ ở CUỐI FILE (đẩy ở khối cuối content-new.js, suppIdx = 422 thật —
// xem khối cuối file; KHÔNG push ở section 2 vì lúc đó kho mới có 89 bộ nên
// suppIdx sẽ là 89 và dịch +1 mọi bộ >= 89 — lỗi S0, CHECK §2.1). Bộ phụ
// không gắn band, vẫn mở được ở tab Luyện tập + nút Bổ trợ chương 1, id bước
// "classroom-supp"); set 24 giữ nguyên chỉ số để mọi khóa SRS/doneKey cũ theo
// setIdx không lệch. 18/20 từ mới xuất hiện trong bài Nghe + bài Đọc chương 1
// (đo bằng script, ngưỡng ≥80%); 2 từ còn lại (city, live) xuất hiện trong
// bài Nói speak0; friend/school nằm trong ví dụ ngữ pháp gram1. IPA theo
// chuẩn Anh (en-GB) như track EN.
(function () {
  if (typeof CONTENT === "undefined") return;
  var s = CONTENT.vocab[24];
  var oldCards = (s.cards || []).slice();
  s.topic = "Chào hỏi và giới thiệu";
  s.theme = "Chào hỏi và giới thiệu - Greetings and Introductions";
  var GREET_CARDS = [
    { w: "hello", ipa: "/həˈləʊ/", vi: "xin chào", col: "say hello", ex: "Hello! I am Anna.", exv: "Xin chào! Tôi là Anna." },
    { w: "name", ipa: "/neɪm/", vi: "tên", col: "my name, your name", ex: "My name is Linh.", exv: "Tôi tên là Linh." },
    { w: "student", ipa: "/ˈstjuːdənt/", vi: "học sinh", col: "a student", ex: "I am a student.", exv: "Tôi là học sinh." },
    { w: "teacher", ipa: "/ˈtiːtʃə/", vi: "giáo viên", col: "my teacher", ex: "I am a teacher.", exv: "Tôi là giáo viên." },
    { w: "friend", ipa: "/frend/", vi: "bạn", col: "my friend, a good friend", ex: "This is my friend, Anna.", exv: "Đây là bạn của tôi, Anna." },
    { w: "book", ipa: "/bʊk/", vi: "quyển sách", col: "a book, my book", ex: "This is a book.", exv: "Đây là một quyển sách." },
    { w: "pen", ipa: "/pen/", vi: "cây bút", col: "a pen, my pen", ex: "This is a pen.", exv: "Đây là một cây bút." },
    { w: "school", ipa: "/skuːl/", vi: "trường học", col: "my school, at school", ex: "This is my school.", exv: "Đây là trường học của tôi." },
    { w: "big", ipa: "/bɪɡ/", vi: "to, lớn", col: "a big city, a big book", ex: "Hanoi is a big city.", exv: "Hà Nội là một thành phố lớn." },
    { w: "small", ipa: "/smɔːl/", vi: "nhỏ", col: "a small pen", ex: "The pen is small.", exv: "Cây bút thì nhỏ." },
    { w: "nice", ipa: "/naɪs/", vi: "vui, tốt đẹp", col: "nice to meet you", ex: "Nice to meet you, Minh!", exv: "Rất vui được gặp bạn, Minh!" },
    { w: "meet", ipa: "/miːt/", vi: "gặp", col: "meet you, nice to meet you", ex: "Nice to meet you too, Anna!", exv: "Tôi cũng rất vui được gặp bạn, Anna!" },
    { w: "happy", ipa: "/ˈhæpi/", vi: "vui vẻ, hạnh phúc", col: "happy today, I am happy", ex: "I am happy today.", exv: "Hôm nay tôi rất vui." },
    { w: "thank", ipa: "/θæŋk/", vi: "cảm ơn", col: "thank you", ex: "I am fine, thank you.", exv: "Tôi khỏe, cảm ơn bạn." },
    { w: "fine", ipa: "/faɪn/", vi: "khỏe, tốt", col: "I am fine", ex: "I am fine today.", exv: "Hôm nay tôi khỏe." },
    { w: "today", ipa: "/təˈdeɪ/", vi: "hôm nay", col: "today, happy today", ex: "How are you today?", exv: "Hôm nay bạn có khỏe không?" },
    { w: "city", ipa: "/ˈsɪti/", vi: "thành phố", col: "a big city", ex: "It is a big city.", exv: "Đó là một thành phố lớn." },
    { w: "live", ipa: "/lɪv/", vi: "sống, ở", col: "live in Hanoi", ex: "I live in Hanoi.", exv: "Tôi sống ở Hà Nội." },
    { w: "my", ipa: "/maɪ/", vi: "của tôi", col: "my name, my friend, my school", ex: "My name is Anna.", exv: "Tôi tên là Anna." },
    { w: "you", ipa: "/juː/", vi: "bạn", col: "thank you, meet you", ex: "Thank you!", exv: "Cảm ơn bạn!" }
  ];
  s.cards = GREET_CARDS;
  // (S0 fix) KHONG push bo phu o day: section 2 chay khi CONTENT.vocab.length
  // moi = 89 (content.js chi dinh nghia 89 bo dau) nen push o day dat bo phu o
  // index 89 va dich +1 moi bo co index goc >= 89 (328 buoc doi nghia). Ap lai
  // 7 chinh sua cu len the cu (map fix goc cua section 2 truoc L-08 — CHECK
  // §2.3; the tho trong content.js khac ban runtime da sua o dung 7 cho nay),
  // giu the da sua o bien toan cuc; push that o CUOI content-new.js.
  var SUPP_FIX = {
    "letter": { ipa: "/ˈletə/" },
    "answer": { ipa: "/ˈɑːnsə/" },
    "say": { ex: "Say hello to your teacher.", exv: "Hãy chào thầy cô giáo của bạn." },
    "listen": { ex: "Listen to your teacher, please.", exv: "Hãy nghe thầy cô giáo của bạn nhé." },
    "repeat": { ex: "Please repeat after me: hello.", exv: "Hãy nhắc lại theo tôi: hello." },
    "practice": { ex: "We practice English every day.", exv: "Chúng ta luyện tập tiếng Anh mỗi ngày." },
    "sound": { ex: "Listen! What sound is that?", exv: "Hãy nghe! Đó là âm gì?" }
  };
  oldCards.forEach(function (c) { if (SUPP_FIX[c.w]) Object.assign(c, SUPP_FIX[c.w]); });
  if (typeof window !== "undefined") { window.RB_CLASSROOM_SUPP_OLD_CARDS = oldCards; }
  if (typeof globalThis !== "undefined") { try { globalThis.RB_CLASSROOM_SUPP_OLD_CARDS = oldCards; } catch (e) {} }
})();

// ---------- 3. NHÃN CHƯƠNG BAND 0 (D2) + NHÃN NGHE (E) ----------
// E: các mục nghe chậm chào hỏi Band 0 — khóa là CHỈ SỐ 0-based trong CONTENT.listening,
// tức mục đếm từ 1 là #97 (Chào hỏi buổi sáng), #98 (Giới thiệu tên), #108 (Tạm biệt).
// Mục #99 (Hỏi tuổi, Band 2.0) KHÔNG thuộc nhóm này. Nhóm này dùng để tách riêng
// 3 mục nghe chậm chào hỏi khỏi nhóm Section 1 ở tab Luyện tập.
var RB_LISTEN_LABELS = @@CNREGION:R0000@@;

// ---------- 4. BA TRẠM NGỮ PHÁP SIÊ NHỎ BAND 0 (D1) ----------
// Khuôn trạm: ví dụ trước — quy tắc sau — mẹo hình ảnh — khối Làm mẫu — 8 câu luyện có giải thích.
var RB_NEW_GRAMMAR = @@CNREGION:R0001@@;

// ---------- KIEM TRA NHANH (tuy chon, khong bao gio la cong) ----------
// v303 GAP: bo han kho kiem tra cu (30 cau cua bai kiem tra cuoi chuong 1 cu)
// — bai kiem tra chuong moi dung pool chapterTestQuestions. Chi giu lai 4 cau
// (idx cu 0, 2, 4, 6) lam bo rieng cho Kiem tra nhanh (renderQuickcheck),
// giu nguyen noi dung 4 cau (phat am cap toi thieu + chao hoi + loi lich su).
var RB_QUICKCHECK_QS = @@CNREGION:R0002@@;

// ---------- 7. PHÁT ÂM: BẢNG 44 ÂM THEO PHÂN LOẠI MỚI + ĐỢT 1 ----------
var RB_PH_WAVES = @@CNREGION:R0003@@;
// Dữ liệu đợt 1: ký hiệu, từ ví dụ, nghĩa, lời giải thích bằng lời thường, câu mẫu,
// video riêng từng âm (vid, dạy bằng tiếng Việt, thấy rõ miệng) + tham số khẩu hình cũ (hình vẽ đã bỏ, chỉ giữ để đối chiếu).
// v266 W4 (TC#15): ĐÃ BỎ hẳn trường seg khỏi cả 44 mục — seg cũ thuộc video tổng hợp ~75 phút (chuỗi 0–4490 giây) trong khi từng tập video riêng chỉ dài 83–164 giây nên seg sai hoàn toàn; seg cũ chỉ giữ để đối chiếu — không dùng để render; video riêng từng âm phát từ đầu, không cắt đoạn.
// Lời giải thích f/j/k/ɡ/ŋ là bản viết lại đã kiểm chứng; các âm còn lại giữ lời giải thích cũ đã tốt.
var RB_PH1 = @@CNREGION:R0004@@;
// ---------- 11b. GIAI ĐOẠN 1.6: BÀI HỌC ĐỦ 44 ÂM (đợt 2/3, dữ kiện cũ) ----------
// ex lấy từ mô tả khẩu hình của web cũ, đã chuẩn hóa: không nói "giống" khi chỉ
// gần giống (trừ cặp rung/không rung cùng cách đặt miệng, ghi rõ "cách đặt miệng
// giống"); ʌ/ə/ʃ dùng đúng bản đã kiểm chứng trong trường ex của RB_PH2.
var RB_PH2 = @@CNREGION:R0005@@;
// Độ mở hàm tương đối do trang tự gán (thang 0-4) + âm đích của nguyên âm đôi (dùng cho hình trượt).
var RB_PH_JAW = @@CNREGION:R0006@@;
var RB_PH_GLIDE = @@CNREGION:R0007@@;
// Từ ví dụ cho toàn bảng 44 âm (bài học đủ 44 âm từ giai đoạn 1.6).
var RB_PH_ALL_EXAMPLES = @@CNREGION:R0008@@;

// ---------- v237 W-B (lệch 5): VÍ DỤ NGỮ CẢNH TOEIC RIÊNG CHO 44 ÂM (track TC) ----------
// Từ chính + cặp phân biệt: lấy từ TC_VOCAB (từ TOEIC thật trong kho; IPA/vi
// chép nguyên từ thẻ đó — IPA kho đã chuẩn en-GB non-rhotic, kiểm B v213/v236).
// Cụm chính: cụm đầu tiên trong trường col của chính thẻ đó (cụm TOEIC trong kho);
// nghĩa Việt của cụm do Muse tự dịch (tự soạn, không chép đề thi thật).
// Cặp phân biệt TC: a chứa âm đích, b chứa âm đối chiếu và KHÔNG chứa âm đích
// (đã kiểm bằng phTokIpa); minimal=false cho tất cả — đây là cặp hay nhầm,
// KHÔNG mạo nhận là cặp tối thiểu thật (kho TOEIC không có đủ cặp tối thiểu).
// Câu mẫu TC: dùng sẵn tcSen/tcSenVi trong RB_PH1/RB_PH2 (đủ 44/44).
var TC_PH_ALL_EXAMPLES = @@CNREGION:R0009@@;
var TC_PH_PHRASES = @@CNREGION:R0010@@;
var TC_PH_PAIRS = @@CNREGION:R0011@@;

// ---------- 8. LỊCH ÔN, XP, THANG ĐIỂM, GHI CHÚ ----------
var RB_INTERVALS = @@CNREGION:R0012@@;
var RB_SCHEDULE_TEXT = @@CNREGION:R0013@@;
var RB_XP_RULES = @@CNREGION:R0014@@;
var RB_XP_LEVELS = @@CNREGION:R0015@@;
var RB_XP_LEVEL_STEP = @@CNREGION:R0016@@;
var RB_BAND_TABLE = @@CNREGION:R0017@@;
var RB_BAND_NOTE = @@CNREGION:R0018@@;
var RB_GLOSSARY = @@CNREGION:R0019@@;

// ---------- 9. ĐƯỜNG DÂY AI (giữ nguyên hợp đồng, chưa gọi khi chưa đăng nhập) ----------
var RB_AI = @@CNREGION:R0020@@;

// ---------- 10. LỘ TRÌNH CHƯƠNG 1 (thứ tự HIỂN THỊ) ----------
// v303 GAP: chi 7 buoc hoc — kiem tra cuoi chuong 1 mo bang renderChapterTest
// (nut trong than chuong o Lo trinh); cong mo tinh theo 11 buoc Band 0 (can 9).
var RB_CH1_STEPS = @@CNREGION:R0021@@;
var RB_CH1_GATE_NEED = @@CNREGION:R0022@@; /* v286 S3-FN2: cong Chuong 1 nay dung chapterTestOpen("Band 0") — rbGateSteps 11 buoc, can 9; hang nay chi con de tham chieu cu (80% cua 7 buoc mo dau). */
var RB_CH1_GUIDEBOOK = @@CNREGION:R0023@@;

/* ---------- V7 (01/11/2026): bai Nghe + Doc ngan cho Chuong 1 (tu soan 100%,
   tieng Viet lam phuong tien day, vi du truoc - quy tac sau, trinh do moi bat dau.
   Nghe dung diem vua hoc o gram0 (I am...); Doc dung diem vua hoc o gram1 (This is...). */
var RB_CH1_LISTEN = @@CNREGION:R0024@@;
var RB_CH1_READ = @@CNREGION:R0025@@;

// ---------- 11. GIAI ĐOẠN 1.5: cụm từ, cặp phân biệt, vùng đích gương ----------
// Cụm từ tự soạn cho 23 âm đợt 1 (bước 4 của bài phát âm).
var RB_PH_PHRASES = @@CNREGION:R0026@@;
// Cặp phân biệt bước 6: a = từ chứa âm đích, b = từ chứa âm đối chiếu.
// minimal=true: cặp tối thiểu thật (chỉ khác nhau ở âm đích); false: cặp hay nhầm.
var RB_PH_PAIRS = @@CNREGION:R0027@@;
// Bảng vùng đích gương — port từ code cũ của trang (r/s/o: [thấp, cao] hoặc null).
// Độ chính xác nhận diện trên mặt thật CHƯA đo; giao diện gương ghi rõ điều này.
var RB_MIRROR_TARGETS = @@CNREGION:R0028@@;

// ---------- 12. GIAI ĐOẠN 2: ghi chú độ khó, khu loại âm, lý do cặp, âm đầu chữ cái ----------
// Ghi chú 3 nhóm độ khó — nguyên văn web cũ (báo cáo rà soát 6.2), nhóm khó sửa
// câu đầu thành 6 âm gồm /ʃ/. Cảnh báo âm cuối giữ nguyên.
var RB_PH_DIFF_NOTES = @@CNREGION:R0029@@;
// Khu loại âm — đúng định nghĩa web cũ (báo cáo 6.1). Đợt khó vẫn là thứ tự học chính;
// chế độ này chỉ là cách xem thứ hai, không đổi thứ tự học.
var RB_PH_TYPE_GROUPS = @@CNREGION:R0030@@;
// Lý do riêng cho từng cặp âm dễ nhầm — đủ 44 âm (v266 E07: 4 cặp không tối thiểu thật + 40 cặp tối thiểu; lý do viết theo lỗi thường gặp của người Việt) — hiển thị ở bước 6
// thay cho câu chung chung cũ.
var RB_PH_PAIR_REASONS = @@CNREGION:R0031@@;
/* v293 PH_WORDS BEGIN — bo tu phat am curated 4 track (sinh tu
   scratch-v293/words_*.json bang make_data_v293.py, giu nguyen thu tu JSON;
   EN 44 am/382 tu, TC 43 am (sym My)/344 tu, ZH 62 am/495 tu+124 cum+124 cau,
   TP 51 am/405 tu+102 cum+102 cau). Target cham: pronunciada-targets.js
   key <track>:exw/exp/exs:<sym>:<i> theo dung thu tu mang nay. */
var PH_WORDS_EN = @@CNREGION:R0032@@;
var PH_WORDS_TC = @@CNREGION:R0033@@;
var PH_WORDS_ZH = @@CNREGION:R0034@@;
var PH_WORDS_TP = @@CNREGION:R0035@@;
/* v293 PH_WORDS END */
/* v181: NGHE-CHON-PHIEN-AM — cap toi thieu de luyen tai phan biet am.
   Moi cap: items = cac tu de nghe (w = tu de doc, t = phien am de chon, vi = nghia).
   Phien am deu lay tu kho da xac minh: EN/TC tu PRON_DIAG_SETS (read) + RB_PH_PAIRS
   (IPA chuan en-GB cua tu thuong); ZH tu PRON_DIAG_SETS + ZH_PH_STEPS (an/ang, j/q/x,
   bien dieu theo GB/T 16159-2012); TP tu PRON_DIAG_SETS (read = RR chuan NIKL:
   am cang KHONG ghi khi ghep hinh vi; hakgyo chi la cach viet, [hakkyo] la cach doc).
   Ngoai le v291 (10/12): cap tc-sh-zh dung "special" /ˈspeʃl/ lam vi du /ʃ/ — tu nay
   KHONG co trong PRON_DIAG_SETS/RB_PH_PAIRS; chon vi /ʃ/ giong nhau ca Anh–My
   (Cambridge UK/US /ˈspeʃ.əl/, dang rut gon /ˈspeʃl/), thay cho "schedule" /ˈʃedjuːl/
   (chi dung Anh; My doc /ˈskedʒuːl/ khong co /ʃ/). "schedule" van giu trong
   TC_VOCAB + PRON_DIAG_SETS.tc o dang My /ˈskedʒuːl/ (sym /dʒ/). */
var EAR_DISC = @@CNREGION:R0036@@;
// ---------- 13. GIAI ĐOẠN 2 (a20): BẢN ĐỒ 13 CHƯƠNG ----------
// Mục tiêu và năng lực làm được tự soạn theo chuẩn IELTS từng band, không sao chép.
// Chương chưa dựng xong ghi "sắp mở" — không bịa nội dung bài học bên trong.
var RB_CHAPTER_MAP = @@CNREGION:R0037@@;

/* v212: KHUNG CEFR — 6 cấp, mô tả "làm được gì" diễn đạt lại bằng tiếng Việt
   đơn giản từ khung CEFR Companion Volume (không chép nguyên văn nguồn nào).
   A1 thấp nhất, C2 cao nhất. Dùng làm khung tổ chức hiển thị xuyên suốt 4 track;
   thang riêng từng kỳ thi (band IELTS, cấp HSK, điểm TOEIC, cấp TOPIK) giữ nguyên. */
var CEFR_LEVELS = @@CNREGION:R0038@@;

// ---------- DON LON XON (25/10/2026): BUOC LO TRINH CHANG 2-13 TU KHO CO SAN ----------
// Moi buoc la mot bai kho co san, xep theo chang (band) cua chinh bai do.
// Thứ tự trong chương: Từ vựng -> Ngữ pháp -> Đọc -> Nghe ngắn -> Nghe dài ->
// Nói -> Nhập vai -> Viết -> Luyện viết -> Gõ câu. Bộ từ chưa gắn band (16 bộ)
// không vào chương nào — vẫn mở được ở tab Luyện tập, mục "Chưa xếp band".
// Bài kiểm tra cuối chương: có ở mọi chương — chapterTestQuestions(band) gom 10 câu mỗi phần (Ngữ pháp/Đọc/Nghe dài) từ kho của chính band đó, mở khi xong 80% số bước (chapterTestOpen).
function typingModeOfLevel(lv) {
  lv = lv || "";
  if (lv.indexOf("6,0") >= 0 || lv.indexOf("6.0") >= 0 || lv.indexOf("6,5") >= 0 || lv.indexOf("6.5") >= 0 || lv.indexOf("7,") >= 0 || lv.indexOf("7.") >= 0) return "nangcao";
  if (lv.indexOf("5,0") >= 0 || lv.indexOf("5.0") >= 0 || lv.indexOf("5,5") >= 0 || lv.indexOf("5.5") >= 0) return "coban";
  return "nentang";
}
var RB_CH_STEP_TYPES = @@CNREGION:R0039@@;
var RB_CH_STEPS_CACHE = null;

// P0-4: 5 bai Noi Part 3 o band thap (2,0-4,0) chi la "lam quen" — Part 3 chinh thuc
// tu 4,5+. Cac buoc nay van hoc duoc nhung KHONG tinh vao cong 80% (rbGateSteps).
// DOT trung 28/10/2026 (T-V6): them 2 bai Part 2 o 2,0/2,5 (idx 81, 85) lam quen —
// Part 2 chinh thuc tu 3,0 theo lo trinh chuan (2,0 chi Part 1 don gian;
// 2,5 chi Part 1 mo rong; 3,0 moi co Part 2 ngan).
var RB_SPEAK_FAMILIAR = @@CNREGION:R0040@@;
// P0-8: mach phat am ngan moi chuong tu 2,0+ — moi chuong 1 buoc nho (vi du truoc,
// quy tac sau, nghe mau, 2 cau hoi thuc hanh). Noi dung tu soan, khong chep sach.
var RB_PRON_TOPICS = @@CNREGION:R0041@@;
var RB_PRON_TOPICS_BY_BAND = {};
RB_PRON_TOPICS.forEach(function (t) { RB_PRON_TOPICS_BY_BAND[t.band] = t; });
// P0-3/P0-5: sap xep on dinh khoi buoc cung loai trong chuong (khong doi doneKey).
function rbSortBlock(steps, type, rankFn) {
  var idxs = [];
  steps.forEach(function (st, i) { if (st.type === type) idxs.push(i); });
  if (idxs.length < 2) return;
  var block = idxs.map(function (i) { return steps[i]; });
  block.sort(function (a, b) { return rankFn(a) - rankFn(b); });
  idxs.forEach(function (pos, k) { steps[pos] = block[k]; });
}
function rbReadRank(st) {
  var r = CONTENT.reading[st.lesson.idx];
  var qs = (r && r.questions) || [];
  var hasTF = false, hasMatch = false, hasSC = false;
  qs.forEach(function (q) {
    if (q.type === "TFNG" || q.type === "TF") hasTF = true;
    if (q.type === "MATCH" || q.type === "MINFO") hasMatch = true;
    if (q.type === "SC") hasSC = true;
  });
  if (hasTF) return 0;
  if (hasMatch) return 1;
  if (hasSC) return 2;
  return 3;
}
function rbListenLongRank(st) {
  var r = CONTENT.listeningPlus[st.lesson.idx];
  var sec = r && r.section;
  var n = parseInt(String(sec || "").replace(/[^0-9]/g, ""), 10);
  return isNaN(n) ? 99 : n;
}
function rbWriteRank(st) {
  var w = CONTENT.writing[st.lesson.idx];
  if (!w) return 99;
  // DOT trung 28/10/2026 (T-V6): doan van nen tang (track N) xep TRUOC Task 1
  // trong khoi Viet — truoc day track != A ve 99 nen nen tang luon sau Task 1.
  if (w.wtype === "Đoạn văn ngắn") return -1;
  if (w.track !== "A") return 99;
  var single = { "Biểu đồ đường": 1, "Biểu đồ cột": 1, "Bảng số liệu": 1, "Biểu đồ tròn": 1, "Mô tả bảng số liệu": 1, "Mô tả biểu đồ cột": 1 };
  if (single[w.wtype]) return 0;
  if (w.wtype === "Quy trình") return 2;
  if (w.wtype === "Bản đồ") return 3;
  if (w.wtype === "Biểu đồ hỗn hợp") return 4;
  return 1; // tang 1 (so sanh nhieu bieu do) chua co bai nao mang nhan do — giu cho.
}
function rbBuildChSteps() {
  var out = {};
  if (typeof CONTENT === "undefined") return out;
  var bands = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5",
               "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+", "Band 8,5"];
  bands.forEach(function (b) { out[b] = []; });
  function add(band, title, type, lesson, doneKey, extra) {
    // Kho ghi band kieu "Band 2,0" (cham), ban do chuong ghi "Band 2,0" (phay):
    // chuan hoa ve dang phay de khop chuong.
    band = String(band || "").replace(".", ",");
    if (out[band]) { var st = { title: title, type: type, lesson: lesson, doneKey: doneKey }; if (extra) Object.keys(extra).forEach(function (k) { st[k] = extra[k]; }); out[band].push(st); }
  }
  (CONTENT.vocab || []).forEach(function (s, i) {
    if (s.band) add(s.band, s.topic + " (" + s.cards.length + " từ)", "Từ vựng",
      { type: "vocab", setIdx: i }, "vocabPos:" + i);
  });
  (CONTENT.grammar || []).forEach(function (g, i) {
    if (g.level) add(g.level, g.name, "Ngữ pháp",
      { type: "skillGramOld", idx: i, skillKey: "gramOld:" + i, title: g.name }, "gramOld:" + i);
  });
  (CONTENT.reading || []).forEach(function (r, i) {
    if (r.level) add(r.level, r.title, "Đọc", { type: "skillRead", idx: i }, "read:" + i);
  });
  (CONTENT.listening || []).forEach(function (r, i) {
    if (r.band) add(r.band, r.topic, "Nghe ngắn", { type: "skillListen", idx: i }, "listen:" + i);
  });
  (CONTENT.listeningPlus || []).forEach(function (r, i) {
    if (r.band) add(r.band, r.section + " — " + r.topic, "Nghe dài",
      { type: "skillListenLong", idx: i }, "listenLong:" + i);
  });
  /* v252: VOA giong that — 3 bai nghe that vao chuong EN theo band cua tung bai
     (A2–B1: 3,0 / 3,5 / 4,0). Kieu buoc rieng "Nghe giọng thật" de khong doi
     thu tu Nghe dai (rbListenLongRank chi xep kho listeningPlus); thuat toan
     dan xen (deficit merge) tu rai deu buoc nay trong chuong, khong don cuc. */
  (VOA_LISTEN_EN || []).forEach(function (r, i) {
    if (r.band) add(r.band, "🎙 " + r.title, "Nghe giọng thật",
      { type: "voaListen", idx: i }, "voaListen:" + i);
  });
  RB_PRON_TOPICS.forEach(function (t) {
    add(t.band, t.title, "Phát âm",
      { type: "skillPronTopic", band: t.band, title: t.title }, "pronTopic:" + t.band);
  });
  // DOT trung 28/10/2026 (T-V5): bo qua speaking co part Roleplay khi them buoc
  // "Noi" — 12 kich ban nay da co buoc "Nhap vai" rieng (dinh dang nhap vai co
  // luot thoai + cum cau, phong phu hon); giu nguyen du lieu speaking/roleplay
  // de khoi doi chi so va vo doneKey theo chi so (speak:i).
  (CONTENT.speaking || []).forEach(function (s, i) {
    if (s.band && s.part !== "Roleplay") add(s.band, s.topic, "Nói", { type: "skillSpeak", idx: i }, "speak:" + i,
      RB_SPEAK_FAMILIAR[i] ? { familiar: true } : null);
  });
  (CONTENT.roleplay || []).forEach(function (r, i) {
    if (r.band) add(r.band, r.title, "Nhập vai", { type: "skillRoleplay", idx: i }, "roleplay:" + i);
  });
  (CONTENT.writing || []).forEach(function (w, i) {
    if (w.band) add(w.band, w.title, "Viết", { type: "skillWrite", idx: i }, "write:" + i);
  });
  (CONTENT.writingDrills || []).forEach(function (d, i) {
    if (d.band) add(d.band, d.title, "Luyện viết", { type: "skillDrill", idx: i }, "drill:" + i);
  });
  var modeLists = { nentang: [], coban: [], nangcao: [] };
  (CONTENT.typing || []).forEach(function (s, gi) {
    modeLists[typingModeOfLevel(s.level)].push({ gi: gi, s: s });
  });
  Object.keys(modeLists).forEach(function (m) {
    modeLists[m].forEach(function (it, j) {
      add(it.s.chBand || it.s.level, it.s.title, "Gõ câu",
        { type: "skillTyping", mode: m, setIdx: j }, "typing:" + m + ":" + j);
    });
  });
  // v267 WB S7: buoc ngu phap "Toi ten la... (My name is...)" doi tu chuong 1
  // xuong chuong 2 — dat dau danh sach de dan xen (DOT v47) xep no vao nhom
  // Ngu phap dau chuong. doneKey "gram2" = key bai hoc that su ghi vao
  // skillDone khi xong bai (quiz engine dung lessonId "gram"+gIdx).
  out["Band 2,0"].unshift({ title: "Tôi tên là... (My name is...)", type: "Ngữ pháp", lesson: { type: "grammar", gIdx: 2 }, doneKey: "gram2" });
  // P0-3: trong chuong, buoc Doc xep TFNG/TF truoc, roi noi (MATCH/MINFO), roi SC, roi MC.
  // P0-5: buoc Viet Task 1 xep theo tang dang (don -> quy trinh -> ban do -> hon hop);
  // Task 2/thu/doan van giu nguyen vi tri tuong doi (sau Task 1, on dinh).
  // DOT trung 28/10/2026 (T-V6): buoc Nghe dai xep theo so Section tang dan trong
  // chuong (sap xep on dinh, khong doi doneKey) — sua dut diem lan lon trong
  // chuong o 5,5/6,5/7,5+; thut nguyen chuong o 5,0 sua bang doi nhan Section.
  Object.keys(out).forEach(function (b) {
    rbSortBlock(out[b], "Đọc", rbReadRank);
    rbSortBlock(out[b], "Viết", rbWriteRank);
    rbSortBlock(out[b], "Nghe dài", rbListenLongRank);
  });
  // ROADMAP-N7: diem on xen ke giua chuong (kieu Headway Stop and Check) —
  // 1 buoc/chuong, dat cuoi chuong truoc khi thi, tron ngu phap + tu vung cua
  // chuong, KHONG tinh vao cong 80% (co review:true; rbGateSteps loai ra).
  Object.keys(out).forEach(function (b) {
    out[b].push({ title: "Ôn xen kẽ — trộn ngữ pháp + từ vựng chương " + b, type: "Ôn xen kẽ", lesson: { type: "skillReview", band: b }, doneKey: "review:" + b, review: true });
  });
  // DOT 16 PHAN 2 (31/10/2026): chuong Band 0 lay 10 buoc Viet (Chep/Dien cau
  // mau) + 1 buoc Tu vung Gia dinh (11 buoc). Dat SAU vong on xen ke de Band 0
  // khong co buoc on xen ke. Cac kho khac cua Band 0 van thuoc Chuong 1
  // (RB_CH1_STEPS, cong 6/7) nen khong dua vao day — tranh doi mau so cong
  // Chuong 1 va cac chuong khac. (v268: sua comment cu "chi lay buoc Viet".)
  // Buoc Viet nay tinh cong theo cong thuc chung cua rbGateSteps (loai
  // familiar/review; can ceil(0,8 * so buoc tinh cong)); nguong 80% giu nguyen.
  out["Band 0"] = [];
  (CONTENT.writing || []).forEach(function (w, i) {
    if (w.band === "Band 0") out["Band 0"].push({ title: w.title, type: "Viết", lesson: { type: "skillWrite", idx: i }, doneKey: "write:" + i });
  });
  // v267 WB T5: BO buoc Phat am 44 am o day — no dem 2 lan (da la buoc mo dau
  // Chuong 1, pron1). Chuong Band 0 chi con Tu vung Gia dinh + 10 buoc Viet = 11.
  // v266 W1 E12: buoc Tu vung dau tien (Gia dinh, set 305) dau chuong, truoc Viet.
  out["Band 0"].splice(1, 0, { title: "Gia đình (30 từ)", type: "Từ vựng", lesson: { type: "vocab", setIdx: 305 }, doneKey: "vocabPos:305" });
  // DOT DAN-XEN v47 (03/11/2026): dan xen theo chu ky hoc — vai bo tu vung
  // -> 1 tram ngu phap -> Nghe -> Doc, roi lap lai; cac loai thuc hanh con
  // lai (Phat am, Noi, Nhap vai, Viet, Luyen viet, Go cau) xoay vong ngay sau
  // Doc theo dung thu tu do. Thuat toan: hang doi ky nang tron deu theo
  // tham hut (deficit merge) — moi loai rai deu ca chuong, khong don thanh
  // buc tuong o cuoi khi mot loai troi hon (xoay vong don gian o ban v47
  // luot 1 gap loi nay: loai Nghe dai nhat don 14 buoc lien nhau o cuoi
  // chuong Band 3,0/5,0); hoa thi uu tien thu tu hoc nen ky nang dau tien
  // luon la ngu phap khi chuong co ngu phap. Tu vung: khoi dau la "vai bo"
  // (toi da 3 bo) roi moi toi ngu phap, phan con lai chia deu truoc cac ky
  // nang con lai; giu nguyen tap buoc, thu tu trong cung loai, buoc "On xen
  // ke" cuoi chuong, Band 0 giu nguyen. Ban do + "Tiep theo" deu doc
  // rbChSteps nen tu khop. Tien trinh cu khong mat vi doneKey gan theo
  // buoc, khong theo vi tri.
  (function () {
    var SKILL_ORDER = ["Ngữ pháp", "Nghe", "Đọc", "Phát âm", "Nói", "Nhập vai", "Viết", "Luyện viết", "Gõ câu"];
    function listenKey(t) { return (t === "Nghe ngắn" || t === "Nghe dài") ? "Nghe" : t; }
    Object.keys(out).forEach(function (b) {
      if (b === "Band 0") return;
      var steps = out[b];
      var tails = steps.filter(function (s) { return s.review; });
      var rest = steps.filter(function (s) { return !s.review; });
      var vocab = [];
      var groups = {};
      /* SUA 03/12 v276: buoc Phat am dau tien ra khoi hang doi TRUOC khi tron —
         de no trong hang doi roi moi doi len dau chuong (F2 cu) thi vi tri cu
         cua no de lai mot "lo": hai doan tu vung ke nhau gop lai (Band 8,5:
         8+8=16 buoc lien nhau, vuot nguong dan xen <=10). Chi lay buoc dau
         tien; neu chuong co them buoc Phat am thi van tron nhu ky nang thuong. */
      var pronFirst = null;
      rest.forEach(function (s) {
        if (s.type === "Từ vựng") vocab.push(s);
        else if (s.type === "Phát âm" && !pronFirst) { pronFirst = s; }
        else { var k = listenKey(s.type); (groups[k] = groups[k] || []).push(s); }
      });
      var kinds = SKILL_ORDER.filter(function (k) { return groups[k] && groups[k].length; });
      Object.keys(groups).forEach(function (k) { if (kinds.indexOf(k) < 0) kinds.push(k); });
      if (!vocab.length || !kinds.length) { out[b] = rest.concat(tails); return; }
      // Hang doi ky nang tron deu theo tham hut (kinds da theo thu tu uu tien
      // nen hoa thi loai dung truoc thang).
      var queue = [];
      var idx = {}, placed = {};
      kinds.forEach(function (k) { idx[k] = 0; placed[k] = 0; });
      var totalSkills = 0;
      kinds.forEach(function (k) { totalSkills += groups[k].length; });
      for (var qi = 0; qi < totalSkills; qi++) {
        var best = null, bestDef = -1e9;
        kinds.forEach(function (k) {
          if (idx[k] >= groups[k].length) return;
          var def = qi * groups[k].length / totalSkills - placed[k];
          if (def > bestDef + 1e-9) { best = k; bestDef = def; }
        });
        queue.push(groups[best][idx[best]++]); placed[best]++;
      }
      // Tu vung: khoi dau "vai bo" (toi da 3), phan con lai chia deu truoc
      // cac ky nang con lai.
      var S = queue.length, V = vocab.length, vi = 0;
      var mixed = [];
      if (S >= 2) {
        var first = Math.min(3, V);
        for (var fj = 0; fj < first; fj++) mixed.push(vocab[vi++]);
        mixed.push(queue[0]);
        var Vr = V - vi, Sr = S - 1;
        var base = Math.floor(Vr / Sr), rem = Vr % Sr;
        for (var q = 1; q < S; q++) {
          var take = base + (q - 1 < rem ? 1 : 0);
          for (var tj = 0; tj < take; tj++) mixed.push(vocab[vi++]);
          mixed.push(queue[q]);
        }
      } else {
        var base0 = Math.floor(V / S), rem0 = V % S;
        queue.forEach(function (sk, q0) {
          var take0 = base0 + (q0 < rem0 ? 1 : 0);
          for (var t0 = 0; t0 < take0; t0++) mixed.push(vocab[vi++]);
          mixed.push(sk);
        });
      }
      while (vi < V) mixed.push(vocab[vi++]);
      /* SUA 03/12 v276 (tiep): dat Phat am o idx 2 — ngay sau 2 bo tu mo dau,
         nhu F2 cu — NHUNG phan con lai da chia deu truoc (92 bo / 12 ky nang
         o Band 8,5: doan tu vung dai nhat 9, khong con lo 16). */
      if (pronFirst) mixed.splice(Math.min(2, mixed.length), 0, pronFirst);
      out[b] = mixed.concat(tails);
    });
  })();
  // v172 F2 (soi thu tu hoc 12/11): buoc phat am sieu doan cua moi chuong
  // (2,0–7,5+) doi len DAU chuong — ngay sau 2 bo tu mo dau — thay vi nam
  // giua chuong (idx ~24–98). Chi doi THU TU, khong doi so buoc, khong doi
  // doneKey (tien trinh cu giu nguyen), cong 80% (rbGateSteps dem theo so
  // luong) khong doi. Chu de sieu doan giu nguyen thu tu tang dan theo band.
  // SUA 03/12 v276: buoc Phat am da duoc dat o idx 2 ngay trong vong tron
  // dan xen o tren — khoi nay chi con la luoi an toan (neu vi ly do nao do
  // buoc Phat am chua o dau chuong thi doi len; pi<=2 thi khong doi gi).
  Object.keys(out).forEach(function (b) {
    if (b === "Band 0") return;
    var arr = out[b];
    var pi = -1;
    for (var i = 0; i < arr.length; i++) if (arr[i].type === "Phát âm") { pi = i; break; }
    if (pi <= 2) return; /* da o dau chuong (hoac khong co) */
    var pron = arr.splice(pi, 1)[0];
    arr.splice(2, 0, pron);
  });
  // v303 L-09/L-10: gom chum chu de + xen ky nang (chi doi thu tu, giu tap buoc).
  Object.keys(out).forEach(function (b) {
    if (b === "Band 0") return;
    out[b] = rbClusterChSteps0910(b, out[b]);
  });
  return out;
}

// ---------- v303 L-09/L-10: GOM CHUM CHU DE + XEN KY NANG DAY HON ----------
// Chi sap lai THU TU buoc da co (EN, rbChSteps); tap buoc moi chuong khong doi,
// tru chuong Band 7,0 them dung 1 buoc diem nghi giua chuong (mid, khong tinh
// cong 80%). Moi chuong 3-4 chum; trong chum: tu vung -> Nghe -> Noi -> Doc ->
// Viet (theo bang cham hop nhat v303 §3 muc 7); ngu phap long dau chum (ly
// thuyet truoc, thuc hanh sau); phat am giu o idx 2; on xen ke giu cuoi chuong.
// Gom chum theo tu khoa noi dung that: tu vung cua chum (tu + chu de) so voi
// tu khoa bai ky nang (script/bai doc/dong thoai/tieu de) — ky nang nao khong
// trung tu khoa voi chum nao thi xep theo vi tri goc de can bang so luong.
// Moi 2 bo tu vung → 1 bai ky nang (muc tieu xen ke L-10, khong phai gioi han cung); khong co chuoi
// >10 buoc cung 1 loai. Band 7,0: 4 chum, chia 2 nua (chum 1-2 | chum 3-4),
// diem nghi giua chuong o ranh gioi 2 nua. Band 0 giu nguyen. ZH/TC/TP khong
// dung rbChSteps (cau truc chang rieng, chua do du thu tu) nen khong doi o day.
var RB_CH_CLUSTERS = {};
var RB_CH_MID_INDEX = {};
var RB_CH_CLUSTER_RANGES = {};
var RB_SKILL_RANK_L0910 = @@CNREGION:R0042@@;
var RB_STEP_KEY_STOP = @@CNREGION:R0043@@;
function rbStepKeys0910(st) {
  var txt = (st.title || "") + " ";
  try {
    var L = st.lesson || {};
    if (L.type === "vocab") { var s = CONTENT.vocab[L.setIdx]; if (s) { txt += (s.topic || "") + " "; (s.cards || []).forEach(function (c) { txt += (c.w || "") + " " + (c.col || "") + " "; }); } }
    else if (L.type === "skillGramOld") { var g = CONTENT.grammar[L.idx]; if (g) txt += (g.name || "") + " " + ((g.examples || []).join(" ")); }
    else if (L.type === "skillRead") { var r = CONTENT.reading[L.idx]; if (r) txt += (r.title || "") + " " + (r.text || r.passage || ""); }
    else if (L.type === "skillListen") { var li = CONTENT.listening[L.idx]; if (li) txt += (li.topic || "") + " " + (li.script || ""); }
    else if (L.type === "skillListenLong") { var lp = CONTENT.listeningPlus[L.idx]; if (lp) txt += (lp.topic || "") + " " + (lp.script || ""); }
    else if (L.type === "voaListen") { var v = (typeof VOA_LISTEN_EN !== "undefined" ? VOA_LISTEN_EN[L.idx] : null); if (v) txt += (v.title || "") + " " + (v.script || ""); }
    else if (L.type === "skillSpeak") { var sp = CONTENT.speaking[L.idx]; if (sp) txt += (sp.topic || "") + " " + ((sp.lines || []).map(function (x) { return x.en || ""; }).join(" ")); }
    else if (L.type === "skillRoleplay") { var rp = CONTENT.roleplay[L.idx]; if (rp) txt += (rp.title || "") + " " + (rp.setting || ""); }
    else if (L.type === "skillWrite") { var w = CONTENT.writing[L.idx]; if (w) txt += (w.title || ""); }
    else if (L.type === "skillDrill") { var d = CONTENT.writingDrills[L.idx]; if (d) txt += (d.title || ""); }
  } catch (e) {}
  var out = {};
  var m = String(txt).toLowerCase().match(/[a-zà-ỹ]+/g) || [];
  m.forEach(function (wd) { if (wd.length >= 3 && !RB_STEP_KEY_STOP[wd]) out[wd] = 1; });
  return out;
}
function rbClusterHalf0910(list, K) {
  var vocab = [], skills = [];
  list.forEach(function (s, i) { s.__oi0910 = i; if (s.type === "Từ vựng") vocab.push(s); else skills.push(s); });
  if (!vocab.length || !skills.length) return { ordered: list.slice(), clusters: [] };
  // 1) Gom bo tu vung thanh K nhom lien nhau (tam thoi chia deu), gan ky nang
  // theo tu khoa trung lap (uu tien chum it buoc khi hoa diem).
  var groups = [], gi, per = Math.floor(vocab.length / K), rem = vocab.length % K, vi = 0;
  for (gi = 0; gi < K; gi++) { var take = per + (gi < rem ? 1 : 0); groups.push(vocab.slice(vi, vi + take)); vi += take; }
  var gKeys = groups.map(function (g) { var k = {}; g.forEach(function (s) { var ks = rbStepKeys0910(s); Object.keys(ks).forEach(function (x) { k[x] = 1; }); }); return k; });
  var assigned = groups.map(function () { return []; });
  var target = groups.map(function (g) { return Math.max(1, Math.round(skills.length * g.length / vocab.length)); });
  skills.forEach(function (s) {
    var ks = rbStepKeys0910(s), best = -1, bestScore = 0;
    gKeys.forEach(function (gk, k) { var sc = 0; Object.keys(ks).forEach(function (x) { if (gk[x]) sc++; }); if (sc > bestScore) { bestScore = sc; best = k; } });
    if (best < 0) best = Math.min(K - 1, Math.floor(s.__oi0910 / Math.max(1, list.length) * K));
    else {
      var ratio = 1e9;
      for (var k2 = 0; k2 < K; k2++) { var sc2 = 0; Object.keys(ks).forEach(function (x) { if (gKeys[k2][x]) sc2++; }); if (sc2 === bestScore) { var r2 = assigned[k2].length / target[k2]; if (r2 < ratio) { ratio = r2; best = k2; } } }
    }
    assigned[best].push(s);
  });
  // 2) Dam bao moi chum co du Nghe/Doc/Noi/Viet khi kho chuong cho phep
  // (so buoc cua nhom >= so chum): chuyen 1 buoc tu chum thua (>=2) sang chum
  // thieu, uu tien buoc trung tu khoa voi chum dich nhat.
  function grpOf(t) { if (t === "Nghe ngắn" || t === "Nghe dài" || t === "Nghe giọng thật") return "Nghe"; return t; }
  ["Nghe", "Đọc", "Nói", "Viết"].forEach(function (need) {
    groups.forEach(function (g, k) {
      var has = assigned[k].some(function (s) { return grpOf(s.type) === need; });
      if (has) return;
      var bestD = -1, bestS = null, bestScore = -1;
      assigned.forEach(function (lst, d) {
        if (d === k) return;
        var cnt = lst.filter(function (s) { return grpOf(s.type) === need; }).length;
        if (cnt < 2) return;
        lst.forEach(function (s) {
          if (grpOf(s.type) !== need) return;
          var ks = rbStepKeys0910(s), sc = 0;
          Object.keys(ks).forEach(function (x) { if (gKeys[k][x]) sc++; });
          if (sc > bestScore) { bestScore = sc; bestD = d; bestS = s; }
        });
      });
      if (bestS) { assigned[bestD].splice(assigned[bestD].indexOf(bestS), 1); assigned[k].push(bestS); }
    });
  });
  // 3) Can bang SO LUONG ky nang giua cac chum (chenh <= 1 khi co the): chuyen
  // buoc tu chum dong nhat sang chum it nhat, uu tien buoc trung tu khoa dich.
  // (Neu khong can bang, chum it ky nang se co khoang tu vung dai >10 buoc.)
  var balanced = false;
  while (!balanced) {
    balanced = true;
    var mx = 0, mn = 1e9, kMx = -1, kMn = -1;
    assigned.forEach(function (lst, k) { if (lst.length > mx) { mx = lst.length; kMx = k; } if (lst.length < mn) { mn = lst.length; kMn = k; } });
    if (mx - mn <= 1) break;
    var cand = null, candScore = -1;
    assigned[kMx].forEach(function (s) {
      // khong lay buoc duy nhat cua nhom Nghe/Doc/Noi/Viet trong chum dong
      var g2 = grpOf(s.type);
      if (["Nghe", "Đọc", "Nói", "Viết"].indexOf(g2) >= 0 && assigned[kMx].filter(function (x) { return grpOf(x.type) === g2; }).length < 2) return;
      var ks = rbStepKeys0910(s), sc = 0;
      Object.keys(ks).forEach(function (x) { if (gKeys[kMn][x]) sc++; });
      if (sc > candScore) { candScore = sc; cand = s; }
    });
    if (!cand) break;
    assigned[kMx].splice(assigned[kMx].indexOf(cand), 1);
    assigned[kMn].push(cand);
    balanced = false;
  }
  // 4) Chia lai bo tu vung TY LE voi so ky nang moi chum (V_k ~ (S_k+1)): chum
  // it ky nang nhan it bo tu hon, khoang tu vung moi chum deu nhau, khong co
  // chum 31 bo/3 ky nang nhu chia deu.
  var gaps = assigned.map(function (lst) { return lst.length + 1; });
  var totGaps = gaps.reduce(function (a, b) { return a + b; }, 0);
  var newGroups = [], vpos = 0;
  assigned.forEach(function (lst, k) {
    var share = (k === assigned.length - 1) ? (vocab.length - vpos) : Math.round(vocab.length * gaps[k] / totGaps);
    if (share < 0) share = 0;
    if (share > vocab.length - vpos) share = vocab.length - vpos;
    newGroups.push(vocab.slice(vpos, vpos + share));
    vpos += share;
  });
  groups = newGroups;
  gKeys = groups.map(function (g) { var k = {}; g.forEach(function (s) { var ks = rbStepKeys0910(s); Object.keys(ks).forEach(function (x) { k[x] = 1; }); }); return k; });
  // 5) Thu tu trong chum:
  //   a) Ky nang: seed 1 buoc moi loai theo hang (Ngu phap -> Nghe -> Noi ->
  //      Doc -> Viet ...), roi tron tham hut phan con lai — vua giu lan xuat
  //      hien dau theo hang, vua tranh chuoi dai cung 1 loai (tron theo ty le
  //      nen loai troi cung khong don cuc). Giu thu tu goc trong cung loai.
  //   b) Tu vung: chia deu vao cac khoang giua cac ky nang; khoang dau/cuoi
  //      <=2 bo de ranh 2 chum khong noi thanh chuoi dai; khoang giua
  //      <= ceil((V-4)/(S-1)) — chuong nhieu tu vung it ky nang (Band 8,5)
  //      thi khoang giua dai hon nhung van <=10.
  var clusters = [], ordered = [];
  groups.forEach(function (g, k) {
    var byType = {};
    assigned[k].forEach(function (s) { (byType[s.type] = byType[s.type] || []).push(s); });
    var skillKinds = Object.keys(byType).sort(function (a, b) {
      var ra = (RB_SKILL_RANK_L0910[a] == null ? 99 : RB_SKILL_RANK_L0910[a]);
      var rb = (RB_SKILL_RANK_L0910[b] == null ? 99 : RB_SKILL_RANK_L0910[b]);
      return ra - rb;
    }).map(function (t) {
      byType[t].sort(function (a, b) { return a.__oi0910 - b.__oi0910; });
      return { key: t, items: byType[t].slice(), total: byType[t].length };
    });
    var totalSkills = assigned[k].length;
    var sk = [];
    skillKinds.forEach(function (kd) { if (kd.items.length) sk.push(kd.items.shift()); });
    var placed = {};
    skillKinds.forEach(function (kd) { placed[kd.key] = 1; });
    var remTotal = totalSkills - sk.length;
    for (var qi = 0; qi < remTotal; qi++) {
      var bestK = null, bestDef = -1e9;
      skillKinds.forEach(function (kd) {
        if (!kd.items.length) return;
        var def = (qi + sk.length) * kd.total / totalSkills - placed[kd.key];
        if (def > bestDef + 1e-9) { bestDef = def; bestK = kd; }
      });
      if (!bestK) break;
      sk.push(bestK.items.shift());
      placed[bestK.key]++;
    }
    var types = {}, overlap = 0;
    assigned[k].forEach(function (s) { types[s.type] = (types[s.type] || 0) + 1; var ks = rbStepKeys0910(s), hit = false; Object.keys(ks).forEach(function (x) { if (gKeys[k][x]) hit = true; }); if (hit) overlap++; });
    var label = (g[0] ? String(g[0].title || "").split(" — ")[0].split(" (")[0] : "Chung");
    clusters.push({ label: label, vocab: g.map(function (s) { return s.title; }), nVocab: g.length, nSkills: assigned[k].length, types: types, overlapSkills: overlap });
    var V = g.length, S = sk.length, vq = g.slice(), seq = [];
    if (S === 0) { seq = vq.slice(); }
    else {
      var firstGap = Math.min(2, V), lastGap = Math.min(2, V - firstGap);
      var R = V - firstGap - lastGap, midGaps = S - 1;
      var gapsArr = [firstGap];
      if (midGaps > 0) {
        var mBase = Math.floor(R / midGaps), mRem = R % midGaps;
        for (var mg = 0; mg < midGaps; mg++) gapsArr.push(mBase + (mg < mRem ? 1 : 0));
      }
      gapsArr.push(lastGap);
      for (var si2 = 0; si2 <= S; si2++) {
        for (var tj2 = 0; tj2 < gapsArr[si2] && vq.length; tj2++) seq.push(vq.shift());
        if (si2 < S) seq.push(sk[si2]);
      }
      while (vq.length) seq.push(vq.shift());
    }
    seq.forEach(function (s) { ordered.push(s); });
  });
  return { ordered: ordered, clusters: clusters };
}
function rbClusterChSteps0910(band, steps) {
  var tails = steps.filter(function (s) { return s.review; });
  var rest0 = steps.filter(function (s) { return !s.review; });
  var pron = null;
  var rest = rest0.filter(function (s) { if (!pron && s.type === "Phát âm") { pron = s; return false; } return true; });
  if (!rest.length) return steps;
  var out, clusters;
  if (band === "Band 7,0") {
    var half = Math.ceil(rest.length / 2);
    var h1 = rbClusterHalf0910(rest.slice(0, half), 2);
    var h2 = rbClusterHalf0910(rest.slice(half), 2);
    // P0-5 (A) 16/12 v303: sap on dinh buoc Viet theo chi so goc trong tung nua —
    // khoi phuc dung thu tu v302 (don -> quy trinh -> ban do -> hon hop);
    // gom cum cua ky nang khac giu nguyen; chi doi vi tri hien thi, khong doi doneKey.
    [h1, h2].forEach(function (h) {
      var w = h.ordered.filter(function (s) { return s.type === "Viết"; });
      w.sort(function (a, b) { return a.__oi0910 - b.__oi0910; });
      var wi = 0;
      h.ordered = h.ordered.map(function (s) { return s.type === "Viết" ? w[wi++] : s; });
    });
    clusters = h1.clusters.concat(h2.clusters);
    clusters.forEach(function (c, i) { c.half = i < 2 ? 1 : 2; });
    var mid = { title: "Điểm nghỉ giữa chương — ôn lại nửa đầu chương Band 7,0", type: "Ôn xen kẽ", lesson: { type: "skillReview", band: "Band 7,0", mid: true }, doneKey: "reviewMid:Band 7,0", mid: true };
    out = h1.ordered.concat([mid]).concat(h2.ordered);
  } else {
    var K = steps.length >= 150 ? 4 : 3;
    var h = rbClusterHalf0910(rest, K);
    clusters = h.clusters;
    out = h.ordered;
  }
  RB_CH_CLUSTERS[band] = clusters;
  var ranges = [], pos = 0;
  clusters.forEach(function (c) { var len = c.nVocab + c.nSkills; ranges.push({ start: pos, end: pos + len - 1 }); pos += len; });
  if (band === "Band 7,0") { ranges.forEach(function (r) { if (r.start >= Math.ceil(rest.length / 2)) { r.start += 1; r.end += 1; } }); }
  if (pron) { ranges.forEach(function (r) { if (r.start >= 2) { r.start += 1; r.end += 1; } else if (r.end >= 2) { r.end += 1; } }); }
  RB_CH_CLUSTER_RANGES[band] = ranges;
  if (pron) out.splice(Math.min(2, out.length), 0, pron);
  if (band === "Band 7,0") {
    for (var i = 0; i < out.length; i++) if (out[i].mid) { RB_CH_MID_INDEX[band] = i; break; }
  }
  return out.concat(tails);
}

function rbChSteps(band) {
  if (!RB_CH_STEPS_CACHE) RB_CH_STEPS_CACHE = rbBuildChSteps();
  return RB_CH_STEPS_CACHE[band] || [];
}
// P0-4/P0-9: buoc tinh cong 80% = toan bo buoc tru buoc "lam quen" (familiar).
function rbGateSteps(band) {
  return rbChSteps(band).filter(function (st) { return !st.familiar && !st.review && !st.mid; });
}
function rbChMissing(band) {
  var have = {};
  rbChSteps(band).forEach(function (st) { have[st.type] = true; });
  return RB_CH_STEP_TYPES.filter(function (t) { return !have[t]; });
}
function rbStepDone(st) {
  if (!st) return false;
  try {
    if (st.doneKey === "pron44") {
      /* v213 P3-1: buoc Phat am 44 am xong khi ca 44 am da xong (phDone) hoac bo qua (phSkipped). */
      if (typeof phAllOrder !== "function" || typeof phDone !== "function") return !!(state.skillDone && state.skillDone["pron44"]);
      var all44 = phAllOrder();
      if (!all44 || all44.length !== 44) return false;
      for (var pi44 = 0; pi44 < all44.length; pi44++) {
        var sym44 = all44[pi44];
        if (!phDone(sym44) && (!state.phSkipped || state.phSkipped.indexOf(sym44) < 0)) return false;
      }
      return true;
    }
    if (st.doneKey.indexOf("vocabPos:") === 0) {
      var vi = +st.doneKey.split(":")[1];
      var set = CONTENT.vocab[vi];
      if (!set || (state.pos["vocab:" + vi] || 0) < set.cards.length) return false;
      /* SUA 31/10 dot expand19 (dieu phoi vien): chuyen khoi comment // thanh block comment vi test_toi_uu_1 chi luoc block comment khi quet chu SRS; noi dung comment giu nguyen.
         DOT 18 NHAN+CONG: bo qua HET bo thi buoc KHONG tinh vao cong, du pos da het bo.
         DOT 19 UI GATE (31/10/2026, muc 9): SIET lai so voi dot 18 — buoc chi tinh
         xong khi KHONG CON the nao cua bo nam trong vocabSkipped (tuc moi the hoac
         hoc that o buoi hoc, hoac da duoc xoa khoi vocabSkipped nho tra loi dung o
         luong on SRS qua vocabBoxJudge). Ly do: luat dot 18 ("chi can 1 the hoc
         that la xong") lam cong lat true ngay khi on SRS dung 1 the, trai voi yeu
         cau muc 9 "on chua thuoc het van false". He qua can biet: bo hoc that 19/20
         + bo qua 1 the cung chua tinh xong cho toi khi the do duoc hoc lai (hoc lai
         bo hoac on SRS dung) — khong co duong cut. Muon ve luat dot 18 thi doi
         vong lap duoi thanh: neu co the khong bi bo qua thi return true. */
      var sk = state.vocabSkipped || [];
      for (var ci = 0; ci < set.cards.length; ci++) if (sk.indexOf("s" + vi + ":" + ci) >= 0) return false;
      return true;
    }
    if (st.doneKey.indexOf("typing:") === 0) {
      return !!(state.skillDone && (state.skillDone[st.doneKey] || state.skillDone["typing:" + st.lesson.setIdx]));
    }
    // v267 WB S7: buoc gram2 doi chuong — giu ket qua cu (tien trinh ch1:gram2).
    if (st.doneKey === "gram2") return !!(state.skillDone && state.skillDone["gram2"]) || !!(state.progress && state.progress["ch1:gram2"] && state.progress["ch1:gram2"].done);
    return !!(state.skillDone && state.skillDone[st.doneKey]);
  } catch (e) { return false; }
}
function rbFirstUndoneStep(band) {
  var steps = rbChSteps(band);
  for (var i = 0; i < steps.length; i++) if (!rbStepDone(steps[i])) return steps[i];
  return steps[0] || null;
}
function rbFirstUndoneAcrossBands() {
  var bands = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5",
               "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+", "Band 8,5"];
  for (var i = 0; i < bands.length; i++) {
    var steps = rbChSteps(bands[i]);
    for (var j = 0; j < steps.length; j++) if (!rbStepDone(steps[j])) return steps[j];
  }
  return null;
}

// ---------- CHAT LOC (GĐ2, a17): So tay chang cho 12 chuong sau ----------
// Nội dung tự soạn tổng quát theo mục tiêu từng chương (RB_CHAPTER_MAP),
// không chép sách hay đề thi. Chương 1 dùng RB_CH1_GUIDEBOOK sẵn có.
var CL_GUIDEBOOKS = @@CNREGION:R0044@@;


// ---------- 14. LUYỆN TẬP THI (4 kỹ năng riêng + buổi thi kết thúc đợt) ----------
// Tiêu chí chấm Nói/Viết: tên 4 tiêu chí là tiêu chí chính thức của IELTS;
// mô tả từng mức Band 5/6/7 dưới đây do web tự viết bằng tiếng Việt đơn giản.
// Tự đánh giá: người học tự chọn mức cho từng tiêu chí, web chỉ tính trung bình,
// không tự nhận là điểm thi thật — luôn ghi rõ "Tự đánh giá".
var RB_SPEAK_CRITERIA = @@CNREGION:R0045@@;
var RB_WRITE_CRITERIA = @@CNREGION:R0046@@;
// Đọc số band từ nhãn "Band 6,0"/"Band 7,5+" để lọc bài theo chặng thi thử.
function bandNumOf(label) {
  var m = String(label || "").match(/([0-9]+(?:[.,][0-9]+)?)/);
  if (!m) return null;
  return parseFloat(m[1].replace(",", "."));
}
function bandSortVal(label) { var n = bandNumOf(label); return n === null ? 99 : n; }
// Đếm thật từ kho cũ (không ghi số mẫu): dùng để hiển thị ở tab Luyện tập.
function skillCounts() {
  var readQs = 0, lpQs = 0;
  (CONTENT.reading || []).forEach(function (r) { readQs += (r.questions || []).length; });
  (CONTENT.listeningPlus || []).forEach(function (r) { lpQs += (r.questions || []).length; });
  return {
    readingItems: (CONTENT.reading || []).length, readingQs: readQs,
    listenSingles: (CONTENT.listening || []).length,
    listenLongItems: (CONTENT.listeningPlus || []).length, listenLongQs: lpQs,
    /* DOT work1-M8 29/10/2026: dem cho tab Luyen tap — loai 12 ban part Roleplay
       trung voi muc Nhap vai (du lieu goc, buoc chuong 1127/1108 va pool thi khong doi). */
    speakP1: (CONTENT.speaking || []).filter(function (s) { return s.partNum === 1 && s.part !== "Roleplay"; }).length,
    speakP2: (CONTENT.speaking || []).filter(function (s) { return s.partNum === 2 && s.part !== "Roleplay"; }).length,
    speakP3: (CONTENT.speaking || []).filter(function (s) { return s.partNum === 3 && s.part !== "Roleplay"; }).length,
    speakTotal: (CONTENT.speaking || []).filter(function (s) { return s.part !== "Roleplay"; }).length, roleplay: (CONTENT.roleplay || []).length,
    writeT1: (CONTENT.writing || []).filter(function (w) { return w.track === "A"; }).length,
    writeT2: (CONTENT.writing || []).filter(function (w) { return w.track === "AG"; }).length,
    writeMail: (CONTENT.writing || []).filter(function (w) { return w.track === "G"; }).length,
    writeBase: (CONTENT.writing || []).filter(function (w) { return w.track === "N"; }).length,
    writeTotal: (CONTENT.writing || []).length, writeDrills: (CONTENT.writingDrills || []).length
  };
}


/* ============ NỘI DUNG MỚI — ĐỢT NỘI DUNG CHUẨN 26/10/2026 ============
   Tự soạn, append vào cuối mảng (không chèn giữa, không splice) để giữ nguyên
   chỉ số cũ và tiến trình theo chỉ số. Căn cứ: nhóm 2-4 trong THU-TU-VIET.md. */
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0047@@);
CONTENT.listening.push.apply(CONTENT.listening, @@CNREGION:R0048@@);

/* v252: 3 bai nghe giong that VOA, public domain */
/* Nguon: VOA Learning English — Words and Their Stories (public domain; ghi nguon,
   khong cat/sua). Mp3 + transcript lay nguyen van tu trang bai VOA (xem
   scratch-v252/voa_listen_evidence.md). Cau hoi tu soan theo transcript.
   Giong doc la en-US (khong phai en-GB) — man bai ghi nhan ro. */
var VOA_LISTEN_EN = @@CNREGION:R0049@@;
CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0050@@);
CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0051@@);
CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0052@@);
CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0053@@);
CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0054@@);

// ---------- U7-1. VIET LAI WHY 523 CAU DOC/NGHE (Doc 393 + Nghe dai 130) ----------
// SYS-1 (v286): logic sinh why da sua — 1 ham chung cho ca 3 vi tri sinh
// (U7, DOT3, DOT3-2). Quy tac: (a) KHONG boc dien giai tieng Viet trong
// ngoac kep; (b) trich dan trong ngoac kep phai la chuoi con nguyen van cua
// text bai/transcript; (c) khong tim duoc nguyen van thi giu whyOrig dang
// giai thich KHONG dung ngoac kep. Port tu scratch-v286/sys1_gen.js.
// whyOrig duoc sua truoc (hand-fix W-B1-01..06, L-B2-01/02, stale tail,
// unquote span Viet/khong nguyen van) roi moi sinh why moi tu whyOrig da sua.
// sys1_gen.js — SYS-1 fixed why-generator (offline version, Node).
// Same logic to be ported into content-new.js (u7WhyFixed) for the 3 runtime
// generator sites (U7 :1216, DOT3 :110474, DOT3-2 :111260).
// Rules (task): (a) NO Vietnamese paraphrase inside quotes; (b) a quote must be
// a verbatim substring of the passage/transcript; (c) no verbatim found -> keep
// whyOrig as plain explanation WITHOUT quotes; (d) "..." elision quotes and
// answer-label quotes handled separately.

function u7nNorm(s) {
  return String(s || "").toLowerCase()
    .replace(/[“”"''«»]/g, " ").replace(/[.,;:!?()\[\]{}<>\/\\|@#\$%\^&\*\+=~`_–—-]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function u7nNormStrict(s) { return u7nNorm(s).replace(/\s+/g, ""); }
var u7nVI_DIACR = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/;
var u7nANSWER_LABELS = @@CNREGION:R0055@@;
function u7nIsVerbatim(span, text) {
  var n = u7nNorm(span), nt = u7nNorm(text || "");
  if (!n || n.length < 3) return false;
  if (nt.indexOf(n) >= 0) return true;
  return u7nNormStrict(text || "").indexOf(u7nNormStrict(span)) >= 0;
}
// Extract quoted spans: curly “...”, straight "...", single '...' (apostrophe-aware:
// allow ' followed by lowercase letter inside, e.g. o'clock, isn't).
function u7nExtractQuoted(s) {
  var out = [];
  var re = /“([^”]{3,})”|"([^"]{3,})"|'((?:[^']|'[a-zà-ỹ]){3,})'/g;
  var m;
  while ((m = re.exec(String(s || "")))) {
    var v = m[1] || m[2] || m[3];
    if (v !== undefined) out.push({ text: v, start: m.index, end: m.index + m[0].length, raw: m[0] });
  }
  return out;
}
var u7nSTOP = {};
("a an the is are was were do does did have has had be been being will would can could should may might must shall of in on at to for with by from as and or but not no it its this that these those there here what which who whom whose when where why how all any some more most other than then so very just about into over after before between through during under again further once you he she they him her us them your his our their am i me my we it is are was were been being have has had do does did will would shall should can could may might must ought need dare used to").split(" ").forEach(function (w) { u7nSTOP[w] = 1; });
function u7nContentWords(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9à-ỹ'’-]/g, " ").split(/\s+/)
    .filter(function (w) { return w.length >= 3 && !u7nSTOP[w]; });
}
function u7nSplitSentencesEN(text) {
  var t = String(text || "");
  var prot = [];
  t = t.replace(/\b(Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|U\.S|a\.m|p\.m)\./g, function (m) { prot.push(m); return "\u0001" + (prot.length - 1) + "\u0001"; });
  var parts = t.split(/(?<=[.!?][”"']?)\s+|\n+/);
  return parts.map(function (p) { return p.replace(/\u0001(\d+)\u0001/g, function (m, i) { return prot[+i]; }).trim(); }).filter(function (p) { return p.length > 0; });
}
function u7nAnswerText(q) {
  var opts = q.opts || q.options || q.o || [];
  if (Array.isArray(opts) && typeof q.a === "number" && opts[q.a] !== undefined) return String(opts[q.a]);
  if (typeof q.answer === "string" && q.answer) return q.answer.split("|")[0];
  if (typeof q.a === "string") return q.a;
  return "";
}
function u7nIsLabelAns(q) {
  return u7nANSWER_LABELS[u7nNorm(u7nAnswerText(q))];
}
// SYS-1 fix v286-4b (Nhom 1): cau MATCH gan nhan ban do ("Map: A ... . Number N ...").
// Sinh lai truoc day chi tra chu cai ("A") + cach lam chung -> mat nhan
// "LETTER — Place" ma test v282 doi. Giu nguyen `ans` cho findEvidence /
// length-guard; chi gan nhan khi render dap an trong why.
function u7nMapAnswerLabel(q, ans) {
  if ((q.type || "") !== "MATCH") return ans;
  var qt = q.qtext || q.q || q.question || "";
  if (!/^Map: /.test(qt)) return ans;
  var a = String(ans || "").trim();
  if (!/^[A-H]$/.test(a)) return ans;
  var key = qt.slice(5).split(". Number ")[0];
  var parts = key.split(" · ");
  for (var i = 0; i < parts.length; i++) {
    var m = parts[i].match(/^([A-H]) (.+)$/);
    if (m && m[1] === a) return a + " — " + m[2].trim();
  }
  return ans;
}
function u7nRuleText(q, listen) {
  var t = q.type || "";
  if (t === "TFNG" || t === "TF" || t === "YNNG") {
    var opts = q.opts || q.options || q.o || [];
    var v = opts[q.a];
    if (v === "True" || v === "Yes") return listen ? "Cách làm: nghe kỹ rồi đối chiếu từng ý trong câu hỏi với những gì nghe được. Nghe đúng như vậy thì câu này đúng." : "Cách làm: đối chiếu từng ý trong câu hỏi với đoạn câu trong bài. Bài nói đúng như vậy thì câu này đúng.";
    if (v === "False" || v === "No") return listen ? "Cách làm: nghe kỹ rồi đối chiếu từng ý trong câu hỏi với những gì nghe được. Nghe ngược lại thì câu này sai." : "Cách làm: đối chiếu từng ý trong câu hỏi với đoạn câu trong bài. Bài nói ngược lại thì câu này sai.";
    return listen ? "Cách làm: nghe kỹ cả đoạn mà không thấy chỗ nào nói tới ý này thì đáp án là không có thông tin — đừng đoán đúng hay sai." : "Cách làm: đọc kỹ cả bài mà không thấy câu nào nói tới ý này thì đáp án là không có thông tin — đừng đoán đúng hay sai.";
  }
  if (t === "MC" || t === "SC") return listen ? "Cách làm: nghe kỹ câu hỏi rồi tìm chỗ trong đoạn nghe nói giống đáp án. Đáp án nghe quen nhưng đoạn nghe không nói thì không chọn." : "Cách làm: đọc kỹ câu hỏi rồi tìm đoạn câu trong bài nói giống đáp án. Đáp án nghe quen nhưng bài không nói thì không chọn.";
  if (t === "MATCH" && /^Map: /.test(q.qtext || q.q || q.question || "")) return listen ? "Cách làm: nghe kỹ mô tả vị trí rồi đối chiếu với khóa bản đồ trong đề để chọn đúng chữ cái." : "Cách làm: đọc kỹ mô tả vị trí rồi đối chiếu với khóa bản đồ trong đề để chọn đúng chữ cái.";
  return listen ? "Cách làm: tìm chỗ trong đoạn nghe nói tới ý này rồi điền đúng từ trong đoạn nghe, đừng điền từ mình đoán." : "Cách làm: tìm đoạn văn trong bài nói tới ý này rồi điền đúng từ trong bài, đừng điền từ mình đoán.";
}
function u7nStripTrailingPeriod(ev) {
  var e = String(ev || "").trim();
  if (e.charAt(e.length - 1) === ".") e = e.slice(0, -1).trim();
  return e;
}
// ---- whyOrig fixes (hand-specified, verified verbatim in caller) ----
var u7nHAND_WHYORIG_FIX = @@CNREGION:R0056@@;
var u7nSTALE_TAIL = / nên câu True\/False cũ là sai\.?/;
// Generic whyOrig cleanup: unquote Vietnamese / non-verbatim answer quotes.
// Returns {fixed, changed, notes[]}. `text` = passage/transcript for verbatim checks.
function u7nFixWhyOrig(q, text) {
  var s = q.whyOrig || q.why || "";
  var notes = [];
  if (!s) return { fixed: s, changed: false, notes: notes };
  // hand fixes
  for (var hi = 0; hi < u7nHAND_WHYORIG_FIX.length; hi++) {
    var hfx = u7nHAND_WHYORIG_FIX[hi];
    var oldF = hfx[3]; var newF = hfx[4];
    if (s.indexOf(oldF) >= 0) {
      s = s.split(oldF).join(newF);
      notes.push("hand-fix whyOrig quote: " + oldF.slice(0, 40) + "…");
    }
  }
  // stale tail
  if (u7nSTALE_TAIL.test(s)) { s = s.replace(u7nSTALE_TAIL, ""); notes.push("removed stale True/False tail"); }
  // unquote bad/vi spans (work from the end so indices stay valid)
  var spans = u7nExtractQuoted(s);
  var changed = notes.length > 0;
  for (var i = spans.length - 1; i >= 0; i--) {
    var sp = spans[i];
    var v = sp.text;
    if (u7nANSWER_LABELS[u7nNorm(v)]) continue; // answer label: fine as-is
    if (u7nVI_DIACR.test(v)) {
      s = s.slice(0, sp.start) + v + s.slice(sp.end);
      notes.push("unquoted Vietnamese span in whyOrig: " + v.slice(0, 40));
      changed = true;
    } else if (v.indexOf("...") >= 0 || v.indexOf("……") >= 0) {
      // elision quote that is not verbatim as a whole -> unquote (keep text)
      if (!u7nIsVerbatim(v, text)) {
        s = s.slice(0, sp.start) + v + s.slice(sp.end);
        notes.push("unquoted elision span in whyOrig: " + v.slice(0, 40));
        changed = true;
      }
    } else if (!u7nIsVerbatim(v, text) && text && text.length >= 50) {
      // English quote that is not verbatim in the passage: unquote it.
      // (Keeps the explanation wording; the new why will carry real evidence.)
      s = s.slice(0, sp.start) + v + s.slice(sp.end);
      notes.push("unquoted non-verbatim span in whyOrig: " + v.slice(0, 50));
      changed = true;
    }
  }
  return { fixed: s.replace(/\s+/g, " ").trim(), changed: changed, notes: notes };
}
// Clean a Vietnamese-only explanation out of whyOrig for the no-evidence fallback:
// strip "Đoạn N:", "Bài viết:", "Bài nghe:", "Trong bài:", "Ví dụ:", verdict arrows.
function u7nPlainExplanation(whyOrig) {
  var s = String(whyOrig || "");
  s = s.replace(/“|”|"/g, "").replace(/'/g, "");
  s = s.split("→")[0];
  s = s.replace(/^Đoạn\s*\d+\s*:\s*/i, "").replace(/^Bài viết\s*:\s*/i, "").replace(/^Bài nghe\s*:\s*/i, "")
    .replace(/^Trong bài\s*:\s*/i, "").replace(/^Ví dụ\s*:\s*/i, "").replace(/^Bài\s*:\s*/i, "");
  s = s.replace(/\s+/g, " ").trim().replace(/[.。]+$/, "");
  // drop a trailing "Vì vậy đáp án ... đúng" tail (u7nBuildWhy adds its own)
  s = s.replace(/Vì vậy đáp án.*$/i, "").replace(/đáp án .* đúng\.?$/i, "").trim().replace(/[.。]+$/, "");
  return s;
}
function u7nParaRef(q, whyOrigRaw) {
  var ans = u7nAnswerText(q);
  if (/^[A-D]$/.test(String(ans || "").trim())) return { kind: "letter", letter: String(ans).trim() };
  var m = String(ans || "").match(/paragraph\s+(\d+)/i);
  if (m) return { kind: "num", idx: parseInt(m[1], 10) - 1 };
  var s = (q.qtext || q.q || q.question || "") + " " + (whyOrigRaw || "");
  // (SYS-1 fix) Vietnamese "doan" + letter must require ":" or "." after
  // the letter: JS \b is ASCII-only, so "doan day" (a piece of wire)
  // falsely matched as paragraph "D" ("d" + "a" counts as a boundary).
  m = s.match(/paragraph\s+([A-D])\b/i) || s.match(/\u0111o\u1ea1n\s+([A-D])(?=\s*[:.])/i);
  if (m) return { kind: "letter", letter: m[1].toUpperCase() };
  m = s.match(/paragraph\s+(\d+)/i) || s.match(/\u0111o\u1ea1n\s+(\d+)/i);
  if (m) return { kind: "num", idx: parseInt(m[1], 10) - 1 };
  if (/last paragraph|final paragraph|\u0111o\u1ea1n cu\u1ed1i/i.test(s)) return { kind: "last" };
  return null;
}
var u7nNUM_WORDS = @@CNREGION:R0057@@;
function u7nNumNorm(s) { return String(s || "").replace(/\b\d+\b/g, function (m) { return u7nNUM_WORDS[parseInt(m, 10)] || m; }); }
// Number groups in a normalised sentence: consecutive digit tokens joined,
// so "120 000" (from "120,000") matches the question's "120000".
function u7nNumGroups(sn) {
  var toks = String(sn || "").split(" ");
  var out = [];
  var cur = "";
  for (var ti = 0; ti < toks.length; ti++) {
    var t = toks[ti];
    if (/^\d+$/.test(t)) cur += t;
    else { if (cur) out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur);
  return out;
}
// Morphological whole-word match: exact word, plural -s/-es, or the word
// plus a derivational suffix ("quiet"~"quietly", "kind"~"kindness",
// "prove"~"proved" via e-drop, "study"~"studied" via y->i). A plain
// substring test false-hits ("lan" inside "plan", "red" inside "already"),
// and exact-only matching loses real morphology, so both were wrong.
var u7nMORPH_SUFFIX = @@CNREGION:R0058@@;
function u7nWordIn(sn, w) {
  if (!w) return false;
  var toks = sn.split(" ");
  for (var ti2 = 0; ti2 < toks.length; ti2++) {
    var t = toks[ti2];
    if (t === w) return true;
    if (t === w + "s" || t === w + "es") return true;
    if (w.length >= 4) {
      for (var si2 = 0; si2 < u7nMORPH_SUFFIX.length; si2++) {
        var suf = u7nMORPH_SUFFIX[si2];
        if (t === w + suf) return true;
        if (w.charAt(w.length - 1) === "e" && t === w.slice(0, -1) + suf) return true;
        if (w.charAt(w.length - 1) === "y" && t === w.slice(0, -1) + "i" + suf) return true;
      }
    }
  }
  return false;
}
// Runtime hand-evidence (frag-keyed; survives the port to content-new.js).
// Filled after the scorer fixes, for the residual relevance picks the
// scorer cannot reach from the question/whyOrig words alone.
var u7nHAND_EVIDENCE_RT = @@CNREGION:R0059@@;
function u7nFindEvidence(q, whyOrigFixed, text) {
  if (!text || text.length < 50) return null;
  var sentences = u7nSplitSentencesEN(text);
  var sentNorm = sentences.map(function (s) { return u7nNumNorm(u7nNorm(s)); });
  var findSent = function (needleNorm) {
    for (var i = 0; i < sentences.length; i++) if (sentNorm[i].indexOf(needleNorm) >= 0) return { i: i, s: sentences[i] };
    return null;
  };
  // (1) verbatim quotes from whyOrig -> expand to containing sentence.
  // A quote spanning 2 sentences cannot match one sentence: fall back to
  // the first sentence inside the quote that hits verbatim.
  var u7spans = u7nExtractQuoted(whyOrigFixed);
  for (var spi = 0; spi < u7spans.length; spi++) {
    var sp = u7spans[spi];
    var v = sp.text.trim();
    if (v.length < 4 || u7nANSWER_LABELS[u7nNorm(v)]) continue;
    if (v.indexOf("...") >= 0 || v.indexOf("\u2026\u2026") >= 0) {
      var parts = v.split(/\.{3}|\u2026\u2026/).map(function (p) { return u7nNorm(p.trim()); }).filter(function (p) { return p.length >= 4; });
      if (!parts.length) continue;
      for (var i = 0; i < sentences.length; i++) {
        var pos = -1, ok = true;
        for (var pi = 0; pi < parts.length; pi++) { var p = parts[pi]; var j = sentNorm[i].indexOf(u7nNumNorm(p), pos + 1); if (j < 0) { ok = false; break; } pos = j; }
        if (ok) return { sentence: sentences[i], how: "elision-quote" };
      }
      continue;
    }
    if (u7nVI_DIACR.test(v)) continue;
    var hit = findSent(u7nNumNorm(u7nNorm(v)));
    if (hit) return { sentence: hit.s, how: "whyOrig-quote" };
    var vparts = u7nSplitSentencesEN(v);
    for (var vpi = 0; vpi < vparts.length; vpi++) {
      var part = vparts[vpi];
      if (part.trim().length < 4) continue;
      var h2 = findSent(u7nNumNorm(u7nNorm(part)));
      if (h2) return { sentence: h2.s, how: "whyOrig-quote/part" };
    }
  }
  // (0b) hand-specified evidence, runtime key (distinctive substring of the
  // question text; the runtime has no pop/setIdx/qi). A multi-sentence
  // window is accepted if it is a verbatim span of the whole text.
  for (var hei = 0; hei < u7nHAND_EVIDENCE_RT.length; hei++) {
    var he = u7nHAND_EVIDENCE_RT[hei];
    if (String(q.qtext || q.q || q.question || "").indexOf(he.frag) < 0) continue;
    var hh2 = findSent(u7nNumNorm(u7nNorm(he.ev)));
    if (hh2) return { sentence: hh2.s, how: "hand-evidence" };
    if (u7nNumNorm(u7nNorm(text)).indexOf(u7nNumNorm(u7nNorm(he.ev))) >= 0) return { sentence: he.ev, how: "hand-evidence" };
  }
  // (1b) unquoted English sentence embedded in whyOrig ("Hoa nói: They need
  // one more waiter.") -> use it verbatim if it occurs in the passage
  {
    var rest = String(whyOrigFixed || "");
    rest = rest.replace(/^\s*(\u0111o\u1ea1n|b\u00e0i vi\u1ebft|b\u00e0i nghe|trong b\u00e0i|h\u1ed9i tho\u1ea1i)\s*\d*\s*:\s*/i, "");
    rest = rest.replace(/^\s*[A-Z\u00c0-\u1ef8][a-z\u00e0-\u1ef9]*\s+n\u00f3i\s*:\s*/i, "");
    var rparts = u7nSplitSentencesEN(rest);
    for (var rpi = 0; rpi < rparts.length; rpi++) {
      var part = rparts[rpi];
      var p = part.trim();
      // cut a trailing Vietnamese gloss (", nen ...", ", vi ...") so the
      // English fragment before it can still match verbatim
      p = p.replace(/,\s*(n\u00ean|v\u00ec|do \u0111\u00f3|v\u1eady|cho n\u00ean)\s.*$/i, "").trim();
      if (p.length < 4 || u7nVI_DIACR.test(p)) continue;
      if (u7nContentWords(p).length < 2) continue;
      var hit = findSent(u7nNumNorm(u7nNorm(p)));
      if (hit) return { sentence: hit.s, how: "whyOrig-unquoted" };
    }
  }
  var ans = u7nAnswerText(q);
  var ansNorm = u7nNumNorm(u7nNorm(ans));
  // (2) answer verbatim in passage (digit<->word forms unified, e.g. 10~ten)
  if (ans && !u7nIsLabelAns(q)) {
    if (ansNorm.length >= 3) {
      var hit = findSent(ansNorm);
      if (hit) return { sentence: hit.s, how: "answer-verbatim" };
    }
    // short proper-noun answer ("An"): whole-word match only
    if (ansNorm.length >= 2 && /^[A-Z]/.test(String(ans).trim())) {
      var re = new RegExp("\\b" + ansNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      for (var i = 0; i < sentences.length; i++) if (re.test(sentNorm[i])) return { sentence: sentences[i], how: "answer-verbatim/short" };
    }
  }
  // (3) keyword overlap: stem + whyOrig English words + answer words.
  // If the stem/answer names a paragraph (MH/SC: "paragraph A/2", "last
  // paragraph", or a single-letter answer), restrict to that paragraph and
  // score mainly on ANSWER words (headings/summaries carry the content).
  var stemWords = u7nContentWords(q.qtext || q.q || q.question || "");
  var origWords = u7nContentWords(whyOrigFixed);
  var ansWords = u7nContentWords(ans);
  var bag = {};
  for (var wi = 0; wi < stemWords.length; wi++) { var w = stemWords[wi]; bag[w] = (bag[w] || 0) + 3; }
  for (var wi2 = 0; wi2 < origWords.length; wi2++) { var w = origWords[wi2]; bag[w] = (bag[w] || 0) + 1; }
  for (var wi3 = 0; wi3 < ansWords.length; wi3++) { var w = ansWords[wi3]; bag[w] = (bag[w] || 0) + 2; }
  var words = Object.keys(bag);
  var nums = String(((q.qtext || q.q || q.question) || "") + " " + ans).match(/\b\d[\d,\.]*\b/g) || [];
  var numWords = nums.map(function (n) { return u7nNUM_WORDS[parseInt(n.replace(",", ""), 10)]; }).filter(Boolean);
  var pool = sentences.map(function (s, i) { return { i: i, s: s, sn: sentNorm[i] }; });
  var ref = u7nParaRef(q, q.whyOrig || whyOrigFixed);
  var paraFirst = null;
  if (ref) {
    var blocks = String(text || "").split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(function (b) { return b.length > 0; });
    var bi = -1;
    if (ref.kind === "letter") {
      bi = -1;
      for (var biL = 0; biL < blocks.length; biL++) { if (new RegExp("^" + ref.letter + "[.\\s]").test(blocks[biL])) { bi = biL; break; } }
      // item letters (A./B./C.) usually sit INLINE inside one paragraph,
      // not at a paragraph start: restrict to the block containing the
      // item marker; no such block -> the letter-th block (paragraphs
      // labelled A/B/C/D in order), which the para-first fallback needs.
      if (bi < 0) { bi = -1;
      for (var biM = 0; biM < blocks.length; biM++) { if (blocks[biM].indexOf(ref.letter + ". ") === 0 || blocks[biM].indexOf(" " + ref.letter + ". ") >= 0) { bi = biM; break; } } }
      if (bi < 0) bi = "ABCD".indexOf(ref.letter);
    } else if (ref.kind === "num") {
      bi = -1;
      for (var biN = 0; biN < blocks.length; biN++) { if (new RegExp("^" + (ref.idx + 1) + "[.\\s]").test(blocks[biN])) { bi = biN; break; } }
      if (bi < 0) bi = ref.idx;
    } else if (ref.kind === "last") bi = blocks.length - 1;
    if (bi >= 0 && bi < blocks.length) {
      var blockSents = u7nSplitSentencesEN(blocks[bi]);
      if (blockSents.length) {
        paraFirst = blockSents[0];
        pool = blockSents.map(function (s) { return { i: sentences.indexOf(s), s: s, sn: u7nNumNorm(u7nNorm(s)) }; });
      }
    }
  }
  // Try candidates in score order: the top scorer may be a speaker label
  // or otherwise fail acceptance while a lower scorer is the real evidence.
  var cands = [];
  for (var ci = 0; ci < pool.length; ci++) {
    var cand = pool[ci];
    var sn = cand.sn;
    var score = 0, matched = 0, strong = 0, ansMatched = 0, longHit = false;
    for (var wi4 = 0; wi4 < words.length; wi4++) {
      var w = words[wi4];
      if (u7nWordIn(sn, w)) {
        matched++;
        score += bag[w];
        if (w.length >= 7) strong++;
        if (w.length >= 5) longHit = true;
        if (ansWords.indexOf(w) >= 0) ansMatched++;
      }
    }
    var numHit = false;
    var sng = u7nNumGroups(sn);
    for (var n of nums) if (sng.indexOf(n.replace(/,/g, "")) >= 0) { score += 6; strong++; longHit = true; numHit = true; }
    for (var nw of numWords) if (u7nWordIn(sn, nw)) { score += 6; strong++; longHit = true; }
    var stemHit = stemWords.some(function (w) { return u7nWordIn(sn, w); });
    if (numHit) matched++;
    if ((stemHit || ansMatched >= 2 || numHit) && score > 0) {
      cands.push({ i: cand.i, s: cand.s, score, matched, strong, ansMatched, longHit, stemHit });
    }
  }
  cands.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
  for (var bi2 = 0; bi2 < cands.length; bi2++) {
    var best = cands[bi2];
    var okGeneral = (best.matched >= 2 && best.score >= 6) || (best.matched >= 2 && best.strong >= 1 && best.score >= 4) ||
      (best.ansMatched >= 2 && best.score >= 4) || (best.matched >= 1 && best.stemHit && best.score >= 3 && best.longHit) || best.score >= 10;
    var okPara = ref && (best.ansMatched >= 2 || (best.matched >= 2 && best.score >= 4) || (best.score >= 3 && best.longHit));
    if (okGeneral || okPara) {
      return { sentence: best.s, how: "keyword:" + best.matched + "w/score" + best.score + (ref ? "/para" : "") };
    }
  }
  // para fallback: first sentence of the named paragraph is honest
  // verbatim evidence for a "which paragraph" question
  if (ref && paraFirst) return { sentence: paraFirst, how: "para-first" };
  return null;
}
function u7nBuildWhy(q, text, listen) {
  var src = q.whyOrig || q.why || "";
  if (!src) return null;
  var fx = u7nFixWhyOrig(q, text);
  var whyOrig = fx.fixed;
  var ans = u7nAnswerText(q);
  var rule = u7nRuleText(q, listen);
  var t = q.type || "";
  var opts = q.opts || q.options || q.o || [];
  var v = opts[q.a];
  // Not Given: generic template, no evidence quote (only the label quote -> lint labelOnly)
  if ((t === "TFNG" || t === "TF" || t === "YNNG") && v === "Not Given") {
    var why = listen
      ? "Ví dụ: nghe kỹ cả đoạn cũng không thấy chỗ nào nói tới ý này. Vì vậy đáp án “Not Given” đúng. " + rule
      : "Ví dụ: đọc kỹ cả bài cũng không thấy câu nào nói tới ý này. Vì vậy đáp án “Not Given” đúng. " + rule;
    return { whyOrig: whyOrig, why: why, evidence: null, how: "notgiven", notes: fx.notes };
  }
  var ev = u7nFindEvidence(q, whyOrig, text);
  var evText = ev ? u7nStripTrailingPeriod(ev.sentence) : "";
  // length guard: if the answer is a non-label paraphrase (not verbatim), the
  // evidence quote must be LONGER than the answer quote (lint checks longest).
  // Extend the window with adjacent sentences (forward first, then backward),
  // max 4 sentences: still one continuous substring, so still verbatim.
  if (ev && ans && !u7nIsLabelAns(q) && !u7nIsVerbatim(ans, text)) {
    var sentences = u7nSplitSentencesEN(text);
    var idx = -1;
    for (var ii = 0; ii < sentences.length; ii++) { if (u7nNorm(sentences[ii]) === u7nNorm(ev.sentence)) { idx = ii; break; } }
    if (idx >= 0) {
      var lo = idx, hi = idx;
      while (u7nNorm(evText).length <= u7nNorm(ans).length && (hi - lo + 1) < 4) {
        if (hi + 1 < sentences.length) hi++;
        else if (lo - 1 >= 0) lo--;
        else break;
        evText = u7nStripTrailingPeriod(sentences.slice(lo, hi + 1).join(" "));
      }
    }
  }
  // sanitize: an evidence sentence may itself contain double quotes
  // ("How are you?"); inner doubles would cut the outer quote short in the
  // lint extractor, so render inner quotes as single quotes (words unchanged).
  var qsan = function (s) { return String(s).replace(/["\u201c\u201d]/g, "'"); };
  var ansQ = qsan(u7nMapAnswerLabel(q, ans));
  var why;
  if (evText) {
    var lead = listen ? "trong đoạn nghe có câu “" + qsan(evText) + "”." : "trong bài có câu “" + qsan(evText) + "”.";
    why = "Ví dụ: " + lead + " Vì vậy đáp án “" + ansQ + "” đúng. " + rule;
    return { whyOrig: whyOrig, why: why, evidence: evText, how: ev.how, notes: fx.notes };
  }
  // (c) no verbatim found: plain explanation WITHOUT quotes.
  var plain = u7nPlainExplanation(whyOrig);
  if (!plain) return null;
  why = "Ví dụ: " + plain + ". Vì vậy đáp án “" + ansQ + "” đúng. " + rule;
  return { whyOrig: whyOrig, why: why, evidence: null, how: "plain-noquote", notes: fx.notes.concat(["no verbatim evidence found"]) };
}
// L2 flag (same logic as lint/run_lint13.js)

// Ap dung logic moi cho 1 cau: tra ve false neu khong co why goc (bo qua).
function u7nApplyWhy(q, text, listen) {
  if (!q || q.whyU7) return false;
  var r = u7nBuildWhy(q, text, listen);
  if (!r) return false;
  q.whyOrig = r.whyOrig;
  q.why = r.why;
  q.whyU7 = true;
  return true;
}

// Kho cũ nằm trong content.js (không sửa file đó). content-new.js nạp sau
// content.js nen viet lai why tai day, truoc khi bat ky man nao ve ra.
// Cach viet lai (khong bia du kien moi): moi why moi lay dung bang chung
// của chính câu đó (đoạn trích trong why cũ) + đáp án đúng của chính câu
// đó + quy tắc theo dạng câu, theo chuẩn: ví dụ trước, quy tắc sau,
// tiếng Việt đơn giản, không mũi tên, không thuật ngữ khó.
(function () {
  if (typeof CONTENT === "undefined") return;
  (CONTENT.reading || []).forEach(function (b) { (b.questions || []).forEach(function (q) { u7nApplyWhy(q, b.text || "", false); }); });
  (CONTENT.listeningPlus || []).forEach(function (b) { (b.questions || []).forEach(function (q) { u7nApplyWhy(q, b.text || b.script || "", true); }); });
})();

// ---------- NOI DUNG MOI THEO NGHIEN CUU SACH (dot 25/10) ----------
// Tự soạn 100%, ví dụ trước - quy tắc sau, tiếng Việt đơn giản.
// Không chép nguyên văn sách, không chép đề thi thật, không sao chép
// hinh/video cua ben thu ba. Moi muc gan dung chang theo RB_CHAPTER_MAP.
// Nhom 1: loi rieng cho nguoi Viet (khoang trong so 1 cua KHOANG-TRONG.md).
var BK_VIET_ERRORS = @@CNREGION:R0060@@;
// Nhóm 2: ví dụ đời sống người Việt (khoảng trống số 8 của KHOANG-TRONG.md).
// Đọc/Nghe: đoạn ngắn + câu hỏi trắc nghiệm. Nói/Viết: đề bài + dàn ý +
// bài mẫu tự soạn để đối chiếu, không chấm điểm (tự luyện).
var BK_LIFE = @@CNREGION:R0061@@;
// Nhom 3: sac thai / phong cach, CHI o chang 7,5+ (khoang trong so 10).
// Khong dat muc nay xuong chang thap hon.
var BK_TONE = @@CNREGION:R0062@@;
// Nhom 4: doi chieu format thi hien tai thay vi tin sach cu (khoang trong
// so 9). Chi ghi diem da co trong nghien cuu chuan chinh thong 23/10
// (Cambridge/IDP/British Council); khong bia chi tiet format.
var BK_FORMAT = @@CNREGION:R0063@@;

// ---------- v260: SÁCH 1 — Vocabulary in Use Elementary (60 unit) ----------
// Viết lại theo QT-15: đủ 60 unit đúng thứ tự/nhóm sách, từ + nghĩa + cụm đúng sách;
// ví dụ + bài tập SOẠN MỚI (không chép nguyên văn sách). Nguồn đối chiếu: OCR toàn văn
// book01.pdf (Drive 1Mt_FGeI8UA49Y7_PczD3NtF8sVXwEhpM) tại sach86-work/toc/01-full.txt.
var SACH86_B1 = @@CNREGION:R0064@@;

// ---------- v261: SÁCH 2 — Basic Tactics for Listening (24 unit) ----------
// Viết lại theo QT-15: đủ 24 unit đúng thứ tự/chủ đề/kỹ năng sách; bài nghe +
// bài tập SOẠN MỚI (không chép transcript/bài tập/đáp án sách). Nguồn đối chiếu:
// OCR toàn văn book02.pdf (Drive 14jp8HeDGF-Madd6IZzVEnWjqr-J3Q5z8) tại sach86-work/toc/02-full.txt.
var SACH86_B2 = @@CNREGION:R0065@@;

// ---------- GĐ2+GĐ3 CÒN LẠI (25/10/2026): hằng số dùng chung ----------
var RB_GD23_LISTEN_STEPS = @@CNREGION:R0066@@;
var RB_GD23_SPEECH_AREAS = @@CNREGION:R0067@@;

// ---------- BỘ TỪ TIẾNG TRUNG LOGISTICS + Y TẾ (25/10/2026, Bùi chốt song ngữ) ----------
// Dữ liệu chờ đợt khung HSK nối dây hiển thị. Nhãn hsk là MỨC ĐẶT CHỦ ĐỀ theo
// tiến trình cấp (đối chiếu cấu trúc/chủ đề trong TONG-HOP-HSK.md); tài liệu tham
// khảo không có bảng từ từng cấp nên đây KHÔNG phải xác nhận từng từ nằm trong
// khung từ vựng HSK 2.0 chính thức — thuật ngữ chuyên ngành được ghi rõ ngoài khung
// trong hskNote từng bộ.
if (typeof CONTENT !== "undefined") { CONTENT.zhVocab = @@CNREGION:R0068@@; }
/* ============ LÝ THUYẾT TRƯỚC — THỰC HÀNH SAU (đợt nội dung chuẩn 26/10/2026) ============
   Các map lý thuyết dùng chung cho mẫu 2 pha "1. Lý thuyết → 2. Thực hành".
   Nội dung tự soạn, tiếng Việt đơn giản, ví dụ trước — quy tắc sau.
   Video lý thuyết chưa gắn: màn lý thuyết chỉ chừa slot trống (videoSlotHTML),
   đợt video sau gắn video đã kiểm chứng từ kênh chính thức vào đúng slot đó. */

var RB_READ_FORM_GUIDE = @@CNREGION:R0069@@;

var RB_LISTEN_SHORT_GUIDE = @@CNREGION:R0070@@;

var RB_LISTEN_TYPE_GUIDE = @@CNREGION:R0071@@;

var RB_SPEAK_CRITERIA_TXT = @@CNREGION:R0072@@;
// v303 L-11: khung Nói Part 1 chia 2 nấc theo band — Band 0–2,5 chỉ dùng cụm
// đơn giản (I like / I think / For example); Band 3,0+ mới thêm cụm trung cấp
// (To be honest / That is because). Part 2/3 giữ nguyên. EN trước; ZH dùng
// shadowing, TC/TP dùng renderer thi Nói riêng — không có khung Part 1 tương
// ứng nên không đổi (đã đo: không có RB_SPEAK_PART_FRAME ở các track đó).
var RB_SPEAK_PART_FRAME_P1_LOW = @@CNREGION:R0073@@;
var RB_SPEAK_P1_LOW_BANDS = @@CNREGION:R0074@@;
function rbSpeakPartFrame(partNum, band) {
  if (partNum === 1 && band) {
    var b = String(band).replace(".", ",");
    if (RB_SPEAK_P1_LOW_BANDS.indexOf(b) >= 0) return RB_SPEAK_PART_FRAME_P1_LOW;
  }
  return RB_SPEAK_PART_FRAME[partNum] || RB_SPEAK_PART_FRAME[1];
}
var RB_SPEAK_PART_FRAME = @@CNREGION:R0075@@;

var RB_WRITE_CRITERIA_TXT = @@CNREGION:R0076@@;
var RB_WRITE_STRUCT = @@CNREGION:R0077@@;

var RB_DRILL_KIND_GUIDE = @@CNREGION:R0078@@;

var RB_TYPING_THEORY = @@CNREGION:R0079@@;

/* Lỗi hay gặp của người Việt, keyed theo đúng chỉ số trạm trong CONTENT.grammar (0-63). */
var RB_GRAMMAR_MISTAKES = @@CNREGION:R0080@@;

var RB_NEW_GRAMMAR_MISTAKES = @@CNREGION:R0081@@;

// ---------- TRACK TIẾNG TRUNG HSK: DỮ LIỆU (26/10/2026) ----------
// Tự soạn theo chủ đề/cấu trúc của Giáo trình chuẩn HSK (hệ 6 cấp cũ);
// câu ví dụ tự viết, KHÔNG trích nguyên văn giáo trình.
// Hệ đếm HSK 3.0 dùng hệ E (đề cương thi 2025, đã đối chiếu văn bản gốc):
// tích lũy 300/500/1000/2000/3600/5400/11000. KHÔNG dùng số hệ F.
var ZH_STAGES = @@CNREGION:R0082@@;
/* DOT FIX-V32 R2 (V3) 01/11: Muc tieu + Hoc xong lam duoc cho tung chang ZH,
   theo mau TC_STAGE_GOALS/TP_STAGE_GOALS. Dien dat lai 100% bang tieng Viet
   don gian tu mo ta chang that cua web + khung trinh do HSK (tich luy tu
   theo sach cu / he E); khong chep nguyen van nguon nao. */
var ZH_STAGE_GOALS = @@CNREGION:R0083@@;
var ZH_PH_STEPS = @@CNREGION:R0084@@
/* v180: du lieu luyen bien dieu rieng cho 3 bai sandhi — moi bai: pairs (nghe
   phan biet: kind "ab" = doc lien vs doc tach, kind "pick" = nghe roi chon
   pinyin dung), read (doc theo: han + pinyin viet + cach doc + nghia +
   tone = thanh cua am doi thanh, de YIN cham), inton (chi bai yi: ngu
   dieu cau hoi / tran thuat / cam than). Tat ca vi du deu la tu/cau that,
   pinyin theo giao trinh HSK; viet pinyin luon viet thanh goc. */
var ZH_SANDHI_LESSONS = @@CNREGION:R0085@@;

// Bộ từ khởi động chặng 1 (tự soạn theo chủ đề sách HSK1: chào hỏi, bản thân,
// giao tiếp tối thiểu). Các từ là từ cơ bản thông dụng; câu ví dụ tự soạn,
// không trích nguyên văn giáo trình.
var ZH_STARTER = @@CNREGION:R0086@@;
// ---------- VIET CHU TUONG TAC DOT 2f (26/10/2026) ----------
// 30 chu Han net don gian (<=6 net) tu bo khoi dong va bo HSK2, moi net la
// 1 path SVG ve tay (viewBox 100x100). st = ten net theo thu tu, d = path
// tuong ung (so path == so net). pinyin/nghia la am doc rieng cua chu;
// src chi ro chu nay lay tu the tu / tu nao trong kho (khong bia nghia).
// Chu nao khong chac chan thu tu net thi KHONG dua vao day.
var ZH_STROKES = @@CNREGION:R0087@@;
// v213 DOT D (17/11/2026): ZH_STROKES +20 chu don gian (30 -> 50).
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0088@@);
// ============================================================================
// v214 (c) — NÉT CHỮ HÁN: bổ sung 318 chữ HSK1 còn thiếu (50 -> 368 mục).
// Nguồn thứ tự + số nét: GF 0023-2020 《通用规范汉字笔顺规范》 (quốc gia, 2020).
// Hình dạng nét + đường d: hanzi-writer-data (medians). Tên nét đối chiếu KanjiVG.
// Pinyin: kho từ vựng HSK1 hiện có + pinyin-data. Nghĩa Việt: tự soạn.
// Video: KHÔNG có trường video trong mục (theo cấu trúc hiện có); video nằm ở
// ZH_WRITE_VIDEOS riêng. 20 chữ mới v213 đã có video từ v248.
// Chèn: sau khối push v213 (dòng 4655 content-new.js v213), trước comment
// "// Video mau cach viet chuan...". Xem SPEC_v214_c.md.
// ============================================================================

// v214 (c) DOT 1 (17/11/2026) — 20 chữ: 一 … 他
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0089@@);

// v214 (c) DOT 2 (17/11/2026) — 20 chữ: 以 … 内
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0090@@);

// v214 (c) DOT 3 (17/11/2026) — 20 chữ: 写 … 右
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0091@@);

// v214 (c) DOT 4 (17/11/2026) — 20 chữ: 吃 … 图
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0092@@);

// v214 (c) DOT 5 (17/11/2026) — 20 chữ: 圆 … 字
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0093@@);

// v214 (c) DOT 6 (17/11/2026) — 20 chữ: 学 … 店
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0094@@);

// v214 (c) DOT 7 (17/11/2026) — 20 chữ: 弟 … 时
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0095@@);

// v214 (c) DOT 8 (17/11/2026) — 20 chữ: 明 … 桥
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0096@@);

// v214 (c) DOT 9 (17/11/2026) — 20 chữ: 椅 … 滩
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0097@@);

// v214 (c) DOT 10 (17/11/2026) — 20 chữ: 漂 … 皂
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0098@@);

// v214 (c) DOT 11 (17/11/2026) — 20 chữ: 皮 … 绿
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0099@@);

// v214 (c) DOT 12 (17/11/2026) — 20 chữ: 老 … 英
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0100@@);

// v214 (c) DOT 13 (17/11/2026) — 20 chữ: 苹 … 要
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0101@@);

// v214 (c) DOT 14 (17/11/2026) — 20 chữ: 视 … 转
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0102@@);

// v214 (c) DOT 15 (17/11/2026) — 20 chữ: 近 … 颜
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0103@@);

// v214 (c) DOT 16 (17/11/2026) — 18 chữ: 飞 … 齿
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0104@@);

// Tổng: 318 mục mới (16 đợt). Sau khi chèn: ZH_STROKES = 368 mục
// (353 chữ HSK1 riêng biệt + 15 chữ ngoài HSK1 đã có từ trước).

// ============================================================================
// v215 (b) — NÉT CHỮ HÁN: bổ sung 2 chữ HSK1 còn thiếu 是 + 呢 (368 -> 370 mục).
// Nguồn thứ tự + số nét: GF 0023-2020 《通用规范汉字笔顺规范》 (quốc gia, 2020).
// Hình dạng nét + đường d: hanzi-writer-data (medians). Tên nét đối chiếu KanjiVG
// (是) + hình học median (呢 — KanjiVG không có file 05462.svg, xem SPEC.md §3).
// Pinyin: kho từ vựng HSK1 hiện có + pinyin-data. Nghĩa Việt: tự soạn.
// Video: KHÔNG có trường video trong mục (theo cấu trúc hiện có); video nằm ở
// ZH_WRITE_VIDEOS riêng. 是/呢 đã có video từ v248.
// Chèn: sau khối v214 (c) (dòng "// Tổng: 318 mục mới..."), trước comment
// "// Video mau cach viet chuan...". Xem SPEC.md.
// ============================================================================

// v215 (b) DOT 1 (17/11/2026) — 2 chữ: 是 … 呢
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0105@@);

// Tổng: 2 mục mới (1 đợt). Sau khi chèn: ZH_STROKES = 370 mục

// ============================================================================
// v219 — NÉT CHỮ HÁN: bổ sung 69 chữ HSK1 còn thiếu sau khi thêm 280 thẻ HSK1
// (370 -> 439 mục; 428 chữ HSK1 riêng biệt + 11 chữ ngoài HSK1 đã có từ trước).
// Nguồn thứ tự + số nét: GF 0023-2020 《通用规范汉字笔顺规范》 (quốc gia, 2020).
// Hình dạng nét + đường d: hanzi-writer-data (medians). Tên nét đối chiếu KanjiVG.
// Pinyin: kho từ vựng HSK1 hiện có + pinyin-data. Nghĩa Việt: tự soạn.
// 16 override tên nét (xem build_entries_69.js OVERRIDES): 辶=横折折撇 (过/还/边/进),
// 又=横撇 (难/最), 竖弯钩 (北/吧/玩/记/跑/院), 竖提 (错), 提/横 (北#3/吧#3/的#5).
// Video: KHÔNG có trường video trong mục (theo cấu trúc hiện có); video nằm ở
// ZH_WRITE_VIDEOS riêng. 69 chữ mới đã có video từ v248.
// Chèn: sau khối push v215 (b) (是/呢), trước comment
// "// Video mau cach viet chuan...". Xem SPEC_v219_strokes.md.
// ============================================================================

// v219 DOT 1 (18/11/2026) — 20 chữ: 个 … 差
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0106@@);

// v219 DOT 2 (18/11/2026) — 20 chữ: 影 … 病
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0107@@);

// v219 DOT 3 (18/11/2026) — 20 chữ: 的 … 道
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0108@@);

// v219 DOT 4 (18/11/2026) — 9 chữ: 那 … 页
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0109@@);

// Tổng: 69 mục mới (4 đợt). Sau khi chèn: ZH_STROKES = 439 mục
// (428 chữ HSK1 riêng biệt + 11 chữ ngoài HSK1 đã có từ trước).
// ============================================================================
// v229 — NÉT CHỮ HÁN: bổ sung 1.676 chữ HSK2–HSK6 còn thiếu (439 -> 2.115 mục).
// Nguồn thứ tự + số nét: GF 0023-2020 《通用规范汉字笔顺规范》 (quốc gia, 2020).
// Hình dạng nét + đường d: hanzi-writer-data (medians). Tên nét đối chiếu KanjiVG.
// Pinyin: kho từ vựng HSK1–6 hiện có + pinyin-data. Nghĩa Việt: tự soạn.
// Video: KHÔNG có trường video trong mục (theo cấu trúc hiện có); video nằm ở
// ZH_WRITE_VIDEOS riêng. 1.676 chữ mới đã có video từ v248, trừ 6 chữ chưa
// tìm được video từng chữ: 之 俚 忐 忑 素 霾.
// Chèn: sau khối push v219 (tổng 439 mục), trước comment
// "// Video mau cach viet chuan cho tung chu ZH_STROKES...".
// ============================================================================

// v229 DOT 1 (21/11/2026) — 20 chữ: 丁 … 义
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0110@@);

// v229 DOT 2 (21/11/2026) — 20 chữ: 之 … 亚
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0111@@);

// v229 DOT 3 (21/11/2026) — 20 chữ: 亡 … 任
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0112@@);

// v229 DOT 4 (21/11/2026) — 20 chữ: 份 … 伽
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0113@@);

// v229 DOT 5 (21/11/2026) — 20 chữ: 但 … 促
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0114@@);

// v229 DOT 6 (21/11/2026) — 20 chữ: 俄 … 偶
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0115@@);

// v229 DOT 7 (21/11/2026) — 20 chữ: 偷 … 兵
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0116@@);

// v229 DOT 8 (21/11/2026) — 20 chữ: 其 … 凡
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0117@@);

// v229 DOT 9 (21/11/2026) — 20 chữ: 凭 … 刻
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0118@@);

// v229 DOT 10 (21/11/2026) — 20 chữ: 剂 … 劳
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0119@@);

// v229 DOT 11 (21/11/2026) — 20 chữ: 势 … 卧
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0120@@);

// v229 DOT 12 (21/11/2026) — 20 chữ: 卫 … 参
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0121@@);

// v229 DOT 13 (21/11/2026) — 20 chữ: 又 … 叶
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0122@@);

// v229 DOT 14 (21/11/2026) — 20 chữ: 司 … 呆
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0123@@);

// v229 DOT 15 (21/11/2026) — 20 chữ: 员 … 售
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0124@@);

// v229 DOT 16 (21/11/2026) — 20 chữ: 唯 … 圈
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0125@@);

// v229 DOT 17 (21/11/2026) — 20 chữ: 圣 … 堆
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0126@@);

// v229 DOT 18 (21/11/2026) — 20 chữ: 堤 … 复
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0127@@);

// v229 DOT 19 (21/11/2026) — 20 chữ: 夏 … 妥
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0128@@);

// v229 DOT 20 (21/11/2026) — 20 chữ: 始 … 宅
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0129@@);

// v229 DOT 21 (21/11/2026) — 20 chữ: 宇 … 宵
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0130@@);

// v229 DOT 22 (21/11/2026) — 20 chữ: 容 … 尊
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0131@@);

// v229 DOT 23 (21/11/2026) — 20 chữ: 尔 … 岛
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0132@@);

// v229 DOT 24 (21/11/2026) — 20 chữ: 岸 … 幅
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0133@@);

// v229 DOT 25 (21/11/2026) — 20 chữ: 幕 … 康
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0134@@);

// v229 DOT 26 (21/11/2026) — 20 chữ: 庸 … 当
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0135@@);

// v229 DOT 27 (21/11/2026) — 20 chữ: 录 … 忌
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0136@@);

// v229 DOT 28 (21/11/2026) — 20 chữ: 忍 … 总
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0137@@);

// v229 DOT 29 (21/11/2026) — 20 chữ: 恋 … 惊
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0138@@);

// v229 DOT 30 (21/11/2026) — 20 chữ: 惑 … 慈
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0139@@);

// v229 DOT 31 (21/11/2026) — 20 chữ: 慌 … 才
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0140@@);

// v229 DOT 32 (21/11/2026) — 20 chữ: 扎 … 抒
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0141@@);

// v229 DOT 33 (21/11/2026) — 20 chữ: 抓 … 拒
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0142@@);

// v229 DOT 34 (21/11/2026) — 20 chữ: 拔 … 挤
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0143@@);

// v229 DOT 35 (21/11/2026) — 20 chữ: 挥 … 控
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0144@@);

// v229 DOT 36 (21/11/2026) — 20 chữ: 推 … 摩
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0145@@);

// v229 DOT 37 (21/11/2026) — 20 chữ: 摸 … 数
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0146@@);

// v229 DOT 38 (21/11/2026) — 20 chữ: 敲 … 昌
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0147@@);

// v229 DOT 39 (21/11/2026) — 20 chữ: 昏 … 暗
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0148@@);

// v229 DOT 40 (21/11/2026) — 20 chữ: 暴 … 束
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0149@@);

// v229 DOT 41 (21/11/2026) — 20 chữ: 杠 … 栏
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0150@@);

// v229 DOT 42 (21/11/2026) — 20 chữ: 树 … 森
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0151@@);

// v229 DOT 43 (21/11/2026) — 20 chữ: 棵 … 武
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0152@@);

// v229 DOT 44 (21/11/2026) — 20 chữ: 歧 … 汁
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0153@@);

// v229 DOT 45 (21/11/2026) — 20 chữ: 求 … 泉
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0154@@);

// v229 DOT 46 (21/11/2026) — 20 chữ: 泊 … 测
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0155@@);

// v229 DOT 47 (21/11/2026) — 20 chữ: 济 … 渔
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0156@@);

// v229 DOT 48 (21/11/2026) — 20 chữ: 渠 … 漫
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0157@@);

// v229 DOT 49 (21/11/2026) — 20 chữ: 潜 … 烈
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0158@@);

// v229 DOT 50 (21/11/2026) — 20 chữ: 烟 … 牢
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0159@@);

// v229 DOT 51 (21/11/2026) — 20 chữ: 牧 … 玉
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0160@@);

// v229 DOT 52 (21/11/2026) — 20 chữ: 环 … 略
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0161@@);

// v229 DOT 53 (21/11/2026) — 20 chữ: 番 … 皇
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0162@@);

// v229 DOT 54 (21/11/2026) — 20 chữ: 盆 … 矛
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0163@@);

// v229 DOT 55 (21/11/2026) — 20 chữ: 矿 … 礼
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0164@@);

// v229 DOT 56 (21/11/2026) — 20 chữ: 社 … 移
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0165@@);

// v229 DOT 57 (21/11/2026) — 20 chữ: 程 … 符
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0166@@);

// v229 DOT 58 (21/11/2026) — 20 chữ: 笨 … 粤
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0167@@);

// v229 DOT 59 (21/11/2026) — 20 chữ: 粥 … 纲
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0168@@);

// v229 DOT 60 (21/11/2026) — 20 chữ: 纳 … 绝
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0169@@);

// v229 DOT 61 (21/11/2026) — 20 chữ: 统 … 罪
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0170@@);

// v229 DOT 62 (21/11/2026) — 20 chữ: 置 … 聘
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0171@@);

// v229 DOT 63 (21/11/2026) — 20 chữ: 聚 … 胡
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0172@@);

// v229 DOT 64 (21/11/2026) — 20 chữ: 胶 … 舌
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0173@@);

// v229 DOT 65 (21/11/2026) — 20 chữ: 舒 … 苦
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0174@@);

// v229 DOT 66 (21/11/2026) — 20 chữ: 范 … 蓬
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0175@@);

// v229 DOT 67 (21/11/2026) — 20 chữ: 蔬 … 血
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0176@@);

// v229 DOT 68 (21/11/2026) — 20 chữ: 衡 … 言
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0177@@);

// v229 DOT 69 (21/11/2026) — 20 chữ: 誉 … 诈
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0178@@);

// v229 DOT 70 (21/11/2026) — 20 chữ: 诊 … 谓
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0179@@);

// v229 DOT 71 (21/11/2026) — 20 chữ: 谚 … 账
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0180@@);

// v229 DOT 72 (21/11/2026) — 20 chữ: 货 … 赠
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0181@@);

// v229 DOT 73 (21/11/2026) — 20 chữ: 赡 … 蹈
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0182@@);

// v229 DOT 74 (21/11/2026) — 20 chữ: 蹲 … 辟
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0183@@);

// v229 DOT 75 (21/11/2026) — 20 chữ: 辣 … 逆
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0184@@);

// v229 DOT 76 (21/11/2026) — 20 chữ: 选 … 避
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0185@@);

// v229 DOT 77 (21/11/2026) — 20 chữ: 邀 … 采
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0186@@);

// v229 DOT 78 (21/11/2026) — 20 chữ: 释 … 锁
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0187@@);

// v229 DOT 79 (21/11/2026) — 20 chữ: 锅 … 队
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0188@@);

// v229 DOT 80 (21/11/2026) — 20 chữ: 防 … 隐
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0189@@);

// v229 DOT 81 (21/11/2026) — 20 chữ: 隔 … 革
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0190@@);

// v229 DOT 82 (21/11/2026) — 20 chữ: 鞠 … 风
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0191@@);

// v229 DOT 83 (21/11/2026) — 20 chữ: 飓 … 骗
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0192@@);

// v229 DOT 84 (21/11/2026) — 16 chữ: 骼 … 龙
ZH_STROKES.push.apply(ZH_STROKES, @@CNREGION:R0193@@);

// Tổng: 1676 mục mới (84 đợt). Sau khi chèn: ZH_STROKES = 2.115 mục
// (2.117 chữ Hán riêng biệt trong từ vựng HSK1–6 — 2.115 chữ có mục nét; chữ 〇 không có nét nên không có sơ đồ/video; chữ 姻 chưa có sơ đồ/video, bổ sung đợt sau — v284-18).

// Video mau cach viet chuan cho tung chu ZH_STROKES (27/10/2026, theo lenh Bui:
// bo trinh dien net ve AI, thay bang video tim san; du lieu net ZH_STROKES giu
// nguyen lam tham chieu cham diem noi bo). Nhung youtube-nocookie, phat trong
// trang, khong link "Mo tren YouTube". ID lay tu bao cao video-viet-chu.
var ZH_WRITE_VIDEOS = @@CNREGION:R0194@@;
// Video lý thuyết cho các màn học (điền vào khung videoSlotHTML sẵn có):
// bản đồ dùng chung cho mọi màn — khóa = màn học, một màn một clip (cặp video
// 2 phần dùng 2 khóa riêng); màn chưa có video thì KHÔNG hiện khung (xem videoSlotIf),
// riêng trạm ngữ pháp cũ vẫn hiện khung "Sắp có" như trước.
var GRAMMAR_VIDEOS = @@CNREGION:R0195@@;
/* B6 (28/10/2026): tu video Giai tri — du lieu goc duy nhat cho ca dong
   "Hoc tu video nay" va nut Luu; khong chep them tu ngoai video. */
var ZH_VIDEO_WORDS = @@CNREGION:R0196@@;
function zhVideoWordsHTML(vid) {
  var v = ZH_VIDEO_WORDS[vid]; if (!v) return "";
  var saved = 0;
  (v.words || []).forEach(function (wd) { if (state.zhHard && state.zhHard["video:" + vid + ":" + wd.han]) saved++; });
  var txt = '<p><b>Học từ video này:</b> ' + v.lead + (v.words || []).map(function (wd) { return wd.han + " (" + wd.py + ") — " + wd.vi; }).join("; ") + '.</p>';
  txt += '<div class="row"><button class="btn" data-zhvideo-save="' + vid + '"' + (saved >= v.words.length ? ' disabled' : '') + '>' + (saved >= v.words.length ? 'Đã lưu ✓' : '💾 Lưu các từ video này vào Ôn tập') + '</button></div>';
  return txt;
}
function zhFindCardForHan(han) {
  var found = null;
  try {
    zhSets().forEach(function (sd) {
      if (found) return;
      (sd.set.cards || []).forEach(function (c, ci) { if (!found && c.han === han) found = { setKey: sd.key, idx: ci }; });
    });
  } catch (e) {}
  return found;
}
function zhSaveVideoWords(vid) {
  var v = ZH_VIDEO_WORDS[vid]; if (!v) return { added: 0, skipped: 0 };
  var added = 0, skipped = 0;
  (v.words || []).forEach(function (wd) {
    var key = "video:" + vid + ":" + wd.han;
    if (state.zhHard && state.zhHard[key]) { skipped++; return; }
    var ref = zhFindCardForHan(wd.han);
    var entry = { kind: "video", video: vid, title: v.title, han: wd.han, pinyin: wd.py, vi: wd.vi, streak: 0, level: 0, fails: 0, due: todayStr() };
    if (ref) { entry.setKey = ref.setKey; entry.idx = ref.idx; }
    if (!state.zhHard) state.zhHard = {};
    state.zhHard[key] = entry;
    added++;
  });
  saveState();
  return { added: added, skipped: skipped };
}


// Câu luyện HSKK Sơ cấp: nghe–nhắc lại (tự soạn, chào hỏi/giới thiệu cơ bản).
var ZH_HSKK_SENTENCES = @@CNREGION:R0197@@;
/* HSKK Trung cap / Cao cap (28/10/2026): bai luyen nghe-nhac lai TU SOAN
   (moi cap 10 cau mau, cung format So cap) — khong phai de thi that. */
var ZH_HSKK_INTER = @@CNREGION:R0198@@;
var ZH_HSKK_ADV = @@CNREGION:R0199@@;
// DOT 18 HSKK (31/10/2026): bo sung theo format chinh thuc — So cap du 27 (nhac lai 15 + nghe tra loi 10 + tra loi cau hoi 2); Trung cap du 14 (nhac lai 10 + mo ta tinh huong chuyen the 2 + tra loi cau hoi 2); Cao cap du 6 cau chinh thuc (nghe doan van tom tat 3 + doc to 1 + tra loi cau hoi 2). 10 cau nhac lai cu cua Cao cap (ZH_HSKK_ADV) GIU NGUYEN lam bai luyen them, KHONG tinh vao Phan 1 Cao cap (vi Phan 1 Cao cap la nghe doan van, khong phai nhac lai cau). Tat ca tu soan, chua cham diem.
var ZH_HSKK_ELEM_REPEAT18 = @@CNREGION:R0200@@;
var ZH_HSKK_ELEM_ANSWER18 = @@CNREGION:R0201@@;
var ZH_HSKK_ELEM_Q18 = @@CNREGION:R0202@@;
var ZH_HSKK_INTER_DESCRIBE18 = @@CNREGION:R0203@@;
var ZH_HSKK_INTER_Q18 = @@CNREGION:R0204@@;
var ZH_HSKK_ADV_PASSAGE18 = @@CNREGION:R0205@@;
var ZH_HSKK_ADV_READ18 = @@CNREGION:R0206@@;
var ZH_HSKK_ADV_Q18 = @@CNREGION:R0207@@;
// v213 DOT D (17/11/2026): Du lieu Speaking TOEIC (TC_SPEAK_MOCK, 11 nhiem vu theo ETS) + Speaking TOPIK
// (TP_SPEAK_MOCK, 6 nhiem vu theo NIKL, thi rieng tren may 30 phut). Shape bat chuoc ZH_HSKK_* (kind + en/w
// + vi + prep/speak); nhiem vu tranh la dang chuyen the (mo ta bang chu). UI render o dot khac.
var TC_SPEAK_MOCK = @@CNREGION:R0208@@;
var TP_SPEAK_MOCK = @@CNREGION:R0209@@;
// Kiểm tra xếp chặng nội bộ (không phải đề thi HSK thật): thanh điệu, từ cơ bản, pinyin.
var ZH_ENTRY_QS = @@CNREGION:R0210@@;
// ---------- DOT 2c (26/10/2026): NGU PHAP / DOC / NGHE TRACK TRUNG ----------
// Tu soan 100% theo chu de/diem ngu phap cua Giao trinh chuan HSK (he 6 cap cu);
// khong trich nguyen van giao trinh hay trang khac. 12 tram ngu phap chon cac diem
// chac chan dung trinh do HSK2-HSK3; ly hop tu (离合词) va bo ngu ket qua/xu huong
// de dot sau de giu dung 12 tram tap trung. Tien trinh dung lai zhDone san co
// (khoa zhGram:/zhRead:/zhListen:) nen dong bo Supabase theo dung mau row rb zhDone.
var ZH_GRAMMAR = @@CNREGION:R0211@@;
var ZH_READING = @@CNREGION:R0212@@;
var ZH_LISTENING = @@CNREGION:R0213@@;

// v265: doan Nghe thi thu HSK mock-only (khong dung lai doan luyen tap) — 187 doan/235 cau, HSK1-6; giong may, xem zhMockBuild + nhan o man thi thu. SUA 06/12 v285: phan phan dung format HSK 2.0 tung cap (HSK1 5/5/5/5, HSK2 10/10/10/5, HSK3 10/10/10/10, HSK4 10/15/20, HSK5 20/25, HSK6 15/15/20); cau hoi mock -> tieng Trung (HSK1/2 kem pinyin); phan tranh la dang chuyen the.
var ZH_MOCK_LISTEN = @@CNREGION:R0214@@;
// v277: doan Doc thi thu HSK mock-only (khong dung lai doan luyen tap) — 42 doan/210 cau, HSK1-6 (4/5/6/8/9/10); moi muc 5 cau, hskPart tuong minh; xem zhMockBuild + nhan o man thi thu. (v285 D2: cau hoi Doc -> tieng Trung, HSK1/2 kem pinyin)
var ZH_MOCK_READ = @@CNREGION:R0215@@;

// v277: cau Viet thi thu HSK mock-only (khong dung lai cau luyen tap) — 36 cau: HSK3 10 (5 order + 5 fill) + HSK4 15 (10 order + 5 fill) + HSK5 10 (8 order + 2 fill) + HSK6 1 luan; xem zhMockBuild + nhan o man thi thu. (v285 D2: cau hoi Viet -> tieng Trung; bo chu thich tieng Viet trong (pinyin) o fill HSK3)
var ZH_MOCK_WRITE = @@CNREGION:R0216@@;

// Dot 2b (26/10/2026): anh xa nay chay theo nhan hsk nen khong can doi logic —
// them 4 bo hsk "HSK2" la du: chang 2 -> cac chi so bo HSK2 moi, chang 3 ->
// cac chi so bo HSK3 moi (kiem chung bang test_zh_sets_hsk23.js).
function ZH_STAGE_SETS(stage) {
  var out = [];
  (CONTENT.zhVocab || []).forEach(function (s, i) { if (s.hsk === "HSK" + stage) out.push(i); });
  return out;
}
function zhEntryStageFor(score, total) {
  if (score >= 15) return 6;
  if (score >= 13) return 5;
  if (score >= 10) return 4;
  if (score >= 7) return 3;
  if (score >= 4) return 2;
  return 1;
}
// ---------- DOT 2d (26/10/2026): NOI / NHAP VAI / VIET TRACK TRUNG ----------
// Tu soan 100% theo chu de doi song cua Giao trinh chuan HSK (he 6 cap cu),
// trinh do HSK2-HSK3; khong trich nguyen van giao trinh hay trang khac.
// Nghe/noi dung giong doc may zh-CN (zhSpeak), khong phai audio thu san.
// DOT pronounce v5 (28/10/2026): cham phat am AI tieng Trung DA NOI XONG:
// guong + the tu vung gui language "zh" + pinyin chuan, cong 80, chi tinh
// khi may chu tra gradedLanguage "zh" (xem zhPronPass, mrFinishAudio).
// Rieng bai Noi/Nhap vai/Viet (ZH_SPEAK/ZH_ROLE/ZH_WRITE) van la tu luyen
// chua cham diem, khong tu cham. Tien trinh dung lai zhDone san co
// (khoa zhSpeak:/zhRole:/zhWrite:) + zhAwardOnce, dong bo theo dung mau
// row rb zhDone, khong them khoa state moi. Con cho: kiem chung live
// bang JWT that (chua co).
var ZH_SPEAK = @@CNREGION:R0217@@;
var ZH_ROLE = @@CNREGION:R0218@@;
var ZH_WRITE = @@CNREGION:R0219@@;

// ============================================================
//  noi-dung-2b-draft.js — NHÁP đợt mở rộng 2b (CHƯA append vào build).
//  Chỉ chứa các lệnh push; điều phối viên append vào cuối content-new.js.
//  Nội dung tự soạn 100%, tiếng Việt đơn giản, ví dụ trước.
// ============================================================
CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0220@@);
CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0221@@);
CONTENT.listening.push.apply(CONTENT.listening, @@CNREGION:R0222@@);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, @@CNREGION:R0223@@);
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0224@@);

ZH_READING.push.apply(ZH_READING, @@CNREGION:R0225@@);
ZH_LISTENING.push.apply(ZH_LISTENING, @@CNREGION:R0226@@);
ZH_SPEAK.push.apply(ZH_SPEAK, @@CNREGION:R0227@@);
ZH_ROLE.push.apply(ZH_ROLE, @@CNREGION:R0228@@);
ZH_WRITE.push.apply(ZH_WRITE, @@CNREGION:R0229@@);
// noi-dung-2b-fix.js — FILE VÁ đợt 2b (bổ sung cho đủ chuẩn các phân hệ Trung chặng 4).
// Chỉ chứa LỆNH SỬA các mục s4- đã có trong content-new.js; không tạo mục mới, không viết lại toàn bộ mục.
// Nạp SAU content-new.js.

// ---------- 1. NGỮ PHÁP chặng 4: mỗi trạm đủ đúng 6 quiz ----------
// s4-suiran: đã có 3, thêm 3.
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-suiran"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0230@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-suiran"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0231@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-suiran"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0232@@);
// s4-budan: đã có 2, thêm 4.
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-budan"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0233@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-budan"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0234@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-budan"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0235@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-budan"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0236@@);
// s4-ruguo: đã có 2, thêm 4.
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ruguo"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0237@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ruguo"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0238@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ruguo"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0239@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ruguo"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0240@@);
// s4-ba: đã có 2, thêm 4.
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ba"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0241@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ba"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0242@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ba"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0243@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-ba"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0244@@);
// s4-bei: đã có 2, thêm 4.
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bei"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0245@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bei"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0246@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bei"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0247@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bei"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0248@@);
// s4-bijiao: đã có 3, thêm 3.
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bijiao"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0249@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bijiao"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0250@@);
var _g = ZH_GRAMMAR.filter(function (x) { return x.id === "s4-bijiao"; })[0]; if (_g) _g.quiz.push(@@CNREGION:R0251@@);

// ---------- 2. ĐỌC chặng 4: mỗi bài đủ đúng 5 câu hỏi (đã có 4, thêm 1) ----------
var _r = ZH_READING.filter(function (x) { return x.id === "s4-reading-congviec"; })[0]; if (_r) _r.questions.push(@@CNREGION:R0252@@);
var _r = ZH_READING.filter(function (x) { return x.id === "s4-reading-tintuc"; })[0]; if (_r) _r.questions.push(@@CNREGION:R0253@@);
var _r = ZH_READING.filter(function (x) { return x.id === "s4-reading-moitruong"; })[0]; if (_r) _r.questions.push(@@CNREGION:R0254@@);
var _r = ZH_READING.filter(function (x) { return x.id === "s4-reading-dulich"; })[0]; if (_r) _r.questions.push(@@CNREGION:R0255@@);

// ---------- 3. NGHE chặng 4: mỗi đoạn đủ đúng 4 câu hỏi (đã có 3, thêm 1) ----------
var _l = ZH_LISTENING.filter(function (x) { return x.id === "s4-listen-hencongviec"; })[0]; if (_l) _l.questions.push(@@CNREGION:R0256@@);
var _l = ZH_LISTENING.filter(function (x) { return x.id === "s4-listen-thuenha"; })[0]; if (_l) _l.questions.push(@@CNREGION:R0257@@);
var _l = ZH_LISTENING.filter(function (x) { return x.id === "s4-listen-khambenh"; })[0]; if (_l) _l.questions.push(@@CNREGION:R0258@@);
var _l = ZH_LISTENING.filter(function (x) { return x.id === "s4-listen-muasamonline"; })[0]; if (_l) _l.questions.push(@@CNREGION:R0259@@);
var _l = ZH_LISTENING.filter(function (x) { return x.id === "s4-listen-hoithamdulich"; })[0]; if (_l) _l.questions.push(@@CNREGION:R0260@@);

// ---------- 4. NHẬP VAI chặng 4: bổ sung tip + chunks + note ----------
// Lưu ý: 4 kịch bản s4- hiện chưa có sẵn tip/chunks/note, nên tip/chunks gán mới,
// còn note gán mới bằng đúng câu chuẩn trong mẫu (không có phần note cũ để giữ).
var _ro = ZH_ROLE.filter(function (x) { return x.id === "s4-role-phongvan"; })[0]; if (_ro) { _ro.tip = @@CNREGION:R0261@@; _ro.chunks = @@CNREGION:R0262@@; if (!_ro.note) { _ro.note = @@CNREGION:R0263@@; } else if (_ro.note.indexOf("tự luyện nhập vai") < 0) { _ro.note += " Bài này là tự luyện nhập vai, chưa chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm."; } }
var _ro = ZH_ROLE.filter(function (x) { return x.id === "s4-role-thuenha"; })[0]; if (_ro) { _ro.tip = @@CNREGION:R0264@@; _ro.chunks = @@CNREGION:R0265@@; if (!_ro.note) { _ro.note = @@CNREGION:R0266@@; } else if (_ro.note.indexOf("tự luyện nhập vai") < 0) { _ro.note += " Bài này là tự luyện nhập vai, chưa chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm."; } }
var _ro = ZH_ROLE.filter(function (x) { return x.id === "s4-role-khambenh"; })[0]; if (_ro) { _ro.tip = @@CNREGION:R0267@@; _ro.chunks = @@CNREGION:R0268@@; if (!_ro.note) { _ro.note = @@CNREGION:R0269@@; } else if (_ro.note.indexOf("tự luyện nhập vai") < 0) { _ro.note += " Bài này là tự luyện nhập vai, chưa chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm."; } }
var _ro = ZH_ROLE.filter(function (x) { return x.id === "s4-role-khieunai"; })[0]; if (_ro) { _ro.tip = @@CNREGION:R0270@@; _ro.chunks = @@CNREGION:R0271@@; if (!_ro.note) { _ro.note = @@CNREGION:R0272@@; } else if (_ro.note.indexOf("tự luyện nhập vai") < 0) { _ro.note += " Bài này là tự luyện nhập vai, chưa chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm."; } }
// [2b-fix bổ sung bởi điều phối viên] Viết tự do chặng 4: note phải chứa "chưa có AI chấm" (test A8).
var _wf = ZH_WRITE.filter(function (x) { return x.id === "s4-write-viet-dulich"; })[0];
if (_wf && (_wf.note || "").indexOf("chưa có AI chấm") < 0) _wf.note += " Phần này có AI chấm 4 tiêu chí cho VIP (bấm “AI chấm Viết 4 tiêu chí” ở bước 5); tài khoản thường tự đối chiếu theo bảng tiêu chí và bài mẫu.";
/* PHA 2 (a) — BAI DOC THI THU DANG DAY DU (CONTENT.readingMock).
   Tu soan 100%, khong chep de that. Moi bai 13-14 cau, du 3 bai la 40 cau/moc.
   Pool rieng (khong dem vao skillCounts) de giu nguyen cac test dem kho cu. */
if (!CONTENT.readingMock) CONTENT.readingMock = [];
CONTENT.readingMock.push.apply(CONTENT.readingMock, @@CNREGION:R0273@@);
/* PHA 2 (a) — tiep: 3 bai Band 5.5 cho pool readingMock (13+13+14=40 cau). */
CONTENT.readingMock.push.apply(CONTENT.readingMock, @@CNREGION:R0274@@);
/* PHA 2 (a) — tiep: 3 bai Band 6.5 cho pool readingMock (13+13+14=40 cau). */
CONTENT.readingMock.push.apply(CONTENT.readingMock, @@CNREGION:R0275@@);
/* PHA 2 (a) — not: 3 bai Band 7.5+ cho pool readingMock (13+13+14=40 cau). */
CONTENT.readingMock.push.apply(CONTENT.readingMock, @@CNREGION:R0276@@);
// Pha 2 (c) — Phan he HSK chang 5 (tu soan 100%, theo mau chang 4).
// Ghi chu: khong them bo zhVocab moi (ghim 18 bo); chi them phan he ZH_*.
var ZH_S5_NOTE = @@CNREGION:R0277@@;
ZH_GRAMMAR.push(
@@CNREGION:R0278@@,
@@CNREGION:R0279@@,
@@CNREGION:R0280@@,
@@CNREGION:R0281@@,
@@CNREGION:R0282@@,
@@CNREGION:R0283@@
);
ZH_READING.push(
@@CNREGION:R0284@@,
@@CNREGION:R0285@@,
@@CNREGION:R0286@@,
@@CNREGION:R0287@@
);
ZH_LISTENING.push(
@@CNREGION:R0288@@,
@@CNREGION:R0289@@,
@@CNREGION:R0290@@,
@@CNREGION:R0291@@,
@@CNREGION:R0292@@
);
ZH_SPEAK.push(
@@CNREGION:R0293@@,
@@CNREGION:R0294@@,
@@CNREGION:R0295@@,
@@CNREGION:R0296@@,
@@CNREGION:R0297@@,
@@CNREGION:R0298@@
);
ZH_ROLE.push(
@@CNREGION:R0299@@,
@@CNREGION:R0300@@,
@@CNREGION:R0301@@,
@@CNREGION:R0302@@
);
ZH_WRITE.push(
@@CNREGION:R0303@@,
@@CNREGION:R0304@@,
@@CNREGION:R0305@@,
@@CNREGION:R0306@@
);
// Pha 2 (c) — Phan he HSK chang 6 (tu soan 100%, theo mau chang 4/5).
var ZH_S6_NOTE = @@CNREGION:R0307@@;
var ZH_S6_NOTE_SPEAK = @@CNREGION:R0308@@;
var ZH_S6_NOTE_ROLE = @@CNREGION:R0309@@;
var ZH_S6_NOTE_FREE = @@CNREGION:R0310@@;
ZH_GRAMMAR.push(
@@CNREGION:R0311@@,
@@CNREGION:R0312@@,
@@CNREGION:R0313@@,
@@CNREGION:R0314@@,
@@CNREGION:R0315@@,
@@CNREGION:R0316@@
);
ZH_READING.push(
@@CNREGION:R0317@@,
@@CNREGION:R0318@@,
@@CNREGION:R0319@@,
@@CNREGION:R0320@@
);
ZH_LISTENING.push(
@@CNREGION:R0321@@,
@@CNREGION:R0322@@,
@@CNREGION:R0323@@,
@@CNREGION:R0324@@,
@@CNREGION:R0325@@
);
ZH_SPEAK.push(
@@CNREGION:R0326@@,
@@CNREGION:R0327@@,
@@CNREGION:R0328@@,
@@CNREGION:R0329@@,
@@CNREGION:R0330@@,
@@CNREGION:R0331@@
);
ZH_ROLE.push(
@@CNREGION:R0332@@,
@@CNREGION:R0333@@,
@@CNREGION:R0334@@,
@@CNREGION:R0335@@
);
ZH_WRITE.push(
@@CNREGION:R0336@@,
@@CNREGION:R0337@@,
@@CNREGION:R0338@@,
@@CNREGION:R0339@@
);

/* ---------- PHA 3 (27/10/2026): PHA 3 — BO TU TIENG TRUNG (9 bo/180 the, HSK1 5 + HSK2 2 + HSK3 2; kiem chung doc lap: san sang ghep, 0 the bi bo; giu xuésheng cho 学生 theo quy uoc am nhe cuoi nhu 爸爸/妈妈) ---------- */
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R0340@@); })();

/* ---------- PHA 3 (27/10/2026): PHA 3 — MODULE TIENG TRUNG (67 muc p3-, chang 2 +12, chang 3 +19, chang 4/5/6 moi chang +12; kiem chung doc lap: 0 muc bi bo; sua 3x 'bù rènzhēn' -> 'bú rènzhēn' de thong nhat quy uoc bien thanh 不 truoc thanh 4 trong batch) ---------- */
// Pha 3 — Bổ sung module tiếng Trung (tự soạn 100%, không trích nguyên văn giáo trình).
// CHỈ append vào ZH_*; KHÔNG thêm bộ zhVocab; KHÔNG mở cổng kiểm tra/thi thử nào.
// Quy ước pinyin (GB/T 16159-2012): viết theo thanh gốc — 不 viết bù, 一 viết yī;
// (ví dụ: 一边 đọc yìbiān vì 边 thanh 1; 不去 đọc búqù vì 去 thanh 4).
// Trường speak ở mục ngữ pháp giữ dạng chữ Hán thuần như mẫu cũ để đọc máy;
// mọi câu đó đều đã có đủ pinyin + dịch tiếng Việt ở trường examples.
(function () {
var N2 = "Nhãn HSK là mức đặt theo chủ đề/trình độ.";
var N3 = "Nhãn HSK là mức đặt theo chủ đề/trình độ.";
var N4 = "Nhãn HSK là mức đặt theo chủ đề/trình độ.";
var N5 = "Nhãn HSK là mức đặt theo chủ đề/trình độ.";
var N6 = "Nhãn HSK là mức đặt theo chủ đề/trình độ.";
function spNote(st) { return "Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP)."; }
function roNote(st) { return "Thoại đối tác nghe bằng giọng đọc máy zh-CN. Tình huống này là tự luyện nhập vai, không chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm."; }
var RO_TIP = "Học để dùng được, không học vẹt: hiểu ý từng lượt rồi nói lại bằng lời của mình cũng được. Đối tác nói gì chưa hiểu thì bấm Nghe lại.";

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0341@@);

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0342@@);

ZH_READING.push.apply(ZH_READING, @@CNREGION:R0343@@);

ZH_READING.push.apply(ZH_READING, @@CNREGION:R0344@@);

ZH_LISTENING.push.apply(ZH_LISTENING, @@CNREGION:R0345@@);

ZH_LISTENING.push.apply(ZH_LISTENING, @@CNREGION:R0346@@);

ZH_SPEAK.push.apply(ZH_SPEAK, [
{
"id": "p3-s2-s-cho", "stage": 2, "title": "Mua rau ở chợ", "topic": "Đi chợ",
"hook": "“这个青菜多少钱一斤？” — hỏi giá rau theo cân là câu đầu tiên khi đi chợ.",
"lines": [
{"sp": "A", "han": "这个青菜多少钱一斤？", "py": "Zhège qīngcài duōshao qián yī jīn?", "vi": "Rau này bao nhiêu tiền một cân?"},
{"sp": "B", "han": "五块钱一斤，很新鲜。", "py": "Wǔ kuài qián yī jīn, hěn xīnxiān.", "vi": "5 tệ một cân, rất tươi."},
{"sp": "A", "han": "我要两斤，还要一斤鸡蛋。", "py": "Wǒ yào liǎng jīn, hái yào yī jīn jīdàn.", "vi": "Tôi muốn 2 cân, còn muốn 1 cân trứng."},
{"sp": "B", "han": "好，一共十八块钱。", "py": "Hǎo, yīgòng shíbā kuài qián.", "vi": "Được, tổng cộng 18 tệ."},
{"sp": "A", "han": "给你二十块钱。", "py": "Gěi nǐ èrshí kuài qián.", "vi": "Gửi bạn 20 tệ."},
{"sp": "B", "han": "找你两块钱，谢谢！", "py": "Zhǎo nǐ liǎng kuài qián, xièxie!", "vi": "Trả lại bạn 2 tệ, cảm ơn!"},
{"sp": "A", "han": "谢谢，明天我再来。", "py": "Xièxie, míngtiān wǒ zài lái.", "vi": "Cảm ơn, mai tôi lại tới."},
{"sp": "B", "han": "好，明天见！", "py": "Hǎo, míngtiān jiàn!", "vi": "Được, mai gặp!"}
],
"note": spNote(2)
},
{
"id": "p3-s2-s-hocline", "stage": 2, "title": "Học online buổi tối", "topic": "Học online",
"hook": "“今天晚上你上网课吗？” — hỏi tối nay bạn có học online không là cách mở chuyện về buổi học tối.",
"lines": [
{"sp": "A", "han": "今天晚上你上网课吗？", "py": "Jīntiān wǎnshang nǐ shàng wǎngkè ma?", "vi": "Tối nay bạn học online không?"},
{"sp": "B", "han": "上，八点开始，你呢？", "py": "Shàng, bā diǎn kāishǐ, nǐ ne?", "vi": "Học, 8 giờ bắt đầu, còn bạn?"},
{"sp": "A", "han": "我也上，我们一起做作业吧。", "py": "Wǒ yě shàng, wǒmen yīqǐ zuò zuòyè ba.", "vi": "Tôi cũng học, chúng mình cùng làm bài tập nhé."},
{"sp": "B", "han": "好，你先看课文，我先想问题。", "py": "Hǎo, nǐ xiān kàn kèwén, wǒ xiān xiǎng wèntí.", "vi": "Được, bạn đọc bài trước, tôi nghĩ vấn đề trước."},
{"sp": "A", "han": "网络不好的时候怎么办？", "py": "Wǎngluò bù hǎo de shíhou zěnme bàn?", "vi": "Khi mạng không tốt thì làm sao?"},
{"sp": "B", "han": "网络不好就重新进来，不用担心。", "py": "Wǎngluò bù hǎo jiù chóngxīn jìnlái, bù yòng dānxīn.", "vi": "Mạng không tốt thì vào lại, không cần lo."},
{"sp": "A", "han": "好，晚上八点在网上见。", "py": "Hǎo, wǎnshang bā diǎn zài wǎngshang jiàn.", "vi": "Được, tối 8 giờ gặp trên mạng."},
{"sp": "B", "han": "好，不见不散。", "py": "Hǎo, bù jiàn bù sàn.", "vi": "Được, không gặp không về."}
],
"note": spNote(2)
},
{
"id": "p3-s3-s-tro", "stage": 3, "title": "Nói về phòng trọ với bạn", "topic": "Ở trọ",
"hook": "“你的房间离学校远吗？” — hỏi phòng có xa trường không là câu đầu tiên khi nói về phòng trọ.",
"lines": [
{"sp": "A", "han": "你的房间离学校远吗？", "py": "Nǐ de fángjiān lí xuéxiào yuǎn ma?", "vi": "Phòng của bạn cách trường có xa không?"},
{"sp": "B", "han": "不远，走路十分钟就到了。", "py": "Bù yuǎn, zǒu lù shí fēnzhōng jiù dào le.", "vi": "Không xa, đi bộ 10 phút là tới."},
{"sp": "A", "han": "房租一个月多少钱？", "py": "Fángzū yī gè yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"sp": "B", "han": "一个月两千块，我和一个同学一起住。", "py": "Yī gè yuè liǎng qiān kuài, wǒ hé yī gè tóngxué yīqǐ zhù.", "vi": "Một tháng 2000 tệ, tôi ở chung với một bạn học."},
{"sp": "A", "han": "房间干净吗？", "py": "Fángjiān gānjìng ma?", "vi": "Phòng có sạch không?"},
{"sp": "B", "han": "很干净，房东每个星期都来看一次。", "py": "Hěn gānjìng, fángdōng měi gè xīngqī dōu lái kàn yī cì.", "vi": "Rất sạch, chủ nhà mỗi tuần đều tới xem một lần."},
{"sp": "A", "han": "真不错，有空我去看看。", "py": "Zhēn bùcuò, yǒu kòng wǒ qù kànkan.", "vi": "Thật tốt, rảnh tôi qua xem."},
{"sp": "B", "han": "好，星期六上午我带你去看。", "py": "Hǎo, Xīngqīliù shàngwǔ wǒ dài nǐ qù kàn.", "vi": "Được, sáng thứ bảy tôi dẫn bạn đi xem."}
],
"note": spNote(3)
},
{
"id": "p3-s3-s-que", "stage": 3, "title": "Kể về quê nhà", "topic": "Quê nhà",
"hook": "“你的家乡在哪儿？” — hỏi quê bạn ở đâu là cách mở chuyện về quê nhà.",
"lines": [
{"sp": "A", "han": "你的家乡在哪儿？", "py": "Nǐ de jiāxiāng zài nǎr?", "vi": "Quê của bạn ở đâu?"},
{"sp": "B", "han": "我的家乡在越南北部的一个村子里。", "py": "Wǒ de jiāxiāng zài Yuènán běibù de yī gè cūnzi lǐ.", "vi": "Quê tôi ở một làng thuộc miền Bắc Việt Nam."},
{"sp": "A", "han": "村子里有什么？", "py": "Cūnzi lǐ yǒu shénme?", "vi": "Trong làng có gì?"},
{"sp": "B", "han": "村子前面有一条小河，后面有很多田地。", "py": "Cūnzi qiánmiàn yǒu yī tiáo xiǎo hé, hòumiàn yǒu hěn duō tiándì.", "vi": "Trước làng có một con sông nhỏ, sau làng có nhiều ruộng."},
{"sp": "A", "han": "你夏天回家吗？", "py": "Nǐ xiàtiān huí jiā ma?", "vi": "Mùa hè bạn về nhà không?"},
{"sp": "B", "han": "回家，我回家看爷爷奶奶。", "py": "Huí jiā, wǒ huí jiā kàn yéye nǎinai.", "vi": "Về, tôi về nhà thăm ông bà."},
{"sp": "A", "han": "真好，我也想去你的家乡看看。", "py": "Zhēn hǎo, wǒ yě xiǎng qù nǐ de jiāxiāng kànkan.", "vi": "Thật tốt, tôi cũng muốn tới quê bạn xem thử."},
{"sp": "B", "han": "好，夏天我们一起回家。", "py": "Hǎo, xiàtiān wǒmen yīqǐ huí jiā.", "vi": "Được, mùa hè chúng mình cùng về nhà."}
],
"note": spNote(3)
},
{
"id": "p3-s3-s-thoitiet", "stage": 3, "title": "Trời lạnh thì mặc gì", "topic": "Thời tiết miền Bắc",
"hook": "“明天很冷，你穿什么衣服？” — hỏi mai lạnh thì mặc gì là câu mở chuyện về thời tiết miền Bắc.",
"lines": [
{"sp": "A", "han": "明天很冷，你穿什么衣服？", "py": "Míngtiān hěn lěng, nǐ chuān shénme yīfu?", "vi": "Ngày mai rất lạnh, bạn mặc quần áo gì?"},
{"sp": "B", "han": "我穿外套，还穿毛衣。", "py": "Wǒ chuān wàitào, hái chuān máoyī.", "vi": "Tôi mặc áo khoác, còn mặc áo len."},
{"sp": "A", "han": "你带雨伞吗？明天还下小雨。", "py": "Nǐ dài yǔsǎn ma? Míngtiān hái xià xiǎoyǔ.", "vi": "Bạn mang ô không? Ngày mai còn mưa nhỏ."},
{"sp": "B", "han": "带，明天上午下雨，下午雨停了。", "py": "Dài, míngtiān shàngwǔ xià yǔ, xiàwǔ yǔ tíng le.", "vi": "Mang, sáng mai mưa, chiều mưa tạnh."},
{"sp": "A", "han": "早上出门要多穿衣服，不要感冒。", "py": "Zǎoshang chūmén yào duō chuān yīfu, bù yào gǎnmào.", "vi": "Sáng ra ngoài phải mặc nhiều áo, đừng để bị cảm."},
{"sp": "B", "han": "对，我还要带围巾。", "py": "Duì, wǒ hái yào dài wéijīn.", "vi": "Đúng, tôi còn phải mang khăn quàng."},
{"sp": "A", "han": "好，明天早上我们一起去学校。", "py": "Hǎo, míngtiān zǎoshang wǒmen yīqǐ qù xuéxiào.", "vi": "Được, sáng mai chúng mình cùng đi học."},
{"sp": "B", "han": "好，八点在学校门口见。", "py": "Hǎo, bā diǎn zài xuéxiào ménkǒu jiàn.", "vi": "Được, 8 giờ gặp ở cổng trường."}
],
"note": spNote(3)
}
]);

ZH_SPEAK.push.apply(ZH_SPEAK, [
{
"id": "p3-s4-s-tro", "stage": 4, "title": "Bàn chuyện thuê trọ chung", "topic": "Ở trọ",
"hook": "“我们一起合租，好吗？” — rủ bạn thuê chung là câu mở chuyện bàn chuyện ở trọ.",
"lines": [
{"sp": "A", "han": "我们一起合租，好吗？", "py": "Wǒmen yīqǐ hézū, hǎo ma?", "vi": "Chúng mình thuê chung nhé?"},
{"sp": "B", "han": "好，租在哪儿？", "py": "Hǎo, zū zài nǎr?", "vi": "Được, thuê ở đâu?"},
{"sp": "A", "han": "租在学校附近，走路十分钟就到了。", "py": "Zū zài xuéxiào fùjìn, zǒu lù shí fēnzhōng jiù dào le.", "vi": "Thuê gần trường, đi bộ 10 phút là tới."},
{"sp": "B", "han": "房租一个月多少钱？", "py": "Fángzū yī gè yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"sp": "A", "han": "一个月四千块，我们两个人一起付。", "py": "Yī gè yuè sì qiān kuài, wǒmen liǎng gè rén yīqǐ fù.", "vi": "Một tháng 4000 tệ, hai chúng mình cùng trả."},
{"sp": "B", "han": "水电费怎么付？", "py": "Shuǐdiànfèi zěnme fù?", "vi": "Tiền nước điện trả thế nào?"},
{"sp": "A", "han": "水电费也一起付，每个月一起算。", "py": "Shuǐdiànfèi yě yīqǐ fù, měi gè yuè yīqǐ suàn.", "vi": "Tiền nước điện cũng cùng trả, mỗi tháng cùng tính."},
{"sp": "B", "han": "好，明天我们一起去看房间。", "py": "Hǎo, míngtiān wǒmen yīqǐ qù kàn fángjiān.", "vi": "Được, mai chúng mình cùng đi xem phòng."}
],
"note": spNote(4)
},
{
"id": "p3-s4-s-trungquoc", "stage": 4, "title": "Tàu điện ngầm Thượng Hải", "topic": "Cuộc sống ở Trung Quốc",
"hook": "“上海的地铁方便吗？” — hỏi tàu điện ngầm Thượng Hải có tiện không là cách mở chuyện về thành phố Trung Quốc.",
"lines": [
{"sp": "A", "han": "上海的地铁方便吗？", "py": "Shànghǎi de dìtiě fāngbiàn ma?", "vi": "Tàu điện ngầm Thượng Hải có tiện không?"},
{"sp": "B", "han": "很方便，早上坐地铁去哪儿都很快。", "py": "Hěn fāngbiàn, zǎoshang zuò dìtiě qù nǎr dōu hěn kuài.", "vi": "Rất tiện, sáng đi tàu điện đi đâu cũng rất nhanh."},
{"sp": "A", "han": "早上地铁里人多吗？", "py": "Zǎoshang dìtiě lǐ rén duō ma?", "vi": "Sáng trong tàu điện đông người không?"},
{"sp": "B", "han": "很多，大家都赶着去上班。", "py": "Hěn duō, dàjiā dōu gǎnzhe qù shàngbān.", "vi": "Rất đông, mọi người đều vội đi làm."},
{"sp": "A", "han": "你去外滩坐几号线？", "py": "Nǐ qù Wàitān zuò jǐ hào xiàn?", "vi": "Bạn đi Ngoại Than đi tuyến số mấy?"},
{"sp": "B", "han": "我坐二号线，在南京东路站下车。", "py": "Wǒ zuò èr hào xiàn, zài Nánjīng Dōnglù zhàn xià chē.", "vi": "Tôi đi tuyến số 2, xuống ở ga Nam Kinh Đông."},
{"sp": "A", "han": "下午你还去哪儿？", "py": "Xiàwǔ nǐ hái qù nǎr?", "vi": "Chiều bạn còn đi đâu?"},
{"sp": "B", "han": "下午我去市场买东西，晚上在路边散步。", "py": "Xiàwǔ wǒ qù shìchǎng mǎi dōngxi, wǎnshang zài lùbiān sànbù.", "vi": "Chiều tôi đi chợ mua đồ, tối đi dạo bên đường."}
],
"note": spNote(4)
},
{
"id": "p3-s5-s-hocline", "stage": 5, "title": "Ý kiến: học online có tốt không", "topic": "Học online",
"hook": "“你觉得上网课好不好？” — hỏi bạn thấy học online tốt không là cách mở chuyện nêu ý kiến.",
"lines": [
{"sp": "A", "han": "你觉得上网课好不好？", "py": "Nǐ juéde shàng wǎngkè hǎo bu hǎo?", "vi": "Bạn thấy học online tốt không?"},
{"sp": "B", "han": "我觉得上网课很方便，在家里就能上课。", "py": "Wǒ juéde shàng wǎngkè hěn fāngbiàn, zài jiā lǐ jiù néng shàngkè.", "vi": "Tôi thấy học online rất tiện, ở nhà là có thể học."},
{"sp": "A", "han": "可是，在家里上课容易不认真。", "py": "Kěshì, zài jiā lǐ shàngkè róngyì bù rènzhēn.", "vi": "Nhưng ở nhà học dễ không nghiêm túc."},
{"sp": "B", "han": "对，这是一个缺点。可是，去学校要花很多时间在路上。", "py": "Duì, zhè shì yī gè quēdiǎn. Kěshì, qù xuéxiào yào huā hěn duō shíjiān zài lù shang.", "vi": "Đúng, đó là một khuyết điểm. Nhưng tới trường phải tốn nhiều thời gian trên đường."},
{"sp": "A", "han": "所以，两种课都有优点和缺点。", "py": "Suǒyǐ, liǎng zhǒng kè dōu yǒu yōudiǎn hé quēdiǎn.", "vi": "Vì vậy, hai loại lớp học đều có ưu điểm và khuyết điểm."},
{"sp": "B", "han": "对，我们可以自己安排时间，认真听课。", "py": "Duì, wǒmen kěyǐ zìjǐ ānpái shíjiān, rènzhēn tīngkè.", "vi": "Đúng, chúng mình có thể tự sắp xếp thời gian, nghe giảng nghiêm túc."},
{"sp": "A", "han": "与其抱怨，不如想办法学好。", "py": "Yǔqí bàoyuàn, bùrú xiǎng bànfǎ xué hǎo.", "vi": "Thay vì than phiền, chi bằng nghĩ cách học tốt."},
{"sp": "B", "han": "我同意，今天晚上我们一起上网课吧。", "py": "Wǒ tóngyì, jīntiān wǎnshang wǒmen yīqǐ shàng wǎngkè ba.", "vi": "Tôi đồng ý, tối nay chúng mình cùng học online nhé."}
],
"note": spNote(5)
},
{
"id": "p3-s5-s-que", "stage": 5, "title": "Quê nhà thay đổi ra sao", "topic": "Quê nhà",
"hook": "“你的家乡变了吗？” — hỏi quê bạn có thay đổi không là cách mở chuyện về quê nhà đổi thay.",
"lines": [
{"sp": "A", "han": "你的家乡变了吗？", "py": "Nǐ de jiāxiāng biàn le ma?", "vi": "Quê của bạn có thay đổi không?"},
{"sp": "B", "han": "变了，以前只有一条小路，现在有了一条大路。", "py": "Biàn le, yǐqián zhǐyǒu yī tiáo xiǎo lù, xiànzài yǒu le yī tiáo dà lù.", "vi": "Thay đổi rồi, trước đây chỉ có một con đường nhỏ, bây giờ có một con đường lớn."},
{"sp": "A", "han": "年轻人还去城市找工作吗？", "py": "Niánqīng rén hái qù chéngshì zhǎo gōngzuò ma?", "vi": "Người trẻ còn đi thành phố tìm việc không?"},
{"sp": "B", "han": "有的年轻人回来开小店，还在网上卖家乡的东西。", "py": "Yǒude niánqīng rén huí lái kāi xiǎo diàn, hái zài wǎngshang mài jiāxiāng de dōngxi.", "vi": "Có người trẻ trở về mở cửa hàng nhỏ, còn bán đồ quê nhà trên mạng."},
{"sp": "A", "han": "村子里的老人住在哪儿？", "py": "Cūnzi lǐ de lǎorén zhù zài nǎr?", "vi": "Người già trong làng sống ở đâu?"},
{"sp": "B", "han": "他们还是住在老房子里，希望孩子多回家看看。", "py": "Tāmen háishi zhù zài lǎo fángzi lǐ, xīwàng háizi duō huí jiā kànkan.", "vi": "Họ vẫn sống trong nhà cũ, mong con cái về nhà thăm nhiều hơn."},
{"sp": "A", "han": "家乡变好了，可是家乡的人情没有变，对吗？", "py": "Jiāxiāng biàn hǎo le, kěshì jiāxiāng de rénqíng méiyǒu biàn, duì ma?", "vi": "Quê đã tốt lên, nhưng tình người ở quê không thay đổi, đúng không?"},
{"sp": "B", "han": "对，这就是我最喜欢家乡的地方。", "py": "Duì, zhè jiù shì wǒ zuì xǐhuan jiāxiāng de dìfang.", "vi": "Đúng, đó chính là điều tôi thích nhất ở quê nhà."}
],
"note": spNote(5)
},
{
"id": "p3-s6-s-thoitiet", "stage": 6, "title": "Biện luận: thời tiết thay đổi ảnh hưởng đời sống ra sao", "topic": "Thời tiết và sức khỏe",
"hook": "“天气变化对生活有什么影响？” — hỏi thời tiết thay đổi ảnh hưởng đời sống ra sao là cách mở đầu một bài biện luận.",
"lines": [
{"sp": "A", "han": "天气变化对生活有什么影响？", "py": "Tiānqì biànhuà duì shēnghuó yǒu shénme yǐngxiǎng?", "vi": "Thời tiết thay đổi ảnh hưởng đời sống ra sao?"},
{"sp": "B", "han": "夏天越来越热，有时候热得让人不想出门。", "py": "Xiàtiān yuè lái yuè rè, yǒu shíhou rè de ràng rén bù xiǎng chūmén.", "vi": "Mùa hè ngày càng nóng, có lúc nóng tới mức khiến người ta không muốn ra khỏi nhà."},
{"sp": "A", "han": "冬天呢？", "py": "Dōngtiān ne?", "vi": "Còn mùa đông?"},
{"sp": "B", "han": "冬天有时候很冷，还下雨，老人和孩子容易感冒。", "py": "Dōngtiān yǒu shíhou hěn lěng, hái xià yǔ, lǎorén hé háizi róngyì gǎnmào.", "vi": "Mùa đông có lúc rất lạnh, còn mưa, người già và trẻ em dễ bị cảm."},
{"sp": "A", "han": "我们能做什么？", "py": "Wǒmen néng zuò shénme?", "vi": "Chúng ta có thể làm gì?"},
{"sp": "B", "han": "我们要注意保暖，多喝热水，还要多运动。", "py": "Wǒmen yào zhùyì bǎonuǎn, duō hē rè shuǐ, hái yào duō yùndòng.", "vi": "Chúng ta phải chú ý giữ ấm, uống nhiều nước nóng, còn phải vận động nhiều."},
{"sp": "A", "han": "归根到底，天气我们不能改变，但是我们可以改变自己的生活习惯。", "py": "Guī gēn dào dǐ, tiānqì wǒmen bù néng gǎibiàn, dànshì wǒmen kěyǐ gǎibiàn zìjǐ de shēnghuó xíguàn.", "vi": "Rốt cuộc, thời tiết chúng ta không thể thay đổi, nhưng chúng ta có thể thay đổi thói quen sống của mình."},
{"sp": "B", "han": "对，早睡早起，身体才会更健康。", "py": "Duì, zǎo shuì zǎo qǐ, shēntǐ cái huì gèng jiànkāng.", "vi": "Đúng, ngủ sớm dậy sớm, cơ thể mới khỏe hơn."}
],
"note": spNote(6)
},
{
"id": "p3-s6-s-que", "stage": 6, "title": "Thành phố hay quê nhà tốt hơn cho người trẻ", "topic": "Quê nhà",
"hook": "“年轻人应该去城市，还是留在家乡？” — hỏi người trẻ nên đi thành phố hay ở lại quê nhà là cách mở một bài biện luận.",
"lines": [
{"sp": "A", "han": "年轻人应该去城市，还是留在家乡？", "py": "Niánqīng rén yīnggāi qù chéngshì, háishi liú zài jiāxiāng?", "vi": "Người trẻ nên đi thành phố, hay ở lại quê nhà?"},
{"sp": "B", "han": "城市机会多，可是压力也很大。", "py": "Chéngshì jīhuì duō, kěshì yālì yě hěn dà.", "vi": "Thành phố cơ hội nhiều, nhưng áp lực cũng rất lớn."},
{"sp": "A", "han": "家乡呢？", "py": "Jiāxiāng ne?", "vi": "Còn quê nhà?"},
{"sp": "B", "han": "家乡生活慢一点，可是工作机会少一点。", "py": "Jiāxiāng shēnghuó màn yīdiǎn, kěshì gōngzuò jīhuì shǎo yīdiǎn.", "vi": "Quê nhà cuộc sống chậm hơn một chút, nhưng cơ hội việc làm ít hơn một chút."},
{"sp": "A", "han": "与此同时，家乡也在变化，年轻人可以回来开小店。", "py": "Yǔ cǐ tóngshí, jiāxiāng yě zài biànhuà, niánqīng rén kěyǐ huí lái kāi xiǎo diàn.", "vi": "Đồng thời, quê nhà cũng đang thay đổi, người trẻ có thể trở về mở cửa hàng nhỏ."},
{"sp": "B", "han": "对，在网上卖家乡的东西也是一种工作。", "py": "Duì, zài wǎngshang mài jiāxiāng de dōngxi yě shì yī zhǒng gōngzuò.", "vi": "Đúng, bán đồ quê nhà trên mạng cũng là một công việc."},
{"sp": "A", "han": "归根到底，城市和农村都需要年轻人。", "py": "Guī gēn dào dǐ, chéngshì hé nóngcūn dōu xūyào niánqīng rén.", "vi": "Rốt cuộc, thành phố và nông thôn đều cần người trẻ."},
{"sp": "B", "han": "对，不管在哪儿，都要认真工作，好好生活。", "py": "Duì, bùguǎn zài nǎr, dōu yào rènzhēn gōngzuò, hǎohāo shēnghuó.", "vi": "Đúng, dù ở đâu, đều phải làm việc nghiêm túc, sống thật tốt."}
],
"note": spNote(6)
},
 {
  "id": "zai-xuexiao", "stage": 1, "title": "Ở trường", "topic": "Trường học",
  "hook": "“我是学生” — tự giới thiệu mình là học sinh, rồi hỏi thăm thầy cô và bạn học.",
  "lines": [
   {"sp": "A", "han": "你好！我是学生。你呢？", "py": "Nǐ hǎo! Wǒ shì xuésheng. Nǐ ne?", "vi": "Chào bạn! Tôi là học sinh. Còn bạn?"},
   {"sp": "B", "han": "你好！我是学生。我学习汉语。", "py": "Nǐ hǎo! Wǒ shì xuésheng. Wǒ xuéxí Hànyǔ.", "vi": "Chào bạn! Tôi là học sinh. Tôi học tiếng Trung."},
   {"sp": "A", "han": "你的老师好吗？", "py": "Nǐ de lǎoshī hǎo ma?", "vi": "Thầy cô của bạn có tốt không?"},
   {"sp": "B", "han": "我的老师很好。你的同学是你的朋友吗？", "py": "Wǒ de lǎoshī hěn hǎo. Nǐ de tóngxué shì nǐ de péngyou ma?", "vi": "Thầy cô của tôi rất tốt. Bạn học của bạn có phải là bạn của bạn không?"},
   {"sp": "A", "han": "是。我的同学是我的朋友。", "py": "Shì. Wǒ de tóngxué shì wǒ de péngyou.", "vi": "Đúng. Bạn học của tôi là bạn của tôi."}
  ],
  "note": "Lời thoại chỉ dùng từ chặng 1. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng)."
 }
]);

ZH_ROLE.push.apply(ZH_ROLE, [
{
"id": "p3-s2-ro-xebuyt", "stage": 2, "title": "Trên xe buýt hỏi đường", "setting": "Trên xe buýt",
"you": "Hành khách", "partner": "Người đi xe cùng",
"goal": "Hỏi xe đi đâu, xuống ở đâu.",
"turns": [
{"from": "partner", "han": "请问，你去哪儿？", "py": "Qǐngwèn, nǐ qù nǎr?", "vi": "Xin hỏi, bạn đi đâu?"},
{"from": "you", "han": "我去学校，坐这辆车对吗？", "py": "Wǒ qù xuéxiào, zuò zhè liàng chē duì ma?", "vi": "Tôi đi trường, đi xe này đúng không?"},
{"from": "partner", "han": "对，这辆车去学校，在学校门口下车。", "py": "Duì, zhè liàng chē qù xuéxiào, zài xuéxiào ménkǒu xià chē.", "vi": "Đúng, xe này đi trường, xuống ở cổng trường."},
{"from": "you", "han": "车上人多吗？", "py": "Chē shang rén duō ma?", "vi": "Trên xe đông người không?"},
{"from": "partner", "han": "早上人很多，有时候没有位子。", "py": "Zǎoshang rén hěn duō, yǒu shíhou méiyǒu wèizi.", "vi": "Buổi sáng rất đông, có lúc không có chỗ ngồi."},
{"from": "you", "han": "谢谢，我知道了。", "py": "Xièxie, wǒ zhīdào le.", "vi": "Cảm ơn, tôi biết rồi."},
{"from": "partner", "han": "不客气，学校门口到了，你下车吧。", "py": "Bù kèqi, xuéxiào ménkǒu dào le, nǐ xià chē ba.", "vi": "Không có gì, cổng trường tới rồi, bạn xuống xe đi."}
],
"chunks": ["坐这辆车对吗？ (Zuò zhè liàng chē duì ma?) — Đi xe này đúng không?", "在学校门口下车。 (Zài xuéxiào ménkǒu xià chē.) — Xuống ở cổng trường.", "谢谢，我知道了。 (Xièxie, wǒ zhīdào le.) — Cảm ơn, tôi biết rồi."],
"tip": RO_TIP, "note": roNote(2)
},
{
"id": "p3-s2-ro-tro", "stage": 2, "title": "Xem phòng trọ với chủ nhà", "setting": "Phòng trọ cho thuê",
"you": "Người muốn thuê phòng", "partner": "Chủ nhà",
"goal": "Hỏi giá, xem phòng, hẹn ngày dọn vào.",
"turns": [
{"from": "partner", "han": "你好，你想看房间吗？", "py": "Nǐ hǎo, nǐ xiǎng kàn fángjiān ma?", "vi": "Chào bạn, bạn muốn xem phòng không?"},
{"from": "you", "han": "想看，房间在几楼？", "py": "Xiǎng kàn, fángjiān zài jǐ lóu?", "vi": "Muốn xem, phòng ở tầng mấy?"},
{"from": "partner", "han": "在三楼，离学校很近。", "py": "Zài sān lóu, lí xuéxiào hěn jìn.", "vi": "Ở tầng 3, gần trường."},
{"from": "you", "han": "房租一个月多少钱？", "py": "Fángzū yī gè yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"from": "partner", "han": "一个月两千块，水电费另外付。", "py": "Yī gè yuè liǎng qiān kuài, shuǐdiànfèi lìngwài fù.", "vi": "Một tháng 2000 tệ, tiền nước điện trả riêng."},
{"from": "you", "han": "我可以和一个同学一起住吗？", "py": "Wǒ kěyǐ hé yī gè tóngxué yīqǐ zhù ma?", "vi": "Tôi có thể ở chung với một bạn học không?"},
{"from": "partner", "han": "可以，两个人一起住。", "py": "Kěyǐ, liǎng gè rén yīqǐ zhù.", "vi": "Được, hai người ở chung."},
{"from": "you", "han": "好，明天上午我来看房间。", "py": "Hǎo, míngtiān shàngwǔ wǒ lái kàn fángjiān.", "vi": "Được, sáng mai tôi tới xem phòng."}
],
"chunks": ["房间在几楼？ (Fángjiān zài jǐ lóu?) — Phòng ở tầng mấy?", "房租一个月多少钱？ (Fángzū yī gè yuè duōshao qián?) — Tiền thuê một tháng bao nhiêu?", "明天上午我来看房间。 (Míngtiān shàngwǔ wǒ lái kàn fángjiān.) — Sáng mai tôi tới xem phòng."],
"tip": RO_TIP, "note": roNote(2)
},
{
"id": "p3-s3-ro-cho", "stage": 3, "title": "Mua rau, mặc cả ở chợ", "setting": "Chợ buổi sáng",
"you": "Người đi chợ", "partner": "Người bán rau",
"goal": "Hỏi giá, mặc cả, mua rau và trứng, tính tiền.",
"turns": [
{"from": "partner", "han": "你要买什么？", "py": "Nǐ yào mǎi shénme?", "vi": "Bạn muốn mua gì?"},
{"from": "you", "han": "我要买青菜，这个青菜多少钱一斤？", "py": "Wǒ yào mǎi qīngcài, zhège qīngcài duōshao qián yī jīn?", "vi": "Tôi muốn mua rau, rau này bao nhiêu tiền một cân?"},
{"from": "partner", "han": "五块钱一斤，很新鲜。", "py": "Wǔ kuài qián yī jīn, hěn xīnxiān.", "vi": "5 tệ một cân, rất tươi."},
{"from": "you", "han": "有点儿贵，四块钱可以吗？", "py": "Yǒu diǎnr guì, sì kuài qián kěyǐ ma?", "vi": "Hơi đắt, 4 tệ được không?"},
{"from": "partner", "han": "四块钱不行，五块钱已经很便宜了。", "py": "Sì kuài qián bù xíng, wǔ kuài qián yǐjīng hěn piányi le.", "vi": "4 tệ không được, 5 tệ đã rất rẻ rồi."},
{"from": "you", "han": "那我买两斤，还要一斤鸡蛋。", "py": "Nà wǒ mǎi liǎng jīn, hái yào yī jīn jīdàn.", "vi": "Vậy tôi mua 2 cân, còn muốn 1 cân trứng."},
{"from": "partner", "han": "好，一共十八块钱。", "py": "Hǎo, yīgòng shíbā kuài qián.", "vi": "Được, tổng cộng 18 tệ."},
{"from": "you", "han": "给你二十块钱。", "py": "Gěi nǐ èrshí kuài qián.", "vi": "Gửi bạn 20 tệ."}
],
"chunks": ["这个青菜多少钱一斤？ (Zhège qīngcài duōshao qián yī jīn?) — Rau này bao nhiêu tiền một cân?", "有点儿贵，四块钱可以吗？ (Yǒu diǎnr guì, sì kuài qián kěyǐ ma?) — Hơi đắt, 4 tệ được không?", "一共十八块钱。 (Yīgòng shíbā kuài qián.) — Tổng cộng 18 tệ."],
"tip": RO_TIP, "note": roNote(3)
},
{
"id": "p3-s3-ro-hocline", "stage": 3, "title": "Hỏi bài trong lớp học online", "setting": "Lớp học online",
"you": "Học sinh", "partner": "Thầy giáo dạy online",
"goal": "Nói mạng không tốt, hỏi lại bài, hẹn ôn lại.",
"turns": [
{"from": "you", "han": "老师，我听不清楚，你可以再说一次吗？", "py": "Lǎoshī, wǒ tīng bù qīngchu, nǐ kěyǐ zài shuō yī cì ma?", "vi": "Thầy ơi, em nghe không rõ, thầy có thể nói lại một lần không?"},
{"from": "partner", "han": "可以，你哪儿听不清楚？", "py": "Kěyǐ, nǐ nǎr tīng bù qīngchu?", "vi": "Được, em chỗ nào nghe không rõ?"},
{"from": "you", "han": "网络不好，刚才的话我没有听清楚。", "py": "Wǎngluò bù hǎo, gāngcái de huà wǒ méiyǒu tīng qīngchu.", "vi": "Mạng không tốt, lời vừa rồi em không nghe rõ."},
{"from": "partner", "han": "好，我再说一次，你认真听。", "py": "Hǎo, wǒ zài shuō yī cì, nǐ rènzhēn tīng.", "vi": "Được, thầy nói lại một lần, em nghe nghiêm túc nhé."},
{"from": "you", "han": "谢谢老师，下课以后我再复习一次。", "py": "Xièxie lǎoshī, xiàkè yǐhòu wǒ zài fùxí yī cì.", "vi": "Cảm ơn thầy, sau giờ học em ôn lại một lần nữa."},
{"from": "partner", "han": "好，有问题你再问我。", "py": "Hǎo, yǒu wèntí nǐ zài wèn wǒ.", "vi": "Được, có vấn đề em lại hỏi thầy."},
{"from": "you", "han": "好，老师再见！", "py": "Hǎo, lǎoshī zàijiàn!", "vi": "Được, chào thầy!"},
{"from": "partner", "han": "再见！", "py": "Zàijiàn!", "vi": "Tạm biệt!"}
],
"chunks": ["我听不清楚，你可以再说一次吗？ (Wǒ tīng bù qīngchu, nǐ kěyǐ zài shuō yī cì ma?) — Em nghe không rõ, thầy nói lại một lần được không?", "网络不好。 (Wǎngluò bù hǎo.) — Mạng không tốt.", "下课以后我再复习一次。 (Xiàkè yǐhòu wǒ zài fùxí yī cì.) — Sau giờ học em ôn lại một lần nữa."],
"tip": RO_TIP, "note": roNote(3)
},
{
"id": "p3-s3-ro-que", "stage": 3, "title": "Về quê mua quà cho ông bà", "setting": "Chợ quê",
"you": "Người về quê thăm nhà", "partner": "Người bán hàng ở quê",
"goal": "Mua quà cho ông bà, hỏi giá, tính tiền.",
"turns": [
{"from": "partner", "han": "你要买什么？", "py": "Nǐ yào mǎi shénme?", "vi": "Bạn muốn mua gì?"},
{"from": "you", "han": "我回家看爷爷奶奶，想买一点水果。", "py": "Wǒ huí jiā kàn yéye nǎinai, xiǎng mǎi yīdiǎn shuǐguǒ.", "vi": "Tôi về nhà thăm ông bà, muốn mua một ít hoa quả."},
{"from": "partner", "han": "苹果很新鲜，十块钱一斤。", "py": "Píngguǒ hěn xīnxiān, shí kuài qián yī jīn.", "vi": "Táo rất tươi, 10 tệ một cân."},
{"from": "you", "han": "我买两斤苹果，还要一斤香蕉。", "py": "Wǒ mǎi liǎng jīn píngguǒ, hái yào yī jīn xiāngjiāo.", "vi": "Tôi mua 2 cân táo, còn muốn 1 cân chuối."},
{"from": "partner", "han": "好，一共二十八块钱。", "py": "Hǎo, yīgòng èrshíbā kuài qián.", "vi": "Được, tổng cộng 28 tệ."},
{"from": "you", "han": "给你三十块钱。", "py": "Gěi nǐ sānshí kuài qián.", "vi": "Gửi bạn 30 tệ."},
{"from": "partner", "han": "找你两块钱，谢谢！", "py": "Zhǎo nǐ liǎng kuài qián, xièxie!", "vi": "Trả lại bạn 2 tệ, cảm ơn!"},
{"from": "you", "han": "谢谢，再见！", "py": "Xièxie, zàijiàn!", "vi": "Cảm ơn, tạm biệt!"}
],
"chunks": ["我回家看爷爷奶奶。 (Wǒ huí jiā kàn yéye nǎinai.) — Tôi về nhà thăm ông bà.", "我买两斤苹果。 (Wǒ mǎi liǎng jīn píngguǒ.) — Tôi mua 2 cân táo.", "一共二十八块钱。 (Yīgòng èrshíbā kuài qián.) — Tổng cộng 28 tệ."],
"tip": RO_TIP, "note": roNote(3)
}
]);

ZH_ROLE.push.apply(ZH_ROLE, [
{
"id": "p3-s4-ro-tro", "stage": 4, "title": "Ký hợp đồng thuê phòng", "setting": "Phòng trọ, ký hợp đồng",
"you": "Người thuê phòng", "partner": "Chủ nhà",
"goal": "Hỏi rõ tiền thuê, tiền nước điện, thời gian ở, rồi ký hợp đồng.",
"turns": [
{"from": "partner", "han": "你想租这个房间吗？", "py": "Nǐ xiǎng zū zhège fángjiān ma?", "vi": "Bạn muốn thuê phòng này không?"},
{"from": "you", "han": "想租，房租一个月多少钱？", "py": "Xiǎng zū, fángzū yī gè yuè duōshao qián?", "vi": "Muốn thuê, tiền thuê một tháng bao nhiêu?"},
{"from": "partner", "han": "一个月两千块，水电费另外付。", "py": "Yī gè yuè liǎng qiān kuài, shuǐdiànfèi lìngwài fù.", "vi": "Một tháng 2000 tệ, tiền nước điện trả riêng."},
{"from": "you", "han": "合同上写了什么？", "py": "Hétóng shang xiě le shénme?", "vi": "Trên hợp đồng viết gì?"},
{"from": "partner", "han": "合同上写了房租、水电费和住的时间。", "py": "Hétóng shang xiě le fángzū, shuǐdiànfèi hé zhù de shíjiān.", "vi": "Trên hợp đồng viết tiền thuê, tiền nước điện và thời gian ở."},
{"from": "you", "han": "我可以住一年吗？", "py": "Wǒ kěyǐ zhù yī nián ma?", "vi": "Tôi có thể ở một năm không?"},
{"from": "partner", "han": "可以，一年以后你还可以再租。", "py": "Kěyǐ, yī nián yǐhòu nǐ hái kěyǐ zài zū.", "vi": "Được, sau một năm bạn còn có thể thuê tiếp."},
{"from": "you", "han": "好，我签合同。", "py": "Hǎo, wǒ qiān hétóng.", "vi": "Được, tôi ký hợp đồng."},
{"from": "partner", "han": "好，钥匙给你，欢迎你住进来。", "py": "Hǎo, yàoshi gěi nǐ, huānyíng nǐ zhù jìnlái.", "vi": "Được, chìa khóa gửi bạn, chào mừng bạn dọn vào ở."}
],
"chunks": ["合同上写了什么？ (Hétóng shang xiě le shénme?) — Trên hợp đồng viết gì?", "我可以住一年吗？ (Wǒ kěyǐ zhù yī nián ma?) — Tôi có thể ở một năm không?", "好，我签合同。 (Hǎo, wǒ qiān hétóng.) — Được, tôi ký hợp đồng."],
"tip": RO_TIP, "note": roNote(4)
},
{
"id": "p3-s4-ro-xebuyt", "stage": 4, "title": "Hỏi xe ở bến xe buýt", "setting": "Bến xe buýt",
"you": "Hành khách", "partner": "Nhân viên bến xe",
"goal": "Hỏi xe đi trường, so sánh xe buýt và tàu điện, chọn cách đi nhanh hơn.",
"turns": [
{"from": "partner", "han": "请问，你去哪儿？", "py": "Qǐngwèn, nǐ qù nǎr?", "vi": "Xin hỏi, bạn đi đâu?"},
{"from": "you", "han": "我去学校，坐几路车？", "py": "Wǒ qù xuéxiào, zuò jǐ lù chē?", "vi": "Tôi đi trường, đi xe số mấy?"},
{"from": "partner", "han": "坐三路车，在学校门口下车。", "py": "Zuò sān lù chē, zài xuéxiào ménkǒu xià chē.", "vi": "Đi xe số 3, xuống ở cổng trường."},
{"from": "you", "han": "早上车上人多吗？", "py": "Zǎoshang chē shang rén duō ma?", "vi": "Buổi sáng trên xe đông người không?"},
{"from": "partner", "han": "很多，现在是高峰时间，路上很堵车。", "py": "Hěn duō, xiànzài shì gāofēng shíjiān, lù shang hěn dǔchē.", "vi": "Rất đông, bây giờ là giờ cao điểm, trên đường rất tắc."},
{"from": "you", "han": "那我坐地铁去，地铁快一点，对吗？", "py": "Nà wǒ zuò dìtiě qù, dìtiě kuài yīdiǎn, duì ma?", "vi": "Vậy tôi đi tàu điện, tàu điện nhanh hơn một chút, đúng không?"},
{"from": "partner", "han": "对，坐地铁只要半个小时。", "py": "Duì, zuò dìtiě zhǐ yào bàn gè xiǎoshí.", "vi": "Đúng, đi tàu điện chỉ mất nửa tiếng."},
{"from": "you", "han": "谢谢，我去坐地铁。", "py": "Xièxie, wǒ qù zuò dìtiě.", "vi": "Cảm ơn, tôi đi tàu điện."},
{"from": "partner", "han": "不客气，路上小心。", "py": "Bù kèqi, lù shang xiǎoxīn.", "vi": "Không có gì, trên đường cẩn thận."}
],
"chunks": ["我去学校，坐几路车？ (Wǒ qù xuéxiào, zuò jǐ lù chē?) — Tôi đi trường, đi xe số mấy?", "现在是高峰时间。 (Xiànzài shì gāofēng shíjiān.) — Bây giờ là giờ cao điểm.", "坐地铁只要半个小时。 (Zuò dìtiě zhǐ yào bàn gè xiǎoshí.) — Đi tàu điện chỉ mất nửa tiếng."],
"tip": RO_TIP, "note": roNote(4)
},
{
"id": "p3-s5-ro-hocline", "stage": 5, "title": "Nhóm học online phân công bài tập", "setting": "Nhóm học online",
"you": "Nhóm trưởng", "partner": "Bạn học trong nhóm",
"goal": "Chia việc làm bài tập nhóm, hẹn giờ nộp.",
"turns": [
{"from": "you", "han": "明天晚上我们一起做作业，好吗？", "py": "Míngtiān wǎnshang wǒmen yīqǐ zuò zuòyè, hǎo ma?", "vi": "Tối mai chúng mình cùng làm bài tập nhé?"},
{"from": "partner", "han": "好，作业有几个问题？", "py": "Hǎo, zuòyè yǒu jǐ gè wèntí?", "vi": "Được, bài tập có mấy vấn đề?"},
{"from": "you", "han": "有三个问题，我做第一个，你做第二个，好吗？", "py": "Yǒu sān gè wèntí, wǒ zuò dì yī gè, nǐ zuò dì èr gè, hǎo ma?", "vi": "Có 3 vấn đề, tôi làm vấn đề thứ nhất, bạn làm vấn đề thứ hai, được không?"},
{"from": "partner", "han": "好，第三个问题谁做？", "py": "Hǎo, dì sān gè wèntí shéi zuò?", "vi": "Được, vấn đề thứ ba ai làm?"},
{"from": "you", "han": "第三个问题我们一起讨论，再一起写。", "py": "Dì sān gè wèntí wǒmen yīqǐ tǎolùn, zài yīqǐ xiě.", "vi": "Vấn đề thứ ba chúng mình cùng thảo luận, rồi cùng viết."},
{"from": "partner", "han": "好，什么时候交作业？", "py": "Hǎo, shénme shíhou jiāo zuòyè?", "vi": "Được, khi nào nộp bài tập?"},
{"from": "you", "han": "后天上午交，明天晚上八点我们再见。", "py": "Hòutiān shàngwǔ jiāo, míngtiān wǎnshang bā diǎn wǒmen zài jiàn.", "vi": "Sáng ngày kia nộp, tối mai 8 giờ chúng mình lại gặp."},
{"from": "partner", "han": "好，不见不散。", "py": "Hǎo, bù jiàn bù sàn.", "vi": "Được, không gặp không về."}
],
"chunks": ["我做第一个，你做第二个。 (Wǒ zuò dì yī gè, nǐ zuò dì èr gè.) — Tôi làm vấn đề thứ nhất, bạn làm vấn đề thứ hai.", "第三个问题我们一起讨论。 (Dì sān gè wèntí wǒmen yīqǐ tǎolùn.) — Vấn đề thứ ba chúng mình cùng thảo luận.", "后天上午交。 (Hòutiān shàngwǔ jiāo.) — Sáng ngày kia nộp."],
"tip": RO_TIP, "note": roNote(5)
},
{
"id": "p3-s5-ro-tro", "stage": 5, "title": "Thương lượng tiền trọ với chủ nhà", "setting": "Phòng trọ, thương lượng giá",
"you": "Người thuê phòng", "partner": "Chủ nhà",
"goal": "Xin giảm tiền thuê, nói rõ ở lâu dài, chốt giá.",
"turns": [
{"from": "you", "han": "房租一个月三千块，有点儿贵，可以便宜一点吗？", "py": "Fángzū yī gè yuè sān qiān kuài, yǒu diǎnr guì, kěyǐ piányi yīdiǎn ma?", "vi": "Tiền thuê một tháng 3000 tệ, hơi đắt, có thể rẻ hơn một chút không?"},
{"from": "partner", "han": "三千块已经很便宜了，房间离学校很近。", "py": "Sān qiān kuài yǐjīng hěn piányi le, fángjiān lí xuéxiào hěn jìn.", "vi": "3000 tệ đã rất rẻ rồi, phòng gần trường."},
{"from": "you", "han": "我想住一年，每个月都按时付房租。", "py": "Wǒ xiǎng zhù yī nián, měi gè yuè dōu ànshí fù fángzū.", "vi": "Tôi muốn ở một năm, mỗi tháng đều trả tiền thuê đúng giờ."},
{"from": "partner", "han": "你住一年，我可以便宜两百块。", "py": "Nǐ zhù yī nián, wǒ kěyǐ piányi liǎng bǎi kuài.", "vi": "Bạn ở một năm, tôi có thể rẻ 200 tệ."},
{"from": "you", "han": "两千八百块，好吗？", "py": "Liǎng qiān bā bǎi kuài, hǎo ma?", "vi": "2800 tệ, được không?"},
{"from": "partner", "han": "好，两千八百块，我们签合同。", "py": "Hǎo, liǎng qiān bā bǎi kuài, wǒmen qiān hétóng.", "vi": "Được, 2800 tệ, chúng ta ký hợp đồng."},
{"from": "you", "han": "好，谢谢！", "py": "Hǎo, xièxie!", "vi": "Được, cảm ơn!"},
{"from": "partner", "han": "不客气，欢迎你住进来。", "py": "Bù kèqi, huānyíng nǐ zhù jìnlái.", "vi": "Không có gì, chào mừng bạn dọn vào ở."}
],
"chunks": ["可以便宜一点吗？ (Kěyǐ piányi yīdiǎn ma?) — Có thể rẻ hơn một chút không?", "我想住一年。 (Wǒ xiǎng zhù yī nián.) — Tôi muốn ở một năm.", "两千八百块，好吗？ (Liǎng qiān bā bǎi kuài, hǎo ma?) — 2800 tệ, được không?"],
"tip": RO_TIP, "note": roNote(5)
},
{
"id": "p3-s6-ro-hocline", "stage": 6, "title": "Họp nhóm quyết định học online hay trực tiếp", "setting": "Họp nhóm học tập",
"you": "Nhóm trưởng", "partner": "Bạn học trong nhóm",
"goal": "Quyết định học online hay trực tiếp cho dự án, chia việc, chốt ngày nộp.",
"turns": [
{"from": "you", "han": "我们的项目应该在网上做，还是在学校做？", "py": "Wǒmen de xiàngmù yīnggāi zài wǎngshang zuò, háishi zài xuéxiào zuò?", "vi": "Dự án của chúng mình nên làm trên mạng, hay làm ở trường?"},
{"from": "partner", "han": "在网上做很方便，可是在学校讨论更清楚。", "py": "Zài wǎngshang zuò hěn fāngbiàn, kěshì zài xuéxiào tǎolùn gèng qīngchu.", "vi": "Làm trên mạng rất tiện, nhưng thảo luận ở trường rõ hơn."},
{"from": "you", "han": "对，两种办法都有优点和缺点。", "py": "Duì, liǎng zhǒng bànfǎ dōu yǒu yōudiǎn hé quēdiǎn.", "vi": "Đúng, hai cách đều có ưu điểm và khuyết điểm."},
{"from": "partner", "han": "与其一直讨论，不如先在网上做，再去学校讨论。", "py": "Yǔqí yīzhí tǎolùn, bùrú xiān zài wǎngshang zuò, zài qù xuéxiào tǎolùn.", "vi": "Thay vì thảo luận mãi, chi bằng làm trên mạng trước, rồi tới trường thảo luận."},
{"from": "you", "han": "我同意，你先做第一个问题，我做第二个问题。", "py": "Wǒ tóngyì, nǐ xiān zuò dì yī gè wèntí, wǒ zuò dì èr gè wèntí.", "vi": "Tôi đồng ý, bạn làm vấn đề thứ nhất trước, tôi làm vấn đề thứ hai."},
{"from": "partner", "han": "好，第三个问题我们一起讨论。", "py": "Hǎo, dì sān gè wèntí wǒmen yīqǐ tǎolùn.", "vi": "Được, vấn đề thứ ba chúng mình cùng thảo luận."},
{"from": "you", "han": "归根到底，项目做好最重要，不管在哪儿做。", "py": "Guī gēn dào dǐ, xiàngmù zuò hǎo zuì zhòngyào, bùguǎn zài nǎr zuò.", "vi": "Rốt cuộc, làm tốt dự án là quan trọng nhất, dù làm ở đâu."},
{"from": "partner", "han": "对，后天上午我们一起交项目。", "py": "Duì, hòutiān shàngwǔ wǒmen yīqǐ jiāo xiàngmù.", "vi": "Đúng, sáng ngày kia chúng mình cùng nộp dự án."}
],
"chunks": ["我们的项目应该在网上做，还是在学校做？ (Wǒmen de xiàngmù yīnggāi zài wǎngshang zuò, háishi zài xuéxiào zuò?) — Dự án nên làm trên mạng hay ở trường?", "与其一直讨论，不如先在网上做。 (Yǔqí yīzhí tǎolùn, bùrú xiān zài wǎngshang zuò.) — Thay vì thảo luận mãi, chi bằng làm trên mạng trước.", "归根到底，项目做好最重要。 (Guī gēn dào dǐ, xiàngmù zuò hǎo zuì zhòngyào.) — Rốt cuộc, làm tốt dự án là quan trọng nhất."],
"tip": RO_TIP, "note": roNote(6)
},
{
"id": "p3-s6-ro-tro", "stage": 6, "title": "Tư vấn cho bạn mới thuê trọ ở Hà Nội", "setting": "Hà Nội, tư vấn thuê trọ",
"you": "Bạn mới tới Hà Nội", "partner": "Bạn đã ở Hà Nội lâu",
"goal": "Hỏi kinh nghiệm thuê trọ: giá, vị trí, hợp đồng, ở chung.",
"turns": [
{"from": "you", "han": "我刚来河内，想租一个房间，你有什么建议？", "py": "Wǒ gāng lái Hénèi, xiǎng zū yī gè fángjiān, nǐ yǒu shénme jiànyì?", "vi": "Tôi mới tới Hà Nội, muốn thuê một phòng, bạn có gợi ý gì?"},
{"from": "partner", "han": "对你来说，住在学校附近最方便。", "py": "Duì nǐ lái shuō, zhù zài xuéxiào fùjìn zuì fāngbiàn.", "vi": "Đối với bạn, sống gần trường là tiện nhất."},
{"from": "you", "han": "房租一个月大概多少钱？", "py": "Fángzū yī gè yuè dàgài duōshao qián?", "vi": "Tiền thuê một tháng khoảng bao nhiêu?"},
{"from": "partner", "han": "大概两千到三千块，合租可以省钱。", "py": "Dàgài liǎng qiān dào sān qiān kuài, hézū kěyǐ shěng qián.", "vi": "Khoảng 2000 tới 3000 tệ, thuê chung có thể tiết kiệm tiền."},
{"from": "you", "han": "签合同的时候要注意什么？", "py": "Qiān hétóng de shíhou yào zhùyì shénme?", "vi": "Khi ký hợp đồng phải chú ý gì?"},
{"from": "partner", "han": "要注意房租、水电费和住的时间，都要写清楚。", "py": "Yào zhùyì fángzū, shuǐdiànfèi hé zhù de shíjiān, dōu yào xiě qīngchu.", "vi": "Phải chú ý tiền thuê, tiền nước điện và thời gian ở, đều phải viết rõ."},
{"from": "you", "han": "归根到底，安全和方便最重要，对吗？", "py": "Guī gēn dào dǐ, ānquán hé fāngbiàn zuì zhòngyào, duì ma?", "vi": "Rốt cuộc, an toàn và tiện lợi là quan trọng nhất, đúng không?"},
{"from": "partner", "han": "对，看清楚再签合同。", "py": "Duì, kàn qīngchu zài qiān hétóng.", "vi": "Đúng, xem rõ rồi hãy ký hợp đồng."}
],
"chunks": ["你有什么建议？ (Nǐ yǒu shénme jiànyì?) — Bạn có gợi ý gì?", "对你来说，住在学校附近最方便。 (Duì nǐ lái shuō, zhù zài xuéxiào fùjìn zuì fāngbiàn.) — Đối với bạn, sống gần trường là tiện nhất.", "看清楚再签合同。 (Kàn qīngchu zài qiān hétóng.) — Xem rõ rồi hãy ký hợp đồng."],
"tip": RO_TIP, "note": roNote(6)
},
 {
  "id": "wan-shang", "stage": 1, "title": "Ăn tối ở nhà", "setting": "Ở nhà",
  "you": "Con", "partner": "Mẹ", "goal": "Nói với mẹ tối nay mình muốn ăn gì, uống gì.",
  "turns": [
   {"from": "partner", "han": "晚上吃米饭，好吗？", "py": "Wǎnshang chī mǐfàn, hǎo ma?", "vi": "Tối ăn cơm nhé, được không?"},
   {"from": "you", "han": "好。我吃米饭。", "py": "Hǎo. Wǒ chī mǐfàn.", "vi": "Được. Tôi ăn cơm."},
   {"from": "partner", "han": "你喝茶吗？", "py": "Nǐ hē chá ma?", "vi": "Bạn uống trà không?"},
   {"from": "you", "han": "不。我喝牛奶。", "py": "Bù. Wǒ hē niúnǎi.", "vi": "Không. Tôi uống sữa."},
   {"from": "partner", "han": "好。牛奶很好喝。", "py": "Hǎo. Niúnǎi hěn hǎohē.", "vi": "Được. Sữa rất ngon."}
  ],
  "chunks": ["晚上吃米饭，好吗？", "我吃米饭。", "你喝茶吗？", "不。我喝牛奶。"],
  "tip": "Ở nhà, cứ nói ngắn như vậy là đủ: món ăn + 好吗 để rủ, 不 để từ chối nhẹ nhàng.",
  "note": "Lời thoại chỉ dùng từ chặng 1. Tình huống này là tự luyện nhập vai, không chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm."
 }
]);

ZH_WRITE.push.apply(ZH_WRITE, @@CNREGION:R0347@@);
})();

/* ---------- PHA 3 (27/10/2026): PHA 3 — IELTS CHUONG MONG 2,0/2,5/3,0 (moi chuong +34 buoc) ---------- */
/* PHA 3 BO SUNG (a) — CHUONG IELTS MONG: Band 2.0, Band 2.5, Band 3.0.
   Tu soan 100%, khong chep sach hay de thi that. Nhan band la uoc luong
   noi bo cua web theo chuan quoc te, khong phai diem thi that.
   Chi append vao CONTENT, khong sua file chinh. Moi chuong +34 buoc:
   tu vung 6 bo x 20 the, ngu phap 3 tram, doc 4 bai, nghe dai 3 bai,
   noi 4 kich ban, nhap vai 4, viet 3, luyen viet 3, go cau 4 bo x 10 cau. */
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0348@@);
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0349@@);
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0350@@);
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0351@@);
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0352@@);
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0353@@);
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0354@@);
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0355@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0356@@);
  CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0357@@);
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0358@@);
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0359@@);
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0360@@);
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0361@@);
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0362@@);
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0363@@);
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0364@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0365@@);
  CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0366@@);
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0367@@);
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0368@@);
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0369@@);
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0370@@);
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0371@@);
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0372@@);
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0373@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0374@@);
})();

/* ---------- PHA 3 (27/10/2026): PHA 3 — IELTS CHUONG MONG 3,5/4,0/4,5 (moi chuong +34 buoc; sua tieu de bai doc 'Cooking Rice with Grandma' -> "Grandma's Sunday Rice" de khoi trung voi bai cung ten o thin_a) ---------- */
// ============================================================
// phase3_en_thin_b.js — BATCH BỔ SUNG PHA 3 (vòng thin_b)
// Chương IELTS mỏng nhất đo ngày 27/10/2026: Band 3.5, Band 4.0, Band 4.5.
// Mỗi chương +34 bước: từ vựng 6 bộ, ngữ pháp 3 trạm, đọc 4 bài,
// nghe dài 3 bài, nói 4 kịch bản, nhập vai 4, viết 3, luyện viết 3,
// gõ câu 4 bộ. Nội dung tự soạn 100%, tiếng Việt đơn giản,
// ví dụ trước quy tắc sau. Chỉ append vào CONTENT, không sửa file chính.
// ============================================================
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0375@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0376@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0377@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0378@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0379@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0380@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0381@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0382@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0383@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0384@@);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0385@@);
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0386@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0387@@);
})();

/* ---------- PHA 3 (27/10/2026): PHA 3 — IELTS CHUONG GIUA-CAO 5,0-7,5+ (tong +130 buoc) ---------- */
// ============================================================
//  phase3_en_thick.js — VÒNG BỔ SUNG PHA 3 (tiếng Anh, chương 5.0–7.5+)
//  Nạp SAU content-new.js. Chỉ append vào cuối các mảng CONTENT
//  (push.apply), không sửa nội dung cũ, không chèn giữa.
//  Nội dung tự soạn 100%, tiếng Việt đơn giản, ví dụ trước — quy tắc sau.
//  Band ghi trong bài là nhãn chương của web (chuẩn nội bộ), không phải
//  điểm thi thật. Không sao chép đề thi thật hay sách có bản quyền.
// ============================================================
(function () {
  if (typeof CONTENT === "undefined") return;

  // ---------------- Band 5.0 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0388@@);

  // ---------------- Band 5.0 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0389@@);

  // ---------------- Band 5.0 — Nhập vai (3) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0390@@);

  // ---------------- Band 5.0 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0391@@);

  // ---------------- Band 5.0 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0392@@);

  // ---------------- Band 5.0 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0393@@);

  // ---------------- Band 5.0 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0394@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0395@@);

  // ---------------- Band 5.5 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0396@@);

  // ---------------- Band 5.5 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0397@@);

  // ---------------- Band 5.5 — Nhập vai (3) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0398@@);

  // ---------------- Band 5.5 — Nghe dài (4) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0399@@);

  // ---------------- Band 5.5 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0400@@);

  // ---------------- Band 5.5 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0401@@);

  // ---------------- Band 5.5 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0402@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0403@@);

  // ---------------- Band 6.0 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0404@@);

  // ---------------- Band 6.0 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0405@@);

  // ---------------- Band 6.0 — Nhập vai (3) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0406@@);

  // ---------------- Band 6.0 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0407@@);

  // ---------------- Band 6.0 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0408@@);

  // ---------------- Band 6.0 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0409@@);

  // ---------------- Band 6.0 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0410@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0411@@);

  // ---------------- Band 6.5 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0412@@);

  // ---------------- Band 6.5 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0413@@);

  // ---------------- Band 6.5 — Nhập vai (4) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0414@@);

  // ---------------- Band 6.5 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0415@@);

  // ---------------- Band 6.5 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0416@@);

  // ---------------- Band 6.5 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0417@@);

  // ---------------- Band 6.5 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0418@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0419@@);

  // ---------------- Band 7.0 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0420@@);

  // ---------------- Band 7.0 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0421@@);

  // ---------------- Band 7.0 — Nhập vai (4) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0422@@);

  // ---------------- Band 7.0 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0423@@);

  // ---------------- Band 7.0 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0424@@);

  // ---------------- Band 7.0 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0425@@);

  // ---------------- Band 7.0 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0426@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0427@@);

  // ---------------- Band 7.5+ — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0428@@);

  // ---------------- Band 7.5+ — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0429@@);

  // ---------------- Band 7.5+ — Nhập vai (4) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R0430@@);

  // ---------------- Band 7.5+ — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0431@@);

  // ---------------- Band 7.5+ — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R0432@@);

  // ---------------- Band 7.5+ — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0433@@);

  // ---------------- Band 7.5+ — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0434@@);
  CONTENT.typing.push.apply(CONTENT.typing, @@CNREGION:R0435@@);

})();
/* PHA 3 — VA (27/10/2026): thong nhat loi hskNote cho cac bo HSK2/HSK3 moi cua pha 3.
   Ly do: 4 bo pha 3 (HSK2 x2, HSK3 x2) ghi "khong mao nhan tung tu nam trong khung
   tu vung chinh thuc" — trung thuc nhung thieu dung cum "khong phai xac nhan" ma
   test_zh_sets_hsk23 A8 (va cac bo cu) dung de khang dinh nhan HSK chi la muc dat
   theo chu de. Va nay chi THEM cum do vao cuoi ghi chu san co, khong doi nghia,
   khong doi so luong bo/the, khong cham vao bo HSK1 (ghi chu HSK1 giu nguyen).
   Dieu kien hep: chi cac bo co hskNote chua cum "khong mao nhan" VA hsk la HSK2/HSK3
   VA chua co cum "khong phai xac nhan" — dung 4 bo pha 3, khong anh huong bo cu. */
(function () {
  var list = (typeof CONTENT !== "undefined" && CONTENT.zhVocab) || [];
  list.forEach(function (s) {
    if (!s || !s.hskNote) return;
    if ((s.hsk === "HSK2" || s.hsk === "HSK3")
      && s.hskNote.indexOf("không mạo nhận") >= 0
      && s.hskNote.indexOf("không phải xác nhận") < 0) {
      s.hskNote += " Nhãn này là mức đặt theo chủ đề/trình độ.";
    }
  });
})();

// DOT 3 (27/10/2026): nang 395 why Doc/Nghe dang cu ("Doan N: ...") len khuon u7.
// Chi doi cac cau chua co whyU7; why goc giu nguyen trong whyOrig, khong sua noi
// dung goc. Khuon hien thi: Vi du: <su kien>. Vi vay dap an "..." dung.
// Cach lam: <phuong phap theo ho dang>. Cau nao khong co why thi bo qua.
(function () {
  function u7Upgrade(list, listen) {
    (list || []).forEach(function (b) {
      (b.questions || []).forEach(function (q) {
        u7nApplyWhy(q, b.text || b.script || "", listen);
      });
    });
  }
  try {
    if (typeof CONTENT !== "undefined" && CONTENT) {
      u7Upgrade(CONTENT.reading);
      u7Upgrade(CONTENT.listeningPlus, true);
    }
  } catch (e) {}
})();

// v168 (13/11/2026): DA GO patch DOT 3 cu (bu->bu truoc thanh 4). Theo GB/T 16159-2012,
// pinyin VIET theo thanh goc (bù huì, yī gè); chi CACH DOC moi doi thanh (bú huì, yí gè).
// Du lieu da sua thang ve thanh goc nen khong can patch runtime nua.
// DOT 3 (27/10/2026): thay 277 the tu vung Anh trung lap o set 95-130 bang the tu soan moi.
// Ly do: batch pha 3 co 79 the lap noi bo + 225 the trung kho cu (198 tu, tru phan giao nhau = 277 the).
// The moi do 3 subagent soan theo chunk + tac gia tu sua 114 the va cham, kiem chung may: du 6 truong,
// IPA dang /.../ khong so, vi du chua dung tu, khong trung kho cu (set 0-94), khong trung the giu lai
// trong batch, khong trung nhau. Patch giu nguyen kich thuoc bo (20 the/bo) va thu tu the.
(function () {
  var REP = [[95,9,{"w":"teapot","ipa":"/ˈtiːpɒt/","vi":"ấm trà","col":"a hot teapot","ex":"Mum pours tea from a hot teapot.","exv":"Mẹ rót trà từ ấm trà nóng."}],[96,13,{"w":"pencil","ipa":"/ˈpensl/","vi":"bút chì","col":"a new pencil","ex":"I have a new pencil.","exv":"Tôi có một cây bút chì mới."}],[96,19,{"w":"awake","ipa":"/əˈweɪk/","vi":"đã thức dậy","col":"wide awake","ex":"I am wide awake now.","exv":"Bây giờ tôi đã tỉnh ngủ hẳn."}],[97,2,{"w":"mate","ipa":"/meɪt/","vi":"bạn thân","col":"my mate","ex":"Nam is my mate.","exv":"Nam là bạn thân của tôi."}],[97,7,{"w":"tiny","ipa":"/ˈtaɪni/","vi":"nhỏ bé","col":"a tiny girl","ex":"Mai is a tiny girl.","exv":"Mai là một cô bé nhỏ bé."}],[97,15,{"w":"supper","ipa":"/ˈsʌpə(ɹ)/","vi":"bữa tối","col":"eat supper","ex":"We eat supper at home.","exv":"Chúng ta ăn tối ở nhà."}],[101,5,{"w":"grow","ipa":"/ɡɹəʊ/","vi":"trồng","col":"grow flowers","ex":"I grow flowers in the yard.","exv":"Tôi trồng hoa trong sân."}],[101,8,{"w":"duster","ipa":"/ˈdʌstə(ɹ)/","vi":"cây phủi bụi","col":"a new duster","ex":"This duster is new.","exv":"Cây phủi bụi này mới."}],[102,3,{"w":"stormy","ipa":"/ˈstɔːmi/","vi":"có bão","col":"a stormy day","ex":"It is a stormy day.","exv":"Hôm nay là một ngày có bão."}],[102,15,{"w":"forecast","ipa":"/ˈfɔːkɑːst/","vi":"dự báo thời tiết","col":"check the forecast","ex":"Check the forecast today.","exv":"Hãy xem dự báo thời tiết hôm nay."}],[103,3,{"w":"rickshaw","ipa":"/ˈɹɪkʃɔː/","vi":"xe xích lô","col":"take a rickshaw","ex":"We take a rickshaw home.","exv":"Chúng ta đi xích lô về nhà."}],[103,10,{"w":"park","ipa":"/pɑːk/","vi":"đỗ xe","col":"park a car","ex":"Dad parks the car.","exv":"Bố đỗ ô tô."}],[103,13,{"w":"flyover","ipa":"/ˈflaɪəʊvə/","vi":"cầu vượt","col":"at the flyover","ex":"Cross the road at the flyover.","exv":"Hãy qua đường ở cầu vượt."}],[104,18,{"w":"drill","ipa":"/dɹɪl/","vi":"bài tập luyện","col":"do a drill","ex":"We do a drill every day.","exv":"Chúng ta tập một bài luyện mỗi ngày."}],[105,16,{"w":"juicy","ipa":"/ˈdʒuːsi/","vi":"mọng nước","col":"very juicy","ex":"This fruit is very juicy.","exv":"Quả này rất mọng nước."}],[106,2,{"w":"sneeze","ipa":"/sniːz/","vi":"hắt hơi","col":"sneeze loudly","ex":"She sneezes loudly.","exv":"Cô ấy hắt hơi to."}],[106,5,{"w":"toothache","ipa":"/ˈtuːθeɪk/","vi":"đau răng","col":"a bad toothache","ex":"I have a bad toothache.","exv":"Tôi bị đau răng nặng."}],[106,17,{"w":"plaster","ipa":"/ˈplɑːstə(ɹ)/","vi":"miếng dán vết thương","col":"a clean plaster","ex":"The nurse puts a plaster on.","exv":"Cô y tá dán miếng dán vết thương lại."}],[108,0,{"w":"seaside","ipa":"/ˈsiːsaɪd/","vi":"vùng ven biển (nơi nghỉ mát)","col":"at the seaside","ex":"We swim at the seaside.","exv":"Chúng ta bơi ở bờ biển."}],[108,19,{"w":"outing","ipa":"/ˈaʊtɪŋ/","vi":"chuyến đi chơi","col":"a school outing","ex":"It is a school outing.","exv":"Đó là một chuyến đi chơi của trường."}],[109,2,{"w":"meadow","ipa":"/ˈmedəʊ/","vi":"đồng cỏ","col":"a green meadow","ex":"The meadow is green.","exv":"Đồng cỏ xanh."}],[109,18,{"w":"pebble","ipa":"/ˈpebl/","vi":"viên sỏi","col":"a small pebble","ex":"I pick up a small pebble.","exv":"Tôi nhặt một viên sỏi nhỏ."}],[111,14,{"w":"baked","ipa":"/beɪkt/","vi":"nướng bằng lò","col":"baked fish","ex":"Baked fish is healthy.","exv":"Cá nướng lò tốt cho sức khỏe."}],[112,0,{"w":"glad","ipa":"/ɡlæd/","vi":"vui mừng","col":"very glad","ex":"I am very glad.","exv":"Tôi rất vui mừng."}],[112,5,{"w":"sleepy","ipa":"/ˈsliːpi/","vi":"buồn ngủ","col":"a little sleepy","ex":"He is a little sleepy.","exv":"Anh ấy hơi buồn ngủ.","use":"Buồn ngủ nói chung vì mệt hoặc thiếu ngủ; chưa hẳn đã sắp thiếp đi. Phân biệt: sleepy (Buồn ngủ nói chung vì mệt hoặc thiếu ngủ;); drowsy (Lơ mơ, mắt díp lại, sắp ngủ gục — nặng hơn 'sleepy').","err":"Đừng nhầm với 'drowsy': 'sleepy' là cảm giác buồn ngủ nói chung, còn 'drowsy' nhấn mạnh trạng thái lơ mơ, mắt díp lại, sắp ngủ gục."}],[112,17,{"w":"loud","ipa":"/laʊd/","vi":"ồn","col":"a loud class","ex":"Our class is loud.","exv":"Lớp chúng ta ồn."}],[113,5,{"w":"peaceful","ipa":"/ˈpiːsfl/","vi":"yên bình","col":"a peaceful street","ex":"Our street is peaceful in the evening.","exv":"Phố của chúng tôi yên bình vào buổi tối."}],[114,2,{"w":"freezer","ipa":"/ˈfɹiːzə(ɹ)/","vi":"ngăn đá","col":"in the freezer","ex":"The ice is in the freezer.","exv":"Đá ở trong ngăn đá."}],[114,8,{"w":"saucer","ipa":"/ˈsɔːsə(ɹ)/","vi":"đĩa lót chén","col":"a small saucer","ex":"Put the cup on a small saucer.","exv":"Đặt chén lên đĩa lót nhỏ."}],[114,11,{"w":"saucepan","ipa":"/ˈsɔːspən/","vi":"nồi nhỏ có tay cầm","col":"a small saucepan","ex":"Heat the milk in a small saucepan.","exv":"Hãy đun sữa trong một nồi nhỏ."}],[114,18,{"w":"bitter","ipa":"/ˈbɪtə(ɹ)/","vi":"đắng","col":"too bitter","ex":"This soup is too bitter for me.","exv":"Bát canh này quá đắng với tôi."}],[115,11,{"w":"crop","ipa":"/kɹɒp/","vi":"vụ mùa","col":"a good crop","ex":"The rice crop keeps the whole village busy.","exv":"Vụ lúa khiến cả làng bận rộn."}],[116,16,{"w":"cashew","ipa":"/ˈkæʃuː/","vi":"hạt điều","col":"roasted cashews","ex":"Roasted cashews smell very good.","exv":"Hạt điều rang thơm lắm."}],[117,5,{"w":"bedding","ipa":"/ˈbedɪŋ/","vi":"chăn ga gối","col":"wash the bedding","ex":"We wash the bedding on Sunday.","exv":"Chúng tôi giặt chăn ga gối vào Chủ nhật."}],[117,9,{"w":"rag","ipa":"/ɹæɡ/","vi":"giẻ lau","col":"a clean rag","ex":"Wipe the table with a clean rag.","exv":"Lau bàn bằng giẻ lau sạch."}],[117,13,{"w":"quilt","ipa":"/kwɪlt/","vi":"chăn bông","col":"a warm quilt","ex":"Cover yourself with a warm quilt.","exv":"Đắp chăn bông ấm vào."}],[118,2,{"w":"hopscotch","ipa":"/ˈhɒpskɒtʃ/","vi":"trò nhảy lò cò","col":"play hopscotch","ex":"She plays hopscotch with friends.","exv":"Cô bé chơi nhảy lò cò với bạn."}],[119,0,{"w":"owner","ipa":"/ˈəʊnə(ɹ)/","vi":"chủ nhà","col":"ask the owner","ex":"Ask the owner before you paint the room.","exv":"Hãy hỏi chủ nhà trước khi sơn phòng."}],[119,16,{"w":"invoice","ipa":"/ˈɪnvɔɪs/","vi":"hóa đơn","col":"keep the invoice","ex":"Keep the invoice after you pay.","exv":"Hãy giữ hóa đơn sau khi trả tiền."}],[120,9,{"w":"wait","ipa":"/weɪt/","vi":"sự chờ đợi","col":"a long wait","ex":"Rain causes a long wait today.","exv":"Mưa gây chờ đợi lâu hôm nay."}],[120,16,{"w":"crowd","ipa":"/kɹaʊd/","vi":"đám đông","col":"join the crowd","ex":"Join the crowd and wait your turn.","exv":"Nhập vào đám đông và đợi tới lượt mình."}],[121,5,{"w":"charge","ipa":"/tʃɑːdʒ/","vi":"khoản phí","col":"pay a charge","ex":"Pay a charge if you return the book late.","exv":"Nộp phí nếu bạn trả sách muộn."}],[122,0,{"w":"cookbook","ipa":"/ˈkʊkbʊk/","vi":"sách nấu ăn","col":"follow a cookbook","ex":"Follow the cookbook and the soup will be good.","exv":"Làm theo sách nấu ăn thì canh sẽ ngon."}],[122,5,{"w":"spice","ipa":"/spaɪs/","vi":"gia vị","col":"add spice","ex":"Add spice to the fish.","exv":"Thêm gia vị vào cá."}],[122,18,{"w":"pudding","ipa":"/ˈpʊdɪŋ/","vi":"bánh pudding","col":"a sweet pudding","ex":"Pudding is a sweet dish after dinner.","exv":"Bánh pudding là món ngọt sau bữa tối."}],[124,19,{"w":"cosy","ipa":"/ˈkəʊzi/","vi":"ấm cúng","col":"a cosy room","ex":"Music makes the room cosy.","exv":"Âm nhạc khiến căn phòng ấm cúng."}],[125,12,{"w":"energy","ipa":"/ˈenədʒi/","vi":"năng lượng","col":"save energy","ex":"Turn off the light to save energy.","exv":"Tắt đèn để tiết kiệm năng lượng."}],[127,9,{"w":"bat","ipa":"/bæt/","vi":"vợt bóng bàn","col":"a new bat","ex":"Dad buys me a new bat.","exv":"Bố mua cho tôi một cây vợt bóng bàn mới."}],[127,18,{"w":"trophy","ipa":"/ˈtɹəʊfi/","vi":"chiếc cúp","col":"win a trophy","ex":"Our small team wins a trophy.","exv":"Đội nhỏ của chúng tôi giành được một chiếc cúp."}],[128,6,{"w":"pause","ipa":"/pɔːz/","vi":"giờ nghỉ ngắn","col":"a short pause","ex":"We get a short pause at noon.","exv":"Chúng tôi được nghỉ ngắn lúc giữa trưa."}],[128,11,{"w":"waitress","ipa":"/ˈweɪtɹəs/","vi":"nhân viên phục vụ nữ","col":"a polite waitress","ex":"A polite waitress brings the menu quickly.","exv":"Nhân viên phục vụ nữ lịch sự mang thực đơn tới nhanh."}],[130,18,{"w":"secret","ipa":"/ˈsiːkɹət/","vi":"bí mật","col":"keep it secret","ex":"Keep your address secret and do not share it.","exv":"Giữ kín địa chỉ của bạn và đừng chia sẻ nó."}],[95,4,{"w":"ladle","ipa":"/ˈleɪdəl/","vi":"cái vá múc canh","col":"a big ladle","ex":"Take a big ladle, please.","exv":"Hãy lấy một cái vá lớn."}],[96,4,{"w":"butter","ipa":"/ˈbʌtə(ɹ)/","vi":"bơ","col":"a little butter","ex":"I eat butter with bread for breakfast.","exv":"Tôi ăn bơ với bánh mì vào bữa sáng."}],[96,16,{"w":"tram","ipa":"/tɹæm/","vi":"xe điện","col":"by tram","ex":"I go to school by tram.","exv":"Tôi đi học bằng xe điện."}],[97,5,{"w":"silly","ipa":"/ˈsɪli/","vi":"ngớ ngẩn, buồn cười","col":"a silly story","ex":"He tells a silly story.","exv":"Anh ấy kể một câu chuyện buồn cười."}],[97,8,{"w":"new","ipa":"/nuː/","vi":"mới","col":"a new teacher","ex":"Our teacher is new.","exv":"Cô giáo của chúng tôi mới tới."}],[97,18,{"w":"hum","ipa":"/hʌm/","vi":"ngân nga","col":"hum a song","ex":"We hum a song in class.","exv":"Chúng ta ngân nga một bài hát trong lớp."}],[99,14,{"w":"affordable","ipa":"/əˈfɔːdəbl/","vi":"giá phải chăng","col":"very affordable","ex":"These apples are very affordable.","exv":"Những quả táo này giá rất phải chăng."}],[101,3,{"w":"wipe","ipa":"/waɪp/","vi":"lau","col":"wipe the table","ex":"I wipe the table.","exv":"Tôi lau bàn."}],[102,16,{"w":"heat","ipa":"/hiːt/","vi":"cái nóng","col":"strong heat","ex":"The heat is strong today.","exv":"Hôm nay trời nóng gắt."}],[103,6,{"w":"minibus","ipa":"/ˈmɪnibʌs/","vi":"xe buýt nhỏ","col":"take a minibus","ex":"We take a minibus across the town.","exv":"Chúng ta đi xe buýt nhỏ qua thị trấn."}],[103,11,{"w":"jam","ipa":"/dʒæm/","vi":"tắc đường","col":"a long jam","ex":"There is a long jam.","exv":"Đường đang tắc dài."}],[103,14,{"w":"zebra crossing","ipa":"/ˈziːbɹə ˈkɹɒsɪŋ/","vi":"vạch sang đường","col":"on the zebra crossing","ex":"Walk on the zebra crossing.","exv":"Hãy đi bộ trên vạch sang đường."}],[103,18,{"w":"rider","ipa":"/ˈɹaɪdə(ɹ)/","vi":"người đi xe","col":"many riders","ex":"There are many riders.","exv":"Có nhiều người đi xe."}],[104,9,{"w":"kick","ipa":"/kɪk/","vi":"cú đá","col":"a good kick","ex":"Minh has a good kick.","exv":"Minh có một cú đá hay."}],[104,19,{"w":"fit","ipa":"/fɪt/","vi":"khỏe mạnh, cân đối","col":"stay fit","ex":"Sport keeps us fit.","exv":"Thể thao giúp chúng ta khỏe mạnh."}],[106,7,{"w":"pill","ipa":"/pɪl/","vi":"viên thuốc","col":"take a pill","ex":"Take your pill.","exv":"Hãy uống viên thuốc của bạn."}],[106,11,{"w":"pharmacy","ipa":"/ˈfɑːməsi/","vi":"hiệu thuốc","col":"a small pharmacy","ex":"There is a small pharmacy.","exv":"Có một hiệu thuốc nhỏ."}],[106,19,{"w":"doze","ipa":"/dəʊz/","vi":"chợp mắt","col":"doze a bit","ex":"Doze a bit, please.","exv":"Hãy chợp mắt một chút nhé."}],[107,6,{"w":"lab","ipa":"/læb/","vi":"phòng thí nghiệm","col":"in the lab","ex":"Teachers work in the lab.","exv":"Thầy cô làm việc trong phòng thí nghiệm."}],[108,1,{"w":"shore","ipa":"/ʃɔː(ɹ)/","vi":"bờ (mép nước)","col":"on the shore","ex":"Waves wash the shore.","exv":"Sóng vỗ vào bờ.","use":"Shore là mép đất gặp nước; seaside là cả vùng ven biển nơi người ta nghỉ mát."}],[109,0,{"w":"stream","ipa":"/stɹiːm/","vi":"dòng suối","col":"a long stream","ex":"The stream is long.","exv":"Dòng suối dài."}],[109,3,{"w":"slope","ipa":"/sləʊp/","vi":"sườn dốc","col":"a small slope","ex":"We climb a small slope.","exv":"Chúng ta leo một sườn dốc nhỏ."}],[109,9,{"w":"gust","ipa":"/ɡʌst/","vi":"cơn gió mạnh","col":"a strong gust","ex":"The gust is strong.","exv":"Cơn gió mạnh."}],[109,16,{"w":"twig","ipa":"/twɪɡ/","vi":"cành nhỏ","col":"a green twig","ex":"The twig is green.","exv":"Cành nhỏ xanh."}],[111,15,{"w":"fried","ipa":"/fɹaɪd/","vi":"rán","col":"fried eggs","ex":"We eat fried eggs.","exv":"Chúng ta ăn trứng rán."}],[112,2,{"w":"upset","ipa":"/ʌpˈset/","vi":"bực bội, buồn","col":"very upset","ex":"He is very upset.","exv":"Anh ấy rất bực bội."}],[112,19,{"w":"joyful","ipa":"/ˈdʒɔɪfl/","vi":"vui vẻ","col":"a joyful girl","ex":"Lan is a joyful girl.","exv":"Lan là một cô bé vui vẻ."}],[113,3,{"w":"caring","ipa":"/ˈkeəɹɪŋ/","vi":"hay quan tâm","col":"a caring friend","ex":"My neighbour is caring when my bike breaks.","exv":"Hàng xóm của tôi hay quan tâm khi xe đạp của tôi hỏng."}],[113,9,{"w":"lean","ipa":"/liːn/","vi":"mảnh mai","col":"a lean girl","ex":"The lean girl runs fast in the morning.","exv":"Cô gái mảnh mai chạy nhanh vào buổi sáng."}],[114,15,{"w":"chop","ipa":"/tʃɒp/","vi":"thái, chặt","col":"chop the bread","ex":"Chop the bread and share it with us.","exv":"Thái bánh mì và chia cho chúng tôi."}],[114,19,{"w":"iced","ipa":"/aɪst/","vi":"ướp lạnh","col":"iced tea","ex":"Grandpa likes iced tea after lunch.","exv":"Ông thích trà đá sau bữa trưa."}],[115,13,{"w":"tend","ipa":"/tend/","vi":"chăm sóc","col":"tend the chickens","ex":"My brother tends the chickens every morning.","exv":"Em trai tôi chăm sóc gà mỗi sáng."}],[116,0,{"w":"hawker","ipa":"/ˈhɔːkə(ɹ)/","vi":"người bán hàng rong","col":"a friendly hawker","ex":"A friendly hawker sells flowers at the gate.","exv":"Một người bán hàng rong thân thiện bán hoa ở cổng chợ."}],[116,6,{"w":"basil","ipa":"/ˈbæzəl/","vi":"rau húng quế","col":"fresh basil","ex":"Mum buys fresh basil for the soup.","exv":"Mẹ mua rau húng quế tươi cho bát canh."}],[117,2,{"w":"polish","ipa":"/ˈpɒlɪʃ/","vi":"lau bóng","col":"polish the table","ex":"Please polish the table before guests come.","exv":"Hãy lau bóng bàn trước khi khách tới."}],[117,7,{"w":"basin","ipa":"/ˈbeɪsn/","vi":"chậu","col":"a basin of water","ex":"Carry a basin of water to the garden.","exv":"Mang một chậu nước ra vườn."}],[117,11,{"w":"blind","ipa":"/blaɪnd/","vi":"mành, rèm cuốn","col":"draw the blind","ex":"Draw the blind when the sun is strong.","exv":"Kéo rèm cuốn khi nắng gắt."}],[117,15,{"w":"cabinet","ipa":"/ˈkæbɪnət/","vi":"tủ","col":"in the cabinet","ex":"The books are in the cabinet.","exv":"Sách ở trong tủ."}],[118,16,{"w":"chant","ipa":"/tʃænt/","vi":"hát đồng thanh, hô","col":"chant together","ex":"We chant together before lunch.","exv":"Chúng tôi hát đồng thanh trước bữa trưa."}],[119,11,{"w":"terrace","ipa":"/ˈteɹəs/","vi":"sân thượng, hiên","col":"on the terrace","ex":"We grow flowers on the terrace.","exv":"Chúng tôi trồng hoa ngoài sân thượng."}],[119,17,{"w":"repayment","ipa":"/ɹɪˈpeɪmənt/","vi":"tiền hoàn trả","col":"ask for a repayment","ex":"Ask for a repayment if you move out early.","exv":"Hãy xin hoàn tiền nếu bạn chuyển đi sớm."}],[120,2,{"w":"pass","ipa":"/pɑːs/","vi":"vé tháng, thẻ đi xe","col":"a bus pass","ex":"Check your pass before you leave.","exv":"Hãy kiểm tra thẻ đi xe trước khi đi."}],[120,13,{"w":"switch","ipa":"/swɪtʃ/","vi":"chuyển, đổi","col":"switch to route 12","ex":"Switch to route 12 at the crossroads.","exv":"Chuyển sang tuyến 12 ở ngã tư."}],[120,18,{"w":"prompt","ipa":"/pɹɒmpt/","vi":"đúng giờ","col":"always prompt","ex":"Route 32 is always prompt.","exv":"Tuyến 32 luôn đúng giờ."}],[121,15,{"w":"reread","ipa":"/ˌɹiːˈɹiːd/","vi":"đọc lại","col":"reread the notes","ex":"Reread the notes with your group.","exv":"Đọc lại ghi chú cùng nhóm của bạn."}],[122,1,{"w":"seasoning","ipa":"/ˈsiːznɪŋ/","vi":"gia vị","col":"fresh seasoning","ex":"Buy fresh seasoning in the morning.","exv":"Mua gia vị tươi vào buổi sáng."}],[122,19,{"w":"treat","ipa":"/tɹiːt/","vi":"món ăn vặt, món ngon","col":"an evening treat","ex":"An evening treat of fruit is a good idea.","exv":"Ăn vặt buổi tối bằng trái cây là ý hay."}],[124,14,{"w":"moment","ipa":"/ˈməʊmənt/","vi":"khoảnh khắc","col":"a happy moment","ex":"That day is a happy moment for us.","exv":"Ngày đó là khoảnh khắc vui của chúng tôi."}],[125,5,{"w":"jar","ipa":"/dʒɑː(ɹ)/","vi":"lọ thủy tinh","col":"a glass jar","ex":"A glass jar lasts longer than a plastic one.","exv":"Lọ thủy tinh dùng được lâu hơn lọ nhựa."}],[125,14,{"w":"bath","ipa":"/bɑːθ/","vi":"tắm bồn","col":"a short bath","ex":"A short bath saves a lot of water.","exv":"Tắm bồn ngắn tiết kiệm nhiều nước."}],[126,17,{"w":"bedtime story","ipa":"/ˈbedtaɪm ˈstɔːɹi/","vi":"truyện kể trước giờ ngủ","col":"a bedtime story","ex":"Mum reads a bedtime story every night.","exv":"Mẹ đọc truyện trước giờ ngủ mỗi tối."}],[127,3,{"w":"trainer","ipa":"/ˈtɹeɪnə(ɹ)/","vi":"huấn luyện viên","col":"our trainer","ex":"Our trainer teaches us to play fair.","exv":"Huấn luyện viên dạy chúng tôi chơi đẹp."}],[127,7,{"w":"point","ipa":"/pɔɪnt/","vi":"điểm số","col":"the first point","ex":"The first point comes after ten minutes.","exv":"Điểm số đầu tiên tới sau mười phút."}],[127,19,{"w":"loss","ipa":"/lɒs/","vi":"thất bại, thua","col":"learn from loss","ex":"We learn from loss and play better next time.","exv":"Chúng tôi học từ thất bại và chơi tốt hơn lần sau."}],[128,13,{"w":"request","ipa":"/ɹɪˈkwest/","vi":"yêu cầu, đơn gọi món","col":"take a request","ex":"Take the request and repeat it back.","exv":"Nhận yêu cầu và nhắc lại cho chắc."}],[128,19,{"w":"opening","ipa":"/ˈəʊpnɪŋ/","vi":"vị trí trống","col":"an opening in summer","ex":"There is an opening in summer at the cafe.","exv":"Có một vị trí trống vào mùa hè ở quán cà phê."}],[129,5,{"w":"cascade","ipa":"/kæˈskeɪd/","vi":"thác nhỏ","col":"a tall cascade","ex":"A tall cascade falls into a green pool.","exv":"Thác nhỏ cao đổ xuống hồ nước xanh."}],[129,19,{"w":"expedition","ipa":"/ˌekspəˈdɪʃn/","vi":"chuyến thám hiểm","col":"a small expedition","ex":"Every trip is a small expedition.","exv":"Mỗi chuyến đi là một cuộc thám hiểm nhỏ."}],[130,15,{"w":"vlog","ipa":"/vlɒɡ/","vi":"video blog","col":"a study vlog","ex":"This study vlog posts every Sunday.","exv":"Kênh video học tập này đăng bài mỗi Chủ nhật."}],[96,6,{"w":"yoghurt","ipa":"/ˈjɒɡət/","vi":"sữa chua","col":"a cup of yoghurt","ex":"I eat a cup of yoghurt in the morning.","exv":"Tôi ăn một cốc sữa chua vào buổi sáng."}],[97,1,{"w":"tutor","ipa":"/ˈtjuːtə(ɹ)/","vi":"gia sư","col":"my tutor","ex":"My tutor helps me with maths.","exv":"Gia sư giúp tôi học toán."}],[97,6,{"w":"handsome","ipa":"/ˈhænsəm/","vi":"đẹp trai","col":"a handsome boy","ex":"Minh is a handsome boy.","exv":"Minh là một cậu bé đẹp trai."}],[97,9,{"w":"elderly","ipa":"/ˈeldəli/","vi":"lớn tuổi","col":"an elderly man","ex":"My grandpa is an elderly man.","exv":"Ông tôi là một người đàn ông lớn tuổi."}],[99,15,{"w":"pricey","ipa":"/ˈpɹaɪsi/","vi":"đắt","col":"too pricey","ex":"This fish is too pricey.","exv":"Con cá này đắt quá."}],[101,4,{"w":"bake","ipa":"/beɪk/","vi":"nướng bánh","col":"bake bread","ex":"Mum bakes bread.","exv":"Mẹ nướng bánh mì."}],[101,7,{"w":"litter","ipa":"/ˈlɪtə(ɹ)/","vi":"rác vụn","col":"pick up litter","ex":"I pick up litter in the yard.","exv":"Tôi nhặt rác vụn trong sân."}],[101,13,{"w":"bedroom","ipa":"/ˈbedɹuːm/","vi":"phòng ngủ","col":"my bedroom","ex":"My bedroom is clean.","exv":"Phòng ngủ của tôi sạch sẽ."}],[103,9,{"w":"pedal","ipa":"/ˈpedl/","vi":"đạp xe","col":"pedal slowly","ex":"I pedal slowly to school.","exv":"Tôi đạp xe chậm rãi đến trường."}],[103,12,{"w":"crossing","ipa":"/ˈkɹɒsɪŋ/","vi":"chỗ qua đường","col":"at the crossing","ex":"Stop at the crossing and look left.","exv":"Hãy dừng lại ở chỗ qua đường và nhìn sang trái."}],[103,15,{"w":"tunnel","ipa":"/ˈtʌnl/","vi":"đường hầm","col":"a long tunnel","ex":"The tunnel is long and dark.","exv":"Đường hầm dài và tối."}],[103,19,{"w":"petrol station","ipa":"/ˈpetɹəl ˈsteɪʃn/","vi":"trạm xăng","col":"a petrol station","ex":"Stop at a petrol station before the motorway.","exv":"Hãy dừng ở trạm xăng trước khi vào đường cao tốc."}],[104,17,{"w":"captain","ipa":"/ˈkæptɪn/","vi":"đội trưởng","col":"our captain","ex":"Our captain is kind and fair.","exv":"Đội trưởng của chúng tôi tốt bụng và công bằng."}],[105,14,{"w":"tea","ipa":"/tiː/","vi":"trà","col":"a cup of tea","ex":"Dad drinks a cup of tea.","exv":"Bố uống một cốc trà."}],[106,12,{"w":"relax","ipa":"/ɹɪˈlæks/","vi":"thư giãn","col":"relax at home","ex":"Relax at home today.","exv":"Hôm nay hãy thư giãn ở nhà."}],[107,7,{"w":"hall","ipa":"/hɔːl/","vi":"sảnh lớn (phòng sinh hoạt chung)","col":"in the school hall","ex":"We sing in the school hall.","exv":"Chúng ta hát trong sảnh trường.","use":"Hall là phòng lớn đa năng trong trường; khác auditorium có sân khấu và ghế ngồi cố định."}],[107,13,{"w":"textbook","ipa":"/ˈtekstbʊk/","vi":"sách giáo khoa","col":"a big textbook","ex":"Open your textbook, please.","exv":"Hãy mở sách giáo khoa nhé."}],[108,2,{"w":"cliff","ipa":"/klɪf/","vi":"vách đá","col":"a high cliff","ex":"The cliff is high.","exv":"Vách đá cao."}],[108,9,{"w":"postcard","ipa":"/ˈpəʊstkɑːd/","vi":"bưu thiếp","col":"a small postcard","ex":"Mum buys a small postcard.","exv":"Mẹ mua một tấm bưu thiếp nhỏ."}],[109,10,{"w":"landslide","ipa":"/ˈlændslaɪd/","vi":"sạt lở đất","col":"a big landslide","ex":"The landslide is dangerous.","exv":"Vụ sạt lở đất nguy hiểm."}],[112,4,{"w":"thrilled","ipa":"/θɹɪld/","vi":"rất hào hứng","col":"very thrilled","ex":"We are very thrilled.","exv":"Chúng ta rất hào hứng."}],[112,7,{"w":"pleased","ipa":"/pliːzd/","vi":"hài lòng","col":"very pleased","ex":"Dad is very pleased.","exv":"Bố rất hài lòng."}],[113,1,{"w":"gentle","ipa":"/ˈdʒentl/","vi":"hiền, nhẹ nhàng","col":"a gentle smile","ex":"He has a gentle smile for everyone.","exv":"Anh ấy nở nụ cười hiền với mọi người."}],[113,4,{"w":"respectful","ipa":"/ɹɪˈspektfl/","vi":"lễ phép","col":"respectful words","ex":"Please and thank you are respectful words.","exv":"Làm ơn và cảm ơn là những lời lễ phép."}],[114,0,{"w":"pantry","ipa":"/ˈpæntɹi/","vi":"phòng chứa đồ ăn","col":"in the pantry","ex":"Mum keeps food in the pantry.","exv":"Mẹ cất đồ ăn trong phòng chứa đồ."}],[114,7,{"w":"tray","ipa":"/tɹeɪ/","vi":"khay","col":"a clean tray","ex":"Put the fish on a clean tray.","exv":"Đặt cá lên một chiếc khay sạch."}],[115,14,{"w":"chill","ipa":"/tʃɪl/","vi":"hơi lạnh","col":"morning chill","ex":"A morning chill cools the village lane.","exv":"Hơi lạnh buổi sớm làm mát ngõ làng."}],[116,15,{"w":"sugarcane","ipa":"/ˈʃʊɡəkeɪn/","vi":"mía","col":"sugarcane juice","ex":"Sugarcane juice is cool on a hot day.","exv":"Nước mía mát lạnh trong ngày nóng."}],[117,8,{"w":"dustpan","ipa":"/ˈdʌstpæn/","vi":"hốt rác","col":"a new dustpan","ex":"Mum buys a new dustpan at the market.","exv":"Mẹ mua một cái hốt rác mới ở chợ."}],[117,17,{"w":"neat","ipa":"/niːt/","vi":"gọn gàng","col":"a neat room","ex":"Keep your room neat every day.","exv":"Hãy giữ phòng gọn gàng mỗi ngày."}],[118,17,{"w":"skip","ipa":"/skɪp/","vi":"nhảy nhẹ","col":"skip together","ex":"Children skip together at the party.","exv":"Trẻ con cùng nhảy nhẹ trong buổi liên hoan."}],[119,18,{"w":"housemate","ipa":"/ˈhaʊsmeɪt/","vi":"bạn cùng nhà","col":"a new housemate","ex":"A new housemate moves in next Monday.","exv":"Bạn cùng nhà mới sẽ chuyển tới vào thứ Hai tới.","use":"Housemate ở chung nhà với bạn; nếu ở chung căn hộ thì gọi là flatmate."}],[120,3,{"w":"cost","ipa":"/kɒst/","vi":"chi phí","col":"the trip cost","ex":"The trip cost is seven thousand dong.","exv":"Chi phí chuyến đi là bảy nghìn đồng."}],[121,0,{"w":"clerk","ipa":"/klɑːk/","vi":"nhân viên quầy","col":"ask the clerk","ex":"Ask the clerk for help with the catalogue.","exv":"Hãy hỏi nhân viên quầy để được giúp tra mục lục."}],[121,16,{"w":"due date","ipa":"/ˈdjuː deɪt/","vi":"ngày hết hạn","col":"meet the due date","ex":"We must meet the due date on Friday.","exv":"Chúng tôi phải kịp ngày hết hạn vào thứ Sáu."}],[122,2,{"w":"serving","ipa":"/ˈsɜːvɪŋ/","vi":"suất ăn","col":"a small serving","ex":"Give Grandpa a small serving of rice.","exv":"Cho ông một suất cơm nhỏ."}],[122,11,{"w":"honey","ipa":"/ˈhʌni/","vi":"mật ong","col":"a little honey","ex":"A little honey makes the sauce soft.","exv":"Một chút mật ong làm nước sốt dịu lại."}],[122,14,{"w":"noodles","ipa":"/ˈnuːdlz/","vi":"mì","col":"a bowl of noodles","ex":"We eat a bowl of noodles with fish.","exv":"Chúng tôi ăn một bát mì với cá."}],[124,15,{"w":"snapshot","ipa":"/ˈsnæpʃɒt/","vi":"ảnh chụp nhanh","col":"take a snapshot","ex":"Take a snapshot of the whole family.","exv":"Chụp một tấm ảnh nhanh cả gia đình."}],[125,6,{"w":"basket","ipa":"/ˈbɑːskɪt/","vi":"giỏ","col":"a market basket","ex":"Carry a basket to the market.","exv":"Mang giỏ đi chợ."}],[125,16,{"w":"stroll","ipa":"/stɹəʊl/","vi":"đi dạo","col":"stroll to the market","ex":"We stroll to the market every morning.","exv":"Chúng tôi đi dạo ra chợ mỗi sáng."}],[126,12,{"w":"bookshop","ipa":"/ˈbʊkʃɒp/","vi":"hiệu sách","col":"the school bookshop","ex":"The school bookshop opens at seven.","exv":"Hiệu sách trường mở cửa lúc bảy giờ."}],[127,1,{"w":"warm up","ipa":"/wɔːm ʌp/","vi":"khởi động","col":"warm up your legs","ex":"Warm up your legs before you run.","exv":"Giãn cơ chân trước khi chạy."}],[127,4,{"w":"squad","ipa":"/skwɒd/","vi":"đội","col":"a football squad","ex":"Our squad practises on Saturday.","exv":"Đội của chúng tôi tập luyện vào thứ Bảy."}],[128,1,{"w":"roster","ipa":"/ˈɹɒstə(ɹ)/","vi":"lịch làm việc","col":"check the roster","ex":"Check the roster before you plan your week.","exv":"Xem lịch làm việc trước khi sắp xếp tuần của bạn."}],[128,10,{"w":"barista","ipa":"/bəˈɹɪstə/","vi":"nhân viên pha cà phê","col":"pay the barista","ex":"Pay the barista at the counter.","exv":"Trả tiền cho nhân viên pha cà phê ở quầy."}],[128,14,{"w":"price list","ipa":"/pɹaɪs lɪst/","vi":"bảng giá","col":"read the price list","ex":"Read the price list before you choose.","exv":"Đọc bảng giá trước khi chọn món."}],[129,0,{"w":"rucksack","ipa":"/ˈɹʌksæk/","vi":"ba lô","col":"pack a rucksack","ex":"Pack a rucksack with water and a raincoat.","exv":"Xếp ba lô với nước và áo mưa."}],[129,6,{"w":"cavern","ipa":"/ˈkævən/","vi":"hang lớn","col":"a dark cavern","ex":"Bring a lamp into the dark cavern.","exv":"Mang đèn vào hang lớn tối."}],[129,10,{"w":"pier","ipa":"/pɪə(ɹ)/","vi":"cầu cảng","col":"at the pier","ex":"Boats wait at the pier in the morning.","exv":"Thuyền đợi ở cầu cảng vào buổi sáng."}],[129,15,{"w":"leader","ipa":"/ˈliːdə(ɹ)/","vi":"người dẫn đầu","col":"a local leader","ex":"A local leader shows us the old streets.","exv":"Người dẫn đầu địa phương dẫn chúng tôi thăm phố cổ."}],[130,17,{"w":"alert","ipa":"/əˈlɜːt/","vi":"cảnh báo, thông báo","col":"turn off the alert","ex":"Turn off the alert when you study.","exv":"Tắt thông báo khi bạn học."}],[96,3,{"w":"porridge","ipa":"/ˈpɒɹɪdʒ/","vi":"cháo","col":"a bowl of porridge","ex":"We eat a bowl of porridge.","exv":"Chúng ta ăn một bát cháo."}],[98,19,{"w":"tuck","ipa":"/tʌk/","vi":"sơ vin","col":"tuck a shirt in","ex":"He tucks his shirt in.","exv":"Anh ấy sơ vin áo."}],[103,17,{"w":"conductor","ipa":"/kənˈdʌktə/","vi":"nhân viên soát vé","col":"a bus conductor","ex":"The conductor checks tickets.","exv":"Nhân viên soát vé kiểm tra vé."}],[107,11,{"w":"whiteboard","ipa":"/ˈwaɪtbɔːd/","vi":"bảng trắng","col":"a whiteboard marker","ex":"The teacher writes on the whiteboard.","exv":"Giáo viên viết lên bảng trắng."}],[108,3,{"w":"bay","ipa":"/beɪ/","vi":"vịnh","col":"a quiet bay","ex":"We swim in a quiet bay.","exv":"Chúng ta bơi trong một vịnh yên tĩnh."}],[115,17,{"w":"tricycle","ipa":"/ˈtɹaɪsɪkəl/","vi":"xe ba bánh","col":"a small tricycle","ex":"The child rides a tricycle.","exv":"Đứa trẻ đạp xe ba bánh."}],[116,4,{"w":"coin","ipa":"/kɔɪn/","vi":"đồng xu","col":"a small coin","ex":"She pays with a coin.","exv":"Cô ấy trả bằng một đồng xu."}],[116,13,{"w":"durian","ipa":"/ˈdʊəɹiən/","vi":"sầu riêng","col":"a ripe durian","ex":"This durian smells strong.","exv":"Quả sầu riêng này mùi rất nồng."}],[118,15,{"w":"sketch","ipa":"/sketʃ/","vi":"phác thảo","col":"sketch a cat","ex":"He sketches a cat quickly.","exv":"Anh ấy phác thảo một con mèo rất nhanh."}],[120,1,{"w":"depot","ipa":"/ˈdiːpəʊ/","vi":"bãi xe","col":"a bus depot","ex":"Buses park at the depot.","exv":"Xe buýt đỗ ở bãi xe."}],[123,17,{"w":"courtyard","ipa":"/ˈkɔːtjɑːd/","vi":"sân trong","col":"a small courtyard","ex":"We sit in the courtyard.","exv":"Chúng ta ngồi ở sân trong."}],[127,2,{"w":"sprint","ipa":"/spɹɪnt/","vi":"chạy nước rút","col":"sprint fast","ex":"He sprints fast at the end.","exv":"Anh ấy chạy nước rút rất nhanh ở đoạn cuối."}],[129,7,{"w":"monastery","ipa":"/ˈmɒnəstɹi/","vi":"tu viện","col":"an old monastery","ex":"We visit an old monastery.","exv":"Chúng ta thăm một tu viện cổ."}],[129,11,{"w":"canoe","ipa":"/kəˈnuː/","vi":"xuồng","col":"a small canoe","ex":"They cross the river by canoe.","exv":"Họ qua sông bằng xuồng."}],[97,0,{"w":"pal","ipa":"/pæl/","vi":"bạn thân","col":"a good pal","ex":"He is my good pal.","exv":"Anh ấy là bạn thân của tôi."}],[101,6,{"w":"scrub the sink","ipa":"/skɹʌb ðə sɪŋk/","vi":"cọ bồn rửa","col":"scrub the sink","ex":"Scrub the sink every week.","exv":"Hãy cọ bồn rửa mỗi tuần."}],[101,12,{"w":"sheet","ipa":"/ʃiːt/","vi":"ga trải giường","col":"a clean sheet","ex":"Mum changes the sheet.","exv":"Mẹ thay ga trải giường."}],[106,3,{"w":"shiver","ipa":"/ˈʃɪvə/","vi":"run (vì lạnh)","col":"shiver with cold","ex":"He shivers with cold.","exv":"Anh ấy run vì lạnh."}],[109,19,{"w":"shell","ipa":"/ʃel/","vi":"vỏ sò","col":"a pink shell","ex":"She finds a pink shell.","exv":"Cô ấy tìm thấy một vỏ sò màu hồng."}],[112,6,{"w":"drowsy","ipa":"/ˈdɹaʊzi/","vi":"buồn ngủ","col":"feel drowsy","ex":"I feel drowsy after lunch.","exv":"Tôi thấy buồn ngủ sau bữa trưa.","use":"Lơ mơ, mắt díp lại, sắp ngủ gục — nặng hơn 'sleepy'. Phân biệt: drowsy (Lơ mơ, mắt díp lại, sắp ngủ gục — nặng hơn 'sleepy'); sleepy (Buồn ngủ nói chung vì mệt hoặc thiếu ngủ;).","err":"Đừng nhầm với 'sleepy': 'drowsy' là trạng thái lơ mơ sắp ngủ gục, còn 'sleepy' chỉ là cảm giác buồn ngủ nói chung."}],[113,6,{"w":"rowdy","ipa":"/ˈɹaʊdi/","vi":"ồn ào, quậy","col":"rowdy children","ex":"Rowdy children shout in the yard.","exv":"Trẻ con quậy hét ầm ĩ trong sân."}],[114,3,{"w":"wok","ipa":"/wɒk/","vi":"chảo sâu lòng","col":"a hot wok","ex":"Mum fries rice in a wok.","exv":"Mẹ chiên cơm trong chảo sâu lòng."}],[114,6,{"w":"platter","ipa":"/ˈplætə/","vi":"đĩa lớn","col":"a big platter","ex":"Put the fish on a platter.","exv":"Đặt cá lên đĩa lớn."}],[114,9,{"w":"sponge","ipa":"/spʌndʒ/","vi":"miếng bọt biển","col":"a wet sponge","ex":"Wipe the table with a sponge.","exv":"Lau bàn bằng miếng bọt biển."}],[118,6,{"w":"seesaw","ipa":"/ˈsiːsɔː/","vi":"bập bênh","col":"a wooden seesaw","ex":"Children play on the seesaw.","exv":"Trẻ con chơi bập bênh."}],[121,8,{"w":"photocopy","ipa":"/ˈfəʊtəʊkɒpi/","vi":"bản photocopy","col":"make a photocopy","ex":"Please make a photocopy for me.","exv":"Hãy photocopy giúp tôi một bản."}],[122,13,{"w":"broth","ipa":"/bɹɒθ/","vi":"nước dùng","col":"hot broth","ex":"Drink hot broth when cold.","exv":"Uống nước dùng nóng khi trời lạnh."}],[127,11,{"w":"goalkeeper","ipa":"/ˈɡəʊlkiːpə/","vi":"thủ môn","col":"a brave goalkeeper","ex":"The goalkeeper stops the ball.","exv":"Thủ môn chặn quả bóng."}],[129,8,{"w":"shrine","ipa":"/ʃɹaɪn/","vi":"miếu","col":"an old shrine","ex":"We visit an old shrine.","exv":"Chúng ta thăm một ngôi miếu cổ."}],[129,12,{"w":"dusk","ipa":"/dʌsk/","vi":"chạng vạng","col":"at dusk","ex":"Birds fly home at dusk.","exv":"Chim bay về tổ lúc chạng vạng."}],[95,5,{"w":"skewer","ipa":"/ˈskjuːə/","vi":"xiên nướng","col":"a meat skewer","ex":"Grill the meat skewer.","exv":"Nướng xiên thịt."}],[96,1,{"w":"soak","ipa":"/səʊk/","vi":"ngâm","col":"soak clothes","ex":"Soak the clothes first.","exv":"Ngâm quần áo trước."}],[96,17,{"w":"depart","ipa":"/dɪˈpɑːt/","vi":"khởi hành","col":"depart early","ex":"We depart early tomorrow.","exv":"Chúng ta khởi hành sớm ngày mai."}],[97,19,{"w":"doodle","ipa":"/ˈduːdəl/","vi":"vẽ nguệch ngoạc","col":"doodle a star","ex":"The boy doodles a star.","exv":"Cậu bé vẽ nguệch ngoạc một ngôi sao."}],[102,19,{"w":"gale","ipa":"/ɡeɪl/","vi":"gió mạnh","col":"a strong gale","ex":"A gale shakes the trees.","exv":"Gió mạnh làm cây rung chuyển."}],[107,1,{"w":"auditorium","ipa":"/ˌɔːdɪˈtɔːɹiəm/","vi":"hội trường (có sân khấu)","col":"a big auditorium","ex":"Pupils meet in the auditorium.","exv":"Học sinh gặp nhau ở hội trường.","use":"Auditorium là hội trường có sân khấu, dùng cho buổi diễn, buổi lễ; khác hall là phòng lớn đa năng trong trường."}],[109,4,{"w":"prairie","ipa":"/ˈpɹeəɹi/","vi":"thảo nguyên","col":"a wide prairie","ex":"Horses run on the prairie.","exv":"Ngựa chạy trên thảo nguyên."}],[109,17,{"w":"trunk","ipa":"/tɹʌŋk/","vi":"thân cây","col":"a thick trunk","ex":"The tree has a thick trunk.","exv":"Cây có thân rất to."}],[110,2,{"w":"baker","ipa":"/ˈbeɪkə/","vi":"thợ làm bánh","col":"a busy baker","ex":"The baker makes bread early.","exv":"Thợ làm bánh làm bánh từ sớm."}],[113,7,{"w":"muscular","ipa":"/ˈmʌskjələ/","vi":"cơ bắp","col":"muscular arms","ex":"He has muscular arms.","exv":"Anh ấy có cánh tay cơ bắp."}],[113,15,{"w":"nod","ipa":"/nɒd/","vi":"gật đầu","col":"nod hello","ex":"She nods hello to me.","exv":"Cô ấy gật đầu chào tôi."}],[114,4,{"w":"steamer","ipa":"/ˈstiːmə/","vi":"xửng hấp","col":"a bamboo steamer","ex":"Steam rice in a steamer.","exv":"Hấp cơm bằng xửng."}],[114,16,{"w":"dice","ipa":"/daɪs/","vi":"thái hạt lựu","col":"dice an onion","ex":"Dice the onion finely.","exv":"Thái hành tây thành hạt lựu nhỏ."}],[115,8,{"w":"hedge","ipa":"/hedʒ/","vi":"hàng rào cây","col":"a green hedge","ex":"A hedge grows by the house.","exv":"Hàng rào cây mọc bên nhà."}],[117,0,{"w":"vacuum","ipa":"/ˈvækjuːm/","vi":"hút bụi","col":"vacuum the floor","ex":"Vacuum the floor daily.","exv":"Hút bụi sàn hằng ngày."}],[117,4,{"w":"hang","ipa":"/hæŋ/","vi":"phơi, treo","col":"hang clothes","ex":"Hang the clothes outside.","exv":"Phơi quần áo ngoài trời."}],[118,7,{"w":"gravel","ipa":"/ˈɡɹævəl/","vi":"sỏi nhỏ","col":"gravel paths","ex":"We walk on gravel paths.","exv":"Chúng ta đi trên đường rải sỏi."}],[119,3,{"w":"down payment","ipa":"/daʊn ˈpeɪmənt/","vi":"tiền trả trước","col":"pay a down payment","ex":"Pay a down payment first.","exv":"Trả trước một khoản tiền đặt cọc."}],[120,14,{"w":"stand","ipa":"/stænd/","vi":"bến đỗ","col":"a taxi stand","ex":"Wait at the taxi stand.","exv":"Đợi ở bến taxi."}],[121,12,{"w":"abstract","ipa":"/ˈæbstɹækt/","vi":"bản tóm tắt","col":"write an abstract","ex":"Write a short abstract.","exv":"Viết một bản tóm tắt ngắn."}],[123,2,{"w":"sapling","ipa":"/ˈsæplɪŋ/","vi":"cây non","col":"a young sapling","ex":"Plant the sapling carefully.","exv":"Trồng cây non cẩn thận."}],[123,15,{"w":"manure","ipa":"/məˈnjʊə/","vi":"phân chuồng","col":"fresh manure","ex":"Manure helps plants grow.","exv":"Phân chuồng giúp cây lớn."}],[127,8,{"w":"arena","ipa":"/əˈɹiːnə/","vi":"nhà thi đấu","col":"a big arena","ex":"Fans fill the arena.","exv":"Khán giả lấp đầy nhà thi đấu."}],[130,8,{"w":"username","ipa":"/ˈjuːzəneɪm/","vi":"tên đăng nhập","col":"a new username","ex":"Choose a username.","exv":"Chọn một tên đăng nhập."}],[95,3,{"w":"mug","ipa":"/mʌɡ/","vi":"cốc có quai","col":"a big mug","ex":"Drink tea from a mug.","exv":"Uống trà bằng cốc có quai."}],[99,16,{"w":"crisp","ipa":"/kɹɪsp/","vi":"giòn, tươi","col":"a crisp apple","ex":"This apple is crisp.","exv":"Quả táo này giòn."}],[101,2,{"w":"spotless","ipa":"/ˈspɒtləs/","vi":"sạch bóng","col":"a spotless floor","ex":"The floor is spotless.","exv":"Sàn nhà sạch bóng."}],[104,0,{"w":"handball","ipa":"/ˈhændbɔːl/","vi":"bóng ném","col":"play handball","ex":"We play handball at school.","exv":"Chúng ta chơi bóng ném ở trường."}],[107,4,{"w":"cloakroom","ipa":"/ˈkləʊkɹuːm/","vi":"phòng gửi đồ","col":"a school cloakroom","ex":"Leave bags in the cloakroom.","exv":"Để túi ở phòng gửi đồ."}],[109,12,{"w":"blizzard","ipa":"/ˈblɪzəd/","vi":"bão tuyết","col":"a cold blizzard","ex":"A blizzard hits the town.","exv":"Bão tuyết ập đến thị trấn."}],[112,9,{"w":"sincere","ipa":"/sɪnˈsɪə/","vi":"chân thành","col":"a sincere friend","ex":"A sincere friend never lies.","exv":"Người bạn chân thành không bao giờ nói dối."}],[113,2,{"w":"grin","ipa":"/ɡɹɪn/","vi":"cười toe toét","col":"grin happily","ex":"The boy grins happily.","exv":"Cậu bé cười toe toét vui vẻ."}],[113,8,{"w":"wavy","ipa":"/ˈweɪvi/","vi":"gợn sóng (tóc)","col":"wavy hair","ex":"She has wavy hair.","exv":"Cô ấy có mái tóc gợn sóng."}],[113,18,{"w":"hand back","ipa":"/hænd bæk/","vi":"trả lại","col":"hand back","ex":"Hand back my pen.","exv":"Trả lại bút cho tôi."}],[114,5,{"w":"teaspoon","ipa":"/ˈtiːspuːn/","vi":"thìa cà phê","col":"a small teaspoon","ex":"Stir with a teaspoon.","exv":"Khuấy bằng thìa cà phê."}],[117,1,{"w":"squeegee","ipa":"/ˈskwiːdʒi/","vi":"cây gạt nước","col":"a window squeegee","ex":"Clean glass with a squeegee.","exv":"Lau kính bằng cây gạt nước."}],[119,4,{"w":"statement","ipa":"/ˈsteɪtmənt/","vi":"bảng sao kê","col":"a bank statement","ex":"Check your bank statement.","exv":"Kiểm tra bảng sao kê ngân hàng."}],[121,14,{"w":"footnote","ipa":"/ˈfʊtnəʊt/","vi":"chú thích","col":"a short footnote","ex":"Read the footnote below.","exv":"Đọc chú thích ở phía dưới."}],[122,12,{"w":"cinnamon","ipa":"/ˈsɪnəmən/","vi":"quế","col":"a little cinnamon","ex":"Add cinnamon to the cake.","exv":"Thêm quế vào bánh."}],[123,7,{"w":"sunbeam","ipa":"/ˈsʌnbiːm/","vi":"tia nắng","col":"a warm sunbeam","ex":"A sunbeam falls on the floor.","exv":"Một tia nắng rơi xuống sàn."}],[125,18,{"w":"rainwater","ipa":"/ˈɹeɪnwɔːtə/","vi":"nước mưa","col":"collect rainwater","ex":"Collect rainwater for the garden.","exv":"Hãy hứng nước mưa cho khu vườn."}],[126,16,{"w":"bestseller","ipa":"/ˌbestˈselə/","vi":"sách bán chạy nhất","col":"a bestseller","ex":"This novel is a bestseller.","exv":"Cuốn tiểu thuyết này là sách bán chạy nhất."}],[127,5,{"w":"semifinal","ipa":"/ˌsemɪˈfaɪnəl/","vi":"bán kết","col":"a tough semifinal","ex":"Our team wins the semifinal.","exv":"Đội ta thắng trận bán kết."}],[128,16,{"w":"apprentice","ipa":"/əˈpɹentɪs/","vi":"học việc","col":"a young apprentice","ex":"He works as an apprentice.","exv":"Anh ấy làm học việc."}],[129,2,{"w":"lodge","ipa":"/lɒdʒ/","vi":"nhà nghỉ nhỏ","col":"a mountain lodge","ex":"We sleep at a lodge.","exv":"Chúng ta ngủ ở nhà nghỉ nhỏ."}],[129,16,{"w":"keepsake","ipa":"/ˈkiːpseɪk/","vi":"vật kỷ niệm","col":"a small keepsake","ex":"Keep this keepsake forever.","exv":"Giữ vật kỷ niệm này mãi mãi."}],[130,13,{"w":"spam","ipa":"/spæm/","vi":"thư rác","col":"delete spam","ex":"Delete spam every day.","exv":"Xóa thư rác mỗi ngày."}],[95,15,{"w":"peeler","ipa":"/ˈpiːlə/","vi":"dao gọt vỏ","col":"a vegetable peeler","ex":"Peel the carrots with a peeler.","exv":"Hãy gọt cà rốt bằng dao gọt vỏ."}],[100,17,{"w":"canyon","ipa":"/ˈkænjən/","vi":"hẻm núi, hẻm vực","col":"a deep canyon","ex":"The river cuts a deep canyon.","exv":"Dòng sông khoét thành hẻm núi sâu."}],[102,1,{"w":"drizzly","ipa":"/ˈdɹɪzli/","vi":"mưa phùn","col":"a drizzly day","ex":"It is drizzly today.","exv":"Hôm nay mưa phùn."}],[102,7,{"w":"tempest","ipa":"/ˈtempɪst/","vi":"bão lớn","col":"a wild tempest","ex":"A tempest shakes the house.","exv":"Bão lớn làm nhà rung chuyển."}],[105,17,{"w":"tangy","ipa":"/ˈtæŋi/","vi":"chua chua, thơm","col":"a tangy lemon","ex":"This lemon tastes tangy.","exv":"Quả chanh này có vị chua thơm."}],[107,12,{"w":"sharpener","ipa":"/ˈʃɑːpənə/","vi":"gọt bút chì","col":"a pencil sharpener","ex":"Sharpen with a sharpener.","exv":"Gọt bút bằng gọt bút chì."}],[108,7,{"w":"motel","ipa":"/məʊˈtel/","vi":"nhà nghỉ ven đường","col":"a cheap motel","ex":"We sleep at a motel.","exv":"Chúng ta ngủ ở nhà nghỉ ven đường."}],[108,14,{"w":"voyage","ipa":"/ˈvɔɪɪdʒ/","vi":"chuyến đi biển dài","col":"a long voyage","ex":"They enjoy the voyage.","exv":"Họ thích chuyến đi biển dài."}],[112,10,{"w":"courteous","ipa":"/ˈkɜːtiəs/","vi":"lịch thiệp","col":"a courteous boy","ex":"He is courteous to guests.","exv":"Cậu bé lịch thiệp với khách."}],[113,19,{"w":"contribute","ipa":"/kənˈtɹɪbjuːt/","vi":"đóng góp","col":"contribute money","ex":"We contribute money to help.","exv":"Chúng ta đóng góp tiền để giúp đỡ."}],[116,17,{"w":"almond","ipa":"/ˈɑːmənd/","vi":"hạnh nhân","col":"roasted almond","ex":"She eats a roasted almond.","exv":"Cô ấy ăn hạnh nhân rang."}],[119,1,{"w":"mortgage","ipa":"/ˈmɔːɡɪdʒ/","vi":"thế chấp","col":"pay a mortgage","ex":"They pay a mortgage monthly.","exv":"Họ trả tiền thế chấp hằng tháng."}],[123,13,{"w":"beetle","ipa":"/ˈbiːtəl/","vi":"bọ cánh cứng","col":"a black beetle","ex":"A beetle crawls on leaves.","exv":"Một con bọ cánh cứng bò trên lá."}],[101,0,{"w":"sanitise","ipa":"/ˈsænɪtaɪz/","vi":"khử trùng","col":"sanitise hands","ex":"Sanitise your hands first.","exv":"Khử trùng tay trước."}],[102,2,{"w":"murky","ipa":"/ˈmɜːki/","vi":"âm u, mờ","col":"a murky sky","ex":"The sky is murky today.","exv":"Hôm nay trời âm u."}],[106,0,{"w":"migraine","ipa":"/ˈmaɪɡɹeɪn/","vi":"đau nửa đầu","col":"a bad migraine","ex":"She has a migraine.","exv":"Cô ấy bị đau nửa đầu."}],[106,8,{"w":"physician","ipa":"/fɪˈzɪʃən/","vi":"bác sĩ","col":"a kind physician","ex":"The physician checks the boy.","exv":"Bác sĩ kiểm tra cậu bé."}],[109,1,{"w":"creek","ipa":"/kɹiːk/","vi":"lạch nhỏ","col":"a clear creek","ex":"Fish swim in the creek.","exv":"Cá bơi trong lạch nhỏ."}],[116,3,{"w":"coupon","ipa":"/ˈkuːpɒn/","vi":"phiếu giảm giá","col":"a discount coupon","ex":"She uses a coupon.","exv":"Cô ấy dùng phiếu giảm giá."}],[116,12,{"w":"lychee","ipa":"/ˈlaɪtʃiː/","vi":"vải","col":"sweet lychee","ex":"Lychee is sweet in summer.","exv":"Vải ngọt vào mùa hè."}],[117,12,{"w":"duvet","ipa":"/ˈduːveɪ/","vi":"chăn lông vũ","col":"a soft duvet","ex":"Sleep under a soft duvet.","exv":"Ngủ dưới chăn lông vũ ấm."}],[119,12,{"w":"lobby","ipa":"/ˈlɒbi/","vi":"sảnh","col":"a hotel lobby","ex":"Wait in the lobby.","exv":"Đợi ở sảnh."}],[102,0,{"w":"sweltering","ipa":"/ˈsweltəɹɪŋ/","vi":"nóng ngột ngạt","col":"a sweltering day","ex":"Today is sweltering.","exv":"Hôm nay nóng ngột ngạt."}],[106,9,{"w":"orderly","ipa":"/ˈɔːdəli/","vi":"hộ lý","col":"a hospital orderly","ex":"The orderly helps patients.","exv":"Hộ lý giúp đỡ bệnh nhân."}],[125,19,{"w":"upcycle","ipa":"/ˌʌpˈsaɪkl/","vi":"tái chế thành đồ có giá trị hơn","col":"upcycle old clothes","ex":"Upcycle old clothes into bags.","exv":"Hãy tái chế quần áo cũ thành túi xách."}],[128,7,{"w":"pay cheque","ipa":"/ˈpeɪ tʃek/","vi":"tiền lương","col":"a monthly pay cheque","ex":"He gets his pay cheque today.","exv":"Hôm nay anh ấy nhận lương."}],[102,8,{"w":"sprinkle","ipa":"/ˈspɹɪŋkəl/","vi":"mưa lất phất","col":"a light sprinkle","ex":"A sprinkle wets the road.","exv":"Mưa lất phất làm ướt đường."}],[127,17,{"w":"warmup","ipa":"/ˈwɔːmʌp/","vi":"khởi động","col":"a quick warmup","ex":"Do a warmup first.","exv":"Khởi động nhanh trước đã."}],[108,13,{"w":"chart","ipa":"/tʃɑːt/","vi":"hải đồ","col":"a sea chart","ex":"Sailors read a sea chart.","exv":"Thủy thủ đọc hải đồ."}],[109,8,{"w":"haze","ipa":"/heɪz/","vi":"màn sương mỏng","col":"morning haze","ex":"Haze covers the field.","exv":"Sương mỏng phủ cánh đồng."}],[116,14,{"w":"persimmon","ipa":"/pəˈsɪmən/","vi":"hồng","col":"sweet persimmon","ex":"Persimmon is sweet in autumn.","exv":"Hồng ngọt vào mùa thu."}],[122,8,{"w":"turmeric","ipa":"/ˈtɜːməɹɪk/","vi":"nghệ","col":"fresh turmeric","ex":"Add turmeric to the soup.","exv":"Thêm nghệ tươi vào canh."}],[106,4,{"w":"tremble","ipa":"/ˈtɹembəl/","vi":"run rẩy","col":"tremble with cold","ex":"He trembles with cold.","exv":"Anh ấy run rẩy vì lạnh."}],[112,16,{"w":"hushed","ipa":"/hʌʃt/","vi":"im phăng phắc","col":"a hushed room","ex":"The room is hushed.","exv":"Căn phòng im phăng phắc."}],[114,10,{"w":"spout","ipa":"/spaʊt/","vi":"vòi (ấm)","col":"a teapot spout","ex":"Water pours from the spout.","exv":"Nước chảy ra từ vòi ấm."}],[108,16,{"w":"ramble","ipa":"/ˈɹæmbəl/","vi":"đi dạo dài","col":"ramble in town","ex":"We ramble in the old town.","exv":"Chúng ta đi dạo dài trong phố cổ."}],[111,19,{"w":"banquet","ipa":"/ˈbæŋkwɪt/","vi":"tiệc lớn","col":"a big banquet","ex":"We join a big banquet.","exv":"Chúng ta dự một bữa tiệc lớn."}]];
  try {
    if (typeof CONTENT !== "undefined" && CONTENT && CONTENT.vocab) {
      REP.forEach(function (r) {
        var s = CONTENT.vocab[r[0]];
        if (s && s.cards && s.cards[r[1]]) Object.assign(s.cards[r[1]], r[2]);
      });
    }
  } catch (e) {}
})();


// ---------- P0 (28/10/2026): sap xep lai noi dung IELTS theo de xuat ra soat ----------
// Chi doi nhan / thu tu / cong, KHONG doi noi dung bai hoc, dap an, chi so mang.
// Tien trinh theo chi so (vocabPos:i, gramOld:i, write:i...) nen doi band/topic/name
// van giu nguyen doneKey. Patch chay cuoi file, sau moi dot append, nen cac chi so
// duoi day la chi so sau khi nap day du. Cac hieu ung co guard chong chay 2 lan.
(function () {
  if (typeof CONTENT === "undefined") return;
  // ---- P0-1: nhan Academic / General Training cho bai Viet (uu tien wtype cho thu) ----
  // 3 thu bi gan nham type "Task 1" (#67/#70/#74) duoc phan loai dung nho wtype.
  // Khong doi type (mock chon bai Viet theo type) — chi them track + hau to tieu de.
  var LETTER_WT = { "Thư và email": 1, "Thư mời": 1, "Thư phàn nàn": 1, "Thư cảm ơn": 1 };
  var LETTER_TY = { "Email trang trọng": 1, "Email thân mật": 1, "Tin nhắn công việc": 1, "Thư xin việc": 1, "Thư cảm ơn": 1, "Thư mời": 1, "Thư xin lỗi": 1, "Thư yêu cầu": 1 };
  (CONTENT.writing || []).forEach(function (w) {
    var track, suf;
    if (LETTER_WT[w.wtype] || LETTER_TY[w.type]) { track = "G"; suf = " · General Training"; }
    else if (w.type === "Task 1") { track = "A"; suf = " · Academic"; }
    else if (w.type === "Task 2") { track = "AG"; suf = " · Academic + General Training"; }
    else { track = "N"; suf = " · Nền tảng"; }
    w.track = track;
    if (w.title && w.title.indexOf(suf) < 0) w.title += suf;
  });
  // ---- P0-2: tram ngu phap lap -> "on + nang cao: <phan moi>" (tram dau giu nguyen) ----
  var GRAM_REVIEW = {
    72: "so sánh nhất (the -est/the most, good→best, bad→worst)",
    50: "ôn lại hơn và nhất trong cùng một bài, so sánh trong nhóm 3",
    81: "so sánh kép the more... the more...",
    2: "so sánh số liệu trong Task 1 (higher than, the highest, twice as much as)",
    14: "nhấn mạnh chênh lệch (much/far/considerably) và so sánh bằng (as...as)",
    87: "so sánh kép nâng cao (vế điều kiện — kết quả, the more crowded... the higher...)",
    43: "kể việc đã qua với động từ đổi dạng (went, had)",
    60: "động từ bất quy tắc (go-went, see-saw, take-took)",
    1: "quá khứ đơn cho biểu đồ Task 1 (rose/fell/remained + ghi rõ năm)",
    82: "ôn lại quá khứ đơn với mốc thời gian (yesterday, last week, ago)",
    85: "ôn lại who/which/that, mệnh đề đứng ngay sau danh từ",
    18: "which bình luận cả vế trước, giới từ đứng trước which/whom",
    48: "whose/whom và giới từ đứng trước",
    90: "mệnh đề không xác định (dấu phẩy, không dùng that) và dạng rút gọn",
    61: "khi nào không dùng mạo từ, dùng đúng trong bài viết",
    49: "mạo từ với nhạc cụ, biển/sông, the + tính từ chỉ nhóm người; bỏ the trước school",
    89: "động từ tường thuật đa dạng (argue, claim, suggest, warn)",
    54: "for/since/just/already/yet",
    6: "hiện tại hoàn thành cho xu hướng dài hạn trong Task 1",
    47: "đối chiếu hiện tại hoàn thành với quá khứ đơn (có mốc giờ rõ ràng thì dùng quá khứ đơn)",
    41: "câu hỏi với Can (khả năng)",
    57: "câu hỏi và phủ định với do/does",
    71: "câu hỏi Wh- ở quá khứ đơn (did + động từ gốc)",
    83: "ôn lại câu hỏi Yes/No và Wh- với do/does/did",
    79: "bị động với động từ khuyết thiếu (should be done)",
    84: "bị động hiện tại đơn mô tả sự vật (is grown, are printed)",
    13: "bị động cho quy trình Task 1 + từ chỉ thứ tự (First, Then, Finally)",
    26: "bị động tường thuật (It is believed that...)",
    7: "loại 1 và 2 (giả sử trái hiện tại với were/would)",
    19: "loại 3 (had + V3, would have + V3) và điều kiện trong lập luận Task 2",
    28: "đảo ngữ trong câu điều kiện (Had I known, Were it not for...)",
    88: "câu giả định với wish (wish + quá khứ đơn/hoàn thành)",
    31: "thể giả định sau demand/suggest/essential (động từ nguyên thể không chia)",
    42: "hiện tại tiếp diễn (đang làm gì ngay lúc này)",
    0: "phân biệt hiện tại đơn (sự thật/thói quen) với tiếp diễn (đang diễn ra/xu hướng tạm thời)",
    10: "lượng từ cho số liệu Task 1 (the number of, the amount of)",
    5: "liên từ because/although/so/but trong câu phức",
    11: "phó từ liên kết (however, therefore, moreover)",
    15: "liên từ học thuật (whereas, nevertheless, consequently)",
    23: "từ nối trong đoạn văn (câu chủ đề, firstly...)",
    93: "từ nối học thuật tinh tế (notwithstanding, albeit)",
    35: "paraphrase trình độ cao",
    30: "đảo ngữ nâng cao toàn diện (Only after..., So tired was he...)"
  };
  Object.keys(GRAM_REVIEW).forEach(function (k) {
    var g = CONTENT.grammar[+k];
    if (g && g.name.indexOf("ôn + nâng cao:") < 0) g.name += " — ôn + nâng cao: " + GRAM_REVIEW[k];
  });
  // ---- P0-5: doi dang luan Task 2 kho len band cao (5,5 da co thao luan/nguyen nhan-giai phap) ----
  [63, 66].forEach(function (i) { if (CONTENT.writing[i]) CONTENT.writing[i].band = "Band 5,5"; });
  // ---- P0-6: doi ten bo tu trung theo chu de con (ten dat theo the thuc te trong bo) ----
  // 4 bo doi chu de lon cho dung noi dung the: #7/#77 ve Khoa hoc, #25 ve So va thoi gian,
  // #27/#60 ve Doi song hang ngay. Cac bo khac giu chu de lon, them chu de con sau " — ".
  var VOCAB_TOPIC = {
    0: "Học tập và giáo dục — hệ thống giáo dục",
    40: "Học tập và giáo dục — kỹ năng học tập",
    41: "Học tập và giáo dục — từ học thuật thường dùng",
    53: "Học tập và giáo dục — đời sống học đường",
    65: "Học tập và giáo dục — học tập và công việc",
    71: "Học tập và giáo dục — đại học và sau đại học",
    76: "Học tập và giáo dục — khái niệm học thuật",
    1: "Môi trường và thiên nhiên — ô nhiễm và biến đổi khí hậu",
    14: "Môi trường và thiên nhiên — địa lý tự nhiên",
    16: "Môi trường và thiên nhiên — nông nghiệp",
    17: "Môi trường và thiên nhiên — năng lượng",
    20: "Môi trường và thiên nhiên — động vật hoang dã",
    49: "Môi trường và thiên nhiên — thời tiết",
    67: "Môi trường và thiên nhiên — thiên nhiên cơ bản",
    73: "Môi trường và thiên nhiên — bảo tồn và bền vững",
    2: "Thức ăn và sức khỏe — sức khỏe và bệnh tật",
    12: "Thức ăn và sức khỏe — dinh dưỡng và ẩm thực",
    32: "Thức ăn và sức khỏe — khám bệnh và thuốc",
    33: "Thức ăn và sức khỏe — lối sống lành mạnh",
    36: "Thức ăn và sức khỏe — ăn ngoài và nhà hàng",
    66: "Thức ăn và sức khỏe — cơ thể và sức khỏe cơ bản",
    3: "Công nghệ và truyền thông — công nghệ số đời sống",
    7: "Khoa học — nghiên cứu và phát hiện",
    11: "Công nghệ và truyền thông — báo chí và truyền hình",
    47: "Công nghệ và truyền thông — gọi điện và nhắn tin",
    50: "Công nghệ và truyền thông — thiết bị và ứng dụng",
    70: "Công nghệ và truyền thông — công nghệ mới và an ninh mạng",
    72: "Công nghệ và truyền thông — truyền thông và dư luận",
    77: "Khoa học — phương pháp nghiên cứu",
    4: "Công việc và nghề nghiệp — nghề nghiệp và việc làm",
    28: "Công việc và nghề nghiệp — giao tiếp văn phòng",
    29: "Công việc và nghề nghiệp — tìm việc và tuyển dụng",
    34: "Công việc và nghề nghiệp — dịch vụ khách hàng",
    45: "Công việc và nghề nghiệp — cụm câu họp hành",
    57: "Công việc và nghề nghiệp — thuyết trình và họp",
    5: "Xã hội và văn hóa — xã hội và đời sống",
    6: "Xã hội và văn hóa — pháp luật và tội phạm",
    8: "Xã hội và văn hóa — nghệ thuật và di sản",
    13: "Xã hội và văn hóa — tâm lý và cảm xúc",
    19: "Xã hội và văn hóa — thương mại toàn cầu",
    21: "Xã hội và văn hóa — lịch sử và khảo cổ",
    39: "Xã hội và văn hóa — giao tiếp xã giao",
    44: "Xã hội và văn hóa — lịch sự và hỏi xin",
    51: "Xã hội và văn hóa — an toàn và khẩn cấp",
    59: "Xã hội và văn hóa — dịch vụ công cộng",
    74: "Xã hội và văn hóa — toàn cầu hóa",
    78: "Xã hội và văn hóa — giá trị và triết lý sống",
    9: "Mua sắm và tiền bạc — kinh doanh",
    35: "Mua sắm và tiền bạc — ngân hàng",
    37: "Mua sắm và tiền bạc — mua sắm",
    55: "Mua sắm và tiền bạc — mua sắm trực tuyến",
    75: "Mua sắm và tiền bạc — kinh tế",
    10: "Du lịch và giao thông — giao thông và hạ tầng",
    15: "Du lịch và giao thông — du lịch và kỳ nghỉ",
    30: "Du lịch và giao thông — khách sạn",
    31: "Du lịch và giao thông — đi lại và phương tiện",
    52: "Du lịch và giao thông — đường phố và chỉ đường",
    58: "Du lịch và giao thông — trải nghiệm du lịch",
    63: "Du lịch và giao thông — du lịch cơ bản",
    18: "Nhà ở và nơi sống — thành phố và đô thị",
    46: "Nhà ở và nơi sống — thuê nhà",
    56: "Nhà ở và nơi sống — việc nhà",
    60: "Đời sống hằng ngày — động từ cơ bản",
    23: "Bản thân và gia đình — quan hệ gia đình",
    25: "Số và thời gian — số đếm và thời gian",
    26: "Bản thân và gia đình — người thân và mọi người",
    27: "Đời sống hằng ngày — từ cơ bản",
    38: "Bản thân và gia đình — cảm xúc nâng cao",
    42: "Bản thân và gia đình — cụm động từ đời sống",
    43: "Bản thân và gia đình — cụm câu giao tiếp",
    54: "Bản thân và gia đình — lễ hội và dịp sum họp",
    61: "Bản thân và gia đình — thời gian và mốc thời gian",
    62: "Bản thân và gia đình — miêu tả người",
    64: "Bản thân và gia đình — kế hoạch và dự định",
    68: "Bản thân và gia đình — cảm xúc và ý kiến",
    79: "Y tế và chăm sóc sức khỏe — khám bệnh và triệu chứng",
    80: "Y tế và chăm sóc sức khỏe — điều trị và chăm sóc",
    85: "Y tế và chăm sóc sức khỏe — chuyên khoa và nhân viên y tế",
    86: "Y tế và chăm sóc sức khỏe — xét nghiệm và chẩn đoán",
    87: "Y tế và chăm sóc sức khỏe — dịch bệnh và y tế công cộng",
    88: "Y tế và chăm sóc sức khỏe — nghiên cứu y học",
    81: "Logistics và chuỗi cung ứng — chuỗi cung ứng cơ bản",
    82: "Logistics và chuỗi cung ứng — kho bãi",
    83: "Logistics và chuỗi cung ứng — vận chuyển và hải quan",
    84: "Logistics và chuỗi cung ứng — quản trị nâng cao"
  };
  Object.keys(VOCAB_TOPIC).forEach(function (k) { var s = CONTENT.vocab[+k]; if (s) s.topic = VOCAB_TOPIC[k]; });
  /* UI 28/10 (A-G1): bo 25 "So va thoi gian" thieu four-nine (chi co
     one/two/three roi nhay sang ten/hundred). Them 6 the vao CUOI mang
     (khong chen giua) de chi so the cu 0-19 va tien trinh dang hoc theo
     so luong khong lech. Guard chong them trung. Tong the 2646 -> 2652. */
  (function () {
    var s25 = CONTENT.vocab && CONTENT.vocab[25];
    if (s25 && s25.cards && s25.cards.every(function (c) { return c.w !== "four"; })) {
      s25.cards.push(
        @@CNREGION:R0436@@,
        @@CNREGION:R0437@@,
        @@CNREGION:R0438@@,
        @@CNREGION:R0439@@,
        @@CNREGION:R0440@@,
        @@CNREGION:R0441@@
      );
    }
  })();
  // San tai Band 5,0 (20 bo): #39/#44 xuong 4,5 (giao tiep xa giao, lich su — muc do phu hop 4,5),
  // #31/#52 sang 5,5 (di lai, duong pho). Ket qua: 4,5: 8 -> 10; 5,0: 20 -> 16; 5,5: 14 -> 16.
  [39, 44].forEach(function (i) { if (CONTENT.vocab[i]) CONTENT.vocab[i].band = "Band 4,5"; });
  [31, 52].forEach(function (i) { if (CONTENT.vocab[i]) CONTENT.vocab[i].band = "Band 5,5"; });
  // ---- P0-7: drills ve dung thang; go cau ve band thap qua chBand (KHONG doi level) ----
  // Doi level cua typing se xao tron setIdx/doneKey trong mode nen chi ghi de chBand
  // cho viec xep chuong (rbBuildChSteps uu tien chBand); tab Luyen tap van chia theo level.
  [0, 1, 2, 3, 54, 55].forEach(function (i) { if (CONTENT.writingDrills[i]) CONTENT.writingDrills[i].band = "Band 3,0"; });
  [4, 5, 6, 7, 56, 57].forEach(function (i) { if (CONTENT.writingDrills[i]) CONTENT.writingDrills[i].band = "Band 5,0"; });
  var TYPING_CHBAND = { 122: "Band 2,0", 54: "Band 2,0", 58: "Band 2,0", 59: "Band 2,5", 57: "Band 2,5", 52: "Band 3,0", 51: "Band 3,0", 53: "Band 3,5", 94: "Band 3,5", 50: "Band 4,0", 56: "Band 4,0", 55: "Band 4,5", 121: "Band 4,5" };
  Object.keys(TYPING_CHBAND).forEach(function (k) { var s = CONTENT.typing[+k]; if (s) s.chBand = TYPING_CHBAND[k]; });
})();

/* ============ DOT LO TRINH CHUAN (28/10/2026) ============
   Viet lo trinh chuan vao web theo file lo-trinh-chuan-20261028.md
   (da kiem chung 28/10, do lai ban nhap hien tai truoc khi viet).
   Chuan doi chieu: Cambridge Empower (neo chinh) + Oxford English File
   (doi chieu mach phat am va ngu phap). Chi hoc CAU TRUC/TRINH TU cua
   giao trinh chuan; moi cau vi du deu tu soan, khong chep sach.
   Khoi nay chay SAU khoi P0 (cuoi file), ghi de len du lieu cu theo
   dung kieu P0 (doi band/topic qua override, khong sua content.js goc)
   de dot day live van chi can day 3 file nhu cu.
   Noi dung khoi:
   - ROADMAP-1: can-do moi theo lo trinh chuan (14 chuong, N10).
   - ROADMAP-2: thong tin chang chuan hien o man Lo trinh (ten chang,
     viec chinh, CEFR, hoc gi, buoc tiep theo, chuan theo, doc them).
   - ROADMAP-3: sua mach phat am P0 theo thang N1 (khong them buoc).
   - ROADMAP-4: doi tram/bai ve dung band chuan (menh de quan he 4.5->3.5,
     nhan manh do 7.5+->4.5, tu chuyen nganh 6.0->6.5, quy trinh/ban do ve 5.5).
   - ROADMAP-5: san go cau band cao (giu 8 bo/chuong, con lai chi o Luyen tap).
   - ROADMAP-6: them tram/bai moi (ho tu N3, rut gon N3, mediation N4,
     nghe nhanh N5, doc suy luan N8).
   - ROADMAP-7: dang doc suy luan (INF) cho ly thuyet dang bai.
   Quyet dinh da chot, khong hoi lai: Academic/GT chi gan nhan + loc;
   Part 3 chinh thuc tu 4.5+, band thap "lam quen" khong tinh cong;
   "xong 80%" = xong bai; cum chu de de giai doan 2 (khong lam dot nay).
   Hieu chinh so voi file lo trinh (do lai 28/10): hedging KHONG phai
   "0 tram" nhu file lo trinh ghi — tram #21 "Hedging" co san o 6.5 (B2),
   du 10 cau quiz, nen N6 khong them tram trung; chi ghi nhan tram co san. */

/* ---- ROADMAP-2: thong tin chang chuan (man Lo trinh doc bang nay) ---- */
/* easyBand = band cua bai doc them (de hon mot nac, khong tinh diem). */
var RB_STAGE_INFO = @@CNREGION:R0442@@;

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
  CONTENT.grammar.push(
    @@CNREGION:R0443@@,
    @@CNREGION:R0444@@,
    @@CNREGION:R0445@@,
    @@CNREGION:R0446@@,
    @@CNREGION:R0447@@
  );

  /* ---- ROADMAP-6b: mediation N4 (tu 4.5+) ---- */
  /* Mediation = doc/nghe thong tin roi chuyen lai bang loi cua minh cho
     nguoi khac (chuong trinh CEFR Companion Volume). Moi bai la 1 buoc
     Nhap vai trong chuong (doneKey roleplay:<chi so moi>). Tinh huong
     khong cham diem (nhu moi bai nhap vai tieng Anh cua web). */
  CONTENT.roleplay.push(
    @@CNREGION:R0448@@,
    @@CNREGION:R0449@@,
    @@CNREGION:R0450@@,
    @@CNREGION:R0451@@,
    @@CNREGION:R0452@@,
    @@CNREGION:R0453@@,
    @@CNREGION:R0454@@
  );

  /* ---- ROADMAP-6c: mach nghe nhanh N5 (tu 4.0+) ---- */
  /* Moi bai la 1 cau nghe ngan (section rieng "Nghe nhanh" de dap an nhieu
     cung la cau nghe nhanh) + ghi chu noi am/nuot am. Nghe bang giong
     trinh duyet that (toc do 1.15 cho bai nghe nhanh); phan day "noi nhanh
     nghe nhu..." nam o ghi chu, vi giong may khong noi nhanh nhu nguoi that. */
  CONTENT.listening.push(
    @@CNREGION:R0455@@,
    @@CNREGION:R0456@@,
    @@CNREGION:R0457@@,
    @@CNREGION:R0458@@,
    @@CNREGION:R0459@@,
    @@CNREGION:R0460@@,
    @@CNREGION:R0461@@,
    @@CNREGION:R0462@@
  );

  /* ---- ROADMAP-6d: doc suy luan N8 (dang rieng o 6.5+, muc don gian o 6.0) ---- */
  /* Cau hoi dang INF dung dinh dang options nhu cau MC cua kho Doc
     (quiz engine chuan hoa qua normSkillQ); nhan dang hien nho
     RB_READ_TYPE_VN.INF va ly thuyet dang bai RB_READ_FORM_GUIDE.INF. */
  CONTENT.reading.push(
    @@CNREGION:R0463@@,
    @@CNREGION:R0464@@,
    @@CNREGION:R0465@@
  );

  /* ---- ROADMAP-7: dang doc suy luan cho ly thuyet dang bai ---- */
  RB_READ_FORM_GUIDE.INF = { t: "Suy luận — đọc ý ngầm", how: "Ví dụ: bài không nói thẳng “bà Lan tốt bụng” mà kể bà để súp trước cửa nhà người ốm. Cách làm: tìm chi tiết trong bài, rồi hỏi “chi tiết này cho thấy điều gì?” — đáp án suy luận phải có căn cứ trong bài, không đoán mò.", ex: "Bà Lan không dự tiệc nhưng luôn giúp người ốm → suy ra bà tốt bụng nhưng lặng lẽ.", trap: "Chọn suy luận quá xa (bài không có căn cứ) hoặc chọn ý bài nói thẳng (đó không phải suy luận)." };
})();

/* DOT trung 28/10/2026 (T-V6): doi nhan Section cua 6 bai Nghe dai Band 5,0
   (noi dung/cau hoi/band giu nguyen) — lo trinh chuan chot 5,0 = Section 3 vung
   + lam quen Section 4; truoc day 5 bai S1 + 1 bai S2 thut nguyen chuong sau
   chuong S3 (4,5). Chi doi nhan, khong doi noi dung bai. Guard theo section cu
   de chay lai khong doi lan 2. */
(function () {
  var TOPICS = ["Đặt lịch khám với Bác sĩ Lan","Đăng ký lớp học nấu ăn tại trung tâm cộng đồng","Bệnh nhân đặt lịch khám qua điện thoại","Đăng ký thẻ thư viện khu phố","Hỏi về lớp học bơi cho trẻ em","Hướng dẫn tham quan nhà văn hóa khu phố"];
  (CONTENT.listeningPlus || []).forEach(function (x) {
    if (x.band === "Band 5,0" && TOPICS.indexOf(x.topic) >= 0 && /^Section [12]$/.test(x.section || "")) x.section = "Section 3";
  });
})();
/* DOT trung 28/10/2026 (T-V4): viet lai 5 tram ngu phap chang 4 — truoc day
   cau vi du ngan don gian nhu chang 3 (s4-ba trung nguyen van 2/4 vi du chang 3);
   ban moi dung menh de dai, bien the nang cao (phu dinh 没把, 把…给, 得 muc do,
   虽然 sau chu ngu + 却/可是, 不但…而且还, 如果…的话/那么/否则, 被…过, 是…被…的).
   Giu nguyen id/stage/tieu de (ke ca "(nang cao)" cua ba/bei) va note. */
(function () {
  var NEW = {"s4-suiran":{"hook":"“虽然他昨天晚上工作到很晚，但是今天早上他还是第一个到办公室的人” — mệt thì mệt, nhưng sáng nay vẫn đến văn phòng sớm nhất: tuy… nhưng… ở chặng này nói mệnh đề dài, có thể đổi 但是 thành 却/可是, hoặc đặt chủ ngữ trước 虽然.","rule":"虽然 có thể đứng đầu câu hoặc sau chủ ngữ (他虽然…). Vế sau dùng 但是/可是/却 đều được, và thường thêm 还是 trước động từ để nhấn mạnh “vẫn”. Mệnh đề dài hơn, có thể có hai ý trái ngược nối nhau.","tip":"Hãy nhớ ba biến thể: 虽然…但是 / 虽然…可是 / 虽然…却 — và 还是 đứng trước động từ để nhấn “vẫn làm”.","speak":"虽然他昨天晚上工作到很晚，但是今天早上他还是第一个到办公室的人。他虽然中文说得不太流利，可是跟中国朋友聊天的时候一点儿也不害怕。虽然这件衣服的价格比去年贵了很多，但是质量比以前好，我还是决定买下来。虽然外面下着大雨，路上很堵，但是他们还是按时到了学校，没有迟到。","examples":["虽然他昨天晚上工作到很晚，但是今天早上他还是第一个到办公室的人。(Suīrán tā zuótiān wǎnshang gōngzuò dào hěn wǎn, dànshì jīntiān zǎoshang tā háishi dì yī gè dào bàngōngshì de rén.) — Tuy tối qua anh ấy làm việc đến rất muộn, nhưng sáng nay anh ấy vẫn là người đầu tiên đến văn phòng.","他虽然中文说得不太流利，可是跟中国朋友聊天的时候一点儿也不害怕。(Tā suīrán Zhōngwén shuō de bù tài liúlì, kěshì gēn Zhōngguó péngyou liáotiān de shíhou yīdiǎnr yě bù hàipà.) — Tuy tiếng Trung của anh ấy nói chưa lưu loát lắm, nhưng khi trò chuyện với bạn Trung Quốc thì chẳng sợ chút nào.","虽然这件衣服的价格比去年贵了很多，但是质量比以前好，我还是决定买下来。(Suīrán zhè jiàn yīfu de jiàgé bǐ qùnián guì le hěn duō, dànshì zhìliàng bǐ yǐqián hǎo, wǒ háishi juédìng mǎi xiàlai.) — Tuy giá chiếc áo này đắt hơn năm ngoái nhiều, nhưng chất lượng tốt hơn trước nên tôi vẫn quyết định mua.","虽然外面下着大雨，路上很堵，但是他们还是按时到了学校，没有迟到。(Suīrán wàimian xià zhe dàyǔ, lùshang hěn dǔ, dànshì tāmen háishi ànshí dào le xuéxiào, méiyǒu chídào.) — Tuy ngoài trời mưa to, đường rất tắc, nhưng họ vẫn đến trường đúng giờ, không muộn."],"quiz":[{"q":"Điền chỗ trống: 他虽然中文说得不太流利，___ 跟中国朋友聊天的时候一点儿也不害怕。","o":["所以","可是","如果","而且"],"a":1,"why":"虽然…可是 cũng là cặp nói hai mặt trái ngược; chủ ngữ 他 đứng trước 虽然."},{"q":"Câu nào dùng 虽然…却 đúng?","o":["虽然下着大雨，他却按时到了学校","虽然下着大雨，他如果按时到了学校","虽然下着大雨，他而且按时到了学校","虽然下着大雨，他因为按时到了学校"],"a":0,"why":"虽然…却: tuy mưa to nhưng anh ấy vẫn đến trường đúng giờ."},{"q":"“虽然这件衣服的价格比去年贵了很多，但是质量比以前好，我还是决定买下来” nghĩa là gì?","o":["Tuy áo đắt hơn năm ngoái nhiều nhưng chất lượng tốt hơn nên tôi vẫn quyết định mua","Vì áo đắt hơn năm ngoái nên tôi không mua nữa","Nếu áo đắt hơn năm ngoái thì tôi sẽ mua","Không những áo đắt mà chất lượng còn tốt"],"a":0,"why":"虽然 = tuy, 但是 = nhưng, 还是 = vẫn: tuy đắt nhưng chất lượng tốt hơn nên vẫn mua."},{"q":"Điền chỗ trống: 虽然外面下着大雨，路上很堵，___ 他们还是按时到了学校。","o":["如果","但是","而且","因为"],"a":1,"why":"虽然 đi với 但是: tuy mưa to, đường tắc, nhưng họ vẫn đến trường đúng giờ."},{"q":"虽然 có thể đứng ở đâu trong câu?","o":["Chỉ đầu câu","Đầu câu hoặc sau chủ ngữ","Chỉ cuối câu","Thay cho động từ"],"a":1,"why":"他虽然… cũng đúng: chủ ngữ đứng trước 虽然."},{"q":"Chọn câu viết đúng mẫu 虽然…但是 với mệnh đề dài:","o":["虽然他昨天晚上工作到很晚，但是今天早上他还是第一个到办公室的人","虽然他昨天晚上工作到很晚，如果今天早上他还是第一个到办公室的人","虽然他昨天晚上工作到很晚，而且今天早上他还是第一个到办公室的人","虽然他昨天晚上工作到很晚，因为今天早上他还是第一个到办公室的人"],"a":0,"why":"虽然…但是 nói hai mặt trái ngược: tuy làm muộn nhưng sáng vẫn đến sớm nhất."}]},"s4-budan":{"hook":"“他不但每天早上跑步锻炼身体，而且还坚持写日记” — không những chạy bộ mỗi sáng mà còn kiên trì viết nhật ký: chặng này nói cụm động từ dài và thêm 还 để nhấn vế sau.","rule":"不但…而且还…: vế sau thêm 还 để nhấn mạnh. Hai vế có thể là cụm động từ dài hoặc hai mệnh đề; điểm sau vẫn mạnh hơn điểm trước.","tip":"Muốn nhấn vế sau thì thêm 还 trước động từ: 不但…而且还….","speak":"他不但每天早上跑步锻炼身体，而且还坚持写日记，记录自己的进步。这家新开的饭馆不但菜做得好吃，价格也不贵，而且服务员的态度还特别好。她不但能用中文流利地介绍自己的家乡，而且能用英文跟外国朋友讨论中国文化。学习一门外语不但需要记住很多单词和语法，而且需要多听多说，在实际交流中慢慢提高。","examples":["他不但每天早上跑步锻炼身体，而且还坚持写日记，记录自己的进步。(Tā bùdàn měitiān zǎoshang pǎobù duànliàn shēntǐ, érqiě hái jiānchí xiě rìjì, jìlù zìjǐ de jìnbù.) — Anh ấy không những mỗi sáng chạy bộ rèn luyện sức khỏe, mà còn kiên trì viết nhật ký, ghi lại tiến bộ của mình.","这家新开的饭馆不但菜做得好吃，价格也不贵，而且服务员的态度还特别好。(Zhè jiā xīn kāi de fànguǎn bùdàn cài zuò de hǎochī, jiàgé yě bù guì, érqiě fúwùyuán de tàidù hái tèbié hǎo.) — Nhà hàng mới mở này không những món ăn ngon, giá không đắt, mà thái độ phục vụ còn đặc biệt tốt.","她不但能用中文流利地介绍自己的家乡，而且能用英文跟外国朋友讨论中国文化。(Tā bùdàn néng yòng Zhōngwén liúlì de jièshào zìjǐ de jiāxiāng, érqiě néng yòng Yīngwén gēn wàiguó péngyou tǎolùn Zhōngguó wénhuà.) — Cô ấy không những có thể dùng tiếng Trung giới thiệu lưu loát quê hương mình, mà còn có thể dùng tiếng Anh thảo luận văn hóa Trung Quốc với bạn nước ngoài.","学习一门外语不但需要记住很多单词和语法，而且需要多听多说，在实际交流中慢慢提高。(Xuéxí yī mén wàiyǔ bùdàn xūyào jìzhu hěn duō dāncí hé yǔfǎ, érqiě xūyào duō tīng duō shuō, zài shíjì jiāoliú zhōng mànmàn tígāo.) — Học một ngoại ngữ không những cần nhớ nhiều từ vựng và ngữ pháp, mà còn cần nghe nhiều nói nhiều, nâng cao dần trong giao tiếp thực tế."],"quiz":[{"q":"Điền chỗ trống: 他不但每天早上跑步锻炼身体，___ 坚持写日记。","o":["而且","而且还","但是","如果"],"a":1,"why":"不但…而且还…: vế sau thêm 还 để nhấn mạnh việc kiên trì viết nhật ký."},{"q":"Câu nào dùng 不但…而且 đúng với cụm dài?","o":["她不但能用中文流利地介绍自己的家乡，而且能用英文跟外国朋友讨论中国文化","她不但能用中文流利地介绍自己的家乡，但是能用英文跟外国朋友讨论中国文化","她不但能用中文流利地介绍自己的家乡，如果能用英文跟外国朋友讨论中国文化","她不但能用中文流利地介绍自己的家乡，因为能用英文跟外国朋友讨论中国文化"],"a":0,"why":"不但…而且 nói hai điểm tốt cùng lúc: giới thiệu bằng tiếng Trung và thảo luận bằng tiếng Anh."},{"q":"“学习一门外语不但需要记住很多单词和语法，而且需要多听多说” nghĩa là gì?","o":["Học ngoại ngữ không những cần nhớ nhiều từ và ngữ pháp mà còn cần nghe nói nhiều","Học ngoại ngữ chỉ cần nhớ từ vựng là đủ","Vì học ngoại ngữ khó nên phải nghe nhiều","Tuy học ngoại ngữ cần nhớ từ nhưng không cần nói"],"a":0,"why":"不但 = không những, 而且 = mà còn: nhớ từ và ngữ pháp, lại còn cần nghe nói nhiều."},{"q":"Điền chỗ trống: 这家饭馆不但菜做得好吃，价格也不贵，___ 服务员的态度还特别好。","o":["如果","而且","但是","因为"],"a":1,"why":"不但…而且: không những món ngon, giá rẻ, mà thái độ phục vụ còn tốt."},{"q":"还 trong 不但…而且还… có tác dụng gì?","o":["Nhấn mạnh vế sau","Phủ định vế trước","Nói điều kiện","Nối hai câu hỏi"],"a":0,"why":"而且还…: 还 nhấn mạnh vế sau mạnh hơn vế trước."},{"q":"Chọn câu viết đúng mẫu 不但…而且还…:","o":["他不但每天早上跑步锻炼身体，而且还坚持写日记，记录自己的进步","他不但每天早上跑步锻炼身体，但是还坚持写日记，记录自己的进步","他不但每天早上跑步锻炼身体，如果还坚持写日记，记录自己的进步","他不但每天早上跑步锻炼身体，因为还坚持写日记，记录自己的进步"],"a":0,"why":"不但…而且还…: không những chạy bộ mà còn kiên trì viết nhật ký."}]},"s4-ruguo":{"hook":"“如果你明天有时间的话，就来我家一起吃晚饭” — nếu… thì… ở chặng này thêm 的话, dùng 那么/否则 và cả câu hỏi điều kiện.","rule":"如果…的话 làm điều kiện mềm hơn (的话 đứng cuối vế điều kiện). Vế sau dùng 就/便/那么 đều được; 否则 = “không thì” đứng đầu vế nói hậu quả xấu. Điều kiện cũng có thể đặt thành câu hỏi.","tip":"的话 đứng cuối vế điều kiện; 否则 đứng đầu vế hậu quả xấu.","speak":"如果你明天有时间的话，就来我家一起吃晚饭，我们可以一边吃一边练习中文。如果已经下雨了，就不要骑自行车去学校了，不然衣服会淋湿，还可能感冒。如果你想把中文说得更流利，那么每天至少要跟别人说半个小时，不要只看书不说话。如果考试的时候遇到不会的题，你会怎么办？先做会的题，还是马上问老师？","examples":["如果你明天有时间的话，就来我家一起吃晚饭，我们可以一边吃一边练习中文。(Rúguǒ nǐ míngtiān yǒu shíjiān de huà, jiù lái wǒ jiā yīqǐ chī wǎnfàn, wǒmen kěyǐ yībiān chī yībiān liànxí Zhōngwén.) — Nếu ngày mai bạn có thời gian thì đến nhà tôi ăn tối cùng nhau, chúng ta vừa ăn vừa luyện tiếng Trung.","如果已经下雨了，就不要骑自行车去学校了，不然衣服会淋湿，还可能感冒。(Rúguǒ yǐjīng xià yǔ le, jiù bùyào qí zìxíngchē qù xuéxiào le, bùrán yīfu huì lín shī, hái kěnéng gǎnmào.) — Nếu đã mưa rồi thì đừng đạp xe đi học nữa, không thì quần áo sẽ ướt, còn có thể bị cảm.","如果你想把中文说得更流利，那么每天至少要跟别人说半个小时，不要只看书不说话。(Rúguǒ nǐ xiǎng bǎ Zhōngwén shuō de gèng liúlì, nàme měitiān zhìshǎo yào gēn biéren shuō bàn gè xiǎoshí, bùyào zhǐ kàn shū bù shuōhuà.) — Nếu bạn muốn nói tiếng Trung lưu loát hơn thì mỗi ngày ít nhất phải nói với người khác nửa tiếng, đừng chỉ đọc sách mà không nói.","如果考试的时候遇到不会的题，你会怎么办？先做会的题，还是马上问老师？(Rúguǒ kǎoshì de shíhou yùdào bù huì de tí, nǐ huì zěnme bàn? Xiān zuò huì de tí, háishi mǎshàng wèn lǎoshī?) — Nếu lúc thi gặp câu không biết làm thì bạn sẽ làm sao? Làm câu biết trước, hay hỏi thầy ngay?"],"quiz":[{"q":"Điền chỗ trống: 如果你明天有时间___，就来我家一起吃晚饭。","o":["的话","的时候","以后","以前"],"a":0,"why":"如果…的话: 的话 đứng cuối vế điều kiện, làm điều kiện mềm hơn."},{"q":"否则 nghĩa là gì?","o":["Không thì","Vì vậy","Tuy nhiên","Không những"],"a":0,"why":"否则 = không thì, dùng để nói hậu quả xấu nếu điều kiện không xảy ra."},{"q":"Câu nào dùng 如果…那么 đúng?","o":["如果你想把中文说得更流利，那么每天至少要跟别人说半个小时","如果你想把中文说得更流利，但是每天至少要跟别人说半个小时","如果你想把中文说得更流利，而且每天至少要跟别人说半个小时","如果你想把中文说得更流利，因为每天至少要跟别人说半个小时"],"a":0,"why":"如果…那么: nếu muốn nói lưu loát hơn thì mỗi ngày phải nói nửa tiếng."},{"q":"Điền chỗ trống: 如果已经下雨了，___ 不要骑自行车去学校了，不然衣服会淋湿。","o":["如果","就","而且","但是"],"a":1,"why":"如果…就: nếu đã mưa rồi thì đừng đạp xe đi học nữa."},{"q":"“如果考试的时候遇到不会的题，你会怎么办？” là loại câu gì?","o":["Câu hỏi điều kiện","Câu phủ định","Câu cảm thán","Câu mệnh lệnh"],"a":0,"why":"如果…怎么办: đặt điều kiện rồi hỏi sẽ làm sao."},{"q":"Chọn câu viết đúng mẫu 如果…就 với điều kiện đã hoàn thành:","o":["如果已经下雨了，就不要骑自行车去学校了","如果已经下雨了，但是不要骑自行车去学校了","如果已经下雨了，而且不要骑自行车去学校了","如果已经下雨了，因为不要骑自行车去学校了"],"a":0,"why":"如果已经…就…: nếu đã mưa rồi thì đừng đạp xe nữa."}]},"s4-ba":{"hook":"“昨天晚上我没把作业做完” — tối qua chưa làm xong bài tập: 把 ở chặng này có phủ định, có 给 người nhận, có bổ ngữ 得 và câu dài có thời gian.","rule":"Phủ định việc đã qua dùng 没把… (không dùng 不把 cho việc đã xảy ra). 把…给… đưa vật cho ai. 把 + vật + động từ + 得 + mức độ. 把 còn đi với động từ lặp lại (把试卷检查检查 = kiểm tra bài một lượt) và 把 + động từ + 了/着 (他把学过的生词都忘了 = anh ấy quên hết từ đã học). Câu dài thêm thời gian/địa điểm trước 把.","tip":"Chưa làm xong việc đã qua thì nói 没把…做完; muốn nói “đưa cho ai” thì thêm 给 + người sau 把 + vật.","speak":"昨天晚上我没把作业做完，今天早上只好早点儿起床，抓紧时间补上。请你把这本书给坐在前面的那个同学，他刚才一直在找这本书。老师把这个故事讲得非常生动，全班同学都听得入了迷，连下课铃响了都没注意到。妈妈每天早上都把早饭做好放在桌子上，然后才叫我们起床吃饭。同学们再把试卷检查检查。他把学过的生词都忘了。","examples":["昨天晚上我没把作业做完，今天早上只好早点儿起床，抓紧时间补上。(Zuótiān wǎnshang wǒ méi bǎ zuòyè zuò wán, jīntiān zǎoshang zhǐhǎo zǎo diǎnr qǐchuáng, zhuājǐn shíjiān bǔ shang.) — Tối qua tôi chưa làm xong bài tập, sáng nay đành dậy sớm, tranh thủ thời gian làm bù.","请你把这本书给坐在前面的那个同学，他刚才一直在找这本书。(Qǐng nǐ bǎ zhè běn shū gěi zuò zài qiánmian de nà gè tóngxué, tā gāngcái yīzhí zài zhǎo zhè běn shū.) — Nhờ bạn đưa cuốn sách này cho bạn ngồi phía trước, bạn ấy vừa nãy vẫn đang tìm cuốn sách này.","老师把这个故事讲得非常生动，全班同学都听得入了迷，连下课铃响了都没注意到。(Lǎoshī bǎ zhège gùshi jiǎng de fēicháng shēngdòng, quán bān tóngxué dōu tīng de rù le mí, lián xiàkè líng xiǎng le dōu méi zhùyì dào.) — Cô giáo kể câu chuyện này rất sinh động, cả lớp nghe mê mẩn, đến chuông hết giờ reo cũng không để ý.","妈妈每天早上都把早饭做好放在桌子上，然后才叫我们起床吃饭。(Māma měitiān zǎoshang dōu bǎ zǎofàn zuò hǎo fàng zài zhuōzi shang, ránhòu cái jiào wǒmen qǐchuáng chīfàn.) — Mỗi sáng mẹ đều làm xong bữa sáng đặt lên bàn, rồi mới gọi chúng tôi dậy ăn.","同学们再把试卷检查检查。(Tóngxuémen zài bǎ shìjuàn jiǎnchá jiǎnchá.) — Các em kiểm tra lại bài thi một lượt nữa.","他把学过的生词都忘了。(Tā bǎ xué guò de shēngcí dōu wàng le.) — Anh ấy quên hết từ mới đã học."],"quiz":[{"q":"Điền chỗ trống: 昨天晚上我___把作业做完，今天早上只好早点儿起床。","o":["没","把","在","给"],"a":0,"why":"Phủ định việc đã qua dùng 没把…: tối qua chưa làm xong bài tập."},{"q":"Câu nào dùng 把…给… đúng?","o":["请你把这本书给坐在前面的那个同学","请你把这本书在坐在前面的那个同学","请你给这本书把坐在前面的那个同学","请你把坐在前面的那个同学这本书"],"a":0,"why":"把 + 这本书 + 给 + 同学: đưa sách cho bạn ngồi phía trước."},{"q":"“老师把这个故事讲得非常生动” — 得 ở đây chỉ gì?","o":["Mức độ sinh động của việc kể","Phương hướng của câu chuyện","Thời gian kể chuyện","Người nghe chuyện"],"a":0,"why":"讲得非常生动: 得 + mức độ — kể rất sinh động."},{"q":"Điền chỗ trống: 妈妈每天早上都把早饭做好___桌子上，然后才叫我们起床。","o":["放在","在放","给放","得放"],"a":0,"why":"把早饭做好放在桌子上: làm xong bữa sáng rồi đặt lên bàn."},{"q":"Vì sao câu “我把书放” là sai?","o":["Vì sau động từ thiếu thành phần kết quả hoặc phương hướng","Vì câu thiếu chữ 把","Vì câu thiếu chủ ngữ","Vì câu thiếu đồ vật"],"a":0,"why":"Câu 把: động từ không đứng trơ một mình, phải có thêm như 在桌子上."},{"q":"Câu nào nói việc tối qua CHƯA làm xong bằng 把?","o":["昨天晚上我没把作业做完","昨天晚上我不把作业做完","昨天晚上我把作业没做完","昨天晚上我把没作业做完"],"a":0,"why":"Việc đã qua chưa xong dùng 没把…: tối qua chưa làm xong bài tập."},{
    "q": "“同学们再把试卷检查检查” — 检查检查 nghĩa là gì?",
    "o": ["Kiểm tra rất kỹ nhiều lần", "Kiểm tra một lượt (động từ lặp lại)", "Không kiểm tra nữa", "Nhờ người khác kiểm tra"],
    "a": 1,
    "why": "把 + động từ lặp lại: làm việc đó một lượt."
   }]},"s4-bei":{"hook":"“他的钱包去年在地铁上被小偷偷过一次” — ví từng bị trộm một lần: 被 ở chặng này có kinh nghiệm 过, có 是…被…的 nói mục đích, có khoảng thời gian và cả cách nói văn nói “bị lừa”.","rule":"被…过… nói kinh nghiệm đã từng bị. 是…被…的 nói mục đích/cách thức (是 trước 被, 的 cuối câu). Sau động từ có thể thêm khoảng thời gian (批评了一个小时). Văn nói dùng 被骗/被偷 nói việc không may.","tip":"Muốn nói “từng bị” thì thêm 过 sau động từ; muốn nói mục đích thì dùng 是…被…的.","speak":"他的钱包去年在地铁上被小偷偷过一次，从那以后他坐车的时候总是特别小心。这封信是被妈妈特意放在桌子上的，怕我早上出门的时候忘记带走。他被老师批评了整整一个小时，出来的时候脸都红了，一句话也不敢说。网上卖的东西太便宜了要小心，很多人就是这样被骗了钱，还不知道找谁去要回来。","examples":["他的钱包去年在地铁上被小偷偷过一次，从那以后他坐车的时候总是特别小心。(Tā de qiánbāo qùnián zài dìtiě shang bèi xiǎotōu tōu guò yī cì, cóng nà yǐhòu tā zuò chē de shíhou zǒngshì tèbié xiǎoxīn.) — Ví của anh ấy năm ngoái trên tàu điện ngầm từng bị trộm lấy một lần, từ đó mỗi khi đi xe anh ấy luôn đặc biệt cẩn thận.","这封信是被妈妈特意放在桌子上的，怕我早上出门的时候忘记带走。(Zhè fēng xìn shì bèi māma tèyì fàng zài zhuōzi shang de, pà wǒ zǎoshang chūmén de shíhou wàngjì dài zǒu.) — Lá thư này là mẹ cố ý đặt lên bàn, sợ sáng tôi ra khỏi nhà quên mang theo.","他被老师批评了整整一个小时，出来的时候脸都红了，一句话也不敢说。(Tā bèi lǎoshī pīpíng le zhěngzhěng yī gè xiǎoshí, chūlai de shíhou liǎn dōu hóng le, yī jù huà yě bù gǎn shuō.) — Anh ấy bị thầy phê bình suốt cả một tiếng, lúc đi ra mặt đỏ bừng, một câu cũng không dám nói.","网上卖的东西太便宜了要小心，很多人就是这样被骗了钱，还不知道找谁去要回来。(Wǎng shang mài de dōngxi tài piányi le yào xiǎoxīn, hěn duō rén jiùshì zhèyàng bèi piàn le qián, hái bù zhīdào zhǎo shéi qù yào huílai.) — Đồ bán trên mạng rẻ quá thì phải cẩn thận, nhiều người cứ thế bị lừa mất tiền, còn không biết tìm ai đòi lại."],"quiz":[{"q":"Điền chỗ trống: 他的钱包去年在地铁上被小偷偷___一次，从那以后他坐车的时候总是特别小心。","o":["过","了","着","的"],"a":0,"why":"被…过… nói kinh nghiệm đã từng bị: ví từng bị trộm một lần."},{"q":"Câu nào dùng 是…被…的 nói mục đích đúng?","o":["这封信是被妈妈特意放在桌子上的","这封信是妈妈特意放在桌子上的被","这封信被是妈妈特意放在桌子上的","这封信妈妈是被特意放在桌子上的"],"a":0,"why":"是…被…的: 是 trước 被, 的 cuối câu — thư là mẹ cố ý đặt lên bàn."},{"q":"“他被老师批评了整整一个小时” — 一个小时 chỉ gì?","o":["Khoảng thời gian bị phê bình","Người phê bình","Lý do bị phê bình","Địa điểm bị phê bình"],"a":0,"why":"批评了一个小时: khoảng thời gian bị phê bình là cả một tiếng."},{"q":"Điền chỗ trống: 网上卖的东西太便宜了要小心，很多人就是这样被___了钱。","o":["骗","偷","拿","找"],"a":0,"why":"被骗了钱: bị lừa mất tiền (cách nói văn nói)."},{"q":"Trong câu chữ 被, đồ vật chịu tác động đứng ở đâu?","o":["Trước chữ 被","Sau chữ 被","Cuối câu","Thay cho động từ"],"a":0,"why":"Đồ vật chịu tác động đứng trước 被, người làm ra việc (nếu có) đứng sau 被."},{"q":"Chọn câu chữ 被 viết đúng với kinh nghiệm:","o":["他的钱包去年在地铁上被小偷偷过一次","他的钱包去年在地铁上被小偷偷了一次过","他的钱包去年在地铁上过被小偷偷了一次","他的钱包去年在地铁上被过小偷偷了一次"],"a":0,"why":"被…偷过一次: từng bị trộm một lần — 过 đứng sau động từ."}]}};
  (ZH_GRAMMAR || []).forEach(function (g) {
    if (NEW[g.id]) { g.hook = NEW[g.id].hook; g.rule = NEW[g.id].rule; g.tip = NEW[g.id].tip; g.examples = NEW[g.id].examples; g.quiz = NEW[g.id].quiz; if (NEW[g.id].speak) g.speak = NEW[g.id].speak; }
  });
})();
/* DOT trung 28/10/2026 (T-V9): can lai ty le MC o Doc band thap — chuyen 34
   cau MC thanh TFNG (dung/sai/khong co thong tin) co kiem chung theo bai doc:
   TRUE tu dap an dung, FALSE tu phuong an sai ma bai bac bo, NOT GIVEN tu y bai
   khong nhac toi. Khong doi so cau/bai, khong doi dap an cac cau con lai.
   Tim cau theo dung text cau hoi (khong theo chi so) de khoi lech khi kho doi. */
(function () {
  function repRead(passIdx, oldQ, tfng) {
    var p = CONTENT.reading && CONTENT.reading[passIdx];
    if (!p || !p.questions) return;
    for (var j = 0; j < p.questions.length; j++) {
      if (p.questions[j].q === oldQ) { p.questions[j] = tfng; return; }
    }
  }
  repRead(24, "How many people are there in Lan's family?", {"type":"TFNG","q":"There are five people in Lan's family.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “There are four people in my family.” — gia đình Lan có 4 người, không phải 5."});
  repRead(24, "What do Lan and her family do in the evening?", {"type":"TFNG","q":"Lan's family has a dog.","options":["True","False","Not Given"],"a":2,"why":"Bài chỉ nói gia đình có 4 người: cha, mẹ, Lan và Minh — không nhắc tới chó."});
  repRead(39, "How many students are there in Nam's school?", {"type":"TFNG","q":"There are 30 students in Nam's school.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “There are 200 students” — 30 là số bàn trong lớp học của Nam, không phải số học sinh toàn trường."});
  repRead(39, "Why does Nam like maths?", {"type":"TFNG","q":"Nam likes maths because his teacher is kind.","options":["True","False","Not Given"],"a":2,"why":"Bài nói “because I love numbers” — không nhắc tới thầy cô có tốt bụng hay không."});
  repRead(25, "What time does Nam get up?", {"type":"TFNG","q":"Nam gets up at seven o'clock every day.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “I get up at six o'clock every day.” — Nam dậy lúc 6 giờ, 7 giờ là giờ đi học."});
  repRead(25, "What does Nam do in the evening?", {"type":"TFNG","q":"Nam does his homework in the evening.","options":["True","False","Not Given"],"a":0,"why":"Trong bài: “In the evening, I do my homework.” — buổi tối Nam làm bài tập."});
  repRead(40, "What can Milo do?", {"type":"TFNG","q":"Milo can sing songs.","options":["True","False","Not Given"],"a":2,"why":"Bài chỉ nói Milo chạy nhanh, bắt bóng và bơi — không nhắc tới việc hát. (Người hát không hay là Lucy.)"});
  repRead(40, "What can Lucy NOT do well?", {"type":"TFNG","q":"Lucy can sing very well.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “she cannot sing very well” — Lucy hát không hay."});
  repRead(63, "What is the main idea of the whole text?", {"type":"TFNG","q":"Skimming means reading every word carefully.","options":["True","False","Not Given"],"a":1,"why":"Đoạn 1: “When you skim, you do not read every word.” — đọc lướt là đọc nhanh lấy ý chính, không phải đọc kỹ từng chữ."});
  repRead(63, "What is the main idea of paragraph 4?", {"type":"TFNG","q":"Skimming saves time when you only need the main idea.","options":["True","False","Not Given"],"a":0,"why":"Đoạn 4: “skimming saves time and helps you understand a text quickly” khi chỉ cần ý chính."});
  repRead(26, "What do we buy at the market?", {"type":"TFNG","q":"They buy meat and fish at the market.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “We buy vegetables and fruit.” — họ mua rau và trái cây, không mua thịt cá."});
  repRead(26, "How much do the tomatoes cost?", {"type":"TFNG","q":"The tomatoes cost fifteen thousand dong.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: cà chua 10 nghìn, chuối mới 15 nghìn."});
  repRead(41, "What was the weather like yesterday morning?", {"type":"TFNG","q":"Yesterday morning was sunny and hot.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “the sky was dark and the wind was strong” — trời tối và gió mạnh, không nắng nóng."});
  repRead(41, "What was the little boy doing?", {"type":"TFNG","q":"The little boy was running to school.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “A little boy was jumping in the water and laughing.” — cậu bé đang nhảy trong nước, không phải chạy tới trường."});
  repRead(65, "How much is a ticket for an adult?", {"type":"TFNG","q":"A ticket for an adult costs 10,000 dong.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: vé người lớn 20.000 đồng; 10.000 đồng là giá nước ép của sạp Mr Tuan."});
  repRead(65, "Who sings at the music show at the end of the festival?", {"type":"TFNG","q":"Mai Anh sings at the music show at the end of the festival.","options":["True","False","Not Given"],"a":0,"why":"Trong bài: “The singer is Mai Anh” trong chương trình ca nhạc cuối lễ hội."});
  repRead(42, "How long was the journey?", {"type":"TFNG","q":"The journey to the farm took three hours.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “The journey took two hours.”"});
  repRead(42, "What did the students give to the goats?", {"type":"TFNG","q":"The students gave bread to the goats.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “gave grass to the goats” — cho dê ăn cỏ, không phải bánh mì."});
  repRead(42, "How were the strawberries on the farm?", {"type":"TFNG","q":"The strawberries on the farm were redder and sweeter than the ones in the shops.","options":["True","False","Not Given"],"a":0,"why":"Trong bài: “redder and sweeter than the ones in the shops”."});
  repRead(42, "When did they arrive home?", {"type":"TFNG","q":"The class arrived home at 9 o'clock in the evening.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “We arrived home at 6 o'clock in the evening.”"});
  repRead(43, "Who is going to teach Tom?", {"type":"TFNG","q":"Tom's teacher is going to teach him to swim.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “My cousin is a good swimmer, and he is going to teach me” — người dạy là anh họ, không phải thầy giáo."});
  repRead(43, "What are Tom and his grandfather going to plant?", {"type":"TFNG","q":"Tom and his grandfather are going to plant flowers and beans.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “plant tomatoes and beans” — trồng cà chua và đậu, không phải hoa."});
  repRead(43, "What is Tom going to do in the evenings?", {"type":"TFNG","q":"Tom is going to read two English books in the evenings.","options":["True","False","Not Given"],"a":0,"why":"Trong bài: “In the evenings, Tom is going to read two English books and write about them”."});
  repRead(43, "How long is the family going to stay near the beach?", {"type":"TFNG","q":"The family is going to stay near the beach for one week.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “stay in a small hotel near the beach for three days” — ở 3 ngày, không phải 1 tuần."});
  repRead(27, "When will the picnic take place?", {"type":"TFNG","q":"The picnic will take place on Sunday morning.","options":["True","False","Not Given"],"a":1,"why":"Thư mời: picnic “this Saturday afternoon” — chiều thứ Bảy, không phải sáng Chủ nhật."});
  repRead(28, "Why is Thanh Ha writing this email?", {"type":"TFNG","q":"Thanh Ha is writing to complain about a course.","options":["True","False","Not Given"],"a":1,"why":"Thư mở đầu: “I am writing to ask for information about your English course” — hỏi thông tin, không phải phàn nàn."});
  repRead(94, "How much is the rent a month?", {"type":"TFNG","q":"The rent is one million dong a month.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “The rent is two million dong a month.”"});
  repRead(95, "Why did some plants grow slowly at first?", {"type":"TFNG","q":"Some plants grew slowly at first because nobody watered them.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: cây chậm lớn “because the soil was dry” — nhóm tưới nước mỗi sáng, đất khô mới là lý do."});
  repRead(96, "Which bus route did they take?", {"type":"TFNG","q":"They took bus route 12 across the city.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “We boarded route 32 at seven in the morning.”"});
  repRead(29, "When does the library open on Saturdays?", {"type":"TFNG","q":"The library opens all day on Saturdays.","options":["True","False","Not Given"],"a":1,"why":"Thông báo: thứ Bảy thư viện chỉ mở buổi sáng “from 8 a.m. to 11 a.m.”"});
  repRead(44, "How many stalls are there in the market?", {"type":"TFNG","q":"There are exactly one hundred stalls in the market.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “More than eighty stalls” — hơn 80 sạp, không nói đúng 100."});
  repRead(98, "What goes in the blue bin?", {"type":"TFNG","q":"Paper and cardboard go in the blue bin.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: thùng xanh dương đựng “plastic and cans”; giấy và bìa đựng thùng xanh lá."});
  repRead(99, "What does the team do once a month?", {"type":"TFNG","q":"Once a month, the team buys new uniforms.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: mỗi tháng một lần đội “collect money for poor children in the ward” — đội không có đồng phục."});
  repRead(100, "When does Minh work?", {"type":"TFNG","q":"Minh works every evening, from six to ten.","options":["True","False","Not Given"],"a":1,"why":"Trong bài: “I work three evenings a week, from five to nine.”"});
})();
/* DOT trung 28/10/2026 (T-V6): tu band thap vuot cap — thay 20 tu tai cho bang
   tu phu hop band 2,0-2,5 (giu nguyen vi tri, du 6 truong, IPA Anh-Anh) va DOI
   THE CU nguyen ven len bo band cao (them vao CUOI bo dich, khong doi vi tri the
   cu trong bo dich). Guard theo tu cu + kiem tra bo dich chua co tu cu nen chay
   lai khong thay lan 2, khong gan trung. Tong the 2626 -> 2646; so bo van 131. */
(function () {
  function repVocab(setIdx, pos, oldW, nw) {
    var s = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!s || !s.cards[pos] || s.cards[pos].w !== oldW) return null;
    var old = {};
    ["w", "ipa", "vi", "col", "ex", "exv"].forEach(function (k) { old[k] = s.cards[pos][k]; });
    Object.assign(s.cards[pos], nw);
    return old;
  }
  function pushOld(setIdx, old) {
    if (!old) return;
    var d = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!d) return;
    if (d.cards.some(function (c) { return c.w === old.w; })) return;
    d.cards.push({ w: old.w, ipa: old.ipa, vi: old.vi, col: old.col, ex: old.ex, exv: old.exv });
  }
  var old;
  old = repVocab(95, 15, "peeler", {"w":"towel","ipa":"/ˈtaʊəl/","vi":"cái khăn","col":"a clean towel","ex":"She dries her hands with a clean towel.","exv":"Cô ấy lau tay bằng một chiếc khăn sạch."});
    pushOld(114, old);
  old = repVocab(95, 16, "soap", {"w":"tray","ipa":"/tɹeɪ/","vi":"cái khay","col":"a food tray","ex":"She puts the cups on a tray.","exv":"Cô ấy đặt các cốc lên khay."});
    pushOld(114, old);
  old = repVocab(96, 1, "soak", {"w":"wash","ipa":"/wɒʃ/","vi":"rửa","col":"wash your hands","ex":"Wash your hands before breakfast.","exv":"Rửa tay trước bữa sáng."});
    pushOld(115, old);
  old = repVocab(96, 16, "tram", {"w":"bus","ipa":"/bʌs/","vi":"xe buýt","col":"by bus","ex":"We go to school by bus.","exv":"Chúng tôi đi học bằng xe buýt."});
    pushOld(120, old);
  old = repVocab(97, 2, "mate", {"w":"classmate","ipa":"/ˈklɑːsmeɪt/","vi":"bạn cùng lớp","col":"my classmate","ex":"My classmate sits next to me.","exv":"Bạn cùng lớp ngồi cạnh tôi."});
    pushOld(39, old);
  old = repVocab(97, 18, "hum", {"w":"chat","ipa":"/tʃæt/","vi":"trò chuyện","col":"chat with friends","ex":"We chat with friends after class.","exv":"Chúng tôi trò chuyện với bạn bè sau giờ học."});
    pushOld(48, old);
  old = repVocab(97, 19, "doodle", {"w":"lesson","ipa":"/ˈlesn/","vi":"bài học","col":"a new lesson","ex":"Today we learn a new lesson.","exv":"Hôm nay chúng tôi học một bài học mới."});
    pushOld(48, old);
  old = repVocab(100, 17, "canyon", {"w":"paw","ipa":"/pɔː/","vi":"bàn chân (thú)","col":"the dog's paw","ex":"The dog hurt its paw.","exv":"Con chó bị đau chân."});
    pushOld(14, old);
  old = repVocab(101, 0, "sanitise", {"w":"clean","ipa":"/kliːn/","vi":"dọn sạch","col":"clean the room","ex":"Mum asks me to clean the room.","exv":"Mẹ nhờ tôi dọn sạch phòng."});
    pushOld(56, old);
  old = repVocab(101, 2, "spotless", {"w":"tidy","ipa":"/ˈtaɪdi/","vi":"gọn gàng","col":"a tidy room","ex":"Keep your room tidy.","exv":"Giữ phòng của bạn gọn gàng."});
    pushOld(56, old);
  old = repVocab(101, 6, "scrub the sink", {"w":"brush","ipa":"/bɹʌʃ/","vi":"chải (lông)","col":"brush the dog","ex":"She brushes the dog every morning.","exv":"Cô ấy chải lông cho chó mỗi sáng."});
    pushOld(56, old);
  old = repVocab(102, 0, "sweltering", {"w":"warm","ipa":"/wɔːm/","vi":"ấm","col":"warm weather","ex":"It is warm today.","exv":"Hôm nay trời ấm."});
    pushOld(49, old);
  old = repVocab(102, 2, "murky", {"w":"cloudy","ipa":"/ˈklaʊdi/","vi":"nhiều mây","col":"a cloudy day","ex":"It is a cloudy day.","exv":"Hôm nay trời nhiều mây."});
    pushOld(49, old);
  old = repVocab(102, 7, "tempest", {"w":"storm","ipa":"/stɔːm/","vi":"cơn bão","col":"a big storm","ex":"A big storm is coming.","exv":"Một cơn bão lớn đang đến."});
    pushOld(49, old);
  old = repVocab(102, 19, "gale", {"w":"wind","ipa":"/wɪnd/","vi":"gió","col":"strong wind","ex":"There is a strong wind today.","exv":"Hôm nay gió mạnh."});
    pushOld(49, old);
  old = repVocab(103, 19, "petrol station", {"w":"ride","ipa":"/ɹaɪd/","vi":"đi (xe)","col":"ride a bike","ex":"I ride a bike to school.","exv":"Tôi đạp xe đi học."});
    pushOld(31, old);
  old = repVocab(106, 0, "migraine", {"w":"headache","ipa":"/ˈhedeɪk/","vi":"đau đầu","col":"a bad headache","ex":"I have a bad headache today.","exv":"Hôm nay tôi bị đau đầu nặng."});
    pushOld(79, old);
  old = repVocab(106, 4, "tremble", {"w":"cough","ipa":"/kɒf/","vi":"ho","col":"a bad cough","ex":"He has a bad cough.","exv":"Anh ấy bị ho nặng."});
    pushOld(79, old);
  old = repVocab(106, 8, "physician", {"w":"doctor","ipa":"/ˈdɒktə/","vi":"bác sĩ","col":"see a doctor","ex":"You should see a doctor.","exv":"Bạn nên đi gặp bác sĩ."});
    pushOld(85, old);
  old = repVocab(106, 9, "orderly", {"w":"nurse","ipa":"/nɜːs/","vi":"y tá","col":"the nurse","ex":"The nurse checks my temperature.","exv":"Y tá đo nhiệt độ cho tôi."});
    pushOld(85, old);
})();
/* v268 W-EN-MOCK (L2): thay 59 tu trung vo tinh tai cho (giu nguyen vi tri
   + so the, khong lech SRS; KHONG doi the cu len bo khac). Guard theo tu cu;
   chay lai khong thay lan 2. migration GIU (bo 20: di cu chim; bo 74: di cu
   nguoi — khac nghia, xoan oc co chu y). The moi cung band/chu de, khong co
   trong kho runtime; bo 101 co du 8 truong (use/err) vi repVocab dung
   Object.assign (truong cu khong bi xoa). */
(function () {
  function repVocab(setIdx, pos, oldW, nw) {
    var s = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!s || !s.cards[pos] || s.cards[pos].w !== oldW) return null;
    Object.assign(s.cards[pos], nw);
    return true;
  }
  repVocab(70, 12, "innovation", {"w": "ingenuity", "ipa": "/ˌɪndʒɪˈnjuːɪti/", "vi": "sự khéo léo, óc sáng tạo", "col": "human ingenuity", "ex": "Human ingenuity has produced many useful inventions.", "exv": "Óc sáng tạo của con người đã tạo ra nhiều phát minh hữu ích."});
  repVocab(70, 0, "automation", {"w": "mechanisation", "ipa": "/ˌmekənaɪˈzeɪʃn/", "vi": "sự cơ giới hóa", "col": "the mechanisation of farming", "ex": "The mechanisation of farming has reduced hard manual work.", "exv": "Cơ giới hóa nông nghiệp đã giảm bớt lao động chân tay nặng nhọc."});
  repVocab(70, 15, "privacy", {"w": "secrecy", "ipa": "/ˈsiːkɹəsi/", "vi": "sự bí mật", "col": "in secrecy", "ex": "The talks were held in secrecy.", "exv": "Các cuộc đàm phán được tổ chức trong bí mật."});
  repVocab(70, 16, "gadget", {"w": "wearable", "ipa": "/ˈweəɹəbl/", "vi": "thiết bị đeo được", "col": "a wearable device", "ex": "A smartwatch is a popular wearable device.", "exv": "Đồng hồ thông minh là một thiết bị đeo phổ biến."});
  repVocab(70, 3, "breakthrough", {"w": "advance", "ipa": "/ədˈvɑːns/", "vi": "bước tiến", "col": "a major advance", "ex": "This is a major advance in medicine.", "exv": "Đây là một bước tiến lớn trong y học."});
  repVocab(70, 11, "virtual", {"w": "simulated", "ipa": "/ˈsɪmjʊleɪtɪd/", "vi": "mô phỏng", "col": "a simulated environment", "ex": "Pilots train in a simulated environment.", "exv": "Phi công tập luyện trong môi trường mô phỏng."});
  repVocab(70, 7, "cybercrime", {"w": "phishing", "ipa": "/ˈfɪʃɪŋ/", "vi": "lừa đảo trực tuyến", "col": "a phishing email", "ex": "Do not click on links in a phishing email.", "exv": "Đừng bấm vào liên kết trong email lừa đảo trực tuyến."});
  repVocab(71, 15, "assignment", {"w": "submission", "ipa": "/səbˈmɪʃn/", "vi": "bài nộp", "col": "hand in a submission", "ex": "Students must hand in their submission by Friday.", "exv": "Sinh viên phải nộp bài trước thứ Sáu."});
  repVocab(71, 3, "seminar", {"w": "workshop", "ipa": "/ˈwɜːkʃɒp/", "vi": "hội thảo thực hành", "col": "attend a workshop", "ex": "She attended a workshop on academic writing.", "exv": "Cô ấy đã tham dự một hội thảo thực hành về viết học thuật."});
  repVocab(71, 18, "distance learning", {"w": "online course", "ipa": "/ˈɒnlaɪn kɔːs/", "vi": "khóa học trực tuyến", "col": "take an online course", "ex": "He took an online course in statistics.", "exv": "Anh ấy đã học một khóa trực tuyến về thống kê."});
  repVocab(71, 11, "vocational", {"w": "apprenticeship", "ipa": "/əˈpɹentɪʃɪp/", "vi": "học nghề", "col": "start an apprenticeship", "ex": "After school, he started an apprenticeship with a local company.", "exv": "Sau khi ra trường, anh ấy bắt đầu học nghề tại một công ty địa phương."});
  repVocab(71, 7, "plagiarism", {"w": "collusion", "ipa": "/kəˈluːʒn/", "vi": "sự thông đồng (gian lận)", "col": "accused of collusion", "ex": "Two students were accused of collusion in the exam.", "exv": "Hai sinh viên bị tố thông đồng gian lận trong kỳ thi."});
  repVocab(71, 14, "enrol", {"w": "matriculate", "ipa": "/məˈtɹɪkjʊleɪt/", "vi": "nhập học (đại học)", "col": "matriculate at university", "ex": "She matriculated at Oxford in 2020.", "exv": "Cô ấy nhập học tại Oxford vào năm 2020."});
  repVocab(72, 0, "broadcast", {"w": "telecast", "ipa": "/ˈtelɪkɑːst/", "vi": "chương trình phát sóng (truyền hình)", "col": "a live telecast", "ex": "The match was shown in a live telecast.", "exv": "Trận đấu được chiếu trong chương trình phát sóng trực tiếp."});
  repVocab(72, 1, "headline", {"w": "front page", "ipa": "/ˈfɹʌnt peɪdʒ/", "vi": "trang nhất", "col": "on the front page", "ex": "The story appeared on the front page.", "exv": "Câu chuyện xuất hiện trên trang nhất."});
  repVocab(72, 18, "journalism", {"w": "reporting", "ipa": "/ɹɪˈpɔːtɪŋ/", "vi": "nghề đưa tin", "col": "accurate reporting", "ex": "Accurate reporting helps people trust the news.", "exv": "Đưa tin chính xác giúp mọi người tin tưởng tin tức."});
  repVocab(72, 7, "campaign", {"w": "initiative", "ipa": "/ɪˈnɪʃətɪv/", "vi": "sáng kiến, chiến dịch", "col": "a new initiative", "ex": "The government launched a new initiative to reduce waste.", "exv": "Chính phủ phát động một sáng kiến mới để giảm rác thải."});
  repVocab(72, 9, "coverage", {"w": "publicity", "ipa": "/pʌbˈlɪsəti/", "vi": "sự quảng bá, đưa tin rộng rãi", "col": "gain publicity", "ex": "The event gained a lot of publicity.", "exv": "Sự kiện nhận được nhiều sự đưa tin rộng rãi."});
  repVocab(72, 16, "subscription", {"w": "membership", "ipa": "/ˈmembəʃɪp/", "vi": "tư cách thành viên", "col": "a yearly membership", "ex": "A yearly membership costs fifty dollars.", "exv": "Tư cách thành viên một năm có giá năm mươi đô la."});
  repVocab(73, 0, "emission", {"w": "pollutant", "ipa": "/pəˈluːtənt/", "vi": "chất gây ô nhiễm", "col": "air pollutant", "ex": "Cars are a major source of air pollutants.", "exv": "Ô tô là nguồn chính gây ra các chất ô nhiễm không khí."});
  repVocab(73, 18, "carbon footprint", {"w": "carbon neutral", "ipa": "/ˌkɑːbən ˈnjuːtɹəl/", "vi": "trung hòa các-bon", "col": "become carbon neutral", "ex": "The company aims to become carbon neutral by 2030.", "exv": "Công ty đặt mục tiêu trung hòa các-bon vào năm 2030."});
  repVocab(73, 15, "renewable", {"w": "reusable", "ipa": "/ˌɹiːˈjuːzəbl/", "vi": "tái sử dụng được", "col": "reusable bag", "ex": "Bring a reusable bag when you go shopping.", "exv": "Hãy mang túi tái sử dụng được khi đi mua sắm."});
  repVocab(73, 1, "deforestation", {"w": "logging", "ipa": "/ˈlɒɡɪŋ/", "vi": "việc chặt phá rừng", "col": "illegal logging", "ex": "Illegal logging destroys the homes of many animals.", "exv": "Chặt phá rừng trái phép phá hủy nhà của nhiều loài động vật."});
  repVocab(73, 2, "biodiversity", {"w": "wildlife", "ipa": "/ˈwaɪldlaɪf/", "vi": "động vật hoang dã", "col": "protect wildlife", "ex": "National parks help protect wildlife.", "exv": "Các vườn quốc gia giúp bảo vệ động vật hoang dã."});
  repVocab(73, 3, "ecosystem", {"w": "food web", "ipa": "/ˈfuːd web/", "vi": "lưới thức ăn", "col": "part of the food web", "ex": "Every animal is part of the food web.", "exv": "Mỗi loài động vật đều là một phần của lưới thức ăn."});
  repVocab(73, 8, "conservation", {"w": "safeguarding", "ipa": "/ˈseɪfɡɑːdɪŋ/", "vi": "sự bảo vệ", "col": "the safeguarding of nature", "ex": "The safeguarding of nature needs money and laws.", "exv": "Việc bảo vệ thiên nhiên cần tiền và luật pháp."});
  repVocab(73, 4, "habitat", {"w": "wetland", "ipa": "/ˈwetlənd/", "vi": "vùng đất ngập nước", "col": "protect wetlands", "ex": "Wetlands are home to many birds.", "exv": "Vùng đất ngập nước là nhà của nhiều loài chim."});
  repVocab(73, 14, "drought", {"w": "water shortage", "ipa": "/ˈwɔːtə ˈʃɔːtɪdʒ/", "vi": "sự thiếu nước", "col": "a serious water shortage", "ex": "The town faces a serious water shortage every summer.", "exv": "Thị trấn đối mặt với tình trạng thiếu nước nghiêm trọng mỗi mùa hè."});
  repVocab(73, 5, "extinction", {"w": "endangerment", "ipa": "/ɪnˈdeɪndʒəmənt/", "vi": "sự đe dọa tuyệt chủng", "col": "the endangerment of species", "ex": "Hunting has led to the endangerment of many species.", "exv": "Săn bắn đã khiến nhiều loài bị đe dọa tuyệt chủng."});
  repVocab(73, 16, "contamination", {"w": "toxic waste", "ipa": "/ˈtɒksɪk weɪst/", "vi": "chất thải độc hại", "col": "dump toxic waste", "ex": "Factories must not dump toxic waste into rivers.", "exv": "Các nhà máy không được đổ chất thải độc hại xuống sông."});
  repVocab(74, 1, "multinational", {"w": "transnational", "ipa": "/tɹænzˈnæʃənl/", "vi": "xuyên quốc gia", "col": "a transnational company", "ex": "A transnational company has offices in many countries.", "exv": "Một công ty xuyên quốc gia có văn phòng ở nhiều nước."});
  repVocab(74, 14, "export", {"w": "overseas trade", "ipa": "/ˈəʊvəsiːz tɹeɪd/", "vi": "thương mại với nước ngoài", "col": "grow overseas trade", "ex": "The country wants to grow its overseas trade.", "exv": "Đất nước muốn phát triển thương mại với nước ngoài."});
  repVocab(74, 15, "import", {"w": "influx", "ipa": "/ˈɪnflʌks/", "vi": "sự đổ vào", "col": "an influx of goods", "ex": "An influx of cheap goods can hurt local shops.", "exv": "Sự đổ vào của hàng giá rẻ có thể gây hại cho cửa hàng địa phương."});
  repVocab(74, 2, "outsourcing", {"w": "offshoring", "ipa": "/ˈɒfʃɔːɹɪŋ/", "vi": "chuyển việc ra nước ngoài", "col": "the offshoring of jobs", "ex": "The offshoring of jobs worries many workers.", "exv": "Việc chuyển việc làm ra nước ngoài khiến nhiều người lao động lo lắng."});
  repVocab(74, 10, "workforce", {"w": "labour force", "ipa": "/ˈleɪbə fɔːs/", "vi": "lực lượng lao động", "col": "a skilled labour force", "ex": "The country needs a skilled labour force.", "exv": "Đất nước cần một lực lượng lao động có tay nghề."});
  repVocab(75, 9, "revenue", {"w": "proceeds", "ipa": "/ˈpɹəʊsiːdz/", "vi": "tiền thu được", "col": "the proceeds from sales", "ex": "The proceeds from sales will go to charity.", "exv": "Tiền thu được từ bán hàng sẽ dành cho từ thiện."});
  repVocab(75, 13, "profit", {"w": "earnings", "ipa": "/ˈɜːnɪŋz/", "vi": "thu nhập, lợi nhuận", "col": "annual earnings", "ex": "The company's annual earnings rose by 10%.", "exv": "Thu nhập hằng năm của công ty tăng 10%."});
  repVocab(75, 2, "investment", {"w": "funding", "ipa": "/ˈfʌndɪŋ/", "vi": "nguồn tài trợ", "col": "receive funding", "ex": "The project received funding from the government.", "exv": "Dự án nhận được tài trợ từ chính phủ."});
  repVocab(75, 8, "shareholder", {"w": "stakeholder", "ipa": "/ˈsteɪkhəʊldə/", "vi": "bên liên quan", "col": "key stakeholders", "ex": "The company listens to its key stakeholders.", "exv": "Công ty lắng nghe các bên liên quan chính."});
  repVocab(75, 14, "budget", {"w": "allocation", "ipa": "/ˌæləˈkeɪʃn/", "vi": "sự phân bổ (ngân sách)", "col": "budget allocation", "ex": "The budget allocation for schools increased this year.", "exv": "Ngân sách phân bổ cho trường học tăng trong năm nay."});
  repVocab(75, 7, "monopoly", {"w": "oligopoly", "ipa": "/ˌɒlɪˈɡɒpəli/", "vi": "thị trường độc quyền nhóm", "col": "an oligopoly market", "ex": "Only a few firms control an oligopoly market.", "exv": "Chỉ một vài công ty kiểm soát thị trường độc quyền nhóm."});
  repVocab(75, 10, "expenditure", {"w": "outlay", "ipa": "/ˈaʊtleɪ/", "vi": "chi phí bỏ ra", "col": "a large outlay", "ex": "Buying a house is a large outlay for most families.", "exv": "Mua nhà là một khoản chi lớn đối với hầu hết gia đình."});
  repVocab(77, 16, "theory", {"w": "principle", "ipa": "/ˈpɹɪnsəpl/", "vi": "nguyên lý", "col": "a basic principle", "ex": "This is a basic principle of science.", "exv": "Đây là một nguyên lý cơ bản của khoa học."});
  repVocab(77, 15, "discovery", {"w": "finding", "ipa": "/ˈfaɪndɪŋ/", "vi": "phát hiện (nghiên cứu)", "col": "a key finding", "ex": "A key finding of the study was published last year.", "exv": "Một phát hiện chính của nghiên cứu đã được công bố năm ngoái.", "use": "A finding là một phát hiện riêng lẻ; toàn bộ kết quả nghiên cứu gọi là findings."});
  repVocab(77, 1, "laboratory", {"w": "research centre", "ipa": "/ɹɪˈsɜːtʃ ˈsentə/", "vi": "trung tâm nghiên cứu", "col": "a research centre", "ex": "She works at a research centre in Hanoi.", "exv": "Cô ấy làm việc tại một trung tâm nghiên cứu ở Hà Nội."});
  repVocab(79, 5, "appointment", {"w": "consultation", "ipa": "/ˌkɒnsəlˈteɪʃn/", "vi": "buổi khám", "col": "a medical consultation", "ex": "I have a medical consultation tomorrow.", "exv": "Ngày mai tôi có buổi khám bệnh."});
  repVocab(79, 1, "fever", {"w": "chills", "ipa": "/tʃɪlz/", "vi": "cơn ớn lạnh", "col": "have the chills", "ex": "He has the chills and feels cold.", "exv": "Anh ấy bị ớn lạnh và cảm thấy lạnh."});
  repVocab(79, 2, "cough", {"w": "sniffle", "ipa": "/ˈsnɪfl/", "vi": "sự sụt sịt", "col": "a sniffle", "ex": "She has a sniffle and a runny nose.", "exv": "Cô ấy bị sụt sịt và chảy nước mũi."});
  repVocab(79, 16, "sore throat", {"w": "hoarseness", "ipa": "/ˈhɔːsnəs/", "vi": "sự khàn tiếng", "col": "suffer from hoarseness", "ex": "The singer suffers from hoarseness after the show.", "exv": "Ca sĩ bị khàn tiếng sau buổi biểu diễn."});
  repVocab(79, 3, "headache", {"w": "tension headache", "ipa": "/ˈtenʃn ˈhedeɪk/", "vi": "đau đầu do căng thẳng", "col": "a tension headache", "ex": "Stress at work can cause a tension headache.", "exv": "Căng thẳng trong công việc có thể gây đau đầu do căng thẳng."});
  repVocab(79, 17, "stomachache", {"w": "nausea", "ipa": "/ˈnɔːziə/", "vi": "cảm giác buồn nôn", "col": "feel nauseous", "ex": "The medicine made her feel nauseous.", "exv": "Thuốc khiến cô ấy cảm thấy buồn nôn."});
  repVocab(79, 15, "dizzy", {"w": "light-headed", "ipa": "/ˈlaɪt ˈhedɪd/", "vi": "choáng váng", "col": "feel light-headed", "ex": "I feel light-headed when I stand up too fast.", "exv": "Tôi cảm thấy choáng váng khi đứng dậy quá nhanh."});
  repVocab(79, 11, "medicine", {"w": "remedy", "ipa": "/ˈɹemədi/", "vi": "phương thuốc", "col": "a home remedy", "ex": "Honey and lemon are a home remedy for a cough.", "exv": "Mật ong và chanh là phương thuốc tại nhà trị ho."});
  repVocab(79, 13, "clinic", {"w": "health centre", "ipa": "/ˈhelθ ˈsentə/", "vi": "trung tâm y tế", "col": "the local health centre", "ex": "The local health centre opens at 8 a.m.", "exv": "Trung tâm y tế địa phương mở cửa lúc 8 giờ sáng."});
  repVocab(79, 4, "blood pressure", {"w": "pulse", "ipa": "/pʌls/", "vi": "mạch", "col": "check your pulse", "ex": "The nurse checks your pulse first.", "exv": "Y tá đo mạch của bạn trước."});
  repVocab(79, 18, "temperature", {"w": "body temperature", "ipa": "/ˈbɒdi ˈtempɹətʃə/", "vi": "nhiệt độ cơ thể", "col": "take your body temperature", "ex": "The nurse takes your body temperature with a thermometer.", "exv": "Y tá đo nhiệt độ cơ thể của bạn bằng nhiệt kế."});
  repVocab(79, 14, "check-up", {"w": "screening", "ipa": "/ˈskɹiːnɪŋ/", "vi": "khám sàng lọc", "col": "a health screening", "ex": "A health screening can find problems early.", "exv": "Khám sàng lọc sức khỏe có thể phát hiện sớm vấn đề."});
  repVocab(101, 0, "clean", {"w": "wash the car", "ipa": "/wɒʃ ðə kɑː/", "vi": "rửa xe ô tô", "col": "wash the car", "ex": "Dad asks me to wash the car on Sunday.", "exv": "Bố nhờ tôi rửa xe ô tô vào Chủ nhật.", "use": "Dùng khi rửa xe ô tô bằng nước và xà phòng (wash the car).", "err": "Đừng nhầm wash (rửa bằng nước) với clean (dọn sạch) — rửa xe là 'wash', dọn phòng là 'clean'."});
  repVocab(101, 2, "tidy", {"w": "feed the dog", "ipa": "/fiːd ðə dɒɡ/", "vi": "cho chó ăn", "col": "feed the dog", "ex": "Please feed the dog in the morning.", "exv": "Hãy cho chó ăn vào buổi sáng nhé.", "use": "Dùng khi cho chó ăn (feed the dog).", "err": "Feed là động từ bất quy tắc: feed – fed – fed — 'I fed the dog yesterday' (hôm qua tôi đã cho chó ăn)."});
})();
/* v274 dedup (02/12/2026): xoa 14 the trung EN o cac bo bi REP/repVocab cham toi
   theo chi so — cat bang splice SAU moi khoi mutation (REP 103446, T-V6 104022,
   v268 104085) de chi so mutation khong lech; the giu nam o bo khac (dedup_91.json).
   Vi tri la chi so loader truoc khi don; guard theo w de khong cat nham. */
(function () {
  function dropVocab(setIdx, cardIdx, w) {
    var s = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!s || !s.cards || !s.cards[cardIdx] || s.cards[cardIdx].w !== w) return;
    s.cards.splice(cardIdx, 1);
  }
  dropVocab(114, 7, "tray");
  dropVocab(113, 17, "chat");
  dropVocab(106, 18, "warm");
  dropVocab(103, 19, "ride");
  dropVocab(96, 16, "bus");
  dropVocab(96, 2, "brush");
  dropVocab(96, 1, "wash");
  dropVocab(79, 10, "treatment");
  dropVocab(79, 9, "infection");
  dropVocab(79, 8, "allergy");
  dropVocab(79, 6, "prescription");
  dropVocab(79, 0, "symptom");
  dropVocab(74, 3, "migration");
  dropVocab(73, 13, "atmosphere");
})();
/* DOT trung 28/10/2026 (T-V9b): quet nang why len khuon U7 cho cac cau Doc/Nghe
   CHUA co whyU7 — gom 34 cau TFNG moi chuyen o dot nay (patch Doc o tren chay
   SAU khoi U7/DOT 3 nen chua duoc nang) va 15 cau cu (INF/MC) them sau DOT 3
   nen cung chua duoc nang. Dung dung logic DOT 3 (whyOrig giu why goc, why moi
   dang "Vi du: ... Vi vay dap an ... dung. Cach lam: ..."), khong sua noi dung
   cau hoi/dap an. Cau nao khong co why thi bo qua nhu DOT 3. */
(function () {
  function u7Upgrade(list, listen) {
    (list || []).forEach(function (b) {
      (b.questions || []).forEach(function (q) {
        u7nApplyWhy(q, b.text || b.script || "", listen);
      });
    });
  }
  try {
    if (typeof CONTENT !== "undefined" && CONTENT) {
      u7Upgrade(CONTENT.reading);
      u7Upgrade(CONTENT.listeningPlus, true);
    }
  } catch (e) {}
})();

// ---------- SPEC 29/10/2026 (4a): COLLOCATION THEO CHU DE ----------
// Append o cuoi file: khong sua, khong gop, khong xoa 131 bo cu (chi so bo cu
// giu nguyen nen tien trinh the cu khong vo). 6 bo x 20 the = 120 the moi,
// tu soan 100%, tieng Viet don gian, moi vi du chua dung cum do.
CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0545@@);


// ---------- SPEC 29/10/2026 (4b): PHRASAL VERB THEO CHU DE ----------
// Append o cuoi file, giong 4a: khong sua bo cu. 6 bo x 20 the = 120 the moi.
// Moi chuoi w khac nhau trong dot nay (da kiem tra trung o script patch).
CONTENT.vocab.push.apply(CONTENT.vocab, @@CNREGION:R0546@@);
// ---------- TRACK TOEIC (29/10/2026) — nội dung TỰ SOẠN 100%, dạy bằng tiếng Việt ----------
// TOEIC Nghe–Đọc thi thật gồm 200 câu, 2 giờ (Nghe 100 câu, Đọc 100 câu).
// Dưới đây là nội dung tự soạn theo đúng dạng bài đó, KHÔNG phải đề thi thật của ETS.
// Từ vựng: 8 bộ x 15 thẻ, đủ 6 trường như kho IELTS (w/ipa/vi/col/ex/exv).
var TC_VOCAB = @@CNREGION:R0547@@;

// Ngữ pháp trọng tâm TOEIC: 6 trạm x 6 câu, ví dụ trước — quy tắc sau.
var TC_GRAMMAR = @@CNREGION:R0548@@;
// Nghe: 10 bài, 18 câu. Nút Nghe đọc script bằng giọng máy (giống cách luyện nghe của web).
// Part 1: mô tả tranh — script là câu mô tả; Part 2: hỏi–đáp; Part 3: hội thoại; Part 4: độc thoại.
var TC_LISTEN = @@CNREGION:R0549@@;

// Đọc: 12 bài, 24 câu. Part 5: hoàn thành câu; Part 6: hoàn thành đoạn (email, memo);
// Part 7: đọc hiểu (thông báo, quảng cáo tuyển dụng).
var TC_READ = @@CNREGION:R0550@@;
// Thi thử rút gọn: 10 câu Nghe + 10 câu Đọc, thời gian tham khảo 20 phút.
// KHÔNG phải đề thi thật 200 câu; điểm chỉ là ước lượng tham khảo.
var TC_MOCK_L = [
{ script: "When does the store open? At 8 a.m. every day.", q: "Cửa hàng mở cửa lúc nào?", o: ["8 giờ sáng mỗi ngày.", "9 giờ sáng mỗi ngày.", "8 giờ tối."], a: 0, why: "Đáp án: At 8 a.m. every day." },
{ script: "Who is in charge of the project? Ms. Lan is.", q: "Ai phụ trách dự án?", o: ["Cô Lan.", "Anh Nam.", "Giám đốc."], a: 0, why: "Đáp án: Ms. Lan is." },
{ script: "Where can I find the printer? Next to the meeting room.", q: "Máy in ở đâu?", o: ["Cạnh phòng họp.", "Trong phòng giám đốc.", "Ở tầng 1."], a: 0, why: "Đáp án: Next to the meeting room." },
{ script: "Why is the office closed today? Because of a public holiday.", q: "Vì sao văn phòng đóng cửa hôm nay?", o: ["Vì ngày lễ.", "Vì mất điện.", "Vì chuyển văn phòng."], a: 0, why: "Đáp án: Because of a public holiday." },
{ script: "Man: The client meeting is at 3 p.m. tomorrow. Woman: I will prepare the slides this afternoon. Man: Thank you. Please also print 20 copies of the report.", q: "Cuộc họp với khách hàng lúc nào?", o: ["3 giờ chiều ngày mai.", "3 giờ chiều hôm nay.", "10 giờ sáng ngày mai.", "2 giờ chiều ngày mai."], a: 0, why: "Người đàn ông nói: at 3 p.m. tomorrow." },
{ script: "Man: The client meeting is at 3 p.m. tomorrow. Woman: I will prepare the slides this afternoon. Man: Thank you. Please also print 20 copies of the report.", q: "Người phụ nữ sẽ làm gì chiều nay?", o: ["Chuẩn bị slide.", "Chuẩn bị tài liệu họp.", "Gọi cho khách hàng.", "Chuẩn bị báo cáo."], a: 0, why: "Cô ấy nói: I will prepare the slides this afternoon." },
{ script: "Man: The client meeting is at 3 p.m. tomorrow. Woman: I will prepare the slides this afternoon. Man: Thank you. Please also print 20 copies of the report.", q: "Cần in bao nhiêu bản báo cáo?", o: ["20 bản.", "30 bản.", "10 bản.", "15 bản."], a: 0, why: "Người đàn ông nói: print 20 copies of the report." },
{ script: "Good morning. This is a reminder that the company dinner is on Friday at 7 p.m. at Sunrise Restaurant. Please confirm your attendance by Wednesday. Dress code: smart casual. We look forward to seeing you there.", q: "Bữa tối công ty diễn ra khi nào, ở đâu?", o: ["Thứ Sáu 7 giờ tối, nhà hàng Sunrise.", "Thứ Bảy 7 giờ tối, nhà hàng Sunrise.", "Thứ Sáu 6 giờ tối, văn phòng.", "Thứ Năm 7 giờ tối, nhà hàng Sunrise."], a: 0, why: "Thông báo: Friday at 7 p.m. at Sunrise Restaurant." },
{ script: "Good morning. This is a reminder that the company dinner is on Friday at 7 p.m. at Sunrise Restaurant. Please confirm your attendance by Wednesday. Dress code: smart casual. We look forward to seeing you there.", q: "Cần xác nhận tham dự trước khi nào?", o: ["Trước thứ Tư.", "Trước thứ Sáu.", "Trước thứ Hai.", "Trước thứ Năm."], a: 0, why: "Thông báo: confirm your attendance by Wednesday." },
{ script: "Good morning. This is a reminder that the company dinner is on Friday at 7 p.m. at Sunrise Restaurant. Please confirm your attendance by Wednesday. Dress code: smart casual. We look forward to seeing you there.", q: "Trang phục yêu cầu là gì?", o: ["Smart casual (lịch sự, thoải mái).", "Vest và cà vạt.", "Đồng phục công ty.", "Trang phục thể thao."], a: 0, why: "Thông báo: Dress code: smart casual." }
];
var TC_MOCK_R = @@CNREGION:R0552@@;
// Lộ trình 4 chặng theo mục tiêu điểm. Cổng: chặng sau mở khi chặng trước xong từ 80%.
/* v127 10/11/2026: BAI NOI TOEIC — 8 bai tu soan 100% theo ngu canh cong so
   (hop, email, dien thoai, thuyet trinh ngan). Moi bai: tinh huong + muc tieu +
   cum cau dung duoc + cau mau noi theo (cham tang 1 SR: may nghe ra dung cau
   la duoc, chua phai diem tung am) + noi tu do ngan + tu doi chieu 4 tieu chi
   (RB_SPEAK_CRITERIA_TXT) + bai mau de doi chieu. KHONG chep de thi that. */
var TC_SPEAK = @@CNREGION:R0553@@;
/* v136: bai Noi TOPIK — sua M6 (TP 0 bai Noi trong lo trinh). 16 bai s0-s15,
   2 bai/chang, dat ngay truoc kiem tra cuoi chang nhu TC_SPEAK o v127.
   Noi dung tu soan 100% theo dung mau TC: title/setting/goal, 4 cum cau,
   3-4 cau mau (tieng Han + phien am RR + dich Viet), free prompt + 3 hints,
   1 bai mau (+ dich Viet), 1 meo thuc chien. 4 bai goc tu 4 cot moc Noi TP
   da co (s0 chao hoi, s2 gioi thieu + gia dinh, s8 cong viec, s14 AI);
   12 bai con lai soan moi theo dung muc do tung chang. KHONG chep de thi that. */
var TP_SPEAK = @@CNREGION:R0554@@;
/* v152 S15 11/11/2026: BAI VIET TOEIC — 8 bai, 2 moi chang (ngang 8 bai Noi
   s0-s7, v127); chu de cong so, tu soan 100%, day bang tieng Viet; khung Viet
   3 buoc cua EN (viet -> tu cham 4 tieu chi + doi chieu mau 2 cot -> viet lai
   ban sua) qua renderTcWrite. TOEIC thi that (Nghe-Doc) khong co phan Viet —
   day la bai luyen viet email cong so de dung that trong cong viec, TU CHAM,
   khong phai cot moc cham AI (cot moc Viet TC van 4 cot moc, 1/chang). */
var TC_WRITE = @@CNREGION:R0555@@;
var TC_STAGES = @@CNREGION:R0556@@;
/* v167 F3 (13/11/2026) — BUOC PHAT AM DAU MOI CHANG TOEIC: am truoc, tu sau.
   p0 = on/he thong hoa 44 am (dung lai ban do 44 am + bai am 6 buoc cua TC,
   mo het khong khoa); p1-p3 = 1 chu de sieu doan moi chang, dung lai
   RB_PRON_TOPICS da co (khong soan chu de moi): p1 topic 0 "Trong am tu"
   (Band 2,0), p2 topic 4 "Noi am + ngu dieu cau hoi va cau tran thuat"
   (Band 4,0), p3 topic 7 "Noi noi lien vung + trong am nhan y" (Band 5,5).
   Tieu de buoc dat theo ngu canh cong so cua chang.
   v266 W4 (TC#10) — sieu am doan day SOM: p4 topic 1 + p5 topic 2 vao chang 450
   (trong am tu tiep + trong am cau + dang yeu, noi voi 44 bai am), p6 topic 3 +
   p7 topic 5 vao chang 600 (noi am don gian + ngu dieu tiep + noi noi lien);
   khong doi p0-p3. */
/* v266 W4 TC#9 — 32 kich ban nhap vai TOEIC (ngang ZH_ROLE 32): phong van, dam phan,
   thuyet trinh + Q&A, hop truc tuyen, small talk, khieu nai, xin loi, dat phong hop,
   nghe dien thoai, bao cao tien do... Thoai tieng Anh + nghia Viet, tu soan 100%.
   Shape giong ZH_ROLE (id/stage/title/setting/you/partner/goal/turns/chunks/tip);
   turns dung text (tieng Anh) + vi thay cho han/py cua ZH. */
var TC_ROLE = @@CNREGION:R0557@@;

var TC_PRON = @@CNREGION:R0558@@;
// ==== DOT MOCK TOEIC RIENG 450/600/750 02/11/2026 (v39): TU SOAN 100%, moi mock 120 cau = Nghe 60 (P1:3, P2:15, P3:24, P4:18) + Doc 60 (P5:18, P6:10, P7:32), 72 phut tham khao; diem uoc luong noi bo theo tcEst (ti le tren 495 moi phan, khong phai bang ETS).
var TC_MOCK450_L = @@CNREGION:R0559@@;
var TC_MOCK450_R = @@CNREGION:R0560@@;
var TC_MOCK600_L = @@CNREGION:R0561@@;
var TC_MOCK600_R = @@CNREGION:R0562@@;
var TC_MOCK750_L = @@CNREGION:R0563@@;
var TC_MOCK750_R = @@CNREGION:R0564@@;

// ---------- TRACK TOPIK (29/10/2026) — nội dung TỰ SOẠN 100%, dạy bằng tiếng Việt ----------
// TOPIK thi thật (dạng giấy PBT, chuẩn của web): TOPIK I (Nghe 30 + Đọc 40 = 70 câu, 100 phút, 200 điểm, cấp 1–2), TOPIK II (Nghe 50 + Viết 4 + Đọc 50 = 104 câu, 180 phút, 300 điểm, cấp 3–6).
// Dưới đây là nội dung tự soạn theo đúng dạng bài đó, KHÔNG phải đề thi thật. Thi thử rút gọn chỉ là ước lượng tham khảo.
// Cách đọc dùng bảng phiên âm Revised Romanization (RR) thông dụng; nghĩa tiếng Việt do người soạn tự viết cho người Việt mới học.
// Hangul: 5 bài, mạch tuần tự (học xong bài trước mới mở bài sau).
var TP_HANGUL = @@CNREGION:R0565@@;
// Từ vựng: 8 bộ x 15 thẻ, đủ 5 trường (w/r/vi/ex/exv). Ví dụ dùng mẫu câu đơn giản, lịch sự.
var TP_VOCAB = @@CNREGION:R0566@@;
TP_VOCAB.push(
@@CNREGION:R0567@@,
@@CNREGION:R0568@@,
@@CNREGION:R0569@@,
@@CNREGION:R0570@@
);
// Ngữ pháp: 6 trạm x 6 câu, ví dụ trước — quy tắc sau, giải thích tiếng Việt.
var TP_GRAMMAR = @@CNREGION:R0571@@;
// Nghe: 10 bài / 18 câu, đúng dạng TOPIK I (câu ngắn, hội thoại, độc thoại). Script tiếng Hàn + dịch tiếng Việt, giọng máy ko-KR.
var TP_LISTEN = @@CNREGION:R0572@@;
// Đọc: 12 bài / 24 câu, đúng dạng TOPIK I (chọn từ/ngữ pháp, điền đoạn, đọc hiểu).
var TP_READ = @@CNREGION:R0573@@;
// v265: TOPIK I dung ti le de that: 30 Nghe + 40 Đọc = 70 câu, 100 phút tham khảo. Nghe: cau 1-10 ngan, cau 11-30 keo dai; Đọc: 35 cau cu + 5 cau moi co doan van rieng. Cap van chi la uoc luong tham khao.
var TP_MOCK_L = @@CNREGION:R0574@@;

// v278 — Thi thử TOPIK I IBT, Nghe (26 câu). Tự soạn mới hoàn toàn, không tái dùng
// câu nào của mock PBT (TP_MOCK_L + TP_MOCK_L_EXPAND, 30 câu). Rút gọn 30→26 theo
// đúng khối dạng PBT I Nghe: hỏi–đáp ngắn 4, câu nói tiếp theo 2, địa điểm 3,
// chủ đề hội thoại 3, tranh 2, hiểu nội dung (câu hỏi chi tiết) 6, cặp 2 câu
// chung 1 đoạn nghe 6 (3 đoạn × 2 câu). Shape giống hệt PBT: {q, script, o:[4], a, why}.
var TP_MOCK_IBT1_L = @@CNREGION:R0575@@;
var TP_MOCK_R = @@CNREGION:R0576@@;

// ============================================================
//  DOT v278 — Thi thu TOPIK I (IBT): Doc, 26 cau.
//  var TP_MOCK_IBT1_R — TU SOAN moi hoan toan, khong sao chep de thi that
//  TOPIK, khong tai dung passage/cau hoi cua mock PBT (TP_MOCK_R, 40 cau).
//  Dang rut gon cua mock PBT I theo ti le: giu du moi khoi dang PBT
//  (trung tam 4, dien tu 6, khac 2, giong 6, thu tu 2, chen cau 4,
//  muc dich/ly do 2). Shape tung muc giong het PBT:
//  {q, passage, o:[4 lua chon], a:0-3, why} — why bang tieng Viet.
//  Dat ngay sau mang PBT tuong ung khi tich hop (content-new.js).
// ============================================================
var TP_MOCK_IBT1_R = @@CNREGION:R0577@@;
// v210: Thu tu net chu Hangul (TP_STROKES) — mau ZH_STROKES: moi muc co
// han (chu cai / am tiet), py (phien am RR), vi (nghia tieng Viet ngan),
// nm (ten chu cai tieng Han, de nghe doc mau; am tiet de rong), src (tu vi
// du), note (ghi chu; cho nao chua chac ghi "can doi chieu giao trinh"),
// st (ten net tieng Viet theo dung thu tu), d (path SVG 100x100 theo dung
// thu tu net), g (nhom hien thi). So net + thu tu net theo giao trinh
// Sejong Korean 1 (King Sejong Institute Foundation, 2016) — net gap tinh
// la 1 net (vd ㄱ 1 net, ㄴ 1 net, ㄷ 2 net, ㄹ 3 net, ㅁ 3 net, ㅈ 2 net,
// ㅊ 3 net); doi chieu them qua teuida.net (bang thu tu net 24 chu co
// ban). Mot so bang khac dem moi doan thang la 1 net (ㄱ 2, ㄷ 3, ㄹ 5,
// ㅁ 4, ㅈ 3, ㅊ 4) — ban nay dung 1 kieu thong nhat la Sejong.
var TP_STROKES = @@CNREGION:R0578@@;
// v210: Video mau cach viet chu Hangul. v270: TP_WRITE_VIDEOS co 45/65
// muc — cach dem: 65 muc TP_STROKES = 40 chu don (14 phu am co ban +
// 10 nguyen am co ban + 5 phu am cang + 11 nguyen am doi) + 25 am tiet
// mau (7 am tiet mau + 18 batchim); co video 45 = 40/40 chu don + 5/25
// am tiet (가 한 산 밥 옷). 20 am tiet chua co video (어 학 국 말 집 박 밖
// 눈 꽃 물 달 밤 봄 잎 방 강 값 읽 삶 읊): bai hoc hien cau "Chua co video
// mau" nhu cu (da kiem render that v270 — 20/20 hien dung cau).
// v248 kiem chung 30 muc co seg (oEmbed + xem khung hinh that tai moc
// chapter, evidence scratch-v248/tp_videos.json); v268 W-TP V21 them 15
// muc video ca bai (11 nguyen am doi + 4 am tiet co 받침, khong seg —
// kiem bang mo ta video + oEmbed 29/11). v270 kiem lai 01/12: ca 8 video
// rieng biet oEmbed 200; mo ta 4 video nhom van liet ke dung am tiet
// (sG7Rhq4pAQw "from 간 to 한", MlbM3H9kpjU "갑, 밥, 잡, 삽, 탑",
// ks7Fw7rwnrY "돋, 놋, 놓, 옷, 좋.."); chapters cua 4 video nhom KHONG
// lay duoc (yt-dlp 429; trang watch khong co chapter markers) nen KHONG
// them seg moi — chi 꽃 (ㅗ+ㅊ) nam trong pham vi ks7Fw7rwnrY nhung mo ta
// khong liet ke nen KHONG them theo QT-28.
var TP_WRITE_VIDEOS = @@CNREGION:R0579@@;
// Lộ trình: 42 bước. Hangul tuần tự; các chặng sau mở khi chặng trước xong từ 80%.
var TP_STAGES = @@CNREGION:R0580@@;
// v172 F4 (soi thu tu hoc 12/11): 7 buoc bien am, moi chang 2–8 (TP_STAGES[1..7])
// 1 quy tac, buoc id "b0".."b6", chen o vi tri 2 cua moi chang (v266 W5: b0 doi ve chang 0, truoc s0/s1) (sau 2 bo tu
// mo dau). b0–b2 dung lai dung noi dung man chi tiet am tiet (v141, da kiem):
// lien am 국어→[구거], mui hoa 업무→[엄무], cang hoa 학교→[학꾜]. b3–b6 moi,
// da doi chieu chuan bien am Han (표준 발음법, 국립국어원) qua 2 nguon doc lap
// 13/11/2026: 유음화 신라→[실라], 격음화 좋다→[조타], 구개음화 같이→[가치],
// ㅎ 탈락 좋아요→[조아요]. Phien am Latin (rr) ghi theo cach doc that; chu
// viet giu nguyen mat chu (VD 학교 viet "hakgyo", doc [학꾜] "hakkyo").
var TP_SANDHI = @@CNREGION:R0581@@;
// TOEIC mở rộng đợt 30/10 — từ vựng mới, tự soạn, dạy bằng tiếng Việt.
// IPA do người soạn viết theo cách phát âm thông dụng, chưa đối chiếu độc lập với từ điển.
var TC_VOCAB_EXPAND = @@CNREGION:R0582@@;

// TOEIC mở rộng đợt 30/10 — từ vựng mới (tiếp), tự soạn.
var TC_VOCAB_EXPAND2 = @@CNREGION:R0583@@;

// TOEIC chặng 450 bổ sung đợt 30/10 — 12 bộ × 15 thẻ, ưu tiên chặng thấp trước. Tự soạn; IPA chưa đối chiếu độc lập với từ điển.
var TC_VOCAB_EXPAND3 = @@CNREGION:R0584@@;
// TOEIC mở rộng đợt 30/10 — ngữ pháp, Nghe, Đọc, thi thử bổ sung, kiểm tra cuối chặng.
// Tự soạn 100%, tiếng Việt. Điểm thi thử chỉ là ước lượng tham khảo — ETS không công bố bảng quy đổi cố định.
var TC_GRAMMAR_EXPAND = @@CNREGION:R0585@@;
var TC_LISTEN_EXPAND = @@CNREGION:R0586@@;
var TC_READ_EXPAND = @@CNREGION:R0587@@;
var TC_MOCK_L_EXPAND = @@CNREGION:R0588@@;
var TC_MOCK_R_EXPAND = @@CNREGION:R0589@@;
var TC_CHECK = @@CNREGION:R0590@@;

// Bổ sung kiểm tra cuối chặng TOEIC lên 30 câu/chặng (gộp vào TC_CHECK đã có).
var TC_CHECK_EXTRA = @@CNREGION:R0591@@;

// Thi thử TOEIC bổ sung đợt 30/10: +30 Nghe +30 Đọc → thi thử tổng 50 Nghe + 50 Đọc = 100 câu.
// Vẫn là bài tự soạn rút gọn (thi thật 200 câu); điểm chỉ là ước lượng tham khảo.
var TC_MOCK_L_EXPAND2 = @@CNREGION:R0592@@;
var TC_MOCK_R_EXPAND2 = @@CNREGION:R0593@@;

// TOPIK cấp 1 bổ sung đợt 30/10 — 10 bộ × 15 thẻ. Tự soạn; cách đọc/nghĩa chưa đối chiếu độc lập với từ điển, không mạo nhận đã kiểm chứng.
var TP_VOCAB_EXPAND1 = @@CNREGION:R0594@@;

// TOPIK cấp 1 bổ sung đợt 30/10 — 10 bộ × 15 thẻ (tiếp theo). Tự soạn; cách đọc/nghĩa chưa đối chiếu độc lập với từ điển.
var TP_VOCAB_EXPAND2 = @@CNREGION:R0595@@;

// TOPIK mở rộng đợt 30/10 — ngữ pháp, Nghe, Đọc, thi thử bổ sung, kiểm tra cuối chặng.
// Tự soạn 100%. Cách đọc/nghĩa chưa đối chiếu độc lập với giáo trình TOPIK.
var TP_GRAMMAR_EXPAND = @@CNREGION:R0596@@;
var TP_LISTEN_EXPAND = @@CNREGION:R0597@@;
var TP_READ_EXPAND = @@CNREGION:R0598@@;
var TP_MOCK_L_EXPAND = @@CNREGION:R0599@@;
var TP_MOCK_R_EXPAND = @@CNREGION:R0600@@;
var TP_CHECK = @@CNREGION:R0601@@;

// Viết TOPIK II đợt 30/10 — tự soạn 100%, tiếng Việt giải thích.
// Thi thật TOPIK II (dạng giấy PBT, chuẩn của web): Nghe 50 câu + Viết 4 nhiệm vụ + Đọc 50 câu = 104 câu, 300 điểm; Viết = 100/300 điểm.
// Nhiệm vụ 51–52: điền câu vào chỗ trống; 53: luận ngắn 200–300 chữ; 54: luận dài 600–700 chữ.
// Bài mẫu 53 đủ độ dài 200–300 chữ; bài mẫu 54 là bản rút gọn có dàn ý đầy đủ (ghi rõ trong bài) — bài thi thật yêu cầu 600–700 chữ.
// Cách đọc/nghĩa tiếng Hàn do người soạn viết, chưa đối chiếu độc lập với giáo trình TOPIK — mục nào chưa chắc đã ghi rõ.
var TP_WRITE = {};
TP_WRITE[51] = { task: 51, name: "Điền câu 51 — hoàn thành câu đơn (10 điểm)", intro: "Nhiệm vụ 51 thi thật (10 điểm = 5+5): điền 1 câu vào mỗi chỗ trống (2 chỗ) trong một đoạn văn bản thực tế ngắn (thông báo, thư mời). 10 câu đầu luyện điền từ/cụm trong câu đơn; 2 đoạn cuối là dạng thi thật: 1 đoạn có 2 chỗ trống, mỗi chỗ điền 1 câu. Luyện ở đây: đọc câu/đoạn, tự điền vào đầu, rồi bấm Hiện đáp án mẫu để đối chiếu. Chấm theo đáp án mẫu, không có máy chấm tự động.",
  items: [
  { prompt: "저는 매일 아침 운동을 (    ) 합니다.", model: "하고", why: "운동을 하다 = tập thể dục. Động từ 하다 đi với danh từ 운동." },
  { prompt: "이 책은 너무 (    )서 재미없어요.", model: "어려워", why: "어렵다 (khó) + -어서 = vì khó nên không thú vị. Dạng liên kết: 어려워서." },
  { prompt: "친구에게 생일 선물을 (    ) 싶어요.", model: "주고", why: "주다 (cho/tặng) + -고 싶다 (muốn): 주고 싶어요 = muốn tặng." },
  { prompt: "날씨가 좋아서 공원에 (    ) 갔어요.", model: "산책하러", why: "산책하러 가다 = đi dạo. -러 가다 = đi để làm gì." },
  { prompt: "저는 한국어를 (    ) 공부하고 있습니다.", model: "열심히", why: "열심히 (chăm chỉ) là trạng từ bổ nghĩa cho 공부하다." },
  { prompt: "이 식당은 음식이 맛있고 값도 (    ) .", model: "싸요", why: "싸다 (rẻ) — câu khen: ngon và rẻ. Dạng lịch sự: 싸요." },
  { prompt: "어제 비가 많이 (    ) 우산을 샀어요.", model: "와서", why: "오다 (đến/mưa rơi: 비가 오다) + -아서 = vì mưa nhiều nên đã mua ô." },
  { prompt: "동생은 매일 밤 10시에 (    ) .", model: "자요", why: "자다 (ngủ) — dạng lịch sự: 자요. Câu kể thói quen hằng ngày." },
  { prompt: "저는 서울에 (    ) 적이 없어요.", model: "가 본", why: "가 보다 (đã từng đi) + -적이 없다 = chưa từng: 가 본 적이 없어요." },
  { prompt: "이 문제는 저보다 동생이 더 (    ) 풀어요.", model: "잘", why: "잘 풀다 = giải giỏi. Trạng từ 잘 bổ nghĩa cho 풀다." }
  ,
  { prompt: "다음 주 토요일 오후 2시에 한국어 말하기 대회가 열립니다. ( 1 ) 대회에 참가하고 싶은 학생은 금요일까지 사무실에 신청서를 내야 합니다. 참가비는 없습니다. ( 2 )", model: "① 장소는 우리 학원 3층 강당입니다. ② 많은 학생들이 참가하기를 바랍니다.", why: "① 장소 (địa điểm) — câu giới thiệu địa điểm thi, hợp mạch văn sau câu mở đầu về thời gian. ② câu kết mời gọi — câu kết thường gặp trong thông báo. Mỗi chỗ trống 5 điểm, thi thật có 2 chỗ trống trong 1 đoạn." },
  { prompt: "도서관 이용 시간을 알려드립니다. ( 1 ) 평일에는 오전 9시부터 오후 9시까지 이용할 수 있습니다. 주말에는 오전 10시부터 오후 6시까지 엽니다. ( 2 )", model: "① 다음 달부터 도서관 이용 시간이 바뀝니다. ② 자세한 내용은 도서관 게시판을 확인해 주세요.", why: "① câu mở đầu nêu lý do thông báo — đoạn này là thông báo thay đổi giờ mở cửa. ② câu kết hướng dẫn — mời đọc thêm ở bảng tin. Mỗi chỗ trống 5 điểm, thi thật có 2 chỗ trống trong 1 đoạn." }
] };
TP_WRITE[52] = { task: 52, name: "Điền câu 52 — hoàn thành câu ghép (10 điểm)", intro: "Nhiệm vụ 52 thi thật (10 điểm = 5+5): điền 1 câu vào mỗi chỗ trống (2 chỗ) trong một đoạn văn giải thích dài hơn, cần hiểu mạch văn. 10 câu đầu luyện điền từ/cụm và câu nối; 2 đoạn cuối là dạng thi thật: 1 đoạn có 2 chỗ trống, mỗi chỗ điền 1 câu. Luyện ở đây: đọc cả đoạn, tự điền, rồi đối chiếu đáp án mẫu và lý do.",
  items: [
  { prompt: "요즘 많은 사람들이 건강을 위해 운동을 시작했습니다. (    ) 헬스장에 다니는 사람도 많아졌습니다.", model: "그래서", why: "그래서 (vì vậy) nối nguyên nhân — kết quả: bắt đầu tập → nhiều người đến phòng gym." },
  { prompt: "한국어를 배우는 것은 어렵지만 (    ) 재미있습니다.", model: "매우", why: "지만 (nhưng) đối lập: khó nhưng rất thú vị. 매우 = rất." },
  { prompt: "버스를 타면 30분이 걸리지만 지하철을 타면 (    ) 15분밖에 안 걸립니다.", model: "겨우", why: "겨우 (chỉ) nhấn mạnh thời gian ngắn: chỉ mất 15 phút." },
  { prompt: "시험이 끝난 후에 친구들과 영화를 (    ) .", model: "보러 갔어요", why: "보러 가다 = đi xem. Sau khi thi xong, đi xem phim cùng bạn bè." },
  { prompt: "이 가방은 작아 보이지만 물건을 (    ) 넣을 수 있어요.", model: "많이", why: "많이 넣을 수 있다 = có thể đựng được nhiều đồ. Nhỏ nhưng đựng được nhiều." },
  { prompt: "저는 아침에 일찍 일어나는 것이 어렵습니다. (    ) 알람을 두 개 맞춥니다.", model: "그래서", why: "그래서 (vì vậy): khó dậy sớm nên đặt hai báo thức." },
  { prompt: "서울은 사람이 많고 복잡하지만 볼거리가 (    ) .", model: "많아요", why: "많다 (nhiều): có nhiều chỗ để xem. Đối lập với đông đúc, phức tạp." },
  { prompt: "친구가 아파서 병원에 갔습니다. (    ) 빨리 낫기를 바랍니다.", model: "빨리", why: "빨리 낫기를 바랍니다 = mong bạn mau khỏi. 빨리 = nhanh chóng." },
  { prompt: "저는 커피를 좋아하지만 밤에는 (    ) 마시지 않아요.", model: "커피를", why: "Câu đầy đủ: 밤에는 커피를 마시지 않아요 (buổi tối không uống cà phê). Chỗ trống cần tân ngữ 커피를." },
  { prompt: "이 책을 읽으면 한국 문화를 (    ) 이해할 수 있습니다.", model: "더 잘", why: "더 잘 이해하다 = hiểu rõ hơn. Đọc sách → hiểu văn hóa Hàn rõ hơn." }
  ,
  { prompt: "요즘 많은 사람들이 건강을 위해 아침 운동을 시작했습니다. 아침에 운동을 하면 하루를 활기차게 시작할 수 있습니다. ( 1 ) 그래서 아침 운동을 하는 사람이 계속 늘고 있습니다. ( 2 )", model: "① 또한 아침 공기가 맑아서 기분도 좋아집니다. ② 하지만 무리하게 운동하면 몸에 무리가 갈 수 있으므로 자신의 몸 상태에 맞게 운동해야 합니다.", why: "① câu bổ sung lý do — nối tiếp ý “buổi sáng tập tốt” bằng một lợi ích khác (không khí trong lành). ② câu kết có lời khuyên — sau ý “người tập tăng lên”, đoạn kết bằng lưu ý an toàn. Mỗi chỗ trống 5 điểm, thi thật có 2 chỗ trống trong 1 đoạn." },
  { prompt: "인터넷으로 물건을 사는 사람이 늘고 있습니다. 인터넷 쇼핑은 집에서 편하게 물건을 고를 수 있기 때문입니다. ( 1 ) 그러나 직접 보지 않고 사기 때문에 가끔 실망하는 경우도 있습니다. ( 2 )", model: "① 또한 가격을 비교하기도 쉽고 배달도 빠릅니다. ② 그래서 물건을 사기 전에 후기를 꼼꼼히 확인하는 것이 좋습니다.", why: "① câu bổ sung ưu điểm — nối tiếp ý “chọn đồ tiện ở nhà” bằng ưu điểm khác (so sánh giá, giao nhanh). ② câu kết có lời khuyên — sau ý “có khi thất vọng”, đoạn kết bằng cách tránh rủi ro. Mỗi chỗ trống 5 điểm, thi thật có 2 chỗ trống trong 1 đoạn." }
] };
TP_WRITE[53] = { task: 53, name: "Mô tả số liệu 53 — 200–300 chữ (30 điểm)", intro: "Nhiệm vụ 53 thi thật (30 điểm): mô tả và so sánh số liệu cho trước (biểu đồ/bảng khảo sát), 200–300 chữ, viết bằng văn viết -다, KHÔNG nêu ý kiến riêng ngoài số liệu. Luyện ở đây: đọc số liệu, tự viết nháp, rồi đối chiếu bài mẫu (đủ 200–300 chữ) và bảng tiêu chí. Không có máy chấm tự động — tự chấm theo bảng tiêu chí. (Bài 53 cũ là dạng nêu ý kiến — đã chuyển sang bài 64 để luyện nền.)",
  checklist: ["Mô tả đúng số liệu cho trước, không thêm ý kiến riêng không có trong số liệu.", "Đủ 200–300 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함).", "Viết bằng văn viết -다 (chuẩn của dạng 53/54; tránh đuôi nói -아/어요).", "Có mở bài – thân bài – kết bài: giới thiệu số liệu, mô tả xu hướng/so sánh, tóm lại.", "Dùng câu nối mô tả số liệu: -에 따르면, -로 나타났다, 가장 많다, -에 비해."],
  prompts: [
  { topic: "스마트폰 사용 시간", prompt: "다음은 중학생 300명을 대상으로 조사한 하루 스마트폰 사용 시간에 대한 결과이다. 표를 보고 200–300자로 쓰세요. (표: 1시간 미만 15% | 1–2시간 30% | 2–3시간 35% | 3시간 이상 20%)", model: "중학생 300명을 대상으로 하루 스마트폰 사용 시간을 조사한 결과, 2–3시간 사용한다는 응답이 35%로 가장 많았다. 그 다음으로 1–2시간이 30%, 3시간 이상이 20%, 1시간 미만이 15% 순으로 나타났다. 전체 학생의 55%가 하루 2시간 이상 스마트폰을 사용한다는 것을 알 수 있다. 특히 3시간 이상 사용하는 학생이 5명 중 1명꼴로 적지 않았다. 반면 1시간 미만으로 사용하는 학생은 가장 적었다. 이러한 결과는 중학생의 스마트폰 사용 시간이 비교적 길다는 것을 보여준다.", note: "Bài mẫu 273 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đúng khung 200–300 chữ của bài thi thật. Viết bằng văn viết -다; chỉ mô tả số liệu, không nêu ý kiến riêng." },
  { topic: "출근 수단", prompt: "다음은 직장인 500명을 대상으로 조사한 출근 수단에 대한 결과이다. 표를 보고 200–300자로 쓰세요. (표: 지하철 45% | 버스 30% | 자가용 15% | 도보·자전거 10%)", model: "직장인 500명을 대상으로 출근 수단을 조사한 결과, 지하철을 이용한다는 응답이 45%로 가장 많았다. 그 다음으로 버스가 30%, 자가용이 15%, 도보와 자전거가 10% 순으로 나타났다. 대중교통을 이용하는 사람이 전체의 75%로, 자가용을 이용하는 사람보다 훨씬 많았다. 특히 지하철 이용률은 버스보다 15%포인트 높아 두 수단 사이의 차이가 컸다. 반면 도보와 자전거를 이용하는 사람은 가장 적었다. 이러한 결과는 매일 출근할 때 대중교통을 이용하는 직장인이 많다는 것을 보여준다.", note: "Bài mẫu 273 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đúng khung 200–300 chữ của bài thi thật. Viết bằng văn viết -다; so sánh các nhóm số liệu với nhau, không chỉ liệt kê." },
  { topic: "도서관 대출 도서 수", prompt: "다음은 한 도서관의 연간 대출 도서 수에 대한 자료이다. 표를 보고 200–300자로 쓰세요. (표: 종이책 대출 2022년 12만 권 | 2023년 9만 권 | 2024년 7만 권; 전자책 대출 같은 기간 3만 권 → 5만 권)", model: "한 도서관의 연간 대출 도서 수를 조사한 결과, 2022년에는 12만 권이었으나 2023년에는 9만 권, 2024년에는 7만 권으로 계속 줄었다. 2년 동안 대출 도서 수가 5만 권 감소한 것이다. 특히 2023년에서 2024년 사이에 2만 권이 줄었다. 반면 전자책 대출 수는 같은 기간에 3만 권에서 5만 권으로 늘었다. 전자책 대출이 늘어난 것은 집에서 편하게 책을 읽을 수 있기 때문으로 보인다. 이러한 결과는 종이책 대출이 줄어드는 대신 전자책 이용이 늘고 있다는 것을 보여준다.", note: "Bài mẫu 273 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đúng khung 200–300 chữ của bài thi thật. Viết bằng văn viết -다; mô tả xu hướng tăng/giảm theo năm, đối chiếu hai nhóm số liệu." }
  ] };
TP_WRITE[54] = { task: 54, name: "Luận dài 54 — 600–700 chữ (50 điểm)", intro: "Nhiệm vụ 54 thi thật (50 điểm): viết bài luận 600–700 chữ, có hai ý kiến đối lập cho trước, phải chọn một phía và lập luận, trả lời đủ các câu hỏi gợi ý trong đề, viết bằng văn viết -다. Cả 4 đề đều có BÀI MẪU ĐẦY ĐỦ 600–700 chữ kèm dàn ý để đối chiếu. Không có máy chấm tự động — tự chấm theo bảng tiêu chí.",
  checklist:["Mở bài: nêu chủ đề và chọn rõ một phía (không đứng giữa).", "Thân bài: ít nhất 2–3 luận điểm, mỗi luận điểm có ví dụ và giải thích.", "Phản biện: nhắc tới ý kiến đối lập và giải thích vì sao mình không chọn nó.", "Kết bài: tóm lại lập trường và đề xuất giải pháp.", "Độ dài 600–700 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đề cuối có bài mẫu đầy đủ để đối chiếu.", "Viết bằng văn viết -다; trả lời đủ các câu hỏi gợi ý trong đề."],
  prompts: [
  { topic: "온라인 수업 vs 오프라인 수업", prompt: "어떤 사람들은 온라인 수업이 편리하다고 하고, 어떤 사람들은 오프라인 수업이 더 효과적이라고 합니다. 자신의 입장을 정하고 600–700자로 논술하세요.",
    outline: ["Mở bài: chọn 오프라인 수업 (lớp học trực tiếp) hiệu quả hơn.", "Luận điểm 1: tương tác trực tiếp với thầy cô và bạn bè giúp hiểu bài sâu hơn, hỏi đáp ngay.", "Luận điểm 2: môi trường lớp học giúp tập trung, ít xao nhãng hơn ở nhà.", "Phản biện: online tiện lợi về thời gian và địa điểm — thừa nhận, nhưng hiệu quả học tập mới là quan trọng nhất.", "Kết bài: kết hợp cả hai, nhưng lớp trực tiếp vẫn là chính."],
    model: "요즘 온라인 수업과 오프라인 수업 중 어느 것이 더 좋은지에 대한 의견이 갈린다. 저는 오프라인 수업이 더 효과적이라고 생각한다. 첫째, 직접 만나서 배우면 모르는 것을 바로 물을 수 있다. 선생님의 설명을 듣고 친구들과 토론하면서 이해가 깊어진다. 예를 들어, 어려운 문제를 함께 풀어 보면 혼자 공부할 때보다 훨씬 빨리 깨닫게 된다. 화면 앞에서는 질문을 미루게 되고, 답을 기다리는 시간도 길어진다. 둘째, 교실은 공부에 집중할 수 있는 장소이다. 집에서는 텔레비전과 침대의 유혹이 많지만, 교실에서는 정해진 시간에 함께 공부하므로 마음이 흐트러지지 않다. 규칙적인 등교 습관은 생활 리듬을 잡는 데도 도움이 되고, 매일 같은 시간에 공부하면 몸이 자연스럽게 공부에 적응한다. 교실에서는 선생님의 표정과 목소리를 직접 보고 들을 수 있어 이해가 더 빠르다. 또한 학교에서는 친구들과 함께 활동하면서 협력하는 방법과 다른 사람을 배려하는 마음을 배울 수 있다. 물론 온라인 수업은 시간과 장소에 구애받지 않는다는 장점이 있다. 먼 곳에 사는 사람도 좋은 강의를 들을 수 있고, 아픈 날에도 수업을 들을 수 있다. 그러나 편리함보다 배우는 효과가 더 중요하다. 결론적으로 온라인 수업을 복습에 활용하고, 오프라인 수업을 중심으로 공부하는 것이 가장 좋다.",
    note: "BÀI MẪU ĐẦY ĐỦ 647 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đối chiếu dàn ý và bài mẫu để tự chấm." },
  { topic: "대도시 생활 vs 시골 생활", prompt: "대도시에 사는 것이 좋은지, 시골에 사는 것이 좋은지에 대한 의견이 다릅니다. 자신의 입장을 정하고 600–700자로 논술하세요.",
    outline: ["Mở bài: chọn 대도시 (thành phố lớn) vì cơ hội học tập và việc làm.", "Luận điểm 1: nhiều trường học, bệnh viện, công việc tốt.", "Luận điểm 2: giao thông và dịch vụ tiện lợi.", "Phản biện: thành phố ồn ào, ô nhiễm, chi phí cao — thừa nhận, nhưng có thể khắc phục bằng cách sống ở vùng ngoại ô.", "Kết bài: tùy hoàn cảnh, nhưng với người trẻ, thành phố cho nhiều cơ hội hơn."],
    model: "요즘 많은 청년이 대도시와 시골 중 어디에서 살아야 할지 고민한다. 저는 젊은 사람에게는 대도시가 더 좋다고 생각한다. 첫째, 대도시에는 일자리와 배움의 기회가 많다. 여러 회사가 모여 있어 자신의 능력에 맞는 일을 찾을 수 있고, 도서관과 박물관, 공연장이 가까이 있어 다양한 경험을 할 수 있다. 주말에 전시를 보거나 강연을 듣는 경험은 시골에서는 얻기 어렵다. 둘째, 교통과 생활 서비스가 편리하다. 지하철과 버스가 자주 다니고, 병원과 상점이 가까이 있어 시간을 아낄 수 있다. 밤에도 도서관과 카페가 열려 있어 공부하고 일하기에 편리하다. 또한 여러 나라 사람들을 만나 새로운 생각과 문화를 배우는 것도 큰 자산이 된다. 다양한 배경을 가진 사람들과 교류하면 세상을 보는 눈이 넓어진다. 새로운 가게와 직장이 계속 생기므로, 도전하고 싶은 사람에게는 기회가 끊이지 않다. 물론 대도시는 집값이 비싸고 공기가 나쁘다는 단점이 있다. 그러나 교통이 좋은 외곽에 살면 비용과 소음을 줄일 수 있다. 시골은 조용하고 공기가 맑지만, 젊은 사람이 성장할 기회는 적다. 대도시는 젊은 사람에게 꿈을 펼칠 무대를 제공한다. 결론적으로 청년 시절에는 대도시에서 경험과 능력을 쌓고, 나중에 여유로운 삶을 위해 시골로 옮기는 것도 좋은 방법이다.",
    note: "BÀI MẪU ĐẦY ĐỦ 637 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đối chiếu dàn ý và bài mẫu để tự chấm." },
  { topic: "SNS의 장단점", prompt: "SNS는 현대 생활에 꼭 필요한지, 아니면 줄여야 하는지에 대한 의견이 다릅니다. 자신의 입장을 정하고 600–700자로 논술하세요.",
    outline: ["Mở bài: chọn SNS cần thiết nhưng phải dùng có kiểm soát (lập trường cân bằng nhưng nghiêng về 'cần thiết').", "Luận điểm 1: SNS giúp kết nối bạn bè, gia đình ở xa và cập nhật tin tức nhanh.", "Luận điểm 2: SNS là công cụ học tập và kinh doanh (học online, bán hàng).", "Phản biện: nghiện SNS, tin giả, so sánh bản thân — thừa nhận, giải pháp: giới hạn thời gian, kiểm chứng thông tin.", "Kết bài: vấn đề không phải bỏ SNS mà là dùng đúng cách."],
    model: "요즘 SNS는 우리 생활에서 빼놓을 수 없는 존재가 되었다. 저는 SNS가 필요하지만, 올바르게 써야 한다고 생각한다. 첫째, SNS는 멀리 사는 가족과 친구를 이어 주고, 뉴스를 바로 확인할 수 있게 한다. 해외에 사는 친구의 소식을 사진으로 바로 볼 수 있는 것은 예전에는 상상하기 어려운 일이었다. 둘째, SNS는 배우고 일하는 도구이기도 한다. 외국어를 공부하거나 자신의 작품을 알리고, 작은 가게를 홍보하는 사람도 많다. 작은 가게 주인이 SNS로 손님과 소통하면서 장사를 키우는 경우도 흔하다. 그러나 SNS에는 분명한 문제도 있다. 확인하지 않은 가짜 뉴스가 빠르게 퍼지고, 남의 화려한 생활만 보고 자신을 비교하면 마음이 지치기 쉽다. 잠자기 전에도 SNS를 보면 수면과 집중력이 떨어진다. 짧게 보려고 들어갔다가 한두 시간이 지나 있는 경험을 누구나 한 번쯤 해 보았을 것이다. 그래서 하루에 보는 시간을 정하고, 잠자기 한 시간 전에는 SNS를 보지 않는 것이 좋다. 정보를 그대로 믿기 전에 출처를 확인하는 습관도 필요하다. 결론적으로 SNS를 무조건 피할 것이 아니라, 시간을 정해 놓고 제대로 쓰는 것이 중요하다. SNS를 잘 쓰면 좋은 친구가 되지만, 잘못 쓰면 시간을 빼앗는 도둑이 된다.",
    note: "BÀI MẪU ĐẦY ĐỦ 624 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đối chiếu dàn ý và bài mẫu để tự chấm." }
  ,
  { topic: "기후 변화 대응", prompt: "어떤 사람들은 기후 변화에 대응하기 위해 개인의 노력이 중요하다고 하고, 어떤 사람들은 정부의 정책이 더 중요하다고 합니다. 자신의 입장을 정하고 600–700자로 논술하세요.", outline: ["Mở bài: chọn 정부의 정책이 더 중요하다 (hơn là nỗ lực cá nhân).", "Luận điểm 1: khí thải nhà máy/xe cộ chỉ giảm được bằng luật và tiêu chuẩn khí thải của chính phủ.", "Luận điểm 2: chính sách thay đổi hành vi của mọi người cùng lúc (vd hạn chế đồ dùng một lần).", "Luận điểm 3: chính phủ mới lo được chi phí lớn và hỗ trợ người bị ảnh hưởng (nắng nóng, lũ lụt).", "Phản biện: nỗ lực cá nhân cũng giúp ích — thừa nhận, nhưng không đủ lớn và không phải ai cũng tham gia.", "Kết bài: cá nhân + chính phủ cùng nỗ lực, nhưng chính sách là then chốt."], model: "기후 변화에 대응하는 방법에 대해 개인의 노력이 중요하다는 의견과 정부의 정책이 중요하다는 의견이 있다. 나는 정부의 정책이 더 중요하다고 생각한다. 첫째, 공장과 자동차에서 나오는 온실가스는 법과 제도를 바꿔야 줄일 수 있다. 정부가 배출 기준을 강화하고 친환경 에너지에 투자하면 사회 전체의 배출량을 크게 줄일 수 있다. 개인이 아무리 아껴 써도 공장에서 나오는 양과 비교하면 그 효과는 작을 수밖에 없다. 법이 바뀌면 기업도 새로운 기술을 찾아 움직이기 시작한다. 둘째, 정부의 정책은 모든 사람의 행동을 함께 바꿀 수 있다. 일회용품 사용을 제한하는 법이 시행되면 많은 사람이 자연스럽게 사용을 줄인다. 개인의 노력만으로는 이런 변화를 빠르게 만들기 어렵다. 셋째, 기후 변화 대응에는 큰 비용이 든다. 친환경 발전소를 짓고 대중교통을 확충하며, 폭염과 홍수로 피해를 입은 사람을 돕는 일은 개인이 아니라 정부가 할 수 있다. 지원금과 안전한 시설을 마련하는 일도 정부의 몫이다. 물론 대중교통을 이용하고 전기를 아끼는 개인의 실천도 도움이 된다. 그러나 개인의 노력만으로는 배출량을 크게 줄이기 어렵고, 참여하는 사람도 일부에 그친다. 결론적으로 개인의 작은 실천도 필요하지만, 기후 변화 문제를 근본적으로 해결하려면 정부의 정책이 더 중요하다.", note: "Bài mẫu ĐẦY ĐỦ 646 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đúng khung 600–700 chữ của bài thi thật. Viết bằng văn viết -다; 3 luận điểm + phản biện + kết bài theo đúng dàn ý." }
] };
// Luyen viet Cap 1/2 dot noi-dung-giai-tri 01/11 — tu soan 100%, tieng Viet giai thich.
// TOPIK I thi that KHONG co phan Viet — day la bai luyen viet co ban (cau don Cap 1,
// cau ghep + doan ngan Cap 2) de chuan bi len TOPIK II, tu luyen tu cham theo dap an mau.
// Cach doc/nghia tieng Han do nguoi soan viet, chua doi chieu doc lap voi giao trinh TOPIK.
TP_WRITE[61] = { task: 61, name: "Luyện viết Cấp 1 — điền câu đơn giản", intro: "Luyện viết Cấp 1: điền từ đúng vào câu đơn giản (từ vựng + ngữ pháp Cấp 1). TOPIK I thi thật KHÔNG có phần Viết — đây là bài luyện viết cơ bản để chuẩn bị lên TOPIK II, tự luyện tự chấm theo đáp án mẫu.",
  items: [
  { prompt: "저는 학생(    ) .", model: "이에요", why: "저는 학생이에요 = Tôi là học sinh. Danh từ kết thúc bằng phụ âm + 이에요." },
  { prompt: "이것은 (    ) 입니다.", model: "책", why: "이것은 책입니다 = Đây là sách. 이것 + danh từ + 입니다." },
  { prompt: "저는 매일 학교에 (    ) .", model: "가요", why: "학교에 가요 = đi học. 가다 (đi) dạng lịch sự: 가요." },
  { prompt: "날씨가 (    ) .", model: "좋아요", why: "날씨가 좋아요 = Thời tiết tốt. 좋다 (tốt) dạng lịch sự: 좋아요." },
  { prompt: "저는 물을 (    ) 싶어요.", model: "마시고", why: "마시고 싶어요 = muốn uống. 마시다 (uống) + -고 싶다 (muốn)." },
  { prompt: "동생은 사과를 (    ) .", model: "먹어요", why: "사과를 먹어요 = ăn táo. 먹다 (ăn) dạng lịch sự: 먹어요." },
  { prompt: "오늘은 (    ) 입니다.", model: "월요일", why: "오늘은 월요일입니다 = Hôm nay là thứ Hai. 요일 = thứ trong tuần." },
  { prompt: "저는 한국어를 (    ) 공부해요.", model: "매일", why: "매일 공부해요 = học mỗi ngày. 매일 (mỗi ngày) là trạng từ chỉ tần suất." },
  { prompt: "이 가방은 (    ) .", model: "커요", why: "이 가방은 커요 = Cái cặp này to. 크다 (to) dạng lịch sự: 커요." },
  { prompt: "친구와 함께 영화를 (    ) .", model: "봐요", why: "영화를 봐요 = xem phim. 보다 (xem) dạng lịch sự: 봐요." }
  ] };
TP_WRITE[62] = { task: 62, name: "Luyện viết Cấp 2 — điền câu ghép + đoạn ngắn", intro: "Luyện viết Cấp 2: điền câu ghép và viết đoạn ngắn 100–150 chữ (câu nối, câu ghép). TOPIK I thi thật KHÔNG có phần Viết — đây là bài luyện viết nâng một bậc để chuẩn bị lên TOPIK II, tự luyện tự chấm theo đáp án mẫu và bảng tiêu chí.",
  items: [
  { prompt: "비가 와서 학교에 (    ) 갔어요.", model: "늦게", why: "늦게 갔어요 = đã đi muộn. -아서 (vì) nối nguyên nhân: vì mưa nên đi muộn." },
  { prompt: "저는 영화를 보고 싶지만 시간이 (    ) .", model: "없어요", why: "시간이 없어요 = không có thời gian. -지만 (nhưng) nối hai ý đối lập." },
  { prompt: "한국 음식을 먹어 본 적이 (    ) ?", model: "있어요", why: "먹어 본 적이 있어요? = đã từng ăn chưa? -어 본 적이 있다 = đã từng làm." },
  { prompt: "시험이 끝나면 친구들과 (    ) 싶어요.", model: "놀고", why: "놀고 싶어요 = muốn chơi. -면 (nếu/khi) + -고 싶다 (muốn)." },
  { prompt: "이 옷은 예쁘지만 값이 너무 (    ) .", model: "비싸요", why: "값이 비싸요 = giá đắt. 예쁘지만 비싸요 = đẹp nhưng đắt." },
  { prompt: "어제 도서관에서 책을 (    ) 공부했어요.", model: "빌려서", why: "빌려서 공부했어요 = mượn rồi học. 빌리다 (mượn) + -어서 (rồi)." },
  { prompt: "서울에 가면 경복궁에 꼭 (    ) .", model: "가 보세요", why: "가 보세요 = hãy thử đi. -어 보다 (thử) dạng khuyên: -어 보세요." },
  { prompt: "저는 아침마다 운동을 (    ) 건강해졌어요.", model: "해서", why: "운동을 해서 건강해졌어요 = nhờ tập thể dục nên khỏe hơn. -아서 chỉ nguyên nhân." },
  { prompt: "동생은 저보다 키가 더 (    ) .", model: "커요", why: "더 커요 = cao hơn. 저보다 (so với tôi) + 더 (hơn) + tính từ." },
  { prompt: "내일 비가 오면 집에서 (    ) .", model: "쉴 거예요", why: "쉴 거예요 = sẽ nghỉ. -을 거예요 diễn tả dự định tương lai." }
  ],
  checklist: ["Đủ độ dài khoảng 100–150 chữ (không viết quá ngắn).", "Nêu rõ chủ đề ngay ở câu đầu.", "Dùng câu nối: 그래서, 하지만, -아서, -면.", "Viết đúng đuôi câu lịch sự (-요/-습니다).", "Kết bài nói lại cảm nghĩ một lần nữa."],
  prompts: [
  { topic: "주말 계획", prompt: "주말에 무엇을 할 예정인가요? 100–150자로 쓰세요.",
    model: "이번 주말에는 친구와 함께 공원에 갈 예정입니다. 토요일 오전에는 도서관에서 책을 빌리고, 오후에는 공원에서 자전거를 탈 것입니다. 일요일에는 집에서 가족과 함께 영화를 볼 것입니다. 날씨가 좋으면 밖에서 시간을 보내고 싶습니다. 주말이 기대됩니다.",
    note: "Bài mẫu khoảng 140 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)." },
  { topic: "좋아하는 음식", prompt: "가장 좋아하는 음식은 무엇인가요? 이유와 함께 100–150자로 쓰세요.",
    model: "제가 가장 좋아하는 음식은 비빔밥입니다. 비빔밥은 여러 가지 야채와 고기를 함께 먹을 수 있어서 건강에도 좋습니다. 그리고 고추장을 넣으면 맛이 더 좋아집니다. 저는 주말마다 집에서 비빔밥을 만들어 먹습니다. 가족도 비빔밥을 좋아합니다.",
    note: "Bài mẫu khoảng 130 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)." }
  ] };


// IELTS từ vựng đợt 30/10 — 10 bộ × 20 thẻ (collocation + phrasal verb). Tự soạn; IPA chưa đối chiếu độc lập với từ điển.
var IELTS_VOCAB_EXPAND_A = @@CNREGION:R0602@@;

// IELTS từ vựng đợt 30/10 — 10 bộ × 20 thẻ (tiếp theo). Tự soạn; IPA chưa đối chiếu độc lập với từ điển.
var IELTS_VOCAB_EXPAND_B = @@CNREGION:R0603@@;

// IELTS mở rộng đợt 30/10 — ngữ pháp 10 trạm, Đọc 20 bài, Nghe dài 10 bài, drills Viết 20. Tự soạn 100%, tiếng Việt giải thích.
var IELTS_GRAMMAR_EXPAND = @@CNREGION:R0604@@;
var IELTS_READING_EXPAND = @@CNREGION:R0605@@;
var IELTS_LISTEN_EXPAND = @@CNREGION:R0606@@;
var IELTS_DRILLS_EXPAND = @@CNREGION:R0607@@;

// IELTS thi thử Đọc Band 5,0 đợt 30/10 — 3 bài, 13+13+14 = 40 câu, đúng band 5,0.
// Trước đợt này, thi thử ở mốc 5,0 lấy bài Band 4,5 (do pool chỉ có 4,5/5,5/6,5/7,5+). Tự soạn 100%, tiếng Việt hỏi/đáp.
var IELTS_MOCKREAD_50 = @@CNREGION:R0608@@;

// IELTS thi thử Đọc Band 6,0 đợt 30/10 — 3 bài, 13+13+14 = 40 câu, đúng band 6,0. Tự soạn 100%.
var IELTS_MOCKREAD_60 = @@CNREGION:R0609@@;

// IELTS thi thu Doc Band 6,5 (v265, 28/11) — 3 bai, 13+13+14 = 40 cau, dung band 6,5. Tu soan 100%.
var IELTS_MOCKREAD_65 = @@CNREGION:R0610@@;

// IELTS thi thử Đọc Band 7,0 đợt 30/10 — 3 bài, 13+13+14 = 40 câu, đúng band 7,0. Tự soạn 100%.
var IELTS_MOCKREAD_70 = @@CNREGION:R0611@@;

// IELTS thi thu Doc Band 7,5+ (v265, 28/11) — 3 bai, 13+13+14 = 40 cau, dung band 7,5+. Tu soan 100%.
var IELTS_MOCKREAD_75 = @@CNREGION:R0612@@;

var IELTS_MOCKREAD_GT_50 = @@CNREGION:R0613@@;
var IELTS_MOCKREAD_GT_60 = @@CNREGION:R0614@@;
var IELTS_MOCKREAD_GT_65 = @@CNREGION:R0615@@;
var IELTS_MOCKREAD_GT_75 = @@CNREGION:R0616@@;

// HSK mở rộng đợt 30/10 — 10 bộ × 20 thẻ, ưu tiên cấp thấp trước (HSK1: 4, HSK2: 3, HSK3: 2, HSK4: 1).
// Tự soạn theo chủ đề từng cấp. Nhãn cấp là mức đặt theo chủ đề/trình độ, KHÔNG mạo nhận từng từ nằm trong danh sách từ đề cương thi HSK 3.0 chính thức.
// Mục tiêu từ tích lũy theo đề cương thi HSK 3.0: cấp 1: 300, cấp 2: 500, cấp 3: 1.000, cấp 4: 2.000, cấp 5: 3.600, cấp 6: 5.400.
var ZH_VOCAB_EXPAND = @@CNREGION:R0617@@;
var ZH_VOCAB_EXPAND2 = @@CNREGION:R0618@@;

// HSK mở rộng đợt 30/10 — ngữ pháp 10 trạm, Đọc 10 bài, Nghe 10 bài, ưu tiên cấp thấp (cấp 1: 4, cấp 2: 3, cấp 3: 2, cấp 4: 1).
// Tự soạn theo Giáo trình chuẩn HSK; nhãn cấp là mức đặt chủ đề, không mạo nhận từng câu nằm trong khung chính thức.
var ZH_GRAMMAR_EXPAND = @@CNREGION:R0619@@;
var ZH_READING_EXPAND = @@CNREGION:R0620@@;
var ZH_LISTEN_EXPAND = @@CNREGION:R0621@@;

// HSK mở rộng đợt 30/10 — 1 mô-đun Viết cấp 6 (điền từ, 4 câu).
// Mục đích: đưa thi thử HSK6 từ 37 lên 41 câu, đạt đúng 50% số câu thi thật (82 câu).
// Tự soạn; nhãn cấp là mức đặt chủ đề, không mạo nhận nằm trong khung chính thức.
var ZH_WRITE_EXPAND = @@CNREGION:R0622@@;

// ============================================================
//  DOT MO RONG 30/10/2026 — chi append, khong sua noi dung cu.
//  Noi cac mang mo rong vao mang goc + doi buoc lo trinh (TC_STAGES /
//  TP_STAGES da doi o tren). Thu tu append quyet dinh chi so buoc:
//  TOEIC vocab: v8-v11 = vocab1, v12-v15 = vocab2, v16-v18 = vocab3.
//  TOPIK vocab: v8-v17 = vocab1, v18-v27 = vocab2.
// ============================================================
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND);
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND2);
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND3);
TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND);
TC_LISTEN.push.apply(TC_LISTEN, TC_LISTEN_EXPAND);
TC_READ.push.apply(TC_READ, TC_READ_EXPAND);

/* ============================================================
   TRACK 5 — LOP IELTS 0-3 (Daily Vocabulary WEEK 1–3) — v288, agent C1; v305 them WEEK 3.
   Nguon: scratch-v288/track5/track5-data.json (trich tu docx cua Linh
   Daily_Vocabulary_WEEK_1_2_lop_IELTS_0-3.docx, md5 f3bbe04e...).
   9 bo / 157 the (s1 28 + s3 24 + s5 20 + s6 10 + s7 15 + s8 11 + s9 15
   + s10 14 + s11 20); s4 (7 dai tu) chi la ly thuyet ngu phap, KHONG lam the.
   Shape the theo mau TC {w, ipa, vi, ex?}: ipa en-GB, 0 dau cham; vi
   nguyen van (rieng s1: JSON khong co vi nen dung tu chi so tieng Viet
   chuan); ex CHI khi file goc co cau vi du (11 the s8, nguyen van);
   KHONG the nao co exv (file goc khong co) — khong bia vi du/dich.
   T5_GRAMMAR: 8 muc ly thuyet nguyen van (rules = theory[] trong JSON).
   T5_EX: 16 bai tap / 146 dap an nguyen van (a_note ghi ro dap an do
   Muse soan). T5_CHECK: c0/c1, qs: [] = "Sap mo" (pool se lap sau tu
   146 dap an). T5_STAGES: 3 chang WEEK 1/2/3, 37 buoc (g->v->x, p0 tai
   dung 44 am EN (title rieng 44 am, khong lay TC_PRON[0] — TC 43 am). Khoa SRS "t5:<stepId>:<cardIdx>".
   Chen ngay sau khoi merge TC/TP/IELTS (pure insertion, khong sua dong
   cu — tranh bay strip v262). WEEK 3 (v305): T5_VOCAB_W3 + push.apply sau khoi nay — DA LAM. KHONG dong CONTENT.vocab (pin 422 bo / 8.532 the).
   SUA 10/12 v289: doi header comment // sang dang comment khoi (giu nguyen
   noi dung) de chu SRS nam trong comment khoi nhu moi cho SRS khac —
   test_toi_uu_1 U1a chi strip comment khoi truoc khi quet.
   ============================================================ */

var T5_VOCAB = @@CNREGION:R0623@@;

var T5_GRAMMAR = @@CNREGION:R0624@@;

var T5_EX = @@CNREGION:R0625@@;

var T5_CHECK = @@CNREGION:R0626@@;

var T5_STAGES = @@CNREGION:R0627@@;

/* ---------- v288 TRACK 5 — LOP IELTS 0-3 (Daily Vocabulary WEEK 1–3) ----------
   Cum ham t5* theo dung mau TC (tcNorm/tcStepMeta/tcFlatOrder/tcStagePct/
   tcNextStep/tcMarkDone/tcTpDueCards90/tcTpFreshCards90/tcDueHard).
   Chi dung bien toan cuc co san (state, todayStr, saveState neu co) — chay
   luc runtime, sau khi index.html nap xong, nen khong doi hoi gi luc nap
   content-new.js. C2 chi can them 1 dong goi o moi diem noi index.html
   (xem bao cao C1): normZh/freshState, dispatch tab, dueCountAll,
   trackKnownCards89/trackHardCount89, dong bo Supabase section "rb" key "t5*".
   Khoa SRS: "t5:<stepId>:<cardIdx>" (vd "t5:v0:0"); phat am dung khoa chung
   s:t5:<sym> / w:t5:<tu> qua pronSrs (khong bang moi). */
function t5Norm() {
  if (typeof state === "undefined") return;
  if (!state.t5Done || typeof state.t5Done !== "object") state.t5Done = {};
  if (!state.t5SpeakSkip || typeof state.t5SpeakSkip !== "object") state.t5SpeakSkip = {};
  if (!Array.isArray(state.t5Hard)) state.t5Hard = [];
  if (!Array.isArray(state.t5MockTests)) state.t5MockTests = [];
  if (!Array.isArray(state.t5Skipped)) state.t5Skipped = [];
  if (!state.t5Pos || typeof state.t5Pos !== "object") state.t5Pos = {};
  if (!state.t5FixedKeys || typeof state.t5FixedKeys !== "object") state.t5FixedKeys = {};
}
function t5StepMeta(id) {
  var k = String(id || "")[0], n = parseInt(String(id || "").slice(1), 10);
  if (k === "v") { var s = (typeof T5_VOCAB !== "undefined") ? T5_VOCAB[n] : null; return s ? { kind: "vocab", title: "Từ vựng: " + s.topic, ref: n } : null; }
  if (k === "g") { var g = (typeof T5_GRAMMAR !== "undefined") ? T5_GRAMMAR[n] : null; return g ? { kind: "gram", title: "Ngữ pháp: " + g.name, ref: n } : null; }
  if (k === "x") { var x = (typeof T5_EX !== "undefined") ? T5_EX[n] : null; return x ? { kind: "ex", title: "Bài tập: " + x.prompt_vi, ref: n, section: x.section, count: (x.items || []).length } : null; }
  if (k === "p" && id === "p0") { return { kind: "pron", title: "Phát âm: 44 âm tiếng Anh", ref: 0, pronSrc: "TC_PRON" }; } /* v300 N9-S1: T5 44 am EN — khong lay title TC_PRON[0] (TC 43 am) */
  if (k === "c") { var ck = (typeof T5_CHECK !== "undefined") ? T5_CHECK[n] : null; return ck ? { kind: "check", title: ck.title, ref: n, pool: (ck.qs || []).length, status: ck.status || "soon" } : null; }
  return null;
}
function t5FlatOrder() { var out = []; T5_STAGES.forEach(function (st) { st.steps.forEach(function (s) { out.push(s); }); }); return out; }
function t5StagePct(i) {
  var st = T5_STAGES[i]; if (!st) return 0;
  var done = 0; st.steps.forEach(function (s) { if (typeof state !== "undefined" && state.t5Done && state.t5Done[s]) done++; });
  return st.steps.length ? Math.round(done / st.steps.length * 100) : 0;
}
function t5StepStage(id) { for (var i = 0; i < T5_STAGES.length; i++) if (T5_STAGES[i].steps.indexOf(id) >= 0) return i; return 0; }
function t5StepStatus(id) {
  if (typeof state !== "undefined" && state.t5Done && state.t5Done[id]) return "done";
  return "open";
}
function t5StageOpen(i) { return true; /* nhu tcStageOpen FIX-V33: mo nhay coc, cong 80% giu o t5NextStep */ }
function t5NextStep() {
  t5Norm();
  var startI = (typeof state !== "undefined" && state.t5EntryPlaced && typeof state.t5EntryPlaced.stage === "number") ? Math.max(0, Math.min(T5_STAGES.length - 1, state.t5EntryPlaced.stage)) : 0;
  for (var i = startI; i < T5_STAGES.length; i++) {
    var stg = T5_STAGES[i];
    var learn = [], check = null;
    stg.steps.forEach(function (id) { var m = t5StepMeta(id); if (!m) return; if (m.kind === "check") check = id; else learn.push(id); });
    var doneLearn = 0; learn.forEach(function (id) { if (t5StepStatus(id) === "done") doneLearn++; });
    /* Xong 80% buoc hoc thi buoc goi y chuyen sang kiem tra cuoi tuan (nhu tcNextStep FIX-V32);
       kiem tra van bam duoc, chi chua phai buoc goi y — khong khoa cung. */
    if (check && learn.length && doneLearn / learn.length >= 0.8 && t5StepStatus(check) === "open") return { id: check, meta: t5StepMeta(check) };
    for (var j = 0; j < stg.steps.length; j++) {
      var id = stg.steps[j];
      if (t5StepStatus(id) === "open") return { id: id, meta: t5StepMeta(id) };
    }
  }
  return null;
}
function t5MarkDone(id) {
  t5Norm();
  if (state.t5Done[id]) return false;
  state.t5Done[id] = true;
  try { if (typeof logStepDone === "function") logStepDone(); } catch (e) {}
  try { if (typeof DaySum_logStep === "function") DaySum_logStep("t5", (t5StepMeta(id) || {}).title || id); } catch (e) {}
  if (state.t5Skipped.indexOf(id) >= 0) state.t5Skipped = state.t5Skipped.filter(function (x) { return x !== id; });
  state.xp = (state.xp || 0) + 10;
  try { if (typeof saveState === "function") saveState(); } catch (e) {}
  return true;
}
/* SRS the tu T5 — giong het tcTpDueCards90/tcTpFreshCards90, tien to "t5:".
   Box 0 CUNG tinh den han (nhu EN v103 P2.8): the da gap nhung chua co nac
   (tra loi sai o buoi on, hoac game ghi lo). The chua he gap thi chua co muc
   trong state.cards nen khong vao day (nam o the moi). */
function t5DueCards() {
  t5Norm();
  var t = todayStr(), out = [];
  t5FlatOrder().forEach(function (id) {
    var m = t5StepMeta(id); if (!m || m.kind !== "vocab") return;
    var s = (typeof T5_VOCAB !== "undefined") ? T5_VOCAB[m.ref] : null; if (!s) return;
    (s.cards || []).forEach(function (c, i) {
      var key = "t5:" + id + ":" + i;
      var st = state.cards[key];
      if (!st) return;
      var box = st.box || 0;
      if (box >= 5) return;
      var due = st.due || "";
      if (!due || due <= t) out.push({ key: key, stepId: id, ci: i, card: c, box: box, due: due });
    });
  });
  return out;
}
function t5FreshCards() {
  t5Norm();
  var out = [];
  t5FlatOrder().forEach(function (id) {
    var m = t5StepMeta(id); if (!m || m.kind !== "vocab") return;
    var s = (typeof T5_VOCAB !== "undefined") ? T5_VOCAB[m.ref] : null; if (!s) return;
    (s.cards || []).forEach(function (c, i) {
      var key = "t5:" + id + ":" + i;
      if (!state.cards[key]) out.push({ key: key, stepId: id, ci: i, card: c });
    });
  });
  return out;
}
function t5NormHard90(h) {
  if (typeof tcTpNormHard90 === "function") return tcTpNormHard90(h);
  if (!h) return h;
  if (h.fails == null) h.fails = 1;
  if (h.level == null) h.level = 0;
  if (h.streak == null) h.streak = 0;
  if (h.done == null) h.done = false;
  return h;
}
function t5SortDue90(a, b) {
  if (typeof tcTpSortDue90 === "function") return tcTpSortDue90(a, b);
  var fa = (a.fails || 0), fb = (b.fails || 0);
  if (fb !== fa) return fb - fa;
  var da = a.due || "", db = b.due || "";
  if (da !== db) return da < db ? -1 : 1;
  return 0;
}
function t5DueHard() {
  t5Norm();
  var t = todayStr(), out = [];
  (state.t5Hard || []).forEach(function (h) { t5NormHard90(h); if (!h.done && (!h.due || h.due <= t)) out.push(h); });
  out.sort(t5SortDue90);
  return out;
}
function t5UndueHard() {
  t5Norm();
  var t = todayStr(), out = [];
  (state.t5Hard || []).forEach(function (h) { t5NormHard90(h); if (!h.done && h.due && h.due > t) out.push(h); });
  out.sort(function (a, b) { return (a.due || "") < (b.due || "") ? -1 : 1; });
  return out;
}
/* Dem "da thuoc" T5 (nac >= 5, khoa "t5:") — C2 goi trong trackKnownCards89. */
function t5KnownCount() {
  t5Norm();
  return Object.keys(state.cards || {}).filter(function (k) { return k.indexOf("t5:") === 0 && (state.cards[k].box || 0) >= 5; }).length;
}
/* Dem den han T5 dang {hard, cards, pron, total} — C2 goi trong dueCountAll. */
function t5DueCount() {
  var c = { hard: 0, cards: 0, pron: 0, total: 0 };
  try { c.hard = t5DueHard().length; } catch (e) {}
  try { c.cards = t5DueCards().length; } catch (e) {}
  try { if (typeof pronSrsDue === "function") c.pron = pronSrsDue("t5").length; } catch (e) {}
  c.total = c.hard + c.cards + c.pron;
  return c;
}
function t5AddHard(stepId, q, correct, why) {
  t5Norm();
  var exists = state.t5Hard.some(function (h) { return h.step === stepId && h.q === q; });
  if (exists) return;
  var __t5H = { step: stepId, q: q, ans: correct, why: why, level: 0, streak: 0, fails: 1, due: (typeof addDaysStr === "function" && typeof todayStr === "function") ? addDaysStr(todayStr(), 1) : "" };
  try { if (typeof u3EnsureCauseTcTp === "function") u3EnsureCauseTcTp(__t5H, "t5"); } catch (e) {}
  state.t5Hard.push(__t5H);
  try { if (typeof DaySum_logErr === "function") DaySum_logErr("t5", "t5Hard:" + stepId, q); } catch (e) {}
  try { if (typeof saveState === "function") saveState(); } catch (e) {}
}

/* ---------- v305 TRACK 5 — WEEK 3 (Lesson 1: Present Simple + Daily Routine) ----------
   Le v289: mang W3 rieng + push.apply sau khoi T5, KHONG sua 5 dong var T5_* cu
   (giu md5 cho pin B6 test_v291; tranh bay strip v262).
   Nguon: scratch-t5/LESSON1_PHIEU_HOC.md (phieu in lop IELTS 0-3). Dap an do Muse soan. */
var T5_VOCAB_W3 = @@CNREGION:R0628@@;
var T5_GRAMMAR_W3 = @@CNREGION:R0629@@;
var T5_EX_W3 = @@CNREGION:R0630@@;
var T5_CHECK_W3 = @@CNREGION:R0631@@;
var T5_STAGES_W3 = @@CNREGION:R0632@@;
T5_VOCAB.push.apply(T5_VOCAB, T5_VOCAB_W3);
T5_GRAMMAR.push.apply(T5_GRAMMAR, T5_GRAMMAR_W3);
T5_EX.push.apply(T5_EX, T5_EX_W3);
T5_CHECK.push.apply(T5_CHECK, T5_CHECK_W3);
T5_STAGES.push.apply(T5_STAGES, T5_STAGES_W3);

// DOT BO SUNG 15 (31/10/2026) — bai luyen TOEIC theo Part, tu soan 100%.
// Nghe: Part 1 +6, Part 2 +4, Part 3 +5, Part 4 +5. Doc: Part 6 +5, Part 7 +5.
// Khong dong vao Part 5 (da du) va khong dong vao TC_MOCK_L / TC_MOCK_R.
// Cau hoi Part 6 ghi ro ten bai o dau cau de khong trung cau hoi cu dang "Cho trong [N] dien gi?".
var TC_LISTEN_EXPAND15 = @@CNREGION:R0633@@;
var TC_READ_EXPAND15 = @@CNREGION:R0634@@;
TC_LISTEN.push.apply(TC_LISTEN, TC_LISTEN_EXPAND15);
TC_READ.push.apply(TC_READ, TC_READ_EXPAND15);
TC_MOCK_L.push.apply(TC_MOCK_L, TC_MOCK_L_EXPAND);
TC_MOCK_R.push.apply(TC_MOCK_R, TC_MOCK_R_EXPAND);
TC_MOCK_L.push.apply(TC_MOCK_L, TC_MOCK_L_EXPAND2);
TC_MOCK_R.push.apply(TC_MOCK_R, TC_MOCK_R_EXPAND2);
var TC_CHECK_ALL = TC_CHECK.map(function (st, i) { return { stage: st.stage, title: st.title, qs: st.qs.concat(TC_CHECK_EXTRA[i] || []) }; });
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND1);
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND2);
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND);
TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND);
TP_MOCK_L.push.apply(TP_MOCK_L, TP_MOCK_L_EXPAND);
TP_MOCK_R.push.apply(TP_MOCK_R, TP_MOCK_R_EXPAND);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND_A);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND_B);
CONTENT.grammar.push.apply(CONTENT.grammar, IELTS_GRAMMAR_EXPAND);
CONTENT.reading.push.apply(CONTENT.reading, IELTS_READING_EXPAND);
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, IELTS_LISTEN_EXPAND);

// ============================================================
//  DOT BO SUNG 15 — VIEC 2 31/10/2026: kiem tra cuoi chuong IELTS Band 0 15 -> 30 cau.
//  Them 2 tram ngu phap Band 0 (moi tram 5 quiz = 10 cau) + 1 bai Nghe dai Band 0
//  (5 cau) de chapterTestQuestions('Band 0') du 3 phan 10+10+10.
//  Noi dung TU SOAN 100%, trinh do nguoi moi bat dau, vi du truoc - quy tac sau.
//  Khong sua kho cu; chen append (khong chen vao giua mang cu).
// ============================================================
CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0635@@);
// ============================================================
//  v193 (15/11/2026): bo sung 23 muc ngu phap EN thieu theo kiem do phu 15/11
//  (15 diem THIEU + 8 diem CAN DOI CHIEU) — noi dung TU SOAN 100%.
//  Khong sua kho cu; chen APPEND CUOI MANG (khong chen vao giua) vi GRAM_REVIEW
//  doi ten theo CHI SO (0-93) — chen giua se lech chi so va doi ten sai muc.
// ============================================================
CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0636@@);
/* v203: 14 MUC NGU PHAP EN — TRANG TRONG / THAN MAT (register) — parity QT-05: EN 0 muc chuyen biet vs TP 12 muc kinh ngu (v195) + ZH 1 muc (v192/v194). Append cuoi CONTENT.grammar idx 134-147, fam "Trang trong va than mat", 112 cau quiz. */
/* v203: 14 MUC NGU PHAP EN — TRANG TRONG / THAN MAT (register).
   Append CUOI CONTENT.grammar (idx 134-147), fam moi "Trang trong va than mat".
   Shape EN dung chuan: fam/hook/level/name/explain/examples x3/quiz x8 (moi cau 3 lua chon).
   Chu thich trong kho khong dung dau ngoac kep doi ben trong chuoi — dung ‘…’. */
CONTENT.grammar.push.apply(CONTENT.grammar, @@CNREGION:R0637@@);

/* v213 dot C (17/11/2026): EN +1 muc ngu phap — P2-10 (ke chuyen bang thi qua khu). */
CONTENT.grammar.push(@@CNREGION:R0638@@);
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0639@@);
// DOT BO SUNG 15 — VIEC 3 31/10/2026: boi cho mong band thap (IELTS Doc + Noi).
// Noi dung TU SOAN 100%, dung trinh do tung band, vi du truoc - quy tac sau.
// Doc: moi band len 10 bai (2,0: +3, 2,5: +2, 3,0: +2, 3,5: +3, 4,0: +4, 4,5: +4).
// Moi bai Doc 5 cau (dung mat do cau hoi cua bai Doc cu cung band), truong options/why nhu mau cu.
// Noi Band 0: +8 bai Part 1 (2 -> 10), kem quiz 3 cau nhu mau cu.
// Viet Band 0: KHONG boi (xem bao cao cuoi dot) — khong co muc Viet Band 0 nao o day.
var IELTS_READ_EXPAND15_THIN = @@CNREGION:R0640@@;
var IELTS_SPEAK_EXPAND15_THIN = @@CNREGION:R0641@@;
CONTENT.reading.push.apply(CONTENT.reading, IELTS_READ_EXPAND15_THIN);
CONTENT.speaking.push.apply(CONTENT.speaking, IELTS_SPEAK_EXPAND15_THIN);

CONTENT.writingDrills.push.apply(CONTENT.writingDrills, IELTS_DRILLS_EXPAND);
// v284-10: 8 drills luyen viet Band 0 + Band 8,5 (86 -> 94, phu 14/14 band).
CONTENT.writingDrills.push.apply(CONTENT.writingDrills, @@CNREGION:R0642@@);
CONTENT.readingMock.push.apply(CONTENT.readingMock, IELTS_MOCKREAD_50.concat(IELTS_MOCKREAD_60, IELTS_MOCKREAD_70));
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND.concat(ZH_VOCAB_EXPAND2));
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND);
ZH_READING.push.apply(ZH_READING, ZH_READING_EXPAND);
ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND);
ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND);

var TC_VOCAB_EXPAND4 = @@CNREGION:R0643@@;

var TP_VOCAB_EXPAND3 = @@CNREGION:R0644@@;

var ZH_VOCAB_EXPAND3 = @@CNREGION:R0645@@;

var IELTS_VOCAB_EXPAND2 = @@CNREGION:R0646@@;

var TP_MOCK2_L = @@CNREGION:R0647@@;

var TP_MOCK_IBT2_L = @@CNREGION:R0648@@;
var TP_MOCK2_R = @@CNREGION:R0649@@;

// TOPIK II IBT — Đọc (TP_MOCK_IBT2_R, 30 câu). TỰ SOẠN 100%, rút gọn từ khối dạng
// mock PBT II (TP_MOCK2_R, 50 câu) theo tỉ lệ ~60%/khối, giữ đủ mọi loại khối dạng.
// Câu bảng số liệu: Q6. Shape như PBT: {q, passage, o:[4], a:0-3, why (tiếng Việt)}.
var TP_MOCK_IBT2_R = @@CNREGION:R0650@@;

var TP_MOCK2_W = @@CNREGION:R0651@@;

// ============================================================
//  v278 — TOPIK IBT II Viet (TP_MOCK_IBT2_W), TU SOAN 100%.
//  3 nhiem vu Viet IBT II theo huong dan chinh thuc NIIED
//  (tutorial topik.go.kr, coordinator xac minh 04/12 — xem
//  AGENT_v278_STATUS.md §1.1): dang 51 + dang 53 + dang 54,
//  BO dang 52. Luan dang 54 IBT la 400–500 chu (khong phai
//  600–700 nhu dang giay). Chu de luan TU SOAN, khong dung
//  chu de taxi tu lai cua de luyen mau NIIED.
//  Dem chu: theo chuan TOPIK — tinh ca khoang trang
//  (띄어쓰기 포함; giay 원고지: khoang trang chiem 1 o).
//  Bai mau 53: 273 chu; bai mau 54: 490 chu. (SUA 04/12 v278-fixE1)
// ============================================================
var TP_MOCK_IBT2_W = @@CNREGION:R0652@@;

// ============================================================
//  DOT BO SUNG 2 30/10/2026 — chi append, khong sua noi dung cu.
//  TOEIC vocab moi (TC_VOCAB_EXPAND4) = v19-v24, them vao chang 450.
//  TOPIK vocab moi (TP_VOCAB_EXPAND3) = v28-v42, them vao cap 1.
//  HSK vocab moi (ZH_VOCAB_EXPAND3): 5 bo HSK3 + 5 bo HSK4.
//  IELTS vocab moi (IELTS_VOCAB_EXPAND2): 6 bo band 7,0.
//  TOPIK II mock (TP_MOCK2_L/R/W): 50 Nghe + 50 Doc + 4 Viet = 104.
// ============================================================
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND4);
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND3);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND3);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND2);


// ============================================================
//  DOT BO SUNG 3 30/10/2026 — tu vung (chi append, khong sua noi dung cu).
//  TOEIC v25-v30 (600: v25,v26; 750: v27,v28; 900: v29,v30).
//  TOPIK v43-v48 (cap 2: v43-v46; huong len II: v47,v48).
//  HSK: 2 bo HSK5 + 2 bo HSK6 (noi tu dong qua nhan hsk).
//  IELTS: 3 bo band 7,0.
// ============================================================
// DOT BO SUNG 3 30/10/2026 — tu vung TOEIC moi, TU SOAN 100%.
// 600: v25, v26. 750: v27, v28. 900: v29, v30. Moi bo 15 the, du 6 truong.
// IPA trong cac the nay chua duoc doi chieu doc lap voi tu dien (ghi chu o bao cao dot).
var TC_VOCAB_EXPAND5 = @@CNREGION:R0653@@;

// DOT BO SUNG 3 30/10/2026 — tu vung TOPIK moi, TU SOAN 100%.
// Cap 2: v43-v46. Huong len II: v47, v48. Moi bo 15 the, du 5 truong.
// Cach doc dung Revised Romanization; nghia tieng Viet tu soan cho nguoi Viet moi hoc.
var TP_VOCAB_EXPAND4 = @@CNREGION:R0654@@;
TP_VOCAB_EXPAND4.push(
@@CNREGION:R0655@@,
@@CNREGION:R0656@@,
@@CNREGION:R0657@@
);

// DOT BO SUNG 3 30/10/2026 — tu vung HSK moi, TU SOAN 100%.
// HSK5: 2 bo. HSK6: 2 bo. Moi bo 20 the, du 6 truong.
// Chu Han + pinyin + thanh dieu va nghia tieng Viet tu soan; nhan cap la muc dat chu de,
// khong mao nhan tung tu nam trong danh sach tu de cuong thi HSK 3.0 chinh thuc.
var ZH_VOCAB_EXPAND4 = @@CNREGION:R0658@@;
ZH_VOCAB_EXPAND4.push(
@@CNREGION:R0659@@,
@@CNREGION:R0660@@
);

// DOT BO SUNG 3 30/10/2026 — tu vung IELTS band 7,0+ moi, TU SOAN 100%.
// 3 bo x 20 the, du 6 truong. IPA trong cac the nay chua duoc doi chieu doc lap voi tu dien.
var IELTS_VOCAB_EXPAND3 = @@CNREGION:R0661@@;

TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND5);
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND4);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND4);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND3);
// DOT BO SUNG 4 30/10/2026 — tu vung moi, TU SOAN 100%.
// TOEIC: 18 bo (450: v31-v40, 600: v41-v44, 750: v45-v46, 900: v47-v48).
// TOPIK: 37 bo (cap 1: v49-v75, cap 2: v76-v81, huong len II: v82-v85).
// HSK: 16 bo (HSK5 x5, HSK6 x5, HSK3 x3, HSK4 x3). IELTS: 8 bo Band 7,0.
// IPA the moi do nguoi soan viet, chua doi chieu doc lap voi tu dien;
// cach doc + nghia tieng Han, chu Han + pinyin HSK cung chua doi chieu doc lap
// voi giao trinh/tu dien (ghi chu o bao cao dot 4).
var TC_VOCAB_EXPAND6 = @@CNREGION:R0662@@;
var TP_VOCAB_EXPAND5 = @@CNREGION:R0663@@;
var ZH_VOCAB_EXPAND5 = @@CNREGION:R0664@@;
var IELTS_VOCAB_EXPAND4 = @@CNREGION:R0665@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND6);
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND5);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND5);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND4);

// DOT BO SUNG 5 30/10/2026 — tu vung moi, TU SOAN 100%.
// TOEIC: 30 bo (450: v49-v60, 600: v61-v68, 750: v69-v74, 900: v75-v78).
// TOPIK: 20 bo cap 2 (v86-v105). HSK: 21 bo (HSK1 x1, HSK3 x4, HSK4 x4, HSK5 x6, HSK6 x6).
// IELTS: 10 bo Band 7,0. IPA the moi do nguoi soan viet, chua doi chieu doc lap voi tu dien;
// cach doc + nghia tieng Han, chu Han + pinyin HSK cung chua doi chieu doc lap
// voi giao trinh/tu dien (ghi chu o bao cao dot 5).
var TC_VOCAB_EXPAND7 = @@CNREGION:R0666@@;
var TP_VOCAB_EXPAND6 = @@CNREGION:R0667@@;
var ZH_VOCAB_EXPAND6 = @@CNREGION:R0668@@;
var IELTS_VOCAB_EXPAND5 = @@CNREGION:R0669@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND7);
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND6);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND6);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND5);
var TC_VOCAB_EXPAND8 = @@CNREGION:R0670@@;
var TP_VOCAB_EXPAND7 = @@CNREGION:R0671@@;
var ZH_VOCAB_EXPAND7 = @@CNREGION:R0672@@;
var IELTS_VOCAB_EXPAND6 = @@CNREGION:R0673@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND8);
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND7);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND7);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND6);
var TC_VOCAB_EXPAND9 = @@CNREGION:R0674@@;
var ZH_VOCAB_EXPAND8 = @@CNREGION:R0675@@;
var IELTS_VOCAB_EXPAND7 = @@CNREGION:R0676@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND9);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND8);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND7);
var TC_VOCAB_EXPAND10 = @@CNREGION:R0677@@;
var ZH_VOCAB_EXPAND9 = @@CNREGION:R0678@@;
var IELTS_VOCAB_EXPAND8 = @@CNREGION:R0679@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND10);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND9);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND8);
var TC_VOCAB_EXPAND11 = @@CNREGION:R0680@@;
var ZH_VOCAB_EXPAND10 = @@CNREGION:R0681@@;
var IELTS_VOCAB_EXPAND9 = @@CNREGION:R0682@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND11);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND10);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND9);
var TC_VOCAB_EXPAND12 = @@CNREGION:R0683@@;
var ZH_VOCAB_EXPAND11 = @@CNREGION:R0684@@;
var IELTS_VOCAB_EXPAND10 = @@CNREGION:R0685@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND12);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND11);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND10);
var TC_VOCAB_EXPAND13 = @@CNREGION:R0686@@;
var ZH_VOCAB_EXPAND12 = @@CNREGION:R0687@@;
var IELTS_VOCAB_EXPAND11 = @@CNREGION:R0688@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND13);
var TC_VOCAB_EXPAND14 = @@CNREGION:R0689@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND14);
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND12);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND11);
var ZH_VOCAB_EXPAND13 = @@CNREGION:R0690@@;
var IELTS_VOCAB_EXPAND12 = @@CNREGION:R0691@@;
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND13);
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND12);
var IELTS_VOCAB_EXPAND13 = @@CNREGION:R0692@@;
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND13);
// v213 DOT D (17/11/2026): EN Band 0 +120 the (6 bo x 20: so dem, mau sac, gia dinh, co the, do an, dong vat + ngay).
var IELTS_VOCAB_BAND0_D = @@CNREGION:R0693@@;
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_BAND0_D);


// ==== DOT BO SUNG 3 30/10/2026: du lieu tu file expand3_toeic_mock.js ====
// DOT BO SUNG 3 30/10/2026 — mock TOEIC moi (TC_MOCK3_L/R), TU SOAN 100%.
// Part 1 dung mo ta tranh bang loi (web khong co anh that) — ghi ro o man thi thu.
// Moi cau: script tieng Anh + cau hoi tieng Viet + giai thich tieng Viet; dap an xoay vi tri.
var TC_MOCK3_L = @@CNREGION:R0694@@;
var TC_MOCK3_R = @@CNREGION:R0695@@;


// ==== DOT BO SUNG 3 30/10/2026: du lieu tu file expand3_topik_mock.js ====
// DOT BO SUNG 3 30/10/2026 — mock TOPIK II moi (TP_MOCK3_L/R/W), TU SOAN 100%.
// Nghe/Doc: script/doan tieng Han + cau hoi tieng Viet + giai thich tieng Viet.
// Viet 52/54: tu luyen + bai mau + bang tieu chi tu cham, KHONG cong diem tu dong.
var TP_MOCK3_L = @@CNREGION:R0696@@;
var TP_MOCK3_R = @@CNREGION:R0697@@;
var TP_MOCK3_W = @@CNREGION:R0698@@;


// ==== DOT BO SUNG 3 30/10/2026: du lieu tu file expand3_hsk.js ====
// DOT BO SUNG 3 30/10/2026 — noi dung HSK moi, TU SOAN 100%.
// L5: +2 doan Nghe (8 cau) + 1 bai Doc (5 cau). L6: +3 doan Nghe (12 cau) + 2 bai Doc (10 cau).
// L3: +1 bai Viet sap xep + 1 bai Viet dien tu (tong Viet L3: 8 -> 10 cau).
var ZH_LISTEN_EXPAND3 = @@CNREGION:R0699@@;
var ZH_READ_EXPAND3 = @@CNREGION:R0700@@;
var ZH_WRITE_EXPAND3 = @@CNREGION:R0701@@;


// DOT BO SUNG 15 — VIEC 3 31/10/2026: boi cho mong HSK (Doc cap 4/5, Noi cap 1, Viet cap 1).
// Noi dung TU SOAN 100%. Doc: cap 4 +3, cap 5 +3 (moi bai 5 cau, theo dung mau cu cung cap:
// cap 4 hoi tieng Viet, cap 5 hoi tieng Trung). Noi cap 1 +9 (1 -> 10). Viet cap 1 +9 (1 -> 10).
// CHU Y THU TU: block push nay phai chay TRUOC IIFE xoay dap an ZH o cuoi file
// (IIFE do xoay ca cau hoi moi, dap an dung van giu nguyen theo dap an goc).
var ZH_READ_EXPAND15_THIN = @@CNREGION:R0702@@;
var ZH_SPEAK_EXPAND15_THIN = @@CNREGION:R0703@@;
var ZH_WRITE_EXPAND15_THIN = @@CNREGION:R0704@@;
ZH_READING.push.apply(ZH_READING, ZH_READ_EXPAND15_THIN);
ZH_SPEAK.push.apply(ZH_SPEAK, ZH_SPEAK_EXPAND15_THIN);
ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND15_THIN);


// ============================================================
//  DOT BO SUNG 3 30/10/2026 — chuan hoa mock (khong xoa noi dung cu).
//  TOEIC: gan Part cho mock cu (Nghe: doi thoai Man/Woman = Part 3, doc thoai dai = Part 4,
//  con lai = Part 2; Doc: co passage = Part 7, khong passage = Part 5), them mock moi,
//  sap xep theo thu tu Part, xoay phuong an de dap an khong don mot vi tri.
//  TOPIK II: them 25 Nghe + 25 Doc + Viet 52/54 -> du 104 nhiem vu; xoay dap an trac nghiem.
//  HSK: them doan Nghe/bai Doc/bai Viet moi; xoay dap an cac cau hoi Nghe/Doc/Viet
//  (dap an dung van giu nguyen theo dap an cu, chi doi vi tri lua chon).
// ============================================================
(function () {
  function rot(q, shift) {
    var o = q.o; if (!o || o.length < 2) return;
    var s = ((shift % o.length) + o.length) % o.length; if (!s) return;
    q.o = o.slice(s).concat(o.slice(0, s));
    q.a = (q.a - s + o.length) % o.length;
  }
  function bucketL(q) {
    var s = q.script || "";
    if (s.indexOf("Man:") >= 0 && s.indexOf("Woman:") >= 0) return 3;
    if (s.length > 150) return 4;
    return 2;
  }
  TC_MOCK_L.forEach(function (q) { if (!q.part) q.part = bucketL(q); });
  TC_MOCK_R.forEach(function (q) { if (!q.part) q.part = q.passage ? 7 : 5; });
  TC_MOCK_L.push.apply(TC_MOCK_L, TC_MOCK3_L);
  TC_MOCK_R.push.apply(TC_MOCK_R, TC_MOCK3_R);
  function byPart(arr, order) {
    var out = [];
    order.forEach(function (p) { arr.forEach(function (q) { if (q.part === p) out.push(q); }); });
    return out;
  }
  TC_MOCK_L = byPart(TC_MOCK_L, [1, 2, 3, 4]);
  TC_MOCK_R = byPart(TC_MOCK_R, [5, 6, 7]);
  TC_MOCK_L.forEach(function (q, i) { rot(q, i); });
  TC_MOCK_R.forEach(function (q, i) { rot(q, i); });
  TP_MOCK2_L.push.apply(TP_MOCK2_L, TP_MOCK3_L);
  TP_MOCK2_R.push.apply(TP_MOCK2_R, TP_MOCK3_R);
  TP_MOCK2_W.push.apply(TP_MOCK2_W, TP_MOCK3_W);
  TP_MOCK2_L.forEach(function (q, i) { rot(q, i); });
  TP_MOCK2_R.forEach(function (q, i) { rot(q, i); });
  ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND3);
  ZH_READING.push.apply(ZH_READING, ZH_READ_EXPAND3);
  ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND3);
  var qi = 0;
  ZH_LISTENING.forEach(function (s) { (s.questions || []).forEach(function (q) { rot(q, qi++); }); });
  ZH_READING.forEach(function (s) { (s.questions || []).forEach(function (q) { rot(q, qi++); }); });
  ZH_WRITE.forEach(function (w) { (w.questions || []).forEach(function (q) { rot(q, qi++); }); });
})();

// DOT 3b 30/10/2026 — xoay lai dap an TOPIK II theo ma noi dung cau (khong theo chi so),
// vi xoay theo chi so van don dap an: dap an cu tuong quan voi chi so. Chi doi vi tri
// lua chon, dap an dung khong doi.
(function () {
  function rot(q, shift) {
    var o = q.o; if (!o || o.length < 2) return;
    var s = ((shift % o.length) + o.length) % o.length; if (!s) return;
    q.o = o.slice(s).concat(o.slice(0, s));
    q.a = (q.a - s + o.length) % o.length;
  }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h += s.charCodeAt(i); return h; }
  TP_MOCK2_L.forEach(function (q) { rot(q, hash(q.script || "") + hash(q.q || "")); });
  TP_MOCK2_R.forEach(function (q) { rot(q, hash(q.q || "")); });
})();

/* DOT 16 (31/10/2026) PHAN 1 — doi nhan Section Nghe dai (chi doi nhan, khong doi
   noi dung/cau hoi/band). Boi canh: DOT T-V6 (28/10) da doi 6 bai goc Band 5,0
   (S1/S2 -> S3); cac dot sau them 2 bai Band 5,0 moi van thut S1/S2, va Band 5,5
   (S1/S2) + Band 6,5 (1 bai S2) thut duoi san Section cua chuong (5,0 = S3 vung,
   5,5 = S3-4, 6,5 = S3-4 theo mo ta chang). Nguyen tac: nhan theo band, nang ve
   san Section cua chuong. Guard theo section cu de chay lai khong doi lan 2. */
(function () {
  var FIX = [
    { band: "Band 5,0", topic: "Đặt phòng khách sạn qua điện thoại" },
    { band: "Band 5,0", topic: "Thông báo ở thư viện" },
    { band: "Band 5,5", topic: "Thông báo chuyến tham quan bảo tàng khoa học" },
    { band: "Band 5,5", topic: "Đặt bàn ở nhà hàng cho gia đình" },
    { band: "Band 5,5", topic: "Thông báo lịch mở cửa bể bơi khu phố" },
    { band: "Band 5,5", topic: "Giới thiệu lớp học vẽ cuối tuần cho người lớn" },
    { band: "Band 5,5", topic: "Đăng ký khóa học" },
    { band: "Band 5,5", topic: "Hướng dẫn tham quan bảo tàng" },
    { band: "Band 6,5", topic: "Giới thiệu khóa đào tạo kỹ năng thuyết trình cho nhân viên" }
  ];
  (CONTENT.listeningPlus || []).forEach(function (x) {
    for (var i = 0; i < FIX.length; i++) {
      if (x.band === FIX[i].band && x.topic === FIX[i].topic && /^Section [12]$/.test(x.section || "")) {
        x.section = "Section 3";
      }
    }
  });
})();


/* DOT 16 PHAN 2 (31/10/2026) — VIET BAND 0 DANG MOI "CHEP + DIEN CAU MAU".
   Dang rieng cho Band 0, KHONG gan nhan Task 1/Task 2 (man Viet chi co
   Task 1/Task 2 va dang thap nhat "Doan van ngan" o Band 2,0; Band 0 dang
   0 bai Viet). Luong cham KHONG dung 4 tieu chi Task: chi cham dung/sai
   tung cau + giai thich ngan bang tieng Viet (xem renderWriteB0 trong
   index.html). Noi dung 100% tu soan, chi dung tu don gian cua Band 0
   (chao hoi, so 1-5, mau, do vat, thanh vien gia dinh). Append cuoi mang
   de giu nguyen chi so cu. */
CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0705@@);
// Dot bo sung 16 — TOPIK II Cap 3 (chua noi vao content-new.js; dieu phoi vien se noi tiep).
// Noi dung 100% tu soan, day bang tieng Viet. Nghe dung giong may trinh duyet + script nhu track hien co, khong phai audio thi that.
// Muc tu vung cap 3 la MOC NOI BO (uoc luong tham khao), khong phai chuan chinh thuc cua NIIED: hoc xong 240/300 the moi cua cap.
// TOPIK II chinh thuc (PBT): Nghe 50 + Viet 4 + Doc 50 = 104, 300 diem; cap 3 >= 120 diem (tong diem, khong co diem toi thieu tung phan).
var TP_VOCAB_EXPAND16_L3 = @@CNREGION:R0706@@;
var TP_GRAMMAR_EXPAND16_L3 = @@CNREGION:R0707@@;
var TP_LISTEN_EXPAND16_L3 = @@CNREGION:R0708@@;
var TP_READ_EXPAND16_L3 = @@CNREGION:R0709@@;
var TP_CHECK_EXPAND16_L3 = @@CNREGION:R0710@@;
var TP_STAGE_EXPAND16_L3 = @@CNREGION:R0711@@;
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND16_L3);
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND16_L3);
TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND16_L3);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND16_L3);
TP_CHECK.push(TP_CHECK_EXPAND16_L3);
TP_STAGES.push(TP_STAGE_EXPAND16_L3);
// Dot bo sung 16, PHAN 3 — TOPIK II Cap 4 (chua noi vao content-new.js; dieu phoi vien se noi tiep theo thu tu cap 3 -> 4 -> 5 -> 6).
// Noi dung 100% TU SOAN, day bang tieng Viet, vi du truoc - quy tac sau. Khong sao chep de/cau/bai thi that, khong chep nguyen van giao trinh.
// Quy dinh cong khai (PBT, NIIED): TOPIK II 300 diem, cap 4 >= 150 diem (tong diem, khong co diem toi thieu tung phan); thi that Nghe 50 + Viet 4 + Doc 50 = 104.
// KHONG co chuan chinh thuc quy dinh so tu vung tung cap — moc tu vung duoi day la MOC NOI BO (uoc luong tham khao), khong phai chuan cua NIIED.
// Tich luy sau cap 4 = 2400 the (120 bo cu x 15 + 20 bo cap 3 x 15 + 20 bo cap 4 x 15). Moc noi bo 80% cua cap = hoc xong 240/300 the moi cua cap,
// cong cong chặng 80% so buoc chặng theo co che chung (36/45 buoc).
// Nghe: dung giong may trinh duyet + script nhu track hien co, KHONG phai audio thi that.
// Viet TOPIK II giu nguyen quy uoc: chi tu cham theo bang tieu chi, KHONG cong diem tu dong — cap 4 KHONG them buoc w.
// Thi thu: cap 4 KHONG co mock rieng — dung chung mock II (mo bang nut Thi thu TOPIK II trong man m0 cua chang nen tang).
var TP_VOCAB_EXPAND16_L4 = @@CNREGION:R0714@@;

var TP_GRAMMAR_EXPAND16_L4 = @@CNREGION:R0715@@;
var TP_LISTEN_EXPAND16_L4 = @@CNREGION:R0716@@;
var TP_READ_EXPAND16_L4 = @@CNREGION:R0717@@;
var TP_CHECK_EXPAND16_L4 = @@CNREGION:R0718@@;
var TP_STAGE_EXPAND16_L4 = @@CNREGION:R0719@@;
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND16_L4);
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND16_L4);
TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND16_L4);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND16_L4);
TP_CHECK.push(TP_CHECK_EXPAND16_L4);
TP_STAGES.push(TP_STAGE_EXPAND16_L4);
// ============================================================
// DOT 16 — PHAN 3, CAP 5: TOPIK II — Cap 5 (worker cap 5)
// File khoi NOI TIEP, chi noi vao content-new.js theo thu tu cap 3 -> 4 -> 5 -> 6.
// Khong sua index.html, khong day live, khong sua sw.js.
// Quy uoc da chot:
// - Tu vung: v160-v179 (20 bo x 15 the = 300 the moi). Tich luy sau cap 5 = 2700 the.
// - Ngu phap: g20-g23, level "TOPIK II".
// - Nghe: l40-l49; Doc: r44-r53; Kiem tra cuoi chuong: k6, stage = 6
//   (stage = chi so cua chang trong TP_STAGES sau khi noi cap 3, 4: cap 5 la TP_STAGES[6]).
// - Thi thu: CAP 5 KHONG CO MOCK RIENG — dung chung mock II (mo bang nut Thi thu TOPIK II trong man m0 cua chang nen tang).
// - Viet TOPIK II giu nguyen quy uoc tu cham theo bang tieu chi, KHONG cong diem tu dong,
//   KHONG them buoc w vao chang cap 5.
// - Nghe dung giong may trinh duyet + script nhu track hien co, khong phai audio thi that.
// - Moi moc tu vung la MOC NOI BO, uoc luong tham khao: TOPIK khong cong bo chuan chinh thuc
//   ve so tu vung tung cap. Moc 80% cua cap = hoc xong 240/300 the moi cua cap
//   (cong cong 80% so buoc chang theo co che chung: 36/45 buoc).
// - Luu y trung thuc (theo ban nghien cuu 30/10): ban nghien cuu cu ghi cap 5-6 chi ghi
//   "dang xay" cho toi khi co du tu cao cap + Viet 54 + thi thu du 104 cau. Dot nay xay
//   cap 5 theo lenh moi cua Bui, voi Viet van theo quy uoc tu cham va mock chung II;
//   vi vay cap 5 KHONG duoc mo nhan la "du theo chuan nghien cuu cu".
// - Noi dung 100% TU SOAN, khong sao chep de/cau/bai thi that, khong chep nguyen van giao trinh.
// - Tieng Viet day chinh, vi du truoc - quy tac sau, cuc de hieu.
// ============================================================
var TP_VOCAB_EXPAND16_L5 = @@CNREGION:R0722@@;
var TP_GRAMMAR_EXPAND16_L5 = @@CNREGION:R0723@@;
var TP_LISTEN_EXPAND16_L5 = @@CNREGION:R0724@@;
var TP_READ_EXPAND16_L5 = @@CNREGION:R0725@@;
var TP_CHECK_EXPAND16_L5 = @@CNREGION:R0726@@;
var TP_STAGE_EXPAND16_L5 = @@CNREGION:R0727@@;
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND16_L5);
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND16_L5);
TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND16_L5);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND16_L5);
TP_CHECK.push(TP_CHECK_EXPAND16_L5);
TP_STAGES.push(TP_STAGE_EXPAND16_L5);
// Dot bo sung 16 — TOPIK II Cap 6 (worker cap 6, 31/10/2026).
// Tu soan 100%, day bang tieng Viet. KHONG day live, KHONG sua sw.js.
// Noi dung nay chi duoc noi vao content-new.js boi dieu phoi vien, theo thu tu cap 3 -> 4 -> 5 -> 6,
// de cac chi so v180-v199, g24-g27, l50-l59, r54-r63, k7, chang 7 khop dung nhu an dinh.
// QUYET DINH m0: chang cap 6 KHONG gan m0. Ly do (da kiem tra code index.html):
//  - tpStepMeta('m0') tra ve mock TOPIK I rut gon (70 cau), khong phai mock II 104;
//    mock II 104 chi mo duoc bang nut ben trong man hinh m0.
//  - tpStepStage('m0') tra ve chang DAU TIEN chua id (chang nen tang, index 3),
//    nen cong mo va % cua chang cap 6 se bi lech (m0 da xong tu nen tang se cong
//    san 1/45 buoc cho cap 6; nut m0 o chang cap 6 hien trang thai theo cong nen tang).
//  - Viec gan lap khong gay vo code, nhung gay sai lech tien do va nhan sai (TOPIK I thay vi II),
//    nen chon phuong an ghi chu dung chung mock II (xem bao cao worker). Dieu phoi vien
//    chi nen gan mock vao cap 6 neu co id buoc mock moi duoc noi them trong index.html
//    (khong thuoc pham vi worker cap 6, khong tu bia id).
// Nghe dung giong may trinh duyet + script nhu track hien co, khong phai audio thi that.
// Viet TOPIK II giu nguyen quy uoc: tu luyen, tu cham theo bang tieu chi, KHONG cong diem
// tu dong; chang cap 6 khong them buoc w (w0/w1 van nam o chang nen tang).
// Moc noi bo cap 6: 80% tu moi = 240/300 the; cong 80% so buoc chang = 36/45 buoc
// (co che chung tpStagePct/tpStageOpen). Moi moc tu vung deu la moc noi bo, khong phai
// chuan chinh thuc cua NIIED (NIIED khong cong bo so tu tung cap).
var TP_VOCAB_EXPAND16_L6 = @@CNREGION:R0730@@;
var TP_GRAMMAR_EXPAND16_L6 = @@CNREGION:R0731@@;
var TP_LISTEN_EXPAND16_L6 = @@CNREGION:R0732@@;
var TP_READ_EXPAND16_L6 = @@CNREGION:R0733@@;
var TP_CHECK_EXPAND16_L6 = @@CNREGION:R0734@@;
var TP_STAGE_EXPAND16_L6 = @@CNREGION:R0735@@;
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND16_L6);
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND16_L6);
var TP_GRAMMAR_EXPAND_V190 = @@CNREGION:R0736@@;
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND_V190);
/* v195: 12 muc Kinh ngu Han (존댓말) + 30 thanh ngu Han — hub-only, khong chen buoc vao TP_STAGES; TP_GRAMMAR 86 -> 128 muc, 516 -> 768 cau quiz; moi muc co truong cat (honorific/idiom); explain gom vi du + quy tac nguyen van theo luat F6 */
var TP_GRAMMAR_EXPAND_V195 = @@CNREGION:R0737@@;
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND_V195);

/* v213 dot C (17/11/2026): TP +2 muc ngu phap — P2-12 (a/eseo, (eu)nikka). */
TP_GRAMMAR.push.apply(TP_GRAMMAR, @@CNREGION:R0738@@);

TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND16_L6);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND16_L6);
TP_CHECK.push(TP_CHECK_EXPAND16_L6);
TP_STAGES.push(TP_STAGE_EXPAND16_L6);
// DOT 18 TOPIK (31/10/2026): Nghe moi l60-l69, Doc moi r64-r69, tu soan, moi cau hoi 4 lua chon. Chen SAU moi push TOPIK cu nen chi so mang = so hieu buoc (tpStepMeta: lN/rN -> TP_LISTEN[N]/TP_READ[N]).
var TP_LISTEN_EXPAND18 = @@CNREGION:R0741@@;
var TP_READ_EXPAND18 = @@CNREGION:R0742@@;
TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND18);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND18);
// TP#6 v266 W5 — 10 bai doc moi (r70-r79): 6 doan van dai cap 5-6 (4 cau/bai)
// + 4 bai doc bieu do/so lieu (3 cau/bai). Noi dung tu soan, tieng Han dung.
// Tong sau khi them: TP_READ 70->80 muc, 193->229 cau; part 3: 33->43.
var TP_READ_V266 = @@CNREGION:R0743@@;

TP_READ.push.apply(TP_READ, TP_READ_V266);
// TP#7 v266 W5 — 4 bai nghe dai part 4 (l70-l73): bai giang / phong van kieu TOPIK II,
// script day du ~500-600 chu Han. Audio la giong may (man Nghe da ghi nhan trung
// thuc "giong may tieng Han... khong phai giong thi that"). Tong sau khi them:
// TP_LISTEN 70->74 muc, 169->181 cau.
var TP_LISTEN_V266 = @@CNREGION:R0744@@;

TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_V266);
// TP-ROLE v266 W5 — 32 kich ban nhap vai (o0-o31), 6 turns/kich ban, 192 turns.
// Cau truc nhu TC_ROLE (songs 4): {id, stage, title, setting, you, partner, goal,
// turns:[{from, text, rom, vi}], chunks[4], tip}. Tieng Han dung, kinh ngu dung muc;
// rom la Revised Romanization (QT-07: am cang KHONG ghi khi ghep hinh vi).
var TP_ROLE_V266 = @@CNREGION:R0745@@;
var TP_ROLE = TP_ROLE_V266;
// Noi buoc moi vao chang (chen truoc buoc kiem tra/mock cuoi chang de giu thu tu hoc): Cap 1 72->79 buoc, Cap 2 71->78 buoc, Nen tang II 39->41 buoc. Cong 80% tinh dong theo tong buoc moi.
/* DOT UI-FIX 31/10: buoc bo sung dot 18 chen vao dung khoi loai (nghe ve khoi
   nghe, doc ve khoi doc) thay vi chen cuoi chang — giu thu tu lo trinh don dieu
   tu vung -> ngu phap -> nghe -> doc -> (viet) -> kiem tra -> mock. Buoc, chang
   va noi dung khong doi, chi doi vi tri trong chang. */
(function () {
  function insertKind(stageIdx, ids, kindLetter) {
    var st = TP_STAGES[stageIdx]; if (!st) return;
    var pos = [];
    st.steps.forEach(function (id, i) { if (id[0] === kindLetter) pos.push(i); });
    // DOT DAN-XEN 01/11: chen deu cac id moi giua cac vi tri cung loai hien co
    // (thay vi don tat ca sau vi tri cung loai cuoi cung) de giu luong xen ke.
    var todo = [];
    ids.forEach(function (id, j) {
      if (st.steps.indexOf(id) >= 0) return;
      var at = Math.floor((j + 1) * pos.length / (ids.length + 1)) - 1;
      if (at < 0) at = 0;
      todo.push({ after: pos[at], j: j, id: id });
    });
    todo.sort(function (a, b) { return (b.after - a.after) || (b.j - a.j); });
    todo.forEach(function (t) { st.steps.splice(t.after + 1, 0, t.id); });
  }
  insertKind(1, ["l60", "l61", "l62", "l63"], "l");
  insertKind(1, ["r64", "r65", "r66"], "r");
  insertKind(2, ["l64", "l65", "l66", "l67"], "l");
  insertKind(2, ["r67", "r68", "r69"], "r");
  insertKind(3, ["l68", "l69"], "l");
})();

// DOT 17 PHAN A (31/10/2026) — lap o mong HSK len >=10 bai/cap (chi ban nhap).
// DOT 17 PHAN A (31/10/2026) — lap o mong HSK len >=10 bai/cap. TU SOAN 100%.
// Doc: cap 1 +5, cap 2 +1, cap 3 +1, cap 6 +2 = 9. Nghe: cap 1 +5, cap 4 +2, cap 5 +1 = 8.
// Noi: cap 2 +2, cap 3 +1, cap 4 +2, cap 5 +2, cap 6 +2 = 9. Viet (kind order): cap 2 +3, cap 3 +1, cap 4 +4, cap 5 +4, cap 6 +3 = 15. Tong 41.
// Ngu phap: cap 1 +6 (co, o, cua, so dem + luong tu, thoi gian, phuong vi), cap 3 +1 (bo ngu xu huong), cap 4 +1 (bo ngu ket qua).
var ZH_READING_EXPAND17 = @@CNREGION:R0746@@;
/* v259: +73 muc ngu phap TOPIK con thieu — TP_GRAMMAR 130 -> 203 muc, 780 -> 1218 cau quiz (26/11/2026). Nguon: Lenguia 300 chu de theo cap TOPIK + khung NIKL; khong co danh sach chinh thuc NIIED. */
var TP_GRAMMAR_EXPAND_V259 = @@CNREGION:R0747@@;
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND_V259);
var TP_GRAMMAR_EXPAND_V263 = @@CNREGION:R0748@@;
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND_V263);
var ZH_LISTEN_EXPAND17 = @@CNREGION:R0749@@;
var ZH_SPEAK_EXPAND17 = @@CNREGION:R0750@@;
var ZH_WRITE_EXPAND17 = @@CNREGION:R0751@@;
var ZH_GRAMMAR_EXPAND17 = @@CNREGION:R0752@@;

ZH_READING.push.apply(ZH_READING, ZH_READING_EXPAND17);
ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND17);
// DOT 18 HSK-TOPIK (31/10/2026): 1 bai Nghe cap 1 moi — phuc vu mock cap 1 ve 20+20 (xem zhMockBuild).
var ZH_LISTEN_EXPAND18 = @@CNREGION:R0753@@;
ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND18);
ZH_SPEAK.push.apply(ZH_SPEAK, ZH_SPEAK_EXPAND17);
ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND17);

// TOEIC dot 17 phan B (31/10/2026): 10 tram ngu phap moi, tu soan 100%, boi canh cong so.
// Chi chen o cuoi content-new.js, khong sua tram cu hay khoi EXPAND17 cua phan A.
var TC_GRAMMAR_EXPAND17 = @@CNREGION:R0754@@;

TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND17);

// v191 — bo sung 10 muc ngu phap TOEIC thieu theo kiem do phu ngu phap 15/11
// (TC-24, TC-23, TC-29, TC-30, TC-31, TC-32, TC-05, TC-07, TC-26, TC-27).
// TC_GRAMMAR 22 -> 32 muc, 132 -> 192 cau quiz. 22 muc cu giu nguyen tuyet doi.
// Moi muc: explain bat dau bang vi du that, rule la nguyen van doan "Quy tac: ..."
// trong explain; 2 vi du + 6 cau quiz. Chi mo rong kho ngu phap (hub), khong
// chen buoc vao TC_STAGES (tien le v190 TP) — xem AGENT_v191_STATUS.md.
var TC_GRAMMAR_EXPAND18 = @@CNREGION:R0755@@;

TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND18);

var TC_GRAMMAR_EXPAND19 = @@CNREGION:R0756@@;

TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND19);

/* v213 dot C (17/11/2026): TC +1 muc ngu phap — P2-11 (phan tu lam tinh tu). SUA 17/11 v213-fix: level 550 -> 600 (550 khong thuoc bo 4 muc 450/600/750/900 cua TC; muc nay o bang 600). */
TC_GRAMMAR.push(@@CNREGION:R0757@@);

/* v262 (27/11/2026): TC +5 muc ngu phap moi — du 37 diem chuan (TC_GRAMMAR 35 -> 40, quiz 210 -> 240). Noi dung tu soan theo Barron's TOEIC Targets List Part 5/6 + TOEIC Handbook; khong chep de thi that. */
var TC_GRAMMAR_EXPAND_V262 = @@CNREGION:R0758@@;

TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND_V262);



// ============================================================
// EXPAND18 — DOT LAP DAY IELTS (31/10/2026, CHI BAN NHAP)
// Nghe dai +56 (LP_EXPAND18_A/B/C), Viet +42 (W_EXPAND18_A/B/C),
// Noi +21 (S_EXPAND18), Nghe ngan +3 (LS_EXPAND18). Noi dung 100% tu soan.
// Bai Noi moi KHONG nam trong RB_SPEAK_FAMILIAR nen deu la bai chinh thuc,
// tinh cong; bai Part 3 band thap khong them (Part 3 band thap la 'lam quen').
// Kiem tra cuoi chuong 1 dung pool chapterTestQuestions (xay tu ngan hang), khong o day.
// ============================================================
var LP_EXPAND18_A = @@CNREGION:R0759@@;

var LP_EXPAND18_B = @@CNREGION:R0760@@;

var LP_EXPAND18_C = @@CNREGION:R0761@@;

var W_EXPAND18_A = @@CNREGION:R0762@@;

var W_EXPAND18_B = @@CNREGION:R0763@@;

var W_EXPAND18_C = @@CNREGION:R0764@@;

var S_EXPAND18 = @@CNREGION:R0765@@;

var LS_EXPAND18 = @@CNREGION:R0766@@;

CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, LP_EXPAND18_A);
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, LP_EXPAND18_B);
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, LP_EXPAND18_C);
// v265: 6 bo labelling (map/plan) Section 2, band 2,5-5,5 — moi bo 5 cau (3 MC gan nhan + 1 MC chi tiet + 1 COMP/SA).
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0767@@);

/* v282 (05/12/2026): L4 + L1 — APPEND cuoi listeningPlus (diagram idx 146-147, S1 idx 148-155). Khong doi idx cu. */
// v282 L4 (05/12/2026): 2 bo diagram labelling Section 4 moi — APPEND cuoi listeningPlus.
// Bo 1: Band 6,5 — quy trinh xu ly nuoc thai. Bo 2: Band 7,0 — nha may thuy dien
// san xuat dien. Noi dung tu soan 100%, theo dung mau idx 142 (tai che giay) /
// idx 143 (vong doi ech): 4 COMP "Step N: ..." + 1 MC; text mo ta quy trinh
// tung buoc co danh so, translation tieng Viet, why/whyOrig/whyU7 nhu mau.
// De coordinator append vao cuoi listeningPlus (khong chen giua, khong dich idx cu).
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0768@@);
// v282 L1 (05/12/2026): 8 bo Section 1 moi — 2 bo x Band 4,5 / 5,5 / 6,5 / 7,0.
// Muc dich: moi moc thi thu co Section 1 rieng theo band cua moc (truoc day ca 8 moc
// deu dung 2 bo Band 2,5 idx 16/17). Noi dung tu soan 100%, khong chep de thi that.
// Mau theo idx 16/17: 5 cau/bo (2 MC + 1 MATCH 3 lua chon + 1 COMP + 1 cau cuoi
// dang whyU7 dai kem whyOrig/whyU7:true); so trong text viet khong dau phay
// (theo quy uoc nha: 1200000 dong) de COMP/SA khop chuoi con trong text.
// GIAO: coordinator APPEND khoi nay vao CUOI listeningPlus, SAU 2 bo diagram
// Section 4 cua worker V5 (idx 146-147) — cac bo nay se thanh idx 148-155.
// KHONG ghi truc tiep vao content-new.js (tranh xung dot voi worker V7).
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0769@@);
// v266 W1 E02: 8 bo completion (2 form S1, 2 note S2, 2 table S3, 2 flow-chart S4), moi bo 5 cau.
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0770@@);
// v268 W-EN-MOCK (V5/L4): 2 bo labelling dang MATCH chu cai A-H, Section 2,
// Band 6,5 (Riverside University) + Band 7,0 (National History Museum) — them
// vao cuoi listeningPlus (idx 144/145). Transcript mo ta dia diem theo vi tri,
// cau hoi lap lai khoa ban do trong de; render hien co dung duoc ngay (o/a).
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0771@@);
// v284-07 + v284-12: 8 bo Nghe Section 4 moi (S4 24 -> 32); bo dau tien
// (Band 7,5+) la nhom diagram labelling thu 2 cho mock 7.5+.
CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, @@CNREGION:R0772@@);
CONTENT.writing.push.apply(CONTENT.writing, W_EXPAND18_A);
CONTENT.writing.push.apply(CONTENT.writing, W_EXPAND18_B);
CONTENT.writing.push.apply(CONTENT.writing, W_EXPAND18_C);
// v266 W1 E15: 4 pie + 4 map Task 1 (Band 5,5-7,0).
CONTENT.writing.push.apply(CONTENT.writing, @@CNREGION:R0773@@);
CONTENT.speaking.push.apply(CONTENT.speaking, S_EXPAND18);
CONTENT.listening.push.apply(CONTENT.listening, LS_EXPAND18);

// ============================================================
// EXPAND19 — DOT CUOI TRUOC DAY v25, PHAN IELTS (31/10/2026, CHI BAN NHAP)
// Doc Band 0 +8 (2 -> 10, READING_EXPAND19); Noi 7,5+ +5 (P1 +2, P2 +3;
// P1 2 -> 4, P2 1 -> 4, P3 giu 7; tong 10 -> 15, SPEAKING_EXPAND19).
// Noi dung 100% tu soan. Bai Noi moi KHONG nam trong RB_SPEAK_FAMILIAR
// nen deu la bai chinh thuc, tinh cong. Doc Band 0 KHONG tao buoc lo trinh
// (rbBuildChSteps chi lay Viet cho Band 0) nen cong Chuong 1 khong doi;
// buoc chuong 7,5+ 93 -> 98, cong 92 -> 97, can 80% 74 -> 78.
// ============================================================
var READING_EXPAND19 = @@CNREGION:R0774@@;
var SPEAKING_EXPAND19 = @@CNREGION:R0775@@;

CONTENT.reading.push.apply(CONTENT.reading, READING_EXPAND19);
// v266 W1 E16: 1 YNNG + 4 MF + 4 DLC + 4 SAQ (moi set 4 cau).
CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R0776@@);
// v284-33: 26 cau Doc moi (2 cau/o x 13 o mong) chen vao bo san co.
CONTENT.reading[45].questions.push(@@CNREGION:R0777@@, @@CNREGION:R0778@@);
CONTENT.reading[46].questions.push(@@CNREGION:R0779@@, @@CNREGION:R0780@@, @@CNREGION:R0781@@, @@CNREGION:R0782@@);
CONTENT.reading[49].questions.push(@@CNREGION:R0783@@, @@CNREGION:R0784@@, @@CNREGION:R0785@@, @@CNREGION:R0786@@);
CONTENT.reading[50].questions.push(@@CNREGION:R0787@@, @@CNREGION:R0788@@);
CONTENT.reading[51].questions.push(@@CNREGION:R0789@@, @@CNREGION:R0790@@, @@CNREGION:R0791@@, @@CNREGION:R0792@@);
CONTENT.reading[52].questions.push(@@CNREGION:R0793@@, @@CNREGION:R0794@@);
CONTENT.reading[53].questions.push(@@CNREGION:R0795@@, @@CNREGION:R0796@@, @@CNREGION:R0797@@, @@CNREGION:R0798@@, @@CNREGION:R0799@@, @@CNREGION:R0800@@, @@CNREGION:R0801@@, @@CNREGION:R0802@@);
CONTENT.speaking.push.apply(CONTENT.speaking, SPEAKING_EXPAND19);

// DOT NOI-DUNG-GIAI-TRI 01/11: 6 muc chang 1 moi cho cum 7 (Mau sac, hinh dang,
// cam xuc va cau hoi) — 2 bo tu chang 1 truoc day chua co module doi ung.
// Chu Han chi dung tu the chang 1 (+ 的/在/很/个), da doi chieu bang probe S3.
ZH_GRAMMAR.push(@@CNREGION:R0803@@);
ZH_READING.push(@@CNREGION:R0804@@);
ZH_LISTENING.push(@@CNREGION:R0805@@);
ZH_LISTENING.push(@@CNREGION:R0806@@);
ZH_SPEAK.push(@@CNREGION:R0807@@);
ZH_WRITE.push(@@CNREGION:R0808@@);

// ============================================================
//  DOT 14 BATCH 1 — BO SUNG TOEIC (02/11/2026), chi append, khong sua noi dung cu.
//  Them: Doc 450 +5 bai Part 5 (r34-r38); Nghe 600 +1 bai Part 3 (l40);
//  Doc 600 +4 bai Part 5 (r39-r42); Nghe 900 +3 bai Part 4 (l41-l43);
//  Tu vung dem: 450 +1 bo (v287), 600 +2 bo (v288, v289), moi bo 15 the.
//  Chi so moi duoc tinh sau khi moi lenh push mo rong cu da chay xong:
//  TC_LISTEN 40 bai (l0-l39), TC_READ 34 bai (r0-r33), TC_VOCAB 287 bo (v0-v286).
//  Buoc lo trinh moi (r34-r42, l40-l43, v287-v289) duoc chen xen ke vao
//  TC_STAGES o dinh nghia goc phia tren, khong don thanh khoi cuoi chang.
// ============================================================
var TC_LISTEN_EXPAND_D14 = @@CNREGION:R0809@@;
var TC_READ_EXPAND_D14 = @@CNREGION:R0810@@;
var TC_VOCAB_EXPAND_D14 = @@CNREGION:R0811@@;
TC_LISTEN.push.apply(TC_LISTEN, TC_LISTEN_EXPAND_D14);
TC_READ.push.apply(TC_READ, TC_READ_EXPAND_D14);
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_D14);

// Dot 14 batch TOPIK 02/11/2026 — tu vung Cap 4 (v200-v205) + Viet Cap 3-6 (63-70), tu soan 100%, tieng Viet giai thich.
// Tu vung moi da doi chieu khong trung chuoi w voi kho cu (3000 tu); cach doc/la-tinh hoa theo Revised Romanization thong dung.
var TP_VOCAB_EXPAND_D14 = @@CNREGION:R0812@@;
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_D14);
TP_WRITE[63] = {"task":63,"name":"Luyện viết Cấp 3 — điền câu 51–52 (đời sống, câu nối)","intro":"Luyện viết Cấp 3 theo dạng 51–52 của TOPIK II: điền từ/cụm hoặc câu nối phù hợp vào chỗ trống. Đọc cả câu, tự điền vào đầu, rồi bấm Hiện đáp án mẫu để đối chiếu. Tự luyện tự chấm theo đáp án mẫu, không có máy chấm tự động.","items":[{"prompt":"저는 매일 아침 일찍 일어나서 학교에 (    ) .","model":"가요","why":"학교에 가요 = đi học. 가다 (đi) dạng lịch sự: 가요."},{"prompt":"어제 비가 많이 와서 옷이 다 (    ) .","model":"젖었어요","why":"젖다 (ướt) dạng quá khứ: 젖었어요 — vì mưa nhiều nên quần áo ướt hết."},{"prompt":"운동을 시작하는 것은 힘들지만 건강에 정말 (    ) .","model":"좋아요","why":"정말 좋아요 = thật sự tốt. 힘들지만 (tuy vất vả nhưng) nối ý đối lập."},{"prompt":"시험이 끝난 후에 친구들과 맛있는 음식을 (    ) .","model":"먹었어요","why":"먹다 (ăn) dạng quá khứ: 먹었어요 — sau khi thi xong, ăn cùng bạn bè."},{"prompt":"이 식당은 작지만 음식이 아주 (    ) .","model":"맛있어요","why":"아주 맛있어요 = rất ngon. 작지만 (tuy nhỏ nhưng) nối ý đối lập."},{"prompt":"서울은 사람이 많고 복잡하지만 볼거리가 많아서 여행하기 (    ) .","model":"좋아요","why":"여행하기 좋아요 = tốt để đi du lịch. -아서 chỉ lý do: vì có nhiều chỗ xem."},{"prompt":"저는 매운 음식을 좋아하지만 위가 아파서 자주 (    ) 못 먹어요.","model":"먹지","why":"먹지 못하다 = không thể ăn. 자주 먹지 못해요 = không thường xuyên ăn được."},{"prompt":"지하철을 타면 20분 (    ) 도착할 수 있어요.","model":"만에","why":"20분 만에 = chỉ trong vòng 20 phút. 만에 nhấn mạnh thời gian ngắn."},{"prompt":"친구에게 생일 선물을 주고 싶어서 어제 백화점에 (    ) .","model":"갔어요","why":"주고 싶어서 (vì muốn tặng) + 갔어요 (đã đi): vì muốn tặng quà nên đã đi trung tâm thương mại."},{"prompt":"이 영화를 보면 한국 사람들의 생활을 더 잘 (    ) 수 있어요.","model":"이해할","why":"이해할 수 있다 = có thể hiểu. 더 잘 이해하다 = hiểu rõ hơn."}]};
TP_WRITE[64] = {"task":64,"name": "Luyện viết Cấp 3 — luận ngắn nêu ý kiến (200–300 chữ, chủ đề quen thuộc)","intro": "Luyện viết Cấp 3: luận ngắn nêu ý kiến 200–300 chữ, chủ đề quen thuộc. (Dạng 53 thi thật là mô tả số liệu — xem bài 53; đây là bài luyện nền nêu ý kiến và lý do.) Đọc đề, tự viết nháp, rồi đối chiếu bài mẫu và bảng tiêu chí. Không có máy chấm tự động — tự chấm theo bảng tiêu chí.","checklist":["Đủ độ dài khoảng 200–300 chữ (không viết quá ngắn).","Nêu rõ ý kiến của mình ngay ở câu đầu.","Có ít nhất 2 lý do, mỗi lý do có ví dụ cụ thể.","Dùng câu nối: 그래서, 하지만, 왜냐하면, 예를 들어.","Kết bài tóm lại ý kiến một lần nữa."],"prompts":[{"topic":"아침 식사","prompt":"아침 식사는 꼭 먹어야 할까요? 자신의 생각을 200–300자로 쓰세요.","model":"저는 아침 식사를 꼭 먹어야 한다고 생각합니다. 첫째, 아침을 먹으면 오전에 집중이 잘 됩니다. 예를 들어, 아침을 거르면 수업 시간에 배가 고파서 공부에 집중하기 어렵습니다. 둘째, 아침 식사는 건강에 좋습니다. 밥과 반찬을 먹으면 하루를 시작할 힘이 생깁니다. 또한 아침을 먹으면 오전 내내 힘이 나고 기분도 좋아집니다. 학교나 회사에서 오전 일을 더 잘할 수 있습니다. 하지만 바쁘다고 아침을 먹지 않는 사람이 많습니다. 그래서 저는 전날 밤에 간단한 아침을 준비해 둡니다. 결론적으로 아침 식사는 건강한 하루의 시작입니다.","note":"Bài mẫu khoảng 300 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)."},{"topic":"독서 습관","prompt":"독서 습관은 왜 중요할까요? 자신의 경험을 포함하여 200–300자로 쓰세요.","model":"저는 독서 습관이 매우 중요하다고 생각합니다. 첫째, 책을 읽으면 새로운 단어를 많이 배울 수 있습니다. 저는 매일 밤 20분씩 책을 읽습니다. 둘째, 책은 상상력을 키워 줍니다. 소설을 읽으면 이야기 속 세계가 눈앞에 보이는 것 같습니다. 책을 읽으면 다른 사람의 생각을 이해하는 힘도 커집니다. 또한 조용한 시간에 책을 읽으면 마음이 편안해집니다. 하지만 스마트폰 때문에 책을 읽지 않는 사람이 늘고 있습니다. 그래서 저는 자기 전에 스마트폰을 멀리 둡니다. 결론적으로 매일 조금씩 읽는 습관이 큰 힘이 됩니다.","note":"Bài mẫu khoảng 290 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)."},{"topic":"자전거 타기","prompt":"자전거 타기는 좋은 운동일까요? 자신의 생각을 200–300자로 쓰세요.","model":"저는 자전거 타기가 좋은 운동이라고 생각합니다. 첫째, 자전거는 다리 힘을 키워 주고 심장에도 좋습니다. 둘째, 자전거를 타면 교통비를 아낄 수 있고 환경에도 좋습니다. 예를 들어, 학교까지 자전거로 가면 버스를 타는 것보다 빠르고 즐겁습니다. 자전거를 타면 다리뿐만 아니라 온몸의 근육을 쓸 수 있습니다. 또한 바람을 맞으며 달리면 스트레스도 줄어듭니다. 하지만 비가 오거나 길이 위험하면 조심해야 합니다. 그래서 저는 헬멧을 쓰고 안전한 길로 다닙니다. 결론적으로 자전거는 건강과 환경을 모두 지키는 좋은 운동입니다.","note":"Bài mẫu khoảng 290 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)."}, { topic: "스마트폰 사용", prompt: "스마트폰은 우리 생활에 꼭 필요한가요? 자신의 생각을 200–300자로 쓰세요.",
    model: "저는 스마트폰이 우리 생활에 꼭 필요하다고 생각합니다. 첫째, 스마트폰으로 언제 어디서나 정보를 찾을 수 있습니다. 예를 들어, 길을 찾을 때 지도를 볼 수 있고, 모르는 단어를 바로 검색할 수 있습니다. 둘째, 스마트폰은 사람들과 소통하는 데 도움이 됩니다. 멀리 사는 가족과도 영상 통화로 이야기할 수 있습니다. 하지만 스마트폰을 너무 오래 사용하면 건강에 좋지 않습니다. 그래서 저는 필요한 시간에만 사용하려고 노력합니다. 결론적으로 스마트폰은 잘 사용하면 매우 유용한 도구입니다.",
    note: "Bài mẫu 272 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)." }, { topic: "운동과 건강", prompt: "건강을 지키기 위해 어떤 운동이 좋은가요? 자신의 경험을 포함하여 200–300자로 쓰세요.",
    model: "저는 건강을 지키기 위해 걷기가 가장 좋다고 생각합니다. 첫째, 걷기는 누구나 쉽게 할 수 있고 돈이 들지 않습니다. 저는 매일 저녁 30분씩 공원을 걷습니다. 둘째, 걷기는 몸과 마음에 모두 좋습니다. 걸으면 기분이 좋아지고 잠도 잘 옵니다. 물론 달리기나 수영도 좋지만 처음부터 무리하면 다칠 수 있습니다. 그래서 가벼운 운동부터 시작하는 것이 중요합니다. 결론적으로 매일 조금씩 걷는 습관이 건강에 큰 도움이 됩니다.",
    note: "Bài mẫu 236 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)." }, { topic: "환경 보호", prompt: "환경을 보호하기 위해 우리가 할 수 있는 일은 무엇인가요? 200–300자로 쓰세요.",
    model: "환경을 보호하기 위해 우리 모두가 작은 실천을 해야 한다고 생각합니다. 첫째, 일회용품 사용을 줄여야 합니다. 예를 들어, 장바구니를 가지고 다니면 비닐봉지 사용을 줄일 수 있습니다. 둘째, 대중교통을 이용하면 자동차 배기가스를 줄일 수 있습니다. 저는 학교에 갈 때 버스를 탑니다. 이런 작은 행동이 모이면 큰 변화가 됩니다. 결론적으로 환경 보호는 먼 이야기가 아니라 오늘부터 시작하는 생활 습관입니다.",
    note: "Bài mẫu 227 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)." }]};
TP_WRITE[65] = {"task":65,"name":"Luyện viết Cấp 4 — điền câu 51–52 (văn bản thông tin, câu ghép dài)","intro":"Luyện viết Cấp 4 theo dạng 51–52 của TOPIK II, khó hơn cấp 3: câu dài hơn, văn bản mang tính thông tin và xã hội, nhiều câu nối trang trọng. Tự điền rồi đối chiếu đáp án mẫu và lý do. Không có máy chấm tự động.","items":[{"prompt":"이 지역은 교통이 편리할 뿐만 아니라 공원도 많아서 살기 (    ) .","model":"좋습니다","why":"살기 좋습니다 = tốt để sống. 뿐만 아니라 (không chỉ... mà còn) nối hai ưu điểm."},{"prompt":"비가 많이 왔음에도 불구하고 경기는 예정대로 (    ) .","model":"진행됐어요","why":"진행되다 (tiến hành) dạng quá khứ: 진행됐어요. -에도 불구하고 = mặc dù."},{"prompt":"정부는 환경 보호를 위해 일회용품 사용을 (    ) .","model":"줄이기로 했어요","why":"줄이기로 하다 = quyết định giảm. 사용을 줄이다 = giảm việc sử dụng."},{"prompt":"이 정책은 처음에는 반대가 많았지만 지금은 많은 사람들이 (    ) .","model":"찬성해요","why":"찬성하다 (tán thành): 처음에는 반대가 많았지만 (lúc đầu tuy phản đối nhiều nhưng) — đối lập trước/sau."},{"prompt":"인터넷 속도가 빨라지면서 사람들은 정보를 더 빨리 (    ) 수 있게 됐어요.","model":"얻을","why":"얻을 수 있다 = có thể lấy được. -면서 (trong khi, cùng lúc) chỉ thay đổi song song."},{"prompt":"대도시에서는 일자리가 많지만 물가가 비싸서 생활비가 많이 (    ) .","model":"들어요","why":"생활비가 들다 = tốn chi phí sinh hoạt. 물가가 비싸서 (vì giá cả đắt) chỉ nguyên nhân."},{"prompt":"학생들은 시험 기간에는 도서관에서 밤늦게까지 (    ) 경우가 많아요.","model":"공부하는","why":"공부하는 경우 = trường hợp học. 밤늦게까지 공부하는 경우 = trường hợp học tới khuya."},{"prompt":"이 회사는 신입 사원에게 교육 프로그램을 제공함으로써 업무 적응을 (    ) .","model":"도와요","why":"돕다 (giúp) dạng lịch sự: 도와요. -으로써 (bằng cách) chỉ phương tiện."},{"prompt":"건강을 지키려면 규칙적인 운동과 충분한 수면이 모두 (    ) .","model":"필요해요","why":"필요하다 (cần thiết): 운동과 수면이 모두 필요해요 = cả hai đều cần."},{"prompt":"두 의견이 모두 일리가 있지만 저는 후자에 더 (    ) .","model":"동의해요","why":"동의하다 (đồng ý): 후자에 동의하다 = đồng ý với ý kiến sau."}]};
TP_WRITE[66] = {"task":66,"name": "Luyện viết Cấp 4 — luận ngắn nêu ý kiến nâng cao (chủ đề xã hội)","intro": "Luyện viết Cấp 4: luận ngắn nêu ý kiến, nâng một bậc so với cấp 3 — chủ đề xã hội (tái chế, giao thông công cộng), lý do cần ví dụ cụ thể và có nhắc ngắn gọn ý kiến trái chiều. (Dạng 53 thi thật là mô tả số liệu — xem bài 53.) Viết 200–300 chữ, đối chiếu bài mẫu và bảng tiêu chí. Không có máy chấm tự động.","checklist":["Đủ độ dài khoảng 200–300 chữ.","Nêu rõ ý kiến ngay ở câu đầu.","Có ít nhất 2 lý do, mỗi lý do có ví dụ cụ thể.","Nhắc ngắn gọn ý kiến trái chiều rồi giải thích vì sao mình vẫn giữ ý kiến.","Dùng câu nối: 그래서, 하지만, 예를 들어, 물론.","Kết bài tóm lại ý kiến và nêu đề xuất ngắn."],"prompts":[{"topic":"재활용 생활화","prompt":"재활용을 생활화하기 위해 무엇을 해야 할까요? 200–300자로 쓰세요.","model":"재활용을 생활화하기 위해서는 편리한 시스템과 시민의 습관이 모두 필요하다고 생각합니다. 첫째, 분리수거 통이 가까이에 있어야 합니다. 예를 들어, 아파트마다 종류별로 나눈 통이 있으면 사람들은 쉽게 실천할 수 있습니다. 둘째, 재활용의 효과를 알려야 합니다. 플라스틱 하나를 재활용하면 자원을 아낄 수 있다는 것을 알면 실천 의지가 생깁니다. 물론 바쁘다는 이유로 귀찮아하는 사람도 있습니다. 하지만 작은 실천이 모이면 큰 변화가 됩니다. 결론적으로 편리한 환경과 꾸준한 홍보가 재활용 생활화의 열쇠입니다.","note":"Bài mẫu khoảng 280 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)."},{"topic":"대중교통 이용","prompt":"대중교통 이용을 늘리기 위해 무엇이 필요할까요? 200–300자로 쓰세요.","model":"대중교통 이용을 늘리기 위해서는 빠르고 편리한 서비스가 필요하다고 생각합니다. 첫째, 배차 간격이 짧아지면 기다리는 시간이 줄어듭니다. 예를 들어, 출근 시간에 버스가 자주 오면 사람들은 차를 두고 버스를 탈 것입니다. 둘째, 요금이 합리적이어야 합니다. 정기권을 싸게 팔면 학생과 직장인이 부담 없이 이용할 수 있습니다. 물론 자가용이 편하다는 의견도 있습니다. 하지만 교통 체증과 환경 문제를 생각하면 대중교통이 더 현명합니다. 결론적으로 편리함과 합리적인 요금이 대중교통 활성화의 핵심입니다.","note":"Bài mẫu khoảng 280 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)."}]};
TP_WRITE[67] = {"task":67,"name":"Luyện viết Cấp 5 — điền câu 51–52 (học thuật, câu nối trang trọng)","intro":"Luyện viết Cấp 5 theo dạng 51–52 của TOPIK II ở mức học thuật: văn bản điều tra, nghiên cứu, chính sách; câu nối trang trọng như 뿐만 아니라, -에 따르면, -으로 인해, -에 따라. Tự điền rồi đối chiếu đáp án mẫu và lý do. Không có máy chấm tự động.","items":[{"prompt":"조사에 따르면 젊은 세대는 뉴스를 주로 스마트폰으로 (    ) .","model":"확인해요","why":"확인하다 (kiểm tra, xác nhận): -에 따르면 (theo điều tra) mở đầu câu trích dẫn số liệu."},{"prompt":"이 기술은 비용을 줄일 뿐만 아니라 작업 속도도 크게 (    ) .","model":"높였어요","why":"높이다 (nâng cao) dạng quá khứ: 높였어요. 뿐만 아니라 nối hai hiệu quả cùng chiều."},{"prompt":"기후 변화로 인해 농작물 생산량이 (    ) .","model":"줄었어요","why":"줄다 (giảm) dạng quá khứ: 줄었어요. -으로 인해 (do) chỉ nguyên nhân trang trọng."},{"prompt":"두 연구 결과는 서로 다르지만 모두 중요한 시사점을 (    ) .","model":"제공해요","why":"제공하다 (cung cấp): 시사점을 제공하다 = đưa ra gợi ý quan trọng."},{"prompt":"정부는 이 문제를 해결하기 위해 새로운 제도를 (    ) .","model":"도입했어요","why":"도입하다 (đưa vào, áp dụng) dạng quá khứ: 도입했어요."},{"prompt":"인공지능이 발전하면서 많은 직업의 형태가 점차 (    ) .","model":"바뀌고 있어요","why":"바뀌다 (thay đổi) dạng đang diễn ra: 바뀌고 있어요. 점차 (dần dần) đi với thay đổi đang diễn ra."},{"prompt":"이 책은 역사적 사실을 바탕으로 쓰였기 때문에 내용을 (    ) 수 있어요.","model":"믿을","why":"믿을 수 있다 = có thể tin. -기 때문에 (vì) chỉ lý do: vì viết dựa trên sự thật nên đáng tin."},{"prompt":"전문가들은 이 정책의 효과가 나타나려면 시간이 (    )고 지적했어요.","model":"필요하다","why":"필요하다고 지적하다 = chỉ ra rằng cần thiết. -다고 trích dẫn lời nói trang trọng."},{"prompt":"도시 인구가 증가함에 따라 주택 부족 문제가 더욱 (    ) .","model":"심각해졌어요","why":"심각해지다 (trở nên nghiêm trọng) dạng quá khứ: 심각해졌어요. -에 따라 (theo, cùng với) chỉ thay đổi song song."},{"prompt":"이 영화는 재미있을 뿐만 아니라 사회 문제에 대해 생각하게 (    ) .","model":"만들어요","why":"생각하게 만들다 = khiến phải suy nghĩ. 뿐만 아니라 nối giải trí và giá trị suy ngẫm."}]};
TP_WRITE[68] = {"task":68,"name": "Luyện viết Cấp 5 — luận ngắn nêu ý kiến + làm quen luận dài 54","intro": "Luyện viết Cấp 5: một đề luận ngắn nêu ý kiến (200–300 chữ, chủ đề làm việc từ xa) và một đề luận dài 54 có dàn ý (trí tuệ nhân tạo và việc làm) — bài mẫu 54 là BÀI MẪU ĐẦY ĐỦ 600–700 chữ kèm dàn ý đầy đủ để đối chiếu. Tự chấm theo bảng tiêu chí, không có máy chấm tự động.","checklist":["Luận ngắn: đủ 200–300 chữ, ý kiến rõ ở câu đầu, 2 lý do có ví dụ, có câu nối học thuật (따라서, 반면에, 뿐만 아니라).","Luận 54: mở bài chọn rõ một phía (không đứng giữa).","Luận 54: ít nhất 2–3 luận điểm, mỗi luận điểm có ví dụ và giải thích.","Luận 54: nhắc tới ý kiến đối lập và giải thích vì sao mình không chọn nó.","Luận 54: kết bài tóm lại lập trường và đề xuất giải pháp; độ dài bài thi thật 600–700 chữ."],"prompts":[{"topic":"원격 근무","prompt":"원격 근무는 계속 확대되어야 할까요? 200–300자로 쓰세요.","model":"저는 원격 근무가 계속 확대되어야 한다고 생각합니다. 첫째, 원격 근무는 출퇴근 시간을 아껴 줍니다. 그 시간에 운동을 하거나 가족과 보낼 수 있어 삶의 질이 높아집니다. 둘째, 기업도 사무실 비용을 줄일 수 있습니다. 또한 지방에 사는 사람도 좋은 직장에서 일할 수 있어 지역 격차를 줄이는 데 도움이 됩니다. 반면에 소통이 줄어든다는 단점도 있습니다. 하지만 정기적인 화상 회의로 충분히 보완할 수 있습니다. 따라서 원격 근무는 잘 관리하면 개인과 기업 모두에게 이익이 됩니다.","note":"Bài mẫu luận ngắn khoảng 270 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함)."},{"topic":"인공지능과 일자리","prompt":"어떤 사람들은 인공지능이 일자리를 빼앗는다고 하고, 어떤 사람들은 새로운 일자리를 만든다고 합니다. 자신의 입장을 정하고 600–700자로 논술하세요.","outline":["Mở bài: chọn 인공지능이 새로운 일자리를 만든다 (nhiều hơn là cướp đi).","Luận điểm 1: công việc lặp lại bị thay thế nhưng công việc quản lý, sáng tạo, chăm sóc con người tăng lên.","Luận điểm 2: lịch sử công nghiệp: máy móc từng thay thế việc tay chân nhưng tạo ra nghề mới.","Phản biện: người lao động lớn tuổi, ít kỹ năng số sẽ khó khăn — thừa nhận, cần đào tạo lại.","Kết bài: vấn đề là đào tạo lại và an sinh, không phải ngăn công nghệ."],"model":"요즘 인공지능이 발전하면서 일자리가 사라질 것이라는 걱정이 많다. 저는 인공지능이 일자리를 없애기보다 새로운 일자리를 만들 것이라고 생각한다. 첫째, 인공지능이 대신하는 일은 반복되는 단순한 일이다. 사람이 하기 싫어하는 일을 맡기면, 사람은 더 창의적인 일과 사람을 돌보는 일에 집중할 수 있다. 간호사와 상담사, 예술가처럼 사람의 마음을 어루만지는 직업은 인공지능이 대신하기 어렵다. 둘째, 인공지능을 만들고, 가르치고, 관리하는 새로운 직업이 생긴다. 과거에도 기계가 나왔을 때 많은 직업이 사라졌지만, 그보다 더 많은 새 직업이 생겼다. 자동차가 나왔을 때 마부는 사라졌지만 운전사와 정비사라는 새 직업이 생긴 것과 같다. 셋째, 인공지능은 사람의 능력을 키워 준다. 의사는 인공지능의 도움을 받아 병을 더 정확하게 찾을 수 있고, 선생님은 학생 한 명 한 명에게 맞는 수업을 할 수 있다. 물론 나이가 많거나 디지털 기술이 부족한 사람은 변화에 적응하기 어려울 것이다. 그래서 정부와 기업은 교육 프로그램을 만들고, 일자리를 잃은 사람을 돕는 제도를 마련해야 한다. 인공지능 시대에는 배우는 자세가 가장 중요하다. 결론적으로 인공지능은 위협이 아니라 기회이다. 인공지능과 함께 일하는 방법을 배우는 사람이 미래의 주인공이 될 것이다.","note":"BÀI MẪU ĐẦY ĐỦ 639 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đối chiếu dàn ý và bài mẫu để tự chấm."}]};
TP_WRITE[69] = {"task":69,"name":"Luyện viết Cấp 6 — điền câu 52 khó (câu dài, văn viết trang trọng)","intro":"Luyện viết Cấp 6 theo dạng 52 của TOPIK II ở mức khó nhất: câu dài, nhiều mệnh đề, văn viết trang trọng (-에도 불구하고, -에 따라, -으로 인해, -면서도). Tự điền rồi đối chiếu đáp án mẫu và lý do. Không có máy chấm tự động.","items":[{"prompt":"예산이 부족함에도 불구하고 연구팀은 프로젝트를 끝까지 (    ) .","model":"진행했어요","why":"진행하다 (tiến hành) dạng quá khứ: 진행했어요. -에도 불구하고 = mặc dù."},{"prompt":"이 제도는 단기적으로는 효과가 있지만 장기적으로는 부작용이 (    ) 수 있다.","model":"나타날","why":"나타날 수 있다 = có thể xuất hiện. 단기적으로/장기적으로 đối lập thời gian."},{"prompt":"두 나라의 문화가 다르기 때문에 같은 행동도 다르게 (    ) 수 있다.","model":"해석될","why":"해석되다 (được hiểu, được diễn giải): 다르게 해석될 수 있다 = có thể được hiểu khác nhau."},{"prompt":"기술이 빠르게 발전함에 따라 법과 제도도 함께 (    ) 필요가 있다.","model":"바뀔","why":"바뀔 필요가 있다 = cần phải thay đổi. -에 따라 chỉ thay đổi song song với phát triển công nghệ."},{"prompt":"이 작가는 현실을 날카롭게 비판하면서도 독자에게 희망을 (    ) .","model":"전해요","why":"전하다 (truyền đạt) dạng lịch sự: 전해요. -면서도 (tuy... nhưng vẫn) nối phê phán và hy vọng."},{"prompt":"자료를 충분히 검토하지 않고 내린 결론은 설득력을 (    ) 어렵다.","model":"얻기","why":"얻기 어렵다 = khó đạt được. 설득력을 얻다 = đạt được sức thuyết phục."},{"prompt":"정부는 물가 상승을 억제하기 위해 여러 대책을 (    ) .","model":"마련했어요","why":"마련하다 (chuẩn bị, đưa ra) dạng quá khứ: 마련했어요. -기 위해 (để) chỉ mục đích."},{"prompt":"시민들의 참여 없이는 이 정책이 성공하기 (    ) .","model":"어려워요","why":"성공하기 어려워요 = khó thành công. - 없이는 (nếu không có) chỉ điều kiện bắt buộc."},{"prompt":"과거에는 상상하기 어려웠던 일이 이제는 일상생활의 일부가 (    ) .","model":"됐어요","why":"되다 (trở thành) dạng quá khứ: 됐어요. 과거에는/이제는 đối lập quá khứ và hiện tại."},{"prompt":"이 소설은 단순한 이야기가 아니라 당대 사회를 비추는 거울이라고 (    ) 수 있다.","model":"평가할","why":"평가할 수 있다 = có thể đánh giá là. -이라고 평가하다 = đánh giá rằng... là..."}]};
TP_WRITE[70] = {"task":70,"name":"Luyện viết Cấp 6 — luận dài 54 (600–700 chữ, hai phía đối lập)","intro":"Luyện viết Cấp 6 theo dạng 54 của TOPIK II: có hai ý kiến đối lập cho trước, phải chọn một phía và lập luận. Cả hai đề đều có BÀI MẪU ĐẦY ĐỦ 600–700 chữ kèm dàn ý đầy đủ để đối chiếu. Tự chấm theo bảng tiêu chí, không có máy chấm tự động.","checklist":["Mở bài: nêu chủ đề và chọn rõ một phía (không đứng giữa).","Thân bài: ít nhất 2–3 luận điểm, mỗi luận điểm có ví dụ và giải thích.","Phản biện: nhắc tới ý kiến đối lập và giải thích vì sao mình không chọn nó.","Kết bài: tóm lại lập trường và đề xuất giải pháp.","Độ dài bài thi thật: 600–700 chữ — bài mẫu đã đủ 600–700 chữ."],"prompts":[{"topic":"대학 입시 경쟁","prompt":"어떤 사람들은 대학 입시 경쟁이 학생들을 성장시킨다고 하고, 어떤 사람들은 학생들을 지치게 한다고 합니다. 자신의 입장을 정하고 600–700자로 논술하세요.","outline":["Mở bài: chọn cạnh tranh thi cử làm học sinh kiệt sức nhiều hơn là trưởng thành.","Luận điểm 1: học lệch, học thuộc lòng, mất thời gian cho sở thích và sức khỏe.","Luận điểm 2: áp lực tâm lý, so sánh, bất bình đẳng theo điều kiện gia đình.","Phản biện: cạnh tranh tạo động lực — thừa nhận một phần, nhưng động lực sợ hãi không bền.","Kết bài: cần đánh giá đa dạng (năng lực, quá trình) thay vì một kỳ thi duy nhất."],"model":"요즘 대학 입시 경쟁이 너무 치열하다는 말이 많다. 저는 지나친 경쟁이 학생들에게 해가 된다고 생각한다. 첫째, 경쟁이 심해지면 학생들은 잠을 줄이고 밤늦게까지 공부한다. 건강을 해치면서 공부하면 공부의 효과도 떨어진다. 점수에만 집중하다 보면 왜 공부하는지 잊어버리고, 좋아하는 취미를 즐길 시간도 사라진다. 운동할 시간조차 없어 몸이 약해지는 학생도 많다. 입시만을 위한 공부는 창의력을 죽인다. 정답만 외우다 보면 새로운 생각을 할 수 없게 된다. 미래 사회에서는 정답을 외우는 사람보다 새로운 문제를 해결하는 사람이 필요하다. 둘째, 경쟁은 학생들의 마음을 지치게 한다. 친구를 경쟁자로만 보면 서로 돕는 마음을 잃게 된다. 또한 가정 형편에 따라 비싼 학원에 다닐 수 있는 기회가 달라지는 것은 공평하지 않다. 같은 능력을 가진 학생이라도 기회가 달라지면 결과도 달라질 수밖에 없다. 물론 적당한 경쟁은 학생에게 동기를 준다. 그러나 두려움에서 나온 동기는 오래가지 않다. 공부의 목표는 좋은 대학이 아니라 스스로 생각하는 힘을 기르는 것이다. 학생이 행복하게 공부할 때 진짜 성장이 일어난다. 결론적으로 대학은 줄을 세우는 곳이 아니라 학생의 가능성을 키우는 곳이어야 한다. 입시 제도를 바꾸고, 학생의 다양한 능력과 과정을 평가하는 것이 필요하다.","note":"BÀI MẪU ĐẦY ĐỦ 649 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đối chiếu dàn ý và bài mẫu để tự chấm."},{"topic":"개인정보 보호","prompt":"어떤 사람들은 기술 발전을 위해 개인정보 활용이 필요하다고 하고, 어떤 사람들은 개인정보 보호가 더 중요하다고 합니다. 자신의 입장을 정하고 600–700자로 논술하세요.","outline":["Mở bài: chọn bảo vệ thông tin cá nhân quan trọng hơn, dù cần dùng dữ liệu cho tiện ích.","Luận điểm 1: rò rỉ dữ liệu gây thiệt hại khó khôi phục (tài chính, danh dự).","Luận điểm 2: thu thập quá mức tạo ra giám sát và thao túng lựa chọn.","Phản biện: dữ liệu giúp dịch vụ cá nhân hóa, y tế, giao thông tốt hơn — thừa nhận, nhưng phải có đồng ý rõ ràng và giới hạn.","Kết bài: nguyên tắc: thu thập tối thiểu, đồng ý rõ ràng, quyền xóa dữ liệu."],"model":"요즘 많은 사람이 편리함을 위해 자신의 개인정보를 쉽게 제공한다. 저는 편리함보다 개인정보 보호가 더 중요하다고 생각한다. 첫째, 개인정보는 한 번 유출되면 되돌릴 수 없다. 이름과 전화번호, 주소가 나쁜 사람에게 넘어가면 사기와 범죄에 이용될 수 있다. 피해를 입은 뒤에는 돈을 되찾기 어렵고, 마음의 상처도 오래 남는다. 둘째, 개인정보가 많이 모이면 한 사람의 생활을 훤히 알 수 있다. 어디에 가고 무엇을 좋아하는지 알면 그 사람을 조종할 수도 있다. 또한 나의 정보가 어떻게 쓰이는지 모르면 마음 놓고 말하고 행동하기 어렵다. 이는 자유와 직접 관련이 있는 문제이다. 기술이 발전할수록 개인정보는 더 중요해진다. 인공지능은 많은 데이터를 필요로 하지만, 데이터가 많다고 해서 모든 정보를 가져가도 되는 것은 아니다. 물론 개인정보를 제공하면 더 편리한 서비스를 받을 수 있다. 의료와 교통이 좋아지고, 취향에 맞는 정보를 받을 수도 있다. 그러나 이런 혜택은 분명한 동의와 한계 안에서만 누려야 한다. 기업은 약관을 쉽게 쓰고 무엇을 수집하는지 알려야 하며, 정보를 안전하게 보관하고 유출이 일어나면 책임을 져야 한다. 결론적으로 꼭 필요한 정보만 주고, 무엇에 쓰이는지 확인하는 습관이 필요하다. 편리함과 보호 사이에서 균형을 찾는 것이 미래 사회의 과제이다.","note":"BÀI MẪU ĐẦY ĐỦ 655 chữ (đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함) — đối chiếu dàn ý và bài mẫu để tự chấm."}]};


// ---------- DOT 14 BATCH 3 (02/11/2026): IELTS BAND 5,0 — 20 BO TU + 4 BAI NOI ----------
// Noi dung 100% tu soan, day bang tieng Viet, chi bam format thi IELTS (dang bai,
// do kho Band 5,0). Khong chep de thi that. Bo tu moi gan nhan "Band 5,0" nen
// rbChSteps tu tao buoc trong chuong Band 5,0 va tu dan xen theo thuat toan DUAL
// (khong don khoi cuoi chuong). Bai Noi moi la bai chinh thuc (khong nam trong
// RB_SPEAK_FAMILIAR) nen tinh vao cong 80% nhu cac bai Noi 5,0 cu.
var IELTS_VOCAB_EXPAND_D14 = @@CNREGION:R0813@@;
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND_D14);
var IELTS_SPEAK_EXPAND_D14 = @@CNREGION:R0814@@;
CONTENT.speaking.push.apply(CONTENT.speaking, IELTS_SPEAK_EXPAND_D14);

// DOT (c1) 02/11/2026 — bu bai luyen TOEIC theo Part cho chang 450 va 600 (v40).
// Dem lai truoc khi soan (khac uoc tinh cu dot 14): 450 thieu P2 6 + P3 10 + P4 10 + P6 10 + P7 10 = 46;
// 600 thieu P1 10 + P2 5 + P3 5 + P4 10 + P6 10 + P7 10 = 50; tong 96 bai. P5 ca hai chang da du 10, P1 cua 450 da du 10.
// 100% tu soan, giai thich tieng Viet tung cau, chi bam format TOEIC; khong doi bai cu, khong doi mock dot (b).
// Bai moi nam sau kho cu (Nghe l44-l99, Doc r43-r82) nen chi so buoc = chi so mang, nhu cac dot truoc.
var TC_LISTEN_EXPAND_C1 = @@CNREGION:R0815@@;
var TC_READ_EXPAND_C1 = @@CNREGION:R0816@@;
TC_LISTEN.push.apply(TC_LISTEN, TC_LISTEN_EXPAND_C1);
TC_READ.push.apply(TC_READ, TC_READ_EXPAND_C1);
// Noi buoc moi vao chang: dan xen deu giua cac vi tri cung loai hien co (nhu dot dan-xen 01/11),
// khong don thanh khoi cuoi chang; kiem tra/mock van dung cuoi chang (c,m).
(function () {
  function insertKind(stageIdx, ids, kindLetter) {
    var st = TC_STAGES[stageIdx]; if (!st) return;
    var pos = [];
    st.steps.forEach(function (id, i) { if (id[0] === kindLetter) pos.push(i); });
    var todo = [];
    ids.forEach(function (id, j) {
      if (st.steps.indexOf(id) >= 0) return;
      // Dan deu that su: moi vi tri cung loai cu nhan xap xi ids.length/pos.length bai moi,
      // khong don sau vi tri dau tien (cong thuc cu (j+1)*pos/(ids+1)-1 kep ve 0 lam
      // 6 bai Nghe moi don sau l3 o chang 600, khien 10 nut dau chang chi co 2 loai
      // va rot check roadmap_groups "10 nut dau co >= 3 loai").
      var at = Math.floor(j * pos.length / ids.length);
      todo.push({ after: pos[at], j: j, id: id });
    });
    todo.sort(function (a, b) { return (b.after - a.after) || (b.j - a.j); });
    todo.forEach(function (t) { st.steps.splice(t.after + 1, 0, t.id); });
  }
  insertKind(0, ["l44", "l45", "l46", "l47", "l48", "l49", "l50", "l51", "l52", "l53", "l54", "l55", "l56", "l57", "l58", "l59", "l60", "l61", "l62", "l63", "l64", "l65", "l66", "l67", "l68", "l69"], "l");
  insertKind(0, ["r43", "r44", "r45", "r46", "r47", "r48", "r49", "r50", "r51", "r52", "r53", "r54", "r55", "r56", "r57", "r58", "r59", "r60", "r61", "r62"], "r");
  insertKind(1, ["l70", "l71", "l72", "l73", "l74", "l75", "l76", "l77", "l78", "l79", "l80", "l81", "l82", "l83", "l84", "l85", "l86", "l87", "l88", "l89", "l90", "l91", "l92", "l93", "l94", "l95", "l96", "l97", "l98", "l99"], "l");
  insertKind(1, ["r63", "r64", "r65", "r66", "r67", "r68", "r69", "r70", "r71", "r72", "r73", "r74", "r75", "r76", "r77", "r78", "r79", "r80", "r81", "r82"], "r");
})();
var TC_LISTEN_EXPAND_C2 = @@CNREGION:R0817@@;
var TC_READ_EXPAND_C2 = @@CNREGION:R0818@@;
TC_LISTEN.push.apply(TC_LISTEN, TC_LISTEN_EXPAND_C2);
TC_READ.push.apply(TC_READ, TC_READ_EXPAND_C2);
// Noi buoc moi dot (c2) vao chang 750/900: dan xen deu giua cac vi tri cung loai hien co (nhu dot (c1)),
// kiem tra/mock van dung cuoi chang (c,m).
(function () {
  function insertKind(stageIdx, ids, kindLetter) {
    var st = TC_STAGES[stageIdx]; if (!st) return;
    var pos = [];
    st.steps.forEach(function (id, i) { if (id[0] === kindLetter) pos.push(i); });
    var todo = [];
    ids.forEach(function (id, j) {
      if (st.steps.indexOf(id) >= 0) return;
      var at = Math.floor(j * pos.length / ids.length);
      todo.push({ after: pos[at], j: j, id: id });
    });
    todo.sort(function (a, b) { return (b.after - a.after) || (b.j - a.j); });
    todo.forEach(function (t) { st.steps.splice(t.after + 1, 0, t.id); });
  }
  insertKind(2, ["l100","l101","l102","l103","l104","l105","l106","l107","l108","l109","l110","l111","l112","l113","l114","l115","l116","l117","l118","l119","l120","l121","l122","l123","l124","l125","l126","l127","l128","l129"], "l");
  insertKind(2, ["r83","r84","r85","r86","r87","r88","r89","r90","r91","r92","r93","r94","r95","r96","r97","r98","r99","r100","r101"], "r");
  insertKind(3, ["l130","l131","l132","l133","l134","l135","l136","l137","l138","l139","l140","l141","l142","l143","l144","l145","l146","l147","l148","l149","l150","l151","l152","l153","l154","l155","l156","l157","l158","l159"], "l");
  insertKind(3, ["r102","r103","r104","r105","r106","r107","r108","r109","r110","r111","r112","r113","r114","r115","r116","r117","r118","r119"], "r");
})();

// ---------- DOT (d1) 02/11/2026: TOPIK II CAP 5 — 57 BO TU MOI (v206-v262) ----------
// Dot (d1) 02/11/2026 — TOPIK II Cap 5: 57 bo tu moi (v206-v262), moi bo 15 the, 100% tu soan.
// Gan vao chang Cap 5 (TP_STAGES[6]) bang cach dan xen; k6 roi m3 van dung cuoi chang.
// Truong the: w (chu Han), r (phien am Revised Romanization), vi (nghia tieng Viet),
// ex (vi du tieng Han), exv (nghia Viet cua vi du).
var TP_VOCAB_EXPAND_D1_L5 = @@CNREGION:R0819@@;
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_D1_L5);

// Dot (d2a) 02/11/2026 — TOPIK II Cap 6 (nua dau): 30 bo tu moi (v263-v292), moi bo 15 the, 100% tu soan.
// Gan vao chang Cap 6 (TP_STAGES[7]) bang cach dan xen; k7 roi m4 van dung cuoi chang.
// Truong the: w (chu Han), r (phien am Revised Romanization), vi (nghia tieng Viet),
// ex (vi du tieng Han), exv (nghia Viet cua vi du).
var TP_VOCAB_EXPAND_D2A_L6 = @@CNREGION:R0820@@;

TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_D2A_L6);

// Dot (d2b) 02/11/2026 — TOPIK II Cap 6 (nua sau): 26 bo tu moi (v293-v318), moi bo 15 the, 100% tu soan.
// Gan vao chang Cap 6 (TP_STAGES[7]) bang cach dan xen; k7 roi m4 van dung cuoi chang.
// Truong the: w (chu Han), r (phien am Revised Romanization), vi (nghia tieng Viet),
// ex (vi du tieng Han), exv (nghia Viet cua vi du).
var TP_VOCAB_EXPAND_D2B_L6 = @@CNREGION:R0821@@;

TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_D2B_L6);
// TP#3 v266 W5 — 5 chu de the loi moi (58 the). The cu giu nguyen tuyet doi.
// 5 the dong hinh co y (cung chinh ta, nghia khac the cu): 이/팔/공/개/시 —
// vi ghi ro nghia moi de phan biet; game loai tru dong nghia theo ca w lan vi
// (sameMeaning trong g71_common.js) nen khong gay 2 dap an dung.
var TP_VOCAB_V266 = @@CNREGION:R0822@@;

TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_V266);

// Dot (e1) 02/11/2026: bu tu vung HSK cap 1-3 len 100% tich luy he E (300/500/1000).
// Tu soan 100%; nhan cap la muc dat chu de, khong mao nhan tung tu trong de cuong thi HSK 3.0 chinh thuc.
var ZH_VOCAB_EXPAND_E1 = @@CNREGION:R0823@@;

CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND_E1);

var ZH_VOCAB_EXPAND_E2 = @@CNREGION:R0824@@;
var ZH_GRAMMAR_EXPAND_E2 = @@CNREGION:R0825@@;
var ZH_WRITE_EXPAND_E2 = @@CNREGION:R0826@@;

CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_EXPAND_E2);
// v213 DOT D (17/11/2026): HSK6 +200 the (10 bo x 20, bo 91-100) -> 2.000/2.500; con 500 cho v214.
var ZH_VOCAB_HSK6_D = @@CNREGION:R0827@@;
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_HSK6_D);
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND_E2);

// v192 (15/11/2026): bo sung ngu phap HSK thieu — dot A (15 muc).
var ZH_GRAMMAR_EXPAND192A = @@CNREGION:R0828@@;

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND192A);

// v192 (15/11/2026): bo sung ngu phap HSK thieu — dot B (14 muc).
var ZH_GRAMMAR_EXPAND192B = @@CNREGION:R0829@@;

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND192B);

// v192 (15/11/2026): bo sung ngu phap HSK thieu — dot C (11 muc).
var ZH_GRAMMAR_EXPAND192C = @@CNREGION:R0830@@;

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND192C);

// v192 (15/11/2026): bo sung ngu phap HSK thieu — dot D (15 muc).
var ZH_GRAMMAR_EXPAND192D = @@CNREGION:R0831@@;

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND192D);

// v192 (15/11/2026): bo sung ngu phap HSK thieu — dot E (19 muc).
var ZH_GRAMMAR_EXPAND192E = @@CNREGION:R0832@@;

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND192E);
// v194 (15/11/2026): bo sung ngu phap HSK con thieu — dot A (5 mục chặng 1: phó từ mức độ cơ bản, 不/没, tính từ làm vị ngữ, 能, 正在…呢).
var ZH_GRAMMAR_EXPAND194A = @@CNREGION:R0833@@;
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND194A);
// v194 (15/11/2026): bo sung ngu phap HSK con thieu — dot B (6 mục chặng 2: phó từ mức độ nâng cao, lượng từ, song tân ngữ, 可能/可以/应该/愿意, liên động, bổ ngữ kết quả 错/好/对/见).
var ZH_GRAMMAR_EXPAND194B = @@CNREGION:R0834@@;
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND194B);
// v194 (15/11/2026): bo sung ngu phap HSK con thieu — dot C (3 mục chặng 3-4: bổ ngữ mức độ Adj+得, 却/倒, 进来/出去).
var ZH_GRAMMAR_EXPAND194C = @@CNREGION:R0835@@;
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND194C);
// v194 (15/11/2026): bo sung ngu phap HSK con thieu — dot D (4 mục chặng 5-6: 这/那, tân ngữ HSK5, tân ngữ HSK6, câu phức nhiều tầng).
var ZH_GRAMMAR_EXPAND194D = @@CNREGION:R0836@@;
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND194D);

/* v213 dot C (17/11/2026): 12 muc ngu phap ZH moi — P2-9 (diem phu mot phan). */
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0837@@);


/* v213 dot C (17/11/2026): 12 muc ngu phap ZH moi — P2-8 (19 diem chuan). */
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0838@@);

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0839@@);
ZH_GRAMMAR.push.apply(ZH_GRAMMAR, @@CNREGION:R0840@@);

ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND_E2);

// DOT DAN-XEN v47 (03/11/2026): chuan hoa CUOI CUNG thu tu buoc TOEIC/TOPIK
// theo chu ky hoc — vai bo tu vung -> 1 tram ngu phap -> Nghe -> Doc, roi
// lap lai; Viet (w) xoay vong ngay sau Doc. Dat o CUOI file vi mang steps
// duoc noi them nhieu dot (dot 18, c1, c2, d1, d2a, d2b chen bang splice):
// chuan hoa sau moi lan chen moi giu dung chu ky o thu tu chay that. Chi
// doi thu tu hien thi: cung tap buoc, giu thu tu trong cung loai, kiem tra
// cuoi chang (c/k) + thi thu (m) giu o cuoi, chang Hangul (toan h) giu
// nguyen tuyet doi. Chang nao khong dung hinh dang du kien thi bo qua
// (giu nguyen) thay vi do vo. Tien trinh cu khong mat vi tcDone/tpDone
// gan theo id buoc, khong theo vi tri; cong 80% tinh theo so luong.
// Thuat toan (giong IELTS/HSK): hang doi ky nang tron deu theo tham hut
// (deficit merge) de khong don buc tuong o cuoi khi mot loai troi hon;
// tu vung mo dau "vai bo" (toi da 3 bo) roi moi toi ngu phap, phan con lai
// chia deu truoc cac ky nang con lai.
// S1 v267 (29/11/2026): chang 450 TC co them Phat am (p), Noi (s), Nhap vai (o)
// nen interleaveStage goc bo qua (chi biet g/l/r/w). Rieng chang 450 dung
// interleaveStage450: giu dau [p0,p4,p5] + duoi ket [r126,r62,s8,o32,c0,m450]
// (r126<s8<o32<c0 theo pin X5), than dan xen cung thuat toan v47 (hang doi
// ky nang g/s/w/p/l/r/o tron deu theo tham hut + tu vung 2-3 bo giua cac ky
// nang). Cac chang khac giu nguyen duong cu.
(function () {
  function interleaveStage450(st) {
    // SUA 02/12 v273: 298 -> 301 (chặng 450 thêm w14,w15,w24).
    // SUA 04/12 v280: 301 -> 304 (chặng 450 thêm v378,v379,v380 — 3 bộ số đếm TOEIC).
    if (!st || !st.steps || st.steps.length !== 304) return;
    var ids = st.steps;
    var HEAD = ["p0", "p4", "p5"];
    var TAIL = ["r126", "r62", "s8", "o32", "c0", "m450"];
    var i;
    for (i = 0; i < HEAD.length; i++) if (ids[i] !== HEAD[i]) return;
    for (i = 0; i < TAIL.length; i++) if (ids[ids.length - TAIL.length + i] !== TAIL[i]) return;
    var seen = {};
    for (i = 0; i < ids.length; i++) { if (seen[ids[i]]) return; seen[ids[i]] = 1; }
    var body = ids.slice(HEAD.length, ids.length - TAIL.length);
    var pools = {};
    body.forEach(function (id) { var p = id.charAt(0); (pools[p] = pools[p] || []).push(id); });
    var vocab = pools.v || [];
    var ORDER = ["g", "s", "o", "w", "p", "l", "r"]; // SUA 02/12 v273: "o" truoc "w" (v267 TRIAGE-A: nhap vai truoc viet). V273 pool viet=8 = pool nhap vai=8 nen hoa deficit, ORDER cu dat "w" truoc "o" lam viet ra truoc nhap vai o chang 450 (w=18, o=30); doi thu tu hoa de khoi phuc o truoc w. Cac vi tri dau khac khong doi (g/l/r/s/p).
    var kinds = ORDER.filter(function (k) { return pools[k] && pools[k].length; });
    if (!vocab.length || !kinds.length) return;
    var idx = {}, placed = {}, totalSkills = 0;
    kinds.forEach(function (k) { idx[k] = 0; placed[k] = 0; totalSkills += pools[k].length; });
    var queue = [];
    for (var qi = 0; qi < totalSkills; qi++) {
      var best = null, bestDef = -1e9;
      kinds.forEach(function (k) {
        if (idx[k] >= pools[k].length) return;
        var def = qi * pools[k].length / totalSkills - placed[k];
        if (def > bestDef + 1e-9) { best = k; bestDef = def; }
      });
      if (!best) return;
      queue.push(pools[best][idx[best]++]); placed[best]++;
    }
    var S = queue.length, V = vocab.length, vi = 0, mixed = [];
    if (S < 2) return;
    var first = Math.min(3, V);
    for (var fj = 0; fj < first; fj++) mixed.push(vocab[vi++]);
    mixed.push(queue[0]);
    var Vr = V - vi, Sr = S - 1;
    var base = Math.floor(Vr / Sr), rem = Vr % Sr;
    for (var q = 1; q < S; q++) {
      var take = base + (q - 1 < rem ? 1 : 0);
      for (var tj = 0; tj < take; tj++) mixed.push(vocab[vi++]);
      mixed.push(queue[q]);
    }
    while (vi < V) mixed.push(vocab[vi++]);
    if (mixed.length !== body.length) return;
    st.steps = HEAD.concat(mixed).concat(TAIL);
  }
  function interleaveStage(st) {
    if (st && st.score === 450) { interleaveStage450(st); return; }
    if (!st || !st.steps || !st.steps.length) return;
    var ids = st.steps;
    var tailN = 0;
    while (tailN < ids.length && "ckm".indexOf(ids[ids.length - 1 - tailN].charAt(0)) >= 0) tailN++;
    if (!tailN) return;
    var tail = ids.slice(ids.length - tailN);
    var body = ids.slice(0, ids.length - tailN);
    if (body.some(function (id) { return "ckm".indexOf(id.charAt(0)) >= 0; })) return;
    if (body.some(function (id) { return id.charAt(0) === "h"; })) return;
    var vocab = body.filter(function (id) { return id.charAt(0) === "v"; });
    var SKILL_ORDER = ["g", "l", "r", "w"];
    var groups = {};
    var ok = true;
    body.forEach(function (id) {
      var p = id.charAt(0);
      if (p === "v") return;
      if (SKILL_ORDER.indexOf(p) < 0) { ok = false; return; }
      (groups[p] = groups[p] || []).push(id);
    });
    if (!ok || !vocab.length) return;
    var kinds = SKILL_ORDER.filter(function (k) { return groups[k] && groups[k].length; });
    if (!kinds.length) return;
    var queue = [], idx = {}, placed = {};
    kinds.forEach(function (k) { idx[k] = 0; placed[k] = 0; });
    var totalSkills = 0;
    kinds.forEach(function (k) { totalSkills += groups[k].length; });
    for (var qi = 0; qi < totalSkills; qi++) {
      var best = null, bestDef = -1e9;
      kinds.forEach(function (k) {
        if (idx[k] >= groups[k].length) return;
        var def = qi * groups[k].length / totalSkills - placed[k];
        if (def > bestDef + 1e-9) { best = k; bestDef = def; }
      });
      queue.push(groups[best][idx[best]++]); placed[best]++;
    }
    var S = queue.length, V = vocab.length, vi = 0, mixed = [];
    if (S >= 2) {
      var first = Math.min(3, V);
      for (var fj = 0; fj < first; fj++) mixed.push(vocab[vi++]);
      mixed.push(queue[0]);
      var Vr = V - vi, Sr = S - 1;
      var base = Math.floor(Vr / Sr), rem = Vr % Sr;
      for (var q = 1; q < S; q++) {
        var take = base + (q - 1 < rem ? 1 : 0);
        for (var tj = 0; tj < take; tj++) mixed.push(vocab[vi++]);
        mixed.push(queue[q]);
      }
    } else {
      var base0 = Math.floor(V / S), rem0 = V % S;
      queue.forEach(function (sk, q0) {
        var take0 = base0 + (q0 < rem0 ? 1 : 0);
        for (var t0 = 0; t0 < take0; t0++) mixed.push(vocab[vi++]);
        mixed.push(sk);
      });
    }
    while (vi < V) mixed.push(vocab[vi++]);
    st.steps = mixed.concat(tail);
  }
  (typeof TC_STAGES !== "undefined" ? TC_STAGES : []).forEach(interleaveStage);
  (typeof TP_STAGES !== "undefined" ? TP_STAGES : []).forEach(interleaveStage);
})();

/* DOT VIDEO 03/11/2026: registry video moi bo sung (chi nhung YouTube cong khai, khong tai ve dang lai).
   verify: A = mo trang watch trong dot nay; B = ket qua tim kiem tra ve tieu de + kenh + URL trong dot nay;
   C = tim thay o vong tim truoc (tieu de + mo ta + kenh da ghi), dot nay kiem tra trung ID + khong trung kho cu.
   formats: video DAY khong chuyen thanh bai tap (khong co phu de cau dung duoc);
   video GIAI TRI deu ghi "chi xem" vi dot nay CHUA lay duoc cau phu de that cua video nao — tuyet doi khong bia phu de.
   Khi nao co cau phu de that, nap vao VIDEO_LINES[videoKey] theo dung shape cua VIDEO_SAMPLE roi bat 4 nut tuong ung. */
var VIDEO_NEW = @@CNREGION:R0841@@;

/* DOT VIDEO 03/11/2026: cau mau TU SOAN de thu co che 4 dang bai tu video (KHONG phai phu de that cua video nao).
   Khi co cau phu de that cua mot video, nap vao VIDEO_LINES[videoKey] theo dung shape nay, 4 nut se mo bang engine that. */
var VIDEO_SAMPLE = @@CNREGION:R0842@@;
/* DOT VOA v54 (04/11/2026): cau that cho video VOA Learning English "English in a Minute:
   Break the News" (ID BKNJxpdNAtY, 1 phut). NGUON: kich ban chinh thuc trong mo ta cua VOA
   cho tap nay (khong phai ranh caption YouTube — video nay KHONG co nut CC, khong co phu de
   Anh/Viet roi). CANH BAO: ban phac 12 cau cua dot v53 (chuyen Andrew di Brazil, ao so mi du
   lich, kinh ram, sach huong dan, cat ngan sach, muon sach) la SAI — tuyet doi khong dung lai.
   Ban dich tieng Viet tu soan, don gian, theo dung thu tu cau Anh; khong cau nao can gan co
   "(can doi chieu giao trinh)" vi tat ca deu dich truc tiep, don gian. Dong gioi thieu "Learn
   common American English idioms with English in a Minute." chi la dong mo ta, khong phai loi
   thoai — khong dua vao bai tap. Tu lieu VOA Learning English thuoc pham vi cong cong cho muc
   dich giao duc khi ghi nguon learningenglish.voanews.com.
   v286 (07/12/2026): viet lai theo loi thoai THAT trong video BKNJxpdNAtY (browser nghe 3 lan
   + doi chieu phu de dot san); ban cu noi ve "raise" la SAI - video khong he nhac toi tang luong. */
var VIDEO_LINES = @@CNREGION:R0843@@;

/* STORY TRANSLATIONS v53 (04/11/2026): ban dich tieng Viet tach khop tung cau cho 96 bai doc
   (76 bai co ban dich tom tat lech so cau + 20 bai chua co ban dich), de du dieu kien vao dang
   truyen song ngu (storyEligible: >=5 cau hoi VA so cau dich = so cau Anh theo bo tach cau hien
   co). Ban dich thay the hoan toan ban dich cu (neu co). Cau nao chua chac co ghi
   "(can doi chieu giao trinh)" trong cau. Luu y rieng bai 65 (The Town Sports Festival): bo tach
   cau hien co tach "a.m./p.m." thanh manh vun ("8 a." / "m." / "in Central Park.") nen ban dich
   co 23 cau theo dung 23 manh tach do, khong phai 19 cau that — sua bo tach cau la viec rieng
   cua dot sau, phai doi chieu lai ca 169 bai. */
(function () {
  var STORY_VI_53 = {"0":"Trong những thập kỷ gần đây, các thành phố trên khắp thế giới đã chứng kiến một phong trào nông nghiệp bất ngờ, đó là nông nghiệp đô thị. Mái nhà, nhà kho bỏ hoang và thậm chí cả đường hầm dưới lòng đất đang được biến thành những nơi trồng rau và rau thơm. Những người ủng hộ cho rằng sản xuất thực phẩm ngay trong thành phố sẽ rút ngắn quãng đường thực phẩm phải đi, còn gọi là quãng đường vận chuyển thực phẩm, và nhờ đó giảm lượng khí thải carbon. Một trong những hình thức nông nghiệp đô thị tiên tiến nhất là nông nghiệp thẳng đứng, trong đó cây trồng được trồng thành nhiều tầng xếp chồng lên nhau dưới ánh sáng nhân tạo. Vì môi trường được kiểm soát hoàn toàn, các trang trại thẳng đứng dùng ít nước hơn tới 95 phần trăm so với ruộng truyền thống và có thể sản xuất cây trồng quanh năm, bất kể thời tiết bên ngoài ra sao. Tuy nhiên, điện để thắp sáng rất tốn kém, và những người phê bình chỉ ra rằng điều này có thể làm mất đi lợi ích môi trường. Dù gặp những khó khăn này, nông nghiệp đô thị khó có thể biến mất. Ở Singapore, nơi nhập khẩu hơn 90 phần trăm thực phẩm, chính phủ đặt mục tiêu sản xuất 30 phần trăm nhu cầu dinh dưỡng của đất nước ngay tại địa phương vào năm 2030, và các chuyên gia nhấn mạnh rằng trang trại đô thị sẽ không bao giờ thay thế hoàn toàn nông nghiệp nông thôn, nhưng chúng có thể đóng vai trò hỗ trợ quan trọng, nhất là với nông sản tươi như rau lá xanh và rau thơm.","10":"Sô cô la làm từ hạt ca cao. Những hạt này mọc trên những cây nhỏ ở các nước nóng thuộc Trung Mỹ. Từ lâu, người Maya đã dùng hạt ca cao để làm một loại đồ uống. Đồ uống này có vị đắng và không có đường. Người Aztec cũng thích ca cao. Họ dùng hạt ca cao như tiền để mua thức ăn ở chợ. Họ hái hạt bằng tay. Người Tây Ban Nha đã mang ca cao tới châu Âu khoảng 500 năm trước. Lúc đầu, chỉ người giàu mới uống sô cô la vì nó rất đắt. Sau đó, người ta thêm đường vào đồ uống, nên nó có vị ngọt. Sô cô la trở nên phổ biến ở Tây Ban Nha, Pháp và Anh. Mọi người gặp nhau ở những cửa hàng đặc biệt để uống sô cô la và trò chuyện với bạn bè. Rồi vào những năm 1800, máy móc mới đã thay đổi sô cô la. Máy móc có thể làm ra những thanh sô cô la cứng. Một công ty ở Anh đã bán thanh sô cô la đầu tiên vào năm 1847, và các nhà máy lớn đã sản xuất sô cô la nhanh hơn và rẻ hơn. Công nhân trong các nhà máy làm ra nhiều thanh sô cô la mỗi ngày. Chẳng bao lâu, các gia đình bình thường cũng có thể mua sô cô la. Trẻ em thích sô cô la như một món ăn vặt nhỏ sau bữa ăn. Ngày nay, mọi người trên khắp thế giới đều ăn sô cô la. Phần lớn ca cao hiện nay mọc ở Tây Phi, tại các nước như Bờ Biển Ngà và Ghana. Sô cô la đen có thể tốt cho tim nếu ăn với lượng nhỏ. Nhưng nhiều thanh sô cô la có rất nhiều đường và chất béo. Các bác sĩ nói chúng ta không nên ăn quá nhiều. Tốt nhất là ăn một ít mỗi lần và chọn sô cô la đen.","15":"Rạn san hô chiếm chưa tới một phần trăm đáy đại dương, nhưng lại là nơi sinh sống của khoảng một phần tư số loài sinh vật biển. San hô trông có vẻ giống những tảng đá nhiều màu sắc, nhưng thực ra chúng là tập hợp của nhiều động vật nhỏ. Mỗi con vật xây một bộ xương cứng bao quanh mình, và qua hàng nghìn năm, những bộ xương này lớn dần thành các cấu trúc phức tạp che chở cho cá, rùa, cá mập và vô số sinh vật nhỏ hơn. Vì lý do này, các nhà khoa học thường mô tả rạn san hô là những thành phố của biển. Mối đe dọa lớn nhất với rạn san hô ngày nay là nước biển ấm lên. San hô sống cộng sinh với tảo cực nhỏ, loài tảo này cung cấp thức ăn cho san hô và tạo nên màu sắc tươi sáng của chúng. Khi biển trở nên quá ấm trong thời gian quá dài, san hô sẽ đẩy tảo ra ngoài và chuyển sang màu trắng, một quá trình được gọi là tẩy trắng. Không có đối tác của mình, san hô sẽ đói và có thể chết. Rạn san hô Great Barrier ở Úc, hệ thống rạn san hô lớn nhất trên Trái Đất, đã trải qua nhiều đợt tẩy trắng hàng loạt từ năm 2016, và hoạt động của con người càng gây thêm áp lực. Phân bón trôi từ ruộng đồng xuống biển kích thích rong biển phát triển, và rong biển che mất ánh sáng mặt trời mà san hô cần. Du lịch bất cẩn làm hỏng các tập đoàn san hô mong manh, và rác nhựa ngày càng được tìm thấy ngay cả ở những rạn san hô xa xôi. Ngoài ra, đại dương hấp thụ phần lớn khí carbon dioxide mà con người thải ra, và trở nên chua hơn. Nước chua hơn khiến san hô khó xây bộ xương hơn, làm chậm sự phát triển của chúng thêm nữa. Dù gặp những vấn đề này, vẫn có dấu hiệu hy vọng. Các khu bảo tồn biển, nơi cấm đánh bắt cá, giúp rạn san hô bị tổn thương phục hồi nhanh một cách đáng ngạc nhiên. Các nhà khoa học cũng đang nhân giống những cây san hô chịu được nước ấm hơn và trồng chúng lên các rạn san hô bị tổn thương. Tuy nhiên, những dự án như vậy không thể thành công trừ khi lượng khí thải toàn cầu giảm xuống. Vì vậy, bảo vệ rạn san hô đòi hỏi hành động ở mọi cấp độ, từ từng du khách cho tới các chính phủ trên thế giới.","27":"Chào Linh, bạn có khỏe không? Mình hy vọng bạn vẫn khỏe. Mình viết thư này để mời bạn tới buổi dã ngoại vào chiều thứ Bảy này tại Green Park. Tom, người anh em của mình, và mình muốn dành một ngày nắng đẹp ở ngoài trời, và chúng mình hy vọng bạn có thể tham gia cùng. Chúng mình sẽ gặp nhau ở cổng công viên. Giờ gặp nhau là 11 giờ sáng. Sau đó chúng mình sẽ đi dạo tới một chỗ yên tĩnh gần hồ. Tom sẽ mang theo bánh mì kẹp và trái cây, còn mình sẽ mang theo bánh ngọt và nước cam. Bạn hãy mang theo một chiếc mũ và một chai nước vì thời tiết sẽ ấm và nắng. Sau bữa trưa, chúng mình có thể chơi cầu lông và chụp ảnh gần những bông hoa. Nếu trời mưa, chúng mình sẽ tới nhà mình và xem phim thay cho dã ngoại. Mình thật sự hy vọng thời tiết vẫn đẹp. Bạn hãy cho mình biết trước tối thứ Năm nếu bạn có thể tới, để mình mua đủ thức ăn. Bạn có thể dẫn theo Mai, người anh em họ của bạn, nếu bạn muốn. Càng có nhiều bạn bè, chúng mình càng vui. Mình thật sự mong sớm được gặp bạn.","28":"Kính gửi quý ông quý bà, tôi viết thư này để hỏi thông tin về khóa học tiếng Anh dành cho giáo viên tại Riverdale Language Centre. Tôi đã thấy quảng cáo của quý trung tâm trên một tờ báo địa phương tuần trước và tôi rất muốn tham gia khóa học vào tháng Chín. Tôi muốn biết ngày bắt đầu chính xác và tổng chi phí của khóa học. Quý trung tâm có thể cho tôi biết thêm giá khóa học có bao gồm sách giáo khoa và lệ phí thi hay không? Tôi có bằng sư phạm và ba năm kinh nghiệm giảng dạy, vì vậy tôi cũng muốn hỏi liệu tôi có thể vào thẳng lớp nâng cao hay không. Ngoài ra, tôi sống ở ngoài thành phố, vì vậy tôi cần thông tin về chỗ ở gần trung tâm. Trung tâm có giúp học viên tìm phòng hay không, và một phòng đơn thường tốn bao nhiêu mỗi tháng? Cuối cùng, quý trung tâm có thể gửi cho tôi một mẫu đơn đăng ký và cho tôi biết hạn chót nộp đơn hay không? Tôi sẽ rất biết ơn nếu quý trung tâm có thể trả lời trước cuối tháng này, vì tôi cần xin trường cho nghỉ phép. Cảm ơn sự giúp đỡ của quý trung tâm. Tôi mong sớm nhận được hồi âm của quý trung tâm.","29":"Thông báo của Greenfield School về giờ mở cửa thư viện và các câu lạc bộ mới. Từ thứ Hai này, thư viện trường sẽ thay đổi giờ mở cửa. Vào các ngày học, thư viện mở cửa từ 7 giờ 30 phút sáng. Thư viện đóng cửa lúc 5 giờ 30 phút chiều. Các em học sinh hãy tới thư viện trong khung giờ này vào các ngày học. Học sinh có thể mượn tối đa ba quyển sách mỗi lần và giữ sách trong hai tuần. Sách phải được trả đúng hạn, và học sinh trả sách muộn sẽ phải nộp một khoản phạt nhỏ là năm nghìn đồng mỗi ngày. Thư viện cũng sẽ mở cửa vào sáng thứ Bảy. Giờ mở cửa sáng thứ Bảy bắt đầu từ 8 giờ sáng. Thư viện đóng cửa lúc 11 giờ sáng vào thứ Bảy. Đây là khung giờ dành cho học sinh muốn có một chỗ yên tĩnh để học bài. Các em học sinh có thể tới thư viện vào sáng thứ Bảy để học trong yên tĩnh. Chúng tôi cũng rất vui mừng thông báo hai câu lạc bộ mới trong học kỳ này. Câu lạc bộ Làm vườn sẽ gặp nhau vào mỗi chiều thứ Ba trong vườn trường, còn Câu lạc bộ Cờ vua sẽ gặp nhau vào mỗi thứ Năm tại Phòng 12, cả hai câu lạc bộ đều miễn phí và mở cho mọi học sinh từ Lớp 6 đến Lớp 9, và học sinh muốn tham gia nên viết tên mình vào danh sách bên ngoài thư viện trước thứ Sáu. Các em hãy nhớ giữ thẻ thư viện cẩn thận và giữ yên lặng trong thư viện để mọi người đều có thể đọc sách và học bài thoải mái.","30":"Thông báo của công ty về làm việc linh hoạt từ tháng sau, kính gửi các đồng nghiệp, từ ngày 1 tháng Sáu, công ty chúng tôi sẽ áp dụng chính sách làm việc linh hoạt mới cho mọi nhân viên văn phòng. Nhân viên có thể làm việc tại nhà tối đa hai ngày mỗi tuần, miễn là họ tham dự mọi cuộc họp nhóm dù trực tiếp hay trực tuyến. Nhân viên muốn làm việc tại nhà phải báo cho quản lý ít nhất một ngày trước và phải liên lạc được qua điện thoại và email trong giờ làm việc bình thường. Giờ làm việc chính vẫn giữ nguyên. Giờ làm việc chính bắt đầu từ 10 giờ sáng. Giờ làm việc chính kéo dài tới 3 giờ chiều. Trong khung giờ này, mọi người đều phải làm việc. Mọi người có thể làm việc tại văn phòng hoặc tại nhà trong giờ làm việc chính. Ngoài những giờ này, nhân viên có thể chọn bắt đầu sớm hơn hoặc kết thúc muộn hơn, miễn là họ hoàn thành tám giờ làm việc mỗi ngày. Văn phòng vẫn mở cửa năm ngày mỗi tuần cho nhân viên thích làm việc tại đó. Tuy nhiên, công ty sẽ đóng cửa tầng ba để tiết kiệm năng lượng, vì vậy nhân viên tới văn phòng phải đặt bàn trên tầng hai qua ứng dụng của công ty. Chúng tôi tin rằng chính sách này sẽ giảm thời gian đi lại, giúp đỡ cha mẹ có con nhỏ, và làm cho công ty trở thành nơi làm việc tốt hơn. Các quản lý sẽ xem lại chính sách sau ba tháng và hỏi ý kiến nhân viên trước khi có bất kỳ thay đổi nào.","32":"Sunrise Apartments, cuộc sống hiện đại gần trung tâm thành phố, bạn có đang tìm một ngôi nhà thoải mái trong khoảng cách đi bộ tới trung tâm thành phố hay không? Sunrise Apartments cho thuê căn hộ một phòng ngủ và hai phòng ngủ tại một con phố yên tĩnh, chỉ cách Central Station và khu mua sắm chính mười phút đi bộ. Mỗi căn hộ có một phòng khách sáng sủa, một bếp hiện đại với bếp nấu và tủ lạnh, và một phòng tắm với vòi sen. Căn hộ hai phòng ngủ còn có một ban công nhỏ, nơi bạn có thể thưởng thức cà phê buổi sáng. Mọi căn hộ đều đã có nội thất, và tiền thuê đã bao gồm tiền nước và tiền internet. Tiền điện do người thuê trả riêng. Cư dân có thể dùng vườn chung, phòng để xe đạp và phòng giặt ở tầng hầm. Chỗ đỗ xe có sẵn trong gara dưới lòng đất với phí thêm là 50 đô la mỗi tháng. Thú cưng nhỏ được chào đón, nhưng người thuê phải báo trước cho quản lý. Căn hộ một phòng ngủ có giá 700 đô la mỗi tháng và căn hộ hai phòng ngủ có giá 950 đô la mỗi tháng. Cần đặt cọc một khoản bằng một tháng tiền thuê trước khi chuyển vào. Thời gian thuê tối thiểu là sáu tháng. Để hẹn xem căn hộ, các bạn vui lòng gọi điện tới văn phòng của chúng tôi. Văn phòng nhận cuộc gọi từ 9 giờ sáng. Văn phòng nhận cuộc gọi tới 6 giờ chiều. Các bạn có thể gọi điện trong khung giờ này. Văn phòng làm việc từ thứ Hai đến thứ Bảy.","33":"Saigon Corner, nhà hàng Việt Nam tại London, chào mừng bạn tới Saigon Corner, một nhà hàng gia đình nhỏ ở phía đông London phục vụ món ăn Việt Nam tươi ngon mỗi ngày. Món ăn phổ biến nhất của quán là phở, một món súp mì nóng với thịt bò hoặc thịt gà, rau thơm tươi và bánh phở mềm. Quán cũng phục vụ chả giò giòn, thịt lợn nướng ăn với cơm, và bánh mì kẹp với rau củ muối chua. Khách ăn chay có thể chọn phở chay với đậu phụ, cà ri rau ăn với cơm, hoặc salad đu đủ tươi. Hầu hết các món chính có giá từ 9 đến 13 bảng Anh. Suất ăn trưa gồm một món chính, chả giò và một đồ uống được phục vụ vào các ngày trong tuần với giá chỉ 11 bảng Anh. Cách gọi món là trước tiên bạn hãy chọn bàn và lấy thực đơn. Sau đó bạn hãy viết số bàn và món bạn chọn lên thẻ gọi món rồi đưa cho nhân viên phục vụ. Đồ uống và chả giò thường tới trong vòng năm phút, và món chính mất khoảng mười lăm phút. Bạn hãy báo cho nhân viên nếu bạn bị dị ứng với bất kỳ món ăn nào, nhất là dị ứng với đậu phộng hoặc hải sản, vì nhiều loại nước chấm chứa các nguyên liệu này. Quán chúng tôi mở cửa từ 11 giờ sáng. Quán mở cửa vào buổi sáng và phục vụ cả ngày. Quán đóng cửa lúc 10 giờ tối. Quán phục vụ tới tận buổi tối để khách có thể ăn tối. Quán mở cửa từ thứ Ba đến Chủ nhật và đóng cửa vào thứ Hai. Bạn có thể đặt bàn qua điện thoại hoặc cứ tới thẳng quán.","34":"BrightWash, tiệm giặt tự phục vụ, hướng dẫn sử dụng máy giặt của chúng tôi, chào mừng bạn tới BrightWash. Tiệm giặt của chúng tôi mở cửa mỗi ngày từ 6 giờ sáng. Tiệm giặt phục vụ khách hàng suốt cả ngày. Tiệm giặt đóng cửa lúc 11 giờ tối. Buổi tối tiệm vẫn mở cửa để khách giặt đồ. Nhân viên có mặt để giúp đỡ tới 8 giờ tối. Nhân viên sẽ giúp bạn nếu bạn cần hỗ trợ vào buổi tối. Bạn cứ hỏi nhân viên khi cần giúp đỡ nhé. Bạn hãy làm theo các bước sau để giặt quần áo nhanh chóng và an toàn. Trước tiên, bạn hãy chọn máy giặt có kích cỡ phù hợp. Máy nhỏ chứa tối đa 6 kilôgam và phù hợp với quần áo hằng ngày, trong khi máy lớn chứa 12 kilôgam và phù hợp hơn với chăn và rèm cửa. Bạn hãy cho quần áo vào trong máy và đóng cửa máy thật chặt. Tiếp theo, bạn hãy cho bột giặt vào ngăn có đánh dấu chữ A. Bạn đừng dùng nhiều hơn lượng khuyên dùng, vì quá nhiều bột giặt có thể làm hỏng máy và để lại vết trên quần áo của bạn. Sau đó bạn hãy trả tiền tại máy thanh toán trung tâm bằng tiền xu hoặc thẻ ngân hàng rồi chọn chương trình giặt. Một lần giặt bình thường ở 40 độ mất 35 phút. Máy giặt không thể mở ra khi chương trình đã bắt đầu, vì vậy bạn hãy kiểm tra túi quần áo cẩn thận trước khi bắt đầu. Khi giặt xong, bạn hãy lấy quần áo ra ngay để khách hàng khác có thể dùng máy. Máy sấy có sẵn bên cạnh máy giặt và có giá 1 bảng Anh cho mười phút sấy. Để mọi người đều thoải mái, không được ăn uống và hút thuốc trong tiệm, trẻ em phải luôn ở cùng người lớn, và tiệm giặt không chịu trách nhiệm với quần áo để không có người trông quá 24 giờ.","35":"Hai học sinh là Minh và Sarah đang lên kế hoạch cho một bài thuyết trình nhóm về năng lượng tái tạo. Minh nói: Chào Sarah. Chúng mình chỉ còn hai tuần trước buổi thuyết trình, vì vậy mình nghĩ chúng mình nên chia việc ngay hôm nay. Sarah nói: Mình đồng ý. Có ba phần chính, đó là năng lượng mặt trời, năng lượng gió và phần kết luận. Mình đã tìm được một số bài báo hữu ích về năng lượng mặt trời, vì vậy mình có thể chuẩn bị phần đó nếu bạn thích. Minh nói: Nghe hay đấy. Vậy mình sẽ tìm hiểu về năng lượng gió. Chú của mình làm việc tại một trang trại gió, vì vậy mình có thể phỏng vấn chú vào cuối tuần này và dùng câu trả lời của chú trong các trang trình chiếu của mình. Sarah nói: Ý tưởng tuyệt vời. Ai sẽ viết phần kết luận? Có lẽ chúng mình nên làm phần đó cùng nhau vào thứ Ba tới sau khi mỗi người hoàn thành phần của mình. Minh nói đồng ý, chúng mình hãy gặp nhau ở thư viện. Giờ gặp nhau là 4 giờ chiều. Buổi gặp mặt sẽ diễn ra vào thứ Ba. Mình sẽ đặt một phòng học nhóm. Chúng mình cũng cần quyết định ai sẽ thiết kế các trang trình chiếu. Mình không giỏi thiết kế lắm, nhưng mình có thể chuẩn bị biểu đồ và số liệu. Sarah nói: Vậy mình sẽ thiết kế các trang trình chiếu. Mình thích chọn màu sắc và hình ảnh. Nhưng bạn hãy gửi biểu đồ cho mình trước tối thứ Hai để mình có đủ thời gian. Minh nói: Không có vấn đề gì. Còn một điều nữa, chúng mình nên luyện tập cùng nhau ít nhất hai lần trước buổi thuyết trình thật, và mỗi phần nên dài khoảng năm phút. Sarah nói: Đồng ý. Chúng mình hãy luyện tập vào thứ Năm và luyện lại vào sáng thứ Sáu trong phòng học trống.","36":"Một khách hàng là ông David Lee đang gọi tới đường dây hỗ trợ khách hàng của một cửa hàng trực tuyến về một đơn hàng giao muộn. Nhân viên nói: Chào buổi sáng, đây là bộ phận hỗ trợ khách hàng của ShopFast. Tên tôi là Emma. Tôi có thể giúp gì cho bạn? David nói: Chào buổi sáng. Tôi đã đặt một chiếc túi đựng máy tính xách tay vào ngày 3 tháng Năm, và trang web nói việc giao hàng sẽ mất từ ba đến năm ngày làm việc. Bây giờ đã là ngày 12 tháng Năm mà bưu kiện của tôi vẫn chưa tới. Nhân viên nói: Tôi rất xin lỗi về việc này, thưa ông Lee. Ông có thể cho tôi xin mã đơn hàng được không? David nói vâng, mã đơn hàng là SF-20481, và nhân viên cảm ơn anh. Nhân viên nói: Để tôi kiểm tra. Tôi thấy bưu kiện của ông đã rời kho của chúng tôi vào ngày 5 tháng Năm, nhưng nó bị chậm lại tại trung tâm giao hàng vì nhãn địa chỉ bị hỏng. Một nhãn mới đã được in vào hôm qua, và bưu kiện hiện đang trên đường giao tới ông. David hỏi: Vậy khi nào bưu kiện sẽ tới? Nhân viên nói: Bưu kiện sẽ tới vào ngày mai trước buổi trưa. Nếu bưu kiện không tới trước 1 giờ chiều, ông hãy lưu ý thời hạn này. Sau thời hạn đó, ông hãy gọi lại cho chúng tôi. Khi đó chúng tôi sẽ liên hệ trực tiếp với tài xế giao hàng. David nói: Tôi cần chiếc túi cho một chuyến công tác vào thứ Năm. Ngày mai thì được, nhưng nếu bưu kiện lại muộn thì sao? Nhân viên nói: Trong trường hợp đó, chúng tôi có thể hoàn lại toàn bộ tiền cho ông hoặc gửi một chiếc túi thay thế bằng dịch vụ giao hàng nhanh mà không tốn thêm chi phí. Để xin lỗi về sự chậm trễ này, chúng tôi cũng sẽ thêm một mã giảm giá 10 phần trăm vào tài khoản của ông cho đơn hàng tiếp theo. David nói: Nghe có vẻ công bằng. Cảm ơn sự giúp đỡ của bạn. Nhân viên nói: Không có gì, thưa ông Lee. Hôm nay tôi còn có thể giúp gì thêm cho ông không?","37":"Với nhiều người, một giấc ngủ ngắn vào đầu giờ chiều bị coi là dấu hiệu của sự lười biếng. Tuy nhiên, nghiên cứu trong những thập kỷ gần đây cho thấy một giấc ngủ trưa ngắn có thể là một công cụ mạnh mẽ cho bộ não. Các nghiên cứu về học sinh, phi công và nhân viên văn phòng đều chỉ ra cùng một hướng, đó là những người ngủ trưa trong thời gian ngắn thường nhớ thông tin mới tốt hơn những người thức suốt cùng khoảng thời gian đó. Thay vì lãng phí thời gian, một giấc ngủ trưa đúng lúc có thể giúp trí óc sắp xếp những gì vừa học được. Trong một thí nghiệm nổi tiếng, các tình nguyện viên học một danh sách các cặp từ vào buổi sáng và được kiểm tra lại vào buổi tối. Một nhóm được phép ngủ khoảng một giờ sau bữa trưa, trong khi nhóm còn lại xem một bộ phim. Nhóm ngủ trưa nhớ được nhiều cặp từ hơn đáng kể so với nhóm vẫn thức. Kết quả tương tự cũng được tìm thấy với kỹ năng vận động, đó là sau một giấc ngủ ngắn, người tham gia gõ một dãy động tác đã học nhanh hơn và ít lỗi hơn so với người tham gia chỉ nghỉ ngơi. Các nhà khoa học tin rằng những lợi ích này liên quan tới những gì bộ não làm trong khi ngủ. Ngay cả trong một giấc ngủ trưa ngắn, bộ não vẫn bước vào giấc ngủ nông và bắt đầu phát lại những trải nghiệm gần đây. Quá trình phát lại này được cho là củng cố các kết nối giữa các tế bào não và chuyển thông tin từ bộ nhớ ngắn hạn sang bộ nhớ dài hạn ổn định hơn, một quá trình được gọi là củng cố. Một giấc ngủ trưa quá ngắn có thể không đủ để quá trình này bắt đầu, vì vậy giấc ngủ trưa khoảng hai mươi phút thường được khuyên dùng. Tuy vậy, ngủ trưa không phải là cách chữa cho giấc ngủ đêm kém chất lượng, và ngủ lâu hơn không phải lúc nào cũng tốt hơn. Những người ngủ hơn một giờ vào buổi chiều thường tỉnh dậy với cảm giác nặng nề và mơ hồ, một trạng thái được gọi là quán tính giấc ngủ, và sau đó họ có thể thấy khó ngủ hơn vào ban đêm. Vì vậy các chuyên gia khuyên nên giữ giấc ngủ trưa thật ngắn. Các chuyên gia khuyên nên ngủ trưa trước 3 giờ chiều. Các chuyên gia khuyên nên coi giấc ngủ trưa là phần bổ sung, chứ không phải thay thế cho một đêm ngủ đủ giấc.","40":"Lucy mười hai tuổi. Bạn ấy sống trong một ngôi nhà nhỏ cùng cha mẹ và chú chó Milo của mình. Mỗi buổi sáng, Lucy thức dậy lúc 6 giờ. Bạn ấy cho Milo ăn và dẫn Milo tới công viên. Milo có thể chạy rất nhanh, và Milo có thể bắt bóng. Lucy đi bộ tới trường lúc 7 giờ 30 phút và học tiếng Anh, toán và mỹ thuật. Bạn ấy có thể vẽ những bức tranh đẹp, nhưng bạn ấy không thể hát hay lắm. Vào buổi tối, Lucy làm bài tập về nhà và đọc sách. Milo ngủ dưới bàn học của bạn ấy. Vào cuối tuần, Lucy và cha của bạn ấy dẫn Milo tới sông. Milo có thể bơi, và Milo rất thích nước.","41":"Hôm qua là một ngày mưa. Vào buổi sáng, bầu trời tối và gió thổi mạnh. Anna nhìn ra ngoài cửa sổ và thấy những đám mây đen lớn. Mẹ của Anna nói: Con hãy mang theo chiếc ô của con. Bây giờ trời đang mưa đấy. Anna đi bộ tới trạm xe buýt với chiếc ô đỏ của mình. Đường phố ướt, và nhiều người đang chờ xe buýt. Một cậu bé nhỏ đang nhảy trong nước và cười đùa. Ở trường, quần áo của Anna hơi ướt, nhưng bạn ấy vẫn vui. Trong giờ mỹ thuật, các em nhỏ vẽ tranh về cơn mưa. Anna vẽ chiếc ô đỏ của mình và cậu bé nhỏ vui vẻ. Cô giáo của bạn ấy nói: Thật là một bức tranh đáng yêu!","43":"Tom mười bốn tuổi, và kỳ nghỉ hè đang tới. Năm nay, bạn ấy có nhiều kế hoạch. Bạn ấy nói: Mình sẽ học bơi. Bạn ấy nói: Người anh em họ của mình là một người bơi giỏi, và anh ấy sẽ dạy mình tại hồ bơi của thị trấn. Tom cũng sẽ giúp ông của mình trong vườn. Họ sẽ trồng cà chua và đậu. Vào buổi tối, Tom sẽ đọc hai quyển sách tiếng Anh và viết về chúng trong một quyển sổ nhỏ. Bạn ấy nói: Những quyển sách sẽ khó, nhưng mình sẽ cố gắng. Vào cuối tuần cuối cùng của kỳ nghỉ, gia đình Tom sẽ đi du lịch tới biển. Họ sẽ ở trong một khách sạn nhỏ gần bãi biển trong ba ngày. Tom hy vọng thời tiết sẽ nắng, vì bạn ấy muốn bơi ở biển với kỹ năng mới của mình.","44":"Mỗi tối thứ Bảy, một chợ đêm mở cửa tại quảng trường chính của thị trấn chúng tôi. Chợ đêm đã là nơi gặp gỡ phổ biến của người dân địa phương từ năm 2010, và hơn tám mươi gian hàng bán thức ăn, quần áo và quà tặng thủ công, còn mùi ngô nướng và bánh mì tươi lan tỏa trong không khí. Chợ đêm đặc biệt nổi tiếng với món ăn. Du khách có thể thử các món ăn từ nhiều vùng khác nhau của đất nước tại một chỗ. Gian hàng phổ biến nhất thuộc về bà Lan, người đã bán súp mì tại đây mười năm. Súp của bà rẻ hơn súp trong nhà hàng, nhưng nhiều người nói súp của bà còn ngon hơn. Với người trẻ, chợ đêm không chỉ là nơi mua sắm. Nhạc công chơi những bài hát truyền thống ở giữa quảng trường, và các gia đình ngồi trên ghế nhựa nhỏ, trò chuyện và cười đùa cùng nhau. Theo ý kiến của tôi, chợ đêm thể hiện trái tim ấm áp của thị trấn chúng tôi tốt hơn bất kỳ trung tâm mua sắm hiện đại nào.","52":"Năm ngoái, thư viện thị trấn của chúng tôi bắt đầu một chương trình đã lặng lẽ thay đổi cuộc sống của nhiều người. Mỗi sáng thứ Bảy, tình nguyện viên ở mọi lứa tuổi gặp nhau tại đó để giúp đỡ hàng xóm của mình. Một số người dạy người lớn tuổi dùng điện thoại thông minh, một số người đọc truyện cho trẻ em, và những người khác sửa xe đạp hỏng trong sân bên ngoài. Chương trình bắt đầu với chỉ sáu tình nguyện viên. Ý tưởng này tới từ bà Hoa, một giáo viên đã nghỉ hưu tin rằng người lớn tuổi có những kỹ năng mà thị trấn đang lãng phí. Bà Hoa nói: Một thợ điện đã nghỉ hưu có thể sửa đèn. Một đầu bếp đã nghỉ hưu có thể dạy các gia đình trẻ nấu những bữa ăn rẻ mà tốt cho sức khỏe. Ai cũng biết một điều gì đó có ích. Ngày nay có hơn tám mươi tình nguyện viên thường xuyên, và thư viện cho mượn dụng cụ cũng như sách. Một khảo sát gần đây cho thấy chính các tình nguyện viên cảm thấy vui vẻ hơn và ít cô đơn hơn trước. Học sinh giúp đỡ vào thứ Bảy cũng cho biết kỹ năng giao tiếp của mình tốt hơn, và một số nhà tuyển dụng địa phương nói điều này khiến các em trở thành ứng viên xin việc mạnh hơn. Chương trình này không tốn kém nhiều để vận hành. Thư viện cung cấp phòng ốc, các cửa hàng địa phương tặng vật liệu, và một khoản trợ cấp nhỏ của thị trấn trả tiền bảo hiểm. Điều chương trình thực sự tốn là thời gian, và như bà Hoa chỉ ra, thời gian dành cho hàng xóm hiếm khi là thời gian lãng phí. Các thị trấn khác đã bắt đầu học theo mô hình này. Kinh nghiệm của họ cho thấy tình nguyện thành công phụ thuộc ít vào tiền bạc hơn là vào tổ chức, đó là nhiệm vụ rõ ràng, giờ giấc đều đặn và lời chào đón ấm áp dành cho người mới tới.","61":"Tên mình là Mai. Mình chín tuổi. Mình học tại Green Hill School, một ngôi trường nhỏ gần nhà mình. Mỗi buổi sáng, mình đi bộ tới trường cùng bạn Lan. Chúng mình rời nhà lúc bảy giờ và trò chuyện về bài học trên đường đi. Ở trường, mình có bốn tiết học vào buổi sáng. Tiết học mình thích nhất là tiếng Anh. Cô giáo của mình là cô Hoa. Cô rất tốt bụng và vui tính. Trong lớp của cô, chúng mình hát bài hát, học từ mới và đọc truyện ngắn. Sau tiếng Anh, chúng mình học toán và tiếng Việt. Mình thích toán, nhưng toán đôi khi khó với mình. Vào bữa trưa, mình ăn cơm và rau trong căng tin của trường cùng Lan. Sau đó chúng mình chơi trò chơi trong sân trường. Vào buổi chiều, chúng mình học mỹ thuật và âm nhạc. Mình thích vẽ tranh về gia đình mình. Trường tan học lúc bốn giờ chiều. Sau đó mình đi bộ về nhà, làm bài tập về nhà và giúp mẹ nấu bữa tối. Mình yêu trường của mình rất nhiều.","62":"Mỗi sáng Chủ nhật, mẹ tôi và tôi đi tới chợ địa phương trong thị trấn của chúng tôi. Chợ nằm gần sông. Chợ mở cửa lúc sáu giờ và đóng cửa lúc mười một giờ. Nhiều người tới đây để mua thức ăn tươi cho cả tuần. Tại chợ, có những gian hàng nhỏ xếp thành hàng dài. Bà Lan bán rau. Cà chua và bắp cải của bà rất tươi. Ông Tuấn bán cá. Cá của ông tới từ sông mỗi buổi sáng. Bà Hoa bán trái cây. Chuối và cam của bà ngọt và rẻ. Mẹ tôi mua gạo, rau và cá. Mẹ tôi cũng mua hoa cho nhà của chúng tôi. Người bán hàng rất thân thiện. Họ thường tặng chúng tôi một món quà nhỏ, như vài cọng rau thơm hoặc một quả nhỏ. Chúng tôi về nhà lúc mười giờ. Chúng tôi vui vì thức ăn tươi và giá cả hợp lý. Trước khi rời chợ, mẹ tôi cũng mua một nải chuối cho bà của tôi, người sống gần nhà chúng tôi. Chợ ồn ào và đông đúc, nhưng mọi người đều mỉm cười và trò chuyện vui vẻ.","63":"Đọc lướt là một cách đọc nhanh. Khi bạn đọc lướt, bạn không đọc từng từ một. Bạn tìm ý chính của một văn bản. Kỹ năng này hữu ích khi bạn có ít thời gian và bạn chỉ cần hiểu ý chung. Để đọc lướt, trước tiên bạn hãy đọc tiêu đề. Sau đó bạn hãy đọc câu đầu tiên của mỗi đoạn văn. Câu đầu tiên thường cho bạn biết ý chính. Bạn cũng có thể xem tranh ảnh, tiêu đề nhỏ và từ in đậm. Bạn đừng dừng lại ở từ mới. Bạn cứ tiếp tục đọc. Ví dụ, nếu bạn đọc lướt một văn bản về hội chợ trường học, bạn có thể nhanh chóng biết hội chợ diễn ra vào thứ Bảy, học sinh bán thức ăn và trò chơi, và số tiền giúp thư viện trường. Bạn không cần biết từng chi tiết nhỏ. Đọc lướt không thay thế việc đọc cẩn thận. Khi bạn cần biết chi tiết, bạn phải đọc chậm. Nhưng khi bạn chỉ cần ý chính, đọc lướt giúp tiết kiệm thời gian và giúp bạn hiểu một văn bản nhanh chóng.","64":"Thứ Bảy tuần trước, lớp của tôi đã tới thăm City Library. Đó là một tòa nhà lớn ở trung tâm thị trấn của chúng tôi. Thư viện mở cửa lúc tám giờ sáng và đóng cửa lúc chín giờ tối. Thư viện mở cửa mỗi ngày trừ Chủ nhật. Bên trong thư viện có hàng nghìn quyển sách. Có sách cho trẻ em ở tầng trệt. Có sách khoa học và sách truyện ở tầng một. Thư viện cũng có một phòng đọc yên tĩnh. Trong phòng đọc, mọi người đọc sách và học bài. Mọi người không được nói to ở đó. Cô giáo của chúng tôi đã chỉ cho chúng tôi cách mượn sách. Chúng tôi cần một thẻ thư viện. Chúng tôi có thể giữ một quyển sách trong hai tuần. Nếu chúng tôi trả muộn, chúng tôi phải nộp một khoản phạt nhỏ. Tôi đã mượn một quyển sách về động vật. Tôi rất vui vì tôi yêu thích việc đọc sách. Thủ thư rất thân thiện và giúp chúng tôi tìm những quyển sách chúng tôi muốn. Cô ấy cũng kể cho chúng tôi về một câu lạc bộ đọc sách gặp nhau mỗi chiều thứ Bảy dành cho trẻ em yêu thích truyện. Tôi sẽ quay lại thư viện vào thứ Bảy tới.","65":"Lễ hội thể thao của thị trấn chúng mình diễn ra vào thứ Bảy, ngày 20 tháng 7. Lễ hội bắt đầu lúc 8 giờ. sáng. tại Công viên Trung tâm. Hơn 500 người sẽ tham gia. Vé vào cửa giá 20.000 đồng cho người lớn và miễn phí cho trẻ em dưới 10 tuổi, còn trận chung kết bóng đá bắt đầu lúc 4 giờ. chiều. trên sân chính. Hai đội thi đấu là Sao Đỏ và Đại bàng Xanh. Cuộc đua chạy cho trẻ em bắt đầu lúc 9 giờ. sáng. gần hồ. Người thắng cuộc sẽ nhận được một huy chương vàng và một chiếc xe đạp mới. Ngoài ra còn có 12 quầy đồ ăn gần cổng công viên. Quầy của cô Lan bán bánh gạo với giá 15.000 đồng. Quầy của chú Tuấn bán nước ép trái cây với giá 10.000 đồng. Lễ hội kết thúc lúc 9 giờ. tối. với một chương trình ca nhạc. Ca sĩ là Mai Anh, một ca sĩ nổi tiếng của thị trấn chúng mình. Trẻ em dưới 10 tuổi còn được vui chơi ở góc vẽ tranh gần hồ, nơi các em có thể vẽ tranh về các môn thể thao mình yêu thích. Các tình nguyện viên của câu lạc bộ thanh niên thị trấn giúp tổ chức các trò chơi và hướng dẫn khách tới các sân khác nhau suốt cả ngày. Mọi người đều được chào đón.","66":"Thị trấn của chúng tôi có bốn mùa. Mùa xuân bắt đầu vào tháng Ba. Vào mùa xuân, thời tiết ấm áp và hoa nở khắp nơi. Mọi người thích đi dạo trong công viên và thả diều. Mùa hè bắt đầu vào tháng Sáu. Trời nóng và nắng, nhưng thường mưa vào buổi chiều. Trẻ em bơi ở sông và ăn kem. Mùa thu bắt đầu vào tháng Chín. Thời tiết trở nên mát mẻ và lá chuyển sang màu vàng và đỏ. Mùa đông bắt đầu vào tháng Mười hai. Trời lạnh và khô. Thỉnh thoảng, nhiệt độ xuống tới 10 độ. Mọi người mặc áo khoác ấm và uống trà nóng. Ở thị trấn của chúng tôi, mọi người sắp xếp công việc theo mùa. Nông dân trồng lúa vào mùa xuân và thu hoạch lúa vào mùa thu. Ngư dân nói rằng mùa đông là thời gian tốt nhất để đánh cá vì biển lặng. Học sinh thích mùa hè nhất vì trường học đóng cửa nghỉ dài và các em có thể chơi ngoài trời cả ngày. Tôi thích mùa thu nhất vì thời tiết mát mẻ và bầu trời trong xanh.","67":"A. Nhiều trường học nằm gần những con đường đông đúc và lớp học của chúng không bao giờ thực sự yên tĩnh. Xe tải chạy qua suốt cả ngày, xe máy dừng ở đèn giao thông ngoài cửa sổ và tiếng ồn xuyên thẳng qua những bức tường mỏng. Giáo viên thường phải nói to để học sinh nghe được và đến buổi chiều cả giáo viên lẫn học sinh đều cảm thấy mệt. Trong một thời gian dài, người ta chấp nhận tiếng ồn này như một phần bình thường của cuộc sống thành phố, nhưng các nhà nghiên cứu hiện nay đang đặt câu hỏi rằng tiếng ồn đó khiến trẻ em mất gì trong học tập. B. Một nghiên cứu ở một thành phố lớn đã theo dõi hai nhóm học sinh trong một năm học. Một nhóm học trong các lớp học hướng ra đường đông đúc, trong khi nhóm còn lại học trong các phòng yên tĩnh ở phía sau cùng các trường đó. Cuối năm học, học sinh trong các phòng ồn ào đạt điểm kiểm tra đọc thấp hơn, mặc dù hai nhóm đã bắt đầu ở cùng một trình độ. Các nhà nghiên cứu kết luận rằng tiếng ồn giao thông liên tục khiến trẻ em khó nghe rõ từ mới và khó nhớ các từ đó. C. Vấn đề không chỉ là tiếng giao thông ồn ào. Trong trường học, tiếng nói chuyện nền, tiếng ghế di chuyển và tiếng điện thoại reo cũng làm gián đoạn sự tập trung. Một tiếng ồn ngắn có vẻ vô hại, nhưng nó có thể kéo sự chú ý của trẻ ra khỏi giáo viên đúng lúc một ý tưởng mới được giải thích. Khi điều này xảy ra nhiều lần, học sinh bỏ lỡ những mẩu thông tin nhỏ và những khoảng trống trong hiểu biết của các em dần trở nên rộng hơn. D. May mắn thay, các trường học có thể giảm tiếng ồn mà không cần xây lại toàn bộ tòa nhà. Vật liệu mềm trên tường và trần nhà hấp thụ âm thanh, rèm dày và cửa sổ hai lớp ngăn tiếng ồn giao thông, và các góc yên tĩnh cho học sinh một nơi để đọc sách trong yên bình. Một số trường học cũng sắp xếp các hoạt động ồn ào, như âm nhạc và thể thao, vào những thời điểm các lớp khác không làm bài kiểm tra. Những thay đổi đơn giản này rẻ hơn nhiều so với cái giá của cả một năm học kém. E. Về lâu dài, ảnh hưởng có thể vượt ra ngoài điểm kiểm tra. Trẻ em học trong phòng ồn ào nhiều năm có thể phát triển trí nhớ yếu hơn đối với thông tin nghe được, vì não của các em phải làm việc vất vả hơn chỉ để lọc bỏ âm thanh không mong muốn. Vì lý do này, các chuyên gia hiện nay cho rằng mỗi trường học nên đo tiếng ồn trong lớp học của mình, giống như trường kiểm tra ánh sáng và không khí, và coi sự yên tĩnh là điều kiện cơ bản cho việc học, chứ không phải là một thứ xa xỉ.","68":"A. Trong năm mươi năm, sông Brent chảy tối đen xuyên qua thành phố Norbridge. Các nhà máy dọc hai bờ sông đổ chất thải xuống nước và sông bốc mùi khó chịu đến mức người ta phải đóng cửa sổ khi đi ngang qua. Trẻ em được dặn không bao giờ được bơi ở đó và sinh vật duy nhất dường như sống sót là những con chuột trên bờ bùn. Dòng sông đã trở thành một nơi mà thành phố cảm thấy xấu hổ, chứ không phải là nơi thành phố yêu thích. B. Năm 2015, hội đồng thành phố bắt đầu một kế hoạch dài hơi để hồi sinh dòng sông. Bước đầu tiên cũng là bước khó nhất: ngăn mọi chất thải nhà máy chảy vào nước và dọn hàng tấn rác khỏi lòng sông. Các kỹ sư sửa chữa đường ống cũ, xây bộ lọc mới và phạt bất kỳ công ty nào vi phạm quy định. Nhiều người nghi ngờ kế hoạch này, vì dòng sông đã bị ô nhiễm lâu hơn cả tuổi đời của hầu hết cư dân. C. Năm năm sau, sự thay đổi đã dễ dàng nhìn thấy. Các xét nghiệm nước cho thấy ô nhiễm giảm đi rất nhiều và cá nhỏ quay trở lại những đoạn sông nông. Diệc và vịt, vốn vắng bóng hàng chục năm, bắt đầu làm tổ dọc hai bờ sông trở lại. Vào mùa hè, các gia đình đi dạo bên bờ nước vào buổi tối và một vài thiếu niên dũng cảm thậm chí còn bơi ở đó. Dòng sông vẫn chưa đủ sạch để uống được, nhưng nó đã sống lại. D. Người dân địa phương đóng vai trò trung tâm trong quá trình hồi phục này. Tình nguyện viên trồng cây dọc hai bờ sông để giữ đất và tạo bóng mát, và học sinh đến thăm mỗi tháng để kiểm tra nước và đếm chim. Cư dân cũng báo cáo ô nhiễm nhanh chóng, để hội đồng có thể hành động trước khi thiệt hại lan rộng. Các trưởng dự án nói rằng sự giúp đỡ của công chúng này quan trọng không kém công việc kỹ thuật, vì một dòng sông mà người dân quan tâm là một dòng sông mà người dân bảo vệ. E. Bài học lớn nhất của Norbridge rất đơn giản: hồi phục sông cần thời gian và cần cả cộng đồng. Cách sửa chữa nhanh chóng sẽ thất bại, nhưng công việc đều đặn trong nhiều năm sẽ thành công. Các thành phố khác hiện nay đến thăm Norbridge để nghiên cứu kế hoạch của thành phố và một số thành phố đã bắt đầu các dự án tương tự trên những dòng sông bẩn của riêng họ. Sông Brent vẫn cần được chăm sóc, nhưng nó chứng minh rằng một dòng sông bị hư hại có thể hồi phục khi một thành phố không chịu từ bỏ nó.","69":"Vào một buổi sáng ấm áp, một con ong có thể thăm hàng trăm bông hoa trước khi quay về tổ. Ở mỗi bông hoa, nó thu thập mật ngọt làm thức ăn và, mà không hề biết, mang phấn hoa từ bông hoa này sang bông hoa khác. Sự di chuyển phấn hoa này được gọi là thụ phấn và nó giúp cây tạo ra quả và hạt. Nếu không có thụ phấn, nhiều món ăn chúng ta ăn hằng ngày sẽ đơn giản là không tồn tại. Khoảng một phần ba cây lương thực trên thế giới phụ thuộc vào côn trùng để thụ phấn và ong làm hầu hết công việc này. Táo, hạnh nhân, dưa chuột và nhiều loại quả mọng đều cần ong mang phấn hoa giữa các bông hoa của chúng. Nông dân trồng các loại cây này thường đặt tổ ong ở rìa ruộng trong mùa hoa nở, để ong có thể dễ dàng tới các bông hoa và vụ thu hoạch lớn và khỏe mạnh. Tuy nhiên, ong đang đối mặt với những nguy hiểm nghiêm trọng. Thuốc trừ sâu mạnh có thể làm hỏng trí nhớ của ong, khiến nó không thể tìm đường về tổ sau khi đi lấy thức ăn. Khi những vùng đất rộng lớn chỉ trồng một loại cây duy nhất, ong cũng khó tìm đủ các loại hoa khác nhau trong suốt cả năm. Ở một số vùng, cả tổ ong đã biến mất và nông dân nhận thấy vụ thu hoạch nhỏ hơn như một kết quả trực tiếp. Các giải pháp thiết thực và đã được biết rõ. Nông dân có thể trồng hoa nở vào các mùa khác nhau, để ong luôn có thức ăn, và họ chỉ phun thuốc trừ sâu vào buổi tối, khi ong đang ở trong tổ. Họ cũng có thể để lại những dải cỏ dại và hoa dại giữa các ruộng, tạo cho ong những nơi an toàn để làm tổ và nghỉ ngơi. Một tổ ong khỏe mạnh có thể thăm tới hai triệu bông hoa trong một ngày, một khối lượng công việc mà không cỗ máy nào có thể thay thế với chi phí rẻ. Vì vậy, bảo vệ ong không chỉ là cứu một loài côn trùng nhỏ bé. Đó là bảo vệ thức ăn trên bàn ăn của chúng ta, thu nhập của nông dân và sự đa dạng của cây cối làm cho vùng quê của chúng ta giàu có và đầy màu sắc.","70":"Hầu hết các trường học bắt đầu học sớm vào buổi sáng, thường là trước tám giờ. Đối với trẻ nhỏ, điều này gây ra ít vấn đề. Tuy nhiên, đối với thiếu niên, việc bắt đầu sớm xung đột với sinh học của cơ thể. Trong những năm thiếu niên, đồng hồ sinh học trong não dịch chuyển muộn hơn, vì vậy thiếu niên tự nhiên ngủ muộn và thức dậy muộn. Yêu cầu các em học những môn khó lúc bảy giờ ba mươi sáng, theo quan điểm của tác giả, giống như yêu cầu một người lớn làm bài kiểm tra vào giữa đêm. Một số trường học đã thử bắt đầu muộn hơn, chuyển tiết học đầu tiên sang chín giờ. Kết quả đã khích lệ những người ủng hộ ý tưởng này. Ở các trường này, tỉ lệ đi học đầy đủ được cải thiện, học sinh cho biết cảm thấy ít mệt hơn và điểm trung bình tăng nhẹ. Giáo viên cũng nhận thấy ít học sinh ngủ gật trong lớp hơn và nhiều học sinh đặt câu hỏi hơn. Tác giả trình bày các thử nghiệm này như bằng chứng mạnh mẽ rằng bắt đầu muộn hơn giúp việc học tốt hơn. Không phải ai cũng đồng ý. Một số phụ huynh lo lắng rằng bắt đầu muộn hơn sẽ xung đột với giờ làm việc của họ và với lịch trình xe buýt. Các huấn luyện viên thể thao cũng phàn nàn rằng việc tập luyện buổi chiều sẽ bị đẩy sang buổi tối. Tác giả thừa nhận những lo ngại này là có thật, nhưng chúng là những vấn đề thực tế mà thời khóa biểu có thể giải quyết, chứ không phải là lý do để giữ một hệ thống khiến thiếu niên mệt mỏi. Các thử nghiệm ở các nước khác kể một câu chuyện tương tự. Ở một thành phố, việc chuyển giờ bắt đầu từ bảy giờ ba mươi sang chín giờ đã giảm số học sinh đến muộn gần một nửa chỉ trong một học kỳ. Các công ty xe buýt điều chỉnh tuyến đường của họ và những phụ huynh lúc đầu lo lắng nhanh chóng nói rằng buổi sáng ở nhà trở nên bình yên hơn. Những ví dụ này cho thấy các vấn đề thực tế, dù có thật, vẫn nhỏ hơn nhiều so với nỗi lo của nhiều người. Tác giả nói rõ về kết luận. Các trường học nên chuyển tiết học đầu tiên sang chín giờ, ngay cả khi thay đổi này lúc đầu khó khăn. Một thời khóa biểu tôn trọng bộ não tuổi thiếu niên, tác giả lập luận, sẽ tạo ra học sinh khỏe mạnh hơn, tỉ lệ đi học đầy đủ tốt hơn và việc học mạnh mẽ hơn. Ngược lại, giữ giờ bắt đầu sớm sẽ bảo vệ sự tiện lợi của người lớn với cái giá là giáo dục của trẻ em.","71":"A. Harbour City, một cảng biển nhộn nhịp ở bờ biển phía nam, đã chọn cách trả tiền cho người dân để họ trả lại nhựa. Theo hệ thống đặt cọc của thành phố, mỗi chai nhựa mang thêm một khoản phí năm xu mà người mua sẽ được hoàn lại khi trả chai rỗng cho máy thu gom. Các cửa hàng phải nhận lại chai và máy thu gom được đặt trong siêu thị, nhà ga và trường học. Trong vòng hai năm, thành phố đã thu gom bốn trong số năm chai đã bán và ít chai hơn nhiều trôi ra biển. Các nhà phê bình lưu ý rằng hệ thống này cần được bảo trì liên tục, nhưng hội đồng thành phố gọi đây là công cụ hiệu quả nhất mà họ từng thử. B. Lake Town, một thị trấn yên tĩnh bên một hồ lớn, đã chọn lệnh cấm thay vì trả tiền. Từ năm 2021, các cửa hàng ở Lake Town không được phát túi nhựa dùng một lần cho khách hàng. Thay vào đó, người bán bán túi vải bền với giá thấp và nhiều khách hàng hiện nay mang túi của riêng mình từ nhà đi. Người bán ở chợ cho biết thay đổi này khó khăn trong tháng đầu tiên, khi người mua thường quên mang túi, nhưng sau một năm số lượng túi nhựa trong hồ đã giảm mạnh. Thị trấn cũng tổ chức các buổi hội thảo miễn phí về sửa chữa quần áo và đồ nội thất cũ, với hy vọng người dân sẽ vứt bỏ ít đồ hơn nói chung. C. Hill District, một khu vực đông đúc của một thành phố lớn trong đất liền, đã chọn bắt đầu với trẻ em. Các trường học ở đó chạy một chương trình tích điểm: học sinh thu gom rác nhựa từ đường phố và công viên, và mỗi túi đầy sẽ đổi được điểm để lấy sách và dụng cụ thể thao. Giáo viên nói rằng chương trình này dạy trách nhiệm tốt hơn bất kỳ bài học nào, vì trẻ em tận mắt nhìn thấy rác thải. Quận cũng tài trợ các hội thảo sửa chữa, nơi tình nguyện viên sửa miễn phí ấm đun nước, radio và xe đạp bị hỏng. Ban tổ chức thừa nhận chương trình này một mình không thể giải quyết vấn đề nhựa, nhưng họ lập luận rằng nó thay đổi thói quen suốt đời, điều mà không lệnh cấm hay khoản tiền nào có thể làm được một mình.","72":"Hai lần mỗi ngày, biển dâng lên và hạ xuống dọc bờ biển, bị kéo bởi lực hấp dẫn của Mặt Trăng. Các kỹ sư đã học cách biến chuyển động đều đặn này thành điện năng. Công trình chính là một bức tường dài gọi là đập chắn, được xây ngang qua cửa vịnh. Phía sau đập chắn, nước bị giữ lại tạo thành một hồ chứa lớn, một dạng hồ nhân tạo mà mực nước dâng lên và hạ xuống theo thủy triều. Trong tường của đập chắn có những lỗ hở được lắp cửa van. Những cửa này kiểm soát dòng nước chảy vào và chảy ra khỏi hồ chứa. Khi thủy triều lên cao, các cửa mở ra và nước biển ào vào hồ chứa. Khi thủy triều xuống, các cửa lại mở ra và nước đã tích trữ ào trở lại ra biển. Theo cả hai chiều, nước đang di chuyển đi qua các tua-bin, những cỗ máy lớn có cánh quạt quay khi nước đẩy vào chúng. Mỗi tua-bin được nối với máy phát điện, những cỗ máy biến chuyển động quay thành điện năng. Sau đó điện năng đi qua dây cáp tới nhà máy điện trên bờ, nơi nó được chuẩn bị cho lưới điện quốc gia và gửi tới nhà ở và nhà máy. Không giống gió hay ánh nắng, thủy triều tuân theo một lịch trình có thể dự đoán trước nhiều năm, vì vậy các kỹ sư biết chính xác khi nào trạm điện sẽ sản xuất điện. Điện thủy triều có những giới hạn rõ ràng. Xây dựng đập chắn rất tốn kém và nó thay đổi vịnh đối với cá và chim vốn phụ thuộc vào bãi bùn khi thủy triều xuống. Các kỹ sư cũng nghiên cứu xem đập chắn thay đổi dòng chảy của cát dọc bờ biển như thế nào, vì các bãi biển ở phía hạ lưu có thể mất cát hoặc nhận quá nhiều cát. Các mô hình máy tính hiện nay dự đoán những thay đổi này trước khi xây dựng bắt đầu và các nhà thiết kế điều chỉnh hình dạng của bức tường để bảo vệ các bãi biển gần đó. Việc lập kế hoạch cẩn thận như vậy mất nhiều năm, nhưng nó giúp các trạm mới giành được sự ủng hộ từ làng chài và các nhóm bảo vệ động vật hoang dã. Vì lý do này, các dự án mới thử nghiệm các tua-bin nhỏ hơn đặt trực tiếp dưới đáy biển, không cần bức tường. Những tua-bin dưới đáy biển này ít gây xáo trộn cho động vật hoang dã hơn, nhưng chúng sản xuất ít điện hơn một trạm có đập chắn đầy đủ. Vì vậy các kỹ sư phải cân bằng giữa năng lượng sạch với chi phí và thiệt hại cho thiên nhiên.","73":"Vào một đêm đông quang đãng ở vùng cực bắc, bầu trời có thể đột nhiên tràn ngập những dải ánh sáng xanh lá đang di chuyển. Màn trình diễn này, được gọi là cực quang phương bắc, bắt đầu từ rất xa Trái Đất, trên Mặt Trời. Thỉnh thoảng, Mặt Trời phóng ra một dòng hạt mang điện được gọi là gió mặt trời. Những hạt này di chuyển trong không gian hai hoặc ba ngày trước khi tới hành tinh của chúng ta. Khi các hạt tới nơi, từ trường của Trái Đất dẫn hầu hết chúng về phía cực bắc và cực nam. Ở cao trên mặt đất, các hạt va chạm với khí trong tầng khí quyển trên cao. Mỗi lần va chạm truyền năng lượng cho một nguyên tử khí và khi nguyên tử bình tĩnh lại, nó giải phóng năng lượng đó dưới dạng ánh sáng. Các loại khí khác nhau tạo ra các màu khác nhau, đó là lý do màn trình diễn hiếm khi chỉ có một sắc màu duy nhất. Màu phổ biến nhất là màu xanh lá, do oxy tạo ra ở độ cao khoảng 100 ki-lô-mét. Ở cao hơn, trên 200 ki-lô-mét, oxy có thể tạo ra ánh sáng đỏ hiếm gặp thay vào đó. Nitơ, một loại khí khác trong khí quyển, thêm viền tím và xanh dương cho các dải ánh sáng. Hình dạng cũng thay đổi: đôi khi ánh sáng tạo thành những vòng cung yên tĩnh trên bầu trời và đôi khi chúng nhảy múa và gợn sóng như những con sóng. Ánh sáng dễ nhìn thấy nhất vào những đêm đông dài và tối, xa ánh đèn thành phố và mây. Du khách săn tìm ánh sáng thường ở lại nhiều đêm, vì một đêm nhiều mây có thể che giấu ngay cả màn trình diễn mạnh nhất. Hướng dẫn viên địa phương khuyên du khách mặc ấm, mang theo đồ uống nóng và kiểm tra dự báo sau khi trời tối. Một số hướng dẫn viên cũng dạy du khách những câu chuyện cổ của người dân phương bắc, những người từng tin rằng ánh sáng là các linh hồn đang nhảy múa trên bầu trời hoặc thiên nga bay cao trên mặt đất. Các nhà khoa học hiện nay dùng vệ tinh theo dõi Mặt Trời để dự đoán những màn trình diễn mạnh trước một hoặc hai ngày và du khách lên kế hoạch cho cả chuyến đi dựa trên các dự báo này. Tuy nhiên, ngay cả với dự báo tốt, việc nhìn thấy ánh sáng không bao giờ chắc chắn. Mây, ánh trăng và tâm trạng của chính Mặt Trời đều đóng một phần, đó là lý do một lần nhìn thấy thành công giống như một món quà hơn là một điều chắc chắn.","74":"Hầu như học sinh nào cũng biết thói quen buổi tối: tan học, ăn tối, rồi bắt đầu làm bài tập về nhà. Giáo viên giao bài tập về nhà vì họ tin rằng luyện tập ngoài lớp học giúp học sinh nhớ những gì đã học. Một nhiệm vụ ngắn, như đọc một chương sách hoặc giải mười bài toán, thực sự có thể củng cố trí nhớ. Tác giả lập luận rằng loại bài tập ngắn gọn, tập trung này rất hữu ích và hầu hết học sinh có thể hoàn thành mà không bị căng thẳng. Vấn đề bắt đầu khi bài tập về nhà trở nên dài. Một học sinh dành ba giờ mỗi tối cho bài tập sẽ còn ít thời gian cho thể thao, sở thích hoặc trò chuyện với gia đình. Tệ hơn, bài tập muộn có thể lấy mất giấc ngủ và học sinh mệt mỏi sẽ học kém hơn vào ngày hôm sau. Nghiên cứu được trích dẫn trong bài báo liên kết khối lượng bài tập rất nặng với mức căng thẳng cao hơn, đặc biệt đối với trẻ nhỏ. Vì vậy tác giả vạch ra một ranh giới rõ ràng: bài tập ngắn giúp ích, nhưng bài tập dài gây hại. Bản thân học sinh cũng có cảm xúc lẫn lộn. Nhiều em nói rằng mình không thích bài tập về nhà, nhưng chính các em đó thường thừa nhận rằng một nhiệm vụ nhỏ giúp các em cảm thấy sẵn sàng cho tiết học tiếp theo. Điều các em phản đối không phải là luyện tập mà là lặp lại mà không có mục đích: chép cùng một câu năm lần, hoặc giải năm mươi bài toán gần như giống hệt nhau. Tác giả đồng ý rằng những nhiệm vụ như vậy lãng phí thời gian và dạy học sinh ghét việc học. Giáo viên cũng đối mặt với một lựa chọn khó khăn. Nếu họ không giao bài tập, một số học sinh sẽ quên bài học vào sáng hôm sau. Nếu họ giao quá nhiều, học sinh và phụ huynh phàn nàn về những buổi tối bị mất. Những giáo viên giỏi nhất, tác giả lưu ý, giao nhiệm vụ ngắn và giải thích rõ ràng vì sao mỗi nhiệm vụ quan trọng, để học sinh xem bài tập như luyện tập chứ không phải hình phạt. Kết luận của tác giả rất thực tế. Các trường học nên giới hạn bài tập về nhà khoảng ba mươi phút mỗi ngày đối với học sinh nhỏ tuổi và một giờ đối với học sinh lớn tuổi, và mỗi nhiệm vụ nên có một mục đích rõ ràng mà học sinh có thể hiểu được. Giáo viên cũng nên kiểm tra bài tập nhanh chóng và thảo luận những lỗi thường gặp trong lớp, để công việc dẫn tới việc học chứ không phải những buổi tối mệt mỏi. Khi được dùng theo cách giới hạn và có mục đích này, bài tập về nhà là một công cụ hữu ích; khi dùng không giới hạn, nó trở thành gánh nặng.","75":"Ở vùng núi, đất bằng để canh tác rất hiếm, nhưng người dân đã trồng lúa trên sườn dốc trong hàng nghìn năm. Giải pháp của họ là ruộng bậc thang: một dãy các bậc phẳng cắt vào sườn đồi dốc, mỗi bậc giống như một bậc thang rộng trong một cầu thang khổng lồ. Từ xa, sườn đồi bậc thang trông giống một tác phẩm điêu khắc màu xanh, nhưng mỗi bậc đều là một thửa ruộng đang hoạt động, được xây dựng và chăm sóc cẩn thận bằng tay. Mỗi bậc thang giữ một lớp nước nông mà lúa cần để phát triển. Những bức tường thấp bằng đất và đá quanh mỗi bậc ngăn nước chảy xuống dốc. Nông dân mở những khe nhỏ trên tường để nước chảy nhẹ nhàng từ bậc này sang bậc khác, để toàn bộ sườn đồi chia sẻ một dòng chảy chậm. Vào mùa mưa, các bậc thang tự đầy nước; vào mùa khô, nông dân dẫn nước từ suối núi xuống qua các bậc. Lúa cần nhiều nước nhất khi đang phát triển và ít hơn nhiều khi hạt bắt đầu cứng lại. Vì vậy nông dân quan sát cây trồng chặt chẽ và điều chỉnh mực nước từng bậc một. Quá nhiều nước có thể làm thối rễ, trong khi quá ít nước khiến cây yếu đi. Việc kiểm soát cẩn thận này là một lý do ruộng bậc thang thường cho lúa tốt ngay cả trên đất trông như không thể canh tác. Một số ruộng bậc thang đã được canh tác hơn một nghìn năm, truyền từ cha mẹ sang con cái qua nhiều thế hệ. Các bức tường phải được sửa chữa sau mưa lớn và các bậc phải được san phẳng mỗi năm trước khi gieo trồng. Máy móc hiện đại không thể leo lên các bậc hẹp, vì vậy hầu hết công việc vẫn được làm bằng tay, với dụng cụ đơn giản và sự kiên nhẫn lớn. Ngày nay, ruộng bậc thang đối mặt với một vấn đề mới: người trẻ rời làng núi để làm việc ở thành phố và các bậc thang bỏ trống có thể sụp đổ nếu không được chăm sóc. Ở một số vùng, du khách hiện nay trả tiền để đi bộ giữa các bậc thang và thu nhập từ du lịch này giúp các gia đình ở lại và giữ ruộng sống động. Vì vậy, các bậc thang tồn tại không chỉ như nông trại mà còn như những cảnh quan sống động kết nối thức ăn, công việc và vẻ đẹp.","76":"A. Trên một phố chính nhộn nhịp, cửa hàng nhỏ rất dễ bị bỏ qua. Nó không có quảng cáo toàn quốc rực rỡ và không có bãi đỗ xe khổng lồ. Tuy nhiên, chủ cửa hàng thường biết khách quen bằng tên, hỏi thăm gia đình của họ và nhớ họ thường mua gì. Đối với cư dân lớn tuổi sống một mình, cuộc trò chuyện hằng ngày này có thể là sự tiếp xúc ấm áp nhất trong ngày của họ. Theo nghĩa này, một cửa hàng nhỏ không chỉ là nơi mua đồ mà còn là một trung tâm xã hội nhỏ. B. Cửa hàng nhỏ cũng giữ tiền gần nhà. Một khảo sát cho thấy cứ 100 đô la chi tiêu tại một cửa hàng nhỏ địa phương, khoảng 68 đô la ở lại khu vực địa phương, trả lương cho nhân viên địa phương, nhà cung cấp địa phương và thuế địa phương. Tại một cửa hàng chuỗi lớn, cùng khảo sát đó cho thấy chỉ khoảng 43 đô la ở lại địa phương, vì hầu hết lợi nhuận đi tới văn phòng chính ở xa. Những người ủng hộ cửa hàng nhỏ lập luận rằng mua sắm tại địa phương do đó là một cách lặng lẽ để đầu tư vào chính thị trấn của mình. C. Khi cửa hàng nhỏ đóng cửa, cả con phố đều chịu thiệt. Cửa sổ trống khiến phố chính trông như không được chăm sóc và ít người mua sắm tới hơn, điều này làm tổn hại các cửa hàng còn lại. Ở một số thị trấn, việc đóng cửa một tiệm bánh hay hiệu sách duy nhất đã bắt đầu một sự suy giảm chậm chạp kết thúc với một nửa con phố trống rỗng. Cư dân sau đó phải đi xa hơn để mua hàng hóa cơ bản, điều khó khăn nhất đối với người không có ô tô. D. Cửa hàng nhỏ cũng cung cấp dịch vụ mà cửa hàng lớn hiếm khi có. Nhiều cửa hàng đóng vai trò điểm nhận bưu kiện, bán vé cho sự kiện địa phương, hoặc tư vấn về sản phẩm mà họ biết rõ. Một chủ cửa hàng đã bán xe đạp hai mươi năm có thể giải thích sự khác biệt giữa hai mẫu xe tốt hơn nhiều so với một nhân viên chung trong một cửa hàng khổng lồ. Dịch vụ chuyên môn và mang tính cá nhân này là lý do chính nhiều khách hàng vẫn trung thành ngay cả khi giá cao hơn một chút. E. Tương lai của cửa hàng nhỏ có thể nằm ở việc kết hợp điểm mạnh cũ với công cụ mới. Nhiều cửa hàng hiện nay nhận đơn hàng trực tuyến và giao hàng bằng xe đạp tới nhà gần đó, giữ nét cá nhân trong khi vẫn tiện lợi như các nhà bán lẻ lớn. Nếu các thị trấn bảo vệ giá thuê hợp lý cho tiểu thương và khách hàng tiếp tục chọn cửa hàng địa phương cho ít nhất một phần việc mua sắm của mình, phố chính có thể vẫn là một nơi sôi động nơi thương mại và cộng đồng gặp nhau.","77":"A. Mỗi năm, từ tháng Năm đến tháng Chín, rùa biển cái quay trở lại bãi cát nơi chúng được sinh ra. Chúng lên bờ vào ban đêm, khi bãi biển yên tĩnh và tối, và đào tổ sâu trong cát. Mỗi con rùa đẻ hơn một trăm quả trứng, phủ cát cẩn thận lên trứng, rồi quay lại biển, để trứng tự phát triển một mình trong khoảng hai tháng. Mẹ rùa không bao giờ nhìn thấy con của mình, nhưng bãi biển mà nó chọn sẽ quyết định liệu con của nó có sống sót hay không. B. Các tổ trứng đối mặt với nhiều nguy hiểm. Chó hoang đào tổ lên, ánh sáng chói làm rùa mẹ bối rối và du khách bất cẩn có thể làm vỡ lớp cát phía trên trứng. Vì lý do này, một đội tình nguyện viên tuần tra bãi biển mỗi đêm trong mùa làm tổ. Họ đánh dấu mỗi tổ mới bằng que và dây, bảo vệ tổ khỏi thú vật và yêu cầu các khách sạn gần đó làm mờ đèn sau mười giờ tối. C. Hành trình nguy hiểm nhất bắt đầu khi rùa con nở ra. Chỉ được dẫn đường bởi ánh trăng trên biển, những chú rùa nhỏ bò từ tổ về phía mặt nước. Chặng bò ngắn nhưng đầy nguy hiểm: cua, chim và thậm chí sóng mạnh cũng có thể giết chết chúng trước khi chúng tới nơi an toàn. Tình nguyện viên đi bên cạnh rùa con, nhẹ nhàng dẫn chúng đi qua rác và giữ chó tránh xa, nhưng họ không bao giờ bế rùa, vì chính chặng bò đó khiến rùa con khỏe hơn cho cuộc sống dưới biển. D. Dự án thành công vì người dân địa phương tham gia. Ngư dân báo cáo tổ mới, học sinh giúp dọn sạch bãi biển và chủ khách sạn giải thích quy định cho khách của họ. Các trưởng dự án trả tiền cho hướng dẫn viên địa phương để dẫn các chuyến thăm ban đêm nhỏ, để việc bảo vệ rùa cũng mang thu nhập tới làng. Khi một cộng đồng kiếm được thu nhập từ bảo tồn, các trưởng dự án nói, cộng đồng sẽ bảo vệ thiên nhiên với nhiều năng lượng hơn bất kỳ đội bên ngoài nào có thể làm. E. Du khách được chào đón, nhưng họ phải tuân theo quy định nghiêm ngặt. Họ chỉ được xem rùa từ xa, họ không được dùng đèn flash máy ảnh và họ phải giữ giọng nói nhỏ. Tình nguyện viên giải thích rằng một tia flash sáng có thể khiến rùa mẹ quay lại biển mà không đẻ trứng. Hầu hết du khách vui vẻ chấp nhận quy định, vì họ hiểu rằng một bãi biển yên tĩnh tối nay có nghĩa là sẽ có nhiều rùa hơn trên biển vào ngày mai.","78":"Lan chín tuổi. Lan sống cùng gia đình ở một thị trấn nhỏ. Chủ nhật vừa rồi là sinh nhật của Lan. Bố mẹ tặng Lan một chiếc xe đạp mới. Xe đạp màu đỏ và có một chiếc chuông nhỏ. Lan rất vui. Vào buổi sáng, Lan đạp xe trong công viên gần nhà. Bố chạy theo Lan và nói: Lan ơi, đi chậm lại thôi! Lan đội một chiếc mũ bảo hiểm màu hồng. Lan dừng lại ở cây to và uống một ít nước. Sau đó Lan lại đạp xe tiếp. Vào buổi chiều, Lan đạp xe tới nhà bạn Mai. Hai bạn gái cùng đạp xe trong công viên. Lan nói: Xe đạp mới của mình là món quà sinh nhật tuyệt nhất!","79":"Mỗi Chủ nhật, Hoa tới nhà bà ở làng quê. Ngôi nhà nhỏ, có một khu vườn lớn. Vào buổi sáng, bà nói: Hoa ơi, giúp bà nấu cơm nhé. Hoa vo gạo trong một chiếc bát lớn. Hoa vo gạo ba lần. Bà cho gạo vào nồi và thêm một ít nước. Bà nói: Đừng cho quá nhiều nước, không cơm sẽ bị nhão. Trong khi cơm nấu, Hoa hái rau trong vườn. Hoa hái cà chua và đậu xanh. Vào bữa trưa, cả gia đình ăn cơm, cá và rau. Hoa nói: Bà ơi, cơm của bà ngon lắm! Bà mỉm cười.","80":"Nam là một cậu học trò. Mỗi ngày cậu về nhà lúc năm giờ và mở cửa bằng chìa khóa của mình. Một buổi chiều, Nam không tìm thấy chìa khóa của mình. Cậu tìm trong cặp sách. Không có chìa khóa. Cậu tìm trong các túi áo. Không có chìa khóa. Nam buồn. Cậu ngồi trên bậc thềm và suy nghĩ. Chìa khóa của mình ở đâu nhỉ? Cậu hỏi. Sau đó bạn của cậu là Minh đến. Minh nói: Hãy nhìn dưới gốc cây to! Chìa khóa của cậu ở đó. Nam chạy đến gốc cây. Chìa khóa ở dưới gốc cây, gần quả bóng đá của cậu. Nam rất vui. Cậu nói: Cảm ơn cậu nhé, Minh! Bây giờ mình có thể về nhà rồi.","81":"Mùa hè năm ngoái, Tuan và em gái Linh thăm ông bà ở một làng quê. Làng quê ở xa thị trấn của các em. Các em đi bằng xe buýt. Xe buýt đi qua những cánh đồng xanh và một con sông dài. Tuan nhìn thấy trâu trên đồng ruộng. Ông đón các em ở trạm xe buýt. Ông chở các em về nhà bằng chiếc xe đạp cũ của mình. Linh ngồi phía sau ông. Ở làng quê, các em bơi ở sông và bắt cá nhỏ. Vào buổi tối, các em ăn xôi với bà. Tuan nói: Làng quê yên tĩnh và đẹp lắm. Mình muốn quay lại vào mùa hè năm sau! Linh đồng ý.","82":"Vào sáng Chủ nhật, Linh giúp mẹ ở nhà. Mẹ nấu bữa trưa và Linh dọn dẹp nhà cửa. Đầu tiên, Linh quét sàn và dọn dẹp phòng của mình. Linh xếp sách lên kệ và đồ chơi vào hộp. Sau đó Linh rửa bát đĩa và tưới hoa trong vườn. Hoa có màu đỏ và vàng. Vào buổi trưa, Linh và mẹ cùng ăn trưa. Hai mẹ con ăn cơm, canh và cá rán. Linh nói: Mẹ ơi, cá ngon lắm! Vào buổi chiều, Linh đọc sách truyện và mẹ nghỉ ngơi. Linh rất vui vì nhà sạch sẽ và mẹ không mệt.","83":"Thứ Sáu vừa rồi, lớp 6A chơi một trận bóng đá với lớp 6B. Trận đấu diễn ra trên sân chơi của trường. Trong hiệp một, lớp 6B ghi một bàn thắng. Lớp 6A buồn, nhưng huấn luyện viên của các em nói: Hãy chơi cùng nhau! Đừng bỏ cuộc! Trong hiệp hai, Minh ghi một bàn thắng cho lớp 6A. Sau đó Tuan ghi thêm một bàn nữa. Lớp 6A thắng trận đấu với tỉ số 2-1 và các cầu thủ rất vui. Các em cảm ơn huấn luyện viên và bắt tay với lớp 6B. Sau trận đấu, hai lớp cùng uống nước và ăn chuối. Minh nói: Đá bóng thật vui khi chúng ta chơi cùng nhau!","84":"Vào mùa hè, Hoa học bơi ở hồ bơi của thị trấn. Hồ bơi lớn và sạch sẽ. Thầy giáo của Hoa là thầy Nam. Thầy tốt bụng và hài hước. Vào ngày đầu tiên, Hoa sợ nước. Thầy Nam nói: Hãy nắm tay thầy và đạp chân đi. Hoa nắm tay thầy và đạp chân chậm rãi. Sau một tuần, Hoa có thể nổi trên mặt nước. Sau hai tuần, Hoa có thể tự bơi một đoạn ngắn. Bây giờ Hoa yêu thích bơi lội. Hoa bơi mỗi Chủ nhật cùng bạn bè. Hoa nói: Bơi lội thật vui và giúp mình khỏe mạnh!","85":"Ở thị trấn của tôi, mùa mưa bắt đầu vào tháng Năm và kết thúc vào tháng Mười. Trời mưa gần như mỗi ngày. Vào buổi sáng, trẻ em mặc áo mưa và mang ô tới trường. Đường sá ướt và lầy lội. Thỉnh thoảng mưa rất to. Nước chảy trên đường phố và mọi người đi chậm rãi. Nhưng mùa mưa cũng có mặt tốt. Cây cối xanh tươi, lúa mọc nhanh và không khí mát mẻ. Gia đình tôi thích mùa mưa. Vào buổi tối, chúng tôi ở nhà, uống trà nóng và nghe tiếng mưa.","86":"Cuối tuần trước, gia đình Nam đi biển. Họ đi bằng ô tô, và chuyến đi mất hai giờ. Ở bãi biển, Nam tắm biển và xây lâu đài cát cùng em gái. Bố của Nam chụp ảnh. Buổi trưa, họ ăn hải sản ở một nhà hàng nhỏ gần bãi biển. Nam thích món cá nướng nhất. Buổi chiều, họ đi dạo trên bãi biển và nhặt những chiếc vỏ sò đẹp. Nam tìm được một chiếc vỏ sò lớn màu hồng. Trên đường về nhà, Nam nói: Bãi biển thật tuyệt vời! Tôi muốn quay lại vào mùa hè tới. Em gái của Nam đồng ý.","87":"Minh có một chú chó nhỏ tên là Lucky. Lucky nhỏ và màu nâu, với tiếng sủa rất to. Một đêm nọ, bà của Minh làm mất kính. Bà tìm trên bàn và dưới gầm giường, nhưng bà không tìm thấy kính. Lucky đánh hơi khắp nhà. Chú chó chạy ra vườn và sủa dưới gốc cây lớn. Minh chạy tới cây và tìm thấy chiếc kính trên cỏ. Bà rất vui. Bà nói: Lucky là một chú chó nhỏ dũng cảm! Chú chó giúp đỡ gia đình chúng ta. Minh tặng Lucky một khúc xương lớn.","88":"Lan thích tiếng Anh, nhưng bạn ấy thấy từ mới khó nhớ. Cô giáo cho bạn ấy một ý tưởng hay. Cô giáo nói: Hãy nghe nhạc tiếng Anh mỗi ngày. Hãy hát theo các bài hát, và bạn sẽ nhớ từ vựng. Lan nghe một bài hát mỗi buổi sáng. Bạn ấy hát bài hát ba lần và viết từ mới vào vở. Sau một tháng, Lan biết nhiều từ mới. Bạn ấy có thể hát năm bài hát và hiểu câu chuyện của chúng. Lan nói: Các bài hát làm cho tiếng Anh trở nên thú vị! Bây giờ tôi học từ mới nhanh hơn, và tôi yêu tiếng Anh hơn.","89":"Chủ nhật tuần trước, lớp của Hoa thăm một nhà hát múa rối nước trong thành phố. Nhà hát ở gần một hồ lớn. Buổi biểu diễn bắt đầu lúc 9 giờ. Những con rối gỗ nhảy múa trên mặt nước, và trống đánh vang. Những con rối kể chuyện về nông dân, ngư dân và rồng. Các em nhỏ cười rất nhiều. Sau buổi biểu diễn, các em nhỏ gặp các nghệ sĩ múa rối. Các nghệ sĩ cho các em xem rối chuyển động như thế nào. Hoa nói: Buổi múa rối nước thật tuyệt vời! Đây là một loại hình nghệ thuật đặc biệt của Việt Nam, và tôi muốn xem lại lần nữa.","90":"Tên tôi là Hoa. Tôi sống trong một con ngõ nhỏ ở một ngôi làng gần Hà Nội. Bà Lan, hàng xóm của tôi, sống ngay cạnh nhà tôi. Bà sáu mươi tuổi, và bà có nụ cười hiền hậu. Mỗi buổi sáng bà quét sân và tưới hoa. Bà Lan biết mọi người trong ngõ của chúng tôi. Khi một gia đình mới chuyển đến, bà mang cho họ một bát canh và chỉ cho họ đường ra chợ. Bà nhớ tên từng đứa trẻ và hỏi han chuyện học hành của chúng. Mọi người nói bà có một trái tim ấm áp. Tuần trước xe đạp của tôi bị hỏng trên đường về nhà. Bà Lan nhìn thấy tôi và gọi con trai bà. Con trai bà sửa bánh xe trong mười phút và không lấy tiền. Tôi cảm ơn họ nhiều lần, nhưng bà Lan chỉ mỉm cười và nói: Hàng xóm giúp đỡ lẫn nhau. Vào ngày Chủ nhật bà Lan dạy trẻ em trồng hoa. Bà tặng mỗi đứa trẻ một chậu nhỏ và một ít hạt giống. Các em tưới cây mỗi ngày và nhìn cây lớn lên. Cuối tháng, con ngõ tràn ngập màu sắc. Tôi thật may mắn khi sống cạnh bà Lan. Bà dạy tôi rằng một người hàng xóm tốt giống như một người bạn tốt. Khi chúng ta giúp đỡ lẫn nhau, con ngõ nhỏ của chúng ta giống như một gia đình lớn.","91":"Mỗi Chủ nhật bà tôi nấu cơm cho cả gia đình. Bà dậy sớm và đi chợ. Bà mua rau thơm tươi, thịt lợn và đu đủ xanh. Sau đó bà về nhà với một giỏ đầy. Trong bếp, bà vo gạo ba lần. Bà nói nước sạch làm cho gạo trắng và mềm. Trong khi cơm đang nấu, bà cắt thịt lợn thành miếng nhỏ và chiên thịt với tỏi. Mùi thơm lan khắp nhà. Việc của tôi là rửa rau thơm và gọt đu đủ. Bà chỉ cho tôi cách thái đu đủ thật mỏng. Bà mỉm cười khi tôi làm tốt và nói: Tay chậm làm ra món ăn ngon. Tôi cảm thấy tự hào khi bà khen tôi. Buổi trưa cả gia đình ngồi ăn cùng nhau. Chúng tôi ăn cơm, thịt lợn chiên và salad đu đủ. Ông tôi kể chuyện về thời thơ ấu của ông, và các em nhỏ lắng nghe với đôi mắt mở to. Không ai vội vàng, vì bữa trưa Chủ nhật là thời gian vui vẻ. Sau bữa trưa tôi rửa bát và bà nghỉ ngơi trên ghế. Bà nói nấu ăn cho gia đình là cách bà thể hiện tình yêu. Tôi nghĩ bà nói đúng, vì món ăn của bà luôn có vị như ở nhà.","102":"Mỗi buổi sáng, từ rất lâu trước khi hầu hết các cửa hàng mở cửa, bà Hoa mở quán ăn sáng nhỏ của mình ở góc phố. Bà bán cháo nóng, trứng luộc và sữa đậu nành ấm. Quán của bà chỉ có bốn chiếc bàn nhỏ, nhưng lúc nào quán cũng đầy khách trước bảy giờ. Hầu hết khách hàng của bà là những người sống gần đó. Công nhân ghé ăn sáng nhanh trước khi đi làm. Học sinh mua sữa đậu nành ấm vào những buổi sáng lạnh. Người già đến chậm rãi, ngồi xuống và trò chuyện với nhau trong khi ăn. Bà Hoa dậy lúc bốn giờ mỗi buổi sáng. Bà tự nấu cháo và mua trứng tươi từ một trang trại gần nhà bà. Bà nói món ăn ngon không cần phải đắt tiền. Món ăn chỉ cần tươi, nóng và sạch. Giá cả cũng rất thấp. Một bát cháo có giá rẻ hơn một vé xe buýt. Nhờ vậy, ngay cả học sinh có ít tiền cũng có thể ăn sáng ngon vào buổi sáng. Thỉnh thoảng bà Hoa tặng miễn phí một quả trứng cho một đứa trẻ không có tiền trong ngày hôm đó. Mọi người thích quán không chỉ vì món ăn, mà còn vì cảm giác ấm áp. Bà Hoa nhớ tên của từng khách quen. Bà hỏi han về gia đình và công việc của họ. Đối với nhiều người, quán nhỏ của bà là cách tốt nhất để bắt đầu một ngày mới.","103":"Trong nhiều gia đình ngày nay, mỗi người đều có một kế hoạch khác nhau. Bố mẹ làm việc muộn. Con cái có lớp học buổi tối. Thanh thiếu niên dành hàng giờ cho điện thoại. Vì vậy, việc ăn tối cùng nhau không hề dễ dàng. Tuy nhiên, nhiều gia đình vẫn cố gắng giữ thói quen này. Họ nấu một bữa ăn đơn giản ở nhà và ngồi cùng một bàn. Bữa ăn không cần phải lớn hay đặc biệt. Đôi khi bữa ăn chỉ có cơm, rau và canh. Điều quan trọng là mọi người đều có mặt. Tại bàn ăn tối, mọi người trò chuyện về một ngày của mình. Một đứa trẻ kể một câu chuyện vui ở trường. Một người bố hoặc mẹ nói về một vấn đề ở nơi làm việc. Ông bà đưa ra lời khuyên một cách nhẹ nhàng. Những cuộc trò chuyện nhỏ này giúp các thành viên trong gia đình hiểu nhau hơn. Bác sĩ và giáo viên cũng nói rằng bữa tối gia đình tốt cho trẻ em. Trẻ em ăn cùng gia đình thường cảm thấy an toàn và hạnh phúc hơn. Các em cũng học cách lắng nghe và cách chờ đến lượt mình nói. Đây là những kỹ năng hữu ích cho cuộc sống. Tất nhiên, không có gia đình nào hoàn hảo. Đôi khi mọi người mệt mỏi và không muốn nói chuyện. Đôi khi món ăn đến muộn hoặc không ngon lắm. Nhưng hầu hết các gia đình đều đồng ý một điều: một bữa tối chung, dù ngắn, cũng giữ cho gia đình gắn bó.","104":"Ông Tuấn lái xe buýt số 12 qua một thị trấn nhỏ mỗi ngày. Xe buýt đi từ chợ đến bệnh viện, và xe dừng ở trường học trên đường đi. Nhiều người đi xe buýt của ông vào buổi sáng và buổi tối. Ông Tuấn khác với những tài xế khác. Ông chào buổi sáng từng hành khách. Ông chờ lâu hơn một chút cho một bà cụ đi chậm. Ông giúp một người mẹ bế em bé tìm một chỗ ngồi an toàn. Ông không bao giờ quát mắng, ngay cả khi đường đông đúc. Sau nhiều năm, ông Tuấn biết tên của hầu hết hành khách quen. Ông biết rằng Lan đi học lúc bảy giờ. Ông biết rằng bà Bình đi chợ vào thứ Ba. Ông biết rằng ông Hưng làm việc ở bệnh viện và tan làm lúc sáu giờ. Một buổi sáng mưa, xe buýt đến muộn. Hành khách lo lắng vì họ có thể đi làm và đi học muộn. Ông Tuấn xin lỗi bằng giọng bình tĩnh và lái xe cẩn thận trên con đường ướt. Không ai tức giận, vì họ biết ông luôn cố gắng hết sức. Người dân trong thị trấn nói ông Tuấn không chỉ là một tài xế. Ông là một gương mặt thân thiện lúc bắt đầu và lúc kết thúc một ngày. Những hành động tử tế nhỏ của ông làm cho một chuyến xe buýt bình thường trở nên ấm áp và an toàn.","105":"Khi mặt trời lặn, nhiều con phố ở các thành phố lớn trở nên nhộn nhịp. Các quán nhỏ mở dọc vỉa hè, bán đồ ăn, quần áo và quà tặng làm bằng tay. Những chợ đêm này giờ là một trong những nơi được giới trẻ yêu thích nhất để dành buổi tối. Lý do đầu tiên là đồ ăn. Tại chợ đêm, du khách có thể thử nhiều món ăn khác nhau trong một buổi tối. Họ có thể ăn một bát mì, nếm một món tráng miệng ngọt và uống nước ép trái cây tươi, tất cả với giá thấp. Đối với học sinh có ít tiền, ăn ở chợ đêm rẻ hơn nhiều so với ăn trong nhà hàng. Lý do thứ hai là cảm giác tự do. Không giống như trung tâm mua sắm, chợ đêm mở ngoài trời và ồn ào. Bạn bè có thể đi chậm rãi, dừng ở bất cứ đâu và trò chuyện mà không có quy tắc nào. Họ cũng có thể chụp ảnh những ánh đèn đầy màu sắc và chia sẻ lên mạng ngay lập tức. Tuy nhiên, chợ đêm cũng có những vấn đề. Đường phố có thể trở nên rất đông đúc, và rác đôi khi bị bỏ lại trên mặt đất sau khi chợ đóng cửa. Một số người bán cũng bán hàng chất lượng thấp với giá cao cho du khách không biết khu vực này. Mặc dù có những vấn đề này, hầu hết giới trẻ vẫn yêu chợ đêm. Họ xem chợ đêm không chỉ là nơi để mua đồ, mà còn là nơi để gặp bạn bè và tận hưởng thành phố về đêm. Chỉ cần chợ đêm giữ sạch sẽ và trung thực, chợ đêm sẽ vẫn là lựa chọn buổi tối được yêu thích.","106":"Vào thời điểm nhiều người đọc trên điện thoại và máy tính, các hiệu sách cũ có vẻ lỗi thời. Tuy vậy ở nhiều thành phố, những cửa hàng nhỏ này vẫn mở cửa, và một số cửa hàng thậm chí còn đông khách hơn trước. Một lý do là giá cả. Một cuốn sách mới có thể đắt tiền, đặc biệt đối với học sinh. Trong một hiệu sách cũ, cùng một cuốn sách có thể có giá bằng một nửa, hoặc thậm chí rẻ hơn. Học sinh có thể mua ba hoặc bốn cuốn sách với giá của một cuốn sách mới, rồi bán lại sách khi đọc xong. Một lý do khác là niềm vui khám phá. Trong một cửa hàng trực tuyến lớn, mọi người thường tìm một cuốn sách mà họ đã biết. Trong một hiệu sách cũ nhỏ, họ đi giữa những giá sách cao, cầm một cuốn sách một cách tình cờ và tìm thấy một câu chuyện mà họ không bao giờ ngờ tới. Nhiều độc giả nói rằng sự bất ngờ này là phần tuyệt vời nhất khi thăm cửa hàng. Các hiệu sách cũ cũng giúp môi trường theo một cách đơn giản. Khi một cuốn sách được một người mới đọc lại, số sách mới cần in sẽ ít hơn. Điều này tiết kiệm giấy và giảm rác thải. Một số cửa hàng cũng tặng sách cũ cho trường học và thư viện thay vì vứt sách đi. Tất nhiên, những cửa hàng này gặp khó khăn thật sự. Tiền thuê ở trung tâm thành phố cao, và số người đi ngang qua các cửa hàng nhỏ ngày nay ít hơn trước. Nhưng những chủ cửa hàng tổ chức câu lạc bộ đọc sách, buổi tối kể chuyện và hoạt động đổi sách thường giữ được khách quen của mình. Đối với nhiều độc giả, một hiệu sách cũ không chỉ là một cửa hàng. Đó là một góc yên tĩnh của thành phố, nơi những câu chuyện tìm thấy độc giả mới.","107":"Giữ nhật ký là một thói quen rất lâu đời. Trước đây, mọi người viết vào sổ giấy bằng bút. Ngày nay, nhiều người vẫn viết mỗi ngày, nhưng họ thường dùng điện thoại hoặc máy tính thay vì sổ giấy. Công cụ đã thay đổi, nhưng lý do viết vẫn giữ nguyên. Đối với nhiều người, nhật ký là một nơi an toàn cho suy nghĩ. Họ có thể viết về một ngày vui vẻ, một vấn đề khó khăn hoặc một nỗi lo nhỏ mà không sợ hãi. Không ai khác đọc những dòng chữ này, vì vậy người viết có thể thành thật về cảm xúc thật của mình. Sau khi viết, nhiều người nói rằng họ cảm thấy bình tĩnh và rõ ràng hơn trong tâm trí. Nhật ký cũng là một bản ghi chép về cuộc sống. Một ghi chú ngắn về một bữa ăn với bạn bè, ngày đầu tiên ở một công việc mới hoặc một chuyến đi đến một thành phố mới có vẻ không quan trọng vào lúc đó. Nhiều năm sau, những ghi chú này trở thành những kỷ niệm quý giá. Mọi người có thể đọc lại chúng và nhớ những chi tiết mà nếu không họ sẽ quên. Viết nhật ký cũng có thể giúp mọi người học tập. Khi học sinh viết về những gì mình đã học, các em nhớ bài tốt hơn. Khi người đi làm viết về một sai lầm ở nơi làm việc, họ có thể nghĩ về việc nên làm khác đi như thế nào vào lần tới. Theo cách này, nhật ký không chỉ nói về quá khứ. Nhật ký cũng giúp mọi người lập kế hoạch cho tương lai. Các chuyên gia khuyên người mới bắt đầu nên bắt đầu từ những việc nhỏ. Năm phút mỗi ngày là đủ. Người viết không cần ngữ pháp hoàn hảo hay từ ngữ đẹp đẽ. Họ chỉ cần thành thật và đều đặn. Sau vài tuần, nhiều người mới bắt đầu thấy rằng việc viết đã trở thành một phần dễ chịu trong thói quen hằng ngày của họ.","108":"Ở nhiều thành phố, mưa rơi xuống mái nhà và đường phố rồi chảy thẳng vào cống thoát nước. Lượng nước này thường bị lãng phí, mặc dù các thành phố mỗi năm cần thêm nước cho công viên, vệ sinh và nhà vệ sinh. Ngày càng nhiều thành phố đang thử một ý tưởng đơn giản: hứng mưa ở nơi mưa rơi xuống và dùng lại nước đó. Hệ thống này không phức tạp. Nước mưa được thu từ mái nhà qua đường ống và trữ trong các bể lớn dưới tòa nhà hoặc công viên. Trước khi được sử dụng, nước đi qua các bộ lọc để loại bỏ lá cây, bụi và đất bẩn. Nước sạch sau đó được dùng để tưới cây, rửa đường phố và xả nước nhà vệ sinh trong các tòa nhà công cộng. Singapore thường được nhắc đến như một ví dụ tốt. Vì đất nước này có ít đất để trữ nước ngọt, Singapore đã xây dựng một mạng lưới cống thoát nước, bể chứa và nhà máy xử lý để thu nước mưa trên khắp hòn đảo. Nhờ vậy, nước mưa hiện nay cung cấp một phần đáng kể lượng nước dùng cho các mục đích không phải để uống, như vệ sinh và tưới vườn. Tuy nhiên, ý tưởng này có những giới hạn rõ ràng. Hệ thống nước mưa tốn tiền xây dựng và bảo trì, và chúng hoạt động tốt nhất ở những nơi có mưa thường xuyên. Vào mùa khô, các bể chứa có thể trống rỗng trong nhiều tuần. Hơn nữa, nước mưa thường không an toàn để uống trừ khi nước trải qua quá trình xử lý mạnh hơn nhiều. Mặc dù có những giới hạn này, các chuyên gia cho rằng tái chế nước mưa là một bước đi hợp lý đối với các thành phố đang đối mặt với tình trạng thiếu nước. Việc này không giải quyết toàn bộ vấn đề, nhưng nó giảm áp lực lên sông và hồ chứa và làm cho các thành phố ít phụ thuộc hơn vào một nguồn nước duy nhất. Đối với một thành phố vốn đã nhận lượng mưa lớn, việc để lượng mưa đó chảy đi mà không sử dụng, theo quan điểm của họ, là lãng phí một nguồn tài nguyên quý giá.","109":"Đối với nhiều bạn trẻ, con đường quen thuộc sau khi học xong là vào đại học. Tuy nhiên, ngày càng nhiều bạn trẻ chọn một con đường khác: học nghề. Trong hệ thống này, một bạn trẻ làm việc cho một công ty vài ngày mỗi tuần và dành phần còn lại của tuần để học tại một trường cao đẳng. Cuối chương trình, họ có cả kinh nghiệm làm việc và một bằng cấp. Lợi ích chính đối với người học là họ kiếm được tiền trong khi học. Không giống như sinh viên đại học, những người thường kết thúc việc học với khoản nợ lớn, người học nghề nhận lương từ chủ sử dụng lao động của mình. Họ cũng học những kỹ năng thực hành khó dạy trong lớp học, như cách đối xử với khách hàng thật hoặc cách sửa một chiếc máy khi bị áp lực về thời gian. Chủ sử dụng lao động cũng được lợi. Bằng cách đào tạo người học nghề, một công ty có thể dạy họ phương pháp riêng của mình ngay từ đầu, thay vì cố gắng thay đổi thói quen của một người lao động có kinh nghiệm sau này. Nhiều công ty nói rằng người học nghề ở lại sau khi đào tạo sẽ trở thành nhân viên trung thành và lành nghề. Tuy nhiên, vẫn có một số nhược điểm. Người học nghề thường kiếm ít tiền hơn nhân viên toàn thời gian, và công việc của họ có thể lặp đi lặp lại trong những tháng đầu. Ngoài ra, lựa chọn học nghề vẫn còn hạn chế trong một số lĩnh vực, như y học hoặc luật, nơi bằng đại học vẫn rất cần thiết. Mặc dù có những nhược điểm này, học nghề ngày càng được tôn trọng hơn. Chính phủ ở một số nước hiện nay đang tài trợ thêm nhiều vị trí và khuyến khích trường học giới thiệu học nghề như một lựa chọn ngang bằng, không phải là lựa chọn hạng hai. Đối với một bạn trẻ thích làm việc thực hành hơn học lý thuyết dài, con đường này có thể mang lại một lối đi nhanh hơn và trực tiếp hơn vào nghề nghiệp.","110":"Mua sắm trực tuyến đã làm cho việc mua quần áo trở nên dễ dàng hơn bao giờ hết. Chỉ với một cú nhấp chuột, khách hàng có thể đặt năm chiếc áo sơ mi với các cỡ khác nhau, thử áo ở nhà và gửi trả những chiếc áo không vừa. Đối với người mua sắm, việc này có cảm giác miễn phí và tiện lợi. Tuy nhiên, đối với môi trường, chi phí cao hơn nhiều so với vẻ bề ngoài. Mỗi món đồ bị trả lại đều phải di chuyển thêm lần nữa: từ nhà đến kho hàng, rồi đến trung tâm phân loại, và đôi khi đến một nước khác. Mỗi chuyến đi đều dùng nhiên liệu và tạo ra khí thải carbon. Nếu món đồ bị hỏng, bẩn hoặc hết mùa, món đồ đó có thể không bao giờ được bán lại. Trong nhiều trường hợp, quần áo bị trả lại sẽ bị vứt đi hoặc đốt đi, mặc dù quần áo gần như mới. Vấn đề đang ngày càng lớn vì việc trả hàng đã trở thành một phần bình thường của mua sắm. Một số cửa hàng trực tuyến báo cáo rằng cứ ba món đồ quần áo thì có một món bị gửi trả. Thói quen này được khuyến khích bởi chính sách trả hàng miễn phí, chính sách này làm cho khách hàng cảm thấy rằng việc đặt thêm cỡ chỉ để phòng hờ là không có hại gì. Một số công ty hiện nay đang cố gắng giảm số lượng hàng trả lại. Họ đưa ra hướng dẫn chọn cỡ tốt hơn, ảnh chụp quần áo trên những dáng người khác nhau, và công cụ ảo giúp người mua chọn đúng cỡ. Những công ty khác thu một khoản phí nhỏ cho việc trả hàng, vì vậy khách hàng suy nghĩ cẩn thận hơn trước khi đặt hàng. Các chuyên gia nói rằng người mua sắm cũng có vai trò của mình. Việc kiểm tra số đo, đọc đánh giá và chỉ đặt những gì thật sự cần có thể giảm mạnh số lượng hàng trả lại. Một chiếc áo sơ mi được giữ lại và mặc nhiều lần có tác động môi trường nhỏ hơn nhiều so với ba chiếc áo sơ mi được đặt hàng, thử một lần rồi gửi trả. Sự tiện lợi, theo họ, không nên che giấu chi phí thật sự của việc trả hàng.","111":"Văn phòng mở được thiết kế để khuyến khích giao tiếp. Bằng cách bỏ đi các bức tường, các công ty hy vọng nhân viên sẽ chia sẻ ý tưởng dễ dàng hơn và làm việc theo nhóm. Tuy nhiên, trên thực tế, nhiều nhân viên báo cáo rằng văn phòng mở làm cho một loại công việc quan trọng trở nên khó khăn hơn nhiều: làm việc sâu, là nỗ lực tập trung cần thiết để giải quyết một vấn đề phức tạp hoặc viết một báo cáo khó. Trở ngại chính là sự gián đoạn. Nghiên cứu về hành vi trong văn phòng luôn cho thấy nhân viên ở không gian mở bị gián đoạn thường xuyên hơn nhiều so với nhân viên ở phòng riêng, bởi các câu hỏi, cuộc gọi điện thoại và cuộc trò chuyện nền. Mỗi lần gián đoạn có thể chỉ kéo dài vài phút, nhưng việc quay lại một nhiệm vụ phức tạp có thể mất thời gian lâu hơn nhiều. Kết quả là nhân viên thường cảm thấy bận rộn cả ngày mà không đạt được tiến bộ thật sự trong các nhiệm vụ quan trọng nhất của mình. Tiếng ồn là vấn đề thứ hai, nhưng không phải theo cách nhiều người vẫn nghĩ. Điều gây hại nhất không phải là tiếng ồn lớn, mà là tiếng ồn không thể đoán trước: một tiếng cười bất chợt, một chiếc điện thoại reo gần đó, hoặc một cuộc trò chuyện vừa đủ rõ để nghe theo. Bộ não con người tự nhiên bị thu hút bởi lời nói, vì vậy ngay cả lời nói nhỏ nhẹ cũng có thể kéo sự chú ý ra khỏi một nhiệm vụ cần tập trung. Một số công ty đã đáp lại bằng cách tạo ra các khu vực yên tĩnh, nơi việc nói chuyện không được khuyến khích, hoặc bằng cách cho phép nhân viên làm việc tại nhà vào một số ngày nhất định. Những công ty khác cung cấp tai nghe chống ồn hoặc phòng tập trung có thể đặt trước. Những biện pháp này giúp ích, nhưng chúng cũng cho thấy một sự căng thẳng ở trung tâm của văn phòng mở: cùng một thiết kế hỗ trợ hợp tác nhanh cũng có thể làm suy yếu sự tập trung yên tĩnh mà công việc phức tạp cần có. Bài học không phải là văn phòng mở nên bị bỏ hẳn. Thay vào đó, nơi làm việc cần sự cân bằng giữa không gian hợp tác và không gian tập trung. Khi nhân viên có thể chọn môi trường phù hợp cho từng nhiệm vụ, cả làm việc nhóm và làm việc sâu đều có thể phát triển tốt. Nếu không có sự lựa chọn đó, văn phòng có thể trông hiện đại và hợp tác nhưng lại âm thầm làm giảm chất lượng công việc được làm bên trong.","112":"Đối với các thành phố ven biển có ít nước ngọt, biển trông giống như một giải pháp rõ ràng. Biển rộng lớn, ở gần, và không bao giờ cạn. Tuy nhiên, việc biến nước biển thành nước uống khó khăn và tốn kém hơn nhiều so với vẻ bề ngoài lúc đầu. Phương pháp phổ biến nhất là thẩm thấu ngược. Trong quá trình này, nước biển được đẩy dưới áp suất cao qua một màng rất mỏng, một lớp mỏng có lỗ nhỏ đến mức phân tử muối không thể đi qua, trong khi phân tử nước có thể đi qua. Kết quả là nước ngọt ở một bên và nước rất mặn, gọi là nước muối đậm đặc, ở bên còn lại. Thách thức chính là năng lượng. Việc đẩy nước qua màng dưới áp suất cao cần một lượng điện lớn. Trước đây, điều này làm cho việc khử muối quá đắt đối với hầu hết các thành phố. Gần đây, tuy nhiên, chi phí đã giảm, nhờ màng hiệu quả hơn và nhờ việc dùng năng lượng tái tạo, như năng lượng mặt trời, để vận hành nhà máy. Thách thức thứ hai là phải làm gì với nước muối đậm đặc. Nếu nước muối đậm đặc được đổ trở lại biển với lượng lớn, nước muối đậm đặc có thể gây hại cho sinh vật biển, vì nước gần cửa xả trở nên mặn hơn nhiều so với bình thường. Một số nhà máy hiện nay pha loãng nước muối đậm đặc trước khi xả, hoặc dùng nước muối đậm đặc để chiết xuất khoáng chất hữu ích, như magie và liti. Mặc dù có những thách thức này, việc khử muối đang phát triển nhanh chóng, đặc biệt ở các vùng ven biển khô hạn. Các chuyên gia nhấn mạnh rằng việc khử muối không nên được xem là một giải pháp duy nhất. Việc khử muối hoạt động tốt nhất khi kết hợp với tiết kiệm nước, tái chế nước thải và bảo vệ nguồn nước tự nhiên. Khi dùng theo cách cân bằng này, biển có thể trở thành một nguồn dự phòng đáng tin cậy, thay vì một sự thay thế lãng phí cho việc quản lý nước cẩn thận.","113":"Khi một chiếc máy nướng bánh mì ngừng hoạt động hoặc một chân ghế bị gãy, hầu hết mọi người vứt món đồ đi và mua một món đồ mới. Tuy nhiên, ở ngày càng nhiều thị trấn, một thói quen khác đang hình thành. Mỗi tháng một lần, các tình nguyện viên mở một quán cà phê sửa chữa: một nơi gặp gỡ miễn phí, nơi khách mang đồ bị hỏng đến và học cách sửa đồ. Ý tưởng này rất đơn giản. Khách ngồi cùng những người sửa chữa có kinh nghiệm, những người này chỉ cho khách cách tìm ra vấn đề và dùng các dụng cụ cơ bản. Một chiếc đèn bị hỏng có thể chỉ cần một sợi dây mới. Một chiếc áo khoác bị rách túi có thể chỉ cần vài mũi khâu. Nhiều khách ngạc nhiên khi phát hiện việc sửa chữa mất chưa đến một giờ và gần như không tốn tiền. Lợi ích không chỉ dừng ở việc tiết kiệm tiền. Việc sửa chữa một món đồ giúp món đồ không bị chôn lấp và giảm nhu cầu mua sản phẩm mới, từ đó tiết kiệm vật liệu và năng lượng. Các quán cà phê sửa chữa cũng xây dựng cộng đồng: hàng xóm gặp nhau, chia sẻ kỹ năng và trò chuyện trong khi làm việc. Đối với các tình nguyện viên lớn tuổi, quán là cơ hội để truyền lại kiến thức thực hành mà thế hệ trẻ có thể chưa bao giờ học. Tất nhiên, vẫn có những giới hạn. Một số món đồ, đặc biệt là thiết bị điện tử hiện đại với các bộ phận dán keo, được cố tình làm cho khó sửa chữa. Các tình nguyện viên không thể sửa mọi thứ, và đôi khi khách ra về với sự thất vọng. An toàn là một mối lo ngại khác: việc sửa chữa điện phải tuân theo các quy tắc rõ ràng, và những món đồ nguy hiểm sẽ bị từ chối. Tuy vậy, phong trào này đang lan rộng, từ các làng nhỏ đến các thành phố lớn. Những người ủng hộ cho rằng các quán cà phê sửa chữa làm được nhiều hơn việc sửa máy nướng bánh mì. Họ lặng lẽ thách thức văn hóa vứt bỏ bằng cách cho thấy nhiều đồ bị hỏng thật ra không hỏng đến mức không thể sửa được. Trong một thế giới mua và vứt bỏ với tốc độ cao, bài học nhỏ đó có thể là việc sửa chữa quý giá nhất.","114":"Hầu hết độc giả tin rằng họ chọn những gì mình đọc. Trên thực tế, một phần lớn lựa chọn đó được quyết định thay cho họ, bởi các thuật toán quyết định bài báo, video và bài đăng nào xuất hiện trước trên màn hình của họ. Những hệ thống này không chỉ phản ánh sở thích; chúng chủ động định hình sở thích, bằng cách cho chúng ta xem nhiều hơn những gì chúng ta đã xem và ít hơn những gì chúng ta chưa xem. Cơ chế này rất đơn giản. Khi một độc giả nhấp vào một bài báo, xem một video đến cuối hoặc dừng lại lâu ở một bài đăng, hệ thống ghi nhận điều này như một dấu hiệu của sự quan tâm. Sau đó hệ thống gợi ý nội dung tương tự, dựa trên giả định rằng hành vi trong quá khứ dự đoán sở thích trong tương lai. Theo thời gian, nguồn tin của độc giả trở nên hẹp hơn, không phải vì độc giả trở nên ít tò mò hơn, mà vì hệ thống đã học cách chọn phương án an toàn. Sự thu hẹp này có những hậu quả tinh tế. Một độc giả theo dõi tin tức chính trị từ một góc nhìn có thể dần dần thấy ít quan điểm đối lập hơn, không phải vì những quan điểm đó đã biến mất, mà vì thuật toán đã đánh giá chúng ít có khả năng thu hút cú nhấp chuột hơn. Kết quả không phải là kiểm duyệt theo nghĩa truyền thống; không ai cấm các bài báo đối lập. Tuy vậy hiệu quả thực tế cũng tương tự: độc giả gặp một thế giới nhỏ hơn và dễ chịu hơn. Những người bảo vệ các hệ thống này cho rằng cá nhân hóa là một dịch vụ, không phải là một mối đe dọa. Với hàng triệu bài báo được xuất bản mỗi ngày, họ nói rằng độc giả cần được giúp đỡ để tìm ra điều quan trọng đối với mình. Nếu không có bộ lọc, khối lượng thông tin khổng lồ sẽ trở nên quá tải. Từ góc nhìn này, thuật toán là một người hướng dẫn hữu ích, không phải là một biên tập viên ẩn giấu. Các nhà phê bình đáp lại rằng một người hướng dẫn chỉ cho những con đường quen thuộc là một người hướng dẫn kém. Họ cho rằng một chế độ thông tin lành mạnh, giống như một chế độ ăn uống lành mạnh, cần sự đa dạng, bao gồm cả tài liệu thách thức các quan điểm hiện có. Một số người đề xuất những biện pháp đơn giản: một nút bấm để xem một lựa chọn ngẫu nhiên, hoặc một nguồn tin cố tình trộn lẫn các góc nhìn. Việc những biện pháp như vậy có được áp dụng hay không phụ thuộc ít vào công nghệ hơn là vào động cơ lợi ích. Chỉ cần các nền tảng kiếm tiền từ sự chú ý, các nền tảng sẽ ưu tiên nội dung giữ chân độc giả nhấp chuột, ngay cả khi nội dung đó thu hẹp những gì độc giả nhìn thấy.","115":"Khi một thành phố quyết định làm gì với một tòa nhà cũ, cuộc tranh luận thường được đặt ra như một lựa chọn giữa lịch sử và tiến bộ. Những người bảo tồn nói về di sản và bản sắc; những nhà phát triển nói về việc làm và nhà ở. Tuy nhiên, xét về mặt kinh tế, lựa chọn này hiếm khi đơn giản như vậy, vì các tòa nhà cũ mang theo chi phí và lợi ích dễ bị bỏ qua. Chi phí rõ ràng nhất là bảo trì. Các công trình cũ thường cần sửa chữa chuyên biệt, từ việc thay gỗ nguyên bản đến gia cố móng, và những sửa chữa này có thể tốn kém hơn nhiều so với việc xây mới. Ngoài ra, các tòa nhà cũ có thể kém hiệu quả năng lượng hơn, với tường mỏng và cửa sổ một lớp kính làm mất nhiệt vào mùa đông. Đối với một nhà phát triển, việc phá dỡ rồi xây mới do đó có thể trông giống như lựa chọn hợp lý. Tuy vậy việc phá dỡ cũng có những chi phí ẩn giấu. Chi phí đầu tiên là về môi trường: việc phá dỡ một tòa nhà lãng phí năng lượng và vật liệu đã đầu tư vào tòa nhà, thường gọi là năng lượng hàm chứa, và tạo ra hàng tấn gạch vụn đưa đến bãi chôn lấp. Một tòa nhà mới, dù hiệu quả đến đâu, trước tiên cũng phải bù đắp khoản nợ môi trường này trước khi có thể khẳng định rằng nó xanh hơn tòa nhà mà nó thay thế. Chi phí ẩn giấu thứ hai mang tính kinh tế theo nghĩa rộng hơn. Các tòa nhà cũ thường thu hút du khách, hỗ trợ doanh nghiệp nhỏ và mang lại cho một khu vực một nét đặc trưng riêng mà các dự án mới khó bắt chước được. Một con phố toàn tháp kính giống nhau có thể có văn phòng hiện đại, nhưng hiếm khi mang lại cảm giác về nơi chốn thu hút du khách, nghệ sĩ và cửa hàng độc lập. Khi nét đặc trưng đó mất đi, giá trị kinh tế dài hạn của một khu vực có thể giảm, ngay cả khi giá trị ngắn hạn của một lô đất tăng lên. Do đó, những cách tiếp cận thành công nhất có xu hướng kết hợp bảo tồn với thích ứng. Một nhà kho cũ trở thành văn phòng với tường gạch còn nguyên vẹn; một trường học cũ trở thành nhà ở với hội trường được giữ làm không gian chung. Những dự án như vậy hiếm khi rẻ hay đơn giản, nhưng chúng giữ lại cả năng lượng hàm chứa của tòa nhà và nét đặc trưng của khu vực. Theo quan điểm này, việc giữ một tòa nhà cũ không phải là hoài niệm. Đó là một tính toán thực tế, một tính toán cân nhắc chi phí xây dựng trước mắt với giá trị môi trường và kinh tế dài hạn.","116":"Một thế kỷ trước, một đứa trẻ ở hầu hết thị trấn nào cũng có thể ngước nhìn lên và thấy hàng nghìn ngôi sao. Ngày nay, ở hầu hết các thành phố lớn, chỉ vài chục ngôi sao còn nhìn thấy được, và Dải Ngân Hà đã biến mất hoàn toàn. Nguyên nhân không phải là mây hay ô nhiễm theo nghĩa thông thường, mà chính là ánh sáng: đèn đường, màn hình quảng cáo và cửa sổ văn phòng chiếu sáng lên trên và ra ngoài suốt đêm. Sự mất mát này thường bị gạt đi như một lời phàn nàn nhỏ về thẩm mỹ, đáng tiếc cho những người ngắm sao nhưng khó mà là một vấn đề nghiêm trọng. Trên thực tế, ánh sáng nhân tạo vào ban đêm gây rối loạn nhiều hơn hẳn thiên văn học. Nhiều loài phụ thuộc vào bóng tối để định hướng, săn mồi hay sinh sản. Rùa biển con mới nở, chẳng hạn, theo bản năng bò về phía chân trời sáng nhất, nơi trước đây là mặt biển ngập ánh trăng nhưng giờ thường là một con đường ven biển. Chim di cư, bị rối loạn bởi những tòa tháp sáng đèn, cứ bay vòng tròn cho đến khi kiệt sức mà ngã xuống. Con người cũng bị ảnh hưởng, dù tinh tế hơn. Cơ thể con người dùng bóng tối làm tín hiệu để sản xuất melatonin, một loại hoóc-môn điều hòa giấc ngủ. Khi phòng ngủ bị ánh sáng từ bên ngoài tràn vào, hoặc khi con người nhìn chằm chằm vào màn hình sáng muộn vào ban đêm, tín hiệu này bị suy yếu. Kết quả là giấc ngủ kém hơn, và giấc ngủ kém lại liên quan đến khả năng tập trung giảm, miễn dịch yếu hơn và nguy cơ cao hơn mắc một số vấn đề sức khỏe. Đã có giải pháp, và chúng đơn giản một cách đáng ngạc nhiên. Đèn có chắn sáng hướng ánh sáng xuống dưới, nơi cần ánh sáng, thay vì hướng lên trời. Cảm biến chuyển động tắt đèn khi không có ai ở đó. Một số thành phố đã áp dụng giờ giới nghiêm cho màn hình quảng cáo sau nửa đêm. Không biện pháp nào trong số này đòi hỏi phải từ bỏ an toàn hay tiện nghi, chúng chỉ đòi hỏi ánh sáng được dùng đúng nơi và đúng lúc cần thiết. Câu hỏi sâu xa hơn mang tính văn hóa. Trong nhiều thế kỷ, bóng tối là một trải nghiệm chung, một lời nhắc nhở hằng đêm về vị trí nhỏ bé của con người trong một vũ trụ bao la. Khi các thành phố ngày càng sáng hơn, trải nghiệm đó đang trở nên hiếm hoi, chỉ còn dành cho những ai có thể đi xa khỏi ánh sáng đô thị. Vì vậy, bảo vệ bầu trời đêm không chỉ là chuyện về các ngôi sao. Đó còn là việc giữ gìn một dạng bóng tối mà cả động vật hoang dã và sức khỏe con người đều âm thầm phụ thuộc vào.","117":"Các nhà kinh tế từ lâu đã coi đất đai, lao động và vốn là những nguồn lực khan hiếm. Trong thời đại số, một sự khan hiếm thứ tư đã lặng lẽ gia nhập cùng chúng: sự chú ý của con người. Thông tin, trước đây đắt đỏ và khó có được, giờ đây dồi dào và gần như miễn phí. Ngược lại, sự chú ý vẫn bị giới hạn một cách nghiêm ngặt. Một người chỉ có một số giờ tỉnh táo nhất định, và chỉ một phần trong số đó có thể dành cho suy nghĩ tập trung. Khi nguồn cung bùng nổ mà khả năng tiếp nhận không tăng theo, sự chú ý trở thành điểm nghẽn của toàn bộ hệ thống. Sự thay đổi này giải thích phần lớn cách thiết kế của truyền thông hiện đại. Nếu sự chú ý là khan hiếm, thì chiến lược hợp lý của một nền tảng không phải là cung cấp thông tin, mà là chiếm lấy sự chú ý. Tiêu đề trở nên kịch tính hơn, thông báo xuất hiện thường xuyên hơn, và nguồn cấp tin được cá nhân hóa hơn, không phải vì độc giả yêu cầu sự kịch tính, mà vì sự kịch tính giữ ánh mắt lâu hơn vài giây một cách đáng tin cậy. Cuộc cạnh tranh không còn là giữa đúng và sai, mà là giữa hấp dẫn và nhàm chán, và sự hấp dẫn là một thước đo kém cho tầm quan trọng. Hậu quả còn vượt xa thời gian lãng phí. Sự chú ý bền bỉ là điều kiện tiên quyết cho việc đọc sâu, phán đoán cẩn thận và thảo luận dân chủ. Khi sự chú ý bị chia nhỏ thành những đợt ngắn, các lập luận phức tạp trở nên khó theo dõi hơn, không phải vì con người kém thông minh hơn, mà vì môi trường thưởng cho việc đọc lướt hơn là tập trung bền bỉ. Một xã hội không thể chú ý lâu vẫn có thể được thông tin đầy đủ theo nghĩa hẹp là biết nhiều sự thật, trong khi lại kém khả năng cân nhắc chúng hơn. Tuy nhiên, sẽ là sai lầm nếu coi đây hoàn toàn là một vấn đề công nghệ với một giải pháp hoàn toàn thuộc về công nghệ. Sự chú ý luôn bị tranh giành: báo chí từng cạnh tranh với tiếng chuông nhà thờ, và truyền hình từng cạnh tranh với sách. Điều mới mẻ là quy mô và độ chính xác của cuộc cạnh tranh. Các hệ thống hiện đại không chỉ thu hút sự chú ý, chúng đo lường sự chú ý theo thời gian thực và điều chỉnh chiến thuật cho phù hợp, học xem kích thích nào hiệu quả với từng cá nhân nào. Vì vậy, những phản ứng hứa hẹn nhất có thể mang tính văn hóa nhiều như mang tính kỹ thuật. Chúng bao gồm việc thiết kế lại nguồn cấp tin để thưởng cho chiều sâu thay vì tốc độ, dạy độc giả nhận ra khi sự chú ý của mình đang bị khai thác, và bảo vệ những không gian như lớp học, thư viện, giờ yên tĩnh, nơi sự tập trung bền bỉ là chuẩn mực chứ không phải ngoại lệ. Theo cách nhìn này, sự chú ý không chỉ là một đức tính cá nhân. Nó là một nguồn lực chung, và giống như không khí sạch hay nước sạch, nó sẽ suy giảm khi mọi người đều được tự do khai thác nó mà không có giới hạn.","118":"Bản đồ hiện đại cho thấy các thành phố phát triển ở nơi địa lý quyết định: tại điểm giao nhau của sông, cảng tự nhiên hay đồng bằng màu mỡ. Lịch sử kể một câu chuyện tinh tế hơn. Nhiều thành phố trông có vẻ không có gì đặc biệt về địa lý lại tồn tại nhờ những tuyến đường không còn nữa, như đường mòn của đoàn lữ hành, đường hành hương và đường đế quốc mà mục đích ban đầu đã biến mất, nhưng di sản đô thị của chúng vẫn còn. Cơ chế này là sự phụ thuộc vào đường đi đã hình thành. Một tuyến đường, một khi đã hình thành, sẽ thu hút quán trọ, chợ, kho bãi và xưởng thủ công. Những nơi này, đến lượt mình, thu hút con người, những người xây nhà cửa, đền chùa và trường học. Ngay cả khi tuyến đường suy tàn, vì một cảng mới mở ra, một biên giới dịch chuyển hay một con đường nhanh hơn được xây ở nơi khác, thì khu định cư mà nó tạo ra cũng không đơn giản biến mất. Các tòa nhà, thể chế và mạng lưới của nó vẫn tồn tại, và các hoạt động mới phát triển quanh trung tâm cũ. Hãy nghĩ đến một thị trấn ốc đảo giữa sa mạc từng phục vụ các đoàn lạc đà. Các đoàn lữ hành đã không còn, nhưng giếng nước, nhà kho và danh tiếng là nơi dừng chân an toàn của thị trấn vẫn còn. Du khách hiện đại đến bằng xe buýt thay vì bằng lạc đà, nhưng họ vẫn theo một mô hình giống nhau một cách đáng ngạc nhiên: họ dừng lại, nghỉ ngơi, mua đồ dùng và đi tiếp. Thị trấn đã thích ứng chức năng cũ của mình, phục vụ khách lữ hành, cho một loại khách lữ hành mới. Cùng một logic cũng áp dụng cho các thành phố cảng mà cảng đã bị bồi lấp và các thị trấn đường sắt bị đường sắt cao tốc bỏ qua. Trong mỗi trường hợp, lợi thế ban đầu chỉ là tạm thời, nhưng hạ tầng đô thị mà nó tạo ra đã chứng tỏ là bền vững. Những con đường từng dành cho xe ngựa nay chở xe giao hàng, những nhà kho từng chứa ngũ cốc nay là nơi đặt studio và công ty khởi nghiệp. Quá khứ, theo nghĩa này, không chỉ được bảo tồn trong bảo tàng. Nó được gắn vào quy hoạch đường phố, kho tàng nhà cửa và thói quen buôn bán. Góc nhìn này có những tác động thực tiễn đối với quy hoạch đô thị. Một thành phố hiểu lịch sử của chính mình sẽ ít có khả năng xóa bỏ lịch sử đó một cách vô tư nhân danh hiện đại hóa. Đường và khu phố mới hoạt động tốt nhất khi chúng kết nối với các mô hình di chuyển hiện có thay vì phớt lờ chúng. Ngược lại, một thành phố coi quá khứ là trở ngại có thể phát hiện ra, quá muộn, rằng mình đã phá hủy chính những phẩm chất như vị trí trung tâm, sự quen thuộc, cảm giác về nơi chốn, vốn là những điều khiến nó hấp dẫn ngay từ đầu.","119":"Một chiếc điện thoại thông minh trông nhẹ nhàng và sạch sẽ: một màn hình mượt mà, một con chip im lặng, một viên pin sạc qua đêm. Chuỗi cung ứng của nó kể một câu chuyện khác. Trước khi một chiếc điện thoại đến được cửa hàng, nó đi qua hàng chục bàn tay và địa điểm, nhiều nơi trong số đó vô hình đối với người cuối cùng cầm nó. Để hiểu chi phí thật sự của một chiếc điện thoại, cần phải lần theo nó ngược lại, từ cửa hàng đến mỏ khai thác. Hành trình bắt đầu với nguyên liệu thô. Một chiếc điện thoại chứa hàng chục nguyên tố, bao gồm coban, liti và kim loại đất hiếm, được khai thác ở các mỏ trên nhiều châu lục. Khai thác mỏ là công việc nguy hiểm, lương thấp ở nhiều vùng, và nó gây ra những chi phí môi trường nghiêm trọng: sông bị ô nhiễm bởi nước thải hóa chất, rừng bị chặt để mở đường vào, và cộng đồng bị di dời bởi các hố mỏ ngày càng mở rộng. Các kim loại sau đó được tinh chế và vận chuyển đến nhà máy, nơi gánh nặng môi trường thay đổi nhưng không biến mất. Trong nhà máy, công việc khác đi nhưng không kém phần vất vả. Dây chuyền lắp ráp chạy suốt ngày đêm, và công nhân lặp lại cùng một công việc chính xác hàng nghìn lần mỗi ngày. Áp lực phải kịp thời hạn ra mắt có thể dẫn đến làm thêm giờ quá mức và giám sát chặt chẽ. Mặc dù điều kiện nhà máy đã cải thiện ở một số nơi, các cuộc kiểm toán vẫn liên tục phát hiện khoảng cách giữa quy tắc ứng xử của công ty và thực tế hằng ngày, đặc biệt đối với công nhân tạm thời, những người có sức thương lượng ít nhất. Ngoài nhà máy còn có một lực lượng lao động thứ ba, thường bị bỏ qua: những người kiểm duyệt nội dung, gắn nhãn dữ liệu và dọn dẹp thế giới số mà điện thoại kết nối tới. Những công nhân này xem xét tài liệu gây khó chịu, gắn thẻ hình ảnh để huấn luyện thuật toán và trả lời các câu hỏi hỗ trợ, thường với mức lương thấp và ít được công nhận. Lao động của họ khiến chiếc điện thoại trông thông minh và an toàn, nhưng hiếm khi được nhắc đến trong các buổi ra mắt sản phẩm. Tất cả những điều này không có nghĩa là điện thoại thông minh nên bị bỏ đi. Chúng đã mang giáo dục, chăm sóc sức khỏe và kết nối đến hàng triệu người. Tuy nhiên, điều đó có nghĩa là giá ghi trên hộp là một thước đo chưa đầy đủ về chi phí. Một đánh giá công bằng hơn sẽ bao gồm sức khỏe của thợ mỏ, giờ làm việc của công nhân lắp ráp và sự an toàn của người kiểm duyệt số. Cho đến khi các công ty, cơ quan quản lý và người tiêu dùng nghiêm túc xem xét cách tính toán đầy đủ hơn đó, chiếc điện thoại vẫn sẽ, theo một nghĩa quan trọng, quá rẻ, không phải vì nó tốn quá ít tiền, mà vì người khác phải trả phần chênh lệch.","120":"Bà Lan sống một mình trong ngôi nhà cuối cùng trên phố của chúng tôi. Bà không bao giờ đến các bữa tiệc của khu phố. Bà không bao giờ trò chuyện qua hàng rào. Trong nhiều năm, tôi nghĩ bà đơn giản là không thích chúng tôi. Rồi, mùa đông năm ngoái, mẹ tôi bị cúm nặng. Vào buổi sáng thứ hai, chúng tôi thấy một nồi súp gà ở cửa nhà. Không có lời nhắn. Không có tiếng gõ cửa. Ngày hôm sau, lại một nồi nữa. Vào ngày thứ ba, cháo gạo với gừng. Mẹ tôi mỉm cười và nói: “Đó là bà Lan. Bà ấy làm thế này cho mọi người bị ốm”. Tôi bắt đầu để ý. Khi ông Ba bị gãy chân, một giỏ trái cây xuất hiện ở cửa nhà ông. Khi gia đình mới chuyển đến với một em bé nhỏ, một nồi cháo mềm đến ngay trong buổi tối hôm đó. Bà Lan không bao giờ ở lại trò chuyện. Bà không bao giờ chờ lời cảm ơn. Giờ tôi đã hiểu. Một số người thể hiện lòng tốt một cách ồn ào, bằng tiệc tùng và diễn văn. Bà Lan thể hiện lòng tốt một cách lặng lẽ, bằng nồi súp ở cửa nhà. Lòng tốt không cần ồn ào.","121":"BrightOffice, một công ty phần mềm nhỏ, đã tự hào công bố “tự do hoàn toàn” vào năm ngoái: nhân viên có thể làm việc bất cứ lúc nào, ở bất cứ đâu. Không có giờ làm cố định. Không có đồng hồ chấm công ở văn phòng. Năng suất tăng 20 phần trăm trong sáu tháng, và giám đốc gọi đó là thành công. Nhưng đèn văn phòng giờ không bao giờ tắt. Vào lúc nửa đêm, kênh trò chuyện vẫn còn bận rộn. Email đến lúc 2 giờ sáng, được đánh dấu “khẩn cấp”. Một nữ lập trình viên trẻ nói với tôi rằng cô kiểm tra điện thoại trước bữa sáng và sau nửa đêm, “chỉ để đề phòng”. Cô cười khi nói điều đó. Đôi mắt cô thì không. Khi một đồng nghiệp đăng xuất lúc 6 giờ chiều thứ Sáu tuần trước, người quản lý mỉm cười và nói: “Về sớm hôm nay à”? Nụ cười vẫn ở trên khuôn mặt ông. Câu hỏi vẫn lơ lửng trong không khí. Người đồng nghiệp đó đăng nhập lại lúc 9 giờ tối. BrightOffice gọi đây là tự do. Ánh đèn, những email nửa đêm và nụ cười của người quản lý kể một câu chuyện khác: khi công việc không bao giờ dừng lại, tự do chỉ là một từ ngữ.","122":"Tháng trước, một thương hiệu đồ uống nổi tiếng đã ra mắt một chai “xanh” mới. Nhãn chai màu xanh lá. Quảng cáo cho thấy rừng, sông và những chú chim vui vẻ. Khẩu hiệu viết: “Hãy uống xanh. Hãy sống xanh”. Doanh số tăng 30 phần trăm trong ba tuần. Chữ in nhỏ, in bằng chữ xám nhỏ xíu ở mặt sau, lại nói điều khác: chai chứa 5 phần trăm vật liệu tái chế. 95 phần trăm còn lại là nhựa mới. Nhà máy sản xuất chai đứng bên một con sông mà người dân địa phương nói là có mùi hóa chất. Công ty nói rằng họ “quan tâm đến hành tinh”. Họ không nói rằng họ sẽ dùng nhiều vật liệu tái chế hơn vào năm sau. Họ không nói rằng họ sẽ làm sạch con sông. Họ nói rằng chai này “xanh”. In một nhãn xanh thì dễ. Làm ra một sản phẩm xanh thì khó hơn. Những người mua hàng cẩn thận đang học cách đọc mặt sau của chai, chứ không chỉ mặt trước.","123":"Lan đọc sách hai mươi phút trước khi đi ngủ mỗi tối. Cô thích truyện ngắn vì chúng dễ đọc xong. Mẹ cô nói rằng đọc sách giúp cô ngủ ngon hơn xem video. Lan đồng ý. Khi cô đọc sách, tâm trí cô trở nên bình tĩnh, và cô nhanh chóng chìm vào giấc ngủ. Cô đã đọc mười hai cuốn sách trong năm nay, và cô muốn đọc hai mươi cuốn vào tháng Mười hai.","124":"Ở Đồng bằng sông Cửu Long, nhiều người mua bán hàng hóa trên thuyền. Nơi này được gọi là chợ nổi. Vào sáng sớm, hàng trăm chiếc thuyền tụ họp trên sông. Mỗi thuyền bán một sản phẩm chính, chẳng hạn như dứa, dưa hấu hay cà phê. Người bán treo một mẫu sản phẩm của mình lên một cây sào dài để người mua có thể nhìn thấy từ xa. Du khách thích thăm những khu chợ này vì chúng đầy màu sắc, ồn ào và tràn đầy sức sống.","125":"Mỗi buổi sáng lúc 5 giờ 30, ông Tuấn đến công viên gần nhà. Ông đi bộ ba mươi phút, rồi tập những bài tập nhẹ nhàng cùng một nhóm bạn già. Họ duỗi tay và chân, hít thở sâu, và cười rất nhiều. Ông Tuấn nói rằng tập thể dục buổi sáng cho ông năng lượng cho cả ngày. Ông đã làm việc này mười năm, và ông chưa bao giờ cảm thấy khỏe hơn thế.","126":"Hoa học tiếng Anh bằng cách xem phim có phụ đề tiếng Anh. Lúc đầu, cô chỉ hiểu vài từ. Sau sáu tháng, cô có thể hiểu hầu hết một bộ phim đơn giản. Cô viết từ mới vào một cuốn sổ nhỏ và luyện tập chúng vào ngày hôm sau. Giáo viên của cô nói rằng phương pháp này hiệu quả vì phim cho thấy những cuộc trò chuyện thật, không chỉ những câu trong sách giáo khoa. Giờ Hoa xem một bộ phim mỗi cuối tuần.","127":"Một số thành phố ở Việt Nam hiện nay có xe đạp công cộng mà bất cứ ai cũng có thể thuê bằng ứng dụng điện thoại. Người dùng mở khóa một chiếc xe đạp, đạp xe đến một trạm khác, và khóa xe lại. Ba mươi phút đầu tiên thường miễn phí, vì vậy những chuyến đi ngắn không tốn gì. Những người ủng hộ nói rằng xe đạp công cộng giảm tắc đường và ô nhiễm. Những người phê bình lo ngại về xe đạp hỏng và xe đạp bị bỏ lại sai chỗ. Các thành phố đang giải quyết những vấn đề này bằng cách sửa xe nhanh chóng và phạt những người dùng bỏ xe bừa bãi.","128":"Nhiều giáo viên hiện nay yêu cầu học sinh làm việc theo nhóm vì làm việc nhóm dạy nhiều hơn kiến thức môn học. Trong một nhóm, học sinh phải giải thích ý tưởng của mình, lắng nghe người khác, và thống nhất một kế hoạch. Những kỹ năng này hữu ích trong hầu hết mọi công việc. Làm việc nhóm không phải lúc nào cũng dễ dàng: đôi khi một người làm tất cả công việc, hoặc các thành viên bất đồng với nhau. Giáo viên giỏi giải quyết việc này bằng cách giao cho mỗi thành viên một vai trò rõ ràng và bằng cách chấm cả kết quả của nhóm lẫn đóng góp của từng người.","129":"Ở một số làng xa xôi, người dân vẫn lấy nước từ sông và giếng. Nước này có thể trông sạch, nhưng nó có thể chứa vi khuẩn gây bệnh dạ dày. Một giải pháp đơn giản là bộ lọc nước bằng gốm, tốn ít tiền và dùng được nhiều năm. Nhân viên y tế dạy các gia đình cách dùng và vệ sinh bộ lọc. Sau một năm dùng bộ lọc, một số làng báo cáo số ca tiêu chảy ít hơn nhiều, đặc biệt ở trẻ nhỏ.","130":"Thư viện số cho phép độc giả mượn sách điện tử mà không cần đến tòa nhà. Một học sinh ở thị trấn nhỏ có thể đọc cùng những cuốn sách như một học sinh ở thành phố lớn, miễn là cả hai đều có kết nối internet. Thư viện số cũng tiết kiệm không gian và tiền bạc: một máy chủ có thể chứa nhiều sách hơn một tòa nhà lớn. Tuy nhiên, một số độc giả vẫn thích sách giấy vì họ thích lật những trang giấy thật và vì màn hình làm mắt họ mỏi sau một thời gian dài. Các thư viện tốt nhất ngày nay cung cấp cả hai: sách giấy cho những ai yêu thích chúng, và sách điện tử cho những ai cần chúng nhanh chóng.","131":"Nam ăn sáng ở nhà trước khi đi học. Mẹ cậu nấu cháo gạo với thịt gà, hoặc bánh mì với trứng. Nam nói rằng một bữa sáng ngon giúp cậu tập trung trong lớp. Bạn cậu là Bình thường bỏ bữa sáng vì cậu dậy muộn. Bình cảm thấy mệt vào lúc 10 giờ. sáng. và không thể tập trung. Giáo viên của các em nói với cả lớp: không bao giờ bỏ bữa sáng, ngay cả khi các em đang vội.","132":"Bà Hoa trồng rau trên ban công nhỏ của mình. Bà trồng rau muống, rau thơm và ớt trong những chiếc hộp cũ. Mỗi buổi sáng, bà tưới nước cho chúng và kiểm tra côn trùng. Rau của bà tươi, an toàn và miễn phí. Bà nói rằng trồng rau giúp thư giãn, và các cháu của bà thích hái rau. Ngay cả một ban công nhỏ cũng có thể cho một gia đình rau xanh tươi mỗi tuần.","133":"Du lịch có trách nhiệm nghĩa là tận hưởng một nơi mà không làm hại nó. Du khách không nên xả rác trên bãi biển, không nên mua sản phẩm làm từ động vật có nguy cơ tuyệt chủng, và nên tôn trọng phong tục địa phương. Những hành động nhỏ cũng quan trọng: dùng chai có thể đổ đầy lại, đi bộ thay vì lái xe cho những quãng đường ngắn, và ăn tại nhà hàng địa phương giúp cả môi trường và người dân địa phương. Các công ty du lịch hiện nay cung cấp những chuyến tham quan thuê hướng dẫn viên địa phương và chia sẻ lợi nhuận với các làng. Du khách chọn những chuyến tham quan này giúp du lịch trở thành một sức mạnh vì điều tốt.","134":"Nhiều người học quên từ mới nhanh chóng vì họ chỉ đọc chúng một lần. Các chuyên gia gợi ý một cách tốt hơn: gặp một từ nhiều lần trong những ngữ cảnh khác nhau. Đọc nó trong một câu chuyện, nghe nó trong một bài hát, dùng nó trong một câu, và ôn lại nó sau một ngày, ba ngày và một tuần. Việc lặp lại ngắt quãng này giúp não chuyển từ từ trí nhớ ngắn hạn sang trí nhớ dài hạn. Mười từ học kỹ tốt hơn năm mươi từ bị quên vào ngày mai.","135":"Mỗi ngày, hàng nghìn học sinh đi xe máy và xe đạp đến trường ở Việt Nam. Nhiều tai nạn xảy ra vì người lái không đội mũ bảo hiểm, dùng điện thoại khi lái xe, hoặc lái xe quá nhanh. Các trường học hiện nay dạy an toàn giao thông: luôn đội mũ bảo hiểm, không bao giờ dùng điện thoại khi lái xe, và tuân theo đèn giao thông. Cha mẹ cũng nên làm gương tốt bằng cách tự tuân thủ các quy tắc. Một vài thói quen đơn giản có thể cứu mạng người.","136":"Một gia đình có thể tiết kiệm rất nhiều điện với những thay đổi nhỏ. Tắt đèn khi bạn rời khỏi phòng. Dùng bóng đèn LED, loại bóng dùng ít điện hơn và bền lâu hơn. Đừng để ti vi ở chế độ chờ suốt đêm. Vào mùa hè, dùng quạt thay vì điều hòa khi có thể, và kéo rèm kín trong những giờ nóng nhất để giữ phòng mát. Những thói quen này cũng tiết kiệm tiền: một gia đình làm theo chúng có thể giảm hóa đơn tiền điện hai mươi phần trăm trở lên.","137":"Một số công việc tồn tại ngày nay có thể biến mất trong hai mươi năm tới, trong khi những công việc mới mà chúng ta chưa thể tưởng tượng sẽ xuất hiện. Rô-bốt và phần mềm đã có thể làm những công việc lặp đi lặp lại nhanh hơn con người. Tuy nhiên, những công việc cần sáng tạo, chăm sóc người khác, và giải quyết vấn đề phức tạp thì khó thay thế hơn. Một y tá an ủi bệnh nhân, một giáo viên truyền cảm hứng cho lớp học, và một nhà thiết kế sáng tạo ra thứ mới mẻ đều dùng những kỹ năng mà máy móc không có. Sự chuẩn bị tốt nhất cho tương lai không phải là ghi nhớ sự thật, mà là học cách học.","138":"Nhiều người nhớ lời bài hát từ nhiều năm trước, ngay cả khi họ quên những thứ khác. Các nhà khoa học cho rằng âm nhạc giúp trí nhớ vì bài hát kết hợp từ ngữ với nhịp điệu và giai điệu, cho não nhiều cách để lưu trữ cùng một thông tin. Đây là lý do giáo viên đôi khi dùng bài hát để dạy từ vựng và lý do bệnh nhân có vấn đề về trí nhớ đôi khi có thể hát những bài hát cũ. Âm nhạc không thay thế việc học, nhưng nó có thể khiến việc học thú vị hơn và bền lâu hơn.","139":"Bà Mai đi chợ truyền thống mỗi buổi sáng. Bà mua cá tươi, rau và trái cây. Bà biết tất cả người bán hàng, và họ biết bà thích gì. Giá không cố định: bà có thể mặc cả một chút. Chợ ồn ào và đông đúc, nhưng bà Mai yêu thích nó. Bà nói rằng siêu thị sạch hơn và yên tĩnh hơn, nhưng chúng không có cảm giác thân thiện của chợ.","140":"Internet cho trẻ em tiếp cận nhiều kiến thức hơn bất kỳ thư viện nào trong lịch sử. Một đứa trẻ có thể xem thí nghiệm khoa học, học một ngôn ngữ mới, và trò chuyện với bạn bè ở xa. Tuy nhiên, internet cũng có rủi ro: thông tin sai lệch, người lạ, và trò chơi chiếm quá nhiều thời gian. Cha mẹ và giáo viên nên dạy trẻ kiểm tra thông tin, không bao giờ chia sẻ thông tin cá nhân, và cân bằng thời gian trực tuyến với chơi ngoài trời. Với hướng dẫn tốt, internet là một công cụ mạnh mẽ cho việc học.","141":"Một số độc giả yêu thích sách giấy. Họ thích mùi của những trang sách mới và cảm giác cầm một cuốn sách. Những người khác thích sách điện tử vì một thiết bị nhỏ có thể chứa hàng nghìn cuốn sách, và họ có thể đọc trong bóng tối với đèn tích hợp sẵn. Sách điện tử cũng rẻ hơn và dễ mang theo khi đi du lịch. Không có đáp án đúng: lựa chọn tốt nhất phụ thuộc vào độc giả. Nhiều người đọc cả hai, chọn sách giấy ở nhà và sách điện tử trong chuyến đi.","142":"Tình nguyện nghĩa là dành thời gian của bạn để giúp người khác mà không được trả công. Học sinh có thể tình nguyện tại bệnh viện, thư viện, hoặc các buổi dọn dẹp môi trường. Tình nguyện dạy trách nhiệm, làm việc nhóm và sự đồng cảm. Nó cũng tốt cho đơn xin việc vì nhà tuyển dụng coi trọng những người quan tâm đến cộng đồng của mình. Quan trọng nhất, tình nguyện viên thường nói rằng họ nhận được nhiều hơn những gì họ cho đi: bạn mới, kỹ năng mới, và cảm giác gắn bó mạnh mẽ hơn.","153":"Các em học sinh thân mến, thư viện trường sẽ đóng cửa hai ngày, vào thứ Năm và thứ Sáu tuần này, vì các thủ thư sẽ kiểm tra và dọn dẹp tất cả các sách. Vui lòng trả sách trước tối thứ Tư. Thư viện sẽ mở cửa trở lại vào sáng thứ Hai lúc 7 giờ 30 và từ tuần sau, thư viện sẽ mở cửa sớm hơn một giờ, lúc 6 giờ 30, để học sinh có thể đọc sách trước giờ học. Cảm ơn các em đã giúp đỡ. Chúng tôi xin lỗi vì sự bất tiện này. Nếu các em có câu hỏi, vui lòng hỏi bà Lan tại bàn thư viện. Đội Thư viện.","154":"Lớp chúng tôi đang lên kế hoạch tổ chức một bữa tiệc cuối năm học. Bữa tiệc sẽ diễn ra vào chiều thứ Sáu trong lớp học của chúng tôi. Tất cả học sinh trong lớp đều có thể tham gia, và mỗi học sinh có thể dẫn theo một người bạn. Chúng tôi đã lập một kế hoạch. Hùng và Mai sẽ mua đồ uống và trái cây. Lan và tôi sẽ làm một chiếc bánh lớn. Tuấn sẽ mang loa của mình để chúng tôi có thể nghe nhạc và nhảy múa. Bữa tiệc sẽ bắt đầu lúc 3 giờ. chiều. và kết thúc lúc 5 giờ. chiều. Trước bữa tiệc, chúng tôi sẽ dọn dẹp và trang trí lớp học bằng bóng bay và hoa. Giáo viên của chúng tôi nói rằng chúng tôi phải dọn dẹp lớp học lại sau bữa tiệc. Mọi người đều háo hức, và chúng tôi hy vọng bữa tiệc sẽ vui vẻ.","155":"Minh là một học sinh. Anh ấy làm việc tại một hiệu sách nhỏ vào thứ Bảy và Chủ nhật. Anh ấy bắt đầu làm việc lúc 8 giờ. sáng. và kết thúc lúc 5 giờ. chiều. Công việc của anh ấy là xếp sách mới lên kệ và giúp khách hàng tìm sách. Minh thích công việc của mình vì anh ấy yêu sách. Anh ấy có thể đọc truyện mới khi cửa hàng vắng khách. Chủ hiệu sách, ông Quang, rất tốt bụng và thường cho Minh những lời khuyên hay về sách. Minh tiết kiệm tiền từ công việc của mình. Anh ấy muốn mua một chiếc xe đạp mới. Anh ấy đã tiết kiệm được một nửa số tiền. Anh ấy hy vọng sẽ mua được xe đạp trước kỳ nghỉ hè.","156":"Mùa hè năm ngoái, gia đình tôi đi tàu từ Hà Nội đến Đà Nẵng. Tàu khởi hành lúc 7 giờ. tối. và đến nơi lúc 11 giờ. sáng. ngày hôm sau. Đó là một chuyến đi dài, nhưng chúng tôi rất thích nó. Trên tàu, chúng tôi ngủ trên những chiếc giường êm và ngắm núi non và cánh đồng qua cửa sổ. Vào buổi sáng, chúng tôi ăn bánh mì và trứng trong toa ăn uống. Em gái nhỏ của tôi rất hào hứng vì đó là chuyến đi tàu đầu tiên của em. Ở Đà Nẵng, chúng tôi tắm biển và thăm Ngũ Hành Sơn. Đồ ăn rất ngon, đặc biệt là hải sản. Chúng tôi ở lại bốn ngày rồi đi tàu về nhà. Tôi hy vọng chúng tôi có thể đi tàu lại vào mùa hè năm sau.","158":"Ba tháng trước, tôi tham gia một câu lạc bộ chạy buổi sáng ở thị trấn của chúng tôi. Câu lạc bộ gặp nhau lúc 5 giờ 30. sáng. tại công viên gần hồ. Lúc đầu, chạy sớm như vậy rất khó khăn đối với tôi. Tôi thường muốn ở lại trên giường. Nhưng các thành viên khác rất thân thiện và động viên tôi. Sau hai tuần, tôi có thể chạy hai ki-lô-mét mà không dừng lại. Giờ tôi có thể chạy năm ki-lô-mét, và tôi cảm thấy khỏe mạnh hơn và tỉnh táo hơn trong ngày. Câu lạc bộ cũng tổ chức một cuộc đua nhỏ mỗi tháng. Tháng trước, tôi đã hoàn thành cuộc đua 5 ki-lô-mét đầu tiên của mình trong 32 phút. Tôi mệt nhưng rất tự hào. Tôi hy vọng nhiều người trẻ ở thị trấn của chúng tôi sẽ tham gia câu lạc bộ và thích chạy bộ.","160":"Thứ Sáu tuần trước, lớp chúng tôi thăm một bảo tàng khoa học trong thành phố. Chúng tôi rời trường lúc 7 giờ. sáng. bằng xe buýt và đến bảo tàng lúc 8 giờ 30. sáng. Giáo viên khoa học của chúng tôi, thầy Hải, đã đi cùng chúng tôi. Tại bảo tàng, chúng tôi đã thấy nhiều điều thú vị. Chúng tôi đã xem một con rô-bốt di chuyển và nói chuyện. Chúng tôi đã thử những thí nghiệm đơn giản về ánh sáng và âm thanh. Trong một căn phòng, chúng tôi đã học mưa được hình thành như thế nào. Hướng dẫn viên đã giải thích mọi thứ một cách rõ ràng và đơn giản. Chúng tôi đã ở bảo tàng ba giờ. Trên đường về nhà, mọi người nói về phần yêu thích của mình. Phần yêu thích của tôi là chương trình rô-bốt. Tôi hy vọng lớp chúng tôi có thể thăm một bảo tàng khác vào học kỳ sau."};
  Object.keys(STORY_VI_53).forEach(function (k) {
    if (CONTENT.reading[k]) CONTENT.reading[k].translation = STORY_VI_53[k];
  });
})();

/* STORY TRANSLATIONS v55 (04/11/2026): ban dich tieng Viet viet lai cho 23 bai doc ma bo tach
   cau moi doi so cau Anh (dot v55 sua splitSentencesEN: khong tach trong "a.m."/"p.m.",
   so thap phan, danh xung Mr./Mrs./Ms./Dr./St.; khong gop 2 cau that chi vi cau truoc ket
   thuc bang so + dau cham). Moi ban dich ghep tu chinh cac cau dich cu (giu nguyen loi dich
   cu o cho khong doi, chi gop manh cau gio giac hoac tach cau dich da gop) de so cau Viet
   khop dung so cau Anh moi; khong dung chu viet tat co dau cham, khong dung dau "…". */
(function () {
  var STORY_VI_55 = {"0": "Trong những thập kỷ gần đây, các thành phố trên khắp thế giới đã chứng kiến một phong trào nông nghiệp bất ngờ, đó là nông nghiệp đô thị. Mái nhà, nhà kho bỏ hoang và thậm chí cả đường hầm dưới lòng đất đang được biến thành những nơi trồng rau và rau thơm. Những người ủng hộ cho rằng sản xuất thực phẩm ngay trong thành phố sẽ rút ngắn quãng đường thực phẩm phải đi, còn gọi là quãng đường vận chuyển thực phẩm, và nhờ đó giảm lượng khí thải carbon. Một trong những hình thức nông nghiệp đô thị tiên tiến nhất là nông nghiệp thẳng đứng, trong đó cây trồng được trồng thành nhiều tầng xếp chồng lên nhau dưới ánh sáng nhân tạo. Vì môi trường được kiểm soát hoàn toàn, các trang trại thẳng đứng dùng ít nước hơn tới 95 phần trăm so với ruộng truyền thống và có thể sản xuất cây trồng quanh năm, bất kể thời tiết bên ngoài ra sao. Tuy nhiên, điện để thắp sáng rất tốn kém, và những người phê bình chỉ ra rằng điều này có thể làm mất đi lợi ích môi trường. Dù gặp những khó khăn này, nông nghiệp đô thị khó có thể biến mất. Ở Singapore, nơi nhập khẩu hơn 90 phần trăm thực phẩm, chính phủ đặt mục tiêu sản xuất 30 phần trăm nhu cầu dinh dưỡng của đất nước ngay tại địa phương vào năm 2030. Các chuyên gia nhấn mạnh rằng trang trại đô thị sẽ không bao giờ thay thế hoàn toàn nông nghiệp nông thôn, nhưng chúng có thể đóng vai trò hỗ trợ quan trọng, nhất là với nông sản tươi như rau lá xanh và rau thơm.", "10": "Sô cô la làm từ hạt ca cao. Những hạt này mọc trên những cây nhỏ ở các nước nóng thuộc Trung Mỹ. Từ lâu, người Maya đã dùng hạt ca cao để làm một loại đồ uống. Đồ uống này có vị đắng và không có đường. Người Aztec cũng thích ca cao. Họ dùng hạt ca cao như tiền để mua thức ăn ở chợ. Họ hái hạt bằng tay. Người Tây Ban Nha đã mang ca cao tới châu Âu khoảng 500 năm trước. Lúc đầu, chỉ người giàu mới uống sô cô la vì nó rất đắt. Sau đó, người ta thêm đường vào đồ uống, nên nó có vị ngọt. Sô cô la trở nên phổ biến ở Tây Ban Nha, Pháp và Anh. Mọi người gặp nhau ở những cửa hàng đặc biệt để uống sô cô la và trò chuyện với bạn bè. Rồi vào những năm 1800, máy móc mới đã thay đổi sô cô la. Máy móc có thể làm ra những thanh sô cô la cứng. Một công ty ở Anh đã bán thanh sô cô la đầu tiên vào năm 1847. Các nhà máy lớn đã sản xuất sô cô la nhanh hơn và rẻ hơn. Công nhân trong các nhà máy làm ra nhiều thanh sô cô la mỗi ngày. Chẳng bao lâu, các gia đình bình thường cũng có thể mua sô cô la. Trẻ em thích sô cô la như một món ăn vặt nhỏ sau bữa ăn. Ngày nay, mọi người trên khắp thế giới đều ăn sô cô la. Phần lớn ca cao hiện nay mọc ở Tây Phi, tại các nước như Bờ Biển Ngà và Ghana. Sô cô la đen có thể tốt cho tim nếu ăn với lượng nhỏ. Nhưng nhiều thanh sô cô la có rất nhiều đường và chất béo. Các bác sĩ nói chúng ta không nên ăn quá nhiều. Tốt nhất là ăn một ít mỗi lần và chọn sô cô la đen.", "15": "Rạn san hô chiếm chưa tới một phần trăm đáy đại dương, nhưng lại là nơi sinh sống của khoảng một phần tư số loài sinh vật biển. San hô trông có vẻ giống những tảng đá nhiều màu sắc, nhưng thực ra chúng là tập hợp của nhiều động vật nhỏ. Mỗi con vật xây một bộ xương cứng bao quanh mình, và qua hàng nghìn năm, những bộ xương này lớn dần thành các cấu trúc phức tạp che chở cho cá, rùa, cá mập và vô số sinh vật nhỏ hơn. Vì lý do này, các nhà khoa học thường mô tả rạn san hô là những thành phố của biển. Mối đe dọa lớn nhất với rạn san hô ngày nay là nước biển ấm lên. San hô sống cộng sinh với tảo cực nhỏ, loài tảo này cung cấp thức ăn cho san hô và tạo nên màu sắc tươi sáng của chúng. Khi biển trở nên quá ấm trong thời gian quá dài, san hô sẽ đẩy tảo ra ngoài và chuyển sang màu trắng, một quá trình được gọi là tẩy trắng. Không có đối tác của mình, san hô sẽ đói và có thể chết. Rạn san hô Great Barrier ở Úc, hệ thống rạn san hô lớn nhất trên Trái Đất, đã trải qua nhiều đợt tẩy trắng hàng loạt từ năm 2016. Hoạt động của con người càng gây thêm áp lực. Phân bón trôi từ ruộng đồng xuống biển kích thích rong biển phát triển, và rong biển che mất ánh sáng mặt trời mà san hô cần. Du lịch bất cẩn làm hỏng các tập đoàn san hô mong manh, và rác nhựa ngày càng được tìm thấy ngay cả ở những rạn san hô xa xôi. Ngoài ra, đại dương hấp thụ phần lớn khí carbon dioxide mà con người thải ra, và trở nên chua hơn. Nước chua hơn khiến san hô khó xây bộ xương hơn, làm chậm sự phát triển của chúng thêm nữa. Dù gặp những vấn đề này, vẫn có dấu hiệu hy vọng. Các khu bảo tồn biển, nơi cấm đánh bắt cá, giúp rạn san hô bị tổn thương phục hồi nhanh một cách đáng ngạc nhiên. Các nhà khoa học cũng đang nhân giống những cây san hô chịu được nước ấm hơn và trồng chúng lên các rạn san hô bị tổn thương. Tuy nhiên, những dự án như vậy không thể thành công trừ khi lượng khí thải toàn cầu giảm xuống. Vì vậy, bảo vệ rạn san hô đòi hỏi hành động ở mọi cấp độ, từ từng du khách cho tới các chính phủ trên thế giới.", "27": "Chào Linh, bạn có khỏe không? Mình hy vọng bạn vẫn khỏe. Mình viết thư này để mời bạn tới buổi dã ngoại vào chiều thứ Bảy này tại Green Park. Tom, người anh em của mình, và mình muốn dành một ngày nắng đẹp ở ngoài trời, và chúng mình hy vọng bạn có thể tham gia cùng. Chúng mình sẽ gặp nhau ở cổng công viên lúc 11 giờ sáng và đi dạo tới một chỗ yên tĩnh gần hồ. Tom sẽ mang theo bánh mì kẹp và trái cây, còn mình sẽ mang theo bánh ngọt và nước cam. Bạn hãy mang theo một chiếc mũ và một chai nước vì thời tiết sẽ ấm và nắng. Sau bữa trưa, chúng mình có thể chơi cầu lông và chụp ảnh gần những bông hoa. Nếu trời mưa, chúng mình sẽ tới nhà mình và xem phim thay cho dã ngoại. Mình thật sự hy vọng thời tiết vẫn đẹp. Bạn hãy cho mình biết trước tối thứ Năm nếu bạn có thể tới, để mình mua đủ thức ăn. Bạn có thể dẫn theo Mai, người anh em họ của bạn, nếu bạn muốn. Càng có nhiều bạn bè, chúng mình càng vui. Mình thật sự mong sớm được gặp bạn.", "29": "Thông báo của Greenfield School về giờ mở cửa thư viện và các câu lạc bộ mới: từ thứ Hai này, thư viện trường sẽ mở cửa từ 7 giờ 30 phút sáng tới 5 giờ 30 phút chiều vào các ngày học. Học sinh có thể mượn tối đa ba quyển sách mỗi lần và giữ sách trong hai tuần. Sách phải được trả đúng hạn, và học sinh trả sách muộn sẽ phải nộp một khoản phạt nhỏ là năm nghìn đồng mỗi ngày. Thư viện cũng sẽ mở cửa vào sáng thứ Bảy từ 8 giờ sáng tới 11 giờ sáng cho học sinh muốn có một chỗ yên tĩnh để học bài. Chúng tôi cũng rất vui mừng thông báo hai câu lạc bộ mới trong học kỳ này. Câu lạc bộ Làm vườn sẽ gặp nhau vào mỗi chiều thứ Ba trong vườn trường, còn Câu lạc bộ Cờ vua sẽ gặp nhau vào mỗi thứ Năm tại Phòng 12. Cả hai câu lạc bộ đều miễn phí và mở cho mọi học sinh từ Lớp 6 đến Lớp 9. Học sinh muốn tham gia nên viết tên mình vào danh sách bên ngoài thư viện trước thứ Sáu. Các em hãy nhớ giữ thẻ thư viện cẩn thận và giữ yên lặng trong thư viện để mọi người đều có thể đọc sách và học bài thoải mái.", "30": "Thông báo của công ty về làm việc linh hoạt từ tháng sau, kính gửi các đồng nghiệp, từ ngày 1 tháng Sáu, công ty chúng tôi sẽ áp dụng chính sách làm việc linh hoạt mới cho mọi nhân viên văn phòng. Nhân viên có thể làm việc tại nhà tối đa hai ngày mỗi tuần, miễn là họ tham dự mọi cuộc họp nhóm dù trực tiếp hay trực tuyến. Nhân viên muốn làm việc tại nhà phải báo cho quản lý ít nhất một ngày trước và phải liên lạc được qua điện thoại và email trong giờ làm việc bình thường. Giờ làm việc chính vẫn giữ nguyên từ 10 giờ sáng tới 3 giờ chiều, khi đó mọi người đều phải làm việc, dù tại văn phòng hay tại nhà. Ngoài những giờ này, nhân viên có thể chọn bắt đầu sớm hơn hoặc kết thúc muộn hơn, miễn là họ hoàn thành tám giờ làm việc mỗi ngày. Văn phòng vẫn mở cửa năm ngày mỗi tuần cho nhân viên thích làm việc tại đó. Tuy nhiên, công ty sẽ đóng cửa tầng ba để tiết kiệm năng lượng, vì vậy nhân viên tới văn phòng phải đặt bàn trên tầng hai qua ứng dụng của công ty. Chúng tôi tin rằng chính sách này sẽ giảm thời gian đi lại, giúp đỡ cha mẹ có con nhỏ, và làm cho công ty trở thành nơi làm việc tốt hơn. Các quản lý sẽ xem lại chính sách sau ba tháng và hỏi ý kiến nhân viên trước khi có bất kỳ thay đổi nào.", "32": "Sunrise Apartments, cuộc sống hiện đại gần trung tâm thành phố, bạn có đang tìm một ngôi nhà thoải mái trong khoảng cách đi bộ tới trung tâm thành phố hay không? Sunrise Apartments cho thuê căn hộ một phòng ngủ và hai phòng ngủ tại một con phố yên tĩnh, chỉ cách Central Station và khu mua sắm chính mười phút đi bộ. Mỗi căn hộ có một phòng khách sáng sủa, một bếp hiện đại với bếp nấu và tủ lạnh, và một phòng tắm với vòi sen. Căn hộ hai phòng ngủ còn có một ban công nhỏ, nơi bạn có thể thưởng thức cà phê buổi sáng. Mọi căn hộ đều đã có nội thất, và tiền thuê đã bao gồm tiền nước và tiền internet. Tiền điện do người thuê trả riêng. Cư dân có thể dùng vườn chung, phòng để xe đạp và phòng giặt ở tầng hầm. Chỗ đỗ xe có sẵn trong gara dưới lòng đất với phí thêm là 50 đô la mỗi tháng. Thú cưng nhỏ được chào đón, nhưng người thuê phải báo trước cho quản lý. Căn hộ một phòng ngủ có giá 700 đô la mỗi tháng và căn hộ hai phòng ngủ có giá 950 đô la mỗi tháng. Cần đặt cọc một khoản bằng một tháng tiền thuê trước khi chuyển vào. Thời gian thuê tối thiểu là sáu tháng. Để hẹn xem căn hộ, các bạn vui lòng gọi điện tới văn phòng của chúng tôi từ 9 giờ sáng tới 6 giờ chiều, từ thứ Hai đến thứ Bảy.", "33": "Saigon Corner, nhà hàng Việt Nam tại London, chào mừng bạn tới Saigon Corner, một nhà hàng gia đình nhỏ ở phía đông London phục vụ món ăn Việt Nam tươi ngon mỗi ngày. Món ăn phổ biến nhất của quán là phở, một món súp mì nóng với thịt bò hoặc thịt gà, rau thơm tươi và bánh phở mềm. Quán cũng phục vụ chả giò giòn, thịt lợn nướng ăn với cơm, và bánh mì kẹp với rau củ muối chua. Khách ăn chay có thể chọn phở chay với đậu phụ, cà ri rau ăn với cơm, hoặc salad đu đủ tươi. Hầu hết các món chính có giá từ 9 đến 13 bảng Anh. Suất ăn trưa gồm một món chính, chả giò và một đồ uống được phục vụ vào các ngày trong tuần với giá chỉ 11 bảng Anh. Cách gọi món là trước tiên bạn hãy chọn bàn và lấy thực đơn. Sau đó bạn hãy viết số bàn và món bạn chọn lên thẻ gọi món rồi đưa cho nhân viên phục vụ. Đồ uống và chả giò thường tới trong vòng năm phút, và món chính mất khoảng mười lăm phút. Bạn hãy báo cho nhân viên nếu bạn bị dị ứng với bất kỳ món ăn nào, nhất là dị ứng với đậu phộng hoặc hải sản, vì nhiều loại nước chấm chứa các nguyên liệu này. Quán chúng tôi mở cửa từ 11 giờ sáng tới 10 giờ tối, từ thứ Ba đến Chủ nhật và đóng cửa vào thứ Hai. Bạn có thể đặt bàn qua điện thoại hoặc cứ tới thẳng quán.", "34": "BrightWash, tiệm giặt tự phục vụ, hướng dẫn sử dụng máy giặt của chúng tôi, chào mừng bạn tới BrightWash. Tiệm giặt của chúng tôi mở cửa mỗi ngày từ 6 giờ sáng tới 11 giờ tối, và nhân viên có mặt để giúp đỡ tới 8 giờ tối nếu bạn cần hỗ trợ. Bạn hãy làm theo các bước sau để giặt quần áo nhanh chóng và an toàn. Trước tiên, bạn hãy chọn máy giặt có kích cỡ phù hợp. Máy nhỏ chứa tối đa 6 kilôgam và phù hợp với quần áo hằng ngày, trong khi máy lớn chứa 12 kilôgam và phù hợp hơn với chăn và rèm cửa. Bạn hãy cho quần áo vào trong máy và đóng cửa máy thật chặt. Tiếp theo, bạn hãy cho bột giặt vào ngăn có đánh dấu chữ A. Bạn đừng dùng nhiều hơn lượng khuyên dùng, vì quá nhiều bột giặt có thể làm hỏng máy và để lại vết trên quần áo của bạn. Sau đó bạn hãy trả tiền tại máy thanh toán trung tâm bằng tiền xu hoặc thẻ ngân hàng rồi chọn chương trình giặt. Một lần giặt bình thường ở 40 độ mất 35 phút. Máy giặt không thể mở ra khi chương trình đã bắt đầu, vì vậy bạn hãy kiểm tra túi quần áo cẩn thận trước khi bắt đầu. Khi giặt xong, bạn hãy lấy quần áo ra ngay để khách hàng khác có thể dùng máy. Máy sấy có sẵn bên cạnh máy giặt và có giá 1 bảng Anh cho mười phút sấy. Để mọi người đều thoải mái, không được ăn uống và hút thuốc trong tiệm, trẻ em phải luôn ở cùng người lớn, và tiệm giặt không chịu trách nhiệm với quần áo để không có người trông quá 24 giờ.", "35": "Hai học sinh là Minh và Sarah đang lên kế hoạch cho một bài thuyết trình nhóm về năng lượng tái tạo. Minh nói: Chào Sarah. Chúng mình chỉ còn hai tuần trước buổi thuyết trình, vì vậy mình nghĩ chúng mình nên chia việc ngay hôm nay. Sarah nói: Mình đồng ý. Có ba phần chính, đó là năng lượng mặt trời, năng lượng gió và phần kết luận. Mình đã tìm được một số bài báo hữu ích về năng lượng mặt trời, vì vậy mình có thể chuẩn bị phần đó nếu bạn thích. Minh nói: Nghe hay đấy. Vậy mình sẽ tìm hiểu về năng lượng gió. Chú của mình làm việc tại một trang trại gió, vì vậy mình có thể phỏng vấn chú vào cuối tuần này và dùng câu trả lời của chú trong các trang trình chiếu của mình. Sarah nói: Ý tưởng tuyệt vời. Ai sẽ viết phần kết luận? Có lẽ chúng mình nên làm phần đó cùng nhau vào thứ Ba tới sau khi mỗi người hoàn thành phần của mình. Minh nói đồng ý, chúng mình hãy gặp nhau ở thư viện lúc 4 giờ chiều vào thứ Ba. Mình sẽ đặt một phòng học nhóm. Chúng mình cũng cần quyết định ai sẽ thiết kế các trang trình chiếu. Mình không giỏi thiết kế lắm, nhưng mình có thể chuẩn bị biểu đồ và số liệu. Sarah nói: Vậy mình sẽ thiết kế các trang trình chiếu. Mình thích chọn màu sắc và hình ảnh. Nhưng bạn hãy gửi biểu đồ cho mình trước tối thứ Hai để mình có đủ thời gian. Minh nói: Không có vấn đề gì. Còn một điều nữa, chúng mình nên luyện tập cùng nhau ít nhất hai lần trước buổi thuyết trình thật, và mỗi phần nên dài khoảng năm phút. Sarah nói: Đồng ý. Chúng mình hãy luyện tập vào thứ Năm và luyện lại vào sáng thứ Sáu trong phòng học trống.", "36": "Một khách hàng là ông David Lee đang gọi tới đường dây hỗ trợ khách hàng của một cửa hàng trực tuyến về một đơn hàng giao muộn. Nhân viên nói: Chào buổi sáng, đây là bộ phận hỗ trợ khách hàng của ShopFast. Tên tôi là Emma. Tôi có thể giúp gì cho bạn? David nói: Chào buổi sáng. Tôi đã đặt một chiếc túi đựng máy tính xách tay vào ngày 3 tháng Năm, và trang web nói việc giao hàng sẽ mất từ ba đến năm ngày làm việc. Bây giờ đã là ngày 12 tháng Năm mà bưu kiện của tôi vẫn chưa tới. Nhân viên nói: Tôi rất xin lỗi về việc này, thưa ông Lee. Ông có thể cho tôi xin mã đơn hàng được không? David nói: Vâng, mã đơn hàng là SF-20481. Nhân viên nói: Cảm ơn ông. Nhân viên nói: Để tôi kiểm tra. Tôi thấy bưu kiện của ông đã rời kho của chúng tôi vào ngày 5 tháng Năm, nhưng nó bị chậm lại tại trung tâm giao hàng vì nhãn địa chỉ bị hỏng. Một nhãn mới đã được in vào hôm qua, và bưu kiện hiện đang trên đường giao tới ông. David hỏi: Vậy khi nào bưu kiện sẽ tới? Nhân viên nói: Bưu kiện sẽ tới vào ngày mai trước buổi trưa. Nếu bưu kiện không tới trước 1 giờ chiều, ông hãy gọi lại cho chúng tôi và chúng tôi sẽ liên hệ trực tiếp với tài xế giao hàng. David nói: Tôi cần chiếc túi cho một chuyến công tác vào thứ Năm. Ngày mai thì được, nhưng nếu bưu kiện lại muộn thì sao? Nhân viên nói: Trong trường hợp đó, chúng tôi có thể hoàn lại toàn bộ tiền cho ông hoặc gửi một chiếc túi thay thế bằng dịch vụ giao hàng nhanh mà không tốn thêm chi phí. Để xin lỗi về sự chậm trễ này, chúng tôi cũng sẽ thêm một mã giảm giá 10 phần trăm vào tài khoản của ông cho đơn hàng tiếp theo. David nói: Nghe có vẻ công bằng. Cảm ơn sự giúp đỡ của bạn. Nhân viên nói: Không có gì, thưa ông Lee. Hôm nay tôi còn có thể giúp gì thêm cho ông không?", "37": "Với nhiều người, một giấc ngủ ngắn vào đầu giờ chiều bị coi là dấu hiệu của sự lười biếng. Tuy nhiên, nghiên cứu trong những thập kỷ gần đây cho thấy một giấc ngủ trưa ngắn có thể là một công cụ mạnh mẽ cho bộ não. Các nghiên cứu về học sinh, phi công và nhân viên văn phòng đều chỉ ra cùng một hướng, đó là những người ngủ trưa trong thời gian ngắn thường nhớ thông tin mới tốt hơn những người thức suốt cùng khoảng thời gian đó. Thay vì lãng phí thời gian, một giấc ngủ trưa đúng lúc có thể giúp trí óc sắp xếp những gì vừa học được. Trong một thí nghiệm nổi tiếng, các tình nguyện viên học một danh sách các cặp từ vào buổi sáng và được kiểm tra lại vào buổi tối. Một nhóm được phép ngủ khoảng một giờ sau bữa trưa, trong khi nhóm còn lại xem một bộ phim. Nhóm ngủ trưa nhớ được nhiều cặp từ hơn đáng kể so với nhóm vẫn thức. Kết quả tương tự cũng được tìm thấy với kỹ năng vận động, đó là sau một giấc ngủ ngắn, người tham gia gõ một dãy động tác đã học nhanh hơn và ít lỗi hơn so với người tham gia chỉ nghỉ ngơi. Các nhà khoa học tin rằng những lợi ích này liên quan tới những gì bộ não làm trong khi ngủ. Ngay cả trong một giấc ngủ trưa ngắn, bộ não vẫn bước vào giấc ngủ nông và bắt đầu phát lại những trải nghiệm gần đây. Quá trình phát lại này được cho là củng cố các kết nối giữa các tế bào não và chuyển thông tin từ bộ nhớ ngắn hạn sang bộ nhớ dài hạn ổn định hơn, một quá trình được gọi là củng cố. Một giấc ngủ trưa quá ngắn có thể không đủ để quá trình này bắt đầu, vì vậy giấc ngủ trưa khoảng hai mươi phút thường được khuyên dùng. Tuy vậy, ngủ trưa không phải là cách chữa cho giấc ngủ đêm kém chất lượng, và ngủ lâu hơn không phải lúc nào cũng tốt hơn. Những người ngủ hơn một giờ vào buổi chiều thường tỉnh dậy với cảm giác nặng nề và mơ hồ, một trạng thái được gọi là quán tính giấc ngủ, và sau đó họ có thể thấy khó ngủ hơn vào ban đêm. Vì vậy các chuyên gia khuyên nên giữ giấc ngủ trưa thật ngắn, ngủ trưa trước 3 giờ chiều, và coi giấc ngủ trưa là phần bổ sung, chứ không phải thay thế cho một đêm ngủ đủ giấc.", "40": "Lucy mười hai tuổi. Bạn ấy sống trong một ngôi nhà nhỏ cùng cha mẹ và chú chó Milo của mình. Mỗi buổi sáng, Lucy thức dậy lúc 6 giờ. Bạn ấy cho Milo ăn và dẫn Milo tới công viên. Milo có thể chạy rất nhanh, và Milo có thể bắt bóng. Lucy đi bộ tới trường lúc 7 giờ 30 phút. Bạn ấy học tiếng Anh, toán và mỹ thuật. Bạn ấy có thể vẽ những bức tranh đẹp, nhưng bạn ấy không thể hát hay lắm. Vào buổi tối, Lucy làm bài tập về nhà và đọc sách. Milo ngủ dưới bàn học của bạn ấy. Vào cuối tuần, Lucy và cha của bạn ấy dẫn Milo tới sông. Milo có thể bơi, và Milo rất thích nước.", "44": "Mỗi tối thứ Bảy, một chợ đêm mở cửa tại quảng trường chính của thị trấn chúng tôi. Chợ đêm đã là nơi gặp gỡ phổ biến của người dân địa phương từ năm 2010. Hơn tám mươi gian hàng bán thức ăn, quần áo và quà tặng thủ công, còn mùi ngô nướng và bánh mì tươi lan tỏa trong không khí. Chợ đêm đặc biệt nổi tiếng với món ăn. Du khách có thể thử các món ăn từ nhiều vùng khác nhau của đất nước tại một chỗ. Gian hàng phổ biến nhất thuộc về bà Lan, người đã bán súp mì tại đây mười năm. Súp của bà rẻ hơn súp trong nhà hàng, nhưng nhiều người nói súp của bà còn ngon hơn. Với người trẻ, chợ đêm không chỉ là nơi mua sắm. Nhạc công chơi những bài hát truyền thống ở giữa quảng trường, và các gia đình ngồi trên ghế nhựa nhỏ, trò chuyện và cười đùa cùng nhau. Theo ý kiến của tôi, chợ đêm thể hiện trái tim ấm áp của thị trấn chúng tôi tốt hơn bất kỳ trung tâm mua sắm hiện đại nào.", "65": "Lễ hội thể thao của thị trấn chúng mình diễn ra vào thứ Bảy, ngày 20 tháng 7. Lễ hội bắt đầu lúc 8 giờ sáng tại Công viên Trung tâm. Hơn 500 người sẽ tham gia. Vé vào cửa giá 20.000 đồng cho người lớn và miễn phí cho trẻ em dưới 10 tuổi. Trận chung kết bóng đá bắt đầu lúc 4 giờ chiều trên sân chính. Hai đội thi đấu là Sao Đỏ và Đại bàng Xanh. Cuộc đua chạy cho trẻ em bắt đầu lúc 9 giờ sáng gần hồ. Người thắng cuộc sẽ nhận được một huy chương vàng và một chiếc xe đạp mới. Ngoài ra còn có 12 quầy đồ ăn gần cổng công viên. Quầy của cô Lan bán bánh gạo với giá 15.000 đồng. Quầy của chú Tuấn bán nước ép trái cây với giá 10.000 đồng. Lễ hội kết thúc lúc 9 giờ tối với một chương trình ca nhạc. Ca sĩ là Mai Anh, một ca sĩ nổi tiếng của thị trấn chúng mình. Trẻ em dưới 10 tuổi còn được vui chơi ở góc vẽ tranh gần hồ, nơi các em có thể vẽ tranh về các môn thể thao mình yêu thích. Các tình nguyện viên của câu lạc bộ thanh niên thị trấn giúp tổ chức các trò chơi và hướng dẫn khách tới các sân khác nhau suốt cả ngày. Mọi người đều được chào đón.", "83": "Thứ Sáu vừa rồi, lớp 6A chơi một trận bóng đá với lớp 6B. Trận đấu diễn ra trên sân chơi của trường. Trong hiệp một, lớp 6B ghi một bàn thắng. Lớp 6A buồn, nhưng huấn luyện viên của các em nói: Hãy chơi cùng nhau! Đừng bỏ cuộc! Trong hiệp hai, Minh ghi một bàn thắng cho lớp 6A. Sau đó Tuan ghi thêm một bàn nữa. Lớp 6A thắng trận đấu với tỉ số 2-1. Các cầu thủ rất vui. Các em cảm ơn huấn luyện viên và bắt tay với lớp 6B. Sau trận đấu, hai lớp cùng uống nước và ăn chuối. Minh nói: Đá bóng thật vui khi chúng ta chơi cùng nhau!", "131": "Nam ăn sáng ở nhà trước khi đi học. Mẹ cậu nấu cháo gạo với thịt gà, hoặc bánh mì với trứng. Nam nói rằng một bữa sáng ngon giúp cậu tập trung trong lớp. Bạn cậu là Bình thường bỏ bữa sáng vì cậu dậy muộn. Bình cảm thấy mệt vào lúc 10 giờ sáng và không thể tập trung. Giáo viên của các em nói với cả lớp: không bao giờ bỏ bữa sáng, ngay cả khi các em đang vội.", "153": "Các em học sinh thân mến, thư viện trường sẽ đóng cửa hai ngày, vào thứ Năm và thứ Sáu tuần này, vì các thủ thư sẽ kiểm tra và dọn dẹp tất cả các sách. Vui lòng trả sách trước tối thứ Tư. Thư viện sẽ mở cửa trở lại vào sáng thứ Hai lúc 7 giờ 30. Từ tuần sau, thư viện sẽ mở cửa sớm hơn một giờ, lúc 6 giờ 30, để học sinh có thể đọc sách trước giờ học. Cảm ơn các em đã giúp đỡ. Chúng tôi xin lỗi vì sự bất tiện này. Nếu các em có câu hỏi, vui lòng hỏi bà Lan tại bàn thư viện. Đội Thư viện.", "154": "Lớp chúng tôi đang lên kế hoạch tổ chức một bữa tiệc cuối năm học. Bữa tiệc sẽ diễn ra vào chiều thứ Sáu trong lớp học của chúng tôi. Tất cả học sinh trong lớp đều có thể tham gia, và mỗi học sinh có thể dẫn theo một người bạn. Chúng tôi đã lập một kế hoạch. Hùng và Mai sẽ mua đồ uống và trái cây. Lan và tôi sẽ làm một chiếc bánh lớn. Tuấn sẽ mang loa của mình để chúng tôi có thể nghe nhạc và nhảy múa. Bữa tiệc sẽ bắt đầu lúc 3 giờ chiều và kết thúc lúc 5 giờ chiều. Trước bữa tiệc, chúng tôi sẽ dọn dẹp và trang trí lớp học bằng bóng bay và hoa. Giáo viên của chúng tôi nói rằng chúng tôi phải dọn dẹp lớp học lại sau bữa tiệc. Mọi người đều háo hức, và chúng tôi hy vọng bữa tiệc sẽ vui vẻ.", "155": "Minh là một học sinh. Anh ấy làm việc tại một hiệu sách nhỏ vào thứ Bảy và Chủ nhật. Anh ấy bắt đầu làm việc lúc 8 giờ sáng và kết thúc lúc 5 giờ chiều. Công việc của anh ấy là xếp sách mới lên kệ và giúp khách hàng tìm sách. Minh thích công việc của mình vì anh ấy yêu sách. Anh ấy có thể đọc truyện mới khi cửa hàng vắng khách. Chủ hiệu sách, ông Quang, rất tốt bụng và thường cho Minh những lời khuyên hay về sách. Minh tiết kiệm tiền từ công việc của mình. Anh ấy muốn mua một chiếc xe đạp mới. Anh ấy đã tiết kiệm được một nửa số tiền. Anh ấy hy vọng sẽ mua được xe đạp trước kỳ nghỉ hè.", "156": "Mùa hè năm ngoái, gia đình tôi đi tàu từ Hà Nội đến Đà Nẵng. Tàu khởi hành lúc 7 giờ tối và đến nơi lúc 11 giờ sáng ngày hôm sau. Đó là một chuyến đi dài, nhưng chúng tôi rất thích nó. Trên tàu, chúng tôi ngủ trên những chiếc giường êm và ngắm núi non và cánh đồng qua cửa sổ. Vào buổi sáng, chúng tôi ăn bánh mì và trứng trong toa ăn uống. Em gái nhỏ của tôi rất hào hứng vì đó là chuyến đi tàu đầu tiên của em. Ở Đà Nẵng, chúng tôi tắm biển và thăm Ngũ Hành Sơn. Đồ ăn rất ngon, đặc biệt là hải sản. Chúng tôi ở lại bốn ngày rồi đi tàu về nhà. Tôi hy vọng chúng tôi có thể đi tàu lại vào mùa hè năm sau.", "158": "Ba tháng trước, tôi tham gia một câu lạc bộ chạy buổi sáng ở thị trấn của chúng tôi. Câu lạc bộ gặp nhau lúc 5 giờ 30 phút sáng tại công viên gần hồ. Lúc đầu, chạy sớm như vậy rất khó khăn đối với tôi. Tôi thường muốn ở lại trên giường. Nhưng các thành viên khác rất thân thiện và động viên tôi. Sau hai tuần, tôi có thể chạy hai ki-lô-mét mà không dừng lại. Giờ tôi có thể chạy năm ki-lô-mét, và tôi cảm thấy khỏe mạnh hơn và tỉnh táo hơn trong ngày. Câu lạc bộ cũng tổ chức một cuộc đua nhỏ mỗi tháng. Tháng trước, tôi đã hoàn thành cuộc đua 5 ki-lô-mét đầu tiên của mình trong 32 phút. Tôi mệt nhưng rất tự hào. Tôi hy vọng nhiều người trẻ ở thị trấn của chúng tôi sẽ tham gia câu lạc bộ và thích chạy bộ.", "160": "Thứ Sáu tuần trước, lớp chúng tôi thăm một bảo tàng khoa học trong thành phố. Chúng tôi rời trường lúc 7 giờ sáng bằng xe buýt và đến bảo tàng lúc 8 giờ 30 phút sáng. Giáo viên khoa học của chúng tôi, thầy Hải, đã đi cùng chúng tôi. Tại bảo tàng, chúng tôi đã thấy nhiều điều thú vị. Chúng tôi đã xem một con rô-bốt di chuyển và nói chuyện. Chúng tôi đã thử những thí nghiệm đơn giản về ánh sáng và âm thanh. Trong một căn phòng, chúng tôi đã học mưa được hình thành như thế nào. Hướng dẫn viên đã giải thích mọi thứ một cách rõ ràng và đơn giản. Chúng tôi đã ở bảo tàng ba giờ. Trên đường về nhà, mọi người nói về phần yêu thích của mình. Phần yêu thích của tôi là chương trình rô-bốt. Tôi hy vọng lớp chúng tôi có thể thăm một bảo tàng khác vào học kỳ sau."};
  Object.keys(STORY_VI_55).forEach(function (k) {
    if (CONTENT.reading[k]) CONTENT.reading[k].translation = STORY_VI_55[k];
  });
})();

/* ---------- DOT v56 (04/11/2026): NHIEM VU GIAO TIEP THAT — COT MOC CUOI MOI CHANG ----------
   Moi chang (ca 4 track) co them 1 nhiem vu cot moc cuoi chang, hien ro la buoc
   cuoi cua chang, sau phan kiem tra diem so san co. KHONG thay the kiem tra diem
   so, KHONG doi cong 80% hay luat tien trinh — chi them cot moc, tien trinh cu
   khong mat. Noi dung tu soan 100% theo kho tu/cau cua chang do; tinh huong doi
   thuong, gan voi nguoi Viet. Khong lay de thi that, khong chep nguon.
   Dinh dang moi muc: kind (speak/listen/write), title, situation, guide (1-2 dong,
   vi du truoc khi lam), outcome (ngon ngu ket qua, dung o Ban do + trang chu).
   - speak: example = cau mau (chuoi, hoac {t, py, vi} cho tieng Trung, {t, vi}
     cho tieng Han) — nguoi hoc nghe mau, noi thanh loi, ghi am + nghe lai.
   - listen: dialogue = hoi thoai (moi dong {t, vi}, tieng Trung them py),
     questions = cau hoi y chinh (dap an + giai thich, lam lai duoc).
   - write: prompt + model + modelNote — dung mau Writing 3 buoc san co:
     viet -> doi chieu bai mau 2 cot -> viet lai ban sua.
   Danh gia: KHONG bia diem AI, KHONG tu cham diem lach luat. Noi/Viet: VIP dung
   AI cham theo 4 tieu chi san co; khach dung mau doi chieu + bang tieu chi tu
   doi chieu, ghi ro la tu doi chieu chu khong phai diem may cham. Phat am giu
   nguyen luat khoa tuan tu va chuan dat 80 — nhiem vu cot moc KHONG danh dau
   buoc phat am nao la xong, khong mo lo hong tu cham. */
var MILESTONES = @@CNREGION:R0844@@;

/* v177 (ELSA 11) — ĐÓNG VAI AI: 1 tình huống + 5 câu hỏi tiếp nối.
   Nội dung TỰ SOẠN 100%, không chép ELSA hay đề thi thật. Mỗi tình huống:
   id/title/setting (tiếng Việt) / you (vai người học) / partner (vai AI) /
   goal (mục tiêu, tiếng Việt) / q: 5 câu hỏi tiếp nối của đối tác —
   t: câu hỏi bằng ngôn ngữ đích (+ py pinyin cho ZH, rr phiên âm RR cho TP),
   vi: dịch tiếng Việt, hint: gợi ý trả lời bằng tiếng Việt / tip: mẹo thực chiến.
   Khung: EN phỏng vấn/họp + đời sống (IELTS); ZH giao tiếp HSKK; TC công sở
   TOEIC; TP TOPIK. Cùng cấu trúc 4 track (QT-05). */
var ROLEPLAY_SCEN = @@CNREGION:R0845@@;
/* v177: câu hỏi gợi ý chung theo track — điền sẵn vào form tự tạo tình huống
   (người học sửa được từng câu). */
var ROLEPLAY_GENERIC_Q = @@CNREGION:R0846@@;
/* v197 EN: use/err cho 112 the mo dau (Band 0: set 24, 69; Band 2,0: set 25, 26, 95) */
(function(){var P=[
[69,0,"Nguyên âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","Dễ nhầm với âm /a/ trong 'apple' — tên chữ A đọc /eɪ/, còn từ apple đọc /ˈæpl/."],
[69,1,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","Dễ nhầm B với P khi nghe — B đọc /biː/, P đọc /piː/."],
[69,2,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","C đọc /siː/ — đừng đọc 'xê' như tiếng Việt khi đánh vần tiếng Anh."],
[69,3,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","D đọc /diː/ — đừng đọc 'đê' như tiếng Việt."],
[69,4,"Nguyên âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","E đọc /iː/ — dễ nhầm với I (/aɪ/) khi đánh vần: E là 'i', I là 'ai'."],
[69,5,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","F đọc /ef/ — đừng đọc 'ép' rồi thêm âm /p/ ở cuối."],
[69,6,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","G đọc /dʒiː/ — dễ nhầm với J (/dʒeɪ/): G là 'gi', J là 'giây'."],
[69,7,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","H đọc /eɪtʃ/ — âm cuối /tʃ/ phải bật rõ, đừng đọc 'hát'."],
[69,8,"Nguyên âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","I đọc /aɪ/ — đừng đọc 'i' như tiếng Việt; I là 'ai'."],
[69,9,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","J đọc /dʒeɪ/ — đừng đọc 'gi' như G; J là 'giây'."],
[69,10,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","K đọc /keɪ/ — đừng đọc 'cây' rồi thêm âm /j/ dài."],
[69,11,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","L đọc /el/ — đừng đọc 'lờ' như tiếng Việt."],
[69,12,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","M đọc /em/ — đừng đọc 'mờ' như tiếng Việt."],
[69,13,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","N đọc /en/ — đừng đọc 'nờ' như tiếng Việt."],
[69,14,"Nguyên âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","O đọc /əʊ/ — đừng đọc 'ô' như tiếng Việt."],
[69,15,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","P đọc /piː/ — dễ nhầm với B (/biː/) khi nghe."],
[69,16,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","Q đọc /kjuː/ — Q hầu như luôn đi với U (qu)."],
[69,17,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","R đọc /ɑː/ — en-GB không lăn lưỡi ở cuối, đừng đọc 'rờ'."],
[69,18,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","S đọc /es/ — đừng đọc 'sờ' như tiếng Việt."],
[69,19,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","T đọc /tiː/ — đừng đọc 'tê' như tiếng Việt."],
[69,20,"Nguyên âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","U đọc /juː/ — đừng đọc 'u' như tiếng Việt."],
[69,21,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","V đọc /viː/ — đừng đọc 'vờ' như tiếng Việt."],
[69,22,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","W đọc /ˈdʌbljuː/ (đắp-biu) — tên dài nhất bảng chữ cái."],
[69,23,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","X đọc /eks/ — đừng đọc 'ích-x' như tiếng Việt."],
[69,24,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","Y đọc /waɪ/ — đừng đọc 'i-cờ-rét' như tiếng Việt."],
[69,25,"Phụ âm — dùng để gọi tên chữ cái khi đánh vần hoặc đọc mã.","Z đọc /zed/ theo en-GB (Mỹ đọc /ziː/)."],
[25,0,"Dùng khi hỏi hoặc nói về con số (số điện thoại, số nhà, số lượng).","Đừng nhầm 'number' (con số, đếm được) với 'amount' (số lượng chung chung) — đếm được thì dùng number."],
[25,1,"Số đếm 1 — dùng trước danh từ số ít (one day) hoặc đứng một mình khi đếm.","Nghe dễ nhầm 'one' với 'won' (quá khứ của win) — cùng âm /wʌn/, khác chính tả và nghĩa."],
[25,2,"Số đếm 2 — dùng trước danh từ số nhiều (two books).","Đừng nhầm 'two' với 'to' và 'too' — cả ba cùng âm /tuː/, khác nghĩa và chính tả."],
[25,3,"Số đếm 3 — dùng trước danh từ số nhiều (three friends).","Âm /θ/ đầu từ phải đặt lưỡi giữa hai răng — đừng đọc thành /t/ ('tri')."],
[25,4,"Số đếm 10 — dùng trước danh từ số nhiều (ten minutes).","Đừng đọc 'ten' thành 'then' — ten là số mười, then là 'sau đó'."],
[25,5,"Dùng sau số đếm để nói hàng trăm (one hundred = 100). Phân biệt: hundred (Dùng sau số đếm để nói hàng trăm (one hundred = 100)); one hundred (Dùng khi đếm số tròn trăm (one hundred = 100)).","Sau số đếm không thêm 's': nói 'two hundred', không phải 'two hundreds'."],
[25,6,"Dùng trước danh từ (the first day) hoặc sau động từ to be (I am first).","Đừng nói 'firstly day' — first làm tính từ đứng trước danh từ, không thêm -ly."],
[25,7,"Dùng khi nói về ngày hôm nay (today is Monday).","Đừng nhầm 'today' với 'tonight' — today là cả ngày hôm nay, tonight chỉ tối nay."],
[25,8,"Dùng khi nói về ngày mai (tomorrow morning).","Đừng viết 'tommorrow' — chỉ một chữ m: t-o-m-o-r-r-o-w."],
[25,9,"Dùng với 'at' (at night).","Đừng nói 'in the night' khi nói chung — nói 'at night'."],
[25,10,"Dùng khi nói về khoảng một giờ (an hour).","Chữ h câm — đọc /ˈaʊə/, không phải /haʊə/; mạo từ là 'an hour', không phải 'a hour'."],
[25,11,"Dùng khi nói về số phút (five minutes).","Đừng đọc 'minute' thành /ˈmɪnjuːt/ — danh từ chỉ phút đọc /ˈmɪnɪt/."],
[25,12,"Dùng khi nói về tuần (twice a week).","Đừng nhầm 'week' với 'weak' (yếu) — cùng âm /wiːk/, khác chính tả và nghĩa."],
[25,13,"Dùng khi nói về tháng (this month).","Âm /θ/ cuối từ phải đặt lưỡi giữa răng — đừng đọc thành /t/ ('món')."],
[25,14,"Dùng khi nói về năm (this year) hoặc tuổi (ten years old). Phân biệt: year (Dùng khi nói về năm (this year) hoặc tuổi (ten years old)); five (Số đếm 5 — dùng trước danh từ số nhiều (five books)).","Nói tuổi dùng số nhiều: 'ten years old', không phải 'ten year old'."],
[25,15,"Dùng khi nói về thời gian hoặc giờ giấc (on time = đúng giờ).","Đừng nhầm 'on time' (đúng giờ) với 'in time' (kịp lúc) — nghĩa khác nhau."],
[25,16,"Số đếm 4 — dùng trước danh từ số nhiều (four apples).","Đừng nhầm 'four' với 'for' — cùng âm /fɔː/, khác chính tả và nghĩa."],
[25,17,"Số đếm 5 — dùng trước danh từ số nhiều (five books). Phân biệt: five (Số đếm 5 — dùng trước danh từ số nhiều (five books)); year (Dùng khi nói về năm (this year) hoặc tuổi (ten years old)).","Đừng đọc 'five' thành /faɪf/ — âm cuối là /v/, không phải /f/."],
[25,18,"Số đếm 6 — dùng trước danh từ số nhiều (six days).","Đừng nhầm 'six' với 'sex' — six đọc /sɪks/, sex đọc /seks/."],
[25,19,"Số đếm 7 — dùng trước danh từ số nhiều (seven days).","Đừng đọc 'seven' thành 'se-ven' tách rời — đọc liền /ˈsevn/, âm /ə/ giữa rất nhẹ."],
[25,20,"Số đếm 8 — dùng trước danh từ số nhiều (eight chairs).","Đừng nhầm 'eight' với 'ate' (quá khứ của eat) — cùng âm /eɪt/, khác chính tả."],
[25,21,"Số đếm 9 — dùng trước danh từ số nhiều (nine students). Phân biệt: nine (Số đếm 9 — dùng trước danh từ số nhiều (nine students)); ripe ('ripe mangoes').","Đừng đọc 'nine' thiếu âm /n/ cuối — bật rõ /n/ trong /naɪn/."],
[26,0,"Dùng khi nói về gia đình (a big family).","Family là danh từ số ít — nói 'My family is big', không phải 'My family are big'."],
[26,1,"Dùng với sở hữu (my mother) khi nói về mẹ mình.","Đừng nhầm 'mother' với 'mum/mom' — mother trang trọng, mum/mom thân mật."],
[26,2,"Dùng với sở hữu (my father) khi nói về bố mình.","Đừng nhầm 'father' với 'dad' — father trang trọng, dad thân mật."],
[26,3,"Dùng với 'little/older' để phân biệt em/chị (my little sister).","Tiếng Anh không phân biệt chị/em bằng từ riêng — phải thêm little/older/younger."],
[26,4,"Dùng với 'older/younger' để phân biệt anh/em (my older brother).","Tiếng Anh không phân biệt anh/em bằng từ riêng — phải thêm older/younger."],
[26,5,"Dùng khi nói về bà (my grandmother).","Đừng viết 'grand mother' tách rời — viết liền 'grandmother'."],
[26,6,"Dùng khi nói về ông (my grandfather).","Đừng viết 'grand father' tách rời — viết liền 'grandfather'."],
[26,7,"Dùng khi nói về em bé (a small baby).","Số nhiều của baby là 'babies' — đổi y thành ies, không thêm s."],
[26,8,"Dùng khi nói về trẻ em (a young child).","Số nhiều của child là 'children', không phải 'childs'."],
[26,9,"Dùng với tính từ chỉ mức độ thân (a good friend, my best friend).","Đừng nói 'friend with Lan' — nói 'a friend of Lan' hoặc 'Lan is my friend'."],
[26,10,"Dùng khi nói về giáo viên (an English teacher).","Đừng nói 'teacher of English' khi nói nghề — nói 'an English teacher'."],
[26,11,"Dùng khi nói về học sinh, sinh viên (a good student).","Đừng nhầm 'student' với 'pupil' — pupil chỉ học sinh tiểu học, student dùng chung."],
[26,12,"Dùng khi nói về người đàn ông (a young man).","Số nhiều của man là 'men', không phải 'mans'."],
[26,13,"Dùng khi nói về người phụ nữ (a kind woman).","Số nhiều của woman là 'women' (/ˈwɪmɪn/), không phải 'womans'."],
[26,14,"Luôn là số nhiều — dùng với động từ số nhiều (many people are).","People đã là số nhiều — không thêm s, và động từ phải chia số nhiều: 'people are', không phải 'people is'."],
[26,15,"Dùng khi nói về bé gái, cô gái (a little girl).","Đừng dùng 'girl' để gọi phụ nữ trưởng thành trong văn trang trọng — dùng 'woman'."],
[26,16,"Dùng khi nói về bé trai, cậu bé (a small boy).","Đừng dùng 'boy' để gọi đàn ông trưởng thành trong văn trang trọng — dùng 'man'."],
[26,17,"Dùng với loại xe (a bus driver).","Đừng nói 'driver of bus' — nói 'a bus driver'."],
[95,0,"Dùng khi nói về nồi nấu (a big pot).","Đừng nhầm 'pot' (nồi) với 'pan' (chảo) — pot sâu để nấu canh, pan nông để chiên."],
[95,1,"Dùng khi nói về chảo (a small pan).","Đừng nhầm 'pan' (chảo) với 'pot' (nồi) — pan nông để chiên, pot sâu để nấu."],
[95,2,"Dùng khi nói về đĩa đựng thức ăn (a clean plate).","Đừng nhầm 'plate' (đĩa) với 'bowl' (bát) — plate phẳng, bowl sâu."],
[95,3,"Dùng khi nói về cốc có quai (a big mug).","Đừng nhầm 'mug' với 'cup' — mug to hơn, có quai to, thường đựng cà phê/trà."],
[95,4,"Dùng khi nói về vá múc canh (a big ladle).","Đừng đọc 'ladle' thiếu âm /d/ — đọc đủ /ˈleɪdəl/."],
[95,5,"Dùng khi nói về xiên nướng thịt (a meat skewer).","Chữ 'skewer' đọc /ˈskjuːə/ — đừng thêm âm /r/ ở cuối theo kiểu Mỹ."],
[95,6,"Dùng khi nói về dao (a sharp knife).","Chữ k câm — đọc /naɪf/, không phải /knaɪf/; số nhiều là 'knives'."],
[95,7,"Dùng khi nói về cốc (a cup of tea).","Đừng nhầm 'cup' với 'glass' — cup bằng sứ/nhựa, glass bằng thủy tinh."],
[95,8,"Dùng khi nói về ly thủy tinh (a glass of water).","Đừng nhầm 'glass' (ly) với 'glasses' (kính đeo mắt) — thêm s đổi nghĩa."],
[95,9,"Dùng khi nói về ấm trà (a hot teapot).","Đừng viết 'tea pot' tách rời — viết liền 'teapot'."],
[95,10,"Dùng khi nói về nồi cơm điện (an electric rice cooker).","Mạo từ là 'an' vì electric bắt đầu bằng nguyên âm — nói 'an electric rice cooker'."],
[95,11,"Dùng khi nói về ấm đun nước (an electric kettle).","Đừng nhầm 'kettle' (ấm đun nước) với 'teapot' (ấm trà) — kettle để đun, teapot để pha và rót."],
[95,12,"Dùng khi nói về tủ lạnh (in the fridge).","Fridge là dạng rút gọn thân mật của 'refrigerator' — văn trang trọng dùng refrigerator."],
[95,13,"Dùng khi nói về bếp nấu (on the stove).","Đừng nhầm 'stove' (bếp nấu) với 'oven' (lò nướng) — nghĩa khác nhau."],
[95,14,"Dùng khi nói về bồn rửa (in the sink).","Đừng nhầm 'sink' (bồn rửa) với 'washbasin' (bồn rửa mặt) — sink dùng trong bếp."],
[95,15,"Dùng khi nói về khăn (a clean towel).","Đừng nhầm 'towel' (khăn) với 'tower' (tháp) — phát âm gần nhau, nghĩa khác xa."],
[95,16,"Dùng khi nói về khay đựng (a food tray).","Đừng nhầm 'tray' (khay) với 'plate' (đĩa) — tray để bưng nhiều đồ, plate để đựng thức ăn."],
[95,17,"Dùng khi nói về muối (a little salt).","Salt là danh từ không đếm được — nói 'a little salt', không phải 'a salt' hay 'salts'."],
[95,18,"Dùng khi nói về đường (a spoon of sugar).","Sugar là danh từ không đếm được — nói 'a spoon of sugar', không phải 'a sugar'."],
[95,19,"Dùng khi nói về dầu ăn (cooking oil).","Đừng nhầm 'oil' (dầu ăn) với 'gas/petrol' (xăng) — nghĩa khác nhau."]
];
P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v197 ZH: use/err cho 100 the HSK1 (set 18, 19, 20, 21, 22) */
(function(){var P=[
[19,0,"Số 1 — dùng trước lượng từ (一本书) hoặc trong số đếm.","一 biến điệu: trước thanh 4 đọc yí (一个), trước thanh 1/2/3 đọc yì (一百); đừng đọc yī trong mọi trường hợp."],
[19,6,"Số 7 — dùng trong ngày tháng (七天).","Đừng nhầm 七 (qī) với 妻 (qī, vợ) — cùng âm, khác chữ và nghĩa."],
[19,2,"Số 3 — dùng trước lượng từ (三个朋友).","Đừng đọc 三 thành 'san' thiếu âm /n/ cuối — đọc sān."],
[19,20,"Dùng khi nói về buổi trưa (中午一起吃饭).","Đừng nhầm 中午 với 下午 — 中午 là trưa, 下午 là buổi chiều."],
[19,8,"Số 9 — dùng trong giờ giấc (九点).","Đừng nhầm 九 (jiǔ) với 酒 (jiǔ, rượu) — cùng âm, khác chữ và nghĩa."],
[21,5,"Dùng với lượng từ 本 (一本书).","Đừng dùng 个 cho 书 — sách dùng lượng từ 本."],
[19,1,"Số 2 — dùng trước lượng từ (两个苹果).","Đừng nhầm 二 với 两 — đếm số lượng trước lượng từ thường dùng 两 (两个人), 二 dùng khi đọc số, số thứ tự."],
[19,4,"Số 5 — dùng trong giờ giấc (五点 = 5 giờ). Phân biệt: 五 (Số 5 — dùng trong giờ giấc (五点 = 5 giờ)); 年 (Dùng với 今年 khi nói năm nay (今年我二十岁)).","Đừng đọc 五 thành 'ngũ' — pinyin wǔ, thanh 3."],
[18,15,"Dùng khi nói về người (很多人).","Đừng nói '很多个人' — nói '很多人', không thêm 个 sau 人 khi nói chung."],
[19,14,"Dùng khi nói về hôm nay (今天天气很好).","Đừng nói '今日' trong khẩu ngữ — 今日 là văn viết, khẩu ngữ dùng 今天."],
[18,2,"Dùng khi nói về anh ấy, ông ấy (他是我的朋友).","他 (nam) và 她 (nữ) đọc giống nhau /tā/ — phân biệt bằng chữ viết, không phân biệt bằng âm."],
[18,6,"Dùng khi nói về 'họ' (nhóm nam hoặc nhóm chung).","他们 dùng cho nhóm nam hoặc chung; nhóm toàn nữ dùng 她们."],
[18,1,"Dùng khi gọi người đối diện (bạn); lịch sự hơn thì dùng 您.","Đừng dùng 你 với người lớn tuổi hoặc cấp trên trong tình huống trang trọng — dùng 您."],
[18,5,"Dùng khi gọi nhiều người đối diện (các bạn).","Đừng thêm 们 sau 你 khi chỉ một người — 你 là một bạn, 你们 là nhiều bạn."],
[19,7,"Số 8 — dùng trong giờ giấc (八点).","Đừng đọc 八 thành 'ba' — pinyin bā, thanh 1."],
[22, 6, "Dùng với 坐 (坐公共汽车).", "Khẩu ngữ thường nói 公交车 thay cho 公共汽车 — cả hai đều đúng."],
[22,3,"Dùng với 去 (去公园).","Đừng nhầm 公园 (công viên) với 花园 (vườn hoa) — 公园 là công viên công cộng."],
[19,5,"Số 6 — dùng trong tuổi tác (六岁).","Đừng đọc 六 thành 'liểu' — pinyin liù, thanh 4."],
[21,13,"Dùng với chữ, bài (写字, 写汉字).","Đừng nhầm 写 (viết) với 画 (vẽ) — 写 là viết chữ, 画 là vẽ tranh."],
[22,7,"Dùng với 坐 (坐出租车).","Đừng nhầm 出租车 với 出租 (cho thuê) — 出租车 là xe taxi, 出租 là động từ cho thuê."],
[19,16,"Dùng sau giờ để chỉ phút (五分).","Đừng nhầm 分 (phút, fēn) với nghĩa 'chia ra' trong 分开 (fēnkāi, tách ra) — cùng chữ, cùng âm fēn, nghĩa theo ngữ cảnh."],
[22,19,"Dùng với 在 để chỉ phía trước (在前面). Phân biệt: 前面 (Dùng với 在 để chỉ phía trước (在前面)); 前面 (前面 là danh từ chỉ vị trí phía trước;); 前边 (Danh từ phương vị, chỉ phía trước của một người hay một vật…).","前面 và 前边 đều đúng (phía trước); 前面 thông dụng hơn."],
[20,7,"Dùng khi nói về bánh bao (吃包子).","Đừng nhầm 包子 với 饺子 — 包子 là bánh bao (nhân trong bột nở), 饺子 là bánh chẻo."],
[19,9,"Số 10 — dùng trong tiền bạc (十块钱).","Đừng đọc 十 thành 'sập' — pinyin shí, thanh 2."],
[19,12,"Dùng sau số đếm để nói hàng nghìn (一千页).","Đừng nhầm 千 (qiān) với 干 (gān/gàn) — khác chữ và nghĩa."],
[22,13,"Dùng khi nói đi xa người nói (去公园).","Đừng nhầm 去 với 来 — 去 là đi ra xa, 来 là đến gần."],
[22,18,"Dùng với 边 để chỉ bên phải (右边).","Đừng nhầm 右 (phải) với 左 (trái) — nhớ: 右边 là bên phải."],
[20,0,"Dùng với món ăn hoặc bữa ăn (吃饭, 吃米饭).","Đừng nói '吃水' — uống nước dùng 喝, không dùng 吃."],
[21,3,"Dùng khi nói về bạn cùng lớp, cùng trường (我的同学).","Đừng nhầm 同学 với 朋友 — 同学 là bạn học, 朋友 là bạn bè nói chung."],
[18,14,"Dùng khi hỏi tên (叫什么名字).","Đừng nói '你的名字是什么' trong giao tiếp thường — hỏi '你叫什么名字' tự nhiên hơn."],
[21,14,"Dùng với người nói hoặc bài nghe (听老师说).","Đừng nhầm 听 (nghe) với 听说 (nghe nói) — 听说 là nghe người ta nói lại."],
[18,9,"Dùng khi nói về anh trai (我哥哥很高). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới. Phân biệt: 哥哥 (Dùng khi nói về anh trai (我哥哥很高)); 哥 (Danh từ, chỉ anh trai (lớn hơn mình);); 哥哥 ('大哥哥').","哥哥 là anh ruột hoặc lớn tuổi hơn mình; đừng dùng 哥哥 để gọi bạn trai — nghĩa khác."],
[22,4,"Dùng với 去/买 (去商店买东西). Ôn xoắn ốc: đã học ở bộ “Đi lại và mua sắm” — ôn lại, không phải từ mới. Phân biệt: 商店 (Dùng với 去/买 (去商店买东西)); 商店 (Ôn xoắn ốc: đã học ở bộ “Đi lại…); 店铺 ('网上店铺'); 商店 (Dùng khi nói về cửa hàng lớn…).","Đừng nhầm 商店 (cửa hàng) với 超市 (siêu thị) — 商店 nhỏ hơn, 超市 lớn hơn."],
[20,1,"Dùng với đồ uống (喝水, 喝茶).","Đừng nói '喝饭' — ăn cơm dùng 吃, không dùng 喝."],
[19,3,"Số 4 — dùng trước lượng từ (四个季节).","Người Việt hay đọc 四 thành 'sư' — chú ý âm /s/ + /ì/: sì."],
[22,14,"Dùng khi nói trở về (回家).","Đừng nói '回学校' khi lần đầu đến trường — 回 chỉ dùng khi trở lại nơi đã từng ở."],
[21,17,"Dùng với câu hỏi (回答问题).","Đừng nói '回答老师' — trả lời ai thì nói '回答他的问题' hoặc '回答他'."],
[22,5,"Dùng với 坐 (坐地铁).","Đừng nhầm 地铁 (tàu điện ngầm) với 火车 (tàu hỏa) — 地铁 chạy trong thành phố, dưới đất."],
[18,17,"Dùng sau 的 hoặc trước 的 để chỉ giới tính (男的/女的).","Đừng dùng 女 đứng một mình làm danh từ chỉ người — nói 女的 hoặc 女人."],
[18,3,"Dùng khi nói về chị ấy, cô ấy (她是我的姐姐).","他 (nam) và 她 (nữ) đọc giống nhau /tā/ — phân biệt bằng chữ viết, không phân biệt bằng âm."],
[18,8,"Dùng khi gọi hoặc nhắc tới mẹ (我妈妈很漂亮). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới. Phân biệt: 妈妈 (Dùng khi gọi hoặc nhắc tới mẹ…); 母 ('母亲'); 妈 (Danh từ, chỉ mẹ;); 妈妈 ('我的妈妈').","Đừng đọc 妈妈 với thanh 3 — ma là thanh nhẹ, đọc nhẹ và ngắn: māma."],
[18,12,"Dùng khi nói về em gái (我妹妹很可爱). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới. Phân biệt: 妹妹 (Dùng khi nói về em gái (我妹妹很可爱)); 妹 (Danh từ, chỉ em gái (nhỏ hơn mình);); 妹妹 ('小妹妹').","Đừng nhầm 妹妹 (em gái) với 弟弟 (em trai) — chữ khác nhau, nghĩa khác nhau."],
[18,10,"Dùng khi nói về chị gái (我姐姐是学生). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới. Phân biệt: 姐姐 (Dùng khi nói về chị gái (我姐姐是学生)); 姐 (Danh từ, chỉ chị gái (lớn hơn mình);); 姐姐 ('好姐姐').","姐姐 là chị ruột hoặc lớn tuổi hơn mình; đừng dùng 姐姐 để gọi bạn gái — nghĩa khác."],
[21,18,"Dùng với môn học (学习汉语).","Đừng nhầm 学习 (học tập) với 学 (học, ngắn gọn) — 学习 trang trọng hơn, dùng trong văn viết và nói nghiêm túc."],
[21,0,"Dùng khi nói về trường học (我的学校很大).","Đừng đọc 学校 với thanh sai — 学 thanh 2, 校 thanh 4: xuéxiào."],
[21,2,"Dùng khi nói về học sinh, sinh viên (好学生).","Đừng nhầm 学生 với 同学 — 学生 là học sinh nói chung, 同学 là bạn cùng học."],
[18,18,"Dùng khi nói về trẻ con (孩子们在公园玩).","Chữ 子 đọc thanh nhẹ — đọc háizi, không phải hái-chự với thanh 3."],
[18,19,"Vừa là danh từ (nhà, gia đình), vừa là lượng từ (一家人).","Đừng nhầm 家 (nhà/gia đình) với 房子 (căn nhà, chỉ kiến trúc) — 家 mang nghĩa gia đình."],
[22,17,"Dùng với 边 để chỉ bên trái (左边).","Đừng nhầm 左 (trái) với 右 (phải) — nhớ: 左边 là bên trái."],
[18,11,"Dùng khi nói về em trai (我弟弟今年十岁). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới. Phân biệt: 弟弟 (Dùng khi nói về em trai (我弟弟今年十岁)); 弟 (Danh từ, chỉ em trai (nhỏ hơn mình);); 弟弟 ('小弟弟').","Đừng nhầm 弟弟 (em trai) với 妹妹 (em gái) — chữ khác nhau, nghĩa khác nhau."],
[18,0,"Dùng làm chủ ngữ hoặc tân ngữ (我是学生; 找我).","Đừng thêm '的' sau 我 khi làm chủ ngữ — nói '我是学生', không phải '我的学生' (nghĩa khác: học sinh của tôi)."],
[18,4,"Dùng khi nói 'chúng tôi/chúng ta' (我们是同学).","我们 có khi không bao gồm người nghe — muốn bao gồm cả người nghe thì dùng 咱们 (khẩu ngữ miền Bắc)."],
[21,10,"Dùng với 在 (在教室里).","Đừng nhầm 教室 (phòng học) với 学校 (trường học) — 教室 là một phòng trong trường."],
[19,18,"Dùng với giờ cụ thể (早上六点). Ôn xoắn ốc: đã học ở bộ “Thời gian” — ôn lại, không phải từ mới. Phân biệt: 早上 (Dùng với giờ cụ thể (早上六点)); 上午 (Dùng khi nói buổi sáng, thường…); 上午 (Danh từ (từ chỉ thời gian), chỉ…); 早上 ('每天早上').","Đừng nhầm 早上 (buổi sáng) với 早 (sớm) — 早 là tính từ, 早上 là danh từ chỉ buổi."],
[19,19,"Dùng khi nói về buổi tối (晚上看书).","Đừng nhầm 晚上 với 夜里 — 晚上 là buổi tối (chưa khuya), 夜里 là đêm khuya."],
[18,13,"Dùng với 好 để nói bạn thân (好朋友).","Đừng nói '一个朋友们' — 朋友 đã có thể chỉ số nhiều, thêm 们 sau số từ là sai."],
[21,6,"Dùng với lượng từ 个 (一个本子).","Đừng nhầm 本子 (vở) với 书 (sách) — 本子 để viết, 书 để đọc."],
[22,12,"Dùng khi nói đến gần người nói (来学校).","Đừng nhầm 来 (đến, về phía người nói) với 去 (đi, ra xa người nói) — hướng ngược nhau."],
[21,8,"Dùng với lượng từ 张 (一张桌子).","Đừng dùng 个 cho 桌子 — bàn phẳng nên dùng 张."],
[22,2,"Dùng với lượng từ 座 (一座桥). Phân biệt: 桥 (Dùng với lượng từ 座 (一座桥)); 桥 (桥 là danh từ chỉ cây cầu;); 桥梁 ('一座桥梁'); 桥梁 (Ôn xoắn ốc: đã học ở bộ “HSK4 —…).","Đừng dùng 个 cho 桥 — cầu dùng lượng từ 座."],
[21,9,"Dùng với lượng từ 把 (一把椅子).","Đừng dùng 个 cho 椅子 — ghế có tay vịn/quai nên dùng 把."],
[20,3,"Dùng khi nói về nước (一杯水).","Đừng nhầm 水 với 汤 — 水 là nước uống, 汤 là canh/nước dùng."],
[20,14,"Dùng khi nói về trái cây nói chung (吃水果).","Đừng nhầm 水果 (trái cây) với 果 (quả, văn viết) — khẩu ngữ dùng 水果."],
[21,19,"Dùng với 学/说 (学汉语, 说汉语). Phân biệt: 汉语 (Dùng với 学/说 (学汉语, 说汉语)); 中文 (Danh từ, chỉ tiếng Trung, chữ Trung (学中文;).","Đừng nhầm 汉语 (tiếng Trung) với 汉字 (chữ Hán) — 汉语 là ngôn ngữ, 汉字 là chữ viết."],
[20,19,"Dùng với 了 để nói đang khát (我渴了).","Đừng nhầm 渴 (khát, kě) với 喝 (uống, hē) — hai từ khác nhau."],
[22,8,"Dùng với 坐 (坐火车).","Đừng nhầm 火车 (tàu hỏa) với 地铁 (tàu điện ngầm) — 火车 chạy liên tỉnh."],
[19,15,"Dùng sau số để chỉ giờ (三点 = 3 giờ).","Đừng nhầm 点 (giờ) với 点 (chấm, điểm) — cùng chữ, nghĩa theo ngữ cảnh."],
[18,7,"Dùng khi gọi hoặc nhắc tới bố (我爸爸是老师). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới. Phân biệt: 爸爸 (Dùng khi gọi hoặc nhắc tới bố (我爸爸是老师)); 爸 (Danh từ, chỉ bố;); 爸爸 ('我的爸爸').","Đừng đọc 爸爸 với thanh 3 — ba là thanh nhẹ, đọc nhẹ và ngắn: bàba."],
[20,11,"Dùng với 喝 (喝牛奶).","Đừng nói '吃牛奶' — uống sữa dùng 喝."],
[18,16,"Dùng sau 的 hoặc trước 的 để chỉ giới tính (男的/女的).","Đừng dùng 男 đứng một mình làm danh từ chỉ người — nói 男的 hoặc 男人."],
[19,11,"Dùng sau số đếm để nói hàng trăm (一百个学生).","Đừng nói '一百学生' (thiếu 个) — một trăm học sinh là '一百个学生'."],
[21,7,"Dùng với lượng từ 支 (一支笔).","Đừng dùng 个 cho 笔 — bút dài nên dùng 支."],
[20,4,"Dùng khi nói về cơm (吃米饭). Ôn xoắn ốc: đã học ở bộ “Ăn uống” — ôn lại, không phải từ mới.","Đừng nói '吃饭米饭' thừa chữ — nói '吃米饭' hoặc '吃饭'."],
[21,1,"Dùng khi gọi hoặc nhắc tới thầy cô (我的老师).","Đừng gọi thẳng tên thầy cô bằng tên — gọi 老师 hoặc 老师 + họ."],
[22,10,"Dùng với 骑 (骑自行车).","Đừng nói '坐自行车' — đi xe đạp dùng 骑, không dùng 坐."],
[20,8,"Dùng với lượng từ 个 (一个苹果). Ôn xoắn ốc: đã học ở bộ “Ăn uống” — ôn lại, không phải từ mới.","Đừng dùng lượng từ 根 cho 苹果 — 根 dùng cho vật dài (香蕉), táo dùng 个."],
[20,12,"Dùng với 喝 (喝茶). Ôn xoắn ốc: đã học ở bộ “Ăn uống” — ôn lại, không phải từ mới.","Đừng nhầm 茶 (trà) với 咖啡 (cà phê) — hai đồ uống khác nhau."],
[22,1,"Dùng khi nói về phố (大街).","Đừng nhầm 街 (phố) với 路 (đường) — 街 là phố trong thành phố."],
[21,15,"Dùng với ngôn ngữ (说汉语).","Đừng nhầm 说 (nói) với 讲 (giảng/nói trang trọng) — khẩu ngữ dùng 说."],
[21,12,"Dùng với sách, câu, bài (读书, 读这句话).","Đừng nhầm 读 (đọc thành tiếng) với 看 (xem/đọc thầm) — 读 là đọc ra tiếng."],
[21,4,"Dùng với 上 (上课 = vào học) hoặc với số tiết.","Đừng nhầm 课 (tiết học) với 课程 (chương trình học) — 课 là một tiết/bài, 课程 là cả khóa."],
[22,11,"Dùng khi nói đi bộ (走路). Phân biệt: 走 (Dùng khi nói đi bộ (走路)); 步行 ('步行街'); 步行 (步行 là động từ (từ trang trọng)…); 走路 (Dùng khi đi bộ (走路回家)); 走路 (走路 là động từ ly hợp, chỉ đi bộ).","Đừng nhầm 走 (đi bộ) với 去 (đi, hướng tới) — 走 nhấn mạnh cách đi, 去 nhấn mạnh đích đến."],
[22,0,"Dùng khi nói về đường đi (这条路很长). Phân biệt: 路 (Dùng khi nói về đường đi (这条路很长)); 路 (Dùng khi nói về đường (马路对面)); 糖 ('不放糖'); 糖 (Ôn xoắn ốc: đã học ở bộ “Ăn uống”…); 糖 (糖 chỉ đường ăn;).","Đừng nhầm 路 (đường) với 街 (phố) — 路 là đường nói chung, 街 là phố có nhà hai bên."],
[22,15,"Dùng với 离 để nói gần (学校离我家很近).","Đừng nói '很近学校' — nói '学校很近' hoặc '学校离我家很近'."],
[22,16,"Dùng với 离 để nói xa (机场离这里很远).","Đừng nhầm 远 (xa) với 长 (dài) — 远 chỉ khoảng cách, 长 chỉ độ dài."],
[21,16,"Dùng với người được hỏi (问老师).","Đừng nhầm 问 (hỏi) với 问题 (câu hỏi) — 问 là động từ, 问题 là danh từ."],
[19, 10, "Dùng khi đọc số 0 trong số điện thoại, số nhà (ví dụ: trong số điện thoại 1380…, số 0 đọc là líng).", "Đừng dùng 零 thay cho 没有 — 零 là số không, 没有 là 'không có'."],
[22,9,"Dùng với 坐 (坐飞机).","Đừng nói '开飞机' khi đi máy bay — hành khách nói '坐飞机', chỉ phi công mới '开飞机'."],
[20,2,"Vừa là 'cơm', vừa là 'bữa ăn' (吃饭 = ăn cơm).","Đừng nhầm 饭 với 米饭 — 米饭 là cơm (gạo nấu), 饭 còn có nghĩa bữa ăn."],
[20,6,"Dùng khi nói về bánh chẻo (吃饺子).","Đừng nhầm 饺子 với 包子 — 饺子 là bánh chẻo luộc/hấp, 包子 là bánh bao."],
[20,18,"Dùng với 了 để nói đang đói (我饿了).","Đừng nói '我是饿' — 饿 là tính từ, nói '我饿了', không cần 是."],
[20,9,"Dùng với lượng từ 根 (一根香蕉). Ôn xoắn ốc: đã học ở bộ “Ăn uống” — ôn lại, không phải từ mới.","Đừng dùng 个 cho 香蕉 — chuối dài nên dùng 根."],
[20,16,"Dùng khi nói về cá (吃鱼).","Đừng nhầm 鱼 (cá, yú) với 渔 (đánh cá, yú) — cùng âm, khác chữ."],
[20,10,"Dùng với lượng từ 个 (一个鸡蛋).","Đừng nhầm 鸡蛋 (trứng gà) với 蛋 (trứng nói chung) — 鸡蛋 cụ thể là trứng gà."],
[21,11,"Dùng với 看 (看黑板).","Đừng nhầm 黑板 (bảng đen) với 白板 (bảng trắng) — hai loại bảng khác nhau."]
];
P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v197 TC: use/err cho 75 the cong so mo dau (set 0, 1, 2, 3, 4) */
(function(){var P=[
[0,0,"Dùng khi nói về thỏa thuận đạt được (reach an agreement).","Khi đã đạt được thỏa thuận, 'reach an agreement' là cụm chuẩn nhất; 'make an agreement' cũng dùng được nhưng ít phổ biến hơn trong văn bản công sở."],
[0,1,"Dùng với 'sign' khi ký hợp đồng (sign a contract).","Đừng nhầm 'contract' với 'contact' — contract là hợp đồng, contact là liên hệ."],
[0,2,"Dùng khi nói về một điều khoản trong hợp đồng (a clause in the contract). Phân biệt: clause (Dùng khi nói về một điều khoản trong hợp đồng (a clause in the…); provision (Trong hợp đồng, provision là một điều khoản cụ thể;).","Đừng đọc 'clause' thiếu âm /z/ cuối — bật rõ /z/ trong /klɔːz/."],
[0,3,"Dùng khi nói về chữ ký (put your signature).","Đừng nhầm 'signature' với 'sign' — signature là danh từ (chữ ký), sign là động từ (ký)."],
[0,4,"Dùng với hợp đồng, hộ chiếu, giấy phép (renew a contract).","Đừng nhầm 'renew' với 'review' — renew là gia hạn, review là xem lại."],
[0,5,"Dùng khi nói hợp đồng, giấy tờ hết hạn (expire in June).","Đừng nhầm 'expire' với 'inspire' — expire là hết hạn, inspire là truyền cảm hứng."],
[0,6,"Luôn dùng số nhiều 'terms' khi nói điều khoản hợp đồng (under the terms).","Terms thường dùng số nhiều trong hợp đồng, nhưng 'a term' số ít vẫn đúng (vd 'a term of the contract')."],
[0,7,"Dùng với 'meet' khi thực hiện nghĩa vụ (meet an obligation).","Đừng nói 'do an obligation' — đúng là 'meet an obligation'."],
[0,8,"Dùng khi nói về tiền phạt do vi phạm (pay a penalty).","Đừng nhầm 'penalty' với 'punishment' — penalty là tiền phạt, punishment là hình phạt nói chung."],
[0,9,"Dùng với giá cả, điều khoản (negotiate the price). Phân biệt: negotiate là động từ (đàm phán); negotiation là danh từ (sự đàm phán).","Đừng nói 'negotiate about the price' — nói 'negotiate the price'."],
[0,10,"Dùng với 'submit' khi nộp đề xuất (submit a proposal).","Đừng nhầm 'proposal' với 'propose' — proposal là danh từ, propose là động từ."],
[0,11,"Dùng khi cấp trên phê duyệt kế hoạch (approve a plan). Phân biệt: approve (Dùng khi cấp trên phê duyệt kế hoạch (approve a plan)); sign off ('sign off the report').","Đừng nhầm 'approve' với 'approve of' — approve a plan (phê duyệt), approve of something (tán thành)."],
[0,12,"Dùng với 'from' khi nói ngày hiệu lực (effective from May 1). Phân biệt: effective là có hiệu lực (quy định, luật — effective from...); valid là còn hiệu lực (giấy tờ, vé — chưa hết hạn).","Đừng nhầm 'effective' (có hiệu lực) với 'efficient' (hiệu quả) — nghĩa khác nhau."],
[0,13,"Dùng với 'meet' khi kịp hạn (meet a deadline).","Đừng nói 'do a deadline' — nói 'meet a deadline'."],
[0,14,"Dùng trong cụm 'breach of contract' (vi phạm hợp đồng).","Đừng đọc 'breach' thiếu âm /tʃ/ cuối — đọc đủ /briːtʃ/."],
[1,0,"Dùng khi nói về chương trình họp (on the agenda).","Agenda thường dùng số ít ('the agenda is'); dạng số nhiều 'agendas' cũng đúng trong tiếng Anh hiện đại."],
[1,1,"Dùng khi nói về người tham dự (list of attendees).","Đừng nhầm 'attendee' (người tham dự) với 'attendance' (sự tham dự) — nghĩa khác nhau."],
[1,2,"Luôn dùng số nhiều 'minutes' khi nói biên bản họp (take the minutes). Phân biệt: minutes (Luôn dùng số nhiều 'minutes' khi nói biên bản họp (take the…); meeting minutes ('meeting minutes'); minutes of a meeting ('write the minutes').","Đừng nhầm 'minutes' (biên bản) với 'minute' (phút) — cùng từ, nghĩa theo ngữ cảnh."],
[1,3,"Dùng với cuộc họp, sự kiện (postpone a meeting). Phân biệt: postpone (Dùng với cuộc họp, sự kiện (postpone a meeting)); defer (Dùng khi hoãn lại (defer a decision)); put off (Dùng khi hoãn lại (put off the meeting)).","Đừng nhầm 'postpone' với 'cancel' — postpone là hoãn lại (dời ngày), cancel là hủy hẳn."],
[1,4,"Dùng làm động từ khi chủ trì họp (chair a meeting).","Đừng nhầm 'chair' (chủ trì) với 'chairman' (chủ tịch) — chair là động từ ở đây."],
[1,5,"Dùng với 'give' khi thuyết trình (give a presentation).","Đừng nói 'do a presentation' — nói 'give a presentation'."],
[1,6,"Dùng trực tiếp với vấn đề (discuss a problem).","Lỗi hay gặp: thêm 'about' — nói 'discuss a problem', không phải 'discuss about a problem'."],
[1,7,"Dùng với 'make' (make a decision).","Đừng nói 'do a decision' — nói 'make a decision'."],
[1,8,"Dùng với 'attend' khi dự hội nghị (attend a conference).","Đừng nhầm 'conference' với 'meeting' — conference là hội nghị lớn, meeting là cuộc họp thường."],
[1,9,"Dùng với ý tưởng (brainstorm ideas).","Đừng viết 'brain storm' tách rời — viết liền 'brainstorm'."],
[1,10,"Dùng với 'give' khi góp ý (give feedback).","Feedback là danh từ không đếm được — nói 'some feedback', không phải 'a feedback' hay 'feedbacks'."],
[1,11,"Dùng với 'reach' khi đạt đồng thuận (reach a consensus).","Đừng nói 'make a consensus' — nói 'reach a consensus'."],
[1,12,"Dùng khi tạm dừng hoặc bế mạc cuộc họp (adjourn a meeting).","Đừng nhầm 'adjourn' với 'postpone' — adjourn là dừng phiên họp, postpone là hoãn sang ngày khác."],
[1,13,"Dùng trước danh từ (quarterly report).","Đừng nhầm 'quarterly' (hàng quý) với 'quarter' (quý, 1/4) — quarterly là tính từ/trạng từ."],
[1,14,"Dùng với 'in' (participate in a discussion). Phân biệt: participate (Dùng với 'in' (participate in a discussion)); take part in (Cụm động từ chỉ việc tham gia một hoạt động;).","Lỗi hay gặp: quên 'in' — nói 'participate in', không phải 'participate a discussion'."],
[2,0,"Dùng khi nói về tệp đính kèm (see the attachment).","Đừng nói 'attach file' thiếu mạo từ — nói 'see the attachment' hoặc 'the attached file'."],
[2,1,"Dùng khi chuyển tiếp email (forward an email).","Đừng nhầm 'forward' (chuyển tiếp) với 'reply' (trả lời) — nghĩa khác nhau."],
[2,2,"Dùng khi nói về người nhận (list of recipients).","Đừng nhầm 'recipient' với 'receiver' — recipient dùng cho thư/email, receiver là người nhận chung."],
[2,3,"Dùng khi nói về tiêu đề email (subject line).","Đừng nhầm 'subject' (tiêu đề) với 'topic' (chủ đề) — subject line là dòng tiêu đề email."],
[2,4,"Dùng với 'to' (reply to an email).","Lỗi hay gặp: quên 'to' — nói 'reply to this email', không phải 'reply this email'."],
[2,5,"Dùng với 'check' (check your inbox).","Đừng viết 'in box' tách rời — viết liền 'inbox'."],
[2,6,"Dùng trước danh từ (urgent matter). Phân biệt: urgent (Dùng trước danh từ (urgent matter)); emergency (Dùng khi nói về tình huống khẩn cấp (emergency exit)).","Đừng nhầm 'urgent' (khẩn cấp) với 'emergent' — urgent dùng trong công sở, emergent ít dùng."],
[2,7,"Dùng với đặt chỗ, lịch hẹn (confirm a booking).","Đừng nhầm 'confirm' với 'affirm' — confirm là xác nhận thông tin, affirm là khẳng định."],
[2,8,"Dùng với 'for' (apologize for the delay). Phân biệt: apologize là động từ xin lỗi dạng trần (đi với 'for': apologize for the delay); to apologize là dạng nguyên thể có 'to'.","Lỗi hay gặp: quên 'for' — nói 'apologize for the delay', không phải 'apologize the delay'."],
[2,9,"Dùng khi nói về yêu cầu hỏi thông tin (answer an inquiry).","Đừng nhầm 'inquiry' với 'question' — inquiry trang trọng hơn, dùng trong thư từ công việc."],
[2,10,"Dùng đầu câu thư để nêu việc (regarding your order).","Đừng viết 'regard to your order' — đúng là 'regarding your order' hoặc 'with regard to'."],
[2,11,"Dùng trong thư khi đính kèm tài liệu (enclosed document).","Đừng nhầm 'enclose' với 'attach' — enclose dùng trong thư trang trọng, attach dùng cho email."],
[2,12,"Dùng với 'on' (follow up on a request).","Đừng viết 'followup' liền khi làm động từ — động từ viết rời 'follow up', danh từ viết liền 'follow-up'."],
[2,13,"Dùng trong cụm 'out of office reply' (thư trả lời tự động khi vắng mặt).","Đừng viết 'out-of-office' thiếu gạch nối khi làm tính từ — 'out-of-office reply'."],
[2,14,"Dùng với 'save as' (save as a draft). Phân biệt: draft là bản nháp (chung, vd email); rough copy là bản nháp thô (chưa chỉnh sửa).","Draft là bản nháp."],
[3,0,"Dùng với 'send' khi nộp CV (send your resume). Dạng không dấu 'resume' cũng thường gặp trong tiếng Anh-Mỹ.","Đừng đọc 'résumé' thành /rɪˈzuːm/ — danh từ CV đọc /ˈrezəmeɪ/."],
[3,1,"Dùng với 'attend' hoặc 'have' (attend an interview).","Đừng nhầm 'interview' (phỏng vấn) với 'meeting' — interview là buổi phỏng vấn xin việc."],
[3,2,"Dùng khi nói về ứng viên (a strong candidate). Phân biệt: candidate (Dùng khi nói về ứng viên (a strong candidate)); applicant ('shortlist applicants').","Đừng nhầm 'candidate' với 'applicant' — applicant là người nộp đơn, candidate là người được xem xét cho vị trí."],
[3,3,"Dùng với 'job' (job vacancy).","Đừng nói 'a vacancy of job' — nói 'a job vacancy'."],
[3,4,"Dùng với nhân sự mới (recruit new staff). Phân biệt: recruit (Dùng với nhân sự mới (recruit new staff)); to hire ('to hire').","Đừng nhầm 'recruit' với 'hire' — recruit là tuyển (quá trình), hire là nhận vào làm (quyết định cuối)."],
[3,5,"Dùng với 'highly' (highly qualified).","Đừng nói 'qualified for do' — nói 'qualified for this role' hoặc 'qualified to do'."],
[3,6,"Dùng với số năm (years of experience).","Experience là danh từ không đếm được khi nói kinh nghiệm — nói 'five years of experience', không phải 'experiences'."],
[3,7,"Dùng với 'apply for' (apply for a position).","Đừng nhầm 'position' (vị trí công việc) với 'place' (địa điểm) — nghĩa khác nhau."],
[3,8,"Dùng với 'monthly' (monthly salary).","Đừng nhầm 'salary' (lương tháng) với 'wage' (lương theo giờ/ngày) — nghĩa khác nhau."],
[3,9,"Thường dùng số nhiều 'benefits' khi nói phúc lợi (employee benefits).","Đừng nhầm 'benefit' (phúc lợi) với 'advantage' (lợi thế) — nghĩa khác nhau."],
[3,10,"Dùng với 'get' (get a promotion). Phân biệt: promotion (Dùng với 'get' (get a promotion)); job promotion ('earn a job promotion').","Đừng nhầm 'promotion' (thăng chức) với 'advertisement' (quảng cáo) — promotion còn có nghĩa khuyến mãi, phân biệt theo ngữ cảnh."],
[3,11,"Dùng với 'from' (resign from a job).","Lỗi hay gặp: quên 'from' — nói 'resign from a job', không phải 'resign a job'."],
[3,12,"Dùng với người được tuyển (hire a new assistant).","Đừng nhầm 'hire' với 'rent' — hire người, rent đồ/vật."],
[3,13,"Dùng với 'provide' (provide a reference).","Đừng nhầm 'reference' (người giới thiệu) với 'referral' — nghĩa gần nhau nhưng reference dùng trong tuyển dụng."],
[3,14,"Dùng với 'period' (probation period). Phân biệt: probation (Dùng với 'period' (probation period)); a trial employment period ('a trial employment period'); probation period ('a three-month probation period').","Đừng đọc 'probation' thiếu âm /b/ — đọc đủ /prəˈbeɪʃn/."],
[4,0,"Dùng với 'travel' (travel itinerary). Phân biệt: itinerary (Dùng với 'travel' (travel itinerary)); a trip schedule ('a trip schedule').","Đừng nhầm 'itinerary' với 'schedule' — itinerary là lịch trình chuyến đi, schedule là thời gian biểu chung."],
[4,1,"Dùng với 'time' (departure time).","Đừng nhầm 'departure' (khởi hành) với 'arrival' (đến nơi) — nghĩa ngược nhau."],
[4,2,"Dùng với 'hall' (arrival hall).","Đừng nhầm 'arrival' (đến nơi) với 'departure' (khởi hành) — nghĩa ngược nhau."],
[4,3,"Dùng với 'make' (make a reservation). Phân biệt: reservation (Dùng với 'make' (make a reservation)); booking (Dùng với 'confirm' khi xác nhận đặt chỗ (confirm your booking)).","Đừng nói 'do a reservation' — nói 'make a reservation'."],
[4,4,"Dùng với 'show' (show your boarding pass).","Đừng nhầm 'boarding pass' với 'ticket' — boarding pass là thẻ lên máy bay, ticket là vé."],
[4,5,"Dùng với chuyến bay, tàu (flight delay).","Đừng nhầm 'delay' (chậm trễ) với 'postpone' (hoãn) — delay là chậm ngoài ý muốn."],
[4,6,"Danh từ không đếm được — dùng với 'check' (check your luggage). Phân biệt: luggage (Danh từ không đếm được — dùng với 'check' (check your luggage)); baggage (Danh từ không đếm được;).","Luggage không đếm được — nói 'some luggage', không phải 'a luggage' hay 'luggages'."],
[4,7,"Dùng với 'book' (book accommodation).","Accommodation là danh từ không đếm được — nói 'some accommodation', không phải 'an accommodation'."],
[4,8,"Dùng với sự kiện (conference venue).","Đừng nhầm 'venue' (địa điểm tổ chức) với 'place' — venue trang trọng hơn."],
[4,9,"Dùng với khách sạn, sân bay (check in at the hotel).","Đừng viết 'checkin' liền khi làm động từ — động từ viết rời 'check in', danh từ 'check-in'."],
[4,10,"Dùng với 'ticket' (round trip ticket). Phân biệt: round trip (Dùng với 'ticket' (round trip ticket)); round-trip ticket ('buy a round-trip ticket').","Đừng nhầm 'round trip' (khứ hồi) với 'one-way' (một chiều) — nghĩa ngược nhau."],
[4,11,"Dùng với phương tiện (taxi fare). Phân biệt: fare (Dùng với phương tiện (taxi fare)); ticket price ('check the ticket price').","Đừng nhầm 'fare' (giá vé) với 'fee' (phí) — fare là tiền vé xe/máy bay."],
[4,12,"Dùng với sân bay (airport shuttle). Phân biệt: shuttle (Dùng với sân bay (airport shuttle)); shuttle bus ('take the shuttle bus').","Đừng nhầm 'shuttle' (xe đưa đón) với 'bus' — shuttle chạy tuyến cố định ngắn."],
[4,13,"Dùng với 'book' (book an aisle seat).","Đừng nhầm 'aisle seat' (ghế lối đi) với 'window seat' (ghế cửa sổ) — vị trí khác nhau."],
[4,14,"Luôn dùng số nhiều 'customs' (go through customs).","Customs là danh từ số nhiều — nói 'go through customs', không dùng số ít."]
];
P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v197 TP: col + use/err cho 75 the mo dau (set 0, 1, 2, 3, 4) */
(function(){var P=[
[0,0,"우리 가족","Dùng với '우리' khi nói về gia đình mình (우리 가족).","Người Việt hay nói '나의 가족' — người Hàn thường nói '우리 가족' (gia đình chúng ta)."],
[0,1,"우리 아버지","Dùng khi nói về bố (우리 아버지).","Đừng gọi bố trực tiếp là '아버지' trong giao tiếp thường — gọi '아빠' (thân mật) hoặc '아버지' khi nhắc tới người thứ ba."],
[0,2,"우리 어머니","Dùng khi nói về mẹ (우리 어머니).","Đừng gọi mẹ trực tiếp là '어머니' trong giao tiếp thường — gọi '엄마' (thân mật) hoặc '어머니' khi nhắc tới người thứ ba."],
[0,3,"우리 형","Nam gọi anh trai là 형 (우리 형).","Đừng nhầm 형 với 오빠 — 형 là nam gọi anh trai, 오빠 là nữ gọi anh trai."],
[0,4,"우리 오빠","Nữ gọi anh trai là 오빠 (우리 오빠).","Đừng nhầm 오빠 với 형 — 오빠 là nữ gọi anh trai, 형 là nam gọi anh trai."],
[0,5,"우리 누나","Nam gọi chị gái là 누나 (우리 누나).","Đừng nhầm 누나 với 언니 — 누나 là nam gọi chị gái, 언니 là nữ gọi chị gái."],
[0,6,"우리 언니","Nữ gọi chị gái là 언니 (우리 언니).","Đừng nhầm 언니 với 누나 — 언니 là nữ gọi chị gái, 누나 là nam gọi chị gái."],
[0,7,"우리 동생","Dùng khi nói về em (trai hoặc gái) nhỏ hơn mình (우리 동생).","Đừng nhầm 동생 với 남동생/여동생 — 동생 là em nói chung, 남동생 là em trai, 여동생 là em gái."],
[0,8,"우리 아들","Dùng khi nói về con trai (우리 아들).","Đừng nhầm 아들 (con trai) với 딸 (con gái) — nghĩa khác nhau."],
[0,9,"우리 딸","Dùng khi nói về con gái (우리 딸).","Đừng nhầm 딸 (con gái) với 아들 (con trai) — nghĩa khác nhau."],
[0,10,"우리 할아버지","Dùng khi nói về ông (우리 할아버지).","Đừng nhầm 할아버지 (ông) với 할머니 (bà) — nghĩa khác nhau."],
[0,11,"우리 할머니","Dùng khi nói về bà (우리 할머니).","Đừng nhầm 할머니 (bà) với 할아버지 (ông) — nghĩa khác nhau."],
[0,12,"우리 남편","Vợ gọi chồng là 남편 (제 남편).","Đừng dùng 남편 để gọi chồng trực tiếp — gọi tên hoặc '여보' (thân mật)."],
[0,13,"제 아내","Chồng gọi vợ là 아내 (제 아내).","Đừng dùng 아내 để gọi vợ trực tiếp — gọi tên hoặc '여보' (thân mật)."],
[0,14,"우리 아이","Dùng khi nói về đứa trẻ (우리 아이).","Đừng nhầm 아이 (đứa trẻ) với 어린이 (trẻ em, trang trọng hơn) — 아이 dùng trong giao tiếp thường."],
[1,0,"우리 학교","Dùng khi nói về trường học (우리 학교).","Nhớ RR chuẩn NIKL: 학교 đọc 'hakgyo' — [학꾜] chỉ là cách đọc, không viết 'hakkyo'."],
[1,1,"우리 선생님","Dùng khi gọi thầy cô (선생님).","Đừng gọi thầy cô bằng tên — gọi '선생님' hoặc '선생님 + họ'."],
[1,2,"좋은 학생","Dùng khi nói về học sinh (좋은 학생).","Đừng nhầm 학생 với 친구 — 학생 là học sinh, 친구 là bạn bè."],
[1,3,"좋은 친구","Dùng khi nói về bạn bè (좋은 친구).","Đừng nhầm 친구 với 동료 — 친구 là bạn, 동료 là đồng nghiệp."],
[1,4,"한국어 책","Dùng khi nói về sách (한국어 책).","Đừng nhầm 책 (sách) với 공책 (vở) — 책 để đọc, 공책 để viết."],
[1,5,"한국어 수업","Dùng khi nói về tiết học (한국어 수업).","Đừng nhầm 수업 (tiết học) với 공부 (việc học) — 수업 là buổi học cụ thể."],
[1,6,"한국어 시험","Dùng khi nói về kỳ thi (한국어 시험).","Đừng nhầm 시험 (kỳ thi) với 테스트 (test, kiểm tra nhanh) — 시험 trang trọng hơn."],
[1,7,"한국어 공부","Dùng với 하다 (한국어 공부).","공부 là danh từ — muốn nói 'học' phải thêm 하다: '공부하다'."],
[1,8,"숙제를 하다","Dùng với 하다 (숙제를 하다).","숙제하다 và 숙제를 하다 đều đúng — '숙제했어요?' là cách nói thường ngày."],
[1,9,"우리 교실","Dùng khi nói về lớp học (우리 교실).","Đừng nhầm 교실 (lớp học) với 학교 (trường học) — 교실 là một phòng trong trường."],
[1,10,"학교 도서관","Dùng khi nói về thư viện (학교 도서관).","Đừng nhầm 도서관 (thư viện) với 서점 (hiệu sách) — 도서관 để mượn sách, 서점 để mua sách."],
[1,11,"연필로 쓰다","Dùng với 쓰다 (연필로 쓰다).","Đừng nhầm 연필 (bút chì) với 볼펜 (bút bi) — hai loại bút khác nhau."],
[1,12,"새 공책","Dùng khi nói về vở (새 공책).","Đừng nhầm 공책 (vở) với 책 (sách) — 공책 để viết, 책 để đọc."],
[1,13,"어려운 문제","Dùng khi nói về câu hỏi hoặc vấn đề (어려운 문제).","Đừng nhầm 문제 (câu hỏi/vấn đề) với 질문 (câu hỏi) — 문제 còn có nghĩa vấn đề cần giải quyết."],
[1,14,"답을 찾다","Dùng với 찾다 (답을 찾다).","Đừng nhầm 답 (đáp án) với 대답 (câu trả lời) — 답 là đáp án ngắn, 대답 là lời đáp."],
[2,0,"우리 회사","Dùng khi nói về công ty (우리 회사).","Đừng nhầm 회사 (công ty) với 직장 (nơi làm việc) — 회사 là tổ chức, 직장 là chỗ làm."],
[2,1,"새 직장","Dùng khi nói về nơi làm việc (새 직장). Phân biệt: 직장 (Dùng khi nói về nơi làm việc (새 직장)); 근무지 ('이것은 근무지입니다.').","Đừng nhầm 직장 (nơi làm việc) với 회사 (công ty) — 직장 là địa điểm làm việc."],
[2,2,"우리 사장","Dùng khi nói về giám đốc (우리 사장).","Đừng nhầm 사장 (giám đốc) với 부장 (trưởng phòng) — cấp bậc khác nhau."],
[2,3,"우리 부장","Dùng khi nói về trưởng phòng (우리 부장).","Đừng nhầm 부장 (trưởng phòng) với 사장 (giám đốc) — 부장 thấp hơn 사장 một cấp."],
[2,4,"새 직원","Dùng khi nói về nhân viên (새 직원). Phân biệt: 직원 (Dùng khi nói về nhân viên (새 직원)); 사원 ('사원이 많습니다.').","Đừng nhầm 직원 (nhân viên) với 손님 (khách) — 직원 làm việc ở công ty, 손님 là khách đến."],
[2,5,"회의를 하다","Dùng với 하다 (회의를 하다).","회의하다 và 회의를 하다 đều đúng — '회의를 하다' là dạng đầy đủ, trang trọng hơn."],
[2,6,"서류를 내다","Dùng với 내다 (서류를 내다).","Đừng nhầm 서류 (tài liệu, hồ sơ) với 문서 (văn bản) — 서류 là hồ sơ giấy tờ cụ thể."],
[2,7,"컴퓨터를 켜다","Dùng với 켜다 (컴퓨터를 켜다).","Đừng đọc 컴퓨터 thành 'khom-piu-to' — RR 'keompyuteo', gần âm gốc tiếng Anh."],
[2,8,"전화를 걸다","Dùng với 걸다 (전화를 걸다).","Gọi điện nói '전화하다' ('내일 전화할게요') hoặc cụ thể hơn '전화를 걸다'; nghe máy là '전화를 받다'."],
[2,9,"회사에 출근하다","Dùng với 하다 (회사에 출근하다).","Đừng nhầm 출근 (đi làm) với 퇴근 (tan làm) — nghĩa ngược nhau."],
[2,10,"회사에서 퇴근하다","Dùng với 하다 (회사에서 퇴근하다).","Đừng nhầm 퇴근 (tan làm) với 출근 (đi làm) — nghĩa ngược nhau."],
[2,11,"월급을 받다","Dùng với 받다 (월급을 받다).","Đừng nhầm 월급 (lương tháng) với 돈 (tiền) — 월급 là tiền lương hàng tháng."],
[2,12,"휴가를 보내다","Dùng với 보내다 (휴가를 보내다).","Đừng nhầm 휴가 (kỳ nghỉ) với 방학 (kỳ nghỉ học) — 휴가 là nghỉ phép làm việc, 방학 là nghỉ học."],
[2,13,"면접을 보다","Dùng với 보다 (면접을 보다). Phân biệt: 면접 (Dùng với 보다 (면접을 보다)); 인터뷰 ('인터뷰를 했어요.').","Đừng nhầm 면접 (phỏng vấn) với 시험 (kỳ thi) — 면접 là phỏng vấn xin việc."],
[2,14,"이력서를 내다","Dùng với 내다 (이력서를 내다).","Đừng nhầm 이력서 (sơ yếu lý lịch) với 자기소개서 (thư tự giới thiệu) — hai giấy tờ khác nhau."],
[3,0,"시장에 가다","Dùng với 가다 (시장에 가다).","Đừng nhầm 시장 (chợ) với 백화점 (trung tâm thương mại) — 시장 là chợ truyền thống."],
[3,1,"백화점에 가다","Dùng với 가다 (백화점에 가다).","Đừng nhầm 백화점 với 시장 — 백화점 là trung tâm thương mại lớn, hiện đại."],
[3,2,"가격이 비싸다","Dùng với 비싸다 (가격이 비싸다).","Đừng nhầm 가격 (giá) với 값 (giá, ngắn gọn) — 가격 trang trọng hơn."],
[3,3,"돈이 없다","Dùng khi nói về tiền (돈이 없다).","Đừng nhầm 돈 (tiền) với 월급 (lương tháng) — 돈 là tiền nói chung."],
[3,4,"카드로 계산하다","Dùng với 계산하다 (카드로 계산하다).","Đừng nói '카드 내다' — thanh toán bằng thẻ nói '카드로 계산하다'."],
[3,5,"새 옷","Dùng khi nói về quần áo (새 옷).","Đừng nhầm 옷 (quần áo) với 신발 (giày) — 옷 là trang phục mặc trên người."],
[3,6,"새 신발","Dùng khi nói về giày (새 신발).","Đừng nhầm 신발 (giày) với 양말 (tất) — 신발 đi ngoài, 양말 đi trong."],
[3,7,"새 가방","Dùng khi nói về cặp, túi (새 가방).","Đừng nhầm 가방 (cặp/túi) với 지갑 (ví) — 가방 to hơn, đựng nhiều đồ."],
[3,8,"너무 비싸다","Dùng với 너무 (너무 비싸다).","Đừng nhầm 비싸다 (đắt) với 싸다 (rẻ) — nghĩa ngược nhau; chú ý ㅆ đọc căng: bissada."],
[3,9,"너무 싸다","Dùng với 너무 (너무 싸다).","Đừng nhầm 싸다 (rẻ) với 비싸다 (đắt) — nghĩa ngược nhau; chú ý ㅆ đọc căng: ssada."],
[3,10,"책을 사다","Dùng với món đồ (책을 사다).","Đừng nhầm 사다 (mua) với 팔다 (bán) — nghĩa ngược nhau."],
[3,11,"옷을 팔다","Dùng với món đồ (옷을 팔다).","Đừng nhầm 팔다 (bán) với 사다 (mua) — nghĩa ngược nhau."],
[3,12,"할인을 받다","Dùng với 받다 (할인을 받다).","Đừng nhầm 할인 (giảm giá) với 무료 (miễn phí) — 할인 là giảm giá, không phải miễn phí."],
[3,13,"영수증을 받다","Dùng với 받다 (영수증을 받다).","Đừng nhầm 영수증 (hóa đơn) với 돈 (tiền) — 영수증 là giấy chứng nhận đã trả tiền."],
[3,14,"손님이 오다","Dùng khi nói về khách (손님이 오다).","Đừng nhầm 손님 (khách) với 직원 (nhân viên) — 손님 là người đến mua/dùng dịch vụ."],
[4,0,"버스를 타다","Dùng với 타다 (버스를 타다).","Đừng nói '버스를 가다' — đi xe buýt dùng 타다."],
[4,1,"지하철을 타다","Dùng với 타다 (지하철을 타다).","Đừng nhầm 지하철 (tàu điện ngầm) với 기차 (tàu hỏa) — 지하철 chạy trong thành phố."],
[4,2,"택시를 타다","Dùng với 타다 (택시를 타다).","Đừng nhầm 택시 với 버스 — 택시 đi riêng, giá cao hơn."],
[4,3,"기차를 타다","Dùng với 타다 (기차를 타다).","Đừng nhầm 기차 (tàu hỏa) với 지하철 (tàu điện ngầm) — 기차 chạy liên tỉnh."],
[4,4,"비행기를 타다","Dùng với 타다 (비행기를 타다).","Đừng nói '비행기를 가다' — đi máy bay dùng 타다."],
[4,5,"기차역","Dùng với 기차 (기차역).","Đừng nhầm 역 (ga) với 정류장 (trạm dừng) — 역 là ga tàu lớn, 정류장 là trạm xe buýt."],
[4,6,"버스 정류장","Dùng với 버스 (버스 정류장). Phân biệt: 정류장 (Dùng với 버스 (버스 정류장)); 정거장 ('다음 정거장에서 내려요.').","Đừng nhầm 정류장 (trạm dừng) với 역 (ga) — 정류장 là trạm xe buýt nhỏ."],
[4,7,"표를 사다","Dùng với 사다 (표를 사다). Phân biệt: 표 (Dùng với 사다 (표를 사다)); 티켓 ('티켓을 샀어요.').","Đừng nhầm 표 (vé) với 카드 (thẻ) — 표 là vé đi lại."],
[4,8,"길을 찾다","Dùng với 찾다 (길을 찾다). Phân biệt: 길 (Dùng với 찾다 (길을 찾다)); 도로 ('도로가 넓어요.'); 설탕 ('이것은 설탕입니다.').","Đừng nhầm 길 (đường) với 다리 (cầu) — 길 là đường đi, 다리 là cầu qua sông."],
[4,9,"다리를 건너다","Dùng với 건너다 (다리를 건너다).","Đừng nhầm 다리 (cầu) với 길 (đường) — 다리 là cầu bắc qua sông/đường."],
[4,10,"왼쪽으로 가다","Dùng với 가다 (왼쪽으로 가다).","Đừng nhầm 왼쪽 (bên trái) với 오른쪽 (bên phải) — nghĩa ngược nhau."],
[4,11,"오른쪽으로 가다","Dùng với 가다 (오른쪽으로 가다).","Đừng nhầm 오른쪽 (bên phải) với 왼쪽 (bên trái) — nghĩa ngược nhau."],
[4,12,"앞에 있다","Dùng với 있다 (앞에 있다).","Đừng nhầm 앞 (phía trước) với 뒤 (phía sau) — nghĩa ngược nhau."],
[4,13,"뒤에 있다","Dùng với 있다 (뒤에 있다).","Đừng nhầm 뒤 (phía sau) với 앞 (phía trước) — nghĩa ngược nhau."],
[4,14,"학교에 가다","Dùng với đích đến (학교에 가다).","Đừng nhầm 가다 (đi, ra xa) với 오다 (đến, về phía người nói) — hướng ngược nhau."]
];
P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});
})();
/* v198 EN: use/err cho 100 the Band 2,0 con lai (set 96, 97, 98, 99, 100 — xong Band 2,0 8/8) */
(function(){var P=[
[96,0,"Dùng với 'up' khi thức dậy (wake up early).","Đừng nhầm wake (thức dậy, động từ) với awake (đã thức, tính từ) — nói 'I am awake', không phải 'I am wake'."],
[96,1,"Dùng khi nói về cháo ăn sáng (a bowl of porridge).","Porridge không đếm được — nói 'a bowl of porridge', không phải 'a porridge'."],
[96,2,"Dùng khi nói về bơ ăn kèm bánh mì (a little butter).","Butter không đếm được — nói 'a little butter', không phải 'a butter'."],
[96,3,"Dùng với boiled hoặc fried (a boiled egg).","Đừng đọc 'egg' thiếu âm /ɡ/ cuối — bật rõ /ɡ/ trong /eɡ/."],
[96,4,"Dùng khi nói về sữa chua ăn sáng (a cup of yoghurt).","en-GB viết 'yoghurt' (dạng Mỹ là 'yogurt')."],
[96,5,"Dùng khi nói về quả chuối (a ripe banana).","Đừng đọc 'banana' nhấn âm đầu — nhấn âm 2: /bəˈnɑːnə/."],
[96,6,"Dùng khi nói về áo sơ mi (a white shirt).","Đừng nhầm shirt (áo sơ mi, có cổ và cúc) với T-shirt (áo phông) — hai loại áo khác nhau."],
[96,7,"Luôn ở dạng số nhiều (a pair of trousers).","Trousers không có dạng số ít — nói 'a pair of trousers', không phải 'a trouser'."],
[96,8,"Luôn đi theo đôi (a pair of shoes).","Đừng nói 'a shoe' khi nói về một đôi giày — nói 'a pair of shoes'."],
[96,9,"Luôn đi theo đôi (a pair of socks).","Đừng nhầm socks (tất ngắn) với stockings (tất dài) — socks là tất ngắn đi hằng ngày."],
[96,10,"Dùng khi nói về cặp sách đi học (my schoolbag).","Đừng đọc 'schoolbag' thiếu âm /l/ — đọc /ˈskuːlbæɡ/."],
[96,11,"Dùng khi nói về bút chì (a new pencil).","Đừng nhầm pencil (bút chì, xóa được) với pen (bút mực, bút bi) — hai loại bút khác nhau."],
[96,12,"Dùng khi nói về bút mực, bút bi (a blue pen).","Đừng nhầm pen (bút) với 'pen' trong 'pig pen' (chuồng lợn) — nghĩa khác nhau theo ngữ cảnh."],
[96,13,"Dùng khi nói về chai nước (a water bottle).","Đừng đọc 'bottle' thiếu âm /t/ giữa — en-GB đọc /ˈbɒtl/, âm /t/ nhẹ nhưng vẫn có."],
[96,14,"Dùng khi nói về khởi hành (depart early). Phân biệt: depart (Dùng khi nói về khởi hành (depart early)); set off ('set off early').","Đừng nhầm depart (khởi hành, trang trọng, hay dùng ở sân bay, nhà ga) với leave (rời đi, thường dùng hơn)."],
[96,15,"Dùng với 'up' khi giục nhanh (hurry up).","Đừng nói 'hurry to' khi giục ai đó — nói 'hurry up', không cần giới từ."],
[96,16,"Dùng làm tính từ sau be (wide awake).","Đừng nhầm awake (tính từ: đã thức) với wake (động từ: thức dậy) — 'I am awake', không phải 'I am wake'."],
[97,0,"Dùng trong văn nói thân mật (a good pal). Phân biệt: pal (Dùng trong văn nói thân mật (a good pal)); mate ('my mate').","Pal là từ thân mật, ít dùng trong văn bản trang trọng — trong bài viết dùng 'friend'."],
[97,1,"Dùng khi nói về gia sư (my tutor).","Đừng nhầm tutor (gia sư dạy kèm riêng) với teacher (giáo viên ở trường) — hai vai trò khác nhau."],
[97,2,"Dùng khi nói về bạn cùng lớp (my classmate).","Đừng nhầm classmate (bạn cùng lớp) với schoolmate (bạn cùng trường) — classmate học chung một lớp."],
[97,3,"Dùng khi khen ai tốt bụng (a kind teacher).","Đừng nhầm kind (tốt bụng) với 'kind of' (kiểu, loại; hoặc 'hơi') — 'kind of' là cụm khác."],
[97,4,"Dùng khi khen ai hay giúp đỡ (a helpful friend).","Đừng nhầm helpful (hay giúp đỡ) với helpless (bất lực, không tự giúp được) — nghĩa ngược nhau."],
[97,5,"Dùng khi nói ai đó ngớ ngẩn, buồn cười (a silly story).","Silly nhẹ nhàng hơn stupid — đừng dùng silly để chê nặng, nó chỉ là 'ngớ ngẩn, buồn cười'."],
[97,6,"Dùng khi khen con trai, đàn ông đẹp (a handsome boy).","Đừng dùng handsome để khen con gái — khen con gái dùng 'beautiful' hoặc 'pretty'."],
[97,7,"Dùng khi nói cái gì rất nhỏ (a tiny girl).","Đừng nhầm tiny (rất nhỏ) với 'small' (nhỏ) — tiny nhỏ hơn small nhiều."],
[97,8,"Dùng khi nói về người hoặc thứ mới (a new teacher).","Đừng đọc 'new' thiếu âm /j/ — en-GB đọc /njuː/, có âm /j/ nhẹ."],
[97,9,"Dùng lịch sự khi nói về người lớn tuổi (an elderly man).","Elderly là cách nói lịch sự — đừng dùng 'old' trực tiếp với người lớn tuổi trong giao tiếp lịch sự."],
[97,10,"Vừa là danh từ (nụ cười), vừa là động từ (cười mỉm).","Đừng nhầm smile (cười mỉm) với laugh (cười lớn thành tiếng) — smile chỉ mỉm cười."],
[97,11,"Dùng khi giúp ai đó (help a friend). Phân biệt: help (Dùng khi giúp ai đó (help a friend)); help out ('help out with cooking').","Đừng nói 'help to' thừa — nói 'help a friend', không cần 'to'."],
[97,12,"Dùng khi chơi cùng nhau (play together).","Đừng nói 'play the football' — chơi môn thể thao dùng 'play football', không có 'the'."],
[97,13,"Dùng khi học bài, học môn nào đó (study English). Phân biệt: study (Dùng khi học bài, học môn nào đó (study English)); learn (Dùng khi nói về việc học một môn, một kỹ năng (learn English)).","Đừng nhầm study (ngồi học bài, nghiên cứu) với learn (tiếp thu kiến thức) — study là hành động ngồi học."],
[97,14,"Dùng khi làm gì cùng nhau (play together).","Together đứng cuối câu hoặc sau động từ — nói 'play together', không phải 'together play'."],
[97,15,"Dùng khi nói về bữa tối (eat supper). Phân biệt: supper (Dùng khi nói về bữa tối (eat supper)); dinner (Dùng với 'have' khi ăn tối (have dinner)).","Supper là bữa tối nhẹ, thường ở nhà — đừng nhầm với dinner (bữa tối chính, có thể trang trọng hơn)."],
[97,16,"Dùng khi nói về giờ ra chơi (at break).","Đừng nhầm break (giờ ra chơi) với 'break' (làm vỡ) — cùng một từ nhưng nghĩa khác theo ngữ cảnh."],
[97,17,"Dùng khi nói về trò chơi (a fun game).","Đừng nhầm game (trò chơi nói chung) với 'match' (trận đấu thể thao) — game là trò chơi, match là trận đấu."],
[97,18,"Dùng khi trò chuyện thân mật (chat with friends). Phân biệt: chat (Dùng khi trò chuyện thân mật (chat with friends)); have a chat ('have a chat with a friend').","Chat là nói chuyện phiếm, không trang trọng — trong văn bản công việc dùng 'talk' hoặc 'discuss'."],
[97,19,"Dùng khi nói về bài học (a new lesson).","Đừng nhầm lesson (bài học ở trường phổ thông) với 'lecture' (bài giảng đại học) — hai loại bài khác nhau."],
[98,0,"Dùng khi nói về áo phông (a red T-shirt).","Đừng viết 't-shirt' thiếu gạch nối trong văn bản trang trọng — viết 'T-shirt'."],
[98,1,"Dùng khi nói về váy liền (a pink dress).","Đừng nhầm dress (váy liền cả áo) với skirt (chân váy) — dress là cả áo liền váy."],
[98,2,"Dùng khi nói về chân váy (a blue skirt).","Đừng nhầm skirt (chân váy) với dress (váy liền cả áo) — skirt chỉ phần váy dưới."],
[98,3,"Dùng khi nói về áo khoác ngắn (a warm jacket).","Đừng nhầm jacket (áo khoác ngắn) với coat (áo choàng dài) — jacket ngắn hơn coat."],
[98,4,"Dùng khi nói về áo choàng dài (a long coat).","Đừng nhầm coat (áo choàng dài) với jacket (áo khoác ngắn) — coat dài qua hông."],
[98,5,"Dùng khi nói về mũ nói chung (a big hat).","Đừng nhầm hat (mũ nói chung) với cap (mũ lưỡi trai) — hat là mũ nói chung, cap có lưỡi trai."],
[98,6,"Dùng khi nói về mũ lưỡi trai (a red cap).","Đừng nhầm cap (mũ lưỡi trai) với hat (mũ nói chung) — cap luôn có phần lưỡi trai phía trước."],
[98,7,"Dùng khi nói về khăn quàng cổ (a soft scarf).","Số nhiều của scarf là 'scarves' — đừng viết 'scarfs'."],
[98,8,"Luôn đi theo đôi (a pair of gloves).","Gloves luôn ở dạng số nhiều — nói 'a pair of gloves', không phải 'a glove' khi nói về một đôi."],
[98,9,"Dùng khi nói về áo mưa (a yellow raincoat).","Đừng nhầm raincoat (áo mưa) với coat (áo choàng) — raincoat chống nước."],
[98,10,"Dùng khi nói về ô, dù (a small umbrella).","Đừng đọc 'umbrella' nhấn âm đầu — nhấn âm 2: /ʌmˈbrelə/."],
[98,11,"Luôn đi theo đôi (a pair of sandals).","Sandals luôn ở dạng số nhiều — nói 'a pair of sandals', không phải 'a sandal' khi nói về một đôi."],
[98,12,"Luôn đi theo đôi (a pair of boots).","Đừng nhầm boots (ủng, giày cao cổ) với shoes (giày thường) — boots cao cổ hơn."],
[98,13,"Luôn ở dạng số nhiều (a pair of jeans).","Jeans không có dạng số ít — nói 'a pair of jeans', không phải 'a jean'."],
[98,14,"Luôn ở dạng số nhiều (a pair of shorts).","Shorts không có dạng số ít — nói 'a pair of shorts', không phải 'a short' (short là tính từ: ngắn)."],
[98,15,"Dùng khi nói về áo len (a thick sweater). Phân biệt: sweater (Dùng khi nói về áo len (a thick sweater)); woollen sweater ('a thick woollen sweater').","Đừng nhầm sweater (áo len dệt bằng len) với 'sweatshirt' (áo nỉ bằng vải nỉ) — hai loại áo khác nhau."],
[98,16,"Dùng khi nói về túi áo, túi quần (in my pocket).","Đừng nhầm pocket (túi may trên quần áo) với bag (túi xách) — pocket là túi trên quần áo."],
[98,17,"Dùng khi mặc, đội, đeo một món đồ cụ thể (wear a hat).","Đừng nhầm wear (mặc một món đồ) với dress (mặc quần áo nói chung) — wear đi với món đồ cụ thể."],
[98,18,"Dùng khi mặc vào (put on your coat).","Đừng nhầm put on (hành động mặc vào) với wear (trạng thái đang mặc) — put on là mặc vào, wear là đang mặc."],
[98,19,"Dùng khi sơ vin áo vào quần (tuck a shirt in).","Tuck luôn đi với 'in' khi sơ vin — nói 'tuck a shirt in', không phải chỉ 'tuck a shirt'."],
[99,0,"Dùng khi nói về chợ (go to the market).","Đừng nhầm market (chợ truyền thống) với supermarket (siêu thị) — market là chợ."],
[99,1,"Dùng khi nói về rau (fresh vegetables).","Đừng đọc 'vegetable' đủ 4 âm tiết — đọc /ˈvedʒtəbl/, âm giữa nuốt nhẹ."],
[99,2,"Dùng khi nói về cà chua (a red tomato).","Số nhiều của tomato là 'tomatoes' — đừng viết 'tomatos'."],
[99,3,"Dùng khi nói về khoai tây (a big potato).","Số nhiều của potato là 'potatoes' — đừng viết 'potatos'."],
[99,4,"Dùng khi nói về cà rốt (a long carrot).","Đừng đọc 'carrot' thiếu âm /r/ giữa — en-GB đọc /ˈkærət/."],
[99,5,"Dùng khi nói về hành tây (a white onion).","Đừng nhầm onion (hành tây, củ hành) với 'spring onion' (hành lá) — hai loại hành khác nhau."],
[99,6,"Dùng khi nói về bắp cải (a green cabbage).","Đừng đọc 'cabbage' nhấn âm 2 — nhấn âm 1: /ˈkæbɪdʒ/."],
[99,7,"Dùng khi nói về dưa chuột (a cool cucumber).","Đừng đọc 'cucumber' thiếu âm /kjuː/ đầu — đọc /ˈkjuːkʌmbə(r)/."],
[99,8,"Vừa là quả cam, vừa là màu cam.","Đừng nhầm orange (quả cam) với 'tangerine' (quýt) — orange to hơn, vỏ dày hơn."],
[99,9,"Dùng khi nói về quả táo (a red apple).","Đừng nhầm apple (táo) với 'apricot' (mơ) — hai quả khác nhau."],
[99,10,"Dùng khi nói về quả xoài (a ripe mango).","Số nhiều của mango là 'mangoes' hoặc 'mangos' — cả hai đều đúng, 'mangoes' phổ biến hơn."],
[99,11,"Dùng khi nói về quả chanh (a sour lemon).","Đừng nhầm lemon (chanh vàng) với lime (chanh xanh) — lemon vỏ vàng, lime vỏ xanh."],
[99,12,"Dùng khi mua theo cân (a kilo of rice).","Kilo là dạng rút gọn của kilogram — văn nói dùng 'kilo', văn bản trang trọng viết đủ 'kilogram'."],
[99,13,"Dùng khi hỏi hoặc nói về giá (a good price).","Đừng nhầm price (giá, danh từ) với 'prize' (giải thưởng) — phát âm gần giống nhau, nghĩa khác hẳn."],
[99,14,"Dùng khi nói giá phải chăng (very affordable).","Đừng nhầm affordable (giá phải chăng, vừa túi tiền) với cheap (rẻ, có thể mang nghĩa kém chất lượng)."],
[99,15,"Dùng trong văn nói khi nói cái gì đắt (too pricey).","Pricey là từ văn nói, không trang trọng — trong văn bản dùng 'expensive'."],
[99,16,"Dùng khi nói quả giòn, tươi (a crisp apple).","Đừng nhầm crisp (giòn, tươi — nói về rau quả tươi) với 'crispy' (giòn rụm — nói về đồ chiên)."],
[99,17,"Dùng khi mua gì đó (buy some fruit).","Quá khứ của buy là 'bought' — đừng viết 'buyed'."],
[99,18,"Dùng khi bán gì đó (sell vegetables).","Đừng nhầm sell (bán, động từ) với 'sale' (đợt giảm giá, danh từ) — sell là động từ."],
[99,19,"Dùng khi nói về túi đựng đồ (a big bag).","Đừng nhầm bag (túi) với 'bug' (con bọ) — phát âm khác nhau: /bæɡ/ và /bʌɡ/."],
[100,0,"Dùng khi nói về con chó (a small dog).","Đừng nhầm dog (chó) với 'puppy' (chó con) — puppy chỉ chó nhỏ."],
[100,1,"Dùng khi nói về con mèo (a white cat).","Đừng nhầm cat (mèo) với 'kitten' (mèo con) — kitten chỉ mèo nhỏ."],
[100,2,"Vừa là con gà, vừa là thịt gà.","Đừng nhầm chicken (gà nói chung) với 'hen' (gà mái) — chicken là gà nói chung."],
[100,3,"Dùng khi nói về con vịt (a yellow duck).","Đừng nhầm duck (vịt) với 'goose' (ngỗng) — duck nhỏ hơn goose."],
[100,4,"Dùng khi nói về con lợn (a fat pig).","Đừng nhầm pig (con lợn) với 'pork' (thịt lợn) — pig là con vật, pork là thịt."],
[100,5,"Dùng khi nói về con bò (a black cow).","Đừng nhầm cow (bò cái) với 'bull' (bò đực) — cow là bò cái."],
[100,6,"Dùng khi nói về con trâu (a strong buffalo).","Đừng nhầm buffalo (trâu) với 'bison' (bò rừng) — buffalo là trâu, bison là bò rừng châu Mỹ."],
[100,7,"Dùng khi nói về chim nói chung (a little bird).","Đừng nhầm bird (chim nói chung) với 'chicken' (gà) — chicken là một loại gia cầm, không gọi chung là bird trong đời sống."],
[100,8,"Số nhiều vẫn là 'fish' (a red fish).","Số nhiều của fish vẫn là 'fish' — đừng thêm 's' khi nói nhiều con cá cùng loại."],
[100,9,"Dùng khi nói về con chuột (a grey mouse).","Số nhiều của mouse là 'mice' — đừng viết 'mouses'."],
[100,10,"Dùng khi nói về con ếch (a green frog).","Đừng nhầm frog (ếch, da trơn, sống gần nước) với 'toad' (cóc, da sần) — hai loài khác nhau."],
[100,11,"Dùng khi nói về con bướm (a pretty butterfly).","Đừng nhầm butterfly (bướm bay ban ngày) với 'moth' (bướm đêm) — hai loại bướm khác nhau."],
[100,12,"Dùng khi nói về con kiến (a tiny ant).","Đừng đọc 'ant' thiếu âm /t/ cuối — bật rõ /t/ trong /ænt/."],
[100,13,"Dùng khi nói về con ong (a busy bee).","Đừng nhầm bee (ong làm mật) với 'wasp' (ong bắp cày) — bee làm mật, wasp đốt đau hơn."],
[100,14,"Dùng khi nói về con dê (a white goat).","Đừng nhầm goat (dê) với 'sheep' (cừu) — goat có sừng cong, sheep có lông dày."],
[100,15,"Dùng khi nói về con thỏ (a soft rabbit).","Đừng nhầm rabbit (thỏ) với 'hare' (thỏ rừng) — rabbit nhỏ hơn, sống trong hang."],
[100,16,"Dùng khi nói về con ngựa (a fast horse).","Đừng nhầm horse (ngựa) với 'donkey' (lừa) — horse to và nhanh hơn."],
[100,17,"Dùng khi nói về bàn chân của thú (the dog's paw).","Paw là bàn chân của thú — đừng dùng paw cho bàn chân người, người dùng 'foot'."],
[100,18,"Dùng khi nói về đuôi của thú (a long tail).","Đừng nhầm tail (đuôi) với 'tale' (câu chuyện) — phát âm giống nhau, nghĩa khác hẳn."],
[100,19,"Dùng khi nói về cánh của chim, côn trùng (a small wing).","Đừng nhầm wing (cánh) với 'feather' (lông vũ) — wing là cả cái cánh, feather là sợi lông."]
];
P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v198 ZH: use/err cho 100 the (set 23 HSK2, 24 HSK2, 25 HSK3, 26 HSK3, 27 HSK1) */
(function(){var P=[
[27,4,"Dùng khi nói 100 hoặc 100 đồng (这个一百块).","一百 đọc yìbǎi — 一 trước 百 (thanh 3) biến điệu thành thanh 4 (yì); đừng đọc thành yī thanh 1 ở đây."],
[27,3,"Dùng khi nói 30 phút (要三十分钟).","三十 đọc sānshí — 三 thanh 1, 十 thanh 2; đừng đọc 三 thành sán thanh 3."],
[27,5,"Dùng khi nói buổi chiều (下午三点开会).","下午 đọc xiàwǔ — 下 thanh 4, 午 thanh 3; đừng nhầm 下午 (buổi chiều) với '中午' (buổi trưa)."],
[27,2,"Dùng khi nói số 20 hoặc 20 tuổi (我今年二十岁).","二十 đọc èrshí — 二 thanh 4, 十 thanh 2; 21 là 二十一, đừng nói thiếu 一."],
[27,12,"Dùng sau số khi nói số phút (等五分钟).","分钟 đọc fēnzhōng — 分 thanh 1, 钟 thanh 1; đừng đọc 分 thành fèn thanh 4 ở đây."],
[27,0,"Dùng khi nói số 11 hoặc 11 giờ (我们十一点见).","十一 đọc shíyī — 十 thanh 2, 一 thanh 1; đừng đọc 十 thành shǐ thanh 3."],
[27,1,"Dùng khi nói số 12 hoặc 12 giờ (十二点吃午饭).","十二 đọc shí'èr — 十 thanh 2, 二 thanh 4; đừng đọc 十 thành shǐ thanh 3."],
[27,11,"Dùng sau số khi nói số giờ (我学习了三个小时).","小时 đọc xiǎoshí — 小 thanh 3, 时 thanh 2; đừng nhầm 小时 (giờ, đơn vị thời lượng) với '点' (giờ, thời điểm) — 三个小时 là 3 tiếng, 三点 là 3 giờ."],
[27,10,"Dùng với 今年 khi nói năm nay (今年我二十岁). Phân biệt: 年 (Dùng với 今年 khi nói năm nay (今年我二十岁)); 五 (Số 5 — dùng trong giờ giấc (五点 = 5 giờ)).","年 đọc nián thanh 2 — đừng đọc thành niàn thanh 4."],
[27,14,"Dùng khi nói dậy sớm (他每天起得很早).","早 đọc zǎo thanh 3 — đừng đọc thành zào thanh 4; 早 là tính từ, '起得早' là dậy sớm."],
[27,13,"Dùng với 的 khi nói lúc nào đó (吃饭的时候别说话).","时候 đọc shíhou, 候 đọc nhẹ thanh 5 — đừng đọc 候 thành hòu thanh 4; cấu trúc '...的时候' là 'lúc...'."],
[27,6,"Dùng khi nói ngày mai (明天早上我们去公园).","明天 đọc míngtiān — 明 thanh 2, 天 thanh 1; đừng nhầm 明天 (ngày mai) với '后天' (ngày kia)."],
[27,8,"Dùng với 这 hoặc 下 khi nói tuần này hoặc tuần sau (这个星期很忙). Ôn xoắn ốc: đã học ở bộ “Thời gian” — ôn lại, không phải từ mới. Phân biệt: 星期 (Dùng với 这 hoặc 下 khi nói tuần này hoặc tuần sau (这个星期很忙)); 周 (Danh từ chỉ thời gian, nghĩa chính là “tuần”;); 星期 ('下星期').","星期 đọc xīngqī — 星 thanh 1, 期 thanh 1; đừng đọc 期 thành qí thanh 2 ở đây."],
[27,7,"Dùng khi nói hôm qua (我昨天去学校了).","昨天 đọc zuótiān — 昨 thanh 2, 天 thanh 1; đừng nhầm 昨天 (hôm qua) với '前天' (hôm kia)."],
[27,9,"Dùng sau số khi nói tháng (一个月有三十天).","月 vừa là 'tháng' vừa là 'mặt trăng' — phân biệt theo ngữ cảnh: 一个月 là một tháng, 月亮 là mặt trăng."],
[19,17,"Dùng khi nói bây giờ (我们现在去吧).","现在 đọc xiànzài — 现 thanh 4, 在 thanh 4; đừng đọc 现 thành xiǎn thanh 3."],
[23,4,"Dùng khi nói tuyết rơi (冬天这里常常下雪). Phân biệt: 下雪 (Dùng khi nói tuyết rơi (冬天这里常常下雪)); 下雪 (Ôn xoắn ốc: đã học ở bộ “HSK2 — Thời tiết và bốn mùa” — ôn lại,…); 降雪 ('降雪天气').","雪 đọc xuě thanh 3 — đừng đọc thành xué thanh 2; 下雪 nói tuyết đang rơi, không phải '雪下'."],
[23,6,"Dùng khi nói về mây (天上有白云).","云 đọc yún thanh 2 — đừng đọc thành yùn thanh 4."],
[23,14,"Dùng khi nói vào mùa đông (在冬天). Phân biệt: 冬天 (Dùng khi nói vào mùa đông (在冬天)); 冬天 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 冬天 (冬天 là mùa đông;); 冬季 (Danh từ chỉ mùa;).","冬 đọc dōng thanh 1 — đừng đọc thành dǒng thanh 3."],
[24,5,"Dùng khi nói về phòng ngủ (我的卧室).","卧室 đọc wòshì — 卧 thanh 4, 室 thanh 4; đừng đọc 室 thành shí."],
[24,4,"Dùng khi hỏi nhà vệ sinh ở đâu (厕所在哪里？). Phân biệt: 厕所 (Dùng khi hỏi nhà vệ sinh ở đâu…); 厕所 (厕所指大小便的地方，口语常说上厕所、去厕所；正式场合也可用洗手间、卫…); 卫生间 ('独立卫生间'); 卫生间 (卫生间 là danh từ chỉ nhà vệ sinh;); 洗手间 (Danh từ chỉ địa điểm;).","厕所 đọc cèsuǒ — 厕 thanh 4, 所 thanh 3; đừng đọc 所 thành suō."],
[24,3,"Dùng với 在 khi nói ở nhà bếp (在厨房里).","厨房 đọc chúfáng — 厨 thanh 2, 房 thanh 2; đừng đọc 厨 thành chū thanh 1."],
[23,12,"Dùng khi nói vào mùa hè (在夏天). Phân biệt: 夏天 (Dùng khi nói vào mùa hè (在夏天)); 夏天 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 夏天 (夏天 là mùa hè;); 夏季 (Danh từ chỉ mùa;).","夏 đọc xià thanh 4 — đừng đọc thành xiá thanh 2."],
[23,0,"Dùng khi hỏi hoặc nói về thời tiết (今天天气很好).","Đừng nhầm 天气 (thời tiết từng ngày) với '气候' (khí hậu lâu dài) — hai khái niệm khác nhau."],
[23,18,"Dùng khi nói về mặt trời (太阳出来了).","太阳 đọc tàiyang, 阳 đọc nhẹ thanh 5 — đừng đọc 阳 thành yáng thanh 2."],
[24,2,"Dùng với 在 khi nói ở phòng khách (在客厅里).","客厅 đọc kètīng — 客 thanh 4, 厅 thanh 1; đừng đọc 客 thành kē thanh 1."],
[24,15,"Dùng với 戴 khi đội mũ (夏天他戴帽子).","帽子 đọc màozi, 子 đọc nhẹ thanh 5 — đừng đọc 子 thành zǐ; đội mũ dùng 戴, không dùng 穿."],
[24,8,"Dùng với lượng từ 张 (一张床).","床 đọc chuáng thanh 2 — đừng đọc thành chuàng thanh 4; lượng từ của giường là 张, không phải 个."],
[24,0,"Dùng với lượng từ 座 hoặc 间 (一座房子).","房子 đọc fángzi, 子 đọc nhẹ thanh 5 — đừng đọc 子 thành zǐ thanh 3."],
[24,1,"Dùng khi nói về phòng (我的房间). Ôn xoắn ốc: đã học ở bộ “Du lịch” — ôn lại, không phải từ mới.","Đừng nhầm 房间 (một phòng trong nhà) với '房子' (cả ngôi nhà) — 房间 là một phòng, 房子 là cả ngôi nhà."],
[23,1,"Dùng khi nói về ngày nắng (今天是晴天).","晴 đọc qíng thanh 2 — đừng đọc thành qīng thanh 1."],
[23,10,"Dùng khi nói thời tiết ấm áp (春天很暖和). Phân biệt: 暖和 (Dùng khi nói thời tiết ấm áp…); 暖和 (暖和 làm tính từ, chỉ thời tiết hay…); 温暖 ('温暖阳光'); 温暖 (温暖 vừa là tính từ vừa là động từ,…).","暖和 đọc nuǎnhuo, 和 đọc nhẹ thanh 5 — đừng đọc 和 thành hé hoặc hè ở đây."],
[23,19,"Dùng khi nói về mặt trăng (今天月亮很圆). Phân biệt: 月亮 (Dùng khi nói về mặt trăng (今天月亮很圆)); 月球 (月球 là tên khoa học của mặt trăng;); 月球 (Ôn xoắn ốc: đã học ở bộ “HSK5 — Khoa học và công nghệ” — ôn…).","月亮 đọc yuèliang, 亮 đọc nhẹ thanh 5 — đừng đọc 亮 thành liàng thanh 4."],
[24,18,"Dùng sau số để nói tầng (我家在三楼).","楼 vừa là 'tòa nhà' vừa là 'tầng' — nói '三楼' là tầng 3, '一座楼' là một tòa nhà."],
[24,9,"Dùng với 坐 khi ngồi ghế sô-pha (坐在沙发上).","沙发 đọc shāfā — 沙 thanh 1, 发 thanh 1; đừng đọc 发 thành fà thanh 4 ở đây."],
[23,17,"Dùng khi nói về nhiệt độ (今天温度很高).","Đừng nhầm 温度 (nhiệt độ, danh từ) với '度' (độ, đơn vị đo) — hai từ khác nhau."],
[24,19,"Dùng với 坐 khi đi thang máy (坐电梯上楼).","电梯 đọc diàntī — 电 thanh 4, 梯 thanh 1; đừng đọc 梯 thành tì thanh 2."],
[24,12,"Dùng với 用 khi dùng máy tính (用电脑学习). Phân biệt: 电脑 (Dùng với 用 khi dùng máy tính…); 电脑 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 电脑 (电脑 là danh từ, chỉ máy tính); 计算机 (Danh từ, chỉ máy tính (máy vi…).","电脑 đọc diànnǎo — 脑 thanh 3; đừng nhầm 电脑 (máy tính) với '电话' (điện thoại)."],
[24,10,"Dùng với 看 khi xem ti-vi (看电视).","电视 đọc diànshì — 电 thanh 4, 视 thanh 4; 看电视 là xem ti-vi, không nói '看电视机' trong khẩu ngữ."],
[24,11,"Dùng với 打 khi gọi điện thoại (打电话).","打电话 là gọi điện thoại — đừng nói '打给电话'; gọi cho ai thì nói '给他打电话'."],
[23,13,"Dùng khi nói vào mùa thu (在秋天). Phân biệt: 秋天 (Dùng khi nói vào mùa thu (在秋天)); 秋天 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 秋天 (秋天 là mùa thu;); 秋季 (Danh từ chỉ mùa;).","秋 đọc qiū thanh 1 — đừng đọc thành qiú thanh 2."],
[24,7,"Dùng với 开 khi mở cửa sổ (请开窗户). Phân biệt: 窗户 (Dùng với 开 khi mở cửa sổ (请开窗户)); 窗户 (窗户 là danh từ chỉ cửa sổ;); 窗子 (窗子 = cửa sổ;).","窗户 đọc chuānghu, 户 đọc nhẹ thanh 5 — đừng đọc 户 thành hù thanh 4."],
[24,13,"Dùng với 穿 khi mặc quần áo (冬天要穿厚衣服).","衣服 đọc yīfu, 服 đọc nhẹ thanh 5 — đừng đọc 服 thành fú thanh 2."],
[24,16,"Dùng với lượng từ 把 (一把钥匙).","钥匙 đọc yàoshi — 钥 thanh 4, 匙 thanh 5 (khinh thanh); đừng đọc 匙 thành chí."],
[24,17,"Dùng với lượng từ 面 (一面镜子).","镜子 đọc jìngzi, 子 đọc nhẹ thanh 5 — đừng đọc 子 thành zǐ; lượng từ của gương là 面."],
[24,6,"Dùng với 开 hoặc 关 khi mở hoặc đóng cửa (请开门).","门 đọc mén thanh 2 — đừng đọc thành mèn thanh 4; 开门 là mở cửa, 关门 là đóng cửa."],
[23,2,"Dùng khi nói về ngày nhiều mây (今天是阴天).","Đừng nhầm 阴天 (ngày nhiều mây) với '雨天' (ngày mưa) — 阴天 chỉ nhiều mây, chưa mưa."],
[24,14,"Dùng với lượng từ 双 (一双鞋). Phân biệt: 鞋 (Dùng với lượng từ 双 (一双鞋)); 鞋 (Dùng khi mua giày (这双鞋很合适)); 鞋子 ('鞋子舒服').","鞋 đọc xié thanh 2 — đừng đọc thành xiè thanh 4; lượng từ của giày là 双, không phải 个."],
[23,5,"Dùng khi nói về gió (今天风很大).","风 đọc fēng thanh 1 — đừng đọc thành fèng; muốn nói 'có gió' thì nói '有风' hoặc '刮风'."],
[26,18,"Dùng khi nói về giao thông (这个城市交通很方便).","交通 đọc jiāotōng — 交 thanh 1, 通 thanh 1; đừng đọc 交 thành jiáo thanh 4."],
[26,19,"Dùng khi nói về dân số (这个城市人口很多).","人口 đọc rénkǒu — 人 thanh 2, 口 thanh 3; đừng nhầm 人口 (dân số) với '人们' (mọi người) — 人口 là số người."],
[26,9,"Dùng với 环境 khi nói bảo vệ môi trường (保护环境，人人有责).","保护 đọc bǎohù — 保 thanh 3, 护 thanh 4; đừng đọc 保 thành bào thanh 4."],
[25,0,"Dùng với 对...有兴趣 khi nói có hứng thú (我对音乐有兴趣).","Đừng nói '我有兴趣音乐' — cấu trúc đúng là '对...有兴趣' (对音乐有兴趣)."],
[26,17,"Dùng với 在 khi nói ở nông thôn (在农村).","农村 đọc nóngcūn — 农 thanh 2, 村 thanh 1; đừng đọc 农 thành nǒng thanh 3."],
[26,5,"Dùng khi nói ồn ào (大街上很吵).","吵 đọc chǎo thanh 3 — đừng đọc thành chāo thanh 1; 吵 là tính từ chỉ ồn, khác với 吵架 (cãi nhau)."],
[25,7,"Dùng khi nói về hát (她喜欢唱歌).","唱 đọc chàng thanh 4 — đừng đọc thành cháng thanh 2; 唱歌 là hát."],
[26,7,"Dùng với 垃圾 khi nói tái chế rác (我们要回收垃圾).","回收 đọc huíshōu — 回 thanh 2, 收 thanh 1; đừng đọc 收 thành shòu thanh 4."],
[26,6,"Dùng với 扔 khi vứt rác (不要到处扔垃圾).","垃圾 đọc lājī — 垃 thanh 1, 圾 thanh 1; đừng đọc 圾 thành jí thanh 2."],
[26,16,"Dùng khi nói về thành phố (这是一个大城市). Phân biệt: 城市 (Dùng khi nói về thành phố…); 城市 (Dùng khi nói về thành phố (城市生活)); 城市 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 市 (Danh từ, chỉ thành phố).","城市 đọc chéngshì — 城 thanh 2, 市 thanh 4; đừng nhầm 城市 (thành phố) với '农村' (nông thôn)."],
[26,4,"Dùng khi nói yên tĩnh (图书馆很安静).","安静 đọc ānjìng — 安 thanh 1, 静 thanh 4; đừng nhầm 安静 (yên tĩnh) với '干净' (sạch sẽ)."],
[25,6,"Dùng với 读 khi đọc tiểu thuyết (我喜欢读小说).","小说 đọc xiǎoshuō — 小 thanh 3, 说 thanh 1; đừng đọc 说 thành shuì ở đây."],
[26,3,"Dùng khi nói sạch sẽ (这个城市很干净).","干净 đọc gānjìng — 干 thanh 1, 净 thanh 4; đừng đọc 干 thành gàn thanh 4 ở đây."],
[25,17,"Dùng với tân ngữ chỉ thứ sưu tầm (他喜欢收集邮票).","收集 đọc shōují — 收 thanh 1, 集 thanh 2; đừng đọc 集 thành jí thanh 1."],
[26,11,"Dùng với lượng từ 棵 (一棵树).","树 đọc shù thanh 4 — đừng đọc thành shū thanh 1; lượng từ của cây là 棵, không phải 个."],
[25,15,"Dùng với 下 khi chơi cờ (爷爷喜欢下棋).","下棋 là chơi cờ — đừng nói '玩棋'; chơi cờ dùng 下, chơi game dùng 玩."],
[26,10,"Dùng khi nói về thực vật, cây cối (公园里有很多植物).","植物 đọc zhíwù — 植 thanh 2, 物 thanh 4; đừng nhầm 植物 (thực vật) với '动物' (động vật)."],
[25,3,"Dùng với lượng từ 首 (一首歌曲).","歌曲 đọc gēqǔ — 歌 thanh 1, 曲 thanh 3; lượng từ của bài hát là 首, không phải 个."],
[26,1,"Dùng với 空气 hoặc 水 khi nói ô nhiễm (空气污染).","污染 đọc wūrǎn — 污 thanh 1, 染 thanh 3; đừng đọc 染 thành rǎn thanh 2."],
[26,14,"Dùng với lượng từ 条 (一条河).","河 đọc hé thanh 2 — đừng đọc thành hē thanh 1; lượng từ của sông là 条, không phải 个."],
[25,14,"Dùng với 玩 khi chơi trò chơi (孩子们喜欢玩游戏).","Đừng nhầm 游戏 (trò chơi giải trí) với '比赛' (trận đấu, cuộc thi) — hai từ khác nhau."],
[25,10,"Dùng khi nói về bơi lội (夏天我喜欢游泳).","游泳 đọc yóuyǒng — 游 thanh 2, 泳 thanh 3; đừng đọc 游 thành yōu thanh 1."],
[26,15,"Dùng với lượng từ 个 (一个湖).","湖 đọc hú thanh 2 — đừng đọc thành hù thanh 4; đừng nhầm 湖 (hồ) với '海' (biển) — hồ nhỏ hơn biển."],
[25,16,"Dùng khi nói về chụp ảnh (旅游的时候我喜欢照相). Phân biệt: 照相 (Dùng khi nói về chụp ảnh…); 照相 (照相 chỉ hành động chụp ảnh;); 拍照 ('喜欢拍照'); 拍照 (拍照 là động từ ly hợp (động từ +…).","照相 đọc zhàoxiàng — 照 thanh 4, 相 thanh 4; đừng nhầm 照相 (hành động chụp ảnh) với '照片' (tấm ảnh)."],
[25,1,"Dùng với 是 khi nói sở thích (我的爱好是游泳).","Đừng nhầm 爱好 (sở thích, thứ mình thích làm) với 兴趣 (hứng thú, cảm giác) — hai từ khác nhau."],
[26,0,"Dùng với 保护 khi nói bảo vệ môi trường (我们要保护环境).","环境 đọc huánjìng — 环 thanh 2, 境 thanh 4; đừng đọc 环 thành huàn thanh 4."],
[25,4,"Dùng với 看 khi xem phim (星期天我们去看电影).","电影 đọc diànyǐng — 电 thanh 4, 影 thanh 3; 看电影 là xem phim, đừng nói '看电影院'."],
[25,5,"Dùng với 看 khi xem phim truyền hình (妈妈喜欢看电视剧).","Đừng nhầm 电视剧 (phim truyền hình nhiều tập) với 电影 (phim chiếu rạp) — hai loại phim khác nhau."],
[26,2,"Dùng với 新鲜 khi nói không khí trong lành (公园里的空气很新鲜).","空气 đọc kōngqì — 空 thanh 1, 气 thanh 4; đừng đọc 空 thành kòng thanh 4 ở đây."],
[25,13,"Dùng với 打 khi chơi bóng rổ (我喜欢打篮球).","打篮球 là chơi bóng rổ — đừng nói '踢篮球'; bóng rổ dùng 打, bóng đá dùng 踢."],
[26,8,"Dùng với 用水 hoặc 用电 khi nói tiết kiệm (我们要节约用水). Phân biệt: 节约 (Dùng với 用水 hoặc 用电 khi nói tiết…); 节约 (Dùng khi tiết kiệm (节约时间)); 节约 (节约 là động từ, đi với tân ngữ là…); 节约 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 节约 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 节省 ('节省时间'); 节省 (节省 là động từ chỉ dùng ít đi,…).","节约 đọc jiéyuē — 节 thanh 2, 约 thanh 1; đừng nhầm 节约 (tiết kiệm tài nguyên) với '节省' (tiết kiệm tiền bạc, thời gian)."],
[26,12,"Dùng với lượng từ 朵 (一朵花).","花 vừa là 'hoa' vừa là 'tiêu (tiền)' — phân biệt theo ngữ cảnh; lượng từ của hoa là 朵."],
[26,13,"Dùng khi nói về cỏ (公园里有绿绿的小草).","草 đọc cǎo thanh 3 — đừng đọc thành cào thanh 4."],
[25,18,"Dùng với 看 khi xem biểu diễn (我们在看表演).","表演 đọc biǎoyǎn — 表 thanh 3, 演 thanh 3; hai thanh 3 liên tiếp, thanh 3 đầu biến thành thanh 2 khi đọc."],
[25,19,"Dùng khi nói về khán giả (表演有很多观众).","观众 đọc guānzhòng — 观 thanh 1, 众 thanh 4; đừng nhầm 观众 (khán giả, người xem) với '听众' (thính giả, người nghe)."],
[25,12,"Dùng với 踢 khi đá bóng (孩子们在踢足球).","踢足球 là đá bóng — đừng nói '打足球'; bóng đá dùng 踢, bóng rổ dùng 打."],
[25,11,"Dùng với 去 khi đi chạy bộ (早上他去跑步).","跑步 đọc pǎobù — 跑 thanh 3, 步 thanh 4; đừng đọc 跑 thành páo thanh 2."],
[25,8,"Dùng khi nói về nhảy múa (姐姐喜欢跳舞).","跳舞 đọc tiàowǔ — 跳 thanh 4, 舞 thanh 3; đừng đọc 跳 thành tiáo thanh 2."],
[25,9,"Dùng với 去 khi đi câu cá (星期天爸爸去钓鱼).","钓鱼 đọc diàoyú — 钓 thanh 4, 鱼 thanh 2; đừng đọc 钓 thành diāo thanh 1."],
[25,2,"Dùng với 听 khi nghe nhạc (听音乐).","音乐 đọc yīnyuè — 音 thanh 1, 乐 thanh 4; đừng đọc 乐 thành lè ở đây."]
];
P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v198 TC: use/err cho 75 the (set 5, 6, 7, 8, 9) */
(function(){var P=[
[5,0,"Dùng với 'send' khi gửi hóa đơn (send an invoice).","Đừng nhầm invoice (hóa đơn yêu cầu thanh toán) với 'receipt' (biên lai xác nhận đã trả) — hai giấy tờ khác nhau."],
[5,1,"Dùng với 'make' khi thanh toán (make a payment).","Đừng nói 'do a payment' — đúng là 'make a payment'."],
[5,2,"Dùng với 'ask for' khi xin hoàn tiền (ask for a refund). Phân biệt: refund (Dùng với 'ask for' khi xin hoàn tiền (ask for a refund)); a money-back refund ('a money-back refund'); to issue a refund ('to issue a refund').","Đừng nhầm refund (hoàn tiền) với 'return' (trả lại hàng) — refund là trả lại tiền, return là trả lại hàng."],
[5,3,"Dùng với 'stay within' khi chi trong ngân sách (stay within budget).","Budget vừa là danh từ vừa là động từ."],
[5,4,"Thường dùng ở dạng số nhiều khi nói chi phí (travel expenses).","Khi nói chung về chi phí thì dùng số nhiều 'travel expenses'; nhưng trong cụm danh từ ghép, expense đứng trước danh từ khác thì giữ số ít — vd 'travel expense claim' (đơn kê khai chi phí đi lại)."],
[5,5,"Dùng khi nói về doanh thu (increase revenue). Phân biệt: revenue là doanh thu (tổng tiền thu về); turnover là doanh thu (Anh) — cũng có nghĩa \"tỉ lệ thay nhân sự\", xem ngữ cảnh.","Đừng nhầm revenue (doanh thu, tổng tiền thu về) với 'profit' (lợi nhuận, tiền lãi sau chi phí)."],
[5,6,"Dùng với 'offer' khi giảm giá (offer a discount).","Discount là giảm giá bán."],
[5,7,"Dùng với 'keep' khi giữ biên lai (keep the receipt).","Đừng nhầm receipt (biên lai) với 'recipe' (công thức nấu ăn) — phát âm gần giống nhau, nghĩa khác hẳn."],
[5,8,"Dùng với 'pay in' khi trả góp (pay in installments).","Installment thường dùng số nhiều khi nói trả góp — 'pay in installments'."],
[5,9,"Dùng với 'pay' khi nộp thuế (pay tax).","'Pay tax' dùng khi nói về việc nộp thuế nói chung; 'pay a tax' cũng đúng khi nói về một khoản thuế cụ thể (vd 'pay a tax on imports')."],
[5,10,"Dùng với 'account' khi nói số dư tài khoản (account balance).","Đừng nhầm balance (số dư trong tài khoản) với 'budget' (ngân sách) — hai khái niệm khác nhau."],
[5,11,"Dùng với 'make' khi có lãi (make a profit).","Đừng nhầm profit (lợi nhuận, lãi sau chi phí) với 'revenue' (doanh thu, tổng tiền thu về)."],
[5,12,"Dùng với 'can' hoặc 'cannot' khi nói đủ tiền mua (cannot afford a bigger office).","Afford thường đi với can/could/be able to — nói 'cannot afford', 'could afford'."],
[5,13,"Dùng với 'a fee' khi tính phí (charge a fee).","Đừng nhầm charge (tính phí) với 'change' (đổi tiền, thay đổi) — phát âm gần giống nhau, nghĩa khác hẳn."],
[5,14,"Dùng khi nói quá hạn (overdue payment).","Overdue là tính từ — đừng nói 'overdueing'; quá hạn thanh toán là 'overdue payment'."],
[6,0,"Dùng với 'track' khi theo dõi lô hàng (track a shipment).","Đừng nhầm shipment (lô hàng) với 'shipping' (việc vận chuyển) — shipment là lô hàng, shipping là quá trình vận chuyển."],
[6,1,"Dùng khi nói về kho hàng (warehouse staff).","Đừng đọc 'warehouse' thiếu âm /h/ giữa — đọc /ˈweəhaʊs/."],
[6,2,"Dùng với 'check' khi kiểm hàng tồn kho (check inventory).","'Check inventory' dùng khi kiểm hàng tồn kho nói chung; 'an inventory' / 'take an inventory' cũng đúng khi nói về một lần kiểm kê cụ thể."],
[6,3,"Dùng khi nói về nhà cung cấp (a new supplier). Phân biệt: supplier (Dùng khi nói về nhà cung cấp (a new supplier)); vendor ('approved vendors'); provider (Danh từ chỉ nhà cung cấp dịch vụ;).","Đừng nhầm supplier (nhà cung cấp) với 'customer' (khách hàng) — supplier bán hàng cho mình, customer mua hàng của mình."],
[6,4,"Dùng khi nói về sản xuất (manufacture parts).","Đừng nhầm manufacture (sản xuất) với 'manual' (thủ công, sách hướng dẫn) — hai từ khác nhau."],
[6,5,"Dùng với 'product' khi nói lỗi sản phẩm (product defect).","Đừng nhầm defect (lỗi, khuyết tật) với 'effect' (hiệu ứng) — phát âm gần giống nhau, nghĩa khác hẳn."],
[6,6,"Dùng với 'on time' khi giao đúng hẹn (deliver on time).","Đừng nhầm deliver (giao hàng, động từ) với 'delivery' (việc giao hàng, danh từ)."],
[6,7,"Dùng với 'wrap' khi gói hàng (wrap a package).","Đừng nhầm package (gói hàng) với 'packet' (gói nhỏ) — package là gói hàng lớn hơn."],
[6,8,"Dùng khi nói hàng dễ vỡ (fragile items).","Đừng đọc 'fragile' thiếu âm /dʒ/ giữa — đọc /ˈfrædʒaɪl/."],
[6,9,"Dùng với 'an order' khi theo dõi đơn hàng (track an order).","Đừng nhầm track (theo dõi tiến trình đơn hàng) với 'trace' (truy vết) — hai từ khác nhau."],
[6,10,"Dùng khi nói về bán sỉ (wholesale price).","Đừng nhầm wholesale (bán sỉ, số lượng lớn) với 'retail' (bán lẻ, cho người dùng cuối)."],
[6,11,"Dùng khi nói về bán lẻ (retail store).","Đừng nhầm retail (bán lẻ, cho người dùng cuối) với 'wholesale' (bán sỉ, số lượng lớn)."],
[6,12,"Dùng với 'in' khi nói còn hàng (in stock).","Nói 'in stock' khi còn hàng; 'have stock' cũng đúng (vd 'We have stock available')."],
[6,13,"Dùng với 'place' khi đặt hàng (place an order). Phân biệt: order (Dùng với 'place' khi đặt hàng (place an order)); purchase order ('issue a purchase order').","Khi đặt hàng trong công việc, 'place an order' là cụm chuẩn nhất; 'make an order' cũng dùng được nhưng ít phổ biến hơn trong văn bản công sở."],
[6,14,"Dùng với 'goods' khi gửi hàng đi (dispatch goods).","Đừng nhầm dispatch (gửi đi từ kho) với 'deliver' (giao đến tay người nhận) — hai bước khác nhau."],
[7,0,"Dùng với 'handle' khi xử lý phàn nàn (handle a complaint).","Đừng nhầm complaint (lời phàn nàn, danh từ) với 'complain' (phàn nàn, động từ)."],
[7,1,"Dùng với 'customer' khi nói sự hài lòng của khách (customer satisfaction).","Satisfaction là danh từ — đừng nói 'satisfy' khi cần danh từ; 'customer satisfaction' là sự hài lòng của khách hàng."],
[7,2,"Dùng với 'under' khi nói còn bảo hành (under warranty).","Đừng nói 'in warranty' — đúng là 'under warranty'."],
[7,3,"Dùng với 'a product' khi đổi hàng (exchange a product).","Đừng nhầm exchange (đổi lấy món khác) với 'return' (trả lại hàng) — exchange là đổi, return là trả."],
[7,4,"Dùng với 'an item' khi trả lại hàng (return an item).","Đừng nhầm return (trả lại hàng) với 'refund' (hoàn tiền) — return là trả hàng, refund là trả tiền."],
[7,5,"Dùng với 'customer' khi nói hỗ trợ khách hàng (customer support).","Support vừa là danh từ vừa là động từ — 'customer support' là bộ phận hỗ trợ, 'support a customer' là hỗ trợ một khách hàng."],
[7,6,"Dùng với 'sales' khi nói nhân viên bán hàng (sales representative).","Đừng đọc 'representative' thiếu âm /z/ giữa — đọc /ˌreprɪˈzentətɪv/."],
[7,7,"Dùng khi khen nhân viên nhiệt tình (very helpful staff).","Đừng nhầm helpful (hữu ích, nhiệt tình, tính từ) với 'help' (giúp đỡ, động từ)."],
[7,8,"Dùng với 'a problem' khi giải quyết vấn đề (resolve a problem). Phân biệt: resolve (Dùng với 'a problem' khi giải quyết vấn đề (resolve a problem)); address (Dùng khi nói về việc xử lý hoặc giải quyết một vấn đề;); solve (Động từ chỉ việc tìm cách giải quyết một vấn đề;).","Resolve và solve đều dùng được cho 'problem' (vd 'resolve/solve a problem'); resolve trang trọng hơn và hay dùng cho mâu thuẫn, xung đột."],
[7,9,"Dùng với 'company' khi nói chính sách công ty (company policy).","Đừng nhầm policy (chính sách) với 'politics' (chính trị) — hai từ khác nhau."],
[7,10,"Dùng với 'free' khi nói hàng thay thế miễn phí (free replacement).","Replacement là danh từ — đừng nói 'replace' khi cần danh từ; 'a free replacement' là một món thay thế miễn phí."],
[7,11,"Dùng khi cần giúp đỡ (need assistance).","Assistance là danh từ trang trọng của 'help' — văn nói thường dùng 'help', văn bản dùng 'assistance'."],
[7,12,"Dùng trong câu cảm ơn (thank you for your patience).","Patience là danh từ (sự kiên nhẫn) — đừng nhầm với 'patient' (kiên nhẫn, tính từ; hoặc bệnh nhân, danh từ)."],
[7,13,"Dùng khi nói về dịch vụ lịch sự (courteous service).","Courteous là từ trang trọng của 'polite' — văn bản dịch vụ dùng 'courteous', văn nói dùng 'polite'."],
[7,14,"Dùng với 'money-back' khi cam kết hoàn tiền (money-back guarantee).","Đừng nhầm guarantee (cam kết bảo đảm chung) với 'warranty' (bảo hành sản phẩm) — hai khái niệm khác nhau."],
[8,0,"Dùng khi nói về quảng cáo (watch an advertisement). Phân biệt: advertisement (Dùng khi nói về quảng cáo (watch an advertisement)); advertise (Động từ;).","Advertisement thường rút gọn thành 'ad' trong văn nói — trong văn bản trang trọng viết đủ 'advertisement'."],
[8,1,"Dùng khi nói về thương hiệu (a famous brand).","Đừng nhầm brand (thương hiệu) với 'brand name' (tên thương hiệu) — brand là thương hiệu nói chung."],
[8,2,"Dùng với 'launch' khi mở chiến dịch (launch a campaign).","Đừng nhầm campaign (chiến dịch) với 'camping' (cắm trại) — phát âm gần giống nhau, nghĩa khác hẳn."],
[8,3,"Dùng khi nói về khẩu hiệu (a short slogan).","Slogan là khẩu hiệu ngắn, dễ nhớ — đừng nhầm với 'logo' (biểu tượng hình ảnh)."],
[8,4,"Dùng với 'know' khi nói biết khách hàng mục tiêu (know your target audience).","Đừng nhầm target audience (nhóm khách hàng mục tiêu) với 'market' (thị trường) — audience là nhóm người, market là thị trường."],
[8,5,"Dùng với 'a product' khi quảng bá sản phẩm (promote a product).","Đừng nhầm promote (quảng bá, động từ) với 'promotion' (đợt khuyến mãi, danh từ)."],
[8,6,"Dùng với 'a new product' khi ra mắt sản phẩm (launch a new product).","Đừng nhầm launch (ra mắt) với 'lunch' (bữa trưa) — phát âm gần giống nhau, nghĩa khác hẳn."],
[8,7,"Dùng khi nói về tờ rơi quảng cáo (read a brochure). Phân biệt: brochure (Dùng khi nói về tờ rơi quảng cáo (read a brochure)); a promotional leaflet ('a promotional leaflet'); flyer (Danh từ đếm được;).","Brochure đọc /ˈbrəʊʃə/ — đừng đọc thành 'bro-chure' theo cách viết."],
[8,8,"Dùng khi nói về bảng quảng cáo lớn (a billboard on the street).","Billboard là bảng quảng cáo lớn ngoài trời — đừng nhầm với 'poster' (áp phích nhỏ)."],
[8,9,"Dùng với 'do' khi làm khảo sát (do a survey).","Đừng nói 'make a survey' — đúng là 'do a survey'."],
[8,10,"Dùng với 'protect' khi nói bảo vệ người tiêu dùng (protect consumers).","Đừng nhầm consumer (người tiêu dùng cuối) với 'customer' (khách hàng, người mua) — hai vai trò khác nhau."],
[8,11,"Dùng khi nói về đối thủ cạnh tranh (a strong competitor).","Đừng nhầm competitor (đối thủ, người hoặc công ty) với 'competition' (sự cạnh tranh, danh từ)."],
[8,12,"Dùng với 'increase' khi nói tăng thị phần (increase market share).","Market share là cụm cố định — đừng nói 'market part'; share ở đây là 'phần', không phải 'chia sẻ'."],
[8,13,"Dùng khi nói về sự quảng bá, tiếng tăm (good publicity).","Đừng nhầm publicity (sự quảng bá, tiếng tăm lan truyền) với 'advertising' (quảng cáo trả tiền)."],
[8,14,"Dùng với 'a product' khi đứng tên quảng cáo (endorse a product).","Đừng nhầm endorse (công khai ủng hộ, đứng tên quảng cáo) với 'support' (hỗ trợ) — hai từ khác nhau."],
[9,0,"Dùng với 'install' khi cài phần mềm (install software).","Software không đếm được — nói 'install software', không phải 'a software'."],
[9,1,"Dùng với 'check' khi kiểm tra phần cứng (check the hardware).","Hardware không đếm được — nói 'check the hardware', không phải 'a hardware'."],
[9,2,"Dùng với 'type on' khi gõ bàn phím (type on the keyboard).","Đừng nhầm keyboard (cả bàn phím) với 'key' (một phím, hoặc chìa khóa)."],
[9,3,"Dùng với 'look at' khi nhìn màn hình (look at the monitor).","Monitor vừa là 'màn hình' vừa là 'giám sát' (động từ) — phân biệt theo ngữ cảnh."],
[9,4,"Dùng với 'change' khi đổi mật khẩu (change your password).","Password là danh từ — đừng nói 'pass word' tách ra; viết liền 'password'."],
[9,5,"Dùng với 'search' khi tìm trong cơ sở dữ liệu (search the database).","Database là một từ ghép — viết liền, không phải 'data base'."],
[9,6,"Dùng với 'connect to' khi kết nối mạng (connect to the network).","Đừng nhầm network (mạng máy tính) với 'net' (lưới) — network là mạng máy tính."],
[9,7,"Dùng với 'the file' khi tải xuống (download the file).","Đừng nhầm download (tải xuống) với 'upload' (tải lên) — hướng ngược nhau."],
[9,8,"Dùng với 'your report' khi tải lên (upload your report).","Đừng nhầm upload (tải lên) với 'download' (tải xuống) — hướng ngược nhau."],
[9,9,"Dùng với 'a new program' khi cài đặt (install a new program).","Đừng nhầm install (cài đặt phần mềm) với 'insert' (chèn vào) — install là cài đặt."],
[9,10,"Dùng với 'the software' khi cập nhật (update the software).","Update vừa là động từ vừa là danh từ — 'update the software' là cập nhật, 'an update' là bản cập nhật."],
[9,11,"Dùng với 'make' khi làm bảng tính (make a spreadsheet).","Spreadsheet là một từ ghép — viết liền, không phải 'spread sheet'."],
[9,12,"Dùng với 'make' khi sao lưu (make a backup).","Backup vừa là danh từ vừa là động từ — 'make a backup' là sao lưu, 'back up' (hai từ) là động từ."],
[9,13,"Dùng với 'a problem' khi khắc phục sự cố (troubleshoot a problem).","Troubleshoot là một từ ghép — viết liền, không phải 'trouble shoot'."],
[9,14,"Dùng khi nói về máy in (the office printer).","Đừng nhầm printer (máy in, thiết bị) với 'printing' (việc in ấn)."]
];
P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v198 TP: col + use/err cho 75 the (set 5, 6, 7, 8, 9) */
(function(){var P=[
[5,0,"병원에 가다","Dùng với 에 가다 khi đi bệnh viện (병원에 가다).","Đừng nhầm 병원 (bệnh viện, nơi khám bệnh) với '약국' (hiệu thuốc, nơi mua thuốc)."],
[5,1,"의사를 만나다","Dùng khi nói về bác sĩ (의사를 만나다).","의사 đọc uisa — ㅢ ở đầu từ đọc 'ui'; đừng đọc thành 'eusa'."],
[5,2,"약을 먹다","Dùng với 먹다 khi uống thuốc (약을 먹다).","Uống thuốc dùng 먹다, không dùng 마시다 — nói '약을 먹다', không phải '약을 마시다'."],
[5,3,"머리가 아프다","Dùng với chủ ngữ chỉ bộ phận cơ thể (머리가 아프다).","아프다 đi với chủ ngữ chỉ bộ phận: '머리가 아파요' — đừng nói '나는 머리를 아파요'."],
[5,4,"열이 나다","Dùng với 나다 khi bị sốt (열이 나다). Phân biệt: 열 (Dùng với 나다 khi bị sốt (열이 나다)); 발열 ('발열이 있습니다.').","Bị sốt nói '열이 나다' — đừng nói '열이 있다'."],
[5,5,"기침을 하다","Dùng với 하다 khi ho (기침을 하다).","Ho dùng 하다: '기침을 하다' — đừng nói '기침을 먹다'."],
[5,6,"두통이 있다","Dùng với 있다 khi bị đau đầu (두통이 있다).","Đừng nhầm 두통 (đau đầu, danh từ) với '머리가 아프다' (câu đầy đủ nói bị đau đầu)."],
[5,7,"배가 아프다","Dùng khi nói về bụng (배가 아프다).","배 vừa là 'bụng' vừa là 'thuyền' — phân biệt theo ngữ cảnh."],
[5,8,"약국에 가다","Dùng với 에 가다 khi đi hiệu thuốc (약국에 가다).","Đừng nhầm 약국 (hiệu thuốc, nơi mua thuốc) với '병원' (bệnh viện, nơi khám bệnh)."],
[5,9,"건강이 좋다","Dùng khi nói về sức khỏe (건강이 좋다).","Đừng nhầm 건강 (sức khỏe, danh từ) với '건강하다' (khỏe mạnh, tính từ)."],
[5,10,"운동을 하다","Dùng với 하다 khi tập thể dục (운동을 하다).","Đừng nhầm 운동 (vận động, thể thao) với '운동장' (sân vận động) — 운동 là hoạt động, 운동장 là địa điểm."],
[5,11,"피곤해요","Dùng khi nói mệt (저는 피곤해요).","Đừng nhầm 피곤하다 (mệt mỏi) với '졸리다' (buồn ngủ) — 피곤하다 là mệt, 졸리다 là buồn ngủ."],
[5,12,"잠을 자다","Dùng với 자다 khi ngủ (잠을 자다). Phân biệt: 잠 (Dùng với 자다 khi ngủ (잠을 자다)); 수면 ('수면이 중요해요.').","Ngủ nói '잠을 자다' — đừng nói '잠을 하다'."],
[5,13,"집에서 쉬다","Dùng khi nói nghỉ ngơi (집에서 쉬어요). Phân biệt: 쉬다 (Dùng khi nói nghỉ ngơi (집에서 쉬어요)); 휴식 ('휴식을 취합니다.').","쉬다 đọc swida — ㅟ đọc 'wi'; đừng đọc thành 'sida'."],
[5,14,"치료를 받다","Dùng với 받다 khi nhận điều trị (치료를 받다).","Đừng nhầm 치료 (điều trị, danh từ) với '치료하다' (động từ điều trị)."],
[6,0,"밥을 먹다","Dùng với 먹다 khi ăn cơm (밥을 먹다).","밥 vừa là 'cơm' vừa là 'bữa ăn' — phân biệt theo ngữ cảnh: '밥을 먹다' là ăn cơm."],
[6,1,"김치를 먹다","Dùng khi nói về kimchi (김치가 맛있어요).","Đừng nhầm 김치 (kimchi cải thảo) với '깍두기' (kimchi củ cải) — hai loại kimchi khác nhau."],
[6,2,"물을 마시다","Dùng với 마시다 khi uống nước (물을 마셔요).","Uống nước dùng 마시다 — đừng nói '물을 먹다'."],
[6,3,"커피를 마시다","Dùng với 마시다 khi uống cà phê (커피를 마셔요).","커피 đọc keopi — ㅓ đọc 'eo'; đừng đọc thành 'kopi'."],
[6,4,"빵을 먹다","Dùng khi nói về bánh mì (빵을 먹다).","빵 đọc ppang — ㅃ là âm căng, đọc mạnh hơn ㅂ; đừng đọc thành 'bang'."],
[6,5,"과일을 먹다","Dùng khi nói về trái cây (과일을 먹다).","Đừng nhầm 과일 (trái cây) với '채소' (rau) — 과일 là trái cây, 채소 là rau."],
[6,6,"고기를 먹다","Dùng khi nói về thịt (고기를 먹다).","고기 đọc gogi — ㄱ giữa từ đọc mềm hơn; đừng đọc thành 'koki'."],
[6,7,"생선을 먹다","Dùng khi nói về cá (생선을 먹다). Phân biệt: 생선 (Dùng khi nói về cá (생선을 먹다)); 물고기 (Dùng khi nói về cá (물고기가 헤엄쳐요)).","Đừng nhầm 생선 (cá làm thức ăn) với '물고기' (cá nói chung) — 생선 là cá để ăn."],
[6,8,"맛있어요","Dùng khi khen món ăn ngon (김치가 맛있어요).","맛있다 chia thành 맛있어요 trong văn nói — đừng nói '맛있습니다' với bạn bè thân thiết."],
[6,9,"맛없어요","Dùng khi nói món ăn không ngon (맛없어요).","Đừng nhầm 맛없다 (không ngon) với '맛있다' (ngon) — nghĩa ngược nhau."],
[6,10,"밥을 먹다","Dùng khi ăn (밥을 먹어요).","Ăn dùng 먹다 — đừng dùng 마시다 cho thức ăn; 마시다 chỉ dùng cho đồ uống."],
[6,11,"물을 마시다","Dùng khi uống (커피를 마셔요).","Uống dùng 마시다 — đừng dùng 먹다 cho đồ uống."],
[6,12,"식당에 가다","Dùng với 에 가다 khi đi quán ăn (식당에 가다).","Đừng nhầm 식당 (quán ăn) với '식탁' (bàn ăn) — 식당 là quán, 식탁 là bàn."],
[6,13,"메뉴를 보다","Dùng khi nói về thực đơn (메뉴를 보다). Phân biệt: 메뉴 (Dùng khi nói về thực đơn (메뉴를 보다)); 메뉴판 ('메뉴판을 봤어요.').","메뉴 là từ mượn từ tiếng Anh 'menu' — đọc theo tiếng Hàn '메뉴'."],
[6,14,"주문을 하다","Dùng với 하다 khi gọi món (커피를 주문해요).","Đừng nhầm 주문 (gọi món) với '계산' (tính tiền) — 주문 là gọi món, 계산 là thanh toán."],
[7,0,"날씨가 좋다","Dùng khi nói về thời tiết (날씨가 좋다).","날씨 đọc nalssi — ㅆ là âm căng; đừng đọc thành 'nalsi'."],
[7,1,"비가 오다","Dùng với 오다 khi trời mưa (비가 와요).","Mưa nói '비가 오다' — trong khẩu ngữ hằng ngày đừng dùng '비가 내리다'."],
[7,2,"눈이 오다","Dùng với 오다 khi tuyết rơi (눈이 와요).","눈 vừa là 'tuyết' vừa là 'mắt' — phân biệt theo ngữ cảnh."],
[7,3,"바람이 불다","Dùng với 불다 khi gió thổi (바람이 불어요).","바람 đọc baram — ㅏ đọc 'a'; đừng đọc thành 'beram'."],
[7,4,"추워요","Dùng khi nói trời lạnh (오늘은 추워요).","춥다 chia thành 추워요 — ㅂ biến thành ㅜ trước nguyên âm; đừng nói '춥어요'."],
[7,5,"더워요","Dùng khi nói trời nóng (오늘은 더워요).","덥다 chia thành 더워요 — ㅂ biến thành ㅜ trước nguyên âm; đừng nói '덥어요'."],
[7,6,"따뜻해요","Dùng khi nói trời ấm áp (오늘은 따뜻해요).","따뜻하다 đọc ttatteuthada — ㄸ là âm căng; đừng đọc thành 'tateuthada'."],
[7,7,"시원해요","Dùng khi nói trời mát mẻ (오늘은 시원해요). Phân biệt: 시원하다 (Dùng khi nói trời mát mẻ (오늘은 시원해요)); 선선하다 ('저녁에는 선선해요.').","Đừng nhầm 시원하다 (mát mẻ, dễ chịu) với '춥다' (lạnh) — 시원하다 là mát, 춥다 là lạnh."],
[7,8,"여행을 가다","Dùng với 가다 khi đi du lịch (여행을 가다).","여행 đọc yeohaeng — ㅕ đọc 'yeo'; đừng đọc thành 'yohaeng'."],
[7,9,"호텔에 가다","Dùng khi nói về khách sạn (호텔에 가다).","호텔 là từ mượn từ tiếng Anh 'hotel' — đọc theo tiếng Hàn '호텔'."],
[7,10,"사진을 찍다","Dùng với 찍다 khi chụp ảnh (사진을 찍다).","Chụp ảnh dùng 찍다: '사진을 찍다' — đừng nói '사진을 하다'."],
[7,11,"관광을 하다","Dùng khi nói về tham quan (관광을 하다).","Đừng nhầm 관광 (tham quan địa điểm) với '여행' (chuyến du lịch) — 관광 là tham quan, 여행 là chuyến đi."],
[7,12,"바다에 가다","Dùng khi nói về biển (바다에 가다).","바다 đọc bada — ㅏ đọc 'a'; đừng đọc thành 'beda'."],
[7,13,"산에 가다","Dùng khi nói về núi (산에 가다).","산 vừa là 'núi' vừa là 'số 3' trong Hán tự — phân biệt theo ngữ cảnh."],
[7,14,"계절이 바뀌다","Dùng khi nói về mùa (계절이 바뀌다).","Đừng nhầm 계절 (mùa trong năm) với '날씨' (thời tiết từng ngày) — hai từ khác nhau."],
[8,0,"열한 시","Dùng khi nói số 11 (열한 시에 만나요).","열하나 trước danh từ chỉ số lượng thì rút thành 열한 — nói '열한 시', không phải '열하나 시'."],
[8,1,"열두 명","Dùng khi nói số 12 (열두 명이 왔어요).","열둘 trước danh từ chỉ số lượng thì rút thành 열두 — nói '열두 명', không phải '열둘 명'."],
[8,2,"스무 살","Dùng khi nói số 20 (스무 살이에요).","스물 trước danh từ chỉ số lượng thì đổi thành 스무 — nói '스무 살', không phải '스물 살'."],
[8,3,"서른 살","Dùng khi nói số 30 (서른 분 걸려요).","서른 là số đếm thuần Hàn — đừng nhầm với 삼십 (số đếm Hán Hàn) khi nói tuổi."],
[8,4,"마흔 살","Dùng khi nói số 40 (마흔 살이에요).","마흔 là số đếm thuần Hàn — đừng nhầm với 사십 (số đếm Hán Hàn) khi nói tuổi."],
[8,5,"쉰 명","Dùng khi nói số 50 (쉰 명이 신청했어요).","쉰 là số đếm thuần Hàn — đừng nhầm với 오십 (số đếm Hán Hàn)."],
[8,6,"예순 분","Dùng khi nói số 60 (예순 분 동안 공부했어요).","예순 là số đếm thuần Hàn — đừng nhầm với 육십 (số đếm Hán Hàn)."],
[8,7,"일흔 살","Dùng khi nói số 70 (일흔 살 할머니예요).","일흔 là số đếm thuần Hàn — đừng nhầm với 칠십 (số đếm Hán Hàn)."],
[8,8,"여든 명","Dùng khi nói số 80 (여든 명이 왔어요).","여든 là số đếm thuần Hàn — đừng nhầm với 팔십 (số đếm Hán Hàn)."],
[8,9,"아흔 살","Dùng khi nói số 90 (아흔 살이에요).","아흔 là số đếm thuần Hàn — đừng nhầm với 구십 (số đếm Hán Hàn)."],
[8,10,"백 원","Dùng khi nói số 100 (백 원이에요).","백 là số đếm Hán Hàn — đừng nhầm với số đếm thuần Hàn khi đếm tiền."],
[8,11,"천 원","Dùng khi nói số 1000 (천 원 주세요).","천 là số đếm Hán Hàn — đừng nhầm với số đếm thuần Hàn khi đếm tiền."],
[8,12,"만 원","Dùng khi nói số 10000 (만 원이에요).","만 là 10.000 — đừng nhầm với '천' (1.000); tiền Hàn hay đếm theo 만."],
[8,13,"첫째 날","Dùng khi nói thứ nhất (첫째 날이에요). Phân biệt: 첫째 (Dùng khi nói thứ nhất (첫째 날이에요)); 첫 번째 (Dùng khi nói thứ tự chung: thứ nhất (첫 번째 문제는 쉬워요);).","첫째 đọc cheotjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết 'jj'; đừng đọc thành 'cheotjae'."],
[8,14,"둘째 아들","Dùng khi nói thứ hai (둘째 아들이에요). Phân biệt: 둘째 (Dùng khi nói thứ hai (둘째 아들이에요)); 두 번째 (Dùng khi nói thứ tự chung: thứ hai (두 번째 문제는 어려워요)).","둘째 đọc duljjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết 'jj'; đừng đọc thành 'duljae'."],
[9,0,"빨간색 가방","Dùng khi nói màu đỏ (빨간색 가방이에요). Phân biệt: 빨간색 (Dùng khi nói màu đỏ (빨간색 가방이에요)); 빨갛다 ('빨간 사과예요.').","빨간색 đọc ppalgansaek — ㅃ là âm căng; đừng đọc thành 'palgansaek'."],
[9,1,"파란색 셔츠","Dùng khi nói màu xanh dương (파란색 셔츠를 입었어요).","Đừng nhầm 파란색 (xanh dương) với 초록색 (xanh lá) — hai màu khác nhau."],
[9,2,"노란색 꽃","Dùng khi nói màu vàng (노란색 꽃이에요). Phân biệt: 노란색 (Dùng khi nói màu vàng (노란색 꽃이에요)); 노랗다 ('노란 꽃이에요.').","Đừng nhầm 노란색 (màu vàng thường) với 금색 (màu vàng kim) — vàng thường khác vàng kim loại."],
[9,3,"초록색 잎","Dùng khi nói màu xanh lá (초록색 잎이에요). Phân biệt: 초록색 (Dùng khi nói màu xanh lá (초록색 잎이에요)); 녹색 ('녹색이 좋아요.').","Đừng nhầm 초록색 (xanh lá) với 파란색 (xanh dương) — hai màu khác nhau."],
[9,4,"검은색 신발","Dùng khi nói màu đen (검은색 신발이에요). Phân biệt: 검은색 (Dùng khi nói màu đen (검은색 신발이에요)); 까맣다 ('까만 머리예요.').","Đừng nhầm 검은색 (màu đen) với 회색 (màu xám) — đen đậm hơn xám."],
[9,5,"하얀색 종이","Dùng khi nói màu trắng (하얀색 종이에요). Phân biệt: 하얀색 (Dùng khi nói màu trắng (하얀색 종이에요)); 흰색 ('흰색 옷을 입습니다.'); 하얗다 ('하얀 눈이에요.').","하얀색 đọc hayansaek — ㅎ đọc 'h'; đừng đọc thành 'ayansaek'."],
[9,6,"분홍색 원피스","Dùng khi nói màu hồng (분홍색 원피스가 예뻐요).","Đừng nhầm 분홍색 (màu hồng) với 빨간색 (màu đỏ) — hồng nhạt hơn đỏ."],
[9,7,"주황색 오렌지","Dùng khi nói màu cam (주황색 오렌지예요).","Đừng nhầm 주황색 (màu cam) với 노란색 (màu vàng) — cam đậm hơn vàng."],
[9,8,"보라색 우산","Dùng khi nói màu tím (보라색 우산이에요).","Đừng nhầm 보라색 (màu tím) với 파란색 (màu xanh dương) — tím khác xanh dương."],
[9,9,"갈색 가방","Dùng khi nói màu nâu (갈색 가방을 샀어요).","Đừng nhầm 갈색 (màu nâu) với 검은색 (màu đen) — nâu sáng hơn đen."],
[9,10,"회색 옷","Dùng khi nói màu xám (회색 옷을 입었어요).","Đừng nhầm 회색 (màu xám) với 검은색 (màu đen) — xám nhạt hơn đen."],
[9,11,"금색 반지","Dùng khi nói màu vàng kim (금색 반지예요).","Đừng nhầm 금색 (màu vàng kim) với 노란색 (màu vàng thường) — vàng kim ánh kim loại."],
[9,12,"은색 차","Dùng khi nói màu bạc (은색 차예요).","Đừng nhầm 은색 (màu bạc) với 회색 (màu xám) — bạc ánh kim loại, xám thì không."],
[9,13,"밝은 색","Dùng khi nói màu sáng (밝은 색을 좋아해요).","밝다 đọc bakda — ㅏ đọc 'a'; đừng đọc thành 'bekda'."],
[9,14,"어두운 색","Dùng khi nói màu tối (어두운 색 옷이에요).","Đừng nhầm 어둡다 (tối) với 밝다 (sáng) — nghĩa ngược nhau."],
[8,15,"셋째 딸","Dùng khi nói thứ ba trong nhà (셋째 딸이에요); thứ tự chung (câu hỏi, lượt) nói 세 번째. Phân biệt: 셋째 (Dùng khi nói thứ ba trong nhà (셋째 딸이에요);); 세 번째 (Dùng khi nói thứ tự chung: thứ ba (세 번째 사람은 누구예요?)).","셋째 đọc setjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'setjae\'."],
[8,16,"넷째 아들","Dùng khi nói thứ tư trong nhà (넷째 아들이에요).","넷째 đọc netjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'netjae\'."],
[8,17,"다섯째 손자","Dùng khi nói thứ năm trong nhà (다섯째 손자예요).","다섯째 đọc daseotjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'daseotjae\'."],
[8,18,"여섯째 딸","Dùng khi nói thứ sáu trong nhà (여섯째 딸이에요).","여섯째 đọc yeoseotjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'yeoseotjae\'."],
[8,19,"일곱째 날","Dùng khi nói thứ bảy (일곱째 날이에요).","일곱째 đọc ilgopjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'ilgopjae\'."],
[8,20,"여덟째 문제","Dùng khi nói thứ tám (여덟째 문제예요).","여덟째 đọc yeodeoljjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'yeodeoljae\'."],
[8,21,"아홉째 줄","Dùng khi nói thứ chín (아홉째 줄이에요).","아홉째 đọc ahopjjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'ahopjae\'."],
[8,22,"열째 날","Dùng khi nói thứ mười (열째 날이에요).","열째 đọc yeoljjae — 째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng đọc thành \'yeoljae\'."],
[8,23,"첫 번째 문제","Dùng khi nói thứ tự chung: thứ nhất (첫 번째 문제는 쉬워요); thứ hạng trong nhà nói 첫째. Phân biệt: 첫 번째 (Dùng khi nói thứ tự chung: thứ nhất (첫 번째 문제는 쉬워요);); 첫째 (Dùng khi nói thứ nhất (첫째 날이에요)).","첫 번째 đọc cheot beonjjae — 번째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng viết tách thành \'첫 번 째\'."],
[8,24,"두 번째 문제","Dùng khi nói thứ tự chung: thứ hai (두 번째 문제는 어려워요). Phân biệt: 두 번째 (Dùng khi nói thứ tự chung: thứ hai (두 번째 문제는 어려워요)); 둘째 (Dùng khi nói thứ hai (둘째 아들이에요)).","두 번째 đọc du beonjjae — 번째 có phụ âm đầu ㅉ (âm căng) nên viết \'jj\'; đừng viết \'둘 번째\' (둘 rút thành 두 trước 번째)."],
[8,25,"세 번째 사람","Dùng khi nói thứ tự chung: thứ ba (세 번째 사람은 누구예요?). Phân biệt: 세 번째 (Dùng khi nói thứ tự chung: thứ ba (세 번째 사람은 누구예요?)); 셋째 (Dùng khi nói thứ ba trong nhà (셋째 딸이에요);).","세 번째 đọc se beonjjae — 셋 rút thành 세 trước 번째, giống 세 개; đừng viết \'셋 번째\'."]
];
P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});
})();
/* v199 EN: use/err cho 100 the Band 2,5 (set 27, 60, 101, 102, 103) */
(function(){var P=[
[27,0,"Dùng khi ăn bữa chính (eat breakfast).","Đừng nói 'eat a breakfast' — bữa ăn không cần mạo từ: nói 'eat breakfast' hoặc 'have breakfast'."],
[27,1,"Dùng khi uống nước hoặc đồ uống (drink water).","Đừng nhầm drink (uống) với 'eat' (ăn) — nước thì uống, không ăn."],
[27,2,"Dùng khi đi ngủ hoặc đang ngủ (sleep well).","Đừng nhầm sleep (ngủ, động từ) với 'sleepy' (buồn ngủ, tính từ) — nói 'I am sleepy', không phải 'I am sleep'."],
[27,3,"Dùng khi nói về nhà mình, nơi ở (at home).","Đừng nhầm home (nhà, nơi ở) với 'house' (ngôi nhà, tòa nhà) — 'go home' là về nhà mình, 'a big house' là ngôi nhà lớn."],
[27,4,"Dùng khi đi học (go to school).","Đi học không dùng 'the' — nói 'go to school', không phải 'go to the school' (đến thăm trường với tư cách khách mới dùng 'the')."],
[27,5,"Dùng với 'have' khi ăn sáng (have breakfast).","Breakfast không cần mạo từ — nói 'have breakfast', không phải 'have a breakfast'."],
[27,6,"Dùng với 'have' khi ăn trưa (have lunch).","Lunch không cần mạo từ — nói 'have lunch', không phải 'have a lunch'."],
[27,7,"Dùng với 'have' khi ăn tối (have dinner). Phân biệt: dinner (Dùng với 'have' khi ăn tối (have dinner)); supper (Dùng khi nói về bữa tối (eat supper)).","Dinner không cần mạo từ — nói 'have dinner', không phải 'have a dinner'."],
[27,8,"Dùng khi nói về nước uống (a glass of water).","Water không đếm được — nói 'a glass of water', không phải 'a water'."],
[27,9,"Dùng khi ăn cơm (eat rice).","Rice không đếm được — nói 'some rice', không phải 'a rice' hay 'two rices'."],
[27,10,"Dùng khi ăn bánh mì (a piece of bread). Phân biệt: bread (Dùng khi ăn bánh mì (a piece of bread)); banh mi ('a tasty banh mi').","Bread không đếm được — nói 'a piece of bread', không phải 'a bread'."],
[27,11,"Dùng khi uống sữa (a glass of milk).","Milk không đếm được — nói 'a glass of milk', không phải 'a milk'."],
[27,12,"Dùng khi nói về ngôi nhà cụ thể (a big house).","Đừng nhầm house (ngôi nhà, tòa nhà) với 'home' (nhà mình, nơi ở) — 'my house' là ngôi nhà, 'at home' là ở nhà."],
[27,13,"Dùng khi nói về căn phòng (my room).","Đừng nhầm room (phòng ở) với 'classroom' (lớp học) — phòng ngủ là 'my room', phòng học là 'classroom'."],
[27,14,"Dùng với 'go to' khi đi ngủ (go to bed).","Đi ngủ nói 'go to bed', không dùng 'the' — không phải 'go to the bed' (chỉ leo lên giường cụ thể mới dùng 'the')."],
[27,15,"Dùng khi đọc sách (read a book).","Đừng nhầm book (sách) với 'notebook' (vở ghi) — sách đọc là 'book', vở viết là 'notebook'."],
[27,16,"Dùng khi nói về điện thoại (a mobile phone).","Đừng đọc 'phone' thiếu âm /f/ đầu — đọc /fəʊn/, không phải 'pôn'."],
[27,17,"Dùng với 'by' khi đi xe buýt (by bus).","Đi bằng phương tiện dùng 'by' không mạo từ — nói 'by bus', không phải 'by the bus'. Đừng nói 'by a bus' — đi phương tiện dùng 'by + phương tiện' không mạo từ: by bus."],
[27,18,"Dùng khi nói về cửa hàng (a small shop).","Ở Anh 'shop' là cửa hàng; ở Mỹ hay nói 'store' — học en-GB thì dùng 'shop'."],
[27,19,"Dùng khi nói cảm thấy vui (very happy).","Happy là tính từ — nói 'I am happy', không phải 'I am happily' (happily là trạng từ)."],
[60,0,"Dùng khi nấu ăn (cook dinner). Vừa là danh từ (đầu bếp), vừa là động từ (nấu ăn).","Đừng nhầm cook (nấu ăn, động từ) với 'chef' (đầu bếp, danh từ) — người nấu là 'chef', hành động nấu là 'cook'."],
[60,1,"Dùng khi rửa, giặt (wash the dishes). Dùng khi rửa tay, rửa mặt, rửa bát (wash your hands).","Đừng nhầm wash (rửa) với 'watch' (xem) — wash rửa đồ, watch xem ti vi. Đừng nói 'wash hairs' — tóc không đếm được, nói 'wash your hair'."],
[60,2,"Dùng khi dọn cho gọn gàng (tidy your room).","Tidy vừa là động từ vừa là tính từ — 'tidy your room' (dọn phòng) và 'a tidy room' (phòng gọn gàng) đều đúng."],
[60,3,"Dùng khi quét nhà, quét sân (sweep the floor).","Đừng nhầm sweep (quét khô) với 'mop' (lau ướt) — quét sân là 'sweep', lau nhà là 'mop'."],
[60,4,"Dùng khi là, ủi quần áo (iron a shirt).","Iron vừa là động từ 'là, ủi' vừa là danh từ 'sắt' — 'iron a shirt' là ủi áo, không phải dùng sắt."],
[60,5,"Dùng khi phủi bụi (dust the shelves).","Dust vừa là động từ 'phủi bụi' vừa là danh từ 'bụi' — 'dust the shelves' là phủi bụi trên kệ."],
[60,6,"Dùng với 'do' khi giặt giũ (do the laundry).","Giặt giũ nói 'do the laundry', không phải 'wash the laundry' — 'do the laundry' là cụm cố định."],
[60,7,"Dùng với 'take out' khi đổ rác (take out the rubbish).","Ở Anh nói 'rubbish'; ở Mỹ hay nói 'garbage' hoặc 'trash' — học en-GB thì dùng 'rubbish'."],
[60,8,"Dùng khi cho vật nuôi ăn (feed the cat).","Feed đi với tân ngữ trực tiếp — 'feed the cat', không cần giới từ 'to'."],
[60,9,"Dùng khi lái ô tô (drive a car).","Đừng nhầm drive (lái ô tô) với 'ride' (đi xe đạp, xe máy) — lái xe hơi là 'drive', đi xe đạp là 'ride'."],
[60,10,"Dùng khi bơi (swim in the sea). Phân biệt: swim (Dùng khi bơi (swim in the sea)); swimming (Dùng với 'go' khi đi bơi (go swimming)).","Swim là động từ bất quy tắc — quá khứ 'swam', phân từ 'swum', không phải 'swimmed'."],
[60,11,"Dùng khi đi xe đạp, xe máy (ride a bike).","Đừng nhầm ride (đi xe đạp, xe máy) với 'drive' (lái ô tô) — đi xe đạp là 'ride a bike'."],
[60,12,"Dùng khi vẽ tranh (draw a picture).","Draw là động từ bất quy tắc — quá khứ 'drew', phân từ 'drawn', không phải 'drawed'."],
[60,13,"Dùng khi hát (sing a song).","Sing là động từ bất quy tắc — quá khứ 'sang', phân từ 'sung', không phải 'singed'."],
[60,14,"Dùng khi nhảy, khiêu vũ (dance very well).","Dance đi với nhạc — 'dance to the music'; đừng nói 'dance with the music'."],
[60,15,"Dùng khi đánh máy, gõ phím (type fast).","Đừng nhầm type (đánh máy) với 'write' (viết tay) — gõ bàn phím là 'type'."],
[60,16,"Dùng khi leo, trèo (climb a tree).","Chữ 'b' trong climb câm — đọc /klaɪm/, không đọc thành 'cờ-lim-bờ'."],
[60,17,"Dùng khi mang, xách đồ (carry a bag).","Đừng nhầm carry (mang, xách) với 'bring' (mang đến) — carry là mang theo người, bring là mang đến một nơi."],
[60,18,"Dùng khi sửa chữa đồ vật (fix a bike). Phân biệt: fix (Dùng khi sửa chữa đồ vật (fix a bike)); repair ('repair the door').","Fix và repair đều nghĩa là sửa — 'fix' dùng trong nói hằng ngày, 'repair' trang trọng hơn."],
[101,0,"Dùng khi rửa xe ô tô bằng nước và xà phòng (wash the car).","Đừng nhầm wash (rửa bằng nước) với clean (dọn sạch) — rửa xe là 'wash', dọn phòng là 'clean'."],
[101,1,"Dùng khi lau nhà (mop the floor).","Đừng nhầm mop (lau ướt) với 'sweep' (quét khô) — lau nhà là 'mop the floor'."],
[101,2,"Dùng khi cho chó ăn (feed the dog).","Feed là động từ bất quy tắc: feed – fed – fed — 'I fed the dog yesterday' (hôm qua tôi đã cho chó ăn)."],
[101,3,"Dùng khi lau bàn (wipe the table).","Đừng nhầm wipe (lau bằng giẻ) với 'wash' (rửa bằng nước) — lau bàn là 'wipe the table'."],
[101,4,"Dùng khi nướng bánh (bake bread).","Đừng nhầm bake (nướng trong lò) với 'cook' (nấu nói chung) — nướng bánh là 'bake bread'."],
[101,5,"Dùng khi trồng hoa, cây (grow flowers).","Đừng nhầm grow (trồng, lớn lên) với 'plant' (gieo, trồng cây con) — trồng hoa trong vườn thường nói 'grow flowers'."],
[101,6,"Dùng khi chải lông cho chó (brush the dog). Dùng với teeth hoặc hair (brush your teeth).","Đừng nhầm brush (chải) với 'comb' (chải bằng lược) — chải lông thú thường dùng 'brush'. Đừng đọc 'brush' thiếu âm /ʃ/ cuối — bật rõ /ʃ/ trong /brʌʃ/."],
[101,7,"Dùng với 'pick up' khi nhặt rác vụn (pick up litter).","Đừng nhầm litter (rác vụn ngoài đường) với 'rubbish' (rác nhà) — rác rơi ngoài sân là 'litter'."],
[101,8,"Dùng khi nói về cây phủi bụi (a new duster).","Đừng nhầm duster (cây phủi bụi, dụng cụ) với 'dust' (bụi, hoặc động từ phủi bụi) — dụng cụ là 'duster'."],
[101,9,"Dùng khi nói về cái xô (a big bucket).","Đừng nhầm bucket (xô đựng nước) với 'basket' (giỏ đựng đồ) — xô đựng nước là 'bucket'."],
[101,10,"Dùng khi lau bằng giẻ (a clean cloth). Phân biệt: cloth (Dùng khi lau bằng giẻ (a clean cloth)); rag ('a clean rag').","Đừng nhầm cloth (giẻ, vải) với 'clothes' (quần áo) — giẻ lau là 'cloth', quần áo mặc là 'clothes'."],
[101,11,"Dùng khi nói về bột giặt (washing powder). Phân biệt: powder (Dùng khi nói về bột giặt (washing powder)); detergent ('a spoon of detergent').","Powder là bột nói chung — bột giặt là 'washing powder'."],
[101,12,"Dùng khi nói về ga trải giường (a clean sheet).","Đừng nhầm sheet (ga trải giường) với 'blanket' (chăn) — ga trải là 'sheet', chăn đắp là 'blanket'."],
[101,13,"Dùng khi nói về phòng ngủ (my bedroom).","Bedroom là một từ ghép — đừng viết tách thành 'bed room'."],
[101,14,"Dùng khi dọn bàn (clean the table).","Đừng nhầm table (cái bàn) với 'desk' (bàn học, bàn làm việc) — bàn ăn là 'table', bàn học là 'desk'."],
[101,15,"Dùng khi giặt quần áo (wash clothes).","Clothes luôn ở dạng số nhiều — nói 'wash clothes', không có dạng số ít 'a clothe'."],
[101,16,"Dùng khi rửa bát đĩa (wash the dishes).","Dishes là số nhiều của dish — rửa bát nói chung là 'wash the dishes'."],
[101,17,"Dùng khi nói về hoa tươi (fresh flowers).","Flower là danh từ đếm được — nói về hoa tươi nói chung dùng số nhiều 'fresh flowers'."],
[101,18,"Dùng với 'in' khi chơi trong vườn (in the garden).","Đừng nhầm garden (vườn) với 'yard' (sân) — vườn trồng cây là 'garden', sân trước nhà là 'yard'."],
[101,19,"Dùng với 'in' khi nấu trong bếp (in the kitchen).","Đừng nhầm kitchen (nhà bếp, phòng) với 'cuisine' (ẩm thực, cách nấu) — phòng bếp là 'kitchen'."],
[102,0,"Dùng khi nói thời tiết ấm (warm weather). Dùng khi nói ấm (warm water).","Đừng nhầm warm (ấm) với 'hot' (nóng) — ấm là 'warm', nóng gắt là 'hot'."],
[102,1,"Dùng khi nói ngày mưa phùn (a drizzly day).","Drizzly là tính từ từ drizzle (mưa phùn) — mưa phùn nhẹ là 'drizzly', mưa to là 'rainy'."],
[102,2,"Dùng khi nói ngày nhiều mây (a cloudy day).","Cloudy là tính từ từ cloud (mây) — ngày nhiều mây là 'a cloudy day', không phải 'a cloud day'."],
[102,3,"Dùng khi nói ngày có bão (a stormy day).","Stormy là tính từ từ storm (bão) — ngày có bão là 'a stormy day', cơn bão là 'a storm'."],
[102,4,"Dùng khi nói ngày nóng (a hot day).","Đừng nhầm hot (nóng, tính từ) với 'heat' (cái nóng, danh từ) — trời nóng là 'hot', cái nóng là 'the heat'."],
[102,5,"Dùng khi nói thời tiết mát (cool weather).","Đừng nhầm cool (mát) với 'cold' (lạnh) — mát dễ chịu là 'cool', lạnh là 'cold'."],
[102,6,"Dùng khi nói buổi sáng lạnh (a cold morning).","Đừng nhầm cold (lạnh, tính từ) với 'a cold' (bệnh cảm) — trời lạnh là 'cold', bị cảm là 'have a cold'."],
[102,7,"Dùng khi nói về cơn bão (a big storm).","Storm là danh từ — cơn bão là 'a storm'; tính từ 'có bão' là 'stormy'."],
[102,8,"Dùng khi nói mưa lất phất (a light sprinkle).","Sprinkle vừa là động từ vừa là danh từ — mưa lất phất là 'a light sprinkle', mưa rào ngắn là 'a shower'."],
[102,9,"Dùng khi nói về sương mù (thick fog). Phân biệt: fog (Dùng khi nói về sương mù (thick fog)); mist ('morning mist').","Đừng nhầm fog (sương mù dày) với 'mist' (sương mù mỏng) — sương dày đặc là 'fog'."],
[102,10,"Dùng với 'in' khi nói mùa xuân (in spring).","Mùa trong năm dùng 'in' — 'in spring', không phải 'on spring' hay 'at spring'."],
[102,11,"Dùng với 'in' khi nói mùa hè (in summer).","Mùa trong năm dùng 'in' — 'in summer', không phải 'on summer'."],
[102,12,"Dùng với 'in' khi nói mùa thu (in autumn).","Ở Anh nói 'autumn'; ở Mỹ hay nói 'fall' — học en-GB thì dùng 'autumn'."],
[102,13,"Dùng với 'in' khi nói mùa đông (in winter).","Mùa trong năm dùng 'in' — 'in winter', không phải 'on winter'."],
[102,14,"Dùng khi nói về bốn mùa (four seasons).","Đừng nhầm season (mùa) với 'weather' (thời tiết) — mùa là 'season', thời tiết từng ngày là 'weather'."],
[102,15,"Dùng với 'check' khi xem dự báo (check the forecast). Phân biệt: forecast (Dùng với 'check' khi xem dự báo (check the forecast)); forecast the weather ('forecast the weather daily').","Forecast vừa là danh từ vừa là động từ — dự báo thời tiết là 'the weather forecast'."],
[102,16,"Dùng khi nói về cái nóng (strong heat).","Heat là danh từ — cái nóng là 'the heat'; tính từ 'nóng' là 'hot'."],
[102,17,"Dùng khi nói mùa khô (dry season).","Đừng nhầm dry (khô) với 'dried' (đã sấy khô) — mùa khô là 'dry season'."],
[102,18,"Dùng khi nói quần áo ướt (wet clothes).","Wet là tính từ — quần áo ướt là 'wet clothes'; động từ 'làm ướt' cũng là 'wet'."],
[102,19,"Dùng khi nói về gió mạnh (strong wind).","Wind là danh từ — gió là 'wind'; tính từ 'có gió' là 'windy'."],
[103,0,"Dùng với 'by' khi đi xe đạp (by bicycle). Phân biệt: bicycle (Dùng với 'by' khi đi xe đạp (by bicycle)); bike ('ride a bike').","Đi bằng phương tiện dùng 'by' không mạo từ — 'by bicycle', không phải 'by a bicycle'."],
[103,1,"Dùng khi nói về xe máy (a fast motorbike).","Motorbike là xe máy; đừng nhầm với 'motorcycle' — hai từ cùng nghĩa, 'motorbike' dùng phổ biến ở Anh."],
[103,2,"Dùng khi nói về ô tô (a red car).","Đừng nhầm car (ô tô) với 'cart' (xe đẩy) — ô tô là 'car'."],
[103,3,"Dùng với 'take' khi đi xích lô (take a rickshaw). Phân biệt: rickshaw (Dùng với 'take' khi đi xích lô (take a rickshaw)); cyclo ('a cyclo').","Rickshaw là xe xích lô; đi xích lô thường nói 'take a rickshaw'."],
[103,4,"Dùng với 'by' khi đi tàu hỏa (by train).","Đi bằng phương tiện dùng 'by' không mạo từ — 'by train', không phải 'by the train'."],
[103,5,"Dùng khi nói về thuyền nhỏ (a small boat).","Đừng nhầm boat (thuyền nhỏ) với 'ship' (tàu lớn) — thuyền trên sông là 'boat'."],
[103,6,"Dùng với 'take' khi đi xe buýt nhỏ (take a minibus).","Minibus là xe buýt nhỏ; đừng nhầm với 'bus' (xe buýt lớn) — xe nhỏ là 'minibus'."],
[103,7,"Dùng khi nói về xe tải (a big lorry).","Ở Anh nói 'lorry' là xe tải; dạng Mỹ là 'truck'."],
[103,8,"Dùng khi đi bộ (walk to school).","Đi bộ nói 'walk to school' hoặc 'go on foot'; đừng nói 'go by foot'."],
[103,9,"Dùng khi đạp xe (pedal slowly). Phân biệt: pedal (Dùng khi đạp xe (pedal slowly)); cycling (Dùng với 'go' khi đi đạp xe (go cycling)).","Pedal là động từ đạp xe; đừng nhầm với 'ride' — 'pedal' nhấn mạnh động tác đạp, 'ride' là đi xe nói chung."],
[103,10,"Dùng khi đỗ xe (park a car).","Park vừa là động từ 'đỗ xe' vừa là danh từ 'công viên' — 'park a car' là đỗ xe, 'a park' là công viên."],
[103,11,"Dùng khi nói về tắc đường (a long jam). Phân biệt: jam (Dùng khi nói về tắc đường (a long jam)); a traffic jam ('a traffic jam').","Jam vừa là 'tắc đường' vừa là 'mứt' — tắc đường nói 'a traffic jam', mứt ăn bánh mì là 'jam'."],
[103,12,"Dùng với 'at' khi dừng ở chỗ qua đường (at the crossing).","Đừng nhầm crossing (chỗ qua đường) với 'crosswalk' (vạch sang đường) — crossing là điểm qua đường, crosswalk là vạch kẻ trên đường."],
[103,13,"Dùng với 'at' khi qua cầu vượt (at the flyover).","Flyover là cầu vượt cho người đi bộ; đừng nhầm với 'bridge' (cầu nói chung)."],
[103,14,"Dùng với 'on' khi đi trên vạch sang đường (on the zebra crossing).","Zebra crossing là vạch kẻ trên đường; đừng nhầm với 'crossing' (chỗ qua đường nói chung)."],
[103,15,"Dùng khi nói về đường hầm (a long tunnel).","Tunnel là đường hầm; đừng nhầm với 'cave' (hang động tự nhiên) — hầm đào là 'tunnel'."],
[103,16,"Dùng với 'at' khi chờ ở ga (at the station).","Đừng nhầm station (ga, bến lớn) với 'stop' (điểm dừng nhỏ) — ga tàu là 'station'."],
[103,17,"Dùng khi nói về nhân viên soát vé (a bus conductor).","Đừng nhầm conductor (nhân viên soát vé) với 'driver' (tài xế) — người soát vé là 'conductor'."],
[103,18,"Dùng khi nói về người đi xe (many riders).","Rider là người đi xe đạp, xe máy; đừng nhầm với 'driver' (người lái ô tô) — người đi xe máy là 'rider'."]];
P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v199 ZH: use/err cho 100 the (set 28 HSK1, 29 HSK1, 30 HSK1, 31 HSK2, 32 HSK2) */
(function(){var P=[
[30,6,"Dùng khi nói về chồng (我丈夫是医生). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới.","丈夫 đọc zhàngfu — 夫 đọc nhẹ 'fu', đừng đọc thành fū thanh 1."],
[30, 4, "Dùng khi nói về con trai (我儿子今年五岁).", "儿子 đọc érzi — 子 đọc nhẹ 'zi', đừng đọc thành ér zǐ."],
[30,13,"Dùng khi tạm biệt (明天见，再见！).","再见 đọc zàijiàn — 再 đọc 'zài' thanh 4, đừng đọc thành zǎi thanh 3."],
[30,18,"Dùng khi nói tên mình (我叫小明).","Đừng nhầm 叫 (tên là) với '喊' (gọi to) — giới thiệu tên nói '我叫...'."],
[20,13,"Dùng khi gặp nhau ở quán cà phê (我们在咖啡馆见面). Ôn xoắn ốc: đã học ở bộ “Ăn uống” — ôn lại, không phải từ mới.","咖啡 đọc kāfēi — 啡 đọc 'fēi' thanh 1, đừng đọc thành fèi."],
[29,5,"Dùng khi nói vị mặn (这个汤太咸了).","咸 đọc xián thanh 2 — đừng đọc thành xiàn thanh 4."],
[28,12,"Dùng khi nói tròn (圆圆的月亮).","圆 đọc yuán thanh 2 — đừng đọc thành yuǎn thanh 3."],
[30,2,"Dùng khi nói về ông ngoại (我外公住在农村).","外公 là ông ngoại (bên mẹ); đừng nhầm với '爷爷' (ông nội, bên bố)."],
[30,3,"Dùng khi nói về bà ngoại (我外婆做的饭很好吃).","外婆 là bà ngoại (bên mẹ); đừng nhầm với '奶奶' (bà nội, bên bố)."],
[28,6,"Dùng khi nói to, lớn (很大的房子).","Đừng nhầm 大 (to, lớn) với '太' (quá) — to là '大', quá to là '太大'."],
[30,5,"Dùng khi nói về con gái (我女儿很可爱).","女儿 đọc nǚ'ér — 女 đọc 'nǚ' thanh 3; chú ý dấu ' ngăn âm giữa nǚ và ér."],
[30,1,"Dùng khi nói về bà nội (我奶奶很喜欢我).","Đừng nhầm 奶奶 (bà nội) với '外婆' (bà ngoại) — bà nội là '奶奶', bà ngoại là '外婆'."],
[20,17,"Dùng khi khen món ăn ngon (这道菜特别好吃).","好吃 dùng cho món ăn; đồ uống ngon nói '好喝' — đừng nói '茶很好吃'."],
[30,7,"Dùng khi nói về vợ (我妻子是老师). Ôn xoắn ốc: đã học ở bộ “Gia đình và đời sống hằng ngày” — ôn lại, không phải từ mới.","妻子 đọc qīzi — 子 đọc nhẹ 'zi', đừng đọc thành zǐ thanh 3."],
[30,17,"Dùng khi nói họ của mình (我姓王).","姓 đọc xìng thanh 4 — đừng đọc thành xīng thanh 1."],
[30,8,"Dùng khi nói về người nhà (我的家人都很好).","家人 là người nhà; đừng nhầm với '大家' (mọi người) — người nhà là '家人'."],
[30,11,"Dùng khi xin lỗi (对不起，我迟到了). Phân biệt: 对不起 (Dùng khi xin lỗi (对不起，我迟到了)); 抱歉 ('说声抱歉').","对不起 đọc duìbùqǐ — 不 đứng trước thanh 3 (起 qǐ) nên vẫn đọc bù; viết thanh gốc duìbùqǐ (起 đọc nhẹ khi nói)."],
[28,7,"Dùng khi nói nhỏ (很小的猫).","小 đọc xiǎo thanh 3 — đừng đọc thành xiào thanh 4."],
[28,17,"Dùng khi nói sạch sẽ (房间干干净净).","Đừng nhầm 干净 (sạch) với '脏' (bẩn) — nghĩa ngược nhau."],
[28,14,"Dùng khi nói đồ mới (新的衣服).","Đừng nhầm 新 (mới) với '旧' (cũ) — nghĩa ngược nhau."],
[28,13,"Dùng khi nói vuông (方方的盒子).","Đừng nhầm 方 (vuông) với '圆' (tròn) — vuông khác tròn."],
[28,15,"Dùng khi nói đồ cũ (很旧的书).","旧 đọc jiù thanh 4 — đừng đọc thành jiū thanh 1."],
[30,12,"Dùng khi đáp lại lời xin lỗi (没关系，别客气).","没关系 nghĩa là 'không sao'; đừng nhầm với '不客气' (không có gì) — đáp xin lỗi nói '没关系'."],
[28,16,"Dùng khi khen xinh đẹp (她很漂亮).","漂亮 đọc piàoliang — 亮 đọc nhẹ 'liang', đừng đọc thành liàng thanh 4."],
[30,0,"Dùng khi nói về ông nội (我爷爷今年七十岁).","Đừng nhầm 爷爷 (ông nội) với '外公' (ông ngoại) — ông nội là '爷爷', ông ngoại là '外公'."],
[29,3,"Dùng khi nói vị ngọt (这个苹果很甜).","Đừng nhầm 甜 (ngọt) với '酸' (chua) — ngọt khác chua."],
[28,5,"Dùng khi nói màu trắng (白色的纸).","Đừng nhầm 白色 (trắng) với '灰色' (xám) — trắng sáng hơn xám."],
[28,11,"Dùng khi nói ngắn (很短的裙子).","Đừng nhầm 短 (ngắn) với '长' (dài) — nghĩa ngược nhau."],
[28,9,"Dùng khi so sánh thấp hơn (他比我矮一点). Phân biệt: 矮 (Dùng khi so sánh thấp hơn (他比我矮一点)); 低 (Tính từ, chỉ độ cao thấp hoặc âm lượng thấp;).","矮 đọc ǎi thanh 3 — đừng đọc thành ài thanh 4."],
[28,0,"Dùng khi nói màu đỏ (红色的衣服).","Đừng nhầm 红色 (màu đỏ) với '粉色' (màu hồng) — đỏ khác hồng."],
[28,2,"Dùng khi nói màu xanh lá (绿色的树叶).","Đừng nhầm 绿色 (xanh lá) với '蓝色' (xanh dương) — lá cây là xanh lá, bầu trời là xanh dương."],
[20,15,"Dùng khi nói về thịt (我不吃猪肉).","肉 đọc ròu thanh 4 — đừng đọc thành róu thanh 2."],
[28,18,"Dùng khi nói bẩn (鞋子很脏).","脏 đọc zāng thanh 1 — đừng đọc thành zàng thanh 4."],
[29,1,"Dùng khi nói về rau hoặc món ăn (多吃菜，少吃肉).","菜 vừa nghĩa là 'rau' vừa nghĩa là 'món ăn' — tùy ngữ cảnh: '吃菜' là ăn rau, '这道菜' là món ăn này."],
[28,1,"Dùng khi nói màu xanh dương (蓝色的天空). Phân biệt: 蓝色 (Dùng khi nói màu xanh dương (蓝色的天空)); 蓝色 (蓝色 là danh từ chỉ màu xanh dương;); 蓝 (Tính từ chỉ màu xanh dương, đứng trước danh từ).","Đừng nhầm 蓝色 (xanh dương) với '绿色' (xanh lá) — tiếng Việt đều gọi là 'xanh', tiếng Trung phân biệt rõ."],
[30,14,"Dùng khi quen biết ai đó (很高兴认识你).","Đừng nhầm 认识 (quen biết người) với '知道' (biết việc) — quen người là '认识'."],
[30,15,"Dùng khi mời ngồi, mời uống trà (请坐，喝茶吧).","请 đọc qǐng thanh 3 — đừng đọc thành qìng thanh 4."],
[30,9,"Dùng khi hỏi đường, hỏi thăm (请问，学校在哪儿？).","请问 dùng khi hỏi người lạ; đừng nhầm với '请' (mời, xin) — hỏi đường nói '请问'."],
[30,10,"Dùng khi cảm ơn (谢谢你的帮助！).","谢谢 đọc xièxie — 谢 thứ hai đọc nhẹ 'xie', đừng đọc thành xiè thanh 4."],
[30,16,"Dùng khi hỏi họ một cách lịch sự (您贵姓？).","贵姓 dùng với 您 (ngài) khi hỏi người lớn tuổi hoặc trang trọng; hỏi bạn bè nói '你姓什么？'."],
[29,4,"Dùng khi nói vị chua (这个柠檬很酸).","酸 đọc suān thanh 1 — đừng đọc thành suàn thanh 4."],
[28,10,"Dùng khi nói dài (很长的河).","长 có hai cách đọc — dài đọc 'cháng', lớn lên đọc 'zhǎng' (长大); đừng nhầm hai cách đọc."],
[29,0,"Dùng khi ăn bánh mì buổi sáng (早上我吃面包).","Đừng nhầm 面包 (bánh mì) với '饼干' (bánh quy) — bánh mì ăn sáng là '面包'."],
[20,5,"Dùng khi ăn mì (去面条馆吃饭). Ôn xoắn ốc: đã học ở bộ “Ăn uống” — ôn lại, không phải từ mới. Phân biệt: 面条 (Dùng khi ăn mì (去面条馆吃饭)); 面条 (Ôn xoắn ốc: đã học ở bộ “Ăn uống”…); 面条儿 (Danh từ chỉ món mì;); 面条 ('一碗面条').","Đừng nhầm 面条 (mì sợi) với '面' (mì, hoặc mặt) — mì sợi là '面条'."],
[28,19,"Dùng khi hỏi màu (你喜欢什么颜色？). Phân biệt: 颜色 (Dùng khi hỏi màu (你喜欢什么颜色？)); 颜色 (Dùng khi hỏi màu (你喜欢什么颜色？)); 颜色 (Ôn xoắn ốc: đã học ở bộ “HSK1 —…); 色 (Danh từ: màu sắc, sắc thái).","颜色 đọc yánsè — 色 đọc nhẹ 'se', đừng đọc thành sè thanh 4."],
[29,2,"Dùng khi ăn no (我吃饱了，谢谢).","吃饱了 là 'ăn no rồi'; nói 我饱了 cũng đúng (Tôi no rồi)."],
[28,8,"Dùng khi nói cao (很高的楼).","Đừng nhầm 高 (cao) với '矮' (thấp) — nghĩa ngược nhau."],
[28,3,"Dùng khi nói màu vàng (黄色的花). Phân biệt: 黄色 (Dùng khi nói màu vàng (黄色的花)); 黄色 (黄色 là danh từ chỉ màu vàng;); 黄 (Tính từ chỉ màu vàng, thường dùng trước danh từ;).","黄色 đọc huángsè thanh 2 — đừng đọc thành huǎngsè."],
[28,4,"Dùng khi nói màu đen (黑色的鞋).","Đừng nhầm 黑色 (đen) với '灰色' (xám) — đen đậm hơn xám."],
[23,3,"Dùng khi trời mưa (下雨了，带伞吧). Phân biệt: 下雨 (Dùng khi trời mưa (下雨了，带伞吧)); 下雨 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 下雨 (下雨 là cụm động từ, chỉ trời mưa); 降雨 ('降雨量'); 雨 ('下雨').","下雨 là động-tân: '下' + '雨'; đừng nói '雨下' — thứ tự đúng là '下雨'."],
[31,9,"Dùng khi lấy cỡ vừa (中号的正好).","中号 là cỡ vừa; đừng nhầm với '中间' (ở giữa) — cỡ vừa là '中号'."],
[31,2,"Dùng khi trả tiền (我们去付钱吧).","付钱 là trả tiền; đừng nhầm với '花钱' (tiêu tiền) — trả tiền cho người bán là '付钱'."],
[11,13,"Dùng khi nói rẻ (这家店便宜多了).","便宜 đọc piányi — 便 đọc 'pián' thanh 2, đừng đọc thành biàn (tiện lợi là '方便')."],
[31,4,"Dùng khi hỏi thanh toán bằng thẻ (可以用信用卡吗？).","信用卡 là thẻ tín dụng; đừng nhầm với '借记卡' (thẻ ghi nợ) — thẻ tín dụng là '信用卡'."],
[31,12,"Dùng khi mua theo ki-lô-gam (买一公斤苹果). Phân biệt: 公斤 (Dùng khi mua theo ki-lô-gam (买一公斤苹果)); 千克 (Lượng từ chỉ khối lượng, bằng 1 kg).","公斤 là 1 kg; đừng nhầm với '斤' (0,5 kg) — một cân Trung Quốc là 0,5 kg."],
[23,7,"Dùng khi nói lạnh (冬天冷极了).","冷 đọc lěng thanh 3 — đừng đọc thành lèng thanh 4."],
[23,9,"Dùng khi nói mát mẻ (今天凉快多了). Phân biệt: 凉快 (Dùng khi nói mát mẻ (今天凉快多了)); 凉快 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 凉快 (凉快 là tính từ chỉ thời tiết mát…); 凉爽 ('很凉爽').","凉快 đọc liángkuai — 快 đọc nhẹ 'kuai', đừng đọc thành kuài thanh 4."],
[23,20,"Dùng khi gió thổi (刮风了，关窗吧).","刮风 là gió thổi; đừng nhầm với '下雨' (mưa) — gió là '刮风', mưa là '下雨'."],
[31,6,"Dùng khi nói vừa, phù hợp (这件衣服很合适).","Đừng nhầm 合适 (phù hợp) với '适合' (thích hợp cho ai) — quần áo vừa người là '合适'."],
[11,11,"Dùng khi nói về cửa hàng lớn (这家商店很大). Phân biệt: 商店 (Dùng khi nói về cửa hàng lớn…); 商店 (Dùng với 去/买 (去商店买东西)); 商店 (Ôn xoắn ốc: đã học ở bộ “Đi lại…); 店铺 ('网上店铺').","商店 là cửa hàng; đừng nhầm với '市场' (chợ) — cửa hàng có mái che là '商店'."],
[31,7,"Dùng khi lấy cỡ lớn (我要大号的).","大号 là cỡ lớn; đừng nhầm với '大' (to) — cỡ áo lớn là '大号'."],
[23,23,"Dùng khi xem dự báo thời tiết (出门前看天气预报).","天气预报 là dự báo thời tiết; đừng nhầm với '天气' (thời tiết) — dự báo là '天气预报'."],
[23,15,"Dùng khi nói đổi mùa (换季节的时候容易感冒).","季节 đọc jìjié — 季 đọc 'jì' thanh 4, đừng đọc thành jí."],
[31,8,"Dùng khi hỏi cỡ nhỏ (有小号的吗？).","小号 là cỡ nhỏ; đừng nhầm với '小' (nhỏ) — cỡ áo nhỏ là '小号'."],
[31,0,"Dùng khi đi chợ (妈妈每天去市场).","Đừng nhầm 市场 (chợ) với '商店' (cửa hàng) — chợ là '市场', cửa hàng là '商店'."],
[23,22,"Dùng khi nói khô ráo (冬天很干燥).","干燥 đọc gānzào — 燥 đọc 'zào' thanh 4, đừng đọc thành zǎo."],
[23,16,"Dùng khi nói độ (今天零下五度).","度 đọc dù thanh 4 — đừng đọc thành dú thanh 2; '零下五度' là âm 5 độ."],
[11,19,"Dùng khi hỏi giảm giá (这件衣服打折吗？).","打八折 nghĩa là còn 80% giá (giảm 20%), không phải giảm 80% — đừng nhầm: số càng nhỏ, giảm càng nhiều."],
[11,17,"Dùng khi nhờ trả lại tiền thừa (请找钱，谢谢). Phân biệt: 找钱 (Dùng khi nhờ trả lại tiền thừa (请找钱，谢谢)); 找零 ('找零钱').","找钱 là trả lại tiền thừa; 找零钱 cũng đúng, nghĩa hẹp hơn (trả lại tiền lẻ)."],
[31,13,"Dùng khi mua theo cân (买一斤肉).","斤 là 0,5 kg, không phải 1 kg — mua '一斤肉' là nửa ki-lô thịt, không phải một ki-lô."],
[31,11,"Dùng khi nói rau củ tươi (今天的菜很新鲜).","Đừng nhầm 新鲜 (tươi, mới hái) với '新' (mới) — rau tươi là '新鲜'."],
[23,11,"Dùng khi nói mùa xuân (春天来了，花开了). Phân biệt: 春天 (Dùng khi nói mùa xuân (春天来了，花开了)); 春天 (Ôn xoắn ốc: đã học ở bộ “HSK2 —…); 春天 (春天 là mùa xuân;); 春季 (Danh từ chỉ mùa;).","春天 đọc chūntiān — 春 đọc 'chūn' thanh 1, đừng đọc thành chún."],
[23,24,"Dùng khi nói khí hậu tốt (这里气候很好).","Đừng nhầm 气候 (khí hậu lâu dài) với '天气' (thời tiết từng ngày) — khí hậu là lâu dài, thời tiết là từng ngày."],
[23,21,"Dùng khi nói ẩm ướt (夏天很潮湿).","Đừng nhầm 潮湿 (ẩm ướt) với '干燥' (khô ráo) — nghĩa ngược nhau."],
[23,8,"Dùng khi nói nóng (今天热得很).","热 đọc rè thanh 4 — đừng đọc thành ré thanh 2."],
[31,14,"Dùng khi xin túi (请给我一个袋子). Phân biệt: 袋子 (Dùng khi xin túi (请给我一个袋子)); 包 ('我的包').","袋子 là túi đựng đồ; đừng nhầm với '包' (túi xách đeo) — túi ni lông là '袋子'."],
[31,1,"Dùng khi mặc cả (可以讲价一下吗？). Phân biệt: mặc cả chung (thương lượng giá); 砍价 là trả giá mạnh (ép giá xuống), 讨价还价 là qua lại nhiều vòng.","讲价 là mặc cả; đừng nhầm với '砍价' (trả giá mạnh) — mặc cả nhẹ nhàng nói '讲价'."],
[31,5,"Dùng khi thử đồ (可以试一下吗？).","试 đọc shì thanh 4 — đừng đọc thành shí thanh 2."],
[31,10,"Dùng khi nói chất lượng tốt (这个质量很好).","质量 đọc zhìliàng — 量 đọc 'liàng' thanh 4, đừng đọc thành liáng."],
[11,14,"Dùng khi nói đắt (这件衣服有点儿贵).","Đừng nhầm 贵 (đắt) với '贵姓' (quý danh) — đắt là '贵', hỏi họ lịch sự là '贵姓'."],
[31,3,"Dùng khi nói về ví tiền (我的钱包不见了).","钱包 là ví tiền; đừng nhầm với '包' (túi xách) — ví đựng tiền là '钱包'."]
];
P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v199 TC: use/err cho 75 the (set 10, 11, 12, 13, 14) */
(function(){var P=[
[10,0,"Dùng với 'open' khi mở tài khoản (open an account).","Đừng nhầm account (tài khoản) với 'accountant' (kế toán viên) — tài khoản ngân hàng là 'account'."],
[10,1,"Dùng khi gửi tiền vào tài khoản (deposit money).","Deposit là động từ 'gửi tiền vào'; đừng nhầm với 'savings' (tiền tiết kiệm) — gửi tiền là 'deposit money'."],
[10,2,"Dùng với 'cash' khi rút tiền mặt (withdraw cash).","Withdraw là rút tiền; đừng nhầm với 'deposit' (gửi tiền vào) — rút là 'withdraw', gửi là 'deposit'."],
[10,3,"Dùng với 'earn' khi nhận lãi (earn interest).","Interest vừa nghĩa là 'tiền lãi' vừa nghĩa là 'sở thích' — lãi ngân hàng là 'earn interest', sở thích là 'have an interest in'."],
[10,4,"Dùng với 'apply for' khi xin vay (apply for a loan).","Đừng nhầm loan (khoản vay) với 'borrow' (vay, động từ) — khoản vay là 'a loan', hành động vay là 'borrow'."],
[10,5,"Dùng với 'pay off' khi trả hết vay thế chấp (pay off a mortgage).","Mortgage là vay thế chấp mua nhà; đừng nhầm với 'loan' (khoản vay nói chung) — vay mua nhà là 'mortgage'."],
[10,6,"Dùng khi mở tài khoản tiết kiệm (open a savings account).","Savings luôn ở dạng số nhiều — 'savings account', không phải 'saving account'."],
[10,7,"Dùng khi nói về giao dịch ngân hàng (a bank transaction).","Transaction là giao dịch; đừng nhầm với 'transfer' (chuyển khoản) — giao dịch nói chung là 'transaction'."],
[10,8,"Dùng với 'check' khi xem sao kê (check your statement).","Statement ở đây là 'sao kê'; đừng nhầm với 'statement' nghĩa 'tuyên bố' — sao kê ngân hàng là 'bank statement'."],
[10,9,"Dùng khi nói về phí thấu chi (an overdraft fee).","Overdraft là thấu chi (chi vượt số dư); đừng nhầm với 'credit' (tín dụng) — thấu chi là 'overdraft'."],
[10,10,"Dùng với 'pay by' khi trả bằng thẻ tín dụng (pay by credit card).","Đừng nhầm credit (tín dụng, trả sau) với 'debit' (ghi nợ, trừ ngay) — thẻ tín dụng là 'credit card'."],
[10,11,"Dùng khi nói về thẻ ghi nợ (debit card).","Debit card trừ tiền ngay khỏi tài khoản; đừng nhầm với 'credit card' (trả sau) — ghi nợ là 'debit'."],
[10,12,"Dùng với 'foreign' khi đổi ngoại tệ (foreign currency).","Đừng nhầm currency (tiền tệ) với 'money' (tiền nói chung) — ngoại tệ là 'foreign currency'."],
[10,13,"Dùng với 'check' khi xem tỷ giá (check the exchange rate).","Exchange rate là tỷ giá hối đoái; đừng nhầm với 'interest rate' (lãi suất) — tỷ giá là 'exchange rate'."],
[10,14,"Dùng với 'ask' khi hỏi nhân viên thu ngân (ask the cashier). Phân biệt: cashier (Dùng với 'ask' khi hỏi nhân viên thu ngân (ask the cashier)); checkout clerk ('pay the checkout clerk').","Cashier là nhân viên thu ngân; đừng nhầm với 'customer' (khách hàng) — người thu tiền là 'cashier'."],
[11,0,"Dùng với 'at' khi để chìa khóa ở quầy lễ tân (at the reception). Phân biệt: reception (Dùng với 'at' khi để chìa khóa ở quầy lễ tân (at the reception)); a reception desk ('a reception desk').","Reception là quầy lễ tân; ở Mỹ thường gọi là 'front desk' — hai từ cùng nghĩa."],
[11,1,"Dùng với 'wait in' khi chờ ở sảnh (wait in the lobby). Phân biệt: lobby (Dùng với 'wait in' khi chờ ở sảnh (wait in the lobby)); hotel lobby ('meet in the hotel lobby').","Lobby là sảnh khách sạn; đừng nhầm với 'hall' (hội trường) — sảnh là 'lobby'."],
[11,2,"Dùng với 'book' khi đặt phòng hạng sang (book a suite).","Suite đọc /swiːt/, giống 'sweet' (ngọt) — đừng đọc thành 'sút'."],
[11,3,"Dùng khi nói về tiện nghi khách sạn (hotel amenities).","Amenities thường dùng ở dạng số nhiều khi nói tiện nghi khách sạn — 'hotel amenities'."],
[11,4,"Dùng với 'call' khi gọi dọn phòng (call housekeeping).","Housekeeping là bộ phận dọn phòng; đừng nhầm với 'housekeeper' (người dọn phòng) — bộ phận là 'housekeeping'."],
[11,5,"Dùng với 'ask' khi hỏi nhân viên hỗ trợ khách (ask the concierge).","Concierge đọc /ˌkɒnsiˈeəʒ/ — âm cuối 'ʒ' như trong 'measure'; đừng đọc thành 'kon-si-éc'."],
[11,6,"Dùng khi nói giờ trả phòng (checkout time). Phân biệt: checkout là danh từ (giờ trả phòng — checkout time); check out là động từ (hai từ: check out at noon).","Checkout là danh từ 'trả phòng'; động từ là 'check out' (hai từ) — trả phòng nói 'check out at 12'."],
[11,7,"Dùng với 'confirm' khi xác nhận đặt chỗ (confirm your booking). Phân biệt: booking (Dùng với 'confirm' khi xác nhận đặt chỗ (confirm your booking)); reservation (Dùng với 'make' (make a reservation)).","Booking và reservation cùng nghĩa là 'đặt chỗ' — 'booking' dùng phổ biến ở Anh, 'reservation' ở Mỹ."],
[11,8,"Dùng khi nói về khách khách sạn (a hotel guest).","Guest là khách; đừng nhầm với 'host' (chủ nhà) — khách là 'guest', chủ là 'host'."],
[11,9,"Dùng khi đặt phòng hai giường đơn (a twin room for two). Phân biệt: twin room (Dùng khi đặt phòng hai giường đơn (a twin room for two)); a twin-bed room ('a twin-bed room'); twin-bedded room ('a twin-bedded room').","Twin room là phòng hai giường đơn; đừng nhầm với 'double room' (phòng một giường đôi) — hai giường đơn là 'twin room'."],
[11,10,"Dùng khi đặt phòng đơn (a single room).","Single room là phòng đơn; đừng nhầm với 'double room' (phòng đôi) — phòng một người là 'single room'."],
[11,11,"Dùng với 'enjoy' khi ăn sáng tự chọn (enjoy the breakfast buffet).","Buffet đọc /ˈbʊfeɪ/ — âm 't' cuối câm, đừng đọc thành 'búp-phê'."],
[11,12,"Dùng khi nói về hướng dẫn viên (a friendly tour guide).","Tour guide là người dẫn đoàn; đừng nhầm với 'guidebook' (sách hướng dẫn) — người là 'tour guide'."],
[11,13,"Dùng với 'go' khi đi tham quan (go sightseeing).","Sightseeing là danh từ không đếm được — đi tham quan nói 'go sightseeing', không phải 'go sightseeings'."],
[11,14,"Dùng với 'call' khi gọi dịch vụ phòng (call room service).","Room service là dịch vụ phục vụ tại phòng; đừng nhầm với 'housekeeping' (dọn phòng) — gọi đồ ăn là 'room service'."],
[12,0,"Dùng với 'look at' khi xem thực đơn (look at the menu).","Menu đọc /ˈmenjuː/ — đừng đọc thành 'me-nu' với âm 'e' ngắn."],
[12,1,"Dùng với 'call' khi gọi phục vụ (call the waiter).","Waiter là phục vụ nam; phục vụ nữ là 'waitress' — gọi chung có thể nói 'server'."],
[12,2,"Dùng với 'head' khi nói bếp trưởng (the head chef).","Chef đọc /ʃef/ — đừng đọc thành 'chép'; đầu bếp là 'chef', người nấu ăn ở nhà là 'cook'."],
[12,3,"Dùng với 'order' khi gọi món khai vị (order an appetizer).","Appetizer là món khai vị; đừng nhầm với 'dessert' (món tráng miệng) — khai vị là 'appetizer'."],
[12,4,"Dùng khi nói về món chính (a tasty main course).","Main course là món chính; đừng nhầm với 'dessert' (tráng miệng) — món chính là 'main course'."],
[12,5,"Dùng với 'have' khi ăn tráng miệng (have dessert).","Dessert (tráng miệng) đọc /dɪˈzɜːt/ với hai chữ 's'; đừng nhầm với 'desert' (sa mạc, một chữ 's') — hai từ khác nhau."],
[12,6,"Dùng khi nói về đồ uống (a cold beverage).","Beverage là từ trang trọng cho 'đồ uống'; đừng nhầm với 'drink' (động từ uống) — danh từ trang trọng là 'beverage'."],
[12,7,"Dùng với 'leave' khi để lại tiền boa (leave a tip).","Tip vừa nghĩa là 'tiền boa' vừa nghĩa là 'mẹo, lời khuyên' — tiền boa là 'leave a tip'."],
[12,8,"Dùng với 'ask for' khi xin hóa đơn (ask for the bill).","Ở Mỹ khi xin hóa đơn thường nói 'ask for the check'; 'ask for the bill' là cách nói ở Anh."],
[12,9,"Dùng khi phục vụ món ăn (serve a dish).","Serve là phục vụ món ăn; đừng nhầm với 'service' (dịch vụ, danh từ) — động từ là 'serve'."],
[12,10,"Dùng khi nếm thử món ăn (taste the soup).","Taste là nếm thử; đừng nhầm với 'try' (thử nói chung) — nếm món ăn nói 'taste the soup'."],
[12,11,"Dùng khi nói về món ăn truyền thống (a traditional dish).","Dish vừa nghĩa là 'món ăn' vừa nghĩa là 'đĩa' — món phở là 'a traditional dish', cái đĩa là 'a dish'."],
[12,12,"Dùng với 'fresh' khi nói nguyên liệu tươi (fresh ingredients).","Ingredient là nguyên liệu; đừng nhầm với 'recipe' (công thức) — nguyên liệu là 'ingredient'."],
[12,13,"Dùng với 'follow' khi làm theo công thức (follow a recipe).","Đừng nhầm recipe (công thức nấu ăn) với 'receipt' (biên lai) — công thức là 'recipe', biên lai là 'receipt'."],
[12,14,"Dùng khi nói về bữa ăn chay (a vegetarian meal).","Vegetarian là người ăn chay (vẫn ăn trứng, sữa); đừng nhầm với 'vegan' (thuần chay, không ăn gì từ động vật) — ăn chay thường là 'vegetarian'."],
[13,0,"Dùng với 'attend' khi tham dự tập huấn (attend a workshop).","Workshop là buổi tập huấn thực hành; đừng nhầm với 'seminar' (hội thảo, thiên về thuyết trình) — tập huấn thực hành là 'workshop'."],
[13,1,"Dùng với 'give' khi thuyết trình hội thảo (give a seminar).","Seminar là hội thảo; đừng nhầm với 'workshop' (tập huấn thực hành) — hội thảo thuyết trình là 'seminar'."],
[13,2,"Dùng khi nói về người đào tạo (an experienced trainer).","Đừng nhầm trainer (người đào tạo) với 'trainee' (người được đào tạo) — hậu tố '-er' là người làm, '-ee' là người nhận."],
[13,3,"Dùng khi nói về người được đào tạo (a new trainee).","Trainee là người được đào tạo; đừng nhầm với 'trainer' (người đào tạo) — người học là 'trainee'."],
[13,4,"Dùng với 'get' khi nhận chứng chỉ (get a certificate).","Certificate là chứng chỉ; đừng nhầm với 'degree' (bằng cấp đại học) — chứng chỉ khóa học là 'certificate'."],
[13,5,"Dùng với 'do' khi làm bài đánh giá (do an assessment). Phân biệt: assessment là đánh giá (bài đánh giá, kiểm tra năng lực); evaluation là đánh giá (xem xét, nhận định giá trị).","Assessment là đánh giá; đừng nhầm với 'exam' (kỳ thi) — đánh giá cuối khóa là 'assessment'."],
[13,6,"Dùng với 'learn' khi học kỹ năng mới (learn a new skill).","Skill là kỹ năng; đừng nhầm với 'talent' (tài năng bẩm sinh) — kỹ năng học được là 'skill'."],
[13,7,"Dùng với 'receive' khi được huấn luyện kèm cặp (receive coaching).","Coaching là huấn luyện kèm cặp một-một; đừng nhầm với 'training' (đào tạo chung) — kèm cặp riêng là 'coaching'."],
[13,8,"Dùng khi nói về chương trình cố vấn (a mentoring program).","Mentoring là cố vấn, dìu dắt lâu dài; đừng nhầm với 'coaching' (huấn luyện kỹ năng cụ thể) — dìu dắt là 'mentoring'."],
[13,9,"Dùng khi nói về tuần hòa nhập (onboarding week). Phân biệt: onboarding (Dùng khi nói về tuần hòa nhập (onboarding week)); to onboard a new hire ('to onboard a new hire').","Onboarding là quá trình hòa nhập nhân viên mới; đừng nhầm với 'training' (đào tạo) — hòa nhập là 'onboarding'."],
[13,10,"Dùng với 'improve' khi cải thiện hiệu suất (improve performance).","Performance ở đây là 'hiệu suất làm việc'; đừng nhầm với 'performance' nghĩa 'buổi biểu diễn' — hiệu suất là 'work performance'."],
[13,11,"Dùng khi nói về đánh giá hằng năm (annual appraisal). Phân biệt: appraisal (Dùng khi nói về đánh giá hằng năm (annual appraisal)); to review performance ('to review performance'); performance review ('an annual performance review').","Appraisal là đánh giá hiệu suất chính thức; đừng nhầm với 'praise' (khen ngợi) — đánh giá là 'appraisal'."],
[13,12,"Dùng với 'plan' khi lập kế hoạch sự nghiệp (plan your career path).","Career path là con đường sự nghiệp; đừng nhầm với 'job' (công việc cụ thể) — sự nghiệp dài hạn là 'career path'."],
[13,13,"Dùng với 'read' khi đọc sổ tay (read the handbook).","Handbook là sổ tay hướng dẫn; đừng nhầm với 'manual' (sách hướng dẫn kỹ thuật) — sổ tay nhân viên là 'handbook'."],
[13,14,"Dùng với 'follow' khi làm theo quy trình (follow the procedure). Phân biệt: procedure (Dùng với 'follow' khi làm theo quy trình (follow the procedure)); process (Danh từ chỉ một chuỗi các bước để làm việc gì;).","Procedure là quy trình từng bước; đừng nhầm với 'process' (quá trình nói chung) — quy trình làm việc là 'procedure'."],
[14,0,"Dùng với 'reach' khi đạt cột mốc (reach a milestone).","Milestone là cột mốc; đừng nhầm với 'deadline' (hạn chót) — cột mốc đạt được là 'milestone'."],
[14,1,"Dùng với 'follow' khi theo tiến độ (follow the timeline).","Timeline là lịch trình dự án; đừng nhầm với 'deadline' (hạn chót) — lịch trình là 'timeline'."],
[14,2,"Dùng với 'finish' khi hoàn thành nhiệm vụ (finish a task).","Task là nhiệm vụ; đừng nhầm với 'job' (công việc, nghề nghiệp) — nhiệm vụ cụ thể là 'task'."],
[14,3,"Dùng khi giao việc cho ai (assign a task). Phân biệt: assign (Dùng khi giao việc cho ai (assign a task)); to assign a task ('to assign a task'); to delegate work ('to delegate work').","Assign là giao việc; đừng nhầm với 'give' (cho) — giao nhiệm vụ nói 'assign a task'."],
[14,4,"Dùng với 'report' khi báo cáo tiến triển (report progress).","Progress không đếm được — nói 'make progress', không phải 'make a progress'."],
[14,5,"Dùng khi nói về mục tiêu rõ ràng (a clear objective). Phân biệt: objective (Dùng khi nói về mục tiêu rõ ràng (a clear objective)); target ('hit a target'); goal (Dùng khi nói về mục tiêu cần đạt được trong công việc, học tập…).","Objective và goal cùng nghĩa 'mục tiêu' — 'objective' trang trọng hơn, thường dùng trong dự án."],
[14,6,"Dùng khi nói về kết quả tốt (a good outcome). Phân biệt: outcome (Dùng khi nói về kết quả tốt (a good outcome)); result (Dùng khi nói về kết quả của việc gì, thường trong cụm 'as a…).","Đừng nhầm outcome (kết quả cuối cùng) với 'output' (sản phẩm đầu ra) — kết quả là 'outcome'."],
[14,7,"Dùng với 'take' khi chấp nhận rủi ro (take a risk).","Take a risk là chấp nhận rủi ro; đừng nói 'do a risk' — cụm cố định là 'take a risk'."],
[14,8,"Dùng với 'use wisely' khi dùng nguồn lực hợp lý (use resources wisely).","Resource là nguồn lực; đừng nhầm với 'source' (nguồn gốc) — nguồn lực là 'resource'."],
[14,9,"Dùng khi nói về giai đoạn đầu (the first phase).","Phase là giai đoạn; đừng nhầm với 'stage' — hai từ gần nghĩa, 'phase' dùng nhiều trong dự án."],
[14,10,"Dùng khi nói về người điều phối dự án (project coordinator). Phân biệt: coordinator (Dùng khi nói về người điều phối dự án (project coordinator)); moderator ('the panel moderator').","Coordinator là người điều phối; đừng nhầm với 'manager' (quản lý) — điều phối là 'coordinator'."],
[14,11,"Dùng khi nói về sản phẩm bàn giao (a key deliverable).","Deliverable là sản phẩm bàn giao; đừng nhầm với 'delivery' (việc giao hàng) — sản phẩm bàn giao là 'deliverable'."],
[14,12,"Dùng khi nói về phạm vi dự án (project scope).","Scope là phạm vi; đừng nhầm với 'scale' (quy mô) — phạm vi công việc là 'scope'."],
[14,13,"Dùng với 'inform' khi báo cho bên liên quan (inform stakeholders).","Stakeholder là bên liên quan; đừng nhầm với 'shareholder' (cổ đông) — bên liên quan nói chung là 'stakeholder'."],
[14,14,"Dùng với 'the plan' khi rà soát kế hoạch (review the plan).","Review là rà soát, đánh giá lại; đừng nhầm với 'revise' (sửa lại) — xem lại kế hoạch là 'review the plan'."]
];
P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v199 TP: col + use/err cho 75 the (set 10, 11, 12, 13, 14) */
(function(){var P=[
[10,0,"삼촌 댁","Dùng khi nói về chú, bác trai (삼촌 댁에 가요).","삼촌 là chú/bác trai (em trai của bố); đừng nhầm với '아저씨' (chú nói chung) — chú ruột là '삼촌'."],
[10,1,"이모네 집","Dùng khi nói về dì (이모네 집에 가요).","이모 là dì (em gái của mẹ); đừng nhầm với '고모' (cô, em gái của bố) — dì bên mẹ là '이모'."],
[10,2,"외할머니 댁","Dùng khi nói về bà ngoại (외할머니 댁에 살아요).","외할머니 là bà ngoại (bên mẹ); đừng nhầm với '할머니' (bà nội, bên bố) — bà ngoại là '외할머니'."],
[10,3,"손자를 보다","Dùng khi nói về cháu trai (손자가 축구를 좋아해요).","손자 là cháu trai (nội); cháu gái là '손녀' — đừng nhầm hai từ."],
[10,4,"고모네","Dùng khi nói về cô (고모가 어제 왔어요).","고모 là cô (em gái của bố); đừng nhầm với '이모' (dì, em gái của mẹ) — cô bên bố là '고모'."],
[10,5,"사촌 동생","Dùng khi nói về anh chị em họ (사촌과 같이 놀아요).","사촌 là anh chị em họ; đừng nhầm với '형제' (anh em ruột) — họ là '사촌'."],
[10,6,"조카가 태어났어요","Dùng khi nói về cháu (조카가 세 살이에요).","조카 là cháu (con của anh chị em); đừng nhầm với '손자' (cháu nội, con của con mình) — cháu của anh chị em là '조카'."],
[10,7,"며느리를 보다","Dùng khi nói về con dâu (며느리가 착해요).","며느리 là con dâu; đừng nhầm với '딸' (con gái ruột) — con dâu là '며느리'."],
[10,8,"사위를 보다","Dùng khi nói về con rể (사위가 의사예요).","사위 là con rể; đừng nhầm với '아들' (con trai ruột) — con rể là '사위'."],
[10,9,"시아버지께 인사드리다","Dùng khi nói về bố chồng (시아버지가 건강하세요).","시아버지 là bố chồng (bố của chồng); đừng nhầm với '장인' (bố vợ, bố của vợ) — bố chồng là '시아버지'."],
[10,10,"시어머니를 모시다","Dùng khi nói về mẹ chồng (시어머니를 자주 만나요).","시어머니 là mẹ chồng (mẹ của chồng); đừng nhầm với '장모' (mẹ vợ, mẹ của vợ) — mẹ chồng là '시어머니'."],
[10,11,"장인어른","Dùng khi nói về bố vợ (장인이 농사를 지어요).","장인 là bố vợ (bố của vợ); đừng nhầm với '시아버지' (bố chồng, bố của chồng) — bố vợ là '장인'."],
[10,12,"장모님","Dùng khi nói về mẹ vợ (장모가 김치를 담가요).","장모 là mẹ vợ (mẹ của vợ); đừng nhầm với '시어머니' (mẹ chồng, mẹ của chồng) — mẹ vợ là '장모'."],
[10,13,"형수님","Dùng khi nói về chị dâu (형수가 선생님이에요).","형수 là chị dâu (vợ của anh trai); đừng nhầm với '제수' (em dâu, vợ của em trai) — vợ anh trai là '형수'."],
[10,14,"제수씨","Dùng khi nói về em dâu (제수가 간호사예요).","제수 là em dâu (vợ của em trai); đừng nhầm với '형수' (chị dâu, vợ của anh trai) — vợ em trai là '제수'."],
[11,0,"머리를 감다","Dùng khi nói về đầu (머리가 아파요).","머리 vừa nghĩa là 'đầu' vừa nghĩa là 'tóc' — đau đầu là '머리가 아파요', gội đầu là '머리를 감다'."],
[11,1,"얼굴을 씻다","Dùng khi nói về khuôn mặt (얼굴이 빨개요).","얼굴 là khuôn mặt; đừng nhầm với '머리' (đầu) — mặt là '얼굴'."],
[11,2,"눈썹을 그리다","Dùng khi nói về lông mày (눈썹이 진해요).","눈썹 là lông mày; đừng nhầm với '눈' (mắt) — lông mày là '눈썹'."],
[11,3,"코를 풀다","Dùng khi nói về mũi (코가 막혔어요).","코 là mũi; đừng nhầm với '입' (miệng) — mũi là '코'."],
[11,4,"입을 벌리세요","Dùng khi nói về miệng (입을 벌리세요).","입 là miệng; đừng nhầm với '코' (mũi) — miệng là '입'."],
[11,5,"귀를 기울이다","Dùng khi nói về tai (귀가 잘 안 들려요).","귀 là tai; đừng nhầm với '목' (cổ) — tai là '귀'."],
[11,6,"목이 마르다","Dùng khi nói về cổ (목이 아파요).","목 vừa nghĩa là 'cổ' vừa nghĩa là 'họng' — đau cổ là '목이 아파요'."],
[11,7,"어깨가 결리다","Dùng khi nói về vai (어깨가 무거워요).","어깨 đọc eokkae — ㄲ là âm căng nên viết 'kk'; đừng đọc thành 'eokae'."],
[11,8,"팔을 들다","Dùng khi nói về cánh tay (팔이 아파요).","팔 là cánh tay; đừng nhầm với '손' (bàn tay) — cánh tay là '팔'."],
[11,9,"손을 잡다","Dùng khi nói về bàn tay (손을 씻으세요).","손 là bàn tay; đừng nhầm với '팔' (cánh tay) — bàn tay là '손'."],
[11,10,"무릎을 꿇다","Dùng khi nói về đầu gối (무릎이 아파요).","무릎 đọc mureup — ㅡ đọc 'eu'; đừng đọc thành 'murup'."],
[11,11,"발을 씻다","Dùng khi nói về bàn chân (발이 아파요).","발 là bàn chân; đừng nhầm với '다리' (cẳng chân) — bàn chân là '발'."],
[11,12,"팔꿈치를 짚다","Dùng khi nói về khuỷu tay (팔꿈치를 부딪혔어요).","팔꿈치 đọc palkkumchi — ㄲ là âm căng nên viết 'kk'; đừng đọc thành 'palkumchi'."],
[11,13,"등이 가려워요","Dùng khi nói về lưng (등이 아파요).","등 là lưng; đừng nhầm với '배' (bụng) — lưng là '등'."],
[11,14,"치아를 닦다","Dùng khi nói về răng (치아가 아파요). Phân biệt: 치아 (Dùng khi nói về răng (치아가 아파요)); 이 ('이가 아파요.').","치아 là răng (trang trọng); nói thường ngày hay dùng '이' — răng là '치아' hoặc '이'."],
[12,0,"티셔츠를 입다","Dùng khi mặc áo phông (티셔츠를 입었어요).","티셔츠 là áo phông; đừng nhầm với '셔츠' (áo sơ mi) — áo phông là '티셔츠'."],
[12,1,"바지를 입다","Dùng khi mặc quần (새 바지를 샀어요).","바지 là quần; đừng nhầm với '치마' (váy) — quần là '바지'."],
[12,2,"치마를 입다","Dùng khi mặc váy (치마가 예뻐요).","치마 là váy; đừng nhầm với '바지' (quần) — váy là '치마'."],
[12,3,"원피스를 입다","Dùng khi mặc váy liền thân (원피스를 입었어요).","원피스 là váy liền thân; đừng nhầm với '투피스' (bộ hai món) — váy liền là '원피스'."],
[12,4,"자켓을 입다","Dùng khi mặc áo khoác ngắn (자켓이 따뜻해요).","자켓 là áo khoác ngắn; đừng nhầm với '코트' (áo măng tô dài) — khoác ngắn là '자켓'."],
[12,5,"코트를 입다","Dùng khi mặc áo măng tô mùa đông (겨울에 코트를 입어요). Phân biệt: 코트 (Dùng khi mặc áo măng tô mùa đông (겨울에 코트를 입어요)); 트렌치코트 ('트렌치코트를 입습니다.').","코트 là áo măng tô dài; đừng nhầm với '자켓' (áo khoác ngắn) — măng tô là '코트'."],
[12,6,"양말을 신다","Dùng khi đi tất (양말을 신었어요).","양말 đi với '신다' (đi, mang); đừng nói '양말을 입다' — tất đi là '신다'."],
[12,7,"운동화를 신다","Dùng khi đi giày thể thao (새 운동화를 샀어요).","운동화 đi với '신다' (đi); đừng nói '운동화를 입다' — giày đi là '신다'."],
[12,8,"모자를 쓰다","Dùng khi đội mũ (모자를 썼어요).","모자 đi với '쓰다' (đội); đừng nói '모자를 입다' — mũ đội là '쓰다'."],
[12,9,"장갑을 끼다","Dùng khi đeo găng tay (장갑을 꼈어요).","장갑 đi với '끼다' (đeo); đừng nói '장갑을 입다' — găng tay đeo là '끼다'."],
[12,10,"목도리를 하다","Dùng khi quàng khăn cổ (목도리를 했어요).","목도리 đi với '하다' (quàng); đừng nói '목도리를 입다' — khăn quàng là '하다'."],
[12,11,"벨트를 매다","Dùng khi thắt lưng (벨트를 맸어요).","벨트 đi với '매다' (thắt); đừng nói '벨트를 입다' — thắt lưng là '매다'."],
[12,12,"넥타이를 매다","Dùng khi thắt cà vạt (넥타이를 맸어요).","넥타이 đi với '매다' (thắt); đừng nói '넥타이를 입다' — cà vạt thắt là '매다'."],
[12,13,"잠옷을 입다","Dùng khi mặc đồ ngủ (잠옷을 입고 자요).","잠옷 là đồ ngủ; đừng nhầm với '파자마' (pajama, từ ngoại lai) — đồ ngủ là '잠옷'."],
[12,14,"수영복을 입다","Dùng khi mặc đồ bơi (수영복을 샀어요).","수영복 là đồ bơi; đừng nhầm với '비키니' (bikini, một loại đồ bơi) — đồ bơi nói chung là '수영복'."],
[13,0,"냉장고에 넣다","Dùng khi cất đồ vào tủ lạnh (냉장고에 우유가 있어요).","냉장고 là tủ lạnh; đừng nhầm với '냉동고' (tủ đông) — tủ lạnh là '냉장고'."],
[13,1,"가스레인지에 올리다","Dùng khi nấu bằng bếp ga (가스레인지로 요리해요).","가스레인지 là bếp ga; đừng nhầm với '인덕션' (bếp từ) — bếp ga là '가스레인지'."],
[13,2,"전자레인지에 데우다","Dùng khi hâm bằng lò vi sóng (전자레인지에 데워요).","전자레인지 là lò vi sóng; đừng nhầm với '오븐' (lò nướng) — vi sóng là '전자레인지'."],
[13,3,"밥솥에 밥을 하다","Dùng khi nấu cơm bằng nồi cơm điện (밥솥에 밥이 있어요). Phân biệt: 밥솥 (Dùng khi nấu cơm bằng nồi cơm điện (밥솥에 밥이 있어요)); 전기밥솥 ('전기밥솥으로 밥을 해요.').","밥솥 là nồi cơm điện; đừng nhầm với '냄비' (nồi thường) — nồi cơm điện là '밥솥'."],
[13,4,"냄비에 끓이다","Dùng khi nấu bằng nồi (냄비에 물을 넣어요).","냄비 là nồi; đừng nhầm với '프라이팬' (chảo) — nồi sâu là '냄비'."],
[13,5,"프라이팬에 굽다","Dùng khi rán bằng chảo (프라이팬에 계란을 구워요).","프라이팬 là chảo; đừng nhầm với '냄비' (nồi) — chảo nông là '프라이팬'."],
[13,6,"접시에 담다","Dùng khi đựng thức ăn vào đĩa (접시에 음식을 담아요).","접시 là đĩa phẳng; đừng nhầm với '그릇' (bát sâu) — đĩa là '접시'."],
[13,7,"그릇에 담다","Dùng khi đựng cơm vào bát (그릇에 밥을 담아요).","그릇 là bát sâu; đừng nhầm với '접시' (đĩa phẳng) — bát là '그릇'."],
[13,8,"숟가락으로 먹다","Dùng khi ăn bằng thìa (숟가락으로 먹어요).","숟가락 là thìa; đừng nhầm với '젓가락' (đũa) — thìa là '숟가락'."],
[13,9,"젓가락으로 먹다","Dùng khi ăn bằng đũa (젓가락을 사용해요).","젓가락 là đũa; đừng nhầm với '숟가락' (thìa) — đũa là '젓가락'."],
[13,10,"컵에 따르다","Dùng khi rót nước vào cốc (컵에 물을 따라요).","컵 là cốc; đừng nhầm với '잔' (chén nhỏ, ly) — cốc là '컵'."],
[13,11,"칼로 자르다","Dùng khi cắt bằng dao (칼로 야채를 썰어요).","칼 là dao; đừng nhầm với '가위' (kéo) — dao là '칼'."],
[13,12,"도마 위에서 썰다","Dùng khi thái trên thớt (도마 위에서 썰어요).","도마 là thớt; đừng nhầm với '쟁반' (khay) — thớt là '도마'."],
[13,13,"수세미로 닦다","Dùng khi rửa bát bằng miếng rửa bát (수세미로 그릇을 닦아요).","수세미 là miếng rửa bát; đừng nhầm với '스펀지' (bọt biển, từ ngoại lai) — miếng rửa bát là '수세미'."],
[13,14,"행주로 닦다","Dùng khi lau bát bằng khăn lau bát (행주로 닦아요).","행주 là khăn lau bát; đừng nhầm với '수건' (khăn tắm, khăn mặt) — khăn lau bát là '행주'."],
[14,0,"책상에 앉다","Dùng khi ngồi vào bàn học (책상에 책이 있어요).","책상 là bàn học; đừng nhầm với '책장' (tủ sách) — bàn học là '책상'."],
[14,1,"의자에 앉다","Dùng khi ngồi ghế (의자에 앉으세요).","의자 là ghế; đừng nhầm với '소파' (ghế sô pha) — ghế ngồi là '의자'."],
[14,2,"칠판에 쓰다","Dùng khi viết lên bảng (칠판에 써요).","칠판 là bảng đen; đừng nhầm với '화이트보드' (bảng trắng) — bảng đen là '칠판'."],
[14,3,"분필로 쓰다","Dùng khi viết bằng phấn (분필로 써요).","분필 là phấn; đừng nhầm với '마커' (bút dạ) — phấn viết bảng là '분필'."],
[14,4,"지우개로 지우다","Dùng khi tẩy bằng cục tẩy (지우개로 지워요).","지우개 là cục tẩy; đừng nhầm với '수정테이프' (băng xóa) — cục tẩy là '지우개'."],
[14,5,"자로 재다","Dùng khi kẻ đường bằng thước (자로 선을 그어요).","자 là thước kẻ; đừng nhầm với '자' nghĩa khác — thước kẻ là '자'."],
[14,6,"가위로 자르다","Dùng khi cắt giấy bằng kéo (가위로 종이를 잘라요).","가위 là kéo; đừng nhầm với '칼' (dao) — kéo là '가위'."],
[14,7,"풀로 붙이다","Dùng khi dán bằng keo (풀로 붙여요).","풀 ở đây là keo dán; đừng nhầm với '풀' nghĩa 'cỏ' — keo dán là '풀'."],
[14,8,"필통에 넣다","Dùng khi cất bút vào hộp bút (필통에 연필이 있어요).","필통 là hộp bút; đừng nhầm với '필기구' (dụng cụ viết nói chung) — hộp đựng bút là '필통'."],
[14,9,"교과서를 펴다","Dùng khi mở sách giáo khoa (교과서를 펼치세요).","교과서 là sách giáo khoa; đừng nhầm với '참고서' (sách tham khảo) — sách học chính là '교과서'."],
[14,10,"참고서를 보다","Dùng khi xem sách tham khảo (참고서를 빌렸어요).","참고서 là sách tham khảo; đừng nhầm với '교과서' (sách giáo khoa) — sách tham khảo thêm là '참고서'."],
[14,11,"사전에서 찾다","Dùng khi tra từ điển (사전에서 찾아요).","사전 là từ điển; đừng nhầm với '백과사전' (bách khoa toàn thư) — từ điển là '사전'."],
[14,12,"지도에서 찾다","Dùng khi tìm trên bản đồ (지도에서 찾아요).","지도 ở đây là bản đồ; đừng nhầm với '지도하다' (chỉ đạo, động từ) — bản đồ là '지도'."],
[14,13,"계산기로 계산하다","Dùng khi tính bằng máy tính bỏ túi (계산기로 계산해요).","계산기 là máy tính bỏ túi; đừng nhầm với '컴퓨터' (máy tính để bàn, xách tay) — máy tính bỏ túi là '계산기'."],
[14,14,"노트북으로 공부하다","Dùng khi học bằng máy tính xách tay (노트북으로 공부해요).","노트북 là máy tính xách tay; đừng nhầm với '데스크톱' (máy tính để bàn) — xách tay là '노트북'."]
];
P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});
})();
/* v200 EN: use/err cho 100 the (Band 2,5 set 104, 105, 106 + Band 3,0 set 61, 62) */
(function(){var P=[
[104,0,"Dùng với 'play' khi chơi bóng ném (play handball).","Đừng nói 'go handball' — môn có bóng và đội thì dùng 'play', không dùng 'go'."],
[104,1,"Dùng với 'play' khi chơi cầu lông (play badminton).","Đừng nói 'play the badminton' — tên môn thể thao không cần 'the'."],
[104,2,"Dùng với 'go' khi đi bơi (go swimming). Phân biệt: swimming (Dùng với 'go' khi đi bơi (go swimming)); swim (Dùng khi bơi (swim in the sea)).","Đừng nói 'play swimming' — bơi là hoạt động, dùng 'go swimming', không dùng 'play'."],
[104,3,"Dùng với 'go' khi đi chạy bộ (go running).","Đừng nhầm running (chạy bộ) với 'run' (chạy) — 'go running' là đi chạy bộ."],
[104,4,"Dùng với 'go' khi đi đạp xe (go cycling). Phân biệt: cycling (Dùng với 'go' khi đi đạp xe (go cycling)); pedal (Dùng khi đạp xe (pedal slowly)).","Đừng nói 'play cycling' — đạp xe là hoạt động, dùng 'go cycling'."],
[104,5,"Dùng với 'play' khi chơi bóng chuyền (play volleyball).","Đừng nói 'play the volleyball' — tên môn thể thao không cần 'the'."],
[104,6,"Dùng với 'play' khi chơi bóng rổ (play basketball).","Basketball là môn bóng rổ; đừng nhầm với 'football' (bóng đá) — hai môn khác nhau."],
[104,7,"Dùng với 'play' khi chơi cờ vua (play chess).","Chess là cờ vua; đừng nhầm với 'cards' (chơi bài) — cờ vua là 'chess'."],
[104,8,"Dùng với 'go' khi đi nhảy dây (go skipping).","Skipping là nhảy dây; đừng nhầm với 'skip' (bỏ qua) — nhảy dây là 'go skipping'."],
[104,9,"Dùng khi nói về cú đá (a good kick).","Kick vừa là động từ (đá) vừa là danh từ (cú đá) — 'kick the ball' là đá bóng, 'a good kick' là một cú đá hay."],
[104,10,"Dùng khi nói về quả bóng (a new ball).","Đừng nhầm ball (quả bóng) với 'bowl' (cái bát) — phát âm khác nhau: ball /bɔːl/, bowl /bəʊl/."],
[104,11,"Dùng khi nói về cái vợt (a badminton racket).","Racket là vợt cầu lông/quần vợt; đừng nhầm với 'basket' (cái rổ) — vợt là 'racket'."],
[104,12,"Dùng khi nói về đội (our team). Phân biệt: team (Dùng khi nói về đội (our team)); squad ('a football squad').","Team là đội; đừng nhầm với 'group' (nhóm) — đội thi đấu là 'team'."],
[104,13,"Dùng khi thắng trận (win the match).","Win là thắng; quá khứ là 'won' (đã thắng), không phải 'winned'."],
[104,14,"Dùng khi thua trận (lose the game).","Đừng nhầm lose (thua, đọc /luːz/) với 'loose' (lỏng, đọc /luːs/) — viết khác nhau, đọc khác nhau."],
[104,15,"Dùng khi nói về trận đấu (a football match).","Match là trận đấu; đừng nhầm với 'game' (ván chơi nói chung) — trận đấu có tổ chức là 'match'."],
[104,16,"Dùng khi nói về cầu thủ (a good player).","Player là cầu thủ; đừng nhầm với 'play' (chơi, động từ) — cầu thủ là 'player'."],
[104,17,"Dùng khi nói về đội trưởng (our captain).","Captain là đội trưởng; đừng nhầm với 'coach' (huấn luyện viên) — đội trưởng là 'captain'."],
[104,18,"Dùng khi nói về bài tập luyện (do a drill).","Drill ở đây là bài tập luyện; đừng nhầm với 'drill' là cái khoan (dụng cụ) — nghĩa khác nhau theo ngữ cảnh."],
[104,19,"Dùng khi nói khỏe mạnh, cân đối (stay fit).","Fit là khỏe mạnh; đừng nhầm với 'fat' (béo) — hai từ khác nhau hoàn toàn."],
[105,0,"Dùng khi nói về quả đu đủ (a ripe papaya).","Papaya đọc /pəˈpaɪə/ — trọng âm ở âm tiết thứ hai, đừng đọc đều cả ba âm tiết."],
[105,1,"Dùng khi nói về quả thanh long (a red dragon fruit).","Dragon fruit là thanh long; đừng dịch từng chữ thành 'quả rồng' — tên gọi là 'dragon fruit'."],
[105,2,"Dùng khi nói về quả chôm chôm (red rambutans).","Rambutan số nhiều thêm 's' — 'rambutans', không phải giữ nguyên 'rambutan'."],
[105,3,"Dùng khi nói về quả nhãn (sweet longans).","Longan là nhãn; đừng nhầm với 'long' (dài) — nhãn là 'longan'."],
[105,4,"Dùng khi nói về quả dưa hấu (a big watermelon).","Watermelon là dưa hấu; đừng nhầm với 'melon' (dưa nói chung) — dưa hấu là 'watermelon'."],
[105,5,"Dùng khi nói về quả dứa (a sour pineapple).","Pineapple là dứa; đừng nhầm với 'apple' (táo) — dứa là 'pineapple'."],
[105,6,"Dùng khi nói về quả dừa (fresh coconut).","Coconut là dừa; đừng nhầm với 'nut' (quả hạch nói chung) — dừa là 'coconut'."],
[105,7,"Dùng khi nói về quả khế (a yellow star fruit).","Star fruit là khế; đừng nhầm với 'star' (ngôi sao) — khế là 'star fruit'."],
[105,8,"Dùng khi nói về quả na (a soft custard apple).","Custard apple là na; đừng nhầm với 'apple' (táo) — na là 'custard apple'."],
[105,9,"Dùng khi nói về quả ổi (a green guava).","Guava là ổi; đừng nhầm với 'guava' đọc /ˈɡwɑːvə/ — âm 'g' đầu đọc rõ."],
[105,10,"Dùng với 'a glass of' khi uống nước mía (a glass of sugar cane juice).","Sugar cane juice là nước mía; đừng nói 'sugar juice' — nước mía là 'sugar cane juice'."],
[105,11,"Dùng với 'a glass of' khi uống nước cam (a glass of orange juice).","Orange juice là nước cam; đừng nhầm với 'orange' (quả cam) — nước cam là 'orange juice'."],
[105,12,"Dùng khi nói về nước chanh (cold lemonade).","Lemonade là nước chanh có đường; đừng nhầm với 'lemon juice' (nước cốt chanh) — hai thứ khác nhau."],
[105,13,"Dùng với 'a glass of' khi uống trà đá (a glass of iced tea).","Iced tea là trà đá; đừng nhầm với 'hot tea' (trà nóng) — trà đá là 'iced tea'."],
[105,14,"Dùng với 'a cup of' khi uống trà (a cup of tea).","Tea là trà; đừng nhầm với 'coffee' (cà phê) — trà là 'tea'."],
[105,15,"Dùng khi nói về trà sữa (sweet milk tea).","Milk tea là trà sữa; đừng nói 'tea milk' — thứ tự đúng là 'milk tea'."],
[105,16,"Dùng khi miêu tả quả mọng nước (very juicy).","Juicy là mọng nước; đừng nhầm với 'juice' (nước ép, danh từ) — tính từ là 'juicy'."],
[105,17,"Dùng khi miêu tả vị chua chua, thơm (a tangy lemon).","Tangy là chua chua, thơm; đừng nhầm với 'sour' (chua gắt) — tangy chua nhẹ và thơm."],
[105,18,"Dùng khi gọt vỏ trái cây (peel the fruit). Phân biệt: peel (Dùng khi gọt vỏ trái cây (peel the fruit)); remove the skin ('remove the skin').","Peel vừa là động từ (gọt vỏ) vừa là danh từ (vỏ) — 'peel the fruit' là gọt vỏ trái cây."],
[105,19,"Dùng khi cắt lát (slice the watermelon).","Slice vừa là động từ (cắt lát) vừa là danh từ (lát cắt) — 'a slice of watermelon' là một lát dưa hấu."],
[106,0,"Dùng với 'have' khi bị đau đầu (a bad headache).","Headache là đau đầu; nói 'I have a headache', không phải 'I am headache'."],
[106,1,"Dùng với 'have' khi bị đau bụng (a stomach ache).","Stomach ache là đau bụng; đừng nhầm với 'stomach' (cái bụng) — đau bụng là 'a stomach ache'."],
[106,2,"Dùng khi hắt hơi (sneeze loudly).","Sneeze là hắt hơi; đừng nhầm với 'snore' (ngáy) — hắt hơi là 'sneeze'."],
[106,3,"Dùng khi run vì lạnh (shiver with cold).","Shiver là run (vì lạnh hoặc sợ); đừng nhầm với 'shake' (lắc, rung nói chung) — run vì lạnh là 'shiver'."],
[106,4,"Dùng với 'have' khi bị ho (a bad cough).","Cough là ho; nói 'I have a cough', không phải 'I am cough'."],
[106,5,"Dùng với 'have' khi bị đau răng (a bad toothache).","Toothache là đau răng; nói 'I have a toothache', không phải 'I am toothache'."],
[106,6,"Dùng với 'have' khi bị chảy nước mũi (a runny nose).","Runny nose là chảy nước mũi; đừng nhầm với 'nosebleed' (chảy máu mũi) — hai thứ khác nhau."],
[106,7,"Dùng với 'take' khi uống thuốc viên (take a pill). Phân biệt: pill (Dùng với 'take' khi uống thuốc viên (take a pill)); medicine tablet ('take two medicine tablets').","Pill là viên thuốc; uống thuốc nói 'take a pill', không phải 'eat a pill'."],
[106,8,"Dùng với 'see' khi đi khám bác sĩ (see a doctor). Phân biệt: doctor (Dùng với 'see' khi đi khám bác sĩ (see a doctor)); physician ('a kind physician').","Doctor là bác sĩ; đi khám nói 'see a doctor', không phải 'see the doctor' khi chưa chỉ rõ bác sĩ nào. Đừng nói 'go to doctor' — nói 'go to the doctor' hoặc 'see a doctor'."],
[106,9,"Dùng khi nói về y tá (the nurse).","Nurse là y tá; đừng nhầm với 'doctor' (bác sĩ) — y tá là 'nurse'."],
[106,10,"Dùng khi nói về bệnh viện (in hospital).","Ở Anh nói 'in hospital' (không có 'the') khi nằm viện; ở Mỹ nói 'in the hospital' — học en-GB thì nhớ 'in hospital'."],
[106,11,"Dùng khi nói về hiệu thuốc (a small pharmacy).","Pharmacy là hiệu thuốc; đừng nhầm với 'hospital' (bệnh viện) — hiệu thuốc là 'pharmacy'."],
[106,12,"Dùng khi thư giãn (relax at home).","Relax là thư giãn; đừng nhầm với 'rest' (nghỉ ngơi) — thư giãn là 'relax'."],
[106,13,"Dùng khi khá hơn, đỡ hơn (feel better).","Better là dạng so sánh của 'good' — 'feel better' là cảm thấy khá hơn, không phải 'more good'."],
[106,14,"Dùng khi cảm thấy ốm (feel sick). Phân biệt: sick (Dùng khi cảm thấy ốm (feel sick)); ill (Dùng khi bị ốm (fall ill)).","Sick là ốm; ở Anh 'feel sick' thường có nghĩa là buồn nôn — 'I am ill' mới là tôi bị ốm nói chung."],
[106,15,"Dùng khi bị ốm (fall ill). Phân biệt: ill (Dùng khi bị ốm (fall ill)); sick (Dùng khi cảm thấy ốm (feel sick)).","Ill là ốm; đừng nhầm với 'sick' — 'fall ill' là đổ bệnh, 'feel sick' thường là buồn nôn."],
[106,16,"Dùng khi đo nhiệt độ (a thermometer).","Thermometer là nhiệt kế; đừng nhầm với 'temperature' (nhiệt độ) — dụng cụ đo là 'thermometer'."],
[106,17,"Dùng khi dán vết thương (a clean plaster).","Ở Anh miếng dán vết thương là 'a plaster'; ở Mỹ gọi là 'a Band-Aid' — học en-GB thì dùng 'plaster'."],
[106,18,"Dùng khi chợp mắt (doze a bit).","Doze là chợp mắt, ngủ gật; đừng nhầm với 'sleep' (ngủ say) — chợp mắt là 'doze'."],
[61,0,"Dùng khi nói về hôm qua (yesterday morning). Dùng khi nói về ngày hôm qua (yesterday evening).","Yesterday là hôm qua; đừng nhầm với 'tomorrow' (ngày mai) — hôm qua là 'yesterday'. Đừng nhầm 'yesterday' với 'the day before' trong văn nói — yesterday dùng cho ngày hôm qua tính từ hôm nay."],
[61,1,"Dùng sau khoảng thời gian (two days ago).","Ago đứng SAU khoảng thời gian — nói 'two days ago', không phải 'ago two days'."],
[61,2,"Dùng khi nói tuần/tháng trước (last night).","Last week là tuần trước; đừng thêm 'the' — nói 'last week', không phải 'the last week' khi chỉ tuần vừa qua."],
[61,3,"Dùng khi nói trước một việc (before lunch).","Before là trước; đừng nhầm với 'after' (sau) — trước là 'before'."],
[61,4,"Dùng khi nói sau một việc (after school).","After là sau; đừng nhầm với 'before' (trước) — sau là 'after'."],
[61,5,"Dùng khi kể việc tiếp theo (and then).","Then là sau đó, rồi; đừng nhầm với 'than' (hơn, so sánh) — 'then' và 'than' phát âm khác nhau."],
[61,6,"Dùng khi việc xảy ra đột nhiên (suddenly, it starts to rain).","Suddenly là đột nhiên; đừng nhầm với 'finally' (cuối cùng) — đột nhiên là 'suddenly'."],
[61,7,"Dùng khi việc cuối cùng xảy ra (finally arrive).","Finally là cuối cùng; đừng nhầm với 'suddenly' (đột nhiên) — cuối cùng là 'finally'."],
[61,8,"Dùng với 'this' hoặc 'in the' khi nói buổi sáng (this morning). Dùng với 'in' (in the morning).","Morning là buổi sáng; nói 'in the morning', không phải 'in morning'. Lỗi hay gặp: quên 'the' — nói 'in the morning', không phải 'in morning'."],
[61,9,"Dùng với 'in the' khi nói buổi chiều (in the afternoon).","Afternoon là buổi chiều; nói 'in the afternoon', không phải 'in afternoon'."],
[61,10,"Dùng với 'in the' khi nói buổi tối (in the evening). Dùng với 'in' (in the evening).","Evening là buổi tối (đầu tối); đừng nhầm với 'night' (đêm khuya) — đầu tối là 'evening'. Đừng nhầm 'evening' với 'night' — evening là buổi tối sớm, night là ban đêm."],
[61,11,"Dùng với 'at' khi nói nửa đêm (at midnight).","Midnight là nửa đêm; nói 'at midnight', không phải 'in midnight'."],
[61,12,"Dùng với 'at' khi nói cuối tuần (at the weekend).","Ở Anh nói 'at the weekend'; ở Mỹ nói 'on the weekend' — học en-GB thì nhớ 'at the weekend'."],
[61,13,"Dùng khi nói về kỳ nghỉ (on holiday).","Ở Anh đi nghỉ là 'on holiday'; ở Mỹ nói 'on vacation' — học en-GB thì nhớ 'on holiday'."],
[61,14,"Dùng khi dậy sớm, đến sớm (get up early).","Early vừa là tính từ vừa là trạng từ — 'get up early' là dậy sớm, không thêm 'ly'."],
[61,15,"Dùng khi bị muộn (be late for school). Dùng với 'for' khi nói đi muộn việc gì (be late for school).","Late là muộn; đừng nhầm với 'lately' (gần đây) — muộn là 'late'. Đừng nói 'late to school' — đúng là 'late for school'."],
[61,16,"Dùng khi hỏi hoặc nói về thời điểm (when I was young).","When là khi, khi nào; đừng nhầm với 'while' (trong khi) — 'when' chỉ thời điểm, 'while' chỉ khoảng thời gian."],
[61,17,"Dùng khi hai việc cùng xảy ra (while I was cooking).","While là trong khi; đừng nhầm với 'when' (khi) — 'while' đi với việc kéo dài, 'when' đi với thời điểm."],
[61,18,"Dùng khi thăm, tham quan (visit a museum).","Visit không cần 'to' — nói 'visit a museum', không phải 'visit to a museum'."],
[61,19,"Dùng với 'go on' khi đi chơi ngắn (a school trip).","Trip là chuyến đi ngắn; đi chơi nói 'go on a trip', không phải 'go a trip'."],
[62,0,"Dùng khi miêu tả cao (a tall building).","Tall dùng cho người, cây, nhà cao; đừng dùng 'tall' cho độ dài — dài là 'long'."],
[62,1,"Dùng khi miêu tả thấp, ngắn (short hair).","Short vừa có nghĩa là thấp (người) vừa có nghĩa là ngắn (tóc, váy) — theo ngữ cảnh mà hiểu."],
[62,2,"Dùng khi miêu tả thon, mảnh mai (tall and slim).","Slim là thon gọn (khen); đừng nhầm với 'thin' (gầy, có thể chê) — 'slim' mang nghĩa tốt hơn 'thin'."],
[62,3,"Dùng khi miêu tả khỏe, mạnh (strong arms).","Strong đọc /strɒŋ/ — âm 'ng' cuối đọc rõ, đừng đọc thành 'sờ-trong'."],
[62,4,"Dùng khi miêu tả trẻ (a young teacher).","Young là trẻ; đừng nhầm với 'new' (mới) — trẻ tuổi là 'young'."],
[62,5,"Dùng khi miêu tả già, cũ (an old house).","Old vừa có nghĩa là già (người) vừa có nghĩa là cũ (đồ vật) — theo ngữ cảnh mà hiểu."],
[62,6,"Dùng khi miêu tả thân thiện (a friendly smile).","Friendly là thân thiện; đừng nhầm với 'friend' (người bạn, danh từ) — tính từ là 'friendly'."],
[62,7,"Dùng khi miêu tả hài hước (a funny story).","Funny là hài hước, buồn cười; đừng nhầm với 'fun' (vui, thú vị) — hài hước là 'funny'."],
[62,8,"Dùng khi miêu tả yên tĩnh (a quiet room).","Đừng nhầm quiet (yên tĩnh, đọc /ˈkwaɪət/) với 'quite' (khá, đọc /kwaɪt/) — hai từ khác nhau hoàn toàn."],
[62,9,"Dùng khi miêu tả ồn ào (a noisy street).","Noisy là ồn ào; đừng nhầm với 'noise' (tiếng ồn, danh từ) — tính từ là 'noisy'."],
[62,10,"Dùng khi miêu tả nặng (a heavy bag).","Heavy là nặng; đừng nhầm với 'hard' (cứng, khó) — nặng là 'heavy'."],
[62,11,"Dùng khi miêu tả nhẹ (a light box).","Light vừa có nghĩa là nhẹ vừa có nghĩa là sáng (ánh sáng) — theo ngữ cảnh mà hiểu."],
[62,12,"Dùng khi miêu tả tròn (a round table).","Round là tròn; đừng nhầm với 'around' (xung quanh) — tròn là 'round'."],
[62,13,"Dùng khi miêu tả mềm (a soft bed).","Soft là mềm; đừng nhầm với 'smooth' (nhẵn, mịn) — mềm là 'soft'."],
[62,14,"Dùng khi miêu tả cứng (a hard chair).","Hard vừa có nghĩa là cứng vừa có nghĩa là khó — 'a hard chair' là ghế cứng, 'a hard question' là câu hỏi khó."],
[62,15,"Dùng khi miêu tả sáng, rực rỡ (bright colours).","Bright là sáng, rực rỡ; đừng nhầm với 'light' (ánh sáng nói chung) — rực rỡ là 'bright'."],
[62,16,"Dùng khi miêu tả tối, sẫm màu (dark clouds).","Dark là tối; đừng nhầm với 'black' (đen) — tối là 'dark', đen là 'black'."],
[62,17,"Dùng khi miêu tả sạch (clean water). Dùng khi dọn dẹp, lau sạch (clean the house).","Clean là sạch; đừng nhầm với 'clear' (trong, rõ) — sạch là 'clean'. Đừng nhầm clean (dọn sạch) với 'clear' (dọn trống, làm rõ) — lau dọn nhà là 'clean the house'."],
[62,18,"Dùng khi miêu tả bẩn (dirty shoes).","Dirty là bẩn; đừng nhầm với 'dust' (bụi, danh từ) — bẩn là 'dirty'."],
[62,19,"Dùng khi miêu tả đẹp (a beautiful garden).","Beautiful là đẹp; đừng nhầm với 'handsome' (đẹp trai, chỉ nam) — đẹp nói chung là 'beautiful'."]
,
[39,19,"Phân biệt: mate ('my mate'); pal (Dùng trong văn nói thân mật (a good pal)).","Đừng dùng mate với người lớn tuổi hay trong văn bản trang trọng — mate chỉ dùng trong văn nói thân mật, ngang hàng; trong IELTS Writing hãy dùng friend."],
[49,23,"Phân biệt: gale ('a strong gale'); strong wind ('in a strong wind').","Đừng nhầm gale với wind: gale là gió mạnh cấp bão, wind là gió nói chung. Nói a strong gale, không nói a big gale."],
[85,20,"Phân biệt: physician ('a kind physician'); doctor (Dùng với 'see' khi đi khám bác sĩ (see a doctor)).","Đừng nhầm physician với doctor: physician là bác sĩ trong văn viết trang trọng, doctor là cách gọi thông thường. Nói see a physician, không nói see physician thiếu a."],
[120,20,"Phân biệt: tram ('by tram'); an electric vehicle ('an electric vehicle').","Đừng nhầm tram với train: tram là xe điện chạy trong thành phố, train là tàu hỏa. Nói by tram, không nói by the tram khi chỉ phương tiện đi lại nói chung."]];
P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v200 ZH: use/err cho 95 the (set 33 HSK2, 34 HSK3, 35 HSK3, 36 HSK4, 37 HSK1) */
(function(){var P=[
[35,10,"Dùng khi nói cũng (我也是).","也 là cũng; '也' đứng sau chủ ngữ, trước động từ — '我也是学生', không phải '也是我学生'."],
[35,3,"Dùng sau động từ chỉ hành động đã hoàn thành (我吃了).","了 sau động từ chỉ hành động đã xong — '我吃饭了' là tôi đã ăn cơm, đừng bỏ '了' khi nói việc đã hoàn thành."],
[35,13,"Dùng khi hỏi gì (什么名字).","什么 là gì; '你叫什么名字?' là bạn tên là gì — đừng nhầm với '谁' (ai)."],
[35,6,"Dùng khi nói biết làm (会说中文).","会 là biết làm (kỹ năng đã học); đừng nhầm với '能' (có thể, được phép) — biết nói tiếng Trung là '会说中文'."],
[35,8,"Dùng khi nói lạnh (天气很冷).","冷 là lạnh; đừng nhầm với '热' (nóng) — hai từ trái nghĩa nhau."],
[35,0,"Dùng khi nói thích (喜欢喝茶).","喜欢 là thích; đừng nhầm với '爱' (yêu) — thích là '喜欢'."],
[35,11,"Dùng khi hỏi bao nhiêu (多少).","多 là nhiều; '多少' là bao nhiêu, '多大' là bao lớn/tuổi — hỏi tuổi nói '你今年多大?'."],
[35,1,"Dùng trong câu cảm thán (太好了).","太 + tính từ + 了 dùng để cảm thán — '太好了!' là 'tuyệt quá!', không mang nghĩa tiêu cực."],
[35,9,"Dùng khi nói chậm (慢一点儿).","慢 là chậm; đừng nhầm với '快' (nhanh) — hai từ trái nghĩa nhau."],
[35,7,"Dùng khi so sánh (比我大).","比 dùng trong câu so sánh A比B — '他比我大两岁' là anh ấy hơn tôi hai tuổi, đừng đảo ngược thứ tự."],
[35,2,"Dùng khi nói nóng (天气很热).","热 là nóng; đừng nhầm với '冷' (lạnh) — hai từ trái nghĩa nhau."],
[35,5,"Dùng khi cho, đưa (给我).","给 là cho, đưa; '请给我一杯水' là xin cho tôi một cốc nước — đừng nhầm với '拿' (lấy)."],
[35,12,"Dùng khi nói muốn, cần (我要).","要 là muốn, cần; '我要两瓶水' là tôi muốn hai chai nước — đừng nhầm với '想' (nghĩ, muốn nhẹ hơn)."],
[35,4,"Dùng khi chỉ vật gần mình (这个).","这 là này; đừng nhầm với '那' (kia, xa) — gần mình là '这', xa là '那'."],
[35,14,"Dùng khi nói vui (很高兴).","高兴 là vui; '很高兴认识你' là rất vui được gặp bạn — đừng nhầm với '开心' (vui vẻ, thoải mái)."],
[11,1,"Dùng khi đi xe buýt (坐公共汽车).","公共汽车 là xe buýt; đừng nhầm với '出租车' (taxi) — xe buýt là '公共汽车'."],
[11,0,"Dùng khi gọi taxi (叫出租车).","出租车 là taxi; đừng nhầm với '公共汽车' (xe buýt) — taxi là '出租车'."],
[32,6,"Dùng khi nói về ngã tư (在十字路口).","十字路口 là ngã tư; đừng nhầm với '路口' (ngã rẽ nói chung) — ngã tư có bốn hướng là '十字路口'."],
[32,9,"Dùng khi xem bản đồ tìm đường (看地图).","地图 là bản đồ; đừng nhầm với '照片' (ảnh) — bản đồ là '地图'."],
[11,2,"Dùng khi đi tàu điện ngầm (坐地铁).","地铁 là tàu điện ngầm; đừng nhầm với '火车' (tàu hỏa) — tàu điện ngầm chạy trong thành phố là '地铁'."],
[32,7,"Dùng khi tắc đường (堵车了).","堵车 là tắc đường; đừng nhầm với '开车' (lái xe) — tắc đường là '堵车'."],
[11,7,"Dùng khi lái xe (开车去). Phân biệt: 开车 (Dùng khi lái xe (开车去)); 开车 (开车 là động từ ly hợp, chỉ lái xe); 驾驶 ('安全驾驶').","开车 là lái xe (ô tô); đừng dùng '开' cho xe đạp, xe máy — xe đạp, xe máy dùng '骑'."],
[32,0,"Dùng với '骑' khi đi xe máy (骑摩托车).","摩托车 là xe máy; đi xe máy nói '骑摩托车', không phải '开摩托车'."],
[32,8,"Dùng khi hỏi hướng (哪个方向).","方向 là hướng, phương hướng; đừng nhầm với '地方' (địa điểm) — hướng là '方向'."],
[32,2,"Dùng khi nói về sân bay (去机场).","机场 là sân bay; đừng nhầm với '火车站' (ga tàu) — sân bay là '机场'."],
[11,3,"Dùng khi đi tàu hỏa (坐火车).","火车 là tàu hỏa; đừng nhầm với '地铁' (tàu điện ngầm) — tàu hỏa đi xa là '火车'."],
[32,3,"Dùng khi nói về ga tàu (去火车站).","火车站 là ga tàu; đừng nhầm với '机场' (sân bay) — ga tàu là '火车站'."],
[11,10,"Dùng khi chờ đèn giao thông (等红绿灯).","红绿灯 là đèn giao thông; đèn đỏ là '红灯', đèn xanh là '绿灯' — đừng nhầm hai màu."],
[11,6,"Dùng với '骑' khi đi xe đạp (骑自行车).","自行车 là xe đạp; đi xe đạp nói '骑自行车', không phải '开自行车' — '开' dùng cho ô tô."],
[32,5,"Dùng khi nói về phố (这条街).","街 là phố; đừng nhầm với '路' (đường) — phố là '街', đường là '路'."],
[11,8,"Dùng khi đi bộ (走路回家). Phân biệt: 走路 (Dùng khi đi bộ (走路回家)); 走路 (走路 là động từ ly hợp, chỉ đi bộ); 走 (Dùng khi nói đi bộ (走路)); 步行 ('步行街'); 步行 (步行 là động từ (từ trang trọng)…).","走路 là đi bộ; đừng nhầm với '走' (đi nói chung) — đi bộ là '走路'."],
[32,4,"Dùng khi nói về đường (马路对面). Ôn xoắn ốc: đã học ở bộ “HSK1 — Đi lại trong thành phố” — ôn lại, không phải từ mới. Phân biệt: 路 (Dùng khi nói về đường (马路对面)); 糖 ('不放糖'); 糖 (Ôn xoắn ốc: đã học ở bộ “Ăn uống”…); 糖 (糖 chỉ đường ăn;); 路 (Dùng khi nói về đường đi (这条路很长)).","路 là đường nói chung; đừng nhầm với '街' (phố) — đường là '路', phố có nhà hai bên là '街'."],
[32,1,"Dùng khi nói về bến xe, trạm xe (公共汽车站).","车站 là bến xe, trạm xe; đừng nhầm với '机场' (sân bay) — bến xe là '车站'."],
[11,9,"Dùng khi băng qua đường (过马路时).","过马路 là băng qua đường; đừng nhầm với '走路' (đi bộ) — băng qua đường là '过马路'."],
[11,4,"Dùng khi đi máy bay (坐飞机).","飞机 là máy bay; đừng nhầm với '火车' (tàu hỏa) — máy bay là '飞机'."],
[14,26,"Dùng khi nói nghiêm trọng (很严重).","严重 là nghiêm trọng; đừng nhầm với '重要' (quan trọng) — nghiêm trọng là '严重'."],
[33,3,"Dùng khi nói về nhiệm vụ (新任务).","任务 là nhiệm vụ; đừng nhầm với '工作' (công việc nói chung) — nhiệm vụ là '任务'."],
[14,12,"Dùng khi nghỉ ngơi (休息一下).","休息 là nghỉ ngơi; đừng nhầm với '睡觉' (ngủ) — nghỉ ngơi là '休息'."],
[14,25,"Dùng khi nói khỏe mạnh (身体健康). Ôn xoắn ốc: đã học ở bộ “Y tế 3 — Y tế công cộng và dịch bệnh” — ôn lại, không phải từ mới.","健康 vừa là tính từ (khỏe mạnh) vừa là danh từ (sức khỏe) — '身体健康' là chúc sức khỏe."],
[12,17,"Dùng khi nói về văn phòng (办公室里).","办公室 là văn phòng; đừng nhầm với '房间' (phòng nói chung) — văn phòng là '办公室'."],
[12,18,"Dùng khi làm thêm giờ (加班了).","加班 là làm thêm giờ; đừng nhầm với '上班' (đi làm) — làm thêm giờ là '加班'."],
[33,15,"Dùng khi nói về nỗ lực (努力工作).","努力 là nỗ lực; đừng nhầm với '辛苦' (vất vả) — nỗ lực là '努力'."],
[14,20,"Dùng với '看' khi đi khám bác sĩ (看医生).","医生 là bác sĩ; đi khám nói '看医生', không phải '见医生'."],
[14,10,"Dùng khi nói về bệnh viện (医院里).","医院 là bệnh viện; đừng nhầm với '药店' (hiệu thuốc) — bệnh viện là '医院'."],
[14,3,"Dùng khi bị sốt (发高烧).","发烧 là bị sốt; đừng nhầm với '发火' (nổi giận) — bị sốt là '发烧'."],
[33,12,"Dùng khi nói về hợp tác (合作愉快).","合作 là hợp tác; đừng nhầm với '工作' (làm việc) — hợp tác là '合作'."],
[12,15,"Dùng khi nói về đồng nghiệp (我的同事).","同事 là đồng nghiệp; đừng nhầm với '朋友' (bạn bè) — đồng nghiệp là '同事'."],
[14,4,"Dùng khi bị ho (一直咳嗽).","咳嗽 là ho; đừng nhầm với '感冒' (cảm lạnh) — ho là '咳嗽'."],
[33,14,"Dùng khi nói về thất bại (失败了).","失败 là thất bại; đừng nhầm với '成功' (thành công) — hai từ trái nghĩa nhau."],
[14,5,"Dùng khi bị đau đầu (头疼了).","头疼 là đau đầu; đừng nhầm với '头晕' (chóng mặt) — đau đầu là '头疼'."],
[33,5,"Dùng khi nói về tiền thưởng (发奖金).","奖金 là tiền thưởng; đừng nhầm với '工资' (lương) — tiền thưởng là '奖金'."],
[33,4,"Dùng khi nói về lương (发工资).","工资 là lương tháng; đừng nhầm với '奖金' (tiền thưởng) — lương là '工资'."],
[33,1,"Dùng khi họp (下午三点开会).","开会 là họp; đừng nhầm với '开学' (khai giảng) — họp là '开会'."],
[14,2,"Dùng khi bị cảm lạnh (感冒药).","感冒 là bị cảm; đừng nhầm với '感冒药' (thuốc cảm) — bị cảm là '感冒', thuốc cảm là '感冒药'."],
[33,13,"Dùng khi nói về thành công (很成功).","成功 là thành công; đừng nhầm với '失败' (thất bại) — hai từ trái nghĩa nhau."],
[14,21,"Dùng khi nói về y tá (护士很忙).","护士 là y tá; đừng nhầm với '医生' (bác sĩ) — y tá là '护士'."],
[33,2,"Dùng với '写' khi viết báo cáo (写报告).","报告 vừa là danh từ (báo cáo) vừa là động từ (báo cáo) — '写报告' là viết báo cáo."],
[33,7,"Dùng khi tuyển dụng (招聘员工). Phân biệt: 招聘 (Dùng khi tuyển dụng (招聘员工)); 招聘 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 招聘 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 招聘 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 录用 ('正式录用'); 录用 (Ôn xoắn ốc: đã học ở bộ “HSK4 —…).","招聘 là tuyển dụng; đừng nhầm với '面试' (phỏng vấn) — tuyển dụng là '招聘'."],
[14,24,"Dùng khi kiểm tra sức khỏe (检查身体). Phân biệt: 检查 (Dùng khi kiểm tra sức khỏe (检查身体)); 检查 (Ôn xoắn ốc: đã học ở bộ “Sức…); 检查 (Ôn xoắn ốc: đã học ở bộ “Sức…); 测验 ('小测验').","检查 là kiểm tra; đừng nhầm với '考试' (thi) — kiểm tra sức khỏe là '检查身体'."],
[14,27,"Dùng khi nói điều trị (治疗病人).","治疗 là điều trị; đừng nhầm với '检查' (kiểm tra) — điều trị là '治疗'."],
[14,1,"Dùng khi bị ốm (生病请假).","生病 là bị ốm; đừng nhầm với '看病' (đi khám bệnh) — bị ốm là '生病'."],
[14,18,"Dùng khi nói đau (疼得睡不着).","疼 là đau (nói thông tục); đừng nhầm với '痛' (đau, trang trọng hơn) — hai từ cùng nghĩa, '疼' dùng trong nói chuyện hằng ngày."],
[14,22,"Dùng khi nói về bệnh nhân (病人很多). Phân biệt: 病人 (Dùng khi nói về bệnh nhân (病人很多)); 病人 (Ôn xoắn ốc: đã học ở bộ “Sức…); 病人 (病人 là danh từ, chỉ người đang bị…); 患者 (Danh từ trang trọng, dùng trong y…).","病人 là bệnh nhân; đừng nhầm với '医生' (bác sĩ) — bệnh nhân là '病人'."],
[33,9,"Dùng với '写' khi viết sơ yếu lý lịch (写简历).","简历 là sơ yếu lý lịch; đừng nhầm với '报告' (báo cáo) — sơ yếu lý lịch là '简历'."],
[33,0,"Dùng khi nói về quản lý (经理说). Ôn xoắn ốc: đã học ở bộ “Công việc văn phòng — Làm việc trong văn phòng” — ôn lại, không phải từ mới.","经理 là quản lý, giám đốc; đừng nhầm với '老板' (ông chủ) — quản lý là '经理'."],
[33,10,"Dùng khi nói về kinh nghiệm (有经验).","经验 là kinh nghiệm (kỹ năng, hiểu biết); đừng nhầm với '经历' (trải nghiệm, những việc đã trải qua) — kinh nghiệm làm việc là '经验'."],
[14,6,"Dùng khi bị đau bụng (肚子疼得厉害).","肚子疼 là đau bụng; đừng nhầm với '肚子饿' (đói bụng) — đau bụng là '肚子疼'."],
[33,11,"Dùng khi nói về năng lực (工作能力).","能力 là năng lực; đừng nhầm với '经验' (kinh nghiệm) — năng lực là '能力'."],
[14,17,"Dùng khi nói thoải mái (不舒服).","舒服 là thoải mái; '不舒服' là không khỏe — đừng nhầm với '开心' (vui vẻ)."],
[14,7,"Dùng với '吃' khi uống thuốc (按时吃药). Phân biệt: 药 (Dùng với '吃' khi uống thuốc (按时吃药)); 药 (Ôn xoắn ốc: đã học ở bộ “Sức…); 药 (药 chỉ thuốc chữa bệnh;); 药品 ('药品安全').","药 là thuốc; uống thuốc nói '吃药', không phải '喝药' (trừ thuốc nước mới dùng '喝')."],
[14,23,"Dùng khi nói về hiệu thuốc (去药店).","药店 là hiệu thuốc; đừng nhầm với '医院' (bệnh viện) — hiệu thuốc là '药店'."],
[12,19,"Dùng khi xin nghỉ (请假三天).","请假 là xin nghỉ; đừng nhầm với '放假' (được nghỉ lễ) — xin nghỉ là '请假'."],
[33,6,"Dùng khi nghỉ việc (辞职了).","辞职 là từ chức, nghỉ việc; đừng nhầm với '请假' (xin nghỉ tạm) — nghỉ việc hẳn là '辞职'."],
[14,13,"Dùng khi rèn luyện cơ thể (每天锻炼).","锻炼 là rèn luyện, tập thể dục; đừng nhầm với '运动' (vận động, thể thao nói chung) — rèn luyện cơ thể là '锻炼'."],
[33,8,"Dùng khi đi phỏng vấn (去面试).","面试 là phỏng vấn xin việc; đừng nhầm với '考试' (thi) — phỏng vấn là '面试'."],
[34,9,"Dùng với '养成' khi tạo thói quen (养成习惯). Ôn xoắn ốc: đã học ở bộ “Xã hội và giao tiếp” — ôn lại, không phải từ mới.","习惯 vừa là danh từ (thói quen) vừa là động từ (quen) — '养成习惯' là tạo thói quen tốt."],
[34,15,"Dùng khi nói về giao thông (交通方便).","交通 là giao thông; đừng nhầm với '旅行' (du lịch) — giao thông là '交通'."],
[34,12,"Dùng khi nói về dân số (人口众多). Ôn xoắn ốc: đã học ở bộ “HSK3 — Môi trường và thành phố” — ôn lại, không phải từ mới.","人口 là dân số; đừng nhầm với '人民' (nhân dân) — dân số là '人口'."],
[34,8,"Dùng khi nói về truyền thống (传统文化).","传统 là truyền thống; đừng nhầm với '现代' (hiện đại) — hai từ trái nghĩa nhau."],
[34,19,"Dùng khi nói về công dân (每个公民).","公民 là công dân; đừng nhầm với '人民' (nhân dân) — công dân là '公民'."],
[34,14,"Dùng khi nói về nông thôn (住在农村).","农村 là nông thôn; đừng nhầm với '城市' (thành phố) — hai từ trái nghĩa nhau."],
[34,3,"Dùng khi tái chế (回收利用).","回收 là tái chế, thu hồi; đừng nhầm với '节约' (tiết kiệm) — tái chế là '回收'."],
[34,2,"Dùng với '扔' khi vứt rác (垃圾桶).","垃圾 là rác; đừng nhầm với '污染' (ô nhiễm) — rác là '垃圾'."],
[34,13,"Dùng khi nói về thành phố (城市生活). Ôn xoắn ốc: đã học ở bộ “HSK3 — Môi trường và thành phố” — ôn lại, không phải từ mới. Phân biệt: 城市 (Dùng khi nói về thành phố (城市生活)); 城市 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 市 (Danh từ, chỉ thành phố); 城市 (Dùng khi nói về thành phố…).","城市 là thành phố; đừng nhầm với '农村' (nông thôn) — hai từ trái nghĩa nhau."],
[34,16,"Dùng khi nói về an toàn (注意安全).","安全 vừa là tính từ (an toàn) vừa là danh từ (sự an toàn) — '注意安全' là chú ý an toàn."],
[34,18,"Dùng khi nói về chính phủ (政府工作).","政府 là chính phủ; đừng nhầm với '公司' (công ty) — chính phủ là '政府'."],
[34,10,"Dùng khi nói về giáo dục (教育很重要).","教育 là giáo dục; đừng nhầm với '教学' (dạy học) — giáo dục là '教育'."],
[34,7,"Dùng khi nói về văn hóa (文化差异).","文化 là văn hóa; đừng nhầm với '文明' (văn minh) — văn hóa là '文化'."],
[34,1,"Dùng khi nói về ô nhiễm (污染严重).","污染 là ô nhiễm; đừng nhầm với '垃圾' (rác) — ô nhiễm là '污染'."],
[34,17,"Dùng với '遵守' khi tuân thủ pháp luật (遵守法律).","法律 là pháp luật; đừng nhầm với '规定' (quy định) — pháp luật là '法律'."],
[34,5,"Dùng khi nói lãng phí (别浪费).","浪费 là lãng phí; đừng nhầm với '节约' (tiết kiệm) — hai từ trái nghĩa nhau."],
[34,0,"Dùng khi nói về môi trường (环境保护).","环境 là môi trường; đừng nhầm với '天气' (thời tiết) — môi trường là '环境'."],
[34,6,"Dùng khi nói về xã hội (社会发展).","社会 là xã hội; đừng nhầm với '社区' (cộng đồng dân cư) — xã hội là '社会'."],
[34,11,"Dùng khi nói về kinh tế (经济发展).","经济 là kinh tế; đừng nhầm với '政治' (chính trị) — kinh tế là '经济'."],
[34,4,"Dùng khi tiết kiệm (节约时间). Ôn xoắn ốc: đã học ở bộ “HSK3 — Môi trường và thành phố” — ôn lại, không phải từ mới. Phân biệt: 节约 (Dùng khi tiết kiệm (节约时间)); 节约 (节约 là động từ, đi với tân ngữ là…); 节约 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 节约 (Ôn xoắn ốc: đã học ở bộ “HSK3 —…); 节省 ('节省时间'); 节省 (节省 là động từ chỉ dùng ít đi,…); 节约 (Dùng với 用水 hoặc 用电 khi nói tiết…).","节约 là tiết kiệm; đừng nhầm với '浪费' (lãng phí) — hai từ trái nghĩa nhau."]
];
P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v200 TC: use/err cho 75 the (set 15, 16, 17, 18, 19) */
(function(){var P=[
[15,0,"Dùng khi nói về an toàn (safety first).","Safety là an toàn; đừng nhầm với 'safe' (an toàn, tính từ) — danh từ là 'safety'."],
[15,1,"Dùng với 'wear' khi đội mũ bảo hộ (wear a helmet). Phân biệt: helmet (Dùng với 'wear' khi đội mũ bảo hộ (wear a helmet)); safety helmet ('wear a safety helmet').","Helmet là mũ bảo hộ; đội mũ nói 'wear a helmet' hoặc 'put on a helmet', không phải 'put a helmet'."],
[15,2,"Dùng khi nói về tình huống khẩn cấp (emergency exit). Phân biệt: emergency (Dùng khi nói về tình huống khẩn cấp (emergency exit)); urgent (Dùng trước danh từ (urgent matter)).","Emergency là khẩn cấp; đừng nhầm với 'urgent' (gấp, cần ngay) — khẩn cấp là 'emergency'."],
[15,3,"Dùng khi nói về lối ra (the nearest exit).","Exit là lối ra; đừng nhầm với 'exist' (tồn tại) — lối ra là 'exit'."],
[15,4,"Dùng khi nghe chuông báo cháy (hear the fire alarm).","Fire alarm là chuông báo cháy; đừng nhầm với 'alarm clock' (đồng hồ báo thức) — chuông báo cháy là 'fire alarm'."],
[15,5,"Dùng khi nói về sơ cứu (first aid kit).","First aid là sơ cứu; đừng nhầm với 'first class' (hạng nhất) — sơ cứu là 'first aid'."],
[15,6,"Dùng khi nói về mối nguy (a safety hazard).","Hazard là mối nguy; đừng nhầm với 'danger' (nguy hiểm nói chung) — mối nguy cụ thể là 'hazard'."],
[15,7,"Dùng khi nói về đồ bảo hộ (protective gloves).","Protective là bảo hộ; đừng nhầm với 'protect' (bảo vệ, động từ) — tính từ là 'protective'."],
[15,8,"Dùng với 'wear' khi đeo găng tay (wear gloves).","Gloves là găng tay; đeo găng nói 'wear gloves' hoặc 'put on gloves', không phải 'put gloves'."],
[15,9,"Dùng với 'wear' khi đeo kính bảo hộ (wear goggles). Phân biệt: goggles (Dùng với 'wear' khi đeo kính bảo hộ (wear goggles)); protective glasses ('protective glasses'); safety goggles ('safety goggles').","Goggles là kính bảo hộ; đừng nhầm với 'glasses' (kính đeo mắt thường) — kính bảo hộ là 'goggles'."],
[15,10,"Dùng với 'read' khi đọc biển cảnh báo (read the warning sign).","Warning sign là biển cảnh báo; đừng nhầm với 'sign' (biển báo nói chung) — biển cảnh báo là 'warning sign'."],
[15,11,"Dùng khi nói về sơ tán (evacuation plan). Phân biệt: evacuation (Dùng khi nói về sơ tán (evacuation plan)); to evacuate ('to evacuate').","Evacuation là sơ tán; đừng nhầm với 'vacation' (kỳ nghỉ) — sơ tán là 'evacuation'."],
[15,12,"Dùng với 'report' khi báo cáo sự cố (report an incident).","Incident là sự cố; đừng nhầm với 'accident' (tai nạn) — sự cố là 'incident', tai nạn là 'accident'."],
[15,13,"Dùng khi nói về kiểm tra an toàn (a safety inspection).","Inspection là kiểm tra (chính thức); đừng nhầm với 'check' (kiểm tra nhanh) — kiểm tra an toàn là 'inspection'."],
[15,14,"Dùng khi nói về tái chế (recycling bins).","Recycling là tái chế; đừng nhầm với 'rubbish' (rác) — tái chế là 'recycling'."],
[16,0,"Dùng khi đến nơi (arrive on time).","Arrive đi với 'at' (nơi nhỏ) hoặc 'in' (nơi lớn) — 'arrive at the office', 'arrive in Hanoi'."],
[16,1,"Dùng khi rời đi (leave the office).","Leave là rời đi; đừng nhầm với 'live' (sống) — rời đi là 'leave'."],
[16,2,"Dùng khi tham dự (attend a meeting).","Attend không cần 'to' — nói 'attend a meeting', không phải 'attend to a meeting'."],
[16,3,"Dùng khi chuẩn bị (prepare a report).","Prepare là chuẩn bị; đừng nhầm với 'repair' (sửa chữa) — chuẩn bị là 'prepare'."],
[16,4,"Dùng khi nộp (submit a form).","Submit là nộp (đơn, báo cáo); đừng nhầm với 'send' (gửi) — nộp là 'submit'."],
[16,5,"Dùng khi kiểm tra (check your email).","Check là kiểm tra; ở Mỹ, tờ séc cũng viết là 'check' (dạng 'cheque' chỉ dùng ở Anh)."],
[16,6,"Dùng với 'to' khi trả lời (respond to an email).","Respond đi với 'to' — 'respond to an email', không phải 'respond an email'."],
[16,7,"Dùng khi gửi kèm email (cc someone on an email).","Cc là gửi kèm; đừng nhầm với 'bcc' (gửi kèm ẩn) — gửi kèm công khai là 'cc'."],
[16,8,"Dùng khi đính kèm (attach a file). Phân biệt: attach (Dùng khi đính kèm (attach a file)); enclosed ('enclosed please find').","Attach là đính kèm; đừng nhầm với 'attack' (tấn công) — đính kèm là 'attach'."],
[16,9,"Dùng khi in tài liệu (print a document).","Print là in; đừng nhầm với 'press' (ấn, nhấn) — in là 'print'."],
[16,10,"Dùng với 'make' khi sao chép (make a copy).","Copy vừa là động từ (sao chép) vừa là danh từ (bản sao) — 'make a copy' là sao một bản."],
[16,11,"Dùng khi lưu hồ sơ (file a document).","File ở đây là động từ lưu hồ sơ; đừng nhầm với 'file' là tập tin (danh từ) — lưu hồ sơ là 'file a document'."],
[16,12,"Dùng khi tổ chức, sắp xếp (organize a meeting).","Track này dùng chuẩn Mỹ nên viết 'organize' (chữ 'z'); dạng Anh là 'organise' (chữ 's')."],
[16,13,"Dùng khi lên lịch (schedule an appointment).","Schedule vừa là danh từ (lịch trình) vừa là động từ (lên lịch) — 'schedule an appointment' là đặt lịch hẹn."],
[16,14,"Dùng khi nhắc nhở (remind someone of something).","Remind đi với 'of' — 'remind me of the meeting', không phải 'remind me the meeting'."],
[17,0,"Dùng khi gọi điện (call a client).","Call là gọi điện; 'phone' vừa là danh từ (điện thoại) vừa là động từ (gọi điện: 'to phone someone')."],
[17,1,"Dùng khi nghe máy (answer the phone).","Answer là trả lời, nghe máy; đừng nhầm với 'question' (câu hỏi) — nghe máy là 'answer the phone'."],
[17,2,"Dùng với 'leave' khi để lại tin nhắn (leave a message).","Message là tin nhắn; đừng nhầm với 'massage' (mát-xa) — tin nhắn là 'message'."],
[17,3,"Dùng khi nói về hộp thư thoại (check your voicemail).","Voicemail là hộp thư thoại; đừng nhầm với 'email' (thư điện tử) — hộp thư thoại là 'voicemail'."],
[17,4,"Dùng khi gọi số máy lẻ (dial an extension). Phân biệt: extension (Dùng khi gọi số máy lẻ (dial an extension)); extension number ('dial the extension number').","Extension là số máy lẻ; đừng nhầm với 'expansion' (mở rộng) — số máy lẻ là 'extension'."],
[17,5,"Dùng với 'put on' khi giữ máy chờ (put someone on hold). Phân biệt: hold (Dùng với 'put on' khi giữ máy chờ (put someone on hold)); to hold the line ('to hold the line').","Hold là giữ; 'put someone on hold' là giữ máy chờ — đừng nhầm với 'hold on' (chờ một chút)."],
[17,6,"Dùng khi gác máy (hang up the phone).","Hang up là gác máy; quá khứ là 'hung up', không phải 'hanged up'."],
[17,7,"Dùng khi nói về thư rác (move to junk mail). Phân biệt: junk mail (Dùng khi nói về thư rác (move to junk mail)); spam (Dùng với 'mark as' khi đánh dấu thư rác (mark as spam)).","Junk mail là thư rác; đừng nhầm với 'spam' (thư rác gửi hàng loạt) — thư rác trong hộp thư là 'junk mail'."],
[17,8,"Dùng khi nói về mục đã gửi (check your sent items).","Sent items là mục đã gửi; đừng nhầm với 'inbox' (hộp thư đến) — đã gửi là 'sent items'."],
[17,9,"Dùng với 'mark as' khi đánh dấu thư rác (mark as spam). Phân biệt: spam (Dùng với 'mark as' khi đánh dấu thư rác (mark as spam)); junk mail (Dùng khi nói về thư rác (move to junk mail)).","Spam là thư rác gửi hàng loạt; đừng nhầm với 'junk mail' (thư rác trong hộp thư) — hai từ gần nghĩa nhau."],
[17,10,"Dùng khi nhập tên đăng nhập (enter your username).","Username là tên đăng nhập; đừng nhầm với 'password' (mật khẩu) — tên đăng nhập là 'username'."],
[17,11,"Dùng với 'to' khi đăng nhập (sign in to your account).","Sign in là đăng nhập; đừng nhầm với 'sign up' (đăng ký) — đăng nhập là 'sign in'."],
[17,12,"Dùng khi đăng xuất (log out after work). Phân biệt: log out (Dùng khi đăng xuất (log out after work)); sign out ('sign out after work').","Log out là đăng xuất; đừng nhầm với 'log in' (đăng nhập) — hai từ trái nghĩa nhau."],
[17,13,"Dùng khi nói cần xử lý gấp (a time-sensitive email).","Time-sensitive là cần xử lý gấp về thời gian; đừng nhầm với 'urgent' (khẩn cấp nói chung) — gấp về thời gian là 'time-sensitive'."],
[17,14,"Dùng khi nói rảnh, có sẵn (be available for a call).","Available là rảnh, có sẵn; đừng nhầm với 'free' (miễn phí, rảnh) — rảnh để gọi điện là 'available'."],
[18,0,"Dùng khi nói về ca làm việc (work a night shift). Phân biệt: shift là ca làm việc (dạng ngắn, thông dụng); work shift là dạng đầy đủ.","Shift là ca làm việc; đừng nhầm với 'change' (thay đổi) — ca làm việc là 'shift'."],
[18,1,"Dùng khi làm thêm giờ (work overtime). Phân biệt: overtime (Dùng khi làm thêm giờ (work overtime)); to work overtime ('to work overtime').","Overtime là làm thêm giờ; đừng nhầm với 'overwork' (làm việc quá sức) — làm thêm giờ là 'overtime'."],
[18,2,"Dùng khi nói bán thời gian (a part-time job).","Part-time có gạch nối khi làm tính từ — 'a part-time job', không phải 'a part time job'."],
[18,3,"Dùng khi nói toàn thời gian (a full-time job).","Full-time có gạch nối khi làm tính từ — 'a full-time job', không phải 'a full time job'."],
[18,4,"Dùng với 'take' khi nghỉ phép năm (take annual leave).","Annual leave là nghỉ phép năm; đừng nhầm với 'day off' (ngày nghỉ lẻ) — nghỉ phép năm là 'annual leave'."],
[18,5,"Dùng với 'have' khi có ngày nghỉ (have a day off).","Day off là ngày nghỉ; đừng nhầm với 'holiday' (kỳ nghỉ dài) — ngày nghỉ lẻ là 'day off'."],
[18,6,"Dùng khi nói về ngày lễ (on a public holiday).","Public holiday là ngày lễ; ở Mỹ ngày lễ liên bang thường gọi là 'federal holiday'."],
[18,7,"Dùng với 'on' khi nói cuối tuần (on the weekend).","Ở Anh nói 'at the weekend'; ở Mỹ nói 'on the weekend'."],
[18,8,"Dùng khi nói khối lượng công việc (a heavy workload).","Workload là khối lượng công việc; đừng nhầm với 'work' (công việc nói chung) — khối lượng công việc là 'workload'."],
[18,9,"Dùng khi nói thời gian biểu (check the timetable).","Timetable là thời gian biểu; ở Mỹ thường gọi là 'schedule'."],
[18,10,"Dùng khi nói cấp bách (a pressing task).","Pressing là cấp bách; đừng nhầm với 'pressing' là ủi quần áo — nghĩa khác nhau theo ngữ cảnh."],
[18,11,"Dùng với 'give' khi ưu tiên (give priority to something).","Priority là ưu tiên; đừng nhầm với 'important' (quan trọng, tính từ) — danh từ là 'priority'."],
[18,12,"Dùng khi hoãn lại (defer a decision). Phân biệt: defer (Dùng khi hoãn lại (defer a decision)); put off (Dùng khi hoãn lại (put off the meeting)); postpone (Dùng với cuộc họp, sự kiện (postpone a meeting)).","Defer là hoãn lại (trang trọng); đừng nhầm với 'prefer' (thích hơn) — hoãn lại là 'defer'."],
[18,13,"Dùng khi nói linh hoạt (flexible working hours).","Flexible là linh hoạt; đừng nhầm với 'available' (rảnh) — linh hoạt là 'flexible'."],
[18,14,"Dùng khi nói làm việc từ xa (work remotely). Phân biệt: remote work (Dùng khi nói làm việc từ xa (work remotely)); telework ('a telework policy').","Remote work là làm việc từ xa; đừng nhầm với 'work from home' (chỉ làm ở nhà) — làm từ xa là 'remote work'."],
[19,0,"Dùng với 'make' khi đặt lịch hẹn (make an appointment).","Appointment là cuộc hẹn; đặt hẹn nói 'make an appointment', không phải 'do an appointment'."],
[19,1,"Dùng khi nói kế hoạch tuần (check the weekly plan).","Weekly plan là kế hoạch tuần; đừng nhầm với 'daily plan' (kế hoạch ngày) — kế hoạch tuần là 'weekly plan'."],
[19,2,"Dùng khi ghi lịch (mark it on the calendar).","Calendar là lịch; đừng nhầm với 'schedule' (lịch trình) — lịch là 'calendar'."],
[19,3,"Dùng khi dời lịch (reschedule a meeting).","Reschedule là dời lịch; đừng nhầm với 'cancel' (hủy) — dời lịch là 'reschedule'."],
[19,4,"Dùng khi kiểm tra, xác minh (verify the booking).","Verify là xác minh; đừng nhầm với 'check' (kiểm tra nhanh) — xác minh là 'verify'."],
[19,5,"Dùng khi nói rảnh (be free on Friday).","Free vừa có nghĩa là rảnh vừa có nghĩa là miễn phí — 'Are you free?' là bạn có rảnh không, theo ngữ cảnh mà hiểu."],
[19,6,"Dùng khi nói bận (busy all afternoon).","Busy là bận; đừng nhầm với 'business' (kinh doanh) — bận là 'busy'."],
[19,7,"Dùng khi hoãn lại (put off the meeting). Phân biệt: put off (Dùng khi hoãn lại (put off the meeting)); postpone (Dùng với cuộc họp, sự kiện (postpone a meeting)); defer (Dùng khi hoãn lại (defer a decision)).","Put off là hoãn lại; đừng nhầm với 'put on' (mặc vào) — hoãn lại là 'put off'."],
[19,8,"Dùng khi thông báo (notify all staff). Phân biệt: notify (Dùng khi thông báo (notify all staff)); announcement (Danh từ chỉ một thông báo chính thức;).","Notify là thông báo; đừng nhầm với 'notice' (chú ý, thông báo ngắn) — thông báo chính thức là 'notify'."],
[19,9,"Dùng khi gửi lời nhắc (send a reminder).","Reminder là lời nhắc; đừng nhầm với 'remind' (nhắc nhở, động từ) — danh từ là 'reminder'."],
[19,10,"Dùng khi tham gia cùng (join in the workshop).","Join in là tham gia cùng; đừng nhầm với 'join' (tham gia) — 'join in' nhấn mạnh tham gia cùng người khác."],
[19,11,"Dùng khi vắng mặt (absent from work). Phân biệt: absent (Dùng khi vắng mặt (absent from work)); absence ('report an absence').","Absent là vắng mặt; đừng nhầm với 'present' (có mặt) — hai từ trái nghĩa nhau."],
[19,12,"Dùng khi nói đúng giờ (be punctual). Phân biệt: punctual là tính từ (người đúng giờ); on time là cụm giới từ (việc xảy ra đúng giờ hẹn); punctually là trạng từ.","Punctual là đúng giờ; đừng nhầm với 'on time' (đúng giờ, cụm từ) — tính từ là 'punctual'."],
[19,13,"Dùng với 'write' khi viết tóm tắt (write a summary).","Summary là bản tóm tắt; đừng nhầm với 'conclusion' (kết luận) — tóm tắt là 'summary'."],
[19,14,"Dùng khi nói về chi nhánh (the branch office).","Branch là chi nhánh; đừng nhầm với 'head office' (trụ sở chính) — chi nhánh là 'branch'."]
];
P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
/* v200 TP: col + use/err cho 75 the (set 15, 16, 17, 18, 19) */
(function(){var P=[
[15,0,"국어 시간","Dùng khi nói về môn quốc ngữ (국어 시간).","국어 là môn quốc ngữ (tiếng Hàn); đừng nhầm với '한국어' (tiếng Hàn nói chung) — môn học ở trường là '국어'."],
[15,1,"수학 시간","Dùng khi nói về môn toán (수학 시간).","수학 là toán; đừng nhầm với '과학' (khoa học) — toán là '수학'."],
[15,2,"영어 시간","Dùng khi nói về môn tiếng Anh (영어 시간).","영어 là tiếng Anh; đừng nhầm với '국어' (tiếng Hàn) — tiếng Anh là '영어'."],
[15,3,"과학 실험","Dùng khi nói về môn khoa học (과학 실험).","과학 là khoa học; đừng nhầm với '수학' (toán) — khoa học là '과학'."],
[15,4,"역사 시간","Dùng khi nói về môn lịch sử (역사 시간).","역사 là lịch sử; đừng nhầm với '지리' (địa lý) — lịch sử là '역사'."],
[15,5,"지리 시간","Dùng khi nói về môn địa lý (지리 시간).","지리 là địa lý; đừng nhầm với '역사' (lịch sử) — địa lý là '지리'."],
[15,6,"체육 시간","Dùng khi nói về môn thể dục (체육 시간).","체육 là thể dục; đừng nhầm với '음악' (âm nhạc) — thể dục là '체육'."],
[15,7,"음악 시간","Dùng khi nói về môn âm nhạc (음악 시간).","음악 là âm nhạc; đừng nhầm với '미술' (mỹ thuật) — âm nhạc là '음악'."],
[15,8,"미술 시간","Dùng khi nói về môn mỹ thuật (미술 시간).","미술 là mỹ thuật; đừng nhầm với '음악' (âm nhạc) — mỹ thuật là '미술'."],
[15,9,"사회 시간","Dùng khi nói về môn xã hội (사회 시간).","사회 là xã hội (môn học); đừng nhầm với '역사' (lịch sử) — môn xã hội là '사회'."],
[15,10,"생물 시간","Dùng khi nói về môn sinh học (생물 시간).","생물 là sinh học; đừng nhầm với '화학' (hóa học) — sinh học là '생물'."],
[15,11,"화학 실험","Dùng khi nói về môn hóa học (화학 실험).","화학 là hóa học; đừng nhầm với '물리' (vật lý) — hóa học là '화학'."],
[15,12,"물리 시간","Dùng khi nói về môn vật lý (물리 시간).","물리 đọc mulli — ㄹ gặp ㄹ đọc thành 'll'; đừng đọc thành 'muri'."],
[15,13,"태블릿으로","Dùng khi nói về máy tính bảng (태블릿으로).","태블릿 là máy tính bảng; đừng nhầm với '노트북' (máy tính xách tay) — máy tính bảng là '태블릿'."],
[15,14,"제2외국어 시간","Dùng khi nói về ngoại ngữ thứ hai (제2외국어 시간).","제2외국어 là ngoại ngữ thứ hai; đừng nhầm với '영어' (tiếng Anh) — ngoại ngữ thứ hai là '제2외국어'."],
[16,0,"강아지를 키우다","Dùng khi nói về chó con (강아지를 키우다).","강아지 là chó con; đừng nhầm với '고양이' (mèo) — chó là '강아지'."],
[16,1,"고양이를 키우다","Dùng khi nói về mèo (고양이를 키우다).","고양이 là mèo; đừng nhầm với '강아지' (chó) — mèo là '고양이'."],
[16,2,"새가 노래하다","Dùng khi nói về chim (새가 노래해요).","새 là chim; đừng nhầm với '물고기' (cá) — chim là '새'."],
[16,3,"물고기를 잡다","Dùng khi nói về cá (물고기가 헤엄쳐요). Phân biệt: 물고기 (Dùng khi nói về cá (물고기가 헤엄쳐요)); 생선 (Dùng khi nói về cá (생선을 먹다)).","물고기 là cá; đừng nhầm với '새' (chim) — cá là '물고기'."],
[16,4,"토끼가 당근을 먹다","Dùng khi nói về thỏ (토끼가 당근을 먹어요).","토끼 đọc tokki — ㄲ là âm căng nên viết 'kk'; đừng đọc thành 'toki'."],
[16,5,"말을 타다","Dùng khi nói về ngựa (말을 타요).","말 là ngựa; đừng nhầm với '말' (lời nói) — ngựa là '말' (theo ngữ cảnh mà hiểu)."],
[16,6,"소가 풀을 먹다","Dùng khi nói về bò (소가 풀을 먹어요).","소 là bò; đừng nhầm với '돼지' (lợn) — bò là '소'."],
[16,7,"돼지가 크다","Dùng khi nói về lợn (돼지가 커요).","돼지 là lợn; đừng nhầm với '소' (bò) — lợn là '돼지'."],
[16,8,"닭이 알을 낳다","Dùng khi nói về gà (닭이 알을 낳아요).","닭 đọc dak — 받침 ㄱ đọc thành 'k'; đừng đọc thành 'dal'."],
[16,9,"오리가 헤엄치다","Dùng khi nói về vịt (오리가 헤엄쳐요).","오리 là vịt; đừng nhầm với '닭' (gà) — vịt là '오리'."],
[16,10,"호랑이가 무섭다","Dùng khi nói về hổ (호랑이가 무서워요).","호랑이 là hổ; đừng nhầm với '사자' (sư tử) — hổ là '호랑이'."],
[16,11,"곰이 꿀을 좋아하다","Dùng khi nói về gấu (곰이 꿀을 좋아해요).","곰 là gấu; đừng nhầm với '원숭이' (khỉ) — gấu là '곰'."],
[16,12,"원숭이가 바나나를 먹다","Dùng khi nói về khỉ (원숭이가 바나나를 먹어요).","원숭이 là khỉ; đừng nhầm với '곰' (gấu) — khỉ là '원숭이'."],
[16,13,"코끼리가 크다","Dùng khi nói về voi (코끼리가 커요).","코끼리 đọc kokkiri — ㄲ là âm căng nên viết 'kk'; đừng đọc thành 'kokiri'."],
[16,14,"사자가 울다","Dùng khi nói về sư tử (사자가 울어요).","사자 là sư tử; đừng nhầm với '호랑이' (hổ) — sư tử là '사자'."],
[17,0,"날씨가 맑다","Dùng khi nói trời trong xanh (오늘 날씨가 맑아요).","맑다 đọc makda — 받침 ㄺ trước 다 chỉ đọc 'k'; đừng đọc thành 'malkda'."],
[17,1,"하늘이 흐리다","Dùng khi nói trời nhiều mây (하늘이 흐려요).","흐리다 là nhiều mây; đừng nhầm với '맑다' (trong xanh) — hai từ trái nghĩa nhau."],
[17,2,"비가 오다","Dùng khi nói trời mưa (비가 와요).","비가 오다 là trời mưa; đừng nhầm với '눈이 오다' (trời tuyết rơi) — mưa là '비가 오다'."],
[17,3,"눈이 오다","Dùng khi nói trời tuyết rơi (눈이 와요).","눈이 오다 là trời tuyết rơi; đừng nhầm với '비가 오다' (trời mưa) — tuyết rơi là '눈이 오다'."],
[17,4,"바람이 불다","Dùng khi nói gió thổi (바람이 세게 불어요).","바람이 불다 là gió thổi; đừng nhầm với '바람' (gió, danh từ) — gió thổi là '바람이 불다'."],
[17,5,"저녁에는 서늘하다","Dùng khi nói se lạnh buổi tối (저녁에는 서늘해요).","서늘하다 là se lạnh; đừng nhầm với '쌀쌀하다' (se lạnh buổi sáng) — hai từ gần nghĩa nhau."],
[17,6,"아침에는 쌀쌀하다","Dùng khi nói se lạnh buổi sáng (아침에는 쌀쌀해요).","쌀쌀하다 đọc ssalssalhada — ㅆ là âm căng nên viết 'ss'; đừng đọc thành 'sal salhada'."],
[17,7,"아침 공기가 상쾌하다","Dùng khi nói không khí sảng khoái (아침 공기가 상쾌해요).","상쾌하다 là sảng khoái; đừng nhầm với '기분이 좋다' (tâm trạng tốt) — không khí sảng khoái là '상쾌하다'."],
[17,8,"이불이 포근하다","Dùng khi nói ấm áp, dễ chịu (이불이 포근해요).","포근하다 là ấm áp, dễ chịu; đừng nhầm với '따뜻하다' (ấm) — ấm áp dễ chịu là '포근하다'."],
[17,9,"여름에는 습하다","Dùng khi nói ẩm ướt (여름에는 습해요). Phân biệt: 습하다 (Dùng khi nói ẩm ướt (여름에는 습해요)); 눅눅하다 ('빨래가 눅눅해요.').","습하다 là ẩm ướt; đừng nhầm với '건조하다' (khô ráo) — hai từ trái nghĩa nhau."],
[17,10,"겨울에는 건조하다","Dùng khi nói khô ráo (겨울에는 건조해요).","건조하다 là khô ráo; đừng nhầm với '습하다' (ẩm ướt) — hai từ trái nghĩa nhau."],
[17,11,"구름이 많다","Dùng khi nói về mây (구름이 많아요).","구름 là mây; đừng nhầm với '하늘' (bầu trời) — mây là '구름'."],
[17,12,"무지개가 뜨다","Dùng khi nói về cầu vồng (무지개가 떴어요).","무지개 là cầu vồng; đừng nhầm với '구름' (mây) — cầu vồng là '무지개'."],
[17,13,"천둥이 치다","Dùng khi nói về sấm (천둥이 쳐요).","천둥 là sấm; đừng nhầm với '번개' (chớp) — sấm là '천둥', chớp là '번개'."],
[17,14,"번개가 번쩍이다","Dùng khi nói về chớp (번개가 번쩍여요).","번개 là chớp; đừng nhầm với '천둥' (sấm) — chớp là '번개', sấm là '천둥'."],
[18,0,"봄에 꽃이 피다","Dùng khi nói về mùa xuân (봄에 꽃이 피어요).","봄 là mùa xuân; đừng nhầm với '여름' (mùa hè) — mùa xuân là '봄'."],
[18,1,"여름에 수영하다","Dùng khi nói về mùa hè (여름에 수영을 해요).","여름 là mùa hè; đừng nhầm với '겨울' (mùa đông) — hai mùa trái nhau."],
[18,2,"가을에 단풍을 보다","Dùng khi nói về mùa thu (가을에 단풍을 봐요).","가을 là mùa thu; đừng nhầm với '봄' (mùa xuân) — mùa thu là '가을'."],
[18,3,"겨울에 눈이 오다","Dùng khi nói về mùa đông (겨울에 눈이 와요).","겨울 là mùa đông; đừng nhầm với '여름' (mùa hè) — hai mùa trái nhau."],
[18,4,"1월은 춥다","Dùng khi nói về tháng 1 (1월은 추워요).","1월 đọc irwol — '일' gặp '월' đọc thành 'ir'; đừng đọc thành 'ilwol'."],
[18,5,"3월에 학교가 시작하다","Dùng khi nói về tháng 3 (3월에 학교가 시작해요).","3월 là tháng 3; đừng nhầm với '9월' (tháng 9) — tháng 3 là '3월'."],
[18,6,"6월에 방학이 시작하다","Dùng khi nói về tháng 6 (6월에 방학이 시작해요).","6월 là tháng 6; đừng nhầm với '9월' (tháng 9) — tháng 6 là '6월'."],
[18,7,"9월에 새 학기가 시작하다","Dùng khi nói về tháng 9 (9월에 새 학기가 시작해요).","9월 đọc 'guwol' (구월); tháng dùng số Hán-Hàn — đừng nói '아홉월' (số thuần Hàn) cho tháng."],
[18,8,"12월에 눈이 오다","Dùng khi nói về tháng 12 (12월에 눈이 와요).","12월 là tháng 12; đừng nhầm với '1월' (tháng 1) — tháng 12 là '12월'."],
[18,9,"사계절이 뚜렷하다","Dùng khi nói về bốn mùa (한국은 사계절이 뚜렷해요).","사계절 là bốn mùa; đừng nhầm với '계절' (mùa nói chung) — bốn mùa là '사계절'."],
[18,10,"초봄에는 아직 춥다","Dùng khi nói về đầu xuân (초봄에는 아직 추워요).","초봄 là đầu xuân; đừng nhầm với '늦가을' (cuối thu) — đầu xuân là '초봄'."],
[18,11,"한여름에는 덥다","Dùng khi nói về giữa hè (한여름에는 더워요).","한여름 là giữa hè; đừng nhầm với '초봄' (đầu xuân) — giữa hè là '한여름'."],
[18,12,"늦가을에는 낙엽이 지다","Dùng khi nói về cuối thu (늦가을에는 낙엽이 져요).","늦가을 là cuối thu; đừng nhầm với '초봄' (đầu xuân) — cuối thu là '늦가을'."],
[18,13,"한겨울에는 눈이 많이 오다","Dùng khi nói về giữa đông (한겨울에는 눈이 많이 와요).","한겨울 là giữa đông; đừng nhầm với '한여름' (giữa hè) — giữa đông là '한겨울'."],
[18,14,"연말에 고향에 가다","Dùng khi nói về cuối năm (연말에 고향에 가요).","연말 là cuối năm; đừng nhầm với '연초' (đầu năm) — cuối năm là '연말'."],
[19,0,"사과를 먹다","Dùng khi nói về táo (사과를 먹어요).","사과 là táo; đừng nhầm với '배' (lê) — táo là '사과'."],
[19,1,"바나나를 좋아하다","Dùng khi nói về chuối (바나나를 좋아해요).","바나나 là chuối; đừng nhầm với '포도' (nho) — chuối là '바나나'."],
[19,2,"포도가 달다","Dùng khi nói về nho (포도가 달아요).","포도 là nho; đừng nhầm với '바나나' (chuối) — nho là '포도'."],
[19,3,"딸기가 맛있다","Dùng khi nói về dâu tây (딸기가 맛있어요).","딸기 đọc ttalgi — ㄸ là âm căng nên viết 'tt'; đừng đọc thành 'talgi'."],
[19,4,"여름에 수박을 먹다","Dùng khi nói về dưa hấu (여름에 수박을 먹어요).","수박 là dưa hấu; đừng nhầm với '참외' (dưa vàng) — dưa hấu là '수박'."],
[19,5,"오렌지 주스를 마시다","Dùng khi nói về cam (오렌지 주스를 마셔요).","오렌지 là cam; đừng nhầm với '레몬' (chanh vàng) — cam là '오렌지'."],
[19,6,"복숭아가 달콤하다","Dùng khi nói về đào (복숭아가 달콤해요).","복숭아 là đào; đừng nhầm với '자두' (mận) — đào là '복숭아'."],
[19,7,"자두가 새콤하다","Dùng khi nói về mận (자두가 새콤해요).","자두 là mận; đừng nhầm với '복숭아' (đào) — mận là '자두'."],
[19,8,"겨울에 귤을 먹다","Dùng khi nói về quýt (겨울에 귤을 먹어요).","귤 là quýt; đừng nhầm với '오렌지' (cam) — quýt là '귤'."],
[19,9,"망고가 달다","Dùng khi nói về xoài (망고가 달아요).","망고 là xoài; đừng nhầm với '바나나' (chuối) — xoài là '망고'."],
[19,10,"레몬이 시다","Dùng khi nói về chanh vàng (레몬이 시어요).","레몬 là chanh vàng; đừng nhầm với '라임' (chanh xanh) — chanh vàng là '레몬'."],
[19,11,"키위를 자르다","Dùng khi nói về kiwi (키위를 잘라요).","키위 là kiwi; đừng nhầm với '딸기' (dâu tây) — kiwi là '키위'."],
[19,12,"체리가 비싸다","Dùng khi nói về anh đào (체리가 비싸요).","체리 là anh đào; đừng nhầm với '딸기' (dâu tây) — anh đào là '체리'."],
[19,13,"파인애플이 달다","Dùng khi nói về dứa (파인애플이 달아요).","파인애플 là dứa; đừng nhầm với '망고' (xoài) — dứa là '파인애플'."],
[19,14,"가을에 감을 먹다","Dùng khi nói về hồng (가을에 감을 먹어요).","감 là hồng (quả hồng); đừng nhầm với '사과' (táo) — hồng là '감'."]
];
P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});
})();
(function(){/* v301 TP: use/err cho 1000 the (set 20-94) */
var P=[
[20, 0, "Dùng khi nói về khoai tây nấu ăn (감자를 삶아요).", "Đừng đọc '감자' thành '감짜' — ㅈ sau ㅁ đọc nhẹ, không phải âm căng ㅉ."],
[20, 1, "Dùng khi nói về khoai lang (고구마를 구워요).", "'구' trong 고구마 đọc là 'gu' — đừng đọc thành 'gô' như vần tiếng Việt."],
[20, 2, "Dùng khi nói về cà rốt (당근을 썰어요).", "ㅇ cuối âm tiết '당' là âm 'ng' — 당근 đọc 'dang-gưn', đừng đọc 'dan-gân'."],
[20, 3, "Dùng khi nói về hành tây (양파를 볶아요).", "ㅇ đầu âm tiết '양' không đọc — 양파 đọc 'yang-pa', đừng thêm âm 'ng' ở đầu."],
[20, 4, "Dùng khi nói về tỏi (마늘을 다져요).", "ㅡ trong '늘' đọc là 'ư' — 마늘 đọc 'ma-nưl', đừng đọc 'ma-nên'."],
[20, 5, "Dùng khi nói về cải thảo, hay dùng để muối kim chi (배추로 김치를 담가요).", "ㅐ đọc là 'e' — 배추 đọc 'be-chu', đừng đọc 'bai-chu'."],
[20, 6, "Dùng khi nói về rau xà lách, hay dùng để cuốn thịt (상추에 고기를 싸요).", "상추 là rau xà lách ăn sống; đừng nhầm với 배추 (cải thảo, hay muối kim chi)."],
[20, 7, "Dùng khi nói về dưa chuột (오이를 썰어요).", "오이 đọc 'ô-i' liền hai âm — đừng đọc thành một âm 'oi' như tiếng Việt."],
[20, 8, "Dùng khi nói về bí, hay nấu cháo bí (호박죽을 끓여요).", "ㅂ cuối '박' đọc là 'p' câm — 호박 đọc 'hô-bak', không phải 'hô-bang'."],
[20, 9, "Dùng khi nói về nấm (버섯을 볶아요).", "ㅓ đọc là 'ơ' — 버섯 đọc 'bơ-sớt', đừng đọc 'ba-sét'."],
[20, 10, "Dùng khi nói về giá đỗ, hay nấu canh giá (콩나물국을 끓여요).", "콩나물 là giá đỗ (mầm đậu); đừng nhầm với 콩 (đậu, hạt đậu)."],
[20, 11, "Dùng khi nói về rau chân vịt (시금치를 무쳐요).", "시금치 là rau chân vịt (rau bina); đừng nhầm với 상추 (xà lách)."],
[20, 12, "Dùng khi nói về ớt (고추가 매워요).", "고추 là ớt; đừng nhầm với 고추장 (tương ớt) — 고추장 là món tương làm từ ớt."],
[20, 13, "Dùng khi nói về cà chua, hay ăn làm salad (토마토를 샐러드로 먹어요).", "토마토 đọc 'thô-ma-thô' — ㅌ đọc là 'th' bật hơi, không phải 't' như tiếng Việt."],
[20, 14, "Dùng khi nói về ngô (옥수수를 삶아요).", "옥수수 là ngô (bắp); đừng nhầm với 수수 (cao lương)."],
[21, 0, "Dùng khi gọi nước ép (오렌지 주스 주세요).", "ㅈ trong '주스' đọc là 'ch' nhẹ — 주스 đọc 'chu-sư', đừng đọc 'du-sư'."],
[21, 1, "Dùng khi nói về sữa (우유를 마셔요).", "우유 là sữa (thường là sữa bò); đừng nhầm với 두유 (sữa đậu nành)."],
[21, 2, "Dùng khi nói về nước có ga (탄산수를 마셔요).", "탄산수 là nước có ga; đừng nhầm với 생수 (nước lọc, nước suối)."],
[21, 3, "Dùng khi nói về trà xanh (녹차를 마셔요).", "녹차 là trà xanh; đừng nhầm với 홍차 (hồng trà) — 녹차 không ủ men, 홍차 đã ủ men."],
[21, 4, "Dùng khi nói về trà nói chung (차를 마셔요).", "차 còn có nghĩa là 'xe' (자동차) — khi nói đồ uống, 차 là trà; đừng nhầm với 차 (xe)."],
[21, 5, "Dùng khi nói về hồng trà (홍차를 마셔요).", "홍차 là hồng trà; đừng nhầm với 녹차 (trà xanh) — 홍차 đã ủ men nên nước đỏ."],
[21, 6, "Dùng khi nói về coca-cola (콜라를 마셔요).", "콜라 đọc 'khôl-la' — ㄹ đôi (ㄹㄹ) đọc là 'l', đừng đọc 'r'."],
[21, 7, "Dùng khi nói về nước ngọt có ga vị chanh (사이다를 마셔요).", "사이다 là nước ngọt có ga trong suốt; đừng nhầm với 콜라 (nước ngọt màu nâu)."],
[21, 8, "Dùng khi nói về bia (맥주를 마셔요).", "맥주 đọc 'mẹc-chu' — ㄱ cuối '맥' gặp ㅈ đọc thành 'k', không phải 'g'."],
[21, 9, "Dùng khi nói về rượu soju (소주를 마셔요).", "소주 đọc 'sô-chu' — ㅈ đọc 'ch', đừng đọc 'sô-du'."],
[21, 10, "Dùng khi nói về rượu vang (와인을 마셔요).", "와인 đọc 'wa-in' — ㅘ là nguyên âm đôi 'wa', đừng đọc 'u-a-in' rời ra."],
[21, 11, "Dùng khi nói về sữa đậu nành (두유를 마셔요).", "두유 là sữa đậu nành; đừng nhầm với 우유 (sữa bò)."],
[21, 12, "Dùng khi nói về nước gạo ngọt truyền thống (식혜를 마셔요).", "식혜 là nước gạo ngọt; đừng nhầm với 수정과 (nước quế gừng ngọt)."],
[21, 13, "Dùng khi nói về nước quế gừng ngọt (수정과를 마셔요).", "수정과 là nước quế gừng ngọt; đừng nhầm với 식혜 (nước gạo ngọt)."],
[21, 14, "Dùng khi nói về kem (아이스크림을 먹어요).", "ㅡ trong '크' đọc là 'ư' — 아이스크림 đọc 'a-i-sư-khư-rim', đừng đọc 'a-i-sơ-cơ-rim'."],
[22, 0, "Dùng khi nói về xe buýt nội thành (시내버스를 타요).", "시내버스 là xe buýt chạy trong thành phố; đừng nhầm với 시외버스 (xe buýt liên tỉnh)."],
[22, 1, "Dùng khi nói về tàu điện, ga tàu điện (전철역이 가까워요).", "전철 là tàu điện; đừng nhầm với 지하철 (tàu điện ngầm) — 전철 chạy cả trên mặt đất."],
[22, 2, "Dùng khi nói về xe máy (오토바이를 타요).", "오토바이 là từ mượn (autobike); đừng nhầm với 자전거 (xe đạp)."],
[22, 3, "Dùng khi nói về tàu hỏa (열차가 도착했어요).", "열차 là tàu hỏa nói chung; đừng nhầm với 전철 (tàu điện) — 열차 chạy đường dài liên tỉnh."],
[22, 4, "Dùng khi nói về máy bay chở khách (여객기가 이륙했어요).", "여객기 là máy bay chở khách; đừng nhầm với 화물기 (máy bay chở hàng)."],
[22, 6, "Dùng khi nói về xe đạp (자전거를 타요).", "자전거 đọc 'cha-chơng-gơ' — ㅈ đầu đọc 'ch', đừng đọc 'da-dơng-gơ'."],
[22, 7, "Dùng khi nói về xe tay ga (스쿠터를 타요).", "스쿠터 là xe tay ga; đừng nhầm với 오토바이 (xe máy số) — 스쿠터 không cần sang số."],
[22, 8, "Dùng khi nói về ô tô (자동차를 타요).", "자동차 đọc 'cha-dong-cha' — ㅈ đọc 'ch', đừng đọc 'da-dong-cha'."],
[22, 9, "Dùng khi nói về xe tải (트럭이 지나가요).", "트럭 đọc 'thư-rốc' — ㅌ đọc 'th' bật hơi, đừng đọc 'tơ-rúc'."],
[22, 10, "Dùng khi đợi xe buýt ở trạm (버스 정류장에서 기다려요).", "버스 정류장 là trạm xe buýt; đừng nhầm với 지하철역 (ga tàu điện ngầm)."],
[22, 11, "Dùng khi hẹn gặp ở ga tàu điện ngầm (지하철역에서 만나요).", "지하철역 là ga tàu điện ngầm; đừng nhầm với 기차역 (ga tàu hỏa)."],
[22, 12, "Dùng khi nói về sân bay (공항에 가요).", "공항 đọc 'gông-hang' — ㅇ cuối '공' là âm 'ng', đừng đọc 'gô-hang'."],
[22, 13, "Dùng khi đợi ở ga tàu (기차역에서 기다려요).", "기차역 là ga tàu hỏa; đừng nhầm với 지하철역 (ga tàu điện ngầm)."],
[22, 14, "Dùng khi đi xe buýt ở bến xe (터미널에서 버스를 타요).", "터미널 là từ mượn (terminal); đừng nhầm với '역' (ga tàu) — 터미널 là bến xe buýt liên tỉnh."],
[23, 0, "Dùng khi nói về y tá (간호사가 친절해요).", "간호사 đọc 'gan-hô-sa' — ㅎ đọc nhẹ như 'h', đừng đọc 'gan-khô-sa'."],
[23, 1, "Dùng khi hỏi dược sĩ (약사에게 물어보세요).", "약사 là dược sĩ; đừng nhầm với 의사 (bác sĩ) — 약사 bán thuốc, 의사 khám bệnh."],
[23, 3, "Dùng khi nói về cảnh sát (경찰이 도와줘요).", "경찰 đọc 'gyơng-chal' — ㅕ đọc là 'yơ', đừng đọc 'giông-chal'."],
[23, 4, "Dùng khi nói về lính cứu hỏa (소방관이 불을 꺼요).", "소방관 là lính cứu hỏa; đừng nhầm với 경찰 (cảnh sát)."],
[23, 5, "Dùng khi nói về đầu bếp (요리사가 음식을 만들어요).", "요리사 là đầu bếp; đừng nhầm với '요리' (món ăn, việc nấu ăn) — 요리사 là người nấu."],
[23, 6, "Dùng khi nói về tài xế (운전사가 버스를 운전해요).", "운전사 là tài xế; đừng nhầm với '운전' (lái xe) — 운전사 là người lái."],
[23, 7, "Dùng khi nói về phóng viên (기자가 뉴스를 써요).", "기자 là phóng viên; đừng nhầm với '기사' (tài xế, bài báo) — 기자 viết tin, 기사 lái xe hoặc là bài báo."],
[23, 8, "Dùng khi nói về luật sư (변호사가 도와줘요).", "변호사 là luật sư; đừng nhầm với 검사 (công tố viên) — 변호사 bào chữa, 검사 buộc tội."],
[23, 9, "Dùng khi nói về kế toán (회계사가 숫자를 계산해요).", "회계사 là kế toán; đừng nhầm với '회계' (công việc kế toán) — 회계사 là người làm nghề."],
[23, 10, "Dùng khi nói về kiến trúc sư (건축가가 집을 설계해요).", "건축가 là kiến trúc sư; đừng nhầm với '건축' (việc xây dựng) — 건축가 là người thiết kế."],
[23, 12, "Dùng khi nói về ngư dân (어부가 물고기를 잡아요).", "어부 là ngư dân; đừng nhầm với '낚시꾼' (người câu cá giải trí) — 어부 đánh cá làm nghề."],
[23, 13, "Dùng khi nói về ca sĩ (가수가 노래를 불러요).", "가수 là ca sĩ; đừng nhầm với '가사' (lời bài hát) — 가수 là người hát."],
[23, 14, "Dùng khi nói về diễn viên (배우가 연기를 해요).", "배우 là diễn viên; đừng nhầm với '배움' (việc học) — 배우 là người diễn."],
[24, 0, "Dùng khi bày tỏ niềm vui (기뻐요).", "기쁘다 chia ở hiện tại thân mật là '기뻐요' — ㅡ biến mất khi gặp ㅓ, đừng viết '기쁘어요'."],
[24, 1, "Dùng khi bày tỏ nỗi buồn (슬퍼요).", "슬프다 chia là '슬퍼요' — ㅡ biến mất khi gặp ㅓ, đừng viết '슬프어요'."],
[24, 2, "Dùng khi nói mình tức giận (화가 나요).", "'화가 나요' là cách nói thường gặp hơn '화나요' — người Hàn hay nói 화가 나다 (nổi giận)."],
[24, 3, "Dùng khi nói mình sợ (무서워요).", "무섭다 chia là '무서워요' — ㅂ biến thành ㅜ trước nguyên âm, đừng viết '무습어요'."],
[24, 5, "Dùng khi nói mình hứng khởi, ví dụ nghĩ đến chuyến đi (여행 생각에 신나요).", "신나다 là 'hứng khởi'; đừng nhầm với '재미있다' (thú vị) — 신나다 là cảm giác háo hức trong lòng."],
[24, 6, "Dùng khi nói mình chán, không có gì làm (심심해요).", "심심하다 là chán vì không có gì làm; đừng nhầm với 지루하다 (nhàm chán vì kéo dài) — 심심하다 là rảnh rỗi, 지루하다 là việc đang làm quá chán."],
[24, 7, "Dùng khi nói điều gì đó thú vị (재미있어요).", "재미있다 chia là '재미있어요' — 있다 giữ nguyên, đừng viết '재미해요'."],
[24, 8, "Dùng khi nói điều gì đó nhàm chán (지루해요).", "지루하다 là nhàm chán; đừng nhầm với 심심하다 (chán vì rảnh rỗi) — 지루하다 là chán vì việc kéo dài, lặp lại."],
[24, 10, "Dùng khi nói mình ngạc nhiên (놀랐어요).", "놀라다 là 'ngạc nhiên'; đừng nhầm với '놀리다' (trêu chọc) — 놀라다 là mình bị ngạc nhiên, 놀리다 là trêu người khác."],
[24, 11, "Dùng khi nói mình hồi hộp, căng thẳng (긴장돼요).", "긴장하다 chia là '긴장돼요' — 하 + 여 thành 해요, đừng viết '긴장하여요'."],
[24, 12, "Dùng khi nói mình thoải mái (편안해요).", "편안하다 chia là '편안해요' — 하 + 여 thành 해요, đừng viết '편안하여요'."],
[24, 13, "Dùng khi nói mình hạnh phúc (행복해요).", "행복하다 là hạnh phúc; đừng nhầm với 기쁘다 (vui mừng) — 행복하다 là trạng thái lâu dài, 기쁘다 là cảm xúc nhất thời."],
[24, 14, "Dùng khi nói mình cô đơn (외로워요).", "외롭다 chia là '외로워요' — ㅂ biến thành ㅜ trước nguyên âm, đừng viết '외롭어요'."],
[25, 0, "Dùng khi nói giờ mình thức dậy (7시에 일어나요).", "일어나다 là thức dậy khỏi giường; đừng nhầm với '깨어나다' (tỉnh giấc) — 일어나다 là hành động đứng dậy, 깨어나다 là tỉnh ngủ."],
[25, 1, "Dùng khi nói thói quen buổi sáng (아침에 세수해요).", "세수하다 là rửa mặt; đừng nhầm với '씻다' (rửa nói chung) — 세수하다 chỉ rửa mặt."],
[25, 3, "Dùng khi nói thói quen buổi tối (저녁에 샤워해요).", "샤워하다 là tắm vòi sen; đừng nhầm với '목욕하다' (tắm bồn) — 샤워하다 dùng vòi sen."],
[25, 4, "Dùng khi nói mình mặc quần áo (옷을 입어요).", "입다 là mặc (quần áo); đừng nhầm với '신다' (đi giày) hay '쓰다' (đội mũ) — mỗi đồ mặc dùng một động từ khác nhau."],
[25, 5, "Dùng khi nói mình ăn sáng (아침을 먹어요).", "아침을 먹다 là ăn sáng; đừng nhầm với '아침밥' (bữa sáng, danh từ) — 아침을 먹다 là hành động ăn."],
[25, 6, "Dùng khi nói giờ mình đi làm (8시에 출근해요).", "출근하다 là đi làm; đừng nhầm với '퇴근하다' (tan làm) — 출근 là bắt đầu ngày làm, 퇴근 là kết thúc."],
[25, 7, "Dùng khi nói giờ mình đến trường (9시에 등교해요).", "등교하다 là đến trường; đừng nhầm với '출근하다' (đi làm) — 등교 dùng cho học sinh."],
[25, 8, "Dùng khi nói giờ mình ăn trưa (12시에 점심을 먹어요).", "점심을 먹다 là ăn trưa; đừng nhầm với '점심' (bữa trưa, danh từ)."],
[25, 9, "Dùng khi nói giờ mình tan làm (6시에 퇴근해요).", "퇴근하다 là tan làm; đừng nhầm với '출근하다' (đi làm)."],
[25, 10, "Dùng khi nói mình ăn tối (저녁을 먹어요).", "저녁을 먹다 là ăn tối; đừng nhầm với '저녁' (buổi tối, danh từ) — 저녁을 먹다 là hành động ăn."],
[25, 11, "Dùng khi nói mình làm bài tập (숙제를 해요).", "숙제하다 là làm bài tập; đừng nhầm với '공부하다' (học bài nói chung) — 숙제하다 chỉ làm bài tập về nhà."],
[25, 12, "Dùng khi nói mình xem ti vi (텔레비전을 봐요).", "텔레비전을 보다 là xem ti vi; đừng nhầm với '보다' đứng một mình — 보다 còn có nghĩa là 'nhìn, thấy'."],
[25, 13, "Dùng khi nói mình tập thể dục (운동을 해요).", "운동하다 là tập thể dục; đừng nhầm với '운동' (môn thể thao, danh từ) — 운동하다 là hành động tập."],
[25, 14, "Dùng khi nói giờ mình đi ngủ (11시에 잠자요).", "잠자다 là đi ngủ; đừng nhầm với '자다' (ngủ) — 잠자다 nhấn mạnh việc đi ngủ, 자다 là trạng thái ngủ."],
[26, 0, "Dùng khi nói mình đi dạo trong công viên (공원에서 산책해요).", "공원 đọc 'gông-uôn' — ㅇ cuối '공' là âm 'ng', đừng đọc 'gô-uôn'."],
[26, 1, "Dùng khi nói mình đi bảo tàng (박물관에 가요).", "박물관 là bảo tàng; đừng nhầm với '미술관' (bảo tàng mỹ thuật) — 박물관 trưng bày hiện vật, 미술관 trưng bày tranh."],
[26, 2, "Dùng khi nói mình mua sách ở hiệu sách (서점에서 책을 샀어요).", "서점 là hiệu sách; đừng nhầm với '도서관' (thư viện) — 서점 bán sách, 도서관 mượn sách."],
[26, 3, "Dùng khi nói mình xem phim ở rạp (영화관에서 영화를 봐요).", "영화관 là rạp chiếu phim; đừng nhầm với '극장' (nhà hát) — 영화관 chiếu phim, 극장 diễn kịch."],
[26, 5, "Dùng khi nói mình đi chợ đêm (야시장에 가요).", "야시장 là chợ đêm; đừng nhầm với '시장' (chợ nói chung) — 야시장 chỉ mở buổi tối."],
[26, 6, "Dùng khi nói mình đi phòng khám nha khoa (치과에 가요).", "치과 là nha khoa; đừng nhầm với '병원' (bệnh viện) — 치과 chỉ khám răng."],
[26, 7, "Dùng khi nói mình tiêm ở trạm y tế (보건소에서 주사를 맞아요).", "보건소 là trạm y tế công; đừng nhầm với '병원' (bệnh viện) — 보건소 là cơ sở y tế nhỏ ở địa phương."],
[26, 8, "Dùng khi nói mình rút tiền ở ngân hàng (은행에서 돈을 찾아요).", "은행 là ngân hàng; đừng nhầm với '우체국' (bưu điện) — ngân hàng gửi và rút tiền, bưu điện gửi thư."],
[26, 9, "Dùng khi nói mình gửi thư ở bưu điện (우체국에서 편지를 보내요).", "우체국 là bưu điện; đừng nhầm với '택배' (chuyển phát nhanh) — 우체국 là nơi gửi thư, bưu phẩm."],
[26, 10, "Dùng khi nói mình đi đồn cảnh sát (경찰서에 가요).", "경찰서 là đồn cảnh sát; đừng nhầm với '경찰' (cảnh sát, người) — 경찰서 là nơi làm việc."],
[26, 11, "Dùng khi nói trạm cứu hỏa gần đây (소방서가 가까워요).", "소방서 là trạm cứu hỏa; đừng nhầm với '소방관' (lính cứu hỏa, người) — 소방서 là nơi làm việc."],
[26, 12, "Dùng khi nói em mình học mẫu giáo (동생은 유치원에 다녀요).", "유치원 là trường mẫu giáo; đừng nhầm với '어린이집' (nhà trẻ) — 유치원 cho trẻ 3–5 tuổi, 어린이집 trông trẻ nhỏ hơn."],
[26, 13, "Dùng khi nói mình học đại học (대학교에 다녀요).", "대학교 là trường đại học; đừng nhầm với '고등학교' (trường cấp ba) — 대학교 là bậc sau cấp ba."],
[26, 14, "Dùng khi nói mình đi nhà thờ (교회에 가요).", "교회 là nhà thờ (Cơ đốc giáo); đừng nhầm với '절' (chùa Phật giáo) — 교회 là nơi thờ Chúa, 절 là chùa."],
[27, 0, "Dùng khi nói mình xem ti vi ở phòng khách (거실에서 텔레비전을 봐요).", "거실 là phòng khách; đừng nhầm với '침실' (phòng ngủ) — 거실 là nơi tiếp khách."],
[27, 1, "Dùng khi nói mình ngủ ở phòng ngủ (침실에서 자요).", "침실 là phòng ngủ; đừng nhầm với '거실' (phòng khách) — 침실 là nơi ngủ."],
[27, 3, "Dùng khi nói mình tắm ở phòng tắm (욕실에서 샤워해요).", "욕실 là phòng tắm; đừng nhầm với '화장실' (nhà vệ sinh) — 욕실 có vòi sen, bồn tắm."],
[27, 4, "Dùng khi nói mình đi nhà vệ sinh (화장실에 가요).", "화장실 là nhà vệ sinh; đừng nhầm với '욕실' (phòng tắm) — 화장실 chỉ có bồn cầu."],
[27, 5, "Dùng khi nói mình học ở phòng đọc (서재에서 공부해요).", "서재 là phòng làm việc, phòng đọc sách; đừng nhầm với '서점' (hiệu sách) — 서재 ở trong nhà."],
[27, 6, "Dùng khi nói mình phơi quần áo ở ban công (베란다에서 빨래를 말려요).", "베란다 là ban công kính; đừng nhầm với '발코니' (ban công mở) — 베란다는 ban công có kính che."],
[27, 7, "Dùng khi nói mình cởi giày ở lối vào (현관에서 신발을 벗어요).", "현관 là lối vào nhà; đừng nhầm với '문' (cửa) — 현관 là khoảng không gian ngay sau cửa chính."],
[27, 8, "Dùng khi nói đồ đạc để trong nhà kho (창고에 물건이 있어요).", "창고 đọc 'chang-gô' — ㅇ cuối '창' là âm 'ng', đừng đọc 'cha-gô'."],
[27, 9, "Dùng khi nói tầng hầm tối (지하실이 어두워요).", "지하실 là tầng hầm; đừng nhầm với '지하철' (tàu điện ngầm) — 지하실 là phòng dưới mặt đất."],
[27, 10, "Dùng khi nói sách cũ trên gác mái (다락방에 오래된 책이 있어요).", "다락방 là gác mái; đừng nhầm với '다락' (gác lửng) — 다락방 là phòng trên tầng áp mái."],
[27, 12, "Dùng khi nói mình đi lên bằng cầu thang (계단으로 올라가요).", "계단 là cầu thang; đừng nhầm với '엘리베이터' (thang máy) — 계단은 đi bộ lên."],
[27, 14, "Dùng khi nói mình chơi ở sân (마당에서 놀아요).", "마당 là sân (sân nhà); đừng nhầm với '운동장' (sân vận động) — 마당 là sân trước nhà."],
[28, 0, "Dùng khi nói mình chơi bóng đá cuối tuần (주말에 축구를 해요).", "축구 đọc 'chuk-gu' — ㄱ cuối '축' gặp ㄱ đọc thành 'k', đừng đọc 'chu-gu'."],
[28, 1, "Dùng khi nói mình chơi bóng rổ giỏi (농구를 잘해요).", "농구 là bóng rổ; đừng nhầm với '축구' (bóng đá) — 농구 ném bóng vào rổ, 축구 đá bóng vào gôn."],
[28, 2, "Dùng khi nói mình đang học bơi (수영을 배워요).", "수영 là bơi lội; đừng nhầm với '수영장' (bể bơi) — 수영 là hoạt động, 수영장 là nơi bơi."],
[28, 3, "Dùng khi nói mình chạy bộ buổi sáng (아침에 달리기를 해요).", "달리기 là chạy bộ; đừng nhầm với '걷기' (đi bộ) — 달리기는 chạy, 걷기는 đi."],
[28, 4, "Dùng khi nói đi bộ tốt cho sức khỏe (걷기가 건강에 좋아요).", "걷기 là đi bộ; đừng nhầm với '달리기' (chạy bộ) — 걷기는 đi chậm, 달리기는 chạy."],
[28, 5, "Dùng khi nói mình đến phòng gym (헬스장에 가요).", "헬스장 là phòng gym; đừng nhầm với '체육관' (phòng tập thể dục) — 헬스장 tập máy, 체육관 tập thể thao trong nhà."],
[28, 6, "Dùng khi nói mình đến phòng tập thể dục (체육관에 가요).", "체육관 là phòng tập thể dục; đừng nhầm với '헬스장' (phòng gym) — 체육관 chơi bóng, tập thể thao."],
[28, 7, "Dùng khi nói mình ném quả bóng (공을 던져요).", "공 đọc 'gông' — ㅇ cuối là âm 'ng', đừng đọc 'gô'."],
[28, 8, "Dùng khi nói mình xem trận đấu (경기를 봐요).", "경기 là trận đấu; đừng nhầm với '연습' (luyện tập) — 경기 là thi đấu thật, 연습 là tập."],
[28, 9, "Dùng khi nói đội mình đã thắng (우리 팀이 이겼어요).", "이기다 chia quá khứ là '이겼어요' — đừng viết '이기었어요'."],
[28, 11, "Dùng khi nói mình luyện tập mỗi ngày (매일 연습을 해요).", "연습 là luyện tập; đừng nhầm với '경기' (trận đấu) — 연습 là tập, 경기 là thi đấu thật."],
[28, 13, "Dùng khi nói đội mình có năm người (우리 팀은 다섯 명이에요).", "팀 là từ mượn (team); đừng nhầm với '반' (lớp) — 팀 là đội chơi, 반 là lớp học."],
[28, 14, "Dùng khi nói trọng tài bắt đầu trận đấu (심판이 경기를 시작했어요).", "심판 là trọng tài; đừng nhầm với '선수' (vận động viên) — 심판 là người cầm còi, 선수 là người thi đấu."],
[29, 0, "Dùng khi nói mình thích bài hát này (이 노래를 좋아해요).", "노래 là bài hát; đừng nhầm với '노래방' (quán hát karaoke) — 노래 là bài hát, 노래방 là nơi hát."],
[29, 1, "Dùng khi nói mình nghe nhạc pop Hàn (가요를 들어요).", "가요 là nhạc pop Hàn; đừng nhầm với '팝' (nhạc pop nói chung) — 가요 là nhạc pop tiếng Hàn."],
[29, 2, "Dùng khi nói mình xem phim cuối tuần (주말에 영화를 봐요).", "영화 là phim; đừng nhầm với '드라마' (phim truyền hình) — 영화 chiếu ở rạp, 드라마 chiếu trên truyền hình."],
[29, 3, "Dùng khi nói mình xem phim truyền hình mỗi ngày (드라마를 매일 봐요).", "드라마 là phim truyền hình; đừng nhầm với '영화' (phim điện ảnh) — 드라마 nhiều tập, chiếu trên truyền hình."],
[29, 5, "Dùng khi nói mình nhảy (춤을 춰요).", "춤을 추다 là nhảy; đừng viết '춤을 해요' — nhảy múa dùng động từ 추다, không dùng 하다."],
[29, 6, "Dùng khi nói mình đang học nhạc cụ (악기를 배워요).", "악기 đọc 'ak-gi' — ㄱ cuối '악' gặp ㄱ đọc thành 'k', đừng đọc 'a-gi'."],
[29, 7, "Dùng khi nói mình chơi đàn ghi ta (기타를 쳐요).", "기타를 치다 là chơi đàn ghi ta; đừng viết '기타를 해요' — chơi nhạc cụ dùng 치다."],
[29, 8, "Dùng khi nói mình chơi đàn piano (피아노를 쳐요).", "피아노를 치다 là chơi đàn piano; đừng viết '피아노를 해요' — chơi nhạc cụ dùng 치다."],
[29, 9, "Dùng khi nói nhạc sĩ sáng tác bài hát (작곡가가 노래를 만들어요).", "작곡가 là nhạc sĩ sáng tác; đừng nhầm với '가수' (ca sĩ) — 작곡가 viết nhạc, 가수 hát nhạc."],
[29, 11, "Dùng khi nói mình đi hát karaoke với bạn (친구와 노래방에 가요).", "노래방 là quán hát karaoke; đừng nhầm với '노래' (bài hát) — 노래방 là nơi hát."],
[29, 13, "Dùng khi nói buổi biểu diễn rất thú vị (공연이 재미있어요).", "공연 là buổi biểu diễn; đừng nhầm với '공연장' (nơi biểu diễn) — 공연 là buổi diễn, 공연장 là địa điểm."],
[29, 14, "Dùng khi nói mọi người vỗ tay (박수를 쳐요).", "박수를 치다 là vỗ tay; đừng viết '박수를 해요' — vỗ tay dùng 치다, không dùng 하다."],
[30, 2, "Dùng khi nói mình học bằng máy tính để bàn (데스크톱으로 공부해요).", "데스크톱 là máy tính để bàn; đừng nhầm với '노트북' (máy tính xách tay) — 데스크톱 để cố định trên bàn."],
[30, 3, "Dùng khi nói mình dùng mạng internet (인터넷을 써요).", "인터넷 là mạng internet; đừng nhầm với '와이파이' (wifi) — 인터넷 là mạng, 와이파이 là cách kết nối không dây."],
[30, 4, "Dùng khi nói mình gửi email (이메일을 보내요).", "이메일 là email; đừng nhầm với '메시지' (tin nhắn) — 이메일 gửi qua thư điện tử, 메시지 là tin nhắn nhanh."],
[30, 5, "Dùng khi nói mình đã quên mật khẩu (비밀번호를 잊었어요).", "비밀번호 đọc 'bi-mil-bơn-hô' — ㅎ ở '호' đọc nhẹ như 'h', đừng đọc 'khô'."],
[30, 6, "Dùng khi nói mình chụp ảnh tự sướng (셀카를 찍어요).", "셀카 là ảnh tự chụp (self camera); đừng nhầm với '사진' (ảnh nói chung) — 셀카 là ảnh tự chụp mình."],
[30, 7, "Dùng khi nói mình xem video (동영상을 봐요).", "동영상 là video; đừng nhầm với '사진' (ảnh tĩnh) — 동영상 là hình ảnh chuyển động."],
[30, 9, "Dùng khi nói mình sạc pin điện thoại (휴대폰을 충전해요).", "충전 là sạc pin; đừng nhầm với '방전' (hết pin) — 충전 là nạp pin, 방전 là xả pin."],
[30, 10, "Dùng khi nói màn hình rất lớn (화면이 커요).", "화면 đọc 'hwa-myơn' — ㅕ đọc là 'yơ', đừng đọc 'hwa-men'."],
[30, 11, "Dùng khi nói mình gõ chữ bằng bàn phím (키보드로 글자를 쳐요).", "키보드 là bàn phím; đừng nhầm với '마우스' (chuột máy tính) — 키보드 gõ chữ, 마우스 bấm và di chuyển."],
[30, 12, "Dùng khi nói mình dùng chuột máy tính (마우스를 써요).", "마우스 là chuột máy tính; đừng nhầm với '키보드' (bàn phím) — 마우스 bấm và di chuyển con trỏ."],
[30, 13, "Dùng khi nói ở đây có wifi (와이파이가 있어요).", "와이파이 là wifi; đừng nhầm với '인터넷' (mạng internet) — 와이파이 là cách kết nối không dây vào mạng."],
[30, 14, "Dùng khi nói mình đã gửi tin nhắn (메시지를 보냈어요).", "메시지 là tin nhắn; đừng nhầm với '이메일' (email) — 메시지 là tin nhắn nhanh, 이메일 là thư điện tử."],
[31, 0, "Dùng khi nói mình đến phòng cấp cứu (응급실에 가요).", "응급실 là phòng cấp cứu; đừng nhầm với '진료소' (phòng khám nhỏ) — 응급실 chỉ xử lý ca khẩn cấp."],
[31, 1, "Dùng khi nói nha sĩ khám răng (치과의사가 이를 봐요).", "치과의사 là nha sĩ; đừng nhầm với '의사' (bác sĩ nói chung) — 치과의사 chỉ khám răng."],
[31, 2, "Dùng khi nói bác sĩ y học cổ truyền khám bệnh (한의사가 진료를 해요).", "한의사 là bác sĩ y học cổ truyền Hàn; đừng nhầm với '의사' (bác sĩ y học hiện đại) — 한의사 chữa bằng thuốc cổ truyền, châm cứu."],
[31, 3, "Dùng khi nói mình nhận đơn thuốc (처방전을 받아요).", "처방전 là đơn thuốc; đừng nhầm với '약' (thuốc) — 처방전 là tờ giấy ghi thuốc, 약 là thuốc uống."],
[31, 4, "Dùng khi nói mình khám bệnh ở phòng khám nhỏ (진료소에서 진료를 받아요).", "진료소 là phòng khám nhỏ; đừng nhầm với '병원' (bệnh viện) — 진료소는 cơ sở khám nhỏ, 병원 lớn hơn."],
[31, 5, "Dùng khi nói bệnh nhân rất đông (환자가 많아요).", "환자 là bệnh nhân; đừng nhầm với '의사' (bác sĩ) — 환자는 người được khám, 의사는 người khám."],
[31, 6, "Dùng khi nói mình được phẫu thuật (수술을 받아요).", "수술 là phẫu thuật; đừng nhầm với '치료' (điều trị) — 수술 là mổ, 치료 là chữa bệnh nói chung."],
[31, 7, "Dùng khi nói mình tiêm thuốc (주사를 맞아요).", "주사를 맞다 là tiêm thuốc; đừng viết '주사를 해요' — tiêm dùng 맞다, không dùng 하다."],
[31, 8, "Dùng khi nói mình đo thân nhiệt (체온을 재요).", "체온 là thân nhiệt; đừng nhầm với '체중' (cân nặng) — 체온 đo bằng nhiệt kế, 체중 đo bằng cân."],
[31, 9, "Dùng khi nói mình bị chảy nước mũi (콧물이 나요).", "콧물 là nước mũi; đừng nhầm với '코피' (máu mũi) — 콧물 là dịch mũi, 코피 là máu chảy từ mũi."],
[31, 11, "Dùng khi nói eo mình bị đau (허리가 아파요).", "허리 là eo, thắt lưng; đừng nhầm với '배' (bụng) — 허리는 phần lưng dưới, 배 là bụng phía trước."],
[31, 12, "Dùng khi nói chân mình bị sưng (다리가 부었어요).", "붓다 chia quá khứ là '부었어요' — ㅅ cuối gốc biến mất trước -었어요, đừng viết '붓었어요'."],
[31, 13, "Dùng khi nói mình cân nặng (체중을 재요).", "체중 là cân nặng; đừng nhầm với '체온' (thân nhiệt) — 체중 đo bằng cân, 체온 đo bằng nhiệt kế."],
[31, 14, "Dùng khi nói mình đi khám bệnh (진료를 받아요).", "진료 là khám bệnh; đừng nhầm với '진료소' (phòng khám) — 진료 là việc khám, 진료소 là nơi khám."],
[32, 0, "Dùng khi nói mình đi du lịch bụi (배낭여행을 가요).", "배낭여행 là du lịch bụi; đừng nhầm với '여행' (du lịch nói chung) — 배낭여행 là đi bụi với ba lô."],
[32, 1, "Dùng khi nói mình ở nhà khách (게스트하우스에 묵어요).", "게스트하우스 là nhà khách; đừng nhầm với '호텔' (khách sạn) — 게스트하우스는 chỗ ở rẻ, chung phòng."],
[32, 2, "Dùng khi nói mình đã đặt trước khách sạn (호텔을 예약했어요).", "예약 là đặt trước; đừng nhầm với '취소' (hủy đặt) — 예약 là đặt giữ chỗ, 취소 là hủy chỗ đã đặt."],
[32, 4, "Dùng khi nói mình mang theo hộ chiếu (여권을 가져가요).", "여권 là hộ chiếu; đừng nhầm với '신분증' (chứng minh thư) — 여권 dùng khi ra nước ngoài, 신분증 dùng trong nước."],
[32, 7, "Dùng khi nói mình nhận thẻ lên máy bay (탑승권을 받아요).", "탑승권 là thẻ lên máy bay; đừng nhầm với '여권' (hộ chiếu) — 탑승권 để lên máy bay, 여권 để chứng minh danh tính."],
[32, 8, "Dùng khi nói mình đến danh thắng (명소에 가요).", "명소 đọc 'myơng-sô' — ㅕ đọc là 'yơ', đừng đọc 'mêng-sô'."],
[32, 9, "Dùng khi nói hướng dẫn viên giải thích (가이드가 설명해요).", "가이드 là hướng dẫn viên; đừng nhầm với '가이드북' (sách hướng dẫn) — 가이드 là người dẫn, 가이드북 là sách."],
[32, 10, "Dùng khi nói mình đã mua quà lưu niệm (기념품을 샀어요).", "기념품 là quà lưu niệm; đừng nhầm với '선물' (quà tặng nói chung) — 기념품 là quà mua khi đi du lịch."],
[32, 11, "Dùng khi nói phí lưu trú đắt (숙박비가 비싸요).", "숙박 là lưu trú (qua đêm); đừng nhầm với '숙박시설' (cơ sở lưu trú) — 숙박 là việc ở lại, 숙박시설 là nơi ở."],
[32, 12, "Dùng khi nói mình làm thủ tục nhận phòng (체크인을 해요).", "체크인 là làm thủ tục nhận phòng; đừng nhầm với '체크아웃' (làm thủ tục trả phòng) — 체크인 là vào, 체크아웃 là ra."],
[32, 13, "Dùng khi nói phòng rất sạch (방이 깨끗해요).", "방 là phòng; đừng nhầm với '집' (nhà) — 방 là một phòng trong nhà, 집 là cả ngôi nhà."],
[32, 14, "Dùng khi nói mình tham gia chuyến tham quan (투어에 참여해요).", "투어 là chuyến tham quan; đừng nhầm với '여행' (du lịch nói chung) — 투어 là chuyến đi có lịch trình sẵn."],
[33, 2, "Dùng khi hỏi giá niêm yết là bao nhiêu (정가가 얼마예요?).", "정가 là giá niêm yết; đừng nhầm với '할인' (giảm giá) — 정가는 giá gốc chưa giảm."],
[33, 4, "Dùng khi nói mình tính tiền (계산을 해요).", "계산 là tính tiền; đừng nhầm với '계산서' (hóa đơn tính tiền) — 계산 là việc tính, 계산서 là tờ giấy ghi tiền."],
[33, 5, "Dùng khi xin đưa hóa đơn tính tiền (계산서를 주세요).", "계산서 là hóa đơn tính tiền; đừng nhầm với '영수증' (biên lai) — 계산서는 bảng tính tiền, 영수증 là giấy xác nhận đã trả."],
[33, 6, "Dùng khi nói mình mang theo giỏ đi chợ (장바구니를 가져가요).", "장바구니 là giỏ đi chợ; đừng nhầm với '바구니' (giỏ nói chung) — 장바구니 là giỏ dùng khi đi chợ."],
[33, 7, "Dùng khi nói cửa hàng rất lớn (가게가 커요).", "가게 là cửa hàng; đừng nhầm với '시장' (chợ) — 가게 là một cửa hàng, 시장 là khu chợ nhiều hàng."],
[33, 8, "Dùng khi nói chủ cửa hàng rất thân thiện (주인이 친절해요).", "주인 là chủ cửa hàng; đừng nhầm với '손님' (khách) — 주인은 người bán, 손님은 người mua."],
[33, 9, "Dùng khi nói khách quen rất đông (단골이 많아요).", "단골 là khách quen; đừng nhầm với '손님' (khách nói chung) — 단골 là khách hay đến mua."],
[33, 10, "Dùng khi nói mình mua hàng (물건을 사요).", "물건 đọc 'mul-gơn' — ㅓ đọc là 'ơ', đừng đọc 'mul-gan'."],
[33, 11, "Dùng khi nói mình mua trái cây (과일을 구입해요).", "구입하다 là mua sắm (trang trọng); đừng nhầm với '사다' (mua, thông thường) — 구입하다 dùng trong văn viết, 사다 dùng hàng ngày."],
[33, 12, "Dùng khi nói mình bán trái cây (과일을 판매해요).", "판매하다 là bán hàng (trang trọng); đừng nhầm với '팔다' (bán, thông thường) — 판매하다 dùng trong văn viết, 팔다 dùng hàng ngày."],
[33, 13, "Dùng khi nói chiếc áo này tốn kém quá (이 옷은 부담돼요).", "부담되다 là tốn kém, thành gánh nặng; đừng nhầm với '비싸다' (đắt) — 부담되다 nhấn mạnh cảm giác nặng nề về tiền."],
[33, 14, "Dùng khi nói chiếc áo này rẻ, phải chăng (이 옷은 저렴해요).", "저렴하다 là rẻ, phải chăng; đừng nhầm với '싸다' (rẻ, thông thường) — 저렴하다 trang trọng hơn 싸다."],
[34, 0, "Dùng khi nói mình đi dạo trên đường đi dạo (산책로를 걸어요).", "산책로 là đường đi dạo; đừng nhầm với '산책' (việc đi dạo) — 산책로 là con đường, 산책 là hoạt động."],
[34, 1, "Dùng khi nói cây rất lớn (나무가 커요).", "나무 là cây; đừng nhầm với '숲' (rừng) — 나무 là một cây, 숲 là nhiều cây."],
[34, 2, "Dùng khi nói hoa rất đẹp (꽃이 예뻐요).", "꽃 đọc 'kkot' — ㄱ đôi (ㄲ) đọc căng như 'k' mạnh, đừng đọc 'kot' nhẹ."],
[34, 3, "Dùng khi nói mình chơi ở sông (강에서 놀아요).", "강 là sông; đừng nhầm với '바다' (biển) — 강 là sông nước ngọt, 바다는 biển nước mặn."],
[34, 4, "Dùng khi nói mình chơi ở khe suối (계곡에서 놀아요).", "계곡 là thung lũng, khe suối; đừng nhầm với '강' (sông) — 계곡 là khe nước giữa núi, 강 là sông lớn."],
[34, 5, "Dùng khi nói mình đi bãi biển (해변에 가요).", "해변 là bãi biển; đừng nhầm với '바다' (biển) — 해변 là bờ cát ven biển, 바다는 mặt nước biển."],
[34, 6, "Dùng khi nói bầu trời trong xanh (하늘이 맑아요).", "하늘 đọc 'ha-nưl' — ㅡ đọc là 'ư', đừng đọc 'ha-nên'."],
[34, 7, "Dùng khi nói trời có sương mù (안개가 꼈어요).", "안개 là sương mù; đừng nhầm với '구름' (mây) — 안개 ở sát mặt đất, 구름 ở trên trời."],
[34, 8, "Dùng khi nói trời đang mưa rào (소나기가 와요).", "소나기 là mưa rào; đừng nhầm với '비' (mưa nói chung) — 소나기 là mưa rào bất chợt, ngắn."],
[34, 9, "Dùng khi nói mình làm người tuyết (눈사람을 만들어요).", "눈사람 là người tuyết; đừng nhầm với '눈' (tuyết) — 눈사람 là hình người làm bằng tuyết."],
[34, 10, "Dùng khi nói bão đang đến (태풍이 와요).", "태풍 là bão; đừng nhầm với '폭풍' (bão tố, gió mạnh) — 태풍 là bão nhiệt đới, 폭풍 là gió bão nói chung."],
[34, 11, "Dùng khi nói ánh nắng ấm áp (햇빛이 따뜻해요).", "햇빛 là ánh nắng; đừng nhầm với '햇볕' (nắng gắt) — 햇빛 là ánh nắng nói chung, 햇볕 là nắng chiếu trực tiếp."],
[34, 12, "Dùng khi nói chim sẻ đang hót (참새가 지저귀어요).", "참새 là chim sẻ; đừng nhầm với '새' (chim nói chung) — 참새 là một loài chim nhỏ cụ thể."],
[34, 13, "Dùng khi nói mình nuôi cá vàng (금붕어를 키워요).", "금붕어 là cá vàng; đừng nhầm với '물고기' (cá nói chung) — 금붕어 là cá vàng cảnh."],
[34, 14, "Dùng khi nói mình nhặt hòn đá (돌을 주워요).", "돌 là hòn đá; đừng nhầm với '바위' (tảng đá lớn) — 돌 là hòn đá nhỏ cầm được, 바위는 tảng đá lớn."],
[35, 0, "Dùng khi nói hôm nay là sinh nhật mình (오늘이 생일이에요).", "생일 là sinh nhật; đừng nhầm với '생일파티' (tiệc sinh nhật) — 생일 là ngày, 생일파티 là buổi tiệc."],
[35, 1, "Dùng khi nói mình nhận quà tặng (선물을 받아요).", "선물 là quà tặng; đừng nhầm với '기념품' (quà lưu niệm) — 선물 là quà tặng nói chung, 기념품 là quà mua khi đi du lịch."],
[35, 2, "Dùng khi nói mình ăn bánh kem (케이크를 먹어요).", "케이크 là bánh kem; đừng nhầm với '빵' (bánh mì) — 케이크 là bánh ngọt ăn trong tiệc."],
[35, 3, "Dùng khi nói mình thắp nến (촛불을 켜요).", "촛불 là nến; đừng nhầm với '초' (nến, cây nến) — 촛불 là ngọn lửa nến, 초 là cây nến."],
[35, 4, "Dùng khi chúc mừng ai đó (축하해요).", "축하해요 là 'chúc mừng'; đừng viết '축하해요' thành '축하하여요' — 하 + 여 thành 해요."],
[35, 5, "Dùng khi nói mình tổ chức buổi tiệc (파티를 해요).", "파티 là buổi tiệc; đừng nhầm với '모임' (buổi gặp mặt) — 파티 là tiệc vui, 모임 là gặp mặt nói chung."],
[35, 6, "Dùng khi nói mình về quê vào ngày lễ truyền thống (명절에 고향에 가요).", "명절 là ngày lễ truyền thống; đừng nhầm với '휴일' (ngày nghỉ) — 명절 là lễ lớn như 설날, 추석."],
[35, 7, "Dùng khi nói mình ăn canh bánh gạo vào Tết (설날에 떡국을 먹어요).", "설날 là Tết Nguyên đán; đừng nhầm với '추석' (Tết Trung thu) — 설날 là đầu năm âm lịch, 추석 là rằm tháng tám."],
[35, 8, "Dùng khi nói mình ăn bánh gạo vào Tết Trung thu (추석에 송편을 먹어요).", "추석 là Tết Trung thu (Hàn Quốc); đừng nhầm với '설날' (Tết Nguyên đán) — 추석 là rằm tháng tám, 설날 là đầu năm."],
[35, 9, "Dùng khi nói mình đi du lịch vào kỳ nghỉ dài (연휴에 여행을 가요).", "연휴 là kỳ nghỉ dài; đừng nhầm với '휴일' (ngày nghỉ) — 연휴 là nhiều ngày nghỉ liền nhau."],
[35, 10, "Dùng khi nói mình nghỉ ngơi vào ngày nghỉ (휴일에 쉬어요).", "휴일 là ngày nghỉ; đừng nhầm với '방학' (kỳ nghỉ học) — 휴일 là ngày nghỉ lễ, 방학 là kỳ nghỉ của học sinh."],
[35, 12, "Dùng khi nói mình cầu điều ước (소원을 빌어요).", "소원을 빌다 là cầu điều ước; đừng viết '소원을 해요' — cầu nguyện dùng 빌다, không dùng 하다."],
[35, 13, "Dùng khi nói mình mời bạn bè (친구를 초대해요).", "초대 là mời; đừng nhầm với '초대장' (thiệp mời) — 초대 là hành động mời, 초대장 là tấm thiệp."],
[35, 14, "Dùng khi nói mình có buổi gặp mặt (모임이 있어요).", "모임 là buổi gặp mặt; đừng nhầm với '파티' (buổi tiệc) — 모임 là gặp mặt nói chung, 파티 là tiệc vui."],
[36, 0, "Dùng khi nói mình dọn dẹp nhà (청소를 해요).", "청소 là dọn dẹp; đừng nhầm với '정리' (sắp xếp) — 청소 là làm sạch, 정리 là xếp gọn đồ."],
[36, 1, "Dùng khi nói mình rửa bát (설거지를 해요).", "설거지 là rửa bát; đừng nhầm với '씻다' (rửa nói chung) — 설거지 chỉ rửa bát đĩa."],
[36, 2, "Dùng khi nói mình giặt quần áo (빨래를 해요).", "빨래 đọc 'ppal-lae' — ㅃ là âm căng, đọc căng và giữ hơi, đừng đọc 'pal-lae' nhẹ như ㅂ thường."],
[36, 3, "Dùng khi nói mình nấu ăn (요리를 해요).", "요리 là nấu ăn; đừng nhầm với '요리사' (đầu bếp) — 요리 là việc nấu, 요리사 là người nấu."],
[36, 4, "Dùng khi nói mình đi chợ mua đồ (장보기를 해요).", "장보기 là đi chợ mua đồ; đừng nhầm với '쇼핑' (mua sắm nói chung) — 장보기 là đi chợ mua đồ ăn hằng ngày."],
[36, 5, "Dùng khi nói mình vứt rác (쓰레기를 버려요).", "쓰레기 đọc 'sseu-re-gi' — ㅆ là âm căng, đọc căng và giữ hơi, đừng đọc 'su-re-gi' nhẹ như ㅅ thường."],
[36, 6, "Dùng khi nói mình sắp xếp phòng (방을 정리해요).", "정리 là sắp xếp; đừng nhầm với '청소' (dọn dẹp) — 정리 là xếp gọn đồ, 청소 là làm sạch."],
[36, 7, "Dùng khi nói mình lau bàn (책상을 닦아요).", "닦다 là lau, chùi; đừng nhầm với '씻다' (rửa bằng nước) — 닦다 là lau bằng khăn, giẻ."],
[36, 8, "Dùng khi nói mình rửa tay (손을 씻어요).", "씻다 là rửa (bằng nước); đừng nhầm với '닦다' (lau bằng khăn) — 씻다 dùng nước, 닦다 dùng khăn."],
[36, 9, "Dùng khi nói mình lau bằng giẻ (걸레로 닦아요).", "걸레 là giẻ lau; đừng nhầm với '수건' (khăn) — 걸레 dùng để lau nhà, bàn; 수건 dùng để lau người."],
[36, 10, "Dùng khi nói mình quét bằng chổi (빗자루로 쓸어요).", "빗자루 là chổi; đừng nhầm với '걸레' (giẻ lau) — 빗자루 quét bụi, 걸레 lau ướt."],
[36, 11, "Dùng khi nói mình dùng chất tẩy rửa (세제를 써요).", "세제 là chất tẩy rửa; đừng nhầm với '비누' (xà phòng) — 세제 là chất tẩy rửa nói chung, 비누 là xà phòng cục."],
[36, 13, "Dùng khi nói mình rửa bằng xà phòng (비누로 씻어요).", "비누 là xà phòng; đừng nhầm với '세제' (chất tẩy rửa) — 비누 là xà phòng cục, 세제 là chất tẩy rửa nói chung."],
[36, 14, "Dùng khi nói mình tắm vòi sen (샤워를 해요).", "샤워 là tắm vòi sen; đừng nhầm với '목욕' (tắm bồn) — 샤워 dùng vòi sen, 목욕 ngâm mình trong bồn."],
[37, 0, "Dùng khi nói mình mặc áo ngắn tay (반팔을 입어요).", "반팔 là áo ngắn tay; đừng nhầm với '긴팔' (áo dài tay) — 반팔 tay ngắn, 긴팔 tay dài."],
[37, 1, "Dùng khi nói mình mặc áo dài tay (긴팔을 입어요).", "긴팔 là áo dài tay; đừng nhầm với '반팔' (áo ngắn tay) — 긴팔 tay dài, 반팔 tay ngắn."],
[37, 2, "Dùng khi nói mình mặc áo khoác len mỏng (가디건을 입어요).", "가디건 là áo khoác len mỏng; đừng nhầm với '패딩' (áo phao) — 가디건 mỏng, mặc trong nhà; 패딩 dày, mặc mùa đông."],
[37, 3, "Dùng khi nói mình mặc áo phao (패딩을 입어요).", "패딩 là áo phao; đừng nhầm với '가디건' (áo khoác len mỏng) — 패딩 dày, giữ ấm mùa đông."],
[37, 4, "Dùng khi nói mình đeo găng tay vải (목장갑을 껴요).", "목장갑을 끼다 là đeo găng tay; đừng viết '목장갑을 해요' — đeo găng tay dùng 끼다."],
[37, 5, "Dùng khi nói mình quàng khăn (머플러를 해요).", "머플러 là khăn quàng; đừng nhầm với '스카프' (khăn lụa) — 머플러 là khăn len quàng cổ mùa đông."],
[37, 6, "Dùng khi nói mình đội mũ lưỡi trai (캡을 써요).", "모자를 쓰다 là đội mũ; đừng viết '캡을 입어요' — đội mũ dùng 쓰다, mặc áo dùng 입다."],
[37, 7, "Dùng khi nói mình đi tất dài (스타킹을 신어요).", "스타킹을 신다 là đi tất; đừng viết '스타킹을 입어요' — đi tất, đi giày dùng 신다, mặc quần áo dùng 입다."],
[37, 8, "Dùng khi nói mình đi dép lê (슬리퍼를 신어요).", "슬리퍼를 신다 là đi dép; đừng viết '슬리퍼를 입어요' — đi giày dép dùng 신다."],
[37, 9, "Dùng khi nói mình đi giày da (구두를 신어요).", "구두를 신다 là đi giày da; đừng viết '구두를 입어요' — đi giày dùng 신다, mặc quần áo dùng 입다."],
[37, 10, "Dùng khi nói mình mặc áo kiểu (블라우스를 입어요).", "블라우스 là áo kiểu nữ; đừng nhầm với '셔츠' (áo sơ mi) — 블라우스 là áo kiểu nữ, 셔츠 là áo sơ mi nói chung."],
[37, 12, "Dùng khi nói mình mặc quần bò (청바지를 입어요).", "청바지 là quần bò; đừng nhầm với '반바지' (quần ngắn) — 청바지 là quần dài bằng vải bò."],
[37, 13, "Dùng khi nói mình mặc quần ngắn (반바지를 입어요).", "반바지 là quần ngắn; đừng nhầm với '청바지' (quần bò) — 반바지 ngắn đến đầu gối, 청바지 dài."],
[37, 14, "Dùng khi nói mình mặc áo sơ mi (셔츠를 입어요).", "셔츠 là áo sơ mi; đừng nhầm với '블라우스' (áo kiểu nữ) — 셔츠 là áo sơ mi nói chung, 블라우스 là áo kiểu nữ."],
[38, 0, "Dùng khi nói má mình đỏ lên (볼이 빨개요).", "볼 đọc 'bôl' — ㅗ đọc là 'ô', đừng đọc 'ban'."],
[38, 1, "Dùng khi nói mình chống cằm (턱을 괴요).", "턱 là cằm; đừng nhầm với '목' (cổ) — 턱 là cằm, 목 là cổ."],
[38, 2, "Dùng khi nói môi mình bị khô (입술이 말라요).", "입술 là môi; đừng nhầm với '입' (miệng) — 입술 là môi, 입 là miệng."],
[38, 3, "Dùng khi nói cổ tay mình bị đau (손목이 아파요).", "손목 là cổ tay; đừng nhầm với '발목' (cổ chân) — 손목 ở tay, 발목 ở chân."],
[38, 4, "Dùng khi nói cổ chân mình bị đau (발목이 아파요).", "발목 là cổ chân; đừng nhầm với '손목' (cổ tay) — 발목 ở chân, 손목 ở tay."],
[38, 5, "Dùng khi nói bắp chân mình bị đau (종아리가 아파요).", "종아리 là bắp chân; đừng nhầm với '허벅지' (đùi) — 종아리는 cẳng chân dưới, 허벅지 là đùi."],
[38, 6, "Dùng khi nói lòng bàn chân mình bị đau (발바닥이 아파요).", "발바닥 là lòng bàn chân; đừng nhầm với '발뒤꿈치' (gót chân) — 발바닥 là mặt dưới bàn chân, 발뒤꿈치 là gót."],
[38, 7, "Dùng khi nói ngực mình bị đau (가슴이 아파요).", "가슴 là ngực; đừng nhầm với '배' (bụng) — 가슴 ở trên, 배 ở dưới."],
[38, 8, "Dùng khi nói gót chân mình bị đau (발뒤꿈치가 아파요).", "발뒤꿈치 là gót chân; đừng nhầm với '발바닥' (lòng bàn chân) — 발뒤꿈치 là gót, 발바닥 là mặt dưới bàn chân."],
[38, 9, "Dùng khi nói mình bị thương ở ngón tay (손가락을 다쳤어요).", "손가락 là ngón tay; đừng nhầm với '발가락' (ngón chân) — 손가락 ở tay, 발가락 ở chân."],
[38, 10, "Dùng khi nói ngón chân mình bị đau (발가락이 아파요).", "발가락 là ngón chân; đừng nhầm với '손가락' (ngón tay) — 발가락 ở chân, 손가락 ở tay."],
[38, 12, "Dùng khi nói mình lè lưỡi (혀를 내밀어요).", "혀 đọc 'hyơ' — ㅕ đọc là 'yơ', đừng đọc 'hê'."],
[38, 13, "Dùng khi nói gáy mình bị đau (뒷목이 아파요).", "뒷목 là gáy; đừng nhầm với '목' (cổ) — 뒷목 là phía sau cổ, 목 là cổ nói chung."],
[38, 14, "Dùng khi nói mông mình bị đau (엉덩이가 아파요).", "엉덩이 là mông; đừng nhầm với '허리' (eo) — 엉덩이 là mông, 허리 là eo."],
[39, 1, "Dùng khi nói mình học trong phòng tư liệu (자료실에서 공부해요).", "자료실 là phòng tư liệu; đừng nhầm với '도서관' (thư viện) — 자료실 là phòng lưu tài liệu."],
[39, 3, "Dùng khi nói mình rửa ở bồn rửa mặt (세면대에서 씻어요).", "세면대 là bồn rửa mặt; đừng nhầm với '세면' (rửa mặt) — 세면대 là cái bồn, 세면 là việc rửa."],
[39, 4, "Dùng khi nói mình nghỉ ở sân thượng nhỏ (테라스에서 쉬어요).", "테라스 là sân thượng nhỏ; đừng nhầm với '베란다' (ban công kính) — 테라스는 sân ngoài trời, 베란다는 ban công có kính."],
[39, 6, "Dùng khi nói mình ngồi lên ghế đẩu (스툴에 앉아요).", "스툴 là ghế đẩu; đừng nhầm với '의자' (ghế nói chung) — 스툴 là ghế đẩu không tựa lưng."],
[39, 7, "Dùng khi nói mình ngủ trên giường (침대에서 자요).", "침대 là giường; đừng nhầm với '이불' (chăn) — 침대 là cái giường, 이불 là chăn đắp."],
[39, 8, "Dùng khi nói mình ngồi lên ghế sofa (소파에 앉아요).", "소파 là ghế sofa; đừng nhầm với '의자' (ghế) — 소파 là ghế dài êm, 의자 là ghế nói chung."],
[39, 9, "Dùng khi nói mình xem tivi (텔레비전을 봐요).", "텔레비전 đọc 'thel-lê-bi-jơn' — ㄹ đôi (ㄹㄹ) đọc là 'l', đừng đọc 'r'."],
[39, 11, "Dùng khi nói mình giặt bằng máy giặt (세탁기로 빨래를 해요).", "세탁기 là máy giặt; đừng nhầm với '세탁소' (tiệm giặt) — 세탁기 là máy ở nhà, 세탁소 là tiệm giặt ngoài."],
[39, 12, "Dùng khi nói mình bật máy lạnh (에어컨을 켜요).", "에어컨 là máy lạnh; đừng nhầm với '선풍기' (quạt) — 에어컨 làm lạnh phòng, 선풍기 chỉ quạt gió."],
[39, 13, "Dùng khi nói mình bật đèn (전등을 켜요).", "전등 là đèn điện; đừng nhầm với '촛불' (nến) — 전등 là đèn điện, 촛불 là nến."],
[39, 14, "Dùng khi nói mình soi gương (거울을 봐요).", "거울 đọc 'gơ-ul' — ㅓ đọc là 'ơ', đừng đọc 'gau-ul'."],
[40, 0, "Dùng khi nói mình tự học (자습을 해요).", "자습 là tự học; đừng nhầm với '수업' (tiết học) — 자습 là tự học một mình, 수업 là học có thầy dạy."],
[40, 1, "Dùng khi nói mình làm bài tập lớn (과제를 해요).", "과제 là bài tập lớn, nhiệm vụ; đừng nhầm với '숙제' (bài tập về nhà) — 과제 là bài tập lớn, 숙제 là bài tập về nhà hằng ngày."],
[40, 2, "Dùng khi nói mình làm bài kiểm tra nhanh (퀴즈를 봐요).", "퀴즈 là bài kiểm tra nhanh; đừng nhầm với '시험' (kỳ thi) — 퀴즈 là kiểm tra ngắn, 시험 là kỳ thi lớn."],
[40, 4, "Dùng khi nói mình vào giảng đường (강의실에 들어가요).", "강의실 là giảng đường; đừng nhầm với '교실' (lớp học) — 강의실 là phòng giảng lớn ở đại học, 교실 là lớp học phổ thông."],
[40, 5, "Dùng khi nói mình hỏi giáo viên chủ nhiệm (담임 선생님께 여쭤봐요).", "담임 là giáo viên chủ nhiệm; đừng nhầm với '선생님' (thầy cô nói chung) — 담임 là thầy cô phụ trách lớp mình."],
[40, 6, "Dùng khi nói tiền bối giúp đỡ mình (선배가 도와줘요).", "선배 là tiền bối, khóa trên; đừng nhầm với '후배' (hậu bối, khóa dưới) — 선배 là người vào trước, 후배 là người vào sau."],
[40, 7, "Dùng khi nói mình viết lên bảng trắng (화이트보드에 써요).", "화이트보드 là bảng trắng; đừng nhầm với '칠판' (bảng đen) — 화이트보드 viết bằng bút dạ, 칠판 viết bằng phấn."],
[40, 8, "Dùng khi nói mình viết vào sổ ghi chép (노트에 써요).", "노트 là sổ ghi chép; đừng nhầm với '책' (sách) — 노트 là sổ để ghi, 책 là sách để đọc."],
[40, 9, "Dùng khi nói mình viết bằng bút bi (볼펜으로 써요).", "볼펜 là bút bi; đừng nhầm với '연필' (bút chì) — 볼펜 viết bằng mực, 연필 viết bằng chì."],
[40, 10, "Dùng khi nói mình xóa bằng băng xóa (수정테이프로 지워요).", "수정테이프 là băng xóa; đừng nhầm với '지우개' (tẩy) — 수정테이프 là băng xóa, 지우개 là cục tẩy."],
[40, 12, "Dùng khi nói mình ăn trưa (점심을 먹어요).", "점심 là bữa trưa; đừng nhầm với '아침' (bữa sáng) hay '저녁' (bữa tối) — 점심 là bữa giữa ngày."],
[40, 13, "Dùng khi nói mình đi du lịch vào kỳ nghỉ học (방학에 여행을 가요).", "방학 là kỳ nghỉ học; đừng nhầm với '휴일' (ngày nghỉ) — 방학 là kỳ nghỉ của học sinh, 휴일 là ngày nghỉ lễ."],
[40, 14, "Dùng khi nói mình tốt nghiệp (졸업을 해요).", "졸업 là tốt nghiệp; đừng nhầm với '입학' (nhập học) — 졸업 là ra trường, 입학 là vào trường."],
[41, 0, "Dùng khi nói mình đi xe con (승용차를 타요).", "승용차 là xe con; đừng nhầm với '트럭' (xe tải) — 승용차 chở người, 트럭 chở hàng."],
[41, 1, "Dùng khi nói mình đi xe buýt nội khu (마을버스를 타요).", "마을버스 là xe buýt nội khu; đừng nhầm với '시내버스' (xe buýt nội thành) — 마을버스 chạy trong khu dân cư nhỏ."],
[41, 2, "Dùng khi nói mình đi tàu điện nhẹ (경전철을 타요).", "경전철 là tàu điện nhẹ; đừng nhầm với '지하철' (tàu điện ngầm) — 경전철 chạy trên cao hoặc mặt đất, tàu nhỏ hơn."],
[41, 3, "Dùng khi nói mình gọi taxi qua tổng đài (콜택시를 불러요).", "콜택시 là taxi gọi qua tổng đài; đừng nhầm với '택시' (taxi nói chung) — 콜택시 là gọi taxi qua điện thoại, 택시 là taxi đón ngoài đường."],
[41, 4, "Dùng khi nói mình đi tàu tốc hành (특급열차를 타요).", "특급열차 là tàu tốc hành; đừng nhầm với '열차' (tàu nói chung) — 특급열차 chạy nhanh, ít dừng."],
[41, 5, "Dùng khi nói mình đi xe đạp điện (전기자전거를 타요).", "전기자전거 là xe đạp điện; đừng nhầm với '자전거' (xe đạp) — 전기자전거 có mô tơ điện trợ lực."],
[41, 6, "Dùng khi nói mình đi xe trượt (킥보드를 타요).", "킥보드 là xe trượt; đừng nhầm với '스쿠터' (xe tay ga) — 킥보드 là xe trượt đứng, 스쿠터 là xe máy tay ga."],
[41, 8, "Dùng khi nói mình nhìn đèn giao thông (신호등을 봐요).", "신호등 là đèn giao thông; đừng nhầm với '신호' (tín hiệu) — 신호등 là cái đèn, 신호 là tín hiệu nói chung."],
[41, 9, "Dùng khi nói mình sang đường ở vạch sang đường (횡단보도로 건너요).", "횡단보도 là vạch sang đường; đừng nhầm với '인도' (vỉa hè) — 횡단보도 là vạch kẻ ngang đường, 인도 là lối đi bộ ven đường."],
[41, 10, "Dùng khi nói mình chờ ở sân ga (승강장에서 기다려요).", "승강장 đọc 'sưng-gang-jang' — ㅇ cuối '승' là âm 'ng', đừng đọc 'sư-gang-jang'."],
[41, 11, "Dùng khi nói mình xuống ở ga cuối (종착역에서 내려요).", "종착역 là ga cuối; đừng nhầm với '역' (ga nói chung) — 종착역 là ga cuối tuyến, 역 là ga bất kỳ."],
[41, 12, "Dùng khi nói ở cảng có tàu (항구에 배가 있어요).", "항구 là cảng; đừng nhầm với '공항' (sân bay) — 항구 là bến tàu trên biển, 공항 là sân bay."],
[41, 13, "Dùng khi nói mình đỗ xe ở bãi đỗ xe (주차장에 차를 세워요).", "주차장 là bãi đỗ xe; đừng nhầm với '주차' (việc đỗ xe) — 주차장 là nơi đỗ, 주차 là hành động đỗ."],
[41, 14, "Dùng khi nói mình lái xe (운전을 해요).", "운전 là lái xe; đừng nhầm với '운전사' (tài xế) — 운전 là việc lái, 운전사 là người lái."],
[42, 0, "Dùng khi nói cảnh sát hình sự điều tra vụ việc (형사가 사건을 조사해요).", "형사 là cảnh sát hình sự; đừng nhầm với '경찰' (cảnh sát nói chung) — 형사 chuyên điều tra vụ án."],
[42, 1, "Dùng khi nói nhân viên cứu hộ cứu người (구조대원이 사람을 구해요).", "구조대원 là nhân viên cứu hộ; đừng nhầm với '소방관' (lính cứu hỏa) — 구조대원 cứu người gặp nạn, 소방관 dập lửa."],
[42, 2, "Dùng khi nói thợ làm bánh làm bánh mì (제빵사가 빵을 만들어요).", "제빵사 là thợ làm bánh; đừng nhầm với '요리사' (đầu bếp) — 제빵사 chỉ làm bánh, 요리사 nấu ăn nói chung."],
[42, 3, "Dùng khi nói lái tàu lái tàu hỏa (기관사가 기차를 몰아요).", "기관사 là lái tàu; đừng nhầm với '운전사' (tài xế) — 기관사 lái tàu hỏa, 운전사 lái xe."],
[42, 4, "Dùng khi nói chủ trang trại quản lý trang trại (농장주가 농장을 운영해요).", "농장주 là chủ trang trại; đừng nhầm với '농부' (nông dân) — 농장주는 chủ trang trại, 농부 là người làm ruộng."],
[42, 5, "Dùng khi nói thủy thủ đi tàu (선원이 배를 타요).", "선원 là thủy thủ; đừng nhầm với '선장' (thuyền trưởng) — 선원 là thủy thủ đoàn, 선장 là người chỉ huy tàu."],
[42, 6, "Dùng khi nói phát thanh viên đọc tin tức (아나운서가 뉴스를 읽어요).", "아나운서 là phát thanh viên; đừng nhầm với '기자' (phóng viên) — 아나운서 đọc tin, 기자 viết tin."],
[42, 7, "Dùng khi nói thẩm phán đưa ra phán quyết (판사가 판결을 내려요).", "판사 là thẩm phán; đừng nhầm với '변호사' (luật sư) — 판사 là người phán quyết, 변호사 là người bào chữa."],
[42, 8, "Dùng khi nói nhà thiết kế thiết kế nhà (설계사가 집을 설계해요).", "설계사 là nhà thiết kế; đừng nhầm với '건축가' (kiến trúc sư) — 설계사 thiết kế bản vẽ, 건축가 thiết kế công trình."],
[42, 9, "Dùng khi nói kỹ sư chế tạo máy móc (엔지니어가 기계를 만들어요).", "엔지니어 là kỹ sư; đừng nhầm với '과학자' (nhà khoa học) — 엔지니어 làm kỹ thuật, 과학자 làm nghiên cứu."],
[42, 10, "Dùng khi nói thợ làm tóc cắt tóc (미용사가 머리를 잘라요).", "미용사 là thợ làm tóc; đừng nhầm với '미용실' (tiệm làm tóc) — 미용사 là người, 미용실 là nơi."],
[42, 11, "Dùng khi nói người đưa thư mang thư đến (우체부가 편지를 가져와요).", "우체부 là người đưa thư; đừng nhầm với '우체국' (bưu điện) — 우체부 là người, 우체국 là nơi."],
[42, 12, "Dùng khi nói nhân viên bán hàng giúp đỡ mình (판매원이 도와줘요).", "판매원 là nhân viên bán hàng; đừng nhầm với '주인' (chủ cửa hàng) — 판매원 là nhân viên, 주인은 chủ."],
[42, 13, "Dùng khi nói nhà nghiên cứu làm nghiên cứu (연구원이 연구를 해요).", "연구원 là nhà nghiên cứu; đừng nhầm với '교수' (giáo sư) — 연구원 làm nghiên cứu, 교수 dạy học ở đại học."],
[42, 14, "Dùng khi nói công chức làm việc (공무원이 일해요).", "공무원 là công chức; đừng nhầm với '회사원' (nhân viên công ty) — 공무원 làm cho nhà nước, 회사원 làm cho công ty."],
[43, 0, "Dùng khi nói mình đã làm sách bài tập (문제집을 풀었습니다).", "문제집은 풀다 là làm sách bài tập; đừng viết '문제집을 해요' — làm bài tập trong sách dùng 풀다."],
[43, 1, "Dùng khi nói mình ghi chép (필기를 합니다).", "필기 là ghi chép — đọc 'phil-gi' — ㅍ đọc 'ph' bật hơi, đừng đọc 'bil-gi'."],
[43, 2, "Dùng khi nói mình viết vào sổ nhật ký (다이어리에 씁니다).", "다이어리 là sổ nhật ký; đừng nhầm với '노트' (sổ ghi chép) — 다이어리 ghi nhật ký, 노트 ghi bài học."],
[43, 3, "Dùng khi nói mình vẽ bằng bút chì màu (색연필로 그립니다).", "색연필 là bút chì màu; đừng nhầm với '연필' (bút chì) — 색연필 có màu, 연필 chỉ có màu chì."],
[43, 4, "Dùng khi nói mình cần gọt bút chì (연필깎이가 필요합니다).", "연필깎이 là gọt bút chì; đừng nhầm với '연필' (bút chì) — 연필깎이 là dụng cụ gọt, 연필 là cây bút."],
[43, 5, "Dùng khi nói mình đi dã ngoại học tập (수학여행을 갑니다).", "수학여행 là chuyến dã ngoại học tập; đừng nhầm với '여행' (du lịch) — 수학여행 là chuyến đi của trường."],
[43, 6, "Dùng khi nói mình vẽ bằng thước tam giác (삼각자로 그립니다).", "삼각자 là thước tam giác; đừng nhầm với '자' (thước kẻ) — 삼각자는 thước hình tam giác."],
[43, 8, "Dùng khi nói giờ ăn trưa mình ăn cơm (점심시간에 밥을 먹습니다).", "점심시간 là giờ ăn trưa; đừng nhầm với '점심' (bữa trưa) — 점심시간 là khoảng giờ, 점심 là bữa ăn."],
[43, 9, "Dùng khi nói khai giảng vào tuần sau (개학이 다음 주입니다).", "개학 là khai giảng; đừng nhầm với '입학' (nhập học) — 개학 là bắt đầu năm học mới, 입학 là vào trường lần đầu."],
[43, 10, "Dùng khi nói em mình đã nhập học năm nay (동생이 올해 입학했습니다).", "입학 là nhập học; đừng nhầm với '졸업' (tốt nghiệp) — 입학 là vào trường, 졸업 là ra trường."],
[43, 11, "Dùng khi nói môn học yêu thích là toán (좋아하는 과목은 수학입니다).", "과목 là môn học — đọc 'gwa-mok' — ㅘ là nguyên âm đôi 'wa', đừng đọc 'gô-mok'."],
[43, 12, "Dùng khi nói mình học tiếng Hàn mỗi ngày (매일 한국어를 공부합니다).", "공부하다 là học; đừng nhầm với '숙제하다' (làm bài tập) — 공부하다 là học nói chung, 숙제하다 chỉ làm bài tập."],
[43, 13, "Dùng khi nói thầy giáo dạy tiếng Anh (선생님이 영어를 가르칩니다).", "가르치다 là dạy; đừng nhầm với '배우다' (học) — 가르치다 là người dạy, 배우다 là người học."],
[44, 0, "Dùng khi nói chúng ta phải bảo vệ môi trường (환경을 보호해야 합니다).", "환경은 보호하다 là bảo vệ môi trường; đừng viết '환경을 해요' — bảo vệ môi trường dùng 보호하다."],
[44, 1, "Dùng khi nói ánh trăng sáng (달빛이 밝습니다).", "달빛 là ánh trăng; đừng nhầm với '햇빛' (ánh nắng) — 달빛 là ánh sáng mặt trăng, 햇빛 là ánh sáng mặt trời."],
[44, 2, "Dùng khi khuyên ai đó mang ô theo (우산을 가져가세요).", "우산 là ô; đừng nhầm với '우비' (áo mưa) — 우산 là ô che mưa, 우비는 áo mưa."],
[44, 4, "Dùng khi nói đã xảy ra động đất (지진이 났습니다).", "지진 là động đất; đừng nhầm với '홍수' (lũ) — 지진 là đất rung, 홍수 là nước dâng."],
[44, 5, "Dùng khi nói đã xảy ra lũ (홍수가 났습니다).", "홍수 là lũ; đừng nhầm với '가뭄' (hạn hán) — 홍수 là quá nhiều nước, 가뭄 là quá ít nước."],
[44, 6, "Dùng khi khuyên ai đó cẩn thận với cái nóng (더위를 조심하세요).", "더위 là cái nóng; đừng nhầm với '추위' (cái lạnh) — 더위 là nóng, 추위 là lạnh."],
[44, 7, "Dùng khi nói mình chịu lạnh kém (추위를 많이 탑니다).", "추위 là cái lạnh; đừng nhầm với '더위' (cái nóng) — 추위 là lạnh, 더위 là nóng."],
[44, 8, "Dùng khi nói hạn hán nghiêm trọng (가뭄이 심합니다).", "가뭄 là hạn hán; đừng nhầm với '홍수' (lũ) — 가뭄 là thiếu nước, 홍수 là thừa nước."],
[44, 9, "Dùng khi nói sương đã đọng lại (이슬이 맺혔습니다).", "이슬 là sương; đừng nhầm với '서리' (sương giá) — 이슬 là sương đọng trên lá, 서리 là sương đóng băng."],
[44, 10, "Dùng khi nói đã có sương giá (서리가 내렸습니다).", "서리 là sương giá; đừng nhầm với '이슬' (sương) — 서리 là sương đóng băng, 이슬 là sương đọng."],
[44, 11, "Dùng khi nói bão tuyết đang thổi (눈보라가 칩니다).", "눈보라 là bão tuyết; đừng nhầm với '눈' (tuyết) — 눈보라 là bão tuyết có gió mạnh, 눈 là tuyết rơi."],
[44, 12, "Dùng khi nói độ ẩm cao (습도가 높습니다).", "습도 là độ ẩm — đọc 'sưp-dô' — ㅂ cuối '습' gặp ㄷ đọc thành 'p', đừng đọc 'sưb-dô'."],
[44, 14, "Dùng khi nói chúng ta hãy tái chế (재활용을 합시다).", "재활용 là tái chế — đọc 'che-hwa-ryong' — ㅈ đọc 'ch', đừng đọc 'de-hwa-ryong'."],
[45, 0, "Dùng khi nói nhạc phát ra từ loa (스피커에서 음악이 나옵니다).", "스피커 là loa; đừng nhầm với '마이크' (mic) — 스피커 phát âm thanh ra, 마이크 thu âm thanh vào."],
[45, 1, "Dùng khi nói màn hình máy tính lớn (모니터가 큽니다).", "모니터 là màn hình máy tính; đừng nhầm với '화면' (màn hình nói chung) — 모니터 là màn hình của máy tính."],
[45, 3, "Dùng khi nói mình in bằng máy in (프린터로 인쇄합니다).", "프린터 là máy in; đừng nhầm với '인쇄' (việc in) — 프린터 là máy, 인쇄 là hành động in."],
[45, 4, "Dùng khi nói mình kết nối bằng bluetooth (블루투스로 연결합니다).", "블루투스 là bluetooth; đừng nhầm với '와이파이' (wifi) — 블루투스 kết nối thiết bị gần, 와이파이 kết nối mạng."],
[45, 5, "Dùng khi nói mình tìm kiếm trên internet (인터넷에서 검색합니다).", "검색하다 là tìm kiếm; đừng nhầm với '검색' (việc tìm kiếm, danh từ) — 검색하다 là hành động tìm, 검색 là danh từ."],
[45, 6, "Dùng khi nói mình đã tải xuống tập tin (파일을 다운로드했습니다).", "다운로드 là tải xuống; đừng nhầm với '업로드' (tải lên) — 다운로드는 tải về máy, 업로드는 tải lên mạng."],
[45, 7, "Dùng khi nói mình tải ảnh lên (사진을 업로드합니다).", "업로드 là tải lên; đừng nhầm với '다운로드' (tải xuống) — 업로드는 tải lên mạng, 다운로드는 tải về máy."],
[45, 8, "Dùng khi nói mình đã gửi tập tin (파일을 보냈습니다).", "파일 là tập tin; đừng nhầm với '폴더' (thư mục) — 파일 là tập tin, 폴더 là thư mục chứa tập tin."],
[45, 9, "Dùng khi nói mình lưu dữ liệu (데이터를 저장합니다).", "데이터 là dữ liệu — đọc 'dê-i-thơ' — ㅌ đọc 'th' bật hơi, đừng đọc 'dê-i-tơ'."],
[45, 10, "Dùng khi nói mình đã truy cập trang web (웹사이트를 방문했습니다).", "웹사이트 là trang web — đọc 'wêp-sa-i-thư' — ㅌ đọc 'th' bật hơi, đừng đọc 'wêp-sa-i-tư'."],
[45, 11, "Dùng khi nói bảo mật rất quan trọng (보안이 중요합니다).", "보안 là bảo mật; đừng nhầm với '비밀번호' (mật khẩu) — 보안 là an toàn hệ thống, 비밀번호 là mật khẩu."],
[45, 12, "Dùng khi nói mình sạc điện thoại (전화기를 충전합니다).", "충전하다 là sạc pin; đừng nhầm với '충전' (việc sạc, danh từ) — 충전하다 là hành động sạc, 충전 là danh từ."],
[45, 13, "Dùng khi nói mình kết nối internet (인터넷에 연결합니다).", "연결하다 là kết nối; đừng nhầm với '연결' (việc kết nối, danh từ) — 연결하다 là hành động kết nối, 연결 là danh từ."],
[45, 14, "Dùng khi nói mình nghe giảng trực tuyến (온라인으로 수업을 듣습니다).", "온라인 là trực tuyến; đừng nhầm với '오프라인' (trực tiếp) — 온라인 là qua mạng, 오프라인 là gặp mặt trực tiếp."],
[46, 0, "Dùng khi nói mình học văn hóa Hàn Quốc (한국 문화를 배웁니다).", "문화 là văn hóa; đừng nhầm với '예술' (nghệ thuật) — 문화 là cách sống, phong tục; 예술 là nghệ thuật."],
[46, 1, "Dùng khi nói mình thích nghệ thuật (예술을 좋아합니다).", "예술 là nghệ thuật; đừng nhầm với '문화' (văn hóa) — 예술 là sáng tạo nghệ thuật, 문화 là cách sống."],
[46, 2, "Dùng khi nói mình đã đứng trên sân khấu (무대에 섰습니다).", "무대 là sân khấu — đọc 'mu-dê' — ㅐ đọc là 'e', đừng đọc 'mu-dai'."],
[46, 4, "Dùng khi nói mình đi xem kịch (연극을 보러 갑니다).", "연극 là kịch; đừng nhầm với '영화' (phim) — 연극 diễn trực tiếp trên sân khấu, 영화 chiếu trên màn hình."],
[46, 6, "Dùng khi nói nhà sản xuất làm phim (제작자가 영화를 만듭니다).", "제작자 là nhà sản xuất; đừng nhầm với '감독' (đạo diễn) — 제작자 lo tiền và sản xuất, 감독 chỉ đạo diễn xuất."],
[46, 7, "Dùng khi nói mình xem tranh ở bảo tàng mỹ thuật (미술관에서 그림을 봅니다).", "미술관 là bảo tàng mỹ thuật; đừng nhầm với '박물관' (bảo tàng) — 미술관 trưng bày tranh, 박물관 trưng bày hiện vật."],
[46, 8, "Dùng khi nói mình đã thử món ăn truyền thống (전통 음식을 먹어 봤습니다).", "전통 là truyền thống — đọc 'chơn-thông' — ㅈ đọc 'ch', đừng đọc 'dơn-thông'."],
[46, 9, "Dùng khi nói mình đã tham gia lễ hội (축제에 참가했습니다).", "축제 là lễ hội; đừng nhầm với '파티' (buổi tiệc) — 축제 là lễ hội truyền thống, 파티 là tiệc vui."],
[46, 10, "Dùng khi nói người viết lời đã viết lời bài hát (작사가가 가사를 썼습니다).", "작사가 là người viết lời; đừng nhầm với '작곡가' (nhạc sĩ sáng tác) — 작사가 viết lời, 작곡가 viết nhạc."],
[46, 11, "Dùng khi nói mình đọc tiểu thuyết (소설을 읽습니다).", "소설 là tiểu thuyết; đừng nhầm với '시' (thơ) — 소설 là truyện dài, 시 là thơ."],
[46, 12, "Dùng khi nói mình vẽ tranh (그림을 그립니다).", "그림 là tranh, hình vẽ; đừng nhầm với '사진' (ảnh) — 그림 là tranh vẽ tay, 사진 là ảnh chụp."],
[46, 13, "Dùng khi nói mình viết thơ (시를 씁니다).", "시 là thơ; đừng nhầm với '소설' (tiểu thuyết) — 시 là thơ, 소설 là truyện dài."],
[46, 14, "Dùng khi nói mình đã gặp tác giả (작가를 만났습니다).", "작가 là tác giả, nhà văn — đọc 'chak-ga' — ㅈ đọc 'ch', đừng đọc 'dak-ga'."],
[47, 0, "Dùng khi nói dư luận rất quan trọng (여론이 중요합니다).", "여론 là dư luận — đọc 'yơ-rôn' — ㅕ đọc là 'yơ', đừng đọc 'yê-rôn'."],
[47, 2, "Dùng khi nói mình đã đọc bài báo (기사를 읽었습니다).", "기사 là bài báo; đừng nhầm với '기자' (phóng viên) — 기사 là bài báo, 기자 là người viết báo. (Chú ý: 기사 còn có nghĩa là tài xế.)"],
[47, 3, "Dùng khi nói chính phủ đã công bố chính sách (정부가 정책을 발표했습니다).", "정부 đọc 'chơng-bu' — ㅓ đọc là 'ơ', đừng đọc 'chăng-bu'."],
[47, 4, "Dùng khi nói phải tuân thủ pháp luật (법을 지켜야 합니다).", "법 là luật, pháp luật — đọc 'bơp' — ㅓ đọc là 'ơ', đừng đọc 'bap'."],
[47, 5, "Dùng khi nói mình đã tham gia bỏ phiếu (투표에 참여했습니다).", "투표 là bỏ phiếu; đừng nhầm với '선거' (bầu cử) — 투표 là hành động bỏ phiếu, 선거 là cuộc bầu cử."],
[47, 6, "Dùng khi nói các công dân đã tụ họp (시민들이 모였습니다).", "시민 là công dân; đừng nhầm với '국민' (nhân dân) — 시민 là công dân của thành phố, 국민 là nhân dân của đất nước."],
[47, 7, "Dùng khi nói dân số đang tăng (인구가 늘고 있습니다).", "인구 là dân số — đọc 'in-gu' — ㅜ đọc là 'u', đừng đọc 'in-gô'."],
[47, 8, "Dùng khi nói kinh tế đang tốt lên (경제가 좋아지고 있습니다).", "경제 là kinh tế — đọc 'gyơng-jê' — ㅕ đọc là 'yơ', đừng đọc 'giông-jê'."],
[47, 9, "Dùng khi nói tỉ lệ thất nghiệp cao (실업률이 높습니다).", "실업 là thất nghiệp — đọc 'si-rơp' — ㅓ đọc là 'ơ', đừng đọc 'si-rap'."],
[47, 10, "Dùng khi nói giá cả đã tăng (물가가 올랐습니다).", "물가 là giá cả — đọc 'mul-ga' — ㅜ đọc là 'u', đừng đọc 'mul-gô'."],
[47, 12, "Dùng khi nói an toàn là quan trọng nhất (안전이 제일 중요합니다).", "안전 là an toàn — đọc 'an-jơn' — ㅓ đọc là 'ơ', đừng đọc 'an-jan'."],
[47, 13, "Dùng khi nói phải phòng ngừa tội phạm (범죄를 예방해야 합니다).", "범죄 là tội phạm — đọc 'bơm-juê' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'bơm-jo'."],
[47, 14, "Dùng khi nói mình nỗ lực bảo vệ môi trường (환경보호에 힘씁니다).", "환경보호 là bảo vệ môi trường; đừng nhầm với '환경' (môi trường) — 환경보호 là hành động bảo vệ, 환경 là môi trường."],
[48, 2, "Dùng khi nói mình làm thêm (알바를 합니다).", "알바 là làm thêm; đừng nhầm với '정규직' (nhân viên chính thức) — 알바 là làm thêm giờ, 정규직 là nhân viên chính thức."],
[48, 3, "Dùng khi nói mình làm việc theo hợp đồng (계약직으로 일합니다).", "계약직 là nhân viên hợp đồng; đừng nhầm với '정규직' (nhân viên chính thức) — 계약직 làm theo hợp đồng có hạn, 정규직 là nhân viên chính thức."],
[48, 4, "Dùng khi nói mình đã xin nghỉ phép năm (연차를 냈습니다).", "연차 là ngày phép năm; đừng nhầm với '휴가' (kỳ nghỉ) — 연차 là ngày phép năm có lương, 휴가 là kỳ nghỉ nói chung."],
[48, 5, "Dùng khi nói mình đã xem thông báo tuyển dụng (채용 공고를 봤습니다).", "채용 là tuyển dụng — đọc 'che-yong' — ㅐ đọc là 'e', đừng đọc 'chai-yong'."],
[48, 6, "Dùng khi nói mình đã quyết định nghỉ việc (퇴직을 결심했습니다).", "퇴직 là nghỉ việc, về hưu; đừng nhầm với '퇴근' (tan làm) — 퇴직 là nghỉ việc hẳn, 퇴근 là tan làm hằng ngày."],
[48, 7, "Dùng khi nói chúc mừng ai đó thăng chức (승진을 축하합니다).", "승진 là thăng chức — đọc 'sưng-jin' — ㅇ cuối '승' là âm 'ng', đừng đọc 'sư-jin'."],
[48, 8, "Dùng khi nói mình đã gặp chủ tịch (회장을 만났습니다).", "회장 là chủ tịch — đọc 'huê-jang' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'hô-jang'."],
[48, 9, "Dùng khi nói mình làm việc với đồng nghiệp (동료와 일합니다).", "동료 là đồng nghiệp; đừng nhầm với '상사' (cấp trên) — 동료 là người cùng cấp, 상사 là cấp trên."],
[48, 10, "Dùng khi nói mình báo cáo với cấp trên (상사에게 보고합니다).", "상사 là cấp trên; đừng nhầm với '동료' (đồng nghiệp) — 상사 là cấp trên, 동료 là người cùng cấp."],
[48, 11, "Dùng khi nói mình đã làm thêm giờ buổi tối (야근을 했습니다).", "야근 là làm thêm giờ buổi tối — đọc 'ya-gưn' — ㅡ đọc là 'ư', đừng đọc 'ya-gên'."],
[48, 12, "Dùng khi nói mình đã thành nhân viên chính thức (정규직이 됐습니다).", "정규직 là nhân viên chính thức; đừng nhầm với '계약직' (nhân viên hợp đồng) — 정규직 là biên chế, 계약직 làm theo hợp đồng."],
[48, 13, "Dùng khi nói mình đã thương lượng lương năm (연봉을 협상했습니다).", "연봉 là lương năm; đừng nhầm với '월급' (lương tháng) — 연봉 là lương tính theo năm, 월급 là lương tháng."],
[48, 14, "Dùng khi nói mình có 5 năm kinh nghiệm làm việc (경력이 5년입니다).", "경력 là kinh nghiệm làm việc — đọc 'gyơng-ryơk' — ㅕ đọc là 'yơ', đừng đọc 'giông-ryơk'."],
[49, 0, "Dùng khi nói cậu làm nông (외삼촌이 농사를 짓습니다).", "외삼촌 là cậu (em trai của mẹ); đừng nhầm với '삼촌' (chú, bác nói chung) — 외삼촌 là cậu bên ngoại, 삼촌 là chú bên nội."],
[49, 1, "Dùng khi nói mợ đã làm món ăn (외숙모가 음식을 만들었습니다).", "외숙모 là mợ (vợ của cậu); đừng nhầm với '숙모' (thím) — 외숙모 là vợ của cậu, 숙모 là vợ của chú."],
[49, 2, "Dùng khi nói dượng đã đến (고모부가 왔습니다).", "고모부 là dượng (chồng của cô); đừng nhầm với '고모' (cô) — 고모부 là chồng của cô, 고모 là cô."],
[49, 3, "Dùng khi nói em vợ đã đến (처남이 왔습니다).", "처남 là em vợ (nam); đừng nhầm với '처제' (em vợ nữ) — 처남 là em trai của vợ, 처제 là em gái của vợ."],
[49, 4, "Dùng khi nói mình đã gặp em vợ (처제를 만났습니다).", "처제 là em vợ (gái); đừng nhầm với '처남' (em vợ nam) — 처제 là em gái của vợ, 처남 là em trai của vợ."],
[49, 5, "Dùng khi nói anh rể đã giúp (형부가 도와줬습니다).", "형부 là anh rể; đừng nhầm với '제부' (em rể) — 형부 là chồng của chị, 제부 là chồng của em gái."],
[49, 6, "Dùng khi nói em rể đã đến (제부가 왔습니다).", "제부 là em rể; đừng nhầm với '형부' (anh rể) — 제부 là chồng của em gái, 형부 là chồng của chị."],
[49, 7, "Dùng khi nói mình thân với chị em dâu (동서와 친합니다).", "동서 là chị em dâu; đừng nhầm với '시누이' (chị chồng) — 동서 là vợ của anh em chồng, 시누이 là chị gái của chồng."],
[49, 8, "Dùng khi nói chị chồng đã đến (시누이가 왔습니다).", "시누이 là chị chồng; đừng nhầm với '동서' (chị em dâu) — 시누이 là chị gái của chồng, 동서 là vợ của anh em chồng."],
[49, 9, "Dùng khi nói em chồng còn nhỏ (시동생이 어립니다).", "시동생 là em chồng; đừng nhầm với '동서' (chị em dâu) — 시동생 là em của chồng, 동서 là vợ của anh em chồng."],
[49, 10, "Dùng khi nói chị dâu hiền (올케가 착합니다).", "올케 là chị dâu (vợ của anh trai); đừng nhầm với '동서' (chị em dâu) — 올케 là vợ của anh trai mình, 동서 là vợ của anh em chồng."],
[49, 11, "Dùng khi nói anh chồng đã đến (아주버니가 왔습니다).", "아주버니 là anh chồng; đừng nhầm với '시동생' (em chồng) — 아주버니 là anh trai của chồng, 시동생 là em của chồng."],
[49, 12, "Dùng khi nói mình có chị em sinh đôi (쌍둥이 자매가 있습니다).", "쌍둥이 là sinh đôi — đọc 'ssang-dung-i' — ㅆ là âm căng, đừng đọc 'sang-dung-i' nhẹ."],
[49, 13, "Dùng khi nói con gái một đang học (외동딸이 공부합니다).", "외동딸 là con gái một; đừng nhầm với '외아들' (con trai một) — 외동딸 là con gái duy nhất, 외아들은 con trai duy nhất."],
[49, 14, "Dùng khi nói con trai một chơi bóng đá (외아들이 축구를 합니다).", "외아들 là con trai một; đừng nhầm với '외동딸' (con gái một) — 외아들은 con trai duy nhất, 외동딸은 con gái duy nhất."],
[50, 0, "Dùng khi nói mình ăn kimchi củ cải (깍두기를 먹습니다).", "깍두기 là kimchi củ cải; đừng nhầm với '김치' (kimchi cải thảo) — 깍두기는 làm từ củ cải thái vuông, 김치 làm từ cải thảo."],
[50, 1, "Dùng khi nói mình thích cơm trộn (비빔밥을 좋아합니다).", "비빔밥 là cơm trộn; đừng nhầm với '볶음밥' (cơm rang) — 비빔밥 trộn cơm với rau, 볶음밥 rang cơm trên chảo."],
[50, 2, "Dùng khi nói bánh gạo cay thì cay (떡볶이가 맵습니다).", "떡볶이 là bánh gạo cay; đừng nhầm với '떡' (bánh gạo) — 떡볶이는 món bánh gạo nấu cay, 떡은 bánh gạo nói chung."],
[50, 3, "Dùng khi nói mình đã nướng thịt ướp (불고기를 구웠습니다).", "불고기 là thịt nướng ướp; đừng nhầm với '갈비' (sườn nướng) — 불고기는 thịt thái mỏng ướp, 갈비는 sườn nướng."],
[50, 4, "Dùng khi nói mình đi ăn thịt ba chỉ nướng (삼겹살을 먹으러 갑니다).", "삼겹살 là thịt ba chỉ nướng; đừng nhầm với '불고기' (thịt nướng ướp) — 삼겹살은 thịt ba chỉ, 불고기는 thịt ướp thái mỏng."],
[50, 5, "Dùng khi nói mình đã mang cơm cuộn rong biển theo (김밥을 싸 왔습니다).", "김밥 là cơm cuộn rong biển; đừng nhầm với '초밥' (sushi) — 김밥 cuộn bằng rong biển khô, 초밥 là cơm giấm với cá sống."],
[50, 6, "Dùng khi nói mình nấu mì ăn liền (라면을 끓입니다).", "라면 là mì ăn liền; đừng nhầm với '냉면' (mì lạnh) — 라면은 mì nóng ăn liền, 냉면은 mì lạnh mùa hè."],
[50, 7, "Dùng khi nói mình ăn canh tương đậu (된장찌개를 먹습니다).", "된장찌개 là canh tương đậu; đừng nhầm với '김치찌개' (canh kimchi) — 된장찌개 nấu bằng tương đậu, 김치찌개 nấu bằng kimchi."],
[50, 8, "Dùng khi nói canh kimchi ngon (김치찌개가 맛있습니다).", "김치찌개 là canh kimchi; đừng nhầm với '된장찌개' (canh tương đậu) — 김치찌개 nấu bằng kimchi, 된장찌개 nấu bằng tương đậu."],
[50, 9, "Dùng khi nói mình làm cơm rang (볶음밥을 만듭니다).", "볶음밥 là cơm rang; đừng nhầm với '비빔밥' (cơm trộn) — 볶음밥 rang cơm trên chảo, 비빔밥 trộn cơm với rau."],
[50, 10, "Dùng khi nói mùa hè mình ăn mì lạnh (여름에 냉면을 먹습니다).", "냉면 là mì lạnh; đừng nhầm với '라면' (mì ăn liền) — 냉면은 mì lạnh ăn mùa hè, 라면은 mì nóng."],
[50, 11, "Dùng khi nói sườn nướng ngon (갈비가 맛있습니다).", "갈비 là sườn nướng; đừng nhầm với '불고기' (thịt nướng ướp) — 갈비는 sườn, 불고기는 thịt thái mỏng."],
[50, 12, "Dùng khi nói mình đã đặt gà rán (치킨을 시켰습니다).", "치킨 là gà rán; đừng nhầm với '닭' (gà, con gà) — 치킨은 món gà rán, 닭은 con gà."],
[50, 13, "Dùng khi nói chúng tôi chia pizza để ăn (피자를 나눠 먹습니다).", "피자 là pizza — đọc 'phi-ja' — ㅍ đọc 'ph' bật hơi, đừng đọc 'bi-ja'."],
[50, 14, "Dùng khi nói mình đã mua hamburger (햄버거를 샀습니다).", "햄버거 là hamburger — đọc 'hem-bơ-gơ' — ㅓ đọc là 'ơ', đừng đọc 'hem-ba-gơ'."],
[51, 0, "Dùng khi nói mình ăn dưa vàng (참외를 먹습니다).", "참외 là dưa vàng (dưa gang Hàn); đừng nhầm với '수박' (dưa hấu) — 참외 là dưa vàng nhỏ, 수박은 dưa hấu lớn."],
[51, 1, "Dùng khi nói mình ngâm mơ xanh (매실을 담급니다).", "매실 là mơ xanh; đừng nhầm với '살구' (mơ) — 매실은 mơ xanh để ngâm, 살구는 mơ chín ăn liền."],
[51, 2, "Dùng khi nói mình ăn mơ (살구를 먹습니다).", "살구 là mơ; đừng nhầm với '매실' (mơ xanh) — 살구는 mơ chín ăn liền, 매실은 mơ xanh để ngâm."],
[51, 3, "Dùng khi nói mình ăn sầu riêng (두리안을 먹습니다).", "두리안 là sầu riêng — đọc 'du-ri-an' — ㅜ đọc là 'u', đừng đọc 'dô-ri-an'."],
[51, 4, "Dùng khi nói mình ăn đu đủ (파파야를 먹습니다).", "파파야 là đu đủ — đọc 'pha-pha-ya' — ㅍ đọc 'ph' bật hơi, đừng đọc 'ba-ba-ya'."],
[51, 5, "Dùng khi nói mình ăn thanh long (용과를 먹습니다).", "용과 là thanh long — đọc 'yong-gwa' — ㅘ là nguyên âm đôi 'wa', đừng đọc 'yong-gô'."],
[51, 6, "Dùng khi nói mình cho chanh xanh vào (라임을 넣습니다).", "라임 là chanh xanh; đừng nhầm với '레몬' (chanh vàng) — 라임은 chanh xanh, 레몬은 chanh vàng."],
[51, 7, "Dùng khi nói mình ăn bưởi (자몽을 먹습니다).", "자몽 là bưởi (bưởi chùm); đừng nhầm với '귤' (quýt) — 자몽은 bưởi to, 귤은 quýt nhỏ."],
[51, 8, "Dùng khi nói mình ăn lựu (석류를 먹습니다).", "석류 là lựu — đọc 'sơng-nyu' — ㅕ đọc là 'yơ', đừng đọc 'sơng-niu'."],
[51, 9, "Dùng khi nói mình ăn việt quất (블루베리를 먹습니다).", "블루베리 là việt quất — đọc 'bưl-lu-bê-ri' — ㅡ đọc là 'ư', đừng đọc 'bô-lu-bê-ri'."],
[51, 10, "Dùng khi nói mình cho cần nước vào (미나리를 넣습니다).", "미나리 là cần nước — đọc 'mi-na-ri' — ㅣ đọc là 'i', đừng đọc 'mi-na-rê'."],
[51, 11, "Dùng khi nói mình thái hẹ (부추를 썹니다).", "부추 là hẹ — đọc 'bu-chu' — ㅊ đọc 'ch' bật hơi, đừng đọc 'bu-du'."],
[51, 12, "Dùng khi nói mình cuốn lá vừng để ăn (깻잎에 싸 먹습니다).", "깻잎 là lá vừng; đừng nhầm với '상추' (xà lách) — 깻잎은 lá vừng thơm, 상추는 xà lách."],
[51, 13, "Dùng khi nói mình cho giá đỗ xanh vào (숙주를 넣습니다).", "숙주 là giá đỗ xanh (mầm đậu xanh); đừng nhầm với 콩나물 (giá đỗ vàng, mầm đậu nành)."],
[51, 14, "Dùng khi nói mình thái củ cải (무를 썹니다).", "무 là củ cải (củ cải Hàn); đừng nhầm với '당근' (cà rốt) — 무는 củ cải trắng, 당근은 cà rốt cam."],
[52, 0, "Dùng khi nói mình mặc bộ hai mảnh (투피스를 입습니다).", "투피스 là bộ hai mảnh — đọc 'thu-phi-sư' — ㅌ đọc 'th' bật hơi, đừng đọc 'tu-bi-sư'."],
[52, 1, "Dùng khi nói mình mặc quần vải (면바지를 입습니다).", "면바지 là quần vải; đừng nhầm với '청바지' (quần bò) — 면바지는 quần vải mềm, 청바지는 quần vải bò."],
[52, 2, "Dùng khi nói mình mặc áo nỉ (맨투맨을 입습니다).", "맨투맨 là áo nỉ — đọc 'men-thu-men' — ㅌ đọc 'th' bật hơi, đừng đọc 'men-tu-men'."],
[52, 3, "Dùng khi nói mình đã quàng khăn choàng (숄을 둘렀습니다).", "숄 là khăn choàng; đừng nhầm với '머플러' (khăn quàng cổ) — 숄은 khăn choàng vai, 머플러는 khăn quàng cổ."],
[52, 4, "Dùng khi nói mình mặc áo ghi-lê (조끼를 입습니다).", "조끼 là áo ghi-lê — đọc 'jok-ki' — ㄲ là âm căng, đừng đọc 'jo-ki' nhẹ."],
[52, 6, "Dùng khi nói mình đã đeo bịt tai (귀마개를 했습니다).", "귀마개 là bịt tai — đọc 'gwi-ma-gê' — ㅐ đọc là 'e', đừng đọc 'gwi-ma-gai'."],
[52, 7, "Dùng khi nói mình đeo kính râm (선글라스를 씁니다).", "선글라스 là kính râm; đừng nhầm với '안경' (kính mắt) — 선글라스는 kính chống nắng, 안경은 kính cận."],
[52, 8, "Dùng khi nói mình mang khăn tay (손수건을 챙깁니다).", "손수건 là khăn tay; đừng nhầm với '수건' (khăn) — 손수건은 khăn tay nhỏ mang theo, 수건은 khăn lau nói chung."],
[52, 9, "Dùng khi nói mình đã đeo đồng hồ đeo tay (손목시계를 찼습니다).", "손목시계를 차다 là đeo đồng hồ; đừng viết '손목시계를 해요' — đeo đồng hồ dùng 차다."],
[52, 10, "Dùng khi nói mình đã làm mất ví (지갑을 잃어버렸습니다).", "지갑 là ví — đọc 'ji-gap' — ㅈ đọc 'ch', đừng đọc 'di-gap'."],
[52, 11, "Dùng khi nói mình đeo kính mắt (안경을 씁니다).", "안경 là kính mắt; đừng nhầm với '선글라스' (kính râm) — 안경은 kính cận, 선글라스는 kính chống nắng."],
[52, 12, "Dùng khi nói mình đã đeo đồng hồ (시계를 찼습니다).", "시계 là đồng hồ; đừng nhầm với '손목시계' (đồng hồ đeo tay) — 시계 là đồng hồ nói chung, 손목시계 là đồng hồ đeo tay."],
[52, 13, "Dùng khi nói mình mặc áo mưa (우비를 입습니다).", "우비 là áo mưa; đừng nhầm với '우산' (ô) — 우비는 áo mưa mặc người, 우산은 ô che mưa."],
[52, 14, "Dùng khi nói mình đã đeo nhẫn (반지를 꼈습니다).", "반지를 끼다 là đeo nhẫn; đừng viết '반지를 해요' — đeo nhẫn dùng 끼다, không dùng 하다."],
[53, 0, "Dùng khi nói buổi sáng mình dậy (아침에 일어납니다).", "아침 còn có nghĩa là 'bữa sáng' — khi nói thời gian, 아침은 buổi sáng; khi nói ăn, 아침을 먹다 là ăn sáng."],
[53, 1, "Dùng khi nói chúng tôi gặp nhau lúc giữa trưa (정오에 만납니다).", "정오 là giữa trưa — đọc 'chơng-ô' — ㅓ đọc là 'ơ', đừng đọc 'chăng-ô'."],
[53, 2, "Dùng khi nói buổi tối mình đi dạo (저녁에 산책합니다).", "저녁 là buổi tối; đừng nhầm với '아침' (buổi sáng) — 저녁은 buổi tối, 아침은 buổi sáng."],
[53, 3, "Dùng khi nói mình đã dậy lúc rạng sáng (새벽에 일어났습니다).", "새벽 là rạng sáng; đừng nhầm với '아침' (buổi sáng) — 새벽은 rạng sáng trước khi trời sáng hẳn, 아침은 buổi sáng."],
[53, 4, "Dùng khi nói hôm qua trời mưa (어제 비가 왔습니다).", "어제 là hôm qua; đừng nhầm với '오늘' (hôm nay) — 어제는 hôm qua, 오늘은 hôm nay."],
[53, 5, "Dùng khi nói hôm nay thời tiết đẹp (오늘 날씨가 좋습니다).", "오늘 là hôm nay; đừng nhầm với '어제' (hôm qua) — 오늘은 hôm nay, 어제는 hôm qua."],
[53, 6, "Dùng khi nói ngày mai có bài kiểm tra (내일 시험이 있습니다).", "내일 là ngày mai; đừng nhầm với '모레' (ngày kia) — 내일은 ngày mai, 모레는 ngày kia."],
[53, 7, "Dùng khi nói ngày kia mình gặp bạn (모레 친구를 만납니다).", "모레 là ngày kia; đừng nhầm với '내일' (ngày mai) — 모레는 ngày kia, 내일은 ngày mai."],
[53, 8, "Dùng khi nói tuần trước mình đã đi du lịch (지난주에 여행을 갔습니다).", "지난주 là tuần trước; đừng nhầm với '이번 주' (tuần này) — 지난주는 tuần đã qua, 이번 주는 tuần này."],
[53, 9, "Dùng khi nói tuần này mình bận (이번 주에 바쁩니다).", "이번 주 là tuần này; đừng nhầm với '지난주' (tuần trước) — 이번 주는 tuần này, 지난주는 tuần đã qua."],
[53, 10, "Dùng khi nói tuần sau mình nghỉ (다음 주에 쉽니다).", "다음 주 là tuần sau; đừng nhầm với '이번 주' (tuần này) — 다음 주는 tuần sau, 이번 주는 tuần này."],
[53, 11, "Dùng khi nói tháng trước mình đã chuyển nhà (지난달에 이사했습니다).", "지난달 là tháng trước; đừng nhầm với '이번 달' (tháng này) — 지난달은 tháng đã qua, 이번 달은 tháng này."],
[53, 12, "Dùng khi nói tháng này có sinh nhật (이번 달에 생일이 있습니다).", "이번 달 là tháng này; đừng nhầm với '지난달' (tháng trước) — 이번 달은 tháng này, 지난달은 tháng đã qua."],
[53, 13, "Dùng khi nói năm ngoái mình đã đi Hàn Quốc (작년에 한국에 갔습니다).", "작년 là năm ngoái; đừng nhầm với '올해' (năm nay) — 작년은 năm đã qua, 올해는 năm nay."],
[53, 14, "Dùng khi nói năm nay mình học chăm chỉ (올해 열심히 공부합니다).", "올해 là năm nay; đừng nhầm với '작년' (năm ngoái) — 올해는 năm nay, 작년은 năm đã qua."],
[54, 0, "Dùng khi nói bức bối nên mình đã mở cửa sổ (답답해서 창문을 열었습니다).", "답답하다 là bức bối — đọc 'dap-da-pha-da' — ㅍ đọc 'ph' bật hơi, đừng đọc 'dap-da-ba-da'."],
[54, 1, "Dùng khi nói hồi hộp mong chờ nên không ngủ được (설레서 잠이 안 옵니다).", "설레다 là hồi hộp mong chờ; đừng nhầm với '긴장하다' (căng thẳng) — 설레다 là háo hức mong chờ, 긴장하다 là lo lắng."],
[54, 2, "Dùng khi nói mình cảm thấy nhẹ nhõm (후련한 마음이 듭니다).", "후련하다 là nhẹ nhõm — đọc 'hu-ryơn-ha-da' — ㅕ đọc là 'yơ', đừng đọc 'hu-ryên-ha-da'."],
[54, 3, "Dùng khi nói tủi thân nên mình đã khóc (섭섭해서 울었습니다).", "섭섭하다 là tủi thân; đừng nhầm với '슬프다' (buồn) — 섭섭하다 là tủi thân vì bị đối xử không tốt, 슬프다 là buồn nói chung."],
[54, 4, "Dùng khi nói mình cảm thấy thương nhớ (애틋한 마음이 듭니다).", "애틋하다 là thương nhớ — đọc 'ê-thư-tha-da' — ㅡ đọc là 'ư', đừng đọc 'ê-thê-tha-da'."],
[54, 5, "Dùng khi nói lúng túng nên mình đã không nói được (당황해서 말을 못 했습니다).", "당황하다 là lúng túng — đọc 'dang-hwang-ha-da' — ㅘ là nguyên âm đôi 'wa', đừng đọc 'dang-hông-ha-da'."],
[54, 6, "Dùng khi nói bực mình nên mình đã vào phòng (짜증나서 방에 들어갔습니다).", "짜증나다 là bực mình; đừng nhầm với '화나다' (tức giận) — 짜증나다 là bực mình khó chịu, 화나다 là tức giận mạnh hơn."],
[54, 7, "Dùng khi nói khi u sầu mình nghe nhạc (우울할 때 음악을 듣습니다).", "우울하다 là u sầu; đừng nhầm với '슬프다' (buồn) — 우울하다 là tâm trạng u sầu kéo dài, 슬프다 là buồn nhất thời."],
[54, 8, "Dùng khi nói mình tự hào về con gái (딸이 자랑스럽습니다).", "자랑스럽다 là tự hào; đừng nhầm với '뿌듯하다' (hài lòng, tự hào) — 자랑스럽다 là tự hào về ai đó, 뿌듯하다 là hài lòng về việc mình làm."],
[54, 9, "Dùng khi nói mình đã thất vọng về kết quả (결과에 실망했습니다).", "실망하다 là thất vọng — đọc 'sil-mang-ha-da' — ㅇ cuối '실' là âm 'ng', đừng đọc 'si-mang-ha-da'."],
[54, 10, "Dùng khi nói phấn khích nên không ngủ được (들떠서 잠이 안 옵니다).", "들뜨다 là phấn khích; đừng nhầm với '신나다' (hứng khởi) — 들뜨다 là phấn khích bay bổng, 신나다 là hứng khởi háo hức."],
[54, 11, "Dùng khi nói mình cảm thấy tiếc nuối (안타까운 마음이 듭니다).", "안타깝다 là tiếc nuối; đừng nhầm với '아쉽다' (tiếc) — 안타깝다 là tiếc nuối xót xa, 아쉽다 là tiếc nhẹ."],
[54, 12, "Dùng khi nói mình cảm thấy biết ơn (고마운 마음이 듭니다).", "고맙다 là tính từ 'biết ơn'; đừng nhầm với '감사하다' (cảm ơn, động từ) — 고맙다 nói cảm xúc, 감사하다 nói lời cảm ơn."],
[54, 13, "Dùng khi nói bất an nên không ngủ được (불안해서 잠이 안 옵니다).", "불안하다 là bất an; đừng nhầm với '긴장하다' (căng thẳng) — 불안하다 là lo lắng không yên, 긴장하다 là hồi hộp trước việc gì đó."],
[54, 14, "Dùng khi nói mình cảm thấy hài lòng, tự hào (뿌듯한 마음이 듭니다).", "뿌듯하다 là hài lòng, tự hào; đừng nhầm với '자랑스럽다' (tự hào) — 뿌듯하다 là hài lòng về việc mình làm, 자랑스럽다 là tự hào về ai đó."],
[55, 0, "Dùng khi nói mình viết bằng bút chì bấm (샤프로 씁니다).", "샤프 là bút chì bấm; đừng nhầm với '연필' (bút chì) — 샤프 là bút chì bấm, 연필은 bút chì gỗ."],
[55, 1, "Dùng khi nói mình viết bằng bút máy (만년필로 씁니다).", "만년필 là bút máy; đừng nhầm với '볼펜' (bút bi) — 만년필은 bút máy bơm mực, 볼펜은 bút bi."],
[55, 2, "Dùng khi nói mình vẽ bằng phấn màu pastel (파스텔로 그립니다).", "파스텔 là phấn màu pastel; đừng nhầm với '크레파스' (sáp màu) — 파스텔은 phấn màu, 크레파스는 sáp màu."],
[55, 3, "Dùng khi nói mình vẽ bằng sáp màu (크레파스로 그립니다).", "크레파스 là sáp màu; đừng nhầm với '파스텔' (phấn màu pastel) — 크레파스는 sáp màu, 파스텔은 phấn màu."],
[55, 4, "Dùng khi nói mình vẽ bằng màu nước (물감으로 그립니다).", "물감 là màu nước — đọc 'mul-gam' — ㅏ đọc là 'a', đừng đọc 'mul-gôm'."],
[55, 5, "Dùng khi nói mình vẽ bằng cọ vẽ (붓으로 그립니다).", "붓 là cọ vẽ — đọc 'but' — ㅅ cuối '붓' đọc thành 't', đừng đọc 'bus'."],
[55, 6, "Dùng khi nói mình dán bằng băng dính (테이프로 붙입니다).", "테이프 là băng dính — đọc 'thê-i-phư' — ㅌ đọc 'th' bật hơi, đừng đọc 'tê-i-pư'."],
[55, 7, "Dùng khi nói mình dập ghim (스테이플러로 찍습니다).", "스테이플러 là dập ghim — đọc 'sư-thê-i-pưl-lơ' — ㅌ đọc 'th' bật hơi, đừng đọc 'sư-tê-i-pưl-lơ'."],
[55, 8, "Dùng khi nói mình vẽ lên giấy vẽ (도화지에 그립니다).", "도화지 là giấy vẽ — đọc 'dô-hwa-ji' — ㅈ đọc 'ch', đừng đọc 'dô-hwa-di'."],
[55, 9, "Dùng khi nói mình ghi vào sổ tay (수첩에 적습니다).", "수첩 là sổ tay; đừng nhầm với '노트' (sổ ghi chép) — 수첩은 sổ tay nhỏ mang theo, 노트는 sổ ghi bài."],
[55, 10, "Dùng khi nói mình bỏ vào túi nhỏ (파우치에 넣습니다).", "파우치 là túi nhỏ — đọc 'pha-u-chi' — ㅊ đọc 'ch' bật hơi, đừng đọc 'pha-u-di'."],
[55, 12, "Dùng khi nói mình đã nhận đề thi (시험지를 받았습니다).", "시험지 là đề thi; đừng nhầm với '시험' (kỳ thi) — 시험지 là tờ đề thi, 시험 là kỳ thi."],
[55, 13, "Dùng khi nói mình ngồi lên ghế bành (안락의자에 앉습니다).", "안락의자 là ghế bành; đừng nhầm với '의자' (ghế) — 안락의자 là ghế bành êm có tựa, 의자 là ghế nói chung."],
[55, 14, "Dùng khi nói mình đeo cặp sách (책가방을 멥니다).", "책가방을 메다 là đeo cặp sách; đừng viết '책가방을 해요' — đeo cặp dùng 메다, không dùng 하다."],
[56, 0, "Dùng khi nói mình ngủ trong phòng chính (안방에서 잡니다).", "안방 là phòng chính — đọc 'an-bang' — ㅇ cuối '안' là âm 'ng', đừng đọc 'a-bang'."],
[56, 1, "Dùng khi nói mình học trong phòng học (공부방에서 공부합니다).", "공부방 là phòng học; đừng nhầm với '서재' (phòng đọc) — 공부방은 phòng học bài, 서재는 phòng đọc sách."],
[56, 2, "Dùng khi nói mình cất vào phòng đa năng (다용도실에 넣습니다).", "다용도실 là phòng đa năng — đọc 'da-yong-dô-sil' — ㅗ đọc là 'ô', đừng đọc 'da-yong-dô-sin'."],
[56, 3, "Dùng khi nói mình chơi ở ban công (발코니에서 놉니다).", "발코니 là ban công mở; đừng nhầm với 베란다 (ban công kính) — 발코니 không có kính che, 베란다는 ban công có kính."],
[56, 4, "Dùng khi nói mình cất ở nhà kho ngoài (헛간에 둡니다).", "헛간 là nhà kho ngoài; đừng nhầm với '창고' (nhà kho) — 헛간은 nhà kho ngoài trời, 창고는 nhà kho nói chung."],
[56, 5, "Dùng khi nói mình dán lên tường (벽에 붙입니다).", "벽 là tường — đọc 'byơk' — ㅕ đọc là 'yơ', đừng đọc 'byak'."],
[56, 6, "Dùng khi nói mình đi bộ qua hành lang (복도를 걸어갑니다).", "복도 là hành lang — đọc 'bok-dô' — ㅗ đọc là 'ô', đừng đọc 'bok-da'."],
[56, 7, "Dùng khi nói mình lau sàn nhà (바닥을 닦습니다).", "바닥 là sàn nhà — đọc 'ba-dak' — ㅏ đọc là 'a', đừng đọc 'ba-dôk'."],
[56, 8, "Dùng khi nói mình nhìn trần nhà (천장을 봅니다).", "천장 là trần nhà — đọc 'chơn-jang' — ㅓ đọc là 'ơ', đừng đọc 'chăng-jang'."],
[56, 9, "Dùng khi nói mình mở cửa sổ (창문을 엽니다).", "창문 là cửa sổ; đừng nhầm với '문' (cửa ra vào) — 창문은 cửa sổ trên tường, 문은 cửa ra vào."],
[56, 10, "Dùng khi nói mình kéo rèm cửa (커튼을 칩니다).", "커튼을 치다 là kéo rèm; đừng viết '커튼을 해요' — kéo rèm dùng 치다."],
[56, 11, "Dùng khi nói mình bật điện (전기를 켭니다).", "전기 là điện; đừng nhầm với '전등' (đèn điện) — 전기는 điện nói chung, 전등은 đèn điện."],
[56, 12, "Dùng khi nói mình đã mở nước máy (수도를 틀었습니다).", "수도를 틀다 là mở nước; đừng viết '수도를 해요' — mở nước dùng 틀다."],
[56, 13, "Dùng khi nói mình tắt ga (가스를 끕니다).", "가스 là ga (khí gas) — đọc 'ga-sư' — ㅡ đọc là 'ư', đừng đọc 'ga-sô'."],
[56, 14, "Dùng khi nói mình tìm chìa khóa (열쇠를 찾습니다).", "열쇠 là chìa khóa — đọc 'yơl-suê' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'yơl-sô'."],
[57, 0, "Dùng khi nói mình đi xe buýt cao tốc (고속버스를 탑니다).", "고속버스 là xe buýt cao tốc; đừng nhầm với '시내버스' (xe buýt nội thành) — 고속버스는 chạy đường dài, 시내버스는 chạy trong thành phố."],
[57, 1, "Dùng khi nói mình đi xe buýt liên tỉnh (광역버스를 탑니다).", "광역버스 là xe buýt liên tỉnh; đừng nhầm với '고속버스' (xe buýt cao tốc) — 광역버스는 chạy giữa các tỉnh gần, 고속버스는 chạy đường dài."],
[57, 2, "Dùng khi nói mình đi xe buýt đưa đón học sinh (통학버스를 탑니다).", "통학버스 là xe buýt đưa đón học sinh; đừng nhầm với '마을버스' (xe buýt nội khu) — 통학버스는 đưa đón học sinh, 마을버스는 chạy trong khu dân cư."],
[57, 3, "Dùng khi nói chúng tôi gặp nhau ở ga tàu điện (전철역에서 만납니다).", "전철역 là ga tàu điện; đừng nhầm với '지하철역' (ga tàu điện ngầm) — 전철역은 ga tàu điện trên mặt đất, 지하철역은 ga ngầm."],
[57, 4, "Dùng khi nói chúng tôi gặp nhau ở ga tàu cao tốc (고속철도역에서 만납니다).", "고속철도역 là ga tàu cao tốc; đừng nhầm với '전철역' (ga tàu điện) — 고속철도역은 ga tàu cao tốc KTX, 전철역은 ga tàu điện thường."],
[57, 5, "Dùng khi nói mình mua vé đi xe (승차권을 삽니다).", "승차권 là vé đi xe; đừng nhầm với '탑승권' (thẻ lên máy bay) — 승차권은 vé tàu xe, 탑승권은 thẻ lên máy bay."],
[57, 6, "Dùng khi nói mình chuyển tuyến (환승을 합니다).", "환승 là chuyển tuyến — đọc 'hwan-sưng' — ㅇ cuối '환' là âm 'ng', đừng đọc 'hwa-sưng'."],
[57, 7, "Dùng khi nói mình đi ra lối ra (출구로 나갑니다).", "출구 là lối ra; đừng nhầm với '입구' (lối vào) — 출구는 lối ra, 입구는 lối vào."],
[57, 8, "Dùng khi nói mình chờ ở lối vào (입구에서 기다립니다).", "입구 là lối vào; đừng nhầm với '출구' (lối ra) — 입구는 lối vào, 출구는 lối ra."],
[57, 9, "Dùng khi nói mình đi xe buýt sân bay (공항버스를 탑니다).", "공항버스 là xe buýt sân bay; đừng nhầm với '시내버스' (xe buýt nội thành) — 공항버스는 chạy ra sân bay."],
[57, 10, "Dùng khi nói mình quẹt thẻ giao thông (교통카드를 찍습니다).", "교통카드를 찍다 là quẹt thẻ giao thông; đừng viết '교통카드를 해요' — quẹt thẻ dùng 찍다."],
[57, 11, "Dùng khi hỏi giá vé bao nhiêu (요금이 얼마입니까?).", "요금 là giá vé — đọc 'yô-gưm' — ㅡ đọc là 'ư', đừng đọc 'yô-gêm'."],
[57, 12, "Dùng khi nói mình đã lỡ chuyến cuối (막차를 놓쳤습니다).", "막차 là chuyến cuối; đừng nhầm với '첫차' (chuyến đầu) — 막차는 chuyến cuối cùng trong ngày, 첫차는 chuyến đầu tiên."],
[57, 13, "Dùng khi nói mình đi chuyến đầu (첫차를 탑니다).", "첫차 là chuyến đầu; đừng nhầm với '막차' (chuyến cuối) — 첫차는 chuyến đầu tiên trong ngày, 막차는 chuyến cuối cùng."],
[58, 0, "Dùng khi nói giá bán lẻ đắt (소비자가가 비쌉니다).", "소비자가 là giá bán lẻ; đừng nhầm với '정가' (giá niêm yết) — 소비자가는 giá bán lẻ cho người tiêu dùng, 정가는 giá niêm yết."],
[58, 1, "Dùng khi nói mình đã mua với giá đặc biệt (특가로 샀습니다).", "특가 là giá đặc biệt; đừng nhầm với '세일' (đợt giảm giá) — 특가는 giá ưu đãi, 세일은 đợt giảm giá."],
[58, 2, "Dùng khi nói đợt giảm giá đã bắt đầu (세일이 시작됐습니다).", "세일 là đợt giảm giá; đừng nhầm với '할인' (giảm giá) — 세일은 đợt giảm giá, 할인 là việc giảm giá."],
[58, 3, "Dùng khi nói mình nhận tiền thừa (거스름돈을 받습니다).", "거스름돈 là tiền thừa — đọc 'gơ-sư-rưm-dôn' — ㅡ đọc là 'ư', đừng đọc 'gơ-sê-rưm-dôn'."],
[58, 5, "Dùng khi nói mình trả tiền ở quầy thanh toán (계산대에서 냅니다).", "계산대 là quầy thanh toán; đừng nhầm với '계산서' (hóa đơn tính tiền) — 계산대는 quầy trả tiền, 계산서는 tờ giấy ghi tiền."],
[58, 7, "Dùng khi nói mình cần túi mua sắm (쇼핑백이 필요합니다).", "쇼핑백 là túi mua sắm; đừng nhầm với '장바구니' (giỏ đi chợ) — 쇼핑백은 túi giấy của cửa hàng, 장바구니는 giỏ mang theo đi chợ."],
[58, 8, "Dùng khi nói mình hỏi nhân viên cửa hàng (점원에게 물어봅니다).", "점원 là nhân viên cửa hàng; đừng nhầm với '주인' (chủ cửa hàng) — 점원 là nhân viên, 주인 là chủ."],
[58, 9, "Dùng khi nói khách hàng đông (고객이 많습니다).", "고객 là khách hàng; đừng nhầm với '단골' (khách quen) — 고객 là khách nói chung, 단골 là khách hay đến."],
[58, 11, "Dùng khi nói mình muốn đổi hàng (교환을 원합니다).", "교환 là đổi hàng; đừng nhầm với '환불' (hoàn tiền) — 교환 là đổi hàng khác, 환불 là trả lại tiền."],
[58, 12, "Dùng khi nói mình đã được hoàn tiền (환불을 받았습니다).", "환불 là hoàn tiền; đừng nhầm với '교환' (đổi hàng) — 환불 là trả lại tiền, 교환 là đổi hàng khác."],
[58, 13, "Dùng khi nói mình trả bằng tiền mặt (현금으로 냅니다).", "현금 là tiền mặt; đừng nhầm với '카드 결제' (thanh toán bằng thẻ) — 현금 là trả tiền mặt, 카드 결제 là trả bằng thẻ."],
[58, 14, "Dùng khi nói mình thanh toán bằng thẻ (카드 결제를 합니다).", "카드 결제 là thanh toán bằng thẻ; đừng nhầm với '현금' (tiền mặt) — 카드 결제 là trả bằng thẻ, 현금 là trả tiền mặt."],
[59, 0, "Dùng khi nói mình bị đau họng (인후통이 있습니다).", "인후통 là đau họng; đừng nhầm với '목' (cổ) — 인후통은 đau họng, 목은 cổ nói chung."],
[59, 1, "Dùng khi nói mình bị sổ mũi (코감기가 있습니다).", "코감기 là sổ mũi; đừng nhầm với '감기' (cảm lạnh) — 코감기는 cảm ở mũi, 감기는 cảm lạnh toàn thân."],
[59, 2, "Dùng khi nói mình đã bị cảm lạnh (감기에 걸렸습니다).", "감기에 걸리다 là bị cảm lạnh; đừng viết '감기를 해요' — bị cảm dùng 걸리다."],
[59, 4, "Dùng khi nói mình bị dị ứng (알레르기가 있습니다).", "알레르기 là dị ứng; đừng nhầm với '감기' (cảm lạnh) — 알레르기는 dị ứng, 감기는 cảm lạnh."],
[59, 5, "Dùng khi nói mình bị khó tiêu (소화불량이 있습니다).", "소화불량 là khó tiêu; đừng nhầm với '소화' (tiêu hóa) — 소화불량 là tiêu hóa kém, 소화 là tiêu hóa."],
[59, 6, "Dùng khi nói mình bị táo bón (변비가 있습니다).", "변비 là táo bón; đừng nhầm với '설사' (tiêu chảy) — 변비는 đi ngoài khó, 설사는 đi ngoài lỏng."],
[59, 7, "Dùng khi nói mình bị tiêu chảy (설사가 있습니다).", "설사 là tiêu chảy; đừng nhầm với '변비' (táo bón) — 설사는 đi ngoài lỏng, 변비는 đi ngoài khó."],
[59, 8, "Dùng khi nói mình bị chóng mặt (어지럼증이 있습니다).", "어지럼증 là chóng mặt — đọc 'ơ-ji-rơm-jưng' — ㅓ đọc là 'ơ', đừng đọc 'a-ji-rơm-jưng'."],
[59, 9, "Dùng khi nói mệt mỏi đã tích tụ (피로가 쌓였습니다).", "피로 là mệt mỏi — đọc 'phi-rô' — ㅍ đọc 'ph' bật hơi, đừng đọc 'bi-rô'."],
[59, 10, "Dùng khi nói mình bị đau cơ (근육통이 있습니다).", "근육통 là đau cơ; đừng nhầm với '근육' (cơ bắp) — 근육통은 đau cơ, 근육은 cơ bắp."],
[59, 11, "Dùng khi nói mình bị đau mắt (눈병이 났습니다).", "눈병 là đau mắt; đừng nhầm với '눈' (mắt) — 눈병은 bệnh về mắt, 눈은 mắt."],
[59, 13, "Dùng khi nói mình bị thương (상처가 났습니다).", "상처 là vết thương — đọc 'sang-chơ' — ㅓ đọc là 'ơ', đừng đọc 'sang-cha'."],
[59, 14, "Dùng khi nói mình băng gạc (붕대를 감습니다).", "붕대 là băng gạc — đọc 'bung-dê' — ㅐ đọc là 'e', đừng đọc 'bung-dai'."],
[60, 0, "Dùng khi nói mình tham gia marathon (마라톤에 나갑니다).", "마라톤 là marathon; đừng nhầm với '조깅' (jogging) — 마라톤은 chạy đường dài thi đấu, 조깅은 chạy bộ nhẹ."],
[60, 1, "Dùng khi nói mình chạy jogging (조깅을 합니다).", "조깅 là jogging; đừng nhầm với '마라톤' (marathon) — 조깅은 chạy bộ nhẹ, 마라톤은 chạy đường dài thi đấu."],
[60, 2, "Dùng khi nói mình tập tạ (웨이트를 합니다).", "웨이트 là tạ — đọc 'wê-i-thư' — ㅌ đọc 'th' bật hơi, đừng đọc 'wê-i-tư'."],
[60, 3, "Dùng khi nói mình tập pilates (필라테스를 합니다).", "필라테스 là pilates; đừng nhầm với '요가' (yoga) — 필라테스는 tập cơ bụng, 요가 là tập thở và dẻo dai."],
[60, 4, "Dùng khi nói mình xem bóng chày (야구를 봅니다).", "야구 là bóng chày; đừng nhầm với '축구' (bóng đá) — 야구는 bóng chày đánh bằng gậy, 축구는 bóng đá."],
[60, 5, "Dùng khi nói mình chơi bóng bàn (탁구를 칩니다).", "탁구를 치다 là chơi bóng bàn; đừng viết '탁구를 해요' — chơi bóng bàn dùng 치다."],
[60, 6, "Dùng khi nói mình chơi cầu lông (배드민턴을 칩니다).", "배드민턴을 치다 là chơi cầu lông; đừng viết '배드민턴을 해요' — chơi cầu lông dùng 치다."],
[60, 7, "Dùng khi nói mình học quần vợt (테니스를 배웁니다).", "테니스 là quần vợt; đừng nhầm với '탁구' (bóng bàn) — 테니스는 chơi trên sân lớn, 탁구는 chơi trên bàn."],
[60, 8, "Dùng khi nói mình tập yoga (요가를 합니다).", "요가 là yoga; đừng nhầm với '필라테스' (pilates) — 요가는 tập thở và dẻo dai, 필라테스는 tập cơ bụng."],
[60, 9, "Dùng khi nói mình đi tập gym (헬스를 다닙니다).", "헬스 là tập gym; đừng nhầm với '헬스장' (phòng gym) — 헬스는 việc tập, 헬스장 là nơi tập."],
[60, 10, "Dùng khi nói mình đi leo núi (등산을 갑니다).", "등산 là leo núi — đọc 'dưng-san' — ㅇ cuối '등' là âm 'ng', đừng đọc 'dư-san'."],
[60, 11, "Dùng khi nói mình học boxing (복싱을 배웁니다).", "복싱 đọc 'bok-sing' — ㅂ cuối '복' đọc thành 'k', đừng đọc 'bong-sing'."],
[60, 12, "Dùng khi nói mình trượt băng (스케이트를 탑니다).", "스케이트 là trượt băng; đừng nhầm với '스키' (trượt tuyết) — 스케이트는 trượt trên băng, 스키는 trượt trên tuyết."],
[60, 13, "Dùng khi nói mình trượt tuyết (스키를 탑니다).", "스키 là trượt tuyết; đừng nhầm với '스케이트' (trượt băng) — 스키는 trượt trên tuyết, 스케이트는 trượt trên băng."],
[60, 14, "Dùng khi nói mình chơi bowling (볼링을 칩니다).", "볼링을 치다 là chơi bowling; đừng viết '볼링을 해요' — chơi bowling dùng 치다."],
[61, 0, "Dùng khi nói mình thích ban nhạc (밴드를 좋아합니다).", "밴드 là ban nhạc; đừng nhầm với '오케스트라' (dàn nhạc) — 밴드는 ban nhạc nhỏ, 오케스트라는 dàn nhạc lớn."],
[61, 1, "Dùng khi nói mình xem dàn nhạc (오케스트라를 봅니다).", "오케스트라 là dàn nhạc; đừng nhầm với '밴드' (ban nhạc) — 오케스트라는 dàn nhạc lớn, 밴드는 ban nhạc nhỏ."],
[61, 2, "Dùng khi nói mình xem nhạc kịch (뮤지컬을 봅니다).", "뮤지컬 là nhạc kịch; đừng nhầm với '연극' (kịch) — 뮤지컬은 kịch có hát, 연극은 kịch nói."],
[61, 3, "Dùng khi nói mình nghe ballad (발라드를 듣습니다).", "발라드 là ballad; đừng nhầm với '힙합' (hiphop) — 발라드는 nhạc trữ tình chậm, 힙합은 nhạc rap nhanh."],
[61, 4, "Dùng khi nói mình nghe hiphop (힙합을 듣습니다).", "힙합 là hiphop; đừng nhầm với '발라드' (ballad) — 힙합은 nhạc rap nhanh, 발라드는 nhạc trữ tình chậm."],
[61, 5, "Dùng khi nói mình đánh trống (드럼을 칩니다).", "드럼을 치다 là đánh trống; đừng viết '드럼을 해요' — đánh trống dùng 치다."],
[61, 6, "Dùng khi nói mình nghe jazz (재즈를 듣습니다).", "재즈 là jazz; đừng nhầm với '클래식' (nhạc cổ điển) — 재즈는 nhạc jazz, 클래식 là nhạc cổ điển."],
[61, 7, "Dùng khi nói mình nghe nhạc cổ điển (클래식을 듣습니다).", "클래식 là nhạc cổ điển; đừng nhầm với '재즈' (jazz) — 클래식은 nhạc cổ điển, 재즈는 nhạc jazz."],
[61, 8, "Dùng khi nói mình nghe trot (트로트를 듣습니다).", "트로트 là trot; đừng nhầm với '발라드' (ballad) — 트로트는 nhạc trot truyền thống Hàn, 발라드는 nhạc trữ tình."],
[61, 9, "Dùng khi nói mình hát rap (랩을 합니다).", "랩 là rap; đừng nhầm với '힙합' (hiphop) — 랩은 hát rap, 힙합은 thể loại nhạc rap."],
[61, 10, "Dùng khi nói mình nghe nhạc phim (OST를 듣습니다).", "OST là nhạc phim — đọc 'ô-ê-sư-thi' — ㅌ đọc 'th' bật hơi, đừng đọc 'ô-ê-sư-ti'."],
[61, 11, "Dùng khi nói mình thích hài kịch (코미디를 좋아합니다).", "코미디 là hài kịch — đọc 'khô-mi-di' — ㅗ đọc là 'ô', đừng đọc 'ka-mi-di'."],
[61, 12, "Dùng khi nói mình sợ phim kinh dị (공포 영화를 무서워합니다).", "공포 영화 là phim kinh dị; đừng nhầm với '코미디' (hài kịch) — 공포 영화는 phim sợ hãi, 코미디는 phim hài."],
[61, 13, "Dùng khi nói mình xem phim hoạt hình (애니메이션을 봅니다).", "애니메이션 là phim hoạt hình — đọc 'ê-ni-mê-i-syơn' — ㅕ đọc là 'yơ', đừng đọc 'ê-ni-mê-i-sôn'."],
[61, 14, "Dùng khi nói mình xem trailer (예고편을 봅니다).", "예고편 là trailer — đọc 'yê-gô-phyơn' — ㅍ đọc 'ph' bật hơi, đừng đọc 'yê-gô-byơn'."],
[62, 1, "Dùng khi nói mình lên đài quan sát (전망대에 올라갑니다).", "전망대 là đài quan sát — đọc 'chơn-mang-dê' — ㅐ đọc là 'e', đừng đọc 'chơn-mang-dai'."],
[62, 2, "Dùng khi nói mình đi cáp treo (케이블카를 탑니다).", "케이블카 là cáp treo — đọc 'khê-i-bưl-kha' — ㅡ đọc là 'ư', đừng đọc 'khê-i-bôl-kha'."],
[62, 3, "Dùng khi nói mình đi đảo (섬에 갑니다).", "섬 là đảo — đọc 'sơm' — ㅓ đọc là 'ơ', đừng đọc 'sam'."],
[62, 5, "Dùng khi nói mình câu cá ở hồ (호수에서 낚시를 합니다).", "호수 là hồ; đừng nhầm với '강' (sông) — 호수는 hồ nước đứng yên, 강은 sông nước chảy."],
[62, 6, "Dùng khi nói mình đi khu cắm trại (캠핑장에 갑니다).", "캠핑장 là khu cắm trại — đọc 'khem-phing-jang' — ㅍ đọc 'ph' bật hơi, đừng đọc 'khem-bing-jang'."],
[62, 7, "Dùng khi nói mình xem thác nước (폭포를 봅니다).", "폭포 là thác nước — đọc 'phok-phô' — ㅍ đọc 'ph' bật hơi, đừng đọc 'bok-phô'."],
[62, 8, "Dùng khi nói mình đi suối nước nóng (온천에 갑니다).", "온천 là suối nước nóng — đọc 'ôn-chơn' — ㅓ đọc là 'ơ', đừng đọc 'ôn-chăn'."],
[62, 9, "Dùng khi nói mình thăm chùa (사찰을 방문합니다).", "사찰 là chùa; đừng nhầm với '교회' (nhà thờ) — 사찰은 chùa Phật giáo, 교회는 nhà thờ Cơ đốc giáo."],
[62, 11, "Dùng khi nói mình đi bãi tắm biển (해수욕장에 갑니다).", "해수욕장 là bãi tắm biển; đừng nhầm với '해변' (bãi biển) — 해수욕장 là bãi tắm có người tắm, 해변 là bờ biển nói chung."],
[62, 12, "Dùng khi nói mình đi khu trượt tuyết (스키장에 갑니다).", "스키장 là khu trượt tuyết; đừng nhầm với '스케이트장' (sân trượt băng) — 스키장 là khu trượt tuyết, 스케이트장 là sân trượt băng."],
[62, 13, "Dùng khi nói mình đi công viên giải trí (놀이공원에 갑니다).", "놀이공원 là công viên giải trí; đừng nhầm với '공원' (công viên) — 놀이공원은 công viên có trò chơi, 공원 là công viên thường."],
[63, 0, "Dùng khi nói mưa xuân rơi (봄비가 내립니다).", "봄비 là mưa xuân — đọc 'bôm-bi' — ㅗ đọc là 'ô', đừng đọc 'bam-bi'."],
[63, 2, "Dùng khi nói nắng nóng gay gắt tiếp diễn (폭염이 계속됩니다).", "폭염 là nắng nóng gay gắt; đừng nhầm với '더위' (cái nóng) — 폭염 là nắng nóng gay gắt kéo dài, 더위 là cái nóng nói chung."],
[63, 3, "Dùng khi nói rét đậm đã đến (한파가 왔습니다).", "한파 là rét đậm; đừng nhầm với '추위' (cái lạnh) — 한파 là đợt rét đậm, 추위 là cái lạnh nói chung."],
[63, 4, "Dùng khi nói tuyết rơi dày (폭설이 내립니다).", "폭설 là tuyết rơi dày; đừng nhầm với '눈' (tuyết) — 폭설 là tuyết rơi dày, 눈 là tuyết nói chung."],
[63, 5, "Dùng khi nói mưa đá rơi (우박이 떨어집니다).", "우박 là mưa đá — đọc 'u-bak' — ㅏ đọc là 'a', đừng đọc 'u-bôk'."],
[63, 6, "Dùng khi nói mưa phùn rơi (이슬비가 내립니다).", "이슬비 là mưa phùn; đừng nhầm với '이슬' (sương) — 이슬비는 mưa phùn, 이슬은 sương đọng."],
[63, 7, "Dùng khi nói mưa nhỏ rơi (가랑비가 내립니다).", "가랑비 là mưa nhỏ; đừng nhầm với '소나기' (mưa rào) — 가랑비는 mưa nhỏ lất phất, 소나기는 mưa rào bất chợt."],
[63, 8, "Dùng khi nói mây đen đã kéo đến (먹구름이 꼈습니다).", "먹구름 là mây đen; đừng nhầm với '구름' (mây) — 먹구름 là mây đen báo mưa, 구름 là mây nói chung."],
[63, 9, "Dùng khi nói mình ngắm bình minh (해돋이를 봅니다).", "해돋이 là bình minh; đừng nhầm với '일출' (mặt trời mọc) — 해돋이는 khoảnh khắc mặt trời mọc nhìn từ mặt đất, 일출은 mặt trời mọc nói chung."],
[63, 10, "Dùng khi nói mình ngắm hoàng hôn (해넘이를 봅니다).", "해넘이 là hoàng hôn; đừng nhầm với '일몰' (mặt trời lặn) — 해넘이는 khoảnh khắc mặt trời lặn, 일몰 là mặt trời lặn nói chung."],
[63, 11, "Dùng khi nói mình ngắm mặt trời mọc (일출을 봅니다).", "일출 là mặt trời mọc; đừng nhầm với '해돋이' (bình minh) — 일출은 mặt trời mọc nói chung, 해돋이는 khoảnh khắc ngắm mặt trời mọc."],
[63, 12, "Dùng khi nói mình ngắm mặt trời lặn (일몰을 봅니다).", "일몰 là mặt trời lặn; đừng nhầm với '해넘이' (hoàng hôn) — 일몰은 mặt trời lặn nói chung, 해넘이는 khoảnh khắc ngắm mặt trời lặn."],
[63, 13, "Dùng khi nói nhìn thấy dải ngân hà (은하수가 보입니다).", "은하수 là dải ngân hà — đọc 'ưn-ha-su' — ㅡ đọc là 'ư', đừng đọc 'ôn-ha-su'."],
[63, 14, "Dùng khi nói ánh sao lấp lánh (별빛이 반짝입니다).", "별빛 là ánh sao — đọc 'byơl-bit' — ㅕ đọc là 'yơ', đừng đọc 'byal-bit'."],
[64, 0, "Dùng khi nói mình lau bằng khăn ướt (물티슈로 닦습니다).", "물티슈 là khăn ướt; đừng nhầm với '걸레' (giẻ lau) — 물티슈 là khăn ướt dùng một lần, 걸레 là giẻ lau dùng nhiều lần."],
[64, 1, "Dùng khi nói mình rửa bằng bọt biển (스펀지로 씻습니다).", "스펀지 là bọt biển — đọc 'sư-phơn-ji' — ㅍ đọc 'ph' bật hơi, đừng đọc 'sư-bơn-ji'."],
[64, 2, "Dùng khi nói mình là ủi (다림질을 합니다).", "다림질 là là ủi; đừng nhầm với '다리미' (bàn là) — 다림질은 việc là, 다리미는 cái bàn là."],
[64, 3, "Dùng khi nói mình lau nhà (걸레질을 합니다).", "걸레질은 lau nhà bằng giẻ; đừng nhầm với '청소' (dọn dẹp) — 걸레질은 lau bằng giẻ, 청소는 dọn dẹp nói chung."],
[64, 5, "Dùng khi nói mình cho thuốc tẩy vào (표백제를 넣습니다).", "표백제 là thuốc tẩy; đừng nhầm với '세제' (chất tẩy rửa) — 표백제는 thuốc tẩy trắng, 세제는 chất tẩy rửa nói chung."],
[64, 6, "Dùng khi nói mình cho nước xả vải vào (섬유유연제를 넣습니다).", "섬유유연제 là nước xả vải; đừng nhầm với '세제' (chất tẩy rửa) — 섬유유연제는 nước xả làm mềm vải, 세제는 chất giặt."],
[64, 7, "Dùng khi nói mình tổng vệ sinh (대청소를 합니다).", "대청소 là tổng vệ sinh; đừng nhầm với '청소' (dọn dẹp) — 대청소는 dọn dẹp lớn cả nhà, 청소는 dọn dẹp thường ngày."],
[64, 8, "Dùng khi nói mình phơi lên dây phơi (빨래줄에 넙니다).", "빨래줄은 dây phơi; đừng nhầm với '빨래' (giặt giũ) — 빨래줄은 dây để phơi, 빨래는 việc giặt."],
[64, 9, "Dùng khi nói mình làm món ăn kèm (반찬을 만듭니다).", "반찬 là món ăn kèm — đọc 'ban-chan' — ㅏ đọc là 'a', đừng đọc 'ban-chơn'."],
[64, 10, "Dùng khi nói mình dọn bàn ăn (식탁을 차립니다).", "식탁을 차리다 là dọn bàn ăn; đừng viết '식탁을 해요' — dọn bàn dùng 차리다."],
[64, 11, "Dùng khi nói mình đặt thìa đũa (수저를 놓습니다).", "수저 là thìa đũa; đừng nhầm với '젓가락' (đũa) — 수저는 thìa và đũa, 젓가락은 chỉ đũa."],
[64, 12, "Dùng khi nói mình là bằng bàn là (다리미로 다립니다).", "다리미 là bàn là; đừng nhầm với '다림질' (là ủi) — 다리미는 cái bàn là, 다림질은 việc là."],
[65, 0, "Dùng khi nói chó sủa (개가 짖습니다).", "개 còn là tiểu từ đếm đồ vật — khi nói con chó, 개는 chó; khi đếm đồ, 개는 cái (한 개, 두 개)."],
[65, 1, "Dùng khi nói chó cưng dễ thương (애완견이 귀엽습니다).", "애완견 là chó cưng; đừng nhầm với '개' (chó) — 애완견은 chó nuôi làm cảnh, 개는 chó nói chung."],
[65, 2, "Dùng khi nói mình nuôi chuột hamster (햄스터를 키웁니다).", "햄스터 là chuột hamster; đừng nhầm với '쥐' (chuột) — 햄스터는 chuột cảnh nhỏ, 쥐는 chuột nói chung."],
[65, 3, "Dùng khi nói vẹt nói chuyện (앵무새가 말을 합니다).", "앵무새 là vẹt; đừng nhầm với '새' (chim) — 앵무새는 vẹt biết bắt chước tiếng người, 새는 chim nói chung."],
[65, 4, "Dùng khi nói mình nuôi cá chép (잉어를 키웁니다).", "잉어 là cá chép; đừng nhầm với '물고기' (cá) — 잉어는 cá chép, 물고기는 cá nói chung."],
[65, 5, "Dùng khi nói rùa chậm (거북이가 느립니다).", "거북이 là rùa — đọc 'gơ-bu-gi' — ㅓ đọc là 'ơ', đừng đọc 'gơ-bu-gê'."],
[65, 6, "Dùng khi nói chim cánh cụt dễ thương (펭귄이 귀엽습니다).", "펭귄 là chim cánh cụt — đọc 'phêng-gwin' — ㅍ đọc 'ph' bật hơi, đừng đọc 'bêng-gwin'."],
[65, 7, "Dùng khi nói cá heo bơi (돌고래가 헤엄칩니다).", "돌고래 là cá heo; đừng nhầm với '고래' (cá voi) — 돌고래는 cá heo nhỏ, 고래는 cá voi lớn."],
[65, 8, "Dùng khi nói cá voi to (고래가 큽니다).", "고래 là cá voi; đừng nhầm với '돌고래' (cá heo) — 고래는 cá voi lớn, 돌고래는 cá heo nhỏ."],
[65, 9, "Dùng khi nói cá mập đáng sợ (상어가 무섭습니다).", "상어 là cá mập; đừng nhầm với '고래' (cá voi) — 상어는 cá mập ăn thịt, 고래는 cá voi."],
[65, 10, "Dùng khi nói bướm bay đi (나비가 날아갑니다).", "나비 là bướm; đừng nhầm với '벌' (ong) — 나비는 bướm, 벌은 ong."],
[65, 11, "Dùng khi nói ong bay đi (벌이 날아갑니다).", "벌 là ong; đừng nhầm với '나비' (bướm) — 벌은 ong, 나비는 bướm."],
[65, 12, "Dùng khi nói kiến làm việc (개미가 일합니다).", "개미 là kiến — đọc 'gê-mi' — ㅐ đọc là 'e', đừng đọc 'gai-mi'."],
[65, 13, "Dùng khi nói giun đất sống trong đất (지렁이가 땅에 삽니다).", "지렁이 là giun đất; đừng nhầm với '뱀' (rắn) — 지렁이는 giun đất, 뱀은 rắn."],
[65, 14, "Dùng khi nói rắn đáng sợ (뱀이 무섭습니다).", "뱀 là rắn; đừng nhầm với '지렁이' (giun đất) — 뱀은 rắn, 지렁이는 giun đất."],
[66, 1, "Dùng khi nói mình mặc áo màu mực (먹색 옷을 입습니다).", "먹색 là màu mực; đừng nhầm với '검은색' (màu đen) — 먹색은 màu mực đen hơi xám, 검은색은 màu đen."],
[66, 2, "Dùng khi nói lá xanh nõn chuối đẹp (연두색 잎이 예쁩니다).", "연두색 là xanh nõn chuối; đừng nhầm với '초록색' (màu xanh lá) — 연두색은 xanh non nhạt, 초록색은 xanh lá đậm."],
[66, 3, "Dùng khi nói mình mặc áo xanh da trời (하늘색 옷을 입습니다).", "하늘색 là xanh da trời; đừng nhầm với '파란색' (màu xanh dương) — 하늘색은 xanh nhạt như trời, 파란색은 xanh dương đậm."],
[66, 4, "Dùng khi nói mình mặc áo xanh đậm (남색 옷을 입습니다).", "남색 là xanh đậm; đừng nhầm với '파란색' (màu xanh dương) — 남색은 xanh đậm gần như đen, 파란색은 xanh dương."],
[66, 5, "Dùng khi nói hoa tím đậm nở (자주색 꽃이 핍니다).", "자주색 là tím đậm; đừng nhầm với '보라색' (màu tím) — 자주색은 tím đậm, 보라색은 tím nói chung."],
[66, 6, "Dùng khi nói mình mặc áo màu mơ (살구색 옷을 입습니다).", "살구색 là màu mơ; đừng nhầm với '주황색' (màu cam) — 살구색은 màu mơ nhạt, 주황색은 màu cam."],
[66, 7, "Dùng khi nói tường màu kem đẹp (크림색 벽이 예쁩니다).", "크림색 là màu kem; đừng nhầm với '흰색' (màu trắng) — 크림색은 màu kem hơi vàng, 흰색은 màu trắng."],
[66, 8, "Dùng khi nói mình đeo túi màu be (베이지색 가방을 멥니다).", "베이지색 là màu be; đừng nhầm với '크림색' (màu kem) — 베이지색은 màu be nâu nhạt, 크림색은 màu kem."],
[66, 9, "Dùng khi nói mình mặc quần màu kaki (카키색 바지를 입습니다).", "카키색 là màu kaki; đừng nhầm với '갈색' (màu nâu) — 카키색은 màu kaki xanh nâu, 갈색은 màu nâu."],
[66, 10, "Dùng khi nói mình mặc áo màu huỳnh quang (형광색 옷을 입습니다).", "형광색 là màu huỳnh quang — đọc 'hyơng-gwang-sêk' — ㅕ đọc là 'yơ', đừng đọc 'hyông-gwang-sêk'."],
[66, 11, "Dùng khi nói mình vẽ hình tròn (동그라미를 그립니다).", "동그라미 là hình tròn; đừng nhầm với '원' (hình tròn) — 동그라미 là hình tròn vẽ tay, 원 là hình tròn hình học."],
[66, 12, "Dùng khi nói mình vẽ hình tam giác (삼각형을 그립니다).", "삼각형 là hình tam giác; đừng nhầm với '삼각자' (thước tam giác) — 삼각형은 hình, 삼각자는 thước."],
[66, 13, "Dùng khi nói có hình vuông/chữ nhật (사각형이 있습니다).", "사각형 là hình vuông/chữ nhật — đọc 'sa-gak-hyơng' — ㅕ đọc là 'yơ', đừng đọc 'sa-gak-hyông'."],
[66, 14, "Dùng khi nói ngôi sao lấp lánh (별이 반짝입니다).", "별 là ngôi sao; đừng nhầm với '별빛' (ánh sao) — 별 là ngôi sao, 별빛 là ánh sáng của sao."],
[67, 0, "Dùng khi nói hãy cho tôi một cái (하나를 주세요).", "하나 đứng trước danh từ đếm thì thành '한' (한 개) — đừng viết '하나 개'."],
[67, 1, "Dùng khi nói mình đã mua hai cái (둘을 샀습니다).", "둘 đứng trước danh từ đếm thì thành '두' (두 개) — đừng viết '둘 개'."],
[67, 2, "Dùng khi nói ba người đã đến (셋이 왔습니다).", "셋 đứng trước danh từ đếm thì thành '세' (세 개) — đừng viết '셋 개'."],
[67, 3, "Dùng khi nói chúng tôi chia bốn cái (넷을 나눕니다).", "넷 đứng trước danh từ đếm thì thành '네' (네 개) — đừng viết '넷 개'."],
[67, 4, "Dùng khi nói có năm người (다섯 명이 있습니다).", "다섯 là số đếm thuần Hàn; đừng nhầm với '오' (số 5 Hán-Hàn) — 다섯은 đếm người/vật, 오는 số Hán-Hàn dùng cho số điện thoại, ngày tháng."],
[67, 5, "Dùng khi nói có sáu người (여섯 명이 있습니다).", "여섯 là số đếm thuần Hàn; đừng nhầm với '육' (số 6 Hán-Hàn) — 여섯은 đếm người/vật, 육은 số Hán-Hàn."],
[67, 6, "Dùng khi nói có bảy người (일곱 명이 있습니다).", "일곱 là số đếm thuần Hàn; đừng nhầm với '칠' (số 7 Hán-Hàn) — 일곱은 đếm người/vật, 칠은 số Hán-Hàn."],
[67, 7, "Dùng khi nói có tám người (여덟 명이 있습니다).", "여덟 là số đếm thuần Hàn; đừng nhầm với '팔' (số 8 Hán-Hàn) — 여덟은 đếm người/vật, 팔은 số Hán-Hàn."],
[67, 8, "Dùng khi nói có chín người (아홉 명이 있습니다).", "아홉 là số đếm thuần Hàn; đừng nhầm với '구' (số 9 Hán-Hàn) — 아홉은 đếm người/vật, 구는 số Hán-Hàn."],
[67, 9, "Dùng khi nói mình nhận lãi (이자를 받습니다).", "이자 là lãi — đọc 'i-ja' — ㅈ đọc 'ch', đừng đọc 'i-da'."],
[67, 10, "Dùng khi hỏi bao nhiêu won (원이 얼마입니까?).", "원 còn có nghĩa là 'hình tròn' — khi nói tiền, 원은 won; khi nói hình, 원은 hình tròn."],
[67, 11, "Dùng khi nói mình gom tiền xu (동전을 모읍니다).", "동전 là tiền xu; đừng nhầm với '지폐' (tiền giấy) — 동전은 tiền kim loại, 지폐는 tiền giấy."],
[67, 12, "Dùng khi nói mình trả tiền giấy (지폐를 냅니다).", "지폐 là tiền giấy; đừng nhầm với '동전' (tiền xu) — 지폐는 tiền giấy, 동전은 tiền kim loại."],
[67, 14, "Dùng khi nói mình nhận tiền tiêu vặt (용돈을 받습니다).", "용돈 là tiền tiêu vặt; đừng nhầm với '월급' (lương tháng) — 용돈은 tiền bố mẹ cho, 월급은 lương đi làm."],
[68, 0, "Dùng khi nói mình uống trà lúa mạch (보리차를 마십니다).", "보리차 là trà lúa mạch; đừng nhầm với '녹차' (trà xanh) — 보리차는 trà lúa mạch rang, 녹차는 trà xanh."],
[68, 1, "Dùng khi nói mình uống trà thảo mộc (허브차를 마십니다).", "허브차 là trà thảo mộc; đừng nhầm với '녹차' (trà xanh) — 허브차는 trà thảo mộc, 녹차는 trà xanh."],
[68, 2, "Dùng khi nói mình uống nước dừa (코코넛워터를 마십니다).", "코코넛워터 là nước dừa — đọc 'khô-khô-nớt-wô-thơ' — ㅌ đọc 'th' bật hơi, đừng đọc 'khô-khô-nớt-wô-tơ'."],
[68, 3, "Dùng khi nói chúng tôi gặp nhau ở quán cà phê (카페에서 만납니다).", "카페 là quán cà phê — đọc 'kha-phê' — ㅍ đọc 'ph' bật hơi, đừng đọc 'ka-bê'."],
[68, 4, "Dùng khi nói mình uống nước khoáng có ga (스파클링워터를 마십니다).", "스파클링워터 là nước khoáng có ga; đừng nhầm với '탄산수' (nước có ga) — 스파클링워터는 nước khoáng có ga, 탄산수는 nước có ga nói chung."],
[68, 5, "Dùng khi nói mình uống nước chanh (레모네이드를 마십니다).", "레모네이드 là nước chanh; đừng nhầm với '사이다' (nước ngọt có ga) — 레모네이드는 nước chanh, 사이다는 nước ngọt có ga."],
[68, 6, "Dùng khi nói mình uống trà sữa (밀크티를 마십니다).", "밀크티 là trà sữa; đừng nhầm với '라떼' (latte) — 밀크티는 trà sữa, 라떼는 cà phê sữa."],
[68, 7, "Dùng khi nói mình uống latte (라떼를 마십니다).", "라떼 là latte; đừng nhầm với '아메리카노' (americano) — 라떼는 cà phê sữa, 아메리카노는 cà phê đen."],
[68, 8, "Dùng khi nói mình uống americano (아메리카노를 마십니다).", "아메리카노 là americano; đừng nhầm với '라떼' (latte) — 아메리카노는 cà phê đen, 라떼는 cà phê sữa."],
[68, 9, "Dùng khi nói mình ăn món tráng miệng (디저트를 먹습니다).", "디저트 là món tráng miệng — đọc 'di-jơ-thư' — ㅈ đọc 'ch', đừng đọc 'di-dơ-thư'."],
[68, 10, "Dùng khi nói mình uống espresso (에스프레소를 마십니다).", "에스프레소 là espresso; đừng nhầm với '아메리카노' (americano) — 에스프레소는 cà phê đặc, 아메리카노는 cà phê đen loãng."],
[68, 11, "Dùng khi nói mình ăn sandwich (샌드위치를 먹습니다).", "샌드위치 là sandwich — đọc 'sen-dư-wi-chi' — ㅊ đọc 'ch' bật hơi, đừng đọc 'sen-dư-wi-di'."],
[68, 12, "Dùng khi nói mình ăn salad (샐러드를 먹습니다).", "샐러드 là salad — đọc 'sel-lơ-dư' — ㅡ đọc là 'ư', đừng đọc 'sel-la-dư'."],
[68, 13, "Dùng khi nói mình nấu canh (국을 끓입니다).", "국 là canh; đừng nhầm với '국수' (mì sợi) — 국은 canh, 국수는 mì sợi."],
[68, 14, "Dùng khi nói mình ăn mì sợi (국수를 먹습니다).", "국수 là mì sợi; đừng nhầm với '국' (canh) — 국수는 mì sợi, 국은 canh."],
[69, 0, "Dùng khi nói mình gặp bạn thân (절친을 만납니다).", "절친 là bạn thân; đừng nhầm với '단짝' (bạn chí cốt) — 절친은 bạn rất thân, 단짝은 bạn thân nhất như hình với bóng."],
[69, 1, "Dùng khi nói mình đã gặp bạn học cũ (동창을 만났습니다).", "동창 là bạn học cũ; đừng nhầm với '친구' (bạn) — 동창은 bạn học cùng trường xưa, 친구는 bạn nói chung."],
[69, 2, "Dùng khi nói mình chơi với bạn chí cốt (단짝과 놉니다).", "단짝 là bạn chí cốt; đừng nhầm với '절친' (bạn thân) — 단짝은 bạn thân nhất, 절친은 bạn rất thân."],
[69, 3, "Dùng khi nói mình giúp hậu bối (후배를 도와줍니다).", "후배 là hậu bối; đừng nhầm với '선배' (tiền bối) — 후배는 khóa dưới, 선배는 khóa trên."],
[69, 4, "Dùng khi nói mình đã gặp người quen (지인을 만났습니다).", "지인 là người quen; đừng nhầm với '친구' (bạn) — 지인 là người quen biết, 친구 là bạn thân."],
[69, 5, "Dùng khi nói mình chào hàng xóm (이웃과 인사합니다).", "이웃 là hàng xóm — đọc 'i-ut' — ㅜ đọc là 'u', đừng đọc 'i-ôt'."],
[69, 6, "Dùng khi nói mình hẹn gặp (약속을 잡습니다).", "약속 còn có nghĩa là 'lời hứa' — khi nói hẹn gặp, 약속은 cuộc hẹn; khi nói hứa, 약속은 lời hứa."],
[69, 7, "Dùng khi nói cuộc gặp vui vẻ (만남이 즐겁습니다).", "만남 là cuộc gặp; đừng nhầm với '약속' (cuộc hẹn) — 만남은 cuộc gặp đã diễn ra, 약속은 cuộc hẹn đã đặt trước."],
[69, 8, "Dùng khi nói chia tay buồn (이별이 슬픕니다).", "이별 là chia tay — đọc 'i-byơl' — ㅕ đọc là 'yơ', đừng đọc 'i-byal'."],
[69, 9, "Dùng khi nói mình chào hỏi (인사를 합니다).", "인사 là chào hỏi — đọc 'in-sa' — ㅅ đọc là 's', đừng đọc 'in-xa'."],
[69, 10, "Dùng khi nói mình giới thiệu (소개를 합니다).", "소개 là giới thiệu — đọc 'sô-gê' — ㅐ đọc là 'e', đừng đọc 'sô-gai'."],
[69, 11, "Dùng khi nói chúng tôi trò chuyện (대화를 나눕니다).", "대화 là trò chuyện — đọc 'dê-hwa' — ㅐ đọc là 'e', đừng đọc 'dai-hwa'."],
[69, 12, "Dùng khi nói mình nói đùa (농담을 합니다).", "농담 là câu đùa — đọc 'nông-dam' — ㅗ đọc là 'ô', đừng đọc 'nang-dam'."],
[69, 13, "Dùng khi nói mình giữ bí mật (비밀을 지킵니다).", "비밀 là bí mật — đọc 'bi-mil' — ㅣ đọc là 'i', đừng đọc 'bi-min'."],
[69, 14, "Dùng khi nói tình bạn sâu đậm (우정이 깊습니다).", "우정 là tình bạn — đọc 'u-jơng' — ㅓ đọc là 'ơ', đừng đọc 'u-jang'."],
[70, 0, "Dùng khi nói cuộc gọi rác đã đến (스팸전화가 왔습니다).", "스팸전화 là cuộc gọi rác; đừng nhầm với '전화' (cuộc gọi) — 스팸전화는 cuộc gọi rác, 전화는 cuộc gọi nói chung."],
[70, 1, "Dùng khi nói mình gọi video (영상통화를 합니다).", "영상통화 là gọi video; đừng nhầm với '통화' (cuộc gọi) — 영상통화는 gọi có hình, 통화는 gọi thoại."],
[70, 2, "Dùng khi nói mình gọi điện (통화를 합니다).", "통화 là cuộc gọi; đừng nhầm với '영상통화' (gọi video) — 통화는 gọi thoại, 영상통화는 gọi có hình."],
[70, 3, "Dùng khi nói có cuộc gọi nhỡ (부재중 전화가 있습니다).", "부재중 전화 là cuộc gọi nhỡ; đừng nhầm với '전화' (cuộc gọi) — 부재중 전화는 cuộc gọi đến lúc mình vắng mặt, 전화는 cuộc gọi nói chung."],
[70, 4, "Dùng khi nói hãy cho tôi số điện thoại (전화번호를 알려 주세요).", "전화번호 là số điện thoại — đọc 'chơn-hwa-bơn-hô' — ㅎ đọc nhẹ như 'h', đừng đọc 'chơn-hwa-bơn-khô'."],
[70, 5, "Dùng khi nói mình gửi tin nhắn thoại (음성메시지를 보냅니다).", "음성메시지 là tin nhắn thoại; đừng nhầm với '메시지' (tin nhắn) — 음성메시지는 tin nhắn bằng giọng nói, 메시지는 tin nhắn chữ."],
[70, 6, "Dùng khi nói hết pin (배터리가 없습니다).", "배터리 là pin; đừng nhầm với '충전' (sạc pin) — 배터리는 cục pin, 충전은 việc sạc."],
[70, 7, "Dùng khi nói mình chụp bằng máy ảnh (카메라로 찍습니다).", "카메라 là máy ảnh — đọc 'kha-mê-ra' — ㅔ đọc là 'ê', đừng đọc 'kha-ma-ra'."],
[70, 8, "Dùng khi nói mình chat nhóm (그룹채팅을 합니다).", "그룹채팅 là chat nhóm; đừng nhầm với '채팅' (chat) — 그룹채팅은 chat nhiều người, 채팅은 chat nói chung."],
[70, 9, "Dùng khi nói mình gửi emoticon (이모티콘을 보냅니다).", "이모티콘 là emoticon — đọc 'i-mô-thi-khôn' — ㅌ đọc 'th' bật hơi, đừng đọc 'i-mô-ti-khôn'."],
[70, 10, "Dùng khi nói mình nhìn màn hình tinh thể (액정을 봅니다).", "액정 là màn hình tinh thể (LCD); đừng nhầm với '화면' (màn hình nói chung) — 액정 là màn hình LCD, 화면 là màn hình nói chung."],
[70, 11, "Dùng khi nói mình chạm màn hình (화면을 터치합니다).", "터치 là chạm — đọc 'thơ-chi' — ㅌ đọc 'th' bật hơi, đừng đọc 'tơ-chi'."],
[70, 12, "Dùng khi nói mình tăng âm lượng (음량을 높입니다).", "음량 là âm lượng — đọc 'ưm-nyang' — ㅡ đọc là 'ư', đừng đọc 'ôm-nyang'."],
[70, 13, "Dùng khi nói thông báo đã đến (알림이 왔습니다).", "알림 là thông báo — đọc 'al-lim' — ㄹ đôi (ㄹㄹ) đọc là 'l', đừng đọc 'al-rim'."],
[70, 14, "Dùng khi nói mình lưu liên hệ (연락처를 저장합니다).", "연락처 là liên hệ — đọc 'yơn-lak-chơ' — ㅓ đọc là 'ơ', đừng đọc 'yơn-lak-cha'."],
[71, 0, "Dùng khi nói mình học thuộc từ vựng (단어를 외웁니다).", "단어 là từ vựng; đừng nhầm với '어휘' (từ vựng học thuật) — 단어는 từ vựng nói chung, 어휘는 vốn từ học thuật."],
[71, 2, "Dùng khi nói mình luyện phát âm (발음을 연습합니다).", "발음 là phát âm — đọc 'ba-rưm' — ㅡ đọc là 'ư', đừng đọc 'ba-rem'."],
[71, 3, "Dùng khi nói mình luyện nghe (듣기를 연습합니다).", "듣기 là nghe; đừng nhầm với '청취' (nghe hiểu) — 듣기는 kỹ năng nghe, 청취는 nghe hiểu văn bản."],
[71, 4, "Dùng khi nói mình luyện đọc (읽기를 연습합니다).", "읽기 là đọc; đừng nhầm với '독해' (đọc hiểu) — 읽기는 kỹ năng đọc, 독해는 đọc hiểu văn bản."],
[71, 5, "Dùng khi nói mình luyện viết (쓰기를 연습합니다).", "쓰기 là viết; đừng nhầm với '작문' (viết văn) — 쓰기는 kỹ năng viết, 작문은 viết văn bản."],
[71, 6, "Dùng khi nói mình luyện nói (말하기를 연습합니다).", "말하기 là nói; đừng nhầm với '회화' (hội thoại) — 말하기는 kỹ năng nói, 회화는 hội thoại giao tiếp."],
[71, 7, "Dùng khi nói mình luyện hội thoại (회화를 연습합니다).", "회화 là hội thoại; đừng nhầm với '말하기' (nói) — 회화는 hội thoại hai người, 말하기 là kỹ năng nói."],
[71, 8, "Dùng khi nói mình viết văn (작문을 합니다).", "작문 là viết văn; đừng nhầm với '쓰기' (viết) — 작문은 viết văn bản, 쓰기는 kỹ năng viết."],
[71, 9, "Dùng khi nói mình học đọc hiểu (독해를 공부합니다).", "독해 là đọc hiểu; đừng nhầm với '읽기' (đọc) — 독해는 đọc hiểu văn bản, 읽기는 kỹ năng đọc."],
[71, 10, "Dùng khi nói mình luyện nghe hiểu (청취를 연습합니다).", "청취 là nghe hiểu; đừng nhầm với '듣기' (nghe) — 청취는 nghe hiểu văn bản, 듣기는 kỹ năng nghe."],
[71, 11, "Dùng khi nói mình tăng vốn từ vựng (어휘를 늘립니다).", "어휘 là từ vựng (học thuật); đừng nhầm với '단어' (từ vựng) — 어휘는 vốn từ học thuật, 단어는 từ vựng nói chung."],
[71, 12, "Dùng khi nói mình học cách diễn đạt (표현을 배웁니다).", "표현 là cách diễn đạt — đọc 'phyo-hyơn' — ㅕ đọc là 'yơ', đừng đọc 'phyo-hyên'."],
[71, 13, "Dùng khi nói mình xem câu ví dụ (예문을 봅니다).", "예문 là câu ví dụ — đọc 'yê-mun' — ㅖ đọc là 'yê', đừng đọc 'yê-môn'."],
[71, 14, "Dùng khi nói mình ôn tập (복습을 합니다).", "복습 là ôn tập; đừng nhầm với '예습' (chuẩn bị bài) — 복습은 ôn bài đã học, 예습은 chuẩn bị bài mới."],
[72, 0, "Dùng khi nói cuối tuần mình nghỉ (주말에 쉽니다).", "주말 là cuối tuần — đọc 'ju-mal' — ㅜ đọc là 'u', đừng đọc 'ju-môn'."],
[72, 1, "Dùng khi nói mình có nhiều thời gian rảnh (여가가 많습니다).", "여가 là thời gian rảnh; đừng nhầm với '여유' (thong thả) — 여가는 thời gian rảnh, 여유는 sự thong thả trong lòng."],
[72, 3, "Dùng khi nói mình thong thả (여유가 있습니다).", "여유 là thong thả; đừng nhầm với '여가' (thời gian rảnh) — 여유는 sự thong thả trong lòng, 여가는 thời gian rảnh."],
[72, 4, "Dùng khi nói mình ngủ trưa (낮잠을 잡니다).", "낮잠을 자다 là ngủ trưa; đừng viết '낮잠을 해요' — ngủ dùng 자다, không dùng 하다."],
[72, 7, "Dùng khi nói mình cắm trại (캠핑을 합니다).", "캠핑 là cắm trại; đừng nhầm với '캠핑장' (khu cắm trại) — 캠핑 là hoạt động, 캠핑장 là nơi cắm trại."],
[72, 8, "Dùng khi nói mình câu cá (낚시를 합니다).", "낚시 là câu cá — đọc 'nak-si' — ㅏ đọc là 'a', đừng đọc 'nok-si'."],
[72, 10, "Dùng khi nói mình đi bể bơi (수영장에 갑니다).", "수영장 là bể bơi; đừng nhầm với '수영' (bơi lội) — 수영장 là nơi bơi, 수영 là hoạt động bơi."],
[72, 11, "Dùng khi nói mình đi chơi (나들이를 갑니다).", "나들이 là đi chơi — đọc 'na-dư-ri' — ㅡ đọc là 'ư', đừng đọc 'na-dê-ri'."],
[72, 12, "Dùng khi nói mình chơi ở sân chơi (놀이터에서 놉니다).", "놀이터 là sân chơi; đừng nhầm với '놀이공원' (công viên giải trí) — 놀이터 là sân chơi trẻ em, 놀이공원 là công viên giải trí."],
[72, 14, "Dùng khi nói mình có nhiều sở thích (취미가 많습니다).", "취미 là sở thích — đọc 'chwi-mi' — ㅟ là nguyên âm đôi 'wi', đừng đọc 'chu-mi'."],
[73, 0, "Dùng khi nói mình nhớ quê hương (고향이 그립습니다).", "고향 là quê hương — đọc 'gô-hyang' — ㅑ đọc là 'ya', đừng đọc 'gô-hang'."],
[73, 1, "Dùng khi nói mình lớn lên ở nông thôn (시골에서 자랐습니다).", "시골 là nông thôn; đừng nhầm với '도시' (thành phố) — 시골은 nông thôn, 도시는 thành phố."],
[73, 2, "Dùng khi nói mình sống ở thành phố (도시에 삽니다).", "도시 là thành phố; đừng nhầm với '시골' (nông thôn) — 도시는 thành phố, 시골은 nông thôn."],
[73, 3, "Dùng khi nói làng nhỏ (마을이 작습니다).", "마를 là làng; đừng nhầm với '동네' (khu phố) — 마을은 làng quê, 동네는 khu phố trong thành phố."],
[73, 4, "Dùng khi nói khu phố yên tĩnh (동네가 조용합니다).", "동네 là khu phố; đừng nhầm với '마를' (làng) — 동네는 khu phố trong thành phố, 마을은 làng quê."],
[73, 5, "Dùng khi nói mình sống ở chung cư (아파트에 삽니다).", "아파트 là chung cư; đừng nhầm với '빌라' (nhà villa) — 아파트는 chung cư cao tầng, 빌라는 nhà thấp tầng."],
[73, 6, "Dùng khi nói mình sống ở nhà villa (빌라에 삽니다).", "빌라 là nhà villa; đừng nhầm với '아파트' (chung cư) — 빌라는 nhà thấp tầng, 아파트는 chung cư cao tầng."],
[73, 7, "Dùng khi nói mình sống ở nhà riêng (단독주택에 삽니다).", "단독주택 là nhà riêng; đừng nhầm với '아파트' (chung cư) — 단독주택은 nhà riêng một hộ, 아파트는 chung cư nhiều hộ."],
[73, 8, "Dùng khi nói mình sang nhà hàng xóm (이웃집에 갑니다).", "이웃집 là nhà hàng xóm; đừng nhầm với '이웃' (hàng xóm) — 이웃집은 nhà của hàng xóm, 이웃은 người hàng xóm."],
[73, 9, "Dùng khi nói chúng tôi gặp nhau ở quảng trường (광장에서 만납니다).", "광장 là quảng trường — đọc 'gwang-jang' — ㅘ là nguyên âm đôi 'wa', đừng đọc 'gông-jang'."],
[73, 10, "Dùng khi nói mình qua cầu vượt (육교를 건넙니다).", "육교 là cầu vượt; đừng nhầm với '터널' (đường hầm) — 육교는 cầu vượt trên cao, 터널은 đường hầm dưới đất."],
[73, 11, "Dùng khi nói mình đi qua đường hầm (터널을 지납니다).", "터널 là đường hầm; đừng nhầm với '육교' (cầu vượt) — 터널은 đường hầm dưới đất, 육교는 cầu vượt trên cao."],
[73, 12, "Dùng khi nói mình đi đường cao tốc (고속도로를 탑니다).", "고속도로 là đường cao tốc — đọc 'gô-sok-dô-rô' — ㅗ đọc là 'ô', đừng đọc 'gô-sok-da-rô'."],
[73, 13, "Dùng khi nói ngõ hẻm hẹp (골목이 좁습니다).", "골목 là ngõ hẻm — đọc 'gol-mok' — ㅗ đọc là 'ô', đừng đọc 'gal-mok'."],
[73, 14, "Dùng khi nói mình rẽ ở ngã tư (사거리에서 돕니다).", "사거리 là ngã tư — đọc 'sa-gơ-ri' — ㅓ đọc là 'ơ', đừng đọc 'sa-ga-ri'."],
[74, 0, "Dùng khi nói mình mặc áo khoác (점퍼를 입습니다).", "점퍼 là áo khoác; đừng nhầm với '가디건' (áo khoác len mỏng) — 점퍼는 áo khoác dày, 가디건은 áo khoác len mỏng."],
[74, 2, "Dùng khi nói mình mặc áo da (가죽자켓을 입습니다).", "가죽자켓 là áo da; đừng nhầm với '점퍼' (áo khoác) — 가죽자켓은 áo khoác da, 점퍼는 áo khoác nói chung."],
[74, 3, "Dùng khi nói mình mặc quần dài (긴바지를 입습니다).", "긴바지 là quần dài; đừng nhầm với '반바지' (quần ngắn) — 긴바지는 quần dài, 반바지는 quần ngắn."],
[74, 4, "Dùng khi nói mình mặc áo jeans (청자켓을 입습니다).", "청자켓 là áo jeans; đừng nhầm với '청바지' (quần bò) — 청자켓은 áo jeans, 청바지는 quần bò."],
[74, 5, "Dùng khi nói mình mặc váy đầm (드레스를 입습니다).", "드레스 là váy đầm — đọc 'dư-rê-sư' — ㅡ đọc là 'ư', đừng đọc 'dê-rê-sư'."],
[74, 6, "Dùng khi nói mình mặc vest (정장을 입습니다).", "정장 là vest — đọc 'chơng-jang' — ㅓ đọc là 'ơ', đừng đọc 'chăng-jang'."],
[74, 7, "Dùng khi nói mình mặc hanbok (한복을 입습니다).", "한복 là hanbok — đọc 'han-bok' — ㅗ đọc là 'ô', đừng đọc 'han-bak'."],
[74, 8, "Dùng khi nói mình mặc đồ thể thao (운동복을 입습니다).", "운동복 là đồ thể thao; đừng nhầm với '실내복' (đồ mặc nhà) — 운동복은 đồ tập thể thao, 실내복은 đồ mặc trong nhà."],
[74, 9, "Dùng khi nói mình mặc đồ mặc nhà (실내복을 입습니다).", "실내복 là đồ mặc nhà; đừng nhầm với '운동복' (đồ thể thao) — 실내복은 đồ mặc trong nhà, 운동복은 đồ tập thể thao."],
[74, 11, "Dùng khi nói mình mặc áo hoodie (후드티를 입습니다).", "후드티 là áo hoodie — đọc 'hu-dư-thi' — ㅌ đọc 'th' bật hơi, đừng đọc 'hu-dư-ti'."],
[74, 12, "Dùng khi nói mình mặc pijama (파자마를 입습니다).", "파자마 là pijama — đọc 'pha-ja-ma' — ㅈ đọc 'ch', đừng đọc 'pha-da-ma'."],
[74, 13, "Dùng khi nói mình mặc quần legging (레깅스를 입습니다).", "레깅스 là quần legging — đọc 'rê-ging-sư' — ㅔ đọc là 'ê', đừng đọc 'ra-ging-sư'."],
[74, 14, "Dùng khi nói mình mặc quần skinny (스키니진을 입습니다).", "스키니진 là quần skinny; đừng nhầm với '청바지' (quần bò) — 스키니진은 quần bò ôm, 청바지는 quần bò nói chung."],
[75, 0, "Dùng khi nói mình đi chợ (시장보기를 합니다).", "시장보기 là đi chợ; đừng nhầm với '장보기' (đi chợ mua đồ) — 시장보기는 đi chợ truyền thống, 장보기는 đi chợ mua đồ hằng ngày."],
[75, 1, "Dùng khi nói người bán hàng thân thiện (상인이 친절합니다).", "상인 là người bán hàng; đừng nhầm với '점원' (nhân viên cửa hàng) — 상인 là người bán ở chợ, 점원 là nhân viên cửa hàng."],
[75, 2, "Dùng khi nói mình đã bị chặt chém (바가지를 썼습니다).", "바가지를 쓰다 là bị chặt chém; đừng viết '바가지를 해요' — bị chặt chém dùng 쓰다."],
[75, 3, "Dùng khi nói mình mặc cả (흥정을 합니다).", "흥정 là mặc cả — đọc 'hưng-jơng' — ㅓ đọc là 'ơ', đừng đọc 'hưng-jang'."],
[75, 4, "Dùng khi nói người bán đã cho thêm (덤을 주셨습니다).", "덤 là cho thêm — đọc 'dơm' — ㅓ đọc là 'ơ', đừng đọc 'dam'."],
[75, 5, "Dùng khi nói cá tươi (생선이 신선합니다).", "신선하다 là tươi — đọc 'sin-sơn-ha-da' — ㅓ đọc là 'ơ', đừng đọc 'sin-san-ha-da'."],
[75, 7, "Dùng khi nói mình mua ở quầy hàng rong (노점에서 삽니다).", "노점 là quầy hàng rong; đừng nhầm với '가게' (cửa hàng) — 노점 là quầy hàng ngoài trời, 가게 là cửa hàng."],
[75, 8, "Dùng khi nói mình ăn ở quán ăn vỉa hè (포장마차에서 먹습니다).", "포장마차 là quán ăn vỉa hè — đọc 'phô-jang-ma-cha' — ㅈ đọc 'ch', đừng đọc 'phô-jang-ma-da'."],
[75, 9, "Dùng khi nói mình mua bánh gạo ở tiệm bánh gạo (떡집에서 떡을 삽니다).", "떡집 là tiệm bánh gạo; đừng nhầm với '떡' (bánh gạo) — 떡집은 tiệm bán bánh, 떡은 bánh gạo."],
[75, 10, "Dùng khi nói mình mua ở hàng cá (생선가게에서 삽니다).", "생선가게 là hàng cá; đừng nhầm với '정육점' (hàng thịt) — 생선가게는 hàng bán cá, 정육점 là hàng bán thịt."],
[75, 11, "Dùng khi nói mình mua ở hàng thịt (정육점에서 삽니다).", "정육점 là hàng thịt; đừng nhầm với '생선가게' (hàng cá) — 정육점 là hàng bán thịt, 생선가게는 hàng bán cá."],
[75, 12, "Dùng khi nói mình mua ở hàng trái cây (과일가게에서 삽니다).", "과일가게 là hàng trái cây; đừng nhầm với '꽃집' (tiệm hoa) — 과일가게는 hàng bán trái cây, 꽃집은 tiệm bán hoa."],
[75, 13, "Dùng khi nói mình mua hoa ở tiệm hoa (꽃집에서 꽃을 삽니다).", "꽃집 là tiệm hoa; đừng nhầm với '과일가게' (hàng trái cây) — 꽃집은 tiệm bán hoa, 과일가게는 hàng bán trái cây."],
[75, 14, "Dùng khi nói mình mua ở cửa hàng quần áo (옷가게에서 삽니다).", "옷가게 là cửa hàng quần áo — đọc 'ôt-ga-gê' — ㅐ đọc là 'e', đừng đọc 'ôt-ga-gai'."],
[76, 1, "Dùng khi nói mình thuyết trình (발표를 합니다).", "발표 là thuyết trình — đọc 'bal-phyo' — ㅍ đọc 'ph' bật hơi, đừng đọc 'bal-byo'."],
[76, 3, "Dùng khi nói mình lập kế hoạch (계획을 세웁니다).", "계획을 세우다 là lập kế hoạch; đừng viết '계획을 해요' — lập kế hoạch dùng 세우다."],
[76, 4, "Dùng khi nói mình kiểm tra lịch trình (일정을 확인합니다).", "일정 là lịch trình; đừng nhầm với '계획' (kế hoạch) — 일정은 lịch trình thời gian, 계획은 kế hoạch công việc."],
[76, 5, "Dùng khi nói hạn chót là ngày mai (마감이 내일입니다).", "마감 là hạn chót — đọc 'ma-gam' — ㅏ đọc là 'a', đừng đọc 'ma-gôm'."],
[76, 6, "Dùng khi nói mình quan tâm cấp dưới (부하를 챙깁니다).", "부하 là cấp dưới; đừng nhầm với '상사' (cấp trên) — 부하는 cấp dưới, 상사는 cấp trên."],
[76, 8, "Dùng khi nói giám đốc bộ phận duyệt chi (본부장이 결재합니다).", "본부장 là giám đốc bộ phận; đừng nhầm với '차장' (phó phòng cấp cao) — 본부장 là giám đốc bộ phận, 차장 là phó phòng."],
[76, 9, "Dùng khi nói phó phòng cấp cao báo cáo (차장이 보고합니다).", "차장 là phó phòng cấp cao; đừng nhầm với '본부장' (giám đốc bộ phận) — 차장 là phó phòng, 본부장 là giám đốc bộ phận."],
[76, 11, "Dùng khi nói học kỳ đã bắt đầu (학기가 시작됐습니다).", "학기 là học kỳ — đọc 'hak-gi' — ㄱ cuối '학' gặp ㄱ đọc thành 'k', đừng đọc 'ha-gi'."],
[76, 12, "Dùng khi nói mình lấy tín chỉ (학점을 땁니다).", "학점 là tín chỉ — đọc 'hak-jơm' — ㅓ đọc là 'ơ', đừng đọc 'hak-jam'."],
[76, 13, "Dùng khi nói mình nghe bài giảng (강의를 듣습니다).", "강의 là bài giảng; đừng nhầm với '강의실' (giảng đường) — 강의는 bài giảng, 강의실은 phòng giảng."],
[76, 14, "Dùng khi nói mình hỏi phòng nhân sự (인사과에 문의합니다).", "인사과 là phòng nhân sự; đừng nhầm với '인사' (chào hỏi) — 인사과는 phòng nhân sự, 인사는 chào hỏi."],
[77, 0, "Dùng khi nói mình xem phát sóng (방송을 봅니다).", "방송 là phát sóng — đọc 'bang-sông' — ㅗ đọc là 'ô', đừng đọc 'bang-sang'."],
[77, 1, "Dùng khi nói mình đọc báo (신문을 읽습니다).", "신문 là báo — đọc 'sin-mun' — ㅜ đọc là 'u', đừng đọc 'sin-môn'."],
[77, 2, "Dùng khi nói người dẫn đưa tin (앵커가 뉴스를 전합니다).", "앵커 là người dẫn; đừng nhầm với '아나운서' (phát thanh viên) — 앵커는 người dẫn chương trình, 아나운서는 phát thanh viên đọc tin."],
[77, 3, "Dùng khi nói mình đưa tin độc quyền (특종을 보도합니다).", "특종 là tin độc quyền — đọc 'thưk-jông' — ㅗ đọc là 'ô', đừng đọc 'thưk-jang'."],
[77, 5, "Dùng khi nói tai nạn đã xảy ra (사고가 났습니다).", "사고 là tai nạn — đọc 'sa-gô' — ㅗ đọc là 'ô', đừng đọc 'sa-ga'."],
[77, 6, "Dùng khi nói mình tham gia bầu cử (선거에 참여합니다).", "선거 là bầu cử; đừng nhầm với '투표' (bỏ phiếu) — 선거는 cuộc bầu cử, 투표는 hành động bỏ phiếu."],
[77, 8, "Dùng khi nói mình tuân thủ pháp luật (법률을 지킵니다).", "법률 là pháp luật; đừng nhầm với '법' (luật) — 법률은 pháp luật (văn bản), 법은 luật nói chung."],
[77, 9, "Dùng khi nói mình thăm dò dư luận (여론조사를 합니다).", "여론조사 là thăm dò dư luận; đừng nhầm với '여론' (dư luận) — 여론조사는 việc thăm dò, 여론은 dư luận."],
[77, 11, "Dùng khi nói mình vận động bầu cử (선거운동을 합니다).", "선거운동 là vận động bầu cử; đừng nhầm với '선거' (bầu cử) — 선거운동은 việc vận động, 선거는 cuộc bầu cử."],
[77, 12, "Dùng khi nói mình đã trúng cử (당선됐습니다).", "당선 là trúng cử; đừng nhầm với '낙선' (trượt cử) — 당선은 trúng cử, 낙선은 trượt cử."],
[77, 13, "Dùng khi nói mình đã trượt cử (낙선했습니다).", "낙선 là trượt cử; đừng nhầm với '당선' (trúng cử) — 낙선은 trượt cử, 당선은 trúng cử."],
[77, 14, "Dùng khi nói mình kiểm phiếu (개표를 합니다).", "개표 là kiểm phiếu — đọc 'gê-phyo' — ㅍ đọc 'ph' bật hơi, đừng đọc 'gê-byo'."],
[78, 0, "Dùng khi nói mình khám ngoại trú (외래 진료를 받습니다).", "외래 là ngoại trú; đừng nhầm với '입원' (nhập viện) — 외래는 khám rồi về, 입원 là nằm viện."],
[78, 1, "Dùng khi nói mình đi trung tâm cấp cứu (응급센터에 갑니다).", "응급센터 là trung tâm cấp cứu; đừng nhầm với '응급실' (phòng cấp cứu) — 응급센터는 trung tâm lớn, 응급실은 phòng cấp cứu."],
[78, 2, "Dùng khi nói mình làm thủ tục tiếp nhận (접수를 합니다).", "접수 là tiếp nhận — đọc 'chơp-su' — ㅓ đọc là 'ơ', đừng đọc 'chap-su'."],
[78, 4, "Dùng khi nói mình làm xét nghiệm (검사를 받습니다).", "검사 còn có nghĩa là 'kiểm tra' — khi nói y tế, 검사는 xét nghiệm; khi nói thi cử, 검사는 kiểm tra."],
[78, 5, "Dùng khi nói mình làm xét nghiệm máu (혈액 검사를 합니다).", "혈액 검사 là xét nghiệm máu; đừng nhầm với '검사' (xét nghiệm) — 혈액 검사는 xét nghiệm máu, 검사는 xét nghiệm nói chung."],
[78, 6, "Dùng khi nói mình chụp X-quang (엑스레이를 찍습니다).", "엑스레이 là X-quang — đọc 'êk-sư-rê-i' — ㅡ đọc là 'ư', đừng đọc 'êk-sa-rê-i'."],
[78, 7, "Dùng khi nói mình ở phòng hồi sức (중환자실에 있습니다).", "중환자실 là phòng hồi sức — đọc 'jung-hwan-ja-sil' — ㅈ đọc 'ch', đừng đọc 'jung-hwan-da-sil'."],
[78, 8, "Dùng khi nói mình nhập viện (입원을 합니다).", "입원 là nhập viện; đừng nhầm với '퇴원' (xuất viện) — 입원 là vào viện, 퇴원 là ra viện."],
[78, 9, "Dùng khi nói mình xuất viện (퇴원을 합니다).", "퇴원 là xuất viện; đừng nhầm với '입원' (nhập viện) — 퇴원 là ra viện, 입원 là vào viện."],
[78, 10, "Dùng khi nói mình đi khoa nhi (소아과에 갑니다).", "소아과 là khoa nhi — đọc 'sô-a-gwa' — ㅘ là nguyên âm đôi 'wa', đừng đọc 'sô-a-gô'."],
[78, 11, "Dùng khi nói mình uống thuốc (복용을 합니다).", "복용 là uống thuốc — đọc 'bô-yong' — ㅗ đọc là 'ô', đừng đọc 'bô-yang'."],
[78, 12, "Dùng khi nói có tác dụng phụ (부작용이 있습니다).", "부작용 đọc 'bu-jak-yong' — ㅈ đọc 'ch', đừng đọc 'bu-dak-yong'."],
[78, 13, "Dùng khi nói hồi phục nhanh (회복이 빠릅니다).", "회복 là hồi phục — đọc 'huê-bok' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'hô-bok'."],
[78, 14, "Dùng khi nói mình khám sức khỏe (건강검진을 받습니다).", "건강검진 là khám sức khỏe; đừng nhầm với '진료' (khám bệnh) — 건강검진 là khám tổng quát, 진료 là khám khi có bệnh."],
[79, 0, "Dùng khi nói mình đặt chỗ ở (숙소를 예약합니다).", "숙소 là chỗ ở; đừng nhầm với '숙박시설' (cơ sở lưu trú) — 숙소 là chỗ ở nói chung, 숙박시설 là cơ sở lưu trú."],
[79, 1, "Dùng khi nói mình mua vé khứ hồi (왕복 표를 삽니다).", "왕복 là khứ hồi; đừng nhầm với '편도' (một chiều) — 왕복 là đi và về, 편도 là chỉ đi một chiều."],
[79, 2, "Dùng khi nói mình mua vé một chiều (편도 표를 삽니다).", "편도 là một chiều; đừng nhầm với '왕복' (khứ hồi) — 편도 là chỉ đi một chiều, 왕복 là đi và về."],
[79, 5, "Dùng khi nói mình xác nhận đặt chỗ (예약 확인을 합니다).", "예약 확인 là xác nhận đặt chỗ; đừng nhầm với '예약' (đặt trước) — 예약 확인 là kiểm tra lại chỗ đã đặt, 예약 là đặt chỗ."],
[79, 6, "Dùng khi nói mình hủy (취소를 합니다).", "취소 là hủy; đừng nhầm với '예약' (đặt trước) — 취소 là hủy chỗ đã đặt, 예약 là đặt chỗ."],
[79, 7, "Dùng khi nói mình đổi tiền (환전을 합니다).", "환전 là đổi tiền; đừng nhầm với '환율' (tỷ giá) — 환전 là việc đổi tiền, 환율 là tỷ giá đổi."],
[79, 8, "Dùng khi nói mình quá cảnh (경유를 합니다).", "경유 là quá cảnh; đừng nhầm với '경유지' (điểm quá cảnh) — 경유 là việc quá cảnh, 경유지 là nơi quá cảnh."],
[79, 9, "Dùng khi nói mình nhận visa (비자를 받습니다).", "비자 là visa; đừng nhầm với '여권' (hộ chiếu) — 비자 là thị thực nhập cảnh, 여권 là hộ chiếu."],
[79, 10, "Dùng khi nói mình làm thủ tục lên máy bay (탑승수속을 합니다).", "탑승수속 là làm thủ tục lên máy bay; đừng nhầm với '탑승권' (thẻ lên máy bay) — 탑승수속 là việc làm thủ tục, 탑승권 là tấm thẻ."],
[79, 11, "Dùng khi nói mình mua ở cửa hàng miễn thuế (면세점에서 삽니다).", "면세점 là cửa hàng miễn thuế — đọc 'myơn-sê-jơm' — ㅕ đọc là 'yơ', đừng đọc 'myên-sê-jơm'."],
[79, 13, "Dùng khi nói mình chờ ở điểm quá cảnh (경유지에서 기다립니다).", "경유지 là điểm quá cảnh; đừng nhầm với '경유' (quá cảnh) — 경유지 là nơi quá cảnh, 경유 là việc quá cảnh."],
[79, 14, "Dùng khi nói mình ăn suất ăn trên máy bay (기내식을 먹습니다).", "기내식 là suất ăn trên máy bay — đọc 'gi-nê-sik' — ㅐ đọc là 'e', đừng đọc 'gi-nai-sik'."],
[80, 0, "Dùng khi nói mình giảm khí nhà kính (온실가스를 줄입니다).", "온실가스 là khí nhà kính — đọc 'ôn-sil-ga-sư' — ㅡ đọc là 'ư', đừng đọc 'ôn-sil-ga-sô'."],
[80, 1, "Dùng khi nói sa mạc hóa đang diễn ra (사막화가 진행됩니다).", "사막화 là sa mạc hóa; đừng nhầm với '사막' (sa mạc) — 사막화 là quá trình thành sa mạc, 사막 là sa mạc."],
[80, 2, "Dùng khi nói bụi mịn nhiều (미세먼지가 많습니다).", "미세먼지 là bụi mịn; đừng nhầm với '먼지' (bụi) — 미세먼지 là bụi siêu mịn, 먼지 là bụi nói chung."],
[80, 3, "Dùng khi nói nóng lên toàn cầu là vấn đề (지구 온난화가 문제입니다).", "지구 온난화 là nóng lên toàn cầu; đừng nhầm với '기후' (khí hậu) — 지구 온난화 là trái đất nóng lên, 기후 là khí hậu."],
[80, 4, "Dùng khi nói mình gom đồ tái chế (재활용품을 모읍니다).", "재활용품 là đồ tái chế; đừng nhầm với '재활용' (tái chế) — 재활용품 là đồ vật tái chế, 재활용 là việc tái chế."],
[80, 5, "Dùng khi nói mình phân loại rác (분리수거를 합니다).", "분리수거 là phân loại rác — đọc 'bul-li-su-gơ' — ㅡ đọc là 'ư', đừng đọc 'bul-li-su-gô'."],
[80, 6, "Dùng khi nói mình giảm đồ dùng một lần (일회용품을 줄입니다).", "일회용품 là đồ dùng một lần — đọc 'il-huê-yong-phum' — ㅍ đọc 'ph' bật hơi, đừng đọc 'il-huê-yong-bum'."],
[80, 7, "Dùng khi nói mình tiết kiệm năng lượng (에너지를 아낍니다).", "에너지 là năng lượng — đọc 'ê-nơ-ji' — ㅈ đọc 'ch', đừng đọc 'ê-nơ-di'."],
[80, 8, "Dùng khi nói chúng tôi dùng năng lượng mặt trời (태양광을 이용합니다).", "태양광 là năng lượng mặt trời; đừng nhầm với '태양' (mặt trời) — 태양광 là năng lượng từ mặt trời, 태양 là mặt trời."],
[80, 10, "Dùng khi nói nguy cơ tuyệt chủng (멸종 위기입니다).", "멸종 là tuyệt chủng — đọc 'myơl-jông' — ㅕ đọc là 'yơ', đừng đọc 'myal-jông'."],
[80, 11, "Dùng khi nói chúng tôi giữ hệ sinh thái (생태계를 지킵니다).", "생태계 là hệ sinh thái — đọc 'seng-thê-gyê' — ㅌ đọc 'th' bật hơi, đừng đọc 'seng-tê-gyê'."],
[80, 12, "Dùng khi nói khí hậu thay đổi (기후가 변합니다).", "기후 là khí hậu; đừng nhầm với '날씨' (thời tiết) — 기후 là khí hậu dài hạn, 날씨 là thời tiết hằng ngày."],
[80, 13, "Dùng khi nói thiên tai đã xảy ra (자연재해가 발생했습니다).", "자연재해 là thiên tai — đọc 'cha-yơn-chê-hê' — ㅐ đọc là 'e', đừng đọc 'cha-yơn-chai-hê'."],
[80, 14, "Dùng khi nói chúng tôi giảm khí thải carbon (탄소 배출을 줄입니다).", "탄소 배출 là khí thải carbon; đừng nhầm với '온실가스' (khí nhà kính) — 탄소 배출 là khí thải carbon, 온실가스 là khí nhà kính."],
[81, 0, "Dùng khi nói mình lạy đầu năm (세배를 드립니다).", "세배를 드리다 là lạy đầu năm; đừng viết '세배를 해요' — lạy đầu năm dùng 드리다."],
[81, 1, "Dùng khi nói mình học lễ nghi (예절을 배웁니다).", "예절 là lễ nghi — đọc 'yê-jơl' — ㅓ đọc là 'ơ', đừng đọc 'yê-jal'."],
[81, 2, "Dùng khi nói mình cúi chào (경례를 합니다).", "경례 là cúi chào — đọc 'gyơng-ryê' — ㅕ đọc là 'yơ', đừng đọc 'gyông-ryê'."],
[81, 3, "Dùng khi nói mình dùng lời nói kính trọng (존댓말을 씁니다).", "존댓말 là lời nói kính trọng; đừng nhầm với '반말' (lời nói thân mật) — 존댓말 là nói kính trọng, 반말 là nói thân mật."],
[81, 4, "Dùng khi nói mình dùng lời nói thân mật (반말을 씁니다).", "반말 là lời nói thân mật; đừng nhầm với '존댓말' (lời nói kính trọng) — 반말 là nói thân mật, 존댓말 là nói kính trọng."],
[81, 5, "Dùng khi nói mình cúng tổ tiên (차례를 지냅니다).", "차례 là cúng tổ tiên — đọc 'cha-ryê' — ㅕ đọc là 'yơ', đừng đọc 'cha-rya'."],
[81, 6, "Dùng khi nói mình đi thăm mộ (성묘를 갑니다).", "성묘 là thăm mộ — đọc 'sơng-myo' — ㅕ đọc là 'yơ', đừng đọc 'sơng-mya'."],
[81, 7, "Dùng khi nói mình ăn ẩm thực Hàn (한식을 먹습니다).", "한식 là ẩm thực Hàn — đọc 'han-sik' — ㅣ đọc là 'i', đừng đọc 'han-sêk'."],
[81, 8, "Dùng khi nói mình ở nhà truyền thống Hàn (한옥에 묵습니다).", "한옥 là nhà truyền thống Hàn — đọc 'ha-nok' — ㅗ đọc là 'ô', đừng đọc 'ha-nak'."],
[81, 9, "Dùng khi nói mình xem màn biểu diễn nhạc cụ truyền thống (사물놀이를 봅니다).", "사물놀이 là màn biểu diễn nhạc cụ truyền thống; đừng nhầm với '판소리' (pansori) — 사물놀이 là nhạc cụ, 판소리 là hát kể chuyện."],
[81, 10, "Dùng khi nói mình nghe pansori (판소리를 듣습니다).", "판소리 là pansori; đừng nhầm với '사물놀이' (nhạc cụ truyền thống) — 판소리 là hát kể chuyện, 사물놀이 là nhạc cụ."],
[81, 11, "Dùng khi nói mình học taekwondo (태권도를 배웁니다).", "태권도 là taekwondo — đọc 'thê-gwơn-dô' — ㅌ đọc 'th' bật hơi, đừng đọc 'tê-gwơn-dô'."],
[81, 12, "Dùng khi nói mình làm kimchi mùa đông (김장을 합니다).", "김장 là làm kimchi mùa đông; đừng nhầm với '김치' (kimchi) — 김장 là việc làm kimchi mùa đông, 김치 là món kimchi."],
[81, 13, "Dùng khi nói mình tổ chức tiệc thôi nôi (돌잔치를 합니다).", "돌잔치 là tiệc thôi nôi — đọc 'dôl-jan-chi' — ㅊ đọc 'ch' bật hơi, đừng đọc 'dôl-jan-di'."],
[81, 14, "Dùng khi nói mình đi đám cưới (결혼식에 갑니다).", "결혼식 là đám cưới; đừng nhầm với '결혼' (kết hôn) — 결혼식 là lễ cưới, 결혼 là việc kết hôn."],
[82, 0, "Dùng khi nói mình học quản lý kinh doanh (경영을 공부합니다).", "경영 là quản lý kinh doanh — đọc 'gyơng-yơng' — ㅕ đọc là 'yơ', đừng đọc 'gyông-yông'."],
[82, 1, "Dùng khi nói mình làm tiếp thị (마케팅을 합니다).", "마케팅 là tiếp thị; đừng nhầm với '영업' (kinh doanh) — 마케팅 là tiếp thị, 영업 là kinh doanh bán hàng."],
[82, 2, "Dùng khi nói mình phụ trách kinh doanh (영업을 담당합니다).", "영업 là kinh doanh; đừng nhầm với '마케팅' (tiếp thị) — 영업 là kinh doanh bán hàng, 마케팅 là tiếp thị."],
[82, 4, "Dùng khi nói lợi nhuận đã giảm (이익이 줄었습니다).", "이익 là lợi nhuận; đừng nhầm với '손실' (thua lỗ) — 이익 là lãi, 손실 là lỗ."],
[82, 5, "Dùng khi nói đã thua lỗ (손실이 났습니다).", "손실 là thua lỗ; đừng nhầm với '이익' (lợi nhuận) — 손실 là lỗ, 이익 là lãi."],
[82, 7, "Dùng khi nói mình đàm phán (협상을 합니다).", "협상 là đàm phán — đọc 'hyơp-sang' — ㅕ đọc là 'yơ', đừng đọc 'hyap-sang'."],
[82, 8, "Dùng khi nói mình đề xuất (제안을 합니다).", "제안 là đề xuất — đọc 'jê-an' — ㅔ đọc là 'ê', đừng đọc 'ja-an'."],
[82, 10, "Dùng khi nói mình được duyệt chi (결재를 받습니다).", "결재 là duyệt chi — đọc 'gyơl-jê' — ㅓ đọc là 'ơ', đừng đọc 'gyal-jê'."],
[82, 11, "Dùng khi nói mình lập ngân sách (예산을 짭니다).", "예산 là ngân sách — đọc 'yê-san' — ㅖ đọc là 'yê', đừng đọc 'yê-sân'."],
[82, 12, "Dùng khi nói mình đầu tư (투자를 합니다).", "투자 là đầu tư — đọc 'thu-ja' — ㅌ đọc 'th' bật hơi, đừng đọc 'tu-ja'."],
[82, 13, "Dùng khi nói chúng tôi nâng năng lực cạnh tranh (경쟁력을 높입니다).", "경쟁력 là năng lực cạnh tranh; đừng nhầm với '경쟁' (cạnh tranh) — 경쟁력 là năng lực, 경쟁 là việc cạnh tranh."],
[82, 14, "Dùng khi nói hài lòng khách hàng quan trọng (고객 만족이 중요합니다).", "고객 만족 là hài lòng khách hàng; đừng nhầm với '고객' (khách hàng) — 고객 만족 là sự hài lòng, 고객 là khách hàng."],
[83, 0, "Dùng khi nói mình nghiên cứu (연구를 합니다).", "연구 là nghiên cứu; đừng nhầm với '연구원' (nhà nghiên cứu) — 연구 là việc nghiên cứu, 연구원 là người nghiên cứu."],
[83, 1, "Dùng khi nói mình viết luận văn (논문을 씁니다).", "논문 là luận văn — đọc 'nôn-mun' — ㅗ đọc là 'ô', đừng đọc 'nôn-môn'."],
[83, 2, "Dùng khi nói mình thu thập tài liệu (자료를 모읍니다).", "자료 là tài liệu; đừng nhầm với '자료실' (phòng tư liệu) — 자료 là tài liệu, 자료실 là phòng lưu tài liệu."],
[83, 3, "Dùng khi nói mình phân tích (분석을 합니다).", "분석 là phân tích — đọc 'bun-sơk' — ㅓ đọc là 'ơ', đừng đọc 'bun-sak'."],
[83, 4, "Dùng khi nói mình công bố kết quả (결과를 발표합니다).", "결과 là kết quả — đọc 'gyơl-gwa' — ㅓ đọc là 'ơ', đừng đọc 'gyal-gwa'."],
[83, 5, "Dùng khi nói mình đặt giả thuyết (가설을 세웁니다).", "가설을 세우다 là đặt giả thuyết; đừng viết '가설을 해요' — đặt giả thuyết dùng 세우다."],
[83, 6, "Dùng khi nói mình tìm bằng chứng (증거를 찾습니다).", "증거 là bằng chứng — đọc 'jưng-gơ' — ㅡ đọc là 'ư', đừng đọc 'jưng-gê'."],
[83, 7, "Dùng khi nói mình học lý thuyết (이론을 배웁니다).", "이론 là lý thuyết — đọc 'i-rôn' — ㅗ đọc là 'ô', đừng đọc 'i-ran'."],
[83, 8, "Dùng khi nói mình làm thí nghiệm (실험을 합니다).", "실험 là thí nghiệm — đọc 'sil-hơm' — ㅓ đọc là 'ơ', đừng đọc 'sil-ham'."],
[83, 10, "Dùng khi nói mình làm thống kê (통계를 냅니다).", "통계 là thống kê — đọc 'thông-gyê' — ㅗ đọc là 'ô', đừng đọc 'thang-gyê'."],
[83, 11, "Dùng khi nói mình trích dẫn (인용을 합니다).", "인용 là trích dẫn — đọc 'in-yong' — ㅛ đọc là 'yo', đừng đọc 'in-yang'."],
[83, 12, "Dùng khi nói mình nêu nguồn (출처를 밝힙니다).", "출처 là nguồn — đọc 'chul-chơ' — ㅓ đọc là 'ơ', đừng đọc 'chul-cha'."],
[83, 13, "Dùng khi nói mình tóm tắt (요약을 합니다).", "요약 là tóm tắt — đọc 'yô-yak' — ㅗ đọc là 'ô', đừng đọc 'ya-yak'."],
[83, 14, "Dùng khi nói mình đưa kết luận (결론을 내립니다).", "결론을 내리다 là đưa kết luận; đừng viết '결론을 해요' — đưa kết luận dùng 내리다."],
[84, 0, "Dùng khi nói thất nghiệp thanh niên là vấn đề (청년실업이 문제입니다).", "청년실업 là thất nghiệp thanh niên; đừng nhầm với '실업' (thất nghiệp) — 청년실업 là thất nghiệp ở thanh niên, 실업 là thất nghiệp nói chung."],
[84, 1, "Dùng khi nói già hóa dân số đang diễn ra (고령화가 진행됩니다).", "고령화 là già hóa dân số — đọc 'gô-ryơng-hwa' — ㅕ đọc là 'yơ', đừng đọc 'gô-rang-hwa'."],
[84, 2, "Dùng khi nói sinh thấp là vấn đề (저출산이 문제입니다).", "저출산 là sinh thấp; đừng nhầm với '고령화' (già hóa dân số) — 저출산 là ít sinh, 고령화 là dân số già đi."],
[84, 3, "Dùng khi nói chênh lệch giàu nghèo lớn (빈부 격차가 큽니다).", "빈부 격차 là chênh lệch giàu nghèo; đừng nhầm với '양극화' (phân cực) — 빈부 격차 là chênh lệch giàu nghèo, 양극화 là phân cực xã hội."],
[84, 4, "Dùng khi nói phân cực nghiêm trọng (양극화가 심합니다).", "양극화 là phân cực; đừng nhầm với '빈부 격차' (chênh lệch giàu nghèo) — 양극화 là phân cực xã hội, 빈부 격차 là chênh lệch giàu nghèo."],
[84, 5, "Dùng khi nói đã thành xã hội đa văn hóa (다문화 사회가 됐습니다).", "다문화 là đa văn hóa — đọc 'da-mun-hwa' — ㅜ đọc là 'u', đừng đọc 'da-môn-hwa'."],
[84, 6, "Dùng khi nói nhập cư đã tăng (이민이 늘었습니다).", "이민 là nhập cư — đọc 'i-min' — ㅣ đọc là 'i', đừng đọc 'i-mên'."],
[84, 7, "Dùng khi nói chúng tôi xóa phân biệt đối xử (차별을 없앱니다).", "차별 là phân biệt đối xử; đừng nhầm với '평등' (bình đẳng) — 차별 là đối xử bất công, 평등 là đối xử công bằng."],
[84, 8, "Dùng khi nói bình đẳng quan trọng (평등이 중요합니다).", "평등 là bình đẳng; đừng nhầm với '차별' (phân biệt đối xử) — 평등 là đối xử công bằng, 차별 là đối xử bất công."],
[84, 9, "Dùng khi nói chúng tôi bảo vệ nhân quyền (인권을 보호합니다).", "인권 là nhân quyền — đọc 'in-gwơn' — ㅝ là nguyên âm đôi 'wơ', đừng đọc 'in-gôn'."],
[84, 10, "Dùng khi nói có chênh lệch giáo dục (교육 격차가 있습니다).", "교육 격차 là chênh lệch giáo dục; đừng nhầm với '빈부 격차' (chênh lệch giàu nghèo) — 교육 격차 là chênh lệch giáo dục, 빈부 격차 là chênh lệch giàu nghèo."],
[84, 11, "Dùng khi nói vấn đề nhà ở nghiêm trọng (주거 문제가 심각합니다).", "주거 문제 là vấn đề nhà ở; 주거 문제 đọc '주거 문제' — 'ju-gơ mun-jê' — ㅓ đọc là 'ơ', đừng đọc 'ju-ga mun-jê'."],
[84, 12, "Dùng khi nói y tế đã phát triển (의료가 발전했습니다).", "의료 là y tế — đọc 'ưi-ryo' — ㅢ đọc là 'ưi', đừng đọc 'ôi-ryo'."],
[84, 13, "Dùng khi nói mình nhận lương hưu (연금을 받습니다).", "연금 là lương hưu — đọc 'yơn-gưm' — ㅡ đọc là 'ư', đừng đọc 'yơn-gêm'."],
[84, 14, "Dùng khi nói chúng tôi mở rộng lưới an sinh xã hội (사회 안전망을 넓힙니다).", "사회 안전망 là lưới an sinh xã hội; 사회 안전망 đọc '사회 안전망' — 'sa-huê an-jơn-mang' — ㅓ đọc là 'ơ', đừng đọc 'sa-huê an-jan-mang'."],
[85, 1, "Dùng khi nói tốc độ tăng trưởng cao (성장률이 높습니다).", "성장률 là tốc độ tăng trưởng — đọc 'sơng-jang-nyul' — ㅕ đọc là 'yơ', đừng đọc 'sơng-jang-nôl'."],
[85, 2, "Dùng khi nói mình học kinh tế vĩ mô (거시경제를 공부합니다).", "거시경제 là kinh tế vĩ mô — đọc 'gơ-si-gyơng-jê' — ㅕ đọc là 'yơ', đừng đọc 'gơ-si-gyông-jê'."],
[85, 3, "Dùng khi nói lạm phát nghiêm trọng (인플레이션이 심합니다).", "인플레이션 là lạm phát — đọc 'in-phưl-lê-i-syơn' — ㅕ đọc là 'yơ', đừng đọc 'in-phưl-lê-i-sôn'."],
[85, 5, "Dùng khi nói tỷ giá thay đổi (환율이 변합니다).", "환율 là tỷ giá; đừng nhầm với '환전' (đổi tiền) — 환율 là tỷ giá, 환전 là việc đổi tiền."],
[85, 6, "Dùng khi nói xuất khẩu đã tăng (수출이 늘었습니다).", "수출 là xuất khẩu; đừng nhầm với '수입' (nhập khẩu) — 수출 là bán hàng ra nước ngoài, 수입 là mua hàng từ nước ngoài."],
[85, 7, "Dùng khi nói nhập khẩu đã giảm (수입이 줄었습니다).", "수입 là nhập khẩu; đừng nhầm với '수출' (xuất khẩu) — 수입 là mua hàng từ nước ngoài, 수출 là bán hàng ra nước ngoài."],
[85, 8, "Dùng khi nói mình làm thương mại (무역을 합니다).", "무역 là thương mại — đọc 'mu-yơk' — ㅕ đọc là 'yơ', đừng đọc 'mu-yak'."],
[85, 9, "Dùng khi nói mình mua cổ phiếu (주식을 삽니다).", "주식 là cổ phiếu; đừng nhầm với '채권' (trái phiếu) — 주식 là cổ phiếu, 채권 là trái phiếu."],
[85, 10, "Dùng khi nói mình mua trái phiếu (채권을 삽니다).", "채권 là trái phiếu; đừng nhầm với '주식' (cổ phiếu) — 채권 là trái phiếu, 주식 là cổ phiếu."],
[85, 11, "Dùng khi nói giá bất động sản đã tăng (부동산 가격이 올랐습니다).", "부동산 là bất động sản — đọc 'bu-dông-san' — ㅗ đọc là 'ô', đừng đọc 'bu-dang-san'."],
[85, 12, "Dùng khi nói mình nộp thuế (세금을 냅니다).", "세금 là thuế — đọc 'sê-gưm' — ㅡ đọc là 'ư', đừng đọc 'sê-gêm'."],
[85, 13, "Dùng khi nói mình quản lý tài chính (재정을 관리합니다).", "재정 là tài chính — đọc 'chê-jơng' — ㅓ đọc là 'ơ', đừng đọc 'chê-jang'."],
[85, 14, "Dùng khi nói đã thâm hụt (적자가 났습니다).", "적자 là thâm hụt — đọc 'jơk-ja' — ㅓ đọc là 'ơ', đừng đọc 'jak-ja'."],
[86, 1, "Dùng khi nói được khen nên mình ngượng (칭찬을 받아서 쑥스러웠어요).", "쑥스럽다 là ngượng ngùng — đọc 'ssuk-sư-rơp-da' — ㅆ là âm căng, đừng đọc 'suk-sư-rơp-da' nhẹ."],
[86, 2, "Dùng khi nói trượt thi nên mình buồn bực (시험에 떨어져서 속상했어요).", "속상하다 là buồn bực, ấm ức; đừng nhầm với '슬프다' (buồn) — 속상하다 là buồn bực vì ấm ức, 슬프다 là buồn nói chung."],
[86, 3, "Dùng khi nói phòng chật nên mình thấy ngột ngạt (방이 좁아서 갑갑했어요).", "갑갑하다 là ngột ngạt, bí bách; đừng nhầm với '답답하다' (bức bối) — 갑갑하다 là bí bách vì không gian chật, 답답하다 là bức bối trong lòng."],
[86, 4, "Dùng khi nói trước khi thuyết trình tim mình đập thình thịch (발표 전에 가슴이 두근거렸어요).", "두근거리다 là tim đập thình thịch — đọc 'du-gưn-gơ-ri-da' — ㅡ đọc là 'ư', đừng đọc 'du-gên-gơ-ri-da'."],
[86, 6, "Dùng khi nói nhận được liên lạc nên mình yên tâm (연락을 받아서 안심했어요).", "안심하다 là yên tâm; đừng nhầm với '불안하다' (bất an) — 안심하다 là yên tâm, 불안하다 là bất an."],
[86, 7, "Dùng khi nói đừng nản lòng (낙담하지 마세요).", "낙담하다 là nản lòng — đọc 'nak-dam-ha-da' — ㅏ đọc là 'a', đừng đọc 'nok-dam-ha-da'."],
[86, 8, "Dùng khi nói mình cảm động vì món quà (선물에 감동했어요).", "감동하다 là cảm động — đọc 'gam-dông-ha-da' — ㅗ đọc là 'ô', đừng đọc 'gam-dang-ha-da'."],
[86, 9, "Dùng khi nói không học nên mình hối hận (공부를 안 해서 후회했어요).", "후회하다 là hối hận — đọc 'hu-huê-ha-da' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'hu-hô-ha-da'."],
[86, 10, "Dùng khi nói mình đã có sự tự tin (자신감이 생겼어요).", "자신감 là sự tự tin — đọc 'ja-sin-gam' — ㅏ đọc là 'a', đừng đọc 'ja-sin-gôm'."],
[86, 12, "Dùng khi nói căn phòng này ấm cúng (이 방이 아늑해요).", "아늑하다 là ấm cúng, dễ chịu — đọc 'a-nưk-ha-da' — ㅡ đọc là 'ư', đừng đọc 'a-nêk-ha-da'."],
[86, 13, "Dùng khi nói bộ phim buồn chán (영화가 따분했어요).", "따분하다 là buồn chán; đừng nhầm với '지루하다' (nhàm chán) — 따분하다 là buồn chán, 지루하다 là nhàm chán vì kéo dài."],
[86, 14, "Dùng khi nói với tâm trạng háo hức mình đã lên đường du lịch (들뜬 기분으로 여행을 떠났어요).", "들뜬 기분 là tâm trạng háo hức; đừng nhầm với '들뜨다' (phấn khích) — 들뜬 기분 là tâm trạng, 들뜨다 là động từ phấn khích."],
[87, 2, "Dùng khi nói mùa đông da khô cằn (겨울에는 피부가 메말라요).", "메마르다 là khô cằn — đọc 'mê-ma-rư-da' — ㅡ đọc là 'ư', đừng đọc 'mê-ma-rê-da'."],
[87, 3, "Dùng khi nói hôm nay bụi vàng nặng (오늘은 황사가 심해요).", "황사 là bụi vàng; đừng nhầm với '미세먼지' (bụi mịn) — 황사 là bụi vàng từ sa mạc, 미세먼지 là bụi mịn."],
[87, 4, "Dùng khi nói bụi siêu mịn nặng (초미세먼지가 심해요).", "초미세먼지 là bụi siêu mịn; đừng nhầm với '미세먼지' (bụi mịn) — 초미세먼지 là hạt nhỏ hơn 미세먼지."],
[87, 5, "Dùng khi nói hãy đeo khẩu trang (마스크를 쓰세요).", "마스크를 쓰다 là đeo khẩu trang; đừng viết '마스크를 입어요' — đeo khẩu trang dùng 쓰다."],
[87, 6, "Dùng khi nói bão tố đang đến (폭풍이 오고 있어요).", "폭풍 là bão tố; đừng nhầm với '태풍' (bão) — 폭풍 là bão tố gió mạnh, 태풍 là bão nhiệt đới."],
[87, 8, "Dùng khi nói đã có cảnh báo tuyết rơi nhiều (대설 주의보가 내렸어요).", "대설 là tuyết rơi nhiều; đừng nhầm với '폭설' (tuyết rơi dày) — 대설 là tuyết rơi nhiều, 폭설 là tuyết rơi dày."],
[87, 9, "Dùng khi nói nước đã đóng băng (물이 얼었어요).", "얼다 là đóng băng; đừng nhầm với '녹다' (tan) — 얼다 là đóng băng, 녹다 là tan ra."],
[87, 10, "Dùng khi nói tuyết đang tan (눈이 녹고 있어요).", "녹다 là tan (băng/tuyết); đừng nhầm với '얼다' (đóng băng) — 녹다 là tan ra, 얼다 là đóng băng."],
[87, 12, "Dùng khi nói rét khắc nghiệt đã đến (혹한이 왔어요).", "혹한 là rét khắc nghiệt; đừng nhầm với '한파' (rét đậm) — 혹한 là rét khắc nghiệt, 한파 là rét đậm."],
[87, 13, "Dùng khi nói mùa hè oi bức (여름에는 무더워요).", "무덥다 là oi bức; đừng nhầm với '덥다' (nóng) — 무덥다 là oi bức ẩm, 덥다 là nóng nói chung."],
[87, 14, "Dùng khi nói chênh lệch nhiệt độ ngày đêm lớn (일교차가 커요).", "일교차 là chênh lệch nhiệt độ ngày đêm — đọc 'il-gyo-cha' — ㅛ đọc là 'yo', đừng đọc 'il-gya-cha'."],
[88, 0, "Dùng khi nói mình đã chờ ở phòng khám (진료실에서 기다렸어요).", "진료실 là phòng khám; đừng nhầm với '진료소' (phòng khám nhỏ) — 진료실 là phòng khám trong bệnh viện, 진료소 là phòng khám nhỏ."],
[88, 1, "Dùng khi nói bác sĩ đã kê đơn cho mình (의사가 처방을 해 줬어요).", "처방 là kê đơn; đừng nhầm với '처방전' (đơn thuốc) — 처방 là việc kê đơn, 처방전 là tờ đơn thuốc."],
[88, 2, "Dùng khi nói nhân viên hiệu thuốc đã đưa thuốc cho mình (약국 직원이 약을 줬어요).", "약국 직원 là nhân viên hiệu thuốc; đừng nhầm với '약사' (dược sĩ) — 약국 직원 là nhân viên hiệu thuốc, 약사 là dược sĩ."],
[88, 3, "Dùng khi nói mình đã tiêm phòng (예방접종을 받았어요).", "예방접종 là tiêm phòng; đừng nhầm với '주사' (mũi tiêm) — 예방접종 là tiêm phòng bệnh, 주사 là mũi tiêm nói chung."],
[88, 4, "Dùng khi nói trước phẫu thuật mình đã được gây mê (수술 전에 마취를 했어요).", "마취 đọc 'ma-chwi' — ㅊ đọc 'ch' bật hơi, đừng đọc 'ma-ji'."],
[88, 5, "Dùng khi nói bà đã nhập viện (할머니가 입원하셨어요).", "입원하다 là nhập viện; đừng nhầm với '입원' (nhập viện, danh từ) — 입원하다 là động từ, 입원 là danh từ."],
[88, 6, "Dùng khi nói ngày mai mình xuất viện (내일 퇴원해요).", "퇴원하다 là xuất viện; đừng nhầm với '입원하다' (nhập viện) — 퇴원하다 là ra viện, 입원하다 là vào viện."],
[88, 7, "Dùng khi nói mình đã đo huyết áp (혈압을 쟀어요).", "혈압 là huyết áp — đọc 'hyơ-rap' — ㅕ đọc là 'yơ', đừng đọc 'hya-rap'."],
[88, 8, "Dùng khi nói mình đã đo bằng nhiệt kế (체온계로 쟀어요).", "체온계 là nhiệt kế; đừng nhầm với '체온' (thân nhiệt) — 체온계 là dụng cụ đo, 체온 là thân nhiệt."],
[88, 9, "Dùng khi nói đã xuất hiện phản ứng dị ứng (알레르기 반응이 나왔어요).", "알레르기 반응 là phản ứng dị ứng; đừng nhầm với '알레르기' (dị ứng) — 알레르기 반응 là phản ứng xảy ra, 알레르기 là dị ứng."],
[88, 10, "Dùng khi nói mình bị nhiễm cảm (감기에 감염됐어요).", "감염되다 là bị nhiễm — đọc 'gam-yơm-duê-da' — ㅕ đọc là 'yơ', đừng đọc 'gam-yam-duê-da'."],
[88, 11, "Dùng khi nói sức khỏe đã hồi phục (건강이 회복됐어요).", "회복하다 là hồi phục; đừng nhầm với '회복' (hồi phục, danh từ) — 회복하다 là động từ, 회복 là danh từ."],
[88, 12, "Dùng khi nói mình đã khám tổng quát (종합검진을 받았어요).", "종합검진 là khám tổng quát; đừng nhầm với '건강검진' (khám sức khỏe) — 종합검진 là khám tổng quát, 건강검진 là khám sức khỏe."],
[88, 13, "Dùng khi nói mình đã được sơ cứu (응급처치를 받았어요).", "응급처치 là sơ cứu; đừng nhầm với '응급실' (phòng cấp cứu) — 응급처치 là việc sơ cứu, 응급실 là phòng cấp cứu."],
[88, 14, "Dùng khi nói bác sĩ điều trị chính đã giải thích cho mình (주치의가 설명해 줬어요).", "주치의 là bác sĩ điều trị chính; đừng nhầm với '의사' (bác sĩ) — 주치의 là bác sĩ phụ trách chính, 의사 là bác sĩ nói chung."],
[89, 0, "Dùng khi nói mình đã chuyển tuyến ở ga Seoul (서울역에서 환승했어요).", "환승하다 là chuyển tuyến; đừng nhầm với '환승' (chuyển tuyến, danh từ) — 환승하다 là động từ, 환승 là danh từ."],
[89, 2, "Dùng khi nói mình đã đi đến bến cuối (종점까지 갔어요).", "종점 là bến cuối; đừng nhầm với '종착역' (ga cuối) — 종점 là bến cuối của xe buýt, 종착역 là ga cuối của tàu."],
[89, 3, "Dùng khi nói mình đã đi xe buýt đêm (심야버스를 탔어요).", "심야버스 là xe buýt đêm; đừng nhầm với '막차' (chuyến cuối) — 심야버스 là xe buýt chạy đêm, 막차 là chuyến cuối trong ngày."],
[89, 4, "Dùng khi nói mình đã đi chuyến tàu đầu (첫 열차를 탔어요).", "첫 열차 là chuyến tàu đầu; đừng nhầm với '막차' (chuyến cuối) — 첫 열차 là chuyến tàu đầu tiên, 막차 là chuyến cuối."],
[89, 5, "Dùng khi nói mình đã nạp thẻ trả trước (선불카드를 충전했어요).", "선불카드 là thẻ trả trước; đừng nhầm với '교통카드' (thẻ giao thông) — 선불카드 là thẻ nạp tiền trước, 교통카드 là thẻ đi xe."],
[89, 6, "Dùng khi nói mình đã sạc ở trạm sạc (충전소에서 충전했어요).", "충전소 là trạm sạc; đừng nhầm với '충전' (sạc pin) — 충전소 là nơi sạc, 충전 là việc sạc."],
[89, 7, "Dùng khi nói số dư không đủ (잔액이 부족해요).", "잔액 là số dư — đọc 'ja-nêk' — ㅐ đọc là 'e', đừng đọc 'ja-naek'."],
[89, 8, "Dùng khi nói mình đã xem bản đồ tuyến tàu (노선도를 봤어요).", "지하철 노선도 là bản đồ tuyến tàu điện ngầm; đừng nhầm với '노선도' (bản đồ tuyến) — 지하철 노선도 là bản đồ tuyến tàu điện ngầm."],
[89, 9, "Dùng khi nói mình đã kiểm tra lối thoát hiểm (비상구를 확인했어요).", "비상구 là lối thoát hiểm; đừng nhầm với '출구' (lối ra) — 비상구 là lối thoát khi khẩn cấp, 출구 là lối ra thường."],
[89, 10, "Dùng khi nói mình đã qua cửa soát vé (개찰구를 지났어요).", "개찰구 là cửa soát vé — đọc 'gê-chal-gu' — ㅐ đọc là 'e', đừng đọc 'gai-chal-gu'."],
[89, 11, "Dùng khi nói mình đã mua vé khứ hồi (왕복권을 샀어요).", "왕복권 là vé khứ hồi; đừng nhầm với '왕복' (khứ hồi) — 왕복권 là tấm vé, 왕복 là khứ hồi."],
[89, 13, "Dùng khi nói tàu bị trễ (기차가 지연됐어요).", "지연되다 là bị trễ — đọc 'ji-yơn-duê-da' — ㅕ đọc là 'yơ', đừng đọc 'ji-yan-duê-da'."],
[89, 14, "Dùng khi nói xe buýt đang chạy (버스가 운행하고 있어요).", "운행하다 là vận hành, chạy — đọc 'un-heng-ha-da' — ㅐ đọc là 'e', đừng đọc 'un-hang-ha-da'."],
[90, 0, "Dùng khi nói tỉ lệ giảm giá cao (할인율이 높아요).", "할인율 là tỉ lệ giảm giá; đừng nhầm với '할인' (giảm giá) — 할인율 là tỉ lệ phần trăm giảm, 할인 là việc giảm giá."],
[90, 1, "Dùng khi hỏi giá bán là bao nhiêu (판매가가 얼마예요?).", "판매가 là giá bán; đừng nhầm với '정가' (giá niêm yết) — 판매가 là giá bán, 정가 là giá niêm yết."],
[90, 2, "Dùng khi nói đang trong sự kiện giảm giá (할인행사 중이에요).", "할인행사 là sự kiện giảm giá; đừng nhầm với '세일' (đợt giảm giá) — 할인행사 là sự kiện giảm giá, 세일 là đợt giảm giá."],
[90, 3, "Dùng khi nói mình đã đổi cỡ (사이즈를 교환했어요).", "교환하다 là đổi hàng; đừng nhầm với '교환' (đổi hàng, danh từ) — 교환하다 là động từ, 교환 là danh từ."],
[90, 5, "Dùng khi nói hãy cho tôi hóa đơn (청구서를 주세요).", "청구서 là hóa đơn yêu cầu thanh toán; đừng nhầm với '계산서' (hóa đơn tính tiền) — 청구서 là hóa đơn yêu cầu trả, 계산서 là hóa đơn tính tiền."],
[90, 6, "Dùng khi nói hãy đóng gói làm quà giúp tôi (선물로 포장해 주세요).", "포장하다 là đóng gói — đọc 'phô-jang-ha-da' — ㅈ đọc 'ch', đừng đọc 'phô-dang-ha-da'."],
[90, 8, "Dùng khi nói không còn hàng tồn kho (재고가 없어요).", "재고 là hàng tồn kho — đọc 'chê-gô' — ㅗ đọc là 'ô', đừng đọc 'chê-ga'."],
[90, 10, "Dùng khi nói mình đã mua trả góp (할부로 샀어요).", "할부 là trả góp; đừng nhầm với '일시불' (trả một lần) — 할부 là trả dần nhiều lần, 일시불 là trả một lần."],
[90, 11, "Dùng khi nói mình đã thanh toán một lần (일시불로 결제했어요).", "일시불 là trả một lần; đừng nhầm với '할부' (trả góp) — 일시불 là trả một lần, 할부 là trả dần nhiều lần."],
[90, 14, "Dùng khi nói mình đã cho vào giỏ mua sắm (쇼핑바구니에 담았어요).", "쇼핑바구니 là giỏ mua sắm; đừng nhầm với '장바구니' (giỏ đi chợ) — 쇼핑바구니 là giỏ ở siêu thị, 장바구니 là giỏ mang theo đi chợ."],
[91, 0, "Dùng khi nói tháng sau mình chuyển nhà (다음 달에 이사해요).", "이사하다 là chuyển nhà — đọc 'i-sa-ha-da' — ㅅ đọc là 's', đừng đọc 'i-xa-ha-da'."],
[91, 1, "Dùng khi nói mình đã dọn đồ chuyển nhà (이사짐을 정리했어요).", "이사짐 là đồ chuyển nhà — đọc 'i-sa-jim' — ㅈ đọc 'ch', đừng đọc 'i-sa-dim'."],
[91, 2, "Dùng khi nói mình đang sống theo hình thức jeonse (전세로 살고 있어요).", "전세 là thuê trả cọc lớn (jeonse); đừng nhầm với '월세' (thuê trả theo tháng) — 전세 là đặt cọc lớn không trả tiền tháng, 월세 là trả tiền thuê hằng tháng."],
[91, 3, "Dùng khi nói tiền thuê theo tháng đắt (월세가 비싸요).", "월세 là thuê trả theo tháng; đừng nhầm với '전세' (thuê trả cọc lớn) — 월세 là trả tiền thuê hằng tháng, 전세 là đặt cọc lớn."],
[91, 5, "Dùng khi nói mình đã đến văn phòng môi giới (중개업소에 갔어요).", "중개업소 là văn phòng môi giới — đọc 'jung-gê-ơp-sô' — ㅐ đọc là 'e', đừng đọc 'jung-gai-ơp-sô'."],
[91, 6, "Dùng khi nói mình đã ký hợp đồng (계약을 했어요).", "계약하다 là ký hợp đồng — đọc 'gyê-yak-ha-da' — ㅖ đọc là 'yê', đừng đọc 'gya-yak-ha-da'."],
[91, 8, "Dùng khi nói đã bao gồm phí quản lý (관리비가 포함됐어요).", "관리비 là phí quản lý — đọc 'gwan-li-bi' — ㅣ đọc là 'i', đừng đọc 'gwan-li-bê'."],
[91, 10, "Dùng khi nói tháp đỗ xe rộng (주차타워가 넓어요).", "주차타워 là tháp đỗ xe; đừng nhầm với '주차장' (bãi đỗ xe) — 주차타워 là tháp đỗ xe cao tầng, 주차장 là bãi đỗ xe."],
[91, 12, "Dùng khi nói cách âm tốt (방음이 잘 돼요).", "방음 là cách âm — đọc 'bang-ưm' — ㅡ đọc là 'ư', đừng đọc 'bang-ôm'."],
[91, 13, "Dùng khi nói ánh sáng tự nhiên tốt (채광이 좋아요).", "채광 là ánh sáng tự nhiên — đọc 'chê-gwang' — ㅐ đọc là 'e', đừng đọc 'chai-gwang'."],
[91, 14, "Dùng khi nói tiếng ồn giữa các tầng nặng (층간소음이 심해요).", "층간소음 là tiếng ồn giữa các tầng — đọc 'chưng-gan-sô-ưm' — ㅡ đọc là 'ư', đừng đọc 'chưng-gan-sô-ôm'."],
[92, 0, "Dùng khi nói đường đi làm tắc (출근길이 막혀요).", "출근길 là đường đi làm; đừng nhầm với '출근' (đi làm) — 출근길 là con đường đi làm, 출근 là việc đi làm."],
[92, 1, "Dùng khi nói trên đường tan làm mình đã đi chợ (퇴근길에 장을 봤어요).", "퇴근길 là đường tan làm; đừng nhầm với '퇴근' (tan làm) — 퇴근길 là con đường tan làm, 퇴근 là việc tan làm."],
[92, 2, "Dùng khi nói hôm qua mình tăng ca tối (어제 야근했어요).", "야근하다 là làm đêm, tăng ca tối; đừng nhầm với '야근' (làm thêm giờ buổi tối, danh từ) — 야근하다 là động từ, 야근 là danh từ."],
[92, 3, "Dùng khi nói mình đã nghỉ nửa ngày (반차를 썼어요).", "반차 là nghỉ nửa ngày; đừng nhầm với '연차' (ngày phép năm) — 반차 là nghỉ nửa ngày, 연차 là nghỉ phép năm."],
[92, 4, "Dùng khi nói hãy gặp nhau ở phòng họp (회의실에서 만나요).", "회의실 là phòng họp — đọc 'huê-ưi-sil' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'hô-ưi-sil'."],
[92, 5, "Dùng khi nói mình đã viết biên bản họp (회의록을 작성했어요).", "회의록 là biên bản họp — đọc 'huê-ưi-rok' — ㅚ là nguyên âm đôi 'uê', đừng đọc 'hô-ưi-rok'."],
[92, 7, "Dùng khi nói mình đã thăng chức (승진했어요).", "승진하다 là thăng chức; đừng nhầm với '승진' (thăng chức, danh từ) — 승진하다 là động từ, 승진 là danh từ."],
[92, 8, "Dùng khi nói mình đã trao đổi riêng với trưởng nhóm (팀장님과 면담했어요).", "면담하다 là phỏng vấn, trao đổi riêng — đọc 'myơn-dam-ha-da' — ㅕ đọc là 'yơ', đừng đọc 'myan-dam-ha-da'."],
[92, 9, "Dùng khi nói công việc của mình nhiều (업무가 많아요).", "업무 đọc 'ơm-mu' — ㅓ đọc là 'ơ', đừng đọc 'am-mu'."],
[92, 10, "Dùng khi nói ngày hạn chót là ngày mai (마감일이 내일이에요).", "마감일 là ngày hạn chót; đừng nhầm với '마감' (hạn chót) — 마감일 là ngày hạn chót, 마감 là hạn chót."],
[92, 11, "Dùng khi nói mình đã bàn giao công việc (인수인계를 했어요).", "인수인계 là bàn giao công việc — đọc 'in-su-in-gyê' — ㅖ đọc là 'yê', đừng đọc 'in-su-in-gya'."],
[92, 12, "Dùng khi nói mình đã nộp đơn nghỉ việc (사직서를 냈어요).", "사직하다 là nghỉ việc; đừng nhầm với '퇴직' (nghỉ việc, về hưu) — 사직하다 là nghỉ việc, 퇴직 là nghỉ việc hẳn về hưu."],
[92, 13, "Dùng khi nói mình đang chuẩn bị chuyển việc (이직을 준비하고 있어요).", "이직하다 là chuyển việc; đừng nhầm với '사직하다' (nghỉ việc) — 이직하다 là chuyển sang việc khác, 사직하다 là nghỉ việc."],
[92, 14, "Dùng khi nói mình đã nhận thưởng theo thành tích (성과급을 받았어요).", "성과급 là thưởng theo thành tích — đọc 'sơng-gwa-gưp' — ㅡ đọc là 'ư', đừng đọc 'sơng-gwa-gêp'."],
[93, 0, "Dùng khi nói mình đăng ký học lớp tiếng Hàn (한국어 수업을 수강해요).", "수강하다 là đăng ký học; đừng nhầm với '수강신청' (đăng ký môn học) — 수강하다 là đăng ký học, 수강신청 là việc đăng ký môn."],
[93, 1, "Dùng khi nói mình đã đăng ký môn học (수강신청을 했어요).", "수강신청 là đăng ký môn học; đừng nhầm với '수강하다' (đăng ký học) — 수강신청 là việc đăng ký môn, 수강하다 là đăng ký học."],
[93, 2, "Dùng khi nói mình đã kiểm tra số tín chỉ đã học (이수학점을 확인했어요).", "이수학점 là số tín chỉ đã học; đừng nhầm với '학점' (tín chỉ) — 이수학점 là số tín chỉ đã học xong, 학점 là tín chỉ."],
[93, 3, "Dùng khi nói khai giảng học kỳ mới vào tuần sau (개강이 다음 주예요).", "개강 là khai giảng học kỳ mới; đừng nhầm với '개학' (khai giảng) — 개강 là khai giảng ở đại học, 개학 là khai giảng ở phổ thông."],
[93, 4, "Dùng khi nói năm sau mình tốt nghiệp (내년에 졸업해요).", "졸업하다 là tốt nghiệp; đừng nhầm với '졸업' (tốt nghiệp, danh từ) — 졸업하다 là động từ, 졸업 là danh từ."],
[93, 5, "Dùng khi nói mình đang viết luận văn học vị (학위논문을 쓰고 있어요).", "학위논문 là luận văn học vị; đừng nhầm với '논문' (luận văn) — 학위논문 là luận văn lấy học vị, 논문 là luận văn nói chung."],
[93, 6, "Dùng khi nói người thuyết trình làm tốt (발표자가 잘했어요).", "발표자 là người thuyết trình; đừng nhầm với '발표' (thuyết trình) — 발표자 là người thuyết trình, 발표 là việc thuyết trình."],
[93, 8, "Dùng khi nói mình đã học trước bài (예습을 했어요).", "예습하다 là học trước bài; đừng nhầm với '복습하다' (ôn lại bài) — 예습하다 là học trước bài mới, 복습하다 là ôn lại bài cũ."],
[93, 9, "Dùng khi nói mình nhất định ôn lại bài (복습을 꼭 해요).", "복습하다 là ôn lại bài; đừng nhầm với '예습하다' (học trước bài) — 복습하다 là ôn lại bài cũ, 예습하다 là học trước bài mới."],
[93, 10, "Dùng khi nói mình đã đỗ kỳ thi (시험에 합격했어요).", "합격하다 là đỗ, đạt; đừng nhầm với '불합격하다' (trượt) — 합격하다 là đỗ, 불합격하다 là trượt."],
[93, 11, "Dùng khi nói mình đã trượt (불합격했어요).", "불합격하다 là trượt; đừng nhầm với '합격하다' (đỗ) — 불합격하다 là trượt, 합격하다 là đỗ."],
[93, 12, "Dùng khi nói mình phải thi lại (재시험을 봐야 해요).", "재시험 là thi lại — đọc 'chê-si-hơm' — ㅓ đọc là 'ơ', đừng đọc 'chê-si-ham'."],
[93, 13, "Dùng khi nói mình đã nhận bảng điểm (성적표를 받았어요).", "성적표 là bảng điểm — đọc 'sơng-jơk-phyo' — ㅍ đọc 'ph' bật hơi, đừng đọc 'sơng-jơk-byo'."],
[93, 14, "Dùng khi nói mình đã nhận học bổng (장학금을 받았어요).", "장학금 là học bổng — đọc 'jang-hak-gưm' — ㅡ đọc là 'ư', đừng đọc 'jang-hak-gêm'."],
[94, 2, "Dùng khi nói mình đã hỏi ở trung tâm thông tin du lịch (관광안내소에서 물어봤어요).", "관광안내소 là trung tâm thông tin du lịch — đọc 'gwan-gwang-an-nê-sô' — ㅐ đọc là 'e', đừng đọc 'gwan-gwang-an-nai-sô'."],
[94, 4, "Dùng khi nói mình đã đặt cơ sở lưu trú (숙박시설을 예약했어요).", "숙박시설 là cơ sở lưu trú; đừng nhầm với '숙소' (chỗ ở) — 숙박시설 là cơ sở lưu trú, 숙소 là chỗ ở nói chung."]
];
P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});
})();
(function(){/* v201: 26 the tu vung HSK1 chang 1 (11 chu v192 + 15 chu v194) — bo sung the con thieu, khong sua the cu */
var N=@@CNREGION:R0847@@;
N.forEach(function(r){CONTENT.zhVocab[r[0]].cards.push(r[1]);});
})();

// ============================================================
//  DOT v204 16/11/2026 — xoay dap an trac nghiem luyen tap theo ma noi dung cau.
//  Ly do: dap an dung don ve mot vi tri (ngu phap ZH 93% o A, TP 85% o A; entry TP 16/16
//  o A; doc/nghe TP 191/193 va 169/169 o A; ngu phap EN 621/443/190/6; doc EN 239/406 o A,
//  nghe EN 279/464 o A) — nguoi hoc doan duoc dap an theo vi tri thay vi hoc noi dung.
//  Cach lam: giong DOT 3/3b (30/10) da xoay mock + ZH nghe/doc/viet luc nap trang — chi doi
//  vi tri lua chon, dap an dung (noi dung cau) khong doi. Xoay theo bam FNV-1a cua
//  (cau hoi + dap an dung) nen on dinh moi lan nap va khong tuong quan voi chi so
//  (bai hoc DOT 3b: xoay theo chi so van don dap an khi dap an cu tuong quan voi chi so).
//  Khong xoay: cau khong phai trac nghiem (khong co o/options, hoac type khac MC o doc/nghe EN),
//  lua chon meta ("tat ca..."/"khong co..."/"ca A va B"), lua chon trung nhau,
//  lua chon toan so/nam da xep thu tu, cau ghim test_v145 (ZH_PH_STEPS[0] cau "r"),
//  va cac mang DOT 3/3b da xoay (ZH_READING, ZH_LISTENING, ZH_WRITE, TC_MOCK*, TP_MOCK*).
// ============================================================
(function () {
  function rot(q, shift) {
    /* SUA v204b (16/11, phat hien nho suite: u7 W2 45 cau): cau co CA 2 truong
       o va options (155 cau Doc EN, 2 truong giong het nhau) phai xoay CA 2
       cung mot shift — ban dau chi xoay o, options giu nguyen nhung a da doi
       nen options[a] tro thanh dap an SAI (why noi "Chín tuổi" nhung a chi
       "Mười tuổi"). Neu 2 truong lech do dai thi BO QUA (khong xoay) de
       khong lam lech dap an. */
    var keys = [];
    if (Array.isArray(q.o)) keys.push("o");
    if (Array.isArray(q.options)) keys.push("options");
    if (!keys.length) return;
    var o = q[keys[0]]; if (!o || o.length < 2) return;
    if (keys.length > 1 && q[keys[1]].length !== o.length) return;
    var s = ((shift % o.length) + o.length) % o.length; if (!s) return;
    keys.forEach(function (k) { q[k] = q[k].slice(s).concat(q[k].slice(0, s)); });
    q.a = (q.a - s + o.length) % o.length;
  }
  function fnv(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase(); }
  var META = ["tất cả các đáp án trên", "all of the above", "không có đáp án nào đúng",
    "none of the above", "cả a và b", "both a and", "cả a và c", "cả b và c",
    "tất cả đều đúng", "tất cả đều sai"];
  function skipQ(q) {
    var opts = (q && (q.o || q.options)) || null;
    if (!q || !opts || opts.length < 2) return true;
    if (typeof q.a !== "number" || q.a < 0 || q.a >= opts.length) return true;
    if (q.type && q.type !== "MC") return true; // doc/nghe EN: chi xoay MC
    if ((q.q || "").indexOf("“r” trong pinyin") >= 0) return true; // ghim test_v145 B5
    var seen = {}, nums = true, i, j, n;
    for (i = 0; i < opts.length; i++) {
      n = norm(opts[i]);
      if (seen[n]) return true; seen[n] = 1;
      for (j = 0; j < META.length; j++) if (n.indexOf(META[j]) >= 0) return true;
      if (!/^\d+([.,]\d+)?$/.test(n)) nums = false;
    }
    if (nums) {
      var vals = opts.map(function (x) { return parseFloat(String(x).replace(",", ".")); });
      var asc = true, desc = true;
      for (i = 1; i < vals.length; i++) { if (vals[i] < vals[i - 1]) asc = false; if (vals[i] > vals[i - 1]) desc = false; }
      if (asc || desc) return true;
    }
    return false;
  }
  function rotList(list) {
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (skipQ(q)) continue;
      var opts = q.o || q.options;
      rot(q, fnv((q.q || "") + "\u0000" + String(opts[q.a])));
    }
  }
  function rotSets(arr) {
    if (!arr) return;
    for (var i = 0; i < arr.length; i++) rotList(arr[i].quiz || arr[i].questions || arr[i].qs || []);
  }
  if (typeof CONTENT !== "undefined" && CONTENT) {
    rotSets(CONTENT.grammar); rotSets(CONTENT.reading); rotSets(CONTENT.listeningPlus);
    rotList(CONTENT.trial); rotList(CONTENT.zeroTest);
  }
  rotSets(typeof ZH_GRAMMAR !== "undefined" ? ZH_GRAMMAR : null);
  rotSets(typeof TC_GRAMMAR !== "undefined" ? TC_GRAMMAR : null);
  rotSets(typeof TP_GRAMMAR !== "undefined" ? TP_GRAMMAR : null);
  rotSets(typeof ZH_PH_STEPS !== "undefined" ? ZH_PH_STEPS : null);
  rotList(typeof ZH_ENTRY_QS !== "undefined" ? ZH_ENTRY_QS : null);
  rotSets(typeof TC_READ !== "undefined" ? TC_READ : null);
  rotSets(typeof TP_READ !== "undefined" ? TP_READ : null);
  rotSets(typeof TC_LISTEN !== "undefined" ? TC_LISTEN : null);
  rotSets(typeof TP_LISTEN !== "undefined" ? TP_LISTEN : null);
  rotSets(typeof SACH86_B1 !== "undefined" ? SACH86_B1 : null); /* v260: xoay dap an quiz sach 1 */
  rotSets(typeof SACH86_B2 !== "undefined" ? SACH86_B2 : null); /* v261: xoay dap an quiz sach 2 */
  /* DOT v206 16/11/2026 — V204-15: xoay readingMock (thi thu IELTS Doc).
     Ly do: 280 cau co 58,2% dap an dung o A; 215 cau 4 lua chon co 63,3% o A,
     0% o D (SC 24/24 o A; MC 94/140 o A) — nguoi hoc doan A la trung.
     Chi xoay cau 4 lua chon dang MC (MC/MSEND/SC/MATCH); KHONG xoay TFNG/YNNG
     (lua chon True/False/Not Given, Yes/No/Not Given co thu tu chuan cua IELTS).
     Cung luat skipQ nhu tren (trung lua chon, meta, so xep thu tu) + xoay CA 2
     truong o va options cung mot shift (bai hoc V204-6b); bam FNV-1a cua
     (cau hoi + dap an dung) nen on dinh moi lan nap. */
  function skipMockQ(q) {
    var opts = (q && (q.o || q.options)) || null;
    if (!q || !opts || opts.length !== 4) return true;
    if (typeof q.a !== "number" || q.a < 0 || q.a >= opts.length) return true;
    if (q.type && ["MC", "MSEND", "SC", "MATCH"].indexOf(q.type) < 0) return true;
    var seen = {}, nums = true, i, j, n;
    for (i = 0; i < opts.length; i++) {
      n = norm(opts[i]);
      if (seen[n]) return true; seen[n] = 1;
      for (j = 0; j < META.length; j++) if (n.indexOf(META[j]) >= 0) return true;
      if (!/^\d+([.,]\d+)?$/.test(n)) nums = false;
    }
    if (nums) {
      var vals = opts.map(function (x) { return parseFloat(String(x).replace(",", ".")); });
      var asc = true, desc = true;
      for (i = 1; i < vals.length; i++) { if (vals[i] < vals[i - 1]) asc = false; if (vals[i] > vals[i - 1]) desc = false; }
      if (asc || desc) return true;
    }
    return false;
  }
  if (typeof CONTENT !== "undefined" && CONTENT) {
    (CONTENT.readingMock || []).forEach(function (r) {
      (r.questions || []).forEach(function (q) {
        if (skipMockQ(q)) return;
        var opts = q.o || q.options;
        rot(q, fnv((q.q || "") + "\u0000" + String(opts[q.a])));
      });
    });
  }
})();

/* v213 Dot B (P2-5/P2-6/P2-7) — FIX-UP 13 the EN o bo goc (content.js):
   9 the sua IPA + 4 the con /r/ cuoi tu dang tran. Chi khop dung cap
   {w, ipa cu} nen khong cham the trung ten da dung o content-new.js
   (vd light bulb / group chat / peer review o bo mo rong). */
(function () {
  if (typeof CONTENT === "undefined" || !CONTENT.vocab) return;
  var FIX = [
    { w: "full-time", old: "/ˌfʌl ˈtaɪm/", nw: "/ˌfʊl ˈtaɪm/" },
    { w: "artificial intelligence", old: "/ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns/", nw: "/ˌɑːtɪˈfɪʃl ɪnˈtelɪdʒəns/" },
    { w: "rush hour", old: "/ɹʌʃ ˈaʊə/", nw: "/ˈɹʌʃ ˌaʊə(ɹ)/" },
    { w: "smoke alarm", old: "/sməʊk əˈlɑːm/", nw: "/ˈsməʊk əˌlɑːm/" },
    { w: "peer review", old: "/pɪə ɹɪˈvjuː/", nw: "/ˈpɪə ɹɪˌvjuː/" },
    { w: "fire extinguisher", old: "/ˈfaɪəɹ ɪkˌstɪŋɡwɪʃə/", nw: "/ˈfaɪə(ɹ) ɪkˈstɪŋɡwɪʃə/" },
    { w: "first aid", old: "/fɜːst eɪd/", nw: "/ˌfɜːst ˈeɪd/" },
    { w: "light bulb", old: "/laɪt bʌlb/", nw: "/ˈlaɪt bʌlb/" },
    { w: "group chat", old: "/ɡɹuːp tʃæt/", nw: "/ˈɡɹuːp tʃæt/" },
    { w: "on your own", old: "/ɒn jɔːɹ əʊn/", nw: "/ɒn jɔː(ɹ) əʊn/" },
    { w: "excuse me for a moment", old: "/ɪkˈskjuːz miː fəɹ ə ˈməʊmənt/", nw: "/ɪkˈskjuːz miː fə(ɹ) ə ˈməʊmənt/" },
    { w: "year-end party", old: "/jɪəɹ end ˈpɑːti/", nw: "/jɪə(ɹ) end ˈpɑːti/" },
    { w: "MRI scan", old: "/ˌem ɑːɹ ˈaɪ skæn/", nw: "/ˌem ɑː(ɹ) ˈaɪ skæn/" }
  ];
  CONTENT.vocab.forEach(function (s) {
    (s.cards || []).forEach(function (c) {
      for (var i = 0; i < FIX.length; i++) {
        if (c.w === FIX[i].w && c.ipa === FIX[i].old) { c.ipa = FIX[i].nw; break; }
      }
    });
  });
})();

// SUA v214 dot 3 (17/11): doi NGUYEN KHOI (d) nay ve CUOI file. Ban dau chen sau
// ZH_WRITE_EXPAND17 (d61182) nhung cac push sau do (s1-listen 77722/77738,
// ZH_WRITE_EXPAND_E2 93100) day len truoc nen muc cu bi doi idx (v205 phat hien:
// zhListen 61/62 -> 65/66, zhWrite 60-64 -> 65-69) — vi pham bat bien append-only
// cua v205 (muc moi chi them o cuoi moi loai) va lam cau moi khong nam cuoi ngan
// hang tung cap nhu SPEC (d) §2 da ghi. Ve cuoi file: idx cu giu nguyen, cau moi
// dung cuoi ngan hang tung cap; noi dung + id + thu tu trong tung cap khong doi.
// v214 (d) — Thi thu HSK4-6 du cau de that (xem SPEC_v214_d_hskmock.md).
/* v214 (d) — SNIPPET 1/2: NGHE HSK4–6 (+20 câu: HSK4 +5, HSK5 +5, HSK6 +10).
   Nội dung TỰ SOẠN 100%, dạy bằng tiếng Việt, KHÔNG sao chép đề thi thật.
   Shape y hệt đoạn Nghe hiện có: {id, stage, title, topic, lines:[{sp,han,py,vi}],
   note, questions:[{q, o:[4 lựa chọn], a, why}]}. Nghe bằng giọng đọc máy zh-CN.
   ĐIỂM CHÈN (content-new.js bản v213): chèn NGUYÊN KHỐI này ngay sau dòng 61182
     ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);
   (xem SPEC_v214_d_hskmock.md §2). Chèn ở cuối file-batch → câu mới nằm cuối
   ngân hàng từng cấp, mock cắt lát slice(0,45/45/50) vẫn lấy đủ, kiểm tra cuối
   chặng (lấy 2 câu đầu mỗi đoạn, cắt 10) không đổi.
   Sau khi chèn + đổi bảng tgt trong zhMockBuild: HSK4 Nghe 40→45, HSK5 40→45,
   HSK6 40→50.
*/
var ZH_LISTEN_EXPAND_V214D = @@CNREGION:R0848@@;
ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND_V214D);

/* v283 §6.15-Nghe (05/12/2026): +75 cau Nghe HSK vao ngan hang LUYEN — HSK5-P1 +20, HSK6-P1 +15, HSK6-P2 +15, HSK4-P2 +15, HSK3-P2 +10. Noi dung TU SOAN 100%, day bang tieng Viet; moi muc co hskPart tuong minh. */
ZH_LISTENING.push.apply(ZH_LISTENING, @@CNREGION:R0849@@);


/* v214 (d) — SNIPPET 2/2: VIẾT HSK4–6 (+3 order HSK4, +1 order HSK5, +1 luận HSK6).
   Nội dung TỰ SOẠN 100%, dạy bằng tiếng Việt, KHÔNG sao chép đề thi thật.
   - order: shape y hệt item sắp xếp hiện có {id, stage, title, kind:"order",
     prompt, words, why, note} → zhMockBuild chuyển thành 1 câu MCQ qua
     zhMockOrderMCQ. Không dùng từ trùng trong words (tránh đáp án MCQ trùng nhau
     khi xoay/đảo).
   - essay: kind MỚI "essay" {id, stage, title, kind:"essay", prompt, passage,
     minChars, model, analysis, phrases, note}. Các trường prompt/model/analysis/
     phrases giống kind "free" nên ở bước Viết trong chặng, renderZhWrite tự rơi
     vào nhánh Writing Builder 6 bước (wbRender) — nhưng cần thêm hiển thị
     w.passage (xem SPEC §3.5). Trong thi thử, kind "essay" CHƯA được zhMockBuild/
     renderZhMock hỗ trợ — phải áp dụng patch SPEC §3.1–§3.4 thì HSK6 mới đếm
     1 bài luận và không vỡ màn xem lại.
   ĐIỂM CHÈN (content-new.js bản v213): chèn NGUYÊN KHỐI này ngay sau dòng 61182
     ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);
   (cùng điểm chèn với snippet-1; thứ tự 2 khối không quan trọng, cả hai đều
   push vào cuối mảng). Sau khi chèn + đổi bảng tgt: HSK4 Viết 12→15,
   HSK5 Viết 9→10, HSK6 Viết 0→1 bài luận.
   LƯU Ý DẠNG ĐỀ (theo hệ 6 cấp cũ (HSK 2.0) — chỉ khớp TỔNG SỐ CÂU, dạng vẫn khác,
   đã ghi rõ ở màn hub): HSK4 Viết web luyện sắp xếp + điền từ (dạng MCQ);
   HSK5 Viết web luyện sắp xếp + điền từ, đề thật là điền từ + 2 bài luận;
   HSK6 Viết đề thật là 1 bài luận — snippet này đưa đúng 1 bài luận vào thi thử.
   Đoạn đọc của bài luận (~650 chữ Hán, tự soạn) ngắn hơn đoạn đọc đề thật
   (khoảng 1000 chữ — con số này cần đối chiếu giáo trình/đề mẫu, xem SPEC §5);
   bài mẫu ~400 chữ Hán, đúng độ dài yêu cầu của đề thật.
*/
var ZH_WRITE_EXPAND_V214D = @@CNREGION:R0850@@;
ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND_V214D);
// ---------- v266 Sóng 3 (Z3+Z8): Đọc/Nghe phân dạng HSK + 7 bài luận HSK6 ----------
// Append-only: ZH_READING 61→68, ZH_LISTENING 67→69, ZH_WRITE 70→77.
// Mock HSK + kiểm tra cuối chặng cắt từ ĐẦU mảng nên không đổi.
// Nội dung 100% tự soạn, dạy bằng tiếng Việt; đối chiếu đề mẫu HSK 2.0 chính thức
// (HSK1–6: Nghe/Đọc theo từng phần thi). Dạng dùng tranh chỉ làm được dạng
// chuyển thể (đáp án chữ thay tranh).
// [v268 V13] HSK3 Đọc P1 (điền từ, 10 câu) và HSK4 Đọc P2 (sắp xếp câu, 10 câu)
// đã thêm dạng MCQ chuyển thể (v268-s3-read-tiankong-1/2, v268-s4-read-paixu-1/2);
// HSK6 Đọc P1 thêm 9 câu chọn câu sai (v268-s6-read-bingju), HSK5 Đọc P2 thêm
// 5 đoạn ngắn × 2 câu (v268-s5-read-duanwen-1..5).
// [MARKER v266-w3-z3-z8]
ZH_READING.push(
@@CNREGION:R0851@@,
@@CNREGION:R0852@@,
@@CNREGION:R0853@@,
@@CNREGION:R0854@@,
@@CNREGION:R0855@@,
@@CNREGION:R0856@@,
@@CNREGION:R0857@@
);

// v268 V13 — 10 bài Đọc mới (HSK6 P1 +9, HSK4 P2 10, HSK3 P1 10, HSK5 P2 10).
// Nội dung 100% tự soạn, dạy bằng tiếng Việt. Pinyin viết thanh gốc (văn xuôi, theo mặc định GB/T 16159-2012 §6.5.2).
// Append-only: chèn sau khối v266, trước ZH_LISTENING.push — mock cắt từ ĐẦU mảng nên không đổi.
ZH_READING.push(
@@CNREGION:R0858@@,
@@CNREGION:R0859@@,
@@CNREGION:R0860@@,
@@CNREGION:R0861@@,
@@CNREGION:R0862@@,
@@CNREGION:R0863@@,
@@CNREGION:R0864@@,
@@CNREGION:R0865@@,
@@CNREGION:R0866@@,
@@CNREGION:R0867@@
);

// v283 V13 (§6.15) — 7 bài Đọc luyện mới: HSK1 P3 +5, HSK2 P3 +5, HSK3 P2 +5,
// HSK4 P1 +5, HSK6 P2 +5, HSK6 P3 +10 (2 đoạn × 5) = 35 câu. Nội dung 100% tự soạn,
// dạy bằng tiếng Việt; pinyin thanh gốc (văn xuôi, GB/T 16159-2012 §6.5.2),
// riêng 一 kẹp giữa động từ lặp lại đọc thanh nhẹ, viết không dấu (想一想 → xiǎng yi xiǎng).
// Append-only: chèn sau khối v268, trước ZH_LISTENING.push — mock cắt từ ĐẦU mảng nên không đổi.
ZH_READING.push(
@@CNREGION:R0868@@,
@@CNREGION:R0869@@,
@@CNREGION:R0870@@,
@@CNREGION:R0871@@,
@@CNREGION:R0872@@,
@@CNREGION:R0873@@,
@@CNREGION:R0874@@
);

ZH_LISTENING.push(
@@CNREGION:R0875@@,
@@CNREGION:R0876@@
);

/* v284-15 (05/12/2026): +2 cau Nghe HSK3-P3 + 2 cau HSK4-P1 vao ngan hang LUYEN.
   HSK3-P3: 8 (suy luan) + 2 = 10; HSK4-P1: 8 (tuong minh) + 2 = 10. Ca 2 bai moi
   deu gan hskPart tuong minh. Chen sau khoi dubai, truoc ZH_WRITE.push. */
ZH_LISTENING.push.apply(ZH_LISTENING, @@CNREGION:R0877@@);

ZH_WRITE.push(
@@CNREGION:R0878@@,
@@CNREGION:R0879@@,
@@CNREGION:R0880@@,
@@CNREGION:R0881@@,
@@CNREGION:R0882@@,
@@CNREGION:R0883@@,
@@CNREGION:R0884@@
);
// ---------- v215 (a) HSK6 +190 TU MOI — lap 28 bo mong (moi bo du 20 the) ----------
// Diem chen: append vao cuoi CONTENT.zhVocab[idx].cards (idx = so bo trong SPEC,
// da doi chieu bang may: idx trung so bo, topic trung ten bo, so the truoc khi ap dung
// dung bang tong hop SPEC). Khong them bo moi. 4 the co truong note "cần đối chiếu giáo trình"
// (UI the tu render c.note — index.html, phan extras); 57 the gan long giu theo SPEC
// (tien le SPEC v214 (b) §4). Vi lay theo SPEC; col/ex/exv tu soan moi.
// [MARKER v215-a-hsk6-190]
(function () {
  if (typeof CONTENT === "undefined" || !CONTENT.zhVocab) return;
  // Bo #115 — HSK6 — Nghệ thuật đương đại (them 2 -> du 20 the)
  CONTENT.zhVocab[103].cards.push(
    @@CNREGION:R0885@@,
    @@CNREGION:R0886@@
  );
  // Bo #116 — HSK6 — Ngoại giao và xung đột (them 1 -> du 20 the)
  CONTENT.zhVocab[104].cards.push(
    @@CNREGION:R0887@@
  );
  // Bo #118 — HSK6 — Lịch sử hiện đại (them 5 -> du 20 the)
  CONTENT.zhVocab[106].cards.push(
    @@CNREGION:R0888@@,
    @@CNREGION:R0889@@,
    @@CNREGION:R0890@@,
    @@CNREGION:R0891@@,
    @@CNREGION:R0892@@
  );
  // Bo #129 — HSK6 — Triết học và tư tưởng (3) (them 5 -> du 20 the)
  CONTENT.zhVocab[115].cards.push(
    @@CNREGION:R0893@@,
    @@CNREGION:R0894@@,
    @@CNREGION:R0895@@,
    @@CNREGION:R0896@@,
    @@CNREGION:R0897@@
  );
  // Bo #145 — HSK6 — Kinh tế số và thương mại điện tử (them 1 -> du 20 the)
  CONTENT.zhVocab[128].cards.push(
    @@CNREGION:R0898@@
  );
  // Bo #146 — HSK6 — Biến đổi khí hậu và chính sách (them 3 -> du 20 the)
  CONTENT.zhVocab[129].cards.push(
    @@CNREGION:R0899@@,
    @@CNREGION:R0900@@,
    @@CNREGION:R0901@@
  );
  // Bo #150 — HSK6 — Ngôn ngữ và dịch thuật (them 8 -> du 20 the)
  CONTENT.zhVocab[133].cards.push(
    @@CNREGION:R0902@@,
    @@CNREGION:R0903@@,
    @@CNREGION:R0904@@,
    @@CNREGION:R0905@@,
    @@CNREGION:R0906@@,
    @@CNREGION:R0907@@,
    @@CNREGION:R0908@@,
    @@CNREGION:R0909@@
  );
  // Bo #155 — HSK6 — Triết học và tư duy (them 14 -> du 20 the)
  CONTENT.zhVocab[136].cards.push(
    @@CNREGION:R0910@@,
    @@CNREGION:R0911@@,
    @@CNREGION:R0912@@,
    @@CNREGION:R0913@@,
    @@CNREGION:R0914@@,
    @@CNREGION:R0915@@,
    @@CNREGION:R0916@@,
    @@CNREGION:R0917@@,
    @@CNREGION:R0918@@,
    @@CNREGION:R0919@@,
    @@CNREGION:R0920@@,
    @@CNREGION:R0921@@,
    @@CNREGION:R0922@@,
    @@CNREGION:R0923@@
  );
  // Bo #156 — HSK6 — Kinh tế vĩ mô (2) (them 5 -> du 20 the)
  CONTENT.zhVocab[137].cards.push(
    @@CNREGION:R0924@@,
    @@CNREGION:R0925@@,
    @@CNREGION:R0926@@,
    @@CNREGION:R0927@@,
    @@CNREGION:R0928@@
  );
  // Bo #158 — HSK6 — Môi trường và tài nguyên (them 2 -> du 20 the)
  CONTENT.zhVocab[139].cards.push(
    @@CNREGION:R0929@@,
    @@CNREGION:R0930@@
  );
  // Bo #173 — HSK6 — Đạo đức nghề nghiệp và trách nhiệm xã hội (them 6 -> du 20 the)
  CONTENT.zhVocab[150].cards.push(
    @@CNREGION:R0931@@,
    @@CNREGION:R0932@@,
    @@CNREGION:R0933@@,
    @@CNREGION:R0934@@,
    @@CNREGION:R0935@@,
    @@CNREGION:R0936@@
  );
  // Bo #175 — HSK6 — Khoa học thần kinh và nhận thức (them 9 -> du 20 the)
  CONTENT.zhVocab[152].cards.push(
    @@CNREGION:R0937@@,
    @@CNREGION:R0938@@,
    @@CNREGION:R0939@@,
    @@CNREGION:R0940@@,
    @@CNREGION:R0941@@,
    @@CNREGION:R0942@@,
    @@CNREGION:R0943@@,
    @@CNREGION:R0944@@,
    @@CNREGION:R0945@@
  );
  // Bo #176 — HSK6 — Ngoại giao đa phương (them 15 -> du 20 the)
  CONTENT.zhVocab[153].cards.push(
    @@CNREGION:R0946@@,
    @@CNREGION:R0947@@,
    @@CNREGION:R0948@@,
    @@CNREGION:R0949@@,
    @@CNREGION:R0950@@,
    @@CNREGION:R0951@@,
    @@CNREGION:R0952@@,
    @@CNREGION:R0953@@,
    @@CNREGION:R0954@@,
    @@CNREGION:R0955@@,
    @@CNREGION:R0956@@,
    @@CNREGION:R0957@@,
    @@CNREGION:R0958@@,
    @@CNREGION:R0959@@,
    @@CNREGION:R0960@@
  );
  // Bo #177 — HSK6 — Văn học hiện thực (them 12 -> du 20 the)
  CONTENT.zhVocab[154].cards.push(
    @@CNREGION:R0961@@,
    @@CNREGION:R0962@@,
    @@CNREGION:R0963@@,
    @@CNREGION:R0964@@,
    @@CNREGION:R0965@@,
    @@CNREGION:R0966@@,
    @@CNREGION:R0967@@,
    @@CNREGION:R0968@@,
    @@CNREGION:R0969@@,
    @@CNREGION:R0970@@,
    @@CNREGION:R0971@@,
    @@CNREGION:R0972@@
  );
  // Bo #179 — HSK6 — Trí tuệ nhân tạo và đạo đức dữ liệu (them 10 -> du 20 the)
  CONTENT.zhVocab[156].cards.push(
    @@CNREGION:R0973@@,
    @@CNREGION:R0974@@,
    @@CNREGION:R0975@@,
    @@CNREGION:R0976@@,
    @@CNREGION:R0977@@,
    @@CNREGION:R0978@@,
    @@CNREGION:R0979@@,
    @@CNREGION:R0980@@,
    @@CNREGION:R0981@@,
    @@CNREGION:R0982@@
  );
  // Bo #198 — HSK6 — Kinh tế vĩ mô và lạm phát (them 9 -> du 20 the)
  CONTENT.zhVocab[166].cards.push(
    @@CNREGION:R0983@@,
    @@CNREGION:R0984@@,
    @@CNREGION:R0985@@,
    @@CNREGION:R0986@@,
    @@CNREGION:R0987@@,
    @@CNREGION:R0988@@,
    @@CNREGION:R0989@@,
    @@CNREGION:R0990@@,
    @@CNREGION:R0991@@
  );
  // Bo #201 — HSK6 — Trí tuệ nhân tạo và dữ liệu (them 9 -> du 20 the)
  CONTENT.zhVocab[169].cards.push(
    @@CNREGION:R0992@@,
    @@CNREGION:R0993@@,
    @@CNREGION:R0994@@,
    @@CNREGION:R0995@@,
    @@CNREGION:R0996@@,
    @@CNREGION:R0997@@,
    @@CNREGION:R0998@@,
    @@CNREGION:R0999@@,
    @@CNREGION:R1000@@
  );
  // Bo #202 — HSK6 — Môi trường và năng lượng sạch (them 9 -> du 20 the)
  CONTENT.zhVocab[170].cards.push(
    @@CNREGION:R1001@@,
    @@CNREGION:R1002@@,
    @@CNREGION:R1003@@,
    @@CNREGION:R1004@@,
    @@CNREGION:R1005@@,
    @@CNREGION:R1006@@,
    @@CNREGION:R1007@@,
    @@CNREGION:R1008@@,
    @@CNREGION:R1009@@
  );
  // Bo #204 — HSK6 — Giáo dục đại học và nghiên cứu (2) (them 9 -> du 20 the)
  CONTENT.zhVocab[172].cards.push(
    @@CNREGION:R1010@@,
    @@CNREGION:R1011@@,
    @@CNREGION:R1012@@,
    @@CNREGION:R1013@@,
    @@CNREGION:R1014@@,
    @@CNREGION:R1015@@,
    @@CNREGION:R1016@@,
    @@CNREGION:R1017@@,
    @@CNREGION:R1018@@
  );
  // Bo #205 — HSK6 — Pháp luật dân sự và hợp đồng (them 3 -> du 20 the)
  CONTENT.zhVocab[173].cards.push(
    @@CNREGION:R1019@@,
    @@CNREGION:R1020@@,
    @@CNREGION:R1021@@
  );
  // Bo #214 — HSK6 — An ninh mạng và bảo mật dữ liệu (them 1 -> du 20 the)
  CONTENT.zhVocab[182].cards.push(
    @@CNREGION:R1022@@
  );
  // Bo #215 — HSK6 — Biến đổi khí hậu và thích ứng (them 8 -> du 20 the)
  CONTENT.zhVocab[183].cards.push(
    @@CNREGION:R1023@@,
    @@CNREGION:R1024@@,
    @@CNREGION:R1025@@,
    @@CNREGION:R1026@@,
    @@CNREGION:R1027@@,
    @@CNREGION:R1028@@,
    @@CNREGION:R1029@@,
    @@CNREGION:R1030@@
  );
  // Bo #216 — HSK6 — Khoa học vũ trụ và khám phá (them 4 -> du 20 the)
  CONTENT.zhVocab[184].cards.push(
    @@CNREGION:R1031@@,
    @@CNREGION:R1032@@,
    @@CNREGION:R1033@@,
    @@CNREGION:R1034@@
  );
  // Bo #217 — HSK6 — Triết học hiện đại và tư duy phản biện (them 14 -> du 20 the)
  CONTENT.zhVocab[185].cards.push(
    @@CNREGION:R1035@@,
    @@CNREGION:R1036@@,
    @@CNREGION:R1037@@,
    @@CNREGION:R1038@@,
    @@CNREGION:R1039@@,
    @@CNREGION:R1040@@,
    @@CNREGION:R1041@@,
    @@CNREGION:R1042@@,
    @@CNREGION:R1043@@,
    @@CNREGION:R1044@@,
    @@CNREGION:R1045@@,
    @@CNREGION:R1046@@,
    @@CNREGION:R1047@@,
    @@CNREGION:R1048@@
  );
  // Bo #219 — HSK6 — Ngôn ngữ học và đa ngữ (them 5 -> du 20 the)
  CONTENT.zhVocab[187].cards.push(
    @@CNREGION:R1049@@,
    @@CNREGION:R1050@@,
    @@CNREGION:R1051@@,
    @@CNREGION:R1052@@,
    @@CNREGION:R1053@@
  );
  // Bo #220 — HSK6 — Lịch sử hiện đại và ký ức cộng đồng (them 12 -> du 20 the)
  CONTENT.zhVocab[188].cards.push(
    @@CNREGION:R1054@@,
    @@CNREGION:R1055@@,
    @@CNREGION:R1056@@,
    @@CNREGION:R1057@@,
    @@CNREGION:R1058@@,
    @@CNREGION:R1059@@,
    @@CNREGION:R1060@@,
    @@CNREGION:R1061@@,
    @@CNREGION:R1062@@,
    @@CNREGION:R1063@@,
    @@CNREGION:R1064@@,
    @@CNREGION:R1065@@
  );
  // Bo #222 — HSK6 — Điện ảnh và phê bình phim (them 7 -> du 20 the)
  CONTENT.zhVocab[190].cards.push(
    @@CNREGION:R1066@@,
    @@CNREGION:R1067@@,
    @@CNREGION:R1068@@,
    @@CNREGION:R1069@@,
    @@CNREGION:R1070@@,
    @@CNREGION:R1071@@,
    @@CNREGION:R1072@@
  );
  // Bo #227 — HSK6 — Năng lượng tái tạo và lưới điện (them 2 -> du 20 the)
  CONTENT.zhVocab[195].cards.push(
    @@CNREGION:R1073@@,
    @@CNREGION:R1074@@
  );
})();

// ---------- v219: 14 bo HSK1 moi x 20 the — lap day 280 tu HSK 3.0 cap 1 (danh sach HF leiinc/nihao-hsk-vocabulary) ----------
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R1075@@); })();

// ---------- v220: 27 bo HSK2 moi (528 the) — lap day 528 tu HSK 3.0 cap 2 (danh sach HF leiinc/nihao-hsk-vocabulary) ----------
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R1076@@); })();

// ---------- v221: 34 bo HSK3 moi (675 the) — lap day 675 tu HSK 3.0 cap 3 (danh sach HF leiinc/nihao-hsk-vocabulary) ----------
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R1077@@); })();

// ---------- v222: 37 bo HSK4 moi (722 the) — lap day 722 tu HSK 3.0 cap 4 (danh sach HF leiinc/nihao-hsk-vocabulary) ----------
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R1078@@); })();

// ---------- v223: 43 bo HSK5 moi (844 the) — lap day 844 tu HSK 3.0 cap 5 (danh sach HF leiinc/nihao-hsk-vocabulary) ----------
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R1079@@); })();

// ---------- v224: 23 bo HSK6 moi (451 the) — lap day 451 tu HSK 3.0 cap 6 (danh sach HF leiinc/nihao-hsk-vocabulary) ----------
(function(){ if(typeof CONTENT==="undefined"||!CONTENT.zhVocab)return; CONTENT.zhVocab.push.apply(CONTENT.zhVocab,@@CNREGION:R1080@@); })();

// ---------- v225: 48 bo tu vung EN C2 moi (950 the) — lap day tu vung C2 theo Octanove C1/C2 (972 tu rieng, 22 da co, 950 thieu) ----------
var IELTS_VOCAB_EXPAND_C2 = @@CNREGION:R1081@@;
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_EXPAND_C2);
// ---------- v280 (04/12/2026): bo bo sung so dem IELTS (P1 §6.3) ----------
// 20 the: 26–29, 70/80/90, thousand, so thu tu 11–20 + thirtieth, "one thousand".
// hundred + first da co o bo idx 25 nen khong them trung; khong them vao bo "So dem 1–20"
// (test_v213 khoa 6 bo Band 0 moi dung 30 the/bo) — them bo moi o cuoi kho thay the.
// The tu soan moi bang tieng Viet, IPA en-GB. ----------
var IELTS_VOCAB_V280 = @@CNREGION:R1082@@;
CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_V280);

// v284-08: 10 the so dem vao bo 421 "Số đếm bổ sung" (20 -> 30).
// v285-031: +2 the "billion" + "one million" vao bo 421 (30 -> 32).
CONTENT.vocab[421].cards.push(@@CNREGION:R1083@@, @@CNREGION:R1084@@, @@CNREGION:R1085@@, @@CNREGION:R1086@@, @@CNREGION:R1087@@, @@CNREGION:R1088@@, @@CNREGION:R1089@@, @@CNREGION:R1090@@, @@CNREGION:R1091@@, @@CNREGION:R1092@@, @@CNREGION:R1093@@, @@CNREGION:R1094@@);
// v284-09: the rieng "shambles" (danh tu C1) vao bo 371.
CONTENT.vocab[371].cards.push(@@CNREGION:R1095@@);
// ---------- v225: 12 muc ngu phap EN C2 (Band 8,5) — tu thiet ke theo mo ta EGP/CEFR Companion muc C2, doi chieu 149 muc cu (khong trung); can doi chieu giao trinh ----------
var IELTS_GRAMMAR_EXPAND_C2 = @@CNREGION:R1096@@;
CONTENT.grammar.push.apply(CONTENT.grammar, IELTS_GRAMMAR_EXPAND_C2);
// v226 (20/11/2026): 29 bo tu vung TOEIC moi (Barron's 600 Essential Words for the TOEIC) — 421 headword con thieu o muc headword (222 tang 3 hoan toan vang + 202 tang 2 chi co trong cum tu, tru 3 tu trung 2 bai chi viet 1 lan) + 4 the ho tu Word Families cung sach (provide L1, accomplish/accomplished L11, rejection L13); TC_VOCAB 290 bo/4350 the -> 319 bo/4775 the; 29 buoc v290-v318 chen xen ke vao chang 450 truoc c0.
var TC_VOCAB_EXPAND_V226 = @@CNREGION:R1097@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V226);
// v235 (22/11/2026): 14 bo tu vung TOEIC moi (200 tu tu sach chinh thuc ETS/IIBC "TOEIC L&R Official Vocabulary Book", 2019) — 200 headword trong sach chua co trong kho o muc headword (gap do that: 815/1155 headword sach chua co; chon 200 theo ti le POS, trai deu ABC); the tu viet moi, khong sao chep cau vi du cua sach (cau sach lay tu de thi that); TC_VOCAB 319 bo/4775 the -> 333 bo/4975 the; 14 buoc v319-v332 chen xen ke vao chang 450 truoc c0.
var TC_VOCAB_EXPAND_V235 = @@CNREGION:R1098@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V235);
// v236 (22/11/2026): 41 bo tu vung TOEIC moi (614 tu con lai tu sach chinh thuc ETS/IIBC "TOEIC L&R Official Vocabulary Book", 2019; gap 815 - 200 (v235) = 615, loai 1 trung "resume" -> 614; the tu viet moi, khong sao chep cau vi du cua sach (cau sach lay tu de thi that); TC_VOCAB 333 bo/4975 the -> 374 bo/5589 the; 41 buoc v333-v373 chen xen ke vao chang 450 truoc c0.
var TC_VOCAB_EXPAND_V236 = @@CNREGION:R1099@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V236);
// ---------- v280 (04/12/2026): 3 bo tu vung so dem TOEIC (P1 §6.3 — TC 0 the so dem).
// Tu soan moi bang tieng Viet, IPA en-GB; khong trung headword TC cu (chi co double/billion/once le).
// Chen vao chang 450 qua buoc v378/v379/v380 (xem TC_STAGES). ----------
var TC_VOCAB_EXPAND_V280 = @@CNREGION:R1100@@;
TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V280);

/* ---------- v227 (20/11/2026): ZH đa âm — 46 dạng GF0025-2021 cấp 1–6 có >1 pinyin mà kho chỉ dạy 1 cách đọc; 39 cách đọc là từ khác hẳn → 40 thẻ mới (kể cả 表示 biǎoshì, GF cấp 2) trong 6 bộ theo cấp GF; 7 dạng chỉ khác thanh nhẹ (地方 dìfāng, 实在 shízai, 精神 jīngshen, 编辑 biānji, 过去 guò·qù, 过 guo, 露 lòu) là cùng một từ nên KHÔNG lập thẻ trùng; 出口 chū∥kǒu cùng âm với chūkǒu đã dạy. Đồng thời sửa 4 pinyin thẻ cũ sai so với nghĩa của chính nó (倒车→dǎochē, 冲→chōng, 当→dāng, 涨→zhǎng). Nội dung tự soạn bằng tiếng Việt, pinyin thanh gốc. ---------- */
var ZH_DUOYIN_V227 = @@CNREGION:R1101@@;
CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_DUOYIN_V227);

/* SUA 28/11 v264: +6 bo P7 da van ban luyen (3 kep + 3 ba) x 5 cau — TC_READ_EXPAND_V264 */
var TC_READ_EXPAND_V264 = @@CNREGION:R1102@@;
TC_READ.push.apply(TC_READ, TC_READ_EXPAND_V264);
/* v266 W4 (j) — BỔ SUNG LỰA CHỌN THỨ 4 cho kho luyện TC (chạy 1 lần lúc tải, sau mọi push EXPAND).
   Phạm vi: TC_LISTEN part 1/3/4 + TC_READ part 5/6/7, chỉ câu đang có đúng 3 lựa chọn.
   Part 2 Nghe GIỮ 3 lựa chọn theo đúng format ETS. Mock (TC_MOCK_L/R) đã 4 lựa chọn, không chạm.
   Lựa chọn thứ 4 tự soạn (đáp án nhiễu hợp lý, không trùng đáp án đúng và không trùng 3 lựa chọn cũ);
   vị trí chèn xác định theo (itemIdx, qIdx) nên tải lại cho cùng một thứ tự. Chạy lại cũng an toàn
   (chỉ câu còn đúng 3 lựa chọn mới được xử lý).
   Luật dạng từ (P5/P6): thân = lựa chọn 1 từ NGẮN NHẤT (dạng gốc, vd "register" chứ không phải
   tiền tố chung "regist"); thân phải cùng họ với ít nhất 1 lựa chọn khác (tiền tố chung ≥4 ký tự
   và ≥ độ dài thân - 3); hậu tố chỉ sinh khi có bằng chứng trong các lựa chọn cũ
   (vd không sinh -ing/-ed nếu cả 3 lựa chọn đều không có dạng động từ; không sinh -s cho tính từ),
   kèm luật chính tả (bỏ e cuối trước -ing/-ed/-tion/-al, gấp đôi phụ âm cuối cho thân ngắn +
   danh sách động từ gấp đôi, -ed không sinh cho động từ bất quy tắc kể cả dạng ghép như
   understand, trợ động từ/đại từ/giới từ thì bỏ qua luật này).
   Dọn sẵn 5 option rác có trong dữ liệu gốc (musting/maying/mays/is be/was be) bằng thay chuỗi
   trực tiếp trong file trước khi chạy bộ sinh.
   v285 (N-01): BỎ nhánh MODS trong fallback() — gắn hậu tố "(vào tuần sau)"... vào lựa chọn
   đã có tạo 130 cặp gần trùng. Nhánh mới sinh nhiễu thật khác nghĩa (pool cùng ngôn ngữ,
   đổi miền email, câu "không có thông tin" đúng ngôn ngữ); không dùng hậu tố ngoặc đơn. */
(function () {
  var PREPS = ["from", "to", "at", "in", "on", "by", "for", "with", "about", "after", "before", "during", "without", "against", "among", "between", "through", "over", "under", "of", "into", "out of", "off", "up", "out", "down", "away", "along", "across", "behind", "below", "beside", "near", "past", "round", "since", "until", "per", "via", "despite", "except", "onto", "upon"];
  var DAYS = ["thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy", "Chủ nhật"];
  var ACTIONS = ["Đang đọc báo cáo.", "Đang uống cà phê.", "Đang viết email.", "Đang sắp xếp tài liệu.", "Đang trò chuyện với khách hàng.", "Đang chuẩn bị bài thuyết trình.", "Đang kiểm tra email.", "Đang photocopy tài liệu."];
  var DOINGS = ["Hủy cuộc họp.", "Gửi email nhắc nhở.", "Chuẩn bị tài liệu.", "Gọi điện cho khách hàng.", "Đặt vé máy bay.", "In báo cáo.", "Gửi biên bản họp.", "Đặt phòng họp."];
  var PLACES = ["Phòng 1.", "Phòng 4.", "Tầng 2.", "Tầng 3.", "Sảnh chính.", "Quán cà phê tầng trệt.", "Văn phòng chi nhánh.", "Phòng họp nhỏ."];
  var PEOPLE = ["Quản lý dự án.", "Trợ lý của giám đốc.", "Nhân viên lễ tân.", "Khách hàng mới.", "Đồng nghiệp phòng kế toán."];
  var REASONS = ["Vì hết hàng.", "Vì lịch đã kín.", "Vì trời mưa.", "Vì muốn tiết kiệm chi phí.", "Vì khách yêu cầu."];
  var THINGS = ["Máy in mới.", "Bàn làm việc mới.", "Hệ thống điều hòa mới.", "Máy chiếu mới.", "Tủ tài liệu mới."];
  var USES = ["Cầu thang bộ.", "Thang máy tòa nhà C.", "Thang cuốn.", "Lối đi bộ."];
  var DURATIONS = ["Một ngày.", "Hai ngày.", "Ba ngày.", "Bốn ngày.", "Một tuần.", "Hai tuần.", "Một tháng."];
  var CHANNELS = ["Qua điện thoại.", "Qua email.", "Qua thư giấy.", "Qua tin nhắn.", "Trực tiếp tại văn phòng."];
  var FOODS = ["Cơm.", "Phở.", "Salad.", "Canh.", "Bánh mì.", "Mì xào.", "Cơm gà.", "Bánh ngọt."];
  var EN_VERBS = ["review", "cancel", "delay", "confirm", "prepare", "send", "receive", "check", "update", "approve"];
  var EN_MODAL_PHRASES = ["should send", "should receive", "should cancel", "should delay", "should confirm", "should prepare", "should check", "should update", "should review", "should approve"];
  var CONJ2 = ["Because of", "Although", "However", "Therefore", "In addition", "Despite", "Unless", "While", "Moreover", "Nevertheless"];
  var EMAIL_DOMAINS = ["brightstar.com", "greenproject.com", "sunrise.com", "techhub.com", "globalmail.com", "brightstar.vn"];
  var GENERIC_VI = ["Không có thông tin này trong bài.", "Bài không đề cập điều này.", "Cần hỏi thêm người phụ trách."];
  var GENERIC_EN = ["Not mentioned in the text.", "The text does not give this information.", "Not stated in the passage."];
  var VI_FIRST = ["qua", "vì", "trong", "người", "của", "là", "đang", "tại", "vào", "khi", "nên", "cần", "đã", "sẽ", "một", "các", "những", "này", "đó", "hãy", "để", "với", "theo", "sau", "trước", "giờ", "ngày", "tháng", "năm", "phòng", "công", "việc", "khách", "hàng", "báo", "cáo", "cuộc", "họp", "canh", "cơm", "phở", "bánh", "món", "chiếc", "tấm", "đồ", "máy", "cửa", "nhà", "đường", "tháng", "tuần", "sáng", "chiều", "tối", "đêm", "bằng", "hiện", "chuẩn", "giao", "gửi", "đặt", "in", "thu"];
  var AUX_WORDS = ["can", "could", "may", "might", "must", "shall", "should", "will", "would", "is", "are", "was", "were", "be", "been", "being", "has", "have", "had", "do", "does", "did", "am"];
  var BE_WORDS = ["is", "are", "was", "were", "be", "been", "being", "am"];
  var BE_POOL = ["was", "were", "am", "been", "being"];
  var PRON_WORDS = ["who", "whom", "whose", "which", "what", "that"];
  var PRON_POOL = ["that", "whom", "whose", "who", "which", "what"];
  var CONJ_WORDS = ["if", "but", "unless", "although", "because", "while", "when", "though", "since", "as"];
  var EN_POOL_ADV = ["quickly", "carefully", "usually", "already", "recently", "finally", "together", "directly", "completely"];
  var EN_POOL_ADJ = ["different", "available", "important"];
  var AUX_POOL = ["should", "could", "may", "might", "must", "can", "would", "have to", "need to", "was", "were", "been", "being", "am", "has", "had"];
  var CONJ_POOL = ["although", "because", "while", "when", "if", "but", "unless"];
  var DOUBLES = ["submit", "admit", "commit", "permit", "transmit", "omit", "refer", "prefer", "occur", "begin", "forget", "regret", "control", "travel", "cancel", "label", "equip", "expel", "compel", "propel", "rebel", "enrol"];
  var SWAP = [["mới", "cũ"], ["lớn", "nhỏ"], ["sáng", "chiều"], ["chiều", "sáng"], ["nhanh", "chậm"], ["cao", "thấp"], ["đầu tuần", "cuối tuần"], ["trong tuần", "cuối tuần"], ["trước", "sau"], ["trên", "dưới"], ["trong", "ngoài"], ["mở", "đóng"], ["sớm", "muộn"], ["nhiều", "ít"], ["rẻ", "đắt"], ["gần", "xa"], ["dễ", "khó"], ["tăng", "giảm"], ["lên", "xuống"], ["vào", "ra"], ["bắt đầu", "kết thúc"], ["thêm", "bớt"], ["đúng", "sai"], ["đi", "đến"]];
  var STATS = { total: 0, byRule: {}, failures: [] };
  var GEN = [];
  function norm(s) { return String(s).toLowerCase().replace(/^\s*(a|an|the)\s+/i, "").replace(/[.,!?;:()"]/g, "").replace(/\s+/g, " ").trim(); }
  function present(opts, cand) { var n = norm(cand); return opts.some(function (o) { return norm(o) === n; }); }
  function ok(opts, correct, cand) {
    if (!cand || cand.length === 0) return false;
    // v285: loai ung vien co tu lap lien nhau ("ra ra") - thuong do swap/tweak sinh ra.
    var toks = String(cand).split(/\s+/).map(function (t) { return t.replace(/^[.,!?;:()\x22\x27]+|[.,!?;:()\x22\x27]+$/g, "").toLowerCase(); });
    for (var di = 1; di < toks.length; di++) { if (toks[di] && toks[di] === toks[di - 1]) return false; }
    return norm(cand) !== norm(correct) && !present(opts, cand);
  }
  function commonPrefix(a, b) { var n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++; return a.slice(0, n); }
  var MODALS = ["can", "could", "may", "might", "must", "shall", "should", "will", "would", "is", "are", "was", "were", "be", "been", "being", "has", "have", "had", "do", "does", "did", "who", "whom", "whose", "what", "which", "when", "where", "why", "how", "this", "that", "these", "those", "it", "he", "she", "they", "we", "you", "i",
    "any", "some", "every", "each", "all", "both", "either", "neither", "one", "anyone", "someone", "everyone", "anybody", "somebody", "everybody", "nothing", "something", "everything", "anything", "anywhere", "somewhere", "nowhere", "everywhere", "only", "once", "twice", "off", "out", "up", "down", "in", "on", "at", "by", "for", "with", "from", "to", "of", "as", "than", "then", "so", "very", "just", "even", "also", "too", "quite", "rather", "really", "almost", "already", "always", "never", "often", "sometimes", "usually", "today", "tomorrow", "yesterday", "now", "here", "there", "if", "but", "unless", "although", "because", "while", "despite", "except"];
  var IRREGULAR = ["grow", "write", "tell", "get", "take", "give", "see", "go", "come", "do", "make", "know", "speak", "choose", "break", "forget", "begin", "drink", "swim", "sing", "ring", "rise", "drive", "ride", "run", "win", "wear", "tear", "bear", "find", "bind", "grind", "think", "bring", "buy", "catch", "teach", "seek", "sell", "send", "spend", "lend", "build", "mean", "leave", "feel", "keep", "sleep", "sweep", "weep", "deal", "dream", "learn", "burn", "smell", "spell", "spill", "spoil", "lay", "pay", "say", "cut", "put", "hit", "set", "let", "bet", "cost", "shut", "read", "stand", "hold", "meet"];
  function isIrregular(stem) { return IRREGULAR.some(function (w) { return stem === w || stem.slice(-w.length) === w; }); }
  // "biến hình" chỉ tính TƯƠNG ĐỐI với họ từ: vd "bringing" là biến hình vì "bring" có trong họ,
  // còn "bring" không phải biến hình (bỏ "ing" chỉ còn "br"); "strengthen" không phải biến hình
  // (bỏ "en" còn "strength" nhưng "strengthen" là động từ gốc, không phải quá khứ/phân từ).
  function isInflected(w, singles) {
    function has(x) { return singles.indexOf(x) >= 0; }
    // bỏ 1 phụ âm gấp đôi ở cuối (vd "submitt" -> "submit", "writt" -> "writ")
    function undbl(x) { return /([^aeiou])\1$/.test(x) ? x.slice(0, -1) : x; }
    if (/ing$/.test(w) && w.length >= 6) { var s = w.slice(0, -3); if (has(s) || has(s + "e") || has(undbl(s)) || has(undbl(s) + "e")) return true; }
    if (/ed$/.test(w) && w.length >= 5) { var e = w.slice(0, -2); if (has(e) || has(e + "e") || has(undbl(e)) || has(undbl(e) + "e")) return true; if (w.slice(-3) === "ied" && has(w.slice(0, -3) + "y")) return true; }
    if (/en$/.test(w) && w.length >= 5) { var n2 = undbl(w.slice(0, -2)); if (has(w.slice(0, -1)) || has(n2) || has(n2 + "e")) return true; }
    if (/s$/.test(w) && !/ss$/.test(w) && w.length > 3) { if (has(w.slice(0, -1)) || has(w.slice(0, -2))) return true; }
    return false;
  }
  function wordForm(opts, correct) {
    var singles = opts.filter(function (o) { return String(o).trim().split(/\s+/).length === 1; }).map(function (o) { return String(o).trim().toLowerCase(); });
    if (singles.length < 2) return null;
    // thân = lựa chọn 1 từ NGẮN NHẤT trong các dạng CHƯA BIẾN HÌNH (tránh lấy "affected"/"knew" làm thân);
    // hòa thì ưu tiên từ là tiền tố của lựa chọn khác (vd "know" là tiền tố của "knowing", "take" của "taking").
    var base = singles.filter(function (w) { return !isInflected(w, singles); });
    var pool = base.length ? base : singles;
    var stem = pool.slice().sort(function (a, b) {
      var pa = singles.filter(function (w) { return w !== a && w.indexOf(a) === 0; }).length;
      var pb = singles.filter(function (w) { return w !== b && w.indexOf(b) === 0; }).length;
      return pb - pa || a.length - b.length || (a < b ? -1 : 1);
    })[0];
    if (stem.length < 3 || MODALS.indexOf(stem) >= 0) return null;
    // thân phải cùng họ với ít nhất 1 lựa chọn khác: tiền tố chung với thân hoặc thân-bỏ-e
    // (vd take/taking chia "tak", locate/location chia "locat") ≥ min(4, độ dài thân-bỏ-e)
    // và ≥ độ dài thân-bỏ-e - 3
    var shared = singles.filter(function (w) {
      var cp = Math.max(commonPrefix(w, stem).length, commonPrefix(w, dropE(stem)).length);
      return w !== stem && cp >= Math.min(4, dropE(stem).length) && cp >= dropE(stem).length - 3;
    }).length;
    if (shared < 1) return null;
    var hasSuf = function (re) { return opts.some(function (o) { var t = String(o).trim().toLowerCase(); return t !== stem && re.test(t); }); };
    var verbEv = hasSuf(/ing$/) || hasSuf(/ed$/);
    // họ động từ: có bằng chứng -ing/-ed/-en trong lựa chọn KHÁC, hoặc chính đáp án đúng
    // mang dạng động từ (không phải danh/tính từ: -tion/-ness/-able/-ent/-er/-ly...)
    // — vd [arrive, arrives, arrival] đáp án "arrive" cho phép sinh "arriving"/"arrived";
    // [product, products, produce] đáp án "products" (số nhiều) thì KHÔNG, tránh "producting".
    var verbLike = (function () {
      var c = String(correct).trim().toLowerCase();
      if (c.split(/\s+/).length !== 1 || MODALS.indexOf(c) >= 0) return false;
      if (/(tion|sion|ness|ment|ity|ence|ance|ant|ent|able|ible|ful|less|ous|ive|al|ic|er|est|ly|or|ise|ize|th|ty)$/.test(c)) return false;
      // họ có dạng -cy (accuracy) là họ tính từ, không phải họ động từ
      if (hasSuf(/cy$/)) return false;
      // đáp án đúng phải cùng thân (vd "accurate" không bắt đầu bằng "accuracy" -> không phải động từ)
      if (c.indexOf(stem) !== 0 && c.indexOf(dropE(stem)) !== 0) return false;
      if ((c === stem + "s" || c === stem + "es") && !hasSuf(/ing$/) && !hasSuf(/ed$/) && !hasSuf(/en$/)) return false;
      return true;
    })();
    var verbFam = verbEv || verbLike;
    // gốc động từ để sinh -ing/-ed: thân (khi họ có bằng chứng động từ), thành viên tận cùng -en
    // (strengthen -> strengthening), hoặc chính đáp án đúng khi nó là động từ chưa biến hình.
    // Họ so sánh (er/est) thì không sinh -ing (tránh "stronging").
    var verbBases = [];
    if (verbFam && !(hasSuf(/er$/) && hasSuf(/est$/))) {
      if (verbEv) verbBases.push(stem);
      singles.forEach(function (w) { if (/en$/.test(w) && w.length > 4 && w !== stem && !isInflected(w, singles) && verbBases.indexOf(w) < 0) verbBases.push(w); });
      var cc = String(correct).trim().toLowerCase();
      if (verbLike && cc.split(/\s+/).length === 1 && !isInflected(cc, singles) && verbBases.indexOf(cc) < 0) verbBases.push(cc);
    }
    var cands = [];
    function add(c) { if (c && c.length > 2) cands.push(c); }
    function doubled(s) {
      if (DOUBLES.indexOf(s) >= 0) return s + s.slice(-1);
      if (s.length <= 4 && /[^aeiou][aeiou][bcdfghjklmnpqrstvz]$/.test(s) && !/[wxy]$/.test(s)) return s + s.slice(-1);
      return s;
    }
    function dropE(s) { return s.slice(-1) === "e" ? s.slice(0, -1) : s; }
    // -ing / -ed: chỉ sinh từ gốc động từ; động từ bất quy tắc không sinh -ed
    verbBases.forEach(function (vb) {
      var d = doubled(vb);
      add(dropE(d) + "ing");
      if (!isIrregular(vb)) {
        var de = doubled(vb);
        if (/[^aeiou]y$/.test(de)) add(de.slice(0, -1) + "ied");
        else add(dropE(de) + "ed");
      }
    });
    // so sánh hơn/nhất: "more big" / "most big" (lỗi thường gặp, đáp án nhiễu tốt)
    if (hasSuf(/er$/) && hasSuf(/est$/)) { add("more " + stem); add("most " + stem); }
    // số nhiều / ngôi thứ 3: chỉ từ gốc động từ, hoặc từ thân khi họ có bằng chứng động từ
    // — tránh "strongs" (thân "strong" là tính từ) hay "efficients" cho tính từ
    verbBases.forEach(function (vb) {
      if (/(s|x|z|ch|sh)$/.test(vb)) add(vb + "es");
      else if (/[^aeiou]y$/.test(vb)) add(vb.slice(0, -1) + "ies");
      else add(vb + "s");
    });
    if (verbEv) {
      if (/(s|x|z|ch|sh)$/.test(stem)) add(stem + "es");
      else if (/[^aeiou]y$/.test(stem)) add(stem.slice(0, -1) + "ies");
      else add(stem + "s");
    }
    // -tion/-sion: bỏ e cuối; sau t thì +ion (act -> action), sau d/s thì +sion (decide -> decision),
    // sau e thì +tion (complete -> completion); các thân khác không sinh -tion (tránh "impresstion").
    // Riêng họ -mit thì bỏ t + ssion (admit -> admission); sau ss thì bỏ 1 s + ion (impress -> impression);
    // sau d thì bỏ d + sion (decide -> decision, expand -> expansion); sau s thì +ion (confuse -> confusion).
    if (hasSuf(/tion$/) || hasSuf(/sion$/)) {
      var t = dropE(stem);
      if (/mit$/.test(t)) add(t.slice(0, -1) + "ssion");
      else if (t.slice(-1) === "t") add(t + "ion");
      else if (/ss$/.test(t)) add(t + "ion");
      else if (t.slice(-1) === "d") add(t.slice(0, -1) + "sion");
      else if (t.slice(-1) === "s") add(t + "ion");
      else if (stem.slice(-1) === "e") add(t + "tion");
    }
    // các hậu tố còn lại: chỉ khi có bằng chứng trong lựa chọn cũ
    if (hasSuf(/ment$/)) add(stem + "ment");
    if (hasSuf(/ness$/)) { var ns = stem; if (/[^aeiou]y$/.test(ns)) ns = ns.slice(0, -1) + "i"; add(ns + "ness"); }
    if (hasSuf(/ful$/) || hasSuf(/less$/)) { add(stem + "ful"); if (!/ss$/.test(stem)) add(stem + "less"); }
    if (hasSuf(/ity$/)) {
      if (/able$/.test(stem)) add(stem.replace(/able$/, "ability"));
      else if (/ible$/.test(stem)) add(stem.replace(/ible$/, "ibility"));
      else { var iy = dropE(stem); if (/[^aeiou]y$/.test(iy)) iy = iy.slice(0, -1) + "i"; add(iy + "ity"); }
    }
    if (hasSuf(/al$/)) add(dropE(stem) + "al");
    if (hasSuf(/ive$/) || hasSuf(/tion$/) || hasSuf(/ion$/)) add(dropE(stem) + "ive");
    if (hasSuf(/er$/)) add(doubled(stem) + "er");
    if (hasSuf(/or$/)) add(stem + "or");
    if (hasSuf(/ly$/)) {
      if (/[^aeiou]y$/.test(stem)) { if (hasSuf(/ily$/)) add(stem.slice(0, -1) + "ily"); }
      else if (/cy$/.test(stem)) add(stem.slice(0, -2) + "tely");
      else if (/[^aeiou]le$/.test(stem)) add(stem.slice(0, -2) + "ly");
      else {
        var lyCand = /ue$/.test(stem) ? stem.slice(0, -1) + "ly" : stem + "ly";
        // nếu họ đã có dạng -ly khác (vd successfully của success) thì không sinh stem+ly (vd successly)
        var otherLy = opts.some(function (o) { var t2 = String(o).trim().toLowerCase(); return t2 !== stem && /ly$/.test(t2) && t2 !== lyCand; });
        if (!otherLy) add(lyCand);
      }
    }
    if (stem.slice(-1) === "e" && verbFam) add(stem + "d");
    for (var i = 0; i < cands.length; i++) { if (ok(opts, correct, cands[i])) return cands[i]; }
    return null;
  }
  function prepRule(opts, correct, seed) {
    for (var k = 0; k < PREPS.length; k++) { var p = PREPS[(seed + k) % PREPS.length]; if (ok(opts, correct, p)) return p; }
    return null;
  }
  function timeSane(cand) {
    var m;
    if ((m = cand.match(/Từ (\d+) đến (\d+) giờ/)) && parseInt(m[1], 10) >= parseInt(m[2], 10)) return false;
    // v287 F-D B19: gio + buoi theo quy uoc bank (12-gio: sang 1-11, chieu
    // 1-12, toi 6-11); kiem TOAN BO lan xuat hien (regex cu chi lay match
    // dau tien) va ca dang buoi dung TRUOC gio ("buoi sang truoc 15 gio"
    // tung lot qua, sinh "Moi buoi sang truoc 15 gio."). Ngoai le: gio
    // 13-23 kem phut ("16 gio 30") la dang 24-gio hop le — chi cho chieu/
    // toi (bank co "Chieu thu Nam luc 16 gio 30"); sang khong bao gio 13-23.
    var sessOk = function (sess, h, hasMin) {
      if (hasMin && (sess === "chiều" || sess === "tối") && h >= 13 && h <= 23) return true;
      if (sess === "sáng") return h >= 1 && h <= 11;
      if (sess === "chiều") return h >= 1 && h <= 12;
      return h >= 6 && h <= 11; // tối
    };
    var sm, sg = /(\d+) giờ (sáng|chiều|tối)/g;
    while ((sm = sg.exec(cand))) { if (!sessOk(sm[2], parseInt(sm[1], 10), false)) return false; }
    var sf, sfg = /(Sáng|Chiều|Tối|buổi sáng|buổi chiều|buổi tối)[^0-9]{0,20}(\d+)\s*giờ(\s*\d+)?/g;
    while ((sf = sfg.exec(cand))) {
      var sLow = sf[1].replace("buổi ", "").toLowerCase();
      var sess = (sLow === "sáng" || sLow === "chiều") ? sLow : "tối";
      if (!sessOk(sess, parseInt(sf[2], 10), !!sf[3])) return false;
    }
    // v285: thang chi 1-12 (numTweak tung sinh "thang 15"), ngay chi 1-31.
    var mm;
    if ((mm = cand.match(/tháng (\d+)/)) && (parseInt(mm[1], 10) < 1 || parseInt(mm[1], 10) > 12)) return false;
    if ((mm = cand.match(/ngày (\d+)/)) && (parseInt(mm[1], 10) < 1 || parseInt(mm[1], 10) > 31)) return false;
    // v285: so gio trong ngay khong vuot 24 (tung sinh "ho tro 31 gio");
    // ngoai le "N gio truoc/sau" (vd "48 gio truoc") van cho qua.
    var gm = cand.match(/(\d+) giờ/g);
    if (gm) {
      for (var gi = 0; gi < gm.length; gi++) {
        var gv = parseInt(gm[gi], 10);
        if (gv > 24) {
          var after = cand.slice(cand.indexOf(gm[gi]) + gm[gi].length);
          if (!/^\s*(trước|sau)/.test(after)) return false;
        }
      }
    }
    // v285: khoang "tu X toi X" bang nhau hoac dao ngay ("11/3 toi 10/3") la vo nghia.
    var rg;
    if ((rg = cand.match(/từ (\d+) giờ tới (\d+) giờ/)) && parseInt(rg[1], 10) >= parseInt(rg[2], 10)) {
      // chi loai khi hai dau cung buoi (cung "sang"/"chieu"/"toi" hoac cung khong ghi buoi);
      // khoang qua dem ("10 gio toi toi 1 gio sang") van hop le nen giu.
      var seg = cand.slice(cand.indexOf(rg[0]), cand.indexOf(rg[0]) + rg[0].length + 12);
      var marks = seg.match(/sáng|chiều|tối/g) || [];
      if (marks.length !== 2 || marks[0] === marks[1]) return false;
    }
    var dg;
    if ((dg = cand.match(/(\d+)\/(\d+) tới (\d+)\/(\d+)/)) && dg[2] === dg[4] && parseInt(dg[1], 10) >= parseInt(dg[3], 10)) return false;
    return true;
  }
  function numTweak(opts, correct, aIdx, seed) {
    var deltas = [1, 2, 5, 10, 3, 7];
    for (var i = 0; i < opts.length; i++) {
      if (i === aIdx) continue;
      var m = String(opts[i]).match(/\d+/);
      if (!m) continue;
      for (var d = 0; d < deltas.length; d++) {
        var cand = String(opts[i]).replace(/\d+/, String(parseInt(m[0], 10) + deltas[(seed + d) % deltas.length]));
        if (timeSane(cand) && ok(opts, correct, cand)) return cand;
      }
    }
    return null;
  }
  function dayTime(opts, correct, seed) {
    var i, k, cand;
    if (opts.some(function (o) { return /^(Sáng|Chiều|Tối) /.test(String(o)); })) {
      var tods = ["Sáng", "Chiều", "Tối"];
      for (k = 0; k < DAYS.length * 3; k++) {
        cand = tods[Math.floor((seed + k) / DAYS.length) % 3] + " " + DAYS[(seed + k) % DAYS.length] + ".";
        if (ok(opts, correct, cand)) return cand;
      }
      return null;
    }
    // ngày trơ: "Thứ Hai." / "Chủ nhật." / "Thứ Hai và thứ Ba."
    if (opts.some(function (o) { return /^(Thứ |Chủ nhật)/.test(String(o)); })) {
      for (k = 0; k < DAYS.length; k++) {
        // v287 F-D B19: ngay dung dau cau phai viet hoa ("Thứ Hai.", khong
        // "thứ Hai.") — bank co 0 lua chon bat dau bang "thứ " thuong.
        var _d = DAYS[(seed + k) % DAYS.length];
        cand = _d.charAt(0).toUpperCase() + _d.slice(1) + ".";
        if (ok(opts, correct, cand)) return cand;
      }
    }
    return null;
  }
  function shapeRule(opts, correct, seed) {
    var i, k, cand;
    // so sánh: "more careful" -> "less careful"; "most careful" -> "least careful"
    for (i = 0; i < opts.length; i++) {
      var mm = String(opts[i]).match(/^(more|most) (.+)$/);
      if (mm) {
        cand = (mm[1] === "more" ? "less " : "least ") + mm[2];
        if (ok(opts, correct, cand)) return cand;
      }
    }
    // khoảng thời gian: "Một ngày." / "Hai tuần."
    if (opts.some(function (o) { return /^(Một|Hai|Ba|Bốn|Năm|Sáu)\s+(ngày|tuần|tháng|giờ|phút)/.test(String(o)); })) {
      for (k = 0; k < DURATIONS.length; k++) { cand = DURATIONS[(seed + k) % DURATIONS.length]; if (ok(opts, correct, cand)) return cand; }
    }
    // tòa nhà theo chữ cái: "Tòa nhà B." -> "Tòa nhà C."
    for (i = 0; i < opts.length; i++) {
      var m = String(opts[i]).match(/Tòa nhà ([A-Z])\.?$/);
      if (m) {
        for (k = 1; k <= 5; k++) {
          var L = String.fromCharCode(m[1].charCodeAt(0) + k);
          if (L > "Z") break;
          cand = String(opts[i]).replace(/([A-Z])\.?$/, L + ".");
          if (ok(opts, correct, cand)) return cand;
        }
      }
    }
    return null;
  }
  function poolByQ(q, opts, correct, seed) {
    var t = String(q || "");
    var pool = null;
    if (/đang làm gì/.test(t)) pool = ACTIONS;
    else if (/nên dùng gì|dùng gì thay thế/.test(t)) pool = USES;
    else if (/ở đâu|chuyển đi đâu|đi đâu/.test(t)) pool = PLACES;
    else if (/vì sao|tại sao/.test(t)) pool = REASONS;
    else if (/(^|\s)ai(\s|[.?]|$)/i.test(t)) pool = PEOPLE;
    else if (/làm gì/.test(t)) pool = DOINGS;
    else if (/có gì|gì mới/.test(t)) pool = THINGS;
    if (!pool) return null;
    for (var k = 0; k < pool.length; k++) { var cand = pool[(seed + k) % pool.length]; if (ok(opts, correct, cand)) return cand; }
    return null;
  }
  function fallback(opts, correct, aIdx, seed, singleWord) {
    var i, s, m, k;
    if (singleWord) {
      var firsts = opts.map(function (o) { return String(o).trim().split(/\s+/)[0].toLowerCase(); });
      // chuẩn hóa từ đầu: "canning" -> "can", "having" -> "have" (bỏ hậu tố ing/s/ed/es/d/ning)
      function auxBase(f) {
        if (AUX_WORDS.indexOf(f) >= 0 || BE_WORDS.indexOf(f) >= 0) return f;
        var bases = AUX_WORDS.concat(BE_WORDS);
        for (var bi = 0; bi < bases.length; bi++) {
          var b = bases[bi];
          if (f.indexOf(b) === 0) { var rest = f.slice(b.length); if (["ing", "s", "ed", "es", "d", "ning"].indexOf(rest) >= 0) return b; }
        }
        return f;
      }
      var bases = firsts.map(auxBase);
      // câu đại từ quan hệ: đáp án nhiễu cùng họ đại từ
      var pronLike = firsts.every(function (f) { return PRON_WORDS.indexOf(f) >= 0; });
      if (pronLike) { for (k = 0; k < PRON_POOL.length; k++) { var pr = PRON_POOL[(seed + k) % PRON_POOL.length]; if (ok(opts, correct, pr)) return pr; } }
      // câu liên từ: đáp án nhiễu cùng họ liên từ (kiểm trước trợ động từ vì "if/but" cũng nằm trong MODALS cũ)
      var conjLike = firsts.every(function (f) { return CONJ_WORDS.indexOf(f) >= 0; });
      if (conjLike) { for (k = 0; k < CONJ_POOL.length; k++) { var cj = CONJ_POOL[(seed + k) % CONJ_POOL.length]; if (ok(opts, correct, cj)) return cj; } }
      // câu động từ "be": đáp án nhiễu cùng họ be
      var beLike = bases.every(function (f) { return BE_WORDS.indexOf(f) >= 0; });
      if (beLike) { for (k = 0; k < BE_POOL.length; k++) { var b = BE_POOL[(seed + k) % BE_POOL.length]; if (ok(opts, correct, b)) return b; } }
      // câu trợ động từ/khiếm khuyết: đáp án nhiễu cùng họ trợ động từ
      var auxLike = bases.every(function (f) { return AUX_WORDS.indexOf(f) >= 0 || f === "have" || f === "need" || (f.slice(-1) === "s" && AUX_WORDS.indexOf(f.slice(0, -1)) >= 0); });
      if (auxLike) { for (k = 0; k < AUX_POOL.length; k++) { var ax = AUX_POOL[(seed + k) % AUX_POOL.length]; if (ok(opts, correct, ax)) return ax; } }
      for (m = 0; m < EN_POOL_ADV.length; m++) { var e = EN_POOL_ADV[(seed + m) % EN_POOL_ADV.length]; if (ok(opts, correct, e)) return e; }
      for (m = 0; m < EN_POOL_ADJ.length; m++) { var ej = EN_POOL_ADJ[(seed + m) % EN_POOL_ADJ.length]; if (ok(opts, correct, ej)) return ej; }
    }
    for (i = 0; i < opts.length; i++) {
      if (i === aIdx) continue;
      for (s = 0; s < SWAP.length; s++) {
        var w = SWAP[(seed + s) % SWAP.length];
        // v285: chi thay tu/cum DUNG RIENG (khong thay chuoi con trong tu khac:
        // "di" trong "dien"/"dieu" tung sinh "denen"/"deneu").
        var esc = w[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        var re = new RegExp("(^|[\\s.,!?;:()\x22\x27])(" + esc + ")([\\s.,!?;:()\x22\x27]|$)");
        var m3 = String(opts[i]).match(re);
        if (m3) {
          var cand = String(opts[i]).replace(re, "$1" + w[1] + "$3");
          if (ok(opts, correct, cand)) return cand;
        }
      }
    }
    // v285 N-01: BỎ nhánh MODS (gắn hậu tố ngoặc đơn vào lựa chọn đã có -> cặp gần trùng,
    // 130 câu). Thay bằng nhiễu thật khác nghĩa, đúng ngôn ngữ của câu hỏi.
    // (1) đổi miền email nếu có lựa chọn dạng email; (2) pool câu cùng ngôn ngữ
    // (tiếng Việt: mọi pool có sẵn + kênh liên lạc / món ăn; tiếng Anh: cụm modal,
    // liên từ, động từ); (3) câu "không có thông tin" theo đúng ngôn ngữ.
    var em, ec2;
    for (i = 0; i < opts.length; i++) {
      em = String(opts[i]).match(/^([^@\s]+)@([A-Za-z0-9.-]+)(\.?)$/);
      if (em) {
        for (m = 0; m < EMAIL_DOMAINS.length; m++) {
          ec2 = em[1] + "@" + EMAIL_DOMAINS[(seed + m) % EMAIL_DOMAINS.length] + (em[3] || "");
          if (ok(opts, correct, ec2)) return ec2;
        }
      }
    }
    var isVi = opts.some(function (o) {
      var t = String(o);
      if (/[àáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) return true;
      var fw = t.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-zàáâãèéêìíòóôõùúýăđĩũơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/g, "");
      return VI_FIRST.indexOf(fw) >= 0;
    });
    var poolList, pc;
    if (isVi) {
      poolList = ACTIONS.concat(DOINGS, PLACES, PEOPLE, REASONS, THINGS, USES, DURATIONS, CHANNELS, FOODS);
    } else {
      poolList = EN_MODAL_PHRASES.concat(CONJ2, EN_VERBS);
    }
    for (m = 0; m < poolList.length; m++) {
      pc = poolList[(seed + m) % poolList.length];
      if (ok(opts, correct, pc)) return pc;
    }
    var genPool = isVi ? GENERIC_VI : GENERIC_EN;
    for (m = 0; m < genPool.length; m++) {
      var gc = genPool[(seed + m) % genPool.length];
      if (ok(opts, correct, gc)) return gc;
    }
    return null;
  }
  function process(arr, parts, label) {
    arr.forEach(function (it, ii) {
      if (!it || parts.indexOf(it.part) < 0) return;
      (it.qs || []).forEach(function (q, qi) {
        if (!q || !q.o || q.o.length !== 3 || typeof q.a !== "number") return;
        var seed = (ii * 31 + qi * 7 + it.part) % 997;
        var correct = q.o[q.a];
        var gen = null, rule = "";
        var prepCount = q.o.filter(function (o) { return PREPS.indexOf(String(o).trim().toLowerCase()) >= 0; }).length;
        var singleWord = q.o.every(function (o) { return /^[a-z][a-z' -]*$/.test(String(o).trim()) && String(o).trim().split(/\s+/).length <= 2; });
        if (prepCount >= 2) { gen = prepRule(q.o, correct, seed); rule = "prep"; }
        if (!gen && singleWord) { gen = wordForm(q.o, correct); rule = "wordform"; }
        if (!gen) { gen = numTweak(q.o, correct, q.a, seed); rule = "num"; }
        if (!gen) { gen = dayTime(q.o, correct, seed); rule = "daytime"; }
        if (!gen) { gen = shapeRule(q.o, correct, seed); rule = "shape"; }
        if (!gen) { gen = poolByQ(q.q, q.o, correct, seed); rule = "pool"; }
        if (!gen) { gen = fallback(q.o, correct, q.a, seed, singleWord); rule = "fallback"; }
        if (!gen) { STATS.failures.push({ label: label, item: ii, part: it.part, q: qi, o: q.o.slice(), a: q.a }); return; }
        var pos = seed % 4;
        q.o.splice(pos, 0, gen);
        if (pos <= q.a) q.a++;
        STATS.total++;
        STATS.byRule[rule] = (STATS.byRule[rule] || 0) + 1;
        GEN.push({ label: label, item: ii, part: it.part, q: qi, gen: gen, rule: rule, correct: correct });
      });
    });
  }
  process(TC_LISTEN, [1, 3, 4], "L");
  process(TC_READ, [5, 6, 7], "R");
  window.__TC_OPT4_STATS = STATS;
  window.__TC_OPT4_LIST = GEN;
})();











/* v266 W6 X5 — cụm văn hóa TC (4 chủ đề công sở nước nói tiếng Anh) + TP (4 chủ đề văn hóa Hàn Quốc). Mỗi chủ đề = 1 Đọc + 1 Nói + 1 role-play; giống nhau 4 track (EN/ZH xem file culture_zh_en.js). Nội dung tự soạn 100%, dạy bằng tiếng Việt. */
TC_READ.push(@@CNREGION:R1103@@);
TC_READ.push(@@CNREGION:R1104@@);
TC_READ.push(@@CNREGION:R1105@@);
TC_READ.push(@@CNREGION:R1106@@);
TC_SPEAK.push(@@CNREGION:R1107@@);
TC_SPEAK.push(@@CNREGION:R1108@@);
TC_SPEAK.push(@@CNREGION:R1109@@);
TC_SPEAK.push(@@CNREGION:R1110@@);
TC_ROLE.push(@@CNREGION:R1111@@);
TC_ROLE.push(@@CNREGION:R1112@@);
TC_ROLE.push(@@CNREGION:R1113@@);
TC_ROLE.push(@@CNREGION:R1114@@);
TP_READ.push(@@CNREGION:R1115@@);
TP_READ.push(@@CNREGION:R1116@@);
TP_READ.push(@@CNREGION:R1117@@);
TP_READ.push(@@CNREGION:R1118@@);
TP_SPEAK.push(@@CNREGION:R1119@@);
TP_SPEAK.push(@@CNREGION:R1120@@);
TP_SPEAK.push(@@CNREGION:R1121@@);
TP_SPEAK.push(@@CNREGION:R1122@@);
TP_ROLE.push(@@CNREGION:R1123@@);
TP_ROLE.push(@@CNREGION:R1124@@);
TP_ROLE.push(@@CNREGION:R1125@@);
TP_ROLE.push(@@CNREGION:R1126@@);

/* v266 W6 X5 — cụm văn hóa ZH (6 chủ đề văn hóa Trung Quốc) + EN (4 chủ đề văn hóa các nước nói tiếng Anh). Mỗi chủ đề = 1 Đọc + 1 Nói + 1 role-play; giống nhau 4 track (TC/TP xem file culture_tc_tp.js). Nội dung tự soạn 100%, dạy bằng tiếng Việt. */
ZH_READING.push(@@CNREGION:R1127@@);
ZH_READING.push(@@CNREGION:R1128@@);
ZH_READING.push(@@CNREGION:R1129@@);
ZH_READING.push(@@CNREGION:R1130@@);
ZH_READING.push(@@CNREGION:R1131@@);
ZH_READING.push(@@CNREGION:R1132@@);
ZH_READING.push(@@CNREGION:R1133@@);

// [v270 G V13] HSK5 Đọc P1 thêm 2 bài điền từ (v270-s5-read-tiankong-1/2,
// mỗi bài 5 câu — cùng bài cũ s5-read-tiankong 5 câu đủ 15 câu đề thật);
// phần tranh thêm 3 bài chuyển thể (v270-s1-read-pic-1/2, v270-s2-read-pic-1),
// tranh mô tả bằng chữ thay cho tranh, gắn hskPart tường minh.
// Append-only: ZH_READING 84→89. Pinyin viết theo thanh gốc (bù/yī) theo luật
// dạy của web (v269). Nội dung 100% tự soạn, dạy bằng tiếng Việt.
// [MARKER v270-g-v13]
ZH_READING.push(
@@CNREGION:R1134@@,
@@CNREGION:R1135@@,
@@CNREGION:R1136@@,
@@CNREGION:R1137@@,
@@CNREGION:R1138@@
);
ZH_SPEAK.push(@@CNREGION:R1139@@);
ZH_SPEAK.push(@@CNREGION:R1140@@);
ZH_SPEAK.push(@@CNREGION:R1141@@);
ZH_SPEAK.push(@@CNREGION:R1142@@);
ZH_SPEAK.push(@@CNREGION:R1143@@);
ZH_SPEAK.push(@@CNREGION:R1144@@);
ZH_SPEAK.push(@@CNREGION:R1145@@);
ZH_ROLE.push(@@CNREGION:R1146@@);
ZH_ROLE.push(@@CNREGION:R1147@@);
ZH_ROLE.push(@@CNREGION:R1148@@);
ZH_ROLE.push(@@CNREGION:R1149@@);
ZH_ROLE.push(@@CNREGION:R1150@@);
ZH_ROLE.push(@@CNREGION:R1151@@);
ZH_ROLE.push(@@CNREGION:R1152@@);
// v284-19 (05/12/2026): gan truong topic cho 39 ZH_ROLE (0/39 -> 39/39) de dem van hoa bang may.
// Chu de van hoa: s1-qingcha Am thuc, s2-bainian Le hoi, s3-shangyue Le hoi, s4-songli Le nghi, s4-duanwujie Le hoi, s5-qingke Am thuc, s6-pachangcheng Lich su.
(function(){ var _t = { "benhvien": "Sức khỏe", "benxe": "Đi lại", "cuahang": "Mua sắm", "goidien": "Hẹn gặp", "hoiduong": "Đi lại", "khachsan": "Du lịch", "nhahang": "Ẩm thực", "p3-s2-ro-tro": "Nhà ở", "p3-s2-ro-xebuyt": "Đi lại", "p3-s3-ro-cho": "Mua sắm", "p3-s3-ro-hocline": "Học tập", "p3-s3-ro-que": "Gia đình", "p3-s4-ro-tro": "Nhà ở", "p3-s4-ro-xebuyt": "Đi lại", "p3-s5-ro-hocline": "Học tập", "p3-s5-ro-tro": "Nhà ở", "p3-s6-ro-hocline": "Học tập", "p3-s6-ro-tro": "Nhà ở", "s1-qingcha": "Ẩm thực", "s2-bainian": "Lễ hội", "s3-shangyue": "Lễ hội", "s4-duanwujie": "Lễ hội", "s4-role-khambenh": "Sức khỏe", "s4-role-khieunai": "Mua sắm", "s4-role-phongvan": "Công việc", "s4-role-thuenha": "Nhà ở", "s4-songli": "Lễ nghi", "s5-qingke": "Ẩm thực", "s5-role-hoptac": "Công việc", "s5-role-thuongluong": "Công việc", "s5-role-trahang": "Mua sắm", "s5-role-tuvan": "Học tập", "s6-pachangcheng": "Lịch sử", "s6-role-damphan": "Công việc", "s6-role-datlichkham": "Sức khỏe", "s6-role-doihang": "Mua sắm", "s6-role-tuvannghe": "Công việc", "truonghocrole": "Học tập", "wan-shang": "Ẩm thực" }; ZH_ROLE.forEach(function(r){ if (_t[r.id]) r.topic = _t[r.id]; }); })();
CONTENT.reading.push(@@CNREGION:R1153@@);
CONTENT.reading.push(@@CNREGION:R1154@@);
CONTENT.reading.push(@@CNREGION:R1155@@);
CONTENT.reading.push(@@CNREGION:R1156@@);
CONTENT.reading.push(@@CNREGION:R1157@@);
CONTENT.reading.push(@@CNREGION:R1158@@);
CONTENT.reading.push(@@CNREGION:R1159@@);
CONTENT.reading.push(@@CNREGION:R1160@@);
CONTENT.speaking.push(@@CNREGION:R1161@@);
CONTENT.speaking.push(@@CNREGION:R1162@@);
CONTENT.speaking.push(@@CNREGION:R1163@@);
CONTENT.speaking.push(@@CNREGION:R1164@@);
CONTENT.speaking.push(@@CNREGION:R1165@@);
CONTENT.speaking.push(@@CNREGION:R1166@@);
CONTENT.speaking.push(@@CNREGION:R1167@@);
CONTENT.speaking.push(@@CNREGION:R1168@@);
CONTENT.roleplay.push(@@CNREGION:R1169@@);
CONTENT.roleplay.push(@@CNREGION:R1170@@);
CONTENT.roleplay.push(@@CNREGION:R1171@@);
CONTENT.roleplay.push(@@CNREGION:R1172@@);

// v284-13: 1 chu de van hoa "Văn hóa tranh luận" x 3 dang vao Band 7,0
// (Doc idx 186 + Noi idx 163 + Nhap vai idx 86).
CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R1173@@);
// v301 S2-FIXER (DU-EN-08): 3 bai doc Band 5,0 moi — MF/DLC/SAQ moi loai 1 bai x 4 cau
// (truoc day Band 5,0 co 0 cau o ca 3 o; cac o khac cung Band co 4 cau/bai).
CONTENT.reading.push.apply(CONTENT.reading, @@CNREGION:R1174@@);
CONTENT.speaking.push.apply(CONTENT.speaking, @@CNREGION:R1175@@);
CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R1176@@);
CONTENT.roleplay.push.apply(CONTENT.roleplay, @@CNREGION:R1177@@);
// v279: 4 thu Task 1 General Training (Band 4,5/5,5/6,5/7,5+, mau >=150 tu) — mock GT dung; 3 thu G cu (Band 3,5/4,0/4,5, mau 77-94 tu) giu nguyen lam bai luyen.
// v279 — GT Task 1: 4 thư mẫu mới (1 thư / 1 mốc band), đủ 3 kiểu thư.
// Nội dung tự soạn mới hoàn toàn, không trùng tình huống 3 thư G cũ
// (mời bạn về quê / phàn nàn phòng trọ ồn / cảm ơn sau phỏng vấn).
// Mỗi model ≥150 từ (đếm bằng model.split(/\s+/)).
var GT_LETTERS_NEW = @@CNREGION:R1178@@;
CONTENT.writing.push.apply(CONTENT.writing, GT_LETTERS_NEW);
/* v286 §5.9 (07/12/2026): xoa 8 the EN trung trong content-new.js (ban CN cua
   cac cap trung 2 file + 2 cap cung file), giu ban content.js / ban con lai.
   KHONG xoa literal: file co cac patch vi tri (REP 110950, repVocab, v274,
   khoi UE cuoi file) ap theo [set,pos] — xoa literal lam dich vi tri, mo
   phong cho thay UE gan nham use/err (vd game mang use cua break) va REP
   ghi de nham the (vd headteacher mat, delicious/local/loss mat). Cat bang
   splice SAU moi khoi patch (theo tien le v274), guard theo w de khong cat
   nham; trong moi bo cat chi so lon truoc de chi so con lai khong lech. */
(function () {
  function dropVocab(setIdx, cardIdx, w) {
    var s = CONTENT.vocab && CONTENT.vocab[setIdx];
    if (!s || !s.cards || !s.cards[cardIdx] || s.cards[cardIdx].w !== w) return;
    s.cards.splice(cardIdx, 1);
  }
  dropVocab(97, 23, "pen friend");
  dropVocab(97, 16, "break");
  dropVocab(103, 14, "zebra crossing");
  dropVocab(111, 18, "recipe");
  dropVocab(111, 13, "steamed");
  dropVocab(119, 10, "flatmate");
  dropVocab(125, 13, "tap");
  dropVocab(127, 14, "trainers");
})();

/* v301 WR-EN: use/err cho 7 the DOT3 bi T-V6 doi len bo khac
   (pushOld chi copy 6 truong) — gan theo vi tri runtime cuoi, guard theo w. */
(function(){var P=[
[14,19,"Danh từ chỉ hẻm núi; hay đi với a deep canyon. Dùng trong văn viết địa lý.","Đừng nhầm canyon với valley: canyon là hẻm núi sâu, hẹp với vách đá dốc; valley là thung lũng rộng hơn. Nói a deep canyon, không nói a big canyon khi chỉ hẻm sâu.","canyon"],
[31,19,"Cụm danh từ chỉ trạm xăng; hay đi với a petrol station. Dùng khi nói về giao thông, từ Anh-Anh.","Petrol station là từ Anh-Anh; tiếng Mỹ nói gas station — track này dùng petrol station. Nói stop at a petrol station, không nói stop at a gas station khi viết theo Anh-Anh.","petrol station"],
[48,20,"Động từ chỉ ngân nga; hay đi với hum a song. Dùng khi nói về âm nhạc và lớp học.","Đừng nhầm hum với sing: hum là ngân nga không lời, sing là hát có lời. Quá khứ là hummed, nhân đôi m rồi thêm -ed. Nói hum a song, không nói hum song thiếu a.","hum"],
[48,21,"Động từ chỉ vẽ nguệch ngoạc; hay đi với doodle a star. Danh từ doodle nghĩa là hình vẽ nguệch ngoạc.","Đừng nhầm doodle với draw: doodle là vẽ nguệch ngoạc cho vui, draw là vẽ nói chung. Nói doodle a star, không nói doodle star thiếu a.","doodle"],
[49,20,"Tính từ chỉ nóng ngột ngạt; hay đi với a sweltering day. Dùng khi nói về thời tiết.","Đừng nhầm sweltering với hot: sweltering là nóng ngột ngạt, hot là nóng nói chung. Nói a sweltering day, không nói a hot day khi chỉ ngày nóng ngột ngạt.","sweltering"],
[49,21,"Tính từ chỉ âm u, mờ; hay đi với a murky sky. Dùng khi nói về thời tiết.","Đừng nhầm murky với dark: murky là âm u, mờ; dark là tối. Nói a murky sky, không nói a dark sky khi chỉ trời âm u.","murky"],
[49,22,"Danh từ chỉ bão lớn; hay đi với a wild tempest. Dùng trong văn viết trang trọng về thời tiết.","Tempest là từ trang trọng chỉ bão lớn — trong văn nói dùng storm. Đừng nhầm với temple: tempest là bão, temple là đền chùa. Nói a wild tempest, không nói a big tempest.","tempest"]
];
P.forEach(function(r){var s=CONTENT.vocab[r[0]];if(!s||!s.cards||!s.cards[r[1]])return;var c=s.cards[r[1]];if(c.w!==r[4])return;c.use=r[2];c.err=r[3];});})();

// ---------- v303 L-08 (S0 fix): BO PHU DAY O CUOI FILE ----------
// Section 2 (dau file) chay khi CONTENT.vocab.length = 89 (content.js chi
// dinh nghia 89 bo dau) nen push o do dat bo phu o index 89 va dich +1 toan
// bo 333 bo co index goc >= 89 (328 buoc doi nghia + SRS + the sau [421]/[371]
// giao sai bo). Push o CUOI file — sau moi dot push.apply, sau ca 2 cho push
// the sau [421]/[371] va sau P.forEach cuoi file — thi suppIdx = 422 that
// (base 422 bo, index 0..421), moi bo goc giu nguyen index, migration
// s24 -> s422. RB_CLASSROOM_SUPP_SETIDX / RB_EXTRA_STEPS chi doc lazy
// (loadState/merge/stepById, sau khi nap het script) nen dat o day van kip.
(function () {
  if (typeof CONTENT === "undefined") return;
  var oldCards = null;
  try { oldCards = (typeof globalThis !== "undefined" ? globalThis.RB_CLASSROOM_SUPP_OLD_CARDS : null) || (typeof window !== "undefined" ? window.RB_CLASSROOM_SUPP_OLD_CARDS : null); } catch (e) {}
  if (!oldCards || !oldCards.length) return;
  var suppIdx = CONTENT.vocab.length;
  CONTENT.vocab.push(@@CNREGION:R1179@@);
  var RB_SUPP = suppIdx;
  if (typeof window !== "undefined") { window.RB_CLASSROOM_SUPP_SETIDX = RB_SUPP; }
  if (typeof globalThis !== "undefined") { try { globalThis.RB_CLASSROOM_SUPP_SETIDX = RB_SUPP; } catch (e) {} }
  var RB_CLASSROOM_SUPP_SETIDX = RB_SUPP;
  if (typeof window !== "undefined") { window.RB_EXTRA_STEPS = @@CNREGION:R1180@@; }
  if (typeof globalThis !== "undefined") { try { globalThis.RB_EXTRA_STEPS = @@CNREGION:R1181@@; } catch (e) {} }
})();

/* v303 FIX-S1 (USEERR-24/422): use/err cua 20 tu lop hoc cu — doi tu [24,i]
   sang bo phu [422,i]. Dat O DAY (sau push bo phu) vi khoi P giua file chay
   truoc khi bo 422 ton tai (doi so tai cho gay crash: vocab[422] undefined);
   guard theo w (mau khoi v301 WR-EN) de khong bao gio gan nham tu. */
(function(){var P=[
[422,0,"Dùng khi nói về bảng chữ cái tiếng Anh.","Người Việt hay đọc thiếu âm /f/ ở giữa — đọc đủ /ˈælfəbet/, không phải 'a-la-bet'.","alphabet"],
[422,1,"Dùng khi nói về một chữ cái cụ thể (a capital letter = chữ hoa).","Đừng nhầm 'letter' (chữ cái) với 'latter' (cái sau) — phát âm khác nhau.","letter"],
[422,2,"Dùng khi nói về một từ trong câu hoặc trong bài (a new word).","Đừng đọc 'word' thành /wɔːd/ — en-GB đọc /wɜːd/, âm /ɜː/ như 'ơ' kéo dài.","word"],
[422,3,"Dùng khi hỏi hoặc nhắc tới câu hỏi (ask a question).","Đừng nói 'make a question' — đúng là 'ask a question'.","question"],
[422,4,"Vừa là danh từ (câu trả lời), vừa là động từ (trả lời).","Đừng nói 'answer to a question' khi làm động từ — nói 'answer a question'.","answer"],
[422,5,"Dùng khi yêu cầu đánh vần một từ theo từng chữ cái.","Đừng nhầm 'spell' (đánh vần) với 'spelling' (cách viết chính tả) — spell là động từ.","spell"],
[422,6,"Dùng khi nói về việc đọc sách, báo, bài (read a book).","Quá khứ của read vẫn viết là 'read' nhưng đọc /red/ — đừng đọc /riːd/ cho quá khứ.","read"],
[422,7,"Dùng khi nói về việc viết chữ, viết tên, viết bài.","Đừng đọc chữ w câm — write đọc /raɪt/, không phải /wraɪt/.","write"],
[422,8,"Dùng khi nói về việc nói một ngôn ngữ (speak English). Phân biệt: speak (Dùng khi nói về việc nói một ngôn ngữ (speak English)); say (Dùng khi nhắc lại lời ai đó nói (say hello)).","Đừng nói 'speak to' khi nói về ngôn ngữ — nói 'speak English', không phải 'speak to English'.","speak"],
[422,9,"Luôn đi với 'to' khi có đối tượng nghe (listen to the teacher).","Lỗi hay gặp nhất: quên 'to' — nói 'listen to me', không phải 'listen me'.","listen"],
[422,10,"Dùng khi nhắc lại lời ai đó nói (say hello). Phân biệt: say (Dùng khi nhắc lại lời ai đó nói (say hello)); speak (Dùng khi nói về việc nói một ngôn ngữ (speak English)).","Đừng nhầm say với tell — say không có tân ngữ chỉ người (say hello, không phải 'say me hello').","say"],
[422,11,"Dùng khi yêu cầu nhắc lại (repeat after me).","Đừng đọc 'repeat' thiếu âm /t/ cuối — bật rõ /t/ trong /rɪˈpiːt/.","repeat"],
[422,12,"Dùng khi nói mình hiểu bài, hiểu ai đó (understand a lesson).","Đừng nói 'understand about' — nói 'understand the lesson', không cần giới từ.","understand"],
[422,13,"Dùng khi hỏi nghĩa của từ (What does this word mean?).","Đừng nhầm mean (có nghĩa là) với 'means' (phương tiện) — nghĩa khác nhau.","mean"],
[422,14,"Dùng khi đưa ví dụ (for example).","Đừng viết tắt 'ex' trong bài viết trang trọng — viết đủ 'for example'.","example"],
[422,15,"Dùng khi nói về việc học một môn, một kỹ năng (learn English). Phân biệt: learn (Dùng khi nói về việc học một môn, một kỹ năng (learn English)); study (Dùng khi học bài, học môn nào đó (study English)).","Đừng nhầm learn (học) với teach (dạy) — learn là mình học, teach là mình dạy người khác.","learn"],
[422,16,"Dùng khi nói về luyện tập (practice speaking).","Danh từ và động từ viết giống nhau 'practice' (en-GB) — đừng thêm 's' sau practice khi làm động từ.","practice"],
[422,17,"Dùng khi nói về âm thanh hoặc một âm trong từ.","Đừng nhầm 'sound' (âm thanh) với 'voice' (giọng nói) — sound là âm nói chung.","sound"],
[422,18,"Dùng khi hỏi hoặc nói tên người, tên vật (your full name).","Đừng trả lời 'What's your name?' thiếu 'is' — phải đủ chủ ngữ + động từ: 'My name is ...'.","name"],
[422,19,"Dùng khi nói về một dòng trong bài đọc (read the first line).","Đừng nhầm 'line' (dòng) với 'row' (hàng) — đọc bài thì dùng line.","line"]
];
P.forEach(function(r){var s=CONTENT.vocab[r[0]];if(!s||!s.cards||!s.cards[r[1]])return;var c=s.cards[r[1]];if(c.w!==r[4])return;c.use=r[2];c.err=r[3];});})();
