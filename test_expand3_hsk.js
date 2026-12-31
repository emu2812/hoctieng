// Test dot bo sung 3 HSK 30/10/2026.
// Assert: (1) thi thu du cau theo de mau HSK 3.0: 40/60/70/70/72/82,
// dung ti le Nghe/Doc/Viet tung cap (L1 giu nguyen 16/20/4);
// (2) tu moi slice(50,54): 4 bo/80 the (2 HSK5 + 2 HSK6) (SUA 30/10 dot expand4: gioi han dung dot 3; dot 4 them 16 bo sau do), du 6 truong, 0 trung kho cu;
// (3) lo trinh chặng: zhStageSeq 31,60,68,54,49,52 (HSK5 47->49, HSK6 50->52);
// (4) man hub thi thu: HSK2 "du cau" + "Tong: 60 cau", HSK6 "Tong: 82 cau",
// HSK1 "Tong: 50 cau"; (5) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand3_hsk.js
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
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, zhEntrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, zhMockTests: [] });
{
  const totals = w.eval("[1,2,3,4,5,6,7].map(function(s){return zhMockBuild(s).total;}).join(',')");
  check("HSK dot 3: thi thu 40/60/80/100/100/101/91 (SUA 29/12 v327: +HSK7 91 cau ban B; SUA 01/11 dot noi-dung-giai-tri; SUA 17/11 v213: tong web theo ngan hang that)", totals === "40,60,80,100,100,101,91", totals);
  const parts = w.eval("[1,2,3,4,5,6,7].map(function(s){var m=zhMockBuild(s); return m.listen.n+'/'+m.read.n+'/'+m.write.n;}).join(' | ')");
  check("HSK dot 3: ti le Nghe/Doc/Viet L1 20/20/0 (SUA 17/11 v213: bo 10 Viet luyen them, de that cap 1 khong co Viet), L2 35/25/0, L3 40/30/10, L4 45/40/15, L5 45/45/10, L6 50/50/1 (SUA v214 (d): HSK4-6 du cau theo de mau HSK 3.0)",
    parts === "20/20/0 | 35/25/0 | 40/30/10 | 45/40/15 | 45/45/10 | 50/50/1 | 40/40/2", parts);
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); HSK dot 3: tong 561 bo / 14355 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 30/10 dot expand5: +21 bo; SUA 02/11 dot (e1): +9 bo/177 the; SUA 17/11 v213: +10 bo/200 the HSK6; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", tot.v === 561 && tot.vc === 14400, JSON.stringify(tot)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  const byHsk = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=o[s.hsk]||{sets:0,cards:0};o[s.hsk].sets++;o[s.hsk].cards+=s.cards.length;});return o;})()");
  check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: HSK5 2263->2266, HSK6 2683->2684 (+3 the HSK5, +1 the HSK6); HSK dot 3: HSK5 108 bo/2266 the, HSK6 132 bo/2688 the (SUA 30/10 dot expand7: moi cap +6 bo; SUA 17/11 v213: HSK6 +10 bo/200 the; SUA 19/11 v223: HSK5 80->123 bo, 1157->2001 the (+43 bo/844 the moi); SUA 19/11 v224: HSK6 108->131 bo, 2160->2611 the (+23 bo/451 the moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK5 +139, HSK6 +0 (2006->2145, 2618 khong doi)",
    byHsk.HSK5.sets === 108 && byHsk.HSK5.cards === 2273 && byHsk.HSK6.sets === 132 && byHsk.HSK6.cards === 2718, JSON.stringify(byHsk)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  check("HSK7 (SUA 29/12 v327): HSK 7-9 120 bo / 4696 the", byHsk.HSK7 && byHsk.HSK7.sets === 120 && byHsk.HSK7.cards === 4696, JSON.stringify(byHsk.HSK7));
}
{
  const nv = batchPortions(w.eval("__TEST_CONTENT.zhVocab"), 50, 54);
  check("SUA 31/12 v332: dot 3 81->82 do +1 the moi A12; HSK moi dot 3: 4 bo / 81 the (SUA 23/11 v243: +1 the doi chieu nghia GF, 80->81)", nv.length === 4 && nv.reduce((a, s) => a + s.cards.length, 0) === 82, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 3: the du 6 truong", nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)));
  check("HSK moi dot 3: 2 bo HSK5 + 2 bo HSK6, co ghi chu nhan cap gon (nhan la muc dat) [v106]",
    nv.filter(s => s.hsk === "HSK5").length === 2 && nv.filter(s => s.hsk === "HSK6").length === 2 &&
    nv.every(s => s.hskNote && s.hskNote.includes("mức đặt")));
  const oldHan = new Set(batchPortions(w.eval("__TEST_CONTENT.zhVocab"), 0, 50).flatMap((s) => s.cards.map((c) => c.han)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.han)).filter((x) => oldHan.has(x));
  check("HSK moi dot 3: trung tu kho cu chi 2 chu xoan oc v243 (出口,进口) (SUA 23/11 v243: the GF gfl=4 o kho cu trung han voi dot moi, theo thiet ke xoan oc)", JSON.stringify([...overlap].sort()) === JSON.stringify(["出口", "进口"].sort()), overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.han));
  check("HSK moi dot 3: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const seq = w.eval("[1,2,3,4,5,6,7].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); HSK dot 3: zhStageSeq 148,174,203,227,261,284; SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad); SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +2 bai Nghe (cap 3 +1, cap 4 +1) (SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 +2, chang 2 +1, chang 5 +2) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1) (SUA 29/11 v268: V13 +10 bai Doc + L11/L16 +6 muc van hoa) (SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang + bai Doc/Nghe/Viet moi) (SUA 31/10 dot expand18: chang 1 66->67 do +1 bai Nghe mock L1 nam trong kho) (SUA 31/10 dot 17: chang 1 +16, chang 2 +6, chang 3 +4, chang 4 +9, chang 5 +7, chang 6 +7 so voi ghim cu 50,60,75,86,111,130) (SUA 31/10 dot expand15: chang 1 +18, chang 4 +3, chang 5 +3) (SUA 02/11 dot (e1): chang 1 +3, chang 2 +1, chang 3 +5 bo tu vung) (SUA 15/11 v192: +6/+8/+15/+22/+13/+10 do +74 muc ngu phap; SUA 15/11 v194: +5/+6/+1/+2/+2/+2 do +18 muc ngu phap; SUA 17/11 v213: +0/+5/+7/+4/+3/+15 do +24 muc ngu phap +10 bo tu HSK6 chang 6; SUA v218: +25/+51/+46/+38/+43/+39 do +242 muc ngu phap; SUA 18/11 v219: chang 1 112->126 do +14 bo tu vung HSK1; SUA 19/11 v220: chang 2 137->164 do +27 bo tu vung HSK2; SUA 19/11 v221: chang 3 153->187 do +34 bo tu vung HSK3; SUA 19/11 v222: chang 4 176->213 do +37 bo HSK4; SUA 19/11 v223: chang 5 201->244 do +43 bo HSK5; SUA 19/11 v224: chang 6 225->248 do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) (SUA 23/11 v244: chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi v244-l2-52/53/54, v244-l3-47/48)", seq === "152,180,209,230,262,288,420", seq); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
}
{
  const app = w.document.querySelector("#app");
  w.eval("renderZhMock(document.querySelector('#app'), {hsk: 2, stage: 'hub'})");
  let t = app.textContent;
  check("HSK dot 3: hub HSK2 ghi du cau + Tong: 60 cau", t.includes("đủ câu") && t.includes("Tổng: 60 câu"), t.slice(0, 200));
  w.eval("renderZhMock(document.querySelector('#app'), {hsk: 6, stage: 'hub'})");
  t = app.textContent;
  check("HSK dot 3: hub HSK6 ghi du cau + Du 101 cau (SUA v214 (d): HSK6 du 101/101, Viet 1/1 bai luan; SUA 01/11 dot noi-dung-giai-tri: Viet 2->10)", t.includes("đủ câu") && t.includes("Đủ 101 câu"), t.slice(0, 200));
  w.eval("renderZhMock(document.querySelector('#app'), {hsk: 1, stage: 'hub'})");
  t = app.textContent;
  check("HSK dot 3: hub HSK1 Tong: 40 cau (SUA 01/11 dot noi-dung-giai-tri: +10 Viet luyen them; SUA 17/11 v213: ve 40 — bo 10 Viet luyen them, de that cap 1 khong co Viet)", t.includes("Tổng: 40 câu"), t.slice(0, 200));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("HSK dot 3: ID video cam = 0 ca 2 file",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
