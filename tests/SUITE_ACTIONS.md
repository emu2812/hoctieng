# Suite đầy đủ trên GitHub Actions — thiết kế

**Quyết của Linh 06:48 20/12:** làm cổng nhẹ trước, rồi chuyển bộ kiểm tra đầy đủ
lên GitHub (repo công khai → chạy miễn phí; máy Actions có RAM riêng).
**Lý do:** máy local chỉ còn ~177–250 MB RAM trống, bộ suite 601 file không chạy nổi
(RAM guard dừng suite lúc 01:04 20/12 sau 36/601 file).

## 1. Tổng quan
- Workflow: `.github/workflows/suite-day-du.yml` — **chỉ tham khảo, KHÔNG phải
  check bắt buộc** (không có trong ruleset, không sửa 4 cửa kiểm hiện có).
- 8 shard song song (matrix, `fail-fast: false`), mỗi shard ~20 phút chạy test
  + ~4 phút cài đặt → ~24 phút, dưới timeout 60 phút/job (giới hạn GitHub 6 giờ).
- Tổng ~160 phút chạy tuần tự → ~24 phút song song (8 job).
- Mỗi job: checkout nhánh → cài node 24 + jsdom 30.1.3 (shard 8 thêm canvas 3.2.3)
  → chạy shard bằng `.github/scripts/ci/run-shard.sh` → tải log lên artifact
  (giữ 14 ngày) + in tóm tắt.
- Job `aggregate` sau đó: gộp log → chạy cổng provenance
  (`test_p0_provenance_gate.js --dir /tmp/hoctieng-stage --suite-log ...`) →
  in `== TONG GOP: N file, FAIL=T, crash=C` → tải log gộp lên artifact.

## 2. Khi nào chạy
- **PR** (opened/synchronize/reopened) chạm tới: `tests/**`, workflow này,
  `run-shard.sh`, `aggregate-suite.sh`, `index.html`, `content.js`,
  `content-new.js`, `sw.js`, `config.js`, `g71_*.js`, `pronunciada-vocab-*.js`,
  `scratch-*/**`, `backup-*/**`, `v214-work/**`, `v215-work/**`, `*.json`.
- **Dispatch tay** (Actions → workflow → Run workflow): chọn shard `1`–`8`,
  `trial`, `trial-parity`, hoặc `all` (mặc định).
- **Không chạy trên main trực tiếp** (không có trigger push; PR vào main vẫn
  chạy vì đó là PR, không phải push thẳng).

## 3. Test + runner lấy từ đâu (câu hỏi then chốt)
**Quyết định: test đi kèm nhánh bản, trong `tests/` ở gốc repo.**
- `tests/test_*.js` (601 file, ~11 MB) + `tests/shards/` (danh sách shard,
  `durations-v308.json`, `generate-shards.py`) + `tests/SUITE_ACTIONS.md` (file này).
- Runner CI `.github/scripts/ci/run-shard.sh` + `aggregate-suite.sh`.
- Dữ liệu kèm theo nhánh, đúng đường dẫn tương đối gốc (để đường dẫn trong test
  không đổi): `scratch-*/...` (~2 MB), `backup-*/...` (chỉ file test thật sự
  đọc, ~40 MB), `v214-work/ielts-ng/{index.html,content.js,content-new.v213-orig.js}`,
  `v215-work/sources/work/hsk30.csv` (736 KB), các `*.json` gốc cây mà test đọc
  (`p0_*.json`, `bang_kiem_version.json`, …), `run_suite_v308.sh` (cổng
  provenance đọc nó — chỉ để đọc, CI không bao giờ chạy nó).
- **Lý do không dùng nhánh suite riêng:** test + runtime phải ở cùng một commit
  thì provenance mới có ý nghĩa (bundle md5 tính trên đúng cây đang kiểm).
  Nhánh riêng sẽ lệch commit với nhánh bản → bundle không khớp → cổng đỏ oan.
- **Lý do không commit `node_modules`:** 26 MB, chứa binary theo hệ điều hành;
  workflow `npm install jsdom@30.1.3` (pin đúng bản local) nhanh hơn và sạch hơn.
  (Lệch với `run-full-suite.sh` GĐ1 vốn chờ `tests/node_modules` — ghi nhận
  ở đây để khi GĐ2 đưa tests/ vào main thì thống nhất lại: hoặc giữ npm install,
  hoặc commit node_modules.)
- Đóng gói bằng script `scratch-v308/actions-suite/package-suite-branch.py`
  (quét test → copy đúng file cần thiết + ghi `REPORT.txt` + `manifest.txt`
  NUL-delimited cho push-chunk). Không copy: log suite, node_modules, toàn bộ
  thư mục backup/scratch (chỉ file được đọc).

## 4. Vì sao test chạy được trên Actions dù hardcode đường dẫn local
- **591/601 file hardcode `/home/hatch/workspace/...`** (BASE hoặc DIR tuyệt đối).
  Runner tạo symlink `sudo ln -sfn /tmp/hoctieng-stage /home/hatch/workspace/ielts-rebuild`
  và symlink các sibling `backup-*/`, `v214-work/`, `v215-work/` → checkout.
