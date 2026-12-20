/* Probe trang chủ thống nhất — v92 (đợt thống nhất cuối: một khung kiểu v84 EN
   cho cả 4 track).
   TRƯỚC v92: EN 1 cột (hero + 4 details đóng); ZH/TC/TP lưới bento 3 cột
   (TOEIC/TOPIK trống lớn cột giữa, TOPIK trống nhất); "VÀO NHANH THEO LOẠI"
   có ở ZH/TC/TP nhưng không có ở EN; TC/TP hero "Học tiếp → +10 XP" khác
   khung EN; lời chào + số mục gấp khác nhau; ZH có Bảng phát âm/Hệ E/HSKK
   trên trang chủ, EN giàu nhất.
   SAU v92: cả 4 track cùng khung — stat-strip + lời chào + MỘT việc tiếp
   theo "Học tiếp" + dòng tiến trình; các khối còn lại vào details đóng sẵn,
   cùng thứ tự: Việc hôm nay → Đường đi chặng hiện tại → Gợi ý học hôm nay
   → Xem thêm. "VÀO NHANH THEO LOẠI" không còn ở trang chủ (đã có đủ ở
   Luyện tập). Nội dung thật từng track giữ nguyên, chỉ xếp lại vào khung.
   Bài kiểm tra đầu vào: EN/ZH có ở hero khi mới (vị trí chung); TC/TP
   chưa có — KHÔNG hiện ô trống. Không sửa khoảng trắng BÊN TRONG thẻ
   (việc này chờ Bùi phán trang chủ v84).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_home_unified_v92.js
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
/* Khung chung: hero đầu, còn lại details đóng, đúng thứ tự. */
function frameOK(w, label) {
  const clean = q(w, ".home-clean");
  if (!clean) { check(label + " có .home-clean", false, "no .home-clean"); return; }
  const kids = [...clean.children];
  check(label + " màn đầu: hero đầu tiên, còn lại toàn details ĐÓNG",
    kids.length >= 3 && kids[0].classList.contains("home-hero") &&
    kids.slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; }),
    "kids=" + kids.map(function (el) { return el.tagName + "." + (el.id || el.className); }).join(" "));
  const order = kids.slice(1).map(function (el) { return el.id; });
  const want = ["homeWelcomeMore", "homeTodayMore", "homePathMore", "homeSuggestMore", "homeMore"];
  const seq = order.filter(function (id) { return want.indexOf(id) >= 0; });
  check(label + " thứ tự mục đúng: Việc hôm nay → Đường đi → Gợi ý → Xem thêm",
    JSON.stringify(seq) === JSON.stringify(want.filter(function (id) { return seq.indexOf(id) >= 0; })),
    "seq=" + seq.join(","));
  check(label + " không lưới bento trên trang chủ", !q(w, ".bento-hub") && qa(w, "#app .bento-tile").length === 0);
  check(label + " đúng 1 nút chính trong hero",
    qa(w, ".home-clean > .home-hero .btn-primary").length === 1,
    "n=" + qa(w, ".home-clean > .home-hero .btn-primary").length);
  check(label + " stat-strip còn trên màn đầu (chuỗi + XP)",
    !!q(w, "#homeStatusStrip") && txt(w, "#homeStatusStrip").includes("Chuỗi") && txt(w, "#homeStatusStrip").includes("XP"));
  check(label + " VÀO NHANH THEO LOẠI không còn trên trang chủ",
    !q(w, "#app #typeEntryRow") && !q(w, ".bento-type"));
  check(label + " có lời chào", (q(w, "#homeGreet") || { textContent: "" }).textContent.includes("2812"));
}

/* ---- A. sw.js ---- */
check("A1 sw.js CACHE_VERSION đã lên ielts-cache-v113", swSrc.indexOf("ielts-cache-v113") >= 0);

/* ---- B. EN returning (khách, 19 mục đến hạn như ảnh Bùi) — khung v84 giữ nguyên ---- */
{
  const w = loadWindow();
  w.eval(`state.entrySkipped = true;
var h = {}; for (var i = 0; i < 19; i++) h["hard" + i] = { due: "2026-11-01", fails: 1, done: false };
state.hard = h; saveState(); go('home');`);
  frameOK(w, "B EN returning");
  check("B1 EN hero Ôn 19 mục đến hạn",
    (q(w, "#nextCard h2") || { textContent: "" }).textContent.includes("Ôn 19 mục đến hạn"));
  check("B2 EN nội dung còn đủ trong details đóng (v113: Xem thêm gom lại — Trò chơi thay Chơi thử, Kiểm tra nhanh gộp vào Làm lại kiểm tra đầu vào; Đóng băng chuỗi đã về Của tôi)",
    !!q(w, "#homeTodayMore #specToday") && !!q(w, "#homePathMore #homePath") &&
    qa(w, "#homePath .path-node").length === 8 &&
    !!q(w, "#homeSuggestMore #msHomeCard") && !!q(w, "#homeSuggestMore #u8DailyPhrase") &&
    !!q(w, "#homeMore #homeGamesGo") && !!q(w, "#homeMore #mapGo") && !!q(w, "#homeMore #loginLink"));
  const nb = q(w, "#nextBtn");
  if (nb) nb.click();
  check("B3 bấm Học tiếp (Ôn 19 mục) vẫn vào đúng tab Ôn tập",
    (q(w, "#app h2") || { textContent: "" }).textContent.includes("Ôn tập"));
}

