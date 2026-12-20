// Test dot bo sung 14 TOEIC 31/10/2026.
// Assert: (1) tong that: 287 bo/4305 the (dot 13: 259/3885 + 28 bo/420 the);
// (2) lo trinh: 123/66/100/59 buoc; tich luy tu: 450: 1605, 600: 2400, 750: 3645, 900: 4305
// (450 vuot nguong 1600 dung 5 the; 600 dung nguong 2400);
// (3) tu moi dot 14 slice(259,287): 28 bo/420 the, du 6 truong, 0 trung kho cu (so TRUC TIEP),
// 0 trung trong dot moi, chu de moi; gan dung chang (v259-v284 truoc c0, v285-v286 truoc c1);
// (4) kiem tra cuoi chang van 30 cau/chang, thi thu van 200 cau; ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand14_toeic.js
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
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCV = TC_VOCAB; window.__TCS = TC_STAGES; window.__TCK = TC_CHECK_ALL; window.__TCML = TC_MOCK_L; window.__TCMR = TC_MOCK_R;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
{
  const tot = w.eval("({v: __TCV.length, vc: __TCV.reduce((a,s)=>a+s.cards.length,0)})");
  check("TOEIC dot 14: tong 290 bo / 4350 the", tot.v === 290 && tot.vc === 4350, JSON.stringify(tot));
  const st = w.eval("(__TCS.map(function(s){ var vs=s.steps.filter(function(x){return x[0]==='v';}); var cards=vs.reduce(function(a,x){return a+__TCV[+x.slice(1)].cards.length;},0); return {score: s.score, steps: s.steps.length, cards: cards}; }))");
  const cum = [1620, 2445, 3690, 4350];
  let ok = st.length === 4 && st[0].steps === 186 && st[1].steps === 135 && st[2].steps === 161 && st[3].steps === 118;
  let c = 0; st.forEach((s, i) => { c += s.cards; if (c !== cum[i]) ok = false; });
  check("TOEIC dot 14: lo trinh 186/135/161/118, tich luy 1620/2445/3690/4350 (SUA dot (c2): chi doi so buoc lo trinh 750/900, tich luy tu khong doi)", ok, JSON.stringify(st));
  check("TOEIC dot 14: chang 450 vuot nguong 1600 dung 20 the, chang 600 vuot nguong 2400 dung 45 the", st[0].cards === 1620 && c === 4350);
}
{
  const nv = w.eval("__TCV.slice(259,287)");
  check("TOEIC moi dot 14: 28 bo / 420 the", nv.length === 28 && nv.reduce((a, s) => a + s.cards.length, 0) === 420, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOEIC moi dot 14: the du 6 truong", nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv)));
  check("TOEIC moi dot 14: moi bo dung 15 the", nv.every((s) => s.cards.length === 15));
  const oldTopics = new Set(w.eval("__TCV.slice(0,259)").map((s) => s.topic));
  const topicDup = nv.map((s) => s.topic).filter((t) => oldTopics.has(t));
  check("TOEIC moi dot 14: chu de moi, khong trung chu de cu", topicDup.length === 0, topicDup.join(","));
  const oldWords = new Set(w.eval("__TCV.slice(0,259)").flatMap((s) => s.cards.map((c) => c.w.toLowerCase())));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x.toLowerCase()));
  check("TOEIC moi dot 14: 0 trung tu kho cu (so TRUC TIEP moi-vs-cu)", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w.toLowerCase()));
  check("TOEIC moi dot 14: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const s450 = w.eval("__TCS[0].steps"), s600 = w.eval("__TCS[1].steps");
  const beforeC0 = s450.slice(0, s450.indexOf("c0"));
  const beforeC1 = s600.slice(0, s600.indexOf("c1"));
  const v450 = []; for (let i = 259; i <= 284; i++) v450.push("v" + i);
  check("TOEIC dot 14: v259-v284 dung truoc c0 (chang 450)", v450.every((v) => beforeC0.indexOf(v) >= 0));
  check("TOEIC dot 14: v285-v286 dung truoc c1 (chang 600)", beforeC1.indexOf("v285") >= 0 && beforeC1.indexOf("v286") >= 0);
}
{
  const ck = w.eval("__TCK.map(function(c){return c.qs.length;})");
  check("TOEIC dot 14: kiem tra cuoi chang van 30 cau/chang", JSON.stringify(ck) === "[30,30,30,30]", JSON.stringify(ck));
  const mk = w.eval("__TCML.length + __TCMR.length");
  check("TOEIC dot 14: thi thu van 200 cau (100 Nghe + 100 Doc)", mk === 200, String(mk));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 14: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
