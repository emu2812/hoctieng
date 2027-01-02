// v280 (04/12/2026): pin so dem TC/EN + kho ZH + mau luan HSK6 — chi do, khong sua noi dung.
// TC: +3 bo/51 the so dem (378/5.645 -> 381/5.696) + buoc v378/v379/v380 chang 450 (301 -> 304 buoc,
//   tong buoc TC 804 -> 807; tich luy chang [2915,3740,4985,5645] -> [2966,3791,5036,5696]).
// SUA 04/12 v281: TC 381/5.696 -> 381/5.702 (+6 the so thu tu 14-19 vao bo 380: 11 -> 17 the).
// EN: +1 bo/20 the "So dem bo sung" cuoi kho (421/8.559 -> 422/8.579): 26-29, 70/80/90, thousand,
//   so thu tu 11-20 + thirtieth, "one thousand" (hundred + first da co o bo idx 25 nen khong them trung).
// ZH: +美国/美国人 vao bo HSK1 idx 267 (gfl 0 — ngoai khung GF; nguon HSK 2.0 cap 1);
//   chuyen 迟到 HSK4 -> HSK3 ca 2 the (bo 122 -> bo 33, bo 147 -> bo 61; gfl giu 4 theo GF0025-2021,
//   nhan HSK dung la HSK3 theo HSK 2.0 + de cuong HSK 3.0). HSK: 682/935/1318/1768/2263/2683. (SUA 06/12 v285: HSK2 933->934 do +1 the 第一 HSK2 #174, tong 9646->9647; SUA 14/12 v301 DU-C-13: HSK1 681->682 (+一千), HSK2 934->935 (+一万), tong 9647->9649.)
//   File nguon: hsk15_analysis_raw.json set 122 n 20->19, set 35 n 20->21; hsk15_unique_words.txt 5.362->5.364 dong.
// zh-mock-w6-01: SUA 06/12 v285 ZH-NEW-07 — dung lai thanh 缩写 (tom tat): doan van
// truyen ke tu soan ~957 chu Han (~1.000 chu), bai mau tom tat ~404 chu Han (400字左右,
// chi thuat lai, khong quan diem); minChars 400 giu nguyen (quy uoc noi bo).
// cache sw.js = ielts-cache-v333 (v280 con 0 lan). SUA 04/12 v281: cache v280->v281.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v280_numbers_zh.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT; /* CONTENT la const: giu lai qua __C */");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const C = w.__C;
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const EN = C.vocab, TC = get("TC_VOCAB"), ZH = C.zhVocab;
const cnt = a => a.reduce((n, s) => n + s.cards.length, 0);
const hanCount = s => (s.match(/[\u4e00-\u9fff]/g) || []).length;

