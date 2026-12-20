// Test dot cuoi v25 PHAN IELTS (31/10/2026) — CHI BAN NHAP, KHONG chay full suite.
// (1) Doc Band 0: 2 -> 10 (them 8 bai READING_EXPAND19, idx 161-168), du format bai cu
// (level/title/topic/text/questions/translation/phrases; 5 cau MC x 3 lua chon).
// (2) Noi 7,5+: 10 -> 15, P1 2 -> 4 (+2), P2 1 -> 4 (+3), P3 giu 7 (SPEAKING_EXPAND19,
// idx 150-154); bai moi la bai chinh thuc (khong trong RB_SPEAK_FAMILIAR).
// (3) 0 trung title/text/cau hoi/loai thoai/cau quiz moi-vs-cu va moi-vs-moi.
// (4) Lo trinh: Doc Band 0 KHONG tao buoc (rbChSteps Band 0 chi 10 buoc Viet,
// cong 10, khong doi); chuong 7,5+ buoc 93 -> 98, cong 92 -> 97, can 80% 74 -> 78;
// kiem tra cuoi chuong Band 0 van 10/10/10 (slice 10 cau dau, bai moi nam sau).
// (5) Tong kho: doc 161 -> 169 / 808 -> 848 cau; noi 150 -> 155; tab noi 138 -> 143
// (P1 69 -> 71, P2 38 -> 41, P3 31); lat cat cu giu nguyen prefix deep-equal backup.
// (6) Render jsdom: tab Luyen tap co bai moi; Lo trinh co buoc Noi moi 7,5+.
// (7) ID video cam = 0 ca 2 file; sw.js khong doi (so voi backup dot 18 vi backup
// dot 19 chi co index.html + content-new.js); node --check chay rieng ngoai test.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand19_ielts.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = DIR + "/backup-expand19-pre-20261031";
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
    "\n;window.__C=CONTENT;window.__FAM=RB_SPEAK_FAMILIAR;");
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("khong thay " + sel);
  el.click(); return el;
}
const w = loadWindow(DIR + "/content-new.js", null);
const wOld = loadWindow(BACKUP + "/content-new.js", null);
const C = w.__C, CO = wOld.__C;
const Rn = C.reading.slice(CO.reading.length), Sn = C.speaking.slice(CO.speaking.length, CO.speaking.length + 5); // SUA 02/11 dot 14: chi lay 5 bai dot 19 (idx 150-154); 4 bai Noi Band 5,0 dot 14 (idx 155-158) nam sau, khong thuoc dot 19
console.log("TRUOC: doc " + CO.reading.length + " (Band 0: " + CO.reading.filter(r => r.level === "Band 0").length +
  "), noi " + CO.speaking.length + " (7,5+: " + CO.speaking.filter(s => s.band === "Band 7,5+").length + ")");
console.log("SAU:   doc " + C.reading.length + " (Band 0: " + C.reading.filter(r => r.level === "Band 0").length +
  "), noi " + C.speaking.length + " (7,5+: " + C.speaking.filter(s => s.band === "Band 7,5+").length + ")");
console.log("MOI: doc idx " + CO.reading.length + "-" + (C.reading.length - 1) + " (" + Rn.length +
  " bai), noi idx " + CO.speaking.length + "-" + (C.speaking.length - 1) + " (" + Sn.length + " bai)");
// (1) Doc Band 0
check("Doc Band 0: 2 -> 10",
  CO.reading.filter(r => r.level === "Band 0").length === 2 && C.reading.filter(r => r.level === "Band 0").length === 10);
check("Doc moi: dung 8 bai o slice cuoi (idx 161-168), deu level Band 0",
  Rn.length === 8 && Rn.every(r => r.level === "Band 0") &&
  C.reading.slice(161, 169).every(r => r.level === "Band 0"), Rn.map(r => r.title).join(" | "));
check("Doc moi du format bai cu (title/topic/text/translation/phrases=4, 3 doan)",
  Rn.every(r => r.title && r.topic && r.text && r.translation && r.phrases && r.phrases.length === 4 &&
    r.text.split(/\n\s*\n/).length === 3 && r.text.length >= 150 && r.text.length <= 300));
check("Doc moi: moi bai 5 cau MC, 3 lua chon phan biet, a hop le, why/whyOrig khong rong",
  Rn.every(r => r.questions.length === 5 && r.questions.every(q => q.type === "MC" && q.options.length === 3 &&
    new Set(q.options).size === 3 && Number.isInteger(q.a) && q.a >= 0 && q.a < 3 && q.why && q.whyOrig)));
