// PROBE dot soi D (02/11) - phan 2: TC/TP/ZH/game/mock/Hangul/zhPh/C2/C3/C4/D8-D18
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
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n;globalThis.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  w.eval("render();");
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function firstStep(w, metaFn, kind) {
  return w.eval('var out=null; (typeof ' + metaFn + '==="function" ? null : null); out;');
}

// ---------- TP home Chua mo (D17) + C3 TP vocab ----------
var w = fresh();
w.eval('chooseLandingTrack("tp"); go("home");');
var tpHome = txt(w.document.querySelector("#app"));
console.log("== D17/C3 TP ==");
console.log("TP home so 'Chưa mở' = " + ((tpHome.match(/Chưa mở/g) || []).length));
console.log("TP home so 'Đã mở' = " + ((tpHome.match(/Đã mở/g) || []).length));
var tpVocabId = w.eval('var id=null; TP_STAGES.forEach(function(s){ (s.steps||[]).forEach(function(x){ if(!id && tpStepMeta(x) && tpStepMeta(x).kind==="vocab") id=x; }); }); id');
console.log("TP buoc vocab dau tien = " + tpVocabId);
if (tpVocabId) { w.eval('tpOpenStep("' + tpVocabId + '", "home");'); console.log("mo TP vocab -> app co 'TỪ VỰNG' = " + (txt(w.document.querySelector("#app")).indexOf("TỪ VỰNG") >= 0) + " | co nut 'Đã hiểu' don doc = " + (txt(w.document.querySelector("#app")).indexOf("Đã hiểu") >= 0)); }

// ---------- D18 TP practice vi tri giai tri ----------
w = fresh();
w.eval('chooseLandingTrack("tp"); go("practice");');
var tpPr = txt(w.document.querySelector("#app"));
var iNext = tpPr.indexOf("TIẾP THEO NÊN LUYỆN");
var iEnt = tpPr.indexOf("Video — xem cho vui");
console.log("== D18 TP practice ==");
console.log("vi tri 'TIEP THEO' = " + iNext + " | vi tri 'Video — xem cho vui' = " + iEnt + " | tong do dai = " + tpPr.length + " | giai tri o cuoi = " + (iEnt > tpPr.length * 0.8));

// ---------- D13 EN practice nhom Thi ----------
w = fresh();
w.eval('chooseLandingTrack("en"); go("practice");');
var sums = [...w.document.querySelectorAll("#app summary")].map(function (s) { return txt(s); }).filter(function (t) { return /Thi/i.test(t); });
console.log("== D13 EN practice summaries co 'Thi' ==");
sums.forEach(function (s) { console.log("  " + s.slice(0, 120)); });

// ---------- D9a/D9b/D9c/D9e/C4 TC ----------
w = fresh();
w.eval('chooseLandingTrack("tc");');
console.log("== TC ==");
console.log("document.title sau chon TC = " + w.document.title);
w.eval('go("practice");');
var tcPrBtns = [...w.document.querySelectorAll("#app button")].map(function (b) { return { t: txt(b), d: !!b.disabled }; }).filter(function (x) { return /Nói|Viết/.test(x.t); });
console.log("nut Noi/Viet o TC practice = " + JSON.stringify(tcPrBtns.slice(0, 10)));
var tcVocabId = w.eval('var id=null; TC_STAGES.forEach(function(s){ (s.steps||[]).forEach(function(x){ if(!id && tcStepMeta(x) && tcStepMeta(x).kind==="vocab") id=x; }); }); id');
var tcGramId = w.eval('var id=null; TC_STAGES.forEach(function(s){ (s.steps||[]).forEach(function(x){ if(!id && tcStepMeta(x) && tcStepMeta(x).kind==="gram") id=x; }); }); id');
var tcListenId = w.eval('var id=null; TC_STAGES.forEach(function(s){ (s.steps||[]).forEach(function(x){ if(!id && tcStepMeta(x) && tcStepMeta(x).kind==="listen") id=x; }); }); id');
console.log("TC ids: vocab=" + tcVocabId + " gram=" + tcGramId + " listen=" + tcListenId);
if (tcVocabId) {
  w.eval('tcOpenStep("' + tcVocabId + '", "practice");');
  var tcV = txt(w.document.querySelector("#app"));
  console.log("TC vocab: so the (qblock) = " + w.document.querySelectorAll("#app .qblock").length + " | so nut 'Hiện nghĩa' = " + [...w.document.querySelectorAll("#app .tcshow")].length);
  var sh = w.document.querySelector("#app .tcshow");
  if (sh) { sh.click(); console.log("sau bam Hien nghia: text nut = '" + txt(sh) + "' (mong doi thanh An nghia neu da sua)"); }
}
if (tcGramId) {
  w.eval('tcOpenStep("' + tcGramId + '", "practice");');
  var tcG = txt(w.document.querySelector("#app"));
  console.log("TC gram: co 'Lý thuyết' = " + (tcG.indexOf("Lý thuyết") >= 0) + " | so cau hoi hien (nut dap an?) = " + w.document.querySelectorAll("#app button[data-tcq], #app .q-opt").length + " | doan dau = " + JSON.stringify(tcG.slice(0, 200)));
}
if (tcListenId) {
  w.eval('tcOpenStep("' + tcListenId + '", "practice");');
  var tcL = txt(w.document.querySelector("#app"));
  console.log("TC listen: co nut Nghe = " + (tcL.indexOf("Nghe") >= 0) + " | dap an hien dang text? doan = " + JSON.stringify(tcL.slice(0, 300)));
  console.log("TC listen: so button trong app = " + w.document.querySelectorAll("#app button").length + " | ids = " + [...w.document.querySelectorAll("#app button")].map(function (b) { return b.id; }).filter(Boolean).join(","));
}

