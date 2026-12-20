/* Test jsdom dong bang chuoi mien phi (U2)
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_streak_freeze.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); /* v304 FIX-S1s: loader ve cay that (truoc day lay config.js/content.js cu o english-web-standalone) */
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); /* v304 FIX-S1s: nhu tren — content.js cu aceacb39, cay that d9bfd867 */
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function dstr(off) {
  const d = new Date(); d.setDate(d.getDate() + off);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function seed(checkin, freeze) {
  return JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: checkin || {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, freeze: freeze || { count: 0, used: [], granted: [] } });
}
function rangeCheckin(fromOff, toOff) {
  const c = {};
  for (let o = fromOff; o <= toOff; o++) c[dstr(o)] = true;
  return c;
}
function loadWindow(seedStr) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seedStr) w.localStorage.setItem("ielts_rebuild_v1", seedStr);
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function saved(w) { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}"); }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* Suite A: ho so trong */
console.log("\n== Suite A: ho so trong ==");
{
  const { w } = loadWindow(seed({}, { count: 0, used: [], granted: [] }));
  click(w, '#appSidebarNav [data-tab="mine"]');
  const homeTxt = w.document.body.textContent || "";
  check("A1 tab Cua toi co dai dong bang 0 luot (v113: dai dong bang doi tu man chinh ve Cua toi #freezeCard)", homeTxt.includes("Đóng băng chuỗi") && homeTxt.includes("còn 0 lượt"));
  click(w, '#appSidebarNav [data-tab="mine"]');
  const mineTxt = w.document.body.textContent || "";
  check("A2 the Cua toi co the dong bang mien phi", mineTxt.includes("Đóng băng chuỗi (miễn phí)") && mineTxt.includes("tối đa 3 lượt"));
  check("A3 chua dung luot nao", mineTxt.includes("Chưa dùng lượt đóng băng nào"));
}

/* Suite B: du 7 ngay thi nhan 1 luot */
console.log("\n== Suite B: nhan luot khi du 7 ngay ==");
{
  const { w } = loadWindow(seed(rangeCheckin(-6, -1), { count: 0, used: [], granted: [] }));
  click(w, '#appSidebarNav [data-tab="mine"]');
  click(w, "#checkinBtn");
  const st = saved(w);
  check("B1 du 7 ngay thi co 1 luot dong bang", st.freeze && st.freeze.count === 1, JSON.stringify(st.freeze));
  check("B2 moc 7 da ghi granted", st.freeze && st.freeze.granted.indexOf(7) >= 0);
  check("B3 giao dien hien con 1 luot", (w.document.body.textContent || "").includes("còn 1 lượt đóng băng"));
}

/* Suite C: lo 1 ngay, con luot -> chuoi giu, luot giam 1 */
console.log("\n== Suite C: lo 1 ngay co luot ==");
{
  const missed = dstr(-1);
  const { w } = loadWindow(seed(rangeCheckin(-9, -2), { count: 1, used: [], granted: [] }));
  const afterSettle = saved(w);
  check("C1 mo app la tu dong giu ngay lo", afterSettle.freeze && afterSettle.freeze.count === 0 && afterSettle.freeze.used.length === 1 && afterSettle.freeze.used[0].missed === missed, JSON.stringify(afterSettle.freeze));
  click(w, '#appSidebarNav [data-tab="mine"]');
  const mineTxt = w.document.body.textContent || "";
  check("C2 the dong bang ghi ngay lo da giu", mineTxt.includes("ngày lỡ gần nhất đã giữ: " + missed));
  click(w, "#checkinBtn");
  const st = saved(w);
  check("C3 diem danh xong chuoi = 10 ngay (8 cu + 1 dong bang + hom nay)", (w.document.body.textContent || "").includes("Chuỗi 10 ngày"), JSON.stringify(st.freeze));
}

/* Suite D: lo 1 ngay, het luot -> chuoi dut */
console.log("\n== Suite D: lo ngay khi het luot ==");
{
  const { w } = loadWindow(seed(rangeCheckin(-9, -2), { count: 0, used: [], granted: [] }));
  click(w, '#appSidebarNav [data-tab="mine"]');
  click(w, "#checkinBtn");
  const st = saved(w);
  check("D1 het luot thi chuoi chi con 1 ngay", (w.document.body.textContent || "").includes("Chuỗi 1 ngày"));
  check("D2 khong tu sinh luot", st.freeze && st.freeze.count === 0 && st.freeze.used.length === 0);
}

/* Suite E: lo 2 ngay ma chi con 1 luot -> khong tru oan, chuoi dut */
console.log("\n== Suite E: lo 2 ngay, chi 1 luot ==");
{
  const { w } = loadWindow(seed(rangeCheckin(-10, -3), { count: 1, used: [], granted: [] }));
  const afterSettle = saved(w);
  check("E1 khong du lap kin khoang lo thi khong tru luot", afterSettle.freeze && afterSettle.freeze.count === 1 && afterSettle.freeze.used.length === 0, JSON.stringify(afterSettle.freeze));
  click(w, '#appSidebarNav [data-tab="mine"]');
  click(w, "#checkinBtn");
  check("E2 chuoi dut, chi con 1 ngay", (w.document.body.textContent || "").includes("Chuỗi 1 ngày"));
}

/* Suite F: toi da 3 luot */
console.log("\n== Suite F: tran 3 luot ==");
{
  const { w } = loadWindow(seed(rangeCheckin(-6, -1), { count: 3, used: [], granted: [] }));
  click(w, '#appSidebarNav [data-tab="mine"]');
  click(w, "#checkinBtn");
  const st = saved(w);
  check("F1 dang co 3 luot thi khong nhan them", st.freeze && st.freeze.count === 3, JSON.stringify(st.freeze));
}
{
  const { w } = loadWindow(seed(rangeCheckin(-6, -1), { count: 2, used: [], granted: [] }));
  click(w, '#appSidebarNav [data-tab="mine"]');
  click(w, "#checkinBtn");
  const st = saved(w);
  check("F2 dang co 2 luot thi nhan them thanh 3", st.freeze && st.freeze.count === 3, JSON.stringify(st.freeze));
}

/* Suite G: ngay chua toi khong sinh luot */
console.log("\n== Suite G: ngay tuong lai ==");
{
  const c = {}; c[dstr(1)] = true;
  const { w } = loadWindow(seed(c, { count: 0, used: [], granted: [] }));
  click(w, '#appSidebarNav [data-tab="mine"]');
  click(w, "#checkinBtn");
  const st = saved(w);
  check("G1 diem danh tuong lai khong tinh vao chuoi, khong sinh luot", st.freeze && st.freeze.count === 0 && (w.document.body.textContent || "").includes("Chuỗi 1 ngày"), JSON.stringify(st.freeze));
}

console.log("\n== TỔNG STREAK FREEZE: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
