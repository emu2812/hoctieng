// Test dot 16 — TOPIK II Cap 6 (worker cap 6, 31/10/2026).
// CHI CHAY DUNG SAU KHI dieu phoi vien da noi ca 4 khoi cap 3-6 vao content-new.js
// (theo thu tu cap 3 -> 4 -> 5 -> 6), vi chi so v180-v199 / g24-g27 / l50-l59 /
// r54-r63 / k7 / chang 7 chi dung khi ca 4 khoi da noi.
// Assert: (1) 20 bo tu moi v180-v199, moi bo 15 the du 5 truong, 0 trung w
// trong cap moi va 0 trung voi moi bo cu hon (ke ca khoi cap 3-5);
// (2) 4 tram g24-g27, level "TOPIK II", moi tram 6 cau quiz, a trong khoang;
// (3) Nghe l50-l59 du 10 bai, Doc r54-r63 du 10 bai, moi bai >= 1 cau hoi;
// (4) check k7: stage = 7, >= 30 cau; (5) moi step id cua chang cap 6 resolve
// duoc qua tpStepMeta; chang cap 6 la TP_STAGES[7], 45 buoc, khong chua m0,
// khong chua buoc w; (6) tong tich luy 3000 the; (7) ID video cam = 0 trong
// file khoi; (8) quyet dinh m0: tpStepMeta("m0") van resolve (mock TOPIK I
// rut gon, mo mock II 104 bang nut ben trong), tpStepStage("m0") = 3
// (chang nen tang) — chung minh gan lap m0 se lech cong/% nen cap 6 khong gan m0;
// mo phong: chi danh dau m0 xong thi tpStagePct(7) = 1% (1/105; SUA dot (d2b): chang 104 buoc) du chua hoc
// buoc nao cua cap 6.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand16_topik_L6.js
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "topik", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const ev = (code) => w.eval(code);
const VOCAB = ev("TP_VOCAB"), GRAM = ev("TP_GRAMMAR"), LIST = ev("TP_LISTEN"),
  READ = ev("TP_READ"), CHK = ev("TP_CHECK"), STAGES = ev("TP_STAGES");

// (0) Do dai tong sau khi noi ca 4 khoi
check("L6a Tong TP_VOCAB = 319 bo (120 cu + 80 moi cap 3-6 + 6 moi dot 14 cap 4 + 57 moi dot (d1) cap 5 + 30 moi dot (d2a) cap 6 + 26 moi dot (d2b) cap 6)", VOCAB.length === 319, VOCAB.length);
check("L6b Tong TP_GRAMMAR = 28 tram (12 cu + 16 moi)", GRAM.length === 28, GRAM.length);
check("L6c Tong TP_LISTEN = 70 bai (20 cu + 40 moi + 10 moi dot expand18)", LIST.length === 70, LIST.length);
check("L6d Tong TP_READ = 70 bai (24 cu + 40 moi + 6 moi dot expand18)", READ.length === 70, READ.length);
check("L6e Tong TP_CHECK = 8 bai (4 cu + 4 moi)", CHK.length === 8, CHK.length);
check("L6f Tong TP_STAGES = 8 chang (4 cu + 4 moi)", STAGES.length === 8, STAGES.length);

// (1) Tu vung cap 6
let l6words = [], okCards = true, okFields = true;
for (let i = 180; i <= 199; i++) {
  const s = VOCAB[i];
  if (!s || !Array.isArray(s.cards) || s.cards.length !== 15) { okCards = false; continue; }
  s.cards.forEach(c => {
    if (!(c.w && c.r && c.vi && c.ex && c.exv)) okFields = false;
    l6words.push(c.w);
  });
}
check("L6g 20 bo v180-v199, moi bo 15 the", okCards && l6words.length === 300, "the=" + l6words.length);
check("L6h Moi the du 5 truong {w,r,vi,ex,exv}", okFields);
check("L6i 0 trung w trong cap 6 moi", new Set(l6words).size === l6words.length,
  "trung=" + (l6words.length - new Set(l6words).size));
const oldWords = new Set();
for (let i = 0; i < 180; i++) if (VOCAB[i]) (VOCAB[i].cards || []).forEach(c => oldWords.add(c.w));
const overlap = l6words.filter(x => oldWords.has(x));
check("L6j 0 trung w voi cac bo cu hon (v0-v179, gom khoi cap 3-5)", overlap.length === 0,
  "trung: " + [...new Set(overlap)].join(", "));

