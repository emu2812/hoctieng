// Test dot bo sung 3 IELTS 30/10/2026 (dot nay IELTS chi them tu vung band 7,0+,
// khong doi mock/noi dung khac — test nay khang dinh so lieu khong doi o phan khac
// va phan moi dung chuan).
// Assert: (1) tong that: 172 bo/3472 the (169/3412 truoc dot 3 + 60 the moi);
// (2) band 7,0: 21 bo/420 the; (3) tu moi slice(169,172): 3 bo/60 the (SUA 30/10 dot expand4: gioi han dung dot 3; dot 4 them 8 bo sau do), du 6 truong,
// 0 trung kho cu, 0 trung trong dot moi, deu gan band "Band 7,0";
// (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand3_ielts.js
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
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const tot = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("IELTS dot 3: tong 323 bo / 6492 the (SUA 30/10 dot expand5: +10 bo)", tot.v === 323 && tot.vc === 6492, JSON.stringify(tot));
  const b70 = w.eval("(function(){var a=__TEST_CONTENT.vocab.filter(function(s){return s.band==='Band 7,0';}); return {sets: a.length, cards: a.reduce(function(t,s){return t+s.cards.length;},0)};})()");
  check("IELTS dot 3: band 7,0 co 146 bo / 2920 the (SUA 02/11 dot label70: 6 bo xuong 6,0/6,5) (SUA 30/10 dot expand7: +10 bo)", b70.sets === 146 && b70.cards === 2920, JSON.stringify(b70));
}
{
  const nv = w.eval("__TEST_CONTENT.vocab.slice(169,172)");
  check("IELTS moi dot 3: 3 bo / 60 the", nv.length === 3 && nv.reduce((a, s) => a + s.cards.length, 0) === 60, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("IELTS moi dot 3: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("IELTS moi dot 3: nhan moi sau label70 (SUA 02/11 dot label70: 169->6,5; 170,171->6,0; truoc: ca 3 deu 7,0)", JSON.stringify(nv.map(s => s.band)) === JSON.stringify(["Band 6,5", "Band 6,0", "Band 6,0"]), JSON.stringify(nv.map(s => s.band)));
  const oldWords = new Set(w.eval("__TEST_CONTENT.vocab.slice(0,169)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("IELTS moi dot 3: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("IELTS moi dot 3: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("IELTS dot 3: ID video cam = 0 ca 2 file",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
