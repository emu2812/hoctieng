# Verifier độc lập — v308 sau Đợt B

Bắt đầu: 20/12/2026 ~15:31 +07.
Đầu vào: run6 50599467984 (head 88a075c8): 600 file, FAIL=15, crash=0, provenance ĐẠT.
Phân loại agent run6: scratch-v308/actions-suite/run-logs/50599467984/FAIL_LIST_RUN6.md.
Baseline md5 cây nháp (khớp cuối Đợt B): index 36fb07be, content.js d9bfd867,
content-new.js 0f0ee5c3, sw.js 74741b55, config.js 043c857e.

Quy tắc: kiểm chứng độc lập từng FAIL bằng probe/chạy thật; không tin mù phân
loại run6. Không regen snapshot/chỉnh pin trước khi kiểm. Không đụng bài 축하.
Không merge PR #7, không đụng main/ruleset/workflow, không đẩy live.

## Đã kiểm xong (bằng chứng độc lập, chưa áp sửa nào — cập nhật ~16:30 20/12)

- **A — XÁC NHẬN.** TC_VOCAB[381]: run5 12 thẻ → hiện tại 11 thẻ; thẻ bị xóa là
  "welcome", đã có ở bộ 353 (card 13) nên là trùng thật. Tổng 6497→6154, từ riêng
  6153→6153 (không đổi). → Cập nhật 3 pin 12→11 (v118:140, v103:172, v108d:259-260).
- **B — XÁC NHẬN.** GF 0023-2020 bản gốc (PDF + txt + gf0023_1676.json): 长 = 4画,
  mã 3,1,5,4; 怅 4423154; 胀 35113154; 账 25343154 — nét thứ 3 của họ 长 đều mã 5
  (折类). Đối chiếu run5→hiện tại: 4 chữ đều 斜钩→竖提, đường nét (d) giữ nguyên.
  Bảng tra bút thuận: "长 具体笔画：撇、横、竖提、捺". 斜钩 là nét chéo dài (kiểu 戈),
  không phải nét này. → Cập nhật pin: v216 竖提 50→54; v232 92→96.
- **C5 — XÁC NHẬN, có thêm phát hiện.** Hiện tại chỉ còn 1 thẻ có gạch nối
  (제2외국어); 7 thẻ ràng buộc đã mất gạch nối đúng như pin v254: -간 -gan, -자 -ja,
  -질 -jil, -째 -jjae, 당분간 dangbungan, 대- dae, 신- sin. Run5 có đủ 8. NIKL RR
  제2항 cho phép gạch nối khi cần phân đoạn; quyết 19/12: 8 ngoại lệ đúng cho hình vị
  ràng buộc. **Mâu thuẫn pin:** test_v213_data.js:123 (D1, viết 07/12) chỉ cho 1
  ngoại lệ — G1 sửa theo pin cũ này nên gây hồi quy. Pin v254 (SUA 19/12) mới hơn,
  thắng. → Khôi phục 7 gạch nối + cập nhật pin v213 D1 lên 8 ngoại lệ (ghi rõ quyết
  19/12, đối chiếu v254:205).
- **C6 — XÁC NHẬN.** Chỉ 1 mẫu thiếu: sym "r" vs read "/ɹɪˈpɔːɹt/" (report).
  → Cập nhật sym "r"→"ɹ".
- **C7 — XÁC NHẬN (mạnh hơn báo cáo run6).** Dòng T5_VOCAB run5 md5 = pin
  11102973…; dòng hiện tại md5 = 6fc64058…; 2 dòng dài bằng nhau (17390), chỉ khác
  ĐÚNG 1 ký tự: `/ˈtʃɪldrən/` → `/ˈtʃɪldɹən/` (ghi chú "Children").
  → Cập nhật pin md5 trong scratch-v291/t5_pre.md5.
