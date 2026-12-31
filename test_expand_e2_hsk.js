// Test dot (e2) 03/11/2026: bu tu vung HSK cap 4-6 len 100% tich luy he E (2026/3626/5426),
// ngu phap cap 5-6 tu 8 len 10 tram, viet doan cap 5-6 moi cap +2 bai (kind free).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_e2_hsk.js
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
[1, 2, 3, 4, 5, 6, 7].forEach(st => { cum += byLevel["HSK" + st].cards; cums[st] = cum; }); /* SUA 29/12 v327: +cap 7 HSK7 (cums[1..6] khong doi) */
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); E2 tong 561 bo / 14346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; 237/4722 + 34 bo/678 the dot (e2) + 10 bo/200 the HSK6 v213; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 23/11 v243: +842 the doi chieu nghia GF, 8802->9644; SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  zv.length === 561 && zv.reduce((a, s) => a + s.cards.length, 0) === 14400, /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  zv.length + "/" + zv.reduce((a, s) => a + s.cards.length, 0));
check("SUA 31/12 v332: tich luy cap 3 2936->2938 do HSK3 1318->1320 (+2 the A12); E2 cap 1-3: cap 1 len 682 the, tich luy 682/1618/2938; SUA 19/12 v308: tich luy 1617->1618, 2935->2936 (+1 the 凳子 cap 2) (SUA 18/11 v219: cap 1 +14 bo/280 the; SUA 19/11 v220: cap 2 +27 bo/528 the; SUA 19/11 v221: cap 3 +34 bo/675 the); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK1 +23, HSK2 +27, HSK3 +24 (590->613, 704->731, 1073->1097), tich luy 590/1294/2367->613/1344/2441; SUA 23/11 v243: +66/+202/+219 the doi chieu nghia GF, tich luy 613/1344/2441->679/1614/2932; SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; tich luy HSK 679/1612/2928/4698->681/1614/2932/4700; SUA 06/12 v285: tich luy 1614->1615, 2932->2933 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  byLevel.HSK1.cards === 682 && byLevel.HSK2.cards === 936 && byLevel.HSK3.cards === 1320 &&
  cums[1] === 682 && cums[2] === 1618 && cums[3] === 2938, JSON.stringify(cums)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
check("SUA 31/12 v332: cap 4 1769->1775 (+6 the A12), tich luy 4705->4713; SUA 30/12 v328: cap 4 1768->1769, tich luy 4704->4705 (+1 the moi); E2 cap 4: 79 bo / 1775 the, tich luy 4713; SUA 19/12 v308: tich luy 4704; SUA 19/12 v308: tich luy 4703->4704 (+1 the 凳子 cap 2)->4704 (+1 the 凳子 cap 2) (SUA v216 (1): dedup HSK1-5 -188 the; SUA 16/11 v201: +26 the HSK1 chang 1; SUA 18/11 v219: cap 1 +280 the; SUA 19/11 v220: cap 2 +528 the; SUA 19/11 v221: cap 3 +675 the); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the +53 (1545->1598), tich luy 3912->4039; SUA 23/11 v243: +172 the doi chieu nghia GF (1598->1770), tich luy 4039->4698; SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; tich luy HSK 679/1612/2928/4698->681/1614/2932/4700; SUA 06/12 v285: tich luy 4700->4701 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  byLevel.HSK4.sets === 79 && byLevel.HSK4.cards === 1775 && cums[4] === 4713, JSON.stringify(byLevel.HSK4) + " cum=" + cums[4]); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v222: HSK4 50 -> 87 bo, 811 -> 1533 the, tich luy 3162 -> 3884 */
check("SUA 31/12 v332: cap 5 2266->2273 (+7 the A12), tich luy 6971->6986; SUA 30/12 v328: cap 5 2263->2266, tich luy 6967->6971 (+3 the moi); E2 cap 5: 108 bo / 2273 the (SUA 21/11 v230: 124->108 do gop bo), tich luy 6971; SUA 19/12 v308: tich luy 6971; SUA 19/12 v308: tich luy 6966->6967 (+1 the 凳子 cap 2)->6967 (+1 the 凳子 cap 2) (SUA v216 (1): dedup HSK1-5 -448 the; SUA 18/11 v219: cap 1 +280 the; SUA 19/11 v220: cap 2 +528 the; SUA 19/11 v221: cap 3 +675 the; SUA 19/11 v223: cap 5 +844 the); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the +139 (2006->2145), tich luy 5918->6184; SUA 23/11 v243: +118 the doi chieu nghia GF (2145->2263), tich luy 6184->6961; SUA 04/12 v280: tich luy 6961->6963 do +美国/美国人 vao bo 267 HSK1 (迟到 chuyen HSK4->HSK3 khong doi tong tich luy); SUA 06/12 v285: tich luy 6963->6964 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  byLevel.HSK5.sets === 108 && byLevel.HSK5.cards === 2273 && cums[5] === 6986, JSON.stringify(byLevel.HSK5) + " cum=" + cums[5]); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v223: tich luy cap 5: 5041 -> 5885 (+844 the HSK5 moi); SUA 19/11 v222: tich luy cap 5: 4319 -> 5041 (+722 the HSK4 moi) */
check("SUA 31/12 v332: cap 6 2688->2718 (+30 the A12), tich luy 9659->9704; SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5), tich luy 9655->9659; SUA 30/12 v328: cap 6 2683->2684, tich luy 9650->9655 (+1 the moi); E2 cap 6: 132 bo / 2688 the, tich luy 9659; SUA 19/12 v308: tich luy 9650; SUA 19/12 v308: tich luy 9649->9650 (+1 the 凳子 cap 2)->9650 (+1 the 凳子 cap 2) (SUA 17/11 v213: +10 bo/200 the HSK6; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: cap 1 +280 the; SUA 19/11 v220: cap 2 +528 the; SUA 19/11 v221: cap 3 +675 the; SUA 19/11 v223: cap 6 +844 the; SUA 19/11 v224: cap 6 +451 the); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: lap the HSK6 +0, tich luy 8536->8802; SUA 23/11 v243: +65 the doi chieu nghia GF (2618->2683), tich luy 8802->9644; SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)",
  byLevel.HSK6.sets === 132 && byLevel.HSK6.cards === 2718 && cums[6] === 9704, JSON.stringify(byLevel.HSK6) + " cum=" + cums[6]); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: tich luy cap 6: 8045 -> 8496 (+451 the HSK6 moi); SUA 19/11 v223: tich luy cap 6: 7201 -> 8045 (+844 the HSK5 moi); SUA 19/11 v222: tich luy cap 6: 6479 -> 7201 (+722 the HSK4 moi) */
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); E2 cap 7 (SUA 29/12 v327): 120 bo / 4696 the, tich luy 14355 (cums[6] 9650->9655)",
  byLevel.HSK7.sets === 120 && byLevel.HSK7.cards === 4696 && cums[7] === 14400, JSON.stringify(byLevel.HSK7) + " cum=" + cums[7]);
const news = batchPortions(zv, 237, 271); /* SUA 21/11 v230: lay theo phan the bo cu */ // SUA 17/11 v213: gioi han dung 34 bo dot (e2) — 10 bo HSK6 moi cua v213 nam o idx 271-280, khong thuoc dot (e2)
check("E2 34 bo moi o cuoi kho (idx 237-270), 11 HSK4 + 16 HSK5 + 7 HSK6, 690 the (SUA 17/11 v213: slice gioi han 237-270; 10 bo HSK6 moi nam sau 271; SUA 21/11 v231: lap the +2, 678->680; SUA 23/11 v243: +10 the doi chieu nghia GF chen vao bo mong, 680->690)",
  news.length === 34 && news.filter(s => s.hsk === "HSK4").length === 11 && news.filter(s => s.hsk === "HSK5").length === 16 &&
  news.filter(s => s.hsk === "HSK6").length === 7 && news.reduce((a, s) => a + s.cards.length, 0) === 690,
  news.map(s => s.hsk + ":" + s.cards.length).join(","));
check("E2 so the tung bo dot (e2): cap 4 20/21, cap 5 20/21/22, cap 6 20/21 — tong 690 (SUA 23/11 v243: the GF chen vao bo mong: cap 4 co 4 bo 20->21, cap 5 co 3 bo 20->21 + 1 bo 20->22 (附件, 二维码), cap 6 co 1 bo 20->21; truoc v243: deu 20 the, tong 680)",
  JSON.stringify(news.map(s => s.cards.length)) === JSON.stringify([20, 21, 20, 21, 20, 20, 21, 21, 20, 20, 20, 21, 20, 20, 21, 21, 20, 20, 20, 20, 20, 20, 22, 20, 20, 20, 20, 20, 20, 20, 20, 20, 21, 20]),
  news.map(s => s.hsk + ":" + s.cards.length).join(","));
/* SUA 07/12 v286: 3 the dong-tu + tan-ngu tach roi trong vi du (cau truc tach dong-tan tu nhien):
   转发邮件 (ex dung 转发 ... 邮件), 上传照片 (上传 ... 照片), 报销车费 (车费 ... 报销) — vi du van dung
   du 2 thanh phan cua tu, chi khong lien nhau; col van chua du chu Han lien nhau. */
const EX_SPLIT_OK = { "转发邮件": ["转发", "邮件"], "上传照片": ["上传", "照片"], "报销车费": ["报销", "车费"] };
let badField = [], badTone = [], badEx = [], badCol = [], badExv = [];
news.forEach(s => s.cards.forEach(c => {
  if (!(c.han && c.pinyin && c.vi && c.col && c.ex && c.exv)) badField.push(c.han);
  if (!TONE.test(c.pinyin || "")) badTone.push(c.han + ":" + c.pinyin);
  if (!(c.ex || "").includes(c.han) && !(EX_SPLIT_OK[c.han] || []).every(p => (c.ex || "").includes(p))) badEx.push(c.han);
  if (!(c.col || "").includes(c.han)) badCol.push(c.han);
  if (/[\u4e00-\u9fff]/.test(c.exv || "")) badExv.push(c.han);
}));
check("E2 bo moi du 6 truong, pinyin co dau thanh, vi du + cum deu chua dung chu Han, exv thuan tieng Viet",
  !badField.length && !badTone.length && !badEx.length && !badCol.length && !badExv.length,
  JSON.stringify({ badField, badTone, badEx, badCol, badExv }));
const oldHan = new Set(); batchPortions(zv, 0, 237).forEach(s => s.cards.forEach(c => oldHan.add(c.han)));
const starterHan = new Set(w.eval("ZH_STARTER.cards.map(c=>c.han)"));
const dupOld = [], dupStarter = []; news.forEach(s => s.cards.forEach(c => { if (oldHan.has(c.han)) dupOld.push(c.han); if (starterHan.has(c.han)) dupStarter.push(c.han); }));
const seen = new Set(), dupIn = []; news.forEach(s => s.cards.forEach(c => { if (seen.has(c.han)) dupIn.push(c.han); seen.add(c.han); }));
check("E2 trung voi kho cu chi 11 chu xoan oc v243, 0 trung bo khoi dong, trung noi bo chi 附件 (SUA 23/11 v243: the GF lap lai tu kho cu / trong dot, theo thiet ke xoan oc; dupOld: 8 the GF chen cuoi bo + 发言人/取款机/幼儿园 la the cu nay trung do v243 chen vao kho cu; dupIn 附件: HSK4 cu + HSK5 GF)", JSON.stringify([...dupOld].sort()) === JSON.stringify(["发言人", "演讲", "取款机", "节省", "伙伴", "装修", "倡导", "幼儿园", "物业", "商标", "互动"].sort()) && !dupStarter.length && JSON.stringify([...dupIn].sort()) === JSON.stringify(["附件"]), JSON.stringify({ dupOld, dupStarter, dupIn }));
check("E2 moi bo moi co hskNote ghi ro nhan cap la muc dat chu de, khong mao nhan de cuong HSK 3.0",
  news.every(s => typeof s.hskNote === "string" && s.hskNote.includes("mức đặt chủ đề") && s.hskNote.includes("HSK 3.0")),
  news.map(s => s.hskNote).join(" | ").slice(0, 200));
// Ngu phap + Viet
const gram = w.eval("ZH_GRAMMAR"), write = w.eval("ZH_WRITE");
check("E2 ngu phap tong 543 (428 cu + 115 HSK 7-9 moi), cap 5 = 71, cap 6 = 69 (+3), cap 7 = 97 (SUA 29/12 v327: 428->543 do +115 muc hsk25-*, phan bo chang 51/89/88/78/71/69/97; SUA 15/11 v192: +13 cap 5, +10 cap 6; SUA 15/11 v194: +2 cap 5, +2 cap 6; SUA 17/11 v213: +3 cap 5, +5 cap 6, +5 cap 2, +7 cap 3, +4 cap 4; SUA v218: 181->423 do +242 muc ngu phap; SUA 23/11 v244: 423->428 do +5 muc moi)",
  gram.length === 543 && /* SUA 29/12 v327: 428->543 do +115 muc HSK 7-9 */ gram.filter(g => g.stage === 5).length === 71 && gram.filter(g => g.stage === 6).length === 69 && gram.filter(g => g.stage === 7).length === 97,
  "tong=" + gram.length + " L5=" + gram.filter(g => g.stage === 5).length + " L6=" + gram.filter(g => g.stage === 6).length + " L7=" + gram.filter(g => g.stage === 7).length);
const newGram = gram.filter(g => (g.id || "").indexOf("e2-") === 0);
check("E2 4 tram ngu phap moi dung id e2-, moi tram 6 cau quiz, dap an trong khoang, khong trung chu diem cu",
  newGram.length === 4 && newGram.every(g => g.quiz.length === 6 && g.quiz.every(q => q.a >= 0 && q.a < q.o.length)) &&
  ["连…都…", "只有…才…", "之所以…是因为…", "以免"].every(t => newGram.some(g => g.title.indexOf(t) >= 0)) &&
  !gram.filter(g => (g.id || "").indexOf("e2-") !== 0).some(g => ["连…都…", "只有…才…", "之所以…是因为…", "以免"].some(t => g.title.indexOf(t) >= 0)),
  newGram.map(g => g.id + ":" + g.title).join(" | "));
check("E2 viet cap 5 = 13, cap 6 = 20 (SUA v214 (d): moi cap +1 bai Viet mock: cap 5 +zhWrite:68, cap 6 +zhWrite:69; truoc: moi cap +2 bai viet doan kind free)",
  write.filter(x => x.stage === 5).length === 13 && write.filter(x => x.stage === 6).length === 20,
  "L5=" + write.filter(x => x.stage === 5).length + " L6=" + write.filter(x => x.stage === 6).length);
const newWrite = write.filter(x => (x.id || "").indexOf("e2-") === 0);
check("E2 4 bai viet moi dung id e2-, kind free, du prompt/model/analysis/phrases",
  newWrite.length === 4 && newWrite.every(x => x.kind === "free" && x.prompt && x.model && x.analysis && (x.phrases || []).length >= 3),
  newWrite.map(x => x.id + ":" + x.title).join(" | "));
// Lo trinh / kiem tra / mock
const seqLen = {}; for (let st = 1; st <= 7; st++) seqLen[st] = w.eval("zhStageSeq(" + st + ").length"); /* SUA 29/12 v327: +chang 7 */
check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); E2 buoc chang 152/180/209/230/262/288/219 (SUA 29/12 v327: +chang 7 219 buoc; chang 2 +5, chang 3 +5, chang 4 +2, chang 6 +3 do 18 muc ngu phap moi); SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad); SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +2 bai Nghe (cap 3 +1, cap 4 +1) (SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 133->135, chang 2 172->173, chang 5 239->241 do +5 bai Doc; SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin; SUA 29/11 v268: V13 +10 bai Doc + L11/L16 +6 muc van hoa) (SUA 21/11 v230: gop bo) (chang 4 +11 bo tu; chang 5 +16 tu +2 ngu phap +2 viet; chang 6 +7 tu +2 ngu phap +2 viet; SUA 15/11 v192: +6/+8/+15/+22/+13/+10 do +74 muc ngu phap; SUA 15/11 v194: +5/+6/+1/+2/+2/+2 do +18 muc ngu phap; SUA 17/11 v213: +0/+5/+7/+4/+3/+15 do +24 muc ngu phap +10 bo tu HSK6 chang 6; SUA v218: +25/+51/+46/+38/+43/+39 do +242 muc ngu phap; SUA 18/11 v219: chang 1 112->127 do +14 bo tu vung HSK1; SUA 19/11 v220: chang 2 137->165 do +27 bo tu vung HSK2; SUA 19/11 v221: chang 3 153->188 do +34 bo tu vung HSK3; SUA 19/11 v222: chang 4 176->214 do +38 bo HSK4; SUA 19/11 v223: chang 5 201->245 do +43 bo HSK5; SUA 19/11 v224: chang 6 225->249 do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) (SUA 23/11 v244: chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi)",
  seqLen[1] === 152 && seqLen[2] === 180 && seqLen[3] === 209 && seqLen[4] === 230 && seqLen[5] === 262 && seqLen[6] === 288 && seqLen[7] === 420, JSON.stringify(seqLen)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
