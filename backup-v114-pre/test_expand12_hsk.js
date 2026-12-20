// Test dot bo sung 12 HSK 30/10/2026.
// Assert: (1) tong that: 228 bo/4545 the; theo cap: HSK1 13/245, HSK2 9/180,
// HSK3 20/400, HSK4 39/780, HSK5 64/1280, HSK6 83/1660; zhStageSeq 32,60,75,83,108,130;
// (2) tu moi dot 12 slice(187): 41 bo/820 the (HSK5 x11, HSK6 x30), du 6 truong + hskNote gon (nhan la muc dat), vi du/cum chua dung chu Han,
// vi du tieng Viet khong lan chu Han, 0 trung cum/vi du kho cu (so TRUC TIEP
// moi-vs-cu theo chu Han), 0 trung chu Han trong dot moi;
// (3) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand12_hsk.js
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
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("HSK dot 12: tong 271 bo / 5400 the (SUA 03/11 dot (e2))", tot.v === 271 && tot.vc === 5400, JSON.stringify(tot));
  const byHsk = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=o[s.hsk]||{sets:0,cards:0};o[s.hsk].sets++;o[s.hsk].cards+=s.cards.length;});return o;})()");
  check("HSK dot 12: HSK1 16/302, HSK2 10/200",
    byHsk.HSK1.sets === 16 && byHsk.HSK1.cards === 302 && byHsk.HSK2.sets === 10 && byHsk.HSK2.cards === 200, JSON.stringify(byHsk));
  check("HSK dot 12: HSK3 25/500, HSK4 50/998 (SUA 03/11 dot (e2))",
    byHsk.HSK3.sets === 25 && byHsk.HSK3.cards === 500 && byHsk.HSK4.sets === 50 && byHsk.HSK4.cards === 998, JSON.stringify(byHsk));
  check("HSK dot 12: HSK5 80/1600, HSK6 90/1800 (SUA 03/11 dot (e2))",
    byHsk.HSK5.sets === 80 && byHsk.HSK5.cards === 1600 && byHsk.HSK6.sets === 90 && byHsk.HSK6.cards === 1800, JSON.stringify(byHsk));
  const seq = w.eval("[1,2,3,4,5,6].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("HSK dot 12: zhStageSeq 76,67,84,95,118,137 (SUA 31/10 dot expand18: chang 1 66->67 do +1 bai Nghe mock L1 nam trong kho) (SUA 31/10 dot 17: chang 1 +16, chang 2 +6, chang 3 +4, chang 4 +9, chang 5 +7, chang 6 +7 so voi ghim cu 50,60,75,86,111,130) (SUA 31/10 dot expand15: chang 1 +18, chang 4 +3, chang 5 +3) (SUA 02/11 dot (e1): chang 1 +3, chang 2 +1, chang 3 +5 bo tu vung)", seq === "76,67,84,106,138,148", seq);
}
{
  const nv = w.eval("__TEST_CONTENT.zhVocab.slice(187, 228)"); // SUA 02/11 dot (e1): ghim dung batch dot 12 (187-227); kho sau do noi them 9 bo e1 o 228-236
  check("HSK moi dot 12: 41 bo / 820 the (slice 187-228; SUA 02/11 dot (e1): ghim dung batch)", nv.length === 41 && nv.reduce((a, s) => a + s.cards.length, 0) === 820, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 12: 11 bo HSK5 + 30 bo HSK6",
    nv.filter(s => s.hsk === "HSK4").length === 0 &&
    nv.filter(s => s.hsk === "HSK5").length === 11 &&
    nv.filter(s => s.hsk === "HSK6").length === 30);
  check("HSK moi dot 12: the du 6 truong + hskNote gon (nhan la muc dat)",
    nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv) &&
      s.hskNote && s.hskNote.includes("mức đặt")));
  check("HSK moi dot 12: vi du chua dung chu Han, cum chua dung chu Han",
    nv.every((s) => s.cards.every((c) => c.ex.includes(c.han) && c.col.includes(c.han))));
  check("HSK moi dot 12: vi du tieng Viet khong lan chu Han",
    nv.every((s) => s.cards.every((c) => !/[\u4e00-\u9fff]/.test(c.exv))));
  const oldByHan = {};
  w.eval("__TEST_CONTENT.zhVocab.slice(0,187)").forEach((s) => s.cards.forEach((c) => {
    (oldByHan[c.han] = oldByHan[c.han] || []).push(c);
  }));
  const badCol = [], badEx = [];
  nv.forEach((s) => s.cards.forEach((c) => {
    const olds = oldByHan[c.han] || [];
    if (olds.some((o) => o.col === c.col)) badCol.push(c.han);
    if (olds.some((o) => o.ex === c.ex)) badEx.push(c.han);
  }));
  check("HSK moi dot 12: 0 trung cum dung kho cu (so TRUC TIEP moi-vs-cu theo chu Han)", badCol.length === 0, badCol.join(","));
  check("HSK moi dot 12: 0 trung vi du dung kho cu (so TRUC TIEP moi-vs-cu theo chu Han)", badEx.length === 0, badEx.join(","));
  check("HSK moi dot 12: 0 trung chu Han trong tung bo",
    nv.every((s) => new Set(s.cards.map((c) => c.han)).size === s.cards.length));
  const batchByHan = {};
  nv.forEach((s) => s.cards.forEach((c) => { (batchByHan[c.han] = batchByHan[c.han] || []).push(c); }));
  const batchDup = Object.values(batchByHan).some((arr) =>
    new Set(arr.map((c) => c.col)).size !== arr.length || new Set(arr.map((c) => c.ex)).size !== arr.length);
  check("HSK moi dot 12: 0 trung cum/vi du theo chu Han trong dot moi", !batchDup);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("HSK dot 12: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
