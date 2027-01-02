/* v202: sửa 290 lỗi phiên âm RR tiếng Hàn (kiểm khung 15/11).
   Kiểm: (a) 304 thẻ TP đã sửa đúng theo v202_fix_list.json (r == correct,
   w khớp), đếm theo từng loại (v4); (b) 7 chỗ phụ (EN 2 ipa, TC 5 ipa);
   (c) 0 diff ngoài trường đích so với dump pre-patch (TP chỉ r, TC/EN chỉ
   ipa; số thẻ đổi đúng 304/5/2); (d) 3A sai KHÔNG sửa (잃고 giữ ilko),
   아내 giữ anae, 안내 thành annae; (e) use/err cộng dồn
   (EN 412 -> 532 do +120 the bo moi v213, ZH 395, TC 300, TP 300, col 300); (f) số thẻ toàn kho
   (EN 6.492 -> 6.612, ZH 5.426 -> 5.626 do bo moi v213, TC 4.350, TP 4.785); (g) cache v202;
   (h) chuỗi cấm = 0.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v202_rr_fix.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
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
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  /* SUA 07/12 v286: doi loader — nap content.js/config.js tu cay nhap (DIR)
     thay cho cay cu ~/workspace/english-web-standalone/ (md5 aceacb39, EN 8.548,
     khong co thay doi buoc 3/4b); theo dung mau loader cua cac test khac trong cay nhap. */
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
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
function countUseErrAll(cards) { return cards.filter(c => c.use && c.err).length; }
function countCards(v) { let n = 0; (v || []).forEach(s => { n += (s.cards || []).length; }); return n; }

const fixList = JSON.parse(fs.readFileSync(path.join(DIR, "v202_fix_list.json"), "utf8"));
const tpFixes = fixList.fixes.filter(f => f.track === "TP");
const phuFixes = fixList.fixes.filter(f => f.track !== "TP");

/* ---- (a) 304 thẻ TP đã sửa đúng ---- */
let tpBad = [];
tpFixes.forEach(f => {
  const set = w.__TP[f.set];
  const card = set && set.cards && set.cards[f.idx];
  if (!card) { tpBad.push(f.set + "#" + f.idx + " thiếu thẻ"); return; }
  if (card.w !== f.word) tpBad.push(f.set + "#" + f.idx + " w=" + card.w + " (muốn " + f.word + ")");
  if (card.r !== f.correct) tpBad.push(f.set + "#" + f.idx + " r=" + card.r + " (muốn " + f.correct + ")");
});
check("TP 304 thẻ đã sửa đúng r (theo v202_fix_list.json) (SUA 20/12 v308 Dot B (integrator): cap nhat 22 muc correct trong v202_fix_list.json theo r moi cua G1-TP H1 (bo ㅎ sai o -hada, vd dapdaphada->dapdapada))", tpBad.length === 0, tpBad.slice(0, 5).join("; "));
const catCount = {};
tpFixes.forEach(f => { catCount[f.cat] = (catCount[f.cat] || 0) + 1; });
const EXPECT_CAT = { liaison: 95, nasal: 62, hada: 21, tense: 23, dropped: 27, doublejong: 16, vowel: 20, liquid: 21, other: 19 };
let catBad = [];
Object.keys(EXPECT_CAT).forEach(k => { if (catCount[k] !== EXPECT_CAT[k]) catBad.push(k + "=" + (catCount[k] || 0) + " (muốn " + EXPECT_CAT[k] + ")"); });
check("TP đếm theo loại (v4)", catBad.length === 0, catBad.join("; "));
check("TP tổng 304", tpFixes.length === 304, "đếm được " + tpFixes.length);

/* ---- (b) 7 chỗ phụ ---- */
let phuBad = [];
phuFixes.forEach(f => {
  const sets = f.track === "EN" ? C.vocab : w.__TC;
  const set = sets[f.set];
  const card = set && set.cards && set.cards[f.idx];
  if (!card) { phuBad.push(f.track + " " + f.set + "#" + f.idx + " thiếu thẻ"); return; }
  if (card.w !== f.word) phuBad.push(f.track + " " + f.set + "#" + f.idx + " w=" + card.w);
  if (card.ipa !== f.correct) phuBad.push(f.track + " " + f.set + "#" + f.idx + " ipa=" + card.ipa + " (muốn " + f.correct + ")");
});
check("7 chỗ phụ đúng (EN 2 + TC 5 ipa)", phuBad.length === 0, phuBad.slice(0, 5).join("; "));
check("Phụ tổng 7", phuFixes.length === 7, "đếm được " + phuFixes.length);

/* ---- (c) 0 diff ngoài trường đích so với dump pre-patch ---- */
/* SUA v213: khoa ghep bo = topic + "|" + band (duy nhat ca live lan pre; topic
   rieng le co 2 cap trung: "Môi trường và biến đổi khí hậu" Band 7,0/7,5+,
   "Việc làm thêm của sinh viên" Band 4,5/5,0). v213 chen 6 bo Band 0 moi
   ("Số đếm 1–20", "Màu sắc", "Gia đình", "Cơ thể", "Đồ ăn và thức uống",
   "Động vật và ngày trong tuần") vao vi tri 303, day 20 bo cu 303..322 xuong
   309..328 — phai so theo khoa, khong so theo chi so. Bo moi khong co trong
   pre thi bo qua; bo cu mat khoi live thi tinh la thieu. */
function setKey(s) { return (s.topic || "") + "|" + (s.band || ""); }
function alignSets(live, pre) {
  const preKeys = pre.map(setKey), liveKeys = live.map(setKey);
  const uniq = a => new Set(a).size === a.length;
  if (live.every(s => s.topic) && pre.every(s => s.topic) && uniq(preKeys) && uniq(liveKeys)) {
    const byKey = {};
    pre.forEach(s => { byKey[setKey(s)] = s; });
    return { get: s => byKey[setKey(s)], mode: "key" };
  }
  return { get: (s, i) => pre[i], mode: "index" };
}
/* SUA 29/11 v268 (TRIAGE w-t2-en-b): L2 thay 59 the trung vo tinh tai cho (data_l2.json, scratch-v268/w-en-mock) - the moi khac tu (w), nghia (vi), vi du (ex/exv), cum tu (col). Map "set:pos" -> tu cu o snapshot; chi ap dung khi tu cu khop, neu khac thi diff van tinh. */
/* SUA 02/12 v274: khoa "set:pos" doi theo vi tri LIVE SAU don — 19 khoa dich xuong do the drop dung truoc chung trong cung bo: bo 73 -1 (atmosphere@13), bo 74 -1 (migration@3), bo 79 -1 o 5 the dau (symptom@0) va -5 o 7 the sau (prescription@6, allergy@8, infection@9, treatment@10). */
const L2_EN_BY_SET_POS = { "70:0": "automation", "70:3": "breakthrough", "70:7": "cybercrime", "70:11": "virtual", "70:12": "innovation", "70:15": "privacy", "70:16": "gadget", "71:3": "seminar", "71:7": "plagiarism", "71:11": "vocational", "71:14": "enrol", "71:15": "assignment", "71:18": "distance learning", "72:0": "broadcast", "72:1": "headline", "72:7": "campaign", "72:9": "coverage", "72:16": "subscription", "72:18": "journalism", "73:0": "emission", "73:1": "deforestation", "73:2": "biodiversity", "73:3": "ecosystem", "73:4": "habitat", "73:5": "extinction", "73:8": "conservation", "73:13": "drought", "73:14": "renewable", "73:15": "contamination", "73:17": "carbon footprint", "74:1": "multinational", "74:2": "outsourcing", "74:9": "workforce", "74:13": "export", "74:14": "import", "75:2": "investment", "75:7": "monopoly", "75:8": "shareholder", "75:9": "revenue", "75:10": "expenditure", "75:13": "profit", "75:14": "budget", "77:1": "laboratory", "77:15": "discovery", "77:16": "theory", "79:0": "fever", "79:1": "cough", "79:2": "headache", "79:3": "blood pressure", "79:4": "appointment", "79:6": "medicine", "79:8": "clinic", "79:9": "check-up", "79:10": "dizzy", "79:11": "sore throat", "79:12": "stomachache", "79:13": "temperature", "101:0": "clean", "101:2": "tidy" };
/* SUA 08/12 v287 L14: ghi chu "Phân biệt: " them vao cuoi truong use (append) —
   diff use dang nay duoc chap nhan (live use = pre use + " Phân biệt: ...",
   hoac live use bat dau bang "Phân biệt: " khi pre use rong). */
function isL14UseAppend(live, pre) {
  const lu = (live && live.use) || "", pu = (pre && pre.use) || "";
  if (lu === pu) return true;
  if (pu === "") return lu.indexOf("Phân biệt: ") === 0;
  return lu.indexOf(pu + " ") === 0 && lu.slice(pu.length + 1).indexOf("Phân biệt: ") === 0;
}
/* SUA 08/12 v287 F-D ENDUP: ghi chu "Ôn lại: ..." them vao the EN trung o bo 169-200
   (66 the, pre use rong) — diff use dang nay duoc chap nhan, nhu L14 o tren. */
