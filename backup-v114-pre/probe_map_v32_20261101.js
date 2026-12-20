// Probe v32 (scratch): render Ban do TOEIC + TOPIK kieu IELTS, kiem chung:
// chip x/y, step-row, chip Tiep theo duy nhat, nut kiem tra/thi thu tach rieng,
// Muc tieu + Hoc xong lam duoc, cong, mach Hangul, thu tu buoc khop v31 (backup).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_map_v32_20261101.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let FAIL = 0;
function check(cond, msg) { if (cond) console.log("  OK " + msg); else { FAIL++; console.log("  FAIL " + msg); } }

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}

// Thu tu buoc goc v31 tu backup: eval TOAN BO content-new.js backup trong
// window rieng (vi co code DOT-18 chen buoc luc load: nen tang 39->41 buoc).
// Chi trich TC_STAGES/TP_STAGES sau khi eval, khong trich literal tho.
function backupStages() {
  const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  const bkNew = fs.readFileSync(path.join(DIR, "backup-v32-20261101", "content-new.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + bkNew);
  return { tc: w.eval("TC_STAGES"), tp: w.eval("TP_STAGES") };
}

const EXPECT_GOALS_TC = [
  "Dùng tiếng Anh công sở ở mức cơ bản",
  "Giao tiếp công việc độc lập ở mức cơ bản",
  "Làm việc độc lập bằng tiếng Anh",
  "Dùng tiếng Anh thành thạo trong công việc"
];
const EXPECT_GOALS_TP = [
  "Đọc và viết được bảng chữ Hàn",
  "Dùng câu đơn giản trong đời sống hằng ngày",
  "Tự xử lý các việc hằng ngày quen thuộc",
  "Nối từ tiếng Hàn đời sống sang tiếng Hàn xã hội",
  "Sống bằng tiếng Hàn không gặp trở ngại",
  "Hiểu tin tức và bài báo khá đơn giản",
  "Dùng tiếng Hàn cho công việc chuyên môn và học thuật ở mức khá",
  "Dùng tiếng Hàn chính xác và trôi chảy"
];

function dump(track, bkStages) {
  console.log("===== TRACK " + track.toUpperCase() + " =====");
  const w = loadWindow();
  const isTc = track === "tc";
  w.eval('state.track = "' + track + '"; go("roadmap");');
  const app = w.document.querySelector("#app");
  const cards = app.querySelectorAll("section.card.chapter-row");
  const stages = w.eval(isTc ? "TC_STAGES" : "TP_STAGES");
  const bk = isTc ? bkStages.tc : bkStages.tp;
  check(cards.length === stages.length, "so the chapter-row = so chang (" + cards.length + "/" + stages.length + ")");
  const nextBtn = app.querySelector(isTc ? "[data-tcnext]" : "[data-tpnext]");
  check(!!nextBtn, "nut Hoc tiep con ton tai");
  // Tong the: dung 1 chip Tiep theo
  const flags = [...app.querySelectorAll(".chip.cl-flag")].map(e => e.textContent.trim());
  check(flags.length === 1 && flags[0] === "Tiếp theo", "dung 1 chip Tiep theo (thay " + flags.length + ": " + flags.join(",") + ")");
  cards.forEach(function (sec, i) {
    const st = stages[i];
    const title = (sec.querySelector("div.row > b") || {}).textContent || "";
    check(title === st.title, "chang " + i + " tieu de dung: " + title);
    const chip = (sec.querySelector("div.row > span.chip") || {}).textContent || "";
    const open = w.eval((isTc ? "tcStageOpen" : "tpStageOpen") + "(" + i + ")");
    if (open) check(chip === "Đã mở · 0/" + st.steps.length + " bước", "chang " + i + " chip mo: " + chip);
    else check(chip === "Chưa mở", "chang " + i + " chip chua mo: " + chip);
    const goalTxt = sec.textContent || "";
    const expGoal = isTc ? EXPECT_GOALS_TC[i] : EXPECT_GOALS_TP[i];
    check(goalTxt.indexOf(expGoal) >= 0, "chang " + i + " co Muc tieu dung");
    check(goalTxt.indexOf("Học xong làm được") >= 0, "chang " + i + " co details Hoc xong lam duoc");
    // details cac buoc
    const det = sec.querySelector("details.ch-steps");
    check(!!det, "chang " + i + " co details.ch-steps");
    const meta = w.eval(isTc ? "tcStepMeta" : "tpStepMeta");
    const status = w.eval(isTc ? "tcStepStatus" : "tpStepStatus");
    const learn = st.steps.filter(function (s) { const m = meta(s); return m && m.kind !== "check" && m.kind !== "mock"; });
    const finals = st.steps.filter(function (s) { const m = meta(s); return m && (m.kind === "check" || m.kind === "mock"); });
    const rows = det ? det.querySelectorAll("button.step-row") : [];
    check(rows.length === learn.length, "chang " + i + " so step-row = so buoc hoc (" + rows.length + "/" + learn.length + ")");
    const rowIds = [...rows].map(b => b.getAttribute(isTc ? "data-tcstep" : "data-tpstep"));
    check(JSON.stringify(rowIds) === JSON.stringify(learn), "chang " + i + " thu tu step-row khop st.steps (tru check/mock)");
    // nut kiem tra/thi thu NAM NGOAI details
    const allBtns = [...sec.querySelectorAll("button[" + (isTc ? "data-tcstep" : "data-tpstep") + "]")];
    const finalBtns = allBtns.filter(b => finals.indexOf(b.getAttribute(isTc ? "data-tcstep" : "data-tpstep")) >= 0);
    check(finalBtns.length === finals.length, "chang " + i + " so nut kiem tra/thi thu (" + finalBtns.length + "/" + finals.length + ")");
    const outside = finalBtns.every(b => !det.contains(b));
    check(outside, "chang " + i + " nut kiem tra/thi thu nam NGOAI details buoc");
    const sum = det ? (det.querySelector("summary") || {}).textContent || "" : "";
    check(sum.indexOf("Các bước (" + learn.length + ")") >= 0, "chang " + i + " summary dem dung: " + sum.trim());
    if (!open) check(goalTxt.indexOf("cần xong 80% chặng trước") >= 0, "chang " + i + " co dong luat mo 80%");
    // icon khoa o chang chua mo
    if (!open && rows.length) {
      const stIcons = [...rows].map(b => (b.querySelector(".st") || {}).textContent || "");
      check(stIcons.every(t => t === "🔒"), "chang " + i + " tat ca buoc khoa deu 🔒");
    }
    // thu tu buoc khop v31 (toan chang, ke ca check/mock)
    check(JSON.stringify(st.steps) === JSON.stringify(bk[i].steps), "chang " + i + " thu tu buoc KHOP v31 (backup)");
  });
  // Click buoc mo dau tien -> mo bai hoc, khong throw
  try {
    const first = app.querySelector("button.step-row");
    if (first) { first.click(); check(w.document.querySelector("#app").innerHTML.length > 0, "click step-row mo duoc (khong throw)"); }
  } catch (e) { check(false, "click step-row throw: " + e.message); }
}

const bk = backupStages();
dump("tc", bk);
dump("tp", bk);

// Tien trinh TC:
// (a) xong het buoc hoc chang 0, chua lam check c0 -> Tiep theo o nut c0
// (b) xong ca c0 -> chang 1 mo, Tiep theo doi sang buoc dau chang 1 (v2)
(function progressTc() {
  console.log("===== TIEN TRINH TC =====");
  const w = loadWindow();
  w.eval('state.track = "tc"; state.tcDone = {}; TC_STAGES[0].steps.forEach(function (s) { if (s !== "c0") state.tcDone[s] = true; }); go("roadmap");');
  let app = w.document.querySelector("#app");
  let cards = app.querySelectorAll("section.card.chapter-row");
  const chip1 = (cards[1].querySelector("div.row > span.chip") || {}).textContent || "";
  check(chip1.indexOf("Đã mở") === 0, "chang 1 mo sau khi xong chang 0: " + chip1);
  let flags = [...app.querySelectorAll(".chip.cl-flag")];
  check(flags.length === 1, "van dung 1 chip Tiep theo (truoc check c0)");
  if (flags.length === 1) {
    const btn = flags[0].closest("button");
    check(btn && btn.getAttribute("data-tcstep") === "c0", "Tiep theo o nut kiem tra c0, thay: " + (btn ? btn.getAttribute("data-tcstep") : "?"));
  }
  w.eval('state.tcDone["c0"] = true; go("roadmap");');
  app = w.document.querySelector("#app");
  flags = [...app.querySelectorAll(".chip.cl-flag")];
  check(flags.length === 1, "van dung 1 chip Tiep theo (sau check c0)");
  if (flags.length === 1) {
    const btn = flags[0].closest("button");
    check(btn && btn.getAttribute("data-tcstep") === "v2", "Tiep theo doi sang buoc dau chang 1 (v2), thay: " + (btn ? btn.getAttribute("data-tcstep") : "?"));
  }
})();

// Mach Hangul: xong h0 -> h1 mo, h2 van khoa
(function hangul() {
  console.log("===== MACH HANGUL =====");
  const w = loadWindow();
  w.eval('state.track = "tp"; state.tpDone = { h0: true }; go("roadmap");');
  const app = w.document.querySelector("#app");
  const card = app.querySelector("section.card.chapter-row");
  const rows = [...card.querySelectorAll("button.step-row")];
  const icon = function (id) { const b = rows.find(x => x.getAttribute("data-tpstep") === id); return b ? (b.querySelector(".st") || {}).textContent : "?"; };
  check(icon("h0") === "✓", "h0 da xong ✓");
  check(icon("h1") === "→", "h1 mo → sau khi xong h0");
  check(icon("h2") === "🔒", "h2 van khoa 🔒");
})();

console.log(FAIL === 0 ? "PROBE V32 MAP: ALL OK" : "PROBE V32 MAP: " + FAIL + " FAIL");
process.exit(FAIL === 0 ? 0 : 1);
