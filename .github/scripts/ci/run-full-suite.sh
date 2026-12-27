#!/usr/bin/env bash
# Suite day du 591 file — chay trong CI khi co nhan "kiem-day-du" hoac dispatch.
#
# TRANG THAI (18/12/2026, GĐ1): cay test 591 file HIEN CHUA NAM TRONG REPO
# (test nam trong cay nhap ~/workspace/ielts-rebuild; baseline v305 lai bi
# nhiem vi nhieu test nap content.js cu tu english-web-standalone). Vi vay
# job nay CHI chay duoc khi thu muc tests/ da co trong repo (GĐ2). Neu chua co,
# script thoat 2 voi thong bao ro rang — KHONG gia vo PASS.
#
# Khi tests/ da co, cach chay ke thua run_suite_gd0_v2.sh (verify-gd0/):
#  - Dung cay test RIENG (staging dir): copy file web o HEAD + output build
#    cua PR vao staging, KHONG chay tren cay that, KHONG nap file cu.
#  - Export moi env duong dan ve staging (PROBE_BASE, TP_DIR, V270_DIR,
#    V282_DIR, TC_DIR, V258_DIR, DRAFT_DIR, TPW_DIR, V273_DIR, V284_DIR,
#    PROBE_LIVE, PROBE_CONTENT_NEW, CN_PATH, PROBE_CN; CN_FILE=content-new.js).
#    TUYET DOI KHONG export PROBE_ORIG, V196_REGEN_EXPECTED, V201_DUMP_DIFFS,
#    V201_DUMP_E (se kich hoat tai sinh snapshot / dump diff).
#  - Resume-safe: chi bo qua file khi log cua no da co dong ^TONG hoac
#    "^== TỔNG:"; file khong in TONG LUON chay lai (xem no_tong_files.txt).
#  - Heap 4096 toan bo, rieng test_v267_practice.js heap 5632, timeout 300s.
#  - Chuan dat: 0 FAIL that (FAIL co san / pin cu duoc phan loai rieng, khong lap).
#
# Dung: ./run-full-suite.sh <repo-root> <staging-dir> <log-dir>
set -euo pipefail
REPO="${1:?repo-root}"; STAGE="${2:?staging-dir}"; LOGDIR="${3:?log-dir}"
TESTS="$REPO/tests"
if [ ! -d "$TESTS" ]; then
  echo "CHUA-CO-TESTS: thu muc tests/ chua co trong repo — suite day du chua chay duoc trong CI."
  echo "Chay tam tren may CI noi bo theo scratch-admin/verify-gd0/run_suite_gd0_v2.sh"
  echo "roi gui ket qua ve qua repository_dispatch truoc khi merge."
  exit 2
fi
mkdir -p "$STAGE" "$LOGDIR"
cp -a "$REPO/index.html" "$REPO/config.js" "$REPO/sw.js" "$REPO"/g71_*.js "$REPO"/pronunciada* "$STAGE/" 2>/dev/null || true
cp -a "$REPO/build/out/content.js" "$REPO/build/out/content-new.js" "$STAGE/"
cp -a "$TESTS"/test_*.js "$STAGE/" 2>/dev/null || true
cd "$STAGE"
export PROBE_BASE="$STAGE" TP_DIR="$STAGE" V270_DIR="$STAGE" V282_DIR="$STAGE" \
  TC_DIR="$STAGE" V258_DIR="$STAGE" DRAFT_DIR="$STAGE" TPW_DIR="$STAGE" \
  V273_DIR="$STAGE" V284_DIR="$STAGE" PROBE_LIVE="$STAGE" \
  PROBE_CONTENT_NEW="$STAGE/content-new.js" CN_PATH="$STAGE/content-new.js" \
  PROBE_CN="$STAGE/content-new.js"
export CN_FILE="content-new.js"
export NODE_PATH_JSDOM="$REPO/tests/node_modules"
export NODE_PATH_CANVAS="$REPO/tests/node_modules"
# SUA 26/12 (infra-fix): ban cu chi export NODE_PATH_JSDOM/NODE_PATH_CANVAS
# (bien tu dat, khong test nao doc) ma khong export NODE_PATH — Node chi
# giai require("jsdom") qua NODE_PATH hoac node_modules ke ben file test.
# Cay test rieng o $STAGE khong co node_modules ke ben nen 566 file chet
# "Cannot find module 'jsdom'" tren CI (PR #27). Them NODE_PATH dung
# (giong run-shard.sh) + kiem tra som: neu jsdom chua co thi tu cai
# (de chay cuc bo cung duoc), khong de loi setup bien thanh hang tram
# crash test 20 phut sau.
export NODE_PATH="$REPO/tests/node_modules"
if ! NODE_PATH="$REPO/tests/node_modules" node -e "require('jsdom')" 2>/dev/null; then
  echo "jsdom chua co trong $REPO/tests/node_modules — dang cai jsdom@30.1.3 ..."
  (cd "$REPO/tests" && npm install jsdom@30.1.3 --no-save --no-audit --no-fund --no-progress)
  NODE_PATH="$REPO/tests/node_modules" node -e "require('jsdom');console.log('jsdom OK sau khi cai')" || { echo "FAIL: khong cai duoc jsdom — chay 'cd $REPO/tests && npm install jsdom@30.1.3' tay roi chay lai" >&2; exit 2; }
fi
TOTALLOG="$LOGDIR/suite-day-du.log"
: > "$TOTALLOG"
N=0; FAILN=0
for t in test_*.js; do
  N=$((N+1))
  log="$LOGDIR/$t.log"
  if [ -f "$log" ] && { grep -q '^TONG' "$log" || grep -q '^== TỔNG:' "$log"; }; then
    echo "$t skip=1" >> "$TOTALLOG"; continue
  fi
  heap=4096; [ "$t" = "test_v267_practice.js" ] && heap=5632
  set +e
  timeout 300 node --max-old-space-size=$heap "$t" > "$log" 2>&1
  ec=$?
  set -e
  echo "$t exit=$ec" >> "$TOTALLOG"
  grep -q '^TONG' "$log" || true
  if [ $ec -ne 0 ]; then FAILN=$((FAILN+1)); fi
done
echo "== TONG suite-day-du: $N file, exit!=0: $FAILN (xem $TOTALLOG; FAIL that phai phan loai rieng, khong lap)"
[ "$FAILN" -eq 0 ]
