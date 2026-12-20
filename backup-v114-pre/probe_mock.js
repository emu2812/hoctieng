/* Probe nhanh: thi thu IELTS + HSK theo moc/chang */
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
;window.__PM = (function(){
  var out = [];
  ["4.5","5.5","6.5","7.5"].forEach(function(m){
    var mr=buildMockRun(m);
    out.push("IELTS moc "+m+": listen="+mr.listen.n+" read="+mr.read.n+" ("+mr.read.passages.map(function(r){return r.title+"["+r.level+":"+r.questions.length+"]";}).join(' | ')+") substituted="+mr.substituted);
  });
  [1,2,3,4,5,6].forEach(function(st){
    var m=zhMockBuild(st);
    out.push("HSK chang "+st+": chapterTestQs="+zhChapterTestQuestions(st).reduce(function(a,p){return a+p.qs.length;},0)+" mock="+m.total+" (N"+m.listen.n+"/D"+m.read.n+"/V"+m.write.n+")");
  });
  out.push("readingMock: "+(CONTENT.readingMock||[]).length+" bai, "+(CONTENT.readingMock||[]).reduce(function(a,r){return a+r.questions.length;},0)+" cau");
  out.push("reading cu: "+CONTENT.reading.length+" bai");
  return out.join('\\n');
})();
`;
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + probe);
console.log(w.__PM || "PROBE KHONG CHAY");
