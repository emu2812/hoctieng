/* Probe phan loai FAIL pha 3: khong sua file that, chi in so lieu. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { var l = w.document.querySelector("#landGuest"); if (l) l.click(); var e = w.document.querySelector("#landEn"); if (e) e.click(); } catch (err) {}
  return w;
}
const w = loadWindow();
const C = w.__TEST_CONTENT;
const cnt = (arr, st) => w.eval(arr + ".filter(function(x){return x.stage===" + st + ";}).length");
console.log("MODULES per stage (G/R/L/S/RO/W/total):");
for (let st = 1; st <= 6; st++) {
  const g = cnt("ZH_GRAMMAR", st), r = cnt("ZH_READING", st), l = cnt("ZH_LISTENING", st), s = cnt("ZH_SPEAK", st), ro = cnt("ZH_ROLE", st), wr = cnt("ZH_WRITE", st);
  console.log(" stage" + st + ": " + [g, r, l, s, ro, wr].join("/") + " = " + (g + r + l + s + ro + wr));
}
console.log("MODULES total: G" + w.eval("ZH_GRAMMAR.length") + " R" + w.eval("ZH_READING.length") + " L" + w.eval("ZH_LISTENING.length") + " S" + w.eval("ZH_SPEAK.length") + " RO" + w.eval("ZH_ROLE.length") + " W" + w.eval("ZH_WRITE.length"));
const R4 = w.eval("ZH_READING.filter(function(x){return x.stage===4;})");
console.log("READ s4: n=" + R4.length + " qs=" + R4.map(r => (r.questions || []).length).join(",") + " allFields=" + R4.every(r => r.text && r.pinyin && r.vi));
const L4 = w.eval("ZH_LISTENING.filter(function(x){return x.stage===4;})");
console.log("LISTEN s4: n=" + L4.length + " lines=" + L4.map(r => (r.lines || []).length).join(",") + " qs=" + L4.map(r => (r.questions || []).length).join(","));
const RO4 = w.eval("ZH_ROLE.filter(function(x){return x.stage===4;})");
const W4 = w.eval("ZH_WRITE.filter(function(x){return x.stage===4;})");
console.log("ROLE s4: n=" + RO4.length + " turns=" + RO4.map(r => (r.turns || []).length).join(","));
console.log("WRITE s4: n=" + W4.length + " kinds=" + W4.map(r => r.kind || r.type || "?").join(","));
console.log("WRITE s5 kinds=" + w.eval("ZH_WRITE.filter(function(x){return x.stage===5;})").map(r => r.kind || r.type || "?").join(","));
console.log("MOCK totals: HSK2=" + w.eval("zhMockBuild(2).total") + " HSK3=" + w.eval("zhMockBuild(3).total") + " HSK5=" + w.eval("zhMockBuild(5).total") + " HSK6=" + w.eval("zhMockBuild(6).total"));
console.log("CT totals: s2=" + w.eval("zhChapterTestQuestions(2).reduce(function(a,p){return a+p.qs.length;},0)") + " s3=" + w.eval("zhChapterTestQuestions(3).reduce(function(a,p){return a+p.qs.length;},0)") + " s5=" + w.eval("zhChapterTestQuestions(5).reduce(function(a,p){return a+p.qs.length;},0)"));
/* zhset buttons */
w.eval("state.track='zh'; go('practice');");
const zhbtns = [...w.document.querySelectorAll("[data-zhset]")].map(el => el.getAttribute("data-zhset"));
console.log("ZHSET buttons: n=" + zhbtns.length + " vals=" + zhbtns.join(","));
const zv = w.eval("__TEST_CONTENT.zhVocab");
console.log("ZHVOCAB: n=" + zv.length + " ids=" + zv.map((s, i) => i + ":" + (s.id || "?") + "/" + s.hsk).join(" "));
const seq1 = w.eval("zhStageSeq(1)");
console.log("SEQ1: n=" + seq1.length + " " + JSON.stringify(seq1).slice(0, 600));
const seq2 = w.eval("zhStageSeq(2)");
console.log("SEQ2: n=" + seq2.length);
/* typing + vocabset buttons (EN practice) */
w.eval("state.track='en'; go('practice');");
console.log("VOCABSET buttons: n=" + w.document.querySelectorAll("[data-vocabset]").length);
console.log("TYPING nentang: " + w.eval("typingSets('nentang').length") + " coban: " + w.eval("typingSets('coban').length") + " nangcao: " + w.eval("typingSets('nangcao').length"));
/* EN vocab dup breakdown */
const v = C.vocab;
const oldW = new Set(); v.slice(0, 81).forEach(s => s.cards.forEach(c => oldW.add(c.w.toLowerCase())));
const mid = v.slice(81, 95), p3 = v.slice(95);
function dupInfo(sets) {
  const seen = new Map(), dups = [];
  sets.forEach(s => s.cards.forEach(c => { const k = c.w.toLowerCase(); if (seen.has(k)) dups.push(k + "@" + s.title); else seen.set(k, 1); }));
  return { distinct: seen.size, dups: [...new Set(dups)] };
}
console.log("EN vocab total sets=" + v.length + " cards=" + v.reduce((a, s) => a + s.cards.length, 0));
console.log("EN slice81-95 (phase2): " + JSON.stringify(dupInfo(mid)));
console.log("EN slice95+ (phase3): " + JSON.stringify(dupInfo(p3)));
const p3vsOld = new Set(); p3.forEach(s => s.cards.forEach(c => { if (oldW.has(c.w.toLowerCase())) p3vsOld.add(c.w); }));
console.log("EN phase3 vs old81 overlap: " + [...p3vsOld].join(","));
const midW = new Set(); mid.forEach(s => s.cards.forEach(c => midW.add(c.w.toLowerCase())));
const p3vsMid = new Set(); p3.forEach(s => s.cards.forEach(c => { if (midW.has(c.w.toLowerCase())) p3vsMid.add(c.w); }));
console.log("EN phase3 vs phase2 overlap: " + [...p3vsMid].join(","));
/* ZH dup breakdown */
const old8 = zv.slice(0, 8), rest = zv.slice(8), p3z = zv.slice(18);
function zhDup(sets) {
  const seen = new Set(), d = [];
  sets.forEach(s => s.cards.forEach(c => { if (seen.has(c.han)) d.push(c.han + "@" + (s.id || s.title)); else seen.add(c.han); }));
  return { distinct: seen.size, dups: [...new Set(d)] };
}
console.log("ZH slice8+ : " + JSON.stringify(zhDup(rest)));
console.log("ZH slice18+ (phase3 only): " + JSON.stringify(zhDup(p3z)));
const restNoP3 = zv.slice(8, 18);
const setA = new Set(); restNoP3.forEach(s => s.cards.forEach(c => setA.add(c.han)));
const cross = new Set(); p3z.forEach(s => s.cards.forEach(c => { if (setA.has(c.han)) cross.add(c.han); }));
console.log("ZH phase3 vs phase2-sets overlap: " + [...cross].join(","));
const starterHans = new Set(w.eval("ZH_STARTER.cards").map(c => c.han));
const vsStarter = new Set(); p3z.forEach(s => s.cards.forEach(c => { if (starterHans.has(c.han)) vsStarter.add(c.han); }));
console.log("ZH phase3 vs starter overlap: " + [...vsStarter].join(","));
/* p3 set ids for note fix */
p3z.forEach((s, i) => console.log("P3ZH " + (18 + i) + " id=" + s.id + " hsk=" + s.hsk + " noteHasKhongPhaiXacNhan=" + (s.hskNote || "").includes("không phải xác nhận")));
