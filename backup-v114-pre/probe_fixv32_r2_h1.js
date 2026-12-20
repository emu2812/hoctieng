// VONG 2 - H1: kiem chung lai gram0 Chuong 1 EN dung dieu kien dot soi.
// (a) trang thai moi, bam gram0 -> hop thoai nhay coc? bam "Van hoc" -> mo bai?
// (b) chip "Tiep theo"/"Ban dang o day" o Chuong 1 co chi dung buoc tiep theo that?
// (c) sau khi xong classroom, gram0 thanh buoc tiep theo that -> bam mo thang?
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
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function ch1Chips(w) {
  const out = [];
  w.document.querySelectorAll('button.step-row[data-step]').forEach(function (b) {
    out.push(b.getAttribute("data-step") + " | status=" + b.getAttribute("data-status") + " | chip=" + (b.querySelector(".chip") ? txt(b.querySelector(".chip")) : "-"));
  });
  return out;
}
console.log("=== (a) trang thai moi, bam gram0 ===");
var w = fresh();
console.log("nextLearnStep = " + w.eval("nextLearnStep().id"));
var btn = w.document.querySelector('button.step-row[data-step="gram0"]');
console.log("gram0 button found = " + !!btn);
btn.click();
console.log("sau click: nudgeModal display = " + w.document.querySelector("#nudgeModal").style.display);
console.log("nudgeBox = " + txt(w.document.querySelector("#nudgeBox")).slice(0, 220));
console.log("curLesson sau click (chua xac nhan) = " + w.eval("curLesson ? 'SET' : 'null'"));
var go = w.document.querySelector("#nudgeGo");
console.log("nut 'Van hoc' found = " + !!go);
go.click();
console.log("sau 'Van hoc': curLesson = " + w.eval("curLesson ? JSON.stringify(curLesson).slice(0,120) : 'null'"));
console.log("app hien = " + txt(w.document.querySelector("#app")).slice(0, 110));
console.log("skipped = " + w.eval("JSON.stringify(state.skipped)"));
console.log("=== (b) chip o Chuong 1, trang thai moi ===");
w = fresh();
ch1Chips(w).forEach(function (l) { console.log("  " + l); });
console.log("so chip 'Tiep theo' trong Chuong 1 = " + w.eval("Array.from(document.querySelectorAll('button.step-row[data-step] .chip')).filter(function(c){return c.textContent.indexOf('Tiếp theo')>=0;}).length"));
console.log("=== (c) sau khi xong classroom, gram0 la buoc tiep theo that ===");
w.eval("finishStep('classroom'); go('roadmap');");
console.log("nextLearnStep = " + w.eval("nextLearnStep().id"));
ch1Chips(w).forEach(function (l) { console.log("  " + l); });
var btn2 = w.document.querySelector('button.step-row[data-step="gram0"]');
btn2.click();
console.log("sau click gram0 (la buoc tiep theo): nudgeModal = " + w.document.querySelector("#nudgeModal").style.display);
console.log("curLesson = " + w.eval("curLesson ? JSON.stringify(curLesson).slice(0,120) : 'null'"));
console.log("DONE H1");
