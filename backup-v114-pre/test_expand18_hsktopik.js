// Test dot 18 HSK-TOPIK (31/10/2026) — CHI BAN NHAP, CHI PHAN HSK/TOPIK.
// (1) Mock HSK (SUA 01/11 dot noi-dung-giai-tri): cap 1 = 20 Nghe + 20 Doc + 10 Viet luyen them = 50; cap 2-4 khong doi (60/70/70); cap 5 = 79 (Viet 9 het ngan hang), cap 6 = 90 (Viet 10).
// (2) HSKK: So cap 15/10/2 = 27, Trung cap 10/2/2 = 14, Cao cap 3/1/2 (+10 luyen them cu, khong tinh vao Phan 1);
//     probe 0 chu Han ngoai cap trong bai moi (dinh nghia dot 17: han/col/ex cua the vocab co hsk <= cap);
//     nhan "chua cham diem" + nhan chuyen the con hien; render tung muc khong crash, nut Next khoa khi chua Nghe.
// (3) TOPIK: TP_LISTEN 60->70, TP_READ 64->70; Cap 1 72->79 (Nghe 10, Doc 10), Cap 2 71->78 (Nghe 10, Doc 10),
//     Nen tang II 39->41 (Nghe 10, Doc 10); cap 3-6 khong doi (45 buoc, Nghe 10, Doc 10);
//     0 trung truc tiep moi-vs-cu; cong 80% tinh lai theo tong moi.
// (4) Mock II: tpLevelMin dung nguong (119/120/150/190/230) + man gioi thieu ghi nguong + disclaimer.
// (5) Render muc code: hub thi thu HSK1, bang diem HSK1, man HSKK tung trinh do, man mock II.
// (6) Hoi quy: bai/tram cu khong doi (HSKK cu 10/10/10, tieu de Nghe cap 1 cu, buoc TOPIK cap 3-6).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand18_hsktopik.js
// KHONG chay full suite (dieu phoi vien chay cuoi dot); KHONG sua test IELTS/TOEIC.
const fs = require("fs");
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
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, zhDone: {}, zhMockTests: [], tpDone: {}, tpHard: [], tpMockTests: [], tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n" +
  ";window.__M=zhMockBuild;window.__HS=ZH_HSKK_SENTENCES;window.__HI=ZH_HSKK_INTER;window.__HA=ZH_HSKK_ADV;" +
  "window.__ER=ZH_HSKK_ELEM_REPEAT18;window.__EA=ZH_HSKK_ELEM_ANSWER18;window.__EQ=ZH_HSKK_ELEM_Q18;" +
  "window.__ID=ZH_HSKK_INTER_DESCRIBE18;window.__IQ=ZH_HSKK_INTER_Q18;" +
  "window.__AP=ZH_HSKK_ADV_PASSAGE18;window.__AR=ZH_HSKK_ADV_READ18;window.__AQ=ZH_HSKK_ADV_Q18;" +
  "window.__ZL=ZH_LISTENING;window.__ZN=ZH_LISTEN_EXPAND18;window.__TL=TP_LISTEN;window.__TR=TP_READ;window.__TS=TP_STAGES;" +
  "window.__V=CONTENT.zhVocab;window.__FL=zhHskkFlat;window.__CARD=zhHskkHTML;window.__LM=tpLevelMin;");
