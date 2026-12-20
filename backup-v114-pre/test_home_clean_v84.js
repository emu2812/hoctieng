/* Probe trang chủ sạch — v84 (Bùi 18:51 05/11 "nội dung còn quá nhiều và
   quá loạn"; kiểm live 18:55 05/11: nội dung không mất, nhưng lưới bento
   kéo mọi ô cao bằng ô cao nhất — ô giữa ~180px bị kéo theo thẻ phải ~580px
   nên trống ~400px, có thẻ trống tới ~1.250px BÊN TRONG thẻ).
   THIẾT KẾ MỚI: màn đầu trang chủ EN chỉ còn (1) lời chào, (2) MỘT việc
   tiếp theo duy nhất "Học tiếp", (3) dòng tiến trình (stat-strip); mọi khối
   còn lại vào <details> đóng sẵn (Việc hôm nay, Đường đi, Gợi ý học, Xem
   thêm); Vào nhanh theo loại về Luyện tập (đã có đủ ở thẻ Tìm bài);
   tiến trình chi tiết (heatmap/tổng kết/mốc) về Của tôi → Tiến trình của
   tôi. Không xóa khối học thật nào. Diệt stretch: .bento-hub thêm
   align-items:start (cả ZH/TC/TP). THAY THẾ test_home_gap_v82.js (luật v82
   đã gỡ cùng CSS .bento-hub-en).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_home_clean_v84.js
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

/* ---- A. CSS: luật v82 đã gỡ, stretch đã diệt, khung cũ ZH/TC/TP còn ---- */
check("A1 sw.js CACHE_VERSION đã lên v86 (SUA 05/11 v86: bump cache v85 -> v86)", swSrc.indexOf("ielts-cache-v113") >= 0);
check("A2 không còn chuỗi bento-hub-en trong index.html (CSS + JS)", htmlSrc.indexOf("bento-hub-en") < 0);
check("A3 .bento-hub có align-items:start (diệt stretch, ô chỉ cao bằng nội dung)",
  htmlSrc.indexOf(".bento-hub{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);margin:16px 0;align-items:start}") >= 0);
check("A4 luật đặt vị trí v82 đã gỡ (không còn grid-column:1/3 cho hero/today)",
  htmlSrc.indexOf(".bento-hub-en .bento-tile.bento-hero") < 0 && htmlSrc.indexOf("grid-column:1/3;grid-row:2") < 0);
check("A5 khung bento chung cho ZH/TC/TP còn nguyên (hero span 2, wide 1/-1)",
  htmlSrc.indexOf(".bento-tile.bento-hero{grid-column:span 2;grid-row:span 2}") >= 0 &&
  htmlSrc.indexOf(".bento-tile.bento-wide{grid-column:1/-1}") >= 0);
check("A6 CSS trang chủ sạch có .home-clean + details card", htmlSrc.indexOf(".home-clean{margin:16px 0}") >= 0 && htmlSrc.indexOf(".home-clean details.card{margin:12px 0}") >= 0);

/* ---- B. EN returning (khách, 19 mục đến hạn như ảnh Bùi): màn đầu chỉ 3 thứ ---- */
const w = loadWindow();
w.eval(`state.entrySkipped = true;
var h = {}; for (var i = 0; i < 19; i++) h["hard" + i] = { due: "2026-11-01", fails: 1, done: false };
state.hard = h; saveState(); go('home');`);
check("B1 đúng trạng thái ảnh Bùi (khách, hero Ôn 19 mục đến hạn)",
  (q(w, "#nextCard h2") || { textContent: "" }).textContent.includes("Ôn 19 mục đến hạn")
  && (q(w, "#homeGreet") || { textContent: "" }).textContent.includes("Chào bạn!"));
check("B2 trang chủ EN không còn lưới bento (không .bento-hub, không .bento-tile)",
  !q(w, ".bento-hub") && qa(w, "#app .bento-tile").length === 0);
