// v88 — THONG NHAT KHUNG BAN DO 4 TRACK THEO MAU HSK (tiep v86).
// Kiem them so voi v86:
//  - EN: nut buoc Chuong 1 + buoc trong chuong la emoji theo loai bai
//    (khong con sao ★/☆); trang chu #homePath van giu sao duo-path.
//  - EN: khi Chuong 1 xong het, chuong hien tai (Band 0) TRAI THANG buoc
//    thanh timeline doc (.path-v truc tiep, khong <details class="ch-steps">);
//    cac chuong khac van gập; van dung 1 "Bạn đang ở đây" + 1 "Tiếp theo".
//  - TC/TP: chang hien tai trai thang buoc (khong <details class="ch-steps">);
//    cac chang khac van gập; nut buoc la emoji theo loai bai (khong con
//    ✓/🔒/→ o .dot); thu tu buoc giu nguyen.
//  - ZH khong doi (mau chuan); so nut/duong moi track khong doi so voi v86.
//  - sw.js da bump ielts-cache-v113.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function countTxt(w, sel, s) { const el = q(w, sel); if (!el) return 0; return (el.textContent.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length; }
function goMap(w, tr) { w.eval("state.track='" + tr + "'; go('roadmap');"); return q(w, "#app"); }

const EMOJI_EN = ["📚", "📖", "📄", "🎧", "🎤", "🗣️", "🎭", "✍️", "⌨️", "🔁"];
const EMOJI_TC_TP = ["📚", "📖", "📄", "🎧", "✍️", "🔤", "📝", "🎓"];
function dotTxt(btn) { const d = btn ? btn.querySelector(".dot") : null; return d ? (d.textContent || "").trim() : ""; }

// ---- A. So nut/duong moi track khong doi so voi v86 (hoi quy cau truc) ----
const EXPECT = {
  en: { pathV: 27, pathNode: 1561, canDo: 13, chapters: 13 },
  zh: { pathV: 8, pathNode: 624, canDo: 6 },
  tc: { pathV: 9, pathNode: 605, canDo: 4, stageNodes: 4 },
  tp: { pathV: 17, pathNode: 526, canDo: 8, stageNodes: 8 }
};
["en", "zh", "tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  const e = EXPECT[tr];
  check(tr.toUpperCase() + " so duong .path-v khong doi (" + e.pathV + ")", app.querySelectorAll(".path-v").length === e.pathV, "found " + app.querySelectorAll(".path-v").length);
  check(tr.toUpperCase() + " so nut .path-node khong doi (" + e.pathNode + ")", app.querySelectorAll(".path-node").length === e.pathNode, "found " + app.querySelectorAll(".path-node").length);
  check(tr.toUpperCase() + " dung 1 'Bạn đang ở đây'", countTxt(w, "#app", "Bạn đang ở đây") === 1, "found " + countTxt(w, "#app", "Bạn đang ở đây"));
  const nextChips = [...app.querySelectorAll(".chip.cl-flag")].filter(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + " dung 1 chip 'Tiếp theo'", nextChips.length === 1, "found " + nextChips.length);
  check(tr.toUpperCase() + " 'Học xong làm được' du " + e.canDo + " muc", countTxt(w, "#app", "Học xong làm được") === e.canDo, "found " + countTxt(w, "#app", "Học xong làm được"));
  if (e.chapters) check(tr.toUpperCase() + " du " + e.chapters + " the .chapter-row", app.querySelectorAll(".chapter-row").length === e.chapters, "found " + app.querySelectorAll(".chapter-row").length);
  if (e.stageNodes) check(tr.toUpperCase() + " du " + e.stageNodes + " nut chang [data-stage-node]", app.querySelectorAll("[data-stage-node]").length === e.stageNodes, "found " + app.querySelectorAll("[data-stage-node]").length);
});

