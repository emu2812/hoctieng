// Test dot bo sung 6 TOPIK 30/10/2026.
// Assert: (1) tong that: 120 bo/1800 the, lo trinh 6+72+71+39+45+45+45+45=368 buoc;
// (2) tu moi dot 6 slice(106): 14 bo/210 the cap 2 (v106-v119), du 5 truong,
// 0 trung kho cu, 0 trung trong dot moi, buoc chay duoc qua tpStepMeta,
// nam dung chang cap 2 truoc nut kiem tra; (3) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand6_topik.js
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
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpMockTests: [] });
{
  const d = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), st: TP_STAGES.map((s)=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TOPIK dot 6: 460 bo / 10373 the; SUA 19/12 v308: 324->427 bo, 4865->8807 the (A1e +3 bo, A2 +100 bo); SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 (L14 drop 6 the TP trung khoang trang); SUA 05/12 v284: 4843->4854 (+11 the: set 8 'So dem va thoi gian' 15->26)", d.v === 539 && d.vc === 14270, JSON.stringify(d));
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; SUA 21/12 v311 run13-fix: ch1 152->153, tong 980->981; SUA 22/12 W1-A: 981->1001 (bo v428 vao chang 1, L-08 GĐ2); TOPIK dot 6: lo trinh 13+153+138+50+139+168+165+175=1001; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 02/12 v275: gom lai 12 muc van hoa 3/chang 4-7 (dao nguoc v268)) (SUA 29/11 v266 W6: +12 van hoa, 868->880) (SUA 27/11 v263: +277 g-step TP, 540->817) (SUA 29/11 v266 W5: +32 o-step, +10 r-step, +4 l-step, b0 ve chang 0, 817->863) (SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868) (SỬA v136 đợt bài Nói TP: +16 bài Nói s0-s15, 517→533) (SỬA v172 F4: +7 buoc bien am b0-b6, 533→540) (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) buoc (SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === "14,157,138,50,146,174,212,223" && d.tot === 1114, JSON.stringify(d));
}
{
  /* SUA 31/10 dot expand16: siet slice(106) thanh slice(106,120) — slice mo nuot ca bo cap 3-6. */
  const nv = w.eval("TP_VOCAB.slice(106, 120)");
  check("TOPIK moi dot 6: 14 bo / 210 the", nv.length === 14 && nv.reduce((a, s) => a + s.cards.length, 0) === 210, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOPIK moi dot 6: the du 5 truong", nv.every((s) => s.cards.every((c) => c.w && c.r && c.vi && c.ex && c.exv)));
  const oldWords = new Set(w.eval("TP_VOCAB.slice(0,106)").flatMap((s) => s.cards.map((c) => c.w)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x));
  check("TOPIK moi dot 6: 0 trung tu kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w));
  check("TOPIK moi dot 6: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const metas = w.eval("Array.from({length:14},function(_,k){return tpStepMeta('v'+(106+k));})");
  check("TOPIK moi dot 6: buoc v106-v119 chay duoc qua tpStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
  const s2 = w.eval("TP_STAGES[2].steps");
  const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => "v" + (a + k));
  check("TOPIK moi dot 6: v106-v119 o cap 2 truoc k2", rng(106, 119).every(v => s2.includes(v)) && s2.indexOf("v106") < s2.indexOf("k2"));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOPIK dot 6: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
