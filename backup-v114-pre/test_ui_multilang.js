// Test UI da ngon ngu 29/10/2026.
// Assert: (1) thanh ngon ngu 4 muc o man chinh EN (EN on, ZH off, TOEIC/TOPIK
// disabled "Sap toi", khong doi track khi bam nut sap toi); (2) bam ZH thi
// tieu de trang doi sang tieng Trung, thanh ngon ngu ZH on, man chinh ZH
// co 1 hanh dong tiep theo duy nhat; (3) man chinh EN co nhan ngon ngu 1 lan,
// stat strip 1 lan, khong dau tach cu, linh vat du trong the tiep theo;
// (4) man chao moi co 4 o (2 that + 2 sap toi, nut that van chay);
// (5) man Ban do van co thanh ngon ngu nhung khong nhan lap; (6) Dashboard
// spec van hien; (7) ID video cam = 0; (8) CSS moi co mat.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ui_multilang.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function langBar(w) { return w.document.querySelector("#trackSwitch"); }
function langBtns(w) { const b = langBar(w); return b ? [...b.querySelectorAll("button")] : []; }

const returning = {
  entrySkipped: true, track: "en",
  progress: {}, xp: 0,
  cards: { "s0:0": { box: 0, due: "2020-01-01" } },
  hard: { "quiz:x:0": { kind: "quiz", q: "Cau sai cu", options: ["a", "b"], a: 0, why: "vi sao", fails: 1, due: "2020-01-01" } },
  pos: { "vocab:1": 5 },
};

// SUA 29/10 dot TOEIC: TOEIC nay da mo (co noi dung that), chi TOPIK con khoa.
// (1) Man chinh EN
{
  const w = loadWindow(returning);
  const btns = langBtns(w);
  check("Man chinh EN co thanh ngon ngu 1 lan", w.document.querySelectorAll("#trackSwitch").length === 1);
  check("Thanh ngon ngu co dung 4 nut", btns.length === 4, "got=" + btns.length);
  check("Nut EN dang on, ZH khong on", btns[0] && btns[0].classList.contains("on") && btns[0].textContent.includes("IELTS") && !btns[1].classList.contains("on"));
  // SUA 29/10 dot TOPIK: TOPIK nay da mo (co noi dung that), khong con nut khoa Sap toi.
  check("Nut TOEIC mo khoa (tc) va TOPIK mo khoa (tp), khong con nut Sap toi",
    btns[2] && !btns[2].disabled && btns[2].dataset.trackSwitch === "tc" &&
    btns[3] && !btns[3].disabled && btns[3].dataset.trackSwitch === "tp" && !btns[3].textContent.includes("Sắp tới"));
  try { btns[2].click(); } catch (e) {}
  check("Bam nut TOEIC doi track sang tc", w.eval("state.track") === "tc", "track=" + w.eval("state.track"));
  const enBtns2 = langBtns(w);
  try { enBtns2[0].click(); } catch (e) {}
  check("Bam lai EN thi ve track EN truoc khi kiem tra tieu de EN", w.eval("state.track") === "en", "track=" + w.eval("state.track"));
  check("Man chinh EN co nhan ngon ngu dung 1 lan", w.document.querySelectorAll("#langLabel").length === 1);
  check("Tieu de trang EN dung", txt(w, "#siteTitle") === "Học tiếng Anh từ đầu", txt(w, "#siteTitle"));
}

// (2) Chuyen sang ZH (nguoi da qua chao Trung: zhEntrySkipped, neu khong
// thi dung ra man chao Trung, khong phai the tiep theo — do la hanh vi cu)
{
  const w = loadWindow(Object.assign({}, returning, { zhEntrySkipped: true }));
  const zhBtn = langBtns(w)[1];
  zhBtn.click();
  check("Bam ZH doi track sang zh", w.eval("state.track") === "zh");
  check("Tieu de trang doi sang tieng Trung", txt(w, "#siteTitle") === "Học tiếng Trung từ đầu", txt(w, "#siteTitle"));
  check("Thanh ngon ngu ZH on sau khi chuyen", langBtns(w)[1].classList.contains("on") && !langBtns(w)[0].classList.contains("on"));
  const nextCard = w.document.querySelector("#zhNextCard");
  check("Man chinh ZH co the tiep theo", !!nextCard);
  if (nextCard) {
    check("The tiep theo ZH chi co 1 nut chinh", nextCard.querySelectorAll(".btn-primary").length === 1, "got=" + nextCard.querySelectorAll(".btn-primary").length);
    check("The tiep theo ZH co linh vat rong + ran", !!nextCard.querySelector(".dragon") && !!nextCard.querySelector(".snake"));
  }
}

