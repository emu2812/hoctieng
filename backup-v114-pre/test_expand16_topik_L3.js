// Test dot 16 PHAN 3 — TOPIK II Cap 3 (31/10/2026).
// CHU Y: test nay chi chay DUNG sau khi dieu phoi vien da noi khoi
// ~/workspace/ielts-push-check/expand16/topik_L3.js vao content-new.js.
// Truoc khi noi, test se FAIL o cac assert ve do dai (TP_VOCAB 140, TP_GRAMMAR 16,
// TP_LISTEN 30, TP_READ 34, TP_CHECK 5) — do la hanh vi dung, khong phai loi test.
// Assert: (1) 20 bo tu moi v120-v139, moi bo 15 the, du 5 truong, khong rong;
// (2) 0 trung w voi 120 bo cu va 0 trung trong cap moi; (3) 4 tram ngu phap
// g12-g15, level "TOPIK II", moi tram 6 quiz, a trong khoang o; (4) Nghe l20-l29
// du 10 bai, script/scriptv/qs du, a trong khoang, part chi 1-4; (5) Doc r24-r33
// du 10 bai, qs du, a trong khoang; (6) check k4 stage=4, >= 30 cau, a trong khoang;
// (7) moi step id cua chang Cap 3 deu resolve duoc (v<140, g<16, l<30, r<34, k<5);
// (8) stage cua chang = 4 (chang thu 5, sau Hangul/Cap 1/Cap 2/nen tang);
// (9) ID video cam = 0 trong file khoi.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand16_topik_L3.js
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
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const VOCAB = w.eval("TP_VOCAB"), GRAM = w.eval("TP_GRAMMAR"), LIS = w.eval("TP_LISTEN"),
  READ = w.eval("TP_READ"), CHK = w.eval("TP_CHECK"), STG = w.eval("TP_STAGES");
/* SUA dot 16 (noi khoi): tong o trang thai cuoi sau khi noi ca 4 cap 3-6 (khong phai trang thai chi noi cap 3). */
check("T1 TP_VOCAB = 319 bo (120 cu + 80 moi cap 3-6 + 6 moi dot 14 cap 4 + 57 moi dot (d1) cap 5)", VOCAB.length === 319, VOCAB.length);
const newSets = VOCAB.slice(120, 140);
check("T2 20 bo moi, moi bo 15 the", newSets.length === 20 && newSets.every(v => v.cards.length === 15),
  newSets.length + " bo: " + newSets.map(v => v.cards.length).join(","));
const newCards = newSets.flatMap(v => v.cards);
check("T3 300 the moi, du 5 truong, khong rong",
  newCards.length === 300 && newCards.every(c => ["w", "r", "vi", "ex", "exv"].every(f => typeof c[f] === "string" && c[f].trim().length > 0)),
  newCards.length + " the");
const newW = newCards.map(c => c.w);
check("T4 0 trung w trong cap moi", new Set(newW).size === newW.length,
  newW.filter((x, i) => newW.indexOf(x) !== i).join(","));
const oldW = new Set(VOCAB.slice(0, 120).flatMap(v => v.cards.map(c => c.w)));
check("T5 0 trung w voi 120 bo cu", newW.every(x => !oldW.has(x)),
  newW.filter(x => oldW.has(x)).join(","));
check("T6 TP_GRAMMAR = 28 tram (12 cu + 16 moi cap 3-6)", GRAM.length === 28, GRAM.length);
const newGram = GRAM.slice(12, 16);
check("T7 4 tram moi g12-g15, level TOPIK II",
  newGram.length === 4 && newGram.every(g => g.level === "TOPIK II"), newGram.map(g => g.level).join(","));
check("T8 Moi tram 6 quiz, a trong khoang o, why khong rong",
  newGram.every(g => g.quiz.length === 6 && g.quiz.every(q => q.a >= 0 && q.a < q.o.length && q.why && q.q)),
  newGram.map(g => g.quiz.length).join(","));
check("T9 TP_LISTEN = 70 bai (20 cu + 40 moi cap 3-6 + 10 moi dot expand18)", LIS.length === 70, LIS.length);
const newLis = LIS.slice(20, 30);
check("T10 Nghe l20-l29: script/scriptv/qs du, a trong khoang, part chi 1-4",
  newLis.length === 10 && newLis.every(x => [1, 2, 3, 4].indexOf(x.part) >= 0 && x.script && x.scriptv &&
    x.qs.length >= 1 && x.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why)),
  newLis.map(x => "p" + x.part + "/" + x.qs.length).join(","));
