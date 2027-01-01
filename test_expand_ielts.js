// Test dot mo rong IELTS 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: tu 163 bo/3292 the, ngu phap 109 tram/954 cau,
// doc 143 bai/718 cau, listeningPlus 73 bai, drills 86, readingMock 21 bai/304 cau (SUA 16/11 v207: +20 cau Not Given; SUA 16/11 v208: +4 cau YNNG Yes);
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
const C = w.__TEST_CONTENT;
{
  const d = { v: C.vocab.length, vc: C.vocab.reduce((a, s) => a + s.cards.length, 0), g: C.grammar.length, gq: C.grammar.reduce((a, x) => a + x.quiz.length, 0), r: C.reading.length, rq: C.reading.reduce((a, x) => a + x.questions.length, 0), lp: C.listeningPlus.length, dr: C.writingDrills.length, rm: C.readingMock.length, rmq: C.readingMock.reduce((a, x) => a + x.questions.length, 0) };
  check("SUA 01/01 v335: 574->575, 13806->13821 do +1 bo/+15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; IELTS sau va: tu 574 bo / 13798 the (SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4 'a rising sea level'; SUA 31/10 dot expand13: +43 bo band 7,0; truoc do dot expand12: 260/5232; SUA 17/11 v213: +6 bo Band 0, 2 -> 8 bo; +120 the; SUA 20/11 v225: +48 bo/950 the EN C2 moi; SUA 28/11 v266 E11: +190 the; SUA 03/12 v276: +44 bo/903 the EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 05/12 v284: 8579->8590 (+11 the: set 371 +1, set 421 +10); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 (v285-012/EN-NEW-03); SUA 15/12 v303: +1 bo phu idx 422 (20 the), 422/8532->423/8552 (nhap); SUA 19/12 v308: 423/8552->574/13783 (Đợt A +151 bộ/+5.231 thẻ từ lõi EN CEFR-J; SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7))", d.v === 575 && d.vc === 13821, JSON.stringify(d));
  check("IELTS sau va: ngu phap 161 tram / 1386 cau (SUA 31/10 dot expand15: +2 tram Band 0; SUA 15/11 v193: +23 tram; SUA 16/11 v203: +14 tram register; SUA 17/11 v213: +1 tram; SUA 20/11 v225: +12 tram ngu phap EN C2 moi)", d.g === 161 && d.gq === 1386, JSON.stringify(d));
  check("IELTS sau va: doc 204 bai / 1024 cau (SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 191/962->194/974; SUA 29/11 v266 W6: +4 bai Doc van hoa, 182->186; SUA 28/11 v266 E16: +13 bai; SUA 31/10 dot expand15: +18 bai band 2,0-4,5; SUA 31/10 dot expand19: +8 bai Band 0; SUA 05/12 v284: doc 186->187 bai, 916->946 cau do +1 bai Doc moi v284 'The Culture of Debate' Band 7,0); SUA 06/12 v285: 187->191 bai, 946->962 cau do +4 bai Doc van hoa v285-012; SUA 19/12 v308: 194/974->204/1024 (+10 bài Đọc C2)", d.r === 204 && d.rq === 1024, JSON.stringify(d));
  check("IELTS sau va: listeningPlus 174, drills 94 (SUA 28/11 v266 E02: +8 bo completion; SUA 28/11 v265: +6 bo labelling; SUA 31/10 dot expand15: +1 bai Nghe dai Band 0; SUA 31/10 dot expand18: +56 bai Nghe dai; SUA 05/12 v282: LP 146->156 do V5+L4 +2 bo diagram + L1 +8 bo S1; SUA 05/12 v284: LP 156->164 do +8 bo S4 moi v284, drills 86->94 do +8 drills v284-10 (4 Band 0 + 4 Band 8,5); SUA 19/12 v308: LP 164->174 (+10 bộ Nghe dài C2))", d.lp === 174 && d.dr === 94, JSON.stringify(d));
  check("IELTS sau va: readingMock 21 bai / 304 cau (SUA 16/11 v207: +20 cau Not Given; SUA 16/11 v208: +4 cau YNNG Yes)", d.rm === 21 && d.rmq === 304, JSON.stringify(d));
}
{
  /* SUA 30/10 dot expand2: gioi han slice 143-163 (phan dot mo rong cu); 6 bo moi nam o 163-168, ghim o test_expand2_ielts. */
  const nv = C.vocab.slice(143, 163);
  check("IELTS moi: 20 bo / 394 the (SUA 07/12 v286: 400->394 do 4b gop/xoa the trong dot)", nv.length === 20 && nv.reduce((a, s) => a + s.cards.length, 0) === 394, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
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
  check("IELTS moi: 28 drills du truong; SUA 05/12 v284: 20->28 do +8 drills v284-10 (4 Band 0 + 4 Band 8,5), slice(66) = 28", dr.length === 28 && dr.every((x) => x.band && x.kind && x.title && x.prompt && x.given && x.model && x.note), String(dr.length));
  const rm = C.readingMock.slice(12);
  check("IELTS moi: 9 bai Doc thi thu / 120 cau, band 5,0 + 6,0 + 7,0", rm.length === 9 && rm.reduce((a, x) => a + x.questions.length, 0) === 120 && rm.filter((x) => x.level === "Band 5,0").length === 3 && rm.filter((x) => x.level === "Band 6,0").length === 3 && rm.filter((x) => x.level === "Band 7,0").length === 3, rm.map((x) => x.level).join(","));
}
{
  // Thi thu doc: moc that cua app (dau cham) — dung bo IELTS_MOCKREAD rieng
  // moi moc: 40 cau (13+13+14) nhu thi that, khong thay the. Bai o band cua
  // moc (4.5->Band 5,0; 5.5->Band 6,0; 6.5->Band 6,5; 7.5+->Band 7,5), trong
  // nguong thay the 0,5 nen substituted=false (SUA 17/11 v213: bo readingMock
  // cu 46 cau/moc; Doc thi thu dung bo IELTS_MOCKREAD_50/60/70; SUA 28/11 v265:
  // moc 6.5 dung MOCKREAD_65 (Band 6,5), 7.5+ dung MOCKREAD_75 (Band 7,5)).
  const cases = [["4.5", "4.5", 5, "5,0"], ["5.5", "5.5", 6, "6,0"], ["6.5", "6.5", 6.5, "6,5"], ["7.5", "7.5", 7.5, "7,5"]];
  for (const [ms, band, expBand, expLabel] of cases) {
    const run = w.eval("buildMockRun('" + ms + "')");
    const bandsOk = run.readBands.every((b) => b === expBand);
    check("Thi thu moc " + ms + ": Doc 40 cau (13+13+14), bai Band " + expLabel + ", khong thay the (SUA 17/11 v213: bo readingMock cu 46 cau; moc dung bo IELTS_MOCKREAD rieng 40 cau nhu thi that)", run.read.n === 40 && bandsOk && run.substituted === false, "n=" + run.read.n + " bands=" + run.readBands.join(",") + " subst=" + run.substituted);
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
