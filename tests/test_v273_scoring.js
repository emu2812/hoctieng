// v273 SCORING — test moi.
// (SUA 06/12 v285 S1: CTI bo nguong do HSK5/6 tu 02/2013 — T5e/T5f assert passNote
// HSK6 moi ("Chưa kết luận được đỗ/trượt...") o moi muc diem; HSK5 khong con nhan
// "Đỗ (≥180/300)" ma chi co moc tham khao 180/300. Chay tren snapshot cu
// scratch-fix20261202/v273 se FAIL T5e/T5f; snapshot cu chi dung khi chay voi V273_DIR.)
// Assert: (1) tcEst bang Wellington phi tuyen (moc + noi suy + mock 60 cau);
// (2) RB_BAND_TABLE Nghe 5.5 bat dau 18 cau (5.0 thanh 16-17), Doc khong doi;
// (3) HSK diem thang + nguong do 120/180 (HSK1–4; HSK5/6 khong co nguong do chinh thuc
// tu 02/2013 — chi moc tham khao 180/300; HSK6 tom tat 缩写 tu cham: khong ket luan do/truot);
// (4) TOPIK: nhan trong so bang nhau (I + II), "CEFR toi thieu" (II), nguong NIIED thay
//     "quy uoc noi bo", nhanh C2 chet da xoa khoi tpCefrFromEst.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v273_scoring.js
//   tai ~/workspace/ielts-rebuild/
//   (V273_DIR=~/workspace/ielts-rebuild/scratch-fix20261202/v273 de chay tren snapshot cu.)
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.V273_DIR || "/home/hatch/workspace/ielts-rebuild"; /* SUA 04/12 v281: doi DIR mac dinh sang nhap (truoc: snapshot cu scratch-fix20261202/v273) — T5f assert passNote HSK6 moi v281, chay tren snapshot se FAIL; V273_DIR van dung de chay tren ban sao cu neu can. */
const DRAFT = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + JSON.stringify(extra) : "")); }
}
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js DONG BANG v273 (scratch-fix20261202/v273) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu. */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}
const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cntSrc = guardP(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8"));
const dom = new JSDOM(idxSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.indexedDB = makeFakeIDB();
w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
const inlines = [...idxSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DRAFT, f), "utf8")).join("\n");
let evalErr = "";
try {
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DRAFT, "content.js"), "utf8") + "\n" +
    cntSrc + "\n" + inlines + "\n" + g71 + "\n;window.__C = CONTENT;");
} catch (e) { evalErr = e.message; }

console.log("\n== T0: nap + ham moi ton tai ==");
check("T0a nap khong loi", !evalErr, evalErr);
check("T0b tcEst + tcEstLookup + zhMockScaled + zhMockScaledHTML ton tai",
  w.eval("typeof tcEst === 'function' && typeof tcEstLookup === 'function' && typeof zhMockScaled === 'function' && typeof zhMockScaledHTML === 'function'"));
check("T0c bang Wellington co trong source (L/R rieng)", idxSrc.indexOf("TC_EST_TABLE_L") >= 0 && idxSrc.indexOf("TC_EST_TABLE_R") >= 0);

console.log("\n== T1: tcEst — moc bang Wellington (/100) ==");
/* SUA 23/12 v315 W3-B: cot Doc ve mau so mac dinh 100 (TC_MOCK_R 103->100, bot 3 cau nhom don P7) — gia tri ve nhu truoc F1; SUA 23/12 v315 F1: cot Doc theo mau so mac dinh 103 (TC_MOCK_R 100->103, +1 nhom don P7); cot Nghe khong doi (mau so 100) */
const T1 = [[0, 5, 5, 10], [10, 5, 5, 10], [20, 20, 5, 25], [30, 80, 55, 135],
  [40, 150, 115, 265], [50, 225, 175, 400], [60, 295, 250, 545], [70, 355, 300, 655],
  [80, 420, 360, 780], [90, 480, 435, 915], [95, 495, 470, 965], [100, 495, 495, 990]];
T1.forEach(function (row) {
  const e = w.eval("tcEst(" + row[0] + "," + row[0] + ")");
  check("T1 tcEst(" + row[0] + "/100) = " + row[1] + "/" + row[2] + "/" + row[3],
    e.l === row[1] && e.r === row[2] && e.total === row[3], e);
});
check("T1m tcEst(50,50) KHONG con 500 tuyen tinh cu (SUA 23/12 v315 W3-B: ve 400 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: 400->390 do mau so Doc mac dinh 100->103)", w.eval("tcEst(50,50).total") === 400);
check("T1n Nghe != Doc o cung so cau (50: 225 vs 175) (SUA 23/12 v315 W3-B: Doc ve 175 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: Doc 175->165 do mau so Doc mac dinh 100->103)", w.eval("tcEst(50,50).l") !== w.eval("tcEst(50,50).r"));

