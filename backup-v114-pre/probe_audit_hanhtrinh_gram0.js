// Audit: stepById('gram0') tra ve gi? openStep co mo? (READ-ONLY).
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
w.eval("render();");
w.eval('chooseLandingTrack("en"); go("roadmap");');
["gram0", "gram1", "gram2", "classroom", "pron1"].forEach(function (id) {
  try {
    const s = w.eval("stepById('" + id + "')");
    console.log(id + " => " + (s ? JSON.stringify(s).slice(0, 200) : "UNDEFINED"));
  } catch (e) { console.log(id + " THROW: " + e.message); }
});
console.log("--- goi truc tiep openStep(stepById('gram0')):");
try {
  w.eval("openStep(stepById('gram0'));");
  console.log("sau openStep gram0: " + txt(w.document.querySelector("#app")).slice(0, 200));
} catch (e) { console.log("openStep gram0 THROW: " + e.message); }
console.log("--- goi truc tiep openStep(stepById('gram1')):");
try {
  w.eval("go('roadmap'); openStep(stepById('gram1'));");
  console.log("sau openStep gram1: " + txt(w.document.querySelector("#app")).slice(0, 200));
} catch (e) { console.log("openStep gram1 THROW: " + e.message); }
console.log("DONE gram0");
