/* Test jsdom dot v108b — 3 diem kiem render live v108 (07/11/2026):
   - Diem 1: khoi "Phuong phap hoc goi y" (#listenMethods108) vao bai Nghe ngan
     CHUONG 1 (ch1listen — renderCh1Skill) — v108 chi co o skillListen/skillListenLong/
     dictation, thieu o bai Chuong 1; nut mo dung hoat dong cho chinh bai do
     (Shadowing 10 buoc cho doan script, Nghe lai, On cau da hoc).
   - Diem 2: so buoc tren man tong ket Shadowing vs dong lich su phai KHOP nhau
     (mot nguon su that duy nhat: shadowDoneCount; buoc 10 duoc danh dau xong
     TRUOC khi luu lich su — loi goc v108: luu truoc nen lich su thieu buoc 10).
   - Diem 3: ghi chu giong bai Nghe Chuong 1 co cum "may doc, khong phai giong nguoi that".
   - Kiem them: khoi vao Shadowing (#shadowEntry) hien "Lan luyen Shadowing gan nhat"
     sau khi luu (ngan + Chuong 1); chua co lan luyen nao thi khong hien (dung thiet ke).
   GIOI HAN PROBE (ghi ro): jsdom khong co mic/camera/TTS that — ghi am that, cham giong
   noi that va tieng Nghe that KHONG kiem duoc o day; can kiem render that sau khi day.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_listen_v108b.js */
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
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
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
function evalJ(w, code) { return w.eval(code); }
function openShort(w, idx) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:" + idx + "})"); }
function openLong(w, idx) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListenLong', idx:" + idx + "})"); }
function openCh1(w) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'ch1listen', step:{id:'listen0', title:\"Học xong: nghe hiểu đoạn chào hỏi ngắn dùng 'Tôi là...'\", type:'Nghe · Chào hỏi'}})"); }
function openCh1Read(w) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'ch1read', step:{id:'read0', title:'Đọc · Giới thiệu', type:'Đọc · Giới thiệu'}})"); }
function openShadowShortSteps(w, idx) {
  /* S9: Nghe ngan khong con loi vao UI — mo truc tiep. */
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:" + idx + ", shadow:true, shadowMode:'steps', shadowStep:1, shadowSents:undefined})");
}
function openShadowCh1Steps(w) {
  /* S9: Shadowing bai Nghe Chuong 1 — mo truc tiep (khong con nut tren bai). */
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'ch1listen', step:{id:'listen0', title:\"Học xong: nghe hiểu đoạn chào hỏi ngắn dùng 'Tôi là...'\", type:'Nghe · Chào hỏi'}, shadow:true, shadowMode:'steps', shadowStep:1})");
}
function fillEvalAndSave(w) {
  ["am", "nhip", "dieu", "chay"].forEach(function (k, i) {
    const r = q(w, "input[name='shEval_" + k + "'][value='" + (i % 3 + 1) + "']");
    if (r) r.click();
  });
  click(w, "#shEvalSave");
}
function summaryNums(w) {
  const t = txt(w, "#app");
  const a = t.match(/Bạn đã xong (\d+)\/10 bước/);
  const b = t.match(/— (\d+)\/10 bước · đã nhại/);
  return { summary: a ? +a[1] : null, history: b ? +b[1] : null };
}

/* ============ Suite A: diem 1 — khoi phuong phap o bai Nghe ngan Chuong 1 ============ */
console.log("\n== Suite A: khoi phuong phap bai Nghe Chuong 1 ==");
{
  const { w } = loadWindow();
  openCh1(w);
  check("A1 (S9) bai Nghe Chuong 1 KHONG con khoi phuong phap/khoi vao Shadowing (gom ve hub K3)", !q(w, "#listenMethods108") && !q(w, "#shadowEntry"), txt(w, "#app").slice(0, 80));
  check("A2 (S9) khoi phuong phap Chuong 1 da go: khong con nut Shadowing/Nghe lai/On cau/Nghe chep", !q(w, "[data-lmeth='shadow']") && !q(w, "[data-lmeth='again']") && !q(w, "[data-lmeth='review']") && !q(w, "[data-lmeth='dict']"));
  openShadowCh1Steps(w);
  check("A3 (S9) Chuong 1 mo Shadowing 10 buoc truc tiep: dung che do 10 buoc", !!q(w, "#shadowStepsBar") && txt(w, "#app").indexOf("Bước 1/10") >= 0);
  check("A4 cau Shadowing Chuong 1 tach thanh nhieu cau (khong phai 1 khoi)", evalJ(w, "curLesson.shadowSents.length") > 1, "got " + evalJ(w, "curLesson.shadowSents.length"));
  click(w, "#shStepsBack");
  check("A5 (S9) ve tu Shadowing: bai Chuong 1 hien lai (nut Nghe lai), KHONG con khoi phuong phap", !!q(w, "#ch1ListenBtn") && !q(w, "#listenMethods108"));
  click(w, "#ch1ListenBtn");
  check("A6 (S9) bam Nghe lai toan bai Chuong 1 khong loi, van o bai", !!q(w, "#ch1ListenBtn") && !q(w, "#listenMethods108"));
  w.eval("backFromLesson(); go('review')");
  check("A7 (S9) ve tab On tap qua nav (khong con nut On cau tren bai)", w.eval("curTab") === "review" && w.eval("curLesson") === null, "tab=" + w.eval("curTab"));
  openShort(w, 0);
  check("A8 (S9) ly thuyet Nghe ngan (skill) KHONG con khoi phuong phap", !q(w, "#listenMethods108"));
  click(w, "#lisTheoryGo");
  check("A9 (S9) truoc quiz Nghe ngan (skill) KHONG con khoi phuong phap/nut Shadowing", !q(w, "#listenMethods108") && !q(w, "#shStepsBtn"));
  openLong(w, 0);
  check("A10 (S9) ly thuyet Nghe dai KHONG con khoi phuong phap", !q(w, "#listenMethods108"));
}