console.log("\n== T2: tcEst — noi suy + mock rut gon 60 cau ==");
check("T2a noi suy 25/100 -> 50/30/80 (SUA 23/12 v315 W3-B: Doc ve 30 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: Doc 30->25 do mau so Doc mac dinh 100->103)", JSON.stringify(w.eval("tcEst(25,25)")) === JSON.stringify({ l: 50, r: 30, total: 80 }), w.eval("tcEst(25,25)"));
check("T2b noi suy 15/100 -> 15/5/20", JSON.stringify(w.eval("tcEst(15,15)")) === JSON.stringify({ l: 15, r: 5, total: 20 }), w.eval("tcEst(15,15)"));
check("T2c noi suy 55/100 -> 260/215/475 (SUA 23/12 v315 W3-B: Doc ve 215 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: Doc 215->200 do mau so Doc mac dinh 100->103)", JSON.stringify(w.eval("tcEst(55,55)")) === JSON.stringify({ l: 260, r: 215, total: 475 }), w.eval("tcEst(55,55)"));
check("T2d noi suy 45/100 -> 190/145/335 (SUA 23/12 v315 W3-B: Doc ve 145 do mau so Doc mac dinh 103->100; SUA 23/12 v315 F1: Doc 135 thay 145 do mau so Doc mac dinh 100->103)", JSON.stringify(w.eval("tcEst(45,45)")) === JSON.stringify({ l: 190, r: 145, total: 335 }), w.eval("tcEst(45,45)"));
check("T2e mock 60 cau: 30/60 -> 225/175/400 (quy ve /100)", JSON.stringify(w.eval("tcEst(30,30,60,60)")) === JSON.stringify({ l: 225, r: 175, total: 400 }), w.eval("tcEst(30,30,60,60)"));
check("T2f mock 60 cau: 12/60 (20%) -> 20/5/25", JSON.stringify(w.eval("tcEst(12,12,60,60)")) === JSON.stringify({ l: 20, r: 5, total: 25 }), w.eval("tcEst(12,12,60,60)"));
check("T2g mock 60 cau: 60/60 -> 950; 0/60 -> 10 (SUA 07/12 v286: 990->950 — tran 950 co chu y, fix_G5_E.md B9 FN1; ve 0/60 giu 10)", w.eval("tcEst(60,60,60,60).total") === 950 && w.eval("tcEst(0,0,60,60).total") === 10);
check("T2h moi gia tri la boi 5, trong 5..495, tong 10..990",
  w.eval("[0,5,13,25,37,50,63,77,88,99,100].every(function(n){var e=tcEst(n,n);return e.l%5===0&&e.r%5===0&&e.l>=5&&e.l<=495&&e.r>=5&&e.r<=495&&e.total>=10&&e.total<=990})"));

console.log("\n== T3: tcEst — man ket qua TOEIC hien ghi chu Wellington ==");
try {
  w.eval("state = freshState(); state.track='tc'; state.trackChosen=true; state.entrySkipped=true;");
  w.eval("tcOpenMock('practice','m0')");
  w.document.querySelector("#tcMockStart").click();
  w.document.querySelector("#tcMockSubmit").click();
  const tcTxt = w.document.querySelector("#app").textContent;
  check("T3a man ket qua TOEIC co 'Bảng tham chiếu (Wellington'", tcTxt.indexOf("Bảng tham chiếu (Wellington") >= 0, tcTxt.slice(0, 300));
  check("T3b man ket qua TOEIC ghi ETS khong cong bo + lech ±5–20", tcTxt.indexOf("ETS không công bố bảng chính thức") >= 0 && tcTxt.indexOf("±5–20") >= 0);
  check("T3c man ket qua TOEIC van giu 'chỉ để tham khảo' + nop 0 cau -> 10/990", tcTxt.indexOf("chỉ để tham khảo") >= 0 && tcTxt.indexOf("Điểm ước lượng: 10/990") >= 0, tcTxt.slice(0, 300));
} catch (e) { check("T3 man ket qua TOEIC render duoc", false, e.message); }

