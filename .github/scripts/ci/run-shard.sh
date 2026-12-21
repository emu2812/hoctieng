#!/usr/bin/env bash
# run-shard.sh — chay 1 shard cua bo kiem tra day du tren GitHub Actions.
# Dung: bash run-shard.sh <shard-id> <repo-root>
#   shard-id: 1-8 | trial | trial-parity
#   repo-root: thu muc checkout cua nhanh (vd $GITHUB_WORKSPACE)
# Che do chi xay stage (cho job aggregate): bash run-shard.sh stage-only <repo-root>
#
# Thiet ke (xem tests/SUITE_ACTIONS.md):
# - STAGE va LOGDIR la duong dan CO DINH (/tmp/hoctieng-stage, /tmp/hoctieng-logs)
#   tren moi runner, de PROBE_BASE/PROVENANCE-BASE khop nhau giua cac job
#   (cong provenance o job aggregate doi PROBE_BASE trong log == --dir).
# - Stage mo phong dung bo cuc cay nhap: file runtime + TOAN BO test_*.js
#   (601 file) + JSON goc + scratch-*/ nam cung thu muc, de test doc qua
#   __dirname, DIR, BASE deu dung.
# - Symlink /home/hatch/workspace/ielts-rebuild -> STAGE (591/601 file
#   hardcode duong dan nay) + symlink cac sibling backup-*/v214-work/v215-work
#   + ielts-push-check + rong-lua-art -> checkout (test doc qua BASE).
# - Env PROBE_BASE/TP_DIR/... -> STAGE (giong run-full-suite.sh GĐ1);
#   KHONG BAO GIO export PROBE_ORIG, V196_REGEN_EXPECTED, V201_DUMP_DIFFS,
#   V201_DUMP_E (se kich hoat tai sinh snapshot / dump diff).
# - RAM guard giong runner local: available < 2000 MB thi cho toi da 10x60s,
#   roi dung exit 2 (khong de kernel OOM-kill giua file).
# - Heap 4096 (rieng test_v267_practice.js 5632), timeout 180s (300s cho v267).
# - Moi file: log rieng + dong "[n] file exit=X fails=Y <TONG>" + dong
#   "PROVENANCE file PROBE_BASE=... bundle=..." vao shard log (giong
#   run_suite_v308.sh) — job aggregate gop cac shard log thanh 1 log tong
#   dung dinh dang voi log local de lenh dem §2.2 dung duoc y het.
# - Exit: 0 neu 0 FAIL va 0 crash; 1 neu co FAIL/crash; 2 neu RAM guard dung.
set -uo pipefail
SHARD="${1:-}"; REPO="${2:-}"
STAGE=/tmp/hoctieng-stage
LOGDIR=/tmp/hoctieng-logs

if [ -z "$SHARD" ] || [ -z "$REPO" ]; then
  echo "Dung: bash run-shard.sh <shard-id|stage-only> <repo-root>"; exit 1
fi