check("B3 màn đầu chỉ có hero + details đóng sẵn (con trực tiếp của .home-clean)",
  (function () {
    const kids = [...(q(w, ".home-clean") || { children: [] }).children];
    return kids.length === 5 && kids[0].classList.contains("home-hero") &&
      kids.slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; });
  })(), "kids=" + [...(q(w, ".home-clean") || { children: [] }).children].map(function (el) { return el.tagName + "." + (el.id || el.className); }).join(" "));
check("B4 MỘT việc tiếp theo duy nhất: đúng 1 nút chính trong hero, không nút chính thứ hai ngoài details",
  qa(w, ".home-clean > .home-hero .btn-primary").length === 1 && !!q(w, "#nextBtn"));
check("B5 dòng tiến trình còn trên màn đầu (stat-strip: chuỗi + XP + mục tiêu)",
  !!q(w, "#homeStatusStrip") && txt(w, "#homeStatusStrip").includes("Chuỗi") && txt(w, "#homeStatusStrip").includes("XP"));
check("B6 các khối còn đủ trong DOM, nằm trong details ĐÓNG (không mất nội dung)",
  !!q(w, "#homeTodayMore #specToday") && q(w, "#homeTodayMore").open === false &&
  !!q(w, "#homePathMore #homePath") && q(w, "#homePathMore").open === false &&
  !!q(w, "#homeSuggestMore #msHomeCard") && !!q(w, "#homeSuggestMore #u8DailyPhrase") && q(w, "#homeSuggestMore").open === false &&
  !!q(w, "#homeMore #wsOpenBtn") && !!q(w, "#homeMore #mapGo") &&
  !!q(w, "#homeMore #loginLink") && q(w, "#homeMore").open === false);
check("B7 đường đi còn đủ: duo-path + 8 nấc + biểu ngữ Chương 1 (trong details đóng)",
  !!q(w, "#homePath .duo-path") && qa(w, "#homePath .path-node").length === 8 &&
  (q(w, "#homePath .unit-banner") || { textContent: "" }).textContent.includes("Chương 1"));
check("B8 Vào nhanh theo loại KHÔNG còn trên trang chủ (đã về Luyện tập)",
  !q(w, "#app #typeEntryRow") && !q(w, ".bento-type"));
{
  w.eval("go('practice')");
  check("B9 Luyện tập vẫn có Vào nhanh theo loại đủ 7 nút (thẻ Tìm bài)",
    !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7);
  w.eval("go('home')");
}
check("B10 tiến trình chi tiết KHÔNG còn trên trang chủ (đã về Của tôi)",
  !q(w, "#heatCard") && !q(w, "#heatSummaryCard") && !q(w, "#milestoneCard"));
{
  w.eval("go('mine')");
  check("B11 Của tôi → Tiến trình của tôi có heatmap 90 ô + tổng kết + mốc",
    !!q(w, "#mineGrpProgress #heatCard") && qa(w, "#heatCard [data-heatday]").length === 90 &&
    !!q(w, "#heatSummaryCard") && !!q(w, "#milestoneCard"));
  w.eval("go('home')");
}
{
  const nb = q(w, "#nextBtn");
  if (nb) nb.click();
  check("B12 bấm Học tiếp (Ôn 19 mục) vẫn vào đúng tab Ôn tập (hành vi giữ nguyên)",
    (q(w, "#app h2") || { textContent: "" }).textContent.includes("Ôn tập"));
  w.eval("go('home')");
}

/* ---- C. EN fresh (khách mới): chào mừng + FAQ trong details đóng ---- */
{
  const w2 = loadWindow();
  w2.eval("go('home')");
  check("C1 EN fresh: thẻ chào mừng trong hero, không lưới bento",
    !!q(w2, "#entryWelcome") && !!q(w2, ".home-clean > .home-hero #entryWelcome") && !q(w2, ".bento-hub"));
  check("C2 EN fresh: FAQ 'Vì sao học kiểu này' trong details đóng, không còn tile today",
    !!q(w2, "#homeWelcomeMore #u7Welcome") && q(w2, "#homeWelcomeMore").open === false &&
    !!q(w2, "#u7WhyCard") && !!q(w2, "#u7Faq") && !q(w2, "#homeTodayMore"));
}