// ---- B. EN: nut buoc la emoji theo loai bai, khong con sao ----
{
  const w = loadWindow();
  const app = goMap(w, "en");
  const ch1Rows = [...app.querySelectorAll("#roadmapBox .step-row[data-step]")];
  check("EN Chuong 1: du 7 nut buoc hoc", ch1Rows.length === 7, "found " + ch1Rows.length);
  check("EN Chuong 1: moi nut buoc co dot la emoji loai bai", ch1Rows.length > 0 && ch1Rows.every(function (r) { return EMOJI_EN.indexOf(dotTxt(r)) >= 0; }), ch1Rows.map(dotTxt).join(" "));
  const expectCh1 = { classroom: "📚", gram0: "📖", listen0: "🎧", read0: "📄", pron1: "🎤" };
  const ch1Ok = Object.keys(expectCh1).every(function (id) { const b = q(w, '[data-step="' + id + '"]'); return b && dotTxt(b) === expectCh1[id]; });
  check("EN Chuong 1: emoji dung tung loai (vocab 📚, grammar 📖, nghe 🎧, doc 📄, phat am 🎤)", ch1Ok);
  const allDots = [...app.querySelectorAll(".step-row .dot")];
  check("EN Ban do: khong con sao ★/☆ o nut buoc nao", allDots.length > 0 && allDots.every(function (d) { const t = (d.textContent || "").trim(); return t !== "★" && t !== "☆"; }), "dots=" + allDots.length);
  const b20rows = q(w, '[data-ch-steps="Band 2,0"]').querySelectorAll(".step-row");
  check("EN Band 2,0: moi nut buoc trong chuong co dot emoji loai bai", b20rows.length > 0 && [...b20rows].every(function (r) { return EMOJI_EN.indexOf(dotTxt(r)) >= 0; }), "rows=" + b20rows.length);
  // Trang chu khong doi: duo-path van dung sao.
  w.eval("go('home');");
  // Trang chu khong doi: 7 nut buoc hoc van dung sao ★/☆, nut kiem tra
  // cuoi chuong 1 van la 📝 (co dinh tu truoc, khong phai do v88).
  const homeStepDots = [...w.document.querySelectorAll("#homePath .path-node[data-path-step] .duo-star")].map(function (d) { return (d.textContent || "").trim(); });
  const homeTestDot = (q(w, "#homePath .path-node[data-path-test] .duo-star") || {}).textContent;
  check("EN trang chu giu nguyen: 7 nut buoc hoc #homePath van dung sao ★/☆, nut kiem tra van 📝", homeStepDots.length === 7 && homeStepDots.every(function (t) { return t === "★" || t === "☆"; }) && (homeTestDot || "").trim() === "📝", homeStepDots.join(" ") + " / test=" + (homeTestDot || "").trim());
}

// ---- C. EN: chuong hien tai trai thang khi Chuong 1 xong het ----
{
  const w = loadWindow();
  // Gia lap: hoc xong het 7 buoc hoc Chuong 1 (cong mo, buoc tiep theo sang Band 0).
  w.eval("state.progress = state.progress || {}; RB_CH1_STEPS.filter(isLearningStep).forEach(function(s){ state.progress['ch1:'+s.id] = {done:true}; }); go('roadmap');");
  const app = q(w, "#app");
  check("EN (Chuong 1 xong): van dung 1 'Bạn đang ở đây'", countTxt(w, "#app", "Bạn đang ở đây") === 1, "found " + countTxt(w, "#app", "Bạn đang ở đây"));
  const nextChips = [...app.querySelectorAll(".chip.cl-flag")].filter(function (c) { return c.textContent.includes("Tiếp theo"); });
  check("EN (Chuong 1 xong): van dung 1 chip 'Tiếp theo' (o nut chuong hien tai)", nextChips.length === 1, "found " + nextChips.length);
  const curSec = [...app.querySelectorAll(".chapter-row")].find(function (s) { return (s.textContent || "").includes("Bạn đang ở đây"); });
  check("EN (Chuong 1 xong): co 1 chuong hien tai chua buoc tiep theo", !!curSec, curSec ? "chuong=" + (curSec.getAttribute("data-ch") || "?") : "khong thay");
  if (curSec) {
    const body = curSec.querySelector(".chapter-body");
    check("EN chuong hien tai: than chuong mo (khong hidden)", !!body && !body.hasAttribute("hidden"));
    check("EN chuong hien tai: KHONG con <details class='ch-steps'> (trai thang)", !curSec.querySelector("details.ch-steps"));
    const straight = curSec.querySelector("[data-ch-steps] .step-row") ? curSec.querySelector("[data-ch-steps]") : null;
    const sRows = straight ? straight.querySelectorAll(".step-row") : [];
    check("EN chuong hien tai: buoc nam thang trong .path-v [data-ch-steps]", !!straight && straight.classList.contains("path-v") && sRows.length > 0, "rows=" + sRows.length);
    check("EN chuong hien tai: moi nut buoc co dot emoji loai bai", sRows.length > 0 && [...sRows].every(function (r) { return EMOJI_EN.indexOf(dotTxt(r)) >= 0; }));
    check("EN chuong hien tai: dong dem buoc van co ('Các bước (')", (curSec.textContent || "").includes("Các bước ("));
    const otherSecs = [...app.querySelectorAll(".chapter-row")].filter(function (s) { return s !== curSec; });
    check("EN cac chuong khac: van gập trong <details class='ch-steps'>", otherSecs.length === 12 && otherSecs.every(function (s) { return !!s.querySelector("details.ch-steps"); }), "khac=" + otherSecs.length);
    check("EN cac chuong khac: than chuong van gap", otherSecs.every(function (s) { const b = s.querySelector(".chapter-body"); return b && b.hasAttribute("hidden"); }));
  }
  check("EN (Chuong 1 xong): van du 12 ruong [data-chchest]", app.querySelectorAll("[data-chchest]").length === 12, "found " + app.querySelectorAll("[data-chchest]").length);
  check("EN (Chuong 1 xong): van co cup cuoi lo trinh", !!q(w, "#mapCupBtn"));
}

