/* SỬA 29/10/2026 (SPEC Dashboard): dải reviewStrip cũ đã thay bằng Dashboard #specToday — các assert dưới dùng #specToday, số liệu không đổi.
   Test jsdom đợt giao diện v2 + giấu chữ (26/10/2026).
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gd_v2.js
   Không hoán đổi file thật. */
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

function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
function TESTC(w) { return w.eval("__TEST_CONTENT"); }
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ Suite H: màn chính người mới ============ */
console.log("\n== Suite H: người mới ==");
{
  const { w } = loadWindow(null);
  check("H1 người mới: đúng 1 nút chính", w.document.querySelectorAll(".btn-primary").length === 1, "found " + w.document.querySelectorAll(".btn-primary").length);
  check("H2 thẻ chào mừng có đúng 2 đường: Kiểm tra (chính) + Bỏ qua", !!w.document.querySelector("#entryStartBtn") && w.document.querySelector("#entryStartBtn").classList.contains("btn-primary") && txt(w, "#nextBtn") === "Bỏ qua, học từ đầu");
  check("H3 cặp 2812 ở dải chào mừng (cả rồng lẫn rắn)", !!w.document.querySelector("#entryWelcome svg.dragon") && !!w.document.querySelector("#entryWelcome svg.snake"));
  check("H4 lời chào nhắc 2812 ở mức tối thiểu", (txt(w, "#homeGreet") || "").includes("2812"));
  check("H5 đường đi hiện ngay: 8 nấc chương 1 (7 học + test, SUA 01/11 dot V7)", w.document.querySelectorAll("#homePath .path-node").length === 8, "found " + w.document.querySelectorAll("#homePath .path-node").length);
  check("H6 biểu ngữ đơn vị chương 1 + số nấc", (txt(w, "#homePath .unit-banner") || "").includes("Chương 1") && (txt(w, "#homePath .unit-banner") || "").includes("nấc"));
  check("H7 dải trạng thái mỏng: chuỗi + XP + mục tiêu", !!w.document.querySelector("#homeStatusStrip") && (txt(w, "#homeStatusStrip") || "").includes("Chuỗi") && (txt(w, "#homeStatusStrip") || "").includes("XP"));
  check("H8 câu mỗi ngày gọn: không pill vàng/cam", !!w.document.querySelector("#u8DailyPhrase") && !w.document.querySelector("#u8DailyPhrase .btn-primary") && !w.document.querySelector("#u8DailyPhrase .btn-amber"));
  const ph = w.eval("u8DayPhrase()");
  check("H9 ví dụ câu mỗi ngày là câu KHÁC, không mở đầu bằng câu chính", ph.ex !== ph.en && !ph.ex.startsWith(ph.en), ph.en + " / " + ph.ex);
  click(w, "#nextBtn");
  check("H10 bấm Bỏ qua: 1 bấm tới thẻ từ lớp học + bỏ qua hẳn", txt(w, "#cardBig") === "alphabet" && w.eval("state.entrySkipped") === true);
  click(w, "#btnBack");
  check("H11 sau khi bỏ qua: màn chính trở lại 1 nút chính Học tiếp, không hỏi lại kiểm tra", !w.document.querySelector("#entryWelcome") && (txt(w, "#nextBtn") || "").startsWith("Học tiếp:"));
}

