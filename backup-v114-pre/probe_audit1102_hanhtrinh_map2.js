// SOI 02/11 - map follow-up: 80% contexts, khoa chang TC/TP, Ban dang o day, ch0 EN.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh(seedObj) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedObj || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }
function ev(w, code) { try { return w.eval(code); } catch (e) { return "THROW:" + e.message; } }

console.log("===== EN map: moi cau chua '80%' =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  const t = txt(w.document.querySelector("#app"));
  const re = /[^.]{0,60}80%[^.]{0,60}/g;
  const ms = t.match(re) || [];
  console.log("so cau chua 80%: " + ms.length);
  ms.forEach((m, i) => console.log("  [" + i + "] ..." + m + "..."));
})();

console.log("\n===== EN map: 'Ban dang o day' + .cur =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  let app = w.document.querySelector("#app");
  console.log("fresh: 'Ban dang o day' = " + (txt(app).match(/Bạn đang ở đây/g) || []).length + " | .cur rows = " + app.querySelectorAll("button.step-row.cur").length);
  console.log("  cac hang .cur (buoc + chuong):");
  [...app.querySelectorAll("button.step-row.cur")].slice(0, 16).forEach(b => console.log("    - " + b.getAttribute("data-step") + " :: " + txt(b).slice(0, 70)));
  w.eval("finishStep('classroom'); go('roadmap');");
  app = w.document.querySelector("#app");
  console.log("sau xong classroom: 'Ban dang o day' = " + (txt(app).match(/Bạn đang ở đây/g) || []).length);
  [...app.querySelectorAll("button.step-row.cur")].slice(0, 16).forEach(b => console.log("    - " + b.getAttribute("data-step") + " :: " + txt(b).slice(0, 70)));
})();

console.log("\n===== EN map: the Chuong Band 0 day du =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); go("roadmap");');
  const app = w.document.querySelector("#app");
  const ch0 = app.querySelectorAll(".chapter-row")[0];
  console.log("ch0 full (900 ky tu): " + txt(ch0).slice(0, 900));
  console.log("ch0 co 'classroom'/'gram0'/'listen0'/'pron1': " + ["classroom", "gram0", "listen0", "pron1"].map(s => s + "=" + (txt(ch0).indexOf(s) >= 0)).join(" "));
  const t = txt(app);
  console.log("map co 'Chu de 1'/'Chuong 1' rieng: " + (t.indexOf("Chương 1:") >= 0) + " | co '7 buoc mo dau'=" + (t.indexOf("7 bước") >= 0));
})();

console.log("\n===== TC map: bam buoc chang 600 (Chua mo) =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const app = w.document.querySelector("#app");
  const btns = [...app.querySelectorAll("button")];
  const locked = btns.find(b => txt(b).indexOf("🔒") >= 0);
  console.log("nut khoa dau: " + (locked ? txt(locked).slice(0, 80) + " | data-tcstep=" + locked.getAttribute("data-tcstep") : "KHONG CO"));
  if (locked) {
    locked.click();
    console.log("sau click: curLesson = " + ev(w, "curLesson ? 'SET:' + (curLesson.type || '') : 'null'") + " | nudgeModal = " + (w.document.querySelector("#nudgeModal") ? w.document.querySelector("#nudgeModal").style.display : "no-el") + " | app doi = " + txt(w.document.querySelector("#app")).slice(0, 100));
  }
  // thu nut kiem tra chang 600
  const w2 = fresh();
  w2.eval('chooseLandingTrack("tc"); go("roadmap");');
  const ck = [...w2.document.querySelectorAll("button")].find(b => txt(b).indexOf("Kiểm tra cuối chặng 600") >= 0);
  console.log("nut KT 600: " + (ck ? txt(ck).slice(0, 60) + " disabled=" + ck.disabled : "KHONG CO"));
  if (ck) { ck.click(); console.log("sau click KT600: curLesson = " + ev(w2, "curLesson ? 'SET' : 'null'") + " | app dau = " + txt(w2.document.querySelector("#app")).slice(0, 120)); }
})();

console.log("\n===== TP map: bam buoc Cap 1 khi Hangul chua xong =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tp"); go("roadmap");');
  const v0 = w.document.querySelector('button[data-tpstep="v0"]');
  console.log("nut v0 (Cap 1): " + (v0 ? txt(v0).slice(0, 70) + " disabled=" + v0.disabled : "KHONG CO"));
  if (v0) { v0.click(); console.log("sau click v0: curLesson = " + ev(w, "curLesson ? 'SET' : 'null'") + " | nudgeModal = " + (w.document.querySelector("#nudgeModal") ? w.document.querySelector("#nudgeModal").style.display : "no-el")); }
})();
console.log("\nDONE map2");
