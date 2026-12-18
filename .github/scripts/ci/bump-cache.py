#!/usr/bin/env python3
"""Bump cache version trong sw.js: ielts-cache-vNNN -> v(NNN+1).

Chi doi dung chuoi CACHE_VERSION tren 1 dong (ghi lai phan con lai cua dong
nguyen ven, ke ca comment dai). In ra cu/moi.
Dung: python3 bump-cache.py <sw.js> [--dry-run]
Exit 0 = da bump (hoac dry-run thay se bump), 1 = khong tim thay pattern.
"""
import re
import sys
from pathlib import Path

p = Path(sys.argv[1])
dry = "--dry-run" in sys.argv
text = p.read_text(encoding="utf-8")
m = re.search(r'ielts-cache-v(\d+)', text)
if not m:
    print("FAIL: khong tim thay ielts-cache-vNNN trong sw.js", file=sys.stderr)
    sys.exit(1)
old, new = int(m.group(1)), int(m.group(1)) + 1
print(f"cache: ielts-cache-v{old} -> ielts-cache-v{new}")
if not dry:
    p.write_text(text.replace(f"ielts-cache-v{old}", f"ielts-cache-v{new}", 1), encoding="utf-8")
