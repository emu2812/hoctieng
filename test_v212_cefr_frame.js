/* v212: CEFR LAM KHUNG TO CHUC (xuyen suot ca 4 track).
   CEFR la KHUNG HIEN THI them vao (A1/A2/B1/B2/C1/C2 + can-do tieng Viet),
   thang rieng tung ky thi GIU NGUYEN: band IELTS, cap HSK, diem TOEIC, cap
   TOPIK. Bang quy doi CHI dung bang chinh thuc: IELTS<->CEFR (IELTS.org+IDP,
   da co trong code), TOEIC<->CEFR (ETS "Mapping the TOEIC Tests on the CEFR":
   tong toi thieu 120/225/550/785/945 = A1/A2/B1/B2/C1; TOEIC chi toi C1,
   khong co C2), HSK 3.0<->CEFR CHI theo 3 bac (so cap 1-3 ~ A1-A2, trung cap
   4-6 ~ B1-B2, cao cap 7-9 ~ C1-C2; KHONG co bang 1-1 chinh thuc -> v258 ghi
   khoang TUNG CHANG kem "(uoc luong)" (1->A1, 2->A1-A2, 3->A2-B1, 4->B1-B2,
   5->B2-C1, 6->B2-C1; noi suy tu doi chieu cu<->moi + Fachverband 2010 +
   4 bang HSK 3.0 nam 2026; C2 chi ~ HSK 3.0 cap 7-9, chua co tren web).
   TOPIK<->CEFR (v258): bang so sanh chinh thuc NIIED 12/2023
   (1->A1 ... 6->C2; so sanh cap do).
   Kiem: D1 shape + ham dung chung; D2 IELTS band->CEFR; D3 ZH chang->CEFR;
   D4 TOEIC diem->CEFR + the chang TC; D5 TP (khong bia bang); D6 ban do EN
   render; D7 ket qua dau vao 4 track; D8 ket qua thi thu 4 track + dong
   mock Ho so; D9 Ho so + Lo trinh ca nhan; D10 Tro giup; D11 bang band
   cu KHONG DOI so voi backup v211 (refactor map chung); D12 nguon + cache
   v212 + khong chuoi cam + v211 nguyen ven + thang rieng nguyen ven.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v212_cefr_frame.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v212-pre"); /* live v211 */

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath, htmlPath) {
  const htmlSrc = fs.readFileSync(htmlPath, "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function appTxt(w) { const a = w.document.getElementById("app"); return a ? a.textContent : ""; }

const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

/* ============ D1: shape + ham dung chung ============ */
console.log("\n== D1: shape + ham dung chung ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D1a nap khong loi", !w.__evalErr, w.__evalErr);
  check("D1b CEFR_LEVELS 6 cap A1..C2, ten + can-do tieng Viet", w.eval("CEFR_LEVELS.length") === 6 && w.eval("CEFR_LEVELS.map(function(x){return x.level}).join(',')") === "A1,A2,B1,B2,C1,C2" && w.eval("CEFR_LEVELS.every(function(x){return x.name && x.can && x.can.length > 10})"), "levels=" + w.eval("CEFR_LEVELS.map(function(x){return x.level}).join(',')"));
  check("D1c ten cap: A1 Khoi dau, B1 Trung cap, C2 Thanh thao", w.eval("cefrLevelName('A1')") === "Khởi đầu" && w.eval("cefrLevelName('B1')") === "Trung cấp" && w.eval("cefrLevelName('C2')") === "Thành thạo" && w.eval("cefrLevelName('B2')") === "Trung cấp cao");
  check("D1d ham dung chung ton tai", w.eval("typeof IELTS_BAND_CEFR === 'object' && typeof ieltsBandCefr === 'function' && typeof cefrCan === 'function' && typeof cefrLevelName === 'function' && typeof zhStageCefr === 'function' && typeof cefrOfToeic === 'function' && typeof tcStageCefr === 'function' && typeof curCefrLine === 'function' && typeof cefrGuideHTML === 'function' && typeof CEFR_TBD_TXT === 'string'"));
  check("D1e IELTS_BAND_CEFR 18 muc (0 + 1,0 + 1,5 + 2,0..9,0) (SUA 18/12 v306: 16->18 do (a) them '1,0'/'1,5' -> {label:\"Dưới A1\"})", w.eval("Object.keys(IELTS_BAND_CEFR).length") === 18, "keys=" + w.eval("Object.keys(IELTS_BAND_CEFR).length"));
  check("D1f gia tri map giu nguyen quy uoc da chot (map luu {code,label})", w.eval("IELTS_BAND_CEFR['0'].label") === "Dưới A1" && w.eval("IELTS_BAND_CEFR['5,0'].label") === "cuối B1 - bắt đầu B2" && w.eval("IELTS_BAND_CEFR['5,5'].label") === "B2 (đầu dải)" && w.eval("IELTS_BAND_CEFR['8,0'].label") === "C1–C2 (vùng biên)" && w.eval("IELTS_BAND_CEFR['9,0'].label") === "C2" && w.eval("IELTS_BAND_CEFR['1,0'].label") === "Dưới A1" && w.eval("IELTS_BAND_CEFR['1,5'].label") === "Dưới A1");
}

/* ============ D2: IELTS band -> CEFR ============ */
console.log("\n== D2: IELTS band -> CEFR ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D2a Band 5,0 -> cuoi B1 - bat dau B2", w.eval("ieltsBandCefr('Band 5,0').label") === "cuối B1 - bắt đầu B2" && w.eval("ieltsBandCefr('Band 5,0').code") === "B1");
  check("D2b 7,5+ -> C1 (chuoi co dau +)", w.eval("ieltsBandCefr('7,5+').label") === "C1" && w.eval("ieltsBandCefr('7,5+').code") === "C1");
  check("D2c Band 2,5 -> A1; Band 4,0 -> B1; Band 6,5 -> B2; Band 8,5 -> C2", w.eval("ieltsBandCefr('Band 2,5').code") === "A1" && w.eval("ieltsBandCefr('Band 4,0').code") === "B1" && w.eval("ieltsBandCefr('Band 6,5').code") === "B2" && w.eval("ieltsBandCefr('Band 8,5').code") === "C2");
  check("D2d Band 0 -> Duoi A1, khong code", w.eval("ieltsBandCefr('Band 0').label") === "Dưới A1" && !w.eval("ieltsBandCefr('Band 0').code"));
  check("D2e cefrCan: B1 nhac tinh huong quen thuoc; A1 + C2 co can-do", w.eval("cefrCan('B1')").indexOf("quen thuộc") >= 0 && w.eval("cefrCan('A1')").length > 10 && w.eval("cefrCan('C2')").length > 10, w.eval("cefrCan('B1')"));
}

