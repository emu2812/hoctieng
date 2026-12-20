# AGENT_v308_DOT_C_STATUS — Đợt C (cách viết + hoàn thiện phủ) v308

Coordinator Đợt C. Cây nháp `~/workspace/ielts-rebuild/` (live v307, nhánh trial/suite-actions, PR #7 CHƯA merge).
**KHÔNG merge PR #7, KHÔNG đụng main/ruleset/3 workflow cũ, KHÔNG đẩy live.**
Quy trình: `scratch-v308/QUY_TRINH_THEM_SUA.md` + `~/workspace/QUY_TAC_DUNG.md` (QT-21/38/39/40).
Cách làm: các nhóm viết patch trong `scratch-v308/dotC/<nhóm>/` (script áp + dữ liệu + GROUP_STATUS.md, KHÔNG sửa cây nháp trực tiếp), 1 integrator áp theo thứ tự, chạy lại từng file 1 lần/lần heap 2048 (numbers heap 4096), đếm đủ từ log.

## Baseline Đợt C (đã xác minh 16:19 20/12)
- md5 5 file: index.html `d8f08c16…`, content-new.js `034ccb76…`, content.js `d9bfd867…`, sw.js `74741b55…`, config.js `043c857e…` (= md5 cuối verifier 16:17 20/12).
- Đợt B xong 14:55 (111 FAIL → 0, 3 crash → 0); run6 (50599467984): 600 file, FAIL=15, crash=0; verifier xong 16:17: 15/15 FAIL hết, 13/13 file chạy lại 0 FAIL.

## Phạm vi Đợt C (5 mục, theo thứ tự)
| # | Mục | Nhóm | Trạng thái |
|---|-----|------|-----------|
| 0 | Sinh đủ 5.204 target phát âm EN + khôi phục điều kiện test_v293 (parent quyết: KHÔNG viết lại test để né) | C0 `dotC/c0-en-targets/` | ✅ XONG 16:24 — đo lại: EN miss 5196 từ riêng (list cũ 5204 = 5196 + 8 đã sinh; TC/ZH/TP 0 thiếu, `ost` giữ cấm). Sinh 5196/5196, 0 lỗi, idempotent; sau sinh EN hit 13783/13783, nEn 13785 ≥ 13783 (điều kiện gốc thỏa). 3 cụm T5 KHÔNG sinh (A2 pin 154/157 SUA 17/12). v295 không đổi; v296 census đổi vocab 3618→4943, tổng 5864→7189 (pin cập nhật). Patch: c0_apply.py + GROUP_STATUS.md (đã kiểm đầu–cuối trên sandbox; cây nháp chưa đụng, md5 vẫn baseline). |
| 1 | Q1: TP_GRAMMAR 1830 mục 3→4 lựa chọn + TP_SANDHI 14 mục 2→4 (đánh giá chất lượng mẫu ~50 trước) | C1 `dotC/c1-q1-sample/` (mẫu trước, bulk sau khi coordinator quyết) | ✅ MẪU XONG 16:26 — đo lại xác nhận 1830+14=1844. Mẫu 50 grammar + 5 sandhi: 60/60 distractor cuối PASS "không đúng thứ hai", nhưng chỉ 31/50 (62%) đạt ngay lần đầu; lỗi áp đảo là ứng viên đầu tự nó đúng (16/50=32%) — không kiểm máy nào bắt được, chỉ vòng thách thức bởi người thứ hai. **Kết luận: STOP bulk một lượt; GO có điều kiện** (chia 305 batch theo điểm ngữ pháp + kiểm độc lập từng distractor). Ước lượng bulk ≈185 giờ (~4–5 tuần, 1 chuyên gia + 1 kiểm độc lập); làm một lượt không kiểm sẽ chèn ~500 câu quiz hỏng mới. Sandhi tách riêng làm trước được (28 lựa chọn, rủi ro thấp). Phát hiện phụ: số 1866 trong AUDIT_TOPIK.md là đếm trùng (36 câu EXPAND đã trong 1830); lựa chọn cũ "저는 선생님예요." sai ngữ pháp (phải 이에요); rotSets xoay lúc runtime — áp bulk phải đo lại pin phân bố a. **CẦN PARENT QUYẾT bulk (xem báo cáo cuối).** |
| 2 | 9 bộ TC mỏng sau dedup (si 385:1, 393:2, 395:2, 397:2, 399:2, 409:3, 412:3, 420:2, 425:1) — bổ sung từ | C2 `dotC/c2-tc-thin/` | ✅ XONG 16:37 — đo lại: 469 bộ / 6154 thẻ / 6153 từ riêng, 9 bộ mỏng là toàn bộ bộ ≤3 thẻ. Mục tiêu 10 thẻ/bộ (coordinator chấp nhận: median kho 14, ADD median 9, B_C1 median 10, bộ C1 khỏe nhất si404=10). Soạn 72 thẻ (A1 ≤B1, C1 dùng B2–C1 theo nhãn bộ; đủ 8 trường; validator 0 lỗi, headword/vi không trùng toàn TC) + 72/72 target TC, 0 lỗi. Pin: 35 file test, 96 sửa (tổng thẻ 6154→6226, từ riêng 6153→6225, use/err 3705/3338→3777/3410; rawGroups 261, dup [stack] không đổi). Kiểm sandbox OK (9 bộ đều 10 thẻ; đo lại pin bằng đúng hàm test khớp hết). 2 lỗi script v1 đã sửa. Patch: apply_c2.py + pins_c2.py + gen_tc_targets.py. |
| 3 | Rà wording L2 (66 item, 198 distractor của G6) | C3 `dotC/c3-l2-wording/` | ✅ XONG 16:26 — rà đủ 66 item trích từ cây hiện tại (khớp 100% bảng G6): 65 OK, 1 SỬA (#9: "pulling a small handbag" → "carrying a small handbag" — túi xách thì xách, không kéo; 2 chỗ script+options, không đổi pin/test). Why/title 0 lỗi (5 chỗ G6 sửa đều đúng dạng). 12 item "chưa chắc" cần ảnh thật/Linh rà (8 CAO + 4 TRUNG BÌNH-CAO — distractor có thể đúng tranh, vd #50/#53/#57/#59 các loại giấy tờ không phân biệt được bằng tranh). Kiểm sandbox: sweep L2 0 lỗi (24/24), v266 48/49 với đúng 1 FAIL T16 có sẵn trên baseline (đối chứng pristine y hệt). Patch: apply_c3_l2.py. |
| 4 | R11c: giữ reset im lặng hay hiển thị tiến trình cũ (bộ 422) — quyết thiết kế, KHÔNG làm người học mới sai | C4 `dotC/c4-r11c/` | ✅ XONG 16:30 — QUYẾT: dòng riêng cho bộ cũ + nút mở bộ, hàng chính "Từ vựng" KHÔNG đổi. Người cũ thấy "Từ vựng lớp học đầu tiên (bổ trợ): 4/20 thẻ đã thuộc · [Mở bộ này →]" ngay sau hàng Từ vựng (vẫn 0/20); chỉ hiện khi có thẻ s422 đã thuộc; người mới không thấy gì thêm; không cộng vào Tổng; ghi chú "chỉ tính bộ 24 mẫu" giữ nguyên. Căn cứ probe: nút duy nhất vào bộ phụ đã bị gỡ ở v290 (hệ quả kèm theo — bộ cũ không còn đường vào nào); gộp s422 vào đếm bị loại (mẫu số 20 là của bộ chào hỏi mới — học 20 thẻ cũ + 0 thẻ mới sẽ thấy 5/5 chấm sai). Patch: apply_c4_r11c.py (+23 dòng index.html, helper đọc RB_CLASSROOM_SUPP_SETIDX không hard-code 422; test +3 check R11d/R11d2/R11e, kỳ vọng cũ giữ nguyên). Chứng minh trên bản sao: gd2 59/0 (tăng đúng 3 check), v152 42/0, v290 45/0, audit2 3/0. |

## Nhóm đã giao (16:19 20/12)
- C0: sinh target EN (pipeline g3a_07) + khôi phục A1 + đo lại TP/TC/ZH + pin v295/v296 nếu đổi thật.
- C1: mẫu ~50 TP_GRAMMAR + ~5 TP_SANDHI, đánh giá chất lượng từng distractor mới, kết luận GO/STOP cho bulk — KHÔNG làm bulk.
- C2: 9 bộ TC mỏng → đủ cỡ chuẩn, từ mới ≤ CEFR-B1 theo nhãn bộ, không trùng headword TC.
- C3: rà toàn bộ wording L2 (distractor EN + chữ Việt q/why/title), sửa chỗ khó hiểu/sai.
- C4: quyết R11c theo tốt nhất cho người học, có patch nếu đổi app.

## Integrator — XONG 16:58 20/12 (agent b467a011) — 4/4 patch áp theo thứ tự, không lỗi bước nào

Baseline đã kiểm trước khi làm, khớp đủ 7 md5 (5 file + 2 file pronunciada). Baseline test_v266_tc.js chạy trước mọi patch: **48/49, đúng 1 FAIL T16** "đủ 8 âm mới" — log `scratch-v308/dotC/rerun/test_v266_tc.baseline.log` (lưu ý: log run6 ghi file này exit=0 fails=0 trên bundle pre-verifier; chạy cục bộ trên baseline + dry-run pristine của C3 đều ra T16 FAIL — lấy bản chạy cục bộ làm đối chứng).

| # | Patch | Kết quả |
|---|---|---|
| C0 | `c0_apply.py` | ✅ OK — EN hit 13783/13783, nEn 13785; T5 154/157; ZH 9670; TC 6154; TP miss 1 (`ost`); census 2246/4943/7189 coda 0; inv không đổi. en md5 → `58e94186…`, test_v293 → `762db09a…`, test_v296 → `a09cf835…` (khớp đúng kỳ vọng bản sao). node --check OK. |
| C2 | `apply_c2.py` → `pins_c2.py` → `gen_tc_targets.py` (venv) | ✅ OK — kiểm anchor 96/96 trước khi áp (mỗi old đúng 1 lần; pins_c2 KHÔNG đụng test_v293). 72 thẻ vào content-new.js (md5 → `175cd31c…`, khớp bản sao; 6226 thẻ / 6225 từ riêng / 9 bộ = 10); 96 pin / 35 file, node --check OK, không còn pin cũ; 72/72 target TC, coverage TC 6226/6226, inv 43, tc md5 → `1d490e36…` (khớp bản sao). |
| C3 | `apply_c3_l2.py` | ✅ OK — kiểm anchor trước khi áp (câu cũ đúng 2 lần, câu mới 0 lần). 1 item #9, 2 chỗ, content-new.js → `d1eaab7d…`. node --check OK. |
| C4 | `apply_c4_r11c.py` (dry-run trước, rồi `--apply`) | ✅ OK — dry-run 5 edit + 2 node --check đều OK; apply thật: index.html → `542102c7…`, test_gd2 → `32dfc310…` (khớp đúng kỳ vọng bản sao). |

Sau mỗi bước: md5 5 file + node --check file đã sửa đều OK. C1 CHỈ LÀ MẪU — KHÔNG ÁP. KHÔNG merge PR #7, KHÔNG đẩy live.

## Chạy lại cuối — XONG 16:51 20/12 (52 file, tuần tự 1 file/lần)

Log từng file + SUMMARY.md: `scratch-v308/dotC/rerun/`. Đếm đủ từ log (`^FAIL ` + `^FAIL:`).

- **47/52 file exit 0, 0 FAIL.** Tiêu biểu: v293 TONG 43 FAIL 0 (A1 khôi phục thỏa); v295 252/0; v296 95/0; sweep 24/24; gd2 **59/0** (R11d/R11d2/R11e mới); v152 42/0; v290 45/0; audit2 3/0; v266_dedup 34/0; v254_tc 34/34; v254_tp 55/0; v204 40/0; expand14 14/0, expand15 12/0, expand18 44/0; v280 105/0; v281 113/0.
- **Tổng FAIL còn lại: 5** (4 file) + 1 crash OOM:
  - **Có sẵn trên baseline (3 FAIL):** v266_tc T16 (y hệt trước/sau); v298 2 FAIL (index.html baseline đã 46 ɹ vs pin 44; mục diag 'report' sym 'ɹ' y hệt trong bản sao baseline+C4 — không patch Đợt C nào chạm các byte này).
  - **MỚI do nội dung Đợt C nhưng nội dung đúng — snapshot/strip chưa theo kịp (2 FAIL):** v196 snapshot (Myers diff stripped-vs-snapshot chỉ 11 hunk = 2 dòng L2 + 9 hunk chèn 72 thẻ + 72 dòng tail-slide cơ học) và v201 (toàn bộ diff chỉ 2 dòng L2 #9; phần viết lại G6 đã có trên baseline, C3 chỉ đổi 1 từ trong dòng đã lệch sẵn; thẻ C2 đóng góp 0 dòng). Myers diff baseline→hiện tại của content-new.js chứng minh: chỉ đúng 10 hunk = 72 thẻ C2 + 2 dòng L2 C3, không có dòng lạ nào.
  - **Crash OOM, 0 FAIL:** test_v267_practice.js exit 134 — tái hiện 2 lần heap 2048 + 1 lần chẩn đoán heap 4096 (147 PASS rồi mới OOM, so với 75 PASS ở 2048). Run6 trên Actions: exit 0 fails 0.
- **md5 cuối:** index `542102c7…`, content-new `d1eaab7d…`, content.js/sw.js/config.js không đổi vs baseline, en `58e94186…`, tc `1d490e36…`.
- **Còn thiếu để sang run7 (coordinator/verifier quyết, integrator KHÔNG tự làm):** (1) v196 tái sinh snapshot `V196_REGEN_EXPECTED=1` sau khi kiểm chứng diff (cơ chế đúng của chính file test); (2) v298 pin 44→46 + quyết sym diag 'report' giữ 'r' hay 'ɹ'; (3) v201 strip cho phần viết lại L2 của G6; (4) v266 T16 (có sẵn, ngoài phạm vi Đợt C); (5) v267 OOM cục bộ — run7 trên Actions phán quyết. Chi tiết đầy đủ trong `scratch-v308/dotC/rerun/SUMMARY.md`.

## Sửa tồn đọng sau integrator — coordinator làm trực tiếp (17:00–17:05 20/12)

Log: `scratch-v308/dotC/residual/`. Script + backup: `scratch-v308/dotC/residual/residual_c6_fix.py`, `index.html.bak-dotC-residual`, `test_v290_wave2_s1fixes.js.bak-dotC-residual`, `v196_expected_cur_v274.txt.bak-dotC-residual`.

### (2)+(4) C6 của verifier sửa sai phía — HOÀN TÁC + sửa check B5 (xong, 3/3 file 0 FAIL)
- **Phát hiện gốc:** verifier C6 đổi sym 'r'→'ɹ' (+target.sym) ở entry report trong PRON_DIAG_SETS.tc để vừa check B5 của test_v290 (sym phải nằm trong read) — nhưng sym là KHÓA, không phải IPA: `dispSymKey('r')='ɹ'` khi hiển thị; SRS key `"s:tc:r"`; khóa âm yếu; v298 khóa sym GIỮ 'r' (dòng 112); T16 v266 cần 'r' trong 8 âm mới. Đổi sym phá cả 3 chỗ + tăng đếm ɹ 44→46. G6 Đợt B đã ghi rõ "symVi /ɹ/ và sym "r" không đổi".
- **Sửa đúng phía:** giữ sym='r' (hoàn tác C6: index.html dòng 15881 sym + target.sym 'ɹ'→'r', read giữ nguyên /ɹɪˈpɔːɹt/), dạy B5 phép chuẩn hóa ɹ→r trong `n(s)` (cùng loại với các phép đã có: ː→:, ɝ→ɜ:, oʊ→əʊ) + SUA vào tên check B5. Không xóa assertion nào; B5 vẫn kiểm 20/20 sym-trong-read.
- **Chạy lại (1 file/lần, heap 2048):** test_v290_wave2_s1fixes.js **44/0 exit 0**; test_v298_pron_rho.js **50/0 exit 0** (đếm ɹ về 44); test_v266_tc.js **49/49 exit 0** (T16 hết).
- **md5 sau sửa:** index.html `f6f6f70a…` (chỉ đổi 2 ký tự sym so với `542102c7…`), test_v290 `483eeda3…`.

### (1) v196 tái sinh snapshot (xong, 36/0)
- **Kiểm chứng trước regen:** diff baseline→hiện tại của content-new.js (`/tmp/dotc_cn.diff`) đúng 10 hunk, 0 dòng lạ (84 dòng thêm = 72 thẻ C2 + 2 dòng L2 + 10 dòng cũ thêm dấu phẩy; 12 dòng bớt tương ứng); diff snapshot-vs-stripped-hiện tại (`/tmp/v196_myers.diff`) đúng 11 hunk (10 hunk trên + 1 hunk tail-slide 72 dòng cơ học 76470–76541).
- **Regen:** `V196_REGEN_EXPECTED=1` (cơ chế đúng của chính file test; backup snapshot cũ trong residual/). Diff snapshot cũ→mới đúng y 11 hunk đã kiểm. Snapshot mới sha256 `b838e0c0…` (cũ `b64a9893…`), vẫn 76.541 dòng. +SUA vào tên check v196 theo tiền lệ.
- **Chạy lại bình thường:** test_v196_sidebar_labels.js **36/0 exit 0**.

### (3) v201 strip cho phần viết lại L2 của G6 — XONG (agent residual-v201 + coordinator áp, chạy lại 27/0)
- **Vì sao chỉ 2 dòng lệch:** stripV308 (d) `V308_REV` đã chuẩn hóa sẵn 65/66 cặp P1 về dạng backup (đo bằng probe trên pipeline thật); 20 item ADD bị stripV308 (b) xóa khỏi so sánh; 6 item TC_MOCK_L bị stripV264 (c) loại cả 2 phía. Chỉ cặp #9 hỏng: C3 đổi "pulling"→"carrying" sau khi REV ghi dạng new cũ (pulling) nên REV khớp 0 lần và bỏ qua im lặng.
- **Patch:** `scratch-v308/dotC/residual-v201/apply_patch.py` — thêm `stripV308C3` (khôi phục đúng câu cũ để REV khớp lại; chỉ thay giá trị trong dòng bằng split/join, không thêm/bớt dòng, không quét dòng kết — bẫy v262 không áp dụng; fail-closed: 0 lần → no-op, đúng 2 lần trên đúng 2 dòng script+qs → thay, khác → throw). Áp xong md5 test `56d1b0fd…` (khớp kỳ vọng bản sao), node --check OK.
- **Chạy lại:** test_v201_hsk1_chars.js **27/0 exit 0** (trước 26/1); hồi quy test_v202_rr_fix.js **38/0 exit 0**.
- **Sự cố nhỏ đã khôi phục:** agent probe ghi đè nhầm `dotC/c3-l2-wording/l2_current.json` của C3 bằng dữ liệu backup (46 item) — đã tái sinh từ cây hiện tại (66 item) + trả #9 về dạng trước C3; coordinator kiểm chứng: 66 item, #9 chứa "pulling a small handbag", khớp byte-identical với literal OLD trong `apply_c3_l2.py` của C3.

### (5) v267 OOM — không làm gì (run7 phán quyết; run6 exit 0, 0 FAIL).

**md5 hiện tại (sau residual, trước v201):** index `f6f6f70a…`, content-new `d1eaab7d…`, content.js `d9bfd867…`, sw.js `74741b55…`, config.js `043c857e…`, en `58e94186…`, tc `1d490e36…`, test_v290 `483eeda3…`, test_v196 `f91b0ff5…`, snapshot v196 `b838e0c0…`.

## Đợt C XONG — tổng kết cuối (17:20 20/12)
- 5 nhóm xong patch (C0/C2/C3/C4 áp; C1 chỉ mẫu, KHÔNG áp). Integrator áp 4/4 patch OK; chạy lại 52 file: 47 file 0 FAIL; 5 FAIL tồn đọng đã sửa hết (v298×2 + v266 T16: hoàn tác C6 + chuẩn hóa B5; v196: regen snapshot sau kiểm diff; v201: stripV308C3); v267 OOM cục bộ (run6 exit 0).
- **Tổng FAIL sau Đợt C trên cây nháp: 0** (52 file integrator + 6 file chạy lại residual: v290 44/0, v298 50/0, v266 49/49, v196 36/0, v201 27/0, v202 38/0).
- **md5 cuối:** index `f6f6f70a…`, content-new `d1eaab7d…`, content.js `d9bfd867…`, sw.js `74741b55…`, config.js `043c857e…`, en `58e94186…`, tc `1d490e36…`, snapshot v196 `b838e0c0…`.
- **Còn mở / cần parent quyết (không chặn run7):** (a) C1 bulk Q1 — STOP một lượt, GO có điều kiện (~185 giờ / 4–5 tuần) hay hoãn; sandhi tách riêng làm trước được; (b) v267 OOM — run7 phán quyết; (c) 12 item L2 "chưa chắc" cần ảnh thật/Linh rà; (d) 3 cụm T5 không sinh target (A2 pin SUA 17/12); (e) data/ JSON vẫn cũ từ v305 — tách lại trước lần Đăng quản lý đầu tiên.
- **Tiếp theo:** run7 Actions xác nhận toàn bộ → đẩy v308 qua PR (cache lên v313).