/* ============ Suite B: diem 2 — hai so buoc khop nhau ============ */
console.log("\n== Suite B: so buoc tong ket vs lich su ==");
{
  // B1: kich ban kiem render v108 — xong buoc 1, 2 roi nhay toi 10 luu: ca hai phai 3/10
  const { w } = loadWindow();
  openShadowShortSteps(w, 0);
  click(w, "#shStepDone"); // xong buoc 1 -> buoc 2
  click(w, "#shStepDone"); // xong buoc 2 -> buoc 3
  click(w, "[data-shstep='10']");
  fillEvalAndSave(w);
  const n1 = summaryNums(w);
  const log1 = JSON.parse(w.eval("JSON.stringify(state.shadowLog || [])"));
  check("B1 tong ket 3/10 (buoc 1, 2, 10)", n1.summary === 3, "got " + n1.summary);
  check("B1b lich su cung 3/10 (khop tong ket, khong thieu buoc 10)", n1.history === 3, "got " + n1.history);
  check("B1c muc lich su luu steps=3, key short:0", log1.length === 1 && log1[0].steps === 3 && log1[0].key === "short:0", JSON.stringify(log1).slice(0, 160));
}
{
  // B2: hoan thanh du 10 buoc -> ca hai 10/10
  const { w } = loadWindow();
  openShadowShortSteps(w, 0);
  click(w, "#shStepDone"); // 1 -> 2
  click(w, "#shStepDone"); // 2 -> 3
  click(w, "#shStepDone"); // 3 -> 4
  // Buoc 4-8 la buoc nhai (thuc hanh): khong co nut Xong buoc, chi tien qua
  // "Tôi nhại được" sau khi dat shadowTurn='user' (nhu probe v108 Suite C).
  [4, 5, 6, 7, 8].forEach(function () {
    w.eval("curLesson.shadowTurn='user'; render();");
    click(w, "#shStepGood");
  });
  click(w, "#shStepDone"); // 9 -> 10
  fillEvalAndSave(w);
  const n2 = summaryNums(w);
  const log2 = JSON.parse(w.eval("JSON.stringify(state.shadowLog || [])"));
  check("B2 hoan thanh du 10: tong ket 10/10", n2.summary === 10, "got " + n2.summary);
  check("B2b lich su cung 10/10", n2.history === 10, "got " + n2.history);
  check("B2c muc lich su luu steps=10", log2.length === 1 && log2[0].steps === 10, JSON.stringify(log2).slice(0, 120));
}
{
  // B3: chi xong buoc 1 roi nhay toi 10 luu -> ca hai 2/10 (1 + 10)
  const { w } = loadWindow();
  openShadowShortSteps(w, 0);
  click(w, "#shStepDone"); // xong buoc 1 -> buoc 2
  click(w, "[data-shstep='10']");
  fillEvalAndSave(w);
  const n3 = summaryNums(w);
  check("B3 chi xong buoc 1 + buoc 10: ca hai 2/10", n3.summary === 2 && n3.history === 2, "got " + n3.summary + "/" + n3.history);
}
{
  // B4: mo 8 buoc (chi xem) nhung chi hoan thanh 2 buoc roi luu o 10 -> ca hai 3/10
  const { w } = loadWindow();
  openShadowShortSteps(w, 0);
  for (let s = 1; s <= 8; s++) click(w, "[data-shstep='" + s + "']"); // chi mo xem, khong xong
  click(w, "[data-shstep='1']");
  click(w, "#shStepDone"); // xong buoc 1
  click(w, "#shStepDone"); // xong buoc 2
  click(w, "[data-shstep='10']");
  fillEvalAndSave(w);
  const n4 = summaryNums(w);
  check("B4 mo 8 buoc, chi xong 2 buoc: ca hai 3/10 (2 + buoc 10), khong tinh buoc chi mo xem", n4.summary === 3 && n4.history === 3, "got " + n4.summary + "/" + n4.history);
}

