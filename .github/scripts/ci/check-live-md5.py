#!/usr/bin/env python3
"""Kiem MD5 live sau khi dang (dang.yml).

Tai tung file tu site live, so md5 voi file cung ten trong repo (HEAD).
Cho Pages deploy xong: thu lai moi 30 giay toi da --wait-phut (mac dinh 15).
Luu y: day la kiem "live == repo HEAD" (file da build + commit), KHONG phai
kiem "build == live cu" — build v2.1 khac byte voi live cu theo thiet ke.

Dung:
  python3 check-live-md5.py --base-url https://emu2812.github.io/hoctieng/ \
      --files index.html content.js content-new.js sw.js \
               pronunciada-vocab-en.js pronunciada-vocab-tc.js \
               pronunciada-vocab-zh.js pronunciada-vocab-tp.js \
      [--repo .] [--wait-phut 15]
Exit 0 neu tat ca khop, 1 neu co file lech/404 sau khi het cho.
"""
import argparse
import hashlib
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 (hoctieng-publish-check/1.0)"}


def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b""
    except Exception as e:
        return 0, str(e).encode()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base-url", required=True)
    ap.add_argument("--files", nargs="+", required=True)
    ap.add_argument("--repo", default=".")
    ap.add_argument("--wait-phut", type=int, default=15)
    a = ap.parse_args()
    repo = Path(a.repo)
    deadline = time.time() + a.wait_phut * 60
    pending = list(a.files)
    results = {}
    while pending:
        for f in list(pending):
            st, body = fetch(a.base_url.rstrip("/") + "/" + f)
            want = hashlib.md5((repo / f).read_bytes()).hexdigest()
            got = hashlib.md5(body).hexdigest() if st == 200 else None
            if st == 200 and got == want:
                print(f"  KHOP {f} md5={got}")
                results[f] = True
                pending.remove(f)
            else:
                print(f"  chua khop {f}: live http={st} md5={got} (muon {want})")
        if pending and time.time() < deadline:
            print(f"  ... doi 30s (con {len(pending)} file chua khop)")
            time.sleep(30)
    if pending:
        print(f"== MD5 LIVE: FAIL — {len(pending)} file chua khop sau {a.wait_phut} phut: {pending}")
        return 1
    print(f"== MD5 LIVE: PASS ({len(results)}/{len(a.files)} file khop)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