- **2 file dùng `__dirname`** (test_v216_face_fill.js, test_v273_tc_write.js):
  runner xây **stage** `/tmp/hoctieng-stage` chứa file runtime + TOÀN BỘ test
  cùng một thư mục (đúng bố cục cây nháp), nên `__dirname` thấy được
  index.html/content-new.js/g71.
- **STAGE và LOGDIR là đường dẫn cố định** (`/tmp/hoctieng-stage`,
  `/tmp/hoctieng-logs`) trên mọi runner — vì cổng provenance ở job aggregate
  đòi `PROBE_BASE` trong log == `--dir` của nó; dùng đường dẫn cố định thì hai
  job khác runner vẫn khớp nhau.
- **Env** như runner local/GĐ1: `PROBE_BASE`, `TP_DIR`, `V270_DIR`, `V282_DIR`,
  `TC_DIR`, `V258_DIR`, `DRAFT_DIR`, `TPW_DIR`, `V273_DIR`, `V284_DIR`,
  `PROBE_LIVE` → stage; `PROBE_CONTENT_NEW`/`CN_PATH`/`PROBE_CN` →
  stage/content-new.js; `CN_FILE=content-new.js`; `NODE_PATH` →
  `tests/node_modules`. **Không bao giờ** export `PROBE_ORIG`,
  `V196_REGEN_EXPECTED`, `V201_DUMP_DIFFS`, `V201_DUMP_E`.
- **RAM guard** như runner local: available < 2000 MB thì chờ tối đa 10×60s,
  rồi dừng exit 2. Trên runner Actions 7 GB thì guard hầu như không kích hoạt;
  giữ lại để phòng khi runner bị thu hẹp.
- **Provenance** tính y hệt runner local: 5 file cố định + `g71_*.js` sắp xếp,
  bundle = md5 của chuỗi `f=h f=h ... \n`; shard log ghi `PROVENANCE-BASE` +
  `PROVENANCE <file> ...` cho từng file; job aggregate gộp lại thành 1 log
  tổng đúng định dạng log local (lệnh đếm §2.2 của QUY_TRINH_THEM_SUA.md
  dùng được y hệt).

## 5. Chia shard
- `tests/shards/generate-shards.py` + `durations-v308.json` (thời lượng đo thật
  từ mtime log run2 v308; file chưa chạy ước 10s).
- 8 shard, greedy theo thời lượng: shard 1–7: 71–75 file, shard 8: 83 file
  (gồm 10 file canvas); mỗi shard ước **20,0 phút** chạy test.
- 10 file canvas (CANVAS_FILES của run_suite_v308.sh) dồn vào **shard 8** —
  chỉ shard 8 cài canvas (+ apt libs cairo/pango/jpeg/gif/rsvg).
- Chạy lại generator sau khi khung test đổi sang JSON (Linh 06:51 20/12),
  vì thời lượng từng file sẽ thay đổi lớn.

## 6. File local-only (không chạy trên Actions)
- **`test_pronounce_v5.js` — KHÔNG chạy.** Import Edge Function từ cây cũ
  `english-web-standalone/supabase/functions/pronounce/index.ts` (không có
  trong repo, không bao giờ đưa vào repo). File vẫn ĐƯỢC ĐÓNG GÓI trong
  `tests/` (cổng provenance có allowlist cho nó — thiếu file thì cổng báo
  allowlist hết hiệu lực). Job aggregate chấp nhận đúng một ngoại lệ: cổng
  báo thiếu dòng PROVENANCE của file này thì vẫn coi là ĐẠT (ghi rõ trong log).
- Các file đọc backup đã bị xóa khỏi đĩa (`backup-dan-xen-20261101`,
  `backup-expand18-pre-20261031`, `backup-expand19-pre-20261031`): FAIL/crash
  **y hệt local** (vd test_dan_xen_20261101.js exit=1 fails=9 ở run2) —
  đó là parity, không phải lỗi CI. Không bịa file backup để cho qua.

## 7. Cách đọc kết quả
1. Mở run trong tab Actions → job `aggregate` → xem `== TONG GOP: N file,
   FAIL=T, crash=C` và `GATE provenance: DAT/HONG`.
2. `FAIL=T` và `crash=C` đếm từ log gộp (artifact `suite-combined-log`),
   đúng định dạng log local: mỗi dòng `[n] <file> exit=X fails=Y <TONG>`.
   Đếm đủ bằng awk/sum toàn bộ log, **không bao giờ** kết luận từ vài dòng đầu
   (bài học 19/12: parent báo "0 lỗi" sai 2 lần vì đọc `head -5`).
3. Xem chi tiết từng file: artifact `shard-N-logs` → `<file>.log` trong đó.
4. Job shard đỏ = shard đó có FAIL/crash (đúng và trung thực — v308 đang
   còn lỗi thật cần Đợt B + sửa pin; workflow này là tham khảo, không chặn PR).
