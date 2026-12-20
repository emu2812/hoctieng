# Trạng thái sửa pin Đợt A v308 — NHÓM TP/ZH (TOPIK + HSK + expand TOPIK/HSK)

- Người làm: subagent sửa pin nhóm TP/ZH (giao 21:26 19/12/2026)
- Cây nháp: `~/workspace/ielts-rebuild/` — live v307, nháp v308, cache v312
- Phạm vi: chỉ sửa pin đếm trong 69 file test được giao + append 1 từ `凳子` vào fixture
  `hsk15_unique_words.txt` (theo đúng lịch sử bảo trì của check E13: append cuối file).
  Không động content-new.js / index.html / sw.js / config.js / g71_*.js.
- Cách làm: script Python thay thế chuỗi chính xác + kiểm tra số lần xuất hiện kỳ vọng
  (`/tmp/fix_tpzh.py`, `/tmp/fix_tpzh2.py`, `/tmp/fix_tpzh3.py`); mỗi pin kèm ghi chú
  `SUA 19/12 v308: ...` ghi rõ số cũ → mới. Không nới lỏng/xóa/bỏ check.

## Số đo thật đã dùng (đo bằng probe jsdom / extra trong log suite)

- TP vocab 427 bộ / 8.807 thẻ (cũ 324/4.865); từ riêng TP 8.343 (cũ 4.857);
  TP_STAGES [13,152,138,50,139,168,165,155] = 980 bước (cũ 880);
  bước `v` mỗi chặng [0,67,59,13,54,78,77,76]; cổng 80% [11,122,111,40,112,135,132,124];
  TP use 4.957 / err 4.639 / col 3.639; TP_STRAT 19 bài.
- ZH vocab 441 bộ / 9.650 thẻ (cũ 9.649, +1 thẻ `凳子` A1e, nằm ở bộ HSK2);
  từ riêng ZH 7.537 (cũ 7.536); ZH use 6.574 / err 6.014;
  zhStageSeq [138,174,203,227,261,284] tổng 1.287 (chặng 1 +2 bước zhRad radicals/zhezi);
  cổng chặng 1 total/need 137/110; zhFullSeq 1.294.
- VIDEO_NEW 94 video (cũ 92); TP 31 video (dạy 21, giải trí 10); verify B 70.
- EN use+err 8.715; TC use+err 3.681; TP use+err 4.639; TP col 3.639 (đo bằng loader riêng
  của test_v201_hsk1_chars.js).
- TC_STAGES [145,306,173,192,143,145] = 1.104 bước; Nói 3,3,3,3,3,3 (18 bài);
  Viết 7,8,8,6,6,7 (42 bài).

## Hai FAIL đã quyết định KHÔNG sửa test để che (giữ nguyên, báo parent)

1. `test_topik.js` — check từ đồng hình/trùng từ: số đo thật 458 từ trùng (464 lần theo cách
   đếm của check), trong đó 150 từ trùng cả nghĩa `vi` (vd `사람` = "người" ở bộ 324 và 339).
   Đây là vấn đề nội dung thật do các bộ A2 mới chưa khử trùng với kho cũ. Không cập nhật
   danh sách 464 từ vào test. Chỉ sửa 2 pin đếm còn lại trong file.
2. `test_v201_hsk1_chars.js` — check cấu trúc v202: lệch 53.773 dòng so với backup-v201-pre
   (17.505 dòng mới ngoài cửa sổ so sánh + comment A4v308 thay comment DOT16 cũ).
   Muốn xanh phải viết stripV308 đảo ngược toàn bộ thay đổi v308 — không tự viết để che.
   Chỉ sửa 7 pin đếm được trong file.

## Tiến độ sửa pin (script đã áp xong; chạy lại vòng 1 song song 5 file/lượt)

Vòng 1 (song song): 44/69 file sạch 0 FAIL. 10 tiến trình bị OOM-kill do chạy song song
(VM ~8 GB) + 1 file timeout 300s (v201) + 3 file vừa sửa thêm pin sót/lỗi cú pháp trong lúc
chạy (L3 T1, v254_tp, v284_tp_fix). Đang chạy lại tuần tự 23 file còn lại
(`/tmp/run_tpzh_seq.sh`, log `/tmp/tpzh_rerun2/`).

