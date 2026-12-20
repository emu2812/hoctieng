# AGENT_v308_ACTIONS_SUITE_STATUS.md — Chuyển bộ kiểm tra đầy đủ lên GitHub Actions

Người làm: agent Actions-suite v308 (subagent). Bắt đầu: 20/12/2026 ~06:50.
Quyết của Linh 06:48 20/12: làm cả hai — (1) cổng nhẹ trước, (2) rồi chuyển bộ đầy đủ lên GitHub.
Quyết bổ sung của Linh 06:51 20/12 (ghi vào MEMORY.md): sửa khung kiểm tra theo JSON —
test chỉ kiểm dữ liệu thì đọc thẳng JSON (đã tách từ 18/12), không nạp file 22 MB;
chỉ test kiểm hành vi hiển thị mới cần nạp đủ. (Phần sửa khung JSON là luồng riêng;
thiết kế Actions dưới đây tương thích: shard runner chỉ chạy `node <file>`, test JSON
chạy y hệt, càng nhanh/càng nhẹ RAM.)

## 0. Đã đọc
- QUY_TRINH_THEM_SUA.md §0–§2 + AGENT_v308_FINAL_SUITE_STATUS.md (runner §12, 601 file,
  suite dừng 01:04 do RAM guard, RAM hiện ~177 MB).
- QUY_TAC_DUNG.md [QT-38], [QT-40].
- Workflow hiện có trong repo (qua PAT helper): kiem-tra.yml (4 cửa + job suite-day-du
  theo nhãn kiem-day-du, chạy run-full-suite.sh trên output build — GĐ1), xem-truoc.yml,
  dang.yml. KHÔNG sửa 3 file này, KHÔNG sửa ruleset, KHÔNG thêm check bắt buộc.
- run-full-suite.sh (.github/scripts/ci/): trạng thái GĐ1 — tests/ CHƯA có trong repo,
  exit 2 nếu thiếu; staging riêng; export PROBE_BASE/TP_DIR/... về staging; heap 4096,
  riêng test_v267_practice.js 5632, timeout 300s.

## 1. Khảo sát thật trên cây nháp (đo bằng lệnh, không đoán)
- Tổng file test: **601** (`ls test_*.js`), tổng **11.460 KB** (~11 MB).
- Runtime: index.html 3,2 MB + content.js 2,2 MB + content-new.js 27 MB + sw.js 44 KB
  + config.js 4 KB + g71_*.js ~0,3 MB ≈ 33 MB.
- node local **v24.22.1**; jsdom local **30.1.3** (node_modules 26 MB, 30 gói);
  canvas local **3.2.3**. Workflow CI hiện dùng node 20 — Actions-suite dùng node **24**
  để khớp máy local (lý do ghi trong SUITE_ACTIONS.md).
- Thời lượng từng file (đo từ mtime log run2, 456 file chạy thật): tổng **134,8 phút**,
  trung bình 17,7s, trung vị 9,8s, p90 40s; chậm nhất test_v267_practice.js 283s,
  test_kd_zh_tc.js 165s, test_v291_wave3_s2.js 111s, test_v124_mirror_w2v.js 107s,
  test_v174_s3_n7.js 106s; 19 file > 60s, 2 file > 120s. 144 file còn lại (resume-bỏ
  qua trong run2) ước 10s/file → tổng bộ ≈ **160 phút** chạy tuần tự.
- Đường dẫn trong test (đếm bằng grep, đã kiểm mẫu bằng mắt):
  - **591/601 file hardcode `/home/hatch/workspace/...`** (BASE hoặc DIR tuyệt đối).
    → BẮT BUỘC symlink `/home/hatch/workspace/ielts-rebuild` → staging trên runner.
  - 48 file dùng PROBE_BASE, 1 dùng V273_DIR, 2 file DIR=`__dirname`
    (test_v216_face_fill.js, test_v273_tc_write.js — đọc index/content/g71 qua
    `__dirname` → BẮT BUỘC staging: test phải nằm cùng thư mục với file runtime).
  - 46 file đọc file scratch (83 lượt đọc không try/catch) — 44 đường dẫn riêng;
    dữ liệu scratch cần thiết ≈ **1,8 MB**.
  - 7–12 file đọc file backup (sw.js/content.js/content-new.js/g71 cũ) — cần thiết
    ≈ **40 MB** (4 file content-new.js cũ 8–9 MB mỗi file). Các backup
    backup-dan-xen-20261101, backup-expand19-pre-20261031,
    backup-expand18-pre-20261031 KHÔNG còn trên đĩa — test đọc chúng FAIL cả
    ở local (vd test_dan_xen_20261101.js exit=1 fails=9 trong run2) → parity:
    Actions FAIL y hệt local, không phải lỗi CI.
  - **1 file local-only: test_pronounce_v5.js** — import mã Edge Function từ cây
    cũ `english-web-standalone/supabase/functions/pronounce/index.ts` (không có
    trong repo, không bao giờ đưa vào repo) → LOẠI khỏi shard Actions, ghi rõ lý
    do. CI chạy **600/601** file.
  - 0 file dùng `fetch(`; 1 file dùng `https.get` (oEmbed YouTube — mạng Actions có
    sẵn, chạy được); 0 file tải model pronunciada; 4 file mock Supabase
    (example.supabase.co, session giả — không gọi mạng thật); 0 file cần thư mục
    tools ngoài NODE_PATH; nhắc `english-web-standalone` ở 38 file đều là
    comment/lịch sử, KHÔNG nạp thật (trừ test_pronounce_v5.js).
  - File JSON ở gốc cây mà test P0 đọc (p0_*.json, bang_kiem_version.json, …):
    gói kèm theo nhánh (liệt kê bởi script đóng gói, xem §3).
