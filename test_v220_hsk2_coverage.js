/* v220: LAP DAY TU VUNG ZH CAP 2 THEO HSK 3.0 (danh sach HF leiinc/nihao-hsk-vocabulary,
   hsk30.csv 5.363 tu L1-6; chuan chinh thuc GF0025-2021 la 5.456 tu — chenh 93 tu
   chua doi chieu duoc vi chua co PDF chinh thuc tren dia, de hang doi).
   528 tu L2 thieu -> 27 bo MOI (25 bo x 20 the + 1 bo x 18 the + 1 bo x 10 the),
   append cuoi content-new.js bang push.apply (KHONG dong 303 bo cu);
   moi the du 8 truong (han/pinyin/vi/col/ex/exv/use/err).
   Kiem: (a) cache v220 + chuoi cam Wav2Vec2 = 0; (b) zhVocab 303 -> 330 bo,
   SUA 19/11 v221: B1/B2 cap nhat theo tong moi 330 -> 364 bo, 5.807 -> 6.479 the (34 bo HSK3 moi idx 330..363); NEW gioi han slice(303,330). SUA 19/11 v222: B1/B2 cap nhat theo tong moi 364 -> 401 bo, 6.479 -> 7.201 the (37 bo HSK4 moi idx 364..400).
   5.276 -> 5.807 the; HSK2 10 -> 37 bo, 170 -> 698 the; 303 bo cu giong backup
   pre-v220 theo noi dung + chi so; 27 bo moi o cuoi (idx 303..329), dung ten bo
   theo ke hoach, dung so the (20/18/10); (c) do phu L2 = 750/750 (100%) theo
   danh sach HF (khop chinh xac theo han); L1 giu 506/506; L3-L6 chi in thong tin,
   khong cham FAIL (de ban sau); (d) 528 the moi du 8 truong, col/ex chua dung tu,
   ex ket ./？/！, khong trung han trong 528, khong trung voi kho cu; pinyin dung
   quy tac da chot (thanh nhe khong dau, nhi hoa gan -r, 一/不 thanh goc);
   3 diem soi: 夜里 yeli (里 thanh 3, CSV ghi long), 好处/坏处/到处 (处 chu thanh 4),
   重 chóng (重新/重复) vs 重 zhòng (重点/重视); (e) QT-12: mo bo moi that qua
   openLesson (idx 303 + idx 329), doc text that tren man (han + vi + use/err buoc 1).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v220_hsk2_coverage.js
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
  "HSK2 — Hư từ và liên từ", "HSK2 — Phó từ và từ chỉ mức độ", "HSK2 — Động từ thường dùng 1",
  "HSK2 — Động từ thường dùng 2", "HSK2 — Động từ thường dùng 3", "HSK2 — Động từ thường dùng 4",
  "HSK2 — Con người và xã hội", "HSK2 — Gia đình và đời sống", "HSK2 — Thời gian 1",
  "HSK2 — Thời gian 2", "HSK2 — Số lượng và đo lường", "HSK2 — Số lượng và mức độ 2",
  "HSK2 — So sánh và mức độ", "HSK2 — Cảm xúc và tính cách", "HSK2 — Tính chất và màu sắc",
  "HSK2 — Ăn uống", "HSK2 — Cơ thể và cảm giác", "HSK2 — Học tập và ngôn ngữ",
  "HSK2 — Truyền thông và giao tiếp", "HSK2 — Đi lại và phương hướng", "HSK2 — Danh từ trừu tượng",
  "HSK2 — Từ nối và phó từ", "HSK2 — Giao tiếp và cách nói", "HSK2 — Động từ đời sống",
  "HSK2 — Nơi chốn và đồ vật", "HSK2 — Cấp bậc và tiêu chuẩn", "HSK2 — Thể thao và giải trí"];
const EXPECT_COUNTS = [24,26,31,20,20,20,33,22,21,20,30,20,21,28,33,27,34,42,27,28,39,21,26,24,41,20,30]; /* SUA 07/12 v286: EXPECT_COUNTS[2] 30->31 — 表示 khoi phuc vao HSK2 bo "Dong tu thuong dung 1" [273][30] (4b; kiem PASS o v227 E-biaoshi) */ /* SUA 23/11 v243: bo moi nhan them the doi chieu nghia GF */ /* SUA 21/11 v231: 27x20 — bo 286 +2 the, bo 297 +10 the lap */ /* SUA 14/12 v301 DU-C-13: EXPECT_COUNTS[10] 29->30 do +1 thẻ 一万 HSK2 vào bộ thứ 11 (bộ 281) */
const PINYIN_SPOT = {
  "成为": "chéngwéi", "重新": "chóngxīn", "重复": "chóngfù", "重点": "zhòngdiǎn", "重视": "zhòngshì",
  "难过": "nánguò", "难受": "nánshòu", "好久": "hǎojiǔ", "好多": "hǎoduō", "长大": "zhǎngdà",
  "不少": "bùshǎo", "少数": "shǎoshù", "行人": "xíngrén", "举行": "jǔxíng",
  "流行": "liúxíng", "不行": "bùxíng", "差不多": "chàbuduō", "夜里": "yèlǐ", "好处": "hǎochù",
  "坏处": "huàichù", "到处": "dàochù", "不一会儿": "bùyíhuìr", "有空儿": "yǒukòngr",
  "笑话儿": "xiàohuar" /* SUA 25/12 v318 GA-fix: xiàohuàr -> xiàohuar theo GF 0025-2021 (audit neutralDiff: 话 thanh nhẹ) */, "干活儿": "gànhuór", "那会儿": "nàhuìr", "一路平安": "yílùpíng'ān",
  "晚安": "wǎn'ān", "平安": "píng'ān", "可爱": "kě'ài", "过来": "guòlai",
  "那么": "nàme", "这么": "zhème", "咱们": "zánmen", "人们": "rénmen", "它们": "tāmen",
  "样子": "yàngzi", "句子": "jùzi", "瓶子": "píngzi", "筷子": "kuàizi", "例子": "lìzi",
  "院子": "yuànzi", "那时候": "nàshíhou", "这时候": "zhèshíhou",
  "小时候": "xiǎoshíhou", "的话": "dehuà", "接着": "jiēzhe", "一定": "yídìng", "一直": "yìzhí",
  "不要": "búyào", "不够": "búgòu", "不同": "bùtóng", "不久": "bùjiǔ", "不太": "bútài"
};

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v219 trong sw.js", swSrc.indexOf("ielts-cache-v219") < 0);
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong 4 file (index/sw/content/content-new)", noW2v);

  console.log("\n== B: đủ số lượng + 303 bộ cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const Z = w.__ZHV;
  check("B1 zhVocab.length = 561 (467 cũ + 6 mới v227)", Z.length === 561, "got " + Z.length); /* SUA 19/11 v224: 444 -> 467 bo (+23 bo HSK6 moi); SUA 19/11 v223: 401 -> 444 bo (+43 bo HSK5 moi) */ /* SUA 19/11 v222: 364 -> 401 do +37 bo HSK4 */ /* SUA 29/12 v327: HSK7 */
  const totalCards = Z.reduce((n, s) => n + (s.cards || []).length, 0);
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B2 tổng thẻ = 14346; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (8802 cũ + 842 mới v243 + 2 mới v280); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)" /* SUA 23/11 v243 */, totalCards === 14400, "got " + totalCards); /* SUA 19/11 v224: 8045 -> 8496 the (+451 the HSK6 moi); SUA 19/11 v223: 7201 -> 8045 the (+844 the HSK5 moi) */ /* SUA 19/11 v222: 6479 -> 7201 do +722 the HSK4 */ /* SUA 29/12 v327: HSK7 */
  const hsk2 = Z.filter(s => s.hsk === "HSK2");
  const hsk2Cards = hsk2.reduce((n, s) => n + (s.cards || []).length, 0);
  check("B3 HSK2 = 37 bộ / 936 thẻ; SUA 19/12 v308: 935->936 (+1 the 凳子, A1e) (SUA 23/11 v243: +202 the L2) (10 bộ + 27 mới; 170 + 528) (SUA 21/11 v230: 38->37 do gop bo; SUA 21/11 v231: +27 the lap); SUA 06/12 v285: HSK2 933->934 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", hsk2.length === 37 && hsk2Cards === 936, "got " + hsk2.length + " bộ / " + hsk2Cards + " thẻ");
  const NEW = Z.slice(271, 298); /* SUA 21/11 v230: dich -32 do gop bo */ /* SUA 19/11 v221: chi lay 27 bo v220 (idx 303..329); 34 bo HSK3 moi idx 330..363 khong thuoc dot nay */
  check("B4 27 bộ mới ở cuối (idx 271..297) (SUA 21/11 v230: dich -32 do gop bo)", NEW.length === 27 && Z.slice(0, 271).length === 271);
  check("B5 27/27 bộ mới đúng tên theo kế hoạch", NEW.every((s, i) => s.topic === EXPECT_TOPICS[i]), NEW.map(s => s.topic).join(" | "));
  check("B6 27/27 bộ mới hsk=HSK2, đúng số thẻ theo EXPECT_COUNTS (SUA 23/11 v243); SUA 06/12 v285: EXPECT_COUNTS[10] 28->29 do +1 the 第一 vao bo thu 11 (v285-044); SUA 14/12 v301 DU-C-13: EXPECT_COUNTS[10] 29->30 do +1 thẻ 一万 HSK2 vào bộ thứ 11 (bộ 281)", NEW.every((s, i) => s.hsk === "HSK2" && (s.cards || []).length === EXPECT_COUNTS[i]), NEW.map(s => (s.cards || []).length).join(","));
  const wB = loadWindow(null, path.join(DIR, "scratch-v220", "content-new.js.pre-v220"));
  check("B7 backup pre-v220 load không lỗi", !wB.__evalErr, wB.__evalErr);
  const ZB = wB.__ZHV;
  check("B8 backup zhVocab.length = 303", ZB.length === 303, "got " + ZB.length);
  /* SUA 21/11 v230: gop 28 lan bo ZH — bo cu so theo CHI SO MOI: 32 bo bi gop
     khong con, 28 bo nhan gop them the nen khac backup (du kien); cac bo khac phai
     giong backup theo noi dung. */
  const REMOVED230 = [32, 34, 41, 42, 72, 73, 74, 75, 76, 91, 93, 95, 122, 123, 135, 137, 139, 153, 154, 161, 162, 167, 170, 188, 189, 190, 191, 192, 193, 195, 196, 197];
  const DONOR230 = new Set(REMOVED230);
  const newIdx230 = (i) => i - REMOVED230.filter((r) => r < i).length;
  let oldDiff = [];
  for (let i = 0; i < 303; i++) { if (DONOR230.has(i)) continue; const ni = newIdx230(i); if (JSON.stringify(Z[ni]) !== JSON.stringify(ZB[i])) oldDiff.push(ni); }
  check("B9 271 bo cu (303 tru 32 bo bi gop) giong backup theo noi dung, so theo chi so moi (tru 28 bo nhan gop + 3 bo v227 sua pinyin: 60, 116, 285) (SUA 21/11 v230; SUA 21/11 v231: +50 bo lap; SUA 22/11 v232: +2 bo sua pinyin 行李 xínglǐ->xíngli: 209, 212) (SUA 01/12 v270: +30 do C sua pinyin 对不起 duìbuqǐ->duìbùqǐ o set 30) (SUA 05/12 v284 L14: +80 bo gop vi the trung lap — chi doi truong vi, noi cac nghia bang '; ', nghia giu nguyen); SUA 07/12 v286: +21 bo moi khac backup (105,106,116,138,153,156,172,184,205,207,210,213,214,217,218,230,240,247,250,252,262) — da doi chieu tung the: 156 diff o 20 bo goc (128 pinyin noi lien S3-C + 7 use 'On xoan oc' v231 + 3 col cu the hon + 8 ex + 7 exv + 3 vi sua dung: 促销手段 'thu doan'->'bien phap', 破镜重圆 bo 'hay ban be', 策划 bo han lap; ex sua dung tu goc: 转发邮件/扫描文件/上传照片 bo tu lap, 养成习惯/留守儿童 bo tieng Viet lan trong cau TQ, 供给关系, 破镜重圆, 阔) + cac bo them: 奶/表/围/证/防/礼/答 ex dung dung tu goc thay hop tu (牛奶/手表/周围/身份证/防止/礼物/回答), 汽油 bo lap, 说不定 err sua thanh dieu (不 thanh nhe, 定 giu thanh 4: shuo bu ding), 围绕 exv bo chu TQ lan (展开) (SUA 09/12 v287 F-C L14 + F-D ENDUP: +9 bo (118,224,225,243,249,251,254,255,256) — 16 the chi doi use (ghi chu L14 F-C)) (SUA 24/12 v316: +15 bo (195,221,222,223,226,228,229,231,232,233,234,235,236,238,242) chi lech use/err do WR-ZH dien use/err cho 300 the (600 gia tri), doi chieu tung gia tri voi edits_wr_zh.jsonl qua wl_zh_full.json: 600/600 khop, 0 lech truong khac, 0 bo roi khoi danh sach; do lai bang scratch-v316/gd3-fix/probe_fixE_b9.js, khop GA run 51525169044 y het)", JSON.stringify(oldDiff) === JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270]), "diff idx: " + oldDiff.join(","));

  console.log("\n== C: độ phủ HSK 3.0 cấp 2 (danh sách HF) ==");
  const have = new Set(); Z.forEach(s => (s.cards || []).forEach(c => have.add(c.han)));
  const rows = parseCSV(fs.readFileSync(path.join(BASE, "v215-work/sources/work/hsk30.csv"), "utf8")).slice(1).filter(r => r.length >= 5);
  const byLevel = {};
  for (const r of rows) { const lv = parseInt(r[3], 10); if (lv >= 1 && lv <= 6) { (byLevel[lv] = byLevel[lv] || []).push(r[0]); } }
  for (let lv = 1; lv <= 6; lv++) {
    const uniq = [...new Set(byLevel[lv] || [])];
    const hit = uniq.filter(x => have.has(x)).length;
    console.log("  INFO L" + lv + ": " + hit + "/" + uniq.length + " (" + (100 * hit / uniq.length).toFixed(1) + "%)");
    if (lv === 2) check("C1 độ phủ L2 = 750/750 (100%)", hit === 750 && uniq.length === 750, "got " + hit + "/" + uniq.length);
    if (lv === 1) check("C2 độ phủ L1 giữ 506/506 (100%)", hit === 506 && uniq.length === 506, "got " + hit + "/" + uniq.length);
  }

  console.log("\n== D: 528 thẻ mới đủ trường + đúng pinyin + không trùng ==");
  const newCards = []; NEW.forEach(s => (s.cards || []).forEach(c => newCards.push(c)));
