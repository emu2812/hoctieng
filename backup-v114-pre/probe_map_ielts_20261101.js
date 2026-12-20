// Probe chi doc (scratch): lay cau truc render that cua Ban do IELTS
// (de lam chuan) va Ban do TOEIC (de doi chieu). Khong sua file web.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_map_ielts_20261101.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function clean(el) { return el ? el.outerHTML.replace(/\s+/g, " ").slice(0, 900) : "(khong co)"; }
let w = loadWindow();
w.eval('go("roadmap");');
let app = w.document.querySelector("#app");
let chaps = app.querySelectorAll("section.chapter-row");
console.log("IELTS: so chapter-row =", chaps.length);
if (chaps[1]) {
  console.log("--- IELTS chapter-row thu 2 (mo dau) ---");
  console.log(clean(chaps[1]).slice(0, 600));
  let rows = chaps[1].querySelectorAll(".step-row");
  console.log("so step-row trong chapter:", rows.length);
  if (rows[0]) console.log("step-row mau:", clean(rows[0]));
  let sum = chaps[1].querySelector("details.ch-steps summary");
  console.log("summary cac buoc:", sum ? sum.textContent.trim() : "(khong)");
}
let w2 = loadWindow();
w2.eval('state.track = "tc"; go("roadmap");');
let app2 = w2.document.querySelector("#app");
let secs = app2.querySelectorAll("section.card");
console.log("\nTOEIC: so section.card =", secs.length);
if (secs[1]) {
  console.log("--- TOEIC stage section mau ---");
  console.log(clean(secs[1]).slice(0, 700));
}
