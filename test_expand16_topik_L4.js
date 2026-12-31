// Test dot 16 PHAN 3 — TOPIK II Cap 4 (31/10/2026).
// CHAY DUNG SAU KHI dieu phoi vien da noi ca 4 khoi cap 3-6 vao content-new.js theo thu tu cap 3 -> 4 -> 5 -> 6.
// Neu chay truoc khi noi: test in "CHUA NOI KHOI" va thoat 2 (khong phai FAIL) — chay lai sau khi noi.
// Assert: (1) 20 bo tu moi o v140-v159, moi bo 15 the du 5 truong, 0 trung w trong cap moi va 0 trung voi cac bo cu hon (v0-v139);
// (2) 4 tram g16-g19, level "TOPIK II", moi tram 6 quiz, a trong khoang; (3) Nghe l30-l39 du 10 bai, part 1-4;
// (4) Doc r34-r43 du 10 bai, part 1-4; (5) check k5 >= 30 cau, stage = 5 (stage = chi so chang trong TP_STAGES:
// 0 Hangul, 1 Cap 1, 2 Cap 2, 3 nen tang, 4 Cap 3, 5 Cap 4); (6) chang "TOPIK II — Cap 4" o vi tri 5, 45 buoc,
// moi step id resolve duoc; (7) ID video cam = 0 trong file khoi topik_L4.js.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand16_topik_L4.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BLOCK = BASE + "/ielts-push-check/expand16/topik_L4.js";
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
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const ev = code => w.eval(code);
const lens = JSON.parse(ev("JSON.stringify({v:TP_VOCAB.length,g:TP_GRAMMAR.length,l:TP_LISTEN.length,r:TP_READ.length,c:TP_CHECK.length,s:TP_STAGES.length})"));
if (lens.v < 160 || lens.g < 20 || lens.l < 40 || lens.r < 44 || lens.c < 6 || lens.s < 6) {
  console.log("CHUA NOI KHOI: content-new.js chua du cap 4 (vocab=" + lens.v + " grammar=" + lens.g +
    " listen=" + lens.l + " read=" + lens.r + " check=" + lens.c + " stages=" + lens.s +
    ") — chay lai test nay sau khi dieu phoi vien noi ca 4 khoi cap 3-6.");
  process.exit(2);
}
const vocab = JSON.parse(ev("JSON.stringify(TP_VOCAB.slice(140,160))"));
check("L4a 20 bo tu moi o v140-v159", vocab.length === 20, vocab.length);
check("SUA 31/12 v332: tru bo [144] 16 the do +1 the 스마트 A12; L4b Moi bo 15 the (tru bo [155] 14 the — SUA 09/12 v287 F-C L14: drop 지속가능성, giu 지속 가능성 [166][10])", vocab.every((s, i) => s.cards.length === (i === 15 ? 14 : (i === 4 ? 16 : 15))), vocab.map(s => s.cards.length).join(","));
check("L4c Moi the du 5 truong w/r/vi/ex/exv, khong rong",
  vocab.every(s => s.cards.every(c => ["w", "r", "vi", "ex", "exv"].every(f => typeof c[f] === "string" && c[f].trim().length > 0))));
const dup = JSON.parse(ev(`JSON.stringify((function(){
  var nw = TP_VOCAB.slice(140,160).reduce(function(a,s){return a.concat(s.cards.map(function(c){return c.w;}));},[]);
  var old = TP_VOCAB.slice(0,140).reduce(function(a,s){return a.concat(s.cards.map(function(c){return c.w;}));},[]);
  var inNew = nw.filter(function(x,i){return nw.indexOf(x) !== i;});
  var vsOld = nw.filter(function(x){return old.indexOf(x) >= 0;});
  return {inNew:inNew, vsOld:vsOld};
})())`));
check("L4d 0 trung w trong cap moi", dup.inNew.length === 0, dup.inNew.join(","));
check("L4e 0 trung w voi cac bo cu hon (v0-v139)", dup.vsOld.length === 0, dup.vsOld.join(","));
const gram = JSON.parse(ev("JSON.stringify(TP_GRAMMAR.slice(16,20))"));
check("L4f 4 tram g16-g19, level TOPIK II", gram.length === 4 && gram.every(g => g.level === "TOPIK II"),
  gram.map(g => g.name + "|" + g.level).join("; "));
