#!/usr/bin/env python3
"""Kiem cac JSON Schema trong schemas/ bang python jsonschema (nhe, khong nap file web 22 MB).

- Buoc 1: moi schema phai la JSON Schema hop le (Draft 2020-12).
- Buoc 2: moi schema phai PASS 2-3 mau dung (lay gia tri that tu kiem ke W-A neu co).
- Buoc 3: moi schema co it nhat 1 mau sai phai FAIL (thieu field bat buoc / sai pattern / sai kieu).

Mau la fixture kiem hinh dang: chi cac gia tri ghi ro 'that (kiem ke)' moi la gia tri that
tu CENSUS.md/manifest.json; cac gia tri con lai la gia tri gia lap dung kieu de test schema.
Chay: python3 validate_schemas.py ; exit 0 neu tat ca PASS.
"""
import json, os, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCHEMAS = HERE / "schemas"

import jsonschema
from jsonschema import Draft202012Validator, RefResolver

def load(name):
    with open(SCHEMAS / name, encoding="utf-8") as f:
        return json.load(f)

DATA = HERE.parent / "data"

def real_data(rel):
    """Doc file JSON da trich that (W-C) de lam mau dung cho schema."""
    with open(DATA / rel, encoding="utf-8") as f:
        return json.load(f)

NAMES = sorted(p.name for p in SCHEMAS.glob("*.json"))
BASE = SCHEMAS.as_uri() + "/"
STORE = {BASE + n: load(n) for n in NAMES}
RESOLVER = RefResolver(base_uri=BASE, referrer={}, store=STORE)

def validator_for(schema):
    cls = jsonschema.validators.validator_for(schema)
    cls.check_schema(schema)
    return cls(schema, resolver=RESOLVER)

# ---------------- fixtures: (schema, [mau dung], [mau sai]) ----------------
VID = "KGZFmW3uPJE"  # that (kiem ke): CONTENT.vocab[69].cards[0].vid

def vocab_card(**kw):
    d = {"w": "curriculum", "ipa": "/kəˈɹɪkjələm/", "vi": "chương trình giảng dạy",
         "col": "the school curriculum", "ex": "The school curriculum should include practical skills.",
         "exv": "Chương trình học nên bao gồm những kỹ năng thực tế."}
    d.update(kw)
    return d

FIX = {}

FIX["common.json"] = (
    [{"$ref": "#/$defs/videoId"} ],  # placeholder, handled specially below
    [])
# common.json: test truc tiep cac $defs qua schema con
COMMON_TESTS = [
    ("videoId dung", {"$ref": "common.json#/$defs/videoId"}, VID, True),
    ("videoId sai (10 ky tu)", {"$ref": "common.json#/$defs/videoId"}, "KGZFmW3uPJ", False),
    ("videoId sai (co khoang trang)", {"$ref": "common.json#/$defs/videoId"}, "KGZFmW3uP E", False),
    ("ipa dung", {"$ref": "common.json#/$defs/ipa"}, "/kəˈɹɪkjələm/", True),
    ("ipa sai (thieu / cuoi)", {"$ref": "common.json#/$defs/ipa"}, "/kəˈɹɪkjələm", False),
    ("band dung", {"$ref": "common.json#/$defs/bandLabel"}, "Band 7,5+", True),
    ("band sai (Band 9,0 khong ton tai)", {"$ref": "common.json#/$defs/bandLabel"}, "Band 9,0", False),
    ("band sai (Band 1,0 khong ton tai)", {"$ref": "common.json#/$defs/bandLabel"}, "Band 1,0", False),
    ("hsk dung", {"$ref": "common.json#/$defs/hskLabel"}, "HSK3", True),
    ("hsk sai", {"$ref": "common.json#/$defs/hskLabel"}, "HSK7", False),
]

FIX["vocab-set.json"] = (
    [{"topic": "Học tập và giáo dục — hệ thống giáo dục", "theme": "Education - Giáo dục",
      "band": "Band 6,5", "cards": [vocab_card()], "_idx": 0},
     {"topic": "Bảng chữ cái", "theme": "Alphabet", "band": "Band 0",
      "cards": [vocab_card(w="A", ipa="/eɪ/", vid=VID, ex2="x", tip="t", kind="k", ngrp="n")], "_idx": 69},
     {"topic": "Từ vựng lớp học đầu tiên (bổ trợ)", "theme": "Classroom", "cards": [vocab_card()], "_idx": 422}],
    [{"topic": "Thiếu cards", "theme": "X", "_idx": 1},
     {"topic": "Thiếu _idx", "theme": "X", "cards": [vocab_card()]},
     {"topic": "Thẻ thiếu ipa", "theme": "X", "cards": [{"w": "x", "vi": "y", "col": "c", "ex": "e", "exv": "v"}], "_idx": 2},
     {"topic": "vid sai pattern", "theme": "X", "cards": [vocab_card(vid="not-a-video-id")], "_idx": 3}])

