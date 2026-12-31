// Test dot bo sung 12 HSK 30/10/2026.
// Assert: (1) tong that: 228 bo/4545 the; theo cap: HSK1 13/245, HSK2 9/180,
// HSK3 20/400, HSK4 39/780, HSK5 64/1280, HSK6 83/1660; zhStageSeq 32,60,75,83,108,130;
// (2) tu moi dot 12 slice(187): 41 bo/820 the (SUA v215 (a): +92 the vao slice, 728 -> 820) (HSK5 x11, HSK6 x30), du 6 truong + hskNote gon (nhan la muc dat), vi du/cum chua dung chu Han,
// vi du tieng Viet khong lan chu Han, 0 trung cum/vi du kho cu (so TRUC TIEP
// moi-vs-cu theo chu Han), 0 trung chu Han trong dot moi;
// (3) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand12_hsk.js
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
  const tot = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0)})");
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); HSK dot 12: tong 561 bo / 14355 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 03/11 dot (e2); SUA 17/11 v213: +10 bo/200 the HSK6; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", tot.v === 561 && tot.vc === 14400, JSON.stringify(tot)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  const byHsk = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=o[s.hsk]||{sets:0,cards:0};o[s.hsk].sets++;o[s.hsk].cards+=s.cards.length;});return o;})()");
  check("HSK dot 12: HSK1 31/682, HSK2 37/936; SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e) (SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK1 +23, HSK2 +27 (590->613, 704->731); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 06/12 v285: 933->934 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
    byHsk.HSK1.sets === 31 && byHsk.HSK1.cards === 682 && byHsk.HSK2.sets === 37 && byHsk.HSK2.cards === 936, JSON.stringify(byHsk)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  check("SUA 30/12 v328: HSK4 1768->1769 (+1 the moi); HSK dot 12: HSK3 54/1318, HSK4 79/1769 (SUA 03/11 dot (e2)); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK3 +24, HSK4 +53 (1073->1097, 1545->1598); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768",
    byHsk.HSK3.sets === 54 && byHsk.HSK3.cards === 1320 && byHsk.HSK4.sets === 79 && byHsk.HSK4.cards === 1775, JSON.stringify(byHsk)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: HSK4 50 -> 87 bo, 811 -> 1533 the (+37 bo/722 the moi) */
  check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: HSK5 2263->2266, HSK6 2683->2684 (+3 the HSK5, +1 the HSK6); HSK dot 12: HSK5 108/2266, HSK6 132/2688 (SUA 03/11 dot (e2); SUA 17/11 v213: HSK6 +10 bo/200 the; SUA 19/11 v223: HSK5 80->123 bo, 1157->2001 the (+43 bo/844 the moi); SUA 19/11 v224: HSK6 108->131 bo, 2160->2611 the (+23 bo/451 the moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK5 +139, HSK6 +0 (2006->2145, 2618 khong doi)",
    byHsk.HSK5.sets === 108 && byHsk.HSK5.cards === 2273 && byHsk.HSK6.sets === 132 && byHsk.HSK6.cards === 2718, JSON.stringify(byHsk)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  check("HSK7 (SUA 29/12 v327): HSK 7-9 120 bo / 4696 the", byHsk.HSK7 && byHsk.HSK7.sets === 120 && byHsk.HSK7.cards === 4696, JSON.stringify(byHsk.HSK7));
  const seq = w.eval("[1,2,3,4,5,6,7].map(function(s){return zhStageSeq(s).length;}).join(',')");
  check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); HSK dot 12: zhStageSeq 148,174,203,227,261,284; SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad); SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +2 bai Nghe (cap 3 +1, cap 4 +1) (SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 +2, chang 2 +1, chang 5 +2) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1) (SUA 29/11 v268: V13 +10 bai Doc + L11/L16 +6 muc van hoa) (SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang + bai Doc/Nghe/Viet moi) (SUA 31/10 dot expand18: chang 1 66->67 do +1 bai Nghe mock L1 nam trong kho) (SUA 31/10 dot 17: chang 1 +16, chang 2 +6, chang 3 +4, chang 4 +9, chang 5 +7, chang 6 +7 so voi ghim cu 50,60,75,86,111,130) (SUA 31/10 dot expand15: chang 1 +18, chang 4 +3, chang 5 +3) (SUA 02/11 dot (e1): chang 1 +3, chang 2 +1, chang 3 +5 bo tu vung) (SUA 15/11 v192: +6/+8/+15/+22/+13/+10 do +74 muc ngu phap; SUA 15/11 v194: +5/+6/+1/+2/+2/+2 do +18 muc ngu phap; SUA 17/11 v213: +0/+5/+7/+4/+3/+15 do +24 muc ngu phap +10 bo tu HSK6 chang 6; SUA v218: +25/+51/+46/+38/+43/+39 do +242 muc ngu phap; SUA 18/11 v219: chang 1 112->126 do +14 bo tu vung HSK1; SUA 19/11 v220: chang 2 137->164 do +27 bo tu vung HSK2; SUA 19/11 v221: chang 3 153->187 do +34 bo tu vung HSK3; SUA 19/11 v222: chang 4 176->213 do +37 bo HSK4; SUA 19/11 v223: chang 5 201->244 do +43 bo HSK5; SUA 19/11 v224: chang 6 225->248 do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) (SUA 23/11 v244: chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi v244-l2-52/53/54, v244-l3-47/48)", seq === "152,180,209,230,262,288,420", seq); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
}
{
  const nv = batchPortions(w.eval("__TEST_CONTENT.zhVocab"), 187, 228); // SUA 02/11 dot (e1): ghim dung batch dot 12 (187-227); kho sau do noi them 9 bo e1 o 228-236
  check("SUA 31/12 v332: dot the 721->735 do +4/+2/+14 the moi A12 (ZH); HSK moi dot 12: 41 bo / 735 the (slice 187-228; SUA 02/11 dot (e1): ghim dung batch; SUA v215 (a): +92 the, 728 -> 820; SUA v216 (1): dedup HSK1-5 -145 the); SUA 21/11 v231: lap the +22, 678->700; SUA 23/11 v243: +21 the doi chieu nghia GF, 700->721", nv.length === 41 && nv.reduce((a, s) => a + s.cards.length, 0) === 735, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("HSK moi dot 12: 11 bo HSK5 + 30 bo HSK6",
    nv.filter(s => s.hsk === "HSK4").length === 0 &&
    nv.filter(s => s.hsk === "HSK5").length === 11 &&
    nv.filter(s => s.hsk === "HSK6").length === 30);
  check("HSK moi dot 12: the du 6 truong + hskNote gon (nhan la muc dat)",
    nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv) &&
      s.hskNote && s.hskNote.includes("mức đặt")));
  check("HSK moi dot 12: vi du chua dung chu Han, cum chua dung chu Han",
    nv.every((s) => s.cards.every((c) => c.ex.includes(c.han) && c.col.includes(c.han))));
  check("HSK moi dot 12: vi du tieng Viet khong lan chu Han",
    nv.every((s) => s.cards.every((c) => !/[\u4e00-\u9fff]/.test(c.exv))));
  const oldByHan = {};
  batchPortions(w.eval("__TEST_CONTENT.zhVocab"), 0, 187).forEach((s) => s.cards.forEach((c) => {
    (oldByHan[c.han] = oldByHan[c.han] || []).push(c);
  }));
  const badCol = [], badEx = [];
  nv.forEach((s) => s.cards.forEach((c) => {
    const olds = oldByHan[c.han] || [];
    if (olds.some((o) => o.col === c.col)) badCol.push(c.han);
    if (olds.some((o) => o.ex === c.ex)) badEx.push(c.han);
  }));
  check("HSK moi dot 12: trung cum dung kho cu chi 15 chu xoan oc v231/v243 (so TRUC TIEP moi-vs-cu theo chu Han; SUA 21/11 v231: lap the dung lai cum kho cu, theo thiet ke xoan oc; SUA 23/11 v243: +选手, 舞台 do the v243 gfl=3 o kho cu lap lai cum cua the dot 12)", JSON.stringify([...badCol].sort()) === JSON.stringify(["企业", "利润", "投资", "品牌", "广告", "合同", "谈判", "发展", "停车", "写作", "收获", "惩罚", "中介", "选手", "舞台"].sort()), badCol.join(","));
  check("HSK moi dot 12: trung vi du dung kho cu chi 1 chu xoan oc v231 (so TRUC TIEP moi-vs-cu theo chu Han; SUA 21/11 v231: lap the dung lai vi du kho cu, theo thiet ke xoan oc)", JSON.stringify([...badEx].sort()) === JSON.stringify(["谈判"].sort()), badEx.join(","));
  check("HSK moi dot 12: 0 trung chu Han trong tung bo",
    nv.every((s) => new Set(s.cards.map((c) => c.han)).size === s.cards.length));
  const batchByHan = {};
  nv.forEach((s) => s.cards.forEach((c) => { (batchByHan[c.han] = batchByHan[c.han] || []).push(c); }));
  const batchDup = Object.values(batchByHan).some((arr) =>
    new Set(arr.map((c) => c.col)).size !== arr.length || new Set(arr.map((c) => c.ex)).size !== arr.length);
  check("HSK moi dot 12: 0 trung cum/vi du theo chu Han trong dot moi", !batchDup);
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("HSK dot 12: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
