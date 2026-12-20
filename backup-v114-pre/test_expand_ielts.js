// Test dot mo rong IELTS 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: tu 163 bo/3292 the, ngu phap 109 tram/954 cau,
// doc 143 bai/718 cau, listeningPlus 73 bai, drills 86, readingMock 21 bai/280 cau;
// (2) phan moi (slice tu chi so cu) du truong, dap an trong khoang, giai thich
// day du, tu moi 0 trung kho cu; tram ngu phap moi co hook + vi du;
// (3) thi thu doc: 4 moc that (4.5/5.5/6.5/7.5) deu 40 cau dung band, khong thay
// the; Nghe 40 cau; (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_ielts.js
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
const C = w.__TEST_CONTENT;
{
  const d = { v: C.vocab.length, vc: C.vocab.reduce((a, s) => a + s.cards.length, 0), g: C.grammar.length, gq: C.grammar.reduce((a, x) => a + x.quiz.length, 0), r: C.reading.length, rq: C.reading.reduce((a, x) => a + x.questions.length, 0), lp: C.listeningPlus.length, dr: C.writingDrills.length, rm: C.readingMock.length, rmq: C.readingMock.reduce((a, x) => a + x.questions.length, 0) };
  check("IELTS sau va: tu 323 bo / 6492 the (SUA 31/10 dot expand13: +43 bo band 7,0; truoc do dot expand12: 260/5232)", d.v === 323 && d.vc === 6492, JSON.stringify(d));
  check("IELTS sau va: ngu phap 111 tram / 964 cau (SUA 31/10 dot expand15: +2 tram Band 0)", d.g === 111 && d.gq === 964, JSON.stringify(d));
  check("IELTS sau va: doc 169 bai / 848 cau (SUA 31/10 dot expand15: +18 bai band 2,0-4,5; SUA 31/10 dot expand19: +8 bai Band 0)", d.r === 169 && d.rq === 848, JSON.stringify(d));
  check("IELTS sau va: listeningPlus 130, drills 86 (SUA 31/10 dot expand15: +1 bai Nghe dai Band 0; SUA 31/10 dot expand18: +56 bai Nghe dai)", d.lp === 130 && d.dr === 86, JSON.stringify(d));
  check("IELTS sau va: readingMock 21 bai / 280 cau", d.rm === 21 && d.rmq === 280, JSON.stringify(d));
}
{
  /* SUA 30/10 dot expand2: gioi han slice 143-163 (phan dot mo rong cu); 6 bo moi nam o 163-168, ghim o test_expand2_ielts. */
  const nv = C.vocab.slice(143, 163);
  check("IELTS moi: 20 bo / 400 the", nv.length === 20 && nv.reduce((a, s) => a + s.cards.length, 0) === 400, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  const fieldsOk = nv.every((s) => s.cards.every((c) => c.w && c.ipa && c.vi && c.col && c.ex && c.exv));
  check("IELTS moi: the du 6 truong", fieldsOk);
  const oldWords = new Set(C.vocab.slice(0, 143).flatMap((s) => s.cards.map((c) => c.w)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x));
  check("IELTS moi: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w));
  check("IELTS moi: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const g = C.grammar.slice(99, 109); // SUA 31/10 dot expand15: gioi han batch cu (2 tram moi nam o 109-110)
  check("IELTS moi: 10 tram x 6 cau", g.length === 10 && g.every((x) => x.quiz.length === 6), g.map((x) => x.quiz.length).join(","));
  check("IELTS moi: tram co hook + vi du", g.every((x) => x.hook && x.examples && x.examples.length >= 3), g.map((x) => (x.hook ? 1 : 0) + "/" + (x.examples || []).length).join(","));
  const gOk = g.every((x) => x.quiz.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("IELTS moi: dap an ngu phap trong khoang + giai thich", gOk);
  const r = C.reading.slice(123, 143); // SUA 31/10 dot expand15: gioi han batch cu (18 bai moi nam o 143-160)
  check("IELTS moi: 20 bai Doc / 100 cau", r.length === 20 && r.reduce((a, x) => a + x.questions.length, 0) === 100, String(r.reduce((a, x) => a + x.questions.length, 0)));
  const rOk = r.every((x) => x.questions.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("IELTS moi: dap an Doc trong khoang + giai thich", rOk);
  const lp = C.listeningPlus.slice(63, 73); // SUA 31/10 dot expand15: gioi han batch cu (1 bai moi nam o 73)
  check("IELTS moi: 10 bai Nghe / 40 cau", lp.length === 10 && lp.reduce((a, x) => a + x.questions.length, 0) === 40, lp.length + "/" + lp.reduce((a, x) => a + x.questions.length, 0));
  const dr = C.writingDrills.slice(66);
  check("IELTS moi: 20 drills du truong", dr.length === 20 && dr.every((x) => x.band && x.kind && x.title && x.prompt && x.given && x.model && x.note), String(dr.length));
  const rm = C.readingMock.slice(12);
  check("IELTS moi: 9 bai Doc thi thu / 120 cau, band 5,0 + 6,0 + 7,0", rm.length === 9 && rm.reduce((a, x) => a + x.questions.length, 0) === 120 && rm.filter((x) => x.level === "Band 5,0").length === 3 && rm.filter((x) => x.level === "Band 6,0").length === 3 && rm.filter((x) => x.level === "Band 7,0").length === 3, rm.map((x) => x.level).join(","));
}
{
  // Thi thu doc: moc that cua app (dau cham) — dung band, du 40 cau, khong thay the
  const cases = [["4.5", "4.5"], ["5.5", "5.5"], ["6.5", "6.5"], ["7.5", "7.5"]];
  for (const [ms, band] of cases) {
    const run = w.eval("buildMockRun('" + ms + "')");
    const bandsOk = run.readBands.every((b) => Math.abs(b - parseFloat(ms)) < 0.01);
    check("Thi thu moc " + ms + ": Doc 40 cau dung band " + band + ", khong thay the", run.read.n === 40 && bandsOk && run.substituted === false, "n=" + run.read.n + " bands=" + run.readBands.join(",") + " subst=" + run.substituted);
    check("Thi thu moc " + ms + ": Nghe 40 cau", run.listen.n === 40, "n=" + run.listen.n);
  }
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  const found = BANNED.filter((id) => src.includes(id));
  check("ID video cam = 0", found.length === 0, found.join(","));
}
console.log("\nTONG EXPAND IELTS: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
