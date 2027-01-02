/* Probe trang bài học 3 cột — v94 (Chặng 4).
   TRƯỚC v94: trang bài học 2 cột (thân bài 1 luồng + cột tham khảo);
   bài Nghe/Đọc chương 1 có đoạn văn + câu hỏi nối nhau trong một cột;
   bài từ vựng hiện 2 thanh (Tiến độ chương + thanh 5 nấc của thẻ);
   quiz ngữ pháp còn nhãn "Tiến độ chương" mồ côi (fix P9 chỉ gỡ thanh);
   lessonframe dính top:0 nên khi cuộn bị topbar (66px, có nút Gia sư AI)
   đè lên; mục khó cũ từ game giải trí (trước v70) dạng "Game: ... undefined"
   vẫn có thể hiện trong Sổ lỗi sai.
   SAU v94: bài có khối lý thuyết trước khối thực hành thì tách thành 3 cột
   (Nội dung | Thực hành | Tham khảo); bài chỉ có một khối (từ vựng, ngữ
   pháp, quiz, phát âm) hoặc bài workspace (đã 3 cột sẵn) giữ nguyên;
   trong trang bài chỉ còn đúng 1 thanh tiến trình (+ không còn nhãn mồ côi);
   lessonframe neo đúng dưới topbar (top:66px), panel Gia sư AI dời xuống
   74px; mục khó cũ dạng "Game:"/"Từ đã chơi"/"undefined" bị ẩn khỏi
   Sổ lỗi sai + buổi ôn + số đến hạn. Nội dung bài giữ nguyên 100%.
   v106c: lessonframe BO dinh (cuon troi di, chi topbar 66px con dinh) de
   mep tren noi dung chinh khong bi xen khi cuon; top dinh cot phai = 78px.
   Bài học TC/TP không có khung .lessonframe (renderer riêng, một việc một
   màn) nên không tách cột — chỉ kiểm không crash + không còn chữ sót v70.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_lesson_3col_v94.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
  return w;
}
function nBars(w) { return qa(w, ".lesson-main .les-progress").length + qa(w, ".lesson-main .bar").length; }
function nLabels(w) { return qa(w, ".lesson-main .les-progress-label").length; }
function orderOK(w) {
  const th = q(w, ".lesson-col-theory"), pr = q(w, ".lesson-col-practice"), side = q(w, ".bento-side");
  /* SUA 13/12 v300 N11: cot phai .bento-side ('Tham khảo') da bo khoi man bai hoc — chi con 2 cot Noi dung → Thuc hanh, thu tu do. */
  if (!th || !pr || side) return false;
  const Node = w.Node;
  const thBeforePr = (th.compareDocumentPosition(pr) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
  return thBeforePr;
}