let orphan = [];
for (let st = 4; st <= 6; st++) {
  const keys = new Set(w.eval("zhStageSeq(" + st + ")").filter(it => it.target.lesson.type === "zhVocab").map(it => it.target.lesson.setKey));
  news.forEach((s, i) => { const k = "zhvocab:" + news[i].newIdx; /* SUA 21/11 v230: chi so moi sau gop */ if (s.hsk === "HSK" + st && !keys.has(k)) orphan.push(k); });
}
check("E2 0 bo moi mo coi (deu nam trong zhStageSeq dung chang)", !orphan.length, orphan.join(","));
const g4 = w.eval("zhChapterTestCount(4)"), g5 = w.eval("zhChapterTestCount(5)"), g6 = w.eval("zhChapterTestCount(6)");
check("E2 cong 80%: chang 4 can 184/229 (SUA 29/12 v327: seq4 228->230); SUA 05/12 v284: chang 4 tong 225->226, can 180->181 do +1 bai Nghe cap 4, chang 5 can 209/261, chang 6 can 230/287 (SUA 29/12 v327: seq6 285->288) (SUA 05/12 v283: chang 4 tong 213->225 can 171->180, chang 5 tong 240->260 can 192->208, chang 6 tong 262->283 can 210->227 do V13 + van hoa S4 (tong = seq-1, can = ceil(tong*0.8)); SUA 01/12 v270 V13: chang 5 tong 238->240, can 191->192 do +2 bai HSK5 P1; (SUA 29/11 v268: tong = seq-1, can = ceil(tong*0.8)) (SUA 21/11 v230: 214->205, 245->229 do gop 32 bo) (SUA 15/11 v192: tong +22/+13/+10 do +74 muc ngu phap) (SUA 15/11 v194: +5/+6/+1/+2/+2/+2 do +18 muc ngu phap) (SUA 17/11 v213: tong +4/+3/+15 theo +ngu phap/+tu HSK6; SUA v218: +38/+43/+39 do +242 muc ngu phap; SUA 19/11 v222: chang 4 176/141 -> 213/171 do +37 bo HSK4; SUA 19/11 v223: chang 5 201/161 -> 244/196 do +43 bo HSK5; SUA 19/11 v224: chang 6 225/180 -> 248/199 do +23 bo HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)",
  g4.total === 229 && g4.need === 184 && g5.total === 261 && g5.need === 209 && g6.total === 287 && g6.need === 230,
  JSON.stringify({ g4, g5, g6 })); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
