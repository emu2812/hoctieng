// ============================================================================
// PATCH v308 — Đợt A(3), track TOEIC: khối Format thi TOEIC (BK_FORMAT_TC)
// Agent track TOEIC, 19/12/2026. KHÔNG sửa trực tiếp cây nháp — file patch,
// lead áp theo "GHI CHÚ ÁP DỤNG" ở cuối file.
// ----------------------------------------------------------------------------
// VÌ SAO CÓ FILE NÀY
// - AUDIT_TOEIC.md §3 S2-1: web KHÔNG có khối giải thích Format thi TOEIC
//   (chuỗi "Cấu trúc đề thi TOEIC" / "Format thi TOEIC" = 0 lần trong cả
//   index.html và content-new.js). Trang "Chuẩn TOEIC tham chiếu"
//   (index.html:12840) chỉ có 2 câu chung chung; thông tin format nằm rải
//   trong intro 4 bài thi thử. IELTS đã có khối BK_FORMAT — TOEIC chưa có
//   khối tương đương.
// - Mẫu y hệt khối Format IELTS đã có: mảng BK_FORMAT ở content-new.js:2153
//   — 6 mục, mỗi mục { old: "...", now: "..." } (old = sách cũ hay ghi sai /
//   chung chung; now = format hiện tại đúng chuẩn).
// ----------------------------------------------------------------------------
// NGUỒN ĐÃ ĐỐI CHIẾU (web search 19/12/2026 — xem chi tiết ở cuối file)
// - ETS TOEIC Listening & Reading Examinee Handbook (qua nhiều nguồn hội tụ:
//   izcert, toeic-training, freeexampath, passtoeic, codexdungeon): 200 câu,
//   Nghe 100 câu ~45', Đọc 100 câu 75'; P1 6 / P2 25 / P3 39 (13×3) /
//   P4 30 (10×3) / P5 30 / P6 16 (4 văn bản × 4) / P7 54 (29 đơn + 25 đa;
//   10 văn bản đơn + 5 bộ 2–3 văn bản); thang 10–990 (mỗi phần 5–495).
// - ETS India "About the TOEIC Speaking and Writing Test" (in.ets.org) +
//   ETS TOEIC Compendium: Nói 11 nhiệm vụ ~20 phút, Viết 8 nhiệm vụ ~60
//   phút, mỗi kỹ năng thang 0–200, báo điểm riêng, không có điểm tổng,
//   không có đỗ/trượt; giờ chuẩn bị/nói từng nhiệm vụ đã khớp với
//   AUDIT_TOEIC.md §1d (đo trên web v307).
// - IIG Việt Nam (hướng dẫn dự thi 2026, qua passtoeic/dolenglish/
//   hiennhungtoeic): TOEIC Nghe + Đọc có cả thi trên giấy và thi trên máy
//   tính (thi máy triển khai từ tháng 4/2022); cùng 200 câu trong 2 giờ,
//   cùng thang điểm, cùng một loại chứng chỉ điểm; Nói + Viết chỉ thi trên
//   máy tính.
// - Số câu trước năm 2016 (P1 10, P2 30, P3 30, P5 40, P6 12): bảng đối
//   chiếu "Before the update / Since 2016" của passtoeic.
// - "ETS không công bố bảng quy đổi điểm thô cố định": đúng với câu chữ
//   trên web hiện tại (index.html:12840) + AUDIT_TOEIC.md §1f; điểm thi thử
//   của web là ước lượng, có thể lệch ±5–20 điểm (ghi trong code tcEst).
// - "ETS không công bố danh sách từ vựng chính thức; Barron's 600 là nguồn
//   phụ": QT-26 + AUDIT_TOEIC.md §0/§3 S2-2. Kho từ TOEIC của web là 5.473
//   thẻ (đo ngày 19/12/2026, AUDIT_TOEIC.md §1b) — lead kiểm lại con số
//   này lúc áp (xem GHI CHÚ ÁP DỤNG).
// - Mọi khẳng định "sách cũ hay ghi" trong mục old đều là điều đã kiểm
//   chứng (format trước 2016, hoặc quan niệm sai đã nêu trong audit) —
//   không bịa thêm.
// - TUYỆT ĐỐI không có chuỗi cấm trong file này (đã kiểm bằng grep).
// ----------------------------------------------------------------------------
// GHI CHÚ ÁP DỤNG (xem chi tiết ở cuối file)
//   Dán mảng BK_FORMAT_TC vào content-new.js, ngay SAU khi mảng BK_FORMAT
//   đóng (content-new.js:2170, dòng "];" cuối BK_FORMAT). KHÔNG sửa
//   viewStandards() — lead làm patch render chung sau (xem cuối file).
// ============================================================================

