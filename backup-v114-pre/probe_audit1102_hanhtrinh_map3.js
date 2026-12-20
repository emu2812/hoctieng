// SOI 02/11 - noi dung hop khoa chang TC/TP (READ-ONLY).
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

console.log("===== TC: hop khi bam buoc chang 600 (khoa) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const btn = [...w.document.querySelectorAll("button")].find(b => txt(b).indexOf("🔒") >= 0);
  console.log("nut: " + (btn ? txt(btn).slice(0, 70) : "KHONG CO"));
  if (btn) btn.click();
  console.log("nudgeBox: " + txt(w.document.querySelector("#nudgeBox")).slice(0, 400));
  console.log("cac nut trong hop: " + JSON.stringify([...w.document.querySelectorAll("#nudgeModal button")].map(b => txt(b).slice(0, 50))));
})();
console.log("\n===== TP: hop khi bam v0 Cap 1 (khoa vi Hangul chua xong) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tp"); go("roadmap");');
  const btn = w.document.querySelector('button[data-tpstep="v0"]');
  if (btn) btn.click();
  console.log("nudgeBox: " + txt(w.document.querySelector("#nudgeBox")).slice(0, 400));
  console.log("cac nut trong hop: " + JSON.stringify([...w.document.querySelectorAll("#nudgeModal button")].map(b => txt(b).slice(0, 50))));
})();
console.log("\n===== TC: hop khi bam KT chang 600 (khoa) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const ck = [...w.document.querySelectorAll("button")].find(b => txt(b).indexOf("Kiểm tra cuối chặng 600") >= 0);
  if (ck) ck.click();
  console.log("nudgeBox: " + txt(w.document.querySelector("#nudgeBox")).slice(0, 400));
})();
console.log("\nDONE map3");
