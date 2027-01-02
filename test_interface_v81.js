/* Probe giao diện v81: hàng nút điều hướng ngang CHUYỂN SANG THANH BÊN
   (lệnh Bùi 17:24 05/11 "Chuyển các cái lộ trình ngang này sang thanh bên
   cho gọn") — mobile không còn hàng chip ngang trên màn hình chính, điều
   hướng nằm trong ngăn kéo thanh bên mở bằng nút ba gạch; desktop không đổi.
   ĐẢO QUYẾT ĐỊNH v76 (ngăn kéo mobile không còn danh sách nav) — quyết định
   mới nhất của Bùi thắng. VIẾT LẠI từ probe v77 (hành vi chip 1 hàng ngang
   không còn nữa); probe v77 cũ đã xóa.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_interface_v81.js
   (mặc định đọc nháp ở ielts-rebuild; đặt PROBE_BASE để trỏ thư mục khác)
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); });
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
function click(w, sel) { const el = q(w, sel); if (el) el.click(); return !!el; }
function clickNav(w, label) {
  const b = qa(w, "#appSidebarNav .home-navbtn").find(function (el) {
    const t = el.querySelector(".sb-txt");
    return t && (t.textContent || "").trim() === label;
  });
  if (b) b.click();
  return !!b;
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG V81: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; saveState();"); /* SUA v304 S1: bo qua onboarding bang state */
check("sw.js CACHE_VERSION đã lên v86 (SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);

/* ---- A. Mobile: không còn hàng chip ngang; ngăn kéo CÓ danh sách nav ---- */
const mq = htmlSrc.indexOf("@media(max-width:900px)");
const mqEnd = mq >= 0 ? htmlSrc.indexOf("}", htmlSrc.indexOf("#tutorFloatBtn span{display:none}", mq)) : -1;
const mqBlock = (mq >= 0 && mqEnd > mq) ? htmlSrc.slice(mq, mqEnd + 1) : "";
check("A1 khối CSS mobile ≤900px tìm được", mqBlock.length > 0);
{
  /* v267 A-B1: mobile GIỮ topbar (không trượt ẩn khi cuộn) để nút ☰ luôn bấm
     được; .tabbar không có luật ẩn nào trong khối mobile — chỉ ẩn trên
     desktop >900px qua @media(min-width:901px). Lát cắt mqBlock cũ nuốt luôn
     luật desktop @media(min-width:901px){.tabbar{display:none}} nằm giữa hai
     khối mobile nên báo FAIL giả — soi đúng khối mobile bằng đếm ngoặc.
     (Phần tử .tabbar/#tabBar không còn trong DOM — thanh bên là điều hướng
     duy nhất từ v182, đã assert ở v76 A2 + B5 dưới đây.) */
  var mbStart = htmlSrc.indexOf("@media(max-width:900px){.app-frame{display:block}");
  var mbEnd = -1;
  if (mbStart >= 0) { var depth = 0; for (var i = mbStart; i < htmlSrc.length; i++) { if (htmlSrc[i] === "{") depth++; else if (htmlSrc[i] === "}") { depth--; if (depth === 0) { mbEnd = i; break; } } } }
  var mbBlock = (mbStart >= 0 && mbEnd > mbStart) ? htmlSrc.slice(mbStart, mbEnd + 1) : "";
  check("A2 .tabbar KHÔNG bị ẩn trên mobile (v267 A-B1: mobile giữ topbar để ☰ luôn bấm được; .tabbar chỉ ẩn trên desktop >900px)",
    mbBlock.length > 0 && mbBlock.indexOf(".tabbar{display:none}") < 0
    && htmlSrc.indexOf(".tabbar{display:flex") >= 0
    && htmlSrc.indexOf("@media(min-width:901px){.tabbar{display:none}}") >= 0
    && htmlSrc.indexOf("@media(max-width:900px){body.topbar-hidden .app-topbar{transform:none}}") >= 0,
    mbBlock.slice(0, 200));
}
check("A3 luật chip 1 hàng ngang của v77 đã gỡ (không còn flex-wrap:nowrap + overflow-x:auto cho .tabbar)",
  mqBlock.indexOf("flex-wrap:nowrap;overflow-x:auto") < 0);
check("A4 danh sách nav KHÔNG còn bị ẩn trên mobile (ngăn kéo hiện đủ mục, đảo v76)",
  mqBlock.indexOf("#appSidebarNav{display:none}") < 0);
check("A5 nút Thu gọn vẫn ẩn trên mobile (chỉ dùng trên desktop)",
  mqBlock.indexOf("#sbCollapseBtn{display:none}") >= 0);

/* ---- B. Ngăn kéo thanh bên: đủ 8 mục, đúng thứ tự/nhãn/active; bấm chuyển tab + đóng ngăn kéo ---- */
{
  const navTxt = qa(w, "#appSidebarNav .home-navbtn .sb-txt").map(function (el) { return (el.textContent || "").trim(); });
  check("B1 v113: ngăn kéo đủ 8 mục, đúng thứ tự/nhãn — thứ tự Bùi chốt 20:24 27/11 (Luyện nói với AI trước Trò chơi; SUA v304 S1: bỏ Lộ trình cá nhân, gộp vào Thế giới cấp độ)",
    JSON.stringify(navTxt) === JSON.stringify(["Bắt đầu", "Thế giới cấp độ", "Luyện tập", "Ôn tập", "Luyện nói với AI", "Trò chơi", "Hồ sơ của tôi", "Trợ giúp"]),
    navTxt.join(" | "));
  w.document.body.classList.add("sidebar-open");
  check("B2a mở ngăn kéo được (body có sidebar-open)", w.document.body.classList.contains("sidebar-open"));
  const clicked = clickNav(w, "Ôn tập");
  const on = qa(w, "#appSidebarNav .home-navbtn.on").map(function (b) { return (b.textContent || "").trim(); });
  check("B2 bấm 'Ôn tập' trong ngăn kéo: chuyển đúng tab review, chỉ 1 active, ngăn kéo ĐÓNG",
    clicked && on.length === 1 && on[0].includes("Ôn tập") && !w.document.body.classList.contains("sidebar-open")
    && (q(w, "#app h2") || { textContent: "" }).textContent.includes("Ôn tập"),
    "on=" + on.join(",") + " open=" + w.document.body.classList.contains("sidebar-open"));
  w.document.body.classList.add("sidebar-open");
  clickNav(w, "Trò chơi");
  check("B3 bấm 'Trò chơi' trong ngăn kéo: mở đúng hub game, ngăn kéo ĐÓNG",
    (q(w, "#app h2") || { textContent: "" }).textContent.includes("Trò chơi")
    && (q(w, "#app") || { textContent: "" }).textContent.includes("Luyện Gõ")
    && !w.document.body.classList.contains("sidebar-open"));
  const on2 = qa(w, "#appSidebarNav .home-navbtn.on").map(function (b) { return (b.textContent || "").trim(); });
  check("B4 sidebar tô active đúng khi ở Trò chơi", on2.some(function (t) { return t.includes("Trò chơi"); }), on2.join(","));
  const sbTabs = qa(w, "#appSidebarNav .home-navbtn").map(function (b) { return b.dataset.tab; });
  check("B5 (v182) hang chip tren da bo — thanh ben la dieu huong duy nhat, du 8 muc (thu tu Bui chot 20:24 27/11; SUA v304 S1: bo mypath), khong con #tabBar/.tabbar",
    JSON.stringify(sbTabs) === JSON.stringify(["home", "roadmap", "practice", "review", "native", "games", "mine", "guide"])
    && !w.document.querySelector("#tabBar") && !w.document.querySelector(".tabbar"),
    sbTabs.join(","));
  w.eval("go('home')");
}

/* ---- C. Desktop không đổi + không hàng nút thứ hai ---- */
check("C1 desktop ≥901px vẫn ẩn .tabbar (không đổi)", htmlSrc.indexOf("@media(min-width:901px){.tabbar{display:none}") >= 0);
{
  const bb = qa(w, "#bottombar button");
  check("C2 #bottombar vẫn chỉ 1 nút Quay lại (không thành hàng nút thứ hai)", bb.length === 1, "buttons=" + bb.length);
}
check("C3 dòng vị trí vẫn 1 tín hiệu v76 (không còn return với tiền tố 'Vị trí: ')",
  htmlSrc.indexOf('return "Vị trí: "') < 0);

console.log("TONG V81: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);