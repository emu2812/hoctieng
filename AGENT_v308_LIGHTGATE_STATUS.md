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
- `run_light_gate_v308.sh` (11.228 byte, `bash -n` OK, +x).
- `scratch-v308/light_gate_smoke.md` (7.430 byte).
- `AGENT_v308_LIGHTGATE_STATUS.md` (file này).

## 3. Chạy thật (QT-40) — ĐANG CHẠY (lần 1, bắt đầu 23:54:56Z 19/12 = 06:54:56 +07 20/12)
- Log chính: `scratch-v308/light_gate_v308.log`; log từng cổng:
  `scratch-v308/light_gate_v308/<file>.log`. Bundle PROVENANCE-BASE
  `57ef1297…` (index.html md5 `632d843e…` — đúng cây sau sửa nhãn "50 Viết").
- RAM lúc bắt đầu: **163 MB**. Runner đã chứng minh: lockfile riêng hoạt động,
  PROVENANCE-BASE ghi đúng, resume-skip chưa dùng (lần 1).
- ĐÃ XONG (tính tới 23:55Z):
  - test_p0_grid_version.js (P0-5): exit=0, fails=0, **TONG 16 PASS 16 FAIL 0**,
    time=2s, peakRSS=0MB (chưa kịp đo — cổng chạy 2s, polling 2s/lần không bắt
    được mẫu; giới hạn đo đã biết, xem §4).
  - test_p0_provenance_gate.js (P0-2, quét tĩnh): exit=0, fails=0,
    **TONG 5 PASS 5 FAIL 0**, time=2s, peakRSS=3MB. → Baseline TBD lần đầu:
    **5/5/0** (chờ parent xác nhận rồi đưa vào bảng baseline trong runner).
- ĐANG CHỜ RAM: test_p0_change_workflow.js (pin-audit, cần ≥ 800 MB) — RAM
  220 → 190 → 217 MB (lan 1–3/20). Nếu hết 20×60s mà RAM vẫn < 800 MB thì
  runner DỪNG exit 2 rõ ràng (không chạy cố); thử lại sau khi RAM hồi
  (thường sau redeploy VM, ~1,2 GB).
- (ghi tiếp sau khi runner tiến thêm: kết quả từng cổng + tổng, RSS, thời gian)

## 4. Chưa xong / giới hạn
- Đo peak RSS: polling /proc mỗi 2s — cổng chạy ≤ 2s có thể cho peakRSS=0MB
  (chưa kịp đo, không phải 0 thật). Cổng jsdom chạy hàng chục giây trở lên thì
  đo được. Cải tiến sau (v1.1 runner): polling 0,5s — KHÔNG sửa runner trong
  lúc đang chạy (bash đọc script dần, sửa giữa chừng có thể hỏng lần chạy).
- Cổng nhẹ v308 vẫn nạp đủ cây qua jsdom ở P0-1/3/4/6 + khói (xem §0, quyết
  JSON 06:51) — guard 800 MB vẫn cần cho tới khi viết lại cổng theo JSON.
- **Đo thử hướng JSON (Linh 06:51) — số thật, 20/12 ~07:00:** đọc + parse toàn
  bộ 51 file JSON trong `scratch-admin/data/` (24,3 MB): **964 ms, RSS 95,7 MB,
  heap 8,8 MB** (node -e, đo bằng process.memoryUsage). So với đường jsdom
  (guard 800 MB, heap 1024): nhẹ hơn ~8 lần. → Quyết JSON là đúng hướng, có số
  đo ủng hộ. **CẢNH BÁO:** JSON này là bản tách GĐ0 ngày 18/12 từ live v305 —
  ĐÃ CŨ (còn 2 ID video chết đã thay ở v307); muốn làm cổng theo JSON thì phải
  tách lại từ cây nháp hiện tại trước, không dùng thẳng bản này.
- (ghi tiếp sau)