FIX["zh-vocab-set.json"] = (
    [{"topic": "Logistics 1 — Chuỗi cung ứng cơ bản", "hsk": "HSK4", "hskNote": "HSK 3.0 cấp 4",
      "cards": [{"han": "人", "pinyin": "rén", "vi": "người", "col": "三个人", "ex": "三个人在吃饭。",
                 "exv": "Ba người đang ăn cơm.", "use": "Danh từ chỉ người.", "gfl": 1}], "_idx": 0},
     {"topic": "HSK5 — Tiêu dùng thông minh và quảng cáo", "hsk": "HSK5", "hskNote": "HSK 3.0 cấp 5",
      "cards": [{"han": "买", "pinyin": "mǎi", "vi": "mua", "col": "买东西", "ex": "我想买一本书。",
                 "exv": "Tôi muốn mua một quyển sách."}], "_idx": 220}],
    [{"topic": "HSK sai", "hsk": "HSK7", "hskNote": "x",
      "cards": [{"han": "人", "pinyin": "rén", "vi": "người", "col": "c", "ex": "e", "exv": "v"}], "_idx": 0},
     {"topic": "Thiếu hskNote", "hsk": "HSK1",
      "cards": [{"han": "人", "pinyin": "rén", "vi": "người", "col": "c", "ex": "e", "exv": "v"}], "_idx": 0}])

FIX["grammar-set.json"] = (
    [{"fam": "Thì", "hook": "h", "level": "Band 5,0", "name": "Hiện tại đơn", "explain": "e",
      "examples": ["I eat rice."], "quiz": [{"q": "She ___ rice.", "o": ["eat", "eats", "eating", "ate"], "a": 1, "why": "Ngôi 3 số ít."}], "_idx": 0},
     {"fam": "Thì", "hook": "h", "level": "Band 6,0", "name": "Quá khứ đơn", "explain": "e",
      "examples": ["I ate rice."], "quiz": [{"q": "I ___ rice.", "o": ["eat", "ate"], "a": 1, "why": "Đã xảy ra."}],
      "tip": "t", "model": "m", "modelVi": "mv", "_idx": 80}],
    [{"fam": "Thiếu quiz", "hook": "h", "level": "Band 5,0", "name": "n", "explain": "e", "examples": ["x"], "_idx": 0},
     {"fam": "Quiz thiếu why", "hook": "h", "level": "Band 5,0", "name": "n", "explain": "e", "examples": ["x"],
      "quiz": [{"q": "q", "o": ["a", "b"], "a": 0}], "_idx": 0}])

Q_MC = {"type": "MC", "q": "What is the main idea?", "options": ["A", "B", "C", "D"], "a": 2, "why": "Đoạn 2 nói rõ."}
Q_O = {"type": "MC", "q": "Choose the best answer.", "o": ["A", "B", "C"], "a": 0, "why": "Vì vậy."}
Q_TFNG = {"type": "TFNG", "q": "The writer likes tea.", "answer": "True", "why": "Dòng 3."}
Q_DUAL = {"type": "MC", "q": "Dual field.", "o": ["A", "B"], "options": ["A", "B"], "a": 1, "why": "Cả 2 mảng."}
Q_RUNTIME = dict(Q_MC, whyOrig="Why gốc chưa viết lại.", whyU7=True)

FIX["question.json"] = (
    [Q_MC, Q_O, Q_TFNG, Q_DUAL, Q_RUNTIME],
    [{"type": "MC", "q": "Không đáp án.", "options": ["A", "B"], "why": "w"},
     {"type": "MC", "q": "Có a nhưng không có lựa chọn.", "a": 0, "why": "w"},
     {"type": "MC", "q": "Thiếu why.", "options": ["A", "B"], "a": 0},
     {"type": "MC", "q": "Thừa field lạ.", "options": ["A", "B"], "a": 0, "why": "w", "zzz": 1}])

