// SOI 02/11 - intro khi chua co state + vi tri strip path-node tren home EN.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function load(seedObj, callRender) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  if (seedObj) w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedObj));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  if (callRender) w.eval("render();");
  return w;
}
function txt(el) { return (el ? (el.textContent || "") : "").replace(/\s+/g, " ").trim(); }

console.log("===== LAN MOI HOAN TOAN (khong seed, co render) =====");
(function () {
  const w = load(null, true);
  const app = w.document.querySelector("#app");
  console.log("curTab = " + (() => { try { return w.eval("curTab"); } catch (e) { return "THROW"; } })());
  console.log("app h1/h2/h3: " + JSON.stringify([...app.querySelectorAll("h1,h2,h3")].map(h => txt(h).slice(0, 90))));
  console.log("app co '2812 la ban dong hanh': " + (txt(app).indexOf("2812 là bạn đồng hành") >= 0));
  console.log("app video/iframe/img/svg: " + app.querySelectorAll("video,iframe").length + "/" + app.querySelectorAll("img").length + "/" + app.querySelectorAll("svg").length);
  console.log("app van (2000 ky tu): " + txt(app).slice(0, 2000));
})();

console.log("\n===== HOME EN xp=120: strip path-node nam o card nao? =====");
(function () {
  const w = load({ xp: 120, hard: {}, state: {}, lessons: {} }, true);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) {}
  w.eval('try{state.track="en"; go("home");}catch(e){}');
  const app = w.document.querySelector("#app");
  const node0 = app.querySelector(".path-node");
  let container = node0;
  for (let i = 0; i < 6 && container; i++) {
    container = container.parentElement;
    if (!container) break;
    const h = container.querySelector("h1,h2,h3");
    console.log("  to tien " + i + ": <" + container.tagName.toLowerCase() + (container.className ? "." + container.className.split(" ").join(".") : "") + ">" + (h ? " tieu de=[" + txt(h).slice(0, 60) + "]" : "") + (container.id ? " #" + container.id : ""));
    if (container.tagName === "SECTION") break;
  }
  // VIEC HOM NAY co tren home EN khong?
  console.log("home EN co 'VIEC HOM NAY': " + (txt(app).indexOf("VIỆC HÔM NAY") >= 0));
  console.log("home EN co '1 viec hom nay': " + (txt(app).indexOf("1 việc hôm nay") >= 0));
})();
console.log("\nDONE intro3");