- **C2 — XÁC NHẬN, sửa lại phân loại run6.** Mock Nghe: chung 57, đổi-đáp-án 0,
  chỉ-trước/chỉ-sau 43/43 (khớp run6). Nhưng 43 KHÔNG phải toàn L1: 28 đổi trong
  Đợt B (6 L2 P1 + 22 L1 P2, đều là sửa đã quyết), 15 đổi từ trước Đợt B (đã khác ở
  run5, thuộc baseline 18 cũ ở v286); 3 mục đổi 2 lần. Đáp án không đổi.
  → Cập nhật pin 18→43, ghi rõ phân tích đúng.
- **C3 — XÁC NHẬN, sửa lại phân loại run6.** Thứ tự 40 bài đầu GIỮ NGUYÊN (không
  phải G2 interleave đổi thứ tự TC_LISTEN). Sau đủ strip của test: 20/40 khớp, 20
  lệch — toàn bộ 20 đều là L1 (10 P2: script Q+đáp án → chỉ câu hỏi) hoặc L2 (10 P1:
  script 1→4 câu, q Việt→Anh); 0 lệch ngoài G6. → Đổi cơ sở so sánh của check (6):
  giữ title/thứ tự/số lượng + kiểm lệch đúng dạng L1/L2 (đã kiểm cấu trúc trên dữ
  liệu thô: L1 10/10, L2 10/10).
- **C4 — XÁC NHẬN.** 6 câu tranh L[20:40] dùng chung q "Which statement describes
  the picture?"; script 6/6 khác nhau, title 6/6 khác nhau, 24 lựa chọn đều khác
  nhau — chỉ stem dùng chung, giống hệt tiền lệ cloze stem đã miễn trong test.
  → Thêm stem-exemption + ghi chú SUA (không viết lại câu hỏi).
- **C1 — XÁC NHẬN: 291/291 hunk đã phân loại, 0 hunk lạ.** Snapshot là bản Đợt A
  (regen SUA 19/12 v308, sha256 2e0b69f2…, 76.541 dòng), nên diff chỉ bao gồm Đợt B
  (+ video tc-w11). Phân loại theo ngữ cảnh (classify_v196f.py + classify_v196g.py):
  I1b r→ɹ 61 dòng; KO-RR 29 (đối chiếu từng cặp với danh sách G1 H1/H3A/K1/H5 +
  mẫu ㅎ-drop NIKL 제12항); L1 44 + L1-why 1; L2 30 + L2-q 10; VIDEO 1 (tc-w11);
  CEFR 5 (nhãn lộ trình IELTS/TOEIC); FIX07-RENAME 16 (G2 fix_07, 22 rename);
  DEDUP-DEL 316 dòng + DEDUP-SHIFT 31; ADD-tail 1 (331 dòng, khối vocab expand
  HSK6/TC/TP/ZH + push.apply, hợp lệ). Kiểm toàn cục quyết định: đa tập từ thẻ
  snapshot − current = đúng tập dedup-removed 343 thẻ (339 từ riêng), 0 thừa/0 thiếu.
  77 hunk còn lại sau phân loại máy đã kiểm theo nguồn patch: grammar 12/12 fix_02
  (LEN_BEFORE khớp + chèn rule sau "Quy tắc: " đầu tiên; #99 thêm sửa dịch ví dụ g48
  theo đúng fix_02); cloze fix_04 20/20 item (passage/qs mới khớp ITEMS);
  vocab 26/26 hunk (bỏ thụt đầu dòng → chỉ dedup + I1b); rotation 36/36 đọc + 1/1
  ngữ pháp (cùng tập lựa chọn, đáp án trỏ cùng chuỗi, có xoay thật);
  writing #121-122 khớp apply_v214 (checklist 6 bài về 1 câu, bỏ "phức tạp" ở 2 tiêu đề).
  → Đủ điều kiện regen snapshot bằng V196_REGEN_EXPECTED=1 sau khi chạy lại các test khác.

## Đã áp sửa (tối 20/12, chưa chạy lại test)

- A: 3 pin 12→11 (v118:140, v103:172, v108d:259-260) + ghi SUA verifier.
- B: v216 竖提 50→54 + thêm V308_FIXED_STROKES [长,怅,胀,账] với check st riêng theo
  GF 0023-2020 + miễn trừ trong check 356 mục cũ; v232 EXPECTED +4 chữ, 92→96.