// ---------- 1. Tong kho ----------
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TC: 469 bo / 6.228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5.473->469/6.497;  (SUA 05/12 v284: 5.702->5.706 do bo 380 +4 the zero/twice/pair/single; SUA 04/12 v281: 5.696->5.702 do +6 the so thu tu 14-19 vao bo 380); SUA 06/12 v285: 5706->5708 do +2 the v285: stack dong tu + dozen headword; SUA 07/12 v286: 5708->5473 theo runtime nhap", TC.length === 469 && cnt(TC) === 6228, "got " + TC.length + "/" + cnt(TC));
check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; EN: 574 bo / 13.798 the (SUA 23/12 v315 F5a: 13.783->13.785 do +1 the speciality (W1-G) +1 the recess (F5a)) (SUA 19/12 v308: 423/8.552->574/13.783;  (SUA 15/12 v303 L-08: 422/8532->423/8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422; SUA 05/12 v284: 8.579->8.590 do set 371 +1 shambles, set 421 +10); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 v285; SUA 07/12 v286: 8592->8532 theo runtime nhap", EN.length === 575 && cnt(EN) === 13821, "got " + EN.length + "/" + cnt(EN));
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); ZH: 561 bo / 14.346 the (SUA 19/12 v308: 9.649->9.650;  (SUA 14/12 v301 DU-C-13: +2 thẻ 一千 HSK1 / 一万 HSK2, 9647->9649)", ZH.length === 561 && cnt(ZH) === 14400, "got " + ZH.length + "/" + cnt(ZH)); /* SUA 06/12 v285: 9646->9647 do +1 the 第一 (v285-044) */ /* SUA 29/12 v327: HSK7 */

// ---------- 2. TC: 3 bo so dem moi o cuoi kho ----------
const tcNew = ["Số đếm TOEIC — Số thường 1–20", "Số đếm TOEIC — Hàng chục và số lớn", "Số đếm TOEIC — Số thứ tự 11+ và cách nói số hay gặp"].map(function (t) { return TC.find(function (s) { return s.topic === t; }); }); /* SUA 19/12 v308: tim theo topic thay vi slice(-3) — A4/A4-b chen 88 bo moi vao cuoi kho, 3 bo so dem khong con la 3 bo cuoi */
check("TC bo moi: dung ten + so the 20/20/22 (SUA 05/12 v284: bo thu 3 17->21 the do +4 the zero/twice/pair/single; SUA 04/12 v281: bo thu 3 11->17 the do +6 the 14-19); SUA 06/12 v285: bo thu 3 21->22 do +1 the dozen headword v285-022",
  tcNew[0].topic === "Số đếm TOEIC — Số thường 1–20" && tcNew[0].cards.length === 20
  && tcNew[1].topic === "Số đếm TOEIC — Hàng chục và số lớn" && tcNew[1].cards.length === 20
  && tcNew[2].topic === "Số đếm TOEIC — Số thứ tự 11+ và cách nói số hay gặp" && tcNew[2].cards.length === 22,
  JSON.stringify(tcNew.map(s => [s.topic, s.cards.length])));
const tcWords = new Set(tcNew.flatMap(s => s.cards.map(c => c.w)));
["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
 "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
 "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred", "thousand", "million",
 "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth",
 "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth",
 "nineteenth", "twentieth", "thirtieth",
 "a dozen", "a couple", "triple", "half", "quarter", "percent"].forEach(word =>
  check("TC so dem co the: " + word, tcWords.has(word)));
check("TC bo moi: moi the du 8 truong + col chua w",
  tcNew.every(s => s.cards.every(c =>
    ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"].every(k => c[k] !== undefined && c[k] !== "")
    && c.col.toLowerCase().includes(c.w.toLowerCase()))));
const tcSeen = {}; let tcDup = [];
TC.forEach((s, si) => s.cards.forEach(c => { const k = c.w.toLowerCase(); if (tcSeen[k] !== undefined) tcDup.push(k); else tcSeen[k] = si; /* SUA 19/12 v308: sua loi probe — tcSeen[k]=0 (bo 0) la falsy nen 6 tu dau bo 0 khong duoc dem */ }));
check("TC: 1 lan trung (lowercase) = chi stack danh/dong (v285-008); SUA 20/12 v308 Dot B (integrator): 344->1 do G2-TC fix_06 xoa 343 the trung (dedup), chi con stack co chu y; SUA 19/12 v308 D12: 1->340 do 88 bo A4/A4-b (theo cap do A1/C1) day lai tu co ban da co trong kho cu (vd one/five/chair/call) — chi 1 tu trung trong kho cu (stack, co chu y v285-008); day la cau hoi thiet ke cho coordinator (co cho phep 1 tu o nhieu bo theo cap do khong), khong phai loi du lieu; SUA 06/12 v285: trung 1 co chu y: stack danh/dong (v285-008)", tcDup.length === 1 && tcDup.indexOf("stack") >= 0, "dup: " + tcDup.length + " tu, vd " + tcDup.slice(0, 8).join(","));

// ---------- 3. TC_STAGES: buoc v378/v379/v380 ----------
const tcStages = get("TC_STAGES");
check("TC_STAGES[1]: 306 buoc + co v378/v379/v380 (SUA 19/12 v308: chang 200 chen dau, bo so dem gio o chang 450 = chi so 1, 304->306 buoc)",
  tcStages[1].steps.length === 306 && ["v378", "v379", "v380"].every(v => tcStages[1].steps.includes(v)),
  "got " + tcStages[1].steps.length);
check("TC_STAGES: tong buoc [148,306,173,192,143,148] = 1110 (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: 6 chang, +290 buoc A4/A4-b; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808)",
  JSON.stringify(tcStages.map(s => s.steps.length)) === "[149,306,174,192,143,148]");

// ---------- 4. EN: bo "So dem bo sung" cuoi kho ----------
const enNew = EN.find(function (s) { return s.topic === "Số đếm bổ sung"; }); /* SUA 15/12 v303 L-08: bo cuoi kho gio la bo phu 422 ("Từ vựng lớp học đầu tiên (bổ trợ)"), bo so dem o idx 421 — tim theo topic thay vi lay bo cuoi */
check("EN bo moi: idx 421, dung topic/band/32 the (SUA 15/12 v303 L-08: bo so dem khong con la bo cuoi kho — tim theo topic; SUA 05/12 v284: 20->30 the do +10: million, twenty-first..twenty-ninth); SUA 06/12 v285: bo 421 30->32 do +2 the billion/one million v285",
  enNew.topic === "Số đếm bổ sung" && enNew.band === "Band 2,0" && enNew.cards.length === 32,
  JSON.stringify([enNew.topic, enNew.band, enNew.cards.length]));
const enWords = new Set(enNew.cards.map(c => c.w));
["twenty-six", "twenty-seven", "twenty-eight", "twenty-nine", "seventy", "eighty", "ninety", "thousand",
 "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth",
 "nineteenth", "twentieth", "thirtieth", "one thousand"].forEach(word =>
  check("EN bo sung co the: " + word, enWords.has(word)));
check("EN bo moi: moi the du 8 truong + col chua w",
  enNew.cards.every(c =>
    ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"].every(k => c[k] !== undefined && c[k] !== "")
    && c.col.toLowerCase().includes(c.w.toLowerCase())));
const enSeen = {}; let enDup = [];
EN.forEach((s, si) => s.cards.forEach(c => { const k = c.w.toLowerCase(); if (enSeen[k]) enDup.push(k); else enSeen[k] = si; }));
check("SUA 31/12 v332: 10->13 headword trung do +3 trung co y cua the A12 (like/sweet/class, da kiem o spec_vocab theo tien le 'name'); EN: dung 13 headword trung — deu la tu chung giua bo 24 moi (chao hoi) va bo phu 422 (lop hoc cu) (SUA 15/12 v303 L-08: bo cu doi nguyen sang bo phu nen 10 tu lop hoc co ban (book/fine/friend/happy/name/pen/school/student/teacher/today) xuat hien o ca 2 bo, vi du khac nhau; ngoai 10 tu nay khong co trung nao khac)", enDup.length === 13 && JSON.stringify(enDup.slice().sort()) === JSON.stringify(["book", "class", "fine", "friend", "happy", "like", "name", "pen", "school", "student", "sweet", "teacher", "today"]), "dup: " + enDup.join(","));

// ---------- 5. ZH: 美国 / 美国人 o HSK1, 迟到 o HSK3 ----------
const findHan = (han) => { const r = []; ZH.forEach((s, si) => s.cards.forEach((c, ci) => { if (c.han === han) r.push({ set: si, hsk: s.hsk, card: ci, gfl: c.gfl }); })); return r; };
check("美国: 1 the, bo 267 HSK1, gfl 0",
  JSON.stringify(findHan("美国")) === JSON.stringify([{ set: 267, hsk: "HSK1", card: 21, gfl: 0 }]),
  JSON.stringify(findHan("美国")));
check("美国人: 1 the, bo 267 HSK1, gfl 0",
  JSON.stringify(findHan("美国人")) === JSON.stringify([{ set: 267, hsk: "HSK1", card: 22, gfl: 0 }]),
  JSON.stringify(findHan("美国人")));
check("迟到: chi 2 the, deu HSK3 (bo 33 + bo 61), khong con HSK4",
  findHan("迟到").length === 2 && findHan("迟到").every(x => x.hsk === "HSK3")
  && findHan("迟到").map(x => x.set).sort().join(",") === "33,61",
  JSON.stringify(findHan("迟到")));
check("迟到 bo 61 giu gfl 4 (cap GF dung)",
  (findHan("迟到").find(x => x.set === 61) || {}).gfl === 4);
const byHsk = {}; ZH.forEach(s => { byHsk[s.hsk] = (byHsk[s.hsk] || 0) + s.cards.length; });
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: cap 4-6 1768/2263/2683 -> 1769/2266/2684 (+1/+3/+1 the moi); ZH theo cap: HSK1 682 / HSK2 936 / HSK3 1318 / HSK4 1769 / HSK5 2266 / HSK6 2688; SUA 19/12 v308: HSK2 935->936 do +1 the 凳子 (A1e-ZH, gfl 2); SUA 14/12 v301 DU-C-13: +2 thẻ 一千 HSK1 / 一万 HSK2 (9647->9649)",
  byHsk.HSK1 === 682 && byHsk.HSK2 === 936 && byHsk.HSK3 === 1320
  && byHsk.HSK4 === 1775 && byHsk.HSK5 === 2273 && byHsk.HSK6 === 2718,
  JSON.stringify(byHsk)); /* SUA 06/12 v285: HSK2 933->934 do +1 the 第一 HSK2 #174 (v285-044) */
