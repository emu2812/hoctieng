#!/usr/bin/env python3
# SUA pin Dot A v308 nhom v197-v200 (chi sua pin, khong doi logic check).
import io, sys

FILES = ["test_v197_vocab_fields.js", "test_v198_vocab_fields.js",
         "test_v199_vocab_fields.js", "test_v200_vocab_fields.js"]

# (old, new, expect_per_file) — expect=1 neu co trong moi file
REPS = [
    ('EN use+err toàn kho = 3484 (',
     'EN use+err toàn kho = 8715 (SUA 19/12 v308: 3484->8715, Dot A +5231 the EN moi CEFR-J deu co use+err; ', 1),
    ('countUseErrAll(allCards(C.vocab)) === 3484',
     'countUseErrAll(allCards(C.vocab)) === 8715', 1),
    ('ZH use+err toàn kho = 6013 (',
     'ZH use+err toàn kho = 6014 (SUA 19/12 v308: 6013->6014, Dot A +1 the ZH co use+err; ', 1),
    ('countUseErrAll(allCards(C.zhVocab)) === 6013',
     'countUseErrAll(allCards(C.zhVocab)) === 6014', 1),
    ('TC use+err toàn kho = 2657 (',
     'TC use+err toàn kho = 3681 (SUA 19/12 v308: 2657->3681, Dot A +1024 the TC moi co use+err; ', 1),
    ('countUseErrAll(allCards(w.__TC)) === 2657',
     'countUseErrAll(allCards(w.__TC)) === 3681', 1),
    ('TP use+err toàn kho = 1311 (',
     'TP use+err toàn kho = 4639 (SUA 19/12 v308: 1311->4639, Dot A +3328 the TP moi co use+err; ', 1),
    ('countUseErrAll(allCards(w.__TP)) === 1311',
     'countUseErrAll(allCards(w.__TP)) === 4639', 1),
    ('TP col toàn kho = 311 (',
     'TP col toàn kho = 3639 (SUA 19/12 v308: 311->3639, Dot A +3328 the TP moi co col; ', 1),
    ('tpColAll === 311', 'tpColAll === 3639', 1),
    ('label === "EN vocab" ? 100',
     'label === "EN vocab" ? 251', 1),
    ('label === "TC vocab" ? 91',
     'label === "TC vocab" ? 179', 1),
    ('label === "TP vocab" ? 5',
     'label === "TP vocab" ? 108', 1),
    # chi v198
    ('ZH use+err dot 2 = 117 (set 23-27)',
     'ZH use+err dot 2 = 118 (SUA 19/12 v308: 117->118, Dot A +1 the ZH set 23-27; set 23-27)', 0),
    ('countUseErrOld(C.zhVocab, 23, 28) === 117',
     'countUseErrOld(C.zhVocab, 23, 28) === 118', 0),
]

DELTA_NOTE = ('/* SUA 19/12 v308: delta EN 100->251, TC 91->179, TP 5->108 '
              '(Dot A them bo moi: EN 574-323=251, TC 469-290=179, TP 427-319=108; '
              'do bang scratch-v308/probe_fields_counts.js) */ ')

ok = True
for f in FILES:
    s = io.open(f, encoding="utf-8").read()
    for old, new, exp in REPS:
        n = s.count(old)
        if n == 0:
            if exp == 1:
                print(f, "THIEU neo (can 1, co 0):", old[:70]); ok = False
            continue
        if n != 1:
            print(f, "NEO TRUNG %d lan:" % n, old[:70]); ok = False; continue
        s = s.replace(old, new)
        print(f, "ok:", old[:60], "->", new[:60])
    # chen ghi chu delta truoc "var delta ="
    anchor = "    var delta = label"
    if anchor in s and "SUA 19/12 v308: delta EN" not in s:
        s = s.replace(anchor, "    " + DELTA_NOTE + "var delta = label", 1)
        print(f, "ok: chen ghi chu delta")
    io.open(f, "w", encoding="utf-8").write(s)
print("KET QUA:", "OK" if ok else "CO LOI — kiem tra lai")
sys.exit(0 if ok else 1)
