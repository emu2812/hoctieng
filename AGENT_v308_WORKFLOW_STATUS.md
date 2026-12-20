# TRẠNG THÁI — QUY TRÌNH THÊM/SỬA ĐẦU–CUỐI + CỔNG MÁY [QT-40] (v308)

> Agent: workflow (QT-40). Bắt đầu 23:14 19/12/2026, mở rộng phạm vi 23:15 19/12 (Linh:
> quy trình chuẩn A→Z cho MỌI việc, áp dụng thực tế, mỗi mục có bằng chứng chạy thật).
> Cập nhật lần cuối: 19/12/2026 ~23:5x +07. Nhẹ RAM: chạy node MỘT file một lúc, heap 1024.

## 1. ĐÃ ĐỌC

- `~/workspace/QUY_TAC_DUNG.md` — toàn bộ; QT-38 (dòng 97), QT-39 (dòng 99), QT-40 (dòng 101)
  đã kiểm bằng grep.
- `scratch-audit-du-dung/NGUYEN_NHAN_THIEU_SAI.md` — toàn bộ (NG-1..NG-8 + P0/P1/P2 + phụ lục
  + nguồn; §TÓM TẮT dòng 8, NG-1 dòng 40, NG-8 dòng 184, BẢNG ĐỐI CHIẾU dòng 200, ĐỀ XUẤT dòng 221).
- `scratch-audit-du-dung/NGUYEN_NHAN_KIEM_CHUNG.md` — 277 dòng (nội dung NG-9..NG-15 + SP-1..SP-10
  đã nắm qua tóm tắt bàn giao; chưa đọc lại từng dòng — không cần cho việc này vì NG-16 chỉ
  cần số liệu integrator + v305 + báo sai số).
- `AGENT_v308_INTEGRATOR_STATUS.md` — toàn bộ tới §15 (R1–R6, §11a đếm 1.013 FAIL/235 file,
  §12 kế hoạch RAM/runner, §13 FIELDS/VIDEO, §14 TC, §15 TP/ZH).

## 2. GIAO PHẨM 1 — QUY TRÌNH `scratch-v308/QUY_TRINH_THEM_SUA.md` (v1.0, 19/12/2026)

Quy trình đầu–cuối DUY NHẤT cho mọi lần thêm/sửa + 5 mục mở rộng theo lệnh Linh 23:15.
Mỗi bước: làm gì / lệnh-file nào / kiểm bằng gì / không đạt thì dừng ở đâu / bằng chứng.

- §0 Quy tắc chung (0.1–0.10): một quy trình duy nhất; patch khi song song; số suy từ dữ liệu;
  cổng theo thứ tự; không sửa trong lúc soát; đếm đủ mới nói số; nhẹ RAM; ghi trạng thái sau
  từng bước; không động live/tài khoản; ghi nhớ bằng dòng đầy đủ.
- §1 Thêm/sửa nội dung: 1.1 trước khi sửa (đọc luật, lưới v1.1, nguồn chuẩn duy nhất,
  kiểm lịch sử); 1.2 lúc soạn (patch, số từ dữ liệu, nguồn từng mục, OCR Lens + Dịch [QT-39],
  nội dung bắt buộc phải có chữ viết); 1.3 cổng theo thứ tự P0-1 → P0-3 → P0-4 → P0-6 →
  test bị ảnh hưởng → suite → verifier; 1.4 phân loại pin lệch/lỗi thật; 1.5 cập nhật pin
  5 bước; 1.6 điều kiện đẩy.
- §2 Chạy suite + báo số: runner resume-safe (§2.1), đếm đủ bằng awk/sum — CẤM head/grep -v
  (§2.2), kiểm log nhiễm v305 (§2.3), triage pin/lỗi thật (§2.4).
- §3 Đẩy live qua PR: 9 bước (điều kiện → md5 nháp → verifier → bump cache → PR → 4 cổng
  xanh → squash merge → kiểm lại live → manifest).
- §4 Soát đủ/đúng: 100% từng mục, nguồn chuẩn, S0/S1/S2/S3, không sửa trong lúc soát, kiểm
  chứng trích dẫn (SP-2).
- §5 Báo cáo Linh: bức tranh gộp 4 mảnh, chỉ nói "xong" khi có bằng chứng.
- §6 Ghi nhớ: dòng đầy đủ, CẤM tiền tố làm old_text, grep kiểm lại sau mỗi sửa.
- §7 Cổng máy: cách chạy, 3 nhóm kiểm, kết quả chạy thật, lịch sử sửa gốc (6 lần chạy),
  đo nhẹ bằng vm, mở rộng registry, giới hạn đã biết.
