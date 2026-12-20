# AGENT_v308_P0_STATUS.md — Chốt chặn P0 chống tái phạm (máy, không văn xuôi)

Nguồn: `scratch-audit-du-dung/NGUYEN_NHAN_THIEU_SAI.md` mục "ĐỀ XUẤT SỬA QUY TRÌNH" (6 mục P0)
+ `scratch-audit-du-dung/NGUYEN_NHAN_KIEM_CHUNG.md` §5 (SP-1..SP-10).
Nguyên tắc: mỗi P0/SP = file máy + pin/cổng chạy thật trong suite. Không sửa file nội dung
(content.js/content-new.js/index.html/g71_*.js), không sửa patch Đợt A trong scratch-v308/.
Lệnh Linh 14:13 19/12: mỗi mục chỉ xong khi có dry-run THẬT trên cây thật — FAIL đúng lỗi
mẫu trong báo cáo, PASS khi sửa đúng giá trị. Không đẩy live; parent lo phần đẩy.
Live hiện tại: v307 (cache v311). Draft cache v312.

## Trạng thái tổng — 19/12/2026 (cập nhật lần cuối ~19:00)

| Mục | Nội dung | Trạng thái |
|---|---|---|
| P0-1 | Danh sách cấm dạng máy + pin ID video | XONG (dry-run đủ 3 chiều) |
| P0-2 | Suite provenance + cổng phủ kiểm | XONG (dry-run + chạy thật 1 phần) |
| P0-3 | Kiểm mức quy tắc (pattern sweep) | XONG (expected-fail: 13 FAIL là lỗi thật chưa sửa) |
| P0-4 | Một nguồn chuẩn duy nhất + probe nhất quán chéo | XONG (dry-run + mutate-fix) |
| P0-5 | Lưới kiểm có version + changelog | XONG (grid v1.1, dry-run đủ 3 fixture) |
| P0-6 | 2 cột viết/video + cổng "nội dung mới phải qua lưới" | XONG (expected-fail: 2 FAIL là thiếu thật) |
| SP-1 | Kiểm chính bộ sinh v266 W4 | XONG (TONG 25 PASS 25; fixture FAIL 2) |
| SP-2 | Luật sweep dẫn điều khoản chuẩn | XONG PHẦN MÁY (check trong P0-3); còn chờ agent thứ hai xác minh dẫn chiếu từ văn bản chuẩn |
| SP-3 | Cổng chống mất dòng trí nhớ | XONG (cron kiem-tra-tri-nho-dung đã cập nhật + verify) |
| SP-4 | Brief đính kèm file cấm máy | XONG (cổng trong p0_coordinator_gate.js) |
| SP-5 | Cổng merge khóa theo md5 | XONG (p0_merge_md5_gate.js, dry-run 3 chiều) |
| SP-6 | Resume kiểm tính đầy đủ của log | XONG (heartbeat runner + p0_suite_log_health.js) |
| SP-7 | Hoàn tất chuyển đổi JSON | CHƯA XONG — dự án riêng (GĐ0 đã đóng); tạm thời mọi PR nội dung bắt buộc qua sweep P0-3 |
| SP-8 | Registry nguồn chuẩn có hạn kiểm lại | XONG (standards_registry.json + probe, dry-run 3 chiều) |
| SP-9 | Cổng kiểm trải nghiệm thật | XONG PHẦN MÁY (p0_real_experience_gate.js); đầu vào cần tay Linh (ảnh chụp thật) |
| SP-10 | Cổng hoàn thành của coordinator | XONG (p0_coordinator_gate.js, dry-run 5 fixture) |

## P0-1 — Danh sách cấm dạng máy + pin ID video — XONG
- File: `p0_banned_video_ids.json` (3.970 B, v1, 2026-12-19, 9 mục), `test_p0_banned_ids.js` (8.882 B).
- ID bị cấm còn hiệu lực (QĐ-0612-20(10)/QĐ-0612-24(2), 07/12): `_Ky9ZtZLmcE` (tp-w9),
  `EcIUpHLqKWI` (tp-w10a), `RnVOkKEPWPI` (tp-w10b), `DN-fu669eXE` (tp-w10c),
  `LZmbVl2U87w` (tp-w16), `HhQD5JjYeDw` (tp-w17b).
