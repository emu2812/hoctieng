// Audit: EN Chuong 1 step 2 click co loi console? (READ-ONLY).
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
vc.on("error", e => console.log("PAGE_ERROR: " + e));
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
try { w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines); } catch (e) { console.log("EVAL_THROW: " + e.message); }
try { w.eval("render();"); } catch (e) { console.log("RENDER_THROW: " + e.message); }
w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){console.log("NAV_THROW:"+e.message);}');
const app = w.document.querySelector("#app");
const ch1 = [...app.querySelectorAll("section.card")].find(c => /Chương 1:/.test(txt(c)));
const rows = ch1 ? [...ch1.querySelectorAll("button.step-row")] : [];
console.log("step-rows Chuong 1: " + rows.length);
const r2 = rows[1];
console.log("step2 onclick attr: " + (r2 ? (r2.getAttribute("onclick") || "(none)") : "NO ROW"));
console.log("step2 outer (300): " + (r2 ? r2.outerHTML.slice(0, 300) : ""));
try {
  if (r2) r2.click();
  console.log("CLICK_DONE, app head now: " + txt(w.document.querySelector("#app")).slice(0, 150));
} catch (e) { console.log("CLICK_THROW: " + e.message + "\n" + (e.stack || "").split("\n").slice(0, 5).join("\n")); }
// Thu goi truc tiep ham mo bai neu co (doan ten tu wire)
try {
  const t = txt(w.document.querySelector("#app"));
  console.log("van o map? " + (/Chương 1: Chào hỏi/.test(t) ? "YES" : "NO"));
} catch (e) {}
console.log("DONE step2");
