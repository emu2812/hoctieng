# AGENT_v308_JSON_HARNESS_STATUS.md — Sửa khung kiểm tra theo JSON

- Nhiệm vụ (Linh quyết 06:51 20/12): test nào chỉ kiểm DỮ LIỆU thì đọc thẳng JSON, không nạp file content-new.js 22 MB qua jsdom; chỉ test kiểm HÀNH VI hiển thị mới cần nạp đủ.
- Cây nháp: `~/workspace/ielts-rebuild/` (draft v308, content-new.js md5 `66501561218f2b7ab6a2f6fede15e535`).
- Cập nhật: 20/12/2026 ~07:40 +07. RAM lúc viết: tổng 7.997 MB, **khả dụng ~2.000 MB** (dao động 141–2.078 MB trong ngày — xem §6).
- TUYỆT ĐỐI không viết chuỗi cấm QT-09 vào file nào (đã kiểm: file này + classifier + classification không chứa chuỗi đó; riêng test_v213_content.js có check Z0 đọc chuỗi đó trong content-new.js — đó là pin kiểm tra có sẵn, không phải do task này viết).
- Song song: cổng nhẹ (`AGENT_v308_LIGHTGATE_STATUS.md`, agent e547c514) + suite GitHub Actions (agent 948b94c8) + final-suite coordinator (0aef2a19, đang thử lại mỗi ~30 phút khi RAM ≥ 2 GB). Không trùng việc: task này chỉ làm bộ nạp JSON + chuyển test dữ liệu; không sửa runner suite đầy đủ, không sửa nội dung web, không đẩy live.

## 1. Phân loại toàn bộ test — XONG (tĩnh, không node)

Script: `scratch-v308/json-harness/classify_tests_json_harness.py` (chạy `python3` trên 601 file).
Kết quả: `scratch-v308/json-harness/classification.json` + `classification.md` (tự sinh).

| Loại | Số file | Số check | Nghĩa |
|---|---|---|---|
| (a) chỉ kiểm dữ liệu — chuyển được sang JSON | **22** | **401** | đếm, chuỗi, danh sách, pin trên dữ liệu |
| (b) cần hành vi thật — giữ jsdom | **572** | ~17.594 | render, hàm chạy, tương tác, DOM, game, audio, fetch |
| (L) đã nhẹ (không dùng jsdom) | **7** | 93 | đã chạy nhẹ sẵn, không cần chuyển |
| **Tổng** | **601** | **~18.088** | |

### (a) 22 file — danh sách đầy đủ (401 check)

| File | Check | Ghi chú |
|---|---|---|
| test_audit2_set_contrast.js | 4 | chỉ đọc text index.html (tương phản màu), không jsdom thật |
| test_expand13_topik.js | 2 | |
| test_expand14_toeic.js | 14 | |
| test_expand14_topik.js | 5 | |
| test_expand15_thin.js | 24 | đọc qua alias `__R/__S/__W/__NR/...` |
| test_expand15_toeic.js | 12 | |
| test_expand16_section.js | 9 | |
| test_expand16_topik_L3.js | 19 | |
| test_expand16_topik_L4.js | 20 | |
| test_expand16_topik_L5.js | 14 | |
| test_expand17_toeic_grammar.js | 23 | đọc qua alias `__TCG/__TCL/__TCR/__TCV` |
| test_v130_comments.js | 37 | chỉ đếm chuỗi trong file text (idx/cn/sw) |
| test_v213_content.js | 30 | STALE_TREE_REF + USES_PROBE_BASE (xem §1.3) |
| test_v213_grammar.js | 21 | USES_PROBE_BASE |
| test_v214_b_hsk6_500.js | 13 | USES_PROBE_BASE |
| test_v243_gf_levels.js | 18 | |
| test_v255_zh_gf424.js | 27 | |
| test_v256_tp_grammar.js | 34 | |
| test_v257_tc_grammar.js | 24 | |
| test_v262_tc_grammar_full.js | 14 | |
| test_v264_tc_mock_ets.js | 31 | |
| test_v285_lint_do_label.js | 6 | |

