/* Probe trang chủ mới + không gian bài học 3 cột + sửa P10/P9 + gỡ game (assert vắng mặt).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ui_home_workspace.js
   Kiểm tra: sidebar trang chủ map đúng view thật; tìm kiếm lọc dữ liệu thật;
   heatmap/tổng kết/mốc tính từ state thật (khách trống thì số 0 trung thực);
   workspace 3 cột + mức độ thay đổi thật + chip + bản chép đánh số +
   breadcrumb + nút ẩn/hiện + đúng 1 thanh tiến trình; nút gia sư không còn
   nổi đè thẻ; bài quiz chỉ còn 1 thanh tiến trình; GỠ GAME 04/11 (lệnh Bùi
   21:51): mục sidebar Trò chơi, chế độ game-world, hàm thưởng game, thẻ game
   đã đổi thành assert VẮNG MẶT. Không đẩy live. */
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
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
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
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }

const w = loadWindow();
ev(w, "go('home')");

/* 1. Sidebar trang chủ: đủ mục, map đúng view thật */
{
  const btns = qa(w, ".home-sidebar .home-navbtn");
  const mapLen = ev(w, "HOME_NAV_MAP.length");
  check("sidebar có đủ nút theo HOME_NAV_MAP (v113 G1: 8 mục; SUA v304 S1: gộp tab Lộ trình cá nhân vào Thế giới cấp độ)", btns.length === mapLen && mapLen === 8, "buttons=" + btns.length + " map=" + mapLen);
  let mapOk = true, detail = "";
  ev(w, "HOME_NAV_MAP").forEach(function (e) {
    if (e.target !== "games" && !q(w, '#appSidebarNav [data-tab="' + e.target + '"]')) { mapOk = false; detail += "no-tab:" + e.target + " "; }
  });
  check("mọi mục sidebar đều map tới tab thật (trừ Trò chơi là hub view, không phải tab)", mapOk, detail);
  ev(w, "go('practice')");
  let secOk = true, secDetail = "";
  ev(w, "HOME_NAV_MAP").forEach(function (e) {
    if (e.section && !w.document.getElementById(e.section)) { secOk = false; secDetail += "no-section:" + e.section + " "; }
  });
  check("mục sidebar có section đều trỏ tới khối thật ở tab Luyện tập", secOk, secDetail);
  ev(w, "go('home')");
  const gameBtns = qa(w, ".home-navbtn").filter(function (b) { return b.textContent.indexOf("Trò chơi") >= 0; });
  const gameEntry = ev(w, "HOME_NAV_MAP").filter(function (e) { return e.label.indexOf("Trò chơi") >= 0; })[0];
  check("sidebar có đúng 1 mục Trò chơi trỏ hub games, HOME_NAV_MAP không trỏ tab Giải trí", gameBtns.length === 1 && !!gameEntry && gameEntry.target === "games" && ev(w, "HOME_NAV_MAP").every(function (e) { return e.target !== "entertainment"; }));
  ev(w, "go('home')");
}

/* 2. Tìm kiếm lọc dữ liệu thật */
{
  const inp = q(w, "#tbSearchInp");
  check("có thanh tìm kiếm ở thanh trên (V75: một ô duy nhất trong DOM; v312: + nút Ôn từ #tbFlashBtn + icon 🔍 #tbSearchBtn)", !!inp && qa(w, "#tbSearchInp").length === 1 && !!q(w, "#tbFlashBtn") && !!q(w, "#tbSearchBtn"));
  if (inp) {
    if (ev(w, "topbarMode()") === "phone" && !ev(w, "topbarSearchOpen()")) { const _sb = q(w, "#tbSearchBtn"); if (_sb) _sb.click(); } /* v312 GĐ2-1: điện thoại mở ô bằng 🔍 trước khi gõ */
    inp.value = "nghe";
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    const res = qa(w, "#homeSearchResults [data-searchres]");
    check("tìm 'nghe' trả kết quả thật", res.length >= 1, "n=" + res.length);
    if (res.length) {
      res[0].click();
      check("bấm kết quả tìm kiếm mở đúng bài học thật", ev(w, "curLesson") !== null && ev(w, "curLesson") !== undefined, String(ev(w, "curLesson && curLesson.type")));
      ev(w, "go('home')");
    }
    inp.value = "zzzqqqkhôngcó";
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    check("tìm không khớp báo rõ không có kết quả", (q(w, "#homeSearchResults") || {}).textContent.indexOf("Không tìm thấy") >= 0);
  }
}

