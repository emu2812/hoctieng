import io
def load(p): return io.open(p, encoding="utf-8").read()
def save(p, s): io.open(p, "w", encoding="utf-8").write(s)
def rep(s, old, new):
    n = s.count(old)
    assert n == 1, "anchor count %d != 1: %r" % (n, old[:90])
    return s.replace(old, new)

# ---------- test_title_sync_d.js ----------
p = "test_title_sync_d.js"; s = load(p)
s = rep(s, 'check("GRAMMAR_VIDEOS van 185 khoa (SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 4b xoa/gop 6 video)", Object.keys(cur).length === 185,',
        'check("GRAMMAR_VIDEOS van 190 khoa (SUA 19/12 v308 Dot A: 185->190 do +3 tcStrategy:0/1/2 (A1a) +2 pronAdv:wouldYou/been khoi phuc (A5); SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 4b xoa/gop 6 video)", Object.keys(cur).length === 190,')
s = rep(s, 'const V300_KEYS = new Set("mockSheet:lizMock,pronAdv:intrusiveR,pronAdv:linkingR".split(","));',
        'const V300_KEYS = new Set("mockSheet:lizMock,pronAdv:intrusiveR,pronAdv:linkingR".split(","));\n// SUA 19/12 v308 Dot A A1a: 3 khoa tcStrategy moi (tai dung video thu vien tc-w2/tc-w3/tc-w11) — khong co trong snapshot pre-title, khong tinh vao "khoa ngoai dot".\nconst V308_KEYS = new Set("tcStrategy:0,tcStrategy:1,tcStrategy:2".split(","));')
s = rep(s, 'if (EXP[k] || BATCH2_KEYS.has(k) || V300_KEYS.has(k)) return;',
        'if (EXP[k] || BATCH2_KEYS.has(k) || V300_KEYS.has(k) || V308_KEYS.has(k)) return;')
save(p, s); print("OK title_sync_d")

# ---------- test_video6.js ----------
p = "test_video6.js"; s = load(p)
s = rep(s, 'check("V1 registry du 92 video (SUA 10/12 v290 W2 DU-C-09:',
        'check("V1 registry du 94 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09:')
s = rep(s, 'Array.isArray(VN) && VN.length === 92', 'Array.isArray(VN) && VN.length === 94')
s = rep(s, 'check("V5 TP 29 video (19 day + 10 giai tri; v95: 17 cu + 10 moi; v139: +tp-e10; SUA 01/12 v271: 28->29)", perTrack.tp === 29,',
        'check("V5 TP 31 video (21 day + 10 giai tri; v95: 17 cu + 10 moi; v139: +tp-e10; SUA 01/12 v271: 28->29; SUA 19/12 v308 Dot A: 29->31 do khoi phuc tp-w12/tp-w18 day)", perTrack.tp === 31,')
s = rep(s, 'check("V6 65 day + 26 giai tri + 1 tu lieu (SUA 10/12 v290 W2 DU-C-09:',
        'check("V6 67 day + 26 giai tri + 1 tu lieu (SUA 19/12 v308 Dot A: day 65->67 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09:')
s = rep(s, 'dayN === 65 && entN === 26 && tulN === 1', 'dayN === 67 && entN === 26 && tulN === 1')
s = rep(s, 'check("V11 khong trung ID kho cu (day + viet chu + nhung cu)", !VN.some(function (v) { return oldIds.has(v.id); }), "trung: " + VN.filter(function (v) { return oldIds.has(v.id); }).map(function (v) { return v.id; }).join(","));',
        '/* SUA 19/12 v308 Dot A A1a: 3 video thu vien tc-w2 (X87J_MStzYM), tc-w3 (F4hCBTSM99U), tc-w11 (qVp_YiFzxTA) duoc tai dung lam GRAMMAR_VIDEOS tcStrategy:0/1/2 (cung title/channel/note) — trung ID co chu y, khong tinh la trung kho cu; V11b ghim dung 3 ID nay. */\nconst V308_REUSED = new Set(["X87J_MStzYM", "F4hCBTSM99U", "qVp_YiFzxTA"]);\ncheck("V11 khong trung ID kho cu (day + viet chu + nhung cu) (SUA 19/12 v308 Dot A A1a: tru 3 ID tai dung lam tcStrategy:0/1/2)", !VN.some(function (v) { return oldIds.has(v.id) && !V308_REUSED.has(v.id); }), "trung: " + VN.filter(function (v) { return oldIds.has(v.id) && !V308_REUSED.has(v.id); }).map(function (v) { return v.id; }).join(","));\ncheck("V11b 3 ID tai dung dung la tc-w2/tc-w3/tc-w11 = tcStrategy:0/1/2 (SUA 19/12 v308 Dot A A1a)", ["tc-w2", "tc-w3", "tc-w11"].every(function (k, i) { var e = VN.filter(function (v) { return v.key === k; })[0]; var g = w0.eval("GRAMMAR_VIDEOS")["tcStrategy:" + i]; return e && g && e.id === g.id; }), JSON.stringify(["tc-w2", "tc-w3", "tc-w11"].map(function (k, i) { var e = VN.filter(function (v) { return v.key === k; })[0]; var g = w0.eval("GRAMMAR_VIDEOS")["tcStrategy:" + i]; return k + "=" + (e && e.id) + " / tcStrategy:" + i + "=" + (g && g.id); })));')
