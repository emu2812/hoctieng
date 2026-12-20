// Debug: cach chon track de render Ban do (READ-ONLY).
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
  try { w.eval("render();"); } catch (e) { console.log("render throw: " + e.message); }
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }

// 1. Cac nut tren intro
(function () {
  const w = loadWindow();
  const app = w.document.querySelector("#app");
  console.log("--- intro buttons (id/class/text):");
  app.querySelectorAll("button").forEach(b => console.log("  id=" + (b.id || "-") + " class=" + (b.className || "") + " :: " + txt(b).slice(0, 70)));
  console.log("--- state.track sau render: " + w.eval("try{state.track}catch(e){'ERR:'+e.message}"));
  console.log("--- typeof chooseLandingTrack: " + w.eval("typeof chooseLandingTrack"));
})();

// 2. Chuoi v32 (khong guest): state.track + go(roadmap)
(function () {
  const w = loadWindow();
  w.eval('try{state.track="tc"; go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  console.log("--- v32-seq tc: chapter-row=" + app.querySelectorAll("section.card.chapter-row").length + ", h2=" + txt(app.querySelector("h2") || { textContent: "" }).slice(0, 60) + ", state.track=" + w.eval("try{state.track}catch(e){'ERR'}"));
})();

// 3. Guest roi state.track + go(roadmap)
(function () {
  const w = loadWindow();
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); } catch (e) { console.log("guest click throw: " + e.message); }
  console.log("--- sau guest click: state.track=" + w.eval("try{state.track}catch(e){'ERR:'+e.message}") + ", h2=" + txt(w.document.querySelector("#app h2") || { textContent: "" }).slice(0, 60));
  w.eval('try{state.track="tc"; go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  console.log("--- guest+track tc: chapter-row=" + app.querySelectorAll("section.card.chapter-row").length + ", h2=" + txt(app.querySelector("h2") || { textContent: "" }).slice(0, 60) + ", state.track=" + w.eval("try{state.track}catch(e){'ERR'}"));
})();

// 4. chooseLandingTrack truc tiep
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("tc");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  console.log("--- chooseLandingTrack tc: chapter-row=" + app.querySelectorAll("section.card.chapter-row").length + ", h2=" + txt(app.querySelector("h2") || { textContent: "" }).slice(0, 60) + ", state.track=" + w.eval("try{state.track}catch(e){'ERR'}"));
  console.log("--- cac nut tren man sau choose: " + [...app.querySelectorAll("button")].slice(0, 8).map(b => txt(b).slice(0, 40)).join(" | "));
})();

// 5. ZH stage step id patterns + EN roadmap sau khi chon track dung
(function () {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("zh"); go("roadmap");}catch(e){console.log("throw:"+e.message);}');
  const app = w.document.querySelector("#app");
  console.log("--- zh roadmap: h2=" + txt(app.querySelector("h2") || { textContent: "" }).slice(0, 60) + ", cards=" + app.querySelectorAll("section.card").length + ", buttons=" + app.querySelectorAll("button").length);
  console.log("--- zh map text (800): " + txt(app).slice(0, 800));
  try {
    const st = w.eval("ZH_STAGES");
    console.log("--- ZH_STAGES length=" + st.length + ", stage0 title=" + st[0].title + ", steps dau: " + JSON.stringify(st[0].steps.slice(0, 12)));
    console.log("--- ZH stage keys: " + Object.keys(st[0]).join(","));
  } catch (e) { console.log("ZH_STAGES eval throw: " + e.message); }
})();
console.log("DONE debug");
