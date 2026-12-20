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
w.SpeechSynthesisUtterance = function (t) { this.text = t; };
const probe = `
;window.__B5R = (function(){
  var out = [];
  try {
    var pool = gameZhCards();
    pool.slice(0, 3).forEach(function (c, i) {
      state.zhHard["probeR:" + i] = { kind: "card", han: c.han, vi: c.vi, pinyin: c.pinyin, streak: 0, level: 0, fails: 0, due: todayStr() };
    });
    state.track = "zh";
    if (typeof openLesson !== "function") return "openLesson missing";
    openLesson({ type: "game", gameId: "duegame", gameTrack: "zh" });
    var app = document.getElementById("app") || document.body;
    var html = app.innerHTML || "";
    out.push("has hear btn: " + (html.indexOf("gmDueHear") >= 0));
    out.push("option btns: " + ((html.match(/data-due="/g) || []).length) + " (expect 4)");
    out.push("title duegame: " + (html.indexOf("Ôn từ đến hạn") >= 0));
    out.push("score shown: " + (html.indexOf("Điểm: 0") >= 0));
  } catch (e) { out.push("RENDER LOI: " + (e && e.message)); }
  return out.join("\\n");
})();
`;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + probe);
  console.log(w.__B5R || "PROBE KHONG CHAY");
} catch (e) { console.log("EVAL LOI: " + (e && e.message)); }