- ID được Linh ghi đè 13:28 19/12 (chỉ 3 video này, lệnh cấm còn hiệu lực với video khác):
  `qVp_YiFzxTA` (tc-w11), `mk4yKgIVBds` (tp-w3), `RXvrbicfSPM` (tp-w14).
- Bẫy: `test_v201_hsk1_chars.js` chứa ID bị cấm trong V286_VMAP (map strip) — pin KHÔNG quét
  file test, chỉ quét runtime VIDEO_NEW + text thô content-new.js/content.js/index.html.
- Dry-run 19/12:
  - Cây thật: `TONG 39 PASS 39 FAIL 0`.
  - `P0_MUTATE_BANNED_ID=_Ky9ZtZLmcE` → `TONG 39 PASS 37 FAIL 2`.
  - JSON mô phỏng v307 (qVp_YiFzxTA bị cấm, không ghi đè) → `TONG 42 PASS 34 FAIL 8` — pin
    đã chặn được v307.
- Chưa chạy trong full suite (suite pattern test_*.js sẽ tự nhặt).

## P0-2 — Suite provenance + cổng phủ kiểm — XONG
- File: `run_suite_v308.sh` (runner provenance), `test_p0_provenance_gate.js`.
- Sửa hạ tầng kiểm tra duy nhất: `test_v214_a_reading_ng.js:44` — nạp config.js từ cây nháp
  thay vì `english-web-standalone` (config.js byte-identical giữa 2 cây, đã kiểm 19/12).
- Bundle thật 19/12: `9c9d3213626c68218beb32a34f6492de`.
- Dry-run 19/12:
  - Cổng trên cây thật: `TONG 5 PASS 5 FAIL 0` (593 file quét, cổng tự loại mình).
  - Fixture khôi phục dòng nạp cây cũ → `TONG 5 PASS 4 FAIL 1`, FAIL đúng dòng nạp cây cũ.
  - Log suite giả đúng → `TONG 11 PASS 11 FAIL 0`; log md5 bị zero → FAIL 1; log thiếu
    dòng PROVENANCE → FAIL 1.
  - Lần chạy runner đầu chết ngay: lỗi syntax dòng 32 (backslash thừa trước dấu " trong vòng
    lặp) — đã viết lại sạch, `bash -n` OK, chmod +x.
  - Chạy thật 1 phần 150 s: 9 test xong, mỗi test có dòng PROVENANCE; cổng trên log thật
    1 phần: `TONG 11 PASS 10 FAIL 1` — FAIL duy nhất là 587 test chưa chạy/không có dòng
    PROVENANCE (đúng kỳ vọng với log 1 phần), chứng minh bundle/md5/PROBE_BASE khớp trên
    log thật.
- Còn lại cho coordinator v308: chạy full suite bằng runner này (không tạo runner thứ hai
  không có provenance); cổng provenance + SP-6 log-health chạy trên log tổng sau suite.

## P0-3 — Kiểm mức quy tắc (pattern sweep) — XONG (expected-fail)
- File: `test_p0_rule_sweep.js` (27.170 B, 351 dòng). Quét runtime qua jsdom deep-walk:
  414.603 chuỗi, 5.904 trường RR (sau lọc Latin), 16.567 trường IPA, 2.115 mục nét ZH.
  KHÔNG quét text thô — regex text thô bỏ sót vì TP vocab có 2 dạng nhúng.
- Mỗi sweep ghi rõ điều khoản chuẩn nó thực thi (trường `clause`: NIKL 제19항/제20항,
  GF 0023-2020, ETS Handbook, quyết Linh 13/12, chuẩn IPA) — check SP-2 trong file assert
  mọi sweep đều có clause (PASS).