5. `GATE provenance: HONG` = có test chạy sai cây (nhiễm như v305) — dừng,
   không dùng kết quả đó. `GATE ... DAT (ngoại lệ ... pronounce_v5)` là bình thường.
6. So sánh với local: số FAIL từng file trên Actions phải **khớp** số FAIL
   local (parity). File nào lệch (Actions khác local) thì triage riêng —
   nghi ngờ đầu tiên là thiếu dữ liệu đóng gói (xem REPORT.txt của package).

## 8. Giới hạn
- **Repo công khai → GitHub Actions miễn phí** (không giới hạn phút cho public
  repo; giới hạn đồng thời 20 job — 8 shard + aggregate dùng ~9 job/lần).
- **Timeout job 60 phút** (đặt trong workflow; giới hạn GitHub 6 giờ/job).
  Shard ước ~24 phút — nếu một shard vượt 60 phút thì job đỏ to (fail loudly),
  cần chia lại shard.
- **Artifact giữ 14 ngày** (log shard + log gộp). Hết hạn thì log mất —
  parent lưu `combined-suite.log` về `scratch-v308/` nếu cần giữ lâu.
- **Không có cache giữa các lần chạy** (npm install lại mỗi job, ~1–2 phút).
- **Không chạy model phát âm** (không test nào tải model; test_ai_grading_v104
  đã chứng minh crash có sẵn từ v304, không phải do Đợt A).
- **Không chạy trên main trực tiếp** và không phải check bắt buộc — muốn nâng
  thành check bắt buộc thì parent quyết riêng sau khi workflow chạy ổn định
  nhiều lần (và phải sửa ruleset — việc này KHÔNG làm trong đợt này).

## 9. Bằng chứng chạy thử (QT-40)
- Nhánh thử: `trial/suite-actions` (không phải main). PR thử #7 (KHÔNG MERGE).
- Shard `trial`: test_2b_mo_rong.js, test_5_tru.js, test_v216_stroke_labels.js
  (đều 0 FAIL ở run2; file thứ 3 đọc backup-v216-pre/content-new.js —
  chứng minh luôn phần đóng gói backup). Kỳ vọng: exit 0, 0 FAIL.
- Shard `trial-parity`: test_v273_tc_write.js (`__dirname` — chứng minh staging;
  file này FAIL 9 ở local run2 → kỳ vọng Actions FAIL đúng 9, tức parity;
  mọi FAIL khác = lỗi harness).
- (Kết quả thử ghi ở `AGENT_v308_ACTIONS_SUITE_STATUS.md` §5 + link run.)

### 9.1 Run1 — PR #7, run 50559410897 (20/12, ~15 phút, 8/8 shard chạy xong)
- Kết quả: 600 file, FAIL=109, crash(thật)=~108, cổng provenance ĐẠT
  (chỉ thiếu PROVENANCE của test_pronounce_v5.js — ngoại lệ đã ghi nhận).
  Setup success, artifact đủ 9 (8 shard + log gộp).
- Parity với log local run2 (457 file): chỉ 239/456 khớp (exit,fails).
  **3 lỗi harness** (đã sửa, xem §9.2):
  1. **Shard 8 mất jsdom** — 79/83 file crash `Cannot find module 'jsdom'`:
     npm 11 gỡ 36 gói jsdom khi chạy riêng `npm install canvas`
     ("added 37 packages, and removed 36 packages"). Sửa: một lệnh cài cả
     hai gói trên shard 8 + duyệt/chạy lại script canvas
     (`npm install-scripts approve canvas && npm rebuild canvas`) để có
     binding native (npm 11 chặn install script mặc định).
  2. **Stage thiếu file** — ENOENT: track5-pic.js (7 file), hsk6_unique_words.txt
     (2 file) — run-shard.sh chỉ copy 5 file runtime + g71 + pronunciada-vocab.
     Sửa: copy hết `*.js`/`*.txt` ở gốc checkout vào stage.
  3. **Backup không thấy ở 3 dạng đường dẫn** — test đọc backup theo 3 cách:
     tuyệt đối `/home/hatch/...`, `DIR + "/backup-..."`, và anh em của cây
     (`__dirname/../../backup-v274-pre` — 22 file). Sửa: symlink backup-*/
     v214-work/v215-work vào cả 3 chỗ (`/home/hatch/workspace/`, stage,
     `/tmp/`). Packager cũng bỏ sót `const BACKUP = "/home/hatch/..."` (chỉ
     nhận tên DIR/BASE/...) → đã nhận mọi const đường dẫn tuyệt đối (thêm
     backup-v204-pre và 10 thư mục backup ở gốc workspace, +138 MB — các
     test đọc thật các file này, vd test_v206/v129).
  4. **Định nghĩa "crash" sai** — đếm file thiếu dòng TONG/TỔNG (run1: 373)
     trong khi nhiều file PASS không in tóm tắt. Sửa: crash = exit != 0
     và fails = 0 (cả run-shard.sh lẫn aggregate-suite.sh).
