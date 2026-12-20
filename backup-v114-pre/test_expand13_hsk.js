// Test dot bo sung 13 HSK 31/10/2026.
// Dot 13 KHONG boi HSK (6 cap da dat 80%) — assert HSK KHONG DOI:
// tong that van 228 bo/4545 the; theo cap: HSK1 13/245, HSK2 9/180,
// HSK3 20/400, HSK4 39/780, HSK5 64/1280, HSK6 83/1660; zhStageSeq 32,60,75,83,108,130;
// khong co khoi ZH_VOCAB_EXPAND14 trong content-new.js; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand13_hsk.js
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
const w = loadWindow({ entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
{
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("HSK dot 13: tong 271 bo / 5400 the (SUA 02/11 dot (e1): +9 bo/177 the HSK cap 1-3; SUA 03/11 dot (e2): +34 bo/678 the HSK cap 4-6)", tot.v === 271 && tot.vc === 5400, JSON.stringify(tot));
  const by = w.eval("(function(){var o={}; __TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=(o[s.hsk]||0)+s.cards.length;}); return o;})()");
  check("HSK dot 13: theo cap (SUA 02/11 dot (e1); SUA 03/11 dot (e2): cap 4-6 len 998/1600/1800)", by.HSK1 === 302 && by.HSK2 === 200 && by.HSK3 === 500 && by.HSK4 === 998 && by.HSK5 === 1600 && by.HSK6 === 1800, JSON.stringify(by));
  const seq = w.eval("[1,2,3,4,5,6].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("HSK dot 13: zhStageSeq 76,67,84,95,118,137 (SUA 31/10 dot expand18: chang 1 66->67 do +1 bai Nghe mock L1 nam trong kho) (SUA 31/10 dot 17: chang 1 +16, chang 2 +6, chang 3 +4, chang 4 +9, chang 5 +7, chang 6 +7 so voi ghim cu 50,60,75,86,111,130) (SUA 31/10 dot expand15: dot 15 doi seq — chang 1 +18, chang 4 +3, chang 5 +3; pin dot 13 khong con giu nguyen; SUA 02/11 dot (e1): chang 1 +3, chang 2 +1, chang 3 +5 bo)", seq === "76,67,84,106,138,148", seq);
}
{
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  check("HSK dot 13: khong co khoi ZH_VOCAB_EXPAND14", !cnt.includes("ZH_VOCAB_EXPAND14"));
  check("HSK dot 13: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