def reading_rec(**kw):
    d = {"topic": "T", "level": "Band 6,0", "title": "Ti", "text": "Te", "questions": [Q_MC],
         "translation": "Tr", "_idx": 0}
    d.update(kw)
    return d

FIX["reading-set.json"] = (
    [reading_rec(), reading_rec(phrases=[{"en": "take off", "vi": "cất cánh"}], _idx=97),
     # mau dung that (W-C): ban ghi tho 123-142 KHONG co translation (do #37 gan o runtime).
     {"topic": "T", "level": "Band 6,0", "title": "Ti", "text": "Te", "questions": [Q_MC], "_idx": 123}],
    [reading_rec(questions=[{"type": "MC", "q": "x", "options": ["A", "B"], "a": 0}]),
     {"topic": "Thiếu text", "level": "Band 6,0", "title": "Ti", "questions": [Q_MC],
      "translation": "Tr", "_idx": 0}])

FIX["listening-set.json"] = (
    [{"section": "S1", "topic": "T", "text": "Te", "band": "Band 3,0", "_idx": 0},
     {"section": "S1", "topic": "T", "text": "Te", "band": "Band 3,0", "fast": True, "note": "Đọc nhanh.", "_idx": 5}],
    [{"section": "S1", "topic": "T", "text": "Te", "band": "Band 3,0", "questions": [Q_MC], "_idx": 0},
     {"section": "S1", "topic": "T", "text": "Te", "band": "Band 3,0", "fast": "yes", "_idx": 0}])

FIX["listening-plus-set.json"] = (
    [{"section": "L", "band": "Band 5,0", "topic": "T", "text": "Te", "questions": [Q_O], "_idx": 0},
     {"section": "L", "band": "Band 5,0", "topic": "T", "text": "Te", "questions": [Q_TFNG],
      "translation": "Tr", "phrases": [{"en": "a", "vi": "b"}], "_idx": 82}],
    [{"section": "L", "band": "Band 5,0", "topic": "T", "text": "Te", "questions": [Q_MC], "_idx": 0,
      "translation": 123}])

FIX["reading-mock-set.json"] = (
    [reading_rec(questions=[Q_DUAL], phrases=[{"en": "a", "vi": "b"}]),
     reading_rec(questions=[Q_TFNG], phrases=[{"en": "a", "vi": "b"}], _idx=10)],
    [reading_rec(phrases=None),
     {"topic": "Thiếu phrases", "level": "Band 6,0", "title": "Ti", "text": "Te", "questions": [Q_MC],
      "translation": "Tr", "_idx": 0}])

