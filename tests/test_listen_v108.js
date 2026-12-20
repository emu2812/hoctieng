/* Test jsdom dot v108 — Phuong phap luyen nghe (07/11/2026):
   - Shadowing du 10 buoc (che do "steps" moi, song song Xem/Luyen cu): thanh buoc 10 chip,
     nhay buoc tu do, buoc 1 nghe toan bai, buoc 2-3 vong cau (buoc 3 toc do 0,75),
     buoc 4-5 nhai tung cau (buoc 5 che chu), buoc 6 noi 2 cau, buoc 7 nua bai, buoc 8 ca bai,
     buoc 9 cham nhanh cau kho (uu tien cau da danh dau yeu), buoc 10 tu danh gia 4 tieu chi
     + luu lich su rieng (state.shadowLog).
   - [v113 S9] Khoi "Phuong phap hoc goi y" (#listenMethods108) + khoi vao Shadowing
     (#shadowEntry) + ghi chu giong (listenVoiceNoteHTML) da GOM VE 1 hub "Cach luyen nghe"
     o tab Luyen tap (cum K3): Nghe dai vao qua [data-lhub], Nghe ngan mo truc tiep
     bang openLesson (khong con loi vao UI). Luong 10 buoc/Xem/Luyen khong doi.
   - Khong sua che do Xem/Luyen cu; khong co bang xep hang/cua hang/upsell.
   GIOI HAN PROBE (ghi ro): jsdom khong co mic/camera/TTS that — luot ghi am that, cham giong
   noi that va tieng Nghe that KHONG kiem duoc o day; probe dat trang thai truc tiep
   (curLesson.shadowTurn='user') nhu test_parroto.js, can kiem render that sau khi day.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_listen_v108.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* SUA 20/12 v308 G5: nhu test_gd2_gd3_rest.js — #landGuest/#landEn da bo tu v304 (man dau
     onbOneHTML), click cu chet, go('practice') ve man chao nen khong co [data-lhub='shadowSteps']
     (crash run5). Vao bang state (v304 S1). */
  w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; saveState();");
  return { dom, w };
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function txt(w, sel) { const el = typeof sel === "string" ? q(w, sel) : sel; return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openLong(w, idx) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListenLong', idx:" + idx + "})"); }
function openShort(w, idx) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:" + idx + "})"); }
function openDict(w, idx) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'dictation', idx:" + idx + "})"); }
/* SUA 20/12 v308 crash-fix: mo cum Luyen tap truoc khi bam nut trong cum —
   tu v300 N4 cac cum G1..G6 bi lazy-park ra khoi DOM (practiceLazyParkClusters),
   chi vao lai DOM khi mo cum (practiceLazyRestoreCluster, nhu practiceMockTopGo
   tu lam). Set .open=true kieu JS khong ban event toggle trong jsdom nen phai
   goi restore truc tiep. */
function openPracticeClusters(w) { w.eval("(function(){['G1','G2','G3','G4','G5'].forEach(function(g){var c=document.querySelector('#app details.g1-cluster[data-g6=\"'+g+'\"]'); if(c){practiceLazyRestoreCluster(c); c.open=true;}});})()"); }
function openShadowLong(w) {
  /* S9: vao Shadowing 10 buoc (Nghe dai) qua hub K3 — khong con nut tren bai. */
  w.eval("go('practice')");
  openPracticeClusters(w);
  click(w, "[data-lhub='shadowSteps']");
}
function openShadowViewLong(w) {
  /* S9: vao Shadowing Xem/Luyen (Nghe dai) qua hub K3. */
  w.eval("go('practice')");
  openPracticeClusters(w);
  click(w, "[data-lhub='shadowView']");
}
function openShadowShortSteps(w, idx) {
  /* S9: Nghe ngan khong con loi vao UI — mo truc tiep. */
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:" + idx + ", shadow:true, shadowMode:'steps', shadowStep:1, shadowSents:undefined})");
}
function openShadowShortView(w, idx) {
  /* S9: Nghe ngan che do Xem — mo truc tiep. */
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:" + idx + ", shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
}
function evalJ(w, code) { return w.eval(code); }