# --- 1. Xay stage ---
rm -rf "$STAGE"; mkdir -p "$STAGE" "$LOGDIR"
cp "$REPO"/index.html "$REPO"/content.js "$REPO"/content-new.js "$REPO"/sw.js "$REPO"/config.js "$STAGE"/ 2>/dev/null || { echo "THIEU file runtime trong checkout"; exit 1; }
cp "$REPO"/g71_*.js "$STAGE"/ 2>/dev/null
cp "$REPO"/pronunciada-vocab-*.js "$STAGE"/ 2>/dev/null
cp "$REPO"/run_suite_v308.sh "$STAGE"/ 2>/dev/null
cp "$REPO"/tests/test_*.js "$STAGE"/
cp "$REPO"/*.json "$STAGE"/ 2>/dev/null || true
cp "$REPO"/*.png "$STAGE"/ 2>/dev/null || true  # run19 v312: test_v311_pwa.js doc icon-192/512.png (PWA-1) — stage truoc day khong copy *.png nen ENOENT crash (11 PASS roi chet o pngSize)
# Giong het goc cay nhap: moi file .js/.txt/.md o goc (track5-pic.js,
# coop_room.js, hsk6_unique_words.txt, BANG_KIEM_DU_DUNG.md, ...) —
# run1 thieu track5-pic.js + hsk6_unique_words.txt (ENOENT); run2 thieu
# BANG_KIEM_DU_DUNG.md + content-new.js.pre-restore (chi copy *.js).
cp "$REPO"/*.js "$STAGE"/ 2>/dev/null || true
cp "$REPO"/*.txt "$STAGE"/ 2>/dev/null || true
cp "$REPO"/*.md "$STAGE"/ 2>/dev/null || true
cp "$REPO"/*.ts "$STAGE"/ 2>/dev/null || true  # run4: test_gd3 doc chat-report-function.ts
cp "$REPO"/*.sql "$STAGE"/ 2>/dev/null || true  # run5: test_gd3 doc chat_reports.sql (BASE + "/ielts-rebuild/chat_reports.sql")
cp "$REPO"/content-new.js.pre-* "$STAGE"/ 2>/dev/null || true
for d in "$REPO"/scratch-*/; do [ -d "$d" ] && cp -a "$d" "$STAGE"/; done
# Thu muc du lieu o goc cay ma test doc (vd sach86-work/toc/*.txt,
# assets/audio/nhac-rung.mp3 — run2 ENOENT vi stage chi copy scratch-*/).
for d in "$REPO"/sach86-work "$REPO"/assets; do
  [ -d "$d" ] && cp -a "$d" "$STAGE"/
done
# Symlink cay goc de duong dan hardcode /home/hatch/... chay duoc.
sudo mkdir -p /home/hatch/workspace
sudo ln -sfn "$STAGE" /home/hatch/workspace/ielts-rebuild
# /tmp/ielts-rebuild: test tinh duong dan anh em cua cay (vd
# test_v270_guest_ai.js: path.join(DIR, "..", "ielts-rebuild")) —
# tren Actions DIR=/tmp/hoctieng-stage nen anh em la /tmp/ielts-rebuild.
ln -sfn "$STAGE" /tmp/ielts-rebuild
# Backup/v214/v215 + ielts-push-check/rong-lua-art phai thay o CA 3 cho
# (run1 thieu ca 3 dang; run5 them 2 thu muc — 11 file doc
# /home/hatch/workspace/ielts-push-check/* + test_rong_lua_art van ENOENT
# o run4 vi vong nay chua co chung, du packager da gom du file trong nhanh):
#  - /home/hatch/workspace/<dir>: test doc duong dan tuyet doi
#    (vd BACKUP = "/home/hatch/workspace/backup-v204-pre")
#  - $STAGE/<dir>: test doc DIR + "/<dir>" (vd test_expand18:
#    BACKUP = DIR + "/backup-expand18-pre-20261031")
#  - /tmp/<dir>: test tinh duong dan anh em cua cay (vd
#    scratch-v230/batch230.js: __dirname/../../backup-v274-pre)
for d in "$REPO"/backup-*/ "$REPO"/v214-work "$REPO"/v215-work "$REPO"/ielts-push-check "$REPO"/rong-lua-art; do
  [ -e "$d" ] || continue
  b=$(basename "$d")
  sudo ln -sfn "$d" "/home/hatch/workspace/$b"
  ln -sfn "$d" "$STAGE/$b"
  ln -sfn "$d" "/tmp/$b"
done
echo "STAGE OK: $(ls "$STAGE" | wc -l) muc, test: $(ls "$STAGE"/test_*.js | wc -l) file"

if [ "$SHARD" = "stage-only" ]; then exit 0; fi

# --- 2. Provenance (giong run_suite_v308.sh, thu tu file CO DINH) ---
PROV_FILES="index.html content.js content-new.js sw.js config.js $(cd "$STAGE" && ls g71_*.js | sort)"
PROV_MD5=$(cd "$STAGE" && md5sum $PROV_FILES 2>/dev/null | awk '{print $2"="$1}' | tr '\n' ' ')
BUNDLE=$(echo "$PROV_MD5" | md5sum | cut -d' ' -f1)
SHARD_LOG="$LOGDIR/shard-$SHARD.log"
echo "PROVENANCE-BASE bundle=$BUNDLE PROBE_BASE=$STAGE $PROV_MD5" > "$SHARD_LOG"
echo "SHARD=$SHARD BUNDLE=$BUNDLE PROBE_BASE=$STAGE" | tee -a "$SHARD_LOG"