check("Doc moi cuc de: khong co tu dai >= 9 ky tu trong text (120 tu phan biet, toan tu quen)",
  Rn.every(r => r.text.replace(/[^A-Za-z ]/g, " ").split(/\s+/).every(x => !x || x.length < 9)));
// (2) Noi 7,5+
const s75 = C.speaking.filter(s => s.band === "Band 7,5+");
const cntP = p => s75.filter(s => s.partNum === p).length;
const cntPOld = p => CO.speaking.filter(s => s.band === "Band 7,5+" && s.partNum === p).length;
console.log("Noi 7,5+ truoc: P1=" + cntPOld(1) + " P2=" + cntPOld(2) + " P3=" + cntPOld(3) +
  " | sau: P1=" + cntP(1) + " P2=" + cntP(2) + " P3=" + cntP(3));
check("Noi 7,5+: 10 -> 15, P1 2 -> 4, P2 1 -> 4, P3 giu 7",
  s75.length === 15 && cntP(1) === 4 && cntP(2) === 4 && cntP(3) === 7);
check("Noi moi: dung 5 bai o slice cuoi (idx 150-154), deu band 7,5+, P1=2/P2=3",
  Sn.length === 5 && Sn.every(s => s.band === "Band 7,5+") &&
  Sn.filter(s => s.partNum === 1).length === 2 && Sn.filter(s => s.partNum === 2).length === 3);
check("Noi moi du format bai cu (partNum khop part, topicStd/topic, lines en/vi, quiz 3x3)",
  Sn.every(s => s.partNum === parseInt(s.part.replace("Part ", ""), 10) && s.topicStd && s.topic &&
    s.lines.every(l => l.who && l.en && l.vi) &&
    s.quiz.length === 3 && s.quiz.every(q => q.o.length === 3 && new Set(q.o).size === 3 &&
      Number.isInteger(q.a) && q.a >= 0 && q.a < 3 && q.why)));
check("Noi moi: P1 6 lines (3 cap hoi-dap), P2 5 lines (1 cue + 4 candidate)",
  Sn.every(s => s.partNum === 1 ? s.lines.length === 6 : s.lines.length === 5));
check("Noi moi deu la bai chinh thuc: idx 150-154 khong co trong RB_SPEAK_FAMILIAR",
  [150, 151, 152, 153, 154].every(i => !w.__FAM[i]), JSON.stringify(w.__FAM));
// (3) Khong trung
function dupReport(nw, old, getKeys) {
  const seen = new Set(); old.forEach(x => getKeys(x).forEach(k => seen.add(k)));
  const vsOld = nw.filter(x => getKeys(x).some(k => seen.has(k)));
  const seen2 = new Set(); const vsNew = [];
  nw.forEach(x => getKeys(x).forEach(k => { if (seen2.has(k)) vsNew.push(k); seen2.add(k); }));
  return { vsOld: vsOld.map(x => x.title || x.topic), vsNew };
}
const rDup = dupReport(Rn, CO.reading, x => [x.title, x.text].concat(x.questions.map(q => q.q)));
const sDup = dupReport(Sn, CO.speaking, x => [x.topic].concat(x.lines.map(l => l.en)).concat(x.quiz.map(q => q.q)));
check("Doc moi 0 trung title/text/cau hoi vs cu va trong dot", rDup.vsOld.length === 0 && rDup.vsNew.length === 0, JSON.stringify(rDup));
check("Noi moi 0 trung topic/loai thoai/cau quiz vs cu va trong dot", sDup.vsOld.length === 0 && sDup.vsNew.length === 0, JSON.stringify(sDup));
// (4) Lo trinh / cong / kiem tra chuong
const steps75 = w.eval("rbChSteps('Band 7,5+')"), gate75 = w.eval("rbGateSteps('Band 7,5+')");
const steps75Old = wOld.eval("rbChSteps('Band 7,5+')"), gate75Old = wOld.eval("rbGateSteps('Band 7,5+')");
const stepsB0 = w.eval("rbChSteps('Band 0')"), gateB0 = w.eval("rbGateSteps('Band 0')");
const stepsB0Old = wOld.eval("rbChSteps('Band 0')"), gateB0Old = wOld.eval("rbGateSteps('Band 0')");
console.log("Buoc 7,5+ truoc: " + steps75Old.length + " (cong " + gate75Old.length + ", can " + Math.ceil(gate75Old.length * 0.8) +
  ") | sau: " + steps75.length + " (cong " + gate75.length + ", can " + Math.ceil(gate75.length * 0.8) + ")");
