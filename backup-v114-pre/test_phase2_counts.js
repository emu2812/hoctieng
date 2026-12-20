/* PHA 2 — test dem so luong + hanh vi (khong sua test cu).
   (a) Thi thu IELTS: Doc du 40 cau/moc x 4 moc, tu pool readingMock tu soan.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase2_counts.js */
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
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
const probe = `
;window.__P2 = (function(){
  var out = {};
  out.mock = {};
  ["4.5","5.5","6.5","7.5"].forEach(function(m){
    var mr = buildMockRun(m);
    out.mock[m] = { read: mr.read.n, passages: mr.read.passages.map(function(r){ return { title: r.title, level: r.level, qs: r.questions.length }; }) };
  });
  out.readingMock = { items: (CONTENT.readingMock||[]).length, qs: (CONTENT.readingMock||[]).reduce(function(a,r){ return a + r.questions.length; }, 0) };
  out.readingOld = { items: CONTENT.reading.length, qs: CONTENT.reading.reduce(function(a,r){ return a + r.questions.length; }, 0) };
  out.badQs = [];
  (CONTENT.readingMock||[]).forEach(function(r){
    if (!r.text || !r.translation || !(r.phrases||[]).length) out.badQs.push(r.title + ": thieu text/translation/phrases");
    (r.questions||[]).forEach(function(q, i){
      var opts = q.o || q.options;
      if (!q.q || !q.why) out.badQs.push(r.title + "#" + i + ": thieu q/why");
      if (opts && (q.a < 0 || q.a >= opts.length)) out.badQs.push(r.title + "#" + i + ": dap an ngoai pham vi");
      if (!opts && !q.answer) out.badQs.push(r.title + "#" + i + ": khong co options lan answer");
    });
  });
  return out;
})();
`;
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + probe);
const P = w.__P2;
["4.5", "5.5", "6.5", "7.5"].forEach(function (m) {
  check("P2a mock " + m + ": Doc du 40 cau, 3 bai", P.mock[m].read === 40 && P.mock[m].passages.length === 3, JSON.stringify(P.mock[m]));
});
check("P2a pool readingMock: 21 bai / 280 cau (SUA 30/10: 12 + 9 bai Band 5,0/6,0/7,0)", P.readingMock.items === 21 && P.readingMock.qs === 280, JSON.stringify(P.readingMock));
/* PHA 3: kho Doc 78/393 -> 120/603 (probe test_phase3_counts); "readingOld" o day
   thuc chat dem tong kho Doc hien tai, khong phai ban cu — doi ten y nghia o nhan. */
/* SUA 28/10 (dot trung): pin cu 120/603 da loi thoi truoc dot nay (lo trinh chuan them 3 bai Doc = 15 cau; do lai tren backup truoc dot cung la 123/618) — cap nhat ve so that. */
  check("P2a kho Doc hien tai: 169 bai / 848 cau (SUA 31/10 dot expand15: 143 + 18; SUA 31/10 dot expand19: +8 bai Band 0)", P.readingOld.items === 169 && P.readingOld.qs === 848, JSON.stringify(P.readingOld));
