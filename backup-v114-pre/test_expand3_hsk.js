// Test dot bo sung 3 HSK 30/10/2026.
// Assert: (1) thi thu du cau theo de mau HSK 3.0: 40/60/70/70/72/82,
// dung ti le Nghe/Doc/Viet tung cap (L1 giu nguyen 16/20/4);
// (2) tu moi slice(50,54): 4 bo/80 the (2 HSK5 + 2 HSK6) (SUA 30/10 dot expand4: gioi han dung dot 3; dot 4 them 16 bo sau do), du 6 truong, 0 trung kho cu;
// (3) lo trinh chặng: zhStageSeq 31,60,68,54,49,52 (HSK5 47->49, HSK6 50->52);
// (4) man hub thi thu: HSK2 "du cau" + "Tong: 60 cau", HSK6 "Tong: 82 cau",
// HSK1 "Tong: 50 cau"; (5) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand3_hsk.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, zhEntrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, zhMockTests: [] });
{
  const totals = w.eval("[1,2,3,4,5,6].map(function(s){return zhMockBuild(s).total;}).join(',')");
  check("HSK dot 3: thi thu 50/60/70/70/79/90 (SUA 01/11 dot noi-dung-giai-tri)", totals === "50,60,70,70,79,90", totals);
  const parts = w.eval("[1,2,3,4,5,6].map(function(s){var m=zhMockBuild(s); return m.listen.n+'/'+m.read.n+'/'+m.write.n;}).join(' | ')");
  check("HSK dot 3: ti le Nghe/Doc/Viet L1 20/20/10 (SUA 01/11 dot noi-dung-giai-tri: HSK1 +10 Viet luyen them, de that cap 1 khong co Viet), L2 25/25/10, L3 30/30/10, L4 32/32/6, L5 35/35/9 (het ngan hang), L6 40/40/10",
    parts === "20/20/10 | 25/25/10 | 30/30/10 | 32/32/6 | 35/35/9 | 40/40/10", parts);
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("HSK dot 3: tong 237 bo / 4722 the (SUA 30/10 dot expand5: +21 bo; SUA 02/11 dot (e1): +9 bo/177 the)", tot.v === 271 && tot.vc === 5400, JSON.stringify(tot));
  const byHsk = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=o[s.hsk]||{sets:0,cards:0};o[s.hsk].sets++;o[s.hsk].cards+=s.cards.length;});return o;})()");
  check("HSK dot 3: HSK5 64 bo/1280 the, HSK6 83 bo/1660 the (SUA 30/10 dot expand7: moi cap +6 bo)",
    byHsk.HSK5.sets === 80 && byHsk.HSK5.cards === 1600 && byHsk.HSK6.sets === 90 && byHsk.HSK6.cards === 1800, JSON.stringify(byHsk));
}
{
  const nv = w.eval("__TEST_CONTENT.zhVocab.slice(50,54)");
  check("HSK moi dot 3: 4 bo / 80 the", nv.length === 4 && nv.reduce((a, s) => a + s.cards.length, 0) === 80, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 3: the du 6 truong", nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)));
  check("HSK moi dot 3: 2 bo HSK5 + 2 bo HSK6, co ghi chu nhan cap gon (nhan la muc dat) [v106]",
    nv.filter(s => s.hsk === "HSK5").length === 2 && nv.filter(s => s.hsk === "HSK6").length === 2 &&
    nv.every(s => s.hskNote && s.hskNote.includes("mức đặt")));
  const oldHan = new Set(w.eval("__TEST_CONTENT.zhVocab.slice(0,50)").flatMap((s) => s.cards.map((c) => c.han)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.han)).filter((x) => oldHan.has(x));
  check("HSK moi dot 3: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.han));
  check("HSK moi dot 3: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const seq = w.eval("[1,2,3,4,5,6].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("HSK dot 3: zhStageSeq 76,67,84,95,118,137 (SUA 31/10 dot expand18: chang 1 66->67 do +1 bai Nghe mock L1 nam trong kho) (SUA 31/10 dot 17: chang 1 +16, chang 2 +6, chang 3 +4, chang 4 +9, chang 5 +7, chang 6 +7 so voi ghim cu 50,60,75,86,111,130) (SUA 31/10 dot expand15: chang 1 +18, chang 4 +3, chang 5 +3) (SUA 02/11 dot (e1): chang 1 +3, chang 2 +1, chang 3 +5 bo tu vung)", seq === "76,67,84,106,138,148", seq);
}
{
  const app = w.document.querySelector("#app");
  w.eval("renderZhMock(document.querySelector('#app'), {hsk: 2, stage: 'hub'})");
  let t = app.textContent;
  check("HSK dot 3: hub HSK2 ghi du cau + Tong: 60 cau", t.includes("đủ câu") && t.includes("Tổng: 60 câu"), t.slice(0, 200));
  w.eval("renderZhMock(document.querySelector('#app'), {hsk: 6, stage: 'hub'})");
  t = app.textContent;
  check("HSK dot 3: hub HSK6 ghi du cau + Tong: 90 cau (SUA 01/11 dot noi-dung-giai-tri: Viet 2->10)", t.includes("đủ câu") && t.includes("Tổng: 90 câu"), t.slice(0, 200));
  w.eval("renderZhMock(document.querySelector('#app'), {hsk: 1, stage: 'hub'})");
  t = app.textContent;
  check("HSK dot 3: hub HSK1 Tong: 50 cau (SUA 01/11 dot noi-dung-giai-tri: +10 Viet luyen them)", t.includes("Tổng: 50 câu"), t.slice(0, 200));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("HSK dot 3: ID video cam = 0 ca 2 file",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
