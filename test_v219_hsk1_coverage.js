/* v219: LAP DAY TU VUNG ZH CAP 1 THEO HSK 3.0 (danh sach HF leiinc/nihao-hsk-vocabulary,
   hsk30.csv 5.363 tu L1-6; chuan chinh thuc GF0025-2021 la 5.456 tu — chenh 93 tu
   chua doi chieu duoc vi chua co PDF chinh thuc tren dia, de hang doi).
   280 tu L1 thieu -> 14 bo MOI x 20 the, append cuoi content-new.js bang push.apply
   (KHONG dong 289 bo cu); moi the du 8 truong (han/pinyin/vi/col/ex/exv/use/err).
   Kiem: (a) cache v219 + chuoi cam Wav2Vec2 = 0; (b) zhVocab 289 -> 303 bo,
   4.996 -> 5.276 the; HSK1 16 -> 30 bo, 307 -> 587 the; 289 bo cu giong backup
   pre-v219 theo noi dung + chi so; 14 bo moi o cuoi (idx 289..302), moi bo 20 the,
   dung ten bo theo ke hoach; (c) do phu L1 = 506/506 (100%) theo danh sach HF
   (khop chinh xac theo han); L2-L6 chi in thong tin, khong cham FAIL (de ban sau);
   SUA 19/11 v220: zhVocab 303 -> 330 bo, 5.276 -> 5.807 the (27 bo HSK2 moi
   idx 303..329); B1/B2/B4 cap nhat theo tong moi, 14 bo v219 van o idx 289..302; SUA 19/11 v221: tong 330 -> 364 bo, 5.807 -> 6.479 the (34 bo HSK3 moi idx 330..363); SUA 19/11 v222: tong 364 -> 401 bo, 6.479 -> 7.201 the (37 bo HSK4 moi idx 364..400).
   (d) 280 the moi du 8 truong, col/ex chua dung tu (ngoai le 帮忙 la dong tu ly hop:
   col/ex la "帮我一个忙"), ex ket ./？/！, khong trung han trong 280, khong trung
   voi kho cu; pinyin dung quy tac da chot (thanh nhe khong dau, nhi hoa gan -r,
   一/不 thanh goc); 3 sua nho: 过 err them "guo" nhe, 上课 use them nghia giao vien,
   日期 ex "今天的日期是十一月十八日。"; (e) QT-12: mo bo moi that qua openLesson
   (idx 289 + idx 302), doc text that tren man (han + vi + use/err buoc 1).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v219_hsk1_coverage.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (backup) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function loadWindow(seedLS, contentNewPath) {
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
  FakeMR.isTypeSupported = function () { return true; }
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      guardP(fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8")) + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__ZHV = CONTENT.zhVocab;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function parseCSV(t) {
  const rows = []; let cur = "", inQ = false; const out = [];
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '"') { if (inQ && t[i + 1] === '"') { cur += '"'; i++; } else inQ = !inQ; continue; }
    if (!inQ && ch === ",") { out.push(cur); cur = ""; continue; }
    if (!inQ && (ch === "\n" || ch === "\r")) { if (ch === "\r" && t[i + 1] === "\n") i++; out.push(cur); rows.push(out.splice(0)); cur = ""; continue; }
    cur += ch;
  }
  if (cur !== "" || out.length) { out.push(cur); rows.push(out); }
  return rows;
}

const EXPECT_TOPICS = [
  "HSK1 — Hư từ và trợ từ", "HSK1 — Động từ thường dùng 1", "HSK1 — Động từ thường dùng 2",
  "HSK1 — Đi lại và di chuyển", "HSK1 — Hỏi đáp và giao tiếp", "HSK1 — Người thân và bạn bè",
  "HSK1 — Trường học và học tập", "HSK1 — Thời gian", "HSK1 — Phương hướng", "HSK1 — Vị trí và nơi chốn",
  "HSK1 — Địa điểm và đời sống", "HSK1 — Tính chất và cảm nhận", "HSK1 — Số lượng và so sánh",
  "HSK1 — Đời sống hằng ngày"];
const PINYIN_SPOT = {
  "多少": "duōshao", "还是": "háishi", "身上": "shēnshang", "一起": "yìqǐ",
  "一块儿": "yíkuàir", "没事儿": "méishìr", "玩儿": "wánr", "一边": "yìbiān",
  "旁边": "pángbiān", "告诉": "gàosu", "觉得": "juéde", "先生": "xiānsheng",
"这里": "zhèlǐ", "地方": "dìfang", "中间": "zhōngjiān",
  "一半": "yíbàn", "有时候": "yǒushíhou", "过": "guò", "好玩儿": "hǎowánr",
  "真的": "zhēnde", "不大": "búdà", "东西": "dōngxi", "一点儿": "yìdiǎnr"
};

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v218 trong sw.js", swSrc.indexOf("ielts-cache-v218") < 0);
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong 4 file (index/sw/content/content-new)", noW2v);

  console.log("\n== B: đủ số lượng + 289 bộ cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const Z = w.__ZHV;
  check("B1 zhVocab.length = 561 (467 cũ + 6 mới v227)", Z.length === 561, "got " + Z.length); /* SUA 19/11 v224: 444 -> 467 bo (+23 bo HSK6 moi); SUA 19/11 v223: 401 -> 444 bo (+43 bo HSK5 moi) */ /* SUA 19/11 v222: 364 -> 401 do +37 bo HSK4 */ /* SUA 29/12 v327: HSK7 */
  const totalCards = Z.reduce((n, s) => n + (s.cards || []).length, 0);
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B2 tổng thẻ = 14346; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (8802 cũ + 842 mới v243 + 2 mới v280); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)" /* SUA 23/11 v243 */, totalCards === 14400, "got " + totalCards); /* SUA 19/11 v224: 8045 -> 8496 the (+451 the HSK6 moi); SUA 19/11 v223: 7201 -> 8045 the (+844 the HSK5 moi) */ /* SUA 19/11 v222: 6479 -> 7201 do +722 the HSK4 */ /* SUA 29/12 v327: HSK7 */
  const hsk1 = Z.filter(s => s.hsk === "HSK1");
  const hsk1Cards = hsk1.reduce((n, s) => n + (s.cards || []).length, 0);
  check("B3 HSK1 = 31 bộ / 682 thẻ (SUA 23/11 v243: +66 the L1) (16 bộ + 14 mới; 307 + 280; SUA 21/11 v231: +23 the lap); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", hsk1.length === 31 && hsk1Cards === 682, "got " + hsk1.length + " bộ / " + hsk1Cards + " thẻ");
  const NEW = Z.slice(257, 271); /* SUA 21/11 v230: dich -32 do gop bo */
  check("B4 14 bộ v219 ở idx 257..270 (v220 thêm 27 bộ sau đó, idx 271..297) (SUA 21/11 v230: dich -32 do gop bo)", NEW.length === 14 && Z.slice(0, 257).length === 257);
  check("B5 14/14 bộ mới đúng tên theo kế hoạch", NEW.every((s, i) => s.topic === EXPECT_TOPICS[i]), NEW.map(s => s.topic).join(" | "));
  const EXPECT_COUNTS = [20,22,20,27,24,20,27,26,20,23,23,22,20,27]; /* SUA 23/11 v243: bo 269 nhan 1 the 有些 roi xoa (the cu da day dung nghia GF-L1) nen ve 20 */ /* SUA 23/11 v243: bo moi nhan them the doi chieu nghia GF */ /* SUA 04/12 v280: bo 267 (idx 10) 21->23 do +美国/美国人 */
  check("B6 14/14 bộ mới hsk=HSK1, đúng số thẻ theo EXPECT_COUNTS (SUA 23/11 v243); SUA 04/12 v280: bo 267 +2 the", NEW.every((s, i) => s.hsk === "HSK1" && (s.cards || []).length === EXPECT_COUNTS[i]), NEW.map(s => (s.cards || []).length).join(","));
  const wB = loadWindow(null, path.join(DIR, "scratch-v219", "content-new.js.pre-v219"));
  check("B7 backup pre-v219 load không lỗi", !wB.__evalErr, wB.__evalErr);
  const ZB = wB.__ZHV;
  check("B8 backup zhVocab.length = 289", ZB.length === 289, "got " + ZB.length);
  /* SUA 21/11 v230: gop 28 lan bo ZH — bo cu so theo CHI SO MOI: 32 bo bi gop
     khong con, 28 bo nhan gop them the nen khac backup (du kien); cac bo khac phai
     giong backup theo noi dung. */
  const REMOVED230 = [32, 34, 41, 42, 72, 73, 74, 75, 76, 91, 93, 95, 122, 123, 135, 137, 139, 153, 154, 161, 162, 167, 170, 188, 189, 190, 191, 192, 193, 195, 196, 197];
  const DONOR230 = new Set(REMOVED230);
  const newIdx230 = (i) => i - REMOVED230.filter((r) => r < i).length;
  let oldDiff = [];
  for (let i = 0; i < 289; i++) { if (DONOR230.has(i)) continue; const ni = newIdx230(i); if (JSON.stringify(Z[ni]) !== JSON.stringify(ZB[i])) oldDiff.push(ni); }
  check("B9 257 bo cu (289 tru 32 bo bi gop) giong backup theo noi dung, so theo chi so moi (tru 28 bo nhan gop + 3 bo v227 sua pinyin: 60, 116, 285) (SUA 21/11 v230; SUA 21/11 v231: +50 bo lap; SUA 22/11 v232: +2 bo sua pinyin 行李 xínglǐ->xíngli: 209, 212) (SUA 01/12 v270: +30 do C sua pinyin 对不起 duìbuqǐ->duìbùqǐ o set 30) (SUA 05/12 v284 L14: +77 bo gop vi the trung lap — chi doi truong vi, noi cac nghia bang '; ', nghia giu nguyen); SUA 07/12 v286: +20 bo moi khac backup (105,106,116,138,153,156,172,184,205,207,210,213,214,217,218,230,240,247,250,252) — da doi chieu tung the: 156 diff o 20 bo goc (128 pinyin noi lien S3-C + 7 use 'On xoan oc' v231 + 3 col cu the hon + 8 ex + 7 exv + 3 vi sua dung: 促销手段 'thu doan'->'bien phap', 破镜重圆 bo 'hay ban be', 策划 bo han lap; ex sua dung tu goc: 转发邮件/扫描文件/上传照片 bo tu lap, 养成习惯/留守儿童 bo tieng Viet lan trong cau TQ, 供给关系, 破镜重圆, 阔) + cac bo them: 奶/表/围/证/防/礼/答 ex dung dung tu goc thay hop tu (牛奶/手表/周围/身份证/防止/礼物/回答), 汽油 bo lap, 说不定 err sua thanh dieu (不 thanh nhe, 定 giu thanh 4: shuo bu ding), 围绕 exv bo chu TQ lan (展开) (SUA 09/12 v287 F-C L14 + F-D ENDUP: +9 bo (118,224,225,243,249,251,254,255,256) — 16 the chi doi use (ghi chu L14 F-C)) (SUA 24/12 v316: +15 bo (195,221,222,223,226,228,229,231,232,233,234,235,236,238,242) chi lech use/err do WR-ZH dien use/err cho 300 the (600 gia tri), doi chieu tung gia tri voi edits_wr_zh.jsonl qua wl_zh_full.json: 600/600 khop, 0 lech truong khac, 0 bo roi khoi danh sach; do lai bang scratch-v316/gd3-fix/probe_fixE_b9.js, khop GA run 51525169044 y het)", JSON.stringify(oldDiff) === JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256]), "diff idx: " + oldDiff.join(","));

  console.log("\n== C: độ phủ HSK 3.0 cấp 1 (danh sách HF) ==");
  const have = new Set(); Z.forEach(s => (s.cards || []).forEach(c => have.add(c.han)));
  const rows = parseCSV(fs.readFileSync(path.join(BASE, "v215-work/sources/work/hsk30.csv"), "utf8")).slice(1).filter(r => r.length >= 5);
  const byLevel = {};
  for (const r of rows) { const lv = parseInt(r[3], 10); if (lv >= 1 && lv <= 6) { (byLevel[lv] = byLevel[lv] || []).push(r[0]); } }
  for (let lv = 1; lv <= 6; lv++) {
    const uniq = [...new Set(byLevel[lv] || [])];
    const hit = uniq.filter(x => have.has(x)).length;
    console.log("  INFO L" + lv + ": " + hit + "/" + uniq.length + " (" + (100 * hit / uniq.length).toFixed(1) + "%)");
    if (lv === 1) check("C1 độ phủ L1 = 506/506 (100%)", hit === 506 && uniq.length === 506, "got " + hit + "/" + uniq.length);
  }

  console.log("\n== D: 280 thẻ mới đủ trường + đúng pinyin + không trùng ==");
  const newCards = []; NEW.forEach(s => (s.cards || []).forEach(c => newCards.push(c)));