/* 3. Heatmap + tổng kết + mốc từ state thật (v84: đã dời từ trang chủ sang Của tôi → Tiến trình của tôi) */
{
  ev(w, "go('mine')");
  const cells = qa(w, "#heatCard [data-heatday]");
  check("heatmap có đúng 90 ô ngày", cells.length === 90, "n=" + cells.length);
  check("khách 0 ngày học: 0 nút lịch, 90 ô trống là <span> (SUA 16/12 v304 FIX-HEATMAP: chỉ ngày có học mới bấm được)", qa(w, "#heatCard button[data-heatday]").length === 0 && qa(w, "#heatCard span[data-heatday]").length === 90, "nút=" + qa(w, "#heatCard button[data-heatday]").length + " span=" + qa(w, "#heatCard span[data-heatday]").length);
  check("dòng gợi ý đúng thực tế: Bấm vào một ngày có học (SUA 16/12 v304 FIX-HEATMAP)", (q(w, "#heatCard") || {}).textContent.indexOf("Bấm vào một ngày có học để xem chi tiết.") >= 0);
  const allEmpty = cells.every(function (c) { return c.className.indexOf("lv0") >= 0; });
  check("khách chưa có dữ liệu: heatmap trống trung thực (toàn lv0)", allEmpty);
  const sumTxt = (q(w, "#heatSummaryCard") || {}).textContent || "";
  check("khách chưa có dữ liệu: tổng kết 0 / 90", sumTxt.indexOf("0 / 90") >= 0, sumTxt.slice(0, 80));
  check("khách chưa có dữ liệu: ghi rõ chưa có hoạt động", (q(w, "#heatDetail") || {}).textContent.indexOf("Chưa có hoạt động") >= 0);
  check("có thẻ mốc thưởng", !!q(w, "#milestoneCard"));
  const msTxt0 = (q(w, "#milestoneCard") || {}).textContent || "";
  check("mốc cấp 0 hiển thị khi chưa có XP", msTxt0.indexOf("Cấp 0") >= 0);
  /* Gieo dữ liệu thật rồi kiểm tra lại: điểm danh + 45 phút hôm nay, XP 60 */
  ev(w, "var _t = todayStr(); state.checkin[_t] = true; state.studyLog[_t] = 45; state.xp = 60; saveState(); go('mine');");
  const hd = ev(w, "heatData()");
  check("heatData đếm đúng từ state đã gieo", hd.studiedCount === 1 && hd.totalMinutes === 45, JSON.stringify({ s: hd.studiedCount, m: hd.totalMinutes }));
  const cells2 = qa(w, "#heatCard [data-heatday]");
  const todayCell = cells2.filter(function (c) { return c.dataset.heatday === ev(w, "todayStr()"); })[0];
  check("ô hôm nay đậm mức lv3 với 45 phút (SUA 16/12 v304 FIX-HEATMAP: ngày có học là <button>, đúng 1 nút lịch)", !!todayCell && todayCell.tagName === "BUTTON" && todayCell.className.indexOf("lv3") >= 0 && qa(w, "#heatCard button[data-heatday]").length === 1, todayCell ? todayCell.tagName + " " + todayCell.className : "no-cell");
  const sumTxt2 = (q(w, "#heatSummaryCard") || {}).textContent || "";
  /* SUA v267 TRIAGE-B (D-D01): bo dong "Thời gian học" khỏi thẻ Tổng kết (trùng
     "Hôm nay x/y phút" ở hero); tổng phút vẫn đếm đúng ở heatData + chi tiết
     từng ngày (check ngay sau: bấm ô hôm nay → heatDetail có "45 phút"). */
  check("tổng kết khớp state đã gieo (1 / 90; D-D01: không còn dòng Thời gian học)", sumTxt2.indexOf("1 / 90") >= 0 && sumTxt2.indexOf("Thời gian học") < 0, sumTxt2.slice(0, 80));
  if (todayCell) todayCell.click();
  check("bấm ô ngày hiện chi tiết thật của ngày đó", (q(w, "#heatDetail") || {}).textContent.indexOf("45 phút") >= 0, (q(w, "#heatDetail") || {}).textContent);
  const msTxt = (q(w, "#milestoneCard") || {}).textContent || "";
  check("XP 60 thì mốc Cấp 1 hiển thị đã đạt", msTxt.indexOf("Cấp 1") >= 0 && msTxt.indexOf("đã đạt") >= 0, msTxt.slice(0, 120));
  ev(w, "state.checkin = {}; state.studyLog = {}; state.xp = 0; saveState(); go('mine');");
}