var BK_FORMAT_TC = [
  { old: "Sách cũ hay ghi chung chung 'Nghe TOEIC khoảng 100 câu' mà không nói rõ từng Part.",
    now: "Nghe chính thức: 4 Part, 100 câu, khoảng 45 phút. Part 1: 6 câu (nhìn tranh, nghe 4 câu mô tả, chọn 1 câu đúng nhất); Part 2: 25 câu (nghe 1 câu hỏi rồi chọn 1 trong 3 câu trả lời nói); Part 3: 39 câu (13 hội thoại × 3 câu); Part 4: 30 câu (10 bài nói × 3 câu). Băng chỉ phát 1 lần; câu hỏi và lựa chọn Part 3/Part 4 in bằng tiếng Anh trong đề thi." },
  { old: "Sách cũ có khi vẫn in số câu cũ trước năm 2016 (Part 1: 10 câu, Part 5: 40 câu).",
    now: "Đọc chính thức: 3 Part, 100 câu, 75 phút. Part 5: 30 câu (hoàn thành câu); Part 6: 16 câu (4 văn bản × 4 chỗ trống); Part 7: 54 câu — 29 câu văn bản đơn (10 văn bản) + 25 câu đa văn bản (5 bộ, mỗi bộ 2–3 văn bản liên quan nhau). Từ năm 2016, Part 1 chỉ còn 6 câu và Part 5 chỉ còn 30 câu." },
  { old: "Sách cũ hay ghi 'đạt 990 là tuyệt đối' hoặc 'phải đúng hết 200 câu mới được 990'.",
    now: "Thang điểm Nghe + Đọc: 10–990 (mỗi phần 5–495, cộng lại thành điểm tổng). Điểm là điểm quy đổi, không phải số câu đúng; ETS không công bố bảng quy đổi điểm thô cố định, nên điểm thi thử của web chỉ là ước lượng (có thể lệch ±5–20 điểm so với điểm thật). Không có điểm đỗ hay trượt cố định — mức điểm cần đạt do trường hoặc nhà tuyển dụng quy định." },
  { old: "Sách cũ hay ghi 'TOEIC chỉ có Nghe + Đọc'.",
    now: "Ngoài Nghe + Đọc còn có bài thi Nói + Viết riêng: Nói 11 nhiệm vụ (khoảng 20 phút), Viết 8 nhiệm vụ (khoảng 60 phút), mỗi kỹ năng thang 0–200, báo điểm riêng, không có điểm tổng và không có đỗ/trượt. Nói: đọc to (câu 1–2), mô tả tranh (câu 3–4), trả lời câu hỏi (câu 5–7), trả lời theo thông tin cho sẵn (câu 8–10), nêu ý kiến (câu 11). Viết: viết câu theo tranh (câu 1–5), trả lời email (câu 6–7), viết luận (câu 8, khoảng 30 phút; bài tốt thường từ 300 từ)." },
  { old: "Sách cũ hay ghi 'học thuộc 600 từ là đủ thi TOEIC'.",
    now: "ETS không công bố danh sách từ vựng chính thức nên không có con số 'đủ' nào. 600 từ Barron's chỉ là nguồn phụ, không phải danh sách chính thức. Web này dạy từ vựng theo sách từ vựng chính thức ETS/IIBC và Barron's 600 (ghi rõ Barron's là nguồn phụ); tổng kho từ TOEIC của web là 5.473 thẻ. Học từ phải đi kèm nghe, đọc và làm đề — chỉ học thuộc từ không đủ." },
  { old: "Sách cũ viết cho thi giấy, chưa nhắc thi trên máy tính.",
    now: "TOEIC Nghe + Đọc ở IIG Việt Nam có cả thi trên giấy (tô phiếu bằng bút chì) và thi trên máy tính (bấm chọn trên màn hình, tai nghe riêng); cả hai hình thức đều 200 câu trong 2 giờ, cùng thang điểm 10–990, cùng một loại chứng chỉ điểm. Bài Nói + Viết chỉ thi trên máy tính. Bài thi thử của web tự soạn theo đúng dạng đề thi thật của ETS (số câu, phân bổ từng Part, thời gian), không phải đề thi thật; điểm thi thử chỉ là ước lượng." }
];

