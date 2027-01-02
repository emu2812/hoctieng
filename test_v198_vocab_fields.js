/* v198: the tu du sau dot 2 — 2 truong "cach dung" (use) + "loi thuong gap" (err)
   hien o buoc 1 the tu 4 track; TP them truong "col" (cum tu di kem).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Từ vựng thật 4 track, đọc 2 trường
   mới trên màn bước 1, bấm "Tiếp tục →" sang bước 2 để kiểm 2 trường biến mất).
   Kiểm: (a) số thẻ đã điền đúng phạm vi đợt 2 đã chốt: EN 100 (Band 2,0 set 96–100),
   ZH 100 (set 23–27), TC 75 (set 5–9), TP 75 (set 5–9) + col 75; cộng dồn với
   đợt 1 (v197): EN 212, ZH 200, TC 150, TP 150 (+ col 150);
   (b) 0 thẻ ngoài phạm vi (v197+v198) có use/err/col mới; (c) thẻ cũ 0 diff so với
   backup-v198-pre (= live v197) ngoài 3 trường mới; (d) màn bước 1 hiện đủ
   2 trường (EN/ZH/TC/TP) + col TP, màn bước 2 ẩn cả hai; (e) cache v198;
   (f) chuỗi cấm "Wav2Vec2" = 0.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v198_vocab_fields.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
/* SUA 21/11 v230: dem/so-sanh bo ZH theo danh tinh cu (portionOf/batchPortions) — gop bo dich chi so. */
const { batchPortions: batchPortions230, portionOf: portionOf230 } = require("./scratch-v230/batch230.js");
function countUseErrOld(sets, a, b) { let n = 0; batchPortions230(sets, a, b).forEach(function (p) { p.cards.forEach(function (c) { if (c.use && c.err) n++; }); }); return n; }

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(seedLS, contentNewPath, contentJsPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(contentJsPath || path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__TC = TC_VOCAB; window.__TP = TP_VOCAB;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

const w = loadWindow();
check("eval không lỗi", w.__evalErr === "", w.__evalErr);
const C = w.__CONTENT;

/* ---- (a)+(b) đếm theo phạm vi ---- */
function allCards(v) { const out = []; (Array.isArray(v) ? v : Object.values(v)).forEach(s => { if (Array.isArray(s)) out.push(...s); else if (s && Array.isArray(s.cards)) out.push(...s.cards); else if (s && Array.isArray(s.words)) out.push(...s.words); }); return out; }
function countUseErr(sets, idxs) { let n = 0; idxs.forEach(i => { sets[i].cards.forEach(c => { if (c.use && c.err) n++; }); }); return n; }
function countUseErrAll(cards) { return cards.filter(c => c.use && c.err).length; }
check("SUA 31/12 v332: EN use+err dot 2 145->146 do +1 the class (bo 97) co use+err; EN use+err dot 2 = 145 (set 96-100) (SUA v274 dedup: -3 the co use+err o bo 96: brush, bus, wash; SUA 07/12 v286: 97->96 do break [97:16] bi dropVocab luc nap (4b EN dedup; the giu break [53:4] van co use+err); SUA 24/12 v316: 96 -> 145 (ten check cu ghi 97 lech bieu thuc 96 — sua luon cho khop; phan ra: 96=27 + 97=28 + 98=30 + 99=30 + 100=30; moi the deu sau); do lai bang probe_fixD_counts.js, khop GA run 51508606514", countUseErr(C.vocab, [96, 97, 98, 99, 100]) === 146, "đếm được " + countUseErr(C.vocab, [96, 97, 98, 99, 100]));
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; EN use+err toàn kho = 13798 (SUA 19/12 v308: 3484->8715, Dot A +5231 the EN moi CEFR-J deu co use+err; SUA 05/12 v284: 2463->2474 do +11 the EN moi co use+err; 517 (SUA v274 dedup: 412 -> 400): v197 116 + v198 145 + v199 127 + v200 129; SUA 03/12 v276: +903 the C2 moi -> 2443; SUA 04/12 v280: +20 the so dem EN moi -> 2463; SUA 17/11 v213: +120 the Band 0 moi, moi the deu co use+err; SUA 20/11 v225-fix: +950 the C2 moi -> 1482; SUA 28/11 v266 W1: +70 the moi -> 1540; SUA 06/12 v285: 2474->2476 do +2 the EN moi deu co use+err v285; SUA 07/12 v286: 2476->2477 (4b: +4 sleepy/drowsy/run into/bump into - 3 break/crosswalk/artifact; doi chieu test-loader nhap vs backup-v286-pre gains 46 - losses 45 = +1); SUA 14/12 v301 WR-EN/WR-ZH/WR-TC/WR-TP: +1000 the sau moi track; SUA 18/12 v306: 2488->3484 (do +1000 the WR v301; do lai bang scratch-v306/probe_useerr.js = 3484; SUA 23/12 v315 F5a: 8715->8717 do +2 the co use+err (recess bo 53, idx 5 + speciality bo 563, idx 7)); SUA 24/12 v316: 8717 -> 13785 do WR-EN dien use/err cho 5.068 the (sau EN 13.785/13.785; tong dot 116+145+127+129=517); do lai bang probe_fixD_counts.js, khop GA run 51508606514", countUseErrAll(allCards(C.vocab)) === 13821, "đếm được " + countUseErrAll(allCards(C.vocab)));
check("SUA 31/12 v332: ZH use+err dot 2 118->120 do +2 the moi A12 (bo 25: 灯笼/中秋) co use+err; ZH use+err dot 2 = 118 (SUA 19/12 v308: 117->118, Dot A +1 the ZH set 23-27; set 23-27) (SUA 23/11 v243: +17 the GF moi co use+err, 98 -> 115; (SUA v216 (1): dedup HSK1-5, P-block remap); SUA 21/11 v230: dem theo bo cu (portionOf) — bo 23 nhan them the donor 32; SUA 21/11 v231: bo cu 27 +3 the lap (deu co use+err); SUA 14/12 v301 WR-EN/WR-ZH/WR-TC/WR-TP: +1000 the sau moi track", countUseErrOld(C.zhVocab, 23, 28) === 120, "đếm được " + countUseErrOld(C.zhVocab, 23, 28));
check("SUA 31/12 v332: 14309->14354 do +45 the moi A12 deu co use+err; SUA 31/12 v331: 14305->14309 (+4 the moi diem 5 deu co use+err); ZH use+err toàn kho = 14309 (SUA 30/12 v328: 14300->14305 do +5 the moi v328 deu co use+err; SUA 19/12 v308: 6013->6014, Dot A +1 the ZH co use+err; v197 95 + v198 89 + v199 81 + v200 95 (SUA 23/11 v243: +842 the GF moi, 4166 -> 5008; SUA v216 (1): dedup HSK1-5, P-block remap 395 -> 360; SUA 18/11 v219: +280 the HSK1 moi, moi the deu co use+err -> 640; SUA 19/11 v220: +528 the HSK2 moi -> 1168; SUA 19/11 v221: +675 the HSK3 moi -> 1843; SUA 19/11 v222: +722 the HSK4 moi -> 2565; SUA v200: cap nhat so cong don; SUA v199: cap nhat so cong don; SUA 19/11 v223: +844 the HSK5 moi -> 3409; SUA 19/11 v224: +451 the HSK6 moi -> 3900; SUA 21/11 v231: +266 the lap -> 4166); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: 5010->5011 do +1 the 第一 co use+err v285; SUA 14/12 v301 WR-EN/WR-ZH/WR-TC/WR-TP: +1000 the sau moi track); SUA 24/12 v316: 6014 -> 9650 do WR-ZH dien use/err cho 3.636 the (sau ZH 14.300/9.650); do lai bang probe_fixD_counts.js, khop GA run 51508606514", countUseErrAll(allCards(C.zhVocab)) === 14354, "đếm được " + countUseErrAll(allCards(C.zhVocab))); /* SUA 29/12 v327: HSK7 */
check("TC use+err dot 2 = 75 (set 5-9)", countUseErr(w.__TC, [5, 6, 7, 8, 9]) === 75, "đếm được " + countUseErr(w.__TC, [5, 6, 7, 8, 9]));
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); TC use+err toàn kho = 6228 (SUA 20/12 v308 Đợt C C2: 3338->3410 do +72 thẻ mới đều có use+err; SUA 20/12 v308 Dot B (integrator): 3681->3338 do xoa 343 the trung deu co use+err, do lai runtime use&&err=3338; SUA 19/12 v308: 2657->3681, Dot A +1024 the TC moi co use+err; SUA 05/12 v284: 1652->1656 do +4 the TC moi co use+err; SUA 04/12 v281: 1646->1652 do +6 the so thu tu TC 14-19 v281; SUA 04/12 v280: +51 the so dem TC moi -> 1646; SUA 23/11 v242: 1539 + 56 the moi Barron's 600; SUA 22/11 v236: 925 + 614 the moi ETS/IIBC) (SUA 20/11 v226: 300 + 425 the moi) (v197 75 + v198 75 + v199 75 + v200 75 (SUA v200: cap nhat so cong don; SUA v199: cap nhat so cong don); SUA 06/12 v285: 1656->1658 do +2 the TC moi deu co use+err v285; SUA 14/12 v301 WR-EN/WR-ZH/WR-TC/WR-TP: +1000 the sau moi track; SUA 23/12 v315 F5a: 3410->3411 do +1 the railway (TC bo 389, idx 3) co use+err); SUA 24/12 v316: 3411 -> 6227 do WR-TC dien use/err cho 2.816 the (sau TC 6.227/6.227); do lai bang probe_fixD_counts.js, khop GA run 51508606514", countUseErrAll(allCards(w.__TC)) === 6228, "đếm được " + countUseErrAll(allCards(w.__TC)));
check("TP use+err dot 2 = 86 (SUA 05/12 v284: 75->86 do +11 the so thu tu TP moi o set 8; set 5-9)", countUseErr(w.__TP, [5, 6, 7, 8, 9]) === 86, "đếm được " + countUseErr(w.__TP, [5, 6, 7, 8, 9]));
check("SUA 31/12 v332: TP use+err 10373->10378 do +5 the moi A12 (TP); TP use+err toàn kho = 10373 (SUA 19/12 v308: 1311->4639, Dot A +3328 the TP moi co use+err; SUA 05/12 v284: 300->311 do +11 the so thu tu TP moi co use+err; v197 75 + v198 75 + v199 75 + v200 75 (SUA v200: cap nhat so cong don; SUA v199: cap nhat so cong don); SUA 14/12 v301 WR-EN/WR-ZH/WR-TC/WR-TP: +1000 the sau moi track); SUA 24/12 v316: 4639 -> 10373 do WR-TP dien use/err cho 6.734 the (sau TP 10.373/10.373); do lai bang probe_fixD_counts.js, khop GA run 51508606514", countUseErrAll(allCards(w.__TP)) === 10378, "đếm được " + countUseErrAll(allCards(w.__TP)));
let tpCol = 0, tpColAll = 0;
[5, 6, 7, 8, 9].forEach(i => { w.__TP[i].cards.forEach(c => { if (c.col) tpCol++; }); });
allCards(w.__TP).forEach(c => { if (c.col) tpColAll++; });
check("TP col dot 2 = 86 (SUA 05/12 v284: 75->86 do +11 the so thu tu TP moi o set 8; set 5-9)", tpCol === 86, "đếm được " + tpCol);
check("SUA 31/12 v332: TP col 10373->10378 do +5 the moi A12 (TP); TP col toàn kho = 10373 (SUA 19/12 v308: 311->3639, Dot A +3328 the TP moi co col; SUA 05/12 v284: 300->311 do +11 the so thu tu TP moi co col; v197 75 + v198 75 + v199 75 + v200 75 (SUA v200: cap nhat so cong don; SUA v199: cap nhat so cong don); SUA 24/12 v316: 3639 -> 10373 do WR-TP dien col cho 6.734 the (sau TP col 10.373/10.373); do lai bang probe_fixD_counts.js, khop GA run 51508606514", tpColAll === 10378, "đếm được " + tpColAll);
check("EN tip vẫn 26 (không đổi)", allCards(C.vocab).filter(c => c.tip).length === 26, "đếm được " + allCards(C.vocab).filter(c => c.tip).length);

/* ---- (c) thẻ cũ 0 diff ngoài 3 trường mới ---- */
const wb = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v198-pre", "content-new.js")), resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v274-pre", "content.js"))); /* SUA v274: wb nap voi content.js truoc dedup (xem ghi chu o loadWindow) */
check("backup eval không lỗi", wb.__evalErr === "", wb.__evalErr);
const Cb = wb.__CONTENT;
/* SUA v214 (e): bang merge dedup HSK6 — the giu duoc phep doi vi/ex/exv theo merge log. */
const mergeLog214 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_merge_log.json"), "utf8"));
const MERGE214_BY_SET_HAN = {};
mergeLog214.forEach(e => {
  MERGE214_BY_SET_HAN[e.keptFrom.set + ":" + e.han] = {
    vi: !!e.viMerged,
    ex: !(e.exSource && e.exSource.set === e.keptFrom.set && e.exSource.card === e.keptFrom.card)
  };
});
/* SUA v216 (1): dedup HSK1-5 — the giu duoc phep doi vi/ex/exv theo hsk15_merge_log.json (574 muc), cung quy tac nhu v214 (e). Da xac minh: 705 diff deu giai thich dung bang log nay (ex 309 + exv 301 + vi 95). */
const mergeLog216 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk15_merge_log.json"), "utf8"));
const MERGE216_BY_SET_HAN = {};
mergeLog216.forEach(e => {
  MERGE216_BY_SET_HAN[e.keptFrom.set + ":" + e.han] = {
    vi: !!e.viMerged,
    ex: !(e.exSource && e.exSource.set === e.keptFrom.set && e.exSource.card === e.keptFrom.card)
  };
});
/* SUA 29/11 v268 (TRIAGE w-t2-en-b): L2 thay 59 the trung vo tinh tai cho (data_l2.json, scratch-v268/w-en-mock) - the moi khac tu (w), nghia (vi), vi du (ex/exv). Map "set:pos" -> tu cu o backup; chi ap dung khi tu cu khop, neu khac thi diff van tinh (fail to chu khong lang le bo qua). */
const L2_EN_BY_SET_POS = { "70:0": "automation", "70:3": "breakthrough", "70:7": "cybercrime", "70:11": "virtual", "70:12": "innovation", "70:15": "privacy", "70:16": "gadget", "71:3": "seminar", "71:7": "plagiarism", "71:11": "vocational", "71:14": "enrol", "71:15": "assignment", "71:18": "distance learning", "72:0": "broadcast", "72:1": "headline", "72:7": "campaign", "72:9": "coverage", "72:16": "subscription", "72:18": "journalism", "73:0": "emission", "73:1": "deforestation", "73:2": "biodiversity", "73:3": "ecosystem", "73:4": "habitat", "73:5": "extinction", "73:8": "conservation", "73:14": "drought", "73:15": "renewable", "73:16": "contamination", "73:18": "carbon footprint", "74:1": "multinational", "74:2": "outsourcing", "74:10": "workforce", "74:14": "export", "74:15": "import", "75:2": "investment", "75:7": "monopoly", "75:8": "shareholder", "75:9": "revenue", "75:10": "expenditure", "75:13": "profit", "75:14": "budget", "77:1": "laboratory", "77:15": "discovery", "77:16": "theory", "79:1": "fever", "79:2": "cough", "79:3": "headache", "79:4": "blood pressure", "79:5": "appointment", "79:11": "medicine", "79:13": "clinic", "79:14": "check-up", "79:15": "dizzy", "79:16": "sore throat", "79:17": "stomachache", "79:18": "temperature", "101:0": "clean", "101:2": "tidy" };
/* SUA 07/12 v286: FIELD_FIX_197 (bang dung chung tu test_v197 — cung ho field-diff buoc 3/4b; xem ghi chu day du o test_v197_vocab_fields.js) — 353 field-diff GIU theo du lieu moi (12 dau wave 3 xac minh, AGENT_4b_D_STATUS.md nhom 2(b); T1 §5.2 + them 341: T1/vo chi thay 12 dau vi test chi in toi da 3 vi du/track — probe day du cho thay EN 60 + ZH 156 + TC 116 + TP 9 = 341; tat ca da doi chieu tung gia tri, deu la sua da duyet buoc 3/4b, KHONG co loi that).
   EN 60 = GĐ4-ENNV fix_G4_ENV.md (S2: hallucination/resilience/deplatform/cap student rents/cucumber/family chat; crow B115#16; duplicate-vi hall/shore) + sua ngu phap/cau vu (spent two weeks preparing, thin slices, make a trip plan, film soundtrack) + L14 (carbon->cacbon).
   ZH 156 = S3-C gop gloss trung read_B4a.md (vi: bo doan lap sau ";" / "," — 71/94 theo mau subsequence + con lai gop cap dau phay) + l14_edits.json 15 op vi (储蓄/急救/急诊/仲裁/邻里/城 — khop 12 vi) + sua ex/exv GĐ4-ZH (午睡 睡午觉 S1-05; bo "值得思考" x9; bo "请注意X" -> cau that; sua dich exv sai; sua ex lan tieng Viet; E11 扫描文件/供给关系/转发邮件/上传照片/报销车费).
   TC 116 = SYS-2 My hoa fix_TC_changes.json/fix_SYS2 (centre->center, lift->elevator, Analyse->Analyze, programme->program, travelling->traveling, favourite->favorite, at->on weekend, mobile->cell phone) + sua ngu phap/cau vu (Friday/PDF/upsells/wrong number) + bo lap tu (at all times always, this quarter this quarter) + L14 vi (chữ ký số, yêu cầu hoàn chi phí, phan biet vi trung: thói quen mua sắm, suy thoái, đổi ca) + resume->résumé fix_SYS10 (ETS/IIBC muc 407).
   TP 9 = fix_RECON_G4.md B6a S2 + l14 (베란다 ban công kính, 사물놀이 màn biểu diễn nhạc cụ truyền thống, 부작용, phòng cho khách, đường ăn, mức trung bình, Học thuyết).
   Key: "TRACK:key:field" (EN theo set:w, ZH theo set:han — cung han co the khac exv o set khac, TC/TP theo set:card); gia tri = gia tri moi da duyet — so nhap voi gia tri nay thay vi backup (sai gia tri van FAIL). EN use+err toan kho 2476->2477 cung pin o tren (4b: +4 sleepy/drowsy/run into/bump into - 3 break/crosswalk/artifact). */