/* ============ Suite A: dinh nghia 10 buoc + vao che do 10 buoc ============ */
console.log("\n== Suite A: 10 buoc + nut vao ==");
{
  const { w } = loadWindow();
  check("A0 du 10 buoc dinh nghia", evalJ(w, "SHADOW_STEPS.length") === 10, "got " + evalJ(w, "SHADOW_STEPS.length"));
  check("A0b 4 tieu chi tu danh gia", evalJ(w, "SHADOW_EVAL_CRITS.length") === 4);
  check("A0c ten buoc 1/4/8/10 dung", evalJ(w, "SHADOW_STEPS[0].t") === "Nghe toàn bài" && evalJ(w, "SHADOW_STEPS[3].t") === "Nhại theo từng câu" && evalJ(w, "SHADOW_STEPS[7].t") === "Nhại cả bài" && evalJ(w, "SHADOW_STEPS[9].t") === "Tự đánh giá + lưu lịch sử");
  openLong(w, 0);
  check("A1 (S9) ly thuyet Nghe dai KHONG con khoi phuong phap (gom ve hub K3)", !q(w, "#listenMethods108"));
  click(w, "#lpTheoryGo");
  check("A2 (S9) truoc quiz Nghe dai KHONG con khoi phuong phap/nut Shadowing/ghi chu giong", !q(w, "#listenMethods108") && !q(w, "#shStepsBtn") && txt(w, "#app").indexOf("giọng trình duyệt") < 0, txt(w, "#app").slice(0, 120));
  openShadowLong(w);
  check("A3 vao 10 buoc tu hub K3: thanh buoc du 10 chip", qa(w, "[data-shstep]").length === 10, "got " + qa(w, "[data-shstep]").length);
  check("A4 buoc 1: tieu de Buoc 1/10 + nut Nghe toan bai + nut sang buoc 2", txt(w, "#app").indexOf("Bước 1/10") >= 0 && !!q(w, "#shStepPlayAll") && !!q(w, "#shStepDone"));
  click(w, "#shStepDone");
  check("A5 xong buoc 1 sang buoc 2, chip 1 co dau ✓", txt(w, "#app").indexOf("Bước 2/10") >= 0 && txt(w, "[data-shstep='1']").indexOf("✓") >= 0);
}

/* ============ Suite B: buoc 2-3 vong cau, buoc 3 toc do 0,75 ============ */
console.log("\n== Suite B: buoc 2-3 ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  click(w, "#shStepDone"); // sang buoc 2
  const n = evalJ(w, "curLesson.shadowSents.length");
  check("B1 buoc 2 hien cau + tu bam duoc", qa(w, "[data-sw]").length > 0 && txt(w, "#app").indexOf("Câu 1/" + n) >= 0, "n=" + n);
  let guard = 0;
  while (q(w, "#shStepNext") && guard < 60) { click(w, "#shStepNext"); guard++; }
  check("B2 di het cac cau buoc 2 thi hien nut Xong buoc 2", !!q(w, "#shStepDone") && txt(w, "#shStepDone").indexOf("Xong bước 2") >= 0, "guard=" + guard + " n=" + n);
  click(w, "#shStepDone");
  check("B3 buoc 3: nut Nghe ghi ro cham 0,75", txt(w, "#app").indexOf("Bước 3/10") >= 0 && !!q(w, "#shStepPlay") && txt(w, "#shStepPlay").indexOf("0,75") >= 0);
  check("B4 buoc 3: nut sang cau ghi 'da doc theo'", !!q(w, "#shStepNext") && txt(w, "#shStepNext").indexOf("đọc theo") >= 0);
  // Nhay buoc tu do: bam chip buoc 8
  click(w, "[data-shstep='8']");
  check("B5 nhay coc tu do: bam chip 8 sang thang buoc 8", txt(w, "#app").indexOf("Bước 8/10") >= 0);
}

