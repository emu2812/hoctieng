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
;window.__B5 = (function(){
  var out = [];
  out.push("gameDueGameItems fn: " + (typeof gameDueGameItems));
  // Seed 5 due card entries from REAL cards (no fabricated words).
  var pool = gameZhCards();
  out.push("real card pool: " + pool.length);
  var seeds = pool.slice(0, 5);
  seeds.forEach(function (c, i) {
    state.zhHard["probe:" + i] = { kind: "card", han: c.han, vi: c.vi, pinyin: c.pinyin, streak: 0, level: 0, fails: i, due: todayStr() };
  });
  // One quiz-kind due entry must be skipped by the game (session covers it).
  state.zhHard["probe:quiz"] = { kind: "quiz", q: "cau hoi mau", options: ["a","b"], a: 0, fails: 9, due: todayStr() };
  var items = gameDueGameItems(true);
  out.push("game items: " + items.length + " (expect 5, quiz skipped)");
  var bad = [];
  items.forEach(function (it, i) {
    if (it.o.length !== 4) bad.push(i + ":opts!=" + it.o.length);
    if (it.o[it.a] !== it.w) bad.push(i + ":answer mismatch");
    if (new Set(it.o).size !== 4) bad.push(i + ":dup opts");
    if (it.o.filter(function (o) { return o === it.w; }).length !== 1) bad.push(i + ":target count");
    var allReal = it.o.every(function (o) { return pool.some(function (c) { return c.han === o; }); });
    if (!allReal) bad.push(i + ":non-real option");
  });
  out.push("item checks bad: " + (bad.length ? bad.join(";") : "NONE"));
  // SRS judging through the game path: correct twice spaced -> graduate.
  var k0 = items[0].key;
  var j1 = zhHardJudge(k0, true);
  out.push("judge1 streak=" + j1.streak + " done=" + !!j1.done + " due=" + j1.due);
  state.zhHard[k0].due = todayStr();
  var j2 = zhHardJudge(k0, true);
  out.push("judge2 streak=" + j2.streak + " done=" + !!j2.done);
  var k1 = items[1].key;
  var jw = zhHardJudge(k1, false);
  out.push("judgeWrong fails=" + jw.fails + " streak=" + jw.streak + " due=" + jw.due);
  return out.join("\\n");
})();
`;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + probe);
  console.log(w.__B5 || "PROBE KHONG CHAY");
} catch (e) { console.log("EVAL LOI: " + (e && e.message)); }
