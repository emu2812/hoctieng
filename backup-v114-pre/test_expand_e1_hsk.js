// Test dot (e1) 02/11/2026: bu tu vung HSK cap 1-3 len 100% tich luy he E (300/500/1000, du 2 the/moc).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_e1_hsk.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const zv = w.eval("__TEST_CONTENT.zhVocab");
const byLevel = {};
zv.forEach(s => { (byLevel[s.hsk] = byLevel[s.hsk] || { sets: 0, cards: 0 }); byLevel[s.hsk].sets++; byLevel[s.hsk].cards += s.cards.length; });
let cum = 0; const cums = {};
[1, 2, 3, 4, 5, 6].forEach(st => { cum += byLevel["HSK" + st].cards; cums[st] = cum; });
check("E1 tong 271 bo / 5400 the (237/4722 + 34 bo/678 the dot (e2))", zv.length === 271 && zv.reduce((a, s) => a + s.cards.length, 0) === 5400, zv.length + "/" + zv.reduce((a, s) => a + s.cards.length, 0));
check("E1 cap 1: 16 bo / 302 the, tich luy 302 (vuot 300 dung 2)", byLevel.HSK1.sets === 16 && byLevel.HSK1.cards === 302 && cums[1] === 302, JSON.stringify(byLevel.HSK1) + " cum=" + cums[1]);
check("E1 cap 2: 10 bo / 200 the, tich luy 502 (vuot 500 dung 2)", byLevel.HSK2.sets === 10 && byLevel.HSK2.cards === 200 && cums[2] === 502, JSON.stringify(byLevel.HSK2) + " cum=" + cums[2]);
check("E1 cap 3: 25 bo / 500 the, tich luy 1002 (vuot 1000 dung 2)", byLevel.HSK3.sets === 25 && byLevel.HSK3.cards === 500 && cums[3] === 1002, JSON.stringify(byLevel.HSK3) + " cum=" + cums[3]);
check("E1 cap 4-6 sau dot (e2): 998/1600/1800 (780+218, 1280+320, 1660+140)", byLevel.HSK4.cards === 998 && byLevel.HSK5.cards === 1600 && byLevel.HSK6.cards === 1800, JSON.stringify(byLevel));
const news = zv.slice(228, 237); // SUA 03/11 dot (e2): bo e1 van o idx 228-236, bo e2 noi sau (237-270), khong con o cuoi kho
check("E1 9 bo moi tai idx 228-236 (SUA 03/11 dot (e2): khong con o cuoi kho), 3 HSK1 + 1 HSK2 + 5 HSK3, 177 the",
  news.length === 9 && news.filter(s => s.hsk === "HSK1").length === 3 && news.filter(s => s.hsk === "HSK2").length === 1 && news.filter(s => s.hsk === "HSK3").length === 5 && news.reduce((a, s) => a + s.cards.length, 0) === 177,
  news.map(s => s.hsk + ":" + s.cards.length).join(","));
let badField = [], badTone = [], badEx = [], badCol = [];
news.forEach(s => s.cards.forEach(c => {
  if (!(c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)) badField.push(c.han);
  if (!TONE.test(c.pinyin || "")) badTone.push(c.han + ":" + c.pinyin);
  if (!(c.ex || "").includes(c.han)) badEx.push(c.han);
  if (!(c.col || "").includes(c.han)) badCol.push(c.han);
}));
check("E1 bo moi du 6 truong, pinyin co dau thanh, vi du + cum deu chua dung chu Han", !badField.length && !badTone.length && !badEx.length && !badCol.length, JSON.stringify({ badField, badTone, badEx, badCol }));
const oldHan = new Set(); zv.slice(0, 228).forEach(s => s.cards.forEach(c => oldHan.add(c.han)));
const dupOld = []; news.forEach(s => s.cards.forEach(c => { if (oldHan.has(c.han)) dupOld.push(c.han); }));
const seen = new Set(), dupIn = []; news.forEach(s => s.cards.forEach(c => { if (seen.has(c.han)) dupIn.push(c.han); seen.add(c.han); }));
check("E1 0 trung voi kho cu (toan kho) va 0 trung noi bo", !dupOld.length && !dupIn.length, JSON.stringify({ dupOld, dupIn }));
check("E1 moi bo moi co hskNote ghi ro nhan cap la muc dat chu de", news.every(s => typeof s.hskNote === "string" && s.hskNote.includes("mức đặt chủ đề")), news.map(s => s.hskNote).join(" | ").slice(0, 200));
const seqLen = {}; for (let st = 1; st <= 6; st++) seqLen[st] = w.eval("zhStageSeq(" + st + ").length");
check("E1 buoc chang 76/67/84/106/138/148 (chang 1-3 nhu e1; chang 4-6 tang theo dot (e2))", seqLen[1] === 76 && seqLen[2] === 67 && seqLen[3] === 84 && seqLen[4] === 106 && seqLen[5] === 138 && seqLen[6] === 148, JSON.stringify(seqLen));
let orphan = [];
for (let st = 1; st <= 3; st++) {
  const keys = new Set(w.eval("zhStageSeq(" + st + ")").filter(it => it.target.lesson.type === "zhVocab").map(it => it.target.lesson.setKey));
  news.forEach((s, i) => { const k = "zhvocab:" + (228 + i); if (s.hsk === "HSK" + st && !keys.has(k)) orphan.push(k); });
}
check("E1 0 bo moi mo coi (deu nam trong zhStageSeq dung chang)", !orphan.length, orphan.join(","));
const ct = w.eval("zhChapterTestCount(1)");
check("E1 cong chang 1: 76 buoc, can 61 (80%)", ct.total === 76 && ct.need === 61, JSON.stringify(ct));
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
