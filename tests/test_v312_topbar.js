/* Probe v312 GĐ2-1: nút "Ôn từ" topbar thay ô tìm kiếm trên điện thoại.
   A1 topbar điện thoại | A2 topbar máy tính | A3 nhãn N đúng số thẻ theo track |
   A4 🔍 mở/đóng ô + tìm kiếm | A5 bấm ra ngoài đóng | A6 hồi quy tìm kiếm cũ |
   A7 đo px thật bằng CDP probe RIÊNG (ở đây chỉ pin tĩnh CSS 44px — xem
   scratch-v312/gd2/gd2-1b-badge/probe/) | A8 topbar không vỡ ở màn khác.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v312_topbar.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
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
function ev(w, expr) { return w.eval(expr); }
function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }
function setWidth(w, px) { try { Object.defineProperty(w, "innerWidth", { value: px, configurable: true }); } catch (e) {} ev(w, "syncTopbar()"); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG V312-TOPBAR: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; state.cards = {}; state.hard = {}; state.zhHard = {}; saveState();");
ev(w, "go('home')");

/* ---- A2 trước (mặc định jsdom innerWidth 1024 = máy tính) ---- */
check("A2 máy tính: topbarMode()='desktop' + body.tb-desktop",
  ev(w, "topbarMode()") === "desktop" && w.document.body.classList.contains("tb-desktop") && !w.document.body.classList.contains("tb-phone"));
check("A2 máy tính: ô tìm kiếm hiện sẵn (không thu gọn) + có nút Ôn từ bên cạnh + Tài khoản",
  !!q(w, "#tbSearchInp") && !q(w, "#tbSearchInp").classList.contains("tb-search-collapsed")
  && !!q(w, "#tbFlashBtn") && !!q(w, "#tbAccountBtn"));
check("A2 máy tính: thứ tự topbar đúng thiết kế (☰, Ôn từ, 🔍, ô nhập, …, Tài khoản)",
  (function () {
    const ids = qa(w, ".app-topbar > *").map(function (el) { return el.id || el.className; });
    const i = function (x) { return ids.indexOf(x); };
    return i("tbMenuBtn") >= 0 && i("tbFlashBtn") > i("tbMenuBtn") && i("tbSearchBtn") > i("tbFlashBtn")
      && i("tbSearchInp") > i("tbSearchBtn") && i("tbAccountBtn") > i("tbSearchInp");
  })(), qa(w, ".app-topbar > *").map(function (el) { return el.id || el.className; }).join(","));

/* ---- A1 điện thoại 360px ---- */
setWidth(w, 360);
check("A1 điện thoại: topbarMode()='phone' + body.tb-phone",
  ev(w, "topbarMode()") === "phone" && w.document.body.classList.contains("tb-phone") && !w.document.body.classList.contains("tb-desktop"));
check("A1 điện thoại: đủ thành phần (☰ + Ôn từ + 🔍 + 🤖 + 🔊)",
  !!q(w, "#tbMenuBtn") && !!q(w, "#tbFlashBtn") && !!q(w, "#tbSearchBtn") && !!q(w, "#tutorFloatBtn") && !!q(w, "#fmMusicBtn"));
check("A1 điện thoại: ô nhập mặc định thu gọn (không hiện sẵn), vẫn nằm trong DOM (đúng 1)",
  !!q(w, "#tbSearchInp") && qa(w, "#tbSearchInp").length === 1 && q(w, "#tbSearchInp").classList.contains("tb-search-collapsed") && !ev(w, "topbarSearchOpen()"));
check("A1 điện thoại: Tài khoản vẫn ẩn theo CSS @media(max-width:900px) (pin literal, không đo layout)",
  htmlSrc.indexOf("#tbAccountBtn{display:none}") >= 0 && htmlSrc.indexOf("@media(max-width:900px)") >= 0);

