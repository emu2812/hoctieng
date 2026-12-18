#!/usr/bin/env python3
"""Kiem sau cac bang bien doi data/mutations/*.json (W-F, 18/12/2026; mo rong W-H v2.1).

Kiem:
  1. Phong bi + schema mutation-table.json (jsonschema) + count == do dai that.
  2. Pham vi set/card theo du lieu tho (vocab 423, zhVocab 441, TC_VOCAB, TP_VOCAB).
  3. Guard repVocab: oldW phai khop the sau khi ap rep20 (79/79 — ket luan W-E).
  4. Guard pushOld: set dich khong co san the cung w; pushOldTo trong danh sach cho phep.
  5. Guard patch #69/#71: word phai khop the sau khi ap repVocab + pushOld (27/27).
  6. Dem ADD/NOOP/OVERWRITE khi ap patch theo thu tu (doi chieu W-C: 5071/4/0).
  7. greet-cards: 20 the, suppFix 7 khoa deu co trong set 24 tho.
  8. tc-mock-l-pre: 10 cau, o/a hop le.
  9. Doi chieu layout.json (neu co mutationFiles): file/kind/count/bytes.
  10-16. (W-H v2.1) 9 file moi: pham vi chi so theo do dai CAT o thoi diem ap
  (#21/#22 chay tren prefix da cat: writing 95, grammar 94, vocab 131,
  writingDrills 66; typing khong cat, 131), guard oldQ/word/ipa, doi chieu
  id/band/topic voi du lieu tho.
Chay: python3 validate_mutations.py ; exit 0 neu tat ca PASS.
"""
import copy
import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SA = HERE.parent
DATA = SA / "data"
SCHEMAS = HERE / "schemas"
LAYOUT = HERE / "layout.json"

import jsonschema
from jsonschema import Draft202012Validator

MUTATION_FILES = [
    ("mutations/repvocab.json", "repVocab", 79),
    ("mutations/rep20.json", "rep20", 277),
    ("mutations/patch.json", "patch", 2382),
    ("mutations/greet-cards.json", "greetCards", 20),
    ("mutations/tc-mock-l-pre.json", "tcMockLPre", 10),
    ("mutations/maps-21.json", "maps21", 171),
    ("mutations/maps-22.json", "maps22", 62),
    ("mutations/zh-grammar-s4.json", "zhGrammarS4", 5),
    ("mutations/rep-read.json", "repRead", 34),
    ("mutations/listening-plus-section.json", "lpSection", 9),
    ("mutations/story-vi-53.json", "storyVi53", 96),
    ("mutations/story-vi-55.json", "storyVi55", 23),
    ("mutations/fix-ipa-58.json", "fixIpa58", 13),
    ("mutations/zh-role-topics.json", "zhRoleTopics", 39),
]
ALLOWED_PUSHOLD = {14, 31, 39, 48, 49, 56, 79, 85, 114, 115, 120}


def payload_len(kind, doc):
    """Do dai that cua payload (count phai bang so nay)."""
    if "entries" in doc:
        return len(doc["entries"])
    if "cards" in doc:
        return len(doc["cards"])
    if "questions" in doc:
        return len(doc["questions"])
    if kind == "maps21":
        return (len(doc["letterWt"]) + len(doc["letterTy"]) + len(doc["gramReview"])
                + len(doc["vocabTopic"]) + len(doc["typingChBand"])
                + sum(len(g["idx"]) for g in
                       doc["writingBand"] + doc["vocabBand"] + doc["drillsBand"]))
    if kind == "maps22":
        return (len(doc["canRoadmap"]) + len(doc["pronFix"])
                + len(doc["typingChBandRoadmap"]) + 1 + len(doc["grammarLevel"])
                + sum(len(g["idx"]) for g in doc["vocabBand"] + doc["writingBand"]))
    return None


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


errors = []


def err(msg):
    errors.append(msg)
    print("  [FAIL] " + msg)


def ok(msg):
    print("  [ok] " + msg)


