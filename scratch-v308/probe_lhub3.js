const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content.js", "utf8") + "\n" + fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
const q = s => w.document.querySelector(s);
// nhu test_video6: dat state truc tiep NGAY SAU LOAD
w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();");
console.log("sau render: trackChosen:", w.eval("state.trackChosen"), "| tab:", w.eval("state.tab"));
console.log("app head:", (q("#app") ? q("#app").textContent : "").replace(/\s+/g, " ").slice(0, 150));
w.eval("go('practice')");
console.log("sau go(practice): tab:", w.eval("state.tab"));
console.log("practiceGrpListen:", !!q("#practiceGrpListen"), "| listenHubCard:", !!q("#listenHubCard"), "| [data-lhub] n =", w.document.querySelectorAll("[data-lhub]").length, "| shadowSteps:", !!q("[data-lhub='shadowSteps']"));
console.log("g1-cluster n =", w.document.querySelectorAll("#app details.g1-cluster").length);
console.log("app head:", (q("#app") ? q("#app").textContent : "").replace(/\s+/g, " ").slice(0, 200));
