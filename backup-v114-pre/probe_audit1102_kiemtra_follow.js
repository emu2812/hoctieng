// Audit 02/11 — follow-up: TP k7, TP II mock, hub timed, ZH hub ratio.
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
  try { w.eval("chooseLandingTrack(" + JSON.stringify(track || "en") + ")"); } catch (e) {}
  return w;
}
const ev = (w, code) => w.eval(code);
const appTxt = (w) => { const a = w.document.querySelector("#app"); return a ? (a.textContent || "") : ""; };

console.log("== TP k7 (Cap 6 check) ==");
try {
  const w = loadWindow("tp");
  ev(w, "tpOpenStep('k7')");
  const qs = [...w.document.querySelectorAll(".tpq")];
  console.log("  TP k7: tong .tpq=" + qs.length + ", hien=" + qs.filter(q => q.style.display !== "none").length + ", chip=" + (w.document.querySelector("#tpPageChip") ? w.document.querySelector("#tpPageChip").textContent : "?") + ", redo=" + !!w.document.querySelector("#tpRedoBtn"));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== TP II mock counts ==");
try {
  const w = loadWindow("tp");
  console.log("  TP_MOCK2_L=" + ev(w, "typeof TP_MOCK2_L!=='undefined'?TP_MOCK2_L.length:'?'") + ", TP_MOCK2_R=" + ev(w, "typeof TP_MOCK2_R!=='undefined'?TP_MOCK2_R.length:'?'") + ", TP_MOCK2_W=" + ev(w, "typeof TP_MOCK2_W!=='undefined'?TP_MOCK2_W.length:'?'"));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== IELTS mock hub TIMED (sau lan co huong dan) ==");
try {
  const w = loadWindow("en");
  ev(w, "state.mockGuidedDone = {'4.5': true}");
  ev(w, "openLesson({type:'mockTest', milestone:'4.5'})");
  const t = appTxt(w).replace(/\s+/g, " ");
  ["30 phút", "60 phút", "14 phút", "tham khảo"].forEach(function (s) { console.log("  hub timed co '" + s + "':", t.indexOf(s) >= 0); });
  const i = t.indexOf("Nghe:"); console.log("  hub snippet:", t.slice(i, i + 260));
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== ZH mock hub: ti le vs so cau that ==");
try {
  const w = loadWindow("zh");
  ev(w, "go('practice')");
  const t = appTxt(w);
  const m = t.match(/Tỉ lệ so với đề thật[^.]*\./g) || [];
  console.log("  so dong ti le tim thay:", m.length);
  m.slice(0, 6).forEach(function (s) { console.log("   -", s.slice(0, 160)); });
} catch (e) { console.log("  ERROR:", e.message); }

console.log("== TC mock review title tren render (submit nhanh) ==");
try {
  const w = loadWindow("tc");
  ev(w, "tcOpenStep('m0')");
  const t0 = appTxt(w);
  console.log("  TC mock mo: co '200 câu':", t0.indexOf("200") >= 0, "| co 'tham khảo 120 phút' hoac tuong duong:", /120 phút/.test(t0));
} catch (e) { console.log("  ERROR:", e.message); }
console.log("DONE FOLLOW");
