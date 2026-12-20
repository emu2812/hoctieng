const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) { console.log("land err", e.message); }
w.eval("go('practice')");
const q = s => w.document.querySelector(s);
console.log("after go(practice): [data-lhub] count =", w.document.querySelectorAll("[data-lhub]").length);
console.log("shadowSteps present:", !!q("[data-lhub='shadowSteps']"), "| shadowView:", !!q("[data-lhub='shadowView']"), "| dict:", !!q("[data-lhub='dict']"));
console.log("hub rows keys:", JSON.stringify([...w.document.querySelectorAll("[data-lhub]")].map(e => e.getAttribute("data-lhub"))));
// mo het cum details nhu test_video6 lam
[...w.document.querySelectorAll('#app details.g1-cluster')].forEach(c => { if (!c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
console.log("after opening all clusters: [data-lhub] count =", w.document.querySelectorAll("[data-lhub]").length);
console.log("shadowSteps present:", !!q("[data-lhub='shadowSteps']"));
console.log("hub rows keys:", JSON.stringify([...w.document.querySelectorAll("[data-lhub]")].map(e => e.getAttribute("data-lhub"))));
console.log("state.track =", w.eval("state.track"));