/* ============ Suite S: buổi học hôm nay + thứ tự ôn trước ============ */
console.log("\n== Suite S: buổi học hôm nay ==");
{
  const t = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  const seed = JSON.stringify({
    progress: { "ch1:classroom": { done: true, at: Date.now() } }, xp: 1250, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false,
    cards: {}, hard: { "quiz:test:0": { kind: "quiz", lesson: "test", qi: 0, q: "Câu sai mẫu", options: ["A", "B"], a: 0, why: "Vì A đúng.", streak: 0, level: 0, fails: 1, due: t } },
  });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  check("S1 có mục đến hạn: nút chính nêu Ôn trước", (txt(w, "#nextBtn") || "").includes("Ôn"), txt(w, "#nextBtn"));
  check("S2 dải ôn tập hiện số thật, không trùng mục chính Ôn (SUA 02/11 A4: an muc on trung the chinh)", !!w.document.querySelector("#specToday") && (txt(w, "#specToday") || "").includes("1 việc hôm nay") && !(txt(w, "#specToday") || "").includes("Ôn 1 mục đến hạn"));
  click(w, "#nextBtn");
  check("S3 1 bấm từ màn chính tới Ôn tập (không qua màn chọn)", w.eval("curTab") === "review" && !w.eval("curLesson"));
  const { w: w2 } = loadWindow({ ielts_rebuild_v1: JSON.stringify({ progress: { "ch1:classroom": { done: true, at: Date.now() } }, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, cards: {}, hard: {} }) });
  check("S4 không mục đến hạn: nút chính nêu đúng bước kế tiếp", (txt(w2, "#nextBtn") || "").startsWith("Học tiếp:"), txt(w2, "#nextBtn"));
  click(w2, "#nextBtn");
  /* SUA 28/10 (UI GD-01): chip 2/6 -> 2/5. SUA 01/11 (dot V7): 2/5 -> 2/7. */
  check("S5 1 bấm tới bước kế tiếp (ngữ pháp gram0)", (w2.document.body.textContent || "").includes("Bước 2/7"));
}

/* ============ Suite P: đặt chặng từ kiểm tra đầu vào ============ */
console.log("\n== Suite P: đặt chặng ==");
{
  const { w } = loadWindow(null);
  check("P0 ánh xạ điểm: Band 0 đủ 5/6 lên 2,0; trial 14/16 lên 7,5+", w.eval("entryBandFor('zero', 6, 6)") === "Band 2,0" && w.eval("entryBandFor('zero', 3, 6)") === "Band 0" && w.eval("entryBandFor('trial', 14, 16)") === "Band 7,5+" && w.eval("entryBandFor('trial', 2, 16)") === "Band 0");
  click(w, "#entryStartBtn");
  check("P1 màn chọn kiểm tra có 2 bài", w.document.querySelectorAll("[data-entrypart]").length === 2);
  click(w, '[data-entrypart="zero"]');
  const qs = TESTC(w).zeroTest;
  for (let qi = 0; qi < qs.length; qi++) {
    const a = qs[qi].a;
    const btns = [...w.document.querySelectorAll("#quizBox .q-opt")];
    if (btns.length) { (btns[a] || btns[0]).click(); }
    else {
      const inp = w.document.querySelector("#quizInp");
      const snd = w.document.querySelector("#quizSend");
      if (inp && snd) { inp.value = String(qs[qi].answer || "").split("|")[0]; snd.click(); }
    }
    const nx = w.document.querySelector("#quizNext");
    if (nx) nx.click();
  }
  check("P2 làm xong Band 0 đúng hết: tự đặt chặng 2,0 + ghi rõ trên tổng kết", w.eval("state.entryPlaced") && w.eval("state.entryPlaced.band") === "Band 2,0" && (w.document.body.textContent || "").includes("Chương 2"));
  check("P3 nút thanh dưới nêu đúng bước chặng đã đặt", !!w.document.querySelector("#bottombar #btnNextStep") && (txt(w, "#bottombar #btnNextStep") || "").startsWith("Học tiếp:"));
  click(w, "#bottombar #btnNextStep");
  check("P4 bấm nút thanh dưới: vào đúng bài chặng 2,0 (không về màn chọn)", !!w.eval("curLesson"));
  click(w, "#btnBack");
  check("P5 màn chính sau đặt chặng: biểu ngữ chương 2, không còn thẻ chào mừng", (txt(w, "#homePath .unit-banner") || "").includes("Chương 2") && !w.document.querySelector("#entryWelcome"));
  const { w: w3 } = loadWindow(null);
  w3.eval("state.entryPlaced = {band:'Band 5,0', part:'trial', score:8, total:16, at: Date.now()}; saveState(); go('home');");
  check("P6 chặng đã đặt 5,0: màn chính chỉ đường tới chặng 5,0 (biểu ngữ chương 8)", (txt(w3, "#homePath .unit-banner") || "").includes("Chương 8"), txt(w3, "#homePath .unit-banner"));
}

