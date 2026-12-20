// Test dot bo sung 8 TOPIK 30/10/2026.
// Dot 8 KHONG boi TOPIK (cap 1 va 2 da dat 80% theo moc tren) — assert TOPIK KHONG DOI:
// tong that van 120 bo/1800 the, lo trinh 6+72+71+39=188 buoc, khong co khoi
// TP_VOCAB_EXPAND11 trong content-new.js; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand8_topik.js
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
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpMockTests: [] });
{
  const d = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), st: TP_STAGES.map((s)=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("TOPIK dot 12: SUA 31/10 dot expand16 — 319 bo / 4785 the", d.v === 319 && d.vc === 4785, JSON.stringify(d));
  check("TOPIK dot 12: SUA 31/10 dot expand16 — lo trinh 6+80+79+41+48+54+105+104=517 (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) buoc (SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41)", d.st === "6,80,79,41,48,54,105,104" && d.tot === 517, JSON.stringify(d));
}
{
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOPIK dot 12: khong co khoi TP_VOCAB_EXPAND11", !cnt.includes("TP_VOCAB_EXPAND11"));
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  check("TOPIK dot 12: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
