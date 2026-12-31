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
// (7) moi step id cua chang Cap 3 deu resolve duoc (v<140, g<16, l<30, r<34, k<5, s<=19, o<=35); /* SUA v136: +s8,s9 bai Noi; SUA 29/11 v266 W6: +s16 Noi van hoa, +o32 role van hoa */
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
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const VOCAB = w.eval("TP_VOCAB"), GRAM = w.eval("TP_GRAMMAR"), LIS = w.eval("TP_LISTEN"),
  READ = w.eval("TP_READ"), CHK = w.eval("TP_CHECK"), STG = w.eval("TP_STAGES");
/* SUA dot 16 (noi khoi): tong o trang thai cuoi sau khi noi ca 4 cap 3-6 (khong phai trang thai chi noi cap 3). */
check("SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; T1 TP_VOCAB = 460 bo; SUA 19/12 v308: 324->427 (A1e +3 bo, A2 +100 bo) (120 cu + 80 moi cap 3-6 + 6 moi dot 14 cap 4 + 57 moi dot (d1) cap 5)", VOCAB.length === 539, VOCAB.length);
const newSets = VOCAB.slice(120, 140);
check("SUA 31/12 v332: tru bo [131] 16 the do +1 the 동참하다 A12; T2 20 bo moi, moi bo 15 the (tru bo [124] 14 the — SUA 09/12 v287 F-C L14: drop 카드결제, giu 카드 결제 [58][14])", newSets.length === 20 && newSets.every((v, i) => v.cards.length === (i === 4 ? 14 : (i === 11 ? 16 : 15))),
  newSets.length + " bo: " + newSets.map(v => v.cards.length).join(","));
const newCards = newSets.flatMap(v => v.cards);
check("SUA 31/12 v332: T3 299->300 do +1 the 동참하다 A12 (bo 131); T3 299 the moi, du 5 truong, khong rong (SUA 09/12 v287 F-C L14: 300->299 do drop 1 the [124], xem T2)",
  newCards.length === 300 && newCards.every(c => ["w", "r", "vi", "ex", "exv"].every(f => typeof c[f] === "string" && c[f].trim().length > 0)),
  newCards.length + " the");
const newW = newCards.map(c => c.w);
check("T4 0 trung w trong cap moi", new Set(newW).size === newW.length,
  newW.filter((x, i) => newW.indexOf(x) !== i).join(","));
const oldW = new Set(VOCAB.slice(0, 120).flatMap(v => v.cards.map(c => c.w)));
check("T5 0 trung w voi 120 bo cu", newW.every(x => !oldW.has(x)),
  newW.filter(x => oldW.has(x)).join(","));
check("SUA 31/12 v332: TP_GRAMMAR 325->327 (+2 tram A13 g325/g326); T6 TP_GRAMMAR = 325 tram (SUA 22/12 W1-A: +20 muc L6 co dien/van chuong, 305->325) (28 cu + 58 moi v190: TOPIK 1: 15, TOPIK 2 cot loi: 16, nang cao: 27; SUA v195: +42 Kinh ngu/Thanh ngu; SUA 17/11 v213 dot C: +2 tram P2-12; SUA 27/11 v263: +102 tram)", GRAM.length === 327, GRAM.length);
const newGram = GRAM.slice(12, 16);
check("T7 4 tram moi g12-g15, level TOPIK II",
  newGram.length === 4 && newGram.every(g => g.level === "TOPIK II"), newGram.map(g => g.level).join(","));
check("T8 Moi tram 6 quiz, a trong khoang o, why khong rong",
  newGram.every(g => g.quiz.length === 6 && g.quiz.every(q => q.a >= 0 && q.a < q.o.length && q.why && q.q)),
  newGram.map(g => g.quiz.length).join(","));
check("T9 TP_LISTEN = 74 bai (20 cu + 40 moi cap 3-6 + 10 moi dot expand18 + 4 moi v266 W5)", LIS.length === 74, LIS.length);
const newLis = LIS.slice(20, 30);
check("T10 Nghe l20-l29: script/scriptv/qs du, a trong khoang, part chi 1-4",
  newLis.length === 10 && newLis.every(x => [1, 2, 3, 4].indexOf(x.part) >= 0 && x.script && x.scriptv &&
    x.qs.length >= 1 && x.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why)),
  newLis.map(x => "p" + x.part + "/" + x.qs.length).join(","));