/* ============ Suite B: thanh dính dưới + ăn mừng ============ */
console.log("\n== Suite B: thanh dưới + ăn mừng ==");
{
  const { w } = loadWindow(null);
  click(w, "#nextBtn");
  /* (sua 27/10, tien le G4e): vong lap 20x Phat am + AI dat cu ma hoa luat
     17:03 25/10 (phat am dat la tu qua ngay). Luat moi hon (Bui 10:38–10:39
     26/10: moi tu hoc qua 5 buoc — nghe -> chon x2 -> phat am -> go)
     bat di het bo 20 the theo luong moi moi toi man tong ket; cac assert
     B1–B4 giu nguyen y (da kiem chung bang probe chay that luong moi). */
  for (let c = 0; c < 20; c++) {
    /* v107: luong moi — nghe -> chon x2 -> phat am 90/90 (tu sang buoc go) -> go dung -> xong the.
       SUA 28/10 (L10): buoc go an tu to — doc tu o buoc 0 (luc con hien de hoc). */
    const wordEl = w.document.querySelector("#cardBig");
    const word = wordEl ? (wordEl.textContent || "").trim() : "";
    click(w, "#vocabHeardNext");
    for (let s = 0; s < 2; s++) {
      let nextBtn = null, tries = 0;
      while (!nextBtn && tries < 4) {
        const opts = Array.from(w.document.querySelectorAll("[data-vkchoice]"));
        if (!opts.length) break;
        opts[tries].click(); tries++;
        nextBtn = w.document.querySelector("#vocabChoiceNext");
      }
      if (!nextBtn) throw new Error("the " + (c + 1) + ": khong qua duoc buoc chon " + (s + 1));
      nextBtn.click();
    }
    click(w, "#btnPronounce"); w.eval("vocabKnownSimulateGrade(90, 90)");
    const inp = w.document.querySelector("#vocabTypeInp");
    if (inp) inp.value = word;
    click(w, "#vocabTypeCheck");
    click(w, "#vocabMultiFinish");
    /* SUA 28/10 (L10): sau moi 5 the co vong on ngan cho the sai trong khoi (test bam thu-sai o buoc chon nen the vao danh sach on) — tra loi het vong on roi moi sang the sau. */
    for (let vr = 0; vr < 20; vr++) {
      const vrOpts = w.document.querySelectorAll("[data-vrchoice]");
      if (!vrOpts.length) break;
      vrOpts[0].click();
      const vrNx = w.document.querySelector("#vrNext");
      if (!vrNx) break;
      vrNx.click();
    }
  }
  check("B1 tổng kết có hoa giấy (12 mảnh) + cặp 2812 ăn mừng", w.document.querySelectorAll(".summarybox .confetti i").length === 12 && !!w.document.querySelector(".summarybox svg.dragon") && !!w.document.querySelector(".summarybox svg.snake"));
  check("B2 nút Sang bài tiếp CHỈ ở thanh dưới, không lặp trong thẻ", !!w.document.querySelector("#bottombar #btnNextStep") && !w.document.querySelector(".summarybox #btnNextStep"));
  check("B3 nút chính trong lúc học không nằm trong thẻ tổng kết lặp lại", w.document.querySelectorAll(".summarybox .btn-primary").length === 0);
  click(w, "#btnNextStep");
  /* SUA 28/10 (UI GD-01): nhu S5, chip 2/6 -> 2/5. SUA 01/11 (dot V7): 2/5 -> 2/7. */
  check("B4 bấm nút thanh dưới tới đúng bước 2", (w.document.body.textContent || "").includes("Bước 2/7"));
  const { w: w2 } = loadWindow(null);
  click(w2, "#nextBtn");
  check("B5 trong lúc học: không có linh vật trong bài (không xao nhãng)", !w2.document.querySelector("#app svg.dragon") && !w2.document.querySelector("#app svg.snake"));
  check("B6 trong lúc học: thanh dưới chỉ có Quay lại (không nút chính lặp)", !!w2.document.querySelector("#bottombar") && w2.document.querySelector("#bottombar").style.display === "flex" && !w2.document.querySelector("#bottombar #btnNextStep"));
}

