// Test dot 16 PHAN 3 — TOPIK II Cap 5 (worker cap 5).
// CHAY SAU KHI DIEU PHOI VIEN DA NOI CA 4 KHOI cap 3-6 VAO content-new.js
// (theo thu tu cap 3 -> 4 -> 5 -> 6), vi cac chi so duoc an dinh truoc:
//   tu vung v160-v179, ngu phap g20-g23, Nghe l40-l49, Doc r44-r53, check k6, chang TP_STAGES[6].
// Assert: (1) 20 bo tu moi v160-v179, moi bo 15 the du 5 truong;
// (2) 0 trung w voi cac bo cu hon (v0-v159) va 0 trung trong cap moi;
// (3) 4 tram g20-g23, level "TOPIK II", moi tram 6 cau quiz, a trong khoang;
// (4) Nghe l40-l49 du 10 bai, Doc r44-r53 du 10 bai, moi bai >= 1 cau, a trong khoang;
// (5) check k6 >= 30 cau, stage = 6;
// (6) chang "TOPIK II — Cap 5" o vi tri 6, du 45 buoc, moi step id resolve duoc,
//     khong co buoc mock (m) hay buoc Viet (w) — cap 5 dung chung mock II (m0, o cuoi cap 6);
// (7) ID video cam = 0 trong file khoi.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand16_topik_L5.js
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "ielts", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const V = w.TP_VOCAB, G = w.TP_GRAMMAR, L = w.TP_LISTEN, R = w.TP_READ, K = w.TP_CHECK, S = w.TP_STAGES;
const fieldsOk = c => c && c.w && c.r && c.vi && c.ex && c.exv;
const quizOk = qs => Array.isArray(qs) && qs.length > 0 && qs.every(q => Array.isArray(q.o) && q.o.length >= 3 && q.a >= 0 && q.a < q.o.length && q.why);
// (1) Tu vung v160-v179
let vocabOk = true, vocabDetail = "";
for (let i = 160; i <= 179; i++) {
  const b = V[i];
  if (!b || !Array.isArray(b.cards) || b.cards.length !== 15 || !b.cards.every(fieldsOk)) { vocabOk = false; vocabDetail += "v" + i + " "; }
}
check("L5a Tu vung v160-v179: 20 bo, moi bo 15 the du 5 truong", vocabOk, vocabDetail || ("tong " + V.length + " bo"));
const newCards = [];
for (let i = 160; i <= 179; i++) (V[i].cards || []).forEach(c => newCards.push(c.w));
check("L5b Tu vung cap 5 = 300 the moi", newCards.length === 300, newCards.length);
const oldWords = new Set();
for (let i = 0; i < 160; i++) (V[i].cards || []).forEach(c => oldWords.add(c.w));
const dupOld = newCards.filter(x => oldWords.has(x));
const dupNew = newCards.filter((x, i) => newCards.indexOf(x) !== i);
check("L5c 0 trung w voi cac bo cu hon (v0-v159)", dupOld.length === 0, dupOld.join(","));
check("L5d 0 trung w trong cap moi", dupNew.length === 0, dupNew.join(","));
// (3) Ngu phap g20-g23
let gramOk = true, gramDetail = "";
for (let i = 20; i <= 23; i++) {
  const g = G[i];
  if (!g || g.level !== "TOPIK II" || !Array.isArray(g.quiz) || g.quiz.length !== 6 || !quizOk(g.quiz)) { gramOk = false; gramDetail += "g" + i + " "; }
}
check("L5e Ngu phap g20-g23: level TOPIK II, moi tram 6 cau quiz, a trong khoang", gramOk, gramDetail || G.slice(20, 24).map(g => g.name).join(" | "));
// (4) Nghe / Doc
let listenOk = true;
for (let i = 40; i <= 49; i++) { const x = L[i]; if (!x || !x.script || !x.scriptv || !quizOk(x.qs)) listenOk = false; }
check("L5f Nghe l40-l49: du 10 bai, co script + scriptv + quiz hop le", listenOk, "tong " + L.length + " bai");
let readOk = true;
for (let i = 44; i <= 53; i++) { const x = R[i]; if (!x || typeof x.passage !== "string" || !quizOk(x.qs)) readOk = false; }
check("L5g Doc r44-r53: du 10 bai, co passage + quiz hop le", readOk, "tong " + R.length + " bai");
// (5) Check k6
const k6 = K[6];
check("L5h Check k6: stage = 6", !!k6 && k6.stage === 6, k6 ? ("stage=" + k6.stage + " title=" + k6.title) : "thieu k6");
check("L5i Check k6 >= 30 cau, moi cau co why, a trong khoang", !!k6 && Array.isArray(k6.qs) && k6.qs.length >= 30 && quizOk(k6.qs), k6 ? k6.qs.length + " cau" : "thieu k6");
// (6) Chang Cap 5
const stageIdx = S.findIndex(s => s.title === "TOPIK II — Cấp 5");
check("L5j Chang 'TOPIK II — Cấp 5' o vi tri 6 (sau cap 3, cap 4)", stageIdx === 6, "tim thay o " + stageIdx);
const expectSteps = [];
for (let i = 160; i <= 179; i++) expectSteps.push("v" + i);
for (let i = 20; i <= 23; i++) expectSteps.push("g" + i);
for (let i = 40; i <= 49; i++) expectSteps.push("l" + i);
for (let i = 44; i <= 53; i++) expectSteps.push("r" + i);
expectSteps.push("k6");
expectSteps.push("m3");
const stage = stageIdx >= 0 ? S[stageIdx] : null;
/* SUA 01/11 dot dan-xen: thu tu chang khong con don theo loai v/g/l/r/k/m ma
   dan xen; giu nguyen tap buoc, k6 roi m3 o cuoi, bat dau bang tu vung. */