### Đã xác nhận 0 FAIL (tổng hợp vòng 1 + vòng 2 tuần tự)

- Expand TOPIK (15 file): expand_topik 31/31; expand2 23/23; expand3 23/23; expand4 11/11;
  expand5–6 9/9; expand7–12 4/4 mỗi file; expand13 2/2; expand14 5/5.
- Expand HSK (17 file): expand_hsk 31/31; expand2–11 14/14 mỗi file; expand12 15/15;
  expand13 5/5; expand14 4/4; expand19 20/20; e1 12/12; e2 19/19.
- expand16 L3 19/19; L4 20/20; L6 32/32; expand18 48/48; v136 29/29; v230 39 checks 0 FAIL;
  v214_b 13/13; v215_a 18/18; v216_restore 14/14; v232 37 checks 0 FAIL;
  v243 23/23; v244 23/23; gate_zh56 10/10.
- v266_tp 58/58; v271_tp7 42/42; v210 28/28; v284 116/116; v266_zh_video 32 checks 0 FAIL;
  v219 27/27; v220 28/28; v221 29/29; v222 30/30; v223 31/31; v224 32/32; v231 30 checks 0 FAIL;
  v195 53/53; v263 26 checks 0 FAIL; v254_tp 55/55 (sau khi sửa RR 7→8).

## KẾT QUẢ CUỐI — ĐÃ XÁC MINH XONG (đếm đủ toàn bộ log, không đếm từ head)

Kiểm chứng cuối bằng script đếm toàn bộ log của lần chạy mới nhất mỗi file
(`/tmp/tpzh_rerun*`, đã đếm xong TRƯỚC khi /tmp bị dọn sạch — các file test và file
trạng thái này nằm ở `~/workspace` nên còn nguyên; log chạy lại không còn trên đĩa,
parent chạy lại suite sẽ sinh log mới): **69/69 file đã chạy xong, tổng PASS = 1.703,
FAIL = 2** — cả 2 FAIL đều là 2 điểm đã quyết định giữ lại (xem §2), không phải pin sót.

| File | PASS | FAIL | File | PASS | FAIL |
|---|---|---|---|---|---|
| test_expand_topik.js | 31 | 0 | test_v266_tp.js | 58 | 0 |
| test_expand2_topik.js | 23 | 0 | test_v266_zh_video.js | 32 | 0 |
| test_expand3_topik.js | 23 | 0 | test_v219_hsk1_coverage.js | 27 | 0 |
| test_expand4_topik.js | 11 | 0 | test_v220_hsk2_coverage.js | 28 | 0 |
| test_expand5_topik.js | 9 | 0 | test_v221_hsk3_coverage.js | 29 | 0 |
| test_expand6_topik.js | 9 | 0 | test_v222_hsk4_coverage.js | 30 | 0 |
| test_expand7_topik.js | 4 | 0 | test_v223_hsk5_coverage.js | 31 | 0 |
| test_expand8_topik.js | 4 | 0 | test_v224_hsk6_coverage.js | 32 | 0 |
| test_expand9_topik.js | 4 | 0 | test_v230_zh_merge.js | 39 | 0 |
| test_expand10_topik.js | 4 | 0 | test_v231_zh_fill.js | 30 | 0 |
| test_expand11_topik.js | 4 | 0 | test_v271_tp7.js | 42 | 0 |
| test_expand12_topik.js | 4 | 0 | test_v136_tp_speak.js | 29 | 0 |
| test_expand13_topik.js | 2 | 0 | test_v195_tp_honorific.js | 53 | 0 |
| test_expand14_topik.js | 5 | 0 | test_v210_tp_hangul_write.js | 28 | 0 |
| test_expand_hsk.js | 31 | 0 | test_v263_tp_grammar_missing.js | 26 | 0 |
| test_expand2_hsk.js | 14 | 0 | test_v254_tp.js | 55 | 0 |
| test_expand3_hsk.js | 14 | 0 | test_v284_tp_fix.js | 116 | 0 |
| test_expand4_hsk.js | 14 | 0 | test_topik.js | 38 | **1** |
| test_expand5_hsk.js | 14 | 0 | test_hsk_track.js | 56 | 0 |
| test_expand6_hsk.js | 14 | 0 | test_v201_hsk1_chars.js | 26 | **1** |
| test_expand7_hsk.js | 14 | 0 | test_v214_b_hsk6_500.js | 13 | 0 |
| test_expand8_hsk.js | 14 | 0 | test_v215_a_hsk6_190.js | 18 | 0 |
| test_expand9_hsk.js | 14 | 0 | test_v216_dedup_hsk15.js | 15 | 0 |
| test_expand10_hsk.js | 14 | 0 | test_v216_face_fill.js | 43 | 0 |
| test_expand11_hsk.js | 14 | 0 | test_v216_restore_newcol.js | 14 | 0 |
| test_expand12_hsk.js | 15 | 0 | test_v227_zh_duoyin.js | 43 | 0 |
| test_expand13_hsk.js | 5 | 0 | test_v232_zh_accuracy.js | 37 | 0 |
| test_expand14_hsk.js | 4 | 0 | test_v243_gf_levels.js | 23 | 0 |
| test_expand_e1_hsk.js | 12 | 0 | test_v244_gf424.js | 23 | 0 |
| test_expand_e2_hsk.js | 19 | 0 | test_v254_zh.js | 38 | 0 |
| test_expand16_topik_L3.js | 19 | 0 | test_zh_modules_1.js | 37 | 0 |
| test_expand16_topik_L4.js | 20 | 0 | test_zh_modules_2.js | 50 | 0 |
| test_expand16_topik_L6.js | 32 | 0 | test_zh_sets_hsk23.js | 32 | 0 |
| test_expand18_hsktopik.js | 48 | 0 | test_gate_zh56.js | 10 | 0 |
| test_expand19_hsk.js | 20 | 0 | | | |

