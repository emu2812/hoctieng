// Probe FIX-V32 batch1: H1 (chip Chuong 1), V5 (chip dai buoc EN), H2 (mock),
// H3 (chip 80% TC/TP), H4 (home ZH thu gon). Render that bang jsdom.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function seed(obj) { w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(obj)); }
function boot() { w.eval("render();"); }
let pass = 0, fail = 0;
function check(name, cond, extra) { console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? " | " + extra : "")); if (cond) pass++; else fail++; }

// ---------- H1 + V5: EN map, 0 tien trinh ----------
seed({ xp: 0, hard: {}, state: {}, lessons: {} });
boot();
w.eval('chooseLandingTrack("en"); go("roadmap");');
let ch1 = w.document.querySelector('[data-ch="1"]') || w.document.querySelector("#app");
let ch1Chips = [...w.document.querySelectorAll(".step-row .cl-flag")].map(e => txt(e));
console.log("EN map step-row chips: " + JSON.stringify(ch1Chips.slice(0, 20)));
check("H1: the Chuong 1 khong con chip 'Tiep theo'", !ch1Chips.includes("Tiếp theo"));
let rowChips = [...w.document.querySelectorAll('button.step-row[data-rstep] .cl-flag')].map(e => txt(e));
check("V5: dai buoc cac chuong khong con chip 'Tiep theo'", rowChips.length === 0, "count=" + rowChips.length);
let curRows = w.document.querySelectorAll("button.step-row.cur").length;
check("V5: van co hang buoc .cur danh dau (mui ten + nen vang)", curRows > 0, "cur=" + curRows);
// gram0 van mo duoc qua hop nhac (hoi quy N1)
let g0 = w.document.querySelector('button.step-row[data-step="gram0"]');
check("H1-regression: nut gram0 ton tai", !!g0);
if (g0) { g0.click(); }
let nm = w.document.querySelector("#nudgeModal");
check("H1-regression: bam gram0 mo hop nhac nhay coc", !!nm && nm.style.display === "flex", "display=" + (nm ? nm.style.display : "no-el"));
let goBtn = w.document.querySelector("#nudgeGo");
if (goBtn) goBtn.click();
check("H1-regression: bam 'Van hoc' mo bai gram0", !!w.eval("curLesson && curLesson.step && curLesson.step.id === 'gram0'"), "curLesson=" + w.eval("curLesson && curLesson.step ? curLesson.step.id : 'null'"));

// ---------- H2: mock IELTS ----------
w.eval('go("roadmap");');
w.eval("state.mockTests = [{ milestone: '4.5', date: '2026-11-01', listen: 5, read: 5, write: 5, speak: 5, overall: 5 }]; saveState();");
w.eval('openLesson({type: "mockTest", milestone: "4.5"});');
w.eval("mockRun.stage = 'sheet'; mockRun.listen = {c: 20, n: 40}; mockRun.read = {c: 20, n: 40}; mockRun.write = {band: 5}; mockRun.speak = {band: 5}; mockRun.times = {listen: 0, read: 0, write: 0, speak: 0}; mockRun.guided = true; render();");
let hasSave = !!w.document.querySelector("#mkSave");
let hasRetake = !!w.document.querySelector("#mkRetake");
console.log("stale sheet: mkSave=" + hasSave + " mkRetake=" + hasRetake);
check("H2: mo lai mock da luu -> an nut Luu", !hasSave);
check("H2: mo lai mock da luu -> co nut Thi lai", hasRetake);
let rt = w.document.querySelector("#mkRetake");
if (rt) rt.click();
check("H2: bam Thi lai -> ve hub (stage hub)", w.eval("mockRun && mockRun.stage === 'hub'"), "stage=" + w.eval("mockRun ? mockRun.stage : 'null'"));
// Thi lai xong -> nut Luu hien lai, bam Luu thi GHI DE chu khong push trung
w.eval("mockRun.stage = 'sheet'; mockRun.listen = {c: 30, n: 40}; mockRun.read = {c: 30, n: 40}; mockRun.write = {band: 6}; mockRun.speak = {band: 6}; mockRun.times = {listen: 0, read: 0, write: 0, speak: 0}; mockRun.guided = true; render();");
let hasSave2 = !!w.document.querySelector("#mkSave");
check("H2: sau thi lai, bang diem moi HIEN nut Luu", hasSave2);
let sv = w.document.querySelector("#mkSave");
if (sv) sv.click();
let mt = w.eval("state.mockTests");
check("H2: bam Luu sau thi lai khong tao trung (van 1 moc 4.5)", mt.length === 1 && mt[0].milestone === "4.5", "len=" + mt.length + " overall=" + (mt[0] && mt[0].overall));
// Nhanh sheet DA LUU co nut Thi lai
w.eval("render();");
let hasRetakeSaved = !!w.document.querySelector("#mkRetakeSaved");
check("H2: nhanh sheet da luu co nut Thi lai", hasRetakeSaved);