/* ============ D3: ZH chang -> CEFR ============ */
console.log("\n== D3: ZH chang -> CEFR ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D3a chang 1-3 theo tung chang v258: 1->A1, 2->A1-A2, 3->A2-B1 (uoc luong)", w.eval("zhStageCefr(1).label") === "A1 (ước lượng)" && w.eval("zhStageCefr(1).code") === "A1" && w.eval("zhStageCefr(2).label") === "A1–A2 (ước lượng)" && w.eval("zhStageCefr(2).code") === "A1–A2" && w.eval("zhStageCefr(3).label") === "A2–B1 (ước lượng)" && w.eval("zhStageCefr(3).code") === "A2–B1");
  check("D3b chang 4-7 theo tung chang v258: 4->B1-B2, 5->B2-C1, 6->B2-C1, 7->C1+ (uoc luong) (SUA 29/12 v327: +chang 7 C1+ theo quyet Linh 17:16 29/12)", w.eval("zhStageCefr(4).label") === "B1–B2 (ước lượng)" && w.eval("zhStageCefr(4).code") === "B1–B2" && w.eval("zhStageCefr(5).label") === "B2–C1 (ước lượng)" && w.eval("zhStageCefr(5).code") === "B2–C1" && w.eval("zhStageCefr(6).label") === "B2–C1 (ước lượng)" && w.eval("zhStageCefr(6).code") === "B2–C1" && w.eval("zhStageCefr(7).label") === "C1+ (ước lượng)" && w.eval("zhStageCefr(7).code") === "C1+");
  check("D3c ngoai 1-7 -> null (khong bia) (SUA 29/12 v327: 7 co CEFR C1+ roi, ngoai la 8)", w.eval("zhStageCefr(0)") === null && w.eval("zhStageCefr(8)") === null);
  check("D3d banner chang 1: HSK 1 + CEFR A1", w.eval("zhStageBanner(ZH_STAGES[0], 0, 10)").indexOf("Chặng 1 · HSK 1 · CEFR A1 (ước lượng)") >= 0, w.eval("zhStageBanner(ZH_STAGES[0], 0, 10)").slice(0, 120));
  check("D3e banner chang 6: HSK 6, KHONG con CEFR (SUA 13/12 v300 D I23: zhStageBanner chi giu CEFR khi stage===1; CEFR day du sang Tro giup #guideStandards)", w.eval("zhStageBanner(ZH_STAGES[5], 0, 10)").indexOf("Chặng 6 · HSK 6") >= 0 && w.eval("zhStageBanner(ZH_STAGES[5], 0, 10)").indexOf("CEFR") < 0);
}

/* ============ D4: TOEIC diem -> CEFR (ETS) ============ */
console.log("\n== D4: TOEIC diem -> CEFR (ETS) ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D4a nguong duoi: 0/119 -> Duoi A1; 120/224 -> A1", w.eval("cefrOfToeic(0).label") === "Dưới A1" && w.eval("cefrOfToeic(119).label") === "Dưới A1" && w.eval("cefrOfToeic(120).code") === "A1" && w.eval("cefrOfToeic(224).code") === "A1");
  check("D4b nguong giua: 225 -> A2; 549 -> A2; 550 -> B1; 784 -> B1", w.eval("cefrOfToeic(225).code") === "A2" && w.eval("cefrOfToeic(549).code") === "A2" && w.eval("cefrOfToeic(550).code") === "B1" && w.eval("cefrOfToeic(784).code") === "B1");
  check("D4c nguong tren: 785 -> B2; 944 -> B2; 945 -> C1; 990 -> C1 (TOEIC chi toi C1)", w.eval("cefrOfToeic(785).code") === "B2" && w.eval("cefrOfToeic(944).code") === "B2" && w.eval("cefrOfToeic(945).code") === "C1" && w.eval("cefrOfToeic(990).code") === "C1");
  check("D4d chang TC: 450 -> A2; 600 -> B1; 750 -> B1; 900 -> B2", w.eval("tcStageCefr(450).code") === "A2" && w.eval("tcStageCefr(600).code") === "B1" && w.eval("tcStageCefr(750).code") === "B1" && w.eval("tcStageCefr(900).code") === "B2");
  check("D4e the chang TC 450 co CEFR A2 + giu diem 450 (SUA 19/12 v308: TC_STAGES[0]->[1] do them chang 200 dung truoc; goi ham voi i=0 de hien nhan CEFR nhu cu)", w.eval("tcTpStageCardHTML(TC_STAGES[1], 0, true)").indexOf("CEFR A2") >= 0 && w.eval("tcTpStageCardHTML(TC_STAGES[1], 0, true)").indexOf("450") >= 0);
  check("D4f the chang TC 900 co CEFR B2 (SUA 19/12 v308: TC_STAGES[3]->[4] do them chang 200 dung truoc; goi ham voi i=0 de hien nhan CEFR nhu cu)", w.eval("tcTpStageCardHTML(TC_STAGES[4], 0, true)").indexOf("CEFR B2") >= 0);
}

/* ============ D5: TP — bang NIIED 12/2023 (SUA 26/11 v258) ============ */
console.log("\n== D5: TP — khong bia bang quy doi ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D5a CEFR_TBD_TXT = 'can doi chieu giao trinh'", w.eval("CEFR_TBD_TXT") === "cần đối chiếu giáo trình");
  check("D5b the chang TP 1 co CEFR Duoi A1 (NIIED 12/2023) + giu ten chang (SUA 26/11 v258)", w.eval("tcTpStageCardHTML(TP_STAGES[0], 0, false)").indexOf("CEFR Dưới A1") >= 0 && w.eval("tcTpStageCardHTML(TP_STAGES[0], 0, false)").indexOf("Hangul") >= 0);
  check("D5c co ham quy doi TOPIK->CEFR rieng theo NIIED 12/2023 (SUA 26/11 v258)", w.eval("typeof cefrOfTopik === 'function' && typeof tpStageCefr === 'function' && typeof tpCefrFromLevelStr === 'function' && typeof tpCefrFromEst === 'function'") && w.eval("cefrOfTopik(6).code") === "C2" && w.eval("tpStageCefr(0).label") === "Dưới A1");
}

/* ============ D6: ban do EN render ============ */
console.log("\n== D6: ban do EN render ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D6a banner chuong Band 4,0 giu Band, KHONG con CEFR (SUA 23/12 v315 F5b P2-S2-13: idx map 5->7 do chen 2 chang dem; SUA 13/12 v300 D I22: rbChBody bo manh CEFR o banner chuong; CEFR day du sang Tro giup #guideStandards)", w.eval("rbChBody(RB_CHAPTER_MAP[7], 7, {})").indexOf("Chương Band 4,0") >= 0 && w.eval("rbChBody(RB_CHAPTER_MAP[7], 7, {})").indexOf("CEFR (ước lượng)") < 0, w.eval("rbChBody(RB_CHAPTER_MAP[7], 7, {})").slice(0, 140));
  check("D6b banner chuong Band 0 giu Band, KHONG con CEFR (SUA 13/12 v300 D I22: do that jsdom — 0/14 banner chuong con nhan 'CEFR (ước lượng) <label>')", w.eval("rbChBody(RB_CHAPTER_MAP[0], 0, {})").indexOf("Chương Band 0") >= 0 && w.eval("rbChBody(RB_CHAPTER_MAP[0], 0, {})").indexOf("CEFR (ước lượng)") < 0);
  check("D6c banner chuong Band 7,5+ giu Band, KHONG con CEFR (SUA 23/12 v315 F5b P2-S2-13: idx map 12->14 do chen 2 chang dem; SUA 13/12 v300 D I22)", w.eval("rbChBody(RB_CHAPTER_MAP[14], 14, {})").indexOf("Chương Band 7,5+") >= 0 && w.eval("rbChBody(RB_CHAPTER_MAP[14], 14, {})").indexOf("CEFR (ước lượng)") < 0);
  w.eval("viewRoadmap(document.getElementById('app'))");
  check("D6d viewRoadmap hien CEFR (banner Phan 1 + Trang cap do)", appTxt(w).indexOf("CEFR") >= 0, appTxt(w).slice(0, 200));
}

