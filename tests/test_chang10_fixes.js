/* Chang 10 — probe cho F1-F4 (kiem TREN DOM DA RENDER):
   F1: buoc 4 tu vung EN + TC — may khong mic/camera (mrSupported()=false)
       thi nut "Sang buoc go" co ngay, bam thi sang buoc 5.
   F2: Shadowing buoc 4-8 co dong goi y nut sang buoc.
   F3: trang chu khach moi — the CHAO BAN MOI gioi thieu 2812.
   F4: thi dot Noi/Viet — khach bam "Luu ket qua" thi luu that ban nhap
       (state.phasePending) + ve hub; VIP chua cham AI thi khong luu nhap.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_chang10_fixes.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
let pass = 0, fail = 0;
function check(name, ok, detail) { if (ok) { pass++; console.log("PASS: " + name); } else { fail++; console.log("FAIL: " + name + (detail ? " — " + detail : "")); } }
function q(w, sel) { return w.document.querySelector(sel); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function appTxt(w) { return (w.document.querySelector("#app") || { textContent: "" }).textContent; }

function loadWindow(withMic) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (withMic) {
    try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (v304 S1) #landGuest/#landEn + #onbSkip da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding — khach van la khach. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function answerChoice(w, attr, bank, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('" + bank + "', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  click(w, '[data-' + attr + '="' + a + '"]');
}
function toStep4En(w) {
  w.eval("lessonStart = Date.now(); openLesson({type:'vocab', setIdx:0})");
  click(w, "#vocabHeardNext");
  answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
  click(w, "#vocabChoiceNext");
  answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 2);
  click(w, "#vocabChoiceNext");
}
function toStep4Tc(w) {
  const id = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
  w.eval("state.track='tc'; tcOpenStep('" + id + "', 'practice');");
  click(w, "#ttHeardNext");
  answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + id + "').cards[0]", "tcTpVocab5Set('tc','" + id + "').cards", 0, 1);
  click(w, "#ttChoiceNext");
  answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + id + "').cards[0]", "tcTpVocab5Set('tc','" + id + "').cards", 0, 2);
  click(w, "#ttChoiceNext");
}

/* ============ F1 EN: may KHONG mic/camera ============ */
{
  const w = loadWindow(false);
  check("F1a EN: jsdom khong mediaDevices -> mrSupported()=false", w.eval("mrSupported()") === false);
  toStep4En(w);
  check("F1b EN buoc 4 (chua doc): nut 'Sang buoc go' CO NGAY", !!q(w, "#vocabPronNext"), appTxt(w).slice(0, 120));
  check("F1c EN buoc 4 (v124): dong giai thich noi ro may khong mic (\"Máy này không có mic để ghi âm…\"), khong nhac camera", appTxt(w).indexOf("Máy này không có mic để ghi âm") >= 0 && appTxt(w).indexOf("không có mic/camera") < 0);
  click(w, "#vocabPronNext");
  check("F1d EN (v118b): bam nut thi sang buoc 5 (o go #vocabTypeInp)", !!q(w, "#vocabTypeInp"));
}
/* F1 EN doi chung: may CO mic -> chua doc thi KHONG co nut */
{
  const w = loadWindow(true);
  check("F1e EN doi chung: co mediaDevices -> mrSupported()=true", w.eval("mrSupported()") === true);
  toStep4En(w);
  check("F1f EN doi chung: chua doc thi KHONG co nut Sang buoc go", !q(w, "#vocabPronNext"));
}
/* ============ F1 TC ============ */
{
  const w = loadWindow(false);
  toStep4Tc(w);
  check("F1g TC buoc 4 (chua doc): nut 'Sang buoc go' CO NGAY", !!q(w, "#ttPronNext"));
  click(w, "#ttPronNext");
  check("F1h TC (v118b): bam nut thi sang buoc 5 (o go #ttTypeInp)", !!q(w, "#ttTypeInp"));
}
{
  const w = loadWindow(true);
  toStep4Tc(w);
  check("F1i TC doi chung: chua doc thi KHONG co nut Sang buoc go", !q(w, "#ttPronNext"));
}
/* ============ F2 Shadowing buoc 4-8 ============ */
/* v113 S9: nut #shStepsBtn trong man bai Nghe da go (Shadowing gom ve hub
   "Cach luyen nghe" o tab Luyen tap; duong vao hub do probe S9 kiem) — F2
   chi kiem UI cac buoc 4-8 nen goi thang hanh vi cu cua nut tren bai nay. */
{
  const w = loadWindow(true);
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:0})");
  click(w, "#lisTheoryGo");
  w.eval("curLesson.shadow = true; curLesson.shadowMode = 'steps'; if (!curLesson.shadowStep) curLesson.shadowStep = 1; if (!curLesson.shadowStepsDone) curLesson.shadowStepsDone = {}; if (!curLesson.shadowWeak) curLesson.shadowWeak = []; curLesson.shadowStepIdx = 0; curLesson.shadowTurn = 'listen'; curLesson.shadowRecUrl = ''; render();");
  click(w, "#shStepDone"); // 1 -> 2
  click(w, "#shStepDone"); // 2 -> 3
  click(w, "#shStepDone"); // 3 -> 4
  w.eval("curLesson.shadowTurn='user'; render();");
  check("F2a Shadowing buoc 4: dang o buoc nhai (co nut Ghi am)", !!q(w, "#shStepRec") && appTxt(w).indexOf("Bước 4/10") >= 0);
  check("F2b Shadowing buoc 4: co dong goi y nut sang buoc", appTxt(w).indexOf("Nhại xong bấm") >= 0 && appTxt(w).indexOf("Tôi nhại được") >= 0);
  click(w, "#shStepGood");
  check("F2c Shadowing: bam 'Tôi nhại được' van sang cau/buoc tiep nhu cu", appTxt(w).indexOf("Bước 4/10") >= 0 || appTxt(w).indexOf("Bước 5/10") >= 0);
}
/* ============ F3 gioi thieu 2812 ============ */
/* v113 G3: the CHAO BAN MOI da gon lai 1 dong huong dan duy nhat — 2 dong
   .mut cu ("2812 là bạn đồng hành...", "Bỏ qua thì học từ đầu chương 1")
   da cat theo thiet ke; Rồng Lửa van hien o dong chao homeGreet (F3c). */
{
  const w = loadWindow(true);
  w.eval("go('home')");
  const ew = q(w, "#entryWelcome");
  check("F3a Trang chu khach moi: the CHAO BAN MOI co mat", !!ew, appTxt(w).slice(0, 80));
  check("F3b The CHAO BAN MOI: 1 dong huong dan duy nhat (v304 S1: kiem tra dau vao o The gioi cap do), khong con 2 dong .mut cu (v113 G3)", !!ew && [...ew.querySelectorAll("p.mut")].filter(function (e) { return e.textContent.indexOf("Thế giới cấp độ") >= 0; }).length === 1 && ew.textContent.indexOf("Muốn web xếp đúng chặng cho bạn, hãy làm kiểm tra trình độ đầu vào ở Thế giới cấp độ") >= 0 && ew.textContent.indexOf("2812 là bạn đồng hành") < 0 && ew.textContent.indexOf("Bỏ qua thì học từ đầu chương 1") < 0 && !q(w, "#entryStartBtn") && !!q(w, "#entryToMyPath"));
  check("F3c Loi chao trang chu van nhac Rong Lua nhu cu (v170 L1: 2812 -> Rồng Lửa)", appTxt(w).indexOf("Rồng Lửa") >= 0);
}
/* ============ F4 thi dot — Viet, khach ============ */
/* (v300 N4 + v304 S2) cum Luyen tap bi park khi dong — mo cum G4 (Thi) truoc khi bam nut thi ben trong. */
function openG4(w) { const c = w.document.querySelector('[data-g6="G4"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }
function driveToWritingSave(w) {
  w.eval("go('practice')");
  openG4(w);
  click(w, '[data-phaseexam="1"]');
  w.eval("phaseRun.results.listening = {c: 8, n: 10, band: 6}; phaseRun.results.reading = {c: 7, n: 10, band: 5.5}; render();");
  click(w, '[data-phskill="writing"]');
  w.document.querySelector("#psW1").value = "Task 1 kept text.";
  w.document.querySelector("#psW2").value = "Task 2 kept text.";
  click(w, "#psWritten");
}
{
  const w = loadWindow(true);
  check("F4a Viet: khach (msIsVip=false)", w.eval("msIsVip()") === false);
  driveToWritingSave(w);
  check("F4b Viet: man AI Viet co nut Luu ket qua", !!q(w, "#psSave"));
  click(w, "#psSave");
  const p = w.eval("state.phasePending");
  check("F4c Viet khach: bam Luu ket qua LUU THAT ban nhap (phase/skill/w1/w2)", !!(p && p.phase === 1 && p.skill === "writing" && p.w1 === "Task 1 kept text." && p.w2 === "Task 2 kept text."), JSON.stringify(p));
  check("F4d Viet khach: sau khi luu thi ve danh sach Luyen tap (curLesson null)", w.eval("curLesson") === null);
  openG4(w);
  click(w, '[data-phaseexam="1"]');
  check("F4d2 Viet khach: mo hub dot 1 thi hien the cho cham", appTxt(w).indexOf("Có bài thi đợt 1 đang chờ chấm") >= 0);
  check("F4e Viet khach: Luu ket qua KHONG day vao phaseExams", (w.eval("state.phaseExams") || []).length === 0);
}
{
  const w = loadWindow(true);
  w.eval("authState.vip = true");
  check("F4f Viet: VIP (msIsVip=true)", w.eval("msIsVip()") === true);
  driveToWritingSave(w);
  click(w, "#psSave");
  check("F4g Viet VIP chua cham AI: KHONG luu nhap (van doi bam AI cham)", w.eval("state.phasePending") === null);
  check("F4h Viet VIP chua cham AI: van o man AI Viet (chua ve hub)", !!q(w, "#psSave"));
}
/* ============ F4 thi dot — Noi, khach ============ */
{
  const w = loadWindow(true);
  w.eval("go('practice')");
  openG4(w);
  click(w, '[data-phaseexam="1"]');
  click(w, '[data-phskill="speaking"]');
  click(w, "#psSpoken");
  click(w, "#psSpoken");
  check("F4i Noi khach: toi duoc man AI Noi (co nut Luu ket qua)", !!q(w, "#psSave"), appTxt(w).slice(0, 100));
  w.eval("curLesson.spRec = {transcript: 'Hello, this is my speaking test.'};");
  click(w, "#psSave");
  const p = w.eval("state.phasePending");
  check("F4j Noi khach: bam Luu ket qua LUU THAT ban nhap (skill + transcript)", !!(p && p.phase === 1 && p.skill === "speaking" && p.transcript === "Hello, this is my speaking test."), JSON.stringify(p));
  check("F4k Noi khach: sau khi luu thi ve danh sach Luyen tap (curLesson null)", w.eval("curLesson") === null);
  openG4(w);
  click(w, '[data-phaseexam="1"]');
  check("F4k2 Noi khach: mo hub dot 1 thi hien the cho cham", appTxt(w).indexOf("Có bài thi đợt 1 đang chờ chấm") >= 0);
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
