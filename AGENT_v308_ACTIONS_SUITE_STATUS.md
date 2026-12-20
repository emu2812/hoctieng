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
- [x] 3.5h Run2 xong 01:11 20/12 (~16 phút) → tải log + so parity
      run1-vs-run2 → **499/600 khớp**; 82 file crash run1→PASS run2,
      11 crash→FAIL thật, 0 file PASS→LOI. Còn 66 crash (đều đã crash ở
      run1) + 2 lỗi ctx canvas ở shard 3/5 + 11 ENOENT (xem §5).
- [x] 3.5i Sửa harness đợt 2 (20/12): packager theo require-chain (2 lớp,
      __dirname riêng từng helper — bắt content-new.js.pre-v230 của
      batch230.js) + loader-template (loadJSON/loadH4/loadV272 — bắt
      dump_tp1_live.json, mockread_*.checked.json) + path.join ở mọi chỗ
      (bắt backup-v189..v199-pre, scratch-v222..v232 content-new.js.pre-*)
      + bare-const + const path.join + __dirname→__DIRNAME__; 3b chỉ copy
      file runtime (backup-v114-pre 414→11 file); run-shard.sh copy *.md,
      content-new.js.pre-*, sach86-work/, assets/ vào stage + symlink
      /tmp/ielts-rebuild; workflow cài jsdom+canvas trên MỌI shard (bỏ
      điều kiện shard 8, bỏ CANVAS_FILES). Package 1.009 file / 650 MB
      (tăng do snapshot content-new.js các bản cũ mà test đối chiếu thật).
      REPORT chỉ còn 3 ghi chú parity thật.
- [x] 3.5j Push chunk 3 XONG 20/12: commit `8d91c4d2` (61 file, ~1,7 phút).
      PR #7 chạy lại tự động — **run3 Suite: 50564142779**
      https://github.com/emu2812/hoctieng/actions/runs/50564142779
      (in_progress; watcher nền poll 3 phút/lần, tối đa 70 phút).
- [x] 3.5k Run3 xong 01:37 20/12 (~18 phút) → tải log + so parity
      run2-vs-run3 → **527/600 khớp**; 41 crash→PASS, 22 FAIL→PASS,
      7 crash→FAIL thật, 3 cùng exit khác fails, **0 file PASS→LOI**.
      Còn 19 crash (xem §5). Sửa harness đợt 3 (§3.5l) → push chunk 4.