### (L) 7 file đã nhẹ (không jsdom, 93 check)
test_p0_grid_version.js (12), test_p0_standards_registry.js (7), test_pronounce_v5.js (22), test_quiz_shadowing.js (4), test_v294_block_harm_flow.js (14), test_v294_content_opt.js (13), test_v294_speak_ui_weak.js (21).

### 1.1 Cách phân loại (đã hiệu chỉnh 4 vòng — QT-38: biết rõ lý do từng vòng)
- Chỉ xét phần SAU khi nạp xong (bỏ boilerplate: require/jsdom/speechSynthesis stub/localStorage). Chia theo "LOAD OK" → dòng alias `window.__CONTENT/__C` → câu lệnh `w.eval(...)` đầu tiên (cân bằng ngoặc). Chỉ 41/601 file có "LOAD OK" — phần lớn phải dùng fallback.
- Marker DOM/hàm app (querySelector 395, textContent 375, .click( 345, loadWindow 344, setTimeout 225, openLesson 175, dispatchEvent 157, innerHTML 113 …) + gọi hàm trong chuỗi `ev()/get()/w.eval()` (trừ hàm thuần: array/string/Math/JSON; trừ từ khóa) + truy cập trực tiếp `w.<TÊN>` + gọi hàm trần trong code (trừ hàm định nghĩa trong file, builtin, phương thức `.x()`).
- **3 lần hiệu chỉnh vì báo sai:**
  - Vòng 1: (a)=41 — boilerplate đầu file làm nhiễm marker (speechSynthesis trong 550 file đều là stub).
  - Vòng 2: (a)=21 — chưa xét `w.<TÊN>` trực tiếp: test_v284_cross_fix gọi `w.videoLinesEnsure(...)` (hàm inline) bị xếp nhầm (a).
  - Vòng 3: (a)=2 — quet gọi hàm trần quá mạnh: tên tiếng Việt trong chuỗi check("...") + `new JSDOM(` + stub `speak(){}` ở preamble bị tính là hàm gọi.
  - Vòng 4 (hiện tại): (a)=22 — sửa: hàm định nghĩa tính trên TOÀN file (định nghĩa thường ở preamble), quet hàm trần trên code đã bỏ string, `w.` phải có lookbehind `(?<![\w$.])` (đừng nhầm `c.w.toLowerCase()` — w là thuộc tính của thẻ), thêm marker `G71\w+` / `.logic` / `ctx|dom.window.` (bắt game logic: test_v117b_luyen_go_early chạy `L.createState/tick/typeLetter` qua `ctx.window.G71LuyenGo.logic` đã bị xếp nhầm (a) ở vòng 3).
- **Giới hạn còn lại của bộ phân loại (ghi rõ, không giấu):**
  - (b) có thể chứa file thật ra chỉ kiểm dữ liệu nhưng scanner đọc nhầm string/comment còn sót (đặc biệt template literal có `${}` lồng nhau, regex literal, comment cuối dòng). An toàn theo hướng (b): file bị xếp nhầm (b) chỉ là chưa chuyển, không sai kết quả.
  - (a) đã kiểm tay mẫu 5 file (v213_content, v213_grammar, expand15_thin, expand17_toeic_grammar, audit2_set_contrast) + kiểm tay v117b/v114: (a) hiện tại tin được ở mức đầu cắt; **bằng chứng cuối cùng vẫn là chạy đối chiếu JSON vs jsdom giống hệt nhau (bước 3)** — file nào đối chiếu lệch thì trả về (b), không cố chuyển.

### 1.2 Ứng viên xem tay trong (b) — có thể chuyển được sau khi đọc kỹ (7 file)
Chỉ bị xếp (b) do tín hiệu bare-call/string-residue, không có marker hành vi thật. Cần đọc tay từng file trước khi chuyển, không chuyển theo máy:
- test_v280_numbers_zh.js (30 check; dùng `get = n => w.eval(n)`; global TC_STAGES, TC_VOCAB, ZH_MOCK_WRITE)
- test_v281_e1_ibt_hsk6.js (7 expr ev; TC_VOCAB, TP_WRITE)
- test_v283_g_stage.js (3 expr; TC_GRAMMAR, TC_GRAMMAR_EXPAND_V262, TC_STAGES)
- test_v283_tpcheck.js (1 expr; TP_CHECK)
- test_v284_tc_fix.js (10 expr; TC_GRAMMAR, TC_MOCK450_R/600_R/750_R, TC_MOCK_R, TC_READ, TC_ROLE, TC_SPEAK, TC_STAGES, TC_VOCAB)
- test_v284_tc_fix2.js (4 expr)
- test_v214_f_writing.js (49 check; có marker speak(/speechSynthesis — kiểm tay xem có gọi thật hay chỉ đọc chuỗi)

### 1.3 Cảnh báo nhiễm (kế thừa v305 — phải xử lý khi chạy đối chiếu)
- **94 file có STALE_TREE_REF** (đọc `english-web-standalone/` / `v215-work/` / `/tmp/`), trong đó 1 file loại (a): test_v213_content.js.
- 3 file (a) dùng PROBE_BASE (v213_content, v213_grammar, v214_b_hsk6_500): **khi chạy đối chiếu PHẢI export PROBE_BASE trỏ cây nháp thật** như runner làm; nếu không, bản jsdom gốc sẽ nạp cây cũ và lệch là đúng (nhiễm, không phải lỗi harness).
- 10 file (a) cũ từng có STALE_TREE_REF (theo vòng 1) — nay chỉ còn v213_content trong (a) sau hiệu chỉnh; các file còn lại đã sang (b) vì lý do khác.

## 2. Ba kiểu truy cập dữ liệu trong test (quyết định API bộ nạp)

| Kiểu | Ví dụ | Bộ nạp phải cung cấp |
|---|---|---|
| (1) `w.<GLOBAL>` trực tiếp | v213_content: `C = w.__CONTENT; C.vocab.filter(...)`, `w.ZH_STROKES`, `w.TC_SPEAK` | object `w` có đủ global dữ liệu + alias `__CONTENT`, `__C` |
| (2) `ev("BIỂU THỨC")` / `get(n)` | v280: `get("TC_VOCAB.length")`; v284_tc_fix: 10 expr; expand17: `w.eval("__TCG")` | `ev(expr)` / `get(expr)` chạy biểu thức trên context dữ liệu (vm) |
| (3) đọc text file | v130_comments: `cnt(idx, "...")`; audit2: đọc index.html; Z0: `contentNewSrc.indexOf(...)` | không cần bộ nạp — fs đã có sẵn; bản JSON chỉ bỏ phần nạp jsdom thừa |

- Kiểu (1)+(2) chiếm đa số (a). **Bộ nạp sẽ cung cấp CẢ HAI:** `const { w, ev, get } = require("../test_helpers/load_data_json.js")` — file chuyển chỉ thay phần preamble nạp jsdom, giữ nguyên mọi dòng check.
- Global dữ liệu cần có (từ các expr đã quét + P0): CONTENT, TC_VOCAB, TC_STAGES, TC_GRAMMAR, TC_MOCK_R, TC_MOCK450_R, TC_MOCK600_R, TC_MOCK750_R, TC_READ, TC_ROLE, TC_SPEAK, TC_SPEAK_MOCK, TC_LISTEN, TC_CHECK_ALL, TP_VOCAB, TP_WRITE, TP_CHECK, TP_SPEAK, TP_SPEAK_MOCK, TP_MOCK_IBT1_R, TP_MOCK2_L, ZH_STROKES, ZH_MOCK_WRITE, ZH_READING, ZH_SPEAK, ZH_WRITE, VIDEO_LINES, VIDEO_NEW, IELTS_READ_EXPAND15_THIN, … (danh sách đầy đủ = khóa của JSON do extractor xuất; xem §3).

## 3. Thiết kế bộ nạp nhẹ — QUYẾT ĐỊNH (ghi lại để khỏi làm lại)

**KHÔNG dùng JSON GĐ0 có sẵn.** `scratch-admin/data/` (content/ 19 file, globals/ 18, mutations/ 13, ~30 MB) trích ngày 17/12, thời v305 — KHÔNG khớp cây nháp v308 (thiếu zhRad, v427, 8.559 thẻ Đợt A, …). Dùng nó làm nguồn sẽ làm hỏng bằng chứng khớp dữ liệu ngay từ đầu. Việc chạy lại pipeline trích GĐ0 trên cây v308 là một dự án riêng (build2 replay 33 bước mutation + 14 nhóm literal, quy tắc cắt ngắn, có thể vỡ trên nội dung mới) — KHÔNG làm trong task này.

**Thay vào đó, 2 tầng:**
1. **Extractor tươi** (`scratch-v308/json-harness/extract_data_json.js`, **ĐÃ VIẾT 20/12 ~07:05**, chưa chạy — chờ RAM): sao y mẫu P0 đã chứng minh (`test_p0_change_workflow.js --measure`, dòng 76–205 đã đọc kỹ): sandbox `vm` với stub document/navigator/localStorage/speechSynthesis, `vm.createContext`, chỉ nạp config.js + content.js + content-new.js (KHÔNG index.html inline, KHÔNG g71), liệt kê toàn bộ global dữ liệu (trừ stub + khóa `__*`), `JSON.stringify` từng khóa riêng (một khóa vòng tham chiếu không giết cả file) ra `scratch-v308/json-harness/data_v308.json` kèm manifest md5 của 3 file nguồn + đếm dropped (hàm/undefined bị stringify nuốt) + failedKeys + missingKnown (canary: tên global đã biết mà sandbox không có sau nạp). **Cổng chống cũ:** loader FAIL to nếu md5 nguồn khác manifest (không bao giờ đọc lén dữ liệu cũ).
2. **Loader dùng chung** (`test_helpers/load_data_json.js`, **ĐÃ VIẾT 20/12 ~07:05**, chưa chạy — chờ RAM): đọc JSON tươi, kiểm md5 3 file nguồn khớp manifest rồi mới đọc (lệch → throw, ghi rõ "DU LIEU JSON CU"), dựng context `vm` từ JSON, trả về `{ w, ev, get }` trong đó `w` là context object chứa mọi global (kiểu 1) + alias `__CONTENT`/`__C`, và `ev(expr)` chạy biểu thức trong context đó (kiểu 2), `get(expr)` như ev nhưng lỗi → undefined (như get() của v280). Hàm trong dữ liệu (nếu có) sẽ mất khi stringify — GĐ0 đã chứng minh dữ liệu JSON-serializable được; chạy đối chiếu sẽ bắt mọi trường hợp rớt (tham chiếu chung `===` cũng vỡ khi serialize — đối chiếu là trọng tài). RAM loader: chỉ fs + parse JSON, không jsdom.

**Bằng chứng khớp dữ liệu — ĐÃ CÓ (chạy thật 20/12 ~07:08 +07, extractor lần 2):** `data_v308.json` 42.686.828 byte, 460 global, 0 failedKeys, 0 missingKnown, 62 hàm cấp cao nhất bị bỏ (helper như rbChSteps — không phải dữ liệu), **0 hàm/undefined lồng trong dữ liệu bị mất**. Đếm lại 13/13 chỉ số KHỚP HỆT với `p0_measured_counts.json` (đo bằng vm ngày 19/12): vocab_sets en 574 / tc 469 / tp 428 / zh 441; vocab_cards en 13.783 / tc 6.497 / tp 8.896 / zh 9.650; tc_grammar 52; tc_grammar_quiz 312 (kiểm lại từ JSON, không nằm trong counts của extractor); zh_strokes 2.115; t5_vocab_sets 9; t5_vocab_cards 157. Thời gian chạy 6 giây, RSS 59 → 78 → 346 MB (sau content-new.js, khớp P0 ~344 MB) → 526 MB cuối. md5 manifest khớp cây nháp hiện tại (content-new.js `66501561…`).
- **Bài học trong lúc làm (lần trích 1 sai — đã sửa, QT-38):** lần 1 chỉ liệt kê khóa sandbox → mất CONTENT (en/zh = 0) vì `const CONTENT` ở content.js:13 là lexical, không gắn vào global object. Sửa: quét khai báo cấp cao nhất từ source (var/let/const + gán thẳng + window.X) rồi kéo giá trị bằng `__EXTRACTED` trong context (thủ thuật `__M` của P0). Kết quả: lexicalOnly = 27 (CONTENT + 26 hằng A2_* bài học Đợt A — suýt mất toàn bộ bài Đợt A nếu không sửa).
- Số đo nhẹ P0: RSS ~344 MB, heap 1024, ~30 s. Một số đếm chỉ đo được qua hàm runtime trong index.html (rbChSteps, zhStageSeq) — lấy từ p0_canonical.json / expected_counts_v308.json, ghi rõ nguồn.

**Vị trí file chuyển:** `test_json/` (thư mục mới, ngoài glob `test_*.js` của runner) — file jsdom gốc giữ nguyên cho tới khi bản JSON chứng minh đúng. Loader ở `test_helpers/load_data_json.js` (không có tiền tố test_, runner không nhặt). Manifest `json_converted_tests.json` (file JSON ↔ file jsdom gốc) để cổng nhẹ `run_light_gate_v308.sh` dùng.

## 4. Loạt đầu chuyển thử — XONG: 22/22 file loại (a) đã chuyển, 20 đối chiếu GIỐNG HỆT, 2 không chuyển được (có lý do)
Thư mục: `test_json/` (22 file; ngoài glob `test_*.js` của runner — file gốc giữ nguyên). Manifest: `scratch-v308/json-harness/json_converted_tests.json` (ghi bằng script từ `runs/`, không chép tay). Output đối chiếu bền vững: `scratch-v308/json-harness/runs/<file>.{json,jsdom}.out` (44 file). Đo bằng `scratch-v308/json-harness/run_measure.py` (wall + ru_maxrss). Tất cả chạy từ cây nháp, heap 1024, một file một lúc. Tiêu chí: diff các dòng PASS/FAIL/TONG/TỔNG/TOTAL rỗng.

| File | JSON (pass/fail, giây, RSS MB) | jsdom gốc (pass/fail, giây, RSS MB) | Đối chiếu |
|---|---|---|---|
| test_v213_content.js | 31/0, 2,64s, 267,4 | 31/0, 10,59s, 625,5 | **GIỐNG HỆT** |
| test_v130_comments.js | 36/0, 2,06s, 233,8 | 36/0, 1,88s, 227,9 | **GIỐNG HỆT** (gốc chỉ đọc fs) |
| test_audit2_set_contrast.js | 6/0, 0,22s, 67,8 | 6/0, 0,29s, 68,2 | **GIỐNG HỆT** (gốc chỉ đọc fs) |
| test_v285_lint_do_label.js | 5/0, 0,92s, 175,2 | 5/0, 0,97s, 175,4 | **GIỐNG HỆT** (gốc chỉ đọc fs) |
| test_expand17_toeic_grammar.js | 23/0, 3,12s, 291,6 | 23/0, 13,51s, 625,8 | **GIỐNG HỆT** |
| test_expand15_thin.js | 19/5, 3,32s, 291,9 | 24/0, 11,09s, 631,3 | **KHÁC — KHÔNG CHUYỂN ĐƯỢC** (§4.1) |
| test_v213_grammar.js | 21/0, 2,63s, 311,7 | 21/0, 10,55s, 624,3 | **GIỐNG HỆT** |
| test_v214_b_hsk6_500.js | 13/0, 2,12s, 208,1 | 13/0, 11,58s, 623,3 | **GIỐNG HỆT** |
| test_v262_tc_grammar_full.js | 15/1, 3,71s, 267,2 | 15/1, 13,58s, 619,7 | **GIỐNG HỆT** (FAIL lỗi thật) |
| test_v264_tc_mock_ets.js | 28/3, 2,60s, 204,4 | 28/3, 10,16s, 624,9 | **GIỐNG HỆT** (FAIL lỗi thật) |
| test_expand13_topik.js | 2/0, 3,00s, 291,8 | 2/0, 11,21s, 622,3 | **GIỐNG HỆT** |
| test_expand14_toeic.js | 14/0, 3,17s, 292,1 | 14/0, 12,36s, 627,4 | **GIỐNG HỆT** |
| test_expand14_topik.js | 5/0, 3,21s, 291,3 | 5/0, 12,97s, 619,1 | **GIỐNG HỆT** |
| test_expand15_toeic.js | 12/0, 3,08s, 292,4 | 12/0, 11,55s, 634,3 | **GIỐNG HỆT** |
| test_expand16_section.js | 12/0, 3,11s, 360,0 | 12/0, 14,70s, 705,4 | **GIỐNG HỆT** |
| test_expand16_topik_L3.js | 19/0, 2,11s, 198,0 | 19/0, 12,45s, 622,7 | **GIỐNG HỆT** |
| test_expand16_topik_L4.js | 20/0, 1,58s, 199,8 | 20/0, 12,88s, 625,5 | **GIỐNG HỆT** |
| test_expand16_topik_L5.js | 14/0, 1,45s, 198,3 | 14/0, 13,87s, 599,4 | **GIỐNG HỆT** |
| test_v243_gf_levels.js | CRASH exit 1, 2,45s, 247,8 | 23/0, 11,77s, 583,9 | **KHÁC — KHÔNG CHUYỂN ĐƯỢC** (§4.1) |
| test_v255_zh_gf424.js | 172/0, 2,41s, 286,5 | 172/0, 12,47s, 623,8 | **GIỐNG HỆT** |
| test_v256_tp_grammar.js | 39/0, 2,18s, 198,0 | 39/0, 10,08s, 576,3 | **GIỐNG HỆT** |
| test_v257_tc_grammar.js | 25/0, 2,30s, 198,2 | 25/0, 11,75s, 575,1 | **GIỐNG HỆT** |

- **Tổng check chạy thật:** 540 check trên bản JSON (19 PASS + 5 FAIL ở expand15_thin đã tính đủ; chưa tính v243 crash giữa chừng sau ~20 PASS). **Tiết kiệm:** jsdom 575–705 MB/file, 10–15 giây/file → JSON 198–360 MB/file (file dữ liệu), 1,5–3,7 giây/file. File fs-thuần không tiết kiệm thêm (đã nhẹ sẵn) — giá trị của chúng là chứng minh cơ chế test_json/ + manifest chạy được.
- **FAIL trong bản JSON (đều tái hiện y hệt ở bản gốc — đây chính là dry-run §2.5.7):**
  - v262 1 FAIL: "faithfulness 52/52 mục — FAIL còn lại là LỖI THẬT: 12 mục mới g40-g51 thiếu rule trong explain".
  - v264 3 FAIL: P6 "20 văn bản mới idx 40-59 có 4 câu điền nhưng KHÔNG CÓ câu chèn — LỖI THẬT"; P6 câu chèn 4 lựa chọn; P7 bộ đã mới.
- **Số check chạy ≠ số check đếm tĩnh:** bộ đếm tĩnh `check(` sai cả hai chiều (v213_content tĩnh 30 / chạy 31; v130 tĩnh 37 / chạy 36; audit2 tĩnh 4 / chạy 6; v285 tĩnh 6 / chạy 5; v262 tĩnh 14 / chạy 16; v255 tĩnh 27 / chạy 172). **Số chạy thật (dòng TONG/TOTAL) mới là chuẩn** — bảng trên dùng số chạy.

### 4.1 Hai file KHÔNG chuyển được (đối chiếu bắt được — đúng vai trò của dry-run)
- **test_expand15_thin.js** — 5 check "0 trùng" so sánh object theo THAM CHIẾU (`R.filter(x => NR.indexOf(x) < 0)`; comment gốc: "so theo tham chieu"). JSON nhân đôi object nên tham chiếu vỡ: JSON 19 PASS/5 FAIL, jsdom 24 PASS/0 FAIL. Giữ bản jsdom. Đề xuất (cần parent/coordinator quyết): viết lại 5 check so sánh theo GIÁ TRỊ (title/text/q).
- **test_v243_gf_levels.js** — mục G gọi hàm inline `migrateZhFill243(st)` (chỉ có trong index.html) + check `typeof w.eval("migrateZhFill243") === "function"`. JSON crash `ReferenceError: migrateZhFill243 is not defined` (sau ~20 PASS), jsdom 23 PASS/0 FAIL. Giữ bản jsdom. Đề xuất: tách mục G ra file behavior riêng, phần A–F chuyển JSON được.
- **Bài học cho bộ phân loại:** cả hai đều là (a) theo máy nhưng là hành vi theo thực tế — (1) so tham chiếu object, (2) gọi hàm inline giấu trong chuỗi `ev("...")` nhiều dòng có `\"` thoát (scanner dừng ở dấu `"` thoát đầu tiên). Đối chiếu là trọng tài cuối; ghi vào hướng dẫn §6.

### 4.2 Quy tắc chuyển đổi (đầy đủ ở tài liệu §5)
(1) giữ nguyên tên check + dòng TONG; (2) alias `__X` chạy nguyên văn qua `ev()`; (3) `w.eval(` → `ev(`, `get(n)` gốc → `get` của loader; (4) doc text mà check còn dùng thì GIỮ (v213_grammar G1; v264 htmlSrc; v262 cnSrc; v243 html) — lần đầu bỏ sót đã sửa lại; (5) BASE dùng `__dirname` (v214_b) → `path.join(__dirname, "..")` ở test_json/; (6) pin kiểm chuỗi cấm copy nguyên văn từ bản gốc (v213_content Z0, v262 guard; v213_grammar dùng BAD nối ký tự) — là pin bảo vệ có sẵn, không phải viết mới; (7) file gốc chỉ dùng fs thì copy nguyên vẹn.

## 5. Tài liệu chuyển đổi + giao diện cổng nhẹ — XONG
- Tài liệu: `scratch-v308/json-harness/HUONG_DAN_CHUYEN_DOI_JSON.md` — thứ tự chuyển tiếp (7 ứng viên xem tay §1.2 → 7 file (L) không cần chuyển → file (b) hỗn hợp cần quyết riêng → 2 file không chuyển được + đề xuất sửa), cách chuyển 1 file (5 bước + script `convert_one.py`), cách kiểm sau chuyển (lệnh đối chiếu + tiêu chí IDENTICAL + phân loại khi KHAC + ngưỡng RAM), cách cổng nhẹ chạy test JSON (đọc manifest, heap 1024, verdict theo baseline), quy trình làm tươi dữ liệu, 7 quy tắc chuyển đổi, giới hạn đã biết.
- Giao diện cổng nhẹ: manifest `scratch-v308/json-harness/json_converted_tests.json` (22 mục, mỗi mục json/original/json_result/jsdom_result/equivalent/note). `run_light_gate_v308.sh` chạy `node test_json/<file>.js` với các mục `equivalent: true`; mục `equivalent: false` chạy bản gốc; baseline FAIL đã biết: v262 = 1, v264 = 3, các file còn lại = 0 (bản JSON), expand15_thin/v243 = 0 (bản gốc).

## 6. Nhật ký RAM (bằng chứng "không bịa kết quả")
- 06:22 20/12: khả dụng 266 MB; 06:46: 234 MB; 06:48: 141 MB; 07:00: 171 MB. Tổng 7.997 MB, đã dùng ~7.8 GB, swap 1.023 MB (329 đã dùng).
- Không có tiến trình local nào chiếm nhiều (lớn nhất hatch daemon ~400 MB, 0 tiến trình Chrome) — RAM bị giữ ngoài namespace, không giải phóng được từ máy này; reboot VM đã chứng minh không giúp (05:03 redeploy, RAM vẫn 266 MB).
- RAM dao động mạnh theo máy khác: 07:08 ~489 MB (extractor chạy được, đỉnh RSS 526 MB); 07:15 ~863 MB; 07:30 ~449 MB (chỉ chạy được bản JSON); 07:35 ~1.312 MB; 07:40 ~2.078 MB (chạy được cả baseline jsdom). Quy tắc đã giữ: bản JSON chạy khi available ≥ ~400 MB, baseline jsdom khi ≥ ~800 MB, một file một lúc, heap 1024.
- **Sự cố 00:14 UTC (~07:14 +07) 20/12:** service restart giữa lúc chạy vòng baseline 10 file mới — lệnh exec bị ngắt, /tmp bị xóa sạch (mất output đối chiếu loạt đầu đang để /tmp). Bài học: **output chạy lưu vào `scratch-v308/json-harness/runs/` trong workspace, không để /tmp**. Đã chạy lại toàn bộ loạt đầu (10 file × 2 bản) vào runs/ và tái hiện đúng số cũ; vòng baseline 10 file mới sau đó chạy lại đầy đủ, output đủ 44 file trong runs/.

## 7. Việc còn lại (theo thứ tự)
1. ~~Viết extractor + loader~~ — **XONG 20/12 ~07:05**; `node --check` cả hai OK; **extractor chạy thật 2 lần ~07:08, bằng chứng khớp 13/13 (§3)**.
2. ~~Chứng minh đếm lại khớp~~ — **XONG (§3).**
3. ~~Chuyển loạt đầu ~15–20 file vào `test_json/`, chạy đối chiếu~~ — **XONG, vượt chỉ tiêu: 22/22 file (a) đã chuyển, 20 đối chiếu GIỐNG HỆT, 2 không chuyển được có lý do (§4).**
4. ~~Viết tài liệu chuyển đổi + manifest cho cổng nhẹ~~ — **XONG (§5 + `HUONG_DAN_CHUYEN_DOI_JSON.md` + `json_converted_tests.json`).**
5. Báo cáo cuối cho parent — **làm ngay sau đây** (bản báo cáo này).
6. **Chưa xong (cần việc tiếp theo, không thuộc task này):** (a) 7 ứng viên xem tay §1.2 — đọc tay + chuyển + đối chiếu; (b) 2 file không chuyển được — đề xuất sửa test cần parent/coordinator quyết (expand15_thin: 5 check sang so giá trị; v243: tách mục G); (c) tách phần dữ liệu trong file (b) hỗn hợp; (d) viết lại cổng P0 + khói theo JSON (mục tiêu hạ RAM cổng nhẹ ~800 MB → ~300–400 MB, QUY_TRINH §2.5.7) — làm sau (a); (e) chạy lại extractor + đối chiếu mỗi khi nội dung web đổi (loader chặn dữ liệu cũ bằng md5).

## 8. Tài liệu đã đọc
- `~/workspace/QUY_TAC_DUNG.md` (QT-01..QT-40; QT-38 chậm mà chắc, QT-39 Lens+Dịch là chuẩn OCR/dịch, QT-40 quy trình A–Z).
- `~/workspace/ielts-rebuild/scratch-v308/QUY_TRINH_THEM_SUA.md` §0–§2 (quy trình v1.0 19/12; §2.1 chạy suite resume-safe + RAM ≥ 1,5 GB, §2.2 đếm đủ toàn bộ log — CẤM head/grep -v, §2.3 kiểm log nhiễm v305, §2.4 triage pin/lỗi thật, §2.5 cổng nhẹ v1.1 20/12: ngưỡng RAM, verdict KHOP-BASELINE/LECH-BASELINE, §2.5.7 hướng JSON hạ RAM cổng nhẹ ~800 MB → ~300–400 MB + bắt buộc dry-run chứng minh bắt được lỗi cũ).
- `scratch-admin/THIET_KE_TRANG_QUAN_LY.md` §3.1 GĐ0 (đã đọc): tách CONTENT → JSON theo 14 bộ sưu tập, mỗi file < 2 MB, id ổn định; build JSON → content.js/content-new.js phải khớp byte 100%; cửa bắt buộc: suite đầy đủ + verifier độc lập trên bản build từ JSON. §3.4 QĐ1: chuyển sang JSON là quyết định quan trọng nhất. (Lưu ý: §2.3/§2.4/§2.6 vẫn mô tả luồng mật khẩu+link cũ, chưa cập nhật luồng chỉ-mật-khẩu — không ảnh hưởng task này.)
- `scratch-admin/build2/build2.js` (đầu file) + `BUILD2_REPORT.md` (đầu) + `split_data.js` (đầu): GĐ0 tách 33 JSON + build data-driven, kiểm byte-match — nhưng JSON đã cũ (17/12, v305).
- `test_p0_change_workflow.js` dòng 76–205 (mẫu đo nhẹ bằng `vm`: stub document/navigator/localStorage/speechSynthesis, `vm.createContext`, RSS ~350 MB) + `p0_measured_counts.json`.
- `run_suite_v308.sh` (đầy đủ): glob `test_*.js`, heap 4096 (5632 cho test_v267_practice.js), timeout 180s/300s, NODE_PATH jsdom, PROBE_BASE = cây nháp, resume theo dòng TONG/TỔNG.
- `test_v289_track5_vocab.js` (mẫu chuẩn: jsdom + 1 eval config+content+content-new+inline+g71, check qua ev()).
- Chưa đọc: `AGENT_v308_LIGHTGATE_STATUS.md` (chưa tồn tại lúc kiểm ~06:52 — sẽ đọc khi agent cổng nhẹ viết xong để khớp giao diện manifest).