let ctOk = true, ctDet = "";
for (let st = 1; st <= 6; st++) { const t = w.eval("zhChapterTestQuestions(" + st + ")").reduce((a, p) => a + p.qs.length, 0); if (t !== 30) { ctOk = false; ctDet += "L" + st + ":" + t + " "; } }
check("E2 kiem tra cuoi chang van 30 cau/chang", ctOk, ctDet);
const mockExp = { 1: [20, 20, 0, 40], 2: [35, 25, 0, 60], 3: [40, 30, 10, 80], 4: [45, 40, 15, 100], 5: [45, 45, 10, 100], 6: [50, 50, 1, 101] }; // SUA 17/11 v213: lat cat + tong theo ngan hang that; HSK1 bo 10 Viet luyen them (de that cap 1 khong co Viet)
let mOk = true, mDet = "";
for (let st = 1; st <= 6; st++) { const m = w.eval("zhMockBuild(" + st + ")"); const e = mockExp[st]; if (!(m.listen.n === e[0] && m.read.n === e[1] && m.write.n === e[2] && m.total === e[3])) { mOk = false; mDet += "L" + st + ":" + m.listen.n + "/" + m.read.n + "/" + m.write.n + "/" + m.total + " "; } }
check("E2 mock so cau Nghe/Doc/Viet/tong 40/60/80/100/100/101 (bai viet doan free khong tinh vao cau mock trac nghiem) (SUA 17/11 v213: tong web theo ngan hang that)",
  mOk, mDet);
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