/* ---- C. EN fresh — chào mừng + FAQ trong details đóng ---- */
{
  const w = loadWindow();
  w.eval("go('home')");
  frameOK(w, "C EN fresh");
  check("C1 EN fresh: thẻ chào mừng trong hero, FAQ trong details đóng",
    !!q(w, "#entryWelcome") && !!q(w, "#homeWelcomeMore #u7Welcome") &&
    !!q(w, "#u7WhyCard") && !!q(w, "#u7Faq") && !q(w, "#homeTodayMore"));
}

/* ---- D. ZH fresh — entry test ở hero, nội dung ZH còn đủ ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'zh'; state.trackChosen = true; state.zhEntrySkipped = false; state.zhEntryPlaced = false; state.zhDone = {}; state.zhPos = {}; state.zhPhDone = {}; saveState(); go('home')");
  frameOK(w, "D ZH fresh");
  check("D1 ZH fresh: hero chào mừng có nút Kiểm tra đầu vào HSK",
    !!q(w, "#zhEntryWelcome #zhEntryStartBtn") && !!q(w, "#zhHomeStageBtn"));
  check("D2 ZH đường đi: Chặng hiện tại 1, 0/76 bước học",
    (txt(w, "#homePathMore #zhHomePath") || "").includes("Chặng hiện tại: Chặng 1") &&
    (txt(w, "#homePathMore #zhHomePath") || "").includes("0/76 bước học"));
  check("D3 ZH gợi ý: nhiệm vụ giao tiếp + HSKK + Hệ E còn đủ",
    !!q(w, "#homeSuggestMore #msHomeCard") && !!q(w, "#homeSuggestMore #zhHomeHskkLink") &&
    !!q(w, "#homeSuggestMore #zhSystemE"));
  check("D4 ZH xem thêm: bản đồ + đăng nhập; đóng băng chuỗi đã về Của tôi (đúng 1 lần)",
    !!q(w, "#homeMore #zhHomeFullMapBtn") && !!q(w, "#homeMore #zhLoginLink") &&
    (() => { w.eval("go('mine')"); const t = (q(w, "#app") || { textContent: "" }).textContent; const n = (t.match(/còn \d+ lượt/g) || []).length; const ok = !!q(w, "#freezeCard") && n === 1; w.eval("state.track='zh'; go('home')"); return ok; })());
  check("D5 ZH không còn tile đóng băng/tài khoản riêng (đã vào Xem thêm)",
    !q(w, "#zhHomeFreeze") && !q(w, "#zhHomeAccount"));
}

/* ---- E. ZH returning — hero Học tiếp, Việc hôm nay có ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'zh'; state.trackChosen = true; state.zhEntrySkipped = true; saveState(); go('home')");
  frameOK(w, "E ZH returning");
  check("E1 ZH returning: hero Học tiếp, nút xem chặng còn",
    !!q(w, "#zhNextCard #zhNextBtn") && !!q(w, "#zhHomeStageBtn"));
  check("E2 ZH returning: Việc hôm nay trống thì KHÔNG hiện ô trống, 3 mục còn lại đủ",
    !q(w, "#homeTodayMore") && !!q(w, "#homePathMore #zhHomePath") &&
    !!q(w, "#homeSuggestMore #msHomeCard") && !!q(w, "#homeMore #zhEntryRedoLink"),
    "specTodayZhHTML rỗng ở trạng thái chưa có việc (0 mục, hiddenWork) — khung cũ render tile rỗng, v92 bỏ hẳn");
  const wE2 = loadWindow();
  wE2.eval("state.track = 'zh'; state.trackChosen = true; state.zhEntrySkipped = true; state.zhPos = { starter: 5 }; saveState(); go('home')");
  check("E2b ZH returning có bộ từ dở dang: Việc hôm nay hiện trong details đóng",
    !!q(wE2, "#homeTodayMore #specTodayZh") && q(wE2, "#homeTodayMore").open === false &&
    (txt(wE2, "#homeTodayMore") || "").includes("Học dở bộ từ"));
  const nb = q(w, "#zhNextBtn");
  if (nb) { try { nb.click(); } catch (e) {} }
  check("E3 bấm Học tiếp ZH không crash, rời khỏi trang chủ",
    !q(w, "#zhNextCard"), "vẫn ở trang chủ sau khi bấm");
}

/* ---- F. TC returning — khung chung, nội dung TC còn đủ ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'tc'; state.trackChosen = true; saveState(); go('home')");
  frameOK(w, "F TC");
  check("F1 TC hero Học tiếp +10 XP đúng dạng EN",
    !!q(w, "#tcNextCard #tcNextBtn") &&
    (q(w, "#tcNextBtn") || { textContent: "" }).textContent.includes("Học tiếp:") &&
    (q(w, "#tcNextBtn") || { textContent: "" }).textContent.includes("+10 XP"));
  check("F2 TC đường đi: lộ trình 4 chặng còn đủ",
    (txt(w, "#homePathMore #tcHomePath").match(/Chặng/g) || []).length === 4);
  check("F3 TC gợi ý: nhiệm vụ giao tiếp + giải thích TOEIC Nghe–Đọc",
    !!q(w, "#homeSuggestMore #msHomeCard") &&
    (q(w, "#homeSuggestMore") || { textContent: "" }).textContent.includes("TOEIC Nghe–Đọc là gì?"));
  check("F4 TC xem thêm: nút bản đồ TOEIC",
    !!q(w, "#homeMore #tcHomeMapBtn"));
  check("F5 TC chưa có bài kiểm tra đầu vào — không hiện ô trống, không nút kiểm tra",
    !q(w, "#app [id*='Entry']") && !(q(w, "#app") || { textContent: "" }).textContent.includes("Kiểm tra đầu vào"));
  const nb = q(w, "#tcNextBtn");
  if (nb) { try { nb.click(); } catch (e) {} }
  check("F6 bấm Học tiếp TC không crash, rời khỏi trang chủ",
    !q(w, "#tcNextCard"), "vẫn ở trang chủ sau khi bấm");
}

/* ---- G. TP returning — khung chung, nội dung TP còn đủ ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'tp'; state.trackChosen = true; saveState(); go('home')");
  frameOK(w, "G TP");
  check("G1 TP hero Học tiếp +10 XP đúng dạng EN",
    !!q(w, "#tpNextCard #tpNextBtn") &&
    (q(w, "#tpNextBtn") || { textContent: "" }).textContent.includes("Học tiếp:") &&
    (q(w, "#tpNextBtn") || { textContent: "" }).textContent.includes("+10 XP"));
  check("G2 TP đường đi: lộ trình có TOPIK I + TOPIK II",
    txt(w, "#homePathMore #tpHomePath").includes("TOPIK I") &&
    txt(w, "#homePathMore #tpHomePath").includes("TOPIK II"));
  check("G3 TP gợi ý: nhiệm vụ giao tiếp + giải thích TOPIK",
    !!q(w, "#homeSuggestMore #msHomeCard") &&
    (q(w, "#homeSuggestMore") || { textContent: "" }).textContent.includes("TOPIK là gì?"));
  check("G4 TP xem thêm: nút bản đồ TOPIK",
    !!q(w, "#homeMore #tpHomeMapBtn"));
  check("G5 TP chưa có bài kiểm tra đầu vào — không hiện ô trống, không nút kiểm tra",
    !q(w, "#app [id*='Entry']") && !(q(w, "#app") || { textContent: "" }).textContent.includes("Kiểm tra đầu vào"));
  const nb = q(w, "#tpNextBtn");
  if (nb) { try { nb.click(); } catch (e) {} }
  check("G6 bấm Học tiếp TP không crash, rời khỏi trang chủ",
    !q(w, "#tpNextCard"), "vẫn ở trang chủ sau khi bấm");
}

/* ---- H. Luyện tập vẫn có Vào nhanh theo loại (đã dời khỏi trang chủ) ---- */
{
  const w = loadWindow();
  w.eval("go('practice')");
  check("H1 Luyện tập EN vẫn có Vào nhanh theo loại đủ 7 nút",
    !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7);
  w.eval("state.track = 'zh'; state.trackChosen = true; saveState(); go('practice')");
  check("H2 Luyện tập ZH vẫn có Vào nhanh theo loại",
    !!q(w, "#app #typeEntryRow") && qa(w, "#app #typeEntryRow button").length >= 5);
}

console.log("\nTONG HOME UNIFIED v92: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
