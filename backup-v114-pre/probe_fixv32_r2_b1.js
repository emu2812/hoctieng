// VONG 2 - probe R2-B1: V6 (khung the tu TC/TP) + tim kiem bo tu EN + dedup moc TC/TP.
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
function firstVocab(w, openFn, eyebrow) {
  for (var i = 0; i < 40; i++) {
    var id = "v" + i;
    try { w.eval(openFn + '("' + id + '", "practice");'); } catch (e) {}
    if (txt(w.document.querySelector("#app")).indexOf(eyebrow) >= 0) return id;
  }
  return null;
}
console.log("=== V6 TC ===");
var w = fresh();
w.eval('chooseLandingTrack("tc");');
var tcId = firstVocab(w, "tcOpenStep", "TOEIC · TỪ VỰNG");
console.log("buoc tu TC dau tien mo duoc = " + tcId);
var appTxt = txt(w.document.querySelector("#app"));
console.log("cau dan tu nho = " + (appTxt.indexOf("Tự nhớ nghĩa của từng từ trước rồi bấm Hiện nghĩa để kiểm tra") >= 0));
var marks = w.document.querySelectorAll(".tcmark");
var boxes = w.document.querySelectorAll(".tcbox");
console.log("so nut Nhớ rồi = " + marks.length + " | so dong Nac nho = " + boxes.length);
console.log("nac dau = " + (boxes.length ? txt(boxes[0]) : "?"));
if (marks.length) {
  marks[0].click();
  console.log("sau 1 lan bam: " + txt(w.document.querySelectorAll(".tcbox")[0]) + " | state key = " + w.eval("JSON.stringify(state.tcCardBox)").slice(0, 80));
}
var skips = w.document.querySelectorAll(".tcskip");
if (skips.length) {
  var qb = skips[0].closest(".qblock");
  skips[0].click();
  console.log("bo qua the: qblock display = " + (qb ? qb.style.display : "?"));
}
console.log("hop soi guong TC co = " + !!w.document.getElementById("tcMirrorOpen"));
var mo = w.document.getElementById("tcMirrorOpen");
if (mo) {
  mo.click();
  console.log("bam Mo guong (jsdom khong camera): note = " + txt(w.document.getElementById("tcMirrorNote")).slice(0, 60));
}
var bb = w.document.getElementById("tcBackBtn");
if (bb) { bb.click(); console.log("bam Quay lai sau guong: khong loi, tab hien tai co nut Luyen tap = " + (txt(w.document.querySelector("#app")).indexOf("Luyện tập") >= 0)); }
console.log("=== V6 TP (sau khi xong Hangul) ===");
w = fresh();
w.eval('chooseLandingTrack("tp");');
["h0", "h1", "h2", "h3", "h4"].forEach(function (id) { w.eval('tpMarkDone("' + id + '");'); });
var tpId = firstVocab(w, "tpOpenStep", "TOPIK · TỪ VỰNG");
console.log("buoc tu TP dau tien mo duoc = " + tpId);
appTxt = txt(w.document.querySelector("#app"));
console.log("cau dan tu nho = " + (appTxt.indexOf("Tự nhớ nghĩa của từng từ trước rồi bấm Hiện nghĩa để kiểm tra") >= 0));
var tpMarks = w.document.querySelectorAll(".tpmark");
var tpBoxes = w.document.querySelectorAll(".tpbox");
console.log("so nut Nhớ rồi = " + tpMarks.length + " | so dong Nac nho = " + tpBoxes.length + " | nac dau = " + (tpBoxes.length ? txt(tpBoxes[0]) : "?"));
if (tpMarks.length) { tpMarks[0].click(); console.log("sau 1 lan bam: " + txt(w.document.querySelectorAll(".tpbox")[0])); }
console.log("hop soi guong TP co = " + !!w.document.getElementById("tpMirrorOpen"));
console.log("=== Tim kiem bo tu EN ===");
w = fresh();
w.eval('chooseLandingTrack("en"); go("practice");');
var inp = w.document.getElementById("enVocabSearch");
var grp = w.document.getElementById("enVocabGroups");
console.log("input co = " + !!inp + " | wrap co = " + !!grp);
var btns = grp ? grp.querySelectorAll("button[data-vocabset]") : [];
console.log("so nut bo tu trong wrap = " + btns.length);
if (inp && btns.length) {
  var sample = btns[0].textContent.trim().split(/\s+/).filter(function (x) { return x.length > 3; });
  var word = sample.length ? sample[0] : "lớp";
  inp.value = word;
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  var vis = 0, hid = 0;
  grp.querySelectorAll("button[data-vocabset]").forEach(function (b) { if (b.style.display === "none") hid++; else vis++; });
  console.log("tim '" + word + "': hien = " + vis + " | an = " + hid);
  inp.value = "";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  var vis2 = 0;
  grp.querySelectorAll("button[data-vocabset]").forEach(function (b) { if (b.style.display !== "none") vis2++; });
  console.log("xoa tu khoa: hien lai = " + vis2 + " / " + btns.length);
}
console.log("=== Dedup moc TC/TP ===");
w = fresh();
console.log("helper: " + w.eval('dedupTcTpMockTests([{at:100,l:20,r:20,est:500},{at:100,l:20,r:20,est:500},{at:101,l:20,r:20,est:500},{at:102,l:10,r:10,est:400,milestone:"tc-mock-200"},{at:102,l:10,r:10,est:400,milestone:"tc-mock-200"},{at:103,l:10,r:10,est:400,milestone:"tc-mock-200"}]).length') + " (mong 4)");
console.log("ban ghi khong at giu het: " + w.eval('dedupTcTpMockTests([{l:1,r:2,est:3},{l:1,r:2,est:3}]).length') + " (mong 2)");
console.log("tcNorm dedup: " + w.eval('state.tcMockTests=[{at:5,l:1,r:1,est:100},{at:5,l:1,r:1,est:100}]; tcNorm(); state.tcMockTests.length') + " (mong 1)");
console.log("tpNorm dedup: " + w.eval('state.tpMockTests=[{at:6,l:1,r:1,est:100,level:"I"},{at:6,l:1,r:1,est:100,level:"I"}]; tpNorm(); state.tpMockTests.length') + " (mong 1)");
console.log("tcCardBox khoi tao: " + w.eval('JSON.stringify(state.tcCardBox)') + " | tpCardBox: " + w.eval('JSON.stringify(state.tpCardBox)'));