/* ============ D7: ket qua dau vao 4 track ============ */
console.log("\n== D7: ket qua dau vao 4 track ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  w.eval("state.entryPlaced={band:'Band 5,0',part:'four'}; state.track='en'");
  w.eval("renderEntryFour(document.getElementById('app'), {type:'entryFour', e4:{saved:true, result:{listen:{c:3,n:6,band:'Band 5,0'}, read:{c:3,n:5,band:'Band 5,0'}, speak:{band:'Band 5,0'}, write:{band:'Band 5,0'}, band:'Band 5,0'}}})");
  check("D7a EN entryFour: CEFR (tham khao) + cuoi B1 - bat dau B2", appTxt(w).indexOf("CEFR (tham khảo)") >= 0 && appTxt(w).indexOf("cuối B1 - bắt đầu B2") >= 0, appTxt(w).slice(0, 300));
  check("D7b EN entryFour van giu Band 5,0 + nhan ket qua", appTxt(w).indexOf("Band 5,0") >= 0);
  w.eval("state.track='zh'; state.zhEntryPlaced={stage:2}");
  check("D7c ZH entry dat chang 2 -> curCefrLine A1-A2 (uoc luong)", w.eval("curCefrLine()").indexOf("A1–A2 (ước lượng)") >= 0, w.eval("curCefrLine()"));
  w.eval("state.track='tc'; state.tcEntryPlaced={stage:2}"); /* SUA 19/12 v308: stage:1->2 do them chang 200 dung truoc (index 1 nay la 450); chang 600 o index 2 */
  check("D7d TC entry dat chang 600 -> curCefrLine B1", w.eval("curCefrLine()").indexOf("B1") >= 0, w.eval("curCefrLine()"));
  w.eval("state.track='tp'; state.tpEntryPlaced={stage:0}");
  check("D7e TP entry -> curCefrLine dung CEFR chang (chang 0 Duoi A1, chang 5 B2; chua xep -> '') (SUA 26/11 v258)", w.eval("curCefrLine()").indexOf("Dưới A1") >= 0 && w.eval("state.tpEntryPlaced={stage:5}; curCefrLine()").indexOf("Khung CEFR (tham khảo): B2") >= 0 && w.eval("state.tpEntryPlaced=null; curCefrLine()") === "");
  check("D7f source: template ket qua entry ZH/TC/TP co dong CEFR moi, khong con CEFR TBD (SUA 26/11 v258)", idxSrc.indexOf("CEFR (ước lượng):") >= 0 && idxSrc.indexOf("CEFR (tham khảo):") >= 0 && idxSrc.indexOf("CEFR: ' + CEFR_TBD_TXT") < 0);
}

/* ============ D8: ket qua thi thu 4 track + dong mock Ho so ============ */
console.log("\n== D8: ket qua thi thu 4 track ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D8a zhMockLine89 HSK2 -> CEFR (uoc luong): A1-A2", w.eval("zhMockLine89({hsk:2, date:'17/11', listen:{c:5,n:10}, read:{c:6,n:10}, write:{c:0,n:0}, total:{c:11,n:20}})").indexOf("CEFR (ước lượng): A1–A2 (ước lượng)") >= 0);
  check("D8b zhMockLine89 HSK5 -> CEFR (uoc luong): B2-C1", w.eval("zhMockLine89({hsk:5, date:'17/11', listen:{c:5,n:10}, read:{c:6,n:10}, write:{c:0,n:0}, total:{c:11,n:20}})").indexOf("CEFR (ước lượng): B2–C1 (ước lượng)") >= 0);
  check("D8c tcMockLine89 est 600 -> CEFR (tham khao): B1", w.eval("tcMockLine89({milestone:'tc-mock-450', at:Date.now(), l:50, nl:100, r:60, nr:100, est:600})").indexOf("CEFR (tham khảo): B1") >= 0);
  check("D8d tpMockLine89 I level 'Cấp 1' -> CEFR: A1 (SUA 26/11 v258)", w.eval("tpMockLine89({milestone:'tp-mock-I', at:Date.now(), l:20, r:25, est:120, level:'Cấp 1'})").indexOf("CEFR: A1") >= 0);
  check("D8e tpMockLine89 II est 120 -> CEFR tối thiểu: B1 (SUA 26/11 v258; SUA 02/12 v273: them toi thieu)", w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:20, r:25, est:120, level:'Cấp 3'})").indexOf("CEFR tối thiểu: B1") >= 0);
  check("D8f source: man ket qua thi thu EN co CEFR theo Overall", idxSrc.indexOf("ieltsBandCefr(fmtBandComma(overall))") >= 0);
  check("D8g source: man ket qua thi thu ZH/TC/TP co dong CEFR (SUA 26/11 v258)", idxSrc.indexOf("CEFR (ước lượng): ' + esc((zhStageCefr(hsk)") >= 0 && idxSrc.indexOf("CEFR (tham khảo): ' + esc((cefrOfToeic(est.total)") >= 0 && idxSrc.indexOf("tpCefrFromLevelStr(est.level)") >= 0 && idxSrc.indexOf("tpCefrFromEst(est.total)") >= 0);
}

/* ============ D9: Ho so + Lo trinh ca nhan ============ */
console.log("\n== D9: Ho so + Lo trinh ca nhan ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  w.eval("state.entryPlaced={band:'Band 6,0',part:'four'}; state.track='en'");
  check("D9a curCefrLine EN Band 6,0 -> B2 + can-do", w.eval("curCefrLine()").indexOf("Khung CEFR (tham khảo): B2") >= 0 && w.eval("curCefrLine()").indexOf("Giao tiếp trôi chảy") >= 0, w.eval("curCefrLine()"));
  check("D9b trackLevelHTML89 EN KHONG con dong CEFR (SUA 13/12 v300 C N6: curCefrLine trong trackLevelHTML89 tra ''; 'Khung CEFR (tham khao)' doi sang Tro giup #guideStandards; ham goc van dung o Lo trinh ca nhan)", w.eval("trackLevelHTML89()").indexOf("Khung CEFR") < 0 && w.eval("trackLevelHTML89()").indexOf("Đánh giá mức độ") >= 0 && w.eval("trackLevelHTML89()").indexOf("Chưa có bài kiểm tra") >= 0);
  check("D9c personalPathCardHTML EN hien dong CEFR B2", w.eval("personalPathCardHTML()").indexOf("Khung CEFR (tham khảo): B2") >= 0);
  w.eval("state.track='zh'; state.zhEntryPlaced={stage:5}");
  check("D9d trackLevelHTML89 ZH chang 5 KHONG con CEFR (SUA 13/12 v300 C N6)", w.eval("trackLevelHTML89()").indexOf("B2–C1 (ước lượng)") < 0 && w.eval("trackLevelHTML89()").indexOf("Chưa có bài kiểm tra") >= 0);
  w.eval("state.track='tp'; state.tpEntryPlaced={stage:0}");
  check("D9e trackLevelHTML89 TP chang 0 KHONG con CEFR (SUA 13/12 v300 C N6)", w.eval("trackLevelHTML89()").indexOf("Dưới A1") < 0 && w.eval("trackLevelHTML89()").indexOf("Chưa có bài kiểm tra") >= 0);
}