- §8 Checklist một trang.

## 3. GIAO PHẨM 2 — CỔNG MÁY `test_p0_change_workflow.js` + registry + bảng đo

- `test_p0_change_workflow.js` (gốc cây nháp): 2 chế độ `--measure` + audit mặc định.
  Kiểm: (a) pin audit, (b) patch/status, (c) lưới version + §N. In `PASS:`/`FAIL:` +
  `TONG … PASS … FAIL …` + exit code. Không chứa chuỗi cấm [QT-09] (grep = 0 — kiểm lại
  ở §7).
- `p0_pin_registry.json`: 51 khóa, mỗi khóa có label/current/old/source + `anchor` regex
  (dạng linh hoạt `TC_?VOCAB` để khớp cả `TC_VOCAB` lẫn biến cục bộ `tcVocab`).
- `p0_measured_counts.json`: `--measure` ghi — 36 khóa đo bằng `vm` + 15 khóa từ
  `p0_canonical.json`, kèm md5 4 file nội dung; `TONG 1 PASS 1 FAIL 0`, `MEASURE_EXIT=0`,
  RSS ~344 MB (so với jsdom 0,8–1,2 GB).

### 3.1 Lịch sử 6 lần chạy audit (sửa gốc báo oan trong đợt, theo [QT-38])

| Lần | Kết quả | Nguyên nhân báo oan | Sửa gốc |
|-----|---------|---------------------|---------|
| 1 | 734 vị trí lệch (458 dòng riêng) | Gỡ block comment làm lệch số dòng; từ khóa chung "TC" khớp khắp nơi; số slice/chỉ số mảng tính là pin; một literal đếm nhiều lần | Chẩn đoán |
| 2 | 7 vị trí lệch | Cửa sổ 6 dòng lấn sang check kề bên (số 12 là đối số `tcEntryStageFor(12,16)` bị tính cho check C8/C9) | Tách khối check bằng đếm ngoặc; anchor regex chặt; bỏ `*_apply.js`/`*_verify.js`/`fix_pins_*.py` khỏi định nghĩa patch |
| 3–5 | 1 vị trí lệch | Chuỗi `w.eval("TC_VOCAB.length===469 && TC_LISTEN.length===240 && … TC_GRAMMAR.length===52")` — số 240 (giá trị HIỆN TẠI của TC_LISTEN) bị gán nhầm cho `tc_grammar_quiz` | Anchor phải nằm trong vế so sánh của chính số đó (cắt ở `&&`/`,`/`(`/`;`), toán tử gần số nhất |
| 6 (cuối) | **0 vị trí lệch** | — | — |

### 3.2 Kết quả chạy cuối (19/12, `/tmp/workflow_audit_run6.txt`, 59 dòng)

```
pin-audit: files=600 check-blocks=18407 current-pin-hits=103 drifted-positions=0 unregistered=60
patch-status: patch-files=28 status-files=23 missing=1 tooling-no-status=54 (INFO, không FAIL)
grid: 4/4 PASS (bang_kiem_version.json v1.1 + BANG_KIEM_DU_DUNG.md v1.1 + §N 19/12/2026 + probe tồn tại)
TONG 7 PASS 6 FAIL 1   (FAIL duy nhất: patch-status — a3_render_format_standards.js chưa có trạng thái)
AUDIT_EXIT=1  (đúng: còn 1 FAIL thật thì exit 1, chặn đẩy)
```

- 0 pin lệch: trong số pin gán được khóa trực tiếp, không pin nào còn giữ giá trị cũ.
  (Giới hạn: pin qua biến trung gian `n === 469` không gán được khóa — rơi vào `unregistered`.)
- 60 literal chưa đăng ký (cắt ở 60): chủ yếu số đếm theo band/chặng/HSK
  (`byBand(C.vocab, "Band 7,0") = 146`, `byStage(G, 4) = 76`, `byHsk(C.zhVocab, "HSK4") = 79`,
  `RB_CHAPTER_MAP.length = 14`, `RB_CH_STEP_TYPES.length = 12`…) — ứng viên mở rộng
  registry đợt sau, không phải FAIL.
