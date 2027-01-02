/* v258: CEFR cho track Han (TP) theo bang so sanh chinh thuc NIIED 12/2023.
   TOPIK 1->A1, 2->A2, 3->B1, 4->B2, 5->C1, 6->C2 (so sanh cap do, hai bai
   thi khong do y het nhau). Mapping chang TP_STAGES: 0 Hangul -> "Duoi A1";
   1 -> A1; 2 -> A2; 3 (nen tang II) -> B1; 4 (II Cap 3) -> B1; 5 -> B2;
   6 -> C1; 7 -> C2. Patch: scratch-v258/apply_tp_cefr.py (KHONG sua tay
   index.html). Kiem theo NOI DUNG THAT qua jsdom (ham that + chuoi that),
   khong dem mau. GIU dinh nghia CEFR_TBD_TXT (test v212 D5a van can no).
   Chay tren ban copy da patch: TP_DIR=/tmp/v258tp-test NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v258_tp_cefr.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.TP_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}

const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const htmlSrc = idxSrc;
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
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
    "\n;window.__C = CONTENT;");
} catch (e) { evalErr = e.message; }

const STAGE_LABELS = ["Dưới A1", "A1", "A2", "B1", "B1", "B2", "C1", "C2"];
const STAGE_CODES = [null, "A1", "A2", "B1", "B1", "B2", "C1", "C2"];

console.log("\n== T0: nap + ham moi ton tai ==");
check("T0a nap khong loi", !evalErr, evalErr);
check("T0b cefrOfTopik + tpStageCefr + tpCefrFromLevelStr + tpCefrFromEst ton tai",
  w.eval("typeof cefrOfTopik === 'function' && typeof tpStageCefr === 'function' && typeof tpCefrFromLevelStr === 'function' && typeof tpCefrFromEst === 'function'"));
check("T0c dinh nghia CEFR_TBD_TXT van giu nguyen (D5a)", w.eval("CEFR_TBD_TXT") === "cần đối chiếu giáo trình");

console.log("\n== T1: cefrOfTopik (NIIED 12/2023) ==");
check("T1a TOPIK 1..6 -> A1..C2",
  w.eval("[1,2,3,4,5,6].map(function(n){return cefrOfTopik(n).code}).join(',')") === "A1,A2,B1,B2,C1,C2");
check("T1b label = code (A1..C2)",
  w.eval("[1,2,3,4,5,6].map(function(n){return cefrOfTopik(n).label}).join(',')") === "A1,A2,B1,B2,C1,C2");
check("T1c ngoai 1-6 -> null (0, 7, 'x')",
  w.eval("cefrOfTopik(0)") === null && w.eval("cefrOfTopik(7)") === null && w.eval("cefrOfTopik('x')") === null);

console.log("\n== T2: tpStageCefr (mapping chang) ==");
check("T2a chang 0..7 -> dung nhan",
  w.eval("[0,1,2,3,4,5,6,7].map(function(s){return tpStageCefr(s).label}).join(',')") === STAGE_LABELS.join(","));
check("T2b chang 0 Hangul -> Duoi A1, khong code",
  w.eval("tpStageCefr(0).label") === "Dưới A1" && !w.eval("tpStageCefr(0).code"));
check("T2c chang 3 + 4 deu B1 (nen tang II + II Cap 3)",
  w.eval("tpStageCefr(3).code") === "B1" && w.eval("tpStageCefr(4).code") === "B1");
check("T2d chang 7 (Cap 6) -> C2; ngoai 0-7 -> null (8, -1)",
  w.eval("tpStageCefr(7).code") === "C2" && w.eval("tpStageCefr(8)") === null && w.eval("tpStageCefr(-1)") === null);

console.log("\n== T3: tpCefrFromLevelStr + tpCefrFromEst ==");
check("T3a level 'Cấp 1' -> A1; 'TOPIK I cấp 2' -> A2",
  w.eval("tpCefrFromLevelStr('Cấp 1').code") === "A1" && w.eval("tpCefrFromLevelStr('TOPIK I cấp 2').code") === "A2");
check("T3b level 'TOPIK I cấp 1' (tu tpEst) -> A1; 'chưa đạt cấp 1' -> Dưới A1",
  w.eval("tpCefrFromLevelStr('TOPIK I cấp 1').code") === "A1" && w.eval("tpCefrFromLevelStr('chưa đạt cấp 1').label") === "Dưới A1" && !w.eval("tpCefrFromLevelStr('chưa đạt cấp 1').code"));
check("T3c est mock II: 80/119 -> Duoi B1; 120 -> B1; 150 -> B2; 190/200/230 -> C1 (SUA 02/12 v273: nhanh C2 da xoa, toi da /200)",
  w.eval("tpCefrFromEst(80).label") === "Dưới B1 (chưa đạt cấp 3)" && w.eval("tpCefrFromEst(119).label") === "Dưới B1 (chưa đạt cấp 3)" &&
  w.eval("tpCefrFromEst(120).code") === "B1" && w.eval("tpCefrFromEst(150).code") === "B2" &&
  w.eval("tpCefrFromEst(190).code") === "C1" && w.eval("tpCefrFromEst(200).code") === "C1" && w.eval("tpCefrFromEst(230).code") === "C1");

console.log("\n== T4: curCefrLine TP ==");
w.eval("state.track='tp'; state.tpEntryPlaced={stage:5}");
check("T4a placement chang 5 -> Khung CEFR (tham khao): B2 + can-do",
  w.eval("curCefrLine()").indexOf("Khung CEFR (tham khảo): B2") >= 0 && w.eval("curCefrLine()").indexOf("Giao tiếp") >= 0, w.eval("curCefrLine()"));
w.eval("state.tpEntryPlaced={stage:0}");
check("T4b placement chang 0 Hangul -> Duoi A1",
  w.eval("curCefrLine()").indexOf("Dưới A1") >= 0, w.eval("curCefrLine()"));
w.eval("state.tpEntryPlaced={stage:7}");
check("T4c placement chang 7 -> C2",
  w.eval("curCefrLine()").indexOf("C2") >= 0, w.eval("curCefrLine()"));
w.eval("state.tpEntryPlaced=null");
check("T4d chua xep chang -> '' (nhu ZH/TC/EN)",
  w.eval("curCefrLine()") === "");

console.log("\n== T5: tpMockLine89 ca 2 dang ==");
check("T5a mock I level 'Cấp 1' -> CEFR: A1",
  w.eval("tpMockLine89({milestone:'tp-mock-I', at:Date.now(), l:20, r:25, est:120, level:'Cấp 1'})").indexOf("CEFR: A1") >= 0);
check("T5b mock I level 'TOPIK I cấp 2' -> CEFR: A2",
  w.eval("tpMockLine89({milestone:'tp-mock-I', at:Date.now(), l:20, r:25, est:150, level:'TOPIK I cấp 2'})").indexOf("CEFR: A2") >= 0);
check("T5c mock I level 'chưa đạt cấp 1' -> CEFR: Dưới A1",
  w.eval("tpMockLine89({milestone:'tp-mock-I', at:Date.now(), l:5, r:5, est:40, level:'chưa đạt cấp 1'})").indexOf("CEFR: Dưới A1") >= 0);
check("T5d mock II est 80 -> CEFR tối thiểu: Dưới B1 (chưa đạt cấp 3) (SUA 02/12 v273)",
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:20, r:25, est:80, level:'x'})").indexOf("CEFR tối thiểu: Dưới B1 (chưa đạt cấp 3)") >= 0);
check("T5e mock II est 120/150/190/200 -> B1/B2/C1/C1 (SUA 02/12 v273: toi da /200, nhanh C2 da xoa)",
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:1, r:1, est:120, level:'x'})").indexOf("CEFR tối thiểu: B1") >= 0 &&
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:1, r:1, est:150, level:'x'})").indexOf("CEFR tối thiểu: B2") >= 0 &&
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:1, r:1, est:190, level:'x'})").indexOf("CEFR tối thiểu: C1") >= 0 &&
  w.eval("tpMockLine89({milestone:'tp-mock-II', at:Date.now(), l:1, r:1, est:200, level:'x'})").indexOf("CEFR tối thiểu: C1") >= 0);

console.log("\n== T6: the chang TP (tcTpStageCardHTML) ==");
check("T6a chi the chang TP 1 (i=0) co nhan CEFR; chang 2-8 KHONG con CEFR (SUA 13/12 v300 D I24: tcTpStageCardHTML chi giu CEFR khi i===0; CEFR day du o Tro giup #guideStandards; cung goc test_v258_zh_cefr.js)",
  w.eval("tcTpStageCardHTML(TP_STAGES[0], 0, false)").indexOf("CEFR Dưới A1") >= 0 && w.eval("TP_STAGES.slice(1).every(function(st,i){return tcTpStageCardHTML(st,i+1,false).indexOf('CEFR ')<0})"));
check("T6b the chang TP 1 (Hangul) co 'CEFR Dưới A1' + giu ten chang",
  w.eval("tcTpStageCardHTML(TP_STAGES[0], 0, false)").indexOf("CEFR Dưới A1") >= 0 && w.eval("tcTpStageCardHTML(TP_STAGES[0], 0, false)").indexOf("Hangul") >= 0);
check("T6c the chang TP 8 (Cap 6) KHONG con 'CEFR C2' (SUA 13/12 v300 D I24: chi i===0 giu CEFR; anh xa CEFR van ton tai qua E4_TRACK_CFG.tp.cefrHTML o T7)",
  w.eval("tcTpStageCardHTML(TP_STAGES[7], 7, false)").indexOf("CEFR C2") < 0);
check("T6d khong the chang TP nao con 'cần đối chiếu giáo trình'",
  w.eval("TP_STAGES.every(function(st,i){return tcTpStageCardHTML(st,i,false).indexOf('cần đối chiếu giáo trình')<0})"));

console.log("\n== T7: entry TP cefrHTML (E4_TRACK_CFG.tp) ==");
check("T7a cefrHTML ca 8 chang -> dung nhan",
  w.eval("[0,1,2,3,4,5,6,7].every(function(s){var L=['Dưới A1','A1','A2','B1','B1','B2','C1','C2'][s];return E4_TRACK_CFG.tp.cefrHTML(s).indexOf('<b>'+L+'</b>')>=0})"));
check("T7b cefrHTML chang 5 -> 'CEFR (tham khảo): <b>B2</b>' + can-do",
  w.eval("E4_TRACK_CFG.tp.cefrHTML(5)").indexOf("CEFR (tham khảo): <b>B2</b>") >= 0 && w.eval("E4_TRACK_CFG.tp.cefrHTML(5)").indexOf("Giao tiếp") >= 0);
check("T7c cefrHTML ngoai 0-7 -> '' (8, -1)",
  w.eval("E4_TRACK_CFG.tp.cefrHTML(8)") === "" && w.eval("E4_TRACK_CFG.tp.cefrHTML(-1)") === "");

console.log("\n== T8: cefrCoverageHTML + cefrGuideHTML TP ==");
w.eval("state.track='tp'");
const cov = w.eval("cefrCoverageHTML()");
check("T8a khoi do phu TP: moi dong chang co 'CEFR: <nhan>' dung",
  ["CEFR: Dưới A1", "CEFR: A1", "CEFR: A2", "CEFR: B1", "CEFR: B2", "CEFR: C1", "CEFR: C2"].every(function (s) { return cov.indexOf(s) >= 0; }), cov.slice(0, 400));
const gTp0 = w.eval("cefrGuideHTML()");
check("T8b khoi do phu TP: khong lap lai cau NIIED o mo dau (D3) + khong 'NIKL chưa công bố' (SUA 14/12 v300 vong 2 dedup D3: cau NIIED chi con 1 lan o muc 'Quy doi sang CEFR' trong cefrGuideHTML ngay tren khoi do phu; doan mo dau lap 'CEFR theo bang so sanh chinh thuc NIIED 12/2023...' trong cefrCoverageHTML da bo — REPORT_DEDUP.md D3)",
  cov.indexOf("NIIED 12/2023") < 0 && cov.indexOf("so sánh cấp độ") < 0 && cov.indexOf("NIKL chưa công bố") < 0 && gTp0.indexOf("NIIED (12/2023)") >= 0 && gTp0.indexOf("so sánh cấp độ") >= 0);
const gTp = gTp0;
check("T8c guide TP: co NIIED + TOPIK 1→A1, khong 'NIKL chưa công bố'",
  gTp.indexOf("NIIED") >= 0 && gTp.indexOf("TOPIK 1→A1") >= 0 && gTp.indexOf("NIKL chưa công bố") < 0);
check("T8d guide TP: khong con 'cần đối chiếu giáo trình' o cho CEFR",
  gTp.indexOf("cần đối chiếu giáo trình") < 0);
check("T8e guide TP: khong 'band'/HSK/ETS (luat mine_unified_v89)",
  gTp.toLowerCase().indexOf("band") < 0 && gTp.indexOf("HSK") < 0 && gTp.indexOf("ETS") < 0);

console.log("\n== T9: nguon (template entry + man ket qua thi thu) ==");
check("T9a template ket qua entry TP co dong CEFR moi, khong con \"CEFR: ' + CEFR_TBD_TXT\"",
  idxSrc.indexOf("CEFR: ' + CEFR_TBD_TXT") < 0 && idxSrc.indexOf("CEFR (tham khảo): ' + esc(tpC ? tpC.label : '')") >= 0);
check("T9b man ket qua thi thu TP I/II dung ham moi theo est",
  idxSrc.indexOf("tpCefrFromLevelStr(est.level)") >= 0 && idxSrc.indexOf("tpCefrFromEst(est.total)") >= 0);
check("T9c khong con 'NIKL' trong index.html",
  idxSrc.indexOf("NIKL") < 0);

/* ============ Cache v258 (assert am: v257===0 && v258===1) ============ */
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("Cache: sw.js ielts-cache-v333 (v268===0 && v269===1); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v359/g) || []).length);

console.log("\nTOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);