/* ============ D10: Tro giup (theo track — muc Ghi chu theo track) ============ */
console.log("\n== D10: Tro giup (theo track) ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  w.eval("state.track='en'");
  const gEn = w.eval("cefrGuideHTML()");
  check("D10a cefrGuideHTML: id cefrGuide + du 6 cap (dang 'A1 — Khoi dau:')", gEn.indexOf('id="cefrGuide"') >= 0 && ["A1 — Khởi đầu", "A2 — Sơ cấp", "B1 — Trung cấp", "B2 — Trung cấp cao", "C1 — Nâng cao", "C2 — Thành thạo"].every(function (s) { return gEn.indexOf("<b>" + s + ":</b>") >= 0; }));
  check("D10b-en guide EN: co IELTS.org + Band, khong HSK/ETS/NIKL", gEn.indexOf("IELTS.org") >= 0 && gEn.indexOf("Band 5,0") >= 0 && gEn.indexOf("HSK") < 0 && gEn.indexOf("ETS") < 0 && gEn.indexOf("NIKL") < 0);
  w.eval("state.track='zh'");
  const gZh = w.eval("cefrGuideHTML()");
  check("D10b-zh guide ZH: co HSK 3.0, khong 'band'/ETS/NIKL (luat mine_unified_v89)", gZh.indexOf("HSK 3.0") >= 0 && gZh.toLowerCase().indexOf("band") < 0 && gZh.indexOf("ETS") < 0 && gZh.indexOf("NIKL") < 0);
  w.eval("state.track='tc'");
  const gTc = w.eval("cefrGuideHTML()");
  check("D10b-tc guide TC: co ETS + TOEIC, khong 'band'/HSK/NIKL", gTc.indexOf("ETS") >= 0 && gTc.indexOf("TOEIC") >= 0 && gTc.toLowerCase().indexOf("band") < 0 && gTc.indexOf("HSK") < 0 && gTc.indexOf("NIKL") < 0);
  w.eval("state.track='tp'");
  const gTp = w.eval("cefrGuideHTML()");
  check("D10b-tp guide TP: co NIIED + TOPIK, khong 'band'/HSK/ETS, khong 'cần đối chiếu giáo trình' (SUA 26/11 v258)", gTp.indexOf("NIIED") >= 0 && gTp.indexOf("TOPIK") >= 0 && gTp.indexOf("cần đối chiếu giáo trình") < 0 && gTp.toLowerCase().indexOf("band") < 0 && gTp.indexOf("HSK") < 0 && gTp.indexOf("ETS") < 0);
  check("D10c guide TP ghi ro bang NIIED 12/2023 (SUA 26/11 v258)", gTp.indexOf("NIIED (12/2023)") >= 0 && gTp.indexOf("TOPIK 1→A1") >= 0);
  check("D10d guide ghi ro CEFR la khung tham khao, thang rieng giu nguyen", gEn.indexOf("thang riêng từng kỳ thi vẫn giữ nguyên") >= 0 && gEn.indexOf("Quy đổi sang CEFR (tham khảo)") >= 0);
  /* SUA 29/11 v267 D-S11/D-12: Khung CEFR + khoi do phu doi khoi Tro giup ve
     Ho so -> Nguon noi dung (sourcesHTML += cefrGuideHTML()). */
  check("D10e sourcesHTML (Ho so -> Nguon noi dung) co muc Khung CEFR + khoi do phu", w.eval("sourcesHTML()").indexOf("Khung CEFR") >= 0 && w.eval("sourcesHTML()").indexOf("Độ phủ nội dung theo CEFR") >= 0);
}

/* ============ D11: bang band cu KHONG DOI (refactor map chung) ============ */
console.log("\n== D11: bang band cu KHONG DOI vs backup v211 ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  const wb = loadWindow(path.join(BACKUP, "content.js"), path.join(BACKUP, "content-new.js"), path.join(BACKUP, "index.html"));
  check("D11a backup nap khong loi", !wb.__evalErr, wb.__evalErr);
  /* SUA 29/11 v267 D-C03: bang band them wrapper table-scroll (cuon ngang man
     hep) — gia tri bang khong doi; so sanh sau khi strip wrapper. */
  const stripScroll = function (h) { return h.replace('<div class="table-scroll" style="overflow-x:auto">', "").replace(/<\/div>$/, ""); };
  check("D11b notesBandTableHTML Doc = backup + SUA 05/12 v284 v284-11 (san band 1,0: 2,0 tu 0–3 -> 2–3/40, them hang 1,0: 0–1/40) (sau khi strip wrapper table-scroll D-C03); SUA 06/12 v285: + SUA 06/12 v285 v285-027: 5 hang doi nhan CEFR (6,5 B2->“B2 (vùng biên B2–C1)”; 2,0/2,5 A1->“A1 (ước lượng — ngoại suy)”; 3,0/3,5 A2->“A2 (ước lượng — ngoại suy)”); SUA 18/12 v306: + hang 1,5 moi + hang 1,0 thanh 0/40 + nhan 'Dưới A1' (a); SUA 23/12 v315 F5b P2-S2-01: nhan CEFR -> \"uoc luong — ngoai suy\", dau * + footnote hang ngoai suy", stripScroll(w.eval("notesBandTableHTML('reading','Đọc')")) === wb.eval("notesBandTableHTML('reading','Đọc')").replace("<tr><td>0–3/40</td><td>2,0</td><td>A1</td></tr></table>", "<tr><td>2–3/40</td><td>2,0</td><td>A1</td></tr><tr><td>0–1/40</td><td>1,0</td><td></td></tr></table>").replace("<td>6,5</td><td>B2</td>", "<td>6,5</td><td>B2 (vùng biên B2–C1)</td>").replace("<td>3,5</td><td>A2</td>", "<td>3,5</td><td>A2 (ước lượng — ngoại suy)</td>").replace("<td>3,0</td><td>A2</td>", "<td>3,0</td><td>A2 (ước lượng — ngoại suy)</td>").replace("<td>2,5</td><td>A1</td>", "<td>2,5</td><td>A1 (ước lượng — ngoại suy)</td>").replace("<td>2,0</td><td>A1</td>", "<td>2,0</td><td>A1 (ước lượng — ngoại suy)</td>").replace("<tr><td>0–1/40</td><td>1,0</td><td></td></tr></table>", "<tr><td>1/40</td><td>1,5</td><td>Dưới A1</td></tr><tr><td>0/40</td><td>1,0</td><td>Dưới A1</td></tr></table>").replace("<td>2,0</td>", "<td>2,0 *</td>").replace("<td>1,5</td>", "<td>1,5 *</td>").replace("<td>1,0</td>", "<td>1,0 *</td>") + "</div><p class=\"mut\">* Hàng có dấu * là ngoại suy: IDP không công bố ngưỡng cho band này.</p>" && w.eval("notesBandTableHTML('reading','Đọc')").indexOf('<div class="table-scroll"') === 0);
  check("D11c notesBandTableHTML Nghe = backup + SUA v273 (5,5 tu 18 cau: 19–22 -> 18–22; 5,0 thanh 16–17) + SUA 05/12 v284 v284-11 (san band 1,0: 2,0 tu 0–3 -> 2–3/40, them hang 1,0: 0–1/40) (sau khi strip wrapper table-scroll D-C03); SUA 06/12 v285: + SUA 06/12 v285 v285-027: 5 hang doi nhan CEFR (nhu D11b); SUA 18/12 v306: + hang 1,5 moi + hang 1,0 thanh 0/40 + nhan 'Dưới A1' + Nghe 4,0 10–12->11–12/40 + 3,5 8–9->8–10/40 (a); SUA 23/12 v315 F5b P2-S2-01: nhan CEFR -> \"uoc luong — ngoai suy\", dau * + footnote hang ngoai suy", stripScroll(w.eval("notesBandTableHTML('listening','Nghe')")) === wb.eval("notesBandTableHTML('listening','Nghe')").replace("19–22/40", "18–22/40").replace("16–18/40", "16–17/40").replace("<tr><td>0–3/40</td><td>2,0</td><td>A1</td></tr></table>", "<tr><td>2–3/40</td><td>2,0</td><td>A1</td></tr><tr><td>0–1/40</td><td>1,0</td><td></td></tr></table>").replace("<td>6,5</td><td>B2</td>", "<td>6,5</td><td>B2 (vùng biên B2–C1)</td>").replace("<td>3,5</td><td>A2</td>", "<td>3,5</td><td>A2 (ước lượng — ngoại suy)</td>").replace("<td>3,0</td><td>A2</td>", "<td>3,0</td><td>A2 (ước lượng — ngoại suy)</td>").replace("<td>2,5</td><td>A1</td>", "<td>2,5</td><td>A1 (ước lượng — ngoại suy)</td>").replace("<td>2,0</td><td>A1</td>", "<td>2,0</td><td>A1 (ước lượng — ngoại suy)</td>").replace("<tr><td>0–1/40</td><td>1,0</td><td></td></tr></table>", "<tr><td>1/40</td><td>1,5</td><td>Dưới A1</td></tr><tr><td>0/40</td><td>1,0</td><td>Dưới A1</td></tr></table>").replace("<td>10–12/40</td><td>4,0</td>", "<td>11–12/40</td><td>4,0</td>").replace("<td>8–9/40</td><td>3,5</td>", "<td>8–10/40</td><td>3,5</td>").replace("<td>3,5</td>", "<td>3,5 *</td>").replace("<td>3,0</td>", "<td>3,0 *</td>").replace("<td>2,5</td>", "<td>2,5 *</td>").replace("<td>2,0</td>", "<td>2,0 *</td>").replace("<td>1,5</td>", "<td>1,5 *</td>").replace("<td>1,0</td>", "<td>1,0 *</td>") + "</div><p class=\"mut\">* Hàng có dấu * là ngoại suy: IDP không công bố ngưỡng cho band này.</p>" && w.eval("notesBandTableHTML('listening','Nghe')").indexOf('<div class="table-scroll"') === 0);
  check("D11d bang van co cot CEFR + gia tri 5,0/5,5/8,0 chot", w.eval("notesBandTableHTML('reading','Đọc')").indexOf("cuối B1 - bắt đầu B2") >= 0 && w.eval("notesBandTableHTML('reading','Đọc')").indexOf("B2 (đầu dải)") >= 0 && w.eval("notesBandTableHTML('reading','Đọc')").indexOf("C1–C2 (vùng biên)") >= 0);
}