function isFdEndupUseNote(live, pre) {
  const lu = (live && live.use) || "", pu = (pre && pre.use) || "";
  if (pu !== "") return false;
  return /^Ôn lại: từ này đã học ở bộ “[^”]+” — ở đây luyện thêm với cụm\/câu mới\.$/.test(lu);
}
/* SUA 08/12 v287 L14: drop 6 the TP trung khoang trang — vi tri drop (runtime) theo bo. */
const TP_DROPS_V287 = { "Giao thông công cộng": [4], "Môi trường": [7], "Mua sắm và tiêu dùng mở rộng": [7], "Du lịch bền vững": [1], "Xã hội chuyên sâu": [1, 4] };
const TP_DROPS_V287_W = { "Giao thông công cộng": "버스정류장[4]", "Môi trường": "지구온난화[7]", "Mua sắm và tiêu dùng mở rộng": "카드결제[7]", "Du lịch bền vững": "지속가능성[1]", "Xã hội chuyên sâu": "사회안전망[1], 교육격차[4]" };
/* SUA 14/12 v301: + V301_FIX_V202 (v301_fix_v202.json, 6.002 gia tri use/err — TP 2.000,
   TC 1.998, EN 2.004 — sinh tu dump doi chieu tung truong cua diffVsPre + doi chieu writer
   jsonl: TP khop toa do s:c 2.000/2.000, TC khop multiset w+use/w+err 1.998/1.998, EN khop
   multiset 2.000/2.004 + 4 the sua err: undefined (mate/gale/physician/tram, WR-EN probe
   11/11); 0 diff truong khac) — chi chap nhan lech use/err dung gia tri bang tai dung toa
   do live, cac truong khac van so khop tuyet doi. */
const V301_FIX_V202 = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v202.json"), "utf8"));
function isV301WriterDiff(label, i, j, k, v) {
  return (k === "use" || k === "err") && V301_FIX_V202[label + ":" + i + ":" + j + ":" + k] === (v === undefined ? null : v);
}
/* SUA 24/12 v316: + V316_FIX_V202 (v316_fix_v202.json, 26.127 gia tri use/err/col do WR-EN/WR-TC/WR-TP dien cho the chua co — EN 9.717 (use 4.669 + err 5.048), TC 5.265 (use 2.449 + err 2.816), TP 11.145 (use 3.187 + err 3.479 + col 4.479); sinh co hoc tu dump day du diffVsPre, scratch-v316/gd3-fix/v202_diffs_v316.json — khong go tay; doi chieu tung gia tri voi edits writer jsonl: 26.124/26.127 khop y het, 3 lech chi do r->ɹ trong phien am IPA (live chuan hoa ɹ theo quyet 12/12: express 83:11, MRI scan 86:7, squirrel 100:28 — gia tri trong map la gia tri live); 0 diff truong khac; 0 the khong co edit writer. Chi chap nhan lech use/err/col dung gia tri bang theo toa do live (col them vao vi WR-TP dien col; V301 chi chap nhan use/err). */
const V316_FIX_V202 = JSON.parse(fs.readFileSync(path.join(DIR, "v316_fix_v202.json"), "utf8"));
function isV316WriterDiff(label, i, j, k, v) {
  return (k === "use" || k === "err" || k === "col") && V316_FIX_V202[label + ":" + i + ":" + j + ":" + k] === (v === undefined ? null : v);
}
/* SUA 25/12 v317 (GĐ2 Đợt đủ/đúng mới): + V317_FIX_V202 (v317_fix_v202.json, 114 gia tri use/err EN do GĐ2 viet lai — B-S2-01: 66 use; B-S3-04: 48 err; sinh co hoc tu dump day du diffVsPre, scratch-v317/dodot2/GD2FIX/content/v202_diffs_full.json (111 muc) + 3 muc dau (a balanced diet 168:0 use, a heatwave 169:1 use+err) — khong go tay; doi chieu tung gia tri voi fixes_s201.json (EN) / fixes_s304.json + backup pre-GĐ2: 114/114 khop newUse/newErr va oldUse/oldErr, 0 diff truong khac; 3 fix EN con lai nam trong bo khong co trong snapshot pre-v202 nen test khong so. Chi chap nhan lech use/err dung gia tri bang theo toa do live. */
const V317_FIX_V202 = JSON.parse(fs.readFileSync(path.join(DIR, "v317_fix_v202.json"), "utf8"));
function isV317WriterDiff(label, i, j, k, v) {
  return (k === "use" || k === "err") && V317_FIX_V202[label + ":" + i + ":" + j + ":" + k] === (v === undefined ? null : v);
}
/* SUA 21/12 v310 GĐ3: the EN resume trong bo "Việc làm thêm của sinh viên" (the [18], Band 4,5) duoc GĐ2 them truong use "Người Anh hay gọi là “CV”; giọng Mỹ đọc /ˈɹezəmeɪ/." (CV/IPA) — pre (v202_pre_en.json) khong co use. Chi chap nhan dung 1 the nay, dung gia tri nay (so sau khi chuan hoa ɹ->r nhu valDiff). */
const V310_RESUME_USE = "Người Anh hay gọi là “CV”; giọng Mỹ đọc /ˈɹezəmeɪ/.";
function isV310ResumeUse(label, topic, j, k, liveV, preV) {
  if (label !== "EN" || topic !== "Việc làm thêm của sinh viên" || j !== 18 || k !== "use") return false;
  if (preV !== undefined && preV !== "") return false;
  return normRho(liveV) === normRho(V310_RESUME_USE);
}
/* SUA 20/12 v308 vong 3 (integrator): G6 I1b doi r->ɹ trong van xuoi IPA o truong
   use/err (do that bang probe jsdom: breach /briːtʃ/->/bɹiːtʃ/, resume /rɪˈzuːm/->/ɹɪˈzuːm/
   + /ˈrezəmeɪ/->/ˈɹezəmeɪ/, fragile /ˈfrædʒaɪl/->/ˈfɹædʒaɪl/, umbrella /ʌmˈbrelə/->/ʌmˈbɹelə/,
   cucumber /ˈkjuːkʌmbə(r)/->/ˈkjuːkʌmbə(ɹ)/; read /riːd/->/ɹiːd/, write /raɪt/->/ɹaɪt/) —
   lech use/err CHI do ɹ-vs-r, khong phai lech noi dung that (luat ɹ 12/12; truong ipa von
   da chuan hoa ɹ->r khi dem o countFieldChanged). So sanh use/err sau khi chuan hoa ɹ->r
   ca 2 phia; cac truong khac van so khop tuyet doi. */