- [x] 3.5l Sửa harness đợt 3 (20/12): packager — (1) env-fallback
      `X = process.env.ANY || "literal"` cho mọi tên (ORIG của
      test_v215_b: PROBE_ORIG không nằm trong danh sách thay thế của
      scan_test nên literal bị mất → backup-v215-pre/content-new.js sot);
      (2) resolve() normpath (path `DIR/../backup-v87-pre/index.html`
      sinh rel `../backup-...` roi khoi package); (3) require-chain them
      chinh file helper vao found (strip_v268.js — test_v201 crash vi
      stage khong co file nay); (4) nhanh WS mo rong: moi file test thuc
      su tham chieu deu duoc copy (ielts-push-check/*, chat-report-
      function.ts, rong-lua-art/*.png — truoc day chi backup/v214/v215);
      (5) pass ten file tran + thu muc da biet (path.join(SRC_ART,
      e.src) — ten PNG chi co trong bang EXPECT). run-shard.sh copy
      *.ts vao stage. Workflow: `npm init -y` truoc khi approve (run3
      phat hien approve+rebuild chet am tham vi thieu package.json —
      `|| true` nuot loi → canvas khong co binding native → 2 file ctx
      crash), bo `|| true`, them buoc kiem chung canvas that (node
      require('canvas') + strokeText/arcTo) chet lon neu hong. Package
      1.105 file / 708 MB; 6/6 file thieu o run3 da co trong manifest.
      Validate: bash -n OK, actionlint OK, py OK.
- [x] 3.5m Push chunk 4 XONG 20/12: commit `f34276d1` (delta 99 file,
      60,3 MB — chu yeu PNG rong-lua-art + snapshot ielts-push-check +
      backup-v215-pre). PR #7 chạy lại tự động — **run4 Suite:
      50566668399** https://github.com/emu2812/hoctieng/actions/runs/50566668399
      (in_progress; watcher nền poll 3 phút/lần, tối đa 70 phút).
- [x] 3.5n Run4 xong 02:03 20/12 (~17 phút) → tải log + so parity
      run3-vs-run4 → **597/600 khớp**; 2 crash→PASS (v87, v215_b),
      1 crash→FAIL thật (v201, 1 FAIL), **0 file PASS→LOI**,
      0 FAIL→PASS, 0 cùng exit khác fails. Kết quả: **600 file,
      FAIL=105, crash=16**, cổng provenance **ĐẠT**. Xem §5 (Run4).
      Còn 16 crash — nguyên nhân đã xác định hết, xem §5.
      Sửa harness đợt 3 chỉ có hiệu lực 1 phần: packager đã gồm đủ
      file nhưng run-shard.sh chưa đưa đường tuyệt đối ra runner
      (xem §5 Run4) → sửa đợt 4 cho parent quyết.
- [ ] 3.5o Sửa harness đợt 4 (20/12, bắt đầu ~09:30+07) — run-shard.sh:
      (1) thêm `ielts-push-check` + `rong-lua-art` vào vòng symlink 3 chỗ
      (như backup-*); (2) copy `*.sql` ở gốc checkout vào stage.
      Validate: `bash -n` OK; diff với bản nhánh đúng 4 chỗ sửa.
      **Đính chính chẩn đoán run4 về chat_reports.sql:** packager KHÔNG
      thiếu file này — chạy `scan_test(test_gd3.js)` trực tiếp tìm được
      (rule 1, `fs.readFileSync(BASE + "/ielts-rebuild/chat_reports.sql")`),
      chunk 1 đã đẩy nó (blobs chunk-1.json có `chat_reports.sql`),
      nhánh f34276d1 có file (API contents 200). Crash R7 ở run4 chỉ vì
      run-shard.sh không copy `*.sql` vào stage → chỉ sửa run-shard.sh,
      KHÔNG thêm rule packager (tránh code thừa; kiểm chứng lại bằng
      manifest gói mới phải chứa chat_reports.sql).
- [x] 3.5o Sửa harness đợt 4 (20/12, bắt đầu ~09:30+07) — run-shard.sh:
      (1) thêm `ielts-push-check` + `rong-lua-art` vào vòng symlink 3 chỗ
      (như backup-*); (2) copy `*.sql` ở gốc checkout vào stage.
      Validate: `bash -n` OK; diff với bản nhánh đúng 4 chỗ sửa.
      **Đính chính chẩn đoán run4 về chat_reports.sql:** packager KHÔNG
      thiếu file này — chạy `scan_test(test_gd3.js)` trực tiếp tìm được
      (rule 1, `fs.readFileSync(BASE + "/ielts-rebuild/chat_reports.sql")`),
      chunk 1 đã đẩy nó (blobs chunk-1.json có `chat_reports.sql`),
      nhánh f34276d1 có file (API contents 200). Crash R7 ở run4 chỉ vì
      run-shard.sh không copy `*.sql` vào stage → chỉ sửa run-shard.sh,
      KHÔNG thêm rule packager (tránh code thừa; kiểm chứng lại bằng
      manifest gói mới phải chứa chat_reports.sql).
      Đóng gói lại 09:3x 20/12: **1.105 file / 739,2 MB**, manifest chứa
      đủ chat_reports.sql + 11 file ielts-push-check + 9 file rong-lua-art
      + run-shard.sh mới; chỉ còn 3 ghi chú parity đã biết trong REPORT.
      Delta run5 (make-delta-manifest.py, so blob SHA với f34276d1):
      **đúng 4 file** (run-shard.sh, AGENT_v308_ACTIONS_SUITE_STATUS.md,
      AGENT_v308_FINAL_SUITE_STATUS.md, tests/SUITE_ACTIONS.md).
      **Push chunk 5 XONG: commit `c19d0a47`** (4 file, 4 blob, base
      f34276d1). PR #7 chạy lại tự động — **run5 Suite** đang chờ xuất
      hiện; watcher `watch-run5.py` (log `watch_run5.log` trong
      scratch-v308/actions-suite/, KHÔNG /tmp) poll 3 phút/lần, tối đa
      70 phút.
      **Run5 XONG 02:46 UTC 20/12 (09:46+07): 600 file, FAIL=111, crash=3** —
      13 crash harness đợt 4 HẾT (12 đường tuyệt đối + test_gd3 exit 2→0);
      chỉ còn 3 crash thật (gd2_gd3_rest, listen_v108, phase2_counts).
      1 PASS→FAIL mới: test_v113_s11_keyboard (1,6) — flaky, stub ctx
      thiếu strokeText (xem §5 Run5). Parity run4→run5: 586/600.
- [x] 3.5p Phân tích run5 (20/12 ~10:00+07): tải log 50570514239, đếm
      đầy đủ bằng awk toàn bộ log, so parity run4→run5 từng file,
      cập nhật FAIL_LIST_DOT_B.md (48 file, 111 FAIL) + §5 Run5 +
      SUITE_ACTIONS.md §9.5. Xem §5 (Run5).
- [x] 3.5q Chạy run6 xác nhận toàn bộ sau Đợt B (20/12, bắt đầu ~15:00+07):
      md5 5 file cuối Đợt B đã khớp (index 36fb07be, content-new 0f0ee5c3)
      → đóng gói lại → delta so c19d0a47 → push chunk 6 → watcher run6
      (log trong workspace, không /tmp) → tải log + đếm đủ bằng awk +
      parity run5→run6 → ghi §5 Run6 + SUITE_ACTIONS.md §9.6.
      Đóng gói 15:01 20/12: package 1.106 file / 741,4 MB, delta run6
      (so c19d0a47): **91 file** (index.html, content-new.js, test Đợt B,
      pronunciada-targets/vocab, p0 jsons, s1_expected_order).
      **Push chunk 6 XONG: commit `88a075c8`** (91 file, 91 blob, base
      c19d0a47). PR #7 chạy lại tự động — run6 Suite đang chờ xuất hiện;
      watcher `watch-run6.py` (log `watch_run6.log` trong
      scratch-v308/actions-suite/, KHÔNG /tmp) poll 3 phút/lần, tối đa
      70 phút. **Run6 đã xuất hiện: 50599467984** (queued, poll 1).
      **Run6 XONG 08:18:56 UTC 20/12 (15:18:56+07), ~17 phút: 600 file,
      FAIL=15, crash=0** — toàn bộ 111 FAIL + 3 crash run5 đã hết;
      15 FAIL mới trên 12 file (11 file PASS→FAIL + v291 đổi assert),
      chỉ 1 hồi quy thật (v254_tp: G1/D1 xóa gạch nối RR 7 thẻ TP —
      khôi phục); còn lại là pin/snapshot lệch do thay đổi Đợt B
      (dedup 12→11, nét 长, Myers v196 291 hunk, expand18/15, v290/v291)
      + 1 cổng quy trình cũ (p0_change_workflow — chạy lại --measure).
      Parity run5→run6: 539/600. Xem §5 (Run6) + FAIL_LIST_RUN6.md.
      **ĐÍNH CHÍNH:** v196 không phải "3 dòng lệch" — tổng lệch từng
      dòng là 16.803/76.541 (291 hunk Myers / 681 dòng); 3 dòng 29/617/639
      chỉ là 3 dòng đầu tiên trong extra của test.
- [x] 3.5r Chạy run7 xác nhận toàn bộ sau Đợt C + sandhi (20/12, bắt đầu ~17:35+07):
      md5 5 file cuối Đợt C + sandhi đã khớp (index f6f6f70a, content-new 57a6ac5d)
      → đóng gói lại → delta so 88a075c8 → push chunk 7 → watcher run7
      (log trong workspace, không /tmp) → tải log + đếm đủ bằng awk +
      parity run6→run7 → ghi §5 Run7 + SUITE_ACTIONS.md §9.7.
      Đóng gói 17:35 20/12: package 1.108 file / 743,0 MB, delta run7
      (so 88a075c8): **65 file** (index.html, content-new.js — sandhi 26 dòng
      quiz đổi tại chỗ, pronunciada-vocab-en/tc, p0 jsons, test Đợt C +
      verifier, v196_expected_cur_v274.txt, scratch-v291/t5_pre.md5).
      **Push chunk 7 XONG: commit `4ef7a028`** (65 file, 65 blob, base
      88a075c8). PR #7 chạy lại tự động — run7 Suite đang chờ xuất hiện;
      watcher `watch-run7.py` (log `watch_run7.log` trong
      scratch-v308/actions-suite/, KHÔNG /tmp) poll 3 phút/lần, tối đa
      70 phút. **Run7 đã xuất hiện: 50614184201** (in_progress, poll 2).
      **Run7 XONG 10:53:01 UTC 20/12 (17:53:01+07), ~17 phút: 600 file,
      FAIL=2, crash=0** — toàn bộ 15 FAIL run6 đã hết, 0 PASS→FAIL;
      2 FAIL mới: v196 snapshot drift 13 dòng sandhi + p0_change_workflow
      bảng đo cũ (chạy lại --measure). Parity run6→run7: 590/600.
      Xem §5 (Run7) + FAIL_LIST_RUN7.md.
- [x] 3.5s Vòng sửa nhỏ sau run7 — 2 FAIL còn lại (20/12, ~18:00+07):
      md5 5 file khớp baseline run7 trước khi làm (index f6f6f70a,
      content-new 57a6ac5d). (1) v196: kiểm diff thật bằng probe
      /tmp/probe_v196_b.js (strip chain của test, vm) — diff stripped
      cur vs snapshot đúng 26 dòng = 13 cặp quiz sandhi Q1 (o 2→4,
      2 lựa chọn đầu giữ nguyên, a/why/speak giữ nguyên, 0 dòng lạ,
      không có 축하); đối chiếu diff that backup sandhi cũng đúng
      13 dòng đổi tại chỗ — đủ điều kiện regen. Regen bằng
      V196_REGEN_EXPECTED=1: snapshot mới sha256 81b1e116…
      (cũ b838e0c0…), 76.541 dòng, byte-identical với stripped cur đã
      kiểm; ghi SUA vào test_v196_sidebar_labels.js theo tiền lệ;
      chạy lại bình thường 36/0. (2) p0: chạy lại --measure trên
      cây hiện tại (vocab_cards.tc đo thật 6226); audit FAIL 1
      (registry 6154 vs đo thật 6226 — do C2 thêm 72 thẻ); cập nhật
      p0_pin_registry.json vocab_cards.tc 6154→6226 (old [5473,
      6497, 6154], updated 2026-12-20) theo tiền lệ verifier D;
      chạy lại --measure + audit: TONG 7 PASS 7 FAIL 0,
      drifted-positions=0, current-pin-hits 103. Log:
      scratch-v308/run8fix/rerun/. Nội dung web không đổi (md5 5
      file giữ nguyên). Còn mở (đã kiểm bằng đếm thật từ dữ liệu:
      TC 469 bộ / 6226 thẻ / 6225 từ riêng): canonical
      expected_counts_v308.json còn ghi tc_distinct_words 6153
      trong khi đo thật 6225 — p0 coi đây là chỉ tiêu mềm
      ("object": true) nên không FAIL; cần làm tươi trước khi dùng
      làm chuẩn (để parent quyết). Xong vòng sửa — chờ parent cho
      chạy run8.
- [x] 3.5t Sửa file chuẩn stale tc_distinct_words + chạy run8 (20/12, ~18:05+07):
      (1) Đếm lại bằng vm trên cây hiện tại (scratch-v308/run8fix/count_tc.js):
      TC 469 bộ / 6226 thẻ / 6225 từ riêng / dup 1 từ + 1 lượt thừa (chỉ "stack"
      danh/dong, n=2) — khớp assert sống test_v266_tc (dup===1) và test_v254_tc
      (6226/6225). Kiểm 8 file test còn chữ "6153": toàn bộ nằm trong chuỗi SUA
      lịch sử, assert sống đều là 6225/6226 — không còn test nào pin 6153, đủ
      điều kiện làm tiếp (không dừng). Cập nhật expected_counts_v308.json:
      tc_distinct_words 6153→6225, vocab_cards.tc 6497→6226,
      tc_dup_distinct_words 340→1, tc_dup_occurrences 344→1 (+ ghi chú _c2_note);
      p0_pin_registry.json: tc_distinct_words.current 6153→6225 (old [6153]),
      tc_dup_distinct 340→1 (old [340]), tc_dup_occurrences 344→1 (old [344])
      theo tiền lệ verifier D (vocab_cards.tc đã 6226 từ vòng trước). Các khóa
      TC khác đối chiếu bảng đo --measure 11:03:58Z đều khớp số hiện tại, không
      stale. Chạy lại --measure: bảng đo nay ghi distinct 6225 / dup 1/1 /
      cards.tc 6226. Chạy lại 1 file/lần, heap 2048: test_p0_change_workflow.js
      TONG 7 PASS 7 FAIL 0 (pin-audit 600 file, 18.416 check-block,
      current-pin-hits=103, drifted-positions=0); test_v266_tc.js 49/0;
      test_v266_tc_dedup.js 34/0. Đếm đủ awk toàn bộ log rerun: 0 dòng FAIL.
      Nội dung web không đổi (md5 5 file giữ nguyên baseline run7). Log:
      scratch-v308/run8fix/rerun/ + count_tc_now.json. (2) run8: đóng gói lại
      18:0x 20/12 — package 1.108 file / 743,1 MB, 601 test (giống run7);
      delta so 4ef7a028: **7 file** (đúng các file đổi từ vòng sửa: p0 jsons,
      expected_counts, v196 snapshot + test, SUITE_ACTIONS §9.7, status file);
      **push chunk 8 XONG: commit `68ec1d01`** (7 file, 7 blob, base 4ef7a028;
      ref nhánh trial/suite-actions đã kiểm = 68ec1d01). Watcher `watch-run8.py`
      (log `watch_run8.log` trong scratch-v308/actions-suite/, KHÔNG /tmp)
      poll 3 phút/lần, tối đa ~70 phút; poll 1 (11:10:18 UTC): run chưa xuất
      hiện. **Run8 đã xuất hiện: 50617470431** (in_progress, poll 2).
      **Run8 XONG 11:25:25 UTC 20/12 (18:25:25+07), ~15 phút: 600 file,
      FAIL=0, crash=0** — toàn bộ 2 FAIL run7 đã hết, 0 PASS→FAIL, 0 hồi quy
      mới; parity run7→run8: 598/600. Xem §5 (Run8) + FAIL_LIST_RUN8.md.
- [x] 3.6 Báo cáo cuối cho parent (link run/PR, kết quả, còn thiếu gì).
      Run5: 600 file, FAIL=111, crash=3, provenance ĐẠT; parity
      run4→run5 586/600 (13 crash→PASS, 1 PASS→FAIL flaky v113).
      Harness xong — không còn sửa harness nữa. Đợt B xử lý 111 FAIL
      (48 file) + 3 crash thật (gd2_gd3_rest, listen_v108,
      phase2_counts-test cũ) + v113 flaky (stub ctx thiếu strokeText).
      Lưu ý: 1 FAIL tc-w11 trong run5 ĐÃ HẾT ở cây nháp hiện tại
      (Linh chọn 0KlC00h5x98 lúc 10:47 20/12, thay xong 10:54,
      chạy lại local 23/23) — Đợt B không cần xử lý lại. Danh sách
      FAIL đầy đủ: run-logs/50570514239/FAIL_LIST_DOT_B.md (48 file).
      **Run6 (báo cáo 20/12 ~16:00+07): 600 file, FAIL=15, crash=0,
      provenance ĐẠT; parity run5→run6 539/600.** Toàn bộ 111 FAIL +
      3 crash run5 đã hết; 15 FAIL mới trên 12 file (11 PASS→FAIL +
      v291 đổi assert), chỉ 1 hồi quy thật (v254_tp — G1/D1 xóa gạch
      nối RR 7 thẻ TP, khôi phục); còn lại pin/snapshot lệch do thay
      đổi Đợt B + 1 cổng quy trình cũ (--measure). Danh sách đầy đủ:
      run-logs/50599467984/FAIL_LIST_RUN6.md. Chưa đủ điều kiện đẩy —
      cần verifier độc lập → Đợt C.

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
- **Run2** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50562006700
  — completed failure, ~16 phút, 600 file, **FAIL=126, crash(thật)=66**,
  cổng provenance **ĐẠT**, exit 0: 472 (run1: 383), exit 1: 123, exit 2: 5
  (cùng 5 file cả 2 run — test tự `process.exit(2)` khi HARNESS ERROR).
  Parity run1→run2: **499/600 khớp**; 82 crash→PASS (jsdom shard 8 đã hết:
  0 lỗi `Cannot find module 'jsdom'`, 0 lỗi canvas module), 11 crash→FAIL
  thật (vd test_dan_xen 1 FAIL, test_ui_v110 3 FAILs), 12 cùng exit khác
  fails đều theo hướng sửa đúng (vd test_v204 (1,0)→(1,4), test_v293_vocab
  (1,1)→(1,4)); **0 file PASS→LOI**. Còn lại sau run2:
  - 66 file vẫn crash (exit != 0, fails = 0) — **cả 66 đều đã crash ở run1**,
    không có crash mới; phần lớn do thiếu file dữ liệu (24× ENOENT
    scratch-v230/content-new.js.pre-v230 — helper batch230.js đọc, packager
    không theo require-chain; v202_pre_tp.json, standards_registry.json,
    dump_tp1_live.json, pre-fill, snippet-1-listen.js, sach86-work/toc,
    BANG_KIEM_DU_DUNG.md, /tmp/ielts-rebuild) — đã sửa ở §3.5i.
  - 2 file ctx canvas (`strokeText/arcTo is not a function`:
    test_v113_s11_keyboard shard 3, test_games_polish_v105 shard 5) —
    canvas chỉ cài ở shard 8; đã sửa (cài mọi shard).
- **Run3** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50564142779
  — completed failure, ~18 phút, 600 file, **FAIL=104, crash(thật)=19**,
  cổng provenance **ĐẠT**, exit 0: 535 (run2: 472), exit 1: 64, exit 2: 1
  (chỉ còn test_gd3.js — 4 file exit 2 cũ đã ra kết quả thật).
  Parity run2→run3: **527/600 khớp**; 41 crash→PASS (vd expand HSK
  nhờ pre-v230, test_v190/v191/v195 nhờ file dữ liệu), 22 FAIL→PASS
  (vd test_audio_v111 nhờ mp3, test_ui_v110 (1,3)→(0,0), test_v115
  (1,13)→(0,0) nhờ canvas mọi shard), 7 crash→FAIL thật (v197–v200
  vocab fields, v202_rr_fix 8 FAILs, v291, v294), 3 cùng exit khác
  fails (rong_lua_art (1,2)→(1,0), v189 (2,2)→(1,1), v213_data
  (1,6)→(1,7)); **0 file PASS→LOI**. jsdom 0 lỗi, canvas module 0 lỗi.
  Còn 19 crash (exit != 0, fails = 0) — nguyên nhân đã xác định hết:
  - 11 file đọc `/home/hatch/workspace/ielts-push-check/*` (expand16
    L3–L6, title_sync_d, video_apply C2/D2/D3/D3bC3/E2/E3): packager
    bỏ file WS ngoài backup/v214/v215 — đã sửa (§3.5l).
  - test_gd3 (exit 2): `chat-report-function.ts` thiếu — đã sửa.
  - test_listen_link_v87: `backup-v87-pre/index.html` — đường dẫn có
    `..` không normpath — đã sửa.
  - test_v215_b_strokes_shi_ne: `backup-v215-pre/content-new.js` —
    PROBE_ORIG không được thay thế khi quét — đã sửa.
  - test_v201_hsk1_chars: `Cannot find module './strip_v268.js'` —
    require-chain không thêm chính helper — đã sửa.
  - test_rong_lua_art: `rong-lua-art/nen-rung-1920x1080.png` —
    path.join(SRC_ART, biến) không giải tĩnh được — đã sửa (pass 3c2).
  - 2 file ctx canvas vẫn còn (v113_s11_keyboard, games_polish_v105):
    **nguyên nhân gốc** — `npm install-scripts approve` + `npm rebuild`
    chết âm thầm vì tests/ không có package.json (ENOENT trong job log
    shard 3), `|| true` nuốt lỗi → binding native canvas không dựng →
    jsdom không có canvas thật → test tự stub ctx thiếu strokeText/arcTo.
    Đã sửa: npm init -y + bỏ `|| true` + bước kiểm chứng canvas.
  - test_phase2_counts: `mockRun` null (mock flow không mở được màn
    thi thử) — khác local (1,1); nghi do canvas thiếu làm render practice
    lỗi trong try/catch → onclick [data-mocktest] không gắn. Chờ run4
    (canvas thật) xem có hết không; nếu còn thì điều tra riêng.
  - 2 crash là **parity thật** (crash y hệt local run2, không phải lỗi
    harness): test_gd2_gd3_rest (1,0), test_listen_v108 (1,0) — để Đợt B.
- **Run4** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50566668399
  — completed failure, ~17 phút (01:46–02:03 UTC 20/12), head
  `f34276d1` (chunk 4, đã kiểm head_sha trong jobs.json), 600 file,
  **FAIL=105, crash=16**, cổng provenance **ĐẠT** (chỉ ngoại lệ
  pronounce_v5 đã ghi nhận), exit 0: 537 (run3: 535), exit 1: 62,
  exit 2: 1 (test_gd3.js — như run3). Shard DONE khớp tổng gộp:
  71+73+75+75+74+74+75+83 = 600; FAIL 10+4+18+8+12+13+31+9 = 105;
  crash 2+3+5+1+1+1+1+2 = 16. Log + artifact đã tải về
  `scratch-v308/actions-suite/run-logs/50566668399/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + s1–s8, jobs.json,
  artifacts.json — đủ 9 artifact, chưa hết hạn). Đếm bằng awk toàn
  bộ log (không đọc mẫu): 600 dòng `[n]`, FAIL=105, crash=16.
  Parity run3→run4: **597/600 khớp**; 2 crash→PASS
  (test_listen_link_v87, test_v215_b_strokes_shi_ne — sửa đợt 3 có
  hiệu lực), 1 crash→FAIL thật (test_v201_hsk1_chars (1,0)→(1,1) —
  nay ra kết quả thật: strip chain thiếu strip cho nội dung Đợt A,
  xem dưới); **0 file PASS→LOI**, 0 FAIL→PASS, 0 cùng exit khác
  fails. jsdom 0 lỗi, canvas module 0 lỗi; bước kiểm chứng canvas
  trong job log: "canvas OK: strokeText+arcTo co that" (shard 3, 5).
  2 file ctx (v113_s11_keyboard, games_polish_v105) PASS (0,0) cả
  run3 lẫn run4 — ghi chú "2 file ctx vẫn còn" ở mục run3 là SAI
  (chúng đã hết crash từ run3 nhờ cài canvas mọi shard ở đợt 2).
  Còn 16 crash (exit != 0, fails = 0) — nguyên nhân đã xác định hết:
  - **12 file — đường tuyệt đối /home/hatch/workspace/ KHÔNG có
    trên runner (lỗi harness đợt 4, KHÔNG phải nội dung):** 11 file
    đọc `ielts-push-check/*` (expand16 L3–L6, title_sync_d,
    video_apply C2/D2/D3/D3bC3/E2/E3 — `ENOENT .../ielts-push-check/
    expand16/topik_L3.js`, `.../content-new-pre-title-20261029.js`)
    + test_rong_lua_art (`ENOENT .../rong-lua-art/
    nen-rung-1920x1080.png`). Sửa đợt 3 (§3.5l-4/5) chỉ làm NỬA
    việc: packager ĐÃ gồm các file này trong nhánh (manifest-delta-
    run4 có đủ 11 file push-check + 9 file rong-lua-art, ở gốc
    checkout) nhưng run-shard.sh KHÔNG đưa chúng ra runner: stage
    chỉ copy `*.js/*.txt/*.md/*.ts` ở gốc + scratch-*/sach86-work/
    assets/, vòng symlink chỉ gồm backup-*/v214-work/v215-work.
    Test đọc đường tuyệt đối `/home/hatch/workspace/ielts-push-
    check/...` nên vẫn ENOENT. **Sửa đợt 4:** thêm
    `ielts-push-check` + `rong-lua-art` vào vòng symlink 3 chỗ của
    run-shard.sh (như backup-*) hoặc copy vào stage + symlink
    `/home/hatch/workspace/<dir>`.
  - **test_gd3 (exit 2):** R1–R6 PASS hết (sửa đợt 3-3 có hiệu lực:
    chat-report-function.ts đã vào stage); R7 crash `HARNESS ERROR:
    ENOENT .../ielts-rebuild/chat_reports.sql` — file này KHÔNG có
    trong package (scanner không bắt được `BASE + "/ielts-rebuild/
    chat_reports.sql"` — BASE là const "/home/hatch/workspace",
    test_gd3.js:6,280) và run-shard.sh cũng không copy `*.sql`.
    **Sửa đợt 4:** packager bắt thêm chat_reports.sql (ghi rõ như
    runtime) + run-shard.sh copy `*.sql` ở gốc repo vào stage
    (stage là đích của symlink /home/hatch/workspace/ielts-rebuild).
  - **test_phase2_counts — NGUYÊN NHÂN ĐÃ XÁC ĐỊNH (test cũ, không
    phải canvas):** `TypeError: Cannot set properties of null
    (setting 'stage')` ở dòng 73 (mockRun null). Chạy lại test này
    trên máy này cho kết quả Y HỆT (exit=1, 7 PASS, 0 FAIL, cùng
    TypeError) — crash tái hiện local, không phải lỗi Actions.
    Cơ chế: test bấm #landGuest rồi #landEn, nhưng từ v304 màn đầu
    là màn chào duy nhất onbOneHTML (render() gọi landingNeeded()
    → true với state mới) — #landGuest/#landEn không có ở màn đầu
    (chỉ còn trong landingAuthHTML cũ, không dùng ở luồng chính);
    go('practice') vẫn vẽ lại màn chào nên nút [data-mocktest]
    không bao giờ xuất hiện, mockRun giữ null. Giả thuyết canvas
    ở mục run3 đã BỊ BÁC: canvas đã thật ở run4 (bước kiểm chứng
    đạt) mà crash y hệt; repro local KHÔNG có canvas cũng crash y
    hệt. Ghi chú "khác local (1,1)" ở mục run3 là ĐỌC SAI: local
    19/12 là 1 FAIL ở phần probe (pin "kho Doc 204/1024" trong
    khi nội dung trước Đợt A mới 194/974) + CÙNG crash ở phần
    flow — flow chưa từng chạy được từ v304. **Sửa ở Đợt B (test,
    không phải nội dung):** cập nhật setup của test_phase2_counts
    cho xong onboarding (vd set state.onboardingDone=true +
    trackChosen rồi mới go('practice')) thay vì bấm #landGuest/
    #landEn đã chết.
  - **2 crash parity thật (y hệt local, để Đợt B — nội dung):**
    test_gd2_gd3_rest (`Error: không thấy [data-skillread]`),
    test_listen_v108 (`Error: không thấy
    [data-lhub='shadowSteps']`).
  - **test_v201_hsk1_chars (1,1) — FAIL thật mới lộ ra:** strip
    chain thiếu strip cho nội dung Đợt A (comment A4v308 Band 0,
    thẻ mới 中午/今天/凳子, rest-lines lệch 53.773) → Đợt B thêm
    stripV308 hoặc cập nhật test theo nội dung đúng.
  - **FAIL thật còn lại: 47 file, 105 FAIL** (danh sách đầy đủ +
    dòng FAIL đầu mỗi file nằm trong log gộp; xem tóm tắt dưới).
    Nặng nhất: test_p0_rule_sweep 11 (ㅎ RR: 63 lỗi, vd 따뜻하다
    ttatteuthada), test_v202_rr_fix 8, test_v213_data 7,
    test_v273_tc_write 6, test_p0_canonical 5, test_v204 4,
    test_v293_vocab 4, test_numbers_v96 4, test_v242_barrons56 3
    (trùng headword), test_v267_practice 3, test_v264_tc_mock_ets
    3 (P6: 20 bài mới idx 40–59 KHÔNG CÓ câu chèn — LỖI THẬT),
    test_v214_f_writing 3, test_v294_integration_c 3,
    test_v266_cross 3. Nhóm pin cũ theo nhãn "50 Viết" sai (đã
    sửa 06:22 20/12 thành "10 Viết + 40 kỹ năng + 1 Từ vựng
    Band 0" — sửa pin theo văn bản đúng, không sửa nội dung):
    test_v170_ui_fix 2, test_v213_ui 1, test_v267_practice 3,
    test_v113_g1_groups 1, test_numbers_v96 4, test_home_clean_v84
    1 (Đợt B kiểm từng file trước khi sửa pin). Nhóm TP vocab
    đếm bộ (v197/v198/v199/v200, 1 mỗi file — "428 vs 319") để
    Đợt B triage. test_v307_video_replace 1: oEmbed 403 video
    tc-w11 qVp_YiFzxTA — video ĐÃ THÀNH RIÊNG TƯ, cần Linh quyết
    video thay (xem MEMORY.md 20/12). test_p0_new_content_gate 2:
    7 điểm bắt buộc thiếu chữ viết (en-w15/w3/w5/w9, tp-w1...).
    test_v285_lint_ipa_us 2: IPA Mỹ oʊ/ɚ/ɝ trong thẻ EN mới.
    test_v284_tc_fix 1 + test_v262_tc_grammar_full 1: explain
    ngắn/thiếu rule ở mục mới — LỖI THẬT.
  - **Kết luận run4:** harness đã đúng với 597/600 file; 3 sửa đợt
    3 có hiệu lực (v87, v215_b, v201 ra kết quả thật); 16 crash
    còn lại gồm 13 lỗi harness đợt 4 (12 đường tuyệt đối +
    chat_reports.sql), 1 test cũ (phase2_counts), 2 parity thật.
    FAIL=105 toàn là FAIL thật của nội dung v308 + pin cũ để
    Đợt B xử lý. PR #7 vẫn chưa merge, chưa đụng main/ruleset.

- **Run5** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50570514239
  — completed failure, ~17 phút (02:28–02:46 UTC 20/12), head
  `c19d0a47` (chunk 5, đã kiểm head_sha `c19d0a4782f2ef2349ace041154451bc1efef900`
  trong jobs.json), 600 file, **FAIL=111, crash=3**, cổng provenance **ĐẠT**
  (chỉ ngoại lệ pronounce_v5 đã ghi nhận — aggregate log: PASS hết các
  cổng provenance, FAIL duy nhất "mọi test đều có dòng PROVENANCE thiếu:
  test_pronounce_v5.js"), exit 0: 549 (run4: 537), exit 1: 51, exit 2: 0
  (test_gd3 đã hết exit 2). Shard DONE khớp tổng gộp: 71+73+75+75+74+74+75+83
  = 600; FAIL 10+4+24+8+12+13+31+9 = 111; crash 0+0+2+0+0+0+0+1 = 3
  (s3: gd2_gd3_rest + phase2_counts; s8: listen_v108). Log + artifact đã
  tải về `scratch-v308/actions-suite/run-logs/50570514239/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + s1–s8, jobs.json,
  artifacts.json — đủ 9 artifact). Đếm bằng awk toàn bộ log (không đọc
  mẫu): 600 dòng `[n]`, FAIL=111, crash=3. Bundle PROVENANCE-BASE
  `57ef1297...` Y HỆT run4 (chunk 5 chỉ sửa run-shard.sh, không đụng
  nội dung) nên parity run4→run5 là so sánh harness thuần.
  Parity run4→run5: **586/600 khớp**; **13 crash→PASS** (sửa harness đợt 4
  có hiệu lực 100%: 11 file ielts-push-check — expand16 L3–L6,
  title_sync_d, video_apply C2/D2/D3/D3bC3/E2/E3 — + test_rong_lua_art +
  test_gd3 (2,0)→(0,0), chat_reports.sql đã vào stage); **1 PASS→FAIL**:
  test_v113_s11_keyboard (0,0)→(1,6) — xem dưới; **0 FAIL→PASS**,
  0 cùng exit khác fails. jsdom 0 lỗi, canvas module 0 lỗi; bước kiểm
  chứng canvas đạt cả 8 shard ("canvas OK: strokeText+arcTo co that" ×8).
  games_polish_v105* PASS (0,0) cả 6 file.
  - **test_v113_s11_keyboard (1,6) — FLAKY, không phải hồi quy nội dung:**
    log run5 có 3× `TypeError: ctx.strokeText is not a function` trong
    callback requestAnimationFrame của game Rồng Lửa (g71_rong_lua.js
    gọi ctx.strokeText 1 chỗ) — test tự stub ctx bằng `makeStubCtx()`
    (test_v113_s11_keyboard.js:36) có `fillText` nhưng KHÔNG có
    `strokeText`; frame rAF ném lỗi, từ mục tiêu TP (rl-tp) không được
    gán ("co tu muc tieu >=2 ky tu | tu=" trống) → 6 FAIL phụ thuộc
    (gõ chữ đầu, gõ sai, gõ hết từ, xóa ô nhập, phím vật lý).
    Bằng chứng flaky: log run3 VÀ run4 CŨNG có đúng 3× TypeError y hệt
    nhưng tu TP được gán (run4: "tu=온난화", S11_SUMMARY 140/0) —
    cùng lỗi, khác thời điểm rAF chen vào so với các `sleep()` của test.
    Bundle y hệt run4, chunk 5 không đụng canvas/NODE_PATH/test nên
    không phải hồi quy harness. **Sửa ở Đợt B (test, không phải nội
    dung):** thêm `strokeText: function () {}` (và các phương thức
    canvas còn thiếu nếu có) vào `makeStubCtx()` của test này; nếu game
    cần vẽ thật thì cân nhắc dùng canvas thật thay vì stub.
  - Còn 3 crash (exit != 0, fails = 0) — toàn là crash thật đã biết,
    y hệt run4: test_gd2_gd3_rest (1,0, `không thấy [data-skillread]`),
    test_listen_v108 (1,0, `không thấy [data-lhub='shadowSteps']`),
    test_phase2_counts (1,0, test cũ — mockRun null, sửa setup ở Đợt B).
    **Harness đã sạch crash: không còn crash do harness.**
  - FAIL thật: **48 file, 111 FAIL** (danh sách + dòng FAIL đầu mỗi file:
    `run-logs/50570514239/FAIL_LIST_DOT_B.md`). So với run4 (47 file,
    105 FAIL): 47 file cũ Y NGUYÊN số FAIL từng file (không có file nào
    đổi số FAIL) + chỉ thêm test_v113_s11_keyboard 6 FAIL (flaky, trên).
    Nặng nhất vẫn: test_p0_rule_sweep 11 (ㅎ RR: 63 lỗi), test_v202_rr_fix
    8, test_v213_data 7, test_v273_tc_write 6, test_p0_canonical 5,
    test_v204 4, test_v293_vocab 4, test_numbers_v96 4, test_v242_barrons56
    3, test_v267_practice 3, test_v264_tc_mock_ets 3, test_v214_f_writing
    3, test_v294_integration_c 3, test_v266_cross 3. Nhóm pin cũ theo
    nhãn "50 Viết" sai (sửa pin theo văn bản đúng "10 Viết + 40 kỹ
    năng + 1 Từ vựng Band 0"): v170_ui_fix 2, v213_ui 1, v267_practice
    3, v113_g1_groups 1, numbers_v96 4, home_clean_v84 1.
    **Lưu ý run5 chạy TRƯỚC khi thay video tc-w11:** head c19d0a47 là
    trước 10:47 20/12 (Linh chọn 0KlC00h5x98) và 10:54 (thay trong bản
    nháp + pin 5 file test, chạy lại local đều 0 FAIL). 1 FAIL của
    test_v307_video_replace trong run5 (oEmbed 403 qVp_YiFzxTA) ĐÃ HẾT
    ở cây nháp hiện tại — Đợt B không cần xử lý lại; lần chạy suite sau
    sẽ tự hết. 4 file test pin tc-w11 còn lại (p0_banned_ids, v266_tc,
    video6, video_topup_v95) đều (0,0) cả run4 lẫn run5.
  - **Kết luận run5:** harness đã xong — 13/13 crash harness hết, 0
    crash mới, provenance ĐẠT, canvas đạt 8/8 shard. FAIL=111 toàn là
    FAIL thật của nội dung v308 + pin cũ + 1 file flaky (v113) để Đợt B
    xử lý. Không cần run6 cho harness. PR #7 vẫn chưa merge, chưa đụng
    main/ruleset.
- **Run6** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50599467984
  — completed failure, ~17 phút (08:01:52–08:18:56 UTC 20/12, tức
  15:01:52–15:18:56+07), head `88a075c8` (chunk 6, base c19d0a47, đã kiểm
  trong jobs.json — 10 lần xuất hiện), 600 file, **FAIL=15, crash=0**,
  cổng provenance **ĐẠT** (chỉ ngoại lệ pronounce_v5 đã ghi nhận),
  exit 0: 588, exit 1: 12, exit 2: 0. Shard DONE khớp tổng gộp:
  71+73+75+75+74+74+75+83 = 600; FAIL 2+2+1+1+0+3+3+3 = 15; crash 0
  cả 8 shard. Log + artifact đã tải về
  `scratch-v308/actions-suite/run-logs/50599467984/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + s1–s8, jobs.json,
  artifacts.json — đủ 9 artifact). Đếm bằng awk toàn bộ log (không đọc
  mẫu): 600 dòng `[n]`, FAIL=15, crash=0. Đối chiếu dòng FAIL từng file:
  8× `FAIL ` + 7× `FAIL:` = 15. Bundle PROVENANCE-BASE `795a2f84…` với
  index 36fb07be + content-new 0f0ee5c3 (cây Đợt B đã xác nhận).
  Canvas OK cả 8 shard.
  Parity run5→run6: **539/600 khớp**; **47 file FAIL run5 → PASS**
  (toàn bộ 111 FAIL run5 đã hết, gồm cả 1 FAIL tc-w11 vốn đã hết ở nháp
  trước run6); **3 crash run5 → PASS**; test_v113_s11_keyboard flaky đã
  hết (0,0). test_v291_wave3_quyet (1,1)→(1,1) cùng số FAIL nhưng KHÁC
  assert (run5: B5 schedule pin — Đợt B đã sửa; run6: B6 T5_VOCAB md5 —
  mới). **11 file PASS→FAIL mới (14 FAIL) + FAIL mới của v291 = 12 file,
  15 FAIL, toàn bộ là MỚI trong run6** (không còn FAIL nào của run5).
  Đợt B chạy lại local 0 FAIL trên 48 file không bắt được các FAIL này vì
  chúng nằm ở file ngoài 48 file đó (trừ v291).
  - **Phân loại 15 FAIL** (danh sách + dòng FAIL đầy đủ:
    `run-logs/50599467984/FAIL_LIST_RUN6.md`):
    - **A — pin theo dedup đúng (3):** test_v118_vocab_cards,
      test_vocab_unified_v103, test_vocab_v108d — bộ TC đầu tiên v381
      12→11 thẻ do G2 dedup xóa 1 thẻ trùng headword (từ riêng 6153
      trước/sau dedup bằng nhau → không mất từ). Cập nhật pin 12→11.
    - **B — pin theo sửa nét ZH có chủ ý (3):** test_v216_stroke_labels ×2
      (竖提 50→54, bad: 长), test_v232_zh_accuracy ×1 (ZH_STROKES 96 vs
      pin 92, thừa 长/怅/胀/账) — G6 đổi 4 chữ họ 长 斜钩→竖提 theo
      GF 0023-2020. Cập nhật pin nếu verifier xác nhận đúng GF, ngược
      lại revert 4 chữ.
    - **C — pin/snapshot lệch do thay đổi Đợt B + 1 hồi quy thật (8):**
      test_v196_sidebar_labels ×1 — snapshot drift: **16.803/76.541 dòng
      lệch từng dòng = 291 hunk Myers / 681 dòng** (bằng chứng
      `scratch-v308/actions-suite/v196_myers.diff`; 3 dòng 29/617/639 chỉ
      là 3 dòng đầu tiên trong extra — ĐÍNH CHÍNH số đếm cũ); các hunk
      mẫu đều khớp thay đổi Đợt B (I1b r→ɹ, H1 ㅎ, L1 cắt script, video
      tc-w11, nhãn CEFR lộ trình) — verifier kiểm 291 hunk rồi mới regen.
      test_expand18_toeic ×2 — (4) pin key Nghe 18→43 (đáp án không đổi,
      0 đổi-đáp-án; 43/43 do G6 L1 cắt 82 script đổi key); (6) pin thành
      phần TC_LISTEN vỡ do G2 interleave đổi thứ tự + G6 L1/L2 đổi nội
      dung. test_expand15_toeic ×2 — 6 câu tranh dùng chung câu hỏi gốc
      "Which statement describes the picture?" (G6 L2) — cần quyết
      stem-exemption hay viết lại câu hỏi. test_v254_tp ×1 — **HỒI QUY
      THẬT duy nhất**: G1/D1 xóa gạch nối RR của 7 thẻ TP ràng buộc
      (-간/-자/-질/-째, 당분간, 대-, 신-), chỉ còn 1/8 ngoại lệ — khôi
      phục gạch nối sau khi verifier đối chiếu NIKL. test_v290_wave2_s1fixes
      ×1 — 19/20 mẫu TC: sym "r" cũ vs read "/ɹɪˈpɔːɹt/" đã đúng ɹ —
      cập nhật sym "r"→"ɹ". test_v291_wave3_quyet ×1 — T5_VOCAB md5 đổi
      (4 khối T5 còn lại giữ nguyên; khối T5_VOCAB có 29 ký tự ɹ — khớp
      giả thuyết I1b) — cập nhật pin sau khi verifier xác nhận diff chỉ
      là r→ɹ.
    - **D — cổng quy trình cũ (1):** test_p0_change_workflow — bảng đo
      measured-counts cũ (content-new.js + index.html đổi sau lần đo) —
      chạy lại --measure, không phải lỗi nội dung.
  - **Kết luận run6:** Đợt B đã sửa hết 111 FAIL + 3 crash run5 (xác nhận
    trên toàn bộ suite, không còn FAIL nào của run5). 15 FAIL mới toàn là
    tác dụng phụ của chính các sửa Đợt B (pin/snapshot chưa theo kịp thay
    đổi có chủ ý) + 1 hồi quy thật duy nhất (v254_tp). Chưa đủ điều kiện
    đẩy — cần verifier độc lập kiểm các mục trên rồi Đợt C xử lý. PR #7
    vẫn chưa merge, chưa đụng main/ruleset.
- **Run7** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50614184201
  — completed failure, ~17 phút (10:36:04–10:53:01 UTC 20/12, tức
  17:36:04–17:53:01+07), head `4ef7a028` (chunk 7, base 88a075c8, đã kiểm
  trong jobs.json + API run), 600 file, **FAIL=2, crash=0**,
  cổng provenance **ĐẠT** (test_p0_provenance_gate.js 5 PASS / 0 FAIL),
  exit 0: 598, exit 1: 2, exit 2: 0. Shard DONE khớp tổng gộp:
  71+73+75+75+74+74+75+83 = 600; FAIL 2+0+0+0+0+0+0+0 = 2; crash 0
  cả 8 shard. Log + artifact đã tải về
  `scratch-v308/actions-suite/run-logs/50614184201/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + shard-*.log +
  test_*.js.log, jobs.json, artifacts.json — đủ 9 artifact). Đếm bằng awk
  toàn bộ log (không đọc mẫu): 600 dòng `[n]`, FAIL=2, crash=0.
  Bundle PROVENANCE-BASE `c6ef6f71…` với index f6f6f70a + content-new
  57a6ac5d (cây Đợt C + sandhi đã xác nhận). Canvas: 1× ctx.arcTo lỗi
  trong test_games_polish_v105.js (32 PASS / 0 FAIL) — đã có từ run6
  (shard 5: 1×), stub ctx thiếu arcTo, lỗi nuốt không assert, 0 FAIL.
  PR #7: Kiem tra PR (4 cua) run 50614184279 completed success; Xem truoc
  run 50614184203 completed success.
  Parity run6→run7: **590/600 khớp**; **10 file FAIL run6 → PASS**
  (toàn bộ 15 FAIL run6 đã hết); **0 PASS→FAIL**.
  - **Phân loại 2 FAIL** (danh sách + dòng FAIL đầy đủ:
    `run-logs/50614184201/FAIL_LIST_RUN7.md`):
    - test_v196_sidebar_labels ×1 — snapshot drift **13 dòng** (stripped
      53432–53487, 7 hunk), toàn bộ là 13 mục quiz sandhi Q1 (o 2→4 lựa
      chọn, a/why/speak giữ nguyên), 0 dòng lạ — đã kiểm chứng bằng chạy
      thật local (probe `/tmp/probe_v196_b.js`, đúng strip chain của test
      v196 chạy bằng vm do RAM local chỉ 285 MB; diff đúng 26 dòng =
      13+13; đối chiếu chéo diff backup sandhi cũng 13 dòng đổi tại chỗ).
      Vòng sau: kiểm diff rồi regen snapshot bằng V196_REGEN_EXPECTED=1.
      Nhóm sandhi đã cảnh báo trước rủi ro này cho test_v201 — v201 đã
      PASS ở run7, chỉ v196 lệch.
    - test_p0_change_workflow ×1 — cổng quy trình, bảng đo measured-counts
      cũ (content-new.js + index.html đổi sau lần đo của verifier) —
      chạy lại --measure, không phải lỗi nội dung.
  - Đợt C + sandhi đã PASS trên Actions: test_p0_rule_sweep 24/0,
    test_v201 0 FAIL, test_gd2_gd3_rest 0 FAIL, test_v293_vocab 43/0,
    test_numbers_v96 60/0.
  - **Kết luận run7:** Đợt C + sandhi đã sửa hết 15 FAIL run6, không sinh
    hồi quy nào mới (0 PASS→FAIL, 0 crash). Chỉ còn 2 FAIL nhỏ (1 snapshot
    drift đã kiểm xong diff + 1 cổng quy trình chạy lại --measure) — sửa
    ở vòng nhỏ tiếp theo rồi nên chạy run8 xác nhận cây cuối trước khi
    đẩy v308 qua PR (cache lên v313). PR #7 vẫn chưa merge, chưa đụng
    main/ruleset.
- **Run8** Suite đầy đủ: https://github.com/emu2812/hoctieng/actions/runs/50617470431
  — completed **success**, ~15 phút (11:10:18–11:25:25 UTC 20/12, tức
  18:10:18–18:25:25+07), head `68ec1d01` (chunk 8, base 4ef7a028, đã kiểm
  trong jobs.json + API run), 600 file, **FAIL=0, crash=0**,
  cổng provenance **ĐẠT** (test_p0_provenance_gate.js 5 PASS / 0 FAIL),
  exit 0: 600, exit 1: 0, exit 2: 0. Shard DONE khớp tổng gộp:
  71+73+75+75+74+74+75+83 = 600; FAIL 0 cả 8 shard; crash 0.
  Log + artifact đã tải về
  `scratch-v308/actions-suite/run-logs/50617470431/` (job-*.log,
  artifact-*.zip, extracted/combined-suite.log + shard-*.log +
  test_*.js.log, jobs.json, artifacts.json — đủ 9 artifact). Đếm bằng awk
  toàn bộ log (không đọc mẫu): 600 dòng `[n]`, 600× exit=0, 600× fails=0,
  0 dòng FAIL. Bundle PROVENANCE-BASE `c6ef6f71…` — giống hệt run7
  (index f6f6f70a + content-new 57a6ac5d không đổi từ Đợt C + sandhi).
  Canvas: 1× ctx.arcTo lỗi trong test_games_polish_v105.js.log (32 PASS /
  0 FAIL) — đã có từ run6/run7, stub ctx thiếu arcTo, lỗi nuốt không assert.
  PR #7 trên head 68ec1d01: Kiem tra PR (4 cua) run 50617470411 completed
  success; Xem truoc run 50617470424 completed success.
  Parity run7→run8: **598/600 khớp**; chỉ 2 file khác nhau, đúng 2 file đã
  sửa ở vòng nhỏ sau run7 — cả hai (1,1)→(0,0) (test_v196_sidebar_labels,
  test_p0_change_workflow); **0 PASS→FAIL, 0 hồi quy mới**.
  Vòng sửa file chuẩn trước run8 cũng đã vào cây này (chunk 8, delta 7 file):
  expected_counts_v308.json tc_distinct_words 6153→6225, vocab_cards.tc
  6497→6226, tc_dup 340/344→1/1; p0 audit local TONG 7/7/0,
  drifted-positions=0.
  - **Kết luận run8: v308 đủ điều kiện đẩy qua PR #7 (cache lên v313).**
    Toàn bộ suite 600 file 0 FAIL, 0 crash trên cây cuối; parity sạch;
    provenance ĐẠT; 2 cửa kiểm PR đều success. Không còn gì từ phía kiểm
    tra chặn đẩy. Mục mở đã biết (không chặn đẩy): `data/` JSON cũ từ v305
    (tách lại trước lần Đăng quản lý đầu tiên), Q1 bulk grammar hoãn sang
    v309, 12 item L2 chờ Linh quyết (parent: không chặn v308, sửa chữ thì
    vào v309). PR #7 vẫn chưa merge — chờ parent quyết đẩy.

## 4. CẤM
- Đẩy lên main; sửa ruleset; thêm check bắt buộc; đụng 4 cửa kiểm hiện có;
  viết chuỗi "Wav2Vec2" vào file nào; chạy node nặng trên máy local khi RAM < 1 GB.
