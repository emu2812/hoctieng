# AGENT_v308_LIGHTGATE_STATUS.md — Cổng nhẹ v308

Người làm: agent cổng nhẹ v308 (subagent). Bắt đầu: 20/12/2026 ~06:50.
Quyết Linh 06:48 20/12: làm cổng nhẹ TRƯỚC, rồi mới chuyển bộ đầy đủ lên GitHub.
Bối cảnh RAM lúc bắt đầu: available **235 MB** (tổng 8 GB, dùng 7.762 MB;
~7 GB do cell khác giữ, không dọn được — parent đo 06:46: máy mình chỉ ~400 MB).
Bộ suite đầy đủ dừng 01:04 20/12 do RAM guard, mới xong 36/601 file.

## 0. Đã đọc
- ~/workspace/QUY_TAC_DUNG.md (QT-38, QT-40).
- scratch-v308/QUY_TRINH_THEM_SUA.md §2 (chạy suite + báo số).
- AGENT_v308_FINAL_SUITE_STATUS.md §1 (runner đã sửa: lockfile, RAM guard,
  resume TỔNG) + §2 (suite chờ RAM, redeploy 3 lần) + §4 (nhãn "50 Viết" đã
  sửa 06:22 theo §17, index.html md5 mới 632d843e…).
- Quyết mới của Linh 06:51 20/12 (parent ghi vào MEMORY.md sau khi giao brief):
  test chỉ kiểm DỮ LIỆU thì đọc thẳng JSON (đã tách từ 18/12), không nạp file
  22 MB; chỉ test kiểm hành vi hiển thị mới cần nạp đủ. → Ghi vào
  light_gate_smoke.md §4 làm hướng tiếp theo; KHÔNG viết lại cổng P0 trong
  đợt này (ngoài phạm vi brief, cần kiểm riêng).

## 1. Thiết kế cổng nhẹ (đã xong)
- Runner duy nhất: `run_light_gate_v308.sh` (gốc cây nháp, `bash -n` OK, +x).
  Lockfile riêng `scratch-v308/light_gate_v308/light_gate_v308.lock` (không
  đụng runner suite đầy đủ). Resume-safe (bỏ qua cổng đã có log + TONG).
  `--fresh` chạy lại hết.
- Chống chạy chồng suite đầy đủ: trước mỗi cổng kiểm lock
  `scratch-v308/suite_v308.lock` (flock không chặn, qua subshell) — suite đang
  chạy thì chờ tối đa 20×60s rồi dừng (tránh OOM gốc R6 tối 19/12).
- RAM guard trước mỗi cổng: jsdom/vm cần available ≥ 800 MB, cổng thuần fs
  cần ≥ 200 MB; chờ tối đa 20×60s rồi DỪNG rõ ràng exit 2, không chạy cố.
- Heap 1024 (jsdom/vm), 512 (thuần fs); timeout 300s/cổng; đo peak RSS
  (VmHWM) bằng polling /proc trong lúc chạy (không có /usr/bin/time trên máy).
- PROVENANCE-BASE cùng công thức run_suite_v308.sh (ghi đầu log chính).
- Thứ tự: grid (P0-5, fs) → provenance (P0-2, CHỈ quét tĩnh, KHÔNG
  --suite-log: cổng đòi đủ 601 file có PROVENANCE, log cổng nhẹ chỉ có ~32
  file nên --suite-log sẽ FAIL oan) → pin-audit (vm, chế độ kiểm, KHÔNG
  --measure) → P0-1 → P0-3 → P0-4 → P0-6 → khói 25 file.
  Lệch §0.4 có lý do: cổng nhẹ chạy TRƯỚC để vẫn cho tín hiệu khi RAM quá ít
  cho jsdom; các cổng jsdom giữ đúng thứ tự §0.4. Cổng trước đỏ KHÔNG chặn
  cổng sau — cổng nhẹ báo toàn bộ bức tranh, phân loại KNOWN/NEW ở cuối.
- Baseline FAIL đã biết nhúng trong runner: P0-1: 0, P0-3: 11, P0-4: 5,
  P0-5: 0, pin-audit: 0, khói: 0 mỗi file. TBD (lần chạy đầu ghi nhận, parent
  xác nhận sau, KHÔNG tự ghi baseline): P0-2 quét tĩnh, P0-6.
- Khói: 25 file, xem `scratch-v308/light_gate_smoke.md` (lý do chọn từng file
  + danh sách loại + lý do loại). Phủ: EN 5, ZH 3, TC 4, TP 4, Track 5 1,
  trang chủ/UI 4, game/cổng UI/trộn 4.