check("T11 TP_READ = 84 bai (24 cu + 40 moi cap 3-6 + 6 moi dot expand18 + 10 moi v266 W5 + 4 moi v266 W6 van hoa)", READ.length === 84, READ.length);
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
check("SUA 29/12 v324: Chang Cap 3 145->146 buoc do +1 bo v461 NIKL cap B; SUA 27/12 v321: Chang Cap 3 139->145 do +6 bo NIKL B (v429-v434); T16 Chang Cap 3 co 145 buoc; SUA 19/12 v308: 105->139 (+34 buoc v341-v374, A2), tap buoc cu + w4/w5 + s8/s9 + b3 + o16-o19 + 47 g-step v263 + r80/s16/o32 van hoa, k4 roi m1 o cuoi, dan xen (SUA 01/11 dot dan-xen; SUA 01/11 dot noi-dung-giai-tri: +m1 mock rieng, dung SAU k4; SUA 02/11 dot 14: +w4/w5 Viet cap 3; SUA v136: +s8,s9 bai Noi truoc k4; SUA v172 F4: +b3 buoc bien am; SUA 27/11 v263: +47 g-step TP, 51->98; SUA 29/11 v266 W5: +4 o-step, 98->102; SUA 29/11 v266 W6: +r83 Doc van hoa, 105->103; SUA 29/11 v268 L16: phan bo lai van hoa, chang 4 chi con r83; SUA 03/12 v275: gom van hoa 3/chang, bo ba r80/s16/o32 ve chang 4, r83 sang chang 7, 103->105)",
  !!stageL3 && stageL3.steps.length === 146 &&
  JSON.stringify(stageL3.steps.slice().sort()) === JSON.stringify(oldStepsL3.concat(["w4", "w5", "s8", "s9", "b3"], ["g43", "g44", "g45", "g46", "g47", "g48", "g49", "g50", "g51", "g52", "g53", "g54", "g55", "g56", "g57", "g58", "g59", "g60", "g61", "g62", "g63", "g64", "g65", "g66", "g67", "g68", "g69", "g70", "g71", "g245", "g246", "g247", "g248", "g249", "g250", "g251", "g252", "g253", "g254", "g255", "g256", "g257", "g258", "g259", "g260", "g261", "g262"], ["o16", "o17", "o18", "o19"], ["r80", "s16", "o32"], ["v341", "v342", "v343", "v344", "v345", "v346", "v347", "v348", "v349", "v350", "v351", "v352", "v353", "v354", "v355", "v356", "v357", "v358", "v359", "v360", "v361", "v362", "v363", "v364", "v365", "v366", "v367", "v368", "v369", "v370", "v371", "v372", "v373", "v374"], ["v429", "v430", "v431", "v432", "v433", "v434"], ["v461"]).slice().sort()) &&
  stageL3.steps.slice(-2).join(",") === "k4,m1" && stageL3.steps[0][0] === "v" && mrL3 <= 10,
  stageL3 && (stageL3.steps.length + " buoc, maxRun=" + mrL3));
const lim = { v: VOCAB.length, g: GRAM.length, l: LIS.length, r: READ.length, k: CHK.length };
check("T17 Moi step id cua chang Cap 3 deu resolve duoc",
  !!stageL3 && stageL3.steps.every(id => { if (id[0] === "m") return ["m1", "m2", "m3", "m4"].indexOf(id) >= 0; if (id[0] === "w") return +id.slice(1) >= 0 && +id.slice(1) <= 11; if (id[0] === "s") return +id.slice(1) >= 0 && +id.slice(1) <= 19; /* SUA 29/11 v266 W6: bai Noi TP s0-s19 */ if (id[0] === "b") return +id.slice(1) >= 0 && +id.slice(1) <= 6; /* SUA v172 F4: buoc bien am b0-b6 */ if (id[0] === "o") return +id.slice(1) >= 0 && +id.slice(1) <= 35; /* SUA 29/11 v266 W6: buoc nhap vai o0-o35 */ /* SUA 29/11 v266 W5: buoc nhap vai o0-o31 */ const n = +id.slice(1); return n >= 0 && n < lim[id[0]]; }),
  stageL3 && stageL3.steps.filter(id => !(id[0] === "m" ? ["m1", "m2", "m3", "m4"].indexOf(id) >= 0 : id[0] === "w" ? (+id.slice(1) >= 0 && +id.slice(1) <= 11) : (id[0] === "s" ? (+id.slice(1) >= 0 && +id.slice(1) <= 19) : (id[0] === "b" ? (+id.slice(1) >= 0 && +id.slice(1) <= 6) : (id[0] === "o" ? (+id.slice(1) >= 0 && +id.slice(1) <= 35) : (+id.slice(1) >= 0 && +id.slice(1) < lim[id[0]])))))).join(","));
check("T18 Stage cua chang Cap 3 = 4 (chi so trong TP_STAGES)",
  STG.length === 8 && STG[4] === stageL3, "STG.length=" + STG.length);
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const block = fs.readFileSync(BASE + "/ielts-push-check/expand16/topik_L3.js", "utf8");
check("T19 ID video cam = 0 trong file khoi", BANNED.every(id => block.indexOf(id) < 0),
  BANNED.filter(id => block.indexOf(id) >= 0).join(","));
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