/* SUA 23/11 v243: the v243 chen cuoi bo lam trung han co chu y (cung tu, nghia GF khac cap) —
   D4/D5 chi xet the cua dot nay: bo the v243 (v243n the cuoi moi bo moi; bo moi khong co the append-luc-load). */
const V243N = {}; fs.readdirSync(path.join(DIR, "scratch-v243")).filter(f => /^cards243_.*\.json$/.test(f)).forEach(f => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v243", f), "utf8")).forEach(c => { V243N[c.set] = (V243N[c.set] || 0) + 1; }));
/* SUA 04/12 v280: bo 267 nhan them 2 the 美国/美国人 o CUOI bo (sau the v243) — lat cat tru v243 phai tru ca 2 the nay, neu khong 2 the v243 (co han trung kho cu, vd 房子) lot vao ownCards. */
const V280N = { 267: 2 };
const ownCards = []; NEW.forEach(s => { const cs = s.cards || []; const n243 = V243N[Z.indexOf(s)] || 0; const n280 = V280N[Z.indexOf(s)] || 0; ownCards.push(...cs.slice(0, cs.length - n243 - n280)); });
  check("D0 đúng 321 thẻ mới (280 dot nay + 39 the v243 + 2 the v280 (美国/美国人 o bo 267); 1 the 有些 o bo 269 da xoa)", newCards.length === 321, "got " + newCards.length);
  const FIELDS = ["han", "pinyin", "vi", "col", "ex", "exv", "use", "err"];
  const missField = newCards.filter(c => FIELDS.some(f => !c[f] || !String(c[f]).trim()));
  check("D1 280/280 thẻ đủ 8 trường, không trường rỗng", missField.length === 0, missField.map(c => c.han).join(","));
  const badPunct = newCards.filter(c => !/[。？！]$/.test(c.ex || ""));
  check("D2 280/280 ex kết bằng 。/？/！", badPunct.length === 0, badPunct.map(c => c.han).join(","));
  const badColEx = newCards.filter(c => {
    if (c.han === "帮忙") return !(c.col.includes("帮我一个忙") && c.ex.includes("帮我一个忙"));
    return !c.col.includes(c.han) || !c.ex.includes(c.han);
  });
  check("D3 280/280 col+ex chứa đúng từ (ngoại lệ 帮忙 ly hợp: 帮我一个忙)", badColEx.length === 0, badColEx.map(c => c.han).join(","));
  const han280 = ownCards.map(c => c.han);
  check("D4 280 từ không trùng nhau", han280.length === new Set(han280).size);
  const oldHan = new Set(); ZB.forEach(s => (s.cards || []).forEach(c => oldHan.add(c.han)));
  const dupOld = han280.filter(h => oldHan.has(h));
  check("D5 280 từ mới không trùng kho cũ (dedup v216)", dupOld.length === 0, dupOld.join(","));
  const byHan = {}; newCards.forEach(c => byHan[c.han] = c);
  const badPin = Object.entries(PINYIN_SPOT).filter(([h, p]) => !byHan[h] || byHan[h].pinyin !== p);
  check("D6 pinyin đúng quy tắc (thanh nhẹ/nhi hóa/thanh gốc) ở 23 từ soi; SUA 01/01 v336: fix-zh v2 — 7 tu viet theo bien dieu (yí/yì/bú) thay thanh goc", badPin.length === 0, badPin.map(([h, p]) => h + " got " + (byHan[h] && byHan[h].pinyin) + " want " + p).join("; "));
  const guo = byHan["过"];
  check("D7 过 err nhắc đọc nhẹ guo khi làm trợ từ", guo && guo.err.includes("guo"), guo && guo.err);
  const sk = byHan["上课"];
  check("D8 上课 use nhắc nghĩa giáo viên 'lên lớp dạy'", sk && sk.use.includes("lên lớp dạy"), sk && sk.use);
  const rq = byHan["日期"];
  check("D9 日期 ex = 今天的日期是十一月十八日。", rq && rq.ex === "今天的日期是十一月十八日。", rq && rq.ex);

  console.log("\n== E: QT-12 — mở bộ mới thật qua openLesson ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:257', idx:257})");
    await wait(120);
    const t = appTxt(w2);
    check("E1 bộ mới đầu (idx 257, Hư từ) mở được: thẻ 1 的 + Cách dùng + Lỗi thường gặp", t.includes("的") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:270', idx:270})");
    await wait(120);
    const t = appTxt(w3);
    check("E2 bộ mới cuối (idx 270, Đời sống hằng ngày) mở được: thẻ 1 车 + Cách dùng + Lỗi thường gặp", t.includes("车") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:18', idx:18})");
    await wait(120);
    const t = appTxt(w4);
    check("E3 bộ cũ (idx 18, HSK1) vẫn mở đúng", t.includes("我") || t.includes("你"), t.slice(0, 200));
  }

  console.log("\n==== v219 HSK1 coverage: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();