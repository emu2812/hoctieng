// Test dot bo sung 6 TOEIC 30/10/2026.
// Assert: (1) tong that: 287 bo/4305 the, lo trinh 123+66+100+59=348 buoc;
// (2) tu moi dot 6 slice(79): 30 bo/450 the (450: v79-v90, 600: v91-v98,
// 750: v99-v104, 900: v105-v108), du 6 truong, col chua dung cum goc, 0 trung kho cu,
// 0 trung trong dot moi, buoc chay duoc qua tcStepMeta, nam dung chang truoc
// nut kiem tra; (3) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand6_toeic.js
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
const w = loadWindow({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] });
{
  const d = w.eval("({v: TC_VOCAB.length, vc: TC_VOCAB.reduce((a,s)=>a+s.cards.length,0), st: TC_STAGES.map((s)=>s.steps.length).join(','), tot: TC_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("TOEIC dot 6: 290 bo / 4350 the", d.v === 290 && d.vc === 4350, JSON.stringify(d));
  check("TOEIC dot 6: lo trinh 186+135+161+118=600 buoc (SUA 31/10 dot 18: noi 10 tram ngu phap + 30 bai luyen vao lo trinh, sua level 7 tram; truoc dot 18: 123+66+100+59=348)", d.st === "186,135,161,118" && d.tot === 600, JSON.stringify(d));
}
{
  const nv = w.eval("TC_VOCAB.slice(79,109)");
  check("TOEIC moi dot 6: 30 bo / 450 the", nv.length === 30 && nv.reduce((a, s) => a + s.cards.length, 0) === 450, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOEIC moi dot 6: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("TOEIC moi dot 6: col chua dung cum goc", nv.every((s) => s.cards.every((c) => c.col.includes(c.w))));
  const oldWords = new Set(w.eval("TC_VOCAB.slice(0,79)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("TOEIC moi dot 6: 0 trung tu kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("TOEIC moi dot 6: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const metas = w.eval("Array.from({length:30},function(_,k){return tcStepMeta('v'+(79+k));})");
  check("TOEIC moi dot 6: buoc v79-v108 chay duoc qua tcStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
  const s450 = w.eval("TC_STAGES[0].steps"), s600 = w.eval("TC_STAGES[1].steps"), s750 = w.eval("TC_STAGES[2].steps"), s900 = w.eval("TC_STAGES[3].steps");
  const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => "v" + (a + k));
  check("TOEIC moi dot 6: v79-v90 o chang 450 truoc c0", rng(79, 90).every(v => s450.includes(v)) && s450.indexOf("v79") < s450.indexOf("c0"));
  check("TOEIC moi dot 6: v91-v98 o chang 600 truoc c1", rng(91, 98).every(v => s600.includes(v)) && s600.indexOf("v91") < s600.indexOf("c1"));
  check("TOEIC moi dot 6: v99-v104 o chang 750 truoc c2", rng(99, 104).every(v => s750.includes(v)) && s750.indexOf("v99") < s750.indexOf("c2"));
  check("TOEIC moi dot 6: v105-v108 o chang 900 truoc c3", rng(105, 108).every(v => s900.includes(v)) && s900.indexOf("v105") < s900.indexOf("c3"));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 6: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