- **Không phải lỗi harness** (giải thích, không sửa): 64 file FAIL ở run2
  nhưng PASS trên Actions — nội dung đóng gói mới hơn run2 (fix nhãn
  "50 Viết" 06:22 20/12 + các pin đã sửa trong đợt triage 19–20/12); run2
  là baseline cũ (chỉ 457/601 file, chạy 19/12). Baseline đúng cho lần
  chạy lại là chính kết quả Actions sau khi sửa harness: file nào đã chạy
  đúng ở run1 phải cho kết quả Y HỆT ở run2.

### 9.2 Run2 — xong 01:11 20/12 (FAIL=126, crash=66) → sửa đợt 2 → Run3
- Parity run1→run2: **499/600 khớp**; 82 crash→PASS, 11 crash→FAIL thật,
  **0 file PASS→LOI**. jsdom shard 8 đã hết (0 lỗi module).
- Còn 66 crash + 2 lỗi ctx canvas → sửa đợt 2: packager theo require-chain,
  loader-template, path.join mọi chỗ, bare-const, `__dirname`→`__DIRNAME__`;
  run-shard copy `*.md`, `content-new.js.pre-*`, `sach86-work/`, `assets/`;
  workflow cài jsdom+canvas mọi shard. Đẩy chunk 3 (commit `8d91c4d2`).

### 9.3 Run3 — xong 01:37 20/12 (FAIL=104, crash=19, cổng provenance ĐẠT)
- Run: https://github.com/emu2812/hoctieng/actions/runs/50564142779 —
  completed failure (~18 phút), 600 file, exit 0: 535, exit 1: 64, exit 2: 1
  (chỉ test_gd3.js). Log + artifact: `run-logs/50564142779/`.
- Parity run2→run3: **527/600 khớp**; 41 crash→PASS, 22 FAIL→PASS,
  7 crash→FAIL thật, 3 cùng exit khác fails; **0 file PASS→LOI**.
  jsdom 0 lỗi, canvas module 0 lỗi.
- 19 crash còn lại — nguyên nhân đã xác định hết, đều là thiếu file dữ
  liệu hoặc canvas chưa thật (không phải lỗi thiết kế shard):
  ielts-push-check (11 file), chat-report-function.ts (gd3),
  backup-v87-pre/index.html (đường dẫn `..` không normpath),
  backup-v215-pre/content-new.js (PROBE_ORIG không được thay khi quét),
  strip_v268.js (require-chain thiếu chính helper),
  rong-lua-art/*.png (path.join(dir, biến)), 2 lỗi ctx canvas
  (nguyên nhân gốc: `npm install-scripts approve` + `npm rebuild` chết
  âm thầm vì tests/ không có package.json, `|| true` nuốt lỗi → canvas
  không có binding native), test_phase2_counts (mockRun null — nghi do
  canvas thiếu), và 2 crash parity thật với local (gd2_gd3_rest,
  listen_v108 — để Đợt B).
- Sửa đợt 3 → đẩy chunk 4 (commit `f34276d1`, delta 99 file) → **run4
  đang chạy**: https://github.com/emu2812/hoctieng/actions/runs/50566668399
  Kỳ vọng: crash còn ~2 (parity thật), 2 lỗi ctx hết, FAIL còn lại là
  FAIL thật của nội dung v308 để Đợt B xử lý.

### 9.4 Run4 — xong 02:03 20/12 (FAIL=105, crash=16, cổng provenance ĐẠT) → sửa đợt 4
- Run: https://github.com/emu2812/hoctieng/actions/runs/50566668399 —
  completed failure (~17 phút, 01:46–02:03 UTC), head `f34276d1`
  (chunk 4, đã kiểm head_sha), 600 file, exit 0: 537, exit 1: 62,
  exit 2: 1 (test_gd3.js). Log + artifact:
  `run-logs/50566668399/` (job-*.log, artifact-*.zip,
  extracted/combined-suite.log + s1–s8; đủ 9 artifact).
  Đếm bằng awk toàn bộ log: 600 dòng `[n]`, FAIL=105, crash=16.
  Shard DONE khớp tổng gộp (600 file / 105 FAIL / 16 crash).
- Parity run3→run4: **597/600 khớp**; 2 crash→PASS
  (test_listen_link_v87, test_v215_b_strokes_shi_ne), 1 crash→FAIL
  thật (test_v201_hsk1_chars (1,0)→(1,1) — strip chain thiếu strip
  cho nội dung Đợt A); **0 file PASS→LOI**. jsdom 0 lỗi, canvas
  module 0 lỗi; bước kiểm chứng canvas đạt ("canvas OK:
  strokeText+arcTo co that"). 2 file ctx (v113_s11_keyboard,
  games_polish_v105) PASS (0,0) cả run3 lẫn run4 — ghi chú "2 file
  ctx vẫn còn" ở §9.3 là sai, chúng đã hết crash từ run3.
- 16 crash còn lại — nguyên nhân đã xác định hết:
  1. **12 file đường tuyệt đối (lỗi harness đợt 4):** 11 file đọc
     `ielts-push-check/*` (expand16 L3–L6, title_sync_d, video_apply
     C2/D2/D3/D3bC3/E2/E3) + test_rong_lua_art
     (`rong-lua-art/nen-rung-1920x1080.png`) — vẫn `ENOENT
     /home/hatch/workspace/...` trên runner. Sửa đợt 3 chỉ làm nửa
     việc: packager đã gồm các file trong nhánh (manifest-delta-run4
     có đủ) nhưng run-shard.sh không đưa chúng ra runner (stage chỉ
     copy `*.js/*.txt/*.md/*.ts` ở gốc + scratch-*/sach86-work/
     assets/; vòng symlink chỉ gồm backup-*/v214-work/v215-work).
     **Sửa đợt 4:** thêm `ielts-push-check` + `rong-lua-art` vào
     vòng symlink 3 chỗ của run-shard.sh (như backup-*).
  2. **test_gd3 (exit 2):** R1–R6 PASS (chat-report-function.ts đã
     vào stage); R7 crash `ENOENT .../ielts-rebuild/
     chat_reports.sql` — scanner không bắt được `BASE +
     "/ielts-rebuild/chat_reports.sql"` (BASE là const, test_gd3.js
     :6,280) nên file không có trong package; run-shard.sh cũng
     không copy `*.sql`. **Sửa đợt 4:** packager bắt thêm
     chat_reports.sql + run-shard.sh copy `*.sql` ở gốc vào stage.
  3. **test_phase2_counts (test cũ, không phải canvas):**
     `mockRun` null ở dòng 73. Chạy lại test này trên máy này cho
     kết quả Y HỆT (exit=1, 7 PASS, 0 FAIL, cùng TypeError).
     Cơ chế: từ v304 màn đầu là màn chào duy nhất onbOneHTML —
     #landGuest/#landEn không có ở màn đầu, go('practice') vẽ lại
     màn chào (landingNeeded() true với state mới), nút
     [data-mocktest] không bao giờ xuất hiện. Giả thuyết canvas ở
     §9.3 đã bị bác (canvas thật ở run4 mà crash y hệt; repro local
     không canvas cũng crash y hệt). Ghi chú "khác local (1,1)" là
     đọc sai: local 19/12 là 1 FAIL ở phần probe (pin 204/1024
     trong khi nội dung trước Đợt A mới 194/974) + cùng crash ở
     phần flow. **Sửa ở Đợt B:** cập nhật setup của test cho xong
     onboarding trước khi go('practice').
  4. **2 crash parity thật (để Đợt B):** test_gd2_gd3_rest
     (`không thấy [data-skillread]`), test_listen_v108 (`không thấy
     [data-lhub='shadowSteps']`).