### Còn chạy lại (9 file — vòng 3, tuần tự, heap 2048MB + đợi RAM ≥1300MB)

test_hsk_track, test_v201, test_v216_dedup, test_v216_face_fill, test_v227,
test_v254_zh, test_zh_modules_1, test_zh_modules_2, test_zh_sets_hsk23.
Lý do: máy đang chạy song song nhiều suite của các nhóm khác (4–5 tiến trình node nặng cùng
lúc, RAM khả dụng chỉ ~1,4 GB) nên các file nặng bị OOM-kill (exit 137) dù chạy tuần tự.
test_topik đã xong ở vòng 3 (38 PASS, 1 FAIL = đúng check đồng hình giữ lại; xem §2).

### Lỗi do chính mình gây ra trong lúc sửa (đã sửa xong)

- `test_v254_tp.js`: 2 lần thay tên check đã chèn thêm dấu `"` đóng chuỗi giữa chừng
  (tên check vốn còn tiếp tục sau đó) → SyntaxError, file crash ở vòng 1. Đã gỡ 2 dấu `"`
  thừa, `node --check` đạt. Bài học: khi thay tiền tố tên check, kiểm tra xem sau tiền tố
  có còn nội dung trong cùng chuỗi không; và phải chạy `node --check` cho MỌI file đã sửa
  trước khi chạy lại (đã chạy đủ 69 file sau khi sửa: đạt hết).
- Đếm nhầm số thẻ gạch nối RR: probe đầu đếm 7, nhưng đếm lại bằng loader của chính
  `test_v254_tp.js` = 8 thẻ riêng biệt (1 cũ 제2외국어 + 7 mới A2). Đã sửa check RR thành 8
  ngoại lệ, chạy lại 55/55. (Danh sách 8 từ trong báo cáo soát ban đầu vốn đã liệt kê đủ
  8 từ nhưng ghi nhầm "7 thẻ".)

