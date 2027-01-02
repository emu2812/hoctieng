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
   PIN v267 (29/11): sóng A (A1/A2/A8/A11) + sóng B (T5/S6/S7) đổi hành vi
   có chủ đích — B3/B6/B7/C2/D1/D2/D3 đã cập nhật: Gợi ý đóng mặc định,
   homeMore/adaptiveNext/homeWelcomeMore/msHomeCard/u8DailyPhrase bỏ,
   Band 0 còn 11 nấc, kiểm tra đầu vào dời sang Lộ trình cá nhân
   (#myPathEntryBtn) + Hồ sơ (#mineEntryRedoBtn), FAQ dời sang Trợ giúp
   (#guideWhy). Mỗi check mới đều assert phần tử thay thế CÓ và bấm được
   bằng đường người dùng, không chỉ assert phần tử cũ vắng mặt.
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
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */ try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
  w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
  return w;
}

/* ---- A. CSS: luật v82 đã gỡ, stretch đã diệt, khung cũ ZH/TC/TP còn ---- */
check("A1 sw.js CACHE_VERSION đã lên v86 (SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);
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
var h = {}; for (var i = 0; i < 19; i++) h["hard" + i] = { step: "s" + i, kind: "quiz", q: "Q" + i + "?", options: ["A", "B"], a: 0, why: "vi A", due: "2026-11-01", fails: 1, done: false };
state.hard = h; saveState(); go('home');`);
check("B1 đúng trạng thái ảnh Bùi (khách, hero Ôn 20 câu trong phiên trộn)",
  (q(w, "#nextCard h2") || { textContent: "" }).textContent.includes("Ôn 20 câu trong phiên trộn")
  && (q(w, "#homeGreet") || { textContent: "" }).textContent.includes("Chào bạn!"));
check("B2 trang chủ EN không còn lưới bento (không .bento-hub, không .bento-tile)",
  !q(w, ".bento-hub") && qa(w, "#app .bento-tile").length === 0);
check("B3 (v267 A-A1/A2/A8; SUA v304 S1: #homeSuggestMore đã bỏ hẳn khỏi home; SUA v312 GĐ2-3 D5: thêm khối Ôn nhanh flashcard #homeFlashcardBlock — màn đầu có hero + khối flashcard, không còn Gợi ý nào khác) màn đầu: chỉ hero + khối flashcard, không còn Gợi ý, không còn adaptiveNext/homeMore/DaySum (con trực tiếp của .home-clean)",
  (function () {
    /* SUA 03/12 v275: loc DaySumCard + homeSideLinks khoi kids (chi hien co dieu kien: tom tat cuoi ngay sau 18:00 / moi chan doan phat am — tien le balance_v68, SUA 01/12 v269). B3 chay luc 23:56 UTC FAIL vi homeSideLinks hien them; web dung theo thiet ke v267 A-A1. */
    /* SUA v312 GĐ2-3 D5: khoi On nhanh flashcard (#homeFlashcardBlock) hien tren trang chu theo track — man dau nay co hero + khoi flashcard (N>0 lon truoc hero, N=0 thu 1 dong sau hero); chi 2 con nay, khong con Goi y nao khac. */
    const kids = [...(q(w, ".home-clean") || { children: [] }).children].filter(function (el) { return el.id !== "DaySumCard" && el.id !== "homeSideLinks"; });
    if (kids.length !== 2) return false;
    if (!kids.some(function (el) { return el.classList.contains("home-hero"); })) return false;
    if (!kids.some(function (el) { return el.id === "homeFlashcardBlock"; })) return false;
    if (q(w, "#homeSuggestMore")) return false;
    if (q(w, "[id^=adaptiveNext]") || q(w, "#homeMore") || q(w, "#homeTodayMore") || q(w, "#homePathMore") || q(w, "#DaySumCard")) return false;
    return true;
  })(), "kids=" + [...(q(w, ".home-clean") || { children: [] }).children].map(function (el) { return el.tagName + "." + (el.id || el.className) + (el.open ? "[open]" : ""); }).join(" "));
check("B4 MỘT việc tiếp theo duy nhất: đúng 1 nút chính trong hero, không nút chính thứ hai ngoài details",
  qa(w, ".home-clean > .home-hero .btn-primary").length === 1 && !!q(w, "#nextBtn"));
check("B5 dòng tiến trình còn trên màn đầu (stat-strip: chuỗi + XP + mục tiêu)",
  !!q(w, "#homeStatusStrip") && txt(w, "#homeStatusStrip").includes("Chuỗi") && txt(w, "#homeStatusStrip").includes("XP"));
check("B6 (v267 A-A2/A8 + WB-S6; SUA v304 S1: #homeSuggestMore + #specToday + #u8DailyPhrase đã bỏ khỏi home) các khối còn đủ: hero gộp (#nextCard + dòng tiến độ, không còn Kế hoạch ngày) + kiểm tra đầu vào đã dời sang Lộ trình (nút #mapEntryBtn, bấm thật mở bài kiểm tra) / Hồ sơ (không mất nội dung)",
  (function () {
    if (!q(w, "#nextCard")) return false;
    if (q(w, "#nextCard #specToday") || q(w, "#specToday")) return false;
    /* homeMore + loginLink + wsOpenBtn + mapGo đã bỏ khỏi trang chủ (A8) */
    if (q(w, "#homeMore") || q(w, "#homeMore #loginLink") || q(w, "#homeMore #wsOpenBtn") || q(w, "#homeMore #mapGo")) return false;
    /* msHomeCard đã bỏ khỏi trang chủ (A2); #homeSuggestMore + #u8DailyPhrase đã bỏ khỏi home ở S1 (Câu biểu đạt mỗi ngày chuyển xuống cuối bài học — Bước 5) */
    if (q(w, "#msHomeCard")) return false;
    if (q(w, "#homeSuggestMore") || q(w, "#u8DailyPhrase")) return false;
    /* thay thế cho #homeMore: kiểm tra đầu vào ở Lộ trình (Thế giới cấp độ) + Hồ sơ → Tiến trình */
    w.eval("go('roadmap')");
    if (!q(w, "#mapEntryBtn")) return false;
    q(w, "#mapEntryBtn").click();
    if ((q(w, "#app") || { textContent: "" }).textContent.indexOf("Kiểm tra trình độ đầu vào (trắc nghiệm)") < 0) return false;
    w.eval("go('mine')");
    if (!q(w, "#mineEntryRedoBtn")) return false;
    w.eval("go('home')");
    return true;
  })());
w.eval("go('roadmap')");
var g7 = 0;
while (w.document.querySelector("#app [data-lazy-body]") && g7++ < 20) { var s7 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var b7 = s7 && s7.querySelector("[data-chapter]"); if (!b7) break; b7.click(); }
var det7 = w.document.querySelector('[data-ch-steps="Band 0"]');
var sec7 = det7 ? det7.closest("section") : null;
var main7 = sec7 ? sec7.querySelectorAll(".path-v")[0] : null;
check("SUA 20/12 v308 G5: nhan sua 06:22 20/12: 10 Viet + 40 ky nang + 1 Tu vung (khong con 50 Viet); B7 (v267 WB-T5/S6/S7; SUA v304 S1: 51 nấc Band 0 nạp lười — phải mở details trước khi đếm; SUA 19/12 v308: 11 -> 51 nấc do Đợt A mở rộng Band 0: +10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói; banner 0/18 -> 0/58) đường đi còn đủ ở Bản đồ: chương 1 có 7 nấc mở đầu (đầu tiên là phát âm 44 âm) + 51 nấc Band 0 (10 Viết + 1 Từ vựng + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói; phát âm đã bỏ khỏi Band 0) + biểu ngữ Chương 1 '0/58 bước'; khối Viết Band 0 gập sẵn, #mapCh1 đã bỏ",
  (function () {
    if (!sec7 || !det7) return false;
    if ((main7 ? main7.querySelectorAll(".step-row").length : 0) !== 7) return false;
    if (!(main7 && (main7.querySelector(".step-row") || { textContent: "" }).textContent.indexOf("44 âm") >= 0)) return false;
    var ban = sec7.querySelector(".unit-banner");
    if (!ban || ban.textContent.indexOf("Chương 1") < 0) return false;
    if (ban.textContent.indexOf("0/58 bước (7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)") < 0) return false;
    if (det7.tagName !== "DETAILS" || det7.open !== false) return false;
    if (q(w, "#mapCh1")) return false;
    det7.open = true; det7.dispatchEvent(new w.Event("toggle"));
    return det7.querySelectorAll(".step-row").length === 51;
  })());
w.eval("go('home')");
check("B8 Vào nhanh theo loại KHÔNG còn trên trang chủ (đã về Luyện tập)",
  !q(w, "#app #typeEntryRow") && !q(w, ".bento-type"));
{
  w.eval("go('practice')");
  check("B9 Luyện tập vẫn có Vào nhanh theo loại đủ 7 nút (thẻ Tìm bài); SUA 30/12 v328 B1: 7->8 nut (+nut Dich; ZH co bai Dich that, EN nut tat theo luat nut thieu, TC/TP van 7 do an nut thieu; SUA 30/12 v328 FIX2-UI: TP an nut Dich thieu; SUA 30/12 v328 FIX2-UI bo sung: EN 8->7 do an nut Dich thieu theo luat DOT SOI-D9b nhu TC/TP, chi ZH co bai Dich that)",
    !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7);
  w.eval("go('home')");
}
check("B10 tiến trình chi tiết KHÔNG còn trên trang chủ (đã về Của tôi)",
  !q(w, "#heatCard") && !q(w, "#heatSummaryCard") && !q(w, "#milestoneCard"));
{
  w.eval("go('mine')");
  check("B11 Của tôi → Tiến trình của tôi có heatmap 90 ô + tổng kết + mốc (SUA 13/12 v300 N6: #mineGrpProgress doi thanh #mineGrpHistory — Lich su & moc; heatmap + tong ket + moc doi theo) (SUA 16/12 v304 FIX-HEATMAP: khach 0 ngay hoc → 0 nut lich, 90 o deu la <span>)",
    !!q(w, "#mineGrpHistory #heatCard") && qa(w, "#heatCard [data-heatday]").length === 90 && qa(w, "#heatCard button[data-heatday]").length === 0 && qa(w, "#heatCard span[data-heatday]").length === 90 &&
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
  check("C1 (v304 S1) EN fresh: thấy màn onboarding 1 màn (#onbOneCard), không lưới bento, chưa thấy thẻ chào (thẻ chào chỉ hiện sau khi bấm Để sau)",
    !!q(w2, "#onbOneCard") && !q(w2, "#onbCard") && !q(w2, "#entryWelcome") && !q(w2, ".bento-hub"));
  check("C2 (v304 S1) EN fresh: bấm Để sau → thẻ chào mừng; kiểm tra đầu vào ở Lộ trình (nút #mapEntryBtn, bấm thật mở bài kiểm tra); FAQ 'Vì sao học kiểu này' ở Trợ giúp (đóng sẵn)",
    (function () {
      /* homeWelcomeMore + u7WhyCard/u7Faq đã bỏ khỏi trang chủ (A11) */
      if (q(w2, "#homeWelcomeMore") || q(w2, "#u7Welcome") || q(w2, "#u7WhyCard") || q(w2, "#u7Faq")) return false;
      if (q(w2, "#entryStartBtn")) return false; /* nút kiểm tra đầu vào đã dời khỏi trang chủ (S6) */
      if (!q(w2, "#onbOneSkip")) return false;
      q(w2, "#onbOneSkip").click();
      if (!q(w2, "#entryWelcome")) return false;
      if (q(w2, "#entryWelcome #specToday")) return false; /* S1: thẻ chào không còn Kế hoạch ngày */
      /* đường người dùng: dimlink trên trang chủ → Lộ trình (redirect từ mypath) → bấm nút kiểm tra mở bài kiểm tra đầu vào */
      if (!q(w2, "#entryToMyPath")) return false;
      q(w2, "#entryToMyPath").click();
      if (!q(w2, "#mapEntryBtn")) return false;
      q(w2, "#mapEntryBtn").click();
      if ((q(w2, "#app") || { textContent: "" }).textContent.indexOf("Kiểm tra trình độ đầu vào (trắc nghiệm)") < 0) return false;
      /* FAQ dời nguyên sang Trợ giúp, gộp vào mục Cách học (#guideHow, đóng sẵn — S3 bỏ #guideWhy riêng) */
      w2.eval("go('guide')");
      const gh = q(w2, "#guideHow");
      if (!gh || gh.open) return false;
      if (gh.textContent.indexOf("Vì sao học kiểu này nhớ lâu") < 0) return false;
      if (gh.textContent.indexOf("Ôn đúng lúc sắp quên") < 0) return false;
      return true;
    })());
}

/* ---- D. ZH/TC/TP cùng khung v84 EN (SUA v92: không còn lưới bento) ---- */
{
  const w3 = loadWindow();
  w3.eval("state.track = 'zh'; state.trackChosen = true; saveState(); go('home')");
  check("D1 (v267 A-A2/A8; SUA v304 S1: #homeSuggestMore đã bỏ khỏi home) hub ZH cùng khung mới: không lưới bento, hero, không còn homeMore/msHomeCard/#homeSuggestMore; thẻ HSKK đầy đủ ở Thế giới cấp độ",
    (function () {
      if (q(w3, ".bento-hub") || !q(w3, ".home-clean > .home-hero")) return false;
      if (q(w3, "#homeMore") || q(w3, "#homeTodayMore") || q(w3, "#homePathMore") || q(w3, "#msHomeCard")) return false;
      if (q(w3, "#homeSuggestMore")) return false;
      w3.eval("go('roadmap')");
      if (!q(w3, "#zhHskkCard")) return false;
      var hk = (q(w3, "#zhHskkCard") || { textContent: "" }).textContent;
      if (hk.indexOf("HSKK Sơ cấp") < 0 || hk.indexOf("HSKK Trung cấp") < 0 || hk.indexOf("HSKK Cao cấp") < 0) return false;
      return (q(w3, "#app h2") || { textContent: "" }).textContent.indexOf("Thế giới cấp độ") >= 0;
    })());
  const w4 = loadWindow();
  w4.eval("state.track = 'tc'; state.trackChosen = true; saveState(); go('home')");
  check("D2 (v267 A-A2/A8; SUA 14/12 v300 vong 2 funcsep F4 + U3; SUA v304 S1: #homeSuggestMore đã bỏ khỏi home) hub TOEIC cùng khung mới: không lưới bento, hero, không còn homeMore/msHomeCard/#homeSuggestMore; mô-đun Luyện Nói TOEIC đầy đủ ở Thế giới cấp độ",
    (function () {
      if (q(w4, ".bento-hub") || !q(w4, ".home-clean > .home-hero")) return false;
      if (q(w4, "#homeMore") || q(w4, "#homeTodayMore") || q(w4, "#homePathMore") || q(w4, "#msHomeCard")) return false;
      if (q(w4, "#homeSuggestMore")) return false;
      w4.eval("go('roadmap')");
      if (!q(w4, "#tcSpeakCard")) return false;
      return (q(w4, "#app h2") || { textContent: "" }).textContent.indexOf("Thế giới cấp độ") >= 0;
    })());
  const w5 = loadWindow();
  w5.eval("state.track = 'tp'; state.trackChosen = true; saveState(); go('home')");
  check("D3 (v267 A-A2/A8; SUA 14/12 v300 vong 2 funcsep F4 + U3; SUA v304 S1: #homeSuggestMore đã bỏ khỏi home) hub TOPIK cùng khung mới: không lưới bento, hero, không còn homeMore/msHomeCard/#homeSuggestMore; mô-đun Luyện Nói TOPIK đầy đủ ở Thế giới cấp độ",
    (function () {
      if (q(w5, ".bento-hub") || !q(w5, ".home-clean > .home-hero")) return false;
      if (q(w5, "#homeMore") || q(w5, "#homeTodayMore") || q(w5, "#homePathMore") || q(w5, "#msHomeCard")) return false;
      if (q(w5, "#homeSuggestMore")) return false;
      w5.eval("go('roadmap')");
      if (!q(w5, "#tpSpeakCard")) return false;
      return (q(w5, "#app h2") || { textContent: "" }).textContent.indexOf("Thế giới cấp độ") >= 0;
    })());
}

/* ---- E. Heatmap đã dời về Của tôi: số liệu + bấm ô ngày vẫn đúng ---- */
{
  const w6 = loadWindow();
  w6.eval("state.entrySkipped = true; saveState(); go('mine')");
  const cells = qa(w6, "#heatCard [data-heatday]");
  check("E1 Của tôi: heatmap có đúng 90 ô ngày", cells.length === 90, "n=" + cells.length);
  check("E1b (SUA 16/12 v304 FIX-HEATMAP) khach 0 ngay hoc: 0 nut lich, 90 o trong la <span> (chi ngay co hoc moi bam duoc)", qa(w6, "#heatCard button[data-heatday]").length === 0 && qa(w6, "#heatCard span[data-heatday]").length === 90, "nut=" + qa(w6, "#heatCard button[data-heatday]").length + " span=" + qa(w6, "#heatCard span[data-heatday]").length);
  check("E1c (SUA 16/12 v304 FIX-HEATMAP) dong goi y dung thuc te: Bấm vào một ngày có học", (q(w6, "#heatCard") || {}).textContent.indexOf("Bấm vào một ngày có học để xem chi tiết.") >= 0);
  check("E2 khách trống: heatmap toàn lv0, tổng kết 0 / 90, ghi rõ chưa có hoạt động",
    cells.every(function (c) { return c.className.indexOf("lv0") >= 0; }) &&
    (q(w6, "#heatSummaryCard") || {}).textContent.indexOf("0 / 90") >= 0 &&
    (q(w6, "#heatDetail") || {}).textContent.indexOf("Chưa có hoạt động") >= 0);
  w6.eval("var _t = todayStr(); state.checkin[_t] = true; state.studyLog[_t] = 45; state.xp = 60; saveState(); go('mine');");
  const hd = w6.eval("heatData()");
  check("E3 heatData đếm đúng từ state đã gieo (1 ngày, 45 phút)", hd.studiedCount === 1 && hd.totalMinutes === 45, JSON.stringify({ s: hd.studiedCount, m: hd.totalMinutes }));
  /* E3b (SUA 16/12 v304 FIX-STREAK, Linh 23:54 16/12): gieo them 100 ngay lien tuc
     truoc hom nay — cung hom nay da diem danh o E3 thanh chuoi 101 ngay.
     "Chuoi dai nhat" phai = 101 (tinh tren toan bo du lieu), KHONG bi cat
     thanh 90 nhu cach tinh cu; studiedCount/totalMinutes van dem trong 90 ngay. */
  w6.eval("for (var _i = 1; _i <= 100; _i++) { state.checkin[addDaysStr(todayStr(), -_i)] = true; } saveState(); go('mine');");
  const hd2 = w6.eval("heatData()");
  check("E3b (SUA 16/12 v304 FIX-STREAK) chuoi 101 ngay: longestStreak = 101, khong cat 90", hd2.longestStreak === 101, "longest=" + hd2.longestStreak);
  check("E3c (SUA 16/12 v304 FIX-STREAK) chuoi 101 ngay: studiedCount = 90, totalMinutes van 45 (chi dem 90 ngay)", hd2.studiedCount === 90 && hd2.totalMinutes === 45, JSON.stringify({ s: hd2.studiedCount, m: hd2.totalMinutes }));
  const cells2 = qa(w6, "#heatCard [data-heatday]");
  const todayCell = cells2.filter(function (c) { return c.dataset.heatday === w6.eval("todayStr()"); })[0];
  check("E4 ô hôm nay đậm mức lv3 với 45 phút (SUA 16/12 v304 FIX-HEATMAP: ngay co hoc la <button>)", !!todayCell && todayCell.tagName === "BUTTON" && todayCell.className.indexOf("lv3") >= 0, todayCell ? todayCell.tagName + " " + todayCell.className : "no-cell");
  if (todayCell) todayCell.click();
  check("E5 bấm ô ngày hiện chi tiết thật của ngày đó (45 phút)",
    (q(w6, "#heatDetail") || {}).textContent.indexOf("45 phút") >= 0, (q(w6, "#heatDetail") || {}).textContent);
  const msTxt = (q(w6, "#milestoneCard") || {}).textContent || "";
  check("E6 XP 60 thì mốc Cấp 1 hiển thị đã đạt", msTxt.indexOf("Cấp 1") >= 0 && msTxt.indexOf("đã đạt") >= 0, msTxt.slice(0, 120));
}

console.log("\nTONG HOME CLEAN v84: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);