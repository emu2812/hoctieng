/* v245: TOEIC Speaking them dang Q10 "de xuat giai phap" vao TC_SPEAK_MOCK.
   SUA 28/11 v264: bo dang propose, them muc mo ta tranh Q4 (45/30) — format
   ETS hien hanh: 11 dang readaloud x2, describe x2 (Q3-4), answer x3,
   info x3 (Q8-10, dung chung 1 bang gio tau; info dau i=7 co infoSecs 45,
   Q10 i=9 co twice), question x1 (Q11 45/60).
   Kiem: (a) du 11 dang ETS, 2 muc describe, 0 propose, Q10 o vi tri so 10 dung
   thoi gian ETS (prep 3 / speak 30, twice); (b) norm Q10: listen = cau hoi,
   micRef = bai mau; (c) render that: bang gio tau, cau hoi doc 2 lan,
   bai mau, co nut mic, pha 3s -> 30s; (d) muc info doi so (muc 8 khong nhac,
   muc 9 nhac "Cau 8"); tong ket mo 2 muc mo ta, mic 9 muc; (e) the gioi thieu
   cap nhat danh sach 11 nhiem vu; (f) cache v264===1.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v245_tc_speak_q10.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const path = require("path");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = { open: () => { const r = { result: { objectStoreNames: [], transaction: () => ({ objectStore: () => ({ getAll: () => ({ result: [] }), put: () => ({}), delete: () => ({}) }) }) }, onsuccess: null, onupgradeneeded: null }; setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR { constructor() { this.state = "inactive"; } start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); } stop() { this.state = "inactive"; if (this.onstop) this.onstop(); } }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData() { return Promise.resolve({}); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" + cnSrc + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}

const w = loadWindow();
check("nap khong loi (nhap v245 TC speak Q10)", !w.__evalErr, w.__evalErr);
const TC = w.eval("TC_SPEAK_MOCK");
const KINDS = ["readaloud", "readaloud", "describe", "describe", "answer", "answer", "answer", "info", "info", "info", "question"];
const TIMES = [[45, 45], [45, 45], [45, 30], [45, 30], [3, 15], [3, 15], [3, 30], [3, 15], [3, 15], [3, 30], [45, 60]];

check("A1 TC_SPEAK_MOCK 11 muc, dung thu tu dang ETS", Array.isArray(TC) && TC.length === 11 &&
  TC.every((t, j) => t.kind === KINDS[j] && t.no === j + 1 && t.prep === TIMES[j][0] && t.speak === TIMES[j][1]),
  TC ? TC.map(t => t.kind + ":" + t.no + ":" + t.prep + "/" + t.speak).join(" ") : "thieu");
check("A2 2 muc describe, 0 muc propose (format ETS hien hanh v264)", TC &&
  TC.filter(t => t.kind === "describe").length === 2 && TC.filter(t => t.kind === "propose").length === 0);
const q10 = TC && TC[9];
check("A3 Q10 du truong: kind/task/infoEn/infoVi/en/vi/q/prep/speak/twice", !!q10 &&
  q10.kind === "info" && q10.task === "Trả lời theo thông tin cho sẵn" &&
  (q10.infoEn || "").length > 100 && (q10.infoVi || "").indexOf("Bảng giờ tàu") >= 0 &&
  (q10.en || "").indexOf("Train A") >= 0 && (q10.vi || "").indexOf("tàu A") >= 0 &&
  (q10.q || "").indexOf("Which train") >= 0 && q10.prep === 3 && q10.speak === 30 && q10.twice === true,
  q10 ? "kind=" + q10.kind + " task=" + q10.task + " infoEn=" + (q10.infoEn || "").length : "thieu Q10");
check("A4 Q10 dung thoi gian ETS: prep 3 / speak 30, twice", !!q10 && q10.prep === 3 && q10.speak === 30 && q10.twice === true);
check("A5 Q10 dung chung bang gio tau voi Q8-Q9 (cung infoEn/infoVi, co 7:00 + 120.000d)", !!q10 &&
  TC[7].infoEn === q10.infoEn && TC[8].infoEn === q10.infoEn && TC[7].infoVi === q10.infoVi &&
  q10.infoEn.indexOf("7:00") >= 0 && q10.infoEn.indexOf("120,000 dong") >= 0);
check("A6 bai mau Q10 nhat quan voi bang: en co Train A + 9:30, vi co tau A + 9 gio 30", !!q10 &&
  q10.en.indexOf("Train A") >= 0 && q10.en.indexOf("9:30") >= 0 &&
  q10.vi.indexOf("tàu A") >= 0 && q10.vi.indexOf("9 giờ 30") >= 0,
  q10 ? "en=" + q10.en + " | vi=" + q10.vi : "");
check("A7 Q8-Q10 cung task + info dau co infoSecs 45, Q10 twice, Q9 khong infoSecs", !!q10 &&
  TC[7].task === "Trả lời theo thông tin cho sẵn" && TC[8].task === TC[7].task && q10.task === TC[7].task &&
  TC[7].infoSecs === 45 && q10.twice === true && !TC[8].infoSecs);

/* Fake timer + render giong test_v217. */
let timers = {}, nextId = 1, tickErrs = [];
w.setInterval = (fn) => { const id = nextId++; timers[id] = fn; return id; };
w.clearInterval = (id) => { delete timers[id]; };
function tickAll(n) { for (let k = 0; k < n; k++) { Object.values(timers).forEach(fn => { try { fn(); } catch (e) { tickErrs.push(e.message); } }); } }
function html() { return w.document.getElementById("app").innerHTML; }
function renderTc(i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'tcSpeak', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderTcTpSpeakExam(document.getElementById('app'), l, 'tc'); })()`);
  return w.eval("window.__l");
}

check("B1 norm Q10: listen = cau hoi, micRef = bai mau, prep 3 / speak 30", (() => {
  const n = w.eval("tcTpSpeakExamNorm('tc', TC_SPEAK_MOCK[9], 9)");
  return n.listen === q10.q && n.micRef === q10.en && n.prep === 3 && n.speak === 30 && n.twice === true;
})());
check("B2 norm muc mo ta (idx 2) van khong mic; norm muc info (idx 7) co infoSecs 45", (() => {
  const d = w.eval("tcTpSpeakExamNorm('tc', TC_SPEAK_MOCK[2], 2)");
  const f = w.eval("tcTpSpeakExamNorm('tc', TC_SPEAK_MOCK[7], 7)");
  return d.micRef === "" && f.infoSecs === 45 && f.micRef !== "";
})());

check("C1 render Q10: bang gio tau + cau hoi doc 2 lan + cau hoi tau A", (() => {
  renderTc(9);
  const h = html();
  return h.includes("Bảng giờ tàu") && h.includes("được đọc 2 lần") &&
    h.includes("Which train should I take") && h.includes("Train A") &&
    !h.includes("Tranh (dạng chuyển thể");
})());
check("C2 render Q10: co nut mic doc to bai mau (micRef = en)", (() => {
  renderTc(9);
  return !!w.document.getElementById("speakExamRec");
})());
check("C3 render Q10: pha Chuan bi 3 giay -> het 3s sang pha Noi 30 giay -> mo nut", (() => {
  renderTc(9);
  if (w.eval("window.__l").speakPhase !== 0) return false;
  if (!w.document.getElementById("speakClock").textContent.includes("3 giây")) return false;
  tickAll(3);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  if (!w.document.getElementById("speakClock").textContent.includes("30 giây")) return false;
  tickAll(30);
  return w.eval("window.__l").speakDone === true && !w.document.getElementById("speakExamNext").disabled;
})(), "tickErrs=" + tickErrs.join(";"));
check("C4 render muc 8 (info dau): khong nhac 'da doc o Cau'; muc 9 nhac 'Cau 8'", (() => {
  renderTc(7);
  const h8 = html();
  renderTc(8);
  return h8.indexOf("đã đọc ở Câu") < 0 && html().includes("Thông tin chung này đã đọc ở Câu 8 (45 giây)");
})());
check("C5 tong ket: mo 2 muc mo ta, mic 9 muc (1/9 = 11%)", (() => {
  renderTc(11, { examT1: { 0: { tried: true, ok: true, heard: "x", err: "" }, 1: { tried: true, ok: false, heard: "y", err: "" } } });
  const h = html();
  return h.includes("1/9") && h.includes("(11%)") && h.includes("Mô tả tranh (2 mục)") &&
    h.includes("Q1–10 chấm 0–3, Q11 chấm 0–5");
})());

check("D1 the gioi thieu cap nhat danh sach 11 nhiem vu v264 (mo ta 2, khong de xuat)", htmlSrc.indexOf("11 nhiệm vụ: đọc to 2, mô tả tranh 2, trả lời câu hỏi 3, trả lời theo thông tin cho sẵn 3, nêu ý kiến 1") >= 0 &&
  htmlSrc.indexOf("mô tả tranh 1, trả lời câu hỏi 3, trả lời theo thông tin cho sẵn 3, đề xuất giải pháp 1") < 0);
check("D2 khong con muc mo ta tranh san bay trong TC_SPEAK_MOCK (muc trung da xoa)", TC &&
  !TC.some(t => (t.sitEn || "").indexOf("airport") >= 0) && cnSrc.indexOf("busy airport") < 0,
  "note: 'departure board' van co o TC_LISTEN (nha ga) — khong phai muc mock");
check("E1 cache v269===1 (SUA 28/11 v265: v264 -> v265; SUA 28/11 v264: v245 -> v264); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1, "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v359/g) || []).length);
check("E2 khong chuoi cam trong muc Q10 (khong Wav2Vec2, khong 'de xuat giai phap')", !/Wav2Vec2/i.test(JSON.stringify(q10 || {})) && JSON.stringify(q10 || {}).indexOf("đề xuất giải pháp") < 0 && JSON.stringify(q10 || {}).indexOf("Đề xuất giải pháp") < 0);
check("E3 khong loi trong fake timer", tickErrs.length === 0, tickErrs.join(";"));

console.log("==== v245 TOEIC Speaking Q10: " + (total - fails) + " PASS, " + fails + " FAIL ====");
process.exit(fails ? 1 : 0);
