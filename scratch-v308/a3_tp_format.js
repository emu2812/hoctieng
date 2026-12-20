// ============================================================================
// BK_FORMAT_TP — Khối "Format thi TOPIK hiện tại" (Đợt A(3), bản v308)
// Agent track TOPIK — 19/12/2026. CHỈ SOẠN DỮ LIỆU — KHÔNG sửa cây nháp.
// ----------------------------------------------------------------------------
// FILE ĐÍCH: ~/workspace/ielts-rebuild/content-new.js
// VỊ TRÍ ĐẶT: ngay sau mảng BK_FORMAT (kết thúc ở dòng ~2170).
//   var BK_FORMAT_TP = [ ... ];   (6 mục, cùng dạng { old, now } như BK_FORMAT)
// RENDER: KHÔNG sửa viewStandards() ở đây — lead làm patch render chung sau.
//   Khi render, dòng ghi chú trong viewStandards() hiện tại:
//   "Chỉ có format IELTS trên web — các kỳ thi HSK/TOEIC/TOPIK chưa có
//    khối format riêng." cần sửa theo (TOPIK đã có khối riêng từ bản này).
// MẪU: BK_FORMAT ở content-new.js:2153 (6 mục { old, now }); render mẫu ở
//   viewStandards() index.html:9048 dạng <div class="qblock">…</div>.
// ----------------------------------------------------------------------------
// NGUỒN ĐỐI CHIẾU (đã kiểm, không bịa số liệu):
//   [1] AUDIT_TOPIK.md §2.6 (soát live v307, 19/12/2026): thi thử PBT/IBT,
//       thang điểm, ngưỡng cấp, bài mẫu Viết 51–54, 2 dạng Nghe mới IBT.
//   [2] Intro thi thử trên live v307 (index.html:40542, 40612, 40729):
//       PBT I 70 câu/100 phút/thang 200; PBT II 104 nhiệm vụ, buổi 1
//       Nghe + Viết 110 phút, nghỉ 30 phút, buổi 2 Đọc 70 phút;
//       IBT I 52 câu/70 phút/thang 400; IBT II 63 nhiệm vụ/125 phút/
//       thang 600; IBT bỏ dạng 52; ngưỡng IBT 121/236 và 191/291/361/431.
//   [3] Đối chiếu lại bằng web search 19/12/2026 với các nguồn dẫn quy định
//       NIIED (topik.go.kr / NIIED): lightning-topik.com/exam/ibt-vs-pbt/,
//       kioki.app, kungfucius.com, seda.coko.kr (FAQ dẫn thông báo NIIED về
//       cải tổ IBT từ kỳ IBT lần 5, 22/02/2025), freeexampath.com,
//       learnwithnatives.com (Nghe TOPIK II theo số câu, đề 91 và 102),
//       topiknepal.com (cấu trúc theo số câu Nghe/Đọc/Viết).
//       Tất cả số câu, thời gian, thang điểm, ngưỡng cấp trong mảng dưới
//       khớp cả 3 nguồn [1][2][3]. Chưa mở đọc trực tiếp topik.go.kr
//       (trang NIIED tiếng Hàn, cần đăng nhập/khám phá thêm) — số liệu dưới
//       đã hội tụ qua nhiều nguồn thứ cấp dẫn NIIED, không phải nguồn đơn lẻ.
// ----------------------------------------------------------------------------
// LƯU Ý QUAN TRỌNG — SỬA SO VỚI BRIEF GIAO (brief ghi sai, đã kiểm lại):
//   Brief giao mục 2 ghi "110 phút Nghe+Đọc + 70 phút Viết (2 buổi)".
//   ĐÂY LÀ SAI. Đúng theo đề thật và intro thi thử trên live:
//   buổi 1 = Nghe 60 phút + Viết 50 phút = 110 phút, nghỉ 30 phút,
//   buổi 2 = Đọc 70 phút. Tổng 180 phút. Mảng dưới ghi theo bản đúng.
//   (Nguồn: index.html:40612 + search [3]: "Session 1 Listening 60 +
//   Writing 50; Session 2 Reading 70; Session 1 lasts 110 minutes".)
// ----------------------------------------------------------------------------
// CÁCH VIẾT: tiếng Việt đơn giản, câu ngắn, một thông tin một lần (QT-23).
// Mỗi mục: old = điều sách cũ hay ghi sai/chung chung; now = format hiện
// tại đúng chuẩn. Không dạy chi tiết dạng bài — chi tiết ở bài học.
// ============================================================================
var BK_FORMAT_TP = [
  { old: "Sách cũ hay ghi chung chung “TOPIK I thi Nghe và Đọc” mà không nói rõ có bao nhiêu câu, thi bao lâu, thang điểm bao nhiêu.",
    now: "TOPIK I (cấp 1–2), thi trên giấy: Nghe 30 câu (40 phút) + Đọc 40 câu (60 phút) = 70 câu, 100 phút, thang điểm 200. Cấp 1 từ 80 điểm. Cấp 2 từ 140 điểm. Dưới 80 điểm thì chưa đạt cấp nào." },
  { old: "Sách cũ có khi ghi “TOPIK II chỉ thi Nghe + Đọc”, hoặc ghi chung “110 phút Nghe + Đọc, 70 phút Viết”.",
    now: "TOPIK II (cấp 3–6), thi trên giấy: Nghe 50 câu (60 phút) + Đọc 50 câu (70 phút) + Viết 4 nhiệm vụ (50 phút) = 104 nhiệm vụ, thang điểm 300 (Viết 100 điểm). Thi 2 buổi: buổi 1 Nghe + Viết 110 phút, nghỉ 30 phút, buổi 2 Đọc 70 phút. Cấp 3 từ 120 điểm. Cấp 4 từ 150 điểm. Cấp 5 từ 190 điểm. Cấp 6 từ 230 điểm. Phần Viết của web chỉ tự chấm theo bảng tiêu chí, không cộng điểm vào cấp." },
  { old: "Sách cũ viết cho thi giấy, chưa nhắc thi trên máy tính (IBT). Có sách cũ ghi IBT là 60 câu, 85 phút — đó là số liệu cũ, nay đã sai.",
    now: "Thi trên máy (IBT), áp dụng từ kỳ IBT lần 5 (22/02/2025), giá trị chứng chỉ như thi giấy (2 năm). TOPIK I IBT: Nghe 26 câu (30 phút) + Đọc 26 câu (40 phút) = 52 câu, 70 phút, thang 400. Cấp 1 từ 121 điểm. Cấp 2 từ 236 điểm. TOPIK II IBT: Nghe 30 câu (35 phút) + Đọc 30 câu (40 phút) + Viết 3 nhiệm vụ (50 phút) = 63 nhiệm vụ, 125 phút, không nghỉ giữa các phần, thang 600. Cấp 3 từ 191 điểm. Cấp 4 từ 291 điểm. Cấp 5 từ 361 điểm. Cấp 6 từ 431 điểm. IBT bỏ câu 52 (chỉ còn 51, 53, 54). Luận dài 54 ở IBT là 400–500 chữ, không phải 600–700 chữ như thi giấy. Không được đọc điểm IBT theo bảng thi giấy, vì thang điểm và ngưỡng cấp khác nhau. 2 dạng Nghe mới của IBT (Đúng/Sai, chọn 2 đáp án) chưa có trên web, vì chưa đối chiếu được đề mẫu chính thức." },
  { old: "Sách cũ hay ghi chung chung “Nghe có hội thoại, Đọc có đoạn văn, Viết có luận” mà không nói rõ từng dạng theo số câu.",
    now: "Nghe TOPIK II (50 câu, mỗi câu 2 điểm): câu 1–3 chọn tranh hoặc biểu đồ khớp với đoạn nghe; câu 4–8 chọn câu nói tiếp theo; câu 9–12 chọn việc người nữ sẽ làm tiếp; câu 13–16 chọn câu đúng với nội dung nghe; câu 17–20 chọn ý chính của người nam; câu 21–50 mỗi đoạn nghe có 2 câu hỏi (hội thoại, phỏng vấn, tranh luận, bài giảng, phim tài liệu). Câu 1–20 chỉ nghe 1 lần. Câu 21–50 nghe 2 lần. Đọc TOPIK II (50 câu): câu 1–2 điền ngữ pháp; câu 3–4 chọn cách diễn đạt cùng nghĩa; câu 5–8 đọc quảng cáo hoặc thông báo ngắn; câu 9–12 chọn câu đúng với thông báo, biểu đồ hoặc đoạn ngắn; câu 13–15 xếp câu đúng thứ tự; các câu sau đọc đoạn dài dần, cuối là văn học, xã luận và văn học thuật. Viết TOPIK II: câu 51 điền câu đơn (10 điểm); câu 52 điền câu ghép (10 điểm); câu 53 mô tả số liệu, 200–300 chữ (30 điểm); câu 54 viết luận dài, 600–700 chữ (50 điểm). Chi tiết từng dạng bài học ở bài học, không học ở đây." },
  { old: "Sách cũ hay ghi “điểm IBT gấp đôi điểm thi giấy là đổi được cấp” hoặc “TOPIK II không có Viết”.",
    now: "Hai điều sách cũ hay ghi sai. Một: điểm IBT không đổi sang cấp bằng cách nhân đôi điểm thi giấy. Ngưỡng cấp IBT khác hẳn thi giấy (ví dụ cấp 2 IBT từ 236/400, còn thi giấy từ 140/200). Hai: TOPIK II có phần Viết thật — 4 nhiệm vụ, 100 điểm, gồm điền câu 51–52 và luận 53–54. Bỏ qua phần Viết là thiếu một phần ba điểm của bài thi." },
  { old: "Sách cũ hay in đề thi thật làm đề luyện, hoặc ghi “thi thử này là đề thật”.",
    now: "Thi thử của web tự soạn theo đúng tỉ lệ của NIIED (đúng số câu, đúng thời gian, đúng thang điểm và ngưỡng cấp), không phải đề thi thật. Phần Nghe dùng giọng đọc máy của trình duyệt, không phải giọng thi thật — điều này đã ghi rõ trong phần giới thiệu của từng bài thi thử. Điểm thi thử chỉ là ước lượng để tham khảo, không phải điểm thi thật." }
];
