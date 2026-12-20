// Test tach trang lo trinh (25/10): lo trinh rieng -> trang rieng, lo trinh chung -> "Ban do".
// Harness theo mau test_phase1.js: jsdom + eval inline, khong dung server.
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
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function tabTexts(w) { return [...w.document.querySelectorAll("#tabBar .tab")].map(b => b.textContent.trim()); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }

console.log("\n== Suite A: khach, thanh dieu huong + trang rieng + trang Ban do ==");
{
  const { w } = loadWindow(null);
  const tabs = tabTexts(w);
  check("A1 thanh dieu huong co tab Ban do va tab Lo trinh rieng", tabs.includes("Bản đồ") && tabs.includes("Lộ trình riêng"), tabs.join(" | "));
  check("A2 khong con tab nao chi ten Lo trinh (trang chung da doi ten)", !tabs.includes("Lộ trình"), tabs.join(" | "));
  click(w, '.tab[data-tab="mypath"]');
  check("A3 khach mo trang rieng: thay loi moi dang nhap + nut sang Tai khoan, khong co ppCard", !!w.document.querySelector("#myPathGuest") && !!w.document.querySelector("#myPathLogin") && !w.document.querySelector("#ppCard") && (txt(w, "#myPathGuest") || "").includes("đăng nhập"));
  click(w, "#myPathLogin");
  check("A4 nut dang nhap o trang rieng sang tab Cua toi (the Tai khoan)", !!w.document.querySelector("#accCard"));
  click(w, '.tab[data-tab="roadmap"]');
  const h2 = w.document.querySelector("#app h2");
  check("A5 trang chung tieu de la Ban do", h2 && h2.textContent.trim() === "Bản đồ", h2 && h2.textContent);
  check("A6 trang Ban do khong con the tom tat lo trinh rieng, khong co ppCard", !w.document.querySelector("#ppRoadmap") && !w.document.querySelector("#ppCard"));
  check("A7 trang Ban do co the link sang trang rieng", !!w.document.querySelector("#myPathLink") && !!w.document.querySelector("#myPathGo"));
  check("A8 trang Ban do du 13 chuong", w.document.querySelectorAll(".chapter-row").length === w.eval("RB_CHAPTER_MAP.length") && w.eval("RB_CHAPTER_MAP.length") === 13, "rows=" + w.document.querySelectorAll(".chapter-row").length);
  check("A9 cong kiem tra cuoi chuong ghi moc 80% (SUA v106: cau cong rut thanh 1 dong ngan o dau Ban do, hang cong chi ghi phan so)", (txt(w, "#app") || "").includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") && !!w.document.querySelector("#gateBtn") && w.document.querySelector("#gateBtn").disabled === true);
  click(w, "#myPathGo");
  check("A10 nut Mo lo trinh rieng tu trang Ban do sang trang rieng", !!w.document.querySelector("#myPathGuest"));
}

console.log("\n== Suite B: da dang nhap, trang rieng bat dau hoc ngay ==");
{
  const { w } = loadWindow(null);
  w.eval("authState.user = {email:'a@test.vn'}; authState.vip = false; render();");
  click(w, '.tab[data-tab="mypath"]');
  check("B1 da dang nhap mo trang rieng: co khoi Bat dau hoc ngay + nut Vao hoc + the ppCard", !!w.document.querySelector("#myPathNext") && !!w.document.querySelector("#myPathStart") && !!w.document.querySelector("#ppCard") && (txt(w, "#myPathNext") || "").includes("Bước tiếp theo"));
  click(w, "#myPathStart");
  check("B2 nut Vao hoc o trang rieng mo dung bai hoc (curLesson co, khong mat trang)", w.eval("!!curLesson") === true);
  click(w, '.tab[data-tab="home"]');
  click(w, "#nextBtn");
  check("B3 man chinh khi da dang nhap: nut Hoc tiep vao dung buoc rieng dau tien (tu lop hoc)", txt(w, "#cardBig") === "alphabet", txt(w, "#cardBig"));
  click(w, '.tab[data-tab="mine"]');
  check("B4 tab Cua toi giu LINK lo trinh rieng (#minePathLinkBtn); the #ppCard nay o tab Lo trinh rieng (v113 tach tab)", !!w.document.querySelector("#minePathLinkBtn") && (function () { w.eval("go('mypath')"); return !!w.document.querySelector("#ppCard"); })());
}

console.log("\n== Suite C: buoc bo qua van gom cuoi trang Ban do ==");
{
  const seed = JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: ["gram0"], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '.tab[data-tab="roadmap"]');
  check("C1 buoc bo qua hien ngay tren duong di, danh dau Da bo qua, khong con danh sach rieng (V75)", (function () { var n = w.document.querySelector('[data-step="gram0"]'); return !!n && (n.textContent || "").indexOf("Đã bỏ qua") >= 0 && (n.textContent || "").indexOf("Tôi là") >= 0 && !w.document.querySelector("#skippedList"); })());
}

console.log("\n== TONG SPLIT ROADMAP: " + pass + " PASS / " + fail + " FAIL ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
