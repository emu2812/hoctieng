// SOI 02/11 - hub thi thu EN day du + nut thi thu TP tren map.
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

console.log("===== EN mock hub FULL =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("en"); openLesson({type: "mockTest", milestone: "4.5"});');
  const t = txt(w.document.querySelector("#app"));
  console.log("co 'tham khao': " + (t.indexOf("tham khảo") >= 0));
  console.log("co 'dong ho': " + (t.indexOf("đồng hồ") >= 0));
  (t.match(/.{0,50}đồng hồ.{0,60}/g) || []).forEach(m => console.log("  ... " + m + " ..."));
  (t.match(/.{0,40}tham khảo.{0,40}/g) || []).forEach(m => console.log("  TK ... " + m + " ..."));
  console.log("co 'Band uoc luong': " + (t.indexOf("Band ước lượng") >= 0));
  console.log("co '30 phut'/'60 phut'/'14 phut': " + ["30 phút", "60 phút", "14 phút"].map(s => s + "=" + (t.indexOf(s) >= 0)).join(" "));
  console.log("hub text (2500-4500): " + t.slice(2500, 4500));
})();

console.log("\n===== TP map: nut Thi thu =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tp"); go("roadmap");');
  const app = w.document.querySelector("#app");
  [...app.querySelectorAll("button")].filter(b => /Thi thử/.test(txt(b))).forEach(b => console.log("  - " + txt(b).slice(0, 90)));
  const t = txt(app);
  console.log("map TP co '70 cau'=" + (t.indexOf("70 câu") >= 0) + " | co '70/70'=" + (t.indexOf("70/70") >= 0) + " | co '104'=" + (t.indexOf("104") >= 0));
})();

console.log("\n===== TC map: nut Thi thu =====");
(function () {
  const w = fresh();
  w.eval('chooseLandingTrack("tc"); go("roadmap");');
  const app = w.document.querySelector("#app");
  [...app.querySelectorAll("button")].filter(b => /Thi thử/.test(txt(b))).forEach(b => console.log("  - " + txt(b).slice(0, 90)));
})();
console.log("\nDONE mockhub");
