/* Probe 2: buoc theo chuong EN + guidebook + cong thuc test HSK 5/6 */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const probe = `
;window.__PROBE2 = (function(){
  var out = [];
  var bands = ["Band 2,0","Band 2,5","Band 3,0","Band 3,5","Band 4,0","Band 4,5","Band 5,0","Band 5,5","Band 6,0","Band 6,5","Band 7,0","Band 7,5+"];
  bands.forEach(function(b){
    var steps = rbChSteps(b); var byType = {};
    steps.forEach(function(st){ byType[st.type] = (byType[st.type]||0)+1; });
    out.push(b + ": tong=" + steps.length + " " + JSON.stringify(byType));
  });
  out.push("RB_CH_STEP_TYPES: " + JSON.stringify(RB_CH_STEP_TYPES));
  out.push("Guidebook type: " + (typeof RB_CH_GUIDEBOOK));
  if (typeof RB_CH_GUIDEBOOK !== 'undefined') {
    out.push("GB keys: " + Object.keys(RB_CH_GUIDEBOOK).join(','));
    bands.forEach(function(b){ out.push("GB " + b + ": " + (RB_CH_GUIDEBOOK[b] ? 'co' : 'THIEU')); });
  }
  out.push("ChapterTestQ stage5 len: " + zhChapterTestQuestions(5).length + " " + JSON.stringify(zhChapterTestQuestions(5).map(function(p){return p.qs.length;})));
  out.push("MockBuild stage5: " + JSON.stringify((function(){var m=zhMockBuild(5); return {listen:m.listen.n, read:m.read.n, write:m.write.n, total:m.total};})()));
  out.push("MockBuild stage6: " + JSON.stringify((function(){var m=zhMockBuild(6); return {listen:m.listen.n, read:m.read.n, write:m.write.n, total:m.total};})()));
  return out.join('\\n');
})();
`;
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + probe);
console.log(w.__PROBE2 || "PROBE2 KHONG CHAY");