- RAM máy local lúc làm: **177 MB** trống → CẤM chạy node nặng trên máy local
  (chỉ chạy script Python/đếm nhẹ + actionlint, là binary Go nhẹ).

## 2. Quyết định thiết kế (ghi đầy đủ trong tests/SUITE_ACTIONS.md)
- [ ] 2.1 Test đi kèm nhánh bản: `tests/` ở gốc repo (đúng kế hoạch GĐ1 —
      run-full-suite.sh đã chờ `tests/`), chứa test_*.js + shards + SUITE_ACTIONS.md.
      Runner + workflow KHÔNG nằm trong tests/ (xem 2.2).
- [ ] 2.2 Workflow mới `.github/workflows/suite-day-du.yml` (không đụng kiem-tra.yml):
      matrix 8 shard song song, `fail-fast: false`, timeout 60 phút/job, chạy khi
      PR (có paths filter) + workflow_dispatch (chọn shard/all/trial). Chỉ tham
      khảo, KHÔNG phải check bắt buộc.
- [ ] 2.3 Shard runner `.github/scripts/ci/run-shard.sh`: staging riêng (copy runtime
      + TOÀN BỘ test + scratch/backup cần thiết), symlink /home/hatch, export env
      PROBE_BASE/TP_DIR/… về staging, heap 4096 (5632 cho v267_practice),
      timeout 180/300s, provenance bundle như runner local, tóm tắt awk như §2.2.
- [ ] 2.4 Chia shard: 8 shard, cân bằng theo thời lượng đo thật (greedy), file
      canvas (10 file) dồn vào shard 8 (chỉ shard 8 cài canvas), test_pronounce_v5.js
      loại khỏi danh sách (local-only).
- [ ] 2.5 Dữ liệu scratch + backup đi kèm nhánh ở đúng đường dẫn tương đối gốc
      (scratch-*/…, backup-*/…) để đường dẫn DIR/BASE trong test không đổi.
- [ ] 2.6 node_modules KHÔNG commit: workflow `npm install jsdom@30.1.3` (+ canvas
      3.2.3 ở shard 8, kèm apt libs). Lệch với run-full-suite.sh (chờ
      tests/node_modules) — ghi lý do trong SUITE_ACTIONS.md.
- [ ] 2.7 Job aggregate (sau shard): gộp log, chạy cổng provenance
      (test_p0_provenance_gate.js --suite-log), in TONG gộp.

## 3. Việc làm (theo thứ tự)
- [x] 3.1 Script sinh shard `tests/shards/generate-shards.py` + `durations-v308.json`
      + 8 file `shard-N.txt` — XONG 20/12: 8 shard, mỗi shard ước 20,0 phút,
      600 file (71–83 file/shard), tổng 159,9 phút; canvas dồn shard 8.
      (Thời lượng đo lại đúng phương pháp run2: mtime log liên tiếp của file
      chạy thật, loại file resume-skip + khoảng >300s = thời gian chết;
      khớp số liệu tóm tắt: tổng 135,9 phút, p90 40s, v267 283,1s.)
- [x] 3.2 `run-shard.sh` + `aggregate-suite.sh` + `suite-day-du.yml` +
      `SUITE_ACTIONS.md` — XONG 20/12 (trong `scratch-v308/actions-suite/`).
      Runner: stage cố định /tmp/hoctieng-stage, symlink /home/hatch,
      env như run-full-suite.sh, RAM guard 2000 MB, heap 4096/5632,
      provenance y hệt runner local. Workflow: matrix 8 shard, timeout 60',
      PR paths-filter + dispatch (shard 1-8/trial/trial-parity/all),
      informational (không required check). Aggregate: gộp log + cổng
      provenance, chấp nhận đúng 1 ngoại lệ (thiếu PROVENANCE của
      test_pronounce_v5.js — local-only).