check("L4g Tram g16 Bi dong, g17 Sai khien, g18 Gia dinh, g19 Trich dan",
  /Bị động/.test(gram[0].name) && /Sai khiến/.test(gram[1].name) && /Giả định/.test(gram[2].name) && /Trích dẫn/.test(gram[3].name),
  gram.map(g => g.name).join("; "));
check("L4h Moi tram 6 quiz, a trong khoang, why day du",
  gram.every(g => g.quiz.length === 6 && g.quiz.every(q => q.o.length >= 3 && q.a >= 0 && q.a < q.o.length && q.why)));
const listen = JSON.parse(ev("JSON.stringify(TP_LISTEN.slice(30,40))"));
check("L4i Nghe l30-l39 du 10 bai", listen.length === 10, listen.length);
check("L4j Nghe chi dung part 1-4, moi bai >= 1 cau, a trong khoang",
  listen.every(x => [1, 2, 3, 4].indexOf(x.part) >= 0 && x.qs.length >= 1 && x.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why)),
  listen.map(x => x.part).join(","));
const read = JSON.parse(ev("JSON.stringify(TP_READ.slice(34,44))"));
check("L4k Doc r34-r43 du 10 bai", read.length === 10, read.length);
check("L4l Doc chi dung part 1-4, moi bai >= 1 cau, a trong khoang",
  read.every(x => [1, 2, 3, 4].indexOf(x.part) >= 0 && x.qs.length >= 1 && x.qs.every(q => q.a >= 0 && q.a < q.o.length && q.why)),
  read.map(x => x.part).join(","));
const chk = JSON.parse(ev("JSON.stringify({stage:TP_CHECK[5].stage,title:TP_CHECK[5].title,n:TP_CHECK[5].qs.length,ok:TP_CHECK[5].qs.every(function(q){return q.a>=0&&q.a<q.o.length&&q.why;})})"));
check("L4m Check k5 >= 30 cau", chk.n >= 30, chk.n);
check("L4n Check k5 stage = 5, title dung", chk.stage === 5 && chk.title === "Kiểm tra cuối Cấp 4", chk.stage + "|" + chk.title);
check("L4o Check k5 a trong khoang, why day du", chk.ok === true);
const stage = JSON.parse(ev("JSON.stringify({idx:TP_STAGES.findIndex(function(s){return s.title==='TOPIK II — Cấp 4';}),at5:TP_STAGES[5]&&TP_STAGES[5].title,steps:TP_STAGES[5]?TP_STAGES[5].steps:null})"));
check("L4p Chang Cap 4 o vi tri 5 trong TP_STAGES", stage.idx === 5 && stage.at5 === "TOPIK II — Cấp 4", "idx=" + stage.idx);
const expectSteps = [];
for (let i = 140; i <= 159; i++) expectSteps.push("v" + i);
["g16", "g17", "g18", "g19"].forEach(s => expectSteps.push(s));
for (let i = 30; i <= 39; i++) expectSteps.push("l" + i);
for (let i = 34; i <= 43; i++) expectSteps.push("r" + i);
expectSteps.push("k5");
expectSteps.push("m2");
/* SUA 01/11 dot dan-xen: thu tu chang khong con don theo loai v/g/l/r/k/m ma
   dan xen; giu nguyen tap buoc, k5 roi m2 o cuoi, bat dau bang tu vung. */
