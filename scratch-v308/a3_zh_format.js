// ============================================================================
// BK_FORMAT_ZH — khối Format thi HSK (Đợt A(3), v308)
// Agent track HSK, 19/12/2026. CHỈ SOẠN DỮ LIỆU — KHÔNG sửa trực tiếp cây nháp.
// ----------------------------------------------------------------------------
// FILE ĐÍCH: ~/workspace/ielts-rebuild/content-new.js
// VỊ TRÍ CHÈN: ngay sau mảng BK_FORMAT (content-new.js:2153, kết thúc ~dòng 2170,
//   trước comment "// ---------- v260: SÁCH 1 ----------").
// RENDER: lead làm patch render chung sau; mẫu render hiện tại ở
//   viewStandards() index.html:9048:
//     BK_FORMAT.map(f => '<div class="qblock"><p><b>Sách cũ hay ghi:</b> '
//       + esc(f.old) + '</p><p><b>Format hiện tại:</b> ' + esc(f.now)
//       + '</p></div>')
//   LƯU Ý CHO LEAD: ngoài viewStandards(), BK_FORMAT còn được render ở một chỗ
//   nữa là index.html:17998 — khi gắn BK_FORMAT_ZH, kiểm tra xem khối HSK có
//   cần hiện ở cả hai chỗ hay chỉ ở Chuẩn tham chiếu.
// HÌNH THỨC: y hệt BK_FORMAT — 6 mục, mỗi mục {old, now}; old = điều sách cũ
//   hay ghi sai/chung chung; now = format hiện tại đúng chuẩn. Viết bằng tiếng
//   Việt đơn giản, câu ngắn, một thông tin một lần.
// ----------------------------------------------------------------------------
// NGUỒN ĐÃ ĐỐI CHIẾU (19/12/2026):
//  [1] AUDIT_HSK.md §1.3/§2.5 (soát trên live v307): mock HSK 2.0 tổng câu
//      40/60/80/100/100/101; mock Nghe 20/35/40/45/45/50; mock Đọc
//      20/25/30/40/45/50; mock Viết HSK3 10 / HSK4 15 / HSK5 10 / HSK6 1;
//      HSKK Sơ cấp 27 (nhắc lại 15 + nghe trả lời 10 + trả lời câu hỏi 2),
//      Trung cấp 14 (nhắc lại 10 + mô tả tình huống 2 + trả lời câu hỏi 2),
//      Cao cấp 6 chính thức (nghe tóm tắt 3 đoạn + đọc to 1 + trả lời 2);
//      hàm chấm zhMockScaled (kiểm lại qua test_v273_scoring.js: HSK1–2
//      thang 200 đỗ 120; HSK3–4 thang 300 đỗ 180; HSK5 pass: null, chỉ mốc
//      tham khảo 180/300; HSK6 chỉ cộng Nghe+Đọc, Viết tóm tắt tự chấm,
//      pass: null; ghi rõ CTI bãi bỏ ngưỡng đỗ HSK5–6 từ 02/2013).
//  [2] Web search 19/12/2026, nhiều nguồn thứ cấp cùng trích trang cấp độ
//      chính thức của CTI trên chinesetest.cn (graphchinese.com/hsk-test-format,
//      learnchineseapp.com, hanzipass.com, kololingo.com, hskmocks.com,
//      sentencecoach.com, zizzle.io, lingullio.com): HSK 2.0 từng cấp
//      Nghe/Đọc/Viết = 20/20/– , 35/25/– , 40/30/10 , 45/40/15 , 45/45/10 ,
//      50/50/1; thời gian khoảng 40/55/90/105/125/140 phút; HSKK 27/14/6,
//      khoảng 20/23/25 phút, thang 0–100, đỗ từ 60; HSK 3.0 bài viết
//      40/60/70/70/72/82 câu, Nói từ cấp 3 (cấp 3: 15 nhiệm vụ ~15 phút;
//      cấp 4–6: 5 nhiệm vụ, ~20/23/23 phút), cấp 7–9 thi chung một đề;
//      số từ lũy kế HSK 3.0: 300/500/1.000/2.000/3.600/5.400/11.000
//      (hệ cũ: 150/300/600/1.200/2.500/5.000); bãi bỏ ngưỡng đỗ HSK5–6
//      từ 02/2013 (Wikipedia "Zhongwen Shuiping Kaoshi" + nhiều nguồn).
// ----------------------------------------------------------------------------
// CHỖ CHƯA CHẮC — KHÔNG GHI VÀO MẢNG, CẦN ĐỐI CHIẾU GIÁO TRÌNH / CTI-CLEC:
//  (a) Ngày chuyển sang đề thi HSK 3.0: web đang ghi 13/12/2026, nhưng các
//      nguồn thứ cấp chưa thống nhất (có nguồn nói đề cương hiệu lực 07/2026,
//      có nguồn nói kỳ thi thường từ 13/12/2026, có nguồn nói ngày đổi cho
//      cấp 1–6 chưa công bố) — xem AUDIT_HSK.md §1.4/§6.7. Vì vậy mảng dưới
//      KHÔNG ghi ngày chuyển đổi.
//  (b) Ngưỡng đỗ HSK 3.0: các nguồn thứ cấp vênh nhau (có nguồn ghi CTI đã
//      công bố 120/200 cấp 1 và 180/300 cấp 2–4; có nguồn nói CTI chưa công
//      bố ngưỡng đỗ cho đề mới) — mảng dưới KHÔNG ghi ngưỡng đỗ HSK 3.0.
//  (c) Thời gian từng cấp HSK 2.0 ghi là "khoảng" vì các nguồn vênh nhau vài
//      phút tùy cách tính (có gồm 5 phút điền thông tin + thời gian chuyển
//      đáp án Nghe hay không). Thời gian HSK 3.0 không ghi vào mảng vì
//      các nguồn vênh nhau nhiều hơn (vd cấp 1: 35 hay 40 phút) — chỉ ghi
//      số câu và thời gian thi Nói (các nguồn thống nhất ~15/20/23/23 phút).
//  (d) Số từ vựng HSK 3.0 trong mảng là số lũy kế theo đề cương thi 11/2025;
//      số theo chuẩn GF0025-2021 khác (500/1.272/2.245/3.245/4.316/5.456/
//      11.092) — web phân biệt hai dãy này ở nhãn hệ E, không gộp.
// ----------------------------------------------------------------------------
// NỘI DUNG CŨ → MỚI (để lead đối chiếu khi áp patch):
//  - Trước đây: viewStandards() chỉ có format IELTS; dòng ghi thẳng
//    "Chỉ có format IELTS trên web — các kỳ thi HSK/TOEIC/TOPIK chưa có
//    khối format riêng." (index.html:9048; AUDIT_HSK.md §2.5, T-B3).
//  - Sau patch này: thêm khối Format thi HSK (BK_FORMAT_ZH, 6 mục dưới đây)
//    vào cùng mục "Format thi" trong Chuẩn tham chiếu; dòng ghi chú cũ về
//    "chưa có khối format riêng" cần sửa lại cho đúng (HSK đã có; TOEIC/
//    TOPIK vẫn chưa — do lead quyết câu chữ khi làm patch render chung).
// ============================================================================

