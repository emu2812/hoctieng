/* Probe v215 (a) — kiem chung HSK6 +190 tu moi SAU khi ap dung.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_a_hsk6_190.js
   (chay trong thu muc nay; can co config.js, content.js, content-new.js (ban DA ap),
   index.html, g71_*.js, hsk6_190_cards.json, hsk6_sets_before_v214.json,
   hsk6_unique_words_v214.txt.)
   Khong day live. Khong sua file goc. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
/* SUA 21/11 v230: A12/A13 tra bo theo danh tinh cu (portionOf) — gop bo dich chi so. */
const { portionOf: portionOf230 } = require("./scratch-v230/batch230.js");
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
check("HARNESS snippet v215-a da co trong ban ap", contentNewSrc.indexOf("v215-a-hsk6-190") !== -1);

const hsk6 = (C.zhVocab || []).filter(function (s) { return s.hsk === "HSK6"; });
function allCards(list) { const o = []; list.forEach(function (s) { (s.cards || []).forEach(function (c) { o.push(c); }); }); return o; }
const all6 = allCards(hsk6);
const allVocabCards = allCards(C.zhVocab || []);
const uniq = function (cards) { return new Set(cards.map(function (c) { return c.han; })); };
const expected190 = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_190_cards.json"), "utf8"));
const new190Hans = new Set(expected190.map(function (c) { return c.han; }));
const new190Cards = all6.filter(function (c) { return new190Hans.has(c.han); });

check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: HSK6 2683->2684 (+1 the 暴发 vao bo Y tế 3); A1 HSK6 tong: 1.970 -> 2.688 the (132 bo; SUA 23/11 v243: +65 the GF moi, 2618 -> 2683; SUA 19/11 v224: +23 bo / +451 the HSK6 moi, 108/2160 -> 132/2618); SUA 21/11 v227: +7 the da am HSK6 (v227)",
  hsk6.length === 132 && all6.length === 2718, "bo=" + hsk6.length + " the=" + all6.length); /* SUA 21/11 v227: +7 the da am HSK6 (v227) */
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); A2 zhVocab tong: 561 bo / 8.045 -> 14.346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo / +280 the HSK1 moi; SUA 19/11 v220: +27 bo / +528 the HSK2 moi; SUA 19/11 v221: +34 bo / +675 the HSK3 moi; SUA 19/11 v223: +43 bo / +844 the HSK5 moi; SUA 19/11 v224: +23 bo / +451 the HSK6 moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  (C.zhVocab || []).length === 561 && allVocabCards.length === 14400, /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi) */ /* SUA 29/12 v327: HSK7 */
  "bo=" + (C.zhVocab || []).length + " the=" + allVocabCards.length);
check("A3 Tim thay du 190 the moi trong HSK6", new190Cards.length === 190,
  "tim-thay=" + new190Cards.length);
check("SUA 31/12 v332: tu rieng 2683->2713 do +30 the moi A12 (HSK6); SUA 31/12 v331: the 2684->2688, tu rieng 2679->2683 (+4 the moi diem 5); SUA 30/12 v328: the 2683->2684, tu rieng 2678->2679 (+1 the 暴发); A4 HSK6: 2.688 the, 2.683 tu rieng (4 cap da am co y: 涨 zhǎng/zhàng, 冲 chōng/chòng, 当 dāng/dàng, 蒙 méng/mēng — moi cap 2 the chung 1 han; SUA 23/11 v243: +65 the / +64 tu rieng; SUA 21/11 v227: +7 the da am HSK6, +3 tu rieng)", uniq(all6).size === 2713 && all6.length === 2718,
  "rieng=" + uniq(all6).size + " the=" + all6.length);
check("SUA 31/12 v332: tu rieng 12232->12277 do +45 the moi A12 (ZH); SUA 31/12 v331: tu rieng 12228->12232 (+4 the moi diem 5); SUA 30/12 v328: 12223->12228 (+5 tu rieng); A5 Tu rieng toan kho ZH: 4.294 -> 12.223; SUA 19/12 v308: 7536->7537 (+1 tu rieng 凳子, A1e) (SUA 23/11 v243: +1 tu rieng (〇), 7530 -> 7531; SUA 21/11 v231: +15 tu rieng moi trong 266 the lap, 251 the trung tu xoan oc; SUA 18/11 v219: +280 tu rieng HSK1 moi, 0 trung kho cu; SUA 19/11 v220: +528 tu rieng HSK2 moi, 0 trung kho cu; SUA 19/11 v221: +675 tu rieng HSK3 moi, 0 trung kho cu; SUA 19/11 v222: +722 tu rieng HSK4 moi, 0 trung kho cu; SUA 19/11 v223: +844 tu rieng HSK5 moi, 0 trung kho cu; SUA 19/11 v224: +451 tu rieng HSK6 moi, 0 trung kho cu); SUA 21/11 v227: chi them 1 tu rieng moi: 表示 (v227); SUA 04/12 v280: tu rieng ZH 7531->7533; SUA 06/12 v285: 7533->7534 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", uniq(allVocabCards).size === 12277, /* SUA 29/12 v327: HSK7 */
  "rieng=" + uniq(allVocabCards).size); /* SUA 21/11 v227: chi them 1 tu rieng moi: 表示 (v227) */

