/* stripV271 — SUA 01/12 v271: strip thay doi v271 truoc khi so v202 voi
   backup-v201-pre. Sinh TU DONG tu dong cu/moi that (xem scratch-v271/build_strip_v271.py).
   VIDEO_NEW 92 -> 93: 4 muc cu tp-w10/tp-w12/tp-w17/tp-w18 duoc thay bang 5 muc moi
   tp-w10a/b/c + tp-w17a/b; 3 muc tp-w1/tp-w2/tp-w11 sua tai cho (note + channel tp-w11).
   (a) MAP 1:1 ba dong sua tai cho ve dang cu (khoa = normLine202(dong moi), tinh luc chay).
   (b) Thay khoi 3 dong tp-w10a/b/c -> dong tp-w10 cu; khoi 2 dong tp-w17a/b -> dong tp-w17 cu.
   (c) Chen lai dong tp-w12 cu sau dong tp-w11 + dong tp-w18 cu sau dong tp-w17
       (chi khi chua co — tren BAK da co san nen no-op).
   Ap ca 2 phia: BAK khong co khoa/dong moi nen no-op.
   THU TU CHUOI (quan trong): stripV271 PHAI chay TRUOC stripV269 — dong tp-w10/tp-w11
   khoi phuc o day la dang v270 (= dang v269) nen stripV269 moi map tiep ve dang truoc v269;
   neu de stripV271 ngoai cung (sau stripV269) thi test_v201 lech 2 dong (tp-w10/tp-w11).
   Vi vay trong test_v201, stripV271 nam TRONG CUNG: stripV256(stripV271(...)). */
const V271_OLD_TP_W1 = `  { key: "tp-w1", track: "tp", kind: "day", id: "SDwXsjkCqvM", title: "Vì sao học ngoại ngữ phải bắt đầu từ đôi tai (TOPIK 4)", channel: "Korea Whispers", lang: "Tiếng Hàn + phụ đề tiếng Việt từng câu", level: "TOPIK 4 · Nghe", note: "Bài nói tiếng Hàn trình độ TOPIK 4, có chữ Hàn và phụ đề tiếng Việt từng câu.", verify: "C" },`;
const V271_OLD_TP_W2 = `  { key: "tp-w2", track: "tp", kind: "day", id: "dE3EN9K78Q8", title: "Korean TOPIK Level 1: 1.280 từ, 2.560 ví dụ, 34 phần", channel: "Haru Korean", lang: "Chọn được 13 ngôn ngữ lồng tiếng/phụ đề (gồm tiếng Việt)", level: "TOPIK 1 · Từ vựng", note: "Video dài khoảng 5 giờ 25 phút — học từng phần theo chương, đừng xem một lèo.", verify: "C" },`;
const V271_OLD_TP_W10 = `  { key: "tp-w10", track: "tp", kind: "day", id: "wyIw_kns1Qw", title: "TOPIK II Listening kỳ 99, giải chi tiết câu 21–50", channel: "blog topik", lang: "Dịch Hàn–Việt", level: "TOPIK II · Nghe", note: "Giải chi tiết đề nghe thật kỳ 99 câu 21–50, phân tích đáp án đúng/sai, dịch Hàn–Việt.", verify: "B" },`;
const V271_OLD_TP_W11 = `  { key: "tp-w11", track: "tp", kind: "day", id: "zaX-UNYyEXg", title: "TOPIK 2급: 300 từ và 600 ví dụ, nghe–nói", channel: "LAOAGIT", lang: "Phụ đề gồm tiếng Việt", level: "TOPIK 2 · Từ vựng", note: "300 từ TOPIK cấp 2, mỗi từ đọc 3 lần kèm 2 ví dụ; phụ đề có tiếng Việt.", verify: "B" },`;
const V271_OLD_TP_W12 = `  { key: "tp-w12", track: "tp", kind: "day", id: "C5BqcnGyIKo", title: "Luyện nghe TOPIK II dạng 10 (câu 29–30), 12 đề chính thức", channel: "huongiu", lang: "Phụ đề + đáp án", level: "TOPIK II · Nghe", note: "Luyện nghe theo dạng từ 12 đề TOPIK chính thức, có phụ đề và đáp án.", verify: "B" },`;
const V271_OLD_TP_W17 = `  { key: "tp-w17", track: "tp", kind: "day", id: "oopFuj6Tomk", title: "LUYỆN NGHE TOPIK II LISTENING | 8 đề chính thức theo dạng #3 [9-12] | DỊCH HIỂU + ĐÁP ÁN", channel: "huongiu", lang: "Dịch Hàn–Việt + đáp án", level: "TOPIK II · Nghe", note: "Luyện nghe TOPIK II theo dạng 3 (nhóm câu 9–12): 8 đề chính thức, dịch hiểu + đáp án.", verify: "B" },`;
const V271_OLD_TP_W18 = `  { key: "tp-w18", track: "tp", kind: "day", id: "vFHlKUeZP5o", title: "Luyện nghe TOPIK II Sách Yonsei | Dạng 5: Câu 17~20 trình độ TOPIK cấp 4,5,6", channel: "blog topik", lang: "Dịch Hàn–Việt", level: "TOPIK II · Nghe", note: "Luyện nghe TOPIK II sách Yonsei, dạng 5 (câu 17–20, trình độ TOPIK cấp 4–6): dịch và giải chi tiết hội thoại.", verify: "B" },`;
const V271_NEW_TP_W1 = `  { key: "tp-w1", track: "tp", kind: "day", id: "SDwXsjkCqvM", title: "Vì sao học ngoại ngữ phải bắt đầu từ đôi tai (TOPIK 4)", channel: "Korea Whispers", lang: "Tiếng Hàn + phụ đề tiếng Việt từng câu", level: "TOPIK 4 · Nghe", note: "Bài nói tiếng Hàn trình độ TOPIK 4, có chữ Hàn và phụ đề tiếng Việt từng câu. Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay), chưa có.", verify: "C" },`;
const V271_NEW_TP_W2 = `  { key: "tp-w2", track: "tp", kind: "day", id: "dE3EN9K78Q8", title: "Korean TOPIK Level 1: 1.280 từ, 2.560 ví dụ, 34 phần", channel: "Haru Korean", lang: "Chọn được 13 ngôn ngữ lồng tiếng/phụ đề (gồm tiếng Việt)", level: "TOPIK 1 · Từ vựng", note: "Video dài khoảng 5 giờ 25 phút — học từng phần theo chương, đừng xem một lèo. Video gốc có thể chọn lồng tiếng hoặc phụ đề tiếng Việt. Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay, 34 phần), chưa có.", verify: "C" },`;
const V271_NEW_TP_W11 = `  { key: "tp-w11", track: "tp", kind: "day", id: "zaX-UNYyEXg", title: "TOPIK 2급: 300 từ và 600 ví dụ, nghe–nói", channel: "Vanavita[숲의숨결]", lang: "Phụ đề gồm tiếng Việt", level: "TOPIK 2 · Từ vựng", note: "300 từ TOPIK cấp 2, mỗi từ đọc 3 lần kèm 2 ví dụ; phụ đề có tiếng Việt. Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay), chưa có.", verify: "B" },`;