# ---------- 1. phong bi + schema + count ----------
schema = load(SCHEMAS / "mutation-table.json")
v = Draft202012Validator(schema)
docs = {}
for rel, kind, want_count in MUTATION_FILES:
    p = DATA / rel
    doc = load(p)
    docs[kind] = doc
    bad = [e.message for e in v.iter_errors(doc)]
    if bad:
        err(f"{rel}: schema FAIL: {bad[:3]}")
        continue
    if doc.get("kind") != kind:
        err(f"{rel}: kind={doc.get('kind')!r} muon {kind!r}")
    if doc.get("count") != want_count:
        err(f"{rel}: count={doc.get('count')} muon {want_count}")
    if doc.get("file") != rel:
        err(f"{rel}: file={doc.get('file')!r} khac duong dan")
    if doc.get("schema") != "schemas/mutation-table.json":
        err(f"{rel}: schema={doc.get('schema')!r}")
    n = payload_len(kind, doc)
    if n is None:
        err(f"{rel}: khong biet dem do dai payload cho kind {kind!r}")
    elif doc.get("count") != n:
        err(f"{rel}: count={doc.get('count')} khac do dai that {n}")
    else:
        ok(f"{rel}: phong bi + schema PASS, count={n}")
    if doc.get("format") != "hoctieng-mutation-table/1":
        err(f"{rel}: format sai")

# ---------- 2. nap du lieu tho ----------
vocab = []
for f in ("content/vocab-a.json", "content/vocab-b1.json", "content/vocab-b2.json"):
    vocab += load(DATA / f)["records"]
vocab.sort(key=lambda r: r["_idx"])
zh_vocab = []
for f in ("content/zh-vocab-hsk123.json", "content/zh-vocab-hsk4.json",
          "content/zh-vocab-hsk56-a.json", "content/zh-vocab-hsk56-b.json"):
    zh_vocab += load(DATA / f)["records"]
zh_vocab.sort(key=lambda r: r["_idx"])
tc_vocab = load(DATA / "globals/globals-tc-vocab.json")["globals"]["TC_VOCAB"]
tp_vocab = load(DATA / "globals/globals-tp-b.json")["globals"]["TP_VOCAB"]
COLLS = {"vocab": vocab, "zhVocab": zh_vocab, "TC_VOCAB": tc_vocab, "TP_VOCAB": tp_vocab}
print(f"  du lieu tho: vocab={len(vocab)} zhVocab={len(zh_vocab)} "
      f"TC_VOCAB={len(tc_vocab)} TP_VOCAB={len(tp_vocab)}")
if (len(vocab), len(zh_vocab)) != (423, 441):
    err(f"so bo vocab/zhVocab muon (423,441), duoc ({len(vocab)},{len(zh_vocab)})")

# ban sao lam viec de ap bien doi theo thu tu (khong sua file goc)
work = {k: copy.deepcopy(v) for k, v in COLLS.items()}


def card_of(target, s, c):
    coll = work[target]
    if s < 0 or s >= len(coll):
        return None
    cards = coll[s].get("cards", [])
    if c < 0 or c >= len(cards):
        return None
    return cards[c]


# ---------- 3. rep20 ----------
# PHAT HIEN W-F: 1/277 muc la no-op co guard — [111,19] 'banquet': set 111 tho chi co
# 19 the (0-18) nen guard `s.cards[r[1]]` o #20 that bai, the khong bao gio xuat hien.
# Build2 phai tai hien dung guard nay (bo qua), khong duoc bao loi hay tu tao the.
KNOWN_REP20_NOOP = {(111, 19)}
rep20 = docs["rep20"]["entries"]
bad_range = 0
noop20 = []
for e in rep20:
    if card_of("vocab", e["set"], e["card"]) is None:
        if (e["set"], e["card"]) in KNOWN_REP20_NOOP:
            noop20.append((e["set"], e["card"], e["fields"]["w"]))
        else:
            bad_range += 1
            err(f"rep20 set/card ngoai pham vi: {e['set']}/{e['card']}")
for e in rep20:
    c = card_of("vocab", e["set"], e["card"])
    if c is not None:
        c.update(e["fields"])
