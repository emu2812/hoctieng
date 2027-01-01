/* test_v254_en.js — SOI LẠI track EN cho v254 (chỉ đo, không sửa nội dung).
   Pin các số đo chính của scratch-v254/measure_en.json (nháp v253 live, md5 index f41f6d52):
   vocab 377 bộ/7.656 thẻ/7.597 từ riêng; ngữ pháp 161 mục/1.386 quiz, 84/84 điểm chuẩn
   (matcher ĐÃ SỬA theo v249 — từ khóa tiếng Việt; matcher cũ v241 sai 4 điểm);
   tổng bước 1.668 (SUA 28/11 v266: +30 bước: 8 LP completion + 1 vocab Band 0 + 8 writing + 13 reading); readingMock 21 bài/304 câu;
   listeningPlus 144 bộ/710 câu + VOA 3 bài giọng thật; speaking 159 (P1 81/P2 44/P3 34
   theo partNum, +12 Roleplay); writing 154 đề + 86 drills; thi thử Đọc 40 câu,
   mốc 6.5 dùng MOCKREAD_65, 7.5+ dùng MOCKREAD_75 (SUA 28/11 v265); use/err 1.540/7.656 (20,1%);
   explain >180 từ: 0 mục (NHÁP loader — SUA 07/12 v286: BASE 3 muc -> NHAP 0 muc, dai nhat 180 tu); Band 7,0 = 2.894/8.532 (33,9%).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v254_en.js
   tại ~/workspace/ielts-rebuild
   SUA 07/12 v286: loader content.js CHUYEN tu cay cu (english-web-standalone) sang NHAP (T1 §3.9) — so cu do tu cay cu (8.539 the) lech so nhap (8.532 the); tat ca so duoi day do theo NHAP. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); /* SUA 07/12 v286: loader content.js ve NHAP (T1 §3.9) — cay cu do 8.539 the, nhap do 8.532 the */
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src +
    "\n;window.__C = CONTENT; window.__S = rbBuildChSteps(); window.__VOA = VOA_LISTEN_EN;" +
    " window.__M50 = IELTS_MOCKREAD_50; window.__M60 = IELTS_MOCKREAD_60; window.__M70 = IELTS_MOCKREAD_70;" +
    " window.__PH = phAllOrder(); window.__CEFR = CEFR_LEVELS;");
} catch (e) { console.log("EVAL ERROR:", e.message); process.exit(1); }
const C = w.__C, S = w.__S;
function wc(t) { return String(t || "").trim().split(/\s+/).filter(Boolean).length; }

