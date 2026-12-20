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

### 9.2 Run2 — đang chờ (sau khi sửa §9.1)
- Đẩy lại nhánh thử (chỉ file đổi + backup mới), PR #7 chạy lại tự động.
- Kỳ vọng: hết crash jsdom/ENOENT; FAIL còn lại là FAIL thật của nội dung
  v308 (Đợt B xử lý); các file đã đúng ở run1 không đổi kết quả.

## 10. Tương thích với khung test JSON (Linh 06:51 20/12)
- Shard runner chỉ chạy `node <file>` — test đọc JSON trực tiếp chạy y hệt,
  càng nhanh/càng nhẹ RAM. Không cần sửa workflow/runner khi đổi khung.
- Sau khi đổi khung xong: chạy lại `generate-shards.py` (thời lượng mới) rồi
  đẩy shard list mới kèm nhánh bản (không cần sửa workflow).