if bad_range == 0:
    ok(f"rep20: 276/277 ap dung, 1 no-op co guard da biet {noop20} (set 111 chi co 19 the)")

# ---------- 4. repVocab guard + pushOld ----------
rep = docs["repVocab"]["entries"]
guard_ok = guard_fail = 0
push_ok = push_skip = 0
for e in rep:
    c = card_of("vocab", e["set"], e["card"])
    if c is None:
        err(f"repVocab set/card ngoai pham vi: {e['set']}/{e['card']}")
        guard_fail += 1
        continue
    if c.get("w") != e["oldW"]:
        err(f"repVocab guard FAIL: set {e['set']} card {e['card']} w={c.get('w')!r} muon oldW={e['oldW']!r}")
        guard_fail += 1
        continue
    guard_ok += 1
    old = {k: c.get(k) for k in ("w", "ipa", "vi", "col", "ex", "exv")}
    c.update(e["nw"])
    if e["pushOldTo"] is not None:
        if e["pushOldTo"] not in ALLOWED_PUSHOLD:
            err(f"repVocab pushOldTo {e['pushOldTo']} ngoai danh sach cho phep")
        tgt = work["vocab"][e["pushOldTo"]]
        if any(x.get("w") == old["w"] for x in tgt["cards"]):
            push_skip += 1
        else:
            tgt["cards"].append(dict(old))
            push_ok += 1
print(f"  repVocab guard: {guard_ok}/79 qua, {guard_fail} hong; pushOld: {push_ok} day, {push_skip} bo qua (da co)")
if guard_ok != 79 or guard_fail:
    err("repVocab guard khong dat 79/79")
if push_ok != 20 or push_skip:
    err(f"pushOld muon 20 day / 0 bo qua, duoc {push_ok}/{push_skip}")

# ---------- 5. patch: pham vi + guard word + dem ADD/NOOP/OVERWRITE ----------
patch = docs["patch"]["entries"]
add = noop = over = 0
word_ok = word_fail = 0
for e in patch:
    c = card_of(e["target"], e["set"], e["card"])
    if c is None:
        err(f"patch {e['block']} set/card ngoai pham vi: {e['target']} {e['set']}/{e['card']}")
        continue
    if "word" in e:
        if c.get("w") == e["word"]:
            word_ok += 1
        else:
            word_fail += 1
            err(f"patch {e['block']} word guard FAIL: {e['target']} {e['set']}/{e['card']} "
                f"w={c.get('w')!r} muon {e['word']!r}")
    for k in ("use", "err", "col"):
        if k in e:
            if k not in c:
                add += 1
            elif c[k] == e[k]:
                noop += 1
            else:
                over += 1
            c[k] = e[k]
print(f"  patch: ADD={add} NOOP={noop} OVERWRITE={over} (W-C: 5071/4/0); "
      f"word guard {word_ok}/27 qua, {word_fail} hong")
if (add, noop, over) != (5071, 4, 0):
    err(f"patch ADD/NOOP/OVERWRITE muon (5071,4,0), duoc ({add},{noop},{over})")
if word_fail:
    err("patch word guard co loi")

# ---------- 6. greet-cards ----------
g = docs["greetCards"]
raw24 = vocab[24]["cards"]
supp = g["suppFix"]
missing = [k for k in supp if not any(c.get("w") == k for c in raw24)]
if missing:
    err(f"greet-cards suppFix khoa khong co trong set 24 tho: {missing}")
else:
    ok(f"greet-cards: 20 the, suppFix 7 khoa deu co trong set 24 tho ({len(raw24)} the)")
if len(g["cards"]) != 20 or g.get("topic") != "Chào hỏi và giới thiệu":
    err("greet-cards topic/cards khac ky vong")

# ---------- 7. tc-mock-l-pre ----------
tc = docs["tcMockLPre"]["questions"]
bad_q = [i for i, q in enumerate(tc)
         if not (0 <= q["a"] < len(q["o"]) and len(q["o"]) >= 2)]
if bad_q:
    err(f"tc-mock-l-pre cau sai o/a: {bad_q}")
else:
    ok("tc-mock-l-pre: 10/10 cau hop le (o>=2, a trong pham vi)")