// ---- D. TC/TP: chang hien tai trai thang + nut buoc emoji ----
["tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  const attr = tr === "tc" ? "data-tcstep" : "data-tpstep";
  const secs = [...app.querySelectorAll(".chapter-row")];
  const curSec = secs.find(function (s) { return (s.textContent || "").includes("Bạn đang ở đây"); });
  check(tr.toUpperCase() + ": co 1 chang hien tai chua 'Bạn đang ở đây'", !!curSec);
  if (curSec) {
    const body = curSec.querySelector(".stage-body");
    check(tr.toUpperCase() + " chang hien tai: than chang mo (khong hidden)", !!body && !body.hasAttribute("hidden"));
    check(tr.toUpperCase() + " chang hien tai: KHONG con <details class='ch-steps'> (trai thang)", !curSec.querySelector("details.ch-steps"));
    const sRows = [...curSec.querySelectorAll(".step-row")];
    check(tr.toUpperCase() + " chang hien tai: co nut buoc trai thang trong than chang", sRows.length > 0, "rows=" + sRows.length);
    check(tr.toUpperCase() + " chang hien tai: moi nut buoc co dot emoji loai bai", sRows.length > 0 && sRows.every(function (r) { return EMOJI_TC_TP.indexOf(dotTxt(r)) >= 0; }), sRows.map(dotTxt).join(" "));
    check(tr.toUpperCase() + " chang hien tai: khong con ✓/🔒/→ o .dot nut buoc", sRows.every(function (r) { const t = dotTxt(r); return t !== "✓" && t !== "🔒" && t !== "→"; }));
    check(tr.toUpperCase() + " chang hien tai: dong dem buoc van co ('Các bước học (')", (curSec.textContent || "").includes("Các bước học ("));
    const otherSecs = secs.filter(function (s) { return s !== curSec; });
    check(tr.toUpperCase() + " cac chang khac: van gập trong <details class='ch-steps'>", otherSecs.length === secs.length - 1 && otherSecs.every(function (s) { return !!s.querySelector("details.ch-steps"); }), "khac=" + otherSecs.length);
  }
  // Emoji dung tung loai o buoc dau tien cua chang hien tai.
  const firstBtn = q(w, ".chapter-row [" + attr + "]");
  if (firstBtn) {
    const kind = w.eval((tr === "tc" ? "tcStepMeta" : "tpStepMeta") + "('" + firstBtn.getAttribute(attr) + "').kind");
    const want = w.eval("mapStepEmoji('" + kind + "')");
    check(tr.toUpperCase() + " buoc dau tien: emoji khop loai (" + kind + " → " + want + ")", dotTxt(firstBtn) === want, "dot=" + dotTxt(firstBtn));
  } else check(tr.toUpperCase() + " buoc dau tien: tim thay nut buoc", false);
  const allStepDots = [...app.querySelectorAll(".step-row .dot")];
  check(tr.toUpperCase() + " toan Ban do: khong con ✓/🔒/→ o .dot nut buoc", allStepDots.length > 0 && allStepDots.every(function (d) { const t = (d.textContent || "").trim(); return t !== "✓" && t !== "🔒" && t !== "→"; }), "dots=" + allStepDots.length);
  const allIds = [...app.querySelectorAll("[" + attr + "]")].map(function (b) { return b.dataset[tr === "tc" ? "tcstep" : "tpstep"]; });
  const expIds = w.eval((tr === "tc" ? "TC_STAGES" : "TP_STAGES") + ".reduce(function(a,s){return a.concat(s.steps);},[])");
  check(tr.toUpperCase() + " thu tu nut buoc khop thu tu buoc di hoc", JSON.stringify(allIds) === JSON.stringify(expIds), "dom=" + allIds.length + " exp=" + expIds.length);
  const nextChipBtn = [...app.querySelectorAll(".chip.cl-flag")].find(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + " chip 'Tiếp theo' nam o nut buoc", !!nextChipBtn && !!nextChipBtn.closest("button").hasAttribute(attr), nextChipBtn ? "btn=" + nextChipBtn.closest("button").getAttribute(attr) : "khong thay");
});

// ---- E. ZH khong doi (mau chuan) ----
{
  const w = loadWindow();
  const app = goMap(w, "zh");
  check("ZH khong doi: 624 nut .path-node (SUA v96 muc 15: +1 nut cup cuoi lo trinh)", app.querySelectorAll(".path-node").length === 624, "found " + app.querySelectorAll(".path-node").length);
  check("ZH khong doi: 8 duong .path-v (SUA v96 muc 15: +1 duong cup cuoi lo trinh)", app.querySelectorAll(".path-v").length === 8, "found " + app.querySelectorAll(".path-v").length);
}

// ---- F. sw.js bump v88 ----
{
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("sw.js CACHE_VERSION da len ielts-cache-v113", sw.includes("ielts-cache-v113"));
}

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails === 0 ? 0 : 1);