// ---------- D8 Hangul ----------
w = fresh();
w.eval('chooseLandingTrack("tp");');
var hgId = w.eval('var id=null; TP_STAGES.forEach(function(s){ (s.steps||[]).forEach(function(x){ if(!id) { var mm=tpStepMeta(x); if(mm && (mm.kind==="hangul"||/hangul/i.test(mm.title||""))) id=x; } }); }); id');
console.log("== D8 Hangul step = " + hgId + " ==");
if (hgId) {
  w.eval('tpOpenStep("' + hgId + '", "practice");');
  var hgHtml = w.document.querySelector("#app").innerHTML;
  var hgTxt = txt(w.document.querySelector("#app"));
  console.log("co nut 'Hiện cách đọc' = " + (hgTxt.indexOf("Hiện cách đọc") >= 0));
  console.log("phien am Latinh hien ngay (vd doan dau 400 ky tu) = " + JSON.stringify(hgTxt.slice(0, 400)));
  var fin = w.document.getElementById("tpFinishBtn");
  console.log("nut Da hoc xong: co = " + !!fin + " | disabled = " + (fin ? !!fin.disabled : "n/a"));
}

// ---------- D15 zhPh videos ----------
w = fresh();
w.eval('chooseLandingTrack("zh"); openLesson({type:"zhPh", idx:0});');
console.log("== D15 zhPh idx0 ==");
console.log("so iframe video = " + w.document.querySelectorAll("#app iframe").length);
console.log("so details 'Xem thêm' = " + [...w.document.querySelectorAll("#app details summary")].map(function (s) { return txt(s); }).join(" | ").slice(0, 300));

// ---------- D16 ZH card pha ----------
w = fresh();
w.eval('chooseLandingTrack("zh"); openLesson({type:"zhVocab", setKey:"zh:0"});');
var zhTxt = txt(w.document.querySelector("#app"));
console.log("== D16 ZH card ==");
console.log("co 'Pha:' = " + (zhTxt.indexOf("Pha:") >= 0) + " | doan Pha = " + JSON.stringify(zhTxt.slice(zhTxt.indexOf("Pha:"), zhTxt.indexOf("Pha:") + 120)));
console.log("cac nut ZH card = " + [...w.document.querySelectorAll("#app button")].map(function (b) { return txt(b); }).join(" || ").slice(0, 500));

// ---------- D10 game ----------
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"game", gameId:"platform"});');
console.log("== D10 game platform ==");
console.log("canvas co = " + !!w.document.getElementById("pfCanvas") + " | tabindex = " + (w.document.getElementById("pfCanvas") ? w.document.getElementById("pfCanvas").getAttribute("tabindex") : "n/a"));
var startBtn = [...w.document.querySelectorAll("#app button")].find(function (b) { return /Bắt đầu chơi/.test(txt(b)); });
console.log("nut Bat dau choi co = " + !!startBtn + (startBtn ? " id=" + startBtn.id : ""));
if (startBtn) { startBtn.click(); console.log("sau bam Bat dau: activeElement id = " + (w.document.activeElement ? w.document.activeElement.id : "null")); }

// ---------- D12 mock position ----------
w = fresh();
w.eval('chooseLandingTrack("en"); go("practice");');
var mockVals = [...w.document.querySelectorAll("[data-mocktest]")].map(function (b) { return b.dataset.mocktest; });
console.log("== D12 mock ==");
console.log("data-mocktest values = " + JSON.stringify(mockVals.slice(0, 8)));
if (mockVals.length) {
  w.eval('openLesson({type:"mockTest", milestone:"' + mockVals[0] + '"});');
  console.log("mock milestone=" + mockVals[0] + " -> u7PositionText = " + JSON.stringify(w.eval('u7PositionText()')));
}

// ---------- C2: quiz sai -> review tab + mine ----------
w = fresh();
w.eval('chooseLandingTrack("en"); openLesson({type:"entryCheck", part:"zero"});');
var zq = w.eval('__CONTENT.zeroTest[0]');
var zopts = w.document.querySelectorAll("#quizBox .q-opt");
var zwrong = (zq.a + 1) % zopts.length;
if (zopts[zwrong]) zopts[zwrong].click();
console.log("== C2 quiz sai -> review/mine ==");
console.log("hard keys sau cau sai = " + w.eval('JSON.stringify(Object.keys(state.hard))'));
w.eval('go("review");');
var revTxt = txt(w.document.querySelector("#app"));
console.log("review tab co 'Sổ lỗi sai' = " + (revTxt.indexOf("Sổ lỗi sai") >= 0) + " | co cau hoi sai = " + (revTxt.indexOf(zq.q) >= 0));
console.log("review tab summaries = " + [...w.document.querySelectorAll("#app summary")].map(function (s) { return txt(s); }).join(" || ").slice(0, 400));
w.eval('go("mine");');
var mineBtns = [...w.document.querySelectorAll("#app button")].map(function (b) { return txt(b); }).filter(function (t) { return /khó|lỗi|Ôn tập/i.test(t); });
console.log("mine buttons kho/loi = " + JSON.stringify(mineBtns));
console.log("DONE-P2");
setTimeout(function () { process.exit(0); }, 500);
