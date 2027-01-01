// Test dot bo sung 15 TOEIC 31/10/2026 — bai luyen theo Part (VIEC 1).
// Assert: (1) TC_LISTEN 20 -> 40 (P1:10, P2:10, P3:10, P4:10);
// TC_READ 24 -> 34 (P5:14 giu nguyen, P6:10, P7:10);
// (2) kho cu slice(0,20)/slice(0,24) giu nguyen so Part;
// (3) 30 bai moi slice(20,40)/slice(24,34): du truong, a trong khoang o (3-4 lua chon;
// SUA 28/11 v264: 5 cau chen P6 moi co 4 lua chon theo dang ETS),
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
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TCL = TC_LISTEN; window.__TCR = TC_READ; window.__TCML = TC_MOCK_L; window.__TCMR = TC_MOCK_R;");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const cnt = (arr, p) => arr.filter(x => x.part === p).length;
const L = w.eval("__TCL"), R = w.eval("__TCR");
{
  check("SUA 01/01 v335: TC_LISTEN 240->242 do F4 +2 hoi thoai Part 3 (P3 60->62); TOEIC dot 15: TC_LISTEN tong 242 (P1:60, P2:60, P3:62, P4:60) (SUA 19/12 v308: 160->240, 40->60 moi Part) (SUA dot (c2): +60 bai)",
    L.length === 242 && cnt(L, 1) === 60 && cnt(L, 2) === 60 && cnt(L, 3) === 62 && cnt(L, 4) === 60,
    L.length + "/" + [1, 2, 3, 4].map(p => cnt(L, p)).join("/"));
  check("TOEIC dot 15: TC_READ tong 241 (P5:60, P6:60, P7:121) (SUA 23/12 v315 F5c/F5c2: +47 bai P7 da van ban, P7 74->121, tong 194->241; SUA 19/12 v308: 130->194, P5/P6 40->60, P7 50->74) (SUA dot (c2): +37 bai; SUA 28/11 v264: +6 bo P7 da van ban; SUA 29/11 v266 W6: +4 bai Doc van hoa r126-r129, P7 46->50)",
    R.length === 241 && cnt(R, 5) === 60 && cnt(R, 6) === 60 && cnt(R, 7) === 121,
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
  check("TOEIC moi dot 15: dap an hop le (3-4 lua chon, a trong khoang), why khong rong (SUA 28/11 v264: 5 cau chen P6 co 4 lua chon theo dang ETS)",
    nw.every(x => x.qs.every(q => q.q && q.o && q.o.length >= 3 && q.o.length <= 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why)));
}
{
  const norm = s => (s || "").toLowerCase().replace(/\s+/g, " ").trim();
  /* SUA 28/11 v264: cau chen ETS "Câu nào sau đây phù hợp nhất để điền vào chỗ
     trống [n]?" la stem CHUNG cua dang bai (dung o ca kho cu idx 8,9,18,19,20
     va dot moi idx 24-28) — khong phai trung noi dung; loai stem nay khoi
     phep so trung cau hoi o ca 2 check duoi.
     SUA 20/12 v308 Dot B verifier: them stem "Which statement describes the picture?"
     — G6 L2 chuan hoa Part 1 theo format TOEIC that, stem chung cua dang bai tranh
     (6 cau Part 1 dot 15 dung chung stem nay, nhung script/title/lua chon deu khac nhau:
     script rieng 6/6, title rieng 6/6, lua chon rieng 24/24); cung logic tien le stem cloze.
     SUA 23/12 v315 W3-D: dich stem cloze sang EN "Which of the following sentences best fits blank (n)?" — stem chung cua dang bai chen cau P6 (W3-D dich 60 cau; dang cu [n] thanh (n)); loai khoi phep so trung nhu tien le v264, vi cac cau nay chi phan biet nhau bang (passage, blank). */
  const isStem = q => /^câu nào sau đây phù hợp nhất để điền vào chỗ trống \[\d+\]\?$/.test(norm(q)) || norm(q) === "which statement describes the picture?" || /^which of the following sentences best fits blank \(\d+\)\?$/.test(norm(q));
  const oldTexts = new Set(), oldTitles = new Set(), oldQs = new Set();
  L.slice(0, 20).concat(R.slice(0, 24)).forEach(x => {
    oldTexts.add(norm(x.script || x.passage)); oldTitles.add(norm(x.title));
    x.qs.forEach(q => { if (!isStem(q.q)) oldQs.add(norm(q.q)); });
  });
  const dup = [];
  nw.forEach(x => {
    if (oldTexts.has(norm(x.script || x.passage))) dup.push("TEXT:" + x.title);
    if (oldTitles.has(norm(x.title))) dup.push("TITLE:" + x.title);
    x.qs.forEach(q => { if (!isStem(q.q) && oldQs.has(norm(q.q))) dup.push("Q:" + x.title + " :: " + q.q); });
  });
  check("TOEIC moi dot 15: 0 trung script/passage/title/q voi kho cu (so TRUC TIEP)", dup.length === 0, dup.join(" | "));
  const texts = nw.map(x => norm(x.script || x.passage)), titles = nw.map(x => norm(x.title)),
    qs = nw.flatMap(x => x.qs.map(q => norm(q.q))).filter(q => !isStem(q));
  check("TOEIC moi dot 15: 0 trung trong dot moi",
    new Set(texts).size === texts.length && new Set(titles).size === titles.length && new Set(qs).size === qs.length);
}
{
  const mk = w.eval("__TCML.length + __TCMR.length");
  check("TOEIC dot 15: thi thu van 200 cau (100 Nghe + 100 Doc) (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7)", mk === 200, String(mk));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt2 = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOEIC dot 15: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt2.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
