// Test gop nut thi Noi (25/10, bo sung: thi Noi CHI AI cham 4 tieu chi, khong tu danh gia):
// 1 nut duy nhat doi nhan; cham xong khong ket "Dang cham bai noi..."; mic loi van vao duoc AI cham.
// Harness theo mau test_exam_format.js (jsdom + eval inline, FakeMediaRecorder).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_merge_speak_btn.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function all(w, sel) { return [...w.document.querySelectorAll(sel)]; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}
class FakeMediaRecorder {
  constructor(stream, opts) { this.stream = stream; this.state = "inactive"; this.mimeType = (opts && opts.mimeType) || "audio/webm"; }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; if (this.ondataavailable) this.ondataavailable({ data: { size: 5 } }); if (this.onstop) this.onstop(); }
  static isTypeSupported() { return true; }
}
const AI6 = "TIÊU CHÍ: Nói trôi chảy và mạch lạc | Band 6 | Khá liền mạch.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nTIÊU CHÍ: Phát âm | Band 6 | Còn lệch vài âm.\nBAND CHUNG: 6\nTỐT: Hello — Câu mở rõ ràng.\nSỬA: My name is Linh — Phát âm chưa đúng vài từ — Sửa thành: My name is Linh.\nKHUYẾN NGHỊ: Hello — Nên thêm từ nối để nói hay hơn — Viết lại: Hello.";
function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.MediaRecorder = FakeMediaRecorder;
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechRecognition = class { constructor() { w.__testSR = this; } start() {} stop() {} };
  w.webkitSpeechRecognition = w.SpeechRecognition;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = (url) => {
    const u = String(url || "");
    if (u.includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve(opts.pronounce || { score: 90, transcript: "Hello. My name is Linh.", words: [], issues: [] }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: AI6 }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  /* v104: duong AI cham chi mo cho VIP — mo phong VIP khi opts.vip. */
  if (opts.vip) w.eval("authState.vip = true");
  w.eval("mrBlobToBase64 = function(blob, cb){ cb('AAAA'); };");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function goPractice(w) { w.eval("go('practice')"); }
function openPhaseSpeak(w) {
  goPractice(w);
  /* SUA 13/12 v300 N4: nut thi [data-phaseexam] o cum Thi (G4) bi park luc mo tab — mo cum truoc roi moi bam. */
  { const g4 = w.document.querySelector('#app details.g1-cluster[data-g6="G4"]'); if (g4) { g4.open = true; g4.dispatchEvent(new w.Event("toggle")); } }
  click(w, '[data-phaseexam="1"]');
  click(w, '[data-phskill="speaking"]');
}

async function main() {
  console.log("\n== Merge speak button: 1 nut, AI cham, khong tu danh gia ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true }); // v104: duong AI chi mo cho VIP
    openPhaseSpeak(w);
    check("M1 man thi Noi chi co 1 nut chinh psSpoken, khong spRecBtn/spStopBtn, nhan ban dau Bat dau ghi am",
      !!w.document.querySelector("#psSpoken") && !w.document.querySelector("#spRecBtn") && !w.document.querySelector("#spStopBtn")
      && txt(w, "#psSpoken") === "🎤 Bắt đầu ghi âm" && txt(w, "#spRecStatus").includes("Chưa ghi âm"));
    click(w, "#psSpoken");
    await wait(30);
    check("M2 bam lan 1: dang ghi, nut thanh Dung va cham",
      txt(w, "#psSpoken") === "Dừng và chấm" && txt(w, "#spRecStatus").includes("Đang ghi âm"));
    click(w, "#psSpoken");
    await wait(250);
    check("M3 bam lan 2: AI cham hien + trang thai Da cham xong (khong ket Dang cham), nut thanh Tiep tuc AI cham",
      bodyTxt(w).includes("AI chấm phát âm") && txt(w, "#spRecStatus").includes("Đã chấm xong") && !txt(w, "#spRecStatus").includes("Đang chấm")
      && txt(w, "#psSpoken") === "Tiếp tục → AI chấm 4 tiêu chí");
    click(w, "#psSpoken");
    check("M4 bam tiep: sang man AI cham 4 tieu chi, khong con tu danh gia, co nut ghi am lai toan bai",
      !!w.document.querySelector("#spAiBtn") && all(w, '[data-self^="ps:"]').length === 0 && !!w.document.querySelector("#spAiReRecord"));
    click(w, "#spAiBtn");
    await wait(250);
    check("M5 AI cham 4 tieu chi: du PHAN ON + May uoc luong + band chung",
      bodyTxt(w).includes("PHẦN ỔN") && bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("Band chung"));
    click(w, "#psSave");
    check("M6 Luu Noi: hub hien Da xong Band + May uoc luong + AI phat am, khong tu danh gia",
      bodyTxt(w).includes("Đã xong — Band") && bodyTxt(w).includes("Máy ước lượng") && bodyTxt(w).includes("AI phát âm"));
  }

  console.log("\n== Khach chua dang nhap: uoc luong tai cho, AI 4 tieu chi bao can dang nhap ==");
  {
    const w = loadWindow({ loggedIn: false });
    openPhaseSpeak(w);
    click(w, "#psSpoken");
    await wait(30);
    const sp = w.eval("__TEST_CONTENT.speaking[curLesson.itemIdx]");
    const firstCand = sp.lines.filter(l => !/examiner/i.test(l.who))[0];
    if (w.__testSR && w.__testSR.onresult) w.__testSR.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: firstCand.en } }] });
    click(w, "#psSpoken");
    await wait(250);
    check("M7 khach: uoc luong tai cho + Da cham xong + nut tiep tuc AI cham",
      bodyTxt(w).includes("Ước lượng tại chỗ") && bodyTxt(w).includes("Đã chấm xong") && txt(w, "#psSpoken") === "Tiếp tục → AI chấm 4 tiêu chí");
    click(w, "#psSpoken");
    click(w, "#spAiBtn");
    await wait(200);
    check("M8 khach bam AI cham: bao ro can dang nhap, khong roi ve tu danh gia",
      bodyTxt(w).includes("Cần đăng nhập") && all(w, '[data-self^="ps:"]').length === 0);
  }

  console.log("\n== Mic bi tu choi: nut thanh loi vao AI cham ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true }); // v104: duong AI chi mo cho VIP
    w.navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error("denied"));
    openPhaseSpeak(w);
    click(w, "#psSpoken");
    await wait(50);
    check("M9 mic bi tu choi: nut thanh Khong ghi am duoc -> AI cham, trang thai bao mic",
      txt(w, "#psSpoken") === "Không ghi âm được → AI chấm 4 tiêu chí" && txt(w, "#spRecStatus").includes("mic"));
    click(w, "#psSpoken");
    check("M10 bam nut mic loi: sang man AI cham 4 tieu chi, khong ket",
      !!w.document.querySelector("#spAiBtn") && all(w, '[data-self^="ps:"]').length === 0);
  }

  console.log("\n== HTML don vi: examSpeakPartHTML chi 1 nut ==");
  {
    const w = loadWindow({ loggedIn: true });
    const h = w.eval("examSpeakPartHTML(__TEST_CONTENT.speaking[0], {skipId:'mkSpPartNext'})");
    // speakLinesHTML co them nut nghe mau tung dong, nen dem nut chinh: id mkSpPartNext xuat hien dung 1 lan.
    const nMain = (h.match(/id="mkSpPartNext"/g) || []).length;
    check("M11 examSpeakPartHTML chi co 1 nut chinh mkSpPartNext, khong spRecBtn/spStopBtn", nMain === 1 && !h.includes("spRecBtn") && !h.includes("spStopBtn"));
  }

  console.log("\n== TỔNG MERGE SPEAK BTN: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