const mrL5 = (function (steps) { let best = 0, run = 0, prev = null; steps.forEach(function (id) { const k = id[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; }); return best; })(stage ? stage.steps : []);
check("SUA 29/12 v324: Chang cap 5 174->212 do +38 bo NIKL moi (v462-v499); SUA 27/12 v321: Chang cap 5 165->174 do +9 bo NIKL C (v441-v449); L5k Chang cap 5 du 212 buoc, tap buoc cu + w8/w9 + v206-v262 + s12/s13 + b5 + o24-o27 + r72-r74 + l71/l72 + 45 g-step v263 + r82/s18/o34 van hoa, k6 roi m3 o cuoi, dan xen (SUA 01/11 dot dan-xen; SUA 01/11 dot noi-dung-giai-tri: +m3 mock rieng, dung SAU k6; SUA 02/11 dot 14: +w8/w9 Viet cap 5; SUA 02/11 dot (d1): +57 bo tu vung Cap 5; SUA v136: +s12,s13 bai Noi truoc k6; SUA v172 F4: +b5 buoc bien am; SUA 27/11 v263: +45 g-step TP, 108->153; SUA 29/11 v266 W5: +4 o-step, +3 r-step, +2 l-step, 153->162; SUA 29/11 v266 W6: +s19 Noi van hoa, 165->163; SUA 29/11 v268 L16: phan bo lai van hoa, chang 6 chi con s19; SUA 03/12 v275: gom van hoa 3/chang, bo ba r82/s18/o34 ve chang 6, s19 sang chang 7, 163->165)",
  !!stage && stage.steps.length === 212 &&
  JSON.stringify(stage.steps.slice().sort()) === JSON.stringify(expectSteps.concat(["w8", "w9"], Array.from({length: 57}, function (_, j) { return "v" + (206 + j); }), ["s12", "s13", "b5"], ["g110", "g111", "g112", "g113", "g114", "g116", "g117", "g118", "g119", "g120", "g122", "g123", "g124", "g125", "g127", "g160", "g161", "g162", "g163", "g164", "g165", "g166", "g167", "g168", "g169", "g170", "g171", "g172", "g173", "g283", "g284", "g285", "g286", "g287", "g288", "g289", "g290", "g291", "g292", "g293", "g294", "g295", "g296", "g297", "g298"], ["o24", "o25", "o26", "o27", "r72", "r73", "r74", "l71", "l72", "r82", "s18", "o34"], ["v441", "v442", "v443", "v444", "v445", "v446", "v447", "v448", "v449"], Array.from({length: 38}, function (_, j) { return "v" + (462 + j); })).slice().sort()) &&
  stage.steps.slice(-2).join(",") === "k6,m3" && stage.steps[0][0] === "v" && mrL5 <= 10,
  stage ? stage.steps.length + " buoc, maxRun=" + mrL5 : "thieu chang");
function resolve(id) {
  const m = id.match(/^([a-z]+)(\d+)$/);
  if (!m) return false;
  const n = parseInt(m[2], 10);
  if (m[1] === "v") return !!V[n];
  if (m[1] === "g") return !!G[n];
  if (m[1] === "l") return !!L[n];
  if (m[1] === "r") return !!R[n];
  if (m[1] === "k") return !!K[n];
  if (m[1] === "s") return n >= 0 && n <= 19; /* v136: bai Noi TOPIK s0-s15; SUA 29/11 v266 W6: s0-s19 */
  if (m[1] === "b") return n >= 0 && n <= 6; /* SUA v172 F4: buoc bien am b0-b6 */
  if (m[1] === "o") return n >= 0 && n <= 35; /* SUA 29/11 v266 W5: buoc nhap vai o0-o31; SUA 29/11 v266 W6: o0-o35 */
  if (m[1] === "h" || m[1] === "w" || m[1] === "m") return true;
  return false;
}
check("L5l Moi step id cua chang cap 5 resolve duoc", !!stage && stage.steps.every(resolve),
  stage ? stage.steps.filter(s => !resolve(s)).join(",") : "thieu chang");
check("L5m Cap 5 CO buoc mock rieng m3 VA co buoc Viet w8/w9 (SUA 02/11 dot 14: +2 buoc Viet cap 5, thay quyet cu Viet chi o chang nen tang)",
  !!stage && stage.steps.indexOf("m3") >= 0 && stage.steps.indexOf("w8") >= 0 && stage.steps.indexOf("w9") >= 0,
  stage ? stage.steps.join(",") : "thieu chang");
// (7) ID video cam trong file khoi
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const block = fs.readFileSync(BASE + "/ielts-push-check/expand16/topik_L5.js", "utf8");
check("L5n ID video cam = 0 trong file khoi topik_L5.js", BANNED.every(id => block.indexOf(id) < 0),
  BANNED.filter(id => block.indexOf(id) >= 0).join(","));
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