- Dry-run 19/12:
  - Cây thật: `TONG 24 PASS 11 FAIL 13` — 13 FAIL là lỗi thật chưa sửa (Đợt B), KHÔNG phải
    lỗi probe. FAIL thật: H1 43 lỗi RR -하다; H2 1 prose "따뜻하다 đọc ttatteuthada"
    (TP_VOCAB[7].cards[6].err); H3a 9 `th` trong RR; H3b 3 `jotseumnida`; H4 1 `축하`
    sandhi `chuka`; H5 15 lần xuất hiện/9 dạng sai mức câu; I1a 8 trường IPA có r thường;
    I1b 654 span IPA prose có r thường; S2 4 lỗi nét họ 长; Q1 1.844/1.844 quiz ngữ pháp
    TP không đủ 4 lựa chọn; L1 Part 2 rò 33 why-span + 16 digit; L2 46/46 Part 1 sai.
  - Fixture `P0_SWEEP_FIXTURE=corrected`: `TONG 16 PASS 16 FAIL 0` — probe qua khi dữ liệu
    đúng, chứng minh FAIL trên cây thật là do nội dung, không do probe.
  - Chốt chặn hồi quy PASS: I2a IPA TC không có /ɒ|əʊ/; I2b PH_WORDS_TC đúng 43 khóa
    (19 nguyên âm + 24 phụ âm); S1 tên nét trong tập GF; S3 车 = 竖折 đúng; RAW raw==runtime
    với pattern ㅎ; H5b 9/9 dạng câu đã biết bị bắt.
- Bài học đã ghi trong probe (không flag sai): /ɪə|eə|ʊə/ trong IPA TC là dãy hợp lệ qua
  ranh giới âm tiết AmE (client/dial/loyal/violation) — chỉ /ɒ|əʊ/ là GB không mơ hồ,
  đo thật TC = 0. `ts` chung trong RR Hàn là hợp lệ qua ranh giới âm tiết (itseumnida…) —
  chỉ `jotseumnida` sai. "44 âm Anh dưới nhãn 43 âm Mỹ": module PH_WORDS_TC tự nó là
  43 ký hiệu Mỹ; phần còn lại là vị trí miệng dạy cho /ɪr, ɛr, ʊr/ + giọng mẫu en-GB.
- Lưu ý cho coordinator: 13 FAIL này phải được ghi là expected-fail cho tới khi Đợt B sửa
  xong nội dung; KHÔNG được "sửa probe cho xanh" thay vì sửa nội dung.

## P0-4 — Một nguồn chuẩn duy nhất + probe nhất quán chéo — XONG
- File: `p0_canonical.json` (1.201 B), `test_p0_canonical.js` (16.095 B, 262 dòng).
- Chuẩn: IELTS↔CEFR B1=4.0–5.0, B2=5.5–6.5, C1=7.0–8.0, C2=8.5–9.0; TOEIC 0 null,
  120 A1, 225 A2, 550 B1, 785 B2, 945 C1; Band 0 = 11 bước, Pre-A1.
- Dry-run 19/12:
  - Cây thật: `TONG 69 PASS 57 FAIL 12`.
  - `P0_MUTATE=fix` (sửa đúng giá trị trong bộ nhớ): `TONG 67 PASS 67 FAIL 0`.
  - FAIL thật: RB_STAGE_INFO CEFR sai ở Band 4,0 (A2+ → B1-), 5,5 (B1+), 7,0 (B2+);
    TC_STAGES 750 ghi B2 (đúng B1), 900 ghi C1 (đúng B2); Band 0 ghi "8 bước" vs đo thật
    11; `cefrCoverageHTML` còn "8 bước" và "10 bước"; Band 8,5 `can` hứa Nói/Viết nhưng
    kho có 0 bài như vậy; `regionPoolNote` chết (chỉ định nghĩa + export, không nơi nào
    gọi — patch A5 của integrator sửa).

## P0-5 — Lưới kiểm có version + changelog — XONG
- File: `BANG_KIEM_DU_DUNG.md` (lưới grid v1.1), `bang_kiem_version.json`
  (`"version":"v1.1"`, 2026-12-19, DU 82 / DG 29 / BK 8 / tổng 119),
  `test_p0_grid_version.js`.