const FIELD_FIX_197 = {
  /* SUA 25/12 v318 GA-fix: +10 vi "(thanh nhẹ)" GF 0025-2021 — doi chieu v317 GĐ2: 85 the them chu thich thanh nhe; 10 the nay nam trong backup cu nen hien diff o check 0-diff (cac the con lai la the moi sau backup, check tu bo qua vi khong co ban cu); gia tri do bang probe jsdom tren cay package, khop zh-fix REPORT §3.1. */
  /* SUA 31/12 v332: +1 vi A-content — the EN break a leg (bo 133 Collocation — Suc khoe va doi song) doi vi "gãy chân" -> "gãy chân; chúc may mắn (thành ngữ)" (A6, da kiem chung GĐ1). */
  "EN:133:break a leg:vi": "gãy chân; chúc may mắn (thành ngữ)",
  "ZH:15:关系:vi": "quan hệ (thanh nhẹ)",
  "ZH:21:学生:vi": "học sinh, sinh viên (thanh nhẹ)",
  "ZH:23:太阳:vi": "mặt trời (thanh nhẹ)",
  "ZH:30:对不起:vi": "xin lỗi (thanh nhẹ)",
  "ZH:44:位置:vi": "vị trí (thanh nhẹ)",
  "ZH:45:实际上:vi": "trên thực tế (thanh nhẹ)",
  "ZH:54:关系:vi": "quan hệ (thanh nhẹ)",
  "ZH:110:薪水:vi": "lương (thanh nhẹ)",
  "ZH:169:学生:vi": "học sinh, sinh viên (thanh nhẹ)",
  "ZH:189:学生:vi": "học sinh, sinh viên (thanh nhẹ)",
  /* SUA 15/12 v303 (L-08): bo 24 doi thanh tu chao hoi/gioi thieu — the "name" doi vi du theo bai moi. */
  "EN:24:name:ex": "My name is Linh.",
  "EN:24:name:exv": "Tôi tên là Linh.",
  /* SUA 23/12 v315 F5a (P2-S2-05): the "recess" bo 53 moi (content.js, sau "break") — vi/ex/exv moi theo du lieu moi; backup (live v196-v199) giu gia tri cu nen so truc tiep se lech. */
  "EN:53:recess:vi": "giờ ra chơi (ở trường, Mỹ)",
  "EN:53:recess:ex": "The children play outside at recess.",
  "EN:53:recess:exv": "Trẻ em chơi ngoài sân vào giờ ra chơi.",
  "EN:107:auditorium:vi": "hội trường (có sân khấu)",
  /* SUA 18/12 v306: 3 sua dung (v301 WR) — them "các" cho cum so nhieu + gach noi tinh tu ghep; do bang scratch-v306/probe_v198_cells.js. */
  "EN:1:fossil fuels:vi": "các nhiên liệu hóa thạch",
  "EN:1:greenhouse gases:vi": "các khí nhà kính",
  "EN:11:commercial:ex": "A thirty-second television commercial can cost a company a great deal of money.",
  /* SUA 18/12 v306: +37 field-diff giu theo du lieu moi (backup-v274-pre vs cay hien tai; FAIL line chi hien 3 dong dau nen triage dot truoc sot — do day du bang scratch-v306/probe_v198_alldiff.js = 37 diff: 11 ex sua dung + 26 ex2 bo 69 viet lai vi du chu cai theo bo chuan). */
  "EN:11:channel:ex": "A twenty-four-hour news channel reports important events as they happen.",
  "EN:46:shared bathroom:ex": "In this house, four students share a bathroom upstairs.",
  "EN:48:lie-in:ex": "On Sundays, I love having a long lie-in until nine o'clock.",
  "EN:48:sleepover:ex": "My daughter had a sleepover at her friend's house last Saturday.",
  "EN:54:wrap a gift:ex": "She wrapped a gift in red paper for her mother's birthday.",
  "EN:54:fireworks:ex": "We watched fireworks at midnight by the river on New Year's Eve.",
  "EN:55:add to cart:ex": "He added a shirt to the cart but waited for a sale before paying.",
  "EN:57:Q&A session:ex": "We will have a short Q&A session after the main talk.",
  "EN:58:solo travel:ex": "At twenty-five, she tried solo travel for the first time in Hue.",
  "EN:80:therapy:ex": "After the accident, she needed months of physiotherapy.",
  "EN:81:logistics provider:ex": "A logistics provider moves our goods by lorry.",
  "EN:69:A:ex2": "A - apple: quả táo",
  "EN:69:B:ex2": "B - ball: quả bóng",
  "EN:69:C:ex2": "C - cat: con mèo",
  "EN:69:D:ex2": "D - dog: con chó",
  "EN:69:E:ex2": "E - egg: quả trứng",
  "EN:69:F:ex2": "F - fish: con cá",
  "EN:69:G:ex2": "G - girl: cô gái",
  "EN:69:H:ex2": "H - hat: cái mũ",
  "EN:69:I:ex2": "I - ice: nước đá",
  "EN:69:J:ex2": "J - juice: nước ép",
  "EN:69:K:ex2": "K - kite: cái diều",
  "EN:69:L:ex2": "L - lion: con sư tử",
  "EN:69:M:ex2": "M - milk: sữa",
  "EN:69:N:ex2": "N - nose: cái mũi",
  "EN:69:O:ex2": "O - orange: quả cam",
  "EN:69:P:ex2": "P - pig: con lợn",
  "EN:69:Q:ex2": "Q - queen: nữ hoàng",
  "EN:69:R:ex2": "R - rabbit: con thỏ",
  "EN:69:S:ex2": "S - sun: mặt trời",
  "EN:69:T:ex2": "T - tree: cái cây",
  "EN:69:U:ex2": "U - umbrella: cái ô",
  "EN:69:V:ex2": "V - van: xe tải nhỏ",
  "EN:69:W:ex2": "W - water: nước",
  "EN:69:X:ex2": "X - box: cái hộp",
  "EN:69:Y:ex2": "Y - yellow: màu vàng",
  "EN:69:Z:ex2": "Z - zoo: vườn thú",
  "EN:107:hall:ex": "We sing in the school hall.",
  "EN:107:hall:exv": "Chúng ta hát trong sảnh trường.",
  "EN:107:hall:vi": "sảnh lớn (phòng sinh hoạt chung)",
  "EN:108:seaside:vi": "vùng ven biển (nơi nghỉ mát)",
  "EN:108:shore:ex": "Waves wash the shore.",
  "EN:108:shore:exv": "Sóng vỗ vào bờ.",
  "EN:108:shore:vi": "bờ (mép nước)",
  "EN:115:crow:ex": "A black crow sits on the fence.",
  "EN:115:crow:exv": "Một con quạ đen đậu trên hàng rào.",
  "EN:115:crow:vi": "quạ",
  "EN:154:live in a flat:ex": "We live in a flat in the city centre.",
  "EN:158:disagree with:ex": "Disagree with someone politely.",
  "EN:179:a formal register:exv": "Bài luận dùng ngữ vực trang trọng.",
  "EN:179:a formal register:vi": "ngữ vực trang trọng",
  "EN:210:a traumatic experience:ex": "People need support after a traumatic experience.",
  "EN:210:a traumatic experience:exv": "Mọi người cần được hỗ trợ sau một trải nghiệm sang chấn.",
  "EN:223:to reduce food waste at school:ex": "Reduce food waste at school.",
  "EN:223:to reduce food waste at school:exv": "Hãy giảm lãng phí thực phẩm tại trường học.",
  "EN:224:to upcycle old garments:exv": "Hãy tái chế quần áo cũ một cách sáng tạo.",
  "EN:226:a protected heritage site:ex": "Protect our heritage sites.",
  "EN:226:a protected heritage site:exv": "Hãy bảo vệ các di tích di sản của chúng ta.",
  "EN:230:an ethical dilemma in healthcare:exv": "Hãy tranh luận về tình huống tiến thoái lưỡng nan về đạo đức trong y tế.",
  "EN:230:an ethical dilemma in healthcare:vi": "tình huống tiến thoái lưỡng nan về đạo đức trong y tế",
  "EN:250:an AI hallucination:ex": "An AI hallucination invents false information.",
  "EN:250:an AI hallucination:exv": "Hiện tượng máy tự bịa thông tin tạo ra thông tin sai.",
  "EN:252:to sequester carbon in soil:vi": "giữ cacbon trong đất",
  "EN:253:a resilience-building programme:ex": "A resilience-building programme teaches skills to handle setbacks.",
  "EN:253:a resilience-building programme:exv": "Chương trình rèn khả năng phục hồi dạy kỹ năng ứng phó với thất bại.",
  "EN:257:a robotics competition team:exv": "Đội thi chế tạo một người máy.",
  "EN:260:fugitive methane emissions:exv": "Khí mê-tan rò rỉ từ các giếng cũ mà không được kiểm soát.",
  "EN:269:a post-operative complication abroad:ex": "A post-operative complication abroad makes care harder.",
  "EN:277:to deplatform a speaker:exv": "Nền tảng loại diễn giả khỏi nền tảng sau phản đối.",
  "EN:277:to deplatform a speaker:vi": "loại diễn giả khỏi nền tảng",
  "EN:288:a surveillance oversight board:exv": "Hội đồng giám sát việc giám sát rà soát camera.",
  "EN:288:a surveillance oversight board:vi": "ban giám sát hoạt động giám sát",
  "EN:290:a cobalt supply chain:exv": "Chuỗi cung ứng coban cung cấp nguyên liệu cho pin.",
  "EN:295:to cap student rents:ex": "Campaigners want a law to cap student rents.",
  "EN:295:to cap student rents:exv": "Nhà vận động muốn có luật giới hạn giá thuê sinh viên.",
  "EN:296:a gamified revision app:exv": "Ứng dụng ôn tập trò chơi hóa tăng cường việc ôn tập.",
  "EN:298:to repower an ageing wind farm:exv": "Chủ sở hữu thay tua-bin mới cho trang trại gió cũ (nâng cấp).",
  "EN:298:to repower an ageing wind farm:vi": "thay tua-bin mới cho trang trại gió cũ (nâng cấp)",
  "EN:300:a green prescribing scheme:exv": "Chương trình kê đơn xanh kê đơn cho bệnh nhân đi dạo thiên nhiên.",
  "EN:301:to archive born-digital records:exv": "Kho lưu trữ bảo quản hồ sơ gốc số.",
  "EN:301:to archive born-digital records:vi": "hồ sơ gốc số",
  "EN:305:internet connection:ex": "A weak internet connection keeps interrupting the lesson.",
  "EN:307:cut into slices:ex": "Cut the cucumber into thin slices for the salad.",
  "EN:307:fully ripe:exv": "Hãy chọn xoài chín hẳn; chúng ngọt và mềm.",
  "EN:308:trip plan:ex": "Let us make a trip plan with one city each day.",
  "EN:311:wrap in paper:ex": "Wrap the gift nicely in colourful paper.",
  "EN:314:family chat:ex": "Create a family chat for your relatives.",
  "EN:314:family chat:exv": "Hãy tạo nhóm chat gia đình cho người thân của bạn.",
  "EN:315:book author:ex": "The author wrote this book for children.",
  "EN:316:film music:ex": "The film has a beautiful film soundtrack.",
  "EN:321:blocked nose:ex": "I have a blocked nose, so I breathe through my mouth.",
  "EN:321:blocked nose:exv": "Tôi bị nghẹt mũi nên phải thở bằng miệng.",
  "EN:321:painful throat:vi": "đau họng",
  "EN:321:sneeze a lot:ex": "She sneezes a lot when she catches a cold.",
  "EN:321:sneeze a lot:exv": "Cô ấy hắt hơi nhiều khi bị cảm lạnh.",
  "EN:89:carbon sequestration:ex": "Forests help carbon sequestration by storing carbon in trees and soil.",
  "EN:89:ocean acidification:ex": "Ocean acidification harms coral reefs because acid water damages them.",
  "EN:89:ocean acidification:exv": "Axit hóa đại dương làm hại rạn san hô vì nước axit phá hủy chúng.",
  "EN:92:thesis defence:ex": "He spent two weeks preparing for a thesis defence in front of three teachers.",
  "TC:100:11:exv": "Hãy nghiên cứu các thói quen mua sắm.",
  "TC:100:11:vi": "các thói quen mua sắm",
  "TC:100:12:exv": "Hãy theo dõi một thói quen mua sắm.",
  "TC:100:12:vi": "một thói quen mua sắm",
  "TC:100:4:ex": "Analyze the data set.",
  "TC:108:4:exv": "Hãy đầu tư vào ngành robot.",
  "TC:108:4:vi": "ngành robot (robot học)",
  "TC:114:13:exv": "Hãy yêu cầu hoàn chi phí đi lại hằng tháng.",
  "TC:114:13:vi": "yêu cầu hoàn chi phí đi lại",
  "TC:11:9:ex": "We need a twin room for two friends traveling together.",
  "TC:121:10:exv": "Hãy hoãn bàn về đề xuất.",
  "TC:121:10:vi": "hoãn bàn về đề xuất",
  "TC:121:6:exv": "Hãy dàn xếp ngoài tòa.",
  "TC:121:6:vi": "dàn xếp ngoài tòa",
  "TC:126:2:ex": "Practice an elevator pitch.",
  "TC:12:0:ex": "Look at the menu and choose your favorite dish.",
  "TC:137:10:exv": "Hãy chuẩn bị cho giai đoạn kinh tế đi xuống.",
  "TC:137:10:vi": "giai đoạn kinh tế đi xuống",
  "TC:137:9:exv": "Hãy chuẩn bị cho suy thoái kinh tế kéo dài.",
  "TC:137:9:vi": "suy thoái kinh tế kéo dài",
  "TC:138:5:vi": "một mối đe dọa an ninh mạng",
  "TC:138:6:exv": "Hãy phòng thủ trước các mối đe dọa an ninh mạng.",
  "TC:138:6:vi": "các mối đe dọa an ninh mạng",
  "TC:143:7:ex": "Enroll in a certification course.",
  "TC:150:6:ex": "Organize a birthday celebration.",
  "TC:170:0:ex": "Book a meeting room for Friday early.",
  "TC:173:8:ex": "Direct a visitor to the elevator.",
  "TC:174:13:ex": "Attach a report in PDF format to the email.",
  "TC:177:11:ex": "Wear protective gloves at all times.",
  "TC:177:7:ex": "Switch off equipment after hours.",
  "TC:177:7:exv": "Hãy tắt thiết bị sau giờ làm.",
  "TC:186:1:ex": "Stay within budget this quarter.",
  "TC:186:1:exv": "Hãy chi tiêu trong ngân sách trong quý này.",
  "TC:187:6:ex": "Break a deadlock with a new offer.",
  "TC:187:6:exv": "Hãy phá vỡ bế tắc bằng đề xuất mới.",
  "TC:188:2:ex": "Keep a falling defect rate falling.",
  "TC:188:2:exv": "Hãy giữ cho tỉ lệ lỗi đang giảm tiếp tục giảm.",
  "TC:189:5:ex": "Scale up operations gradually.",
  "TC:189:5:exv": "Hãy mở rộng quy mô hoạt động dần dần.",
  "TC:18:7:ex": "We rest on the weekend.",
  "TC:190:14:ex": "Avoid breaching a financial covenant.",
  "TC:190:14:exv": "Hãy tránh vi phạm điều khoản tài chính trong hợp đồng vay.",
  "TC:190:1:ex": "Improve liquidity steadily.",
  "TC:190:1:exv": "Hãy cải thiện tính thanh khoản một cách ổn định.",
  "TC:191:1:exv": "Hãy cùng đặt mục tiêu cho năm.",
  "TC:191:1:vi": "đặt mục tiêu cho năm",
  "TC:191:3:ex": "Give constructive feedback kindly and in private.",
  "TC:191:3:exv": "Hãy đưa phản hồi mang tính xây dựng một cách riêng tư và thiện chí.",
  "TC:192:12:exv": "Hãy rút ngắn thời gian giao hàng.",
  "TC:192:5:exv": "Hãy theo dõi lô hàng trực tuyến theo thời gian thực.",
  "TC:193:2:exv": "Hãy thay thế hệ thống cũ đã lỗi thời.",
  "TC:193:2:vi": "hệ thống cũ đã lỗi thời",
  "TC:193:4:exv": "Hãy kiểm thử việc di chuyển dữ liệu.",
  "TC:195:10:ex": "Honor a fiduciary duty.",
  "TC:204:8:ex": "Organize a virtual team building event.",
  "TC:208:1:exv": "Hãy đổi nhiều ca với đồng nghiệp một cách công bằng.",
  "TC:208:1:vi": "đổi nhiều ca với đồng nghiệp",
  "TC:208:5:exv": "Hãy đổi một ca với đồng nghiệp.",
  "TC:208:5:vi": "đổi một ca với đồng nghiệp",
  "TC:209:14:exv": "Hãy làm theo lịch thanh toán theo đợt.",
  "TC:209:14:vi": "lịch thanh toán theo đợt",
  "TC:211:0:vi": "chứng từ vận chuyển xuyên biên giới",
  "TC:213:13:exv": "Hãy xin quyết định thuế từ sớm.",
  "TC:216:1:exv": "Hãy theo dõi được tồn kho theo thời gian thực.",
  "TC:216:1:vi": "khả năng theo dõi tồn kho theo thời gian thực",
  "TC:21:12:ex": "You need to transfer to another bus at the city center.",
  "TC:224:3:ex": "Navigate local regulations skillfully.",
  "TC:229:8:ex": "Building upkeep is done monthly.",
  "TC:230:11:vi": "tính đủ điều kiện / điều kiện đủ tiêu chuẩn",
  "TC:230:14:ex": "Late bids are disqualified.",
  "TC:233:4:exv": "Nhân viên giới thiệu ứng viên được thưởng.",
  "TC:234:2:ex": "A wellness program boosts morale.",
  "TC:234:6:vi": "hoàn trả chi phí",
  "TC:234:8:exv": "Các công ty khởi nghiệp cung cấp quyền mua cổ phiếu (cho nhân viên).",
  "TC:235:1:ex": "A mentorship program pairs juniors with seniors.",
  "TC:235:2:exv": "Cố vấn cấp cao giúp ra quyết định sắc bén hơn.",
  "TC:236:5:ex": "Staff upsells a product politely.",
  "TC:239:4:exv": "Phí cấp phép tài trợ cho thương hiệu.",
  "TC:241:6:exv": "Vụ rò rỉ dữ liệu nghiêm trọng tốn hàng triệu đô la.",
  "TC:246:3:exv": "Hãy yêu cầu hoàn phí đi lại (tính theo dặm) sau chuyến đi.",
  "TC:247:6:exv": "Hãy cải thiện việc giải quyết ngay lần đầu.",
  "TC:250:10:vi": "điểm hòa vốn",
  "TC:253:7:ex": "A refurbishment center repairs returns.",
  "TC:253:8:ex": "Product recycling programs cut waste.",
  "TC:255:7:ex": "Analyze the cash flow statement carefully.",
  "TC:256:7:exv": "Hãy trả trợ cấp thôi việc hậu hĩnh.",
  "TC:257:13:ex": "Authorized resellers only.",
  "TC:258:2:vi": "chương trình trò chuyện tự động (chatbot)",
  "TC:262:6:exv": "Hãy thêm chân trang email kèm số điện thoại.",
  "TC:262:6:vi": "chân trang email",
  "TC:263:13:ex": "Call the landline, not my cell phone.",
  "TC:263:4:ex": "Sorry, you've got the wrong number.",
  "TC:265:11:exv": "Xin xem báo cáo đính kèm.",
  "TC:266:3:ex": "Staff gets a meal allowance.",
  "TC:266:9:ex": "He received a leaving payment.",
  "TC:266:9:exv": "Anh ấy đã nhận khoản trả khi nghỉ việc.",
  "TC:269:11:ex": "Use the stairwell, not the elevator.",
  "TC:269:2:vi": "hộp sơ cứu",
  "TC:273:14:ex": "Give directions to the elevator.",
  "TC:274:2:ex": "Pay the checkout clerk on the left.",
  "TC:275:11:vi": "ổ USB / thiết bị lưu trữ USB",
  "TC:276:13:ex": "Set the margins to two centimeters.",
  "TC:278:0:ex": "I work a night shift this week.",
  "TC:278:0:exv": "Tôi làm ca đêm trong tuần này.",
  "TC:281:7:ex": "Call a repairman for the elevator.",
  "TC:282:3:exv": "Chúng ta kỷ niệm mười năm.",
  "TC:283:10:exv": "Đừng làm việc kém hiệu quả trong tháng này.",
  "TC:283:10:vi": "làm việc kém hiệu quả / không đạt kỳ vọng",
  "TC:283:1:exv": "Hãy viết bản tự đánh giá trước.",
  "TC:283:1:vi": "bản tự đánh giá",
  "TC:287:6:exv": "Phòng nghỉ của chúng tôi ở tầng ba.",
  "TC:287:6:vi": "phòng cho khách ở / phòng nghỉ",
  "TC:3:0:w": "résumé",
  "TC:49:9:vi": "chữ ký số",
  "TC:55:3:ex": "The vending machine is near the elevator.",
  "TC:55:8:exv": "Lò vi sóng ở phòng ăn nhỏ.",
  "TC:63:9:exv": "Cảm ơn phản hồi của khách hàng.",
  "TC:89:6:exv": "Hãy yêu cầu hoàn chi phí của bạn trong tuần này.",
  "TC:89:6:vi": "yêu cầu hoàn chi phí",
  "TP:110:0:vi": "sự nóng lên",
  "TP:113:3:exv": "Phòng (khách sạn) sạch.",
  "TP:113:3:vi": "phòng cho khách (khách sạn)",
  "TP:121:9:exv": "Đây là đường ăn.",
  "TP:130:2:exv": "Đây là mức trung bình.",
  "TP:161:1:exv": "Học thuyết rất quan trọng.",
  "TP:212:5:ex": "부작용이 발생하는 것을 조심해야 해요.",
  "TP:212:5:exv": "Phải cẩn thận vì tác dụng phụ có thể xảy ra.",
  "TP:231:13:exv": "Tôi đã làm xét nghiệm phản ứng dị ứng.",
  "TP:27:6:vi": "ban công kính",
  "TP:81:9:exv": "Tôi xem màn biểu diễn nhạc cụ truyền thống.",
  "TP:81:9:vi": "màn biểu diễn nhạc cụ truyền thống",
  "ZH:顾客:vi": "khách hàng",
  "ZH:102:遗产:vi": "di sản",
  "ZH:103:房间:exv": "Tôi đã đặt một phòng, ngày mai nhận phòng.",
  "ZH:103:旅游:vi": "du lịch (tham quan); đi du lịch (tham quan, ngắm cảnh)",
  "ZH:103:旅行:vi": "du lịch (chuyến đi); đi du lịch, chuyến đi; đi chơi",
  "ZH:103:机场:exv": "Chúng ta đến sân bay đón người.",
  "ZH:103:签证:vi": "thị thực; visa",
  "ZH:107:外汇:vi": "ngoại hối",
  "ZH:108:急诊:vi": "khoa cấp cứu",
  "ZH:108:护理:vi": "chăm sóc (bệnh nhân)",
  "ZH:10:米饭:vi": "cơm",
  "ZH:115:行为艺术:exv": "Cô ấy đã biểu diễn nghệ thuật trình diễn.",
  "ZH:116:停火:exv": "Hai bên đã đạt được thỏa thuận ngừng bắn.",
  "ZH:119:招牌菜:exv": "Món đặc trưng của quán này rất ngon.",
  "ZH:119:招牌菜:vi": "món đặc trưng của quán (món tủ)",
  "ZH:119:点菜:exv": "Nhân viên phục vụ cung cấp dịch vụ gọi món.",
  "ZH:120:台风:vi": "bão (nhiệt đới)",
  "ZH:120:气温:vi": "nhiệt độ (không khí)",
  "ZH:128:学分:vi": "tín chỉ",
  "ZH:12:会议:exv": "Chiều ba giờ có một cuộc họp.",
  "ZH:131:仲裁:vi": "trọng tài (phân xử tranh chấp)",
  "ZH:131:签证:vi": "thị thực; visa",
  "ZH:131:谈判代表:ex": "谈判代表提出了新的方案。",
  "ZH:131:谈判代表:exv": "Đại diện đàm phán đã đưa ra phương án mới.",
  "ZH:131:谈判代表:vi": "đại diện đàm phán",
  "ZH:134:邻里:vi": "xóm giềng",
  "ZH:137:急诊:vi": "khoa cấp cứu",
  "ZH:138:报销:exv": "Nhân viên xin hoàn tiền chi phí.",
  "ZH:138:报销:vi": "xin hoàn tiền (chi phí đã ứng trước)",
  "ZH:138:转正:exv": "Cô ấy đã thuận lợi được chuyển chính thức (hết thời gian thử việc).",
  "ZH:13:旅游:vi": "du lịch (tham quan); đi du lịch (tham quan, ngắm cảnh)",
  "ZH:140:医保:ex": "公司给员工交医保。",
  "ZH:140:医保:exv": "Công ty đóng bảo hiểm y tế cho nhân viên.",
  "ZH:141:粮食:vi": "lương thực",
  "ZH:142:治理:vi": "quản lý, xử lý (vấn đề); quản lý khắc phục",
  "ZH:143:减肥:exv": "Chúng ta phải tìm hiểu kế hoạch giảm cân.",
  "ZH:143:游泳:exv": "Chúng ta phải tìm hiểu khóa học bơi.",
  "ZH:143:瑜伽:ex": "她每天练习瑜伽。",
  "ZH:143:瑜伽:exv": "Cô ấy tập yoga mỗi ngày.",
  "ZH:144:旅游:vi": "du lịch (tham quan); đi du lịch (tham quan, ngắm cảnh)",
  "ZH:144:旅行:vi": "du lịch (chuyến đi); đi du lịch, chuyến đi; đi chơi",
  "ZH:144:行李:ex": "出发前要准备好行李。",
  "ZH:144:行李:exv": "Trước khi khởi hành phải chuẩn bị hành lý.",
  "ZH:145:数字:vi": "con số",
  "ZH:146:持续:vi": "kéo dài liên tục",
  "ZH:147:奖学金:exv": "Chúng ta phải tìm hiểu người nhận học bổng.",
  "ZH:147:校园:exv": "Chúng ta phải tìm hiểu hoạt động trong trường.",
  "ZH:148:处方:ex": "医生开了处方，要按时吃药。",
  "ZH:148:处方:exv": "Bác sĩ đã kê đơn, phải uống thuốc đúng giờ.",
  "ZH:148:急诊:exv": "Chúng ta phải tìm hiểu bệnh nhân cấp cứu.",
  "ZH:148:急诊:vi": "khoa cấp cứu",
  "ZH:148:手术:exv": "Việc chuẩn bị phẫu thuật rất quan trọng.",
  "ZH:148:护理:vi": "chăm sóc (bệnh nhân)",
  "ZH:148:治疗:exv": "Chúng ta phải tìm hiểu quá trình điều trị.",
  "ZH:149:发射:vi": "phóng (tên lửa, vệ tinh); phát (sóng)",
  "ZH:14:疼:vi": "đau",
  "ZH:14:药:vi": "thuốc",
  "ZH:150:朗读:vi": "đọc to",
  "ZH:150:阅读:ex": "阅读理解是考试的重要部分。",
  "ZH:150:阅读:exv": "Đọc hiểu là phần quan trọng của kỳ thi.",
  "ZH:150:阅读:vi": "đọc; đọc hiểu",
  "ZH:151:储蓄:vi": "tiền tiết kiệm",
  "ZH:151:汇款:vi": "chuyển tiền (qua ngân hàng, bưu điện)",
  "ZH:153:热身:ex": "运动前要做热身运动。",
  "ZH:154:折扣:exv": "Hãy chú ý tới hàng chiết khấu.",
  "ZH:156:市场:ex": "市场变化很快。",
  "ZH:156:汇率:ex": "汇率波动很大。",
  "ZH:156:消费:ex": "消费水平提高了。",
  "ZH:156:需求:ex": "市场需求很大。",
  "ZH:158:回收:vi": "tái chế, thu hồi",
  "ZH:158:环境:ex": "环境保护很重要。",
  "ZH:158:能源:ex": "新能源很重要。",
  "ZH:160:动机:vi": "động cơ",
  "ZH:160:压力:ex": "工作压力很大。",
  "ZH:163:护照:ex": "护照过期了。",
  "ZH:164:老板:ex": "老板要求很高。",
  "ZH:165:参与:vi": "tham gia",
  "ZH:168:米饭:vi": "cơm",
  "ZH:169:字典:vi": "từ điển",
  "ZH:16:汇报:vi": "báo cáo (trình bày)",
  "ZH:171:办理:vi": "giải quyết, làm",
  "ZH:173:诚信:vi": "chữ tín, trung thực; giữ chữ tín; đáng tin",
  "ZH:178:粮食:vi": "lương thực",
  "ZH:17:护理:vi": "chăm sóc (bệnh nhân)",
  "ZH:188:待遇:vi": "đãi ngộ",
  "ZH:188:能力:exv": "Năng lực của anh ấy đã được mọi người công nhận.",
  "ZH:191:车站:vi": "bến xe, trạm xe; nhà ga",
  "ZH:197:新鲜:vi": "tươi; mới mẻ",
  "ZH:199:外汇:vi": "ngoại hối",
  "ZH:200:签约:vi": "ký kết",
  "ZH:202:治理:vi": "quản lý, xử lý (vấn đề); quản lý khắc phục",
  "ZH:202:绿色:vi": "màu xanh lá; xanh (môi trường)",
  "ZH:205:签字:vi": "ký tên",
  "ZH:210:旅游:vi": "du lịch (tham quan); đi du lịch (tham quan, ngắm cảnh)",
  "ZH:215:台风:vi": "bão (nhiệt đới)",
  "ZH:223:楼梯:vi": "cầu thang",
  "ZH:224:配送:vi": "phân phối, giao hàng",
  "ZH:235:及格:vi": "đạt (điểm chuẩn); thi đỗ",
  "ZH:237:上传照片:ex": "旅行回来以后，我把照片上传到群里了。",
  "ZH:237:扫描文件:ex": "请扫描文件后发过去，我马上看。",
  "ZH:237:扫描文件:exv": "Hãy quét tài liệu rồi gửi qua, tôi xem ngay.",
  "ZH:237:转发邮件:ex": "请把这封邮件转发给同事，大家一起看。",
  "ZH:240:取款机:vi": "máy rút tiền (ATM)",
  "ZH:240:报销车费:ex": "出差的车费可以报销，记得留好票。",
  "ZH:24:镜子:vi": "gương",
  "ZH:250:养成习惯:ex": "从小养成习惯，长大做事会有条理。",
  "ZH:250:养成习惯:exv": "Từ nhỏ hình thành thói quen, lớn lên làm việc sẽ ngăn nắp, có nề nếp.",
  "ZH:250:留守儿童:ex": "社会应该多关心留守儿童，让他们得到更多的关爱。",
  "ZH:250:留守儿童:exv": "Xã hội nên quan tâm nhiều hơn đến trẻ em ở lại quê, để các em nhận được nhiều sự quan tâm hơn.",
  "ZH:252:种草拔草:exv": "Cô ấy nảy sinh ý muốn mua rồi mua luôn, xem nhiều bài đánh giá rồi mới đặt hàng.",
  "ZH:252:种草拔草:vi": "nảy sinh ý muốn mua (vì được giới thiệu) rồi mua luôn",
  "ZH:259:指纹解锁:ex": "她的手机用指纹解锁，一按就开了。",
  "ZH:262:供给关系:ex": "过年的时候，蔬菜的供给关系很紧张，价格会涨。",
  "ZH:262:供给关系:exv": "Dịp Tết, quan hệ cung ứng rau rất căng thẳng, giá sẽ tăng.",
  "ZH:262:促销手段:exv": "Biện pháp khuyến mãi rất nhiều, có giảm giá khi đủ mức, có quà tặng, còn có bốc thăm.",
  "ZH:262:促销手段:vi": "biện pháp khuyến mãi",
  "ZH:26:回收:vi": "tái chế, thu hồi",
  "ZH:27:小时:vi": "giờ (tiếng đồng hồ)",
  "ZH:28:矮:vi": "thấp",
  "ZH:28:绿色:vi": "màu xanh lá; xanh (môi trường)",
  "ZH:29:饱:vi": "no",
  "ZH:签收:vi": "ký nhận",
  "ZH:30:姓:vi": "họ; họ (tên họ)", // SUA 07/12 v286: họ -> họ; họ (tên họ) do v284, QĐ-0612-25
  "ZH:31:新鲜:vi": "tươi; mới mẻ",
  "ZH:33:车站:vi": "bến xe, trạm xe; nhà ga",
  "ZH:34:检查:vi": "kiểm tra",
  "ZH:36:回收:vi": "tái chế, thu hồi",
  "ZH:48:讲座:vi": "buổi giảng, bài giảng; tọa đàm; bài giảng chuyên đề",
  "ZH:49:急救:vi": "sơ cứu",
  "ZH:51:分数:vi": "điểm số",
  "ZH:51:阅读:vi": "đọc; đọc hiểu",
  "ZH:53:气温:vi": "nhiệt độ (không khí)",
  "ZH:53:运动:vi": "vận động, thể thao",
  "ZH:59:博士:vi": "tiến sĩ",
  "ZH:63:成语:vi": "thành ngữ",
  "ZH:64:午睡:ex": "中午我睡午觉。",
  "ZH:65:讲座:vi": "buổi giảng, bài giảng; tọa đàm; bài giảng chuyên đề",
  "ZH:68:药:vi": "thuốc",
  "ZH:68:运动:vi": "vận động, thể thao",
  "ZH:69:感谢:vi": "cảm ơn (trang trọng)",
  "ZH:69:道歉:vi": "xin lỗi (trang trọng)",
  "ZH:70:成绩:exv": "Điểm số của anh ấy đã tiến bộ.",
  "ZH:70:食堂:vi": "nhà ăn",
  "ZH:75:工资:exv": "Mỗi tháng ngày 15 phát lương.",
  "ZH:80:机遇:vi": "cơ hội",
  "ZH:81:储蓄:vi": "tiền tiết kiệm",
  "ZH:81:汇率:vi": "tỉ giá; tỉ giá hối đoái",
  "ZH:81:需求:exv": "Nhu cầu của khách hàng rất lớn.",
  "ZH:82:遗产:vi": "di sản",
  "ZH:84:绿色:vi": "màu xanh lá; xanh (môi trường)",
  "ZH:叔叔:vi": "chú; bác trai",
  "ZH:8:阿姨:vi": "cô; dì",
  "ZH:92:教授:exv": "Tôi đi thăm giáo sư.",
  "ZH:92:课堂:vi": "lớp học (giờ học); giờ học",
  "ZH:95:程序:exv": "Anh ấy đang học lập trình.",
  "ZH:96:手术:exv": "Ngày mai anh ấy phải phẫu thuật, hy vọng ca phẫu thuật thành công.",
  "ZH:96:检查:vi": "kiểm tra",
  "ZH:96:治疗:exv": "Anh ấy đang được điều trị, tình hình đã khá hơn nhiều.",
  "ZH:9:小时:vi": "giờ (tiếng đồng hồ)",
  "ZH:38:和:vi": "và; hòa thuận, hài hòa",
  "ZH:112:粉丝:vi": "người hâm mộ, người theo dõi; miến; bún tàu",
  "ZH:232:转机:vi": "quá cảnh; sự chuyển biến tốt",
  "ZH:236:自负:vi": "tự phụ; chịu trách nhiệm", /* SUA 29/12 v327: +4 vi gop tu vung HSK7 (doi chieu 4/4 khop the goc HSK7 trong applied-fixed.js; toa do backup nhu v327_fix_v201.json) */
};
function diffOld(a, b, label) {
  const NEWF = { use: 1, err: 1, col: 1, r: 1, ipa: 1, pinyin: 1 }; /* SUA v204 V204-1: v204 sua 12 pinyin ZH sai thanh dieu (probe v204 la chuan kiem soat pinyin); SUA v202: v202 sua 304 r TP + 5 ipa TC + 2 ipa EN (kiem khung RR); probe v202 la chuan kiem soat r/ipa */
  let d = 0; const ex = [];
  const arrA = Array.isArray(a) ? a : Object.values(a);
  const arrB = Array.isArray(b) ? b : Object.values(b);
  var listA = arrA;
  if (arrA.length !== arrB.length) {
    /* SUA 17/11 v213: v213 them bo moi (EN +6 bo Band 0, ZH +10 bo HSK6) — bo moi da kiem o probe v213; chi so sanh cac bo cu. SUA v214 (b): ZH +8 bo HSK6 moi -> delta 18. */
    /* SUA 01/01 v335: EN delta 251->252 do +1 bo Octanove moi; SUA 21/12 v311 run13-fix: TP delta 109->110 (+1 bo moi v428 'Chao hoi va gioi thieu', L-08 GĐ2); SUA 19/12 v308: delta EN 100->251, TC 91->179, TP 5->109 (Dot A them bo moi: EN 574-323=251, TC 469-290=179, TP 429-319=110; SUA 23/12 v315 F4: TP 429->460 (+31 bo NIKL), delta 110->141; SUA 29/12 v324: TP 460->539 (+79 bo NIKL moi), delta 141->220; do bang scratch-v308/probe_fields_counts.js) */ var delta = label === "EN vocab" ? 252 : /* SUA 15/12 v303: EN delta 99->100 (+1 bo phu idx 422) */ /* SUA 04/12 v280: EN delta 98->99 (+1 bo so dem v280); TC delta 88->91 (+3 bo so dem v280) */ /* SUA 03/12 v276: EN delta 54->98 (+44 bo C2 moi) */ label === "ZH vocab" ? 290 : /* SUA 29/12 v327: 170->290 do +120 bo HSK 7-9 (561-271) */ label === "TC vocab" ? 179 : label === "TP vocab" ? 220 : 0; /* SUA 29/11 v266 W5: TP +5 bo the loai v319-v323 -> delta 5 */ /* SUA 23/11 v242: TC +4 bo v374-v377 -> delta 88 (84 + 4); SUA 22/11 v236: TC +41 bo v333-v373 -> delta 84 (43 + 41) */ /* SUA 20/11 v226: TC +29 bo v290-v318 o CUOI kho nen tien to van khop */ /* SUA 21/11 v227: ZH +6 bo da am moi -> delta 202; SUA 21/11 v230: gop 32 bo (473->441) -> delta 170 (441-271) */ /* SUA 20/11 v225-fix: EN 6->54 (+48 bo C2 moi); ZH giu 196 */ /* SUA 18/11 v219: +14 bo HSK1 moi -> delta 32 (18 cu + 14 v219); SUA 19/11 v220: +27 bo HSK2 moi -> delta 59; SUA 19/11 v221: +34 bo HSK3 moi -> delta 93; SUA 19/11 v222: +37 bo HSK4 moi -> delta 130; SUA 19/11 v223: +43 bo HSK5 moi -> delta 173; SUA 19/11 v224: +23 bo HSK6 moi -> delta 196 */
    check(label + " số bộ: cũ giữ nguyên, v213 thêm " + delta + " bộ mới", arrA.length === arrB.length + delta, arrA.length + " vs " + arrB.length);
    if (arrA.length !== arrB.length + delta) return;
    /* SUA 17/11 v213: 6 bo Band 0 moi CHEN o giua kho EN (chi so 303-308) — loai ra roi moi so sanh theo chi so; ZH +10 bo HSK6 o CUOI kho nen tien to van khop. */
    if (label === "EN vocab") listA = arrA.slice(0, 303).concat(arrA.slice(309));
    /* SUA 21/11 v230: gop bo dich chi so — so sanh bo CU theo danh tinh (portionOf: bo nhan chi lay phan the dau, bo donor lay phan the o offset trong bo nhan), khong so theo chi so moi. */
    if (label === "ZH vocab") { listA = []; for (let _i = 0; _i < arrB.length; _i++) { const _p = portionOf230(arrA, _i); listA.push(_p ? { cards: _p.cards } : { cards: [] }); } }
  }
  listA.slice(0, arrB.length).forEach((s, i) => {
    const ca = Array.isArray(s) ? s : (s.cards || s.words || []);
    const cb = Array.isArray(arrB[i]) ? arrB[i] : (arrB[i].cards || arrB[i].words || []);
    if (label === "ZH vocab") {
      /* SUA v214 (e): dedup xoa 530 the giua bo lam dich vi tri — so sanh theo HAN trong bo (han duy nhat trong bo; the (b) moi + the v201 moi khong trung han cu nen tu dong bo qua);
         the giu sau merge duoc phep doi vi (neu viMerged) / ex+exv (neu exSource != keptFrom); col/pinyin da nam trong NEWF. */
      const byHan = {};
      cb.forEach(c => { (byHan[c.han] = byHan[c.han] || []).push(c); });
      ca.forEach((c, j) => {
        /* SUA 21/11 v231: bo qua the lap v231 (co khoa gfl) — the MOI, han co the trung
           the cu trong backup nen so theo han se so nham (vd vocab[27][16] 中午: ex/exv/gfl moi). */
        if ("gfl" in c) return;
        const olds = byHan[c.han] || [];
        if (!olds.length) return;
        const o = olds[0];
        const mg = MERGE214_BY_SET_HAN[i + ":" + c.han];
        const mg15 = MERGE216_BY_SET_HAN[i + ":" + c.han];
        const keys = new Set([...Object.keys(c), ...Object.keys(o)]);
        keys.forEach(k => {
          if (NEWF[k]) return;
          if (mg && ((k === "vi" && mg.vi) || ((k === "ex" || k === "exv") && mg.ex))) return;
          if (mg15 && ((k === "vi" && mg15.vi) || ((k === "ex" || k === "exv") && mg15.ex))) return;
          if (i === 112 && c.han === "采访" && k === "vi") return; // SUA 06/12 v285: v285-045 gop vi trung 采访
          const fkZH = FIELD_FIX_197["ZH:" + i + ":" + c.han + ":" + k] !== undefined ? FIELD_FIX_197["ZH:" + i + ":" + c.han + ":" + k] : FIELD_FIX_197["ZH:" + c.han + ":" + k]; /* SUA 07/12 v286: field-diff giu theo du lieu moi — so voi gia tri pin thay vi backup; uu tien key co set (cung han co the khac exv o set khac, vd 治疗), roi moi key chi theo han (vi gop S3-C nhat quan theo han, vd 签收 o set 2/78/224) */
          if (fkZH !== undefined) { if (JSON.stringify(c[k]) !== JSON.stringify(fkZH)) { d++; if (ex.length < 3) ex.push(label + "[" + i + "][" + j + "]." + k + " (pin)"); } return; }
          if (JSON.stringify(c[k]) !== JSON.stringify(o[k])) { d++; if (ex.length < 3) ex.push(label + "[" + i + "][" + j + "]." + k); }
        });
      });
    } else if (label === "EN vocab") {
      /* SUA v274 dedup: dedup xoa 96 the trung giua bo lam dich vi tri — so sanh theo
         W trong bo (tu duy nhat trong bo; the moi / the L2 thay the co w khong co
         trong backup thi tu dong bo qua, nhu nhanh ZH so theo han); the giu sau gop
         doi use/err da nam trong NEWF. Da kiem chung bang probe truoc khi sua: 0 diff
         (by-w, dung dung loader that cua test). L2_EN_BY_SET_POS giu lai de doi chieu
         lich su (8 the L2 moi trung w voi the cu khac trong cung bo — probe thay vi/ex
         cua chung khop the cu do nen van 0 diff). */
      const byW = {};
      cb.forEach(c => { (byW[c.w] = byW[c.w] || []).push(c); });
      ca.forEach((c, j) => {
        const olds = byW[c.w] || [];
        if (!olds.length) return;
        const o = olds[0];
        const keys = new Set([...Object.keys(c), ...Object.keys(o)]);
        keys.forEach(k => { if (NEWF[k]) return; const fkEN = FIELD_FIX_197["EN:" + i + ":" + c.w + ":" + k]; /* SUA 07/12 v286: field-diff giu theo du lieu moi — so voi gia tri pin thay vi backup */ if (fkEN !== undefined) { if (JSON.stringify(c[k]) !== JSON.stringify(fkEN)) { d++; if (ex.length < 3) ex.push(label + "[" + i + "][" + j + "]." + k + " (pin)"); } return; } if (JSON.stringify(c[k]) !== JSON.stringify(o[k])) { d++; if (ex.length < 3) ex.push(label + "[" + i + "][" + j + "]." + k); } });
      });
    } else {
      /* SUA 07/12 v286: so sanh theo W trong bo nhu nhanh EN (thay vi theo vi tri) — dedup 4b/SYS-5 xoa the giua bo lam dich vi tri, so theo vi tri tao diff day chuyen gia (o v197: TC 4713 diff, hau het la cascade sau the bi xoa nhu "a pie chart" [25][8]); the moi (w khong co trong backup, tru the co pin FIELD_FIX_197) tu dong bo qua nhu nhanh EN. */
      const byW = {};
      cb.forEach(c => { (byW[c.w] = byW[c.w] || []).push(c); });
      ca.forEach((c, j) => {
        const olds = byW[c.w] || [];
        const o = olds[0];
        const keys = new Set([...Object.keys(c), ...(o ? Object.keys(o) : [])]);
        keys.forEach(k => {
          if (NEWF[k]) return;
          const fkTT = FIELD_FIX_197[(label === "TC vocab" ? "TC:" : "TP:") + i + ":" + j + ":" + k]; /* SUA 07/12 v286: field-diff giu theo du lieu moi — so voi gia tri pin thay vi backup (ke ca khi w doi nhu resume->résumé, khong co the backup tuong ung) */
          if (fkTT !== undefined) { if (JSON.stringify(c[k]) !== JSON.stringify(fkTT)) { d++; if (ex.length < 3) ex.push(label + "[" + i + "][" + j + "]." + k + " (pin)"); } return; }
          if (!o) return;
          if (JSON.stringify(c[k]) !== JSON.stringify(o[k])) { d++; if (ex.length < 3) ex.push(label + "[" + i + "][" + j + "]." + k); }
        });
      });
    }
  });
  check(label + " 0 diff ngoài use/err/col", d === 0, ex.join("; ") || (d + " diff"));
}
diffOld(C.vocab, Cb.vocab, "EN vocab");
diffOld(C.zhVocab, Cb.zhVocab, "ZH vocab");
diffOld(w.__TC, wb.__TC, "TC vocab");
diffOld(w.__TP, wb.__TP, "TP vocab");

