// Test dot (e2) 03/11/2026: bu tu vung HSK cap 4-6 len 100% tich luy he E (2000/3600/5400),
// ngu phap cap 5-6 tu 8 len 10 tram, viet doan cap 5-6 moi cap +2 bai (kind free).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_e2_hsk.js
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
check("E2 tong 271 bo / 5400 the (237/4722 + 34 bo/678 the)",
  zv.length === 271 && zv.reduce((a, s) => a + s.cards.length, 0) === 5400,
  zv.length + "/" + zv.reduce((a, s) => a + s.cards.length, 0));
check("E2 cap 1-3 khong doi, tich luy 302/502/1002",
  byLevel.HSK1.cards === 302 && byLevel.HSK2.cards === 200 && byLevel.HSK3.cards === 500 &&
  cums[1] === 302 && cums[2] === 502 && cums[3] === 1002, JSON.stringify(cums));
check("E2 cap 4: 50 bo / 998 the, tich luy 2000 (thieu tuan tu cu 218 = 2000 - (1002 + 780))",
  byLevel.HSK4.sets === 50 && byLevel.HSK4.cards === 998 && cums[4] === 2000, JSON.stringify(byLevel.HSK4) + " cum=" + cums[4]);
check("E2 cap 5: 80 bo / 1600 the, tich luy 3600 (thieu tuan tu cu 320 = 3600 - (2000 + 1280))",
  byLevel.HSK5.sets === 80 && byLevel.HSK5.cards === 1600 && cums[5] === 3600, JSON.stringify(byLevel.HSK5) + " cum=" + cums[5]);
check("E2 cap 6: 90 bo / 1800 the, tich luy 5400 (thieu tuan tu cu 140 = 5400 - (3600 + 1660))",
  byLevel.HSK6.sets === 90 && byLevel.HSK6.cards === 1800 && cums[6] === 5400, JSON.stringify(byLevel.HSK6) + " cum=" + cums[6]);
const news = zv.slice(237);
check("E2 34 bo moi o cuoi kho (idx 237-270), 11 HSK4 + 16 HSK5 + 7 HSK6, 678 the",
  news.length === 34 && news.filter(s => s.hsk === "HSK4").length === 11 && news.filter(s => s.hsk === "HSK5").length === 16 &&
  news.filter(s => s.hsk === "HSK6").length === 7 && news.reduce((a, s) => a + s.cards.length, 0) === 678,
  news.map(s => s.hsk + ":" + s.cards.length).join(","));
check("E2 bo cap 4 cuoi 18 the (10 bo x 20 + 1 bo x 18 = 218), cac bo khac 20 the",
  news.filter(s => s.hsk === "HSK4").slice(0, 10).every(s => s.cards.length === 20) &&
  news.filter(s => s.hsk === "HSK4")[10].cards.length === 18 &&
  news.filter(s => s.hsk !== "HSK4").every(s => s.cards.length === 20),
  news.filter(s => s.hsk === "HSK4").map(s => s.cards.length).join(","));
let badField = [], badTone = [], badEx = [], badCol = [], badExv = [];
news.forEach(s => s.cards.forEach(c => {
  if (!(c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)) badField.push(c.han);
  if (!TONE.test(c.pinyin || "")) badTone.push(c.han + ":" + c.pinyin);
  if (!(c.ex || "").includes(c.han)) badEx.push(c.han);
  if (!(c.col || "").includes(c.han)) badCol.push(c.han);
  if (/[\u4e00-\u9fff]/.test(c.exv || "")) badExv.push(c.han);
}));
check("E2 bo moi du 6 truong, pinyin co dau thanh, vi du + cum deu chua dung chu Han, exv thuan tieng Viet",
  !badField.length && !badTone.length && !badEx.length && !badCol.length && !badExv.length,
  JSON.stringify({ badField, badTone, badEx, badCol, badExv }));
const oldHan = new Set(); zv.slice(0, 237).forEach(s => s.cards.forEach(c => oldHan.add(c.han)));
const starterHan = new Set(w.eval("ZH_STARTER.cards.map(c=>c.han)"));
const dupOld = [], dupStarter = []; news.forEach(s => s.cards.forEach(c => { if (oldHan.has(c.han)) dupOld.push(c.han); if (starterHan.has(c.han)) dupStarter.push(c.han); }));
const seen = new Set(), dupIn = []; news.forEach(s => s.cards.forEach(c => { if (seen.has(c.han)) dupIn.push(c.han); seen.add(c.han); }));
check("E2 0 trung voi kho cu + bo khoi dong + 0 trung noi bo", !dupOld.length && !dupStarter.length && !dupIn.length, JSON.stringify({ dupOld, dupStarter, dupIn }));
check("E2 moi bo moi co hskNote ghi ro nhan cap la muc dat chu de, khong mao nhan de cuong HSK 3.0",
  news.every(s => typeof s.hskNote === "string" && s.hskNote.includes("mức đặt chủ đề") && s.hskNote.includes("HSK 3.0")),
  news.map(s => s.hskNote).join(" | ").slice(0, 200));
