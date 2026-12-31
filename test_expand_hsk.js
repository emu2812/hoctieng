// Test dot mo rong HSK 30/10/2026 (chi append, khong sua noi dung cu).
// Assert: (1) so luong that sau va: zhVocab 37 bo/740 the, ngu phap 52 tram,
// doc 42 bai, nghe 47 bai, Viet cap 6 len 7 mo-dun; (2) phan moi du truong,
// dap an trong khoang, giai thich day du, 0 trung trong dot moi; cum cua the
// moi khong trung cum cua the cu cung tu (tu cot loi lap lai co chu y thi
// cum/vi du phai moi); (3) thi thu moi cap >=50% so cau thi that
// (40/60/70/70/72/82), kiem tra cuoi chang 16 cau x 6 cap, thi thu HSK1 mo;
// (4) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand_hsk.js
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
const C = w.__TEST_CONTENT;
{
  const d = w.eval("({v: __TEST_CONTENT.zhVocab.length, vc: __TEST_CONTENT.zhVocab.reduce((a,s)=>a+s.cards.length,0), g: ZH_GRAMMAR.length, r: ZH_READING.length, l: ZH_LISTENING.length, w6: ZH_WRITE.filter((x)=>x.stage===6).length})");
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); HSK sau va: zhVocab 561 bo / 14355 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 30/10 dot expand5: +21 bo; truoc do dot expand4: 70/1385; SUA 02/11 dot (e1): +9 bo/177 the; SUA 03/11 dot (e2): +34 bo/678 the; SUA 17/11 v213: +10 bo/200 the HSK6; SUA v214: dedup -530 +500 = 1970, 100->108 bo; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo/280 the HSK1; SUA 19/11 v220: +27 bo/528 the HSK2; SUA 19/11 v221: +34 bo/675 the HSK3; SUA 19/11 v223: +43 bo/844 the HSK5; SUA 19/11 v224: +23 bo/451 the HSK6); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v231: +266 the lap vao 50 bo mong (441 bo khong doi, 8536->8802 the); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", d.v === 561 && d.vc === 14400, JSON.stringify(d)); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */
  const byHsk7 = w.eval("(function(){var o={};__TEST_CONTENT.zhVocab.forEach(function(s){o[s.hsk]=o[s.hsk]||{sets:0,cards:0};o[s.hsk].sets++;o[s.hsk].cards+=s.cards.length;});return o;})()");
  check("HSK7 (SUA 29/12 v327): HSK 7-9 120 bo / 4696 the", byHsk7.HSK7 && byHsk7.HSK7.sets === 120 && byHsk7.HSK7.cards === 4696, JSON.stringify(byHsk7.HSK7));
  check("SUA 30/12 v328: doc 103->161, nghe 131->167 (+58 bai Doc +36 doan Nghe chặng 7); HSK sau va: ngu phap 543, doc 161, nghe 167 (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0); SUA 21/12 v311: doc 97->103 (+6 bai Doc L-08), nghe 127->131 (+4 bai Nghe L-08); SUA 05/12 v284: nghe 125->127 do +2 bai Nghe v284 (cap 3 +1, cap 4 +1) (SUA 05/12 v283: doc 89->97, nghe 69->125 do V13 + van hoa S4; SUA 01/12 v270 V13: doc 84->89, +5 bai Doc — 2 bai HSK5 P1 + 3 bai tranh chuyen the) (SUA 29/11 v268: doc 72->84, +10 bai Doc V13 +2 bai Doc van hoa s1-cha/s6-changcheng) (SUA 31/10 dot 17: cu 52/51/52; SUA 31/10 dot expand18: nghe 60->61 do +1 bai Nghe mock L1; SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1; SUA 03/11 dot (e2): ngu phap +4; SUA 15/11 v192: ngu phap 65->139, +74 muc HSK; SUA 15/11 v194: ngu phap 139->157, +18 muc HSK; SUA 17/11 v213: ngu phap 157->181, +24 muc; SUA v214 (d): nghe 63->67 do +4 bai Nghe mock; SUA v218: ngu phap 181->423 do +242 muc; SUA 23/11 v244: ngu phap 423->428 do +5 muc moi)", d.g === 543 && d.r === 161 && d.l === 167, JSON.stringify(d));
  check("HSK sau va: Viet cap 6 len 20 mo-dun (SUA 31/10 dot 17: cu 7; SUA 03/11 dot (e2): +2 bai Viet tu do; SUA v214 (d): +1 bai Viet mock zhWrite:69)", d.w6 === 20, String(d.w6));
  const per = [1, 2, 3, 4, 5, 6].map((s) => w.eval("({g: ZH_GRAMMAR.filter((x)=>x.stage===" + s + ").length, r: ZH_READING.filter((x)=>x.stage===" + s + ").length, l: ZH_LISTENING.filter((x)=>x.stage===" + s + ").length})"));
  check("HSK sau va: cap 1 co 51/22/17 (SUA 29/12 v327: ngu phap 48->51 do +3 muc moi chang 1); (SUA 21/12 v311: doc 16->22 (+6 bai Doc L-08), nghe 13->17 (+4 bai Nghe L-08); SUA 05/12 v283: doc 15->16 do +1 bai Doc V13; SUA 01/12 v270 V13: doc 13->15, +2 bai tranh chuyen the chang 1) (SUA 29/11 v268: doc 12->13, +s1-cha) (ngu phap/doc/nghe) (SUA 31/10 dot 17: cu 5/5/5; SUA 31/10 dot expand18: nghe 10->11; SUA 01/11 dot noi-dung-giai-tri: +cum 7; SUA 15/11 v192: ngu phap 12->18; SUA 15/11 v194: ngu phap 18->23; SUA v218: ngu phap 23->48 do +25 muc)", per[0].g === 51 && per[0].r === 22 && per[0].l === 17, JSON.stringify(per[0]));
  check("HSK sau va: cap 2 co 89/14/10 (SUA 29/12 v327: ngu phap 84->89 do +5 muc moi chang 2); (SUA 05/12 v283: doc 13->14 do +1 bai Doc V13; SUA 01/12 v270 V13: doc 12->13, +1 bai tranh chuyen the chang 2) (SUA 31/10 dot 17: cu 11/9/10; SUA 15/11 v192: ngu phap 11->19; SUA 15/11 v194: ngu phap 19->25; SUA 17/11 v213: ngu phap 25->30; SUA v218: ngu phap 30->81 do +51 muc; SUA 23/11 v244: ngu phap 81->84 do +3 muc moi v244-l2-52/53/54)", per[1].g === 89 && per[1].r === 14 && per[1].l === 10, JSON.stringify(per[1]));
  check("HSK sau va: cap 3 co 88/15/21 (SUA 29/12 v327: ngu phap 83->88 do +5 muc moi chang 3); SUA 05/12 v284: nghe 20->21 do +1 bai Nghe v284 cap 3 (SUA 05/12 v283: doc 14->15, nghe 10->20 do V13; SUA 29/11 v268: doc 12->14, +2 tiankong V13) (SUA 31/10 dot 17: cu 11/9/10; SUA 15/11 v192: ngu phap 12->27; SUA 15/11 v194: ngu phap 27->28; SUA 17/11 v213: ngu phap 28->35; SUA v218: ngu phap 35->81 do +46 muc; SUA 23/11 v244: ngu phap 81->83 do +2 muc moi v244-l3-47/48)", per[2].g === 88 && per[2].r === 15 && per[2].l === 21, JSON.stringify(per[2]));
  check("HSK sau va: cap 4 co 78/16/22 (SUA 29/12 v327: ngu phap 76->78 do +2 muc moi chang 4); SUA 05/12 v284: nghe 21->22 do +1 bai Nghe v284 cap 4 (SUA 05/12 v283: doc 14->16 do V13 + van hoa S4, nghe 13->21 do V13; SUA 29/11 v268: doc 12->14, +2 paixu V13) (SUA 31/10 dot 17: cu 9/10/8; SUA 15/11 v192: ngu phap 10->32; SUA 15/11 v194: ngu phap 32->34; SUA 17/11 v213: ngu phap 34->38; SUA v214 (d): nghe 10->11 do +1 bai Nghe mock v214-s4-l-doive; SUA v218: ngu phap 38->76 do +38 muc)", per[3].g === 78 && per[3].r === 16 && per[3].l === 22, JSON.stringify(per[3]));
}
{
  const nv = batchPortions(C.zhVocab, 27, 50); /* SUA 21/11 v230: lay theo phan the bo cu */ // SUA 30/10 dot expand3: gioi han batch cu (4 bo moi nam o 50-53)
  check("SUA 31/12 v332: HSK moi 439->441 do +2 the moi A12 trong slice (do lai bang probe batchPortions); HSK moi: 23 bo / 439 the (13 bo dot mo rong cu + 10 bo dot expand2; SUA 16/11 v201: +20 the HSK1 chang 1 o slice 27-50; SUA 21/11 v231: lap the +48, 355->403; SUA 23/11 v243: +35 the doi chieu nghia GF, 403->438; SUA 04/12 v280: 438->439 do 迟到 chuyen vao bo 33 trong slice (HSK4->HSK3))", nv.length === 23 && nv.reduce((a, s) => a + s.cards.length, 0) === 441, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("SUA 31/12 v332: dot 1 187->188 do +1 the moi A12 trong batch (do lai bang probe batchPortions 27-37); HSK moi dot 1: 10 bo / 187 the (SUA 16/11 v201: +4 the HSK1 chang 1: set 27 +2, 29 +1, 30 +1; SUA 21/11 v231: lap the +35, 138->173; SUA 23/11 v243: +13 the doi chieu nghia GF, 173->186; SUA 04/12 v280: 186->187 do 迟到 chuyen vao bo 33 trong batch (HSK4->HSK3))", batchPortions(C.zhVocab, 27, 37).length === 10 && batchPortions(C.zhVocab, 27, 37).reduce((a, s) => a + s.cards.length, 0) === 188);
  check("HSK moi dot 2: 3 bo HSK1 / 71 the (SUA 30/10 dot expand2: gioi han slice 37-40, 10 bo moi nam o 40-49; SUA 16/11 v201: +16 the HSK1 chang 1: set 37 +6, 38 +8, 39 +2; SUA 21/11 v231: lap the +3, 61->64; SUA 23/11 v243: +7 the doi chieu nghia GF, 64->71)", batchPortions(C.zhVocab, 37, 40).length === 3 && batchPortions(C.zhVocab, 37, 40).reduce((a, s) => a + s.cards.length, 0) === 71);
  check("HSK moi: vi du deu chua dung chu Han cua the", nv.every((s) => s.cards.every((c) => (c.ex || "").includes(c.han))));
  check("HSK1 co 31 bo (16 cu + 14 bo v219); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the)", C.zhVocab.filter((s) => s.hsk === "HSK1").length === 31); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the) */
  const fieldsOk = nv.every((s) => s.cards.every((c) => c.han && c.pinyin && c.vi && c.col && c.ex && c.exv));
  check("HSK moi: the du 6 truong (han/pinyin/vi/col/ex/exv)", fieldsOk);
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.han));
  const d1 = batchPortions(C.zhVocab, 27, 37).flatMap((x) => x.cards.map((c) => c.han));
  const d2 = batchPortions(C.zhVocab, 37, 40).flatMap((x) => x.cards.map((c) => c.han));
  const dupAll = allNew.filter((h, i) => allNew.indexOf(h) !== i);
  const dupD1 = [...new Set(d1.filter((h, i) => d1.indexOf(h) !== i))].sort(); /* SUA 21/11 v231: trung noi bo dot 1 chi chu xoan oc lap lai lien bo */
  check("HSK dot 1 noi bo chi trung 2 chu xoan oc v231+v243 (交通,颜色) (SUA 21/11 v231: lap the dung lai tu bo khac trong dot, theo thiet ke xoan oc; SUA 23/11 v243: them 交通 do the GF lap lai)", JSON.stringify(dupD1) === JSON.stringify(["交通", "颜色"]), dupD1.join(","));
  check("HSK dot 2 noi bo 0 trung tu", new Set(d2).size === d2.length);
  check("HSK dot mo rong cu gop chi trung 11 chu xoan oc (SUA 21/11 v231: them 右,左,颜色 do lap the; cu 3 chu; SUA 23/11 v243: them 交通,卖,地图,贵,钱包 do the GF lap lai, theo thiet ke xoan oc) (SUA 30/10 dot expand2: chi tinh slice 27-40; trung cua dot expand2 ghim rieng o test_expand2_hsk theo luat cum/vi du phai khac)", [...new Set(batchPortions(C.zhVocab, 27, 40).flatMap((x) => x.cards.map((c) => c.han)).filter((h, i, a) => a.indexOf(h) !== i))].sort().join(",") === "交通,医生,卖,右,地图,左,市场,斤,贵,钱包,颜色");
  // Cum moi khong trung cum cu cung tu (tu cot loi duoc lap lai nhung cum/vi du phai moi)
  const oldCols = {};
  batchPortions(C.zhVocab, 0, 27).forEach((s) => s.cards.forEach((c) => { (oldCols[c.han] = oldCols[c.han] || new Set()).add(c.col); }));
  const dupCol = nv.flatMap((s) => s.cards).filter((c) => oldCols[c.han] && oldCols[c.han].has(c.col));
  check("HSK moi: cum chi trung cum cu cung tu o 22 cum xoan oc v231 (SUA 21/11 v231: lap the dung lai cum kho cu, theo thiet ke xoan oc; SUA 07/12 v286: 21->22 do them 季节:换季节 xoan oc khac chu de cung cap HSK2->HSK3, QĐ-0612-25(1)(B))", JSON.stringify(dupCol.map((c) => c.han + ":" + c.col).sort()) === JSON.stringify(["牛奶:喝牛奶", "茶:喝茶", "水果:吃水果", "饿:我饿了", "渴:我渴了", "米饭:吃米饭", "包子:吃包子", "便宜:很便宜", "鞋:一双鞋", "公共汽车:坐公共汽车", "地铁:坐地铁", "自行车:骑自行车", "火车:坐火车", "飞机:坐飞机", "船:坐船", "左:左边", "右:右边", "办公室:在办公室", "公园:去公园", "空气:新鲜空气", "污染:空气污染", "季节:换季节"].sort()), dupCol.map((c) => c.han + ":" + c.col).join(","));
  const g = w.eval("ZH_GRAMMAR.slice(42, 52)"); // SUA 31/10 dot 17: siet lat cat ve dung 10 tram dot cu (chi so 42-51); 8 tram dot 17 nam sau 52, ghim rieng o test_expand17_hsk — tien le nhu slice Doc 32-42 va Nghe 37-47 trong chinh file nay
  check("HSK moi: 10 tram x >=6 cau (SUA 23/11 v244: chule idx 50, 6->7 cau do FIX them quiz doi chieu GF)", g.length === 10 && g.every((x) => x.quiz.length >= 6), g.map((x) => (x.quiz || []).length).join(","));
  const gOk = g.every((x) => x.quiz.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("HSK moi: dap an ngu phap trong khoang + giai thich", gOk);
  const r = w.eval("ZH_READING.slice(32, 42)"); // SUA 30/10 dot expand3: gioi han batch cu (3 bai moi nam sau 42)
  check("HSK moi: 10 bai Doc / 50 cau", r.length === 10 && r.reduce((a, x) => a + x.questions.length, 0) === 50, String(r.reduce((a, x) => a + x.questions.length, 0)));
  const rOk = r.every((x) => x.questions.every((q) => q.o && q.a >= 0 && q.a < q.o.length && q.why));
  check("HSK moi: dap an Doc trong khoang + giai thich", rOk);
  const l = w.eval("ZH_LISTENING.slice(37, 47)"); // SUA 30/10 dot expand3: gioi han batch cu (5 doan moi nam sau 47)
  check("HSK moi: 10 bai Nghe / 40 cau (SUA dot 2: them cau hoi thu 4 moi bai)", l.length === 10 && l.reduce((a, x) => a + x.questions.length, 0) === 40, String(l.reduce((a, x) => a + x.questions.length, 0)));
}
{
  // Thi thu moi cap >= 50% so cau thi that (HSK 3.0 theo de mau: 40/60/70/70/72/82)
  const real = { 1: 40, 2: 60, 3: 70, 4: 70, 5: 72, 6: 82 };
  for (let s = 1; s <= 6; s++) {
    const m = w.eval("zhMockBuild(" + s + ")");
    const pct = Math.round(m.total / real[s] * 100);
    check("Thi thu HSK" + s + ": " + m.total + "/" + real[s] + " = " + pct + "% (>=50%)", m.total * 2 >= real[s], m.listen.n + "/" + m.read.n + "/" + m.write.n + "=" + m.total);
  }
  const ct = [1, 2, 3, 4, 5, 6].map((s) => w.eval("zhChapterTestQuestions(" + s + ").reduce((a,p)=>a+p.qs.length,0)"));
  check("Kiem tra cuoi chang HSK: 30 cau x 6 cap (SUA 30/10 dot expand2: 10+10+10)", ct.every((x) => x === 30), ct.join(","));
  w.eval("renderZhMock(document.getElementById('app'), {hsk:1, stage:'hub'})");
  const appHTML = w.document.getElementById("app").innerHTML;
  check("Thi thu HSK1 mo (hub co tong cau, khong con chan 'chua co')", appHTML.includes("Thi thử HSK1") && appHTML.includes("Tổng: 40 câu") && !appHTML.includes("chặng này chưa đủ phân hệ"), appHTML.slice(0, 200)); /* SUA 01/11 dot noi-dung-giai-tri: HSK1 40 -> 50 (+10 Viet luyen them); SUA 17/11 v213: HSK1 ve 40 cau — bo 10 Viet luyen them, de that cap 1 khong co Viet */
}
{
  const src = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  const found = BANNED.filter((id) => src.includes(id));
  check("ID video cam = 0", found.length === 0, found.join(","));
}
console.log("\nTONG EXPAND HSK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
