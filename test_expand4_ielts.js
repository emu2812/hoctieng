// Test dot bo sung 4 IELTS 30/10/2026.
// Assert: (1) tong that sau dot 4: 180 bo/3632 the; band 7,0: 29 bo/580 the (SUA 30/10 dot expand5: tong moi 190/3832, band 7,0: 79/1580);
// (2) tu moi dot 4 slice(172,180): 8 bo/160 the, du 6 truong, col chua dung cum goc,
// deu gan band "Band 7,0", 0 trung kho cu, 0 trung trong dot moi;
// (3) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand4_ielts.js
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, mockTests: [] });
{
  const tot = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; IELTS dot 4: tong sau dot 4 + dot 5 = 574 bo / 13798 the (SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4 'a rising sea level'; SUA 17/11 v213: +6 bo Band 0, 2 -> 8 bo; +120 the; SUA 28/11 v266 E11: +190 the); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 (+11 the: set 371 +1, set 421 +10); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 (v285-012/EN-NEW-03); SUA 15/12 v303: +1 bo phu idx 422 (20 the), 422/8532->423/8552 (nhap); SUA 19/12 v308: 423/8552->574/13783 (Đợt A +151 bộ/+5.231 thẻ từ lõi EN CEFR-J; SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7))", tot.v === 575 && tot.vc === 13821, JSON.stringify(tot)); /* SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi, 377->421 bo, 7656->8559 the */
  const b70 = w.eval("(function(){var a=__TEST_CONTENT.vocab.filter(function(s){return s.band==='Band 7,0';}); return {sets: a.length, cards: a.reduce(function(t,s){return t+s.cards.length;},0)};})()");
  check("SUA 31/12 v332: Band 7,0 2894->2895 do +1 the fungi A12 (bo 174); IELTS dot 4: band 7,0 = 146 bo / 2895 the (SUA 07/12 v286: 2918->2894 do 4b gop/xoa 11 the EN, 1 the thuoc Band 7,0; SUA 02/11 dot label70: 6 bo xuong 6,0/6,5) (SUA 31/10 dot expand12: 99 + 10 bo)", b70.sets === 146 && b70.cards === 2895, JSON.stringify(b70));
}
{
  const nv = w.eval("__TEST_CONTENT.vocab.slice(172,180)");
  check("SUA 31/12 v332: dot 4 154->155 do +fungi vao set 174 (slice 172-180); IELTS moi dot 4: 8 bo / 155 the (SUA 07/12 v286: 160->154 do 4b xoa 1 ban sao EXPAND4 'a rising sea level' + gop the)", nv.length === 8 && nv.reduce((a, s) => a + s.cards.length, 0) === 155, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("IELTS moi dot 4: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("IELTS moi dot 4: col chua dung cum goc", nv.every((s) => s.cards.every((c) => c.col.includes(c.w))));
  check("IELTS moi dot 4: nhan moi sau label70 (SUA 02/11 dot label70: bo thu 6 trong dot (177)->6,0; cac bo khac giu 7,0)", JSON.stringify(nv.map(s => s.band)) === JSON.stringify(["Band 7,0", "Band 7,0", "Band 7,0", "Band 7,0", "Band 7,0", "Band 6,0", "Band 7,0", "Band 7,0"]), JSON.stringify(nv.map(s => s.band)));
  const oldWords = new Set(w.eval("__TEST_CONTENT.vocab.slice(0,172)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("IELTS moi dot 4: 0 trung tu kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("IELTS moi dot 4: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("IELTS dot 4: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