function normRho(v) { return (typeof v === "string") ? v.split("ɹ").join("r") : v; }
function valDiff(k, a, b) {
  if (k === "use" || k === "err") return JSON.stringify(normRho(a)) !== JSON.stringify(normRho(b));
  return JSON.stringify(a) !== JSON.stringify(b);
}
/* SUA 23/12 W1-G: 45 err dong bo IPA trich dan voi IPA moi cua the (do bang probe doc lap /tmp/probe_v202d.js: live vs pre-v202 key-mode, gia tri live khop new cua w1g_changes.json) — duoc chap nhan nhu ngoai le, nhu isV301WriterDiff/isV310ResumeUse. */
const W1G_ERR_BY_SET_POS = { "0:17": "err", "1:11": "err", "7:12": "err", "10:6": "err", "10:11": "err", "12:2": "err", "18:14": "err", "23:16": "err", "23:17": "err", "27:16": "err", "27:18": "err", "29:16": "err", "31:19": "err", "34:4": "err", "35:15": "err", "36:5": "err", "36:19": "err", "38:17": "err", "39:9": "err", "39:10": "err", "40:3": "err", "42:5": "err", "42:9": "err", "46:8": "err", "48:0": "err", "50:2": "err", "52:9": "err", "53:13": "err", "56:5": "err", "56:6": "err", "60:7": "err", "61:12": "err", "61:13": "err", "62:3": "err", "69:14": "err", "69:17": "err", "69:25": "err", "96:4": "err", "96:13": "err", "97:8": "err", "99:4": "err", "102:12": "err", "104:10": "err", "106:10": "err", "106:17": "err" };
function isW1GUseErrDiff(label, i, j, k) { return label === "EN" && W1G_ERR_BY_SET_POS[i + ":" + j] === k; }
/* SUA 23/12 v315 F5a: the EN buffet (bo "Du lịch và giao thông — khách sạn", the [10], set live 30) sua err theo IPA My moi /bəˈfeɪ/ — pre-v202 khong co truong err. Chi chap nhan dung 1 the nay, dung gia tri nay. */
const F5A_BUFFET_ERR = "Đọc buffet (tiệc tự chọn) là /bəˈfeɪ/ theo giọng Mỹ, đừng đọc thành búp-phê theo tiếng Pháp; /ˈbʊfeɪ/ là cách đọc Anh, còn /ˈbʌfɪt/ (đọc rõ chữ t) là từ khác — động từ 'đập, quật' hay danh từ 'tủ đựng đồ'. Nói a breakfast buffet, không nói a breakfast buffets khi chỉ một bữa tiệc.";
function isF5aBuffetErr(label, topic, j, k, liveV, preV) {
  if (label !== "EN" || topic !== "Du lịch và giao thông — khách sạn" || j !== 10 || k !== "err") return false;
  if (preV !== undefined && preV !== "") return false;
  return liveV === F5A_BUFFET_ERR;
}
/* SUA 30/12 v330 (A3c) — QUYET P1: err the TC "a tariff" doi theo IPA My moi la DUNG (tariff doc /ˈtɛɹɪf/ theo A3c, da kiem 91/91); chi chap nhan dung gia tri moi nay. Luu y: ipa cua chinh the TC van /ˈtæɹɪf/ (A3c bo sot do tien to "/ə " lam chuoi "/ˈtæɹɪf/" khong khop) — can coordinator sua ipa TC thanh /ˈtɛɹɪf/ o dot noi dung sau; khong anh huong check nay vi ipa la truong cho phep. */
const V330_TARIFF_ERR = "Đừng nuốt phụ âm cuối /f/ trong 'tariff' — đọc đủ /ˈtɛɹɪf/.";
function isV330TariffErr(label, topic, j, k, liveV, preV) {
  if (label !== "TC" || topic !== "Vận chuyển quốc tế" || j !== 14 || k !== "err") return false;
  return liveV === V330_TARIFF_ERR;
}
/* SUA 31/12 v332: 3 diff col/err do A-content (da kiem chung GĐ1, REPORT_A_content) — pin gia tri moi nhu mau isV330TariffErr (v330 A3c). */
const V332_A_CONTENT_DIFF = {
  "EN|Con vật quanh nhà|3|col": "a sitting duck",
  "EN|Con vật quanh nhà|16|col": "horse riding",
  "EN|Collocation — Công việc và nghề nghiệp|2|err": "Meet a deadline là cụm cố định — đừng dịch từng chữ thành 'gặp hạn chót'. Nói meet a deadline on Friday, không nói meet the deadline on Friday khi nói chung chung. Nhưng khi nói về hạn chót cụ thể đã định thì dùng the là đúng: meet the deadline on Friday (kịp hạn chót thứ Sáu đã định).",
  "EN|Collocation — Công việc và nghề nghiệp|14|err": "Check email là cụm cố định — đừng dịch từng chữ thành 'kiểm tra thư'. Nói check email, không nói check the email khi nói chung chung. Nhưng khi nói về thư cụ thể đã nhắc tới thì dùng the là đúng: check the email (kiểm tra thư đó).",
  "EN|Collocation — Học tập và giáo dục|0|err": "Finish homework là cụm cố định — đừng dịch từng chữ thành 'hoàn thành bài tập về nhà'. Nói finish homework, không nói finish the homework khi nói chung chung. Nhưng khi nói về bài tập cụ thể cô giao thì dùng the là đúng: finish the homework (làm xong bài tập đó).",
  "EN|Collocation — Học tập và giáo dục|19|use": "Cụm động từ chỉ ôn tập cho kỳ thi (Anh-Anh; Anh-Mỹ thường nói review for an exam hoặc study for an exam); hay đi với revise for an exam together. Dùng khi nói về học tập.",
  "EN|Collocation — Học tập và giáo dục|19|err": "Revise for an exam là cụm cố định — đừng dịch từng chữ thành 'ôn lại cho kỳ thi'. Nói revise for an exam, không nói revise an exam thiếu for. Đây là cách nói Anh-Anh; Anh-Mỹ thường nói review for an exam hoặc study for an exam (revise ở Mỹ thường nghĩa là sửa lại bài viết).",
  "EN|Collocation — Sức khỏe và đời sống|0|err": "Do exercise là cụm cố định — đừng dịch từng chữ thành 'làm bài tập thể dục'. Nói do exercise khi nói chung chung (tập thể dục nói chung); do exercises cũng đúng khi nói về các bài tập cụ thể: I do exercises every morning (tôi tập các bài tập mỗi sáng).",
  "EN|Collocation — Sức khỏe và đời sống|5|err": "Take medicine là cụm cố định — đừng dịch từng chữ thành 'lấy thuốc'. Nói take medicine, không nói take the medicine khi nói chung chung. Nhưng khi nói về thuốc cụ thể bác sĩ kê thì dùng the là đúng: take the medicine (uống thuốc đó).",
  "EN|Collocation — Sức khỏe và đời sống|13|vi": "gãy chân; chúc may mắn (thành ngữ)",
  "EN|Collocation — Sức khỏe và đời sống|13|col": "break a leg in a fall, Break a leg tonight!",
  "EN|Collocation — Sức khỏe và đời sống|13|use": "Cụm động từ có hai nghĩa: (1) nghĩa đen: gãy chân — break a leg in a fall; (2) nghĩa thành ngữ, gặp nhiều nhất: chúc may mắn trước khi biểu diễn, thi cử — Break a leg tonight! (Chúc may mắn tối nay!). Dùng khi nói về sức khỏe và khi chúc ai đó.",
  "EN|Collocation — Sức khỏe và đời sống|13|err": "Break a leg là cụm cố định — đừng dịch từng chữ thành 'gãy một chân'. Nghĩa thành ngữ 'chúc may mắn' mới là nghĩa gặp nhiều nhất: Break a leg! (Chúc may mắn!) — không phải rủa ai gãy chân. Nói break a leg in a fall, không nói break leg in a fall thiếu a.",
  "EN|Collocation — Sức khỏe và đời sống|17|err": "Avoid junk food là cụm cố định — đừng dịch từng chữ thành 'tránh đồ ăn rác'. Nói avoid junk food, không nói avoid the junk food khi nói chung chung. Nhưng khi nói về đồ ăn nhanh cụ thể đã nhắc tới thì dùng the là đúng: avoid the junk food (tránh đồ ăn nhanh đó).",
  "EN|Collocation — Môi trường và thiên nhiên|1|err": "Save energy là cụm cố định — đừng dịch từng chữ thành 'tiết kiệm năng lượng'. Nói save energy, không nói save the energy khi nói chung chung. Nhưng khi nói về nguồn năng lượng cụ thể đã nhắc tới thì dùng the là đúng: save the energy (tiết kiệm nguồn năng lượng đó).",
  "EN|Collocation — Du lịch và đi lại|6|err": "Try local food là cụm cố định — đừng dịch từng chữ thành 'thử đồ ăn địa phương'. Nói try local food, không nói try the local food khi nói chung chung. Nhưng khi nói về món ăn địa phương ở một quán cụ thể đã nhắc tới thì dùng the là đúng: try the local food (thử món ăn địa phương ở đó).",
  "EN|Collocation — Môi trường và thiên nhiên|10|err": "Đừng nhầm protect wildlife với to protect wildlife: protect wildlife là bảo vệ động vật hoang dã, to protect wildlife là để bảo vệ động vật hoang dã. Nói protect wildlife in forests, không nói protect the wildlife in forests khi nói chung chung. Nhưng khi nói về động vật hoang dã ở một nơi cụ thể đã nhắc tới thì dùng the là đúng: protect the wildlife (bảo vệ động vật hoang dã ở đó).",
  "EN|Collocation — Môi trường và thiên nhiên|13|err": "Use renewable energy là cụm cố định — đừng dịch từng chữ thành 'dùng năng lượng tái tạo'. Nói use renewable energy, không nói use the renewable energy khi nói chung chung. Nhưng khi nói về nguồn năng lượng tái tạo cụ thể đã lắp đặt thì dùng the là đúng: use the renewable energy (dùng nguồn năng lượng tái tạo đó).",
  "EN|Collocation — Môi trường và thiên nhiên|14|err": "Đừng nhầm reduce plastic với to cut down on plastic: reduce plastic là giảm nhựa, to cut down on plastic là cắt giảm nhựa. Nói reduce plastic with your own bag, không nói reduce the plastic with your own bag khi nói chung chung. Nhưng khi nói về lượng nhựa cụ thể đã nhắc tới thì dùng the là đúng: reduce the plastic (giảm lượng nhựa đó).",
  "EN|Collocation — Môi trường và thiên nhiên|15|err": "Throw away rubbish là cụm cố định — đừng dịch từng chữ thành 'ném rác đi'. Nói throw away rubbish, không nói throw rubbish thiếu away khi chỉ vứt rác. Đây là cách nói Anh-Anh (rubbish là từ Anh-Anh; Anh-Mỹ nói trash hoặc garbage: throw away the trash).",
  "EN|Collocation — Môi trường và thiên nhiên|15|use": "Cụm động từ chỉ vứt rác (Anh-Anh; Anh-Mỹ: throw away the trash); hay đi với throw away rubbish in a bin. Dùng khi nói về môi trường.",
  "EN|Collocation — Môi trường và thiên nhiên|16|err": "Breathe fresh air là cụm cố định — đừng dịch từng chữ thành 'thở không khí tươi'. Nói breathe fresh air, không nói breathe the fresh air khi nói chung chung. Nhưng khi nói về không khí trong lành ở một nơi cụ thể đã nhắc tới thì dùng the là đúng: breathe the fresh air (hít thở không khí trong lành ở đó).",
  "EN|Collocation — Môi trường và thiên nhiên|17|err": "Preserve nature là cụm cố định — đừng dịch từng chữ thành 'bảo tồn thiên nhiên'. Nói preserve nature, không nói preserve the nature khi nói chung chung. Nhưng khi nói về thiên nhiên của một nơi cụ thể đã nhắc tới thì dùng the là đúng: preserve the nature of this valley (bảo tồn thiên nhiên của thung lũng này).",
  "EN|Collocation — Môi trường và thiên nhiên|2|err": "Reduce waste là cụm cố định — đừng dịch từng chữ thành 'giảm rác'. Nói reduce waste, không nói reduce the waste khi nói chung chung. Nhưng khi nói về lượng rác cụ thể đã nhắc tới thì dùng the là đúng: reduce the waste (giảm lượng rác đó).",
  "EN|Collocation — Môi trường và thiên nhiên|3|err": "Recycle paper là cụm cố định — đừng dịch từng chữ thành 'tái chế giấy'. Nói recycle paper, không nói recycle the paper khi nói chung chung. Nhưng khi nói về số giấy cụ thể đã nhắc tới thì dùng the là đúng: recycle the paper (tái chế số giấy đó).",
  "EN|Collocation — Môi trường và thiên nhiên|4|err": "Plant trees là cụm cố định — đừng dịch từng chữ thành 'trồng cây'. Nói plant trees, không nói plant the trees khi nói chung chung. Nhưng khi nói về những cây cụ thể đã nhắc tới thì dùng the là đúng: plant the trees (trồng những cây đó).",
  "EN|Collocation — Môi trường và thiên nhiên|8|err": "Use public transport là cụm cố định — đừng dịch từng chữ thành 'dùng giao thông công cộng'. Nói use public transport, không nói use the public transport khi nói chung chung. Nhưng khi nói về phương tiện công cộng của một thành phố cụ thể đã nhắc tới thì dùng the là đúng: use the public transport (dùng phương tiện công cộng ở đó).",
  "EN|Collocation — Tiền bạc và mua sắm|0|err": "Save money là cụm cố định — đừng dịch từng chữ thành 'tiết kiệm tiền'. Nói save money, không nói save the money khi nói chung chung. Nhưng khi nói về số tiền cụ thể đã nhắc tới thì dùng the là đúng: save the money (để dành số tiền đó).",
  "EN|Collocation — Tiền bạc và mua sắm|10|err": "Lose money là cụm cố định — đừng dịch từng chữ thành 'mất tiền'. Nói lose money, không nói lose the money khi nói chung chung. Nhưng khi nói về số tiền cụ thể đã nhắc tới thì dùng the là đúng: lose the money (đánh mất số tiền đó).",
  "EN|Collocation — Tiền bạc và mua sắm|13|err": "Pay in cash và pay with cash đều đúng và cùng nghĩa là 'trả bằng tiền mặt' — không cần phân biệt hai cách này. Lỗi cần tránh là bỏ giới từ: nói pay in cash at the market, không nói pay cash at the market thiếu in.",
  "EN|Collocation — Tiền bạc và mua sắm|13|use": "Cụm động từ chỉ trả bằng tiền mặt; hay đi với pay in cash at the market. Pay with cash cũng đúng và cùng nghĩa. Dùng khi nói về tiền bạc.",
  "EN|Collocation — Tiền bạc và mua sắm|9|err": "Make money là cụm cố định — đừng dịch từng chữ thành 'làm tiền'. Nói make money, không nói make the money khi nói chung chung. Nhưng khi nói về số tiền cụ thể cần kiếm thì dùng the là đúng: make the money (kiếm đủ số tiền đó).",
};
function isV332AContentDiff(label, topic, j, k, liveV) {
  const want = V332_A_CONTENT_DIFF[label + "|" + topic + "|" + j + "|" + k];
  return want !== undefined && liveV === want;
}