check("T11 TP_READ = 70 bai (24 cu + 40 moi cap 3-6 + 6 moi dot expand18)", READ.length === 70, READ.length);
const newRead = READ.slice(24, 34);
check("T12 Doc r24-r33: qs du, a trong khoang, part chi 1-4",
  newRead.length === 10 && newRead.every(x => [1, 2, 3, 4].indexOf(x.part) >= 0 &&
    x.qs.length >= 1 && x.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why)),
  newRead.map(x => "p" + x.part + "/" + x.qs.length).join(","));
check("T13 TP_CHECK = 8 bai (4 cu + 4 moi cap 3-6)", CHK.length === 8, CHK.length);
const k4 = CHK[4];
check("T14 Check k4: stage=4, >= 30 cau, a trong khoang",
  !!k4 && k4.stage === 4 && k4.qs.length >= 30 && k4.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why),
  k4 ? ("stage=" + k4.stage + " qs=" + k4.qs.length) : "thieu k4");
const stageL3 = STG[4];
check("T15 Chang Cap 3 o vi tri 4, title TOPIK II — Cấp 3",
  !!stageL3 && stageL3.title === "TOPIK II — Cấp 3", stageL3 && stageL3.title);
/* SUA 01/11 dot dan-xen: thu tu chang khong con don theo loai [v, g, l, r, k, m]
   ma dan xen; giu nguyen tap buoc, k4 roi m1 o cuoi, bat dau bang tu vung. */
const oldStepsL3 = Array.from({ length: 20 }, (_, i) => "v" + (120 + i))
  .concat(["g12", "g13", "g14", "g15"])
  .concat(Array.from({ length: 10 }, (_, i) => "l" + (20 + i)))
  .concat(Array.from({ length: 10 }, (_, i) => "r" + (24 + i)))
  .concat(["k4", "m1"]);
const mrL3 = (function (steps) { let best = 0, run = 0, prev = null; steps.forEach(function (id) { const k = id[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; }); return best; })(stageL3 ? stageL3.steps : []);
check("T16 Chang Cap 3 co 48 buoc, tap buoc cu + w4/w5, k4 roi m1 o cuoi, dan xen (SUA 01/11 dot dan-xen; SUA 01/11 dot noi-dung-giai-tri: +m1 mock rieng, dung SAU k4; SUA 02/11 dot 14: +w4/w5 Viet cap 3)",
  !!stageL3 && stageL3.steps.length === 48 &&
  JSON.stringify(stageL3.steps.slice().sort()) === JSON.stringify(oldStepsL3.concat(["w4", "w5"]).slice().sort()) &&
  stageL3.steps.slice(-2).join(",") === "k4,m1" && stageL3.steps[0][0] === "v" && mrL3 <= 10,
  stageL3 && (stageL3.steps.length + " buoc, maxRun=" + mrL3));
const lim = { v: VOCAB.length, g: GRAM.length, l: LIS.length, r: READ.length, k: CHK.length };
check("T17 Moi step id cua chang Cap 3 deu resolve duoc",
  !!stageL3 && stageL3.steps.every(id => { if (id[0] === "m") return ["m1", "m2", "m3", "m4"].indexOf(id) >= 0; if (id[0] === "w") return +id.slice(1) >= 0 && +id.slice(1) <= 11; const n = +id.slice(1); return n >= 0 && n < lim[id[0]]; }),
  stageL3 && stageL3.steps.filter(id => !(id[0] === "m" ? ["m1", "m2", "m3", "m4"].indexOf(id) >= 0 : id[0] === "w" ? (+id.slice(1) >= 0 && +id.slice(1) <= 11) : (+id.slice(1) >= 0 && +id.slice(1) < lim[id[0]]))).join(","));
check("T18 Stage cua chang Cap 3 = 4 (chi so trong TP_STAGES)",
  STG.length === 8 && STG[4] === stageL3, "STG.length=" + STG.length);
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const block = fs.readFileSync(BASE + "/ielts-push-check/expand16/topik_L3.js", "utf8");
check("T19 ID video cam = 0 trong file khoi", BANNED.every(id => block.indexOf(id) < 0),
  BANNED.filter(id => block.indexOf(id) >= 0).join(","));
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
