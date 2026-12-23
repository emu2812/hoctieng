// Test tro chuyen song ngu + giam tre + bat am chuan (25/10/2026).
// Harness theo mau test_chat_split.js: jsdom + eval inline, fetch stub,
// SpeechRecognition + speechSynthesis gia lap (co confidence, co voices).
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
  // --- SpeechRecognition gia lap (co confidence) ---
  const instances = [];
  class FakeSR {
    constructor() { this.continuous = false; this.interimResults = false; this.lang = ""; this.started = false; this.stopped = false; this._results = []; this.onresult = null; this.onerror = null; this.onend = null; instances.push(this); }
    start() { this.started = true; this.stopped = false; }
    stop() { this.stopped = true; this.started = false; if (this.onend) this.onend(); }
    fire(text, isFinal, conf) {
      const alt = { transcript: text };
      if (conf != null) alt.confidence = conf;
      this._results.push({ 0: alt, isFinal: !!isFinal });
      const ev = { results: this._results, resultIndex: this._results.length - 1 };
      if (this.onresult) this.onresult(ev);
    }
  }
  w.SpeechRecognition = FakeSR;
  w.webkitSpeechRecognition = FakeSR;
  w.__srInstances = instances;
  // --- MediaRecorder gia lap: start la co ngay 1 chunk audio gia ---
  const recInstances = [];
  class FakeMR {
    constructor(stream) { this.stream = stream; this.mimeType = "audio/webm"; this.ondataavailable = null; this.onstop = null; recInstances.push(this); }
    start() { if (this.ondataavailable) this.ondataavailable({ data: new w.Blob(["audio-fake"]) }); }
    stop() { if (this.onstop) this.onstop(); }
  }
  w.MediaRecorder = FakeMR;
  w.__mrInstances = recInstances;
  // --- speechSynthesis gia lap (co voices Viet + Anh, onend chay ngay de noi chuoi doan) ---
  const speakCalls = [], cancelCalls = [];
  const voices = opts.noVoices ? [] : [
    { name: "Google tiếng Việt", lang: "vi-VN", voiceURI: "vi-voice" },
    { name: "Google US English", lang: "en-US", voiceURI: "en-us-voice" },
    { name: "Google UK English Male", lang: "en-GB", voiceURI: "en-gb-voice" },
  ];
  class FakeUtterance { constructor(text) { this.text = text; this.lang = ""; this.voice = null; this.rate = 1; this.volume = 1; this.onstart = null; this.onend = null; this.onerror = null; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = {
    speak: (u) => { speakCalls.push({ text: u.text, lang: u.lang, voice: u.voice ? u.voice.voiceURI : null, rate: u.rate, volume: u.volume }); if (u.onstart) u.onstart(); if (u.onend) u.onend(); },
    cancel: () => { cancelCalls.push(1); },
    getVoices: () => voices,
  };
  w.__speakCalls = speakCalls; w.__cancelCalls = cancelCalls;
  // --- fetch stub: phan biet ai-tutor va pronounce theo url ---
  const fetchCalls = [];
  w.__fetchCalls = fetchCalls;
  w.fetch = (url, init) => {
    const body = init && init.body ? JSON.parse(init.body) : {};
    fetchCalls.push({ url, body });
    if (String(url).includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ transcript: "Hello world", score: 90, words: [], issues: [] }) });
    if (opts.fetchMode === "429") return Promise.resolve({ ok: false, status: 429, json: () => Promise.resolve({ error: "rate" }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hello! Tôi là Linh. Nice to meet you." }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // SUA r2 v304: loader ve cay that
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); // SUA r2 v304: loader ve cay that
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  // Qua man mo dau nhu nguoi dung that (26/10/2026): Bo qua (khach) -> chon Tieng Anh.
  // Khong qua buoc nay, man auth chan nen khong co #chatInp / nut chat.
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok123" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  if (opts.loggedIn) w.eval("authState.user = {id:'u1', email:'t@test.vn'}; authState.vip = true; render();"); // PIN v270 F: chat AI chi mo cho VIP (quyet Bui 11:33 01/12)
  return w;
}

function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function openPractice(w) { click(w, '#appSidebarNav [data-tab="practice"]'); }
function openNative(w) { click(w, '#appSidebarNav [data-tab="native"]'); } // DOI 30/10: tro chuyen tu do doi sang trang rieng

async function main() {
  // ---- B1: huong dan song ngu trong context ai-tutor ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="type"]');
    const inp = w.document.querySelector("#chatInp");
    inp.value = "Hello";
    click(w, "#chatSend");
    await tick(200);
    const ctx = (w.__fetchCalls[0] && w.__fetchCalls[0].body && w.__fetchCalls[0].body.context) || "";
    check("B1a context co tieng Anh la chinh + chem Viet dung cho", ctx.includes("CHỦ YẾU bằng tiếng Anh") && ctx.includes("Chêm tiếng Việt CHỈ đúng chỗ"));
    check("B1b context KHONG dich het moi cau", ctx.includes("KHÔNG dịch toàn bộ câu trả lời"));
    check("B1c giu 3 cam (noi bay, 18+, vi pham phap luat)", ctx.includes("không nói bậy") && ctx.includes("18+") && ctx.includes("vi phạm pháp luật"));
    check("B1d che do go KHONG xin cau ngan live", !ctx.includes("TRÒ CHUYỆN NÓI LIVE"));
  }

  // ---- B2: che do noi live xin cau tra loi rat ngan ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", true);
    await tick(1600);
    const ctx = (w.__fetchCalls[0] && w.__fetchCalls[0].body && w.__fetchCalls[0].body.context) || "";
    check("B2 live: context xin tra loi RAT NGAN toi da 2 cau", ctx.includes("TRÒ CHUYỆN NÓI LIVE") && ctx.includes("tối đa 2 câu ngắn"));
  }

  // ---- B3/B4: tach doan + chon giong (goi truc tiep ham) ----
  {
    const w = loadWindow({ loggedIn: true });
    const segs = JSON.parse(w.eval('JSON.stringify(chatSplitLangSegments("Hello! Tôi là Linh. Nice to meet you."))'));
    check("B3a tach dung 3 doan", segs.length === 3);
    check("B3b doan Viet nhan dung lang vi, doan Anh lang en", segs[0].lang === "en" && segs[1].lang === "vi" && segs[2].lang === "en");
    check("B3c cau Viet khong dau khong nhan nham la Viet co dau (gioi han ghi ro)", JSON.parse(w.eval('JSON.stringify(chatSplitLangSegments("Toi la Linh."))'))[0].lang === "en");
    const viVoice = w.eval('chatPickVoice("vi", "")');
    const enVoice = w.eval('chatPickVoice("en", "")');
    check("B4a giong Viet chon dung locale vi", viVoice && String(viVoice.lang).indexOf("vi") === 0);
    check("B4b giong Anh uu tien en-US (SUA W1-INT: EN giong My)", enVoice && enVoice.lang === "en-US");
    check("B4c nhan giong hien ro ten giong", w.eval('chatVoiceLabel()').includes("Google tiếng Việt") && w.eval('chatVoiceLabel()').includes("Google US English"));
  }

  // ---- B5: doc tach doan — Viet cham hon, Anh en-US (luong go tay, chatSpeakSegments truc tiep;
  // live tu dot luan phien 25/10 da forceEn nen doc 1 lan en-US, khong tach doan Viet nua) ----
  {
    const w = loadWindow({ loggedIn: true });
    w.eval('chatSpeakSegments("Hello! Tôi là Linh. Nice to meet you.", {})');
    const calls = w.__speakCalls;
    check("B5a AI tra loi duoc doc thanh 3 doan theo cau", calls.length === 3);
    check("B5b thu tu giong: Anh, Viet, Anh", calls.length === 3 && calls[0].lang === "en-US" && calls[1].lang === "vi-VN" && calls[2].lang === "en-US");
    check("B5c doan Viet cham hon doan Anh (rate x 0.9)", calls.length === 3 && Math.abs(calls[1].rate - calls[0].rate * 0.9) < 0.01);
    check("B5d giong Viet/Anh dung voice da chon", calls.length === 3 && calls[1].voice === "vi-voice" && calls[0].voice === "en-us-voice");
  }

  // ---- B6/B7: dieu khien giong noi trong khung live ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("B6a khung live chi con chon giong Anh (live chi tieng Anh, khong con chon giong Viet)", !w.document.querySelector("#chatVoiceVi") && !!w.document.querySelector("#chatVoiceEn"));
    check("B6b khung live co nut toc do + am luong + nhan giong dang dung", !!w.document.querySelector("#chatVoiceRate") && !!w.document.querySelector("#chatVoiceVol") && txt(w.document.querySelector("#chatVoiceLabel")).includes("Giọng đang dùng"));
    const rt = w.document.querySelector("#chatVoiceRate");
    rt.value = "1.2";
    rt.dispatchEvent(new w.Event("change"));
    check("B7a doi toc do luu vao tuy chon", w.eval("state.chatVoicePrefs.rate") === 1.2);
    const vs = w.document.querySelector("#chatVoiceEn");
    vs.value = "en-gb-voice";
    vs.dispatchEvent(new w.Event("change"));
    check("B7b doi giong Anh luu vao tuy chon", w.eval("state.chatVoicePrefs.en") === "en-gb-voice");
  }

  // ---- B8 (LUAT MOI 25/10, luan phien chat): cau ro y + ngung 1,2 giay thi gui;
  // cau lung thi khong gui du ngung bao lau; khong con gui som 700ms ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I want to go home.", false);
    await tick(900);
    check("B8a cau ro y: 900ms chua gui (cho ngung 1,2 giay)", w.__fetchCalls.length === 0);
    await tick(600);
    check("B8b cau ro y: sau 1,2 giay thi gui dung cau", w.__fetchCalls.length >= 1 && w.__fetchCalls[0].body.message === "I want to go home.");
    const w2 = loadWindow({ loggedIn: true });
    openNative(w2); // DOI 30/10: tro chuyen doi sang trang rieng
    click(w2, '[data-chat="voice"]');
    const rec2 = w2.__srInstances[0];
    rec2.fire("I want to", false);
    await tick(2000);
    check("B8c cau lung: ngung 2 giay van chua gui", w2.__fetchCalls.length === 0);
  }

  // ---- B9: cau kem tin cay -> nghe lai bang pronounce, gui ban sua ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    await tick(50); // cho ghi am song song khoi dong xong (getUserMedia bat dong bo)
    const rec = w.__srInstances[0];
    rec.fire("Helo wrld, I like football.", true, 0.3);
    await tick(2000);
    const pron = w.__fetchCalls.find(c => String(c.url).includes("pronounce"));
    const ai = w.__fetchCalls.filter(c => !String(c.url).includes("pronounce"));
    check("B9a cau kem tin cay (conf 0,3) duoc gui doan thu cho pronounce", !!pron && pron.body.referenceText === "Helo wrld, I like football.");
    check("B9b ban ghi sua tu pronounce duoc gui lam tin nhan tiep theo", ai.length >= 1 && ai[ai.length - 1].body.message === "Hello world");
  }

  // ---- B10: cau lan tieng Viet/Anh -> nghe lai ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    await tick(50); // cho ghi am song song khoi dong xong (getUserMedia bat dong bo)
    const rec = w.__srInstances[0];
    rec.fire("Hello tôi muốn pizza and I like football", true);
    await tick(2000);
    const ai = w.__fetchCalls.filter(c => !String(c.url).includes("pronounce"));
    check("B10 cau lan tieng duoc nghe lai va gui ban sua", ai.length >= 1 && ai[ai.length - 1].body.message === "Hello world");
  }

  // ---- B11 (SUA v270 F): khach chua dang nhap khong mo duoc chat live — man cong
  // dang nhap thay cho toast sau khi bam mic; khong SR, khong goi ai-tutor, khong bia tra loi ----
  {
    const w = loadWindow({ loggedIn: false });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("B11 khach: man cong dang nhap, khong mic/khong o go live/khong khung chat", txt(w.document.querySelector("#app")).includes("Trò chuyện với AI — cần đăng nhập") && !w.document.querySelector("#chatMicStart") && !w.document.querySelector("#chatMicStop") && !w.document.querySelector("#chatVoiceTextInp") && !w.document.querySelector("#chatBox"));
    check("B11 khach: khong tao SpeechRecognition, khong goi ai-tutor, khong cau tra loi bia", w.__srInstances.length === 0 && w.__fetchCalls.length === 0 && !txt(w.document.querySelector("#chatBox")).includes("Nice to meet you"));
    check("B11 khach: co nut Sang the Tai khoan", !!w.document.querySelector("#chatGateToAccount"));
  }

  // ---- B12: trinh duyet khong co giong Viet -> doc ca cau bang giong Anh nhu cu ----
  {
    const w = loadWindow({ loggedIn: true, noVoices: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", true);
    await tick(2000);
    check("B12 khong co giong Viet: doc 1 lan ca cau bang en-US", w.__speakCalls.length === 1 && w.__speakCalls[0].lang === "en-US" && w.__speakCalls[0].text.includes("Nice to meet you"));
  }

  // ---- B13 (LUAT MOI 25/10): loi chao live tieng Anh hoan toan, van tu nhan la AI ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("B13 loi chao live tieng Anh + tu nhan AI", txt(w.document.querySelector("#chatBox")).includes("not a real person") && txt(w.document.querySelector("#chatBox")).includes("only in English"));
  }

  console.log("\n== TỔNG BILINGUAL CHAT: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
