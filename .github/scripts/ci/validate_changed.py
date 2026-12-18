#!/usr/bin/env python3
"""Cua 1 — Schema gate (trang Quan ly, GĐ1).

Validate cac file JSON DOI trong PR theo dung schema that trong schema/:
- File data/content/*.json  -> phong bi content-envelope.json + tung ban ghi
  theo schema cua bo do (layout.json: contentFiles[].schema).
- File data/mutations/*.json -> schema mutation-table.json
  (khong co phong bi rieng; file la bang bien doi).
- File data/globals/*.json -> phong bi globals-envelope.json
  (globals chua co schema rieng tung global — chi kiem phong bi + kieu).
- File schema/*.json / schema/schemas/*.json doi -> chi kiem JSON hop le
  + la JSON Schema hop le (Draft 2020-12, meta-validate).

Cach dung:
  python3 validate_changed.py --files data/content/vocab-a.json data/mutations/patch.json
  python3 validate_changed.py --diff BASE_SHA...HEAD_SHA   (git diff --name-only)
  python3 validate_changed.py --all                       (toan bo 51 file data/)

In ra PASS/FAIL tung file, kem ten field loi (duong dan JSON day du).
Exit 0 neu tat ca PASS, 1 neu co FAIL, 2 neu loi su dung.
Chi doc file, khong ghi gi (tru --cache khong dung o day).
"""
import json
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]  # .../github/scripts/ci/x.py -> scratch-admin/
LAYOUT = REPO / "schema" / "layout.json"
SCHEMAS_DIR = REPO / "schema" / "schemas"

try:
    import jsonschema
    from jsonschema import Draft202012Validator
except ImportError:  # pragma: no cover
    print("FAIL: thieu thu vien jsonschema (pip install jsonschema)", file=sys.stderr)
    sys.exit(2)


