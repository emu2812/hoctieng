// VONG 2 - probe R2-A: V1 (nhay coc TC/TP), V2 (mau so), V3 (muc tieu ZH), V4 (thu gon ZH).
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh(stateObj) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(stateObj || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.eval("render();");
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function inClosedDetails(el) {
  var p = el.parentElement;
  while (p) { if (p.tagName === "DETAILS" && !p.hasAttribute("open")) return true; p = p.parentElement; }
  return false;
}
console.log("=== V1 TC: mo buoc nhay coc v9 khi chua hoc gi ===");
var w = fresh();
w.eval('chooseLandingTrack("tc");');
console.log("tcNextStep = " + w.eval("tcNextStep().id"));
w.eval('tcOpenStep("v9", "roadmap");');
var appTxt = txt(w.document.querySelector("#app"));
console.log("banner nhay coc co hien = " + (appTxt.indexOf("Bạn đang học trước bước gợi ý") >= 0));
console.log("banner dung cau = " + (appTxt.indexOf("cứ học thoải mái, bước chưa học sẽ gom vào \"Đã bỏ qua\" ở Bản đồ") >= 0));
console.log("tcSkipped = " + w.eval("JSON.stringify(state.tcSkipped)"));
w.eval('go("roadmap");');
var mapTxt = txt(w.document.querySelector("#app"));
console.log("map co khoi 'Đã bỏ qua' = " + (mapTxt.indexOf("Đã bỏ qua") >= 0));
w.eval('tcMarkDone("v0"); go("roadmap");');
console.log("sau khi xong v0, tcSkipped = " + w.eval("JSON.stringify(state.tcSkipped)"));
console.log("=== V1 TC: mo dung buoc tiep theo thi KHONG banner ===");
w = fresh();
w.eval('chooseLandingTrack("tc"); tcOpenStep("v0", "roadmap");');
console.log("mo v0: banner = " + (txt(w.document.querySelector("#app")).indexOf("Bạn đang học trước bước gợi ý") >= 0) + " | skipped = " + w.eval("JSON.stringify(state.tcSkipped)"));
console.log("=== V1 TP: mo v1 sau khi xong Hangul (v1 mo, khong phai buoc tiep theo) ===");
w = fresh();
w.eval('chooseLandingTrack("tp");');
["h0", "h1", "h2", "h3", "h4"].forEach(function (id) { w.eval('tpMarkDone("' + id + '");'); });
console.log("tpNextStep sau Hangul = " + w.eval("tpNextStep().id"));
w.eval('tpOpenStep("v1", "roadmap");');
console.log("banner = " + (txt(w.document.querySelector("#app")).indexOf("Bạn đang học trước bước gợi ý") >= 0));
console.log("tpSkipped = " + w.eval("JSON.stringify(state.tpSkipped)"));
console.log("=== V2 TC card ===");
w = fresh();
w.eval('chooseLandingTrack("tc"); go("roadmap");');
var tcMap = txt(w.document.querySelector("#app"));
console.log("chip 450 = " + (tcMap.indexOf("Đã mở · 0/132 bước học") >= 0));
console.log("details 450 = " + (tcMap.indexOf("Các bước học (132) — đã xong 0/132 bước học") >= 0));
console.log("khong con chip cu 0/133 = " + (tcMap.indexOf("0/133") < 0));
console.log("=== V2+V3+V4 ZH map (trang thai moi) ===");
w = fresh();
w.eval('chooseLandingTrack("zh"); go("roadmap");');
var zhMap = txt(w.document.querySelector("#app"));
console.log("vi tri ZH co 'bước học' = " + (zhMap.indexOf("bước học đã xong") >= 0));
console.log("banner ch1 dem buoc hoc = " + (zhMap.indexOf("Đã xong 0/73 bước học") >= 0));
console.log("banner ch1 khong dem bo 0/18 = " + (zhMap.indexOf("Đã xong 0/18") < 0));
console.log("Pinyin rieng = " + (zhMap.indexOf("Pinyin 0/") >= 0));
console.log("so khoi 'Mục tiêu:' = " + (zhMap.match(/Mục tiêu:/g) || []).length);
console.log("so khoi 'Học xong làm được' = " + (zhMap.match(/Học xong làm được/g) || []).length);
var nodes = Array.from(w.document.querySelectorAll("button.path-node"));
var visNodes = nodes.filter(function (b) { return !inClosedDetails(b); });
console.log("tong path-node = " + nodes.length + " | hien ngay (ngoai details dong) = " + visNodes.length);
var ch1seq = w.document.querySelectorAll("#zhHomePath, .path-v");
var dts = Array.from(w.document.querySelectorAll("details")).filter(function (d) { return txt(d.querySelector("summary")).indexOf("Các bước học") >= 0; });
console.log("so details 'Các bước học' (chang thu gon) = " + dts.length);
console.log("=== V4 don vi: zhStageMapBlock collapsed true/false ===");
w.eval('var bT = zhStageMapBlock(ZH_STAGES[1], true, true); var bF = zhStageMapBlock(ZH_STAGES[1], true, false);');
console.log("collapsed=true co details boc = " + (w.eval("bT.indexOf('<details><summary><b>Các bước học')") >= 0));
console.log("collapsed=false khong co details boc = " + (w.eval("bF.indexOf('<details><summary><b>Các bước học')") < 0));
console.log("DONE R2-A");