- FAIL thật: **47 file, 105 FAIL** (danh sách + dòng FAIL đầu mỗi
  file trong log gộp). Nặng nhất: p0_rule_sweep 11 (ㅎ RR, 63 lỗi),
  v202_rr_fix 8, v213_data 7, v273_tc_write 6, p0_canonical 5,
  v204 4, v293_vocab 4, numbers_v96 4, v242_barrons56 3,
  v267_practice 3, v264_tc_mock_ets 3 (P6 thiếu câu chèn — LỖI
  THẬT), v214_f_writing 3, v294_integration_c 3, v266_cross 3.
  Nhóm pin cũ theo nhãn "50 Viết" sai (sửa pin theo văn bản đúng):
  v170_ui_fix 2, v213_ui 1, v267_practice 3, v113_g1_groups 1,
  numbers_v96 4, home_clean_v84 1. test_v307_video_replace 1:
  oEmbed 403 video tc-w11 qVp_YiFzxTA (đã thành riêng tư — cần
  Linh quyết video thay). test_p0_new_content_gate 2: 7 điểm bắt
  buộc thiếu chữ viết. test_v285_lint_ipa_us 2: IPA Mỹ trong thẻ
  EN mới. v284_tc_fix 1 + v262_tc_grammar_full 1: explain
  ngắn/thiếu rule ở mục mới.
- **Kết luận run4:** harness đúng với 597/600 file; 16 crash còn
  lại gồm 13 lỗi harness đợt 4, 1 test cũ, 2 parity thật. FAIL=105
  toàn là FAIL thật của nội dung v308 + pin cũ để Đợt B xử lý.
  PR #7 vẫn chưa merge, chưa đụng main/ruleset.

