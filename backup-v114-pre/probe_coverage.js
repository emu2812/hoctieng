/* Probe do phu that (pha 2) — chi dem, khong sua gi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_coverage.js */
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
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + '\n;window.__PROBE_RESULT = (function(){\n  var out = [];\n  out.push("== CONTENT keys ==");\n  out.push(Object.keys(CONTENT).map(function(k){var v=CONTENT[k]; return k+\':\'+(Array.isArray(v)?v.length:typeof v);}).join(\' | \'));\n  out.push("\\n== IELTS READING ==");\n  out.push(CONTENT.reading.map(function(r,i){return i+\': level=\'+r.level+\' qs=\'+(r.questions||[]).length+\' title=\'+(r.title||\'\').slice(0,50);}).join(\'\\n\'));\n  out.push("Tong cau Doc kho: " + CONTENT.reading.reduce(function(a,r){return a+(r.questions||[]).length;},0));\n  out.push("\\n== MOCK IELTS theo moc ==");\n  ["4.5","5.5","6.5","7.5"].forEach(function(m){\n    var mr=buildMockRun(m);\n    out.push("Moc "+m+": listen="+mr.listen.n+" read="+mr.read.n+" readPassages=["+mr.read.passages.map(function(x){return x.title;}).join(\' | \')+"]");\n  });\n  out.push("\\n== CHAPTER MAP ==");\n  out.push(RB_CHAPTER_MAP.map(function(c,i){return (i+1)+\': \'+c.band+\' — \'+c.title;}).join(\'\\n\'));\n  out.push("\\n== HSK theo chang ==");\n  [1,2,3,4,5,6].forEach(function(st){\n    var vs=zhStageSets(st);\n    out.push("Chang "+st+": vocabSets="+vs.length+" vocabCards="+vs.reduce(function(a,d){return a+(d.set.cards||[]).length;},0)\n      +" gram="+ZH_GRAMMAR.filter(function(g){return g.stage===st;}).length\n      +" read="+ZH_READING.filter(function(g){return g.stage===st;}).length\n      +" listen="+ZH_LISTENING.filter(function(g){return g.stage===st;}).length\n      +" speak="+ZH_SPEAK.filter(function(g){return g.stage===st;}).length\n      +" role="+ZH_ROLE.filter(function(g){return g.stage===st;}).length\n      +" write="+ZH_WRITE.filter(function(g){return g.stage===st;}).length);\n  });\n  out.push("Pinyin steps: "+ZH_PH_STEPS.length+" | HSKK sentences: "+ZH_HSKK_SENTENCES.length);\n  out.push("\\n== Kiem tra cuoi chang + thi thu HSK ==");\n  [1,2,3,4,5,6].forEach(function(st){\n    var m=zhMockBuild(st);\n    out.push("Chang "+st+": chapterTestQs="+zhChapterTestQuestions(st).reduce(function(a,pp){return a+pp.qs.length;},0)+" | mock listen="+m.listen.n+" read="+m.read.n+" write="+m.write.n+" total="+m.total);\n  });\n  out.push("\\n== Kho Anh khac ==");\n  out.push(JSON.stringify({vocabSets:(CONTENT.vocab||[]).length, vocabCards:(CONTENT.vocab||[]).reduce(function(a,s){return a+(s.cards||[]).length;},0), grammar:(CONTENT.grammar||[]).length, listeningPlus:(CONTENT.listeningPlus||[]).length, listeningPlusQs:(CONTENT.listeningPlus||[]).reduce(function(a,s){return a+(s.questions||[]).length;},0), writing:(CONTENT.writing||[]).length, speaking:(CONTENT.speaking||[]).length, typing:(CONTENT.typing||[]).length}));\n  return out.join(\'\\n\');\n})();\n');
try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
console.log(w.__PROBE2 || "PROBE2 KHONG CHAY");
