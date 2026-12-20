// Audit 02/11/2026 — KIEM TRA / THI THU (chi doc + render, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit1102_kiemtra_mock.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow(track) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
  try { w.eval("chooseLandingTrack(" + JSON.stringify(track || "en") + ")"); } catch (e) { console.log("  [warn] chooseLandingTrack fail:", e.message); }
  return w;
}
const ev = (w, code) => w.eval(code);
const appTxt = (w) => { const a = w.document.querySelector("#app"); return a ? (a.textContent || "") : ""; };
const $ = (w, sel) => w.document.querySelector(sel);
const $$ = (w, sel) => [...w.document.querySelectorAll(sel)];

console.log("== A. IELTS chapter test: so cau / band ==");
try {
  const w = loadWindow("en");
  const bands = ev(w, "RB_CHAPTER_MAP.map(function(c){return c.band;})");
  console.log("  bands:", JSON.stringify(bands));
  bands.forEach(function (b) {
    const total = ev(w, "chapterTestQuestions(" + JSON.stringify(b) + ").reduce(function(a,p){return a + p.qs.length;},0)");
    console.log("  band " + b + " = " + total + " cau" + (total >= 30 ? " OK" : " <30 VI PHAM"));
  });
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== B. IELTS mock: so cau / milestone ==");
["4.5", "5.5", "6.5", "7.5"].forEach(function (m) {
  try {
    const w = loadWindow("en");
    const r = ev(w, "(function(){var mr = buildMockRun(" + JSON.stringify(m) + "); return {listen: mr.listen.n, read: mr.read.n, passages: mr.read.passages.length, substituted: !!mr.substituted};})()");
    console.log("  mock " + m + ": Nghe " + r.listen + "/40, Doc " + r.read + "/40 (" + r.passages + " bai), substituted=" + r.substituted);
  } catch (e) { console.log("  mock " + m + " ERROR:", e.message); }
});

console.log("== C. IELTS mock hub: dong ho + tham khao ==");
try {
  const w = loadWindow("en");
  ev(w, "openLesson({type:'mockTest', milestone:'4.5'})");
  const t = appTxt(w);
  ["30 phút", "60 phút", "14 phút", "tham khảo"].forEach(function (s) { console.log("  hub co '" + s + "':", t.indexOf(s) >= 0); });
  console.log("  hub snippet:", t.replace(/\s+/g, " ").slice(0, 400));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== D. examClockBlock co 'tham khao' ==");
try {
  const w = loadWindow("en");
  const h = ev(w, "examClockBlock(30, 'ghi chu')");
  console.log("  examClockBlock(30):", String(h).slice(0, 200), "| co tham khao:", String(h).indexOf("tham khảo") >= 0);
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== E. IELTS mock mo lai (hoi quy 01/11) ==");
try {
  const w = loadWindow("en");
  ev(w, "state.mockTests = [{milestone:'4.5', date:'2026-11-01', listen:6, read:6, write:6, speak:6, overall:6}]");
  ev(w, "mockRun = buildMockRun('4.5'); mockRun.stage='sheet'; mockRun.listen.c=26; mockRun.read.c=30; mockRun.write.band=6; mockRun.speak.band=6; mockRun.speak.ai=false; mockRun.write.ai=false;");
  // scenario 1: savedSheet = true
  ev(w, "curLesson = {type:'mockTest', milestone:'4.5', savedSheet:true}; render();");
  console.log("  savedSheet: mkRetakeSaved:", !!w.document.querySelector("#mkRetakeSaved"), "| mkSave:", !!w.document.querySelector("#mkSave"), "| co 'Xem them sau thi thu':", appTxt(w).indexOf("Xem thêm sau thi thử") >= 0);
  // scenario 2: savedSheet = false (sheet chua luu, moc da co)
  ev(w, "curLesson = {type:'mockTest', milestone:'4.5', savedSheet:false}; mockRun.retake=false; render();");
  console.log("  unsaved sheet, moc da co: mkRetake:", !!w.document.querySelector("#mkRetake"), "| mkSave:", !!w.document.querySelector("#mkSave"), "| co thong bao trung:", appTxt(w).indexOf("lưu nữa sẽ bị trùng") >= 0);
  // retake -> save overwrite
  const btn = w.document.querySelector("#mkRetake"); if (btn) btn.click();
  ev(w, "mockRun.stage='sheet'; mockRun.listen.c=30; mockRun.read.c=32; mockRun.write.band=6.5; mockRun.speak.band=6.5; render();");
  console.log("  sau Thi lai: mkSave:", !!w.document.querySelector("#mkSave"));
  const sv = w.document.querySelector("#mkSave"); if (sv) sv.click();
  const len = ev(w, "state.mockTests.length"); const ov = ev(w, "state.mockTests[0].overall");
  console.log("  sau Luu (thi lai): mockTests.length=" + len + " (ky vong 1, khong trung), overall=" + ov);
} catch (e) { console.log("  ERROR:", e.message, e.stack ? e.stack.split("\n")[1] : ""); }

console.log("== F. Khoi video 'Xem them sau thi thu' chi o tab Luyen tap ==");
try {
  const w = loadWindow("en");
  ev(w, "go('practice')");
  const t = appTxt(w);
  console.log("  practice tab co 'Xem thêm sau thi thử':", t.indexOf("Xem thêm sau thi thử") >= 0, "| so iframe trong #ppExamBody:", w.document.querySelectorAll("#ppExamBody iframe").length);
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== G. TC stage checks: phan trang 1 cau/man + nut Lam lai ==");
try {
  const w = loadWindow("tc");
  ["c0", "c1", "c2", "c3"].forEach(function (id) {
    try {
      ev(w, "tcOpenStep(" + JSON.stringify(id) + ")");
      const qs = $$ (w, ".tcq");
      const vis = qs.filter(function (q) { return q.style.display !== "none"; }).length;
      const chip = w.document.querySelector("#tcPageChip");
      console.log("  TC " + id + ": tong .tcq=" + qs.length + ", hien=" + vis + ", chip=" + (chip ? chip.textContent : "?") + ", tcRedoBtn=" + !!w.document.querySelector("#tcRedoBtn") + ", finish locked luc dau=" + (w.document.querySelector("#tcFinishBtn") ? w.document.querySelector("#tcFinishBtn").disabled : "?"));
    } catch (e) { console.log("  TC " + id + " ERROR:", e.message); }
  });
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== H. TP stage checks ==");
try {
  const w = loadWindow("tp");
  ev(w, "tpDone = {}; tpDone.h0=true; tpDone.h1=true; tpDone.h2=true; tpDone.h3=true; tpDone.h4=true;");
  ["k0", "k1", "k2", "k3", "k4", "k5", "k6"].forEach(function (id) {
    try {
      ev(w, "tpOpenStep(" + JSON.stringify(id) + ")");
      const qs = $$ (w, ".tpq");
      const vis = qs.filter(function (q) { return q.style.display !== "none"; }).length;
      const chip = w.document.querySelector("#tpPageChip");
      console.log("  TP " + id + ": tong .tpq=" + qs.length + ", hien=" + vis + ", chip=" + (chip ? chip.textContent : "?") + ", tpRedoBtn=" + !!w.document.querySelector("#tpRedoBtn"));
    } catch (e) { console.log("  TP " + id + " ERROR:", e.message); }
  });
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== I. TC/TP mock counts ==");
try {
  const w = loadWindow("tc");
  console.log("  TC_MOCK_L=" + ev(w, "typeof TC_MOCK_L!=='undefined'?TC_MOCK_L.length:'?'" ) + ", TC_MOCK_R=" + ev(w, "typeof TC_MOCK_R!=='undefined'?TC_MOCK_R.length:'?'"));
  const w2 = loadWindow("tp");
  console.log("  TP_MOCK_L=" + ev(w2, "typeof TP_MOCK_L!=='undefined'?TP_MOCK_L.length:'?'") + ", TP_MOCK_R=" + ev(w2, "typeof TP_MOCK_R!=='undefined'?TP_MOCK_R.length:'?'"));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== J. HSK mock counts ==");
try {
  const w = loadWindow("zh");
  [1, 2, 3, 4, 5, 6].forEach(function (h) {
    try {
      const r = ev(w, "(function(){var m = zhMockBuild(" + h + "); return {l: m.listen.qs.length, r: m.read.qs.length, w: m.write.qs.length};})()");
      console.log("  HSK" + h + ": Nghe " + r.l + " + Doc " + r.r + " + Viet " + r.w + " = " + (r.l + r.r + r.w));
    } catch (e) { console.log("  HSK" + h + " ERROR:", e.message); }
  });
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== K. Band note + gate 80% ==");
try {
  const w = loadWindow("en");
  console.log("  RB_BAND_NOTE:", ev(w, "RB_BAND_NOTE"));
  console.log("  rawToBand reading 15/40 =", ev(w, "rawToBand(15,40,'reading')"), "| listening 16/40 =", ev(w, "rawToBand(16,40,'listening')"));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== L. 'Sua the nay:' tren cac man ket qua ==");
try {
  const w = loadWindow("en");
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const hits = [...src.matchAll(/Sửa thế này: ([^\"<]{0,80})/g)].map(m => m[1]);
  console.log("  so cho co 'Sua the nay:' trong index.html:", hits.length);
  hits.slice(0, 8).forEach(function (h) { console.log("   -", h); });
} catch (e) { console.log("  ERROR:", e.message); }
console.log("DONE MOCK");