### 9.5 Run5 — xong 02:46 20/12 (FAIL=111, crash=3, cổng provenance ĐẠT) → harness xong, sang Đợt B
- Run: https://github.com/emu2812/hoctieng/actions/runs/50570514239 —
  completed failure (~17 phút, 02:28–02:46 UTC), head `c19d0a47`
  (chunk 5, đã kiểm head_sha), 600 file, exit 0: 549, exit 1: 51,
  exit 2: 0. Log + artifact: `run-logs/50570514239/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + s1–s8; đủ 9 artifact).
  Đếm bằng awk toàn bộ log: 600 dòng `[n]`, FAIL=111, crash=3.
  Shard DONE khớp tổng gộp (600 file / 111 FAIL / 3 crash).
  Bundle PROVENANCE-BASE y hệt run4 (chunk 5 chỉ sửa run-shard.sh).
- Parity run4→run5: **586/600 khớp**; **13 crash→PASS** (sửa harness
  đợt 4 có hiệu lực 100%: 11 file ielts-push-check + rong_lua_art +
  test_gd3 (2,0)→(0,0)); **1 PASS→FAIL**: test_v113_s11_keyboard
  (0,0)→(1,6) — flaky, xem dưới; **0 FAIL→PASS**, 0 cùng exit khác
  fails. jsdom 0 lỗi, canvas module 0 lỗi; bước kiểm chứng canvas đạt
  cả 8 shard. games_polish_v105* PASS (0,0) cả 6 file.
- **test_v113_s11_keyboard (1,6) — FLAKY (test stub thiếu strokeText):**
  log có 3× `TypeError: ctx.strokeText is not a function` trong
  callback requestAnimationFrame của game Rồng Lửa — test tự stub ctx
  bằng `makeStubCtx()` (có `fillText`, không có `strokeText`); frame
  rAF ném lỗi, từ mục tiêu TP không được gán (tu trống) → 6 FAIL phụ
  thuộc. Bằng chứng flaky: log run3 và run4 CŨNG có đúng 3× TypeError
  y hệt nhưng tu TP được gán (run4: tu=온난화, 140/0). Bundle y hệt
  run4, chunk 5 không đụng canvas/test → không phải hồi quy harness.
  **Sửa ở Đợt B (test):** thêm `strokeText` vào `makeStubCtx()`.
- 3 crash còn lại toàn là crash thật đã biết (y hệt run4):
  test_gd2_gd3_rest, test_listen_v108, test_phase2_counts (test cũ,
  mockRun null — sửa setup ở Đợt B). **Harness đã sạch crash.**
- FAIL thật: **48 file, 111 FAIL**
  (`run-logs/50570514239/FAIL_LIST_DOT_B.md`). So với run4: 47 file cũ
  y nguyên số FAIL từng file + chỉ thêm v113_s11_keyboard 6 FAIL.
  Nặng nhất: p0_rule_sweep 11 (ㅎ RR, 63 lỗi), v202_rr_fix 8,
  v213_data 7, v273_tc_write 6, p0_canonical 5, v204 4, v293_vocab 4,
  numbers_v96 4, v242_barrons56 3, v267_practice 3, v264_tc_mock_ets 3
  (P6 thiếu câu chèn), v214_f_writing 3, v294_integration_c 3,
  v266_cross 3. Nhóm pin nhãn "50 Viết" sai: v170_ui_fix 2, v213_ui 1,
  v267_practice 3, v113_g1_groups 1, numbers_v96 4, home_clean_v84 1.
  **Lưu ý:** run5 chạy TRƯỚC khi thay video tc-w11 (Linh chọn
  0KlC00h5x98 lúc 10:47 20/12, thay trong bản nháp 10:54, chạy lại
  local đều 0 FAIL) — 1 FAIL của test_v307_video_replace trong run5
  (oEmbed 403) ĐÃ HẾT ở cây nháp hiện tại, Đợt B không cần xử lý lại.
- **Kết luận run5:** harness xong — 13/13 crash harness hết, 0 crash
  mới, provenance ĐẠT, canvas đạt 8/8 shard. Không cần run6 cho
  harness. FAIL=111 toàn là FAIL thật + pin cũ + 1 file flaky để Đợt B
  xử lý. PR #7 vẫn chưa merge, chưa đụng main/ruleset.

### 9.6 Run6 — xong 08:18:56 UTC 20/12 (FAIL=15, crash=0, provenance ĐẠT) → Đợt B sửa hết run5, 15 FAIL mới toàn là tác dụng phụ + 1 hồi quy thật
- Run: https://github.com/emu2812/hoctieng/actions/runs/50599467984 —
  completed failure (~17 phút, 08:01:52–08:18:56 UTC), head `88a075c8`
  (chunk 6, base c19d0a47, đã kiểm trong jobs.json), 600 file, exit 0: 588,
  exit 1: 12, exit 2: 0. Log + artifact: `run-logs/50599467984/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + s1–s8; đủ 9 artifact).
  Đếm bằng awk toàn bộ log: 600 dòng `[n]`, FAIL=15, crash=0.
  Shard DONE khớp tổng gộp (600 file / 15 FAIL / 0 crash).
  Bundle PROVENANCE-BASE `795a2f84…` với index 36fb07be + content-new
  0f0ee5c3 (cây Đợt B đã xác nhận). Canvas OK cả 8 shard.