s = rep(s, 'practiceBlock(w4, "tp", "videoNewCardtp", 19, 10); /* v139: +tp-e10; SUA 01/12 v271: 18->19 */',
        'practiceBlock(w4, "tp", "videoNewCardtp", 21, 10); /* v139: +tp-e10; SUA 01/12 v271: 18->19; SUA 19/12 v308 Dot A: 19->21 do khoi phuc tp-w12/tp-w18 day */')
save(p, s); print("OK video6")

# ---------- test_video_topup_v95.js ----------
p = "test_video_topup_v95.js"; s = load(p)
s = rep(s, 'check("T2 registry nhap co 92 video (SUA 10/12 v290 W2 DU-C-09:',
        'check("T2 registry nhap co 94 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09:')
s = rep(s, 'Array.isArray(VN) && VN.length === 92', 'Array.isArray(VN) && VN.length === 94')
s = rep(s, 'check("T3 tong video moi = 44 (SUA 10/12 v290 W2 DU-C-09:',
        'check("T3 tong video moi = 45 (SUA 19/12 v308 Dot A: 44->45 do +tp-w18 moi so baseline (tp-w12 da co trong baseline v94); SUA 10/12 v290 W2 DU-C-09:')
s = rep(s, 'added.length === 44', 'added.length === 45')
s = rep(s, 'check("T7 TP them dung 14 video moi (v139: +tp-e10; SUA 01/12 v271: 11->14 = -tp-w17/-tp-w18 +tp-w10a/b/c +tp-w17a/b)", addedByTrack.tp === 14,',
        'check("T7 TP them dung 15 video moi (v139: +tp-e10; SUA 19/12 v308 Dot A: 14->15 do +tp-w18; SUA 01/12 v271: 11->14 = -tp-w17/-tp-w18 +tp-w10a/b/c +tp-w17a/b)", addedByTrack.tp === 15,')
s = rep(s, '/* SUA 01/12 v271: TP day moi 6->9 = -tp-w17/-tp-w18 +tp-w10a/b/c +tp-w17a/b */',
        '/* SUA 01/12 v271: TP day moi 6->9 = -tp-w17/-tp-w18 +tp-w10a/b/c +tp-w17a/b; SUA 19/12 v308 Dot A: TP day moi 9->10 do +tp-w18 */')
s = rep(s, 'var expDay = (t === "tp") ? 9 : 6;', 'var expDay = (t === "tp") ? 10 : 6;')
s = rep(s, 'check("T10 video moi khong trung ID kho cu", !added.some(function (v) { return oldStoreIds.has(v.id); }),\n  "trung: " + added.filter(function (v) { return oldStoreIds.has(v.id); }).map(function (v) { return v.id; }).join(","));',
        '/* SUA 19/12 v308 Dot A A1a: tc-w11 (qVp_YiFzxTA) trong `added` duoc tai dung lam GRAMMAR_VIDEOS tcStrategy:2 — trung ID co chu y, khong tinh la trung kho cu; T10b ghim dung ID nay. */\nconst T10_REUSED = new Set(["qVp_YiFzxTA"]);\ncheck("T10 video moi khong trung ID kho cu (SUA 19/12 v308 Dot A A1a: tru ID qVp_YiFzxTA tai dung lam tcStrategy:2)", !added.some(function (v) { return oldStoreIds.has(v.id) && !T10_REUSED.has(v.id); }),\n  "trung: " + added.filter(function (v) { return oldStoreIds.has(v.id) && !T10_REUSED.has(v.id); }).map(function (v) { return v.id; }).join(","));\ncheck("T10b ID tai dung qVp_YiFzxTA dung la tc-w11 = tcStrategy:2 (SUA 19/12 v308 Dot A A1a)", (function () { var e = VN.filter(function (v) { return v.key === "tc-w11"; })[0]; var g = w0.eval("GRAMMAR_VIDEOS")["tcStrategy:2"]; return e && g && e.id === "qVp_YiFzxTA" && g.id === "qVp_YiFzxTA"; })());')