/* ============ Suite C: buoc 4 nhai tung cau — nhai duoc vao SRS, yeu vao So loi sai ============ */
console.log("\n== Suite C: buoc 4 ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  click(w, "[data-shstep='4']");
  check("C1 buoc 4 co nut Nghe cau mau", !!q(w, "#shStepPlay"));
  w.eval("curLesson.shadowTurn='user'; render();");
  check("C2 luot nguoi: hien ghi am + tu danh gia", !!q(w, "#shStepRec") && !!q(w, "#shStepGood") && !!q(w, "#shStepWeak"));
  click(w, "#shStepGood");
  check("C3 nhai duoc -> cau vao SRS shadow", Object.keys(JSON.parse(w.eval("JSON.stringify(state.hard)"))).some(k => k.indexOf("srs:shadow:long:0:0") === 0));
  w.eval("curLesson.shadowTurn='user'; render();");
  click(w, "#shStepWeak");
  check("C4 can luyen them -> loi vao So loi sai + ghi vao shadowWeak", Object.keys(JSON.parse(w.eval("JSON.stringify(state.hard)"))).some(k => k.indexOf("quiz:shadowLong:0:1") === 0) && JSON.parse(w.eval("JSON.stringify(curLesson.shadowWeak)")).indexOf(1) >= 0);
  check("C5 dem so cau da nhai (repeats) = 2", w.eval("curLesson.shadowRepeats") === 2, "got " + w.eval("curLesson.shadowRepeats"));
}

/* ============ Suite D: buoc 5 che chu ============ */
console.log("\n== Suite D: buoc 5 ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  click(w, "[data-shstep='5']");
  check("D1 buoc 5 che chu (co dau •) + co nut Hien cau mau, khong co nut tu", txt(w, "#app").indexOf("• • •") >= 0 && !!q(w, "#shStepShowText") && qa(w, "[data-sw]").length === 0);
  click(w, "#shStepShowText");
  check("D2 bam Hien cau mau thi hien tu bam duoc", qa(w, "[data-sw]").length > 0);
}

/* ============ Suite E: buoc 6-8 don vi luyen (cap / nua bai / ca bai) ============ */
console.log("\n== Suite E: buoc 6-8 ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  const n = evalJ(w, "curLesson.shadowSents.length");
  click(w, "[data-shstep='6']");
  check("E1 buoc 6: doan 2 cau", txt(w, "#app").indexOf("Đoạn 1/") >= 0 && txt(w, "#app").indexOf("(2 câu)") >= 0, "n=" + n + " | " + txt(w, "#app").slice(txt(w, "#app").indexOf("Đoạn"), txt(w, "#app").indexOf("Đoạn") + 30));
  click(w, "[data-shstep='7']");
  check("E2 buoc 7: doan nua bai (2 doan)", txt(w, "#app").indexOf("Đoạn 1/2") >= 0, txt(w, "#app").slice(txt(w, "#app").indexOf("Đoạn"), txt(w, "#app").indexOf("Đoạn") + 30));
  click(w, "[data-shstep='8']");
  check("E3 buoc 8: 1 doan duy nhat = ca bai", txt(w, "#app").indexOf("Đoạn 1/1") >= 0 && txt(w, "#app").indexOf("(" + n + " câu)") >= 0, "n=" + n);
}

/* ============ Suite F: buoc 9 cham nhanh cau kho ============ */
console.log("\n== Suite F: buoc 9 ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  click(w, "[data-shstep='4']");
  w.eval("curLesson.shadowTurn='user'; render();");
  click(w, "#shStepWeak"); // danh dau cau 1 la yeu
  click(w, "[data-shstep='9']");
  check("F1 buoc 9 hien nhom cau can luyen them (co Cau 1)", txt(w, "#app").indexOf("cần luyện thêm") >= 0 && !!q(w, "[data-shsr='0']"));
  check("F2 buoc 9 co nut cham nhanh bang giong noi", !!q(w, "#shStepSrBtn"));
  click(w, "[data-shsr='0']");
  w.eval("curLesson.shadowSrText='Máy nghe khớp câu mẫu (ước lượng)'; render();");
  check("F3 ket qua cham hien o dong ket qua", txt(w, "#shStepSrLine").indexOf("Máy nghe khớp") >= 0);
  click(w, "#shStepDone");
  check("F4 xong buoc 9 sang buoc 10", txt(w, "#app").indexOf("Bước 10/10") >= 0);
}