/* ---- (d) UI đường người dùng: bước 1 hiện, bước 2 ẩn ---- */
const EN_USE0 = C.vocab[96].cards[0].use, EN_ERR0 = C.vocab[96].cards[0].err;
w.eval("lessonStart = Date.now(); openLesson({type:'vocab', setIdx:96})");
let t = appTxt(w);
check("EN bước 1 hiện 'Cách dùng:'", t.includes("Cách dùng:"));
check("EN bước 1 hiện đúng nội dung use thẻ wake", t.includes(norm(EN_USE0)));
check("EN bước 1 hiện 'Lỗi thường gặp:'", t.includes("Lỗi thường gặp:"));
check("EN bước 1 hiện đúng nội dung err thẻ wake", t.includes(norm(EN_ERR0)));
click(w, "#vocabHeardNext");
t = appTxt(w);
check("EN bước 2 ẩn 'Cách dùng:'", !t.includes("Cách dùng:"));
check("EN bước 2 ẩn 'Lỗi thường gặp:'", !t.includes("Lỗi thường gặp:"));

const ZH_USE0 = C.zhVocab[23].cards[0].use, ZH_ERR0 = C.zhVocab[23].cards[0].err;
w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:23', idx:23})");
t = appTxt(w);
check("ZH bước 1 hiện 'Cách dùng:'", t.includes("Cách dùng:"));
check("ZH bước 1 hiện đúng nội dung use thẻ 天气", t.includes(norm(ZH_USE0)));
check("ZH bước 1 hiện 'Lỗi thường gặp:'", t.includes("Lỗi thường gặp:"));
check("ZH bước 1 hiện đúng nội dung err thẻ 天气", t.includes(norm(ZH_ERR0)));
click(w, "#zhHeardNext");
t = appTxt(w);
check("ZH bước 2 ẩn 'Cách dùng:'", !t.includes("Cách dùng:"));
check("ZH bước 2 ẩn 'Lỗi thường gặp:'", !t.includes("Lỗi thường gặp:"));