const mrL4 = (function (steps) { let best = 0, run = 0, prev = null; steps.forEach(function (id) { const k = id[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; }); return best; })(stage.steps || []);
check("SUA 27/12 v321: Chang Cap 4 168->174 do +6 bo NIKL B (v435-v440); L4q Chang Cap 4 co 174 buoc; SUA 19/12 v308: 116->168 (+52 buoc v375-v426, A2), tap buoc cu + 6 bo tu dot 14 + w6/w7 + s10/s11 + b4 + o20-o23 + r70/r71 + l70 + 49 g-step v263 + r81/s17/o33 van hoa, k5 roi m2 o cuoi, dan xen (SUA 01/11 dot dan-xen; SUA 01/11 dot noi-dung-giai-tri: +m2 mock rieng, dung SAU k5; SUA 02/11 dot 14: +v200-v205, +w6/w7 Viet cap 4; SUA v136: +s10,s11 bai Noi truoc k5; SUA v172 F4: +b4 buoc bien am; SUA 27/11 v263: +49 g-step TP, 57->106; SUA 29/11 v266 W5: +4 o-step, +2 r-step, +1 l-step, 106->113; SUA 29/11 v266 W6: +o34 role van hoa, 116->114; SUA 29/11 v268 L16: phan bo lai van hoa, chang 5 chi con o34; SUA 03/12 v275: gom van hoa 3/chang, bo ba r81/s17/o33 ve chang 5, o34 sang chang 6, 114->116)",
  stage.steps && stage.steps.length === 174 &&
  JSON.stringify(stage.steps.slice().sort()) === JSON.stringify(expectSteps.concat(["v200", "v201", "v202", "v203", "v204", "v205", "w6", "w7", "s10", "s11", "b4"], ["g72", "g73", "g74", "g75", "g76", "g77", "g78", "g79", "g80", "g81", "g82", "g83", "g84", "g85", "g86", "g90", "g92", "g93", "g94", "g96", "g97", "g98", "g99", "g102", "g103", "g104", "g105", "g108", "g109", "g263", "g264", "g265", "g266", "g267", "g268", "g269", "g270", "g271", "g272", "g273", "g274", "g275", "g276", "g277", "g278", "g279", "g280", "g281", "g282"], ["o20", "o21", "o22", "o23", "r70", "r71", "l70", "r81", "s17", "o33"], ["v375", "v376", "v377", "v378", "v379", "v380", "v381", "v382", "v383", "v384", "v385", "v386", "v387", "v388", "v389", "v390", "v391", "v392", "v393", "v394", "v395", "v396", "v397", "v398", "v399", "v400", "v401", "v402", "v403", "v404", "v405", "v406", "v407", "v408", "v409", "v410", "v411", "v412", "v413", "v414", "v415", "v416", "v417", "v418", "v419", "v420", "v421", "v422", "v423", "v424", "v425", "v426"], ["v435", "v436", "v437", "v438", "v439", "v440"]).slice().sort()) &&
  stage.steps.slice(-2).join(",") === "k5,m2" && stage.steps[0][0] === "v" && mrL4 <= 10,
  stage.steps ? stage.steps.length + " buoc, maxRun=" + mrL4 : "khong co chang");
const resolved = ev(`JSON.stringify(TP_STAGES[5].steps.map(function(id){
  var k = id[0], n = parseInt(id.slice(1), 10);
  if (k === "v") return !!TP_VOCAB[n]; if (k === "g") return !!TP_GRAMMAR[n];
  if (k === "l") return !!TP_LISTEN[n]; if (k === "r") return !!TP_READ[n];
  if (k === "k") return !!TP_CHECK[n]; if (k === "m") return id === "m1" || id === "m2" || id === "m3" || id === "m4"; if (k === "w") return n >= 0 && n <= 11; if (k === "s") return !!TP_SPEAK[n]; if (k === "b") return n >= 0 && n <= 6; /* SUA v172 F4: buoc bien am b0-b6 */ if (k === "o") return n >= 0 && n <= 35; /* SUA 29/11 v266 W5: buoc nhap vai o0-o31; SUA 29/11 v266 W6: o0-o35 */ return false;
}))`);
check("L4r Moi step id cua chang Cap 4 resolve duoc", JSON.parse(resolved).every(Boolean));
const blockSrc = fs.readFileSync(BLOCK, "utf8");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
check("L4s ID video cam = 0 trong file khoi", BANNED.every(id => blockSrc.indexOf(id) < 0));
check("L4t File khoi co du 6 var EXPAND16_L4 va 6 dong push",
  ["TP_VOCAB_EXPAND16_L4", "TP_GRAMMAR_EXPAND16_L4", "TP_LISTEN_EXPAND16_L4", "TP_READ_EXPAND16_L4", "TP_CHECK_EXPAND16_L4", "TP_STAGE_EXPAND16_L4"].every(n => blockSrc.indexOf("var " + n) >= 0) &&
  blockSrc.indexOf("TP_VOCAB.push.apply") >= 0 && blockSrc.indexOf("TP_GRAMMAR.push.apply") >= 0 &&
  blockSrc.indexOf("TP_LISTEN.push.apply") >= 0 && blockSrc.indexOf("TP_READ.push.apply") >= 0 &&
  blockSrc.indexOf("TP_CHECK.push(") >= 0 && blockSrc.indexOf("TP_STAGES.push(") >= 0);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
