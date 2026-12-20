// SOI 02/11 - SPOTCHECK 4 diem nang cu (READ-ONLY, khong sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit1102_hanhtrinh_spotcheck.js
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }
function ev(w, code) { try { return w.eval(code); } catch (e) { return "THROW:" + e.message; } }

// ---------- (1) gram0 ----------
console.log("=== SPOT1 gram0 Chuong 1 EN ===");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  console.log("nextLearnStep fresh = " + ev(w, "nextLearnStep().id"));
  const btn = w.document.querySelector('button.step-row[data-step="gram0"]');
  console.log("gram0 button = " + !!btn + " | chip = " + (btn ? txt(btn.querySelector(".chip")) : "-"));
  if (btn) btn.click();
  console.log("sau click: nudgeModal display = " + (w.document.querySelector("#nudgeModal") ? w.document.querySelector("#nudgeModal").style.display : "no-el"));
  console.log("nudgeBox = " + txt(w.document.querySelector("#nudgeBox")).slice(0, 200));
  console.log("curLesson truoc xac nhan = " + ev(w, "curLesson ? 'SET' : 'null'"));
  const goBtn = w.document.querySelector("#nudgeGo");
  if (goBtn) goBtn.click();
  console.log("sau 'Van hoc': curLesson.step = " + ev(w, "curLesson && curLesson.step ? curLesson.step.id : 'null'"));
  console.log("skipped = " + ev(w, "JSON.stringify(state.skipped)"));
  console.log("app dau bai = " + txt(w.document.querySelector("#app")).slice(0, 130));
  // sau khi xong classroom, gram0 mo thang?
  const w2 = fresh();
  w2.eval('chooseLandingTrack("en"); go("roadmap"); finishStep("classroom"); go("roadmap");');
  console.log("sau xong classroom: nextLearnStep = " + ev(w2, "nextLearnStep().id"));
  const b2 = w2.document.querySelector('button.step-row[data-step="gram0"]');
  if (b2) b2.click();
  console.log("click gram0 (la buoc tiep theo): nudgeModal = " + (w2.document.querySelector("#nudgeModal") ? w2.document.querySelector("#nudgeModal").style.display : "no-el") + " | curLesson.step = " + ev(w2, "curLesson && curLesson.step ? curLesson.step.id : 'null'"));
})();

// ---------- (2) mock IELTS mo lai ----------
console.log("\n=== SPOT2 thi thu IELTS mo lai ===");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  w.eval("state.mockTests = [{ milestone: '4.5', date: '2026-11-01', listen: 5, read: 5, write: 5, speak: 5, overall: 5 }]; saveState();");
  w.eval('openLesson({type: "mockTest", milestone: "4.5"});');
  w.eval("mockRun.stage = 'sheet'; mockRun.listen = {c: 20, n: 40}; mockRun.read = {c: 20, n: 40}; mockRun.write = {band: 5}; mockRun.speak = {band: 5}; mockRun.times = {listen: 0, read: 0, write: 0, speak: 0}; mockRun.guided = true; render();");
  console.log("mo lai mock da luu: mkSave = " + !!w.document.querySelector("#mkSave") + " | mkRetake = " + !!w.document.querySelector("#mkRetake") + " | mkRetakeSaved = " + !!w.document.querySelector("#mkRetakeSaved"));
  const rt = w.document.querySelector("#mkRetake");
  if (rt) rt.click();
  console.log("sau Thi lai: stage = " + ev(w, "mockRun ? mockRun.stage : 'null'"));
  w.eval("mockRun.stage = 'sheet'; mockRun.listen = {c: 30, n: 40}; mockRun.read = {c: 30, n: 40}; mockRun.write = {band: 6}; mockRun.speak = {band: 6}; mockRun.times = {listen: 0, read: 0, write: 0, speak: 0}; mockRun.guided = true; render();");
  console.log("bang moi sau thi lai: mkSave = " + !!w.document.querySelector("#mkSave"));
  const sv = w.document.querySelector("#mkSave");
  if (sv) sv.click();
  const mt = ev(w, "state.mockTests");
  console.log("sau Luu: mockTests len = " + (mt && mt.length) + " | overall = " + (mt && mt[0] && mt[0].overall));
})();

