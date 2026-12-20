# TRẠNG THÁI Đợt A(3) — v308: Chiến thuật TOEIC P3/P4/P7 + khối Format HSK/TOEIC/TOPIK

**Lead:** subagent A3 (session f74f6fc7). **Phạm vi:** AUDIT_DU_DUNG_v307.md §10 Đợt A mục 3.
**Quy tắc:** chỉ ghi patch vào `~/workspace/ielts-rebuild/scratch-v308/` — KHÔNG sửa trực tiếp cây nháp (5 nhóm Đợt A chạy song song; integrator áp dụng sau). TUYỆT ĐỐI không viết chuỗi "Wav2Vec2".

## Việc cần làm
- (a) Chữ viết cho chiến thuật TOEIC Part 3 / Part 4 / Part 7 (hiện không có cả trong viết lẫn video — S2-8). Hướng dẫn bằng tiếng Việt đơn giản; ví dụ/câu hỏi mẫu bằng TIẾNG ANH (như đề thật).
- (b) Khối Format thi cho HSK, TOEIC, TOPIK — y hệt cấu trúc khối Format IELTS đã có: mảng `BK_FORMAT` (`content-new.js:2153`, 6 mục `{old, now}`), render ở `viewStandards()` (`index.html:9048`, `<div class="qblock"><p><b>Sách cũ hay ghi:</b>…</p><p><b>Format hiện tại:</b>…</p></div>`).

## Tiến độ
- [x] 13:35 19/12 — Đọc xong QUY_TAC_DUNG.md + AUDIT_DU_DUNG_v307.md (§0–§12) + AUDIT_TOEIC.md + AUDIT_HSK.md + AUDIT_TOPIK.md; xác định mẫu BK_FORMAT + vị trí render.
- [x] 13:35 19/12 — Fan out 3 subagent theo track (TOEIC / HSK / TOPIK).
- [x] HSK: BK_FORMAT_ZH — xong 13:37 19/12 (file `scratch-v308/a3_zh_format.js`, 6/6 mục, node --check + eval PASS). Lưu ý của agent HSK: `BK_FORMAT` còn render ở `index.html:17998` (ngoài `viewStandards()` :9048) — lead kiểm tra khi viết patch render chung. Chưa chắc (đã ghi trong đầu file, KHÔNG đưa vào mảng): ngày chuyển đề HSK 3.0; ngưỡng đỗ HSK 3.0; thời gian HSK 3.0.
- [x] TOPIK: BK_FORMAT_TP — xong 13:37 19/12 (file `scratch-v308/a3_tp_format.js`, 6/6 mục, node --check + eval PASS). **Phát hiện quan trọng: brief giao SAI ở mục 2 — TOPIK II PBT không phải "110' Nghe+Đọc + 70' Viết" mà là buổi 1 = Nghe 60' + Viết 50' (= 110'), nghỉ 30', buổi 2 = Đọc 70' (tổng 180'); agent đã ghi bản đúng vào mảng.** Agent không ghi "15 dạng Nghe II" vì không kiểm chứng được con số 15 — thay bằng bảng dạng bài theo số câu đã đối chiếu. Chưa đọc trực tiếp topik.go.kr (số liệu hội tụ nhiều nguồn thứ cấp dẫn NIIED).
- [x] TOEIC: 3 bài chiến thuật P3/P4/P7 + BK_FORMAT_TC — xong 13:40 19/12 (file `scratch-v308/a3_tc_strategy_p3p4p7.js` 29.874 byte + `a3_tc_format.js` 9.770 byte). Mảng mới TC_STRATEGY (3 mục, cùng hình dạng TC_GRAMMAR + trường part); câu hỏi/lựa chọn bằng TIẾNG ANH; trường `s` chỉ chứa script, không chứa đáp án (bài học S1-1). Neo áp dụng đã kiểm tồn tại: "l14" chặng 600, "l17"/"r29" chặng 750, nhánh `k === "g"` trong tcStepMeta (:37003), nhánh gram trong tcOpenStep (:38164), tiền tố bước "t" còn trống.
- [x] Lead kiểm lại patch (đối chiếu số liệu nguồn chuẩn) + viết patch render chung cho viewStandards() — xong 13:40 19/12. Kiểm bằng máy: 4 file node --check OK; nạp vm đếm đúng TC_STRATEGY 3 mục (mỗi mục 3 examples + 3 quiz, 4 lựa chọn, đáp án trong khoảng, why không rỗng), BK_FORMAT_TC/ZH/TP mỗi cái 6 mục old/now không rỗng; grep chuỗi cấm = 0 cả 4 file. Render thứ hai của BK_FORMAT ở index.html:17998 GIỮ NGUYÊN chỉ IELTS (mục sách IELTS ở tab Luyện tập; trang Chuẩn tham chiếu là bảng tra cứu duy nhất).
- [x] Báo cáo cuối cho parent — xong.