/* ============ Suite C: diem 3 — ghi chu giong Chuong 1 + khong dung bai Doc ============ */
console.log("\n== Suite C: ghi chu giong + pham vi ==");
{
  const { w } = loadWindow();
  openCh1(w);
  check("C1 (B-L1) ghi chu giong Chuong 1 da go khoi bai (khong con cum 'máy đọc, không phải giọng người thật')", txt(w, "#app").indexOf("máy đọc, không phải giọng người thật") < 0);
  check("C2 bai Chuong 1 van co nut Nghe + Hien loi thoai", !!q(w, "#ch1ListenBtn") && !!q(w, "#ch1ScriptBtn"));
  openCh1Read(w);
  check("C3 bai Doc Chuong 1 KHONG co khoi phuong phap (chi bai Nghe moi co)", !q(w, "#listenMethods108") && !q(w, "#shadowEntry"));
  openShort(w, 0);
  click(w, "#lisTheoryGo");
  check("C4 (B-L1) Nghe ngan (skill) truoc quiz KHONG con ghi chu giong day du", txt(w, "#app").indexOf("máy đọc, không phải giọng người thật") < 0);
}

/* ============ Suite D: kiem them — nhan "Lan luyen gan nhat" o khoi vao Shadowing ============ */
console.log("\n== Suite D: nhan lan luyen gan nhat ==");
{
  // D1: Nghe ngan (skill) — luu xong: lich su hien o man tong ket (khoi vao tren bai da go theo S9)
  const { w } = loadWindow();
  openShort(w, 0);
  click(w, "#lisTheoryGo");
  check("D1 (S9) truoc khi luyen: khong con khoi vao Shadowing; lich su trong", !q(w, "#shadowEntry") && JSON.parse(w.eval("JSON.stringify(state.shadowLog || [])")).length === 0);
  openShadowShortSteps(w, 0);
  click(w, "#shStepDone"); // xong buoc 1
  click(w, "[data-shstep='10']");
  fillEvalAndSave(w);
  const nD = summaryNums(w);
  check("D2 (S9) sau khi luu: man tong ket hien lich su 2/10 buoc (nha moi cua lich su, thay khoi vao)", nD.summary === 2 && nD.history === 2, "got " + nD.summary + "/" + nD.history);
  const logD = JSON.parse(w.eval("JSON.stringify(state.shadowLog || [])"));
  check("D3 (S9) muc lich su luu key short:0, steps=2 (tien trinh xem o tong ket/log, khong con nut vao ghi 'da xong')", logD.length === 1 && logD[0].key === "short:0" && logD[0].steps === 2, JSON.stringify(logD).slice(0, 120));
  click(w, "#shStepsToListen");
  check("D3b (S9) ve bai Nghe ngan: dung bai, KHONG con khoi vao Shadowing", w.eval("curLesson") !== null && !q(w, "#shadowEntry"));
}
{
  // D4: Chuong 1 — luu xong, ve bai Nghe: khoi vao hien lan luyen gan nhat, key short:ch1listen
  const { w } = loadWindow();
  openShadowCh1Steps(w);
  click(w, "#shStepDone"); // xong buoc 1
  click(w, "[data-shstep='10']");
  fillEvalAndSave(w);
  const log4 = JSON.parse(w.eval("JSON.stringify(state.shadowLog || [])"));
  check("D4 lich su Chuong 1 luu key short:ch1listen, steps=2", log4.length === 1 && log4[0].key === "short:ch1listen" && log4[0].steps === 2, JSON.stringify(log4).slice(0, 160));
  click(w, "#shStepsToListen");
  check("D5 (S9) ve bai Chuong 1: dung bai (nut Nghe lai), KHONG con khoi vao Shadowing", !!q(w, "#ch1ListenBtn") && !q(w, "#shadowEntry"));
}

/* ============ Suite E: khong hoi quy — bai Chuong 1 van lam bai + nop duoc ============ */
console.log("\n== Suite E: khong hoi quy Chuong 1 ==");
{
  const { w } = loadWindow();
  openCh1(w);
  check("E1 bai Chuong 1 co du 3 cau hoi + nut nop bai", qa(w, ".ch1opt").length === 12 && !!q(w, "#ch1FinishBtn"), "opts=" + qa(w, ".ch1opt").length);
  [0, 1, 2].forEach(function (qi) { click(w, ".ch1opt[data-qi='" + qi + "'][data-oi='0']"); });
  click(w, "#ch1FinishBtn");
  check("E2 tra loi xong 3 cau + nop: hien man tong ket bai", txt(w, "#app").indexOf("Bạn đã học xong bài này!") >= 0 && txt(w, "#app").indexOf("3/3 câu đúng") >= 0, txt(w, "#app").slice(0, 160));
}

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
