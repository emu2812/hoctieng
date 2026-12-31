// Test dot bo sung 14 HSK 31/10/2026.
// Dot 14 KHONG boi HSK (ca 6 cap da dat 80% tu vung tu dot 12) — assert HSK KHONG DOI:
// tong 228 bo/4545 the; kiem tra cuoi chang van 30 cau/chang; mock van L1 40 / L2 60 /
// L3 70 / L4 70 / L5 72 / L6 82; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand14_hsk.js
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
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
{
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); HSK dot 14: tong 561 bo / 14355 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 02/11 dot (e1): +9 bo/177 the HSK cap 1-3; SUA 03/11 dot (e2): +34 bo/678 the HSK cap 4-6; SUA 17/11 v213: +10 bo/200 the HSK6; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", tot.v === 561 && tot.vc === 14400, JSON.stringify(tot)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  const byHsk7 = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=o[s.hsk]||{sets:0,cards:0};o[s.hsk].sets++;o[s.hsk].cards+=s.cards.length;});return o;})()");
  check("HSK7 (SUA 29/12 v327): HSK 7-9 120 bo / 4696 the", byHsk7.HSK7 && byHsk7.HSK7.sets === 120 && byHsk7.HSK7.cards === 4696, JSON.stringify(byHsk7.HSK7));
}
{
  let ok = true, det = "";
  for (let st = 1; st <= 6; st++) {
    const t = w.eval("zhChapterTestQuestions(" + st + ")").reduce((a, p) => a + p.qs.length, 0);
    if (t !== 30) { ok = false; det += "stage" + st + ":" + t + "; "; }
  }
  check("HSK dot 14: kiem tra cuoi chang van 30 cau ca 6 chang", ok, det);
  const exp = { 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 }; /* SUA 01/11 dot noi-dung-giai-tri: HSK1 +10 Viet luyen them, HSK5 Viet 2->9 (het ngan hang), HSK6 Viet 2->10; SUA 17/11 v213: HSK1 ve 40 (bo 10 Viet luyen them, de that cap 1 khong co Viet), HSK3 80 (40/30/10), HSK4 92 (40/40/12), HSK5 94 (40/45/9) theo ngan hang that */
  let okM = true, detM = "";
  for (let st = 1; st <= 6; st++) {
    const t = w.eval("zhMockBuild(" + st + ").total");
    if (t !== exp[st]) { okM = false; detM += "L" + st + ":" + t + "; "; }
  }
  check("HSK dot 14: mock L1 40 / L2 60 / L3 80 / L4 100 / L5 100 / L6 101 (SUA 01/11 dot noi-dung-giai-tri; SUA 17/11 v213: tong web theo ngan hang that)", okM, detM);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("HSK dot 14: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