## 2. File đã giao
- `run_light_gate_v308.sh` (12.382 byte, v1.2, `bash -n` OK, +x).
- `scratch-v308/light_gate_smoke.md` (7.430 byte).
- `AGENT_v308_LIGHTGATE_STATUS.md` (file này).
- Log chạy thật: `scratch-v308/light_gate_v308.log` + 32 log từng cổng
  trong `scratch-v308/light_gate_v308/`.

## 3. Chạy thật (QT-40) — XONG, VERDICT: PASS (00:31:36Z 20/12)
- Log chính: `scratch-v308/light_gate_v308.log`; log từng cổng:
  `scratch-v308/light_gate_v308/<file>.log`. Bundle PROVENANCE-BASE
  `57ef1297…` (index.html md5 `632d843e…` — đúng cây sau sửa nhãn "50 Viết").
- Diễn biến 3 lần chạy (resume-safe, cùng log chính):
  - **Lần 1** (06:54:56 +07): grid 16/16 + provenance 5/5/0 xong; pin-audit
    chờ RAM (available 130–220 MB, lan 1–7/20) → RAM hồi sau redeploy
    (~2.450 MB), chạy tiếp P0-1/3/4/6 + khói tới test_v191; **VM redeploy
    00:14Z giết runner giữa chừng** (uptime 0 phút). Phát hiện: v212 +
    content_books abort exit=134 (heap OOM ở 1024).
  - **Lần 2** (resume, ~00:14Z): v212 + content_books PASS ở heap 2048
    (94 + 40 checks, 0 FAIL); phát hiện thêm 3 file abort exit=134 ở heap
    1024: v267_home, home_unified_v92, expand19_ui_gate. Tổng kết lần 2:
    GATES-RUN=22, GATES-FAIL=4, TOTAL-FAIL=19, LECH-BASELINE=1
    (pin-audit: bảng đo cũ do index.html đổi sau sửa nhãn), THIEU-LOG=10
    (7 file không in dòng tổng + 3 file abort) → VERDICT FAIL (đúng thiết
    kế: tổng kết không bỏ sót).
  - **Sửa runner v1.2 (KHÔNG sửa trong lúc chạy):** heap 2048 cho 5 file
    (v212, content_books, v267_home, home_unified_v92, expand19);
    resume + tổng kết chấp nhận dòng TOTAL (một số file chỉ in TOTAL);
    tổng kết chấp nhận file exit=0 nhưng không in dòng tổng
    (KHONG-CO-TONG — tính theo exit + số FAIL); polling RSS 2s → 0,5s.
    **--measure lại pin-audit** (đúng quy trình §1.5.1 — bảng đo cũ sau khi
    sửa nhãn "50 Viết"; p0_measured_counts.json viết lại, vm keys=36,
    canonical keys=15) → pin-audit **7/7 PASS**.
  - **Lần 3** (resume, ~00:28Z): chỉ chạy lại pin-audit + 7 file không
    in dòng tổng + 3 file heap 2048; còn lại bỏ qua. **Tổng kết cuối:
    GATES-RUN=32, GATES-FAIL=3, TOTAL-FAIL=18, LECH-BASELINE=0,
    THIEU-LOG=0 → VERDICT: PASS (exit 0).**
- Kết quả từng cổng (lần 3, 00:31:36Z):
  - P0-5 grid: 16/16 PASS, 2s, peakRSS 0MB (chưa kịp đo — xem §4).
  - P0-2 provenance (quét tĩnh): **TONG 5 PASS 5 FAIL 0**, 2s, 3MB →
    baseline TBD lần đầu **5/5/0** (chờ parent xác nhận).
  - Pin-audit: **TONG 7 PASS 7 FAIL 0**, 1s, 132MB (sau --measure).
  - P0-1 banned_ids: **TONG 39 PASS 39 FAIL 0**, 8s, 622MB.
  - P0-3 rule_sweep: **TONG 24 PASS 13 FAIL 11**, 8s, 717MB →
    KHỚP baseline 11 (lỗi Đợt B đã biết).
  - P0-4 canonical: **TONG 71 PASS 66 FAIL 5**, 8s, 612MB →
    KHỚP baseline 5 (lỗi Đợt B đã biết).
  - P0-6 new_content: **TONG 7 PASS 5 FAIL 2**, 8s, 544MB →
    baseline TBD lần đầu **7/5/2** (chờ parent xác nhận; khớp 6 điểm thiếu
    đã biết trong báo cáo P0).
  - Khói 25 file: **TẤT CẢ 0 FAIL.** EN: v266_en (638MB, 5s), v212
    TOTAL 94 (1.997MB, 85s), v225 (1.225MB, 25s), v284_en (631MB, 5s),
    v254_en TOTAL 48 (642MB, 10s). ZH: u7 (896MB, 10s), v134 28/28
    (674MB, 14s), content_books TOTAL 40 (1.777MB, 78s). TC: expand2 12/12
    (613MB, 12s), v127 24/24 (1.049MB, 24s), v191 (1.185MB, 21s),
    v226 (1.154MB, 16s). TP: v266 TOTAL 58 (629MB, 8s), v254 (625MB, 5s),
    v284_tp TOTAL 116 (623MB, 6s), expand16_L6 32/32 (595MB, 8s).
    Track 5: v289 38 (626MB, 6s). Trang chủ/UI: v267_home TOTAL 101
    (2.230MB, 67s), home_unified_v92 80 PASS (1.748MB, 33s),
    interface_roadmap 27 PASS (654MB, 8s), v161 34 (1.193MB, 24s).
    Khác: parroto 42 PASS (899MB, 13s), expand19 36 PASS (1.806MB, 37s),
    don_lon_xon TOTAL 62 (1.141MB, 22s), v283 TOTAL 69 (623MB, 5s).
    7 file không in dòng tổng (v266_en, v225, v284_en, u7, v191, v226,
    v254_tp) được tính theo exit=0 + 0 FAIL (KHONG-CO-TONG).