- C2: expand18 pin Nghe 18→43 + ghi phân tích đúng (15 baseline cũ + 3 cắt lại + 25 mới).
- C3: expand18 check (6) TC_LISTEN đổi cơ sở so sánh: giữ title/thứ tự/số lượng +
  kiểm lệch đúng dạng L1/L2 trên dữ liệu thô (không regen backup).
- C4: expand15 thêm stem-exemption "Which statement describes the picture?".
- C5: khôi phục 7 gạch nối TP trong content-new.js (-gan/-ja/-jil/-jjae/dangbun-gan/
  dae-/sin-) + cập nhật pin v213 D1 lên 8 ngoại lệ (TP_HYPHEN_8, đối chiếu v254:205).
- C6: index.html — entry report trong PRON_DIAG_SETS.tc: sym "r"→"ɹ" + target.sym "r"→"ɹ"
  (read giữ nguyên; chữ 人 ZH giữ sym "r" vì là pinyin r, không đụng).
- C7: scratch-v291/t5_pre.md5 — T5_VOCAB md5 11102973… → 6fc64058… (chỉ 1 ký tự đổi).
- D: đã chạy --measure (p0_measured_counts.json mới, exit 0).
- md5 sau sửa: content-new.js 034ccb76…, index.html d8f08c16… (đổi đúng 2 file đã sửa
  nội dung; content.js/sw.js/config.js không đổi).

## Kết quả chạy lại (20/12 tối, 1 file/lần, heap 2048, PROBE_BASE=cây nháp, đếm đủ từ log trên đĩa)

13/13 file 0 FAIL (log: scratch-v308/verifier/rerun/):

| File | Kết quả |
|---|---|
| test_v118_vocab_cards.js (A) | 96 PASS, 0 FAIL |
| test_vocab_unified_v103.js (A) | 82 PASS, 0 FAIL |
| test_vocab_v108d.js (A) | 22 PASS, 0 FAIL |
| test_v216_stroke_labels.js (B) | 47 PASS, 0 FAIL |
| test_v232_zh_accuracy.js (B) | 37 checks, 0 FAIL |
| test_expand18_toeic.js (C2+C3) | 44 PASS, 0 FAIL |
| test_expand15_toeic.js (C4) | 12 PASS, 0 FAIL |
| test_v254_tp.js (C5) | 55 PASS, 0 FAIL |
| test_v213_data.js (C5 pin) | 262 PASS, 0 FAIL |
| test_v290_wave2_s1fixes.js (C6) | 44 PASS, 0 FAIL |
| test_v291_wave3_quyet.js (C7) | 39 PASS, 0 FAIL |
| test_v196_sidebar_labels.js (C1, sau regen) | 36 PASS, 0 FAIL |
| test_p0_change_workflow.js (D) | 7 PASS, 0 FAIL |

- D có thêm 1 FAIL trung gian: audit lần đầu FAIL registry vocab_cards.tc
  (registry 6497 vs đo thật 6154 — do dedup Đợt B). Đã cập nhật p0_pin_registry.json
  (6497→6154, old [5473, 6497], updated 2026-12-20), chạy lại --measure, audit lại
  0 FAIL (pin-audit 0 pin lệch, drifted-positions=0).
- C1: regen snapshot bằng V196_REGEN_EXPECTED=1 (sau khi kiểm hết 291 hunk),
  snapshot mới sha256 b64a9893… (cũ 2e0b69f2…), 76.541 dòng; đã ghi SUA vào comment
  test_v196_sidebar_labels.js theo tiền lệ; chạy lại bình thường 36/0.
- md5 cuối: index.html d8f08c16, content.js d9bfd867 (không đổi), content-new.js
  034ccb76, sw.js 74741b55 (không đổi), config.js 043c857e (không đổi);
  p0_measured_counts.json khớp md5 cây cuối.
- **15 FAIL run6 đã hết sạch trên cây nháp.** Verifier xong. Còn mở: test_v293
  (parent quyết sau); Đợt C cách viết.
