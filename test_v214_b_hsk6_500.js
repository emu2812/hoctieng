/* Probe v214 (b) — kiem chung HSK6 +500 tu moi SAU khi ap dung.
   Chay: PROBE_BASE=<thu-muc-kiem-chung> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v214_b_hsk6_500.js
   (mac dinh BASE = thu muc chua probe nay; can co config.js, content.js,
   content-new.js (ban DA dedup + 500), index.html, g71_*.js,
   hsk6_500_cards.json, hsk6_sets_after_dedup.json, hsk6_unique_words.txt, hsk6_190_cards.json (SUA v215 (a)).)
   Khong day live. Khong sua file goc. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n;\n");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
const C = w.__CONTENT;
check("HARNESS eval xong, CONTENT co zhVocab", !!C && Array.isArray(C.zhVocab), "sets=" + (C && C.zhVocab && C.zhVocab.length));

const NEW_TOPICS = ["HSK6 — Động từ thường dùng 1", "HSK6 — Động từ thường dùng 2",
  "HSK6 — Động từ thường dùng 3", "HSK6 — Tính từ và phó từ thường dùng",
  "HSK6 — Đời sống và giao tiếp", "HSK6 — Từ và cụm từ thường dùng 1",
  "HSK6 — Từ và cụm từ thường dùng 2", "HSK6 — Từ và cụm từ thường dùng 3"];
const hsk6 = (C.zhVocab || []).filter(function (s) { return s.hsk === "HSK6"; });
const hsk6new = hsk6.filter(function (s) { return NEW_TOPICS.indexOf(s.topic) !== -1; });
const hsk6old = hsk6.filter(function (s) { return NEW_TOPICS.indexOf(s.topic) === -1; });
function allCards(list) { const o = []; list.forEach(function (s) { (s.cards || []).forEach(function (c) { o.push(c); }); }); return o; }
const oldCards = allCards(hsk6old), newCards = allCards(hsk6new), all6 = allCards(hsk6);
const uniq = function (cards) { return new Set(cards.map(function (c) { return c.han; })); };
const allVocabCards = [];
(C.zhVocab || []).forEach(function (s) { (s.cards || []).forEach(function (c) { allVocabCards.push(c); }); });

check("B1 HSK6: 132 bo (124 cu+D+v224 + 8 moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", hsk6.length === 132 && hsk6old.length === 124 && hsk6new.length === 8,
  "bo=" + hsk6.length + " cu=" + hsk6old.length + " moi=" + hsk6new.length); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: HSK6 108 -> 131 bo (+23 bo HSK6 moi) */
const expected500pre = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_500_cards.json"), "utf8"));
const fiveHundredHans = new Set(expected500pre.map(function (c) { return c.han; }));
const new500Cards = all6.filter(function (c) { return fiveHundredHans.has(c.han); });
check("SUA 31/12 v332: tong 2688->2718, bo cu 2524->2554 do +30 the moi A12 (HSK6, vao bo cu); SUA 31/12 v331: tong 2684->2688, bo cu 2520->2524 (+4 the moi diem 5); SUA 30/12 v328: tong 2683->2684, bo cu 2519->2520 (+1 the 暴发 vao bo cu Y tế 3); B2 HSK6 tong: 1.470 -> 2.688 the (1.470 cu + 340 noi bo cu + 160 bo moi + 190 v215 (a) + 451 v224); SUA 23/11 v243: +65 the GF moi (61 vao 124 bo cu + 4 vao bo moi 'Đời sống và giao tiếp'), 2618 -> 2684; the-moi-tim-thay 503 -> 504 do them the GF 好不容易 (gfl 6, han da co trong 500); SUA 21/11 v227: +7 the da am HSK6; 500 han moi tim thay (503 the vi 3 han 涨/当/冲 co 2 cach doc)", all6.length === 2718 && oldCards.length === 2554 && newCards.length === 164 && new Set(new500Cards.map(function (c) { return c.han; })).size === 500,
  "tong=" + all6.length + " cu(124 bo)=" + oldCards.length + " moi(8 bo)=" + newCards.length + " the-moi-tim-thay=" + new500Cards.length + " han-rieng=" + new Set(new500Cards.map(function (c) { return c.han; })).size); /* SUA 21/11 v227: +7 the da am HSK6 (v227); SUA 19/11 v224: HSK6 2160 -> 2611 the (+451 the HSK6 moi); cu = 2000 + 451 */
