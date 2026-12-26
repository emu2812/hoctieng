// Test dot bo sung 4 TOEIC 30/10/2026.
// Assert: (1) tong that sau dot 4: 49 bo/735 the, lo trinh 37+24+26+23=110 buoc (SUA 30/10 dot expand5: tong moi 79/1185, lo trinh 123+66+100+59=348);
// (2) tu moi dot 4 slice(31,49): 18 bo/270 the (450: v31-v40, 600: v41-v44, 750: v45-v46,
// 900: v47-v48), du 6 truong, col chua dung cum goc, 0 trung kho cu,
// 0 trung trong dot moi, buoc chay duoc qua tcStepMeta, nam dung chang truoc
// nut kiem tra; (3) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand4_toeic.js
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
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
{
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), st: TC_STAGES.map((s)=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TOEIC dot 4: tong sau dot 4 + dot 5 = 469 bo / 6228 the (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308: 381/5473->469/6497 Dot A v308) (SUA 07/12 v286: 5708->5473 do 4b dedup 232 the prefix + 3 the bo moi; SUA 20/11 v226: +29 bo/+425 the Barron's 600; SUA 22/11 v235: +14 bo/+200 the ETS/IIBC; SUA 22/11 v236: +41 bo/+614 the ETS/IIBC; SUA 23/11 v242: +4 bo/+56 the Barron's 600); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 05/12 v284: 5702->5706 (+4 the: set 380 17->21, zero/twice/pair/single); SUA 06/12 v285: 5706->5708 do +2 the stack (dong tu)/dozen (v285-008/022)", d.v === 469 && d.vc === 6228, JSON.stringify(d));
  check("TOEIC dot 4: lo trinh sau dot 4 + dot 5 = 148+306+173+192+143+148=1110 (SUA 20/12 v310 F3: 1104->1110, chang 200 +3, chang 960 +3; SUA 19/12 v308: 304+172+189+143=808->148+306+173+192+143+148=1110) buoc (SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7) (v127: +8 bai Noi s0-s7; SUA v152 S15: +8 bai Viet w0-w7, 2 moi chang; SUA v167 F3: +4 buoc phat am p0-p3 (1 dau moi chang)) (SUA 31/10 dot 18: noi 10 tram ngu phap + 30 bai luyen vao lo trinh, sua level 7 tram; truoc dot 18: 123+66+100+59=348); SUA 04/12 v280: buoc TC 301->304 (804->807); SUA 09/12 v287 F-D B21: +p12 topic 6 (chang 600), 807->808", d.st === "148,306,173,192,143,148" && d.tot === 1110, JSON.stringify(d));
}
{
  const nv = w.eval("TC_VOCAB.slice(31,49)");
  check("TOEIC moi dot 4: 18 bo / 224 the (SUA 07/12 v286: 270->224 do 4b dedup the trong dot)", nv.length === 18 && nv.reduce((a, s) => a + s.cards.length, 0) === 224, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOEIC moi dot 4: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("TOEIC moi dot 4: col chua dung cum goc", nv.every((s) => s.cards.every((c) => c.col.includes(c.w))));
  const oldWords = new Set(w.eval("TC_VOCAB.slice(0,31)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("TOEIC moi dot 4: 0 trung tu kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("TOEIC moi dot 4: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const metas = w.eval("Array.from({length:18},function(_,k){return tcStepMeta('v'+(31+k));})");
  check("TOEIC moi dot 4: buoc v31-v48 chay duoc qua tcStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
// SUA 19/12 v308: chang 200 chen dau -> 450/600/750/900 la TC_STAGES[1..4] (cu [0..3])
    const s450 = w.eval("TC_STAGES[1].steps"), s600 = w.eval("TC_STAGES[2].steps"), s750 = w.eval("TC_STAGES[3].steps"), s900 = w.eval("TC_STAGES[4].steps");
  const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => "v" + (a + k));
  check("TOEIC moi dot 4: v31-v40 o chang 450 truoc c0", rng(31, 40).every(v => s450.includes(v)) && s450.indexOf("v31") < s450.indexOf("c0"));
  check("TOEIC moi dot 4: v41-v44 o chang 600 truoc c1", rng(41, 44).every(v => s600.includes(v)) && s600.indexOf("v41") < s600.indexOf("c1"));
  check("TOEIC moi dot 4: v45-v46 o chang 750 truoc c2", rng(45, 46).every(v => s750.includes(v)) && s750.indexOf("v45") < s750.indexOf("c2"));
  check("TOEIC moi dot 4: v47-v48 o chang 900 truoc c3", rng(47, 48).every(v => s900.includes(v)) && s900.indexOf("v47") < s900.indexOf("c3"));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 4: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
