#!/usr/bin/env python3
"""Cua 3 — Video + link gate (trang Quan ly, GĐ1).

Chi kiem nhung gi DOI trong PR (khong kiem lai ca 95+ video moi lan):
- Video: thu thap ID YouTube tu file JSON doi, CHI tu field da biet la video:
  (a) key "vid" o bat cu dau trong file doi (vid la field video cua web);
  (b) key "id" CHI trong file registry video (globals-video.json,
      globals-write-videos.json, grammar-videos) — khong quet "id" o noi khac
      (tranh duong tinh gia theo luat cung SCHEMA_LAYOUT.md).
  Kiem bang YouTube oEmbed (khong can API key):
  GET https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json
  200 = con xem duoc; 404 = da go/khoa rieng tu; khac = chua xac dinh (bao loi).
- Link: thu thap URL http(s) trong cac chuoi cua file JSON doi, kiem HEAD
  (fallback GET neu HEAD bi chan), timeout 10s. Chi bao FAIL khi lien tuc loi
  (404/410 hoac khong ket noi duoc sau 2 lan thu).

Cache: --cache <file.json> luu ket qua 24h (vid/url -> {status, ts}) de khoi
bi YouTube chan tan suat khi PR cap nhat lien tuc.

Cach dung:
  python3 check_changed_media.py --files data/content/grammar.json --cache .cache/media.json
  python3 check_changed_media.py --diff BASE...HEAD --cache .cache/media.json
Exit 0 neu tat ca PASS (hoac khong co vid/link doi), 1 neu co FAIL, 2 neu loi su dung.
"""
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]  # .../github/scripts/ci/x.py -> scratch-admin/
CACHE_TTL = 24 * 3600
VID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
URL_RE = re.compile(r"https?://[^\s\"'<>]+")
REGISTRY_FILES = {
    "data/globals/globals-video.json",
    "data/globals/globals-write-videos.json",
}
UA = {"User-Agent": "Mozilla/5.0 (hoctieng-admin-check/1.0)"}


def load_cache(path):
    if not path:
        return {}
    try:
        d = json.loads(Path(path).read_text(encoding="utf-8"))
        now = time.time()
        return {k: v for k, v in d.items() if now - v.get("ts", 0) < CACHE_TTL}
    except Exception:
        return {}


def save_cache(path, cache):
    if not path:
        return
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")


def collect(rel):
    """Tra ve (set vid, set url) trong 1 file JSON doi."""
    vids, urls = set(), set()
    try:
        doc = json.loads((REPO / rel).read_text(encoding="utf-8"))
    except Exception as e:
        print(f"  ! {rel}: khong doc duoc JSON ({e}) — bo qua o cua 3 (cua 1 se bat)")
        return vids, urls

    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "vid" and isinstance(v, str) and VID_RE.match(v):
                    vids.add(v)
                elif k == "id" and rel in REGISTRY_FILES and isinstance(v, str) and VID_RE.match(v):
                    vids.add(v)
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
        elif isinstance(o, str):
            for u in URL_RE.findall(o):
                urls.add(u.rstrip(".,);"))

    walk(doc)
    return vids, urls


def check_oembed(vid):
    url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json"
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status, "con xem duoc"
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return 404, "DA GO / KHOA RIENG TU (oEmbed 404)"
        return e.code, f"oEmbed tra {e.code}"
    except Exception as e:
        return 0, f"khong ket noi duoc ({e})"


def check_url(u):
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(u, headers=UA, method=method)
        try:
            with urllib.request.urlopen(req, timeout=10) as r:
                return r.status, "ok"
        except urllib.error.HTTPError as e:
            if method == "HEAD" and e.code in (403, 405):
                continue  # thu lai bang GET
            return e.code, f"HTTP {e.code}"
        except Exception as e:
            if method == "HEAD":
                continue
            return 0, f"khong ket noi duoc ({e})"
    return 0, "khong ket noi duoc"


def main(argv):
    files, cache_path = [], None
    if "--files" in argv:
        i = argv.index("--files")
        j = argv.index("--cache") if "--cache" in argv else len(argv)
        files = argv[i + 1:j]
    elif "--diff" in argv:
        i = argv.index("--diff")
        rng = argv[i + 1]
        out = subprocess.run(["git", "diff", "--name-only", rng],
                             cwd=REPO, capture_output=True, text=True)
        if out.returncode != 0:
            print(f"FAIL: git diff that bai: {out.stderr.strip()}", file=sys.stderr)
            return 2
        files = [l.strip() for l in out.stdout.splitlines() if l.strip()]
    else:
        print(__doc__, file=sys.stderr)
        return 2
    if "--cache" in argv:
        cache_path = argv[argv.index("--cache") + 1]
    files = [f for f in files if f.endswith(".json") and (REPO / f).exists()]
    if not files:
        print("== TONG cua-3: khong co file JSON doi — PASS (khong co vid/link can kiem)")
        return 0

    cache = load_cache(cache_path)
    all_vids, all_urls = set(), set()
    for rel in files:
        v, u = collect(rel)
        all_vids |= v
        all_urls |= u
    print(f"file JSON doi: {len(files)}; vid doi: {len(all_vids)}; link doi: {len(all_urls)}")

    fails, now = [], time.time()
    for vid in sorted(all_vids):
        key = "vid:" + vid
        if key in cache:
            st, msg = cache[key]["status"], cache[key]["msg"]
            print(f"  vid {vid}: {msg} (cache)")
        else:
            st, msg = check_oembed(vid)
            cache[key] = {"status": st, "msg": msg, "ts": now}
            print(f"  vid {vid}: {msg}")
        if st != 200:
            fails.append(f"video {vid}: {msg}")
    for u in sorted(all_urls):
        if "youtube.com/oembed" in u or "youtu.be" in u or "youtube.com/watch" in u:
            continue  # link YouTube da kiem qua oEmbed o tren
        key = "url:" + u
        if key in cache:
            st, msg = cache[key]["status"], cache[key]["msg"]
            print(f"  link {u}: {msg} (cache)")
        else:
            st, msg = check_url(u)
            cache[key] = {"status": st, "msg": msg, "ts": now}
            print(f"  link {u}: {msg}")
        if not (200 <= st < 400):
            fails.append(f"link {u}: {msg}")
    save_cache(cache_path, cache)
    if fails:
        print(f"== TONG cua-3: FAIL ({len(fails)} muc):")
        for f in fails:
            print(f"    - {f}")
        return 1
    print(f"== TONG cua-3: PASS ({len(all_vids)} vid, {len(all_urls)} link doi — deu con dung duoc)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