const gfl = {}; ZH.forEach(s => s.cards.forEach(c => { if (c.gfl !== undefined) gfl[c.gfl] = (gfl[c.gfl] || 0) + 1; }));
check("SUA 26/12 v320: tong 1110->1111 do +1 the co gfl (迟到 them gfl:4, S2); ZH gfl: tong 1111 the, bucket 0 = 38",
  Object.values(gfl).reduce((a, b) => a + b, 0) === 1111 && gfl[0] === 38, JSON.stringify(gfl));

// ---------- 6. File nguon ZH ----------
const raw = JSON.parse(fs.readFileSync(path.join(DIR, "hsk15_analysis_raw.json"), "utf8"));
const raw35 = raw.zhVocabSets.find(s => s.idx === 35);
const raw122 = raw.zhVocabSets.find(s => s.idx === 122);
check("raw set 35: n 21 + co 迟到", raw35.n === 21 && raw35.cards.some(c => c.han === "迟到"));
check("raw set 122: n 19 + khong con 迟到", raw122.n === 19 && !raw122.cards.some(c => c.han === "迟到"));
const uniq = fs.readFileSync(path.join(DIR, "hsk15_unique_words.txt"), "utf8").split("\n").filter(Boolean);
check("SUA 31/12 v332: 5372->5387 do +15 tu rieng moi HSK1-5 A12 (E13 da append); SUA 30/12 v328: 5368->5372 do +4 tu rieng moi (E13 da append); hsk15_unique_words.txt: 5.387 dong, co 美国 + 美国人 + 凳子 + 诊疗 + 送货单 + 找货 + 防潮; SUA 19/12 v308: 5367->5368 do +1 dong 凳子 (A1e-ZH); SUA 06/12 v285: 5364->5365 do +1 dong 第一 v285 (E13 da append); SUA 14/12 v301 DU-C-13: 5365->5367 do +2 dong 一千/一万, append cuoi file (E13 test_v216_dedup_hsk15.js da pin 5367)",
  uniq.length === 5387 && uniq.includes("美国") && uniq.includes("美国人") && uniq.includes("一千") && uniq.includes("一万") && uniq.includes("凳子") && uniq.includes("诊疗") && uniq.includes("送货单") && uniq.includes("找货") && uniq.includes("防潮"), "got " + uniq.length + " dong");