console.log("\n== T4: RB_BAND_TABLE — Nghe 5.5 tu 18 cau ==");
check("T4a rawToBand(18,40,'listening') = 5.5", w.eval("rawToBand(18, 40, 'listening')") === 5.5);
check("T4b rawToBand(17,40,'listening') = 5.0 (5.0 thanh 16–17)", w.eval("rawToBand(17, 40, 'listening')") === 5.0);
check("T4c rawToBand(16,40,'listening') = 5.0", w.eval("rawToBand(16, 40, 'listening')") === 5.0);
check("T4d rawToBand(19,40,'listening') = 5.5", w.eval("rawToBand(19, 40, 'listening')") === 5.5);
check("T4e Doc khong doi: 19 -> 5.5, 15 -> 5.0", w.eval("rawToBand(19, 40, 'reading')") === 5.5 && w.eval("rawToBand(15, 40, 'reading')") === 5.0);
check("T4f bang gop hien Nghe 5,5 >= 18/40", w.eval("notesBandTableMergedHTML()").indexOf("5,5</td><td>18/40</td><td>19/40") >= 0, w.eval("notesBandTableMergedHTML()").slice(0, 500));

console.log("\n== T5: HSK — diem thang + nguong do ==");
check("T5a HSK1 10/20+10/20 -> 50+50=100/200 Chua do", (function () { const s = w.eval("zhMockScaled(1,{c:10,n:20},{c:10,n:20},{c:0,n:0})"); return s.l === 50 && s.r === 50 && s.total === 100 && s.max === 200 && s.passNote.indexOf("Chưa đỗ (cần ≥120/200)") === 0; })(), w.eval("zhMockScaled(1,{c:10,n:20},{c:10,n:20},{c:0,n:0})"));
check("T5b HSK1 12/20+12/20 -> 60+60=120/200 Do", (function () { const s = w.eval("zhMockScaled(1,{c:12,n:20},{c:12,n:20},{c:0,n:0})"); return s.total === 120 && s.passNote.indexOf("Đỗ (≥120/200)") === 0; })());
check("T5c HSK3 20/40+15/30+5/10 -> 150/300 Chua do", (function () { const s = w.eval("zhMockScaled(3,{c:20,n:40},{c:15,n:30},{c:5,n:10})"); return s.l === 50 && s.r === 50 && s.w === 50 && s.total === 150 && s.passNote.indexOf("Chưa đỗ (cần ≥180/300)") === 0; })(), w.eval("zhMockScaled(3,{c:20,n:40},{c:15,n:30},{c:5,n:10})"));
check("T5d HSK3 32/40+24/30+8/10 -> 240/300 Do", (function () { const s = w.eval("zhMockScaled(3,{c:32,n:40},{c:24,n:30},{c:8,n:10})"); return s.total === 240 && s.passNote.indexOf("Đỗ (≥180/300)") === 0; })());
check("T5e HSK6 40/50+40/50 -> 160: CHUA ket luan (Viet tom tat tu cham)", (function () { const s = w.eval("zhMockScaled(6,{c:40,n:50},{c:40,n:50},{c:0,n:1})"); return s.total === 160 && s.w === null && s.passNote.indexOf("Chưa kết luận được đỗ/trượt") === 0; })(), w.eval("zhMockScaled(6,{c:40,n:50},{c:40,n:50},{c:0,n:1})"));
check("T5f HSK6 45/50+45/50 -> 180: VAN CHUA ket luan (SUA 06/12 v285 S1: CTI bo nguong do HSK5/6 tu 02/2013 — khong con nhan 'Đỗ' tuyet doi o HSK6 ke ca khi >=180; moc 180/300 chi de tham khao)", (function () { const s = w.eval("zhMockScaled(6,{c:45,n:50},{c:45,n:50},{c:0,n:1})"); return s.total === 180 && s.passNote.indexOf("Chưa kết luận được đỗ/trượt") === 0 && s.passNote.indexOf("02/2013") > 0; })());
check("T5f2 HSK5 240/300: khong nhan 'Đỗ', chi moc tham khao 180/300 (SUA 06/12 v285 S1)", (function () { const s = w.eval("zhMockScaled(5,{c:40,n:50},{c:40,n:50},{c:8,n:10})"); return s.total === 240 && s.pass === null && s.passNote.indexOf("Đạt mốc tham khảo 180/300") === 0 && s.passNote.indexOf("không phải ngưỡng đỗ chính thức") > 0; })(), w.eval("zhMockScaled(5,{c:40,n:50},{c:40,n:50},{c:8,n:10})"));
check("T5f3 HSK5 150/300: chua dat moc tham khao, van khong nhan 'Chưa đỗ' (SUA 06/12 v285 S1)", (function () { const s = w.eval("zhMockScaled(5,{c:20,n:40},{c:15,n:30},{c:5,n:10})"); return s.total === 150 && s.passNote.indexOf("Chưa đạt mốc tham khảo 180/300") === 0 && s.passNote.indexOf("Chưa đỗ") < 0; })());
check("T5g zhMockScaledHTML co 'Điểm thang HSK' + 'Tổng 240/300' + 'Đỗ'", (function () { const h = w.eval("zhMockScaledHTML(3,{c:32,n:40},{c:24,n:30},{c:8,n:10})"); return h.indexOf("Điểm thang HSK") >= 0 && h.indexOf("Tổng 240/300") >= 0 && h.indexOf("Đỗ (≥180/300)") >= 0; })(), w.eval("zhMockScaledHTML(3,{c:32,n:40},{c:24,n:30},{c:8,n:10})"));

