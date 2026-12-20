// Test dot bo sung 15 VIEC 2 IELTS Band 0 31/10/2026.
// Assert: kiem tra cuoi chuong Band 0 15 -> 30 cau (Ngu phap 10 + Doc 10 + Nghe dai 10);
// noi dung moi: 2 tram ngu phap Band 0 (5 quiz/tram) + 1 bai Nghe dai Band 0 (5 cau),
// nam o slice cuoi (grammar slice(109,111), listeningPlus slice(73,74) — truoc va:
// grammar 109 tram, listeningPlus 73 bai); du truong, dap an hop le, why khong rong;
// 0 trung TRUC TIEP moi-vs-cu (cau hoi ngu phap/nghe dai moi vs toan bo kho cu +
// tram RB_NEW_GRAMMAR Band 0; topic/text Nghe dai moi vs kho cu); kho cu giu nguyen
// so luong; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand15_ielts_b0.js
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
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__C = CONTENT; window.__RB = RB_NEW_GRAMMAR;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const norm = (s) => String(s || "").trim().toLowerCase();
{
  const ct = w.eval("chapterTestQuestions('Band 0').map(function(p){return {name: p.name, n: p.qs.length};})");
  const tot = ct.reduce((a, p) => a + p.n, 0);
  check("Band 0: kiem tra cuoi chuong 3 phan Ngu phap 10 + Doc 10 + Nghe dai 10 = 30 cau",
    JSON.stringify(ct) === JSON.stringify([{ name: "Ngữ pháp", n: 10 }, { name: "Đọc", n: 10 }, { name: "Nghe dài", n: 10 }]) && tot === 30,
    JSON.stringify(ct));
}
{
  const g = w.eval("__C.grammar.slice(109,111)");
  check("Moi dot 15 v2: 2 tram ngu phap Band 0 o slice(109,111), tong grammar 109 -> 111",
    g.length === 2 && w.eval("__C.grammar.length") === 111, g.length + "/" + w.eval("__C.grammar.length"));
  check("Moi dot 15 v2: moi tram 5 quiz, tong 10 cau, level Band 0",
    g.every((s) => s.level === "Band 0" && (s.quiz || []).length === 5) &&
    g.reduce((a, s) => a + s.quiz.length, 0) === 10, JSON.stringify(g.map((s) => [s.level, (s.quiz || []).length])));
  check("Moi dot 15 v2: tram du truong fam/hook/name/explain/examples/tip/model/modelVi/quiz",
    g.every((s) => s.fam && s.hook && s.name && s.explain && s.examples && s.examples.length && s.tip && s.model && s.modelVi && s.quiz));
  const qs = g.flatMap((s) => s.quiz);
  check("Moi dot 15 v2: quiz du truong q/o/a/why, a trong khoang o, why khong rong",
    qs.every((q) => q.q && q.o && q.o.length >= 2 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why && q.why.trim()));
  check("Moi dot 15 v2: ten tram moi phan biet tram RB Band 0",
    g.every((s) => ["Tôi là... (I am...)", "Đây là... (This is...)", "Tôi tên là... (My name is...)"].indexOf(s.name) < 0),
    g.map((s) => s.name).join(" | "));
}
{
  const lp = w.eval("__C.listeningPlus.slice(73,74)");
  check("Moi dot 15 v2: 1 bai Nghe dai Band 0 o slice(73,74), tong listeningPlus 73 -> 74",
    lp.length === 1 && w.eval("__C.listeningPlus.length") === 130 /* SUA 31/10 dot expand18: tong LP 74 -> 130 (+56 bai moi) */, lp.length + "/" + w.eval("__C.listeningPlus.length"));
  const b = lp[0];
  check("Moi dot 15 v2: bai Nghe dai Section 1 / Band 0 / topic+text khong rong",
    b.section === "Section 1" && b.band === "Band 0" && b.topic && b.text && b.text.length > 50,
    b.section + "/" + b.band + "/" + b.topic);
  check("Moi dot 15 v2: bai Nghe dai dung 5 cau hoi, tron MC/TF/COMP",
    (b.questions || []).length === 5 &&
    b.questions.filter((q) => q.type === "MC").length === 3 &&
    b.questions.filter((q) => q.type === "TF").length === 1 &&
    b.questions.filter((q) => q.type === "COMP").length === 1,
    (b.questions || []).map((q) => q.type).join(","));
  check("Moi dot 15 v2: cau Nghe dai du truong, dap an hop le, why khong rong",
    b.questions.every((q) => q.q && q.why && q.why.trim() &&
      (q.type === "COMP" ? (q.answer !== undefined && String(q.answer).trim() !== "")
        : (q.o && q.o.length >= 2 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length))));
}
{
  const oldGQ = new Set(w.eval("__C.grammar.slice(0,109)").flatMap((s) => (s.quiz || []).map((q) => norm(q.q))));
  const oldLQ = new Set(w.eval("__C.listeningPlus.slice(0,73)").flatMap((s) => (s.questions || []).map((q) => norm(q.q))));
  const oldLT = new Set(w.eval("__C.listeningPlus.slice(0,73)").map((s) => s.topic));
  const oldLX = new Set(w.eval("__C.listeningPlus.slice(0,73)").map((s) => s.text));
  const rbQ = new Set(w.eval("__RB").flatMap((s) => (s.quiz || []).map((q) => norm(q.q))));
  const newGQ = w.eval("__C.grammar.slice(109,111)").flatMap((s) => s.quiz.map((q) => norm(q.q)));
  const newL = w.eval("__C.listeningPlus.slice(73,74)")[0];
  const newLQ = newL.questions.map((q) => norm(q.q));
  check("Moi dot 15 v2: 0 trung cau hoi ngu phap moi-vs-cu (so TRUC TIEP)",
    newGQ.filter((q) => oldGQ.has(q)).length === 0, newGQ.filter((q) => oldGQ.has(q)).join(","));
  check("Moi dot 15 v2: 0 trung cau hoi ngu phap moi-vs-tram RB Band 0",
    newGQ.filter((q) => rbQ.has(q)).length === 0, newGQ.filter((q) => rbQ.has(q)).join(","));
  check("Moi dot 15 v2: 0 trung cau hoi Nghe dai moi-vs-cu (so TRUC TIEP)",
    newLQ.filter((q) => oldLQ.has(q)).length === 0, newLQ.filter((q) => oldLQ.has(q)).join(","));
  check("Moi dot 15 v2: topic/text Nghe dai moi khong trung kho cu",
    !oldLT.has(newL.topic) && !oldLX.has(newL.text), newL.topic);
  check("Moi dot 15 v2: 0 trung trong dot moi (cau hoi ngu phap + nghe dai)",
    new Set(newGQ).size === newGQ.length && new Set(newLQ).size === newLQ.length);
  check("Moi dot 15 v2: kho cu giu nguyen (grammar slice(0,109) = 109 tram, listeningPlus slice(0,73) = 73 bai)",
    w.eval("__C.grammar.slice(0,109).length") === 109 && w.eval("__C.listeningPlus.slice(0,73).length") === 73);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("Moi dot 15 v2: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
