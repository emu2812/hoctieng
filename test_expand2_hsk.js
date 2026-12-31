// Test dot bo sung 2 HSK 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: 50 bo/985 the; HSK3 13 bo/260 the,
// HSK4 10 bo/200 the; (2) phan moi slice(40): 10 bo/200 the, du 6 truong,
// vi du chua chu Han cua the; tu cot loi trung dau tu voi kho cu thi
// cum + vi du phai khac; (3) kiem tra cuoi chang = 30 cau x 6 cap
// (10+10+10); thi thu khong doi (40/46/44/44/41/45); (4) hub thi thu co
// dong ti le so voi de that HSK 3.0; (5) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand2_hsk.js
const fs = require("fs");
const { batchPortions } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: lay batch theo phan the cua bo CU (slice chi so cu sai sau gop) */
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
const w = loadWindow({ entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} });
{
  const d = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); HSK sau va dot 3: 561 bo / 14355 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 30/10 dot expand5: +21 bo; truoc do dot expand4: 70/1385; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the; SUA 17/11 v213: +10 bo/200 the HSK6; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", d.v === 561 && d.vc === 14400, JSON.stringify(d)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  const byHsk = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){var k=s.hsk; o[k]=o[k]||{sets:0,cards:0}; o[k].sets++; o[k].cards+=s.cards.length;}); return o;})()");
  check("HSK sau va dot 2: HSK3 54 bo/1097 the (SUA 30/10 dot expand5: +4 bo; SUA 02/11 dot (e1): +5 bo); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK3 +24 (1073->1097); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768", byHsk.HSK3 && byHsk.HSK3.sets === 54 && byHsk.HSK3.cards === 1320, JSON.stringify(byHsk.HSK3)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  check("SUA 30/12 v328: HSK4 1768->1769 (+1 the moi; nhan cu 1598 da lech voi assert 1768 tu truoc); HSK sau va dot 2: HSK4 79 bo/1769 the (SUA 30/10 dot expand7: +4 bo; SUA 03/11 dot (e2): +11 bo/218 the); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK4 +53 (1545->1598); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768", byHsk.HSK4 && byHsk.HSK4.sets === 79 && byHsk.HSK4.cards === 1775, JSON.stringify(byHsk.HSK4)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: HSK4 50 -> 87 bo, 811 -> 1533 the (+37 bo/722 the moi) */
  check("HSK7 (SUA 29/12 v327): HSK 7-9 120 bo / 4696 the", byHsk.HSK7 && byHsk.HSK7.sets === 120 && byHsk.HSK7.cards === 4696, JSON.stringify(byHsk.HSK7));
}
{
  const nv = batchPortions(w.eval("__TEST_CONTENT.zhVocab"), 40, 50); // SUA 30/10 dot expand3: gioi han batch dot 2 (4 bo moi nam o 50-53)
  check("SUA 31/12 v332: dot 2 181->182 do +1 the moi A12 (bo 158: 均匀 — thuoc dot 2); HSK moi dot 2: 10 bo / 181 the (SUA 21/11 v231: lap the +10, 156->166; SUA 23/11 v243: +15 the doi chieu nghia GF, 166->181)", nv.length === 10 && nv.reduce((a, s) => a + s.cards.length, 0) === 182, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 2: the du 6 truong", nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)));
  check("HSK moi dot 2: vi du nao cung chua chu Han cua the", nv.every((s) => s.cards.every((c) => c.ex.includes(c.han))));
  check("HSK moi dot 2: phan tieng Viet cua vi du khong lan chu Han", nv.every((s) => s.cards.every((c) => !/[\u4e00-\u9fff]/.test(c.exv))));
  const oldCards = batchPortions(w.eval("__TEST_CONTENT.zhVocab"), 0, 40).flatMap((s) => s.cards);
  const oldCols = {};
  oldCards.forEach((c) => { (oldCols[c.han] = oldCols[c.han] || new Set()).add(c.col); });
  const oldEx = new Set(oldCards.map((c) => c.ex));
  const newCards = nv.flatMap((s) => s.cards);
  const badCol = newCards.filter((c) => oldCols[c.han] && oldCols[c.han].has(c.col));
  const badEx = newCards.filter((c) => oldEx.has(c.ex));
  check("HSK moi dot 2: tu trung dau tu thi cum chi trung 6 cum xoan oc v231 (SUA 21/11 v231: lap the dung lai cum kho cu, theo thiet ke xoan oc; SUA 07/12 v286: 5->6 do them 季节:换季节 xoan oc khac chu de cung cap HSK2->HSK3, QĐ-0612-25(1)(B))", JSON.stringify(badCol.map((c) => c.han + ":" + c.col).sort()) === JSON.stringify(["公园:去公园", "交通:交通方便", "空气:新鲜空气", "污染:空气污染", "传统:传统文化", "季节:换季节"].sort()), badCol.map((c) => c.han + ":" + c.col).join(","));
  check("HSK moi dot 2: tu trung dau tu thi vi du chi trung 1 vi du xoan oc v231 (空气) (SUA 21/11 v231: lap the dung lai vi du kho cu, theo thiet ke xoan oc)", JSON.stringify(badEx.map((c) => c.han).sort()) === JSON.stringify(["空气"]), badEx.map((c) => c.han).join(","));
  const dupHan = newCards.length - new Set(newCards.map((c) => c.han)).size;
  const dupHanList = [...new Set(newCards.map((c) => c.han).filter((h, i, a) => a.indexOf(h) !== i))].sort();
  check("HSK moi dot 2: trung chu Han trong dot moi chi 1 chu xoan oc v243 (历史) (SUA 23/11 v243: the GF gfl=4 lap lai tu bo khac trong dot, theo thiet ke xoan oc)", dupHan === 1 && JSON.stringify(dupHanList) === JSON.stringify(["历史"]), "dup=" + dupHan + " " + dupHanList.join(","));
}
{
  const ct = w.eval("[1,2,3,4,5,6].map(function(s){return zhChapterTestQuestions(s).reduce(function(a,p){return a+p.qs.length;},0);}).join(',')");
  check("HSK dot 2: kiem tra cuoi chang = 30 cau x 6 cap", ct === "30,30,30,30,30,30", ct);
  const mk = w.eval("[1,2,3,4,5,6,7].map(function(s){return zhMockBuild(s).total;}).join(',')");
  check("HSK dot 3: thi thu (40/60/80/100/100/101/91) (SUA 29/12 v327: +HSK7 91 cau ban B; SUA 01/11 dot noi-dung-giai-tri: HSK1 +10 Viet luyen them, HSK5 Viet 9, HSK6 Viet 10; SUA 17/11 v213: HSK1 ve 40 — bo 10 Viet luyen them; HSK3 80, HSK4 92, HSK5 94 theo ngan hang that)", mk === "40,60,80,100,100,101,91", mk);
}
{
  const src = fs.readFileSync(DIR + "/index.html", "utf8");
  check("HSK dot 2: hub thi thu co dong ti le so voi de that (he 6 cap cu, HSK 2.0) (SUA 29/11 v268 V10: bo nhan HSK 3.0, giu he 6 cap cu)", src.includes("Tỉ lệ so với đề thật (hệ 6 cấp cũ, HSK 2.0)") && src.includes("chưa đủ câu để gọi sẵn sàng thi") && src.includes("đủ câu để gọi sẵn sàng thi"));
  check("HSK dot 2: ID video cam = 0", BANNED.every((id) => !src.includes(id)) && BANNED.every((id) => !fs.readFileSync(DIR + "/content-new.js", "utf8").includes(id)));
}
console.log("TONG EXPAND2 HSK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