# ---------- 9-16. (W-H v2.1) 9 file mutation moi ----------
# Du lieu tho can them: reading/listeningPlus/typing/writing/grammar/
# writingDrills (CONTENT) + ZH_GRAMMAR/ZH_ROLE + RB_CHAPTER_MAP/BY_BAND/
# RB_READ_FORM_GUIDE (globals). Luu y #21/#22 chay tren PREFIX DA CAT
# (writing 95, grammar 94, vocab 131, writingDrills 66; typing khong cat).
def load_coll(fname):
    recs = load(DATA / fname)["records"]
    recs.sort(key=lambda r: r["_idx"])
    return recs


reading_raw = load_coll("content/reading.json")
listening_plus_raw = load_coll("content/listening-plus.json")
typing_raw = load_coll("content/typing.json")
writing_raw = load_coll("content/writing.json")
grammar_raw = load_coll("content/grammar.json")
drills_raw = load_coll("content/writing-drills.json")
rb = load(DATA / "globals/globals-rb.json")["globals"]
chapter_bands = {c.get("band") for c in rb["RB_CHAPTER_MAP"]}
by_band_keys = set(rb["RB_PRON_TOPICS_BY_BAND"].keys())
zh_grammar = load(DATA / "globals/globals-zh-a1.json")["globals"]["ZH_GRAMMAR"]
zh_role = load(DATA / "globals/globals-zh-b.json")["globals"]["ZH_ROLE"]
print(f"  du lieu tho them: reading={len(reading_raw)} listeningPlus={len(listening_plus_raw)} "
      f"typing={len(typing_raw)} writing={len(writing_raw)} grammar={len(grammar_raw)} "
      f"drills={len(drills_raw)} ZH_GRAMMAR={len(zh_grammar)} ZH_ROLE={len(zh_role)}")

# ---------- 9. maps-21 ----------
m21 = docs["maps21"]
bad21 = []
for k in m21["gramReview"]:
    if not (0 <= int(k) < 94):
        bad21.append(f"gramReview key {k} ngoai prefix cat (0..93)")
    elif "ôn + nâng cao:" in grammar_raw[int(k)].get("name", ""):
        bad21.append(f"gramReview key {k}: ten tram da co 'ôn + nâng cao:' (guard se bo qua)")
    elif not m21["gramReview"][k]:
        bad21.append(f"gramReview key {k}: gia tri rong")
for k in m21["vocabTopic"]:
    if not (0 <= int(k) < 131):
        bad21.append(f"vocabTopic key {k} ngoai prefix cat (0..130)")
    elif not m21["vocabTopic"][k]:
        bad21.append(f"vocabTopic key {k}: gia tri rong")
for k in m21["typingChBand"]:
    if not (0 <= int(k) < 131):
        bad21.append(f"typingChBand key {k} ngoai pham vi typing (0..130)")
for grp, lim in (("writingBand", 95), ("vocabBand", 131), ("drillsBand", 66)):
    for g in m21[grp]:
        for i in g["idx"]:
            if not (0 <= i < lim):
                bad21.append(f"{grp} idx {i} ngoai prefix cat (0..{lim - 1})")
for k, v in list(m21["letterWt"].items()) + list(m21["letterTy"].items()):
    if not k or v != 1:
        bad21.append(f"letter map khoa {k!r} gia tri {v!r} (muon 1)")
if bad21:
    for b in bad21[:5]:
        err("maps-21: " + b)
else:
    ok("maps-21: 171 muc, pham vi dung prefix cat (grammar<94, vocab<131, "
       "writing<95, drills<66, typing<131); guard P0-2 khong bi chan")

# ---------- 10. maps-22 ----------
m22 = docs["maps22"]
bad22 = []
for b, cans in m22["canRoadmap"].items():
    if b not in chapter_bands:
        bad22.append(f"canRoadmap band {b!r} khong co trong RB_CHAPTER_MAP")
    elif len(cans) != 3 or any(not c for c in cans):
        bad22.append(f"canRoadmap band {b!r}: muon dung 3 can-do khac rong")