- Patch thiếu trạng thái duy nhất: `a3_render_format_standards.js` — FAIL THẬT, cần nhóm A3
  (hoặc coordinator) bổ sung bản ghi trạng thái; không được sửa cổng để cho qua.
- 54 tooling-no-status (INFO): script apply/verify/probe/fix_pins + file `.json` chunk dữ
  liệu A2 — trạng thái của chúng nằm trong file trạng thái nhóm, không FAIL.

## 4. GIAO PHẨM 3 — NG-16 (cuối `NGUYEN_NHAN_THIEU_SAI.md`)

Đã ghi phần bổ sung ngày 19/12/2026: **NG-16. Không có quy trình thêm/sửa đầu–cuối** —
chẩn đoán Linh 23:13 19/12 + 3 bằng chứng: (1) v308 sửa pin mất nhiều giờ (Đợt A xong 14:20,
sửa pin từ 19:07 qua 23:08 chưa xong; run2 149 file/735 FAIL; log đầy 1.013 FAIL/235 file;
R1–R6); (2) v305 nhiễm mẫu do runner không theo quy trình chuẩn (không export `PROBE_BASE`,
2 file chạy trên snapshot 17/11); (3) parent báo sai số 2 lần tối 19/12 (19:15 + 19:24,
"0 lỗi" từ mẫu head 5 dòng + grep -v sai) do không có bước đếm chuẩn trong quy trình báo cáo.
Khắc phục: file quy trình này + cổng máy `test_p0_change_workflow.js`.

## 5. BẰNG CHỨNG CHẠY THẬT CHO TỪNG MỤC (§2–§6 của quy trình)

### 5.1 §2 — Đếm đủ suite run2 (`scratch-v308/suite_v308_run2.log`, 601 dòng, 28.019 byte)

| Chỉ số | Kết quả |
|--------|---------|
| Dòng chạy (file thực chạy) | 457 |
| Dòng resume-bỏ qua | 144 (`đã có log + TONG, bỏ qua`) |
| Tổng dòng | 601 = 457 + 144 (+ DONE) |
| File sạch (exit=0 & fails=0) | 305 |
| **File lỗi (fails>0)** | **149** |
| **Tổng FAIL** | **735** |
| Crash (exit!=0 & fails=0) | 3 — `test_ai_grading_v104.js`, `test_gd2_gd3_rest.js`, `test_listen_v108.js` |
| Top 10 | v280 65, v149_filter_chips 34, v266_en 20, v202_rr_fix 19, v267_practice 17, v167_tc_phat_am 16, v281_e1_ibt_hsk6 15, v284_tc_fix 15, v170_ui_fix 13, v212_cefr_frame 13 |

Đối chiếu: log đầy đủ `suite_v308.log` (178.416 byte) của integrator = **1.013 FAIL / 235 file**
— gồm cả lần chạy trước khi sửa pin. Hai số đều đúng cho log của chúng; mỗi lần báo cáo phải
nêu rõ đang đếm log nào. Sau khi sửa pin xong cần MỘT lần chạy suite gộp cuối cùng.

### 5.2 §3 — Live vs nháp (curl + md5sum, tối 19/12)

| File | Live v307 | Nháp v308 (sau D11) |
|------|-----------|---------------------|
| index.html | 200, 3.235.931 byte, `61e24476…` | `9c0f2ff5…` |
| content-new.js | 200, 22.402.733 byte, `ff0c95d7…` | `205bf9aa…` |
| content.js | `d9bfd867…` | `d9bfd867…` (không đổi) |
| sw.js | 200, 44.113 byte, `9b8845d9…`, cache `ielts-cache-v311` | `74741b55…`, cache `ielts-cache-v312` (sw.js:14) |
| admin.html | `633f8fc7…` | không đổi đợt này |

Lưu ý: không có `.github/` trong cây nháp; cây nháp không phải repo git
(`git log` → `fatal: not a git repository`) — thao tác git qua PAT helper.

### 5.3 §4 — Kiểm điểm soát (grep + curl, tối 19/12)

- `ttatteuthada` trong content-new.js: **2 lần** (lỗi H1 còn — Đợt B, chưa sửa là đúng).
- `chukha`: **3 lần** (RR đúng — Đợt B TUYỆT ĐỐI không "sửa").
- `qVp_YiFzxTA` (tc-w11): oEmbed **403** (chết sau khi v307 lên live — cần quyết thay mới).
- `O40jUwWcCiQ` (đối chứng): oEmbed **200** (còn sống).

