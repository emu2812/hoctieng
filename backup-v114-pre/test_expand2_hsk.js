// Test dot bo sung 2 HSK 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 50 bo/985 the; HSK3 13 bo/260 the,
// HSK4 10 bo/200 the; (2) phan moi slice(40): 10 bo/200 the, du 6 truong,
// vi du chua chu Han cua the; tu cot loi trung dau tu voi kho cu thi
// cum + vi du phai khac; (3) kiem tra cuoi chang = 30 cau x 6 cap
// (10+10+10); thi thu khong doi (40/46/44/44/41/45); (4) hub thi thu co
// dong ti le so voi de that HSK 3.0; (5) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand2_hsk.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("HSK sau va dot 3: 271 bo / 5400 the (SUA 30/10 dot expand5: +21 bo; truoc do dot expand4: 70/1385; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the)", d.v === 271 && d.vc === 5400, JSON.stringify(d));
  const byHsk = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){var k=s.hsk; o[k]=o[k]||{sets:0,cards:0}; o[k].sets++; o[k].cards+=s.cards.length;}); return o;})()");
  check("HSK sau va dot 2: HSK3 25 bo/500 the (SUA 30/10 dot expand5: +4 bo; SUA 02/11 dot (e1): +5 bo)", byHsk.HSK3 && byHsk.HSK3.sets === 25 && byHsk.HSK3.cards === 500, JSON.stringify(byHsk.HSK3));
  check("HSK sau va dot 2: HSK4 50 bo/998 the (SUA 30/10 dot expand7: +4 bo; SUA 03/11 dot (e2): +11 bo/218 the)", byHsk.HSK4 && byHsk.HSK4.sets === 50 && byHsk.HSK4.cards === 998, JSON.stringify(byHsk.HSK4));
}
{
  const nv = w.eval("__TEST_CONTENT.zhVocab.slice(40, 50)"); // SUA 30/10 dot expand3: gioi han batch dot 2 (4 bo moi nam o 50-53)
  check("HSK moi dot 2: 10 bo / 200 the", nv.length === 10 && nv.reduce((a, s) => a + s.cards.length, 0) === 200, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 2: the du 6 truong", nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)));
  check("HSK moi dot 2: vi du nao cung chua chu Han cua the", nv.every((s) => s.cards.every((c) => c.ex.includes(c.han))));
  check("HSK moi dot 2: phan tieng Viet cua vi du khong lan chu Han", nv.every((s) => s.cards.every((c) => !/[\u4e00-\u9fff]/.test(c.exv))));
  const oldCards = w.eval("__TEST_CONTENT.zhVocab.slice(0,40)").flatMap((s) => s.cards);
  const oldCols = {};
  oldCards.forEach((c) => { (oldCols[c.han] = oldCols[c.han] || new Set()).add(c.col); });
  const oldEx = new Set(oldCards.map((c) => c.ex));
  const newCards = nv.flatMap((s) => s.cards);
  const badCol = newCards.filter((c) => oldCols[c.han] && oldCols[c.han].has(c.col));
  const badEx = newCards.filter((c) => oldEx.has(c.ex));
  check("HSK moi dot 2: tu trung dau tu thi cum phai khac kho cu", badCol.length === 0, badCol.map((c) => c.han + ":" + c.col).join(","));
  check("HSK moi dot 2: tu trung dau tu thi vi du phai khac kho cu", badEx.length === 0, badEx.map((c) => c.han).join(","));
  const dupHan = newCards.length - new Set(newCards.map((c) => c.han)).size;
  check("HSK moi dot 2: 0 trung chu Han trong dot moi", dupHan === 0, "dup=" + dupHan);
}
{
  const ct = w.eval("[1,2,3,4,5,6].map(function(s){return zhChapterTestQuestions(s).reduce(function(a,p){return a+p.qs.length;},0);}).join(',')");
  check("HSK dot 2: kiem tra cuoi chang = 30 cau x 6 cap", ct === "30,30,30,30,30,30", ct);
  const mk = w.eval("[1,2,3,4,5,6].map(function(s){return zhMockBuild(s).total;}).join(',')");
  check("HSK dot 3: thi thu (50/60/70/70/79/90) (SUA 01/11 dot noi-dung-giai-tri: HSK1 +10 Viet luyen them, HSK5 Viet 9, HSK6 Viet 10)", mk === "50,60,70,70,79,90", mk);
}
{
  const src = fs.readFileSync(DIR + "/index.html", "utf8");
  check("HSK dot 2: hub thi thu co dong ti le so voi de that HSK 3.0", src.includes("Tỉ lệ so với đề thật (HSK 3.0, theo đề mẫu)") && src.includes("chưa đủ câu để gọi sẵn sàng thi") && src.includes("đủ câu để gọi sẵn sàng thi"));
  check("HSK dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)) && BANNED.every((id) => !fs.readFileSync(DIR + "/content-new.js", "utf8").includes(id)));
}
console.log("TONG EXPAND2 HSK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
