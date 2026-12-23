// Test tach trang lo trinh (25/10): lo trinh rieng -> trang rieng, lo trinh chung -> "Ban do".
// SUA v304 S1: tab "Lộ trình cá nhân" (mypath) đã GỘP vào "Thế giới cấp độ" (roadmap):
// - Sidebar còn 8 mục, không còn [data-tab="mypath"]; go("mypath") redirect sang roadmap.
// - Nội dung lộ trình riêng nằm trong <details id="myPathMerge"> nạp lười trên Bản đồ
//   (khách: lời mời đăng nhập + nút #myPathMergeLogin; đã đăng nhập: #ppCard).
// - Nút kiểm tra đầu vào trên Bản đồ là #mapEntryBtn (thay #myPathEntryBtn).
// Harness theo mau test_phase1.js: jsdom + eval inline, khong dung server.
// Chạy: PROBE_BASE=.../dryrun-S1 NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_split_roadmap.js
// tại ~/workspace/ielts-rebuild/ (mặc định PROBE_BASE = cây thật).
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do).
     SUA v304 S1: man mo dau moi la onboarding 1 man (#onbOneCard); #landGuest/#landEn khong con,
     #onbSkip khong co khi chua chon track — dat trang thai khach truc tiep roi bam De sau. */
  try { w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; saveState(); render();"); var __sk1 = w.document.querySelector("#onbOneSkip"); if (__sk1) __sk1.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function tabTexts(w) { return [...w.document.querySelectorAll("#appSidebarNav .home-navbtn .sb-txt")].map(b => b.textContent.trim()); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }

console.log("\n== Suite A: khach, thanh dieu huong + trang rieng + trang Ban do ==");
{
  const { w } = loadWindow(null);
  const tabs = tabTexts(w);
  check("A1 (S1) thanh dieu huong co tab The gioi cap do, KHONG con tab Lo trinh ca nhan (da gop), dung 8 muc", tabs.includes("Thế giới cấp độ") && !tabs.includes("Lộ trình cá nhân") && tabs.length === 8, tabs.join(" | "));
  check("A2 khong con tab nao chi ten Lo trinh (trang chung da doi ten)", !tabs.includes("Lộ trình"), tabs.join(" | "));
  check("A3 (S1) khong con tab mypath; go('mypath') vao Ban do; details Lo trinh ca nhan dong (0 nut), mo ra thay loi moi dang nhap, khong co ppCard",
    !w.document.querySelector('#appSidebarNav [data-tab="mypath"]') && (function () {
      w.eval("if(typeof landingBypass!=='undefined')landingBypass=true; curLesson=null; curTab='mypath'; render();");
      if (w.eval("curTab") !== "roadmap") return false;
      var mg = w.document.querySelector("#myPathMerge");
      if (!mg || mg.open) return false;
      if (mg.querySelectorAll("button").length !== 0) return false;
      mg.open = true; mg.dispatchEvent(new w.Event("toggle"));
      return !!w.document.querySelector("#myPathMergeLogin") && !w.document.querySelector("#ppCard");
    })());
  click(w, "#myPathMergeLogin");
  check("A4 nut dang nhap o Lo trinh ca nhan (khach) sang tab Cua toi (the Tai khoan)", !!w.document.querySelector("#accCard"));
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  const h2 = w.document.querySelector("#app h2");
  check("A5 trang chung tieu de la The gioi cap do", h2 && h2.textContent.trim() === "Thế giới cấp độ", h2 && h2.textContent);
  check("A6 trang Ban do khong con the tom tat lo trinh rieng, khong co ppCard", !w.document.querySelector("#ppRoadmap") && !w.document.querySelector("#ppCard"));
  check("A7 trang Ban do co details Lo trinh ca nhan (#myPathMerge) + nut kiem tra dau vao (#mapEntryBtn)", !!w.document.querySelector("#myPathMerge") && !!w.document.querySelector("#mapEntryBtn"));
  check("A8 trang Ban do du 17 hang chuong (v170 N3: Chuong 1/Band 0 o the tren, khong lap — 17 hang + 1 the = 18 chuong) (SUA 23/12 v315 F5b P2-S2-13: +4 hang chuong dem/nang cao; SUA 20/11 v225: +1 hang chuong Band 8,5 moi)", w.document.querySelectorAll(".chapter-row").length === w.eval("RB_CHAPTER_MAP.length") - 1 && w.eval("RB_CHAPTER_MAP.length") === 18, "rows=" + w.document.querySelectorAll(".chapter-row").length);
  /* SUA 15/12 v303 (GAP): #gateBtn DA BO; nut kiem tra cuoi chuong moi [data-chtest="Band 0"] nam trong than chuong Band 0 (mo lazy truoc). */
  var guardA9 = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && guardA9++ < 20) { var secA9 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var btnA9 = secA9 && secA9.querySelector("[data-chapter]"); if (!btnA9) break; btnA9.click(); }
  check("A9 cong kiem tra cuoi chuong ghi moc 80% + nut mo luon (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b); SUA v274: cổng 80% chỉ còn là gợi ý; SUA v106: cau cong rut thanh 1 dong ngan o dau Ban do, hang cong chi ghi phan so; SUA 15/12 v303 GAP: #gateBtn bo, nut moi [data-chtest=\"Band 0\"])", (txt(w, "#app") || "").includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") && !!w.document.querySelector('[data-chtest="Band 0"]') && w.document.querySelector('[data-chtest="Band 0"]').disabled === false);
  check("A10 mo details Lo trinh ca nhan tu trang Ban do thay loi moi dang nhap (khach)",
    (function () { var mg = w.document.querySelector("#myPathMerge"); if (!mg) return false; if (!mg.open) { mg.open = true; mg.dispatchEvent(new w.Event("toggle")); } return !!w.document.querySelector("#myPathMergeLogin"); })());
}

console.log("\n== Suite B: da dang nhap, trang rieng bat dau hoc ngay ==");
{
  const { w } = loadWindow(null);
  w.eval("authState.user = {email:'a@test.vn'}; authState.vip = false; render();");
  w.eval("go('roadmap')");
  check("B1 (S1) da dang nhap mo details Lo trinh ca nhan tren Ban do: co the ppCard + nut chon nhip do + nut Vao hoc", (function () {
    var mg = w.document.querySelector("#myPathMerge");
    if (!mg) return false;
    mg.open = true; mg.dispatchEvent(new w.Event("toggle"));
    return !!w.document.querySelector("#ppCard") && !!w.document.querySelector("#ppCard [data-pace]") && !!w.document.querySelector("#ppCard [data-ppstep], #ppCard [data-ppopen]");
  })());
  var ppBtn = w.document.querySelector("#ppCard [data-ppstep], #ppCard [data-ppopen]");
  check("B2 nut Vao hoc o the Lo trinh ca nhan mo dung bai hoc (curLesson co, khong mat trang)", !!ppBtn && (function () { ppBtn.click(); return w.eval("!!curLesson") === true; })());
  click(w, '#appSidebarNav [data-tab="home"]');
  w.eval("state.trackChosen=true; state.onboardingDone=true; state.entrySkipped=true; saveState(); render();"); /* S1: loadWindow khong bo qua duoc onboarding 1 man (chua chon track thi khong co link De sau) — dat trang thai truc tiep de toi hero */
  click(w, "#nextBtn");
  check("B3 man chinh khi da dang nhap: nut Hoc tiep vao dung buoc rieng dau tien (44 am, v166 F0)", (w.document.body.textContent || "").includes("44 âm"), txt(w, "#cardBig"));
  click(w, '#appSidebarNav [data-tab="mine"]');
  check("B4 (v267 D A-A5/C6; SUA v304 S1: tab Lo trinh ca nhan da gop — link o Ho so dan sang The gioi cap do, the rieng nam trong details Lo trinh ca nhan) tab Cua toi giu LINK lo trinh rieng (#minePathLinkTop, thay #minePathLinkBtn); bam sang Ban do, mo details thi thay #ppCard", !!w.document.querySelector("#minePathLinkTop") && !w.document.querySelector("#minePathLinkBtn") && (function () { w.document.querySelector("#minePathLinkTop").click(); if (w.eval("curTab") !== "roadmap" || !w.document.querySelector("#myPathMerge")) return false; var mg = w.document.querySelector("#myPathMerge"); mg.open = true; mg.dispatchEvent(new w.Event("toggle")); return !!w.document.querySelector("#ppCard"); })());
}

console.log("\n== Suite C: buoc bo qua van gom cuoi trang Ban do ==");
{
  const seed = JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: ["gram0"], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  check("C1 buoc bo qua hien ngay tren duong di, danh dau Da bo qua, khong con danh sach rieng (V75)", (function () { var n = w.document.querySelector('[data-step="gram0"]'); return !!n && (n.textContent || "").indexOf("Đã bỏ qua") >= 0 && (n.textContent || "").indexOf("Tôi là") >= 0 && !w.document.querySelector("#skippedList"); })());
}

console.log("\n== TONG SPLIT ROADMAP: " + pass + " PASS / " + fail + " FAIL ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