- [x] 3.3 actionlint 1.7.12 validate YAML — XONG 20/12: **0 lỗi**;
      `bash -n` cả 2 script OK.
- [x] 3.4 Script đóng gói `package-suite-branch.py` — XONG 20/12. Quét test
      bằng scanner hiểu string/comment (không dùng regex thô — regex đã từng
      nuốt nhầm block comment khổng lồ ở test_v189). Package TRIAL: 37 file,
      56,0 MB, **0 tham chiếu thiếu** (REPORT.txt). Quyết định ghi trong
      SUITE_ACTIONS.md: test_pronounce_v5.js vẫn đóng gói trong tests/ (cổng
      cần allowlist) nhưng shard không chạy nó; backup đã xóa khỏi đĩa thì
      FAIL y hệt local (parity, không bịa file).
- [x] 3.5 Nhánh thử `trial/suite-actions` — tạo từ main `7f293990` (PAT OK);
      push thử chunk 0: 37 file / 56,0 MB, commit `dd652689` — XONG 20/12.
      **Dispatch qua PAT BỊ 403** (`Resource not accessible by personal
      access token` — PAT `muse-hoctieng-migration` có Contents/Workflows/PR
      nhưng THIẾU quyền **Actions**; thêm quyền này chỉ Linh làm được trên
      trang token, hoặc parent dispatch bằng browser). Vì workflow_dispatch
      bị chặn nên đổi cách thử: **đẩy FULL package + mở PR** (PR trigger là
      đường chạy chính của bản thật, chứng minh được nhiều hơn dispatch).
- [x] 3.5b Đóng gói FULL — XONG 20/12 (sau 3 vòng sửa, đều ghi trong
      `package-suite-branch.py`):
      - Vòng 1: copytree nguyên thư mục → package phồng **14 GB**
        (scratch-v308 riêng log suite đã 10 GB) — VM restart giữa chừng;
        đã xóa, sửa thành **không bao giờ copy nguyên thư mục**.
      - Vòng 2: thiếu file do (a) literal "/backup-..." trong check-name
        bị hiểu nhầm thành đường dẫn (đã lọc literal có khoảng trắng/chữ
        có dấu + thử cả 2 gốc DIR/WS, chỉ giữ đường dẫn có thật);
        (b) backup nằm TRONG cây nháp (đã kiểm sai chỗ ở vòng 1, tưởng đã
        xóa — backup-expand18/dan-xen/expand19 đều còn, trong
        `ielts-rebuild/backup-*/`); (c) `readdirSync(dir)+filter` đọc file
        theo listing lúc chạy (scratch-v243/cards243_*.json — 25 file) —
        đã thêm quét readdirSync+filter; (d) `loadWindow(BAK)` đọc qua biến
        dir (không quét tĩnh được) — đã thêm copy file runtime của thư mục
        backup/v214/v215 mà test đặt tên const; (e) `process.env.PROBE_BASE`
        trong biểu thức đường dẫn — đã thay bằng `__DRAFT__`.
      - Package FULL cuối: **903 file, 241,1 MB** (601 test + 121 file
        patch/status cho cổng change-workflow + runtime + backup/scratch/
        v214/v215/JSON). Chỉ còn **3 ghi chú parity thật** trong REPORT.txt:
        g71_dau_bai.js + test_card_battle_v85.js (cố tình gỡ — test_v116
        kiểm chúng KHÔNG tồn tại) và đường dẫn kép
        `ielts-rebuild/ielts-rebuild/content.js` (test_v270 tự guard bằng
        existsSync). Còn lại chỉ là note "thư mục chỉ liệt kê, không copy".
- [x] 3.5c Đẩy FULL package lên `trial/suite-actions` — XONG 20/12:
      commit `369f698c` (903 blob, 241 MB, ~3,7 phút; cây nhánh 4.437 entry /
      4.360 blob — đã kiểm bằng `tree-count`).
- [x] 3.5d Mở PR thử **#7** — XONG 20/12:
      https://github.com/emu2812/hoctieng/pull/7
      (`[TRIAL — KHÔNG MERGE] Suite Actions v308...`, head `369f698c`).
      PR kích hoạt cả 3 workflow: **Suite đầy đủ (chia shard)**
      run **50559410897** — https://github.com/emu2812/hoctieng/actions/runs/50559410897
      (đang chạy; setup ĐÃ success, cả 8 shard đang in_progress),
      Kiem tra PR (4 cua) run 50559410725, Xem truoc run 50559410791
      (2 run này là tác dụng phụ bình thường của PR — không phải mục tiêu
      thử; xem-truoc sẽ deploy preview của nhánh thử sang repo preview).
      Kỳ vọng: shard đỏ vì suite v308 còn ~735 FAIL thật (run2 local) —
      chứng minh bằng **parity** từng file với log local run2.
