const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();");
w.eval("go('practice')");
const q = s => w.document.querySelector(s);
console.log("truoc mo G3: [data-lhub] n =", w.document.querySelectorAll("[data-lhub]").length);
var g3 = q('#app details.g1-cluster[data-g6="G3"]');
if (g3 && !g3.open) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); }
console.log("sau mo G3: [data-lhub] n =", w.document.querySelectorAll("[data-lhub]").length, "| shadowSteps:", !!q("[data-lhub='shadowSteps']"), "| shadowView:", !!q("[data-lhub='shadowView']"));
if (q("[data-lhub='shadowSteps']")) { q("[data-lhub='shadowSteps']").click(); console.log("click shadowSteps OK; curLesson.type =", w.eval("curLesson && curLesson.type"), "| #shadowStepsBar:", !!q("#shadowStepsBar"), "| app has Buoc 1/10:", (q("#app") ? q("#app").textContent : "").indexOf("Bước 1/10") >= 0); }
