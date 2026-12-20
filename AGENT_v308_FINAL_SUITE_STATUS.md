# AGENT_v308_FINAL_SUITE_STATUS.md — Coordinator chạy SUITE GỘP CUỐI Đợt A v308

Người làm: coordinator suite gộp cuối v308 (subagent). Bắt đầu: 20/12/2026 ~00:35.
Live: v307 → **v312 (PR #6 trang quản lý merge 00:05 20/12)**. Nháp: cache v312.
Cây nháp md5 lúc bắt đầu: index `9c0f2ff5…`, content.js `d9bfd867…`,
content-new.js `66501561…` (sau gộp V-BB-3), sw.js `74741b55…` cache v312,
config.js `043c857e…`. Tổng file test: **601**.

## 0. Đã đọc
- AGENT_v308_INTEGRATOR_STATUS.md (toàn bộ 752 dòng, §11 QT-38, §12 runner, §17 nhãn
  "50 Viết", §18 V-BB-3).
- scratch-v308/integrator_apply/CHILD_EN_STATUS.md (EN: 40/50 file 0 FAIL; 10 file
  còn 26 FAIL lỗi thật #1–#12).
- QUY_TAC_DUNG.md (QT-38, QT-40) + scratch-v308/QUY_TRINH_THEM_SUA.md §2.
- Cả 5 child sửa pin đã xong (EN xong cuối 00:29 20/12). V-BB-3 đã gộp (v427).
  Cổng QT-40 7/7 đạt (sau gộp V-BB-3).

## 1. Sửa runner theo §12 — XONG 00:40 20/12
- [x] 1.1 Lockfile (flock) — chặn 2 lần chạy suite / chạy tay chồng nhau.
- [x] 1.2 RAM guard trước mỗi file — available < 2 GB thì chờ tối đa 10×60s, vẫn
      không đủ thì dừng có thông báo rõ (exit 2).
- [x] 1.3 Resume nhận cả `^TONG` và `^TỔNG` (có dấu).
- [x] 1.4 Giữ nguyên: heap 4096 / 5632 cho v267_practice, timeout 180/300s,
      provenance bundle + heartbeat SP-6, PROBE_BASE trỏ cây nháp.
- [x] 1.5 Dry-run (bằng chứng thật, 20/12 00:37–00:40):
  - `bash -n` OK, runner +x (`-rwxrwx---`).
  - Resume pattern mới khớp **309** log (cũ `^TONG` chỉ 227; +82 file chỉ có
    `TỔNG` mà resume cũ bỏ sót, chạy lại thừa).
  - RAM guard awk đo được available **2.921 MB** ≥ 2.000 MB.
  - Bản sao dry-run chạy 1 file nhẹ test_2b_mo_rong.js: exit=0, fails=0,
    `TỔNG 2B: 18 PASS / 0 FAIL`, provenance bundle mới
    `aefb10e6e8951ce915afdc51b440d24e` (khác bundle run2 9c9d32… vì
    content-new.js đã đổi sau V-BB-3), in `DONE`. Không ô nhiễm log thật
    (log dry-run ở /tmp).
  - Lockfile: giữ lock bên ngoài rồi chạy bản sao → exit=1, in đúng
    "SUITE-V308 DANG CHAY", không ghi thêm heartbeat nào.
- [x] 1.6 QUYẾT ĐỊNH: log suite cũ (run2, cây trước sửa pin + trước V-BB-3) KHÔNG
      dùng lại — archive toàn bộ log cũ, chạy suite gộp MỚI từ đầu (mỗi file chạy
      trên cây hiện tại; dùng lại log cũ = nhiễm kiểu v305).

## 2. Chạy SUITE ĐẦY ĐỦ — ĐANG CHỜ RAM (chu kỳ 30 phút, ngưỡng 2.000 MB)
- [x] 2.1 Archive log cũ → `scratch-v308/suite_v308_run2_logs/` (600 file log) +
      đổi tên log tổng cũ → `scratch-v308/suite_v308_pre_final.log` (178.416 byte).
      Thư mục suite_v308/ trống trước khi chạy.
- [x] 2.2 Chạy runner đã sửa bằng nohup (console log
      `scratch-v308/suite_v308_final_run.log`).
- [x] Kiểm sau 45 giây: log đã xuất hiện; PROVENANCE-BASE bundle mới
      `aefb10e6…` + đúng md5 cây hiện tại (content-new `66501561…`); file [1] [2]
      exit=0 fails=0; đang chạy file [3] test_account.js.
      (Lỗi "cannot open" lúc kiểm đầu chỉ do shell foreground đứng ở `~` vì `cd`
      nằm trong chuỗi nền — runner vẫn chạy đúng thư mục, không phải lỗi suite.)
- [ ] 2.3 Chờ `DONE` cuối log (vòng chờ nền 6 giờ, kiểm 5 phút/lần; nếu runner chết
      mà chưa DONE thì khởi động lại — resume-safe, lockfile đã nhả khi tiến
      trình chết).
- [ ] 2.9 CHU KỲ THỬ LẠI THEO LỆNH PARENT 06:22 (đang chạy):
  - Kiểm RAM mỗi ~30 phút, ghi từng lần kiểm (giờ + số MB) vào
    `scratch-v308/ram_cycle.log` + tóm tắt vào mục này khi vòng chờ kết thúc.
  - Khi available ≥ **2.000 MB** thì chạy tiếp suite gộp (runner đã sửa,
    resume-safe). Nếu RAM lại tụt dưới guard thì để guard dừng, ghi log, thử
    lại sau — không chạy cố, không tắt guard.
  - Vòng chờ tối đa 20 lần kiểm (~10 giờ, tới ~16:30). Nếu sau nhiều giờ RAM vẫn
    < 1 GB thì báo parent: suite gộp bị chặn bởi RAM máy chủ, không phải do lỗi
    nội dung.
  - Các lần kiểm RAM đã ghi (giờ +07, MB available):
    - 06:22 — **272 MB** (parent đo 266 MB cùng lúc).
    - 06:25 — **254 MB** (vòng chu kỳ, kiểm 1).
    - 06:55 — **311 MB** (vòng chu kỳ, kiểm 2).
    - 07:14 — **1.100 MB** (sau redeploy lần 4, uptime 0 phút lúc 00:14 UTC;
      vẫn < 2.000 MB). Vòng chu kỳ bị SIGTERM chết cùng redeploy (chỉ kịp 2
      lần kiểm) — khởi động lại vòng chu kỳ mới (giữ nguyên log ram_cycle.log,
      không ghi đè).
    - 07:14 — **1.010 MB** (vòng chu kỳ khởi động lại, kiểm 1).
    - 07:44 — **599 MB** (kiểm 2). 08:14 — **339 MB** (kiểm 3).
      08:44 — **280 MB** (kiểm 4). 09:14 — **197 MB** (kiểm 5).
      RAM GIẢM DẦN trong buổi sáng (1.010 → 197 MB).
    - 09:15 — **1.291 MB** (sau redeploy lần 5, uptime 1 phút lúc 02:15 UTC;
      vẫn < 2.000 MB). Vòng chu kỳ bị SIGTERM chết cùng redeploy.
- [ ] 2.10 KẾT LUẬN 09:15 20/12 — BÁO PARENT (theo lệnh §2.8 mục 4):
  - Sau **8+ giờ chờ** (01:07–09:15), RAM KHÔNG lần nào ≥ 2.000 MB sau lần
    chạy đầu 00:41; 15 lần kiểm: cao nhất 1.291 MB, phần lớn < 1 GB, lúc thấp
    nhất 197 MB. Redeploy 5 lần (18:06, ~20:11, ~22:02, 00:14, 02:14 UTC) —
    mỗi lần chỉ hồi RAM lên ~1.100–1.300 MB rồi tụt dần.
  - **SUITE GỘP CUỐI BỊ CHẶN BỞI RAM MÁY CHỦ, KHÔNG PHẢI DO LỖI NỘI DUNG.**
    Không có cách chạy trong RAM hiện tại (node mỗi file cần 0,8–2,3 GB RSS).
    Không tắt guard, không chạy cố.
  - Đề nghị: thử lại đêm nay ~03:00+07 khi RAM thường rảnh (cơ chế chu kỳ đã
    có sẵn trong `scratch-v308/ram_cycle.log` + runner đã sửa; chạy lại vòng
    chu kỳ là xong). Hoặc parent quyết chạy vào cửa sổ khác.
  - Trạng thái lúc báo: cây nháp index `632d843e…` (đã sửa nhãn), content-new
    `66501561…`, cache v312; thư mục suite_v308/ trống (log cũ đã archive);
    không có tiến trình suite nào đang chạy.
- [ ] 2.4 SỰ CỐ 01:07 20/12 — SUITE DỪNG + VÒNG CHỜ CHẾT (đã ghi, đang xử lý):
  - Lần chạy 1 chết không rõ nguyên nhân trước 17:54 UTC (nhiều khả năng OOM-kill
    khi RAM chỉ còn ~1 GB; test_account.js đã dùng 2,3 GB RSS) → vòng chờ khởi
    động lại lúc 17:54:53 (resume-safe: bỏ qua [1] [2] đã có log + TONG).
  - Lần chạy 2: RAM guard đo available chỉ 556→426→377→345 MB, chờ đủ 10×60s
    vẫn < 2.000 MB → **DỪNG SẠCH exit 2 lúc ~18:04 UTC** (đúng thiết kế: dừng
    có thông báo rõ thay vì để kernel OOM-kill giữa file). Lúc này mới xong 36 file.
  - 18:06 UTC VM REDEPLOY (uptime 1 phút lúc 18:07) → vòng chờ nền bị SIGTERM chết.
  - RAM lúc 18:07: available **1.234 MB** (tổng 8 GB, other cells giữ ~6 GB) —
    vẫn < ngưỡng 2.000 MB nên KHÔNG chạy lại ngay (chạy lại chỉ chờ 10 phút rồi
    dừng nữa). Theo quy trình §2.1.1: buổi tối máy bận nhất, suite chạy được lúc
    ~03:00–06:00 khi RAM rảnh.
  - HƯỚNG XỬ LÝ: vòng giám sát mới (nền) chờ RAM ≥ 2.000 MB (kiểm 5 phút/lần,
    tối đa 2 giờ) rồi khởi động lại suite, sau đó giám sát + khởi động lại nếu
    chết, chờ DONE (tối đa 6 giờ). Nếu RAM không đủ tới ~03:07 thì đánh giá lại
    (hạ ngưỡng theo §2.1.1 là 1.500 MB hoặc chờ tiếp).
- [ ] 2.5 SỰ CỐ 03:03 20/12 — RAM KHÔNG HỒI SAU 2 GIỜ CHỜ (đang xử lý):
  - Vòng giám sát thoát exit 3 lúc 20:03 UTC: chờ 2 giờ (18:08–20:03 UTC), RAM
    KHÔNG lần nào ≥ 2.000 MB; lúc bắt đầu 1.207 MB, lúc kết thúc 328 MB.
  - RAM lúc 20:03 UTC: available **272 MB** (tổng 8 GB, đã dùng 7.724 MB).
    Tiến trình nhìn thấy trong namespace chỉ ~450 MB (hatch daemon 410 MB là
    runtime, không giết được) — ~7 GB còn lại do các cell khác giữ, KHÔNG có
    gì để giải phóng phía mình (đúng như ghi nhận tối 17/12). Load CPU thấp
    (1,47) — chỉ thiếu RAM, không thiếu CPU.
  - Suite vẫn dừng ở 36 file (log kết bằng RAM GUARD exit 2). Không có redeploy
    mới (uptime 1:56).
  - HƯỚNG XỬ LÝ: vòng giám sát mới hạ ngưỡng chờ xuống **1.500 MB** (mức tối
    thiểu theo quy trình §2.1.1), kiểm 5 phút/lần tới ~06:30; đủ thì khởi động
    suite (RAM guard trong runner vẫn giữ 2.000 MB để chặn từng file — nếu RAM
    lửng 1.500–2.000 thì guard chờ giữa các file thay vì OOM-kill); vòng giám
    sát chỉ khởi động lại khi runner chết MÀ RAM ≥ 1.500 MB. Nếu tới 06:30 RAM
    vẫn < 1.500 MB thì báo parent (không cố chạy trong RAM 272 MB — mọi file
    node đều OOM).
- [ ] 2.6 SỰ CỐ 03:13 20/12 — VM REDEPLOY LẦN 2, VÒNG GIÁM SÁT 2 CHẾT:
  - Vòng giám sát 2 (bắt đầu 20:03:48 UTC, RAM 246 MB) bị SIGTERM chết sau
    ~7 phút — VM redeploy lần 2 (uptime 2 phút lúc 20:13 UTC).
  - RAM sau redeploy: available **1.096 MB** (khá hơn 246 MB nhưng vẫn
    < 1.500 MB). Suite vẫn dừng ở 36 file.
  - HƯỚNG XỬ LÝ: khởi động lại vòng giám sát 3 (cùng thiết kế, ngưỡng 1.500 MB,
    tới ~06:30). Cơ chế đánh thức bằng SIGTERM đã hoạt động 2 lần — mỗi lần
    vòng chờ chết là parent/subagent được đánh thức để khởi động lại.
- [ ] 2.7 SỰ CỐ 05:03 20/12 — VM REDEPLOY LẦN 3, VÒNG GIÁM SÁT 3 CHẾT:
  - Vòng giám sát 3 (bắt đầu 20:13:47 UTC, RAM 1.045 MB) bị SIGTERM chết sau
    ~109 phút — VM redeploy lần 3 (uptime 0 phút lúc 22:03 UTC). Trong 109 phút
    đó RAM KHÔNG lần nào ≥ 1.500 MB nên suite chưa khởi động lại được lần nào.
  - RAM sau redeploy: available **1.238 MB** (vẫn < 1.500 MB). Suite vẫn dừng
    ở 36 file (log cũ còn nguyên, resume-safe giữ được).
  - Tổng kết 4 giờ chờ (01:07–05:03): RAM chưa bao giờ ≥ 1.500 MB (1.207 →
    328 → 246 → 1.045 → 1.238 MB); redeploy 3 lần (18:06, ~20:11, ~22:02 UTC).
  - KHÔNG chạy suite trong RAM ~1,2 GB: node mỗi file cần 0,8–2,3 GB RSS, chạy
    cố sẽ OOM-kill từng file (guard 2.000 MB sinh ra để chặn đúng việc này).
  - HƯỚNG XỬ LÝ: vòng giám sát 4 (ngưỡng 1.500 MB, tới ~06:30 — cuối cửa sổ
    03:00–06:00). Nếu tới 06:30 RAM vẫn < 1.500 MB thì BÁO PARENT: suite không
    chạy được đêm nay do VM thiếu RAM (tenant khác giữ ~7 GB), 36/601 file xong,
    mọi việc sửa pin + V-BB-3 + cổng QT-40 đã xong, nhãn "50 Viết" + triage chờ
    suite xong mới làm được.
- [ ] 2.8 KIỂM TRA ĐĨA CỦA PARENT 06:22 20/12 — GHI NHẬN + LỆNH MỚI:
  - VM khởi động lại ~05:03 (uptime 1:19 lúc 06:22 — khớp redeploy lần 3 đã ghi
    ở §2.7). Suite DỪNG 01:04 do RAM guard (available 345 MB < 2.000 MB sau 10
    lần chờ). RAM lúc parent kiểm: **266 MB** (tôi đo lại 06:22: **272 MB**;
    cả hai đều ~270 MB — không chạy nổi 1 file node).
  - Vòng giám sát 4 đã DỪNG (bị SIGTERM cùng đợt redeploy ~05:03; session
    proc_03a15ef9499d đã kill xác nhận lúc 06:22 — không còn tiến trình nào).
  - LỆNH MỚI CỦA PARENT (06:22): (1) ghi nhận trên vào file trạng thái — ĐÃ GHI
    Ở MỤC NÀY; (2) làm ngay phần không cần RAM: nhãn "50 Viết" (§4) — ĐÃ LÀM
    06:22, xem §4; (3) thử lại suite theo chu kỳ: kiểm RAM mỗi ~30 phút, khi
    available ≥ 2 GB thì chạy tiếp suite gộp (resume-safe, runner đã sửa); nếu
    RAM lại tụt dưới guard thì để guard dừng, ghi log, thử lại sau — không chạy
    cố, không tắt guard; (4) nếu sau nhiều giờ RAM vẫn < 1 GB thì báo rõ: suite
    gộp bị chặn bởi RAM máy chủ, không phải do lỗi nội dung; ghi số liệu RAM
    từng lần kiểm vào file trạng thái. Không đẩy live, không sửa nội dung Đợt B.

## 3. Phân loại file lỗi — CHƯA LÀM
- [ ] 3.1 Đếm đủ toàn bộ run log bằng awk/sum (CẤM head/grep -v).
- [ ] 3.2 Phân loại từng file lỗi: pin đếm (sửa pin suy từ dữ liệu, ghi lý do gốc
      QT-38) hay lỗi thật (ghi danh sách cho Đợt B, KHÔNG sửa nội dung).
- [ ] 3.3 Chạy lại file đã sửa pin, đếm lại.

## 4. Nhãn "50 Viết" (§17) — ĐÃ SỬA 06:22 20/12 (theo lệnh parent, phần không cần RAM)
- [x] 4.1 Đọc kỹ §17: index.html:9877 ghi "50 Viết", :9908 ghi "10 Viết" — hai nhãn
      lệch nhau ngay trong cùng trang; cả hai đều sai số học (51 bước Band 0 = 10
      Viết + 40 kỹ năng + 1 Từ vựng; 7 + 51 = 58 bước Chương 1).
- [x] 4.2 ĐÃ SỬA — chỉ sửa nhãn, không đổi logic:
  - Banner :9877: "(7 mở đầu · 50 Viết + 1 Từ vựng Band 0)" →
    "(7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)" (đúng văn bản §17).
  - Nút chương :9908: "(7 mở đầu · 10 Viết + 1 Từ vựng)" →
    "(7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng)" (cùng công thức §17, giữ
    kiểu ghi cũ của nút — không thêm "Band 0" vì tiêu đề nút đã ghi "Chương
    Band 0:").
  - Kiểm: "50 Viết" còn **0** trong index.html; "40 kỹ năng" có **2** chỗ (:9877,
    :9908). index.html md5 mới: **`632d843ec60489aacb2e6c05af2c5764`** (cũ
    `9c0f2ff5…`); content-new.js không đổi (`66501561…`).
- [ ] 4.3 CHƯA chạy lại test pin banner (chờ RAM — theo lệnh parent).
      HẬU QUẢ ĐÃ BIẾT TRƯỚC, xử lý ở bước triage (§3): các test đang pin văn bản
      "50 Viết" sẽ FAIL trong suite gộp — test_home_clean_v84.js:122,
      test_v113_g1_groups.js:224, test_v170_ui_fix.js:231+236,
      test_v213_ui.js:148-149 (pin này do script 24 / child MISC ghi theo nhãn
      sai); và 2 test pin văn bản cũ "10 Viết + 1 Từ vựng Band 0" (không có
      "40 kỹ năng") cũng sẽ FAIL — test_numbers_v96.js:123 (2d), 
      test_v267_practice.js:260 (T5) (pin từ thời Band 0 còn 11 bước, chưa cập
      nhật theo A4). Cả 2 nhóm đều là PIN SAI (pin theo nhãn sai/cũ), sửa pin
      theo văn bản đúng §17 khi triage — KHÔNG sửa nội dung web thêm.
- [x] 4.4 HỆ QUẢ BẮT BUỘC — 36 log suite cũ ĐÃ ARCHIVE (không dùng lại được):
  36 log file chạy trên cây TRƯỚC khi sửa nhãn (index md5 `9c0f2ff5…`); cổng
  test_p0_provenance_gate.js (dòng 214-228) đòi MỌI file có dòng PROVENANCE
  đúng bundle HIỆN TẠI — giữ lại 36 log cũ thì cổng FAIL oan + đếm §2.2 bị
  trùng dòng. Đã chuyển 36 log + log tổng cũ vào
  `scratch-v308/suite_v308_pre_label_fix_logs/` (kèm README ghi lý do) và đổi
  tên log tổng → `scratch-v308/suite_v308_pre_label_fix.log`. Thư mục
  suite_v308/ trống; suite gộp cuối sẽ chạy lại toàn bộ 601 file trên cây mới
  (index md5 `632d843e…`). Trong 36 log: 33 có TONG/TỔNG đầy đủ, 3 dở
  (test_account, test_account_top, test_ai_grading_v104).

## 5. KHÔNG đẩy live, KHÔNG merge, KHÔNG sửa nội dung Đợt B.