/* ============ Suite G: buoc 10 tu danh gia 4 tieu chi + luu lich su ============ */
console.log("\n== Suite G: buoc 10 + lich su ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  click(w, "[data-shstep='10']");
  check("G1 buoc 10 co du 4 tieu chi x 3 muc", qa(w, "input[type='radio'][name^='shEval_']").length === 12, "got " + qa(w, "input[type='radio'][name^='shEval_']").length);
  check("G2 buoc 10 co o ghi chu + nut Luu", !!q(w, "#shEvalNote") && !!q(w, "#shEvalSave"));
  click(w, "#shEvalSave");
  check("G3 chua cham du 4 tieu chi thi khong luu (toast nhac + van o buoc 10)", txt(w, "#toast").indexOf("4 tiêu chí") >= 0 && txt(w, "#app").indexOf("Bước 10/10") >= 0, "toast=" + txt(w, "#toast"));
  ["am", "nhip", "dieu", "chay"].forEach(function (k, i) {
    const r = q(w, "input[name='shEval_" + k + "'][value='" + (i % 3 + 1) + "']");
    if (r) r.click();
  });
  q(w, "#shEvalNote").value = "Buổi đầu nhại được nửa bài.";
  click(w, "#shEvalSave");
  check("G4 luu xong hien man tong ket Xong Shadowing 10 buoc", txt(w, "#app").indexOf("Xong Shadowing 10 bước!") >= 0);
  const log = JSON.parse(w.eval("JSON.stringify(state.shadowLog || [])"));
  check("G5 lich su luu du: key long:0, co eval 4 tieu chi + ghi chu", log.length === 1 && log[0].key === "long:0" && log[0].eval && log[0].eval.am != null && log[0].eval.nhip != null && log[0].eval.dieu != null && log[0].eval.chay != null && log[0].note.indexOf("nửa bài") >= 0, JSON.stringify(log).slice(0, 200));
  check("G6 man tong ket hien khoi Lich su Shadowing", txt(w, "#app").indexOf("Lịch sử Shadowing") >= 0);
  click(w, "#shStepsToListen");
  check("G7 (S9): ve bai Nghe: quay lai dung bai Nghe dai, KHONG con khoi vao Shadowing (lich su xem o man tong ket, G6)", w.eval("curLesson") !== null && w.eval("curLesson.type") === "skillListenLong" && !q(w, "#shadowEntry"));
}

/* ============ Suite H: khoi phuong phap mo dung hoat dong (ngan/dai/nghe chep) ============ */
console.log("\n== Suite H: khoi phuong phap (S9: gom ve hub K3) ==");
{
  const { w } = loadWindow();
  openLong(w, 0);
  check("H1 (S9) ly thuyet Nghe dai KHONG con nut Nghe chep/Shadowing (gom ve hub K3)", !q(w, "[data-lmeth='dict']") && !q(w, "[data-lmeth='shadow']") && !q(w, "#listenMethods108"));
  w.eval("go('practice')");
  openPracticeClusters(w);
  check("H2a (SUA v267 WB T4) hub EN khong con hang dict — EN co the Nghe chep rieng trong G3 (SUA 20/12 v308 crash-fix: the Nghe chep #practiceGrpDict da gop vao muc 'Bai nghe dai' qua s2MergeEnListen (v304 S2) nen khong con id rieng — kiem nut [data-dictation] thay cho id the)", !q(w, "[data-lhub='dict']") && !!q(w, "[data-dictation='0']"));
  w.eval("(function(){var g=document.querySelector('[data-g6=\"G3\"]');if(g)g.open=true;var d=document.getElementById('practiceGrpDict');if(d)d.open=true;})()");
  click(w, "[data-dictation='0']");
  check("H2 (S9+SUA v267 T4) tu the Nghe chep G3 bam bai mo dung bai nghe chep", txt(w, "#app").indexOf("Nghe chép") >= 0);
  check("H3 (S9) ly thuyet Nghe chep KHONG con khoi phuong phap", !q(w, "#listenMethods108"));
  openShadowLong(w);
  check("H4 (S9) tu hub K3 bam Shadowing 10 buoc mo dung che do 10 buoc cua bai Nghe dai", !!q(w, "#shadowStepsBar") && txt(w, "#app").indexOf("Bước 1/10") >= 0);
  click(w, "#shStepsBack");
  check("H5 (S9) tu 10 buoc ve lai bai Nghe dai (khong con nut On cau tren bai; On tap qua tab nav)", w.eval("curLesson") !== null && w.eval("curLesson.type") === "skillListenLong" && !q(w, "#shadowStepsBar"));
  openShort(w, 0);
  check("H6 (S9) bai Nghe ngan KHONG con khoi phuong phap/nut Nghe chep/Shadowing tren bai", !q(w, "#listenMethods108") && !q(w, "[data-lmeth='dict']") && !q(w, "[data-lmeth='shadow']"));
  openShadowShortSteps(w, 0);
  check("H7 (S9) Nghe ngan mo Shadowing 10 buoc truc tiep (khong con loi UI)", !!q(w, "#shadowStepsBar"));
}