/* ---- D. ZH/TC/TP cùng khung v84 EN (SUA v92: không còn lưới bento) ---- */
{
  const w3 = loadWindow();
  w3.eval("state.track = 'zh'; state.trackChosen = true; saveState(); go('home')");
  check("D1 hub ZH cùng khung v84: không lưới bento, hero + details đóng sẵn",
    !q(w3, ".bento-hub") && !!q(w3, ".home-clean > .home-hero") &&
    [...(q(w3, ".home-clean") || { children: [] }).children].slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; }) &&
    !!q(w3, "#homePathMore #zhHomePath") && !!q(w3, "#homeSuggestMore #msHomeCard"));
  const w4 = loadWindow();
  w4.eval("state.track = 'tc'; state.trackChosen = true; saveState(); go('home')");
  check("D2 hub TOEIC cùng khung v84: không lưới bento, hero + details đóng sẵn",
    !q(w4, ".bento-hub") && !!q(w4, ".home-clean > .home-hero") &&
    [...(q(w4, ".home-clean") || { children: [] }).children].slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; }) &&
    !!q(w4, "#homePathMore #tcHomePath") && !!q(w4, "#homeSuggestMore #msHomeCard"));
  const w5 = loadWindow();
  w5.eval("state.track = 'tp'; state.trackChosen = true; saveState(); go('home')");
  check("D3 hub TOPIK cùng khung v84: không lưới bento, hero + details đóng sẵn",
    !q(w5, ".bento-hub") && !!q(w5, ".home-clean > .home-hero") &&
    [...(q(w5, ".home-clean") || { children: [] }).children].slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; }) &&
    !!q(w5, "#homePathMore #tpHomePath") && !!q(w5, "#homeSuggestMore #msHomeCard"));
}

/* ---- E. Heatmap đã dời về Của tôi: số liệu + bấm ô ngày vẫn đúng ---- */
{
  const w6 = loadWindow();
  w6.eval("state.entrySkipped = true; saveState(); go('mine')");
  const cells = qa(w6, "#heatCard [data-heatday]");
  check("E1 Của tôi: heatmap có đúng 90 ô ngày", cells.length === 90, "n=" + cells.length);
  check("E2 khách trống: heatmap toàn lv0, tổng kết 0 / 90, ghi rõ chưa có hoạt động",
    cells.every(function (c) { return c.className.indexOf("lv0") >= 0; }) &&
    (q(w6, "#heatSummaryCard") || {}).textContent.indexOf("0 / 90") >= 0 &&
    (q(w6, "#heatDetail") || {}).textContent.indexOf("Chưa có hoạt động") >= 0);
  w6.eval("var _t = todayStr(); state.checkin[_t] = true; state.studyLog[_t] = 45; state.xp = 60; saveState(); go('mine');");
  const hd = w6.eval("heatData()");
  check("E3 heatData đếm đúng từ state đã gieo (1 ngày, 45 phút)", hd.studiedCount === 1 && hd.totalMinutes === 45, JSON.stringify({ s: hd.studiedCount, m: hd.totalMinutes }));
  const cells2 = qa(w6, "#heatCard [data-heatday]");
  const todayCell = cells2.filter(function (c) { return c.dataset.heatday === w6.eval("todayStr()"); })[0];
  check("E4 ô hôm nay đậm mức lv3 với 45 phút", !!todayCell && todayCell.className.indexOf("lv3") >= 0, todayCell ? todayCell.className : "no-cell");
  if (todayCell) todayCell.click();
  check("E5 bấm ô ngày hiện chi tiết thật của ngày đó (45 phút)",
    (q(w6, "#heatDetail") || {}).textContent.indexOf("45 phút") >= 0, (q(w6, "#heatDetail") || {}).textContent);
  const msTxt = (q(w6, "#milestoneCard") || {}).textContent || "";
  check("E6 XP 60 thì mốc Cấp 1 hiển thị đã đạt", msTxt.indexOf("Cấp 1") >= 0 && msTxt.indexOf("đã đạt") >= 0, msTxt.slice(0, 120));
}

console.log("\nTONG HOME CLEAN v84: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