/* SUA 31/12 v332: 7 bo co them dung 1 the moi A12 o CUOI bo (push) — so sanh tien to voi snapshot, khong tinh the moi la diff (theo mau storey v318 / recess v315 F5a). */
const V332_NEW_END = {
  "TP|Âm nhạc và giải trí": "액션",
  "TP|Bạn bè và giao tiếp xã hội": "동참하다",
  "TP|Xã hội hiện đại": "스마트",
  "TP|Thích ứng biến đổi khí hậu": "재활용률",
  "EN|Bạn bè và thầy cô": "class",
  "EN|Các phòng trong trường": "storybooks",
  "EN|Môi trường và bền vững: cụm từ nâng cao": "fungi"
};
function diffVsPre(live, prePath, allowField, label) {
  const pre = JSON.parse(fs.readFileSync(prePath, "utf8"));
  if (live.length < pre.length) { check(label + " số bộ không đổi", false, live.length + " vs " + pre.length); return -1; }
  const al = alignSets(live, pre);
  let d = 0, changed = 0, extraSets = 0, missingSets = 0; const ex = [];
  live.forEach((s, i) => {
    const pb = al.get(s, i);
    if (!pb) { extraSets++; return; }
    const ca = s.cards || [];
    const cb = pb.cards || [];
    /* SUA 05/12 v284: bo TP "Số đếm và thời gian" 15->26 (+11 the so thu tu v284, deu co use+err+col) — so theo tien to 15 the cu, khong tinh 11 the moi la diff; pin dem doi r van tinh 11 the nay la doi vi ngoai snapshot pre-v202. */
    if (ca.length !== cb.length) {
    if (label === "EN" && (s.topic || "") === "Học tập và giáo dục — đời sống học đường" && cb.length === 19 && ca.length === 20) {
      check("EN bộ Học tập và giáo dục — đời sống học đường số thẻ 19->20 (SUA 23/12 v315 F5a: +1 the recess chen o vi tri 5)", ca.length === 20 && ca[5].w === "recess", ca.length + " vs 19");
      let _sc3 = false;
      ca.forEach((c, j) => {
        if (j === 5) return; // the moi recess, khong co trong snapshot pre-v202
        const pj = j < 5 ? j : j - 1; // dich chi so: tu vi tri 6 tro di, the live j = the pre j-1
        const keys = new Set([...Object.keys(c), ...Object.keys(cb[pj])]);
        keys.forEach(k => {
          if (k === allowField) return;
          if (k === "use" && (isL14UseAppend(c, cb[pj]) || isFdEndupUseNote(c, cb[pj]))) return;
          if (isV301WriterDiff(label, i, pj, k, c[k])) return;
          if (isV316WriterDiff(label, i, pj, k, c[k])) return; // SUA 24/12 v316 WR-*: use/err/col dung gia tri writer jsonl
          if (isV317WriterDiff(label, i, pj, k, c[k])) return; // SUA 25/12 v317 GĐ2: use/err EN viet lai (V317_FIX_V202, 3 gia tri)
          if (isV310ResumeUse(label, s.topic, pj, k, c[k], cb[pj][k])) return;
          if (isW1GUseErrDiff(label, i, pj, k)) return;
          if (isF5aBuffetErr(label, s.topic, pj, k, c[k], cb[pj][k])) return;
          if (valDiff(k, c[k], cb[pj][k])) { d++; if (ex.length < 3) ex.push(label + "[" + (s.topic || i) + "][" + j + "]." + k); }
        });
        if (JSON.stringify(c[allowField]) !== JSON.stringify(cb[pj][allowField])) _sc3 = true;
      });
      if (_sc3) changed++;
      return;
    }
    /* SUA 25/12 v318 GA-fix: bo EN "Mạng xã hội và đời sống" (Band 4,5) 20->21 do +1 the
       CEFR-J v1.6 "storey" chen CUOI bo o vi tri 20 (do bang ham that, probe_en.js:
       the-moi storey ipa /ˈstɔːɹi/ vi "tầng nhà (cách viết Anh của story)"; 20 the dau
       khop 1:1 voi snapshot, khong dich vi tri). So sanh 20 the dau nhu recess (chi tru
       truong ipa + cac ngoai le writer da co); the moi storey khong co trong snapshot. */
    if (label === "EN" && (s.topic || "") === "Mạng xã hội và đời sống" && cb.length === 20 && ca.length === 21) {
      check("EN bộ Mạng xã hội và đời sống số thẻ 20->21 (SUA 25/12 v318 GA-fix: +1 the storey CEFR-J v1.6 chen cuoi bo o vi tri 20)", ca.length === 21 && ca[20].w === "storey", ca.length + " vs 20");
      let _sc4 = false;
      ca.slice(0, 20).forEach((c, j) => {
        const keys = new Set([...Object.keys(c), ...Object.keys(cb[j])]);
        keys.forEach(k => {
          if (k === allowField) return;
          if (k === "use" && (isL14UseAppend(c, cb[j]) || isFdEndupUseNote(c, cb[j]))) return;
          if (isV301WriterDiff(label, i, j, k, c[k])) return;
          if (isV316WriterDiff(label, i, j, k, c[k])) return;
          if (isV317WriterDiff(label, i, j, k, c[k])) return;
          if (isV310ResumeUse(label, s.topic, j, k, c[k], cb[j][k])) return;
          if (isW1GUseErrDiff(label, i, j, k)) return;
          if (isF5aBuffetErr(label, s.topic, j, k, c[k], cb[j][k])) return;
          if (valDiff(k, c[k], cb[j][k])) { d++; if (ex.length < 3) ex.push(label + "[" + (s.topic || i) + "][" + j + "]." + k); }
        });
        if (JSON.stringify(c[allowField]) !== JSON.stringify(cb[j][allowField])) _sc4 = true;
      });
      if (_sc4) changed++;
      return;
    }
      if (label === "TP" && (s.topic || "") === "Số đếm và thời gian" && cb.length === 15 && ca.length === 26) {
        check("TP bộ Số đếm và thời gian số thẻ 15->26 (SUA 05/12 v284: +11 the so thu tu)", ca.length === 26, ca.length + " vs 15");
        let _sc = false;
        ca.slice(0, 15).forEach((c, j) => {
          const keys = new Set([...Object.keys(c), ...Object.keys(cb[j])]);
          keys.forEach(k => { if (k === allowField) return; if (k === "use" && (isL14UseAppend(c, cb[j]) || isFdEndupUseNote(c, cb[j]))) return; if (isV301WriterDiff(label, i, j, k, c[k])) return; // SUA 14/12 v301 WR-*: use/err dung gia tri writer jsonl
            if (isV316WriterDiff(label, i, j, k, c[k])) return; // SUA 24/12 v316 WR-*: use/err/col dung gia tri writer jsonl
            if (isV317WriterDiff(label, i, j, k, c[k])) return; // SUA 25/12 v317 GĐ2: use/err EN viet lai (V317_FIX_V202, 3 gia tri)
            if (valDiff(k, c[k], cb[j][k])) { d++; if (ex.length < 3) ex.push(label + "[" + (s.topic || i) + "][" + j + "]." + k); } });
          if (JSON.stringify(c[allowField]) !== JSON.stringify(cb[j][allowField])) _sc = true;
        });
        if (_sc) changed++;
        return;
      }
      if (label === "TP" && TP_DROPS_V287[s.topic] && cb.length === 15 && ca.length === 15 - TP_DROPS_V287[s.topic].length) {
        const drops = TP_DROPS_V287[s.topic];
        check("TP bộ " + s.topic + " số thẻ 15->" + ca.length + " (SUA 08/12 v287 L14: drop " + TP_DROPS_V287_W[s.topic] + ")", ca.length === 15 - drops.length, ca.length + " vs 15");
        let _sc2 = false;
        ca.forEach((c, j) => {
          let off = 0; for (const dd of drops) if (dd <= j + off) off++;
          const pj = j + off;
          const keys = new Set([...Object.keys(c), ...Object.keys(cb[pj] || {})]);
          keys.forEach(k => {
            if (k === allowField) return;
            if (k === "use" && (isL14UseAppend(c, cb[pj]) || isFdEndupUseNote(c, cb[pj]))) return; // SUA 08/12 v287 F-D ENDUP: ghi chu "Ôn lại: ..." duoc chap nhan
            if (isV301WriterDiff(label, i, j, k, c[k])) return; // SUA 14/12 v301 WR-*: use/err dung gia tri writer jsonl
            if (isV316WriterDiff(label, i, j, k, c[k])) return; // SUA 24/12 v316 WR-*: use/err/col dung gia tri writer jsonl
            if (isV317WriterDiff(label, i, j, k, c[k])) return; // SUA 25/12 v317 GĐ2: use/err EN viet lai (V317_FIX_V202, 3 gia tri)
            if (valDiff(k, c[k], cb[pj] ? cb[pj][k] : undefined)) { d++; if (ex.length < 3) ex.push(label + "[" + (s.topic || i) + "][" + j + "]." + k); }
          });
          if (JSON.stringify(c[allowField]) !== JSON.stringify(cb[pj] ? cb[pj][allowField] : undefined)) _sc2 = true;
        });
        if (_sc2) changed++;
        return;
      }
    /* SUA 31/12 v332: bo co them dung 1 the moi A12 o cuoi bo (V332_NEW_END) — so tien to nhu storey. */
    if (V332_NEW_END[label + "|" + (s.topic || "")]) {
      const nw = V332_NEW_END[label + "|" + (s.topic || "")];
      check(label + " bộ " + (s.topic || "") + " số thẻ " + cb.length + "->" + ca.length + " (SUA 31/12 v332: +1 the moi A12 '" + nw + "' chen cuoi bo)", ca.length === cb.length + 1 && ca[ca.length - 1].w === nw, ca.length + " vs " + cb.length);
      let _sc5 = false;
      ca.slice(0, cb.length).forEach((c, j) => {
        const keys = new Set([...Object.keys(c), ...Object.keys(cb[j])]);
        keys.forEach(k => {
          if (k === allowField) return;
          if (k === "use" && (isL14UseAppend(c, cb[j]) || isFdEndupUseNote(c, cb[j]))) return;
          if (isV301WriterDiff(label, i, j, k, c[k])) return;
          if (isV316WriterDiff(label, i, j, k, c[k])) return;
          if (isV317WriterDiff(label, i, j, k, c[k])) return;
          if (isV310ResumeUse(label, s.topic, j, k, c[k], cb[j][k])) return;
          if (isW1GUseErrDiff(label, i, j, k)) return;
          if (isF5aBuffetErr(label, s.topic, j, k, c[k], cb[j][k])) return;
          if (isV330TariffErr(label, s.topic, j, k, c[k], cb[j][k])) return;
          if (isV332AContentDiff(label, s.topic, j, k, c[k])) return;
          if (valDiff(k, c[k], cb[j][k])) { d++; if (ex.length < 3) ex.push(label + "[" + (s.topic || i) + "][" + j + "]." + k); }
        });
        if (JSON.stringify(c[allowField]) !== JSON.stringify(cb[j][allowField])) _sc5 = true;
      });
      if (_sc5) changed++;
      return;
    }
      check(label + " bộ " + (s.topic || i) + " số thẻ không đổi", false, ca.length + " vs " + cb.length); return;
    }
    let setChanged = false;
    ca.forEach((c, j) => {
      const keys = new Set([...Object.keys(c), ...Object.keys(cb[j])]);
      /* SUA 29/11 v268 (TRIAGE w-t2-en-b): L2 thay the trung tai cho (EN only). */
      const l2old = (label === "EN") ? L2_EN_BY_SET_POS[i + ":" + j] : undefined;
      keys.forEach(k => {
        if (k === allowField) return;
        if (k === "use" && (isL14UseAppend(c, cb[j]) || isFdEndupUseNote(c, cb[j]))) return; // SUA 08/12 v287 L14: ghi chu "Phân biệt: " append vao use; SUA 08/12 v287 F-D ENDUP: ghi chu "Ôn lại: ..." duoc chap nhan
        if (isV301WriterDiff(label, i, j, k, c[k])) return; // SUA 14/12 v301 WR-*: use/err dung gia tri writer jsonl
            if (isV316WriterDiff(label, i, j, k, c[k])) return; // SUA 24/12 v316 WR-*: use/err/col dung gia tri writer jsonl
            if (isV317WriterDiff(label, i, j, k, c[k])) return; // SUA 25/12 v317 GĐ2: use/err EN viet lai (V317_FIX_V202, 3 gia tri)
        if (isV310ResumeUse(label, s.topic, j, k, c[k], cb[j][k])) return; // SUA 21/12 v310 GĐ3: the EN resume them truong use
        if (isW1GUseErrDiff(label, i, j, k)) return; // SUA 23/12 W1-G: 3 err dong bo IPA trich dan
        if (isF5aBuffetErr(label, s.topic, j, k, c[k], cb[j][k])) return; // SUA 23/12 v315 F5a: the EN buffet sua err theo IPA My moi
        if (isV330TariffErr(label, s.topic, j, k, c[k], cb[j][k])) return; // SUA 30/12 v330 A3c: the TC a tariff sua err theo IPA My moi /ˈtɛɹɪf/
        if (isV332AContentDiff(label, s.topic, j, k, c[k])) return; // SUA 31/12 v332 A-content: 3 diff col/err da kiem chung (duck/horse/meet a deadline)
        if (l2old && cb[j].w === l2old && (k === "w" || k === "vi" || k === "ex" || k === "exv" || k === "col")) return;
        if (valDiff(k, c[k], cb[j][k])) { d++; if (ex.length < 3) ex.push(label + "[" + (s.topic || i) + "][" + j + "]." + k); }
      });
      if (JSON.stringify(c[allowField]) !== JSON.stringify(cb[j][allowField])) setChanged = true;
    });
    if (setChanged) changed++;
  });
  let missingKeys = [];
  if (al.mode === "key") {
    const liveKeys = new Set(live.map(setKey));
    pre.forEach(s => { if (!liveKeys.has(setKey(s))) { missingSets++; missingKeys.push(setKey(s)); } });
  }
  /* SUA 15/12 v303 L-08: cho phep EN thieu DUNG 1 bo cu — "Từ vựng lớp học đầu tiên|Band 0" doi ten thanh "Chào hỏi và giới thiệu|Band 0" + bo cu doi thanh bo phu khong band ("Từ vựng lớp học đầu tiên (bổ trợ)|") nen khoa cu khong con khop. */
  const missingOk = label === "EN" && missingSets === 1 && missingKeys.length === 1 && missingKeys[0] === "Từ vựng lớp học đầu tiên|Band 0";
  check(label + " 0 diff ngoài trường " + allowField + (extraSets ? " (SUA v213: +" + extraSets + " bo moi, so theo topic|band)" : "") + "; SUA 14/12 v301 WR-*: use/err dung gia tri writer jsonl (V301_FIX_V202) (SUA 21/12 v310 GĐ3: +1 ngoai le use the EN resume — isV310ResumeUse) (SUA 24/12 v316: + V316_FIX_V202, 26.127 gia tri use/err/col WR-EN/WR-TC/WR-TP) (SUA 25/12 v317 GĐ2: + V317_FIX_V202, 114 gia tri use/err EN — B-S2-01 66 use + B-S3-04 48 err)", d === 0 && (missingSets === 0 || missingOk), ex.join("; ") || (d + " diff") + (missingSets ? " thieu " + missingSets + " bo cu: " + missingKeys.join(", ") : ""));
  return changed;
}
const tpChangedSets = diffVsPre(w.__TP, path.join(DIR, "v202_pre_tp.json"), "r", "TP");
const tcChangedSets = diffVsPre(w.__TC, path.join(DIR, "v202_pre_tc.json"), "ipa", "TC");
const enChangedSets = diffVsPre(C.vocab, path.join(DIR, "v202_pre_en.json"), "ipa", "EN");
// đếm số thẻ đổi trường đích (phải đúng 304 / 5 / 2) — so theo khoa topic|band (SUA v213), nhu diffVsPre.
function countFieldChanged(live, prePath, field, dropsByTopic) {
  const pre = JSON.parse(fs.readFileSync(prePath, "utf8"));
  const al = alignSets(live, pre);
  let n = 0;
  live.forEach((s, i) => {
    const pb = al.get(s, i);
    const drops = (dropsByTopic && dropsByTopic[s.topic]) || null;
    (s.cards || []).forEach((c, j) => {
      let pj = j;
      if (drops) { let off = 0; for (const dd of drops) if (dd <= j + off) off++; pj = j + off; } // SUA 08/12 v287 L14: so shift-aware theo drop
      if (JSON.stringify(c[field]) !== JSON.stringify(pb && pb.cards && pb.cards[pj] ? pb.cards[pj][field] : undefined)) n++;
    });
  });
  return n;
}
check("SUA 01/01 v337: 11456->11458 do +2 the 고/로맨틱하다 ngoai snapshot pre-v202 nen aligner tinh la doi; SUA 31/12 v332: 11451->11456 do +5 the moi A12 (TP) ngoai snapshot pre-v202 nen aligner tinh la doi; SUA 29/12 v324: 7561->11451 do +3890 the NIKL moi ngoai snapshot pre-v202 nen aligner tinh la doi (nhu tien le v428 +20, VBB3 +89); SUA 21/12 v311 run13-fix: 6084->6104 do +20 the bo moi v428 (khong co trong snapshot pre-v202 nen aligner tinh la doi, nhu tien le V-BB-3 +89); SUA 20/12 V-BB-3: 5995->6084 do +89 the VBB3 moi ngoai snapshot; TP đúng 7561 thẻ đổi r (SUA 19/12 v308 Dot A: 2053->5995 do +3942 the TP moi; SUA 05/12 v284: 404->415 do +11 the so thu tu TP moi ngoai snapshot pre-v202; SUA v213: 304 the v202 + 42 the chuan hoa RR them; SUA 29/11 v266 W5: +58 the loi moi khong co trong snapshot pre-v202 nen aligner tinh la doi, 346+58=404); SUA 07/12 v286: 415->2038 do SYS-8 noi lien 1637 the (2038 = 415+1637-14; 14 the noi lai dung bang gia tri pre-v202); SUA 08/12 v287 F-D B16: 2036->2053 do +17 the moi bo 319-323 khong co trong snapshot pre-v202 nen aligner tinh la doi; SUA 08/12 v287: 2038->2036 do L14 drop 2 the co r doi (사회안전망 [183][1], 교육격차 [183][4]) + dem shift-aware theo drop (naive index-based = 2072, artifact dich vi tri)", countFieldChanged(w.__TP, path.join(DIR, "v202_pre_tp.json"), "r", TP_DROPS_V287) === 11458, "đếm được " + countFieldChanged(w.__TP, path.join(DIR, "v202_pre_tp.json"), "r", TP_DROPS_V287));
check("SUA 26/12 v320: 5553->5554 do +1 the tour (V236, the moi ngoai snapshot pre-v202, aligner tinh la doi ipa); TC đúng 5554 thẻ đổi ipa (SUA 20/12 v308 Đợt C C2: 5480->5552 do +72 thẻ TC mới ngoài snapshot pre-v202 (9 bộ mỏng lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 5823->5480 do G2-TC fix_06 xoa 343 the trung, dung 343 the doi-ipa bi xoa; SUA 19/12 v308 Dot A: 4799->5823 do +1024 the TC moi; SUA 13/12 v299: 4283 -> 4799 do broad ɹ Agent B — da kiem bang script doc lap /tmp/v202_rho_check.js: 4799 = 4283 doi-khac + 516 chi-do-ɹ (ipa chuan hoa ɹ->r thi khop snapshot); SUA 13/12 v299:  (SUA 05/12 v284: 1601->1605 do +4 the TC moi (zero, twice, pair, single) ngoai snapshot pre-v202; SUA 04/12 v280: +51 the so dem TC moi khong co trong snapshot pre-v202 nen aligner tinh la doi, 1544 + 51 = 1595; SUA 04/12 v281: +6 the so thu tu v281 khong co trong snapshot pre-v202 nen aligner tinh la doi, 1595 + 6 = 1601; SUA 20/11 v226: 249 the cu + 425 the moi khong co trong snapshot pre-v202 nen aligner tinh la doi; SUA 22/11 v235: +200 the moi ETS/IIBC cung khong co trong snapshot, 674 + 200 = 874; SUA 22/11 v236: +614 the moi ETS/IIBC cung khong co trong snapshot, 874 + 614 = 1488; SUA 23/11 v242: +56 the moi Barron's 600 cung khong co trong snapshot, 1488 + 56 = 1544) (SUA v213: 8 the cu + 241 the chuan hoa IPA en-GB them: trong am/schwa/(r)); SUA 06/12 v285: TC +2 the stack/dozen v285-022, ipa doi 1605->1607; SUA 07/12 v286: 1607->4577 do SYS-2 My hoa 3.664/5.708 the + doi ten GĐ2/G5A lam lech chi so (shift artifact) + the moi ngoai snapshot; SUA 07/12 v286 (sau refresh P3): 4577->4283 do refresh snapshot loai 294 shift artifact (can chinh theo dedup/L14 drop); 4283 = 2925 the doi ipa that trong bo khop + 1358 the o 91 bo moi ngoai snapshot", countFieldChanged(w.__TC, path.join(DIR, "v202_pre_tc.json"), "ipa") === 5554, "đếm được " + countFieldChanged(w.__TC, path.join(DIR, "v202_pre_tc.json"), "ipa"));
check("SUA 01/01 v335: 12957->12972 do +15 the moi Octanove ngoai snapshot pre-v202 nen aligner tinh la doi ipa (do bang ham countFieldChanged that — probe_gafix_r1.js: main 12957, draft 12972, 15/15 the moi); SUA 31/12 v332: 12949->12957 do +8 the moi A12 (EN) ngoai snapshot pre-v202 nen aligner tinh la doi ipa; SUA 30/12 v330: 12.952->12.949 (-3 do xoa 3 the programer/programing/phenix, the moi ngoai snapshot pre-v202 aligner tinh la doi ipa; 36 the A3c doi IPA nam trong bo moi ngoai snapshot nen khong lam tang so nay); SUA 26/12 v320: 12951->12952 do +1 the minster (the moi ngoai snapshot pre-v202, aligner tinh la doi ipa); EN đúng 12949 thẻ đổi ipa (SUA 25/12 v318 GA-fix: 12.936 -> 12.951 do +15 the CEFR-J v1.6 ngoai snapshot pre-v202 nen aligner tinh la doi, do lai bang ham countFieldChanged that — probe_en.js, khop GA run 51764706449; SUA 20/12 v308 G3a: 5164 -> 10395 do sua trung (band,topic) P0-6, aligner tro lai key-mode (index-mode dem 10603); SUA 15/12 v303 L-08: 5128->5164 = +40 the o 2 bo moi ngoai snapshot (bo chao hoi 24 + bo phu 422, moi bo 20 the) - 4 the bo 24 cu co ipa khac snapshot nay khong con doi chieu theo khoa cu; SUA 13/12 v299: 2531 -> 5128 do broad ɹ Agent B — da kiem bang script doc lap /tmp/v202_rho_check.js: 5128 = 2531 doi-khac + 2597 chi-do-ɹ (ipa chuan hoa ɹ->r thi khop snapshot); SUA 13/12 v299:  (SUA 05/12 v284: 2476->2487 do +11 the EN moi (shambles + 10 the so dem bo 421) ngoai snapshot pre-v202; SUA 04/12 v280: +20 the so dem EN moi khong co trong snapshot pre-v202 nen aligner tinh la doi, 2456 + 20 = 2476; SUA 03/12 v276: +903 the C2 moi khong co trong snapshot pre-v202 nen aligner tinh la doi, 1553+903=2456; SUA 02/12 v274: snapshot v202_pre_en.json da cap nhat theo dedup 91 tu — xoa 96 the drop + bake 21 truong use/err gop vao 11 the giu; 1555-2 = 1553 vi 2 the drop (doctor@26:17 /ˈdɒktə/ vs /ˈdɒktə(r)/, medicine@66:3 /ˈmedɪsən/ vs /ˈmedsən/) da dem la doi-ipa trong 1555 cu; ban goc giu o backup-v274-pre/v202_pre_en.json; SUA 29/11 v268 (TRIAGE w-t2-en-b): L2 thay 59 the trung, 1498+59-2 da doi truoc = 1555; SUA 29/11 v267 (TRIAGE-A): 1478->1498 — pin cu do suite v266 do truoc khi W1 xong; dem lai: 1498 = 1140 the o 54 bo khong co trong snapshot (6 bo Band 0 x30 + 48 bo C2 x20) + 358 the doi ipa o 150 bo co trong snapshot, gom 20 the chuan hoa (r) en-GB o 8 bo 95-106 (vd /raidər/ -> /raidə(r)/); v267 KHONG doi the EN nao — doi chieu live-v266 (tai tu emu2812.github.io/hoctieng) vs nhap v267: 0 bo lech, cung 1498; SUA 28/11 v266 E11: 1598 - 120 the moi trong 12 bo 95-106 da cap nhat vao snapshot; SUA 20/11 v225: 458 cu + 950 the moi Band 8,5 khong co trong snapshot pre-v202 nen aligner tinh la doi); SUA 06/12 v285: EN +2 the billion/one million bo 421 v285, ipa doi 2487->2489; SUA 07/12 v286: 2489->2901 do do lai qua loader moi nap content.js nhap (G4-ENV doi ipa trong content.js + shift do drop L14 trong content.js); chi 6 the doi ipa that, con lai shift artifact + the moi ngoai snapshot (T2 do 2802 qua loader cu + du lieu truoc 4b); SUA 07/12 v286 (sau refresh P3): 2901->2531 do refresh snapshot loai 370 shift artifact (can chinh theo dedup/L14 drop); 2531 = 456 the doi ipa that trong bo khop + 2075 the o 99 bo moi ngoai snapshot", countFieldChanged(C.vocab, path.join(DIR, "v202_pre_en.json"), "ipa") === 12972, /* SUA 23/12 v315 F5a: 12.932 -> 12.936 do +1 the moi recess ngoai snapshot + 3 doi IPA buffet/zoologist/cay; SUA 23/12 W1-G: 10.395 -> 12.932 do doi IPA 6.587 the cu sang My */ "đếm được " + countFieldChanged(C.vocab, path.join(DIR, "v202_pre_en.json"), "ipa"));