/* ============ Suite I: ghi ro giong nghe ============ */
console.log("\n== Suite I: giong nghe ==");
{
  const { w } = loadWindow();
  openShort(w, 0);
  click(w, "#lisTheoryGo");
  check("I1 (B-L1) bai Nghe ngan (truoc quiz) KHONG con ghi chu giong lap (doi ve Huong dan)", txt(w, "#app").indexOf("giọng trình duyệt") < 0);
  openLong(w, 0);
  const hasVideo = !!q(w, "#app iframe");
  check("I2 ly thuyet Nghe dai: neu co video thi ghi ro giong nguoi that o video", !hasVideo || txt(w, "#app").indexOf("giọng người thật") >= 0, "hasVideo=" + hasVideo);
  click(w, "#lpTheoryGo");
  check("I3 (B-L1) bai Nghe dai (truoc quiz) KHONG con ghi chu giong lap", txt(w, "#app").indexOf("giọng trình duyệt") < 0);
  openDict(w, 0);
  check("I4 (B-L1) ly thuyet Nghe chep KHONG con ghi chu giong lap", txt(w, "#app").indexOf("giọng trình duyệt") < 0);
  click(w, "#dcTheoryGo");
  check("I5 (B-L1) man luyen Nghe chep KHONG con ghi chu giong lap", txt(w, "#app").indexOf("giọng trình duyệt") < 0);
}

/* ============ Suite J: khong hoi quy — Xem/Luyen cu van chay ============ */
console.log("\n== Suite J: khong hoi quy ==");
{
  const { w } = loadWindow();
  openShadowViewLong(w);
  check("J1 (S9) che do Xem/Luyen Nghe dai qua hub K3: co nut doi che do Xem/Luyen + nut nghe mau", !!q(w, "#shModeView") && !!q(w, "#shModePractice") && !!q(w, "#shPlay"));
  click(w, "#shModePractice");
  check("J2 che do Luyen: nut nghe mau + tu bam duoc + cong tac phien am (nut Hien dich #shVi da go theo S9)", !!q(w, "#shPlay") && qa(w, "[data-sw]").length > 0 && !!q(w, "#shIpa") && !q(w, "#shVi"));
  w.eval("curLesson.shadowTurn='user'; render();");
  check("J3 luyen cu tu dung: hien ghi am + tu danh gia", !!q(w, "#shRec") && !!q(w, "#shGood") && !!q(w, "#shWeak"));
  click(w, "#shGood");
  check("J4 luyen cu: nhai duoc -> cau vao SRS shadow", Object.keys(JSON.parse(w.eval("JSON.stringify(state.hard)"))).some(k => k.indexOf("srs:shadow:long:0:0") === 0));
  openShadowShortView(w, 0);
  check("J5 che do Xem cu o Nghe ngan render duoc cau", qa(w, "[data-sw]").length > 0);
}

/* ============ Suite K: khong co thu cam trong man moi ============ */
console.log("\n== Suite K: khong co thu cam ==");
{
  const { w } = loadWindow();
  openShadowLong(w);
  const t = txt(w, "#app");
  check("K1 man 10 buoc khong co bang xep hang/cua hang/upsell", t.indexOf("Bảng xếp hạng") < 0 && t.indexOf("Cửa hàng") < 0 && t.indexOf("Mua lượt") < 0 && t.indexOf("Mua thêm") < 0 && t.indexOf("đổi quà") < 0);
  check("K2 (S9) khoi phuong phap da go khoi man bai (#listenMethods108 khong con); man 10 buoc khong co thu cam", !q(w, "#listenMethods108") && t.indexOf("Bảng xếp hạng") < 0 && t.indexOf("Cửa hàng") < 0);
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
