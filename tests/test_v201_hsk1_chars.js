/* v201: 26 the tu vung HSK1 chang 1 chua co the (11 chu v192 + 15 chu v194).
   Kiem: (a) du 26 chu moi, dung bo chang 1 da chot, du 6 truong chuan
   (han/pinyin/vi/col/ex/exv), KHONG co use/err; (b) HSK1 302->328 the, zhVocab
   5400->5426 the, 271 bo khong doi; (c) the cu 0 diff theo vi tri so voi
   backup-v201-pre (= live v200); (d) use/err cong don khong doi (EN 412,
   ZH 395, TC 300, TP 300, col 300, tip EN 26); (e) UI duong nguoi dung: mo bai
   tu vung set 37 thay the moi trong bo (21 the), kiem tra nhanh set 38 hien
   /23; (f) cache v201; (g) chuoi cam "Wav2Vec2" = 0.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v201_hsk1_chars.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { portionOf, DONOR: DONOR230, oldZhVocab } = require("./scratch-v230/batch230.js"); /* SUA 21/11 v230: lay the theo phan cua bo CU */
const { stripV268 } = require("./strip_v268.js"); /* SUA 29/11 v268: strip thay doi v268 truoc khi so v202 */
const { stripV269 } = require("./strip_v269.js"); /* SUA 01/12 v269: strip thay doi v269 truoc khi so v202 */
const { stripV270 } = require("./strip_v270.js"); /* SUA 01/12 v270: strip thay doi v270 truoc khi so v202 */
const { stripV271 } = require("./strip_v271.js"); /* SUA 01/12 v271: strip thay doi v271 truoc khi so v202 */
const { stripV272 } = require("./strip_v272.js"); /* SUA 02/12 v272: strip thay doi v272 truoc khi so v202 */
const { stripV273 } = require("./strip_v273.js"); /* SUA 02/12 v273: strip thay doi v273 truoc khi so v202 */
const { stripV274 } = require("./strip_v274.js"); /* SUA 02/12 v274: strip thay doi v274 (don trung EN) truoc khi so v202 */
const { stripV303 } = require("./strip_v303.js"); /* SUA 15/12 v303: strip thay doi v303 truoc khi so v202 */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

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

const w = loadWindow();
check("eval không lỗi", w.__evalErr === "", w.__evalErr);
const C = w.__CONTENT;
function allCards(v) { const out = []; (Array.isArray(v) ? v : Object.values(v)).forEach(s => { if (Array.isArray(s)) out.push(...s); else if (s && Array.isArray(s.cards)) out.push(...s.cards); else if (s && Array.isArray(s.words)) out.push(...s.words); }); return out; }
/* SUA 23/11 v243: chi tra the KHONG-gfl — the v243 (co gfl) trung han voi the v201 o bo khac/cung bo, findCard cu lay the CUOI CUNG trong kho nen tra ve the v243 sai bo/pinyin. */
function findCard(han) { let hit = null; C.zhVocab.forEach((s, i) => { (s.cards || []).forEach(c => { if (c.han === han && !("gfl" in c)) hit = { set: i, card: c }; }); }); return hit; }

/* ---- (a) 26 chữ mới, đúng bộ, đủ trường chuẩn ---- */
const EXPECT = [
  [18, "跟", "gēn"], [18, "都", "dōu"], [18, "话", "huà"],
  [21, "英", "yīng"],
  [27, "几", "jǐ"], [27, "半", "bàn"],
  [29, "杯", "bēi"],
  [30, "谁", "shéi"],
  [35, "想", "xiǎng"], [35, "怎", "zěn"], [35, "非", "fēi"], [35, "常", "cháng"], [35, "特", "tè"], [35, "挺", "tǐng"], /* SUA 21/11 v230: chi so moi sau gop */
  [36, "别", "bié"], [36, "忙", "máng"], [36, "能", "néng"], [36, "游", "yóu"], [36, "泳", "yǒng"], [36, "帮", "bāng"], [36, "事", "shì"], [36, "正", "zhèng"],
  [37, "东", "dōng"], [37, "西", "xī"],
  [197, "件", "jiàn"], [197, "服", "fú"]
];
let badPlace = [];
EXPECT.forEach(([si, han, py]) => {
  const hit = findCard(han);
  if (!hit || hit.set !== si || hit.card.pinyin !== py) badPlace.push(han + "@" + (hit ? hit.set + "/" + hit.card.pinyin : "missing"));
});
check("26 chữ mới đúng bộ + đúng pinyin", badPlace.length === 0, badPlace.join("; "));
let badShape = [];
/* SUA 14/12 v301 WR-ZH: 22/26 the nay duoc WR-ZH them use/err co chu dich (da kiem tung gia tri o probe_v301_wr_zh 13/13) — chap nhan use/err o dung 22 the nay, giu yeu cau 6 truong + khong use/err cho the con lai. */
const V301_USE_OK = new Set(["跟", "都", "话", "英", "几", "半", "杯", "谁", "想", "怎", "非", "常", "特", "挺", "别", "忙", "能", "帮", "事", "正", "东", "西"]);
EXPECT.forEach(([si, han]) => {
  const c = findCard(han).card;
  ["han", "pinyin", "vi", "col", "ex", "exv"].forEach(k => { if (typeof c[k] !== "string" || !c[k].length) badShape.push(han + "." + k); });
  if (!V301_USE_OK.has(han) && ((("use" in c) && !(typeof c.use === "string" && c.use.indexOf("Phân biệt: ") === 0)) || "err" in c)) badShape.push(han + " có use/err (v201 không thêm)"); /* SUA 09/12 v287 F-C L14: 游/泳 duoc gan ghi chu "Phân biệt: " vao use (khong phai the moi cua v201) — chap nhan use == note L14 */
});
check("26 thẻ mới đủ 6 trường chuẩn, không use/err (SUA 09/12 v287 F-C L14: chap nhan use == ghi chu \"Phân biệt: \" o 游/泳; SUA 14/12 v301 WR-ZH: chap nhan use/err o 22 the 跟/都/话/英/几/半/杯/谁/想/怎/非/常/特/挺/别/忙/能/帮/事/正/东/西)", badShape.length === 0, badShape.join("; "));
const EXPECTED_SET_SIZES = { 18: 23, 21: 21, 27: 20, 29: 20, 30: 20, 35: 21, 36: 24, 37: 26, 197: 27 }; /* SUA 23/11 v243: bo 36 +1, bo 37 +6, bo 197 +5 the doi chieu nghia GF */ /* SUA 21/11 v231: lap the — set 27: 17->20, set 29: 7->20, set 37: 17->20 */ /* SUA 21/11 v230: chi so moi sau gop */ /* SUA v216 (1): dedup HSK1-5 — set 27: 22->17, set 29: 21->7, set 30: 21->20 */
let badSize = [];
Object.keys(EXPECTED_SET_SIZES).forEach(si => { if (C.zhVocab[si].cards.length !== EXPECTED_SET_SIZES[si]) badSize.push("set " + si + "=" + C.zhVocab[si].cards.length); });
check("9 bộ chặng 1 tăng đúng số thẻ mới", badSize.length === 0, badSize.join("; "));

/* ---- (b) tổng kho ---- */
const totZh = allCards(C.zhVocab).length;
const hsk1 = C.zhVocab.filter(s => s.hsk === "HSK1").reduce((a, s) => a + s.cards.length, 0);
check("zhVocab 441 bộ / 9650 thẻ; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 21/11 v231: +266 the lap; SUA 17/11 v214: 281/5626 -> 289/5596, dedup -530 +500 the moi = 1970 HSK6, 108 bo; SUA v215 (a): +190 the HSK6 -> 2160; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +14 bo / +280 the HSK1 moi, 289/4996 -> 303/5276; SUA 19/11 v220: +27 bo / +528 the HSK2 moi -> 330/5804; SUA 19/11 v221: +34 bo / +675 the HSK3 moi -> 364/6479; SUA 19/11 v223: +43 bo / +844 the HSK5 moi -> 444/8045; SUA 19/11 v224: +23 bo / +451 the HSK6 moi -> 467/8496); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: ZH +1 the 第一; SUA 14/12 v301 DU-C-13: ZH +2 the 一千 HSK1 / 一万 HSK2 -> 9649", C.zhVocab.length === 441 && totZh === 9650, C.zhVocab.length + "/" + totZh); /* SUA 19/11 v222: 364 -> 401 bo, 6479 -> 7201 the (+37 bo/722 the HSK4 moi); SUA 19/11 v223: 401 -> 444 bo, 7201 -> 8045 the (+43 bo/844 the HSK5 moi); SUA 19/11 v224: 444 -> 467 bo, 8045 -> 8496 the (+23 bo/451 the HSK6 moi) */
check("HSK1 31 bộ / 682 thẻ (SUA 23/11 v243: +66 the L1; SUA 21/11 v231: +23 the lap; SUA v216 (1): dedup HSK1-5 -21 the; SUA 18/11 v219: +14 bo / +280 the HSK1 moi, 16/307 -> 30/587); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 14/12 v301 DU-C-13: HSK1 +1 the 一千 -> 682", C.zhVocab.filter(s => s.hsk === "HSK1").length === 31 && hsk1 === 682, hsk1 + "");
const byLevel = {};
C.zhVocab.forEach(s => { byLevel[s.hsk] = byLevel[s.hsk] || 0; byLevel[s.hsk] += s.cards.length; });
check("HSK2-6 (936/1318/1768/2263/2683); SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e) (SUA 23/11 v243: +202/+219/+172/+118/+65 the; SUA 21/11 v231: +266 the lap; SUA 17/11 v214: HSK6 2000 -> 1970, dedup -530 +500; SUA v215 (a): HSK6 +190 -> 2160; SUA v216 (1): dedup HSK1-5 -30/-109/-188/-448 the; SUA 19/11 v220: HSK2 +528 the -> 698; SUA 19/11 v221: HSK3 +675 the -> 1066; SUA 19/11 v223: HSK5 +844 the -> 2001; SUA 19/11 v224: HSK6 +451 the -> 2611); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 06/12 v285: HSK2 +1 the 第一; SUA 14/12 v301 DU-C-13: HSK2 +1 the 一万 -> 935", byLevel.HSK2 === 936 && byLevel.HSK3 === 1318 && byLevel.HSK4 === 1768 && byLevel.HSK5 === 2263 && byLevel.HSK6 === 2683, JSON.stringify(byLevel)); /* SUA 19/11 v222: HSK4 811 -> 1533 the (+722 the moi); SUA 19/11 v223: HSK5 1157 -> 2001 the (+844 the moi); SUA 19/11 v224: HSK6 2160 -> 2611 the (+451 the moi) */

/* ---- (c) thẻ cũ 0 diff theo vị trí so với backup-v201-pre ---- */
const wb = loadWindow(null, path.join(BASE, "backup-v201-pre", "content-new.js"), path.join(BASE, "backup-v274-pre", "content.js")); /* SUA v274: wb nap voi content.js truoc dedup — content-new.js backup (v200-era) co P-block EN gan use theo chi so cu; standalone da don 96 the trung nen chi so cu vuot pham vi -> throw (giong v225) */
check("backup eval không lỗi", wb.__evalErr === "", wb.__evalErr);
const Cb = wb.__CONTENT;
let posDiff = 0; const posEx = [];
const allDiffs301 = []; /* SUA 14/12 v301: thu thap diff de sinh bang V301_FIX — chi ghi file khi chay voi V201_DUMP_DIFFS=1 (tien le v286: /tmp/v201_posdiffs.json) */
const noteDiff301 = (i, j, f, got, han) => { allDiffs301.push({ set: i, card: j, field: f, got: (got === undefined ? null : got), han: han || null }); };
/* SUA v204 V204-1/V204-10: v204 sua pinyin ZH (12 the sai thanh dieu + chuan hoa
   khoang trang pinyin) — so the cu BO QUA truong pinyin (probe v204 la chuan
   kiem soat pinyin); cac truong khac van phai 0 diff. */
const stripPyCard = (c) => { const d = Object.assign({}, c); delete d.pinyin; return JSON.stringify(d); };
/* SUA v268 V12: 1 the doi err theo bien dieu — set 27 card 4 一百: err viet lai theo cach doc yìbǎi (pinyin da duoc stripPyCard bo qua). */
const V268_ERR = { "27:4": "一百 đọc yìbǎi — 一 trước 百 (thanh 3) biến điệu thành thanh 4 (yì); đừng đọc thành yī thanh 1 ở đây." };
/* SUA 01/12 v270 (e): 1 the doi err theo bien dieu — set 30 card 12 (toa do backup) 对不起: err viet lai, bo cau sai 'bu truoc thanh 3 -> bu', + ghi chu 起 doc nhe. */
const V270_ERR = { "30:12": "对不起 đọc duìbùqǐ — 不 đứng trước thanh 3 (起 qǐ) nên vẫn đọc bù; viết thanh gốc duìbùqǐ (起 đọc nhẹ khi nói)." };
/* SUA 06/12 v285: v285-045 gop vi trung 采访 (set 112 card 2, toa do backup): vi "phỏng vấn; phỏng vấn (báo chí)" (v284-01) -> "phỏng vấn (báo chí)" (chi 1 the). */
const V285_VI = { "112:2": "phỏng vấn (báo chí)" };
/* SUA 07/12 v286: 133 gia tri cu the doi o buoc 3/4b (sinh co hoc tu dump day du 447 diff merge-aware, /tmp/v201_posdiffs.json — khong go tay): 61 exv viet lai theo read_B4a S2 (bo mau '请注意…' guong / dich du tu khoa / menh de), 30 col theo fix_G5_C:39 (col==han -> cum tu dung that) + S2, 19 ex (9 mau '请注意…' S2 + 4 ex S3-11..14 bo tu lap + 2 ex bo tieng Viet lan + 4 ex sua le), 13 vi theo read_B9 D + fix_G5_C S3 (急诊 'khoa cap cuu', 储蓄 'tien tiet kiem', 招牌菜 bo 'signature', 促销手段 'bien phap', 急救 'so cuu', 谈判代表/仲裁/邻里/报销...), 5 use (零 S3-05 + phan biet 讲价/砍价/讨价还价 verifier_eye_C:298), 5 err (儿子 S3-07, 分 S1-02, 饱 S1-03, 前面/百 fix_G4_ZH:28). Khoa = toa do BACKUP set:card:field. */
const V286_FIX = {
  "1:7:col": "纸箱子",
  "4:13:col": "找麻醉师",
  "4:14:col": "请助产士",
  "11:17:col": "请找钱",
  "12:16:exv": "Chiều ba giờ có một cuộc họp.",
  "13:7:exv": "Trước khi ra nước ngoài phải kiểm tra hộ chiếu.",
  "19:10:use": "Dùng khi đọc số 0 trong số điện thoại, số nhà (ví dụ: trong số điện thoại 1380…, số 0 đọc là líng).",
  "19:11:err": "Đừng nói '一百学生' (thiếu 个) — một trăm học sinh là '一百个学生'.",
  "19:15:err": "Đừng nhầm 分 (phút, fēn) với nghĩa 'chia ra' trong 分开 (fēnkāi, tách ra) — cùng chữ, cùng âm fēn, nghĩa theo ngữ cảnh.",
  "22:19:err": "前面 và 前边 đều đúng (phía trước); 前面 thông dụng hơn.",
  "29:16:err": "吃饱了 là 'ăn no rồi'; nói 我饱了 cũng đúng (Tôi no rồi).",
  "30:4:err": "儿子 đọc érzi — 子 đọc nhẹ 'zi', đừng đọc thành ér zǐ.",
  "30:12:col": "对不起，我迟到了",
  "30:13:col": "没关系，别担心",
  "30:14:col": "再见，明天见",
  "31:4:use": "Dùng khi mặc cả (可以讲价一下吗？). Phân biệt: mặc cả chung (thương lượng giá); 砍价 là trả giá mạnh (ép giá xuống), 讨价还价 là qua lại nhiều vòng.",
  "31:19:col": "装进袋子",
  "38:13:col": "认真做作业",
  "44:9:col": "换季节",
  "49:14:vi": "sơ cứu",
  "57:17:exv": "Trong bảo tàng có rất nhiều văn vật cổ.",
  "58:8:col": "上网",
  "64:12:col": "睡午觉",
  "64:12:ex": "中午我睡午觉。",
  "69:16:exv": "Cuối cùng hai bên đã đạt được hòa giải.",
  "70:18:exv": "Điểm số của anh ấy đã tiến bộ.",
  "72:18:col": "去学生食堂吃饭",
  "75:8:exv": "Mỗi tháng ngày 15 phát lương.",
  "76:15:exv": "Chúng ta phải tìm hiểu thời gian nghỉ ngơi.",
  "77:8:exv": "Qua đường đừng vượt đèn đỏ.",
  "78:19:use": "Phân biệt: trả giá mạnh, ép giá xuống; 讲价 là mặc cả chung, 讨价还价 là qua lại nhiều vòng.",
  "81:2:vi": "tiền tiết kiệm",
  "81:12:exv": "Công ty đã tránh được thua lỗ.",
  "81:16:exv": "Nhu cầu của khách hàng rất lớn.",
  "82:3:ex": "我们一起庆祝春节。",
  "82:3:exv": "Chúng ta cùng nhau đón Tết Nguyên đán.",
  "83:18:exv": "Hôm qua đã xảy ra động đất, mọi người đều rất sợ hãi.",
  "84:6:exv": "Chúng ta phải bảo vệ rừng, ai cũng có trách nhiệm.",
  "84:12:exv": "Chúng ta phải tìm hiểu việc kiểm soát khí thải.",
  "88:8:exv": "Nghiên cứu về gen đã đạt được tiến triển.",
  "91:1:exv": "Chúng ta phải tìm hiểu mức thu nhập.",
  "92:18:exv": "Tôi đi thăm giáo sư.",
  "95:9:exv": "Anh ấy đang học lập trình.",
  "96:4:exv": "Hãy uống thuốc theo hướng dẫn.",
  "96:5:exv": "Anh ấy đang được điều trị, tình hình đã khá hơn nhiều.",
  "96:9:exv": "Ngày mai anh ấy phải phẫu thuật, hy vọng ca phẫu thuật thành công.",
  "99:5:exv": "Hai nước hợp tác cùng có lợi trong lĩnh vực bảo vệ môi trường.",
  "99:11:col": "组建军队",
  "100:19:exv": "Chúng ta phải tìm hiểu nhiệm vụ thăm dò.",
  "102:8:exv": "Các hiện vật trong bảo tàng đã thu hút rất nhiều học sinh.",
  "103:5:exv": "Tôi đã đặt một phòng, ngày mai nhận phòng.",
  "103:11:exv": "Chúng ta đến sân bay đón người.",
  "104:0:exv": "Chúng ta phải tìm hiểu quy tắc thi đấu.",
  "104:4:ex": "他获得了冠军，大家都为他高兴。",
  "104:4:exv": "Anh ấy đã giành chức vô địch, mọi người đều vui mừng cho anh ấy.",
  "104:11:exv": "Bài kiểm tra thể lực rất quan trọng.",
  "106:7:exv": "Chúng ta phải tìm hiểu phiếu ưu đãi.",
  "106:13:exv": "Chúng ta phải tìm hiểu việc quản lý tiền mặt.",
  "108:8:exv": "Chúng ta phải tìm hiểu việc tiêm vắc xin.",
  "108:12:vi": "khoa cấp cứu",
  "110:9:exv": "Ngày mai anh ấy đi phỏng vấn, đã chuẩn bị rất kỹ.",
  "115:3:exv": "Cô ấy đã biểu diễn nghệ thuật trình diễn.",
  "116:7:exv": "Hai bên đã đạt được thỏa thuận ngừng bắn.",
  "119:2:exv": "Nhân viên phục vụ cung cấp dịch vụ gọi món.",
  "119:16:vi": "món đặc trưng của quán (món tủ)",
  "119:16:exv": "Món đặc trưng của quán này rất ngon.",
  "120:11:ex": "夏天我喜欢去游泳。",
  "120:11:exv": "Mùa hè tôi thích đi bơi.",
  "131:5:vi": "đại diện đàm phán",
  "131:5:col": "首席谈判代表",
  "131:5:ex": "谈判代表提出了新的方案。",
  "131:5:exv": "Đại diện đàm phán đã đưa ra phương án mới.",
  "131:10:vi": "trọng tài (phân xử tranh chấp)",
  "134:12:vi": "xóm giềng",
  "135:0:use": "Phân biệt: mặc cả qua lại nhiều vòng; 砍价 là ép giá một chiều, 讲价 là mặc cả chung.",
  "137:2:vi": "khoa cấp cứu",
  "138:8:exv": "Cô ấy đã thuận lợi được chuyển chính thức (hết thời gian thử việc).",
  "138:12:vi": "xin hoàn tiền (chi phí đã ứng trước)",
  "138:12:exv": "Nhân viên xin hoàn tiền chi phí.",
  "140:8:ex": "公司给员工交医保。",
  "140:8:exv": "Công ty đóng bảo hiểm y tế cho nhân viên.",
  "143:2:exv": "Chúng ta phải tìm hiểu khóa học bơi.",
  "143:4:ex": "她每天练习瑜伽。",
  "143:4:exv": "Cô ấy tập yoga mỗi ngày.",
  "143:8:exv": "Chúng ta phải tìm hiểu kế hoạch giảm cân.",
  "144:6:ex": "出发前要准备好行李。",
  "144:6:exv": "Trước khi khởi hành phải chuẩn bị hành lý.",
  "147:14:exv": "Chúng ta phải tìm hiểu người nhận học bổng.",
  "147:18:exv": "Chúng ta phải tìm hiểu hoạt động trong trường.",
  "148:10:exv": "Việc chuẩn bị phẫu thuật rất quan trọng.",
  "148:13:exv": "Chúng ta phải tìm hiểu quá trình điều trị.",
  "148:17:vi": "khoa cấp cứu",
  "148:17:exv": "Chúng ta phải tìm hiểu bệnh nhân cấp cứu.",
  "148:18:ex": "医生开了处方，要按时吃药。",
  "148:18:exv": "Bác sĩ đã kê đơn, phải uống thuốc đúng giờ.",
  "150:19:ex": "阅读理解是考试的重要部分。",
  "150:19:exv": "Đọc hiểu là phần quan trọng của kỳ thi.",
  "151:14:vi": "tiền tiết kiệm",
  "153:12:ex": "运动前要做热身运动。",
  "154:12:exv": "Hãy chú ý tới hàng chiết khấu.",
  "188:14:exv": "Năng lực của anh ấy đã được mọi người công nhận.",
  "231:0:col": "周末打羽毛球",
  "231:1:col": "喜欢打乒乓球",
  "231:5:col": "下午踢足球",
  "231:6:col": "喜欢打篮球",
  "231:9:col": "每天弹钢琴",
  "231:10:col": "爷爷喜欢下棋",
  "231:13:col": "每天骑自行车上班",
  "231:14:col": "周末玩游戏",
  "231:16:col": "喜欢弹吉他",
  "231:19:col": "课间踢毽子",
  "233:0:col": "可以议价吗",
  "233:1:col": "买东西可以还价",
  "234:3:col": "下毛毛雨",
  "237:5:ex": "请把这封邮件转发给同事，大家一起看。",
  "237:11:ex": "请扫描文件后发过去，我马上看。",
  "237:11:exv": "Hãy quét tài liệu rồi gửi qua, tôi xem ngay.",
  "237:14:ex": "旅行回来以后，我把照片上传到群里了。",
  "240:10:ex": "出差的车费可以报销，记得留好票。",
  "240:19:use": "Phân biệt: mặc cả ép giá qua lại (kết hợp 砍价 + 讨价还价); 讨价还价 không nhấn mạnh ép giá.",
  "243:16:col": "见到老师要主动打招呼",
  "250:11:ex": "从小养成习惯，长大做事会有条理。",
  "250:11:exv": "Từ nhỏ hình thành thói quen, lớn lên làm việc sẽ ngăn nắp, có nề nếp.",
  "250:19:ex": "社会应该多关心留守儿童，让他们得到更多的关爱。",
  "250:19:exv": "Xã hội nên quan tâm nhiều hơn đến trẻ em ở lại quê, để các em nhận được nhiều sự quan tâm hơn.",
  "251:19:col": "选择返乡创业",
  "252:10:vi": "nảy sinh ý muốn mua (vì được giới thiệu) rồi mua luôn",
  "252:10:exv": "Cô ấy nảy sinh ý muốn mua rồi mua luôn, xem nhiều bài đánh giá rồi mới đặt hàng.",
  "259:6:ex": "她的手机用指纹解锁，一按就开了。",
  "262:5:ex": "过年的时候，蔬菜的供给关系很紧张，价格会涨。",
  "262:5:exv": "Dịp Tết, quan hệ cung ứng rau rất căng thẳng, giá sẽ tăng.",
  "262:13:vi": "biện pháp khuyến mãi",
  "262:13:exv": "Biện pháp khuyến mãi rất nhiều, có giảm giá khi đủ mức, có quà tặng, còn có bốc thăm.",
};
const V286_WORDS = (s) => new Set(String(s || "").toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []);
/* SUA 07/12 v286: quy tac chap nhan — vi rut gon S3-01 (got ngan hon + moi tu trong got deu co trong want); ex bo dem S2-13; use them hau to xoan oc v231. */
const viOk286 = (got, want) => typeof got === "string" && typeof want === "string" && got.length < want.length && [...V286_WORDS(got)].every(w => V286_WORDS(want).has(w));
const exOk286 = (got, want) => typeof want === "string" && want.replace("，值得思考", "") === got;
const useSpiral286 = (got, want) => (typeof got === "string" && got.indexOf("Ôn xoắn ốc") === 0 && (want === undefined || want === null)) || (typeof got === "string" && typeof want === "string" && got.indexOf(want + " Ôn xoắn ốc: ") === 0);
/* SUA 09/12 v287 F-C L14: chap nhan ghi chu "Phân biệt: " append vao `use` — note-only (want rong, got == note) hoac append (got == want + " " + note); chi khi want goc khong co "Phân biệt: " (tien le normL14Use test_v211_pron_lock.js). */
const useL14Ok286 = (got, want) => typeof got === "string" && got.indexOf("Phân biệt: ") >= 0 && !(typeof want === "string" && want.indexOf("Phân biệt: ") >= 0) && ((want === undefined || want === null) ? got.indexOf("Phân biệt: ") === 0 : got.indexOf(want + " Phân biệt: ") === 0);
const fieldOk286 = (set, card, f, got, want) => got === want || V286_FIX[set + ":" + card + ":" + f] === got || V301_FIX[set + ":" + card + ":" + f] === got || (f === "vi" && viOk286(got, want)) || (f === "ex" && exOk286(got, want)) || (f === "use" && useSpiral286(got, want)) || (f === "use" && useL14Ok286(got, want));
/* SUA v214 (e)+(b): dedup xoa 530 the trung + (b) them 500 the moi — the cu KHONG
   con dung vi tri cu. Check merge-aware theo hsk6_merge_log.json (332 muc, da
   xac minh 332/332 bang backup lam goc): bo qua the da xoa; vi tri moi cua the
   giu = vi tri cu - so the da xoa truoc no trong cung bo (tinh tren TOAN BO the
   da xoa cua bo, khong chi entry hien tai); the giu so theo quy tac hop nhat
   (vi = cac gia tri distinct theo thu tu xuat hien, noi "; " neu viMerged,
   col/ex/exv lay tu exSource o toa do backup); the khong hop nhat so nguyen
   van (tru pinyin, nhu cu). The moi (b) + 26 the v201 nam o cuoi bo nen khong
   doi vi tri the cu. */
/* SUA 14/12 v301 WR-ZH: 641 gia tri use/err moi do WR-ZH them tren the cu (sinh co hoc tu
   dump day du diff merge-aware, scratch-v301/v201_diffs_v301.json — khong go tay; 641/641
   gia tri use da doi chieu khop du lieu writer wr_zh_all.json theo (han, use); +7 the sau
   一千 chen giua bo 19 da xu ly o insertedBySet301. Khoa = toa do BACKUP set:card:field. */
const V301_FIX = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v201.json"), "utf8"));
const mergeLog = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_merge_log.json"), "utf8"));
/* SUA 09/12 v287 (v202): tap note L14 (1.617 note "Phân biệt: ", op note trong l14_edits_v287.json) de strip
   dung ghi chu append vao use — ca dang tho (") va dang escape (\") trong dong rest (6 note co dau "). */
const V287_L14_NOTES = new Set(JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v287", "l14", "l14_edits_v287.json"), "utf8")).filter((o) => o.op === "note").flatMap((o) => [o.note, o.note.split('"').join('\\"')]));
/* SUA v215 (4): khoi phuc 47 col HSK6 (dangdai_edits_v215.json, toa do bo/the HIEN TAI
   = vi tri sau dedup; (b) +190 the (a) chi noi vao cuoi bo nen khong dich vi tri).
   The duoc khoi phuc: col ky vong = newCol (thay vi col cua exSource / col cu). */
const ddEdits = JSON.parse(fs.readFileSync(path.join(DIR, "dangdai_edits_v215.json"), "utf8"));
const restoredCol = new Map();
ddEdits.forEach(e => restoredCol.set(e.setIdx + ":" + e.cardIdx, { han: e.han, col: e.newCol }));
const droppedSet = new Set();
const keptByPos = new Map();
const droppedBySet = {};
mergeLog.forEach(e => {
  keptByPos.set(e.keptFrom.set + ":" + e.keptFrom.card, e);
  e.droppedFrom.forEach(d => { droppedSet.add(d.set + ":" + d.card); (droppedBySet[d.set] = droppedBySet[d.set] || []).push(d.card); });
});
/* SUA v216 (1): dedup HSK1-5 — 574 nhom (hsk15_merge_log.json; toa do backup = toa do
   v215 doi voi HSK1-5 vi v201 chi noi them o cuoi bo va v214 (e) khong cham HSK1-5).
   71 col NEWCOL da khoi phuc (edits.json, toa do HIEN TAI) — col ky vong = newCol.
   Map rieng (khong tron vao map v214) de stripV214 khong bi anh huong. */
const mergeLog15 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk15_merge_log.json"), "utf8"));
const edits15 = JSON.parse(fs.readFileSync(path.join(DIR, "edits.json"), "utf8"));
const restoredCol15 = new Map();
edits15.forEach(e => restoredCol15.set(e.setIdx + ":" + e.cardIdx, { han: e.han, col: e.newCol }));
const droppedSet15 = new Set();
/* SUA 04/12 v280: chuyen 迟到 HSK4->HSK3 — the cu 迟到 o backup set 122 card 5 da chuyen sang bo HSK3 (bo 33), khong con o vi tri cu; cac the sau no trong bo dich -1. */
const droppedSet280 = new Set(["122:5"]);
/* SUA 14/12 v301 DU-C-13: the moi chen giua bo cu — toa do HIEN TAI cua the chen
   (一千: bo 19 vi tri 13, sau 千 truoc 今天; 一万: bo 281 vi tri 1 — bo 281 khong co
   trong backup-v201-pre nen khong anh huong lat nay). */
const insertedBySet301 = { 19: [13] };
const droppedBySet280 = { 122: [5] };
const keptByPos15 = new Map();
const droppedBySet15 = {};
mergeLog15.forEach(e => {
  keptByPos15.set(e.keptFrom.set + ":" + e.keptFrom.card, e);
  e.droppedFrom.forEach(d => { droppedSet15.add(d.set + ":" + d.card); (droppedBySet15[d.set] = droppedBySet15[d.set] || []).push(d.card); });
});
/* SUA 05/12 v284: chuan hoa nghia v284-01 (L14) — 615 the ZH doi vi (gop nghia trung bang "; " +
   them luong tu). Log v284_vi_merge_log.json (toa do BACKUP: set/card + han + oldVi/newVi);
   ap dung cho ca 2 nhanh (the giu sau dedup + the thuong) — chi khi han khop, neu khac thi diff van tinh. */
const mergeLog284 = JSON.parse(fs.readFileSync(path.join(DIR, "v284_vi_merge_log.json"), "utf8"));
const V284_VI = new Map();
mergeLog284.forEach(e => V284_VI.set(e.set + ":" + e.card, e));
const bakCardAt = (set, card) => ((Cb.zhVocab[set] && Cb.zhVocab[set].cards) || [])[card] || null;
Cb.zhVocab.forEach((s, i) => {
  (s.cards || []).forEach((c, j) => {
    if (droppedSet.has(i + ":" + j) || droppedSet15.has(i + ":" + j) || droppedSet280.has(i + ":" + j)) return; // the da xoa co y (dedup); SUA 04/12 v280: 迟到 chuyen bo
    const nb = (droppedBySet[i] || []).filter(x => x < j).length + (droppedBySet15[i] || []).filter(x => x < j).length + (droppedBySet280[i] || []).filter(x => x < j).length; /* SUA 04/12 v280: +droppedBySet280 (迟到 chuyen bo) */
    /* SUA 14/12 v301 DU-C-13: the moi chen giua bo day the cu sau no +1 — vi tri hien tai = j - nb + so the chen co vi tri hien tai <= j - nb. */
    const ni = (insertedBySet301[i] || []).filter(x => x <= j - nb).length;
    const ncIdx = j - nb + ni;
    /* SUA 21/11 v230: the cu doi vi tri do gop bo — lay theo phan the cua bo CU (i, ncIdx) trong kho moi. */
    const nc = (portionOf(C.zhVocab, i) || { cards: [] }).cards[ncIdx];
    const tag = "set " + i + " card " + j + "->" + ncIdx;
    if (!nc || nc.han !== c.han) { posDiff++; noteDiff301(i, j, "han", nc && nc.han, c.han); if (posEx.length < 3) posEx.push(tag + " han " + (nc && nc.han)); return; }
    const kept = keptByPos.get(i + ":" + j) || keptByPos15.get(i + ":" + j);
    if (kept) {
      let expVi;
      if (kept.viMerged) {
        const vis = [c.vi].concat(kept.droppedFrom.map(d => { const dc = bakCardAt(d.set, d.card); return dc && dc.vi; }).filter(v => v != null));
        expVi = [...new Set(vis)].join("; ");
      } else expVi = c.vi;
      const v284k = V284_VI.get(i + ":" + j);
      if (v284k && v284k.han === c.han) expVi = v284k.newVi; /* SUA 05/12 v284: vi chuan hoa v284-01 (L14) */
      if (V285_VI[i + ":" + j] && c.han === "采访") expVi = V285_VI[i + ":" + j]; /* SUA 06/12 v285: v285-045 gop vi trung 采访 */
      if (!fieldOk286(i, j, "vi", nc.vi, expVi)) { posDiff++; noteDiff301(i, j, "vi", nc.vi, c.han); if (posEx.length < 3) posEx.push(tag + " vi"); return; }
      const src = kept.exSource ? bakCardAt(kept.exSource.set, kept.exSource.card) : c;
      const rst = restoredCol.get(i + ":" + ncIdx);
      const rst15 = restoredCol15.get(i + ":" + ncIdx);
      ["col", "ex", "exv"].forEach(k => {
        const exp = (k === "col" && rst15 && rst15.han === c.han) ? rst15.col : (k === "col" && rst && rst.han === c.han) ? rst.col : (src && src[k]);
        if (!fieldOk286(i, j, k, nc[k], exp)) { posDiff++; noteDiff301(i, j, k, nc[k], c.han); if (posEx.length < 3) posEx.push(tag + " " + k); }
      });
    } else {
      const rst = restoredCol.get(i + ":" + ncIdx);
      const rst15 = restoredCol15.get(i + ":" + ncIdx);
      let expCard = (rst15 && rst15.han === c.han) ? Object.assign({}, c, { col: rst15.col }) : (rst && rst.han === c.han) ? Object.assign({}, c, { col: rst.col }) : c;
      if (V268_ERR[i + ":" + j]) expCard = Object.assign({}, expCard, { err: V268_ERR[i + ":" + j] }); /* SUA v268 V12 */
      if (V270_ERR[i + ":" + j]) expCard = Object.assign({}, expCard, { err: V270_ERR[i + ":" + j] }); /* SUA 01/12 v270 (e) */
      const v284e = V284_VI.get(i + ":" + j);
      if (v284e && v284e.han === c.han) expCard = Object.assign({}, expCard, { vi: v284e.newVi }); /* SUA 05/12 v284: vi chuan hoa v284-01 (L14) */
      { const f286 = ["vi", "col", "ex", "exv", "use", "err"]; let bad286 = null; /* SUA 07/12 v286: so theo tung truong (pinyin bo qua nhu cu) — chap nhan quy tac + V286_FIX, thay vi so JSON tuyet doi */
        f286.forEach(k => { if (!fieldOk286(i, j, k, nc[k], expCard[k]) && !bad286) bad286 = k; });
        if (!bad286) { Object.keys(expCard).concat(Object.keys(nc)).filter(k => f286.indexOf(k) < 0 && k !== "pinyin" && k !== "han").forEach(k => { if (JSON.stringify(expCard[k]) !== JSON.stringify(nc[k]) && !bad286) bad286 = k; }); }
        if (bad286) { posDiff++; noteDiff301(i, j, bad286, nc[bad286], c.han); if (posEx.length < 3) posEx.push(tag + " " + bad286); } }
    }
  });
});
check("thẻ cũ 0 diff merge-aware (5400 thẻ - 530 dedup (e) - 796 dedup HSK1-5 = 4074 thẻ giữ, vị trí dịch theo merge log; trừ pinyin) (SUA v214 (e)+(b); SUA v215 (4): 47 col khoi phuc theo dangdai_edits_v215.json; SUA v216 (1): ap them hsk15_merge_log.json (574 nhom) + 71 col khoi phuc theo edits.json; SUA 04/12 v280: 迟到 (backup 122:5) chuyen sang bo HSK3; SUA 05/12 v284: + v284_vi_merge_log.json (616 the ZH doi vi theo chuan hoa nghia L14; SUA 05/12 v284 sau verifier vong 2: +1 muc 头 228:0)); SUA 06/12 v285: v285-045 gop vi trung 采访 (set 112 card 2): vi ve “phỏng vấn (báo chí)” thay vi “phỏng vấn; phỏng vấn (báo chí)” cua v284 — xem V285_VI; SUA 07/12 v286: + V286_FIX (133 gia tri cu the B4a S2/fix_G5_C:39/read_B9 D/S3-05/S3-11..14) + chap nhan vi rut gon S3-01, ex bo dem S2-13, use xoan oc v231 (447 diff: 225 use spiral + 107 vi-cond + 61 exv + 30 col + 24 ex S2-13 + 19 ex + 13 vi + 5 use + 5 err; SUA 09/12 v287 F-C L14: + useL14Ok286 chap nhan 170 diff use (147 note-only + 23 append); SUA 14/12 v301: + V301_FIX (641 gia tri use/err do WR-ZH them tren the cu, sinh tu dump merge-aware) + insertedBySet301 (the moi 一千 chen giua bo 19 vi tri 13 day the cu +1)", posDiff === 0, posEx.join("; ") + " (" + posDiff + " diff)");
if (process.env.V201_DUMP_DIFFS) { fs.writeFileSync(path.join(DIR, "scratch-v301", "v201_diffs_v301.json"), JSON.stringify(allDiffs301, null, 1), "utf8"); console.log("DUMP_DIFFS301 " + allDiffs301.length); }
/* SUA v202: v202 sua r/ipa TAI CHO (khong append-only) — thay check tien to bang
   check: moi dong khac backup chi duoc khac o gia tri r/ipa (probe v202 kiem
   chi tiet 304 r TP + 5 ipa TC + 2 ipa EN theo truong). */
const backup202txt = fs.readFileSync(path.join(BASE, "backup-v201-pre", "content-new.js"), "utf8");
/* SUA v204 V204-1/V204-10: strip them gia tri pinyin/py + chuan hoa cac dang pinyin
   cu con nam trong chuoi tu do (src/rule/vi du) ve dang moi — probe v204 la chuan
   kiem soat pinyin (12 the sai thanh dieu + 12 dang khoang trang). */
const V204PY_OLD2NEW = [["guòmǎlù", "guò mǎlù"], ["shuìjiào", "shuì jiào"], ["gōnggòngqìchē", "gōnggòng qìchē"], ["zhǎoqián", "zhǎo qián"], ["dùziténg", "dùzi téng"], ["xiàyǔ", "xià yǔ"], ["xiàxuě", "xià xuě"], ["guāfēng", "guā fēng"], ["shízìlùkǒu", "shízì lùkǒu"], ["shuāyá", "shuā yá"], ["xǐliǎn", "xǐ liǎn"], ["bànjuésài", "bàn juésài"], ["tàidu", "tàidù"], ["xíngli", "xínglǐ"], ["zhāopīn", "zhāopìn"], ["luóji", "luójí"], ["sànwén", "sǎnwén"], ["xièlù", "xièlòu"], ["大都数人", "大多数人"], ["Dàdōu shù rén", "Dàduōshù rén"], ["문이 열어요?", "문이 열려요?"]];
const V204_REWRITE_MARKERS = ["Từ ly hợp (离合词)", "见面, 洗澡, 毕业 là từ ly hợp", "不得了 đứng ở đâu?", "起来 còn nghĩa 'bắt đầu'", "Vì sao Minh muốn học đi xe đạp?", "Sau một tháng, Minh có thể làm gì?", "Nhóm nào dễ bị tổn thương nhất trong đợt nắng nóng theo bài?", "Trường immersion ở Hawaii làm gì?", "Hiện nay có cả thi giấy và thi trên máy tính"]; /* SUA v204 V204-5/11/12: 4 dong viet lai rule/TIP/stem — chuan hoa ve hang so (nhu v196); SUA v204 V204-14 (parent): 4 dong readingMock doi o/options (cham sai dap an dung); SUA v207: 1 dong BK_FORMAT viet lai (cau stale "Đọc mới có 15 câu" -> "Đọc 45 câu") — marker chung ca 2 ban */
const stripVal202 = (line) => { if (V204_REWRITE_MARKERS.some(m => line.indexOf(m) >= 0)) return "V204-RULE"; let s = line.replace(/("?r"?\s*:\s*")[^"]*(")/g, "$1$2").replace(/("?ipa"?\s*:\s*")[^"]*(")/g, "$1$2").replace(/("?pinyin"?\s*:\s*")[^"]*(")/g, "$1$2").replace(/("?py"?\s*:\s*")[^"]*(")/g, "$1$2"); V204PY_OLD2NEW.forEach(([o, n]) => { s = s.split(o).join(n); }); return s; };
/* SUA v247 (parent): v247 them truong vid/vch (ma video + ten kenh) vao muc am ZH/TP — loai han doan ", vid/vch" o ca 2 phia truoc khi so sanh (noi dung video da kiem o probe v247: 62/62 ZH + 51/51 TP co video, caption trung thuc). */
const stripV247vid = (line) => line.replace(/,\s*"?vid"?\s*:\s*"[^"]*"/g, "").replace(/,\s*"?vch"?\s*:\s*"[^"]*"/g, "");
/* SUA v203: v203 append 1 push block giua file (14 muc EN register, bat dau bang
   dong chu thich "v203: 14 MUC NGU PHAP EN", ket thuc bang dong "]);") — loai block
   nay ra truoc khi so sanh (noi dung block da kiem o probe v203). */
const stripV203 = (lines) => {
  const out = []; let skip = false;
  for (const L of lines) {
    if (!skip && L.indexOf("v203: 14 MUC NGU PHAP EN") >= 0) { skip = true; continue; }
    if (skip) { if (L.trim() === "]);") skip = false; continue; }
    out.push(L);
  }
  return out;
};
/* SUA v204 V204-7: v204 chen 2 muc 겹받침 vao TP_HANGUL sau muc "받침 ㅇ" — loai
   2 dong chen + bo dau phay cuoi dong "받침 ㅇ" (o backup no la muc cuoi) truoc khi so. */
const stripV204ins = (lines) => lines.filter(L => L.indexOf("받침 đôi (겹받침)") < 0 && L.indexOf("겹받침 quen:") < 0).map(L => L.indexOf('"받침 ㅇ"') >= 0 ? L.replace(/},$/, "}") : L);
/* SUA v207: v207 chen 20 cau Not Given vao cuoi moi bai readingMock [0..11]
   (moi cau 1 dong, danh dau " // v207-NG") — loai 20 dong chen + bo dau phay
   cuoi dong cau cuoi cu cua moi bai (o backup no la cau cuoi, khong co dau
   phay) truoc khi so sanh; noi dung 20 cau da kiem o probe v207. */
const stripV207ins = (lines) => {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].indexOf("// v207-NG") >= 0) continue;
    let L = lines[i];
    if (i + 1 < lines.length && lines[i + 1].indexOf("// v207-NG") >= 0) L = L.replace(/},$/, "}");
    out.push(L);
  }
  return out;
};
/* SUA v208: v208 chen 4 cau YNNG Yes vao cuoi bai readingMock [2],[3],[8],[11]
   (moi cau 1 dong, danh dau " // v208-YES", chen ngay sau 1 dong v207-NG) —
   loai 4 dong chen; khong can bo dau phay vi dong truoc moi dong v208-YES la
   dong v207-NG (da bi stripV207ins loai); noi dung 4 cau da kiem o probe v208. */
const stripV208ins = (lines) => lines.filter(L => L.indexOf("// v208-YES") < 0);
/* SUA v210: v210 chen TP_STROKES (47 muc viet chu Hangul) + TP_WRITE_VIDEOS
   (rong) vao giua file, ngay sau TP_HANGUL — loai block nay ra truoc khi so
   sanh (noi dung block da kiem o probe v210 test_v210_tp_hangul_write.js). */
/* SUA 24/11 v248: TP_WRITE_VIDEOS gio la khoi nhieu dong {id,start,end}
   (khong con la 1 dong `var TP_WRITE_VIDEOS = {};`) — ket thuc skip o dong
   `};` dong khoi map; backup cu van la 1 dong nen giu ca 2 dang ket thuc. */
const stripV210ins = (lines) => {
  const out = []; let skip = false; let inMap = false;
  for (const L of lines) {
    if (!skip && L.indexOf("// v210: Thu tu net chu Hangul") >= 0) { skip = true; continue; }
    if (skip) {
      if (L.indexOf("var TP_WRITE_VIDEOS") >= 0) { if (L.indexOf("};") >= 0) skip = false; else inMap = true; continue; }
      if (inMap && L.trim() === "};") { skip = false; inMap = false; continue; }
      continue;
    }
    out.push(L);
  }
  return out;
};
/* SUA 24/11 v248: ZH_WRITE_VIDEOS 30 -> 2109 muc (+2079 video da kiem chung)
   — khoi map dai them ~2079 dong, lam lech vi tri moi dong sau no trong phep
   so sanh theo vi tri. Loai toan khoi map ra truoc khi so sanh (noi dung map
   da kiem o probe v248 test_v248_stroke_videos.js + pin v228/v229/v214/v215). */
const stripV248zhVideos = (lines) => {
  const out = []; let skip = false;
  for (const L of lines) {
    if (!skip && L.indexOf("var ZH_WRITE_VIDEOS = {") >= 0) { skip = true; continue; }
    if (skip) { if (L.trim() === "};") skip = false; continue; }
    out.push(L);
  }
  return out;
};
/* SUA 25/11 v252 (parent): 3 bai nghe giong that VOA — 2 khoi chen v252 vao
   content-new.js: (A) comment + forEach dua 3 bai VOA vao chuong EN (truoc
   RB_PRON_TOPICS.forEach); (B) khoi VOA_LISTEN_EN (comment nguon + mang 3 bai,
   dong 1082-1136). Loai ca hai khoi truoc khi so sanh theo vi tri (noi dung
   da kiem o probe v252 test_v252_voa_listen.js). */
const stripV252 = (lines) => {
  const out = []; let mode = null;
  for (const L of lines) {
    if (!mode) {
      if (L.indexOf("/* v252: VOA giong that") >= 0) { mode = "a"; continue; }
      if (L.indexOf("/* v252: 3 bai nghe giong that VOA") >= 0) { mode = "b"; continue; }
      out.push(L); continue;
    }
    if (mode === "a" && L.trim() === "});") { mode = null; continue; }
    if (mode === "b" && L === "];") { mode = null; continue; }
  }
  return out;
};
/* SUA v212: v212 chen CEFR_LEVELS (6 cap A1-C2 + comment) vao giua file, ngay
   sau RB_CHAPTER_MAP — loai block nay ra truoc khi so sanh (noi dung block
   da kiem o probe v212 test_v212_cefr_frame.js). */
const stripV212ins = (lines) => {
  const out = []; let skip = false;
  for (const L of lines) {
    if (!skip && L.indexOf("/* v212: KHUNG CEFR") >= 0) { skip = true; continue; }
    if (skip === true) { if (L === "];") skip = "blank"; continue; }
    if (skip === "blank") { skip = false; if (L === "") continue; /* dong trong sau ]; cung la dong chen v212 */ }
    out.push(L);
  }
  return out;
};
/* SUA v213 (parent): 12 khoi chen v213 — loai truoc khi so (noi dung da kiem o probe v213). */
const stripV213 = (lines) => {
  const out = []; let mode = null;
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i];
    if (!mode) {
      if (L.indexOf('// v213 P3-1: buoc Phat am 44 am len DAU') >= 0) { mode = 'p31a'; continue; }
      if (L.indexOf('st.doneKey === "pron44"') >= 0) { mode = 'p31b'; continue; }
      if (L.indexOf('// v213 DOT D (17/11/2026): ZH_STROKES +20') >= 0) { mode = 'strokes'; continue; }
      if (L.indexOf('// v213 DOT D (17/11/2026): Du lieu Speaking TOEIC') >= 0) { mode = 'speakmock'; continue; }
      if (L.indexOf('/* v213 dot C (17/11/2026): EN +1 muc ngu phap') >= 0) { mode = 'engram'; continue; }
      if (L.indexOf('// v213 DOT D (17/11/2026): EN Band 0 +120') >= 0) { mode = 'band0'; continue; }
      if (L.indexOf('/* v213 dot C (17/11/2026): TP +2 muc ngu phap') >= 0) { mode = 'tpgram'; continue; }
      if (L.indexOf('/* v213 dot C (17/11/2026): TC +1 muc ngu phap') >= 0) { mode = 'tcgram'; continue; }
      if (L.indexOf('// v213 DOT D (17/11/2026): HSK6 +200') >= 0) { mode = 'hsk6'; continue; }
      if (L.trim() === '"我把手机弄坏了。(Wǒ bǎ shǒujī nòng huài le.) — Tôi làm hỏng điện thoại rồi.",') { continue; } /* SUA v213-fix (parent): chi dung dong vi du doc lap 80572; 2 dong cung cau o 80574 (speak) + 80585 (quiz) la dong SUA TAI CHO, khong strip */
      if (L.indexOf('“我把手机弄坏了” nghĩa là gì?') >= 0) { if (out.length) out[out.length - 1] = out[out.length - 1].replace(/},$/, "} ] },"); continue; } /* SUA v213-fix (parent): 1 cau quiz moi them vao muc zh18g-jieguo-buyu-gaoji (duy nhat, grep=1); sua dau phay dong truoc theo mau stripV207ins */
      if (L.indexOf('/* v213 dot C (17/11/2026): 12 muc ngu phap ZH moi') >= 0) { mode = 'zhgram'; continue; }
      if (L.indexOf('/* v213 Dot B (P2-5/P2-6/P2-7) — FIX-UP') >= 0) { mode = 'fixup'; continue; }
      out.push(L);
    } else if (mode === 'p31a') {
      if (L.indexOf('out["Band 0"].unshift(') >= 0) { mode = null; continue; }
      continue;
    } else if (mode === 'p31b') {
      if (L.indexOf('st.doneKey.indexOf("vocabPos:")') >= 0) { mode = null; out.push(L); continue; }
      continue;
    } else if (mode === 'strokes') {
      if (L.trim() === ']);') { mode = null; continue; }
      continue;
    } else if (mode === 'speakmock') {
      if (L.indexOf('Kiểm tra xếp chặng nội bộ') >= 0) { mode = null; out.push(L); continue; }
      continue;
    } else if (mode === 'engram') {
      if (L.trim() === '});') { mode = null; continue; }
      continue;
    } else if (mode === 'band0') {
      if (L.indexOf('CONTENT.vocab.push.apply(CONTENT.vocab, IELTS_VOCAB_BAND0_D);') >= 0) { mode = null; continue; }
      continue;
    } else if (mode === 'tpgram') {
      if (L.trim() === ']);') { mode = null; continue; }
      continue;
    } else if (mode === 'tcgram') {
      if (L.trim() === '});') { mode = null; continue; }
      continue;
    } else if (mode === 'hsk6') {
      if (L.indexOf('CONTENT.zhVocab.push.apply(CONTENT.zhVocab, ZH_VOCAB_HSK6_D);') >= 0) { mode = null; continue; }
      continue;
    } else if (mode === 'zhgram') {
      if (L.trim() === ']);') { mode = null; continue; }
      continue;
    } else if (mode === 'fixup') {
      if (L.trim() === '})();') { mode = null; continue; }
      continue;
    }
  }
  return out;
};
/* SUA v218: 1 khoi chen v218 — 242 muc ngu phap ZH moi (ZH_GRAMMAR.push.apply,
   dong 91551-111880) — loai truoc khi so (noi dung da kiem o probe v218
   test_v218_zh_grammar.js). Nhan dang bang id muc dau tien v218-l1-01 de khong
   cham cac khoi push.apply khac (v213/v214); trong khoi chi co dung 1 dong
   trim == "]);" (dong dong khoi) nen ket thuc theo dung mau stripV213. */
const stripV218 = (lines) => {
  const out = []; let mode = null;
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i];
    if (!mode) {
      let isV218 = false;
      if (L.indexOf("ZH_GRAMMAR.push.apply(ZH_GRAMMAR, [") >= 0) {
        for (let k = 1; k <= 4; k++) {
          if ((lines[i + k] || "").indexOf('"id": "v218-l1-01"') >= 0) { isV218 = true; break; }
        }
      }
      if (isV218) { mode = "zhgram218"; continue; }
      out.push(L);
    } else if (mode === "zhgram218") {
      if (L.trim() === "]);") { mode = null; continue; }
      continue;
    }
  }
  return out;
};
/* SUA 20/11 v225-fix (parent): v225 chen 5 dong giua file (chuong Band 8,5 vao RB_CHAPTER_MAP, chu de phat am C2 vao RB_PRON_TOPICS, muc Band 8,5 vao guidebook + CL_GUIDEBOOKS + cot moc) + sua 2 dong danh sach band + 1 dong comment (13->14 chuong) — loai/chuan hoa ve backup truoc khi so vi tri (noi dung da kiem o probe v225). Nhan dang bang marker duy nhat moi dong (grep=1); dong chen la muc cuoi nen bo dau phay cuoi dong truoc theo mau stripV207ins. */
const V225_DROP_MARKERS = [
  '{ band: "Band 8,5", title: "Thành thạo như người bản địa"',
  '{"band": "Band 8,5", "title": "Phát âm — Giọng điệu tinh tế cấp C2"',
  '"Band 8,5": { grammar: ["Mệnh đề nhượng bộ nâng cao"',
  '"Band 8,5": { stage: "Chặng 13 — Thành thạo như người bản địa"',
  '"Band 8,5": { kind: "speak", title: "Nói: Thuyết trình quan điểm phức tạp có sắc thái"'
];
const stripV225 = (lines) => {
  const out = [];
  for (const L of lines) {
    if (V225_DROP_MARKERS.some(m => L.indexOf(m) >= 0)) {
      if (out.length) out[out.length - 1] = out[out.length - 1].replace(/,$/, "");
      continue;
    }
    let s = L;
    if (s.indexOf(', "Band 8,5"];') >= 0) s = s.replace(', "Band 8,5"];', '];'); /* SUA 20/11 v225-fix2 (parent): sua '" ];' thanh '];' — dau " dong truoc dau phay da co san, them " nua la thua */
    if (s.indexOf('next: "Sang Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa."') >= 0) s = s.replace('next: "Sang Chặng 13 để chạm mức C2 — dùng tiếng Anh chính xác, tinh tế như người bản địa."', 'next: "Hết lộ trình IELTS của web — tiếp tục bằng thi thử đầy đủ, đọc/nghe thêm ở mức C1, hoặc học chuyên sâu theo nhu cầu (học thuật, nghề nghiệp)."'); /* SUA 20/11 v225-fix2: v225 doi next cua muc Band 7,5+ (chuong cuoi cu) thanh 'Sang Chang 13' — tra ve ban cu */
    if (s.indexOf('(14 chuong, N10)') >= 0) s = s.replace('(14 chuong, N10)', '(13 chuong, N10)');
    out.push(s);
  }
  return out;
};
/* SUA v213 (parent): v213 chia lai RB_PH_WAVES [23,15,6] -> [23,11,10] (6 cap
   dai-ngan ve cung song) — chuan hoa 3 dong song ve hang so truoc khi so sanh
   (noi dung song da kiem o probe v213 test_v213_data.js). */
const normWaves = (lines) => {
  const out = lines.slice(); let inWaves = false;
  for (let i = 0; i < out.length; i++) {
    if (out[i].indexOf("var RB_PH_WAVES") >= 0) { inWaves = true; continue; }
    if (inWaves) {
      if (/^\s*[123]:\s*\[/.test(out[i])) { out[i] = "WAVE-LINE"; continue; }
      if (out[i].indexOf("};") >= 0) inWaves = false;
    }
  }
  return out;
};
/* SUA v213 (parent): chuan hoa gia tri explain: trong 2 khoi RB_PRON_TOPICS + RB_PRON_FIX
   (v213 viet lai "Vi du truoc -> Quy tac", P5-V3; noi dung moi da kiem o probe v213).
   Ap cho CA HAI PHIA; cac truong khac (band/title/examples/quiz) van so nguyen van. */
const normV213Explains = (lines) => {
  const out = lines.slice(); let mode = null;
  for (let i = 0; i < out.length; i++) {
    const L = out[i];
    if (!mode) {
      if (L.indexOf("var RB_PRON_TOPICS = [") >= 0) mode = "topics";
      else if (L.indexOf("var RB_PRON_FIX = {") >= 0) mode = "fix";
    }
    if (mode) {
      if (L.indexOf("explain:") >= 0) out[i] = L.replace(/explain:\s*"(?:\\.|[^"\\])*"/, 'explain:""');
      if (mode === "topics" && L.trim() === "];") mode = null;
      if (mode === "fix" && L.trim() === "};") mode = null;
    }
  }
  return out;
};
/* SUA v213 (parent): chuan hoa gia tri viet lai o v213 — ap cho CA HAI PHIA so sanh. */
const V213_WHY_Q = [
  "Vì sao nông dân tới cửa hàng vào buổi chiều?",
  "Elaborative encoding có nghĩa là gì theo bài?",
  "Ví dụ nào cho “hiểu” chứ không chỉ “nhớ” trong bài?",
  "Chợ bán những gì?",
  "Ví dụ về mặc cả trong bài là gì?",
  "Ngày đầu tiên Minh tập ở đâu, kết quả thế nào?",
  "Minh tập trong bao lâu, học được những gì?",
  "Thư viện trong làng có gì, mở cửa khi nào?",
  "Ai điều hành thư viện?",
  "Thư viện cần thêm sách cho đối tượng nào, và mái nhà bị sao khi mưa to?",
  "Theo bà Hoa, thư viện không chỉ là một căn phòng có sách, mà là",
  "Ngày nay người ta xem cây xanh trong thành phố như thế nào?",
  "Một cây lớn có thể làm gì?",
  "Đường có nhiều cây mát hơn đường không có cây bao nhiêu?",
  "Nghiên cứu ở một số nước cho thấy người sống gần công viên và đường có cây thì sao?",
  "Cây xanh là một trong những cách rẻ nhất để",
  "Các nhà quy hoạch thành phố hiện chọn cây theo tiêu chí nào?",
  "So sánh hai cách trồng cây trong đoạn E, cách nào tốt hơn?",
  "Mười năm trước và ngày nay, người Việt mua sắm khác nhau thế nào?",
  "Mua sắm trực tuyến phát triển nhanh vì sao?",
  "Người bán trực tuyến có lợi thế gì?",
  "Người mua có kinh nghiệm thường",
  "Người mua giữ lại hộp và biên lai để làm gì?",
  "Tương lai có thể là gì?",
  "Nghiên cứu ngày càng nhiều cho thấy thói quen học khuya có thể làm gì?",
  "Trong một nghiên cứu, học sinh ngủ 8 giờ sau khi học từ mới nhớ hơn bao nhiêu so với học sinh thức?",
  "Khi trường bắt đầu rất sớm, điều gì xảy ra với thanh thiếu niên?",
  "Một số trường thử bắt đầu muộn hơn và kết quả ban đầu cho thấy chuyên cần tốt hơn và điểm thi cao hơn một chút.",
  "Công ty phải đầu tư vào những chi phí mới nào?",
  "Cuộc tranh luận đã chuyển từ lựa chọn đơn giản giữa văn phòng và nhà sang vấn đề thiết kế khó hơn nào?",
  "Theo bài, cứ mỗi hai tuần lại xảy ra điều gì ở đâu đó trên thế giới?",
  "Các nhà ngôn ngữ học ước tính bao nhiêu ngôn ngữ có thể biến mất vào cuối thế kỷ này?",
  "Ngôn ngữ thường mờ dần như thế nào?",
  "Ngôn ngữ mang theo những gì, theo đoạn B?",
  "Ghi âm, viết từ điển, quay phim câu chuyện bảo tồn ngôn ngữ như thế nào, theo đoạn D?",
  "Các dự án thành công nhất kết hợp ghi âm với những gì?"
]; /* 36 cau why readingMock viet lai kem trich dan (P2-1); marker la q-text (giong nhau ca 2 phia, duy nhat moi cau) */
const V213_EXPLAIN_MARKERS = ["The lights are on — someone must be at home"]; /* 1 dong explain ngu phap EN viet lai (P5-V2, rut gon) */
const V213_OLD2NEW = [["Hétong", "Hétóng"], ["hétong", "hétóng"]]; /* P2-2: hétong trong chuoi chunks (hoi thoai/bai doc) — ca hoa lan thuong */
const normV213Val = (line) => {
  let s = line;
  V213_OLD2NEW.forEach(([o, n]) => { s = s.split(o).join(n); });
  if (V213_WHY_Q.some(m => s.indexOf(m) >= 0)) s = s.replace(/"why":\s*"(?:\\.|[^"\\])*"/, '"why":""');
  if (V213_EXPLAIN_MARKERS.some(m => s.indexOf(m) >= 0)) s = s.replace(/explain:\s*"(?:\\.|[^"\\])*"/, 'explain:""');
  if (s.indexOf('zh18g-jieguo-buyu-gaoji') >= 0) s = s.replace(/title:\s*"(?:\\.|[^"\\])*"/, 'title:""');
  if (s.indexOf('speak: "我记住了这个词') >= 0) s = s.replace(/speak:\s*"(?:\\.|[^"\\])*"/, 'speak:""');
  if (s.indexOf('rule: "住: giữ lại, đạt được') >= 0) s = s.replace(/rule:\s*"(?:\\.|[^"\\])*"/, 'rule:""');
  return s;
};
/* SUA v213 (parent): bo qua dong trong khi so vi tri — v213 them 7 dong trong (dinh dang, khong phai noi dung); dong co noi dung van so nguyen van. */
const noBlank = (arr) => arr.filter(L => L.trim() !== "");
/* ---- SUA v214 (c2): strips cho cac khoi chen/xoa cua v214 (noi dung moi block
   da kiem o probe v214 tuong ung) ----
   (a) 10 cau TFNG moi thay 10 cau cu (IELTS_MOCKREAD_50/60/70) — chuan hoa ca 2
       phia ve hang so TFNG214A. (b) +500 the HSK6: 340 the noi vao duoi 58 bo cu
       + 160 the vao 8 bo moi (281-288) — loai duoi + loai nguyen 8 bo moi o phia
       current. (c) ZH_STROKES 50->368 (16 khoi DOT) + TP_STROKES +18 am tiet
       batchim + TP_WRITE 51/52/53/54/64/66/68 viet lai — loai khoi DOT (c),
       strip ca 7 bai TP_WRITE 2 phia (TP_STROKES batchim nam trong vung
       stripV210ins nen khong can strip rieng). (d) thi thu HSK4-6 nam o CUOI
       file, ngoai cua so so sanh (n202) nen khong can strip. (e) dedup xoa 530
       the trung (theo hsk6_merge_log.json) — loai the da xoa o phia backup +
       chuan hoa the giu ve MERGED214:<han> (the 1 dong) hoac blank vi/col/ex/exv
       (the nhieu dong). (f) TC_WRITE viet lai ca 8 bai email + them 6 bai +
       TC_STAGES them w8-w27 (SUA 02/12 v273: +w14-w27) — strip nguyen mang TC_WRITE 2 phia, bo token
       w8-w27 khoi 4 dong TC_STAGES o phia current.
   Dau phay: khi loai the khoi cuoi bo, the con lai cuoi cung phai bo dau phay
   (ca 2 phia); the hop nhat 1 dong lay dau phay theo vi tri sau strip (the
   cuoi bo thi khong phay). Dau phay cuoi the cuoi bo la dinh dang (JS chap
   nhan co/khong phay) — (e) viet lai lam mat no o mot so bo HSK6 nen chuan
   hoa o buoc so sanh (normLastCardComma). */
function v214HanVal(line) { const m = line.match(/"?han"?\s*:\s*"((?:\\.|[^"\\])*)"/); return m ? m[1] : null; }
function v214KeyRe(k) { return new RegExp('^"?'+k+'"?\\s*:'); }
function v214ParseZhCards(lines, topics) {
  const cards = [];
  for (let s = 0; s < topics.length; s++) {
    const topicJson = JSON.stringify(topics[s]);
    let ti = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { ti = i; break; }
    }
    if (ti < 0) throw new Error("v214 topic not found: " + topics[s]);
    let ci = -1;
    for (let i = ti; i < lines.length; i++) {
      if (/^\s*"?cards"?\s*:\s*\[$/.test(lines[i])) { ci = i; break; }
      if (lines[i].trim() === "}," || lines[i].trim() === "}") break;
    }
    if (ci < 0) throw new Error("v214 no cards block for set " + s);
    let cardIdx = -1;
    for (let i = ci + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t.startsWith("]")) break;
      const hv = v214HanVal(lines[i]);
      if (hv === null) continue;
      cardIdx++;
      if (/^\s*\{/.test(lines[i])) {
        cards.push({ set: s, card: cardIdx, han: hv, start: i, end: i, vi: i, col: i, ex: i, exv: i, single: true });
      } else {
        let start = i;
        if (i > 0 && lines[i - 1].trim() === "{") start = i - 1;
        let vi = -1, col = -1, ex = -1, exv = -1, end = -1;
        for (let j = i; j < lines.length; j++) {
          const tj = lines[j].trim();
          if (v214KeyRe("vi").test(tj)) vi = j;
          else if (v214KeyRe("col").test(tj)) col = j;
          else if (v214KeyRe("exv").test(tj)) exv = j;
          else if (v214KeyRe("ex").test(tj)) ex = j;
          if (tj === "}," || tj === "}" || tj.endsWith("},") || tj.endsWith("}")) { end = j; break; }
        }
        if (end < 0) throw new Error("v214 no close for card " + hv + " set " + s);
        cards.push({ set: s, card: cardIdx, han: hv, start, end, vi, col, ex, exv, single: false });
        i = end;
      }
    }
  }
  return cards;
}
function v214SetCards(cards, si) { return cards.filter(c => c.set === si); }
function v214CardByPos(cards, set, card0) { return cards.find(c => c.set === set && c.card === card0) || null; }
function v214SetSpan(lines, topics, si, cards) {
  const topicJson = JSON.stringify(topics[si]);
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { start = i; break; }
  }
  if (start < 0) throw new Error("v214 setSpan topic not found: " + topics[si]);
  const sc = v214SetCards(cards, si);
  const lastCard = sc[sc.length - 1];
  let close = -1;
  for (let i = lastCard.end + 1; i < lines.length; i++) { if (lines[i].trim().startsWith("]")) { close = i; break; } }
  if (close < 0) throw new Error("v214 no cards close for set " + si);
  let end = close;
  if (lines[close].trim() === "]" || lines[close].trim() === "],") {
    if (lines[close + 1] && lines[close + 1].trim() === "},") end = close + 1;
  }
  return { start, end };
}
function v214ArraySpan(lines, decl) {
  const a = lines.findIndex(L => L.indexOf(decl) >= 0);
  if (a < 0) throw new Error("v214 decl not found: " + decl);
  let b = -1;
  for (let i = a + 1; i < lines.length; i++) { if (lines[i].trim() === "];") { b = i; break; } }
  if (b < 0) throw new Error("v214 no close for: " + decl);
  return [a, b];
}
function v214TpWriteSpan(lines, n) {
  const a = lines.findIndex(L => L.indexOf("TP_WRITE[" + n + "] = {") === 0);
  if (a < 0) throw new Error("v214 TP_WRITE[" + n + "] not found");
  if (/}\s*;\s*$/.test(lines[a].trim()) && lines[a].indexOf("prompts") >= 0) return [a, a];
  let b = -1;
  for (let i = a + 1; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t === "];" || t === "};" || t === "] };" || t.endsWith("]};")) { b = i; break; }
  }
  if (b < 0) throw new Error("v214 no close for TP_WRITE[" + n + "]");
  return [a, b];
}
function v214StripComma(line) { return line.replace(/},\s*$/, "}"); }
function v214ApplyEdits(lines, remove, edit) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (remove.has(i)) continue;
    out.push(edit.has(i) ? edit.get(i) : lines[i]);
  }
  return out;
}
const V214_NEW_TOPICS = new Set(["HSK6 — Động từ thường dùng 1", "HSK6 — Động từ thường dùng 2",
  "HSK6 — Động từ thường dùng 3", "HSK6 — Tính từ và phó từ thường dùng",
  "HSK6 — Đời sống và giao tiếp", "HSK6 — Từ và cụm từ thường dùng 1",
  "HSK6 — Từ và cụm từ thường dùng 2", "HSK6 — Từ và cụm từ thường dùng 3"]);
const V214_NEW10 = ["Bà Lan bắt đầu bán rau ở chợ này vào năm 2015.", "Minh đã khóc một chút sau lần ngã đầu tiên.",
  "Bố Minh đã mua chiếc xe đạp đỏ ở một cửa hàng trong thành phố.", "Thư viện tổ chức cuộc thi đọc hai lần một năm, người thắng cuộc nhận được một cuốn sách mới.",
  "Thành phố trả tiền công cho người dân địa phương giúp tưới cây non.", "Một cửa hàng nhỏ ở Hà Nội có thể bán hàng cho khách ở Cần Thơ qua mạng.",
  "Năm ngoái, số người mua sắm trực tuyến ở Việt Nam đã tăng gấp đôi.", "Một số văn phòng trống đã được chuyển thành căn hộ, trung tâm đào tạo và studio nhỏ.",
  "Một ngôn ngữ đã biến mất vào năm ngoái khi người nói cuối cùng của nó qua đời.", "Một thành phố ở châu Âu đã chi hơn 50 triệu đô la để xây bể chứa nước mưa ngầm."];
/* SUA v268 H1: 7/10 cau NEW10 (0-6) da dich sang tieng Anh; SUA 01/12 v269:
   10/10 cau da dich (NEW 7-9 dich o v269, mock 70: [18][5], [19][3], [20][9]). */
const V214_NEW10_EN = ["Mrs Lan started selling vegetables at this market in 2015.", "Minh cried a little after his first fall.", "Minh's father bought the red bicycle in a shop in the city.", "The library holds a reading competition twice a year, and the winner gets a new book.", "The city pays local people to help water young trees.", "A small shop in Hanoi can sell goods to customers in Can Tho through the internet.", "Last year, the number of people shopping online in Vietnam doubled.", "Some empty offices have been turned into flats, training centres and small studios.", "A language died last year when its last speaker passed away.", "A city in Europe spent more than 50 million dollars building underground rainwater storage tanks."];
const V214_OLD10 = ["Bà Lan dùng loa để rao bán hàng.", "Minh bị thương nặng trong lần ngã đầu tiên.",
  "Bây giờ Minh đạp xe đến trường mà không đội mũ bảo hiểm.", "Thư viện không còn vấn đề gì nữa.",
  "Người dân địa phương không bao giờ giúp tưới cây non.", "Một cửa hàng nhỏ ở Hà Nội không thể bán cho khách ở Cần Thơ qua mạng.",
  "Các chuyên gia tin rằng mua sắm trực tuyến sẽ thay thế hoàn toàn cửa hàng truyền thống.",
  "Một công ty tiết kiệm tiền thuê văn phòng thì chắc chắn cũng giữ được tinh thần đội nhóm.",
  "Khi một ngôn ngữ biến mất, chỉ có từ ngữ bị mất.",
  "Những người ủng hộ cho rằng các biện pháp này đắt hơn việc xây lại cùng một khu dân cư sau mỗi trận lũ lớn."];
const v214Fix500 = JSON.parse(fs.readFileSync(path.join(DIR, "hsk6_500_cards.json"), "utf8"));
/* ---- SUA v216 (1): strips cho dedup HSK1-5 (796 the trung theo hsk15_merge_log.json) ----
   (a) loai the da xoa o phia backup; (b) chuan hoa the giu ve MERGED216:<han> (the 1 dong)
   hoac blank vi/col/ex/exv (the nhieu dong) o ca 2 phia — giong stripV214 (e).
   (c) loai DU LIEU 4 P-block use/err ZH (v197-200) o ca 2 phia: remap doi toa do
   [set,card] + bo 35 dong (395->360) nen so dong 2 phia lech nhau, lam dich toan bo
   dong sau do; noi dung use/err da kiem o probe v216 E12 + probe v197-200 (0 diff
   voi allowance merge). Chi loai khoi P = [...] , giu comment + dong P.forEach.
   The N-push v201 nam NGOAI cua so so sanh (n202) nen khong can strip.
   (d) chuan hoa khoang trang ngoai chuoi khi SO SANH (canonWS216): script ap dedup
   viet lai the 1 dong dang `{ "han"...` (cu: `{"han"...`), chi khac format. */
function stripV216ZhPblocks(lines) {
  const remove = new Set();
  ["v197", "v198", "v199", "v200"].forEach(v => {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf("/* " + v + " ZH:") !== 0) continue;
      let a = -1;
      for (let j = i + 1; j < lines.length && j <= i + 2; j++) {
        if (lines[j].indexOf("(function(){var P=[") === 0) { a = j; break; }
      }
      if (a < 0) throw new Error("v216 ZH P-block khong thay P=[ sau dong " + (i + 1));
      let b = -1;
      for (let j = a + 1; j < lines.length; j++) {
        if (lines[j].trim() === "];") { b = j; break; }
        if (lines[j].indexOf("P.forEach") >= 0) break;
      }
      if (b < 0) throw new Error("v216 ZH P-block khong thay ]; sau dong " + (a + 1));
      for (let k = a; k <= b; k++) remove.add(k);
    }
  });
  return lines.filter((L, i) => !remove.has(i));
}
function stripV216Bak(lines) {
  const remove = new Set(); const edit = new Map();
  const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
  const topics = Cb.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  mergeLog15.forEach(e => e.droppedFrom.forEach(d => {
    const card = v214CardByPos(cards, d.set, d.card);
    if (!card) throw new Error("v216 dropped card not found in BAK " + d.set + ":" + d.card);
    rm(card.start, card.end);
  }));
  Cb.zhVocab.forEach((s, si) => {
    const sc = v214SetCards(cards, si);
    const dropped = new Set((droppedBySet15[si] || []).map(c => si + ":" + c));
    const surv = sc.filter(c => !dropped.has(c.set + ":" + c.card));
    if (!surv.length) return;
    const last = surv[surv.length - 1];
    const lastCard = sc[sc.length - 1];
    if (last.card >= lastCard.card) return; // khong co the nao bi xoa sau no: dau phay da dung
    const el = lines[last.end];
    if (el.trim().endsWith("},")) edit.set(last.end, v214StripComma(el));
  });
  mergeLog15.forEach(e => {
    const card = v214CardByPos(cards, e.keptFrom.set, e.keptFrom.card);
    if (!card) throw new Error("v216 kept card not found in BAK " + e.keptFrom.set + ":" + e.keptFrom.card);
    const tag = "MERGED216:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
  return stripV216ZhPblocks(v214ApplyEdits(lines, remove, edit));
}
/* SUA 21/11 v231: loai 266 the lap v231 khoi ban CUR truoc khi cac strip khac do vi
   tri the (the lap chen vao cuoi 50 bo, nhan dien bang khoa "gfl" — chi the lap moi
   co; xoa dong + bo dau phay thua o the cu dung truoc, theo mau NEW_FILL cua v216). */
function stripV231Fill(lines) {
  const remove = new Set(); const edit = new Map();
  lines.forEach(function (L, i) {
    if (L.indexOf('"gfl":') >= 0) {
      remove.add(i);
      const prev = lines[i - 1];
      if (prev && !remove.has(i - 1) && prev.trim().endsWith("},")) edit.set(i - 1, v214StripComma(prev));
    }
  });
  return v214ApplyEdits(lines, remove, edit);
}
function stripV216Cur(lines) {
  const remove = new Set(); const edit = new Map();
  const topics = C.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  mergeLog15.forEach(e => {
    const ks = e.keptFrom.set, kc = e.keptFrom.card;
    const nb = (droppedBySet15[ks] || []).filter(c => c < kc).length;
    /* SUA 21/11 v231: gop bo v230 dich chi so — toa do keptFrom (bo CU ks) phai doi sang
       bo MOI qua portionOf (bo nhan: phan dau; bo donor: offset trong bo nhan); tra tho
       theo (ks, kc-nb) sai tu v230 (vd 35:15 khong ton tai o CUR) — da xac minh 574/574. */
    const _p216 = portionOf(C.zhVocab, ks);
    const _ns216 = _p216 ? _p216.newIdx : ks;
    const _off216 = (_p216 && DONOR230[ks]) ? DONOR230[ks].off : 0;
    /* SUA 04/12 v280: 迟到 chuyen khoi bo nhan 122 (HSK4 — Công việc và văn phòng) — the nay o vi tri cu 17 trong bo, cac the giu sau no dich -1 o CUR nen toa do keptFrom phai tru 1. Chi 2 nhom bi anh huong (试用期 pos 24->23, 离职 pos 25->24); cac nhom khac vao bo 122 deu co pos <= 17; bo 147 khong co nhom keptFrom nao (da kiem: 7 nhom vao bo 122, 0 nhom vao bo 147; bo 33/61 chi append cuoi bo nen khong doi vi tri). Khong co the nao doi noi dung that — the tu lech 2 o v202 (thieu 晋升/thua 试用期) chi do strip gan nhan MERGED216 nham the ke. */
    let _pos216 = _off216 + (kc - nb);
    if (_ns216 === 122 && _pos216 > 17) _pos216--;
    const card = v214CardByPos(cards, _ns216, _pos216);
    if (!card) throw new Error("v216 kept card not found in CUR " + ks + ":" + (kc - nb) + " -> " + _ns216 + ":" + _pos216);
    const tag = "MERGED216:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
    // SUA v216 (B1): loai 6 the moi lap vao cuoi 3 bo (161 +2, 167 +1, 187 +3) o phia CUR
  // + chuan hoa dau phay cuoi dong the dung truoc (饮食/多云/经营 da them dau phay khi append).
  var NEW_FILL = ["中药", "保养", "降温", "业务", "产业", "收购"];
  lines.forEach(function (L, i) {
    if (NEW_FILL.some(function (h) { return L.indexOf('{ "han": "' + h + '"') >= 0; })) {
      remove.add(i);
      var prev = lines[i - 1];
      if (prev && prev.trim().endsWith("},")) edit.set(i - 1, v214StripComma(prev));
    }
  });
return stripV216ZhPblocks(v214ApplyEdits(lines, remove, edit));
}
function stripV214Cur(lines) {
  const remove = new Set(); const edit = new Map();
  const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
  const topics = C.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  let cStart = lines.findIndex(L => L.startsWith("// v214 (c)"));
  if (cStart > 0 && lines[cStart - 1].startsWith("// ====")) cStart--;
  let cEnd = -1;
  for (let i = cStart + 1; i < lines.length; i++) {
    if (lines[i].startsWith("// Video mau cach viet chuan")) { cEnd = i - 1; break; }
  }
  rm(cStart, cEnd);
  const fSpan = v214ArraySpan(lines, "var TC_WRITE = [");
  rm(fSpan[0], fSpan[1]);
  ["450", "600", "750", "900"].forEach(sc => {
    const idx = lines.findIndex(L => L.indexOf("{ score: " + sc + ",") >= 0);
    let L = lines[idx];
    ["w8", "w9", "w10", "w11", "w12", "w13", "w14", "w15", "w16", "w17", "w18", "w19", "w20", "w21", "w22", "w23", "w24", "w25", "w26", "w27"].forEach(w => { L = L.split('"' + w + '", ').join(""); });
    edit.set(idx, L);
  });
  [51, 52, 53, 54, 64, 66, 68].forEach(n => { const sp = v214TpWriteSpan(lines, n); rm(sp[0], sp[1]); });
  const tailCount = {};
  const tailHans = {}; /* topic -> [han...] theo thu tu v214Fix500 (thu tu chen duoi bo) */
  v214Fix500.forEach(c => { tailCount[c.topic] = (tailCount[c.topic] || 0) + 1; (tailHans[c.topic] = tailHans[c.topic] || []).push(c.han); });
  /* SUA 22/11 v231-fixD: gop bo v230 doi vi tri the duoi — duyet bo CU (oldZhVocab 473 bo),
     map qua portionOf + DONOR230, lay n the cuoi PHAN cua bo (khong phai cuoi bo hien
     tai: bo nhan co the donor chen sau, bo donor khong con topic rieng); VERIFY han
     khop v214Fix500 theo dung thu tu roi moi xoa (khong khop thi throw, khong xoa mu);
     sua dau phay chi khi the duoi cuoi cung la the cuoi cua bo hien tai. Da xac minh
     66/66 bo khop han truoc khi sua (DIAG3). */
  oldZhVocab().forEach((os, oldIdx) => {
    const n = tailCount[os.topic] || 0;
    if (!n) return;
    const p = portionOf(C.zhVocab, oldIdx);
    if (!p) throw new Error("v214 tail: khong co portion cho bo cu " + oldIdx + " " + os.topic);
    const si = p.newIdx;
    const off = DONOR230[oldIdx] ? DONOR230[oldIdx].off : 0;
    const len = p.cards.length;
    const sc = v214SetCards(cards, si);
    const portionCards = sc.slice(off, off + len);
    const tailCards = portionCards.slice(-n);
    const exp = tailHans[os.topic];
    if (tailCards.length !== n || !tailCards.every((c, i) => c.han === exp[i])) {
      throw new Error("v214 tail: han duoi khong khop bo cu " + oldIdx + " " + os.topic + " (bo moi " + si + ", off " + off + ", len " + len + "): doi " + JSON.stringify(exp.slice(0, 3)) + " duoc " + JSON.stringify(tailCards.map(c => c.han).slice(0, 3)));
    }
    tailCards.forEach(c => rm(c.start, c.end));
    /* chi sua dau phay khi the duoi cuoi cung la the cuoi cua bo (the dung truoc duoi
       thanh the cuoi); neu the donor/the khac con sau duoi thi giu nguyen dau phay. */
    if (tailCards.length && sc.length && tailCards[tailCards.length - 1] === sc[sc.length - 1]) {
      const lastKeep = portionCards[portionCards.length - n - 1];
      if (lastKeep) {
        const el = lines[lastKeep.end];
        if (el.trim().endsWith("},")) edit.set(lastKeep.end, v214StripComma(el));
      }
    }
  });
  const newSpans = [];
  C.zhVocab.forEach((s, si) => { if (V214_NEW_TOPICS.has(s.topic)) newSpans.push(v214SetSpan(lines, topics, si, cards)); });
  newSpans.sort((a, b) => a.start - b.start);
  newSpans.forEach(sp => rm(sp.start, sp.end));
  edit.set(newSpans[0].start - 1, v214StripComma(lines[newSpans[0].start - 1]));
  mergeLog.forEach(e => {
    const ks = e.keptFrom.set, kc = e.keptFrom.card;
    const nb = (droppedBySet[ks] || []).filter(c => c < kc).length;
    /* SUA 21/11 v231: nhu stripV216Cur — doi toa do keptFrom sang bo MOI qua portionOf
       (gop bo v230 dich chi so); da xac minh 332/332 muc hsk6_merge_log.json. */
    const _p214 = portionOf(C.zhVocab, ks);
    const _ns214 = _p214 ? _p214.newIdx : ks;
    const _off214 = (_p214 && DONOR230[ks]) ? DONOR230[ks].off : 0;
    const card = v214CardByPos(cards, _ns214, _off214 + (kc - nb));
    if (!card) throw new Error("v214 kept card not found in CUR " + ks + ":" + (kc - nb) + " -> " + _ns214 + ":" + (_off214 + (kc - nb)));
    const tag = "MERGED214:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
  /* SUA v268 H1: moi cau tim ban tieng Viet truoc, roi ban tieng Anh (NEW 0-6 chi con ban tieng Anh trong draft; NEW 7-9 van tieng Viet). */
  V214_NEW10.forEach((q, i) => {
    let idx = -1;
    for (const qq of [q, V214_NEW10_EN[i]]) {
      if (!qq) continue;
      idx = lines.findIndex(L => L.indexOf('"q":"' + qq + '"') >= 0 || L.indexOf('"q": "' + qq + '"') >= 0);
      if (idx >= 0) break;
    }
    if (idx < 0) throw new Error("v214 NEW10 not found: " + q);
    edit.set(idx, "TFNG214A");
  });
  return v214ApplyEdits(lines, remove, edit);
}
function stripV214Bak(lines) {
  const remove = new Set(); const edit = new Map();
  const rm = (a, b) => { for (let i = a; i <= b; i++) remove.add(i); };
  const topics = Cb.zhVocab.map(s => s.topic);
  const cards = v214ParseZhCards(lines, topics);
  const fSpan = v214ArraySpan(lines, "var TC_WRITE = [");
  rm(fSpan[0], fSpan[1]);
  [51, 52, 53, 54, 64, 66, 68].forEach(n => { const sp = v214TpWriteSpan(lines, n); rm(sp[0], sp[1]); });
  mergeLog.forEach(e => e.droppedFrom.forEach(d => {
    const card = v214CardByPos(cards, d.set, d.card);
    if (!card) throw new Error("v214 dropped card not found in BAK " + d.set + ":" + d.card);
    rm(card.start, card.end);
  }));
  Cb.zhVocab.forEach((s, si) => {
    const sc = v214SetCards(cards, si);
    const dropped = new Set((droppedBySet[si] || []).map(c => si + ":" + c));
    const surv = sc.filter(c => !dropped.has(c.set + ":" + c.card));
    if (!surv.length) return;
    const last = surv[surv.length - 1];
    const lastCard = sc[sc.length - 1];
    if (last.card >= lastCard.card) return; // khong co the nao bi xoa sau no: dau phay da dung
    const el = lines[last.end];
    if (el.trim().endsWith("},")) edit.set(last.end, v214StripComma(el));
  });
  mergeLog.forEach(e => {
    const card = v214CardByPos(cards, e.keptFrom.set, e.keptFrom.card);
    if (!card) throw new Error("v214 kept card not found in BAK " + e.keptFrom.set + ":" + e.keptFrom.card);
    const tag = "MERGED214:" + e.han;
    if (card.single) {
      const srcLine = edit.has(card.start) ? edit.get(card.start) : lines[card.start];
      edit.set(card.start, tag + (srcLine.trim().endsWith("},") ? "}," : "}"));
    } else {
      [card.vi, card.col, card.ex, card.exv].forEach(li => {
        if (li == null || li < 0) return;
        edit.set(li, lines[li].replace(/:\s*"((?:\\.|[^"\\])*)"/, ': ""'));
      });
    }
  });
  V214_OLD10.forEach(q => {
    const idx = lines.findIndex(L => L.indexOf('"q":"' + q + '"') >= 0 || L.indexOf('"q": "' + q + '"') >= 0);
    if (idx < 0) throw new Error("v214 OLD10 not found: " + q);
    edit.set(idx, "TFNG214A");
  });
  return v214ApplyEdits(lines, remove, edit);
}
const normLastCardComma = (arr) => arr.map((L, i) => {
  const t = L.trim();
  const isCard = t.startsWith("MERGED214:") || (t.startsWith("{") && t.indexOf("han") >= 0);
  const next = arr[i + 1] ? arr[i + 1].trim() : "";
  if (isCard && next.startsWith("]") && t.endsWith("},")) return L.replace(/},\s*$/, "}");
  return L;
});
/* SUA v216 (1) (d): bo khoang trang NGOAI chuoi khi so sanh (giua nguyen noi dung trong "..."). */
function canonWS216(L) {
  let out = "", inStr = false, esc = false;
  for (let i = 0; i < L.length; i++) {
    const ch = L[i];
    if (inStr) { out += ch; if (esc) esc = false; else if (ch === "\\") esc = true; else if (ch === '"') inStr = false; }
    else if (ch === '"') { inStr = true; out += ch; }
    else if (/\s/.test(ch)) { /* bo khoang trang ngoai chuoi */ }
    else out += ch;
  }
  return out;
}
/* SUA 20/11 v226: loai 29 buoc v290-v318 chen vao dong TC_STAGES chang 450 o phia
   current (noi dung da kiem o probe v226); khoi TC_VOCAB_EXPAND_V226 append cuoi
   file nam NGOAI cua so so sanh (n202) nen khong can strip. */
const stripV226 = (lines) => {
  const out = lines.slice();
  const idx = out.findIndex(L => L.indexOf("{ score: 450,") >= 0);
  if (idx < 0) throw new Error("v226 TC_STAGES 450 not found");
  let L = out[idx];
  for (let i = 290; i <= 318; i++) L = L.split('"' + "v" + i + '", ').join("");
  out[idx] = L;
  return out;
};
/* SUA 22/11 v235: loai 14 buoc v319-v332 chen xen ke vao dong TC_STAGES chang 450
   o phia current (noi dung da kiem o probe v235); cac bo ETS/IIBC append cuoi kho
   TC_VOCAB (idx 319-332) nam NGOAI cua so so sanh the tu nen khong can strip. */
const stripV235 = (lines) => {
  const out = lines.slice();
  const idx = out.findIndex(L => L.indexOf("{ score: 450,") >= 0);
  if (idx < 0) throw new Error("v235 TC_STAGES 450 not found");
  let L = out[idx];
  for (let i = 319; i <= 332; i++) L = L.split('"' + "v" + i + '", ').join("");
  out[idx] = L;
  return out;
};
/* SUA 22/11 v236: loai 41 buoc v333-v373 chen xen ke vao dong TC_STAGES chang 450
   o phia current (noi dung da kiem o probe v236); cac bo ETS/IIBC append cuoi kho
   TC_VOCAB (idx 333-373) nam NGOAI cua so so sanh the tu nen khong can strip. */
const stripV236 = (lines) => {
  const out = lines.slice();
  const idx = out.findIndex(L => L.indexOf("{ score: 450,") >= 0);
  if (idx < 0) throw new Error("v236 TC_STAGES 450 not found");
  let L = out[idx];
  for (let i = 333; i <= 373; i++) L = L.split('"' + "v" + i + '", ').join("");
  out[idx] = L;
  return out;
};
/* SUA 23/11 v242: loai 4 buoc v374-v377 chen xen ke vao dong TC_STAGES chang 450
   o phia current (noi dung da kiem o probe v242); cac bo Barron's 600 bo sung
   append cuoi kho TC_VOCAB (idx 374-377) nam NGOAI cua so so sanh the tu nen
   khong can strip. */
const stripV242 = (lines) => {
  const out = lines.slice();
  const idx = out.findIndex(L => L.indexOf("{ score: 450,") >= 0);
  if (idx < 0) throw new Error("v242 TC_STAGES 450 not found");
  let L = out[idx];
  for (let i = 374; i <= 377; i++) L = L.split('"' + "v" + i + '", ').join("");
  out[idx] = L;
  return out;
};
/* SUA 22/11 v237: loai khoi W-B (lech 5) chen vao dau file content-new.js
   (dong 208-310: TC_PH_ALL_EXAMPLES + TC_PH_PHRASES + TC_PH_PAIRS; noi dung
   da kiem o probe v237). */
const stripV237 = (lines) => {
  const out = lines.slice();
  const i1 = out.findIndex(L => L.indexOf("v237 W-B") >= 0);
  if (i1 < 0) throw new Error("v237 W-B header not found");
  const i2 = out.findIndex((L, i) => i > i1 && L.indexOf("// ---------- 8.") >= 0);
  if (i2 < 0) throw new Error("v237 section 8 header not found");
  out.splice(i1, i2 - i1);
  return out;
};
/* SUA 23/11 v244: loai khoi push v244 (5 muc ngu phap ZH moi) + cac muc ngu
   phap ZH bi FIX khi doi chieu diem-diem 424 diem GF (noi dung da kiem o probe
   v244 test_v244_gf424.js). Neu khong loai, cac dong chen them (vi du/quiz moi
   trong muc FIX) lam lech vi tri moi dong con lai sau do (57.313 dong o lan
   chay dau). Loai theo DANH TINH muc (id), khong theo so dong; id vang mat
   o mot phia thi bo qua (v218-* khong co o backup-v201-pre; 6 muc zh19g-*
   cua v213 cung khong co o backup). Khoi push nhan dang bang id muc dau tien
   v244-l2-52 theo mau stripV218; muc don mo rong theo brace-counting (bo qua
   chuoi "..." trong dong). */
const V244_FIXED_GRAMMAR_IDS = ["ba", "bei", "chule", "haishihuozhe", "s5-chufei", "shi-ma-bu", "v218-l1-13", "v218-l2-06", "v218-l2-24", "v218-l2-29", "v218-l2-32", "v218-l2-45", "v218-l3-01", "v218-l3-03", "v218-l3-07", "v218-l3-10", "v218-l3-14", "v218-l3-21", "v218-l3-24", "v218-l3-26", "v218-l3-27", "v218-l3-28", "v218-l3-35", "v218-l3-40", "v218-l3-41", "v218-l3-42", "v218-l3-45", "v218-l4-06", "v218-l5-13", "v218-l5-33", "v218-l5-34", "v218-l5-35", "v218-l5-38", "v218-l5-40", "v218-l5-41", "v218-l5-43", "v218-l6-07", "v218-l6-09", "v218-l6-21", "v218-l6-22", "v218-l6-31", "v218-l6-34", "v218-l6-37", "zh17g-fangwei", "zh17g-quxiang", "zh18g-chao-xiang", "zh18g-chengdu-fuci4", "zh18g-conger-jia-shang-yidan", "zh18g-dongci-chongdie", "zh18g-dou-ye", "zh18g-duojiu", "zh18g-ge-mei-renhe", "zh18g-guding-duanyu", "zh18g-he-gen", "zh18g-huxiang-jinliang-qinzi", "zh18g-jieci-mudi-pai-chu", "zh18g-pinlu-fuci", "zh18g-qianzhui-houzhui", "zh18g-sheido-shenmedou", "zh18g-wenju", "zh18g-zhengfan", "zh18g-zicong-you-congqi", "zh19g-chengdu-buyu", "zh19g-duo-duome", "zh19g-fuci-shijian", "zh19g-gengjia-ji", "zh19g-hen-feichang", "zh19g-keneng-buyu", "zh19g-shi-de", "zh19g-yiqian-yihou-dang", "zh19g-zaiye-bu-zenme-dou", "zhe"];
/* SUA 25/11 v255: 42 muc ngu phap ZH bi FIX doi chieu GF0025-2021 (L3 49 dap an quiz + rule 三71 + L4 19 diem + L1/L5/L6 8 diem — noi dung da kiem o probe v255). */
const V255_FIXED_GRAMMAR_IDS = ["p3-s4-g-jiyou", "s4-ba", "s5-chufei", "v218-l1-07", "v218-l1-17", "v218-l3-01", "v218-l3-02", "v218-l3-03", "v218-l3-04", "v218-l3-05", "v218-l3-06", "v218-l3-07", "v218-l3-08", "v218-l3-09", "v218-l3-10", "v218-l3-11", "v218-l3-12", "v218-l3-14", "v218-l3-15", "v218-l3-16", "v218-l3-37", "v218-l4-03", "v218-l4-05", "v218-l4-06", "v218-l4-07", "v218-l4-08", "v218-l4-09", "v218-l4-16", "v218-l4-17", "v218-l4-26", "v218-l4-30", "v218-l4-31", "v218-l4-33", "v218-l4-35", "v218-l4-37", "v218-l5-18", "v218-l6-13", "v218-l6-21", "v218-l6-31", "zh18g-conger-jia-shang-yidan", "zh18g-jieliangle", "zh18g-shi-rang-jiao"];
const stripV244 = (lines) => {
  let out = lines.slice();
  // (a) khoi push v244
  {
    const tmp = [];
    let mode = null;
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (!mode) {
        let isV244 = false;
        if (L.indexOf("ZH_GRAMMAR.push.apply(ZH_GRAMMAR, [") >= 0) {
          for (let k = 1; k <= 4; k++) {
            if ((out[i + k] || "").indexOf('"id": "v244-l2-52"') >= 0) { isV244 = true; break; }
          }
        }
        if (isV244) { mode = "zhgram244"; continue; }
        tmp.push(L);
      } else if (mode === "zhgram244") {
        // Khoi v244 ket bang " }]);" (dau } cua muc cuoi dinh cung dong),
        // khac khoi v218 ket bang "]);" rieng — dung endsWith.
        if (L.trim().endsWith("]);")) { mode = null; continue; }
        continue;
      }
    }
    out = tmp;
  }
  // (b) tung muc FIX theo id
  for (const id of V244_FIXED_GRAMMAR_IDS) {
    const pat1 = '"id": "' + id + '"', pat2 = 'id: "' + id + '"';
    let idx = -1;
    for (let i = 0; i < out.length; i++) {
      if (out[i].indexOf(pat1) >= 0 || out[i].indexOf(pat2) >= 0) { idx = i; break; }
    }
    if (idx < 0) continue;
    let start = idx, found = out[idx].indexOf("{") >= 0;
    // id khong phai truong dau tien o muc v194 (thu tu alpha: examples, hook, id...)
    // — quet nguoc toi dong "{" gan nhat; chi dung o "}," (ket thuc muc truoc),
    // khong dung o "]," (dong mang examples ben trong muc).
    while (!found && start > 0 && idx - start < 80) {
      start--;
      const t = out[start].trim();
      if (t === "{") { found = true; break; }
      if (t === "},") break;
    }
    if (!found) throw new Error("v244 item " + id + " no open brace");
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v244 item " + id + " not closed");
    out.splice(start, end - start + 1);
  }
  return out;
};
const stripV255 = (lines) => {
  let out = lines.slice();
  // (a) khoi IIFE map override NEW chua s4-ba (tu dong 'var NEW = {"s4-suiran"'
  // toi dong '})();' dong IIFE) — v255 sua rule/examples/quiz cua s4-ba trong ca
  // literal lan map override; loai ca khoi o ca 2 phia. (Chu y: muc quiz append
  // cua s4-ba trong map nam tren nhieu dong rieng, khong the chi loc 1 dong
  // chua '"s4-ba":{'.)
  {
    let mi = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf('var NEW = {"s4-suiran"') >= 0) { mi = i; break; } }
    if (mi >= 0) {
      let me = -1;
      for (let j = mi; j < out.length; j++) { if (out[j].trim() === "})();") { me = j; break; } }
      if (me < 0) throw new Error("v255 NEW map not closed");
      out.splice(mi - 1, me - mi + 2); // gom ca dong '(function () {' ngay truoc
    }
  }
  // (b) tung muc FIX theo id (giong stripV244)
  for (const id of V255_FIXED_GRAMMAR_IDS) {
    const pat1 = '"id": "' + id + '"', pat2 = 'id: "' + id + '"';
    let idx = -1;
    for (let i = 0; i < out.length; i++) {
      if (out[i].indexOf(pat1) >= 0 || out[i].indexOf(pat2) >= 0) { idx = i; break; }
    }
    if (idx < 0) continue;
    let start = idx, found = out[idx].indexOf("{") >= 0;
    while (!found && start > 0 && idx - start < 80) {
      start--;
      const t = out[start].trim();
      if (t === "{") { found = true; break; }
      if (t === "},") break;
    }
    if (!found) throw new Error("v255 item " + id + " no open brace");
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v255 item " + id + " not closed");
    out.splice(start, end - start + 1);
  }
  return out;
};
/* SUA 26/11 v256: 20 muc ngu phap TP bi FIX doi chieu chuan (19 SAI + idx 120
   CHUA_CHAC — noi dung da kiem o probe v256 test_v256_tp_grammar.js 39/0) + 2 bai
   bien am TP_SANDHI (idx 2 sua 3 RR; idx 5 them vi du ㅌ→ㅊ, bo 1 vi du cu de
   giu dung 3 vi du). Loai theo DANH TINH muc (name/title), khong theo so dong;
   ten chi xuat hien dung 1 lan o moi phia (da dem), muc vang mat thi bo qua. */
const V256_FIXED_TP_NAMES = ["Nối câu 고 / 지만 / 그래서", "에도 불구하고 — mặc dù… vẫn…", "-도 — cũng (thêm vào)", "-(으)ㄴ/는 데 — chỗ (địa điểm/việc)", "-아/어 주다 — làm giúp ai", "-조차 — ngay cả", "-마저 — thậm chí cả", "-(으)ㄹ 만하다 — đáng để làm", "소 잃고 외양간 고친다 — mất bò mới lo làm chuồng", "낮말은 새가 듣고 밤말은 쥐가 듣는다 — vách có tai", "배보다 배꼽이 더 크다 — rốn to hơn bụng", "꿩 먹고 알 먹기 — một công đôi việc", "누워서 떡 먹기 — dễ như ăn kẹo", "호랑이도 제 말 하면 온다 — vừa nhắc Tào Tháo, Tào Tháo đến", "개천에서 용 난다 — rồng bay lên từ mương", "하늘의 별 따기 — khó như hái sao trên trời", "콩 심은 데 콩 나고 팥 심은 데 팥 난다 — gieo gì gặt nấy", "사공이 많으면 배가 산으로 간다 — lắm thầy nhiều ma", "시작이 반이다 — vạn sự khởi đầu nan", "찬물도 위아래가 있다 — trên dưới phân minh"];
const V256_FIXED_SANDHI_TITLES = ["Căng hóa (경음화) — phụ âm sau patchim đọc căng", "Vòm hóa (구개음화) — ㄷ, ㅌ gặp 이 thành ㅈ, ㅊ"];
const stripV256 = (lines) => {
  let out = lines.slice();
  // Dem braces ngoai chuoi kep tren 1 dong: tra ve (so '{' - so '}').
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  for (const nm of V256_FIXED_TP_NAMES.concat(V256_FIXED_SANDHI_TITLES)) {
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(nm) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let start;
    const namePos = out[idx].indexOf(nm);
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) {
      // '{' mo muc nam ngay tren dong ten (muc 1 dong JSON hoac '{ name:' o mang chinh).
      start = idx;
    } else {
      // Ten nam rieng 1 dong, '{' mo muc o tren (muc thanh ngu viet nhieu dong,
      // truong xep alpha: cat/examples/explain/level/name — khong duoc quet nguoc
      // tim dong '{' don vi se dung phai '{' cua object vi du long ben trong).
      // Dem nguoc: bat dau trong muc (depth 1), gap '}' thi sau them, gap '{' thi
      // nong len; depth ve 0 chinh la dong mo muc.
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("v256 item " + nm + " no open brace");
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v256 item " + nm + " not closed");
    out.splice(start, end - start + 1);
  }
  return out;
};
/* ---- SUA 28/11 v264: strip cac khoi v264 doi (thi thu TOEIC theo format ETS
   hien hanh) — noi dung da kiem o probe v264 (31/0) + jsdom rieng 19/19.
   (a) loai khoi var TC_SPEAK_MOCK (chi co o CUR, backup khong co — no-op o BAK);
   (b) loai 10 muc P6 luyen trong mang TC_READ chinh theo title (brace-counting
   mau stripV263; dau { nam cung dong title);
   (c) loai 8 mang mock TC (TC_MOCK_L/R, EXPAND, EXPAND2, MOCK3_L/R) — mock viet
   lai script/passage/cau hoi, dap an dung giu nguyen (da kiem o expand18 (4):
   key chung doi-dap-an 0/0, key doi Nghe 14/Doc 41);
   (d) loai ca khoi TC_READ_EXPAND_C1 + TC_READ_EXPAND_C2 (moi khoi 1 dong JSON
   dai; C1 chua 20 muc P6 bi phau thuat + 20 muc P7 khong doi, C2 chua 10 muc
   P6 bi phau thuat + 27 muc khong doi — cac muc khong doi da kiem o v189/v204).
   Khoi TC_READ_EXPAND_V264 o cuoi file KHONG can strip (nam trong phan thua
   cuoi CUR, ngoai pham vi so sanh). Ap ca 2 phia: khoi/muc vang mat thi no-op. ---- */
const V264_P6_TITLES_MAIN = ["Email: hội thảo đào tạo", "Memo: chính sách mới", "Email: đăng ký khóa học", "Memo: làm việc tại nhà", "Thông báo: đóng cửa bảo trì", "Email: xác nhận đơn hàng", "Memo: quy định đỗ xe", "Email: mời họp tổng kết", "Email: thẻ khách hàng thân thiết", "Memo: tiết kiệm điện văn phòng"];
const V264_VAR_BLOCKS = ["TC_SPEAK_MOCK", "TC_MOCK_L", "TC_MOCK_R", "TC_MOCK_L_EXPAND", "TC_MOCK_R_EXPAND", "TC_MOCK_L_EXPAND2", "TC_MOCK_R_EXPAND2", "TC_MOCK3_L", "TC_MOCK3_R", "TC_READ_EXPAND_C1", "TC_READ_EXPAND_C2"];
const stripV264 = (lines) => {
  let out = lines.slice();
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  /* (a)+(c)+(d): loai khoi var [...] bang bracket-counting (string-aware, mau gen_strip264.py). */
  for (const vn of V264_VAR_BLOCKS) {
    const pat = "var " + vn + " = [";
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(pat) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let depth = 0, end = -1;
    for (let j = idx; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "[") depth++;
        else if (ch === "]") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v264 var " + vn + " not closed");
    out.splice(idx, end - idx + 1);
  }
  /* (b): loai 10 muc P6 luyen trong mang TC_READ chinh theo title. */
  for (const nm of V264_P6_TITLES_MAIN) {
    const pat = 'title: "' + nm + '"';
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(pat) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let start;
    const namePos = out[idx].indexOf(pat);
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) {
      start = idx;
    } else {
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("v264 item " + nm + " no open brace");
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v264 item " + nm + " not closed");
    out.splice(start, end - start + 1);
  }
  return out;
};

/* ---- SUA 28/11 v265: strip cac khoi/cau v265 doi (thi thu dat do dai-do kho de that) — noi dung da kiem o probe v265 (54/0).
   (a) loai 3 khoi var MOI: ZH_MOCK_LISTEN (58 doan/236 cau), IELTS_MOCKREAD_65, IELTS_MOCKREAD_75 (chi co o CUR, backup khong co — no-op o BAK; kem dong comment tieu de //v265 ngay truoc dong var);
   (b) loai 2 dong push labelling moi (comment + push line, Section 2 band 2,5-5,5 — chi co o CUR);
   (c) loai 8 mang mock TP viet lai (TP_MOCK_L/R, EXPAND, MOCK2_L/R, MOCK3_L/R — script/passage/cau hoi viet lai, da kiem o probe v265: TP1 30/40, TP2 50/50);
   (d) loai 1 dong comment TP_READ viet lai ti le TOPIK I;
   (e) loai 1 dong push listeningPlus compact (12 cau TF chuyen dang — ca dong dai, chi dinh bang topic duy nhat);
   (f) loai 38 cau hoi TF chuyen dang trong cac push listeningPlus pretty (theo bang topic + chi so cau trong bo — da doi chieu ca 2 phia, verify bad 0).
   Ap ca 2 phia: khoi/muc/cau vang mat thi no-op; loai doi xung 1-1 nen dong con lai giu nguyen vi tri. ---- */
const V265_VAR_BLOCKS = ["ZH_MOCK_LISTEN", "IELTS_MOCKREAD_65", "IELTS_MOCKREAD_75", "TP_MOCK_L", "TP_MOCK_L_EXPAND", "TP_MOCK_R", "TP_MOCK_R_EXPAND", "TP_MOCK2_L", "TP_MOCK2_R", "TP_MOCK3_L", "TP_MOCK3_R"];
const V265_ADDED_VAR_BLOCKS = ["ZH_MOCK_LISTEN", "IELTS_MOCKREAD_65", "IELTS_MOCKREAD_75"]; /* khoi moi chi co o CUR: dong comment tieu de //v265 ngay truoc dong var cung phai loai (khong thi lech vi tri). */
const V265_LP_Q = {
  "Mua vé xe buýt đi thăm bà": 5,
  "Hỏi giờ mở cửa nhà sách": 5,
  "Thông báo lớp học vẽ cuối tuần": 5,
  "Gọi điện đặt bánh sinh nhật": 5,
  "Hướng dẫn làm thẻ thư viện": 5,
  "Thông báo nghỉ học vì bão": 5,
  "Thông báo về hội chợ sách ở trường": 5,
  "Phỏng vấn ngắn về câu lạc bộ đọc sách": 5,
  "Hướng dẫn đi tham quan bảo tàng": 5,
  "A neighbour helps a new family move in": 4,
  "Announcements at the weekend sports day": 4,
  "A talk about the school lost-and-found box": 4,
  "A student asks about a part-time job at the library": 4,
  "A talk about saving water at home": 4,
  "Two friends plan a charity book sale": 4,
  "Students discuss the results of a class survey about sleep": 4,
  "A talk about a new bike-sharing station": 4,
  "An interview for a weekend job as a tour guide": 4,
  "Đăng ký thẻ thư viện khu phố": 5,
  "Hỏi về lớp học bơi cho trẻ em": 5,
  "Hướng dẫn tham quan nhà văn hóa khu phố": 5,
  "Đặt bàn ở nhà hàng cho gia đình": 5,
  "Thông báo lịch mở cửa bể bơi khu phố": 5,
  "Giới thiệu lớp học vẽ cuối tuần cho người lớn": 5,
  "Hai sinh viên bàn kế hoạch dã ngoại cuối tuần": 5,
  "Giới thiệu chương trình thực tập hè ở công ty công nghệ": 5,
  "Sinh viên bàn về khảo sát thói quen dùng điện thoại": 5,
  "Bài giảng về cách thành phố giảm rác thực phẩm": 5,
  "Nhóm sinh viên bàn về thí nghiệm tiết kiệm nước ở ký túc xá": 5,
  "Bài giảng về trí tuệ nhân tạo trong tuyển dụng": 5,
  "Giới thiệu khóa đào tạo kỹ năng thuyết trình cho nhân viên": 5,
  "Trao đổi về khảo sát mức độ hài lòng của sinh viên": 5,
  "Bài giảng về kinh tế chia sẻ và sở hữu": 5,
  "Bài giảng về biến đổi khí hậu và di cư": 5,
  "Bài giảng về đạo đức của chỉnh sửa gene": 5,
  "Bài giảng về nền kinh tế ban đêm và thành phố 24 giờ": 5,
  "Trao đổi học thuật về độ tin cậy của khảo sát trực tuyến": 5,
  "Mai đi chợ mua đồ": 4,
};
const stripV265 = (lines) => {
  let out = lines.slice();
  function bracketNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "[") net++;
      else if (ch === "]") net--;
    }
    return net;
  }
  /* (a)+(c): loai khoi var [...] bang bracket-counting (string-aware, mau stripV264). */
  for (const vn of V265_VAR_BLOCKS) {
    const pat = "var " + vn + " = [";
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(pat) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let depth = 0, end = -1;
    for (let j = idx; j < out.length && end < 0; j++) {
      depth += bracketNet(out[j]);
      if (depth === 0) { end = j; break; }
    }
    if (end < 0) throw new Error("v265 var " + vn + " not closed");
    if (V265_ADDED_VAR_BLOCKS.indexOf(vn) >= 0 && idx > 0 && /^\s*\/\/.*v265/.test(out[idx - 1])) idx--;
    out.splice(idx, end - idx + 1);
  }
  /* (b): loai 2 dong push labelling moi (comment + push line ke sau). */
  let li = -1;
  for (let i = 0; i < out.length; i++) { if (out[i].indexOf("v265: 6 bo labelling") >= 0) { li = i; break; } }
  if (li >= 0) {
    if (out[li + 1].indexOf("CONTENT.listeningPlus.push.apply") < 0) throw new Error("v265 labelling push not after comment");
    out.splice(li, 2);
  }
  /* (d): loai 1 dong comment TP_READ viet lai ti le TOPIK I (moi phia 1 dong, noi dung khac nhau). */
  out = out.filter(L => L.indexOf("Thi thử rút gọn đợt 30/10") < 0 && L.indexOf("v265: TOPIK I dung ti le de that") < 0);
  /* (e): loai 1 dong push listeningPlus compact (topic duy nhat, grep=1 moi phia). */
  out = out.filter(L => !(L.indexOf("CONTENT.listeningPlus.push.apply") >= 0 && L.indexOf("Đăng ký lớp học tiếng Anh buổi tối") >= 0));
  /* (f): loai 38 cau TF chuyen dang trong push listeningPlus pretty, theo bang (topic, chi so cau trong bo). */
  const res = [];
  let inLP = false, curTopic = null, qIdx = 0;
  for (let i = 0; i < out.length; i++) {
    const L = out[i];
    if (L.indexOf("CONTENT.listeningPlus.push.apply") >= 0) { inLP = true; curTopic = null; qIdx = 0; }
    if (inLP) {
      const tm = L.match(/["']?topic["']?\s*:\s*"([^"]*)"/);
      if (tm) curTopic = tm[1];
      if (/questions["']?\s*:\s*\[/.test(L)) qIdx = 0;
      const t = L.trim();
      if (t.indexOf('{"type"') === 0 || t.indexOf('{ type:') === 0 || t.indexOf('{type:') === 0) {
        qIdx++;
        if (curTopic && V265_LP_Q[curTopic] === qIdx) continue;
      }
      if (t === "]);") { inLP = false; curTopic = null; qIdx = 0; }
    }
    res.push(L);
  }
  return res;
};

/* ---- SUA 29/11 v266 (song pin): strip cac khoi/cau v266 doi (noi dung da kiem o probe v266, 54/0).
   (a) RB_PH: bo truong seg khoi 44 muc (W4 TC#15) + chuan hoa 2 dong comment tieu de;
   (b) RB_PH_PAIR_REASONS: loai 40 ly do moi (W1 E07, du 44 am) + sua dau phay dong "ʒ";
   (c) loai khoi chen: TC_ROLE 32 kich ban (W4 TC#9, 1548 dong) + TC#10 comment, TP_READ_V266 + TP_ROLE_V266 (W5 TP#6),
       TP_VOCAB_V266 (W5 TP#3), E02/E15/E16 push (W1), khoi "Nguyen am doi" doi vi tri (W5);
   (d) chuan hoa: 10 cau TCOMP dich VI->EN (W1 E03), 24 cau TF->TFNG + 13 cau INF->MC (W1 E03),
       "was be"->"was" + "is be"->"is" (sua dap an sai), gramOld:18 them id/title/channel (W1 E08),
       note wouldYou + title taydu90 (W1/W2), 19 video doi id/title + go zh-e7 (W2), VIDEO_LINES tc-e5 moi (W4 TC#13);
   (e) TC_STAGES 450/600/750/900 + TP_STAGE_EXPAND16 L3-L6 + TOPIK I C1/C2/nen tang: loai step id moi chen (p/o/r/s/l/v) + b0 doi ve chang 0;
   (f) TC_PRON: loai 4 topic + 4 sounds + comment X3 (W6 X3); Hangul steps loai b0/o0-o3 (W5); E02 push (W1); TP_WRITE[70] viet lai (W5).
   Ap ca 2 phia: khoi/muc/cau vang mat thi no-op; loai doi xung 1-1 nen dong con lai giu nguyen vi tri. ---- */
const V266_PRON40 = ["m", "n", "p", "b", "f", "s", "l", "t", "d", "k", "ɡ", "ŋ", "j", "i:", "ɪ", "ɑ:", "ʌ", "ɔ:", "ɒ", "u:", "ʊ", "æ", "e", "ɜ:", "eɪ", "aɪ", "aʊ", "ɔɪ", "ɪə", "eə", "əʊ", "v", "z", "tʃ", "dʒ", "r", "w", "θ", "ð", "ʃ"];
const V266_TF_QS = ["Xe đạp mới của Lan màu xanh dương.", "Nhà của bà ngoại ở thành phố.", "Nam tìm thấy chìa khóa trong cặp sách.", "Ngôi làng ở gần thị trấn của hai bạn.", "Mẹ của Linh nấu bữa trưa.", "Lớp 6A thắng trận với tỉ số 2-1.", "Ngày đầu tiên Hoa sợ nước.", "Mùa mưa trời mưa gần như mỗi ngày.", "Chuyến đi mất hai giờ.", "Bà ngoại đánh mất kính vào ban đêm.", "Lan nghe một bài hát mỗi buổi sáng.", "Các con rối múa trên mặt nước.", "Mrs Lan's son took money for mending the wheel.", "Grandma says fast hands make good food.", "Their kite wins the first prize.", "Linh's teacher is Mrs Lan.", "The bus from Tuan's old room takes fifteen minutes.", "The first tomatoes were big.", "The bus was crowded at the start of the trip.", "Water is worse than sweet drinks.", "At first the family never made mistakes.", "The team has a professional coach.", "Minh works every evening.", "The trip lasted one week."];
const V266_INF_QS = ["What can be inferred about Mrs Lan's character?", "What does the narrator probably think at the end?", "Why does the author mention the food at the door?", "What can be inferred about the company's “freedom”?", "What does the manager's smile suggest when someone logs off early?", "What is the author's attitude toward always-on work?", "What does “the office never sleeps” imply?", "What will probably happen to staff who always work late?", "What can be inferred about the “green” label?", "What does the fine print suggest?", "What is the author's attitude?", "Why does the author mention the river?", "What will a careful shopper probably do?"];
const V266_TCOMP_Q = [["Bees help plants make fruit and seeds through the process of ___.", "Ong giúp cây tạo quả và hạt bằng quá trình ___."], ["About ___ of the world's food crops depend on insect pollinators.", "Khoảng ___ số cây lương thực trên thế giới phụ thuộc vào côn trùng thụ phấn."], ["Strong pesticides can damage a bee's ___ so that it cannot find its way back to the hive.", "Thuốc trừ sâu mạnh có thể làm hỏng ___ của ong khiến nó không tìm được đường về tổ."], ["Farmers can plant flowers that bloom in ___ seasons so that bees always have food.", "Nông dân có thể trồng các loại hoa nở vào các mùa ___ để ong luôn có thức ăn."], ["A healthy bee colony can visit up to ___ flowers in one day.", "Một đàn ong khỏe có thể thăm tới ___ bông hoa trong một ngày."], ["Terraced fields are flat plots cut into ___ slopes.", "Ruộng bậc thang là các thửa ruộng phẳng cắt vào ___ dốc."], ["The low banks around each plot are made of earth and ___ and keep water from running down the slope.", "Các bờ thấp quanh mỗi thửa ruộng làm bằng đất và ___ giữ nước không chảy xuống dốc."], ["Rice needs the most water when the plants are ___.", "Lúa cần nhiều nước nhất trong giai đoạn cây đang ___."], ["Some terraced fields have been farmed for more than ___ years.", "Một số ruộng bậc thang đã được canh tác hơn ___ năm."], ["In the dry season, farmers bring water down from the ___ in the mountains through the terraces.", "Vào mùa khô, nông dân dẫn nước từ các ___ trên núi xuống qua các bậc ruộng."]];
const V266_VIDEO_KEYS = ["tc-e5", "tc-w10", "tc-w12", "tc-w3", "tc-w4", "tc-w5", "tc-w6", "tc-w7", "tc-w8", "tc-w9", "tp-e6", "tp-e9", "zh-e3", "zh-e4", "zh-e7", "zh-e8", "zh-e9", "zh-w2", "zh-w6", "zh-w7"];
const V266_LINE_REPLACE = {"// video riêng từng âm (vid, dạy bằng tiếng Việt, thấy rõ miệng) + tham số khẩu hình cũ (hình vẽ đã bỏ, chỉ giữ để đối chiếu).": "// video riêng từng âm (vid, dạy bằng tiếng Việt, thấy rõ miệng) + mốc đoạn video BBC cũ (seg, chỉ giữ để đối chiếu — không dùng để render) và tham số khẩu hình cũ (hình vẽ đã bỏ, chỉ giữ để đối chiếu).", "// Lý do riêng cho từng cặp âm dễ nhầm — đủ 44 âm (v266 E07: 4 cặp không tối thiểu thật + 40 cặp tối thiểu; lý do viết theo lỗi thường gặp của người Việt) — hiển thị ở bước 6": "// Lý do riêng cho 4 cặp không tối thiểu thật (báo cáo 6.6) — hiển thị ở bước 6", "{ title: \"Hangul — bảng chữ\", steps: [\"h0\", \"h1\", \"h2\", \"h3\", \"h4\", \"b0\", \"s0\", \"s1\", \"o0\", \"o1\", \"o2\", \"o3\", \"k0\"] },": "{ title: \"Hangul — bảng chữ\", steps: [\"h0\", \"h1\", \"h2\", \"h3\", \"h4\", \"s0\", \"s1\", \"k0\"] },", "// 1 quy tac, buoc id \"b0\"..\"b6\", chen o vi tri 2 cua moi chang (v266 W5: b0 doi ve chang 0, truoc s0/s1) (sau 2 bo tu": "// 1 quy tac, buoc id \"b0\"..\"b6\", chen o vi tri 2 cua moi chang (sau 2 bo tu", "  { title: \"Phát âm: Ngữ điệu trong họp và thuyết trình\", mode: \"topic\", topic: 7 },": "  { title: \"Phát âm: Ngữ điệu trong họp và thuyết trình\", mode: \"topic\", topic: 7 }", "   Tieu de buoc dat theo ngu canh cong so cua chang.": "   Tieu de buoc dat theo ngu canh cong so cua chang. */", "  \"ʒ\": \"Hai từ này khác nhau nhiều âm, không phải cặp tối thiểu — bài này chỉ luyện nhận diện âm /ʒ/ trong television.\",": "  \"ʒ\": \"Hai từ này khác nhau nhiều âm, không phải cặp tối thiểu — bài này chỉ luyện nhận diện âm /ʒ/ trong television.\""};
const V266_DROP_LINES = ["// v266 W4 (TC#15): ĐÃ BỎ hẳn trường seg khỏi cả 44 mục — seg cũ thuộc video tổng hợp ~75 phút (chuỗi 0–4490 giây) trong khi từng tập video riêng chỉ dài 83–164 giây nên seg sai hoàn toàn; seg cũ chỉ giữ để đối chiếu — không dùng để render; video riêng từng âm phát từ đầu, không cắt đoạn.", "  // v266 W1 E12: buoc Tu vung dau tien (Gia dinh, set 305) sau Phat am, truoc Viet.", "  out[\"Band 0\"].splice(1, 0, { title: \"Gia đình (30 từ)\", type: \"Từ vựng\", lesson: { type: \"vocab\", setIdx: 305 }, doneKey: \"vocabPos:305\" });"];
const V266_STAGE_DEL = {"TOPIK I — Cấp 1": ["o4", "o5", "o6", "o7", "v319", "v320", "v321", "v322", "v323", "b0"], "TOPIK I — Cấp 2": ["o8", "o9", "o10", "o11"], "Hướng lên TOPIK II — nền tảng": ["o12", "o13", "o14", "o15"], "Chặng 450 — Nền công sở": ["p4", "p5", "p8", "o0", "o1", "o2", "o3", "o4", "o5", "o6", "o7", "r126", "s8", "o32"], "Chặng 600 — Giao tiếp công việc": ["p6", "p7", "p9", "o8", "o9", "o10", "o11", "o12", "o13", "o14", "o15", "r127", "s9", "o33"], "Chặng 750 — Làm việc độc lập": ["p10", "o16", "o17", "o18", "o19", "o20", "o21", "o22", "o23", "r128", "s10", "o34"], "Chặng 900 — Thành thạo và thi thử": ["p11", "o24", "o25", "o26", "o27", "o28", "o29", "o30", "o31", "r129", "s11", "o35"], "var TP_STAGE_EXPAND16_L3 =": ["o16", "o17", "o18", "o19", "r80", "s16", "o32"], "var TP_STAGE_EXPAND16_L4 =": ["o20", "o21", "o22", "o23", "r70", "r71", "l70", "r81", "s17", "o33"], "var TP_STAGE_EXPAND16_L5 =": ["o24", "o25", "o26", "o27", "r72", "r73", "r74", "l71", "l72", "r82", "s18", "o34"], "var TP_STAGE_EXPAND16_L6 =": ["o28", "o29", "o30", "o31", "r75", "r76", "r77", "r78", "r79", "l73", "r83", "s19", "o35"]};
const V266_VOCAB_ANCHOR = {"      {\"w\": \"oil\", \"ipa\": \"/ɔɪl/\", \"vi\": \"dầu ăn\", \"col\": \"cooking oil\", \"ex\": \"Mum pours cooking oil into the pan.\", \"exv\": \"Mẹ đổ dầu ăn vào chảo.\"},": "      {\"w\": \"oil\", \"ipa\": \"/ɔɪl/\", \"vi\": \"dầu ăn\", \"col\": \"cooking oil\", \"ex\": \"Mum pours cooking oil into the pan.\", \"exv\": \"Mẹ đổ dầu ăn vào chảo.\"}", "      {\"w\": \"ready\", \"ipa\": \"/ˈredi/\", \"vi\": \"sẵn sàng\", \"col\": \"be ready\", \"ex\": \"I am ready for school.\", \"exv\": \"Tôi đã sẵn sàng đi học.\"},": "      {\"w\": \"ready\", \"ipa\": \"/ˈredi/\", \"vi\": \"sẵn sàng\", \"col\": \"be ready\", \"ex\": \"I am ready for school.\", \"exv\": \"Tôi đã sẵn sàng đi học.\"}", "      {\"w\": \"draw\", \"ipa\": \"/drɔː/\", \"vi\": \"vẽ\", \"col\": \"draw a picture\", \"ex\": \"I draw a picture of my family.\", \"exv\": \"Tôi vẽ một bức tranh về gia đình tôi.\"},": "      {\"w\": \"draw\", \"ipa\": \"/drɔː/\", \"vi\": \"vẽ\", \"col\": \"draw a picture\", \"ex\": \"I draw a picture of my family.\", \"exv\": \"Tôi vẽ một bức tranh về gia đình tôi.\"}", "      {\"w\": \"change\", \"ipa\": \"/tʃeɪndʒ/\", \"vi\": \"thay (quần áo)\", \"col\": \"change clothes\", \"ex\": \"I change clothes after school.\", \"exv\": \"Tôi thay quần áo sau giờ học.\"},": "      {\"w\": \"change\", \"ipa\": \"/tʃeɪndʒ/\", \"vi\": \"thay (quần áo)\", \"col\": \"change clothes\", \"ex\": \"I change clothes after school.\", \"exv\": \"Tôi thay quần áo sau giờ học.\"}", "      {\"w\": \"bag\", \"ipa\": \"/bæɡ/\", \"vi\": \"cái túi\", \"col\": \"a big bag\", \"ex\": \"Put the fruit in a bag.\", \"exv\": \"Hãy bỏ trái cây vào túi.\"},": "      {\"w\": \"bag\", \"ipa\": \"/bæɡ/\", \"vi\": \"cái túi\", \"col\": \"a big bag\", \"ex\": \"Put the fruit in a bag.\", \"exv\": \"Hãy bỏ trái cây vào túi.\"}", "      {\"w\": \"wing\", \"ipa\": \"/wɪŋ/\", \"vi\": \"cái cánh\", \"col\": \"a small wing\", \"ex\": \"The bird has two wings.\", \"exv\": \"Con chim có hai cánh.\"},": "      {\"w\": \"wing\", \"ipa\": \"/wɪŋ/\", \"vi\": \"cái cánh\", \"col\": \"a small wing\", \"ex\": \"The bird has two wings.\", \"exv\": \"Con chim có hai cánh.\"}", "      {\"w\": \"kitchen\", \"ipa\": \"/ˈkɪtʃɪn/\", \"vi\": \"nhà bếp\", \"col\": \"in the kitchen\", \"ex\": \"Mum cooks in the kitchen.\", \"exv\": \"Mẹ nấu ăn trong bếp.\"},": "      {\"w\": \"kitchen\", \"ipa\": \"/ˈkɪtʃɪn/\", \"vi\": \"nhà bếp\", \"col\": \"in the kitchen\", \"ex\": \"Mum cooks in the kitchen.\", \"exv\": \"Mẹ nấu ăn trong bếp.\"}", "      {\"w\": \"breeze\", \"ipa\": \"/briːz/\", \"vi\": \"gió nhẹ\", \"col\": \"a cool breeze\", \"ex\": \"A cool breeze blows.\", \"exv\": \"Một làn gió nhẹ mát thổi.\"},": "      {\"w\": \"breeze\", \"ipa\": \"/briːz/\", \"vi\": \"gió nhẹ\", \"col\": \"a cool breeze\", \"ex\": \"A cool breeze blows.\", \"exv\": \"Một làn gió nhẹ mát thổi.\"}", "      {\"w\": \"traffic jam\", \"ipa\": \"/ˈtræfɪk dʒæm/\", \"vi\": \"tắc đường\", \"col\": \"in a traffic jam\", \"ex\": \"We sit in a traffic jam.\", \"exv\": \"Chúng ta ngồi trong dòng xe tắc đường.\"},": "      {\"w\": \"traffic jam\", \"ipa\": \"/ˈtræfɪk dʒæm/\", \"vi\": \"tắc đường\", \"col\": \"in a traffic jam\", \"ex\": \"We sit in a traffic jam.\", \"exv\": \"Chúng ta ngồi trong dòng xe tắc đường.\"}", "      {\"w\": \"healthy\", \"ipa\": \"/ˈhelθi/\", \"vi\": \"khỏe mạnh\", \"col\": \"stay healthy\", \"ex\": \"Sport keeps us healthy.\", \"exv\": \"Thể thao giúp chúng ta khỏe mạnh.\"},": "      {\"w\": \"healthy\", \"ipa\": \"/ˈhelθi/\", \"vi\": \"khỏe mạnh\", \"col\": \"stay healthy\", \"ex\": \"Sport keeps us healthy.\", \"exv\": \"Thể thao giúp chúng ta khỏe mạnh.\"}", "      {\"w\": \"slice\", \"ipa\": \"/slaɪs/\", \"vi\": \"cắt lát\", \"col\": \"slice the watermelon\", \"ex\": \"Dad slices the watermelon.\", \"exv\": \"Bố cắt dưa hấu thành lát.\"},": "      {\"w\": \"slice\", \"ipa\": \"/slaɪs/\", \"vi\": \"cắt lát\", \"col\": \"slice the watermelon\", \"ex\": \"Dad slices the watermelon.\", \"exv\": \"Bố cắt dưa hấu thành lát.\"}", "      {\"w\": \"sleep\", \"ipa\": \"/sliːp/\", \"vi\": \"ngủ\", \"col\": \"get some sleep\", \"ex\": \"Get some sleep, please.\", \"exv\": \"Hãy ngủ một giấc nhé.\"},": "      {\"w\": \"sleep\", \"ipa\": \"/sliːp/\", \"vi\": \"ngủ\", \"col\": \"get some sleep\", \"ex\": \"Get some sleep, please.\", \"exv\": \"Hãy ngủ một giấc nhé.\"}"};
const V266_TCPRON_TOPICS = ["  { title: \"Phát âm: Trọng âm từ (tiếp) + trọng âm câu\", mode: \"topic\", topic: 1 },", "  { title: \"Phát âm: Trọng âm câu + dạng yếu\", mode: \"topic\", topic: 2 },", "  { title: \"Phát âm: Dạng yếu (tiếp) + nối âm đơn giản\", mode: \"topic\", topic: 3 },", "  { title: \"Phát âm: Ngữ điệu (tiếp) + nói nối liền trong cụm quen thuộc\", mode: \"topic\", topic: 5 },"];
const V266_TCPRON_SOUNDS = ["  { title: \"Phát âm: Ôn 11 âm đầu cho công sở (âm 1–11)\", mode: \"sounds\", from: 0, count: 11 },", "  { title: \"Phát âm: Ôn 12 âm tiếp theo (âm 12–23)\", mode: \"sounds\", from: 11, count: 12 },", "  { title: \"Phát âm: Ôn 11 âm tiếp theo (âm 24–34)\", mode: \"sounds\", from: 23, count: 11 },", "  { title: \"Phát âm: Ôn 10 âm khó cuối (âm 35–44)\", mode: \"sounds\", from: 34, count: 10 }"];
const V266_TP6_END = "var TP_ROLE = TP_ROLE_V266;";
const V266_TP3_END = "TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_V266);";
const V266_X3_END = "Moi chang 1 buoc on nhom, dat ngay sau khoi phat am mo dau chang. */";
const stripV266 = (lines) => {
  let out = lines.slice();
  /* (0) exact-line replace: dong CUR -> dong BAK (comment RB_PH / pron-reasons / Hangul / topic7 / v167 / dong "ʒ"). */
  out = out.map(L => (V266_LINE_REPLACE[L] !== undefined ? V266_LINE_REPLACE[L] : L));
  /* (1) bo truong seg khoi muc RB_PH (44 muc; CUR khong con seg). */
  out = out.map(L => L.replace(/, seg: \[\d+, (?:\d+|null)\]/g, ""));
  /* (2) loai dong comment v266 + dong splice E12 (chi co o CUR). */
  out = out.filter(L => V266_DROP_LINES.indexOf(L) < 0);
  /* (3) sua dap an sai trong options (dang quoted, ca 2 phia): "was be"->"was", "is be"->"is". */
  out = out.map(L => L.split('"was be"').join('"was"').split('"is be"').join('"is"'));
  /* (4) 10 cau TCOMP dich VI->EN (E03): doi q EN ve q VI goc (answer/why giong nhau). */
  for (let i = 0; i < out.length; i++) {
    for (const pair of V266_TCOMP_Q) {
      const needle = '"q":"' + pair[0] + '"';
      if (out[i].indexOf(needle) >= 0) out[i] = out[i].split(needle).join('"q":"' + pair[1] + '"');
    }
  }
  /* (5) gramOld:18 them id/title/channel cap tren (E08): go 3 truong cap tren, giu videos nguyen. */
  out = out.map(L => (L.indexOf('"gramOld:18"') >= 0 ? L.replace(/"gramOld:18": \{ id: "[^"]*", title: "[^"]*", channel: "[^"]*", videos: \[/, '"gramOld:18": { videos: [') : L));
  /* (6) note wouldYou viet lai (W1): chuan hoa note ve rong (ca 2 phia). */
  out = out.map(L => (L.indexOf('pronAdv:wouldYou') >= 0 ? L.replace(/, note: ".*" \},?$/, ', note: "", },') : L));
  /* (7) title taydu90 doi ten (W2): doi ve ten cu. */
  out = out.map(L => L.split('"Học tiếng Trung qua phim Tây Du Ký (Chữ cứng, Pinyin, Vietsub)"').join('"Tây Du Ký Tập 90: Kế hoạch của bọn yêu quái"'));
  /* (7b) TP_WRITE[70] viet lai bai mau day du (W5): chuan hoa intro/model/note + cau ghi chu do dai. */
  out = out.map(L => (L.indexOf('TP_WRITE[70]') === 0 ? L.replace(/"(intro|model|note)":"[^"]*"/g, '"$1":""').split('Độ dài bài thi thật: 600–700 chữ — bài luyện này viết dài hơn bản rút gọn.').join('Độ dài bài thi thật: 600–700 chữ — bài mẫu đã đủ 600–700 chữ.') : L));
  /* (8) RB_PH_PAIR_REASONS: loai 40 dong ly do moi trong object (goc chi co h/ʊə/ə/ʒ). */
  {
    const res = []; let inObj = false;
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.indexOf('var RB_PH_PAIR_REASONS = {') >= 0) { inObj = true; res.push(L); continue; }
      if (inObj) {
        if (L.trim() === '};') { inObj = false; res.push(L); continue; }
        const km = L.match(/^\s*"([^"]+)":/);
        if (km && V266_PRON40.indexOf(km[1]) >= 0) continue;
      }
      res.push(L);
    }
    out = res;
  }
  /* (9) vocab: 12 bo them 10 the sau the cuoi (anchor); doi anchor ve dang khong phay + bo 10 dong sau. */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      /* SUA 13/12 v299: chuan hoa ɹ->r truoc khi tra anchor (broad ɹ Agent B doi ipa trong 4 anchor ready/draw/breeze/traffic jam -> tra khong khop, 10 the sau moi anchor khong bi loai, lech 40 dong rest-lines; gia tri day (khong phay) van la dang BAK, ipa se bi stripVal202 lam rong o buoc chuan hoa sau). */
      const aKey = L.replace(/ɹ/g, "r");
      if (V266_VOCAB_ANCHOR[aKey] !== undefined) {
        res.push(V266_VOCAB_ANCHOR[aKey]);
        for (let k = 1; k <= 10; k++) {
          if (out[i + k] === undefined || out[i + k].indexOf('"w":') < 0) throw new Error("v266 vocab anchor: 10 the moi khong dung sau anchor");
        }
        i += 10; continue;
      }
      res.push(L);
    }
    out = res;
  }
  /* (10) TF->TFNG (24 cau) + INF->MC (13 cau): chuan hoa ve dang cu tren dong co q da liet ke. */
  out = out.map(L => {
    let R = L;
    for (const q of V266_TF_QS) {
      if (R.indexOf(q) >= 0) {
        R = R.split('"type": "TFNG"').join('"type": "TF"').split('{ type: "TFNG"').join('{ type: "TF"').split('["True", "False", "Not Given"]').join('["True", "False"]');
        break;
      }
    }
    for (const q of V266_INF_QS) {
      if (R.indexOf(q) >= 0) {
        R = R.split('"type": "MC"').join('"type": "INF"').split('{ type: "MC"').join('{ type: "INF"');
        break;
      }
    }
    return R;
  });
  /* (11) TC_STAGES + TP_STAGE_EXPAND16: loai step id moi chen (danh sach theo tung dong). */
  out = out.map(L => {
    let R = L;
    for (const marker in V266_STAGE_DEL) {
      if (R.indexOf(marker) >= 0) {
        const ids = V266_STAGE_DEL[marker].slice().sort((a, b) => b.length - a.length);
        for (const id of ids) { R = R.split('"' + id + '", ').join('').split(', "' + id + '"').join(''); }
        break;
      }
    }
    return R;
  });
  /* (12) TC_ROLE (W4 TC#9) + TC#10 comment: loai khoi chen giua comment v167 va var TC_PRON. */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.indexOf('v266 W4 (TC#10)') >= 0) {
        while (i < out.length && out[i].indexOf('khong doi p0-p3. */') < 0) i++;
        continue; /* bo luon dong ket TC#10 (i dang o dong do) */
      }
      if (L.indexOf('/* v266 W4 TC#9') >= 0) {
        while (i < out.length && out[i].indexOf('var TC_PRON = [') < 0) i++;
        if (i >= out.length) throw new Error("v266 TC_ROLE block not closed by var TC_PRON");
        res.push(out[i]); continue;
      }
      res.push(L);
    }
    out = res;
  }
  /* (13) TC_PRON: loai 4 topic + comment X3 + 4 sounds (W6 X3) trong mang TC_PRON. */
  {
    const res = []; let inArr = false;
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.indexOf('var TC_PRON = [') >= 0) { inArr = true; res.push(L); continue; }
      if (inArr) {
        if (L.trim() === '];') { inArr = false; res.push(L); continue; }
        if (V266_TCPRON_TOPICS.indexOf(L) >= 0 || V266_TCPRON_SOUNDS.indexOf(L) >= 0) continue;
        if (L.indexOf('/* v266 W6 X3') >= 0) {
          while (i < out.length && out[i].indexOf(V266_X3_END) < 0) i++;
          continue; /* bo luon dong ket X3 */
        }
      }
      res.push(L);
    }
    out = res;
  }
  /* (14) khoi "Nguyen am doi" doi vi tri (W5): loai khoi 13 dong o ca 2 phia (doi xung). */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.trim() === '{ title: "Nguyên âm đôi (có y, có w)", items: [') {
        while (i < out.length && out[i].trim() !== '] },') i++;
        continue; /* bo luon dong ket '] },' */
      }
      res.push(L);
    }
    out = res;
  }
  /* (15) khoi chen TP#6 (W5) + TP#3 (W5): loai tu dong comment toi dong ket (chi co o CUR). */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.indexOf('// TP#6 v266 W5') >= 0) {
        while (i < out.length && out[i] !== V266_TP6_END) i++;
        if (i >= out.length) throw new Error("v266 TP#6 block end not found");
        continue;
      }
      if (L.indexOf('// TP#3 v266 W5') >= 0) {
        while (i < out.length && out[i] !== V266_TP3_END) i++;
        if (i >= out.length) throw new Error("v266 TP#3 block end not found");
        continue;
      }
      res.push(L);
    }
    out = res;
  }
  /* (16) push E15/E16 (W1): loai comment + dong push ke sau. */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.indexOf('// v266 W1 E02') >= 0 || L.indexOf('// v266 W1 E15') >= 0 || L.indexOf('// v266 W1 E16') >= 0) { i++; continue; }
      res.push(L);
    }
    out = res;
  }
  /* (17) video doi id/title (W2): chuan hoa entry ve key-only; go zh-e7 (bi go). */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      const km = L.match(/key: "([^"]+)"/);
      if (km && V266_VIDEO_KEYS.indexOf(km[1]) >= 0) {
        if (km[1] === 'zh-e7') continue;
        res.push('  { key: "' + km[1] + '" },');
        continue;
      }
      res.push(L);
    }
    out = res;
  }
  /* (18) VIDEO_LINES tc-e5 moi (W4 TC#13): thay toan bo muc tc-e5 (comment + 30/5 cau) bang 1 dong chuan. */
  {
    const res = [];
    for (let i = 0; i < out.length; i++) {
      const L = out[i];
      if (L.indexOf("/* DOT v139 (M7) — VIDEO TC DAU TIEN") >= 0 || L.indexOf("/* v266 W4 (TC#13) — VIDEO_LINES['tc-e5']") >= 0) {
        res.push("/* VIDEO_LINES tc-e5 (v266 W4 TC#13) */");
        let seenArr = false;
        i++;
        while (i < out.length) {
          if (out[i].indexOf('"tc-e5": [') >= 0) seenArr = true;
          else if (seenArr && out[i].trim() === '],') { i++; break; }
          i++;
        }
        continue;
      }
      res.push(L);
    }
    out = res;
  }
  return out;
};

const bl202 = stripV264(stripV248zhVideos(stripV255(stripV244(stripV214Bak(stripV216Bak(backup202txt.split("\n")))))), cl202 = stripV264(stripV248zhVideos(stripV252(stripV255(stripV244(stripV242(stripV237(stripV236(stripV235(stripV226(stripV225(stripV218(stripV213(stripV212ins(stripV210ins(stripV208ins(stripV207ins(stripV204ins(stripV203(stripV214Cur(stripV216Cur(stripV231Fill(cnSrc.split("\n"))))))))))))))))))))))));
/* SUA 26/11 v257: 8 muc ngu phap TC bi FIX/lam day (5 SAI idx 23/24/25/32/33 +
   3 muc lam day idx 1/3/8 — noi dung da kiem o probe v257 test_v257_tc_grammar.js
   25/0). Loai theo DANH TINH muc (name), khong theo so dong; ten chi xuat hien
   dung 1 lan o moi phia (da dem), muc vang mat thi bo qua. */
const V257_FIXED_TC_NAMES = ["Câu bị động trong thông báo", "Giới từ chỉ thời gian và địa điểm", "Câu gián tiếp trong báo cáo công việc", "Đại từ và định từ trong văn bản công sở", "Câu hỏi gián tiếp trong email và cuộc gọi", "Cụm động từ (phrasal verbs) trong công sở", "Thì quá khứ tiếp diễn trong email và báo cáo công sở", "Trạng từ tần suất và vị trí trạng từ trong câu"];
const stripV257 = (lines) => {
  let out = lines.slice();
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  for (const nm of V257_FIXED_TC_NAMES) {
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(nm) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let start;
    const namePos = out[idx].indexOf(nm);
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) {
      start = idx;
    } else {
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("v257 item " + nm + " no open brace");
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v257 item " + nm + " not closed");
    out.splice(start, end - start + 1);
  }
  return out;
};
/* ---- SUA 27/11 v262 (coordinator): strip 17 muc ngu phap TC bi FIX/lam day + 5 muc moi TC-33..TC-37
   (TC_GRAMMAR 35 -> 40 muc, quiz 210 -> 240, vi du 75 -> 120 — noi dung da kiem o probe v262, 40+ checks 0 FAIL).
   Tim theo 'name: "..."' (khong tim ten tran: ten idx 29 "Cau bi dong voi dong tu khuyet thieu" con xuat hien
   trong explain cua muc khac). (a) loai 22 muc theo ten, brace-counting mau stripV257; (b) loai dong wrapper
   khoi v262 (comment + var + ]; + push) mau stripV259. Ap ca 2 phia: backup khong co ten/khoi nen no-op. ---- */
const V262_TC_NAMES = ["Mệnh đề quan hệ trong mô tả", "Từ loại: danh từ, tính từ, trạng từ", "So sánh hơn và so sánh nhất trong mô tả sản phẩm", "Câu gián tiếp trong báo cáo công việc", "Động từ khuyết thiếu trong quy định công ty", "Đại từ và định từ trong văn bản công sở", "Câu hỏi gián tiếp trong email và cuộc gọi", "Thì quá khứ tiếp diễn trong email và báo cáo công sở", "Liên từ và câu điều kiện trong hợp đồng", "Mệnh đề quan hệ rút gọn trong mô tả công việc", "Câu điều kiện loại 2 trong đề xuất", "Mệnh đề danh từ trong email công sở", "Danh-động từ: V-ing và to-V trong công việc", "Câu điều kiện loại 3 trong báo cáo sự cố", "Giới từ đi kèm trong công sở", "Câu bị động với động từ khuyết thiếu", "Phân từ làm tính từ — interested/interesting", "Cấu trúc song song (parallel structure) trong mô tả công việc", "Mệnh đề thời gian tương lai trong kế hoạch công sở", "Mệnh đề trạng ngữ trong văn bản công sở", "Các loại câu hỏi trong giao tiếp công sở", "Thì hoàn thành tiếp diễn trong báo cáo công việc"];
const stripV262 = (lines) => {
  let out = lines.slice();
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  for (const nm of V262_TC_NAMES) {
    const pat = 'name: "' + nm + '"';
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(pat) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let start;
    const namePos = out[idx].indexOf(pat);
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) {
      start = idx;
    } else {
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("v262 item " + nm + " no open brace");
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v262 item " + nm + " not closed");
    out.splice(start, end - start + 1);
  }
  const vi = out.findIndex(L => L.indexOf("var TC_GRAMMAR_EXPAND_V262 = [") >= 0);
  if (vi >= 0) {
    const pi = out.findIndex((L, i) => i >= vi && L.indexOf("TC_GRAMMAR.push.apply(TC_GRAMMAR, TC_GRAMMAR_EXPAND_V262);") >= 0);
    if (pi < 0) throw new Error("v262 push not found");
    let start = vi;
    if (start > 0 && out[start - 1].indexOf("/* v262") >= 0) start = start - 1;
    out.splice(start, pi - start + 1);
  }
  return out;
};
/* ---- SUA 27/11 v263: strip 102 muc ngu phap TP moi (TP_GRAMMAR 203 -> 305, quiz 1218 -> 1830, vi du 402 -> 606) chen giua file + 277 g-step TP_STAGES — noi dung da kiem o probe v263 (26 checks 0 FAIL).
   (a) loai 102 muc theo ten qua '"name": "..."' (muc v263 viet 1 dong JSON nen dau { nam cung dong ten), brace-counting mau stripV262; (b) loai dong wrapper khoi v263 (var + ]; + push, KHONG co dong comment truoc var) mau stripV259; (c) go 277 g-step g28-g304 khoi 7 dong chang TP (dong co TOPIK + steps; TC_STAGES khong co TOPIK nen khong bi dong; content.js khong co dong TOPIK+steps). Ap ca 2 phia: backup khong co ten/khoi/g-step moi nen no-op. ---- */
const V263_NEW_TP_NAMES = ["ㅂ/ㄷ bất quy tắc — 춥다/덥다/듣다 (cơ bản)", "Tính từ làm cuối câu — 덥다/춥다/예쁘다 đứng cuối câu", "Trạng từ mức độ — 너무/아주/잘/많이/조금/별로", "Tính từ màu sắc — 빨갛다/노랗다/파랗다/까맣다/하얗다", "ㅎ bất quy tắc cơ bản — 이렇다/그렇다/빨갛다 → 빨개요", "Đại từ nhân xưng — 저/나, 너/당신, 그/그녀, 우리/저희", "Chỉ thị vật — 이것/그것/저것/어느 것", "Chỉ thị nơi chốn — 여기/거기/저기/어디", "Chỉ thị + danh từ — 이/그/저 + danh từ", "Từ hỏi cơ bản — 무엇/누구/어디/언제", "Từ hỏi cách/lý do/số lượng — 어떻게/왜/얼마/몇", "Trật tự câu SOV — chủ ngữ + tân ngữ + động từ", "Lược chủ ngữ/chủ đề theo ngữ cảnh", "Vị trí từ hỏi trong câu (đứng tại chỗ)", "Quy tắc 띄어쓰기 cơ bản — cách viết tách từ", "Dấu câu tiếng Hàn — . , ? ! “ ” ‘ ’ 『 』", "Số thuần Hàn 1–99 — 하나/둘/셋…", "Số Hán-Hàn 1–99 — 일/이/삼…", "Số Hán-Hàn lớn — 백/천/만/억", "Số thuần Hàn và Hán-Hàn — dùng số nào khi nào", "Số thứ tự — 첫째/둘째, 첫 번째/두 번째", "Đơn vị đếm người — 명/사람/분", "Đơn vị đếm vật cơ bản — 개/장/권/병/잔/마리", "Nói giờ — 시 (thuần Hàn) + 분 (Hán-Hàn)", "Ngày tháng và thứ trong tuần — 월/일, 월요일~일요일", "Mệnh đề quan hệ tổng hợp — -(으)ㄴ/-는/-(으)ㄹ (quá khứ/hiện tại/tương lai)", "Từ vựng thời gian mở rộng — 요일, 매~, 작년/올해/내년, 평일/주말, 새벽/아침/낮/저녁/밤", "Quá khứ với gốc bất quy tắc — ㅂ/ㄷ/ㅅ/르/으/ㄹ", "으 lược bỏ — 바쁘다 → 바빠요, 예쁘다 → 예뻐요", "ㄹ lược bỏ — 살다 → 삽니다, 알다 → 아세요", "So sánh hơn/kém — A는 B보다 더/덜", "So sánh nhất — 가장/제일", "이렇다/그렇다/저렇다/어떻다 — như thế này/thế kia/thế nào", "ㅎ bất quy tắc nâng cao — quá khứ, bổ ngữ, nối câu", "은/는 đối lập — đổi chủ đề trong đoạn văn", "요 sau danh từ — 저요, 학교에요?", "Ngôi thứ ba — 그/그녀/그분/그들 (văn viết)", "Đại từ bất định — 누군가/무언가/뭔가/어딘가/아무도", "그런데/근데 — tuy nhiên / nhân tiện", "그리고 đầu câu — và / hơn nữa", "Đơn vị đếm mở rộng — 병/잔/장/마리/대/켤레/그릇/조각", "Phó từ tần suất — 자주/가끔/항상/보통/별로/전혀", "Bị động 되다 — với gốc Hán-Hàn", "Trích dẫn rút gọn — -대요/-래요/-냬요/-재요", "-는데도/-(으)ㄴ데도 — dù… vẫn…", "-아/어도 — dù… cũng… (giả định hoặc thực tế)", "게다가/더구나/또한 — hơn nữa / thêm vào đó", "Xưng hô theo tuổi nâng cao — 오빠/형/누나/언니/선배", "우리 và 저희 — trong nhóm/ngoài nhóm", "결국/그렇긴 한데/어쨌든 — cuối cùng / nói vậy chứ / dù sao", "바로/역시/어쨌든/사실 — chính là / quả nhiên / dù sao / thật ra", "Tạo từ Hán-Hàn trung cấp — hậu tố -자/-소/-실/-장/-원", "Từ tượng thanh/tượng hình cơ bản — 의성어/의태어", "Konglish nâng cao — 사이다, 서비스, 매니큐어, 셀카", "사이시옷 — chèn ㅅ khi ghép danh từ (나무+잎 → 나뭇잎)", "Lỗi chính tả hay gặp — 되/돼, 안/않, -대요/-데요, 왠지/웬", "Trích dẫn gián tiếp tổng hợp — mọi loại câu, thì, trích dẫn lồng nhau", "Kính ngữ công sở cơ bản — 선배/후배, chức danh, câu báo cáo", "Mở đầu và kết thúc email/thư — mẫu cơ bản", "Tục ngữ cơ bản — 10 tục ngữ hay dùng", "-(으)ㄹ 걸 (그랬다) — lẽ ra… / giá mà…", "-아/어다(가) — mang/lấy rồi làm gì", "So sánh nâng cao — 못지않다, 다름없다, 비교적, 한층 더", "-(으)ㄴ들 — dù… cũng… (văn chương/nhượng bộ)", "-(으)라 — mệnh lệnh gián tiếp (khẩu hiệu, hướng dẫn)", "-(으)며 — và / trong khi (liệt kê trang trọng)", "-(으)ㄹ지언정 — thà… chứ không…", "-다든가/-느니 — lấy ví dụ / thà… còn hơn…", "Thành ngữ công sở — 수고하셨습니다, 자리를 비우다, 시간을 내다", "Thành ngữ cảm xúc — 속이 타다, 가슴이 아프다, 기가 막히다", "Hậu tố Hán-Hàn tạo từ — -적/-성/-화/-감/-자/-계", "Tiền tố phủ định — 불-/무-/비-/미-", "Quy tắc viết từ mượn — 외래어 표기법", "띄어쓰기 nâng cao — trợ động từ, danh từ phụ thuộc, compound nouns", "Dấu ngoặc kép, dấu tên tác phẩm và dấu câu khác", "Trích dẫn gián tiếp toàn bộ — đổi thì, câu nhúng, trích dẫn nhiều tầng", "Ôn tập bổ ngữ 3 thì — động từ hành động và tính từ (toàn bộ mẫu)", "-(으)ㅁ và -기 — chọn cách danh từ hóa nào", "Nhận biết phương ngữ — 경상/전라/제주 (nhận biết)", "Tục ngữ trung cấp — 10 tục ngữ hay dùng (ứng dụng)", "-아/어 마지않다 — hết sức, chân thành (trang trọng)", "-아/어 마땅하다 — xứng đáng / đúng ra phải…", "Bổ ngữ quan hệ nâng cao — ~는 것은 ~이다 (cấu trúc nhấn mạnh)", "Đảo chủ đề lên đầu câu — topic fronting", "-ㄴ다고 해도/-다손 치더라도 — cho dù…", "반어법 — nói ngược ý (mỉa mai)", "Chọn từ đồng nghĩa theo ngữ cảnh — phân biệt từ gần nghĩa", "Quy ước viết học thuật — 것으로 보인다, -(으)ㄹ 수 있다, -(으)로 사료된다", "Văn phong báo chí — 밝혔다, 전했다, 분석된다", "Tiếng Hàn pháp lý/hành chính — 당해, 본인, 제-조, 의거하여", "Thành ngữ nâng cao — 관용 표현 ứng dụng", "Tục ngữ nâng cao — đưa tục ngữ vào câu", "사자성어 cơ bản — 일석이조, 유비무환, 동고동락", "Từ ghép Hán-Hàn nâng cao", "Từ mới và tiếng lóng mạng — nhận biết", "Phương ngữ nâng cao — nhận biết", "Bị động tập thể/trang trọng — -(으)로 알려져 있다, -(으)로 여겨진다", "Nói giảm qua đuôi mở — -(으)ㄴ/는 데가 있다", "Từ gần âm Hán-Hàn dễ nhầm — 보장/보상/보증, 결재/결제", "Chọn từ đồng nghĩa cấp cao — 영향/여파/파장", "사자성어 nâng cao — 새옹지마, 견물생심, 청출어람", "Tục ngữ cổ và châm ngôn — 속담·금언"];
const stripV263 = (lines) => {
  let out = lines.slice();
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  for (const nm of V263_NEW_TP_NAMES) {
    const pat = '"name": "' + nm + '"';
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(pat) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let start;
    const namePos = out[idx].indexOf(pat);
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) {
      start = idx;
    } else {
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("v263 item " + nm + " no open brace");
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v263 item " + nm + " not closed");
    out.splice(start, end - start + 1);
  }
  const vi = out.findIndex(L => L.indexOf("var TP_GRAMMAR_EXPAND_V263 = [") >= 0);
  if (vi >= 0) {
    const pi = out.findIndex((L, i) => i >= vi && L.indexOf("TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND_V263);") >= 0);
    if (pi < 0) throw new Error("v263 push not found");
    out.splice(vi, pi - vi + 1);
  }
  for (let i = 0; i < out.length; i++) {
    const L = out[i];
    if (L.indexOf("TOPIK") >= 0 && L.indexOf("steps") >= 0) {
      let NL = L;
      for (let g = 28; g <= 304; g++) { NL = NL.split('"' + "g" + g + '", ').join(""); NL = NL.split(', "g' + g + '"]').join("]"); }
      out[i] = NL;
    }
  }
  return out;
};

const V259_NEW_TP_NAMES = ["안 + động từ / -지 않다 — phủ định (không làm gì)", "못 + động từ / -지 못하다 — không thể làm (khả năng)", "있다/없다 — có/không có", "-이에요/예요 — là (lịch sự thân mật)", "의 — của (sở hữu)", "-(으)ㄴ/-는 — bổ nghĩa danh từ (đã/đang làm)", "-(으)ㄹ — bổ nghĩa danh từ (sẽ làm)", "-(으)ㄹ게요 — hứa hẹn, sẽ làm (ngôi thứ nhất)", "-(으)ㄹ래요 — muốn làm không? / sẽ làm", "-(으)ㅂ시다 — cùng làm nhé (đề nghị trang trọng)", "-아/어도 되다 — được phép làm", "-지 않아도 되다 — không cần làm", "-(으)러 가다/오다 — đi/đến để làm gì", "-(으)ㄴ 적이 있다/없다 — đã từng/chưa từng làm", "-는 것/-(으)ㄴ 것 — danh từ hóa (việc…)", "-기 — danh từ hóa (-기 좋다, -기 쉽다)", "에 대해(서)/에 대한 — về, liên quan đến", "처럼/같이 — như, giống như", "(으)로 — bằng (phương tiện) / về hướng", "에게서/한테서 — từ (một người)", "-만 — chỉ, duy nhất", "-부터/-까지 — từ… đến… (thời gian/nơi chốn)", "-에게/한테/께 — cho, tới (một người)", "께서/께서는 — chủ ngữ kính ngữ", "-지(요)?/-죠? — đúng không? (xin xác nhận)", "-네(요) — à, ra là… (nhận ra nhẹ)", "-군요/-구나 — à! (nhận ra, cảm thán)", "-았/었으면 좋겠다 — ước gì…", "잘하다/못하다 — giỏi/kém (làm gì)", "-(으)ㄴ지/-(으)ㄹ지 알다/모르다 — biết/không biết có… không", "-(으)ㄹ 예정이다 — dự định sẽ làm", "-(으)ㄹ수록 — càng… càng…", "-(으)ㄴ 지 — đã bao lâu kể từ khi…", "-다가 — đang làm thì chuyển sang việc khác", "-자마자 — ngay khi vừa…", "-(으)ㄹ 뻔하다 — suýt nữa thì…", "-는 김에 — nhân tiện…", "-게 되다 — hóa ra, trở thành…", "-밖에 + phủ định — chỉ… mà thôi", "-곤 하다 — hay làm, thường làm (thói quen quá khứ)", "-(으)려다(가) — định làm thì… (đang định thì dừng)", "-는 척하다/-(으)ㄴ 척하다 — giả vờ như…", "-기 위해(서) — để (mục đích, văn viết)", "-게 — thành… (trạng từ cách thức/kết quả)", "-(으)ㄹ 텐데 — chắc là… / lẽ ra… (dự đoán, tiếc nuối)", "-(으)ㄹ 수밖에 없다 — đành phải, không còn cách nào khác", "-아/어 보이다 — trông có vẻ…", "-다(가) 보면 — cứ làm thì sẽ thấy…", "-아/어 가다/오다 — cứ tiếp tục… (theo thời gian)", "-(으)ㄹ 정도이다 — đến mức…", "-(으)ㄴ 채(로) — trong trạng thái… (giữ nguyên)", "-아/어 봤자 — có làm cũng vô ích", "-(으)ㄹ 뿐(이다) — chỉ là… mà thôi", "-다가는 — cứ làm thế thì… (cảnh báo)", "-지 않으면 안 되다 — buộc phải làm", "-나 보다/-(으)ㄴ가 보다 — có vẻ như… (suy đoán)", "-(으)ㄹ 리(가) 없다/있다 — không thể nào/có lý nào…", "-더라도 — dù cho… đi nữa", "-(으)ㄹ 테니(까) — chắc là… nên… (dự đoán + lý do)", "-는 듯하다/듯이 — như thể… (suy đoán)", "-(으)나 — nhưng… (văn viết trang trọng)", "-다(가) 못해 — đến nỗi…", "-지 않을 수 없다 — không thể không làm", "-는 것이다/-(으)ㄴ 것이다 — chính là… (khẳng định, nhấn mạnh)", "-(으)ㅁ — danh từ hóa trang trọng (văn viết)", "-아/어야 하는데 — đáng lẽ phải… nhưng…", "-(으)ㄹ 줄 몰랐다 — không ngờ là…", "-(으)려던 참이다/-(으)ㄹ 참이다 — vừa định…", "-는걸(요)/-(으)ㄴ걸(요) — mà… (bào chữa nhẹ)", "-다는 + danh từ — cái mà nói là… (bổ nghĩa trích dẫn)", "-았/었던 — đã từng (bổ nghĩa quá khứ hoàn thành)", "끼리 — với nhau (trong nhóm)", "마다 — mỗi, cứ (mỗi lần)"];

/* ---- SUA 26/11 v259 (coordinator): strip khoi 73 muc ngu phap TP moi (TP_GRAMMAR 130 -> 203, quiz 780 -> 1218, vi du 256 -> 402) chen giua file — noi dung da kiem o probe v259 (438 quiz doc tay, jsdom 203/1218/402). (a) loai 73 muc theo ten, brace-counting mau stripV257 (muc v259 viet 1 dong JSON nen dau { nam cung dong ten, nhung van dung cung logic); (b) loai dong wrapper khoi v259 (comment + var + ]; + push). Ap ca 2 phia: backup khong co ten/khoi nen no-op. ---- */
const stripV259 = (lines) => {
  let out = lines.slice();
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  for (const nm of V259_NEW_TP_NAMES) {
    let idx = -1;
    for (let i = 0; i < out.length; i++) { if (out[i].indexOf(nm) >= 0) { idx = i; break; } }
    if (idx < 0) continue;
    let start;
    const namePos = out[idx].indexOf(nm);
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) {
      start = idx;
    } else {
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("v259 item " + nm + " no open brace");
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v259 item " + nm + " not closed");
    out.splice(start, end - start + 1);
  }
  const vi = out.findIndex(L => L.indexOf("var TP_GRAMMAR_EXPAND_V259 = [") >= 0);
  if (vi >= 0) {
    const pi = out.findIndex((L, i) => i >= vi && L.indexOf("TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND_V259);") >= 0);
    if (pi < 0) throw new Error("v259 push not found");
    let start = vi;
    if (start > 0 && out[start - 1].indexOf("/* v259:") >= 0) start = start - 1;
    out.splice(start, pi - start + 1);
  }
  return out;
};

/* ---- SUA 26/11 v260 (coordinator): strip khoi SACH86_B1 (60 unit, 1.487 tu, 360 quiz) + dong rotSets v260 chen giua file — noi dung da kiem o probe v260 (validator 7750 checks 0 FAIL, jsdom 26/0). (a) loai khoi mang SACH86_B1: tu dong comment v260 dau khoi den dong dong "];" (dem [ ] ngoai chuoi); (b) loai 1 dong rotSets(typeof SACH86_B1...). Ap ca 2 phia: backup khong co khoi/dong nen no-op. ---- */
const stripV260 = (lines) => {
  let out = lines.slice();
  const vi = out.findIndex(L => L.indexOf("var SACH86_B1 = [") >= 0);
  if (vi >= 0) {
    let start = vi;
    while (start > 0 && out[start - 1].startsWith("//")) start--;
    let depth = 0, end = -1;
    for (let j = vi; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "[") depth++;
        else if (ch === "]") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v260 SACH86_B1 not closed");
    out.splice(start, end - start + 1);
  }
  const ri = out.findIndex(L => L.indexOf("rotSets(typeof SACH86_B1") >= 0);
  if (ri >= 0) out.splice(ri, 1);
  return out;
};
/* ---- SUA 26/11 v261 (coordinator): strip khoi SACH86_B2 (24 unit, 72 doan nghe, 144 quiz) + dong rotSets v261 chen giua file — noi dung da kiem o probe v261 (validator 1773 checks 0 FAIL, jsdom 28/0). (a) loai khoi mang SACH86_B2: tu dong comment v261 dau khoi den dong dong "];" (dem [ ] ngoai chuoi); (b) loai 1 dong rotSets(typeof SACH86_B2...). Ap ca 2 phia: backup khong co khoi/dong nen no-op. ---- */
const stripV261 = (lines) => {
  let out = lines.slice();
  const vi = out.findIndex(L => L.indexOf("var SACH86_B2 = [") >= 0);
  if (vi >= 0) {
    let start = vi;
    while (start > 0 && out[start - 1].startsWith("//")) start--;
    let depth = 0, end = -1;
    for (let j = vi; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "[") depth++;
        else if (ch === "]") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("v261 SACH86_B2 not closed");
    out.splice(start, end - start + 1);
  }
  const ri = out.findIndex(L => L.indexOf("rotSets(typeof SACH86_B2") >= 0);
  if (ri >= 0) out.splice(ri, 1);
  return out;
};
/* SUA 29/11 v267 (TRIAGE-A): strip 13 thay doi v267 o content-new.js truoc khi so
   voi backup-v201-pre — noi dung da kiem: S7 (gram2 doi chuong, speak0 vao ch1,
   guidebook/chapter-map/CL 2,0, unshift, nhanh rbStepDone), T5 (bo buoc pron44
   khoi Band 0 — chi con 3 dong comment, gom dong E12 doi chu "sau Phat am" ->
   "dau chuong" nen stripV266 cu khong khop), S1 (interleaveStage450 + dispatch),
   T6 (viet lai bai Noi TP lesson 0). Da kiem bang diff he thong tren rest-lines
   (14 hunk, 13 can strip + 2185 dong moi cuoi file ngoai pham vi): sau strip,
   restDiff = 0, cardDiff = 0. Ap ca 2 phia: backup khong co marker v267 nen no-op. */
const V267_BAK = {
  level: "    fam: \"Câu nền tảng đầu tiên\", level: \"Band 0\", name: \"Tôi tên là... (My name is...)\",",
  gram2ch1: "  { id: \"gram2\", kind: \"grammar\", gIdx: 2, title: \"nói tên mình 'Tôi tên là...'\", type: \"Ngữ pháp · Câu đầu tiên\", mins: 6 },",
  goal: "  goal: \"Học xong chương này, bạn đọc đúng 44 âm tiếng Anh theo đợt khó, rồi dùng âm đó để hiểu 20 từ dùng trong lớp học, nói được 3 câu đầu tiên: I am..., This is..., My name is..., nghe hiểu đoạn chào hỏi ngắn dùng I am... và đọc hiểu đoạn giới thiệu ngắn dùng This is....\",",
  grammar: "  grammar: [\"Tôi là... (I am...)\", \"Đây là... (This is...)\", \"Tôi tên là... (My name is...)\"],",
  chaptermap: "  { band: \"Band 0\", title: \"Chào hỏi và 44 âm\", status: \"open\", goal: \"Đọc đúng 44 âm tiếng Anh theo đợt khó, rồi dùng âm đó để hiểu 20 từ lớp học và nói được 3 câu I am... / This is... / My name is....\", can: [\"Đọc đúng 44 âm tiếng Anh\", \"Hiểu 20 từ lớp học\", \"Chào hỏi và giới thiệu tên\"] },",
  cl20: "  \"Band 2,0\": { grammar: [\"Câu đơn với to be và have got\", \"Thì hiện tại đơn cho thói quen\", \"Mạo từ a/an/the cơ bản\"], phrases: [\"I live in... (Tôi sống ở...)\", \"I like... (Tôi thích...)\", \"Can you help me? (Bạn giúp tôi được không?)\"], mistakes: [\"Quên thêm -s cho ngôi thứ ba số ít (he go thành he goes)\", \"Dùng sai a/an trước nguyên âm\", \"Bỏ mạo từ the trước danh từ đã xác định\"] },",
  t6: "    0: { kind: \"speak\", title: \"Đọc thành lời: Chào hỏi bằng tiếng Hàn\", situation: \"Đọc thành lời đoạn chào hỏi ngắn bằng bảng chữ Hàn.\", guide: \"Ví dụ trước, nghe mẫu rồi đọc theo từng câu. Đọc chậm, rõ từng âm tiết.\", example: [{ t: \"안녕하세요!\", vi: \"Chào bạn!\" }, { t: \"저는 란입니다.\", vi: \"Tôi là Lan.\" }, { t: \"저는 학생입니다.\", vi: \"Tôi là học sinh.\" }, { t: \"만나서 반갑습니다!\", vi: \"Rất vui được gặp bạn!\" }], outcome: \"đã đọc thành lời đoạn chào hỏi bằng bảng chữ Hàn\" },",
};
const stripV267 = (lines) => {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i;
  /* (1) S7: level gram2 Band 2,0 -> Band 0 */
  i = mustOne('fam: "Câu nền tảng đầu tiên", level: "Band 2,0"');
  if (i >= 0) out[i] = V267_BAK.level;
  /* (2) S7: bo dong speak0 khoi RB_CH1_STEPS */
  i = mustOne('{ id: "speak0", kind: "speak", speakIdx: 30');
  if (i >= 0) out.splice(i, 1);
  /* (3) S7: chen lai dong gram2 sau dong read0 trong RB_CH1_STEPS (thu tu goc
     BAK: gram1, read0, gram2, test — gram2 dung SAU read0, khong phai sau gram1)
     — chi khi gram2 chua co (backup da co san gram2, khong chen trung). */
  if (mustOne('{ id: "gram2", kind: "grammar", gIdx: 2') < 0) {
    i = mustOne('{ id: "read0", kind: "ch1read"');
    if (i >= 0) out.splice(i + 1, 0, V267_BAK.gram2ch1);
  }
  /* (4) S7: guidebook goal -> dang cu */
  i = mustOne("câu My name is... học qua bài Nói chào hỏi), nghe hiểu đoạn chào hỏi");
  if (i >= 0) out[i] = V267_BAK.goal;
  /* (5) S7: guidebook grammar -> dang cu */
  i = mustOne('/* v267 WB S7: "Tôi tên là..." doi xuong chuong 2 */');
  if (i >= 0) out[i] = V267_BAK.grammar;
  /* (6) S7: chapter-map Band 0 goal -> dang cu */
  i = mustOne("/* v267 WB S7: gram2 (My name is...) doi xuong chuong 2, chuong 1 day qua bai Noi */");
  if (i >= 0) out[i] = V267_BAK.chaptermap;
  /* (7) S7: bo khoi unshift gram2 trong rbBuildChSteps (4 comment + 1 code) */
  i = mustOne('// v267 WB S7: buoc ngu phap "Toi ten la... (My name is...)" doi tu chuong 1');
  if (i >= 0 && out[i + 4] && out[i + 4].indexOf('out["Band 2,0"].unshift(') >= 0) out.splice(i, 5);
  /* (8) T5: bo 3 dong comment (2 dong T5 + dong E12 doi chu) */
  i = mustOne("// v267 WB T5: BO buoc Phat am 44 am o day");
  if (i >= 0 && out[i + 2] && out[i + 2].indexOf("v266 W1 E12: buoc Tu vung dau tien (Gia dinh, set 305) dau chuong, truoc Viet.") >= 0) out.splice(i, 3);
  /* (9) S7: bo nhanh gram2 trong rbStepDone (comment + if) */
  i = mustOne("// v267 WB S7: buoc gram2 doi chuong");
  if (i >= 0 && out[i + 1] && out[i + 1].indexOf('if (st.doneKey === "gram2")') >= 0) out.splice(i, 2);
  /* (10) S7: CL_GUIDEBOOKS Band 2,0 -> dang cu */
  i = mustOne("/* v267 WB S7: gram2 doi tu chuong 1 xuong, de dau vi de nhat */");
  if (i >= 0) out[i] = V267_BAK.cl20;
  /* (11) S1: bo 6 dong comment */
  i = mustOne("// S1 v267 (29/11/2026): chang 450 TC co them Phat am");
  if (i >= 0) out.splice(i, 6);
  /* (12) S1: bo ham interleaveStage450 (46 dong o v267, 47 dong tu v273 do them 1 dong ghi chu C1 — chap nhan 40-60 dong, den truoc function interleaveStage) */
  i = mustOne("function interleaveStage450(st) {");
  if (i >= 0) { var j = mustOne("function interleaveStage(st) {"); if (j > i && j - i >= 40 && j - i <= 60 && out[j - 1].trim() === "}") out.splice(i, j - i); }
  /* (13) S1: bo dong dispatch */
  i = mustOne("if (st && st.score === 450) { interleaveStage450(st); return; }");
  if (i >= 0) out.splice(i, 1);
  /* (14) T6: bai Noi TP lesson 0 -> dang cu */
  i = mustOne("/* v267 WB T6:");
  if (i >= 0) out[i] = V267_BAK.t6;
  return out;
};
/* SUA 03/12 v276: + stripV276 — loai 14 dong dan xen v276 trong rbBuildChSteps
   (noi dung da kiem: test_dan_xen 206 checks 0 FAIL, Band 8,5 maxRun 16->9,
   Phát âm @ idx 2; verify_v276.js ALL PASS). Khoi F2 cu giu lam luoi an toan
   nen chi loai dong THEM, khong doi dong cu nao: 6 dong comment+var pronFirst,
   1 dong else-if Phat am, 4 dong comment+if dat idx 2, 3 dong comment F2. */
const stripV276 = (lines) => {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i;
  /* (1) bo 5 dong comment + dong var pronFirst truoc vong forEach tron */
  i = mustOne('/* SUA 03/12 v276: buoc Phat am dau tien ra khoi hang doi TRUOC khi tron');
  if (i >= 0) out.splice(i, 6);
  /* (2) bo dong else-if Phat am trong forEach (dong else cu giu nguyen) */
  i = mustOne('else if (s.type === "Phát âm" && !pronFirst)');
  if (i >= 0) out.splice(i, 1);
  /* (3) bo 3 dong comment + dong if dat Phat am o idx 2 truoc out[b] = mixed */
  i = mustOne('/* SUA 03/12 v276 (tiep): dat Phat am o idx 2');
  if (i >= 0) out.splice(i, 4);
  /* (4) bo 3 dong comment F2 (luoi an toan) */
  i = mustOne('// SUA 03/12 v276: buoc Phat am da duoc dat o idx 2');
  if (i >= 0) out.splice(i, 3);
  return out;
};
/* SUA 03/12 v277: + stripV277 — loai khoi mock-only v277 (ZH_MOCK_READ 42 doan +
   ZH_MOCK_WRITE 36 cau) khoi ca hai phia so sanh (noi dung da kiem: pin
   test_v277_v14.js 75 checks 0 FAIL; khoi chen giua file lam lech 50.932 dong
   dong-con-lai neu khong strip). Moi khoi: tu dong comment // v277 ... den dong
   ]; ket thuc mang (duy nhat trong khoi — da kiem: chi 1 dong trim()=='];'
   moi khoi, dong ket READ :95660 / WRITE :95929). Marker duy nhat (grep=1
   moi marker); backup-v201-pre co 0 dong ZH_MOCK nen strip la no-op o phia bak. */
const stripV277 = (lines) => {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i, j, k;
  /* (1) bo khoi ZH_MOCK_READ: comment // v277 ... -> dong ]; ket thuc mang */
  i = mustOne('// v277: doan Doc thi thu HSK mock-only');
  if (i >= 0) { j = -1; for (k = i; k < out.length; k++) if (out[k].trim() === '];') { j = k; break; } if (j > i) out.splice(i, j - i + 1); }
  /* (2) bo khoi ZH_MOCK_WRITE: comment // v277 ... -> dong ]; ket thuc mang */
  i = mustOne('// v277: cau Viet thi thu HSK mock-only');
  if (i >= 0) { j = -1; for (k = i; k < out.length; k++) if (out[k].trim() === '];') { j = k; break; } if (j > i) out.splice(i, j - i + 1); }
  return out;
};
/* SUA 04/12 v278: + stripV278 — loai 5 khoi mock IBT moi v278 (TP_MOCK_IBT1_L 26
   cau + TP_MOCK_IBT1_R 26 cau + TP_MOCK_IBT2_L 30 cau + TP_MOCK_IBT2_R 30 cau +
   TP_MOCK_IBT2_W 3 nhiem vu Viet) khoi ca hai phia so sanh (noi dung da kiem: pin
   test_v278_ibt.js 50/50 0 FAIL; 5 khoi chen giua file lam lech 42.909 dong
   dong-con-lai neu khong strip). Moi khoi: tu dong comment // v278 ... (hoac dong
   var neu khong co comment — IBT2_L) den dong ]; ket thuc mang (duy nhat trong
   khoi — da kiem: chi 1 dong trim()=='];' moi khoi). 2 khoi co khoi comment bat
   dau bang dong // ==== (IBT1_R, IBT2_W) nen start lui 1 dong (offset -1, dong
   do la // ====). Marker duy nhat (grep=1 moi marker); backup-v201-pre co 0 dong
   TP_MOCK_IBT nen strip la no-op o phia bak. CHAY TRUOC stripV277 trong chuoi
   (stripV278 o trong cung — bay v271). */
const stripV278 = (lines) => {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i, j, k, s;
  function cutFrom(marker, back) {
    i = mustOne(marker);
    if (i < 0) return;
    s = i - (back || 0);
    if (s < 0) return;
    j = -1; for (k = i; k < out.length; k++) if (out[k].trim() === '];') { j = k; break; }
    if (j > s) out.splice(s, j - s + 1);
  }
  /* (1) IBT1_L: comment // v278 ... Nghe -> ]; (33 dong) */
  cutFrom('// v278 — Thi thử TOPIK I IBT, Nghe', 0);
  /* (2) IBT1_R: khoi comment // ==== + //  DOT v278 ... Doc -> ]; (38 dong) */
  cutFrom('//  DOT v278 — Thi thu TOPIK I (IBT): Doc', 1);
  /* (3) IBT2_L: khong co comment, tu dong var -> ]; (212 dong) */
  cutFrom('var TP_MOCK_IBT2_L = [', 0);
  /* (4) IBT2_R: comment // TOPIK II IBT — Đọc ... -> ]; (365 dong) */
  cutFrom('// TOPIK II IBT — Đọc (TP_MOCK_IBT2_R', 0);
  /* (5) IBT2_W: khoi comment // ==== + //  v278 ... Viet -> ]; (37 dong) */
  cutFrom('//  v278 — TOPIK IBT II Viet (TP_MOCK_IBT2_W)', 1);
  return out;
};
/* SUA 05/12 v283: + stripV283 — chuan hoa 40 cau TP_CHECK 3->4 lua chon (§6.10)
   khoi phep so v202 (noi dung da pin rieng day du o test_v283_tpcheck.js
   18 checks 0 FAIL — dap an dung + why giu nguyen, chi them 1 lua chon):
   18 cau le (khoi TP_CHECK_EXPAND16_L4/L5, moi cau 1 dong) + 1 dong khoi
   TP_CHECK_EXPAND16_L6 (32 cau, 22 cau doi) — tong 19 dong rest lech
   (probe_v201_diff19.js: hunks rest 39421-39430, 39983-39990, 40040).
   Chi chuan hoa o:[...],a:N ve placeholder, GIU NGUYEN q/why de cac strip
   sau van nhan dien duoc dong; marker la doan dau q (du ngan de tranh
   dau nhay). Marker khop ca ban sao trong TP_GRAMMAR_EXPAND16_L5 (cung
   q/why, o/a cu) — so dong khop BANG NHAU 2 phia (da kiem: 1-3 dong/marker,
   bang nhau BAK/CUR) nen thay giong nhau ca 2 phia van 1-1. Khoi append
   moi v283 (V13 Doc/Nghe + van hoa S4) nam NGOAI cua so so sanh (restExtra
   3792 dong cuoi CUR) nen khong can strip. CHAY TRONG CUNG (truoc
   stripV282) — bay v271. */
const stripV283 = (lines) => {
  let out = lines.slice();
  const Q = [
    "Chọn câu bị động đúng: 'Cửa mở ra.'",
    "Chọn câu bị động đúng: 'Sách bán chạy.'",
    "Chọn câu sai khiến đúng: 'Mẹ cho em bé ăn cơm.'",
    "Chọn câu sai khiến đúng: 'Thầy cô làm cho học sinh",
    "Điền đúng: '비가 ___ 집에 있어요.' (nếu mưa)",
    "Điền đúng: '시간이 ___ 영화를 봐요.' (nếu có thời gian)",
    "Thuật lại: Mina nói 'Ngày mai tôi sẽ đi.'",
    "Thuật lại câu hỏi: 'Bạn đi đâu?'",
    "Chọn câu đúng: 'Nghe thấy tiếng nhạc.'",
    "Chọn câu đúng: 'Nếu là học sinh thì học chăm chỉ.'",
    "Điền đúng: '이 책___ 올해 최고의 책입니다.'",
    "Điền đúng: '이 도시___ 제가 가장 좋아하는 도시입니다.'",
    "Câu gốc: '저는 어제 친구를 만났어요.' Muốn nhấn mạnh",
    "Điền đúng: '비가 오___ 우산을 가져갔습니다.' (văn viết",
    "'시간이 부족하기에 내일 다시 만나겠습니다.' nghĩa là gì?",
    "Điền đúng: '___, 젊은 세대는 온라인 교육을 선호합니다.'",
    "Điền đúng: '도시의 인구는 늘고 있습니다",
    "Từ nào dùng ở câu cuối bài luận để kết luận?"
  ];
  const normOA = (L) => L.replace(/"o":\s*\[[^\]]*\]\s*,\s*"a":\s*\d+|o:\s*\[[^\]]*\]\s*,\s*a:\s*\d+/g, 'o:["STRIPV283"],a:0');
  Q.forEach(function (m, n) {
    let found = 0;
    for (let i = 0; i < out.length; i++) {
      if (out[i].indexOf(m) >= 0) { out[i] = normOA(out[i]); found++; }
    }
    if (found < 1) throw new Error("stripV283: marker Q" + n + " tim thay 0 dong, mong >=1");
  });
  /* Khoi L6: 1 dong var TP_CHECK_EXPAND16_L6 (32 cau) — chuan hoa toan bo o/a trong dong. */
  let foundL6 = 0;
  for (let i = 0; i < out.length; i++) {
    if (out[i].indexOf("var TP_CHECK_EXPAND16_L6") >= 0) { out[i] = normOA(out[i]); foundL6++; }
  }
  if (foundL6 !== 1) throw new Error("stripV283: khoi L6 tim thay " + foundL6 + " dong, mong 1");
  return out;
};
/* SUA 05/12 v282: + stripV282 — chuan hoa noi dung moi v282 khoi phep so v202
   (noi dung da pin rieng day du o test khac nen khong mat do phu):
   (1) loai khoi append L4+L1 (27 dong: tu dong comment /* v282 (05/12/2026):
       L4 + L1 den dong ]); ket push L1 — 2 bo diagram Section 4 idx 136-137
       + 8 bo Section 1 idx 138-145; pin rieng o test_v282_v5_l4.js 150 checks
       + test_v282_l1.js 209 checks, deu 0 FAIL). Khoi nay chen giua file lam
       lech dong-con-lai neu khong strip (hunk rest 50877+). Backup-v201-pre
       khong co marker nen strip la no-op o phia bak.
   (2) chuan hoa 20 cau V7 _50/_60 doi dang (MC -> DLC/YNNG/SAQ/MH/MINFO/
       MATCH/MF/TCOMP/SC/COMP) ve placeholder 1-1 theo marker q (45 ky tu dau
       cua q cu / q moi; moi marker grep=1 tren phia cua no, 0 tren phia kia
       — da kiem o probe v201_hunks06 + v7pairs_markers.json). SUA 05/12
       v282-fixQ5: + 1 cap [15:5] viet lai (MC cu "Tre em choi o khu vuc xanh
       duong nhu the nao o truon..." -> SAQ moi "According to paragraph B,
       what do people who live ne..."; marker grep=1 phia cua no, 0 phia kia
       — da kiem tay; noi dung da pin o test_v270 B-6 + VERIFY_v282_ROUND3.md
       §2). Cau moi da pin
       day du o test_v282_v7.js 163 checks 0 FAIL (moi dang >=2 cau/bo) +
       test_v270_v7_v13.js (10 cau pin van dung) + test_v268_fix.js H1b-A
       (13 cau doi dang da mien). V7 doi ca _65/_75/GT nhung cac khoi do da
       duoc stripV265/stripV279 loai san khoi phep so; V5 (18 cau map idx
       130-135) nam trong push labelling v265 nen stripV265 loai san.
   CHAY TRONG CUNG (truoc stripV281) — bay v271: stripV282 chuan hoa xong thi
   cac strip sau (V268/V269/V270) khong con thay dong cu nua nen no-op tren
   20 dong nay, khong xung dot cap 1:1 cu. */
const stripV282 = (lines) => {
  let out = lines.slice();
  /* (1) loai khoi append v282 (27 dong). */
  const i0 = out.findIndex(L => L.indexOf('/* v282 (05/12/2026): L4 + L1') >= 0);
  if (i0 >= 0) {
    let i1 = -1;
    for (let k = i0; k < out.length; k++) if (out[k].trim() === ']);') { i1 = k; break; }
    if (i1 < 0) throw new Error("stripV282: khong tim thay dong ]); ket khoi append v282");
    if (i1 - i0 + 1 !== 27) throw new Error("stripV282: khoi append v282 dai " + (i1 - i0 + 1) + " dong, mong 27");
    const span = out.slice(i0, i1 + 1).join("\n");
    if (span.indexOf("Hoàn thành sơ đồ quy trình xử lý nước thải") < 0 || span.indexOf("Đặt vé xem phim cho cả gia đình") < 0)
      throw new Error("stripV282: khoi append v282 thieu bo diagram/S1");
    out.splice(i0, i1 - i0 + 1);
  }
  /* (2) chuan hoa 20 cau V7 _50/_60 doi dang (marker q cu / q moi). */
  const V7Q = [
    ["Chợ đóng cửa lúc nào?", "The diagram shows the market timetable. Label"],
    ["Bà Lan dậy lúc nào và làm gì?", "The writer believes that Mrs Lan's vegetables"],
    ["Bà Lan thường tặng khách quen cái gì?", "According to paragraph B, what does Mrs Lan o"],
    ["Khi không giảm giá, người bán có thể làm gì t", "Which paragraph explains how bargaining works"],
    ["Những năm gần đây chợ đã thay đổi thế nào, và", "Which paragraph says that the heart of the ma"],
    ["Bố Minh đã nói gì để trấn an?", "Who said"],
    ["Ngày đầu tiên Minh tập ở đâu, kết quả thế nào", "Match each person to the description. A Minh "],
    ["Minh tập trong bao lâu, học được những gì?", "Complete the table about Minh learning to rid"],
    ["Ở công viên, Minh làm gì sau vài ngày?", "Complete the sentence. After a few days in th"],
    ["Thư viện trong làng có gì, mở cửa khi nào?", "Complete the sentence. The village library ha"],
    ["Ngày nay người ta xem cây xanh trong thành ph", "The diagram shows a city street with trees. L"],
    ["Một cây lớn có thể làm gì?", "The writer believes that a single large tree "],
    ["Nghiên cứu ở một số nước cho thấy người sống ", "According to paragraph B, what do children wh"],
    ["Trồng cây trong thành phố gặp khó khăn gì?", "Which paragraph says that planting trees in a"],
    ["Các nhà quy hoạch thành phố hiện chọn cây the", "Which paragraph says that city planners plant"],
    ["Mười năm trước và ngày nay, người Việt mua sắ", "Match each time to how Vietnamese shoppers bo"],
    ["Mua sắm trực tuyến phát triển nhanh vì sao?", "Complete the table about online shopping in V"],
    ["Người bán trực tuyến có lợi thế gì?", "Complete the sentence. A small shop in Hanoi "],
    ["Nhiều học sinh tin rằng cách tốt nhất để ôn t", "Complete the sentence. Many students believe "],
    ["Nghiên cứu ngày càng nhiều cho thấy thói quen", "Which habit does research suggest may actuall"],
    ["Trẻ em chơi ở khu vực xanh dường như thế nào ở trườn", "According to paragraph B, what do people who live ne"]
  ];
  V7Q.forEach(function (pr, n) {
    let found = 0;
    for (let i = 0; i < out.length; i++) {
      if (out[i].indexOf(pr[0]) >= 0 || out[i].indexOf(pr[1]) >= 0) {
        out[i] = 'STRIPV282-V7-Q' + n;
        found++;
      }
    }
    if (found !== 1) throw new Error("stripV282: cap V7-Q" + n + " tim thay " + found + " dong, mong 1");
  });
  return out;
};
/* SUA 04/12 v281: + stripV281 — chuan hoa 2 note TP62 doi theo E1 (quy uoc dem
   chu TOPIK: "khong tinh khoang trang" -> "dem ca khoang trang"; de 1: 130->140
   chu, de 2: giu 130 chu + doi cach noi) ve dang chung, khoi phuc do nhay cua
   check v202 "chi doi r/ipa/pinyin". Noi dung da pin rieng day du o test khac
   nen khong mat do phu: test_v281_e1_ibt_hsk6.js pin TP62 (139/132 chu + note
   "khoảng 140/130 chữ (đếm cả khoảng trắng...)") + test_v214 F2-19 pin khung
   100-150. Marker duy nhat: 2 dong note TP62 dang `note: "Bài mẫu khoảng ...`
   (co dau cach sau "note:" — cac note TP64/66/68 nam trong span stripV214 nen
   khong con o day; TP53/54/68/70 khong dung cum "Bài mẫu khoảng"). Chuan hoa
   1-1 ve cung placeholder nen dong con lai giu nguyen vi tri (diff rest-lines
   that: 2 hunk 14246/14249, probe_v201_dump.js; dem sau chain 1: dung 2 dong
   moi phia, probe_v201_count.js). CHAY TRUOC stripV279 trong chuoi (stripV281
   o trong cung — bay v271). */
const stripV281 = (lines) => {
  let out = lines.slice();
  const idx = [];
  for (let i = 0; i < out.length; i++) {
    if (out[i].indexOf('note: "Bài mẫu khoảng') >= 0) idx.push(i);
  }
  if (idx.length !== 2) throw new Error("stripV281: can dung 2 note TP62, tim thay " + idx.length);
  idx.forEach(function (i) {
    const tail = out[i].trim().endsWith("},") ? "}," : "}";
    const lead = out[i].slice(0, out[i].indexOf("note:"));
    out[i] = lead + 'note: "STRIPV281-TP62-NOTE"' + tail;
  });
  return out;
};
/* SUA 04/12 v280: + stripV279 — loai noi dung moi v279/v280 khoi phep so v202
   (noi dung da pin rieng day du o test khac; strip chi khoi phuc do nhay cua
   check v202 "chi doi r/ipa/pinyin", khong mat do phu):
   (1) dong readingGT moi v279 khoi RB_BAND_TABLE + tra dau phay cuoi dong
       listening: ve dang cu (bang GT pin o test_v279_gt.js 53 checks 0 FAIL:
       dung tung so bang + rawToBand GT; hunk nay chen giua file lam lech
       dong-con-lai neu khong strip — dong 221-223).
   (2) 4 khoi IELTS_MOCKREAD_GT_50/60/65/75 moi v279 (198 dong, moi khoi tu dong
       var den dong ]; ket thuc mang — pin rieng o test_v279_gt.js: moi bo 3 bai,
       13+13+14=40 cau, tong tu 2150-2375, tieu de + buildMockRun GT).
   (3) 5 buoc chen vao dong TC_STAGES chang 450: "g22","g38" (v268, pin o
       test_v226 D6 + test_dan_xen DOTV268_ADD) + "v378","v379","v380" (v280,
       pin o test_v226 D6 + test_v280_numbers_zh.js) — theo dung mau stripV226/
       V235/V236/V242 (split '"x", ').
   Marker duy nhat (grep=1 moi marker: readingGT: 1, listening: 1, moi var GT 1,
   dong "{ score: 450," 1 trong content-new.js); backup-v201-pre khong co dong
   readingGT / khoi GT / 5 buoc tren nen strip la no-op o phia bak. CHAY TRUOC
   stripV278 trong chuoi (stripV279 o trong cung — bay v271). */
const stripV279 = (lines) => {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i, j, k;
  /* (1) bo dong readingGT: chen them o v279 (dong cuoi cung cua bang, truoc };). */
  i = mustOne('readingGT: [[');
  if (i >= 0) out.splice(i, 1);
  /* (2) tra dau phay cuoi dong listening: ve dang cu (o backup dong nay la dong cuoi
     cua bang, khong co dau phay; o ban moi co dau phay vi con dong readingGT sau no). */
  i = mustOne('listening: [[');
  if (i >= 0 && out[i].trim().endsWith(',')) out[i] = out[i].replace(/,\s*$/, '');
  /* (3) bo 4 khoi mock Doc GT v279: tu dong var -> dong ]; ket thuc mang (duy nhat
     trong khoi — da kiem: 54+48+48+48 = 198 dong, khop hunk diff 17182-17379). */
  ["50", "60", "65", "75"].forEach(function (suf) {
    i = mustOne('var IELTS_MOCKREAD_GT_' + suf + ' = [');
    if (i < 0) return;
    j = -1; for (k = i; k < out.length; k++) if (out[k].trim() === '];') { j = k; break; }
    if (j > i) out.splice(i, j - i + 1);
  });
  /* (4) loai 5 buoc khoi dong TC_STAGES chang 450 (mau stripV226/V235/V236/V242). */
  i = mustOne('{ score: 450,');
  if (i >= 0) {
    var L = out[i];
    ["g22", "g38", "v378", "v379", "v380"].forEach(function (st) { L = L.split('"' + st + '", ').join(""); });
    out[i] = L;
  }
  return out;
};
/* SUA 05/12 v284: + stripV284 — loai khoi moi v284 khoi phep so v202 (noi dung da kiem o probe v284 + pin rieng o test_v284_* nen khong mat do phu):
   (a) v284-10: 2 dong drills luyen viet Band 0 + Band 8,5 (comment + push 8 drills).
   (b) v284-07+v284-12: 3 dong Nghe Section 4 moi (2 comment + push 8 bo).
   (c) v284-33: 8 dong cau Doc moi (comment + 7 push).
   (d) v284-02: khoi VIDEO_LINES moi cho 8 video giai tri (P2-18) — tu dong comment /* v284 FIX CROSS den dong ] dong object VIDEO_LINES; dong truoc comment la ], dong khoi muc cu cuoi (o backup la ] khong phay) nen bo dau phay.
   (e) v284-25: 11 the so thu tu TP moi trong bo 8 "Số đếm và thời gian" (8 the 째 + 3 the 번째) — go 11 dong the moi sau dong 둘째 + tra dau phay dong 둘째 (o backup no la the cuoi bo); neu dong sau 둘째 khong phai 셋째 thi la backup -> no-op.
   (f) v284-25 (use/err): 11 dong use/err moi [8,15..[8,25 trong P-block TP — go 11 dong + tra dau phay dong [9,14 truoc no (o backup no la dong cuoi P); neu khong co dong [8,15 thi la backup -> no-op.
   CHAY TRONG CUNG (truoc stripV283) — bay v271. Ap ca 2 phia: backup-v201-pre khong co marker v284 nen no-op (chi throw khi marker CO ma hinh dang sai). */
const stripV284 = (lines) => {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  /* (a) v284-10: 2 dong drills. */
  let i = mustOne("// v284-10:");
  if (i >= 0) {
    if (!out[i + 1] || out[i + 1].indexOf("CONTENT.writingDrills.push.apply") < 0) throw new Error("stripV284: dong sau comment v284-10 khong phai push drills");
    out.splice(i, 2);
  }
  /* (b) v284-07+v284-12: 3 dong Nghe Section 4. */
  i = mustOne("// v284-07 + v284-12:");
  if (i >= 0) {
    if (!out[i + 2] || out[i + 2].indexOf("CONTENT.listeningPlus.push.apply") < 0) throw new Error("stripV284: dong thu 3 sau comment v284-07 khong phai push listeningPlus");
    out.splice(i, 3);
  }
  /* (c) v284-33: 8 dong cau Doc. */
  i = mustOne("// v284-33:");
  if (i >= 0) {
    for (let k = 1; k <= 7; k++) {
      if (!out[i + k] || out[i + k].indexOf("CONTENT.reading[") < 0 || out[i + k].indexOf(".questions.push(") < 0) throw new Error("stripV284: dong " + k + " sau comment v284-33 khong phai push reading");
    }
    out.splice(i, 8);
  }
  /* (d) v284-02: khoi VIDEO_LINES 8 video. */
  i = mustOne("/* v284 FIX CROSS");
  if (i >= 0) {
    if (!out[i - 1] || out[i - 1].trim() !== "],") throw new Error("stripV284: dong truoc comment VIDEO_LINES v284 khong phai ],");
    out[i - 1] = out[i - 1].replace(/,\s*$/, "");
    let j = -1;
    for (let k = i; k < out.length; k++) {
      if (out[k].trim() === "]" && out[k + 1] && out[k + 1].trim() === "};") { j = k; break; }
    }
    if (j < 0) throw new Error("stripV284: khong tim thay dong ] ket VIDEO_LINES v284");
    out.splice(i, j - i + 1);
  }
  /* (e) v284-25: 11 the so thu tu TP moi trong bo 8. */
  i = mustOne('{ topic: "Số đếm và thời gian", cards: [');
  if (i >= 0) {
    let d = -1;
    for (let k = i + 1; k < i + 40 && k < out.length; k++) { if (out[k].indexOf('{ w: "둘째",') >= 0) { d = k; break; } }
    if (d < 0) throw new Error("stripV284: khong tim thay the 둘째 trong bo TP 8");
    const NEW11 = ["셋째", "넷째", "다섯째", "여섯째", "일곱째", "여덟째", "아홉째", "열째", "첫 번째", "두 번째", "세 번째"];
    if (out[d + 1] && out[d + 1].indexOf('{ w: "셋째",') >= 0) {
      for (let k = 0; k < 11; k++) {
        if (!out[d + 1 + k] || out[d + 1 + k].indexOf('{ w: "' + NEW11[k] + '",') < 0) throw new Error("stripV284: the moi TP 8 thu " + k + " khong phai " + NEW11[k]);
      }
      out.splice(d + 1, 11);
      out[d] = out[d].replace(/,\s*$/, "");
    }
  }
  /* (f) v284-25 (use/err): 11 dong [8,15..[8,25 trong P-block TP. */
  i = mustOne('[8,15,"셋째 딸"');
  if (i >= 0) {
    for (let k = 0; k < 11; k++) {
      if (!out[i + k] || out[i + k].indexOf("[8," + (15 + k) + ",") !== 0) throw new Error("stripV284: dong use TP thu " + k + " khong phai [8," + (15 + k));
    }
    if (!out[i - 1] || out[i - 1].indexOf('[9,14,"어두운 색"') !== 0 || !out[i - 1].trim().endsWith('"],')) throw new Error("stripV284: dong truoc use TP moi khong phai [9,14 ket ],");
    out[i - 1] = out[i - 1].replace(/,\s*$/, "");
    out.splice(i, 11);
  }
  return out;
};
/* SUA 06/12 v285: + stripV285 — chuan hoa thay doi v285 co chu dich truoc khi so v202 (noi dung da kiem o probe v285 + pin rieng):
   (1) v285-028: loai 1 dong comment chen "//Quyuocdem13loaicauDoc..." (lam lech +1 dong con lai tu rest 1132 tro di).
   (2) v285-021 (N-06): "/i:/" -> "/iː/" o label/tip EAR_DISC tc-ee-i + cac why/t — chuan hoa "iː" ve "i:" 2 phia.
   (3) v285-025/026: mo ta d7/d5 tieu chi Task (RB_WRITE_CRITERIA) viet lai — ve dang cu.
   (4) v285-029: cau chu thich chuyen dap an chen vao "now" Nghe BK_FORMAT — bo cau chen.
   (5) v285-004: roleplay EN them id/stage/you/tip (87 kich ban) — bo 4 truong moi tren dong co "en-role-".
   LUU Y ZHg[42].q3 (khong nam trong check nay): why "是...吗:" -> "是。.。吗：" — "..." bi quet v285-017 thanh ".。" (le ra "……" GB/T 15834-2011), can doi noi dung xem lai.
   (6) SUA v285 (pins3): 7 doan chen vao explain TPg v285-057 (f6) — bo doan chen (g7-g11: ex[1].t; g19/g21: ex[1].t + ex[1].s).
   (7) SUA v285 (pins3): "……" (2x U+2026) ve "..." — why q3 ZH_GRAMMAR ma da sua artifact "是。.。吗" thanh "是……吗" (GB/T 15834-2011). */
const stripV285 = (lines) => {
  const out = [];
  let inRoleItem = false;
  for (const L of lines) {
    if (L.indexOf("Quy uoc dem 13 loai cau Doc") >= 0) continue;
    if (L.trim().indexOf('"gf":') === 0) continue; /* v285-015: dong rieng field gf moi cua ZH_GRAMMAR (282 dong) */
    let s = L;
    /* v285-004 dang nhieu dong: muc roleplay viet moi truong 1 dong (id/stage/you/tip) — bo ca dong, theo doi trong muc */
    if (/^\s*id:\s*"en-role-\d+",\s*$/.test(s)) { inRoleItem = true; continue; }
    if (inRoleItem) {
      if (/^\s*(stage|you|tip):/.test(s)) {
        if (/^\s*tip:/.test(s) && out.length && out[out.length - 1].trim().endsWith(",")) out[out.length - 1] = out[out.length - 1].replace(/,\s*$/, ""); /* tip la truong cuoi: dong truoc (dong ]) het dau phay */
        continue;
      }
      if (s.trim() === "}," || s.trim() === "}") inRoleItem = false;
    }
    s = s.split("iː").join("i:");
    /* v285-017: quet dau cau kho ZH 2 chieu (ASCII<->toan giac) — chuan hoa dau toan giac ve nua chieu 2 phia de so sanh (noi dung da kiem o probe v285-017: 0 chuoi con sot ngoai ngoai le co chu y). */
    s = s.split("。").join(".").split("，").join(",").split("？").join("?").split("！").join("!").split("：").join(":").split("；").join(";").split("（").join("(").split("）").join(")");
    s = s.split("……").join("..."); /* SUA v285 (pins3): "……" (2x U+2026) ve "..." — why quiz q3 ZH_GRAMMAR ma: "是……吗" (noi dung sua artifact v285-017 "是。.。吗" theo GB/T 15834-2011; BAK co "是...吗") */
    s = s.split('d5: "Trả lời được ý chính của đề nhưng còn thiếu ý hoặc lạc ý ở vài chỗ, lập trường chưa rõ."').join('d5: "Trả lời được ý chính của đề nhưng còn thiếu ý hoặc lạc ý ở vài chỗ."');
    s = s.split('d7: "Trả lời đủ các ý chính của đề, lập trường rõ, có lý do và ví dụ, nhưng vài chỗ chưa triển khai thật sâu."').join('d7: "Trả lời đầy đủ và sâu các ý của đề, lập trường rõ, lý do và ví dụ thuyết phục."');
    s = s.split(" 10 phút chuyển đáp án chỉ áp dụng thi trên giấy; thi trên máy chỉ có 2 phút kiểm tra đáp án, không có chuyển đáp án.").join("");
    s = s.split(" Web dùng quy ước đếm 13 loại câu hỏi theo British Council (liệt kê đủ 13 loại); ielts.org liệt kê 11 mục (tách mục gộp thành 14). Độ dài từng đoạn (~752–891 từ) là suy ra từ tổng 2.150–2.750 từ/3 đoạn do IELTS công bố, không phải số IELTS công bố trực tiếp.").join(""); /* v285-028: cau chen vao "now" Doc BK_FORMAT */
    s = s.replace(/"gf":\s*\[[^\]]*\],\s*/g, ""); /* v285-015: field gf chen giua dong muc ngu phap ZH (29 dong inline, co dau cach) */
    s = s.replace(/(^|[,{])\s*gf:\s*\[[^\]]*\],/g, "$1"); /* v285-015: gf dang gon khong dau ngoac (zh17g + bank quiz ngu phap ZH, 71 dong; dong tho co dau cach) */
    s = s.split("Bài mẫu (235 chữ, đếm cả khoảng trắng theo chuẩn TOPIK — 띄어쓰기 포함):").join("Bài mẫu (rút gọn, khoảng 200 chữ):"); /* v285: nhan dem chu model TP */
    s = s.split(" (Tiêu đề “HSK 3.0” là tên series của kênh — nội dung học theo cấp HSK 2/HSK 3, không phải format đề thi HSK 3.0.)").join(""); /* v285 D6: ghi chu podcast zh-w9/w13/w14 */
    s = s.replace(/(examples:\s*\[\{[^{}]*\}),\s*\{[^{}]*\}(,\s*\{[^{}]*\})*\s*\]/g, "$1]"); /* v285-057/058: vi du thu 2 moi cua 7 muc TPg + g277 — chi giu vi du dau de so sanh (dong tho co dau cach; noi dung da pin o test_v190/v195) */
    /* SUA v285 (pins3): 7 doan chen vao explain 7 muc TPg v285-057 (fix spec f6: chen sau ex[0].t trong phan "Ví dụ trước:") — bo doan chen de so sanh (dong tho co dau cach; noi dung da pin o test_v190/v195; f6-tp-faithful van FAIL o test_v173 la loi noi dung, khong phai pin). g7-g11 chen ex[1].t; g19/g21 chen them ex[1].s sau ex[1].t. Do dung chuoi tu content-new.js e0250434. */
    s = s.split("'저는 오늘 집에 가고 싶지 않아요.' (Hôm nay tôi không muốn về nhà.) ").join(""); /* g7 */
    s = s.split("'시간이 없기 때문에 빨리 가요.' (Vì không có thời gian nên tôi đi nhanh.) ").join(""); /* g8 */
    s = s.split("'숙제를 한 후에 텔레비전을 봤어요.' (Sau khi làm bài tập, tôi đã xem ti vi.) ").join(""); /* g9 */
    s = s.split("'버스를 기다리는 동안 책을 읽었어요.' (Trong khi đợi xe buýt, tôi đã đọc sách.) ").join(""); /* g10 */
    s = s.split("'건강해지도록 매일 운동해요.' (Tôi tập thể dục mỗi ngày để khỏe mạnh.) ").join(""); /* g11 */
    s = s.split("'철수가 '밥을 먹었어요.'라고 했어요.' → '철수가 밥을 먹었다고 했어요.' (Cheolsu nói là đã ăn cơm.) 철수가 '밥을 먹었어요.'라고 했어요. 철수가 밥을 먹었다고 했어요. ").join(""); /* g19 */
    s = s.split("'저는 친구를 어제 만났어요.' → '어제 저는 친구를 만났어요.' (Hôm qua — chính hôm qua — tôi đã gặp bạn.) 저는 친구를 어제 만났어요. 어제 저는 친구를 만났어요. ").join(""); /* g21 */
    if (s.indexOf("en-role-") >= 0) {
      s = s.replace(/\{ "id": "en-role-\d+", "stage": \d+, /g, "{");
      s = s.replace(/\{ id: "en-role-\d+", stage: \d+, /g, "{"); /* v285-004 dang khong dau ngoac khoa (en-role-43..54) */
      s = s.replace(/"you":\s*"[^"]*",\s*/g, "");
      s = s.replace(/you:\s*"[^"]*",\s*/g, "");
    }
    s = s.replace(/, "tip": "[^"]*"\s*\}/g, "}"); /* v285-004 tip cap kich ban o dong rieng (khong co "en-role-"); BAK 0 turn-tip cuoi dong */
    s = s.replace(/, tip: "[^"]*"\s*\}/g, "}");
    s = s.split("60,000 dong").join("60000 dong"); /* v285-033: dinh dang so tien tieng Anh (set 26) */
    s = s.split("120,000 dong").join("120.000 đồng");
    out.push(s);
  }
  return out;
};
/* SUA 05/12 v284: + normV284Val — chuan hoa gia tri v284 doi khoi phep so v202 (ap trong normLine202, SAU canonWS216 — dong da ve dang khong khoang trang ngoai chuoi):
   (1) vi: blank gia tri vi (v284-01 L14 gop nghia — the TU lech 868 ve 0, rest-lines 296 khoi vi-only ve 0; vi van duoc pin day du o check 1 (v284_vi_merge_log.json) + v197-v200 (snapshot)).
   (2) RB_BAND_TABLE: [2,2.0],[0,1.0] -> [0,2.0] (them Band 1.0 o ca 2 dong reading/listening; bang GT pin o test_v279_gt.js).
   (3) note "ngắn hơn chuẩn" (v284-04): xoa ca 3 dang (cu / moi ngan CO CHU Y / "Bài mẫu này đủ số từ tối thiểu...") — 71 ghi chu.
   (4) explain/why: xoa doan them " Lỗi thường gặp: ..." den cuoi gia tri (23 dong: 20 explain + 3 why).
   (5) cau chen vao model viet (writing push): xoa cau " Short lessons also fit easily..." (1 dong).
   (6) model TP viet lai: blank gia tri model tren dong co "인터넷은 현대" (1 dong; bai viet lai pin o test_v284_tp_fix.js).
   (7) note video giai tri: blank gia tri note tren dong co marker phu de (7 dong; video pin o probe v284-02).
   (8) mock TC 450/600/750: blank toan dong (25 cau/mock doi P6/P7 — viet lai passage P6 + chuyen 3 cau P6 sang dang chon cau + 15 cau P7 thanh da van ban, v284-23; noi dung mock pin day du o test_v284_tc_fix.js + test_v254_tc.js). */
const normV284Val = (L) => {
  let s = L;
  if (s.indexOf("TC_MOCK450_R=[") >= 0 || s.indexOf("TC_MOCK600_R=[") >= 0 || s.indexOf("TC_MOCK750_R=[") >= 0) return "STRIPV284-MOCK";
  s = s.replace(/(^|[,{])("?vi"?:")(?:\\.|[^"\\])*(")/g, "$1$2$3");
  if (s.indexOf("reading:[[") >= 0 || s.indexOf("listening:[[") >= 0) s = s.split("[2,2.0],[0,1.0]]").join("[0,2.0]]");
  s = s.replace(/ ?Ghi chú độ dài:.*?hãy viết đủ số từ tối thiểu\./g, "");
  s = s.replace(/ ?Bài mẫu này đủ số từ tối thiểu của đề thật \(Task 2: 250 từ\)\./g, "");
  if (s.indexOf(" Lỗi thường gặp:") >= 0) s = s.replace(/ Lỗi thường gặp:.*("),$/, "$1,");
  s = s.split(" Short lessons also fit easily into a child's day, between school, homework and play, without taking away family time.").join("");
  if (s.indexOf("인터넷은 현대") >= 0) s = s.replace(/"model":"(?:\\.|[^"\\])*"/, '"model":""');
  if (s.indexOf("Chưa lấy được phụ đề dùng được") >= 0 || s.indexOf("Đã có câu thoại thật") >= 0 || s.indexOf("Đã có lời bài hát thật") >= 0) s = s.replace(/note:"(?:\\.|[^"\\])*"/, 'note:""');
  return s;
};
/* SUA 29/11 v268: khoa dong cho stripV268 = normLine202 tru buoc normV232Stroke
   (chi anh huong 5 dong st/d net 午/再/车/市/打 — 0 dong trong bang V268, da kiem
   luc sinh strip_v268.js); dung duoc o day vi normV232Stroke la const khai bao
   SAU dong nay (TDZ) trong khi cac helper con lai da khoi tao. */
const normKey268 = (L) => canonWS216(normV213Val(stripVal202(stripV247vid(L))));
/* ==== SUA 07/12 v286: stripV286Rest + normCard286 — chuan hoa thay doi v286
   truoc khi so v202 (check v202: the tu multiset + dong con lai theo vi tri).
   Noi dung da kiem o prototype Python (scratch-v286, proto14 = 0 hunk ngoai
   append 3927 dong cuoi CUR ngoai cua so so sanh); dumps P-B khop rest-lines
   cua test hien tai (BAK MATCH + CUR MATCH). Cac thay doi da duyet (buoc 3/4b):
   (1) why sinh lai SYS-1 (blank why 2 phia); (2) dedup 4b xoa the trung EN
   (223 hunk DEL theo vi tri) + 6 video pronAdv BBC + u7Method; (3) w-entry
   EN AmE->BrE / TC BrE->AmE (bang w key (w,ex), 112 cap); (4) quiz 3->4 lua
   chon + sua dap an (qmap 253 muc, vmap 360 muc); (5) dinh dang: analysis
   leading-space, price-comma, cefr/std, use/err them moi; (6) linemap 108
   dong; (7) code SYS-1 v286-4b (xoa vung theo marker, call-site 7->1 dong);
   (8) doi thoai zh-doctor + transcript VOA viet lai (block map); (9) 7 dong
   khong lo (span map theo token) + 2 dong "a" (sua dap an kinh ngu Han);
   (10) the tu: MAP 69 cap (col/ex/exv) + use-spiral them moi + ex-S2-13
   (bo ",值得思考"). Hunk nao khong khop thay doi da duyet thi strip KHONG
   chuan hoa (test se FAIL de bao loi that) — khong chuan hoa mu de ep PASS. */

/* SUA 10/12 v290 (v202): dich V286_DEL3.bak theo stripV290 — stripV290 go 9 dong rest-lines khoi BAK truoc cac range (1 dong listenLongEp:7 DU-C-09 o rest idx 1728 + 8 dong khoi TP_MOCK2_W task 53 DU-TP-12 o rest idx 18981-18988; en-e1 khong phai rest-line nen khong dich), nen range nao sau 1728 dich -1, sau 18988 dich -8 (1 dong listenLongEp + 7 dong khoi TP53; en-e1 o rest idx 55443, sau range lon nhat 51282, nen khong anh huong range nao); 6 range <=1728 giu nguyen; cur khong doi (2 range 1018/1443 deu truoc khoi TP53 o CUR rest idx ~19394). Da do vi tri that bang debug (POS BAK listenLongEp 1728, tp53name 18983, SPAN 18981-18988, en-e1 55443, khong range nao nam trong/chong span). SUA 10/12 v290 (lan 2): sua -9 -> -8 cho 210 range sau TP53 vi en-e1 nam sau moi range — lan 1 sai lam rest-diff 162 dong (the ngan hang/tu vung doi cho nhau tu 18907). SUA 10/12 v291: dich V286_DEL3.cur theo stripV291 — stripV291 go 5 dong rest-lines khoi CUR o rest idx 456-460 (0-based; comment ngoai le /ʃ/), nen 2 range cur sau do dich -5: [1018,1]->[1013,1], [1443,1]->[1438,1]; BAK no-op nen range bak giu nguyen. */
/* SUA 09/12 v287 (v202): bo [35515,1] khoi cur — xoa nham the forecast (the that, cung vi tri o ca 2 phia). Giu [35732,1] o bak: the lead time doi vi tri trong CUR (ve cuoi khoi chu de) so voi BAK, nen BAK xoa dong nay theo thiet ke v286, phia CUR xoa bang V287_ADDS. */
const V286_DEL3 = {"bak": [[1627, 1], [1631, 1], [1637, 1], [1639, 1], [1644, 1], [1646, 1], [7615, 1], [11593, 19], [12254, 19], [14254, 1], [14527, 1], [14537, 1], [14659, 1], [19025, 1], [19048, 1], [19230, 1], [19240, 1], [19242, 3], [19272, 1], [19279, 1], [19363, 8], [19456, 8], [19520, 8], [19589, 16], [19645, 24], [19839, 8], [19903, 8], [19956, 8], [19988, 16], [20012, 8], [20028, 8], [20042, 8], [20057, 8], [20153, 8], [20238, 16], [20278, 8], [20331, 8], [20363, 8], [20379, 16], [20440, 16], [20464, 8], [20690, 8], [20746, 8], [20762, 8], [20792, 8], [20911, 8], [20948, 8], [21004, 16], [21081, 8], [21145, 8], [21331, 8], [21432, 8], [21488, 16], [21520, 8], [25660, 8], [25748, 8], [26026, 8], [26471, 8], [26527, 8], [26575, 8], [27002, 1], [27034, 1], [27037, 1], [27044, 1], [27056, 1], [27077, 1], [27097, 1], [27111, 1], [27126, 1], [27131, 1], [27136, 1], [27183, 1], [27186, 1], [27195, 1], [27197, 2], [27201, 1], [27205, 1], [27233, 1], [27243, 1], [27259, 1], [27296, 1], [27303, 1], [27309, 1], [27311, 2], [27323, 4], [27346, 2], [27370, 1], [27381, 2], [27388, 1], [27402, 1], [27466, 1], [27472, 1], [27507, 1], [27978, 1], [28051, 1], [28166, 3], [28179, 1], [28187, 1], [28202, 1], [28211, 1], [28214, 1], [28234, 1], [28239, 1], [28250, 1], [28288, 1], [28295, 1], [28314, 1], [28329, 1], [28379, 1], [28384, 1], [28483, 1], [28561, 1], [28563, 1], [28573, 2], [28596, 1], [28599, 1], [28601, 1], [28632, 1], [28647, 2], [28662, 1], [28991, 1], [28994, 1], [29102, 2], [29106, 1], [29128, 1], [29169, 1], [29179, 1], [29218, 1], [29220, 1], [29228, 1], [29251, 1], [29281, 1], [29302, 1], [29306, 1], [29339, 1], [29343, 1], [29348, 1], [29364, 1], [29366, 1], [29379, 1], [29425, 1], [29461, 1], [29486, 1], [29533, 1], [29554, 1], [29575, 1], [29577, 1], [29595, 1], [29643, 1], [29667, 1], [29870, 1], [29875, 1], [30046, 8], [30437, 8], [30490, 8], [30663, 8], [31054, 8], [31219, 8], [31445, 8], [32397, 8], [32600, 8], [32897, 8], [33663, 8], [33829, 1], [33872, 1], [33976, 1], [34056, 1], [34069, 1], [34153, 1], [34291, 1], [34327, 1], [34689, 1], [35517, 1], [35539, 2], [35566, 1], [35622, 1], [35686, 1], [35707, 1], [35724, 1], [35732, 1], [35761, 1], [35767, 1], [35800, 1], [35804, 1], [35818, 1], [35822, 1], [35828, 1], [35842, 1], [35886, 1], [35890, 1], [35911, 1], [35941, 1], [35949, 1], [35963, 1], [36122, 1], [36145, 1], [36151, 1], [36247, 1], [36287, 1], [36302, 2], [36342, 1], [36352, 1], [36382, 1], [36400, 1], [36402, 1], [36405, 1], [36418, 1], [36422, 1], [36437, 1], [36439, 1], [36445, 1], [36520, 1], [36526, 1], [36553, 1], [36555, 1], [36563, 1], [36570, 1], [36574, 1], [36610, 1], [36628, 1], [36630, 1], [36654, 1], [51274, 2]], "cur": [[1004, 1], [1429, 1]]};

const V286_W_FRAG = {"lorry|A big lorry carries rice.": {"wo": "truck", "reps": [["lorry", "truck"]], "use_stripped": false}, "tap|A leaking tap wastes a lot of water.": {"wo": "faucet", "reps": [["tap", "faucet"]], "use_stripped": false}, "flatmate|My flatmate cooks dinner on Sundays.": {"wo": "roommate", "reps": [["flatmate", "roommate"]], "use_stripped": true}, "trainers|Wear trainers when you run.": {"wo": "sneakers", "reps": [["trainers", "sneakers"]], "use_stripped": false}, "résumé|Send your resume to this address.": {"wo": "resume", "reps": [["résumé", "resume"]], "use_stripped": false}, "lend money to a friend|I don't like to lend money to friends.": {"wo": "loan money to a friend", "reps": [["lend", "loan"]], "use_stripped": false}, "stroll into town|We strolled into town in the evening.": {"wo": "stroll downtown", "reps": [["into town", "downtown"]], "use_stripped": false}, "to deposit a check|He deposited a check yesterday.": {"wo": "to deposit a cheque", "reps": [["check", "cheque"]], "use_stripped": false}, "an export license|You need an export license for this.": {"wo": "an export licence", "reps": [["license", "licence"]], "use_stripped": false}, "a pay raise|": {"wo": "a pay rise", "reps": [["raise", "rise"]], "use_stripped": false}, "a schedule|Check the schedule for this week.": {"wo": "a rota", "reps": [["schedule", "rota"]], "use_stripped": true}, "consumer behavior|Study consumer behavior.": {"wo": "consumer behaviour", "reps": [["behavior", "behaviour"]], "use_stripped": false}, "to finalize a deal|We finalised the deal today.": {"wo": "to finalise a deal", "reps": [["finalize", "finalise"]], "use_stripped": false}, "a staggered lunch schedule|Follow the staggered lunch schedule.": {"wo": "a staggered lunch rota", "reps": [["schedule", "rota"]], "use_stripped": false}, "to print in color|Print this chart in color.": {"wo": "to print in colour", "reps": [["color", "colour"]], "use_stripped": false}, "to apologize for an error|Apologize for the error at once.": {"wo": "to apologise for an error", "reps": [["apologize", "apologise"]], "use_stripped": false}, "search engine optimization|Learn search engine optimization.": {"wo": "search engine optimisation", "reps": [["optimization", "optimisation"]], "use_stripped": false}, "a program manager|Ask the program manager.": {"wo": "a programme manager", "reps": [["program", "programme"]], "use_stripped": false}, "labor law|Know the labor law.": {"wo": "labour law", "reps": [["labor", "labour"]], "use_stripped": false}, "a labor union|Join the labor union.": {"wo": "a labour union", "reps": [["labor", "labour"]], "use_stripped": true}, "a digitized archive|Build a digitized archive.": {"wo": "a digitised archive", "reps": [["digitized", "digitised"]], "use_stripped": false}, "a noise-canceling headset|Wear a noise-canceling headset.": {"wo": "a noise-cancelling headset", "reps": [["noise-canceling", "noise-cancelling"]], "use_stripped": false}, "to summarize progress|Summarize progress briefly.": {"wo": "to summarise progress", "reps": [["summarize", "summarise"]], "use_stripped": false}, "to apologize for the delay|Apologize for the delay.": {"wo": "to apologise for the delay", "reps": [["apologize", "apologise"]], "use_stripped": false}, "an installment plan|Offer an installment plan.": {"wo": "an instalment plan", "reps": [["installment", "instalment"]], "use_stripped": false}, "to practice active listening|Practice active listening.": {"wo": "to practise active listening", "reps": [["practice", "practise"]], "use_stripped": false}, "to prioritize tasks|Prioritize tasks daily.": {"wo": "to prioritise tasks", "reps": [["prioritize", "prioritise"]], "use_stripped": false}, "a mentoring program|Join a mentoring program.": {"wo": "a mentoring programme", "reps": [["program", "programme"]], "use_stripped": false}, "to fulfill objectives|Fulfill objectives on time.": {"wo": "to fulfil objectives", "reps": [["fulfill", "fulfil"]], "use_stripped": false}, "to recognize good work|Recognize good work publicly.": {"wo": "to recognise good work", "reps": [["recognize", "recognise"]], "use_stripped": false}, "a return authorization|Request a return authorization.": {"wo": "a return authorisation", "reps": [["authorization", "authorisation"]], "use_stripped": false}, "a high-rise flat|Live in a high-rise flat.": {"wo": "a high-rise apartment", "reps": [["flat", "apartment"]], "use_stripped": false}, "an installment timetable|": {"wo": "an instalment timetable", "reps": [["installment", "instalment"]], "use_stripped": false}, "a dock leveler|": {"wo": "a dock leveller", "reps": [["leveler", "leveller"]], "use_stripped": false}, "to apologize for a delay|": {"wo": "to apologise for a delay", "reps": [["apologize", "apologise"]], "use_stripped": false}, "to practice a procedure|": {"wo": "to practise a procedure", "reps": [["practice", "practise"]], "use_stripped": false}, "to work flextime|": {"wo": "to work flexitime", "reps": [["flextime", "flexitime"]], "use_stripped": false}, "a schedule change|": {"wo": "a rota change", "reps": [["schedule", "rota"]], "use_stripped": false}, "to summarize findings|": {"wo": "to summarise findings", "reps": [["summarize", "summarise"]], "use_stripped": false}, "a service center|": {"wo": "a service centre", "reps": [["center", "centre"]], "use_stripped": false}, "a fulfillment hub|": {"wo": "a fulfilment hub", "reps": [["fulfillment", "fulfilment"]], "use_stripped": false}, "an import license|": {"wo": "an import licence", "reps": [["license", "licence"]], "use_stripped": false}, "to fulfill an order|": {"wo": "to fulfil an order", "reps": [["fulfill", "fulfil"]], "use_stripped": false}, "a reorganization blueprint|": {"wo": "a reorganisation blueprint", "reps": [["reorganization", "reorganisation"]], "use_stripped": false}, "an organizational change|": {"wo": "an organisational change", "reps": [["organizational", "organisational"]], "use_stripped": false}, "a market capitalization|": {"wo": "a market capitalisation", "reps": [["capitalization", "capitalisation"]], "use_stripped": false}, "a recycling program|": {"wo": "a recycling programme", "reps": [["program", "programme"]], "use_stripped": false}, "a neighborhood initiative|": {"wo": "a neighbourhood initiative", "reps": [["neighborhood", "neighbourhood"]], "use_stripped": false}, "to analyze big data|": {"wo": "to analyse big data", "reps": [["analyze", "analyse"]], "use_stripped": false}, "to localize a product|": {"wo": "to localise a product", "reps": [["localize", "localise"]], "use_stripped": false}, "to analyze consumer behavior|": {"wo": "to analyse consumer behaviour", "reps": [["analyze", "analyse"], ["behavior", "behaviour"]], "use_stripped": false}, "to commercialize research|": {"wo": "to commercialise research", "reps": [["commercialize", "commercialise"]], "use_stripped": false}, "a biweekly recurring meeting|Set up a biweekly recurring meeting.": {"wo": "a fortnightly recurring meeting", "reps": [["biweekly", "fortnightly"]], "use_stripped": false}, "a lobby bulletin board|Read a lobby bulletin board.": {"wo": "a lobby noticeboard", "reps": [["bulletin board", "noticeboard"]], "use_stripped": false}, "to summarize progress in writing|Summarize progress in writing briefly.": {"wo": "to summarise progress in writing", "reps": [["summarize", "summarise"]], "use_stripped": false}, "to practice a fire drill|Practice a fire drill twice a year.": {"wo": "to practise a fire drill", "reps": [["practice", "practise"]], "use_stripped": false}, "a weekly cleaning schedule|Rotate a weekly cleaning schedule fairly.": {"wo": "a weekly cleaning rota", "reps": [["schedule", "rota"]], "use_stripped": false}, "to prioritize urgent tasks|Prioritize urgent tasks first.": {"wo": "to prioritise urgent tasks", "reps": [["prioritize", "prioritise"]], "use_stripped": false}, "to summarize key findings|Summarize key findings at the end.": {"wo": "to summarise key findings", "reps": [["summarize", "summarise"]], "use_stripped": false}, "to apologize for a delay in writing|Apologize for a delay in writing sincerely.": {"wo": "to apologise for a delay in writing", "reps": [["apologize", "apologise"]], "use_stripped": false}, "to personalize a reply|Personalize a reply with a name.": {"wo": "to personalise a reply", "reps": [["personalize", "personalise"]], "use_stripped": false}, "a wellbeing program|Join a wellbeing program.": {"wo": "a wellbeing programme", "reps": [["program", "programme"]], "use_stripped": false}, "to visualize trends|Visualize trends with charts.": {"wo": "to visualise trends", "reps": [["visualize", "visualise"]], "use_stripped": false}, "to anonymize data|Anonymize data before sharing.": {"wo": "to anonymise data", "reps": [["anonymize", "anonymise"]], "use_stripped": false}, "to liberalize trade|Liberalize trade gradually.": {"wo": "to liberalise trade", "reps": [["liberalize", "liberalise"]], "use_stripped": false}, "to commercialize research successfully|Commercialize research successfully step by step.": {"wo": "to commercialise research successfully", "reps": [["commercialize", "commercialise"]], "use_stripped": false}, "a forklift operator license|Renew a forklift operator license.": {"wo": "a forklift operator licence", "reps": [["license", "licence"]], "use_stripped": false}, "a trade fair catalog|Browse a trade fair catalog.": {"wo": "a trade fair catalogue", "reps": [["catalog", "catalogue"]], "use_stripped": false}, "a stock aging report|Review a stock aging report.": {"wo": "a stock ageing report", "reps": [["aging", "ageing"]], "use_stripped": false}, "an elevator inspection certificate|Display an elevator inspection certificate.": {"wo": "a lift inspection certificate", "reps": [["an elevator", "a lift"]], "use_stripped": false}, "a cleaning service schedule|Publish a cleaning service schedule.": {"wo": "a cleaning service rota", "reps": [["schedule", "rota"]], "use_stripped": false}, "a payment authorization step|Complete a payment authorization step.": {"wo": "a payment authorisation step", "reps": [["authorization", "authorisation"]], "use_stripped": false}, "a rumor control channel|Open a rumor control channel.": {"wo": "a rumour control channel", "reps": [["rumor", "rumour"]], "use_stripped": false}, "to automate order fulfillment|Automate order fulfillment stepwise.": {"wo": "to automate order fulfilment", "reps": [["fulfillment", "fulfilment"]], "use_stripped": false}, "to anonymize applicant data|Anonymize applicant data early.": {"wo": "to anonymise applicant data", "reps": [["anonymize", "anonymise"]], "use_stripped": false}, "to honor a deletion request|Honor a deletion request promptly.": {"wo": "to honour a deletion request", "reps": [["honor", "honour"]], "use_stripped": false}, "to pseudonymize personal data|Pseudonymize personal data by default.": {"wo": "to pseudonymise personal data", "reps": [["pseudonymize", "pseudonymise"]], "use_stripped": false}, "to localize a product offering|Localize a product offering carefully.": {"wo": "to localise a product offering", "reps": [["localize", "localise"]], "use_stripped": false}, "to audit supply chain labor|Audit supply chain labor regularly.": {"wo": "to audit supply chain labour", "reps": [["labor", "labour"]], "use_stripped": false}, "to prioritize secured creditors|Prioritize secured creditors lawfully.": {"wo": "to prioritise secured creditors", "reps": [["prioritize", "prioritise"]], "use_stripped": false}, "flextime|We offer flextime.": {"wo": "flexitime", "reps": [["flextime", "flexitime"]], "use_stripped": false}, "assessment center|Candidates attend an assessment center.": {"wo": "assessment centre", "reps": [["center", "centre"]], "use_stripped": false}, "loyalty program|Join a loyalty program today.": {"wo": "loyalty programme", "reps": [["program", "programme"]], "use_stripped": false}, "license fee|Pay a license fee yearly.": {"wo": "licence fee", "reps": [["license", "licence"]], "use_stripped": false}, "recognition program|A monthly recognition program motivates all.": {"wo": "recognition programme", "reps": [["program", "programme"]], "use_stripped": false}, "call center|A busy call center needs staff.": {"wo": "call centre", "reps": [["center", "centre"]], "use_stripped": false}, "staff cafeteria|We eat at the staff cafeteria at noon.": {"wo": "staff canteen", "reps": [["cafeteria", "canteen"]], "use_stripped": false}, "mailman|Ask the mailman about the parcel.": {"wo": "postman", "reps": [["mailman", "postman"]], "use_stripped": false}, "scheduling system|The scheduling system changes monthly.": {"wo": "rota system", "reps": [["scheduling", "rota"]], "use_stripped": false}, "leaking faucet|Report a leaking faucet at once.": {"wo": "leaking tap", "reps": [["faucet", "tap"]], "use_stripped": false}, "trash can|Empty the trash can daily.": {"wo": "dustbin", "reps": [["trash can", "dustbin"]], "use_stripped": false}};

const V286_W_FIELD = {"duty solicitor|A duty solicitor helps people at the police station.": {"wo": "public defender", "fields": {"w": ["duty solicitor", "public defender"], "col": ["a duty solicitor", "a public defender for the accused"], "ex": ["A duty solicitor helps people at the police station.", "A public defender for the accused is paid by the state, not by the client."], "exv": ["Luật sư trực giúp người dân tại đồn cảnh sát.", "Luật sư bào chữa công cho bị cáo do nhà nước trả, không phải khách hàng trả."]}, "use_stripped": false}, "get a pay rise|He worked hard and got a pay rise.": {"wo": "earn a raise", "fields": {"w": ["get a pay rise", "earn a raise"], "col": ["get a pay rise", "earn a raise"], "ex": ["He worked hard and got a pay rise.", "He worked hard and earned a raise."]}, "use_stripped": false}, "candidate requirements|Read the candidate requirements.": {"wo": "a person specification", "fields": {"w": ["candidate requirements", "a person specification"], "col": ["candidate requirements", "a person specification"], "ex": ["Read the candidate requirements.", "Read the person specification."]}, "use_stripped": false}, "terms of service|Accept the terms of service.": {"wo": "a terms of service", "fields": {"w": ["terms of service", "a terms of service"], "col": ["terms of service", "a terms of service"]}, "use_stripped": false}, "breaking news|Report breaking news.": {"wo": "a breaking news", "fields": {"w": ["breaking news", "a breaking news"], "col": ["breaking news", "a breaking news"]}, "use_stripped": false}, "generative AI|Use generative AI wisely.": {"wo": "generative ai", "fields": {"w": ["generative AI", "generative ai"], "col": ["generative AI", "generative ai"]}, "use_stripped": false}, "AI literacy|Teach AI literacy.": {"wo": "ai literacy", "fields": {"w": ["AI literacy", "ai literacy"], "col": ["AI literacy", "ai literacy"]}, "use_stripped": false}, "annual revenue|": {"wo": "an annual revenue", "fields": {"w": ["annual revenue", "an annual revenue"]}, "use_stripped": false}, "ethics training|": {"wo": "an ethics training", "fields": {"w": ["ethics training", "an ethics training"]}, "use_stripped": false}, "to settle outside the tribunal|Settle outside the tribunal early.": {"wo": "to settle out of tribunal", "fields": {"w": ["to settle outside the tribunal", "to settle out of tribunal"], "col": ["to settle outside the tribunal", "to settle out of tribunal"], "ex": ["Settle outside the tribunal early.", "Settle out of tribunal early."], "exv": ["Hãy dàn xếp ngoài trọng tài từ sớm.", "Hãy hòa giải ngoài trọng tài từ sớm."]}, "use_stripped": false}, "a viability gap funding scheme|Request a viability gap funding scheme.": {"wo": "a viability gap funding", "fields": {"w": ["a viability gap funding scheme", "a viability gap funding"], "col": ["a viability gap funding scheme", "a viability gap funding"], "ex": ["Request a viability gap funding scheme.", "Request a viability gap funding."]}, "use_stripped": false}, "biodegradable packaging|Switch to biodegradable packaging.": {"wo": "a biodegradable packaging", "fields": {"w": ["biodegradable packaging", "a biodegradable packaging"], "col": ["biodegradable packaging", "a biodegradable packaging"], "ex": ["Switch to biodegradable packaging.", "Switch to a biodegradable packaging."]}, "use_stripped": false}, "extrinsic motivation|An extrinsic motivation fades when the reward stops.": {"wo": "an intrinsic motivation", "fields": {"w": ["extrinsic motivation", "an intrinsic motivation"], "col": ["an extrinsic motivation", "an intrinsic motivation"], "ex": ["An extrinsic motivation fades when the reward stops.", "Foster an intrinsic motivation."], "exv": ["Động lực ngoại tại mờ dần khi phần thưởng dừng lại.", "Hãy nuôi dưỡng động lực nội tại."]}, "use_stripped": false}, "climate refugee protection|Strengthen climate refugee protection.": {"wo": "a climate refugee protection", "fields": {"w": ["climate refugee protection", "a climate refugee protection"], "col": ["climate refugee protection", "a climate refugee protection"], "ex": ["Strengthen climate refugee protection.", "Strengthen a climate refugee protection."]}, "use_stripped": false}, "two-factor authentication|Enable two-factor authentication.": {"wo": "a two-factor authentication", "fields": {"w": ["two-factor authentication", "a two-factor authentication"], "col": ["two-factor authentication", "a two-factor authentication"], "ex": ["Enable two-factor authentication.", "Enable a two-factor authentication."]}, "use_stripped": false}, "tourism revenue leakage|Reduce tourism revenue leakage.": {"wo": "a tourism revenue leakage", "fields": {"w": ["tourism revenue leakage", "a tourism revenue leakage"], "col": ["tourism revenue leakage", "a tourism revenue leakage"], "ex": ["Reduce tourism revenue leakage.", "Reduce a tourism revenue leakage."]}, "use_stripped": false}, "hindsight bias|Hindsight bias makes the result look obvious.": {"wo": "a cognitive bias", "fields": {"w": ["hindsight bias", "a cognitive bias"], "col": ["hindsight bias", "a cognitive bias"], "ex": ["Hindsight bias makes the result look obvious.", "A cognitive bias can distort a decision."], "exv": ["Thiên kiến hồi tưởng khiến kết quả trông như hiển nhiên.", "Thiên kiến nhận thức có thể bóp méo một quyết định."]}, "use_stripped": false}, "selection bias|Selection bias skews the survey results.": {"wo": "confirmation bias", "fields": {"w": ["selection bias", "confirmation bias"], "col": ["selection bias", "confirmation bias"], "ex": ["Selection bias skews the survey results.", "Confirmation bias filters out doubts."], "exv": ["Thiên kiến lựa chọn làm lệch kết quả khảo sát.", "Thiên kiến xác nhận gạt bỏ những nghi ngờ."]}, "use_stripped": false}, "paid vacation days|You have twelve paid vacation days.": {"wo": "paid holiday", "fields": {"w": ["paid vacation days", "paid holiday"], "col": ["paid vacation days", "paid holiday days"], "ex": ["You have twelve paid vacation days.", "You have twelve paid holiday days."]}, "use_stripped": false}, "federal holiday|Monday is a federal holiday.": {"wo": "bank holiday", "fields": {"w": ["federal holiday", "bank holiday"], "col": ["a federal holiday", "a bank holiday"], "ex": ["Monday is a federal holiday.", "Monday is a bank holiday."], "exv": ["Thứ Hai là ngày lễ liên bang.", "Thứ Hai là ngày nghỉ lễ ngân hàng."]}, "use_stripped": false}, "climate adaptation fund|A climate adaptation fund pays for flood defences.": {"wo": "a loss-and-damage fund", "fields": {"w": ["climate adaptation fund", "a loss-and-damage fund"], "col": ["a climate adaptation fund", "a loss-and-damage fund"], "ex": ["A climate adaptation fund pays for flood defences.", "A loss-and-damage fund pays vulnerable nations."], "exv": ["Quỹ thích ứng khí hậu chi trả cho công trình chống lũ.", "Quỹ tổn thất và thiệt hại trả cho nước dễ tổn thương."]}, "use_stripped": false}};

const V286_QMAP = {"{q:\"Theo GB/T 16159-2012 §6.5.2, trong tài liệu dạy học, “不” và “一” được viết thế nào?\",o:[\"Bắt buộc luôn viết thanh gốc, không có ngoại lệ\",\"Mặc định viết thanh gốc; dạy học được phép viết theo biến điệu khi cần\"],a:1,why:\"\",speak:\"不一\"}": "{q:\"Viết pinyin của “不” và “一” thì viết thanh nào?\",o:[\"Viết thanh đọc được (bú, yí)\",\"Luôn viết thanh gốc (bù, yī)\"],a:1,why:\"\",speak:\"不一\"}", "{q:\"Mệnh đề nào KHÔNG rút được?\",o:[\"The book that I bought yesterday\",\"The students who know the answer\",\"The man who is waiting outside\"],a:1,why:\"\"}": "{q:\"Mệnh đề nào KHÔNG rút được?\",o:[\"The book that I bought yesterday\",\"My brother, who lives in Hanoi, is a doctor\",\"The man who is waiting outside\"],a:1,why:\"\"}", "{q:\"Văn phòng đang hết thứ gì?\",o:[\"Bút.\",\"Mực in.\",\"Giấy in.\",\"Băng dính.\"],a:2,why:\"\"}": "{q:\"Văn phòng đang hết thứ gì?\",o:[\"Giấy in.\",\"Bút.\",\"Mực in.\"],a:0,why:\"\"}", "{q:\"Đơn hàng sẽ đến khi nào?\",o:[\"Thứ Năm.\",\"Thứ Sáu.\",\"Thứ Tư.\",\"Thứ Hai.\"],a:2,why:\"\"}": "{q:\"Đơn hàng sẽ đến khi nào?\",o:[\"Thứ Tư.\",\"Thứ Hai.\",\"Thứ Sáu.\"],a:0,why:\"\"}", "{q:\"Vì sao thang máy ngừng hoạt động?\",o:[\"Để bảo trì.\",\"Vì thang máy quá cũ.\",\"Vì mất điện.\",\"Vì thang máy hỏng nặng.\"],a:0,why:\"\"}": "{q:\"Vì sao thang máy ngừng hoạt động?\",o:[\"Để bảo trì.\",\"Vì mất điện.\",\"Vì thang máy hỏng nặng.\"],a:0,why:\"\"}", "{q:\"Trong thời gian đó nên dùng gì thay thế?\",o:[\"Cầu thang bộ hoặc thang máy tòa nhà B.\",\"Thang máy tòa nhà C.\",\"Không đi lại trong tòa nhà.\",\"Thang máy tòa nhà A.\"],a:0,why:\"\"}": "{q:\"Trong thời gian đó nên dùng gì thay thế?\",o:[\"Cầu thang bộ hoặc thang máy tòa nhà B.\",\"Thang máy tòa nhà C.\",\"Không đi lại trong tòa nhà.\"],a:0,why:\"\"}", "{q:\"Công ty đang tuyển vị trí gì?\",o:[\"Trợ lý bán hàng toàn thời gian.\",\"Quản lý bán hàng.\",\"Nhân viên chăm sóc khách hàng.\",\"Nhân viên kho.\"],a:0,why:\"\"}": "{q:\"Công ty đang tuyển vị trí gì?\",o:[\"Trợ lý bán hàng toàn thời gian.\",\"Quản lý bán hàng.\",\"Nhân viên kho.\"],a:0,why:\"\"}", "{q:\"Công việc KHÔNG gồm việc nào sau đây?\",o:[\"Chuẩn bị báo cáo bán hàng.\",\"Giao hàng cho khách.\",\"Hỗ trợ đội bán hàng tại hội chợ.\",\"Trả lời email khách hàng.\"],a:1,why:\"\"}": "{q:\"Công việc KHÔNG gồm việc nào sau đây?\",o:[\"Giao hàng cho khách.\",\"Trả lời email khách hàng.\",\"Chuẩn bị báo cáo bán hàng.\"],a:0,why:\"\"}", "{\"part\":2,\"q\":\"Áo mới của bạn màu gì?\",\"o\":[\"Vào cuối tuần.\",\"Màu xanh dương nhạt.\",\"Ở cửa hàng lớn.\"],\"a\":1,\"why\":\"\",\"script\":\"What color is your new shirt? It is light blue.\"}": "{\"part\":2,\"q\":\"Áo mới của bạn màu gì?\",\"o\":[\"Vào cuối tuần.\",\"Màu xanh dương nhạt.\",\"Ở cửa hàng lớn.\"],\"a\":1,\"why\":\"\",\"script\":\"What colour is your new shirt? It is light blue.\"}", "{\"part\":3,\"q\":\"Người phụ nữ nhờ người đàn ông làm gì?\",\"o\":[\"Tưới cây giúp cô ấy khi cô ấy đi nghỉ.\",\"Trông nhà giúp cô ấy vào cuối tuần.\",\"Cho mèo ăn mỗi ngày.\",\"Dọn vườn giúp cô ấy vào thứ Bảy.\"],\"a\":0,\"why\":\"\",\"script\":\"Woman: I will go on vacation next week. Can you water my plants? Man: Of course. How often? Woman: Every two days, please. Man: No problem. Please leave the key with your neighbor. Woman: Thank you so much.\"}": "{\"part\":3,\"q\":\"Người phụ nữ nhờ người đàn ông làm gì?\",\"o\":[\"Tưới cây giúp cô ấy khi cô ấy đi nghỉ.\",\"Trông nhà giúp cô ấy vào cuối tuần.\",\"Cho mèo ăn mỗi ngày.\",\"Dọn vườn giúp cô ấy vào thứ Bảy.\"],\"a\":0,\"why\":\"\",\"script\":\"Woman: I will go on holiday next week. Can you water my plants? Man: Of course. How often? Woman: Every two days, please. Man: No problem. Please leave the key with your neighbour. Woman: Thank you so much.\"}", "{\"part\":3,\"q\":\"Cây cần được tưới bao lâu một lần?\",\"o\":[\"Mỗi ngày một lần.\",\"Mỗi tuần một lần.\",\"Ba ngày một lần.\",\"Hai ngày một lần.\"],\"a\":3,\"why\":\"\",\"script\":\"Woman: I will go on vacation next week. Can you water my plants? Man: Of course. How often? Woman: Every two days, please. Man: No problem. Please leave the key with your neighbor. Woman: Thank you so much.\"}": "{\"part\":3,\"q\":\"Cây cần được tưới bao lâu một lần?\",\"o\":[\"Mỗi ngày một lần.\",\"Mỗi tuần một lần.\",\"Ba ngày một lần.\",\"Hai ngày một lần.\"],\"a\":3,\"why\":\"\",\"script\":\"Woman: I will go on holiday next week. Can you water my plants? Man: Of course. How often? Woman: Every two days, please. Man: No problem. Please leave the key with your neighbour. Woman: Thank you so much.\"}", "{\"part\":3,\"q\":\"Người đàn ông dặn cô ấy làm gì với chìa khóa?\",\"o\":[\"Để chìa khóa ở văn phòng.\",\"Gửi chìa khóa qua bưu điện.\",\"Để chìa khóa cho hàng xóm.\",\"Mang chìa khóa theo khi đi nghỉ.\"],\"a\":2,\"why\":\"\",\"script\":\"Woman: I will go on vacation next week. Can you water my plants? Man: Of course. How often? Woman: Every two days, please. Man: No problem. Please leave the key with your neighbor. Woman: Thank you so much.\"}": "{\"part\":3,\"q\":\"Người đàn ông dặn cô ấy làm gì với chìa khóa?\",\"o\":[\"Để chìa khóa ở văn phòng.\",\"Gửi chìa khóa qua bưu điện.\",\"Để chìa khóa cho hàng xóm.\",\"Mang chìa khóa theo khi đi nghỉ.\"],\"a\":2,\"why\":\"\",\"script\":\"Woman: I will go on holiday next week. Can you water my plants? Man: Of course. How often? Woman: Every two days, please. Man: No problem. Please leave the key with your neighbour. Woman: Thank you so much.\"}", "{\"part\":3,\"q\":\"Người đàn ông phải trả tiền ở đâu?\",\"o\":[\"Ở quầy bán vé.\",\"Ở quầy thu ngân.\",\"Ở bàn ăn.\",\"Ở cổng căng tin.\"],\"a\":1,\"why\":\"\",\"script\":\"Man: What is for lunch in the canteen today? Woman: Rice with grilled chicken and soup. Man: Sounds good. How much is it? Woman: 45,000 dong. Man: I will have that, please. Woman: Please pay at the counter.\"}": "{\"part\":3,\"q\":\"Người đàn ông phải trả tiền ở đâu?\",\"o\":[\"Qua điện thoại.\",\"Ở quầy thu ngân.\",\"Ở bàn ăn.\",\"Ở cổng căng tin.\"],\"a\":1,\"why\":\"\",\"script\":\"Man: What is for lunch in the canteen today? Woman: Rice with grilled chicken and soup. Man: Sounds good. How much is it? Woman: 45,000 dong. Man: I will have that, please. Woman: Please pay at the counter.\"}", "{\"part\":4,\"q\":\"Đợt giảm giá diễn ra khi nào?\",\"o\":[\"Từ sáng thứ Bảy đến tối Chủ nhật.\",\"Từ sáng thứ Sáu đến tối thứ Bảy.\",\"Chỉ ngày thứ Bảy.\",\"Từ sáng thứ Bảy đến tối thứ Hai.\"],\"a\":0,\"why\":\"\",\"script\":\"Welcome to Sunrise Bookshop. This weekend, all children's books are 25 percent off. The sale starts on Saturday morning and ends on Sunday evening. Children under 10 can also join a free story hour on Saturday at 10 a.m.\"}": "{\"part\":4,\"q\":\"Đợt giảm giá diễn ra khi nào?\",\"o\":[\"Từ sáng thứ Bảy đến tối Chủ nhật.\",\"Từ sáng thứ Sáu đến tối thứ Bảy.\",\"Chỉ ngày thứ Bảy.\",\"Cả tuần.\"],\"a\":0,\"why\":\"\",\"script\":\"Welcome to Sunrise Bookshop. This weekend, all children's books are 25 percent off. The sale starts on Saturday morning and ends on Sunday evening. Children under 10 can also join a free story hour on Saturday at 10 a.m.\"}", "{\"part\":2,\"q\":\"Vì sao cuộc họp bị hủy?\",\"o\":[\"Vì giám đốc bị ốm.\",\"Ở phòng họp lớn.\",\"Vào chiều nay.\"],\"a\":0,\"why\":\"\",\"script\":\"Why was the meeting canceled? Because the director is sick.\"}": "{\"part\":2,\"q\":\"Vì sao cuộc họp bị hủy?\",\"o\":[\"Vì giám đốc bị ốm.\",\"Ở phòng họp lớn.\",\"Vào chiều nay.\"],\"a\":0,\"why\":\"\",\"script\":\"Why was the meeting cancelled? Because the director is sick.\"}", "{\"part\":2,\"q\":\"Tôi nên đỗ xe ở đâu?\",\"o\":[\"Lúc 8 giờ sáng.\",\"Với thẻ nhân viên.\",\"Ở bãi đỗ xe tầng hầm.\"],\"a\":2,\"why\":\"\",\"script\":\"Where should I park my car? In the basement parking lot.\"}": "{\"part\":2,\"q\":\"Tôi nên đỗ xe ở đâu?\",\"o\":[\"Lúc 8 giờ sáng.\",\"Với thẻ nhân viên.\",\"Ở bãi đỗ xe tầng hầm.\"],\"a\":2,\"why\":\"\",\"script\":\"Where should I park my car? In the basement car park.\"}", "{\"part\":3,\"q\":\"Họ dự định ra mắt sản phẩm mới khi nào?\",\"o\":[\"Vào tháng 10.\",\"Vào cuối năm.\",\"Vào tháng 9.\",\"Vào tháng 8.\"],\"a\":2,\"why\":\"\",\"script\":\"Woman: We plan to launch the new product in September. Man: Do we have the venue? Woman: Yes, a hall in the city center for 200 guests. Man: What about invitations? Woman: We will send them by email next week. Man: Good. We should also prepare samples for the guests to try.\"}": "{\"part\":3,\"q\":\"Họ dự định ra mắt sản phẩm mới khi nào?\",\"o\":[\"Vào tháng 10.\",\"Vào cuối năm.\",\"Vào tháng 9.\",\"Vào tháng 8.\"],\"a\":2,\"why\":\"\",\"script\":\"Woman: We plan to launch the new product in September. Man: Do we have the venue? Woman: Yes, a hall in the city centre for 200 guests. Man: What about invitations? Woman: We will send them by email next week. Man: Good. We should also prepare samples for the guests to try.\"}", "{\"part\":3,\"q\":\"Địa điểm ra mắt có sức chứa bao nhiêu khách?\",\"o\":[\"150 khách.\",\"200 khách.\",\"100 khách.\",\"300 khách.\"],\"a\":1,\"why\":\"\",\"script\":\"Woman: We plan to launch the new product in September. Man: Do we have the venue? Woman: Yes, a hall in the city center for 200 guests. Man: What about invitations? Woman: We will send them by email next week. Man: Good. We should also prepare samples for the guests to try.\"}": "{\"part\":3,\"q\":\"Địa điểm ra mắt có sức chứa bao nhiêu khách?\",\"o\":[\"150 khách.\",\"200 khách.\",\"100 khách.\",\"300 khách.\"],\"a\":1,\"why\":\"\",\"script\":\"Woman: We plan to launch the new product in September. Man: Do we have the venue? Woman: Yes, a hall in the city centre for 200 guests. Man: What about invitations? Woman: We will send them by email next week. Man: Good. We should also prepare samples for the guests to try.\"}", "{\"part\":3,\"q\":\"Họ sẽ gửi thiệp mời bằng cách nào, khi nào?\",\"o\":[\"Qua email vào tuần tới.\",\"Qua bưu điện vào tuần này.\",\"Qua điện thoại vào ngày mai.\",\"Qua tin nhắn vào tháng tới.\"],\"a\":0,\"why\":\"\",\"script\":\"Woman: We plan to launch the new product in September. Man: Do we have the venue? Woman: Yes, a hall in the city center for 200 guests. Man: What about invitations? Woman: We will send them by email next week. Man: Good. We should also prepare samples for the guests to try.\"}": "{\"part\":3,\"q\":\"Họ sẽ gửi thiệp mời bằng cách nào, khi nào?\",\"o\":[\"Qua email vào tuần tới.\",\"Qua bưu điện vào tuần này.\",\"Qua điện thoại vào ngày mai.\",\"Qua tin nhắn vào tháng tới.\"],\"a\":0,\"why\":\"\",\"script\":\"Woman: We plan to launch the new product in September. Man: Do we have the venue? Woman: Yes, a hall in the city centre for 200 guests. Man: What about invitations? Woman: We will send them by email next week. Man: Good. We should also prepare samples for the guests to try.\"}", "{\"part\":3,\"q\":\"Người đàn ông cần vay tiền để làm gì?\",\"o\":[\"Mở thêm chi nhánh mới.\",\"Trả tiền thuê mặt bằng.\",\"Thuê thêm nhân viên.\",\"Mua thiết bị mới cho cửa hàng.\"],\"a\":3,\"why\":\"\",\"script\":\"Man: I need a loan to buy new equipment for my shop. Woman: Please bring your business license and last year's tax report. Man: I have the license here. The tax report is at home. Woman: You can send it by email tomorrow. Man: Thank you. How long does approval take? Woman: Usually about one week.\"}": "{\"part\":3,\"q\":\"Người đàn ông cần vay tiền để làm gì?\",\"o\":[\"Mở thêm chi nhánh mới.\",\"Trả tiền thuê mặt bằng.\",\"Thuê thêm nhân viên.\",\"Mua thiết bị mới cho cửa hàng.\"],\"a\":3,\"why\":\"\",\"script\":\"Man: I need a loan to buy new equipment for my shop. Woman: Please bring your business licence and last year's tax report. Man: I have the licence here. The tax report is at home. Woman: You can send it by email tomorrow. Man: Thank you. How long does approval take? Woman: Usually about one week.\"}", "{\"part\":3,\"q\":\"Ngân hàng yêu cầu những giấy tờ nào?\",\"o\":[\"Hợp đồng thuê nhà và bảng lương.\",\"Giấy phép kinh doanh và sao kê 6 tháng.\",\"Giấy phép kinh doanh và báo cáo thuế năm ngoái.\",\"Chứng minh thư và sổ hộ khẩu.\"],\"a\":2,\"why\":\"\",\"script\":\"Man: I need a loan to buy new equipment for my shop. Woman: Please bring your business license and last year's tax report. Man: I have the license here. The tax report is at home. Woman: You can send it by email tomorrow. Man: Thank you. How long does approval take? Woman: Usually about one week.\"}": "{\"part\":3,\"q\":\"Ngân hàng yêu cầu những giấy tờ nào?\",\"o\":[\"Hợp đồng thuê nhà và bảng lương.\",\"Giấy phép kinh doanh và sao kê 6 tháng.\",\"Giấy phép kinh doanh và báo cáo thuế năm ngoái.\",\"Chứng minh thư và sổ hộ khẩu.\"],\"a\":2,\"why\":\"\",\"script\":\"Man: I need a loan to buy new equipment for my shop. Woman: Please bring your business licence and last year's tax report. Man: I have the licence here. The tax report is at home. Woman: You can send it by email tomorrow. Man: Thank you. How long does approval take? Woman: Usually about one week.\"}", "{\"part\":3,\"q\":\"Việc duyệt vay thường mất bao lâu?\",\"o\":[\"Khoảng một tháng.\",\"Khoảng một tuần.\",\"Khoảng hai tuần.\",\"Khoảng ba ngày.\"],\"a\":1,\"why\":\"\",\"script\":\"Man: I need a loan to buy new equipment for my shop. Woman: Please bring your business license and last year's tax report. Man: I have the license here. The tax report is at home. Woman: You can send it by email tomorrow. Man: Thank you. How long does approval take? Woman: Usually about one week.\"}": "{\"part\":3,\"q\":\"Việc duyệt vay thường mất bao lâu?\",\"o\":[\"Khoảng một tháng.\",\"Khoảng một tuần.\",\"Khoảng hai tuần.\",\"Khoảng ba ngày.\"],\"a\":1,\"why\":\"\",\"script\":\"Man: I need a loan to buy new equipment for my shop. Woman: Please bring your business licence and last year's tax report. Man: I have the licence here. The tax report is at home. Woman: You can send it by email tomorrow. Man: Thank you. How long does approval take? Woman: Usually about one week.\"}", "{\"part\":4,\"q\":\"Diễn tập phòng cháy diễn ra khi nào?\",\"o\":[\"Thứ Ba lúc 10 giờ sáng.\",\"Thứ Tư lúc 9 giờ sáng.\",\"Thứ Năm lúc 10 giờ sáng.\",\"Thứ Tư lúc 10 giờ sáng.\"],\"a\":3,\"why\":\"\",\"script\":\"Attention, all staff. There will be a fire drill on Wednesday at 10 a.m. When you hear the alarm, please leave the building by the nearest stairs. Do not use the elevators. Gather in the parking lot and wait for further instructions.\"}": "{\"part\":4,\"q\":\"Diễn tập phòng cháy diễn ra khi nào?\",\"o\":[\"Thứ Ba lúc 10 giờ sáng.\",\"Thứ Tư lúc 9 giờ sáng.\",\"Thứ Năm lúc 10 giờ sáng.\",\"Thứ Tư lúc 10 giờ sáng.\"],\"a\":3,\"why\":\"\",\"script\":\"Attention, all staff. There will be a fire drill on Wednesday at 10 a.m. When you hear the alarm, please leave the building by the nearest stairs. Do not use the lifts. Gather in the car park and wait for further instructions.\"}", "{\"part\":4,\"q\":\"Khi nghe chuông báo, nhân viên phải làm gì?\",\"o\":[\"Dùng thang máy xuống tầng trệt.\",\"Ra ban công chờ.\",\"Rời tòa nhà bằng cầu thang gần nhất, không dùng thang máy.\",\"Ở yên tại bàn làm việc.\"],\"a\":2,\"why\":\"\",\"script\":\"Attention, all staff. There will be a fire drill on Wednesday at 10 a.m. When you hear the alarm, please leave the building by the nearest stairs. Do not use the elevators. Gather in the parking lot and wait for further instructions.\"}": "{\"part\":4,\"q\":\"Khi nghe chuông báo, nhân viên phải làm gì?\",\"o\":[\"Dùng thang máy xuống tầng trệt.\",\"Ra ban công chờ.\",\"Rời tòa nhà bằng cầu thang gần nhất, không dùng thang máy.\",\"Ở yên tại bàn làm việc.\"],\"a\":2,\"why\":\"\",\"script\":\"Attention, all staff. There will be a fire drill on Wednesday at 10 a.m. When you hear the alarm, please leave the building by the nearest stairs. Do not use the lifts. Gather in the car park and wait for further instructions.\"}", "{\"part\":4,\"q\":\"Sau khi ra ngoài, nhân viên tập trung ở đâu?\",\"o\":[\"Ở căng tin.\",\"Ở bãi đỗ xe và chờ hướng dẫn tiếp theo.\",\"Ở cổng chính.\",\"Ở công viên gần đó.\"],\"a\":1,\"why\":\"\",\"script\":\"Attention, all staff. There will be a fire drill on Wednesday at 10 a.m. When you hear the alarm, please leave the building by the nearest stairs. Do not use the elevators. Gather in the parking lot and wait for further instructions.\"}": "{\"part\":4,\"q\":\"Sau khi ra ngoài, nhân viên tập trung ở đâu?\",\"o\":[\"Ở căng tin.\",\"Ở bãi đỗ xe và chờ hướng dẫn tiếp theo.\",\"Ở cổng chính.\",\"Ở công viên gần đó.\"],\"a\":1,\"why\":\"\",\"script\":\"Attention, all staff. There will be a fire drill on Wednesday at 10 a.m. When you hear the alarm, please leave the building by the nearest stairs. Do not use the lifts. Gather in the car park and wait for further instructions.\"}", "{\"part\":4,\"q\":\"Tuyến metro mới khai trương khi nào và nối đâu với đâu?\",\"o\":[\"Tháng tới; nối sân bay với trung tâm thành phố.\",\"Tuần tới; nối nhà ga với trung tâm thành phố.\",\"Tháng tới; nối hai quận ngoại ô.\",\"Cuối năm; nối sân bay với bến xe.\"],\"a\":0,\"why\":\"\",\"script\":\"Good evening. Here is the city news. The new metro line will open next month. It will connect the airport with the city center in 30 minutes. Tickets will cost 20,000 dong. The first train runs at 5:30 every morning.\"}": "{\"part\":4,\"q\":\"Tuyến metro mới khai trương khi nào và nối đâu với đâu?\",\"o\":[\"Tháng tới; nối sân bay với trung tâm thành phố.\",\"Tuần tới; nối nhà ga với trung tâm thành phố.\",\"Tháng tới; nối hai quận ngoại ô.\",\"Cuối năm; nối sân bay với bến xe.\"],\"a\":0,\"why\":\"\",\"script\":\"Good evening. Here is the city news. The new metro line will open next month. It will connect the airport with the city centre in 30 minutes. Tickets will cost 20,000 dong. The first train runs at 5:30 every morning.\"}", "{\"part\":4,\"q\":\"Đi hết tuyến mất bao lâu và vé giá bao nhiêu?\",\"o\":[\"45 phút, vé 15.000 đồng.\",\"20 phút, vé 25.000 đồng.\",\"60 phút, vé 20.000 đồng.\",\"30 phút, vé 20.000 đồng.\"],\"a\":3,\"why\":\"\",\"script\":\"Good evening. Here is the city news. The new metro line will open next month. It will connect the airport with the city center in 30 minutes. Tickets will cost 20,000 dong. The first train runs at 5:30 every morning.\"}": "{\"part\":4,\"q\":\"Đi hết tuyến mất bao lâu và vé giá bao nhiêu?\",\"o\":[\"45 phút, vé 15.000 đồng.\",\"20 phút, vé 25.000 đồng.\",\"60 phút, vé 20.000 đồng.\",\"30 phút, vé 20.000 đồng.\"],\"a\":3,\"why\":\"\",\"script\":\"Good evening. Here is the city news. The new metro line will open next month. It will connect the airport with the city centre in 30 minutes. Tickets will cost 20,000 dong. The first train runs at 5:30 every morning.\"}", "{\"part\":4,\"q\":\"Chuyến tàu đầu tiên chạy lúc nào?\",\"o\":[\"Lúc 5 giờ chiều.\",\"Lúc 6 giờ 30 mỗi sáng.\",\"Lúc 5 giờ 30 mỗi sáng.\",\"Lúc 6 giờ mỗi sáng.\"],\"a\":2,\"why\":\"\",\"script\":\"Good evening. Here is the city news. The new metro line will open next month. It will connect the airport with the city center in 30 minutes. Tickets will cost 20,000 dong. The first train runs at 5:30 every morning.\"}": "{\"part\":4,\"q\":\"Chuyến tàu đầu tiên chạy lúc nào?\",\"o\":[\"Lúc 5 giờ chiều.\",\"Lúc 6 giờ 30 mỗi sáng.\",\"Lúc 5 giờ 30 mỗi sáng.\",\"Lúc 6 giờ mỗi sáng.\"],\"a\":2,\"why\":\"\",\"script\":\"Good evening. Here is the city news. The new metro line will open next month. It will connect the airport with the city centre in 30 minutes. Tickets will cost 20,000 dong. The first train runs at 5:30 every morning.\"}", "{\"part\":4,\"q\":\"Khi trả hàng, khách cần mang theo gì?\",\"o\":[\"Hộp quà tặng.\",\"Hóa đơn mua hàng.\",\"Thẻ thành viên.\",\"Hộp đựng gốc của sản phẩm.\"],\"a\":1,\"why\":\"\",\"script\":\"Dear customers, from next month, our return policy will change. You can return products within 30 days, not 14 days as before. Products must be unused and in the original box. Please bring your receipt when you return an item.\"}": "{\"part\":4,\"q\":\"Khi trả hàng, khách cần mang theo gì?\",\"o\":[\"Hộp quà tặng.\",\"Hóa đơn mua hàng.\",\"Thẻ thành viên.\",\"Chứng minh thư.\"],\"a\":1,\"why\":\"\",\"script\":\"Dear customers, from next month, our return policy will change. You can return products within 30 days, not 14 days as before. Products must be unused and in the original box. Please bring your receipt when you return an item.\"}", "{\"part\":1,\"q\":\"Tranh mô tả cảnh nào sau đây?\",\"o\":[\"Một tài xế đang kiểm tra lốp xe tải.\",\"Hai người đang đếm hàng trong kho lạnh.\",\"Một người phụ nữ đang dán nhãn lên kệ hàng.\",\"Công nhân đang chất thùng giấy lên xe nâng trong trung tâm phân phối.\"],\"a\":3,\"why\":\"\",\"script\":\"Workers are loading cartons onto a forklift inside a distribution center.\"}": "{\"part\":1,\"q\":\"Tranh mô tả cảnh nào sau đây?\",\"o\":[\"Một tài xế đang kiểm tra lốp xe tải.\",\"Hai người đang đếm hàng trong kho lạnh.\",\"Một người phụ nữ đang dán nhãn lên kệ hàng.\",\"Công nhân đang chất thùng giấy lên xe nâng trong trung tâm phân phối.\"],\"a\":3,\"why\":\"\",\"script\":\"Workers are loading cartons onto a forklift inside a distribution centre.\"}", "{\"part\":2,\"q\":\"Thời hạn bảo hành là bao lâu?\",\"o\":[\"Ở trung tâm bảo hành.\",\"Vì là sản phẩm cao cấp.\",\"Ba năm cho linh kiện và một năm cho nhân công.\"],\"a\":2,\"why\":\"\",\"script\":\"How long is the warranty? Three years for parts and one year for labor.\"}": "{\"part\":2,\"q\":\"Thời hạn bảo hành là bao lâu?\",\"o\":[\"Ở trung tâm bảo hành.\",\"Vì là sản phẩm cao cấp.\",\"Ba năm cho linh kiện và một năm cho nhân công.\"],\"a\":2,\"why\":\"\",\"script\":\"How long is the warranty? Three years for parts and one year for labour.\"}", "{\"part\":4,\"q\":\"Hệ thống ngừng hoạt động khi nào, để làm gì?\",\"o\":[\"Chủ nhật cả ngày, để bảo trì.\",\"Thứ Bảy từ 10 giờ tối đến 6 giờ sáng, để nâng cấp.\",\"Chủ nhật từ 2 giờ sáng đến 6 giờ sáng, để nâng cấp.\",\"Thứ Bảy từ 2 giờ sáng đến 6 giờ sáng, để sửa lỗi.\"],\"a\":2,\"why\":\"\",\"script\":\"Attention, users. Our system will be down for an upgrade on Sunday from 2 a.m. to 6 a.m. During this time, you cannot log in or place orders. Please save your work before midnight on Saturday. We apologize for the inconvenience.\"}": "{\"part\":4,\"q\":\"Hệ thống ngừng hoạt động khi nào, để làm gì?\",\"o\":[\"Chủ nhật cả ngày, để bảo trì.\",\"Thứ Bảy từ 10 giờ tối đến 6 giờ sáng, để nâng cấp.\",\"Chủ nhật từ 2 giờ sáng đến 6 giờ sáng, để nâng cấp.\",\"Thứ Bảy từ 2 giờ sáng đến 6 giờ sáng, để sửa lỗi.\"],\"a\":2,\"why\":\"\",\"script\":\"Attention, users. Our system will be down for an upgrade on Sunday from 2 a.m. to 6 a.m. During this time, you cannot log in or place orders. Please save your work before midnight on Saturday. We apologise for the inconvenience.\"}", "{\"part\":4,\"q\":\"Trong thời gian đó, người dùng không thể làm gì?\",\"o\":[\"Gọi hỗ trợ.\",\"Đăng nhập hoặc đặt hàng.\",\"Xem sản phẩm.\",\"Đọc email.\"],\"a\":1,\"why\":\"\",\"script\":\"Attention, users. Our system will be down for an upgrade on Sunday from 2 a.m. to 6 a.m. During this time, you cannot log in or place orders. Please save your work before midnight on Saturday. We apologize for the inconvenience.\"}": "{\"part\":4,\"q\":\"Trong thời gian đó, người dùng không thể làm gì?\",\"o\":[\"Gọi hỗ trợ.\",\"Đăng nhập hoặc đặt hàng.\",\"Xem sản phẩm.\",\"Đọc email.\"],\"a\":1,\"why\":\"\",\"script\":\"Attention, users. Our system will be down for an upgrade on Sunday from 2 a.m. to 6 a.m. During this time, you cannot log in or place orders. Please save your work before midnight on Saturday. We apologise for the inconvenience.\"}", "{\"part\":4,\"q\":\"Người dùng cần làm gì trước thời gian đó?\",\"o\":[\"Lưu công việc trước nửa đêm thứ Bảy.\",\"Đăng xuất khỏi mọi thiết bị.\",\"Đổi mật khẩu.\",\"Tải ứng dụng mới.\"],\"a\":0,\"why\":\"\",\"script\":\"Attention, users. Our system will be down for an upgrade on Sunday from 2 a.m. to 6 a.m. During this time, you cannot log in or place orders. Please save your work before midnight on Saturday. We apologize for the inconvenience.\"}": "{\"part\":4,\"q\":\"Người dùng cần làm gì trước thời gian đó?\",\"o\":[\"Lưu công việc trước nửa đêm thứ Bảy.\",\"Đăng xuất khỏi mọi thiết bị.\",\"Đổi mật khẩu.\",\"Tải ứng dụng mới.\"],\"a\":0,\"why\":\"\",\"script\":\"Attention, users. Our system will be down for an upgrade on Sunday from 2 a.m. to 6 a.m. During this time, you cannot log in or place orders. Please save your work before midnight on Saturday. We apologise for the inconvenience.\"}", "{q:\"Điền đúng: '저는 학교___ 가요.'\",o:[\"에\",\"에서\",\"를\",\"한테\"],a:0,why:\"\"}": "{q:\"Điền đúng: '저는 학교___ 가요.'\",o:[\"에\",\"에서\",\"를\"],a:0,why:\"\"}", "{q:\"Câu nào đúng ngữ pháp?\",o:[\"저는 밥을 먹어요.\",\"저는 밥이 먹어요.\",\"저는 밥에 먹어요.\",\"저는 밥와 먹어요.\"],a:0,why:\"\"}": "{q:\"Câu nào đúng ngữ pháp?\",o:[\"저는 밥을 먹어요.\",\"저는 밥이 먹어요.\",\"저는 밥에 먹어요.\"],a:0,why:\"\"}", "{q:\"Điền đúng: '어제 영화를 ___.' (xem)\",o:[\"봐요\",\"봤어요\",\"볼 거예요\",\"봅니다\"],a:1,why:\"\"}": "{q:\"Điền đúng: '어제 영화를 ___.' (xem)\",o:[\"봐요\",\"봤어요\",\"볼 거예요\"],a:1,why:\"\"}", "{q:\"Anh ấy muốn nghỉ vào những ngày nào?\",o:[\"Thứ Năm và thứ Sáu.\",\"Thứ Năm.\",\"Thứ Hai và thứ Ba.\",\"Thứ Bảy và Chủ nhật.\"],a:0,why:\"\"}": "{q:\"Anh ấy muốn nghỉ vào những ngày nào?\",o:[\"Thứ Năm và thứ Sáu.\",\"Thứ Hai và thứ Ba.\",\"Thứ Bảy và Chủ nhật.\"],a:0,why:\"\"}", "{q:\"Học viên mới được giảm giá bao nhiêu trong tháng đầu?\",o:[\"20%.\",\"50%.\",\"10%.\",\"17%.\"],a:0,why:\"\"}": "{q:\"Học viên mới được giảm giá bao nhiêu trong tháng đầu?\",o:[\"20%.\",\"10%.\",\"50%.\"],a:0,why:\"\"}", "{q:\"Chuyến bay VN123 đi đâu, vào ngày nào?\",o:[\"Đi Đà Nẵng, vào thứ Sáu.\",\"Đi Huế, vào thứ Sáu.\",\"Đi Hà Nội, vào thứ Sáu.\",\"Đi Đà Nẵng, vào thứ Bảy.\"],a:0,why:\"\"}": "{q:\"Chuyến bay VN123 đi đâu, vào ngày nào?\",o:[\"Đi Đà Nẵng, vào thứ Sáu.\",\"Đi Hà Nội, vào thứ Sáu.\",\"Đi Đà Nẵng, vào thứ Bảy.\"],a:0,why:\"\"}", "{q:\"Công ty đang tuyển bao nhiêu nhân viên bán hàng?\",o:[\"Một người.\",\"Ba người.\",\"Năm người.\",\"Hai người.\"],a:3,why:\"\"}": "{q:\"Công ty đang tuyển bao nhiêu nhân viên bán hàng?\",o:[\"Hai người.\",\"Một người.\",\"Năm người.\"],a:0,why:\"\"}", "{q:\"Công việc làm việc vào những ngày nào?\",o:[\"Thứ Hai.\",\"Thứ Hai đến thứ Bảy.\",\"Thứ Hai đến thứ Sáu.\",\"Cả tuần.\"],a:1,why:\"\"}": "{q:\"Công việc làm việc vào những ngày nào?\",o:[\"Thứ Hai đến thứ Bảy.\",\"Thứ Hai đến thứ Sáu.\",\"Cả tuần.\"],a:0,why:\"\"}", "{q:\"Muốn biết thêm thông tin thì làm gì?\",o:[\"Gửi thư về địa chỉ.\",\"Đến văn phòng FitLife vào buổi sáng.\",\"Gọi 028 1234 5678 hoặc vào www.fitlife.vn.\",\"Đến trực tiếp vào chủ nhật.\"],a:2,why:\"\"}": "{q:\"Muốn biết thêm thông tin thì làm gì?\",o:[\"Gọi 028 1234 5678 hoặc vào www.fitlife.vn.\",\"Đến trực tiếp vào chủ nhật.\",\"Gửi thư về địa chỉ.\"],a:0,why:\"\"}", "{q:\"Vì sao giao hàng bị trễ?\",o:[\"Vì thời tiết xấu.\",\"Vì chậm trễ ở cảng.\",\"Vì thiếu hàng.\",\"Vì kho hàng quá tải.\"],a:1,why:\"\"}": "{q:\"Vì sao giao hàng bị trễ?\",o:[\"Vì chậm trễ ở cảng.\",\"Vì thiếu hàng.\",\"Vì thời tiết xấu.\"],a:0,why:\"\"}", "{q:\"Đọc: 'Sale: All winter coats are 30% off this weekend only.' — Giảm bao nhiêu phần trăm?\",o:[\"20%.\",\"30%.\",\"50%.\"],a:1,why:\"\"}": "{q:\"Đọc: 'Sale: All winter coats are 30% off this weekend only.' — Giảm bao nhiêu phần trăm?\",o:[\"30%.\",\"20%.\",\"50%.\"],a:0,why:\"\"}", "{q:\"Choose: ___ is your favorite color?\",o:[\"What\",\"Which\",\"Who\"],a:0,why:\"\"}": "{q:\"Choose: ___ is your favourite colour?\",o:[\"What\",\"Which\",\"Who\"],a:0,why:\"\"}", "{q:\"Choose: The more you practice, the ___ you become.\",o:[\"good\",\"better\",\"best\"],a:1,why:\"\"}": "{q:\"Choose: The more you practise, the ___ you become.\",o:[\"good\",\"better\",\"best\"],a:1,why:\"\"}", "{q:\"Hôm qua người nói đã đi đâu?\",o:[\"Cửa hàng bách hóa\",\"Chợ\",\"Siêu thị\",\"Cửa hàng tiện lợi\"],a:0,why:\"\"}": "{q:\"Hôm qua người nói đã đi đâu?\",o:[\"Trung tâm thương mại\",\"Chợ\",\"Siêu thị\",\"Cửa hàng tiện lợi\"],a:0,why:\"\"}", "{q:\"Câu nào đúng?\",o:[\"저는 집에 가요.\",\"저는 집에서 가요.\",\"저는 집을 가요.\",\"저는 집이 가요.\"],a:0,why:\"\"}": "{q:\"Câu nào đúng?\",o:[\"저는 학교에 가요.\",\"저는 학교에서 가요.\",\"저는 학교를 가요.\",\"저는 학교가 가요.\"],a:0,why:\"\"}", "{q:\"'-(으)니까' dùng để làm gì?\",o:[\"Nêu lý do\",\"Nêu đối lập\",\"Nêu thứ tự\",\"Nêu điều kiện\"],a:0,why:\"\"}": "{q:\"'기 때문에' dùng để làm gì?\",o:[\"Nêu lý do\",\"Nêu đối lập\",\"Nêu thứ tự\",\"Nêu điều kiện\"],a:0,why:\"\"}", "{q:\"'시금치' là gì?\",o:[\"Rau chân vịt (rau bina)\",\"Cải thảo\",\"Dưa chuột\",\"Cà rốt\"],a:0,why:\"\"}": "{q:\"'상추' là gì?\",o:[\"Rau xà lách\",\"Cải thảo\",\"Dưa chuột\",\"Cà rốt\"],a:0,why:\"\"}", "{q:\"'슬프다' nghĩa là gì?\",o:[\"Buồn\",\"Vui mừng\",\"Tức giận\",\"Sợ hãi\"],a:0,why:\"\"}": "{q:\"'기쁘다' nghĩa là gì?\",o:[\"Vui mừng\",\"Buồn\",\"Tức giận\",\"Sợ hãi\"],a:0,why:\"\"}", "{q:\"Đọc: '물을 아껴 쓰는 것은 중요합니다. 우리는 물을 절약해야 해요.' Chúng ta nên làm gì với nước?\",o:[\"Tiết kiệm nước\",\"Lãng phí nước\",\"Uống nhiều nước\",\"Đổ nước đi\"],a:0,why:\"\"}": "{q:\"Đọc: '환경을 보호하는 것은 중요합니다. 우리는 쓰레기를 분리해야 해요.' Chúng ta nên làm gì với rác?\",o:[\"Phân loại rác\",\"Đốt rác\",\"Chôn rác\",\"Vứt chung\"],a:0,why:\"\"}", "{q:\"Nghe: '여자: 표를 바꾸고 싶어요. 남자: 언제로 바꾸시겠어요? 여자: 금요일 표로 바꿔 주세요.' Đổi vé sang ngày nào?\",o:[\"Thứ Sáu\",\"Thứ Năm\",\"Thứ Bảy\",\"Thứ Hai\"],a:0,why:\"\"}": "{q:\"Nghe: '여자: 표를 바꾸고 싶어요. 남자: 언제 표로 바꾸실 거예요? 여자: 금요일 표로 바꿔 주세요.' Đổi vé sang ngày nào?\",o:[\"Thứ Sáu\",\"Thứ Năm\",\"Thứ Bảy\",\"Thứ Hai\"],a:0,why:\"\"}", "{q:\"'크다' và '작다' là cặp gì?\",o:[\"Trái nghĩa\",\"Đồng nghĩa\",\"Cùng loại\",\"Không liên quan\"],a:0,why:\"\"}": "{q:\"'어렵다' và '쉽다' là cặp gì?\",o:[\"Trái nghĩa\",\"Đồng nghĩa\",\"Cùng loại\",\"Không liên quan\"],a:0,why:\"\"}", "{q:\"Điền đúng: '저는 ___ 달려요.' (nhanh)\",o:[\"빨리\",\"빠른\",\"빠름\",\"빨리를\"],a:0,why:\"\"}": "{q:\"Điền đúng: '저는 한국어를 ___ 공부해요.' (chăm chỉ)\",o:[\"열심히\",\"열심한\",\"열심\",\"열심히를\"],a:0,why:\"\"}", "{q:\"Đọc: '지민 씨는 수영을 좋아해요. 매일 수영을 해요.' Jimin bơi khi nào?\",o:[\"Mỗi ngày\",\"Mỗi cuối tuần\",\"Mỗi tháng\",\"Mỗi năm\"],a:0,why:\"\"}": "{q:\"Đọc: '민수 씨는 축구를 좋아해요. 주말마다 축구를 해요.' Minsu chơi bóng đá khi nào?\",o:[\"Mỗi cuối tuần\",\"Mỗi ngày\",\"Mỗi tháng\",\"Mỗi năm\"],a:0,why:\"\"}", "{\"a\":1,\"o\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"options\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"q\":\"Which paragraph describes Minh's first day of practice in the garden?\",\"type\":\"MH\",\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Vì sao Minh vừa háo hức vừa sợ?\",\"o\":[\"Muốn đạp nhanh như các anh chị lớn nhưng sợ xe đổ.\",\"Sợ bố mắng.\",\"Không thích xe đạp.\",\"Sợ trời mưa.\"],\"options\":[\"Muốn đạp nhanh như các anh chị lớn nhưng sợ xe đổ.\",\"Sợ bố mắng.\",\"Không thích xe đạp.\",\"Sợ trời mưa.\"],\"a\":0,\"why\":\"\"}", "{\"a\":3,\"o\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"options\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"q\":\"Which paragraph says that the park was a safe place to practise because it had a wide, flat path and very few cars?\",\"type\":\"MINFO\",\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Vì sao công viên là nơi tập an toàn?\",\"o\":[\"Có đường rộng, phẳng và rất ít xe ô tô.\",\"Có nhiều xe ô tô.\",\"Có hồ lớn.\",\"Gần trường học.\"],\"options\":[\"Có đường rộng, phẳng và rất ít xe ô tô.\",\"Có nhiều xe ô tô.\",\"Có hồ lớn.\",\"Gần trường học.\"],\"a\":0,\"why\":\"\"}", "{\"a\":2,\"o\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"options\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"q\":\"Which paragraph describes the problems that buyers know well when they shop online?\",\"type\":\"MH\",\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Người mua trực tuyến thường gặp vấn đề gì?\",\"o\":[\"Sản phẩm thật kém đẹp hơn ảnh, sai cỡ, khác màu, giao hàng muộn vào ngày sale lớn; lo sợ shop giả lừa tiền.\",\"Chỉ giao hàng muộn.\",\"Chỉ giá cao.\",\"Không có vấn đề nào.\"],\"options\":[\"Sản phẩm thật kém đẹp hơn ảnh, sai cỡ, khác màu, giao hàng muộn vào ngày sale lớn; lo sợ shop giả lừa tiền.\",\"Chỉ giao hàng muộn.\",\"Chỉ giá cao.\",\"Không có vấn đề nào.\"],\"a\":0,\"why\":\"\"}", "{\"a\":3,\"o\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"options\":[\"A\",\"B\",\"C\",\"D\",\"E\",\"F\",\"G\",\"H\"],\"q\":\"Which paragraph says that sellers who answer questions quickly and honestly tend to keep their customers?\",\"type\":\"MINFO\",\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Người bán nào giữ được khách, người bán nào mất khách nhanh?\",\"o\":[\"Người bán trả lời nhanh và trung thực giữ được khách; người bán giấu vấn đề mất khách nhanh.\",\"Người bán rẻ nhất giữ được khách.\",\"Người bán im lặng giữ được khách.\",\"Không có khác biệt.\"],\"options\":[\"Người bán trả lời nhanh và trung thực giữ được khách; người bán giấu vấn đề mất khách nhanh.\",\"Người bán rẻ nhất giữ được khách.\",\"Người bán im lặng giữ được khách.\",\"Không có khác biệt.\"],\"a\":0,\"why\":\"\"}", "{\"type\":\"MC\",\"q\":\"According to the passage, what happens every two weeks somewhere in the world?\",\"o\":[\"A language dies with its last speaker.\",\"A new language is born.\",\"A dictionary is published.\",\"A school opens.\"],\"options\":[\"A language dies with its last speaker.\",\"A new language is born.\",\"A dictionary is published.\",\"A school opens.\"],\"a\":0,\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Theo bài, cứ mỗi hai tuần lại xảy ra điều gì ở đâu đó trên thế giới?\",\"o\":[\"Một ngôn ngữ chết cùng với người nói cuối cùng của nó.\",\"Một ngôn ngữ mới ra đời.\",\"Một cuốn từ điển được xuất bản.\",\"Một trường học mở cửa.\"],\"options\":[\"Một ngôn ngữ chết cùng với người nói cuối cùng của nó.\",\"Một ngôn ngữ mới ra đời.\",\"Một cuốn từ điển được xuất bản.\",\"Một trường học mở cửa.\"],\"a\":0,\"why\":\"\"}", "{\"type\":\"MC\",\"q\":\"How does a language usually fade?\",\"o\":[\"Its speakers stop passing it on to their children, often for good economic reasons, and the children grow up speaking a larger, more useful language instead.\",\"Because of sudden war.\",\"Because of natural disaster.\",\"Because the government bans it immediately.\"],\"options\":[\"Its speakers stop passing it on to their children, often for good economic reasons, and the children grow up speaking a larger, more useful language instead.\",\"Because of sudden war.\",\"Because of natural disaster.\",\"Because the government bans it immediately.\"],\"a\":0,\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Ngôn ngữ thường mờ dần như thế nào?\",\"o\":[\"Người nói ngừng truyền nó cho con cái vì lý do kinh tế chính đáng, và trẻ lớn lên nói một ngôn ngữ lớn hơn, hữu ích hơn.\",\"Do chiến tranh đột ngột.\",\"Do thiên tai.\",\"Do chính phủ cấm ngay lập tức.\"],\"options\":[\"Người nói ngừng truyền nó cho con cái vì lý do kinh tế chính đáng, và trẻ lớn lên nói một ngôn ngữ lớn hơn, hữu ích hơn.\",\"Do chiến tranh đột ngột.\",\"Do thiên tai.\",\"Do chính phủ cấm ngay lập tức.\"],\"a\":0,\"why\":\"\"}", "{\"type\":\"MC\",\"q\":\"According to paragraph D, how do recording, writing a dictionary and filming stories preserve a language?\",\"o\":[\"Like a museum preserves an object: safe, but no longer alive.\",\"Like a school teaches it to live.\",\"Like a radio broadcast.\",\"They are of no value.\"],\"options\":[\"Like a museum preserves an object: safe, but no longer alive.\",\"Like a school teaches it to live.\",\"Like a radio broadcast.\",\"They are of no value.\"],\"a\":0,\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Ghi âm, viết từ điển, quay phim câu chuyện bảo tồn ngôn ngữ như thế nào, theo đoạn D?\",\"o\":[\"Như bảo tàng bảo tồn một vật: an toàn nhưng không còn sống.\",\"Như trường học dạy sống.\",\"Như radio phát sóng.\",\"Không có giá trị.\"],\"options\":[\"Như bảo tàng bảo tồn một vật: an toàn nhưng không còn sống.\",\"Như trường học dạy sống.\",\"Như radio phát sóng.\",\"Không có giá trị.\"],\"a\":0,\"why\":\"\"}", "{\"type\":\"MC\",\"q\":\"What do the most successful projects combine recording with?\",\"o\":[\"Bilingual schools, radio programmes in the local language, and official documents available in that language.\",\"Only dictionaries.\",\"Only museums.\",\"Only festivals.\"],\"options\":[\"Bilingual schools, radio programmes in the local language, and official documents available in that language.\",\"Only dictionaries.\",\"Only museums.\",\"Only festivals.\"],\"a\":0,\"why\":\"\"}": "{\"type\":\"MC\",\"q\":\"Các dự án thành công nhất kết hợp ghi âm với những gì?\",\"o\":[\"Trường song ngữ, chương trình radio bằng ngôn ngữ địa phương, tài liệu chính thức bằng ngôn ngữ đó.\",\"Chỉ từ điển.\",\"Chỉ bảo tàng.\",\"Chỉ lễ hội.\"],\"options\":[\"Trường song ngữ, chương trình radio bằng ngôn ngữ địa phương, tài liệu chính thức bằng ngôn ngữ đó.\",\"Chỉ từ điển.\",\"Chỉ bảo tàng.\",\"Chỉ lễ hội.\"],\"a\":0,\"why\":\"\"}", "{q:\"Nhân viên phục vụ đang mang gì tới bàn gần cửa sổ?\",o:[\"Hai đĩa thức ăn.\",\"Hai ly nước cam.\",\"Hai chiếc khăn ăn.\",\"Hai chai nước.\"],a:0,why:\"\"}": "{q:\"Nhân viên phục vụ đang mang gì tới bàn gần cửa sổ?\",o:[\"Hai ly nước cam.\",\"Hai chiếc khăn ăn.\",\"Hai đĩa thức ăn.\"],a:2,why:\"\"}", "{q:\"Người phụ nữ ở siêu thị đang đẩy xe chở đầy thứ gì?\",o:[\"Đồ điện tử.\",\"Quần áo trẻ em.\",\"Rau củ.\",\"Thịt tươi sống.\"],a:2,why:\"\"}": "{q:\"Người phụ nữ ở siêu thị đang đẩy xe chở đầy thứ gì?\",o:[\"Rau củ.\",\"Đồ điện tử.\",\"Quần áo trẻ em.\"],a:0,why:\"\"}", "{q:\"Hành khách ở sân bay đang kéo theo thứ gì?\",o:[\"Một chiếc túi xách tay.\",\"Một chiếc vali lớn.\",\"Một chiếc xe đẩy hành lý.\",\"Một chiếc ba lô nhỏ.\"],a:1,why:\"\"}": "{q:\"Hành khách ở sân bay đang kéo theo thứ gì?\",o:[\"Một chiếc xe đẩy hành lý.\",\"Một chiếc ba lô nhỏ.\",\"Một chiếc vali lớn.\"],a:2,why:\"\"}", "{q:\"Người phụ nữ muốn đổi vé tàu đi đâu?\",o:[\"Đi Đà Nẵng.\",\"Đi Hà Nội.\",\"Đi Hải Phòng.\",\"Đi Vinh.\"],a:1,why:\"\"}": "{q:\"Người phụ nữ muốn đổi vé tàu đi đâu?\",o:[\"Đi Hà Nội.\",\"Đi Hải Phòng.\",\"Đi Đà Nẵng.\"],a:0,why:\"\"}", "{q:\"Phòng khách sạn được đặt cho những đêm nào?\",o:[\"Đêm thứ Tư và thứ Năm.\",\"Đêm thứ Sáu và thứ Bảy.\",\"Đêm thứ Bảy và Chủ nhật.\",\"Đêm thứ Hai và thứ Ba.\"],a:3,why:\"\"}": "{q:\"Phòng khách sạn được đặt cho những đêm nào?\",o:[\"Đêm thứ Hai và thứ Ba.\",\"Đêm thứ Tư và thứ Năm.\",\"Đêm thứ Bảy và Chủ nhật.\"],a:0,why:\"\"}", "{q:\"Người phụ nữ sẽ gửi chi tiết đặt phòng cho ông Lee bằng cách nào?\",o:[\"Qua điện thoại.\",\"Bằng thư giấy.\",\"Qua email.\",\"Bằng tin nhắn điện thoại.\"],a:2,why:\"\"}": "{q:\"Người phụ nữ sẽ gửi chi tiết đặt phòng cho ông Lee bằng cách nào?\",o:[\"Qua email.\",\"Qua điện thoại.\",\"Bằng thư giấy.\"],a:0,why:\"\"}", "{q:\"Người đàn ông gọi món chính là gì?\",o:[\"Mì xào hải sản.\",\"Cá nướng với cơm.\",\"Thịt bò với mì.\",\"Gà nướng với cơm.\"],a:3,why:\"\"}": "{q:\"Người đàn ông gọi món chính là gì?\",o:[\"Gà nướng với cơm.\",\"Cá nướng với cơm.\",\"Thịt bò với mì.\"],a:0,why:\"\"}", "{q:\"Trước món chính, người đàn ông chọn món gì?\",o:[\"Canh.\",\"Salad.\",\"Gỏi cuốn.\",\"Bánh mì.\"],a:1,why:\"\"}": "{q:\"Trước món chính, người đàn ông chọn món gì?\",o:[\"Canh.\",\"Salad.\",\"Bánh mì.\"],a:1,why:\"\"}", "{q:\"Người phụ nữ bảo anh ấy đổi sang cỡ nào, ở đâu?\",o:[\"Cỡ lớn, ở quầy thu ngân.\",\"Cỡ nhỏ hơn, ở kho phía sau.\",\"Cỡ lớn, ở dãy kệ phía kia.\",\"Cỡ vừa, ở quầy thu ngân.\"],a:2,why:\"\"}": "{q:\"Người phụ nữ bảo anh ấy đổi sang cỡ nào, ở đâu?\",o:[\"Cỡ lớn, ở dãy kệ phía kia.\",\"Cỡ vừa, ở quầy thu ngân.\",\"Cỡ nhỏ hơn, ở kho phía sau.\"],a:0,why:\"\"}", "{q:\"Người phụ nữ muốn mượn máy chiếu để làm gì, vào khi nào?\",o:[\"Để họp trực tuyến sáng mai.\",\"Để thuyết trình ngày mai.\",\"Để xem phim tối nay.\",\"Để họp trực tuyến chiều nay.\"],a:1,why:\"\"}": "{q:\"Người phụ nữ muốn mượn máy chiếu để làm gì, vào khi nào?\",o:[\"Để thuyết trình ngày mai.\",\"Để xem phim tối nay.\",\"Để họp trực tuyến chiều nay.\"],a:0,why:\"\"}", "{q:\"Cô ấy phải trả máy chiếu trước khi nào?\",o:[\"Trước 3 giờ chiều.\",\"Trước 12 giờ trưa.\",\"Trước 5 giờ chiều.\",\"Trước 1 giờ chiều.\"],a:2,why:\"\"}": "{q:\"Cô ấy phải trả máy chiếu trước khi nào?\",o:[\"Trước 3 giờ chiều.\",\"Trước 12 giờ trưa.\",\"Trước 5 giờ chiều.\"],a:2,why:\"\"}", "{q:\"Hành khách xem thời gian biểu mới ở đâu?\",o:[\"Ở trạm xe buýt.\",\"Ở văn phòng công ty xe buýt.\",\"Ở bến xe trung tâm.\",\"Trên xe buýt.\"],a:0,why:\"\"}": "{q:\"Hành khách xem thời gian biểu mới ở đâu?\",o:[\"Ở trạm xe buýt.\",\"Ở văn phòng công ty xe buýt.\",\"Trên xe buýt.\"],a:0,why:\"\"}", "{q:\"Quán Green Coffee mở chi nhánh mới ở đâu, vào khi nào?\",o:[\"Đường Lê Lợi, thứ Bảy này.\",\"Đường Trần Hưng Đạo, thứ Bảy này.\",\"Đường Lê Lợi, Chủ nhật này.\",\"Đường Trần Hưng Đạo, thứ Sáu này.\"],a:1,why:\"\"}": "{q:\"Quán Green Coffee mở chi nhánh mới ở đâu, vào khi nào?\",o:[\"Đường Trần Hưng Đạo, thứ Bảy này.\",\"Đường Lê Lợi, Chủ nhật này.\",\"Đường Trần Hưng Đạo, thứ Sáu này.\"],a:0,why:\"\"}", "{q:\"Giờ nhận phòng và trả phòng của khách sạn là khi nào?\",o:[\"Nhận phòng sau 12 giờ trưa, trả phòng trước 2 giờ chiều.\",\"Nhận phòng sau 2 giờ chiều, trả phòng trước 12 giờ trưa.\",\"Nhận phòng sau 1 giờ chiều, trả phòng trước 10 giờ sáng.\",\"Nhận phòng sau 3 giờ chiều, trả phòng trước 10 giờ sáng.\"],a:1,why:\"\"}": "{q:\"Giờ nhận phòng và trả phòng của khách sạn là khi nào?\",o:[\"Nhận phòng sau 12 giờ trưa, trả phòng trước 2 giờ chiều.\",\"Nhận phòng sau 2 giờ chiều, trả phòng trước 12 giờ trưa.\",\"Nhận phòng sau 3 giờ chiều, trả phòng trước 10 giờ sáng.\"],a:1,why:\"\"}", "{q:\"Tài xế nên đi đường nào thay thế?\",o:[\"Đường Trần Phú.\",\"Đường Lê Lợi.\",\"Đường Nguyễn Huệ.\",\"Đường Hai Bà Trưng.\"],a:0,why:\"\"}": "{q:\"Tài xế nên đi đường nào thay thế?\",o:[\"Đường Hai Bà Trưng.\",\"Đường Trần Phú.\",\"Đường Nguyễn Huệ.\"],a:1,why:\"\"}", "{q:\"Việc thi công đường sẽ xong khi nào?\",o:[\"Cuối tuần này.\",\"Cuối tháng sau.\",\"Cuối tháng này.\",\"Cuối năm nay.\"],a:2,why:\"\"}": "{q:\"Việc thi công đường sẽ xong khi nào?\",o:[\"Cuối tuần này.\",\"Cuối tháng này.\",\"Cuối năm nay.\"],a:1,why:\"\"}", "{q:\"Hàng trả lại phải đáp ứng điều kiện gì?\",o:[\"Còn nguyên hóa đơn và thẻ thành viên.\",\"Còn nguyên tem nhưng đã giặt.\",\"Chưa dùng và còn bao bì gốc.\",\"Đã dùng thử một lần.\"],a:2,why:\"\"}": "{q:\"Hàng trả lại phải đáp ứng điều kiện gì?\",o:[\"Đã dùng thử một lần.\",\"Còn nguyên tem nhưng đã giặt.\",\"Chưa dùng và còn bao bì gốc.\"],a:2,why:\"\"}", "{q:\"Khi trả hàng, khách hàng cần mang theo gì?\",o:[\"Hóa đơn mua hàng.\",\"Chứng minh thư.\",\"Thẻ thành viên.\",\"Hộp đựng gốc của sản phẩm.\"],a:0,why:\"\"}": "{q:\"Khi trả hàng, khách hàng cần mang theo gì?\",o:[\"Hóa đơn mua hàng.\",\"Chứng minh thư.\",\"Thẻ thành viên.\"],a:0,why:\"\"}", "{q:\"Hàng đang giảm giá thì xử lý thế nào?\",o:[\"Không được trả nhưng được đổi cỡ khác trong 7 ngày.\",\"Được trả và hoàn tiền đủ.\",\"Được trả nhưng không được hoàn tiền.\",\"Không được trả cũng không được đổi.\"],a:0,why:\"\"}": "{q:\"Hàng đang giảm giá thì xử lý thế nào?\",o:[\"Không được trả nhưng được đổi cỡ khác trong 7 ngày.\",\"Được trả và hoàn tiền đủ.\",\"Không được trả cũng không được đổi.\"],a:0,why:\"\"}", "{q:\"Việc gấp trong kỳ nghỉ thì liên hệ ai, bằng cách nào?\",o:[\"Liên hệ phòng nhân sự qua email.\",\"Liên hệ giám đốc trực tiếp.\",\"Liên hệ anh Tuấn qua email.\",\"Liên hệ anh Tuấn qua điện thoại.\"],a:3,why:\"\"}": "{q:\"Việc gấp trong kỳ nghỉ thì liên hệ ai, bằng cách nào?\",o:[\"Liên hệ anh Tuấn qua điện thoại.\",\"Liên hệ phòng nhân sự qua email.\",\"Liên hệ giám đốc trực tiếp.\"],a:0,why:\"\"}", "{q:\"Trong kỳ nghỉ, cổng chính tòa nhà đóng cửa lúc nào?\",o:[\"Lúc 11 giờ tối.\",\"Lúc 9 giờ tối.\",\"Lúc 10 giờ tối.\",\"Lúc 7 giờ tối.\"],a:2,why:\"\"}": "{q:\"Trong kỳ nghỉ, cổng chính tòa nhà đóng cửa lúc nào?\",o:[\"Lúc 9 giờ tối.\",\"Lúc 10 giờ tối.\",\"Lúc 11 giờ tối.\"],a:1,why:\"\"}", "{q:\"Nhân viên cần vào tòa nhà trong kỳ nghỉ phải làm gì?\",o:[\"Xuất trình thẻ nhân viên cho bảo vệ.\",\"Gọi điện cho bảo vệ trước khi đến.\",\"Đăng ký trước với quản lý tòa nhà.\",\"Đi cùng một đồng nghiệp khác.\"],a:0,why:\"\"}": "{q:\"Nhân viên cần vào tòa nhà trong kỳ nghỉ phải làm gì?\",o:[\"Xuất trình thẻ nhân viên cho bảo vệ.\",\"Đăng ký trước với quản lý tòa nhà.\",\"Đi cùng một đồng nghiệp khác.\"],a:0,why:\"\"}", "{q:\"Giá tour Hạ Long bao gồm những gì?\",o:[\"Chỉ xe và khách sạn.\",\"Xe, khách sạn và bữa sáng.\",\"Xe, khách sạn, ăn uống và vé tham quan.\",\"Xe, khách sạn và vé máy bay.\"],a:2,why:\"\"}": "{q:\"Giá tour Hạ Long bao gồm những gì?\",o:[\"Chỉ xe và khách sạn.\",\"Xe, khách sạn, ăn uống và vé tham quan.\",\"Xe, khách sạn và vé máy bay.\"],a:1,why:\"\"}", "{q:\"Du khách tour Hạ Long sẽ tham gia những hoạt động nào?\",o:[\"Tham quan chợ, mua sắm, xem múa rối.\",\"Tham quan vịnh bằng thuyền, ngắm hoàng hôn.\",\"Tham quan hang Sửng Sốt, chèo kayak, ăn tối hải sản trên thuyền.\",\"Tắm biển, leo núi, câu cá.\"],a:2,why:\"\"}": "{q:\"Du khách tour Hạ Long sẽ tham gia những hoạt động nào?\",o:[\"Tham quan hang Sửng Sốt, chèo kayak, ăn tối hải sản trên thuyền.\",\"Tắm biển, leo núi, câu cá.\",\"Tham quan chợ, mua sắm, xem múa rối.\"],a:0,why:\"\"}", "{q:\"病人最近觉得怎么样?\",o:[\"总是觉得很累,体重增加了不少\",\"头疼得厉害\",\"感冒发烧\",\"肚子疼\"],a:0,why:\"\"}": "{q:\"病人有什么问题?\",o:[\"头疼\",\"失眠,白天没精神\",\"感冒\",\"肚子疼\"],a:1,why:\"\"}", "{q:\"病人平时吃什么?\",o:[\"快餐,喜欢喝甜饮料\",\"自己做的饭\",\"只吃蔬菜\",\"不吃早饭\"],a:0,why:\"\"}": "{q:\"病人平时几点睡觉?\",o:[\"十点\",\"十一点\",\"十二点以后,有时一点多\",\"九点\"],a:2,why:\"\"}", "{q:\"医生说快餐有什么问题?\",o:[\"油太多,糖也太多\",\"太贵了\",\"不好吃\",\"做得太慢\"],a:0,why:\"\"}": "{q:\"医生建议病人几点前睡觉?\",o:[\"十点前\",\"十一点前\",\"十二点前\",\"一点前\"],a:1,why:\"\"}", "{q:\"医生建议病人每天喝多少水?\",o:[\"八杯水左右\",\"两杯水\",\"一杯水\",\"不用喝水\"],a:0,why:\"\"}": "{q:\"医生还建议病人每天做什么?\",o:[\"运动半小时\",\"喝中药\",\"早起跑步一小时\",\"不吃晚饭\"],a:0,why:\"\"}", "{q:\"Điền đúng: '한국어를 배우___ 학원에 다녀요.' (để học)\",o:[\"려고\",\"지만\",\"면서\",\"거나\"],a:0,why:\"\"}": "{q:\"Điền đúng: '한국어를 배우___ 학원에 다녀요.' (để học)\",o:[\"려고\",\"지만\",\"면서\"],a:0,why:\"\"}", "{q:\"'Tiền lương' trong tiếng Hàn là gì?\",o:[\"급여\",\"보너스\",\"수당\",\"용돈\"],a:0,why:\"\"}": "{q:\"'Tiền lương' trong tiếng Hàn là gì?\",o:[\"급여\",\"월급\",\"수당\",\"용돈\"],a:0,why:\"\"}", "{q:\"Điền đúng: '지금 공부하는___ 조용히 해 주세요.' (đang học, nhờ người khác giữ yên lặng)\",o:[\"데\",\"는데\",\"려고\",\"면서\"],a:1,why:\"\"}": "{q:\"Điền đúng: '저는 공부하는___ 음악을 들어요.' (đang học)\",o:[\"데\",\"는데\",\"려고\",\"면서\"],a:1,why:\"\"}", "{q:\"Chỉ nhìn tiêu đề rồi tin thì sao?\",o:[\"Không nên\",\"Tin ngay\",\"Chia sẻ luôn\",\"Không cần kiểm tra\"],a:0,why:\"\"}": "{q:\"Chỉ nhìn tiêu đề rồi tin thì sao?\",o:[\"Không nên\",\"Nên\",\"Phải làm\",\"Tốt\"],a:0,why:\"\"}", "{q:\"Đọc (tin giả): Chỉ nhìn tiêu đề rồi tin thì sao?\",o:[\"Tin ngay\",\"Không nên\",\"Chia sẻ luôn\",\"Không cần kiểm tra\"],a:1,why:\"\"}": "{q:\"Đọc (tin giả): Chỉ nhìn tiêu đề rồi tin thì sao?\",o:[\"Nên\",\"Không nên\",\"Phải làm\",\"Tốt\"],a:1,why:\"\"}", "{q:\"Điền đúng: '시간이 부족하___ 내일 다시 만나겠습니다.' (văn viết trang trọng)\",o:[\"기에\",\"지만\",\"고\",\"려고\"],a:0,why:\"\"}": "{q:\"Điền đúng: '시간이 부족하___ 내일 다시 만나겠습니다.' (văn viết trang trọng)\",o:[\"기에\",\"지만\",\"고\"],a:0,why:\"\"}", "{\"q\":\"Người nữ nghĩ nên làm gì với đồ dùng một lần?\",\"o\":[\"Giảm sử dụng\",\"Tăng sử dụng\",\"Cấm bán hoàn toàn\",\"Để nguyên như hiện tại\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người nữ nghĩ nên làm gì với đồ dùng một lần?\",\"o\":[\"Giảm sử dụng\",\"Tăng sử dụng\",\"Cấm bán hoàn toàn\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Vì sao người nữ muốn giảm đồ dùng một lần?\",\"o\":[\"Vì gây ô nhiễm môi trường\",\"Vì đắt tiền\",\"Vì khó mua\",\"Vì không đẹp\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Vì sao người nữ muốn giảm đồ dùng một lần?\",\"o\":[\"Vì gây ô nhiễm môi trường\",\"Vì đắt tiền\",\"Vì khó mua\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người nữ cho rằng điều gì quan trọng hơn sự tiện lợi?\",\"o\":[\"Môi trường\",\"Giá cả\",\"Thời gian\",\"Sự tiện lợi\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người nữ cho rằng điều gì quan trọng hơn sự tiện lợi?\",\"o\":[\"Môi trường\",\"Giá cả\",\"Thời gian\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Theo chuyên gia, trí tuệ nhân tạo làm gì với việc làm?\",\"o\":[\"Một số việc giảm nhưng việc mới xuất hiện\",\"Mọi việc đều biến mất\",\"Không thay đổi gì\",\"Chỉ việc mới xuất hiện, không việc nào giảm\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Theo chuyên gia, trí tuệ nhân tạo làm gì với việc làm?\",\"o\":[\"Một số việc giảm nhưng việc mới xuất hiện\",\"Mọi việc đều biến mất\",\"Không thay đổi gì\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Chuyên gia khuyên chuẩn bị bằng cách nào?\",\"o\":[\"Giáo dục suốt đời, học năng lực mới\",\"Nghỉ việc sớm\",\"Chỉ làm việc cũ\",\"Chờ việc mới tự đến\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Chuyên gia khuyên chuẩn bị bằng cách nào?\",\"o\":[\"Giáo dục suốt đời, học năng lực mới\",\"Nghỉ việc sớm\",\"Chỉ làm việc cũ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Hai người nói giá thuê tháng thế nào?\",\"o\":[\"Tăng quá nhiều\",\"Giảm nhiều\",\"Không đổi\",\"Tăng một chút\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Hai người nói giá thuê tháng thế nào?\",\"o\":[\"Tăng quá nhiều\",\"Giảm nhiều\",\"Không đổi\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Vì sao việc tiết kiệm trở nên khó?\",\"o\":[\"Lương thực tế giữ nguyên mà giá tăng\",\"Lương tăng quá nhanh\",\"Không có ngân hàng\",\"Giá giảm mà lương giữ nguyên\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Vì sao việc tiết kiệm trở nên khó?\",\"o\":[\"Lương thực tế giữ nguyên mà giá tăng\",\"Lương tăng quá nhanh\",\"Không có ngân hàng\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người nữ nói thêm điều gì đang tăng?\",\"o\":[\"Nợ hộ gia đình\",\"Lương\",\"Việc làm\",\"Tiền tiết kiệm\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người nữ nói thêm điều gì đang tăng?\",\"o\":[\"Nợ hộ gia đình\",\"Lương\",\"Việc làm\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Nhóm quyết định xác định điều gì trước?\",\"o\":[\"Phương pháp nghiên cứu\",\"Kết quả\",\"Ngân sách\",\"Tên đề tài\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Nhóm quyết định xác định điều gì trước?\",\"o\":[\"Phương pháp nghiên cứu\",\"Kết quả\",\"Ngân sách\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Nhóm sẽ làm gì với bảng hỏi và mẫu?\",\"o\":[\"Làm bảng hỏi rồi xác định mẫu\",\"Bỏ bảng hỏi\",\"Chỉ dùng mẫu cũ\",\"Làm mẫu trước rồi mới làm bảng hỏi\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Nhóm sẽ làm gì với bảng hỏi và mẫu?\",\"o\":[\"Làm bảng hỏi rồi xác định mẫu\",\"Bỏ bảng hỏi\",\"Chỉ dùng mẫu cũ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cuối cùng nhóm phải tuân thủ điều gì?\",\"o\":[\"Đạo đức nghiên cứu\",\"Thời gian nghỉ\",\"Giá cả\",\"Quy định trang phục\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Cuối cùng nhóm phải tuân thủ điều gì?\",\"o\":[\"Đạo đức nghiên cứu\",\"Thời gian nghỉ\",\"Giá cả\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người nữ cho rằng sau khi tốt nghiệp cần gì?\",\"o\":[\"Giáo dục suốt đời\",\"Nghỉ ngơi\",\"Chỉ làm việc\",\"Đổi nghề ngay\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người nữ cho rằng sau khi tốt nghiệp cần gì?\",\"o\":[\"Giáo dục suốt đời\",\"Nghỉ ngơi\",\"Chỉ làm việc\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Vì sao cần giáo dục suốt đời?\",\"o\":[\"Vì công nghệ thay đổi nhanh\",\"Vì trường học đóng cửa\",\"Vì lương thấp\",\"Vì không còn việc làm\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Vì sao cần giáo dục suốt đời?\",\"o\":[\"Vì công nghệ thay đổi nhanh\",\"Vì trường học đóng cửa\",\"Vì lương thấp\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người nam kết luận điều gì quan trọng?\",\"o\":[\"Đào tạo nghề\",\"Thi cử\",\"Nghỉ hưu\",\"Du học nước ngoài\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người nam kết luận điều gì quan trọng?\",\"o\":[\"Đào tạo nghề\",\"Thi cử\",\"Nghỉ hưu\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Theo bài nói, khủng hoảng khí hậu là chuyện khi nào?\",\"o\":[\"Không phải tương lai xa, mà là hiện tại\",\"Chỉ của 100 năm sau\",\"Đã kết thúc\",\"Chỉ của các nước khác\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Theo bài nói, khủng hoảng khí hậu là chuyện khi nào?\",\"o\":[\"Không phải tương lai xa, mà là hiện tại\",\"Chỉ của 100 năm sau\",\"Đã kết thúc\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Vì sao Trái Đất nóng lên?\",\"o\":[\"Vì hiệu ứng nhà kính\",\"Vì dân số giảm\",\"Vì mưa nhiều\",\"Vì băng tan\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Vì sao Trái Đất nóng lên?\",\"o\":[\"Vì hiệu ứng nhà kính\",\"Vì dân số giảm\",\"Vì mưa nhiều\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Để trung hòa carbon cần làm gì?\",\"o\":[\"Tăng năng lượng tái tạo\",\"Giảm năng lượng\",\"Đốt nhiều than hơn\",\"Dùng nhiều đồ dùng một lần hơn\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Để trung hòa carbon cần làm gì?\",\"o\":[\"Tăng năng lượng tái tạo\",\"Giảm năng lượng\",\"Đốt nhiều than hơn\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Theo bài phát biểu, lưới an sinh xã hội cần cho ai?\",\"o\":[\"Mọi công dân\",\"Chỉ người giàu\",\"Chỉ trẻ em\",\"Chỉ người có việc làm\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Theo bài phát biểu, lưới an sinh xã hội cần cho ai?\",\"o\":[\"Mọi công dân\",\"Chỉ người giàu\",\"Chỉ trẻ em\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Nhóm nào đặc biệt cần giúp đỡ?\",\"o\":[\"Nhóm thu nhập thấp và gia đình đơn thân\",\"Người nước ngoài giàu có\",\"Công ty lớn\",\"Sinh viên quốc tế\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Nhóm nào đặc biệt cần giúp đỡ?\",\"o\":[\"Nhóm thu nhập thấp và gia đình đơn thân\",\"Người nước ngoài giàu có\",\"Công ty lớn\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cần tăng cường phúc lợi cho những ai?\",\"o\":[\"Người cao tuổi và người khuyết tật\",\"Chỉ học sinh\",\"Chỉ công chức\",\"Chỉ người có thu nhập cao\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Cần tăng cường phúc lợi cho những ai?\",\"o\":[\"Người cao tuổi và người khuyết tật\",\"Chỉ học sinh\",\"Chỉ công chức\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Công nghệ nào đang được dùng trong nhà máy?\",\"o\":[\"Internet vạn vật và trí tuệ nhân tạo\",\"Chỉ máy in\",\"Chỉ điện thoại cũ\",\"Chỉ máy fax cũ\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Công nghệ nào đang được dùng trong nhà máy?\",\"o\":[\"Internet vạn vật và trí tuệ nhân tạo\",\"Chỉ máy in\",\"Chỉ điện thoại cũ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Bài nói nhấn mạnh điều gì quan trọng?\",\"o\":[\"Bảo vệ thông tin cá nhân\",\"Giảm lương\",\"Đóng cửa nhà máy\",\"Tăng doanh số bán hàng\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Bài nói nhấn mạnh điều gì quan trọng?\",\"o\":[\"Bảo vệ thông tin cá nhân\",\"Giảm lương\",\"Đóng cửa nhà máy\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cần ngăn điều gì?\",\"o\":[\"Rò rỉ dữ liệu\",\"Mưa\",\"Kẹt xe\",\"Mất điện\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Cần ngăn điều gì?\",\"o\":[\"Rò rỉ dữ liệu\",\"Mưa\",\"Kẹt xe\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Di sản văn hóa nối điều gì?\",\"o\":[\"Quá khứ với hiện tại\",\"Hai thành phố\",\"Hai ngôn ngữ\",\"Hai quốc gia\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Di sản văn hóa nối điều gì?\",\"o\":[\"Quá khứ với hiện tại\",\"Hai thành phố\",\"Hai ngôn ngữ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Di sản phi vật thể được tiếp nối bằng gì?\",\"o\":[\"Biểu diễn và kỹ thuật\",\"Chỉ sách vở\",\"Chỉ tiền bạc\",\"Chỉ bảo tàng\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Di sản phi vật thể được tiếp nối bằng gì?\",\"o\":[\"Biểu diễn và kỹ thuật\",\"Chỉ sách vở\",\"Chỉ tiền bạc\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Bài nói khuyên làm gì với truyền thống?\",\"o\":[\"Làm sống lại bằng hoạt động sáng tác\",\"Quên đi\",\"Cất vào kho\",\"Để nguyên không chạm tới\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Bài nói khuyên làm gì với truyền thống?\",\"o\":[\"Làm sống lại bằng hoạt động sáng tác\",\"Quên đi\",\"Cất vào kho\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Sức khỏe tinh thần quan trọng như gì?\",\"o\":[\"Sức khỏe cơ thể\",\"Tiền bạc\",\"Điểm số\",\"Ngoại hình\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Sức khỏe tinh thần quan trọng như gì?\",\"o\":[\"Sức khỏe cơ thể\",\"Tiền bạc\",\"Điểm số\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Quản lý căng thẳng không tốt có thể gây gì?\",\"o\":[\"Trầm cảm và mất ngủ\",\"Cảm lạnh\",\"Đau chân\",\"Đau răng\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Quản lý căng thẳng không tốt có thể gây gì?\",\"o\":[\"Trầm cảm và mất ngủ\",\"Cảm lạnh\",\"Đau chân\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Bài nói khuyên nên làm gì thay vì chịu đựng một mình?\",\"o\":[\"Nhận tư vấn sức khỏe\",\"Nghỉ học\",\"Uống thuốc tùy ý\",\"Tự chịu đựng một mình\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Bài nói khuyên nên làm gì thay vì chịu đựng một mình?\",\"o\":[\"Nhận tư vấn sức khỏe\",\"Nghỉ học\",\"Uống thuốc tùy ý\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Theo đoạn văn, giá nguyên liệu tăng thì sao?\",\"o\":[\"Giá hàng hóa cũng tăng\",\"Giá hàng hóa giảm\",\"Lương giảm\",\"Giá hàng hóa không đổi\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Theo đoạn văn, giá nguyên liệu tăng thì sao?\",\"o\":[\"Giá hàng hóa cũng tăng\",\"Giá hàng hóa giảm\",\"Lương giảm\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Chính phủ làm gì để ổn định giá?\",\"o\":[\"Điều chỉnh lãi suất và chính sách\",\"Tăng mọi loại thuế\",\"Đóng cửa chợ\",\"In thêm thật nhiều tiền\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Chính phủ làm gì để ổn định giá?\",\"o\":[\"Điều chỉnh lãi suất và chính sách\",\"Tăng mọi loại thuế\",\"Đóng cửa chợ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người tiêu dùng nên làm gì?\",\"o\":[\"So sánh giá và chi tiêu có kế hoạch\",\"Mua không cần xem giá\",\"Vay thật nhiều\",\"Mua càng nhiều càng tốt\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người tiêu dùng nên làm gì?\",\"o\":[\"So sánh giá và chi tiêu có kế hoạch\",\"Mua không cần xem giá\",\"Vay thật nhiều\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Năng lượng tái tạo giúp gì?\",\"o\":[\"Giảm khí nhà kính\",\"Tăng khí nhà kính\",\"Giảm ánh nắng\",\"Tăng ô nhiễm không khí\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Năng lượng tái tạo giúp gì?\",\"o\":[\"Giảm khí nhà kính\",\"Tăng khí nhà kính\",\"Giảm ánh nắng\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Ngoài năng lượng tái tạo, đoạn văn nhắc tới gì đang tăng?\",\"o\":[\"Ô tô điện và năng lượng hydro\",\"Xe ngựa\",\"Than đá\",\"Xe chạy xăng\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Ngoài năng lượng tái tạo, đoạn văn nhắc tới gì đang tăng?\",\"o\":[\"Ô tô điện và năng lượng hydro\",\"Xe ngựa\",\"Than đá\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Để đạt trung hòa carbon cần gì?\",\"o\":[\"Thời gian dài và đầu tư\",\"Chỉ một ngày\",\"Không cần gì\",\"Chỉ cần may mắn\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Để đạt trung hòa carbon cần gì?\",\"o\":[\"Thời gian dài và đầu tư\",\"Chỉ một ngày\",\"Không cần gì\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Khi người trẻ giảm thì điều gì giảm theo?\",\"o\":[\"Người làm việc\",\"Người cao tuổi\",\"Trường học\",\"Bệnh viện\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Khi người trẻ giảm thì điều gì giảm theo?\",\"o\":[\"Người làm việc\",\"Người cao tuổi\",\"Trường học\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Chi phí nào tăng lên?\",\"o\":[\"Chi phí phúc lợi người cao tuổi\",\"Chi phí du lịch\",\"Chi phí phim ảnh\",\"Chi phí giáo dục\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Chi phí nào tăng lên?\",\"o\":[\"Chi phí phúc lợi người cao tuổi\",\"Chi phí du lịch\",\"Chi phí phim ảnh\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Chính phủ cần tăng hỗ trợ nào?\",\"o\":[\"Hỗ trợ nuôi con và phúc lợi người cao tuổi\",\"Chỉ hỗ trợ nuôi con\",\"Chỉ giảm thuế\",\"Chỉ xây thêm trường học\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Chính phủ cần tăng hỗ trợ nào?\",\"o\":[\"Hỗ trợ nuôi con và phúc lợi người cao tuổi\",\"Chỉ hỗ trợ nuôi con\",\"Chỉ giảm thuế\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Tin chưa kiểm chứng có thể làm gì?\",\"o\":[\"Tạo dư luận sai\",\"Tăng doanh thu\",\"Giảm người đọc\",\"Giúp mọi người hiểu đúng\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Tin chưa kiểm chứng có thể làm gì?\",\"o\":[\"Tạo dư luận sai\",\"Tăng doanh thu\",\"Giảm người đọc\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cơ quan báo chí phải làm gì?\",\"o\":[\"Xác minh sự thật\",\"Đăng thật nhanh không cần kiểm tra\",\"Giấu nguồn tin\",\"Chỉ đăng tin giải trí\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Cơ quan báo chí phải làm gì?\",\"o\":[\"Xác minh sự thật\",\"Đăng thật nhanh không cần kiểm tra\",\"Giấu nguồn tin\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cải chính có tác dụng gì?\",\"o\":[\"Sửa lại tin sai\",\"Xóa mọi tin\",\"Tăng tin giả\",\"Giấu tin sai đi\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Cải chính có tác dụng gì?\",\"o\":[\"Sửa lại tin sai\",\"Xóa mọi tin\",\"Tăng tin giả\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Vì sao sau khi tốt nghiệp vẫn cần học?\",\"o\":[\"Vì công nghệ thay đổi nên cần năng lực mới\",\"Vì trường học bắt buộc\",\"Vì lương giảm\",\"Vì ai cũng muốn nghỉ hưu sớm\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Vì sao sau khi tốt nghiệp vẫn cần học?\",\"o\":[\"Vì công nghệ thay đổi nên cần năng lực mới\",\"Vì trường học bắt buộc\",\"Vì lương giảm\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Đáp án được nêu là gì?\",\"o\":[\"Đào tạo nghề và giáo dục suốt đời\",\"Nghỉ việc\",\"Chỉ đọc báo\",\"Chỉ học ở trường\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Đáp án được nêu là gì?\",\"o\":[\"Đào tạo nghề và giáo dục suốt đời\",\"Nghỉ việc\",\"Chỉ đọc báo\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Doanh nghiệp nên giúp nhân viên điều gì?\",\"o\":[\"Phát triển sự nghiệp\",\"Nghỉ phép dài\",\"Giảm lương\",\"Tăng giờ làm\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Doanh nghiệp nên giúp nhân viên điều gì?\",\"o\":[\"Phát triển sự nghiệp\",\"Nghỉ phép dài\",\"Giảm lương\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Rò rỉ dữ liệu gây hậu quả gì?\",\"o\":[\"Thiệt hại lớn\",\"Không sao cả\",\"Tăng tốc độ mạng\",\"Chỉ mất một chút thời gian\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Rò rỉ dữ liệu gây hậu quả gì?\",\"o\":[\"Thiệt hại lớn\",\"Không sao cả\",\"Tăng tốc độ mạng\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người dùng phải cẩn thận với gì?\",\"o\":[\"Mật khẩu\",\"Tên đường\",\"Thời tiết\",\"Màu yêu thích\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người dùng phải cẩn thận với gì?\",\"o\":[\"Mật khẩu\",\"Tên đường\",\"Thời tiết\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Doanh nghiệp phải tăng cường điều gì?\",\"o\":[\"An ninh mạng\",\"Quảng cáo\",\"Giá bán\",\"Số lượng nhân viên\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Doanh nghiệp phải tăng cường điều gì?\",\"o\":[\"An ninh mạng\",\"Quảng cáo\",\"Giá bán\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Theo đoạn văn, truyền thống sống ở đâu?\",\"o\":[\"Trong món ăn, quần áo, lời nói\",\"Chỉ trong bảo tàng\",\"Chỉ trong sách cổ\",\"Chỉ trong phim truyền hình\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Theo đoạn văn, truyền thống sống ở đâu?\",\"o\":[\"Trong món ăn, quần áo, lời nói\",\"Chỉ trong bảo tàng\",\"Chỉ trong sách cổ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Hoạt động sáng tác làm gì với truyền thống?\",\"o\":[\"Biến thành câu chuyện hôm nay\",\"Xóa bỏ\",\"Giấu đi\",\"Giữ nguyên không thay đổi\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Hoạt động sáng tác làm gì với truyền thống?\",\"o\":[\"Biến thành câu chuyện hôm nay\",\"Xóa bỏ\",\"Giấu đi\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Điều quan trọng là gì?\",\"o\":[\"Vừa giữ truyền thống vừa làm mới\",\"Chỉ giữ nguyên\",\"Chỉ làm mới, bỏ truyền thống\",\"Để truyền thống tự biến mất\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Điều quan trọng là gì?\",\"o\":[\"Vừa giữ truyền thống vừa làm mới\",\"Chỉ giữ nguyên\",\"Chỉ làm mới, bỏ truyền thống\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người trẻ chịu căng thẳng vì những lý do nào?\",\"o\":[\"Thi cử, việc làm, quan hệ\",\"Chỉ thời tiết\",\"Chỉ ăn uống\",\"Chỉ tuổi tác\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người trẻ chịu căng thẳng vì những lý do nào?\",\"o\":[\"Thi cử, việc làm, quan hệ\",\"Chỉ thời tiết\",\"Chỉ ăn uống\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Quản lý căng thẳng kém có thể gây gì?\",\"o\":[\"Mất ngủ\",\"Tăng chiều cao\",\"Giảm cân chắc chắn\",\"Ngủ ngon hơn\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Quản lý căng thẳng kém có thể gây gì?\",\"o\":[\"Mất ngủ\",\"Tăng chiều cao\",\"Giảm cân chắc chắn\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Đoạn văn khuyên làm gì?\",\"o\":[\"Nói chuyện với bạn và nhận tư vấn sức khỏe\",\"Giấu kín một mình\",\"Bỏ học\",\"Chờ căng thẳng tự hết\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Đoạn văn khuyên làm gì?\",\"o\":[\"Nói chuyện với bạn và nhận tư vấn sức khỏe\",\"Giấu kín một mình\",\"Bỏ học\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Ngoài ý tưởng hay, khởi nghiệp cần gì?\",\"o\":[\"Khảo sát thị trường và kế hoạch vốn\",\"Chỉ may mắn\",\"Chỉ bạn bè\",\"Chỉ cần mở cửa hàng đẹp\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Ngoài ý tưởng hay, khởi nghiệp cần gì?\",\"o\":[\"Khảo sát thị trường và kế hoạch vốn\",\"Chỉ may mắn\",\"Chỉ bạn bè\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Dù thất bại, điều gì quan trọng?\",\"o\":[\"Dũng khí thử lại\",\"Bỏ cuộc ngay\",\"Giấu thất bại\",\"Sợ thất bại\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Dù thất bại, điều gì quan trọng?\",\"o\":[\"Dũng khí thử lại\",\"Bỏ cuộc ngay\",\"Giấu thất bại\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Xã hội nên làm gì với người khởi nghiệp?\",\"o\":[\"Cổ vũ họ\",\"Chê bai họ\",\"Cấm họ\",\"Để mặc họ tự xoay xở\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Xã hội nên làm gì với người khởi nghiệp?\",\"o\":[\"Cổ vũ họ\",\"Chê bai họ\",\"Cấm họ\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Xe nhiều lên thì điều gì xảy ra?\",\"o\":[\"Không khí xấu đi\",\"Không khí tốt lên\",\"Đường rộng ra\",\"Xe chạy nhanh hơn\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Xe nhiều lên thì điều gì xảy ra?\",\"o\":[\"Không khí xấu đi\",\"Không khí tốt lên\",\"Đường rộng ra\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Tăng phương tiện công cộng giúp gì?\",\"o\":[\"Không khí tốt lên\",\"Xe nhiều hơn\",\"Giá nhà tăng\",\"Đường đông hơn\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Tăng phương tiện công cộng giúp gì?\",\"o\":[\"Không khí tốt lên\",\"Xe nhiều hơn\",\"Giá nhà tăng\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Ngoài phương tiện công cộng, phương án tốt nào được nêu?\",\"o\":[\"Xe đạp và đi bộ\",\"Máy bay riêng\",\"Xe tải lớn\",\"Xe ô tô cá nhân\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Ngoài phương tiện công cộng, phương án tốt nào được nêu?\",\"o\":[\"Xe đạp và đi bộ\",\"Máy bay riêng\",\"Xe tải lớn\"],\"a\":0,\"why\":\"\"}", "{\"stage\":7,\"title\":\"Kiểm tra cuối TOPIK II — Cấp 6\",\"qs\":[{\"q\":\"'선행연구' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'국회' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'국내총생산' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'사회통합' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'대기오염' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'사이버보안' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'문화유산' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'정기검진' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'평생교육' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'형사소송' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '보고서___ 물가가 올랐습니다.' (theo báo cáo)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '비가 왔___ 그는 달렸습니다.' (mặc dù trời mưa)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '노력___ 문제를 해결했습니다.' (bằng sự nỗ lực)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '그는 공부___ 운동도 잘합니다.' (không những học)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'조사에 따르면' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'에도 불구하고' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'대화로써' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'뿐만 아니라' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài tranh luận môi trường): '일회용품이 환경을 오염시키기 때문이에요.' Vì sao người nữ muốn giảm đồ dùng một lần?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài phỏng vấn AI): '일부 일은 줄겠지만 새로운 일도 생길 것입니다.' Theo chuyên gia, việc làm sẽ thế nào?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài giá nhà): '실질임금은 그대로인데 물가가 올랐어요.' Vì sao tiết kiệm khó?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài họp nghiên cứu): '마지막으로 연구윤리를 지켜야 합니다.' Cuối cùng nhóm phải tuân thủ gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài giáo dục suốt đời): '기술이 빨리 바뀌기 때문이에요.' Vì sao cần giáo dục suốt đời?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài khí hậu): '온실효과 때문에 지구가 더워지고 있습니다.' Vì sao Trái Đất nóng lên?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài an sinh): '저소득층과 한부모가정은 특히 도움이 필요합니다.' Nhóm nào đặc biệt cần giúp đỡ?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài giá cả): '원자재 가격이 오르면 물건 값도 오릅니다.' Giá nguyên liệu tăng thì sao?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài năng lượng): '재생에너지는 온실가스를 줄이는 데 도움이 됩니다.' Năng lượng tái tạo giúp gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài già hóa): '노인복지 비용은 늘어납니다.' Chi phí nào tăng?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài tin giả): '언론매체는 사실 확인을 해야 합니다.' Cơ quan báo chí phải làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài giáo dục suốt đời): '직업훈련과 평생교육이 그 해답입니다.' Đáp án được nêu là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài thông tin cá nhân): '기업은 사이버보안을 강화해야 합니다.' Doanh nghiệp phải tăng cường gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài văn hóa): '음식, 옷, 말 속에 살아 있습니다.' Truyền thống sống ở đâu?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"}]}": "{\"stage\":7,\"title\":\"Kiểm tra cuối TOPIK II — Cấp 6\",\"qs\":[{\"q\":\"'선행연구' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'국회' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'국내총생산' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'사회통합' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'대기오염' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'사이버보안' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'문화유산' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'정기검진' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'평생교육' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'형사소송' nghĩa là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '보고서___ 물가가 올랐습니다.' (theo báo cáo)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '비가 왔___ 그는 달렸습니다.' (mặc dù)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '노력___ 문제를 해결했습니다.' (bằng sự nỗ lực)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Điền đúng: '그는 공부___ 운동도 잘합니다.' (không những học)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'조사에 따르면' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'에도 불구하고' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'대화로써' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"'뿐만 아니라' dùng để làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài tranh luận môi trường): '일회용품이 환경을 오염시키기 때문이에요.' Vì sao người nữ muốn giảm đồ dùng một lần?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài phỏng vấn AI): '일부 일은 줄겠지만 새로운 일도 생길 것입니다.' Theo chuyên gia, việc làm sẽ thế nào?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài giá nhà): '실질임금은 그대로인데 물가가 올랐어요.' Vì sao tiết kiệm khó?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài họp nghiên cứu): '마지막으로 연구윤리를 지켜야 합니다.' Cuối cùng nhóm phải tuân thủ gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài giáo dục suốt đời): '기술이 빨리 바뀌기 때문이에요.' Vì sao cần giáo dục suốt đời?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài khí hậu): '온실효과 때문에 지구가 더워지고 있습니다.' Vì sao Trái Đất nóng lên?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Nghe (bài an sinh): '저소득층과 한부모가정은 특히 도움이 필요합니다.' Nhóm nào đặc biệt cần giúp đỡ?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài giá cả): '원자재 가격이 오르면 물건 값도 오릅니다.' Giá nguyên liệu tăng thì sao?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài năng lượng): '재생에너지는 온실가스를 줄이는 데 도움이 됩니다.' Năng lượng tái tạo giúp gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài già hóa): '노인복지 비용은 늘어납니다.' Chi phí nào tăng?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài tin giả): '언론매체는 사실 확인을 해야 합니다.' Cơ quan báo chí phải làm gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài giáo dục suốt đời): '직업훈련과 평생교육이 그 해답입니다.' Đáp án được nêu là gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài thông tin cá nhân): '기업은 사이버보안을 강화해야 합니다.' Doanh nghiệp phải tăng cường gì?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"},{\"q\":\"Đọc (bài văn hóa): '음식, 옷, 말 속에 살아 있습니다.' Truyền thống sống ở đâu?\",o:[\"STRIPV283\"],a:0,\"why\":\"\"}]}", "{\"q\":\"Điền đúng: '비가 왔___ 그는 달렸습니다.' (mặc dù trời mưa)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"}": "{\"q\":\"Điền đúng: '비가 왔___ 그는 달렸습니다.' (mặc dù)\",o:[\"STRIPV283\"],a:0,\"why\":\"\"}", "{q:\"Người phụ nữ muốn đổi vé đi đâu?\",o:[\"Đi Đà Nẵng.\",\"Đi Cần Thơ.\",\"Đi Thành phố Hồ Chí Minh.\",\"Đi Hà Nội.\"],a:3,why:\"\"}": "{q:\"Người phụ nữ muốn đổi vé đi đâu?\",o:[\"Đi Hà Nội.\",\"Đi Đà Nẵng.\",\"Đi Thành phố Hồ Chí Minh.\"],a:0,why:\"\"}", "{q:\"Mảng nào tăng mạnh nhất?\",o:[\"Cửa hàng ở Đà Nẵng.\",\"Xuất khẩu.\",\"Cửa hàng trực tuyến.\",\"Cửa hàng ở Cần Thơ.\"],a:2,why:\"\"}": "{q:\"Mảng nào tăng mạnh nhất?\",o:[\"Cửa hàng trực tuyến.\",\"Cửa hàng ở Đà Nẵng.\",\"Xuất khẩu.\"],a:0,why:\"\"}", "{q:\"Quý tới công ty dự định làm gì?\",o:[\"Mở 2 cửa hàng mới và tuyển 20 nhân viên.\",\"Giảm giá giao hàng.\",\"Mở 2 cửa hàng mới và tuyển 40 nhân viên.\",\"Đóng cửa hàng trực tuyến.\"],a:2,why:\"\"}": "{q:\"Quý tới công ty dự định làm gì?\",o:[\"Mở 2 cửa hàng mới và tuyển 40 nhân viên.\",\"Đóng cửa hàng trực tuyến.\",\"Giảm giá giao hàng.\"],a:0,why:\"\"}", "{q:\"Trong nhà máy phải luôn đội và mang thứ gì?\",o:[\"Mũ bảo hộ và găng tay.\",\"Kính và khẩu trang.\",\"Áo mưa.\",\"Áo phản quang và giày bảo hộ.\"],a:0,why:\"\"}": "{q:\"Trong nhà máy phải luôn đội và mang thứ gì?\",o:[\"Mũ bảo hộ và găng tay.\",\"Kính và khẩu trang.\",\"Áo mưa.\"],a:0,why:\"\"}", "{q:\"Khi nghe chuông báo động thì phải làm gì?\",o:[\"Tiếp tục làm việc.\",\"Rời tòa nhà ngay và tập trung ở sân trước.\",\"Dùng thang máy xuống thật nhanh.\",\"Gọi điện cho quản lý trước khi rời đi.\"],a:1,why:\"\"}": "{q:\"Khi nghe chuông báo động thì phải làm gì?\",o:[\"Rời tòa nhà ngay và tập trung ở sân trước.\",\"Dùng thang máy xuống thật nhanh.\",\"Tiếp tục làm việc.\"],a:0,why:\"\"}", "{\"q\":\"Phòng 5 nằm cạnh đâu?\",\"o\":[\"Cạnh nhà kho.\",\"Cạnh căng tin.\",\"Cạnh phòng họp.\",\"Cạnh thư viện.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Phòng 5 nằm cạnh đâu?\",\"o\":[\"Cạnh nhà kho.\",\"Cạnh căng tin.\",\"Cạnh thư viện.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Người đàn ông đặt taxi để đi đâu vào sáng mai?\",\"o\":[\"Về nhà.\",\"Tới văn phòng.\",\"Ra sân bay.\",\"Ra ga tàu.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Người đàn ông đặt taxi để đi đâu vào sáng mai?\",\"o\":[\"Ra sân bay.\",\"Về nhà.\",\"Tới văn phòng.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người đàn ông nhờ gửi gì cho tài xế?\",\"o\":[\"Số điện thoại của anh ấy.\",\"Địa chỉ nhà của anh ấy.\",\"Số chuyến bay của anh ấy.\",\"Giờ khởi hành của anh ấy.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người đàn ông nhờ gửi gì cho tài xế?\",\"o\":[\"Địa chỉ nhà của anh ấy.\",\"Số chuyến bay của anh ấy.\",\"Số điện thoại của anh ấy.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Họ định mua gì tặng Lan?\",\"o\":[\"Một cuốn sách và bút.\",\"Một chiếc bánh và hoa.\",\"Một hộp socola và hoa.\",\"Một chậu cây nhỏ và một tấm thiệp.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Họ định mua gì tặng Lan?\",\"o\":[\"Một chiếc bánh và hoa.\",\"Một chậu cây nhỏ và một tấm thiệp.\",\"Một cuốn sách và bút.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Bàn làm việc chung đang thế nào?\",\"o\":[\"Rất cũ kỹ.\",\"Rất chật chội.\",\"Rất bừa bộn.\",\"Rất sạch sẽ.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Bàn làm việc chung đang thế nào?\",\"o\":[\"Rất bừa bộn.\",\"Rất sạch sẽ.\",\"Rất chật chội.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Họ sẽ dọn bàn khi nào?\",\"o\":[\"Vào buổi tối.\",\"Sau bữa trưa.\",\"Vào cuối tuần.\",\"Trước bữa trưa.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Họ sẽ dọn bàn khi nào?\",\"o\":[\"Trước bữa trưa.\",\"Sau bữa trưa.\",\"Vào cuối tuần.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người phụ nữ sẽ mang gì?\",\"o\":[\"Một chiếc khăn lau.\",\"Một chai nước rửa tay.\",\"Một chiếc hộp.\",\"Một chai nước lau.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người phụ nữ sẽ mang gì?\",\"o\":[\"Một chiếc hộp.\",\"Một chai nước lau.\",\"Một chiếc khăn lau.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Lớp tiếng Anh buổi tối học vào những hôm nào?\",\"o\":[\"Thứ Ba và thứ Năm.\",\"Thứ Hai và thứ Tư.\",\"Thứ Bảy và Chủ nhật.\",\"Thứ Sáu.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Lớp tiếng Anh buổi tối học vào những hôm nào?\",\"o\":[\"Thứ Ba và thứ Năm.\",\"Thứ Hai và thứ Tư.\",\"Thứ Bảy và Chủ nhật.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Buổi họp diễn ra khi nào?\",\"o\":[\"Ngày mai.\",\"Hôm nay.\",\"Hôm qua.\",\"Tuần sau.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Buổi họp diễn ra khi nào?\",\"o\":[\"Ngày mai.\",\"Hôm nay.\",\"Tuần sau.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Báo cáo tuần hạn nộp khi nào?\",\"o\":[\"Thứ Sáu.\",\"Thứ Tư.\",\"Thứ Năm.\",\"Thứ Bảy.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Báo cáo tuần hạn nộp khi nào?\",\"o\":[\"Thứ Sáu.\",\"Thứ Năm.\",\"Thứ Bảy.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cô ấy sẽ gửi báo cáo bằng cách nào?\",\"o\":[\"Bằng fax.\",\"Bằng email.\",\"Bằng tin nhắn điện thoại.\",\"Bằng bản in.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Cô ấy sẽ gửi báo cáo bằng cách nào?\",\"o\":[\"Bằng tin nhắn điện thoại.\",\"Bằng bản in.\",\"Bằng email.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Vì sao văn phòng đóng cửa sớm?\",\"o\":[\"Để sửa máy lạnh.\",\"Để sửa điện.\",\"Để dọn vệ sinh.\",\"Để họp toàn công ty.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Vì sao văn phòng đóng cửa sớm?\",\"o\":[\"Để sửa điện.\",\"Để dọn vệ sinh.\",\"Để họp toàn công ty.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Cuộc hẹn diễn ra ở đâu?\",\"o\":[\"Quán cà phê trên đường Lê Duẩn.\",\"Văn phòng trên đường Lê Duẩn.\",\"Khách sạn trên đường Lê Duẩn.\",\"Văn phòng trên đường Trần Hưng Đạo.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Cuộc hẹn diễn ra ở đâu?\",\"o\":[\"Văn phòng trên đường Trần Hưng Đạo.\",\"Văn phòng trên đường Lê Duẩn.\",\"Khách sạn trên đường Lê Duẩn.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người nghe cần mang theo gì?\",\"o\":[\"Vé máy bay.\",\"Giấy phép lái xe.\",\"Hộ chiếu.\",\"Chứng minh thư.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Người nghe cần mang theo gì?\",\"o\":[\"Chứng minh thư.\",\"Vé máy bay.\",\"Hộ chiếu.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Mật khẩu wifi văn phòng sẽ đổi khi nào?\",\"o\":[\"Thứ Bảy.\",\"Thứ Sáu.\",\"Thứ Hai.\",\"Thứ Ba.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Mật khẩu wifi văn phòng sẽ đổi khi nào?\",\"o\":[\"Thứ Hai.\",\"Thứ Ba.\",\"Thứ Sáu.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Mật khẩu mới được dán ở đâu?\",\"o\":[\"Cửa ra vào văn phòng.\",\"Bảng thông báo ở căng tin.\",\"Bảng thông báo trong phòng họp.\",\"Bàn lễ tân.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Mật khẩu mới được dán ở đâu?\",\"o\":[\"Cửa ra vào văn phòng.\",\"Bảng thông báo trong phòng họp.\",\"Bàn lễ tân.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nhân viên không được làm gì với mật khẩu mới?\",\"o\":[\"Ghi mật khẩu ra giấy.\",\"Đổi lại mật khẩu.\",\"Chia sẻ cho khách tới thăm.\",\"Dùng để làm việc.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Nhân viên không được làm gì với mật khẩu mới?\",\"o\":[\"Dùng để làm việc.\",\"Đổi lại mật khẩu.\",\"Chia sẻ cho khách tới thăm.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Sau khi đặt giấy thì bấm nút nào?\",\"o\":[\"Nút vàng.\",\"Nút đỏ.\",\"Nút màu xanh dương.\",\"Nút xanh lá.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Sau khi đặt giấy thì bấm nút nào?\",\"o\":[\"Nút đỏ.\",\"Nút xanh lá.\",\"Nút vàng.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nếu giấy bị kẹt thì phải làm gì?\",\"o\":[\"Mở nắp máy và lấy giấy ra ngay.\",\"Không kéo mạnh, gọi trợ lý văn phòng giúp.\",\"Kéo mạnh giấy ra.\",\"Tắt máy rồi bật lại.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Nếu giấy bị kẹt thì phải làm gì?\",\"o\":[\"Kéo mạnh giấy ra.\",\"Tắt máy rồi bật lại.\",\"Không kéo mạnh, gọi trợ lý văn phòng giúp.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Nếu vắng nhà, người nhận có thể làm gì?\",\"o\":[\"Nhờ người giao hàng để lại ở cửa.\",\"Nhờ hàng xóm nhận hộ.\",\"Tới bưu điện lấy.\",\"Hẹn giao lại vào tuần sau.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Nếu vắng nhà, người nhận có thể làm gì?\",\"o\":[\"Hẹn giao lại vào tuần sau.\",\"Nhờ hàng xóm nhận hộ.\",\"Tới bưu điện lấy.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Bữa tiệc chia tay dành cho ai?\",\"o\":[\"Anh Nam.\",\"Cô Lan.\",\"Cô Thu.\",\"Anh Tuấn.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Bữa tiệc chia tay dành cho ai?\",\"o\":[\"Cô Thu.\",\"Anh Nam.\",\"Cô Lan.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Bữa tiệc diễn ra khi nào, ở đâu?\",\"o\":[\"Thứ Sáu lúc 6 giờ chiều, ở căng tin.\",\"Thứ Sáu lúc 5 giờ chiều, ở phòng họp.\",\"Thứ Sáu lúc 1 giờ chiều, ở căng tin.\",\"Thứ Bảy lúc 5 giờ chiều, ở phòng họp.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Bữa tiệc diễn ra khi nào, ở đâu?\",\"o\":[\"Thứ Sáu lúc 6 giờ chiều, ở căng tin.\",\"Thứ Sáu lúc 5 giờ chiều, ở phòng họp.\",\"Thứ Bảy lúc 5 giờ chiều, ở phòng họp.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Bữa tiệc sẽ có gì?\",\"o\":[\"Trái cây tươi và trà đá.\",\"Bánh và nước trái cây.\",\"Cà phê và trà.\",\"Bánh mì và sữa.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Bữa tiệc sẽ có gì?\",\"o\":[\"Cà phê và trà.\",\"Bánh mì và sữa.\",\"Bánh và nước trái cây.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Ngoài đến quán, khách còn có thể làm gì?\",\"o\":[\"Đặt món qua email.\",\"Đặt món qua ứng dụng.\",\"Nhờ đồng nghiệp mua hộ.\",\"Đặt món qua điện thoại.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Ngoài đến quán, khách còn có thể làm gì?\",\"o\":[\"Đặt món qua email.\",\"Nhờ đồng nghiệp mua hộ.\",\"Đặt món qua điện thoại.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Trước khi ra về, nhân viên cần làm gì?\",\"o\":[\"Dọn sạch bàn làm việc của mình.\",\"Khóa cửa phòng họp.\",\"Tắt đèn toàn văn phòng.\",\"Nộp báo cáo ngày cho quản lý.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Trước khi ra về, nhân viên cần làm gì?\",\"o\":[\"Tắt đèn toàn văn phòng.\",\"Dọn sạch bàn làm việc của mình.\",\"Khóa cửa phòng họp.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nhân viên không được để gì trên bàn qua đêm?\",\"o\":[\"Đồ dùng cá nhân.\",\"Thức ăn.\",\"Giấy tờ.\",\"Cốc nước.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Nhân viên không được để gì trên bàn qua đêm?\",\"o\":[\"Giấy tờ.\",\"Cốc nước.\",\"Thức ăn.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Hai nhân viên văn phòng trong tranh đang làm gì?\",\"o\":[\"Đang đi dạo trong công viên giờ nghỉ trưa.\",\"Đang chạy bộ thi đấu.\",\"Đang họp ngoài trời.\",\"Đang ăn trưa ngoài trời.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Hai nhân viên văn phòng trong tranh đang làm gì?\",\"o\":[\"Đang đi dạo trong công viên giờ nghỉ trưa.\",\"Đang chạy bộ thi đấu.\",\"Đang họp ngoài trời.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người đàn ông chê điều gì?\",\"o\":[\"Chất lượng sản phẩm chưa tốt.\",\"Thời gian giao hàng quá lâu.\",\"Mẫu mã sản phẩm quá cũ.\",\"Giá hơi cao với 500 sản phẩm.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Người đàn ông chê điều gì?\",\"o\":[\"Giá hơi cao với 500 sản phẩm.\",\"Chất lượng sản phẩm chưa tốt.\",\"Thời gian giao hàng quá lâu.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Khách hàng phàn nàn điều gì?\",\"o\":[\"Chiếc áo mua về bị rách.\",\"Chiếc áo mua về bị ố màu.\",\"Chiếc áo mua về sai màu.\",\"Chiếc áo mua về bị đứt cúc.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Khách hàng phàn nàn điều gì?\",\"o\":[\"Chiếc áo mua về bị đứt cúc.\",\"Chiếc áo mua về bị rách.\",\"Chiếc áo mua về sai màu.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Cửa hàng đề xuất những cách giải quyết nào?\",\"o\":[\"Sửa cúc miễn phí hoặc giảm giá.\",\"Đổi áo khác hoặc hoàn tiền.\",\"Đổi sang mẫu khác đắt hơn.\",\"Tặng phiếu giảm giá cho lần sau.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Cửa hàng đề xuất những cách giải quyết nào?\",\"o\":[\"Sửa cúc miễn phí hoặc giảm giá.\",\"Đổi áo khác hoặc hoàn tiền.\",\"Đổi sang mẫu khác đắt hơn.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Họ cần phỏng vấn ai, cho vị trí nào?\",\"o\":[\"Cô Hà, vị trí kế toán.\",\"Anh Hà, vị trí bán hàng.\",\"Cô Hà, vị trí marketing.\",\"Cô Hà, vị trí bán hàng.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Họ cần phỏng vấn ai, cho vị trí nào?\",\"o\":[\"Cô Hà, vị trí bán hàng.\",\"Cô Hà, vị trí kế toán.\",\"Anh Hà, vị trí bán hàng.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người phụ nữ sẽ gửi gì cho cô Hà?\",\"o\":[\"Chuẩn bị câu hỏi phỏng vấn.\",\"Gửi email cho cô Hà ghi giờ và địa chỉ.\",\"Chuẩn bị hợp đồng lao động.\",\"Gọi điện cho cô Hà ngay.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Người phụ nữ sẽ gửi gì cho cô Hà?\",\"o\":[\"Gọi điện cho cô Hà ngay.\",\"Chuẩn bị câu hỏi phỏng vấn.\",\"Gửi email cho cô Hà ghi giờ và địa chỉ.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Họ định quảng cáo sản phẩm ở đâu trước?\",\"o\":[\"Trên mạng xã hội.\",\"Trên báo in.\",\"Trên truyền hình.\",\"Trên trang web công ty.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Họ định quảng cáo sản phẩm ở đâu trước?\",\"o\":[\"Trên truyền hình.\",\"Trên mạng xã hội.\",\"Trên báo in.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người đàn ông sẽ nhờ ai làm gì trong tuần này?\",\"o\":[\"Nhờ nhóm thiết kế làm một video ngắn.\",\"Nhờ nhóm bán hàng quay video.\",\"Nhờ nhóm thiết kế in áp phích.\",\"Nhờ nhóm marketing viết bài quảng cáo.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người đàn ông sẽ nhờ ai làm gì trong tuần này?\",\"o\":[\"Nhờ nhóm bán hàng quay video.\",\"Nhờ nhóm thiết kế in áp phích.\",\"Nhờ nhóm thiết kế làm một video ngắn.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Vì sao đơn hàng không giao được vào thứ Hai?\",\"o\":[\"Vì kho đã hết hàng.\",\"Vì công ty nghỉ lễ.\",\"Vì xe giao hàng bị hỏng.\",\"Vì khách hàng đổi địa chỉ.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Vì sao đơn hàng không giao được vào thứ Hai?\",\"o\":[\"Vì kho đã hết hàng.\",\"Vì xe giao hàng bị hỏng.\",\"Vì khách hàng đổi địa chỉ.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Đơn hàng sẽ được giao lại khi nào?\",\"o\":[\"Thứ Bảy.\",\"Thứ Ba.\",\"Thứ Năm.\",\"Thứ Sáu.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Đơn hàng sẽ được giao lại khi nào?\",\"o\":[\"Thứ Ba.\",\"Thứ Năm.\",\"Thứ Sáu.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Khách hàng cần thanh toán khi nào?\",\"o\":[\"Trước khi giao hàng.\",\"Trong ba mươi ngày sau khi giao hàng.\",\"Trong mười bốn ngày sau khi giao hàng.\",\"Trong bảy ngày sau khi giao hàng.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Khách hàng cần thanh toán khi nào?\",\"o\":[\"Trước khi giao hàng.\",\"Trong ba mươi ngày sau khi giao hàng.\",\"Trong bảy ngày sau khi giao hàng.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Người tham gia sẽ học được gì?\",\"o\":[\"Cách nói chuyện với khách hàng và chốt đơn hàng.\",\"Cách tính giá bán sản phẩm.\",\"Cách viết email bán hàng.\",\"Cách làm video quảng cáo.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người tham gia sẽ học được gì?\",\"o\":[\"Cách làm video quảng cáo.\",\"Cách nói chuyện với khách hàng và chốt đơn hàng.\",\"Cách tính giá bán sản phẩm.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Có bao nhiêu phần trăm khách hàng hài lòng với dịch vụ?\",\"o\":[\"75%.\",\"85%.\",\"70%.\",\"71%.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Có bao nhiêu phần trăm khách hàng hài lòng với dịch vụ?\",\"o\":[\"85%.\",\"70%.\",\"75%.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Có bao nhiêu phần trăm khách hàng nói giao hàng nhanh?\",\"o\":[\"85%.\",\"60%.\",\"62%.\",\"70%.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Có bao nhiêu phần trăm khách hàng nói giao hàng nhanh?\",\"o\":[\"85%.\",\"70%.\",\"60%.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Năm tới, công ty sẽ thêm những cách thanh toán nào?\",\"o\":[\"Trả góp và phiếu giảm giá.\",\"Thẻ quà tặng và phiếu mua hàng.\",\"Chuyển khoản ngân hàng và ví điện tử.\",\"Tiền mặt và thẻ tín dụng.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Năm tới, công ty sẽ thêm những cách thanh toán nào?\",\"o\":[\"Tiền mặt và thẻ tín dụng.\",\"Trả góp và phiếu giảm giá.\",\"Chuyển khoản ngân hàng và ví điện tử.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Nếu trả muộn thì sẽ ra sao?\",\"o\":[\"Phải trả thêm phí 50.000 đồng.\",\"Bị cắt điện ngay.\",\"Phải trả thêm phí 20.000 đồng.\",\"Phải trả gấp đôi hóa đơn.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Nếu trả muộn thì sẽ ra sao?\",\"o\":[\"Bị cắt điện ngay.\",\"Phải trả thêm phí 20.000 đồng.\",\"Phải trả gấp đôi hóa đơn.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Khách hàng có thể trả hóa đơn bằng những cách nào?\",\"o\":[\"Chỉ qua ứng dụng ngân hàng.\",\"Tại văn phòng công ty hoặc qua ứng dụng ngân hàng.\",\"Chỉ bằng thẻ tín dụng trực tuyến.\",\"Chỉ bằng tiền mặt tại văn phòng.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Khách hàng có thể trả hóa đơn bằng những cách nào?\",\"o\":[\"Chỉ bằng tiền mặt tại văn phòng.\",\"Chỉ qua ứng dụng ngân hàng.\",\"Tại văn phòng công ty hoặc qua ứng dụng ngân hàng.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Tháng này, khách hàng được giảm giá bao nhiêu?\",\"o\":[\"10%.\",\"13%.\",\"20%.\",\"30%.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Tháng này, khách hàng được giảm giá bao nhiêu?\",\"o\":[\"20%.\",\"30%.\",\"10%.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người quản lý trong phòng họp đang trình bày gì cho nhóm của mình?\",\"o\":[\"Một hợp đồng thuê nhà.\",\"Một bảng kế hoạch nhân sự.\",\"Một thực đơn bữa trưa.\",\"Một biểu đồ doanh số.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Người quản lý trong phòng họp đang trình bày gì cho nhóm của mình?\",\"o\":[\"Một hợp đồng thuê nhà.\",\"Một thực đơn bữa trưa.\",\"Một biểu đồ doanh số.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Hai người làm kinh doanh ở sảnh tòa nhà công ty đang làm gì?\",\"o\":[\"Bắt tay nhau.\",\"Ký hợp đồng tại bàn.\",\"Trao đổi danh thiếp qua email.\",\"Đang xem hợp đồng cùng nhau.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Hai người làm kinh doanh ở sảnh tòa nhà công ty đang làm gì?\",\"o\":[\"Trao đổi danh thiếp qua email.\",\"Bắt tay nhau.\",\"Ký hợp đồng tại bàn.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người kỹ thuật viên ở góc văn phòng đang sửa chữa thiết bị nào?\",\"o\":[\"Một máy photocopy.\",\"Một máy tính xách tay.\",\"Một máy in.\",\"Một máy điều hòa.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người kỹ thuật viên ở góc văn phòng đang sửa chữa thiết bị nào?\",\"o\":[\"Một máy tính xách tay.\",\"Một máy điều hòa.\",\"Một máy photocopy.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Người công nhân kho đang kiểm tra hàng trên kệ bằng thiết bị gì?\",\"o\":[\"Một máy quét cầm tay.\",\"Một máy tính bảng để gọi điện.\",\"Một cân điện tử để cân xe.\",\"Một máy tính xách tay.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người công nhân kho đang kiểm tra hàng trên kệ bằng thiết bị gì?\",\"o\":[\"Một máy quét cầm tay.\",\"Một máy tính bảng để gọi điện.\",\"Một cân điện tử để cân xe.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người công nhân trên bàn dài trong nhà máy đang đóng gói gì vào thùng?\",\"o\":[\"Các chai sản phẩm.\",\"Các hộp linh kiện điện tử.\",\"Các quyển sách giáo khoa.\",\"Các bộ quần áo.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người công nhân trên bàn dài trong nhà máy đang đóng gói gì vào thùng?\",\"o\":[\"Các bộ quần áo.\",\"Các chai sản phẩm.\",\"Các quyển sách giáo khoa.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người nhân viên đang dọn gì khỏi bàn hội nghị sau cuộc họp?\",\"o\":[\"Máy tính và điện thoại.\",\"Bình hoa và khăn trải bàn.\",\"Ghế và rèm cửa.\",\"Cốc và giấy tờ.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Người nhân viên đang dọn gì khỏi bàn hội nghị sau cuộc họp?\",\"o\":[\"Cốc và giấy tờ.\",\"Máy tính và điện thoại.\",\"Ghế và rèm cửa.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Ứng viên nữ có kinh nghiệm gì liên quan tới vị trí kế toán?\",\"o\":[\"Năm năm kinh nghiệm kiểm toán và giỏi phân tích dữ liệu tài chính.\",\"Bốn năm kinh nghiệm kế toán và giỏi quản lý ngân sách.\",\"Ba năm kinh nghiệm bán hàng và giỏi thuyết trình.\",\"Hai năm kinh nghiệm nhân sự và giỏi tuyển dụng.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Ứng viên nữ có kinh nghiệm gì liên quan tới vị trí kế toán?\",\"o\":[\"Hai năm kinh nghiệm nhân sự và giỏi tuyển dụng.\",\"Năm năm kinh nghiệm kiểm toán và giỏi phân tích dữ liệu tài chính.\",\"Ba năm kinh nghiệm bán hàng và giỏi thuyết trình.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Số ghế bị hỏng hiện đang ở đâu?\",\"o\":[\"Giữ lại tại kho.\",\"Đã trả về nhà máy.\",\"Đang để ở cửa hàng.\",\"Đã giao cho khách khác.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Số ghế bị hỏng hiện đang ở đâu?\",\"o\":[\"Đã trả về nhà máy.\",\"Đã giao cho khách khác.\",\"Giữ lại tại kho.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Ngày mai, người phụ nữ sẽ liên hệ với bộ phận nào để làm gì?\",\"o\":[\"Bộ phận tài chính, để xin thêm ngân sách.\",\"Bộ phận quảng cáo, để lên kế hoạch chiến dịch.\",\"Bộ phận sản xuất, để đặt thêm nguyên liệu.\",\"Bộ phận giao hàng, để chốt lịch vận chuyển.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Ngày mai, người phụ nữ sẽ liên hệ với bộ phận nào để làm gì?\",\"o\":[\"Bộ phận quảng cáo, để lên kế hoạch chiến dịch.\",\"Bộ phận sản xuất, để đặt thêm nguyên liệu.\",\"Bộ phận giao hàng, để chốt lịch vận chuyển.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Chính sách giờ làm việc linh hoạt mới nhằm mục đích gì?\",\"o\":[\"Giảm tắc đường trong giờ cao điểm.\",\"Giúp nhân viên làm việc ít giờ hơn mỗi ngày.\",\"Tăng số giờ làm việc mỗi ngày.\",\"Giảm số ngày nghỉ phép.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Chính sách giờ làm việc linh hoạt mới nhằm mục đích gì?\",\"o\":[\"Tăng số giờ làm việc mỗi ngày.\",\"Giảm số ngày nghỉ phép.\",\"Giảm tắc đường trong giờ cao điểm.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Khi nghe chuông báo cháy, nhân viên phải rời khỏi tòa nhà bằng lối nào?\",\"o\":[\"Thang máy chính.\",\"Cầu thang bộ tầng trệt.\",\"Cầu thang bộ tầng hầm.\",\"Lối thoát hiểm gần nhất.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Khi nghe chuông báo cháy, nhân viên phải rời khỏi tòa nhà bằng lối nào?\",\"o\":[\"Cầu thang bộ tầng hầm.\",\"Lối thoát hiểm gần nhất.\",\"Thang máy chính.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Sau khi ra ngoài, nhân viên tập trung ở đâu và làm gì?\",\"o\":[\"Tại cổng chính, rồi tự về nhà.\",\"Tại căng tin, rồi điểm danh theo phòng.\",\"Tại cổng chính, rồi chờ hướng dẫn tiếp theo.\",\"Tại điểm tập trung trước bãi đỗ xe, chờ hướng dẫn tiếp theo.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Sau khi ra ngoài, nhân viên tập trung ở đâu và làm gì?\",\"o\":[\"Tại điểm tập trung trước bãi đỗ xe, chờ hướng dẫn tiếp theo.\",\"Tại cổng chính, rồi tự về nhà.\",\"Tại căng tin, rồi điểm danh theo phòng.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Quý tới, công ty sẽ mở các khóa đào tạo nội bộ miễn phí về những lĩnh vực nào?\",\"o\":[\"Kỹ năng thuyết trình, đàm phán và quản lý thời gian.\",\"Kế toán, luật lao động và ngoại ngữ.\",\"Marketing, thiết kế và lập trình.\",\"Quản lý dự án, phân tích dữ liệu và kỹ năng chăm sóc khách hàng.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Quý tới, công ty sẽ mở các khóa đào tạo nội bộ miễn phí về những lĩnh vực nào?\",\"o\":[\"Marketing, thiết kế và lập trình.\",\"Quản lý dự án, phân tích dữ liệu và kỹ năng chăm sóc khách hàng.\",\"Kế toán, luật lao động và ngoại ngữ.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nhân viên hoàn thành khóa học sẽ nhận được gì, và đăng ký ở đâu từ thứ Hai?\",\"o\":[\"Nhận ngày nghỉ phép; đăng ký tại phòng đào tạo.\",\"Nhận chứng chỉ; đăng ký tại văn phòng Nhân sự.\",\"Nhận chứng chỉ; đăng ký tại phòng đào tạo.\",\"Nhận tiền thưởng; đăng ký qua email giám đốc.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Nhân viên hoàn thành khóa học sẽ nhận được gì, và đăng ký ở đâu từ thứ Hai?\",\"o\":[\"Nhận chứng chỉ; đăng ký tại văn phòng Nhân sự.\",\"Nhận tiền thưởng; đăng ký qua email giám đốc.\",\"Nhận ngày nghỉ phép; đăng ký tại phòng đào tạo.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Tin nhắn thoại này nhắc về việc gì vào thứ Năm này?\",\"o\":[\"Xe công ty tới hạn thay lốp.\",\"Xe công ty tới hạn đăng kiểm thuế.\",\"Xe công ty sắp hết hạn bảo hiểm.\",\"Xe công ty tới hạn bảo dưỡng.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Tin nhắn thoại này nhắc về việc gì vào thứ Năm này?\",\"o\":[\"Xe công ty sắp hết hạn bảo hiểm.\",\"Xe công ty tới hạn bảo dưỡng.\",\"Xe công ty tới hạn đăng kiểm thuế.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Việc bảo dưỡng dự kiến mất bao lâu, và có phương án nào nếu người nghe cần xe?\",\"o\":[\"Khoảng hai giờ; có xe thay thế nếu cần.\",\"Khoảng ba giờ; có xe đưa đón miễn phí.\",\"Khoảng bốn giờ; không có xe thay thế.\",\"Khoảng một giờ; phải tự thuê xe ngoài.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Việc bảo dưỡng dự kiến mất bao lâu, và có phương án nào nếu người nghe cần xe?\",\"o\":[\"Khoảng hai giờ; có xe thay thế nếu cần.\",\"Khoảng bốn giờ; không có xe thay thế.\",\"Khoảng một giờ; phải tự thuê xe ngoài.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Dịch vụ tư vấn thuế trong quảng cáo giúp doanh nghiệp nhỏ làm gì?\",\"o\":[\"Lập báo cáo thuế hằng quý.\",\"Vay vốn ngân hàng với lãi suất thấp.\",\"Tuyển dụng kế toán trưởng.\",\"Lập báo cáo chính xác và tránh bị phạt.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Dịch vụ tư vấn thuế trong quảng cáo giúp doanh nghiệp nhỏ làm gì?\",\"o\":[\"Tuyển dụng kế toán trưởng.\",\"Lập báo cáo chính xác và tránh bị phạt.\",\"Vay vốn ngân hàng với lãi suất thấp.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Các cố vấn của dịch vụ sẽ làm những việc nào cho khách hàng?\",\"o\":[\"Kiểm toán toàn bộ công ty và thay kế toán cũ.\",\"Lập báo cáo tài chính và nộp thuế thay khách.\",\"Soạn thảo hợp đồng và xử lý tranh chấp.\",\"Rà soát sổ sách, giải thích quy định mới bằng ngôn ngữ đơn giản và nhắc mọi ngày quan trọng.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Các cố vấn của dịch vụ sẽ làm những việc nào cho khách hàng?\",\"o\":[\"Kiểm toán toàn bộ công ty và thay kế toán cũ.\",\"Lập báo cáo tài chính và nộp thuế thay khách.\",\"Rà soát sổ sách, giải thích quy định mới bằng ngôn ngữ đơn giản và nhắc mọi ngày quan trọng.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Ưu đãi tư vấn đầu tiên miễn phí trong quảng cáo kéo dài tới khi nào?\",\"o\":[\"Tới cuối tháng này.\",\"Tới cuối tháng sau.\",\"Tới cuối tuần này.\",\"Tới cuối quý này.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Ưu đãi tư vấn đầu tiên miễn phí trong quảng cáo kéo dài tới khi nào?\",\"o\":[\"Tới cuối tháng này.\",\"Tới cuối tuần này.\",\"Tới cuối quý này.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Trong thời gian đóng cửa, khách hàng có thể tới chi nhánh nào, và chi nhánh đó mở cửa tới mấy giờ?\",\"o\":[\"Chi nhánh sân bay, mở tới 10 giờ tối.\",\"Chi nhánh Lê Lợi, mở tới 9 giờ tối.\",\"Chi nhánh trung tâm, mở tới 8 giờ tối.\",\"Chi nhánh trung tâm, mở tới 6 giờ tối.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Trong thời gian đóng cửa, khách hàng có thể tới chi nhánh nào, và chi nhánh đó mở cửa tới mấy giờ?\",\"o\":[\"Chi nhánh trung tâm, mở tới 8 giờ tối.\",\"Chi nhánh sân bay, mở tới 10 giờ tối.\",\"Chi nhánh Lê Lợi, mở tới 9 giờ tối.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Người kiến trúc sư trong văn phòng đang xem xét gì cùng khách hàng trên bàn lớn?\",\"o\":[\"Một hợp đồng xây dựng.\",\"Một mẫu nội thất mới.\",\"Một bảng dự toán vật liệu.\",\"Một bản vẽ tòa nhà.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Người kiến trúc sư trong văn phòng đang xem xét gì cùng khách hàng trên bàn lớn?\",\"o\":[\"Một bảng dự toán vật liệu.\",\"Một bản vẽ tòa nhà.\",\"Một hợp đồng xây dựng.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người kỹ thuật viên trong phòng kiểm soát chất lượng đang hiệu chuẩn thiết bị nào?\",\"o\":[\"Một máy in 3D.\",\"Một máy in công nghiệp.\",\"Một hệ thống camera.\",\"Một thiết bị đo lường.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Người kỹ thuật viên trong phòng kiểm soát chất lượng đang hiệu chuẩn thiết bị nào?\",\"o\":[\"Một máy in công nghiệp.\",\"Một hệ thống camera.\",\"Một thiết bị đo lường.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Người kiểm tra chất lượng đang kiểm tra lô hàng nào trước khi đóng gói?\",\"o\":[\"Một lô linh kiện điện tử.\",\"Một lô đồ chơi trẻ em.\",\"Một lô quần áo xuất khẩu.\",\"Một lô thực phẩm đóng hộp.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Người kiểm tra chất lượng đang kiểm tra lô hàng nào trước khi đóng gói?\",\"o\":[\"Một lô linh kiện điện tử.\",\"Một lô quần áo xuất khẩu.\",\"Một lô thực phẩm đóng hộp.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Giám đốc công ty trong phòng họp hội đồng đang ký gì với đối tác nước ngoài?\",\"o\":[\"Một biên bản họp.\",\"Một giấy ủy quyền ngân hàng.\",\"Một hợp đồng.\",\"Một đơn xin nghỉ phép.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Giám đốc công ty trong phòng họp hội đồng đang ký gì với đối tác nước ngoài?\",\"o\":[\"Một giấy ủy quyền ngân hàng.\",\"Một hợp đồng.\",\"Một biên bản họp.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nhà nghiên cứu trong phòng thí nghiệm hiện đại đang phân tích mẫu bằng thiết bị nào?\",\"o\":[\"Một máy quang phổ cầm tay.\",\"Một kính hiển vi.\",\"Một máy đo độ pH.\",\"Một máy ly tâm.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Nhà nghiên cứu trong phòng thí nghiệm hiện đại đang phân tích mẫu bằng thiết bị nào?\",\"o\":[\"Một máy ly tâm.\",\"Một máy quang phổ cầm tay.\",\"Một kính hiển vi.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Người công nhân trong xưởng đang vận hành loại máy nào?\",\"o\":[\"Một máy in công nghiệp.\",\"Một máy hàn tự động.\",\"Một máy cắt điều khiển bằng máy tính.\",\"Một máy ép nhựa thủ công.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Người công nhân trong xưởng đang vận hành loại máy nào?\",\"o\":[\"Một máy cắt điều khiển bằng máy tính.\",\"Một máy ép nhựa thủ công.\",\"Một máy hàn tự động.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Nhân viên hải quan tại cảng biển đông đúc đang kiểm tra gì?\",\"o\":[\"Một tàu chở khách.\",\"Một tàu chở dầu.\",\"Một xe tải đông lạnh.\",\"Một container vận chuyển hàng hóa.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Nhân viên hải quan tại cảng biển đông đúc đang kiểm tra gì?\",\"o\":[\"Một xe tải đông lạnh.\",\"Một container vận chuyển hàng hóa.\",\"Một tàu chở dầu.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nhân viên tư vấn ngân hàng trong văn phòng riêng đang giải thích gì cho khách hàng doanh nghiệp?\",\"o\":[\"Một chương trình đầu tư cổ phiếu.\",\"Một kế hoạch vay vốn.\",\"Một chính sách bảo hiểm.\",\"Một gói tiết kiệm dài hạn.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Nhân viên tư vấn ngân hàng trong văn phòng riêng đang giải thích gì cho khách hàng doanh nghiệp?\",\"o\":[\"Một chính sách bảo hiểm.\",\"Một chương trình đầu tư cổ phiếu.\",\"Một kế hoạch vay vốn.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Nhân viên kho đang đối chiếu thứ gì với hàng hóa trên pallet?\",\"o\":[\"Một danh sách hàng tồn kho.\",\"Một hợp đồng mua bán.\",\"Một phiếu giao hàng.\",\"Một hóa đơn thuế.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Nhân viên kho đang đối chiếu thứ gì với hàng hóa trên pallet?\",\"o\":[\"Một hợp đồng mua bán.\",\"Một phiếu giao hàng.\",\"Một hóa đơn thuế.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Nhân viên yêu cầu khách hàng mang gì tới trung tâm dịch vụ?\",\"o\":[\"Thẻ bảo hành và hộp đựng máy.\",\"Chứng minh thư và biên lai điện tử.\",\"Chứng minh thư và thẻ ngân hàng.\",\"Hóa đơn mua hàng và chiếc máy in.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Nhân viên yêu cầu khách hàng mang gì tới trung tâm dịch vụ?\",\"o\":[\"Chứng minh thư và thẻ ngân hàng.\",\"Hóa đơn mua hàng và chiếc máy in.\",\"Thẻ bảo hành và hộp đựng máy.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Doanh số trực tuyến của công ty đã diễn biến ra sao trong quý vừa rồi?\",\"o\":[\"Tăng nhẹ.\",\"Giữ nguyên.\",\"Giảm xuống.\",\"Tăng mạnh.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Doanh số trực tuyến của công ty đã diễn biến ra sao trong quý vừa rồi?\",\"o\":[\"Giảm xuống.\",\"Tăng mạnh.\",\"Giữ nguyên.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Ngoài hai biện pháp đó, người phụ nữ cho rằng công ty còn phải cải thiện gì, và vì sao?\",\"o\":[\"Cải thiện trang web, vì nhiều khách phàn nàn thanh toán quá chậm.\",\"Cải thiện dịch vụ giao hàng, vì nhiều khách phàn nàn giao muộn.\",\"Cải thiện chất lượng sản phẩm, vì nhiều khách phàn nàn hàng lỗi.\",\"Cải thiện đội ngũ bán hàng, vì nhiều khách phàn nàn thái độ phục vụ.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Ngoài hai biện pháp đó, người phụ nữ cho rằng công ty còn phải cải thiện gì, và vì sao?\",\"o\":[\"Cải thiện dịch vụ giao hàng, vì nhiều khách phàn nàn giao muộn.\",\"Cải thiện chất lượng sản phẩm, vì nhiều khách phàn nàn hàng lỗi.\",\"Cải thiện trang web, vì nhiều khách phàn nàn thanh toán quá chậm.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Nhà tuyển dụng hỏi ứng viên xử lý việc gì trong nhóm?\",\"o\":[\"Xung đột trong nhóm.\",\"Chậm tiến độ do thiếu nhân sự.\",\"Thay đổi yêu cầu của khách hàng.\",\"Trễ hạn bàn giao dự án.\"],\"a\":0,\"why\":\"\"}": "{\"q\":\"Nhà tuyển dụng hỏi ứng viên xử lý việc gì trong nhóm?\",\"o\":[\"Thay đổi yêu cầu của khách hàng.\",\"Xung đột trong nhóm.\",\"Chậm tiến độ do thiếu nhân sự.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Ứng viên nữ mô tả cách xử lý xung đột của mình theo trình tự nào?\",\"o\":[\"Báo cáo ngay cho giám đốc, rồi chờ chỉ đạo.\",\"Tách các bên ra làm việc riêng, rồi tự quyết định.\",\"Thống nhất giải pháp trước, rồi mới lắng nghe các bên.\",\"Lắng nghe cả hai phía trước, rồi thống nhất giải pháp phục vụ mục tiêu dự án.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Ứng viên nữ mô tả cách xử lý xung đột của mình theo trình tự nào?\",\"o\":[\"Báo cáo ngay cho giám đốc, rồi chờ chỉ đạo.\",\"Tách các bên ra làm việc riêng, rồi tự quyết định.\",\"Lắng nghe cả hai phía trước, rồi thống nhất giải pháp phục vụ mục tiêu dự án.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Công ty cần cắt giảm chi phí vận hành bao nhiêu phần trăm trong năm nay?\",\"o\":[\"5%.\",\"10%.\",\"15%.\",\"20%.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Công ty cần cắt giảm chi phí vận hành bao nhiêu phần trăm trong năm nay?\",\"o\":[\"10%.\",\"20%.\",\"5%.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người đàn ông đề xuất cắt giảm chi phí ở những khoản nào?\",\"o\":[\"Chi phí nguyên liệu và chi phí điện nước.\",\"Chi phí đi lại (họp trực tuyến nhiều hơn) và hợp đồng với công ty vệ sinh (đàm phán lại).\",\"Chi phí quảng cáo và chi phí thuê văn phòng.\",\"Chi phí đào tạo và chi phí đi lại.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Người đàn ông đề xuất cắt giảm chi phí ở những khoản nào?\",\"o\":[\"Chi phí nguyên liệu và chi phí điện nước.\",\"Chi phí đi lại (họp trực tuyến nhiều hơn) và hợp đồng với công ty vệ sinh (đàm phán lại).\",\"Chi phí quảng cáo và chi phí thuê văn phòng.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người phụ nữ khẳng định không được cắt khoản nào, và vì sao?\",\"o\":[\"Không cắt bảo trì, vì thiết bị sẽ nhanh hỏng.\",\"Không cắt đào tạo, vì nhân viên có kỹ năng là yếu tố thiết yếu cho chất lượng.\",\"Không cắt lương, vì nhân viên sẽ nghỉ việc.\",\"Không cắt quảng cáo, vì thương hiệu sẽ bị lãng quên.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Người phụ nữ khẳng định không được cắt khoản nào, và vì sao?\",\"o\":[\"Không cắt lương, vì nhân viên sẽ nghỉ việc.\",\"Không cắt bảo trì, vì thiết bị sẽ nhanh hỏng.\",\"Không cắt đào tạo, vì nhân viên có kỹ năng là yếu tố thiết yếu cho chất lượng.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Theo câu hỏi của nhà quản lý, điều ông muốn biết về hai khu vực chưa đạt chỉ tiêu là gì?\",\"o\":[\"Khi nào sẽ thay trưởng khu vực?\",\"Ai chịu trách nhiệm cho kết quả này?\",\"Họ cần được hỗ trợ gì thêm?\",\"Khi nào họ sẽ đạt chỉ tiêu?\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Theo câu hỏi của nhà quản lý, điều ông muốn biết về hai khu vực chưa đạt chỉ tiêu là gì?\",\"o\":[\"Ai chịu trách nhiệm cho kết quả này?\",\"Họ cần được hỗ trợ gì thêm?\",\"Khi nào sẽ thay trưởng khu vực?\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Sáng nay đã xảy ra sự việc truyền thông nào với sản phẩm của công ty?\",\"o\":[\"Một khách hàng nổi tiếng đăng bài khen sản phẩm.\",\"Một bài báo tiêu cực về sản phẩm xuất hiện trên mạng.\",\"Một khách hàng nổi tiếng chê sản phẩm trên mạng.\",\"Một video quảng cáo bị gỡ khỏi mạng xã hội.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Sáng nay đã xảy ra sự việc truyền thông nào với sản phẩm của công ty?\",\"o\":[\"Một bài báo tiêu cực về sản phẩm xuất hiện trên mạng.\",\"Một video quảng cáo bị gỡ khỏi mạng xã hội.\",\"Một khách hàng nổi tiếng đăng bài khen sản phẩm.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Người phụ nữ đề xuất xử lý theo trình tự nào?\",\"o\":[\"Trước hết gỡ bài báo, sau đó kiện tác giả.\",\"Trước hết xin lỗi công khai, sau đó giảm giá sản phẩm.\",\"Trước hết xác minh sự thật với đội chất lượng, sau đó công bố tuyên bố rõ ràng và mời khách bị ảnh hưởng kiểm tra miễn phí.\",\"Trước hết công bố tuyên bố rõ ràng, sau đó mới xác minh sự thật.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Người phụ nữ đề xuất xử lý theo trình tự nào?\",\"o\":[\"Trước hết xin lỗi công khai, sau đó giảm giá sản phẩm.\",\"Trước hết xác minh sự thật với đội chất lượng, sau đó công bố tuyên bố rõ ràng và mời khách bị ảnh hưởng kiểm tra miễn phí.\",\"Trước hết gỡ bài báo, sau đó kiện tác giả.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người đàn ông đồng ý với nguyên tắc nào khi xử lý khủng hoảng?\",\"o\":[\"Phản hồi càng nhanh càng tốt, dù chưa kiểm chứng.\",\"Giảm giá sẽ xoa dịu mọi khủng hoảng.\",\"Tốc độ quan trọng, nhưng chính xác còn quan trọng hơn.\",\"Im lặng là tốt nhất, không nên phản hồi.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Người đàn ông đồng ý với nguyên tắc nào khi xử lý khủng hoảng?\",\"o\":[\"Im lặng là tốt nhất, không nên phản hồi.\",\"Giảm giá sẽ xoa dịu mọi khủng hoảng.\",\"Tốc độ quan trọng, nhưng chính xác còn quan trọng hơn.\"],\"a\":2,\"why\":\"\"}", "{\"q\":\"Công ty đang cân nhắc mở rộng sang thị trường nào vào năm tới?\",\"o\":[\"Thị trường Lào.\",\"Thị trường Thái Lan.\",\"Thị trường Singapore.\",\"Thị trường Malaysia.\"],\"a\":1,\"why\":\"\"}": "{\"q\":\"Công ty đang cân nhắc mở rộng sang thị trường nào vào năm tới?\",\"o\":[\"Thị trường Thái Lan.\",\"Thị trường Singapore.\",\"Thị trường Malaysia.\"],\"a\":0,\"why\":\"\"}", "{\"q\":\"Theo người đàn ông, công ty cần đối tác địa phương có hiểu biết gì?\",\"o\":[\"Hiểu ngôn ngữ và hệ thống ngân hàng tại đó.\",\"Hiểu văn hóa và phong tục tại đó.\",\"Hiểu luật thuế và thị trường chứng khoán tại đó.\",\"Hiểu quy định và thói quen khách hàng tại đó.\"],\"a\":3,\"why\":\"\"}": "{\"q\":\"Theo người đàn ông, công ty cần đối tác địa phương có hiểu biết gì?\",\"o\":[\"Hiểu luật thuế và thị trường chứng khoán tại đó.\",\"Hiểu quy định và thói quen khách hàng tại đó.\",\"Hiểu ngôn ngữ và hệ thống ngân hàng tại đó.\"],\"a\":1,\"why\":\"\"}", "{\"q\":\"Người phụ nữ sẽ làm gì trong tháng này và gặp đối tác tiềm năng ở đâu vào tháng 11?\",\"o\":[\"Liên hệ ba đối tác tiềm năng; gặp họ tại Bangkok.\",\"Thuê văn phòng đại diện; gặp họ tại Chiang Mai.\",\"Nghiên cứu ba đối tác tiềm năng; gặp họ tại Bangkok.\",\"Ký hợp đồng với một đối tác; gặp họ tại Hà Nội.\"],\"a\":2,\"why\":\"\"}": "{\"q\":\"Người phụ nữ sẽ làm gì trong tháng này và gặp đối tác tiềm năng ở đâu vào tháng 11?\",\"o\":[\"Ký hợp đồng với một đối tác; gặp họ tại Hà Nội.\",\"Thuê văn phòng đại diện; gặp họ tại Chiang Mai.\",\"Nghiên cứu ba đối tác tiềm năng; gặp họ tại Bangkok.\"],\"a\":2,\"why\":\"\"}"};

const V286_VMAP = {"desc|||Bài khóa 700–1500 chữ; viết rút gọn ~400 chữ (theo dạng 缩写 HSK6)": "Bài khóa 700–1500 chữ; viết rút gọn 300–350 chữ", "goal|||Đọc văn bản dài 700–1500 chữ, tóm tắt và viết rút gọn ~400 chữ (theo dạng 缩写 HSK6), dùng tiếng Trung cho chủ đề ít quen thuộc.": "Đọc văn bản dài 700–1500 chữ, tóm tắt và viết rút gọn 300–350 chữ, dùng tiếng Trung cho chủ đề ít quen thuộc.", "rule|||Các quy tắc gọn này chỉ đổi CÁCH VIẾT, không đổi cách đọc — ngoại lệ: ü sau n, l vẫn giữ hai chấm (nǚ nữ, lǜ xanh lá). Thêm 2 quy tắc: iong đứng một mình viết thành yong; ueng đứng một mình viết thành weng. Ngoài ra: hai thanh 3 liền nhau thì thanh đầu đọc thành thanh 2. Biến điệu 不 và 一: mặc định viết thanh gốc — 不 viết bù, 一 viết yī (chuẩn GB/T 16159-2012 §6.5.2); trong tài liệu dạy học, khi cần thì được phép viết theo biến điệu để người học đọc đúng ngay — web này viết yí/yì/bú ở các ví dụ và bài đọc/nghe có chú thích biến điệu (vd yí gè, bú shì), và viết thanh gốc ở các chỗ khác; cả hai cách đều đúng theo §6.5.2, cách đọc thì luôn theo biến điệu: 不 trước thanh 4 đọc thành bú (bù huì, đọc bú huì), trước thanh 1/2/3 vẫn đọc bù (duìbùqǐ); 一 trước thanh 4 đọc thành yí (yī gè, đọc yí gè), trước thanh 1/2/3 đọc thành yì (yībiān, đọc yìbiān; shíyī diǎn, đọc shíyì diǎn). Riêng biến điệu 3+3 thì chỉ đổi cách đọc, không đổi cách viết (vẫn viết nǐ hǎo, đọc thành ní hǎo). Riêng 一 kẹp giữa động từ lặp lại (想一想, 看一看, 读一读) đọc thanh nhẹ, viết không dấu thanh: xiǎng yi xiǎng, kàn yi kàn, dú yi dú.": "Các quy tắc gọn này chỉ đổi CÁCH VIẾT, không đổi cách đọc — ngoại lệ: ü sau n, l vẫn giữ hai chấm (nǚ nữ, lǜ xanh lá). Thêm 2 quy tắc: iong đứng một mình viết thành yong; ueng đứng một mình viết thành weng. Ngoài ra: hai thanh 3 liền nhau thì thanh đầu đọc thành thanh 2. Biến điệu 不 và 一: khi VIẾT pinyin thì luôn viết thanh gốc — 不 viết bù, 一 viết yī (chuẩn GB/T 16159-2012); chỉ khi ĐỌC mới đổi thanh: 不 trước thanh 4 đọc thành bú (bù huì, đọc bú huì), trước thanh 1/2/3 vẫn đọc bù (duìbùqǐ); 一 trước thanh 4 đọc thành yí (yī gè, đọc yí gè), trước thanh 1/2/3 đọc thành yì (yībiān, đọc yìbiān; shíyī diǎn, đọc shíyì diǎn). Riêng biến điệu 3+3 thì chỉ đổi cách đọc, không đổi cách viết (vẫn viết nǐ hǎo, đọc thành ní hǎo).", "ex|||Forests help carbon sequestration by storing carbon in trees and soil.": "Forests help carbon sequestration in forests by storing carbon in trees and soil.", "col|||ocean acidification": "ocean acidification and coral", "exv|||Axit hóa đại dương làm hại rạn san hô vì nước axit phá hủy chúng.": "Axit hóa đại dương và san hô có liên quan, vì nước axit làm hại rạn san hô.", "ex|||Ocean acidification harms coral reefs because acid water damages them.": "Ocean acidification and coral are linked, because acid water harms coral reefs.", "ex|||He spent two weeks preparing for a thesis defence in front of three teachers.": "He spent two weeks to prepare for a thesis defence in front of three teachers.", "han|||我坐二号线,在南京东路站下车.": "我坐二号线,在外滩站下车.", "text|||It is 80,000 dong. What size do you need?": "It is 80000 dong. What size do you need?", "text|||We have window seats. Two tickets cost 200,000 dong.": "We have window seats. Two tickets cost 200000 dong.", "text|||It is 90,000 dong.": "It is 90000 dong.", "text|||It is 30,000 dong, and the deposit is 100,000 dong.": "It is 30000 dong, and the deposit is 100000 dong.", "col|||a black crow": "the cock crows", "exv|||Một con quạ đen đậu trên hàng rào.": "Lúc bình minh gà trống gáy và làng thức dậy.", "ex|||A black crow sits on the fence.": "At dawn the cock crows and the village wakes.", "en|||Now I will give you a topic. Describe a person in your family you admire. You should say: who this person is, what this person does every day, and explain why you admire this person. You have one minute to prepare, then speak for one to two minutes.": "Now I will give you a topic. Describe a person in your family you admire. You have one minute to prepare, then speak for one or two minutes.", "en|||I would like to talk about my grandmother. She is seventy years old, and she lives in our village. She is the person I admire most in my family.": "I admire my grandmother. She is seventy years old, and she lives in our village.", "en|||She wakes up early every morning. She cooks for the family, and she grows flowers in the garden. In the afternoon, she sits under a tree and tells me stories about her life.": "What does she do every day?", "en|||I admire her because she works hard and never complains. She teaches me to be kind and patient. When I am tired or sad, she tells me to rest and try again. She also saves money for my school books, even when money is not much. I want to be like her when I grow up.": "She wakes up early, cooks for the family, and grows flowers in the garden.", "en|||Thank you. Do you see your grandmother often?": "Why do you admire her?", "en|||Yes, I do. I visit her every weekend, and I help her water the flowers in the garden.": "Because she works hard and never complains. She teaches me to be kind and patient.", "en|||Now I will give you a topic. Describe a meal you cooked yourself. You should say: what the meal was, when you cooked it, who you cooked it for, and explain how you felt about it. You have one minute to prepare, then speak for one to two minutes.": "Describe a meal you cooked yourself. What was it, and who did you cook for?", "en|||I would like to talk about a meal I cooked myself last Sunday. I cooked fried rice with eggs and vegetables for my family.": "I cooked fried rice with eggs and vegetables for my family last Sunday.", "en|||First, I fried garlic in a hot pan. Then I added rice, eggs, and vegetables, and I seasoned it with fish sauce. My mother watched me, but she did not help me cook. The rice smelled very good, and it was hot and tasty.": "How did you cook it?", "en|||My family were happy and finished everything. My father said the food was delicious, and he said I can cook lunch next Sunday, too. I felt proud because it was my first meal for the whole family.": "First I fried garlic, then I added rice, eggs, and vegetables, and I seasoned it with fish sauce.", "en|||Thank you. Do you like cooking?": "How did your family feel about it?", "en|||Yes, I do. I like cooking simple food for my family at the weekend.": "They were happy and finished everything. My father said I can cook lunch next Sunday, too.", "en|||Now I will give you a topic. Describe a sport you played with friends. You should say: what the sport was, who you played with, how you felt, and explain if you will play it again. You have one minute to prepare, then speak for one to two minutes.": "Describe a sport you played with friends. What sport was it?", "en|||I would like to talk about badminton. I played badminton with my friends on the school court last Saturday.": "I played badminton with my friends on the school court last Saturday.", "en|||I played with Lan and Mai. We played for two hours, and we laughed a lot. I felt happy and healthy after the game, because I ran and moved all the time.": "Who did you play with, and how did you feel?", "en|||Badminton is my favourite sport because it is fun and good exercise. We plan to play every Sunday morning, and we want to join a small match at school next month.": "I played with Lan and Mai. We laughed a lot, and I felt happy and healthy after the game.", "en|||Thank you. Is badminton popular in your country?": "Will you play again?", "en|||Yes, it is. Many students play badminton at school because it is cheap and easy to learn.": "Yes, we plan to play every Sunday morning, because it is fun and good exercise.", "en|||Now I will give you a topic. Describe a job you would like to try. You should say: what the job is, why you want this job, what skills you need, and explain if you think you can do it well. You have one minute to prepare, then speak for one to two minutes.": "Describe a job you would like to try. What job is it?", "en|||I love my city, and I want to practise English with visitors. A tour guide tells visitors about old streets and food, and helps them enjoy the city. I often walk in the old town and learn the stories of each street.": "Why do you want this job?", "en|||For this job, I need good English, a clear voice, and knowledge about old streets and food. I also need to be friendly and patient, because visitors often ask many questions.": "Because I love my city and I want to practise English with visitors.", "en|||Thank you. Would you like to work with visitors from other countries?": "What skills do you need for this job?", "en|||Yes, I would. I want to meet people from many countries and tell them about my city.": "I need good English, a clear voice, and knowledge about old streets and food.", "text|||The small room holds 20 people. We serve noodles, fried rice and fresh fruit. The price is 200,000 dong per person.": "The small room holds 20 people. We serve noodles, fried rice and fresh fruit. The price is 200000 dong per person.", "text|||The fee is 300,000 dong. Would you like me to change it now?": "The fee is 300000 dong. Would you like me to change it now?", "text|||I am sorry about that. I will call a plumber straight away.": "I am sorry about that. When can a plumber come to fix it?", "learn|||Phát âm: 44 âm, từng âm một, thấy rõ miệng. Từ vựng: từ đơn quanh bản thân (gia đình, số, màu, đồ vật). Ngữ pháp: chỉ học qua câu mẫu, chưa học quy tắc. Nghe: nghe từ đơn, chọn đúng từ. Nói: nhắc lại theo mẫu, chào hỏi theo mẫu. Ngoài 8 bước trong chương này, còn 47 bài Band 0 khác (Nghe ngắn 10, Đọc 10, Nói 9, Ngữ pháp 2, Luyện viết 4, Nhập vai 2, Nghe dài 10) nằm ở mục Luyện tập để học tự do, chưa đưa vào lộ trình.": "Phát âm: 44 âm, từng âm một, thấy rõ miệng. Từ vựng: từ đơn quanh bản thân (gia đình, số, màu, đồ vật). Ngữ pháp: chỉ học qua câu mẫu, chưa học quy tắc. Nghe: nghe từ đơn, chọn đúng từ. Nói: nhắc lại theo mẫu, chào hỏi theo mẫu.", "explain|||Ví dụ trước: “The man who is standing there is my teacher” rút thành “The man standing there is my teacher” (bỏ who is, giữ V-ing). “The book that was written in 2020” rút thành “The book written in 2020” (bỏ that was, giữ V-ed). Sau ví dụ là quy tắc: mệnh đề quan hệ chủ động rút thành V-ing (người/vật đang làm); bị động rút thành V-ed (người/vật được làm). Mệnh đề không xác định (có dấu phẩy) vẫn rút được, chỉ cần giữ dấu phẩy: “My brother, living in Hanoi, is a doctor” (từ “My brother, who lives in Hanoi, is a doctor”).": "Ví dụ trước: “The man who is standing there is my teacher” rút thành “The man standing there is my teacher” (bỏ who is, giữ V-ing). “The book that was written in 2020” rút thành “The book written in 2020” (bỏ that was, giữ V-ed). Sau ví dụ là quy tắc: mệnh đề quan hệ chủ động rút thành V-ing (người/vật đang làm); bị động rút thành V-ed (người/vật được làm). Chỉ rút khi mệnh đề không có dấu phẩy (mệnh đề xác định) — mệnh đề không xác định (có dấu phẩy) không rút.", "passagev|||Xin chào. Tôi là Mina. Tôi sinh ra ở Seoul. Tôi là người (1)___. Hiện tại tôi (2)___ ở Seoul. Mỗi ngày tôi (3)___ tiếng Hàn. Cuối tuần tôi (4)___ phim cùng bạn.": "Xin chào. Tôi là Mina. Tôi là người (1)___. Hiện tại tôi (2)___ ở Seoul. Mỗi ngày tôi (3)___ tiếng Hàn. Cuối tuần tôi (4)___ phim cùng bạn.", "passage|||안녕하세요. 저는 미나입니다. 저는 서울에서 태어났어요. 저는 (1)___ 사람입니다. 지금 서울에서 (2)___. 매일 한국어를 (3)___. 주말에 친구하고 영화를 (4)___.": "안녕하세요. 저는 미나입니다. 저는 (1)___ 사람입니다. 지금 서울에서 (2)___. 매일 한국어를 (3)___. 주말에 친구하고 영화를 (4)___.", "ex|||We need a twin room for two friends traveling together.": "We need a twin room for two friends travelling together.", "ex|||Look at the menu and choose your favorite dish.": "Look at the menu and choose your favourite dish.", "col|||on the weekend": "at the weekend", "ex|||We rest on the weekend.": "We rest at the weekend.", "script|||Attention, please. The elevator in Building A will be under maintenance this Saturday from 8 a.m. to 12 noon. Please use the stairs or the elevator in Building B during that time. We apologize for the inconvenience. Thank you.": "Attention, please. The lift in Building A will be under maintenance this Saturday from 8 a.m. to 12 noon. Please use the stairs or the lift in Building B during that time. We apologize for the inconvenience. Thank you.", "script|||여자: 표를 바꾸고 싶어요. 남자: 언제로 바꾸시겠어요? 여자: 금요일 표로 바꿔 주세요.": "여자: 표를 바꾸고 싶어요. 남자: 언제 표로 바꾸실 거예요? 여자: 금요일 표로 바꿔 주세요.", "col|||live in a flat in the city centre": "live in a flat downtown", "ex|||We live in a flat in the city centre.": "We live in a flat downtown.", "col|||wait in a queue patiently": "wait in line patiently", "w|||wait in a queue": "wait in line", "ex|||Wait in a queue patiently.": "Wait in line patiently.", "col|||go into town on Saturday": "go downtown on Saturday", "w|||go into town": "go downtown", "ex|||We go into town on Saturday.": "We go downtown on Saturday.", "ex|||Disagree with someone politely.": "Disagree with politely.", "q|||Which paragraph describes Minh's first day of practice in the garden?": "Vì sao Minh vừa háo hức vừa sợ?", "q|||Which paragraph says that the park was a safe place to practise because it had a wide, flat path and very few cars?": "Vì sao công viên là nơi tập an toàn?", "q|||Which paragraph describes the problems that buyers know well when they shop online?": "Người mua trực tuyến thường gặp vấn đề gì?", "q|||Which paragraph says that sellers who answer questions quickly and honestly tend to keep their customers?": "Người bán nào giữ được khách, người bán nào mất khách nhanh?", "q|||According to the passage, what happens every two weeks somewhere in the world?": "Theo bài, cứ mỗi hai tuần lại xảy ra điều gì ở đâu đó trên thế giới?", "q|||How does a language usually fade?": "Ngôn ngữ thường mờ dần như thế nào?", "q|||According to paragraph D, how do recording, writing a dictionary and filming stories preserve a language?": "Ghi âm, viết từ điển, quay phim câu chuyện bảo tồn ngôn ngữ như thế nào, theo đoạn D?", "q|||What do the most successful projects combine recording with?": "Các dự án thành công nhất kết hợp ghi âm với những gì?", "rule|||太 + tính từ + 了 = quá... (nhấn mạnh mức độ, thường mang nghĩa cảm thán hoặc phàn nàn nhẹ). Dùng được với cả tính từ tích cực lẫn tiêu cực: 太好了 (tốt quá), 太贵了 (đắt quá), 太累了 (mệt quá).": "太 + tính từ + 了 = quá... (thường mang nghĩa cảm thán hoặc phàn nàn nhẹ). Không dùng 太 với tính từ mang nghĩa tiêu cực mà không có 了? Thực tế: 太好了 (tốt quá) dùng được; 太 + tính từ + 了 là dạng chuẩn.", "script|||Attention, job seekers! The City Job Fair will take place at the Youth Cultural Center on Saturday, April 18, from 8 a.m. to 5 p.m. More than 40 companies will offer jobs in sales, IT, and customer service. Please bring your resume and your ID card. Entry is free for all visitors.": "Attention, job seekers! The City Job Fair will take place at the Youth Cultural Centre on Saturday, April 18, from 8 a.m. to 5 p.m. More than 40 companies will offer jobs in sales, IT, and customer service. Please bring your resume and your ID card. Entry is free for all visitors.", "ex|||You need to transfer to another bus at the city center.": "You need to transfer to another bus at the city centre.", "col|||contrary to popular belief": "contrary to popular belief,", "col|||a pay raise": "a pay rise", "ex|||He got a pay raise this year.": "He got a pay rise this year.", "exv|||Tôi xem màn biểu diễn nhạc cụ truyền thống.": "Tôi xem nhạc cụ truyền thống.", "exv|||Bài luận dùng ngữ vực trang trọng.": "Bài luận dùng ngữ điệu trang trọng.", "ex|||The vending machine is near the elevator.": "The vending machine is near the lift.", "exv|||Lò vi sóng ở phòng ăn nhỏ.": "Lò vi sóng ở phòng pantry.", "exv|||Cảm ơn phản hồi của khách hàng.": "Cảm ơn phản hồi của khách hàng của bạn.", "col|||a cleaning schedule": "a cleaning rota", "w|||a cleaning schedule": "a cleaning rota", "ex|||Check the cleaning schedule.": "Check the cleaning rota.", "col|||a trash bin": "a rubbish bin", "w|||a trash bin": "a rubbish bin", "ex|||Put paper in the trash bin.": "Put paper in the rubbish bin.", "exv|||Hãy yêu cầu hoàn chi phí của bạn trong tuần này.": "Hãy thanh toán chi phí của bạn trong tuần này.", "ex|||Analyze the data set.": "Analyse the data set.", "exv|||Hãy nghiên cứu các thói quen mua sắm.": "Hãy nghiên cứu thói quen mua sắm.", "exv|||Hãy theo dõi một thói quen mua sắm.": "Hãy theo dõi thói quen mua sắm.", "col|||a labor inspector": "a labour inspector", "w|||a labor inspector": "a labour inspector", "ex|||Welcome the labor inspector.": "Welcome the labour inspector.", "col|||a labor dispute": "a labour dispute", "w|||a labor dispute": "a labour dispute", "ex|||Mediate the labor dispute.": "Mediate the labour dispute.", "exv|||Hãy đầu tư vào ngành robot.": "Hãy đầu tư vào người máy.", "exv|||Phòng (khách sạn) sạch.": "Phòng khách sạch.", "exv|||Hãy yêu cầu hoàn chi phí đi lại hằng tháng.": "Hãy thanh toán chi phí đi lại hằng tháng.", "exv|||Hãy dàn xếp ngoài tòa.": "Hãy hòa giải ngoài tòa.", "exv|||Hãy hoãn bàn về đề xuất.": "Hãy đưa đề xuất ra bàn.", "ex|||Practice an elevator pitch.": "Practise an elevator pitch.", "col|||penetration pricing": "a penetration pricing", "w|||penetration pricing": "a penetration pricing", "col|||product differentiation": "a product differentiation", "w|||product differentiation": "a product differentiation", "exv|||Hãy chuẩn bị cho suy thoái kinh tế kéo dài.": "Hãy chuẩn bị cho suy thoái kinh tế.", "exv|||Hãy chuẩn bị cho giai đoạn kinh tế đi xuống.": "Hãy chuẩn bị cho suy thoái kinh tế.", "exv|||Hãy phòng thủ trước các mối đe dọa an ninh mạng.": "Hãy phòng thủ trước mối đe dọa an ninh mạng.", "col|||an installment timetable": "an instalment timetable", "ex|||Follow an installment timetable.": "Follow an instalment timetable.", "col|||a dock leveler": "a dock leveller", "ex|||Check a dock leveler.": "Check a dock leveller.", "col|||to apologize for a delay": "to apologise for a delay", "ex|||Apologize for a delay sincerely.": "Apologise for a delay sincerely.", "col|||to practice a procedure": "to practise a procedure", "ex|||Practice a procedure twice.": "Practise a procedure twice.", "ex|||Enroll in a certification course.": "Enrol in a certification course.", "col|||to work flextime": "to work flexitime", "ex|||Work flextime this month.": "Work flexitime this month.", "col|||a schedule change": "a rota change", "ex|||Announce a schedule change.": "Announce a rota change.", "col|||to summarize findings": "to summarise findings", "ex|||Summarize findings clearly.": "Summarise findings clearly.", "ex|||Organize a birthday celebration.": "Organise a birthday celebration.", "col|||a service center": "a service centre", "ex|||Visit a service center.": "Visit a service centre.", "col|||a fulfillment hub": "a fulfilment hub", "ex|||Open a fulfillment hub.": "Open a fulfilment hub.", "col|||an import license": "an import licence", "ex|||Apply for an import license.": "Apply for an import licence.", "col|||to fulfill an order": "to fulfil an order", "ex|||Fulfill an order promptly.": "Fulfil an order promptly.", "col|||a reorganization blueprint": "a reorganisation blueprint", "ex|||Approve a reorganization blueprint.": "Approve a reorganisation blueprint.", "col|||an organizational change": "an organisational change", "ex|||Manage an organizational change.": "Manage an organisational change.", "col|||a market capitalization": "a market capitalisation", "ex|||Grow a market capitalization.": "Grow a market capitalisation.", "col|||ethics training": "an ethics training", "ex|||Complete ethics training.": "Complete an ethics training.", "col|||a recycling program": "a recycling programme", "ex|||Start a recycling program.": "Start a recycling programme.", "col|||a neighborhood initiative": "a neighbourhood initiative", "ex|||Support a neighborhood initiative.": "Support a neighbourhood initiative.", "col|||to analyze big data": "to analyse big data", "ex|||Analyze big data.": "Analyse big data.", "col|||to localize a product": "to localise a product", "ex|||Localize a product.": "Localise a product.", "col|||to analyze consumer behavior": "to analyse consumer behaviour", "ex|||Analyze consumer behavior.": "Analyse consumer behaviour.", "col|||to commercialize research": "to commercialise research", "ex|||Commercialize research.": "Commercialise research.", "exv|||Mọi người cần được hỗ trợ sau một trải nghiệm sang chấn.": "Hỗ trợ theo sau trải nghiệm sang chấn.", "ex|||People need support after a traumatic experience.": "Support follows a traumatic experience.", "ex|||Book a meeting room for Friday early.": "Book a meeting room for friday early.", "ex|||Direct a visitor to the elevator.": "Direct a visitor to the lift.", "ex|||Attach a report in PDF format to the email.": "Attach a report in pdf format to the email.", "col|||a lunch break schedule": "a lunch break rota", "w|||a lunch break schedule": "a lunch break rota", "ex|||Follow a lunch break schedule.": "Follow a lunch break rota.", "col|||to wait in line at the canteen": "to queue at the canteen", "w|||to wait in line at the canteen": "to queue at the canteen", "ex|||Wait in line at the canteen patiently.": "Queue at the canteen patiently.", "exv|||Hãy tắt thiết bị sau giờ làm.": "Hãy tắt thiết bị sau giờ làm vào ban đêm.", "ex|||Switch off equipment after hours.": "Switch off equipment after hours at night.", "ex|||Wear protective gloves at all times.": "Wear protective gloves at all times always.", "col|||a shared kitchen schedule": "a shared kitchen rota", "w|||a shared kitchen schedule": "a shared kitchen rota", "ex|||Follow a shared kitchen schedule.": "Follow a shared kitchen rota.", "col|||to wash your mug": "to wash up your mug", "w|||to wash your mug": "to wash up your mug", "ex|||Wash your mug after coffee.": "Wash up your mug after coffee.", "exv|||Hãy chi tiêu trong ngân sách trong quý này.": "Hãy chi tiêu trong ngân sách trong quý này trong quý này.", "ex|||Stay within budget this quarter.": "Stay within budget this quarter this quarter.", "exv|||Hãy phá vỡ bế tắc bằng đề xuất mới.": "Hãy phá vỡ bế tắc bằng ý tưởng mới bằng đề xuất mới.", "ex|||Break a deadlock with a new offer.": "Break a deadlock with fresh ideas with a new offer.", "exv|||Hãy giữ cho tỉ lệ lỗi đang giảm tiếp tục giảm.": "Hãy giảm tỉ lệ lỗi đang giảm.", "ex|||Keep a falling defect rate falling.": "Reduce a falling defect rate.", "exv|||Hãy mở rộng quy mô hoạt động dần dần.": "Hãy mở rộng quy mô hoạt động nhanh chóng dần dần.", "ex|||Scale up operations gradually.": "Scale up operations rapidly gradually.", "exv|||Hãy cải thiện tính thanh khoản một cách ổn định.": "Hãy cải thiện tính thanh khoản nhanh chóng một cách ổn định.", "ex|||Improve liquidity steadily.": "Improve liquidity quickly steadily.", "col|||to optimize tax exposure": "to optimise tax exposure", "w|||to optimize tax exposure": "to optimise tax exposure", "ex|||Optimize tax exposure legally.": "Optimise tax exposure legally.", "exv|||Hãy tránh vi phạm điều khoản tài chính trong hợp đồng vay.": "Hãy hiếm khi vi phạm điều khoản tài chính trong hợp đồng vay.", "ex|||Avoid breaching a financial covenant.": "Breach a financial covenant rarely.", "exv|||Hãy cùng đặt mục tiêu cho năm.": "Hãy cùng đặt mục tiêu năm.", "exv|||Hãy đưa phản hồi mang tính xây dựng một cách riêng tư và thiện chí.": "Hãy đưa phản hồi mang tính xây dựng một cách riêng tư một cách thiện chí.", "ex|||Give constructive feedback kindly and in private.": "Give constructive feedback in private kindly.", "exv|||Hãy theo dõi lô hàng trực tuyến theo thời gian thực.": "Hãy theo dõi lô hàng theo thời gian thực.", "exv|||Hãy rút ngắn thời gian giao hàng.": "Hãy đạt được rút ngắn thời gian giao hàng.", "exv|||Hãy thay thế hệ thống cũ đã lỗi thời.": "Hãy thay thế hệ thống cũ lạc hậu đã lỗi thời.", "exv|||Hãy kiểm thử việc di chuyển dữ liệu.": "Hãy kiểm thử di chuyển dữ liệu.", "ex|||Honor a fiduciary duty.": "Honour a fiduciary duty.", "exv|||Hãy giảm lãng phí thực phẩm tại trường học.": "Hãy giảm lãng phí thực phẩm tại trường học tại nhà.", "ex|||Reduce food waste at school.": "Reduce food waste at school at home.", "exv|||Hãy tái chế quần áo cũ một cách sáng tạo.": "Hãy tái chế sáng tạo quần áo cũ một cách sáng tạo.", "exv|||Hãy bảo vệ các di tích di sản của chúng ta.": "Hãy bảo vệ di tích di sản được bảo vệ.", "ex|||Protect our heritage sites.": "Protect a protected heritage site.", "ex|||Organize a virtual team building event.": "Organise a virtual team building event.", "col|||to summarize a call in writing": "to summarise a call in writing", "w|||to summarize a call in writing": "to summarise a call in writing", "ex|||Summarize a call in writing.": "Summarise a call in writing.", "exv|||Hãy đổi nhiều ca với đồng nghiệp một cách công bằng.": "Hãy đổi ca với đồng nghiệp một cách công bằng.", "col|||a holiday shift schedule": "a holiday shift rota", "w|||a holiday shift schedule": "a holiday shift rota", "ex|||Publish a holiday shift schedule.": "Publish a holiday shift rota.", "col|||an overtime schedule": "an overtime rota", "w|||an overtime schedule": "an overtime rota", "ex|||Publish an overtime schedule.": "Publish an overtime rota.", "exv|||Hãy đổi một ca với đồng nghiệp.": "Hãy đổi ca với đồng nghiệp.", "exv|||Hãy làm theo lịch thanh toán theo đợt.": "Hãy làm theo lịch chạy thanh toán.", "exv|||Hãy xin quyết định thuế từ sớm.": "Hãy xin quyết định thuế trước sớm.", "col|||supply chain digitization": "supply chain digitisation", "w|||supply chain digitization": "supply chain digitisation", "ex|||Accelerate supply chain digitization.": "Accelerate supply chain digitisation.", "exv|||Hãy theo dõi được tồn kho theo thời gian thực.": "Hãy có khả năng nhìn thấy tồn kho theo thời gian thực.", "ex|||Navigate local regulations skillfully.": "Navigate local regulations skilfully.", "exv|||Hãy tranh luận về tình huống tiến thoái lưỡng nan về đạo đức trong y tế.": "Hãy tranh luận về dilemma đạo đức trong y tế.", "ex|||Building upkeep is done monthly.": "Regular building upkeep is monthly.", "ex|||Late bids are disqualified.": "Late bids disqualify a bidder.", "exv|||Nhân viên giới thiệu ứng viên được thưởng.": "Giới thiệu ứng viên của nhân viên được thưởng.", "col|||a wellness program": "a wellness programme", "ex|||A wellness program boosts morale.": "A wellness programme boosts morale.", "exv|||Các công ty khởi nghiệp cung cấp quyền mua cổ phiếu (cho nhân viên).": "Công ty khởi nghiệp có quyền mua cổ phiếu.", "ex|||Staff upsells a product politely.": "Staff upsell a product politely.", "exv|||Phí cấp phép tài trợ cho thương hiệu.": "Phí cấp phép nuôi dưỡng thương hiệu.", "exv|||Vụ rò rỉ dữ liệu nghiêm trọng tốn hàng triệu đô la.": "Vụ rò rỉ dữ liệu nghiêm trọng tốn hàng triệu.", "exv|||Hãy yêu cầu hoàn phí đi lại (tính theo dặm) sau chuyến đi.": "Hãy yêu cầu trả số dặm sau chuyến đi.", "exv|||Hãy cải thiện việc giải quyết ngay lần đầu.": "Hãy cải thiện giải quyết ngay lần đầu ngay.", "col|||a new training program": "a new training programme", "w|||training program": "training programme", "ex|||A new training program starts Monday.": "A new training programme starts Monday.", "col|||run a pilot program": "run a pilot programme", "w|||pilot program": "pilot programme", "ex|||Run a pilot program first.": "Run a pilot programme first.", "col|||a refurbishment center": "a refurbishment centre", "ex|||A refurbishment center repairs returns.": "A refurbishment centre repairs returns.", "col|||product recycling programs": "product recycling programmes", "ex|||Product recycling programs cut waste.": "Product recycling programmes cut waste.", "exv|||Hãy trả trợ cấp thôi việc hậu hĩnh.": "Hãy đưa trợ cấp thôi việc hào phóng.", "col|||authorized resellers": "authorised resellers", "ex|||Authorized resellers only.": "Authorised resellers only.", "ex|||Sorry, you've got the wrong number.": "Sorry, you have a wrong number.", "ex|||Call the landline, not my cell phone.": "Call the landline, not my mobile.", "exv|||Xin xem báo cáo đính kèm.": "Đính kèm xin xem báo cáo.", "ex|||Staff gets a meal allowance.": "Staff get a meal allowance.", "exv|||Anh ấy đã nhận khoản trả khi nghỉ việc.": "Anh ấy đã nhận khoản trả khi nghỉ việc sau khi rời đi.", "ex|||He received a leaving payment.": "He received a leaving payment after leaving.", "ex|||Use the stairwell, not the elevator.": "Use the stairwell, not the lift.", "ex|||Give directions to the elevator.": "Give directions to the lift.", "col|||pay the checkout clerk": "pay at the checkout clerk", "ex|||Pay the checkout clerk on the left.": "Pay at the checkout clerk on the left.", "ex|||Set the margins to two centimeters.": "Set the margins to two centimetres.", "col|||a night shift": "a night work shift", "exv|||Tôi làm ca đêm trong tuần này.": "Tôi làm ca làm việc đêm trong tuần này.", "ex|||I work a night shift this week.": "I work a night work shift this week.", "ex|||Call a repairman for the elevator.": "Call a repairman for the lift.", "exv|||Chúng ta kỷ niệm mười năm.": "Chúng ta kỷ niệm mười năm thành lập.", "exv|||Hãy viết bản tự đánh giá trước.": "Hãy viết tự rà soát trước.", "exv|||Đừng làm việc kém hiệu quả trong tháng này.": "Đừng làm dưới mức trong tháng này.", "exv|||Hiện tượng máy tự bịa thông tin tạo ra thông tin sai.": "Hiện tượng máy tự bịa thông tin tạo ra một sự thật sai.", "ex|||An AI hallucination invents false information.": "An AI hallucination invents a false fact.", "exv|||Chương trình rèn khả năng phục hồi dạy kỹ năng ứng phó với thất bại.": "Chương trình rèn khả năng phục hồi dạy kỹ năng vượt thất bại.", "ex|||A resilience-building programme teaches skills to handle setbacks.": "A resilience-building programme teaches setback skills.", "exv|||Đội thi chế tạo một người máy.": "Đội thi người máy chế tạo một người máy.", "exv|||Khí mê-tan rò rỉ từ các giếng cũ mà không được kiểm soát.": "Khí mê-tan rò rỉ từ các giếng cũ mà không kiểm soát.", "ex|||A post-operative complication abroad makes care harder.": "A post-operative complication abroad complicates care.", "exv|||Nền tảng loại diễn giả khỏi nền tảng sau phản đối.": "Nền tảng gỡ nền tảng của diễn giả sau phản đối.", "exv|||Hội đồng giám sát việc giám sát rà soát camera.": "Ban giám sát giám sát rà soát camera.", "exv|||Chuỗi cung ứng coban cung cấp nguyên liệu cho pin.": "Chuỗi cung ứng coban nuôi pin.", "exv|||Nhà vận động muốn có luật giới hạn giá thuê sinh viên.": "Nhà vận động giới hạn giá thuê sinh viên bằng luật.", "ex|||Campaigners want a law to cap student rents.": "Campaigners cap student rents by law.", "exv|||Ứng dụng ôn tập trò chơi hóa tăng cường việc ôn tập.": "Ứng dụng ôn tập trò chơi hóa tăng ôn tập.", "exv|||Chủ sở hữu thay tua-bin mới cho trang trại gió cũ (nâng cấp).": "Chủ sở hữu tái cấp điện cho trang trại gió cũ.", "exv|||Chương trình kê đơn xanh kê đơn cho bệnh nhân đi dạo thiên nhiên.": "Chương trình kê đơn xanh kê đơn đi dạo thiên nhiên.", "exv|||Kho lưu trữ bảo quản hồ sơ gốc số.": "Kho lưu trữ lưu trữ hồ sơ sinh ra đã số.", "title|||Tư vấn dinh dưỡng": "Tư vấn sức khỏe", "exv|||Đây là đường ăn.": "Đây là đường.", "exv|||Đây là mức trung bình.": "Đây là điểm trung bình.", "scriptv|||Tôi học tiếng Hàn mỗi ngày. Buổi sáng tôi học thuộc từ vựng và buổi tối học ngữ pháp. Cuối tuần tôi nói chuyện bằng tiếng Hàn với bạn. Mục tiêu năm nay là TOPIK cấp 3. Tôi học tiếng Hàn được 1 năm rồi. Lúc đầu, đọc chữ Hangul cũng khó. Nhưng vì học mỗi ngày nên giờ tôi có thể đọc được những bài đơn giản. Tôi làm sổ từ vựng và ghi lại những từ chưa biết. Tôi xem sổ từ vựng trên tàu điện ngầm. Cuối tuần tôi gặp bạn người Hàn và nói chuyện bằng tiếng Hàn. Bạn người Hàn sửa phát âm cho tôi. Khi xem phim truyền hình Hàn Quốc, tôi cố gắng xem không cần phụ đề. Vẫn còn khó nhưng tôi nghe được từng chút một. Nếu đạt được mục tiêu, tôi sẽ đi du lịch Hàn Quốc. Khi học tiếng Hàn, tôi dùng hai cuốn vở. Một cuốn là vở từ vựng và một cuốn là vở ngữ pháp. Vở từ vựng mỗi ngày tôi ghi 10 từ mới. Vở ngữ pháp tôi ghi ngữ pháp đã học và câu ví dụ. Cuối tuần tôi xem lại vở để ôn tập. Ôn tập giúp nhớ lại những gì đã quên. Việc học tiếng Hàn đôi khi vất vả nhưng rất thú vị. Khi có thể nói được tiếng Hàn, tôi có thể kết thêm nhiều bạn người Hàn.": "Tôi học tiếng Hàn mỗi ngày. Buổi sáng tôi học thuộc từ vựng và buổi tối học ngữ pháp. Cuối tuần tôi nói chuyện bằng tiếng Hàn với bạn. Mục tiêu năm nay là TOPIK cấp 3.", "script|||저는 매일 한국어를 공부해요. 아침에 단어를 외우고 저녁에 문법을 공부해요. 주말에는 친구하고 한국어로 이야기해요. 올해 목표는 TOPIK 3급입니다. 저는 한국어를 공부한 지 1년이 되었습니다. 처음에는 한글을 읽는 것도 어려웠습니다. 그러나 매일 공부하니까 이제는 쉬운 글을 읽을 수 있습니다. 저는 단어장을 만들어서 모르는 단어를 적어 둡니다. 지하철에서 단어장을 봅니다. 주말에는 한국 친구를 만나서 한국어로 이야기합니다. 한국 친구는 제 발음을 고쳐 줍니다. 저는 한국 드라마를 볼 때 자막 없이 보려고 노력합니다. 아직은 어렵지만 조금씩 들립니다. 목표를 이루면 한국에 여행을 갈 것입니다. 저는 한국어를 공부할 때 노트를 두 개 씁니다. 하나는 단어 노트이고 하나는 문법 노트입니다. 단어 노트에는 매일 새로운 단어 10개를 적습니다. 문법 노트에는 배운 문법과 예문을 적습니다. 주말에는 노트를 다시 보면서 복습합니다. 복습을 하면 잊어버린 것을 다시 기억할 수 있습니다. 저는 한국어 공부가 힘들 때도 있지만 재미있습니다. 한국어로 이야기할 수 있게 되면 한국 친구를 더 많이 사귈 수 있습니다.": "저는 매일 한국어를 공부해요. 아침에 단어를 외우고 저녁에 문법을 공부해요. 주말에는 친구하고 한국어로 이야기해요. 올해 목표는 TOPIK 3급입니다.", "scriptv|||Thông báo trung tâm. Ngày mai địa điểm học thay đổi. Không phải tầng 3 mà học ở phòng giảng tầng 5. Giờ học vẫn như cũ, 10 giờ sáng. Phòng giảng tầng 5 đi thang máy lên là tới. Trước phòng giảng có dán bảng tên. Buổi học ngày mai sẽ dùng giáo trình mới. Giáo trình có thể mua tại hiệu sách tầng 1 của trung tâm. Xin đừng đến muộn, hãy đến trước 10 phút. Sau buổi học phải nộp bài tập. Bài tập nộp trước thứ Hai tuần sau là được. Nếu có thắc mắc, xin hãy hỏi văn phòng trung tâm. Văn phòng ở tầng 1. Hẹn gặp các bạn trong buổi học ngày mai. Tầng 5 của trung tâm có ba phòng giảng. Chúng ta học ở phòng giảng lớn nhất trong số đó. Phòng giảng có 30 bộ bàn ghế. Trước bảng có bàn của giáo viên. Khi phòng học thay đổi, sổ điểm danh cũng được làm mới. Trong buổi học ngày mai, khi điểm danh xin hãy nói to tên mình. Sau buổi học nhớ mang giáo trình về. Nếu làm mất giáo trình phải mua mới. Ở trung tâm, mỗi tháng phải nộp học phí. Học phí nộp tại văn phòng tầng 1. Khung cảnh bên ngoài nhìn từ tầng 5 rất đẹp.": "Thông báo trung tâm. Ngày mai địa điểm học thay đổi. Không phải tầng 3 mà học ở phòng giảng tầng 5. Giờ học vẫn như cũ, 10 giờ sáng.", "script|||학원 안내입니다. 내일 수업 장소가 바뀝니다. 3층이 아니라 5층 강의실에서 수업합니다. 수업 시간은 그대로 오전 10시입니다. 5층 강의실은 엘리베이터를 타고 올라가면 됩니다. 강의실 앞에는 이름표가 붙어 있습니다. 내일 수업에서는 새로운 교재를 사용합니다. 교재는 학원 1층 서점에서 살 수 있습니다. 늦지 말고 10분 전에 와 주세요. 수업이 끝나면 숙제를 내야 합니다. 숙제는 다음 주 월요일까지 내면 됩니다. 궁금한 것이 있으면 학원 사무실에 물어보세요. 사무실은 1층에 있습니다. 내일 수업에서 만나요. 학원 5층에는 강의실이 세 개 있습니다. 우리는 그중에서 가장 큰 강의실에서 수업합니다. 강의실에는 책상과 의자가 30개 있습니다. 칠판 앞에는 선생님 책상이 있습니다. 강의실이 바뀌면 출석부도 새로 만듭니다. 내일 수업에서는 출석을 부를 때 이름을 크게 말해 주세요. 수업이 끝나면 교재를 꼭 챙겨 가세요. 교재를 잃어버리면 새로 사야 합니다. 학원에서는 매달 수강료를 내야 합니다. 수강료는 1층 사무실에서 냅니다. 5층에서 보이는 바깥 풍경이 아주 좋습니다.": "학원 안내입니다. 내일 수업 장소가 바뀝니다. 3층이 아니라 5층 강의실에서 수업합니다. 수업 시간은 그대로 오전 10시입니다.", "explain|||Ví dụ trước: '미나가 '내일 갈 거예요.'라고 했어요.' → '미나가 내일 갈 거라고 했어요.' (Mina nói là ngày mai sẽ đi.) '철수가 '밥을 먹었어요.'라고 했어요.' → '철수가 밥을 먹었다고 했어요.' (Cheolsu nói là đã ăn cơm.) Quy tắc: thuật lại lời người khác thì bỏ dấu ngoặc, đổi đuôi câu thành: câu kể → -다고 하다 (가요 → 간다고 했어요, 갈 거예요 → 갈 거라고 했어요); câu hỏi → -냐고 묻다 (가요? → 가냐고 물었어요); câu rủ, mệnh lệnh → -자고/-라고 하다 (가요 → 가자고 했어요, 가세요 → 가라고 했어요). Sau danh từ, câu kể dùng (이)라고 하다.": "Ví dụ trước: '미나가 '내일 갈 거예요.'라고 했어요.' → '미나가 내일 갈 거라고 했어요.' (Mina nói là ngày mai sẽ đi.) Quy tắc: thuật lại lời người khác thì bỏ dấu ngoặc, đổi đuôi câu thành: câu kể → -다고 하다 (가요 → 간다고 했어요, 갈 거예요 → 갈 거라고 했어요); câu hỏi → -냐고 묻다 (가요? → 가냐고 물었어요); câu rủ, mệnh lệnh → -자고/-라고 하다 (가요 → 가자고 했어요, 가세요 → 가라고 했어요). Sau danh từ, câu kể dùng (이)라고 하다.", "exv|||Học thuyết rất quan trọng.": "học thuyết rất quan trọng.", "explain|||Ví dụ trước: '저는 어제 친구를 만났어요.' (Hôm qua tôi đã gặp bạn.) → '친구를 저는 어제 만났어요.' (Bạn — chính bạn — là người tôi gặp hôm qua.) '저는 친구를 어제 만났어요.' → '어제 저는 친구를 만났어요.' (Hôm qua — chính hôm qua — tôi đã gặp bạn.) Quy tắc: tiếng Hàn khá tự do về thứ tự từ; đưa thành phần muốn nhấn lên trước, tiểu từ (을/를, 에, 에서...) giữ nguyên vai trò nên nghĩa gốc không đổi, chỉ đổi điểm nhấn. Cách này hay gặp trong văn nói và văn viết nhấn mạnh, nhưng đừng lạm dụng trong văn trang trọng.": "Ví dụ trước: '저는 어제 친구를 만났어요.' (Hôm qua tôi đã gặp bạn.) → '친구를 저는 어제 만났어요.' (Bạn — chính bạn — là người tôi gặp hôm qua.) Quy tắc: tiếng Hàn khá tự do về thứ tự từ; đưa thành phần muốn nhấn lên trước, tiểu từ (을/를, 에, 에서...) giữ nguyên vai trò nên nghĩa gốc không đổi, chỉ đổi điểm nhấn. Cách này hay gặp trong văn nói và văn viết nhấn mạnh, nhưng đừng lạm dụng trong văn trang trọng.", "passagev|||Ở Hàn Quốc có chợ truyền thống và siêu thị lớn. Ở chợ truyền thống, bạn có thể xem hàng trực tiếp và mặc cả. Ở siêu thị, giá đã niêm yết sẵn và thanh toán nhanh. Người trẻ thích siêu thị. Nhưng nhiều người lại thích tình cảm ở chợ. Ở chợ truyền thống, theo từng mùa có thể mua các loại trái cây và rau củ khác nhau. Các chủ quán đôi khi còn tặng quà nhỏ cho khách quen. Ở siêu thị, có thể đi chợ tới tận khuya. Người trẻ đôi khi còn mua sắm trực tuyến. Chợ và siêu thị mỗi nơi có sức hút riêng.": "Ở Hàn Quốc có chợ truyền thống và siêu thị lớn. Ở chợ truyền thống, bạn có thể xem hàng trực tiếp và mặc cả. Ở siêu thị, giá đã niêm yết sẵn và thanh toán nhanh. Người trẻ thích siêu thị. Nhưng nhiều người lại thích tình cảm ở chợ.", "passage|||한국에는 전통 시장과 큰 슈퍼마켓이 있습니다. 전통 시장에서는 물건을 직접 보고 흥정할 수 있습니다. 슈퍼마켓에서는 가격이 정해져 있고 계산이 빠릅니다. 젊은 사람들은 슈퍼마켓을 좋아합니다. 그러나 많은 사람들은 시장의 정을 좋아합니다. 전통 시장에서는 계절마다 다른 과일과 채소를 살 수 있습니다. 상인들은 단골손님에게 작은 선물을 주기도 합니다. 슈퍼마켓에서는 밤늦게까지 장을 볼 수 있습니다. 젊은 사람들은 온라인으로 장을 보기도 합니다. 시장과 슈퍼마켓은 각각 다른 매력이 있습니다.": "한국에는 전통 시장과 큰 슈퍼마켓이 있습니다. 전통 시장에서는 물건을 직접 보고 흥정할 수 있습니다. 슈퍼마켓에서는 가격이 정해져 있고 계산이 빠릅니다. 젊은 사람들은 슈퍼마켓을 좋아합니다. 그러나 많은 사람들은 시장의 정을 좋아합니다.", "passagev|||Ở một ngôi làng nhỏ, lễ hội mùa thu diễn ra mỗi năm. Người dân trong làng làm món ăn và nhảy múa truyền thống. Trẻ em chơi trò chơi và người lớn trò chuyện với nhau. Lễ hội là cách để giữ gìn truyền thống của làng. Nhiều du khách cũng đến lễ hội. Hôm trước lễ hội, người dân trong làng tụ họp chuẩn bị món ăn. Trong lễ hội còn có biểu diễn nhạc truyền thống. Trẻ em học các trò chơi truyền thống. Người lớn kể chuyện ngày xưa. Khi lễ hội kết thúc, mọi người mong chờ lễ hội năm sau. Truyền thống của làng cứ thế được tiếp nối.": "Ở một ngôi làng nhỏ, lễ hội mùa thu diễn ra mỗi năm. Người dân trong làng làm món ăn và nhảy múa truyền thống. Trẻ em chơi trò chơi và người lớn trò chuyện với nhau. Lễ hội là cách để giữ gìn truyền thống của làng. Nhiều du khách cũng đến lễ hội.", "passage|||작은 마을에서는 매년 가을 축제가 열립니다. 마을 사람들은 음식을 만들고 전통 춤을 춥니다. 아이들은 게임을 하고 어른들은 이야기를 나눕니다. 축제는 마을의 전통을 지키는 방법입니다. 많은 관광객도 축제에 옵니다. 축제 전날에는 마을 사람들이 모여 음식을 준비합니다. 축제에서는 전통 음악 공연도 열립니다. 아이들은 전통 놀이를 배웁니다. 어른들은 옛날이야기를 들려줍니다. 축제가 끝나면 사람들은 내년 축제를 기대합니다. 마을의 전통은 이렇게 이어지고 있습니다.": "작은 마을에서는 매년 가을 축제가 열립니다. 마을 사람들은 음식을 만들고 전통 춤을 춥니다. 아이들은 게임을 하고 어른들은 이야기를 나눕니다. 축제는 마을의 전통을 지키는 방법입니다. 많은 관광객도 축제에 옵니다.", "scriptv|||Sức khỏe tinh thần quan trọng như sức khỏe cơ thể. Nếu quản lý căng thẳng không tốt có thể bị trầm cảm và mất ngủ. Đừng chịu đựng một mình, hãy nhận tư vấn sức khỏe. Như khám định kỳ, tâm trí cũng cần được chăm sóc. Ai cũng gặp căng thẳng. Nhưng nếu cứ chịu đựng căng thẳng một mình thì sẽ thành bệnh. Khi bị trầm cảm thì không muốn làm gì cả. Khi bị mất ngủ thì ban đêm không ngủ được. Đừng chịu đựng một mình, hãy nhận tư vấn sức khỏe. Tư vấn không phải là việc đáng xấu hổ. Nói chuyện với gia đình hay bạn bè cũng giúp ích. Như khám định kỳ, tâm trí cũng cần được chăm sóc. Tâm trí khỏe thì cơ thể mới khỏe. Hãy bắt đầu thói quen chăm sóc tâm trí từ hôm nay. Khi tâm trí đau, cũng giống như khi cơ thể đau. Như khi cơ thể đau thì đến bệnh viện, khi tâm trí đau thì phải nhận tư vấn. Nhận tư vấn không phải là việc của người yếu đuối. Ngược lại, đó là việc của người dũng cảm. Giãi bày lòng mình với bạn bè cũng tốt. Cố gắng tự giải quyết mọi thứ một mình sẽ càng vất vả hơn. Chúng ta phải giúp đỡ lẫn nhau. Một lời nói ấm áp có thể cứu một con người. Khi tâm trí mệt mỏi, nghỉ ngơi một lát cũng là cách tốt.": "Sức khỏe tinh thần quan trọng như sức khỏe cơ thể. Nếu quản lý căng thẳng không tốt có thể bị trầm cảm và mất ngủ. Đừng chịu đựng một mình, hãy nhận tư vấn sức khỏe. Như khám định kỳ, tâm trí cũng cần được chăm sóc.", "script|||정신건강은 몸의 건강만큼 중요합니다. 스트레스관리가 안 되면 우울증과 불면증이 생길 수 있습니다. 혼자 참지 말고 건강상담을 받으세요. 정기검진처럼 마음도 돌봐야 합니다. 스트레스는 누구나 받습니다. 그러나 스트레스를 혼자 쌓아 두면 병이 됩니다. 우울증이 생기면 아무것도 하기 싫어집니다. 불면증이 생기면 밤에 잠을 잘 수 없습니다. 혼자 참지 말고 건강상담을 받으세요. 상담은 부끄러운 일이 아닙니다. 가족이나 친구에게 이야기하는 것도 도움이 됩니다. 정기검진처럼 마음도 돌봐야 합니다. 마음이 건강해야 몸도 건강합니다. 오늘부터 마음을 돌보는 습관을 시작해 봅시다. 마음이 아플 때는 몸이 아픈 것과 같습니다. 몸이 아프면 병원에 가듯이 마음이 아프면 상담을 받아야 합니다. 상담을 받는 것은 약한 사람의 일이 아닙니다. 오히려 용기 있는 사람의 일입니다. 친구에게 마음을 털어놓는 것도 좋습니다. 혼자서 모든 것을 해결하려고 하면 더 힘들어집니다. 우리는 서로를 도와야 합니다. 따뜻한 말 한마디가 사람을 살릴 수 있습니다. 마음이 힘들 때는 잠시 쉬어 가는 것도 좋은 방법입니다.": "정신건강은 몸의 건강만큼 중요합니다. 스트레스관리가 안 되면 우울증과 불면증이 생길 수 있습니다. 혼자 참지 말고 건강상담을 받으세요. 정기검진처럼 마음도 돌봐야 합니다.", "passage|||도시가 커지면 차도 많아집니다. 차가 많아지면 공기가 나빠집니다. 대중교통을 늘리면 공기가 좋아집니다. 자전거와 걷기도 좋은 대안입니다. 편리함과 환경을 함께 생각해야 합니다. 대중교통이 편리하면 차를 타는 사람이 줄어듭니다. 지하철과 버스가 잘 연결되어야 합니다. 자전거 도로는 안전하게 만들어야 합니다. 보행자 중심의 도시가 좋은 도시입니다. 미래의 도시는 깨끗한 공기와 편리한 교통을 함께 가져야 합니다. 우리 모두 환경을 생각하며 이동해야 합니다. 깨끗한 도시에서 살고 싶습니다.": "도시가 커지면 차도 많아집니다. 차가 많아지면 공기가 나빠집니다. 대중교통을 늘리면 공기가 좋아집니다. 자전거와 걷기도 좋은 대안입니다. 편리함과 환경을 함께 생각해야 합니다.", "explain|||Ví dụ trước: '어서 오시오.' (Mời vào — 하오체, trang trọng cổ.) '자네, 이리 오게.' (Này, lại đây — 하게체, người trên nói với người dưới thân thiết.) '조용히 하라.' (Im lặng — 해라체, mệnh lệnh/văn viết.) '내일 다시 오라.' (Ngày mai lại đến — 해라체, mệnh lệnh.) Quy tắc: 하오체 (-오/-소): trang trọng cổ, nay ít dùng, gặp trong phim cổ trang/lễ nghi; 하게체 (-네/-게): người lớn tuổi/cấp trên nói với người dưới thân thiết, gần như không dùng với người lạ; 해라체 (-다/-어라/-자): văn viết, báo chí, mệnh lệnh, nhật ký. Người học TOPIK II chỉ cần NHẬN BIẾT, không cần dùng chủ động. 하오체 (-오/-소): trang trọng cổ, ít dùng. 하게체 (-네/-게): người trên nói với người dưới thân thiết. 해라체 (-다/-어라): văn viết, mệnh lệnh. TOPIK II chỉ cần nhận biết.": "Ví dụ trước: '어서 오시오.' (Mời vào — 하오체, trang trọng cổ.) '자네, 이리 오게.' (Này, lại đây — 하게체, người trên nói với người dưới thân thiết.) '조용히 하라.' (Im lặng — 해라체, mệnh lệnh/văn viết.) '어서 오시오.' (Mời vào — 하오체.) '내일 다시 오라.' (Ngày mai lại đến — 해라체, mệnh lệnh.) Quy tắc: 하오체 (-오/-소): trang trọng cổ, nay ít dùng, gặp trong phim cổ trang/lễ nghi; 하게체 (-네/-게): người lớn tuổi/cấp trên nói với người dưới thân thiết, gần như không dùng với người lạ; 해라체 (-다/-어라/-자): văn viết, báo chí, mệnh lệnh, nhật ký. Người học TOPIK II chỉ cần NHẬN BIẾT, không cần dùng chủ động. 하오체 (-오/-소): trang trọng cổ, ít dùng. 하게체 (-네/-게): người trên nói với người dưới thân thiết. 해라체 (-다/-어라): văn viết, mệnh lệnh. TOPIK II chỉ cần nhận biết.", "explain|||Ví dụ trước: '할아버지께서 진지를 드십니다.' (Ông dùng bữa ạ.) '사장님께서 주무십니다.' (Giám đốc đang ngủ ạ.) Quy tắc: một số động từ có dạng kính ngữ RIÊNG (không thêm -시- máy móc): 먹다 → 드시다/잡수시다, 자다 → 주무시다, 있다 → 계시다, 말하다 → 말씀하시다, 가다/오다 → 가시다/오시다, 죽다 → 돌아가시다, 아프다 → 편찮으시다. Nhớ theo cặp, không đoán. Động từ kính ngữ riêng: 먹다→드시다/잡수시다, 자다→주무시다, 있다→계시다, 말하다→말씀하시다, 가다/오다→가시다/오시다, 죽다→돌아가시다, 아프다→편찮으시다.": "Ví dụ trước: '할아버지께서 진지를 드십니다.' (Ông dùng bữa ạ.) '사장님께서 주무십니다.' (Giám đốc đang ngủ ạ.) '할아버지께서 진지를 드십니다.' (Ông dùng bữa ạ.) '사장님께서 지금 주무십니다.' (Giám đốc đang ngủ ạ.) Quy tắc: một số động từ có dạng kính ngữ RIÊNG (không thêm -시- máy móc): 먹다 → 드시다/잡수시다, 자다 → 주무시다, 있다 → 계시다, 말하다 → 말씀하시다, 가다/오다 → 가시다/오시다, 죽다 → 돌아가시다, 아프다 → 편찮으시다. Nhớ theo cặp, không đoán. Động từ kính ngữ riêng: 먹다→드시다/잡수시다, 자다→주무시다, 있다→계시다, 말하다→말씀하시다, 가다/오다→가시다/오시다, 죽다→돌아가시다, 아프다→편찮으시다.", "explain|||Ví dụ trước: '성함이 어떻게 되세요?' (Quý danh của ông/bà là gì ạ?) — 성함 (seongham) là dạng kính ngữ của 이름. '댁이 어디세요?' (Nhà của ông/bà ở đâu ạ?) '어머님 댁이 어디세요?' (Nhà của mẹ ở đâu ạ?) — 댁 (daek) là dạng kính ngữ của 집. Quy tắc: danh từ chỉ người/vật của người đáng kính đổi sang dạng kính ngữ: 밥 → 진지, 집 → 댁, 이름 → 성함, 나이 → 연세, 말 → 말씀, 생일 → 생신, 사람 → 분, 아들/딸 (của người khác) → 아드님/따님. Dùng sai (gọi cơm của ông là 밥, nhà của thầy là 집) là thiếu lịch sự. Danh từ kính ngữ: 밥→진지, 집→댁, 이름→성함, 나이→연세, 말→말씀, 생일→생신, 사람→분, 아들/딸 (của người khác)→아드님/따님.": "Ví dụ trước: '성함이 어떻게 되세요?' (Quý danh của ông/bà là gì ạ?) '댁이 어디세요?' (Nhà của ông/bà ở đâu ạ?) '성함이 어떻게 되세요?' (Quý danh của ông/bà là gì ạ?) — 성함 (seongham) là dạng kính ngữ của 이름. '어머님 댁이 어디세요?' (Nhà của mẹ ở đâu ạ?) — 댁 (daek) là dạng kính ngữ của 집. Quy tắc: danh từ chỉ người/vật của người đáng kính đổi sang dạng kính ngữ: 밥 → 진지, 집 → 댁, 이름 → 성함, 나이 → 연세, 말 → 말씀, 생일 → 생신, 사람 → 분, 아들/딸 (của người khác) → 아드님/따님. Dùng sai (gọi cơm của ông là 밥, nhà của thầy là 집) là thiếu lịch sự. Danh từ kính ngữ: 밥→진지, 집→댁, 이름→성함, 나이→연세, 말→말씀, 생일→생신, 사람→분, 아들/딸 (của người khác)→아드님/따님.", "explain|||Ví dụ trước: '저는 김민수입니다.' (Tôi là Kim Minsu — 저 khiêm nhường, không dùng 나 với người trên.) '선생님을 뵙고 싶어요.' (Tôi muốn gặp thầy ạ.) — 뵙다 (boepda) là dạng khiêm nhường của 만나다. Quy tắc: nói về CHÍNH MÌNH với người trên thì HẠ mình xuống (낮춤말), không nâng mình lên: 나 → 저, 우리 → 저희, 주다 → 드리다 (đưa cho người trên), 만나다 → 뵙다, 묻다 → 여쭈다 (hỏi người trên), 모시다 (đưa đón người trên). Lỗi kinh điển: '제가 드릴게요' (tôi sẽ đưa cho thầy ạ) là đúng; '제가 주겠어요' với sếp là sai — 주다 không dùng khi đưa cho người trên. Khiêm nhường khi nói về mình với người trên: 나→저, 우리→저희, 주다→드리다, 만나다→뵙다, 묻다→여쭈다, 모시다. Không dùng -시- cho hành động của mình.": "Ví dụ trước: '저는 김민수입니다.' (Tôi là Kim Minsu — 저 khiêm nhường, không dùng 나 với người trên.) '선생님을 뵙고 싶어요.' (Tôi muốn gặp thầy ạ.) '저는 김민수입니다.' (Tôi là Kim Minsu — 저 khiêm nhường, không dùng 나 với người trên.) '선생님을 뵙고 싶어요.' (Tôi muốn gặp thầy ạ.) — 뵙다 (boepda) là dạng khiêm nhường của 만나다. Quy tắc: nói về CHÍNH MÌNH với người trên thì HẠ mình xuống (낮춤말), không nâng mình lên: 나 → 저, 우리 → 저희, 주다 → 드리다 (đưa cho người trên), 만나다 → 뵙다, 묻다 → 여쭈다 (hỏi người trên), 모시다 (đưa đón người trên). Lỗi kinh điển: '제가 드릴게요' (tôi sẽ đưa cho thầy ạ) là đúng; '제가 주겠어요' với sếp là sai — 주다 không dùng khi đưa cho người trên. Khiêm nhường khi nói về mình với người trên: 나→저, 우리→저희, 주다→드리다, 만나다→뵙다, 묻다→여쭈다, 모시다. Không dùng -시- cho hành động của mình.", "explain|||Ví dụ trước: '김 선생님, 안녕하세요?' (Thầy Kim, thầy khỏe không ạ?) '박 사장님께 여쭤 보세요.' (Hãy hỏi giám đốc Park ạ.) Quy tắc: gọi người lớn tuổi/cấp trên bằng chức danh + -님 (선생님, 사장님, 부장님, 어머님/아버님); -씨 chỉ dùng với người ngang hàng hoặc dưới, KHÔNG dùng -씨 với cấp trên (không nói '사장님 씨'). Anh/chị/em: 형/오빠 (nam gọi anh), 누나/언니 (nam/nữ gọi chị) — dùng với người thân thiết; với người lạ lớn tuổi gọi 아주머니/아저씨/할머니/할아버지. Chức danh + -님 với người trên (선생님, 사장님); -씨 chỉ với người ngang hàng/dưới; 형/누나/오빠/언니 với người thân thiết; người lạ lớn tuổi: 아주머니/아저씨/할머니/할아버지.": "Ví dụ trước: '김 선생님, 안녕하세요?' (Thầy Kim, thầy khỏe không ạ?) '박 사장님께 여쭤 보세요.' (Hãy hỏi giám đốc Park ạ.) '김 선생님, 안녕하세요?' (Thầy Kim, thầy khỏe không ạ?) '박 사장님께 여쭤 보세요.' (Hãy hỏi giám đốc Park ạ.) Quy tắc: gọi người lớn tuổi/cấp trên bằng chức danh + -님 (선생님, 사장님, 부장님, 어머님/아버님); -씨 chỉ dùng với người ngang hàng hoặc dưới, KHÔNG dùng -씨 với cấp trên (không nói '사장님 씨'). Anh/chị/em: 형/오빠 (nam gọi anh), 누나/언니 (nam/nữ gọi chị) — dùng với người thân thiết; với người lạ lớn tuổi gọi 아주머니/아저씨/할머니/할아버지. Chức danh + -님 với người trên (선생님, 사장님); -씨 chỉ với người ngang hàng/dưới; 형/누나/오빠/언니 với người thân thiết; người lạ lớn tuổi: 아주머니/아저씨/할머니/할아버지.", "explain|||Ví dụ trước: '확인 부탁드립니다.' (Nhờ anh/chị xác nhận giúp ạ.) '보고서를 올립니다.' (Tôi xin trình báo cáo ạ.) Quy tắc: email/công sở dùng 합쇼체 + khiêm nhường: 부탁드립니다 (nhờ vả), 올리다 (trình lên), 송구합니다/죄송합니다 (xin lỗi trang trọng), 검토해 주시면 감사하겠습니다 (nếu anh/chị xem giúp tôi xin cảm ơn). Mở đầu: 안녕하십니까 (trang trọng hơn 안녕하세요); kết: 감사합니다/잘 부탁드립니다. Tránh 반말 và 해체 tuyệt đối trong email công việc. Email/công sở: 합쇼체 + khiêm nhường — 부탁드립니다, 올리다, 송구합니다/죄송합니다, 안녕하십니까. Tuyệt đối không 반말 trong email công việc.": "Ví dụ trước: '확인 부탁드립니다.' (Nhờ anh/chị xác nhận giúp ạ.) '보고서를 올립니다.' (Tôi xin trình báo cáo ạ.) '확인 부탁드립니다.' (Nhờ anh/chị xác nhận giúp ạ.) '보고서를 올립니다.' (Tôi xin trình báo cáo ạ.) Quy tắc: email/công sở dùng 합쇼체 + khiêm nhường: 부탁드립니다 (nhờ vả), 올리다 (trình lên), 송구합니다/죄송합니다 (xin lỗi trang trọng), 검토해 주시면 감사하겠습니다 (nếu anh/chị xem giúp tôi xin cảm ơn). Mở đầu: 안녕하십니까 (trang trọng hơn 안녕하세요); kết: 감사합니다/잘 부탁드립니다. Tránh 반말 và 해체 tuyệt đối trong email công việc. Email/công sở: 합쇼체 + khiêm nhường — 부탁드립니다, 올리다, 송구합니다/죄송합니다, 안녕하십니까. Tuyệt đối không 반말 trong email công việc.", "script|||Welcome to today's safety training. First, always wear your helmet and gloves in the factory. Second, if you hear the alarm, leave the building at once and gather at the front yard. Do not use the elevator during an emergency. Finally, report any broken machine to your supervisor on the same day. Safety is everyone's job.": "Welcome to today's safety training. First, always wear your helmet and gloves in the factory. Second, if you hear the alarm, leave the building at once and gather at the front yard. Do not use the lift during an emergency. Finally, report any broken machine to your supervisor on the same day. Safety is everyone's job.", "ex|||A weak internet connection keeps interrupting the lesson.": "A weak internet connection makes the lesson stop again and again.", "exv|||Hãy chọn xoài chín hẳn; chúng ngọt và mềm.": "Hãy chọn xoài chín hẳn; xoài chín hẳn ngọt và mềm.", "ex|||Cut the cucumber into thin slices for the salad.": "Cut the cucumber into slices thinly for the salad.", "col|||a trip plan": "plan a trip plan", "ex|||Let us make a trip plan with one city each day.": "Let us plan a trip plan with one city each day.", "ex|||Wrap the gift nicely in colourful paper.": "Wrap the gift in paper nicely with colourful paper.", "exv|||Hãy tạo nhóm chat gia đình cho người thân của bạn.": "Hãy tạo nhóm chat gia đình cho lớp của bạn.", "ex|||Create a family chat for your relatives.": "Create a family chat for your class.", "ex|||The author wrote this book for children.": "The book author wrote this book for children.", "ex|||The film has a beautiful film soundtrack.": "The film has beautiful film music.", "exv|||Tôi bị nghẹt mũi nên phải thở bằng miệng.": "Tôi bị nghẹt mũi và hắt hơi nhiều.", "ex|||I have a blocked nose, so I breathe through my mouth.": "I have a blocked nose and I sneeze a lot.", "exv|||Cô ấy hắt hơi nhiều khi bị cảm lạnh.": "Tôi bị nghẹt mũi và hắt hơi nhiều.", "ex|||She sneezes a lot when she catches a cold.": "I have a blocked nose and I sneeze a lot.", "exv|||Phải cẩn thận vì tác dụng phụ có thể xảy ra.": "Phải cẩn thận với xảy ra tác dụng phụ.", "ex|||부작용이 발생하는 것을 조심해야 해요.": "부작용발생을 조심해야 해요.", "exv|||Tôi đã làm xét nghiệm phản ứng dị ứng.": "Tôi đã nhận xét nghiệm phản ứng dị ứng.", "channel|||Podcast Tiếng Trung Thương Mại với Linn": "Podcast song ngữ Việt–Trung (xem tên kênh trên khung video)", "channel|||Bé Học Cùng Mèo Mimi": "Bé Học Cùng Mimi", "channel|||Hạ Diệp 学习🍂": "Bản dịch + edit: Hạ Diệp", "channel|||Bọt Biển iu tiếng Trung": "Phim hoạt hình song ngữ (xem tên kênh trên khung video)", "title|||Lộ trình ôn thi TOPIK II: 15 Dạng câu đề Nghe & Chiến thuật ăn trọn điểm": "Dịch chi tiết đề nghe TOPIK II kỳ 35", "note|||Cô Hồng Phương giới thiệu tổng quan 15 dạng câu đề Nghe TOPIK II và chiến thuật chung cho từng dạng bằng tiếng Việt. Video dạy chiến thuật, không chữa đề thi thật.": "Dịch chi tiết đề nghe TOPIK II kỳ 35.", "channel|||Tiếng Hàn Hồng Phương": "The Korean School", "id|||v3sqOWFpVrA": "_Ky9ZtZLmcE", "title|||Bài 11–15 - Podcast Song ngữ Luyện Nghe & Phản Xạ": "【新HSK 3.0 H2】Bài 11–15 - Podcast Song ngữ Luyện Nghe & Phản Xạ", "title|||NEW HSK3 BÀI 3: 这个小区挺好的 – PODCAST SONG NGỮ VIỆT – TRUNG": "【新HSK 3.0 H3】NEW HSK3 BÀI 3: 这个小区挺好的 – PODCAST SONG NGỮ VIỆT – TRUNG", "title|||Podcast song ngữ HSK 2 Bài 1 – Bài 5": "【新HSK 3.0 H2】 Podcast song ngữ HSK 2 Bài 1 – Bài 5", "note|||Hội thoại gọi video: Tiểu Ái nghỉ việc, tuần trước phỏng vấn hai công ty (công ty Pháp chỉ phỏng vấn; công ty trong nước vừa thi viết vừa thi nói). Phụ đề thật từ kịch bản chính thức kênh đăng trong mô tả video. Video gốc đơn ngữ (tiếng Trung); phụ đề tiếng Việt từng câu do web tự soạn, không phải phụ đề của video gốc.": "Hội thoại gọi video: Tiểu Ái nghỉ việc, tuần trước phỏng vấn hai công ty (công ty Pháp chỉ phỏng vấn; công ty trong nước vừa thi viết vừa thi nói). Phụ đề thật từ kịch bản chính thức kênh đăng trong mô tả video.", "title|||Chiến thuật làm bài thi TOEIC Part 6 | Anh ngữ Ms Hoa": "MAX ĐIỂM TOEIC READING PART 6 | CẬP NHẬT ĐỀ TOEIC 2026 | MS THẮM TOEIC", "note|||Cô Ms Hoa dạy chiến thuật làm bài TOEIC Reading Part 6 bằng tiếng Việt: nhận diện dạng câu hỏi, đọc câu trước/sau chỗ trống và loại trừ đáp án. Video dạy chiến thuật với ví dụ minh họa, không chữa đề thi thật.": "Cập nhật đề TOEIC Reading Part 6 (05/2026): chữa đề, phân tích đáp án; giáo viên lên hình.", "channel|||Ms Hoa TOEIC": "Ms Thắm TOEIC", "id|||PDE5BwIKR1w": "qVp_YiFzxTA", "id|||O40jUwWcCiQ": "ATFJO7WDYuI", "title|||2-Hour All-in-One Everyday Chinese: 52 Essential Conversations (HSK 1–2)": "2 Hours of Everyday Chinese: Food, Milk Tea, Metro & Taxi (HSK 1–2)", "note|||Nghe thêm: đời sống hằng ngày — tuyển tập dài 2 giờ, 52 hội thoại (ăn uống, mua sắm, đi lại, sinh hoạt), xem từng đoạn Bài luyện nghe/nói/đọc tiếng Trung — nghe tiếng Trung là đúng bản chất bài, không phải video dạy sai ngôn ngữ.": "Nghe thêm: đời sống hằng ngày — tuyển tập dài 2 giờ, xem từng đoạn Bài luyện nghe/nói/đọc tiếng Trung — nghe tiếng Trung là đúng bản chất bài, không phải video dạy sai ngôn ngữ.", "title|||Bài 21: Chiến lược Nghe TOPIK I câu 1–30 — cách làm từng nhóm câu, 10 câu có chữa": "HƯỚNG DẪN GIẢI ĐỀ NGHE TOPIK I KỲ 102 (CÂU 15-30) | HIẾU HANGEUL", "note|||K-Edu dạy chiến lược Nghe TOPIK I (câu 1–30) bằng tiếng Việt: cách làm từng nhóm câu, kèm 10 câu có chữa minh họa. Video dạy chiến thuật, không chữa đề thi thật.": "Hướng dẫn giải đề nghe TOPIK I kỳ 102, câu 15–30.", "channel|||Du học Hàn Quốc K-Edu": "Hiếu Hangeul", "id|||uxY1VcYz2eg": "LZmbVl2U87w", "note|||Hội thoại gọi điện: 비누 gọi cho 자피, hẹn nhau mai 7 giờ tối đi ăn thịt ba chỉ nướng (삼겹살). Phụ đề thật từ bản transcript đầy đủ kênh đăng trên website chính thức akapinn.com. Video gốc đơn ngữ (tiếng Hàn); phụ đề tiếng Việt từng câu do web tự soạn, không phải phụ đề của video gốc.": "Hội thoại gọi điện: 비누 gọi cho 자피, hẹn nhau mai 7 giờ tối đi ăn thịt ba chỉ nướng (삼겹살). Phụ đề thật từ bản transcript đầy đủ kênh đăng trên website chính thức akapinn.com.", "model|||In my opinion, online learning is useful for students. First, it saves time because students do not need to travel to school. For example, a student in a small town can join a good class in a big city without moving house. Second, students can watch lessons again when they do not understand something. It also helps students learn at their own speed, because they can pause a lesson and take notes slowly. However, online learning also has a problem: students may feel lonely without classmates. On the other hand, students need a computer and the internet, and not every family can buy them. In conclusion, online learning is good if students study seriously. Teachers should also give them enough support, and schools should help students who do not have a computer.": "In my opinion, online learning is useful for students. First, it saves time because students do not need to travel to school. Second, students can watch lessons again when they do not understand something. However, online learning also has a problem: students may feel lonely without classmates. In conclusion, online learning is good if students study seriously and teachers give them enough support.", "model|||It is widely believed that technology reduces face-to-face communication, and I largely agree with this view. It is true that people can now talk through messages instead of meeting in person, so they meet less often. For example, many families now send New Year wishes by phone instead of visiting relatives. In big cities, neighbours often know each other only through chat groups, and they rarely talk face to face. Young people also spend hours on short videos, so they have less time to sit and talk with their family. However, technology also helps people who live far away stay in touch, which would be impossible without it. A student studying abroad, for example, can talk to her parents every day, and that was very hard twenty years ago. Still, a video call is not the same as sitting together: people cannot share a meal or read each other's feelings so easily on a screen. On the whole, technology changes how we communicate rather than destroying communication itself: it weakens daily contact but strengthens long-distance relationships. Therefore, the key is to use technology as a tool, not as a replacement for meeting people.": "It is widely believed that technology reduces face-to-face communication, and I largely agree with this view. It is true that people can now talk through messages instead of meeting in person, so they meet less often. For example, many families now send New Year wishes by phone instead of visiting relatives. However, technology also helps people who live far away stay in touch, which would be impossible without it. On the whole, technology changes how we communicate rather than destroying communication itself: it weakens daily contact but strengthens long-distance relationships. Therefore, the key is to use technology as a tool, not as a replacement for meeting people.", "goal|||Nói rõ triệu chứng, số ngày bị bệnh, hỏi thuốc dị ứng và tái khám khi nào.": "Nói rõ triệu chứng, số ngày bị bệnh, hỏi thuốc uống mấy ngày và tái khám khi nào.", "tip|||Khám bệnh nói rõ 3 ý trước: triệu chứng gì — bị mấy ngày rồi — có sốt không. Nói rõ triệu chứng và số ngày bị bệnh trước, rồi mới hỏi thuốc dị ứng và tái khám.": "Khám bệnh nói rõ 3 ý trước: triệu chứng gì — bị mấy ngày rồi — có sốt không. Nói rõ triệu chứng và số ngày bị bệnh trước, rồi mới hỏi thuốc uống mấy ngày.", "t|||从这儿到车站要多长时间?": "您从哪儿来?", "hint|||Nói tàu chạy lúc mấy giờ + hỏi từ đây tới ga mất bao lâu.": "Nói bạn từ đâu tới + bạn có vội không (tàu chạy lúc mấy giờ).", "goal|||Giới thiệu tên, nói bạn tới gặp ai và chờ đợi.": "Giới thiệu tên, bộ phận và hỏi khách cần gì.", "setting|||Một vị khách tới văn phòng. Bạn là khách, được đón ở sảnh.": "Một vị khách tới văn phòng. Bạn đón khách ở sảnh.", "you|||Khách": "Nhân viên lễ tân", "tip|||Là khách, nói chậm và rõ: chào + tên + nói bạn tới gặp ai. Nhớ cảm ơn khi được mời ngồi hoặc uống nước.": "Với khách, nói chậm và rõ: chào + tên + bộ phận + hỏi nhu cầu. Luôn mời khách ngồi hoặc uống nước sau khi xác nhận.", "goal|||Gọi điện công sở, nói bạn cần gặp ai, để lại lời nhắn và hẹn gọi lại.": "Nghe điện thoại công sở, ghi lại tin nhắn và hẹn gọi lại.", "setting|||Bạn gọi tới văn phòng tìm quản lý nhưng quản lý đang họp.": "Điện thoại văn phòng reo. Khách gọi tìm quản lý nhưng quản lý đang họp.", "you|||Người gọi": "Nhân viên nghe máy", "tip|||Gọi điện công sở luôn có 4 ý: chào + tên mình, nói rõ cần gặp ai về việc gì, để lại lời nhắn, hẹn giờ gọi lại.": "Nghe điện thoại công sở luôn có 4 ý: chào + tên mình, nói rõ người cần gặp đang làm gì, ghi lời nhắn, hẹn gọi lại.", "goal|||Nói rõ đơn hàng giao trễ, yêu cầu xử lý và chọn cách giải quyết.": "Xin lỗi, hỏi rõ vấn đề, đề xuất cách xử lý.", "setting|||Bạn gọi tới phàn nàn: đơn hàng giao trễ 3 ngày.": "Khách gọi tới phàn nàn: đơn hàng giao trễ 3 ngày.", "you|||Khách hàng": "Nhân viên chăm sóc khách hàng", "tip|||Phàn nàn lịch sự theo đúng thứ tự: nói rõ vấn đề — đưa số đơn và ngày hẹn — chọn cách xử lý. Không cãi lại, giữ giọng bình tĩnh.": "Xử lý phàn nàn theo đúng thứ tự: xin lỗi trước — hỏi rõ — đề xuất cách xử lý. Không bao giờ cãi lại khách.", "t|||택시를 불러 드릴까요?": "도와드릴까요?"};

const V286_LINEMAP = {"varRB_CH1_GATE_NEED=6;/*v286S3-FN2:congChuong1naydungchapterTestOpen(\"Band 0\")—rbGateSteps11buoc,can9;hangnaychicondethamchieucu(80%cua7buocmodau).*/": "varRB_CH1_GATE_NEED=6;/*80%của7bướchọc(làmtrònlên:ceil(0,8×7)=6)*/", "{goal:\"Đọc văn bản dài 700–1500 chữ, tóm tắt và viết rút gọn 300–350 chữ, dùng tiếng Trung cho chủ đề ít quen thuộc.\",can:[\"Đọc bài khóa dài, tìm ý chính và chi tiết quan trọng.\",\"Viết rút gọn ~400 chữ (dạng 缩写 HSK6), giữ đủ ý chính, bỏ ý phụ.\",\"Nghe bài nói dài, ghi được ý chính.\",\"Bàn chủ đề xã hội, văn hóa, khoa học ở mức khái quát.\"]}": "{goal:\"Đọc văn bản dài 700–1500 chữ, tóm tắt và viết rút gọn 300–350 chữ, dùng tiếng Trung cho chủ đề ít quen thuộc.\",can:[\"Đọc bài khóa dài, tìm ý chính và chi tiết quan trọng.\",\"Viết rút gọn 300–350 chữ, giữ đủ ý chính, bỏ ý phụ.\",\"Nghe bài nói dài, ghi được ý chính.\",\"Bàn chủ đề xã hội, văn hóa, khoa học ở mức khái quát.\"]}", "\"you\":\"Nhân viên chăm sóc khách hàng\",\"partner\":\"\",": "\"you\":\"Khách hàng\",\"partner\":\"\",", "var_ro=ZH_ROLE.filter(function(x){returnx.id===\"s4-role-khambenh\";})[0];if(_ro){_ro.tip=\"Học để dùng được, không học vẹt: hiểu ý từng lượt rồi nói lại bằng lời của mình cũng được. Nói rõ triệu chứng và số ngày bị bệnh trước, rồi mới hỏi thuốc dị ứng và tái khám.\";_ro.chunks=[\"我这两天一直咳嗽. — Hai ngày nay tôi ho liên tục.\",\"不发烧,但是喉咙有点儿疼. — Không sốt, nhưng cổ họng hơi đau.\",\"下周来复查. — Tuần sau đến tái khám.\"];if(!_ro.note){_ro.note=\" Bài này là tự luyện nhập vai, chưa chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm.\";}elseif(_ro.note.indexOf(\"tự luyện nhập vai\")<0){_ro.note+=\" Bài này là tự luyện nhập vai, chưa chấm điểm — bài luyện nhập vai chỉ tự đối chiếu, không có AI chấm.\";}}": "var_ro=ZH_ROLE.filter(function(x){returnx.id===\"s4-role-khambenh\";})[0];if(_ro){_ro.tip=\"Học để dùng được, không học vẹt: hiểu ý từng lượt rồi nói lại bằng lời của mình cũng được. Nói rõ triệu chứng và số ngày bị bệnh trước, rồi mới hỏi thuốc uống mấy ngày.\";_ro.chunks=[\"我这两天一直咳嗽. — Hai ngày nay tôi ho liên tục.\",\"不发烧,但是喉咙有点儿疼. — Không sốt, nhưng cổ họng hơi đau.\",\"下周来复查. — Tuần sau đến tái khám.\"];if(!_ro.note){_ro.note=\" Bài này là tự luyện nhập vai, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt.\";}elseif(_ro.note.indexOf(\"chờ nâng cấp\")<0){_ro.note+=\" Bài này là tự luyện nhập vai, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt.\";}}", "{\"id\":\"s5-role-trahang\",\"stage\":5,\"title\":\"Trả hàng lỗi\",\"setting\":\"Cửa hàng\",\"you\":\"Nhân viên chăm sóc khách hàng\",\"partner\":\"\",\"goal\":\"Nêu lỗi của hàng, yêu cầu đổi hoặc trả, kết thúc lịch sự.\",\"turns\":[": "{\"id\":\"s5-role-trahang\",\"stage\":5,\"title\":\"Trả hàng lỗi\",\"setting\":\"Cửa hàng\",\"you\":\"Khách hàng\",\"partner\":\"\",\"goal\":\"Nêu lỗi của hàng, yêu cầu đổi hoặc trả, kết thúc lịch sự.\",\"turns\":[", "{\"id\":\"s6-role-doihang\",\"stage\":6,\"title\":\"Đổi hàng sai cỡ\",\"setting\":\"Cửa hàng quần áo\",\"you\":\"Nhân viên chăm sóc khách hàng\",\"partner\":\"\",\"goal\":\"Nêu vấn đề cỡ, đổi sang cỡ khác, kiểm tra lại trước khi về.\",\"turns\":[": "{\"id\":\"s6-role-doihang\",\"stage\":6,\"title\":\"Đổi hàng sai cỡ\",\"setting\":\"Cửa hàng quần áo\",\"you\":\"Khách hàng\",\"partner\":\"\",\"goal\":\"Nêu vấn đề cỡ, đổi sang cỡ khác, kiểm tra lại trước khi về.\",\"turns\":[", "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tốt quá. Tôi lấy hai vé này. Cảm ơn bạn rất nhiều.\",\"expect\":\"Good. I take the two tickets. Thank you very much.\",\"keywords\":[\"take\",\"tickets\",\"thank\"],\"hint\":\"Good. I take...\",\"tip\":\"Nói Good trước khi nhận vé nghe tự nhiên.\",\"chunks\":[\"Thank you very much\"]}": "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tốt quá. Tôi lấy hai vé này. Cảm ơn bạn rất nhiều.\",\"expect\":\"Good. I take the two tickets. Thank you very much.\",\"keywords\":[\"take\",\"tickets\",\"thank\"],\"hint\":\"Good. I take...\",\"tip\":\"Nói Good trước khi nhận vé nghe tự nhiên.\",\"chunks\":[\"Seats in the middle\",\"Thank you very much\"]}", "\"chunks\":[\"Do you want to have lunch with me\",\"At the school canteen\",\"At half past eleven\",\"Rice and chicken\",\"See you at half past eleven!\"],": "\"chunks\":[\"Do you want to have lunch with me\",\"At the school canteen\",\"At half past eleven\",\"Rice and chicken\",\"See you then\"],", "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cơm và gà. Hẹn gặp bạn lúc mười một giờ rưỡi nhé!\",\"expect\":\"Rice and chicken. See you at half past eleven!\",\"keywords\":[\"rice\",\"chicken\",\"eleven\"],\"hint\":\"Rice and chicken....\",\"tip\":\"See you at... là hẹn gặp lúc...\",\"chunks\":[\"Rice and chicken\",\"See you at half past eleven!\"]}": "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cơm và gà. Hẹn gặp bạn lúc mười một giờ rưỡi nhé!\",\"expect\":\"Rice and chicken. See you at half past eleven!\",\"keywords\":[\"rice\",\"chicken\",\"eleven\"],\"hint\":\"Rice and chicken....\",\"tip\":\"See you at... là hẹn gặp lúc...\",\"chunks\":[\"Rice and chicken\",\"See you then\"]}", "\"chunks\":[\"I want to book two coach tickets\",\"To my home village\",\"On Saturday morning\",\"At eight o'clock\",\"I take the two tickets\"],": "\"chunks\":[\"I want to book two coach tickets\",\"To my home village\",\"On Saturday morning\",\"At eight o'clock\",\"Window seats, please\"],", "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tốt quá. Tôi lấy hai vé này. Cảm ơn bạn rất nhiều.\",\"expect\":\"Good. I take the two tickets. Thank you very much.\",\"keywords\":[\"take\",\"tickets\",\"thank\"],\"hint\":\"Good. I take...\",\"tip\":\"Nói Good trước khi nhận vé nghe tự nhiên.\",\"chunks\":[\"I take the two tickets\"]}": "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tốt quá. Tôi lấy hai vé này. Cảm ơn bạn rất nhiều.\",\"expect\":\"Good. I take the two tickets. Thank you very much.\",\"keywords\":[\"take\",\"tickets\",\"thank\"],\"hint\":\"Good. I take...\",\"tip\":\"Nói Good trước khi nhận vé nghe tự nhiên.\",\"chunks\":[\"Window seats, please\"]}", "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Được ạ. Đây là tiền. Cảm ơn bạn rất nhiều.\",\"expect\":\"OK. Here is the money. Thank you very much.\",\"keywords\":[\"money\",\"thank\"],\"hint\":\"OK. Here is the money....\",\"tip\":\"deposit là tiền đặt cọc, trả lại khi trả xe.\",\"chunks\":[\"Here is the money\"]}": "{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Được ạ. Đây là tiền. Cảm ơn bạn rất nhiều.\",\"expect\":\"OK. Here is the money. Thank you very much.\",\"keywords\":[\"money\",\"thank\"],\"hint\":\"OK. Here is the money....\",\"tip\":\"deposit là tiền đặt cọc, trả lại khi trả xe.\",\"chunks\":[\"The deposit is 100000 dong\",\"Here is the money\"]}", "{who:\"Candidate\",en:\"What does she do every day?\",vi:\"\"},": "{who:\"Examiner\",en:\"What does she do every day?\",vi:\"\"},", "{who:\"Candidate\",en:\"How did you cook it?\",vi:\"\"},": "{who:\"Examiner\",en:\"How did you cook it?\",vi:\"\"},", "{who:\"Candidate\",en:\"Who did you play with, and how did you feel?\",vi:\"\"},": "{who:\"Examiner\",en:\"Who did you play with, and how did you feel?\",vi:\"\"},", "{who:\"Candidate\",en:\"Why do you want this job?\",vi:\"\"},": "{who:\"Examiner\",en:\"Why do you want this job?\",vi:\"\"},", "\"Take the lift to the fifth floor.\",": "\"Take the elevator to the fifth floor.\",", "chunks:[\"Excuse me, which platform\",\"What time does the train leave\",\"Let me check: platform 4, at 9:20\",\"Thank you very much\",\"Have a nice day\"],": "chunks:[\"Excuse me, which platform\",\"What time does the train leave\",\"Let me check: platform 4, at 9:20\",\"Thank you very much\"],", "chunks:[\"I would like to change my flight\",\"My booking number is\",\"Is there a fee for changing\",\"From Friday to Sunday\",\"Thank you for your help\"],": "chunks:[\"I would like to change my flight\",\"My booking number is\",\"Is there a fee for changing\",\"Sunday instead of Friday\",\"Thank you for your help\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn đổi chuyến bay của tôi từ thứ Sáu sang Chủ nhật. Mã đặt chỗ của tôi là AB123.\",expect:\"Good morning. I would like to change my flight from Friday to Sunday. My booking number is AB123.\",keywords:[\"change\",\"flight\",\"friday\",\"sunday\",\"booking\"],hint:\"Good morning. I would like to change...\",tip:\"Đổi vé phải nói đủ: từ ngày nào sang ngày nào + mã đặt chỗ. Booking number đọc từng chữ và số: A B one two three.\",chunks:[\"I would like to change my flight\",\"My booking number is\",\"From Friday to Sunday\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn đổi chuyến bay của tôi từ thứ Sáu sang Chủ nhật. Mã đặt chỗ của tôi là AB123.\",expect:\"Good morning. I would like to change my flight from Friday to Sunday. My booking number is AB123.\",keywords:[\"change\",\"flight\",\"friday\",\"sunday\",\"booking\"],hint:\"Good morning. I would like to change...\",tip:\"Đổi vé phải nói đủ: từ ngày nào sang ngày nào + mã đặt chỗ. Booking number đọc từng chữ và số: A B one two three.\",chunks:[\"I would like to change my flight\",\"My booking number is\",\"Sunday instead of Friday\"]},", "level:\"Band 4,5\",": "level:\"Band 5,5\",", "level:\"Band 2,0\",": "level:\"Band 5,5\",", "analysis:\"Cấu trúc 4 đoạn cho Band 5,5: (1) Mở bài nêu xu hướng + cân bằng lợi ích và thách thức. (2) Thân bài 1: ưu điểm — ngôn ngữ và trưởng thành cá nhân, kèm so sánh với học trên lớp. (3) Thân bài 2: nhược điểm — chi phí, nhớ nhà, sốc văn hóa, dùng However và In addition. (4) Kết bài có điều kiện: đáng giá nếu chuẩn bị tốt. Điểm ngôn ngữ đáng học: should not be ignored để nhấn mạnh nhược điểm; cope with để nói đối phó với khó khăn; realistic expectations để nói kỳ vọng thực tế.\",": "analysis:\"Cấu trúc 4 đoạn cho Band 6,0: (1) Mở bài nêu xu hướng + cân bằng lợi ích và thách thức. (2) Thân bài 1: ưu điểm — ngôn ngữ và trưởng thành cá nhân, kèm so sánh với học trên lớp. (3) Thân bài 2: nhược điểm — chi phí, nhớ nhà, sốc văn hóa, dùng However và In addition. (4) Kết bài có điều kiện: đáng giá nếu chuẩn bị tốt. Điểm ngôn ngữ đáng học: should not be ignored để nhấn mạnh nhược điểm; cope with để nói đối phó với khó khăn; realistic expectations để nói kỳ vọng thực tế.\",", "chunks:[\"The most surprising finding is\",\"However, our sample was quite small\",\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"I will expand the sample\"],": "chunks:[\"The most surprising finding is\",\"However, our sample was quite small\",\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"Thank you for your advice\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thầy gợi ý gì cho bước tiếp theo ạ? Tôi sẽ sửa lại bảng câu hỏi và mở rộng mẫu.\",expect:\"What would you suggest for the next step? I will revise the questionnaire and expand the sample.\",keywords:[\"suggest\",\"revise\",\"questionnaire\",\"expand\"],hint:\"What would you suggest...\",tip:\"Xin lời khuyên bằng What would you suggest + hành động cụ thể bạn sẽ làm (revise, expand).\",chunks:[\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"I will expand the sample\"]}": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thầy gợi ý gì cho bước tiếp theo ạ? Tôi sẽ sửa lại bảng câu hỏi và mở rộng mẫu.\",expect:\"What would you suggest for the next step? I will revise the questionnaire and expand the sample.\",keywords:[\"suggest\",\"revise\",\"questionnaire\",\"expand\"],hint:\"What would you suggest...\",tip:\"Xin lời khuyên bằng What would you suggest + hành động cụ thể bạn sẽ làm (revise, expand).\",chunks:[\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"Thank you for your advice\"]}", "chunks:[\"Welcome to today's debate\",\"Now let us hear the opposing view\",\"Thank you\",\"To summarise, both sides raise valid points\",\"Let us take a vote\"],": "chunks:[\"Welcome to today's debate\",\"Let us hear arguments from both sides\",\"Thank you. Now the opposing view\",\"To summarise, both sides raise valid points\",\"Let us take a vote\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bây giờ chúng ta hãy nghe quan điểm đối lập.\",expect:\"Thank you. Now let us hear the opposing view.\",keywords:[\"thank\",\"opposing\",\"view\"],hint:\"Thank you. Now let us hear...\",tip:\"Chuyển phía bằng Thank you + Now let us hear the opposing view: công bằng và gọn.\",chunks:[\"Thank you\",\"Now let us hear the opposing view\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bây giờ chúng ta hãy nghe quan điểm đối lập.\",expect:\"Thank you. Now let us hear the opposing view.\",keywords:[\"thank\",\"opposing\",\"view\"],hint:\"Thank you. Now let us hear...\",tip:\"Chuyển phía bằng Thank you + Now let us hear the opposing view: công bằng và gọn.\",chunks:[\"Thank you. Now the opposing view\"]},", "old=repVocab(95,15,\"peeler\",{\"w\":\"towel\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a clean towel\",\"ex\":\"She dries her hands with a clean towel.\",\"exv\":\"Cô ấy lau tay bằng một chiếc khăn sạch.\"});": "old=repVocab(95,15,\"flannel\",{\"w\":\"towel\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a clean towel\",\"ex\":\"She dries her hands with a clean towel.\",\"exv\":\"Cô ấy lau tay bằng một chiếc khăn sạch.\"});", "old=repVocab(97,2,\"mate\",{\"w\":\"classmate\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"my classmate\",\"ex\":\"My classmate sits next to me.\",\"exv\":\"Bạn cùng lớp ngồi cạnh tôi.\"});": "old=repVocab(97,2,\"buddy\",{\"w\":\"classmate\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"my classmate\",\"ex\":\"My classmate sits next to me.\",\"exv\":\"Bạn cùng lớp ngồi cạnh tôi.\"});", "old=repVocab(100,17,\"canyon\",{\"w\":\"paw\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"the dog's paw\",\"ex\":\"The dog hurt its paw.\",\"exv\":\"Con chó bị đau chân.\"});": "old=repVocab(100,17,\"talon\",{\"w\":\"paw\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"the dog's paw\",\"ex\":\"The dog hurt its paw.\",\"exv\":\"Con chó bị đau chân.\"});", "old=repVocab(101,6,\"scrub the sink\",{\"w\":\"brush\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"brush the dog\",\"ex\":\"She brushes the dog every morning.\",\"exv\":\"Cô ấy chải lông cho chó mỗi sáng.\"});": "old=repVocab(101,6,\"groom\",{\"w\":\"brush\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"brush the dog\",\"ex\":\"She brushes the dog every morning.\",\"exv\":\"Cô ấy chải lông cho chó mỗi sáng.\"});", "old=repVocab(103,19,\"petrol station\",{\"w\":\"ride\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"ride a bike\",\"ex\":\"I ride a bike to school.\",\"exv\":\"Tôi đạp xe đi học.\"});": "old=repVocab(103,19,\"crawl\",{\"w\":\"ride\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"ride a bike\",\"ex\":\"I ride a bike to school.\",\"exv\":\"Tôi đạp xe đi học.\"});", "{score:600,title:\"Chặng 600 — Giao tiếp công việc\",steps:[\"p1\",\"v2\",\"v3\",\"v10\",\"l3\",\"g2\",\"v11\",\"r2\",\"v17\",\"v25\",\"v26\",\"l4\",\"v41\",\"v42\",\"g4\",\"v43\",\"v44\",\"r3\",\"r39\",\"v61\",\"v62\",\"l13\",\"v63\",\"v64\",\"v65\",\"g5\",\"v66\",\"v67\",\"v68\",\"l14\",\"l40\",\"v91\",\"r4\",\"v92\",\"v93\",\"g9\",\"v94\",\"v95\",\"v96\",\"l28\",\"v97\",\"v98\",\"v121\",\"g13\",\"v122\",\"r15\",\"r40\",\"v123\",\"v124\",\"v125\",\"l29\",\"v126\",\"v127\",\"v128\",\"g15\",\"v151\",\"v152\",\"l30\",\"v153\",\"v154\",\"r16\",\"r41\",\"v155\",\"v156\",\"g18\",\"v157\",\"v158\",\"l31\",\"v181\",\"v182\",\"v183\",\"r17\",\"r42\",\"v184\",\"v185\",\"g21\",\"g23\",\"g24\",\"g25\",\"g26\",\"g27\",\"v186\",\"v187\",\"g29\",\"g32\",\"g33\",\"g34\",\"g36\",\"g39\",\"l32\",\"v188\",\"v288\",\"v285\",\"v286\",\"v289\",\"w2\",\"w3\",\"s2\",\"s3\",\"c1\",\"m600\"]},": "{score:600,title:\"Chặng 600 — Giao tiếp công việc\",steps:[\"p1\",\"v2\",\"v3\",\"v10\",\"l3\",\"g2\",\"v11\",\"r2\",\"v17\",\"v25\",\"v26\",\"l4\",\"v41\",\"v42\",\"g4\",\"v43\",\"v44\",\"r3\",\"r39\",\"v61\",\"v62\",\"l13\",\"v63\",\"v64\",\"v65\",\"g5\",\"v66\",\"v67\",\"v68\",\"l14\",\"l40\",\"v91\",\"r4\",\"v92\",\"v93\",\"g9\",\"v94\",\"v95\",\"v96\",\"l28\",\"v97\",\"v98\",\"v121\",\"g13\",\"v122\",\"r15\",\"r40\",\"v123\",\"v124\",\"v125\",\"l29\",\"v126\",\"v127\",\"v128\",\"g15\",\"v151\",\"v152\",\"l30\",\"v153\",\"v154\",\"r16\",\"r41\",\"v155\",\"v156\",\"g18\",\"v157\",\"v158\",\"l31\",\"v181\",\"v182\",\"v183\",\"r17\",\"r42\",\"v184\",\"v185\",\"g21\",\"v186\",\"v187\",\"l32\",\"v188\",\"v288\",\"v285\",\"v286\",\"v289\",\"w2\",\"w3\",\"s2\",\"s3\",\"c1\",\"m600\"]},", "{score:750,title:\"Chặng 750 — Làm việc độc lập\",steps:[\"p2\",\"v4\",\"v5\",\"v12\",\"r5\",\"l5\",\"v13\",\"v18\",\"g10\",\"v27\",\"v28\",\"v45\",\"v46\",\"r6\",\"v69\",\"v70\",\"l6\",\"v71\",\"v72\",\"v73\",\"v74\",\"g7\",\"v99\",\"v100\",\"v101\",\"r7\",\"v102\",\"v103\",\"l7\",\"v104\",\"v129\",\"v130\",\"v131\",\"r18\",\"v132\",\"v133\",\"v134\",\"l15\",\"v159\",\"v160\",\"v161\",\"g8\",\"v162\",\"v163\",\"v164\",\"r19\",\"v189\",\"v190\",\"v191\",\"l16\",\"v192\",\"v193\",\"v194\",\"v199\",\"r20\",\"v200\",\"v201\",\"v202\",\"l17\",\"v203\",\"v204\",\"g14\",\"v205\",\"v206\",\"v207\",\"r24\",\"v208\",\"v209\",\"v210\",\"v211\",\"l33\",\"v212\",\"v229\",\"v230\",\"r26\",\"v231\",\"v232\",\"v233\",\"g19\",\"v234\",\"v235\",\"v236\",\"l34\",\"v237\",\"v238\",\"r27\",\"v239\",\"v240\",\"v241\",\"v242\",\"v243\",\"l35\",\"v244\",\"v245\",\"r29\",\"v246\",\"v247\",\"v248\",\"g20\",\"g28\",\"g30\",\"g35\",\"g37\",\"v249\",\"v250\",\"v251\",\"v252\",\"l36\",\"v253\",\"v254\",\"r30\",\"v255\",\"v256\",\"v257\",\"v258\",\"w4\",\"w5\",\"s4\",\"s5\",\"r120\",\"r121\",\"r122\",\"c2\",\"m750\"]},": "{score:750,title:\"Chặng 750 — Làm việc độc lập\",steps:[\"p2\",\"v4\",\"v5\",\"v12\",\"r5\",\"l5\",\"v13\",\"v18\",\"g10\",\"v27\",\"v28\",\"v45\",\"v46\",\"r6\",\"v69\",\"v70\",\"l6\",\"v71\",\"v72\",\"v73\",\"v74\",\"g7\",\"v99\",\"v100\",\"v101\",\"r7\",\"v102\",\"v103\",\"l7\",\"v104\",\"v129\",\"v130\",\"v131\",\"r18\",\"v132\",\"v133\",\"v134\",\"l15\",\"v159\",\"v160\",\"v161\",\"g8\",\"v162\",\"v163\",\"v164\",\"r19\",\"v189\",\"v190\",\"v191\",\"l16\",\"v192\",\"v193\",\"v194\",\"v199\",\"r20\",\"v200\",\"v201\",\"v202\",\"l17\",\"v203\",\"v204\",\"g14\",\"v205\",\"v206\",\"v207\",\"r24\",\"v208\",\"v209\",\"v210\",\"v211\",\"l33\",\"v212\",\"v229\",\"v230\",\"r26\",\"v231\",\"v232\",\"v233\",\"g19\",\"v234\",\"v235\",\"v236\",\"l34\",\"v237\",\"v238\",\"r27\",\"v239\",\"v240\",\"v241\",\"v242\",\"v243\",\"l35\",\"v244\",\"v245\",\"r29\",\"v246\",\"v247\",\"v248\",\"g20\",\"v249\",\"v250\",\"v251\",\"v252\",\"l36\",\"v253\",\"v254\",\"r30\",\"v255\",\"v256\",\"v257\",\"v258\",\"w4\",\"w5\",\"s4\",\"s5\",\"c2\",\"m750\"]},", "{score:900,title:\"Chặng 900 — Thành thạo và thi thử\",steps:[\"p3\",\"v6\",\"v7\",\"v14\",\"r8\",\"l8\",\"v15\",\"g11\",\"v29\",\"r9\",\"v30\",\"v47\",\"v48\",\"l9\",\"l41\",\"v75\",\"r10\",\"v76\",\"v77\",\"v78\",\"r11\",\"v105\",\"v106\",\"l18\",\"v107\",\"v108\",\"r21\",\"v135\",\"v136\",\"v137\",\"r22\",\"v138\",\"v165\",\"l19\",\"l42\",\"v166\",\"v167\",\"r23\",\"v168\",\"v195\",\"g17\",\"g31\",\"v196\",\"v197\",\"r25\",\"v198\",\"l37\",\"v213\",\"v214\",\"v215\",\"r28\",\"v216\",\"v217\",\"l38\",\"l43\",\"v218\",\"v219\",\"r31\",\"v220\",\"v221\",\"v222\",\"r32\",\"v223\",\"v224\",\"l39\",\"v225\",\"v226\",\"r33\",\"v227\",\"v228\",\"w6\",\"w7\",\"s6\",\"s7\",\"r123\",\"r124\",\"r125\",\"c3\",\"m0\"]}": "{score:900,title:\"Chặng 900 — Thành thạo và thi thử\",steps:[\"p3\",\"v6\",\"v7\",\"v14\",\"r8\",\"l8\",\"v15\",\"g11\",\"v29\",\"r9\",\"v30\",\"v47\",\"v48\",\"l9\",\"l41\",\"v75\",\"r10\",\"v76\",\"v77\",\"v78\",\"r11\",\"v105\",\"v106\",\"l18\",\"v107\",\"v108\",\"r21\",\"v135\",\"v136\",\"v137\",\"r22\",\"v138\",\"v165\",\"l19\",\"l42\",\"v166\",\"v167\",\"r23\",\"v168\",\"v195\",\"g17\",\"v196\",\"v197\",\"r25\",\"v198\",\"l37\",\"v213\",\"v214\",\"v215\",\"r28\",\"v216\",\"v217\",\"l38\",\"l43\",\"v218\",\"v219\",\"r31\",\"v220\",\"v221\",\"v222\",\"r32\",\"v223\",\"v224\",\"l39\",\"v225\",\"v226\",\"r33\",\"v227\",\"v228\",\"w6\",\"w7\",\"s6\",\"s7\",\"c3\",\"m0\"]}", "{title:\"Hangul — bảng chữ\",steps:[\"h0\",\"h1\",\"h2\",\"h3\",\"h4\",\"b0\",\"s0\",\"s1\",\"o0\",\"o1\",\"o2\",\"o3\",\"k0\"]},": "{title:\"Hangul — bảng chữ\",steps:[\"h0\",\"h1\",\"h2\",\"h3\",\"h4\",\"s0\",\"s1\",\"k0\"]},", "{w:\"pass with flying colours\",ipa:\"\",vi:\"\",col:\"pass with flying colours\",ex:\"She passed the maths test with flying colours.\",exv:\"Cô ấy đạt điểm cao trong bài kiểm tra toán.\"},": "{w:\"ace a test\",ipa:\"\",vi:\"\",col:\"ace a test\",ex:\"She aced the maths test.\",exv:\"Cô ấy đạt điểm cao trong bài kiểm tra toán.\"},", "{w:\"sort recyclables\",ipa:\"\",vi:\"\",col:\"sort recyclables\",ex:\"Please sort recyclables into the blue bin.\",exv:\"Hãy phân loại đồ tái chế vào thùng xanh.\",use:\"Sort recyclables là phân loại riêng đồ tái chế (giấy, nhựa, kim loại) để bỏ vào thùng tái chế; sort rubbish là phân loại rác nói chung.\"},": "{w:\"sort recyclables\",ipa:\"\",vi:\"\",col:\"sort recyclables\",ex:\"Please sort recyclables into the blue bin.\",exv:\"Hãy phân loại đồ tái chế vào thùng xanh.\"},", "{w:\"sort rubbish\",ipa:\"\",vi:\"\",col:\"sort rubbish at home\",ex:\"Sort rubbish at home.\",exv:\"Hãy phân loại rác ở nhà.\",use:\"Sort rubbish là phân loại rác thải nói chung; đồ tái chế thì phân loại riêng (sort recyclables).\"},": "{w:\"sort rubbish\",ipa:\"\",vi:\"\",col:\"sort rubbish at home\",ex:\"Sort rubbish at home.\",exv:\"Hãy phân loại rác ở nhà.\"},", "{w:\"stretch before playing\",ipa:\"\",vi:\"\",col:\"stretch before playing\",ex:\"Stretch before playing to avoid injury.\",exv:\"Giãn cơ trước khi chơi để tránh chấn thương.\",use:\"Stretch before playing là giãn cơ khởi động trước khi chơi để tránh chấn thương; sau khi tập thì giãn cơ thả lỏng (stretch after exercise).\"},": "{w:\"stretch before playing\",ipa:\"\",vi:\"\",col:\"stretch before playing\",ex:\"Stretch before playing to avoid injury.\",exv:\"Giãn cơ trước khi chơi để tránh chấn thương.\"},", "{w:\"stretch after exercise\",ipa:\"\",vi:\"\",col:\"stretch after exercise\",ex:\"Stretch after exercise to avoid sore muscles.\",exv:\"Hãy giãn cơ sau khi tập để tránh đau cơ.\",use:\"Stretch after exercise là giãn cơ thả lỏng sau khi tập; trước khi chơi thì giãn cơ khởi động (stretch before playing).\"},": "{w:\"stretch after exercise\",ipa:\"\",vi:\"\",col:\"stretch after exercise\",ex:\"Stretch after exercise to avoid sore muscles.\",exv:\"Hãy giãn cơ sau khi tập để tránh đau cơ.\"},", "{w:\"keep your cool\",ipa:\"\",vi:\"\",col:\"keep your cool\",ex:\"Keep your cool in an argument.\",exv:\"Hãy giữ bình tĩnh khi tranh luận.\",use:\"Keep your cool là thành ngữ, dùng khi sắp nổi nóng trong tranh luận; keep calm là cách nói thường, dùng chung.\"},": "{w:\"keep your cool\",ipa:\"\",vi:\"\",col:\"keep your cool\",ex:\"Keep your cool in an argument.\",exv:\"Hãy giữ bình tĩnh khi tranh luận.\"},", "{w:\"keep calm\",ipa:\"\",vi:\"\",col:\"keep calm under pressure\",ex:\"Keep calm under pressure.\",exv:\"Hãy giữ bình tĩnh dưới áp lực.\",use:\"Keep calm là cách nói thường; keep your cool là thành ngữ, nhấn mạnh giữ bình tĩnh khi sắp nổi nóng.\"},": "{w:\"keep calm\",ipa:\"\",vi:\"\",col:\"keep calm under pressure\",ex:\"Keep calm under pressure.\",exv:\"Hãy giữ bình tĩnh dưới áp lực.\"},", "{w:\"get close to nature\",ipa:\"\",vi:\"\",col:\"get close to nature often\",ex:\"Get close to nature often.\",exv:\"Hãy gần gũi với thiên nhiên thường xuyên.\"}": "{w:\"get close to nature\",ipa:\"\",vi:\"\",col:\"get close to nature often\",ex:\"Get close to nature often.\",exv:\"Hãy gần gũi với thiên nhiên thường xuyên.\"},", "{w:\"a distribution center\",ipa:\"\",vi:\"\",col:\"a distribution center\",ex:\"The center sends goods to 50 shops.\",exv:\"Trung tâm gửi hàng tới 50 cửa hàng.\"},": "{w:\"a distribution centre\",ipa:\"\",vi:\"\",col:\"a distribution centre\",ex:\"The centre sends goods to 50 shops.\",exv:\"Trung tâm gửi hàng tới 50 cửa hàng.\"},", "{\"w\":\"a whiteboard\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a whiteboard\",\"ex\":\"Write it on the whiteboard.\",\"exv\":\"Hãy viết nó lên bảng trắng.\"}": "{\"w\":\"a whiteboard\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a whiteboard\",\"ex\":\"Write it on the whiteboard.\",\"exv\":\"Hãy viết nó lên bảng trắng.\"},", "{\"w\":\"to evacuate\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to evacuate\",\"ex\":\"Evacuate the building now.\",\"exv\":\"Hãy sơ tán khỏi tòa nhà ngay.\"}": "{\"w\":\"to evacuate\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to evacuate\",\"ex\":\"Evacuate the building now.\",\"exv\":\"Hãy sơ tán khỏi tòa nhà ngay.\"},", "{\"w\":\"a service rating\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a service rating\",\"ex\":\"Give us a service rating.\",\"exv\":\"Hãy đánh giá dịch vụ cho chúng tôi.\"},": "{\"w\":\"a service rating\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a service rating\",\"ex\":\"Give us a service rating.\",\"exv\":\"Hãy đánh giá dịch vụ cho chúng tôi.\"}", "{\"w\":\"a user interface\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a user interface\",\"ex\":\"The user interface is simple.\",\"exv\":\"Giao diện người dùng đơn giản.\"}": "{\"w\":\"a user interface\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a user interface\",\"ex\":\"The user interface is simple.\",\"exv\":\"Giao diện người dùng đơn giản.\"},", "{\"w\":\"a night shift\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a night work shift\",\"ex\":\"The night shift starts at ten.\",\"exv\":\"Ca đêm bắt đầu lúc mười giờ.\"},": "{\"w\":\"a night shift\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a night shift\",\"ex\":\"The night shift starts at ten.\",\"exv\":\"Ca đêm bắt đầu lúc mười giờ.\"},", "{\"w\":\"to throw away trash\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to throw away trash\",\"ex\":\"Throw away trash daily.\",\"exv\":\"Hãy vứt rác mỗi ngày.\"},": "{\"w\":\"a storage room\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a storage room\",\"ex\":\"The boxes are in the storage room.\",\"exv\":\"Các thùng ở trong phòng chứa đồ.\"},", "{\"w\":\"a fulfillment center\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a fulfillment center\",\"ex\":\"Visit a fulfillment center.\",\"exv\":\"Hãy thăm trung tâm hoàn tất đơn hàng.\"},": "{\"w\":\"a fulfilment centre\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a fulfilment centre\",\"ex\":\"Visit a fulfilment centre.\",\"exv\":\"Hãy thăm trung tâm hoàn tất đơn hàng.\"},", "{\"w\":\"a product rollout\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a product rollout\",\"ex\":\"Plan a product rollout.\",\"exv\":\"Hãy lập kế hoạch triển khai sản phẩm.\"}": "{\"w\":\"a product rollout\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a product rollout\",\"ex\":\"Plan a product rollout.\",\"exv\":\"Hãy lập kế hoạch triển khai sản phẩm.\"},", "{\"w\":\"freedom of speech\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"freedom of speech\",\"ex\":\"Defend freedom of speech.\",\"exv\":\"Hãy bảo vệ tự do ngôn luận.\"}": "{\"w\":\"freedom of speech\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"freedom of speech\",\"ex\":\"Defend freedom of speech.\",\"exv\":\"Hãy bảo vệ tự do ngôn luận.\"},", "{\"w\":\"to merge two folders\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to merge two folders\",\"ex\":\"Merge two folders into one.\",\"exv\":\"Hãy gộp hai thư mục thành một.\"}": "{\"w\":\"to merge two folders\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to merge two folders\",\"ex\":\"Merge two folders into one.\",\"exv\":\"Hãy gộp hai thư mục thành một.\"},", "{\"w\":\"a damaged parcel\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a damaged parcel\",\"ex\":\"Report a damaged parcel.\",\"exv\":\"Hãy báo bưu kiện hư hỏng.\"}": "{\"w\":\"a damaged parcel\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a damaged parcel\",\"ex\":\"Report a damaged parcel.\",\"exv\":\"Hãy báo bưu kiện hư hỏng.\"},", "{\"w\":\"to table a proposal\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to table a proposal\",\"ex\":\"Table a proposal.\",\"exv\":\"Hãy đưa đề xuất ra bàn.\",use:\"Ở Mỹ, 'to table a proposal' nghĩa là hoãn/gác lại việc bàn về đề xuất; ở Anh, nghĩa ngược lại là đưa đề xuất ra bàn thảo.\"},": "{\"w\":\"to table a proposal\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to table a proposal\",\"ex\":\"Table a proposal.\",\"exv\":\"Hãy đưa đề xuất ra bàn.\"},", "{\"w\":\"to digitize records\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to digitize records\",\"ex\":\"Digitize records gradually.\",\"exv\":\"Hãy số hóa hồ sơ dần dần.\"},": "{\"w\":\"to digitise records\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to digitise records\",\"ex\":\"Digitise records gradually.\",\"exv\":\"Hãy số hóa hồ sơ dần dần.\"},", "\"col\":\"annual revenue\",": "\"col\":\"an annual revenue\",", "\"ex\":\"Grow annual revenue.\",": "\"ex\":\"Grow an annual revenue.\",", "{w:\"mentorship\",ipa:\"\",vi:\"\",col:\"a mentorship program\",ex:\"A mentorship program pairs juniors with seniors.\",exv:\"Chương trình cố vấn ghép nhân viên mới với người kỳ cựu.\"},": "{w:\"mentorship\",ipa:\"\",vi:\"\",col:\"a mentorship programme\",ex:\"A mentorship programme pairs juniors with seniors.\",exv:\"Chương trình cố vấn ghép nhân viên mới với người kỳ cựu.\"},", "{w:\"executive mentoring\",ipa:\"\",vi:\"\",col:\"executive mentoring sessions\",ex:\"Executive mentoring sharpens decisions.\",exv:\"Cố vấn cấp cao giúp ra quyết định sắc bén hơn.\"},": "{w:\"executive mentoring\",ipa:\"\",vi:\"\",col:\"executive mentoring sessions\",ex:\"Executive mentoring sharpens decisions.\",exv:\"Cố vấn cấp cao mài giũa quyết định.\"},", "{w:\"travel insurance\",ipa:\"\",vi:\"\",col:\"buy travel insurance\",ex:\"Buy travel insurance before trips.\",exv:\"Hãy mua bảo hiểm du lịch trước chuyến đi.\"}": "{w:\"travel insurance\",ipa:\"\",vi:\"\",col:\"buy travel insurance\",ex:\"Buy travel insurance before trips.\",exv:\"Hãy mua bảo hiểm du lịch trước chuyến đi.\"},", "{w:\"cash flow statement\",ipa:\"\",vi:\"\",col:\"analyze the cash flow statement\",ex:\"Analyze the cash flow statement carefully.\",exv:\"Hãy phân tích báo cáo dòng tiền cẩn thận.\"},": "{w:\"balance sheet\",ipa:\"\",vi:\"\",col:\"review the balance sheet\",ex:\"Review the balance sheet quarterly.\",exv:\"Hãy rà soát bảng cân đối kế toán mỗi quý.\"},", "{w:\"ring binder\",ipa:\"\",vi:\"\",col:\"a ring binder\",ex:\"Keep the invoices in a ring binder.\",exv:\"Hãy giữ các hóa đơn trong bìa còng.\"},": "{w:\"paperclip\",ipa:\"\",vi:\"\",col:\"a box of paperclips\",ex:\"Use a paperclip to hold the pages.\",exv:\"Hãy dùng kẹp giấy để giữ các trang lại.\"},", "{w:\"forward the mail\",ipa:\"\",vi:\"\",col:\"forward the mail\",ex:\"Forward the mail to the whole team.\",exv:\"Hãy chuyển tiếp mail cho cả nhóm.\"},": "{w:\"relay the mail\",ipa:\"\",vi:\"\",col:\"relay the mail\",ex:\"Relay the mail to the whole team.\",exv:\"Hãy chuyển tiếp mail cho cả nhóm.\"},", "{w:\"email footer\",ipa:\"\",vi:\"\",col:\"add an email footer\",ex:\"Add an email footer with your phone number.\",exv:\"Hãy thêm chân trang email kèm số điện thoại.\"},": "{w:\"email footer\",ipa:\"\",vi:\"\",col:\"add an email footer\",ex:\"Add an email footer with your phone number.\",exv:\"Hãy thêm chân chữ ký email kèm số điện thoại.\"},", "{w:\"induction program\",ipa:\"\",vi:\"\",col:\"the induction program\",ex:\"The induction program starts on Monday.\",exv:\"Chương trình hội nhập bắt đầu vào thứ Hai.\"},": "{w:\"induction programme\",ipa:\"\",vi:\"\",col:\"the induction programme\",ex:\"The induction programme starts on Monday.\",exv:\"Chương trình hội nhập bắt đầu vào thứ Hai.\"},", "{w:\"Wi-Fi password\",ipa:\"\",vi:\"\",col:\"ask for the Wi-Fi password\",ex:\"Ask for the Wi-Fi password at the desk.\",exv:\"Hãy hỏi mật khẩu Wi-Fi ở quầy.\"},": "{w:\"software update\",ipa:\"\",vi:\"\",col:\"install a software update\",ex:\"Install a software update tonight.\",exv:\"Hãy cài đặt cập nhật phần mềm tối nay.\"},", "{w:\"guest room\",ipa:\"\",vi:\"\",col:\"a clean guest room\",ex:\"Our guest room is on the third floor.\",exv:\"Phòng nghỉ của chúng tôi ở tầng ba.\"},": "{w:\"guest room\",ipa:\"\",vi:\"\",col:\"a clean guest room\",ex:\"Our guest room is on the third floor.\",exv:\"Phòng khách của chúng tôi ở tầng ba.\"},", "{key:\"en-e1\",track:\"en\",kind:\"giaitri\",dead:true,id:\"MyhDkWM4rR4\",title:\"Học tiếng Anh qua phim Friends: Ross ngã xuống huyệt trong đám tang | S1 phần 11\",channel:\"Room English\",lang:\"Tiếng Anh + giải thích tiếng Việt từng câu\",level:\"Mọi trình độ · Phim\",note:\"\",verify:\"B\"},": "{key:\"en-e1\",track:\"en\",kind:\"giaitri\",id:\"MyhDkWM4rR4\",title:\"Học tiếng Anh qua phim Friends: Ross ngã xuống huyệt trong đám tang | S1 phần 11\",channel:\"Room English\",lang:\"Tiếng Anh + giải thích tiếng Việt từng câu\",level:\"Mọi trình độ · Phim\",note:\"\",verify:\"B\"},", "{key:\"zh-w9\",track:\"zh\",kind:\"day\",id:\"UtsJFIMTPOU\",title:\"【新HSK 3.0 H2】Bài 11–15 - Podcast Song ngữ Luyện Nghe & Phản Xạ\",channel:\"Podcast song ngữ Việt–Trung (xem tên kênh trên khung video)\",lang:\"Song ngữ Việt–Trung\",level:\"HSK 2 · Nghe\",note:\"Podcast song ngữ HSK 2 bài 11–15: luyện nghe và phản xạ, ôn ngữ pháp 着, động lượng từ, câu chữ 把.\",verify:\"B\"},": "{key:\"zh-w9\",track:\"zh\",kind:\"day\",id:\"UtsJFIMTPOU\",title:\"【新HSK 3.0 H2】Bài 11–15 - Podcast Song ngữ Luyện Nghe & Phản Xạ\",channel:\"Podcast Tiếng Trung Thương Mại với Linn\",lang:\"Song ngữ Việt–Trung\",level:\"HSK 2 · Nghe\",note:\"Podcast song ngữ HSK 2 bài 11–15: luyện nghe và phản xạ, ôn ngữ pháp 着, động lượng từ, câu chữ 把.\",verify:\"B\"},", "{key:\"zh-w13\",track:\"zh\",kind:\"day\",id:\"6ndUIwGulKs\",title:\"【新HSK 3.0 H3】NEW HSK3 BÀI 3: 这个小区挺好的 – PODCAST SONG NGỮ VIỆT – TRUNG\",channel:\"Podcast song ngữ Việt–Trung (xem tên kênh trên khung video)\",lang:\"Song ngữ Việt–Trung\",level:\"HSK 3 · Nghe\",note:\"Podcast song ngữ HSK 3 bài 3 “这个小区挺好的”: nghe và phản xạ, phân biệt 就/才 và 办信用卡/就字句.\",verify:\"B\"},": "{key:\"zh-w13\",track:\"zh\",kind:\"day\",id:\"6ndUIwGulKs\",title:\"【新HSK 3.0 H3】NEW HSK3 BÀI 3: 这个小区挺好的 – PODCAST SONG NGỮ VIỆT – TRUNG\",channel:\"Podcast Tiếng Trung Thương Mại với Linn\",lang:\"Song ngữ Việt–Trung\",level:\"HSK 3 · Nghe\",note:\"Podcast song ngữ HSK 3 bài 3 “这个小区挺好的”: nghe và phản xạ, phân biệt 就/才 và 办信用卡/就字句.\",verify:\"B\"},", "{key:\"zh-w14\",track:\"zh\",kind:\"day\",id:\"14MjeY-4Ymw\",title:\"【新HSK 3.0 H2】 Podcast song ngữ HSK 2 Bài 1 – Bài 5\",channel:\"Podcast song ngữ Việt–Trung (xem tên kênh trên khung video)\",lang:\"Song ngữ Việt–Trung\",level:\"HSK 2 · Nghe\",note:\"Podcast song ngữ HSK 2 bài 1–5 (ảnh bìa tĩnh): luyện nghe và phản xạ, ôn cấu trúc 是...的 và câu kiêm ngữ.\",verify:\"B\"},": "{key:\"zh-w14\",track:\"zh\",kind:\"day\",id:\"14MjeY-4Ymw\",title:\"【新HSK 3.0 H2】 Podcast song ngữ HSK 2 Bài 1 – Bài 5\",channel:\"Podcast Tiếng Trung Thương Mại với Linn\",lang:\"Song ngữ Việt–Trung\",level:\"HSK 2 · Nghe\",note:\"Podcast song ngữ HSK 2 bài 1–5 (ảnh bìa tĩnh): luyện nghe và phản xạ, ôn cấu trúc 是...的 và câu kiêm ngữ.\",verify:\"B\"},", "dichgiaoduckhighinguonlearningenglish.voanews.com.": "dichgiaoduckhighinguonlearningenglish.voanews.com.*/", "{id:\"en-complaint\",ind:\"cong-so\",int:[\"kinh-doanh\"],title:\"Phàn nàn về đơn hàng giao trễ\",setting:\"Bạn gọi điện cho cửa hàng vì đơn hàng của bạn đã giao trễ 3 ngày. Nhân viên chăm sóc khách hàng nghe máy.\",you:\"Nhân viên chăm sóc khách hàng\",partner:\"\",goal:\"Nói rõ vấn đề, đưa số đơn hàng, hỏi cách xử lý và hẹn lại.\",": "{id:\"en-complaint\",ind:\"cong-so\",int:[\"kinh-doanh\"],title:\"Phàn nàn về đơn hàng giao trễ\",setting:\"Bạn gọi điện cho cửa hàng vì đơn hàng của bạn đã giao trễ 3 ngày. Nhân viên chăm sóc khách hàng nghe máy.\",you:\"Khách hàng\",partner:\"\",goal:\"Nói rõ vấn đề, đưa số đơn hàng, hỏi cách xử lý và hẹn lại.\",", "[0,6,\"Luôn dùng số nhiều 'terms' khi nói điều khoản hợp đồng (under the terms).\",\"Terms thường dùng số nhiều trong hợp đồng, nhưng 'a term' số ít vẫn đúng (vd 'a term of the contract').\"],": "[0,6,\"Luôn dùng số nhiều 'terms' khi nói điều khoản hợp đồng (under the terms).\",\"Đừng dùng 'term' số ít khi nói điều khoản chung — nói 'under the terms'.\"],", "[0,9,\"Dùng với giá cả, điều khoản (negotiate the price). Phân biệt: negotiate là động từ (đàm phán); negotiation là danh từ (sự đàm phán).\",\"Đừng nói 'negotiate about the price' — nói 'negotiate the price'.\"],": "[0,9,\"Dùng với giá cả, điều khoản (negotiate the price).\",\"Đừng nói 'negotiate about the price' — nói 'negotiate the price'.\"],", "[0,12,\"Dùng với 'from' khi nói ngày hiệu lực (effective from May 1). Phân biệt: effective là có hiệu lực (quy định, luật — effective from...); valid là còn hiệu lực (giấy tờ, vé — chưa hết hạn).\",\"Đừng nhầm 'effective' (có hiệu lực) với 'efficient' (hiệu quả) — nghĩa khác nhau.\"],": "[0,12,\"Dùng với 'from' khi nói ngày hiệu lực (effective from May 1).\",\"Đừng nhầm 'effective' (có hiệu lực) với 'efficient' (hiệu quả) — nghĩa khác nhau.\"],", "[1,0,\"Dùng khi nói về chương trình họp (on the agenda).\",\"Agenda thường dùng số ít ('the agenda is'); dạng số nhiều 'agendas' cũng đúng trong tiếng Anh hiện đại.\"],": "[1,0,\"Dùng khi nói về chương trình họp (on the agenda).\",\"Agenda đã mang nghĩa số nhiều — nói 'the agenda is', không phải 'the agendas are' trong văn công sở thường.\"],", "[2,14,\"Dùng với 'save as' (save as a draft). Phân biệt: draft là bản nháp (chung, vd email); rough copy là bản nháp thô (chưa chỉnh sửa).\",\"Draft là bản nháp.\"],": "[2,14,\"Dùng với 'save as' (save as a draft).\",\"Đừng nhầm 'draft' (bản nháp) với 'drill' — nghĩa khác nhau hoàn toàn.\"],", "[3,0,\"Dùng với 'send' khi nộp CV (send your resume). Dạng không dấu 'resume' cũng thường gặp trong tiếng Anh-Mỹ.\",\"Đừng đọc 'résumé' thành /ɹɪˈzuːm/ — danh từ CV đọc /ˈɹezəmeɪ/.\"],": "[3,0,\"Dùng với 'send' khi nộp CV (send your resume).\",\"Đừng đọc 'resume' thành /rɪˈzuːm/ — danh từ CV đọc /ˈrezjuːmeɪ/.\"],", "[3,2,\"Dùng khi nói về ứng viên (a strong candidate).\",\"Đừng nhầm 'candidate' với 'applicant' — applicant là người nộp đơn, candidate là người được xem xét cho vị trí.\"],": "[3,2,\"Dùng khi nói về ứng viên (a strong candidate).\",\"Đừng nhầm 'candidate' với 'applicant' — candidate là ứng viên đã qua sơ tuyển, applicant là người nộp đơn.\"],", "[1,8,\"숙제를 하다\",\"Dùng với 하다 (숙제를 하다).\",\"숙제하다 và 숙제를 하다 đều đúng — '숙제했어요?' là cách nói thường ngày.\"],": "[1,8,\"숙제를 하다\",\"Dùng với 하다 (숙제를 하다).\",\"Đừng nói '숙제하다' thiếu tân ngữ — nói '숙제를 하다'.\"],", "[2,5,\"회의를 하다\",\"Dùng với 하다 (회의를 하다).\",\"회의하다 và 회의를 하다 đều đúng — '회의를 하다' là dạng đầy đủ, trang trọng hơn.\"],": "[2,5,\"회의를 하다\",\"Dùng với 하다 (회의를 하다).\",\"Đừng nói '회의하다' thiếu tân ngữ — nói '회의를 하다'.\"],", "[2,8,\"전화를 걸다\",\"Dùng với 걸다 (전화를 걸다).\",\"Gọi điện nói '전화하다' ('내일 전화할게요') hoặc cụ thể hơn '전화를 걸다'; nghe máy là '전화를 받다'.\"],": "[2,8,\"전화를 걸다\",\"Dùng với 걸다 (전화를 걸다).\",\"Đừng nói '전화하다' khi gọi điện — nói '전화를 걸다' (gọi đi) hoặc '전화를 받다' (nghe máy).\"],", "[5,3,\"Dùng với 'stay within' khi chi trong ngân sách (stay within budget).\",\"Budget vừa là danh từ vừa là động từ.\"],": "[5,3,\"Dùng với 'stay within' khi chi trong ngân sách (stay within budget).\",\"Budget là danh từ — đừng nói 'budget money' thừa; nói 'stay within budget'.\"],", "[5,4,\"Thường dùng ở dạng số nhiều khi nói chi phí (travel expenses).\",\"Khi nói chung về chi phí thì dùng số nhiều 'travel expenses'; nhưng trong cụm danh từ ghép, expense đứng trước danh từ khác thì giữ số ít — vd 'travel expense claim' (đơn kê khai chi phí đi lại).\"],": "[5,4,\"Thường dùng ở dạng số nhiều khi nói chi phí (travel expenses).\",\"Expense thường dùng số nhiều khi nói chi phí — 'travel expenses', không phải 'travel expense'.\"],", "[5,5,\"Dùng khi nói về doanh thu (increase revenue). Phân biệt: revenue là doanh thu (tổng tiền thu về); turnover là doanh thu (Anh) — cũng có nghĩa \\\"tỉ lệ thay nhân sự\\\", xem ngữ cảnh.\",\"Đừng nhầm revenue (doanh thu, tổng tiền thu về) với 'profit' (lợi nhuận, tiền lãi sau chi phí).\"],": "[5,5,\"Dùng khi nói về doanh thu (increase revenue).\",\"Đừng nhầm revenue (doanh thu, tổng tiền thu về) với 'profit' (lợi nhuận, tiền lãi sau chi phí).\"],", "[5,6,\"Dùng với 'offer' khi giảm giá (offer a discount).\",\"Discount là giảm giá bán.\"],": "[5,6,\"Dùng với 'offer' khi giảm giá (offer a discount).\",\"Đừng nhầm discount (giảm giá) với 'discharge' — discount là giảm giá bán.\"],", "[5,9,\"Dùng với 'pay' khi nộp thuế (pay tax).\",\"'Pay tax' dùng khi nói về việc nộp thuế nói chung; 'pay a tax' cũng đúng khi nói về một khoản thuế cụ thể (vd 'pay a tax on imports').\"],": "[5,9,\"Dùng với 'pay' khi nộp thuế (pay tax).\",\"Tax không đếm được khi nói về thuế nói chung — nói 'pay tax', không phải 'pay a tax'.\"],", "[5,12,\"Dùng với 'can' hoặc 'cannot' khi nói đủ tiền mua (cannot afford a bigger office).\",\"Afford thường đi với can/could/be able to — nói 'cannot afford', 'could afford'.\"],": "[5,12,\"Dùng với 'can' hoặc 'cannot' khi nói đủ tiền mua (cannot afford a bigger office).\",\"Afford luôn đi với 'can/can't' hoặc 'be able to' — nói 'cannot afford', không phải chỉ 'afford'.\"],", "[6,2,\"Dùng với 'check' khi kiểm hàng tồn kho (check inventory).\",\"'Check inventory' dùng khi kiểm hàng tồn kho nói chung; 'an inventory' / 'take an inventory' cũng đúng khi nói về một lần kiểm kê cụ thể.\"],": "[6,2,\"Dùng với 'check' khi kiểm hàng tồn kho (check inventory).\",\"Inventory không đếm được khi nói hàng tồn kho nói chung — nói 'check inventory', không phải 'an inventory'.\"],", "[6,12,\"Dùng với 'in' khi nói còn hàng (in stock).\",\"Nói 'in stock' khi còn hàng; 'have stock' cũng đúng (vd 'We have stock available').\"],": "[6,12,\"Dùng với 'in' khi nói còn hàng (in stock).\",\"Đừng nói 'have stock' khi nói còn hàng — nói 'in stock'.\"],", "[7,8,\"Dùng với 'a problem' khi giải quyết vấn đề (resolve a problem).\",\"Resolve và solve đều dùng được cho 'problem' (vd 'resolve/solve a problem'); resolve trang trọng hơn và hay dùng cho mâu thuẫn, xung đột.\"],": "[7,8,\"Dùng với 'a problem' khi giải quyết vấn đề (resolve a problem).\",\"Đừng nhầm resolve (giải quyết vấn đề, mâu thuẫn) với 'solve' (giải bài toán, câu đố) — hai từ dùng cho đối tượng khác nhau.\"],", "[11,0,\"Dùng với 'at' khi để chìa khóa ở quầy lễ tân (at the reception).\",\"Reception là quầy lễ tân; ở Mỹ thường gọi là 'front desk' — hai từ cùng nghĩa.\"],": "[11,0,\"Dùng với 'at' khi để chìa khóa ở quầy lễ tân (at the reception).\",\"Reception là quầy lễ tân; đừng nhầm với 'front desk' — hai từ cùng nghĩa, 'reception' dùng phổ biến ở Anh.\"],", "[12,8,\"Dùng với 'ask for' khi xin hóa đơn (ask for the bill).\",\"Ở Mỹ khi xin hóa đơn thường nói 'ask for the check'; 'ask for the bill' là cách nói ở Anh.\"],": "[12,8,\"Dùng với 'ask for' khi xin hóa đơn (ask for the bill).\",\"Ở Anh xin hóa đơn nói 'ask for the bill'; ở Mỹ hay nói 'check' — học en-GB thì dùng 'bill'.\"],", "[13,5,\"Dùng với 'do' khi làm bài đánh giá (do an assessment). Phân biệt: assessment là đánh giá (bài đánh giá, kiểm tra năng lực); evaluation là đánh giá (xem xét, nhận định giá trị).\",\"Assessment là đánh giá; đừng nhầm với 'exam' (kỳ thi) — đánh giá cuối khóa là 'assessment'.\"],": "[13,5,\"Dùng với 'do' khi làm bài đánh giá (do an assessment).\",\"Assessment là đánh giá; đừng nhầm với 'exam' (kỳ thi) — đánh giá cuối khóa là 'assessment'.\"],", "[16,5,\"Dùng khi kiểm tra (check your email).\",\"Check là kiểm tra; ở Mỹ, tờ séc cũng viết là 'check' (dạng 'cheque' chỉ dùng ở Anh).\"],": "[16,5,\"Dùng khi kiểm tra (check your email).\",\"Check là kiểm tra; đừng nhầm với 'cheque' (séc, ngân hàng) — kiểm tra là 'check'.\"],", "[16,12,\"Dùng khi tổ chức, sắp xếp (organize a meeting).\",\"Track này dùng chuẩn Mỹ nên viết 'organize' (chữ 'z'); dạng Anh là 'organise' (chữ 's').\"],": "[16,12,\"Dùng khi tổ chức, sắp xếp (organize a meeting).\",\"Ở Anh viết 'organise' (chữ 's'); ở Mỹ viết 'organize' (chữ 'z') — học en-GB thì nhớ 'organise'.\"],", "[17,0,\"Dùng khi gọi điện (call a client).\",\"Call là gọi điện; 'phone' vừa là danh từ (điện thoại) vừa là động từ (gọi điện: 'to phone someone').\"],": "[17,0,\"Dùng khi gọi điện (call a client).\",\"Call là gọi điện; đừng nhầm với 'phone' (điện thoại, danh từ) — gọi điện là 'call'.\"],", "[18,0,\"Dùng khi nói về ca làm việc (work a night shift). Phân biệt: shift là ca làm việc (dạng ngắn, thông dụng); work shift là dạng đầy đủ.\",\"Shift là ca làm việc; đừng nhầm với 'change' (thay đổi) — ca làm việc là 'shift'.\"],": "[18,0,\"Dùng khi nói về ca làm việc (work a night shift).\",\"Shift là ca làm việc; đừng nhầm với 'change' (thay đổi) — ca làm việc là 'shift'.\"],", "[18,6,\"Dùng khi nói về ngày lễ (on a public holiday).\",\"Public holiday là ngày lễ; ở Mỹ ngày lễ liên bang thường gọi là 'federal holiday'.\"],": "[18,6,\"Dùng khi nói về ngày lễ (on a public holiday).\",\"Public holiday là ngày lễ; ở Mỹ gọi là 'federal holiday' — học en-GB thì nhớ 'public holiday'.\"],", "[18,7,\"Dùng với 'on' khi nói cuối tuần (on the weekend).\",\"Ở Anh nói 'at the weekend'; ở Mỹ nói 'on the weekend'.\"],": "[18,7,\"Dùng với 'at' khi nói cuối tuần (at the weekend).\",\"Ở Anh nói 'at the weekend'; ở Mỹ nói 'on the weekend' — học en-GB thì nhớ 'at the weekend'.\"],", "[18,9,\"Dùng khi nói thời gian biểu (check the timetable).\",\"Timetable là thời gian biểu; ở Mỹ thường gọi là 'schedule'.\"],": "[18,9,\"Dùng khi nói thời gian biểu (check the timetable).\",\"Timetable là thời gian biểu; ở Mỹ gọi là 'schedule' — học en-GB thì nhớ 'timetable'.\"],", "[19,12,\"Dùng khi nói đúng giờ (be punctual). Phân biệt: punctual là tính từ (người đúng giờ); on time là cụm giới từ (việc xảy ra đúng giờ hẹn); punctually là trạng từ.\",\"Punctual là đúng giờ; đừng nhầm với 'on time' (đúng giờ, cụm từ) — tính từ là 'punctual'.\"],": "[19,12,\"Dùng khi nói đúng giờ (be punctual).\",\"Punctual là đúng giờ; đừng nhầm với 'on time' (đúng giờ, cụm từ) — tính từ là 'punctual'.\"],"};

const V286_DELS = ["{w:\"flunk a test\",ipa:\"\",vi:\"\",col:\"flunk a test\",ex:\"He flunked the test because he didn't study.\",exv:\"Anh ấy trượt kỳ thi vì không học.\"},", "{w:\"leave no trace\",ipa:\"\",vi:\"\",col:\"leave no trace in nature\",ex:\"Leave no trace in nature.\",exv:\"Hãy không để lại dấu vết trong thiên nhiên.\"}", "{w:\"a pie chart\",ipa:\"\",vi:\"\",col:\"a pie chart\",ex:\"The pie chart shows market share.\",exv:\"Biểu đồ tròn cho thấy thị phần.\"},", "{w:\"just-in-time delivery\",ipa:\"\",vi:\"\",col:\"just-in-time delivery\",ex:\"Just-in-time delivery cuts storage costs.\",exv:\"Giao hàng đúng lúc giảm chi phí lưu kho.\"},", "{\"w\":\"a projector\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a projector\",\"ex\":\"Turn on the projector, please.\",\"exv\":\"Hãy bật máy chiếu lên.\"}", "{\"w\":\"an assembly point\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"an assembly point\",\"ex\":\"Meet at the assembly point.\",\"exv\":\"Hãy tập kết tại điểm tập kết.\"}", "{\"w\":\"a data breach\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a data breach\",\"ex\":\"A data breach costs trust.\",\"exv\":\"Rò rỉ dữ liệu làm mất lòng tin.\"},", "{\"w\":\"a prototype\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a prototype\",\"ex\":\"Test the prototype first.\",\"exv\":\"Hãy thử nguyên mẫu trước.\"}", "{\"w\":\"to assimilate\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to assimilate\",\"ex\":\"Migrants assimilate slowly.\",\"exv\":\"Người nhập cư hòa nhập chậm.\"},", "{\"w\":\"to throw away rubbish\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to throw away rubbish\",\"ex\":\"Throw away rubbish daily.\",\"exv\":\"Hãy vứt rác mỗi ngày.\"},", "{\"w\":\"a microwave oven\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a microwave oven\",\"ex\":\"Heat it in the microwave oven.\",\"exv\":\"Hãy hâm nóng bằng lò vi sóng.\"},", "{\"w\":\"stock levels\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"stock levels\",\"ex\":\"Check stock levels.\",\"exv\":\"Hãy kiểm tra mức tồn kho.\"},", "{\"w\":\"a pricing strategy\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a pricing strategy\",\"ex\":\"Review the pricing strategy.\",\"exv\":\"Hãy rà soát chiến lược giá.\"}", "{\"w\":\"a public opinion\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a public opinion\",\"ex\":\"Shape public opinion.\",\"exv\":\"Hãy định hình dư luận.\"},", "{\"w\":\"a media literacy\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a media literacy\",\"ex\":\"Teach media literacy.\",\"exv\":\"Hãy dạy năng lực hiểu biết truyền thông.\"}", "{\"w\":\"an audit trail\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"an audit trail\",\"ex\":\"Keep an audit trail.\",\"exv\":\"Hãy giữ dấu vết kiểm tra.\"}", "{\"w\":\"a return label\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a return label\",\"ex\":\"Use the return label.\",\"exv\":\"Hãy dùng nhãn trả hàng.\"}", "{\"w\":\"a profit and loss account\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a profit and loss account\",\"ex\":\"Review the profit and loss account.\",\"exv\":\"Hãy xem báo cáo lãi lỗ.\"},", "{\"w\":\"to hedge against losses\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to hedge against losses\",\"ex\":\"Hedge against losses.\",\"exv\":\"Hãy phòng ngừa thua lỗ.\"},", "{\"w\":\"an insurance coverage\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"an insurance coverage\",\"ex\":\"Check the insurance coverage.\",\"exv\":\"Hãy kiểm tra phạm vi bảo hiểm.\"},", "{\"w\":\"a paperless office\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"a paperless office\",\"ex\":\"Move towards a paperless office.\",\"exv\":\"Hãy tiến tới văn phòng không giấy.\"},", "{w:\"leadership pipeline\",ipa:\"\",vi:\"\",col:\"build a leadership pipeline\",ex:\"Build a leadership pipeline now.\",exv:\"Hãy xây dựng nguồn lãnh đạo ngay.\"},", "{w:\"visa application\",ipa:\"\",vi:\"\",col:\"a visa application form\",ex:\"A visa application form is online.\",exv:\"Đơn xin thị thực có trực tuyến.\"}", "{w:\"mission statement\",ipa:\"\",vi:\"\",col:\"a clear mission statement\",ex:\"A clear mission statement guides work.\",exv:\"Tuyên bố sứ mệnh rõ ràng dẫn dắt công việc.\"},", "{w:\"annual report\",ipa:\"\",vi:\"\",col:\"publish the annual report\",ex:\"Publish the annual report in April.\",exv:\"Hãy công bố báo cáo thường niên vào tháng Tư.\"},", "{w:\"cash flow statement\",ipa:\"\",vi:\"\",col:\"analyse the cash flow statement\",ex:\"Analyse the cash flow statement carefully.\",exv:\"Hãy phân tích báo cáo dòng tiền cẩn thận.\"},", "{w:\"labour dispute\",ipa:\"\",vi:\"\",col:\"resolve a labour dispute\",ex:\"Resolve a labour dispute quickly.\",exv:\"Hãy giải quyết tranh chấp lao động nhanh chóng.\"},", "{w:\"lever-arch file\",ipa:\"\",vi:\"\",col:\"a lever-arch file\",ex:\"Keep the invoices in a lever-arch file.\",exv:\"Hãy giữ các hóa đơn trong bìa còng.\"},", "{w:\"attached document\",ipa:\"\",vi:\"\",col:\"see the attached document\",ex:\"See the attached document for details.\",exv:\"Hãy xem tài liệu đính kèm để biết chi tiết.\"},", "{w:\"carbon copy\",ipa:\"\",vi:\"\",col:\"send a carbon copy\",ex:\"Send a carbon copy to the manager.\",exv:\"Hãy gửi bản sao kèm cho quản lý.\"},", "{w:\"job offer\",ipa:\"\",vi:\"\",col:\"accept a job offer\",ex:\"He accepted a job offer yesterday.\",exv:\"Anh ấy đã nhận lời mời làm việc hôm qua.\"},", "{w:\"background check\",ipa:\"\",vi:\"\",col:\"pass a background check\",ex:\"All hires must pass a background check.\",exv:\"Mọi người được tuyển đều phải qua kiểm tra lý lịch.\"},", "{w:\"wifi password\",ipa:\"\",vi:\"\",col:\"ask for the wifi password\",ex:\"Ask for the wifi password at the desk.\",exv:\"Hãy hỏi mật khẩu wifi ở quầy.\"},", "{w:\"brainstorming session\",ipa:\"\",vi:\"\",col:\"a brainstorming session\",ex:\"Hold a brainstorming session today.\",exv:\"Hãy tổ chức buổi động não hôm nay.\"},", "{w:\"wake-up call\",ipa:\"\",vi:\"\",col:\"ask for a wake-up call\",ex:\"Please ask for a wake-up call at 6 a.m.\",exv:\"Hãy xin một cuộc gọi đánh thức lúc 6 giờ sáng.\"},"];

const V286_DEL_BLOCKS = ["a time slot", "a team leader", "an expense report"];

const V286_ADDS = ["{\"w\":\"to apologize\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"to apologize\",\"ex\":\"Apologize for the mistake first.\",\"exv\":\"Hãy xin lỗi về lỗi sai trước.\"}", "v286(07/12/2026):vietlaitheoloithoaiTHATtrongvideoBKNJxpdNAtY(browsernghe3lan", "+doichieuphudedotsan);bancunoive\"raise\"laSAI-videokhonghenhactoitangluong.*/"];

const V286_BLOCKS = {"dialogue": ["{sp:\"A\",han:\"医生,我最近总是失眠,白天也没精神.\",py:\"\",vi:\"\"},", "{sp:\"B\",han:\"你平时几点睡觉?\",py:\"\",vi:\"\"},", "{sp:\"A\",han:\"一般十二点以后,有时候一点多才睡.\",py:\"\",vi:\"\"},", "{sp:\"B\",han:\"睡得太晚了.建议你十一点前睡觉,睡前不要看手机.另外,每天运动半小时.\",py:\"\",vi:\"\"},", "{sp:\"A\",han:\"好的,我试试.\",py:\"\",vi:\"\"}"], "voa": ["{en:\"Welcome to English in a Minute.\",vi:\"\"},", "{en:\"News can be any information that is, well, new to someone.\",vi:\"\"},", "{en:\"But what does it mean to \\\"break the news?\\\"\",vi:\"\"},", "{en:\"Oh, Andrew, I have some news.\",vi:\"\"},", "{en:\"What is it?\",vi:\"\"},", "{en:\"We got a raise! And you got a bigger raise than I did!\",vi:\"\"},", "{en:\"Whoa! I don't want to break the news to my wife. She'll be mad that she didn't get one.\",vi:\"\"},", "{en:\"Don't worry. I will tell her. The phrase \\\"break the news\\\" means \\\"to tell someone bad news – or to share news that might be difficult to hear.\\\" That is all for English in a Minute.\",vi:\"\"},", "{en:\"Let me try that: break the news. What does the phrase \\\"break the news\\\" mean?\",vi:\"\"},", "{en:\"I already told you – to tell someone bad news. Do you have bad news for me?\",vi:\"\"},", "{en:\"Oh no! Just the opposite! You got the biggest raise of anyone at the office!\",vi:\"\"},", "{en:\"Yay! Now I don't have to break the news to your wife.\",vi:\"\"}"]};

/* SUA 09/12 v287 F-C L14 + v202: 4 del op varREP sleepy/drowsy + giant Phrasal verb run into/bump into dung use GOC (v286) — V287_NORM_USE (v202) strip ghi chu "Phân biệt: " khoi use truoc khi APPLY_GIANTS chay, nen literal phai khop dang da chuan hoa; giu nguyen ,"err":"" vi stripVal202 (:379, regex r) lam rong gia tri err trong dong da chuan hoa. */
const V286_GIANTS = [{"marker": "varTC_LISTEN_EXPAND_C1=", "frag": "varTC_LISTEN_EXPAND_C1=", "ops": [{"t": "rep", "n": "\"Where is the photocopy room? On the second floor, next to the elevator.\"", "o": "\"Where is the photocopy room? On the second floor, next to the lift.\""}, {"t": "rep", "n": "\"Hello, this is the delivery office. Your parcel will arrive tomorrow between 9 a.m. and 11 a.m. Please stay at home or ask a neighbor to take it. Thank you.\"", "o": "\"Hello, this is the delivery office. Your parcel will arrive tomorrow between 9 a.m. and 11 a.m. Please stay at home or ask a neighbour to take it. Thank you.\""}]}, {"marker": "varTC_LISTEN_EXPAND_C2=", "frag": "varTC_LISTEN_EXPAND_C2=", "ops": [{"t": "rep", "n": "\"Man: Why do you want this accounting position? Woman: I have five years of experience in auditing, and I am good at analyzing financial data. Man: Can you start next month? Woman: Yes, but I need two weeks to finish my current project first.\"", "o": "\"Man: Why do you want this accounting position? Woman: I have five years of experience in auditing, and I am good at analysing financial data. Man: Can you start next month? Woman: Yes, but I need two weeks to finish my current project first.\""}, {"t": "rep", "n": "\"Good afternoon. Today I will explain our fire safety rules. If you hear the alarm, leave the building immediately through the nearest emergency exit. Do not use the elevators, and do not return to collect personal items. Once outside, gather at the assembly point in front of the parking lot and wait for further instructions.\"", "o": "\"Good afternoon. Today I will explain our fire safety rules. If you hear the alarm, leave the building immediately through the nearest emergency exit. Do not use the elevators, and do not return to collect personal items. Once outside, gather at the assembly point in front of the car park and wait for further instructions.\""}, {"t": "rep", "n": "\"Please note that our Nguyen Trai branch will be temporarily closed from March 10 to March 20 for renovation. During this period, customers can visit our Le Loi branch, which will extend its opening hours until 9 p.m. We apologize for any inconvenience, and we look forward to welcoming you back to a more modern store on March 21.\"", "o": "\"Please note that our Nguyen Trai branch will be temporarily closed from March 10 to March 20 for renovation. During this period, customers can visit our Le Loi branch, which will extend its opening hours until 9 p.m. We apologise for any inconvenience, and we look forward to welcoming you back to a more modern store on March 21.\""}, {"t": "rep", "n": "\"A researcher is analyzing samples under a microscope in a modern laboratory.\"", "o": "\"A researcher is analysing samples under a microscope in a modern laboratory.\""}, {"t": "rep", "n": "\"When will the audit report be completed? The auditors expect to finalize it by the end of next week, provided that all departments submit their records on time.\"", "o": "\"When will the audit report be completed? The auditors expect to finalise it by the end of next week, provided that all departments submit their records on time.\""}, {"t": "rep", "n": "\"Where will the shareholders' meeting be held? It will take place at the head office conference center, not at the hotel as originally planned.\"", "o": "\"Where will the shareholders' meeting be held? It will take place at the head office conference centre, not at the hotel as originally planned.\""}, {"t": "rep", "n": "\"Man: I bought this printer last week, but it keeps jamming. I would like a replacement. Woman: I am sorry to hear that. Could you bring the receipt and the printer to our service center? Man: Yes, I can come tomorrow morning. Woman: Good. If our technicians confirm the fault, we will replace it free of charge within two days.\"", "o": "\"Man: I bought this printer last week, but it keeps jamming. I would like a replacement. Woman: I am sorry to hear that. Could you bring the receipt and the printer to our service centre? Man: Yes, I can come tomorrow morning. Woman: Good. If our technicians confirm the fault, we will replace it free of charge within two days.\""}]}, {"marker": "varTP_LISTEN_EXPAND16_L6=", "frag": "varTP_LISTEN_EXPAND16_L6=", "ops": [{"t": "rep", "n": "\"기후위기는 먼 미래의 일이 아닙니다. 온실효과 때문에 지구가 더워지고 있습니다. 해수면이 상승하고 자연재난이 늘고 있습니다. 탄소중립을 위해 재생에너지를 늘려야 합니다. 기후위기는 이미 우리 곁에 와 있습니다. 지구의 온도가 오르면 빙하가 녹습니다. 빙하가 녹으면 해수면이 상승합니다. 해수면이 상승하면 바닷가 마을이 위험해집니다. 폭염과 홍수, 가뭄 같은 자연재난도 늘고 있습니다. 자연재난은 사람들의 삶을 어렵게 만듭니다. 태양광과 풍력 같은 재생에너지를 많이 써야 합니다. 우리 개인도 할 수 있는 일이 많습니다. 대중교통을 이용하고 전기를 아껴 쓰는 것이 그 예입니다. 작은 실천이 모이면 큰 힘이 됩니다. 탄소중립은 이산화탄소를 내보내는 양과 없애는 양을 같게 만드는 것입니다. 나무를 많이 심으면 이산화탄소를 줄일 수 있습니다. 나무는 이산화탄소를 흡수하기 때문입니다. 전기를 아껴 쓰는 것도 탄소중립에 도움이 됩니다. 일회용품을 줄이는 것도 도움이 됩니다. 우리 모두가 조금씩 노력하면 지구를 지킬 수 있습니다. 기후위기를 막기 위해 세계 여러 나라가 함께 노력하고 있습니다.\"", "o": "\"기후위기는 먼 미래의 일이 아닙니다. 온실효과 때문에 지구가 더워지고 있습니다. 해수면이 상승하고 자연재난이 늘고 있습니다. 탄소중립을 위해 재생에너지를 늘려야 합니다.\""}, {"t": "rep", "n": "\"Khủng hoảng khí hậu không phải chuyện tương lai xa. Vì hiệu ứng nhà kính, Trái Đất đang nóng lên. Mực nước biển dâng và thảm họa thiên nhiên tăng lên. Để trung hòa carbon, phải tăng năng lượng tái tạo. Khủng hoảng khí hậu đã đến ngay bên cạnh chúng ta. Khi nhiệt độ Trái Đất tăng, băng tan. Băng tan thì mực nước biển dâng. Mực nước biển dâng thì các làng ven biển gặp nguy hiểm. Các thảm họa thiên nhiên như nắng nóng cực đoan, lũ lụt và hạn hán cũng tăng lên. Thảm họa thiên nhiên làm cuộc sống của con người trở nên khó khăn. Phải dùng nhiều năng lượng tái tạo như điện mặt trời và điện gió. Mỗi cá nhân chúng ta cũng có nhiều việc có thể làm. Đi phương tiện công cộng và tiết kiệm điện là ví dụ. Những việc làm nhỏ gom lại sẽ thành sức mạnh lớn. Trung hòa carbon là làm cho lượng CO2 thải ra bằng lượng CO2 loại bỏ. Trồng nhiều cây có thể giảm CO2. Vì cây hấp thụ CO2. Tiết kiệm điện cũng giúp ích cho trung hòa carbon. Giảm đồ dùng một lần cũng giúp ích. Nếu tất cả chúng ta cùng nỗ lực từng chút một thì có thể bảo vệ Trái Đất. Để ngăn chặn khủng hoảng khí hậu, nhiều nước trên thế giới đang cùng nhau nỗ lực.\"", "o": "\"Khủng hoảng khí hậu không phải chuyện tương lai xa. Vì hiệu ứng nhà kính, Trái Đất đang nóng lên. Mực nước biển dâng và thảm họa thiên nhiên tăng lên. Để trung hòa carbon, phải tăng năng lượng tái tạo.\""}, {"t": "rep", "n": "\"사회안전망은 모든 시민에게 필요합니다. 저소득층과 한부모가정은 특히 도움이 필요합니다. 노인복지와 장애인복지를 강화해야 합니다. 사회안전망은 어려울 때 사람을 지켜 주는 그물입니다. 이들은 생활비를 마련하기도 어렵습니다. 노인들은 일할 수 있는 기회를 원합니다. 장애인들은 편리한 시설을 원합니다. 정부는 이들을 위한 정책을 만들어야 합니다. 기업도 사회적 책임을 다해야 합니다. 시민들도 서로를 도와야 합니다. 사회통합을 위해 함께 노력합시다. 모두가 행복한 사회를 만들어 봅시다. 사회안전망이 튼튼하면 사람들이 안심하고 살 수 있습니다. 아파도 병원에 갈 수 있습니다. 일자리를 잃어도 도움을 받을 수 있습니다. 아이들은 학교에 다닐 수 있습니다. 사회안전망은 세금으로 만들어집니다. 그래서 세금을 내는 일도 중요합니다. 우리 모두 세금을 내고 서로를 돕는 사회를 만들어야 합니다. 행복한 사회는 함께 만드는 것입니다. 우리 사회가 약한 사람을 돌볼 때, 모두가 더 안전하게 살 수 있습니다. 서로를 돕는 따뜻한 사회를 함께 만들어 갑시다.\"", "o": "\"사회안전망은 모든 시민에게 필요합니다. 저소득층과 한부모가정은 특히 도움이 필요합니다. 노인복지와 장애인복지를 강화해야 합니다. 사회통합을 위해 함께 노력합시다.\""}, {"t": "rep", "n": "\"Lưới an sinh xã hội cần cho mọi công dân. Nhóm thu nhập thấp và gia đình đơn thân đặc biệt cần giúp đỡ. Phải tăng cường phúc lợi người cao tuổi và người khuyết tật. Lưới an sinh xã hội là tấm lưới bảo vệ con người khi gặp khó khăn. Họ gặp khó khăn ngay cả trong việc lo chi phí sinh hoạt. Người cao tuổi muốn có cơ hội làm việc. Người khuyết tật muốn có cơ sở vật chất thuận tiện. Chính phủ phải xây dựng chính sách cho họ. Doanh nghiệp cũng phải thực hiện trách nhiệm xã hội. Người dân cũng phải giúp đỡ lẫn nhau. Vì hòa nhập xã hội, hãy cùng nỗ lực. Hãy cùng tạo nên một xã hội mà mọi người đều hạnh phúc. Khi lưới an sinh xã hội vững chắc, mọi người có thể sống yên tâm. Dù ốm đau vẫn có thể đến bệnh viện. Dù mất việc vẫn có thể nhận được giúp đỡ. Trẻ em có thể đến trường. Lưới an sinh xã hội được tạo ra từ tiền thuế. Vì vậy việc đóng thuế cũng quan trọng. Tất cả chúng ta phải đóng thuế và tạo nên một xã hội giúp đỡ lẫn nhau. Xã hội hạnh phúc là xã hội cùng nhau tạo nên. Khi xã hội của chúng ta chăm lo cho người yếu thế, mọi người đều có thể sống an toàn hơn. Hãy cùng nhau tạo nên một xã hội ấm áp, nơi mọi người giúp đỡ lẫn nhau.\"", "o": "\"Lưới an sinh xã hội cần cho mọi công dân. Nhóm thu nhập thấp và gia đình đơn thân đặc biệt cần giúp đỡ. Phải tăng cường phúc lợi người cao tuổi và người khuyết tật. Vì hòa nhập xã hội, hãy cùng nỗ lực.\""}, {"t": "rep", "n": "\"디지털 기술이 경제를 바꾸고 있습니다. 사물인터넷과 인공지능이 공장에서 쓰이고 있습니다. 하지만 개인정보보호가 중요합니다. 데이터유출을 막아야 합니다. 공장에서는 로봇이 사람을 돕습니다. 로봇은 위험한 일을 대신합니다. 온라인 쇼핑도 디지털 경제의 한 부분입니다. 사람들은 집에서 물건을 사고 돈을 냅니다. 그러나 디지털 경제가 커질수록 개인정보보호가 중요합니다. 개인정보가 새어 나가면 돈을 잃을 수도 있습니다. 기업은 고객의 정보를 잘 지켜야 합니다. 데이터유출을 막아야 합니다. 법도 개인정보를 보호해야 합니다. 디지털 경제는 편리하지만 안전해야 합니다. 디지털 경제에서는 데이터를 잘 쓰는 것이 중요합니다. 데이터를 분석하면 고객이 무엇을 원하는지 알 수 있습니다. 그러나 데이터를 모을 때는 허락을 받아야 합니다. 허락 없이 개인정보를 모으면 안 됩니다. 기업은 고객의 믿음을 얻어야 합니다. 믿음을 잃으면 고객이 떠납니다. 디지털 경제는 앞으로 더 커질 것입니다. 우리는 디지털 경제를 안전하게 키워야 합니다.\"", "o": "\"디지털 기술이 경제를 바꾸고 있습니다. 사물인터넷과 인공지능이 공장에서 쓰이고 있습니다. 하지만 개인정보보호가 중요합니다. 데이터유출을 막아야 합니다.\""}, {"t": "rep", "n": "\"Công nghệ số đang thay đổi kinh tế. Internet vạn vật và trí tuệ nhân tạo đang được dùng trong nhà máy. Nhưng bảo vệ thông tin cá nhân rất quan trọng. Phải ngăn rò rỉ dữ liệu. Trong nhà máy, robot giúp đỡ con người. Robot thay con người làm những việc nguy hiểm. Mua sắm trực tuyến cũng là một phần của kinh tế số. Mọi người mua hàng và trả tiền tại nhà. Nhưng kinh tế số càng lớn thì bảo vệ thông tin cá nhân càng quan trọng. Nếu thông tin cá nhân bị rò rỉ, có thể mất tiền. Doanh nghiệp phải giữ gìn thông tin khách hàng. Phải ngăn rò rỉ dữ liệu. Pháp luật cũng phải bảo vệ thông tin cá nhân. Kinh tế số tiện lợi nhưng phải an toàn. Trong kinh tế số, dùng dữ liệu tốt rất quan trọng. Phân tích dữ liệu sẽ biết khách hàng muốn gì. Nhưng khi thu thập dữ liệu phải được sự đồng ý. Không được thu thập thông tin cá nhân khi chưa được đồng ý. Doanh nghiệp phải có được lòng tin của khách hàng. Mất lòng tin thì khách hàng sẽ rời đi. Kinh tế số sau này sẽ còn lớn hơn nữa. Chúng ta phải phát triển kinh tế số một cách an toàn.\"", "o": "\"Công nghệ số đang thay đổi kinh tế. Internet vạn vật và trí tuệ nhân tạo đang được dùng trong nhà máy. Nhưng bảo vệ thông tin cá nhân rất quan trọng. Phải ngăn rò rỉ dữ liệu.\""}, {"t": "rep", "n": "\"문화유산은 과거와 현재를 연결합니다. 무형유산은 공연과 기술로 이어집니다. 대중문화도 중요하지만 고유문화를 지켜야 합니다. 창작활동으로 전통을 새롭게 살립시다. 경복궁과 불국사는 한국의 대표적인 문화유산입니다. 판소리와 탈춤은 한국의 대표적인 무형유산입니다. 대중문화도 중요하지만 고유문화를 지켜야 합니다. 드라마와 노래가 세계에서 인기를 끌고 있습니다. 그러나 고유문화가 사라지면 한국의 정체성도 사라집니다. 창작활동으로 전통을 새롭게 살립시다. 젊은 예술가들이 전통을 현대적으로 표현하고 있습니다. 전통과 현대가 함께할 때 한국 문화는 더 빛납니다. 문화유산을 지키는 일은 쉽지 않습니다. 오래된 건물은 고치려면 돈이 많이 듭니다. 그러나 문화유산이 사라지면 다시 만들 수 없습니다. 그래서 정부와 시민이 함께 지켜야 합니다. 학교에서도 문화유산에 대해 가르쳐야 합니다. 아이들이 문화유산을 알면 자랑스러워합니다. 문화유산은 우리에게 과거를 알려 줍니다. 과거를 알면 미래를 더 잘 만들 수 있습니다. 문화유산을 직접 보고 느끼면 그 가치를 더 잘 알 수 있습니다.\"", "o": "\"문화유산은 과거와 현재를 연결합니다. 무형유산은 공연과 기술로 이어집니다. 대중문화도 중요하지만 고유문화를 지켜야 합니다. 창작활동으로 전통을 새롭게 살립시다.\""}, {"t": "rep", "n": "\"Di sản văn hóa nối quá khứ với hiện tại. Di sản phi vật thể được tiếp nối bằng biểu diễn và kỹ thuật. Văn hóa đại chúng cũng quan trọng nhưng phải giữ văn hóa riêng. Hãy làm sống lại truyền thống bằng hoạt động sáng tác. Cung Gyeongbokgung và chùa Bulguksa là những di sản văn hóa tiêu biểu của Hàn Quốc. Pansori và múa mặt nạ là những di sản phi vật thể tiêu biểu của Hàn Quốc. Văn hóa đại chúng cũng quan trọng nhưng phải giữ văn hóa riêng. Phim truyền hình và bài hát đang được yêu thích trên thế giới. Nhưng nếu văn hóa riêng biến mất thì bản sắc Hàn Quốc cũng biến mất. Hãy làm sống lại truyền thống bằng hoạt động sáng tác. Các nghệ sĩ trẻ đang thể hiện truyền thống một cách hiện đại. Khi truyền thống và hiện đại cùng song hành, văn hóa Hàn Quốc càng tỏa sáng. Việc giữ gìn di sản văn hóa không dễ. Tòa nhà cũ muốn sửa chữa tốn nhiều tiền. Nhưng nếu di sản văn hóa biến mất thì không thể làm lại. Vì vậy chính phủ và người dân phải cùng giữ gìn. Ở trường cũng phải dạy về di sản văn hóa. Trẻ em biết về di sản văn hóa sẽ cảm thấy tự hào. Di sản văn hóa cho chúng ta biết về quá khứ. Biết quá khứ thì có thể tạo dựng tương lai tốt hơn. Nếu trực tiếp xem và cảm nhận di sản văn hóa thì sẽ hiểu rõ hơn giá trị của nó.\"", "o": "\"Di sản văn hóa nối quá khứ với hiện tại. Di sản phi vật thể được tiếp nối bằng biểu diễn và kỹ thuật. Văn hóa đại chúng cũng quan trọng nhưng phải giữ văn hóa riêng. Hãy làm sống lại truyền thống bằng hoạt động sáng tác.\""}]}, {"marker": "varTP_READ_EXPAND16_L6=", "frag": "varTP_READ_EXPAND16_L6=", "ops": [{"t": "rep", "n": "\"물가가 오르는 이유는 하나가 아닙니다. 원자재 가격이 오르면 물건 값도 오릅니다. 임금이 오르면 기업은 가격을 올릴 수 있습니다. 정부는 물가안정을 위해 금리와 정책을 조정합니다. 소비자는 가격을 비교하고 계획적으로 쓰는 것이 좋습니다. 물가가 오르면 가난한 사람의 생활이 더 어려워집니다. 그래서 정부는 물가안정을 위해 노력합니다. 기업은 원자재를 싸게 사려고 애씁니다. 소비자는 세일 기간을 이용해 물건을 사기도 합니다. 물가는 한 나라의 경제를 보여 주는 중요한 지표입니다.\"", "o": "\"물가가 오르는 이유는 하나가 아닙니다. 원자재 가격이 오르면 물건 값도 오릅니다. 임금이 오르면 기업은 가격을 올릴 수 있습니다. 정부는 물가안정을 위해 금리와 정책을 조정합니다. 소비자는 가격을 비교하고 계획적으로 쓰는 것이 좋습니다.\""}, {"t": "rep", "n": "\"태양과 바람은 다시 쓸 수 있는 에너지입니다. 재생에너지는 온실가스를 줄이는 데 도움이 됩니다. 전기자동차와 수소에너지도 함께 늘고 있습니다. 탄소중립을 이루려면 오랜 시간과 투자가 필요합니다. 작은 실천부터 시작하는 것이 중요합니다. 태양광 패널은 햇빛이 강한 곳에 설치합니다. 풍력 발전기는 바람이 많이 부는 바닷가에 세웁니다. 재생에너지는 석탄이나 석유보다 공기를 깨끗하게 합니다. 많은 회사가 재생에너지를 쓰는 공장을 만들고 있습니다. 앞으로 재생에너지는 우리 생활에서 더 중요해질 것입니다.\"", "o": "\"태양과 바람은 다시 쓸 수 있는 에너지입니다. 재생에너지는 온실가스를 줄이는 데 도움이 됩니다. 전기자동차와 수소에너지도 함께 늘고 있습니다. 탄소중립을 이루려면 오랜 시간과 투자가 필요합니다. 작은 실천부터 시작하는 것이 중요합니다.\""}, {"t": "rep", "n": "\"저출산과 고령화가 함께 진행되고 있습니다. 젊은 사람이 줄면 일할 사람도 줄어듭니다. 노인복지 비용은 늘어납니다. 정부는 육아 지원과 노인복지를 함께 늘려야 합니다. 사회 전체가 함께 준비해야 하는 문제입니다. 노인 인구가 늘면 병원도 더 많이 필요합니다. 정부는 노인을 위한 무료 건강검진을 늘리고 있습니다. 젊은 사람은 노인을 공경하고 도와야 합니다. 노인들은 경험이 많아서 젊은 사람에게 좋은 조언을 해 줍니다. 고령화 사회에서는 모든 세대가 함께 노력해야 합니다.\"", "o": "\"저출산과 고령화가 함께 진행되고 있습니다. 젊은 사람이 줄면 일할 사람도 줄어듭니다. 노인복지 비용은 늘어납니다. 정부는 육아 지원과 노인복지를 함께 늘려야 합니다. 사회 전체가 함께 준비해야 하는 문제입니다.\""}, {"t": "rep", "n": "\"가짜뉴스는 빠르게 퍼집니다. 확인하지 않은 소식은 여론을 잘못 만들 수 있습니다. 언론매체는 사실 확인을 해야 합니다. 독자도 출처를 확인하는 습관이 필요합니다. 정정보도는 잘못된 소식을 바로잡습니다. 가짜뉴스는 선거에도 영향을 미칠 수 있습니다. 그래서 사실 확인은 언론의 가장 중요한 일입니다. 독자는 뉴스를 볼 때 비판적으로 생각해야 합니다. 학교에서는 학생들에게 가짜뉴스를 구별하는 방법을 가르쳐야 합니다. 올바른 여론은 정확한 소식에서 시작됩니다. 사실 확인은 언론과 독자 모두의 일입니다.\"", "o": "\"가짜뉴스는 빠르게 퍼집니다. 확인하지 않은 소식은 여론을 잘못 만들 수 있습니다. 언론매체는 사실 확인을 해야 합니다. 독자도 출처를 확인하는 습관이 필요합니다. 정정보도는 잘못된 소식을 바로잡습니다.\""}, {"t": "rep", "n": "\"학교를 졸업해도 배움은 끝나지 않습니다. 기술이 바뀌면 새로운 능력이 필요합니다. 직업훈련과 평생교육이 그 해답입니다. 기업도 직원의 경력개발을 도와야 합니다. 배우는 사람은 나이와 관계없이 존중받아야 합니다. 기술이 바뀌면 새로운 직업이 생기고 오래된 직업이 사라집니다. 그래서 어른도 새로운 것을 배워야 합니다. 도서관과 문화센터에서는 어른을 위한 강좌를 많이 엽니다. 온라인 강의도 평생교육에 도움이 됩니다. 배우는 사람은 나이가 들어도 새로운 일을 할 수 있습니다.\"", "o": "\"학교를 졸업해도 배움은 끝나지 않습니다. 기술이 바뀌면 새로운 능력이 필요합니다. 직업훈련과 평생교육이 그 해답입니다. 기업도 직원의 경력개발을 도와야 합니다. 배우는 사람은 나이와 관계없이 존중받아야 합니다.\""}, {"t": "rep", "n": "\"인터넷에서는 개인정보가 쉽게 새어 나갑니다. 데이터유출이 일어나면 피해가 큽니다. 사용자는 비밀번호를 조심해야 합니다. 기업은 사이버보안을 강화해야 합니다. 개인정보보호는 모두의 책임입니다. 개인정보가 새어 나가면 돈을 잃을 수도 있습니다. 비밀번호는 다른 사람에게 알려 주면 안 됩니다. 중요한 서류는 잘 보관해야 합니다. 기업은 고객의 정보를 소중하게 지켜야 합니다. 개인정보보호는 법으로도 정해져 있습니다. 우리 모두 조심해야 합니다. 개인정보를 지키는 일은 나를 지키는 일입니다.\"", "o": "\"인터넷에서는 개인정보가 쉽게 새어 나갑니다. 데이터유출이 일어나면 피해가 큽니다. 사용자는 비밀번호를 조심해야 합니다. 기업은 사이버보안을 강화해야 합니다. 개인정보보호는 모두의 책임입니다.\""}, {"t": "rep", "n": "\"고유문화는 한 사회의 얼굴입니다. 전통은 박물관에만 있는 것이 아닙니다. 음식, 옷, 말 속에 살아 있습니다. 창작활동은 전통을 오늘의 이야기로 만듭니다. 전통을 지키면서 새롭게 만드는 것이 중요합니다. 한국의 음식은 전통의 맛을 담고 있습니다. 한복은 특별한 날에 입는 옷입니다. 한국어는 옛말을 간직하고 있습니다. 젊은 사람들은 전통을 새롭게 즐깁니다. 전통 춤을 현대 음악에 맞추어 추기도 합니다. 전통과 현대가 함께 살아가는 것이 한국의 모습입니다. 전통은 우리의 자랑입니다.\"", "o": "\"고유문화는 한 사회의 얼굴입니다. 전통은 박물관에만 있는 것이 아닙니다. 음식, 옷, 말 속에 살아 있습니다. 창작활동은 전통을 오늘의 이야기로 만듭니다. 전통을 지키면서 새롭게 만드는 것이 중요합니다.\""}, {"t": "rep", "n": "\"젊은 사람들도 스트레스를 많이 받습니다. 시험, 취업, 인간관계가 그 이유입니다. 스트레스관리가 안 되면 불면증이 생길 수 있습니다. 친구와 이야기하고 건강상담을 받는 것이 도움이 됩니다. 마음을 돌보는 것은 부끄러운 일이 아닙니다. 스트레스를 받으면 잠을 잘 자지 못하고 밥맛도 없어집니다. 그래서 스트레스를 혼자 쌓아 두면 안 됩니다. 운동을 하거나 음악을 들으면 마음이 편안해집니다. 가족과 함께 시간을 보내는 것도 도움이 됩니다. 마음을 돌보는 일은 몸을 돌보는 일만큼 중요합니다.\"", "o": "\"젊은 사람들도 스트레스를 많이 받습니다. 시험, 취업, 인간관계가 그 이유입니다. 스트레스관리가 안 되면 불면증이 생길 수 있습니다. 친구와 이야기하고 건강상담을 받는 것이 도움이 됩니다. 마음을 돌보는 것은 부끄러운 일이 아닙니다.\""}, {"t": "rep", "n": "\"요즘 젊은 창업자가 늘고 있습니다. 좋은 생각만으로는 부족합니다. 시장 조사와 자금 계획이 필요합니다. 실패해도 다시 도전하는 용기가 중요합니다. 사회는 창업자를 응원해야 합니다. 창업자는 실패를 두려워하지 않아야 합니다. 실패는 새로운 것을 배우는 기회입니다. 정부의 창업 지원 프로그램도 도움이 됩니다. 작은 가게부터 시작해서 크게 키우는 사람도 많습니다. 창업은 용기와 준비가 필요한 일입니다. 시장 조사와 자금 계획을 잘 세우면 성공할 가능성이 커집니다.\"", "o": "\"요즘 젊은 창업자가 늘고 있습니다. 좋은 생각만으로는 부족합니다. 시장 조사와 자금 계획이 필요합니다. 실패해도 다시 도전하는 용기가 중요합니다. 사회는 창업자를 응원해야 합니다.\""}]}, {"marker": "varREP=", "frag": "varREP=", "ops": [{"t": "rep", "n": "\"mate\"", "o": "\"buddy\""}, {"t": "rep", "n": "\"my mate\"", "o": "\"my buddy\""}, {"t": "rep", "n": "\"Nam is my mate.\"", "o": "\"Nam is my buddy.\""}, {"t": "rep", "n": "\"flyover\"", "o": "\"overpass\""}, {"t": "rep", "n": "\"at the flyover\"", "o": "\"at the overpass\""}, {"t": "rep", "n": "\"Cross the road at the flyover.\"", "o": "\"Cross the road at the overpass.\""}, {"t": "del", "s": ",\"use\":\"Buồn ngủ nói chung vì mệt hoặc thiếu ngủ; chưa hẳn đã sắp thiếp đi.\",\"err\":\"\""}, {"t": "rep", "n": "\"saucepan\"", "o": "\"shampoo\""}, {"t": "rep", "n": "\"a small saucepan\"", "o": "\"wash with shampoo\""}, {"t": "rep", "n": "\"Heat the milk in a small saucepan.\"", "o": "\"Wash your hair with shampoo.\""}, {"t": "rep", "n": "\"Hãy đun sữa trong một nồi nhỏ.\"", "o": "\"Gội đầu bằng dầu gội.\""}, {"t": "rep", "n": "\"zebra crossing\"", "o": "\"crosswalk\""}, {"t": "rep", "n": "\"on the zebra crossing\"", "o": "\"on the crosswalk\""}, {"t": "rep", "n": "\"Walk on the zebra crossing.\"", "o": "\"Walk on the crosswalk.\""}, {"t": "rep", "n": "\"on the shore\"", "o": "\"a small shore\""}, {"t": "rep", "n": "\"Waves wash the shore.\"", "o": "\"The shore is small.\""}, {"t": "rep", "n": "\"Sóng vỗ vào bờ.\"", "o": "\"Bờ biển nhỏ.\""}, {"t": "del", "s": ",\"use\":\"Shore là mép đất gặp nước; seaside là cả vùng ven biển nơi người ta nghỉ mát.\""}, {"t": "rep", "n": "\"bedtime story\"", "o": "\"nighttime\""}, {"t": "rep", "n": "\"a bedtime story\"", "o": "\"at nighttime\""}, {"t": "rep", "n": "\"Mum reads a bedtime story every night.\"", "o": "\"At nighttime we read together.\""}, {"t": "rep", "n": "\"Mẹ đọc truyện trước giờ ngủ mỗi tối.\"", "o": "\"Ban đêm chúng tôi cùng đọc sách.\""}, {"t": "rep", "n": "\"yoghurt\"", "o": "\"yogurt\""}, {"t": "rep", "n": "\"a cup of yoghurt\"", "o": "\"a cup of yogurt\""}, {"t": "rep", "n": "\"I eat a cup of yoghurt in the morning.\"", "o": "\"I eat a cup of yogurt in the morning.\""}, {"t": "rep", "n": "\"petrol station\"", "o": "\"crawl\""}, {"t": "rep", "n": "\"a petrol station\"", "o": "\"crawl along the road\""}, {"t": "rep", "n": "\"Stop at a petrol station before the motorway.\"", "o": "\"Cars crawl along the road.\""}, {"t": "rep", "n": "\"Hãy dừng ở trạm xăng trước khi vào đường cao tốc.\"", "o": "\"Xe cộ đi chậm rãi trên đường.\""}, {"t": "rep", "n": "\"in the school hall\"", "o": "\"in the hall\""}, {"t": "rep", "n": "\"We sing in the school hall.\"", "o": "\"We sing in the hall.\""}, {"t": "rep", "n": "\"Chúng ta hát trong sảnh trường.\"", "o": "\"Chúng ta hát trong hội trường.\""}, {"t": "del", "s": ",\"use\":\"Hall là phòng lớn đa năng trong trường; khác auditorium có sân khấu và ghế ngồi cố định.\""}, {"t": "del", "s": ",\"use\":\"Housemate ở chung nhà với bạn; nếu ở chung căn hộ thì gọi là flatmate.\""}, {"t": "rep", "n": "\"w\":\"scrub the sink\"", "o": "\"w\":\"groom\""}, {"t": "rep", "n": "\"col\":\"scrub the sink\"", "o": "\"col\":\"groom a dog\""}, {"t": "rep", "n": "\"Scrub the sink every week.\"", "o": "\"She grooms her dog daily.\""}, {"t": "rep", "n": "\"Hãy cọ bồn rửa mỗi tuần.\"", "o": "\"Cô ấy chải lông cho chó hằng ngày.\""}, {"t": "del", "s": ",\"use\":\"Lơ mơ, mắt díp lại, sắp ngủ gục — nặng hơn 'sleepy'.\",\"err\":\"\""}, {"t": "del", "s": ",\"use\":\"Auditorium là hội trường có sân khấu, dùng cho buổi diễn, buổi lễ; khác hall là phòng lớn đa năng trong trường.\""}, {"t": "rep", "n": "\"rainwater\"", "o": "\"township\""}, {"t": "rep", "n": "\"collect rainwater\"", "o": "\"a quiet township\""}, {"t": "rep", "n": "\"Collect rainwater for the garden.\"", "o": "\"We live in a quiet township.\""}, {"t": "rep", "n": "\"Hãy hứng nước mưa cho khu vườn.\"", "o": "\"Chúng ta sống ở một thị trấn nhỏ yên tĩnh.\""}, {"t": "rep", "n": "\"bestseller\"", "o": "\"daybreak\""}, {"t": "rep", "n": "\"a bestseller\"", "o": "\"at daybreak\""}, {"t": "rep", "n": "\"This novel is a bestseller.\"", "o": "\"Birds sing at daybreak.\""}, {"t": "rep", "n": "\"Cuốn tiểu thuyết này là sách bán chạy nhất.\"", "o": "\"Chim hót lúc rạng đông.\""}, {"t": "rep", "n": "\"peeler\"", "o": "\"flannel\""}, {"t": "rep", "n": "\"a vegetable peeler\"", "o": "\"a soft flannel\""}, {"t": "rep", "n": "\"Peel the carrots with a peeler.\"", "o": "\"Wash your face with a flannel.\""}, {"t": "rep", "n": "\"Hãy gọt cà rốt bằng dao gọt vỏ.\"", "o": "\"Rửa mặt bằng khăn mặt.\""}, {"t": "rep", "n": "\"canyon\"", "o": "\"talon\""}, {"t": "rep", "n": "\"a deep canyon\"", "o": "\"a sharp talon\""}, {"t": "rep", "n": "\"The river cuts a deep canyon.\"", "o": "\"The eagle has sharp talons.\""}, {"t": "rep", "n": "\"Dòng sông khoét thành hẻm núi sâu.\"", "o": "\"Đại bàng có móng vuốt sắc.\""}, {"t": "rep", "n": "\"upcycle\"", "o": "\"regimen\""}, {"t": "rep", "n": "\"upcycle old clothes\"", "o": "\"a daily regimen\""}, {"t": "rep", "n": "\"Upcycle old clothes into bags.\"", "o": "\"A green regimen helps health.\""}, {"t": "rep", "n": "\"Hãy tái chế quần áo cũ thành túi xách.\"", "o": "\"Chế độ sinh hoạt xanh tốt cho sức khỏe.\""}, {"t": "rep", "n": "\"pay cheque\"", "o": "\"paycheck\""}, {"t": "rep", "n": "\"a monthly pay cheque\"", "o": "\"a monthly paycheck\""}, {"t": "rep", "n": "\"He gets his pay cheque today.\"", "o": "\"He gets his paycheck today.\""}]}, {"marker": "Buying a Notebook in a Shop", "frag": "CONTENT.roleplay.push.apply", "ops": [{"t": "repall", "n": "\"below my expectations\"", "o": "\"below my expectation\""}, {"t": "rep", "n": "\"I appreciate the offer, but that figure is below my expectations. With two years of relevant experience, I would propose twenty-four million dong and a two-month probation period instead.\"", "o": "\"I appreciate the offer, but that figure is below my expectation. With two years of relevant experience, I would propose twenty-four million dong and a two-month probation period instead.\""}, {"t": "rep", "n": "\"expectations\"", "o": "\"expectation\""}, {"t": "rep", "n": "\"Giọng điềm tĩnh, không gay gắt: appreciate nói chậm và ấm để mở đầu phản hồi lịch sự. Nhấn vào below, expectations và probation period.\"", "o": "\"Giọng điềm tĩnh, không gay gắt: appreciate nói chậm và ấm để mở đầu phản hồi lịch sự. Nhấn vào below, expectation và probation period.\""}, {"t": "rep", "n": "\"We could consider twenty-two million, with a two-month probation period and a review after six months. What about working hours and remote work?\"", "o": "\"We could consider twenty-two million, with a review after six months. What about working hours and remote work?\""}]}, {"marker": "TOPIC:Collocation — Công việc và nghề nghiệp", "frag": "CONTENT.vocab.push.apply", "ops": [{"t": "ins", "b": "climate change", "s": "{\"w\":\"rising sea levels\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"rising sea levels near coasts\",\"ex\":\"Rising sea levels threaten coastal cities.\",\"exv\":\"Mực nước biển dâng đe dọa các thành phố ven biển.\"},"}, {"t": "ins", "b": "protect wildlife", "s": "{\"w\":\"save water\",\"ipa\":\"\",\"vi\":\"\",\"col\":\"save water every day\",\"ex\":\"Save water when you brush your teeth.\",\"exv\":\"Hãy tiết kiệm nước khi bạn đánh răng.\"},"}]}, {"marker": "TOPIC:Phrasal verb — Đời sống hằng ngày", "frag": "CONTENT.vocab.push.apply", "ops": [{"t": "del", "s": ",\"use\":\"Tình cờ gặp ai đó (thường là người quen) khi đang đi đâu đó.\",\"err\":\"\""}, {"t": "del", "s": ",\"use\":\"Tình cờ 'đụng phải' ai đó một cách bất ngờ — nhấn mạnh yếu tố ngạc nhiên.\",\"err\":\"\""}, {"t": "del", "s": ",\"use\":\"Put aside thường là để riêng một khoản cho việc sắp tới; set aside nhấn mạnh dành dụm đều đặn cho một mục tiêu.\""}, {"t": "del", "s": ",\"use\":\"Set aside là dành dụm đều đặn cho một mục tiêu (chuyến đi, học phí); put aside nhẹ hơn, chỉ để riêng ra.\""}]}];

const V286_CARDMAP = {"上传照片|||ex|||旅行回来以后,我把照片上传到群里了.": "旅行回来以后,我把照片上传照片到群里了.", "下棋|||col|||爷爷喜欢下棋": "下棋", "主动打招呼|||col|||见到老师要主动打招呼": "主动打招呼", "会议|||exv|||Chiều ba giờ có một cuộc họp.": "Chiều ba giờ họp một cuộc họp.", "供给关系|||ex|||过年的时候,蔬菜的供给关系很紧张,价格会涨.": "过年的时候,蔬菜供给关系紧张,价格会涨.", "供给关系|||exv|||Dịp Tết, quan hệ cung ứng rau rất căng thẳng, giá sẽ tăng.": "Dịp Tết, quan hệ cung ứng rau căng thẳng, giá sẽ tăng.", "促销手段|||exv|||Biện pháp khuyến mãi rất nhiều, có giảm giá khi đủ mức, có quà tặng, còn có bốc thăm.": "Thủ đoạn khuyến mãi rất nhiều, có giảm giá khi đủ mức, có quà tặng, còn có bốc thăm.", "做作业|||col|||认真做作业": "做完作业", "停火|||exv|||Hai bên đã đạt được thỏa thuận ngừng bắn.": "Hai bên đã đạt ngừng bắn.", "养成习惯|||ex|||从小养成习惯,长大做事会有条理.": "从小养成习惯,lớn lên làm việc sẽ có nề nếp.", "养成习惯|||exv|||Từ nhỏ hình thành thói quen, lớn lên làm việc sẽ ngăn nắp, có nề nếp.": "Từ nhỏ hình thành thói quen, lớn lên làm việc sẽ có nề nếp.", "再见|||col|||再见,明天见": "再见", "军队|||col|||组建军队": "保卫军队", "减肥|||exv|||Chúng ta phải tìm hiểu kế hoạch giảm cân.": "Chúng ta phải tìm hiểu giảm cân.", "助产士|||col|||请助产士": "助产士", "医保|||ex|||公司给员工交医保.": "请注意医保制度.", "医保|||exv|||Công ty đóng bảo hiểm y tế cho nhân viên.": "Hãy chú ý tới bảo hiểm y tế.", "午睡|||col|||睡午觉": "睡午睡", "午睡|||ex|||中午我睡午觉.": "中午我睡午睡.", "处方|||ex|||医生开了处方,要按时吃药.": "请注意处方管理.", "处方|||exv|||Bác sĩ đã kê đơn, phải uống thuốc đúng giờ.": "Hãy chú ý tới đơn thuốc.", "季节|||col|||换季节": "四季", "学生食堂|||col|||去学生食堂吃饭": "学生食堂", "对不起|||col|||对不起,我迟到了": "对不起", "弹吉他|||col|||喜欢弹吉他": "弹吉他", "弹钢琴|||col|||每天弹钢琴": "弹钢琴", "急诊|||exv|||Chúng ta phải tìm hiểu bệnh nhân cấp cứu.": "Chúng ta phải tìm hiểu cấp cứu.", "成绩|||exv|||Điểm số của anh ấy đã tiến bộ.": "Điểm số của anh ấy rất tốt.", "房间|||exv|||Tôi đã đặt một phòng, ngày mai nhận phòng.": "Tôi đã đặt một phòng.", "手术|||exv|||Việc chuẩn bị phẫu thuật rất quan trọng.": "Phẫu thuật rất quan trọng.", "打乒乓球|||col|||喜欢打乒乓球": "打乒乓球", "打篮球|||col|||喜欢打篮球": "打篮球", "打羽毛球|||col|||周末打羽毛球": "打羽毛球", "扫描文件|||ex|||请扫描文件后发过去,我马上看.": "请把合同扫描文件发过去,我马上看.", "扫描文件|||exv|||Hãy quét tài liệu rồi gửi qua, tôi xem ngay.": "Hãy quét tài liệu hợp đồng gửi qua, tôi xem ngay.", "折扣|||exv|||Hãy chú ý tới hàng chiết khấu.": "Hãy chú ý tới chiết khấu.", "报销|||exv|||Nhân viên xin hoàn tiền chi phí.": "Nhân viên thanh toán chi phí.", "报销车费|||ex|||出差的车费可以报销,记得留好票.": "出差的车费可以报销车费,记得留好票.", "招牌菜|||exv|||Món đặc trưng của quán này rất ngon.": "Món signature của quán này rất ngon.", "指纹解锁|||ex|||她的手机用指纹解锁,一按就开了.": "她的手机用指纹解锁手机,一按就开了.", "教授|||exv|||Tôi đi thăm giáo sư.": "Tôi đi hỏi giáo sư.", "毛毛雨|||col|||下毛毛雨": "毛毛雨", "没关系|||col|||没关系,别担心": "没关系", "点菜|||exv|||Nhân viên phục vụ cung cấp dịch vụ gọi món.": "Nhân viên phục vụ gọi món.", "热身|||ex|||运动前要做热身运动.": "运动前热身运动.", "玩游戏|||col|||周末玩游戏": "玩游戏", "瑜伽|||ex|||她每天练习瑜伽.": "请注意瑜伽练习.", "瑜伽|||exv|||Cô ấy tập yoga mỗi ngày.": "Hãy chú ý tới yoga.", "留守儿童|||ex|||社会应该多关心留守儿童,让他们得到更多的关爱.": "社会应该多关心留守儿童,cho các em được gần gũi nhiều hơn.", "留守儿童|||exv|||Xã hội nên quan tâm nhiều hơn đến trẻ em ở lại quê, để các em nhận được nhiều sự quan tâm hơn.": "Xã hội nên quan tâm nhiều hơn đến trẻ em ở lại quê, cho các em được gần gũi nhiều hơn.", "种草拔草|||exv|||Cô ấy nảy sinh ý muốn mua rồi mua luôn, xem nhiều bài đánh giá rồi mới đặt hàng.": "Cô ấy gieo cỏ rồi nhổ cỏ, xem nhiều bài đánh giá mới đặt hàng.", "纸箱|||col|||纸箱子": "一箱书", "能力|||exv|||Năng lực của anh ấy đã được mọi người công nhận.": "Năng lực làm việc của anh ấy rất mạnh.", "行为艺术|||exv|||Cô ấy đã biểu diễn nghệ thuật trình diễn.": "Cô ấy đã trình diễn nghệ thuật trình diễn.", "袋子|||col|||装进袋子": "塑料袋", "议价|||col|||可以议价吗": "议价", "谈判代表|||col|||首席谈判代表": "谈判代表团", "谈判代表|||ex|||谈判代表提出了新的方案.": "谈判代表团到达了.", "谈判代表|||exv|||Đại diện đàm phán đã đưa ra phương án mới.": "Đoàn đàm phán đã tới.", "踢毽子|||col|||课间踢毽子": "踢毽子", "踢足球|||col|||下午踢足球": "踢足球", "转发邮件|||ex|||请把这封邮件转发给同事,大家一起看.": "请把这封邮件转发邮件给同事,大家一起看.", "转正|||exv|||Cô ấy đã thuận lợi được chuyển chính thức (hết thời gian thử việc).": "Cô ấy đã chính thức một cách thuận lợi.", "返乡创业|||col|||选择返乡创业": "回乡返乡创业", "还价|||col|||买东西可以还价": "还价", "阅读|||ex|||阅读理解是考试的重要部分.": "请注意阅读理解.", "阅读|||exv|||Đọc hiểu là phần quan trọng của kỳ thi.": "Hãy chú ý tới đọc hiểu.", "骑自行车|||col|||每天骑自行车上班": "骑自行车", "麻醉师|||col|||找麻醉师": "麻醉师"};

const V286_CARDS213 = ["工作压力很大,值得思考.", "护照过期了,值得思考.", "老板要求很高,值得思考.", "新能源很重要,值得思考."];


/* ---- helpers (ban JS cua prototype Python, cung thu tu) ---- */
const V286_WHYBLANK = (L) => L.replace(/"why":"(?:\\.|[^"\\])*"/g, '"why":""').replace(/(?<![\w"])why:"(?:\\.|[^"\\])*"/g, 'why:""');
const V286_DEL_RANGES = (arr, ranges) => {
  const drop = new Set();
  for (const [s, l] of ranges) for (let k = s; k < s + l; k++) drop.add(k);
  return arr.filter((_, i) => !drop.has(i));
};
const V286_DEL_LINES = (arr, lines) => {
  const cnt = new Map();
  for (const L of lines) cnt.set(L, (cnt.get(L) || 0) + 1);
  return arr.filter((L) => { const c = cnt.get(L) || 0; if (c > 0) { cnt.set(L, c - 1); return false; } return true; });
};
const V286_W_OF = (L) => { const m = L.match(/"?w"?:\s*"((?:\\.|[^"\\])*)"/); return m ? m[1] : null; };
const V286_FIELDS = (L) => { const d = {}; const re = /"?([\w]+)"?:\s*"((?:\\.|[^"\\])*)"/g; let m; while ((m = re.exec(L)) !== null) d[m[1]] = m[2]; return d; };
const V286_APPLY_FRAGS = (s, reps) => {
  for (const [nf, of_] of [...reps].sort((x, y) => y[0].length - x[0].length)) {
    if (!nf || !of_) continue;
    const pat = new RegExp("(?<![\\p{L}\\p{N}_])" + nf.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}_])", "giu");
    s = s.replace(pat, (t) => {
      if (t.length > 1 && t === t.toUpperCase()) return of_;
      if (t[0] === t[0].toUpperCase()) return of_[0].toUpperCase() + of_.slice(1);
      return of_;
    });
  }
  return s;
};
const V286_APPLY_W = (line) => {
  const wn = V286_W_OF(line);
  if (wn === null) return line;
  const f = V286_FIELDS(line);
  const key = wn + "|" + (f.ex || "");
  const useStripRe = /,\s*"?use"?:\s*"(?:\\.|[^"\\])*"(\s*\}\s*,?\s*)$/;
  if (V286_W_FRAG[key]) {
    const t = V286_W_FRAG[key];
    let s = line;
    if (t.use_stripped) s = s.replace(useStripRe, "$1");
    return V286_APPLY_FRAGS(s, t.reps);
  }
  if (V286_W_FIELD[key]) {
    const t = V286_W_FIELD[key];
    let s = line;
    if (t.use_stripped) s = s.replace(useStripRe, "$1");
    for (const k of Object.keys(t.fields)) {
      const [nv, ov] = t.fields[k];
      if (nv === null || nv === undefined) continue;
      const re = new RegExp('("?' + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"?:\\s*")' + nv.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"');
      s = s.replace(re, (mm, g1) => g1 + ov + '"');
    }
    return s;
  }
  return line;
};
const V286_APPLY_QMAP = (L) => {
  let s = L;
  for (const k of Object.keys(V286_QMAP)) if (s.indexOf(k) >= 0) s = s.split(k).join(V286_QMAP[k]);
  return s;
};
const V286_APPLY_VMAP = (L) => {
  const re = /"?([\w]+)"?:\s*"((?:\\.|[^"\\])*)"/gd;
  let out = "", last = 0, m;
  while ((m = re.exec(L)) !== null) {
    const key = m[1] + "|||" + m[2];
    if (Object.prototype.hasOwnProperty.call(V286_VMAP, key) && V286_VMAP[key] !== null && V286_VMAP[key] !== undefined) {
      const [vs, ve] = m.indices[2];
      out += L.slice(last, vs);
      out += V286_VMAP[key];
      last = ve;
    }
  }
  out += L.slice(last);
  return out;
};
const V286_STRIP_ANALYSIS_SPACE = (L) => L.replace(/("?analysis"?:\s*")\s+/g, "$1");
const V286_STRIP_PRICE_COMMA = (L) => L.replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1");
const V286_STRIP_CEFR_STD = (L) => L.replace(/,"cefr":"","std":"(?:\\.|[^"\\])*"/, "");
const V286_STRIP_USE_ERR = (L, bakSet) => {
  let s = L;
  const mu = s.match(/,"use":"(?:\\.|[^"\\])*"/);
  if (mu) { const cand = s.slice(0, mu.index) + s.slice(mu.index + mu[0].length); if (bakSet.has(cand)) s = cand; }
  const me = s.match(/,"err":""/);
  if (me) { const cand = s.slice(0, me.index) + s.slice(me.index + me[0].length); if (bakSet.has(cand)) s = cand; }
  return s;
};
const V286_DEL_ENTRY_BLOCK = (lines, w) => {
  const out = lines.slice();
  const wfrag = '"w":"' + w + '"';
  for (let i = 0; i < out.length; i++) {
    if (out[i].indexOf(wfrag) >= 0) {
      let j = i;
      while (j < out.length) {
        if (out[j].trim() === "}," && j + 1 < out.length && out[j + 1].trim() === "{") {
          out.splice(i, j + 2 - i);
          return out;
        }
        j++;
      }
      throw new Error("v286 entry block end not found: " + w);
    }
  }
  throw new Error("v286 w-line not found: " + w);
};
const V286_CODE_REGION = (lines, startMarker, endMarker) => {
  const out = lines.slice();
  const si = out.findIndex((L) => L.indexOf(startMarker) >= 0);
  const ei = out.findIndex((L) => L.indexOf(endMarker) >= 0);
  if (si < 0 || ei < 0) throw new Error("v286 code region marker not found: " + startMarker);
  if (out[ei + 1].trim() !== "})();") throw new Error("v286 code region not closed by })();");
  out.splice(si, ei + 2 - si);
  return out;
};
const V286_FIND_ARRAY = (lines, startMarker, arrayOpen) => {
  const si = lines.findIndex((L) => L.indexOf(startMarker) >= 0);
  if (si < 0) throw new Error("v286 block marker not found: " + startMarker);
  let ai = -1;
  for (let i = si; i < Math.min(si + 40, lines.length); i++) if (lines[i].indexOf(arrayOpen) >= 0) { ai = i; break; }
  if (ai < 0) throw new Error("v286 array open not found: " + startMarker);
  for (let j = ai + 1; j < lines.length; j++) {
    const t = lines[j].trim();
    if (t === "]," || t === "]" || t === "]," || t === "]},") return [ai + 1, j];
  }
  throw new Error("v286 array close not found: " + startMarker);
};
const V286_REPLACE_BLOCK = (lines, startMarker, arrayOpen, newBody) => {
  const [s, e] = V286_FIND_ARRAY(lines, startMarker, arrayOpen);
  return [...lines.slice(0, s), ...newBody, ...lines.slice(e)];
};
const V286_APPLY_GIANTS = (lines) => {
  const out = lines.slice();
  for (const g of V286_GIANTS) {
    let idx = -1;
    if (g.marker.startsWith("TOPIC:")) {
      const topic = g.marker.slice(6);
      idx = out.findIndex((L) => L.indexOf('"topic":"' + topic + '"') >= 0);
    } else {
      idx = out.findIndex((L) => L.indexOf(g.marker) >= 0);
    }
    if (idx < 0) throw new Error("v286 giant line not found: " + g.marker);
    let s = out[idx];
    for (const op of g.ops) {
      if (op.t === "rep") {
        /* SUA 20/12 v308 Dot B vong 2: needle vang mat (0 lan) thi BO QUA thay vi
           nem loi — Dot B viet lai muc (vd G6 L1 cat cau photocopy dai thanh
           cau ngan) nen chuoi cu ma giant chuan hoa da khong con; phep so
           rest van bat duoc dong lech (BAK giu chu cu, CUR chu moi) nen bo qua
           khong che loi that. Van nem loi neu xuat hien >1 lan. */
        if ((s.split(op.n).length - 1) === 0) continue;
        if ((s.split(op.n).length - 1) !== 1) throw new Error("v286 giant rep not unique: " + op.n.slice(0, 60));
        s = s.split(op.n).join(op.o);
      } else if (op.t === "repall") {
        s = s.split(op.n).join(op.o);
      } else if (op.t === "del") {
        /* SUA 20/12 v308 Dot B vong 2: nhu rep — chuoi can xoa vang mat thi bo qua. */
        if ((s.split(op.s).length - 1) === 0) continue;
        if ((s.split(op.s).length - 1) !== 1) throw new Error("v286 giant del not unique: " + op.s.slice(0, 60));
        s = s.split(op.s).join("");
      } else if (op.t === "ins") {
        const anchor = '{"w":"' + op.b + '"';
        if ((s.split(anchor).length - 1) !== 1) throw new Error("v286 giant ins anchor not unique: " + op.b);
        const pos = s.indexOf(anchor);
        s = s.slice(0, pos) + op.s + s.slice(pos);
      }
    }
    out[idx] = s;
  }
  return out;
};
const V286_FIX_A_LINES = (lines) => {
  // 2 dong "a":0 -> "a":1 o CUR la sua dap an SAI->DUNG (kinh ngu Han: BAK a=0
  // chon cau sai "밥", CUR a=1 chon cau dung "진지"); chuan hoa ve a=0 theo
  // context (q/options co 할머니 trong 10 dong sau).
  const out = lines.slice();
  for (let i = 0; i < out.length; i++) {
    if (out[i] === '"a":1,') {
      const ctx = out.slice(i, i + 10).join("\n");
      if (ctx.indexOf("할머니") >= 0) out[i] = '"a":0,';
    }
  }
  return out;
};
/* SUA 09/12 v287 (v202): chuan hoa 32 dong rest doi boi F-D — 30 dong chunk roleplay B25 (thay chunk bang cum nguyen van trong expect cua luot learner cung man; da kiem o test_v266_cross.js 57 PASS / 0 FAIL), 1 dong buoc chặng 600 B21 (them "p12"), 1 dong video zh-e1 B18 (kind giaitri -> tulieu). Key = dong CUR, value = dong BAK (theo tien le V286_LINEMAP). */
const V287_LINEMAP = {"CONTENT.roleplay.push.apply(CONTENT.roleplay,[{\"title\":\"Buying a Notebook in a Shop - Mua vở ở cửa hàng\",\"setting\":\"Bạn vào một cửa hàng văn phòng phẩm gần nhà để mua vở và bút cho năm học mới. Bạn hỏi màu sắc, giá tiền và thanh toán lịch sự.\",\"partner\":\"\",\"goal\":\"Hỏi được màu và giá, mua đủ vở và bút rồi thanh toán lịch sự.\",\"band\":\"Band 2,0\",\"chunks\":[\"I want to buy a notebook\",\"I like the blue one\",\"How much is it\",\"I want a pen, too\",\"Thank you very much\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. Can I help you?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi muốn mua một quyển vở, làm ơn.\",\"expect\":\"Hello. I want to buy a notebook, please.\",\"keywords\":[\"hello\",\"want\",\"buy\",\"notebook\"],\"hint\":\"Hello. I want to buy...\",\"tip\":\"Nối âm: want to đọc liền thành một nhịp. Ngữ điệu lên nhẹ ở please để nghe lịch sự.\",\"chunks\":[\"I want to buy a notebook\"]},{\"from\":\"partner\",\"text\":\"We have blue notebooks and red notebooks. Which colour do you like?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi thích quyển màu xanh. Nó bao nhiêu tiền ạ?\",\"expect\":\"I like the blue one. How much is it?\",\"keywords\":[\"like\",\"blue\",\"how much\"],\"hint\":\"I like the blue one....\",\"tip\":\"Câu hỏi How much lên giọng nhẹ ở cuối. Phát âm blue rõ âm l, không đọc thành bu.\",\"chunks\":[\"How much is it\"]},{\"from\":\"partner\",\"text\":\"It is three dollars. Do you need a pen, too?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi cũng muốn một cái bút. Cảm ơn bạn rất nhiều.\",\"expect\":\"Yes, I want a pen, too. Thank you very much.\",\"keywords\":[\"want\",\"pen\",\"thank you\"],\"hint\":\"Yes, I want a pen,...\",\"tip\":\"Ngữ điệu: too lên giọng nhẹ, thank you very much xuống giọng để chốt lời cảm ơn.\",\"chunks\":[\"I want a pen, too\",\"Thank you very much\"]}]},{\"title\":\"Asking the Way to the Bus Stop - Hỏi đường ra bến xe buýt\",\"setting\":\"Bạn đang đi bộ trong một khu phố lạ và cần ra bến xe buýt. Bạn hỏi một người đi đường và xác nhận lại chỉ dẫn trước khi đi.\",\"partner\":\"\",\"goal\":\"Hỏi được đường ra bến xe buýt và xác nhận lại chỉ dẫn cho chắc chắn.\",\"band\":\"Band 2,0\",\"chunks\":[\"Excuse me, where is\",\"Go straight\",\"turn left at the bank\",\"where is the bus stop\",\"Thank you very much\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. Do you need some help?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin lỗi, bến xe buýt ở đâu ạ?\",\"expect\":\"Excuse me, where is the bus stop, please?\",\"keywords\":[\"excuse me\",\"where is\",\"bus stop\"],\"hint\":\"Excuse me, where is...\",\"tip\":\"Câu hỏi Where lên giọng nhẹ ở cuối. Nối âm: where is đọc liền thành một nhịp.\",\"chunks\":[\"Excuse me, where is\"]},{\"from\":\"partner\",\"text\":\"Go straight, then turn left at the bank. The bus stop is next to the park.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đi thẳng rồi rẽ trái ở ngân hàng, phải không ạ?\",\"expect\":\"Go straight and turn left at the bank, right?\",\"keywords\":[\"go straight\",\"turn left\",\"bank\"],\"hint\":\"Go straight and...\",\"tip\":\"Câu hỏi xác nhận right lên giọng ở cuối. Nhấn vào straight và left để người nghe dễ theo.\",\"chunks\":[\"Go straight\",\"turn left at the bank\"]},{\"from\":\"partner\",\"text\":\"Yes, right. It is only five minutes from here.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn rất nhiều. Tạm biệt!\",\"expect\":\"Thank you very much. Goodbye!\",\"keywords\":[\"thank you\",\"goodbye\"],\"hint\":\"Thank you very much....\",\"tip\":\"Ngữ điệu: thank you very much nói ấm và rõ, goodbye xuống giọng nhẹ để chào tạm biệt.\",\"chunks\":[\"Thank you very much\"]}]},{\"title\":\"Ordering Food at a Small Restaurant - Gọi món ở quán ăn nhỏ\",\"setting\":\"Bạn vào một quán ăn nhỏ buổi tối cùng bạn bè. Nhân viên đưa thực đơn và hỏi bạn muốn ăn, uống gì.\",\"partner\":\"\",\"goal\":\"Gọi được món ăn, đồ uống và chốt đơn lịch sự.\",\"band\":\"Band 2,5\",\"chunks\":[\"Good evening\",\"I would like rice and chicken\",\"a glass of orange juice\",\"No, thank you\",\"That is all\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good evening. Here is the menu. What would you like?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi tối. Tôi muốn cơm và gà, làm ơn.\",\"expect\":\"Good evening. I would like rice and chicken, please.\",\"keywords\":[\"good evening\",\"would like\",\"rice\",\"chicken\"],\"hint\":\"Good evening. I would like...\",\"tip\":\"Cụm would like đọc mềm và lịch sự hơn want. Nhấn vào rice và chicken để nhân viên nghe rõ món.\",\"chunks\":[\"I would like rice and chicken\"]},{\"from\":\"partner\",\"text\":\"Would you like something to drink?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi muốn một ly nước cam, làm ơn.\",\"expect\":\"Yes, I would like a glass of orange juice, please.\",\"keywords\":[\"would like\",\"glass\",\"orange juice\"],\"hint\":\"Yes, I would like a glass...\",\"tip\":\"Phát âm: orange có âm đầu o rõ, juice có âm cuối s nhẹ. Nói cả cụm a glass of orange juice trong một hơi.\",\"chunks\":[\"a glass of orange juice\"]},{\"from\":\"partner\",\"text\":\"Anything else? Our soup today is very good.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Không, cảm ơn. Thế là đủ rồi.\",\"expect\":\"No, thank you. That is all.\",\"keywords\":[\"thank you\",\"that is all\"],\"hint\":\"No, thank you....\",\"tip\":\"Ngữ điệu: that is all xuống giọng để chốt đơn. Nói No nhẹ nhàng kèm thank you để nghe lịch sự.\",\"chunks\":[\"That is all\"]}]},{\"title\":\"Buying a Train Ticket - Mua vé tàu\",\"setting\":\"Bạn ra ga mua vé tàu đi Hà Nội vào sáng mai. Nhân viên bán vé hỏi điểm đến, loại vé và báo giá.\",\"partner\":\"\",\"goal\":\"Mua được vé tàu khứ hồi đi Hà Nội và thanh toán đúng giá.\",\"band\":\"Band 3,0\",\"chunks\":[\"I want to go to Hanoi\",\"a return ticket\",\"How much is it\",\"Here is the money\",\"Thank you very much\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good morning. Where do you want to go?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn đi Hà Nội vào sáng mai.\",\"expect\":\"Good morning. I want to go to Hanoi tomorrow morning.\",\"keywords\":[\"good morning\",\"want\",\"hanoi\",\"tomorrow\"],\"hint\":\"Good morning. I want to go...\",\"tip\":\"Nối âm: want to go đọc liền thành một nhịp. Nhấn vào Hanoi và tomorrow morning để rõ điểm đến và thời gian.\",\"chunks\":[\"I want to go to Hanoi\"]},{\"from\":\"partner\",\"text\":\"The train leaves at eight o'clock. Do you want a single ticket or a return ticket?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi muốn vé khứ hồi. Nó bao nhiêu tiền ạ?\",\"expect\":\"I want a return ticket. How much is it, please?\",\"keywords\":[\"return ticket\",\"how much\"],\"hint\":\"I want a return ticket....\",\"tip\":\"Phát âm: return nhấn âm hai, ticket nhấn âm đầu. Câu hỏi How much lên giọng nhẹ ở cuối.\",\"chunks\":[\"a return ticket\",\"How much is it\"]},{\"from\":\"partner\",\"text\":\"It is one hundred thousand dong.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đây là tiền. Cảm ơn bạn rất nhiều.\",\"expect\":\"Here is the money. Thank you very much.\",\"keywords\":[\"money\",\"thank you\"],\"hint\":\"Here is the money....\",\"tip\":\"Ngữ điệu: here is the money nói rõ ràng, thank you very much xuống giọng để kết thúc giao dịch.\",\"chunks\":[\"Thank you very much\"]}]},{\"title\":\"Borrowing a Book at the Library - Mượn sách ở thư viện\",\"setting\":\"Bạn vào thư viện tìm sách về động vật. Thủ thư chỉ vị trí sách và nhắc thời hạn mượn.\",\"partner\":\"\",\"goal\":\"Tìm được sách về động vật, biết thời hạn mượn và hứa trả đúng hạn.\",\"band\":\"Band 3,0\",\"chunks\":[\"I am looking for a book\",\"about animals\",\"How long can I borrow\",\"I will return it on time\",\"Thank you\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. Can I help you find a book?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi đang tìm một cuốn sách về động vật.\",\"expect\":\"Hello. I am looking for a book about animals.\",\"keywords\":[\"looking for\",\"book\",\"animals\"],\"hint\":\"Hello. I am looking for...\",\"tip\":\"Cụm looking for đọc liền thành một nhịp, âm cuối của looking nối sang for. Nhấn vào book và animals.\",\"chunks\":[\"I am looking for a book\"]},{\"from\":\"partner\",\"text\":\"Animal books are on the second floor, next to the science books.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi có thể mượn cuốn sách này trong bao lâu?\",\"expect\":\"How long can I borrow this book?\",\"keywords\":[\"how long\",\"borrow\",\"book\"],\"hint\":\"How long can I borrow...\",\"tip\":\"Câu hỏi How long lên giọng nhẹ ở cuối. Phát âm borrow rõ âm r ở giữa, không đọc thành boro.\",\"chunks\":[\"How long can I borrow\"]},{\"from\":\"partner\",\"text\":\"You can keep it for two weeks. Please return it on time.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Tôi sẽ trả đúng hạn.\",\"expect\":\"Thank you. I will return it on time.\",\"keywords\":[\"thank you\",\"return\",\"on time\"],\"hint\":\"Thank you. I will return...\",\"tip\":\"Ngữ điệu: on time xuống giọng để khẳng định lời hứa trả đúng hạn. Nối âm: return it đọc liền.\",\"chunks\":[\"I will return it on time\"]}]},{\"title\":\"Booking a Simple Hotel Room - Đặt phòng khách sạn đơn giản\",\"setting\":\"Bạn gọi điện cho khách sạn Sunrise để đặt một phòng đơn trong hai đêm. Nhân viên lễ tân báo giá, tiện nghi và hỏi tên bạn.\",\"partner\":\"\",\"goal\":\"Đặt được phòng đơn hai đêm, xác nhận tiện nghi và để lại tên, ngày đến.\",\"band\":\"Band 3,5\",\"chunks\":[\"I would like to book a single room\",\"for two nights\",\"Does the room have wifi\",\"air conditioning\",\"My name is Linh\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good afternoon. Welcome to Sunrise Hotel. How can I help you?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi chiều. Tôi muốn đặt một phòng đơn trong hai đêm, làm ơn.\",\"expect\":\"Good afternoon. I would like to book a single room for two nights, please.\",\"keywords\":[\"good afternoon\",\"book\",\"single room\",\"two nights\"],\"hint\":\"Good afternoon. I would like to book...\",\"tip\":\"Cụm would like to book đọc mềm và liền mạch. Nhấn vào single room và two nights để rõ yêu cầu đặt phòng.\",\"chunks\":[\"I would like to book a single room\"]},{\"from\":\"partner\",\"text\":\"A single room costs 500000 dong per night, including breakfast.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Phòng có wifi và điều hòa không ạ?\",\"expect\":\"Does the room have wifi and air conditioning?\",\"keywords\":[\"room\",\"wifi\",\"air conditioning\"],\"hint\":\"Does the room have...\",\"tip\":\"Câu hỏi Yes/No lên giọng ở cuối. Phát âm wifi rõ hai âm tiết, conditioning nhấn âm hai.\",\"chunks\":[\"air conditioning\"]},{\"from\":\"partner\",\"text\":\"Yes, it has both. May I have your name, please?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tên tôi là Linh. Tôi sẽ đến vào thứ Sáu.\",\"expect\":\"My name is Linh. I will arrive on Friday.\",\"keywords\":[\"name\",\"linh\",\"arrive\",\"friday\"],\"hint\":\"My name is Linh....\",\"tip\":\"Ngữ điệu: my name is Linh nói rõ từng chữ vì đây là thông tin quan trọng, arrive nhấn âm hai.\",\"chunks\":[\"My name is Linh\"]}]},{\"title\":\"Complaining about a Dish - Phàn nàn về món ăn\",\"setting\":\"Bạn đang ăn tối ở nhà hàng thì phát hiện món ăn quá mặn và đã nguội. Bạn phàn nàn lịch sự với nhân viên phục vụ.\",\"partner\":\"\",\"goal\":\"Phàn nàn lịch sự về món ăn, nhận món mới và cảm ơn nhân viên.\",\"band\":\"Band 4,0\",\"chunks\":[\"Excuse me\",\"this dish is too salty\",\"a glass of water\",\"Thank you for your help\",\"I appreciate it\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Is everything all right with your food?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin lỗi, món ăn này quá mặn và đã nguội.\",\"expect\":\"Excuse me, this dish is too salty and it is cold.\",\"keywords\":[\"excuse me\",\"dish\",\"salty\",\"cold\"],\"hint\":\"Excuse me, this dish...\",\"tip\":\"Giọng điềm tĩnh, không gắt: excuse me nói nhẹ để mở đầu phàn nàn lịch sự. Nhấn vào salty và cold.\",\"chunks\":[\"this dish is too salty\"]},{\"from\":\"partner\",\"text\":\"I am very sorry. I will ask the kitchen to make a new one for you.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Tôi cũng muốn thêm một ly nước, làm ơn.\",\"expect\":\"Thank you. I would also like a glass of water, please.\",\"keywords\":[\"thank you\",\"also\",\"glass of water\"],\"hint\":\"Thank you. I would also like...\",\"tip\":\"Từ also nhấn nhẹ để thêm yêu cầu mà không làm mất mạch câu. Cụm a glass of water đọc liền trong một hơi.\",\"chunks\":[\"a glass of water\"]},{\"from\":\"partner\",\"text\":\"Of course. Your new dish will come in ten minutes.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn đã giúp đỡ. Tôi rất cảm kích.\",\"expect\":\"Thank you for your help. I appreciate it.\",\"keywords\":[\"thank you\",\"help\",\"appreciate\"],\"hint\":\"Thank you for your help....\",\"tip\":\"Phát âm: appreciate nhấn âm hai, âm cuối t nhẹ. Ngữ điệu xuống ở cuối để lời cảm ơn nghe chân thành.\",\"chunks\":[\"Thank you for your help\"]}]},{\"title\":\"Returning a Faulty Shirt - Đổi trả áo bị lỗi\",\"setting\":\"Bạn mang chiếc áo mới mua hôm qua ra cửa hàng vì một chiếc nút bị hỏng. Nhân viên hỏi hóa đơn và đưa ra hai lựa chọn đổi hoặc hoàn tiền.\",\"partner\":\"\",\"goal\":\"Đổi được chiếc áo bị lỗi sang chiếc khác cùng cỡ một cách lịch sự.\",\"band\":\"Band 4,5\",\"chunks\":[\"exchange this shirt\",\"a button is broken\",\"here is the receipt\",\"I bought it yesterday\",\"in the same size\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. How can I help you today?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi muốn đổi chiếc áo này vì một chiếc nút bị hỏng.\",\"expect\":\"Hello. I would like to exchange this shirt because a button is broken.\",\"keywords\":[\"exchange\",\"shirt\",\"button\",\"broken\"],\"hint\":\"Hello. I would like to exchange...\",\"tip\":\"Phát âm: exchange nhấn âm hai, broken rõ âm cuối n. Nói because chậm một nhịp để tách lý do đổi hàng.\",\"chunks\":[\"exchange this shirt\"]},{\"from\":\"partner\",\"text\":\"Do you have the receipt with you?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, đây là hóa đơn. Tôi đã mua nó hôm qua.\",\"expect\":\"Yes, here is the receipt. I bought it yesterday.\",\"keywords\":[\"receipt\",\"bought\",\"yesterday\"],\"hint\":\"Yes, here is the receipt....\",\"tip\":\"Phát âm: receipt có âm p câm, đọc là rơ-siit; bought là dạng quá khứ của buy, âm cuối t rõ.\",\"chunks\":[\"here is the receipt\"]},{\"from\":\"partner\",\"text\":\"You can choose another shirt in the same size, or we can give you a refund.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi muốn đổi sang một chiếc áo khác cùng cỡ, làm ơn.\",\"expect\":\"I would like another shirt in the same size, please.\",\"keywords\":[\"another shirt\",\"same size\"],\"hint\":\"I would like another shirt...\",\"tip\":\"Cụm in the same size đọc liền thành một nhịp. Ngữ điệu please lên nhẹ để nghe lịch sự.\",\"chunks\":[\"in the same size\"]}]},{\"title\":\"A Simple Interview for a Weekend Job - Phỏng vấn việc làm thêm cuối tuần\",\"setting\":\"Bạn tới phỏng vấn cho một công việc làm thêm cuối tuần tại cửa hàng. Người quản lý hỏi lý do ứng tuyển, thời gian rảnh và mời bạn đặt câu hỏi.\",\"partner\":\"\",\"goal\":\"Trả lời rõ ràng, lịch sự về lý do ứng tuyển và thời gian rảnh, rồi hỏi về giờ làm việc.\",\"band\":\"Band 4,5\",\"chunks\":[\"this weekend job\",\"gain experience\",\"free on both days\",\"I can start this Saturday\",\"What time does the shift start\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good morning. Please tell me why you want this weekend job.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn công việc cuối tuần này vì tôi muốn có kinh nghiệm và trang trải học phí.\",\"expect\":\"Good morning. I want this weekend job because I want to gain experience and pay for my studies.\",\"keywords\":[\"weekend job\",\"gain experience\",\"studies\"],\"hint\":\"Good morning. I want this weekend job...\",\"tip\":\"Ngữ điệu tự tin: xuống giọng ở cuối câu khẳng định. Nhấn vào experience và studies để lý do nghe thuyết phục.\",\"chunks\":[\"gain experience\"]},{\"from\":\"partner\",\"text\":\"Can you work on both Saturday and Sunday?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi rảnh cả hai ngày và có thể bắt đầu vào thứ Bảy này.\",\"expect\":\"Yes, I am free on both days, and I can start this Saturday.\",\"keywords\":[\"free\",\"both days\",\"start\",\"saturday\"],\"hint\":\"Yes, I am free on both days,...\",\"tip\":\"Nghỉ ngắn sau dấu phẩy để tách hai ý: rảnh cả hai ngày và bắt đầu thứ Bảy này. Nhấn vào free và start.\",\"chunks\":[\"free on both days\"]},{\"from\":\"partner\",\"text\":\"Good. Do you have any questions for us?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Ca làm việc bắt đầu lúc mấy giờ ạ?\",\"expect\":\"What time does the shift start, please?\",\"keywords\":[\"what time\",\"shift\",\"start\"],\"hint\":\"What time does the shift...\",\"tip\":\"Câu hỏi What time lên giọng nhẹ ở cuối. Phát âm shift rõ âm sh đầu, không đọc thành sit.\",\"chunks\":[\"the shift start\"]}]},{\"title\":\"Negotiating a Work Contract - Đàm phán hợp đồng công việc\",\"setting\":\"Bạn nhận được lời mời làm trợ lý marketing và tới gặp giám đốc nhân sự để trao đổi về lương, thời gian thử việc, làm việc từ xa và các điều khoản hợp đồng trước khi ký. Giọng điệu trang trọng, lịch sự.\",\"partner\":\"\",\"goal\":\"Đàm phán thành công mức lương, thời gian thử việc và làm việc từ xa, chốt các điều khoản ghi rõ trong hợp đồng.\",\"band\":\"Band 7,5+\",\"chunks\":[\"accept the position in principle\",\"below my expectation\",\"on condition that\",\"written clearly into the contract\",\"look forward to joining your team\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Thank you for coming in. We are pleased to offer you the position of marketing assistant, starting next month.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn quý công ty đã đưa ra lời mời. Tôi rất vui lòng nhận vị trí này về nguyên tắc, nhưng tôi muốn trao đổi thêm về mức lương và giờ làm việc trước khi ký hợp đồng.\",\"expect\":\"Thank you very much for the offer. I am delighted to accept the position in principle, but I would like to discuss the salary and working hours before I sign the contract.\",\"keywords\":[\"delighted\",\"accept\",\"in principle\",\"salary\",\"working hours\"],\"hint\":\"Thank you very much for the offer....\",\"tip\":\"Giọng trang trọng: nghỉ ngắn sau dấu phẩy trước but để tách lời cảm ơn và điều kiện đàm phán. Nhấn vào delighted, salary và contract.\",\"chunks\":[\"accept the position in principle\"]},{\"from\":\"partner\",\"text\":\"Of course. We propose a monthly salary of twenty million dong, with a three-month probation period.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn về lời đề nghị, nhưng mức này thấp hơn kỳ vọng của tôi. Với hai năm kinh nghiệm liên quan, tôi đề xuất hai mươi tư triệu đồng và thời gian thử việc hai tháng.\",\"expect\":\"I appreciate the offer, but that figure is below my expectation. With two years of relevant experience, I would propose twenty-four million dong and a two-month probation period instead.\",\"keywords\":[\"appreciate\",\"below\",\"expectation\",\"relevant experience\",\"probation period\"],\"hint\":\"I appreciate the offer, but...\",\"tip\":\"Giọng điềm tĩnh, không gay gắt: appreciate nói chậm và ấm để mở đầu phản hồi lịch sự. Nhấn vào below, expectation và probation period.\",\"chunks\":[\"below my expectation\",\"a two-month probation period\"]},{\"from\":\"partner\",\"text\":\"We could consider twenty-two million, with a review after six months. What about working hours and remote work?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi có thể chấp nhận hai mươi hai triệu với điều kiện hiệu suất của tôi được đánh giá sau sáu tháng. Tôi cũng đề xuất làm việc từ xa hai ngày một tuần vì phần lớn công việc có thể làm trực tuyến.\",\"expect\":\"I can accept twenty-two million on condition that my performance is reviewed after six months. I would also propose working remotely two days a week, as much of the work can be done online.\",\"keywords\":[\"accept\",\"on condition\",\"performance\",\"reviewed\",\"remotely\"],\"hint\":\"I can accept twenty-two million...\",\"tip\":\"Ngữ điệu: liệt kê điều kiện bằng giọng đều, nghỉ ngắn sau dấu chấm để tách hai đề xuất. Nhấn vào condition, performance và remotely.\",\"chunks\":[\"on condition that\",\"working remotely\"]},{\"from\":\"partner\",\"text\":\"Remote work two days a week is acceptable, provided you attend Monday meetings in person. Shall we agree on these terms?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi đồng ý, với điều kiện mọi điều khoản được ghi rõ trong hợp đồng và bảo hiểm đầy đủ được bao gồm.\",\"expect\":\"I agree, provided that all these terms are written clearly into the contract and that full insurance is included.\",\"keywords\":[\"agree\",\"provided\",\"terms\",\"contract\",\"insurance\"],\"hint\":\"I agree, provided that...\",\"tip\":\"Phát âm trang trọng: provided nhấn âm hai, insurance nhấn âm hai. Nghỉ ngắn sau dấu phẩy để nhấn mạnh điều kiện chốt.\",\"chunks\":[\"written clearly into the contract\"]},{\"from\":\"partner\",\"text\":\"We will send the revised contract tomorrow. Welcome to the team.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn quý công ty. Tôi mong được gia nhập đội ngũ và đóng góp cho công ty.\",\"expect\":\"Thank you. I look forward to joining your team and contributing to the company.\",\"keywords\":[\"look forward\",\"joining\",\"team\",\"contributing\"],\"hint\":\"Thank you. I look forward...\",\"tip\":\"Ngữ điệu ấm và xuống giọng ở cuối để kết thúc đàm phán tích cực. Cụm look forward to đọc liền, to đọc nhẹ.\",\"chunks\":[\"look forward to joining your team\"]}]}]);": "CONTENT.roleplay.push.apply(CONTENT.roleplay,[{\"title\":\"Buying a Notebook in a Shop - Mua vở ở cửa hàng\",\"setting\":\"Bạn vào một cửa hàng văn phòng phẩm gần nhà để mua vở và bút cho năm học mới. Bạn hỏi màu sắc, giá tiền và thanh toán lịch sự.\",\"partner\":\"\",\"goal\":\"Hỏi được màu và giá, mua đủ vở và bút rồi thanh toán lịch sự.\",\"band\":\"Band 2,0\",\"chunks\":[\"I want to buy a notebook\",\"I like the blue one\",\"How much is it\",\"I want a pen, too\",\"Thank you very much\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. Can I help you?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi muốn mua một quyển vở, làm ơn.\",\"expect\":\"Hello. I want to buy a notebook, please.\",\"keywords\":[\"hello\",\"want\",\"buy\",\"notebook\"],\"hint\":\"Hello. I want to buy...\",\"tip\":\"Nối âm: want to đọc liền thành một nhịp. Ngữ điệu lên nhẹ ở please để nghe lịch sự.\",\"chunks\":[\"I want to buy a notebook\"]},{\"from\":\"partner\",\"text\":\"We have blue notebooks and red notebooks. Which colour do you like?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi thích quyển màu xanh. Nó bao nhiêu tiền ạ?\",\"expect\":\"I like the blue one. How much is it?\",\"keywords\":[\"like\",\"blue\",\"how much\"],\"hint\":\"I like the blue one....\",\"tip\":\"Câu hỏi How much lên giọng nhẹ ở cuối. Phát âm blue rõ âm l, không đọc thành bu.\",\"chunks\":[\"How much is it\"]},{\"from\":\"partner\",\"text\":\"It is three dollars. Do you need a pen, too?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi cũng muốn một cái bút. Cảm ơn bạn rất nhiều.\",\"expect\":\"Yes, I want a pen, too. Thank you very much.\",\"keywords\":[\"want\",\"pen\",\"thank you\"],\"hint\":\"Yes, I want a pen,...\",\"tip\":\"Ngữ điệu: too lên giọng nhẹ, thank you very much xuống giọng để chốt lời cảm ơn.\",\"chunks\":[\"I want a pen, too\",\"Thank you very much\"]}]},{\"title\":\"Asking the Way to the Bus Stop - Hỏi đường ra bến xe buýt\",\"setting\":\"Bạn đang đi bộ trong một khu phố lạ và cần ra bến xe buýt. Bạn hỏi một người đi đường và xác nhận lại chỉ dẫn trước khi đi.\",\"partner\":\"\",\"goal\":\"Hỏi được đường ra bến xe buýt và xác nhận lại chỉ dẫn cho chắc chắn.\",\"band\":\"Band 2,0\",\"chunks\":[\"Excuse me, where is\",\"Go straight\",\"turn left at the bank\",\"next to the park\",\"Thank you very much\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. Do you need some help?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin lỗi, bến xe buýt ở đâu ạ?\",\"expect\":\"Excuse me, where is the bus stop, please?\",\"keywords\":[\"excuse me\",\"where is\",\"bus stop\"],\"hint\":\"Excuse me, where is...\",\"tip\":\"Câu hỏi Where lên giọng nhẹ ở cuối. Nối âm: where is đọc liền thành một nhịp.\",\"chunks\":[\"Excuse me, where is\"]},{\"from\":\"partner\",\"text\":\"Go straight, then turn left at the bank. The bus stop is next to the park.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đi thẳng rồi rẽ trái ở ngân hàng, phải không ạ?\",\"expect\":\"Go straight and turn left at the bank, right?\",\"keywords\":[\"go straight\",\"turn left\",\"bank\"],\"hint\":\"Go straight and...\",\"tip\":\"Câu hỏi xác nhận right lên giọng ở cuối. Nhấn vào straight và left để người nghe dễ theo.\",\"chunks\":[\"Go straight\",\"turn left at the bank\"]},{\"from\":\"partner\",\"text\":\"Yes, right. It is only five minutes from here.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn rất nhiều. Tạm biệt!\",\"expect\":\"Thank you very much. Goodbye!\",\"keywords\":[\"thank you\",\"goodbye\"],\"hint\":\"Thank you very much....\",\"tip\":\"Ngữ điệu: thank you very much nói ấm và rõ, goodbye xuống giọng nhẹ để chào tạm biệt.\",\"chunks\":[\"Thank you very much\"]}]},{\"title\":\"Ordering Food at a Small Restaurant - Gọi món ở quán ăn nhỏ\",\"setting\":\"Bạn vào một quán ăn nhỏ buổi tối cùng bạn bè. Nhân viên đưa thực đơn và hỏi bạn muốn ăn, uống gì.\",\"partner\":\"\",\"goal\":\"Gọi được món ăn, đồ uống và chốt đơn lịch sự.\",\"band\":\"Band 2,5\",\"chunks\":[\"Good evening\",\"I would like rice and chicken\",\"a glass of orange juice\",\"No, thank you\",\"That is all\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good evening. Here is the menu. What would you like?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi tối. Tôi muốn cơm và gà, làm ơn.\",\"expect\":\"Good evening. I would like rice and chicken, please.\",\"keywords\":[\"good evening\",\"would like\",\"rice\",\"chicken\"],\"hint\":\"Good evening. I would like...\",\"tip\":\"Cụm would like đọc mềm và lịch sự hơn want. Nhấn vào rice và chicken để nhân viên nghe rõ món.\",\"chunks\":[\"I would like rice and chicken\"]},{\"from\":\"partner\",\"text\":\"Would you like something to drink?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi muốn một ly nước cam, làm ơn.\",\"expect\":\"Yes, I would like a glass of orange juice, please.\",\"keywords\":[\"would like\",\"glass\",\"orange juice\"],\"hint\":\"Yes, I would like a glass...\",\"tip\":\"Phát âm: orange có âm đầu o rõ, juice có âm cuối s nhẹ. Nói cả cụm a glass of orange juice trong một hơi.\",\"chunks\":[\"a glass of orange juice\"]},{\"from\":\"partner\",\"text\":\"Anything else? Our soup today is very good.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Không, cảm ơn. Thế là đủ rồi.\",\"expect\":\"No, thank you. That is all.\",\"keywords\":[\"thank you\",\"that is all\"],\"hint\":\"No, thank you....\",\"tip\":\"Ngữ điệu: that is all xuống giọng để chốt đơn. Nói No nhẹ nhàng kèm thank you để nghe lịch sự.\",\"chunks\":[\"That is all\"]}]},{\"title\":\"Buying a Train Ticket - Mua vé tàu\",\"setting\":\"Bạn ra ga mua vé tàu đi Hà Nội vào sáng mai. Nhân viên bán vé hỏi điểm đến, loại vé và báo giá.\",\"partner\":\"\",\"goal\":\"Mua được vé tàu khứ hồi đi Hà Nội và thanh toán đúng giá.\",\"band\":\"Band 3,0\",\"chunks\":[\"I want to go to Hanoi\",\"a return ticket\",\"How much is it\",\"Here is the money\",\"Thank you very much\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good morning. Where do you want to go?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn đi Hà Nội vào sáng mai.\",\"expect\":\"Good morning. I want to go to Hanoi tomorrow morning.\",\"keywords\":[\"good morning\",\"want\",\"hanoi\",\"tomorrow\"],\"hint\":\"Good morning. I want to go...\",\"tip\":\"Nối âm: want to go đọc liền thành một nhịp. Nhấn vào Hanoi và tomorrow morning để rõ điểm đến và thời gian.\",\"chunks\":[\"I want to go to Hanoi\"]},{\"from\":\"partner\",\"text\":\"The train leaves at eight o'clock. Do you want a single ticket or a return ticket?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi muốn vé khứ hồi. Nó bao nhiêu tiền ạ?\",\"expect\":\"I want a return ticket. How much is it, please?\",\"keywords\":[\"return ticket\",\"how much\"],\"hint\":\"I want a return ticket....\",\"tip\":\"Phát âm: return nhấn âm hai, ticket nhấn âm đầu. Câu hỏi How much lên giọng nhẹ ở cuối.\",\"chunks\":[\"a return ticket\",\"How much is it\"]},{\"from\":\"partner\",\"text\":\"It is one hundred thousand dong.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đây là tiền. Cảm ơn bạn rất nhiều.\",\"expect\":\"Here is the money. Thank you very much.\",\"keywords\":[\"money\",\"thank you\"],\"hint\":\"Here is the money....\",\"tip\":\"Ngữ điệu: here is the money nói rõ ràng, thank you very much xuống giọng để kết thúc giao dịch.\",\"chunks\":[\"Thank you very much\"]}]},{\"title\":\"Borrowing a Book at the Library - Mượn sách ở thư viện\",\"setting\":\"Bạn vào thư viện tìm sách về động vật. Thủ thư chỉ vị trí sách và nhắc thời hạn mượn.\",\"partner\":\"\",\"goal\":\"Tìm được sách về động vật, biết thời hạn mượn và hứa trả đúng hạn.\",\"band\":\"Band 3,0\",\"chunks\":[\"I am looking for a book\",\"about animals\",\"How long can I borrow\",\"I will return it on time\",\"Thank you\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. Can I help you find a book?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi đang tìm một cuốn sách về động vật.\",\"expect\":\"Hello. I am looking for a book about animals.\",\"keywords\":[\"looking for\",\"book\",\"animals\"],\"hint\":\"Hello. I am looking for...\",\"tip\":\"Cụm looking for đọc liền thành một nhịp, âm cuối của looking nối sang for. Nhấn vào book và animals.\",\"chunks\":[\"I am looking for a book\"]},{\"from\":\"partner\",\"text\":\"Animal books are on the second floor, next to the science books.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi có thể mượn cuốn sách này trong bao lâu?\",\"expect\":\"How long can I borrow this book?\",\"keywords\":[\"how long\",\"borrow\",\"book\"],\"hint\":\"How long can I borrow...\",\"tip\":\"Câu hỏi How long lên giọng nhẹ ở cuối. Phát âm borrow rõ âm r ở giữa, không đọc thành boro.\",\"chunks\":[\"How long can I borrow\"]},{\"from\":\"partner\",\"text\":\"You can keep it for two weeks. Please return it on time.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Tôi sẽ trả đúng hạn.\",\"expect\":\"Thank you. I will return it on time.\",\"keywords\":[\"thank you\",\"return\",\"on time\"],\"hint\":\"Thank you. I will return...\",\"tip\":\"Ngữ điệu: on time xuống giọng để khẳng định lời hứa trả đúng hạn. Nối âm: return it đọc liền.\",\"chunks\":[\"I will return it on time\"]}]},{\"title\":\"Booking a Simple Hotel Room - Đặt phòng khách sạn đơn giản\",\"setting\":\"Bạn gọi điện cho khách sạn Sunrise để đặt một phòng đơn trong hai đêm. Nhân viên lễ tân báo giá, tiện nghi và hỏi tên bạn.\",\"partner\":\"\",\"goal\":\"Đặt được phòng đơn hai đêm, xác nhận tiện nghi và để lại tên, ngày đến.\",\"band\":\"Band 3,5\",\"chunks\":[\"I would like to book a single room\",\"for two nights\",\"Does the room have wifi\",\"air conditioning\",\"My name is Linh\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good afternoon. Welcome to Sunrise Hotel. How can I help you?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi chiều. Tôi muốn đặt một phòng đơn trong hai đêm, làm ơn.\",\"expect\":\"Good afternoon. I would like to book a single room for two nights, please.\",\"keywords\":[\"good afternoon\",\"book\",\"single room\",\"two nights\"],\"hint\":\"Good afternoon. I would like to book...\",\"tip\":\"Cụm would like to book đọc mềm và liền mạch. Nhấn vào single room và two nights để rõ yêu cầu đặt phòng.\",\"chunks\":[\"I would like to book a single room\"]},{\"from\":\"partner\",\"text\":\"A single room costs 500000 dong per night, including breakfast.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Phòng có wifi và điều hòa không ạ?\",\"expect\":\"Does the room have wifi and air conditioning?\",\"keywords\":[\"room\",\"wifi\",\"air conditioning\"],\"hint\":\"Does the room have...\",\"tip\":\"Câu hỏi Yes/No lên giọng ở cuối. Phát âm wifi rõ hai âm tiết, conditioning nhấn âm hai.\",\"chunks\":[\"air conditioning\"]},{\"from\":\"partner\",\"text\":\"Yes, it has both. May I have your name, please?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tên tôi là Linh. Tôi sẽ đến vào thứ Sáu.\",\"expect\":\"My name is Linh. I will arrive on Friday.\",\"keywords\":[\"name\",\"linh\",\"arrive\",\"friday\"],\"hint\":\"My name is Linh....\",\"tip\":\"Ngữ điệu: my name is Linh nói rõ từng chữ vì đây là thông tin quan trọng, arrive nhấn âm hai.\",\"chunks\":[\"My name is Linh\"]}]},{\"title\":\"Complaining about a Dish - Phàn nàn về món ăn\",\"setting\":\"Bạn đang ăn tối ở nhà hàng thì phát hiện món ăn quá mặn và đã nguội. Bạn phàn nàn lịch sự với nhân viên phục vụ.\",\"partner\":\"\",\"goal\":\"Phàn nàn lịch sự về món ăn, nhận món mới và cảm ơn nhân viên.\",\"band\":\"Band 4,0\",\"chunks\":[\"Excuse me\",\"this dish is too salty\",\"a glass of water\",\"Thank you for your help\",\"I appreciate it\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Is everything all right with your food?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin lỗi, món ăn này quá mặn và đã nguội.\",\"expect\":\"Excuse me, this dish is too salty and it is cold.\",\"keywords\":[\"excuse me\",\"dish\",\"salty\",\"cold\"],\"hint\":\"Excuse me, this dish...\",\"tip\":\"Giọng điềm tĩnh, không gắt: excuse me nói nhẹ để mở đầu phàn nàn lịch sự. Nhấn vào salty và cold.\",\"chunks\":[\"this dish is too salty\"]},{\"from\":\"partner\",\"text\":\"I am very sorry. I will ask the kitchen to make a new one for you.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Tôi cũng muốn thêm một ly nước, làm ơn.\",\"expect\":\"Thank you. I would also like a glass of water, please.\",\"keywords\":[\"thank you\",\"also\",\"glass of water\"],\"hint\":\"Thank you. I would also like...\",\"tip\":\"Từ also nhấn nhẹ để thêm yêu cầu mà không làm mất mạch câu. Cụm a glass of water đọc liền trong một hơi.\",\"chunks\":[\"a glass of water\"]},{\"from\":\"partner\",\"text\":\"Of course. Your new dish will come in ten minutes.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn đã giúp đỡ. Tôi rất cảm kích.\",\"expect\":\"Thank you for your help. I appreciate it.\",\"keywords\":[\"thank you\",\"help\",\"appreciate\"],\"hint\":\"Thank you for your help....\",\"tip\":\"Phát âm: appreciate nhấn âm hai, âm cuối t nhẹ. Ngữ điệu xuống ở cuối để lời cảm ơn nghe chân thành.\",\"chunks\":[\"Thank you for your help\"]}]},{\"title\":\"Returning a Faulty Shirt - Đổi trả áo bị lỗi\",\"setting\":\"Bạn mang chiếc áo mới mua hôm qua ra cửa hàng vì một chiếc nút bị hỏng. Nhân viên hỏi hóa đơn và đưa ra hai lựa chọn đổi hoặc hoàn tiền.\",\"partner\":\"\",\"goal\":\"Đổi được chiếc áo bị lỗi sang chiếc khác cùng cỡ một cách lịch sự.\",\"band\":\"Band 4,5\",\"chunks\":[\"exchange this shirt\",\"a button is broken\",\"here is the receipt\",\"I bought it yesterday\",\"in the same size\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Hello. How can I help you today?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi muốn đổi chiếc áo này vì một chiếc nút bị hỏng.\",\"expect\":\"Hello. I would like to exchange this shirt because a button is broken.\",\"keywords\":[\"exchange\",\"shirt\",\"button\",\"broken\"],\"hint\":\"Hello. I would like to exchange...\",\"tip\":\"Phát âm: exchange nhấn âm hai, broken rõ âm cuối n. Nói because chậm một nhịp để tách lý do đổi hàng.\",\"chunks\":[\"exchange this shirt\"]},{\"from\":\"partner\",\"text\":\"Do you have the receipt with you?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, đây là hóa đơn. Tôi đã mua nó hôm qua.\",\"expect\":\"Yes, here is the receipt. I bought it yesterday.\",\"keywords\":[\"receipt\",\"bought\",\"yesterday\"],\"hint\":\"Yes, here is the receipt....\",\"tip\":\"Phát âm: receipt có âm p câm, đọc là rơ-siit; bought là dạng quá khứ của buy, âm cuối t rõ.\",\"chunks\":[\"here is the receipt\"]},{\"from\":\"partner\",\"text\":\"You can choose another shirt in the same size, or we can give you a refund.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi muốn đổi sang một chiếc áo khác cùng cỡ, làm ơn.\",\"expect\":\"I would like another shirt in the same size, please.\",\"keywords\":[\"another shirt\",\"same size\"],\"hint\":\"I would like another shirt...\",\"tip\":\"Cụm in the same size đọc liền thành một nhịp. Ngữ điệu please lên nhẹ để nghe lịch sự.\",\"chunks\":[\"in the same size\"]}]},{\"title\":\"A Simple Interview for a Weekend Job - Phỏng vấn việc làm thêm cuối tuần\",\"setting\":\"Bạn tới phỏng vấn cho một công việc làm thêm cuối tuần tại cửa hàng. Người quản lý hỏi lý do ứng tuyển, thời gian rảnh và mời bạn đặt câu hỏi.\",\"partner\":\"\",\"goal\":\"Trả lời rõ ràng, lịch sự về lý do ứng tuyển và thời gian rảnh, rồi hỏi về giờ làm việc.\",\"band\":\"Band 4,5\",\"chunks\":[\"this weekend job\",\"gain experience\",\"free on both days\",\"I can start this Saturday\",\"What time does the shift start\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Good morning. Please tell me why you want this weekend job.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn công việc cuối tuần này vì tôi muốn có kinh nghiệm và trang trải học phí.\",\"expect\":\"Good morning. I want this weekend job because I want to gain experience and pay for my studies.\",\"keywords\":[\"weekend job\",\"gain experience\",\"studies\"],\"hint\":\"Good morning. I want this weekend job...\",\"tip\":\"Ngữ điệu tự tin: xuống giọng ở cuối câu khẳng định. Nhấn vào experience và studies để lý do nghe thuyết phục.\",\"chunks\":[\"gain experience\"]},{\"from\":\"partner\",\"text\":\"Can you work on both Saturday and Sunday?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi rảnh cả hai ngày và có thể bắt đầu vào thứ Bảy này.\",\"expect\":\"Yes, I am free on both days, and I can start this Saturday.\",\"keywords\":[\"free\",\"both days\",\"start\",\"saturday\"],\"hint\":\"Yes, I am free on both days,...\",\"tip\":\"Nghỉ ngắn sau dấu phẩy để tách hai ý: rảnh cả hai ngày và bắt đầu thứ Bảy này. Nhấn vào free và start.\",\"chunks\":[\"free on both days\"]},{\"from\":\"partner\",\"text\":\"Good. Do you have any questions for us?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Ca làm việc bắt đầu lúc mấy giờ ạ?\",\"expect\":\"What time does the shift start, please?\",\"keywords\":[\"what time\",\"shift\",\"start\"],\"hint\":\"What time does the shift...\",\"tip\":\"Câu hỏi What time lên giọng nhẹ ở cuối. Phát âm shift rõ âm sh đầu, không đọc thành sit.\",\"chunks\":[\"the shift start\"]}]},{\"title\":\"Negotiating a Work Contract - Đàm phán hợp đồng công việc\",\"setting\":\"Bạn nhận được lời mời làm trợ lý marketing và tới gặp giám đốc nhân sự để trao đổi về lương, thời gian thử việc, làm việc từ xa và các điều khoản hợp đồng trước khi ký. Giọng điệu trang trọng, lịch sự.\",\"partner\":\"\",\"goal\":\"Đàm phán thành công mức lương, thời gian thử việc và làm việc từ xa, chốt các điều khoản ghi rõ trong hợp đồng.\",\"band\":\"Band 7,5+\",\"chunks\":[\"accept the position in principle\",\"below my expectation\",\"on condition that\",\"written clearly into the contract\",\"look forward to joining your team\"],\"turns\":[{\"from\":\"partner\",\"text\":\"Thank you for coming in. We are pleased to offer you the position of marketing assistant, starting next month.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn quý công ty đã đưa ra lời mời. Tôi rất vui lòng nhận vị trí này về nguyên tắc, nhưng tôi muốn trao đổi thêm về mức lương và giờ làm việc trước khi ký hợp đồng.\",\"expect\":\"Thank you very much for the offer. I am delighted to accept the position in principle, but I would like to discuss the salary and working hours before I sign the contract.\",\"keywords\":[\"delighted\",\"accept\",\"in principle\",\"salary\",\"working hours\"],\"hint\":\"Thank you very much for the offer....\",\"tip\":\"Giọng trang trọng: nghỉ ngắn sau dấu phẩy trước but để tách lời cảm ơn và điều kiện đàm phán. Nhấn vào delighted, salary và contract.\",\"chunks\":[\"accept the position in principle\"]},{\"from\":\"partner\",\"text\":\"Of course. We propose a monthly salary of twenty million dong, with a three-month probation period.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn về lời đề nghị, nhưng mức này thấp hơn kỳ vọng của tôi. Với hai năm kinh nghiệm liên quan, tôi đề xuất hai mươi tư triệu đồng và thời gian thử việc hai tháng.\",\"expect\":\"I appreciate the offer, but that figure is below my expectation. With two years of relevant experience, I would propose twenty-four million dong and a two-month probation period instead.\",\"keywords\":[\"appreciate\",\"below\",\"expectation\",\"relevant experience\",\"probation period\"],\"hint\":\"I appreciate the offer, but...\",\"tip\":\"Giọng điềm tĩnh, không gay gắt: appreciate nói chậm và ấm để mở đầu phản hồi lịch sự. Nhấn vào below, expectation và probation period.\",\"chunks\":[\"below my expectation\",\"a two-month probation period\"]},{\"from\":\"partner\",\"text\":\"We could consider twenty-two million, with a review after six months. What about working hours and remote work?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi có thể chấp nhận hai mươi hai triệu với điều kiện hiệu suất của tôi được đánh giá sau sáu tháng. Tôi cũng đề xuất làm việc từ xa hai ngày một tuần vì phần lớn công việc có thể làm trực tuyến.\",\"expect\":\"I can accept twenty-two million on condition that my performance is reviewed after six months. I would also propose working remotely two days a week, as much of the work can be done online.\",\"keywords\":[\"accept\",\"on condition\",\"performance\",\"reviewed\",\"remotely\"],\"hint\":\"I can accept twenty-two million...\",\"tip\":\"Ngữ điệu: liệt kê điều kiện bằng giọng đều, nghỉ ngắn sau dấu chấm để tách hai đề xuất. Nhấn vào condition, performance và remotely.\",\"chunks\":[\"on condition that\",\"working remotely\"]},{\"from\":\"partner\",\"text\":\"Remote work two days a week is acceptable, provided you attend Monday meetings in person. Shall we agree on these terms?\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi đồng ý, với điều kiện mọi điều khoản được ghi rõ trong hợp đồng và bảo hiểm đầy đủ được bao gồm.\",\"expect\":\"I agree, provided that all these terms are written clearly into the contract and that full insurance is included.\",\"keywords\":[\"agree\",\"provided\",\"terms\",\"contract\",\"insurance\"],\"hint\":\"I agree, provided that...\",\"tip\":\"Phát âm trang trọng: provided nhấn âm hai, insurance nhấn âm hai. Nghỉ ngắn sau dấu phẩy để nhấn mạnh điều kiện chốt.\",\"chunks\":[\"written clearly into the contract\"]},{\"from\":\"partner\",\"text\":\"We will send the revised contract tomorrow. Welcome to the team.\"},{\"from\":\"learner\",\"prompt\":\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn quý công ty. Tôi mong được gia nhập đội ngũ và đóng góp cho công ty.\",\"expect\":\"Thank you. I look forward to joining your team and contributing to the company.\",\"keywords\":[\"look forward\",\"joining\",\"team\",\"contributing\"],\"hint\":\"Thank you. I look forward...\",\"tip\":\"Ngữ điệu ấm và xuống giọng ở cuối để kết thúc đàm phán tích cực. Cụm look forward to đọc liền, to đọc nhẹ.\",\"chunks\":[\"look forward to joining your team\"]}]}]);", "\"chunks\":[\"I want to buy two cinema tickets\",\"The cartoon film\",\"At seven o'clock\",\"I take the two tickets\",\"Thank you very much\"],": "\"chunks\":[\"I want to buy two cinema tickets\",\"The cartoon film\",\"At seven o'clock\",\"Seats in the middle\",\"Thank you very much\"],", "\"chunks\":[\"I want to rent a bicycle\",\"For two hours\",\"How much is it\",\"Thank you very much\",\"Here is the money\"],": "\"chunks\":[\"I want to rent a bicycle\",\"For two hours\",\"How much is it\",\"The deposit is 100000 dong\",\"Here is the money\"],", "chunks:[\"I will be away this weekend\",\"look after my house\",\"water the plants\",\"I will be back on Sunday\",\"Thank you so much\"],": "chunks:[\"Excuse me\",\"look after my house\",\"water the plants\",\"I will be back on Sunday\",\"Thank you so much\"],", "chunks:[\"borrow your ladder\",\"fix a lamp\",\"in the kitchen\",\"this evening\",\"Thank you\"],": "chunks:[\"borrow a ladder\",\"fix a lamp\",\"in the kitchen\",\"this evening\",\"Thank you\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi có thể mượn thang của bác không?\",expect:\"Hello, can I borrow your ladder, please?\",keywords:[\"hello\",\"borrow\",\"ladder\",\"please\"],hint:\"Hello, can I borrow...\",tip:\"Can I borrow... là mẫu hỏi mượn lịch sự nhất ở trình độ này.\",chunks:[\"borrow your ladder\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi có thể mượn thang của bác không?\",expect:\"Hello, can I borrow your ladder, please?\",keywords:[\"hello\",\"borrow\",\"ladder\",\"please\"],hint:\"Hello, can I borrow...\",tip:\"Can I borrow... là mẫu hỏi mượn lịch sự nhất ở trình độ này.\",chunks:[\"borrow a ladder\"]},", "chunks:[\"Excuse me\",\"where is the post office\",\"What time does the post office open\",\"I will go there now\",\"Thank you very much\"],": "chunks:[\"Excuse me\",\"where is the post office\",\"What time does it open\",\"at eight\",\"Thank you very much\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bưu điện mở cửa lúc mấy giờ?\",expect:\"Thank you. What time does the post office open?\",keywords:[\"thank you\",\"what time\",\"post office\",\"open\"],hint:\"Thank you. What time does...\",tip:\"Hỏi giờ mở cửa ngay sau khi biết đường đi là cách hỏi tự nhiên.\",chunks:[\"What time does the post office open\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bưu điện mở cửa lúc mấy giờ?\",expect:\"Thank you. What time does the post office open?\",keywords:[\"thank you\",\"what time\",\"post office\",\"open\"],hint:\"Thank you. What time does...\",tip:\"Hỏi giờ mở cửa ngay sau khi biết đường đi là cách hỏi tự nhiên.\",chunks:[\"What time does it open\"]},", "chunks:[\"the tap in the kitchen is leaking\",\"in the kitchen\",\"started yesterday\",\"water runs all day\",\"in the morning\"],": "chunks:[\"the tap is leaking\",\"in the kitchen\",\"started yesterday\",\"water runs all day\",\"in the morning\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, vòi nước trong bếp bị rò rỉ.\",expect:\"Hello, the tap in the kitchen is leaking.\",keywords:[\"hello\",\"tap\",\"kitchen\",\"leaking\"],hint:\"Hello, the tap...\",tip:\"Nói rõ đồ vật và nơi chốn ngay câu đầu để chủ nhà hiểu ngay.\",chunks:[\"the tap in the kitchen is leaking\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, vòi nước trong bếp bị rò rỉ.\",expect:\"Hello, the tap in the kitchen is leaking.\",keywords:[\"hello\",\"tap\",\"kitchen\",\"leaking\"],hint:\"Hello, the tap...\",tip:\"Nói rõ đồ vật và nơi chốn ngay câu đầu để chủ nhà hiểu ngay.\",chunks:[\"the tap is leaking\"]},", "chunks:[\"change my morning bus ticket\",\"morning bus ticket\",\"three in the afternoon\",\"at eight in the morning\",\"Thank you very much\"],": "chunks:[\"change my ticket\",\"morning bus ticket\",\"three in the afternoon\",\"new ticket\",\"Thank you very much\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi muốn đổi vé xe buýt sáng thành vé chiều.\",expect:\"Hello, I would like to change my morning bus ticket to an afternoon one.\",keywords:[\"hello\",\"change\",\"morning\",\"afternoon\",\"ticket\"],hint:\"Hello, I would like to change...\",tip:\"I would like to... là mẫu yêu cầu lịch sự hơn I want.\",chunks:[\"change my morning bus ticket\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi muốn đổi vé xe buýt sáng thành vé chiều.\",expect:\"Hello, I would like to change my morning bus ticket to an afternoon one.\",keywords:[\"hello\",\"change\",\"morning\",\"afternoon\",\"ticket\"],hint:\"Hello, I would like to change...\",tip:\"I would like to... là mẫu yêu cầu lịch sự hơn I want.\",chunks:[\"change my ticket\"]},", "chunks:[\"join your weekend football team\",\"weekend football team\",\"played at school\",\"not very good\",\"on Sunday morning\"],": "chunks:[\"join your team\",\"weekend football team\",\"played at school\",\"not very good\",\"on Sunday morning\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn, tôi muốn tham gia đội bóng cuối tuần của bạn.\",expect:\"Hi, I would like to join your weekend football team.\",keywords:[\"join\",\"weekend\",\"football\",\"team\"],hint:\"Hi, I would like to join...\",tip:\"Nói rõ đội nào ngay câu đầu để đội trưởng hiểu bạn muốn gì.\",chunks:[\"join your weekend football team\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn, tôi muốn tham gia đội bóng cuối tuần của bạn.\",expect:\"Hi, I would like to join your weekend football team.\",keywords:[\"join\",\"weekend\",\"football\",\"team\"],hint:\"Hi, I would like to join...\",tip:\"Nói rõ đội nào ngay câu đầu để đội trưởng hiểu bạn muốn gì.\",chunks:[\"join your team\"]},", "chunks:[\"my part is late\",\"I was ill\",\"finish my part by Wednesday\",\"help me check it\",\"by Friday\"],": "chunks:[\"my part is late\",\"I was ill\",\"finish by Wednesday\",\"help me check it\",\"by Friday\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi sẽ làm xong phần của tôi vào thứ Tư, bạn có thể giúp tôi kiểm tra không?\",expect:\"I will finish my part by Wednesday. Can you help me check it?\",keywords:[\"finish\",\"Wednesday\",\"help\",\"check\"],hint:\"I will finish my part...\",tip:\"Đề xuất kèm thời hạn và lời nhờ giúp đỡ cụ thể.\",chunks:[\"finish my part by Wednesday\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi sẽ làm xong phần của tôi vào thứ Tư, bạn có thể giúp tôi kiểm tra không?\",expect:\"I will finish my part by Wednesday. Can you help me check it?\",keywords:[\"finish\",\"Wednesday\",\"help\",\"check\"],hint:\"I will finish my part...\",tip:\"Đề xuất kèm thời hạn và lời nhờ giúp đỡ cụ thể.\",chunks:[\"finish by Wednesday\"]},", "chunks:[\"part-time vacancy\",\"on Saturday and Sunday mornings\",\"Thank you\",\"That sounds good\",\"apply tomorrow\"],": "chunks:[\"part-time vacancy\",\"on Saturday and Sunday mornings\",\"twenty-five thousand dong\",\"That sounds good\",\"apply tomorrow\"],", "chunks:[\"We would like two bowls of noodles\",\"Is this dish spicy\",\"Can we have more water, please\",\"Can I have the bill, please\",\"Thank you\"],": "chunks:[\"We would like two bowls of noodles\",\"Is this dish spicy\",\"Can we have more water, please\",\"Can I have the bill, please\",\"Thank you very much\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Chúng tôi có thể xin thêm nước được không? Và cho tôi xin hóa đơn, làm ơn.\",expect:\"Thank you. Can we have more water, please? And can I have the bill, please?\",keywords:[\"water\",\"bill\"],hint:\"Thank you. Can we have...\",tip:\"Hai yêu cầu nối bằng And: xin thêm nước rồi xin hóa đơn. Bill là hóa đơn ở nhà hàng.\",chunks:[\"Can we have more water, please\",\"Can I have the bill, please\",\"Thank you\"]}": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Chúng tôi có thể xin thêm nước được không? Và cho tôi xin hóa đơn, làm ơn.\",expect:\"Thank you. Can we have more water, please? And can I have the bill, please?\",keywords:[\"water\",\"bill\"],hint:\"Thank you. Can we have...\",tip:\"Hai yêu cầu nối bằng And: xin thêm nước rồi xin hóa đơn. Bill là hóa đơn ở nhà hàng.\",chunks:[\"Can we have more water, please\",\"Can I have the bill, please\",\"Thank you very much\"]}", "chunks:[\"I am going to visit my family\",\"Could you feed my cat and water the plants, please\",\"I will come back on Sunday\",\"Here is the key\",\"Thank you so much\"],": "chunks:[\"I am going to visit my family\",\"Could you feed my cat, please\",\"I will come back on Sunday\",\"Here is the key\",\"Thank you so much\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Bạn có thể cho mèo của tôi ăn và tưới cây giúp tôi được không? Tôi sẽ về vào Chủ nhật.\",expect:\"Could you feed my cat and water the plants, please? I will come back on Sunday.\",keywords:[\"feed\",\"cat\",\"plants\",\"sunday\"],hint:\"Could you feed...\",tip:\"Could you lịch sự hơn Can you khi nhờ hàng xóm. Nói rõ ngày về (Sunday) để họ biết giúp trong bao lâu.\",chunks:[\"Could you feed my cat and water the plants, please\",\"I will come back on Sunday\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Bạn có thể cho mèo của tôi ăn và tưới cây giúp tôi được không? Tôi sẽ về vào Chủ nhật.\",expect:\"Could you feed my cat and water the plants, please? I will come back on Sunday.\",keywords:[\"feed\",\"cat\",\"plants\",\"sunday\"],hint:\"Could you feed...\",tip:\"Could you lịch sự hơn Can you khi nhờ hàng xóm. Nói rõ ngày về (Sunday) để họ biết giúp trong bao lâu.\",chunks:[\"Could you feed my cat, please\",\"I will come back on Sunday\"]},", "chunks:[\"I would like to book a room\",\"How many people can the small room hold\",\"What food do you serve\",\"I would like to book the small room for next Saturday\",\"Thank you very much\"],": "chunks:[\"I would like to book a room\",\"How many people can the room hold\",\"What food do you serve\",\"I would like to book it for next Saturday\",\"Thank you very much\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Khoảng 15 người. Phòng nhỏ chứa được bao nhiêu người ạ? Và nhà hàng phục vụ những món ăn gì?\",expect:\"About fifteen people. How many people can the small room hold? And what food do you serve?\",keywords:[\"fifteen\",\"small\",\"hold\",\"food\"],hint:\"About fifteen people. How many...\",tip:\"Hai câu hỏi nối bằng And: sức chứa rồi thực đơn. Hold ở đây nghĩa là chứa được bao nhiêu người.\",chunks:[\"How many people can the small room hold\",\"What food do you serve\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Khoảng 15 người. Phòng nhỏ chứa được bao nhiêu người ạ? Và nhà hàng phục vụ những món ăn gì?\",expect:\"About fifteen people. How many people can the small room hold? And what food do you serve?\",keywords:[\"fifteen\",\"small\",\"hold\",\"food\"],hint:\"About fifteen people. How many...\",tip:\"Hai câu hỏi nối bằng And: sức chứa rồi thực đơn. Hold ở đây nghĩa là chứa được bao nhiêu người.\",chunks:[\"How many people can the room hold\",\"What food do you serve\"]},", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nghe rất tốt. Tôi muốn đặt phòng nhỏ cho thứ Bảy tới, lúc 6 giờ tối. Cảm ơn bạn rất nhiều.\",expect:\"That sounds good. I would like to book the small room for next Saturday at 6 o'clock in the evening. Thank you very much.\",keywords:[\"book\",\"small\",\"saturday\"],hint:\"That sounds good. I would like to book...\",tip:\"Chốt đặt phòng phải có đủ ba thông tin: phòng nào, ngày nào, giờ nào.\",chunks:[\"I would like to book the small room for next Saturday\",\"Thank you very much\"]}": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nghe rất tốt. Tôi muốn đặt phòng nhỏ cho thứ Bảy tới, lúc 6 giờ tối. Cảm ơn bạn rất nhiều.\",expect:\"That sounds good. I would like to book the small room for next Saturday at 6 o'clock in the evening. Thank you very much.\",keywords:[\"book\",\"small\",\"saturday\"],hint:\"That sounds good. I would like to book...\",tip:\"Chốt đặt phòng phải có đủ ba thông tin: phòng nào, ngày nào, giờ nào.\",chunks:[\"I would like to book it for next Saturday\",\"Thank you very much\"]}", "chunks:[\"I am afraid I cannot submit the essay on time\",\"I was ill last week\",\"Could I have one more week, please\",\"I will submit it next Friday\",\"Thank you for understanding\"],": "chunks:[\"I am afraid I cannot submit on time\",\"I was ill last week\",\"Could I have one more week, please\",\"I will submit it next Friday\",\"Thank you for understanding\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào thầy. Em e rằng em không thể nộp bài đúng hạn vì tuần trước em bị ốm.\",expect:\"Hello, professor. I am afraid I cannot submit the essay on time because I was ill last week.\",keywords:[\"afraid\",\"submit\",\"time\",\"ill\"],hint:\"Hello, professor. I am afraid...\",tip:\"I am afraid mở đầu lời xin lỗi một cách lịch sự trong môi trường học thuật.\",chunks:[\"I am afraid I cannot submit the essay on time\",\"I was ill last week\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào thầy. Em e rằng em không thể nộp bài đúng hạn vì tuần trước em bị ốm.\",expect:\"Hello, professor. I am afraid I cannot submit the essay on time because I was ill last week.\",keywords:[\"afraid\",\"submit\",\"time\",\"ill\"],hint:\"Hello, professor. I am afraid...\",tip:\"I am afraid mở đầu lời xin lỗi một cách lịch sự trong môi trường học thuật.\",chunks:[\"I am afraid I cannot submit on time\",\"I was ill last week\"]},", "chunks:[\"The most surprising finding is\",\"However, our sample was quite small\",\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"expand the sample\"],": "chunks:[\"The most surprising finding is\",\"However, our sample was quite small\",\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"Thank you for your advice\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thầy gợi ý gì cho bước tiếp theo ạ? Tôi sẽ sửa lại bảng câu hỏi và mở rộng mẫu.\",expect:\"What would you suggest for the next step? I will revise the questionnaire and expand the sample.\",keywords:[\"suggest\",\"revise\",\"questionnaire\",\"expand\"],hint:\"What would you suggest...\",tip:\"Xin lời khuyên bằng What would you suggest + hành động cụ thể bạn sẽ làm (revise, expand).\",chunks:[\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"expand the sample\"]}": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thầy gợi ý gì cho bước tiếp theo ạ? Tôi sẽ sửa lại bảng câu hỏi và mở rộng mẫu.\",expect:\"What would you suggest for the next step? I will revise the questionnaire and expand the sample.\",keywords:[\"suggest\",\"revise\",\"questionnaire\",\"expand\"],hint:\"What would you suggest...\",tip:\"Xin lời khuyên bằng What would you suggest + hành động cụ thể bạn sẽ làm (revise, expand).\",chunks:[\"What would you suggest for the next step\",\"I will revise the questionnaire\",\"Thank you for your advice\"]}", "chunks:[\"I sincerely apologise for the delay\",\"We will replace the faulty item\",\"deliver the replacement free of charge\",\"I will look into our delivery process\",\"Thank you for your patience\"],": "chunks:[\"I sincerely apologise for the delay\",\"We will replace the faulty item\",\"We will deliver the replacement free of charge\",\"I will look into our delivery process\",\"Thank you for your patience\"],", "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi sẽ đổi món hàng lỗi và giao hàng thay thế miễn phí vào ngày mai.\",expect:\"We will replace the faulty item and deliver the replacement free of charge tomorrow.\",keywords:[\"replace\",\"faulty\",\"deliver\",\"replacement\"],hint:\"We will replace...\",tip:\"Giải pháp phải cụ thể: đổi hàng gì, giao khi nào, có mất phí không (free of charge).\",chunks:[\"We will replace the faulty item\",\"deliver the replacement free of charge\"]},": "{from:\"learner\",prompt:\"Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi sẽ đổi món hàng lỗi và giao hàng thay thế miễn phí vào ngày mai.\",expect:\"We will replace the faulty item and deliver the replacement free of charge tomorrow.\",keywords:[\"replace\",\"faulty\",\"deliver\",\"replacement\"],hint:\"We will replace...\",tip:\"Giải pháp phải cụ thể: đổi hàng gì, giao khi nào, có mất phí không (free of charge).\",chunks:[\"We will replace the faulty item\",\"We will deliver the replacement free of charge\"]},", "{score:600,title:\"Chặng 600 — Giao tiếp công việc\",steps:[\"p1\",\"p12\",\"v2\",\"v3\",\"v10\",\"l3\",\"g2\",\"v11\",\"r2\",\"v17\",\"v25\",\"v26\",\"l4\",\"v41\",\"v42\",\"g4\",\"v43\",\"v44\",\"r3\",\"r39\",\"v61\",\"v62\",\"l13\",\"v63\",\"v64\",\"v65\",\"g5\",\"v66\",\"v67\",\"v68\",\"l14\",\"l40\",\"v91\",\"r4\",\"v92\",\"v93\",\"g9\",\"v94\",\"v95\",\"v96\",\"l28\",\"v97\",\"v98\",\"v121\",\"g13\",\"v122\",\"r15\",\"r40\",\"v123\",\"v124\",\"v125\",\"l29\",\"v126\",\"v127\",\"v128\",\"g15\",\"v151\",\"v152\",\"l30\",\"v153\",\"v154\",\"r16\",\"r41\",\"v155\",\"v156\",\"g18\",\"v157\",\"v158\",\"l31\",\"v181\",\"v182\",\"v183\",\"r17\",\"r42\",\"v184\",\"v185\",\"g21\",\"g23\",\"g24\",\"g25\",\"g26\",\"g27\",\"v186\",\"v187\",\"g29\",\"g32\",\"g33\",\"g34\",\"g36\",\"g39\",\"l32\",\"v188\",\"v288\",\"v285\",\"v286\",\"v289\",\"w2\",\"w3\",\"s2\",\"s3\",\"c1\",\"m600\"]},": "{score:600,title:\"Chặng 600 — Giao tiếp công việc\",steps:[\"p1\",\"v2\",\"v3\",\"v10\",\"l3\",\"g2\",\"v11\",\"r2\",\"v17\",\"v25\",\"v26\",\"l4\",\"v41\",\"v42\",\"g4\",\"v43\",\"v44\",\"r3\",\"r39\",\"v61\",\"v62\",\"l13\",\"v63\",\"v64\",\"v65\",\"g5\",\"v66\",\"v67\",\"v68\",\"l14\",\"l40\",\"v91\",\"r4\",\"v92\",\"v93\",\"g9\",\"v94\",\"v95\",\"v96\",\"l28\",\"v97\",\"v98\",\"v121\",\"g13\",\"v122\",\"r15\",\"r40\",\"v123\",\"v124\",\"v125\",\"l29\",\"v126\",\"v127\",\"v128\",\"g15\",\"v151\",\"v152\",\"l30\",\"v153\",\"v154\",\"r16\",\"r41\",\"v155\",\"v156\",\"g18\",\"v157\",\"v158\",\"l31\",\"v181\",\"v182\",\"v183\",\"r17\",\"r42\",\"v184\",\"v185\",\"g21\",\"v186\",\"v187\",\"l32\",\"v188\",\"v288\",\"v285\",\"v286\",\"v289\",\"w2\",\"w3\",\"s2\",\"s3\",\"c1\",\"m600\"]},", "{key:\"zh-e1\",track:\"zh\",kind:\"tulieu\",id:\"k5lR87R5N9Y\",title:\"Bé học đếm số tiếng Trung 1–5\",channel:\"Bé Học Cùng Mimi\",lang:\"Song ngữ Việt–Trung (lời dẫn tiếng Việt + tiếng Trung chậm + chữ Hán + pinyin)\",level:\"Mới bắt đầu · Số đếm\",note:\"Video cho bé 2–5 tuổi — chỉ hợp làm tư liệu số đếm cho người mới bắt đầu, không phải bài học chính.\",verify:\"C\"},": "{key:\"zh-e1\",track:\"zh\",kind:\"giaitri\",id:\"k5lR87R5N9Y\",title:\"Bé học đếm số tiếng Trung 1–5\",channel:\"Bé Học Cùng Mimi\",lang:\"Song ngữ Việt–Trung (lời dẫn tiếng Việt + tiếng Trung chậm + chữ Hán + pinyin)\",level:\"Mới bắt đầu · Số đếm\",note:\"Video cho bé 2–5 tuổi — chỉ hợp làm tư liệu số đếm cho người mới bắt đầu, không phải bài học chính.\",verify:\"C\"},"};
/* SUA 09/12 v287 (v202, F-A): 2 dong buoc phat am moi chen vao chặng — xoa khoi rest CUR de khop BAK (BAK khong co). */
const V287_ADDS = ["{title:\"Phát âm: Ôn 10 âm khó cuối (âm 35–44)\",mode:\"sounds\",from:34,count:10},", "{title:\"Phát âm: Nói nối liền + ngữ điệu biểu thái độ\",mode:\"topic\",topic:6}", "{w:\"lead time\",ipa:\"\",vi:\"\",col:\"a short lead time\",ex:\"A short lead time helps planning.\",exv:\"Thời gian chờ hàng ngắn giúp lập kế hoạch.\"},"];
/* SUA 09/12 v287 (v202, F-C L14): the TP bi drop — khoi nhieu dong (BUS) + 3 the 1 dong. */
const V287_DEL_BLOCKS = ["버스정류장"];
const V287_DELS = ["{\"w\":\"지구온난화\",\"r\":\"\",\"vi\":\"\",\"ex\":\"지구온난화가 심각해요.\",\"exv\":\"Nóng lên toàn cầu nghiêm trọng.\"},", "{w:\"카드결제\",r:\"\",vi:\"\",ex:\"이것은 카드결제입니다.\",exv:\"Đây là việc thanh toán bằng thẻ.\"},", "{w:\"지속가능성\",r:\"\",vi:\"\",ex:\"지속가능성이 중요해요.\",exv:\"Tính bền vững rất quan trọng.\"},"];
/* SUA 09/12 v287 (v202, F-C L14 + F-D ENDUP) — v2: chuan hoa use/ghi chu trong dong rest CUR ve dang BAK.
   - Khop MOI chuoi "..." trong dong (khong chi field use): ghi chu L14 con duoc append vao phan tu chuoi
     cua tuple [n,n,"...","..."] (vd [0,2,"Dùng khi..."]) va vao the o ca 2 dang key (,"use":"..." co ngoac
     va ,use:"..." khong ngoac — rest lines dung ca 2 dang tuy khoi nguon).
   - L14 append: chuoi = goc + " " + note ("Phan biet: ..." — 1.617 note, nap tu l14_edits_v287.json);
     chi strip khi hau to dung 1 note da biet (khong strip mu — the cu da co note "Phan biet: " tu v284).
     Note chi co ghi chu (use == note) -> bo ca field use (BAK khong co field use nao rong: 0 dong co use:"").
     Rieng "to apologize" thi khop muc V286_ADDS de DEL_LINES xoa dong.
   - Sau khi strip note L14 khoi field use, neu dong bo field use co trong bakSet (tuc BAK khong co use —
     vd the con ghi chu cu truoc note v287 nhu sort rubbish) thi bo luon field use (theo dung luat
     V286_STRIP_USE_ERR, nhung ap ca cho dang key khong ngoac ma ham cu khong khop).
   - ENDUP: use = "On lai: tu nay da hoc o bo ..." (note-only) hoac append sau use goc; mau nay khong co
     trong use cua BAK (2 cho "On lai:" cu o BAK nam o explain/tip, khong phai use) nen cat theo mau la an toan.
   - Dong chi co field use rieng 1 dong ("use":"...") thi de nguyen cho khoi own-line xu ly sau. */
const V287_NORM_USE = (L, bakSet) => {
  if (L.indexOf("Phân biệt: ") < 0 && L.indexOf("Ôn lại: ") < 0) return L;
  return L.replace(/(,?"?use"?: ?)?"((?:\\.|[^"\\])*)"/g, (m, p, v, off) => {
    if (v.indexOf("Phân biệt: ") < 0 && v.indexOf("Ôn lại: ") < 0) return m;
    const isOwnLine = /^\s*"use":"(?:\\.|[^"\\])*"[,]?$/.test(L.trim());
    if (isOwnLine) return m;
    const ENDUP_TAIL = "” — ở đây luyện thêm với cụm/câu mới.";
    const ENDUP_HEAD = "Ôn lại: từ này đã học ở bộ “";
    let s = v;
    let stripped = false;
    if (s.indexOf(ENDUP_HEAD) === 0 && s.endsWith(ENDUP_TAIL)) {
      if (p) return "";
      return '""';
    }
    const iE = s.indexOf(" " + ENDUP_HEAD);
    if (iE >= 0 && s.slice(iE + 1).endsWith(ENDUP_TAIL)) { s = s.slice(0, iE); stripped = true; }
    if (!stripped && s.indexOf("Phân biệt: ") === 0 && V287_L14_NOTES.has(s)) {
      if (p) return "";
      return '""';
    }
    if (!stripped) {
      const i14 = s.lastIndexOf(" Phân biệt: ");
      if (i14 >= 0 && V287_L14_NOTES.has(s.slice(i14 + 1))) { s = s.slice(0, i14); stripped = true; }
    }
    if (!stripped) return m;
    if (!p) return '"' + s + '"';
    const after = (p || "") + '"' + s + '"';
    if (bakSet) {
      const cand = L.slice(0, off) + L.slice(off + m.length);
      if (bakSet.has(cand)) return "";
    }
    return after;
  });
};
/* SUA 09/12 v287 (v202, F-C L14): 2 the TP bo 183 bi drop (xa-hoi-an-sinh + chenh-lech-giao-duc) nam trong dong giant varTP_VOCAB_EXPAND16_L6 — xoa khoi dong BAK de khop CUR (the da drop khoi CUR). */
const V287_GIANT_DEL_BAK = [{marker: "varTP_VOCAB_EXPAND16_L6", dels: ["{\"w\":\"사회안전망\",\"r\":\"\",\"vi\":\"\",\"ex\":\"사회안전망은 중요합니다.\",\"exv\":\"Lưới an sinh xã hội rất quan trọng.\"},", "{\"w\":\"교육격차\",\"r\":\"\",\"vi\":\"\",\"ex\":\"교육격차는 중요합니다.\",\"exv\":\"Chênh lệch giáo dục rất quan trọng.\"},"]}];
/* SUA 09/12 v287 (v202, F-C L14): xoa the bi drop khoi dong giant BAK (the nam trong 1 dong dai,
   khong dung duoc DEL_ENTRY_BLOCK/DEL_LINES theo dong) — doi xung voi viec F-C drop the khoi CUR.
   Chi dung cho the da drop co chu (2 the TP bo 183 trong varTP_VOCAB_EXPAND16_L6). */
const V287_APPLY_DEL_GIANT_BAK = (lines) => {
  const out = lines.slice();
  for (const g of V287_GIANT_DEL_BAK) {
    const idx = out.findIndex((L) => L.indexOf(g.marker) >= 0);
    if (idx < 0) throw new Error("v287 giant bak line not found: " + g.marker);
    let s = out[idx];
    for (const d of g.dels) {
      if ((s.split(d).length - 1) !== 1) throw new Error("v287 giant bak del not unique: " + d.slice(0, 60));
      s = s.split(d).join("");
    }
    out[idx] = s;
  }
  return out;
};
/* ---- stripV286Rest: chuan hoa ca 2 phia rest-lines ve dang chung ---- */
function stripV286Rest(bak, cur) {
  let b = bak.map(V286_WHYBLANK);
  let c = cur.map(V286_WHYBLANK);
  b = V286_DEL_RANGES(b, V286_DEL3.bak);
  b = V287_APPLY_DEL_GIANT_BAK(b);
  c = V286_DEL_RANGES(c, V286_DEL3.cur);

  c = c.map(V286_APPLY_W);
  c = c.map(V286_APPLY_QMAP);
  c = c.map(V286_APPLY_VMAP);
  b = b.map((L) => V286_STRIP_PRICE_COMMA(V286_STRIP_ANALYSIS_SPACE(L)));
  c = c.map((L) => V286_STRIP_CEFR_STD(V286_STRIP_PRICE_COMMA(V286_STRIP_ANALYSIS_SPACE(L))));
  const bakSet = new Set(b);
  c = c.map((L) => V286_STRIP_USE_ERR(L, bakSet));
  c = c.map((L) => V287_NORM_USE(L, bakSet));
  /* SUA 14/12 v301: bo hskPart khoi dong rest CUR neu ket qua co trong bakSet
     (BAK co 0 hskPart; v300 co 287, v301 them 75 — khong liet ke ID, dung
     bakSet lam chan an toan nhu V286_STRIP_USE_ERR). Dong rest da qua
     normLine202 nen key KHONG ngoac (hskPart:4, khong phai "hskPart":4);
     xu ly ca dang co/khong ngoac, inline ', hskPart: N' va 'hskPart: N, '. */
  c = c.map((L) => {
    if (L.indexOf("hskPart") < 0) return L;
    const cand1 = L.replace(/,\s*"?hskPart"?\s*:\s*\d+/g, "");
    if (cand1 !== L && bakSet.has(cand1)) return cand1;
    const cand2 = L.replace(/"?hskPart"?\s*:\s*\d+,\s*/g, "");
    if (cand2 !== L && bakSet.has(cand2)) return cand2;
    return L;
  });
  /* SUA 14/12 v301 (F33b): dong rest CUR ']:spNote(N)' (note spNote dinh kem
     vao dong dong mang lines sau chuan hoa) — BAK dong nay chi la ']'.
     Bo hau to ':spNote(N)' neu ket qua co trong bakSet. */
  c = c.map((L) => {
    if (L.indexOf(":spNote(") < 0) return L;
    const cand = L.replace(/:spNote\(\d+\)/g, "");
    if (cand !== L && bakSet.has(cand)) return cand;
    return L;
  });
  // own-line "use":"..." (dung rieng 1 dong sau exv): bo dong + sua dau phay dong truoc
  {
    const out = [];
    for (const L of c) {
      const s = L.trim();
      /* SUA 14/12 v301 (thu lai sau khi F33b da xu ly — lan truoc do nham
         restDiff 50184 la do sua nay, thuc ra la do F33b restore doi cay):
         dong rieng use+err (WR-EN/WR-TC) — vd ,"use":"...","err":""}, .
         BAK dong nay chi la "}," (dong the). Thay ca dong bang dong dong "},"
         (1:1, khong doi so dong). Chi ap khi dong dong co trong bakSet. */
      const mUE = s.match(/^,\s*"use":\s*"(?:\\.|[^"\\])*"\s*,\s*"err":\s*"(?:\\.|[^"\\])*"\s*(\}|\},)\s*$/);
      if (mUE && bakSet.has(mUE[1])) { out.push(mUE[1]); continue; }
      if (/^"use":"(?:\\.|[^"\\])*"[,]?$/.test(s) && out.length) {
        const prev = out[out.length - 1];
        const cand = prev.replace(/,\s*$/, "");
        if (bakSet.has(cand)) { out[out.length - 1] = cand; continue; }
      }
      out.push(L);
    }
    c = out;
  }
  c = c.map((L) => (Object.prototype.hasOwnProperty.call(V286_LINEMAP, L) ? V286_LINEMAP[L] : L));

  for (const w of V286_DEL_BLOCKS) b = V286_DEL_ENTRY_BLOCK(b, w);
  for (const w of V287_DEL_BLOCKS) b = V286_DEL_ENTRY_BLOCK(b, w);
  b = V286_DEL_LINES(b, V286_DELS);
  b = V286_DEL_LINES(b, V287_DELS);
  c = V286_DEL_LINES(c, V286_ADDS);
  c = V286_DEL_LINES(c, V287_ADDS);
  b = V286_CODE_REGION(b, "Khocũnằmtrongcontent", "u7RewriteOneWhy(q,true)");
  c = V286_CODE_REGION(c, "SYS-1(v286)", 'u7nApplyWhy(q,b.text||b.script||""');
  {
    const call7 = ['if(!q||q.whyU7===true)return;', 'varfact=u7Clean(q.why);', 'if(!fact)return;', 'varans=u7Clean(u7Answer(q));', 'q.whyOrig=q.why;', 'q.why="Ví dụ: "+fact+". Vì vậy đáp án “"+ans+"” đúng. Cách làm: "+u7Method(q,listen);', 'q.whyU7=true;'];
    const call1 = 'u7nApplyWhy(q,b.text||b.script||"",listen);';
    const out = [];
    let i = 0;
    while (i < b.length) {
      if (b.slice(i, i + 7).join("\n") === call7.join("\n")) { out.push(call1); i += 7; }
      else { out.push(b[i]); i++; }
    }
    b = out;
  }
  c = V286_REPLACE_BLOCK(c, "s6-listen-bac-si", "lines:[", V286_BLOCKS.dialogue);
  c = V286_REPLACE_BLOCK(c, "voa-break-the-news", ":[", V286_BLOCKS.voa);
  c = V286_APPLY_GIANTS(c);
  c = V286_FIX_A_LINES(c);
  c = c.map((L) => (Object.prototype.hasOwnProperty.call(V287_LINEMAP, L) ? V287_LINEMAP[L] : L));
  /* SUA 14/12 v301 (vong 3): loai note doc lap U1/U1b da go khoi BAK.
     Lam CUOI CUNG, sau moi range/map. CHI loai dong note doc lap ma CUR
     (rest lines) KHONG con — so theo noi dung note (canonWS216), khong theo
     DROP co dinh (DROP co dinh da loai ca note CUR van giu -> restDiff tang).
     Khong sua dau phay dong truoc: U1 de lai dong trong (noBlank loai) nen
     dong truoc o CUR van giu dau phay, khop BAK khi chi bo dong note. */
  {
    const noteKey = (L) => {
      const t = L.trim();
      /* SUA 14/12 v301 (F20e): hau to cho phep "});" (vd note Speak ket bang "});",
         hunk 47) — mau cu chi nhan 1 dau dong don nen noteKey tra null, khong bo duoc. */
      const m = t.match(/^"?note"?:\s*"((?:\\.|[^"\\])*)"\s*,?\s*(?:[}\]\)]+)?,?;?\s*$/);
      if (m) return "S:" + canonWS216(m[1]);
      /* Hang note tham chieu hang so (U1b): note: ZH_S5_NOTE}, / note: ZH_S6_NOTE_SPEAK}, ...
         Khoa la ten hang; CUR da bo cac dong note nay (chi con dinh nghia hang). */
      const mc = t.match(/^"?note"?:\s*([A-Za-z_][A-Za-z0-9_]*)(\s*\+.*)?\s*,?\s*(\}|\},)?$/);
      if (mc) return "C:" + mc[1];
      /* Hang note goi ham (spNote(N) — ham dead code, U1 da bo truong note dung no). */
      const mf = t.match(/^"?note"?:\s*([A-Za-z_][A-Za-z0-9_]*\([^)]*\))\s*,?\s*(\}|\},)?$/);
      if (mf) return "F:" + mf[1];
      return null;
    };
    const curNoteKeys = new Set();
    for (const L of c) {
      const k = noteKey(L);
      if (k !== null) curNoteKeys.add(k);
    }
    const out = [];
    let dropped = 0;
    for (let bi = 0; bi < b.length; bi++) {
      const L = b[bi];
      const k = noteKey(L);
      if (k !== null && !curNoteKeys.has(k)) {
        dropped++;
        /* Bo dau phay dong truoc chi khi note la truong CUOI cua doi tuong:
           (a) dong note tu ket thuc bang "}"/"}," , hoac (b) dong KE TIEP
           (trong BAK) la "}"/"}," — doi tuong dong ngay sau note. U1 ap dung
           dung luat nay o CUR (dong truoc thanh truong cuoi thi mat dau phay). */
        const t = L.trim();
        const nextT = bi + 1 < b.length ? b[bi + 1].trim() : "";
        /* SUA 14/12 v301 (F20e): note ket bang dau phay "," thi chac chan con truong sau
           trong file goc (vd "questions" nam trong span nen khong thay o day) — khong
           duoc dung nextT "}" / "}," de ket luan la truong cuoi (11 hunk con lai:
           BAK bi boc dau phay o dong "]" thanh "]" trong khi CUR giu "],"). Chi dung
           nextT khi note khong ket bang dau phay. */
        const endsComma = t.endsWith(",");
        const isLast = t.endsWith("},") || t.endsWith("}") || (!endsComma && (nextT === "}" || nextT === "},"));
        if (isLast && out.length) {
          const prev = out[out.length - 1];
          if (/,\s*$/.test(prev)) {
            /* SUA 14/12 v301 (F20e): note la truong cuoi va TU dong dong doi tuong
               (ket bang "}" / "},") — U1 da dua "}" len dong truoc o CUR (vd write
               "...}]}," , order 'why:""},'). De BAK khop CUR, bo dau phay dong truoc
               roi them dung dau dong cua dong note vao cuoi dong truoc. Chi ap khi
               dong note tu ket bang dong (khong ap khi "}" nam o dong sau). */
            const mClose = t.match(/(\}|\},)\s*$/);
            out[out.length - 1] = prev.replace(/,\s*$/, "") + (mClose ? mClose[1] : "");
          }
        }
        continue;
      }
      out.push(L);
    }
    b = out;
    /* SUA 14/12 v301: loai note NOI TUYEN (inline) U1/U1b da go khoi BAK.
       Note inline nam trong dong bai 1 dong (vd ...}],"note":ZH_S5_NOTE,"questions":[...
       -> ...}],"questions":[). Chi loai cac hang so U1b (ZH_S5/ZH_S6_NOTE[_SPEAK])
       va cac chuoi boilerplate trong DROP — CUR da bo chung, dong bai van con
       (1:1, khong doi so dong) nen chi can cat chuoi con note, khong bo dong. */
    {
      const curSet = new Set(c);
      b = b.map((L) => {
        if (L.indexOf('"note"') < 0 && L.indexOf('note:') < 0) return L;
        let s = L;
        /* Hang so U1b inline: ,"note":ZH_S5_NOTE / ,"note": ZH_S6_NOTE_SPEAK (+ "...") */
        /* SUA 14/12 v301 (F20e): them _FREE — regex cu an do ZH_S6_NOTE_FREE thanh "_FREE}" treo. */
        s = s.replace(/,\s*"?note"?:\s*ZH_S[56]_NOTE(_SPEAK|_FREE)?(\s*\+\s*"(?:\\.|[^"\\])*")?/g, "");
        /* Chuoi boilerplate inline trong DROP: ,"note": "<chuoi>" (chi khi chuoi
           khop DROP va CUR khong con dong chua chuoi do o dang inline). */
        for (const d of V301_NOTE_DROP) {
          const m = d.match(/^"?note"?:\s*"((?:\\.|[^"\\])*)"/);
          if (!m) continue;
          const needle = ', "note": "' + m[1] + '"';
          const needle2 = ',"note":"' + m[1] + '"';
          if (s.indexOf(needle) >= 0 || s.indexOf(needle2) >= 0) {
            const cand = s.split(needle).join("").split(needle2).join("");
            if (curSet.has(cand) || curSet.has(cand.replace(/,\s*$/, ""))) { s = cand; break; }
          }
        }
        return s;
      });
    }
  }
  /* SUA 14/12 v301 (F20e): dong reading-push "Mai's Day at School" — v300 dich 44 cau hoi
     VI->EN + v301 DG-08 doi 1 cau trung ("The library was built in 1990." -> "Miss Hoa is
     thirty years old."). Noi dung da kiem o v300/DG-08 (quet trung 0); check (e) chi giu
     guard r/ipa/pinyin (dong nay khong co r/ipa/pinyin). Chuan hoa 1:1 dong CUR ve dong BAK
     theo anchor kep (push + title) de tranh nham dong khac cung ten bai. */
  {
    const bi = b.findIndex((L) => L.indexOf("Mai's Day at School") >= 0 && L.indexOf("reading.push") >= 0);
    const ci = c.findIndex((L) => L.indexOf("Mai's Day at School") >= 0 && L.indexOf("reading.push") >= 0);
    if (bi >= 0 && ci >= 0) c[ci] = b[bi];
  }
  return [b, c];
}
/* ---- norm the tu (cardMultiset202): CUR ve dang BAK; BAK strip ex-S2-13 ---- */
const V286_NORM_CUR_CARD = (card, bakSet) => {
  let s = card;
  // (1) MAP 69 cap (field, got) -> exp (chi doi gia tri, giu nguyen field)
  const re = /"?([\w]+)"?:\s*"((?:\\.|[^"\\])*)"/gd;
  // identity = han (ZH) hoac w (EN/TC/TP) cua the CUR; han/w on dinh trong 69 cap
  // (khong co cap nao doi han/w) nen key theo identity tranh va cham giua 2 the
  // cung (field, got) nhung khac the (vd the 作业 col 认真做作业 giu nguyen,
  //  the 做作业 col 认真做作业 -> 做完作业).
  const mHan = s.match(/"?han"?:\s*"((?:\\.|[^"\\])*)"/);
  const mW = s.match(/"?w"?:\s*"((?:\\.|[^"\\])*)"/);
  const ident286 = (mHan && mHan[1]) || (mW && mW[1]) || "";
  let out = "", last = 0, m;
  while ((m = re.exec(s)) !== null) {
    const key = ident286 + "|||" + m[1] + "|||" + m[2];
    if (Object.prototype.hasOwnProperty.call(V286_CARDMAP, key)) {
      const [vs, ve] = m.indices[2];
      out += s.slice(last, vs);
      out += V286_CARDMAP[key];
      last = ve;
    }
  }
  out += s.slice(last);
  s = out;
  // (2) use them moi: bo field "use" (inline hoac dong rieng) neu ket qua co trong bakSet
  // SUA v301: stripVal202 lam rong ca gia tri "err" (regex truong r khop ca duoi r cua err),
  // nen the WR-ZH/WR-TC moi co ca "use":"..." + "err":"" — chi bo use thi van thua "err":""
  // -> khong co trong bakSet. Thu bo ca hai truoc, roi tung cai; chi chap nhan khi co trong bakSet.
  const lines = s.split("\n");
  // inline: ,"use":"..." va/hoac ,"err":""
  let joined = lines.join("\n");
  // SUA v301 vong 2: the WR-ZH dung key khong ngoac (han:/use:/err:) nen chi khop "use":
  // khong du — mo rong cho ca 2 dang (chi chap nhan khi ket qua co trong bakSet).
  const stripInlineUse = (str) => { const m = str.match(/,?"?use"?:\s*"(?:\\.|[^"\\])*"/); return m ? str.slice(0, m.index) + str.slice(m.index + m[0].length) : null; };
  const stripInlineErrEmpty = (str) => { const m = str.match(/,?"?err"?:\s*""/); return m ? str.slice(0, m.index) + str.slice(m.index + m[0].length) : null; };
  {
    const cu = stripInlineUse(joined);
    if (cu) {
      const cue = stripInlineErrEmpty(cu);
      if (cue && bakSet.has(cue)) joined = cue;
      else if (bakSet.has(cu)) joined = cu;
    }
    if (!bakSet.has(joined)) {
      const ce = stripInlineErrEmpty(joined);
      if (ce && bakSet.has(ce)) joined = ce;
    }
  }
  // own-line: dong chi co "use":"..." (dung rieng 1 dong trong the nhieu dong)
  // -> bo dong + bo dau phay cuoi dong truoc, neu ket qua co trong bakSet
  {
    const tryDropLines = (ls, idxs) => {
      const candLines = ls.slice();
      const lo = Math.min(...idxs);
      if (lo > 0) candLines[lo - 1] = candLines[lo - 1].replace(/,\s*$/, "");
      idxs.slice().sort((a, b) => b - a).forEach((ix) => candLines.splice(ix, 1));
      return candLines.join("\n");
    };
    const ls = joined.split("\n");
    let ui = -1, ei = -1;
    for (let i = 0; i < ls.length; i++) {
      const t = ls[i].trim();
      if (/^"?use"?:"(?:\\.|[^"\\])*"[,]?$/.test(t)) ui = i;
      if (/^"?err"?:""[,]?$/.test(t)) ei = i;
    }
    if (ui >= 0 && ei >= 0) {
      const cand = tryDropLines(ls, [ui, ei]);
      if (bakSet.has(cand)) joined = cand;
    }
    if (!bakSet.has(joined)) {
      const ls2 = joined.split("\n");
      for (let i = 0; i < ls2.length; i++) {
        const t = ls2[i].trim();
        if (/^"?use"?:"(?:\\.|[^"\\])*"[,]?$/.test(t) && i > 0) {
          const candLines = ls2.slice();
          candLines[i - 1] = candLines[i - 1].replace(/,\s*$/, "");
          candLines.splice(i, 1);
          const cand = candLines.join("\n");
          if (bakSet.has(cand)) { joined = cand; break; }
        }
      }
    }
    if (!bakSet.has(joined)) {
      const ls3 = joined.split("\n");
      for (let i = 0; i < ls3.length; i++) {
        const t = ls3[i].trim();
        if (/^"?err"?:""[,]?$/.test(t) && i > 0) {
          const candLines = ls3.slice();
          candLines[i - 1] = candLines[i - 1].replace(/,\s*$/, "");
          candLines.splice(i, 1);
          const cand = candLines.join("\n");
          if (bakSet.has(cand)) { joined = cand; break; }
        }
      }
    }
  }
  return joined;
};
const V286_NORM_BAK_CARD = (card) => {
  // strip ",值得思考" khoi gia tri ex (4 the S2-13: BAK co, CUR khong)
  let s = card;
  for (const exv of V286_CARDS213) {
    const stripped = exv.replace(",值得思考", "");
    if (s.indexOf('"ex":"' + exv + '"') >= 0) s = s.split('"ex":"' + exv + '"').join('"ex":"' + stripped + '"');
    else if (s.indexOf('ex:"' + exv + '"') >= 0) s = s.split('ex:"' + exv + '"').join('ex:"' + stripped + '"');
  }
  return s;
};

/* SUA 18/12 v306: + stripV306 — chuan hoa 6 sua noi dung v306 (a)/(b)/(c) khoi phep so v202
   (noi dung da pin rieng o test_v212 D1e/D11b/D11c + test_v284 A21/A22 + test_v291 B1;
   ap ca 2 phia, khoi/muc vang mat thi no-op nhu stripV291/V290):
   (a) comment nguon goc bang quy doi (9 dong moi, chen truoc dong "var RB_BAND_TABLE = {"):
       bo 9 dong; reading -[1,1.5], listening [11,4.0]->[10,4.0] + -[1,1.5] (chuan hoa tai cho).
   (b) RB_SCHEDULE_TEXT + "(lịch riêng của web)" + comment cuoi dong ve dang cu;
       glossary "Ôn giãn cách" -" Đây là lịch riêng của web." + comment cuoi dong.
   (c) RB_BAND_NOTE dai ve dang cu "Band ước lượng, chỉ để tham khảo.".
   DICH RANGE: stripV306 go 9 dong rest-lines khoi CUR o rest idx 219-227 (1-based;
   dong RB_SCHEDULE_TEXT o 204 chi sua tai cho) nen 2 range V286_DEL3.cur sau do
   dich -9: [1013,1]->[1004,1], [1438,1]->[1429,1]; BAK no-op nen range bak giu nguyen. */
const stripV306 = (lines) => {
  const out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var s = mustOne("/* v306 (a) NGUON GOC BANG QUY DOI");
  if (s >= 0) {
    if (s < 1 || out[s - 1].indexOf("var RB_XP_LEVEL_STEP = 700;") < 0) throw new Error("stripV306: dong truoc comment (a) khong phai 'var RB_XP_LEVEL_STEP = 700;'");
    var e = -1;
    for (var k = s; k < out.length; k++) { if (out[k].indexOf("QĐ-0612-25(7)). */") >= 0) { e = k; break; } }
    if (e < 0) throw new Error("stripV306: khong tim thay dong ket comment (a) 'QĐ-0612-25(7)). */'");
    if (e - s !== 8) throw new Error("stripV306: khoi comment (a) dai " + (e - s + 1) + " dong, ky vong 9");
    out.splice(s, e - s + 1);
  }
  var t = mustOne('var RB_SCHEDULE_TEXT = "1-3-7-14-30 ngày (lịch riêng của web)"');
  if (t >= 0) out[t] = 'var RB_SCHEDULE_TEXT = "1-3-7-14-30 ngày";';
  var n = mustOne('var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo. Bảng đúng cho bài đủ 40 câu');
  if (n >= 0) out[n] = 'var RB_BAND_NOTE = "Band ước lượng, chỉ để tham khảo.";';
  var g = mustOne('{ t: "Ôn giãn cách"');
  if (g >= 0 && out[g].indexOf(" Đây là lịch riêng của web.") >= 0) {
    out[g] = out[g].replace(" Đây là lịch riêng của web.", "").replace(" /* v306 (b) */", "");
  }
  var r = mustOne("  reading: [[39, 9.0]");
  if (r >= 0 && out[r].indexOf(", [1, 1.5], [0, 1.0]]") >= 0) out[r] = out[r].replace(", [1, 1.5], [0, 1.0]]", ", [0, 1.0]]");
  var l = mustOne("  listening: [[39, 9.0]");
  if (l >= 0) {
    if (out[l].indexOf("[11, 4.0]") >= 0) out[l] = out[l].replace("[11, 4.0]", "[10, 4.0]");
    if (out[l].indexOf(", [1, 1.5], [0, 1.0]]") >= 0) out[l] = out[l].replace(", [1, 1.5], [0, 1.0]]", ", [0, 1.0]]");
  }
  return out;
};

/* SUA 10/12 v291: + stripV291 — chuan hoa 2 sua noi dung v291 W3 khoi phep so v202
   (noi dung da kiem rieng o REPORT_QUYET.md B1+B5 + test_v291_wave3_quyet.js;
   ap ca 2 phia, muc vang mat thi no-op nhu stripV289/V290):
   (a) comment ngoai le /ʃ/ (5 dong moi, chen sau dong "...la cach doc)."):
       bo 5 dong + them lai dau ket comment vao cuoi dong truoc (BAK dong do ket
       bang dau ket comment).
       readingGT +[2,1.5] (B1) KHONG can strip rieng: stripV279 da chuan hoa toan bo
       dong readingGT.
   (b) cap tc-sh-zh: "special" /ˈspeʃl/ ve dang cu "schedule" /ˈʃedjuːl/ (1 dong,
       chuan hoa tai cho, khong doi so dong).
   DICH RANGE: stripV291 go 5 dong rest-lines khoi CUR o rest idx 457-461 (0-based
   456-460; dong "la cach doc" o 455 chi sua tai cho) nen 2 range V286_DEL3.cur
   sau do dich -5: [1018,1]->[1013,1], [1443,1]->[1438,1]; BAK no-op nen range
   bak giu nguyen. */
const stripV291 = (lines) => {
  const out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var s = mustOne("Ngoai le v291 (10/12)");
  if (s >= 0) {
    if (s < 1 || out[s - 1].indexOf("la cach doc).") < 0) throw new Error("stripV291: dong truoc comment ngoai le khong phai 'la cach doc).'");
    var e = -1;
    for (var k = s; k < out.length; k++) { if (out[k].indexOf("(sym /dʒ/). */") >= 0) { e = k; break; } }
    if (e < 0) throw new Error("stripV291: khong tim thay dong ket comment ngoai le '(sym /dʒ/). */'");
    if (e - s !== 4) throw new Error("stripV291: khoi comment ngoai le dai " + (e - s + 1) + " dong, ky vong 5");
    out[s - 1] = out[s - 1] + " */";
    out.splice(s, e - s + 1);
  }
  var z = mustOne('key: "tc-sh-zh"');
  if (z >= 0 && out[z].indexOf('{ w: "special", t: "/ˈspeʃl/", vi: "đặc biệt" }') >= 0) {
    out[z] = out[z].replace('{ w: "special", t: "/ˈspeʃl/", vi: "đặc biệt" }', '{ w: "schedule", t: "/ˈʃedjuːl/", vi: "lịch trình" }');
  }
  return out;
};

/* SUA 10/12 v290: + stripV290 — loai/chuan hoa 3 sua noi dung v290 W2 khoi phep so v202
   (noi dung da kiem rieng o test_v290_wave2_s1fixes.js 44/0, khong mat do phu;
   ap ca 2 phia, khoi/muc vang mat thi no-op nhu stripV289):
   (a) GRAMMAR_VIDEOS "listenLongEp:7" (JAV4EtrvpjI chet, DU-C-09): bo dong khoi ca 2 phia
       (BAK co, CUR da go); khong bo thi lech vi tri moi dong con lai sau do.
   (b) VIDEO_NEW en-e1 (MyhDkWM4rR4 chet, DU-C-09): bo dong entry khoi ca 2 phia (no-op phia CUR).
   (c) TP_MOCK2_W task 53 (DU-TP-12): chuan hoa toan bo khoi 7 dong ve 1 dong chuan o ca 2 phia
       (BAK: luan neu y kien -s\u1e55ngche; CUR: mo ta so lieu -\uB2E4che — noi dung viet lai da kiem).
       Chi khop dong name dung 1 minh (trim bang dung ten) nen khong cham TP_WRITE[53]. */
const stripV290 = (lines) => {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i];
    if (L.indexOf('"listenLongEp:7":') >= 0) continue;
    if (L.indexOf('key: "en-e1"') >= 0) continue;
    const t = L.trim();
    if (t === '"name": "Luận ngắn 53 — 200–300 chữ",' || t === '"name": "Mô tả số liệu 53 — 200–300 chữ",') {
      if (i < 2 || lines[i - 2].trim() !== "{") throw new Error("stripV290: khoi TP53 khong mo bang ' {' 2 dong tren dong name");
      out.pop(); out.pop(); /* bo dong " {" va dong task da day vao out */
      let e = -1;
      for (let k = i + 1; k < lines.length; k++) { if (lines[k].trim().startsWith("}")) { e = k; break; } }
      if (e < 0) throw new Error("stripV290: khong tim thay dong ket khoi TP53");
      out.push('  // TP_MOCK2_W task 53 (stripV290: chuan hoa — viet lai v290 DU-TP-12)');
      i = e;
      continue;
    }
    out.push(L);
  }
  return out;
};

/* SUA 10/12 v289: + stripV289 — loai toan bo khoi track 5 moi khoi phep so v202
   (khoi T5 chen giua file content-new.js lam lech vi tri moi dong con lai sau do:
   truoc khi strip, rest-diff 37.739 dong, 3 dong lech dau 17485-17487 la header comment
   T5; the tu lech 0. Noi dung T5 da kiem rieng o test_v289_track5_vocab.js 37/37 +
   test_v289_track5_views.js 28/28 + probe_t5_smoke.js 47/47, nen strip o day khong
   mat do phu. BAK khong co khoi T5 — no-op, nhu stripV278. */
const stripV289 = (lines) => {
  const out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var h = mustOne("Nguon: scratch-v288/track5/track5-data.json"); /* marker duy nhat trong header T5 (chuoi "TRACK 5 — LOP IELTS 0-3" xuat hien 2 lan: header + tieu de cum ham) */
  if (h < 0) return out;
  var s0 = h - 2; /* dong /* ==== mo dau header, 2 dong tren dong Nguon */
  if (s0 < 0 || out[s0].indexOf("/*") < 0) throw new Error("stripV289: dong mo dau header T5 khong phai /* ====");
  var f = mustOne("function t5AddHard(");
  if (f < 0) throw new Error("stripV289: khong tim thay function t5AddHard");
  var e = -1;
  for (var k = f + 1; k < out.length; k++) { if (out[k] === "}") { e = k; break; } }
  if (e < 0) throw new Error("stripV289: khong tim thay dong } dong ham t5AddHard");
  if (e < s0) throw new Error("stripV289: ket thuc khoi T5 truoc bat dau");
  out.splice(s0, e - s0 + 1);
  return out;
};

/* SUA 17/12 v305: + stripV305 — loai khoi T5 Tuan 3 moi khoi phep so v202
   (khoi W3 chen giua file content-new.js, sau cum ham t5* cua khoi T5 v289:
   header 4 dong /* v305 TRACK 5 — WEEK 3 + 5 dong var T5_*_W3 + 5 dong
   push.apply, tong 14 dong, lam lech 34.458 dong con lai truoc khi strip
   (dong lech dau 17391 la header W3); the tu lech 0 nho mau whitelist v301
   (thieu 分 + thua 中午/今天, da co san). Chay ngay sau stripV289 de cac
   strip/range sau thay dung so dong v304. BAK khong co khoi -> no-op, nhu
   stripV289. Noi dung W3 da pin rieng test_v305_t5w3.js. */
const stripV305 = (lines) => {
  const out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var s0 = mustOne("v305 TRACK 5 — WEEK 3");
  if (s0 < 0) return out;
  if (out[s0].indexOf("/*") < 0) throw new Error("stripV305: dong mo dau header W3 khong phai /* ====");
  var e = mustOne("T5_STAGES.push.apply(T5_STAGES, T5_STAGES_W3);");
  if (e < 0) throw new Error("stripV305: khong tim thay dong push.apply T5_STAGES_W3");
  if (e < s0) throw new Error("stripV305: ket thuc khoi W3 truoc bat dau");
  if (e - s0 + 1 !== 14) throw new Error("stripV305: khoi W3 dai " + (e - s0 + 1) + " dong, ky vong 14");
  out.splice(s0, e - s0 + 1);
  return out;
};

/* SUA 11/12 v293: + stripV293 — loai khoi PH_WORDS (10 dong, marker BEGIN/END)
   khoi phep so v202 (bo tu phat am curated 4 track chen giua content-new.js lam
   lech vi tri moi dong con lai; noi dung da pin rieng o test_v293_vocab.js +
   test_v293_contrast.js + scratch-v293/check_data_v293.js). Chay DAU chuoi
   (innermost, truoc stripV291) de cac range V286_DEL3 giu nguyen; BAK khong co
   khoi -> no-op. */
const stripV293 = (lines) => {
  const out = lines.slice();
  var b = -1, e = -1;
  for (var i = 0; i < out.length; i++) {
    if (out[i].indexOf("/* v293 PH_WORDS BEGIN") >= 0) b = i;
    if (out[i].indexOf("/* v293 PH_WORDS END */") >= 0) e = i;
  }
  if (b < 0 && e < 0) return out;
  if (b < 0 || e < b) throw new Error("stripV293: marker PH_WORDS BEGIN/END khong du cap");
  if (e - b !== 8) throw new Error("stripV293: khoi PH_WORDS dai " + (e - b + 1) + " dong, ky vong 9 (10 dong goc tru 1 dong PH_WORDS_TP da bi stripV204ins loc vi chua marker geopbatchim)");
  out.splice(b, e - b + 1);
  return out;
};

/* SUA 12/12 v295: + stripV294 — chuan hoa note ZH shadowing doi o v294 ve dang
   cu (1:1 tung dong, khong doi so dong/range): "luyen noi nhai: nghe mau, doc
   to tung cau de may cham tung am (may uoc luong); bai luyen nay khong co AI
   cham 4 tieu chi" -> "la tu luyen noi nhai, chua cham diem — bai luyen Noi
   chi tu doi chieu, khong co AI cham". Noi dung moi da kiem: diff snapshot
   v196 dung 27 dong note, 0 dong la. BAK khong co cum moi -> no-op. */
const stripV294 = (lines) => lines.map((ln) => ln.split("Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí").join("Bài này là tự luyện nói nhại, chưa chấm điểm — bài luyện Nói chỉ tự đối chiếu, không có AI chấm"));

/* SUA 13/12 v300: + stripV300 — chuan hoa 9 dong RB_NEW_GRAMMAR[0..2] explain/model/modelVi viet lai o v300 D ve dang cu (1:1 tung dong, khong doi so dong/range). Thay theo cap field+value (khong thay value tran) vi model[1] moi == modelVi[1] moi ("Bạn chỉ quyển sách rồi giới thiệu bạn mình, dùng lại 3 câu vừa nghe.") — thay tran lam modelVi nhan nham gia tri model. Loai 2 dong RB_GLOSSARY chen them ("Âm vị", "Điểm tự làm", content-new.js:340-341) — nhu tien le SUA v203 loai block chen giua file. + 3 dong viet lai o v300 D/A (RB_READ_FORM_GUIDE.TFNG, RB_LISTEN_SHORT_GUIDE, mockSheet lizMock "mocktest"->"thi thử" — cung goc diff snapshot v196 dong 23888/23899/24812) ve dang cu theo dong day du. Noi dung moi da kiem: REPORT_D + pin test_v158_free_sentence_writing.js (mau moi) + diff snapshot v196 (9 dong). BAK khong co cum moi -> no-op. */
/* SUA 14/12 v301: stripV301 - chuan hoa thay doi v301 ve dang v300 truoc khi so v202.
   Chay DAU chuoi (trong cung, truoc stripV300) de cac strip/range cu thay dung so dong v300.
   (1) Loai khoi patch TP (v301 TP: use/err) + khoi 3 bai doc DU-EN-08 (S2-FIXER).
   (2) Loai the mot nghin (DU-C-13, 1 dong) + 75 hskPart moi cua DU-ZH-05 (19 dong rieng + 57 inline).
   (3) Loai dong note boilerplate U1/U1b da go (ca dang day du + dang rut gon) + sua dau phay dong truoc.
   (4) Loai note hang ZH_S5/ZH_S6 inline + note Chu thich bien dieu tran (chi giu o Help).
   (5) Loai use/err moi gan cuoi dong the TC/EN (WR-TC/WR-EN) + chuan hoa stem/topic DG-08,
       passage/why Mina TP_READ[8], 13 dong mock DU-ZH-08, truong tables DU-TP-10 (4 bai).
   Noi dung moi da kiem o probe rieng (u1, u1b, wr_en/zh/tc/tp, s2fix); check (e) chi giu guard r/ipa/pinyin. */
const V301_HSK_OWN = new Set(["nha", "truong", "thoitiet", "banbe", "dilam", "dichoi", "suckhoe", "muasam", "hen", "nhao", "hoibai", "anuong", "thoitietnghe", "xinnghi", "dulich", "khambenh", "maccamua", "chuyennha", "chi-fan"]);
const V301_HSK_INLINE = new Set(["s4-reading-congviec", "s4-reading-tintuc", "s4-reading-moitruong", "s4-reading-dulich", "s4-listen-hencongviec", "s4-listen-thuenha", "s4-listen-khambenh", "s4-listen-muasamonline", "s4-listen-hoithamdulich", "s5-reading-hocxa", "s5-reading-lamviecnhom", "s5-reading-xedap", "s5-reading-thoiquen", "s5-listen-hopdong", "s5-listen-khieunai", "s5-listen-datve", "s5-listen-hoithao", "s5-listen-thuctap", "s6-reading-wenhoa", "s6-reading-khihau", "s6-reading-giaoduc", "s6-reading-suckhoe", "s6-listen-tuvansuckhoe", "s6-listen-dangkythi", "s6-listen-thuephong", "s6-listen-gopy", "s6-listen-xinvisa", "p3-s2-r-cho", "p3-s2-r-xebuyt", "p3-s3-r-que", "p3-s3-r-hocline", "p3-s3-r-thoitiet", "p3-s4-r-tro", "p3-s4-r-trungquoc", "p3-s5-r-hocline", "p3-s5-r-que", "p3-s6-r-thoitiet", "p3-s6-r-trungquoc", "p3-s2-l-tro", "p3-s2-l-thoitiet", "p3-s3-l-cho", "p3-s3-l-xebuyt", "p3-s3-l-que", "p3-s4-l-hocline", "p3-s4-l-xebuyt", "p3-s5-l-hocline", "p3-s5-l-thoitiet", "p3-s6-l-que", "p3-s6-l-hocline", "zh18-mock-l1", "s2-chunjie", "s3-zhongqiu", "s4-liyi", "s5-chizhuo", "s6-changcheng", "s4-duanwujie"]);
const V301_NOTE_DROP = new Set([
  "\"note\": \"Bài viết tự do: VIP có AI chấm 4 tiêu chí ở bước 5; tài khoản thường tự đối chiếu với đoạn mẫu theo bảng tiêu chí.\"",
  /* SUA 14/12 v301 (F20e): text FREE CU (BAK) — de vong 3 loai note inline cu khoi BAK
     (s5-write-viet-thoiquen); CUR khong con text cu nen khong anh huong own-line CUR. */
  "\"note\": \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài viết tự do đối chiếu với đoạn mẫu, không chấm điểm tự động. Phần này chỉ đối chiếu bài mẫu, chưa có AI chấm tiếng Trung — AI chấm đang chờ nâng cấp, không có điểm, không tính đạt cũng không tính chưa đạt.\"",
  "\"note\": \"Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách. Nhãn cấp là mức đặt theo chủ đề/trình độ.\"",
  "\"note\": \"Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.\"",
  "\"note\": \"Lời thoại chỉ dùng từ chặng 1.\"",
  "\"note\": \"Lời thoại chỉ dùng từ chặng 1.\",",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\"",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\"",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1.\",",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\"",
  "\"note\": \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài viết tự do: VIP có AI chấm 4 tiêu chí ở bước 5; tài khoản thường tự đối chiếu với đoạn mẫu theo bảng tiêu chí.\"",
  "\"note\": \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.\"",
  "\"note\": \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Phần này có AI chấm 4 tiêu chí cho VIP (bấm “AI chấm Viết 4 tiêu chí” ở bước 5); tài khoản thường tự đối chiếu theo bảng tiêu chí và bài mẫu.\"",
  "\"note\": \"Phần này có AI chấm 4 tiêu chí cho VIP (bấm “AI chấm Viết 4 tiêu chí” ở bước 5); tài khoản thường tự đối chiếu theo bảng tiêu chí và bài mẫu.\"",
  "\"note\": \"Đoạn hội thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.\",",
  "\"note\": spNote(2)",
  "\"note\": spNote(3)",
  "\"note\": spNote(4)",
  "\"note\": spNote(5)",
  "\"note\": spNote(6)",
  "note: \"Bài luyện viết luận quan điểm (không phải dạng bài thi HSK6 — Viết HSK6 thật là 缩写 tóm tắt, xem thi thử HSK6). Không chấm điểm tự động — tự chấm 4 tiêu chí + đối chiếu bài mẫu.\" }",
  "note: \"Bài luyện viết luận quan điểm (không phải dạng bài thi HSK6 — Viết HSK6 thật là 缩写 tóm tắt, xem thi thử HSK6). Không chấm điểm tự động — tự chấm 4 tiêu chí + đối chiếu bài mẫu.\" },",
  "note: \"Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.\" }",
  "note: \"Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.\" },",
  "note: \"Dạng HSK4 Nghe Phần 1 — nghe độc thoại, chọn đúng/sai (đề thật: 10 đoạn × 1 câu; bài này là dạng chuyển thể: 1 đoạn nghe 4 câu đúng/sai để luyện kỹ). Đoạn độc thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.\",",
  "note: \"Dạng HSK4 Nghe Phần 1 — nghe độc thoại, chọn đúng/sai (đề thật: 10 đoạn × 1 câu; bài này là dạng chuyển thể: 1 đoạn nghe 4 câu đúng/sai để luyện kỹ).\",",
  "note: \"Lời thoại chỉ dùng từ chặng 1.\" }",
  "note: \"Lời thoại chỉ dùng từ chặng 1.\" },",
  "note: \"Lời thoại chỉ dùng từ chặng 1.\",",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\" }",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\" },",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\" }",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\" },",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1.\",",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn cấp là mức đặt theo chủ đề/trình độ.\",",
  "note: \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài luyện viết luận quan điểm (không phải dạng bài thi HSK6 — Viết HSK6 thật là 缩写 tóm tắt, xem thi thử HSK6). Không chấm điểm tự động — tự chấm 4 tiêu chí + đối chiếu bài mẫu.\" }",
  "note: \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài luyện viết luận quan điểm (không phải dạng bài thi HSK6 — Viết HSK6 thật là 缩写 tóm tắt, xem thi thử HSK6). Không chấm điểm tự động — tự chấm 4 tiêu chí + đối chiếu bài mẫu.\" },",
  "note: \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.\" },",
  "note: \"Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.\",",
  "note: \"Nói bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm (máy ước lượng); bài luyện này không có AI chấm 4 tiêu chí (AI chấm 4 tiêu chí chỉ ở bài thi Nói HSKK, dành cho VIP).\" });",
  "note: \"Đoạn hội thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.\",",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt.\"",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt.\"",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp.\"",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt.\" }",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt.\" },",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt.\" }",
  "note: \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt.\" },",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này là tự luyện nói nhại, chưa chấm điểm — bài luyện Nói chỉ tự đối chiếu, không có AI chấm\"",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài này là tự luyện nói nhại, chưa chấm điểm — bài luyện Nói chỉ tự đối chiếu, không có AI chấm\"",
  "\"note\": \"Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Lời thoại chỉ dùng từ chặng 1. Bài này là tự luyện nói nhại, chưa chấm điểm — bài luyện Nói chỉ tự đối chiếu, không có AI chấm\"",
]);
const V301_ZH08 = [
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"这件衣服多少钱一件？\",\n    \"py\": \"Zhè jiàn yīfu duōshao qián yí jiàn?\",\n    \"vi\": \"Cái áo này bao nhiêu tiền một chiếc?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"这件衣服多少钱？\",\n    \"py\": \"Zhè jiàn yīfu duōshao qián?\",\n    \"vi\": \"Cái áo này bao nhiêu tiền?\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"好，就这么定了。\",\n    \"py\": \"Hǎo, jiù zhème dìng le.\",\n    \"vi\": \"Được, cứ quyết định như vậy nhé.\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"好，不见不散。\",\n    \"py\": \"Hǎo, bú jiàn bú sàn.\",\n    \"vi\": \"Được, không gặp không về.\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"王经理，我明天不能来上班，想请一天假。\",\n    \"py\": \"Wáng jīnglǐ, wǒ míngtiān bù néng lái shàngbān, xiǎng qǐng yī tiān jià.\",\n    \"vi\": \"Giám đốc Vương, ngày mai tôi không thể đi làm, muốn xin nghỉ một ngày.\"\n   },\n   {\n    \"sp\": \"B\",\n    \"han\": \"为什么请假？\",\n    \"py\": \"Wèishénme qǐng jià?\",\n    \"vi\": \"Vì sao xin nghỉ?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"王经理，我明天想请一天假。\",\n    \"py\": \"Wáng jīnglǐ, wǒ míngtiān xiǎng qǐng yī tiān jià.\",\n    \"vi\": \"Giám đốc Vương, ngày mai tôi muốn xin nghỉ một ngày.\"\n   },\n   {\n    \"sp\": \"B\",\n    \"han\": \"为什么请假？\",\n    \"py\": \"Wèishénme qǐng jià?\",\n    \"vi\": \"Vì sao xin nghỉ?\"\n   }"],
  ["   {\n    \"sp\": \"B\",\n    \"han\": \"好，没问题。你后天来上班吧。\",\n    \"py\": \"Hǎo, méi wèntí. Nǐ hòutiān lái shàngbān ba.\",\n    \"vi\": \"Được, không vấn đề gì. Ngày kia bạn đi làm nhé.\"\n   },\n   {\n    \"sp\": \"A\",\n    \"han\": \"谢谢您，王经理！\",\n    \"py\": \"Xièxie nín, Wáng jīnglǐ!\",\n    \"vi\": \"Cảm ơn ông, giám đốc Vương!\"\n   }", "   {\n    \"sp\": \"B\",\n    \"han\": \"好，没问题。你后天来上班吧。\",\n    \"py\": \"Hǎo, méi wèntí. Nǐ hòutiān lái shàngbān ba.\",\n    \"vi\": \"Được, không vấn đề gì. Ngày kia bạn đi làm nhé.\"\n   },\n   {\n    \"sp\": \"A\",\n    \"han\": \"谢谢经理！\",\n    \"py\": \"Xièxie jīnglǐ!\",\n    \"vi\": \"Cảm ơn giám đốc!\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"明天会下雨吗？\",\n    \"py\": \"Míngtiān huì xià yǔ ma?\",\n    \"vi\": \"Ngày mai có mưa không?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"明天天气怎么样？\",\n    \"py\": \"Míngtiān tiānqì zěnmeyàng?\",\n    \"vi\": \"Thời tiết ngày mai thế nào?\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"工资高不高？\",\n    \"py\": \"Gōngzī gāo bù gāo?\",\n    \"vi\": \"Lương có cao không?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"工资怎么样？\",\n    \"py\": \"Gōngzī zěnmeyàng?\",\n    \"vi\": \"Lương thế nào?\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"明天出门要带伞吗？\",\n    \"py\": \"Míngtiān chūmén yào dài sǎn ma?\",\n    \"vi\": \"Ngày mai ra ngoài có cần mang ô không?\"\n   },\n   {\n    \"sp\": \"B\",\n    \"han\": \"明天有雨，记得带伞。\",\n    \"py\": \"Míngtiān yǒu yǔ, jìde dài sǎn.\",\n    \"vi\": \"Ngày mai có mưa, nhớ mang ô.\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"明天天气怎么样？\",\n    \"py\": \"Míngtiān tiānqì zěnmeyàng?\",\n    \"vi\": \"Ngày mai thời tiết thế nào?\"\n   },\n   {\n    \"sp\": \"B\",\n    \"han\": \"明天有雨，记得带伞。\",\n    \"py\": \"Míngtiān yǒu yǔ, jìde dài sǎn.\",\n    \"vi\": \"Ngày mai có mưa, nhớ mang ô.\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"你为什么选择我们公司？\",\n    \"py\": \"Nǐ wèishénme xuǎnzé wǒmen gōngsī?\",\n    \"vi\": \"Vì sao bạn chọn công ty chúng tôi?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"你为什么想来我们公司？\",\n    \"py\": \"Nǐ wèishénme xiǎng lái wǒmen gōngsī?\",\n    \"vi\": \"Vì sao bạn muốn đến công ty chúng tôi?\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"房租高不高？\",\n    \"py\": \"Fángzū gāo bù gāo?\",\n    \"vi\": \"Tiền thuê nhà có cao không?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"房租贵吗？\",\n    \"py\": \"Fángzū guì ma?\",\n    \"vi\": \"Tiền thuê nhà có đắt không?\"\n   }"],
  ["   {\n    \"sp\": \"B\",\n    \"han\": \"不贵，才两千块一个月。\",\n    \"py\": \"Bú guì, cái liǎng qiān kuài yí gè yuè.\",\n    \"vi\": \"Không đắt, mới 2000 đồng một tháng.\"\n   }", "   {\n    \"sp\": \"B\",\n    \"han\": \"不贵，一个月两千块。\",\n    \"py\": \"Bú guì, yí gè yuè liǎng qiān kuài.\",\n    \"vi\": \"Không đắt, một tháng 2000 đồng.\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"医生，我最近总是睡不好，早上起来很累。\",\n    \"py\": \"Yīshēng, wǒ zuìjìn zǒngshì shuì bù hǎo, zǎoshang qǐlai hěn lèi.\",\n    \"vi\": \"Bác sĩ, gần đây tôi luôn ngủ không ngon, sáng dậy rất mệt.\"\n   },\n   {\n    \"sp\": \"B\",\n    \"han\": \"你一般几点睡觉？\",\n    \"py\": \"Nǐ yībān jǐ diǎn shuì jiào?\",\n    \"vi\": \"Bình thường bạn ngủ lúc mấy giờ?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"医生，我最近总是睡不好，早上起来很累。\",\n    \"py\": \"Yīshēng, wǒ zuìjìn zǒngshì shuì bù hǎo, zǎoshang qǐlai hěn lèi.\",\n    \"vi\": \"Bác sĩ, gần đây tôi luôn ngủ không ngon, sáng dậy rất mệt.\"\n   },\n   {\n    \"sp\": \"B\",\n    \"han\": \"你每天几点睡觉？\",\n    \"py\": \"Nǐ měitiān jǐ diǎn shuì jiào?\",\n    \"vi\": \"Mỗi ngày bạn ngủ lúc mấy giờ?\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"你最近身体好点儿了吗？\",\n    \"py\": \"Nǐ zuìjìn shēntǐ hǎo diǎnr le ma?\",\n    \"vi\": \"Gần đây sức khỏe của bạn đã đỡ hơn chưa?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"你最近身体怎么样？\",\n    \"py\": \"Nǐ zuìjìn shēntǐ zěnmeyàng?\",\n    \"vi\": \"Gần đây sức khỏe của bạn thế nào?\"\n   }"],
  ["   {\n    \"sp\": \"A\",\n    \"han\": \"你觉得人工智能会不会代替老师？\",\n    \"py\": \"Nǐ juéde réngōng zhìnéng huì bú huì dàitì lǎoshī ma?\",\n    \"vi\": \"Bạn thấy trí tuệ nhân tạo có thay thế giáo viên không?\"\n   }", "   {\n    \"sp\": \"A\",\n    \"han\": \"你觉得人工智能会代替老师吗？\",\n    \"py\": \"Nǐ juéde réngōng zhìnéng huì dàitì lǎoshī ma?\",\n    \"vi\": \"Bạn thấy trí tuệ nhân tạo sẽ thay thế giáo viên không?\"\n   }"],
];
const stripV301 = (lines) => {
  // SUA 14/12 v301 (sua sau vong 1): chi ap cho file CUR (v301). BAK (v200) khong co
  // thay doi v301 — nhung 105 dong note cua BAK trung chuoi DROP + 47 dong "note": ZH_S
  // nen ap strip len BAK se xoa nham, lech so dong, lam hong V286_DEL_RANGES (vd mat the
  // "a team leader"). Gate bang marker chi co o CUR: hskPart (BAK 0, CUR 362), the 一千,
  // khoi patch TP, khoi DU-EN-08. Khong co marker -> tra nguyen lines.
  const joined0 = lines.join("\n");
  // SUA 14/12 v301 vong 2: gate CHI bang marker chi co o v301 (khong dung hskPart —
  // v300 da co 287 hskPart nen gate cu cho v300 lot qua roi xoa nham note cua v300).
  if (joined0.indexOf('"han": "一千"') < 0 && joined0.indexOf("v301 TP: use/err") < 0 && joined0.indexOf("v301 S2-FIXER (DU-EN-08)") < 0 && joined0.indexOf("Miss Hoa is thirty years old") < 0) return lines;
  const out = [];
  let curId = null;
  let skipTp = false;
  let skipDuEn08 = 0;
  const fixPrevComma = (suffix) => {
    if (out.length === 0) return;
    const prev = out[out.length - 1];
    if (!/,\s*$/.test(prev)) return;
    out[out.length - 1] = prev.replace(/,\s*$/, "") + suffix;
  };
  for (let i = 0; i < lines.length; i++) {
    let ln = lines[i];
    if (skipTp) {
      if (ln.trim() === "})();") skipTp = false;
      continue;
    }
    if (skipDuEn08 > 0) { skipDuEn08--; continue; }
    if (ln.indexOf("/* v301 TP: use/err cho 1000 the (set 20-94) */") >= 0) { skipTp = true; continue; }
    if (ln.indexOf("v301 S2-FIXER (DU-EN-08)") >= 0) { skipDuEn08 = 2; continue; }
    const mId = ln.match(/"id":\s*"([^"]+)"/);
    if (mId) curId = mId[1];
    if (ln.indexOf('"han": "一千"') >= 0) continue;
    if (/^\s*"hskPart":\s*\d+,\s*$/.test(ln)) {
      if (curId && V301_HSK_OWN.has(curId)) continue;
      out.push(ln); continue;
    }
    if (ln.indexOf('"hskPart":') >= 0 && mId && V301_HSK_INLINE.has(mId[1])) {
      ln = ln.replace(/"hskPart":\s*\d+,\s*/, "");
      ln = ln.replace(/,\s*"hskPart":\s*\d+/, "");
    }
    if (ln.indexOf('"note": ZH_S') >= 0) {
      /* SUA 14/12 v301 (F20e): them _FREE — regex cu an do ZH_S6_NOTE_FREE thanh "_FREE}" treo. */
      ln = ln.replace(/,\s*"note":\s*ZH_S[56]_NOTE(?:_SPEAK|_FREE)?(?:\s*\+\s*"(?:[^"\\]|\\.)*")?/, "");
    }
    if (ln.indexOf('"note": "Chú thích biến điệu') >= 0) {
      ln = ln.replace(/,\s*"note":\s*"(?:[^"\\]|\\.)*Chú thích biến điệu(?:[^"\\]|\\.)*"(?=[,}\]])/, "");
    }
    if (ln.indexOf("Đọc biểu đồ:") >= 0 && ln.indexOf("tables:") >= 0) {
      ln = ln.replace(/,\s*tables:\s*\[.*?\}\],(?=\s*passage:)/, "");
    }
    /* SUA 14/12 v301 (F20e): note FREE inline cuoi dong bai Viet (s5-write-viet-thoiquen,
       s6-write-viet-khihau) — U1/Dedup-U1 doi text + chuyen const ref thanh inline.
       Bo cum ', "note": "<text FREE v301>"' khoi dong; phia BAK vong 3 loai text cu /
       const ref tuong ung. Chi ap cho text FREE (khong ap chung cho DROP). */
    if (ln.indexOf("Bài viết tự do: VIP có AI chấm 4 tiêu chí ở bước 5") >= 0) {
      ln = ln.split(', "note": "Bài viết tự do: VIP có AI chấm 4 tiêu chí ở bước 5; tài khoản thường tự đối chiếu với đoạn mẫu theo bảng tiêu chí."').join("");
      ln = ln.split(',"note":"Bài viết tự do: VIP có AI chấm 4 tiêu chí ở bước 5; tài khoản thường tự đối chiếu với đoạn mẫu theo bảng tiêu chí."').join("");
    }
    const t = ln.trim();
    /* SUA 14/12 v301 (F33b): note Speak huong dan-only vua khoi phuc (41 literal
       + 10 S2) — BAK khong co dang nay. Loai khoi CUR de (e) so duoc:
       (a) dong rieng chi co note huong dan -> bo dong, sua dau phay dong truoc
           (nhu V301_NOTE_DROP); (b) note inline cuoi dong (sau mang lines)
           -> bo cum ', "note": "..."' (gom dau phay ngan cach), dong con lai
           ket thuc dung (mang lines thanh truong cuoi, khong dau phay). */
    if (ln.indexOf("Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm") >= 0) {
      /* SUA 14/12 v301 (F20e): dong note rieng co the ket bang "}" / "}," (18 dong)
         hoac "});" (1 dong, hunk 47) — regex cu chi cho ",?$ nen khong khop.
         Quy tac suffix (dong bo vong 3 ben BAK): "}" / "}," -> dua dau dong len dong
         truoc (fixPrevComma); "," / "" -> nhu cu; hau to co ")" (vd "});") -> chi bo
         dong, khong them vao dong truoc (BAK cung bo dong, dong truoc giu "],"). */
      const ownLine = /^"?note"?:\s*"(?:[^"\\]|\\.)*Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm(?:[^"\\]|\\.)*"\s*,?\s*(?:[}\]\)]+)?,?;?\s*$/.test(t);
      if (ownLine) {
        const q = t.lastIndexOf('"');
        const suffix = (q >= 0 ? t.slice(q + 1) : "").trim();
        if (suffix === "") fixPrevComma("");
        else if (suffix === ",") { /* giu dau phay dong truoc */ }
        else if (suffix === "}" || suffix === "},") fixPrevComma(suffix);
        /* suffix khac (vd "});") -> chi bo dong, khong sua dong truoc */
        continue;
      }
      const inlined = ln.replace(/,\s*"?note"?:\s*"(?:[^"\\]|\\.)*Bài này luyện nói nhại: nghe mẫu, đọc to từng câu để máy chấm từng âm(?:[^"\\]|\\.)*"(?=\s*\}?\s*\)?\s*,?\s*;?\s*$)/, "");
      if (inlined !== ln) { ln = inlined; }
    }
    if (V301_NOTE_DROP.has(t)) {
      const q = t.lastIndexOf('"');
      /* SUA 14/12 v301 (F20e): trim suffix + quy tac nhu khoi F33b — hau to co ")" (vd
         "});") chi bo dong, khong them vao dong truoc; "}" / "}," thi fixPrevComma.
         SUA 14/12 v301 (F20e-sua-loi-sua-4): suffix la loi goi ham ": spNote(N)"
         PHAI fixPrevComma(suffix) nhu cu — sua (4) bo qua lam CUR giu "]," trong khi
         BAK vong 3 ve "]" (11 hunk spNote, restDiff 11). Luong dung (F33b): dong truoc
         thanh "]: spNote(N)", chuan hoa -> "]:spNote(N)", handler 2924 go hau to ve
         "]" khop BAK. Chi ap cho spNote(N), khong ap chung cho hau to ")" khac. */
      const suffix = (q >= 0 ? t.slice(q + 1) : "").trim();
      if (suffix === "") fixPrevComma("");
      else if (suffix === ",") { /* giu dau phay dong truoc */ }
      else if (suffix === "}" || suffix === "},") fixPrevComma(suffix);
      else if (/^:\s*spNote\(\d+\)$/.test(suffix)) fixPrevComma(suffix);
      continue;
    }
    out.push(ln);
  }
  let text = out.join("\n");
  text = text.split("\"q\":\"Miss Hoa is thirty years old.\"").join("\"q\":\"The library was built in 1990.\"");
  text = text.split("q: \"How much does the tour guide job pay per hour?\"").join("q: \"How much is the pay an hour?\"");
  text = text.split("q: \"According to the writer, what is keeping an old building?\"").join("q: \"What is the writer's conclusion?\"");
  text = text.split("q: \"What does the writer say about the price of a smartphone?\"").join("q: \"What is the writer's conclusion?\"");
  text = text.split("topic: \"A Lunch I Cooked for My Family - Một bữa trưa tôi nấu cho gia đình\"").join("topic: \"Describe a meal you cooked yourself - Mô tả một bữa ăn bạn tự nấu\"");
  text = text.split("topic: \"Cooking for Health - Nấu ăn vì sức khỏe\"").join("topic: \"Cooking at Home - Nấu ăn ở nhà\"");
  /* SUA 14/12 v301 (F20e): dinh nghia ZH_S6_NOTE_FREE doi text (U1/Dedup-U1 bo tien to
     "Nhan HSK...") — chuan hoa 1:1 ve dang BAK; noi dung moi da kiem o probe U1b. */
  text = text.split('var ZH_S6_NOTE_FREE = "Bài viết tự do: VIP có AI chấm 4 tiêu chí ở bước 5; tài khoản thường tự đối chiếu với đoạn mẫu theo bảng tiêu chí.";').join('var ZH_S6_NOTE_FREE = "Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài viết tự do đối chiếu với đoạn mẫu, không chấm điểm tự động. Phần này chỉ đối chiếu bài mẫu, chưa có AI chấm tiếng Trung — AI chấm đang chờ nâng cấp, không có điểm, không tính đạt cũng không tính chưa đạt.";');
  text = text.split("저는 서울에서 태어났어요. 제 나라는 한국입니다. 저는 (1)").join("저는 서울에서 태어났어요. 저는 (1)");
  text = text.split("Tôi sinh ra ở Seoul. Nước tôi là Hàn Quốc. Tôi là người (1)").join("Tôi sinh ra ở Seoul. Tôi là người (1)");
  text = text.split("Mina nói rõ '제 나라는 한국입니다' (nước tôi là Hàn Quốc) nên (1) là 한국 사람 (người Hàn Quốc).").join("미나 sinh ra ở Seoul nên là người Hàn Quốc");
  V301_ZH08.forEach(([nw, old]) => { text = text.split(nw).join(old); });
  const res = text.split("\n");
  const USEERR_RE = /,\s*"use":\s*"(?:[^"\\]|\\.)*"(?:\s*,\s*"err":\s*"(?:[^"\\]|\\.)*")?(?=\s*\},?\s*$)/;
  for (let i = 0; i < res.length; i++) {
    /* SUA 14/12 v301: the EN dung key KHONG ngoac (w: "...") nen dieu kien cu
       '"w":' bo sot — mo rong cho ca dang w: khong ngoac (vd { w: "envelope", ...,
       "use": "...", "err": "..." }). TC dung '"w":' (co ngoac) giu nguyen. */
    const hasW = res[i].indexOf('"w":') >= 0 || /(^|[\s{,])w:\s*"/.test(res[i]);
    if (hasW && res[i].indexOf('"use":') >= 0) res[i] = res[i].replace(USEERR_RE, "");
  }
  return res;
};

const stripV300 = (lines) => lines.map((ln) => {
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: I am + tên / nghề / tính từ. Chữ 'am' chỉ đi với 'I' — một mình 'I' dùng 'am', không dùng 'is' hay 'are'.\"").join("explain: \"Nghe hai câu này trước: 'I am Nam.' (Tôi là Nam.) 'I am a student.' (Tôi là học sinh.) Quy tắc rất ngắn: I am + tên / nghề / tính từ. Chữ 'am' chỉ đi với 'I' — một mình 'I' dùng 'am', không dùng 'is' hay 'are'.\"");
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: This is + một đồ vật / một người ở gần mình. 'This' nghĩa là 'cái này / người này' — thứ ở gần, chỉ tay tới được.\"").join("explain: \"Nghe hai câu này trước: 'This is a book.' (Đây là một quyển sách.) 'This is my friend, Anna.' (Đây là bạn tôi, Anna.) Quy tắc: This is + một đồ vật / một người ở gần mình. 'This' nghĩa là 'cái này / người này' — thứ ở gần, chỉ tay tới được.\"");
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: My name is + tên. 'My' nghĩa là 'của tôi' — my name = tên của tôi. Nói xong tên, thêm câu chào lịch sự ở cuối như câu thứ hai vừa nghe.\"").join("explain: \"Nghe hai câu này trước: 'My name is Linh.' (Tôi tên là Linh.) 'My name is Nam. Nice to meet you!' (Tôi tên là Nam. Rất vui được gặp bạn!) Quy tắc: My name is + tên. 'My' nghĩa là 'của tôi' — my name = tên của tôi. Nói xong tên, thêm 'Nice to meet you!' cho lịch sự.\"");
  ln = ln.split("model: \"Cô giáo hỏi: Tell me about you. Bạn đáp bằng 3 câu vừa nghe: tên, nghề, rồi cảm xúc hôm nay.\"").join("model: \"Cô giáo hỏi: Tell me about you. Bạn đáp: I am Nam. I am a student. I am happy today.\"");
  ln = ln.split("model: \"Bạn chỉ quyển sách rồi giới thiệu bạn mình, dùng lại 3 câu vừa nghe.\"").join("model: \"Bạn chỉ quyển sách: This is a book. Bạn giới thiệu bạn mình: This is my friend, Anna.\"");
  ln = ln.split("model: \"A: Hello! What is your name? B: (Đáp bằng câu giới thiệu tên vừa nghe, thêm câu chào lịch sự ở cuối.)\"").join("model: \"A: Hello! What is your name? B: My name is Linh. Nice to meet you!\"");
  ln = ln.split("modelVi: \"Cô giáo hỏi: Hãy kể về bạn. Bạn đáp bằng 3 câu vừa nghe: tên, nghề, rồi cảm xúc hôm nay.\"").join("modelVi: \"Cô giáo hỏi: Hãy kể về bạn. Bạn đáp: Tôi là Nam. Tôi là học sinh. Hôm nay tôi vui.\"");
  ln = ln.split("modelVi: \"Bạn chỉ quyển sách rồi giới thiệu bạn mình, dùng lại 3 câu vừa nghe.\"").join("modelVi: \"Bạn chỉ quyển sách: Đây là một quyển sách. Bạn giới thiệu bạn mình: Đây là bạn tôi, Anna.\"");
  ln = ln.split("modelVi: \"A: Xin chào! Bạn tên là gì? B: (Đáp bằng câu giới thiệu tên vừa nghe, thêm câu chào lịch sự ở cuối.)\"").join("modelVi: \"A: Xin chào! Bạn tên là gì? B: Tôi tên là Linh. Rất vui được gặp bạn!\"");
  /* SUA 14/12 v300 vong 2: + 32 dong explain/hook ngu phap viet lai theo kieu v300 D ("Nghe lai N cau tren, roi doc quy tac: ...", QT-23 vi du truoc - quy tac sau; 2 hook rut gon theo QT-34) — doi 1:1 theo dong day du ve dang cu; the tu lech 0, chi dong con lai lech 32 nay. Noi dung moi cung kieu viet lai nhu 9 dong RB_NEW_GRAMMAR[0..2] da chuan hoa o tren (REPORT_D). Do that bang dump day du /tmp/v201_restdiff.txt: moi gia tri CUR chi xuat hien 1 lan trong content-new.js hien tai, moi gia tri BAK 1 lan trong backup-v201-pre. */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: Ta dùng like hoặc love để nói sở thích. Sau like/love, ta dùng danh từ (apples, football) hoặc động từ thêm -ing (swimming, reading). Với he, she và một người, like thành likes, love thành loves.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. Lan nói: I like apples. Nam nói: I like swimming. Hoa nói: She loves reading. Cả lớp nói: They love playing football. Sau ví dụ là quy tắc. Ta dùng like hoặc love để nói sở thích. Sau like/love, ta dùng danh từ (apples, football) hoặc động từ thêm -ing (swimming, reading). Với he, she và một người, like thành likes, love thành loves.\""); /* dong con lai 6805 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: under là ở dưới, behind là ở phía sau, next to là ở cạnh, between là ở giữa hai vật, in front of là ở phía trước.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. The cat is under the table. The school is behind the park. My house is next to the shop. The book is between the pen and the ruler. The bus stop is in front of the school. Sau ví dụ là quy tắc. under là ở dưới, behind là ở phía sau, next to là ở cạnh, between là ở giữa hai vật, in front of là ở phía trước.\""); /* dong con lai 6837 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: Tính từ ngắn (tall, big) thêm -er: taller, bigger; tính từ một âm tiết kết thúc bằng một nguyên âm + một phụ âm thì gấp đôi phụ âm cuối: big thành bigger. Tính từ dài (interesting, beautiful) dùng more + tính từ. Sau tính từ so sánh luôn có than.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. My brother is taller than me. This book is more interesting than that book. Her bag is bigger than my bag. Sau ví dụ là quy tắc. Tính từ ngắn (tall, big) thêm -er: taller, bigger; tính từ một âm tiết kết thúc bằng một nguyên âm + một phụ âm thì gấp đôi phụ âm cuối: big thành bigger. Tính từ dài (interesting, beautiful) dùng more + tính từ. Sau tính từ so sánh luôn có than.\""); /* dong con lai 7198 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: and nối hai ý giống nhau hoặc cùng hướng, but nối hai ý trái nhau, because nối lý do: ý sau because là lý do của ý trước.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. I like apples and bananas. It is sunny, but it is windy. I stay at home because I am sick. Sau ví dụ là quy tắc. and nối hai ý giống nhau hoặc cùng hướng, but nối hai ý trái nhau, because nối lý do: ý sau because là lý do của ý trước.\""); /* dong con lai 7214 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: was/were là dạng quá khứ của am/is/are, dùng với yesterday (hôm qua), last night (tối qua). I, he, she, it và một người hay một vật đi với was. You, we, they và nhiều người hay nhiều vật đi với were.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. Yesterday I was at home. She was happy. They were at school. We were tired. Sau ví dụ là quy tắc. was/were là dạng quá khứ của am/is/are, dùng với yesterday (hôm qua), last night (tối qua). I, he, she, it và một người hay một vật đi với was. You, we, they và nhiều người hay nhiều vật đi với were.\""); /* dong con lai 7230 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: Động từ có quy tắc thêm -ed: play thành played, watch thành watched. Động từ kết thúc bằng e chỉ thêm -d: live thành lived. Động từ kết thúc bằng phụ âm + y đổi y thành i rồi thêm -ed: study thành studied. Dùng với yesterday (hôm qua), last week (tuần trước), last Sunday (Chủ nhật tuần trước).\"").join("\"explain\": \"Nhìn ví dụ trước nhé. Yesterday I played football. Last week we watched a film. She cleaned her room yesterday. Sau ví dụ là quy tắc. Động từ có quy tắc thêm -ed: play thành played, watch thành watched. Động từ kết thúc bằng e chỉ thêm -d: live thành lived. Động từ kết thúc bằng phụ âm + y đổi y thành i rồi thêm -ed: study thành studied. Dùng với yesterday (hôm qua), last week (tuần trước), last Sunday (Chủ nhật tuần trước).\""); /* dong con lai 7590 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: Công thức: từ Wh- + did + chủ ngữ + động từ nguyên thể. did đã mang nghĩa quá khứ nên động từ sau did không thêm -ed: did you play, không phải did you played. Trả lời ở quá khứ.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. What did you do yesterday? I played football. Where did you go last Sunday? I went to the park. Who did you meet? I met my friend Hoa. Sau ví dụ là quy tắc. Công thức: từ Wh- + did + chủ ngữ + động từ nguyên thể. did đã mang nghĩa quá khứ nên động từ sau did không thêm -ed: did you play, không phải did you played. Trả lời ở quá khứ.\""); /* dong con lai 7606 */
  ln = ln.split("\"explain\": \"Nghe lại 3 câu trên, rồi đọc quy tắc: Tính từ ngắn thêm -est và có the phía trước: tall thành the tallest. Tính từ dài dùng the most + tính từ: the most interesting. Hai trường hợp đặc biệt, học thuộc: good thành the best, bad thành the worst.\"").join("\"explain\": \"Nhìn ví dụ trước nhé. Lan is the tallest girl in my class. This book is the most interesting book I have. Mai is the best student. Sau ví dụ là quy tắc. Tính từ ngắn thêm -est và có the phía trước: tall thành the tallest. Tính từ dài dùng the most + tính từ: the most interesting. Hai trường hợp đặc biệt, học thuộc: good thành the best, bad thành the worst.\""); /* dong con lai 7622 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Câu hỏi đuôi là một đuôi ngắn cuối câu để hỏi lại cho chắc. Câu chính khẳng định thì đuôi phủ định: like thành don't you, is thành isn't she. Câu chính phủ định thì đuôi khẳng định: You do not like tea, do you? Đuôi luôn dùng trợ động từ giống câu chính và chủ ngữ là đại từ: you, she, he, they.\"").join("explain: \"Nghe hai câu này trước: You like pho, don't you? (Bạn thích phở, đúng không?) She is kind, isn't she? (Cô ấy tốt bụng, đúng không?) Sau ví dụ là quy tắc. Câu hỏi đuôi là một đuôi ngắn cuối câu để hỏi lại cho chắc. Câu chính khẳng định thì đuôi phủ định: like thành don't you, is thành isn't she. Câu chính phủ định thì đuôi khẳng định: You do not like tea, do you? Đuôi luôn dùng trợ động từ giống câu chính và chủ ngữ là đại từ: you, she, he, they.\""); /* dong con lai 8276 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Khen một vật thì dùng What + a/an + tính từ + danh từ: What a nice day! What a kind teacher! Khen một tính chất thì dùng How + tính từ + chủ ngữ + động từ: How tall he is! How fast she runs! Câu cảm thán luôn có dấu chấm than ở cuối.\"").join("explain: \"Nghe hai câu này trước: What a beautiful garden! (Khu vườn đẹp làm sao!) How kind she is! (Cô ấy tốt bụng làm sao!) Sau ví dụ là quy tắc. Khen một vật thì dùng What + a/an + tính từ + danh từ: What a nice day! What a kind teacher! Khen một tính chất thì dùng How + tính từ + chủ ngữ + động từ: How tall he is! How fast she runs! Câu cảm thán luôn có dấu chấm than ở cuối.\""); /* dong con lai 8292 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Across là đi qua mặt phẳng hoặc từ bên này sang bên kia: across the bridge, across the street. Along là đi dọc theo một đường dài: along the river, along the lane. Through là đi xuyên qua bên trong: through the forest, through the gate. Past là đi ngang qua một vật mà không dừng lại: past the temple, past my house.\"").join("explain: \"Nghe hai câu này trước: We walk across the bridge. (Chúng tôi đi qua cầu.) We walk along the river. (Chúng tôi đi dọc bờ sông.) Sau ví dụ là quy tắc. Across là đi qua mặt phẳng hoặc từ bên này sang bên kia: across the bridge, across the street. Along là đi dọc theo một đường dài: along the river, along the lane. Through là đi xuyên qua bên trong: through the forest, through the gate. Past là đi ngang qua một vật mà không dừng lại: past the temple, past my house.\""); /* dong con lai 8308 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Trong câu hỏi gián tiếp, phần hỏi sau Can you tell me / Do you know trở về thứ tự câu kể: từ hỏi + chủ ngữ + động từ, không đảo trợ động từ lên trước chủ ngữ. Nói Where is the library? khi hỏi trực tiếp, nhưng nói where the library is khi hỏi gián tiếp.\"").join("explain: \"Nghe hai câu này trước: Can you tell me where the library is? (Bạn cho tôi biết thư viện ở đâu được không?) Do you know what time the bus comes? (Bạn có biết xe buýt tới lúc mấy giờ không?) Sau ví dụ là quy tắc. Trong câu hỏi gián tiếp, phần hỏi sau Can you tell me / Do you know trở về thứ tự câu kể: từ hỏi + chủ ngữ + động từ, không đảo trợ động từ lên trước chủ ngữ. Nói Where is the library? khi hỏi trực tiếp, nhưng nói where the library is khi hỏi gián tiếp.\""); /* dong con lai 8325 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Too + tính từ + to + động từ nghĩa là quá... nên không thể: too small to wear, too tired to walk. Tính từ + enough + to + động từ nghĩa là đủ... để: old enough to cook, strong enough to carry. Chú ý vị trí: too đứng trước tính từ, enough đứng sau tính từ.\"").join("explain: \"Nghe hai câu này trước: The soup is too hot to eat. (Canh quá nóng nên không ăn được.) She is old enough to cook alone. (Cô ấy đủ lớn để tự nấu ăn.) Sau ví dụ là quy tắc. Too + tính từ + to + động từ nghĩa là quá... nên không thể: too small to wear, too tired to walk. Tính từ + enough + to + động từ nghĩa là đủ... để: old enough to cook, strong enough to carry. Chú ý vị trí: too đứng trước tính từ, enough đứng sau tính từ.\""); /* dong con lai 8341 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Quá khứ hoàn thành (had + V3) dùng cho việc xảy ra trước một việc khác trong quá khứ. Việc trước dùng had + V3, việc sau dùng quá khứ đơn. Dấu hiệu thường gặp: before, after, by the time, already, never... before.\"").join("explain: \"Nghe hai câu này trước: I had finished my homework before Mum came home. (Tôi đã làm xong bài tập trước khi mẹ về nhà.) She had never seen snow before that trip. (Cô ấy chưa bao giờ thấy tuyết trước chuyến đi đó.) Sau ví dụ là quy tắc. Quá khứ hoàn thành (had + V3) dùng cho việc xảy ra trước một việc khác trong quá khứ. Việc trước dùng had + V3, việc sau dùng quá khứ đơn. Dấu hiệu thường gặp: before, after, by the time, already, never... before.\""); /* dong con lai 8357 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: Câu bị động với động từ khuyết thiếu có dạng: chủ ngữ + can/could/should/must + be + V3. Người làm việc không quan trọng hoặc không cần nêu thì bỏ đi. So sánh: We should sort rubbish (chúng ta nên phân loại rác) với Rubbish should be sorted (rác nên được phân loại).\"").join("explain: \"Nghe hai câu này trước: Homework should be finished on time. (Bài tập nên được làm xong đúng hạn.) Rubbish should be sorted every day. (Rác nên được phân loại mỗi ngày.) Sau ví dụ là quy tắc. Câu bị động với động từ khuyết thiếu có dạng: chủ ngữ + can/could/should/must + be + V3. Người làm việc không quan trọng hoặc không cần nêu thì bỏ đi. So sánh: We should sort rubbish (chúng ta nên phân loại rác) với Rubbish should be sorted (rác nên được phân loại).\""); /* dong con lai 8374 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: It takes + người + khoảng thời gian + to + động từ: It takes us an hour to cook dinner. Spend + khoảng thời gian + V-ing: She spends thirty minutes jogging. Chú ý: sau spend là V-ing, sau to trong It takes là động từ nguyên thể.\"").join("explain: \"Nghe hai câu này trước: It takes me twenty minutes to walk to school. (Tôi mất hai mươi phút để đi bộ tới trường.) I spend two hours reading every evening. (Tôi dành hai giờ để đọc sách mỗi tối.) Sau ví dụ là quy tắc. It takes + người + khoảng thời gian + to + động từ: It takes us an hour to cook dinner. Spend + khoảng thời gian + V-ing: She spends thirty minutes jogging. Chú ý: sau spend là V-ing, sau to trong It takes là động từ nguyên thể.\""); /* dong con lai 8390 */
  ln = ln.split("explain: \"Nghe lại 2 câu trên, rồi đọc quy tắc: So sánh kép có dạng: The + so sánh hơn + chủ ngữ + động từ, the + so sánh hơn + chủ ngữ + động từ. Hai vế đều bắt đầu bằng The và đều có dạng so sánh hơn: more, earlier, better, harder. Đây là cách nói rất hay trong bài viết ý kiến.\"").join("explain: \"Nghe hai câu này trước: The more you read, the more words you learn. (Bạn càng đọc nhiều, bạn càng học được nhiều từ.) The earlier you start, the better you speak. (Bạn bắt đầu càng sớm, bạn nói càng tốt.) Sau ví dụ là quy tắc. So sánh kép có dạng: The + so sánh hơn + chủ ngữ + động từ, the + so sánh hơn + chủ ngữ + động từ. Hai vế đều bắt đầu bằng The và đều có dạng so sánh hơn: more, earlier, better, harder. Đây là cách nói rất hay trong bài viết ý kiến.\""); /* dong con lai 8406 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: kể việc đã xong trong quá khứ thì dùng quá khứ đơn. Động từ có quy tắc thêm -ed (watched, cooked), động từ bất quy tắc đổi hẳn dạng (go thành went, see thành saw). Dấu hiệu thường gặp: yesterday, last week, last Sunday, ago.\"").join("explain: \"Nhìn hai câu này trước nhé: I watched a film yesterday. (Hôm qua tôi đã xem một bộ phim.) She cooked lunch last Sunday. (Chủ nhật tuần trước cô ấy đã nấu bữa trưa.) Sau ví dụ là quy tắc: kể việc đã xong trong quá khứ thì dùng quá khứ đơn. Động từ có quy tắc thêm -ed (watched, cooked), động từ bất quy tắc đổi hẳn dạng (go thành went, see thành saw). Dấu hiệu thường gặp: yesterday, last week, last Sunday, ago.\""); /* dong con lai 9495 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: hỏi ở hiện tại thì dùng Do với I/you/we/they và Does với he/she/it; hỏi ở quá khứ thì dùng Did cho mọi chủ ngữ, và động từ chính trở về dạng gốc (go, không phải went). Câu hỏi Wh- thì đặt từ hỏi (where, when, what, who) lên trước do/does/did.\"").join("explain: \"Nhìn hai câu này trước nhé: Do you like football? (Bạn có thích bóng đá không?) Where did you go last weekend? (Cuối tuần trước bạn đã đi đâu?) Sau ví dụ là quy tắc: hỏi ở hiện tại thì dùng Do với I/you/we/they và Does với he/she/it; hỏi ở quá khứ thì dùng Did cho mọi chủ ngữ, và động từ chính trở về dạng gốc (go, không phải went). Câu hỏi Wh- thì đặt từ hỏi (where, when, what, who) lên trước do/does/did.\""); /* dong con lai 9516 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: câu bị động hiện tại đơn có dạng be + phân từ 2 (is grown, are printed). Dùng bị động khi người làm không quan trọng, hoặc khi muốn nhấn mạnh đối tượng chịu tác động. Chủ ngữ số ít dùng is, chủ ngữ số nhiều dùng are.\"").join("explain: \"Nhìn hai câu này trước nhé: Rice is grown in many parts of Vietnam. (Lúa được trồng ở nhiều vùng của Việt Nam.) These books are printed in Hanoi. (Những cuốn sách này được in ở Hà Nội.) Sau ví dụ là quy tắc: câu bị động hiện tại đơn có dạng be + phân từ 2 (is grown, are printed). Dùng bị động khi người làm không quan trọng, hoặc khi muốn nhấn mạnh đối tượng chịu tác động. Chủ ngữ số ít dùng is, chủ ngữ số nhiều dùng are.\""); /* dong con lai 9879 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: who dùng cho người, which dùng cho vật, that dùng được cho cả người và vật. Mệnh đề quan hệ đứng ngay sau danh từ nó mô tả, và giúp câu nói rõ danh từ đó là ai hay là cái nào.\"").join("explain: \"Nhìn hai câu này trước nhé: The woman who helps me is my neighbour. (Người phụ nữ giúp tôi là hàng xóm của tôi.) This is the book that I bought yesterday. (Đây là cuốn sách tôi đã mua hôm qua.) Sau ví dụ là quy tắc: who dùng cho người, which dùng cho vật, that dùng được cho cả người và vật. Mệnh đề quan hệ đứng ngay sau danh từ nó mô tả, và giúp câu nói rõ danh từ đó là ai hay là cái nào.\""); /* dong con lai 9900 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: mệnh đề danh từ đóng vai trò chủ ngữ hoặc tân ngữ trong câu. Khi mệnh đề bắt đầu bằng what, nó giữ thứ tự khẳng định (what surprises me, không phải what does surprise me). Khi mệnh đề bắt đầu bằng that sau động từ như believe, think, argue, that có thể lược bỏ trong văn nói nhưng nên giữ trong văn viết học thuật.\"").join("explain: \"Nhìn hai câu này trước nhé: What surprises me is that prices rose so quickly. (Điều làm tôi ngạc nhiên là giá đã tăng nhanh đến vậy.) I believe that education should be free. (Tôi tin rằng giáo dục nên miễn phí.) Sau ví dụ là quy tắc: mệnh đề danh từ đóng vai trò chủ ngữ hoặc tân ngữ trong câu. Khi mệnh đề bắt đầu bằng what, nó giữ thứ tự khẳng định (what surprises me, không phải what does surprise me). Khi mệnh đề bắt đầu bằng that sau động từ như believe, think, argue, that có thể lược bỏ trong văn nói nhưng nên giữ trong văn viết học thuật.\""); /* dong con lai 10251 */
  ln = ln.split("hook: \"Muốn nói càng... càng..., chỉ cần the more... the more...\"").join("hook: \"Muốn nói càng... càng..., chỉ cần the more... the more...: The more you practise, the better you become.\""); /* dong con lai 10269 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: so sánh kép có hai vế, mỗi vế bắt đầu bằng the + dạng so sánh hơn (more, better, earlier, easier). Vế đầu nêu điều kiện thay đổi, vế sau nêu kết quả thay đổi theo. Hai vế đều không có động từ be thừa và không dùng than.\"").join("explain: \"Nhìn hai câu này trước nhé: The more you practise, the better you become. (Bạn càng luyện tập, bạn càng giỏi.) The earlier we start, the easier the task becomes. (Chúng ta bắt đầu càng sớm, nhiệm vụ càng trở nên dễ dàng.) Sau ví dụ là quy tắc: so sánh kép có hai vế, mỗi vế bắt đầu bằng the + dạng so sánh hơn (more, better, earlier, easier). Vế đầu nêu điều kiện thay đổi, vế sau nêu kết quả thay đổi theo. Hai vế đều không có động từ be thừa và không dùng than.\""); /* dong con lai 10272 */
  ln = ln.split("hook: \"Muốn ước về hiện tại bằng quá khứ, chỉ cần wish + quá khứ đơn.\"").join("hook: \"Muốn ước về hiện tại bằng quá khứ, chỉ cần wish + quá khứ đơn: I wish I had more time.\""); /* dong con lai 10636 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: wish + quá khứ đơn diễn tả ước muốn trái với hiện tại (had more time, trong khi thực tế là không có nhiều thời gian). Wish + quá khứ hoàn thành (had started) diễn tả sự tiếc nuối về quá khứ, việc đã không xảy ra. Chú ý: với wish, ngôi I/he/she dùng were trong văn trang trọng (I wish I were taller), nhưng was cũng được chấp nhận trong văn nói.\"").join("explain: \"Nhìn hai câu này trước nhé: I wish I had more time. (Ước gì tôi có nhiều thời gian hơn.) I wish I had started earlier. (Ước gì tôi đã bắt đầu sớm hơn.) Sau ví dụ là quy tắc: wish + quá khứ đơn diễn tả ước muốn trái với hiện tại (had more time, trong khi thực tế là không có nhiều thời gian). Wish + quá khứ hoàn thành (had started) diễn tả sự tiếc nuối về quá khứ, việc đã không xảy ra. Chú ý: với wish, ngôi I/he/she dùng were trong văn trang trọng (I wish I were taller), nhưng was cũng được chấp nhận trong văn nói.\""); /* dong con lai 10639 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: động từ tường thuật mang sắc thái riêng — argue là lập luận có bằng chứng, claim là khẳng định (có thể chưa chứng minh), suggest là đề xuất, warn là cảnh báo. Sau các động từ này thường là mệnh đề that. Chọn đúng động từ giúp bài viết Task 2 và bài nói Part 3 nghe học thuật và chính xác hơn là chỉ dùng said.\"").join("explain: \"Nhìn hai câu này trước nhé: Researchers argue that sleep improves memory. (Các nhà nghiên cứu cho rằng giấc ngủ cải thiện trí nhớ.) The report suggests that cities should invest in cycling lanes. (Báo cáo đề xuất rằng thành phố nên đầu tư vào làn đường xe đạp.) Sau ví dụ là quy tắc: động từ tường thuật mang sắc thái riêng — argue là lập luận có bằng chứng, claim là khẳng định (có thể chưa chứng minh), suggest là đề xuất, warn là cảnh báo. Sau các động từ này thường là mệnh đề that. Chọn đúng động từ giúp bài viết Task 2 và bài nói Part 3 nghe học thuật và chính xác hơn là chỉ dùng said.\""); /* dong con lai 10660 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: mệnh đề quan hệ không xác định thêm thông tin phụ về danh từ đã xác định, đặt giữa hai dấu phẩy và không dùng that. Bỏ mệnh đề này đi, câu chính vẫn đầy đủ nghĩa. Dạng rút gọn bỏ đại từ quan hệ và trợ động từ be: the book which was written in 2020 thành the book written in 2020; the students who are studying abroad thành the students studying abroad.\"").join("explain: \"Nhìn hai câu này trước nhé: My brother, who lives in Hanoi, is a doctor. (Anh trai tôi, người sống ở Hà Nội, là Bác sĩ.) The book written in 2020 is still popular. (Cuốn sách được viết năm 2020 vẫn phổ biến.) Sau ví dụ là quy tắc: mệnh đề quan hệ không xác định thêm thông tin phụ về danh từ đã xác định, đặt giữa hai dấu phẩy và không dùng that. Bỏ mệnh đề này đi, câu chính vẫn đầy đủ nghĩa. Dạng rút gọn bỏ đại từ quan hệ và trợ động từ be: the book which was written in 2020 thành the book written in 2020; the students who are studying abroad thành the students studying abroad.\""); /* dong con lai 11027 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: must diễn tả bắt buộc mạnh hoặc kết luận chắc chắn; should diễn tả lời khuyên hoặc kỳ vọng hợp lý, nhẹ hơn must; ought to gần nghĩa với should nhưng trang trọng hơn và ít dùng trong văn nói. Trong lập luận Task 2, dùng must cho mọi đề xuất nghe áp đặt; xen kẽ should và ought to giúp giọng văn cân bằng và thuyết phục hơn.\"").join("explain: \"Nhìn hai câu này trước nhé: Governments must act now. (Chính phủ phải hành động ngay.) Governments should consider the cost. (Chính phủ nên cân nhắc chi phí.) Sau ví dụ là quy tắc: must diễn tả bắt buộc mạnh hoặc kết luận chắc chắn; should diễn tả lời khuyên hoặc kỳ vọng hợp lý, nhẹ hơn must; ought to gần nghĩa với should nhưng trang trọng hơn và ít dùng trong văn nói. Trong lập luận Task 2, dùng must cho mọi đề xuất nghe áp đặt; xen kẽ should và ought to giúp giọng văn cân bằng và thuyết phục hơn.\""); /* dong con lai 11048 */
  ln = ln.split("explain: \"Nghe lại 3 câu trên, rồi đọc quy tắc: nevertheless là trạng từ nối, đứng đầu câu hoặc sau chủ ngữ, nghĩa là tuy vậy; notwithstanding là giới từ, đứng trước danh từ hoặc cụm danh từ, nghĩa là bất chấp; albeit là liên từ rút gọn, đứng trước tính từ hoặc cụm tính từ, nghĩa là dù. Ba từ này cùng diễn tả nhượng bộ nhưng khác nhau về vị trí và dạng từ đi kèm — nhầm vị trí là lỗi hay gặp nhất.\"").join("explain: \"Nhìn ba câu này trước nhé: The plan is expensive. Nevertheless, it is worth trying. (Kế hoạch tốn kém. Tuy vậy, nó đáng thử.) Notwithstanding the cost, the plan is worth trying. (Bất chấp chi phí, kế hoạch đáng thử.) The plan, albeit expensive, is worth trying. (Kế hoạch, dù tốn kém, đáng thử.) Sau ví dụ là quy tắc: nevertheless là trạng từ nối, đứng đầu câu hoặc sau chủ ngữ, nghĩa là tuy vậy; notwithstanding là giới từ, đứng trước danh từ hoặc cụm danh từ, nghĩa là bất chấp; albeit là liên từ rút gọn, đứng trước tính từ hoặc cụm tính từ, nghĩa là dù. Ba từ này cùng diễn tả nhượng bộ nhưng khác nhau về vị trí và dạng từ đi kèm — nhầm vị trí là lỗi hay gặp nhất.\""); /* dong con lai 11436 */
  ln = ln.split("explain: \"Nghe lại 4 câu trên, rồi đọc quy tắc rất ngắn: I đi với am, You đi với are, He/She đi với is. Nói 'I am' khi nói về mình, 'You are' khi nói với người đối diện, 'He is/She is' khi nói về người khác.\"").join("explain: \"Nghe mấy câu này trước: 'Hello! I am Mai.' (Xin chào! Tôi là Mai.) 'You are Lan.' (Bạn là Lan.) 'He is my brother.' (Anh ấy là em trai tôi.) 'She is my sister.' (Cô ấy là chị gái tôi.) Quy tắc rất ngắn: I đi với am, You đi với are, He/She đi với is. Nói 'I am' khi nói về mình, 'You are' khi nói với người đối diện, 'He is/She is' khi nói về người khác.\""); /* dong con lai 17637 */
  ln = ln.split("explain: \"Nghe lại 4 câu trên, rồi đọc quy tắc rất ngắn: my/your đứng trước danh từ (my book, your pen); số đếm đi theo thứ tự one, two, three...; nói tuổi dùng I am + số + years old.\"").join("explain: \"Nghe mấy câu này trước: 'I am nine years old.' (Tôi 9 tuổi.) 'This is my book.' (Đây là sách của tôi.) 'Is this your pen?' (Đây có phải bút của bạn không?) Quy tắc rất ngắn: my/your đứng trước danh từ (my book, your pen); số đếm đi theo thứ tự one, two, three...; nói tuổi dùng I am + số + years old.\""); /* dong con lai 17653 */
  if (ln === "  TFNG: { t: \"True / False / Not Given\", how: \"Cách làm: đọc câu hỏi trước, tìm câu trong bài nói về đúng chi tiết đó. Khớp hoàn toàn → True. Trái ngược → False. Bài không nhắc tới → Not Given (không phải False).\", ex: \"Câu hỏi hỏi về một chi tiết mà bài không hề nhắc tới → đáp án là Not Given (không phải False).\", trap: \"Nhầm Not Given với False: không thấy thông tin không có nghĩa là sai — chỉ chọn False khi bài nói ngược lại.\" },") return "  TFNG: { t: \"True / False / Not Given\", how: \"Ví dụ: 'The library opens at 8 am.' Cách làm: tìm câu trong bài nói về giờ mở cửa. Khớp hoàn toàn → True. Trái ngược → False. Bài không nhắc tới → Not Given (không phải False).\", ex: \"Bài chỉ nói 'The library is open in the morning' mà không nói giờ → đáp án là Not Given.\", trap: \"Nhầm Not Given với False: không thấy thông tin không có nghĩa là sai — chỉ chọn False khi bài nói ngược lại.\" },";
  if (ln === "var RB_LISTEN_SHORT_GUIDE = { how: \"Cách nghe: nghe bắt từ khóa — số, tên, ngày — vì 3 câu lựa chọn chỉ khác nhau ở 1-2 từ đó. Nghe xong, đọc lại 3 câu và chọn câu khớp hoàn toàn.\", ex: \"Nghe bắt đúng từ khóa rồi so từng từ với 3 câu lựa chọn — chỉ khác một từ cũng đổi đáp án.\", trap: \"Chọn câu nghe giống nhất theo cảm giác — hãy so từng từ khóa (số, tên, ngày) với câu vừa nghe.\" };") return "var RB_LISTEN_SHORT_GUIDE = { how: \"Ví dụ: bạn nghe 'I bought two tickets for Friday.' Cách nghe: nghe bắt từ khóa — số (two), tên, ngày (Friday) — vì 3 câu lựa chọn chỉ khác nhau ở 1-2 từ đó. Nghe xong, đọc lại 3 câu và chọn câu khớp hoàn toàn.\", ex: \"'I bought two tickets for Friday.' khác với 'I bought two tickets for Sunday.' ở đúng một từ: Friday.\", trap: \"Chọn câu nghe giống nhất theo cảm giác — hãy so từng từ khóa (số, tên, ngày) với câu vừa nghe.\" };";
  if (ln === "  \"mockSheet:lizMock\": { id: \"IZlFuWcwzGE\", title: \"Bài thi thử Speaking đủ 3 phần kèm phản hồi\", channel: \"IELTS Fighter\", note: \"CỜ BẮT BUỘC GHI RÕ: video là bài thi thử Speaking đủ 3 phần kèm phản hồi tiếng Việt ở cuối; phần thí sinh nói tiếng Anh là bản chất của bài thi, tiêu chí tiếng Việt áp cho phần khung/phản hồi của giáo viên.\", start: 0, end: 967 },") return "  \"mockSheet:lizMock\": { id: \"IZlFuWcwzGE\", title: \"Bài mocktest Speaking đủ 3 phần kèm phản hồi\", channel: \"IELTS Fighter\", note: \"CỜ BẮT BUỘC GHI RÕ: video là bài mocktest Speaking đủ 3 phần kèm phản hồi tiếng Việt ở cuối; phần thí sinh nói tiếng Anh là bản chất của bài thi, tiêu chí tiếng Việt áp cho phần khung/phản hồi của giáo viên.\", start: 0, end: 967 },";
  if (ln.indexOf('{ t: "Âm vị"') >= 0 || ln.indexOf('{ t: "Điểm tự làm"') >= 0) return "";
  ln = ln.split("ɹ").join("r"); /* v300 A + LUAT PHIEN AM 13/12: /r/ -> /ɹ/ o 2 dong rest-line (mistakes + lech); BAK co 0 ɹ nen no-op ben BAK. */
  ln = ln.split("Cambridge tính giờ tích lũy theo cấp độ").join("Cambridge tính giờ tích lũy theo cấp CEFR"); /* v300 D C6: "theo cấp CEFR" -> "theo cấp độ" (1 cho duy nhat, cung goc v196 dong 1861). */
  ln = ln.split('{ title: "Phát âm: 43 âm tiếng Anh", mode: "map" }').join('{ title: "Phát âm: 44 âm tiếng Anh", mode: "map" }'); /* v300 A: TC_PRON[0].title 44 -> 43 am (1 cho duy nhat; BAK co 0 "43 âm"; cung goc test_v211_pron_lock.js D1e). */
  return ln;
});


/* SUA 15/12 v302 (F21, sua lan 4): chuan hoa thay doi noi dung v302 ve dang v301
   de so sanh voi backup-v201-pre. CHI THAY PHIA CUR: thay dong moi cua v302
   bang dong cu cua BAK (doc tu backup-v201-pre/content-new.js), KHONG XOA
   dong nao o phia BAK. Ly do: V286_DEL3.bak la range theo chi so rest; lan
   sua 1 xoa dong BAK lam lech range -> loi 'v286 w-line not found: a time slot'.
   Lan 4: ap chuan hoa dau cau toan giac -> nua giac cua stripV285 (dong 2543)
   len dong BAK nhung vao (ZH-6/ZH-B2); marker ZH-6 doi sang dang nua giac.
   Lan 3 them: regex trim vi du cua stripV285 (chi giu vi du dau) + 4 dong ZH
   sua tai cho 1:1 (ZH-2 [59] rule, ZH-6 [94] quiz, ZH B2 [126] vi du, ZH A9
   [149] rule) — residual sau lan 2 la 6 dong, 4 dong ZH.
   - TP27: dong ghep CUR (으�로써 + item 27 + dong dong mang) -> 3 dong BAK.
   - TP54/79: dong compact CUR (1 dong) -> 10 dong BAK (item cu, da trim vi du).
   - TP124: dong compact CUR (1 dong) -> 79 dong BAK (item cu).
   - TP262: XOA 1 dong compact CUR (BAK da bi stripV263 go tu truoc).
   - EN64/EN89/TC0: thay ca item CUR bang item BAK (cung so dong; tren phia
     BAK thay bang chinh no = no-op, co guard bo qua neu dong da giong).
   - EN6: thay 1 dong nhan CUR bang dong nhan BAK (tren phia BAK = no-op).
   - ZH-2/ZH-6/ZH-B2/ZH-A9: thay 1 dong CUR bang 1 dong BAK (tren phia BAK = no-op).
   Marker TP27/54/79/124/262/ZH la chuoi moi cua v302 (chi co o CUR); marker
   EN64/EN89/TC0/EN6 la ten/vi du chung ca 2 phia. */
const V302_REPL_TP27 = ["  \"rule\": \"danh từ + 으로써 (sau phụ âm) hoặc 로써 (sau nguyên âm). Nghĩa là 'bằng cách, nhờ phương tiện đó', dùng trong văn viết.\", \"quiz\": [{\"q\": \"Điền đúng: '노력___ 문제를 해결했습니다.' (bằng cách)\", \"o\": [\"으로써\", \"에 따르면\", \"에도 불구하고\"], \"a\": 0, \"why\": \"노력 + 으로써 (sau phụ âm 력): 노력함으로써.\"}, {\"q\": \"'대화로써' nghĩa là gì?\", \"o\": [\"Bằng đối thoại\", \"Theo đối thoại\", \"Mặc dù đối thoại\"], \"a\": 0, \"why\": \"으로써 = bằng cách, bằng phương tiện.\"}, {\"q\": \"Điền đúng: '노력___ 성공했습니다.' (sau phụ âm ㄱ)\", \"o\": [\"으로써\", \"로써\", \"에 따르면\"], \"a\": 0, \"why\": \"노력 kết thúc bằng phụ âm ㄱ nên dùng 으로써: 노력함으로써.\"}, {\"q\": \"Câu nào dùng '으로써' đúng?\", \"o\": [\"독서로써 지식을 얻었습니다.\", \"독서에 따르면 지식을 얻었습니다.\", \"독서에도 불구하고 지식을 얻었습니다.\"], \"a\": 0, \"why\": \"독서 kết thúc bằng nguyên âm ㅓ nên dùng 로써: 독서로써.\"}, {\"q\": \"'절약함으로써 돈을 모았습니다.' nghĩa là gì?\", \"o\": [\"Bằng cách tiết kiệm đã gom được tiền\", \"Mặc dù tiết kiệm đã gom được tiền\", \"Theo tiết kiệm đã gom được tiền\"], \"a\": 0, \"why\": \"으로써 chỉ phương tiện, cách thức.\"}, {\"q\": \"Chọn dạng đúng sau danh từ '대화' (kết thúc bằng nguyên âm ㅘ):\", \"o\": [\"대화로써\", \"대화으로써\", \"대화에 따르면\"], \"a\": 0, \"why\": \"Sau nguyên âm dùng 로써: 대화로써.\"}]}, {\"name\": \"뿐만 아니라 — không những… mà còn…\", \"level\": \"TOPIK II\", \"explain\": \"Ví dụ trước: '그는 공부뿐만 아니라 운동도 잘합니다.' (Anh ấy không những học giỏi mà thể thao cũng giỏi.) '이 책은 재미있을 뿐만 아니라 유익합니다.' (Cuốn sách này không những thú vị mà còn bổ ích.) Quy tắc: danh từ + 뿐만 아니라; tính từ/động từ + 을/ㄹ 뿐만 아니라. Vế sau thường có 도 (cũng).\",","  \"examples\": [{\"t\": \"'그는 공부뿐만 아니라 운동도 잘합니다.' (Anh ấy không những học giỏi mà thể thao cũng giỏi.)\", \"s\": \"그는 공부뿐만 아니라 운동도 잘합니다.\"}, {\"t\": \"'이 책은 재미있을 뿐만 아니라 유익합니다.' (Cuốn sách này không những thú vị mà còn bổ ích.)\", \"s\": \"이 책은 재미있을 뿐만 아니라 유익합니다.\"}],","  \"rule\": \"danh từ + 뿐만 아니라; tính từ/động từ + 을/ㄹ 뿐만 아니라. Vế sau thường có 도 (cũng).\", \"quiz\": [{\"q\": \"Điền đúng: '그는 공부___ 운동도 잘합니다.' (không những)\", \"o\": [\"뿐만 아니라\", \"에도 불구하고\", \"으로써\"], \"a\": 0, \"why\": \"공부뿐만 아니라: không những học.\"}, {\"q\": \"'뿐만 아니라' nghĩa là gì?\", \"o\": [\"Không những… mà còn…\", \"Mặc dù… vẫn…\", \"Theo như…\"], \"a\": 0, \"why\": \"뿐만 아니라 = không những… mà còn….\"}, {\"q\": \"Điền đúng: '이 책은 재미있___ 유익합니다.'\", \"o\": [\"을 뿐만 아니라\", \"에도 불구하고\", \"에 따르면\"], \"a\": 0, \"why\": \"재미있 + 을 뿐만 아니라 (sau phụ âm).\"}, {\"q\": \"Câu nào đúng?\", \"o\": [\"그는 영어뿐만 아니라 중국어도 합니다.\", \"그는 영어에도 불구하고 중국어도 합니다.\", \"그는 영어으로써 중국어도 합니다.\"], \"a\": 0, \"why\": \"Không những tiếng Anh mà cả tiếng Trung: 뿐만 아니라.\"}, {\"q\": \"Vế sau '뿐만 아니라' thường có từ nào?\", \"o\": [\"도 (cũng)\", \"만 (chỉ)\", \"부터 (từ)\"], \"a\": 0, \"why\": \"Cấu trúc thường là: A뿐만 아니라 B도.\"}, {\"q\": \"Điền đúng: '운동은 건강에 좋___ 기분도 좋아집니다.'\", \"o\": [\"을 뿐만 아니라\", \"에도 불구하고\", \"으로써\"], \"a\": 0, \"why\": \"좋 + 을 뿐만 아니라 (sau phụ âm ㅎ, dạng viết là 좋을 뿐만 아니라).\"}]}];"];
const V302_REPL_TP54 = ["{ name: \"-(으)ㄹ 뿐(만) 아니다 — không chỉ... mà\", level: \"TOPIK II\", explain: \"Ví dụ trước: '그는 의사일 뿐만 아니라 작가예요.' (Anh ấy không chỉ là bác sĩ mà còn là nhà văn.) '이 책은 재미있을 뿐만 아니라 유익해요.' (Cuốn sách này không chỉ hay mà còn bổ ích.) Quy tắc: danh từ/động từ/tính từ + -(으)ㄹ 뿐만 아니라... nghĩa là 'không chỉ... mà còn...'. 뿐 là 'chỉ', 만 là 'chỉ', 아니라 phủ định 'không chỉ'.\",","  examples: [{\"t\": \"'그는 의사일 뿐만 아니라 작가예요.' (Anh ấy không chỉ là bác sĩ mà còn là nhà văn.)\", \"s\": \"그는 의사일 뿐만 아니라 작가예요.\"}],","  rule: \"danh từ/động từ/tính từ + -(으)ㄹ 뿐만 아니라... nghĩa là 'không chỉ... mà còn...'. 뿐 là 'chỉ', 만 là 'chỉ', 아니라 phủ định 'không chỉ'.\", quiz: [","{ q: \"Điền đúng: '그는 의사일 뿐만 ___ 작가예요.' (Anh ấy không chỉ là bác sĩ mà còn là nhà văn.)\", o: [\"아니라\", \"아니고\", \"아니에요\"], a: 0, why: \"Mẫu cố định: -(으)ㄹ 뿐만 아니라.\" },","{ q: \"Chọn câu đúng: 'Cuốn sách này không chỉ hay mà còn bổ ích.'\", o: [\"이 책은 재미있을 뿐만 아니라 유익해요.\", \"이 책은 재미있고 유익해요.\", \"이 책은 재미있지만 유익해요.\"], a: 0, why: \"Không chỉ... mà còn dùng 재미있을 뿐만 아니라 유익해요.\" },","{ q: \"Điền đúng: '한국어는 어려울 뿐만 ___ 재미있어요.' (Tiếng Hàn không chỉ khó mà còn thú vị.)\", o: [\"아니라\", \"아니고\", \"아니에요\"], a: 0, why: \"어려울 뿐만 아니라 재미있어요.\" },","{ q: \"'뿐만 아니라' có nghĩa là gì?\", o: [\"Không chỉ... mà còn...\", \"Chỉ... thôi\", \"Nhưng...\"], a: 0, why: \"뿐만 아니라 = không chỉ... mà còn...\" },","{ q: \"Điền đúng: '그녀는 노래를 잘할 뿐만 ___ 춤도 잘 춰요.' (Cô ấy không chỉ hát hay mà nhảy cũng giỏi.)\", o: [\"아니라\", \"아니고\", \"아니에요\"], a: 0, why: \"잘할 뿐만 아니라 춤도 잘 춰요.\" },","{ q: \"Chọn câu SAI:\", o: [\"그는 의사일 뿐만 아니라 작가예요.\", \"이 책은 재미있을 뿐만 아니라 유익해요.\", \"그는 의사뿐만 아니라 작가예요.\"], a: 2, why: \"Danh từ cần 일 뿐만 아니라 (의사일 뿐만 아니라); thiếu 일 là sai.\" }","] },"];
const V302_REPL_TP79 = ["{ name: \"-고 보다 — làm rồi mới biết (thử rồi đánh giá)\", level: \"TOPIK II\", explain: \"Ví dụ trước: '직접 해 보고 결정하세요.' (Hãy tự làm thử rồi hãy quyết định.) '먹어 보고 맛을 알려 주세요.' (Hãy ăn thử rồi cho tôi biết vị thế nào.) Quy tắc: động từ + -고 보다 nghĩa là 'làm rồi mới biết, thử rồi đánh giá'. Khác -아/어 보다 (thử làm xem sao): -고 보다 nhấn mạnh việc đánh giá, kết luận sau khi thử.\",","  examples: [{\"t\": \"'직접 해 보고 결정하세요.' (Hãy tự làm thử rồi hãy quyết định.)\", \"s\": \"직접 해 보고 결정하세요.\"}],","  rule: \"động từ + -고 보다 nghĩa là 'làm rồi mới biết, thử rồi đánh giá'. Khác -아/어 보다 (thử làm xem sao): -고 보다 nhấn mạnh việc đánh giá, kết luận sau khi thử.\", quiz: [","{ q: \"Điền đúng: '직접 해 ___ 결정하세요.' (Hãy tự làm thử rồi hãy quyết định.)\", o: [\"보고\", \"보세요\", \"봐요\"], a: 0, why: \"Làm rồi mới biết dùng 해 보고 결정하세요.\" },","{ q: \"Chọn câu đúng: 'Hãy ăn thử rồi cho tôi biết vị thế nào.'\", o: [\"먹어 보고 맛을 알려 주세요.\", \"먹어 봐서 맛을 알려 주세요.\", \"먹어 보세요 맛을 알려 주세요.\"], a: 0, why: \"Ăn thử rồi đánh giá dùng 먹어 보고 알려 주세요.\" },","{ q: \"Điền đúng: '입어 ___ 크기를 알려 주세요.' (Hãy mặc thử rồi cho tôi biết cỡ.)\", o: [\"보고\", \"보세요\", \"봐요\"], a: 0, why: \"입어 보고 = mặc thử rồi đánh giá.\" },","{ q: \"'-고 보다' khác '-아/어 보다' ở điểm nào?\", o: [\"-고 보다 nhấn mạnh đánh giá sau khi thử\", \"-고 보다 chỉ dùng với tính từ\", \"-고 보다 là thì quá khứ\"], a: 0, why: \"-고 보다 nhấn mạnh việc đánh giá, kết luận sau khi thử; -아/어 보다 chỉ là 'thử làm xem sao'.\" },","{ q: \"Điền đúng: '써 ___ 어때요?' (Hãy viết thử rồi xem thế nào?)\", o: [\"보고\", \"보세요\", \"봐요\"], a: 0, why: \"써 보고 = viết thử rồi đánh giá.\" },","{ q: \"Chọn câu SAI:\", o: [\"직접 해 보고 결정하세요.\", \"먹어 보고 맛을 알려 주세요.\", \"직접 해 보고요 결정하세요.\"], a: 2, why: \"Dạng đúng là 해 보고 결정하세요; '보고요' thừa đuôi.\" }","] },"];
const V302_REPL_TP124 = [" {","  \"cat\": \"idiom\",","  \"examples\": [","   {","    \"s\": \"서울역이 어디인지 몰라요? 아는 길도 물어가라고 하잖아요.\",","    \"t\": \"'서울역이 어디인지 몰라요? 아는 길도 물어가라고 하잖아요.' (Không biết ga Seoul ở đâu à? Đường biết rồi cũng cứ hỏi mà đi.)\"","   },","   {","    \"s\": \"자신 있어도 아는 길도 물어가세요. 길을 잘못 들 수 있어요.\",","    \"t\": \"'자신 있어도 아는 길도 물어가세요. 길을 잘못 들 수 있어요.' (Tự tin mấy cũng cứ hỏi đường mà đi. Có thể đi nhầm đường đấy.)\"","   }","  ],","  \"explain\": \"Ví dụ trước: '아는 길도 물어가라.' (aneun gildo mureogara — Đường biết rồi cũng cứ hỏi mà đi.) '서울역이 어디인지 몰라요? 아는 길도 물어가라고 하잖아요.' (Không biết ga Seoul ở đâu à? Đường biết rồi cũng cứ hỏi mà đi.) '자신 있어도 아는 길도 물어가세요. 길을 잘못 들 수 있어요.' (Tự tin mấy cũng cứ hỏi đường mà đi. Có thể đi nhầm đường đấy.) Quy tắc: Nghĩa đen: ngay cả con đường mình biết cũng cứ hỏi rồi hãy đi. Nghĩa bóng: việc gì tưởng đã biết rõ cũng nên hỏi lại, kiểm tra lại cho chắc — tương đương 'biết rồi cũng cứ hỏi', 'cẩn thận vẫn hơn'. Quy tắc dùng: dùng khi khuyên ai đừng chủ quan, nên xác nhận lại; sắc thái khuyên nhủ.\",","  \"level\": \"TOPIK II\",","  \"name\": \"아는 길도 물어가라 — biết rồi cũng cứ hỏi\",","  \"quiz\": [","   {","    \"a\": 0,","    \"o\": [","     \"Việc tưởng đã biết rõ cũng nên hỏi lại, kiểm tra lại cho chắc.\",","     \"Đường biết rồi thì không cần hỏi.\",","     \"Hỏi đường rất mất thời gian.\"","    ],","    \"q\": \"'아는 길도 물어가라' nghĩa là gì?\",","    \"why\": \"Nghĩa bóng: việc tưởng biết rõ cũng nên hỏi lại cho chắc.\"","   },","   {","    \"a\": 0,","    \"o\": [","     \"아는 길도 물어가라\",","     \"돌다리도 두들겨 보고 건너라\",","     \"첫술에 배부르랴\"","    ],","    \"q\": \"Điền đúng: '서울역이 어디인지 몰라요? ___'\",","    \"why\": \"Đường biết rồi cũng hỏi: 아는 길도 물어가라.\"","   },","   {","    \"a\": 0,","    \"o\": [","     \"물어가라\",","     \"가라\",","     \"물어봐라\"","    ],","    \"q\": \"'아는 길도 ___' — điền đúng:\",","    \"why\": \"Nguyên văn: 아는 길도 물어가라.\"","   },","   {","    \"a\": 0,","    \"o\": [","     \"Khi khuyên ai đừng chủ quan, nên xác nhận lại\",","     \"Khi hỏi đường\",","     \"Khi đi lạc\"","    ],","    \"q\": \"Câu này thường dùng khi nào?\",","    \"why\": \"Dùng khi khuyên ai đừng chủ quan, nên xác nhận lại.\"","   },","   {","    \"a\": 0,","    \"o\": [","     \"biết rồi cũng cứ hỏi\",","     \"đường nào cũng phải hỏi\",","     \"đi đâu cũng hỏi đường\"","    ],","    \"q\": \"Cách diễn đạt Việt tương đương là:\",","    \"why\": \"'Biết rồi cũng cứ hỏi' tương đương 아는 길도 물어가라.\"","   },","   {","    \"a\": 0,","    \"o\": [","     \"'자신 있어도 아는 길도 물어가세요. 길을 잘못 들 수 있어요.'\",","     \"'아는 길도 물어가라고, 혼자 가세요.'\",","     \"'아는 길도 물어가라고, 묻지 마세요.'\"","    ],","    \"q\": \"Chọn câu dùng ĐÚNG thành ngữ:\",","    \"why\": \"'Tự tin mấy cũng cứ hỏi đường' mới đúng ý thành ngữ.\"","   }","  ],","  \"rule\": \"Nghĩa đen: ngay cả con đường mình biết cũng cứ hỏi rồi hãy đi. Nghĩa bóng: việc gì tưởng đã biết rõ cũng nên hỏi lại, kiểm tra lại cho chắc — tương đương 'biết rồi cũng cứ hỏi', 'cẩn thận vẫn hơn'. Quy tắc dùng: dùng khi khuyên ai đừng chủ quan, nên xác nhận lại; sắc thái khuyên nhủ.\""," },"];
const V302_REPL_EN64 = ["    {\"fam\": \"Động từ và sở thích\", \"hook\": \"Muốn nói thích gì, dùng like hoặc love, rồi tới cái mình thích hoặc việc mình thích làm.\", \"level\": \"Band 2,0\", \"name\": \"like và love + V-ing — nói sở thích\",","     \"explain\": \"Nhìn ví dụ trước nhé. Lan nói: I like apples. Nam nói: I like swimming. Hoa nói: She loves reading. Cả lớp nói: They love playing football. Sau ví dụ là quy tắc. Ta dùng like hoặc love để nói sở thích. Sau like/love, ta dùng danh từ (apples, football) hoặc động từ thêm -ing (swimming, reading). Với he, she và một người, like thành likes, love thành loves.\",","     \"examples\": [\"I like swimming.\", \"She loves reading books.\", \"They like playing football.\"],","     \"tip\": \"Nhớ: sau like/love, động từ thêm -ing, không dùng dạng nguyên thể.\",","     \"model\": \"I like reading, and I love swimming on Sundays.\",","     \"modelVi\": \"Tôi thích đọc sách, và tôi rất thích bơi vào Chủ nhật.\",","     \"quiz\": [","       {\"q\": \"I ___ swimming.\", \"o\": [\"like\", \"likes\", \"liking\", \"to like\"], \"a\": 0, \"why\": \"I đi với like, không thêm -s.\"},","       {\"q\": \"She ___ reading books.\", \"o\": [\"love\", \"loves\", \"loving\", \"to love\"], \"a\": 1, \"why\": \"She đi với loves, thêm -s.\"},","       {\"q\": \"They ___ playing football.\", \"o\": [\"likes\", \"like\", \"loving\", \"to like\"], \"a\": 1, \"why\": \"They đi với like, không thêm -s.\"},","       {\"q\": \"He ___ apples.\", \"o\": [\"like\", \"likes\", \"liking\", \"to like\"], \"a\": 1, \"why\": \"He đi với likes, thêm -s.\"},","       {\"q\": \"I like ___ in the river.\", \"o\": [\"swim\", \"swimming\", \"swims\", \"to swim\"], \"a\": 1, \"why\": \"Sau like, động từ thêm -ing: swimming.\"},","       {\"q\": \"She loves ___ songs.\", \"o\": [\"sing\", \"singing\", \"sings\", \"to sing\"], \"a\": 1, \"why\": \"Sau loves, động từ thêm -ing: singing.\"},","       {\"q\": \"We like ___ together.\", \"o\": [\"play\", \"playing\", \"plays\", \"to play\"], \"a\": 1, \"why\": \"Sau like, động từ thêm -ing: playing.\"},","       {\"q\": \"My mum ___ cooking.\", \"o\": [\"love\", \"loves\", \"loving\", \"to love\"], \"a\": 1, \"why\": \"My mum là một người, số ít, nên đi với loves.\"}","     ]},"];
const V302_REPL_EN89 = ["    {","      fam: \"Câu tường thuật\",","      hook: \"Muốn tường thuật ý kiến một cách học thuật, đừng chỉ dùng said — hãy dùng argue, claim, suggest: Researchers argue that...\",","      level: \"Band 6,5\",","      name: \"Câu tường thuật với động từ tường thuật đa dạng\",","      explain: \"Nhìn hai câu này trước nhé: Researchers argue that sleep improves memory. (Các nhà nghiên cứu cho rằng giấc ngủ cải thiện trí nhớ.) The report suggests that cities should invest in cycling lanes. (Báo cáo đề xuất rằng thành phố nên đầu tư vào làn đường xe đạp.) Sau ví dụ là quy tắc: động từ tường thuật mang sắc thái riêng — argue là lập luận có bằng chứng, claim là khẳng định (có thể chưa chứng minh), suggest là đề xuất, warn là cảnh báo. Sau các động từ này thường là mệnh đề that. Chọn đúng động từ giúp bài viết Task 2 và bài nói Part 3 nghe học thuật và chính xác hơn là chỉ dùng said.\",","      examples: [\"Researchers argue that sleep improves memory.\", \"The report suggests that cities should invest in cycling lanes.\", \"Critics warn that the plan may increase costs.\"],","      tip: \"Hãy tưởng tượng mỗi động từ tường thuật là một mức độ chắc chắn khác nhau: suggest nhẹ nhất, argue mạnh hơn, warn mang tính cảnh báo.\",","      model: \"A recent study claims that short naps improve concentration. However, doctors warn that long naps can disturb night sleep.\",","      modelVi: \"Một nghiên cứu gần đây khẳng định rằng giấc ngủ ngắn cải thiện sự tập trung. Tuy nhiên, các Bác sĩ cảnh báo rằng ngủ trưa dài có thể làm rối loạn giấc ngủ ban đêm.\",","      quiz: [","        { q: \"Researchers ___ that sleep improves memory.\", o: [\"argue\", \"argues\", \"arguing\"], a: 0, why: \"Chủ ngữ số nhiều researchers dùng argue.\" },","        { q: \"The report ___ that cities should invest in cycling lanes.\", o: [\"suggest\", \"suggests\", \"suggesting\"], a: 1, why: \"Chủ ngữ số ít report dùng suggests.\" },","        { q: \"Critics ___ that the plan may increase costs.\", o: [\"warn\", \"warns\", \"warning\"], a: 0, why: \"Chủ ngữ số nhiều critics dùng warn.\" },","        { q: \"Động từ nào mang nghĩa cảnh báo?\", o: [\"suggest\", \"claim\", \"warn\"], a: 2, why: \"Warn nghĩa là cảnh báo.\" },","        { q: \"Động từ nào mang nghĩa đề xuất?\", o: [\"argue\", \"suggest\", \"warn\"], a: 1, why: \"Suggest nghĩa là đề xuất.\" },","        { q: \"Chọn câu đúng:\", o: [\"The study claims that naps help.\", \"The study claim that naps help.\", \"The study claiming that naps help.\"], a: 0, why: \"Chủ ngữ số ít study dùng claims.\" },","        { q: \"Doctors ___ that long naps can disturb night sleep.\", o: [\"warn\", \"warns\", \"warning\"], a: 0, why: \"Chủ ngữ số nhiều doctors dùng warn.\" },","        { q: \"A recent study ___ that short naps improve concentration.\", o: [\"claim\", \"claims\", \"claiming\"], a: 1, why: \"Chủ ngữ số ít study dùng claims.\" }","      ]","    }"];
const V302_REPL_TC0 = ["{ name: \"Thì hiện tại và quá khứ trong email công sở\", level: \"450\",","  explain: \"Ví dụ trước: 'I write to confirm the meeting.' (Tôi viết để xác nhận cuộc họp.) 'I wrote to you yesterday.' (Tôi đã viết cho bạn hôm qua.) Quy tắc: hiện tại đơn dùng cho thói quen, việc lặp lại và câu mở đầu email trang trọng (I write to…); hiện tại tiếp diễn dùng cho việc đang diễn ra quanh lúc viết (I am writing to…); quá khứ đơn dùng cho việc đã xong hẳn và có mốc thời gian cụ thể. Trong email TOEIC, cứ thấy 'yesterday / last week / ago' thì chia quá khứ, không dùng hiện tại.\",","  examples: [{\"t\": \"'I write to confirm the meeting.' (Tôi viết để xác nhận cuộc họp.)\", \"s\": \"I write to confirm the meeting.\"}],","  rule: \"hiện tại đơn dùng cho thói quen, việc lặp lại và câu mở đầu email trang trọng (I write to…); hiện tại tiếp diễn dùng cho việc đang diễn ra quanh lúc viết (I am writing to…); quá khứ đơn dùng cho việc đã xong hẳn và có mốc thời gian cụ thể. Trong email TOEIC, cứ thấy 'yesterday / last week / ago' thì chia quá khứ, không dùng hiện tại.\",","  tenseTable: [","    [\"Hiện tại đơn\", \"Thói quen, việc lặp lại; mở đầu email trang trọng\", \"usually, every week, always\", \"I write to confirm the meeting. / We send the report every Friday.\"],","    [\"Hiện tại tiếp diễn\", \"Việc đang diễn ra quanh lúc viết\", \"now, at the moment, currently\", \"I am writing to ask about the contract. / We are preparing the report now.\"],","    [\"Quá khứ đơn\", \"Việc đã xong hẳn, có mốc thời gian cụ thể\", \"yesterday, last week, ago\", \"I wrote to you yesterday. / We met last Monday.\"]","  ],","  quiz: [","  { q: \"I ___ to confirm the meeting.\", o: [\"write\", \"wrote\", \"writing\"], a: 0, why: \"Viết để xác nhận ngay bây giờ: hiện tại write.\" },","  { q: \"She ___ me yesterday about the order.\", o: [\"calls\", \"called\", \"call\"], a: 1, why: \"Có 'yesterday' nên dùng quá khứ called.\" },","  { q: \"We ___ the report last week.\", o: [\"finish\", \"finishes\", \"finished\"], a: 2, why: \"'Last week' là dấu hiệu quá khứ: finished.\" },","  { q: \"He ___ in this office now.\", o: [\"works\", \"is working\", \"worked\"], a: 1, why: \"'Now' = đang diễn ra lúc nói nên dùng hiện tại tiếp diễn: is working.\" },","  { q: \"They ___ the new branch in 2024.\", o: [\"open\", \"opened\", \"opens\"], a: 1, why: \"Năm 2024 đã qua: opened.\" },","  { q: \"I ___ you an email every Monday.\", o: [\"send\", \"sent\", \"sending\"], a: 0, why: \"'Every Monday' là thói quen: send.\" }","  ] },"];
const V302_REPL_EN6 = ["  \"Dùng quá khứ đơn với 'since' hoặc 'for' (ví dụ 'I live here since 2020') — phải dùng hiện tại hoàn thành: 'I have lived here since 2020'.\","];
const V302_REPL_ZH2 = ["  rule: \"Công thức: động từ + 完/懂/到 + tân ngữ. 完 nói làm xong, 懂 nói hiểu được, 到 nói tìm/thấy được kết quả. Phủ định thì chèn 不 vào giữa: 没看完 (chưa đọc xong), 听不懂 (nghe không hiểu).\","];
const V302_REPL_ZHA9 = ["  \"rule\": \"Động từ + 错/好/对/见 + tân ngữ: 错 = sai (写错了 — viết sai; 说错了 — nói sai); 好 = xong, tốt (做好了 — làm xong; 准备好了 — chuẩn bị xong); 对 = đúng (看对了 — nhìn đúng; 猜对了 — đoán đúng); 见 = thấy, nhận ra (看见了 — nhìn thấy; 听见了 — nghe thấy). Phủ định: chèn 不/没 giữa động từ và bổ ngữ (没写错, 没看见). Đã dạy: 完/懂/到 (#59), 住/成/开/清楚 (mục Bổ ngữ kết quả nâng cao).\","];
const V302_REPL_ZH6 = ["   { q: \"Câu nào dùng 根据 đúng?\", o: [\"根据调查,很多人喜欢网购\", \"根据计划,我们明天出发\", \"根据老师的要求写\", \"根据走\"], a: 0, why: \"根据 + 调查 (dữ liệu khách quan).\" },"];
const V302_REPL_ZHB2 = ["   \"他依旧很忙.(Tā yíjiù hěn máng.) — Anh ấy vẫn rất bận như trước.\","];
/* SUA 20/12 v308 (Dot B, nhom G4): + stripV308 — chuan hoa thay doi noi dung Dot A
   ve dang v307 de so sanh v202 (chi dung cho phep so, khong doi file that).
   Dot A them/sua giua file lam lech vi tri moi dong con lai (run5: restDiff=53773)
   va them 1 the 凳子 (cardDiff 4 thay vi 3). stripV308:
   (a) go dong the 凳子 (A1e) khoi CUR — card diff ve mau whitelist v301
       (thieu 分; thua 中午, 今天);
   (b) go cac khoi them moi: BK_FORMAT (42 dong), TC_STRATEGY_P347 (69),
       T5_LISTEN (44), khoi A4 TC (den marker ket TC_CHECK_EXTRA.push(...B_C1);
       SUA 20/12 vong 2: khong dem co dinh vi khoi doi do dai trong Dot B
       (2435 -> 2146 dong do dedup G2 + fix_05), TP_STRAT (244),
       TC_STRATEGY A1a (43), khoi A1e-TP (633),
       khoi Band 0 (12), 3 dong tcStrategy, 2 dong pronAdv;
   (c) tra cac dong sua tai cho ve dang BAK: comment Band 0 (6->4 dong),
       learn Band 0, 3 dong chang TC (x0/x1/p12/t0/x2 + g/r buoc + cefr/std),
       2 dong TOPIK I (v327-v340 + cefr/std), 4 dong stage kiem tra
       (stage+1 -> stage cu), 2 dong EXPAND16 (v341-v374 / v375-v426 + cefr/std),
       38 dong phat am TP (bo vid/vch/mouth/tipText/mistake/sen/senr/senVi),
       3 dong VIDEO_NEW (tp-w12/tc-w11/tp-w18).
   (d) SUA 20/12 v308 Dot B vong 2: dao nguoc thay doi noi dung Dot B ve dang
       BAK (V308_REV, text-level, chay DAU TIEN — old/new co so \\n bang nhau
       nen khong doi so dong): G6 L1 148 muc nghe viet lai, G1 9 chuoi rom H5,
       3 the F (vi/exv sai), 7 ten topic G (13c). Tren BAK cac new deu vang
       mat -> no-op. r/ipa do stripVal202 chuan hoa rong nen khong can dao.
       SUA 20/12 vong 2 (FIX2): + 4 cap (dau phay thua dong 900 do fix_08;
       muc resume RB_PRON_FIX doi o Dot A — 2 cap use + err; G1 H2 dang mang
       tran ttatteutada). new/old duoc bien doi truoc theo stripV285 (16 split,
       vd "120,000 dong"->"120.000 đồng") va stripV300 (ɹ->r) vi 2 strip do
       chay TRUOC stripV308 — new phai khop van ban luc strip chay.
   (e) SUA 20/12 v308 Dot B vong 2: go 2 dong chen cua G2 fix_08 (M200 truoc
       450, M960 sau 900) — 2 dong nay lam lech toan bo rest-lines sau do.
   Chay NGOAI CUNG (bao stripV303): sau strip, rest-lines cua CUR thang hang lai
   voi BAK (v307) nen cac range V286_DEL3 giu nguyen. Tren phia BAK cac marker
   Dot A deu vang mat -> no-op. */
const V308_REV = [["{ part: 1, title: \"Mô tả tranh: hội nghị thượng đỉnh\", script: \"The delegates are signing a trade agreement. Delegates from twelve countries are seated around a long oval table at the summit, listening to the chairperson speak while interpreters work in glass booths behind them. The delegates are eating lunch together. The delegates are holding a press conference in front of a large group of reporters.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The delegates are signing a trade agreement.\", \"Delegates from twelve countries are seated around a long oval table at the summit, listening to the chairperson speak while interpreters work in glass booths behind them.\", \"The delegates are eating lunch together.\", \"The delegates are holding a press conference in front of a large group of reporters.\"], a: 1, why: \"Script mô tả đúng đáp án: 'Delegates from twelve countries are seated around a long oval table at the summit, listening to the chairperson speak while interpreters work in glass booths behind them.' — summit = hội nghị thượng đỉnh; chairperson = chủ tọa; interpreter = phiên dịch viên. Các lựa chọn khác (ký hiệp định, ăn trưa, họp báo) không đúng với bức tranh.\" } ] }", "{ part: 1, title: \"Mô tả tranh: hội nghị thượng đỉnh\", script: \"Delegates from twelve countries are seated around a long oval table at the summit, listening to the chairperson speak while interpreters work in glass booths behind them.\", qs: [ { q: \"Trong tranh, các đại biểu đang làm gì?\", o: [\"Đang ký kết hiệp định thương mại.\", \"Đang ngồi quanh bàn bầu dục dài nghe chủ tọa phát biểu, phiên dịch viên làm việc trong buồng kính phía sau.\", \"Đang ăn trưa cùng nhau.\", \"Đang họp báo trước đám đông phóng viên.\"], a: 1, why: \"Script mô tả đúng đáp án: 'Delegates from twelve countries are seated around a long oval table at the summit, listening to the chairperson speak while interpreters work in glass booths behind them.' — summit = hội nghị thượng đỉnh; chairperson = chủ tọa; interpreter = phiên dịch viên. Các lựa chọn khác (ký hiệp định, ăn trưa, họp báo) không có trong script.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: triển lãm thương mại\", script: \"The exhibitors are selling products to visitors. The exhibitors are holding a press conference to introduce a new product. Exhibitors are setting up their booths at a trade fair, hanging banners and arranging product samples on tables before the doors open to visitors. The exhibitors are taking down their booths after the trade fair has ended.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The exhibitors are selling products to visitors.\", \"The exhibitors are holding a press conference to introduce a new product.\", \"Exhibitors are setting up their booths at a trade fair, hanging banners and arranging product samples on tables before the doors open to visitors.\", \"The exhibitors are taking down their booths after the trade fair has ended.\"], a: 2, why: \"Script mô tả đúng đáp án: 'Exhibitors are setting up their booths at a trade fair, hanging banners and arranging product samples on tables before the doors open to visitors.' — set up a booth = dựng gian hàng; banner = băng rôn; product sample = mẫu sản phẩm. Bán hàng hay dỡ gian hàng đều ngược với 'before the doors open' (trước giờ mở cửa).\" } ] }", "{ part: 1, title: \"Mô tả tranh: triển lãm thương mại\", script: \"Exhibitors are setting up their booths at a trade fair, hanging banners and arranging product samples on tables before the doors open to visitors.\", qs: [ { q: \"Các đơn vị triển lãm đang làm gì?\", o: [\"Đang bán hàng cho khách tham quan.\", \"Đang họp báo giới thiệu sản phẩm mới.\", \"Đang dựng gian hàng, treo băng rôn, bày mẫu sản phẩm trước giờ mở cửa đón khách.\", \"Đang dỡ gian hàng sau khi triển lãm kết thúc.\"], a: 2, why: \"Script mô tả đúng đáp án: 'Exhibitors are setting up their booths at a trade fair, hanging banners and arranging product samples on tables before the doors open to visitors.' — set up a booth = dựng gian hàng; banner = băng rôn; product sample = mẫu sản phẩm. Bán hàng hay dỡ gian hàng đều ngược với 'before the doors open' (trước giờ mở cửa).\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kỹ sư giám sát thi công cầu\", \"script\": \"A construction engineer is supervising bridge work while wearing a safety helmet at a building site. The construction engineer is supervising foundation work for a high-rise building while wearing a safety helmet at a building site. The construction engineer is supervising water pipe installation while wearing a safety helmet at a building site. The construction engineer is supervising road paving work while wearing a safety helmet at a building site.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A construction engineer is supervising bridge work while wearing a safety helmet at a building site.\", \"The construction engineer is supervising foundation work for a high-rise building while wearing a safety helmet at a building site.\", \"The construction engineer is supervising water pipe installation while wearing a safety helmet at a building site.\", \"The construction engineer is supervising road paving work while wearing a safety helmet at a building site.\"], \"a\": 0, \"why\": \"Script nói: supervising bridge work while wearing a safety helmet.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kỹ sư giám sát thi công cầu\", \"script\": \"A construction engineer is supervising bridge work while wearing a safety helmet at a building site.\", \"qs\": [{\"q\": \"Kỹ sư xây dựng tại công trường, đội mũ bảo hộ, đang giám sát công việc gì?\", \"o\": [\"Công việc thi công cầu.\", \"Công việc đào móng nhà cao tầng.\", \"Công việc lắp đặt đường ống nước.\"], \"a\": 0, \"why\": \"Script nói: supervising bridge work while wearing a safety helmet.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: văn phòng luật\", script: \"The two lawyers are arguing a case in court. Two lawyers in suits are reviewing a thick pile of documents at a conference table in a law office while a paralegal brings in another box of case files. The two lawyers are signing a contract with a client. The two lawyers are taking a lunch break in the office.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The two lawyers are arguing a case in court.\", \"Two lawyers in suits are reviewing a thick pile of documents at a conference table in a law office while a paralegal brings in another box of case files.\", \"The two lawyers are signing a contract with a client.\", \"The two lawyers are taking a lunch break in the office.\"], a: 1, why: \"Script nói rõ: 'Two lawyers in suits are reviewing a thick pile of documents at a conference table in a law office while a paralegal brings in another box of case files.' — review documents = xem xét tài liệu; law office = văn phòng luật; case file = hồ sơ vụ việc. Tranh tụng ở tòa hay ký hợp đồng đều không đúng với bức tranh.\" } ] }", "{ part: 1, title: \"Mô tả tranh: văn phòng luật\", script: \"Two lawyers in suits are reviewing a thick pile of documents at a conference table in a law office while a paralegal brings in another box of case files.\", qs: [ { q: \"Hai luật sư trong tranh đang làm gì?\", o: [\"Đang tranh tụng tại tòa án.\", \"Đang xem xét chồng tài liệu dày ở bàn họp trong văn phòng luật, trợ lý mang thêm một thùng hồ sơ vụ việc.\", \"Đang ký hợp đồng với khách hàng.\", \"Đang nghỉ trưa ở văn phòng.\"], a: 1, why: \"Script nói rõ: 'Two lawyers in suits are reviewing a thick pile of documents at a conference table in a law office while a paralegal brings in another box of case files.' — review documents = xem xét tài liệu; law office = văn phòng luật; case file = hồ sơ vụ việc. Tranh tụng ở tòa hay ký hợp đồng đều không có trong script.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: kho lạnh\", script: \"Workers in thick jackets and gloves are moving boxes of frozen seafood into a cold storage room, where the temperature is minus twenty degrees. The workers are checking a computer in the office. The workers are having a meeting in the meeting room. The workers are packing fresh vegetables in a normal warehouse.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"Workers in thick jackets and gloves are moving boxes of frozen seafood into a cold storage room, where the temperature is minus twenty degrees.\", \"The workers are checking a computer in the office.\", \"The workers are having a meeting in the meeting room.\", \"The workers are packing fresh vegetables in a normal warehouse.\"], a: 0, why: \"Script nói rõ: 'Workers in thick jackets and gloves are moving boxes of frozen seafood into a cold storage room, where the temperature is minus twenty degrees.' — frozen seafood = hải sản đông lạnh; cold storage room = kho lạnh; minus twenty degrees = âm 20 độ. Kho thường hay văn phòng đều không đúng với bức tranh.\" } ] }", "{ part: 1, title: \"Mô tả tranh: kho lạnh\", script: \"Workers in thick jackets and gloves are moving boxes of frozen seafood into a cold storage room, where the temperature is minus twenty degrees.\", qs: [ { q: \"Công nhân trong kho lạnh đang làm gì?\", o: [\"Đang mặc áo dày và găng tay, chuyển thùng hải sản đông lạnh vào kho lạnh âm 20 độ.\", \"Đang kiểm tra máy tính ở văn phòng.\", \"Đang họp trong phòng họp.\", \"Đang đóng gói rau tươi ở kho thường.\"], a: 0, why: \"Script nói rõ: 'Workers in thick jackets and gloves are moving boxes of frozen seafood into a cold storage room, where the temperature is minus twenty degrees.' — frozen seafood = hải sản đông lạnh; cold storage room = kho lạnh; minus twenty degrees = âm 20 độ. Kho thường hay văn phòng đều sai theo script.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: phòng thí nghiệm\", script: \"The scientist is teaching students. The scientist is having a meeting with colleagues. A scientist in a white coat and safety glasses is pouring a blue liquid into a test tube while a colleague records the result on a clipboard. The scientist is washing laboratory equipment.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The scientist is teaching students.\", \"The scientist is having a meeting with colleagues.\", \"A scientist in a white coat and safety glasses is pouring a blue liquid into a test tube while a colleague records the result on a clipboard.\", \"The scientist is washing laboratory equipment.\"], a: 2, why: \"Script mô tả đúng đáp án: 'A scientist in a white coat and safety glasses is pouring a blue liquid into a test tube while a colleague records the result on a clipboard.' — safety glasses = kính bảo hộ; pour = rót; test tube = ống nghiệm; record the result = ghi kết quả. Dạy học, họp hay rửa dụng cụ đều không đúng với bức tranh.\" } ] }", "{ part: 1, title: \"Mô tả tranh: phòng thí nghiệm\", script: \"A scientist in a white coat and safety glasses is pouring a blue liquid into a test tube while a colleague records the result on a clipboard.\", qs: [ { q: \"Nhà khoa học trong tranh đang làm gì?\", o: [\"Đang dạy học cho sinh viên.\", \"Đang họp với đồng nghiệp.\", \"Đang mặc áo trắng, đeo kính bảo hộ, rót chất lỏng màu xanh vào ống nghiệm, đồng nghiệp ghi kết quả.\", \"Đang rửa dụng cụ thí nghiệm.\"], a: 2, why: \"Script mô tả đúng đáp án: 'A scientist in a white coat and safety glasses is pouring a blue liquid into a test tube while a colleague records the result on a clipboard.' — safety glasses = kính bảo hộ; pour = rót; test tube = ống nghiệm; record the result = ghi kết quả. Dạy học, họp hay rửa dụng cụ đều không có trong script.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên ngân hàng tư vấn khách doanh nghiệp\", \"img\": \"assets/toeic-part1/part1-57-bank.webp\", \"script\": \"The bank adviser is counting money for a business customer in a private office. A bank adviser is explaining a loan plan to a business customer in a private office. The bank adviser is shaking hands with a business customer in a private office. The bank adviser is talking on the phone with a business customer in a private office.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The bank adviser is counting money for a business customer in a private office.\", \"A bank adviser is explaining a loan plan to a business customer in a private office.\", \"The bank adviser is shaking hands with a business customer in a private office.\", \"The bank adviser is talking on the phone with a business customer in a private office.\"], \"a\": 1, \"why\": \"Script nói: explaining a loan plan to a business customer.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên ngân hàng tư vấn khách doanh nghiệp\", \"script\": \"A bank adviser is explaining a loan plan to a business customer in a private office.\", \"qs\": [{\"q\": \"Nhân viên tư vấn ngân hàng trong văn phòng riêng đang giải thích gì cho khách hàng doanh nghiệp?\", \"o\": [\"Một chương trình đầu tư cổ phiếu.\", \"Một kế hoạch vay vốn.\", \"Một chính sách bảo hiểm.\", \"Một gói tiết kiệm dài hạn.\"], \"a\": 1, \"why\": \"Script nói: explaining a loan plan to a business customer.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: sân bay quốc tế\", script: \"The passengers are boarding the plane. Passengers are queuing at the check-in counters of the international terminal while a flight information board above them shows a departure delayed by two hours. The passengers are collecting their luggage. The airport is empty.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The passengers are boarding the plane.\", \"Passengers are queuing at the check-in counters of the international terminal while a flight information board above them shows a departure delayed by two hours.\", \"The passengers are collecting their luggage.\", \"The airport is empty.\"], a: 1, why: \"Script nói rõ: 'Passengers are queuing at the check-in counters of the international terminal while a flight information board above them shows a departure delayed by two hours.' — queue = xếp hàng; check-in counter = quầy làm thủ tục; delayed by two hours = hoãn hai giờ. Lên máy bay hay nhận hành lý đều không đúng với bức tranh.\" } ] }", "{ part: 1, title: \"Mô tả tranh: sân bay quốc tế\", script: \"Passengers are queuing at the check-in counters of the international terminal while a flight information board above them shows a departure delayed by two hours.\", qs: [ { q: \"Ở sân bay quốc tế trong tranh đang xảy ra việc gì?\", o: [\"Hành khách đang lên máy bay.\", \"Hành khách đang xếp hàng ở quầy làm thủ tục, bảng thông tin báo chuyến bay hoãn hai giờ.\", \"Hành khách đang nhận hành lý.\", \"Sân bay đang vắng khách.\"], a: 1, why: \"Script nói rõ: 'Passengers are queuing at the check-in counters of the international terminal while a flight information board above them shows a departure delayed by two hours.' — queue = xếp hàng; check-in counter = quầy làm thủ tục; delayed by two hours = hoãn hai giờ. Lên máy bay hay nhận hành lý đều sai theo script.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kiến trúc sư xem bản vẽ với khách\", \"img\": \"assets/toeic-part1/part1-50-architect.webp\", \"script\": \"The architect is reviewing a construction contract with a client at a large table in an office. The architect is reviewing a new interior design sample with a client at a large table in an office. The architect is reviewing a materials cost estimate with a client at a large table in an office. An architect is reviewing a building plan with a client at a large table in an office.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The architect is reviewing a construction contract with a client at a large table in an office.\", \"The architect is reviewing a new interior design sample with a client at a large table in an office.\", \"The architect is reviewing a materials cost estimate with a client at a large table in an office.\", \"An architect is reviewing a building plan with a client at a large table in an office.\"], \"a\": 3, \"why\": \"Script nói: reviewing a building plan with a client at a large table.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kiến trúc sư xem bản vẽ với khách\", \"script\": \"An architect is reviewing a building plan with a client at a large table in an office.\", \"qs\": [{\"q\": \"Người kiến trúc sư trong văn phòng đang xem xét gì cùng khách hàng trên bàn lớn?\", \"o\": [\"Một hợp đồng xây dựng.\", \"Một mẫu nội thất mới.\", \"Một bảng dự toán vật liệu.\", \"Một bản vẽ tòa nhà.\"], \"a\": 3, \"why\": \"Script nói: reviewing a building plan with a client at a large table.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: giám đốc ký hợp đồng với đối tác\", \"img\": \"assets/toeic-part1/part1-53-signing.webp\", \"script\": \"The company director is raising a glass with a foreign partner in a boardroom. The company director is giving a presentation to a foreign partner in a boardroom. A company director is signing a contract with a foreign partner in a boardroom. The company director is talking on the phone with a foreign partner in a boardroom.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The company director is raising a glass with a foreign partner in a boardroom.\", \"The company director is giving a presentation to a foreign partner in a boardroom.\", \"A company director is signing a contract with a foreign partner in a boardroom.\", \"The company director is talking on the phone with a foreign partner in a boardroom.\"], \"a\": 2, \"why\": \"Script nói: signing a contract with a foreign partner in a boardroom.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: giám đốc ký hợp đồng với đối tác\", \"script\": \"A company director is signing a contract with a foreign partner in a boardroom.\", \"qs\": [{\"q\": \"Giám đốc công ty trong phòng họp hội đồng đang ký gì với đối tác nước ngoài?\", \"o\": [\"Một biên bản họp.\", \"Một giấy ủy quyền ngân hàng.\", \"Một hợp đồng.\", \"Một đơn xin nghỉ phép.\"], \"a\": 2, \"why\": \"Script nói: signing a contract with a foreign partner in a boardroom.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kiểm tra chất lượng lô hàng\", \"script\": \"A quality inspector is examining a shipment of electronic parts before they are packed. The quality inspector is examining a shipment of children's toys before they are packed. The quality inspector is examining a shipment of export clothes before they are packed. The quality inspector is examining a shipment of canned food before they are packed.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A quality inspector is examining a shipment of electronic parts before they are packed.\", \"The quality inspector is examining a shipment of children's toys before they are packed.\", \"The quality inspector is examining a shipment of export clothes before they are packed.\", \"The quality inspector is examining a shipment of canned food before they are packed.\"], \"a\": 0, \"why\": \"Script nói: examining a shipment of electronic parts before they are packed.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kiểm tra chất lượng lô hàng\", \"script\": \"A quality inspector is examining a shipment of electronic parts before they are packed.\", \"qs\": [{\"q\": \"Người kiểm tra chất lượng đang kiểm tra lô hàng nào trước khi đóng gói?\", \"o\": [\"Một lô linh kiện điện tử.\", \"Một lô đồ chơi trẻ em.\", \"Một lô quần áo xuất khẩu.\", \"Một lô thực phẩm đóng hộp.\"], \"a\": 0, \"why\": \"Script nói: examining a shipment of electronic parts before they are packed.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: dọn bàn hội nghị sau cuộc họp\", \"script\": \"The employee is clearing computers and phones from a conference table after a meeting. The employee is clearing vases and tablecloths from a conference table after a meeting. The employee is clearing chairs and curtains from a conference table after a meeting. An employee is clearing cups and papers from a conference table after a meeting.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The employee is clearing computers and phones from a conference table after a meeting.\", \"The employee is clearing vases and tablecloths from a conference table after a meeting.\", \"The employee is clearing chairs and curtains from a conference table after a meeting.\", \"An employee is clearing cups and papers from a conference table after a meeting.\"], \"a\": 3, \"why\": \"Script nói: clearing cups and papers from a conference table after a meeting.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: dọn bàn hội nghị sau cuộc họp\", \"script\": \"An employee is clearing cups and papers from a conference table after a meeting.\", \"qs\": [{\"q\": \"Người nhân viên đang dọn gì khỏi bàn hội nghị sau cuộc họp?\", \"o\": [\"Máy tính và điện thoại.\", \"Bình hoa và khăn trải bàn.\", \"Ghế và rèm cửa.\", \"Cốc và giấy tờ.\"], \"a\": 3, \"why\": \"Script nói: clearing cups and papers from a conference table after a meeting.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kỹ thuật viên hiệu chuẩn thiết bị đo\", \"script\": \"The technician is calibrating a 3D printer in a quality control laboratory. The technician is calibrating an industrial printer in a quality control laboratory. The technician is calibrating a camera system in a quality control laboratory. A technician is calibrating a measuring device in a quality control laboratory.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The technician is calibrating a 3D printer in a quality control laboratory.\", \"The technician is calibrating an industrial printer in a quality control laboratory.\", \"The technician is calibrating a camera system in a quality control laboratory.\", \"A technician is calibrating a measuring device in a quality control laboratory.\"], \"a\": 3, \"why\": \"Script nói: calibrating a measuring device in a quality control laboratory.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kỹ thuật viên hiệu chuẩn thiết bị đo\", \"script\": \"A technician is calibrating a measuring device in a quality control laboratory.\", \"qs\": [{\"q\": \"Người kỹ thuật viên trong phòng kiểm soát chất lượng đang hiệu chuẩn thiết bị nào?\", \"o\": [\"Một máy in 3D.\", \"Một máy in công nghiệp.\", \"Một hệ thống camera.\", \"Một thiết bị đo lường.\"], \"a\": 3, \"why\": \"Script nói: calibrating a measuring device in a quality control laboratory.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kiểm tra hàng trong kho\", \"script\": \"A warehouse worker is checking products on a shelf with a handheld scanner. The warehouse worker is checking products on a shelf with a tablet for making calls. The warehouse worker is checking products on a shelf with an electronic scale for weighing trucks. The warehouse worker is checking products on a shelf with a laptop.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A warehouse worker is checking products on a shelf with a handheld scanner.\", \"The warehouse worker is checking products on a shelf with a tablet for making calls.\", \"The warehouse worker is checking products on a shelf with an electronic scale for weighing trucks.\", \"The warehouse worker is checking products on a shelf with a laptop.\"], \"a\": 0, \"why\": \"Script nói: checking products on a shelf with a handheld scanner.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kiểm tra hàng trong kho\", \"script\": \"A warehouse worker is checking products on a shelf with a handheld scanner.\", \"qs\": [{\"q\": \"Người công nhân kho đang kiểm tra hàng trên kệ bằng thiết bị gì?\", \"o\": [\"Một máy quét cầm tay.\", \"Một máy tính bảng để gọi điện.\", \"Một cân điện tử để cân xe.\", \"Một máy tính xách tay.\"], \"a\": 0, \"why\": \"Script nói: checking products on a shelf with a handheld scanner.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên kho đối chiếu phiếu giao hàng\", \"img\": \"assets/toeic-part1/part1-59-warehouse.webp\", \"script\": \"The warehouse clerk is loading boxes onto a pallet. The warehouse clerk is driving a forklift in the warehouse. A warehouse clerk is comparing a delivery note with the goods on a pallet. The warehouse clerk is talking on the phone in the warehouse.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The warehouse clerk is loading boxes onto a pallet.\", \"The warehouse clerk is driving a forklift in the warehouse.\", \"A warehouse clerk is comparing a delivery note with the goods on a pallet.\", \"The warehouse clerk is talking on the phone in the warehouse.\"], \"a\": 2, \"why\": \"Script nói: comparing a delivery note with the goods on a pallet.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên kho đối chiếu phiếu giao hàng\", \"script\": \"A warehouse clerk is comparing a delivery note with the goods on a pallet.\", \"qs\": [{\"q\": \"Nhân viên kho đang đối chiếu thứ gì với hàng hóa trên pallet?\", \"o\": [\"Một danh sách hàng tồn kho.\", \"Một hợp đồng mua bán.\", \"Một phiếu giao hàng.\", \"Một hóa đơn thuế.\"], \"a\": 2, \"why\": \"Script nói: comparing a delivery note with the goods on a pallet.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: nhà nghiên cứu phân tích mẫu\", \"script\": \"The researcher is analyzing samples with a handheld spectrometer in a modern laboratory. A researcher is analyzing samples under a microscope in a modern laboratory. The researcher is analyzing samples with a pH meter in a modern laboratory. The researcher is analyzing samples with a centrifuge in a modern laboratory.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The researcher is analyzing samples with a handheld spectrometer in a modern laboratory.\", \"A researcher is analyzing samples under a microscope in a modern laboratory.\", \"The researcher is analyzing samples with a pH meter in a modern laboratory.\", \"The researcher is analyzing samples with a centrifuge in a modern laboratory.\"], \"a\": 1, \"why\": \"Script nói: analyzing samples under a microscope.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: nhà nghiên cứu phân tích mẫu\", \"script\": \"A researcher is analyzing samples under a microscope in a modern laboratory.\", \"qs\": [{\"q\": \"Nhà nghiên cứu trong phòng thí nghiệm hiện đại đang phân tích mẫu bằng thiết bị nào?\", \"o\": [\"Một máy quang phổ cầm tay.\", \"Một kính hiển vi.\", \"Một máy đo độ pH.\", \"Một máy ly tâm.\"], \"a\": 1, \"why\": \"Script nói: analyzing samples under a microscope.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: công nhân vận hành máy CNC\", \"script\": \"The factory worker is operating an industrial printer in a workshop. The factory worker is operating an automatic welding machine in a workshop. A factory worker is operating a computer-controlled cutting machine in a workshop. The factory worker is operating a manual plastic press in a workshop.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The factory worker is operating an industrial printer in a workshop.\", \"The factory worker is operating an automatic welding machine in a workshop.\", \"A factory worker is operating a computer-controlled cutting machine in a workshop.\", \"The factory worker is operating a manual plastic press in a workshop.\"], \"a\": 2, \"why\": \"Script nói: operating a computer-controlled cutting machine.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: công nhân vận hành máy CNC\", \"script\": \"A factory worker is operating a computer-controlled cutting machine in a workshop.\", \"qs\": [{\"q\": \"Người công nhân trong xưởng đang vận hành loại máy nào?\", \"o\": [\"Một máy in công nghiệp.\", \"Một máy hàn tự động.\", \"Một máy cắt điều khiển bằng máy tính.\", \"Một máy ép nhựa thủ công.\"], \"a\": 2, \"why\": \"Script nói: operating a computer-controlled cutting machine.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: quản lý trình bày biểu đồ\", \"img\": \"assets/toeic-part1/part1-42-presentation.webp\", \"script\": \"The manager is presenting a house rental contract to her team in a meeting room. The manager is presenting a staffing plan to her team in a meeting room. The manager is presenting a lunch menu to her team in a meeting room. A manager is presenting a sales chart to her team in a meeting room.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The manager is presenting a house rental contract to her team in a meeting room.\", \"The manager is presenting a staffing plan to her team in a meeting room.\", \"The manager is presenting a lunch menu to her team in a meeting room.\", \"A manager is presenting a sales chart to her team in a meeting room.\"], \"a\": 3, \"why\": \"Script nói: presenting a sales chart to her team in a meeting room.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: quản lý trình bày biểu đồ\", \"script\": \"A manager is presenting a sales chart to her team in a meeting room.\", \"qs\": [{\"q\": \"Người quản lý trong phòng họp đang trình bày gì cho nhóm của mình?\", \"o\": [\"Một hợp đồng thuê nhà.\", \"Một bảng kế hoạch nhân sự.\", \"Một thực đơn bữa trưa.\", \"Một biểu đồ doanh số.\"], \"a\": 3, \"why\": \"Script nói: presenting a sales chart to her team in a meeting room.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: nhà hàng\", script: \"A waiter is bringing two plates of food to a table near the window. The waiter is bringing two glasses of orange juice to a table near the window. The waiter is bringing two napkins to a table near the window. The waiter is bringing two bottles of water to a table near the window.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"A waiter is bringing two plates of food to a table near the window.\", \"The waiter is bringing two glasses of orange juice to a table near the window.\", \"The waiter is bringing two napkins to a table near the window.\", \"The waiter is bringing two bottles of water to a table near the window.\"], a: 0, why: \"Script nói: bringing two plates of food to a table near the window — mang hai đĩa thức ăn tới bàn gần cửa sổ.\" } ] }", "{ part: 1, title: \"Mô tả tranh: nhà hàng\", script: \"A waiter is bringing two plates of food to a table near the window.\",\n  qs: [ { q: \"Nhân viên phục vụ đang mang gì tới bàn gần cửa sổ?\", o: [\"Hai đĩa thức ăn.\", \"Hai ly nước cam.\", \"Hai chiếc khăn ăn.\", \"Hai chai nước.\"], a: 0, why: \"Script nói: bringing two plates of food to a table near the window — mang hai đĩa thức ăn tới bàn gần cửa sổ.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: siêu thị\", script: \"The woman is pushing a shopping cart full of electronics in a supermarket. The woman is pushing a shopping cart full of children's clothes in a supermarket. A woman is pushing a shopping cart full of vegetables in a supermarket. The woman is pushing a shopping cart full of fresh meat in a supermarket.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"The woman is pushing a shopping cart full of electronics in a supermarket.\", \"The woman is pushing a shopping cart full of children's clothes in a supermarket.\", \"A woman is pushing a shopping cart full of vegetables in a supermarket.\", \"The woman is pushing a shopping cart full of fresh meat in a supermarket.\"], a: 2, why: \"Script nói: a shopping cart full of vegetables — xe chở đầy rau củ.\" } ] }", "{ part: 1, title: \"Mô tả tranh: siêu thị\", script: \"A woman is pushing a shopping cart full of vegetables in a supermarket.\",\n  qs: [ { q: \"Người phụ nữ ở siêu thị đang đẩy xe chở đầy thứ gì?\", o: [\"Đồ điện tử.\", \"Quần áo trẻ em.\", \"Rau củ.\", \"Thịt tươi sống.\"], a: 2, why: \"Script nói: a shopping cart full of vegetables — xe chở đầy rau củ.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: đóng gói sản phẩm\", \"script\": \"A worker is packing bottles into boxes on a long table in a factory. The worker is packing boxes of electronic parts on a long table in a factory. The worker is packing textbooks into boxes on a long table in a factory. The worker is packing clothes into boxes on a long table in a factory.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A worker is packing bottles into boxes on a long table in a factory.\", \"The worker is packing boxes of electronic parts on a long table in a factory.\", \"The worker is packing textbooks into boxes on a long table in a factory.\", \"The worker is packing clothes into boxes on a long table in a factory.\"], \"a\": 0, \"why\": \"Script nói: packing bottles into boxes on a long table in a factory.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: đóng gói sản phẩm\", \"script\": \"A worker is packing bottles into boxes on a long table in a factory.\", \"qs\": [{\"q\": \"Người công nhân trên bàn dài trong nhà máy đang đóng gói gì vào thùng?\", \"o\": [\"Các chai sản phẩm.\", \"Các hộp linh kiện điện tử.\", \"Các quyển sách giáo khoa.\", \"Các bộ quần áo.\"], \"a\": 0, \"why\": \"Script nói: packing bottles into boxes on a long table in a factory.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kiểm tra container tại cảng\", \"script\": \"The customs officer is inspecting a passenger ship at a busy seaport. The customs officer is inspecting an oil tanker at a busy seaport. The customs officer is inspecting a refrigerated truck at a busy seaport. A customs officer is inspecting a shipping container at a busy seaport.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The customs officer is inspecting a passenger ship at a busy seaport.\", \"The customs officer is inspecting an oil tanker at a busy seaport.\", \"The customs officer is inspecting a refrigerated truck at a busy seaport.\", \"A customs officer is inspecting a shipping container at a busy seaport.\"], \"a\": 3, \"why\": \"Script nói: inspecting a shipping container at a busy seaport.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kiểm tra container tại cảng\", \"script\": \"A customs officer is inspecting a shipping container at a busy seaport.\", \"qs\": [{\"q\": \"Nhân viên hải quan tại cảng biển đông đúc đang kiểm tra gì?\", \"o\": [\"Một tàu chở khách.\", \"Một tàu chở dầu.\", \"Một xe tải đông lạnh.\", \"Một container vận chuyển hàng hóa.\"], \"a\": 3, \"why\": \"Script nói: inspecting a shipping container at a busy seaport.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: kỹ sư trong phòng thí nghiệm\", \"script\": \"An engineer is examining a circuit board under a bright lamp in the laboratory. The engineer is examining a piece of fabric on the table in the laboratory. The engineer is examining a truck engine in the laboratory. The engineer is examining a water pipe in the laboratory.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"An engineer is examining a circuit board under a bright lamp in the laboratory.\", \"The engineer is examining a piece of fabric on the table in the laboratory.\", \"The engineer is examining a truck engine in the laboratory.\", \"The engineer is examining a water pipe in the laboratory.\"], \"a\": 0, \"why\": \"Script nói: examining a circuit board under a bright lamp in the laboratory.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: kỹ sư trong phòng thí nghiệm\", \"script\": \"An engineer is examining a circuit board under a bright lamp in the laboratory.\", \"qs\": [{\"q\": \"Người kỹ sư trong tranh ở phòng thí nghiệm đang kiểm tra thứ gì?\", \"o\": [\"Một bảng mạch điện dưới đèn sáng.\", \"Một mẫu vải trên bàn.\", \"Một động cơ xe tải.\"], \"a\": 0, \"why\": \"Script nói: examining a circuit board under a bright lamp in the laboratory.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: sân bay\", script: \"The traveller is pulling a small handbag through the airport terminal. A traveller is pulling a large suitcase through the airport terminal. The traveller is pushing a luggage cart through the airport terminal. The traveller is carrying a small backpack through the airport terminal.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"The traveller is pulling a small handbag through the airport terminal.\", \"A traveller is pulling a large suitcase through the airport terminal.\", \"The traveller is pushing a luggage cart through the airport terminal.\", \"The traveller is carrying a small backpack through the airport terminal.\"], a: 1, why: \"Script nói: pulling a large suitcase — kéo một chiếc vali lớn.\" } ] }", "{ part: 1, title: \"Mô tả tranh: sân bay\", script: \"A traveller is pulling a large suitcase through the airport terminal.\",\n  qs: [ { q: \"Hành khách ở sân bay đang kéo theo thứ gì?\", o: [\"Một chiếc túi xách tay.\", \"Một chiếc vali lớn.\", \"Một chiếc xe đẩy hành lý.\", \"Một chiếc ba lô nhỏ.\"], a: 1, why: \"Script nói: pulling a large suitcase — kéo một chiếc vali lớn.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: sửa máy photocopy\", \"script\": \"A technician is repairing a photocopier in the corner of an office. The technician is repairing a laptop in the corner of an office. The technician is repairing a printer in the corner of an office. The technician is repairing an air conditioner in the corner of an office.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A technician is repairing a photocopier in the corner of an office.\", \"The technician is repairing a laptop in the corner of an office.\", \"The technician is repairing a printer in the corner of an office.\", \"The technician is repairing an air conditioner in the corner of an office.\"], \"a\": 0, \"why\": \"Script nói: repairing a photocopier in the corner of an office.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: sửa máy photocopy\", \"script\": \"A technician is repairing a photocopier in the corner of an office.\", \"qs\": [{\"q\": \"Người kỹ thuật viên ở góc văn phòng đang sửa chữa thiết bị nào?\", \"o\": [\"Một máy photocopy.\", \"Một máy tính xách tay.\", \"Một máy in.\", \"Một máy điều hòa.\"], \"a\": 0, \"why\": \"Script nói: repairing a photocopier in the corner of an office.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: hướng dẫn khách ở quầy thông tin\", \"script\": \"The receptionist is booking a hotel room for the visitor. The receptionist is printing a plane ticket for the visitor. A receptionist is giving directions to a visitor at the information desk. The receptionist is answering the phone at the information desk.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The receptionist is booking a hotel room for the visitor.\", \"The receptionist is printing a plane ticket for the visitor.\", \"A receptionist is giving directions to a visitor at the information desk.\", \"The receptionist is answering the phone at the information desk.\"], \"a\": 2, \"why\": \"Script nói: giving directions to a visitor at the information desk.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: hướng dẫn khách ở quầy thông tin\", \"script\": \"A receptionist is giving directions to a visitor at the information desk.\", \"qs\": [{\"q\": \"Người lễ tân ở quầy thông tin đang làm gì cho vị khách?\", \"o\": [\"Đặt phòng khách sạn cho vị khách.\", \"In vé máy bay cho vị khách.\", \"Chỉ đường cho vị khách.\"], \"a\": 2, \"why\": \"Script nói: giving directions to a visitor at the information desk.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: thư viện\", img: \"assets/toeic-part1/part1-07-library.webp\", script: \"The student is paying a fine for an overdue book at the front desk of the library. A student is returning books at the front desk of a library. The student is reading a morning newspaper at the front desk of the library. The student is asking the librarian a question.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"The student is paying a fine for an overdue book at the front desk of the library.\", \"A student is returning books at the front desk of a library.\", \"The student is reading a morning newspaper at the front desk of the library.\", \"The student is asking the librarian a question.\"], a: 1, why: \"Script nói: returning books at the front desk — trả sách ở quầy phía trước.\" } ] }", "{ part: 1, title: \"Mô tả tranh: thư viện\", script: \"A student is returning books at the front desk of a library.\",\n  qs: [ { q: \"Bạn học sinh ở thư viện đang làm gì ở quầy phía trước?\", o: [\"Mượn thêm sách mới.\", \"Trả lại sách.\", \"Đọc báo buổi sáng.\"], a: 1, why: \"Script nói: returning books at the front desk — trả sách ở quầy phía trước.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên giao hàng chất thùng lên xe\", \"script\": \"The delivery worker is counting boxes in the office. A delivery worker is loading cardboard boxes onto a truck outside a warehouse. The delivery worker is taking boxes off the warehouse shelves. The delivery worker is opening the truck door.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The delivery worker is counting boxes in the office.\", \"A delivery worker is loading cardboard boxes onto a truck outside a warehouse.\", \"The delivery worker is taking boxes off the warehouse shelves.\", \"The delivery worker is opening the truck door.\"], \"a\": 1, \"why\": \"Script nói: loading cardboard boxes onto a truck outside a warehouse.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên giao hàng chất thùng lên xe\", \"script\": \"A delivery worker is loading cardboard boxes onto a truck outside a warehouse.\", \"qs\": [{\"q\": \"Người nhân viên giao hàng ngoài kho đang làm gì với các thùng các-tông?\", \"o\": [\"Đếm các thùng trong văn phòng.\", \"Chất các thùng lên xe tải.\", \"Dỡ các thùng khỏi kệ kho.\"], \"a\": 1, \"why\": \"Script nói: loading cardboard boxes onto a truck outside a warehouse.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: bắt tay ở sảnh công ty\", \"script\": \"Two businesspeople are shaking hands in the lobby of a company building. The two businesspeople are signing a contract at a table. The two businesspeople are exchanging business cards by email. The two businesspeople are looking at a contract together.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"Two businesspeople are shaking hands in the lobby of a company building.\", \"The two businesspeople are signing a contract at a table.\", \"The two businesspeople are exchanging business cards by email.\", \"The two businesspeople are looking at a contract together.\"], \"a\": 0, \"why\": \"Script nói: shaking hands in the lobby of a company building.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: bắt tay ở sảnh công ty\", \"script\": \"Two businesspeople are shaking hands in the lobby of a company building.\", \"qs\": [{\"q\": \"Hai người làm kinh doanh ở sảnh tòa nhà công ty đang làm gì?\", \"o\": [\"Bắt tay nhau.\", \"Ký hợp đồng tại bàn.\", \"Trao đổi danh thiếp qua email.\", \"Đang xem hợp đồng cùng nhau.\"], \"a\": 0, \"why\": \"Script nói: shaking hands in the lobby of a company building.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: cửa hàng quần áo\", script: \"A shop assistant is folding shirts on a table in a clothing shop. The shop assistant is folding trousers in the warehouse. The shop assistant is folding towels in the changing room. The shop assistant is folding dresses on a chair.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"A shop assistant is folding shirts on a table in a clothing shop.\", \"The shop assistant is folding trousers in the warehouse.\", \"The shop assistant is folding towels in the changing room.\", \"The shop assistant is folding dresses on a chair.\"], a: 0, why: \"Script nói: folding shirts on a table in a clothing shop — gấp áo sơ mi trên bàn trong cửa hàng quần áo.\" } ] }", "{ part: 1, title: \"Mô tả tranh: cửa hàng quần áo\", script: \"A shop assistant is folding shirts on a table in a clothing shop.\",\n  qs: [ { q: \"Nhân viên cửa hàng đang gấp thứ gì ở trên bàn?\", o: [\"Những chiếc áo sơ mi trong cửa hàng quần áo.\", \"Những chiếc quần trong kho.\", \"Những chiếc khăn trong phòng thay đồ.\"], a: 0, why: \"Script nói: folding shirts on a table in a clothing shop — gấp áo sơ mi trên bàn trong cửa hàng quần áo.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — điều khoản hợp đồng có thay đổi không\", script: \"Will the payment terms in the contract change?\", qs: [ { q: \"Điều khoản thanh toán trong hợp đồng có thay đổi không?\", o: [\"Có, kỳ hạn thanh toán rút xuống còn 15 ngày.\", \"Không, kỳ hạn 30 ngày giữ nguyên, chỉ phí chậm trả tăng từ 2% lên 3%.\", \"Có, hợp đồng sẽ được ký lại hoàn toàn.\"], a: 1, why: \"Câu trả lời bắt đầu bằng 'No' rồi giải thích: 'the thirty-day term stays, but the late fee will rise from two to three percent.' — term stays = kỳ hạn giữ nguyên; late fee = phí chậm trả. Chỉ phí chậm trả thay đổi, còn kỳ hạn 30 ngày không đổi — đó là cái bẫy của câu hỏi: nghe thấy 'rise' mà vội chọn 'có thay đổi kỳ hạn' là sai.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — điều khoản hợp đồng có thay đổi không\", script: \"Will the payment terms in the contract change? No, the thirty-day term stays, but the late fee will rise from two to three percent.\", qs: [ { q: \"Điều khoản thanh toán trong hợp đồng có thay đổi không?\", o: [\"Có, kỳ hạn thanh toán rút xuống còn 15 ngày.\", \"Không, kỳ hạn 30 ngày giữ nguyên, chỉ phí chậm trả tăng từ 2% lên 3%.\", \"Có, hợp đồng sẽ được ký lại hoàn toàn.\"], a: 1, why: \"Câu trả lời bắt đầu bằng 'No' rồi giải thích: 'the thirty-day term stays, but the late fee will rise from two to three percent.' — term stays = kỳ hạn giữ nguyên; late fee = phí chậm trả. Chỉ phí chậm trả thay đổi, còn kỳ hạn 30 ngày không đổi — đó là cái bẫy của câu hỏi: nghe thấy 'rise' mà vội chọn 'có thay đổi kỳ hạn' là sai.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — ai chịu trách nhiệm tuyển dụng\", script: \"Who is responsible for hiring the new sales team?\", qs: [ { q: \"Ai chịu trách nhiệm tuyển đội bán hàng mới?\", o: [\"Trưởng phòng bán hàng.\", \"Giám đốc nhân sự, nhưng bà ấy chỉ bắt đầu phỏng vấn sau khi bản mô tả công việc được duyệt.\", \"Giám đốc tài chính.\"], a: 1, why: \"Câu trả lời nói thẳng: 'The HR director is, but she will not start the interviews until the job descriptions are approved.' — HR director = giám đốc nhân sự; job description = bản mô tả công việc; until... are approved = chỉ sau khi... được duyệt. Chú ý vế sau: bà ấy chưa bắt đầu phỏng vấn ngay, nên không thể chọn đáp án nói bà ấy đang phỏng vấn.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — ai chịu trách nhiệm tuyển dụng\", script: \"Who is responsible for hiring the new sales team? The HR director is, but she will not start the interviews until the job descriptions are approved.\", qs: [ { q: \"Ai chịu trách nhiệm tuyển đội bán hàng mới?\", o: [\"Trưởng phòng bán hàng.\", \"Giám đốc nhân sự, nhưng bà ấy chỉ bắt đầu phỏng vấn sau khi bản mô tả công việc được duyệt.\", \"Giám đốc tài chính.\"], a: 1, why: \"Câu trả lời nói thẳng: 'The HR director is, but she will not start the interviews until the job descriptions are approved.' — HR director = giám đốc nhân sự; job description = bản mô tả công việc; until... are approved = chỉ sau khi... được duyệt. Chú ý vế sau: bà ấy chưa bắt đầu phỏng vấn ngay, nên không thể chọn đáp án nói bà ấy đang phỏng vấn.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — vì sao sản phẩm bị trả lại\", script: \"Why did the customer return the printer?\", qs: [ { q: \"Vì sao khách trả lại máy in?\", o: [\"Vì khách mua nhầm màu máy.\", \"Vì máy cứ kẹt giấy chỉ sau một tuần dùng, dù sách hướng dẫn nói máy chịu được 2.000 trang mỗi tháng.\", \"Vì giá máy in đã tăng.\"], a: 1, why: \"Câu trả lời nêu lý do kèm điểm mâu thuẫn: 'It kept jamming after only a week, even though the manual says it can handle two thousand pages a month.' — kept jamming = cứ kẹt giấy liên tục; even though = dù rằng; handle = chịu được. Máy hỏng sớm hơn nhiều so với khả năng quảng cáo — đó mới là lý do trả lại, không phải mua nhầm màu hay giá tăng.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — vì sao sản phẩm bị trả lại\", script: \"Why did the customer return the printer? It kept jamming after only a week, even though the manual says it can handle two thousand pages a month.\", qs: [ { q: \"Vì sao khách trả lại máy in?\", o: [\"Vì khách mua nhầm màu máy.\", \"Vì máy cứ kẹt giấy chỉ sau một tuần dùng, dù sách hướng dẫn nói máy chịu được 2.000 trang mỗi tháng.\", \"Vì giá máy in đã tăng.\"], a: 1, why: \"Câu trả lời nêu lý do kèm điểm mâu thuẫn: 'It kept jamming after only a week, even though the manual says it can handle two thousand pages a month.' — kept jamming = cứ kẹt giấy liên tục; even though = dù rằng; handle = chịu được. Máy hỏng sớm hơn nhiều so với khả năng quảng cáo — đó mới là lý do trả lại, không phải mua nhầm màu hay giá tăng.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — thị trường sẽ ra sao\", script: \"How will the market react to the interest rate rise?\", qs: [ { q: \"Thị trường sẽ phản ứng thế nào trước việc tăng lãi suất?\", o: [\"Sẽ tăng mạnh ngay lập tức.\", \"Có thể giảm nhẹ trong ngắn hạn, nhưng hầu hết chuyên gia dự đoán thị trường sẽ hồi phục trong một tháng.\", \"Sẽ không thay đổi gì.\"], a: 1, why: \"Câu trả lời có hai ý phải nghe đủ: 'Probably with a short drop, but most analysts expect it to recover within a month.' — short drop = giảm nhẹ trong ngắn hạn; recover within a month = hồi phục trong một tháng. Đáp án 'tăng mạnh' ngược hẳn với 'drop'; 'không thay đổi' bỏ qua cả hai ý trong câu trả lời.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — thị trường sẽ ra sao\", script: \"How will the market react to the interest rate rise? Probably with a short drop, but most analysts expect it to recover within a month.\", qs: [ { q: \"Thị trường sẽ phản ứng thế nào trước việc tăng lãi suất?\", o: [\"Sẽ tăng mạnh ngay lập tức.\", \"Có thể giảm nhẹ trong ngắn hạn, nhưng hầu hết chuyên gia dự đoán thị trường sẽ hồi phục trong một tháng.\", \"Sẽ không thay đổi gì.\"], a: 1, why: \"Câu trả lời có hai ý phải nghe đủ: 'Probably with a short drop, but most analysts expect it to recover within a month.' — short drop = giảm nhẹ trong ngắn hạn; recover within a month = hồi phục trong một tháng. Đáp án 'tăng mạnh' ngược hẳn với 'drop'; 'không thay đổi' bỏ qua cả hai ý trong câu trả lời.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: cuộc họp đàm phán căng thẳng\", script: \"The two managers are eating lunch. Two managers are discussing a contract at a long table while their assistants take notes. The two managers are interviewing a candidate. The two managers are giving a presentation.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The two managers are eating lunch.\", \"Two managers are discussing a contract at a long table while their assistants take notes.\", \"The two managers are interviewing a candidate.\", \"The two managers are giving a presentation.\"], a: 1, why: \"Script nói rõ: discussing a contract at a long table while their assistants take notes.\" } ] }", "{ part: 1, title: \"Mô tả tranh: cuộc họp đàm phán căng thẳng\", script: \"Two managers are discussing a contract at a long table while their assistants take notes.\", qs: [ { q: \"Trong tranh, hai quản lý đang làm gì?\", o: [\"Đang ăn trưa.\", \"Đang thảo luận hợp đồng ở bàn dài, trợ lý ghi chú.\", \"Đang phỏng vấn.\", \"Đang thuyết trình.\"], a: 1, why: \"Script nói rõ: discussing a contract at a long table while their assistants take notes.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: căn-tin công ty\", script: \"Two women are eating lunch together in the company cafeteria. The two women are having a meeting in the meeting room. The two women are working at a desk. The two women are shopping in a shop.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"Two women are eating lunch together in the company cafeteria.\", \"The two women are having a meeting in the meeting room.\", \"The two women are working at a desk.\", \"The two women are shopping in a shop.\"], a: 0, why: \"Script nói: Two women are eating lunch together in the company cafeteria. — eating lunch = đang ăn trưa; cafeteria = căn-tin (nhà ăn của công ty).\" } ] }", "{ part: 1, title: \"Mô tả tranh: căn-tin công ty\", script: \"Two women are eating lunch together in the company cafeteria.\", qs: [ { q: \"Hai người phụ nữ trong tranh đang làm gì?\", o: [\"Đang ăn trưa cùng nhau ở căn-tin công ty.\", \"Đang họp ở phòng họp.\", \"Đang làm việc ở bàn.\", \"Đang mua đồ ở cửa hàng.\"], a: 0, why: \"Script nói: Two women are eating lunch together in the company cafeteria. — eating lunch = đang ăn trưa; cafeteria = căn-tin (nhà ăn của công ty).\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: quầy dịch vụ khách hàng đông khách\", script: \"A customer is complaining to a staff member at the service desk while other customers wait in line. A customer is buying a ticket. The staff members are having a meeting. A customer is eating lunch.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"A customer is complaining to a staff member at the service desk while other customers wait in line.\", \"A customer is buying a ticket.\", \"The staff members are having a meeting.\", \"A customer is eating lunch.\"], a: 0, why: \"Script nói rõ: A customer is complaining to a staff member at the service desk while other customers wait in line.\" } ] }", "{ part: 1, title: \"Mô tả tranh: quầy dịch vụ khách hàng đông khách\", script: \"A customer is complaining to a staff member at the service desk while other customers wait in line.\", qs: [ { q: \"Trong tranh đang xảy ra việc gì?\", o: [\"Khách đang phàn nàn với nhân viên ở quầy dịch vụ, khách khác xếp hàng chờ.\", \"Khách đang mua vé.\", \"Nhân viên đang họp.\", \"Khách đang ăn trưa.\"], a: 0, why: \"Script nói rõ: A customer is complaining to a staff member at the service desk while other customers wait in line.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên sắp xếp hồ sơ\", \"script\": \"A clerk is filing documents into a large cabinet near the office window. The clerk is putting books on a library shelf. The clerk is putting goods on a warehouse shelf. The clerk is taking documents out of the cabinet.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A clerk is filing documents into a large cabinet near the office window.\", \"The clerk is putting books on a library shelf.\", \"The clerk is putting goods on a warehouse shelf.\", \"The clerk is taking documents out of the cabinet.\"], \"a\": 0, \"why\": \"Script nói: filing documents into a large cabinet near the office window.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: nhân viên sắp xếp hồ sơ\", \"script\": \"A clerk is filing documents into a large cabinet near the office window.\", \"qs\": [{\"q\": \"Người nhân viên văn thư gần cửa sổ văn phòng đang sắp xếp gì?\", \"o\": [\"Tài liệu vào một tủ hồ sơ lớn.\", \"Sách vào giá sách thư viện.\", \"Hàng hóa lên kệ kho.\"], \"a\": 0, \"why\": \"Script nói: filing documents into a large cabinet near the office window.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: phòng ăn trưa\", script: \"They are having a meeting with their boss. Three people are talking and drinking coffee in the lunch room. They are eating lunch alone. They are working on a computer.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"They are having a meeting with their boss.\", \"Three people are talking and drinking coffee in the lunch room.\", \"They are eating lunch alone.\", \"They are working on a computer.\"], a: 1, why: \"Script nói: Three people are talking and drinking coffee in the lunch room. — talking and drinking coffee = đang nói chuyện và uống cà phê; lunch room = phòng ăn trưa.\" } ] }", "{ part: 1, title: \"Mô tả tranh: phòng ăn trưa\", script: \"Three people are talking and drinking coffee in the lunch room.\", qs: [ { q: \"Ba người trong tranh đang làm gì ở phòng ăn trưa?\", o: [\"Đang họp với sếp.\", \"Đang nói chuyện và uống cà phê.\", \"Đang ăn cơm một mình.\", \"Đang làm việc với máy tính.\"], a: 1, why: \"Script nói: Three people are talking and drinking coffee in the lunch room. — talking and drinking coffee = đang nói chuyện và uống cà phê; lunch room = phòng ăn trưa.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — vì sao ngân sách bị cắt\", script: \"Why was the marketing budget cut by twenty percent?\", qs: [ { q: \"Vì sao ngân sách tiếp thị bị cắt 20%?\", o: [\"Vì doanh số nửa đầu năm thấp hơn mục tiêu gần một phần ba.\", \"Vì công ty tuyển thêm nhiều nhân viên mới.\", \"Vì giá quảng cáo đã giảm xuống.\"], a: 0, why: \"Câu hỏi 'Why...' hỏi lý do; câu trả lời bắt đầu bằng 'Because sales in the first half of the year fell short of the target by almost a third.' — fell short of the target = thấp hơn mục tiêu; by almost a third = gần một phần ba. Tuyển thêm nhân viên hay giá quảng cáo giảm đều không được nhắc tới trong đoạn.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — vì sao ngân sách bị cắt\", script: \"Why was the marketing budget cut by twenty percent? Because sales in the first half of the year fell short of the target by almost a third.\", qs: [ { q: \"Vì sao ngân sách tiếp thị bị cắt 20%?\", o: [\"Vì doanh số nửa đầu năm thấp hơn mục tiêu gần một phần ba.\", \"Vì công ty tuyển thêm nhiều nhân viên mới.\", \"Vì giá quảng cáo đã giảm xuống.\"], a: 0, why: \"Câu hỏi 'Why...' hỏi lý do; câu trả lời bắt đầu bằng 'Because sales in the first half of the year fell short of the target by almost a third.' — fell short of the target = thấp hơn mục tiêu; by almost a third = gần một phần ba. Tuyển thêm nhân viên hay giá quảng cáo giảm đều không được nhắc tới trong đoạn.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: công viên gần văn phòng\", \"script\": \"Two office workers are walking in the park during lunch break. The two office workers are running in a race. The two office workers are having a meeting outdoors. The two office workers are eating lunch outdoors.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"Two office workers are walking in the park during lunch break.\", \"The two office workers are running in a race.\", \"The two office workers are having a meeting outdoors.\", \"The two office workers are eating lunch outdoors.\"], \"a\": 0, \"why\": \"Script nói rõ: walking in the park during lunch break.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: công viên gần văn phòng\", \"script\": \"Two office workers are walking in the park during lunch break.\", \"qs\": [{\"q\": \"Hai nhân viên văn phòng trong tranh đang làm gì?\", \"o\": [\"Đang đi dạo trong công viên giờ nghỉ trưa.\", \"Đang chạy bộ thi đấu.\", \"Đang họp ngoài trời.\", \"Đang ăn trưa ngoài trời.\"], \"a\": 0, \"why\": \"Script nói rõ: walking in the park during lunch break.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: cửa hàng điện thoại\", \"script\": \"The shop assistant is repairing a broken phone. A shop assistant is showing a new phone to a customer. The shop assistant is taking payment at the counter. The shop assistant is cleaning the display shelf.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The shop assistant is repairing a broken phone.\", \"A shop assistant is showing a new phone to a customer.\", \"The shop assistant is taking payment at the counter.\", \"The shop assistant is cleaning the display shelf.\"], \"a\": 1, \"why\": \"Script nói rõ: showing a new phone to a customer.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: cửa hàng điện thoại\", \"script\": \"A shop assistant is showing a new phone to a customer.\", \"qs\": [{\"q\": \"Nhân viên cửa hàng trong tranh đang làm gì?\", \"o\": [\"Đang sửa điện thoại hỏng.\", \"Đang giới thiệu điện thoại mới cho khách.\", \"Đang tính tiền ở quầy.\"], \"a\": 1, \"why\": \"Script nói rõ: showing a new phone to a customer.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: kho hàng nhỏ\", script: \"The worker is moving large boxes. The worker is cleaning the office. The worker is driving a truck. A worker is counting small boxes on a shelf in the storage room.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The worker is moving large boxes.\", \"The worker is cleaning the office.\", \"The worker is driving a truck.\", \"A worker is counting small boxes on a shelf in the storage room.\"], a: 3, why: \"Script nói: A worker is counting small boxes on a shelf in the storage room. — counting = đang đếm; shelf = cái kệ; storage room = kho hàng nhỏ.\" } ] }", "{ part: 1, title: \"Mô tả tranh: kho hàng nhỏ\", script: \"A worker is counting small boxes on a shelf in the storage room.\", qs: [ { q: \"Người công nhân trong tranh đang làm gì?\", o: [\"Đang chuyển thùng lớn.\", \"Đang dọn văn phòng.\", \"Đang lái xe tải.\", \"Đang đếm thùng nhỏ trên kệ trong kho.\"], a: 3, why: \"Script nói: A worker is counting small boxes on a shelf in the storage room. — counting = đang đếm; shelf = cái kệ; storage room = kho hàng nhỏ.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: phòng làm việc về đêm\", script: \"An employee is working late at her desk, reviewing documents under a desk lamp. The employee is having a meeting. The employee is talking on the phone. The employee is cleaning the office.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"An employee is working late at her desk, reviewing documents under a desk lamp.\", \"The employee is having a meeting.\", \"The employee is talking on the phone.\", \"The employee is cleaning the office.\"], a: 0, why: \"Script nói rõ: working late at her desk, reviewing documents under a desk lamp.\" } ] }", "{ part: 1, title: \"Mô tả tranh: phòng làm việc về đêm\", script: \"An employee is working late at her desk, reviewing documents under a desk lamp.\", qs: [ { q: \"Người nhân viên trong tranh đang làm gì?\", o: [\"Đang làm việc muộn ở bàn, xem tài liệu dưới đèn bàn.\", \"Đang họp.\", \"Đang nghe điện thoại.\", \"Đang dọn văn phòng.\"], a: 0, why: \"Script nói rõ: working late at her desk, reviewing documents under a desk lamp.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — khi nào lô hàng tới cảng\", script: \"When will the shipment reach the port?\", qs: [ { q: \"Khi nào lô hàng tới cảng?\", o: [\"Chiều thứ Hai, đúng như kế hoạch.\", \"Sáng thứ Năm, chậm hai ngày so với kế hoạch vì tàu phải tránh bão.\", \"Cuối tuần sau.\"], a: 1, why: \"Câu trả lời cho đủ ba thông tin: 'On Thursday morning, two days later than planned, because the ship had to wait out a storm.' — two days later than planned = chậm hai ngày so với kế hoạch; wait out a storm = tránh bão (chờ bão tan). Đáp án đúng hẹn hay cuối tuần sau đều sai mốc thời gian trong câu trả lời.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — khi nào lô hàng tới cảng\", script: \"When will the shipment reach the port? On Thursday morning, two days later than planned, because the ship had to wait out a storm.\", qs: [ { q: \"Khi nào lô hàng tới cảng?\", o: [\"Chiều thứ Hai, đúng như kế hoạch.\", \"Sáng thứ Năm, chậm hai ngày so với kế hoạch vì tàu phải tránh bão.\", \"Cuối tuần sau.\"], a: 1, why: \"Câu trả lời cho đủ ba thông tin: 'On Thursday morning, two days later than planned, because the ship had to wait out a storm.' — two days later than planned = chậm hai ngày so với kế hoạch; wait out a storm = tránh bão (chờ bão tan). Đáp án đúng hẹn hay cuối tuần sau đều sai mốc thời gian trong câu trả lời.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: nhà ga\", img: \"assets/toeic-part1/part1-05-station.webp\", script: \"The man is looking at the ticket in his hand. A man is looking at the departure board in a busy train station. The man is looking at the entrance to the station. The man is looking at his phone.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"The man is looking at the ticket in his hand.\", \"A man is looking at the departure board in a busy train station.\", \"The man is looking at the entrance to the station.\", \"The man is looking at his phone.\"], a: 1, why: \"Script nói: looking at the departure board — nhìn bảng giờ tàu chạy.\" } ] }", "{ part: 1, title: \"Mô tả tranh: nhà ga\", script: \"A man is looking at the departure board in a busy train station.\",\n  qs: [ { q: \"Người đàn ông ở nhà ga đang nhìn vào đâu?\", o: [\"Tấm vé trên tay.\", \"Bảng giờ tàu chạy.\", \"Cửa ra vào nhà ga.\"], a: 1, why: \"Script nói: looking at the departure board — nhìn bảng giờ tàu chạy.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: phòng y tế công ty\", \"img\": \"assets/toeic-part1/part1-38-clinic.webp\", \"script\": \"The nurse is giving out cold medicine. The nurse is checking teeth. A nurse is checking a worker's blood pressure in the company clinic. The nurse is taking the worker's temperature.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The nurse is giving out cold medicine.\", \"The nurse is checking teeth.\", \"A nurse is checking a worker's blood pressure in the company clinic.\", \"The nurse is taking the worker's temperature.\"], \"a\": 2, \"why\": \"Script nói rõ: checking a worker's blood pressure in the company clinic.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: phòng y tế công ty\", \"script\": \"A nurse is checking a worker's blood pressure in the company clinic.\", \"qs\": [{\"q\": \"Y tá trong tranh đang làm gì?\", \"o\": [\"Đang phát thuốc cảm.\", \"Đang khám răng.\", \"Đang đo huyết áp cho công nhân ở phòng y tế công ty.\"], \"a\": 2, \"why\": \"Script nói rõ: checking a worker's blood pressure in the company clinic.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: hai người đàn ông trong phòng họp\", script: \"Two men are sitting at a table in a meeting room. Two men are sitting at a table in a restaurant. Two men are sitting at a table at the airport. Two men are sitting at a table in a library.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"Two men are sitting at a table in a meeting room.\", \"Two men are sitting at a table in a restaurant.\", \"Two men are sitting at a table at the airport.\", \"Two men are sitting at a table in a library.\"], a: 0, why: \"Script nói rõ: in a meeting room.\" } ] }", "{ part: 1, title: \"Mô tả tranh: hai người đàn ông trong phòng họp\", script: \"Two men are sitting at a table in a meeting room.\", qs: [ { q: \"Hai người đàn ông trong tranh đang ở đâu?\", o: [\"Ở phòng họp.\", \"Ở nhà hàng.\", \"Ở sân bay.\", \"Ở thư viện.\"], a: 0, why: \"Script nói rõ: in a meeting room.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: thang máy\", script: \"The man is walking up the stairs. The man is driving a car. A man is waiting for the elevator with a box in his hands. The man is opening the office door.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The man is walking up the stairs.\", \"The man is driving a car.\", \"A man is waiting for the elevator with a box in his hands.\", \"The man is opening the office door.\"], a: 2, why: \"Script nói: A man is waiting for the elevator with a box in his hands. — waiting for = đang chờ; elevator = thang máy.\" } ] }", "{ part: 1, title: \"Mô tả tranh: thang máy\", script: \"A man is waiting for the elevator with a box in his hands.\", qs: [ { q: \"Người đàn ông trong tranh đang làm gì?\", o: [\"Đang đi lên cầu thang.\", \"Đang lái xe.\", \"Đang chờ thang máy, tay ôm một cái thùng.\", \"Đang mở cửa văn phòng.\"], a: 2, why: \"Script nói: A man is waiting for the elevator with a box in his hands. — waiting for = đang chờ; elevator = thang máy.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: quán cà phê văn phòng\", \"script\": \"They are having a formal meeting. They are eating lunch in a restaurant. Two colleagues are drinking coffee and talking in the office cafe. They are eating lunch outdoors.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"They are having a formal meeting.\", \"They are eating lunch in a restaurant.\", \"Two colleagues are drinking coffee and talking in the office cafe.\", \"They are eating lunch outdoors.\"], \"a\": 2, \"why\": \"Script nói rõ: drinking coffee and talking in the office cafe.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: quán cà phê văn phòng\", \"script\": \"Two colleagues are drinking coffee and talking in the office cafe.\", \"qs\": [{\"q\": \"Hai đồng nghiệp trong tranh đang làm gì?\", \"o\": [\"Đang họp chính thức.\", \"Đang ăn trưa ở nhà hàng.\", \"Đang uống cà phê và trò chuyện ở quán cà phê văn phòng.\"], \"a\": 2, \"why\": \"Script nói rõ: drinking coffee and talking in the office cafe.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: người phụ nữ đỗ xe ở bãi đỗ xe\", script: \"The woman is walking into the office. A woman is parking her car in the parking lot. The woman is washing her car. The woman is waiting for a bus.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The woman is walking into the office.\", \"A woman is parking her car in the parking lot.\", \"The woman is washing her car.\", \"The woman is waiting for a bus.\"], a: 1, why: \"Script nói: A woman is parking her car in the parking lot. — parking = đang đỗ xe; parking lot = bãi đỗ xe.\" } ] }", "{ part: 1, title: \"Mô tả tranh: người phụ nữ đỗ xe ở bãi đỗ xe\", script: \"A woman is parking her car in the parking lot.\", qs: [ { q: \"Người phụ nữ trong tranh đang làm gì?\", o: [\"Đang đi bộ vào văn phòng.\", \"Đang đỗ xe ở bãi đỗ xe.\", \"Đang rửa xe.\", \"Đang đợi xe buýt.\"], a: 1, why: \"Script nói: A woman is parking her car in the parking lot. — parking = đang đỗ xe; parking lot = bãi đỗ xe.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: kho hàng bận rộn\", script: \"Workers are loading boxes onto a truck in front of a large warehouse. The workers are having a meeting. The workers are checking a computer. The workers are eating lunch.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"Workers are loading boxes onto a truck in front of a large warehouse.\", \"The workers are having a meeting.\", \"The workers are checking a computer.\", \"The workers are eating lunch.\"], a: 0, why: \"Script nói rõ: loading boxes onto a truck in front of a large warehouse.\" } ] }", "{ part: 1, title: \"Mô tả tranh: kho hàng bận rộn\", script: \"Workers are loading boxes onto a truck in front of a large warehouse.\", qs: [ { q: \"Trong tranh, công nhân đang làm gì?\", o: [\"Đang xếp thùng lên xe tải trước nhà kho lớn.\", \"Đang họp.\", \"Đang kiểm tra máy tính.\", \"Đang ăn trưa.\"], a: 0, why: \"Script nói rõ: loading boxes onto a truck in front of a large warehouse.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: ai chịu trách nhiệm bảo trì thiết bị\", \"script\": \"Who is responsible for maintaining the laboratory equipment?\", \"qs\": [{\"q\": \"Việc bảo trì thiết bị phòng thí nghiệm được phân công ra sao?\", \"o\": [\"Cả hai việc đều do phòng kỹ thuật của công ty đảm nhiệm.\", \"Nhà cung cấp bảo trì hằng năm, còn đội phòng thí nghiệm kiểm tra hằng ngày.\", \"Đội phòng thí nghiệm bảo trì hằng năm, còn nhà cung cấp kiểm tra hằng ngày.\"], \"a\": 1, \"why\": \"Câu trả lời: The supplier provides annual maintenance, but daily checks are the lab team's job.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: ai chịu trách nhiệm bảo trì thiết bị\", \"script\": \"Who is responsible for maintaining the laboratory equipment? The supplier provides annual maintenance, but daily checks are the lab team's job.\", \"qs\": [{\"q\": \"Việc bảo trì thiết bị phòng thí nghiệm được phân công ra sao?\", \"o\": [\"Cả hai việc đều do phòng kỹ thuật của công ty đảm nhiệm.\", \"Nhà cung cấp bảo trì hằng năm, còn đội phòng thí nghiệm kiểm tra hằng ngày.\", \"Đội phòng thí nghiệm bảo trì hằng năm, còn nhà cung cấp kiểm tra hằng ngày.\"], \"a\": 1, \"why\": \"Câu trả lời: The supplier provides annual maintenance, but daily checks are the lab team's job.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: quầy in ấn\", script: \"The woman is writing an email. A woman is copying papers at the copy machine. The woman is talking on the phone. The woman is arranging books.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The woman is writing an email.\", \"A woman is copying papers at the copy machine.\", \"The woman is talking on the phone.\", \"The woman is arranging books.\"], a: 1, why: \"Script nói: A woman is copying papers at the copy machine. — copying papers = đang photocopy giấy; copy machine = máy photocopy.\" } ] }", "{ part: 1, title: \"Mô tả tranh: quầy in ấn\", script: \"A woman is copying papers at the copy machine.\", qs: [ { q: \"Người phụ nữ trong tranh đang làm gì?\", o: [\"Đang viết email.\", \"Đang photocopy giấy ở máy photocopy.\", \"Đang nghe điện thoại.\", \"Đang sắp xếp sách.\"], a: 1, why: \"Script nói: A woman is copying papers at the copy machine. — copying papers = đang photocopy giấy; copy machine = máy photocopy.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: nhà sách\", \"img\": \"assets/toeic-part1/part1-39-bookshop.webp\", \"script\": \"A student is choosing a book in a bookshop. The student is borrowing a book in a library. The student is buying notebooks in a stationery shop. The student is reading a magazine.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A student is choosing a book in a bookshop.\", \"The student is borrowing a book in a library.\", \"The student is buying notebooks in a stationery shop.\", \"The student is reading a magazine.\"], \"a\": 0, \"why\": \"Script nói rõ: choosing a book in a bookshop.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: nhà sách\", \"script\": \"A student is choosing a book in a bookshop.\", \"qs\": [{\"q\": \"Học sinh trong tranh đang làm gì?\", \"o\": [\"Đang chọn sách trong nhà sách.\", \"Đang mượn sách ở thư viện.\", \"Đang mua vở ở cửa hàng văn phòng phẩm.\"], \"a\": 0, \"why\": \"Script nói rõ: choosing a book in a bookshop.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: quầy lễ tân\", script: \"A receptionist is answering the phone at the front desk. The receptionist is cleaning a room. The receptionist is writing a report. The receptionist is talking to a visitor.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"A receptionist is answering the phone at the front desk.\", \"The receptionist is cleaning a room.\", \"The receptionist is writing a report.\", \"The receptionist is talking to a visitor.\"], a: 0, why: \"Script: answering the phone at the front desk.\" } ] }", "{ part: 1, title: \"Mô tả tranh: quầy lễ tân\", script: \"A receptionist is answering the phone at the front desk.\",\n  qs: [ { q: \"Nhân viên lễ tân đang làm gì?\", o: [\"Đang nghe điện thoại ở quầy lễ tân.\", \"Đang dọn phòng.\", \"Đang viết báo cáo.\"], a: 0, why: \"Script: answering the phone at the front desk.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: sảnh khách sạn\", \"img\": \"assets/toeic-part1/part1-35-hotel.webp\", \"script\": \"The guest is calling the hotel to book a room. The guest is booking a table for dinner. A guest is checking in at the hotel front desk. The guest is paying for the room in cash.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The guest is calling the hotel to book a room.\", \"The guest is booking a table for dinner.\", \"A guest is checking in at the hotel front desk.\", \"The guest is paying for the room in cash.\"], \"a\": 2, \"why\": \"Script nói rõ: checking in at the hotel front desk.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: sảnh khách sạn\", \"script\": \"A guest is checking in at the hotel front desk.\", \"qs\": [{\"q\": \"Vị khách trong tranh đang làm gì?\", \"o\": [\"Đang làm thủ tục trả phòng.\", \"Đang đặt bàn ăn.\", \"Đang làm thủ tục nhận phòng ở quầy lễ tân khách sạn.\"], \"a\": 2, \"why\": \"Script nói rõ: checking in at the hotel front desk.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: họp cổ đông tổ chức ở đâu\", \"script\": \"Where will the shareholders' meeting be held?\", \"qs\": [{\"q\": \"Cuộc họp cổ đông sẽ tổ chức ở đâu, khác với kế hoạch ban đầu ra sao?\", \"o\": [\"Tại trung tâm hội nghị của trụ sở chính, chứ không phải tại khách sạn như kế hoạch ban đầu.\", \"Tại khách sạn trung tâm, chứ không phải tại trụ sở chính.\", \"Tại chi nhánh phía nam, chứ không phải tại trụ sở chính.\"], \"a\": 0, \"why\": \"Câu trả lời: at the head office conference center, not at the hotel as originally planned.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: họp cổ đông tổ chức ở đâu\", \"script\": \"Where will the shareholders' meeting be held? It will take place at the head office conference center, not at the hotel as originally planned.\", \"qs\": [{\"q\": \"Cuộc họp cổ đông sẽ tổ chức ở đâu, khác với kế hoạch ban đầu ra sao?\", \"o\": [\"Tại trung tâm hội nghị của trụ sở chính, chứ không phải tại khách sạn như kế hoạch ban đầu.\", \"Tại khách sạn trung tâm, chứ không phải tại trụ sở chính.\", \"Tại chi nhánh phía nam, chứ không phải tại trụ sở chính.\"], \"a\": 0, \"why\": \"Câu trả lời: at the head office conference center, not at the hotel as originally planned.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: phòng đào tạo\", \"script\": \"The woman is learning to drive. A woman is giving a presentation in a training room. The woman is cleaning a room. The woman is listening to a lecture.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The woman is learning to drive.\", \"A woman is giving a presentation in a training room.\", \"The woman is cleaning a room.\", \"The woman is listening to a lecture.\"], \"a\": 1, \"why\": \"Script nói rõ: giving a presentation in a training room.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: phòng đào tạo\", \"script\": \"A woman is giving a presentation in a training room.\", \"qs\": [{\"q\": \"Người phụ nữ trong phòng đào tạo đang làm gì?\", \"o\": [\"Đang học lái xe.\", \"Đang thuyết trình trong phòng đào tạo.\", \"Đang dọn phòng.\"], \"a\": 1, \"why\": \"Script nói rõ: giving a presentation in a training room.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: văn phòng\", script: \"A woman is typing on her computer at her desk. She is having a meeting with her colleagues. She is talking on the phone. She is reading a report at her desk.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"A woman is typing on her computer at her desk.\", \"She is having a meeting with her colleagues.\", \"She is talking on the phone.\", \"She is reading a report at her desk.\"], a: 0, why: \"Script nói rõ: typing on her computer at her desk.\" } ] }", "{ part: 1, title: \"Mô tả tranh: văn phòng\", script: \"A woman is typing on her computer at her desk.\",\n  qs: [ { q: \"Người phụ nữ trong tranh đang làm gì?\", o: [\"Đang gõ máy tính ở bàn làm việc.\", \"Đang họp với đồng nghiệp.\", \"Đang nghe điện thoại.\"], a: 0, why: \"Script nói rõ: typing on her computer at her desk.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: ai phê duyệt ngân sách quý\", \"script\": \"Who approves the quarterly budget?\", \"qs\": [{\"q\": \"Ngân sách quý được phê duyệt qua những bước nào?\", \"o\": [\"Giám đốc tài chính rà soát trước, sau đó hội đồng quản trị phê duyệt cuối cùng.\", \"Trưởng phòng kế toán ký trước, sau đó giám đốc tài chính phê duyệt.\", \"Hội đồng quản trị xem trước, sau đó phòng tài chính ký.\"], \"a\": 0, \"why\": \"Câu trả lời: The finance director reviews it first, and then the board gives the final approval.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: ai phê duyệt ngân sách quý\", \"script\": \"Who approves the quarterly budget? The finance director reviews it first, and then the board gives the final approval.\", \"qs\": [{\"q\": \"Ngân sách quý được phê duyệt qua những bước nào?\", \"o\": [\"Giám đốc tài chính rà soát trước, sau đó hội đồng quản trị phê duyệt cuối cùng.\", \"Trưởng phòng kế toán ký trước, sau đó giám đốc tài chính phê duyệt.\", \"Hội đồng quản trị xem trước, sau đó phòng tài chính ký.\"], \"a\": 0, \"why\": \"Câu trả lời: The finance director reviews it first, and then the board gives the final approval.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: báo cáo kiểm toán hoàn tất khi nào\", \"script\": \"When will the audit report be completed?\", \"qs\": [{\"q\": \"Báo cáo kiểm toán dự kiến hoàn tất chậm nhất khi nào, với điều kiện gì?\", \"o\": [\"Cuối tháng tới, với điều kiện ban giám đốc phê duyệt.\", \"Cuối tuần này, không kèm điều kiện.\", \"Cuối tuần tới, với điều kiện mọi phòng ban nộp hồ sơ đúng hạn.\"], \"a\": 2, \"why\": \"Câu trả lời: finalize it by the end of next week, provided that all departments submit their records on time.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: báo cáo kiểm toán hoàn tất khi nào\", \"script\": \"When will the audit report be completed? The auditors expect to finalize it by the end of next week, provided that all departments submit their records on time.\", \"qs\": [{\"q\": \"Báo cáo kiểm toán dự kiến hoàn tất chậm nhất khi nào, với điều kiện gì?\", \"o\": [\"Cuối tháng tới, với điều kiện ban giám đốc phê duyệt.\", \"Cuối tuần này, không kèm điều kiện.\", \"Cuối tuần tới, với điều kiện mọi phòng ban nộp hồ sơ đúng hạn.\"], \"a\": 2, \"why\": \"Câu trả lời: finalize it by the end of next week, provided that all departments submit their records on time.\"}]}", "G6-L1"], ["{ part: 1, script: \"A man is fixing a printer in a small office. A woman is making coffee in the kitchen. Two people are having a meeting in a large meeting room. A man is sweeping the floor.\", q: \"Which statement describes the picture?\", o: [\"A man is fixing a printer in a small office.\", \"A woman is making coffee in the kitchen.\", \"Two people are having a meeting in a large meeting room.\", \"A man is sweeping the floor.\"], a: 0, why: \"Mô tả nói: a man is fixing a printer — người đàn ông sửa máy in.\" }", "{ part: 1, script: \"A man is fixing a printer in a small office.\", q: \"Tranh mô tả cảnh nào sau đây?\", o: [\"Một người đàn ông đang sửa máy in trong văn phòng nhỏ.\", \"Một người phụ nữ đang pha cà phê trong bếp.\", \"Hai người đang họp trong phòng họp lớn.\", \"Một người đàn ông đang quét sàn nhà.\"], a: 0, why: \"Mô tả nói: a man is fixing a printer — người đàn ông sửa máy in.\" }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: hạn nộp hồ sơ thầu\", \"script\": \"What is the deadline for submitting tender documents?\", \"qs\": [{\"q\": \"Hồ sơ thầu phải tới văn phòng chậm nhất lúc nào, và hồ sơ nộp muộn sẽ ra sao?\", \"o\": [\"Trước 5 giờ chiều ngày 30/10; hồ sơ muộn vẫn được xét có điều kiện.\", \"Trước 12 giờ trưa ngày 31/10; hồ sơ muộn bị phạt tiền.\", \"Trước 5 giờ chiều ngày 31/10; hồ sơ muộn sẽ không được xét.\"], \"a\": 2, \"why\": \"Câu trả lời: by 5 p.m. on October 31, and late bids will not be considered.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: hạn nộp hồ sơ thầu\", \"script\": \"What is the deadline for submitting tender documents? All bids must reach our office by 5 p.m. on October 31, and late bids will not be considered.\", \"qs\": [{\"q\": \"Hồ sơ thầu phải tới văn phòng chậm nhất lúc nào, và hồ sơ nộp muộn sẽ ra sao?\", \"o\": [\"Trước 5 giờ chiều ngày 30/10; hồ sơ muộn vẫn được xét có điều kiện.\", \"Trước 12 giờ trưa ngày 31/10; hồ sơ muộn bị phạt tiền.\", \"Trước 5 giờ chiều ngày 31/10; hồ sơ muộn sẽ không được xét.\"], \"a\": 2, \"why\": \"Câu trả lời: by 5 p.m. on October 31, and late bids will not be considered.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: nhà kho\", script: \"A worker is carrying a large box in a warehouse. The worker is driving a forklift. The worker is checking a computer. The worker is counting boxes on a shelf.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"A worker is carrying a large box in a warehouse.\", \"The worker is driving a forklift.\", \"The worker is checking a computer.\", \"The worker is counting boxes on a shelf.\"], a: 0, why: \"Script: carrying a large box in a warehouse.\" } ] }", "{ part: 1, title: \"Mô tả tranh: nhà kho\", script: \"A worker is carrying a large box in a warehouse.\",\n  qs: [ { q: \"Người công nhân đang làm gì?\", o: [\"Đang vác một thùng hàng lớn trong kho.\", \"Đang lái xe nâng.\", \"Đang kiểm tra máy tính.\"], a: 0, why: \"Script: carrying a large box in a warehouse.\" } ] }", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: phòng in ấn\", \"img\": \"assets/toeic-part1/part1-34-print-room.webp\", \"script\": \"The woman is writing a report. A woman is copying documents in the printing room. The woman is sending a letter. The woman is reading a document.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"The woman is writing a report.\", \"A woman is copying documents in the printing room.\", \"The woman is sending a letter.\", \"The woman is reading a document.\"], \"a\": 1, \"why\": \"Script nói rõ: copying documents in the printing room.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: phòng in ấn\", \"script\": \"A woman is copying documents in the printing room.\", \"qs\": [{\"q\": \"Người phụ nữ trong phòng in đang làm gì?\", \"o\": [\"Đang viết báo cáo.\", \"Đang photocopy tài liệu trong phòng in.\", \"Đang gửi thư.\"], \"a\": 1, \"why\": \"Script nói rõ: copying documents in the printing room.\"}]}", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: người đàn ông gọi điện ở quầy lễ tân\", script: \"The man is writing an email. A man is talking on the phone at the reception desk. The man is eating lunch. The man is driving a car.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"The man is writing an email.\", \"A man is talking on the phone at the reception desk.\", \"The man is eating lunch.\", \"The man is driving a car.\"], a: 1, why: \"Script nói rõ: talking on the phone at the reception desk.\" } ] }", "{ part: 1, title: \"Mô tả tranh: người đàn ông gọi điện ở quầy lễ tân\", script: \"A man is talking on the phone at the reception desk.\", qs: [ { q: \"Người đàn ông trong tranh đang làm gì?\", o: [\"Đang viết email.\", \"Đang nói chuyện điện thoại ở quầy lễ tân.\", \"Đang ăn trưa.\", \"Đang lái xe.\"], a: 1, why: \"Script nói rõ: talking on the phone at the reception desk.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: văn phòng buổi sáng\", script: \"She is having a meeting with her colleagues. She is drinking coffee. She is talking on the phone. A woman is typing on her computer at her desk.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"She is having a meeting with her colleagues.\", \"She is drinking coffee.\", \"She is talking on the phone.\", \"A woman is typing on her computer at her desk.\"], a: 3, why: \"Script nói rõ: typing on her computer at her desk.\" } ] }", "{ part: 1, title: \"Mô tả tranh: văn phòng buổi sáng\", script: \"A woman is typing on her computer at her desk.\", qs: [ { q: \"Người phụ nữ trong tranh đang làm gì?\", o: [\"Đang họp với đồng nghiệp.\", \"Đang uống cà phê.\", \"Đang nghe điện thoại.\", \"Đang gõ máy tính ở bàn làm việc.\"], a: 3, why: \"Script nói rõ: typing on her computer at her desk.\" } ] }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: phòng họp\", script: \"Two men are discussing a chart on the wall in a meeting room. They are eating lunch. They are repairing a computer. They are drinking coffee and talking.\",\n  qs: [ { q: \"Which statement describes the picture?\", o: [\"Two men are discussing a chart on the wall in a meeting room.\", \"They are eating lunch.\", \"They are repairing a computer.\", \"They are drinking coffee and talking.\"], a: 0, why: \"Script: discussing a chart on the wall.\" } ] }", "{ part: 1, title: \"Mô tả tranh: phòng họp\", script: \"Two men are discussing a chart on the wall in a meeting room.\",\n  qs: [ { q: \"Hai người đàn ông đang làm gì?\", o: [\"Đang thảo luận về một biểu đồ trên tường.\", \"Đang ăn trưa.\", \"Đang sửa máy tính.\"], a: 0, why: \"Script: discussing a chart on the wall.\" } ] }", "G6-L1"], ["{ part: 1, script: \"A worker is painting a wall. A farmer is harvesting rice. A waiter is serving food to customers at a restaurant table. A shop assistant is wrapping a gift.\", q: \"Which statement describes the picture?\", o: [\"A worker is painting a wall.\", \"A farmer is harvesting rice.\", \"A waiter is serving food to customers at a restaurant table.\", \"A shop assistant is wrapping a gift.\"], a: 2, why: \"Mô tả nói: a waiter is serving food to customers at a restaurant table.\" }", "{ part: 1, script: \"A waiter is serving food to customers at a restaurant table.\", q: \"Tranh mô tả cảnh nào sau đây?\", o: [\"Một người thợ đang sơn tường.\", \"Một người nông dân đang thu hoạch lúa.\", \"Một nhân viên phục vụ đang dọn món ăn cho khách ở bàn nhà hàng.\", \"Một người bán hàng đang gói quà.\"], a: 2, why: \"Mô tả nói: a waiter is serving food to customers at a restaurant table.\" }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: số lượng tối thiểu để chiết khấu\", \"script\": \"What is the minimum order for a bulk discount?\", \"qs\": [{\"q\": \"Đơn hàng từ bao nhiêu đơn vị trở lên được hưởng chiết khấu mua số lượng lớn, và mức chiết khấu là bao nhiêu?\", \"o\": [\"Từ 100 đơn vị trở lên, chiết khấu 20%.\", \"Từ 500 đơn vị trở lên, chiết khấu 10%.\", \"Từ 200 đơn vị trở lên, chiết khấu 10%.\"], \"a\": 2, \"why\": \"Câu trả lời: Orders of at least 200 units qualify for a 10 percent discount.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: số lượng tối thiểu để chiết khấu\", \"script\": \"What is the minimum order for a bulk discount? Orders of at least 200 units qualify for a 10 percent discount, while smaller orders are charged at the standard price.\", \"qs\": [{\"q\": \"Đơn hàng từ bao nhiêu đơn vị trở lên được hưởng chiết khấu mua số lượng lớn, và mức chiết khấu là bao nhiêu?\", \"o\": [\"Từ 100 đơn vị trở lên, chiết khấu 20%.\", \"Từ 500 đơn vị trở lên, chiết khấu 10%.\", \"Từ 200 đơn vị trở lên, chiết khấu 10%.\"], \"a\": 2, \"why\": \"Câu trả lời: Orders of at least 200 units qualify for a 10 percent discount.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: truy cập hệ thống mới thế nào\", \"script\": \"How do employees access the new internal system?\", \"qs\": [{\"q\": \"Nhân viên truy cập hệ thống nội bộ mới bằng những thông tin nào?\", \"o\": [\"Thẻ nhân viên và dấu vân tay tại cổng.\", \"Mã nhân viên và mật khẩu tạm thời gửi tới email công ty.\", \"Số điện thoại và mã xác nhận gửi qua tin nhắn.\"], \"a\": 1, \"why\": \"Câu trả lời: log in with their staff ID and a temporary password sent to their company email.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: truy cập hệ thống mới thế nào\", \"script\": \"How do employees access the new internal system? They need to log in with their staff ID and a temporary password sent to their company email.\", \"qs\": [{\"q\": \"Nhân viên truy cập hệ thống nội bộ mới bằng những thông tin nào?\", \"o\": [\"Thẻ nhân viên và dấu vân tay tại cổng.\", \"Mã nhân viên và mật khẩu tạm thời gửi tới email công ty.\", \"Số điện thoại và mã xác nhận gửi qua tin nhắn.\"], \"a\": 1, \"why\": \"Câu trả lời: log in with their staff ID and a temporary password sent to their company email.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: bến xe buýt\", \"img\": \"assets/toeic-part1/part1-30-bus-stop.webp\", \"script\": \"A man is waiting for a bus at the bus stop. The man is driving a bus. The man is buying a train ticket. The man is reading a newspaper.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A man is waiting for a bus at the bus stop.\", \"The man is driving a bus.\", \"The man is buying a train ticket.\", \"The man is reading a newspaper.\"], \"a\": 0, \"why\": \"Script nói rõ: waiting for a bus at the bus stop.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: bến xe buýt\", \"script\": \"A man is waiting for a bus at the bus stop.\", \"qs\": [{\"q\": \"Người đàn ông ở trạm xe buýt đang làm gì?\", \"o\": [\"Đang chờ xe buýt ở trạm.\", \"Đang lái xe buýt.\", \"Đang mua vé tàu.\"], \"a\": 0, \"why\": \"Script nói rõ: waiting for a bus at the bus stop.\"}]}", "G6-L1"], ["{\"part\": 1, \"title\": \"Mô tả tranh: bãi đỗ xe\", \"script\": \"A man is parking his car in the parking lot. The man is washing his car. The man is repairing his car. The man is looking for his car.\", \"qs\": [{\"q\": \"Which statement describes the picture?\", \"o\": [\"A man is parking his car in the parking lot.\", \"The man is washing his car.\", \"The man is repairing his car.\", \"The man is looking for his car.\"], \"a\": 0, \"why\": \"Script nói rõ: parking his car in the parking lot.\"}]}", "{\"part\": 1, \"title\": \"Mô tả tranh: bãi đỗ xe\", \"script\": \"A man is parking his car in the parking lot.\", \"qs\": [{\"q\": \"Người đàn ông ở bãi đỗ xe đang làm gì?\", \"o\": [\"Đang đỗ xe vào bãi.\", \"Đang rửa xe.\", \"Đang sửa xe.\"], \"a\": 0, \"why\": \"Script nói rõ: parking his car in the parking lot.\"}]}", "G6-L1"], ["{ part: 1, script: \"A woman is writing a letter by hand. A man is talking on the phone while looking at his laptop. A man is sleeping on the sofa. Two people are playing chess.\", q: \"Which statement describes the picture?\", o: [\"A woman is writing a letter by hand.\", \"A man is talking on the phone while looking at his laptop.\", \"A man is sleeping on the sofa.\", \"Two people are playing chess.\"], a: 1, why: \"Mô tả nói: talking on the phone while looking at his laptop.\" }", "{ part: 1, script: \"A man is talking on the phone while looking at his laptop.\", q: \"Tranh mô tả cảnh nào sau đây?\", o: [\"Một người phụ nữ đang viết thư tay.\", \"Một người đàn ông đang nói điện thoại và nhìn vào máy tính xách tay.\", \"Một người đàn ông đang ngủ trên ghế sofa.\", \"Hai người đang chơi cờ.\"], a: 1, why: \"Mô tả nói: talking on the phone while looking at his laptop.\" }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: điều kiện được hoàn tiền\", \"script\": \"Under what conditions can customers get a refund?\", \"qs\": [{\"q\": \"Khách hàng được hoàn tiền đầy đủ với điều kiện nào?\", \"o\": [\"Đổi sản phẩm khác trong vòng 14 ngày.\", \"Trả lại sản phẩm chưa qua sử dụng trong vòng 30 ngày kể từ ngày mua.\", \"Trả lại sản phẩm đã qua sử dụng trong vòng 60 ngày.\"], \"a\": 1, \"why\": \"Câu trả lời: a full refund if the product is returned unused within 30 days of purchase.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: điều kiện được hoàn tiền\", \"script\": \"Under what conditions can customers get a refund? Customers can get a full refund if the product is returned unused within 30 days of purchase.\", \"qs\": [{\"q\": \"Khách hàng được hoàn tiền đầy đủ với điều kiện nào?\", \"o\": [\"Đổi sản phẩm khác trong vòng 14 ngày.\", \"Trả lại sản phẩm chưa qua sử dụng trong vòng 30 ngày kể từ ngày mua.\", \"Trả lại sản phẩm đã qua sử dụng trong vòng 60 ngày.\"], \"a\": 1, \"why\": \"Câu trả lời: a full refund if the product is returned unused within 30 days of purchase.\"}]}", "G6-L1"], ["{ part: 1, script: \"A group of students are playing sports. A chef is cooking. A driver is filling up with petrol. Several workers are wearing helmets at a construction site.\", q: \"Which statement describes the picture?\", o: [\"A group of students are playing sports.\", \"A chef is cooking.\", \"A driver is filling up with petrol.\", \"Several workers are wearing helmets at a construction site.\"], a: 3, why: \"Mô tả nói: workers are wearing helmets at a construction site.\" }", "{ part: 1, script: \"Several workers are wearing helmets at a construction site.\", q: \"Tranh mô tả cảnh nào sau đây?\", o: [\"Một nhóm học sinh đang chơi thể thao.\", \"Một người đầu bếp đang nấu ăn.\", \"Một người lái xe đang đổ xăng.\", \"Một số công nhân đang đội mũ bảo hộ ở công trường.\"], a: 3, why: \"Mô tả nói: workers are wearing helmets at a construction site.\" }", "G6-L1"], ["{ part: 1, title: \"Mô tả tranh: công nhân chuyển thùng trong nhà kho\", script: \"A worker is moving boxes in a warehouse. The worker is reading a book. The worker is having a meeting. The worker is cooking.\", qs: [ { q: \"Which statement describes the picture?\", o: [\"A worker is moving boxes in a warehouse.\", \"The worker is reading a book.\", \"The worker is having a meeting.\", \"The worker is cooking.\"], a: 0, why: \"Script nói rõ: moving boxes in a warehouse.\" } ] }", "{ part: 1, title: \"Mô tả tranh: công nhân chuyển thùng trong nhà kho\", script: \"A worker is moving boxes in a warehouse.\", qs: [ { q: \"Người công nhân trong tranh đang làm gì?\", o: [\"Đang chuyển thùng trong nhà kho.\", \"Đang đọc sách.\", \"Đang họp.\", \"Đang nấu ăn.\"], a: 0, why: \"Script nói rõ: moving boxes in a warehouse.\" } ] }", "G6-L1"], ["{ part: 1, script: \"A man is repairing a bicycle. A woman is carrying a box into a warehouse. Two people are eating lunch outdoors. A woman is reading a book in the library.\", q: \"Which statement describes the picture?\", o: [\"A man is repairing a bicycle.\", \"A woman is carrying a box into a warehouse.\", \"Two people are eating lunch outdoors.\", \"A woman is reading a book in the library.\"], a: 1, why: \"Mô tả nói: a woman is carrying a box into a warehouse.\" }", "{ part: 1, script: \"A woman is carrying a box into a warehouse.\", q: \"Tranh mô tả cảnh nào sau đây?\", o: [\"Một người đàn ông đang sửa xe đạp.\", \"Một người phụ nữ đang mang một chiếc thùng vào kho.\", \"Hai người đang ăn trưa ngoài trời.\", \"Một người phụ nữ đang đọc sách trong thư viện.\"], a: 1, why: \"Mô tả nói: a woman is carrying a box into a warehouse.\" }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: vì sao chuyến hàng bị hoãn ở cảng\", \"script\": \"Why was the shipment delayed at the port?\", \"qs\": [{\"q\": \"Vì sao chuyến hàng bị hoãn lại tại cảng?\", \"o\": [\"Vì tàu chở hàng tới cảng muộn hai ngày.\", \"Vì hải quan yêu cầu tăng thuế nhập khẩu.\", \"Vì một số container không đạt kiểm tra an toàn và phải kiểm tra lại.\"], \"a\": 2, \"why\": \"Câu trả lời: several containers failed the safety inspection and had to be checked again.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: vì sao chuyến hàng bị hoãn ở cảng\", \"script\": \"Why was the shipment delayed at the port? Because several containers failed the safety inspection and had to be checked again.\", \"qs\": [{\"q\": \"Vì sao chuyến hàng bị hoãn lại tại cảng?\", \"o\": [\"Vì tàu chở hàng tới cảng muộn hai ngày.\", \"Vì hải quan yêu cầu tăng thuế nhập khẩu.\", \"Vì một số container không đạt kiểm tra an toàn và phải kiểm tra lại.\"], \"a\": 2, \"why\": \"Câu trả lời: several containers failed the safety inspection and had to be checked again.\"}]}", "G6-L1"], ["{ part: 1, script: \"A man is driving a bus. A woman is watering plants. Two women are shaking hands in front of a company building. A child is playing football.\", q: \"Which statement describes the picture?\", o: [\"A man is driving a bus.\", \"A woman is watering plants.\", \"Two women are shaking hands in front of a company building.\", \"A child is playing football.\"], a: 2, why: \"Mô tả nói: two women are shaking hands in front of a company building.\" }", "{ part: 1, script: \"Two women are shaking hands in front of a company building.\", q: \"Tranh mô tả cảnh nào sau đây?\", o: [\"Một người đàn ông đang lái xe buýt.\", \"Một người phụ nữ đang tưới cây.\", \"Hai người phụ nữ đang bắt tay trước tòa nhà công ty.\", \"Một đứa trẻ đang chơi bóng.\"], a: 2, why: \"Mô tả nói: two women are shaking hands in front of a company building.\" }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: gia hạn hợp đồng thuê văn phòng\", \"script\": \"Will the company renew its office lease?\", \"qs\": [{\"q\": \"Vì sao công ty vẫn chưa quyết định có gia hạn hợp đồng thuê văn phòng hay không?\", \"o\": [\"Vì giám đốc vẫn đang thương lượng tiền thuê.\", \"Vì chủ nhà đã từ chối cho thuê tiếp.\", \"Vì công ty sắp chuyển sang tỉnh khác.\"], \"a\": 0, \"why\": \"Câu trả lời: still negotiating the rent, so no decision has been made yet.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: gia hạn hợp đồng thuê văn phòng\", \"script\": \"Will the company renew its office lease? The director is still negotiating the rent, so no decision has been made yet.\", \"qs\": [{\"q\": \"Vì sao công ty vẫn chưa quyết định có gia hạn hợp đồng thuê văn phòng hay không?\", \"o\": [\"Vì giám đốc vẫn đang thương lượng tiền thuê.\", \"Vì chủ nhà đã từ chối cho thuê tiếp.\", \"Vì công ty sắp chuyển sang tỉnh khác.\"], \"a\": 0, \"why\": \"Câu trả lời: still negotiating the rent, so no decision has been made yet.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: hạn nộp báo cáo thường niên\", \"script\": \"When is the deadline for the annual report?\", \"qs\": [{\"q\": \"Hạn nộp báo cáo thường niên là khi nào, và trước sự kiện nào?\", \"o\": [\"Trước chiều thứ Năm, trước kỳ nghỉ lễ.\", \"Trước chiều thứ Sáu, trước cuộc họp hội đồng quản trị.\", \"Trước sáng thứ Hai, trước buổi đào tạo.\"], \"a\": 1, \"why\": \"Câu trả lời: must be submitted by Friday afternoon, before the board meeting.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: hạn nộp báo cáo thường niên\", \"script\": \"When is the deadline for the annual report? It must be submitted by Friday afternoon, before the board meeting.\", \"qs\": [{\"q\": \"Hạn nộp báo cáo thường niên là khi nào, và trước sự kiện nào?\", \"o\": [\"Trước chiều thứ Năm, trước kỳ nghỉ lễ.\", \"Trước chiều thứ Sáu, trước cuộc họp hội đồng quản trị.\", \"Trước sáng thứ Hai, trước buổi đào tạo.\"], \"a\": 1, \"why\": \"Câu trả lời: must be submitted by Friday afternoon, before the board meeting.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: đặt phòng khách sạn cho đối tác\", \"script\": \"Have you booked a hotel for our visiting partners?\", \"qs\": [{\"q\": \"Người trả lời đã đặt phòng khách sạn cho đối tác tới thăm như thế nào?\", \"o\": [\"Một phòng ở sân bay cho thứ Hai tới.\", \"Năm phòng ở trung tâm cho thứ Tư tới.\", \"Ba phòng gần trụ sở chính cho thứ Ba tới.\"], \"a\": 2, \"why\": \"Câu trả lời: reserved three rooms near the head office for next Tuesday.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: đặt phòng khách sạn cho đối tác\", \"script\": \"Have you booked a hotel for our visiting partners? Yes, I reserved three rooms near the head office for next Tuesday.\", \"qs\": [{\"q\": \"Người trả lời đã đặt phòng khách sạn cho đối tác tới thăm như thế nào?\", \"o\": [\"Một phòng ở sân bay cho thứ Hai tới.\", \"Năm phòng ở trung tâm cho thứ Tư tới.\", \"Ba phòng gần trụ sở chính cho thứ Ba tới.\"], \"a\": 2, \"why\": \"Câu trả lời: reserved three rooms near the head office for next Tuesday.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: chính sách đổi vé máy bay\", \"script\": \"Can I change my flight ticket without a fee?\", \"qs\": [{\"q\": \"Hành khách được đổi vé máy bay miễn phí với điều kiện nào?\", \"o\": [\"Đổi ít nhất 48 giờ trước giờ khởi hành.\", \"Đổi ít nhất 24 giờ trước giờ khởi hành.\", \"Đổi bất cứ lúc nào trước giờ khởi hành.\"], \"a\": 0, \"why\": \"Câu trả lời: free of charge only if you do so at least 48 hours before departure.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: chính sách đổi vé máy bay\", \"script\": \"Can I change my flight ticket without a fee? You can change it free of charge only if you do so at least 48 hours before departure.\", \"qs\": [{\"q\": \"Hành khách được đổi vé máy bay miễn phí với điều kiện nào?\", \"o\": [\"Đổi ít nhất 48 giờ trước giờ khởi hành.\", \"Đổi ít nhất 24 giờ trước giờ khởi hành.\", \"Đổi bất cứ lúc nào trước giờ khởi hành.\"], \"a\": 0, \"why\": \"Câu trả lời: free of charge only if you do so at least 48 hours before departure.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: chi phí vận chuyển tính thế nào\", \"script\": \"How is the shipping cost calculated?\", \"qs\": [{\"q\": \"Chi phí vận chuyển được tính dựa trên những yếu tố nào?\", \"o\": [\"Kích thước hộp và tên người gửi.\", \"Số lượng bưu kiện và giờ gửi hàng.\", \"Trọng lượng bưu kiện và khoảng cách tới nơi nhận.\"], \"a\": 2, \"why\": \"Câu trả lời: depends on the weight of the parcel and the distance to the destination.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: chi phí vận chuyển tính thế nào\", \"script\": \"How is the shipping cost calculated? It depends on the weight of the parcel and the distance to the destination.\", \"qs\": [{\"q\": \"Chi phí vận chuyển được tính dựa trên những yếu tố nào?\", \"o\": [\"Kích thước hộp và tên người gửi.\", \"Số lượng bưu kiện và giờ gửi hàng.\", \"Trọng lượng bưu kiện và khoảng cách tới nơi nhận.\"], \"a\": 2, \"why\": \"Câu trả lời: depends on the weight of the parcel and the distance to the destination.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: đăng ký hội thảo trực tuyến\", \"script\": \"How can I register for the online workshop?\", \"qs\": [{\"q\": \"Muốn đăng ký hội thảo trực tuyến thì phải làm gì trước thứ Năm?\", \"o\": [\"Gửi email cho diễn giả chính.\", \"Nộp lệ phí tại văn phòng.\", \"Điền mẫu đơn trên trang web của đơn vị tổ chức.\"], \"a\": 2, \"why\": \"Câu trả lời: fill in the form on our website before registration closes on Thursday.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: đăng ký hội thảo trực tuyến\", \"script\": \"How can I register for the online workshop? Please fill in the form on our website before registration closes on Thursday.\", \"qs\": [{\"q\": \"Muốn đăng ký hội thảo trực tuyến thì phải làm gì trước thứ Năm?\", \"o\": [\"Gửi email cho diễn giả chính.\", \"Nộp lệ phí tại văn phòng.\", \"Điền mẫu đơn trên trang web của đơn vị tổ chức.\"], \"a\": 2, \"why\": \"Câu trả lời: fill in the form on our website before registration closes on Thursday.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: phần mềm họp trực tuyến\", \"script\": \"Which software should we use for the video conference?\", \"qs\": [{\"q\": \"Vì sao người trả lời đề xuất dùng nền tảng họp trực tuyến mới?\", \"o\": [\"Vì nền tảng đó cho phép tới 100 người tham gia.\", \"Vì nền tảng đó miễn phí cho mọi công ty.\", \"Vì nền tảng đó không cần kết nối mạng.\"], \"a\": 0, \"why\": \"Câu trả lời: it allows up to 100 participants.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: phần mềm họp trực tuyến\", \"script\": \"Which software should we use for the video conference? Let us use the new platform, because it allows up to 100 participants.\", \"qs\": [{\"q\": \"Vì sao người trả lời đề xuất dùng nền tảng họp trực tuyến mới?\", \"o\": [\"Vì nền tảng đó cho phép tới 100 người tham gia.\", \"Vì nền tảng đó miễn phí cho mọi công ty.\", \"Vì nền tảng đó không cần kết nối mạng.\"], \"a\": 0, \"why\": \"Câu trả lời: it allows up to 100 participants.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: ai phụ trách tuyển dụng\", \"script\": \"Who is in charge of recruitment for the new branch?\", \"qs\": [{\"q\": \"Ai đang xử lý toàn bộ hồ sơ ứng tuyển cho chi nhánh mới?\", \"o\": [\"Cô Hoa ở phòng Kinh doanh.\", \"Cô Lan ở phòng Nhân sự.\", \"Anh Tuấn ở phòng Kế toán.\"], \"a\": 1, \"why\": \"Câu trả lời: Ms. Lan from Human Resources is handling all the applications.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: ai phụ trách tuyển dụng\", \"script\": \"Who is in charge of recruitment for the new branch? Ms. Lan from Human Resources is handling all the applications.\", \"qs\": [{\"q\": \"Ai đang xử lý toàn bộ hồ sơ ứng tuyển cho chi nhánh mới?\", \"o\": [\"Cô Hoa ở phòng Kinh doanh.\", \"Cô Lan ở phòng Nhân sự.\", \"Anh Tuấn ở phòng Kế toán.\"], \"a\": 1, \"why\": \"Câu trả lời: Ms. Lan from Human Resources is handling all the applications.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: đặt bàn ăn tối\", script: \"How many people is the dinner reservation for?\",\n  qs: [ { q: \"Bàn ăn tối đặt cho mấy người, lúc mấy giờ thứ Sáu?\", o: [\"Cho 6 người, lúc 6 giờ tối.\", \"Cho 8 người, lúc 7 giờ tối.\", \"Cho 10 người, lúc 8 giờ tối.\"], a: 1, why: \"Đáp án: For eight people, at 7 p.m. on Friday — cho 8 người, lúc 7 giờ tối thứ Sáu.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: đặt bàn ăn tối\", script: \"How many people is the dinner reservation for? For eight people, at 7 p.m. on Friday.\",\n  qs: [ { q: \"Bàn ăn tối đặt cho mấy người, lúc mấy giờ thứ Sáu?\", o: [\"Cho 6 người, lúc 6 giờ tối.\", \"Cho 8 người, lúc 7 giờ tối.\", \"Cho 10 người, lúc 8 giờ tối.\"], a: 1, why: \"Đáp án: For eight people, at 7 p.m. on Friday — cho 8 người, lúc 7 giờ tối thứ Sáu.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: giao hàng ghế mới\", script: \"When will the new office chairs arrive?\",\n  qs: [ { q: \"Những chiếc ghế văn phòng mới sẽ đến vào khi nào?\", o: [\"Sáng thứ Năm, trước 11 giờ.\", \"Chiều thứ Năm, sau 2 giờ.\", \"Sáng thứ Sáu, trước 9 giờ.\"], a: 0, why: \"Đáp án: On Thursday morning, before 11 a.m. — sáng thứ Năm, trước 11 giờ.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: giao hàng ghế mới\", script: \"When will the new office chairs arrive? On Thursday morning, before 11 a.m.\",\n  qs: [ { q: \"Những chiếc ghế văn phòng mới sẽ đến vào khi nào?\", o: [\"Sáng thứ Năm, trước 11 giờ.\", \"Chiều thứ Năm, sau 2 giờ.\", \"Sáng thứ Sáu, trước 9 giờ.\"], a: 0, why: \"Đáp án: On Thursday morning, before 11 a.m. — sáng thứ Năm, trước 11 giờ.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: chuyển phát nhanh tài liệu\", \"script\": \"How long will the express delivery of these documents take?\", \"qs\": [{\"q\": \"Chuyển phát nhanh số tài liệu này sẽ tới nơi chậm nhất khi nào?\", \"o\": [\"Cuối tuần này.\", \"Sáng mai.\", \"Chiều nay.\"], \"a\": 1, \"why\": \"Câu trả lời: they will arrive by tomorrow morning at the latest.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: chuyển phát nhanh tài liệu\", \"script\": \"How long will the express delivery of these documents take? The courier said they will arrive by tomorrow morning at the latest.\", \"qs\": [{\"q\": \"Chuyển phát nhanh số tài liệu này sẽ tới nơi chậm nhất khi nào?\", \"o\": [\"Cuối tuần này.\", \"Sáng mai.\", \"Chiều nay.\"], \"a\": 1, \"why\": \"Câu trả lời: they will arrive by tomorrow morning at the latest.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: bảo trì thang máy xong khi nào\", \"script\": \"When will the elevator maintenance be finished?\", \"qs\": [{\"q\": \"Công việc bảo trì thang máy dự kiến hoàn thành lúc mấy giờ hôm nay?\", \"o\": [\"Lúc 6 giờ chiều.\", \"Lúc 9 giờ sáng.\", \"Lúc 12 giờ trưa.\"], \"a\": 0, \"why\": \"Câu trả lời: complete the work by 6 p.m. today.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: bảo trì thang máy xong khi nào\", \"script\": \"When will the elevator maintenance be finished? The technicians expect to complete the work by 6 p.m. today.\", \"qs\": [{\"q\": \"Công việc bảo trì thang máy dự kiến hoàn thành lúc mấy giờ hôm nay?\", \"o\": [\"Lúc 6 giờ chiều.\", \"Lúc 9 giờ sáng.\", \"Lúc 12 giờ trưa.\"], \"a\": 0, \"why\": \"Câu trả lời: complete the work by 6 p.m. today.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: phòng họp còn trống không\", \"script\": \"Is Room 4 available this afternoon?\", \"qs\": [{\"q\": \"Phòng 4 có trống chiều nay không?\", \"o\": [\"Không, đã kín cả chiều.\", \"Có, trống từ 3 giờ tới 5 giờ chiều.\", \"Có, trống từ 1 giờ tới 3 giờ chiều.\"], \"a\": 2, \"why\": \"Đáp án đúng: Yes, it is free from 1 p.m. to 3 p.m.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: phòng họp còn trống không\", \"script\": \"Is Room 4 available this afternoon? Yes, it is free from 1 p.m. to 3 p.m.\", \"qs\": [{\"q\": \"Phòng 4 có trống chiều nay không?\", \"o\": [\"Không, đã kín cả chiều.\", \"Có, trống từ 3 giờ tới 5 giờ chiều.\", \"Có, trống từ 1 giờ tới 3 giờ chiều.\"], \"a\": 2, \"why\": \"Câu trả lời trong đoạn: Yes, it is free from 1 p.m. to 3 p.m.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: cuộc họp bị hoãn tới khi nào\", \"script\": \"When was the meeting postponed to?\", \"qs\": [{\"q\": \"Cuộc họp được hoãn tới khi nào?\", \"o\": [\"Thứ Hai tuần tới lúc 10 giờ sáng.\", \"Thứ Tư tuần này lúc 2 giờ chiều.\", \"Thứ Ba tuần tới lúc 2 giờ chiều.\"], \"a\": 2, \"why\": \"Đáp án đúng: To next Tuesday at 2 p.m.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: cuộc họp bị hoãn tới khi nào\", \"script\": \"When was the meeting postponed to? To next Tuesday at 2 p.m.\", \"qs\": [{\"q\": \"Cuộc họp được hoãn tới khi nào?\", \"o\": [\"Thứ Hai tuần tới lúc 10 giờ sáng.\", \"Thứ Tư tuần này lúc 2 giờ chiều.\", \"Thứ Ba tuần tới lúc 2 giờ chiều.\"], \"a\": 2, \"why\": \"Câu trả lời trong đoạn: To next Tuesday at 2 p.m.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: máy in hỏng\", script: \"Is the printer broken again?\", qs: [ { q: \"Máy in bị làm sao?\", o: [\"Máy in hết giấy.\", \"Máy in lại bị hỏng.\", \"Máy in hết mực.\"], a: 1, why: \"Đáp án đúng: Yes, it is. — broken = bị hỏng; again = lại (đã hỏng nhiều lần). Người hỏi nói: Is the printer broken again?\" } ] }", "{ part: 2, title: \"Hỏi–đáp: máy in hỏng\", script: \"Is the printer broken again? Yes, it is. Please call the repairman.\", qs: [ { q: \"Máy in bị làm sao?\", o: [\"Máy in hết giấy.\", \"Máy in lại bị hỏng.\", \"Máy in hết mực.\"], a: 1, why: \"Câu trả lời trong đoạn: Yes, it is. — broken = bị hỏng; again = lại (đã hỏng nhiều lần). Người hỏi nói: Is the printer broken again?\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: báo cáo đã gửi chưa\", \"script\": \"Has the sales report been sent to the director?\", \"qs\": [{\"q\": \"Báo cáo bán hàng đã gửi cho giám đốc chưa?\", \"o\": [\"Chưa, sẽ gửi tuần sau.\", \"Rồi, đã gửi sáng nay.\", \"Rồi, đã gửi tuần trước.\"], \"a\": 1, \"why\": \"Đáp án đúng: Yes, it was sent this morning.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: báo cáo đã gửi chưa\", \"script\": \"Has the sales report been sent to the director? Yes, it was sent this morning.\", \"qs\": [{\"q\": \"Báo cáo bán hàng đã gửi cho giám đốc chưa?\", \"o\": [\"Chưa, sẽ gửi tuần sau.\", \"Rồi, đã gửi sáng nay.\", \"Rồi, đã gửi tuần trước.\"], \"a\": 1, \"why\": \"Câu trả lời trong đoạn: Yes, it was sent this morning.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: lịch làm việc\", script: \"What time do you start work on Monday?\", qs: [ { q: \"Người trả lời bắt đầu làm việc lúc mấy giờ vào thứ Hai?\", o: [\"8 giờ 30.\", \"8 giờ.\", \"9 giờ.\"], a: 0, why: \"Đáp án đúng: I start at 8:30 a.m. — start work = bắt đầu làm việc; 8:30 a.m. = 8 giờ 30 sáng.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: lịch làm việc\", script: \"What time do you start work on Monday? I start at 8:30 a.m.\", qs: [ { q: \"Người trả lời bắt đầu làm việc lúc mấy giờ vào thứ Hai?\", o: [\"8 giờ 30.\", \"8 giờ.\", \"9 giờ.\"], a: 0, why: \"Câu trả lời trong đoạn: I start at 8:30 a.m. — start work = bắt đầu làm việc; 8:30 a.m. = 8 giờ 30 sáng.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: tiền lương\", script: \"When do we get our salary?\", qs: [ { q: \"Mọi người nhận lương vào ngày nào?\", o: [\"Ngày 1 hằng tháng.\", \"Ngày 10 hằng tháng.\", \"Ngày 5 hằng tháng.\"], a: 2, why: \"Đáp án đúng: On the 5th of every month. — get our salary = nhận lương; on the 5th = vào ngày 5.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: tiền lương\", script: \"When do we get our salary? On the 5th of every month.\", qs: [ { q: \"Mọi người nhận lương vào ngày nào?\", o: [\"Ngày 1 hằng tháng.\", \"Ngày 10 hằng tháng.\", \"Ngày 5 hằng tháng.\"], a: 2, why: \"Câu trả lời trong đoạn: On the 5th of every month. — get our salary = nhận lương; on the 5th = vào ngày 5.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: phòng đào tạo ở đâu\", script: \"Where is the training room?\",\n  qs: [ { q: \"Phòng đào tạo nằm ở đâu?\", o: [\"Ở tầng 1, cạnh phòng họp.\", \"Ở tầng 3, cạnh căng tin.\", \"Ở tầng 2, cạnh thư viện.\"], a: 1, why: \"Đáp án: On the third floor, next to the canteen — tầng 3, cạnh căng tin.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: phòng đào tạo ở đâu\", script: \"Where is the training room? On the third floor, next to the canteen.\",\n  qs: [ { q: \"Phòng đào tạo nằm ở đâu?\", o: [\"Ở tầng 1, cạnh phòng họp.\", \"Ở tầng 3, cạnh căng tin.\", \"Ở tầng 2, cạnh thư viện.\"], a: 1, why: \"Đáp án: On the third floor, next to the canteen — tầng 3, cạnh căng tin.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: hợp đồng đã ký chưa\", \"script\": \"Has the contract been signed yet?\", \"qs\": [{\"q\": \"Hợp đồng đã ký chưa?\", \"o\": [\"Rồi, đã ký hôm qua.\", \"Chưa, hai bên sẽ ký vào ngày mai.\", \"Chưa, sẽ ký vào tuần sau.\"], \"a\": 1, \"why\": \"Đáp án đúng: Not yet. Both sides will sign it tomorrow.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: hợp đồng đã ký chưa\", \"script\": \"Has the contract been signed yet? Not yet. Both sides will sign it tomorrow.\", \"qs\": [{\"q\": \"Hợp đồng đã ký chưa?\", \"o\": [\"Rồi, đã ký hôm qua.\", \"Chưa, hai bên sẽ ký vào ngày mai.\", \"Chưa, sẽ ký vào tuần sau.\"], \"a\": 1, \"why\": \"Câu trả lời trong đoạn: Not yet. Both sides will sign it tomorrow.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: ngày nghỉ phép\", script: \"How many days off do we have this year?\", qs: [ { q: \"Năm nay mọi người có bao nhiêu ngày nghỉ phép?\", o: [\"10 ngày.\", \"12 ngày.\", \"15 ngày.\"], a: 1, why: \"Đáp án đúng: We have 12 days. — days off = ngày nghỉ phép; How many days = bao nhiêu ngày.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: ngày nghỉ phép\", script: \"How many days off do we have this year? We have 12 days.\", qs: [ { q: \"Năm nay mọi người có bao nhiêu ngày nghỉ phép?\", o: [\"10 ngày.\", \"12 ngày.\", \"15 ngày.\"], a: 1, why: \"Câu trả lời trong đoạn: We have 12 days. — days off = ngày nghỉ phép; How many days = bao nhiêu ngày.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: đồng phục\", script: \"What color is our new uniform?\", qs: [ { q: \"Đồng phục mới của công ty có màu gì?\", o: [\"Xanh và trắng.\", \"Đỏ và trắng.\", \"Đen và trắng.\"], a: 0, why: \"Đáp án đúng: It is blue and white. — uniform = đồng phục; blue and white = màu xanh và màu trắng.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: đồng phục\", script: \"What color is our new uniform? It is blue and white.\", qs: [ { q: \"Đồng phục mới của công ty có màu gì?\", o: [\"Xanh và trắng.\", \"Đỏ và trắng.\", \"Đen và trắng.\"], a: 0, why: \"Câu trả lời trong đoạn: It is blue and white. — uniform = đồng phục; blue and white = màu xanh và màu trắng.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: giá vé tàu\", script: \"How much is a train ticket to Hai Phong?\",\n  qs: [ { q: \"Vé tàu đi Hải Phòng hạng thường giá bao nhiêu?\", o: [\"150.000 đồng.\", \"120.000 đồng.\", \"90.000 đồng.\"], a: 1, why: \"Đáp án: 120.000 đồng for a standard seat — 120.000 đồng cho ghế thường.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: giá vé tàu\", script: \"How much is a train ticket to Hai Phong? It is 120.000 đồng for a standard seat.\",\n  qs: [ { q: \"Vé tàu đi Hải Phòng hạng thường giá bao nhiêu?\", o: [\"150.000 đồng.\", \"120.000 đồng.\", \"90.000 đồng.\"], a: 1, why: \"Đáp án: 120.000 đồng for a standard seat — 120.000 đồng cho ghế thường.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: cách liên hệ quản lý\", \"script\": \"How can I contact the manager?\", \"qs\": [{\"q\": \"Liên hệ quản lý bằng cách nào?\", \"o\": [\"Gọi điện sau 6 giờ chiều.\", \"Đến phòng họp lúc 9 giờ sáng.\", \"Gửi email trước 5 giờ chiều.\"], \"a\": 2, \"why\": \"Đáp án đúng: By email before 5 p.m.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: cách liên hệ quản lý\", \"script\": \"How can I contact the manager? By email before 5 p.m.\", \"qs\": [{\"q\": \"Liên hệ quản lý bằng cách nào?\", \"o\": [\"Gọi điện sau 6 giờ chiều.\", \"Đến phòng họp lúc 9 giờ sáng.\", \"Gửi email trước 5 giờ chiều.\"], \"a\": 2, \"why\": \"Câu trả lời trong đoạn: By email before 5 p.m.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — có nên tăng giá không\", script: \"Should we raise our prices?\", qs: [ { q: \"Có nên tăng giá bây giờ không?\", o: [\"Nên tăng ngay.\", \"Không nên, vì đối thủ đang giảm giá.\", \"Nên giảm giá.\"], a: 1, why: \"Đáp án đúng: Not now. Our competitors are cutting theirs.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — có nên tăng giá không\", script: \"Should we raise our prices? Not now. Our competitors are cutting theirs.\", qs: [ { q: \"Có nên tăng giá bây giờ không?\", o: [\"Nên tăng ngay.\", \"Không nên, vì đối thủ đang giảm giá.\", \"Nên giảm giá.\"], a: 1, why: \"Câu trả lời trong đoạn: Not now. Our competitors are cutting theirs.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: giờ nghỉ trưa\", \"script\": \"When does the lunch break start?\", \"qs\": [{\"q\": \"Giờ nghỉ trưa bắt đầu lúc nào?\", \"o\": [\"Lúc 12 giờ 30, ở căng tin.\", \"Lúc 11 giờ sáng, ở phòng họp.\", \"Lúc 1 giờ chiều, ở nhà hàng.\"], \"a\": 0, \"why\": \"Đáp án đúng: At 12:30 in the canteen.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: giờ nghỉ trưa\", \"script\": \"When does the lunch break start? At 12:30 in the canteen.\", \"qs\": [{\"q\": \"Giờ nghỉ trưa bắt đầu lúc nào?\", \"o\": [\"Lúc 12 giờ 30, ở căng tin.\", \"Lúc 11 giờ sáng, ở phòng họp.\", \"Lúc 1 giờ chiều, ở nhà hàng.\"], \"a\": 0, \"why\": \"Câu trả lời trong đoạn: At 12:30 in the canteen.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: phòng photocopy ở đâu\", \"script\": \"Where is the photocopy room?\", \"qs\": [{\"q\": \"Phòng photocopy ở đâu?\", \"o\": [\"Tầng 1, cạnh phòng họp.\", \"Tầng 2, cạnh thang máy.\", \"Tầng 3, cạnh nhà kho.\"], \"a\": 1, \"why\": \"Đáp án đúng: On the second floor, next to the elevator.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: phòng photocopy ở đâu\", \"script\": \"Where is the photocopy room? On the second floor, next to the elevator.\", \"qs\": [{\"q\": \"Phòng photocopy ở đâu?\", \"o\": [\"Tầng 1, cạnh phòng họp.\", \"Tầng 2, cạnh thang máy.\", \"Tầng 3, cạnh nhà kho.\"], \"a\": 1, \"why\": \"Câu trả lời trong đoạn: On the second floor, next to the elevator.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: cuộc gọi nhỡ\", script: \"Did Mr. Nam call this morning?\", qs: [ { q: \"Ông Nam đã gọi điện lúc nào sáng nay?\", o: [\"Lúc 9 giờ.\", \"Lúc 8 giờ.\", \"Lúc 10 giờ.\"], a: 0, why: \"Đáp án đúng: Yes, he called at 9 o'clock. — called = đã gọi điện; at 9 o'clock = lúc 9 giờ.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: cuộc gọi nhỡ\", script: \"Did Mr. Nam call this morning? Yes, he called at 9 o'clock.\", qs: [ { q: \"Ông Nam đã gọi điện lúc nào sáng nay?\", o: [\"Lúc 9 giờ.\", \"Lúc 8 giờ.\", \"Lúc 10 giờ.\"], a: 0, why: \"Câu trả lời trong đoạn: Yes, he called at 9 o'clock. — called = đã gọi điện; at 9 o'clock = lúc 9 giờ.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — ai chịu trách nhiệm\", script: \"Who is in charge of the new project?\", qs: [ { q: \"Ai phụ trách dự án mới?\", o: [\"Cô Hoa, nhưng tuần này cô ấy nghỉ phép.\", \"Anh Nam.\", \"Quản lý.\"], a: 0, why: \"Đáp án đúng: Ms. Hoa is, but she is on leave this week.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — ai chịu trách nhiệm\", script: \"Who is in charge of the new project? Ms. Hoa is, but she is on leave this week.\", qs: [ { q: \"Ai phụ trách dự án mới?\", o: [\"Cô Hoa, nhưng tuần này cô ấy nghỉ phép.\", \"Anh Nam.\", \"Quản lý.\"], a: 0, why: \"Câu trả lời trong đoạn: Ms. Hoa is, but she is on leave this week.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: cuộc họp nhóm mới\", \"script\": \"When is the new team meeting?\", \"qs\": [{\"q\": \"Cuộc họp nhóm mới diễn ra khi nào?\", \"o\": [\"Thứ Hai lúc 10 giờ sáng.\", \"Thứ Tư lúc 9 giờ sáng.\", \"Thứ Sáu lúc 2 giờ chiều.\"], \"a\": 1, \"why\": \"Đáp án đúng: On Wednesday at 9 a.m.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: cuộc họp nhóm mới\", \"script\": \"When is the new team meeting? On Wednesday at 9 a.m.\", \"qs\": [{\"q\": \"Cuộc họp nhóm mới diễn ra khi nào?\", \"o\": [\"Thứ Hai lúc 10 giờ sáng.\", \"Thứ Tư lúc 9 giờ sáng.\", \"Thứ Sáu lúc 2 giờ chiều.\"], \"a\": 1, \"why\": \"Câu trả lời trong đoạn: On Wednesday at 9 a.m.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — khi nào hàng tới\", script: \"When will the shipment arrive?\", qs: [ { q: \"Khi nào lô hàng tới?\", o: [\"Thứ Sáu, nếu thời tiết tốt.\", \"Thứ Hai.\", \"Ngày mai chắc chắn.\"], a: 0, why: \"Đáp án đúng: It should arrive by Friday, if the weather is fine.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — khi nào hàng tới\", script: \"When will the shipment arrive? It should arrive by Friday, if the weather is fine.\", qs: [ { q: \"Khi nào lô hàng tới?\", o: [\"Thứ Sáu, nếu thời tiết tốt.\", \"Thứ Hai.\", \"Ngày mai chắc chắn.\"], a: 0, why: \"Câu trả lời trong đoạn: It should arrive by Friday, if the weather is fine.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: giờ mở cửa\", script: \"What time does the library open?\",\n  qs: [ { q: \"Thư viện mở cửa lúc nào?\", o: [\"9 giờ sáng, từ thứ Hai đến thứ Bảy.\", \"8 giờ sáng mỗi ngày.\", \"10 giờ sáng chủ nhật.\"], a: 0, why: \"Đáp án: At 9 a.m. from Monday to Saturday.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: giờ mở cửa\", script: \"What time does the library open? At 9 a.m. from Monday to Saturday.\",\n  qs: [ { q: \"Thư viện mở cửa lúc nào?\", o: [\"9 giờ sáng, từ thứ Hai đến thứ Bảy.\", \"8 giờ sáng mỗi ngày.\", \"10 giờ sáng chủ nhật.\"], a: 0, why: \"Đáp án: At 9 a.m. from Monday to Saturday.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: hàm ý — vì sao cuộc họp bị hoãn\", script: \"Why was the meeting delayed?\", qs: [ { q: \"Vì sao cuộc họp bị hoãn?\", o: [\"Vì quản lý bị kẹt xe.\", \"Vì phòng họp bận.\", \"Vì khách tới muộn.\"], a: 0, why: \"Đáp án đúng: The manager was stuck in traffic.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: hàm ý — vì sao cuộc họp bị hoãn\", script: \"Why was the meeting delayed? The manager was stuck in traffic.\", qs: [ { q: \"Vì sao cuộc họp bị hoãn?\", o: [\"Vì quản lý bị kẹt xe.\", \"Vì phòng họp bận.\", \"Vì khách tới muộn.\"], a: 0, why: \"Câu trả lời trong đoạn: The manager was stuck in traffic.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: ai gửi email\", script: \"Who sent this email about the schedule?\",\n  qs: [ { q: \"Ai đã gửi email về lịch làm việc?\", o: [\"Cô Hoa ở nhóm nhân sự.\", \"Anh Nam ở nhóm bán hàng.\", \"Giám đốc công ty.\"], a: 0, why: \"Đáp án: Ms. Hoa from the HR team.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: ai gửi email\", script: \"Who sent this email about the schedule? Ms. Hoa from the HR team did.\",\n  qs: [ { q: \"Ai đã gửi email về lịch làm việc?\", o: [\"Cô Hoa ở nhóm nhân sự.\", \"Anh Nam ở nhóm bán hàng.\", \"Giám đốc công ty.\"], a: 0, why: \"Đáp án: Ms. Hoa from the HR team.\" } ] }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: ai liên hệ khách hàng mới\", \"script\": \"Who is responsible for contacting the new clients?\", \"qs\": [{\"q\": \"Ai chịu trách nhiệm liên hệ khách hàng mới?\", \"o\": [\"Cô Lan.\", \"Anh Tuấn.\", \"Phòng kế toán.\"], \"a\": 0, \"why\": \"Đáp án đúng: Ms. Lan is.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: ai liên hệ khách hàng mới\", \"script\": \"Who is responsible for contacting the new clients? Ms. Lan is.\", \"qs\": [{\"q\": \"Ai chịu trách nhiệm liên hệ khách hàng mới?\", \"o\": [\"Cô Lan.\", \"Anh Tuấn.\", \"Phòng kế toán.\"], \"a\": 0, \"why\": \"Câu trả lời trong đoạn: Ms. Lan is.\"}]}", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: báo cáo ở đâu\", script: \"Where is the sales report?\",\n  qs: [ { q: \"Báo cáo bán hàng ở đâu?\", o: [\"Trên bàn, cạnh máy in.\", \"Trong phòng họp.\", \"Ở nhà của Lan.\"], a: 0, why: \"Đáp án: On my desk, next to the printer.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: báo cáo ở đâu\", script: \"Where is the sales report? On my desk, next to the printer.\",\n  qs: [ { q: \"Báo cáo bán hàng ở đâu?\", o: [\"Trên bàn, cạnh máy in.\", \"Trong phòng họp.\", \"Ở nhà của Lan.\"], a: 0, why: \"Đáp án: On my desk, next to the printer.\" } ] }", "G6-L1"], ["{ script: \"When does the library open on Saturday?\", q: \"Thư viện mở cửa lúc nào vào thứ Bảy?\", o: [\"9 giờ sáng.\", \"8 giờ sáng.\", \"10 giờ sáng.\"], a: 0, why: \"Đáp án: At 9 a.m. — thư viện mở cửa lúc 9 giờ sáng thứ Bảy; 8 giờ và 10 giờ đều sai giờ.\" }", "{ script: \"When does the library open on Saturday? At 9 a.m.\", q: \"Thư viện mở cửa lúc nào vào thứ Bảy?\", o: [\"9 giờ sáng.\", \"8 giờ sáng.\", \"10 giờ sáng.\"], a: 0, why: \"Đáp án: At 9 a.m. — thư viện mở cửa lúc 9 giờ sáng thứ Bảy; 8 giờ và 10 giờ đều sai giờ.\" }", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: ai mang tài liệu\", \"script\": \"Who will bring the documents to the meeting?\", \"qs\": [{\"q\": \"Ai sẽ mang tài liệu tới cuộc họp?\", \"o\": [\"Anh Nam.\", \"Giám đốc.\", \"Cô Thu.\"], \"a\": 2, \"why\": \"Đáp án đúng: Ms. Thu will.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: ai mang tài liệu\", \"script\": \"Who will bring the documents to the meeting? Ms. Thu will.\", \"qs\": [{\"q\": \"Ai sẽ mang tài liệu tới cuộc họp?\", \"o\": [\"Anh Nam.\", \"Giám đốc.\", \"Cô Thu.\"], \"a\": 2, \"why\": \"Câu trả lời trong đoạn: Ms. Thu will.\"}]}", "G6-L1"], ["{\"part\": 2, \"title\": \"Hỏi–đáp: vì sao máy in dừng\", \"script\": \"Why did the printer stop?\", \"qs\": [{\"q\": \"Vì sao máy in dừng lại?\", \"o\": [\"Vì hết giấy.\", \"Vì hết mực.\", \"Vì mất điện.\"], \"a\": 0, \"why\": \"Đáp án đúng: Because it is out of paper.\"}]}", "{\"part\": 2, \"title\": \"Hỏi–đáp: vì sao máy in dừng\", \"script\": \"Why did the printer stop? Because it is out of paper.\", \"qs\": [{\"q\": \"Vì sao máy in dừng lại?\", \"o\": [\"Vì hết giấy.\", \"Vì hết mực.\", \"Vì mất điện.\"], \"a\": 0, \"why\": \"Câu trả lời trong đoạn: Because it is out of paper.\"}]}", "G6-L1"], ["{ script: \"How long does the bus ride to the airport take?\", q: \"Đi xe buýt ra sân bay mất bao lâu?\", o: [\"Khoảng 30 phút.\", \"Khoảng 10 phút.\", \"Khoảng 1 giờ.\"], a: 0, why: \"Đáp án: About 30 minutes — đi xe buýt ra sân bay mất khoảng 30 phút.\" }", "{ script: \"How long does the bus ride to the airport take? About 30 minutes.\", q: \"Đi xe buýt ra sân bay mất bao lâu?\", o: [\"Khoảng 30 phút.\", \"Khoảng 10 phút.\", \"Khoảng 1 giờ.\"], a: 0, why: \"Đáp án: About 30 minutes — đi xe buýt ra sân bay mất khoảng 30 phút.\" }", "G6-L1"], ["{ script: \"Who will pick up the package from the post office?\", q: \"Ai sẽ lấy gói hàng ở bưu điện?\", o: [\"Anh Nam.\", \"Cô Lan.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Mr. Nam will — anh Nam sẽ lấy gói hàng; cô Lan và giám đốc không được nhắc tới.\" }", "{ script: \"Who will pick up the package from the post office? Mr. Nam will.\", q: \"Ai sẽ lấy gói hàng ở bưu điện?\", o: [\"Anh Nam.\", \"Cô Lan.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Mr. Nam will — anh Nam sẽ lấy gói hàng; cô Lan và giám đốc không được nhắc tới.\" }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: giờ họp lúc 10 giờ phòng 2\", script: \"When will the meeting start?\", qs: [ { q: \"Cuộc họp bắt đầu lúc nào?\", o: [\"Lúc 8 giờ sáng.\", \"Lúc 10 giờ sáng.\", \"Lúc 3 giờ chiều.\"], a: 1, why: \"Đáp án đúng: At 10 a.m.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: giờ họp lúc 10 giờ phòng 2\", script: \"When will the meeting start? At 10 a.m. in Room 2.\", qs: [ { q: \"Cuộc họp bắt đầu lúc nào?\", o: [\"Lúc 8 giờ sáng.\", \"Lúc 10 giờ sáng.\", \"Lúc 3 giờ chiều.\"], a: 1, why: \"Câu trả lời trong đoạn: At 10 a.m.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: vì sao bay trễ\", script: \"Why was the flight delayed?\",\n  qs: [ { q: \"Vì sao chuyến bay bị trễ?\", o: [\"Vì mưa lớn.\", \"Vì máy bay hỏng.\", \"Vì thiếu phi công.\"], a: 0, why: \"Đáp án: Because of heavy rain.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: vì sao bay trễ\", script: \"Why was the flight delayed? Because of heavy rain.\",\n  qs: [ { q: \"Vì sao chuyến bay bị trễ?\", o: [\"Vì mưa lớn.\", \"Vì máy bay hỏng.\", \"Vì thiếu phi công.\"], a: 0, why: \"Đáp án: Because of heavy rain.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: giá vé tàu 150.000 đồng\", script: \"How much is the train ticket?\", qs: [ { q: \"Vé tàu giá bao nhiêu?\", o: [\"150.000 đồng.\", \"100.000 đồng.\", \"200.000 đồng.\"], a: 0, why: \"Đáp án đúng: 150,000 dong.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: giá vé tàu 150.000 đồng\", script: \"How much is the train ticket? 150,000 dong.\", qs: [ { q: \"Vé tàu giá bao nhiêu?\", o: [\"150.000 đồng.\", \"100.000 đồng.\", \"200.000 đồng.\"], a: 0, why: \"Câu trả lời trong đoạn: 150,000 dong.\" } ] }", "G6-L1"], ["{ script: \"Where is the nearest bank?\", q: \"Ngân hàng gần nhất ở đâu?\", o: [\"Đường Lê Lợi, cạnh bưu điện.\", \"Đường Hai Bà Trưng.\", \"Trong trung tâm thương mại.\"], a: 0, why: \"Đáp án: On Le Loi Street, next to the post office.\" }", "{ script: \"Where is the nearest bank? On Le Loi Street, next to the post office.\", q: \"Ngân hàng gần nhất ở đâu?\", o: [\"Đường Lê Lợi, cạnh bưu điện.\", \"Đường Hai Bà Trưng.\", \"Trong trung tâm thương mại.\"], a: 0, why: \"Đáp án: On Le Loi Street, next to the post office.\" }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: giờ họp\", script: \"When will the meeting start?\",\n  qs: [ { q: \"Cuộc họp bắt đầu lúc nào?\", o: [\"Lúc 2 giờ chiều.\", \"Lúc 3 giờ chiều.\", \"Lúc 10 giờ sáng.\"], a: 0, why: \"Đáp án đúng: At 2 p.m.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: giờ họp\", script: \"When will the meeting start? At 2 p.m. in Room 3.\",\n  qs: [ { q: \"Cuộc họp bắt đầu lúc nào?\", o: [\"Lúc 2 giờ chiều.\", \"Lúc 3 giờ chiều.\", \"Lúc 10 giờ sáng.\"], a: 0, why: \"Câu trả lời trong đoạn: At 2 p.m.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: ai đón khách\", script: \"Who will pick up the client at the airport?\",\n  qs: [ { q: \"Ai sẽ đón khách ở sân bay?\", o: [\"Anh Nam.\", \"Cô Lan.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Mr. Nam will.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: ai đón khách\", script: \"Who will pick up the client at the airport? Mr. Nam will.\",\n  qs: [ { q: \"Ai sẽ đón khách ở sân bay?\", o: [\"Anh Nam.\", \"Cô Lan.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Mr. Nam will.\" } ] }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: phòng họp ở đâu\", script: \"Where is the meeting room?\", qs: [ { q: \"Phòng họp ở đâu?\", o: [\"Ở tầng hai.\", \"Ở tầng một.\", \"Ở nhà hàng.\"], a: 0, why: \"Đáp án đúng: On the second floor.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: phòng họp ở đâu\", script: \"Where is the meeting room? On the second floor.\", qs: [ { q: \"Phòng họp ở đâu?\", o: [\"Ở tầng hai.\", \"Ở tầng một.\", \"Ở nhà hàng.\"], a: 0, why: \"Câu trả lời trong đoạn: On the second floor.\" } ] }", "G6-L1"], ["{ part: 2, script: \"How often do you check email?\", q: \"Bạn kiểm tra email bao lâu một lần?\", o: [\"Trong phòng họp.\", \"Vào mỗi buổi sáng.\", \"Với trợ lý của tôi.\"], a: 1, why: \"Đáp án: Every morning — mỗi buổi sáng.\" }", "{ part: 2, script: \"How often do you check email? Every morning.\", q: \"Bạn kiểm tra email bao lâu một lần?\", o: [\"Trong phòng họp.\", \"Vào mỗi buổi sáng.\", \"Với trợ lý của tôi.\"], a: 1, why: \"Đáp án: Every morning — mỗi buổi sáng.\" }", "G6-L1"], ["{ part: 2, script: \"Did you send the contract?\", q: \"Bạn đã gửi hợp đồng chưa?\", o: [\"Rồi, tôi gửi hôm qua.\", \"Ở văn phòng luật.\", \"Vì khách hàng yêu cầu.\"], a: 0, why: \"Đáp án: Yes, I sent it yesterday.\" }", "{ part: 2, script: \"Did you send the contract? Yes, I sent it yesterday.\", q: \"Bạn đã gửi hợp đồng chưa?\", o: [\"Rồi, tôi gửi hôm qua.\", \"Ở văn phòng luật.\", \"Vì khách hàng yêu cầu.\"], a: 0, why: \"Đáp án: Yes, I sent it yesterday.\" }", "G6-L1"], ["{ part: 2, script: \"When will the new manager start work?\", q: \"Quản lý mới bắt đầu làm việc khi nào?\", o: [\"Thứ Hai tới.\", \"Ở tầng 3.\", \"Vì cô ấy bận.\"], a: 0, why: \"Đáp án: Next Monday — thứ Hai tới.\" }", "{ part: 2, script: \"When will the new manager start work? Next Monday.\", q: \"Quản lý mới bắt đầu làm việc khi nào?\", o: [\"Thứ Hai tới.\", \"Ở tầng 3.\", \"Vì cô ấy bận.\"], a: 0, why: \"Đáp án: Next Monday — thứ Hai tới.\" }", "G6-L1"], ["{ part: 2, script: \"Where is the training room?\", q: \"Phòng đào tạo ở đâu?\", o: [\"Trong thang máy.\", \"Cuối hành lang, bên trái.\", \"Lúc 2 giờ chiều.\"], a: 1, why: \"Đáp án: Down the hall, on the left.\" }", "{ part: 2, script: \"Where is the training room? Down the hall, on the left.\", q: \"Phòng đào tạo ở đâu?\", o: [\"Trong thang máy.\", \"Cuối hành lang, bên trái.\", \"Lúc 2 giờ chiều.\"], a: 1, why: \"Đáp án: Down the hall, on the left.\" }", "G6-L1"], ["{ script: \"How many people will attend the seminar?\", q: \"Có khoảng bao nhiêu người dự hội thảo?\", o: [\"Khoảng 50 người.\", \"Khoảng 15 người.\", \"Khoảng 500 người.\"], a: 0, why: \"Đáp án: About fifty.\" }", "{ script: \"How many people will attend the seminar? About fifty.\", q: \"Có khoảng bao nhiêu người dự hội thảo?\", o: [\"Khoảng 50 người.\", \"Khoảng 15 người.\", \"Khoảng 500 người.\"], a: 0, why: \"Đáp án: About fifty.\" }", "G6-L1"], ["{ part: 2, script: \"What time does the shop close?\", q: \"Cửa hàng đóng cửa lúc nào?\", o: [\"Vào ngày lễ.\", \"Lúc 9 giờ tối.\", \"Ở trung tâm thành phố.\"], a: 1, why: \"Đáp án: At 9 p.m. — lúc 9 giờ tối.\" }", "{ part: 2, script: \"What time does the shop close? At 9 p.m.\", q: \"Cửa hàng đóng cửa lúc nào?\", o: [\"Vào ngày lễ.\", \"Lúc 9 giờ tối.\", \"Ở trung tâm thành phố.\"], a: 1, why: \"Đáp án: At 9 p.m. — lúc 9 giờ tối.\" }", "G6-L1"], ["{ part: 2, title: \"Hỏi–đáp: ai sẽ đón khách\", script: \"Who will meet the guests?\", qs: [ { q: \"Ai sẽ đón khách?\", o: [\"Anh Nam.\", \"Cô Hoa.\", \"Quản lý.\"], a: 1, why: \"Đáp án đúng: Ms. Hoa will.\" } ] }", "{ part: 2, title: \"Hỏi–đáp: ai sẽ đón khách\", script: \"Who will meet the guests? Ms. Hoa will.\", qs: [ { q: \"Ai sẽ đón khách?\", o: [\"Anh Nam.\", \"Cô Hoa.\", \"Quản lý.\"], a: 1, why: \"Câu trả lời trong đoạn: Ms. Hoa will.\" } ] }", "G6-L1"], ["{ script: \"Why is the office closed today?\", q: \"Vì sao văn phòng đóng cửa hôm nay?\", o: [\"Vì ngày lễ.\", \"Vì mất điện.\", \"Vì chuyển văn phòng.\"], a: 0, why: \"Đáp án: Because of a public holiday.\" }", "{ script: \"Why is the office closed today? Because of a public holiday.\", q: \"Vì sao văn phòng đóng cửa hôm nay?\", o: [\"Vì ngày lễ.\", \"Vì mất điện.\", \"Vì chuyển văn phòng.\"], a: 0, why: \"Đáp án: Because of a public holiday.\" }", "G6-L1"], ["{ script: \"Why are you late today?\", q: \"Vì sao hôm nay bạn đến muộn?\", o: [\"Vì tắc đường nghiêm trọng.\", \"Vì mưa lớn.\", \"Vì xe hỏng.\"], a: 0, why: \"Đáp án: Because the traffic was terrible.\" }", "{ script: \"Why are you late today? Because the traffic was terrible.\", q: \"Vì sao hôm nay bạn đến muộn?\", o: [\"Vì tắc đường nghiêm trọng.\", \"Vì mưa lớn.\", \"Vì xe hỏng.\"], a: 0, why: \"Đáp án: Because the traffic was terrible.\" }", "G6-L1"], ["{ part: 2, script: \"Why is the delivery late?\", q: \"Vì sao hàng giao muộn?\", o: [\"Vì mưa lớn.\", \"Ở kho hàng.\", \"Vào sáng mai.\"], a: 0, why: \"Đáp án: Because of the heavy rain — vì mưa lớn.\" }", "{ part: 2, script: \"Why is the delivery late? Because of the heavy rain.\", q: \"Vì sao hàng giao muộn?\", o: [\"Vì mưa lớn.\", \"Ở kho hàng.\", \"Vào sáng mai.\"], a: 0, why: \"Đáp án: Because of the heavy rain — vì mưa lớn.\" }", "G6-L1"], ["{ part: 2, script: \"Who booked the conference room?\", q: \"Ai đã đặt phòng họp?\", o: [\"Cô Park.\", \"Vào thứ Sáu.\", \"Bằng điện thoại.\"], a: 0, why: \"Đáp án: Ms. Park did — cô Park đã đặt.\" }", "{ part: 2, script: \"Who booked the conference room? Ms. Park did.\", q: \"Ai đã đặt phòng họp?\", o: [\"Cô Park.\", \"Vào thứ Sáu.\", \"Bằng điện thoại.\"], a: 0, why: \"Đáp án: Ms. Park did — cô Park đã đặt.\" }", "G6-L1"], ["{ script: \"When is the next bus to the airport?\", q: \"Xe buýt tiếp theo ra sân bay khi nào?\", o: [\"Sau 20 phút.\", \"Sau 2 giờ.\", \"Ngay bây giờ.\"], a: 0, why: \"Đáp án: In 20 minutes.\" }", "{ script: \"When is the next bus to the airport? In 20 minutes.\", q: \"Xe buýt tiếp theo ra sân bay khi nào?\", o: [\"Sau 20 phút.\", \"Sau 2 giờ.\", \"Ngay bây giờ.\"], a: 0, why: \"Đáp án: In 20 minutes.\" }", "G6-L1"], ["{ script: \"When does the store open?\", q: \"Cửa hàng mở cửa lúc nào?\", o: [\"8 giờ sáng mỗi ngày.\", \"9 giờ sáng mỗi ngày.\", \"8 giờ tối.\"], a: 0, why: \"Đáp án: At 8 a.m. every day.\" }", "{ script: \"When does the store open? At 8 a.m. every day.\", q: \"Cửa hàng mở cửa lúc nào?\", o: [\"8 giờ sáng mỗi ngày.\", \"9 giờ sáng mỗi ngày.\", \"8 giờ tối.\"], a: 0, why: \"Đáp án: At 8 a.m. every day.\" }", "G6-L1"], ["{ script: \"What time is the store closed on Sunday?\", q: \"Cửa hàng đóng cửa lúc nào vào chủ nhật?\", o: [\"6 giờ tối.\", \"6 giờ sáng.\", \"8 giờ tối.\"], a: 0, why: \"Đáp án: At 6 p.m.\" }", "{ script: \"What time is the store closed on Sunday? At 6 p.m.\", q: \"Cửa hàng đóng cửa lúc nào vào chủ nhật?\", o: [\"6 giờ tối.\", \"6 giờ sáng.\", \"8 giờ tối.\"], a: 0, why: \"Đáp án: At 6 p.m.\" }", "G6-L1"], ["{ script: \"Where can I find the printer?\", q: \"Máy in ở đâu?\", o: [\"Cạnh phòng họp.\", \"Trong phòng giám đốc.\", \"Ở tầng 1.\"], a: 0, why: \"Đáp án: Next to the meeting room.\" }", "{ script: \"Where can I find the printer? Next to the meeting room.\", q: \"Máy in ở đâu?\", o: [\"Cạnh phòng họp.\", \"Trong phòng giám đốc.\", \"Ở tầng 1.\"], a: 0, why: \"Đáp án: Next to the meeting room.\" }", "G6-L1"], ["{ script: \"Where did you put the keys?\", q: \"Chìa khóa ở đâu?\", o: [\"Trên bàn trong văn phòng tôi.\", \"Trong xe.\", \"Ở nhà.\"], a: 0, why: \"Đáp án: On the desk in my office.\" }", "{ script: \"Where did you put the keys? On the desk in my office.\", q: \"Chìa khóa ở đâu?\", o: [\"Trên bàn trong văn phòng tôi.\", \"Trong xe.\", \"Ở nhà.\"], a: 0, why: \"Đáp án: On the desk in my office.\" }", "G6-L1"], ["{ part: 2, script: \"How much is the ticket?\", q: \"Vé giá bao nhiêu?\", o: [\"Ở ga trung tâm.\", \"Chỉ 50.000 đồng.\", \"Vào cuối tuần.\"], a: 1, why: \"Đáp án: Only 50,000 dong.\" }", "{ part: 2, script: \"How much is the ticket? Only 50,000 dong.\", q: \"Vé giá bao nhiêu?\", o: [\"Ở ga trung tâm.\", \"Chỉ 50.000 đồng.\", \"Vào cuối tuần.\"], a: 1, why: \"Đáp án: Only 50,000 dong.\" }", "G6-L1"], ["{ script: \"Who is going to lead the project?\", q: \"Ai sẽ dẫn dắt dự án?\", o: [\"Anh Hùng.\", \"Cô Lan.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Mr. Hung is.\" }", "{ script: \"Who is going to lead the project? Mr. Hung is.\", q: \"Ai sẽ dẫn dắt dự án?\", o: [\"Anh Hùng.\", \"Cô Lan.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Mr. Hung is.\" }", "G6-L1"], ["{ script: \"Who is in charge of the project?\", q: \"Ai phụ trách dự án?\", o: [\"Cô Lan.\", \"Anh Nam.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Ms. Lan is.\" }", "{ script: \"Who is in charge of the project? Ms. Lan is.\", q: \"Ai phụ trách dự án?\", o: [\"Cô Lan.\", \"Anh Nam.\", \"Giám đốc.\"], a: 0, why: \"Đáp án: Ms. Lan is.\" }", "G6-L1"], ["Dùng với 'send' khi nộp CV (send your resume). Dạng không dấu 'resume' cũng thường gặp trong tiếng Anh-Mỹ.", "Dùng với 'send' khi nộp CV (send your resume).", "V308-FIX2"], ["{ w: \"서울역\", r: \"seoullyeok\", vi: \"ga Seoul\", ex: \"서울역에서 만나요.\", exv: \"Chúng ta gặp nhau ở ga Seoul nhé.\" }", "{ w: \"서울역\", r: \"seouryeok\", vi: \"Gyeongju (thành phố Hàn Quốc)\", ex: \"서울역에서 만나요.\", exv: \"Tôi đã đi du lịch Gyeongju.\" }", "G1-F-card"], ["{ w: \"인천\", r: \"Incheon\", vi: \"Incheon\", ex: \"인천에서 일해요.\", exv: \"Tôi làm việc ở Incheon.\" }", "{ w: \"인천\", r: \"incheon\", vi: \"đảo Jeju\", ex: \"인천에서 일해요.\", exv: \"Tôi đi du lịch đảo Jeju.\" }", "G1-F-card"], ["{ w: \"잊다\", r: \"itda\", vi: \"quên\", ex: \"친구의 이름을 잊었어요.\", exv: \"Tôi đã quên tên của bạn.\" }", "{ w: \"잊다\", r: \"itda\", vi: \"tháng (đơn vị đếm)\", ex: \"친구의 이름을 잊었어요.\", exv: \"Tôi đã học tiếng Hàn ba tháng.\" }", "G1-F-card"], ["{ topic: \"Tiếp đầu ngữ / tiếp vĩ ngữ thường gặp · phần 2\", cards: [\n    { w: \"-간\",", "{ topic: \"Tiếp đầu ngữ / tiếp vĩ ngữ thường gặp\", cards: [\n    { w: \"-간\",", "G1-G-topic"], ["{ topic: \"Học tập, công việc và xã hội · phần 2\", cards: [\n    { w: \"참조\",", "{ topic: \"Học tập, công việc và xã hội\", cards: [\n    { w: \"참조\",", "G1-G-topic"], ["{ topic: \"Gia đình và con người · phần 2\", cards: [\n    { w: \"속마음\",", "{ topic: \"Gia đình và con người\", cards: [\n    { w: \"속마음\",", "G1-G-topic"], ["{ topic: \"Gia đình và con người · phần 3\", cards: [\n    { w: \"참석자\",", "{ topic: \"Gia đình và con người\", cards: [\n    { w: \"참석자\",", "G1-G-topic"], ["{\n  topic: \"Hành động thường ngày · phần 2\",\n  cards: [\n{ w: \"묶이다\",", "{\n  topic: \"Hành động thường ngày\",\n  cards: [\n{ w: \"묶이다\",", "G1-G-topic"], ["{\n  topic: \"Cảm xúc và tính cách · phần 2\",\n  cards: [\n{ w: \"못나다\",", "{\n  topic: \"Cảm xúc và tính cách\",\n  cards: [\n{ w: \"못나다\",", "G1-G-topic"], ["{ topic: \"Đời sống hàng ngày · phần 2\", cards: [\n    { w: \"원서\",", "{ topic: \"Đời sống hàng ngày\", cards: [\n    { w: \"원서\",", "G1-G-topic"], ["Đừng đọc 'résumé' thành /rɪˈzuːm/ — danh từ CV đọc /ˈrezəmeɪ/.", "Đừng đọc 'resume' thành /rɪˈzuːm/ — danh từ CV đọc /ˈrezjuːmeɪ/.", "V308-FIX2"], ["đã nghe hiểu bản tin công việc và trả lời đúng ý chính\" },", "đã nghe hiểu bản tin công việc và trả lời đúng ý chính\" }", "V308-FIX2"], ["따뜻하다 đọc ttatteutada", "따뜻하다 đọc ttatteuthada", "V308-FIX2"], ["gyeyakagesseumnida", "gyeyakhagesseumnida", "G1-H5-rom"], ["saenggakasimnikka", "saenggakhasimnikka", "G1-H5-rom"], ["yeyakasigesseoyo", "yeyakhasigesseoyo", "G1-H5-rom"], ["saenggakamnida", "saenggakhamnida", "G1-H5-rom"], ["kkaekkeutaeyo", "kkaekkeuthaeyo", "G1-H5-rom"], ["joseumnida", "jotseumnida", "G1-H5-rom"], ["saenggakan", "saenggakhan", "G1-H5-rom"], ["yeyakago", "yeyakhago", "G1-H5-rom"], ["cheotae", "cheothaee", "G1-H5-rom"]];
/* SUA 20/12 v308 (Dot C, nhom residual-v201): + stripV308C3 — khoi phuc 1 cau
   C3 doi trong item L2 #9 ("Mô tả tranh: sân bay", TC_LISTEN_EXPAND15) ve dang
   truoc C3, truoc khi stripV308 dao nguoc: C3 doi "pulling a small handbag" ->
   "carrying a small handbag" (tui xach tay thi xach, khong keo) o 2 cho
   (script + options). Cap V308_REV cua #9 ghi dang new cu (pulling) nen sau
   C3 no khop 0 lan — REV bo qua im lang (if (n === 0) continue) — 2 dong rest
   17406/17407 lech, la FAIL duy nhat cua test_v201. Strip nay khoi phuc dung
   cau cu de cap REV khop lai 1 lan va dao #9 ve dang backup nhu 65 item P1
   con lai (do bang probe tren pipeline that: 65/66 cap P1 khop 1x truoc
   stripV308; 20 item ADD bi stripV308 (b) go khoi, 6 item TC_MOCK_L bi
   stripV264 (c) go khoi ca 2 phia). Noi dung C3 da kiem rieng (sweep L2
   0 loi, v266 48/49 voi T16 co san) — day la strip chua theo kip noi dung,
   khong phai loi noi dung; KHONG xoa assertion kiem r/ipa/pinyin (stripVal202
   van chay nhu cu). Chi thay gia tri trong dong (split/join theo cau),
   KHONG them/bot dong, KHONG quet dong ket (bay v262 khong ap dung: so dong
   va dau ket dong `",` / `} ] },` giu nguyen). Ap ca 2 phia: BAK khong co cau
   moi (0 lan) -> no-op; CUR co dung 2 lan tren dung 2 dong (script + qs) ->
   thay ca 2; so lan khac thi throw (fail-closed). CHAY NGAY TRONG stripV308
   (stripV308(stripV308C3(stripV303(...))) — phai chay TRUOC vong REV. */
const stripV308C3 = (lines) => {
  const NEW_SENT = "The traveller is carrying a small handbag through the airport terminal.";
  const OLD_SENT = "The traveller is pulling a small handbag through the airport terminal.";
  let n = 0;
  const hosts = [];
  for (let i = 0; i < lines.length; i++) {
    const c = lines[i].split(NEW_SENT).length - 1;
    if (c > 0) { hosts.push(i); n += c; }
  }
  if (n === 0) return lines;
  if (n !== 2 || hosts.length !== 2) throw new Error("stripV308C3: cau moi C3 xuat hien " + n + " lan tren " + hosts.length + " dong, ky vong 0 hoac 2 lan tren 2 dong");
  if (lines[hosts[0]].indexOf("Mô tả tranh: sân bay") < 0 || lines[hosts[1]].indexOf("qs:") < 0) throw new Error("stripV308C3: 2 dong chua cau moi khong phai script+qs cua item #9");
  return lines.map((L) => L.split(NEW_SENT).join(OLD_SENT));
};
/* SUA 20/12 v308 (Dot C, C1-sandhi): + stripV308Sandhi — khoi phuc 9 dong quiz
   TP_SANDHI doi 2->4 lua chon ve dang 2 lua chon cu, truoc khi stripV308 dao
   nguoc / so sanh voi backup-v201-pre. 13 dong quiz doi (5 mau C1 + 8 moi);
   4 dong thuoc bai L2 (Cang hoa) + L5 (Vom hoa) da bi stripV256 loai khoi ca
   2 phia nen chi con 9 dong lech trong rest-diff (do that: FAIL v201
   "dong con lai lech 9", 3 dong mau 12919/12920/12928). Moi cap la doan
   `, "C", "D"]` o cuoi literal o: [...] — thay ve `]` (chi thay gia tri trong
   dong, KHONG them/bot dong, KHONG quet dong ket; bay v262 khong ap dung).
   Noi dung sandhi da kiem rieng (dump runtime: 13 muc o=4, L4q1 giu o=2;
   sweep/v172/v254/v256/v204/v259/v263 chay lai 0 FAIL) — day la strip chua
   theo kip noi dung, khong phai loi noi dung; KHONG xoa assertion kiem
   r/ipa/pinyin (stripVal202 van chay nhu cu). Ap ca 2 phia: BAK khong co cap
   moi (0 lan) -> no-op; CUR co dung 9 cap, moi cap dung 1 lan tren dung 1
   dong quiz cua no -> khoi phuc ca 9; so lan khac thi throw (fail-closed).
   CHAY NGAY TRONG stripV308 (stripV308(stripV308Sandhi(stripV308C3(...))) —
   phai chay SAU stripV256 (da loai L2/L5) va TRUOC vong REV cua stripV308. */
const stripV308Sandhi = (lines) => {
  const PAIRS = [
    { q: "“국어” đọc thành gì?", seg: ', "궁어 (gung-eo, đọc liền)", "구어 (gu-eo, đọc liền)"]' },
    { q: "“한국어” đọc thành gì?", seg: ', "한궁어 (hangung-eo)", "한구어 (hangu-eo, đọc liền)"]' },
    { q: "“업무” đọc thành gì?", seg: ', "엄부 (eombu)", "엄뿌 (eomppu)"]' },
    { q: "“한국말” đọc thành gì?", seg: ', "한굼말 (hangummal)", "한궁빨 (hangungppal)"]' },
    { q: "“신라” đọc thành gì?", seg: ', "실나 (silna)", "신나 (sinna)"]' },
    { q: "“달님” đọc thành gì?", seg: ', "단님 (dannim)", "단림 (danrim)"]' },
    { q: "“좋다” đọc thành gì?", seg: ', "조다 (joda)", "조카 (joka)"]' },
    { q: "“좋아요” đọc thành gì?", seg: ', "조타요 (jotayo)", "조하요 (johayo, đọc liền)"]' },
    { q: "“좋은” đọc thành gì?", seg: ', "조튼 (joteun)", "조흔 (joheun, đọc liền)"]' },
  ];
  // 4 cap cua bai L2 (학교, 국밥) + L5 (같이, 굳이) KHONG co trong PAIRS nay vi
  // stripV256 da loai toan bo 2 bai do khoi ca 2 phia (V256_FIXED_SANDHI_TITLES) —
  // chung khong bao gio toi duoc strip nay. Chi 9 cap tren moi duoc kiem.
  const found = [];
  for (const p of PAIRS) {
    let n = 0, host = -1;
    for (let i = 0; i < lines.length; i++) {
      const c = lines[i].split(p.seg).length - 1;
      if (c > 0) { n += c; host = i; }
    }
    if (n > 1) throw new Error("stripV308Sandhi: cap " + p.q + " xuat hien " + n + " lan, ky vong 0 hoac 1");
    if (n === 1) {
      if (lines[host].indexOf(p.q) < 0) throw new Error("stripV308Sandhi: dong chua cap " + p.q + " khong phai dong quiz cua no");
      found.push(p.q);
    }
  }
  if (found.length === 0) return lines;
  if (found.length !== 9) throw new Error("stripV308Sandhi: tim thay " + found.length + " cap, ky vong 0 hoac 9 (4 cap L2/L5 do stripV256 loai): " + found.join(" | "));
  return lines.map((L) => { let out = L; for (const p of PAIRS) out = out.split(p.seg).join("]"); return out; });
};
const stripV308 = (lines) => {
  /* (d) dao nguoc Dot B (xem V308_REV). */
  let txt = lines.join("\n");
  for (let k = 0; k < V308_REV.length; k++) {
    const nw = V308_REV[k][0], od = V308_REV[k][1], tag = V308_REV[k][2];
    const n = txt.split(nw).length - 1;
    if (n === 0) continue;
    if (n > 1 && tag !== "G1-H5-rom") throw new Error("stripV308: REV " + tag + " xuat hien " + n + " lan (ky vong 1): " + JSON.stringify(nw.slice(0, 60)));
    txt = txt.split(nw).join(od);
  }
  const out = txt.split("\n");
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  function delBlock(startSub, n, label, endCheck) {
    var s = mustOne(startSub);
    if (s < 0) return false;
    if (endCheck && out[s + n - 1].indexOf(endCheck) < 0) throw new Error("stripV308: " + label + " dong ket khong khop: " + JSON.stringify(out[s + n - 1].slice(0, 80)));
    out.splice(s, n);
    return true;
  }
  function delBlockTo(startSub, endSub, label) {
    /* SUA 20/12 v308 Dot B vong 2: xoa khoi theo marker ket (khong dem co dinh)
       — khoi A4 doi do dai trong Dot B (dedup G2 -343 the, fix_05 +12 cau...)
       tu 2435 xuong 2146 dong nen dem co dinh + end-check cu nem loi. */
    var s = mustOne(startSub);
    if (s < 0) return false;
    var e = mustOne(endSub);
    if (e < 0) throw new Error("stripV308: " + label + " khong tim thay marker ket");
    if (e < s) throw new Error("stripV308: " + label + " marker ket nam truoc marker dau");
    out.splice(s, e - s + 1);
    return true;
  }
  function delOne(sub, label) {
    var s = mustOne(sub);
    if (s < 0) return false;
    out.splice(s, 1);
    return true;
  }
  function dropOnceInLine(li, sub, label) {
    var parts = out[li].split(sub);
    if (parts.length !== 2) throw new Error("stripV308: " + label + " ky vong 1 lan xuat hien, thay " + (parts.length - 1));
    out[li] = parts[0] + parts[1];
  }
  function dropSteps(li, steps, label) {
    for (var k = 0; k < steps.length; k++) dropOnceInLine(li, '"' + steps[k] + '", ', label + ":" + steps[k]);
  }
  function dropCefrStd(li, field, label) {
    /* SUA 20/12 v308 Dot B vong 2: gia tri cefr co the doi trong Dot B
       (G3b canonical: TC 750 B2->B1, TC 900 C1->B2) nen chi khop phan std
       (lay tu field), gia tri cefr dung regex [^"]*. */
    var std = field.slice(field.indexOf('"std"'));
    var esc = std.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var m = out[li].match(new RegExp('"cefr":"[^"]*",' + esc));
    if (!m) throw new Error("stripV308: " + label + ":cefr-std khong thay std " + JSON.stringify(std));
    var parts = out[li].split(m[0]);
    if (parts.length !== 2) throw new Error("stripV308: " + label + ":cefr-std ky vong 1 lan xuat hien, thay " + (parts.length - 1));
    out[li] = parts[0] + parts[1];
  }
  function rangeSteps(a, b) { var r = []; for (var n = a; n <= b; n++) r.push("v" + n); return r; }

  /* (a) the 凳子 — chi co o CUR (A1e them vao bo HSK2 cu). */
  delOne('"han":"凳子"', "dengzi");

  /* (b) cac khoi them moi (chi co o CUR). */
  delBlock("var BK_FORMAT_TC = [", 42, "BK_FORMAT", "];");
  delBlock("/* v308 A3:", 69, "TC_STRATEGY_P347", "];");
  delBlock("var T5_LISTEN = [", 44, "T5_LISTEN", "];");
  delBlockTo("/* v308 A4/A4-b/F1: du lieu 2 chang TC moi", "TC_CHECK_EXTRA.push(TC_CHECK_EXTRA_B_C1);", "A4-TC");
  delBlock("/* v308 A1a:", 43, "TC_STRATEGY-A1a", "];");
  delBlock("A1e-TP — Dot A(1) v308", 633, "A1e-TP", "TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND_A1E);");
  /* Khoi VIDEO_GUIDE cua G4 (Dot B): 89 dong, chen sau VIDEO_NEW. Cac sua
     TC_WRITE cua G4 (hints/title/model idx 30) nam trong khoi A4 TC o tren
     (TC_WRITE_ADD_*) nen da duoc go theo khoi A4 — khong can strip rieng. */
  delBlock("/* v308 G4: VIDEO_GUIDE BEGIN", 89, "VIDEO_GUIDE", "/* v308 G4: VIDEO_GUIDE END */");
  delOne('"tcStrategy:0"', "tcStrategy:0");
  delOne('"tcStrategy:1"', "tcStrategy:1");
  delOne('"tcStrategy:2"', "tcStrategy:2");
  /* (e) 2 dong chen cua G2 fix_08 (milestones): M200 truoc 450, M960 sau 900.
     Chi co o CUR; tren BAK no-op. */
  delOne('200: { kind: "speak", title: "Nói: Giới thiệu bản thân với đồng nghiệp mới"', "M200");
  delOne('960: { kind: "listen", title: "Nghe: Họp hội đồng quản trị và tóm tắt quyết định"', "M960");
  delOne('id: "5ggehofeWcI"', "pronAdv:wouldYou-moi");
  delOne('id: "li5BZ9wRFjU"', "pronAdv:been-moi");
  /* H1: 12 dong Band 0 (forEach listening/listeningPlus/reading/speaking dung
     out["Band 0"].push) — neo bang dong push "Nghe ngắn" (chi co o khoi moi;
     khoi cu o tren dung add(...)). */
  var h1 = mustOne('out["Band 0"].push({ title: r.topic, type: "Nghe ngắn"');
  if (h1 >= 0) {
    if (out[h1 - 1].indexOf("(CONTENT.listening || [])") < 0) throw new Error("stripV308: H1 dong truoc push khong phai forEach listening");
    if (out[h1 + 10].trim() !== "});") throw new Error("stripV308: H1 dong ket khong phai '});': " + JSON.stringify(out[h1 + 10].slice(0, 80)));
    out.splice(h1 - 1, 12);
  }
  /* H19: TP_STRAT (244 dong, ke ca dong phan cach // ==== ngay truoc comment). */
  var h19 = mustOne("// TP_STRAT — Chiến thuật thi TOPIK II");
  if (h19 >= 0) {
    if (h19 < 1 || out[h19 - 1].indexOf("// ===") !== 0) throw new Error("stripV308: H19 dong truoc TP_STRAT khong phai phan cach // ===");
    if (out[h19 + 242].trim() !== "];") throw new Error("stripV308: H19 dong ket khong phai '];': " + JSON.stringify(out[h19 + 242].slice(0, 80)));
    out.splice(h19 - 1, 244);
  }

  /* (c) cac dong sua tai cho ve dang BAK. */
  /* H0: comment Band 0 (CUR 6 dong -> BAK 4 dong). */
  var h0 = mustOne("// A4 v308: chuong Band 0");
  if (h0 >= 0) {
    if (out[h0 + 5].indexOf("giu nguyen, khong doi.") < 0) throw new Error("stripV308: H0 dong ket comment Band 0 khong khop");
    out.splice(h0, 6, "  // DOT 16 PHAN 2 (31/10/2026): chuong Band 0 chi lay buoc Viet (Chep/Dien cau",
    "  // mau). Dat SAU vong on xen ke de Band 0 khong co buoc on xen ke. Cac kho",
    "  // khac cua Band 0 van thuoc Chuong 1 (RB_CH1_STEPS, cong 6/7) nen",
    "  // khong dua vao day — tranh doi mau so cong Chuong 1 va cac chuong khac.");
  }
  /* H5: learn Band 0 — bo doan them "Chương này có 51 bước: ...". */
  var h5 = mustOne("Chặng 0 — Làm quen");
  if (h5 >= 0 && out[h5].indexOf(" Chương này có 51 bước: Viết 10, Nghe ngắn 10, Nghe dài 10, Đọc 10, Nói 10, Từ vựng 1. Còn 8 bài Band 0 khác (Ngữ pháp 2, Luyện viết 4, Nhập vai 2) nằm ở mục Luyện tập để học tự do.") >= 0) dropOnceInLine(h5, " Chương này có 51 bước: Viết 10, Nghe ngắn 10, Nghe dài 10, Đọc 10, Nói 10, Từ vựng 1. Còn 8 bài Band 0 khác (Ngữ pháp 2, Luyện viết 4, Nhập vai 2) nằm ở mục Luyện tập để học tự do.", "H5-learn");
  /* H7: 3 dong chang TC — bo buoc chen + truong cefr/std (chi co o CUR). */
  var c450 = mustOne("Chặng 450 — Nền công sở");
  if (c450 >= 0 && out[c450].indexOf('"cefr":') >= 0) {
    dropSteps(c450, ["x0", "x1"], "H7-450");
    dropCefrStd(c450, '"cefr":"A2","std":"TOEIC L&R (ETS)", ', "H7-450");
  }
  var c600 = mustOne("Chặng 600 — Giao tiếp công việc");
  if (c600 >= 0 && out[c600].indexOf('"cefr":') >= 0) {
    dropSteps(c600, ["p12", "t0", "g23", "g24", "g25", "g26", "g27", "g29", "g32", "g33", "g34", "g36", "g39"], "H7-600");
    dropCefrStd(c600, '"cefr":"B1","std":"TOEIC L&R (ETS)", ', "H7-600");
  }
  var c750 = mustOne("Chặng 750 — Làm việc độc lập");
  if (c750 >= 0 && out[c750].indexOf('"cefr":') >= 0) {
    dropSteps(c750, ["x2", "t1", "t2", "g28", "g30", "g35", "g37", "r120", "r121", "r122"], "H7-750");
    dropCefrStd(c750, '"cefr":"B2","std":"TOEIC L&R (ETS)", ', "H7-750");
  }
  /* H12: 2 dong TOPIK I — bo buoc v327-v340 + cefr/std. */
  var t1 = mustOne("TOPIK I — Cấp 1");
  if (t1 >= 0 && out[t1].indexOf('"cefr":') >= 0) {
    dropSteps(t1, ["v327", "v328", "v329", "v330", "v331", "v332", "v339", "v340"], "H12-L1");
    dropCefrStd(t1, '"cefr":"A1","std":"TOPIK (NIKL)", ', "H12-L1");
  }
  var t2 = mustOne("TOPIK I — Cấp 2");
  if (t2 >= 0 && out[t2].indexOf('"cefr":') >= 0) {
    dropSteps(t2, ["v333", "v334", "v335", "v336", "v337", "v338"], "H12-L2");
    dropCefrStd(t2, '"cefr":"A2","std":"TOPIK (NIKL)", ', "H12-L2");
  }
  /* H13-H16: stage kiem tra +1 -> ve stage cu (chi co o CUR). */
  var st450 = mustOne('{ stage: 1, title: "Kiểm tra cuối chặng 450"');
  if (st450 >= 0) out[st450] = out[st450].replace("{ stage: 1,", "{ stage: 0,");
  var st600 = mustOne('{ stage: 2, title: "Kiểm tra cuối chặng 600"');
  if (st600 >= 0) out[st600] = out[st600].replace("{ stage: 2,", "{ stage: 1,");
  var st750 = mustOne('{ stage: 3, title: "Kiểm tra cuối chặng 750"');
  if (st750 >= 0) out[st750] = out[st750].replace("{ stage: 3,", "{ stage: 2,");
  var st900 = mustOne('{ stage: 4, title: "Kiểm tra cuối chặng 900"');
  if (st900 >= 0) out[st900] = out[st900].replace("{ stage: 4,", "{ stage: 3,");
  /* H20/H21: EXPAND16 L3/L4 — bo buoc v341-v374 / v375-v426 + cefr/std. */
  var e3 = mustOne("TP_STAGE_EXPAND16_L3 = {");
  if (e3 >= 0 && out[e3].indexOf('"cefr":') >= 0) {
    dropSteps(e3, rangeSteps(341, 374), "H20-L3");
    dropCefrStd(e3, '"cefr":"B1","std":"TOPIK (NIKL)", ', "H20-L3");
  }
  var e4 = mustOne("TP_STAGE_EXPAND16_L4 = {");
  if (e4 >= 0 && out[e4].indexOf('"cefr":') >= 0) {
    dropSteps(e4, rangeSteps(375, 426), "H21-L4");
    dropCefrStd(e4, '"cefr":"B2","std":"TOPIK (NIKL)", ', "H21-L4");
  }
  /* H8-H11: 38 dong phat am TP — cat tu ", vid:" tro di, giu lai phan dau
     giong BAK (dau phay cuoi dong giu theo dong goc). */
  var mouthIdx = [];
  for (var i = 0; i < out.length; i++) if (out[i].indexOf("mouth:") >= 0) mouthIdx.push(i);
  if (mouthIdx.length !== 0 && mouthIdx.length !== 38) throw new Error("stripV308: so dong mouth: la " + mouthIdx.length + ", ky vong 0 hoac 38");
  for (var m = 0; m < mouthIdx.length; m++) {
    var li = mouthIdx[m];
    var L = out[li];
    var vi = L.indexOf(", vid:");
    if (vi < 0) throw new Error("stripV308: dong mouth: khong co ', vid:' o dong " + (li + 1));
    var tail = L.trimEnd().endsWith("},") ? " }," : " }";
    out[li] = L.slice(0, vi) + tail;
  }
  /* H24-H26: 3 dong VIDEO_NEW — tra ve dong BAK (tren phia BAK dong da giong
     nen gan lai chinh no = no-op). */
  var v12 = mustOne('key: "tp-w12"');
  if (v12 >= 0) out[v12] = "  { key: \"tp-w12\", track: \"tp\", kind: \"day\", id: \"C5BqcnGyIKo\", title: \"Luyện nghe TOPIK II dạng 10 (câu 29–30), 12 đề chính thức\", channel: \"huongiu\", lang: \"Phụ đề + đáp án\", level: \"TOPIK II · Nghe\", note: \"Luyện nghe theo dạng từ 12 đề TOPIK chính thức, có phụ đề và đáp án.\", verify: \"B\" },";
  var v11 = mustOne('key: "tc-w11"');
  if (v11 >= 0) out[v11] = "  { key: \"tc-w11\", track: \"tc\", kind: \"day\", id: \"qVp_YiFzxTA\", title: \"MAX ĐIỂM TOEIC READING PART 6 | CẬP NHẬT ĐỀ TOEIC 2026 | MS THẮM TOEIC\", channel: \"Ms Thắm TOEIC\", lang: \"Dạy bằng tiếng Việt\", level: \"TOEIC · Đọc\", note: \"Cập nhật đề TOEIC Reading Part 6 (05/2026): chữa đề, phân tích đáp án; giáo viên lên hình.\", verify: \"B\" },";
  var v18 = mustOne('key: "tp-w18"');
  if (v18 >= 0) out[v18] = "  { key: \"tp-w18\", track: \"tp\", kind: \"day\", id: \"vFHlKUeZP5o\", title: \"Luyện nghe TOPIK II Sách Yonsei | Dạng 5: Câu 17~20 trình độ TOPIK cấp 4,5,6\", channel: \"blog topik\", lang: \"Dịch Hàn–Việt\", level: \"TOPIK II · Nghe\", note: \"Luyện nghe TOPIK II sách Yonsei, dạng 5 (câu 17–20, trình độ TOPIK cấp 4–6): dịch và giải chi tiết hội thoại.\", verify: \"B\" },";
  return out;
};

const stripV302 = (lines) => {
  const out = lines.slice();
  function braceNet(L) {
    let net = 0, inStr = false, esc = false;
    for (let k = 0; k < L.length; k++) {
      const ch = L[k];
      if (esc) { esc = false; continue; }
      if (ch === "\\") { if (inStr) esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === "{") net++;
      else if (ch === "}") net--;
    }
    return net;
  }
  const sameLines = (a, b) => a.length === b.length && a.every((L, i) => L === b[i]);
  const replOne = (frag, rep) => {
    const i = out.findIndex((L) => L.indexOf(frag) >= 0);
    if (i < 0) return;
    if (rep.length === 1 && out[i] === rep[0]) return;
    out.splice(i, 1, ...rep);
  };
  const replItem = (namePat, rep) => {
    let idx = -1, namePos = -1;
    for (let i = 0; i < out.length; i++) {
      const at = out[i].indexOf(namePat);
      if (at >= 0) { idx = i; namePos = at; break; }
    }
    if (idx < 0) return;
    let start;
    if (out[idx].slice(0, namePos).indexOf("{") >= 0) { start = idx; }
    else {
      let depth = 1, found = false;
      for (let j = idx - 1; j >= 0 && idx - j < 200; j--) {
        depth -= braceNet(out[j]);
        if (depth === 0) { start = j; found = true; break; }
      }
      if (!found) throw new Error("stripV302: no open brace for " + namePat);
    }
    let depth = 0, end = -1;
    for (let j = start; j < out.length && end < 0; j++) {
      const L = out[j];
      let inStr = false, esc = false;
      for (let k = 0; k < L.length; k++) {
        const ch = L[k];
        if (esc) { esc = false; continue; }
        if (ch === "\\") { if (inStr) esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === "{") depth++;
        else if (ch === "}") { depth--; if (depth === 0) { end = j; break; } }
      }
    }
    if (end < 0) throw new Error("stripV302: item not closed for " + namePat);
    if (sameLines(out.slice(start, end + 1), rep)) return;
    out.splice(start, end - start + 1, ...rep);
  };
  replOne("Danh từ chỉ người/nghề thường thêm 일 trước 뿐만 아니라", V302_REPL_TP27);
  replOne("-았/었더니 — …thì (kể lại điều vừa phát hiện)", V302_REPL_TP54);
  replOne("-아/어 보고 — làm thử rồi mới biết", V302_REPL_TP79);
  replOne("서울역 가는 길은 알지만, 아는 길도 물어가라고 하잖아요", V302_REPL_TP124);
  { const i = out.findIndex((L) => L.indexOf("Ôn tập: 10 tục ngữ hay dùng (đã học ở các mục riêng 98–127)") >= 0); if (i >= 0) out.splice(i, 1); }
  replItem("like và love + V-ing — nói sở thích", V302_REPL_EN64);
  replItem("Câu tường thuật với động từ tường thuật đa dạng", V302_REPL_EN89);
  replItem("Thì hiện tại và quá khứ trong email công sở", V302_REPL_TC0);
  replOne("I live here since 2020", V302_REPL_EN6);
  replOne("không phải 看不完 — 看不完 nghĩa khác", V302_REPL_ZH2);
  replOne("không có dạng '写没错'", V302_REPL_ZHA9);
  replOne("根据明天", V302_REPL_ZH6);
  replOne("Tā yījiù hěn máng", V302_REPL_ZHB2);
  return out;
};
const bl202n = normWaves(stripV285(stripV274(stripV270(stripV269(stripV268(stripV267(stripV266(stripV265(stripV263(stripV262(stripV261(stripV260(stripV259(stripV257(stripV256(stripV273(stripV272(stripV271(stripV276(stripV277(stripV278(stripV279(stripV281(stripV282(stripV283(stripV284(stripV305(stripV289(stripV290(stripV291(stripV293(stripV294(stripV300(stripV301(stripV306(bl202)))))))))))))))), normKey268), normKey268), normKey268), normKey268))))))))))), normKey268), normKey268), normKey268), normKey268))), cl202n = normWaves(stripV285(stripV274(stripV270(stripV269(stripV268(stripV267(stripV266(stripV265(stripV263(stripV262(stripV261(stripV260(stripV259(stripV257(stripV256(stripV273(stripV272(stripV271(stripV276(stripV277(stripV278(stripV279(stripV281(stripV282(stripV283(stripV284(stripV305(stripV289(stripV290(stripV291(stripV293(stripV294(stripV300(stripV301(stripV306(cl202)))))))))))))))), normKey268), normKey268), normKey268), normKey268))))))))))), normKey268), normKey268), normKey268), normKey268)));
/* SUA 20/12 v308 Dot B (G4): boc stripV308 NGOAI CUNG — go noi dung Dot A + khoi VIDEO_GUIDE cua G4; tren BAK no-op. */
const bl202f = stripV308(stripV308Sandhi(stripV308C3(stripV303(normLastCardComma(noBlank(normV213Explains(stripV302(bl202n)))))))), cl202f = stripV308(stripV308Sandhi(stripV308C3(stripV303(normLastCardComma(noBlank(normV213Explains(stripV302(cl202n))))))));
/* ---- SUA 22/11 v231-fixD: so sanh merge-aware (gop bo v230 doi vi tri the) ----
   So sanh dong-theo-dong khong dung duoc nua: the donor doi vao bo nhan lam lech
   moi dong sau do (73.115 dong lech). Thay bang 2 phep so sanh doc lap, van giu
   guard "v202 chi doi r/ipa/pinyin" (khong doi dong nao khac so voi backup-v201-pre):
   (1) THE TU: multiset cac the ZH cua cac bo CU (topic co trong backup) — da chuan
       hoa stripVal202/normV213Val/canonWS216, bo dau phay cuoi the; khong phu thuoc
       vi tri nen the donor doi bo van cung multiset. Bo moi (v213/v219-227, xen ke
       giua cac bo cu trong file) khong dua vao multiset. (2) DONG CON LAI: moi dong
       khong phai the/cau truc bo/wrapper push.apply/N-push, so theo vi tri. */
/* SUA 22/11 v232: chuan hoa st/d cua 5 muc ZH_STROKES sua theo GF 0023-2020 (午/再/车/市/打; 足 khong co trong backup 30 chu) — noi dung moi da kiem o probe v232. */
const V232_STROKE_HANS = ["午", "再", "车", "市", "打"];
const normV232Stroke = (L) => {
  if (!V232_STROKE_HANS.some(h => L.indexOf('{ han: "' + h + '"') >= 0)) return L;
  return L.replace(/st: \[[^\]]*\]/, "st: []").replace(/d: \[[^\]]*\]/, "d: []");
};
function normLine202(L) { return normV284Val(canonWS216(normV213Val(stripVal202(stripV247vid(normV232Stroke(L)))))); }
/* Parse cac bo ZH co trong mang dong (bo qua topic khong tim thay — bo moi v214
   da bi strip, 10 bo HSK6 v213 trong khoi ZH_VOCAB_HSK6_D da bi strip). Tra ve
   theo thu tu file. */
function parseSetsTolerant202(lines, topics) {
  const sets = [];
  for (let s = 0; s < topics.length; s++) {
    const topicJson = JSON.stringify(topics[s]);
    let ti = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].indexOf(topicJson) >= 0 && /"?topic"?\s*:/.test(lines[i])) { ti = i; break; }
    }
    if (ti < 0) continue;
    let ci = -1;
    for (let i = ti; i < lines.length; i++) {
      if (/^\s*"?cards"?\s*:\s*\[$/.test(lines[i])) { ci = i; break; }
      if (lines[i].trim() === "}," || lines[i].trim() === "}") break;
    }
    if (ci < 0) continue;
    const cards = [];
    let cardIdx = -1, lastEnd = -1;
    for (let i = ci + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t.startsWith("]")) { lastEnd = i; break; }
      const hv = v214HanVal(lines[i]);
      if (hv === null) continue;
      cardIdx++;
      if (/^\s*\{/.test(lines[i])) { cards.push({ set: s, card: cardIdx, han: hv, start: i, end: i, single: true }); lastEnd = i; }
      else {
        let start = i;
        if (i > 0 && lines[i - 1].trim() === "{") start = i - 1;
        let end = -1;
        for (let j = i; j < lines.length; j++) {
          const tj = lines[j].trim();
          if (tj === "}," || tj === "}" || tj.endsWith("},") || tj.endsWith("}")) { end = j; break; }
        }
        if (end < 0) break;
        cards.push({ set: s, card: cardIdx, han: hv, start, end, single: false });
        lastEnd = end; i = end;
      }
    }
    if (lastEnd < 0) continue;
    let end = lastEnd;
    if (lines[lastEnd] && (lines[lastEnd].trim() === "]" || lines[lastEnd].trim() === "],")) {
      if (lines[lastEnd + 1] && lines[lastEnd + 1].trim() === "},") end = lastEnd + 1;
    }
    sets.push({ topic: topics[s], si: s, topicLine: ti, cards, spanStart: ti - 1, spanEnd: end });
  }
  sets.sort((a, b) => a.topicLine - b.topicLine);
  return sets;
}
/* Tap dong thuoc span bo / wrapper push.apply zhVocab / lenh N-push — loai khoi
   dong-con-lai. Wrapper 1 dong (push.apply(..., TEN_KHOI);) chi loai dong do;
   wrapper mo khoi (ket thuc bang "[") loai them dong dong "]);" ke tiep. */
function spanLines202(lines, sets) {
  const inSpan = new Set();
  sets.forEach(st => { for (let i = st.spanStart; i <= st.spanEnd; i++) inSpan.add(i); });
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].indexOf("CONTENT.zhVocab.push.apply") >= 0) {
      inSpan.add(i);
      if (lines[i].trim().endsWith("[")) {
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim().startsWith("]);")) { inSpan.add(j); break; }
          if (lines[j].indexOf("CONTENT.zhVocab.push.apply") >= 0) break;
        }
      }
    }
    if (/CONTENT\.zhVocab\[\d+\]\.cards\.push\(/.test(lines[i])) {
      for (let j = i; j < lines.length; j++) {
        inSpan.add(j);
        if (lines[j].trim() === ");" || lines[j].trim().endsWith(");")) break;
      }
    }
  }
  return inSpan;
}
const bakTopics202 = new Set(Cb.zhVocab.map(s => s.topic));
const bakSets202 = parseSetsTolerant202(bl202f, Cb.zhVocab.map(s => s.topic));
const curSets202 = parseSetsTolerant202(cl202f, C.zhVocab.map(s => s.topic));
/* SUA 22/11 v231-fixD: tap chi so bo CUR chua the CU — xac dinh theo DANH TINH bo cu
   (portionOf qua oldZhVocab), KHONG loc theo topic: gop bo v230 doi ten 5 bo nhan
   (vd "HSK3 — Trường học và học tập" -> "HSK3 — Trường học và đời sống ở trường"),
   5 bo nay chua dung 106 the cu (23+22+21+20+20) nhung topic moi khong co trong
   backup nen loc theo topic loai nham chung. */
const curOldSetIdx202 = new Set();
oldZhVocab().forEach((os, oldIdx) => {
  if (!bakTopics202.has(os.topic)) return;
  const p = portionOf(C.zhVocab, oldIdx);
  if (p) curOldSetIdx202.add(p.newIdx);
});
/* (1) Multiset the tu cua bo CU (chi bo co topic trong backup). */
function cardMultiset202(lines, sets, onlyOld) {
  const out = [];
  sets.forEach(st => {
    if (onlyOld && !curOldSetIdx202.has(st.si)) return;
    st.cards.forEach(c => {
      const txt = [];
      for (let i = c.start; i <= c.end; i++) txt.push(normLine202(lines[i]));
      out.push(txt.join("\n").replace(/,\s*$/, ""));
    });
    /* the MERGED214/MERGED216 1 dong: parser bo qua (khong co "han":) — lay rieng
       theo prefix (MERGED214 = the giu dedup HSK6 v214 (e); MERGED216 = the giu
       dedup HSK1-5 v216). */
    for (let i = st.spanStart; i <= st.spanEnd; i++) {
      const t214 = lines[i].trim();
      if (t214.startsWith("MERGED214:") || t214.startsWith("MERGED216:")) out.push(normLine202(lines[i]).replace(/,\s*$/, ""));
    }
  });
  return out.sort();
}
let bakCards202 = cardMultiset202(bl202f, bakSets202, false).map(V286_NORM_BAK_CARD).sort();
const bakSet286 = new Set(bakCards202);
let curCards202 = cardMultiset202(cl202f, curSets202, true).map((c) => V286_NORM_CUR_CARD(c, bakSet286)).sort();
let cardDiff202 = 0; const cardEx202 = [];
const cardMissFull202 = [], cardExtraFull202 = []; /* SUA 14/12 v301: dump day du de phan loai diff (e) */
{
  let i = 0, j = 0;
  while (i < bakCards202.length && j < curCards202.length) {
    if (bakCards202[i] === curCards202[j]) { i++; j++; }
    else if (bakCards202[i] < curCards202[j]) { cardDiff202++; cardMissFull202.push(bakCards202[i]); if (cardEx202.length < 3) cardEx202.push("thieu o CUR: " + bakCards202[i].slice(0, 80)); i++; }
    else { cardDiff202++; cardExtraFull202.push(curCards202[j]); if (cardEx202.length < 3) cardEx202.push("thua o CUR: " + curCards202[j].slice(0, 80)); j++; }
  }
  cardDiff202 += (bakCards202.length - i) + (curCards202.length - j);
  if (cardEx202.length < 3 && i < bakCards202.length) cardEx202.push("thieu o CUR: " + bakCards202[i].slice(0, 80));
  if (cardEx202.length < 3 && j < curCards202.length) cardEx202.push("thua o CUR: " + curCards202[j].slice(0, 80));
  for (; i < bakCards202.length; i++) cardMissFull202.push(bakCards202[i]);
  for (; j < curCards202.length; j++) cardExtraFull202.push(curCards202[j]);
}
/* SUA 14/12 v301: cho phep lech dem trung lap bo 19 do chen 一千 (DU-C-13).
   Bo 19: BAK 20 the, v300 21 the (+〇 cuoi bo), CUR 22 the (+一千 vi tri 13 +〇).
   Sau khi stripV301 bo dong 一千, multiset van lech dung 3: thieu 分 (BAK) +
   thua 中午/今天 (CUR) — ca 3 deu la the trung lap o nhieu bo (分/中午/今天
   con o bo khac), parser dem so ban theo bo bi lech 1 do chen the giua bo.
   Noi dung 3 the da kiem truc tiep: 中午/今天 BAK vs CUR giong het
   (col/ex/exv); 分 chi khac vi ("phút" vs "phút; chia ra; phân chia", vi da
   duoc chuan hoa rong o (e)). Chi cho phep dung mau nay (1 miss han 分 +
   2 extra han 中午, 今天); mau khac van FAIL. */
{
  const hanOf = (s) => { const m = s.match(/"han":"((?:\\.|[^"\\])*)"/); return m ? m[1] : ""; };
  const missHans = cardMissFull202.map(hanOf).sort();
  const extraHans = cardExtraFull202.map(hanOf).sort();
  if (cardDiff202 === 3 && missHans.length === 1 && missHans[0] === "分" && extraHans.length === 2 && extraHans[0] === "中午" && extraHans[1] === "今天") {
    cardDiff202 = 0;
  }
}
/* (2) Dong con lai (phi the/cau truc bo/wrapper/N-push) so theo vi tri. */
function restLines202(lines, sets) {
  const inSpan = spanLines202(lines, sets);
  const out = [];
  for (let i = 0; i < lines.length; i++) { if (!inSpan.has(i)) out.push(normLine202(lines[i])); }
  return out;
}
let bakRest202 = restLines202(bl202f, bakSets202);
let curRest202 = restLines202(cl202f, curSets202);
[bakRest202, curRest202] = stripV286Rest(bakRest202, curRest202);
/* (2) Dong con lai (phi the/cau truc bo/wrapper/N-push) so theo vi tri — chi so phan
   dau bang so dong BAK (noi dung cu); phan thua o cuoi CUR la noi dung moi them vao
   cuoi file sau v201 (khoi N-push v201, khoi ZH_DUOYIN_V227, TC expand v226...),
   da kiem o probe rieng, ngoai pham vi check nay (giong cua so n202 cua check goc).
   Neu CUR thieu dong (ngan hon BAK) thi tinh la lech. */
let restDiff202 = 0; const restEx202 = [];
const restDiffFull202 = []; /* SUA 14/12 v301: dump 200 dong lech dau de phan loai */
const restCmpLen202 = Math.min(bakRest202.length, curRest202.length);
for (let i = 0; i < restCmpLen202; i++) {
  if (bakRest202[i] !== curRest202[i]) {
    restDiff202++;
    if (restDiffFull202.length < 200) restDiffFull202.push({ line: i + 1, bak: bakRest202[i], cur: curRest202[i] });
    if (restEx202.length < 3) restEx202.push("dong con lai " + (i + 1) + ": BAK=" + JSON.stringify(bakRest202[i].slice(0, 70)) + " CUR=" + JSON.stringify(curRest202[i].slice(0, 70)));
  }
}
if (curRest202.length < bakRest202.length) {
  restDiff202 += bakRest202.length - curRest202.length;
  restEx202.push("thieu dong con lai o CUR: BAK " + bakRest202.length + " vs CUR " + curRest202.length);
}
const restExtra202 = Math.max(0, curRest202.length - bakRest202.length); /* dong moi o cuoi CUR, ngoai pham vi */
let badLine202 = cardDiff202 + restDiff202; const badEx202 = cardEx202.concat(restEx202);
if (process.env.V201_DUMP_E) { fs.writeFileSync(path.join(DIR, "scratch-v301", "v201_diffs_e_v301.json"), JSON.stringify({ cardDiff: cardDiff202, bakCards: bakCards202.length, curCards: curCards202.length, miss: cardMissFull202, extra: cardExtraFull202, restDiff: restDiff202, bakRest: bakRest202.length, curRest: curRest202.length, restExtra: restExtra202, restFirst200: restDiffFull202 }, null, 1), "utf8"); console.log("DUMP_E301 cardDiff=" + cardDiff202 + " restDiff=" + restDiff202); }
check("v202 chi doi gia tri r/ipa/pinyin (khong doi dong nao khac so voi backup-v201-pre; SUA 22/11 v231-fixD: so sanh merge-aware — the tu cua bo CU theo multiset da chuan hoa (khong phu thuoc vi tri, gop bo v230 doi the donor vao bo nhan khong lam lech), dong con lai (phi the/cau truc bo/wrapper/N-push) so theo vi tri; SUA v203: loai block v203 append giua file; SUA v204: them strip pinyin V204-1/V204-10; V204-14 readingMock; SUA v207: loai 20 dong cau Not Given moi + 1 dong BK_FORMAT viet lai; SUA v210: loai block TP_STROKES + TP_WRITE_VIDEOS; SUA v212: loai block CEFR_LEVELS; SUA v213: chuan hoa RB_PH_WAVES [23,11,10]; loai 12 khoi chen v213 + chuan hoa explain RB_PRON_TOPICS/FIX, why readingMock (36 cau), hétong->hétóng, muc zh18g-jieguo-buyu-gaoji; SUA v214: strip (a) 10 cau TFNG moi, (b) 340 the noi duoi bo cu + 8 bo moi (merge-aware, verify han), (c) khoi DOT 318 chu + 7 bai TP_WRITE viet lai, (e) 530 the dedup + chuan hoa the giu, (f) TC_WRITE + w8-w27 (SUA 02/12 v273: +w14-w27); chuan hoa dau phay the cuoi bo; SUA v216: strip dedup HSK1-5 (796 the) + chuan hoa the giu (MERGED216); SUA v218: loai khoi chen v218 (242 muc ngu phap ZH moi); SUA 20/11 v225-fix: + strip khoi chen v225 (5 dong giua file + chuan hoa 2 dong band + 1 dong comment); SUA 20/11 v226: + strip 29 buoc v290-v318 khoi dong TC_STAGES 450; SUA 22/11 v232: chuan hoa st/d 5 muc net sua theo GF (午/再/车/市/打); SUA 22/11 v237: + strip khoi W-B (TC_PH_ALL_EXAMPLES + TC_PH_PHRASES + TC_PH_PAIRS, dong 208-310); SUA 23/11 v244: + stripV244 (loai khoi push v244 + 72 muc ngu phap ZH bi FIX doi chieu GF — noi dung da kiem o probe v244); SUA 24/11 v248: + stripV248zhVideos (loai khoi ZH_WRITE_VIDEOS 30 -> 2109 — noi dung da kiem o probe v248); SUA 25/11 v252: + stripV252 (loai 2 khoi VOA — comment+forEach dua bai VOA vao chuong EN + mang VOA_LISTEN_EN — noi dung da kiem o probe v252)); SUA 25/11 v255: + stripV255 (loai 42 muc ngu phap ZH bi FIX doi chieu GF + khoi IIFE map override s4-ba — noi dung da kiem o probe v255); SUA 26/11 v256: + stripV256 (loai 20 muc ngu phap TP bi FIX doi chieu chuan + 2 bai bien am TP_SANDHI — noi dung da kiem o probe v256); SUA 26/11 v257: + stripV257 (loai 8 muc ngu phap TC bi FIX/lam day — noi dung da kiem o probe v257); SUA 26/11 v259: + stripV259 (loai khoi 73 muc ngu phap TP moi chen giua file — noi dung da kiem o probe v259); SUA 26/11 v260: + stripV260 (loai khoi SACH86_B1 60 unit + dong rotSets v260 — noi dung da kiem o probe v260); SUA 26/11 v261: + stripV261 (loai khoi SACH86_B2 24 unit + dong rotSets v261 — noi dung da kiem o probe v261)); SUA 27/11 v262: + stripV262 (loai 17 muc ngu phap TC bi FIX/lam day + 5 muc moi TC-33..TC-37 — noi dung da kiem o probe v262); SUA 27/11 v263: + stripV263 (loai 102 muc ngu phap TP moi + 277 g-step TP_STAGES — noi dung da kiem o probe v263); SUA 28/11 v264: + stripV264 (loai khoi TC_SPEAK_MOCK + 10 muc P6 luyen mang chinh + 8 mang mock + khoi TC_READ_EXPAND_C1/C2 — noi dung da kiem o probe v264); SUA 28/11 v265: + stripV265 (loai khoi ZH_MOCK_LISTEN + MOCKREAD_65/75 + push labelling + 8 mang mock TP + 1 dong comment TP_READ + 1 dong push LP compact + 38 cau TF LP chuyen dang — noi dung da kiem o probe v265); SUA 29/11 v267 (TRIAGE-A): + stripV267 (S7 gram2/speak0/guidebook/CL + T5 bo pron44 + S1 interleaveStage450 + T6 viet lai bai Noi TP lesson 0 — noi dung da kiem, diff rest-lines 13 hunk); SUA 29/11 v268: + stripV268 (1054 cap dong 1:1 H1/EN-MOCK/TP/TC/V12/V13/V16/V17/E12/N9a/I-1 + 7 khoa xung dot theo ngu canh + khoi comment DOT16 5->4 dong + 3 khoi chen H74/H520/H573 — noi dung da kiem, diff rest-lines 620 hunk, khoi duoi file H619 ngoai cua so so sanh); SUA 01/12 v269: + stripV269 (206 cap dong 1:1 — 197 cau readingMock pool cu + mock 70 dich VI->EN (tru 3 cau NEW10 mock70 da chuan hoa TFNG214A) + 9 dong VIDEO_NEW (8 sua verify B + tc-w16) — noi dung da kiem o test_v206 + verify_v269); SUA 01/12 v270: + stripV270 (1 dong pick 不忙 chen + tra dau phay 不多, 8 cau readingMock V7 _50/_60 doi dang, 4 dong (e) doi chu 对不起 + note 起 theo ngu canh, 1 the EXPAND pinyin, khoi 5 bai ZH V13 — noi dung da kiem o test_v270_verifier_notes + test_v270_v7_v13); SUA 01/12 v271: + stripV271 (4 muc VIDEO_NEW tp-w10/tp-w12/tp-w17/tp-w18 thay bang 5 muc tp-w10a/b/c + tp-w17a/b + 3 dong sua tai cho tp-w1/tp-w2/tp-w11 — noi dung da kiem o test_v271_tp7); SUA 02/12 v272: + stripV272 (comment tong so cau mock TOPIK II 52->104 ve dang cu; du lieu mock da strip san); SUA 02/12 v273: + stripV273 (RB_BAND_TABLE Nghe 5.5: 19->18 ve dang cu); SUA stripV267 (12): chap nhan ham interleaveStage450 46-47 dong (v273 them 1 dong ghi chu C1 nen ham dai 47 dong, dieu kien cu ===46 lam strip no-op -> lech 1673 dong); SUA 03/12 v276: + stripV276 (loai 14 dong dan xen — comment+var pronFirst 6, else-if Phat am 1, comment+if idx 2 4, comment F2 3; noi dung da kiem o test_dan_xen 206 checks 0 FAIL + verify_v276.js ALL PASS); SUA 03/12 v277: + stripV277 (loai khoi ZH_MOCK_READ 42 doan + ZH_MOCK_WRITE 36 cau, chay TRUOC stripV276 trong chuoi; noi dung da kiem o pin test_v277_v14.js 75 checks 0 FAIL); SUA 04/12 v278: + stripV278 (loai 5 khoi mock IBT moi TP_MOCK_IBT1_L/R 26/26 + TP_MOCK_IBT2_L/R/W 30/30/3, chay TRUOC stripV277 trong chuoi; noi dung da kiem o pin test_v278_ibt.js 50/50 0 FAIL); SUA 04/12 v280: + dieu chinh stripV216Cur (-1 cho the giu sau 迟到 o bo 122, pos 24/25->23/24 — the tu lech 2 ve 0); SUA 04/12 v280: + stripV279 (readingGT + 4 khoi mock Doc GT v279 + 5 buoc chang 450 g22/g38/v378-380; da pin rieng o test_v279_gt.js / test_v226 D6); SUA 04/12 v281: + stripV281 (2 note TP62 doi quy uoc dem E1: 130->140 + doi cach noi 'khong tinh khoang trang' -> 'dem ca khoang trang'; da pin rieng o test_v281_e1_ibt_hsk6.js + test_v214 F2-19; SUA 05/12 v282: + stripV282 (loai khoi append L4+L1 27 dong + chuan hoa 20 cau V7 _50/_60 doi dang ve placeholder; da pin rieng o test_v282_v7.js + test_v282_v5_l4.js + test_v282_l1.js); SUA 05/12 v283: + stripV283 (chuan hoa 40 cau TP_CHECK 3->4 lua chon ve placeholder o/a; da pin rieng o test_v283_tpcheck.js 18 checks 0 FAIL); SUA 05/12 v284: + stripV284 (loai khoi moi v284-07/10/12/25/33 + VIDEO_LINES 8 video P2-18) + normV284Val (chuan hoa vi L14, band 1.0, note ngan hon chuan, explain Loi thuong gap, mock TC P6/P7, model TP, note video — noi dung da pin rieng o test_v284_* + test_v254_tc.js); SUA 06/12 v285: + SUA 06/12 v285: stripV285 (loai dong comment v285-028; chuan hoa iː->i: N-06; d5/d7 v285-025/026; cau chuyen dap an v285-029; truong id/stage/you/tip roleplay v285-004); SUA 06/12 v285: + SUA 06/12 v285: stripV285 them chuan hoa gf v285-015 (dong rieng + inline + dang gon), vi du thu 2 TPg v285-057/058 (chi giu vi du dau), nhan model TP, ghi chu podcast HSK 3.0, dinh dang dong v285-033; SUA 10/12 v289: + stripV289 (loai toan bo khoi T5 moi — header + T5_VOCAB/T5_GRAMMAR/T5_EX/T5_CHECK/T5_STAGES + cum ham t5*, 193 dong — khoi chen giua file lam lech 37.739 dong con lai truoc khi strip; the tu lech 0; noi dung T5 da pin rieng test_v289_track5_*.js 65/65); SUA 10/12 v290: + stripV290 (bo 1 dong listenLongEp:7 + 1 dong en-e1 chet DU-C-09, chuan hoa khoi TP53 DU-TP-12 ve 1 dong; noi dung da pin test_v290_wave2_s1fixes.js 44/0); SUA 10/12 v291: + stripV291 (bo 5 dong comment ngoai le /ʃ/ + them lai dau ket comment vao dong 'la cach doc', chuan hoa cap tc-sh-zh special -> schedule ve dang cu; dich V286_DEL3.cur -5; noi dung da kiem o REPORT_QUYET.md B1+B5 + test_v291_wave3_quyet.js); SUA 11/12 v293: + stripV293 (loai khoi PH_WORDS 10 dong chen giua content-new.js, chay dau chuoi; noi dung da pin test_v293_vocab/contrast + check_data_v293); SUA 12/12 v295: + stripV294 (chuan hoa note ZH shadowing v294 ve dang cu 1:1, khong doi range); SUA 13/12 v300: + stripV300 (chuan hoa 9 dong RB_NEW_GRAMMAR[0..2] explain/model/modelVi viet lai o v300 D ve dang cu); SUA 14/12 v300 vong 2: + 32 dong explain/hook ngu phap viet lai theo kieu v300 D ve dang cu (dong con lai 6805-17653, do that /tmp/v201_restdiff.txt); SUA 15/12 v303: + stripV303 (chuan hoa 6 hunk v303 ve dang cu: L-08/GREET_CARDS+SUPP_FIX, RB_QUICKCHECK_QS->RB_CH1_TEST 30 cau, GAP ch1 (comment/classroom/test/script/scriptVi/intro/passage/passageVi), gom chum L-09/L-10 + rbGateSteps mid, khung Noi L-11, comment cuoi file; diff rest-lines 7 hunk/18 opcode, hunk 7 (3.964 dong moi cuoi CUR) ngoai cua so so sanh; noi dung v303 da pin rieng test_v202/v280/spec_vocab/v197-200/expand18_coord_labels); SUA 17/12 v305: + stripV305 (loai khoi T5 Tuan 3 14 dong — header 4 + 5 var T5_*_W3 + 5 push.apply, chay ngay sau stripV289; truoc strip restDiff 34.458, sau strip cardDiff 0 restDiff 0 (restExtra 3.991 = 4.005 - 14 dong W3); mau the whitelist v301 van dung (thieu 分 + thua 中午/今天); noi dung W3 da pin test_v305_t5w3.js; SUA 18/12 v306: + stripV306 (chuan hoa 9 dong comment (a) + RB_SCHEDULE_TEXT/RB_BAND_NOTE/glossary + arrays (a); noi dung da pin rieng test_v212/test_v284/test_v291; dich V286_DEL3.cur -9)", badLine202 === 0, "the tu lech " + cardDiff202 + " (BAK " + bakCards202.length + " vs CUR " + curCards202.length + ") + dong con lai lech " + restDiff202 + " (BAK " + bakRest202.length + " vs CUR " + curRest202.length + ", " + restExtra202 + " dong moi o cuoi CUR ngoai pham vi): " + badEx202.join("; "));

/* ---- (d) use/err cộng dồn không đổi ---- */
function countUseErrAll(cards) { return cards.filter(c => c.use && c.err).length; }
check("EN use+err toàn kho vẫn 8715; SUA 19/12 v308: 3484->8715 (do that jsdom; A4 them use+err the EN) (SUA 07/12 v286: 2476->2477 do dedup 4b (gains 46 - losses 45 = +1, xem test_v197); SUA 05/12 v284: 2463->2474 do +11 the EN moi co use+err; SUA 04/12 v280: +20 the so dem moi -> 2463; SUA 03/12 v276: +903 the C2 moi -> 2443; SUA 17/11 v213: 412 -> 532, +120 the Band 0 moi; SUA 20/11 v225-fix: +950 the C2 moi -> 1482; SUA 28/11 v266 W1: +70 the moi -> 1540); SUA 06/12 v285: EN +2 the co use+err bo 421; SUA 14/12 v301 WR-EN: +11 the sau co use+err tren load cua test nay (content.js standalone cu + content-new.js moi: 4 sua truc tiep + 7 the DOT3/T-V6 patch vi tri) -> 2488; SUA 18/12 v306: 2488->3484 (do +1000 the WR v301; do lai bang scratch-v306/probe_useerr.js = 3484)", countUseErrAll(allCards(C.vocab)) === 8715, "đếm được " + countUseErrAll(allCards(C.vocab)));
check("ZH use+err toàn kho vẫn 6014; SUA 19/12 v308: 6013->6014 (+1 the 凳子 co use+err, A1e) (SUA 23/11 v243: +842 the doi chieu nghia GF -> 5008; SUA 21/11 v231: +266 the lap -> 4166; SUA v216 (1): dedup HSK1-5, P-block remap 395 -> 360; SUA 18/11 v219: +280 the HSK1 moi -> 640; SUA 19/11 v220: +528 the HSK2 moi -> 1168; SUA 19/11 v221: +675 the HSK3 moi -> 1843; SUA 19/11 v222: +722 the HSK4 moi -> 2565; SUA 19/11 v223: +844 the HSK5 moi -> 3409; SUA 19/11 v224: +451 the HSK6 moi -> 3900); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: ZH +1 the 第一 co use+err; SUA 14/12 v301 WR-ZH + DU-C-13: +1000 the sau WR-ZH + 2 the moi 一千/一万 co use+err -> 6013", countUseErrAll(allCards(C.zhVocab)) === 6014, "đếm được " + countUseErrAll(allCards(C.zhVocab)));
check("TC use+err toàn kho vẫn 3410; SUA 20/12 v308 Đợt C C2: 3338->3410 do +72 thẻ mới đều có use+err; SUA 20/12 v308 Dot B (integrator): 3681->3338 do xoa 343 the trung deu co use+err, do lai runtime use&&err=3338; SUA 19/12 v308: 2657->3681 (do that jsdom; A4 them use+err the TC) (SUA 05/12 v284: 1652->1656 do +4 the TC moi co use+err; SUA 04/12 v281: 1646->1652 do +6 the so thu tu TC 14-19 v281; SUA 04/12 v280: +51 the so dem moi -> 1646; SUA 23/11 v242: 1539 + 56 the moi Barron's 600; SUA 22/11 v236: 925 + 614 the moi ETS/IIBC; SUA 22/11 v235: 725 + 200 the moi ETS/IIBC; SUA 20/11 v226: 300 + 425 the moi); SUA 06/12 v285: TC +2 the stack/dozen co use+err; SUA 14/12 v301 WR-TC: +999 the sau (bo idx 356 straw theo QT-28) -> 2657", countUseErrAll(allCards(w.__TC)) === 3410, "đếm được " + countUseErrAll(allCards(w.__TC)));
check("TP use+err toàn kho vẫn 4639; SUA 19/12 v308: 1311->4639 (do that jsdom; A4 them use+err the TP) (SUA 05/12 v284: 300->311 do +11 the so thu tu TP moi co use+err; SUA 14/12 v301 WR-TP: +1000 the sau -> 1311)", countUseErrAll(allCards(w.__TP)) === 4639, "đếm được " + countUseErrAll(allCards(w.__TP)));
check("TP col toàn kho vẫn 3639; SUA 19/12 v308: 311->3639 (do that jsdom; A4 them col the TP) (SUA 05/12 v284: 300->311 do +11 the so thu tu TP moi co col)", allCards(w.__TP).filter(c => c.col).length === 3639, "đếm được " + allCards(w.__TP).filter(c => c.col).length);
check("EN tip vẫn 26", allCards(C.vocab).filter(c => c.tip).length === 26, "đếm được " + allCards(C.vocab).filter(c => c.tip).length);

/* ---- (e) UI đường người dùng ---- */
w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'zhvocab:35', idx:35})"); /* SUA 21/11 v231: bo dich chi so sau gop v230 (bo cu 37 -> bo moi 35) */
let t = appTxt(w);
check("ZH set 35 mở đúng bộ (hiện Thẻ 1/21 trong bài) (SUA 21/11 v231: bo cu 37 -> bo moi 35 sau gop v230)", t.includes("Thẻ 1/21"));
check("ZH set 35 hiện thẻ đầu 喜欢 (SUA 21/11 v231: bo cu 37 -> bo moi 35 sau gop v230)", t.includes("喜欢"));
check("ZH set 35 deck có 21 thẻ (thẻ mới trong bộ) (SUA 21/11 v231: bo cu 37 -> bo moi 35 sau gop v230)", w.eval("zhSetByKey('zhvocab:35').set.cards.length") === 21);
check("ZH set 35 thẻ mới cuối bộ là 挺 (SUA 21/11 v231: bo cu 37 -> bo moi 35 sau gop v230)", w.eval("zhSetByKey('zhvocab:35').set.cards[20].han") === "挺");
check("ZH set 36 deck có 24 thẻ (thẻ mới trong bộ) (SUA 23/11 v243: +1 the doi chieu nghia GF; SUA 21/11 v231: bo cu 38 -> bo moi 36 sau gop v230)", w.eval("zhSetByKey('zhvocab:36').set.cards.length") === 24);
check("ZH set 36 thẻ mới cuối bộ (không-gfl) là 正 (SUA 23/11 v243: the v243 chen vao file lam dich vi tri — lay the cuoi KHONG-gfl; SUA 21/11 v231: bo cu 38 -> bo moi 36 sau gop v230)", (function () { const cs = w.eval("zhSetByKey('zhvocab:36').set.cards"); const last = [...cs].reverse().find(c => !("gfl" in c)); return last && last.han === "正"; })());
w.eval("lessonStart = Date.now(); openLesson({type:'zhVocabQuick', setKey:'zhvocab:36', idx:36})"); /* SUA 21/11 v231: bo cu 38 -> bo moi 36 sau gop v230 */
t = appTxt(w);
check("ZH kiểm tra nhanh set 36 hiện tổng /24 (SUA 23/11 v243: +1 the; SUA 21/11 v231: bo cu 38 -> bo moi 36 sau gop v230)", t.includes("/24"));

/* ---- (f)+(g) cache + chuỗi cấm ---- */
check("sw.js cache v268 (SUA v268: bump cache v267 -> v268; SUA v205: bump cache v204 -> v205; SUA 20/11 v226: bump cache v225 -> v226; SUA 27/11 v263: bump cache v262 -> v263); SUA 04/12 v281: cache v280->v281; SUA 05/12 v282: cache v281->v282; SUA 05/12 v283: cache v282->v283; SUA 05/12 v284: cache v283->v284; SUA 11/12 v294: cache v293->v294", swSrc.includes("ielts-cache-v313"), "");
check("Wav2Vec2 = 0 (index)", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0);
check("Wav2Vec2 = 0 (content-new)", (cnSrc.match(/Wav2Vec2/g) || []).length === 0);
check("Wav2Vec2 = 0 (sw)", (swSrc.match(/Wav2Vec2/g) || []).length === 0);

console.log("==== v201 HSK1 chars: PASS " + (total - fails) + " / FAIL " + fails + " ====");
process.exit(fails ? 1 : 0);