console.log("\n== T6: HSK — man bang diem (sheet) hien diem thang ==");
try {
  const app = w.document.querySelector("#app");
  w.eval("renderZhMock(document.querySelector('#app'), {hsk:3, stage:'sheet', scores:{listen:{c:32,n:40}, read:{c:24,n:30}, write:{c:8,n:10}}, ans:{listen:[], read:[], write:[]}})");
  const zhTxt = app.textContent;
  check("T6a sheet HSK3 co 'Điểm thang HSK (ước lượng)' + 'Tổng 240/300' + 'Đỗ (≥180/300)'", zhTxt.indexOf("Điểm thang HSK (ước lượng)") >= 0 && zhTxt.indexOf("Tổng 240/300") >= 0 && zhTxt.indexOf("Đỗ (≥180/300)") >= 0, zhTxt.slice(0, 400));
  check("T6b sheet HSK3 van giu 'chỉ để tham khảo, không phải điểm HSK chính thức'", zhTxt.indexOf("chỉ để tham khảo, không phải điểm HSK chính thức") >= 0);
  check("T6c sheet HSK3 van hien so cau dung tung phan", zhTxt.indexOf("32/40 câu") >= 0 && zhTxt.indexOf("24/30 câu") >= 0 && zhTxt.indexOf("8/10 câu") >= 0, zhTxt.slice(0, 400));
} catch (e) { check("T6 sheet HSK render duoc", false, e.message); }
try {
  const app = w.document.querySelector("#app");
  /* SUA 06/12 v285-067: HSK5 Viet = 8 MCQ + 2 doan van ngan tu viet. w5-09/10 la essay o vi tri 8,9 trong write.qs (0-based); ans=1 = da nop. Nghe/Doc 36/45 = 80 diem thang; Viet MCQ 8/8 = 100; tong thang 260/300. */
  w.eval("renderZhMock(document.querySelector('#app'), {hsk:5, stage:'sheet', scores:{listen:{c:36,n:45}, read:{c:36,n:45}, write:{c:8,n:10}}, ans:{listen:[], read:[], write:[-1,-1,-1,-1,-1,-1,-1,-1,1,1]}})");
  const zhTxt5 = app.textContent;
  check("T6d sheet HSK5 (SUA v285-067): Viet hien '8/8 câu trắc nghiệm (điểm thô) + 2/2 đoạn văn ngắn đã nộp' (tu cham, khong tinh diem); SUA 06/12 v285: '(điểm thô)' do agent UI them vao render HSK5 Viet (v285-067)", zhTxt5.indexOf("8/8 câu trắc nghiệm (điểm thô) + 2/2 đoạn văn ngắn đã nộp") >= 0, zhTxt5.slice(0, 600));
  check("T6e sheet HSK5 (SUA v285-067): tong trac nghiem 80/98 + tong thang 260/300 (Viet tinh tren 8 MCQ, 2 bai luan khong tinh la sai)", zhTxt5.indexOf("80/98 câu đúng") >= 0 && zhTxt5.indexOf("Tổng 260/300") >= 0, zhTxt5.slice(0, 600));
  check("T6f sheet HSK5 (SUA v285-067): van ghi moc tham khao 180/300, khong nhan 'Đỗ (≥180/300)'", zhTxt5.indexOf("Đạt mốc tham khảo 180/300") >= 0 && zhTxt5.indexOf("Đỗ (≥180/300)") < 0, zhTxt5.slice(0, 600));
} catch (e) { check("T6 sheet HSK5 render duoc", false, e.message); }