// ---------- 7. zh-mock-w6-01: 缩写 — passage ~1.000 chu, model ~400 chu (SUA 06/12 v285) ----------
const w6 = get("ZH_MOCK_WRITE").find(x => x.id === "zh-mock-w6-01");
check("zh-mock-w6-01: minChars 400", w6 && w6.minChars === 400, "got " + (w6 && w6.minChars));
check("zh-mock-w6-01: model 390-415 chu Han (400字左右, >= minChars)", w6 && hanCount(w6.model) >= 390 && hanCount(w6.model) <= 415 && hanCount(w6.model) >= (w6.minChars || 400), "got " + (w6 && hanCount(w6.model)));
check("zh-mock-w6-01: model khong chu U+FFFD", w6 && !w6.model.includes("�"));
check("zh-mock-w6-01: title/prompt/note la 缩写 (khong phai luan quan diem)", w6 && w6.title.indexOf("缩写") >= 0 && w6.prompt.indexOf("第101题：缩写") === 0 && w6.note.includes("缩写"));
check("zh-mock-w6-01: passage truyen ke ~1.000 chu Han (900-1050)", w6 && hanCount(w6.passage) >= 900 && hanCount(w6.passage) <= 1050, "got " + (w6 && hanCount(w6.passage)));
check("zh-mock-w6-01: model chi thuat lai (khong 我认为/首先/总之)", w6 && !/我认为|首先|总之/.test(w6.model));

// ---------- 8. sw.js ----------
check("sw.js: ielts-cache-v359 dung 1 lan (SUA 30/12 v328: bump pin v340->v341; SUA 04/12 v281: cache v280->v281); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("sw.js: khong con ielts-cache-v304 (SUA 04/12 v281: cache v280->v281)", (swSrc.match(/ielts-cache-v304/g) || []).length === 0);

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