check("SUA 31/12 v332: tu rieng 2683->2713 do +30 the moi A12 (HSK6); SUA 31/12 v331: the 2684->2688, tu rieng 2679->2683 (+4 the moi diem 5); SUA 30/12 v328: the 2683->2684, tu rieng 2678->2679 (+1 the 暴发); B3 HSK6 tong: 2.688 the, 2.683 tu rieng (4 cap da am co y: 涨 zhǎng/zhàng, 冲 chōng/chòng, 当 dāng/dàng, 蒙 méng/mēng — moi cap 2 the chung 1 han; SUA 23/11 v243: +65 the / +64 tu rieng (好不容易 trung voi 500), 2618 -> 2683; SUA 21/11 v227: +7 the da am HSK6, +3 tu rieng)", uniq(all6).size === 2713 && all6.length === 2718,
  "rieng=" + uniq(all6).size + " the=" + all6.length); /* SUA 21/11 v227: HSK6 tu rieng 2611 -> 2614 (+3 tu rieng da am), the 2611 -> 2618 (+7 the); SUA 19/11 v224: HSK6 tu rieng 2160 -> 2611 (+451 the HSK6 moi) */
// 500 tu moi khong trung kho cu (1.470 tu rieng sau dedup) — kiem ca 500 the (340 noi bo cu + 160 bo moi)
const oldWords = new Set(fs.readFileSync(path.join(BASE, "hsk6_unique_words.txt"), "utf8").trim().split("\n"));
const overlapOld = new500Cards.filter(function (c) { return oldWords.has(c.han); });
check("B4 500 tu moi khong trung kho HSK6 cu (1.470 tu)", overlapOld.length === 0,
  "trung=" + overlapOld.length + " " + JSON.stringify(overlapOld.slice(0, 5).map(function (c) { return c.han; })));
// 500 tu moi khong trung HSK1-5
const hsk15 = (C.zhVocab || []).filter(function (s) { return /^HSK[1-5]$/.test(s.hsk); });
/* SUA 23/11 v243: chi tinh han cua the khong gfl o HSK1-5 — the GF moi lap xoan oc co y (vd 涨/局/冲/土/节) khong tinh la trung voi 500 tu HSK6. */
const hsk15Hans = uniq(allCards(hsk15).filter(function (c) { return c.gfl === undefined; }));
const overlap15 = new500Cards.filter(function (c) { return hsk15Hans.has(c.han); });
check("B5 500 tu moi khong trung HSK1-5 (SUA 23/11 v243: chi tinh the khong gfl o HSK1-5)", overlap15.length === 0,
  "trung=" + overlap15.length + " " + JSON.stringify(overlap15.slice(0, 5).map(function (c) { return c.han; })));
// Moi the HSK6 du 6 truong
const REQ = ["han", "pinyin", "vi", "col", "ex", "exv"];
const missing = all6.filter(function (c) { return REQ.some(function (f) { return !c[f] || String(c[f]).trim() === ""; }); });
check("B6 Moi the HSK6 du 6 truong (han/pinyin/vi/col/ex/exv)", missing.length === 0,
  "thieu=" + missing.length + " " + JSON.stringify(missing.slice(0, 3)));
const exNoHan = all6.filter(function (c) { return (c.ex || "").indexOf(c.han) === -1; });
check("B7 Moi the HSK6 co ex chua dung chu Han cua the", exNoHan.length === 0,
  "vi pham=" + exNoHan.length + " " + JSON.stringify(exNoHan.slice(0, 3)));
// Pinyin 500 the moi co thanh dieu
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const noTone = new500Cards.filter(function (c) { return !TONE.test(c.pinyin); });
check("B8 500 the moi co pinyin co thanh dieu", noTone.length === 0,
  "khong dau=" + noTone.length + " " + JSON.stringify(noTone.slice(0, 5)));