/* ============ D12: nguon + cache + cam + v211 nguyen ven + thang rieng ============ */
console.log("\n== D12: nguon + cache + cam + v211 + thang rieng ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); D12a sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341 (SUA 28/11 v266: v265->v266; SUA 29/11 v268: bump v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").includes("ielts-cache-v359"));
  check("D12b khong chuoi cam Wav2Vec2 trong index.html + content-new.js", idxSrc.indexOf("Wav2Vec2") < 0 && cnSrc.indexOf("Wav2Vec2") < 0);
  check("D12c CEFR_LEVELS co trong content-new.js", cnSrc.indexOf("CEFR_LEVELS") >= 0);
  check("D12d v211 nguyen ven: am EN chua xong van khoa (æ), am dau mo (m)", w.eval("phOpenSym('æ')") === false && w.eval("phOpenSym('m')") === true);
  check("D12e thang rieng EN nguyen ven: 18 chuong Band 0 -> Band 9,0 (SUA 23/12 v315 F5b P2-S2-13: +4 chang dem/nang cao; SUA 20/11 v225: +1 chuong Band 8,5 moi)", w.eval("RB_CHAPTER_MAP.length") === 18 && w.eval("RB_CHAPTER_MAP[0].band") === "Band 0" && w.eval("RB_CHAPTER_MAP[17].band") === "Band 9,0" && w.eval("RB_CHAPTER_MAP[16].band") === "Band 8,5");
  check("D12f thang rieng ZH/TC/TP nguyen ven (TP runtime 8 = 4 goc + 4 mo rong L3-L6; TC 6 chang sau Đợt A) (SUA 19/12 v308: TC 4->6 chang [200,450,600,750,900,960])", w.eval("ZH_STAGES.length") === 7 && w.eval("TC_STAGES.length") === 6 /* SUA 29/12 v327: ZH 6->7 chang do +HSK 7-9 */ && w.eval("TC_STAGES.map(function(s){return s.score}).join(',')") === "200,450,600,750,900,960" && w.eval("TP_STAGES.length") === 8 && w.eval("TP_STAGES[0].title") === "Hangul — bảng chữ");
  check("D12g khong doi thu tu chang: ZH_STAGES[0].stage 1, TC_STAGES[0].score 200 (SUA 19/12 v308: 450->200 do them chang 200 dung truoc; thu tu tang dan giu nguyen)", w.eval("ZH_STAGES[0].stage") === 1 && w.eval("TC_STAGES[0].score") === 200);
}