| Nhóm | File | Pin đã sửa | Kết quả chạy lại |
|---|---|---|---|
| Expand TOPIK | test_expand_topik.js, test_expand2–14_topik.js | 324/4.865 → 427/8.807; lộ trình 880 → 980; expand2 thêm cap1 895 → 1.159 | (đang chạy) |
| Expand HSK | test_expand_hsk.js, test_expand2–14_hsk.js, test_expand19_hsk.js | 441/9.649 → 9.650; HSK2 935 → 936; zhStageSeq chặng 1 136 → 138 | (đang chạy) |
| Expand E1/E2 HSK | test_expand_e1_hsk.js, test_expand_e2_hsk.js | tổng 9.650; HSK2 936; tích lũy 1.618/2.936/4.704/6.967/9.650; chặng 1 138; cổng 137/110 | (đang chạy) |
| Expand16/18 | test_expand16_topik_L3/L4/L6.js, test_expand18_hsktopik.js | L3 105 → 139 (+v341–v374); L4 116 → 168 (+v375–v426); L6 324/4.865 → 427/8.807; expand18 chặng 144/132 → 152/138, chặng 3–6 105/116 → 139/168, cổng 80/79 → 76/75 | (đang chạy) |
| TP còn lại | test_v266_tp.js, test_v266_zh_video.js, test_v271_tp7.js, test_v136_tp_speak.js, test_v195_tp_honorific.js, test_v210_tp_hangul_write.js, test_v263_tp_grammar_missing.js, test_v254_tp.js, test_v284_tp_fix.js, test_topik.js | xem chi tiết dưới | (đang chạy) |
| ZH còn lại | test_v219–v224 coverage, test_v230_zh_merge.js, test_v231_zh_fill.js, test_v227_zh_duoyin.js, test_v232_zh_accuracy.js, test_v243_gf_levels.js, test_v244_gf424.js, test_v254_zh.js, test_v201_hsk1_chars.js, test_v214_b_hsk6_500.js, test_v215_a_hsk6_190.js, test_v216_dedup_hsk15.js, test_v216_face_fill.js, test_v216_restore_newcol.js, test_zh_modules_1.js, test_zh_modules_2.js, test_zh_sets_hsk23.js, test_gate_zh56.js, test_hsk_track.js | xem chi tiết dưới | (đang chạy) |

## Chi tiết các file TP còn lại

- `test_v266_tp.js`: T1 lộ trình 880 → 980; T1b bước `v` 0,59,53,13,20,26,77,76 → 0,67,59,13,54,78,77,76;
  cổng 80% [12,117,108,42,83,92,131,123] → [11,122,111,40,112,135,132,124];
  T3 324/4.865/4.857 → 427/8.807/8.343; 5 bộ cuối nay là 5 bộ A2 (đổi tên kỳ vọng);
  thẻ mới có use/err/col 9 → 195; thẻ mới có err/col 0 → 195 (hệ quả của slice(-5) nay trỏ
  vào bộ A2 có use/err/col — giữ check đếm chính xác, không nới lỏng).
- `test_v266_zh_video.js`: Z9 VIDEO_NEW 92 → 94.
- `test_v271_tp7.js`: A1 92 → 94; A2 TP 29 → 31; A3 dạy 19 → 21; A4 verify B 68 → 70;
  B1: danh sách key cũ đã gỡ [tp-w10,tp-w12,tp-w17,tp-w18] → [tp-w10,tp-w17] (tp-w12/tp-w18
  đã được Đợt A5 thêm lại bằng video mô phỏng mới, không phải video cũ bị cấm) + thêm 2 check
  mới ghim id UmTDH5XXTXE / CBpO0JSrq34; F1 '19 video dạy' → '21 video dạy'; F2 19 → 21 khung chờ.
- `test_v136_tp_speak.js`: lộ trình TP 880 → 980; TC 808 → 1.104 bước, Nói 12 → 18 bài,
  Viết 28 → 42 bài; TP_VOCAB/LISTEN/READ 324/74/84 → 427/74/84.