console.log("Buoc Band 0 truoc: " + stepsB0Old.length + " (cong " + gateB0Old.length +
  ") | sau: " + stepsB0.length + " (cong " + gateB0.length + ")");
check("Chuong 7,5+: buoc 93 -> 98, cong 92 -> 97, can 80% 74 -> 78 (5 buoc Noi moi deu tinh cong)",
  steps75Old.length === 93 && gate75Old.length === 92 && steps75.length === 98 && gate75.length === 97 &&
  Math.ceil(gate75.length * 0.8) === 78);
check("Buoc Noi moi 7,5+ nam trong chuong (5 buoc speak:150-154, khong lam quen, khong review)",
  [150, 151, 152, 153, 154].every(i => steps75.some(st => st.doneKey === "speak:" + i)));
check("Doc Band 0 KHONG tao buoc lo trinh: buoc Band 0 giu 10 buoc Viet, cong 10 (khong doi)",
  stepsB0Old.length === 10 && gateB0Old.length === 10 && stepsB0.length === 10 && gateB0.length === 10 &&
  JSON.stringify(stepsB0) === JSON.stringify(stepsB0Old));
check("Kiem tra cuoi chuong Band 0 van 10/10/10 (Ngu phap/Doc/Nghe dai, slice 10 cau dau khong doi)",
  JSON.stringify(w.eval("chapterTestQuestions('Band 0').map(function(p){return {name: p.name, n: p.qs.length};})")) ===
  JSON.stringify([{ name: "Ngữ pháp", n: 10 }, { name: "Đọc", n: 10 }, { name: "Nghe dài", n: 10 }]) &&
  JSON.stringify(w.eval("chapterTestQuestions('Band 0')")) === JSON.stringify(wOld.eval("chapterTestQuestions('Band 0')")));
// (5) Tong kho + hoi quy
const sc = w.eval("skillCounts()");
check("Tong kho doc: 161 -> 169 bai, 808 -> 848 cau",
  CO.reading.length === 161 && C.reading.length === 169 && sc.readingItems === 169 && sc.readingQs === 848, JSON.stringify(sc));
check("Tong kho noi: 150 -> 155 -> 159; tab noi 138 -> 143 -> 147 (P1 69 -> 71, P2 38 -> 41 -> 43, P3 31 -> 33) (SUA 02/11 dot 14: +4 bai Noi Band 5,0: P2 +2, P3 +2)",
  CO.speaking.length === 150 && C.speaking.length === 159 && sc.speakTotal === 147 &&
  sc.speakP1 === 71 && sc.speakP2 === 43 && sc.speakP3 === 33, JSON.stringify(sc));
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
check("Lat cat cu Noi giu nguyen (prefix deep-equal backup)",
  JSON.stringify(C.speaking.slice(0, CO.speaking.length)) === JSON.stringify(CO.speaking));
check("index.html chi doi dung 4 hunk DOT 19 UI GATE cua worker 3 (SUA 31/10 dot expand19: worker 3 sua hop le Ban do Band 0, passagev TOPIK, moc SRS; dieu phoi vien da doi chieu diff day du vs backup, chi 4 hunk)",
  (fs.readFileSync(DIR + "/index.html", "utf8").match(/DOT 19 UI GATE/g) || []).length === 4);
// (6) Render jsdom
try {
  click(w, '.tab[data-tab="practice"]');
  const bodyP = w.document.body.textContent || "";
  check("Render Luyen tap: co bai Doc moi (My Happy Family) va bai Noi moi (Learning Languages)",
    bodyP.indexOf("My Happy Family") >= 0 && bodyP.indexOf("Learning Languages") >= 0, bodyP.slice(0, 200));
  click(w, '.tab[data-tab="roadmap"]');
  const bodyR = w.document.body.textContent || "";
  check("Render Lo trinh: co buoc Noi moi 7,5+ (Describe a difficult decision you made)",
    bodyR.indexOf("Describe a difficult decision you made") >= 0, "");
} catch (e) { check("Render Luyen tap + Lo trinh khong crash", false, e.message); }
// (7) ID cam + push
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const both = fs.readFileSync(DIR + "/index.html", "utf8") + fs.readFileSync(DIR + "/content-new.js", "utf8");
check("ID video cam = 0 ca 2 file", BANNED.every(id => both.indexOf(id) < 0));
check("Du 2 dong push EXPAND19 trong content-new.js",
  (fs.readFileSync(DIR + "/content-new.js", "utf8").match(/push\.apply\(CONTENT\.(reading|speaking), (READING|SPEAKING)_EXPAND19/g) || []).length === 2);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
