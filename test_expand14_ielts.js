// Test dot bo sung 14 IELTS 31/10/2026.
// Dot 14 KHONG boi tu vung IELTS (Band 7,0+ da dat 80% tu dot 13) — assert IELTS KHONG DOI
// ve tu vung (303 bo/6092 the), NHUNG kiem tra cuoi chuong tang 20 -> 30 cau (10+10+10)
// theo tieu chi du cua Bui (kiem tra cuoi chang >= 30 cau): 12 chuong = 30 cau; Band 0 = 30 cau (SUA 31/10 dot expand15)
// (SUA 31/10 dot expand15: nay co 2 tram ngu phap Band 0 + nghe dai Band 0, du 30 cau nhu 12 chuong).
// ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand14_ielts.js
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "ielts", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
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
  const tot = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; IELTS dot 14: tu vung 574 bo / 13798 the (SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4 'a rising sea level'; SUA 02/11 dot 14: +20 bo Band 5,0; SUA 17/11 v213: +6 bo Band 0, 2 -> 8 bo; +120 the; SUA 28/11 v266 E11: +190 the); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 (+11 the: set 371 +1, set 421 +10); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 (v285-012/EN-NEW-03); SUA 15/12 v303: +1 bo phu idx 422 (20 the), 422/8532->423/8552 (nhap); SUA 19/12 v308: 423/8552->574/13783 (Đợt A +151 bộ/+5.231 thẻ từ lõi EN CEFR-J; SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7))", tot.v === 575 && tot.vc === 13821, JSON.stringify(tot)); /* SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi, 377->421 bo, 7656->8559 the */
}
{
  const bands12 = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
  let ok = true, det = "";
  bands12.forEach(b => {
    const p = w.eval("chapterTestQuestions(" + JSON.stringify(b) + ")");
    const total = p.reduce((a, x) => a + x.qs.length, 0);
    if (p.length !== 3 || total !== 30) { ok = false; det += b + ":" + p.length + " phần/" + total + " câu; "; }
  });
  check("IELTS dot 14: kiem tra cuoi chuong du 3 phan, 30 cau ca 12 chuong (10+10+10)", ok, det);
  const p0 = w.eval('chapterTestQuestions("Band 0")');
  const t0 = p0.reduce((a, x) => a + x.qs.length, 0);
  check("IELTS dot 14: Band 0 = 30 cau (SUA 31/10 dot expand15: thay doi CO CHU Y — dot 15 them 2 tram ngu phap Band 0 + 1 bai Nghe dai Band 0, kiem tra cuoi chuong Band 0 len 10+10+10=30 cau nhu 12 chuong)", t0 === 30, "got " + t0);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("IELTS dot 14: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