## Ghi chú
- Số liệu Format đã kiểm trong báo cáo soát (đối chiếu lại trước khi giao): TOEIC L&R 200 câu (Nghe 100 = P1 6/P2 25/P3 39/P4 30, ~45'; Đọc 100 = P5 30/P6 16/P7 54, 75'; thang 10–990); Nói 11 nhiệm vụ + Viết 8 nhiệm vụ (ETS Sample Tests). HSK 2.0 mock 40/60/80/100/100/101 câu; HSK5–6 không còn ngưỡng đỗ cố định (CTI bãi bỏ 02/2013). TOPIK I 70 câu/100 phút/thang 200 (80/140); TOPIK II 104 nhiệm vụ (Nghe 50 + Đọc 50 + Viết 4), 110'+70', thang 300 (120/150/190/230); IBT I 52 câu/70 phút/thang 400; IBT II 63 nhiệm vụ/125 phút/thang 600.
- P3/P4/P7 không có video nào — chiến thuật soạn mới từ ETS Handbook (không dựa video chưa kiểm).

## Bổ sung bản ghi patch render (integrator ghi 23:35 19/12 — theo yêu cầu cổng QT-40)
- Cổng `test_p0_change_workflow.js` chạy lần 6 (TONG 7 PASS 6 FAIL 1): FAIL duy nhất là
  patch `a3_render_format_standards.js` chưa có bản ghi trạng thái (cổng đối chiếu theo
  tên file trong `AGENT_v308_*_STATUS.md` / `*_APPLY.md` / `CHILD_*_STATUS.md`).
- Kiểm tra: file này CHƯA được ghi tên trong file trạng thái nhóm A3 — mục Tiến độ trên
  đã ghi "Lead kiểm lại patch + viết patch render chung cho viewStandards() — xong 13:40
  19/12" nhưng không ghi tên file. Bản ghi dưới đây chỉ bổ sung tên file + đối chiếu áp
  dụng, KHÔNG thêm nội dung mới, KHÔNG bịa nội dung thay nhóm A3.
- **File:** `scratch-v308/a3_render_format_standards.js` (36 dòng, 3.253 byte, toàn bộ là
  chú thích/mô tả — không có code thực thi; kiểm bằng máy của lead "4 file node --check
  OK" áp cho 4 file dữ liệu A3, không áp cho file này).
- **Nội dung (đọc từ chính file patch):** thêm 3 khối Format TOEIC/HSK/TOPIK vào hàm
  `viewStandards()` ở trang Chuẩn tham chiếu, cùng mẫu render qblock như IELTS; bỏ dòng
  ghi chú cũ "Chỉ có format IELTS trên web — các kỳ thi HSK/TOEIC/TOPIK chưa có khối
  format riêng."; giữ nguyên render thứ hai của BK_FORMAT ở `index.html:17998` chỉ
  IELTS (thẻ tra cứu của sách IELTS, tab Luyện tập); thứ tự IELTS → TOEIC/HSK/TOPIK.
  Điều kiện tiên quyết: 3 mảng BK_FORMAT_TC/ZH/TP đã dán vào content-new.js ngay sau
  BK_FORMAT.
- **Đã áp vào cây nháp:** integrator script `08_a3.py` bước 7 ("viewStandards: 4 khoi
  Format") — thay khối render cũ trong index.html bằng khối 4 mục (lưu ý trung thực:
  script viết lại nội dung thay thế trong code, không đọc file patch này theo tên).
  Verify `verify_a3.js` **13/13 PASS**, trong đó check "viewStandards co 4 khoi
  (IELTS/TOEIC/HSK/TOPIK)" PASS; md5 index.html lúc áp xong A3: `cc6865f8…` (theo
  AGENT_v308_INTEGRATOR_STATUS.md §3; md5 hiện tại đã đổi do các script sau).
- **Kiểm lại trên cây hiện tại (23:35 19/12):** `index.html:9058` có `BK_FORMAT_TC.map`,
  `<h4>TOEIC</h4>` xuất hiện đúng 1 lần, không còn dòng "Chỉ có format IELTS"; 3 mảng
  BK_FORMAT_TC/ZH/TP có trong content-new.js (:2182/:2197/:2212).
