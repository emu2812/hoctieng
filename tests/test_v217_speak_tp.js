/* v217 (2): Thi noi TOPIK Speaking — du lieu + dong ho + tong ket trung thuc.
   De that (NIIED, ban doi chieu coordinator 18/11): 6 nhiem vu, 30 phut,
   thang 0-200, cap 1-6 (L1 20-49, L2 50-89, L3 90-109, L4 110-129,
   L5 130-159, L6 160-200). T1 20/30; T2 30/40; T3 40/60; T4 40/60;
   T5 70/80; T6 70/80. Romanization theo RR chuan NIKL (QT-07).
   Kiem: P1 du lieu thoi gian + RR; P2 norm hien du tinh huong + dap an mau;
   P3 dong ho prep->speak->mo nut (fake timer); P4 tong ket trung thuc
   (khong bia diem 0-200/cap); P5 don timer; P6 khong chuoi cam (QT-09).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v217_speak_tp.js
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
check("nap khong loi (nhap v217 TP speak)", !w.__evalErr, w.__evalErr);
const TP = w.eval("TP_SPEAK_MOCK");
let timers = {}, nextId = 1, tickErrs = [];
w.setInterval = (fn) => { const id = nextId++; timers[id] = fn; return id; };
w.clearInterval = (id) => { delete timers[id]; };
function tickAll(n) { for (let k = 0; k < n; k++) { Object.values(timers).forEach(fn => { try { fn(); } catch (e) { tickErrs.push(e.message); } }); } }
function html() { return w.document.getElementById("app").innerHTML; }
function renderTp(i, extra) {
  w.eval(`(function(){ var l = Object.assign({type:'tpSpeak', i:${i}}, ${JSON.stringify(extra || {})}); curLesson = l; window.__l = l; renderTcTpSpeakExam(document.getElementById('app'), l, 'tp'); })()`);
  return w.eval("window.__l");
}

/* P1: thoi gian 6 muc khop de that + RR dung. */
check("P1a TP 6 muc, prep/speak khop NIIED (20/30, 30/40, 40/60, 40/60, 70/80, 70/80)", (() => {
  if (!Array.isArray(TP) || TP.length !== 6) return false;
  const exp = [[20, 30], [30, 40], [40, 60], [40, 60], [70, 80], [70, 80]];
  return TP.every((t, j) => t.prep === exp[j][0] && t.speak === exp[j][1] && t.no === j + 1);
})(), JSON.stringify(TP.map(t => [t.no, t.prep, t.speak])));
check("P1b dang nhiem vu 6 muc dung thu tu de that (hoi/dong vai/ke chuyen/hoi thoai/du lieu/y kien)", (() => {
  const kinds = TP.map(t => t.kind);
  return kinds[0] === "question" && kinds[1] === "roleplay" && kinds[2] === "story" && kinds[3] === "dialogue" && kinds[4] === "data" && kinds[5] === "question";
})(), TP.map(t => t.kind).join(","));
check("P1c RR dung QT-07: T6 'saenggakhamnikka' (k don, khong ghi am cang); T5 'bangmungaek' viet lien 1 tu", (() => {
  const src = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  return TP[5].rom.includes("saenggakhamnikka") && TP[4].sitRom.includes("bangmungaek") && !src.includes("bangmun gaek");
})());
check("P1d T5 so lieu nhat quan (1 trieu -> 1,5 trieu -> 2 trieu, tang dan)", TP[4].sitVi.includes("1 triệu") && TP[4].sitVi.includes("1,5 triệu") && TP[4].sitVi.includes("2 triệu") && TP[4].ansVi.includes("ngày càng tăng"));

/* P2: norm hien du tinh huong + dap an mau. */
check("P2a T2 hien tinh huong (sitKo/sitRom/sitVi) + dap an mau (ans/ansRom/ansVi)", (() => {
  const n = w.eval("tcTpSpeakExamNorm('tp', TP_SPEAK_MOCK[1], 1)");
  renderTp(1);
  return n.micRef === TP[1].ans && html().includes("불고기") && html().includes("bulgogiga") && html().includes("Món thịt nướng này rất ngon") && !!w.document.getElementById("speakExamRec");
})());
check("P2b T5 hien bang du lieu + dap an mau giai thich xu huong", (() => {
  renderTp(4);
  return html().includes("2025년 한국 방문객") && html().includes("점점 많아졌습니다") && html().includes("ngày càng tăng");
})());
check("P2c T1 hien cau hoi + dap an mau tu gioi thieu", (() => {
  renderTp(0);
  return html().includes("자기소개를 해 보세요") && html().includes("안녕하세요") && html().includes("Tôi là người Việt Nam");
})());

/* P3: dong ho. */
check("P3a T1: prep 20s -> speak 30s -> mo nut", (() => {
  renderTp(0);
  if (w.eval("window.__l").speakPhase !== 0) return false;
  tickAll(20);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(30);
  const l = w.eval("window.__l");
  return l.speakDone === true && !w.document.getElementById("speakExamNext").disabled;
})(), "tickErrs=" + tickErrs.join(";"));
check("P3b T6: prep 70s -> speak 80s -> mo nut (150 giay)", (() => {
  renderTp(5);
  tickAll(70);
  if (w.eval("window.__l").speakPhase !== 1) return false;
  tickAll(80);
  return w.eval("window.__l").speakDone === true;
})(), "tickErrs=" + tickErrs.join(";"));
check("P3c T5: dong ho hien '1 phút 10 giây' o pha Chuan bi 70s", (() => {
  renderTp(4);
  return w.document.getElementById("speakClock").textContent.includes("1 phút 10 giây");
})());

/* P4: tong ket trung thuc. */
check("P4a tong ket: mic 3/6 (50%), thang 0-200 + cap 1-6 chi tham khao, KHONG bia diem", (() => {
  renderTp(6, { examT1: { 0: { tried: true, ok: true, heard: "x", err: "" }, 1: { tried: true, ok: true, heard: "x", err: "" }, 2: { tried: true, ok: true, heard: "x", err: "" } } });
  const h = html();
  return h.includes("máy nghe ra đúng") && h.includes("3/6") && h.includes("(50%)") &&
    h.includes("Thang điểm chính thức của TOPIK Speaking là 0–200") && h.includes("cấp 1–6") &&
    h.includes("L6 160–200") && h.includes("Web KHÔNG tính ra điểm thang thi thật") &&
    !/\d+\s*\/\s*200\s*điểm/.test(h) && !/cấp \d/.test(h.replace(/cấp 1–6/g, "").replace(/L1 20–49, L2 50–89, L3 90–109, L4 110–129, L5 130–159, L6 160–200/g, ""));
})());
check("P4b tong ket ghi ro bai noi that la cau mo — may khong cham duoc", (() => {
  renderTp(6, { examT1: {} });
  return html().includes("Bài nói thật (6 mục)") && html().includes("máy không chấm được");
})());

/* P5: don timer. */
check("P5a thoat bai don sach timer", (() => {
  renderTp(0);
  if (Object.keys(timers).length === 0) return false;
  w.eval("backFromLesson()");
  return Object.keys(timers).length === 0 && w.eval("speakTimer.running()") === false;
})());

/* P6: khong chuoi cam. */
check("P6 khong co chuoi cam trong index.html + content-new.js", !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "index.html"), "utf8")) && !/Wav2Vec2/i.test(fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")));
check("P7 khong loi trong fake timer", tickErrs.length === 0, tickErrs.join(";"));

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