// Ngu phap + Viet
const gram = w.eval("ZH_GRAMMAR"), write = w.eval("ZH_WRITE");
check("E2 ngu phap tong 65 (61 + 4), cap 5 = 10, cap 6 = 10",
  gram.length === 65 && gram.filter(g => g.stage === 5).length === 10 && gram.filter(g => g.stage === 6).length === 10,
  "tong=" + gram.length + " L5=" + gram.filter(g => g.stage === 5).length + " L6=" + gram.filter(g => g.stage === 6).length);
const newGram = gram.filter(g => (g.id || "").indexOf("e2-") === 0);
check("E2 4 tram ngu phap moi dung id e2-, moi tram 6 cau quiz, dap an trong khoang, khong trung chu diem cu",
  newGram.length === 4 && newGram.every(g => g.quiz.length === 6 && g.quiz.every(q => q.a >= 0 && q.a < q.o.length)) &&
  ["连…都…", "只有…才…", "之所以…是因为…", "以免"].every(t => newGram.some(g => g.title.indexOf(t) >= 0)) &&
  !gram.filter(g => (g.id || "").indexOf("e2-") !== 0).some(g => ["连…都…", "只有…才…", "之所以…是因为…", "以免"].some(t => g.title.indexOf(t) >= 0)),
  newGram.map(g => g.id + ":" + g.title).join(" | "));
check("E2 viet cap 5 = 12, cap 6 = 12 (moi cap +2 bai viet doan kind free)",
  write.filter(x => x.stage === 5).length === 12 && write.filter(x => x.stage === 6).length === 12,
  "L5=" + write.filter(x => x.stage === 5).length + " L6=" + write.filter(x => x.stage === 6).length);
const newWrite = write.filter(x => (x.id || "").indexOf("e2-") === 0);
check("E2 4 bai viet moi dung id e2-, kind free, du prompt/model/analysis/phrases",
  newWrite.length === 4 && newWrite.every(x => x.kind === "free" && x.prompt && x.model && x.analysis && (x.phrases || []).length >= 3),
  newWrite.map(x => x.id + ":" + x.title).join(" | "));
// Lo trinh / kiem tra / mock
const seqLen = {}; for (let st = 1; st <= 6; st++) seqLen[st] = w.eval("zhStageSeq(" + st + ").length");
check("E2 buoc chang 76/67/84/106/138/148 (chang 4 +11 bo tu; chang 5 +16 tu +2 ngu phap +2 viet; chang 6 +7 tu +2 ngu phap +2 viet)",
  seqLen[1] === 76 && seqLen[2] === 67 && seqLen[3] === 84 && seqLen[4] === 106 && seqLen[5] === 138 && seqLen[6] === 148, JSON.stringify(seqLen));
let orphan = [];
for (let st = 4; st <= 6; st++) {
  const keys = new Set(w.eval("zhStageSeq(" + st + ")").filter(it => it.target.lesson.type === "zhVocab").map(it => it.target.lesson.setKey));
  news.forEach((s, i) => { const k = "zhvocab:" + (237 + i); if (s.hsk === "HSK" + st && !keys.has(k)) orphan.push(k); });
}
check("E2 0 bo moi mo coi (deu nam trong zhStageSeq dung chang)", !orphan.length, orphan.join(","));
const g4 = w.eval("zhChapterTestCount(4)"), g5 = w.eval("zhChapterTestCount(5)"), g6 = w.eval("zhChapterTestCount(6)");
check("E2 cong 80%: chang 4 can 85/106, chang 5 can 111/138, chang 6 can 119/148",
  g4.total === 106 && g4.need === 85 && g5.total === 138 && g5.need === 111 && g6.total === 148 && g6.need === 119,
  JSON.stringify({ g4, g5, g6 }));
let ctOk = true, ctDet = "";
for (let st = 1; st <= 6; st++) { const t = w.eval("zhChapterTestQuestions(" + st + ")").reduce((a, p) => a + p.qs.length, 0); if (t !== 30) { ctOk = false; ctDet += "L" + st + ":" + t + " "; } }
check("E2 kiem tra cuoi chang van 30 cau/chang", ctOk, ctDet);
const mockExp = { 1: [20, 20, 10, 50], 2: [25, 25, 10, 60], 3: [30, 30, 10, 70], 4: [32, 32, 6, 70], 5: [35, 35, 9, 79], 6: [40, 40, 10, 90] };
let mOk = true, mDet = "";
for (let st = 1; st <= 6; st++) { const m = w.eval("zhMockBuild(" + st + ")"); const e = mockExp[st]; if (!(m.listen.n === e[0] && m.read.n === e[1] && m.write.n === e[2] && m.total === e[3])) { mOk = false; mDet += "L" + st + ":" + m.listen.n + "/" + m.read.n + "/" + m.write.n + "/" + m.total + " "; } }
check("E2 mock khong doi so cau Nghe/Doc/Viet/tong 50/60/70/70/79/90 (bai viet doan free khong tinh vao cau mock trac nghiem)",
  mOk, mDet);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