- Thời gian: lần 1+2+3 gộp ~37 phút tường (gồm ~20 phút chờ RAM lần 1 +
  redeploy giết lần 1); thời gian chạy cổng thật ~10 phút. RAM available
  trong lúc chạy: 130 MB → 2.450 MB (sau redeploy) → 1.352 MB cuối.
- **Lưu ý trung thực về "≤ 1 GB":** guard trước mỗi cổng là 800 MB và heap
  giới hạn 1024 (2048 cho 5 file nặng), nhưng peak RSS (VmHWM, gồm bộ nhớ
  native của jsdom) của từng file đơn lẻ lên tới **2.230 MB**
  (v267_home), 1.997 MB (v212), 1.806 MB (expand19). Cổng "nhẹ" ở chỗ chạy
  tuần tự một file một lúc + guard RAM, KHÔNG phải ở chỗ mỗi file chỉ tốn
  ≤ 1 GB. Muốn nhẹ thật thì phải viết lại theo JSON (xem §4 — đo thật
  95,7 MB cho toàn bộ dữ liệu).

## 4. Chưa xong / giới hạn
- Đo peak RSS: polling /proc **đã đổi 2s → 0,5s ở runner v1.2**; cổng grid
  chạy 2s vẫn cho peakRSS=0MB (chưa kịp đo — không phải 0 thật). Cổng jsdom
  chạy hàng chục giây trở lên thì đo được.
- Cổng nhẹ v308 vẫn nạp đủ cây qua jsdom ở P0-1/3/4/6 + khói (xem §0, quyết
  JSON 06:51) — guard 800 MB vẫn cần cho tới khi viết lại cổng theo JSON.
  Peak RSS từng file tới 2.230 MB (xem §3) — "≤ 1 GB" chỉ đúng cho
  guard/heap, không đúng cho RSS thực.
- **Đo thử hướng JSON (Linh 06:51) — số thật, 20/12 ~07:00:** đọc + parse toàn
  bộ 51 file JSON trong `scratch-admin/data/` (24,3 MB): **964 ms, RSS 95,7 MB,
  heap 8,8 MB** (node -e, đo bằng process.memoryUsage). So với đường jsdom
  (guard 800 MB, heap 1024): nhẹ hơn ~8 lần. → Quyết JSON là đúng hướng, có số
  đo ủng hộ. **CẢNH BÁO:** JSON này là bản tách GĐ0 ngày 18/12 từ live v305 —
  ĐÃ CŨ (còn 2 ID video chết đã thay ở v307); muốn làm cổng theo JSON thì phải
  tách lại từ cây nháp hiện tại trước, không dùng thẳng bản này.
- **Baseline TBD chờ parent xác nhận** (runner KHÔNG tự ghi baseline):
  P0-2 quét tĩnh **5/5/0**; P0-6 **7/5/2**. Sau khi parent xác nhận, đưa
  vào `known_fail()` trong runner (P0-2: 0; P0-6: 2).
- File runner hiện tại: `run_light_gate_v308.sh` v1.2 (đã sửa 4 chỗ sau lần 2:
  heap 2048 cho 5 file, resume + tổng kết chấp nhận TOTAL, tổng kết chấp
  nhận KHONG-CO-TONG khi exit=0, polling RSS 0,5s). `bash -n` OK, +x.
- Còn lại cho parent: (1) xác nhận 2 baseline TBD; (2) bộ suite đầy đủ
  chuyển lên GitHub (việc khác, không phải của agent này); (3) viết lại
  cổng theo JSON sau khi tách lại dữ liệu từ cây hiện tại.