function stripV271(lines, normLine202) {
  let out = lines.slice();
  const norm = normLine202 || function (L) { return L; };
  function idxOf(key) { for (let i = 0; i < out.length; i++) { if (out[i].indexOf('key: "' + key + '"') >= 0) return i; } return -1; }
  /* (b) Thay khoi moi -> dong cu (truoc MAP de chi so MAP khong lech). */
  let i = idxOf("tp-w10a");
  if (i >= 0 && out[i + 1] && out[i + 1].indexOf('key: "tp-w10b"') >= 0 && out[i + 2] && out[i + 2].indexOf('key: "tp-w10c"') >= 0) { out.splice(i, 3, V271_OLD_TP_W10); }
  i = idxOf("tp-w17a");
  if (i >= 0 && out[i + 1] && out[i + 1].indexOf('key: "tp-w17b"') >= 0) { out.splice(i, 2, V271_OLD_TP_W17); }
  /* (c) Chen lai dong cu da xoa (chi khi chua co — tren BAK no-op). */
  if (idxOf("tp-w12") < 0) { const j = idxOf("tp-w11"); if (j >= 0) out.splice(j + 1, 0, V271_OLD_TP_W12); }
  if (idxOf("tp-w18") < 0) { const j = idxOf("tp-w17"); if (j >= 0) out.splice(j + 1, 0, V271_OLD_TP_W18); }
  /* (a) MAP 1:1 ba dong sua tai cho ve dang cu. */
  const MAP = {};
  MAP[norm(V271_NEW_TP_W1)] = V271_OLD_TP_W1;
  MAP[norm(V271_NEW_TP_W2)] = V271_OLD_TP_W2;
  MAP[norm(V271_NEW_TP_W11)] = V271_OLD_TP_W11;
  out = out.map(function (L) { const k = norm(L); return MAP[k] !== undefined ? MAP[k] : L; });
  return out;
}
module.exports = { stripV271: stripV271 };
