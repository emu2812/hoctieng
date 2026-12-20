// Test dot bo sung 2 IELTS 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 169 bo/3412 the; band 7,0: 18 bo/360 the
// (cu 12 bo/240 the + moi 6 bo/120 the); (2) phan moi slice(163): 6 bo/120 the,
// du 6 truong, 0 trung kho cu, vi du chua tu khoa cua cum; (3) mock 7,5+
// du format: Nghe 40 cau + Doc 40 cau + Viet 2 task + Noi 3 part
// (duoc goi du format — phan nay khong can dong "chua du"); (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand2_ielts.js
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
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: __TEST_CONTENT.vocab.length, vc: __TEST_CONTENT.vocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("IELTS sau va dot 3: 323 bo / 6492 the (SUA 30/10 dot expand5: +10 bo band 7,0; truoc do dot expand4: 180/3632)", d.v === 323 && d.vc === 6492, JSON.stringify(d));
  const b70 = w.eval("__TEST_CONTENT.vocab.filter(function(s){return s.band==='Band 7,0';}).reduce(function(a,s){return {sets:a.sets+1,cards:a.cards+s.cards.length};},{sets:0,cards:0})");
  check("IELTS sau va dot 3: band 7,0 = 146 bo / 2920 the (SUA 02/11 dot label70: 6 bo xuong 6,0/6,5) (SUA 30/10 dot expand7: +10 bo)", b70.sets === 146 && b70.cards === 2920, JSON.stringify(b70));
}
{
  const nv = w.eval("__TEST_CONTENT.vocab.slice(163, 169)"); // SUA 30/10 dot expand3: gioi han batch dot 2 (3 bo moi nam o 169-171)
  check("IELTS moi dot 2: 6 bo / 120 the", nv.length === 6 && nv.reduce((a, s) => a + s.cards.length, 0) === 120, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("IELTS moi dot 2: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("IELTS moi dot 2: deu dung band Band 7,0 san co", nv.every((s) => s.band === "Band 7,0"));
  const oldWords = new Set(w.eval("__TEST_CONTENT.vocab.slice(0,163)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("IELTS moi dot 2: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("IELTS moi dot 2: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const core = (c) => c.w.toLowerCase().replace(/^(a|an|the) /, "").split(/\s+/).filter((x) => x.length >= 4 && !["one", "with", "from", "your"].includes(x));
  const badEx = nv.flatMap((s) => s.cards).filter((c) => !core(c).some((k) => c.ex.toLowerCase().includes(k)));
  check("IELTS moi dot 2: vi du chua tu khoa cua cum (ke ca dang chia dong tu)", badEx.length === 0, badEx.map((c) => c.w).join(","));
}
{
  const mk = w.eval("(function(){var m=buildMockRun('7.5'); return {ln:m.listen.n, rn:m.read.n, w1:!!m.write.t1, w2:!!m.write.t2, sp:m.speak.scripts.length};})()");
  check("IELTS dot 2: mock 7,5+ du format Nghe 40 + Doc 40 cau", mk.ln === 40 && mk.rn === 40, JSON.stringify(mk));
  check("IELTS dot 2: mock 7,5+ co Viet 2 task + Noi 3 part", mk.w1 && mk.w2 && mk.sp === 3, JSON.stringify(mk));
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("IELTS dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)));
}
console.log("TONG EXPAND2 IELTS: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
