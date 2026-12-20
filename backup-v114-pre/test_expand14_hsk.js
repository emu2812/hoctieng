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
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
{
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("HSK dot 14: tong 271 bo / 5400 the (SUA 02/11 dot (e1): +9 bo/177 the HSK cap 1-3; SUA 03/11 dot (e2): +34 bo/678 the HSK cap 4-6)", tot.v === 271 && tot.vc === 5400, JSON.stringify(tot));
}
{
  let ok = true, det = "";
  for (let st = 1; st <= 6; st++) {
    const t = w.eval("zhChapterTestQuestions(" + st + ")").reduce((a, p) => a + p.qs.length, 0);
    if (t !== 30) { ok = false; det += "stage" + st + ":" + t + "; "; }
  }
  check("HSK dot 14: kiem tra cuoi chang van 30 cau ca 6 chang", ok, det);
  const exp = { 1: 50, 2: 60, 3: 70, 4: 70, 5: 79, 6: 90 }; /* SUA 01/11 dot noi-dung-giai-tri: HSK1 +10 Viet luyen them, HSK5 Viet 2->9 (het ngan hang), HSK6 Viet 2->10 */
  let okM = true, detM = "";
  for (let st = 1; st <= 6; st++) {
    const t = w.eval("zhMockBuild(" + st + ").total");
    if (t !== exp[st]) { okM = false; detM += "L" + st + ":" + t + "; "; }
  }
  check("HSK dot 14: mock L1 50 / L2 60 / L3 70 / L4 70 / L5 79 / L6 90 (SUA 01/11 dot noi-dung-giai-tri)", okM, detM);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("HSK dot 14: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