/* A. Cache bump v94. */
check("A1 sw.js CACHE_VERSION đã lên ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

/* B. Bài Nghe chương 1 (EN) tách 3 cột. */
(function () {
  const w = loadWindow();
  try { w.eval("openStep(stepById(\"listen0\"), {noNudge:true})"); } catch (e) { check("B1 EN Nghe ch1 mở không lỗi", false, String(e && e.message)); return; }
  check("B1 EN Nghe ch1 mở không lỗi", true);
  check("B2 EN Nghe ch1 có 3 cột (lesson-3col + has-cols)", q(w, "#app.lesson-3col") && q(w, ".lesson-main.has-cols"));
  const th = txt(w, ".lesson-col-theory"), pr = txt(w, ".lesson-col-practice");
  check("B3 cột Nội dung có đoạn nghe, không lẫn câu hỏi", th.includes("Nghe đoạn chào hỏi") && !th.includes("Câu 1:"));
  check("B4 cột Thực hành có đủ 3 câu hỏi", pr.includes("Trả lời 3 câu hỏi") && pr.includes("Câu 1:") && pr.includes("Câu 2:") && pr.includes("Câu 3:"));
  check("B5 thứ tự cột: Nội dung → Thực hành (SUA 13/12 v300 N11: khong con cot Tham khao — .bento-side da bo)", orderOK(w));
  check("B6 cột Tham khảo đã bỏ (SUA 13/12 v300 N11: aside.bento-side bo khoi man bai hoc — khong con 'Tham khảo' / 'Thứ tự học' / 'TIẾN TRÌNH CỦA BẠN' o cot phai)", !q(w, ".bento-side") && !txt(w, "#app").includes("TIẾN TRÌNH CỦA BẠN") && !txt(w, "#app").includes("Thứ tự học") && !txt(w, "#app").includes("Tham khảo"));
  check("B7 chỉ còn đúng 1 thanh tiến trình (Tiến độ chương)", nBars(w) === 1 && nLabels(w) === 1 && txt(w, ".les-progress-label").includes("Tiến độ chương"), "bars=" + nBars(w) + " labels=" + nLabels(w));
  check("B8 không tách trùng: mỗi cột đúng 1 qblock gốc (3 câu hỏi lồng trong khối thực hành)", qa(w, ".lesson-col-theory > .qblock").length === 1 && qa(w, ".lesson-col-practice > .qblock").length === 1, "theory=" + qa(w, ".lesson-col-theory > .qblock").length + " practice=" + qa(w, ".lesson-col-practice > .qblock").length);
})();

/* C. Bài Đọc chương 1 (EN) tách 3 cột. */
(function () {
  const w = loadWindow();
  try { w.eval("openStep(stepById(\"read0\"), {noNudge:true})"); } catch (e) { check("C1 EN Đọc ch1 mở không lỗi", false, String(e && e.message)); return; }
  check("C1 EN Đọc ch1 mở không lỗi", true);
  check("C2 EN Đọc ch1 có 3 cột", q(w, "#app.lesson-3col") && q(w, ".lesson-main.has-cols"));
  const th = txt(w, ".lesson-col-theory"), pr = txt(w, ".lesson-col-practice");
  check("C3 cột Nội dung có đoạn đọc, không lẫn câu hỏi", th.includes("Đọc đoạn giới thiệu") && !th.includes("Câu 1:"));
  check("C4 cột Thực hành có đủ 3 câu hỏi", pr.includes("Trả lời 3 câu hỏi") && pr.includes("Câu 1:") && pr.includes("Câu 3:"));
  check("C5 thứ tự cột đúng (SUA 13/12 v300 N11: chi con 2 cot Noi dung → Thuc hanh)", orderOK(w));
  check("C6 chỉ còn đúng 1 thanh tiến trình", nBars(w) === 1 && nLabels(w) === 1, "bars=" + nBars(w) + " labels=" + nLabels(w));
})();

/* D. Bài từ vựng (EN): không tách, chỉ còn thanh 5 nấc của thẻ. */
(function () {
  const w = loadWindow();
  try { w.eval("openStep(stepById(\"classroom\"), {noNudge:true})"); } catch (e) { check("D1 EN từ vựng mở không lỗi", false, String(e && e.message)); return; }
  check("D1 EN từ vựng mở không lỗi", true);
  check("D2 bài một khối thì KHÔNG tách cột", !q(w, "#app.lesson-3col") && !q(w, ".lesson-main.has-cols"));
  check("D3 (v120) thanh chương đã gỡ + thanh 5 nấc của thẻ cũng đã gỡ (tien do chi o thanh tren .vk-progress 1/20)", qa(w, ".lesson-main .les-progress").length === 0 && qa(w, ".lesson-main .bar").length === 0 && nLabels(w) === 0 && !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5", "les=" + qa(w, ".lesson-main .les-progress").length + " bar=" + qa(w, ".lesson-main .bar").length + " labels=" + nLabels(w));
  check("D4 thẻ từ vựng vẫn hiện đủ (SUA 15/12 v303 L-08: bai tu vung ch1 gio la bo chao hoi — the dau 'hello', 'alphabet' theo bo cu sang bo phu 422)", !!q(w, ".vocab-card") && txt(w, ".lesson-main").includes("hello"));
})();

/* E. Bài ngữ pháp lý thuyết (EN): không tách, giữ thanh chương. */
(function () {
  const w = loadWindow();
  try { w.eval("openStep(stepById(\"gram0\"), {noNudge:true})"); } catch (e) { check("E1 EN ngữ pháp mở không lỗi", false, String(e && e.message)); return; }
  check("E1 EN ngữ pháp mở không lỗi", true);
  check("E2 bài một khối thì KHÔNG tách cột", !q(w, "#app.lesson-3col") && !q(w, ".lesson-main.has-cols"));
  check("E3 chỉ còn 1 thanh (Tiến độ chương)", nBars(w) === 1 && nLabels(w) === 1 && txt(w, ".les-progress-label").includes("Tiến độ chương"), "bars=" + nBars(w) + " labels=" + nLabels(w));
})();

/* F. Quiz ngữ pháp (EN): 1 thanh "Tiến độ bài", không còn nhãn mồ côi. */
(function () {
  const w = loadWindow();
  try { w.eval("openLesson({type:'grammar', gIdx:0, quiz:true})"); } catch (e) { check("F1 quiz ngữ pháp mở không lỗi", false, String(e && e.message)); return; }
  check("F1 quiz ngữ pháp mở không lỗi", true);
  check("F2 quiz không tách cột", !q(w, "#app.lesson-3col") && !q(w, ".lesson-main.has-cols"));
  check("F3 chỉ còn 1 thanh + 1 nhãn, nhãn là Tiến độ bài", nBars(w) === 1 && nLabels(w) === 1 && txt(w, ".les-progress-label").includes("Tiến độ bài") && !txt(w, "#app").includes("Tiến độ chương"), "bars=" + nBars(w) + " labels=" + nLabels(w));
})();

/* G. Phát âm (EN): không tách, chỉ còn thanh "Đã học xong X trên 44 âm". */
(function () {
  const w = loadWindow();
  try { w.eval("openStep(stepById(\"pron1\"), {noNudge:true})"); } catch (e) { check("G1 phát âm mở không lỗi", false, String(e && e.message)); return; }
  check("G1 phát âm mở không lỗi", true);
  check("G2 phát âm KHÔNG tách cột", !q(w, "#app.lesson-3col") && !q(w, ".lesson-main.has-cols"));
  check("G3 thanh chương đã gỡ, chỉ còn thanh 44 âm", qa(w, ".lesson-main .les-progress").length === 0 && qa(w, ".lesson-main .bar").length === 1 && nLabels(w) === 0, "les=" + qa(w, ".lesson-main .les-progress").length + " bar=" + qa(w, ".lesson-main .bar").length);
  check("G4 bảng 44 âm vẫn hiện", txt(w, ".lesson-main").includes("44 âm"));
})();

/* H. Workspace (video): đã 3 cột sẵn, không tách lại. */
(function () {
  const w = loadWindow();
  try { w.eval("openLesson({type:'workspace'})"); } catch (e) { check("H1 workspace mở không lỗi", false, String(e && e.message)); return; }
  check("H1 workspace mở không lỗi", true);
  check("H2 workspace giữ lưới 3 cột sẵn có", !!q(w, ".ws-grid") && w.document.body.classList.contains("workspace-open"));
  check("H3 workspace KHÔNG bị tách thêm (không lesson-3col)", !q(w, "#app.lesson-3col"));
  check("H4 workspace chỉ còn 1 thanh (Tiến độ câu)", nBars(w) === 1 && txt(w, ".lesson-main").includes("Tiến độ câu"), "bars=" + nBars(w));
  check("H5 CSS vẫn ẩn panel phụ ở workspace", htmlSrc.includes("body.workspace-open #app.lesson-view:has(>.lesson-main)>.bento-side{display:none}"));
})();

/* I. Nut Gia su AI khong de the: topbar van dinh 66px, lessonframe KHONG
   con dinh (v106c bo sticky de mep tren noi dung khong bi xen khi cuon). */
(function () {
  const w = loadWindow();
  check("I1 nút Hỏi gia sư AI có mặt trong topbar (v267 A-A6: 'Gia sư AI' -> 'Hỏi gia sư AI')", !!q(w, "#tutorFloatBtn") && txt(w, "#tutorFloatBtn").includes("Hỏi gia sư AI"));
  check("I2 topbar dính top:0, cao 66px", htmlSrc.includes(".app-topbar{position:sticky;top:0") && htmlSrc.includes("min-height:66px"));
  check("I3 lessonframe KHONG con dinh (v106c: bo sticky)", !/\.lessonframe\{[^}]*position:sticky/.test(htmlSrc) && /\.lessonframe\{background:var\(--paper\)/.test(htmlSrc));
  check("I4 khong con luat top rieng cho lessonframe (top:66px/70px)", !htmlSrc.includes("body.in-lesson .lessonframe{top:66px}") && !htmlSrc.includes(".app-col .lessonframe{top:70px}"));
  check("I5 panel Gia sư AI dời xuống 74px", htmlSrc.includes("#tutorFloatPanel{position:fixed;right:16px;top:74px"));
  try {
    w.eval("openStep(stepById(\"listen0\"), {noNudge:true})");
    const fr = q(w, ".lessonframe");
    const pos = fr ? w.getComputedStyle(fr).position : "";
    check("I6 vị trí tính được của lessonframe là static (không dính)", pos === "static", "got '" + pos + "'");
  } catch (e) { check("I6 vị trí tính được của lessonframe là static (không dính)", false, String(e && e.message)); }
})();

/* J. Chữ sót v70 — trạng thái khách mới: Ôn tập + Luyện tập sạch. */
(function () {
  const w = loadWindow();
  try { w.eval("go('review')"); } catch (e) { check("J1 tab Ôn tập mở không lỗi", false, String(e && e.message)); return; }
  const rv = txt(w, "#app");
  check("J1 tab Ôn tập (khách mới) không còn 'Game:'/'undefined'/'Từ đã chơi'", !rv.includes("Game:") && !rv.includes("undefined") && !rv.includes("Từ đã chơi"));
  try { w.eval("go('practice')"); } catch (e) { check("J2 tab Luyện tập mở không lỗi", false, String(e && e.message)); return; }
  const sums = qa(w, "#app details summary").map(el => el.textContent);
  check("J2 không còn tiêu đề mục gập kỹ năng nào chứa 'trò chơi'", !sums.some(t => t.includes("trò chơi")), "summaries=" + sums.filter(t => t.includes("trò chơi")).join(" | "));
})();

/* K. Chữ sót v70 — tài khoản có lịch sử ôn tập (mô phỏng mục cũ). */
(function () {
  const w = loadWindow();
  const today = w.eval("todayStr()");
  const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
  w.eval("state.hard['legit1'] = {kind:'quiz', q:'Câu ôn thật', options:['Đáp án A','Đáp án B'], a:0, why:'Vì A đúng.', fails:1, due:'" + today + "'};"
    + "state.hard['legacyGame1'] = {kind:'quiz', q:'Game: từ đúng cho nghĩa undefined', options:['x'], a:0, why:'', fails:2, due:'" + today + "'};"
    + "state.hard['legacyGame2'] = {kind:'quiz', q:'Game: Từ đã chơi: rồng lửa', options:['x'], a:0, why:'', fails:1, due:'" + tomorrow + "'};"
    + "saveState();");
  check("K1 dueHard loại mục game cũ, giữ mục thật", (function () { const ks = w.eval("dueHard().map(function(x){return x.key})"); return Array.isArray(ks) && ks.indexOf("legit1") >= 0 && ks.indexOf("legacyGame1") < 0; })(), "got " + JSON.stringify(w.eval("dueHard().map(function(x){return x.key})")));
  check("K2 undueHard loại mục game cũ chưa đến hạn", (function () { const ks = w.eval("undueHard().map(function(x){return x.key})"); return Array.isArray(ks) && ks.indexOf("legacyGame2") < 0; })(), "got " + JSON.stringify(w.eval("undueHard().map(function(x){return x.key})")));
  try { w.eval("go('review')"); } catch (e) { check("K3 tab Ôn tập mở không lỗi", false, String(e && e.message)); return; }
  const rv = txt(w, "#app");
  check("K3 Sổ lỗi sai hiện mục thật, không hiện chữ game cũ", rv.includes("Câu ôn thật") && !rv.includes("Game:") && !rv.includes("undefined") && !rv.includes("Từ đã chơi"));
})();

/* L. Track ZH: bài Nghe/Đọc/Vocab — không crash, 1 thanh, không tách sai. */
(function () {
  const w = loadWindow();
  w.eval("state.track='zh'; state.trackChosen=true; saveState(); render();");
  try { w.eval("openLesson({type:'zhListen', idx:0})"); } catch (e) { check("L1 ZH Nghe mở không lỗi", false, String(e && e.message)); return; }
  check("L1 ZH Nghe mở không lỗi", true);
  check("L2 ZH Nghe: một việc một màn, không tách cột sai (SUA 13/12 v300 N11: khong con .bento-side o man bai hoc)", !q(w, "#app.lesson-3col") && !q(w, ".bento-side"));
  check("L3 ZH Nghe: không thừa thanh tiến trình", nBars(w) <= 1, "bars=" + nBars(w));
  try { w.eval("openLesson({type:'zhRead', idx:0})"); } catch (e) { check("L4 ZH Đọc mở không lỗi", false, String(e && e.message)); return; }
  check("L4 ZH Đọc mở không lỗi", true);
  check("L5 ZH Đọc: không tách cột sai, không thừa thanh", !q(w, "#app.lesson-3col") && nBars(w) <= 1, "bars=" + nBars(w));
  try { w.eval("openLesson({type:'zhVocab', setKey:'starter'})"); } catch (e) { check("L6 ZH từ vựng mở không lỗi", false, String(e && e.message)); return; }
  check("L6 ZH từ vựng mở không lỗi", true);
  check("L7 ZH từ vựng (v120): thanh chương đã gỡ + thanh 5 nấc của thẻ cũng đã gỡ (tien do chi o thanh tren .vk-progress)", qa(w, ".lesson-main .les-progress").length === 0 && qa(w, ".lesson-main .bar").length === 0 && !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === String(Math.round(100 / w.eval("ZH_STARTER.cards.length"))), "les=" + qa(w, ".lesson-main .les-progress").length + " bar=" + qa(w, ".lesson-main .bar").length);
})();

/* M. Track TC/TP: bài học renderer riêng — không crash, không chữ sót v70. */
(function () {
  const w = loadWindow();
  w.eval("state.track='tc'; state.trackChosen=true; saveState(); render();");
  try { w.eval("tcOpenStep('l0')"); } catch (e) { check("M1 TC Nghe mở không lỗi", false, String(e && e.message)); return; }
  check("M1 TC Nghe mở không lỗi", true);
  check("M2 TC Nghe không còn chữ sót v70", !txt(w, "#app").includes("Game:") && !txt(w, "#app").includes("undefined"));
  w.eval("state.track='tp'; state.trackChosen=true; saveState(); render();");
  try { w.eval("tpOpenStep('l0')"); } catch (e) { check("M3 TP Nghe mở không lỗi", false, String(e && e.message)); return; }
  check("M3 TP Nghe mở không lỗi", true);
  check("M4 TP Nghe không còn chữ sót v70", !txt(w, "#app").includes("Game:") && !txt(w, "#app").includes("undefined"));
})();

/* N. Mobile: 3 cột xếp dọc đúng thứ tự, không tràn (luật CSS). */
(function () {
  check("N1 lưới 3 cột chỉ bật từ 1200px trở lên", htmlSrc.includes("@media (min-width:1200px){#app.lesson-view.lesson-3col:has(>.lesson-main){grid-template-columns:minmax(0,1fr) 300px"));
  check("N2 hai cột thân bài chia đôi từ 1200px trở lên", htmlSrc.includes(".lesson-main.has-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)"));
  check("N3 cột tham khảo hiện dưới cùng ở bài đã tách (mobile)", htmlSrc.includes("#app.lesson-view.lesson-3col:has(>.lesson-main)>.bento-side{display:block"));
  check("N4 cột thân bài có min-width:0 (không tràn ngang)", htmlSrc.includes(".lesson-main.has-cols>.lesson-col-theory,.lesson-main.has-cols>.lesson-col-practice{min-width:0}"));
})();

console.log("\n==== KET QUA: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);