/* ---- A3 badge N đúng số thẻ theo track (GĐ2-1b, quyết parent 20:55 21/12: hậu tố
   "· N" BỎ HẲN, N hiển thị bằng badge #tbFlashBadge phủ góc nút; nhãn nút luôn trơn) ---- */
{
  const T = ev(w, "todayStr()");
  function badgeTxt() { const b = q(w, "#tbFlashBadge"); return b ? (b.textContent || "") : "NO-BADGE"; }
  function badgeShown() { const b = q(w, "#tbFlashBadge"); return !!b && !b.hidden; }
  function labelTxt() { return txt(w, "#tbFlashBtn .tb-flash-label"); }
  function noSuffix() { return txt(w, "#tbFlashBtn").indexOf("·") < 0; }
  ev(w, "state.track='en'; state.cards={'s0:0':{box:0,due:'" + T + "'},'s0:1':{box:0,due:'" + T + "'},'s0:2':{box:0,due:'2999-01-01'}}; state.hard={'h1':{due:'" + T + "'}}; saveState(); render();");
  check("A3 EN: N = số THẺ tới hạn (.cards=2 — thẻ hẹn tương lai + câu sai trong .hard không tính)",
    ev(w, "dueCountAll('en').cards") === 2 && ev(w, "flashcardDueCount('en')") === 2
    && ev(w, "dueCountAll('en').total") === 3, "cards=" + ev(w, "dueCountAll('en').cards") + " total=" + ev(w, "dueCountAll('en').total"));
  check("A3 EN: nhãn nút TRƠN '🃏 Ôn từ' (không hậu tố '·'), badge hiện đúng số '2'",
    labelTxt().trim() === "🃏 Ôn từ" && badgeShown() && badgeTxt() === "2" && noSuffix(),
    "label=" + labelTxt() + " badge=" + badgeTxt() + " shown=" + badgeShown());
  check("A3 EN: aria-label vẫn ghi số thẻ ('Ôn từ vựng — 2 thẻ đến hạn')",
    (q(w, "#tbFlashBtn") || {}).getAttribute("aria-label") === "Ôn từ vựng — 2 thẻ đến hạn",
    (q(w, "#tbFlashBtn") || {}).getAttribute("aria-label"));
  check("A3 EN: flashcardTopbarLabel() chỉ trả nhãn trơn, không trả số",
    ev(w, "flashcardTopbarLabel('en')") === "🃏 Ôn từ" && ev(w, "flashcardTopbarLabel()") === "🃏 Ôn từ");
  /* Linh 20:47 21/12: flashcard theo đúng ngôn ngữ/track ĐANG HỌC — seed N KHÁC NHAU cho 2 track (EN=2, TC=3) rồi đổi track thật, badge phải đổi theo. */
  const tcStep = ev(w, "(function(){var o=tcFlatOrder(); for(var i=0;i<o.length;i++){var m=tcStepMeta(o[i]); if(m&&m.kind==='vocab') return o[i];} return '';})()");
  check("A3 có bước từ vựng TC thật để seed (tcFlatOrder/tcStepMeta)", !!tcStep, String(tcStep));
  ev(w, "state.cards['tc:" + tcStep + ":0']={box:0,due:'" + T + "'}; state.cards['tc:" + tcStep + ":1']={box:0,due:'" + T + "'}; state.cards['tc:" + tcStep + ":2']={box:0,due:'" + T + "'}; saveState();");
  ev(w, "state.track='tc'; saveState(); render();");
  check("A3 đổi track TC: badge đổi theo track (TC = 3 → badge '3', nhãn vẫn trơn, không giữ N=2 của EN)",
    ev(w, "flashcardDueCount('tc')") === 3 && badgeShown() && badgeTxt() === "3" && labelTxt().trim() === "🃏 Ôn từ" && noSuffix(),
    "badge=" + badgeTxt() + " label=" + labelTxt() + " tcStep=" + tcStep);
  ev(w, "state.track='zh'; state.zhHard={'zh0:0':{kind:'card',due:'" + T + "'},'zh0:1':{kind:'card',due:'" + T + "'},'zhErr0':{due:'" + T + "'}}; saveState(); render();");
  check("A3 ZH: tách được thẻ khỏi .hard (zhDueCards90=2; dueCountAll('zh').cards vẫn = 0 theo code cũ)",
    ev(w, "zhDueCards90().length") === 2 && ev(w, "dueCountAll('zh').cards") === 0 && ev(w, "flashcardDueCount('zh')") === 2,
    "zhCards=" + ev(w, "zhDueCards90().length"));
  check("A3 ZH: badge '2' (không lấy .hard=3, không lấy .cards=0), nhãn trơn",
    badgeShown() && badgeTxt() === "2" && labelTxt().trim() === "🃏 Ôn từ" && noSuffix(), "badge=" + badgeTxt());
  ev(w, "state.track='en'; saveState(); render();");
  check("A3 đổi lại track EN: badge về đúng '2' (không dính N của ZH/TC)",
    ev(w, "flashcardDueCount('en')") === 2 && badgeShown() && badgeTxt() === "2" && noSuffix(), "badge=" + badgeTxt());
  ev(w, "state.cards={}; state.hard={}; state.zhHard={}; saveState(); render();");
  check("A3 N=0: nhãn chỉ 'Ôn từ' trơn, badge ẨN HẲN (hidden + rỗng, không để lại khoảng trống/chấm)",
    labelTxt().trim() === "🃏 Ôn từ" && !badgeShown() && badgeTxt() === "" && txt(w, "#tbFlashBtn").trim() === "🃏 Ôn từ"
    && (q(w, "#tbFlashBtn") || {}).getAttribute("aria-label") === "Ôn từ vựng",
    "badgeShown=" + badgeShown() + " badge=" + JSON.stringify(badgeTxt()));
  check("A3 flashcardBadgeText: 0→'', 1→'1', 99→'99', 100→'99+', 250→'99+'",
    ev(w, "flashcardBadgeText(0)==='' && flashcardBadgeText(1)==='1' && flashcardBadgeText(99)==='99' && flashcardBadgeText(100)==='99+' && flashcardBadgeText(250)==='99+'"));
  ev(w, "(function(){ var T=todayStr(); state.cards={}; state.hard={}; state.zhHard={}; for(var s=0;s<30;s++){ for(var i=0;i<30;i++){ state.cards['s'+s+':'+i]={box:0,due:T}; } } saveState(); render(); return 1; })()");
  check("A3 N≥100: seed 120 thẻ tới hạn EN → badge hiển thị '99+' (không '120'), nhãn vẫn trơn",
    ev(w, "flashcardDueCount('en')") >= 100 && badgeShown() && badgeTxt() === "99+" && labelTxt().trim() === "🃏 Ôn từ" && noSuffix(),
    "N=" + ev(w, "flashcardDueCount('en')") + " badge=" + badgeTxt());
  ev(w, "state.cards={}; state.hard={}; state.zhHard={}; saveState(); render();");
}

