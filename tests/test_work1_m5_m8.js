// Test Work1 M5-M8 (29/10/2026): vocabBoxJudge boxDay (SUA v58: duegame da go, test truc tiep ham), khoa nut ZH theo nghe that,
// khoa Start nghe toi khi bam Nghe, tab Luyen tap khong nhan doi Roleplay.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const click = (w, s) => { const el = w.document.querySelector(s); if (el) el.click(); };
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { w, html };
}
function toZh(w) { click(w, '[data-track-switch="zh"]'); }
function cardBox(w) { return w.eval("state.cards['s0:0'].box"); }
function cardDue(w) { return w.eval("state.cards['s0:0'].due"); }

console.log("\n== M5: vocabBoxJudge theo luat boxDay (SUA 04/11 dot v58: duegame da go, test truc tiep ham dung cho buoi on SRS) ==");
{
  const { w } = loadWindow();
  const xp0 = w.eval("state.xp");
  w.eval("state.cards['s0:0'] = " + JSON.stringify({ box: 3, due: w.eval("todayStr()") }));
  w.eval("vocabBoxJudge('s0:0', false)");
  check("M5b sai dung ngay: GIU nac 3, hen mai, khong XP", cardBox(w) === 3 && cardDue(w) === w.eval("addDaysStr(todayStr(),1)") && w.eval("state.xp") === xp0, "box=" + cardBox(w) + " due=" + cardDue(w));
}
{
  const { w } = loadWindow();
  const xp0 = w.eval("state.xp");
  w.eval("state.cards['s0:0'] = " + JSON.stringify({ box: 3, due: w.eval("todayStr()") }));
  w.eval("vocabBoxJudge('s0:0', true, {noXp:true})");
  check("M5c dung lan dau (noXp nhu duong game cu): len nac 4, hen +14 ngay, khong +1 XP rieng", cardBox(w) === 4 && cardDue(w) === w.eval("addDaysStr(todayStr(),14)") && w.eval("state.xp") === xp0, "box=" + cardBox(w) + " due=" + cardDue(w) + " xp=" + w.eval("state.xp"));
}
{
  const { w } = loadWindow();
  w.eval("state.cards['s0:0'] = " + JSON.stringify({ box: 3, due: w.eval("todayStr()"), boxDay: w.eval("todayStr()") }));
  w.eval("vocabBoxJudge('s0:0', true)");
  check("M5d dung lan 2 trong ngay (boxDay=hom nay): KHONG tang nac nua", cardBox(w) === 3, "box=" + cardBox(w));
}

console.log("\n== M6: nut ZH Da luyen xong khoa theo nghe that ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhSpeak', idx:0})");
  const btn0 = w.document.querySelector("#zhSpeakDone");
  check("M6a Noi: chua nghe gi thi nut khoa", !!btn0 && btn0.disabled === true);
  click(w, "#zhSpeakDone");
  check("M6b bam nut khoa khong ghi done", !w.eval("!!state.zhDone['zhSpeak:chaohoi']"));
  for (let i=0;i<4;i++){ const b=w.document.querySelector("[data-zhspeakline]"); if(b)b.click(); const n=w.document.querySelector("[data-zhspnext]"); if(n)n.click(); } /* SUA 11/12 v294: 1 luot/man */
  check("M6c nghe du 4 luot thi nut mo", w.document.querySelector("#zhSpeakDone").disabled === false);
  click(w, "#zhSpeakDone");
  check("M6d bam nut mo: tong ket + ghi done +10 XP lan dau", (w.document.body.textContent || "").includes("Xong kịch bản nói!") && w.eval("!!state.zhDone['zhSpeak:chaohoi']") === true, "done=" + w.eval("!!state.zhDone['zhSpeak:chaohoi']"));
}
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("lessonStart = Date.now(); openLesson({type:'zhRole', idx:0})");
  click(w, "#zhRoleStart");
  const btn0 = w.document.querySelector("#zhRoleDone");
  check("M6e Nhap vai: chua nghe gi thi nut khoa", !!btn0 && btn0.disabled === true);
  click(w, "#zhRoleDone");
  check("M6f bam nut khoa khong ghi done", !w.eval("!!state.zhDone['zhRole:cuahang']"));
  qa(w, "[data-zhroleline]").forEach(b => b.click());
  check("M6g nghe du luot doi tac thi nut mo", w.document.querySelector("#zhRoleDone").disabled === false);
  click(w, "#zhRoleDone");
  check("M6h bam nut mo: tong ket + ghi done", (w.document.body.textContent || "").includes("luyện xong tình huống") && w.eval("!!state.zhDone['zhRole:cuahang']") === true);
}