var BK_FORMAT_ZH = [
  { old: "Sách cũ hay ghi chung chung 'thi HSK có Nghe, Đọc, Viết' mà không nói rõ mỗi cấp thi bao nhiêu câu, trong bao lâu.",
    now: "HSK 2.0 (hệ 6 cấp web đang dạy) chỉ thi viết: Nghe + Đọc + Viết, không có phần Nói trong bài thi viết. Cấp 1: 40 câu (Nghe 20, Đọc 20), khoảng 40 phút. Cấp 2: 60 câu (Nghe 35, Đọc 25), khoảng 55 phút. Cấp 3: 80 câu (Nghe 40, Đọc 30, Viết 10), khoảng 90 phút. Cấp 4: 100 câu (Nghe 45, Đọc 40, Viết 15), khoảng 105 phút. Cấp 5: 100 câu (Nghe 45, Đọc 45, Viết 10), khoảng 125 phút. Cấp 6: 101 câu (Nghe 50, Đọc 50, Viết 1 bài), khoảng 140 phút. Mỗi phần Nghe, Đọc, Viết (cấp 3–6) chấm tối đa 100 điểm. Cấp 1–2 tổng tối đa 200 điểm. Cấp 3–6 tổng tối đa 300 điểm." },
  { old: "Sách cũ hay ghi 'cấp 5 đỗ 180/300, cấp 6 đỗ 180/300' như ngưỡng đỗ cố định.",
    now: "Cấp 1–2 đỗ khi tổng từ 120/200. Cấp 3–4 đỗ khi tổng từ 180/300. Điểm tính theo tổng, không yêu cầu tối thiểu từng phần. Cấp 5–6 không còn ngưỡng đỗ cố định: CTI đã bãi bỏ từ tháng 02/2013. Mốc 180/300 ở cấp 5–6 chỉ để tham khảo, không phải 'đỗ' chính thức. Nơi nhận hồ sơ tự đặt mức tối thiểu riêng, nên xem yêu cầu của nơi đó. Bài Viết ở cấp 6 là viết tóm tắt (缩写), tự chấm, không tính điểm trong thi thử của web." },
  { old: "Sách cũ hay ghi 'HSK không thi Nói' mà không nhắc tới kỳ thi Nói riêng.",
    now: "Thi Nói là kỳ thi riêng, tên là HSKK, thi riêng với bài thi viết HSK. HSKK có 3 cấp. Sơ cấp: 27 nhiệm vụ (nghe nhắc lại 15, nghe trả lời 10, trả lời câu hỏi 2), khoảng 20 phút. Trung cấp: 14 nhiệm vụ (nghe nhắc lại 10, mô tả tranh 2, trả lời câu hỏi 2), khoảng 23 phút. Cao cấp: 6 nhiệm vụ (nghe rồi kể lại 3 đoạn văn, đọc to 1 đoạn, trả lời câu hỏi 2), khoảng 25 phút. Mỗi cấp chấm thang 0–100, đỗ từ 60. Bài thi ghi âm, không phỏng vấn trực tiếp." },
  { old: "Sách cũ hay ghi 'HSK chỉ có 6 cấp' mà không nhắc tới hệ mới.",
    now: "HSK 3.0 là hệ mới, 9 cấp chia 3 bậc (Sơ cấp 1–3, Trung cấp 4–6, Cao cấp 7–9). Đề cương thi mới ban hành tháng 11/2025. Bài thi viết cấp 1–6 có 40/60/70/70/72/82 câu. Cấp 1–2 không có thi Nói. Cấp 3–6 có bài thi Nói riêng, đăng ký cùng bài thi viết (cấp 3: 15 nhiệm vụ, khoảng 15 phút; cấp 4–6: 5 nhiệm vụ, khoảng 20/23/23 phút). Cấp 7–9 thi chung một đề, gồm cả dịch và Nói. Web hiện dạy theo HSK 2.0 (6 cấp) và chỉ đối chiếu từ vựng theo khung mới, chưa phải đề thi HSK 3.0. Học theo web là học format HSK 2.0, đừng nhầm với đề thi HSK 3.0 thật." },
  { old: "Sách cũ hay ghi 'HSK 6 là cấp cao nhất' và 'cấp 2 không thi Viết' như điều đúng mãi mãi.",
    now: "Cả hai câu đều chỉ đúng với hệ cũ HSK 2.0. HSK 3.0 có 9 cấp, cấp 7–9 cao hơn cấp 6. Cấp 2 ở HSK 3.0 đã có phần Viết (10 câu, 10 phút), còn cấp 1 vẫn chưa có phần Viết. Số từ vựng cũng đổi: cấp 1 từ 150 từ (hệ cũ) lên 300 từ (hệ mới), cấp 6 từ 5.000 từ lên 5.400 từ. Khi đọc sách cũ, xem sách viết theo hệ nào trước khi tin số liệu." },
  { old: "Sách cũ hay in đề thi thật làm đề luyện, hoặc ghi 'đề thi thử HSK' mà không nói rõ đề từ đâu.",
    now: "Thi thử của web theo đúng format HSK 2.0, tự soạn, không phải đề thi thật. Tổng câu theo cấp là 40/60/80/100/100/101. Nghe: 20/35/40/45/45/50 câu theo cấp. Đọc: 20/25/30/40/45/50 câu theo cấp. Viết: cấp 3 có 10 câu, cấp 4 có 15 câu, cấp 5 có 10 câu, cấp 6 có 1 bài. Phần Nghe dùng giọng đọc máy zh-CN, không phải audio thu sẵn. Một số dạng bài dùng tranh ở đề thật được chuyển thành chữ trong thi thử của web, đã ghi rõ ở từng bài. Bài luyện HSKK của web cũng tự soạn theo đúng số nhiệm vụ ở mục trên; riêng phần mô tả tranh ở Trung cấp dùng tình huống chữ thay tranh." }
];
