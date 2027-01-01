// Test dot bo sung 2 IELTS 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 169 bo/3412 the; band 7,0: 18 bo/360 the
// (cu 12 bo/240 the + moi 6 bo/120 the); (2) phan moi slice(163): 6 bo/120 the,
// du 6 truong, 0 trung kho cu, vi du chua tu khoa cua cum; (3) mock 7,5+
// du format: Nghe 40 cau + Doc 40 cau (13+13+14) + Viet 2 task + Noi 3 part (SUA 17/11 v213: bo readingMock cu 46 cau; Doc thi thu dung bo IELTS_MOCKREAD_70 rieng 40 cau nhu thi that)
// (duoc goi du format — phan nay khong can dong "chua du"); (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand2_ielts.js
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
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; IELTS sau va dot 3: 574 bo / 13798 the (SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4 'a rising sea level'; SUA 30/10 dot expand5: +10 bo band 7,0; truoc do dot expand4: 180/3632; SUA 17/11 v213: +6 bo Band 0, 2 -> 8 bo; +120 the; SUA 28/11 v266 E11: +190 the); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 (+11 the: set 371 +1, set 421 +10); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 (v285-012/EN-NEW-03); SUA 15/12 v303: +1 bo phu idx 422 (20 the), 422/8532->423/8552 (nhap); SUA 19/12 v308: 423/8552->574/13783 (Đợt A +151 bộ/+5.231 thẻ từ lõi EN CEFR-J; SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7))", d.v === 575 && d.vc === 13821, JSON.stringify(d)); /* SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 03/12 v276: +44 bo/903 the EN C2 moi, 377->421 bo, 7656->8559 the */
  const b70 = w.eval("__TEST_CONTENT.vocab.filter(function(s){return s.band==='Band 7,0';}).reduce(function(a,s){return {sets:a.sets+1,cards:a.cards+s.cards.length};},{sets:0,cards:0})");
  check("SUA 31/12 v332: Band 7,0 2894->2895 do +1 the fungi A12 (bo 174); IELTS sau va dot 3: band 7,0 = 146 bo / 2895 the (SUA 07/12 v286: 2918->2894 do 4b gop/xoa 11 the EN, 1 the thuoc Band 7,0; SUA 02/11 dot label70: 6 bo xuong 6,0/6,5) (SUA 30/10 dot expand7: +10 bo)", b70.sets === 146 && b70.cards === 2895, JSON.stringify(b70));
}
{
  const nv = w.eval("__TEST_CONTENT.vocab.slice(163, 169)"); // SUA 30/10 dot expand3: gioi han batch dot 2 (3 bo moi nam o 169-171)
  check("IELTS moi dot 2: 6 bo / 120 the", nv.length === 6 && nv.reduce((a, s) => a + s.cards.length, 0) === 120, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("IELTS moi dot 2: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("IELTS moi dot 2: deu dung band Band 7,0 san co", nv.every((s) => s.band === "Band 7,0"));
  const oldWords = new Set(w.eval("__TEST_CONTENT.vocab.slice(0,163)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("IELTS moi dot 2: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("IELTS moi dot 2: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const core = (c) => c.w.toLowerCase().replace(/^(a|an|the) /, "").split(/\s+/).filter((x) => x.length >= 4 && !["one", "with", "from", "your"].includes(x));
  const badEx = nv.flatMap((s) => s.cards).filter((c) => !core(c).some((k) => c.ex.toLowerCase().includes(k)));
  check("IELTS moi dot 2: vi du chua tu khoa cua cum (ke ca dang chia dong tu)", badEx.length === 0, badEx.map((c) => c.w).join(","));
}
{
  const mk = w.eval("(function(){var m=buildMockRun('7.5'); return {ln:m.listen.n, rn:m.read.n, w1:!!m.write.t1, w2:!!m.write.t2, sp:m.speak.scripts.length};})()");
  check("IELTS dot 2: mock 7,5+ du format Nghe 40 + Doc 40 cau (13+13+14) (SUA 17/11 v213: bo readingMock cu 46 cau; Doc thi thu dung bo IELTS_MOCKREAD_70 rieng 40 cau nhu thi that)", mk.ln === 40 && mk.rn === 40, JSON.stringify(mk));
  check("IELTS dot 2: mock 7,5+ co Viet 2 task + Noi 3 part", mk.w1 && mk.w2 && mk.sp === 3, JSON.stringify(mk));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("IELTS dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)));
}
console.log("TONG EXPAND2 IELTS: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