- Parity run5→run6: **539/600 khớp**; **47 file FAIL run5 → PASS**
  (toàn bộ 111 FAIL run5 đã hết); **3 crash → PASS**; v113 flaky hết.
  test_v291_wave3_quyet (1,1)→(1,1) cùng số FAIL nhưng KHÁC assert
  (run5: B5 schedule pin — Đợt B đã sửa; run6: B6 T5_VOCAB md5 — mới).
  **11 file PASS→FAIL mới (14 FAIL) + FAIL mới của v291 = 12 file,
  15 FAIL, toàn bộ là MỚI trong run6.** Đợt B chạy lại local 0 FAIL trên
  48 file không bắt được vì các FAIL này nằm ở file ngoài 48 file đó
  (trừ v291) — bài học: chạy lại local theo file FAIL cũ không thay thế
  được suite đầy đủ.
- **Phân loại 15 FAIL** (chi tiết + dòng FAIL đầy đủ:
  `run-logs/50599467984/FAIL_LIST_RUN6.md`):
  - **A — pin theo dedup đúng (3):** v118, vocab_unified_v103,
    vocab_v108d — bộ TC v381 12→11 thẻ (G2 dedup xóa 1 thẻ trùng
    headword; từ riêng 6153 trước/sau bằng nhau). Cập nhật pin 12→11.
  - **B — pin theo sửa nét ZH có chủ ý (3):** v216 ×2 (竖提 50→54,
    bad: 长), v232 ×1 (ZH_STROKES 96 vs pin 92, thừa 长/怅/胀/账) —
    G6 đổi 4 chữ họ 长 theo GF 0023-2020. Cập nhật pin nếu verifier
    xác nhận đúng GF, ngược lại revert.
  - **C — pin/snapshot lệch + 1 hồi quy thật (8):** v196 ×1 — snapshot
    drift **16.803/76.541 dòng lệch từng dòng = 291 hunk Myers / 681
    dòng** (`scratch-v308/actions-suite/v196_myers.diff`; 3 dòng
    29/617/639 chỉ là 3 dòng đầu tiên — ĐÍNH CHÍNH số đếm cũ);
    verifier kiểm 291 hunk rồi mới regen. expand18 ×2 — (4) pin key
    Nghe 18→43 (đáp án không đổi; 43/43 do G6 L1 cắt 82 script đổi
    key); (6) pin TC_LISTEN vỡ do G2 interleave đổi thứ tự + G6 L1/L2.
    expand15 ×2 — 6 câu tranh dùng chung câu hỏi gốc (G6 L2) — cần
    quyết stem-exemption hay viết lại câu hỏi. **v254_tp ×1 — HỒI QUY
    THẬT duy nhất: G1/D1 xóa gạch nối RR của 7 thẻ TP ràng buộc,
    chỉ còn 1/8 ngoại lệ — khôi phục gạch nối sau khi verifier đối
    chiếu NIKL.** v290 ×1 — sym "r" cũ vs read "/ɹɪˈpɔːɹt/" đã đúng ɹ
    (cập nhật sym "r"→"ɹ"). v291 ×1 — T5_VOCAB md5 đổi (khối có 29 ký
    tự ɹ — khớp giả thuyết I1b; cập nhật pin sau khi verifier xác nhận
    diff chỉ là r→ɹ).
  - **D — cổng quy trình cũ (1):** p0_change_workflow — bảng đo
    measured-counts cũ, chạy lại --measure.
- **Kết luận run6:** Đợt B đã sửa hết 111 FAIL + 3 crash run5 (xác nhận
  trên toàn bộ suite). 15 FAIL mới toàn là tác dụng phụ của chính các
  sửa Đợt B + 1 hồi quy thật (v254_tp). Chưa đủ điều kiện đẩy — cần
  verifier độc lập kiểm các mục trên rồi Đợt C xử lý. PR #7 vẫn chưa
  merge, chưa đụng main/ruleset.
### 9.7 Run7 — xong 10:53:01 UTC 20/12 (FAIL=2, crash=0, provenance ĐẠT) → Đợt C + sandhi sửa hết run6, chỉ còn 2 FAIL nhỏ
- Run: https://github.com/emu2812/hoctieng/actions/runs/50614184201 —
  completed failure, ~17 phút (10:36:04–10:53:01 UTC), head `4ef7a028`
  (chunk 7, base 88a075c8, đã kiểm trong jobs.json + API run), 600 file,
  exit 0: 598, exit 1: 2, exit 2: 0. Log + artifact:
  `run-logs/50614184201/` (job-*.log, artifact-*.zip,
  extracted/combined-suite.log + shard-*.log + test_*.js.log, jobs.json,
  artifacts.json — đủ 9 artifact). Đếm bằng awk toàn bộ log: 600 dòng
  `[n]`, FAIL=2, crash=0. Shard DONE khớp tổng gộp (600 file / 2 FAIL /
  0 crash). Bundle PROVENANCE-BASE `c6ef6f71…` với index f6f6f70a +
  content-new 57a6ac5d (cây Đợt C + sandhi đã xác nhận). Canvas: 1×
  ctx.arcTo lỗi trong test_games_polish_v105.js (32/0) — đã có từ run6,
  stub thiếu arcTo, lỗi nuốt, 0 FAIL. PR #7: Kiem tra PR (4 cua) success;
  Xem truoc success.
