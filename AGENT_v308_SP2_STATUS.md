# AGENT_v308_SP2_STATUS.md — Kiểm chứng độc lập dẫn chiếu clause (SP-2)

Nhiệm vụ: đối chiếu từng dẫn chiếu `clause` trong test_p0_rule_sweep.js với văn
bản chuẩn thật (NIKL 표준 발음법, 국어의 로마자 표기법, GF 0023-2020/GF 0025-2021,
ETS TOEIC Handbook, NIIED TOPIK guide, quyết Linh trong QUY_TAC_DUNG.md/MEMORY.md).

## Trạng thái: XONG 19/12/2026

- Đã đọc: test_p0_rule_sweep.js (toàn bộ, đặc biệt bảng SWEEPS),
  NGUYEN_NHAN_KIEM_CHUNG.md (§SP-2), QUY_TAC_DUNG.md (toàn bộ),
  MEMORY.md + memory/2026-12-13.md (quyết Linh).
- Đã tra văn bản chuẩn thật: toàn văn NIKL 표준 발음법 (제12/19/20항),
  지침 로마자 표기 (국립중앙도서관, theo 국어의 로마자 표기법 제2014-42호),
  GF 0023-2020/GF 0025-2021 (moe.gov.cn + toàn văn Scribd),
  ETS TOEIC Examinee Handbook (nguyên văn hướng dẫn Part 1/2),
  NIIED TOPIK guide (4 nguồn độc lập).
- Đã kiểm trên đĩa: thẻ 축하/입학 (content-new.js:122567/124322), bài dạy
  TP_SANDHI (content-new.js:115541), đếm PH_WORDS_TC (content-new.js:629).
- Đã chạy thật sweep 19/12: TONG 24 PASS 11 FAIL 13 (log /tmp/sp2_sweep_run.log).

## Kết quả: 14 dẫn chiếu — ĐÚNG 6 / SAI 7 / KHÔNG KIỂM ĐƯỢC 1

- ĐÚNG: I1, I2, S2, S3, L1, L2.
- SAI: H1, H2, H3, H4, H5, S1, Q1.
- KHÔNG KIỂM ĐƯỢC: RAW (quy ước nội bộ, không phải dẫn chiếu chuẩn ngoài).

## 3 phát hiện lớn (chi tiết trong SP2_CLAUSE_KIEM_CHUNG.md)

1. Cả 5 dẫn chiếu ㅎ đều sai số điều: luật ㅎ là **제12항**, không phải 제19항/
   제20항 (제19항 = ㅁ/ㅇ+ㄹ→ㄴ; 제20항 = ㄴ↔ㄹ). Lỗi hệ thống, cùng loại với
   lỗi SP-2 sinh ra để chặn.
2. H4 lẫn chính tả RR với phát âm: không có "ngoại lệ danh từ" trong phát âm
   (축하 [추카], 입학 [이팍] theo 제12항 [붙임 1]); "chukha/iphak" chỉ là cách
   viết RR của danh từ (국어의 로마자 표기법). Chạy thật chứng minh H4 FAIL oan
   đúng 1 vi phạm là bài dạy ĐÚNG (TP_SANDHI[4].examples[1].rr=chuka); báo cáo
   soát ghi bài dạy này "sai" là SAI — cần đính chính trước Đợt B.
3. S1 dẫn GF 0025-2021 là sai tài liệu: GF 0025-2021 là tiêu chuẩn trình độ HSK
   3.0, không phải chuẩn nét chữ; chuẩn nét đúng chỉ có GF 0023-2020. Lỗi này
   còn nằm trong MEMORY.md dòng 28 mục (5) — cần sửa cả dòng đó.

## Deliverable

- Báo cáo đầy đủ (kèm dẫn chiếu sửa đúng cho cả 7 clause SAI + 5 việc P0 agent
  phải làm thêm): ~/workspace/ielts-rebuild/scratch-v308/SP2_CLAUSE_KIEM_CHUNG.md
- Không sửa file nội dung, không sửa patch Đợt A, không sửa test_p0_rule_sweep.js.
- Không đẩy live.