def load_json(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def validator_for(schema_path):
    schema = load_json(schema_path)
    Draft202012Validator.check_schema(schema)
    # $ref tuong doi (vd common.json#/$defs/...) giai quyet theo thu muc schemas/.
    from jsonschema.validators import RefResolver
    resolver = RefResolver(base_uri=SCHEMAS_DIR.as_uri() + "/", referrer=schema)
    return Draft202012Validator(schema, resolver=resolver)


def file_map():
    layout = load_json(LAYOUT)
    m = {}
    for e in layout["contentFiles"]:
        m["data/" + e["file"]] = ("content", e.get("schema"))
    for e in layout["globalFiles"]:
        m["data/" + e["file"]] = ("globals", None)
    for e in layout["mutationFiles"]:
        m["data/" + e["file"]] = ("mutation", e.get("schema"))
    return m


def check_file(rel, kind, schema_rel):
    """Tra ve list loi (chuoi). Rong = PASS."""
    errs = []
    p = REPO / rel
    try:
        doc = load_json(p)
    except json.JSONDecodeError as e:
        return [f"JSON khong hop le: {e}"]
    except FileNotFoundError:
        return [f"khong tim thay file (da xoa? neu xoa co chu dich thi bao coordinator)"]
    if kind == "content":
        env_v = validator_for(SCHEMAS_DIR / "content-envelope.json")
        for e in sorted(env_v.iter_errors(doc), key=lambda x: list(x.path)):
            errs.append(f"phong bi: {'.'.join(map(str, e.path)) or '(goc)'}: {e.message}")
        if errs:
            return errs
        rec_v = validator_for(REPO / "schema" / schema_rel)
        records = doc.get("records", [])
        if doc.get("count") != len(records):
            errs.append(f"phong bi: count={doc.get('count')} khac so records that={len(records)}")
        idxs = []
        for i, rec in enumerate(records):
            for e in sorted(rec_v.iter_errors(rec), key=lambda x: list(x.path)):
                errs.append(f"records[{i}]{'.' + '.'.join(map(str, e.path)) if e.path else ''}: {e.message}")
            if isinstance(rec, dict) and "_idx" in rec:
                idxs.append(rec["_idx"])
        # _idx la chi so RUNTIME TOAN CUC trong bo (khong phai trong file):
        # file thu 2 cua 1 bo bat dau tu _idx > 0 la binh thuong. Tinh lien tuc
        # 0..N-1 cua ca bo duoc kiem o check_collection_idx() (main).
    elif kind == "globals":
        env_v = validator_for(SCHEMAS_DIR / "globals-envelope.json")
        for e in sorted(env_v.iter_errors(doc), key=lambda x: list(x.path)):
            errs.append(f"phong bi: {'.'.join(map(str, e.path)) or '(goc)'}: {e.message}")
    elif kind == "mutation":
        if schema_rel:
            v = validator_for(REPO / "schema" / schema_rel)
            for e in sorted(v.iter_errors(doc), key=lambda x: list(x.path)):
                errs.append(f"{'.'.join(map(str, e.path)) or '(goc)'}: {e.message}")
        else:
            errs.append("mutation file khong co schema trong layout.json — bao coordinator")
    return errs


def check_schema_file(rel):
    """File schema tu no phai la JSON Schema hop le."""
    p = REPO / rel
    try:
        doc = load_json(p)
    except json.JSONDecodeError as e:
        return [f"JSON khong hop le: {e}"]
    try:
        Draft202012Validator.check_schema(doc)
    except Exception as e:  # jsonschema.SchemaError
        return [f"khong phai JSON Schema hop le: {e}"]
    return []


def check_collection_idx(validated_content_files):
    """_idx phai lien tuc 0..N-1 tren TOAN BO cua 1 bo (gop cac file cua bo).
    Chi kiem cac bo co it nhat 1 file duoc validate trong lan chay nay, va chi
    khi DU file cua bo do (theo layout) — neu PR chi doi 1 file trong bo thi
    doc them cac file con lai cua bo tu repo (khong phai file doi) de doi chieu.
    Tra ve list loi."""
    fmap = file_map()
    layout = load_json(LAYOUT)
    by_coll = {}
    for e in layout["contentFiles"]:
        by_coll.setdefault(e["collection"], []).append("data/" + e["file"])
    errs = []
    colls = set()
    for f in validated_content_files:
        if f in fmap and fmap[f][0] == "content":
            for e in layout["contentFiles"]:
                if "data/" + e["file"] == f:
                    colls.add(e["collection"])
    for coll in sorted(colls):
        idxs = []
        for rel in by_coll[coll]:
            try:
                doc = load_json(REPO / rel)
            except Exception as ex:
                errs.append(f"bo {coll}: khong doc duoc {rel} ({ex})")
                continue
            for rec in doc.get("records", []):
                if isinstance(rec, dict) and "_idx" in rec:
                    idxs.append(rec["_idx"])
        n = len(idxs)
        if sorted(idxs) != list(range(n)):
            missing = sorted(set(range(n)) - set(idxs))[:5]
            dup = len(idxs) - len(set(idxs))
            errs.append(f"bo {coll}: _idx khong lien tuc 0..{n - 1} (thieu vd {missing}, trung {dup}) — build se dung")
        else:
            print(f"PASS _idx bo {coll}: lien tuc 0..{n - 1} ({n} ban ghi)")
    return errs


def main(argv):
    files = []
    if "--all" in argv:
        files = sorted(file_map().keys())
    elif "--files" in argv:
        i = argv.index("--files")
        files = argv[i + 1:]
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

    fmap = file_map()
    n_pass = n_fail = n_skip = 0
    for rel in files:
        if rel in fmap:
            kind, schema_rel = fmap[rel]
            errs = check_file(rel, kind, schema_rel)
        elif rel.startswith("schema/schemas/") or rel in ("schema/layout.json", "schema/mutations.json"):
            errs = check_schema_file(rel)
        elif rel.startswith("data/") or rel.startswith("schema/"):
            print(f"SKIP {rel}: file data/schema chua co trong layout.json — bao coordinator bo sung anh xa")
            n_skip += 1
            continue
        else:
            print(f"SKIP {rel}: khong phai file JSON noi dung (cua 1 khong kiem)")
            n_skip += 1
            continue
        if errs:
            n_fail += 1
            print(f"FAIL {rel} ({len(errs)} loi):")
            for e in errs[:20]:
                print(f"    - {e}")
            if len(errs) > 20:
                print(f"    ... va {len(errs) - 20} loi nua")
        else:
            n_pass += 1
            print(f"PASS {rel}")
    # Kiem _idx muc bo (gop file) cho cac bo co file duoc validate.
    validated = [f for f in files if f in fmap and fmap[f][0] == "content"]
    coll_errs = check_collection_idx(validated)
    for e in coll_errs:
        print(f"FAIL _idx: {e}")
    if coll_errs:
        n_fail += len(coll_errs)
    print(f"== TONG cua-1: PASS {n_pass}, FAIL {n_fail}, SKIP {n_skip}")
    return 1 if n_fail else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