// 190 tu moi khong trung kho cu (3.818 tu rieng v214)
const oldWords = new Set(fs.readFileSync(path.join(BASE, "hsk6_unique_words_v214.txt"), "utf8").trim().split("\n"));
const overlapOld = new190Cards.filter(function (c) { return oldWords.has(c.han); });
check("A6 190 tu moi khong trung kho cu (3.818 tu)", overlapOld.length === 0,
  "trung=" + overlapOld.length + " " + JSON.stringify(overlapOld.slice(0, 5).map(function (c) { return c.han; })));
// 190 tu moi khong trung HSK1-5
const hsk15 = (C.zhVocab || []).filter(function (s) { return /^HSK[1-5]$/.test(s.hsk); });
const hsk15Hans = uniq(allCards(hsk15));
const overlap15 = new190Cards.filter(function (c) { return hsk15Hans.has(c.han); });
check("A7 190 tu moi khong trung HSK1-5", overlap15.length === 0,
  "trung=" + overlap15.length + " " + JSON.stringify(overlap15.slice(0, 5).map(function (c) { return c.han; })));

// Moi the moi du 6 truong (note chi co o 4 the can doi chieu)
const REQ = ["han", "pinyin", "vi", "col", "ex", "exv"];
const missing = new190Cards.filter(function (c) { return REQ.some(function (f) { return !c[f] || String(c[f]).trim() === ""; }); });
check("A8 190 the moi du 6 truong (han/pinyin/vi/col/ex/exv)", missing.length === 0,
  "thieu=" + missing.length + " " + JSON.stringify(missing.slice(0, 3)));
const exNoHan = new190Cards.filter(function (c) { return (c.ex || "").indexOf(c.han) === -1; });
check("A9 190 the moi co ex chua dung chu Han cua the", exNoHan.length === 0,
  "vi pham=" + exNoHan.length + " " + JSON.stringify(exNoHan.slice(0, 3)));
const colNoHan = new190Cards.filter(function (c) { return (c.col || "").indexOf(c.han) === -1; });
check("A10 190 the moi co col chua dung chu Han cua the", colNoHan.length === 0,
  "vi pham=" + colNoHan.length + " " + JSON.stringify(colNoHan.slice(0, 3)));
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const noTone = new190Cards.filter(function (c) { return !TONE.test(c.pinyin); });
check("A11 190 the moi co pinyin co thanh dieu", noTone.length === 0,
  "khong dau=" + noTone.length + " " + JSON.stringify(noTone.slice(0, 5)));

// Doi chieu 190 the voi hsk6_190_cards.json (dung bo + dung toan bo truong)
let mismatch = [];
expected190.forEach(function (exp) {
  const set = portionOf230(C.zhVocab, exp.set);
  if (!set) { mismatch.push(exp.han + ": khong thay bo idx " + exp.set); return; }
  if (set.topic !== exp.topic) { mismatch.push(exp.han + ": topic bo idx " + exp.set + " la " + set.topic); return; }
  if (set.hsk !== "HSK6") { mismatch.push(exp.han + ": bo idx " + exp.set + " khong phai HSK6"); return; }
  const got = (set.cards || []).filter(function (c) { return c.han === exp.han; })[0];
  if (!got) { mismatch.push(exp.han + ": khong thay the trong bo " + exp.topic); return; }
  /* SUA 07/12 v286: 4 col sua o 4b theo fix_G5_C:39 (lo 24 the col==han -> cum tu dung that): 一带一路/机器学习/深度学习/数字货币. */
  const A12_FIX_COL = { "一带一路": "一带一路倡议", "机器学习": "机器学习课程", "深度学习": "深度学习模型", "数字货币": "使用数字货币" }; /* SUA 01/01 v336 GA-fix: + A12_FIX_PY (1 pinyin): 一带一路 yīdàiyīlù -> Yídàiyílù theo quy uoc moi fix-zh v2 (viet hoa danh tu rieng + bien dieu 一) */
  const A12_FIX_PY = { "一带一路": "Yídàiyílù" };
  ["pinyin", "vi", "col", "ex", "exv"].forEach(function (f) {
    if (f === "col" && A12_FIX_COL[exp.han] === got[f]) return;
    if (f === "pinyin" && A12_FIX_PY[exp.han] === got[f]) return;
    if (got[f] !== exp[f]) mismatch.push(exp.han + ": truong " + f + " khac");
  });
  if ((got.note || "") !== (exp.note || "")) mismatch.push(exp.han + ": truong note khac");
});
check("A12 190 the moi khop dung hsk6_190_cards.json (dung bo idx + topic + 5 truong + note) (SUA 07/12 v286: +4 col fix_G5_C:39; SUA 01/01 v336 GA-fix: +1 pinyin 一带一路 Yídàiyílù)", mismatch.length === 0,
  mismatch.slice(0, 5).join(" | "));