- Ô mới: DU-C-15 (2 cột viết/video), DU-EN-18 (CEFR-J A1–B2), DU-TP-20 (NIKL 10.635),
  DG-20 (cách viết), DG-21 (hành vi runtime), §O (verifier phải ghi rõ dùng lưới version
  nào), §N changelog 19/12.
- Dry-run 19/12: cây thật `TONG 16 PASS 16 FAIL 0`; fixture xóa dòng version → FAIL 2;
  fixture xóa hàng DU-EN-18 → FAIL 1; JSON đổi version v9.9 → FAIL 1.
- Lưu ý đã ghi trong lưới: DU-C-09 nói VIDEO_NEW 93 nhưng runtime đo thật 92 — verifier
  phải kiểm lại.

## P0-6 — 2 cột viết/video + cổng "nội dung mới phải qua lưới" — XONG (expected-fail)
- File: `p0_video_baseline.json` (92 khóa: 65 day, 26 giaitri, 1 tulieu),
  `p0_coverage.json` (92 điểm: bắt buộc có viết 50, bắt buộc một phần 3, bắt buộc thiếu
  viết 12, không bắt buộc 27), `test_p0_new_content_gate.js`.
- Dry-run 19/12:
  - Cây thật: `TONG 7 PASS 5 FAIL 2` — thiếu viết 15 điểm: en-w15, en-w3, en-w5, en-w9,
    tc-w5, tp-w1, tp-w10b, tp-w10c, tp-w14, tp-w17b, tp-w8, tp-w9 (thiếu hẳn);
    tc-w2, tc-w3, zh-w7 (một phần). Đây là thiếu thật, Đợt A(1) đang bổ sung.
  - Fixture `all-written` → `TONG 7 PASS 7 FAIL 0`.
  - Fixture `new-key` (khóa VIDEO_NEW mới không có bản ghi phủ) → `TONG 7 PASS 4 FAIL 3`,
    gồm cả khóa chưa phủ `zz-test-new-video`.

## SP-1 — Kiểm chính bộ sinh v266 W4 (NG-3) — XONG
- File: `test_p0_gen_v266.js`. Bộ sinh `scratch-v266/opt4_gen.js` (350 dòng): IIFE chạy 1 lần
  lúc tải, thêm lựa chọn thứ 4 cho TC_LISTEN part 1/3/4 + TC_READ part 5/6/7 đang có đúng
  3 lựa chọn; Part 2 giữ 3 theo đúng format ETS. Đã chạy 29/11/2026 (600 câu, 0 failures).
- Probe: (a) unit-test trực tiếp hàm sinh (timeSane/numTweak/dayTime) trên dữ liệu tổng hợp;
  (b) chạy end-to-end IIFE trên dữ liệu TC tổng hợp 3 lựa chọn; (c) hồi quy: dữ liệu TC
  hiện tại đủ 4 lựa chọn (trừ Part 2 = 3); (d) app không nạp opt4_gen.js (0 tham chiếu
  runtime — nếu ai nối lại vào runtime, cổng FAIL).
- Dry-run 19/12:
  - Cây thật: `TONG 25 PASS 25 FAIL 0` (unit timeSane 9/9, numTweak 2/2, dayTime 2/2,
    e2e 8/8, runtime 2/2, guard 1/1).
  - Fixture `P0_GEN_FIXTURE=bad-timesane` (nới lỏng timeSane "giờ sáng" 1–11 → 1–23 trong
    bộ nhớ): `TONG 25 PASS 23 FAIL 2` — FAIL đúng 2 check ("13 giờ sáng" vô lý;
    numTweak sinh "22 giờ sáng."), chứng minh probe phát hiện được validator hỏng.
