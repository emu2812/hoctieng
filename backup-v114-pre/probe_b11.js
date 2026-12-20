const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const probe = `
;window.__B11 = (function(){
  var out = [];
  out.push("zhPronPass fn: " + (typeof zhPronPass));
  out.push("zhPronCanFinish fn: " + (typeof zhPronCanFinish));
  var d = { key: "probe" };
  ZH_PRON["probe:0"] = { score: 85, gradedLanguage: "zh" };
  out.push("85 zh -> pass=" + zhPronPass(d, 0) + " canFinish=" + zhPronCanFinish(d, 0, {}));
  ZH_PRON["probe:0"] = { score: 70, gradedLanguage: "zh" };
  out.push("70 zh -> pass=" + zhPronPass(d, 0) + " canFinish=" + zhPronCanFinish(d, 0, {}));
  ZH_PRON["probe:0"] = { score: null, gradedLanguage: null };
  out.push("legacy+recorded -> canFinish=" + zhPronCanFinish(d, 0, { pronRecorded: true }));
  out.push("legacy+noRecord -> canFinish=" + zhPronCanFinish(d, 0, {}));
  delete ZH_PRON["probe:0"];
  out.push("noEntry -> pass=" + zhPronPass(d, 0) + " canFinish=" + zhPronCanFinish(d, 0, {}));
  return out.join("\\n");
})();
`;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + probe);
  console.log(w.__B11 || "PROBE KHONG CHAY");
} catch (e) { console.log("EVAL LOI: " + (e && e.message)); }
console.log("mirror sends language zh: " + (htmlSrc.includes('language: "zh", referencePinyin') ? "CO" : "KHONG"));
console.log("mirror stores gradedLanguage zh: " + (htmlSrc.includes('gradedLanguage: "zh"') ? "CO" : "KHONG"));