// (1b) Dot (d2a): 30 bo moi v263-v292, moi bo 15 the, 0 trung noi bo, 0 trung voi kho cu v0-v262
let d2aWords = [], d2aOk = true;
for (let i = 263; i <= 292; i++) {
  const st = VOCAB[i];
  if (!st || !Array.isArray(st.cards) || st.cards.length !== 15) { d2aOk = false; continue; }
  st.cards.forEach(c => { if (!(c.w && c.r && c.vi && c.ex && c.exv)) d2aOk = false; d2aWords.push(c.w); });
}
check("L6aa Dot (d2a): 30 bo v263-v292, moi bo 15 the du 5 truong", d2aOk && d2aWords.length === 450, "the=" + d2aWords.length);
check("L6ab Dot (d2a): 0 trung w noi bo", new Set(d2aWords).size === d2aWords.length, "trung=" + (d2aWords.length - new Set(d2aWords).size));
const oldAll = new Set();
for (let i = 0; i < 263; i++) if (VOCAB[i]) (VOCAB[i].cards || []).forEach(c => oldAll.add(c.w));
const ov2a = d2aWords.filter(x => oldAll.has(x));
check("L6ac Dot (d2a): 0 trung w voi kho cu v0-v262", ov2a.length === 0, "trung: " + [...new Set(ov2a)].join(", "));

// (1c) Dot (d2b): 26 bo moi v293-v318, moi bo 15 the, 0 trung noi bo, 0 trung voi kho cu v0-v292
let d2bWords = [], d2bOk = true;
for (let i = 293; i <= 318; i++) {
  const st = VOCAB[i];
  if (!st || !Array.isArray(st.cards) || st.cards.length !== 15) { d2bOk = false; continue; }
  st.cards.forEach(c => { if (!(c.w && c.r && c.vi && c.ex && c.exv)) d2bOk = false; d2bWords.push(c.w); });
}
check("L6ba Dot (d2b): 26 bo v293-v318, moi bo 15 the du 5 truong", d2bOk && d2bWords.length === 390, "the=" + d2bWords.length);
check("L6bb Dot (d2b): 0 trung w noi bo", new Set(d2bWords).size === d2bWords.length, "trung=" + (d2bWords.length - new Set(d2bWords).size));
const oldAll2 = new Set();
for (let i = 0; i < 293; i++) if (VOCAB[i]) (VOCAB[i].cards || []).forEach(c => oldAll2.add(c.w));
const ov2b = d2bWords.filter(x => oldAll2.has(x));
check("L6bc Dot (d2b): 0 trung w voi kho cu v0-v292", ov2b.length === 0, "trung: " + [...new Set(ov2b)].join(", "));
const totalCards = VOCAB.reduce((n, s) => n + (s.cards || []).length, 0);
check("L6k Tong tich luy = 4785 the (SUA 02/11 dot 14: +90 the cap 4; SUA 02/11 dot (d1): +57 bo tu vung Cap 5; SUA 02/11 dot (d2a): +30 bo tu vung Cap 6; SUA 02/11 dot (d2b): +26 bo tu vung Cap 6)", totalCards === 4785, totalCards);

// (2) Ngu phap cap 6
let okGram = true;
for (let i = 24; i <= 27; i++) {
  const g = GRAM[i];
  if (!g || g.level !== "TOPIK II" || !Array.isArray(g.quiz) || g.quiz.length !== 6) { okGram = false; continue; }
  g.quiz.forEach(q => { if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why)) okGram = false; });
}
check("L6l 4 tram g24-g27, level TOPIK II, moi tram 6 quiz, a trong khoang", okGram,
  GRAM.slice(24, 28).map(g => g && (g.name + "|" + g.level + "|" + (g.quiz || []).length)).join(" ; "));
console.log("INFO tram cap 6: " + GRAM.slice(24, 28).map(g => g.name).join(" | "));

// (3) Nghe / Doc cap 6
let okL = true, okR = true;
for (let i = 50; i <= 59; i++) {
  const l = LIST[i];
  if (!l || !l.script || !l.scriptv || !Array.isArray(l.qs) || l.qs.length < 1) okL = false;
  else l.qs.forEach(q => { if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why)) okL = false; });
}
for (let i = 54; i <= 63; i++) {
  const r = READ[i];
  if (!r || !r.passage || !r.passagev || !Array.isArray(r.qs) || r.qs.length < 1) okR = false;
  else r.qs.forEach(q => { if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why)) okR = false; });
}
check("L6m Nghe l50-l59 du 10 bai, co script + scriptv + >= 1 cau hoi", okL);
check("L6n Doc r54-r63 du 10 bai, co passage + passagev + >= 1 cau hoi", okR);

// (4) Kiem tra cuoi chuong cap 6
const k7 = CHK[7];
check("L6o Check k7: stage = 7", k7 && k7.stage === 7, k7 && k7.stage);
check("L6p Check k7 >= 30 cau", k7 && Array.isArray(k7.qs) && k7.qs.length >= 30, k7 && k7.qs.length);
let okK = !!k7;
if (k7) k7.qs.forEach(q => { if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why)) okK = false; });
check("L6q Moi cau k7 co a trong khoang + why tieng Viet", okK);