/* ============ Suite F: phản hồi thu gọn + màn đọc/nghe 1 nút chính ============ */
console.log("\n== Suite F: phản hồi + màn bài ==");
{
  const { w } = loadWindow(null);
  w.eval("curLesson = {type:'entryCheck', part:'zero'}; lessonStart = Date.now(); runWrong = []; runFirstTry = {}; render();");
  const qs = TESTC(w).zeroTest;
  const clickWrong = () => {
    const a = qs[0].a;
    const btns = [...w.document.querySelectorAll("#quizBox .q-opt")];
    const wrong = btns.find((b, i) => i !== a);
    if (wrong) wrong.click();
  };
  clickWrong(); clickWrong();
  const why = w.document.querySelector("#quizWhy");
  check("F1 sau 2 lần sai: lý do đầy đủ thu gọn sau 1 lần bấm", !!why && !!why.querySelector("details.why-more") && (why.querySelector("summary") || {}).textContent === "Xem giải thích đầy đủ");
  check("F2 kết quả vẫn lên trước (câu đầu ngắn gọn)", !!why && (why.querySelector("b") || {}).textContent.length > 0);
  const { w: w2 } = loadWindow(null);
  w2.eval("curLesson = {type:'skillRead', idx:0}; render();");
  check("F3 bài đọc: đúng 1 nút chính (Làm bài)", w2.document.querySelectorAll("#app .btn-primary").length === 1, "found " + w2.document.querySelectorAll("#app .btn-primary").length);
  w2.eval("curLesson = {type:'skillListen', idx:0}; render();");
  check("F4 bài nghe: đúng 1 nút chính (Chọn câu đã nghe)", w2.document.querySelectorAll("#app .btn-primary").length === 1, "found " + w2.document.querySelectorAll("#app .btn-primary").length);
  w2.eval("openStep(stepById('gram0'), {noNudge:true})");
  check("F5 trạm ngữ pháp: quy tắc thu gọn sau 1 lần bấm, ví dụ vẫn hiện", !!w2.document.querySelector("details.rule-more") && (w2.document.body.textContent || "").includes("Nghe ví dụ trước"));
}

/* ============ Suite M: màn trống + màu + rào chắn ============ */
console.log("\n== Suite M: màn trống, màu, rào chắn ==");
{
  const { w } = loadWindow(null);
  click(w, '.tab[data-tab="review"]');
  check("M1 ôn tập trống: chỉ có rắn (gọn), không có rồng", !!w.document.querySelector("#app svg.snake") && !w.document.querySelector("#app svg.dragon"));
  click(w, '.tab[data-tab="mypath"]');
  check("M2 lộ trình riêng (khách): chỉ có rồng, không có rắn", !!w.document.querySelector("#app svg.dragon") && !w.document.querySelector("#app svg.snake"));
  check("M3 đủ 6 màu nhấn kỹ năng (chip + biến CSS)", ["--sk-vocab", "--sk-grammar", "--sk-read", "--sk-listen", "--sk-speak", "--sk-write"].every((k) => htmlSrc.includes(k)) && htmlSrc.includes(".skill-chip.sk-read"));
  check("M4 giảm chuyển động tắt hẳn nhún nhảy + hoa giấy", htmlSrc.includes("@media (prefers-reduced-motion:reduce)") && htmlSrc.includes(".masc-bob{animation:none}"));
  const symStart = htmlSrc.indexOf('<symbol id="msc-dragon"');
  const symEnd = htmlSrc.indexOf("</defs>", symStart);
  const symBytes = Buffer.byteLength(htmlSrc.slice(symStart, symEnd), "utf8");
  check("M5 SVG linh vật nội tuyến nhỏ (không asset ngoài)", symBytes > 0 && symBytes < 5000, "bytes=" + symBytes);
  check("M6 rào chắn: không nút Tôi không biết, không nút Gương riêng, không tự chấm thẻ từ", !htmlSrc.includes("btnMirror") && !htmlSrc.includes("vocabMirrorSlot") && !htmlSrc.includes("gd23SelfRate") && !htmlSrc.includes('"Tôi không biết"'));
  check("M7 giữ nguyên dòng Đã thuộc X/44 âm ở bản đồ phát âm", htmlSrc.includes("Đã thuộc") && htmlSrc.includes("/44 âm"));
  check("M8 thanh tiến độ trong bài quiz + bước chặng", (() => { const { w: w2 } = loadWindow(null); w2.eval("curLesson = {type:'entryCheck', part:'zero'}; render();"); return !!w2.document.querySelector(".les-progress"); })());
}
console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
