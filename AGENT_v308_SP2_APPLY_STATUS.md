# AGENT_v308_SP2_APPLY_STATUS.md — Áp đính chính SP-2 vào test_p0_rule_sweep.js

Nguồn: `scratch-v308/SP2_CLAUSE_KIEM_CHUNG.md` (14 dẫn chiếu: ĐÚNG 6 / SAI 7 / KHÔNG KIỂM ĐƯỢC 1).
Phạm vi: CHỈ sửa `test_p0_rule_sweep.js`. Không sửa file nội dung, không sửa patch Đợt A, không đẩy live.

## Baseline (chạy lại 19/12 trước khi sửa)
- Chạy `node test_p0_rule_sweep.js` trên cây thật trước khi sửa: **TONG 24 PASS 11 FAIL 13** (exit 1), khớp đúng báo cáo SP-2.
- H4 FAIL oan đúng 1 vi phạm: `_globalObject.TP_SANDHI[4].examples[1].rr=chuka` (bài dạy đúng).
- RAW "chuka = 0" FAIL oan: raw chuka=1.
- Đối chiếu dữ liệu thật: `content-new.js:115541` ví dụ bài dạy `{ w: "축하", read: "추카", rr: "chuka" }` (đúng — ghi theo phát âm [추카]); `content-new.js:122567` thẻ từ `{ w: "축하", r: "chukha" }` (đúng — RR danh từ giữ h). Chỉ đúng 1 lần `"chuka"` trong toàn cây.

## Việc làm
- [x] 7 clause SAI → dẫn chiếu sửa đúng (H1/H2/H3/H4/H5/S1/Q1)
- [x] H4: sửa vị từ (chỉ trường RR thẻ từ danh từ) + check hồi quy
- [x] RAW "chuka = 0" → sửa kỳ vọng (1 lần hợp lệ trong bài dạy phát âm)
- [x] Comment "PH_WORDS_TC 39 khóa" → 43
- [x] Regex check SP-2: thêm `로마자|NIIED` (dẫn chiếu H3/Q1 mới không chứa marker cũ)
- [x] Chạy lại sweep trên cây thật + chạy fixture, đối chiếu baseline

## Kết quả chạy lại
- Runtime sau sửa: **TONG 24 PASS 13 FAIL 11** (exit 1 — còn FAIL vì Đợt B chưa sửa lỗi thật).
  2 FAIL oan đã biến mất: H4 PASS, RAW-chuka PASS, hồi quy H4 PASS.
  11 FAIL còn lại đều là lỗi thật đã biết, khớp đúng số liệu 19/12: H1 43, H2 1, H3a 9, H3b 3, H5 15 lần, I1a 8, I1b 654, S2 4, Q1 1844/1844, L1 33 rò, L2 46.
- Fixture (`P0_SWEEP_FIXTURE=corrected`): **TONG 16 PASS 16 FAIL 0** (exit 0), gồm hồi quy H4 mới + FX H4 mới.
- Kiểm sau sửa: 제19항/제20항 = 0, 외래어 표기법 = 0, "39 khóa" = 0, chuỗi cấm = 0; 제12항 = 5, 로마자 = 3, NIIED = 2; `node --check` OK.
- Chỉ sửa `test_p0_rule_sweep.js` (+ file trạng thái này). Không sửa file nội dung, không sửa patch Đợt A, không đẩy live.

## Ngoài phạm vi brief (để parent xử lý — mục 3+4 "Việc P0 agent phải làm thêm" trong báo cáo SP-2)
- Báo cáo soát (§4.1.3 / AUDIT_TP) ghi bài dạy 축하 "sai" là SAI — cần đính chính trong báo cáo soát (bài dạy đúng phát âm [추카]; chỉ thẻ RR mới dùng "chukha"). Nếu Đợt B sửa bài dạy này theo báo cáo soát thì sẽ sửa đúng thành sai.
- MEMORY.md dòng 28 mục (5) ghi "tìm bản gốc GF 0025-2021/GF 0023-2020" — cần gỡ GF 0025-2021 (đó là tiêu chuẩn HSK, không phải chuẩn nét chữ).