/* ---- A4 icon 🔍 mở/đóng + tìm kiếm (điện thoại) ---- */
setWidth(w, 360);
ev(w, "go('home')");
{
  const sb = q(w, "#tbSearchBtn");
  if (sb) sb.click();
  const inp = q(w, "#tbSearchInp");
  check("A4 bấm 🔍 mở ô nhập thả xuống + focus",
    !!inp && ev(w, "topbarSearchOpen()") && inp.classList.contains("tb-search-open") && w.document.activeElement === inp);
  inp.value = "phát âm";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  const resTxt = (q(w, "#homeSearchResults") || {}).textContent || "";
  check("A4 gõ 'phát âm' ra kết quả thật", resTxt.indexOf("Chẩn đoán phát âm đầu vào") >= 0 && qa(w, "#homeSearchResults [data-searchres]").length >= 1, resTxt.slice(0, 120));
  if (sb) sb.click();
  check("A4 bấm lại 🔍 đóng ô + xóa nội dung + xóa kết quả",
    !ev(w, "topbarSearchOpen()") && q(w, "#tbSearchInp").value === "" && (q(w, "#homeSearchResults") || {}).textContent.trim() === "");
}

/* ---- A5 bấm ra ngoài đóng ---- */
{
  const sb = q(w, "#tbSearchBtn");
  if (sb) sb.click();
  const inp = q(w, "#tbSearchInp");
  inp.value = "nghe";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  check("A5 tiền điều kiện: ô đang mở + có kết quả", ev(w, "topbarSearchOpen()") && qa(w, "#homeSearchResults [data-searchres]").length >= 1);
  inp.click();
  check("A5 bấm vào chính ô nhập thì KHÔNG đóng", ev(w, "topbarSearchOpen()"));
  w.document.body.click();
  check("A5 bấm ra ngoài vùng topbar/ô nhập thì đóng + xóa nội dung + xóa kết quả",
    !ev(w, "topbarSearchOpen()") && q(w, "#tbSearchInp").value === "" && (q(w, "#homeSearchResults") || {}).textContent.trim() === "");
}

