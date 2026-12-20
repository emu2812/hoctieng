// Test dot bo sung 15 TOEIC 31/10/2026 — bai luyen theo Part (VIEC 1).
// Assert: (1) TC_LISTEN 20 -> 40 (P1:10, P2:10, P3:10, P4:10);
// TC_READ 24 -> 34 (P5:14 giu nguyen, P6:10, P7:10);
// (2) kho cu slice(0,20)/slice(0,24) giu nguyen so Part;
// (3) 30 bai moi slice(20,40)/slice(24,34): du truong, a trong khoang o (3 lua chon),
// why khong rong; P1/P2 moi 1 cau, P3/P4 moi >= 2 cau, P6/P7 moi 4 cau;
// (4) 0 trung script/passage/title/q moi-vs-cu (so TRUC TIEP) va 0 trung trong dot moi;
// (5) thi thu van 200 cau (100 Nghe + 100 Doc); ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand15_toeic.js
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCL = TC_LISTEN; window.__TCR = TC_READ; window.__TCML = TC_MOCK_L; window.__TCMR = TC_MOCK_R;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const cnt = (arr, p) => arr.filter(x => x.part === p).length;
const L = w.eval("__TCL"), R = w.eval("__TCR");
{
  check("TOEIC dot 15: TC_LISTEN tong 160 (P1:40, P2:40, P3:40, P4:40) (SUA dot (c2): +60 bai)",
    L.length === 160 && cnt(L, 1) === 40 && cnt(L, 2) === 40 && cnt(L, 3) === 40 && cnt(L, 4) === 40,
    L.length + "/" + [1, 2, 3, 4].map(p => cnt(L, p)).join("/"));
  check("TOEIC dot 15: TC_READ tong 120 (P5:40, P6:40, P7:40) (SUA dot (c2): +37 bai)",
    R.length === 120 && cnt(R, 5) === 40 && cnt(R, 6) === 40 && cnt(R, 7) === 40,
    R.length + "/" + [5, 6, 7].map(p => cnt(R, p)).join("/"));
  const oldL = L.slice(0, 20), oldR = R.slice(0, 24);
  check("TOEIC dot 15: kho cu giu nguyen (Nghe 4/6/5/5, Doc 14/5/5)",
    cnt(oldL, 1) === 4 && cnt(oldL, 2) === 6 && cnt(oldL, 3) === 5 && cnt(oldL, 4) === 5 &&
    cnt(oldR, 5) === 14 && cnt(oldR, 6) === 5 && cnt(oldR, 7) === 5);
}
const newL = L.slice(20, 40), newR = R.slice(24, 34), nw = newL.concat(newR);
{
  check("TOEIC moi dot 15: 20 bai Nghe (P1:6, P2:4, P3:5, P4:5)",
    newL.length === 20 && cnt(newL, 1) === 6 && cnt(newL, 2) === 4 && cnt(newL, 3) === 5 && cnt(newL, 4) === 5);
  check("TOEIC moi dot 15: 10 bai Doc (P6:5, P7:5)",
    newR.length === 10 && cnt(newR, 6) === 5 && cnt(newR, 7) === 5);
  check("TOEIC moi dot 15: Nghe du script, Doc du passage, co title",
    nw.every(x => x.title && x.qs && x.qs.length && (x.part <= 4 ? !!x.script : !!x.passage)));
  check("TOEIC moi dot 15: P1/P2 moi 1 cau, P3/P4 moi >= 2 cau, P6/P7 moi 4 cau",
    newL.filter(x => x.part === 1 || x.part === 2).every(x => x.qs.length === 1) &&
    newL.filter(x => x.part === 3 || x.part === 4).every(x => x.qs.length >= 2) &&
    newR.every(x => x.qs.length === 4));
  check("TOEIC moi dot 15: dap an hop le (3 lua chon, a trong khoang), why khong rong",
    nw.every(x => x.qs.every(q => q.q && q.o && q.o.length === 3 && Number.isInteger(q.a) && q.a >= 0 && q.a <= 2 && q.why)));
}
{
  const norm = s => (s || "").toLowerCase().replace(/\s+/g, " ").trim();
  const oldTexts = new Set(), oldTitles = new Set(), oldQs = new Set();
  L.slice(0, 20).concat(R.slice(0, 24)).forEach(x => {
    oldTexts.add(norm(x.script || x.passage)); oldTitles.add(norm(x.title));
    x.qs.forEach(q => oldQs.add(norm(q.q)));
  });
  const dup = [];
  nw.forEach(x => {
    if (oldTexts.has(norm(x.script || x.passage))) dup.push("TEXT:" + x.title);
    if (oldTitles.has(norm(x.title))) dup.push("TITLE:" + x.title);
    x.qs.forEach(q => { if (oldQs.has(norm(q.q))) dup.push("Q:" + x.title + " :: " + q.q); });
  });
  check("TOEIC moi dot 15: 0 trung script/passage/title/q voi kho cu (so TRUC TIEP)", dup.length === 0, dup.join(" | "));
  const texts = nw.map(x => norm(x.script || x.passage)), titles = nw.map(x => norm(x.title)),
    qs = nw.flatMap(x => x.qs.map(q => norm(q.q)));
  check("TOEIC moi dot 15: 0 trung trong dot moi",
    new Set(texts).size === texts.length && new Set(titles).size === titles.length && new Set(qs).size === qs.length);
}
{
  const mk = w.eval("__TCML.length + __TCMR.length");
  check("TOEIC dot 15: thi thu van 200 cau (100 Nghe + 100 Doc)", mk === 200, String(mk));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt2 = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 15: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt2.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