check("P2a moi cau mock deu co q/why/dap an hop le", P.badQs.length === 0, P.badQs.slice(0, 5).join(" | "));
// ---- Suite P2a-flow: chay that phan Doc thi thu 4.5 (13+13+14=40) ----
{
  const w2 = (function () {
    const dom2 = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
    const w2 = dom2.window;
    w2.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
    w2.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
    try { const g = w2.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w2.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
    return w2;
  })();
  const qa2 = (sel) => [...w2.document.querySelectorAll(sel)];
  w2.eval("go('practice')");
  const mb = w2.document.querySelector('[data-mocktest="4.5"]');
  if (mb) mb.click();
  const st = w2.document.querySelector("#mkStart");
  if (st) st.click();
  // Bo qua phan Nghe de test rieng phan Doc (Nghe da du 40 tu truoc).
  w2.eval("mockRun.stage='read'; mockRun.times.readStart=Date.now(); render();");
  let flowOk = true, flowQs = 0;
  for (let p = 0; p < 3; p++) {
    const qs = w2.eval("mockRun.read.passages[mockRun.read.pi].questions");
    if (!qs) { flowOk = false; break; }
    flowQs += qs.length;
    qs.forEach((q, qi) => { const b = w2.document.querySelector('[data-examopt="' + qi + ':' + q.a + '"]'); if (b) b.click(); });
    const sub = w2.document.querySelector("#examReadSubmit"); if (sub) sub.click();
    const cont = w2.document.querySelector("#examReadContinue"); if (cont) cont.click(); else { flowOk = false; break; }
  }
  const readC = w2.eval("mockRun.read.c"), stageAfter = w2.eval("mockRun.stage");
  check("P2a-flow Doc thi thu 4.5 chay het 3 bai, dung 40/40, sang phan Viet", flowOk && flowQs === 40 && readC === 40 && stageAfter === "write", "flowQs=" + flowQs + " read.c=" + readC + " stage=" + stageAfter);
}
// ---- Suite P2b: mo cong chang 4 (kiem tra cuoi chang + thi thu), giu chan 1/5/6 ----
{
  const w3 = (function () {
    const dom3 = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
    const w3 = dom3.window;
    w3.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
    w3.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
    try { const g = w3.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w3.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
    return w3;
  })();
  const txt3 = (sel) => { const el = w3.document.querySelector(sel); return el ? el.textContent : ""; };
  const qa3 = (sel) => [...w3.document.querySelectorAll(sel)];
  const map4 = w3.eval("zhChapterTestMapHTML(4)");
  check("P2b ban do chang 4 co nut kiem tra (khong con 'chua co')", map4.includes('data-zhchaptertest="4"') && map4.indexOf("chưa có") < 0, map4.slice(0, 200));
  const exam4 = w3.eval("zhPracticeExamHTML()");
  check("P2b muc thi thu liet ke chang 4 (kiem tra + mock)", exam4.includes('data-zhchaptertest="4"') && exam4.includes('data-zhmock="4"'), exam4.slice(0, 300));
  // Chay that kiem tra cuoi chang 4: danh dau xong 80% buoc chang 4 roi tra loi dung het.
  w3.eval("state.track='zh'; var seq=zhStageSeq(4); seq.forEach(function(s){ if(s.target.lesson.type==='zhVocab'){ state.zhPos[s.target.lesson.setKey]=999; } else { var k=s.target.lesson.type; var arr={zhGram:ZH_GRAMMAR,zhRead:ZH_READING,zhListen:ZH_LISTENING,zhSpeak:ZH_SPEAK,zhRole:ZH_ROLE,zhWrite:ZH_WRITE}[k]; if(arr) state.zhDone[k+':'+arr[s.target.lesson.idx].id]=true; } }); saveState();");
  w3.eval("lessonStart=Date.now(); openLesson({type:'zhChapterTest', stage:4})");
  /* SUA 28/10 (dot trung T-V1): kiem tra chang xao dap an luc render — bam theo TEXT. */
  /* SUA 30/10 dot expand2: kiem tra cuoi chang len 30 cau nen vong tra loi 25 -> 30. */
  for (let i = 0; i < 30; i++) {
    const b = qa3("[data-zhq]"); if (!b.length) break;
    const qs = w3.eval("curLesson.qs"), qi = w3.eval("curLesson.qi");
    if (!qs || qi >= qs.length) break;
    const correct = qs[qi].o[qs[qi].a];
    const btn = b.find((x) => (x.textContent || "") === correct);
    if (!btn) throw new Error("khong thay nut dap an dung cau " + (qi + 1));
    btn.click();
    const nx = w3.document.querySelector("#zhQuizNext"); if (nx) nx.click(); else break;
  }
  check("P2b kiem tra cuoi chang 4 chay that va ghi da qua", w3.eval("!!(state.zhChapterTestDone||{})[4]") === true, "done4=" + w3.eval("!!(state.zhChapterTestDone||{})[4]"));
  // Thi thu HSK4: hub that, khong phai man "chua co".
  w3.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhMock', hsk:4})");
  const hub4 = txt3("#app");
  check("P2b thi thu HSK4 hien hub that (Nghe 32 + nut Bat dau, SUA 30/10 dot expand3: du cau theo de mau)", hub4.includes("Bắt đầu thi thử") && hub4.includes("32 câu"), hub4.slice(0, 220));
  // MO CONG 13:11 27/10 (Bui chon "Day pha 3 va mo cong chang 5/6 luon"): lat co chu y
  // tu 2 assert cu "van chan" sang mo cong — chang 5 mo man cho 80% (khong ghi qua
  // khi chua du buoc), thi thu HSK5 hien hub that. Chi chang 1 van giu chan.
  w3.eval("lessonStart=Date.now(); openLesson({type:'zhChapterTest', stage:5})");
  check("P2b kiem tra chang 5 DA MO (man cho 80%, khong 'chua co', khong ghi qua)", txt3("#app").includes("80%") && txt3("#app").indexOf("chưa có") < 0 && w3.eval("!!(state.zhChapterTestDone||{})[5]") !== true, txt3("#app").slice(0, 200));
  w3.eval("lessonStart=Date.now(); openLesson({type:'zhMock', hsk:5})");
  check("P2b thi thu HSK5 DA MO (hien hub that, khong 'chua co')", txt3("#app").includes("Bắt đầu thi thử") && txt3("#app").indexOf("chưa có") < 0, txt3("#app").slice(0, 200));
}
// ---- Suite P2c: phan he chang 5 (moi chang du bo nhu chang 4) ----
{
  const cnt = (arr, st) => w.eval(arr + ".filter(function(x){return x.stage===" + st + ";}).length");
  /* PHA 3: chang 5 du bo moi G8 R6 L7 S8 RO6 W6 = 41 muc; thi thu HSK5 24 -> 25 cau
     (them cau Viet tu module moi); kiem tra cuoi chang len 30 cau (SUA 30/10 dot expand2: 10+10+10). */
  check("P2c chang 5 du bo (SUA 31/10 dot 17: G8 R10 L10 S10 RO6 W10; cu L9 S8 W6; SUA 03/11 dot (e2): G10 W12)", cnt("ZH_GRAMMAR", 5) === 10 && cnt("ZH_READING", 5) === 10 && cnt("ZH_LISTENING", 5) === 10 && cnt("ZH_SPEAK", 5) === 10 && cnt("ZH_ROLE", 5) === 6 && cnt("ZH_WRITE", 5) === 12, "G" + cnt("ZH_GRAMMAR", 5) + " R" + cnt("ZH_READING", 5) + " L" + cnt("ZH_LISTENING", 5) + " S" + cnt("ZH_SPEAK", 5) + " RO" + cnt("ZH_ROLE", 5) + " W" + cnt("ZH_WRITE", 5));
  const ct5 = w.eval("zhChapterTestQuestions(5).reduce(function(a,p){return a+p.qs.length;},0)");
  const mk5 = w.eval("zhMockBuild(5).total");
  check("P2c kiem tra cuoi chang 5 = 30 cau, thi thu HSK5 = 79 cau (SUA 01/11 dot noi-dung-giai-tri: Viet 2->9)", ct5 === 30 && mk5 === 79, "CT5=" + ct5 + " mock5=" + mk5);
  const bad5 = w.eval("(function(){var b=[];ZH_GRAMMAR.filter(function(x){return x.stage===5;}).forEach(function(g){if(!g.quiz||g.quiz.length!==6)b.push(g.id);});ZH_READING.filter(function(x){return x.stage===5;}).forEach(function(r){if(!r.questions||r.questions.length<5||!r.pinyin||!r.text)b.push(r.id);});ZH_LISTENING.filter(function(x){return x.stage===5;}).forEach(function(l){if(!l.questions||l.questions.length<4)b.push(l.id);});ZH_SPEAK.filter(function(x){return x.stage===5;}).forEach(function(s){if(!s.lines||s.lines.length<4)b.push(s.id);});ZH_ROLE.filter(function(x){return x.stage===5;}).forEach(function(r){if(!r.turns||r.turns.length<6)b.push(r.id);});return b.join(',');})()");
  check("P2c moi muc chang 5 du truong (quiz 6, doc 5 cau + pinyin, nghe 4 cau, noi >=4 luot, nhap vai >=6 luot)", bad5 === "", bad5);
  const ids5 = w.eval("(function(){var a=[];['ZH_GRAMMAR','ZH_READING','ZH_LISTENING','ZH_SPEAK','ZH_ROLE','ZH_WRITE'].forEach(function(n){eval(n).filter(function(x){return x.stage===5;}).forEach(function(x){a.push(x.id);});});return a;})()");
  const dup5 = ids5.filter((v, i) => ids5.indexOf(v) !== i);
  /* PHA 3: chap nhan them tien to p3- (quy uoc id batch pha 3); tinh duy nhat giu nguyen (dup=0). */
  check("P2c id chang 5 duy nhat, deu tien to s5- hoac p3- hoac zh17 hoac e2- (SUA 31/10 dot 17: bai moi dot 17 dung tien to zh17 — id that la zh17l-/zh17s-/zh17w-, khong co gach noi sau 17; SUA 03/11 dot (e2): bai moi dung tien to e2-; van giu kiem tra id duy nhat dup = rong va dung chang qua truong stage)", dup5.length === 0 && ids5.every((id) => id.indexOf("s5-") === 0 || id.indexOf("p3-") === 0 || id.indexOf("zh17") === 0 || id.indexOf("e2-") === 0), "ids=" + ids5.length + " dup=" + dup5.join(","));
  const cnt6 = (arr) => w.eval(arr + ".filter(function(x){return x.stage===6;}).length");
  /* PHA 3: chang 6 du bo moi G8 R6 L7 S8 RO6 W6 = 41 muc (nhu chang 5). */
  check("P2c chang 6 du bo (SUA 31/10 dot 17: G8 R10 L10 S10 RO6 W10; cu R8 S8 W7; SUA 03/11 dot (e2): G10 W12)", cnt6("ZH_GRAMMAR") === 10 && cnt6("ZH_READING") === 10 && cnt6("ZH_LISTENING") === 10 && cnt6("ZH_SPEAK") === 10 && cnt6("ZH_ROLE") === 6 && cnt6("ZH_WRITE") === 12, "G" + cnt6("ZH_GRAMMAR") + " R" + cnt6("ZH_READING") + " L" + cnt6("ZH_LISTENING") + " S" + cnt6("ZH_SPEAK") + " RO" + cnt6("ZH_ROLE") + " W" + cnt6("ZH_WRITE"));
  const ct6 = w.eval("zhChapterTestQuestions(6).reduce(function(a,p){return a+p.qs.length;},0)");
  const mk6 = w.eval("zhMockBuild(6).total");
  check("P2c kiem tra cuoi chang 6 = 30 cau, thi thu HSK6 = 90 cau (SUA 01/11 dot noi-dung-giai-tri: Viet 2->10)", ct6 === 30 && mk6 === 90, "CT6=" + ct6 + " mock6=" + mk6);
  const ids6 = w.eval("(function(){var a=[];['ZH_GRAMMAR','ZH_READING','ZH_LISTENING','ZH_SPEAK','ZH_ROLE','ZH_WRITE'].forEach(function(n){eval(n).filter(function(x){return x.stage===6;}).forEach(function(x){a.push(x.id);});});return a;})()");
  const dup6 = ids6.filter((v, i) => ids6.indexOf(v) !== i);
  check("P2c id chang 6 duy nhat, deu tien to s6- hoac p3- hoac zh17 hoac e2- (SUA 31/10 dot 17: bai moi dot 17 dung tien to zh17 — id that la zh17r-/zh17s-/zh17w-, khong co gach noi sau 17; SUA 03/11 dot (e2): bai moi dung tien to e2-; van giu kiem tra id duy nhat dup = rong va dung chang qua truong stage)", dup6.length === 0 && ids6.every((id) => id.indexOf("s6-") === 0 || id.indexOf("p3-") === 0 || id.indexOf("zh17") === 0 || id.indexOf("e2-") === 0), "ids=" + ids6.length + " dup=" + dup6.join(","));
}
console.log("\nTONG PHA 2 (a): " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
