// Test dot (e1) 02/11/2026: bu tu vung HSK cap 1-3 len 100% tich luy he E (300/500/1000, du 2 the/moc).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_e1_hsk.js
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
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const zv = w.eval("__TEST_CONTENT.zhVocab");
const byLevel = {};
zv.forEach(s => { (byLevel[s.hsk] = byLevel[s.hsk] || { sets: 0, cards: 0 }); byLevel[s.hsk].sets++; byLevel[s.hsk].cards += s.cards.length; });
let cum = 0; const cums = {};
[1, 2, 3, 4, 5, 6].forEach(st => { cum += byLevel["HSK" + st].cards; cums[st] = cum; });
check("E1 tong 441 bo / 9650 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; 237/4722 + 34 bo/678 the dot (e2) + 10 bo/200 the HSK6 v213; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 23/11 v243: +842 the doi chieu nghia GF, 8802->9644; SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", zv.length === 441 && zv.reduce((a, s) => a + s.cards.length, 0) === 9650, zv.length + "/" + zv.reduce((a, s) => a + s.cards.length, 0)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */
check("E1 cap 1: 31 bo / 682 the, tich luy 682 (vuot 300 dung 382; SUA 16/11 v201: +26 the HSK1 chang 1; SUA 18/11 v219: +14 bo/280 the HSK1); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the +23 (590->613); SUA 23/11 v243: +66 the doi chieu nghia GF (613->679), tich luy 613->679; SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; tich luy HSK 679/1612/2928/4698->681/1614/2932/4700; SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", byLevel.HSK1.sets === 31 && byLevel.HSK1.cards === 682 && cums[1] === 682, JSON.stringify(byLevel.HSK1) + " cum=" + cums[1]); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
check("E1 cap 2: 37 bo / 936 the, tich luy 1618 (vuot 500 dung 1118; SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e), tich luy 1617->1618; SUA 18/11 v219: cap 1 +280 the; SUA 19/11 v220: +27 bo/528 the HSK2); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the +27 (704->731), tich luy 1294->1344; SUA 23/11 v243: +202 the doi chieu nghia GF (731->933), tich luy 1344->1612; SUA 04/12 v280: tich luy HSK 679/1612/2928/4698->681/1614/2932/4700; SUA 06/12 v285: 933->934, tich luy 1614->1615, dung 1114->1115 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", byLevel.HSK2.sets === 37 && byLevel.HSK2.cards === 936 && cums[2] === 1618, JSON.stringify(byLevel.HSK2) + " cum=" + cums[2]); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
check("E1 cap 3: 54 bo / 1318 the, tich luy 2936 (vuot 1000 dung 1936; SUA 19/12 v308: tich luy 2935->2936 (+1 the 凳子 cap 2); SUA 18/11 v219: cap 1 +280 the; SUA 19/11 v220: cap 2 +528 the; SUA 19/11 v221: cap 3 +675 the); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the +24 (1073->1097), tich luy 2367->2441; SUA 23/11 v243: +219 the doi chieu nghia GF (1097->1316), tich luy 2441->2928; SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; tich luy HSK 679/1612/2928/4698->681/1614/2932/4700; SUA 06/12 v285: tich luy 2932->2933, dung 1932->1933 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", byLevel.HSK3.sets === 54 && byLevel.HSK3.cards === 1318 && cums[3] === 2936, JSON.stringify(byLevel.HSK3) + " cum=" + cums[3]); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
check("E1 cap 4-6 sau dot (e2): 1768/2263/2683 (780+218, 1280+320, 1800+200 v213; SUA v214: dedup -530 +500; SUA 19/11 v223: HSK5 1157->2006 the (+844 the moi); SUA 19/11 v224: HSK6 2160->2618 the (+451 the moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK4 +53, HSK5 +139, HSK6 +0 (1545->1598, 2006->2145); SUA 23/11 v243: +172/+118/+65 the doi chieu nghia GF (1598->1770, 2145->2263, 2618->2683); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768", byLevel.HSK4.cards === 1768 && byLevel.HSK5.cards === 2263 && byLevel.HSK6.cards === 2683, JSON.stringify(byLevel)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: HSK6 2160 -> 2611 the (+451 the moi); SUA 19/11 v223: HSK5 1157 -> 2001 the (+844 the moi); SUA 19/11 v222: HSK4 811 -> 1533 the (+722 the moi) */
const news = batchPortions(zv, 228, 237); /* SUA 21/11 v230: lay theo phan the bo cu */ // SUA 03/11 dot (e2): bo e1 van o idx 228-236, bo e2 noi sau (237-270), khong con o cuoi kho
check("E1 9 bo moi tai idx 228-236 (SUA 03/11 dot (e2): khong con o cuoi kho), 3 HSK1 + 1 HSK2 + 5 HSK3, 211 the (SUA 16/11 v201: set 229 +2 the HSK1 chang 1; SUA 21/11 v231: lap the +3, 179->182; SUA 23/11 v243: +29 the doi chieu nghia GF, 182->211)",
  news.length === 9 && news.filter(s => s.hsk === "HSK1").length === 3 && news.filter(s => s.hsk === "HSK2").length === 1 && news.filter(s => s.hsk === "HSK3").length === 5 && news.reduce((a, s) => a + s.cards.length, 0) === 211,
  news.map(s => s.hsk + ":" + s.cards.length).join(","));
let badField = [], badTone = [], badEx = [], badCol = [];
news.forEach(s => s.cards.forEach(c => {
  if (!(c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)) badField.push(c.han);
  if (!TONE.test(c.pinyin || "")) badTone.push(c.han + ":" + c.pinyin);
  if (!(c.ex || "").includes(c.han)) badEx.push(c.han);
  if (!(c.col || "").includes(c.han)) badCol.push(c.han);
}));
check("E1 bo moi du 6 truong, pinyin co dau thanh, vi du + cum deu chua dung chu Han", !badField.length && !badTone.length && !badEx.length && !badCol.length, JSON.stringify({ badField, badTone, badEx, badCol }));
const oldHan = new Set(); batchPortions(zv, 0, 228).forEach(s => s.cards.forEach(c => oldHan.add(c.han)));
const dupOld = []; news.forEach(s => s.cards.forEach(c => { if (oldHan.has(c.han)) dupOld.push(c.han); }));
const seen = new Set(), dupIn = []; news.forEach(s => s.cards.forEach(c => { if (seen.has(c.han)) dupIn.push(c.han); seen.add(c.han); }));
check("E1 trung voi kho cu chi 44 chu xoan oc v243 (4 cu v231: 鱼,太阳,车票,到达 + 40 moi do the v243 lap lai tu kho cu, theo thiet ke xoan oc) va 0 trung noi bo (SUA 21/11 v231: lap the dung lai tu kho cu, theo thiet ke xoan oc; SUA 23/11 v243: +40 chu — the GF gfl=1/2/3 chen vao 9 bo e1 hoac vao kho cu)", JSON.stringify([...dupOld].sort()) === JSON.stringify(["累", "病人", "看病", "身体", "生病", "休息", "医院", "裤子", "裙子", "衬衫", "背包", "短裤", "电话", "电脑", "电视", "手机", "衣服", "鱼", "太阳", "风", "花", "树", "天气", "下雨", "假期", "节日", "休假", "车票", "到达", "地铁站", "观光", "价格", "商品", "市场", "现金", "消费", "支付", "气象", "预报", "及格", "留学", "消极", "胆小", "性格"].sort()) && !dupIn.length, JSON.stringify({ dupOld, dupIn }));
check("E1 moi bo moi co hskNote ghi ro nhan cap la muc dat chu de", news.every(s => typeof s.hskNote === "string" && s.hskNote.includes("mức đặt chủ đề")), news.map(s => s.hskNote).join(" | ").slice(0, 200));
const seqLen = {}; for (let st = 1; st <= 6; st++) seqLen[st] = w.eval("zhStageSeq(" + st + ").length");
check("SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); E1 buoc chang 148/174/203/227/261/284; SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad); SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +2 bai Nghe (cap 3 +1, cap 4 +1) (SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 133->135, chang 2 172->173, chang 5 239->241 do +5 bai Doc; SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1) (SUA 29/11 v268: V13 +10 bai Doc + L11/L16 +6 muc van hoa) (SUA 21/11 v230: gop bo) (chang 1-3 nhu e1; chang 4-6 tang theo dot (e2); SUA 15/11 v192: +6/+8/+15/+22/+13/+10 do +74 muc ngu phap; SUA 15/11 v194: +5/+6/+1/+2/+2/+2 do +18 muc ngu phap; SUA 17/11 v213: +0/+5/+7/+4/+3/+15 do +24 muc ngu phap +10 bo tu HSK6 chang 6; SUA v218: +25/+51/+46/+38/+43/+39 do +242 muc ngu phap; SUA 18/11 v219: chang 1 112->127 do +14 bo tu vung HSK1; SUA 19/11 v220: chang 2 137->165 do +27 bo tu vung HSK2; SUA 19/11 v221: chang 3 153->188 do +34 bo tu vung HSK3; SUA 19/11 v222: chang 4 176->214 do +38 bo HSK4; SUA 19/11 v223: chang 5 201->245 do +43 bo HSK5; SUA 19/11 v224: chang 6 225->249 do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) (SUA 23/11 v244: chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi)", seqLen[1] === 148 && seqLen[2] === 174 && seqLen[3] === 203 && seqLen[4] === 227 && seqLen[5] === 261 && seqLen[6] === 284, JSON.stringify(seqLen)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
let orphan = [];
for (let st = 1; st <= 3; st++) {
  const keys = new Set(w.eval("zhStageSeq(" + st + ")").filter(it => it.target.lesson.type === "zhVocab").map(it => it.target.lesson.setKey));
  news.forEach((s, i) => { const k = "zhvocab:" + news[i].newIdx; /* SUA 21/11 v230: chi so moi sau gop */ if (s.hsk === "HSK" + st && !keys.has(k)) orphan.push(k); });
}
check("E1 0 bo moi mo coi (deu nam trong zhStageSeq dung chang)", !orphan.length, orphan.join(","));
const ct = w.eval("zhChapterTestCount(1)");
check("E1 cong chang 1: 147 buoc, can 118 (80%); SUA 21/12 v311 L-08: tong 137->147, can 110->118 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); tong 147 = seq1-1 (148-1), can ceil(147*0.8)=118; SUA 19/12 v308: tong 135->137, can 108->110 (+2 buoc zhRad) (SUA 05/12 v283: tong 134->135 do +1 bai Doc V13 chang 1, can 108 khong doi (tong 135 = seq1-1, can ceil(135*0.8)=108); SUA 01/12 v270 V13: tong 132->134, can 106->108 do +2 bai tranh chuyen the chang 1; tong 134 = seq1-1, can ceil(134*0.8)=108) (SUA 01/12 v269: tong 131->132, can 105->106 do +1 buoc gateway Pinyin dau chang 1; tong 132 = seq1-1, can ceil(132*0.8)=106) (SUA 29/11 v268: tong 131 = seq1-1, can ceil(131*0.8)=105) (SUA 15/11 v192: 76->82 do +6 muc ngu phap chang 1; SUA 15/11 v194: 82->87 do +5 muc ngu phap chang 1; SUA v218: 87->112, can 70->90 do +25 muc ngu phap chang 1; SUA 18/11 v219: 112->126, can 90->101 do +14 bo tu vung HSK1 chang 1); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", ct.total === 147 && ct.need === 118, JSON.stringify(ct)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