save(p, s); print("OK topup_v95")

# ---------- test_v125e_video_lib_empty.js ----------
p = "test_v125e_video_lib_empty.js"; s = load(p)
s = rep(s, 'check("D1 VIDEO_NEW 92 video (SUA 10/12 v290 W2 DU-C-09:',
        'check("D1 VIDEO_NEW 94 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09:')
s = rep(s, 'w.eval("(typeof VIDEO_NEW !== \'undefined\' ? VIDEO_NEW.length : -1)") === 92',
        'w.eval("(typeof VIDEO_NEW !== \'undefined\' ? VIDEO_NEW.length : -1)") === 94')
save(p, s); print("OK v125e")

# ---------- test_v139_subtitle_row.js ----------
p = "test_v139_subtitle_row.js"; s = load(p)
s = rep(s, 'check("B5b-VIDEO_NEW 91 -> 92 -> 93 -> 92 video (SUA 10/12 v290 W2 DU-C-09:',
        'check("B5b-VIDEO_NEW 91 -> 92 -> 93 -> 92 -> 94 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09:')
s = rep(s, 'evOf(w0, "VIDEO_NEW.length") === 92', 'evOf(w0, "VIDEO_NEW.length") === 94')
save(p, s); print("OK v139")

# ---------- test_v234_listen_hub.js ----------
p = "test_v234_listen_hub.js"; s = load(p)
s = rep(s, 'check("E2 zhVocab = 441 bo / 9.649 the (SUA 23/11 v243:',
        'check("E2 zhVocab = 441 bo / 9.650 the (SUA 19/12 v308 Dot A: 9649->9650 do +1 the ZH moi; SUA 23/11 v243:')
s = rep(s, 'zv.reduce((a, s) => a + (s.cards || []).length, 0) === 9649',
        'zv.reduce((a, s) => a + (s.cards || []).length, 0) === 9650')
save(p, s); print("OK v234")

# ---------- test_v246_listen246.js ----------
p = "test_v246_listen246.js"; s = load(p)
s = rep(s, 'check("F1 ZH_LISTENING 127 / TC_LISTEN 160 / listeningPlus 164 (SUA 05/12 v284:',
        'check("F1 ZH_LISTENING 127 / TC_LISTEN 240 / listeningPlus 174 (SUA 19/12 v308 Dot A: TC_LISTEN 160->240 do +80 muc 4 mang ADD, LP 164->174 do +10 muc Nghe dai; SUA 05/12 v284:')
s = rep(s, 'w.eval("TC_LISTEN.length") === 160', 'w.eval("TC_LISTEN.length") === 240')
s = rep(s, 'lpLen0 === 164', 'lpLen0 === 174')
s = rep(s, 'check("F2 VIDEO_NEW en 19 / zh 23 / tc 21 / tp 29 (SUA 28/11 v266:',
        'check("F2 VIDEO_NEW en 19 / zh 23 / tc 21 / tp 31 (SUA 19/12 v308 Dot A: tp 29->31 do khoi phuc tp-w12/tp-w18; SUA 28/11 v266:')
s = rep(s, 'w.eval(\'videoNewList("tp").length\') === 29', 'w.eval(\'videoNewList("tp").length\') === 31')
save(p, s); print("OK v246")

# ---------- test_vocab_logistics_medical.js ----------
p = "test_vocab_logistics_medical.js"; s = load(p)
s = rep(s, 'check("vocab co 423 bo (143 + 20 dot mo rong',
        'check("vocab co 574 bo (SUA 19/12 v308 Dot A: 423->574 do +151 bo EN CEFR-J moi; 143 + 20 dot mo rong')
s = rep(s, 'v.length === 423', 'v.length === 574')
s = rep(s, 'check("tong the 8552 (SUA 15/12 v303 L-08:',
        'check("tong the 13783 (SUA 19/12 v308 Dot A: 8552->13783 do +5231 the EN CEFR-J moi; SUA 15/12 v303 L-08:')
s = rep(s, 'v.reduce((a, s) => a + (s.cards || []).length, 0) === 8552',
        'v.reduce((a, s) => a + (s.cards || []).length, 0) === 13783')