// 28 bo mong: moi bo du 20 the; so the = truoc + so the moi them
const setsBefore = JSON.parse(fs.readFileSync(path.join(BASE, "hsk6_sets_before_v214.json"), "utf8"));
const addedPerSet = {};
expected190.forEach(function (c) { addedPerSet[c.set] = (addedPerSet[c.set] || 0) + 1; });
let sizeMismatch = [];
setsBefore.forEach(function (exp) {
  const got = portionOf230(C.zhVocab, exp.idx);
  if (!got) { sizeMismatch.push("idx " + exp.idx + ": khong thay bo"); return; }
  if (got.topic !== exp.topic) { sizeMismatch.push("idx " + exp.idx + ": topic doi (" + got.topic + ")"); return; }
  /* SUA 23/11 v243: bo idx 217 ('Triết học hiện đại và tư duy phản biện') nhan them 1 the GF moi (理智, gfl 6) nen du 21 the thay vi 20; 27 bo con lai van 20 the. */
  /* SUA 31/12 v332: 2 the moi A12 vao 2 bo mong (exp.idx theo hsk6_sets_before_v214.json): idx 158 'Moi truong va tai nguyen' +1 (均匀), idx 216 'Khoa hoc vu tru va kham pha' +1 (月壤). */
  const V332_ADDED = { 158: 1, 216: 1 };
  const want = exp.cards + (addedPerSet[exp.idx] || 0) + (exp.idx === 217 ? 1 : 0) + (V332_ADDED[exp.idx] || 0);
  if ((got.cards || []).length !== want) sizeMismatch.push(exp.topic + ": co " + (got.cards || []).length + ", mong " + want);
  if ((got.cards || []).length !== 20 + (exp.idx === 217 ? 1 : 0) + (V332_ADDED[exp.idx] || 0)) sizeMismatch.push(exp.topic + ": chua du 20 the");
});
check("SUA 31/12 v332: bo idx 158 (+1 均匀) va 216 (+1 月壤) du 21 the do +1 the moi A12; A13 28 bo mong deu du 20 the (truoc + so the moi them; SUA 23/11 v243: bo idx 217 du 21 the do +1 the GF moi)", sizeMismatch.length === 0,
  sizeMismatch.slice(0, 5).join(" | "));

// 4 the can doi chieu co ghi chu dung; khong the HSK6 nao khac co note
const NOTE = "cần đối chiếu giáo trình";
const noteCards = all6.filter(function (c) { return c.note; });
const noteHans = noteCards.map(function (c) { return c.han; }).sort();
const wantNote = ["一带一路", "数字货币", "机器学习", "深度学习"].sort();
check("A14 Dung 4 the can doi chieu co note, ghi dung chu",
  noteCards.length === 4 && JSON.stringify(noteHans) === JSON.stringify(wantNote) &&
  noteCards.every(function (c) { return c.note === NOTE; }),
  "note=" + JSON.stringify(noteHans) + " (mong " + JSON.stringify(wantNote) + ")");
// Do vua: 129 khit + 57 gan long + 4 can doi chieu (theo file giao)
const fitCount = {};
expected190.forEach(function (c) { fitCount[c.fit] = (fitCount[c.fit] || 0) + 1; });
check("A15 Do vua: 129 khit + 57 gan long + 4 can doi chieu",
  fitCount["khít"] === 129 && fitCount["gắn lỏng"] === 57 && fitCount["cần đối chiếu giáo trình"] === 4,
  JSON.stringify(fitCount));
// Pinyin 11 cho venh giu theo nguon
const PINYIN_KEEP = { "踏实": "tāshi", "使唤": "shǐhuan", "节气": "jiéqi", "记性": "jìxing", "琢磨": "zuómo", "心眼儿": "xīnyǎnr" };
let pyBad = [];
Object.keys(PINYIN_KEEP).forEach(function (han) {
  const got = new190Cards.filter(function (c) { return c.han === han; })[0];
  if (!got || got.pinyin !== PINYIN_KEEP[han]) pyBad.push(han + ": " + (got && got.pinyin));
});
check("A16 6/11 cho pinyin venh mau giu dung theo nguon (tāshi/shǐhuan/jiéqi/jìxing/zuómo/xīnyǎnr)", pyBad.length === 0,
  pyBad.join(" | "));

console.log("\nTONG v215-a: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
