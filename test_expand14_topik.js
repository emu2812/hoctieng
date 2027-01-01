// Test dot bo sung 14 TOPIK 31/10/2026.
// Dot 14 KHONG boi TOPIK (cap 1/2 da dat 80%) — assert TOPIK KHONG DOI:
// tong 120 bo/1800 the; kiem tra cuoi chang van 30 cau/chang; thi thu I van 70 cau,
// thi thu II van 104 nhiem vu (50 Nghe + 50 Doc + 4 Viet); ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand14_topik.js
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_TP = TP_VOCAB; window.__TPC = TP_CHECK; window.__TPM1L = TP_MOCK_L; window.__TPM1R = TP_MOCK_R; window.__TPM2L = TP_MOCK2_L; window.__TPM2R = TP_MOCK2_R; window.__TPM2W = TP_MOCK2_W;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
{
  const tot = w.eval("({v: __TEST_TP.length, vc: __TEST_TP.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TOPIK dot 14: tong SUA 31/10 dot expand16: 460 bo / 10373 the; SUA 19/12 v308: 324->427 bo, 4865->8807 the (A1e +3 bo, A2 +100 bo); SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 (L14 drop 6 the TP trung khoang trang); SUA 05/12 v284: 4843->4854 (+11 the: set 8 'So dem va thoi gian' 15->26)", tot.v === 539 && tot.vc === 14270, JSON.stringify(tot));
  const ck = w.eval("__TPC.map(function(c){return c.qs.length;})");
  check("TOPIK dot 14: kiem tra cuoi chang 30+ cau/chang (k5=36, k7=32, SUA 31/10 dot expand16)", JSON.stringify(ck) === "[30,30,30,30,30,36,30,32]", JSON.stringify(ck));
  const m1 = w.eval("__TPM1L.length + __TPM1R.length");
  check("TOPIK dot 14: thi thu I van 70 cau (35 Nghe + 35 Doc)", m1 === 70, String(m1));
  const m2 = w.eval("__TPM2L.length + __TPM2R.length + __TPM2W.length");
  check("TOPIK dot 14: thi thu II van 104 nhiem vu (50+50+4) (SUA 02/12 v272 R: Doc 52->50)", m2 === 104, String(m2));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOPIK dot 14: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