/* ============ D13: QT-24 so luong theo tung muc nho (toan cay, khong lay mau) ============ */
console.log("\n== D13: QT-24 so luong theo tung muc nho ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D13a EN: ca 14 chuong co buoc hoc (>0) (SUA 20/11 v225: 13 -> 14 chuong)", w.eval("RB_CHAPTER_MAP.every(function(c){return rbChSteps(c.band).length>0})"));
  check("D13b EN: ca 13 chuong cu co kiem tra cuoi chuong (30 cau/chuong); Band 8,5 nay du 30 cau (SUA 23/12 v315 F5b P2-S2-13: loai 4 chang moi 1,0/1,5/8,0/9,0 khoi every — theo thiet ke khong co bai kiem tra cuoi chuong rieng, dung lai bai cua chang goc; SUA 19/12 v308: (Ngu phap 10 + Doc 10 + Nghe dai 10) vi da co bai Doc/Nghe C2 (SUA 19/12 v308: 10->30 do Đợt A them 10 bai Doc + 10 bai Nghe dai C2; SUA 20/11 v225)", w.eval("RB_CHAPTER_MAP.filter(function(c){return c.band!=='Band 8,5'&&[\'Band 1,0\',\'Band 1,5\',\'Band 8,0\',\'Band 9,0\'].indexOf(c.band)<0;}).every(function(c){var p=chapterTestQuestions(c.band);return p.length>0&&p.reduce(function(a,x){return a+x.qs.length},0)===30})") && w.eval("chapterTestQuestions('Band 8,5').reduce(function(a,x){return a+x.qs.length},0)") === 30);
  check("D13c EN: chuong 2,0+ (tru Band 8,5) du 12 loai buoc (rbChMissing rong); Band 8,5 chi thieu 2 loai (SUA 23/12 v315 F5b P2-S2-13: loai 4 chang moi khoi every — rbChMissing liet ke loai thieu o chang tro la trung thuc theo thiet ke; SUA 19/12 v308: (Nhap vai, Go cau) sau khi co bai Doc/Nghe/Noi/Viet C2 (SUA 19/12 v308: thieu 7->2 do Đợt A them Doc/Nghe ngan/Nghe dai/Noi/Viet C2; SUA 05/12 v284: bo Luyen viet khoi danh sach thieu do da co 4 buoc; SUA 20/11 v225)", w.eval("RB_CHAPTER_MAP.filter(function(c){return c.band!=='Band 0'&&c.band!=='Band 8,5'&&[\'Band 1,0\',\'Band 1,5\',\'Band 8,0\',\'Band 9,0\'].indexOf(c.band)<0;}).every(function(c){return rbChMissing(c.band).length===0})") && JSON.stringify(w.eval("rbChMissing('Band 8,5')")) === JSON.stringify(["Nhập vai","Gõ câu"]));
  check("D13d EN: Band 0 51 buoc (10 Viet + 1 Tu vung Gia đình set 305 + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói; Phat am 44 am khong con trong Band 0) + khoi do phu ghi ro 44 am o 7 buoc mo dau Chuong 1 (SUA 19/12 v308: 11->51 do Đợt A; 8 buoc->7 buoc mo dau theo text that khoi do phu (44 am khong nam trong 51 buoc); SUA 29/11 v267 WB T5: bo unshift pron khoi Band 0, 12 -> 11 buoc; 44 am van hoc o 7 buoc mo dau, tong EN 2014)", w.eval("rbChSteps('Band 0').length") === 51 && w.eval("rbChSteps('Band 0').filter(function(s){return s.type==='Viết';}).length") === 10 && w.eval("rbChSteps('Band 0').some(function(s){return s.type==='Từ vựng';})") && !w.eval("rbChSteps('Band 0').some(function(s){return s.type==='Phát âm · 44 âm';})") && w.eval("state.track='en'; cefrCoverageHTML()").indexOf("44 âm") >= 0 && w.eval("state.track='en'; cefrCoverageHTML()").indexOf("7 bước mở đầu Chương 1") >= 0);
  check("SUA 01/01 v335: 2040->2041 do +1 buoc tu vung Band 8,5 moi; D13e EN: tong buoc 2040 = tong tung chuong (SUA 23/12 v315 F5b P2-S2-13: 2014->2040 do +26 buoc chang dem/nang cao); SUA 19/12 v308: tong buoc 2014 = tong tung chuong (SUA 19/12 v308: 1773->2014 do Đợt A +241 buoc; SUA 05/12 v284: 1741->1756 do +4 Luyen viet Band 8,5 +8 bo Nghe S4 +1 bo Doc +1 bai Noi P3 +1 buoc khac; SUA 05/12 v282: 1731->1741 do +10 bo Nghe dai §6.8; SUA 04/12 v281: 1730->1731 do +1 bo so dem v280; SUA 04/12 v279: +4 thu Task 1 GT, 1726->1730; SUA 03/12 v276: +44 buoc tu vung Band 8,5, 1682->1726; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 bo Nghe, 1680->1682; SUA 29/11 v266 W6: +12 van hoa, 1668->1680) (SUA 28/11 v266: +30 buoc; SUA 28/11 v265: +6 buoc labelling; SUA 20/11 v225: 1567 + 62 buoc chuong Band 8,5 moi; SUA 17/11 v213: 1565 -> 1567, Band 0 +1 buoc Phat am 44 am + Band 5,0 +1 muc ngu phap 'Kể chuyện bằng thì quá khứ'); SUA 06/12 v285: 1769 (+12 van hoa v285-012 +1 viet E15 v285-014); SUA 14/12 v301: 1769->1772 do DU-EN-08 +3 bai Doc Band 5,0 (kho Doc 191->194 bai)", w.eval("RB_CHAPTER_MAP.reduce(function(a,c){return a+rbChSteps(c.band).length},0)") === 2041);
  check("D13f ZH: ca 6 chang co buoc hoc + du 7 ky nang con", w.eval("[1,2,3,4,5,6].every(function(s){var seq=zhStageSeq(s);if(!seq.length)return false;var k={};seq.forEach(function(it){var t=(it.target&&it.target.type)||'';var c=t.indexOf('Từ vựng')>=0?'v':t.indexOf('Ngữ pháp')>=0?'g':t.indexOf('Đọc')>=0?'r':t.indexOf('Nghe')>=0?'l':t.indexOf('Nhập vai')>=0?'o':t.indexOf('Nói')>=0?'s':t.indexOf('Viết')>=0?'w':'';if(c)k[c]=1;});return Object.keys(k).length===7})"));
  check("D13g ZH: ca 6 chang co kiem tra cuoi chang (cau hoi that)", w.eval("[1,2,3,4,5,6].every(function(s){return zhChapterTestQuestions(s).length>0})"));
  check("D13h ZH: ca 7 chang co thi thu (tong 40/60/80/100/100/101/91) (SUA 29/12 v327: +HSK7 91 cau ban B; SUA v214: 92/94/90 -> 100/100/101, lat cat [45,40,15]/[45,45,10]/[50,50,1])", w.eval("[1,2,3,4,5,6,7].map(function(s){return zhMockBuild(s).total}).join(',')") === "40,60,80,100,100,101,91");
  check("SUA 30/12 v328: 1540->1741; D13i ZH: tong buoc 1741 (seq) (SUA 29/12 v327: 1303->1540 do +120 bo tu HSK7 +115 muc ngu phap moi +219 buoc chang 7; tong cu 1297 la truoc v311) (SUA 21/12 v311 L-08: 1287->1297 do +10 buoc ZH chang 1 (6 Doc + 4 Nghe); SUA 19/12 v308: 1285->1287 do Đợt A ZH chang 1 +2 buoc [136->138]; SUA 05/12 v284: 1283->1285 do +1 doan Nghe moi chang 3 +1 chang 4; SUA 05/12 v283: tong 1217->1283 do V13 + van hoa S4; SUA 01/12 v270 V13: tong 1212->1217 do +5 bai Doc) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin dau chang 1, tong 1211->1212) (SUA 29/11 v268 (TRIAGE w-t2-en-b): zhStageSeq [133,172,191,214,239,263], 1195->1212) (SUA 29/11 v266 W6: 1183->1195 do +12 van hoa) (SUA 28/11 v266: 1161->1183 do +1 buoc kiem tra cuoi chang/chang + bai Doc/Nghe/Viet moi; SUA 18/11 v219: 1004 -> 1018, zhStageSeq chang 1: 112 -> 126 do +14 bo HSK1 moi; tong [126,164,187,213,244,248]) + Pinyin rieng 62 am (ghi chu trong khoi do phu) (SUA v214: 745 -> 762, zhStageSeq [87,86,107,138,158,186] do (d) them doan Nghe/bai Viet; SUA v218: 762 -> 1004, zhStageSeq [112,137,153,176,201,225] do +242 muc ngu phap; SUA 18/11 v219: 1004 -> 1018, zhStageSeq [126,164,187,213,201,225]; SUA 19/11 v220: 1018 -> 1045, zhStageSeq chang 2: 137 -> 164 do +27 bo HSK2 moi; SUA 19/11 v221: 1045 -> 1079, zhStageSeq chang 3: 153 -> 187 do +34 bo HSK3 moi; SUA 19/11 v222: 1079 -> 1116, zhStageSeq chang 4: 176 -> 213 do +37 bo HSK4 moi; SUA 19/11 v223: 1116 -> 1159, zhStageSeq chang 5: 201 -> 244 do +43 bo HSK5 moi; SUA 19/11 v224: 1159 -> 1182, zhStageSeq chang 6: 225 -> 248 do +23 bo HSK6 moi); SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v230: tong 1188->1156, zhStageSeq [127,167,184,205,229,249] do gop 32 bo; SUA 23/11 v244: tong 1156->1161, chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi", w.eval("[1,2,3,4,5,6,7].reduce(function(a,s){return a+zhStageSeq(s).length},0)") === 1741 && w.eval("state.track='zh'; cefrCoverageHTML()").indexOf("mạch Pinyin riêng (62 âm") >= 0); /* SUA 21/11 v227: +6 bo/40 the da am (467->473 bo, 8496->8536 the); SUA 21/11 v230: tong 1188->1156 do gop 32 bo */
  check("D13j TC: ca 4 chang co buoc + check + mock; moi buoc deu giai duoc kind", w.eval("TC_STAGES.every(function(st){return st.steps.length>0&&st.steps.every(function(id){return !!tcStepMeta(id)})&&st.steps.some(function(id){return tcStepMeta(id).kind==='check'})&&st.steps.some(function(id){return tcStepMeta(id).kind==='mock'})})"));
  check("D13k TC: tong buoc 1110; (SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: 808->1104 do Đợt A TC 4->6 chang [145,306,173,192,143,145]; SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: TC_STAGES [301,171,189,143], 790->804; SUA 29/11 v268 (TRIAGE w-t2-en-b): TC_STAGES [298,167,185,140], 766->790) ngu phap moi chang >=2, noi moi chang =3, viet moi chang 7/8/8/6/6/7 (SUA 19/12 v308: 6 chang; SUA 02/12 v273: +14 bai Viet w14-w27; SUA 29/11 v266 W6: 750->766, +4 noi van hoa s8-s11) (SUA 20/11 v226: 626 -> 655, +29 buoc tu vung v290-v318 chen xen ke vao chang 450; SUA 22/11 v235: 655 -> 669, +14 buoc v319-v332; SUA 23/11 v242: 710 -> 714, +4 buoc v374-v377 chen xen ke vao chang 450; SUA 29/11 v266 W4: 714 -> 750, +8 nhap vai o0-o31 + 4 phat am p4-p7; viet [8,8,6,6] (SUA 02/12 v273: +14 bai Viet w14-w27), do that qua jsdom; SUA v214: 620 -> 626, TC_WRITE 8->14: w8-w10 vao chang 450, w11-w12 vao 600, w13 vao 900); SUA 04/12 v280: buoc TC 301->304 (804->807)", w.eval("TC_STAGES.reduce(function(a,st){return a+st.steps.length},0)") === 1112 && w.eval("JSON.stringify(TC_STAGES.map(function(st){var k={};st.steps.forEach(function(id){var m=tcStepMeta(id);if(m)k[m.kind]=(k[m.kind]||0)+1;});return k.write||0}))") === "[7,8,8,6,6,7]" && w.eval("TC_STAGES.every(function(st){var k={};st.steps.forEach(function(id){var m=tcStepMeta(id);if(m)k[m.kind]=(k[m.kind]||0)+1;});return (k.gram||0)>=2&&k.speak===3})"));
  check("D13l TP: ca 8 chang co buoc + check; moi buoc deu giai duoc kind", w.eval("TP_STAGES.every(function(st){return st.steps.length>0&&st.steps.every(function(id){return !!tpStepMeta(id)})&&st.steps.some(function(id){return tpStepMeta(id).kind==='check'})})"));
  check("D13m TP: mock chi o chang 4-8 (m0/m1-m4), chang 1-3 khong mock", w.eval("TP_STAGES.every(function(st,i){var has=st.steps.some(function(id){return tpStepMeta(id)&&tpStepMeta(id).kind==='mock'});return i<3?!has:has})"));
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; D13n TP: tong buoc 1114 (SUA 21/12 v311: 980->981 do +v428 (TP_STAGES 980->981); SUA 19/12 v308: 880->980 do Đợt A TP phan bo lai [13,152,138,50,139,168,165,155]; SUA 27/11 v263: 540->817; SUA 29/11 v266 W6: 868->880, +12 van hoa)", w.eval("TP_STAGES.reduce(function(a,st){return a+st.steps.length},0)") === 1114);
  check("SUA 01/01 v335: C2 165->166 do +1 buoc tu vung Octanove Band 8,5 (map C2); D13o khoi do phu EN: so buoc tung cap khop dem lai (63/210/236/421/556/389/166) (SUA 23/12 v315 F5b P2-S2-13/P2-S2-08: Duoi A1 51->63 (+6 chang 1,0 +6 chang 1,5), B2 554->556 (+2 muc ngu phap 8,5->6,5), C1 382->389 (+7 buoc tro chang 8,0), C2 160->165 (+7 buoc tro chang 9,0 -2 ngu phap chuyen di); do that probe_cov.js; SUA 19/12 v308: (SUA 19/12 v308: 11/194/211/373/492/382/110->51/210/236/421/554/382/160 do Đợt A (Band 0 +40, 2,0 +16, 3,0 +25, 4,0 +48, 5,5 +62, 8,5 +50; C1 giu 382); SUA 05/12 v284: B2 488->492 (+2 bo Nghe S4 Band 6,0 +2 Band 6,5), C1 370->377 (+5 buoc Band 7,0 +2 Band 7,5+), C2 106->110 (+4 Luyen viet Band 8,5); SUA 05/12 v282: B1 362->364 (+2 bo Nghe dai Band 4,5), B2 483->488 (+2 bo Band 5,5 +3 bo Band 6,5), C1 367->370 (+3 bo Band 7,0) do +10 bo Nghe dai §6.8; SUA 04/12 v281: A1 193->194 do +1 buoc Tu vung so dem chuong Band 2,0; SUA 04/12 v279: +4 thu Task 1 GT — B1 361->362 (thu 4,5), B2 481->483 (thu 5,5 va 6,5 cung map B2), C1 366->367 (thu 7,5+); Duoi A1/A1/A2/C2 khong doi) (SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +1 buoc Band 6,5 (C1 480->481) +1 buoc Band 7,0 (C1+ 365->366)) (SUA 29/11 v267 WB T5+S7: gram2 doi tu Band 0 sang Band 2,0 nen Duoi A1 12->11, A1 192->193; cac cap khac khong doi) (SUA 29/11 v266 W6: B2 358->361, C1 471->480 do +12 van hoa) (SUA 28/11 v266: A1 +1 (Band 0 vocab), A2 +2 (2,0/2,5), B1 +2 (3,0/3,5), B2 +3 (4,0/4,5/5,0), C1 +17 (5,5/6,0/6,5), C1+ +5 (7,0); SUA 28/11 v265: A1 +1 (Band 2,5), A2 +2 (3,0/3,5), B1 +2 (4,0/4,5), B2 +1 (5,5); SUA 20/11 v225: them cap C2 62 buoc chuong Band 8,5 moi; SUA 17/11 v213: 10/189/202/351/453/360 -> 11/189/202/352/453/360, Band 0 +1 buoc Phat am + nhom CEFR chua Band 5,0 +1 muc ngu phap); SUA 06/12 v285: A2 208->211, B1 364->370, B2 377->381 (v285-012 +12 van hoa); SUA 14/12 v301: B1 370->373 do +3 buoc Band 5,0 (DU-EN-08, kho Doc 191->194; Band 5,0 map B1, B2 giu 492)", (function () { var h = w.eval("state.track='en'; cefrCoverageHTML()"); return ["63 bước", "210 bước", "236 bước", "421 bước", "556 bước", "389 bước", "166 bước"].every(function (s) { return h.indexOf(s) >= 0; }); })());
  check("D13p khoi do phu: cap 0 buoc ghi 'Chua co bai hoc' dung so luong (EN 0, ZH 1, TC 3) (SUA 20/11 v225: EN C2 co 62 buoc nen khong con cap 0 buoc; SUA 26/11 v258: ZH chi con C2 trong vi chang 5-6 phu B2-C1, truoc co C1+C2 = 2)", (function () { var c = function (tr) { return w.eval("state.track='" + tr + "'; cefrCoverageHTML()").split("Chưa có bài học").length - 1; }; return c("en") === 0 && c("zh") === 1 && c("tc") === 3; })());
  check("D13q khoi do phu: cap thieu thi thu ghi 'Chua du' (EN 5 cap, TP 3 chang) (SUA 23/12 v315 F5b P2-S2-13: EN 4->5 do C1 them 'Chua du' — chang 8,0 khong co bai kiem tra cuoi chuong rieng theo thiet ke; SUA 20/11 v225: EN C2 co buoc hoc nhung chua co thi thu nen them 1 'Chua du')", (function () { var e = w.eval("state.track='en'; cefrCoverageHTML()").split("Chưa đủ").length - 1; var t = w.eval("state.track='tp'; cefrCoverageHTML()").split("Chưa đủ").length - 1; return e === 5 && t === 3; })());
  check("D13r khoi do phu: cap du khong ghi 'Chua du'/'Chua co' (EN B1/B2; C1 nay 'Chua du — thieu kiem tra cuoi chuong' do chang 8,0 khong co bai kiem tra rieng — SUA 23/12 v315 F5b P2-S2-13) (EN B1/B2/C1, ZH 2 khoang, TC A2/B1/B2)", (function () { var h = w.eval("state.track='en'; cefrCoverageHTML()"); var b1 = h.split("<b>B1:</b>")[1].split("</p>")[0]; var b2 = h.split("<b>B2:</b>")[1].split("</p>")[0]; var c1 = h.split("<b>C1:</b>")[1].split("</p>")[0]; return b1.indexOf("Đủ.") >= 0 && b1.indexOf("Chưa") < 0 && b2.indexOf("Đủ.") >= 0 && b2.indexOf("Chưa") < 0 && c1.indexOf("Chưa đủ — thiếu kiểm tra cuối chương") >= 0; })());
}