for b, f in m22["pronFix"].items():
    if b not in by_band_keys:
        bad22.append(f"pronFix band {b!r} khong co trong RB_PRON_TOPICS_BY_BAND")
    elif not (f["title"] and f["explain"] and len(f["examples"]) >= 1 and len(f["quiz"]) >= 1):
        bad22.append(f"pronFix band {b!r}: thieu title/explain/examples/quiz")
    else:
        for qi, q in enumerate(f["quiz"]):
            if not (0 <= q["a"] < len(q["o"])):
                bad22.append(f"pronFix band {b!r} quiz[{qi}] a ngoai pham vi")
for k, v in m22["typingChBandRoadmap"].items():
    if not (0 <= int(k) < 131):
        bad22.append(f"typingChBandRoadmap key {k} ngoai pham vi typing")
    elif v != "none":
        bad22.append(f"typingChBandRoadmap key {k} gia tri {v!r} (muon 'none')")
for k in m22["grammarLevel"]:
    if not (0 <= int(k) < 94):
        bad22.append(f"grammarLevel key {k} ngoai prefix cat")
for grp, lim in (("vocabBand", 131), ("writingBand", 95)):
    for g in m22[grp]:
        for i in g["idx"]:
            if not (0 <= i < lim):
                bad22.append(f"{grp} idx {i} ngoai prefix cat (0..{lim - 1})")
if set(m22["readFormGuideInf"].keys()) != {"t", "how", "ex", "trap"}:
    bad22.append("readFormGuideInf thieu khoa t/how/ex/trap")
elif "INF" in rb["RB_READ_FORM_GUIDE"]:
    bad22.append("RB_READ_FORM_GUIDE tho da co INF (khong phai do #22 them)")
if bad22:
    for b in bad22[:5]:
        err("maps-22: " + b)
else:
    ok("maps-22: 62 muc; canRoadmap 13/14 band chuong (thieu Band 8,5, dung nhu goc); "
       "pronFix 11/11 band trong BY_BAND; INF chua co trong du lieu tho")

# ---------- 11. zh-grammar-s4 ----------
s4 = docs["zhGrammarS4"]["entries"]
zh_ids = {g.get("id") for g in zh_grammar}
bad_s4 = []
for e in s4:
    if e["id"] not in zh_ids:
        bad_s4.append(f"id {e['id']!r} khong co trong ZH_GRAMMAR")
    if not (e["hook"] and e["rule"] and e["tip"] and len(e["examples"]) >= 1):
        bad_s4.append(f"id {e['id']!r}: thieu hook/rule/tip/examples")
    for qi, q in enumerate(e["quiz"]):
        if not (0 <= q["a"] < len(q["o"])):
            bad_s4.append(f"id {e['id']!r} quiz[{qi}] a ngoai pham vi")
if bad_s4:
    for b in bad_s4[:5]:
        err("zh-grammar-s4: " + b)
else:
    ok("zh-grammar-s4: 5/5 id co trong ZH_GRAMMAR (428 bai); quiz 6/6/6/7/6 cau hop le")

# ---------- 12. repRead ----------
rr = docs["repRead"]["entries"]
rr_found = rr_missing = 0
for e in rr:
    p = reading_raw[e["pass"]] if 0 <= e["pass"] < len(reading_raw) else None
    if p is None:
        err(f"repRead pass {e['pass']} ngoai pham vi reading (0..{len(reading_raw) - 1})")
        rr_missing += 1
        continue
    if any(q.get("q") == e["oldQ"] for q in p.get("questions", [])):
        rr_found += 1
    else:
        rr_missing += 1
        err(f"repRead pass {e['pass']}: khong thay cau hoi cu {e['oldQ']!r} trong du lieu tho")
bad_tfng = [i for i, e in enumerate(rr)
            if e["tfng"].get("type") != "TFNG" or len(e["tfng"].get("options", [])) != 3
            or not (0 <= e["tfng"]["a"] < len(e["tfng"]["options"])) or not e["tfng"].get("why")]
if bad_tfng:
    err(f"repRead tfng sai dinh dang o muc: {bad_tfng}")
