// A4-b FIX F1 (v308) — 2 câu P5 mới cho thi thử TOEIC chặng A1 (200).
// Biến: TC_MOCK200_R_FIX_F1 — 2 câu, nối vào cuối TC_MOCK200_R_B khi integrator áp dụng:
//   R: TC_MOCK200_R.concat(TC_MOCK200_R_B, TC_MOCK200_R_FIX_F1)
//   (sau khi đã XÓA 2 câu P6 yếu trong lõi theo ghi chú A4B_FIX_F1F2_patch.md §2).
// Mục đích: cân bằng Đọc thi thử A1 từ P5 16 / P6 12 / P7 32 thành P5 18 / P6 10 / P7 32
// (tổng Đọc vẫn 60 câu, tổng bài vẫn 120 câu), khớp chuẩn rút gọn của web (m450: P5 18 / P6 10).
// Dạng câu đúng như 16 câu P5 hiện có (câu tiếng Anh điền chỗ trống, 4 lựa chọn, đáp án duy nhất
// đúng, giải thích tiếng Việt ngắn). 2 điểm ngữ pháp chưa có trong 16 câu P5 hiện có:
//   (1) have/has theo chủ ngữ số nhiều; (2) trợ động từ does trong câu hỏi hiện tại đơn.
var TC_MOCK200_R_FIX_F1 = [
{ part: 5, q: "They ___ lunch at 12 o'clock every day.", o: ["has", "have", "having", "had"], a: 1, why: "Chủ ngữ số nhiều “they” + việc lặp lại (“every day”) → hiện tại đơn: have." },
{ part: 5, q: "What time ___ the movie start?", o: ["does", "do", "is", "are"], a: 0, why: "Câu hỏi với động từ thường ở hiện tại đơn, chủ ngữ số ít “the movie” → trợ động từ “does”." }
];