// (5) Chang lo trinh cap 6
const st7 = STAGES[7];
const expectSteps = [];
for (let i = 180; i <= 199; i++) expectSteps.push("v" + i);
for (let i = 263; i <= 292; i++) expectSteps.push("v" + i);
for (let i = 293; i <= 318; i++) expectSteps.push("v" + i);
for (let i = 24; i <= 27; i++) expectSteps.push("g" + i);
for (let i = 50; i <= 59; i++) expectSteps.push("l" + i);
for (let i = 54; i <= 63; i++) expectSteps.push("r" + i);
expectSteps.push("k7");
expectSteps.push("m4");
check("L6r Chang 7 la 'TOPIK II — Cấp 6'", st7 && st7.title === "TOPIK II — Cấp 6", st7 && st7.title);
/* SUA 01/11 dot dan-xen: thu tu chang khong con don theo loai v/g/l/r/k/m ma
   dan xen; giu nguyen tap buoc, k7 roi m4 o cuoi, bat dau bang tu vung. */
const mrL6 = (function (steps) { let best = 0, run = 0, prev = null; steps.forEach(function (id) { const k = id[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; }); return best; })(st7 ? st7.steps : []);
check("L6s Chang 7 co 104 buoc, tap buoc cu + w10/w11 + v263-v292 + v293-v318, k7 roi m4 o cuoi, dan xen (SUA 01/11 dot dan-xen; SUA 01/11 dot noi-dung-giai-tri: +m4 mock rieng, dung SAU k7; SUA 02/11 dot 14: +w10/w11 Viet cap 6; SUA 02/11 dot (d2a): +30 bo tu vung Cap 6; SUA 02/11 dot (d2b): +26 bo tu vung Cap 6)",
  st7 && st7.steps.length === 104 &&
  JSON.stringify(st7.steps.slice().sort()) === JSON.stringify(expectSteps.concat(["w10", "w11"]).slice().sort()) &&
  st7.steps.slice(-2).join(",") === "k7,m4" && st7.steps[0][0] === "v" && mrL6 <= 10,
  st7 ? (st7.steps.length + " buoc, maxRun=" + mrL6) : "khong co chang 7");
check("L6t Chang 7 khong chua m0 (quyet dinh: khong gan lap m0)", st7 && st7.steps.indexOf("m0") < 0);
check("L6u Chang 7 CO buoc Viet w10/w11 (SUA 02/11 dot 14: +2 buoc Viet cap 6, thay quyet cu Viet chi o chang nen tang)", st7 && st7.steps.indexOf("w10") >= 0 && st7.steps.indexOf("w11") >= 0);
let okMeta = !!st7, badMeta = [];
if (st7) st7.steps.forEach(id => {
  let m = null;
  try { m = ev("tpStepMeta(" + JSON.stringify(id) + ")"); } catch (e) { m = null; }
  if (!m) { okMeta = false; badMeta.push(id); }
});
check("L6v Moi step id chang 7 resolve duoc qua tpStepMeta", okMeta, "khong resolve: " + badMeta.join(","));

// (8) Quyet dinh m0 — chung minh bang code hien tai, khong phai doan
let m0meta = null, m0stage = null;
try { m0meta = ev('tpStepMeta("m0")'); } catch (e) {}
try { m0stage = ev('tpStepStage("m0")'); } catch (e) {}
check("L6w tpStepMeta('m0') van resolve (mock dung chung van mo duoc tu chang nen tang)",
  !!m0meta && m0meta.kind === "mock", JSON.stringify(m0meta));
console.log("INFO tpStepMeta('m0').title = " + (m0meta && m0meta.title) +
  " (hien la mock TOPIK I rut gon; mock II 104 mo bang nut ben trong man hinh nay)");
check("L6x tpStepStage('m0') = 3 (chang nen tang) — gan lap se bi cong nen tang chi phoi",
  m0stage === 3, m0stage);
let pctLeak = null;
try {
  // Mo phong GIA DINH gan m0 vao chang 7: tam them m0 vao steps, chi danh dau
  // m0 xong, do % chang 7, roi khoi phuc. Neu ket qua = 2% thi chung minh
  // gan lap m0 se cong san 1 buoc cho cap 6 du chua hoc buoc cap 6 nao.
  pctLeak = ev("(function(){ var old = state.tpDone; var steps = TP_STAGES[7].steps; steps.push('m0'); state.tpDone = {m0:true}; var p = tpStagePct(7); steps.pop(); state.tpDone = old; return p; })()");
} catch (e) { pctLeak = null; }
check("L6y Mo phong neu gan m0: chi xong m0 thi tpStagePct(7) = 1% (1/105 buoc, lam tron; SUA 02/11 dot (d2b): chang 104 buoc) du chua hoc buoc cap 6 nao",
  pctLeak === 1, pctLeak);

// (7) ID video cam trong file khoi
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const block = fs.readFileSync(BASE + "/ielts-push-check/expand16/topik_L6.js", "utf8");
check("L6z ID video cam = 0 trong file khoi", BANNED.every(id => block.indexOf(id) < 0),
  "tim thay: " + BANNED.filter(id => block.indexOf(id) >= 0).join(","));

console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