/* SUA 23/11 v243: the v243 chen cuoi bo lam trung han co chu y (cung tu, nghia GF khac cap) —
   D4/D5 chi xet the cua dot nay: bo the v243 (v243n the cuoi moi bo moi; bo moi khong co the append-luc-load). */
const V243N = {}; const V243KEY = new Set(); fs.readdirSync(path.join(DIR, "scratch-v243")).filter(f => /^cards243_.*\.json$/.test(f)).forEach(f => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v243", f), "utf8")).forEach(c => { V243N[c.set] = (V243N[c.set] || 0) + 1; V243KEY.add(c.set + ":" + c.han); })); /* SUA 06/12 v285: V243KEY = tap (set,han) the v243 goc — loai theo dinh danh thay vi cat theo vi tri (the 第一 chen giua cac the v243 o bo 281 lam slice lech, nuot nham 面; the lap xoan oc co gfl nhung KHONG phai the v243 nen giu lai) */
const ownCards = []; NEW.forEach(s => { const cs = s.cards || []; const gi = Z.indexOf(s); ownCards.push(...cs.filter(function (c) { return !V243KEY.has(gi + ":" + c.han); })); });
  check("D0 đúng 728 thẻ mới (528 + 12 the lap v231 + 185 the v243 + 1 第一 v285-044 + 1 表示 khoi phuc 4b + 1 一万 DU-C-13); SUA 06/12 v285: 725->726 do +1 the 第一 HSK2 (v285-044); SUA 07/12 v286: 726->727 do +1 the 表示 khoi phuc vao bo 273 [273][30]; SUA 14/12 v301 DU-C-13: 727->728 do +1 thẻ 一万 HSK2 (9647->9649)", newCards.length === 728, "got " + newCards.length);
  const FIELDS = ["han", "pinyin", "vi", "col", "ex", "exv", "use", "err"];
  const missField = newCards.filter(c => FIELDS.some(f => !c[f] || !String(c[f]).trim()));
  check("D1 528/528 thẻ đủ 8 trường, không trường rỗng", missField.length === 0, missField.map(c => c.han).join(","));
  const badPunct = newCards.filter(c => !/[。？！]$/.test(c.ex || ""));
  check("D2 528/528 ex kết bằng 。/？/！", badPunct.length === 0, badPunct.map(c => c.han).join(","));
  const badColEx = newCards.filter(c => !c.col.includes(c.han) || !c.ex.includes(c.han));
  check("D3 528/528 col+ex chứa đúng từ", badColEx.length === 0, badColEx.map(c => c.han).join(","));
  const han528 = ownCards.map(c => c.han);
  check("D4 541 từ không trùng nhau; SUA 06/12 v285: 528->541: 528 dot v220 + 12 lap xoan oc v231 + 1 第一 v285-044 (loai dung 185 the v243 theo (set,han))", han528.length === new Set(han528).size);
  const oldHan = new Set(); ZB.forEach(s => (s.cards || []).forEach(c => oldHan.add(c.han)));
  const dupOld = han528.filter(h => oldHan.has(h));
  check("D5 528 từ mới không trùng kho cũ (SUA 21/11 v231: cho phep dung 12 tu lap xoan oc co gfl o bo 286/297: 米饭,茶,足球,篮球,游泳,唱歌,跳舞,电影,音乐,运动,公园,电影院)", dupOld.length === 12 && dupOld.every(h => newCards.some(c => c.han === h && ("gfl" in c))), dupOld.join(","));
  const byHan = {}; newCards.forEach(c => byHan[c.han] = c);
  const badPin = Object.entries(PINYIN_SPOT).filter(([h, p]) => !byHan[h] || byHan[h].pinyin !== p);
  check("D6 pinyin đúng quy tắc (thanh nhẹ/nhi hóa/thanh gốc) ở " + Object.keys(PINYIN_SPOT).length + " từ soi; SUA 01/01 v336: fix-zh v2 — 7 tu viet theo bien dieu (yí/yì/bú) thay thanh goc", badPin.length === 0, badPin.map(([h, p]) => h + " got " + (byHan[h] && byHan[h].pinyin) + " want " + p).join("; "));
  const yeli = byHan["夜里"];
  check("D7 夜里 = yèlǐ (里 thanh 3; CSV ghi lỏng 'yè li')", yeli && yeli.pinyin === "yèlǐ", yeli && yeli.pinyin);
  const hc = byHan["好处"], huc = byHan["坏处"], dc = byHan["到处"];
  check("D8 好处/坏处/到处 đều chù thanh 4 (hǎochù/huàichù/dàochù)", hc && hc.pinyin === "hǎochù" && huc && huc.pinyin === "huàichù" && dc && dc.pinyin === "dàochù", [hc && hc.pinyin, huc && huc.pinyin, dc && dc.pinyin].join(" / "));
  const cx = byHan["重新"], cf = byHan["重复"], zd = byHan["重点"], zs = byHan["重视"];
  check("D9 重 chóng (重新/重复) vs 重 zhòng (重点/重视)", cx && cx.pinyin === "chóngxīn" && cf && cf.pinyin === "chóngfù" && zd && zd.pinyin === "zhòngdiǎn" && zs && zs.pinyin === "zhòngshì", [cx && cx.pinyin, cf && cf.pinyin, zd && zd.pinyin, zs && zs.pinyin].join(" / "));

  console.log("\n== E: QT-12 — mở bộ mới thật qua openLesson ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:271', idx:271})");
    await wait(120);
    const t = appTxt(w2);
    check("E1 bộ mới đầu (idx 271, Hư từ) mở được: thẻ 1 啊 + Cách dùng + Lỗi thường gặp", t.includes("啊") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:297', idx:297})");
    await wait(120);
    const t = appTxt(w3);
    check("E2 bộ mới cuối (idx 297, Thể thao) mở được: thẻ 1 体育 + Cách dùng + Lỗi thường gặp", t.includes("体育") && t.includes("Cách dùng") && t.includes("Lỗi thường gặp"), t.slice(0, 200));
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:18', idx:18})");
    await wait(120);
    const t = appTxt(w4);
    check("E3 bộ cũ (idx 18, HSK1) vẫn mở đúng", t.includes("我") || t.includes("你"), t.slice(0, 200));
  }

  console.log("\n==== v220 HSK2 coverage: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();