// ---------- H3: chip 80% TC/TP ----------
w.eval('chooseLandingTrack("tc"); go("roadmap");');
let tcLearn = w.eval("TC_STAGES[0].steps.filter(function (id) { var m = tcStepMeta(id); return m && m.kind !== 'check' && m.kind !== 'mock'; })");
let tcCheck = w.eval("TC_STAGES[0].steps.filter(function (id) { var m = tcStepMeta(id); return m && m.kind === 'check'; })[0]");
console.log("TC stage0 learn=" + tcLearn.length + " check=" + tcCheck);
w.eval("tcNorm(); state.tcDone = {}; saveState();");
w.eval("JSON.parse('" + JSON.stringify(tcLearn.slice(0, Math.floor(tcLearn.length / 2))) + "').forEach(function (id) { state.tcDone[id] = true; }); saveState();");
let nx50 = w.eval("tcNextStep()");
check("H3-TC: moi 50% buoc hoc -> Tiep theo van la buoc hoc (khong phai kiem tra)", !!nx50 && nx50.id !== tcCheck, "next=" + (nx50 && nx50.id));
let n80 = Math.ceil(tcLearn.length * 0.8);
w.eval("JSON.parse('" + JSON.stringify(tcLearn.slice(0, n80)) + "').forEach(function (id) { state.tcDone[id] = true; }); saveState();");
let nx80 = w.eval("tcNextStep()");
check("H3-TC: xong 80% buoc hoc -> Tiep theo chuyen sang kiem tra", !!nx80 && nx80.id === tcCheck, "next=" + (nx80 && nx80.id) + " (need " + n80 + "/" + tcLearn.length + ")");
w.eval("state.tcDone = {}; saveState();");
// TP Hangul: 4/5 = 80% -> chip chuyen sang kiem tra Hangul
w.eval('chooseLandingTrack("tp"); go("roadmap");');
let tpLearn = w.eval("TP_STAGES[0].steps.filter(function (id) { var m = tpStepMeta(id); return m && m.kind !== 'check' && m.kind !== 'mock'; })");
let tpCheck = w.eval("TP_STAGES[0].steps.filter(function (id) { var m = tpStepMeta(id); return m && m.kind === 'check'; })[0]");
console.log("TP stage0 learn=" + tpLearn.length + " check=" + tpCheck);
w.eval("tpNorm(); state.tpDone = {}; saveState();");
w.eval("JSON.parse('" + JSON.stringify(tpLearn.slice(0, 4)) + "').forEach(function (id) { state.tpDone[id] = true; }); saveState();");
let nxTp = w.eval("tpNextStep()");
check("H3-TP: Hangul 4/5 (80%) -> Tiep theo chuyen sang kiem tra", !!nxTp && nxTp.id === tpCheck, "next=" + (nxTp && nxTp.id));

// ---------- H4: home ZH thu gon ----------
seed({ xp: 120, hard: {}, state: {}, lessons: {} });
boot();
w.eval('chooseLandingTrack("zh"); go("home");');
let zhNodes = w.document.querySelectorAll("#zhHomePath .path-node").length;
let zhBtns = w.document.querySelectorAll("#app button").length;
let zhStageBtn = !!w.document.querySelector("#zhHomeStageBtn");
console.log("ZH home: path-nodes in #zhHomePath=" + zhNodes + " total buttons=" + zhBtns);
check("H4: home ZH khong con path-node trong the chang", zhNodes === 0);
check("H4: home ZH co nut Xem chang o Ban do", zhStageBtn);
check("H4: home ZH tong nut giam manh (<40, truoc 98)", zhBtns < 40, "total=" + zhBtns);
let zhs = w.document.querySelector("#zhHomeStageBtn");
if (zhs) zhs.click();
check("H4: bam nut chang -> sang Ban do ZH", txt(w.document.querySelector("#app")).indexOf("Bản đồ tiếng Trung") >= 0);

console.log("BATCH1: PASS=" + pass + " FAIL=" + fail);