- Parity run6→run7: **590/600 khớp**; **10 file FAIL run6 → PASS**
  (toàn bộ 15 FAIL run6 đã hết); **0 PASS→FAIL**.
- **Phân loại 2 FAIL** (chi tiết + dòng FAIL đầy đủ:
  `run-logs/50614184201/FAIL_LIST_RUN7.md`):
  - test_v196_sidebar_labels ×1 — snapshot drift 13 dòng (stripped
    53432–53487, 7 hunk), toàn bộ là 13 mục quiz sandhi Q1 (o 2→4 lựa
    chọn, a/why/speak giữ nguyên), 0 dòng lạ — kiểm chứng bằng chạy thật
    local với đúng strip chain của test (probe `/tmp/probe_v196_b.js`,
    vm thay jsdom do RAM local chỉ 285 MB); đối chiếu chéo diff backup
    sandhi cũng 13 dòng đổi tại chỗ. Vòng sau: kiểm diff rồi regen
    snapshot bằng V196_REGEN_EXPECTED=1.
  - test_p0_change_workflow ×1 — cổng quy trình, bảng đo measured-counts
    cũ (content-new.js + index.html đổi sau lần đo) — chạy lại --measure,
    không phải lỗi nội dung.
- Đợt C + sandhi đã PASS trên Actions: p0_rule_sweep 24/0, v201 0 FAIL,
  gd2 0 FAIL, v293 43/0, numbers 60/0.
- **Kết luận run7:** không còn hồi quy nào mới. Chỉ còn 2 FAIL nhỏ (1
  snapshot drift đã kiểm xong diff + 1 cổng quy trình) — sửa ở vòng nhỏ
  tiếp theo, rồi nên chạy run8 xác nhận cây cuối trước khi đẩy v308 qua
  PR (cache lên v313). PR #7 vẫn chưa merge, chưa đụng main/ruleset.

### 9.8 Run8 — xong 11:25:25 UTC 20/12 (FAIL=0, crash=0, provenance ĐẠT) → v308 đủ điều kiện đẩy
- Run: https://github.com/emu2812/hoctieng/actions/runs/50617470431 —
  completed success, ~15 phút (11:10:18–11:25:25 UTC, tức 18:10:18–18:25:25+07),
  head `68ec1d01` (chunk 8, base 4ef7a028, đã kiểm trong jobs.json + API run),
  600 file, exit 0: 600, exit 1: 0, exit 2: 0. Log + artifact:
  `run-logs/50617470431/` (job-*.log, artifact-*.zip,
  extracted/combined-suite.log + shard-*.log + test_*.js.log, jobs.json,
  artifacts.json — đủ 9 artifact). Đếm bằng awk toàn bộ log: 600 dòng
  `[n]`, 600× exit=0, 600× fails=0, 0 dòng FAIL. Shard DONE khớp tổng gộp
  (600 file / 0 FAIL / 0 crash). Bundle PROVENANCE-BASE `c6ef6f71…` với
  index f6f6f70a + content-new 57a6ac5d (giống hệt run7 — nội dung web
  không đổi từ Đợt C + sandhi). Canvas: 1× ctx.arcTo lỗi trong
  test_games_polish_v105.js (32/0) — đã có từ run6, stub thiếu arcTo, lỗi
  nuốt, 0 FAIL. PR #7 trên head mới: Kiem tra PR (4 cua) run 50617470411
  completed success; Xem truoc run 50617470424 completed success.
- Parity run7→run8: **598/600 khớp**; chỉ 2 file khác nhau, đúng 2 file đã
  sửa ở vòng nhỏ sau run7 — cả hai (1,1)→(0,0) (test_v196_sidebar_labels,
  test_p0_change_workflow); **0 PASS→FAIL, 0 hồi quy mới**.
- Vòng sửa file chuẩn trước run8 đã vào cây này (chunk 8, delta 7 file):
  expected_counts_v308.json tc_distinct_words 6153→6225, vocab_cards.tc
  6497→6226, tc_dup 340/344→1/1 (chỉ còn "stack" danh/động trùng); p0 audit
  local TONG 7/7/0, drifted-positions=0.
- **Kết luận run8: v308 đủ điều kiện đẩy qua PR #7 (cache lên v313).**
  Mục mở đã biết (không chặn đẩy): `data/` JSON cũ từ v305 (tách lại trước
  lần Đăng quản lý đầu tiên), Q1 bulk grammar hoãn sang v309, 12 item L2
  chờ Linh quyết (không chặn v308).

## 10. Tương thích với khung test JSON (Linh 06:51 20/12)
- Shard runner chỉ chạy `node <file>` — test đọc JSON trực tiếp chạy y hệt,
  càng nhanh/càng nhẹ RAM. Không cần sửa workflow/runner khi đổi khung.
- Sau khi đổi khung xong: chạy lại `generate-shards.py` (thời lượng mới) rồi
  đẩy shard list mới kèm nhánh bản (không cần sửa workflow).