- Đã đánh dấu bộ sinh NGHỈ HƯU: thêm header vào `scratch-v266/opt4_gen.js` 19/12 — one-off,
  đã chạy, đầu ra đã trong content-new.js, KHÔNG được nối vào app; muốn sinh thêm thì chạy
  tay trên bản sao dữ liệu, đọc toàn bộ lựa chọn sinh ra rồi mới áp.
  SỰ CỐ THẬT 19/12: lần thêm header đầu tiên đóng comment sớm (`*/` thừa) làm file lỗi
  cú pháp — chính cổng SP-10 chạy trên file trạng thái này đã bắt được (FAIL node --check
  opt4_gen.js); đã sửa (bỏ `*/` thừa, comment gốc đóng đúng ở dòng "Dọn sẵn 5 option rác"),
  kiểm lại: `node --check` OK + probe SP-1 chạy lại `TONG 25 PASS 25 FAIL 0`.
- Phạm vi: 1.844 câu quiz ngữ pháp TP 3 lựa chọn KHÔNG do bộ sinh này sinh ra — đó là vấn
  đề dữ liệu riêng, cổng P0-3 (Q1) đã chặn (Đợt B sửa). Câu suy biến (3 lựa chọn giống hệt)
  là dữ liệu hỏng từ trước: bộ sinh chỉ thêm được lựa chọn thứ 4 phân biệt (fallback MODS),
  không sửa được câu hỏi — đã ghi rõ trong probe, không coi là lỗi bộ sinh.

## SP-2 — Luật sweep dẫn điều khoản chuẩn (NG-4) — XONG PHẦN MÁY
- Đã có trong P0-3: mỗi sweep có trường `clause` (NIKL 제19항/제20항, GF 0023-2020,
  ETS Handbook, quyết Linh, chuẩn IPA); check "SP-2: mọi sweep đều có dẫn chiếu điều
  khoản chuẩn" trong `test_p0_rule_sweep.js:40` PASS trên cây thật.
- CÒN LẠI: một agent thứ hai xác minh các dẫn chiếu đó từ văn bản chuẩn (NIKL/GF/ETS),
  không từ tóm tắt của tác giả dữ liệu — cần parent giao việc riêng.

## SP-3 — Cổng chống mất dòng trí nhớ (NG-5) — XONG
- Cron `kiem-tra-tri-nho-dung` (daily 06:38, owner goal:english-learning-web-app) đã cập nhật
  19/12 bằng `cron.update`, verify lại bằng `cron.view`: lần chạy tới Sun 2026-12-20 06:38 +07.
- Thay đổi: đọc TẤT CẢ dòng [QT-NN] (QT-01..QT-37, 36 dòng) thay vì chỉ tới QT-18 như bản cũ;
  thêm checklist bắt buộc QT-35, QT-36, QT-37 + các quyết 19/12 (12:51/13:03 luật viết bắt
  buộc; 13:10 cách viết; 13:23 bổ sung video; 13:24 bảng Đọc IELTS; 13:28–13:29 tc-w11/tp-w3/
  tp-w14 + 5.231 từ + TP L6 + Track 5 + GF 140 nét + luật game + giọng Mỹ; 13:30 video
  không kiểm được → làm đủ viết; 13:31 video minh họa rõ/đủ/đúng; 13:32–13:33 đủ + đúng
  từ đầu tới cuối); phát hiện mất dòng thì BÁO ĐỘNG vào chat chính với tiêu đề
  "BÁO ĐỘNG: cơ chế nén/gộp đã nuốt luật" (không chỉ khôi phục lặng lẽ).
- Dry-run 19/12 (grep trên MEMORY.md thật): QT-35/36/37 mỗi mã 1 hit; 5.231: 2 hit;
  tc-w11: 2 hit; 13:30: 3 hit; 13:24: 1 hit — checklist đủ. Bản sao mô phỏng mất dòng
  (xóa QT-35/36/37): 0 hit cả 3 mã — cron mới PHÁT HIỆN + BÁO ĐỘNG, cron cũ (chỉ QT-01..
  QT-18) KHÔNG phát hiện.

