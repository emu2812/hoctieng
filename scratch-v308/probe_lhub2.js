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
console.log("landGuest exists:", !!q("#landGuest"), "| landEn:", !!q("#landEn"));
console.log("listenHubHTML('en') has shadowSteps:", w.eval("listenHubHTML('en')").indexOf("data-lhub=\"shadowSteps\"") >= 0);
console.log("LISTEN_HUB_ROWS.en keys:", JSON.stringify(w.eval("LISTEN_HUB_ROWS.en.map(function(r){return r.k;})")));
// giong test: click land (neu co) roi go practice
try { var lg = q("#landGuest"); if (lg) lg.click(); var le = q("#landEn"); if (le) le.click(); } catch (e) {}
w.eval("go('practice')");
console.log("sau go practice (land-click): #app has practiceGrpListen:", !!q("#practiceGrpListen"), "| listenHubCard:", !!q("#listenHubCard"), "| [data-lhub] n =", w.document.querySelectorAll("[data-lhub]").length, "| trackChosen:", w.eval("state.trackChosen"), "| onboardingDone:", w.eval("state.onboardingDone"), "| authSkipped:", w.eval("state.authSkipped"));
console.log("app text head:", (q("#app") ? q("#app").textContent : "").replace(/\s+/g, " ").slice(0, 200));
// dat state truc tiep nhu test_video6 roi render lai
w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();");
w.eval("go('practice')");
console.log("sau dat state truc tiep: practiceGrpListen:", !!q("#practiceGrpListen"), "| listenHubCard:", !!q("#listenHubCard"), "| [data-lhub] n =", w.document.querySelectorAll("[data-lhub]").length, "| shadowSteps:", !!q("[data-lhub='shadowSteps']"));