console.log("\n== T7: TOPIK — CEFR toi thieu + nhanh C2 chet ==");
check("T7a tpCefrFromEst: 80/119 -> Duoi B1; 120 -> B1; 150 -> B2; 190 -> C1; 200 -> C1 (toi da /200)",
  w.eval("tpCefrFromEst(80).label") === "Dưới B1 (chưa đạt cấp 3)" && w.eval("tpCefrFromEst(119).label") === "Dưới B1 (chưa đạt cấp 3)" &&
  w.eval("tpCefrFromEst(120).code") === "B1" && w.eval("tpCefrFromEst(150).code") === "B2" &&
  w.eval("tpCefrFromEst(190).code") === "C1" && w.eval("tpCefrFromEst(200).code") === "C1");
check("T7b tpCefrFromEst(230) -> C1 (nhanh C2 da xoa; 230 ngoai mien /200, khong toi duoc trong thuc te)",
  w.eval("tpCefrFromEst(230).code") === "C1", w.eval("tpCefrFromEst(230)"));
check("T7c tpMockLine89 II est 120 -> 'CEFR tối thiểu: B1'", w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:20, r:25, est:120, level:'Cấp 3'})").indexOf("CEFR tối thiểu: B1") >= 0);
check("T7d tpMockLine89 II est 150 -> 'CEFR tối thiểu: B2'; est 80 -> 'CEFR tối thiểu: Dưới B1'",
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:1, r:1, est:150, level:'x'})").indexOf("CEFR tối thiểu: B2") >= 0 &&
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:1, r:1, est:80, level:'x'})").indexOf("CEFR tối thiểu: Dưới B1 (chưa đạt cấp 3)") >= 0);
check("T7e tpEst/tpEst2/tpLevelMin khong doi: tpEst(15,20)=100/cap1, tpEst2(25,25)=100, tpLevelMin(230)=cap6",
  (function () { const a = w.eval("tpEst(15,20)"); const b = w.eval("tpEst2(25,25)"); return a.total === 100 && a.level === "TOPIK I cấp 1" && b.total === 100 && w.eval("tpLevelMin(230)").indexOf("cấp 6") >= 0; })());

console.log("\n== T8: TOPIK — nhan trong so + nguong NIIED tren man hinh ==");
check("T8a intro TOPIK I co 'Ngưỡng cấp theo bảng NIIED' + 'mỗi câu bằng nhau'",
  idxSrc.indexOf("Ngưỡng cấp theo bảng NIIED (tổng 200 điểm: từ 140 = cấp 2, 80–139 = cấp 1); điểm /200 trên đây tính mỗi câu bằng nhau") >= 0);
check("T8b ket qua TOPIK I co 'ngưỡng 80/140 theo bảng NIIED' + 'mỗi câu tính bằng nhau' + 'lệch vài chục điểm'; SUA 06/12 v285: v285-065 (F10): de that Nghe 3-4 diem/cau, Doc 2-3 diem/cau (khop intro TOPIK I)",
  idxSrc.indexOf("ngưỡng 80/140 theo bảng NIIED (thang PBT /200). Lưu ý: mỗi câu tính bằng nhau; đề thật: Nghe mỗi câu 3–4 điểm, Đọc mỗi câu 2–3 điểm nên điểm ước lượng có thể lệch vài chục điểm.") >= 0);
check("T8c ket qua TOPIK II co 'mỗi câu Nghe/Đọc tính bằng nhau' + 'lệch vài chục điểm'; SUA 06/12 v285: v285-065: TOPIK II L/R 2 diem/cau; Viet 51/52=10, 53=30, 54=50 diem",
  idxSrc.indexOf("mỗi câu Nghe/Đọc tính bằng nhau; đề thật TOPIK II: Nghe/Đọc mỗi câu 2 điểm; Viết 51/52 = 10 điểm, 53 = 30 điểm, 54 = 50 điểm nên điểm ước lượng có thể lệch vài chục điểm.") >= 0);
check("T8d lich su moc TOPIK co 'Ngưỡng cấp theo bảng NIIED (TOPIK I: 80/140'",
  idxSrc.indexOf("Ngưỡng cấp theo bảng NIIED (TOPIK I: 80/140 trên tổng /200; TOPIK II: 120/150/190/230 trên tổng /300)") >= 0);
check("T8e khong con cau 'quy ước nội bộ' cho nguong TOPIK",
  idxSrc.indexOf("quy ước nội bộ của web theo thang PBT /200") < 0 && idxSrc.indexOf("quy ước của web (tổng 200 điểm") < 0 && idxSrc.indexOf("Ngưỡng cấp là quy ước nội bộ") < 0);
check("T8f man ket qua TOPIK II co 'CEFR tối thiểu: ' trong source",
  idxSrc.indexOf("· CEFR tối thiểu: ' + ((tpCefrFromEst(est.total)") >= 0);

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
