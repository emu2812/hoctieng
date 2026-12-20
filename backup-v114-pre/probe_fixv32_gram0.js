// Reproduce gram0 dead-button (draft's OWN files, not english-web-standalone).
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
const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
w.eval("render();");
w.eval('chooseLandingTrack("en"); go("roadmap");');
console.log("ns(0 progress) = " + w.eval("JSON.stringify(nextLearnStep())").slice(0, 160));
console.log("RB_NEW_GRAMMAR[0] exists = " + w.eval("typeof RB_NEW_GRAMMAR !== 'undefined' && !!RB_NEW_GRAMMAR[0]"));
var btn = w.document.querySelector('button.step-row[data-step="gram0"]');
console.log("gram0 button found = " + !!btn + (btn ? " | text=" + txt(btn).slice(0, 80) : ""));
var before = txt(w.document.querySelector("#app")).slice(0, 120);
console.log("BEFORE click app: " + before);
if (btn) { try { btn.click(); } catch (e) { console.log("CLICK THROW: " + e.message); } }
console.log("AFTER click curLesson = " + w.eval("curLesson ? JSON.stringify(curLesson).slice(0,160) : 'null'"));
console.log("AFTER click app: " + txt(w.document.querySelector("#app")).slice(0, 160));
var nm = w.document.querySelector("#nudgeModal");
console.log("nudgeModal display = " + (nm ? nm.style.display : "no-el"));
console.log("app changed = " + (txt(w.document.querySelector("#app")).slice(0, 120) !== before));
console.log("--- now gram1 for comparison:");
w.eval('go("roadmap");');
var btn1 = w.document.querySelector('button.step-row[data-step="gram1"]');
console.log("gram1 button found = " + !!btn1);
if (btn1) { try { btn1.click(); } catch (e) { console.log("CLICK1 THROW: " + e.message); } }
console.log("AFTER gram1 click curLesson = " + w.eval("curLesson ? JSON.stringify(curLesson).slice(0,160) : 'null'"));
console.log("AFTER gram1 app: " + txt(w.document.querySelector("#app")).slice(0, 160));
console.log("DONE");

// --- follow-up: complete the nudge flow ---
console.log("=== nudge flow ===");
var nb = w.document.querySelector("#nudgeBox");
console.log("nudgeBox text: " + (nb ? txt(nb).slice(0, 200) : "no-el"));
var goBtn = w.document.querySelector("#nudgeGo");
console.log("nudgeGo button found = " + !!goBtn);
if (goBtn) { try { goBtn.click(); } catch (e) { console.log("NUDGEGO THROW: " + e.message); } }
console.log("AFTER 'Van hoc' curLesson = " + w.eval("curLesson ? JSON.stringify(curLesson).slice(0,160) : 'null'"));
console.log("AFTER 'Van hoc' app: " + txt(w.document.querySelector("#app")).slice(0, 200));
console.log("skipped now = " + w.eval("JSON.stringify(state.skipped)"));
