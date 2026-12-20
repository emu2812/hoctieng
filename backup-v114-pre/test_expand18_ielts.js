// Test dot 18 PHAN IELTS (31/10/2026) — CHI BAN NHAP, KHONG chay full suite.
// (1) Ma tran truoc/sau: Nghe dai, Viet, Noi, Nghe ngan moi band du 10 (truoc: LP
// 2/5/5/5/5/5/5/8/8/8/7/6/5; W 10/5/4/4/5/5/5/5/12/8/16/18/7; S 10/7/6/6/6/6/10/10/15/14/14/17/8;
// LS 8/14/19/25/9/16/13/25/28/27/33/21/15). Sau: moi o >= 10.
// (2) 122 bai moi dung so luong tung o, du truong, dap an hop le; Nghe dai moi 5 cau
// MC 4 lua chon (khong TF); Noi moi 3 quiz x 3 lua chon, khong Part 3 band thap.
// (3) 0 trung tieu de/script/cau hoi moi-vs-cu va moi-vs-moi.
// (4) 0 tu hoc thuat cao cap trong bai moi band <= 4,0 (quet danh sach tu khoa).
// (5) Mock IELTS: 4 Section x 10 cau, khong TF, khong lap bai.
// (6) Render jsdom: tab Luyen tap co bai moi; Lo trinh co buoc moi; kiem tra chuong 1
// chay du 30 cau, 2 phan 18/12, cong 4/5 giu nguyen; thi thu mo duoc.
// (7) Hoi quy: lat cat cu (LP/W/S/LS/Doc) giu nguyen thu tu + noi dung; 8 cau cu chuong 1
// giu nguyen; index.html byte-identical voi backup; sw.js khong doi.
// (8) Doc IELTS theo level + normBandStr: chi BAO ma tran (Band 0 chi 2 bai — NGOAI pham vi,
// khong tu them).
// (9) ID video cam = 0 ca 2 file. node --check chay rieng ngoai test.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand18_ielts.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = DIR + "/backup-expand18-pre-20261031";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(cnPath, seed) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(cnPath, "utf8") + "\n" + inlines +
    "\n;window.__C=CONTENT;window.__RB=RB_CH1_TEST;window.__GATE=RB_CH1_GATE_NEED;window.__FAM=RB_SPEAK_FAMILIAR;");
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("khong thay " + sel);
  el.click(); return el;
}
const BANDS = ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
const w = loadWindow(DIR + "/content-new.js", null);
const wOld = loadWindow(BACKUP + "/content-new.js", null);
const C = w.__C, CO = wOld.__C;
const cnt = (arr, f) => BANDS.map(b => arr.filter(x => f(x) === b).length);
const mat = (arr, f) => cnt(arr, f).join("/");
const matOld = (arr, nw, f) => cnt(arr.filter(x => nw.indexOf(x) < 0), f).join("/");
const LP = C.listeningPlus, WR = C.writing, SP = C.speaking, LS = C.listening;
const LPn = LP.slice(CO.listeningPlus.length), WRn = WR.slice(CO.writing.length),
      SPn = SP.slice(CO.speaking.length), LSn = LS.slice(CO.listening.length);
console.log("MA TRAN TRUOC: LP " + matOld(LP, LPn, x => x.band) + " | W " + matOld(WR, WRn, x => x.band) +
  " | S " + matOld(SP, SPn, x => x.band) + " | LS " + matOld(LS, LSn, x => x.band));
console.log("MA TRAN SAU:   LP " + mat(LP, x => x.band) + " | W " + mat(WR, x => x.band) +
  " | S " + mat(SP, x => x.band) + " | LS " + mat(LS, x => x.band));
