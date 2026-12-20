/* Probe chi doc: bo HSK1 (18-22) co vao duoc tu tab Luyen tap khong, SEQ1 du 5 bo khong. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" + fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" + fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8") + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
try { var l = w.document.querySelector("#landGuest"); if (l) l.click(); var e = w.document.querySelector("#landEn"); if (e) e.click(); } catch (err) {}
w.eval("state.track='zh'; go('practice');");
const body = w.document.body.textContent || "";
const zv = w.eval("__TEST_CONTENT.zhVocab");
zv.slice(18, 23).forEach((s, i) => {
  console.log("HSK1 set " + (18 + i) + " topic=" + JSON.stringify(s.topic) + " inPracticeText=" + body.includes(s.topic));
});
const seq1 = w.eval("zhStageSeq(1)");
console.log("SEQ1 n=" + seq1.length);
seq1.forEach((s, i) => console.log(" seq1[" + i + "] title=" + JSON.stringify(s.target.title) + " setKey=" + s.target.lesson.setKey + " done=" + s.done));
console.log("zhSetDone starter=" + w.eval("zhSetDone(zhSetByKey('starter'))") + " zhSetDone zhvocab:18=" + w.eval("zhSetDone(zhSetByKey('zhvocab:18'))"));
// simulate: mark all stage-1 vocab done
w.eval("state.zhPos['starter']=ZH_STARTER.cards.length; ['zhvocab:18','zhvocab:19','zhvocab:20','zhvocab:21','zhvocab:22'].forEach(function(k){ state.zhPos[k]=20; }); state.track='zh'; curLesson=null; curTab='review';");
console.log("POS after all stage1 done: " + w.eval("u7PositionText()"));
console.log("POS tab review DOM: " + (w.document.querySelector("#u7Position") ? w.document.querySelector("#u7Position").textContent : "(no #u7Position in this render)"));