// ---------- A. Từ vựng ----------
const vocab = C.vocab || [];
let cards = [];
vocab.forEach(s => (Array.isArray(s.cards) ? s.cards : []).forEach(c => cards.push({ band: s.band, c })));
const uniq = new Set(cards.map(x => String(x.c.w || "").trim().toLowerCase()));
check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove C1/C2 (15 the My); A1 vocab 574 bộ (SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; SUA 03/12 v276: +44 bo EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", vocab.length === 575, "sets=" + vocab.length);
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; A2 vocab 13.798 thẻ (SUA 23/12 W1-G: 13.783 -> 13.784 do +1 the speciality bo 563; SUA 19/12 v308: 8.552->13.783 do Đợt A +5.231 thẻ từ lõi EN; SUA 03/12 v276: +903 the; SUA 28/11 v266 E11: +190 the); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 (set 372 +1 shambles, set 421 +10 so thu tu); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 v285; SUA 07/12 v286: 8592->8532 theo NHAP (loader ve nhap, T1 §3.9; cay cu do 8539)", cards.length === 13821, "cards=" + cards.length);
check("SUA 01/01 v335: 13793->13808 do +15 tu rieng moi Octanove; SUA 31/12 v332: 13.788->13.793 do +8 the A12 (3 tu trung); SUA 30/12 v330: 13.791->13.788 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.790->13.791 do +1 tu rieng minster; SUA 25/12 v317 doi chieu: 13775->13790 do +15 tu rieng CEFR-J v1.6; A3 vocab 13.788 từ riêng (SUA 23/12 W1-G: 13.773 -> 13.774 do +1 tu rieng speciality; SUA 19/12 v308: 8.542->13.773 do Đợt A +5.231 thẻ (10 từ trùng); SUA 03/12 v276: +903 tu; SUA 29/11 v268 (TRIAGE w-t2-en-b): L2 dedup, 7597->7656; SUA 28/11 v266 E11); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 (set 372 +1 shambles, set 421 +10 so thu tu); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 v285; SUA 07/12 v286: 8592->8532 theo NHAP (loader ve nhap, T1 §3.9; cay cu do 8539)", uniq.size === 13808, "uniq=" + uniq.size);
check("SUA 31/12 v332: Band 7,0 2894->2895 do +1 the fungi A12 (bo 174); A4 Band 7,0 = 2.895 thẻ (33,9%) (SUA 07/12 v286: 2918->2894 theo NHAP; 2894/8532 = 33,9%)", cards.filter(x => x.band === "Band 7,0").length === 2895);
check("SUA 31/12 v332: Band 0 226->228 do +like (bo 24) +sweet (bo 305) A12; A5 Band 0 = 228 thẻ (SUA 28/11 v266 E11: +60 the)", cards.filter(x => x.band === "Band 0").length === 228);
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; A6 use 13.798 / err 13.798 (err 100%), col 100% (SUA 23/12 W1-G: use 9.094 -> 9.095, err 8.715 -> 8.716 do +1 the speciality co use+err; (SUA 21/12 v310 GĐ3: use 9.093->9.094 do GĐ2 them 1 truong use cho the EN resume; SUA 19/12 v308: use 3.862->9.093, err 3.484->8.715 do Đợt A +5.231 thẻ moi deu co use+err; SUA 08/12 v287 F-D ENDUP: use 2508->2862 do +288 the EN co use tu L14 F-C (chua pin) +66 the ENDUP F-D bo 169-200; SUA 05/12 v284: 2463->2474 do 11 the moi deu co use+err) (SUA 03/12 v276: +903 use/err; SUA 28/11 v266 E11: +10 use/err home + 60 use/err Band 0); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 04/12 v281: use/err 2443->2463 (+20 the bo so dem moi deu co use+err), 28,5%->28,7%; SUA 06/12 v285: 2474->2476 do +2 the moi deu co use+err v285; SUA 07/12 v286: use 2476->2508, err 2476->2480, tong 8592->8532 theo NHAP (loader ve nhap, T1 §3.9); SUA 14/12 v301 WR-EN: use 2862->3862, err 2480->3484 (do that bang probe /tmp/probe_use_c.js, load content.js NHAP); SUA 24/12 v316: use 9.096 -> 13.785, err 8.717 -> 13.785 do WR-EN dien use/err cho 5.068 the (sau EN 13.785/13.785, col giu 13.785); do lai bang probe_fixD_counts.js, khop GA run 51508606514", cards.filter(x => x.c.use).length === 13821 && cards.filter(x => x.c.err).length === 13821 && cards.filter(x => x.c.col).length === 13821);

// ---------- B. Ngữ pháp 84/84 (matcher đã sửa — v249) ----------
const gram = C.grammar || [];
const qTotal = gram.reduce((a, g) => a + ((g.quiz || []).length), 0);
check("B1 grammar 161 mục", gram.length === 161, "items=" + gram.length);
check("B2 grammar 1.386 quiz", qTotal === 1386, "quiz=" + qTotal);
const inten = gram.find(g => /tăng cường/i.test(g.name || ""));
const will = gram.find(g => /^will/i.test(g.name || ""));
check("B3 intensifiers #114 có thật (tên tiếng Việt)", !!inten && inten.name === "Từ tăng cường: very, really, quite", inten && inten.name);
check("B4 will #116 có thật (tên tiếng Việt)", !!will && will.name === "Will — quyết định tức thì, lời hứa và lời đề nghị", will && will.name);
check("B5 intensifiers: level Band 3,0, quiz 8", inten && inten.level === "Band 3,0" && (inten.quiz || []).length === 8);
check("B6 will: level Band 3,5, quiz 8, đủ 4 dùng", will && will.level === "Band 3,5" && (will.quiz || []).length === 8 &&
  /quyết định tức thì/.test(will.explain) && /lời hứa/.test(will.explain) && /đề nghị/.test(will.explain) && /từ chối/.test(will.explain));
const over180 = gram.filter(g => wc(g.explain) > 180);
check("B7 explain >180 từ: 0 mục (NHÁP loader; SUA 07/12 v286: BASE 3 muc -> NHAP 0 muc — C2 #149-160 deu <=180 sau v266 E13, dai nhat nhap la 180 tu; T1 §3.9 loader ve nhap)", over180.length === 0, "n=" + over180.length);
check("B8 explain dài nhất 180 từ ('Dấu gạch ngang và ngoặc đơn trong câu dài học thuật', NHÁP loader; SUA 07/12 v286: BASE 224 -> NHAP 180)", Math.max.apply(null, gram.map(g => wc(g.explain))) === 180);
const exFirst = gram.filter(g => /^Ví dụ/.test(String(g.explain || "").trim())).length;
check("B9 ngữ pháp mở bằng 'Ví dụ': 112/161 (SUA 14/12 v300 vong 2: 113 -> 112 do v300 D viet lai explain muc 148 'Ke chuyen bang thi qua khu' ('Ví dụ trước:' -> 'Nghe lại 3 câu trên, rồi đọc quy tắc: ...'); 30 explain khac viet lai tu 'Nhìn ví dụ trước nhé'/'Nghe hai câu này trước'... khong bat dau bang 'Ví dụ' nen khong doi dem nay)", exFirst === 112, "n=" + exFirst);
const notViDu = gram.filter(g => !/^Ví dụ/.test(String(g.explain || "").trim()));
check("B10 48 mục còn lại đều mở bằng biến thể ví dụ-trước", notViDu.every(g => /^(Nhìn|Nghe|Nhớ|Hãy|Tưởng|Xem|Đọc|Thử|So sánh|Cùng)/.test(String(g.explain || "").trim())), "n=" + notViDu.length);

// ---------- C. Phát âm + khóa tuần tự ----------
check("C1 44 âm", w.__PH.length === 44, "n=" + w.__PH.length);
const pos = s => w.__PH.indexOf(s);
check("C2 5 cặp dài/ngắn kề nhau", [["i:", "ɪ"], ["ɑ:", "ʌ"], ["ɔ:", "ɒ"], ["u:", "ʊ"], ["ɜ:", "ə"]].every(([a, b]) => Math.abs(pos(a) - pos(b)) === 1));
check("C3 khóa v211: khách mới mở được m, không mở được æ/ʃ", w.eval('phOpenSym("m")') === true && w.eval('phOpenSym("\\u00e6")') === false && w.eval('phOpenSym("\\u0283")') === false);
check("C4 RB_PRON_TOPICS 13/13 mở bằng 'Ví dụ trước:'", w.eval('RB_PRON_TOPICS.filter(function(x){return String(x.explain||"").indexOf("Ví dụ trước:")===0;}).length') === 13);
check("C5 PRON_DIAG_SETS.en 12 mẫu", w.eval('PRON_DIAG_SETS.en.length') === 12);

// ---------- D. Nghe/Đọc/Viết/Nói ----------
const lp = C.listeningPlus || [];
const lpQ = lp.reduce((a, x) => a + ((x.questions || []).length), 0);
check("D1 listeningPlus 174 bộ/860 câu (SUA 19/12 v308: 164/810->174/860 do +10 bộ Nghe dài C2; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 bo Nghe EN, 144/710->146/720; SUA 28/11 v266 E02: +8 bo completion x 5 cau; SUA 05/12 v282: LP 146/720->156/770 do V5+L4 +2 bo diagram + L1 +8 bo S1; SUA 05/12 v284: 156/770->164/810 do +8 bo Nghe Section 4 v284-07)", lp.length === 174 && lpQ === 860, lp.length + "/" + lpQ);
const rm = C.readingMock || [];
const rmQ = rm.reduce((a, x) => a + ((x.qs || x.questions || []).length), 0);
check("D2 readingMock 21 bài/304 câu", rm.length === 21 && rmQ === 304, rm.length + "/" + rmQ);
const VOA = w.__VOA;
check("D3 VOA 3 bài, band 3,0/3,5/4,0", Array.isArray(VOA) && VOA.length === 3 && VOA.map(r => r.band).join("|") === "Band 3,0|Band 3,5|Band 4,0", VOA && VOA.map(r => r.band).join(","));
check("D4 VOA mỗi bài 4 câu hỏi, audio mp3 VOA", VOA.every(r => (r.qs || []).length === 4 && /^https:\/\/voa-audio\.voanews\.eu\/vle\/\d{4}\/\d{2}\/\d{2}\/[0-9a-f-]+\.mp3$/.test(r.audio)));
check("D5 VOA transcript đủ dài (438/513/615 từ) (SUA 30/12 v330: S0-LR-02 grindstone 616->615, S0-LR-05 xoa U+200B 514->513)", VOA.map(r => wc(r.transcript)).join(",") === "438,513,615", VOA.map(r => wc(r.transcript)).join(","));
check("D6 VOA nhãn giọng thật có trong index.html", htmlSrc.indexOf("Giọng thật — người đọc VOA (giọng Mỹ, tốc độ chậm ~100 từ/phút). Không phải giọng Anh-Anh.") >= 0);
check("D7 writing 169 đề (SUA 19/12 v308: 159->169 do +10 bài Viết C2; SUA 04/12 v279: 154->158 do +4 thu Task 1 GT; SUA 28/11 v266 E15: +4 pie + 4 map; SUA 07/12 v286: 158->159 theo NHAP, Task 1 +1)", (C.writing || []).length === 169, "n=" + (C.writing || []).length);
check("D8 writing Task 1: 64, Task 2: 63 (SUA 19/12 v308: 59/58->64/63 do +10 bài Viết C2; SUA 04/12 v279: Task 1 54->58 do +4 thu Task 1 GT; SUA 28/11 v266 E15: +8 Task 1; SUA 07/12 v286: Task 1 58->59 theo NHAP)", (C.writing || []).filter(x => x.type === "Task 1").length === 64 && (C.writing || []).filter(x => x.type === "Task 2").length === 63);
check("D9 writingDrills 94 (SUA 05/12 v284 v284-10: 86->94 do +4 Band 0 +4 Band 8,5)", (C.writingDrills || []).length === 94, "n=" + (C.writingDrills || []).length);
const byPN = {}; (C.speaking || []).forEach(x => { byPN[x.partNum] = (byPN[x.partNum] || 0) + 1; });
check("D10 speaking 178: P1 88/P2 49/P3 41 (partNum) + 12 Roleplay (SUA 19/12 v308: 168->178, P1 85->88, P2 46->49, P3 37->41 do +10 bài Nói C2; SUA 05/12 v284: 163->164 do +1 bai Noi P3) (SUA 29/11 v266 W6: +4 bai Noi van hoa, P1+2/P2+1/P3+1); SUA 06/12 v285: 164->168 do +4 bai Noi van hoa v285-012 (P1 83->85, P2 45->46, P3 36->37)", (C.speaking || []).length === 178 && byPN[1] === 88 && byPN[2] === 49 && byPN[3] === 41, JSON.stringify(byPN));
check("D11 reading 204 bộ/1024 câu (SUA 19/12 v308: 194/974->204/1024 do +10 bài Đọc C2; SUA 29/11 v266 W6: +4 bai Doc van hoa, 900->916 cau; SUA 28/11 v266 E16: +13 bo x 4 cau; SUA 05/12 v284: 186/916->187/946 do +1 bo Doc moi + 26 cau chen vao bo san co v284-33); SUA 06/12 v285: 187/946->191/962 do +4 bo Doc van hoa v285-012; SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193)", (C.reading || []).length === 204 && (C.reading || []).reduce((a, x) => a + ((x.qs || x.questions || []).length), 0) === 1024);

// ---------- E. Thi thử + tổng bước + CEFR ----------
function mockTotal(m) { return m.reduce((a, p) => a + ((p.qs || p.questions || []).length), 0); }
check("E1 MOCKREAD 50/60/70 mỗi bộ 3 bài/40 câu", [w.__M50, w.__M60, w.__M70].every(m => m.length === 3 && mockTotal(m) === 40));
check("E2 mốc 6.5 dùng MOCKREAD_65, 7.5+ dùng MOCKREAD_75 (SUA 28/11 v265: tach moc 6.5/7.5+ khoi MOCKREAD_70; code renderMockTest)", /milestone === "4.5" \? IELTS_MOCKREAD_50 : milestone === "5.5" \? IELTS_MOCKREAD_60 : milestone === "6.5" \? IELTS_MOCKREAD_65 : IELTS_MOCKREAD_75/.test(htmlSrc));
check("E3 mốc 50/60/70 là 3 bộ bài khác nhau", JSON.stringify(w.__M50.map(p => p.title)) !== JSON.stringify(w.__M70.map(p => p.title)));
let totalSteps = 0; Object.keys(S).forEach(b => { totalSteps += S[b].length; });
check("SUA 01/01 v335: 2040->2041 do +1 buoc tu vung Band 8,5 moi; E4 tổng bước EN 2.040 (SUA 23/12 v315 F5b P2-S2-13: 2.014->2.040 do +4 chặng đệm/nâng cao trỏ nội dung cũ (+26 bước); SUA 19/12 v308: 1.773->2.014 do Đợt A +241 buoc; SUA 05/12 v284: 1741->1756 do +4 Luyen viet Band 8,5 +8 bo Nghe S4 +1 bo Doc +1 bai Noi P3 +1 buoc khac; SUA 05/12 v282: 1731->1741 do +10 bo LP (L1 +8 S1 + L4 +2 diagram); SUA 04/12 v281: 1730->1731 do +1 bo so dem v280; SUA 04/12 v279: 1726->1730 do +4 thu Task 1 GT; SUA 03/12 v276: +44 buoc tu vung Band 8,5, 1682->1726; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 bo Nghe, 1680->1682; SUA 29/11 v266 W6: +12 van hoa, 1668->1680; SUA 28/11 v266: +30 buoc; v265: 1.638); SUA 06/12 v285: 1756->1769 do +13 buoc van hoa v285-012 (+4 Doc, +4 Noi, +4 Role, +1 buoc khac); SUA 06/12 v285: do lai: 1768 (duong standalone content.js; duong nhap content.js = 1769); SUA 07/12 v286: 1768->1769 theo NHAP (loader ve nhap, T1 §3.9); SUA 14/12 v301 DU-EN-08: +3 bai doc Band 5,0 (read:191-193)", totalSteps === 2041, "total=" + totalSteps);
check("E5 VOA mỗi band 3,0/3,5/4,0 đúng 1 bước 'Nghe giọng thật'", ["Band 3,0", "Band 3,5", "Band 4,0"].every(b => S[b].filter(s => (s.type || "") === "Nghe giọng thật").length === 1));
check("E6 Band 0: Viết (write:95) đầu, rồi Từ vựng (Gia đình, set 305), rồi Viết ×9 — Phát âm 44 âm đã là bước mở đầu Chương 1 (RB_CH1_STEPS[0]=pron1) nên không đếm lại ở Band 0 (SUA 29/11 v267 (TRIAGE-A): T5 bo buoc Phat am 44 am khoi Band 0 (dem 2 lan voi pron1 mo dau Chuong 1); SUA 28/11 v266 E12; SUA 07/12 v286: write:94->write:95 theo NHAP do +1 de Task 1 chen truoc)", S["Band 0"][0].type === "Viết" && S["Band 0"][0].doneKey === "write:95" && S["Band 0"][1].type === "Từ vựng" && S["Band 0"][1].lesson && S["Band 0"][1].lesson.setIdx === 305 && S["Band 0"].slice(2, 11).every(s => s.type === "Viết") && S["Band 0"].slice(11, 21).every(s => s.type === "Nghe ngắn") && S["Band 0"].slice(21, 31).every(s => s.type === "Nghe dài") && S["Band 0"].slice(31, 41).every(s => s.type === "Đọc") && S["Band 0"].slice(41).every(s => s.type === "Nói") && w.eval("RB_CH1_STEPS[0].id") === "pron1");
check("E7 bước cuối mỗi chương (trừ Band 0) là Ôn xen kẽ", Object.keys(S).filter(b => b !== "Band 0").every(b => S[b][S[b].length - 1].type === "Ôn xen kẽ"));
check("E8 cổng 80% còn là gợi ý: công thức 80% vẫn tính trong chapterTestOpen (SUA 02/12 v274: cổng mở luôn, chỉ nhắc nhẹ — worker cổng giữ hàm + công thức, chỉ bỏ nhánh chặn; biến gs doi thanh steps nên regex cu gs.length khong khop nua)", /dc >= Math\.ceil\(steps\.length \* 0\.8\)/.test(htmlSrc));
check("E8b kiểm tra cuối chương mở luôn + hiện nhắc nhẹ khi chưa đủ 80% (SUA 02/12 v274: cổng 80% chỉ còn là gợi ý — xem renderChapterTest/gateHint; SUA 07/12 v286: cau nhac that la 'Bài kiểm tra mở luôn — nên làm khi đã xong 80% số bước', khong phai 'Chưa đủ vẫn làm được'; hanh vi nut mo luon da kiem o test_phase1.js A12, test_split_roadmap.js A9)", htmlSrc.indexOf("gateHint") >= 0 && htmlSrc.indexOf("Bài kiểm tra mở luôn") >= 0);
check("E9 CEFR_LEVELS 6 mức A1–C2", w.__CEFR.length === 6 && w.__CEFR[0].level === "A1" && w.__CEFR[5].level === "C2");
check("E10 RB_STAGE_INFO.cefr đủ 18 band (SUA 23/12 v315 F5b P2-S2-13: 14->18 do +4 chặng đệm/nâng cao)", w.eval('Object.keys(RB_STAGE_INFO).length') === 18 && w.eval('RB_STAGE_INFO["Band 0"].cefr') === "Pre-A1" && w.eval('RB_STAGE_INFO["Band 8,5"].cefr') === "C2");
check("E11 IELTS_BAND_CEFR: 5.0 = cuối B1–đầu B2, 5.5 = B2", w.eval('IELTS_BAND_CEFR["5,0"].label') === "cuối B1 - bắt đầu B2" && w.eval('IELTS_BAND_CEFR["5,5"].label') === "B2 (đầu dải)");

// ---------- F. Wording QT-23 (sau khi bóc /* */ comment) ----------
const stripped = htmlSrc.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
check("F1 'tầng 1/2/3' 0 lần ngoài comment", ["tầng 1", "tầng 2", "tầng 3"].every(t => stripped.indexOf(t) < 0));
check("F2 'quỹ đạo'/'YIN'/'nhị phân' 0 lần ngoài comment", ["quỹ đạo", "YIN", "nhị phân"].every(t => stripped.indexOf(t) < 0));
check("F3 '3 tầng đánh giá' 0 lần", htmlSrc.indexOf("3 tầng đánh giá") < 0);
check("F4 'Âm yếu của tôi' có trong index.html", htmlSrc.indexOf("Âm yếu của tôi") >= 0);

console.log("\nTOTAL: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