FIX["speaking-set.json"] = (
    [{"partNum": 1, "topicStd": "TS", "part": "Part 1", "topic": "T", "band": "Band 5,0",
      "lines": [{"who": "A", "en": "Hello.", "vi": "Xin chào.", "ipa": "/həˈləʊ/"}],
      "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}], "_idx": 0},
     # mau dung that (W-C): ipa dong thoai la phien am ca cau dang tran, khong /.../.
     {"partNum": 2, "topicStd": "TS", "part": "Part 2", "topic": "T", "band": "Band 6,0",
      "lines": [{"who": "A", "en": "Let us talk about tea.", "vi": "Hãy nói về trà.",
                 "ipa": "let əs tɔːk əˈbaʊt tiː"}],
      "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}], "_idx": 45},
     {"partNum": 2, "topicStd": "TS", "part": "Part 2", "topic": "T", "band": "Band 6,0",
      "lines": [{"who": "A", "en": "Hi.", "vi": "Chào."}],
      "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}],
      "chunks": [{"en": "a", "vi": "b"}], "linking": [{"line": "l", "note": "n"}],
      "targetSounds": [{"sound": "/r/", "words": "red, read", "tip": "Cong lưỡi."}], "_idx": 84}],
    [{"partNum": 1, "topicStd": "TS", "part": "Part 1", "topic": "T", "band": "Band 5,0",
      "lines": [{"who": "A", "en": "Hello."}], "quiz": [], "_idx": 0}])

FIX["writing-set.json"] = (
    [{"wtype": "Bai viet", "type": "Task 2", "band": "Band 7,0", "title": "Ti", "prompt": "Pr",
      "dataDesc": "Dd", "model": "Mo", "analysis": "An", "phrases": [{"en": "a", "vi": "b"}],
      "track": "A", "_idx": 0},
     # mau dung that (W-C): ban ghi tho khong co track (0-94) van PASS — track tuy chon.
     {"wtype": "Bai viet", "type": "Task 2", "band": "Band 7,0", "title": "Ti", "prompt": "Pr",
      "dataDesc": "Dd", "model": "Mo", "analysis": "An", "phrases": [{"en": "a", "vi": "b"}],
      "_idx": 0},
     {"wtype": "Bai viet", "type": "Chép câu mẫu", "band": "Band 0", "title": "Ti", "prompt": "Pr",
      "model": "Mo", "track": "N",
      "sentences": [{"en": "I am a student.", "vi": "Tôi là học sinh.", "display": "I ___ a student.",
                     "ans": ["am"], "hint": "Động từ to be."}], "_idx": 150}],
    [{"wtype": "Bai viet", "type": "Task 2", "band": "Band 7,0", "title": "Ti", "prompt": "Pr",
      "model": "Mo", "track": "A", "_idx": 0},
     {"wtype": "Bai viet", "type": "Task 9", "band": "Band 7,0", "title": "Ti", "prompt": "Pr",
      "model": "Mo", "track": "A", "dataDesc": "Dd", "analysis": "An",
      "phrases": [{"en": "a", "vi": "b"}], "_idx": 0},
     {"wtype": "Bai viet", "type": "Task 2", "band": "Band 7,0", "title": "Ti", "prompt": "Pr",
      "model": "Mo", "track": "X", "dataDesc": "Dd", "analysis": "An",
      "phrases": [{"en": "a", "vi": "b"}], "_idx": 0},
     {"wtype": "Bai viet", "type": "Task 2", "title": "Ti", "prompt": "Pr",
      "model": "Mo", "track": "A", "dataDesc": "Dd", "analysis": "An",
      "phrases": [{"en": "a", "vi": "b"}], "_idx": 0}])

FIX["writing-drills-set.json"] = (
    [{"band": "Band 5,0", "kind": "K", "title": "Ti", "prompt": "Pr", "given": "G", "model": "Mo",
      "note": "No", "_idx": 0},
     {"band": "Band 8,5", "kind": "K", "title": "Ti", "prompt": "Pr", "given": "G", "model": "Mo",
      "note": "No", "_idx": 47}],
    [{"band": "Band 5,0", "kind": "K", "title": "Ti", "prompt": "Pr", "given": "G", "model": "Mo", "_idx": 0}])

FIX["typing-set.json"] = (
    [{"level": "Band 5,0", "title": "Câu nền tảng cho Task 2",
      "sentences": ["Many people think that students should study at university."] * 10, "_idx": 0},
     {"level": "Band 6,0", "title": "Môi trường quanh nhà và khu phố",
      "sentences": ["Please sort your rubbish."] * 10, "chBand": "none", "_idx": 65}],
    [{"level": "Band 5,0", "title": "Thiếu sentences.", "_idx": 0},
     {"level": "Band 5,0", "title": "Sentences rỗng.", "sentences": [], "_idx": 0}])

FIX["roleplay-set.json"] = (
    [{"id": "en-role-01", "stage": 1, "title": "Ti", "setting": "Se", "you": "Y", "partner": "P",
      "goal": "Go", "band": "Band 5,0", "chunks": ["Hello."],
      "turns": [{"from": "partner", "text": "Hi!"},
                {"from": "you", "prompt": "Chào lại.", "expect": "Hello.", "keywords": ["hello"],
                 "hint": "h", "tip": "t", "chunks": ["Hello."]}],
      "tip": "Tp", "_idx": 0},
     {"id": "en-role-91", "stage": 13, "title": "Ti", "setting": "Se", "you": "Y", "partner": "P",
      "goal": "Go", "band": "Band 6,0", "chunks": ["Hi."],
      "turns": [{"from": "partner", "text": "Hi!"}], "tip": "Tp", "_idx": 90}],
    [{"id": "role-01", "stage": 1, "title": "Ti", "setting": "Se", "you": "Y", "partner": "P",
      "goal": "Go", "band": "Band 5,0", "chunks": ["Hello."],
      "turns": [{"from": "partner", "text": "Hi!"}], "tip": "Tp", "_idx": 0},
     {"id": "en-role-01", "stage": 14, "title": "Ti", "setting": "Se", "you": "Y", "partner": "P",
      "goal": "Go", "band": "Band 5,0", "chunks": ["Hello."],
      "turns": [{"from": "partner", "text": "Hi!"}], "tip": "Tp", "_idx": 0},
     {"id": "en-role-01", "stage": 1, "title": "Ti", "setting": "Se", "you": "Y", "partner": "P",
      "goal": "Go", "band": "Band 5,0", "chunks": ["Hello."],
      "turns": [{"from": "you", "prompt": "P"}], "tip": "Tp", "_idx": 0}])

FIX["trial-question.json"] = (
    [{"level": "Band 5,0", "q": "Q?", "options": ["A", "B", "C"], "a": 1, "why": "W", "_idx": 0},
     {"level": "Band 7,5+", "q": "Q?", "options": ["A", "B"], "a": 0, "why": "W", "_idx": 8}],
    [{"level": "Band 5,0", "q": "Q?", "options": ["A"], "a": 0, "why": "W", "_idx": 0}])

FIX["zero-test-question.json"] = (
    [{"q": "Q?", "options": ["A", "B", "C", "D"], "a": 3, "why": "W", "_idx": 0},
     {"q": "Q?", "options": ["A", "B"], "a": 0, "why": "W", "_idx": 3}],
    [{"q": "Q?", "options": ["A", "B"], "a": 0, "why": "W", "_idx": 0, "level": "Band 5,0"}])

# VIDEO_LINES (W-C sua 17/12/2026): gia tri moi khoa la MANG TRAN dong phu de, KHONG phai {lines:[...]}.
FIX["video-registry.json"] = (
    [{"VIDEO_NEW": [{"key": "en-w1", "track": "en", "kind": "day", "id": "6h7z1pUynh8",
                     "title": "IELTS Listening: Multiple Choice (Single answer)", "channel": "IELTS Fighter",
                     "lang": "Dạy bằng tiếng Việt", "level": "IELTS · Nghe",
                     "note": "Bài đầu chuỗi Listening.", "verify": "A"}],
      "VIDEO_LINES": {"voa-break-the-news": [{"en": "Hello.", "vi": "Xin chào."}]},
      "VIDEO_SAMPLE": {"key": "sample-en", "title": "Mẫu thử cơ chế — bữa trưa gia đình",
                       "lines": [{"en": "Mum makes lunch for the family today.", "vi": "Mẹ nấu bữa trưa cho cả nhà hôm nay."}]}}],
    [{"VIDEO_NEW": [{"key": "en-w1", "track": "en", "kind": "day", "id": "short",
                     "title": "T", "channel": "C", "lang": "L", "level": "Lv", "note": "N", "verify": "A"}],
      "VIDEO_LINES": {}, "VIDEO_SAMPLE": {"key": "s", "title": "t", "lines": []}},
     {"VIDEO_NEW": [], "VIDEO_LINES": {"k": [{"en": "e"}]},
      "VIDEO_SAMPLE": {"key": "s", "title": "t", "lines": [{"en": "e", "vi": "v"}]}}])

FIX["grammar-videos.json"] = (
    [{"gramOld:6": {"id": "y73F5oV9MJQ", "title": "4 phút học xong Thì HIỆN TẠI HOÀN THÀNH",
                    "channel": "Viral English", "note": "Cô Anne dạy bằng tiếng Việt."},
      "gramOld:18": {"id": "hVmkGO_jsjE", "title": "Mệnh đề quan hệ nâng cao",
                     "channel": "5+ English",
                     "videos": [{"id": "hVmkGO_jsjE", "title": "Điểm 1 — giới từ đặt trước đại từ quan hệ.",
                                 "channel": "5+ English", "note": "Dạy bằng tiếng Việt.", "start": 1790, "end": 2125},
                                {"id": "GzEBihxtshA", "title": "WHICH thay thế cho cả mệnh đề",
                                 "channel": "ANH NGỮ MS. THẢO", "start": 0, "end": 533}]},
      "speakCrit:flu": {"id": "COfFzy0oa94", "title": "Nói trôi chảy và mạch lạc", "channel": "The IELTS Workshop",
                        "note": "Dạy bằng tiếng Việt."}}],
    [{"gramOld:6": {"title": "Thiếu id.", "channel": "C"}},
     {"gramOld:6": {"id": "bad-id!", "title": "T", "channel": "C"}}])

FIX["write-videos.json"] = (
    [{"ZH_WRITE_VIDEOS": {"人": "KGZFmW3uPJE", "上": "f1bcER1Zzak"},
      "TP_WRITE_VIDEOS": {"ㄱ": "AbAk0jnUMlg",
                          "ㄴ": {"id": "CxtAwAfEhao", "start": 0, "end": 120}}}],
    [{"ZH_WRITE_VIDEOS": {"人": "khong-phai-id"}, "TP_WRITE_VIDEOS": {}},
     {"ZH_WRITE_VIDEOS": {}, "TP_WRITE_VIDEOS": {"ㄱ": {"id": "AbAk0jnUMlg", "start": 0}}}])

FIX["rb-ph.json"] = (
    [{"s": "m", "vid": "8meCF9Hrj4U", "vch": "Dan Hauer", "w": "man", "vi": "người đàn ông",
      "ex": "Hai môi mím lại, hơi đi qua mũi, có rung.", "tipText": "Mím môi rồi ngân 'mmm'.",
      "sen": "The man is my father.", "senVi": "Người đàn ông đó là bố tôi.",
      "tcSen": "We have a meeting at nine.", "tcSenVi": "Chúng ta có cuộc họp lúc chín giờ.",
      "h": 0.4, "f": 0.5, "r": 0, "o": 0.05, "tip": 0.1, "teeth": 0},
     {"s": "n", "vid": "AbAk0jnUMlg", "vch": "Dan Hauer", "w": "no", "vi": "không",
      "ex": "Đầu lưỡi chạm nướu trên.", "tipText": "Ngân qua mũi.",
      "sen": "No, thank you.", "senVi": "Không, cảm ơn bạn.",
      "tcSen": "I need the new contract by noon.", "tcSenVi": "Tôi cần hợp đồng mới trước buổi trưa."}],
    [{"s": "m", "vid": "bad", "vch": "Dan Hauer", "w": "man", "vi": "người",
      "ex": "e", "tipText": "t", "sen": "s", "senVi": "sv", "tcSen": "tc", "tcSenVi": "tcv"},
     {"s": "m", "vch": "Dan Hauer", "w": "man", "vi": "người",
      "ex": "e", "tipText": "t", "sen": "s", "senVi": "sv", "tcSen": "tc", "tcSenVi": "tcv"}])

# rb-tables.json: mau dung = TOAN BO object globals that (51 global, file 148 KB);
# schema siet yeu cau du 51 khoa nen fixture nho khong the PASS.
FIX["rb-tables.json"] = (
    [real_data("globals/globals-rb.json")["globals"]],
    [{},
     {"RB_PH1": "khong-phai-mang",
      **{k: v for k, v in real_data("globals/globals-rb.json")["globals"].items() if k != "RB_PH1"}}])

# sach86.json: mau dung = du lieu that ca 2 bo; mau sai = thieu field bat buoc.
FIX["sach86.json"] = (
    [real_data("globals/globals-sach86.json")["globals"]],
    [{"SACH86_B1": [{"n": 1, "group": "G", "title": "T", "titleVi": "Tv",
                     "words": [{"w": "w", "ipa": "i", "vi": "v", "col": "c", "ex": "e", "exv": "v"}]}],
      "SACH86_B2": []},
     {"SACH86_B1": [{"n": 1, "group": "G", "title": "T", "titleVi": "Tv",
                     "words": [{"w": "w", "ipa": "i", "vi": "v", "col": "c", "ex": "e", "exv": "v"}],
                     "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}]}],
      "SACH86_B2": [{"n": 1, "title": "T", "titleVi": "Tv", "skill": ["S"], "skillVi": "Sv",
                     "warmup": {"q": "q", "qv": "qv", "words": [{"w": "w"}]},
                     "rounds": [], "over": "o", "overVi": "ov",
                     "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}]}]}])

# 5 schema moi (W-C siet tu du lieu that): mau dung = du lieu that; mau sai = thieu/sai field.
FIX["tc-vocab.json"] = (
    [real_data("globals/globals-tc-vocab.json")["globals"]["TC_VOCAB"]],
    [[{"topic": "T", "cards": [{"w": "x"}]}],
     [{"topic": "T", "cards": [{"w": "x", "ipa": "i", "vi": "v", "col": "c", "ex": "e", "exv": "v", "zzz": 1}]}]])

FIX["tp-vocab.json"] = (
    [real_data("globals/globals-tp-b.json")["globals"]["TP_VOCAB"]],
    [[{"topic": "T", "cards": [{"w": "x", "r": "r", "vi": "v", "ex": "e", "exv": "v", "ipa": "/x/"}]}],
     [{"topic": "T", "cards": [{"w": "x", "vi": "v", "ex": "e", "exv": "v"}]}]])

FIX["zh-grammar.json"] = (
    [real_data("globals/globals-zh-a1.json")["globals"]["ZH_GRAMMAR"]],
    [[{"id": "x", "gf": ["a"], "stage": 1, "title": "t", "hook": "h", "examples": ["e"],
       "speak": "s", "rule": "r", "tip": "t"}],
     [{"id": "x", "gf": ["a"], "stage": 1, "title": "t", "hook": "h", "examples": ["e"],
       "speak": "s", "rule": "r", "tip": "t", "note": 123,
       "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}]}]])

FIX["tp-grammar.json"] = (
    [real_data("globals/globals-tp-a1.json")["globals"]["TP_GRAMMAR"]],
    [[{"name": "n", "level": "l", "explain": "e", "examples": ["chuoi-chu-khong-phai-object"],
       "rule": "r", "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}]}],
     [{"name": "n", "level": "l", "explain": "e", "examples": [{"s": "s", "t": "t"}],
       "quiz": [{"q": "q", "o": ["a", "b"], "a": 0, "why": "w"}]}]])

FIX["zh-strokes.json"] = (
    [real_data("globals/globals-zh-b.json")["globals"]["ZH_STROKES"]],
    [[{"han": "人", "py": "rén", "vi": "người", "src": "s", "note": "n", "st": [], "d": ["M0,0 L1,1"]}],
     [{"han": "人", "py": "rén", "vi": "người", "src": "s", "note": "n", "st": ["撇"]}]])


# mutation-table.json (W-F 18/12/2026; mo rong W-H v2.1): mau dung = 14 file that;
# mau sai = sai phong bi / thieu field / sai enum / thieu payload kind moi.
FIX["mutation-table.json"] = (
    [real_data("mutations/repvocab.json"), real_data("mutations/rep20.json"),
     real_data("mutations/patch.json"), real_data("mutations/greet-cards.json"),
     real_data("mutations/tc-mock-l-pre.json"), real_data("mutations/maps-21.json"),
     real_data("mutations/maps-22.json"), real_data("mutations/zh-grammar-s4.json"),
     real_data("mutations/rep-read.json"), real_data("mutations/listening-plus-section.json"),
     real_data("mutations/story-vi-53.json"), real_data("mutations/story-vi-55.json"),
     real_data("mutations/fix-ipa-58.json"), real_data("mutations/zh-role-topics.json")],
    [{"format": "sai-format", "file": "mutations/repvocab.json", "kind": "repVocab",
      "count": 79, "schema": "schemas/mutation-table.json", "entries": []},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/repvocab.json", "kind": "repVocab",
      "count": 79, "schema": "schemas/mutation-table.json",
      "entries": [{"set": 95, "card": 15, "oldW": "peeler", "pushOldTo": 114, "block": "#26"}]},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/patch.json", "kind": "patch",
      "count": 1, "schema": "schemas/mutation-table.json",
      "entries": [{"block": "#39", "target": "vocab-sai", "set": 69, "card": 0, "use": "u", "err": "e"}]},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/greet-cards.json", "kind": "greetCards",
      "count": 20, "schema": "schemas/mutation-table.json",
      "topic": "T", "theme": "Th", "cards": [vocab_card()]},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/tc-mock-l-pre.json", "kind": "tcMockLPre",
      "count": 1, "schema": "schemas/mutation-table.json",
      "questions": [{"script": "s", "q": "q", "o": ["chi-mot-lua-chon"], "a": 0, "why": "w"}]},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/rep20.json", "kind": "rep20",
      "count": 1, "schema": "schemas/mutation-table.json",
      "entries": [{"set": 95, "card": 9, "fields": dict(vocab_card(), zzz=1)}]},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/maps-21.json", "kind": "maps21",
      "count": 1, "schema": "schemas/mutation-table.json",
      "letterWt": {"A": 1}},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/rep-read.json", "kind": "repRead",
      "count": 1, "schema": "schemas/mutation-table.json",
      "entries": [{"pass": 24, "oldQ": "q",
                   "tfng": {"type": "MC", "q": "q", "options": ["a", "b"], "a": 0, "why": "w"}}]},
     {"format": "hoctieng-mutation-table/1", "file": "mutations/fix-ipa-58.json", "kind": "fixIpa58",
      "count": 1, "schema": "schemas/mutation-table.json",
      "entries": [{"w": "w", "old": "o"}]}])

FIX["content-envelope.json"] = (
    [{"format": "hoctieng-content-split/1", "collection": "vocab", "file": "content/vocab-a.json",
      "indexRange": [0, 211], "orderKey": "concat", "count": 2, "schema": "schemas/vocab-set.json",
      "records": [{"topic": "T", "theme": "Th", "cards": [vocab_card()], "_idx": 0}]},
     {"format": "hoctieng-content-split/1", "collection": "zhVocab", "file": "content/zh-vocab-hsk4.json",
      "indexRange": None, "orderKey": "sortByIdx", "hsk": ["HSK4"], "count": 1,
      "schema": "schemas/zh-vocab-set.json",
      "records": [{"topic": "T", "hsk": "HSK4", "hskNote": "n",
                   "cards": [{"han": "人", "pinyin": "rén", "vi": "người", "col": "c", "ex": "e", "exv": "v"}], "_idx": 5}]}],
    [{"format": "hoctieng-content-split/1", "collection": "vocab", "file": "content/vocab-a.json",
      "indexRange": [0, 211], "orderKey": "concat", "count": 2, "schema": "schemas/vocab-set.json",
      "records": []},
     {"format": "sai-format", "collection": "vocab", "file": "f", "indexRange": [0, 1],
      "orderKey": "concat", "count": 1, "schema": "s", "records": [{}]}])

FIX["globals-envelope.json"] = (
    [{"format": "hoctieng-globals-split/1", "file": "globals/globals-rb.json", "group": "RB",
      "globals": {"RB_PH1": []}, "count": 1},
     {"format": "hoctieng-globals-split/1", "file": "globals/globals-ielts-vocab-c2.json",
      "group": "STANDALONE",
      "globals": {"IELTS_VOCAB_EXPAND_C2": {"$projectedFrom": {"collection": "vocab", "indexRange": [89, 180]}}}}],
    [{"format": "hoctieng-globals-split/1", "file": "f", "group": "RB", "globals": {}},
     {"format": "hoctieng-globals-split/1", "file": "f", "group": "RB"}])

# ---------------- chay kiem ----------------
def is_valid(validator, inst):
    return not list(validator.iter_errors(inst))

results = []
n_pass = n_fail = 0
for name in NAMES:
    schema = STORE[BASE + name]
    try:
        v = validator_for(schema)
    except Exception as e:  # schema khong hop le
        results.append((name, "SCHEMA-INVALID", str(e)))
        n_fail += 1
        continue
    good, bad = FIX.get(name, ([], []))
    if name == "common.json":
        # test cac $defs truc tiep (khong co FIX thong thuong)
        ok = True
        msgs = []
        for label, subschema, inst, expect in COMMON_TESTS:
            sub = validator_for(subschema)
            got = is_valid(sub, inst)
            if got != expect:
                ok = False
                msgs.append(f"{label}: muon {'PASS' if expect else 'FAIL'} duoc {'PASS' if got else 'FAIL'}")
        results.append((name, "PASS" if ok else "FAIL", "; ".join(msgs) if msgs else
                        f"{len(COMMON_TESTS)} sub-test dung/sai deu dung"))
        n_pass += ok
        n_fail += (not ok)
        continue
    msgs = []
    ok = True
    for i, g in enumerate(good):
        if not is_valid(v, g):
            ok = False
            msgs.append(f"mau dung #{i} bi FAIL: {[e.message for e in v.iter_errors(g)][:2]}")
    for i, b in enumerate(bad):
        if is_valid(v, b):
            ok = False
            msgs.append(f"mau sai #{i} lai PASS (le hong): {str(b)[:120]}")
    results.append((name, "PASS" if ok else "FAIL",
                    "; ".join(msgs) if msgs else f"{len(good)} mau dung PASS, {len(bad)} mau sai FAIL"))
    n_pass += ok
    n_fail += (not ok)

print(f"Schemas: {len(NAMES)} | PASS {n_pass} | FAIL {n_fail}")
for name, status, msg in results:
    print(f"  [{status}] {name}: {msg}")
sys.exit(0 if n_fail == 0 else 1)
