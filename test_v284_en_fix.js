// Pin test v284 EN fix — chay: NODE_PATH=... node test_v284_en_fix.js [path/to/content-new.js]
// Mac dinh doc content-new.js hien tai (nhap v285); truyen argv[2] de kiem ban dong bang: scratch-fix20261202/v284/applied/content-new-applied.js
// Moi check in PASS/FAIL; pin-noidung phai FAIL khi dot bien dap an / doi so trong thoai.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const CN = process.argv[2] || path.join(DIR, "content-new.js"); /* SUA 06/12 v285: mac dinh repoint sang content-new.js hien tai (nhap v285); truyen argv[2] de kiem ban dong bang v284 */
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(CN, "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
console.log("LOAD OK", CN);
const get = (n) => { try { return w.eval(n); } catch (e) { return "ERR:" + e.message; } };
const C = w.__C;

let PASS = 0, FAIL = 0;
const fails = [];
function check(name, cond, extra) {
  if (cond) { PASS++; console.log("PASS", name); }
  else { FAIL++; fails.push(name); console.log("FAIL", name, extra === undefined ? "" : JSON.stringify(extra)); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- helpers: content pin for one question ----------
function quotedSpans(s) {
  const out = []; const re = /“([^”]+)”/g; let m;
  while ((m = re.exec(String(s || "")))) out.push(m[1]);
  return out;
}
function optsOf(q) { return q.o || q.options || null; }
function answerDisplay(q) {
  if (q.type === "COMP" || q.type === "TCOMP") return String(q.answer || "").split("|")[0];
  if (q.type === "SA") return String(q.answer || "");
  const o = optsOf(q);
  if (o) return String(o[q.a]);
  return null;
}
// Pin-noidung: tra ve [] neu dat, danh sach ly do neu khong.
function pinQuestion(text, q) {
  const bad = [];
  if (!q.why || !q.whyOrig) bad.push("thieu why/whyOrig");
  const spans = quotedSpans(q.why).concat(quotedSpans(q.whyOrig));
  const verbatim = spans.filter(s => s.length >= 10 && String(text).includes(s));
  if (!verbatim.length) bad.push("why khong co trich dan nguyen van (>=10 ky tu) trong text");
  // why phai goi dung dap an hien tai ("dap an “X” dung")
  const disp = answerDisplay(q);
  if (disp !== null) {
    const m = String(q.why || "").match(/đáp án “([^”]*)” đúng/);
    if (!m) bad.push("why khong goi ten dap an");
    else if (m[1] !== disp) bad.push("why goi dap an '" + m[1] + "' khac dap an hien tai '" + disp + "'");
  }
  if (q.type === "MC" || q.type === "MATCH" || q.type === "MSEND" || q.type === "YNNG") {
    const o = optsOf(q);
    if (!Array.isArray(o) || o.length < 3) bad.push("o < 3 lua chon");
    if (typeof q.a !== "number" || q.a < 0 || q.a >= (o || []).length) bad.push("a ngoai pham vi");
    if (o && new Set(o).size !== o.length) bad.push("lua chon trung nhau");
  }
  if (q.type === "COMP" || q.type === "TCOMP") {
    const first = String(q.answer || "").split("|")[0];
    if (!first || !String(text).toLowerCase().includes(first.toLowerCase())) bad.push("dap an COMP '" + first + "' khong co trong text");
  }
  if (q.type === "SA") {
    if (!String(text).toLowerCase().includes(String(q.answer || "").toLowerCase())) bad.push("dap an SA khong co trong text");
  }
  if (q.type === "MINFO") {
    const paras = String(text).split(/\n\s*\n/);
    const qspan = verbatim[0];
    if (qspan && paras[q.a] !== undefined && !paras[q.a].includes(qspan)) bad.push("trich dan MINFO khong nam o doan " + "ABCDE"[q.a]);
    if (paras.length < 5) bad.push("bai MINFO co < 5 doan");
  }
  return bad;
}
function mutate(q) {
  const c = JSON.parse(JSON.stringify(q));
  if (c.type === "COMP" || c.type === "TCOMP" || c.type === "SA") c.answer = "ZZZWRONGZZZ";
  else if (Array.isArray(c.o) || Array.isArray(c.options)) c.a = (c.a + 1) % (c.o || c.options).length;
  return c;
}

// ---------- A. Dem so ----------
const lp = C.listeningPlus;
const s4 = lp.filter(r => r.section === "Section 4");
check("A01 S4 = 37 bo (SUA 19/12 v308: 32->37 do +5 bo Nghe S4 C2 Band 8,5)", s4.length === 37, s4.length);
const s4byBand = s4.reduce((m, r) => { m[r.band] = (m[r.band] || 0) + 1; return m; }, {});
const eqObj = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => a[k] === b[k]);
check("A02 S4 theo band (SUA 19/12 v308: them Band 8,5: 5 do +5 bo Nghe S4 C2)", eqObj(s4byBand, { "Band 5,0": 1, "Band 5,5": 1, "Band 6,0": 4, "Band 6,5": 6, "Band 7,0": 9, "Band 7,5+": 11, "Band 8,5": 5 }), s4byBand);
const NEW_S4_TOPICS = [
  "Hoàn thành sơ đồ quy trình sản xuất điện từ năng lượng mặt trời",
  "Hoàn thành sơ đồ vòng đời của cây lúa",
  "Bài giảng về lịch sử chữ viết",
  "Bài giảng về hệ miễn dịch của con người",
  "Bài giảng về trí tuệ nhân tạo trong y tế",
  "Bài giảng về kinh tế học hành vi",
  "Bài giảng về khảo cổ học dưới nước",
  "Bài giảng về năng lượng gió ngoài khơi",
];
const newS4 = lp.filter(r => NEW_S4_TOPICS.includes(r.topic));
check("A03 8 bo S4 moi co du", newS4.length === 8, newS4.map(r => r.topic));
check("A04 bo S4 moi deu 5 cau", newS4.every(r => (r.questions || []).length === 5));
check("A05 LP tong 174 bo / 860 cau (SUA 19/12 v308: 164/810->174/860 do +10 bộ Nghe dài C2)",
  lp.length === 174 && lp.reduce((a, r) => a + (r.questions || []).length, 0) === 860,
  [lp.length, lp.reduce((a, r) => a + (r.questions || []).length, 0)]);
// diagram detection giong buildMockRun
function isDiagram(r) {
  let n = 0; (r.questions || []).forEach(q => { if (q.type === "COMP" && /^(Step|Stage)\s*\d/i.test(q.q || "")) n++; });
  return n >= 2;
}
const newDiag = newS4.filter(isDiagram);
check("A06 2 bo diagram moi (D1 7.5+ va D2 6.0)", newDiag.length === 2 &&
  newDiag.some(r => r.band === "Band 7,5+") && newDiag.some(r => r.band === "Band 6,0"),
  newDiag.map(r => r.band + ":" + r.topic));

const vocab = C.vocab;
check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; A07 vocab 574 bo (SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN)", vocab.length === 575);
const totalCards = vocab.reduce((a, s) => a + (s.cards || []).length, 0);
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; A08 tong the 13798 (SUA 19/12 v308: 8552->13783 do Đợt A +5.231 thẻ từ lõi EN; SUA 06/12 v285: EN +2 the billion/one million bo 421; SUA 07/12 v286: 8592->8532 theo runtime nhap; SUA 23/12 v315 F5a: 13783->13785 do +2 the recess (bo 53, idx 5, content.js) + speciality (bo 563, idx 7)", totalCards === 13821, totalCards);
check("A09 bo 421 co 32 the; SUA 06/12 v285: bo 421 +2 the billion/one million", (vocab[421].cards || []).length === 32);
const wantWords = ["million", "twenty-first", "twenty-second", "twenty-third", "twenty-fourth", "twenty-fifth", "twenty-sixth", "twenty-seventh", "twenty-eighth", "twenty-ninth"];
const have421 = new Set((vocab[421].cards || []).map(c => String(c.w).toLowerCase()));
check("A10 bo 421 du 10 the moi", wantWords.every(x => have421.has(x)), [...have421].filter(x => wantWords.includes(x)));
check("A11 the moi du truong sau", wantWords.every(x => {
  const c = (vocab[421].cards || []).find(k => String(k.w).toLowerCase() === x);
  return c && ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"].every(f => String(c[f] || "").trim().length > 0);
}));
const allW = [];
vocab.forEach(s => (s.cards || []).forEach(c => allW.push(String(c.w || "").toLowerCase())));
check("A12 khong trung headword (11 tu moi duy nhat)",
  wantWords.concat(["shambles"]).every(x => allW.filter(y => y === x).length === 1),
  wantWords.concat(["shambles"]).map(x => x + ":" + allW.filter(y => y === x).length));
const shambleCards = [];
vocab.forEach((s, si) => (s.cards || []).forEach(c => { if (String(c.w).toLowerCase() === "shambles") shambleCards.push({ set: si, c }); }));
check("A13 the 'shambles' rieng 1 the, o bo 371",
  shambleCards.length === 1 && shambleCards[0].set === 371, shambleCards.map(x => x.set));
check("A14 the 'shambles' du sau (use+err)",
  shambleCards.length === 1 && ["ipa", "vi", "col", "ex", "exv", "use", "err"].every(f => String(shambleCards[0].c[f] || "").trim().length > 0));

const wd = C.writingDrills;
const wdByBand = wd.reduce((m, d) => { m[d.band] = (m[d.band] || 0) + 1; return m; }, {});
check("A15 drills tong 94", wd.length === 94, wd.length);
check("A16 drills Band 0 = 4", wdByBand["Band 0"] === 4, wdByBand);
check("A17 drills Band 8,5 = 4", wdByBand["Band 8,5"] === 4, wdByBand);
check("A18 drills phu 14/14 band", Object.keys(wdByBand).length === 14, Object.keys(wdByBand).sort());
check("A19 drills moi du truong", wd.filter(d => d.band === "Band 0" || d.band === "Band 8,5").length === 8 &&
  wd.filter(d => d.band === "Band 0" || d.band === "Band 8,5").every(d => ["kind", "title", "prompt", "given", "model", "note"].every(f => String(d[f] || "").trim().length > 0)));

// band floor
check("A20 rawToBand Nghe 0->1.0", get("rawToBand(0,40,'listening')") === 1.0, get("rawToBand(0,40,'listening')"));
check("A21 rawToBand Nghe 1->1.5, 2->2.0, 3->2.0, 4->2.5 (SUA v306 (a): hang Band 1,5 moi)",
  get("rawToBand(1,40,'listening')") === 1.5 && get("rawToBand(2,40,'listening')") === 2.0 &&
  get("rawToBand(3,40,'listening')") === 2.0 && get("rawToBand(4,40,'listening')") === 2.5);
check("A22 rawToBand Doc 0->1.0, 1->1.5, 2->2.0 (SUA v306 (a): hang Band 1,5 moi)",
  get("rawToBand(0,40,'reading')") === 1.0 && get("rawToBand(1,40,'reading')") === 1.5 && get("rawToBand(2,40,'reading')") === 2.0);
check("A23 rawToBand GT 0->1.0, 3->1.5, 4->2.0 (SUA 07/12 v286: san GT 2.0->1.0 theo T1 §3.4 — chi moc 0 doi; 4 van 2.0 theo bang RB_BAND_TABLE.readingGT [4,2.0] da pin o v279; brief ghi 4->1.0 lech voi runtime, giu theo runtime; SUA 10/12 v291 B1: raw 2-3 -> 1,5 theo quyet v291 thay D1)",
  get("rawToBand(0,40,'readingGT')") === 1.0 && get("rawToBand(3,40,'readingGT')") === 1.5 && get("rawToBand(4,40,'readingGT')") === 2.0);
check("A24 rawToBand hoi quy: Nghe 18->5.5, Doc 18->5, Nghe 40->9",
  get("rawToBand(18,40,'listening')") === 5.5 && get("rawToBand(18,40,'reading')") === 5 && get("rawToBand(40,40,'listening')") === 9);

// reading cells
const rd = C.reading;
function cellCount(band, type) {
  let n = 0;
  rd.forEach(r => { if (r.level === band) (r.questions || []).forEach(q => { if (q.type === type) n++; }); });
  return n;
}
const cells = {};
["Band 5,0", "Band 5,5", "Band 6,0", "Band 7,5+"].forEach(b => {
  ["MINFO", "YNNG", "MSEND", "TCOMP"].forEach(t => { cells[b + "|" + t] = cellCount(b, t); });
});
const thinBefore = { "Band 5,0|MINFO": 1, "Band 5,5|MINFO": 1, "Band 6,0|MINFO": 1, "Band 7,5+|MINFO": 1, "Band 5,0|YNNG": 0, "Band 5,5|YNNG": 1, "Band 6,0|YNNG": 1, "Band 5,0|MSEND": 1, "Band 5,5|MSEND": 1, "Band 7,5+|MSEND": 1, "Band 5,0|TCOMP": 1, "Band 6,0|TCOMP": 1, "Band 7,5+|TCOMP": 1 };
const cellOk = Object.keys(thinBefore).every(k => cells[k] === thinBefore[k] + 2);
check("A25 13 o mong deu +2 cau (>=2)", cellOk, cells);
check("A26 tong cau Doc 1024 (SUA 19/12 v308: 974->1024 do +10 bài Đọc C2; (946+16); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193) x 4 câu, 962->974; SUA 06/12 v285: Doc +4 bai van hoa v285-012 (4 cau/bai)", rd.reduce((a, r) => a + (r.questions || []).length, 0) === 1024);
check("A27 bo Doc 204 (SUA 19/12 v308: 194->204 do +10 bài Đọc C2; (187+4 van hoa v285-012); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 191->194; SUA 06/12 v285: +4 bai Doc van hoa v285-012", rd.length === 204);

// culture trio Band 7,0
const s70 = get("rbChSteps('Band 7,0')") || [];
function hasStep(type, idx) { return s70.some(s => s.type === type && s.lesson && s.lesson.idx === idx); }
check("A28 chuong 7,0 co buoc Doc idx 190 (van hoa tranh luan); SUA 06/12 v285: bai Doc tranh luan doi 186->190 do 4 bai Doc van hoa v285-012 chen truoc", hasStep("Đọc", 190));
check("A29 chuong 7,0 co buoc Noi idx 167; SUA 06/12 v285: bai Noi tranh luan doi 163->167 do 4 bai Noi van hoa v285-012 chen truoc", hasStep("Nói", 167));
check("A30 chuong 7,0 co buoc Nhap vai idx 86", hasStep("Nhập vai", 86));
check("A31 bai Doc van hoa dung chu de", rd[190] && rd[190].topic === "Văn hóa tranh luận" && rd[190].level === "Band 7,0");
check("A32 bai Noi van hoa dung dang", C.speaking[167] && C.speaking[167].topic.indexOf("Debate Culture") === 0 && C.speaking[167].band === "Band 7,0" && C.speaking[167].part === "Part 3");
check("A33 nhap vai van hoa dung dang", C.roleplay[86] && C.roleplay[86].band === "Band 7,0" && (C.roleplay[86].turns || []).length >= 7);
check("A34 tong buoc chuong 7,0 = 280 (275+4); SUA 06/12 v285: +3 buoc van hoa (Doc/Noi/Nhap vai) +1 buoc Viet E15 nhap", s70.length === 280, s70.length);
const s00 = get("rbChSteps('Band 0')") || [];
check("A35 chuong Band 0 51 buoc (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0 (drills Band 0 nay vao chuong); note cu: drills Band 0 khong vao chuong chi o tab Luyen tap — da loi thoi)", s00.length === 51, s00.length);
const totalSteps = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+", "Band 8,5", "Band 0"]
  .reduce((a, b) => a + (get("rbChSteps('" + b + "')") || []).length, 0);
check("SUA 01/01 v335: 2014->2015 do +1 buoc tu vung Band 8,5 moi; A36 tong buoc lo trinh 2014 (SUA 19/12 v308: 1773->2014 do Đợt A +241 buoc; (1756+13); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1769->1772; SUA 06/12 v285: +12 buoc van hoa v285-012 +1 buoc Viet E15 nhap", totalSteps === 2015, totalSteps);

// mocks
function s4Groups(milestone) {
  const m = get("buildMockRun('" + milestone + "')");
  return { m, s4: (m.listen.groups || []).filter(g => g.item.section === "Section 4") };
}
const m75 = s4Groups("7.5");
check("A37 mock 7.5 Nghe du 40 cau", m75.m.listen.n === 40, m75.m.listen.n);
check("A38 mock 7.5 S4 = 2 nhom diagram (mat troi + thuy dien)",
  m75.s4.length === 2 && m75.s4.every(g => isDiagram(g.item)) &&
  m75.s4.some(g => g.item.topic.indexOf("năng lượng mặt trời") >= 0) &&
  m75.s4.some(g => g.item.topic.indexOf("thủy điện") >= 0),
  m75.s4.map(g => g.item.topic));
const m65 = s4Groups("6.5");
check("A39 mock 6.5 S4 khong doi: 2 nhom diagram (nuoc thai + thuy dien)",
  m65.s4.length === 2 && m65.s4.every(g => isDiagram(g.item)) &&
  m65.s4.some(g => g.item.topic.indexOf("nước thải") >= 0) &&
  m65.s4.some(g => g.item.topic.indexOf("thủy điện") >= 0),
  m65.s4.map(g => g.item.topic));
const m55 = s4Groups("5.5");
check("A40 mock 5.5 S4 khong doi (ech + tai che giay)",
  m55.s4.length === 2 &&
  m55.s4.some(g => g.item.topic.indexOf("ếch") >= 0) &&
  m55.s4.some(g => g.item.topic.indexOf("tái chế giấy") >= 0),
  m55.s4.map(g => g.item.topic));
let mockOk = true; const mockDetail = {};
["4.5", "5.5", "6.5", "7.5", "GT-4.5", "GT-5.5", "GT-6.5", "GT-7.5"].forEach(ms => {
  const m = get("buildMockRun('" + ms + "')");
  mockDetail[ms] = { listen: m.listen.n, read: m.read.n, subst: m.substituted };
  if (m.listen.n !== 40 || m.read.n !== 40 || m.substituted !== false) mockOk = false;
  // bai Noi van hoa tranh luan khong duoc chon vao mock nao
  if ((m.speak.scripts || []).some(s => s && s.topic && s.topic.indexOf("Debate Culture") === 0)) mockOk = false;
});
check("A41 ca 8 mock: Nghe 40 + Doc 40 + substituted=false, khong chon bai Noi van hoa", mockOk, mockDetail);

// game guard (hoi quy sau khi them 11 the) — dung logic census: state.track="en",
// dem vong co lua chon mo ho (cung nghia Viet voi dap an) / trung nghia phuong an.
let gameOk = false, gameDetail = null;
try {
  w.state.track = "en";
  const rounds = w.G71.buildRounds(3000, 3);
  const viOf = {};
  C.vocab.forEach(s => (s.cards || []).forEach(c => { viOf[String(c.w || "").toLowerCase()] = c.vi; }));
  const nvi = s => String(s || "").toLowerCase().trim().replace(/\s+/g, " ").replace(/[.,;:!?()""''\-]+$/g, "").trim();
  let ambiguous = 0, dupChoice = 0, exAmb = null;
  for (const r of rounds) {
    const opts = r.options || [];
    const ansVi = nvi(r.vi);
    const optVis = opts.map(o => nvi(viOf[String(o).toLowerCase()]));
    if (new Set(optVis).size < optVis.length) dupChoice++;
    const bad = opts.filter(o => String(o).toLowerCase() !== String(r.correct).toLowerCase() && nvi(viOf[String(o).toLowerCase()]) === ansVi);
    if (bad.length) { ambiguous++; if (!exAmb) exAmb = JSON.stringify(r).slice(0, 300); }
  }
  gameDetail = { rounds: rounds.length, ambiguous, dupChoice, exAmb };
  gameOk = rounds.length === 3000 && ambiguous === 0 && dupChoice === 0;
} catch (e) { gameDetail = "ERR:" + e.message; }
check("A42 game EN: 3000 vong, 0 lua chon mo ho, 0 trung nghia", gameOk, gameDetail);

// N4 observation (v284-06: chi quan sat)
const band70cards = vocab.filter(s => s.band === "Band 7,0").reduce((a, s) => a + (s.cards || []).length, 0);
check("A43 [quan sat N4] SUA 31/12 v332: Band 7,0 2894->2895 do +1 the fungi A12 (bo 174); the Band 7,0 van 2895 (SUA 07/12 v286: 2918->2894 theo runtime nhap)", band70cards === 2895, band70cards);
check("A44 [quan sat N4] ti le Band 7,0 = 20,9% (2895/13821) (SUA 01/01 v335: 21,0%->20,9% do mau so 13806->13821, tu so 2895 khong doi; SUA 19/12 v308: 33,8%->21,0% do mau so 8552->13783, tu so 2894 khong doi; SUA 07/12 v286: 34,0%->33,9% theo runtime nhap)",
  Math.round(band70cards / totalCards * 1000) / 10 === 20.9, (band70cards / totalCards * 100).toFixed(2) + "%");

// ---------- B. Pin noi dung: 70 cau moi ----------
const newQuestions = [];
newS4.forEach((r, i) => (r.questions || []).forEach((q, j) => newQuestions.push({ set: "S4:" + r.topic, text: r.text, q, id: "S4-" + i + "-" + j })));
[53, 51, 49, 46, 50, 52, 45].forEach(idx => {
  const r = rd[idx];
  const base = (r.questions || []).length;
  // cau moi la cac cau them vao cuoi (pin biet so cau cu: 5 cau moi bo tru bo 53 co 5)
  // -> xac dinh bang cach: cau moi la cau co whyU7 va nam sau 5 cau dau
  (r.questions || []).slice(5).forEach((q, j) => newQuestions.push({ set: "R" + idx, text: r.text, q, id: "R" + idx + "-" + j }));
});
(rd[190].questions || []).forEach((q, j) => newQuestions.push({ set: "CULT190", text: rd[190].text, q, id: "CULT-" + j }));
check("B01 tong so cau moi duoc pin = 70 (40 S4 + 26 Doc + 4 van hoa)", newQuestions.length === 70, newQuestions.length);
let pinBad = [];
newQuestions.forEach(it => {
  const bad = pinQuestion(it.text, it.q);
  if (bad.length) pinBad.push(it.id + ": " + bad.join("; "));
});
check("B02 tat ca 70 cau moi PASS pin-noi-dung (dap an duy nhat, why trich nguyen van)", pinBad.length === 0, pinBad.slice(0, 10));
// roleplay keywords pin
const rp86 = C.roleplay[86];
let rpBad = [];
(rp86.turns || []).forEach((t, i) => {
  if (t.from === "learner") {
    (t.keywords || []).forEach(kw => {
      if (!String(t.expect || "").toLowerCase().includes(String(kw).toLowerCase())) rpBad.push("turn " + i + " keyword '" + kw + "' khong co trong expect");
    });
    if (!t.expect || !t.prompt || !t.hint || !t.tip) rpBad.push("turn " + i + " thieu truong");
  }
});
check("B03 nhap vai 86: keywords deu co trong expect", rpBad.length === 0, rpBad);
// speaking quiz pin: why phai trich nguyen van 1 dong thoai (en) trong lines
const sp167 = C.speaking[167]; /* SUA 06/12 v285: bai Noi tranh luan doi 163->167 */
let spBad = [];
const lineEn = (sp167.lines || []).map(l => l.en).join(" ");
(sp167.quiz || []).forEach((qq, i) => {
  if (!qq.o || qq.a == null || !qq.why) spBad.push("quiz " + i + " thieu truong");
  const spans = quotedSpans(qq.why).filter(s => s.length >= 5);
  if (!spans.some(s => lineEn.includes(s))) spBad.push("quiz " + i + " why khong trich nguyen van dong thoai nao");
});
check("B04 noi 167: quiz why trich nguyen van dong thoai; SUA 06/12 v285: bai Noi tranh luan doi 163->167", spBad.length === 0, spBad);

// ---------- C. Dot bien (§I.5): pin phai FAIL khi dao dap an / doi so ----------
let mutTotal = 0, mutFail = 0; const mutMiss = [];
newQuestions.forEach(it => {
  const mq = mutate(it.q);
  const bad = pinQuestion(it.text, mq);
  mutTotal++;
  if (bad.length) mutFail++; else mutMiss.push(it.id + " (" + it.q.type + ")");
});
check("C01 dot bien dap an: pin FAIL " + mutFail + "/" + mutTotal + " cau", mutFail === mutTotal, mutMiss.slice(0, 10));
// dot bien so trong thoai: doi 94->95 (AI y te), 5,000->6,000 (lich su chu viet)
function textMutFail(topic, from, to) {
  const r = newS4.find(x => x.topic === topic);
  if (!r) return "khong tim thay bo";
  const t2 = r.text.replace(from, to);
  const bad = [];
  (r.questions || []).forEach(q => { if (pinQuestion(t2, q).length) bad.push(q.q); });
  return bad.length;
}
const tm1 = textMutFail("Bài giảng về trí tuệ nhân tạo trong y tế", "94 out of 100", "95 out of 100");
check("C02 dot bien so 94->95: pin phai FAIL >=1 cau", typeof tm1 === "number" && tm1 >= 1, tm1);
const tm2 = textMutFail("Bài giảng về lịch sử chữ viết", "5,000 years ago", "6,000 years ago");
check("C03 dot bien so 5,000->6,000: pin phai FAIL >=1 cau", typeof tm2 === "number" && tm2 >= 1, tm2);

console.log("==== KET QUA: PASS " + PASS + " / FAIL " + FAIL + " ====");
if (fails.length) console.log("FAIL list:", JSON.stringify(fails, null, 1));
process.exit(FAIL ? 1 : 0);
