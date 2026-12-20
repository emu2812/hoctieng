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
- [ ] 3.5 Đẩy nhánh thử `trial/suite-actions` — ĐANG LÀM 20/12:
      nhánh đã tạo từ main `7f293990` (PAT, `create-branch` OK);
      push-chunk 37 file / 56,0 MB đang chạy (state-dir mới
      `actions-suite/push-state-trial`, chunk 0 — tránh bẫy state-dir cũ
      của migration 20/12). Tiếp theo: dispatch shard=trial (3 file 0 FAIL
      ở run2: test_2b_mo_rong.js, test_5_tru.js, test_v216_stroke_labels.js
      — file thứ 3 đọc backup-v216-pre/content-new.js, chứng minh luôn phần
      đóng gói backup; kỳ vọng exit 0, 0 FAIL) → dispatch shard=trial-parity
      với test_v273_tc_write.js (__dirname — chứng minh staging; file này
      FAIL 9 ở local run2 → kỳ vọng Actions FAIL đúng 9, tức parity;
      mọi FAIL khác = lỗi harness) → xem run/jobs/log thật trên GitHub.
- [ ] 3.6 Báo cáo cuối cho parent (link run, kết quả, còn thiếu gì).

## 5. Kết quả chạy thử (ghi khi có)
- (Chưa có — chờ push nhánh thử xong rồi dispatch.)

## 4. CẤM
- Đẩy lên main; sửa ruleset; thêm check bắt buộc; đụng 4 cửa kiểm hiện có;
  viết chuỗi "Wav2Vec2" vào file nào; chạy node nặng trên máy local khi RAM < 1 GB.
