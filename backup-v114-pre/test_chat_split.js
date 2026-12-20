// Test chia trò chuyện AI thành 2 loại riêng + luan phien chat khong ngat loi (cap nhat 25/10/2026).
// Harness theo mẫu test_gd3.js: jsdom + eval inline, fetch stub, __supabaseReady stub,
// SpeechRecognition + speechSynthesis giả lập.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }
function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " "); }
const tick = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}

function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  // --- SpeechRecognition giả lập ---
  const instances = [];
  class FakeSR {
    constructor() { this.continuous = false; this.interimResults = false; this.lang = ""; this.started = false; this.stopped = false; this._results = []; this.onresult = null; this.onerror = null; this.onend = null; instances.push(this); }
    start() { this.started = true; this.stopped = false; }
    stop() { this.stopped = true; this.started = false; if (this.onend) this.onend(); }
    fire(text, isFinal) {
      this._results.push({ 0: { transcript: text }, isFinal: !!isFinal });
      const ev = { results: this._results, resultIndex: this._results.length - 1 };
      if (this.onresult) this.onresult(ev);
    }
  }
  w.SpeechRecognition = FakeSR;
  w.webkitSpeechRecognition = FakeSR;
  w.__srInstances = instances;
  // --- speechSynthesis giả lập ---
  const speakCalls = [], cancelCalls = [];
  class FakeUtterance { constructor(text) { this.text = text; this.lang = ""; this.onstart = null; this.onend = null; this.onerror = null; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = {
    speak: (u) => { speakCalls.push(u.text); if (u.onstart) u.onstart(); },
    cancel: () => { cancelCalls.push(1); },
    getVoices: () => [],
  };
  w.__speakCalls = speakCalls; w.__cancelCalls = cancelCalls;
  // --- fetch stub ---
  const fetchCalls = [];
  w.__fetchCalls = fetchCalls;
  w.fetch = (url, init) => {
    fetchCalls.push({ url, body: init && init.body ? JSON.parse(init.body) : null });
    if (opts.fetchMode === "429") return Promise.resolve({ ok: false, status: 429, json: () => Promise.resolve({ error: "rate" }) });
    const body = init && init.body ? JSON.parse(init.body) : {};
    const userText = body.message || "";
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hello! Nice to meet you. You said: " + userText }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  // Gán SAU eval: config.js tự ghi đè window.__supabaseReady bằng promise null.
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok123" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return w;
}

function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function openPractice(w) { click(w, '.tab[data-tab="practice"]'); }
function openNative(w) { click(w, '.tab[data-tab="native"]'); } // DOI 30/10: tro chuyen tu do doi sang trang rieng
function xpOf(w) { return w.eval("state.xp") || 0; }

async function main() {
  // ---- V1: lối vào 2 loại riêng, không còn chế độ gộp (ĐỔI 30/10: dời sang trang riêng "Giao tiếp bản địa", giữa Ôn tập và Của tôi) ----
  {
    const w = loadWindow({ loggedIn: true });
    openPractice(w);
    check("V1a Luyện tập → Nói có nút sang trang Giao tiếp bản địa, không còn nút mở trò chuyện tại chỗ", !!w.document.querySelector("#speakToNative") && !w.document.querySelector('[data-chat="type"]') && !w.document.querySelector('[data-chat="voice"]'));
    click(w, "#speakToNative");
    check("V1a2 trang Giao tiếp bản địa có hàng gõ tay + hàng nói live, đều Đang mở", !!w.document.querySelector('.tab[data-tab="native"].on') && !!w.document.querySelector('[data-chat="type"]') && !!w.document.querySelector('[data-chat="voice"]') && txt(w.document.querySelector('[data-chat="type"]')).includes("Đang mở") && txt(w.document.querySelector('[data-chat="voice"]')).includes("Đang mở"));
    check("V1b không còn hàng gộp [data-chat=\"1\"]", !w.document.querySelector('[data-chat="1"]'));
    click(w, '.tab[data-tab="roadmap"]');
    check("V1c Lộ trình có nút sang trang Giao tiếp bản địa, không còn 2 nút mở tại chỗ", !!w.document.querySelector("#mapToNative") && !w.document.querySelector("#mapChatType") && !w.document.querySelector("#mapChatVoice"));
  }

  // ---- V2: chế độ gõ tay — chỉ chữ, không mic, không giọng; XP một lần ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="type"]');
    check("V2a chế độ gõ: có ô gõ + gửi + báo cáo + kết thúc", !!w.document.querySelector("#chatInp") && !!w.document.querySelector("#chatSend") && !!w.document.querySelector("#chatReport") && !!w.document.querySelector("#chatEnd"));
    check("V2b chế độ gõ: KHÔNG mic, KHÔNG nút mic live, KHÔNG giọng đọc", !w.document.querySelector("#chatMic") && !w.document.querySelector("#chatMicToggle") && !w.document.querySelector("#chatMicStatus"));
    check("V2c lời chào tự nhận là AI", txt(w.document.querySelector("#chatBox")).includes("không phải người thật"));
    const inp = w.document.querySelector("#chatInp");
    inp.value = "Hello";
    click(w, "#chatSend");
    await tick(200);
    check("V2d gõ tay: AI trả lời chữ, có nút nghe lại từng tin (giọng chỉ khi bấm)", txt(w.document.querySelector("#chatBox")).includes("Nice to meet you") && !!w.document.querySelector("[data-speak]"));
    check("V2e gõ tay: KHÔNG tự đọc giọng (speak chỉ khi bấm nút)", w.__speakCalls.length === 0);
    click(w, "[data-star]");
    await tick(50);
    click(w, "#chatEnd");
    await tick(100);
    check("V2f kết thúc phiên gõ: XP +10 đúng một lần", xpOf(w) === 10);
    check("V2g bản tổng kết có transcript + câu hay đã bấm sao + ghi chú lỗi", !!w.document.querySelector("#chatNotes") && txt(w.document.querySelector("#app")).includes("Hello") && txt(w.document.querySelector("#app")).includes("Nice to meet you"));
    click(w, "#chatAgain");
    await tick(50);
    click(w, "#chatEnd");
    await tick(100);
    check("V2h phiên thứ hai kết thúc: XP vẫn 10 (không cộng lại)", xpOf(w) === 10);
  }

  // ---- V3: chế độ nói live — chỉ nói, không ô gõ; mic mở liên tục ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("V3a chế độ nói: KHÔNG ô gõ, KHÔNG nút gửi chữ", !w.document.querySelector("#chatInp") && !w.document.querySelector("#chatSend"));
    check("V3b chế độ nói: có nút mic live + trạng thái mic + báo cáo + kết thúc", !!w.document.querySelector("#chatMicToggle") && !!w.document.querySelector("#chatMicStatus") && !!w.document.querySelector("#chatReport") && !!w.document.querySelector("#chatEnd"));
    check("V3c mic tự mở khi vào chế độ nói (continuous + interim, en-GB — live chi tieng Anh)", w.__srInstances.length === 1 && w.__srInstances[0].continuous === true && w.__srInstances[0].interimResults === true && w.__srInstances[0].lang === "en-GB" && w.__srInstances[0].started === true);
    check("V3d dòng trạng thái báo mic đang mở", txt(w.document.querySelector("#chatMicStatus")).includes("Mic đang mở"));
    check("V3e dòng giới hạn tiếng vọng hiển thị rõ", txt(w.document.body).includes("tiếng loa"));
  }

  // ---- V4 (LUAT MOI 25/10): cau ro y + ngung 1,2 giay thi tu gui; AI tra loi bang giong tu dong ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(50);
    check("V4a đang nói: khung live hiện câu đang nói", txt(w.document.querySelector("#chatLive")).includes("I like football"));
    await tick(1900);
    check("V4b cau ro y + ngung 1,2 giay: câu tự gửi đi", w.__fetchCalls.length >= 1 && w.__fetchCalls[0].body.message === "I like football.");
    await tick(200);
    check("V4c AI trả lời bằng giọng tự động (speechSynthesis được gọi)", w.__speakCalls.length >= 1 && w.__speakCalls[0].includes("Nice to meet you"));
    check("V4d AI đang đọc giọng (trạng thái speaking)", w.eval("curLesson.voice.speaking") === true);
  }

  // ---- V5 (LUAT MOI 25/10): KHONG ngat loi — mic khoa khi AI dang noi ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(1600);
    check("V5a AI đang đọc giọng", w.eval("curLesson.voice.speaking") === true);
    const cancelBefore = w.__cancelCalls.length;
    const fetchBefore = w.__fetchCalls.length;
    const speakBefore = w.__speakCalls.length;
    rec.fire("I want pizza", false);
    await tick(50);
    check("V5b nói chen khi AI đang nói: giọng KHÔNG dừng, mic vẫn khóa", w.__cancelCalls.length === cancelBefore && w.eval("curLesson.voice.speaking") === true);
    await tick(1900);
    check("V5c câu chen KHÔNG gửi thành tin nhắn mới", w.__fetchCalls.length === fetchBefore);
    await tick(200);
    check("V5d AI KHÔNG trả lời thêm sau câu chen", w.__speakCalls.length === speakBefore);
  }

  // ---- V6: lọc tiếng vọng — bản ghi trùng câu đang đọc thì bỏ qua (mic khoa khi AI noi nen cung bi bo qua) ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(1600);
    const fetchBefore = w.__fetchCalls.length;
    const cancelBefore = w.__cancelCalls.length;
    rec.fire("Nice to meet you", false); // mic bắt lại tiếng loa: các từ đều nằm trong câu AI đang đọc
    await tick(1900);
    check("V6a tiếng vọng: giọng KHÔNG bị dừng", w.__cancelCalls.length === cancelBefore && w.eval("curLesson.voice.speaking") === true);
    check("V6b tiếng vọng: KHÔNG gửi thành tin nhắn mới", w.__fetchCalls.length === fetchBefore);
  }

  // ---- V7: chưa đăng nhập — báo rõ, không bịa câu trả lời ----
  {
    const w = loadWindow({ loggedIn: false });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(1600);
    check("V7a chưa đăng nhập: không gọi mạng, toast báo cần đăng nhập", w.__fetchCalls.length === 0 && txt(w.document.querySelector("#toast")).includes("Cần đăng nhập"));
    check("V7b chưa đăng nhập: không có câu trả lời bịa", !txt(w.document.querySelector("#chatBox")).includes("Nice to meet you"));
  }

  // ---- V8: hết lượt — báo theo mã thật 429 ----
  {
    const w = loadWindow({ loggedIn: true, fetchMode: "429" });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(1600);
    check("V8a hết lượt 429: toast báo hết lượt, không bịa trả lời", txt(w.document.querySelector("#toast")).includes("hết lượt") && !txt(w.document.querySelector("#chatBox")).includes("Nice to meet you"));
  }

  // ---- V9: nút mic tắt/bật lại; tự khởi động lại khi onend ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    click(w, "#chatMicToggle");
    await tick(50);
    check("V9a bấm tắt mic: mic dừng, trạng thái báo đã tắt", w.__srInstances[0].stopped === true && w.eval("curLesson.voice.active") === false);
    click(w, "#chatMicToggle");
    await tick(50);
    check("V9b bấm bật lại: mic mở lại (instance mới)", w.__srInstances.length === 2 && w.__srInstances[1].started === true);
    w.__srInstances[1].onend && w.__srInstances[1].onend();
    await tick(500);
    check("V9c mic tự khởi động lại sau onend khi phiên còn hoạt động", w.__srInstances.length === 3 && w.__srInstances[2].started === true);
  }

  // ---- V10: kết thúc phiên nói — mic dừng, XP một lần, tổng kết đủ ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("Hello", true);
    await tick(300);
    click(w, "#chatEnd");
    await tick(100);
    check("V10a kết thúc phiên nói: mic đã dừng", rec.stopped === true);
    check("V10b kết thúc phiên nói: XP +10, tổng kết có transcript", xpOf(w) === 10 && txt(w.document.querySelector("#app")).includes("Hello"));
    click(w, "#chatAgain");
    await tick(100);
    check("V10c trò chuyện tiếp ở chế độ nói: mic mở lại", w.__srInstances.length >= 2 && w.__srInstances[w.__srInstances.length - 1].started === true);
    click(w, "#chatEnd");
    await tick(100);
    check("V10d phiên nói thứ hai kết thúc: XP vẫn 10", xpOf(w) === 10);
  }

  console.log("\nchat_split: " + (total - fails) + "/" + total + " PASS");
  process.exit(fails ? 1 : 0);
}
main();
