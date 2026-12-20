# Full suite cho v308 (P0-2: provenance).
# Copy tu run_suite_v307.sh + them provenance: moi test ghi 1 dong PROVENANCE vao log tong
# (file test, PROBE_BASE, md5 cua index.html/content.js/content-new.js/sw.js/config.js/g71_*.js
# va bundle hash chung). Cổng test_p0_provenance_gate.js doc log nay de dam bao "0 FAIL"
# la do test that da nap dung cay nhap — chong nhiem nhu v305 (test_v215_c/f chay tren
# snapshot 17/11 ma van dem 0 FAIL).
# Chay tuan tu, log tung file, resume-safe: chi bo qua file da co log VA co dong tong ket TONG
# (file co log nhung chua co TONG la chua chay xong — chay lai).
# Heap 4096 cho toan bo, rieng test_v267_practice.js heap 5632, timeout 300s.
# export PROBE_BASE de test_v215_c / test_v215_f nap cay that.
# SỬA 19/12 (dry-run thật phát hiện): bản trước có backslash thừa trước mọi dấu " trong
# vòng lặp (lỗi syntax dòng 32, runner chết ngay khi chạy) — viết lại sạch, giữ nguyên
# logic provenance + bundle (bundle 9c9d3213626c68218beb32a34f6492de không đổi).
# SỬA 20/12 (§12 integrator, QT-38): (1) lockfile flock — chặn 2 lần chạy suite / chạy tay
# chồng nhau (OOM gốc R6 tối 19/12: 5 child + chạy tay cùng lúc, mỗi node 0,8–1,2 GB);
# (2) RAM guard trước mỗi file — available < 2 GB thì chờ tối đa 10×60s, vẫn thiếu thì
# dừng có thông báo rõ, không để kernel OOM-kill giữa file rồi log dở; (3) resume nhận cả
# ^TONG và ^TỔNG (có dấu) — dry-run trên log cũ: ^TONG 227 file, ^TỔNG 82 file, hợp 309
# (old resume bỏ sót 82 file chỉ có TỔNG, chạy lại thừa); (4) bundle tính lại theo cây
# hiện tại (không hardcode — cây đã đổi sau V-BB-3, bundle run2 không còn đúng).
cd /home/hatch/workspace/ielts-rebuild
mkdir -p scratch-v308/suite_v308
[ -f scratch-v308/suite_v308.log ] || : > scratch-v308/suite_v308.log
# --- §12.1 lockfile (flock, không chặn): 1 suite chạy tại 1 thời điểm ---
exec 9>scratch-v308/suite_v308.lock
if ! flock -n 9; then
  echo "SUITE-V308 DANG CHAY (lock scratch-v308/suite_v308.lock) — thoat, khong chay chong"
  exit 1
fi
# --- §12.2 RAM guard: available < 2000 MB thì chờ, tối đa 10 lần x 60s ---
ram_guard() {
  tries=0
  while :; do
    avail=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
    if [ "$avail" -ge 2000 ]; then return 0; fi
    tries=$((tries+1))
    if [ "$tries" -gt 10 ]; then
      echo "RAM GUARD: available ${avail} MB < 2000 MB sau 10 lan cho (10 phut) — DUNG suite, khong de kernel OOM-kill giua file" | tee -a scratch-v308/suite_v308.log
      exit 2
    fi
    echo "RAM GUARD: available ${avail} MB < 2000 MB — cho 60s (lan $tries/10)" >> scratch-v308/suite_v308.log
    sleep 60
  done
}
export NODE_PATH_JSDOM=/home/hatch/workspace/tools/jsdomtest/node_modules
export NODE_PATH_CANVAS=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules
export V273_DIR=/home/hatch/workspace/ielts-rebuild
export PROBE_BASE=$V273_DIR
CANVAS_FILES="test_chang10_bark.js test_chang10_games_fix.js test_games_polish_v105c.js test_games_polish_v105e.js test_games_polish_v105f.js test_ui_v110.js test_v112b_bark.js test_sync_f_games.js test_v117_giai_do.js test_v117b_giai_do_syn.js"
# --- P0-2 provenance: md5 cua cay nhap tai thoi diem chay suite (ghi 1 lan vao dau log) ---
# Thu tu file CO DINH: 5 file co dinh + g71_*.js sap xep — cổng test_p0_provenance_gate.js
# tinh bundle theo dung thu tu nay, neu doi thu tu o day phai doi ca o cổng.
PROV_FILES="index.html content.js content-new.js sw.js config.js $(ls g71_*.js | sort)"
PROV_MD5=$(md5sum $PROV_FILES 2>/dev/null | awk '{print $2"="$1}' | tr '\n' ' ')
BUNDLE=$(echo "$PROV_MD5" | md5sum | cut -d' ' -f1)
if ! grep -q "^PROVENANCE-BASE bundle=$BUNDLE " scratch-v308/suite_v308.log 2>/dev/null; then
  echo "PROVENANCE-BASE bundle=$BUNDLE PROBE_BASE=$PROBE_BASE $PROV_MD5" >> scratch-v308/suite_v308.log
fi
n=0
for f in test_*.js; do
  n=$((n+1))
  # --- §12.3 resume nhận cả ^TONG và ^TỔNG (có dấu) ---
  if [ -f "scratch-v308/suite_v308/$f.log" ] && grep -qE "^TONG|^TỔNG" "scratch-v308/suite_v308/$f.log"; then echo "[$n] $f da co log + TONG, bo qua"; continue; fi
  case " $CANVAS_FILES " in *" $f "*) export NODE_PATH="$NODE_PATH_CANVAS";; *) export NODE_PATH="$NODE_PATH_JSDOM";; esac
  # --- SP-6 (NG-11) heartbeat: 1 dòng timestamp trước mỗi test, để phát hiện khoảng trống
  # do VM restart (log không có heartbeat >10 phút = suite đã chết, không phải "đang chạy").
  echo "HEARTBEAT $(date -u +%Y-%m-%dT%H:%M:%SZ) [$n] $f" >> scratch-v308/suite_v308.log
  ram_guard
  if [ "$f" = "test_v267_practice.js" ]; then
    export NODE_OPTIONS="--max-old-space-size=5632 --expose-gc"; tmo=300
  else
    export NODE_OPTIONS="--max-old-space-size=4096 --expose-gc"; tmo=180
  fi
  timeout $tmo node "$f" > "scratch-v308/suite_v308/$f.log" 2>&1
  code=$?
  tong=$(grep -hE "^TONG|^TỔNG" "scratch-v308/suite_v308/$f.log" | tail -1)
  fails=$(grep -cE "^FAIL |^FAIL:" "scratch-v308/suite_v308/$f.log" || true)
  echo "$f exit=$code fails=$fails ${tong}" >> scratch-v308/suite_v308.log
  echo "PROVENANCE $f PROBE_BASE=$PROBE_BASE bundle=$BUNDLE" >> scratch-v308/suite_v308.log
  echo "[$n] $f exit=$code fails=$fails"
done
echo "SUITE-V308 DONE: $(ls test_*.js | wc -l) files" >> scratch-v308/suite_v308.log
echo "DONE"