/* ============ D14: QT-25 soat toan cay + moi luat o cap nho nhat ============ */
console.log("\n== D14: QT-25 soat toan cay ==");
{
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
  check("D14a EN: KHONG banner chuong nao con nhan CEFR (SUA 13/12 v300 D I22: do that jsdom — 0/14; CEFR day du sang Tro giup #guideStandards)", w.eval("RB_CHAPTER_MAP.every(function(c,i){return rbChBody(c,i,{}).indexOf('CEFR (ước lượng)')<0})"));
  check("D14b ZH: chi chang 1 giu CEFR, chang 2-7 khong (SUA 29/12 v327: +chang 7 cung khong giu CEFR o banner) (SUA 13/12 v300 D I23: zhStageBanner chi giu khi stage===1)", w.eval("[1,2,3,4,5,6,7].every(function(s){var z=zhStageCefr(s);var has=zhStageBanner(ZH_STAGES[s-1],0,10).indexOf('CEFR '+z.label)>=0;return s===1?has:!has})"));
  check("D14c TC: chi chang 0 giu CEFR, chang 1-3 khong (SUA 13/12 v300 D I24: tcTpStageCardHTML chi giu khi i===0)", w.eval("TC_STAGES.every(function(st,i){var c=tcStageCefr(st.score);var has=tcTpStageCardHTML(st,i,true).indexOf('CEFR '+c.label)>=0;return i===0?has:!has})"));
  check("D14d TP: chi chang 0 giu CEFR, chang 1-7 khong (SUA 13/12 v300 D I24)", w.eval("TP_STAGES.every(function(st,i){var L=['Dưới A1','A1','A2','B1','B1','B2','C1','C2'][i];var has=tcTpStageCardHTML(st,i,false).indexOf('CEFR '+L)>=0;return i===0?has:!has})") && w.eval("TP_STAGES.every(function(st,i){return tcTpStageCardHTML(st,i,false).indexOf('cần đối chiếu giáo trình')<0})"));
  check("D14e tcMockLine89 dung cho ca 4 moc (450->A2, 600->B1, 750->B1, 200/900->B2)", w.eval("tcMockLine89({milestone:'tc-mock-450',at:Date.now(),l:1,nl:2,r:1,nr:2,est:450})").indexOf("CEFR (tham khảo): A2") >= 0 && w.eval("tcMockLine89({milestone:'tc-mock-600',at:Date.now(),l:1,nl:2,r:1,nr:2,est:600})").indexOf("CEFR (tham khảo): B1") >= 0 && w.eval("tcMockLine89({milestone:'tc-mock-750',at:Date.now(),l:1,nl:2,r:1,nr:2,est:750})").indexOf("CEFR (tham khảo): B1") >= 0 && w.eval("tcMockLine89({milestone:'tc-mock-200',at:Date.now(),l:1,nl:2,r:1,nr:2,est:900})").indexOf("CEFR (tham khảo): B2") >= 0);
  check("D14f tpMockLine89 ca 2 dang (I + II) co CEFR that (SUA 26/11 v258)", w.eval("tpMockLine89({milestone:'tp-mock-I',at:Date.now(),l:1,r:1,est:120,level:'Cấp 1'})").indexOf("CEFR: A1") >= 0 && w.eval("tpMockLine89({milestone:'tp-mock-II',at:Date.now(),l:1,r:1,est:120,level:'Cấp 3'})").indexOf("CEFR tối thiểu: B1") >= 0);
  check("D14g curCefrLine ca 4 track khong chua 'Band' (ZH/TC/TP) / dung nhan track", w.eval("state.track='zh'; state.zhEntryPlaced={stage:3}; curCefrLine()").toLowerCase().indexOf("band") < 0 && w.eval("state.track='tc'; state.tcEntryPlaced={stage:0}; curCefrLine()").toLowerCase().indexOf("band") < 0 && w.eval("state.track='tp'; state.tpEntryPlaced={stage:0}; curCefrLine()").toLowerCase().indexOf("band") < 0);
  check("D14h thu tu hang khoi do phu EN: Duoi A1 < A1 < A2 < B1 < B2 < C1 < C2", (function () { var h = w.eval("state.track='en'; cefrCoverageHTML()"); var idx = ["<b>Dưới A1:</b>", "<b>A1:</b>", "<b>A2:</b>", "<b>B1:</b>", "<b>B2:</b>", "<b>C1:</b>", "<b>C2:</b>"].map(function (s) { return h.indexOf(s); }); return idx.every(function (v) { return v >= 0; }) && idx.every(function (v, i) { return i === 0 || v > idx[i - 1]; }); })());
  check("D14i cach viet khoi do phu: khong thuat ngu ky thuat (QT-23)", (function () { var h = ["en", "zh", "tc", "tp"].map(function (tr) { return w.eval("state.track='" + tr + "'; cefrCoverageHTML()"); }).join(" "); return ["Wav2Vec2", "chấm tầng 1", "nhị phân", "SRS"].every(function (s) { return h.indexOf(s) < 0; }); })());
  check("D14j guide theo track: ZH/TC/TP khong co 'band' trong toan bo guide (luat mine_unified_v89)", (function () { return ["zh", "tc", "tp"].every(function (tr) { return w.eval("state.track='" + tr + "'; cefrGuideHTML()").toLowerCase().indexOf("band") < 0; }); })());
}

console.log("\nTOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