s = rep(s, 'check("chuoi moi 7001 tu rieng + chi trung 2 tu voi chuoi cu (SUA 15/12 v303 L-08:',
        'check("chuoi moi 12232 tu rieng + chi trung 2 tu voi chuoi cu (SUA 19/12 v308 Dot A: 7001->12232 do +5231 tu rieng EN CEFR-J moi, 0 trung them voi chuoi cu; SUA 15/12 v303 L-08:')
s = rep(s, 'newWords.size === 7001', 'newWords.size === 12232')
s = rep(s, 'check("zhVocab tong 9649 the (SUA 23/11 v243:',
        'check("zhVocab tong 9650 the (SUA 19/12 v308 Dot A: 9649->9650 do +1 the ZH moi; SUA 23/11 v243:')
s = rep(s, 'z.reduce((a, s) => a + s.cards.length, 0) === 9649',
        'z.reduce((a, s) => a + s.cards.length, 0) === 9650')
s = rep(s, 'check("chuoi ZH tong 9649 the / 7536 tu rieng (SUA 23/11 v243:',
        'check("chuoi ZH tong 9650 the / 7537 tu rieng (SUA 19/12 v308 Dot A: 9649/7536->9650/7537 do +1 the/tu rieng ZH moi; SUA 23/11 v243:')
s = rep(s, 'seen.size === 7536', 'seen.size === 7537')
save(p, s); print("OK logistics")

# ---------- test_vocab_unified_v103.js (D1 TC 15 -> 12) ----------
p = "test_vocab_unified_v103.js"; s = load(p)
s = rep(s, '''check("D1 (v120) TC mo bai 5 buoc: co nut Nghe, tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/15 · Bước 1/5' (v170 N4), khong con tcmark", !!q(w, "#ttHeardNext") && txt(w, "#app").indexOf("Thẻ 1/15 · Bước 1/5") >= 0''',
        '''check("D1 (v120) TC mo bai 5 buoc: co nut Nghe, tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/12 · Bước 1/5' (v170 N4) (SUA 19/12 v308 Dot A: bo TC dau tien gio la v381 bo A1 moi 'Chào hỏi và giới thiệu' 12 the, thay bo cu 15 the), khong con tcmark", !!q(w, "#ttHeardNext") && txt(w, "#app").indexOf("Thẻ 1/12 · Bước 1/5") >= 0''')
save(p, s); print("OK v103")

# ---------- test_vocab_v108d.js (D2c TC 15 -> 12) ----------
p = "test_vocab_v108d.js"; s = load(p)
s = rep(s, '''check("D2c (v120) TC: tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/15 · Bước 1/5' (v170 N4)",
      ((txt(w, "#app") || "").includes("Thẻ 1/15 · Bước 1/5"))''',
        '''check("D2c (v120) TC: tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/12 · Bước 1/5' (v170 N4) (SUA 19/12 v308 Dot A: bo TC dau tien gio la v381 bo A1 moi 12 the)",
      ((txt(w, "#app") || "").includes("Thẻ 1/12 · Bước 1/5"))''')
save(p, s); print("OK v108d")

# ---------- test_v118_vocab_cards.js (TC 15 -> 12, TP giu 15) ----------
p = "test_v118_vocab_cards.js"; s = load(p)
s = rep(s, '''check(t + ": bo dem chu 'Thẻ 1/N · Bước 1/5' CO mat o chan the (v170 N4: EN/ZH N=20, TC/TP N=15) + tien do o thanh tren .vk-progress", !!footP && norm(footP.textContent).indexOf((t === "tc" || t === "tp") ? "Thẻ 1/15 · Bước 1/5" : "Thẻ 1/20 · Bước 1/5") >= 0''',
        '''check(t + ": bo dem chu 'Thẻ 1/N · Bước 1/5' CO mat o chan the (v170 N4: EN/ZH N=20, TC N=12 Dot A bo A1 moi, TP N=15) (SUA 19/12 v308 Dot A: TC 15->12 do bo TC dau tien gio la v381 bo A1 moi 12 the) + tien do o thanh tren .vk-progress", !!footP && norm(footP.textContent).indexOf((t === "tc") ? "Thẻ 1/12 · Bước 1/5" : (t === "tp") ? "Thẻ 1/15 · Bước 1/5" : "Thẻ 1/20 · Bước 1/5") >= 0''')
save(p, s); print("OK v118")
print("ALL DONE")
