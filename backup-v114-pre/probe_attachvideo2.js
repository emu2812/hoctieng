const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
function load(track) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const t = w.document.querySelector(track === "zh" ? "#landZh" : "#landEn"); if (t) t.click(); } catch (e) {}
  return w;
}
function iframes(w) { return Array.from(w.document.querySelectorAll("#app iframe")).map(function (f) { return f.src; }); }
function show(name, w) {
  const list = iframes(w);
  const appHtml = w.document.querySelector("#app").innerHTML || "";
  const watch = appHtml.includes("youtube.com/watch");
  console.log(name + " | iframes=" + list.length + " | watchLink=" + watch);
  list.forEach(function (s) { console.log("   " + s.replace("https://www.youtube-nocookie.com/embed/", "")); });
}
function open(w, type, idx) { w.eval("lessonStart = Date.now(); openLesson({type:'" + type + "', idx:" + idx + "})"); }
const w = load("en");
open(w, "skillSpeak", 0); show("EN speak idx0 (expect 5: 4 crit + mindset)", w);
open(w, "skillSpeak", 1); show("EN speak idx1 (expect 6: +work)", w);
open(w, "skillSpeak", 2); show("EN speak idx2 (expect 5)", w);
const bar = 1, t2 = 6, mail = 24;
console.log("write idx: barchart=" + bar + " task2=" + t2 + " other=" + mail + " (Email trang trọng)");
open(w, "skillWrite", bar); show("EN write barchart (expect 4: crit2 + task1 + bar)", w);
open(w, "skillWrite", t2); show("EN write task2 (expect 3: crit2 + task2)", w);
open(w, "skillWrite", mail); show("EN write other (expect 0)", w);
open(w, "skillRead", 0); show("EN read idx0 (expect 2: strategies + tips)", w);
open(w, "skillRead", 1); show("EN read idx1 (expect 1: strategies)", w);
open(w, "skillListenLong", 15); show("EN listenLong idx15 (expect 3: MC + map1 + map2)", w);
open(w, "skillListenLong", 16); show("EN listenLong idx16 (expect 2: MC + numbers)", w);
open(w, "skillListenLong", 0); show("EN listenLong idx0 (expect 1: MC)", w);
w.eval("renderPron(document.querySelector('#app'), {step:1})"); show("EN pron overview (expect 4 advanced)", w);
w.eval("lessonStart = Date.now(); openLesson({type:'mockTest', milestone:'4.5'})"); show("EN mock hub (expect 1: listenTut)", w);
w.eval("mockRun = buildMockRun('4.5'); mockRun.stage='sheet'; mockRun.listen.c=20; mockRun.read.c=20; mockRun.write.band=6; mockRun.write.ai=false; mockRun.speak.band=6; mockRun.speak.ai=false; mockRun.speak.revisedBand=null; mockRun.speak.aiParts=null; mockRun.times={listen:0,read:0,write:0,speak:0}; renderMockTest(document.querySelector('#app'), {milestone:'4.5'});"); show("EN mock sheet unsaved (expect 3 samples)", w);
w.eval("renderMockTest(document.querySelector('#app'), {milestone:'4.5', savedSheet:true});"); show("EN mock sheet saved (expect 3 samples)", w);
open(w, "skillGramOld", 6); show("EN gramOld idx6 (expect 1: mzu9, regression)", w);
open(w, "skillGramOld", 0); show("EN gramOld idx0 (expect 0 + Sap co)", w);
console.log("EN gramOld idx0 has Sap co: " + (w.document.querySelector("#app").innerHTML || "").includes("Sắp có"));
const z = load("zh");
open(z, "zhGram", 0); show("ZH gram idx0 le (expect 1: le)", z);
open(z, "zhGram", 1); show("ZH gram idx1 (expect 0)", z);
open(z, "zhListen", 3); show("ZH listen idx3 anuong (expect 1: street)", z);
open(z, "zhListen", 0); show("ZH listen idx0 (expect 0)", z);
open(z, "zhSpeak", 0); show("ZH speak idx0 chaohoi (expect 2: greeting pair)", z);
open(z, "zhSpeak", 1); show("ZH speak idx1 (expect 0)", z);
open(z, "zhRole", 1); show("ZH role idx1 nhahang (expect 1: order)", z);
open(z, "zhRole", 0); show("ZH role idx0 (expect 0)", z);
z.eval("go('practice')"); show("ZH practice tab (expect 8: wordorder + listenExtra4 + janus3)", z);
z.eval("go('review')"); show("ZH review tab (expect 3: words300 + family + objects)", z);
z.eval("go('mine')"); show("ZH mine sources (expect 5 pinyin)", z);
const mineHtml = z.document.querySelector("#app").innerHTML || "";
console.log("ZH mine has pinyin Sap co (expect false): " + mineHtml.includes("Video lý thuyết pinyin: Sắp có"));
console.log("ZH mine has khong link ra YouTube (expect true): " + mineHtml.includes("không link ra YouTube"));