// ============================================================================
// GHI CHÚ ÁP DỤNG — LEAD ÁP THEO ĐÚNG THỨ TỰ NÀY
// ----------------------------------------------------------------------------
// BƯỚC 1 — Dán mảng: content-new.js, ngay SAU dòng "];" đóng mảng BK_FORMAT
//   (content-new.js:2170). Không chèn vào giữa BK_FORMAT; không đổi tên
//   biến BK_FORMAT_TC; không sửa nội dung 6 mục.
// BƯỚC 2 — KHÔNG sửa viewStandards() trong file patch này (theo brief:
//   lead làm patch render chung sau). Khi lead làm render, 2 chỗ cần nhớ:
//   (a) index.html:9048 — viewStandards(), mục <details id="stdFormat">:
//       hiện chỉ render BK_FORMAT (IELTS) + dòng "Chỉ có format IELTS trên
//       web — các kỳ thi HSK/TOEIC/TOPIK chưa có khối format riêng."
//       (index.html:9050). Khi render BK_FORMAT_TC, dòng này phải sửa theo:
//       TOEIC đã có khối riêng, chỉ HSK/TOPIK là chưa có.
//   (b) index.html:17998 — mục "Đối chiếu format thi hiện tại — thẻ tra
//       cứu" trong tab Luyện tập, cũng render BK_FORMAT. Lead quyết xem có
//       render BK_FORMAT_TC ở đó nữa không (đề xuất: có, cùng hình dạng
//       <div class="qblock"> như BK_FORMAT, để người học TOEIC thấy ngay
//       ở tab Luyện tập mà không phải sang trang Chuẩn tham chiếu).
// BƯỚC 3 — Kiểm sau khi áp (lead/verifier): chạy suite; kiểm tay trang
//   Chuẩn tham chiếu hiện đủ 6 mục TOEIC, đúng hình dạng qblock như IELTS;
//   kiểm lại con số "5.473 thẻ" trong mục 5 với kho TC_VOCAB lúc áp (con
//   số này đo ngày 19/12/2026 theo AUDIT_TOEIC.md §1b; nếu kho đã đổi,
//   sửa đúng 1 con số đó cho khớp, không sửa gì khác).
// NGUỒN ĐÃ ĐỐI CHIẾU (19/12/2026, web search — xem đầu file): ETS TOEIC
//   Listening & Reading Examinee Handbook; ETS India "About the TOEIC
//   Speaking and Writing Test"; ETS TOEIC Compendium (Table 1); IIG Việt
//   Nam — hướng dẫn dự thi 2026; bảng format trước/sau 2016. Số liệu khớp
//   với AUDIT_TOEIC.md §0/§1 (đã kiểm trên live v307).
// ============================================================================
