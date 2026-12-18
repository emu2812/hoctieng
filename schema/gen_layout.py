#!/usr/bin/env python3
"""Sinh schema/layout.json cho viec tach noi dung web hoc tieng ra JSON (Giai doan 0).

VIET LAI 18/12/2026 (verify GĐ0, muc 4) — ban cu (W-B) chi biet bo 33 file cu
(vocab-b, zh-vocab-hsk56, globals-zh-a, globals-tp-a chua tach; zh-vocab-hsk4 ghi
sai 108 ban ghi; excludedFromJson/provenance con TBD). Ban nay tai hien dung bo
37 file hien tai (19 content + 18 globals) tu 2 nguon do duoc:
  1. census/census_runtime3.json + census/split_sizes.json — kich thuoc runtime
     (compactBytes cua cac collection chua tach; bytes tung global).
  2. scratch-admin/data/ tren dia — danh sach file, so ban ghi/global, _idx,
     HSK, byte that UTF-8 cua file (truong "bytes"), compactBytes cua 4 file
     da tach (do truc tiep JSON.stringify(records).length — khop tuyet doi,
     xem probe_compact2.js cua verify GĐ0).
CONG THUC HIEN THI (thong nhat — ban cu tron 2 cong thuc: muc cu dung
bytes/MiB, muc W-D moi dung compactBytes/1e6; xem VERIFY_GD0.md muc 4):
  - content: compactMB = compactBytes/1e6; prettyEstMB = compactBytes*1.25/1e6;
    under2MB = compactBytes < 2_000_000.
  - globals: compactMB = bytes/1e6; prettyEstMB = bytes*1.25/1e6;
    under2MB = bytes < 2_000_000 (bytes = byte that UTF-8 cua file tren dia).
  - prettyWarning = prettyEstMB >= 2.0 (ban dep se vuot 2 MB).
  - byteWarning = bytes >= 1_900_000 ("sat gioi han 2 MB").
  - totals: contentCompactMB = tong compactBytes content / 1e6;
    globalCompactMB = tong bytes globals / 1e6.
Luu y don vi: "compactBytes" va "bytes" tung global la JSON.stringify(...).length
(theo don vi UTF-16 cua JS, nhu census da do); "bytes" tung file la byte that
UTF-8 tren dia (do bang os.path.getsize). Hai don vi khac nhau — truong nao
dung don vi nao ghi ro o measurementBasis.
Ngay (DATE): ngay cua lan thay doi cau truc layout gan nhat; doi tay khi cau
truc doi, khong lay ngay chay (de chay lai cho ra file giong het).

Chay: python3 gen_layout.py  (ghi layout.json cung thu muc, indent=2,
khong newline cuoi — dung dinh dang file hien tai)
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SA = os.path.dirname(HERE)
CENSUS = os.path.join(SA, "census")
DATA = os.path.join(SA, "data")
DATE = "2026-12-18"  # ngay thay doi cau truc gan nhat (tach 4 file >2MB, W-D)
MB = 1_000_000
LIMIT = 2_000_000
NEAR_LIMIT = 1_900_000  # nguong byteWarning "sat gioi han 2 MB"


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def utf16len(s):
    """Do dai JSON.stringify theo don vi UTF-16 cua JS (khac byte UTF-8)."""
    return len(s.encode("utf-16-le")) // 2


def compact_str(v):
    return json.dumps(v, ensure_ascii=False, separators=(",", ":"))


# --- nguon do ---
c3 = load(os.path.join(CENSUS, "census_runtime3.json"))
gs = c3["res"]["globalJsonSizes"]          # ten global -> {kind, n, jsonBytes}
jsizes = c3["res"]["jsonSizes"]            # ten collection -> {records, jsonBytes}
sp = load(os.path.join(CENSUS, "split_sizes.json"))
zh_hsk = sp["zhByHsk"]
vocab_halves = sp["vocabHalves"]

# --- thu tu file + metadata tinh (schema/source/note/group) ---
# Thu tu nay la mot phan cua layout: content theo bo + nua tach chen dung vi tri;
# globals theo nhom (STANDALONE, MISC, TC, ZH, TP, IELTS, SACH86, RB, VIDEO,
# WRITE_VIDEOS), moi nhom theo thu tu ABC cua global.
SCHEMA = {
    "typing": "schemas/typing-set.json", "vocab": "schemas/vocab-set.json",
    "grammar": "schemas/grammar-set.json", "reading": "schemas/reading-set.json",
    "listening": "schemas/listening-set.json",
    "speaking": "schemas/speaking-set.json",
    "writing": "schemas/writing-set.json",
    "trial": "schemas/trial-question.json",
    "roleplay": "schemas/roleplay-set.json",
    "listeningPlus": "schemas/listening-plus-set.json",
    "writingDrills": "schemas/writing-drills-set.json",
    "zeroTest": "schemas/zero-test-question.json",
    "zhVocab": "schemas/zh-vocab-set.json",
    "readingMock": "schemas/reading-mock-set.json",
}
# (file, collection, source, note|None, hsk|None, note_truoc_bytes?)
# note_truoc_bytes=True chi dung cho zh-vocab-hsk4 (vi tri note cua W-C).
CONTENT_ORDER = [
    ("content/typing.json", "typing", "CONTENT.typing (runtime)", None, None, False),
    ("content/vocab-a.json", "vocab", "CONTENT.vocab set 0-211 (runtime)", None, None, False),
    ("content/vocab-b1.json", "vocab", "CONTENT.vocab set 212-353 (runtime)",
     "W-D 18/12/2026: tach tu content/vocab-b.json (2,045,132 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte.", None, False),
    ("content/vocab-b2.json", "vocab", "CONTENT.vocab set 354-422 (runtime)",
     "W-D 18/12/2026: tach tu content/vocab-b.json (2,045,132 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte.", None, False),
    ("content/grammar.json", "grammar", "CONTENT.grammar (runtime)", None, None, False),
    ("content/reading.json", "reading", "CONTENT.reading (runtime)", None, None, False),
    ("content/listening.json", "listening", "CONTENT.listening (runtime)", None, None, False),
    ("content/speaking.json", "speaking", "CONTENT.speaking (runtime)", None, None, False),
    ("content/writing.json", "writing", "CONTENT.writing (runtime)", None, None, False),
    ("content/trial.json", "trial", "CONTENT.trial (runtime)", None, None, False),
    ("content/roleplay.json", "roleplay", "CONTENT.roleplay (runtime)", None, None, False),
    ("content/listening-plus.json", "listeningPlus", "CONTENT.listeningPlus (runtime)", None, None, False),
    ("content/writing-drills.json", "writingDrills", "CONTENT.writingDrills (runtime)", None, None, False),
    ("content/zero-test.json", "zeroTest", "CONTENT.zeroTest (runtime)", None, None, False),
    ("content/zh-vocab-hsk123.json", "zhVocab",
     "CONTENT.zhVocab HSK1+2+3 (runtime; gom theo HSK, KHONG theo thu tu runtime — build sap lai theo _idx)",
     None, ["HSK1", "HSK2", "HSK3"], False),
    ("content/zh-vocab-hsk4.json", "zhVocab",
     "CONTENT.zhVocab HSK4 (runtime; gom theo HSK — build sap lai theo _idx)",
     "W-C sua: W-B ghi 108 la so set HSK5; HSK4 that = 79 set (split_sizes.json zhByHsk).",
     ["HSK4"], True),
    ("content/zh-vocab-hsk56-a.json", "zhVocab",
     "CONTENT.zhVocab HSK5+6 (runtime; gom theo HSK — build sap lai theo _idx)",
     "W-D 18/12/2026: tach tu content/zh-vocab-hsk56.json (2,159,150 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte.",
     ["HSK5", "HSK6"], False),
    ("content/zh-vocab-hsk56-b.json", "zhVocab",
     "CONTENT.zhVocab HSK5+6 (runtime; gom theo HSK — build sap lai theo _idx)",
     "W-D 18/12/2026: tach tu content/zh-vocab-hsk56.json (2,159,150 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte.",
     ["HSK5", "HSK6"], False),
    ("content/reading-mock.json", "readingMock", "CONTENT.readingMock (runtime)", None, None, False),
]
SPLIT_CONTENT = {"content/vocab-b1.json", "content/vocab-b2.json",
                 "content/zh-vocab-hsk56-a.json", "content/zh-vocab-hsk56-b.json"}

GLOBAL_ORDER = [
    # (file, group, note|None)
    ("globals/globals-tc-vocab.json", "STANDALONE",
     "1 global rieng theo yeu cau (W-B). Rieng IELTS_VOCAB_EXPAND_C2: file nay chua PROJECTION tu CONTENT.vocab (xem provenance), khong phai ban sao du lieu — pham vi TBD o W-C."),
    ("globals/globals-ielts-vocab-c2.json", "STANDALONE",
     "1 global rieng theo yeu cau (W-B). File nay chua PROJECTION tu CONTENT.vocab (xem provenance), khong phai ban sao du lieu — 92 set = vocab[329..420]."),
    ("globals/globals-misc.json", "MISC",
     "W-C cap nhat: them 12 global scalar (10 chuoi + 2 so) ma W-B bo sot (gen_layout chi lay array/object); xoa __BUILTIN (phantom, khong ton tai o runtime)."),
    ("globals/globals-tc-a.json", "TC", ""),
    ("globals/globals-tc-b.json", "TC", ""),
    ("globals/globals-zh-a1.json", "ZH",
     "W-D 18/12/2026: tach tu globals/globals-zh-a.json (2,030,892 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte."),
    ("globals/globals-zh-a2.json", "ZH",
     "W-D 18/12/2026: tach tu globals/globals-zh-a.json (2,030,892 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte."),
    ("globals/globals-zh-b.json", "ZH", ""),
    ("globals/globals-zh-c.json", "ZH", ""),
    ("globals/globals-tp-a1.json", "TP",
     "W-D 18/12/2026: tach tu globals/globals-tp-a.json (2,342,362 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte."),
    ("globals/globals-tp-a2.json", "TP",
     "W-D 18/12/2026: tach tu globals/globals-tp-a.json (2,342,362 byte) tai diem can bang byte, giu nguyen thu tu; moi file < 2.000.000 byte."),
    ("globals/globals-tp-b.json", "TP", ""),
    ("globals/globals-tp-c.json", "TP", ""),
    ("globals/globals-ielts.json", "IELTS", ""),
    ("globals/globals-sach86.json", "SACH86", ""),
    ("globals/globals-rb.json", "RB", ""),
    ("globals/globals-video.json", "VIDEO", ""),
    ("globals/globals-write-videos.json", "WRITE_VIDEOS", ""),
]
C2_PROVENANCE = {
    "projectedFrom": {"collection": "vocab", "indexRange": [329, 420]},
    "matched": "92/92 canonical deep-equal tren topic+cards (W-C, do truc tiep); vocab[329..420] lien tuc",
    "method": "extract.js: so sanh canonical (JSON sort keys) tung set C2 voi vocab[i]",
}
# Bang bien doi (W-F 18/12/2026): literal bien doi tach tu content-new.js goc.
# Thu tu theo khoi goc (#26/#27, #20, #39-#55/#69/#71, #1, TC_MOCK_L).
MUTATION_ORDER = [
    # (file, kind, note)
    ("mutations/repvocab.json", "repVocab",
     "W-F 18/12/2026: 79 lenh repVocab (#26: 20 + #27: 59) + 20 the cu pushOld sang set 14/31/39/48/49/56/79/85/114/115/120; tach tu literal trong content-new.js goc (xem mutations.json M20/#26, M21/#27). 3 muc nw co them use/err (vd (101,0)/(101,2) goi 2 lan)."),
    ("mutations/rep20.json", "rep20",
     "W-F 18/12/2026: bang REP #20 — 277 the; 276 ap dung, 1 no-op co guard ([111,19] 'banquet': set 111 tho chi co 19 the nen guard that bai)."),
    ("mutations/patch.json", "patch",
     "W-F 18/12/2026: bang patch use/err/col — 2.382 muc, 19 block (#39-#55, #69, #71); target xoay vong vocab/zhVocab/TC_VOCAB/TP_VOCAB; ADD 5071 / NOOP 4 / OVERWRITE 0 (do lai theo W-C)."),
    ("mutations/greet-cards.json", "greetCards",
     "W-F 18/12/2026: 20 the chao hoi thay set 24 + SUPP_FIX 7 khoa ap len the cu (thanh set 422); trich nguyen van khoi #1 content-new.js goc, doi chieu tables.json khop 100%."),
    ("mutations/tc-mock-l-pre.json", "tcMockLPre",
     "W-F 18/12/2026: TC_MOCK_L goc pre-byPart — 10 cau; 100 cau post-byPart la DU LIEU SUY RA do build sinh (gop EXPAND + byPart roi moi xoay), KHONG luu trong globals-tc-a.json — ban sao 100 cau cu da xoa 18/12/2026 (fix dual-source, phuong an 3; xem build2/reference-tc-mock-l-removed.json)."),
    ("mutations/maps-21.json", "maps21",
     "W-H 18/12/2026 (v2.1): map #21 — LETTER_WT (4) + LETTER_TY (8) nhan/track bai Viet, GRAM_REVIEW (43) ten tram ngu phap lap, VOCAB_TOPIC (85) ten bo tu theo chu de con, TYPING_CHBAND (13) + band viet/drills/vocab (2+2+2+6+6); tong 171 muc; tach tu literal trong content-new.js goc (xem build2/extract-mutations-v21.js)."),
    ("mutations/maps-22.json", "maps22",
     "W-H 18/12/2026 (v2.1): map #22 — RB_CAN_ROADMAP (13 band), RB_PRON_FIX (11 band), TYPING_CHBAND_ROADMAP (30 muc 'none'), RB_READ_FORM_GUIDE.INF (1), grammarLevel (2), vocabBand65 (3), writingBand55 (2); tong 62 muc; tach tu literal trong content-new.js goc."),
    ("mutations/zh-grammar-s4.json", "zhGrammarS4",
     "W-H 18/12/2026 (v2.1): NEW s4 (#24) — 5 bai ngu phap ZH s4-suiran/budan/ruguo/ba/bei (hook/rule/tip/speak/examples/quiz 6/6/6/7/6 cau); tach tu literal trong content-new.js goc."),
    ("mutations/rep-read.json", "repRead",
     "W-H 18/12/2026 (v2.1): repRead (#25) — 34 cau TFNG thay the cau hoi cu trong CONTENT.reading (theo pass + cau hoi goc); tach tu literal trong content-new.js goc. Luu y: slice goc ghi chu '37 cau' la sai — dem truc tiep chi co 34 call."),
    ("mutations/listening-plus-section.json", "lpSection",
     "W-H 18/12/2026 (v2.1): FIX #32 — 9 cap (band, topic) doi section thanh 'Section 3' khi section cu la Section 1/2; tach tu literal trong content-new.js goc."),
    ("mutations/story-vi-53.json", "storyVi53",
     "W-H 18/12/2026 (v2.1): STORY_VI_53 (#37) — 96 ban dich tieng Viet gan vao CONTENT.reading[idx].translation; tach tu literal trong content-new.js goc."),
    ("mutations/story-vi-55.json", "storyVi55",
     "W-H 18/12/2026 (v2.1): STORY_VI_55 (#38) — 23 ban dich tieng Viet (sua lai) ghi de 23 bai trung idx voi #37; chay SAU #37; tach tu literal trong content-new.js goc."),
    ("mutations/fix-ipa-58.json", "fixIpa58",
     "W-H 18/12/2026 (v2.1): FIX IPA (#58) — 13 cap (w, ipa cu, ipa moi) sua IPA trong toan bo the vocab (guard w + ipa cu); tach tu literal trong content-new.js goc."),
    ("mutations/zh-role-topics.json", "zhRoleTopics",
     "W-H 18/12/2026 (v2.1): map topic #67 — 39 cap (id, topic) gan topic cho ZH_ROLE; tach tu literal trong content-new.js goc."),
]
# Ghi chu per-global (chi 2 global tho lech runtime — chinh la 2 canh bao
# census o tren; ghi chu giai thich lech, khong phai loi du lieu).
GLOBAL_NOTES = {
    "_ro": "Tho co 11 khoa (la 1 muc ZH_ROLE); runtime co 12 do #67 them topic (xem mutations.json M17/#67).",
    "RB_READ_FORM_GUIDE": "Tho co 11 khoa; runtime co 12 do #22 them INF (xem mutations.json M22/#22).",
}

# --- xay contentFiles ---
content_files = []
for (fname, coll, source, note, hsk, note_before_bytes) in CONTENT_ORDER:
    doc = load(os.path.join(DATA, fname))
    assert doc["collection"] == coll, fname
    recs = doc["records"]
    byt = os.path.getsize(os.path.join(DATA, fname))
    if coll == "zhVocab":
        index_range = None
        hsk = sorted({r["hsk"] for r in recs})
    else:
        idxs = [r["_idx"] for r in recs]
        index_range = [min(idxs), max(idxs)]
    # compactBytes: file da tach -> do truc tiep tu data/ (JSON.stringify
    # records, don vi UTF-16); file chua tach -> census runtime.
    if fname in SPLIT_CONTENT:
        compact = utf16len(compact_str(recs))
    elif coll == "vocab" and fname == "content/vocab-a.json":
        compact = vocab_halves["first"]["bytes"]
    elif coll == "zhVocab" and fname == "content/zh-vocab-hsk123.json":
        compact = sum(zh_hsk[h]["bytes"] for h in ("HSK1", "HSK2", "HSK3"))
    elif coll == "zhVocab" and fname == "content/zh-vocab-hsk4.json":
        compact = zh_hsk["HSK4"]["bytes"]
    else:
        compact = jsizes[coll]["jsonBytes"]
    e = {"file": fname, "collection": coll, "records": len(recs),
         "indexRange": index_range, "orderKey": doc.get("orderKey", "concat")}
    if hsk is not None:
        e["hsk"] = hsk
    e["schema"] = SCHEMA[coll]
    e["compactBytes"] = compact
    e["source"] = source
    e["compactMB"] = round(compact / MB, 2)
    e["prettyEstMB"] = round(compact * 1.25 / MB, 2)
    e["under2MB"] = compact < LIMIT
    e["prettyWarning"] = e["prettyEstMB"] >= 2.0
    if note is not None and note_before_bytes:
        e["note"] = note
    e["bytes"] = byt
    if note is not None and not note_before_bytes:
        e["note"] = note
    content_files.append(e)

# --- xay globalFiles ---
global_files = []
census_warn = []
for (fname, group, note) in GLOBAL_ORDER:
    doc = load(os.path.join(DATA, fname))
    byt = os.path.getsize(os.path.join(DATA, fname))
    specs = []
    for name in sorted(doc["globals"].keys(), key=lambda n: n):
        v = doc["globals"][name]
        if isinstance(v, list):
            kind, items = "array", len(v)
        elif isinstance(v, dict):
            kind, items = "object", len(v)
        elif isinstance(v, str):
            kind, items = "string", 1
        elif isinstance(v, bool):
            kind, items = "boolean", 1
        elif isinstance(v, (int, float)):
            kind, items = "number", 1
        else:
            raise AssertionError(fname + ": kieu global la " + type(v).__name__)
        if name in gs:
            gbytes = gs[name]["jsonBytes"]
            if isinstance(v, dict) and "$projectedFrom" in v:
                # Projection (IELTS_VOCAB_EXPAND_C2): file chi chua mo ta chieu,
                # khong chua ban sao du lieu — kind/items lay theo census.
                kind, items = gs[name]["kind"], gs[name]["n"]
            elif gs[name]["kind"] != kind or gs[name]["n"] != items:
                # Census do o RUNTIME (sau mutation), data/ la THO: so muc co the
                # lech hop le (vd _ro 11 tho / 12 runtime do #67 them 'topic';
                # RB_READ_FORM_GUIDE 11/12 do #22 them 'INF'). Lay theo data/,
                # ghi canh bao thay vi dung vi day khong phai loi du lieu.
                census_warn.append(
                    "%s %s: census runtime kind=%s items=%s, data/ tho kind=%s items=%s"
                    % (fname, name, gs[name]["kind"], gs[name]["n"], kind, items))
        else:
            # 12 global scalar W-C them (khong co trong census): do truc tiep.
            gbytes = utf16len(compact_str(v))
        specs.append({"name": name, "kind": kind, "items": items, "bytes": gbytes,
                      **({"note": GLOBAL_NOTES[name]} if name in GLOBAL_NOTES else {})})
    # Thu tu global trong file = thu tu trong file data/ (khong phai ABC):
    # sap lai specs theo thu tu key cua file goc.
    order = list(doc["globals"].keys())
    specs.sort(key=lambda s: order.index(s["name"]))
    e = {"file": fname, "group": group, "globals": specs, "bytes": byt,
         "note": note,
         "compactMB": round(byt / MB, 2),
         "prettyEstMB": round(byt * 1.25 / MB, 2),
         "under2MB": byt < LIMIT,
         "prettyWarning": round(byt * 1.25 / MB, 2) >= 2.0}
    if byt >= NEAR_LIMIT:
        e["byteWarning"] = "W-C: sat gioi han 2 MB (byte that)."
    if fname == "globals/globals-ielts-vocab-c2.json":
        e["provenance"] = C2_PROVENANCE
    global_files.append(e)

# --- xay mutationFiles (W-F 18/12/2026) ---
mutation_files = []
for (fname, kind, note) in MUTATION_ORDER:
    doc = load(os.path.join(DATA, fname))
    assert doc["kind"] == kind, fname
    byt = os.path.getsize(os.path.join(DATA, fname))
    e = {"file": fname, "kind": kind, "count": doc["count"], "bytes": byt,
         "schema": "schemas/mutation-table.json", "note": note}
    mutation_files.append(e)

layout = {
    "format": "hoctieng-json-split-layout/1",
    "date": DATE,
    "source": "Kiem ke W-A: CENSUS.md + manifest.json (17/12/2026). So lieu dung la so kiem ke, KHONG dung so trong ban thiet ke cu.",
    "measurementBasis": "compactBytes = JSON.stringify(...).length tren trang thai runtime (don vi UTF-16 cua JS, nhu census da do); bytes tung file = byte that UTF-8 tren dia (os.path.getsize). prettyEstMB = compact x 1,25 (format dep lon hon ~15-25% theo kiem ke §7). Quy tac < 2 MB ap cho ban JSON gon; file nao prettyEstMB >= 2 MB thi W-C phai giu dinh dang gon hoac chia nho them.",
    "hardRules": [
        "Thu tu mang trong JSON = thu tu runtime (chi so 0-based) cua bo sưu tap do, TRU 3 file zhVocab gom theo HSK (sap lai theo _idx luc build).",
        "Moi ban ghi top-level trong file CONTENT deu co _idx (so nguyen, chi so runtime 0-based trong bo cua no). _idx la metadata cua build: build xoa truoc khi sinh file JS, form quan ly CAM doi _idx.",
        "Field id (chi roleplay co) chi doc, cam doi qua form; doi id = doi dinh danh, phai lam bang thao tac co kiem soat o W-D.",
        "JSON chi chua DU LIEU THO (pre-mutation): why = why goc (runtime whyOrig), khong co whyOrig/whyU7; dap an o thu tu tho (chua xoay); set 24 = 20 tu meta goc; the chua co use/err do patch them thi khong co field do. Cac buoc bien doi o mutations.json duoc build phat lai de kiem chung trang thai runtime.",
        "Khong luu tru 1 ban ghi o 2 noi. Ban ghi nao da nam trong file CONTENT thi file global KHONG chua ban sao: global hop nhat toan bo vao CONTENT duoc luu dang PROJECTION (xem provenance).",
        "Khong viet chuoi cam vao schema/JSON/bao cao (xem SCHEMA_LAYOUT.md).",
        "Video ID chi duoc kiem tra bang pattern tren field da biet la video (vid/id/ban ghi registry/map video). CAM dung regex 11 ky tu quet thoan tren toan bo cay (duong tinh gia: tu tieng Anh 11 chu, id bai hoc).",
        "1 video ID duoc phep xuat hien nhieu lan (cung video dung cho nhieu chu/am, cat doan khac nhau). CAM dedupe video ID.",
        "Cac bang bien doi (data/mutations/) la DU LIEU co the sua qua form: build ap chung luc build va phat ra DU LIEU CUOI trong file JS sinh ra; khong sua truc tiep file JS sinh ra. Moi muc phai vuot guard goc (oldW/word) luc ap — xem schema/validate_mutations.py.",
    ],
    "contentFiles": content_files,
    "globalFiles": global_files,
    "mutationFiles": mutation_files,
    "excludedFromJson": [
        {"name": "u7nVI_DIACR", "kind": "RegExp", "reason": "Hang regex dung lam cong cu (why-U7), khong phai du lieu noi dung; o lai trong code build."},
        {"name": "u7nSTALE_TAIL", "kind": "RegExp", "reason": "Hang regex dung lam cong cu (why-U7), khong phai du lieu noi dung; o lai trong code build."},
        {"name": "__TC_OPT4_LIST", "kind": "derived", "reason": "Duoc sinh luc nap boi TC_OPT4 (mutations.json M18); build tai tao, khong luu truoc."},
        {"name": "__TC_OPT4_STATS", "kind": "derived", "reason": "Duoc sinh luc nap boi TC_OPT4 (mutations.json M18); build tai tao, khong luu truoc."},
        {"name": "RB_CLASSROOM_SUPP_OLD_CARDS", "kind": "derived", "reason": "W-C DA XAC MINH la dan xuat: block #1 dat oldCards = CONTENT.vocab[24].cards.slice() + SUPP_FIX (7 tu, 12 field), roi #70 day thanh set 422; khong phai du lieu goc doc lap. Build tai tao tu set 24 + SUPP_FIX (xem mutations.json M01)."},
        {"name": "RB_CLASSROOM_SUPP_SETIDX", "kind": "derived", "reason": "W-C DA XAC MINH la dan xuat: #70 dat suppIdx = CONTENT.vocab.length truoc push = 422; build tai tao (v5 tai tao dung gia tri nay, suppSetIdx=true). Khong luu truoc."},
        {"name": "RB_CH_STEPS_CACHE", "kind": "derived", "reason": "W-C DA XAC MINH: var tai L723, gia tri null luc nap; cache luoi duoc rbBuildChSteps (L1260) nap khi can. Khong phai du lieu goc; build tai tao."},
    ],
    "provenance": {
        "rule": "Moi ban ghi CONTENT chi luu 1 lan, trong file CONTENT cua bo do, theo thu tu day (push order) = thu tu runtime. File global chi chua global KHONG hop nhat vao CONTENT, hoac chua PROJECTION doi voi global hop nhat toan bo.",
        "projectedGlobals": [
            {"global": "IELTS_VOCAB_EXPAND_C2", "projectedFrom": "CONTENT.vocab",
             "indexRange": [329, 420],
             "status": "W-C da do: 92/92 set C2 khop vocab[329..420] lien tuc (canonical deep-equal tren topic+cards); xem provenance trong muc globals-ielts-vocab-c2.json."}
        ],
        "segmentsTBD": "W-C phai lap bang provenance cho moi bo CONTENT: tung doan chi so [firstIdx,lastIdx] lay tu dau (content.js / ten global / so khoi IIFE literal / gap array). Bang nay la can cu de build sinh lai content-new.js (var nao, thu tu nao) va de kiem tra khong sot/khong trung ban ghi.",
    },
    "totals": {
        "contentFiles": len(content_files),
        "contentRecords": sum(f["records"] for f in content_files),
        "contentCompactMB": round(sum(f["compactBytes"] for f in content_files) / MB, 2),
        "globalFiles": len(global_files),
        "globalGlobals": sum(len(f["globals"]) for f in global_files),
        "globalCompactMB": round(sum(f["bytes"] for f in global_files) / MB, 2),
        "mutationFiles": len(mutation_files),
        "mutationEntries": sum(f["count"] for f in mutation_files),
        "note": "W-C: tat ca byte trong layout nay la byte that UTF-8 tren dia (do tu file data/). W-B dung .length (don vi UTF-16) nen so cu nho hon that. Tong byte that: content 11096389, globals 18560726, tong cong 29657115. 4 file vuot 2.000.000 byte that: content/vocab-b.json, content/zh-vocab-hsk56.json, globals/globals-tp-a.json, globals/globals-zh-a.json (xem byteWarning tung file) — giu nguyen bo file theo layout, coordinator/W-D quyet dinh tach hay chap nhan. W-D 18/12/2026: 4 file vuot 2.000.000 byte that da tach thanh 8 file (vocab-b -> b1/b2, zh-vocab-hsk56 -> a/b, globals-zh-a -> a1/a2, globals-tp-a -> a1/a2); tat ca file moi < 2.000.000 byte that; tong byte that moi: content + globals = 29.657.705 (tang 590 byte do them 4 phong bi). W-F 18/12/2026: them 5 file bang bien doi (data/mutations/, 2.768 muc), tong byte that 888.553. Fix dual-source 18/12/2026: xoa TC_MOCK_L (100 cau post-byPart) khoi globals-tc-a.json — 100 cau nay la du lieu suy ra do build sinh tu tc-mock-l-pre.json (phuong an 3); globals con 367. W-H 18/12/2026 (v2.1): them 9 file bang bien doi (452 muc), tong 14 file mutation, 3.220 muc.",
    },
}

out = os.path.join(HERE, "layout.json")
with open(out, "w", encoding="utf-8") as f:
    json.dump(layout, f, ensure_ascii=False, indent=2)
print("wrote", out)
print("content files:", len(content_files), "records:", layout["totals"]["contentRecords"],
      "MB:", layout["totals"]["contentCompactMB"])
print("global files:", len(global_files), "globals:", layout["totals"]["globalGlobals"],
      "MB:", layout["totals"]["globalCompactMB"])
print("mutation files:", len(mutation_files), "entries:", layout["totals"]["mutationEntries"])
if census_warn:
    print("CANH BAO census-runtime vs data/-tho (%d):" % len(census_warn))
    for w in census_warn:
        print("  " + w)
for f in content_files:
    print(f"  {f['file']:32s} {f['records']:4d} rec  {f['compactMB']:5.2f} MB compact / {f['prettyEstMB']:5.2f} MB pretty  under2MB={f['under2MB']}")
for f in global_files:
    print(f"  {f['file']:38s} {len(f['globals']):3d} globals  {f['compactMB']:5.2f} MB compact / {f['prettyEstMB']:5.2f} MB pretty  under2MB={f['under2MB']}")