console.log("\n== M7: khoa Start toi khi bam Nghe ==");
{
  const { w } = loadWindow();
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nut [data-skilllisten] o cum G3 bi park luc mo tab — mo cum truoc roi moi bam. */
  (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  click(w, '[data-skilllisten="0"]');
  click(w, "#lisTheoryGo");
  check("M7a nghe ngan: chua bam Nghe thi Start khoa", !!w.document.querySelector("#lisStart") && w.document.querySelector("#lisStart").disabled === true);
  click(w, "#lisStart");
  check("M7b bam Start khoa khong vao quiz", !w.document.querySelector("#quizBox .q-opt, #quizBox #quizInp"));
  click(w, "#lisPlay");
  check("M7c bam Nghe 1 lan thi Start mo", w.document.querySelector("#lisStart").disabled === false);
  click(w, "#lisStart");
  check("M7d bam Start sau khi Nghe thi vao quiz 3 lua chon", qa(w, "#quizBox .q-opt").length === 3, "opts=" + qa(w, "#quizBox .q-opt").length);
}
{
  const { w } = loadWindow();
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nut [data-skilllistenlong] o cum G3 bi park luc mo tab — mo cum truoc roi moi bam (cung goc M7a). */
  (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  click(w, '[data-skilllistenlong="0"]');
  click(w, "#lpTheoryGo");
  check("M7e nghe dai: chua bam Nghe thi Lam bai khoa", !!w.document.querySelector("#lpStart") && w.document.querySelector("#lpStart").disabled === true);
  click(w, "#lpStart");
  check("M7f bam Lam bai khoa khong vao quiz", !w.document.querySelector("#quizBox .q-opt, #quizBox #quizInp"));
  click(w, "#lpPlay");
  click(w, "#lpStart");
  check("M7g bam Nghe roi Lam bai thi vao quiz", !!w.document.querySelector("#quizBox .q-opt, #quizBox #quizInp"));
}

console.log("\n== M8: tab Luyen tap khong nhan doi Roleplay ==");
{
  const { w } = loadWindow();
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nut [data-skillspeak]/[data-skillroleplay] o cum G3 bi park luc mo tab — mo het cum truoc roi moi dem (khoi phuc hanh vi v299). */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  const c = w.eval("skillCounts()");
  check("M8a dem tab: noi 166 = P1 78 + P2 48 + P3 40 (SUA 19/12 v308: 156=75+45+36 -> 166=78+48+40 do Đợt A; SUA 05/12 v284: +1 bai Noi P3 'Debate Culture - Van hoa tranh luan' (v284-13, Band 7,0); SUA 31/10 dot expand15: +8 bai Band 0 vao P1; SUA 31/10 dot expand18: +21 bai Noi, P3 khong doi; SUA 31/10 dot expand19: +2 P1 +3 P2 o 7,5+; SUA 02/11 dot 14: +2 P2 +2 P3 o Band 5,0); SUA 06/12 v285: 156=75+45+36 do +4 bai Noi van hoa v285-012", c.speakTotal === 166 && c.speakP1 === 78 && c.speakP2 === 48 && c.speakP3 === 40, JSON.stringify(c));
  const spBtns = qa(w, "[data-skillspeak]").map(b => +b.dataset.skillspeak);
  check("M8b nut Noi o tab dung 166, khong co idx 33-44 (SUA 19/12 v308: 156 -> 166 do Đợt A; SUA 05/12 v284: tab 151->152 do +1 bai Noi P3 v284-13; SUA 31/10 dot expand15: tab 117, van an idx 33-44; SUA 31/10 dot expand18: tab 138; SUA 31/10 dot expand19: tab 143; SUA 02/11 dot 14: tab 147); SUA 06/12 v285: 152->156 do +4 bai Noi van hoa v285-012", spBtns.length === 166 && !spBtns.some(i => i >= 33 && i <= 44), "n=" + spBtns.length);
  check("M8c nut Nhap vai van du 91 (SUA 05/12 v284: 86->87 do +1 kich ban nhap vai 'Van hoa tranh luan' v284-13); SUA 06/12 v285: 87->91 do +4 kich ban nhap vai van hoa v285-012", qa(w, "[data-skillroleplay]").length === 91, "n=" + qa(w, "[data-skillroleplay]").length);
  check("M8d tieu de tab ghi 166 kich ban (SUA 19/12 v308: 156 -> 166 do Đợt A; SUA 05/12 v284: 151->152 do +1 bai Noi P3 v284-13; SUA 31/10 dot expand15; SUA 31/10 dot expand18: tab 138; SUA 31/10 dot expand19: tab 143; SUA 02/11 dot 14: tab 147); SUA 06/12 v285: 152->156 do +4 bai Noi van hoa v285-012", (w.document.body.textContent || "").includes("Nói — 166 kịch bản"));
  const bands = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];
  const tot = w.eval(JSON.stringify(bands) + ".reduce((a,b) => a + rbChSteps(b).length, 0)");
  const gate = w.eval(JSON.stringify(bands) + ".reduce((a,b) => a + rbGateSteps(b).length, 0)");
  /* SUA 29/10 (spec 4): tong buoc/cung 1127/1108 -> 1139/1120 (+12 bo moi). */
  check("M8e tong buoc/cung: 1803/1783 (SUA 19/12 v308: 1652/1632 -> 1803/1783 do Đợt A mo rong Band 2,0/3,0/4,0/5,5; SUA 18/12 v306: 1651/1631->1652/1632 do +1 muc pie Band 7,0 (xem W1 test_expand16); SUA 15/12 v303 L-09/L-10: 1650/1631->1651/1631 do +1 buoc on xen ke (reviewMid) o Band 7,0; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1647/1628->1650/1631; SUA 05/12 v284: 1624/1605->1635/1616 do +1 bai Doc +8 bo Nghe dai LP +1 bai Noi +1 nhap vai (v284-13); SUA 05/12 v282: 1614/1595->1624/1605 do +10 bo Nghe dai §6.8; SUA 04/12 v281: 1613/1594->1614/1595 do +1 bo so dem v280; SUA 04/12 v279: 1609/1590->1613/1594 do +4 thu Task 1 GT; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 buoc/+2 cong (Band 6,5 + Band 7,0), 1607/1588->1609/1590; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 1606/1587 -> 1607/1588; SUA 28/11 v265: +6 buoc/+6 cong labelling; SUA 31/10 dot expand15: +18 bai Doc; SUA 31/10 dot expand18: +112 buoc; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: +1 buoc/cung do +1 muc ngu phap EN vao Band 5,0); SUA 06/12 v285: 1635/1616->1647/1628 do +12 buoc van hoa v285-012 (Doc/Noi/Nhap vai moi +4)", tot === 1803 && gate === 1783, tot + "/" + gate);
  check("M8f tong ban Noi 178 (SUA 19/12 v308: 168 -> 178 do Đợt A them 10 bai Noi; SUA 05/12 v284: 163->164 do +1 bai Noi P3 'Debate Culture' v284-13; SUA 31/10 dot expand15: goc 129 = 121 + 8 bai Band 0; SUA 31/10 dot expand18: 129 + 21 bai moi, chi an o tab 12 ban Roleplay, khong xoa; SUA 31/10 dot expand19: +5 bai Noi 7,5+; SUA 02/11 dot 14: +4 bai Noi Band 5,0); SUA 06/12 v285: 164->168 do +4 bai Noi van hoa v285-012", w.eval("__TEST_CONTENT.speaking.length") === 178);
}

console.log("\nTỔNG: " + (total - fails) + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