/* 4. Không gian bài học 3 cột */
{
  ev(w, "openLesson({type:'workspace'})");
  check("workspace mở được", ev(w, "curLesson") !== null && ev(w, "curLesson.type") === "workspace");
  const bc = (q(w, "#wsBreadcrumb") || {}).textContent || "";
  check("breadcrumb đủ track > video > bài", bc.indexOf("IELTS") >= 0 && bc.indexOf("Video giải trí") >= 0 && bc.indexOf("Break the News") >= 0 && bc.indexOf("Nghe chép") >= 0, bc);
  const cols = qa(w, ".ws-grid .ws-col");
  check("workspace có đúng 3 cột", cols.length === 3, "n=" + cols.length);
  const frame = q(w, "#wsMediaCol iframe");
  check("cột video nhúng đúng video VOA đã có", !!frame && (frame.getAttribute("src") || "").indexOf("BKNJxpdNAtY") >= 0, frame ? frame.getAttribute("src") : "no-frame");
  const trItems = qa(w, "#wsTransBody ol li");
  check("bản chép đánh số đủ 11 câu VOA (SUA 07/12 v286: 12->11 cau, QD-0612-23)", trItems.length === 11, "n=" + trItems.length);
  check("câu bản chép đầu tiên ghi #1", trItems.length && trItems[0].textContent.indexOf("#1") >= 0);
  const bars = qa(w, ".ws-progress .les-progress");
  check("workspace chỉ có đúng 1 thanh tiến trình có nhãn", bars.length === 1, "n=" + bars.length);
  check("có nút Bắt đầu và Phát lại lớn", !!q(w, "#wsStart") && !!q(w, "#wsReplay"));
  /* Mức độ thay đổi thật */
  const medChips = qa(w, "#wsExCol .ws-chip");
  check("mức Vừa mặc định: chip chỉ từ dài (câu 1 có 3 từ dài)", medChips.length === 3, "n=" + medChips.length);
  const easyBtn = qa(w, "[data-wslevel]").filter(function (b) { return b.dataset.wslevel === "easy"; })[0];
  if (easyBtn) easyBtn.click();
  const easyChips = qa(w, "#wsExCol .ws-chip");
  check("mức Dễ: chip đủ từ của câu (6 từ)", easyChips.length === 6, "n=" + easyChips.length);
  const exTxt = (q(w, "#wsExCol") || {}).textContent || "";
  check("mức Dễ hiện gợi ý chữ cái đầu", exTxt.indexOf("W______") >= 0, exTxt.slice(0, 200));
  if (easyChips.length) {
    easyChips[0].click();
    check("chạm chip đưa từ vào ô trả lời", (q(w, "#wsInp") || {}).value.indexOf("Welcome") >= 0, (q(w, "#wsInp") || {}).value);
  }
  const hardBtn = qa(w, "[data-wslevel]").filter(function (b) { return b.dataset.wslevel === "hard"; })[0];
  if (hardBtn) hardBtn.click();
  check("mức Khó: không chip, không gợi ý", qa(w, "#wsExCol .ws-chip").length === 0 && (q(w, "#wsExCol") || {}).textContent.indexOf("Bản chép gợi ý:") < 0);
  /* Nút ẩn/hiện */
  const mt = q(w, "#wsMediaToggle");
  if (mt) mt.click();
  check("nút Ẩn Media ẩn thật cột video", (q(w, "#wsMediaBody") || {}).style.display === "none");
  const tt = q(w, "#wsTransToggle");
  if (tt) tt.click();
  check("nút Ẩn bản chép ẩn thật cột bản chép", (q(w, "#wsTransBody") || {}).style.display === "none");
  /* Làm bài: gõ đúng câu 1 ở mức Vừa rồi đi tới cuối và kết thúc */
  ev(w, "curLesson.wsLevel = 'medium'; curLesson.wsSi = 0; curLesson.wsRes = {}; curLesson.wsTried = {}; render();");
  const inp2 = q(w, "#wsInp");
  if (inp2) { inp2.value = "Welcome to English in a Minute."; }
  const ck = q(w, "#wsCheck");
  if (ck) ck.click();
  check("gõ đúng câu được chấm đúng", (q(w, "#wsResult") || {}).textContent.indexOf("Đúng ngay lần đầu") >= 0, (q(w, "#wsResult") || {}).textContent);
  ev(w, "curLesson.wsSi = 11; render();");
  const fn = q(w, "#wsFinish");
  if (fn) fn.click();
  check("xem kết quả hiện tổng kết đúng lần đầu", (w.document.body.textContent || "").indexOf("câu đúng ngay lần đầu") >= 0);
  ev(w, "go('home')");
}