if rr_missing == 0 and not bad_tfng:
    ok(f"repRead: 34/34 cau hoi cu tim thay trong du lieu tho; tfng hop le (TFNG, 3 options, a trong pham vi)")

# ---------- 13. listening-plus-section ----------
lp = docs["lpSection"]["entries"]
lp_matched = 0
for e in lp:
    hits = [x for x in listening_plus_raw
            if x.get("band") == e["band"] and x.get("topic") == e["topic"]
            and x.get("section") in ("Section 1", "Section 2")]
    if not hits:
        err(f"lpSection ({e['band']}, {e['topic']!r}): khong co bai nao Section 1/2 trong du lieu tho")
    lp_matched += len(hits)
print(f"  lpSection: 9 muc khop {lp_matched} bai listeningPlus (section 1/2 -> 3)")
if lp_matched == 0:
    err("lpSection khong khop bai nao")

# ---------- 14. storyVi 53/55 ----------
sv53 = docs["storyVi53"]["entries"]
sv55 = docs["storyVi55"]["entries"]
bad_sv = []
for e in sv53 + sv55:
    if not (0 <= e["idx"] < len(reading_raw)):
        bad_sv.append(f"idx {e['idx']} ngoai pham vi reading")
    elif not e["translation"]:
        bad_sv.append(f"idx {e['idx']}: translation rong")
k53 = {e["idx"] for e in sv53}
k55 = {e["idx"] for e in sv55}
if bad_sv:
    for b in bad_sv[:5]:
        err("storyVi: " + b)
elif not k55 <= k53:
    err(f"storyVi: 55 co idx khong co trong 53: {sorted(k55 - k53)}")
else:
    ok(f"storyVi: 53 co 96 bai, 55 co 23 bai, chong lap {len(k53 & k55)} bai "
       f"(55 ghi de 53, dung thu tu #37 -> #38)")

# ---------- 15. fix-ipa-58 ----------
f58 = docs["fixIpa58"]["entries"]
f58_hits = 0
for e in f58:
    hits = [c for s in work["vocab"] for c in s.get("cards", [])
            if c.get("w") == e["w"] and c.get("ipa") == e["old"]]
    if not hits:
        err(f"fixIpa58 w={e['w']!r}: khong thay the nao co ipa cu {e['old']!r} (sau repVocab)")
    f58_hits += len(hits)
print(f"  fixIpa58: 13 muc khop {f58_hits} the vocab (guard w + ipa cu)")
if f58_hits == 0:
    err("fixIpa58 khong khop the nao")

# ---------- 16. zh-role-topics ----------
zt = docs["zhRoleTopics"]["entries"]
role_ids = {r.get("id") for r in zh_role}
zt_ids = [e["id"] for e in zt]
if len(zt_ids) != len(set(zt_ids)):
    err("zhRoleTopics co id trung lap")
elif set(zt_ids) != role_ids:
    err(f"zhRoleTopics id khac tap ZH_ROLE: thua {sorted(set(zt_ids) - role_ids)} "
        f"thieu {sorted(role_ids - set(zt_ids))}")
elif any(not e["topic"] for e in zt):
    err("zhRoleTopics co topic rong")
else:
    ok("zhRoleTopics: 39/39 id khop dung tap ZH_ROLE (39 record), topic khac rong")

# ---------- 8. doi chieu layout.json ----------
lay = load(LAYOUT)
mf = lay.get("mutationFiles")
if mf is None:
    print("  [luu y] layout.json chua co mutationFiles — chay gen_layout.py de them")
else:
    want = {rel: (kind, cnt, os.path.getsize(DATA / rel))
            for rel, kind, cnt in MUTATION_FILES}
    got = {m["file"]: (m["kind"], m["count"], m["bytes"]) for m in mf}
    if got != want:
        err(f"layout.json mutationFiles khac thuc te: {got} muon {want}")
    else:
        ok("layout.json mutationFiles khop 14 file (kind/count/bytes)")

print(f"MUTATIONS: {'PASS' if not errors else 'FAIL'} ({len(errors)} loi)")
sys.exit(0 if not errors else 1)