// ---------- (3) chip 80% TC/TP ----------
console.log("\n=== SPOT3 chip 80% TC/TP ===");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const tcLearn = ev(w, "TC_STAGES[0].steps.filter(function (id) { var m = tcStepMeta(id); return m && m.kind !== 'check' && m.kind !== 'mock'; })");
  const tcCheck = ev(w, "TC_STAGES[0].steps.filter(function (id) { var m = tcStepMeta(id); return m && m.kind === 'check'; })[0]");
  console.log("TC stage0: learn = " + (tcLearn && tcLearn.length) + " | check = " + tcCheck);
  w.eval("tcNorm(); state.tcDone = {}; saveState();");
  const half = tcLearn.slice(0, Math.floor(tcLearn.length / 2));
  w.eval("JSON.parse('" + JSON.stringify(half) + "').forEach(function (id) { state.tcDone[id] = true; }); saveState();");
  console.log("TC 50%: next = " + ev(w, "tcNextStep().id") + " (check=" + tcCheck + ")");
  const n80 = Math.ceil(tcLearn.length * 0.8);
  w.eval("JSON.parse('" + JSON.stringify(tcLearn.slice(0, n80)) + "').forEach(function (id) { state.tcDone[id] = true; }); saveState();");
  console.log("TC 80% (" + n80 + "/" + tcLearn.length + "): next = " + ev(w, "tcNextStep().id"));
  // nut kiem tra co bi khoa khong o 0%?
  w.eval("state.tcDone = {}; saveState(); go('roadmap');");
  const ckBtn = w.document.querySelector('button[data-tcstep="' + tcCheck + '"]');
  console.log("TC 0%: nut kiem tra disabled = " + (ckBtn ? ckBtn.disabled : "no-btn") + " | click mo duoc? (chi kiem tra thuoc tinh, khong khoa cung la dung)");
  const w2 = fresh();
  w2.eval('chooseLandingTrack("tp"); go("roadmap");');
  const tpLearn = ev(w2, "TP_STAGES[0].steps.filter(function (id) { var m = tpStepMeta(id); return m && m.kind !== 'check' && m.kind !== 'mock'; })");
  const tpCheck = ev(w2, "TP_STAGES[0].steps.filter(function (id) { var m = tpStepMeta(id); return m && m.kind === 'check'; })[0]");
  console.log("TP stage0: learn = " + (tpLearn && tpLearn.length) + " | check = " + tpCheck);
  w2.eval("tpNorm(); state.tpDone = {}; saveState();");
  w2.eval("JSON.parse('" + JSON.stringify(tpLearn.slice(0, 4)) + "').forEach(function (id) { state.tpDone[id] = true; }); saveState();");
  console.log("TP 4/5 (80%): next = " + ev(w2, "tpNextStep().id"));
})();

// ---------- (4) home ZH ----------
console.log("\n=== SPOT4 home ZH ===");
(function () {
  const w = fresh();
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 120, hard: {}, state: {}, lessons: {} }));
  w.eval("render();");
  w.eval('chooseLandingTrack("zh"); go("home");');
  const app = w.document.querySelector("#app");
  console.log("home ZH: tong nut = " + app.querySelectorAll("button").length + " | path-node = " + app.querySelectorAll(".path-node").length);
  console.log("zhHomePath: " + (w.document.querySelector("#zhHomePath") ? txt(w.document.querySelector("#zhHomePath")).slice(0, 200) : "KHONG CO"));
  console.log("btn-primary home ZH = " + JSON.stringify([...app.querySelectorAll("button.btn-primary")].map(b => txt(b).slice(0, 60))));
})();
console.log("\nDONE spotcheck");