/* ---- A6 hồi quy luồng tìm kiếm cũ (máy tính) ---- */
setWidth(w, 1024);
ev(w, "go('home')");
{
  const inp = q(w, "#tbSearchInp");
  inp.value = "nghe";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  check("A6 gõ 'nghe' ra kết quả", qa(w, "#homeSearchResults [data-searchres]").length >= 1, "n=" + qa(w, "#homeSearchResults [data-searchres]").length);
  inp.value = "zzzqqqkhôngcó";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  check("A6 tìm không khớp báo 'Không tìm thấy'", (q(w, "#homeSearchResults") || {}).textContent.indexOf("Không tìm thấy") >= 0);
  inp.value = "Break the News";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  const resBtns = qa(w, "#homeSearchResults [data-searchres]").filter(function (b) { return (b.textContent || "").indexOf("Break the News") >= 0; });
  check("A6 gõ 'Break the News' tìm thấy mục VOA", resBtns.length >= 1, "n=" + resBtns.length);
  if (resBtns.length) resBtns[0].click();
  check("A6 bấm kết quả mở đúng bài học thật (workspace VOA)", !!ev(w, "curLesson") && ev(w, "curLesson.type") === "workspace", String(ev(w, "curLesson && curLesson.type")));
  ev(w, "go('home')");
}

/* ---- A7 (jsdom chỉ pin tĩnh; đo px thật bằng CDP probe riêng) ---- */
check("A7 jsdom-phần-tĩnh: CSS nút Ôn từ/icon 🔍/ô mở đều ≥44px + badge phủ góc (đo px thật xem probe CDP gd2-1b/probe/)",
  htmlSrc.indexOf("#tbFlashBtn{white-space:nowrap;font-weight:700;background:#FF7A45;color:#fff;border-radius:999px;min-height:44px") >= 0
  && htmlSrc.indexOf("#tbFlashBtn{white-space:nowrap;font-weight:700;background:#FF7A45;color:#fff;border-radius:999px;min-height:44px;padding:10px 16px;font-size:15px;border:1.5px solid #E85D26;position:relative}") >= 0
  && htmlSrc.indexOf("#tbFlashBadge{position:absolute;top:-10px;right:2px;") >= 0
  && htmlSrc.indexOf("pointer-events:none") >= 0
  && htmlSrc.indexOf("#tbFlashBadge[hidden]{display:none}") >= 0
  && htmlSrc.indexOf("#tbSearchBtn{min-width:44px;min-height:44px") >= 0
  && htmlSrc.indexOf("min-height:44px;padding:12px 14px") >= 0);

/* ---- A8 topbar không vỡ ở màn khác ---- */
check("A8 CSS ẩn topbar ở màn học thẻ từ + màn chào mừng còn nguyên (pin literal)",
  htmlSrc.indexOf("body.lesson-vocab .app-topbar{display:none}") >= 0
  && htmlSrc.indexOf("body.landing-on .app-sidebar,body.landing-on .app-topbar") >= 0);
ev(w, "openLesson({type:'vocab', setIdx:0})");
check("A8 màn học thẻ từ (vocab) vẫn ẩn topbar (body.lesson-vocab)",
  w.document.body.classList.contains("lesson-vocab"));
ev(w, "backFromLesson ? backFromLesson() : go('home')");
ev(w, "openFlashcardSession()");
check("A8 bấm nút Ôn từ mở phiên flashcard thật (GĐ2-2, không còn scaffold) + topbar KHÔNG bị ẩn",
  !!ev(w, "curLesson") && ev(w, "curLesson.type") === "flashcardSession" && !w.document.body.classList.contains("lesson-vocab")
  && (!!q(w, ".bigletter") || (txt(w, "#app") || "").indexOf("Ôn từ (Flashcard)") >= 0));
ev(w, "go('home')");

console.log("TONG V312-TOPBAR: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