## SP-4 — Brief đính kèm file cấm máy (NG-9) — XONG
- Cổng trong `p0_coordinator_gate.js` (check SP-4): báo cáo nào nhắc khôi phục/thay video
  mà không dẫn file máy `p0_banned_video_ids.json` thì FAIL. Pin P0-1 chạy trong suite
  trước mọi lần đẩy là lớp chặn cuối.
- Dry-run: xem SP-10 — fixture REPORT_VIDEO_NOCITE FAIL đúng check SP-4;
  REPORT_VIDEO_CITE PASS 5/5.

## SP-5 — Cổng merge khóa theo md5 (NG-10) — XONG
- File: `p0_merge_md5_gate.js`. Merge chỉ được khi báo cáo verifier + log suite đều tham
  chiếu đúng head md5 (bundle md5 của PR, theo đúng thứ tự PROV_FILES trong
  run_suite_v308.sh); không chấp nhận kết quả kiểm trên md5 cũ hơn.
- Dry-run 19/12 (head thật `9c9d3213626c68218beb32a34f6492de`):
  - Khớp: `TONG 4 PASS 4 FAIL 0`.
  - Verifier tham chiếu md5 cũ (`aaaa…`): FAIL 2 (không chứa head + lẫn md5 khác).
  - Log thiếu PROVENANCE-BASE: FAIL 2.
- Quyết nhịp đẩy (tối đa 1 bản nội dung/ngày trừ khi Linh lệnh) là quyết cho Linh/parent,
  không nằm trong cổng này.

## SP-6 — Resume kiểm tính đầy đủ của log (NG-11) — XONG
- Runner `run_suite_v308.sh` đã có sẵn lớp 1: chỉ bỏ qua file đã có log + dòng TONG
  (file có log nhưng thiếu TONG = chưa chạy xong, chạy lại). Thêm 19/12 lớp 2: dòng
  `HEARTBEAT <ISO UTC> [n] <file>` trước mỗi test (`bash -n` OK).
- File: `p0_suite_log_health.js` — đọc log tổng, FAIL khi: khoảng trống giữa 2 heartbeat
  liên tiếp > 600 s (suite đã chết do VM restart); file test cuối trong log không có TONG;
  log không kết thúc bằng DONE mà heartbeat cuối đã quá 600 s.
- Dry-run 19/12 (fixture log):
  - Log bình thường (gap 90 s + DONE): `TONG 4 PASS 4 FAIL 0`.
  - Log có khoảng trống 45 phút (2.700 s): FAIL 1 đúng check gap.
  - Log thiếu TONG ở test cuối: FAIL 1 đúng check TONG.

## SP-7 — Hoàn tất chuyển đổi JSON (NG-12) — CHƯA XONG
- GĐ0 đã đóng (33 file JSON + build v2.1, verifier ĐẠT); cổng chuyển đổi đã định:
  byte-match 100% + suite + verifier. Việc chuyển đổi toàn bộ nội dung sang JSON là dự án
  riêng, chưa làm trong đợt P0 này.
- Tạm thời (đã có): mọi PR nội dung bắt buộc qua sweep P0-3 trong suite, không được dựa
  vào review diff file 22 MB.

## SP-8 — Registry nguồn chuẩn có hạn kiểm lại (NG-13) — XONG
- File: `standards_registry.json` (11 danh sách: NIKL-2003, CEFR-J-1.5, EGP, Octanove
  C1/C2-1.0, ETS-IIBC-1154, Barrons-600, GF-0025-2021, GF-0023-2020, ETS-TOEIC-Handbook,
  NIIED-TOPIK, ielts-org-IDP; mỗi mục có kind official/substitute + vintage + version +
  last_reviewed 2026-12-19 + review_due), `test_p0_standards_registry.js`.
- GF 0023-2020 ghi rõ CHƯA CÓ BẢN GỐC TRÊN ĐĨA, hạn kiểm lại sớm 2027-01-19 (Đợt B cần
  nó trước khi quyết 140 nét); các mục còn lại due 2027-06-19.