/* 5. P10: nút gia sư không còn nổi đè thẻ */
{
  const btn = q(w, "#tutorFloatBtn");
  check("nút gia sư vẫn tồn tại", !!btn);
  check("nút gia sư nằm trong header (không còn fixed góc màn hình)", !!btn && btn.parentNode && btn.parentNode.tagName === "HEADER", btn ? btn.parentNode.tagName : "no-btn");
  check("CSS nút gia sư là static trong header", htmlSrc.indexOf("#tutorFloatBtn{position:static") >= 0);
  check("CSS cũ fixed góc đã bỏ", htmlSrc.indexOf("#tutorFloatBtn{position:fixed") < 0);
  check("không còn chế độ game-world, nút gia sư không bị CSS game ẩn", htmlSrc.indexOf("body.game-world") < 0 && htmlSrc.indexOf("gameWorldExit") < 0);
  if (btn) btn.click();
  check("bấm nút gia sư trong header vẫn mở khung chat", (q(w, "#tutorFloatPanel") || {}).style.display !== "none");
  const cl = q(w, "#tutorFloatClose");
  if (cl) cl.click();
}

/* 6. P9: bài quiz chỉ còn 1 thanh tiến trình */
{
  ev(w, "openLesson({type:'grammar', step: stepById('gram0'), gIdx: 0, quiz: true})");
  const bars = qa(w, "#app .les-progress");
  check("bài quiz ngữ pháp chương 1 chỉ có đúng 1 thanh tiến trình", bars.length === 1, "n=" + bars.length);
  ev(w, "go('home')");
}

/* 7. GỠ GAME 04/11: hàm thưởng game không còn trong app (file game ở lại, không nạp) */
{
  check("gameSummaryHTML không còn định nghĩa sau khi nạp app", ev(w, "typeof gameSummaryHTML") === "undefined");
  check("index.html không còn chuỗi gameSummaryHTML", htmlSrc.indexOf("gameSummaryHTML") < 0);
  check("index.html không còn engine game arcade renderArcadeLesson", htmlSrc.indexOf("renderArcadeLesson") < 0);
}

/* 8. GỠ GAME 04/11 (lệnh Bùi 21:51): không còn thẻ game, tab Giải trí, nút Thoát game */
{
  check("không còn CSS thẻ game ent-card/ent-img", htmlSrc.indexOf(".ent-card") < 0 && htmlSrc.indexOf(".ent-img") < 0);
  check("không còn CSS lưới Giải trí ent-grid", htmlSrc.indexOf(".ent-grid") < 0);
  check("DOM không còn lưới game #entGameGrid", !q(w, "#entGameGrid"));
  check("DOM không còn nút Thoát game #gameWorldExit", !q(w, "#gameWorldExit"));
  ev(w, "go('home')");
}

console.log("\n" + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
