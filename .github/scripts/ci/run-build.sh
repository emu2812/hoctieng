#!/usr/bin/env bash
# Chay build2.js KHONG SUA build2.js.
#
# Van de: build2.js ghep duong dan cung tu $HOME/workspace/ielts-rebuild/scratch-admin
# (ROOT/SA/B2/TPL trong build2.js). Trong CI, repo checkout o duong dan khac, va
# bo cuc repo sau migration la: data/, schema/, build/ (build2.js + templates/ +
# replay-code/ + shared-links.json + span-plan.json).
# Giai phap: dung 1 HOME tam + cay symlink gia lap dung bo cuc scratch-admin:
#   $H/workspace/ielts-rebuild/scratch-admin/
#     data/    -> <repo>/data
#     schema/  -> <repo>/schema
#     build/   -> <repo>/build
#     build2/  -> <repo>/build        (build2.js doc B2=SA/build2, TPL=SA/build/templates)
# Build ghi ra <repo>/build/out/content.js + content-new.js
# (+ build2-stats.json, build-map.json, build-log.txt trong <repo>/build/).
#
# Dung: ./run-build.sh [<repo-root>]   (mac dinh: thu muc hien tai)
# Heap cap 320MB theo dung lenh chuan cua GĐ0 (node --max-old-space-size=320).
# Exit code = exit code cua build2.js.
set -euo pipefail
REPO="${1:-$PWD}"
REPO="$(cd "$REPO" && pwd)"
for d in data schema build; do
  [ -d "$REPO/$d" ] || { echo "FAIL: thieu $REPO/$d" >&2; exit 2; }
done
[ -f "$REPO/build/build2.js" ] || { echo "FAIL: thieu $REPO/build/build2.js" >&2; exit 2; }

H="$(mktemp -d)"
trap 'rm -rf "$H"' EXIT
SA="$H/workspace/ielts-rebuild/scratch-admin"
mkdir -p "$SA"
ln -s "$REPO/data"   "$SA/data"
ln -s "$REPO/schema" "$SA/schema"
ln -s "$REPO/build"  "$SA/build"
ln -s "$REPO/build"  "$SA/build2"
echo "build shim: HOME=$H (symlink scratch-admin -> $REPO)"
HOME="$H" node --max-old-space-size=320 "$REPO/build/build2.js"
echo "== build xong: $(md5sum "$REPO/build/out/content.js" "$REPO/build/out/content-new.js" 2>/dev/null || true)"