- Dry-run 19/12: registry thật `TONG 7 PASS 7 FAIL 0`; fixture NIKL quá hạn
  (review_due 2026-01-01) → FAIL 1 đúng check quá hạn; fixture xóa trường vintage →
  FAIL 1 đúng check đủ trường.

## SP-9 — Cổng kiểm trải nghiệm thật (NG-14) — XONG PHẦN MÁY
- File: `p0_real_experience_gate.js`. PR đổi giao diện (index.html, g71_*.js, admin.html)
  không merge được nếu thiếu `real_experience/<version>.json` với {version, device,
  screenshot (đường dẫn tồn tại trên đĩa), date, screens}. Không đổi UI → NOT-APPLICABLE.
- Dry-run 19/12 (fixture):
  - Không đổi UI: `TONG 1 PASS 1 FAIL 0` (NOT-APPLICABLE).
  - Đổi UI, không có bản ghi: FAIL 1 đúng check bản ghi.
  - Đổi UI, bản ghi đầy đủ (fixture screenshot /tmp): `TONG 7 PASS 7 FAIL 0`.
  - Bản ghi thiếu device: FAIL 1 đúng check device.
- CÒN LẠI: đầu vào là chứng cứ của người kiểm — cần tay Linh (ảnh chụp điện thoại thật
  360px + máy tính). Cho tới khi có bản ghi thật, bản giao diện mang rủi ro đã biết, phải
  ghi rõ trong manifest. (Ảnh fixture /tmp chỉ để chứng minh cổng kiểm đường dẫn, không
  phải chứng cứ thật.)

## SP-10 — Cổng hoàn thành của coordinator (NG-15) — XONG
- File: `p0_coordinator_gate.js`. Đọc báo cáo cuối của coordinator, trích các file
  deliverable được liệt kê, kiểm TRÊN ĐĨA. File trạng thái (AGENT_*_STATUS.md) KHÔNG
  tính là deliverable. Mọi file .js deliverable phải qua `node --check`. Báo cáo về
  video phải dẫn `p0_banned_video_ids.json` (SP-4).
- Dry-run 19/12 (5 fixture):
  - REPORT_NG15 (chỉ nhắc file trạng thái, 0 deliverable — đúng mẫu 2 coordinator v308
    dừng 13:30:55 + 13:32:45 19/12): FAIL 1 "0 deliverable — giống mẫu NG-15".
  - REPORT_A3 (5 file patch A3 thật trên đĩa): `TONG 5 PASS 5 FAIL 0`.
  - REPORT_MISSING (liệt kê file không tồn tại): FAIL 1 đúng file thiếu.
  - REPORT_VIDEO_NOCITE (khôi phục video, không dẫn file cấm): FAIL 1 đúng check SP-4.
  - REPORT_VIDEO_CITE (khôi phục video, có dẫn file cấm): `TONG 5 PASS 5 FAIL 0`.
- Cách dùng cho parent/watchdog: coordinator báo "xong" mà cổng này FAIL thì spawn lại +
  báo parent. Cổng chạy: `node p0_coordinator_gate.js <file-bao-cao.md> [--root DIR]`.

## Ghi chú cho coordinator v308
- Các FAIL expected (P0-3: 13 FAIL; P0-6: 2 FAIL) là lỗi nội dung thật chưa sửa (Đợt B),
  KHÔNG phải lỗi probe — không sửa probe cho xanh thay vì sửa nội dung.
- Chạy full suite bằng `run_suite_v308.sh` (đã có provenance + heartbeat); sau suite chạy
  `test_p0_provenance_gate.js` trên log tổng + `p0_suite_log_health.js` trên log tổng +
  `p0_merge_md5_gate.js` với head md5 của PR trước khi merge.
- Trước khi merge Đợt A: chạy `p0_coordinator_gate.js` trên báo cáo cuối của coordinator.
- P0-1..P0-6 + SP-1..SP-10 (trừ SP-7 + phần người của SP-2/SP-9) đã xong phần máy 19/12 —
  đủ điều kiện để parent cho merge Đợt A → Đợt B → Đợt C theo lệnh Linh 14:14.