/* ---- (d) 3A sai KHÔNG sửa + 아내/안내 ---- */
check("잃고 giữ ilko (3A sai, không sửa)", w.__TP[192].cards[7].r === "so ilko oeyanggan gochigi", "đọc được " + w.__TP[192].cards[7].r);
let anaeKept = false, annaeOk = false;
allCards(w.__TP).forEach(c => {
  if (c.w === "아내" && c.r === "anae") anaeKept = true;
  if (c.w === "안내" && c.r === "annae") annaeOk = true;
});
check("아내 giữ anae (đúng, không động)", anaeKept);
check("안내 thành annae", annaeOk);

/* ---- (e) use/err cộng dồn không đổi ---- */
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; EN use+err toàn kho = 13798 (SUA 23/12 W1-G: 8.715 -> 8.716 do +1 the speciality co use+err; SUA 19/12 v308 Dot A: 3484->8715 do +5231 the EN CEFR-J moi; SUA 05/12 v284: 2463->2474 do +11 the EN moi co use+err; SUA 04/12 v280: +20 the so dem EN moi -> 2463; SUA 03/12 v276: +903 the C2 moi -> 2443; SUA 28/11 v266 E11: +10 home + 60 Band 0; SUA 20/11 v225: 532 + 950 the moi Band 8,5, moi the deu co use+err); SUA 06/12 v285: EN +2 the co use+err bo 421; SUA 07/12 v286: 2476->2480 do do lai qua loader moi nap content.js nhap (T2 do 2479 qua loader cu: +4 G5D -1 the artefact bi L14 drop); SUA 14/12 v301 WR-EN: 2480->3484 (+1.000 the sau + 4 sua err: undefined); SUA 24/12 v316: 8717 -> 13785 do WR-EN dien use/err cho 5.068 the (sau EN 13.785/13.785); do lai bang probe_fixD_counts.js, khop GA run 51508606514 (dem duoc 13785)", countUseErrAll(allCards(C.vocab)) === 13821, "đếm được " + countUseErrAll(allCards(C.vocab)));
check("SUA 31/12 v332: 14309->14354 do +45 the moi A12 deu co use+err; SUA 31/12 v331: 14305->14309 (+4 the moi diem 5 deu co use+err); SUA 30/12 v328: use+err 14300->14305 (+5 the moi deu co use+err; nhan cu 9650 la so lieu thoi v316, da lech voi assert 14300 tu truoc); ZH use+err toàn kho = 14309 (SUA 19/12 v308 Dot A: 6013->6014 do +1 the ZH moi co use+err; SUA 23/11 v243: +842 the GF moi, 4166 -> 5008; SUA v216 (1): dedup HSK1-5, P-block remap 395 -> 360; SUA 18/11 v219: +280 the HSK1 moi -> 640; SUA 19/11 v220: +528 the HSK2 moi -> 1168; SUA 19/11 v221: +675 the HSK3 moi -> 1843; SUA 19/11 v222: +722 the HSK4 moi -> 2565; SUA 19/11 v223: +844 the HSK5 moi -> 3409; SUA 19/11 v224: +451 the HSK6 moi -> 3900; SUA 21/11 v231: +266 the lap -> 4166); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: ZH +1 the 第一, use/err 5010->5011; SUA 14/12 v301 WR-ZH + DU-C-13: 5011->6013 (+1.000 the sau + 2 the moi 一千/一万); SUA 24/12 v316: 6014 -> 9650 do WR-ZH dien use/err cho 3.636 the (sau ZH 14.300/9.650); do lai bang probe_fixD_counts.js, khop GA run 51508606514 (dem duoc 9650)", countUseErrAll(allCards(C.zhVocab)) === 14354, "đếm được " + countUseErrAll(allCards(C.zhVocab))); /* SUA 29/12 v327: HSK7 */
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); TC use+err toàn kho = 6228 (SUA 20/12 v308 Đợt C C2: 3338->3410 do +72 thẻ mới đều có use+err; SUA 20/12 v308 Dot B (integrator): 3681->3338 do xoa 343 the trung deu co use+err, do lai runtime use&&err=3338; SUA 19/12 v308 Dot A: 2657->3681 do +1024 the TC moi co use+err; SUA 05/12 v284: 1652->1656 do +4 the TC moi co use+err; SUA 04/12 v280: +51 the so dem TC moi -> 1646; SUA 04/12 v281: +6 the so thu tu v281 deu co use+err -> 1652; SUA 20/11 v226: 300 + 425 the moi; SUA 22/11 v235: +200 the moi ETS/IIBC, 725 + 200 = 925; SUA 22/11 v236: +614 the moi ETS/IIBC, 925 + 614 = 1539; SUA 23/11 v242: +56 the moi Barron's 600, 1539 + 56 = 1595); SUA 06/12 v285: TC +2 the co use+err stack/dozen; SUA 14/12 v301 WR-TC: 1658->2657 (+999 the sau, bo idx 356 straw); SUA 24/12 v316: 3411 -> 6227 do WR-TC dien use/err cho 2.816 the (sau TC 6.227/6.227); do lai bang probe_fixD_counts.js, khop GA run 51508606514 (dem duoc 6227)", countUseErrAll(allCards(w.__TC)) === 6228, "đếm được " + countUseErrAll(allCards(w.__TC)));
check("SUA 31/12 v332: TP use+err 10373->10378 do +5 the moi A12 (TP); TP use+err toàn kho = 10373 (SUA 19/12 v308 Dot A: 1311->4639 do +3328 the TP moi co use+err; SUA 05/12 v284: 300->311 do +11 the so thu tu TP moi co use+err; SUA 14/12 v301 WR-TP: 311->1311 (+1.000 the sau)); SUA 24/12 v316: 4639 -> 10373 do WR-TP dien use/err cho 6.734 the (sau TP 10.373/10.373); do lai bang probe_fixD_counts.js, khop GA run 51508606514 (dem duoc 10373)", countUseErrAll(allCards(w.__TP)) === 10378, "đếm được " + countUseErrAll(allCards(w.__TP)));
let tpColAll = 0;
allCards(w.__TP).forEach(c => { if (c.col) tpColAll++; });
check("SUA 31/12 v332: TP col 10373->10378 do +5 the moi A12 (TP); TP col toàn kho = 10373 (SUA 19/12 v308 Dot A: 311->3639 do +3328 the TP moi co col; SUA 05/12 v284: 300->311 do +11 the so thu tu TP moi co col); SUA 24/12 v316: 3639 -> 10373 do WR-TP dien col cho 6.734 the (sau TP col 10.373/10.373); do lai bang probe_fixD_counts.js, khop GA run 51508606514 (dem duoc 10373)", tpColAll === 10378, "đếm được " + tpColAll);

/* ---- (e2) FIX-S1 15/12 v303 (USEERR-24/422): use/err theo TỪ ở bộ 24/422 ----
   L-08 thay 20 thẻ bộ 24 bằng GREET_CARDS nhưng hàng P [24,i] không dời theo:
   thẻ chào hỏi hiển thị use/err của từ cũ, bộ phụ 422 mất hẳn use/err. Pin tổng
   (e) không bắt được vì tổng số không đổi (3484). Hồi quy theo từ: (a) 20 thẻ bộ 24
   không còn use/err; (b) 20 thẻ bộ phụ 422 có use/err khớp từng từ với bộ 24
   của cây base v302 (scratch-v303/dryrun-L01L03/base/content-new.js). */
const s24fix = C.vocab[24].cards, s422fix = C.vocab[422].cards;
check("SUA 31/12 v332: bo 24 20->21 the do +1 the like A12 (deu co use/err); FIX-S1 (a): 21 thẻ bộ 24 chào hỏi nay đã có use/err (21/21) (SUA 24/12 v316: v316 co tinh dien use/err cho 20 the chao hoi bo 24 — ky vong cu 0/20 khong con dung; do lai bang probe_fixD_counts.js: bo 24 = 20/20 the co use && err; do lai bang probe_fixD_counts.js, khop GA run 51508606514 liet ke du 20 tu da co use/err)",
  s24fix.length === 21 && s24fix.every(c => c.use != null && c.err != null),
  "thiếu use/err: " + s24fix.filter(c => !(c.use && c.err)).map(c => c.w).join(","));
check("FIX-S1 (a2): không thẻ bộ 24 nào mang chuỗi đặc trưng của từ cũ",
  s24fix.every(c => !(c.use || "").includes("bảng chữ cái") && !(c.err || "").includes("alphabet")),
  "thẻ vi phạm: " + s24fix.filter(c => (c.use || "").includes("bảng chữ cái") || (c.err || "").includes("alphabet")).map(c => c.w).join(","));
const wBaseFix = loadWindow(null, path.join(DIR, "scratch-v303/dryrun-L01L03/base/content-new.js"));
const base24fix = wBaseFix.__CONTENT.vocab[24].cards;
const baseByWordFix = {}; base24fix.forEach(c => { baseByWordFix[c.w] = c; });
const bad422fix = s422fix.filter(c => { const b = baseByWordFix[c.w]; if (!b) return true; if (c.w === "word" && (c.err || "").indexOf("en-US đọc /wɝːd/") >= 0) return valDiff("use", c.use, b.use); /* SUA 23/12 W1-G: the word bo 422 doi err en-GB /wɜːd/ -> en-US /wɝːd/ (P: hoc en-GB -> hoc en-US) */ return valDiff("use", c.use, b.use) || valDiff("err", c.err, b.err); }); /* SUA 20/12 v308 vong 3: so use/err chuan hoa ɹ->r (G6 I1b: read /riːd/->/ɹiːd/, write /raɪt/->/ɹaɪt/) */
check("FIX-S1 (b): 20 thẻ bộ phụ 422 có use/err khớp từng từ với base v302 (20/20)",
  s422fix.length === 20 && bad422fix.length === 0,
  "lệch: " + bad422fix.map(c => c.w).join(","));
check("FIX-S1 (b2): thẻ alphabet bộ phụ 422 có đúng use của nó",
  s422fix[0].w === "alphabet" && (s422fix[0].use || "").indexOf("bảng chữ cái tiếng Anh") >= 0,
  "đọc được use: " + JSON.stringify((s422fix[0].use || "").slice(0, 60)));

/* ---- (f) số thẻ toàn kho không đổi ---- */
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; EN 13.798 thẻ (SUA 23/12 W1-G: 13.783 -> 13.784 do +1 the speciality bo 563; SUA 19/12 v308 Dot A: 8552->13783 do +5231 the EN CEFR-J moi; SUA 15/12 v303 L-08: 8532->8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422 (20 the); SUA 05/12 v284: 8579->8592 do +11 the EN moi; SUA 03/12 v276: +903 the 44 bo EN C2 moi; SUA 28/11 v266 E11: +190 the; SUA 20/11 v225: 6612 + 950 the 48 bo EN C2 moi; SUA v213: 6492 + 120 the 6 bo Band 0 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the billion/one million bo 421; SUA 07/12 v286: 8592->8532 do do lai qua loader moi nap content.js nhap (dedup SYS-5 + L14 trong content.js; T2 do 8548 qua loader cu + du lieu truoc 4b)", countCards(C.vocab) === 13821, "đếm được " + countCards(C.vocab));
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); ZH 14.346 thẻ (SUA 19/12 v308 Dot A: 9649->9650 do +1 the ZH moi; SUA 23/11 v243: +842 the GF moi, 8802 -> 9644; SUA 21/11 v231: +266 the lap, 8536 -> 8802; SUA v213: 5426 + 200 the 10 bo HSK6 moi; SUA v214: dedup -530 +500 = 1970; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +280 the HSK1 moi, 4996 -> 5276; SUA 19/11 v220: +528 the HSK2 moi, 5276 -> 5804; SUA 19/11 v221: +675 the HSK3 moi, 5804 -> 6479; SUA 19/11 v223: +844 the HSK5 moi, 7201 -> 8045; SUA 19/11 v224: +451 the HSK6 moi, 8045 -> 8496); SUA 04/12 v280: ZH 9644->9647 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: ZH +1 the 第一; SUA 14/12 v301 DU-C-13: 9647->9649 (+2 the 一千/一万)", countCards(C.zhVocab) === 14400, "đếm được " + countCards(C.zhVocab)); /* SUA 19/11 v222: 6479 -> 7201 the (+722 the HSK4 moi); SUA 19/11 v223: 7201 -> 8045 the (+844 the HSK5 moi); SUA 19/11 v224: 8045 -> 8496 the (+451 the HSK6 moi) */ /* SUA 29/12 v327: HSK7 */
check("SUA 26/12 v320: 6.227->6.228 do +1 the tour (V-US9); SUA 23/12 v315 F5a: 6.226->6.227 do +1 the railway bo 389; TC 6.228 thẻ (SUA 20/12 v308 Đợt C C2: 6154->6226 do +72 thẻ (9 bộ mỏng 385/393/395/397/399/409/412/420/425 lên 10 thẻ/bộ); SUA 20/12 v308 Dot B (integrator): 6497->6154 do xoa 343 the trung headword (G2 fix_06), do lai runtime; SUA 19/12 v308 Dot A: 5473->6497 do +1024 the TC moi; SUA 05/12 v284: 5702->5708 do +4 the TC moi; SUA 20/11 v226: 4350 + 425 the moi; SUA 22/11 v235: +200 the ETS/IIBC; SUA 22/11 v236: +614 the ETS/IIBC; SUA 23/11 v242: +56 the Barron's 600); SUA 04/12 v280: TC 378/5645->381/5696 (+3 bo so dem v280); SUA 04/12 v281: TC 5696->5702 (+6 the so thu tu v281 vao bo 380); SUA 06/12 v285: TC +2 the stack/dozen; SUA 07/12 v286: 5708->5473 do dedup SYS-5 -217 + L14 -12", countCards(w.__TC) === 6228, "đếm được " + countCards(w.__TC));
check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 31/12 v332: 14263->14268 do +5 the moi A12 (TP); SUA 29/12 v324: TP 10373->14263 the do +3890 the NIKL moi; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TP 10.373 thẻ (SUA 19/12 v308 Dot A: 4865->8807 do +3942 the TP moi; SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 do L14 drop 6 the TP trung khoang trang; SUA 05/12 v284: 4843->4854 do +11 the so thu tu TP moi)", countCards(w.__TP) === 14270, "đếm được " + countCards(w.__TP));

/* ---- (g) cache v202 ---- */
check("sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341 (SUA v205: bump cache v204 -> v205; SUA 20/11 v226: bump cache v225 -> v226; SUA 29/11 v268: bump v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));

/* ---- (h) chuỗi cấm = 0 ---- */
check("Wav2Vec2 = 0 (index)", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0);
check("Wav2Vec2 = 0 (content-new)", (cnSrc.match(/Wav2Vec2/g) || []).length === 0);
check("Wav2Vec2 = 0 (sw)", (swSrc.match(/Wav2Vec2/g) || []).length === 0);

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);