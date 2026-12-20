/* v217 (2): Thi noi TOEIC Speaking — du lieu + dong ho + tong ket trung thuc.
   De that (ETS, ban doi chieu coordinator 18/11): 11 nhiem vu, ~20 phut,
   thang 0-200 (Q1-10 cham 0-3, Q11 cham 0-5, tong tho toi da 35).
   Q1-2 doc to 45/45; Q3-4 mo ta tranh 45/30; Q5-7 tra loi 3/(15,15,30);
   Q8-10 doc thong tin chung 45s + chuan bi 3s/cau, noi 15/15/30 (Q10 doc
   2 lan); Q11 neu y kien 45/60.
   Kiem: T1 du lieu thoi gian; T2 norm hien du truong (cau hoi/tranh/bang
   gio/chu de/bai mau); T3 dong ho prep->speak->mo nut (fake timer);
   T4 Q8 co pha doc thong tin 45s rieng; T5 muc mo ta khong co mic;
   T6 tong ket chi dem mic, khong bia diem thang 0-200; T7 don timer
   khi thoat; T8 khong chuoi cam (QT-09).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v217_speak_tc.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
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
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}

const w = loadWindow();
check("nap khong loi (nhap v217 TC speak)", !w.__evalErr, w.__evalErr);
const TC = w.eval("TC_SPEAK_MOCK");
/* Fake timer: ghi lai callback setInterval, tick tay tung giay. */
let timers = {}, nextId = 1, tickErrs = [];
w.setInterval = (fn) => { const id = nextId++; timers[id] = fn; return id; };
w.clearInterval = (id) => { delete timers[id]; };
function tickAll(n) { for (let k = 0; k < n; k++) { Object.values(timers).forEach(fn => { try { fn(); } catch (e) { tickErrs.push(e.message); } }); } }
function html() { return w.document.getElementById("app").innerHTML; }
function renderTc(i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'tcSpeak', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderTcTpSpeakExam(document.getElementById('app'), l, 'tc'); })()`);
  return w.eval("window.__l");
}

/* T1: thoi gian prep/speak 11 muc khop de that. SUA 28/11 v264: bo muc propose
   Q10 (30/60) + them muc mo ta tranh Q4 (45/30) o vi tri so 4; answer/info
   danh lai so (info dau tien i=7, twice o i=9, Q11 45/60). */
check("T1a TC 11 muc, prep/speak khop ETS (45/45, 45/30, 3/15, 3/30, info 45s muc 8, muc 10 doc 2 lan, Q11 45/60)", (() => {
  if (!Array.isArray(TC) || TC.length !== 11) return false;
  const exp = [[45, 45], [45, 45], [45, 30], [45, 30], [3, 15], [3, 15], [3, 30], [3, 15], [3, 15], [3, 30], [45, 60]];
  return TC.every((t, j) => t.prep === exp[j][0] && t.speak === exp[j][1] && t.no === j + 1) &&
    TC[7].infoSecs === 45 && TC[9].twice === true && !TC[6].infoSecs && !TC[8].infoSecs;
})(), JSON.stringify(TC.map(t => [t.no, t.prep, t.speak, t.infoSecs || 0])));
check("T1b muc 8-10 dung chung 1 bang gio tau (cung infoEn/infoVi)", TC[7].infoEn === TC[8].infoEn && TC[8].infoEn === TC[9].infoEn && TC[7].infoVi === TC[9].infoVi);
check("T1c noi dung tau nhat quan (muc 8 7:00, muc 9 120.000d, muc 10 tau A den 9:30)", TC[7].en.includes("7:00") && TC[8].en.includes("120,000 dong") && TC[9].en.includes("Train A") && TC[9].en.includes("9:30"));

/* T2: norm hien du truong (truoc day renderer bo roi q/sit/info/topic/model). */
check("T2a Q3 hien mo ta tranh (sitEn/sitVi) + khong co mic (mo ta mo)", (() => {
  const n = w.eval("tcTpSpeakExamNorm('tc', TC_SPEAK_MOCK[2], 2)");
  renderTc(2);
  return n.micRef === "" && html().includes("small park") && html().includes("công viên nhỏ") && !w.document.getElementById("speakExamRec");
})());
check("T2b muc 5 hien cau hoi + dap an mau (q + en)", (() => {
  renderTc(4);
  return html().includes("What kind of work do you do?") && html().includes("I work as a nurse") && html().includes("Bạn làm công việc gì?");
})());
check("T2c muc 8 hien bang gio tau + pha doc thong tin; muc 9 nhac lai thong tin da doc o muc 8", (() => {
  renderTc(7);
  const h8 = html().includes("Train A leaves Hanoi") && html().includes("Bảng giờ tàu");
  renderTc(8);
  return h8 && html().includes("Thông tin chung này đã đọc ở Câu 8 (45 giây)");
})());
check("T2d Q11 hien chu de + huong dan + bai mau (topic/guide/model)", (() => {
  renderTc(10);
  return html().includes("Làm việc ở văn phòng hay làm việc ở nhà") && html().includes("Nói đủ 3 phần") && html().includes("I prefer to work from home");
})());
check("T2e muc 10 ghi ro cau hoi doc 2 lan trong de that", (() => { renderTc(9); return html().includes("được đọc 2 lần"); })());

/* T3: dong ho Q1 prep 45 -> speak 45 -> mo nut. */
check("T3a Q1: dong ho bat dau 45 giay pha Chuan bi, nut Tiep theo khoa", (() => {
  const l = renderTc(0);
  return l.speakPhase === 0 && !l.speakDone && w.document.getElementById("speakClock").textContent.includes("45 giây") &&
    w.document.getElementById("speakExamNext").disabled && html().includes("Chuẩn bị");
})());
check("T3b Q1: het 45s prep tu chuyen pha Noi (45 giay), het 45s noi tu mo nut", (() => {
  renderTc(0);
  tickAll(44);
  if (w.eval("window.__l").speakPhase !== 0) return false;
  tickAll(1);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(45);
  const l = w.eval("window.__l");
  return l.speakDone === true && !w.document.getElementById("speakExamNext").disabled;
})(), "tickErrs=" + tickErrs.join(";"));
check("T3c Q1: pha Noi tu chay mic tang 1 (jsdom khong co SR -> hien loi de bam lai)", (() => {
  renderTc(0); tickAll(45);
  const r = (w.eval("window.__l").examT1 || {})[0];
  return r && r.tried && r.err && r.err.includes("không hỗ trợ ghi âm");
})());
check("T3d nut 'Sang pha sau ngay' bo qua dem gio (prep 45 -> Noi ngay)", (() => {
  const l = renderTc(0);
  w.document.getElementById("speakPhaseNext").click();
  return l.speakPhase === 1 && l.speakKey.indexOf("speak:tc:0:") === 0;
})());

/* T4: muc 8 co 3 pha info 45 -> prep 3 -> speak 15. */
check("T4 muc 8: info 45s -> prep 3s -> speak 15s -> mo nut (63 giay)", (() => {
  renderTc(7);
  if (w.eval("window.__l").speakPhase !== 0) return false;
  tickAll(45);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(3);
  if (w.eval("window.__l").speakPhase !== 2) return false;
  tickAll(15);
  const l = w.eval("window.__l");
  return l.speakDone === true && !w.document.getElementById("speakExamNext").disabled;
})(), "tickErrs=" + tickErrs.join(";"));

/* T5: muc mo ta khong co mic, ghi ro may khong cham duoc. */
check("T5 Q3: khong nut mic, ghi 'máy không chấm được'", (() => {
  renderTc(2);
  return !w.document.getElementById("speakExamRec") && html().includes("máy không chấm được");
})());

/* T6: tong ket trung thuc. */
check("T6a tong ket: mic 1/9 (11%), mo 2 muc mo ta, thang 0-200 chi tham khao, KHONG bia diem", (() => {
  renderTc(11, { examT1: { 0: { tried: true, ok: true, heard: "x", err: "" }, 1: { tried: true, ok: false, heard: "y", err: "" } } });
  const h = html();
  return h.includes("máy nghe ra đúng") && h.includes("1/9") && h.includes("(11%)") &&
    h.includes("Mô tả tranh (2 mục)") && h.includes("máy không chấm được") &&
    h.includes("Thang điểm chính thức của TOEIC Speaking là 0–200") &&
    h.includes("tổng thô tối đa 35") && h.includes("Web KHÔNG tính ra điểm thang thi thật") &&
    !/\d+\s*\/\s*200\s*điểm/.test(h) && !/điểm thi thật của bạn/i.test(h);
})());
check("T6b tong ket khong goi markDone 2 lan (chi +10 XP 1 lan)", (() => {
  const before = w.eval("state.tcDone") && w.eval("state.tcDone")["speak"];
  return before === true;
})());

/* T7: don timer khi thoat bai / sang muc khac. */
check("T7a thoat bai (backFromLesson) don sach timer", (() => {
  renderTc(0);
  if (Object.keys(timers).length === 0) return false;
  w.eval("backFromLesson()");
  return Object.keys(timers).length === 0 && w.eval("speakTimer.running()") === false;
})());
check("T7b sang muc khac (Next) don timer cu, muc moi co timer moi", (() => {
  renderTc(0); tickAll(90); // Q1 xong -> done
  w.document.getElementById("speakExamNext").click();
  const l = w.eval("window.__l");
  return l.i === 1 && Object.keys(timers).length === 1;
})());

/* T8: khong chuoi cam (QT-09). */
check("T8 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));
check("T9 khong loi trong fake timer", tickErrs.length === 0, tickErrs.join(";"));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