# --- 3. Env (giong run-full-suite.sh) ---
export PROBE_BASE="$STAGE" TP_DIR="$STAGE" V270_DIR="$STAGE" V282_DIR="$STAGE"
export TC_DIR="$STAGE" V258_DIR="$STAGE" DRAFT_DIR="$STAGE" TPW_DIR="$STAGE"
export V273_DIR="$STAGE" V284_DIR="$STAGE" PROBE_LIVE="$STAGE"
export PROBE_CONTENT_NEW="$STAGE/content-new.js" CN_PATH="$STAGE/content-new.js"
export PROBE_CN="$STAGE/content-new.js" CN_FILE=content-new.js
# Mot NODE_PATH duy nhat: workflow cai ca jsdom + canvas vao cung
# tests/node_modules tren MOI shard (run2: test shard 3/5 can canvas
# that nhung chi shard 8 co canvas → ctx.strokeText is not a function).
export NODE_PATH="$REPO/tests/node_modules"

ram_guard() {
  tries=0
  while :; do
    avail=$(awk '/MemAvailable/ {print int($2/1024)}' /proc/meminfo)
    if [ "$avail" -ge 2000 ]; then return 0; fi
    tries=$((tries+1))
    if [ "$tries" -gt 10 ]; then
      echo "RAM GUARD: available ${avail} MB < 2000 MB sau 10 lan cho (10 phut) — DUNG shard $SHARD" | tee -a "$SHARD_LOG"
      exit 2
    fi
    echo "RAM GUARD: available ${avail} MB < 2000 MB — cho 60s (lan $tries/10)" >> "$SHARD_LOG"
    sleep 60
  done
}

# --- 4. Chay shard ---
SHARD_FILE="$REPO/tests/shards/shard-$SHARD.txt"
[ -f "$SHARD_FILE" ] || { echo "THIEU danh sach shard: $SHARD_FILE"; exit 1; }
n=0; total_fails=0; crashes=0
while IFS= read -r f; do
  [ -z "$f" ] && continue
  n=$((n+1))
  echo "HEARTBEAT $(date -u +%Y-%m-%dT%H:%M:%SZ) [$n] $f" >> "$SHARD_LOG"
  ram_guard
  if [ "$f" = "test_v267_practice.js" ]; then
    export NODE_OPTIONS="--max-old-space-size=5632 --expose-gc"; tmo=300
  else
    export NODE_OPTIONS="--max-old-space-size=4096 --expose-gc"; tmo=180
  fi
  timeout $tmo node "$STAGE/$f" > "$LOGDIR/$f.log" 2>&1
  code=$?
  tong=$(grep -hE "^TONG|^TỔNG" "$LOGDIR/$f.log" | tail -1)
  fails=$(grep -cE "^FAIL |^FAIL:" "$LOGDIR/$f.log" || true)
  total_fails=$((total_fails + fails))
  # Crash that = thoat != 0 ma khong in FAIL nao (exception/ENOENT/
  # thieu module/timeout). Dinh nghia cu (thieu dong TONG) dem ca test
  # PASS khong in tom tat thanh crash — sai (run1: 373 "crash" trong
  # khi nhieu file exit=0).
  if [ "$code" -ne 0 ] && [ "$fails" -eq 0 ]; then crashes=$((crashes+1)); fi
  echo "[$n] $f exit=$code fails=$fails ${tong}" >> "$SHARD_LOG"
  echo "PROVENANCE $f PROBE_BASE=$STAGE bundle=$BUNDLE" >> "$SHARD_LOG"
  echo "[$n] $f exit=$code fails=$fails"
done < "$SHARD_FILE"
echo "SHARD-$SHARD DONE: $n files, FAIL=$total_fails, crash=$crashes" | tee -a "$SHARD_LOG"
[ "$total_fails" -eq 0 ] && [ "$crashes" -eq 0 ]
