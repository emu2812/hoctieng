// VONG 2 - probe R2-D: 5 video giai tri TOPIK + readEp:69 doi clip doc.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
function fresh(stateObj) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(stateObj || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n;globalThis.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);");
  w.eval("render();");
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
console.log("=== Video giai tri TOPIK (tab Luyen tap) ===");
var w = fresh();
w.eval('chooseLandingTrack("tp"); go("practice");');
var iframes = w.document.querySelectorAll('iframe[src*="youtube-nocookie"]');
var ids = [];
iframes.forEach(function (f) { var m = (f.getAttribute("src") || "").match(/embed\/([^?]+)/); if (m) ids.push(m[1]); });
console.log("tong iframe nocookie o tab = " + iframes.length);
console.log("ids = " + JSON.stringify(ids));
var want = ["Es0eoMEYiro", "1xcTXCHQTgs", "3C-CxMgzvEI", "hFeGWusH9jE", "hGc7vETpHAI"];
var banned = ["rUpPgkRVyJg", "VaTu8Rg2ySE", "QqxgquoQAgA"];
console.log("du 5 id dat = " + want.every(function (id) { return ids.indexOf(id) >= 0; }));
console.log("3 id bi loai vang mat = " + banned.every(function (id) { return ids.indexOf(id) < 0; }));
var appTxt = txt(w.document.querySelector("#app"));
console.log("ghi chu fan-sub co = " + (appTxt.indexOf("do fan làm") >= 0) + " | ghi chu kenh cung cap co = " + (appTxt.indexOf("do kênh cung cấp") >= 0));
console.log("=== readEp:69 ===");
console.log("entry id = " + w.eval('GRAMMAR_VIDEOS["readEp:69"].id') + " | channel = " + w.eval('GRAMMAR_VIDEOS["readEp:69"].channel'));
console.log("entry khong start/end = " + (w.eval('GRAMMAR_VIDEOS["readEp:69"].start') === undefined && w.eval('GRAMMAR_VIDEOS["readEp:69"].end') === undefined));
console.log("note het '429' = " + (w.eval('GRAMMAR_VIDEOS["readEp:69"].note').indexOf("429") < 0) + " | note co 'Thay clip cũ' = " + (w.eval('GRAMMAR_VIDEOS["readEp:69"].note').indexOf("Thay clip cũ") >= 0));
var slot = w.eval('videoSlotIf("readEp:69")');
console.log("slot co id moi = " + (slot.indexOf("RjOM90ty-VI") >= 0) + " | slot khong id cu = " + (slot.indexOf("o63cAmVFrNw") < 0) + " | slot khong start/end = " + (slot.indexOf("start=") < 0));
console.log("bai doc 69 = " + w.eval('__CONTENT.reading[69].title') + " | level = " + w.eval('__CONTENT.reading[69].level'));
console.log("DONE");
