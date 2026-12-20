#!/usr/bin/env bash
# aggregate-suite.sh — gop log cac shard + cong provenance + tom tat gop.
# Dung: bash aggregate-suite.sh <repo-root>
#   (chay trong job aggregate, sau khi download-artifact da dua tat ca
#   shard-*-logs ve /tmp/hoctieng-all-logs/)
# - Xay stage giong shard runner (run-shard.sh stage-only) de cong
#   provenance tinh bundle/md5 tren dung cay nhu cac shard.
# - Gop: cat shard-*.log -> /tmp/hoctieng-logs/combined-suite.log
#   (dung dinh dang log local de lenh dem §2.2 dung duoc y het).
# - Cong provenance: node tests/test_p0_provenance_gate.js
#   --dir /tmp/hoctieng-stage --suite-log combined-suite.log
#   NGOAI LE DUY NHAT DUOC CHAP NHAN: cong bao thieu dong PROVENANCE cua
#   test_pronounce_v5.js — file local-only (import Edge Function tu cay cu,
#   khong chay tren Actions theo thiet ke, xem tests/SUITE_ACTIONS.md).
#   Neu do la FAIL duy nhat cua cong thi van coi la DAT (ghi ro).
# - Exit: 0 neu 0 FAIL + 0 crash + cong dat (tru ngoai le tren);
#   1 neu co FAIL/crash/cong that su hong.
set -uo pipefail
REPO="${1:-}"
STAGE=/tmp/hoctieng-stage
LOGDIR=/tmp/hoctieng-logs
ALL_LOGS=/tmp/hoctieng-all-logs
[ -n "$REPO" ] || { echo "Dung: bash aggregate-suite.sh <repo-root>"; exit 1; }

bash "$(dirname "$0")/run-shard.sh" stage-only "$REPO" || exit 1
mkdir -p "$LOGDIR"
COMBINED="$LOGDIR/combined-suite.log"
: > "$COMBINED"
for l in "$ALL_LOGS"/shard-*.log; do
  [ -f "$l" ] && cat "$l" >> "$COMBINED"
done
echo "COMBINED: $(grep -c . "$COMBINED") dong tu $(ls "$ALL_LOGS"/shard-*.log 2>/dev/null | wc -l) shard log"

# --- Tom tat gop (giong §2.2 QUY_TRINH_THEM_SUA.md) ---
files=$(grep -cE "^\[[0-9]+\] test_.*\.js exit=" "$COMBINED" || true)
fails_total=$(awk '/^\[[0-9]+\] test_.*\.js exit=/ {match($0, /fails=([0-9]+)/, a); s+=a[1]} END {print s+0}' "$COMBINED")
# Crash that = thoat != 0 ma fails=0 (exception/ENOENT/thieu module/
# timeout). Dinh nghia cu (thieu dong TONG/TỔNG) dem ca test PASS
# khong in tom tat thanh crash — sai (run1: 373 "crash" trong khi
# nhieu file exit=0). So khong dong TONG chi in them de tham khao.
crash_files=$(grep -E "^\[[0-9]+\] test_.*\.js exit=" "$COMBINED" | awk '{match($0, /exit=([0-9]+)/, e); match($0, /fails=([0-9]+)/, f); if (e[1]+0 != 0 && f[1]+0 == 0) c++} END {print c+0}')
no_summary=$(grep -E "^\[[0-9]+\] test_.*\.js exit=" "$COMBINED" | grep -vcE "TONG|TỔNG" || true)
echo "== TONG GOP: $files file, FAIL=$fails_total, crash=$crash_files (khong dong TONG: $no_summary)"
grep -E "^\[[0-9]+\] test_.*\.js exit=" "$COMBINED" | awk '{match($0, /fails=([0-9]+)/, a); if (a[1]+0>0) print}' | head -30

# --- Cong provenance ---
GATE_OUT="$LOGDIR/gate-provenance.log"
node "$REPO/tests/test_p0_provenance_gate.js" --dir "$STAGE" --suite-log "$COMBINED" > "$GATE_OUT" 2>&1
gate_code=$?
cat "$GATE_OUT"
if [ "$gate_code" -eq 0 ]; then
  echo "GATE provenance: DAT"
  gate_ok=1
else
  # Chi chap nhan FAIL duy nhat: thieu PROVENANCE cua test_pronounce_v5.js.
  fail_lines=$(grep -c "^FAIL:" "$GATE_OUT" || true)
  only_missing=$(grep "^FAIL: mọi test đều có dòng PROVENANCE" "$GATE_OUT" | grep -c "thiếu: test_pronounce_v5.js" || true)
  other_fail=$(grep "^FAIL:" "$GATE_OUT" | grep -vc "mọi test đều có dòng PROVENANCE" || true)
  if [ "$fail_lines" -eq 1 ] && [ "$only_missing" -eq 1 ] && [ "$other_fail" -eq 0 ]; then
    echo "GATE provenance: DAT (ngoai le da ghi nhan: thieu PROVENANCE cua test_pronounce_v5.js — file local-only, khong chay tren Actions)"
    gate_ok=1
  else
    echo "GATE provenance: HONG (xem $GATE_OUT)"
    gate_ok=0
  fi
fi

echo "== KET LUAN: files=$files FAIL=$fails_total crash=$crash_files gate_ok=$gate_ok"
[ "$fails_total" -eq 0 ] && [ "$crash_files" -eq 0 ] && [ "$gate_ok" -eq 1 ]