### 5.4 §5 — Bức tranh gộp mẫu (trạng thái thật tối 19/12, từ đĩa)

> Live: v307 (cache v311) — index `61e24476…`, content-new `ff0c95d7…`, sw `9b8845d9…`.
> Nháp: v308 — Đợt A tích hợp xong D1–D11 (content-new `205bf9aa…`, cache nháp v312);
> suite run2: 149 file lỗi / 735 FAIL (đếm đủ từ run log); 4 nhóm con đã xong
> (TC, TP/ZH, FIELDS/VIDEO; còn EN + MISC đang chạy); pin-audit: 0 pin lệch, còn 1 patch
> chưa có trạng thái (`a3_render_format_standards.js`). Còn thiếu: triage xong 149 file lỗi
> → sửa pin/lỗi thật → chạy suite gộp → verifier độc lập → mới đẩy v308. Video
> `qVp_YiFzxTA` (tc-w11) chết sau khi lên live — cần Linh quyết video thay thế.
> Tiếp theo: integrator triage nốt EN + MISC, rồi Đợt B (đúng).

### 5.5 §6 — Dry-run ghi nhớ trên BẢN SAO (MEMORY.md thật KHÔNG bị động)

- Sao `~/MEMORY.md` → `/tmp/memory_dryrun.md`; sửa dòng QT-40 bằng dòng đầy đủ
  (345 → 441 ký tự, thêm câu đánh dấu dry-run); grep kiểm: câu đánh dấu **1 lần**,
  "QT-40" **2 lần** (cùng một dòng) — dòng nguyên vẹn, không mất đuôi.
- Demo bẫy tiền tố: 40 ký tự đầu dòng QT-40 là
  `'- **Linh chẩn đoán 23:13 19/12: pin vỡ h'` — dùng làm `old_text` sẽ xóa mất phần còn
  lại (`'oài vì lúc thêm/sửa không có hệ thống + …'`). Đúng lỗi đã mắc 3 lần ngày 19/12.
- MEMORY.md thật tối 19/12 đã được parent cập nhật riêng (file-watcher 23:20 thấy dòng mở
  rộng QT-40 23:15 đã có) — agent này không sửa file thật trong dry-run.

## 6. CHƯA XONG / GIỚI HẠN

1. **Patch `a3_render_format_standards.js` chưa có bản ghi trạng thái** — cổng máy FAIL
   (TONG 7 PASS 6 FAIL 1). Cần nhóm A3/coordinator bổ sung trạng thái cho patch này;
   agent này không tự bịa trạng thái thay họ.
2. **Pin qua biến trung gian không gán được khóa** (vd `const n = TC_VOCAB.length;
   check(… n === 469)`) — rơi vào `unregistered`, không báo drifted. 0 pin lệch chỉ đúng
   cho pin gán trực tiếp. Mở rộng: phân tích biến trung gian, hoặc quy ước test luôn viết
   tên mảng trực tiếp trong check.
3. **60 literal chưa đăng ký** (byBand/byStage/byHsk, RB_CHAPTER_MAP…) — ứng viên mở rộng
   `p0_pin_registry.json` đợt sau, chưa làm trong đợt này (cần đo lại từng số từ runtime
   trước khi đăng ký — không đoán số).
4. **`NGUYEN_NHAN_KIEM_CHUNG.md` chưa đọc lại từng dòng** — chỉ nắm qua tóm tắt bàn giao.
   Không ảnh hưởng giao phẩm (NG-16 chỉ cần số liệu integrator + v305 + báo sai số, đã có).
5. **Số liệu suite/run2 và md5 là ảnh chụp tối 19/12** — đội integrator vẫn đang sửa pin
   (EN + MISC còn chạy lúc 23:08); số hiện tại trên đĩa đã tốt hơn nhưng chưa có lần chạy
   suite gộp cuối cùng để đếm lại. Mọi con số trong quy trình này đều ghi rõ log/thời điểm
   đo, không được dùng làm số hiện tại sau khi integrator chạy tiếp.
6. **Không động cây nháp/live** — đúng quy tắc: chỉ tạo mới 3 file (`test_p0_change_workflow.js`,
   `p0_pin_registry.json`, `p0_measured_counts.json` ở gốc cây nháp — giao phẩm được giao),
   viết `QUY_TRINH_THEM_SUA.md` trong scratch-v308, và ghi NG-16 vào file báo cáo soát
   (được giao rõ). Không sửa file test/nội dung nào của đội integrator.