/* SUA 05/12 v284 L14: gop vi the trung lap — vi cu (trong file giao) co the da gop thanh vi moi o runtime; chuan hoa vi theo bang L14 (l14_edits.json) truoc khi so, de check van bat duoc moi doi khac ngoai L14. */
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(BASE, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
// Doi chieu 500 the voi file da giao hsk6_500_cards.json (dung set + dung toan bo truong)
const expected500 = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_500_cards.json"), "utf8"));
const byTopic = {};
hsk6.forEach(function (s) { byTopic[s.topic] = s; });
/* SUA 07/12 v286: 5 truong sua dung o 4b — 策划 vi bo han lap (B9 v219-v224); 端午节 exv 粽子 la banh u khong phai banh chung (read_B4a S3-10); 便 vi/ex/exv: vi tien loi chi dung trong 方便, the day 便 la trang tu thi, lien + tinh tu tien (read_B4a S3-08), ex dung chinh 便. */
const B9_FIX = { "策划:vi": "lên kế hoạch", "端午节:exv": "Tết Đoan Ngọ chúng ta ăn bánh ú (bánh nếp gói lá tre).", "便:vi": "tiện; thì, liền", "便:ex": "我吃完饭便去上学了。", "便:exv": "Tôi ăn cơm xong liền đi học.", "阔:ex": "江面很阔。", "阔:exv": "Mặt sông rất rộng.", "想不到:pinyin": "xiǎngbudào", "想不到:vi": "không ngờ (thanh nhẹ)", "不便:pinyin": "búbiàn", "不见:pinyin": "bújiàn", "不料:pinyin": "búliào", "不再:pinyin": "búzài", "不至于:pinyin": "búzhìyú" }; /* SUA 01/01 v336 GA-fix: +5 pinyin 不->bú truoc thanh 4 theo quy uoc moi fix-zh v2 (the tu vung viet theo bien dieu) */ /* SUA 07/12 v286: +阔 ex/exv — ex phai dung chinh tu dau muc 阔 thay hop tu 辽阔 (fix_G5_C S3-B) */ /* SUA 25/12 v318 GA-fix: +想不到 pinyin xiǎngbùdào->xiǎngbudào + vi "(thanh nhẹ)" theo GF 0025-2021 (audit neutralDiff: 不 thanh nhẹ; GĐ2 v317 doi ca pinyin + them chu thich vao vi) */
let mismatch = [];
expected500.forEach(function (exp) {
  const set = byTopic[exp.topic];
  if (!set) { mismatch.push(exp.han + ": khong thay bo " + exp.topic); return; }
  const got = (set.cards || []).filter(function (c) { return c.han === exp.han; })[0];
  if (!got) { mismatch.push(exp.han + ": khong thay the trong bo " + exp.topic); return; }
  ["pinyin", "vi", "col", "ex", "exv"].forEach(function (f) {
    if (f === "vi" && L14_VI[exp.han + "\0" + exp[f]] === got[f]) return; /* SUA 05/12 v284 L14: vi da gop (vd 节/局/好不容易) */
    if (B9_FIX[exp.han + ":" + f] === got[f]) return; /* SUA 07/12 v286: 5 truong sua dung o 4b (xem B9_FIX) */
    if (got[f] !== exp[f]) mismatch.push(exp.han + ": truong " + f + " khac");
  });
});
check("B9 500 the moi khop dung hsk6_500_cards.json (dung bo + dung 5 truong con lai) (SUA 05/12 v284 L14: 3 the gop vi — 节/局/好不容易, chuan hoa vi theo l14_edits.json; SUA 07/12 v286: +7 truong sua dung 4b — 策划 vi, 端午节 exv, 便 vi/ex/exv, 阔 ex/exv; SUA 25/12 v318 GA-fix: +想不到 pinyin xiǎngbudào + vi 'không ngờ (thanh nhẹ)' theo GF 0025-2021; SUA 01/01 v336 GA-fix: +5 pinyin 不->bú (不便/不见/不料/不再/不至于) theo quy uoc moi fix-zh v2)", mismatch.length === 0,
  mismatch.slice(0, 5).join(" | "));
// 8 bo moi: moi bo 20 the, hsk=HSK6, hskNote chuan
const NOTE = "Nhãn cấp là mức đặt chủ đề. Không phải từ đề cương HSK 3.0 chính thức.";
/* SUA 23/11 v243: bo 'Đời sống và giao tiếp' nhan them 4 the GF moi (20 -> 24 the), 7 bo con lai van 20 the. */
const newBad = hsk6new.filter(function (s) {
  return (s.cards || []).length !== (s.topic === "HSK6 — Đời sống và giao tiếp" ? 24 : 20) || s.hsk !== "HSK6" || s.hskNote !== NOTE;
});
check("B10 8 bo moi: moi bo 20 the (tru 'Đời sống và giao tiếp' 24 the — SUA 23/11 v243), hsk=HSK6, hskNote chuan", newBad.length === 0,
  "sai=" + newBad.length + " " + JSON.stringify(newBad.map(function (s) { return s.topic; })));
// Tong kho ZH
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B11 zhVocab tong: 401 -> 561 bo, 7.201 -> 14.346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap; SUA v215 (a): +190; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo / +280 the HSK1 moi; SUA 19/11 v220: +27 bo / +528 the HSK2 moi; SUA 19/11 v221: +34 bo / +675 the HSK3 moi; SUA 19/11 v223: +43 bo / +844 the HSK5 moi; SUA 19/11 v224: +23 bo / +451 the HSK6 moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  (C.zhVocab || []).length === 561 && allVocabCards.length === 14400, /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  "bo=" + (C.zhVocab || []).length + " the=" + allVocabCards.length);
// So the tung bo cu khop bang truoc/sau (hsk6_sets_after_dedup.json + so the moi them)
const setsBefore = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_sets_after_dedup.json"), "utf8"));
const addedPerSet = {};
expected500.forEach(function (c) { if (c.set < 281) addedPerSet[c.set] = (addedPerSet[c.set] || 0) + 1; });
// SUA v215 (a): 190 the moi noi vao CUOI cards cua 28 bo cu mong (hsk6_190_cards.json, truong set = idx zhVocab).
const added190 = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_190_cards.json"), "utf8"));
const added190PerSet = {};
added190.forEach(function (c) { if (c.set < 281) added190PerSet[c.set] = (added190PerSet[c.set] || 0) + 1; });
/* SUA 23/11 v243: so the GF moi them vao tung bo cu (do that so voi ban pre-v243, theo idx): 18 bo nhan them, tong +61 the. */
const V243_ADDED = { 62: 2, 133: 2, 134: 3, 159: 1, 199: 4, 203: 1, 208: 4, 210: 2, 212: 3, 217: 1, 218: 1, 221: 2, 224: 2, 269: 1, 276: 10, 277: 2, 278: 4, 280: 3 };
/* SUA 30/12 v328: the moi 暴发 them vao bo cu Y tế 3 (idx 6, 20 -> 21 the). */
const V328_ADDED = { 6: 1 };
/* SUA 31/12 v331: 4 the moi diem 5 vao 2 bo cu — Lich su va van minh (idx 87, +3: 制瓷/陶工/瓷土, 20->23 the), Giao duc dai hoc va nghien cuu (idx 147, +1: 贵校, 20->21 the); idx theo hsk6_sets_after_dedup.json (khong phai vi tri zhVocab). */
const V331_ADDED = { 87: 3, 147: 1 };
/* SUA 31/12 v332: 30 the moi A12 vao 18 bo cu (idx theo hsk6_sets_after_dedup.json; tong +30, bo cu 2524->2554). */
const V332_ADDED = { 52: 1, 63: 2, 100: 2, 102: 1, 117: 2, 133: 1, 134: 1, 147: 2, 158: 1, 178: 2, 206: 3, 208: 1, 210: 4, 216: 1, 221: 1, 223: 3, 225: 1, 271: 1 };
let sizeMismatch = [];
setsBefore.forEach(function (exp) {
  const got = hsk6old.filter(function (s) { return s.topic === exp.topic; })[0];
  if (!got) { sizeMismatch.push(exp.topic + ": khong thay bo"); return; }
  const want = exp.cards + (addedPerSet[exp.idx] || 0) + (added190PerSet[exp.idx] || 0) + (V243_ADDED[exp.idx] || 0) + (V328_ADDED[exp.idx] || 0) + (V331_ADDED[exp.idx] || 0) + (V332_ADDED[exp.idx] || 0);
  if ((got.cards || []).length !== want) sizeMismatch.push(exp.topic + ": co " + (got.cards || []).length + ", mong " + want);
});
check("B12 So the tung bo cu = truoc dedup + so the moi them (500 (b) + 190 (a) v215 + the GF moi v243 + 4 the moi v331 + 30 the moi v332)", sizeMismatch.length === 0,
  sizeMismatch.slice(0, 5).join(" | "));

console.log("\nTONG v214-b: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