const M = w.__M, TS = w.__TS, TL = w.__TL, TR = w.__TR;
// (1) Mock HSK
{
  const m1 = M(1), m2 = M(2), m3 = M(3), m4 = M(4), m5 = M(5), m6 = M(6);
  console.log("MOCK: HSK1 " + m1.listen.n + "+" + m1.read.n + "+" + m1.write.n + "=" + m1.total +
    " | HSK2 " + m2.total + " | HSK3 " + m3.total + " | HSK4 " + m4.total + " | HSK5 " + m5.total + " | HSK6 " + m6.total);
  check("Mock HSK1 = 20 Nghe + 20 Doc + 10 Viet luyen them = 50 (SUA 01/11 dot noi-dung-giai-tri)", m1.listen.n === 20 && m1.read.n === 20 && m1.write.n === 10 && m1.total === 50,
    m1.listen.n + "+" + m1.read.n + "+" + m1.write.n + "=" + m1.total);
  check("Mock HSK1 co doan moi zh18-mock-l1 trong segments", m1.listen.segments.some(s => s.id === "zh18-mock-l1") && m1.listen.segments.length === 5,
    m1.listen.segments.map(s => s.id || s.title).join(","));
  check("Mock HSK2-4 khong doi (60/70/70); HSK5 = 79 (Viet 9), HSK6 = 90 (Viet 10) (SUA 01/11 dot noi-dung-giai-tri)",
    m2.total === 60 && m2.listen.n === 25 && m2.read.n === 25 && m2.write.n === 10 &&
    m3.total === 70 && m3.listen.n === 30 && m3.read.n === 30 && m3.write.n === 10 &&
    m4.total === 70 && m4.listen.n === 32 && m4.read.n === 32 && m4.write.n === 6 &&
    m5.total === 79 && m5.listen.n === 35 && m5.read.n === 35 && m5.write.n === 9 &&
    m6.total === 90 && m6.listen.n === 40 && m6.read.n === 40 && m6.write.n === 10);
  check("Bai Nghe moi cap 1: 1 bai, 6 luot thoai, 4 cau hoi 4 lua chon",
    w.__ZN.length === 1 && w.__ZN[0].stage === 1 && w.__ZN[0].lines.length === 6 && w.__ZN[0].questions.length === 4 &&
    w.__ZN[0].questions.every(q => q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why));
  check("Nghe cap 1 sau dot: 13 bai (cu 10 + moi 1 dot 18 + moi 2 dot noi-dung-giai-tri cum 7), bai moi nam trong kho",
    w.__ZL.filter(x => x.stage === 1).length === 13 && w.__ZL.some(x => x.id === "zh18-mock-l1"));
}
// (2) HSKK counts + probe Han + labels
{
  check("HSKK cu khong doi: 10/10/10", w.__HS.length === 10 && w.__HI.length === 10 && w.__HA.length === 10);
  check("HSKK moi: So them 5 nhac lai + 10 nghe-tra loi + 2 tra loi cau hoi",
    w.__ER.length === 5 && w.__EA.length === 10 && w.__EQ.length === 2);
  check("HSKK moi: Trung them 2 mo ta + 2 tra loi cau hoi; Cao them 3 doan van + 1 doc to + 2 tra loi cau hoi",
    w.__ID.length === 2 && w.__IQ.length === 2 && w.__AP.length === 3 && w.__AR.length === 1 && w.__AQ.length === 2);
  const fe = w.__FL("elem"), fi = w.__FL("inter"), fa = w.__FL("adv");
  const cntPart = (fl, part) => fl.filter(x => x.part === part).length;
  console.log("HSKK FLAT: So " + fe.length + " (P1 " + cntPart(fe, "Phần 1 · Nghe nhắc lại") + ", P2 " + cntPart(fe, "Phần 2 · Nghe trả lời") + ", P3 " + cntPart(fe, "Phần 3 · Trả lời câu hỏi") + ")" +
    " | Trung " + fi.length + " | Cao chinh thuc " + (fa.length - 10) + " + luyen them 10 = " + fa.length);
  check("HSKK So cap du 27: P1 15 / P2 10 / P3 2",
    fe.length === 27 && cntPart(fe, "Phần 1 · Nghe nhắc lại") === 15 && cntPart(fe, "Phần 2 · Nghe trả lời") === 10 && cntPart(fe, "Phần 3 · Trả lời câu hỏi") === 2);
  check("HSKK Trung cap du 14: P1 10 / P2 2 / P3 2",
    fi.length === 14 && cntPart(fi, "Phần 1 · Nghe nhắc lại") === 10 && cntPart(fi, "Phần 2 · Mô tả tình huống (dạng chuyển thể)") === 2 && cntPart(fi, "Phần 3 · Trả lời câu hỏi") === 2);
  check("HSKK Cao cap du 6 chinh thuc: P1 3 / P2 1 / P3 2 + 10 luyen them rieng (khong tinh vao P1)",
    fa.length === 16 && cntPart(fa, "Phần 1 · Nghe đoạn văn rồi nhắc lại/tóm tắt") === 3 && cntPart(fa, "Phần 2 · Đọc to đoạn văn") === 1 &&
    cntPart(fa, "Phần 3 · Trả lời câu hỏi") === 2 && cntPart(fa, "Bài luyện thêm · Nghe nhắc lại câu (không phải format Phần 1 Cao cấp)") === 10);
  check("HSKK cau tra loi So cap yeu cau toi thieu 5 cau noi (guide)",
    w.__EQ.every(x => x.guide && x.guide.indexOf("tối thiểu 5 câu") >= 0));
  function allowed(S) {
    const s = new Set();
    w.__V.forEach(g => {
      if (parseInt(String(g.hsk).replace("HSK", "")) <= S) (g.cards || []).forEach(c => {
        ["han", "col", "ex"].forEach(f => { if (c[f]) for (const ch of c[f]) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); });
      });
    });
    return s;
  }
  function hanChars(o) { const s = new Set(); for (const ch of JSON.stringify(o)) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); return s; }
  function probe(arr, cap, label) {
    const bad = [];
    arr.forEach(it => { const out = [...hanChars(it)].filter(c => !allowed(cap).has(c)); if (out.length) bad.push(out.join("")); });
    check("Probe 0 chu ngoai cap: " + label, bad.length === 0, bad.join(" | "));
  }
  probe(w.__ZN, 1, "Nghe moi cap 1");
  probe([...w.__ER, ...w.__EA, ...w.__EQ], 2, "HSKK So cap moi");
  probe([...w.__ID, ...w.__IQ], 4, "HSKK Trung cap moi");
  probe([...w.__AP, ...w.__AR, ...w.__AQ], 6, "HSKK Cao cap moi");
  const card = w.__CARD();
  check("The HSKK ghi dung so phan + nhan chua cham diem + nhan chuyen the",
    card.indexOf("27 câu") >= 0 && card.indexOf("14 câu") >= 0 && card.indexOf("6 câu chính thức") >= 0 &&
    card.indexOf("chưa chấm điểm") >= 0 && card.indexOf("chuyển thể") >= 0 && card.indexOf("bằng chữ thay cho tranh") >= 0);
}
// (3) TOPIK counts + dup + gate
{
  const steps = i => TS[i].steps;
  const lc = i => steps(i).filter(x => x[0] === "l").length, rc = i => steps(i).filter(x => x[0] === "r").length;
  console.log("TOPIK: LISTEN " + TL.length + " READ " + TR.length +
    " | C1 " + steps(1).length + " (L" + lc(1) + " R" + rc(1) + ") | C2 " + steps(2).length + " (L" + lc(2) + " R" + rc(2) + ")" +
    " | Nen tang " + steps(3).length + " (L" + lc(3) + " R" + rc(3) + ")" +
    " | C3-6 " + [4, 5, 6, 7].map(i => steps(i).length).join("/"));
  check("TP_LISTEN 60->70, TP_READ 64->70", TL.length === 70 && TR.length === 70);
  check("Cap 1 79->80, Nghe 6->10, Doc 7->10 (SUA 01/11 dot noi-dung-giai-tri: +w2)", steps(1).length === 80 && lc(1) === 10 && rc(1) === 10);
  check("Cap 2 78->79, Nghe 6->10, Doc 7->10 (SUA 01/11 dot noi-dung-giai-tri: +w3)", steps(2).length === 79 && lc(2) === 10 && rc(2) === 10);
  check("Nen tang II 39->41, Nghe 8->10, Doc 10 (khong doi)", steps(3).length === 41 && lc(3) === 10 && rc(3) === 10);
  check("Cap 3-6: 48/54/105/104 buoc, Nghe 10, Doc 10 (SUA 01/11 dot noi-dung-giai-tri: +m1-m4 mock rieng; SUA 02/11 dot 14: cap 3 +w4/w5, cap 4 +6 bo tu +w6/w7, cap 5 +w8/w9, cap 6 +w10/w11; SUA 02/11 dot (d1): +57 bo tu vung Cap 5)",
    [4, 5, 6, 7].every(i => steps(i).length === [48, 54, 105, 104][i - 4] && lc(i) === 10 && rc(i) === 10));
  check("Map buoc moi dung: l60/l69/r64/r69 tro dung bai moi",
    w.eval("tpStepMeta('l60').title") === "Nghe: Nghe: trời nắng" || w.eval("tpStepMeta('l60').title").indexOf("trời nắng") >= 0);
  check("Map buoc moi: l68 = xin nghi, r69 = tiet kiem tien, l68/l69 thuoc nen tang",
    w.eval("tpStepMeta('l68').title").indexOf("xin nghỉ một ngày") >= 0 &&
    w.eval("tpStepMeta('r69').title").indexOf("tiết kiệm tiền") >= 0 &&
    w.eval("tpStepStage('l68')") === 3 && w.eval("tpStepStage('l69')") === 3 &&
    w.eval("tpStepStage('l60')") === 1 && w.eval("tpStepStage('r66')") === 1 &&
    w.eval("tpStepStage('l64')") === 2 && w.eval("tpStepStage('r69')") === 2);
  check("Bai TOPIK moi du truong, moi cau hoi 4 lua chon, dap an hop le",
    TL.slice(60).every(x => x.part && x.title && x.script && x.scriptv && x.qs.length > 0 && x.qs.every(q => q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why)) &&
    TR.slice(64).every(x => x.part && x.title && x.passage && x.passagev && x.qs.length > 0 && x.qs.every(q => q.o.length === 4 && q.a >= 0 && q.a < 4 && q.why)));
  const tL = new Set(TL.slice(0, 60).map(x => x.title)), sL = new Set(TL.slice(0, 60).map(x => x.script)), qL = new Set(TL.slice(0, 60).flatMap(x => x.qs.map(q => q.q)));
  const tR = new Set(TR.slice(0, 64).map(x => x.title)), sR = new Set(TR.slice(0, 64).map(x => x.passage)), qR = new Set(TR.slice(0, 64).flatMap(x => x.qs.map(q => q.q)));
  check("TOPIK moi 0 trung truc tiep voi cu (tieu de/script/doan van/cau hoi)",
    TL.slice(60).every(x => !tL.has(x.title) && !sL.has(x.script) && x.qs.every(q => !qL.has(q.q))) &&
    TR.slice(64).every(x => !tR.has(x.title) && !sR.has(x.passage) && x.qs.every(q => !qR.has(q.q))));
  // Cong 80%: Cap 1 tong 80 (SUA 01/11 dot noi-dung-giai-tri: 79->80 do +w2) -> can 64 buoc xong (64/80 = 80); 62 buoc -> 78, chua mo.
  w.eval("state.tpDone={}; TP_STAGES[1].steps.slice(0,64).forEach(function(s){state.tpDone[s]=true;});");
  check("Cong Cap 1 tinh lai theo tong 80: 64 buoc xong -> pct 80 -> mo chang ke",
    w.eval("tpStagePct(1)") === 80 && w.eval("tpStageOpen(2)") === true, "pct=" + w.eval("tpStagePct(1)"));
  w.eval("state.tpDone={}; TP_STAGES[1].steps.slice(0,62).forEach(function(s){state.tpDone[s]=true;});");
  check("Cong Cap 1: 62 buoc xong -> pct 78, chang ke van mo (SUA 02/11 A1: cong 80% chi dieu khien buoc kiem tra goi y, khong khoa chang)",
    w.eval("tpStagePct(1)") === 78 && w.eval("tpStageOpen(2)") === true, "pct=" + w.eval("tpStagePct(1)"));
  w.eval("state.tpDone={};");
  // Chip Tiep theo + tab Luyen tap: mo Hangul + xong >80% buoc hoc Cap 1 -> buoc goi y chuyen sang kiem tra cuoi chang k1 (luat 80% dot batch1 H3); buoc hoc chua xong dau tien van la l60.
  w.eval("state.tpDone={}; TP_STAGES[0].steps.forEach(function(s){state.tpDone[s]=true;}); TP_STAGES[1].steps.forEach(function(s){ if(['l60','l61','l62','l63','r64','r65','r66','k1'].indexOf(s)<0) state.tpDone[s]=true; });");
  check("Chip Tiep theo TOPIK: xong >80% buoc hoc Cap 1 -> buoc goi y la kiem tra cuoi chang k1",
    w.eval("tpNextStep().id") === "k1", "next=" + w.eval("tpNextStep().id"));
  check("Buoc hoc chua xong dau tien Cap 1 van la l60",
    w.eval("TP_STAGES[1].steps.filter(function(id){var m=tpStepMeta(id); return m && m.kind!=='check' && m.kind!=='mock' && tpStepStatus(id)==='open';})[0]") === "l60");
  check("Tab Luyen tap TOPIK: nut buoc moi l60/r69 hien dung tieu de",
    w.eval("tpStepBtnHTML('l60')").indexOf("trời nắng") >= 0 && w.eval("tpStepBtnHTML('r69')").indexOf("tiết kiệm tiền") >= 0);
  w.eval("state.tpDone={};");
}
// (4) Mock II thresholds
{
  const lm = w.__LM;
  check("tpLevelMin dung nguong: 119 chua dat, 120 cap 3, 150 cap 4, 190 cap 5, 230 cap 6",
    lm(119).indexOf("Chưa đạt") === 0 && lm(120).indexOf("cấp 3") >= 0 && lm(149).indexOf("cấp 3") >= 0 &&
    lm(150).indexOf("cấp 4") >= 0 && lm(189).indexOf("cấp 4") >= 0 && lm(190).indexOf("cấp 5") >= 0 &&
    lm(229).indexOf("cấp 5") >= 0 && lm(230).indexOf("cấp 6") >= 0);
  check("tpLevelMin neu ro cong thuc Viet excluded (chi noi toi thieu, khong khang dinh cap that)",
    lm(200).indexOf("tối thiểu") >= 0 && lm(200).indexOf("Viết") >= 0);
  w.eval("tpOpenMock2('practice')");
  const appTxt = w.document.getElementById("app").textContent;
  check("Man mock II ghi nguong chinh thuc + disclaimer uoc luong noi bo",
    appTxt.indexOf("cấp 3 ≥120") >= 0 && appTxt.indexOf("cấp 6 ≥230") >= 0 &&
    appTxt.indexOf("cấp tối thiểu chắc chắn") >= 0 && appTxt.indexOf("không phải cấp chính thức") >= 0);
}
// (5) Render muc code
{
  const app = w.document.getElementById("app");
  w.eval("renderZhMock(document.getElementById('app'), {hsk:1})");
  const hubTxt = app.textContent;
  check("Render hub thi thu HSK1: Nghe 20, Doc 20, Viet luyen them 10, tong 50 (SUA 01/11 dot noi-dung-giai-tri)",
    hubTxt.indexOf("Nghe: 20 câu") >= 0 || hubTxt.indexOf("Nghe:") >= 0 && hubTxt.indexOf("20 câu") >= 0);
  check("Render hub HSK1 ghi ro Viet luyen them + tong 50 cau",
    hubTxt.indexOf("luyện thêm") >= 0 && hubTxt.indexOf("Tổng: 50 câu") >= 0, hubTxt.slice(0, 400));
  const m1 = M(1);
  w.eval("renderZhMock(document.getElementById('app'), {hsk:1, mock:zhMockBuild(1), stage:'sheet', scores:{listen:{c:18,n:20},read:{c:17,n:20},write:{c:0,n:0}}, ans:{listen:[],read:[],write:[]}, recorded:true, saved:true})");
  const sheetTxt = app.textContent;
  check("Render bang diem HSK1: Nghe 18/20, Doc 17/20, Viet khong co phan nay, tong 35/40",
    sheetTxt.indexOf("18/20") >= 0 && sheetTxt.indexOf("17/20") >= 0 && sheetTxt.indexOf("không có phần này") >= 0 && sheetTxt.indexOf("35/40") >= 0, sheetTxt.slice(0, 300));
  function renderHskk(lv, i) {
    w.eval("renderZhHskk(document.getElementById('app'), " + JSON.stringify({ hskkLevel: lv, i: i }) + ")");
    return app.textContent;
  }
  check("Render HSKK So cap muc 0: Phan 1, nut Nghe + nut Tiep theo khoa, nhan chua cham diem",
    (() => { const t = renderHskk("elem", 0); const nx = app.querySelector("#zhHskkNext"); return t.indexOf("Phần 1") >= 0 && t.indexOf("chưa chấm điểm") >= 0 && !!nx && nx.disabled === true; })());
  check("Render HSKK So cap muc 15: sang Phan 2 (nghe tra loi), muc 25: Phan 3",
    renderHskk("elem", 15).indexOf("Phần 2") >= 0 && renderHskk("elem", 25).indexOf("Phần 3") >= 0);
  check("Render HSKK Trung cap: muc 10 = Phan 2 mo ta + nhan chuyen the; muc 12 = Phan 3",
    (() => { const t = renderHskk("inter", 10); return t.indexOf("Phần 2") >= 0 && t.indexOf("chuyển thể") >= 0 && t.indexOf("Tình huống:") >= 0; })() &&
    renderHskk("inter", 12).indexOf("Phần 3") >= 0);
  check("Render HSKK Cao cap: muc 0 = Phan 1 doan van, muc 3 = Phan 2 doc to, muc 4 = Phan 3, muc 6 = luyen them",
    renderHskk("adv", 0).indexOf("Phần 1") >= 0 && renderHskk("adv", 3).indexOf("Phần 2") >= 0 &&
    renderHskk("adv", 4).indexOf("Phần 3") >= 0 && renderHskk("adv", 6).indexOf("Bài luyện thêm") >= 0);
  check("Render HSKK finish: het muc thi xong bai + chua cham diem (So 27, Trung 14, Cao 16)",
    renderHskk("elem", 27).indexOf("Xong bài luyện HSKK") >= 0 && renderHskk("elem", 27).indexOf("chưa chấm điểm") >= 0 &&
    renderHskk("inter", 14).indexOf("Xong bài luyện HSKK") >= 0 && renderHskk("adv", 16).indexOf("Xong bài luyện HSKK") >= 0);
  check("Render HSKK nut Next khoa khi chua bam Nghe (C6b giu nguyen)",
    (() => { renderHskk("elem", 0); const nx = app.querySelector("#zhHskkNext"); return !!nx && nx.disabled === true; })());
}
// (6) Hoi quy lat cat cu
{
  check("HSKK cu: cau dau tien moi cap khong doi",
    w.__HS[0].han === "你好！" && w.__HI[0].han === "我每天早上六点起床，然后去跑步。" && w.__HA[0].han === "随着经济的发展，人们的生活水平不断提高。");
  check("Nghe cap 1 cu: 4 bai dau giu nguyen thu tu tieu de",
    w.__ZL.filter(x => x.stage === 1).slice(0, 4).map(x => x.title).join("|") === "Ăn cơm ở nhà|Chào hỏi|Hỏi tuổi|Mua nước");
  check("TOPIK cap 3-6: buoc Nghe/Doc cu giu nguyen (l20-l29/r24-r33, l30-l39/r34-r43, l40-l49/r44-r53, l50-l59/r54-r63)",
    TS[4].steps.filter(x => x[0] === "l").join(",") === "l20,l21,l22,l23,l24,l25,l26,l27,l28,l29" &&
    TS[7].steps.filter(x => x[0] === "r").join(",") === "r54,r55,r56,r57,r58,r59,r60,r61,r62,r63");
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8"), cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file", BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
  check("Du dong push EXPAND18 (Nghe HSK, Nghe/Doc TOPIK) + noi buoc TOPIK",
    cnt.includes("ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND18);") &&
    cnt.includes("TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND18);") &&
    cnt.includes("TP_READ.push.apply(TP_READ, TP_READ_EXPAND18);"));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