check("LP truoc dung ma tran dot 17", matOld(LP, LPn, x => x.band) === "2/5/5/5/5/5/5/8/8/8/7/6/5", matOld(LP, LPn, x => x.band));
check("W truoc dung ma tran dot 17", matOld(WR, WRn, x => x.band) === "10/5/4/4/5/5/5/5/12/8/16/18/7", matOld(WR, WRn, x => x.band));
check("S truoc dung ma tran dot 17", matOld(SP, SPn, x => x.band) === "10/7/6/6/6/6/10/10/15/14/14/17/8", matOld(SP, SPn, x => x.band));
check("LS truoc dung ma tran dot 17", matOld(LS, LSn, x => x.band) === "8/14/19/25/9/16/13/25/28/27/33/21/15", matOld(LS, LSn, x => x.band));
check("LP sau: moi band = 10", mat(LP, x => x.band) === "10/10/10/10/10/10/10/10/10/10/10/10/10", mat(LP, x => x.band));
check("W sau: moi band >= 10", cnt(WR, x => x.band).every(n => n >= 10), mat(WR, x => x.band));
check("S sau: moi band >= 10, cac band trong pham vi (2,0/2,5/3,0/3,5/4,0) dung = 10; 7,5+ = 15 (SUA 31/10 dot expand19: +5 bai Noi 7,5+ P1/P2, P3 giu 7)",
  cnt(SP, x => x.band).every(n => n >= 10) && ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0"].every(b => SP.filter(x => x.band === b).length === 10) && SP.filter(x => x.band === "Band 7,5+").length === 15, mat(SP, x => x.band));
check("LS sau: moi band >= 10", cnt(LS, x => x.band).every(n => n >= 10), mat(LS, x => x.band));
check("So bai moi dot 18: LP 56 / W 42 / S 21 / LS 3 (tong 122) (SUA 31/10 dot expand19: SPn gom ca 5 bai dot 19 sau 21 bai dot 18, chi dem 21 bai dau; SUA 02/11 dot 14: SPn them 4 bai Noi Band 5,0, tong SPn = 30)", LPn.length === 56 && WRn.length === 42 && SPn.slice(0, 21).length === 21 && SPn.length === 30 && LSn.length === 3,
  [LPn.length, WRn.length, SPn.length, LSn.length].join("/"));
// LP moi: dung Section theo band, 5 cau MC 4 lua chon, du truong
const LP_SEC = { "Band 0": ["Section 1"], "Band 2,0": ["Section 1"], "Band 2,5": ["Section 1"], "Band 3,0": ["Section 2"], "Band 3,5": ["Section 2"], "Band 4,0": ["Section 2"], "Band 4,5": ["Section 3"], "Band 5,0": ["Section 3"], "Band 5,5": ["Section 3"], "Band 6,0": ["Section 3", "Section 4"], "Band 6,5": ["Section 3", "Section 4"], "Band 7,0": ["Section 3", "Section 4"], "Band 7,5+": ["Section 4"] };
check("LP moi dung Section theo band (6,0 chi S3/S4, khong S1/S2)",
  LPn.every(x => (LP_SEC[x.band] || []).indexOf(x.section) >= 0),
  LPn.filter(x => (LP_SEC[x.band] || []).indexOf(x.section) < 0).map(x => x.band + "/" + x.section + "/" + x.topic).join("; "));
check("LP moi: moi bai 5 cau MC, 4 lua chon, dap an hop le, why + translation khong rong",
  LPn.every(x => x.text && x.translation && x.questions.length === 5 && x.questions.every(q => q.type === "MC" && q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4 && q.why && new Set(q.o).size === 4)));
check("LP moi khong co cau TF", LPn.every(x => x.questions.every(q => q.type !== "TF")));
// W moi: du truong, khong dang chep/dien Band 0
check("W moi du truong (wtype/type/band/title/prompt/dataDesc/model/analysis/phrases>=3/track)",
  WRn.every(x => x.wtype && x.type && x.band && x.title && x.prompt && x.dataDesc && x.model && x.analysis && x.phrases && x.phrases.length >= 3 && x.track));
check("W moi khong gan nhan chep/dien (chi Band 0 moi co dang do, dot nay khong lam Band 0)",
  WRn.every(x => x.type !== "Chép câu mẫu" && x.type !== "Điền câu mẫu" && x.band !== "Band 0"));
// S moi: Part hop le, quiz 3x3, khong Part 3 band thap, khong nam trong FAM
check("S moi dot 18: quiz 3 cau x 3 lua chon, dap an hop le, lines du en/vi (SUA 31/10 dot expand19: chi xet 21 bai dot 18; bai P2 dot 19 dung format cu 5 lines nhu idx 118)",
  SPn.slice(0, 21).every(x => x.quiz.length === 3 && x.quiz.every(q => q.o.length === 3 && q.a >= 0 && q.a < 3 && q.why) && x.lines.length >= 6 && x.lines.every(l => l.en && l.vi)));
check("S moi khong co Part 3 o band <= 4,0 (Part 3 band thap la 'lam quen', khong tinh cong)",
  SPn.every(x => !(x.part === "Part 3" && ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0"].indexOf(x.band) >= 0)));
check("S moi deu la bai chinh thuc: chi so moi 129-149 khong co trong RB_SPEAK_FAMILIAR",
  Object.keys(w.__FAM).every(k => +k < 129 || +k > 149), JSON.stringify(w.__FAM));
check("S 7,5+ moi dot 18 co 2 bai Part 1 (truoc 0 bai Part 1) (SUA 31/10 dot expand19: chi xet 21 bai dot 18, bo 5 bai dot 19 sau do)",
  SPn.slice(0, 21).filter(x => x.band === "Band 7,5+").length === 2 && SPn.slice(0, 21).filter(x => x.band === "Band 7,5+").every(x => x.part === "Part 1"));
// LS moi
check("LS moi: 2 bai Band 0 Section 1 + 1 bai Band 3,5 Section 2, dung format cu (section/topic/text/band)",
  LSn.length === 3 && LSn.filter(x => x.band === "Band 0" && x.section === "Section 1").length === 2 &&
  LSn.filter(x => x.band === "Band 3,5" && x.section === "Section 2").length === 1 &&
  LSn.every(x => x.section && x.topic && x.text && x.band));
// Khong trung
function dupReport(nw, old, getKeys) {
  const seen = new Set(); old.forEach(x => getKeys(x).forEach(k => seen.add(k)));
  const vsOld = nw.filter(x => getKeys(x).some(k => seen.has(k)));
  const seen2 = new Set(); const vsNew = [];
  nw.forEach(x => getKeys(x).forEach(k => { if (seen2.has(k)) vsNew.push(k); seen2.add(k); }));
  return { vsOld: vsOld.map(x => x.topic || x.title), vsNew };
}
const lpDup = dupReport(LPn, CO.listeningPlus, x => [x.topic, x.text].concat(x.questions.map(q => q.q)));
const wDup = dupReport(WRn, CO.writing, x => [x.title, x.model]);
const sDup = dupReport(SPn, CO.speaking, x => [x.topic].concat(x.lines.map(l => l.en)).concat(x.quiz.map(q => q.q)));
const lsDup = dupReport(LSn, CO.listening, x => [x.text]);
check("LP moi 0 trung tieu de/script/cau hoi vs cu va trong dot", lpDup.vsOld.length === 0 && lpDup.vsNew.length === 0, JSON.stringify(lpDup));
check("W moi 0 trung tieu de/model vs cu va trong dot", wDup.vsOld.length === 0 && wDup.vsNew.length === 0, JSON.stringify(wDup));
check("S moi 0 trung tieu de/loai thoai/cau quiz vs cu va trong dot", sDup.vsOld.length === 0 && sDup.vsNew.length === 0, JSON.stringify(sDup));
check("LS moi 0 trung cau nghe vs cu", lsDup.vsOld.length === 0, JSON.stringify(lsDup));
// Dung trinh do: quet tu hoc thuat cao cap trong bai moi band <= 4,0
const ADV = ["sustainable", "biodiversity", "phenomenon", "consequently", "furthermore", "nevertheless", "controversial", "substantial", "infrastructure", "globalisation", "globalization", "artificial intelligence", "productivity", "revenue", "inequality", "deforestation"];
function lowText(x) { return [x.text || "", x.model || "", (x.lines || []).map(l => l.en).join(" ")].join(" ").toLowerCase(); }
const lowBad = [...LPn, ...WRn, ...SPn].filter(x => ["Band 0", "Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0"].indexOf(x.band) >= 0)
  .filter(x => ADV.some(a => lowText(x).indexOf(a) >= 0));
check("Bai moi band <= 4,0 khong chua tu hoc thuat cao cap trong danh sach quet", lowBad.length === 0, lowBad.map(x => x.topic || x.title).join("; "));
// Mock IELTS
try {
  w.eval("if (typeof state === 'undefined') { state = freshState(); }");
  ["4.5", "5.5", "6.5", "7.5"].forEach(ms => {
    const mk = w.eval("buildMockRun('" + ms + "')");
    const perSec = {};
    mk.listen.groups.forEach(g => { const s = parseInt(String(g.item.section || "").replace(/[^0-9]/g, ""), 10); perSec[s] = (perSec[s] || 0) + g.questions.length; });
    const tfN = mk.listen.groups.reduce((n, g) => n + g.questions.filter(q => q.type === "TF").length, 0);
    const itemsSeen = new Set(mk.listen.groups.map(g => g.item.topic));
    check("Mock " + ms + ": Nghe 40 cau, moi Section 10 cau, 0 TF, khong lap bai",
      mk.listen.n === 40 && perSec[1] === 10 && perSec[2] === 10 && perSec[3] === 10 && perSec[4] === 10 && tfN === 0 && itemsSeen.size === mk.listen.groups.length,
      "n=" + mk.listen.n + " perSec=" + JSON.stringify(perSec) + " TF=" + tfN + " groups=" + mk.listen.groups.length);
  });
} catch (e) { check("Mock IELTS chay duoc buildMockRun (khong crash)", false, e.message); }
// Render jsdom
try {
  click(w, '.tab[data-tab="practice"]');
  const bodyP = w.document.body.textContent || "";
  check("Render Luyen tap: co bai Nghe dai moi (Lan di hoc buoi sang) va bai Viet moi",
    bodyP.indexOf("Lan đi học buổi sáng") >= 0 || bodyP.indexOf("Lan đi học") >= 0, bodyP.slice(0, 200));
  click(w, '.tab[data-tab="roadmap"]');
  const bodyR = w.document.body.textContent || "";
  check("Render Lo trinh: co buoc moi (tieu de Viet/Noi moi xuat hien trong chuong)",
    bodyR.indexOf("Gia đình tôi") >= 0 || bodyR.indexOf("My Favourite Dish") >= 0, "");
} catch (e) { check("Render Luyen tap + Lo trinh khong crash", false, e.message); }
// Kiem tra chuong 1: seed 4/5 buoc, lam du 30 cau
try {
  const prog = {}; ["classroom", "gram0", "listen0", "gram1", "read0", "gram2"].forEach(id => { prog["ch1:" + id] = { done: true }; }); // SUA 01/11 dot V7: can 6/7 buoc moi mo cong
  const w2 = loadWindow(DIR + "/content-new.js", { ielts_rebuild_v1: JSON.stringify({ progress: prog, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }) });
  check("Cong chuong 1 giu 6/7 (SUA 01/11 dot V7: RB_CH1_GATE_NEED=6, 7 buoc hoc)", w2.__GATE === 6 && w2.eval("learningSteps().length") === 7);
  click(w2, '.tab[data-tab="roadmap"]');
  click(w2, "#gateBtn");
  const qs = w2.__RB.questions;
  check("Kiem tra chuong 1 sau dot: 30 cau, 2 phan 18/12", qs.length === 30 && w2.__RB.parts[0].idx.length === 18 && w2.__RB.parts[1].idx.length === 12,
    qs.length + " / " + w2.__RB.parts.map(p => p.idx.length).join("/"));
  for (let qi = 0; qi < qs.length; qi++) {
    click(w2, '.q-opt[data-i="' + qs[qi].a + '"]');
    const nx = w2.document.querySelector("#quizNext");
    if (nx) nx.click();
  }
  const bodyT = w2.document.body.textContent || "";
  check("Lam xong kiem tra chuong 1: tong ket /30 va 2 phan (khong crash)",
    bodyT.indexOf("30 câu") >= 0 || bodyT.indexOf("/30") >= 0, bodyT.slice(0, 400));
} catch (e) { check("Kiem tra chuong 1 render + lam bai khong crash", false, e.message + " " + e.stack.split("\n")[1]); }
// Hoi quy
check("Lat cat cu LP giu nguyen ngoai phep thay D11 duy nhat 120000 dong -> 120.000 đồng (SUA 02/11 dot soi D11: moi muc khac backup chi duoc khac dung phep thay do; probe 02/11: dung 4 muc khac, 6 cho thay, cac muc khac khop backup nguyen ven)",
  (function () {
    const cur = LP.slice(0, CO.listeningPlus.length), diffs = [];
    for (let i = 0; i < CO.listeningPlus.length; i++) {
      const a = JSON.stringify(cur[i]), b = JSON.stringify(CO.listeningPlus[i]);
      if (a !== b) {
        if (a.split("120.000 đồng").join("120000 dong") !== b) return false;
        diffs.push(i);
      }
    }
    const changed = diffs.reduce((n, i) => n + (JSON.stringify(cur[i]).match(/120\.000 đồng/g) || []).length, 0);
    return diffs.length === 4 && changed === 6;
  })());
check("Lat cat cu W giu nguyen (prefix deep-equal backup)",
  JSON.stringify(WR.slice(0, CO.writing.length)) === JSON.stringify(CO.writing));
check("Lat cat cu S giu nguyen (prefix deep-equal backup)",
  JSON.stringify(SP.slice(0, CO.speaking.length)) === JSON.stringify(CO.speaking));
check("Lat cat cu LS giu nguyen (prefix deep-equal backup)",
  JSON.stringify(LS.slice(0, CO.listening.length)) === JSON.stringify(CO.listening));
check("Lat cat cu Doc giu nguyen ngoai ban dich v53 (SUA 04/11 dot v53: 96 bai co ban dich tach cau moi — chi truong translation duoc doi, moi truong khac bang backup; SUA 04/11 dot v58: soat truyen — sua dich them 2 bai trong content-new.js ngoai v53: 93, 148; 2 bai 24, 53 sua o content.js nhap — test nay nap content.js standalone nen khong thay, khong can cho phep o day)",
  (function () {
    var VI53 = [0,10,15,27,28,29,30,32,33,34,35,36,37,40,41,43,44,52,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,153,154,155,156,158,160];
    var VI58 = [93, 148];
    var cur = C.reading.slice(0, CO.reading.length);
    if (cur.length !== CO.reading.length) return false;
    for (var i = 0; i < CO.reading.length; i++) {
      var a = Object.assign({}, cur[i]), b = Object.assign({}, CO.reading[i]);
      var ta = a.translation; delete a.translation;
      var tb = b.translation; delete b.translation;
      if (JSON.stringify(a) !== JSON.stringify(b)) return false;
      if (VI53.indexOf(i) >= 0 || VI58.indexOf(i) >= 0) { if (ta === tb) return false; }
      else if (ta !== tb) return false;
    }
    return true;
  })());
check("8 cau cu chuong 1 giu nguyen tai idx 0-7",
  JSON.stringify(w.__RB.questions.slice(0, 8)) === JSON.stringify(wOld.__RB.questions));
check("index.html la ban dot 18 (khac backup do luot HSK-TOPIK/nhan sau luot IELTS: render HSKK moi + nhan dong) (SUA 31/10 dot expand18: bo ghim byte-identical vi luot sau cung dot sua index.html theo brief)",
  fs.readFileSync(DIR + "/index.html", "utf8") !== fs.readFileSync(BACKUP + "/index.html", "utf8")
  && fs.readFileSync(DIR + "/index.html", "utf8").includes("zhHskkItems")
  && fs.readFileSync(DIR + "/index.html", "utf8").includes("TC_GRAMMAR.length"));
check("sw.js la ban bump v57 (SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; SUA 02/11 dot v39 mock TOEIC: bump cache v38 -> v39; SUA dot (c1): bump cache v39 -> v40; SUA dot (c2): bump cache v40 -> v41; SUA dot (d1): bump cache v41 -> v42; SUA dot (d2a): bump cache v42 -> v43; SUA dot (d2b): bump cache v43 -> v44; SUA dot (e1): bump cache v44 -> v45; SUA 03/11 dot (e2): bump cache v45 -> v46; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47, chi doi chuoi CACHE_VERSION so voi backup dot 18)",
  fs.readFileSync(DIR + "/sw.js", "utf8").includes("ielts-cache-v59")
  && fs.readFileSync(DIR + "/sw.js", "utf8").replace("ielts-cache-v59", "ielts-cache-v24") === fs.readFileSync(BACKUP + "/sw.js", "utf8"));
// Doc theo level + normBandStr (chi bao)
const rByLevel = BANDS.map(b => C.reading.filter(r => r.level === b).length).join("/");
let rByNorm = "";
try { rByNorm = BANDS.map(b => C.reading.filter(r => w.eval("normBandStr(" + JSON.stringify(r.level) + ")") === b).length).join("/"); } catch (e) { rByNorm = "loi: " + e.message; }
console.log("MA TRAN DOC (theo level): " + rByLevel);
console.log("MA TRAN DOC (theo normBandStr): " + rByNorm);
console.log("MA TRAN DOC (theo truong band, nhu probe cu): " + BANDS.map(b => C.reading.filter(r => r.band === b).length).join("/"));
check("Doc: Band 0 du 10 bai (SUA 31/10 dot expand19: dot cuoi them 8 bai Band 0, 2 -> 10), cac band khac >= 10",
  C.reading.filter(r => r.level === "Band 0").length === 10 && BANDS.slice(1).every(b => C.reading.filter(r => r.level === b).length >= 10), rByLevel);
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const both = fs.readFileSync(DIR + "/index.html", "utf8") + fs.readFileSync(DIR + "/content-new.js", "utf8");
check("ID video cam = 0 ca 2 file", BANNED.every(id => both.indexOf(id) < 0));
check("Du 8 dong push EXPAND18 trong content-new.js",
  (fs.readFileSync(DIR + "/content-new.js", "utf8").match(/push\.apply\(CONTENT\.(listeningPlus|writing|speaking|listening), (LP|W|S|LS)_EXPAND18/g) || []).length === 8);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