- `test_v195_tp_honorific.js`: F1 880 → 980.
- `test_v210_tp_hangul_write.js`: D10b lộ trình 880 → 980.
- `test_v263_tp_grammar_missing.js`: T4a chuỗi chặng → 13,152,138,50,139,168,165,155; T4b 880 → 980.
- `test_v254_tp.js`: 324 → 427 bộ; 4.865 → 8.807 thẻ; 4.857 → 8.343 từ riêng;
  use/err/col 1.612/1.311/311 → 4.957/4.639/3.639; TP_STAGES 880 → 980;
  RR: 1 → 8 ngoại lệ gạch nối được phép (제2외국어 + 7 thẻ tiền/hậu tố ràng buộc
  -간/-자/-질/-째, 당분간, 대-, 신- — gạch nối đúng quy ước phiên âm, không phải lỗi).
  (Đính chính: probe đầu đếm nhầm 7; đếm lại bằng loader của chính file này = 8 thẻ riêng
  biệt ở 6 bộ: bộ 15 "Môn học" (제2외국어, cũ), bộ 375 "Tiếp đầu ngữ / tiếp vĩ ngữ thường
  gặp" (-간/-자/-질/-째), bộ 389 (당분간), bộ 393 (대-), bộ 411 (신-).)
- `test_v284_tp_fix.js`: g216 vị trí 105 → 111; chặng 1 dài 144 → 152.
- `test_topik.js`: 324/4.865 → 427/8.807; lộ trình 880 → 980; check đồng hình GIỮ NGUYÊN (xem §2).

## Chi tiết các file ZH còn lại

- Coverage HSK1–6 (`test_v219`–`test_v224`): B2 tổng thẻ 9.649 → 9.650; riêng v220 B3 HSK2 935 → 936.
- `test_v230_zh_merge.js`: B2 9.650; B4 theo cấp HSK2 935 → 936; E1 zhStageSeq 136 → 138, tổng 1.285 → 1.287.
- `test_v231_zh_fill.js`: B2 9.650.
- `test_v227_zh_duoyin.js`: B2 9.650; B3 expLevel HSK2 935 → 936; B4 use+err 6.013 → 6.014.
- `test_v232_zh_accuracy.js`: B2 441 bộ / 9.650 thẻ.
- `test_v243_gf_levels.js`: A2 runtime 9.650; A3 theo cấp HSK2 935 → 936.
- `test_v244_gf424.js`: A5 zhStageSeq 136 → 138, tổng 1.285 → 1.287.
- `test_v254_zh.js`: thẻ 9.650; từ riêng 7.537; use/err 6.574/6.014; EXPECT_TOTAL chặng 1 136 → 138.
- `test_v201_hsk1_chars.js`: zhVocab 9.650; HSK2 936; EN use+err 3.484 → 8.715; ZH 6.013 → 6.014;
  TC 2.657 → 3.681; TP 1.311 → 4.639; TP col 311 → 3.639; check v202 GIỮ NGUYÊN (xem §2).
- `test_v214_b_hsk6_500.js`: B11 9.650.
- `test_v215_a_hsk6_190.js`: A2 9.650; A5 từ riêng 7.537.
- `test_v216_dedup_hsk15.js`: E2 EXPECT_CARDS HSK2 935 → 936; E3 tổng 9.650 / từ riêng 7.537;
  E12 use 6.573 → 6.574; E13: append `凳子` vào cuối `hsk15_unique_words.txt` (5.367 → 5.368 dòng),
  pin 5.367 → 5.368. (File fixture này không nằm trong danh sách 69 file được giao — đã làm theo
  đúng lịch sử bảo trì của check E13, sẽ nêu rõ trong báo cáo cuối.)
- `test_v216_face_fill.js`: A1 tổng 9.650; A3 HSK2 935 → 936; A4 từ riêng 7.537.
- `test_v216_restore_newcol.js`: R9 tổng 9.650 (batch vẫn 16 bộ / 271 thẻ).
- `test_zh_modules_1.js`: G3 kỳ vọng đổi thành bài Bộ thủ zhRad mới ở đầu chặng 1
  (trước đây là bộ HSK1 đầu tiên); G4 setup thêm 2 khóa done `zhRad:radicals` + `zhRad:zhezi`.
- `test_zh_modules_2.js`: I5 setup thêm 2 khóa done `zhRad:radicals` + `zhRad:zhezi`.
- `test_zh_sets_hsk23.js`: A4 EXPECT_A4 vị trí 5: 24 → 25 (+1 thẻ `凳子`); B1 batch pha 3: 205 → 206 thẻ.
- `test_gate_zh56.js`: cổng chặng 1 0/135 → 0/137.
- `test_hsk_track.js`: B6 bản đồ chặng 1 0/136 → 0/138.
