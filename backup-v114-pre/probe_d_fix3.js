// PROBE dot soi D - phan 3: phan con thieu cua P2 + C2 dung luong (thoat bai roi moi mo tab)
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => { var m = e.message || ""; if (m.indexOf("getContext") < 0) console.log("JSDOM_ERROR: " + m); });
function fresh() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n;globalThis.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  w.eval("render();");
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }

// TP home + practice
var w = fresh();
w.eval('chooseLandingTrack("tp"); go("home");');
var tpHome = txt(w.document.querySelector("#app"));
console.log("TP home 'Chưa mở' = " + ((tpHome.match(/Chưa mở/g) || []).length) + " | 'Đã mở' = " + ((tpHome.match(/Đã mở/g) || []).length));
w.eval('go("practice");');
var tpPr = txt(w.document.querySelector("#app"));
var iNext = tpPr.indexOf("TIẾP THEO NÊN LUYỆN");
var iEnt = tpPr.indexOf("Video — xem cho vui");
console.log("TP practice: TIEP THEO idx=" + iNext + " | giai tri idx=" + iEnt + " | tong=" + tpPr.length + " | giai tri o cuoi (>80%) = " + (iEnt > tpPr.length * 0.8));

// EN practice Thi summaries
w = fresh();
w.eval('chooseLandingTrack("en"); go("practice");');
var sums = [...w.document.querySelectorAll("#app summary")].map(function (s) { return txt(s); }).filter(function (t) { return /Thi/i.test(t); });
console.log("EN practice summaries co 'Thi':");
sums.forEach(function (s) { console.log("  " + s.slice(0, 130)); });

// TC title
w = fresh();
w.eval('chooseLandingTrack("tc");');
console.log("TC document.title = " + w.document.title);
console.log("TC header h1/h2 text = " + JSON.stringify(txt(w.document.querySelector("header") || w.document.body).slice(0, 120)));

// C2 dung luong: sai quiz -> thoat bai -> mo tab On tap + Cua toi
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"entryCheck", part:"zero"});');
var zq = w.eval('__CONTENT.zeroTest[0]');
var zopts = w.document.querySelectorAll("#quizBox .q-opt");
var zwrong = (zq.a + 1) % zopts.length;
if (zopts[zwrong]) zopts[zwrong].click();
console.log("C2: hard keys = " + w.eval('JSON.stringify(Object.keys(state.hard))') + " | cau sai = " + zq.q);
var bb = w.document.getElementById("btnBack");
if (bb) bb.click();
console.log("C2: sau Quay lai, curLesson null = " + w.eval('curLesson === null'));
w.eval('go("review");');
var revTxt = txt(w.document.querySelector("#app"));
console.log("C2 review: co 'Sổ lỗi sai' = " + (revTxt.indexOf("Sổ lỗi sai") >= 0) + " | co cau sai = " + (revTxt.indexOf(zq.q) >= 0));
console.log("C2 review summaries = " + [...w.document.querySelectorAll("#app summary")].map(function (s) { return txt(s); }).join(" || ").slice(0, 500));
console.log("C2 review buttons = " + [...w.document.querySelectorAll("#app button")].map(function (b) { return txt(b); }).join(" || ").slice(0, 500));
w.eval('go("mine");');
var mineTxt = txt(w.document.querySelector("#app"));
console.log("C2 mine: co 'Mục khó chưa xong: 1' = " + (mineTxt.indexOf("Mục khó chưa xong: 1") >= 0));
console.log("C2 mine buttons kho/loi/on = " + [...w.document.querySelectorAll("#app button")].map(function (b) { return txt(b); }).filter(function (t) { return /khó|lỗi|Ôn|sổ/i.test(t); }).join(" || "));
// TC listen/gram branch: dump day du hon
w = fresh();
w.eval('chooseLandingTrack("tc"); tcOpenStep("l0", "practice");');
var tcL = w.document.querySelector("#app");
console.log("TC listen l0 buttons = " + [...tcL.querySelectorAll("button")].map(function (b) { return (b.id ? "#" + b.id : "") + ":" + txt(b); }).join(" || "));
console.log("TC listen l0 co dap an text (vi du dap an dau tien) = " + JSON.stringify(txt(tcL).slice(0, 500)));
w.eval('tcOpenStep("g0", "practice");');
var tcG = w.document.querySelector("#app");
console.log("TC gram g0 buttons = " + [...tcG.querySelectorAll("button")].map(function (b) { return (b.id ? "#" + b.id : "") + ":" + txt(b); }).join(" || ").slice(0, 600));
console.log("TC gram g0 text dau = " + JSON.stringify(txt(tcG).slice(0, 400)));
console.log("DONE-P3");
setTimeout(function () { process.exit(0); }, 500);