// (3) Man chinh EN: stat strip, hanh dong tiep theo, linh vat
{
  const w = loadWindow(returning);
  check("Stat strip co dung 1 lan, du Chuoi/XP/Muc tieu, 1 nut Tien trinh",
    w.document.querySelectorAll("#homeStatusStrip").length === 1 &&
    txt(w, "#homeStatusStrip").includes("Chuỗi") && txt(w, "#homeStatusStrip").includes("XP") &&
    txt(w, "#homeStatusStrip").includes("Mục tiêu") &&
    w.document.querySelectorAll("#statProgressLink").length === 1);
  check("Stat strip khong con dau tach cu .sep", !w.document.querySelector("#homeStatusStrip .sep"));
  const nextCard = w.document.querySelector("#nextCard");
  check("Man chinh EN co the tiep theo", !!nextCard);
  if (nextCard) {
    check("The tiep theo EN chi co 1 nut chinh", nextCard.querySelectorAll(".btn-primary").length === 1, "got=" + nextCard.querySelectorAll(".btn-primary").length);
    check("The tiep theo EN co linh vat rong + ran", !!nextCard.querySelector(".dragon") && !!nextCard.querySelector(".snake"));
  }
  check("Dashboard spec van hien tren man chinh EN", !!w.document.querySelector("#specToday"));
}

// (4) Man chao moi (luong that: man dang nhap truoc, bam Bo qua khach
// roi moi toi man chon ngon ngu — giong cac test cu)
{
  const w = loadWindow({});
  const guest = w.document.querySelector("#landGuest");
  if (guest) guest.click();
  check("Man chao moi hien", !!w.document.querySelector("#landingScreen"), w.document.querySelector("#app") ? w.document.querySelector("#app").textContent.slice(0, 120) : "no-app");
  const opts = [...w.document.querySelectorAll("#landingScreen .land-opt")];
  check("Man chao moi co 4 o ngon ngu", opts.length === 4, "got=" + opts.length);
  // SUA 29/10 dot TOPIK: man chao khong con o sap toi, ca TOEIC va TOPIK deu mo khoa.
  check("SUA 29/10 dot TOPIK: man chao co 0 o sap toi, TOEIC va TOPIK deu mo khoa",
    opts.length === 4 && !opts[2].disabled && opts[2].id === "landTc" &&
    !opts[3].disabled && opts[3].id === "landTp" && !opts[3].textContent.includes("Sắp tới"));
  const enBtn = w.document.querySelector("#landEn");
  if (enBtn) { enBtn.click(); check("Nut EN man chao van chon track EN", w.eval("state.track") === "en" && w.eval("state.trackChosen") === true); }
  else check("Nut EN man chao ton tai", false);
}

// (5) Man Ban do: thanh ngon ngu co, khong nhan lap
{
  const w = loadWindow(returning);
  w.eval("go('roadmap')");
  check("Man Ban do co thanh ngon ngu 4 nut", langBtns(w).length === 4, "got=" + langBtns(w).length);
  check("Man Ban do khong co nhan ngon ngu lap", w.document.querySelectorAll("#langLabel").length === 0);
}

// (6) CSS moi + ID cam
{
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  check("CSS thanh ngon ngu dang luoi 4 cot", html.includes("grid-template-columns:repeat(4,minmax(0,1fr))"));
  check("CSS nut sap toi co", html.includes(".lang-soon"));
  check("CSS tieu de hero lon hon tieu de muc", html.includes("#nextCard h2") && html.includes("font-size:28px"));
  const banned = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
  const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file", banned.every(id => !html.includes(id) && !cn.includes(id)));
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