const TC_USE0 = w.__TC[5].cards[0].use, TC_ERR0 = w.__TC[5].cards[0].err;
w.eval("tcOpenStep('v5','practice')");
t = appTxt(w);
check("TC bước 1 hiện 'Cách dùng:'", t.includes("Cách dùng:"));
check("TC bước 1 hiện đúng nội dung use thẻ invoice", t.includes(norm(TC_USE0)));
check("TC bước 1 hiện 'Lỗi thường gặp:'", t.includes("Lỗi thường gặp:"));
check("TC bước 1 hiện đúng nội dung err thẻ invoice", t.includes(norm(TC_ERR0)));
click(w, "#ttHeardNext");
t = appTxt(w);
check("TC bước 2 ẩn 'Cách dùng:'", !t.includes("Cách dùng:"));
check("TC bước 2 ẩn 'Lỗi thường gặp:'", !t.includes("Lỗi thường gặp:"));

const TP_COL0 = w.__TP[5].cards[0].col, TP_USE0 = w.__TP[5].cards[0].use, TP_ERR0 = w.__TP[5].cards[0].err;
w.eval("tpOpenStep('v5','practice')");
t = appTxt(w);
check("TP bước 1 hiện col '병원에 가다'", t.includes("병원에 가다"));
check("TP bước 1 hiện 'Cách dùng:'", t.includes("Cách dùng:"));
check("TP bước 1 hiện đúng nội dung use thẻ 병원", t.includes(norm(TP_USE0)));
check("TP bước 1 hiện 'Lỗi thường gặp:'", t.includes("Lỗi thường gặp:"));
check("TP bước 1 hiện đúng nội dung err thẻ 병원", t.includes(norm(TP_ERR0)));
click(w, "#ttHeardNext");
t = appTxt(w);
check("TP bước 2 ẩn 'Cách dùng:'", !t.includes("Cách dùng:"));
check("TP bước 2 ẩn 'Lỗi thường gặp:'", !t.includes("Lỗi thường gặp:"));

/* ---- (e)+(f) cache + chuỗi cấm ---- */
check("sw.js cache v198; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359"), "");
check("Wav2Vec2 = 0 (index)", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0);
check("Wav2Vec2 = 0 (content-new)", (cnSrc.match(/Wav2Vec2/g) || []).length === 0);
check("Wav2Vec2 = 0 (sw)", (swSrc.match(/Wav2Vec2/g) || []).length === 0);

console.log("==== v198 vocab fields: PASS " + (total - fails) + " / FAIL " + fails + " ====");
process.exit(fails ? 1 : 0);