- [x] 3.5e Run1 xong 00:44 20/12 (~15 phút) → tải log + artifact đủ
      (fetch-run-logs.py mới, lưu `run-logs/50559410897/`) → so parity
      với run2 local → **PHÁT HIỆN 3 LỖI HARNESS** (xem §5).
- [x] 3.5f Sửa harness (20/12): workflow shard 8 (một lệnh cài jsdom+canvas
      + approve/rebuild canvas), run-shard.sh (copy hết *.js/*.txt gốc vào
      stage; symlink backup/v214/v215 vào cả 3 chỗ /home/hatch + stage +
      /tmp), aggregate + run-shard định nghĩa crash (exit != 0 & fails = 0),
      packager nhận mọi const đường dẫn tuyệt đối (thêm backup-v204-pre +
      10 thư mục backup gốc workspace; package 903 file/241 MB →
      1.361 file/379 MB). Validate: bash -n OK, actionlint OK.
      Đẩy delta 464 file (chunk 2, state-dir cũ — chunk 1 đã "done" nên
      push-chunk bỏ qua, phải làm manifest-delta-run2.txt so blob SHA).
- [x] 3.5g Push chunk 2 XONG 20/12: commit `0f0de5ac` (464 file, ~1,7 phút).
      PR #7 chạy lại tự động — **run2 Suite: 50562006700**
      https://github.com/emu2812/hoctieng/actions/runs/50562006700
      (in_progress; watcher nền poll 3 phút/lần, tối đa 70 phút).
      Lưu ý phụ: run1 "Kiem tra PR (4 cua)" success, "Xem truoc" success.
- [ ] 3.5h Chờ run2 xong → tải log + so parity run1-vs-run2 (file đã đúng
      ở run1 phải y hệt) → ghi kết quả §5.
- [ ] 3.6 Báo cáo cuối cho parent (link run/PR, kết quả, còn thiếu gì).

## 5. Kết quả chạy thử (ghi khi có)
- Nhánh thử: https://github.com/emu2812/hoctieng/tree/trial/suite-actions
  (commit full `369f698c`; commit run2 sẽ ghi sau khi push chunk 2 xong).
- PR thử #7: https://github.com/emu2812/hoctieng/pull/7
- **Run1** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50559410897
  — completed failure, ~15 phút, 600 file, **FAIL=109, crash(thật)~108**,
  cổng provenance **ĐẠT** (chỉ thiếu PROVENANCE test_pronounce_v5.js —
  ngoại lệ đã ghi nhận), setup success, artifact đủ 9.
  Log + artifact đã tải về `scratch-v308/actions-suite/run-logs/50559410897/`
  (job-*.log, artifact-*.zip, combined-suite.log).
- Parity run1 vs local run2 (457 file, baseline cũ 19/12): **239/456 khớp
  (exit,fails)** — 76 PASS local→NONZERO Actions, 64 FAIL local→PASS Actions,
  76 cùng exit khác fails. Nguyên nhân đã xác định (không phải do nội dung):
  1. **Shard 8 mất jsdom** (79/83 file crash): `npm install canvas` riêng
     gỡ 36 gói jsdom ("added 37 packages, and removed 36 packages").
  2. **Stage thiếu file**: track5-pic.js (7 ENOENT), hsk6_unique_words.txt (2).
  3. **Backup không thấy ở 3 dạng đường dẫn**: /tmp/backup-v274-pre (22,
     `__dirname/../../backup-v274-pre` từ scratch-v230/batch230.js),
     backup-expand18 trong stage (2), backup-v204-pre (3, const BACKUP
     tuyệt đối packager không nhận).
  4. **Định nghĩa crash sai**: đếm file thiếu dòng TONG (373) gồm cả file PASS.
  - 64 file FAIL local→PASS Actions là **đúng** (nội dung đóng gói mới hơn
    run2: fix nhãn "50 Viết" + pin triage; run2 chỉ là baseline cũ).
  - Dispatch qua PAT: **403** (thiếu quyền Actions trên PAT — xem §3.5).
- (Kết quả run2 chưa có — chờ push chunk 2 + PR chạy lại.)

## 4. CẤM
- Đẩy lên main; sửa ruleset; thêm check bắt buộc; đụng 4 cửa kiểm hiện có;
  viết chuỗi "Wav2Vec2" vào file nào; chạy node nặng trên máy local khi RAM < 1 GB.
