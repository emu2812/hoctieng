// Test noi live luan phien chat + chi tieng Anh + streaming web (25/10/2026).
// Harness theo mau test_bilingual_chat.js: jsdom + eval inline, fetch stub,
// SpeechRecognition + speechSynthesis gia lap.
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
  const recInstances = [];
  class FakeMR {
    constructor(stream) { this.stream = stream; this.mimeType = "audio/webm"; this.ondataavailable = null; this.onstop = null; recInstances.push(this); }
    start() { if (this.ondataavailable) this.ondataavailable({ data: new w.Blob(["audio-fake"]) }); }
    stop() { if (this.onstop) this.onstop(); }
  }
  w.MediaRecorder = FakeMR;
  w.__mrInstances = recInstances;
  const speakCalls = [], cancelCalls = [];
  const voices = [
    { name: "Google tiếng Việt", lang: "vi-VN", voiceURI: "vi-voice" },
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
  const fetchCalls = [];
  w.__fetchCalls = fetchCalls;
  w.fetch = (url, init) => {
    const body = init && init.body ? JSON.parse(init.body) : {};
    fetchCalls.push({ url, body });
    if (String(url).includes("pronounce")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ transcript: "Hello world", score: 90, words: [], issues: [] }) });
    if (body.stream && opts.streamMode === "sse") {
      const chunks = ['data: {"text":"Hello "}\n', 'data: {"text":"world"}\n', 'data: {"done":true}\n'];
      let i = 0;
      const reader = { read: () => Promise.resolve(i < chunks.length ? { done: false, value: chunks[i++] } : { done: true, value: undefined }) };
      return Promise.resolve({ ok: true, body: { getReader: () => reader } });
    }
    if (body.stream && opts.streamMode === "fail") return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({ error: "stream" }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hello! I am Linh. Nice to meet you." }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // SUA r2 v304: loader ve cay that
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); // SUA r2 v304: loader ve cay that
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  // Qua man mo dau nhu nguoi dung that (26/10/2026): Bo qua (khach) -> chon Tieng Anh.
  // Khong qua buoc nay, man auth chan nen bam chat khong mo duoc bai, curLesson null.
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
  // ---- T1: heuristic cau ro y ----
  {
    const w = loadWindow({ loggedIn: true });
    const f = (t) => w.eval('chatLiveSentenceComplete(' + JSON.stringify(t) + ')');
    check("T1a cau hoan chinh co dau cau -> ro y", f("I like football.") === true);
    check("T1b cau hoan chinh khong dau cau, co vi ngu -> ro y", f("I am happy today") === true);
    check("T1c cau lung ket bang 'to' -> chua ro y", f("I want to") === false);
    check("T1d 'Hello' thieu vi ngu -> chua ro y", f("Hello") === false);
    check("T1e manh cau khong dong tu -> chua ro y", f("Hello my name") === false);
    check("T1f cau lung ket bang dau phay -> chua ro y", f("I like football,") === false);
  }

  // ---- T2: mic khoa khi AI dang noi, khong ngat loi ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    w.eval('chatVoiceState(curLesson).speaking = true');
    const st = w.eval('chatVoiceStatusText(curLesson)');
    check("T2a trang thai khi AI noi co 'AI đang nói' va khong co 'chen'", st.includes("AI đang nói") && !st.includes("chen"));
    const rec = w.__srInstances[0];
    rec.fire("I like football.", true);
    await tick(1500);
    check("T2b noi trong luc AI noi: khong gui, khong huy giong", w.__fetchCalls.length === 0 && w.__cancelCalls.length === 0);
    check("T2c khong con chu 'Đã ngắt lời' trong trang", !w.document.body.textContent.includes("Đã ngắt lời"));
  }

  // ---- T3/T4: cau ro y + ngung 1,2 giay thi gui; cau lung khong gui; khong gui som 700ms ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(800);
    check("T4 khong gui som 700ms: 800ms chua gui", w.__fetchCalls.length === 0);
    await tick(700);
    check("T3a cau ro y + ngung 1,2 giay thi gui dung cau", w.__fetchCalls.length >= 1 && w.__fetchCalls[0].body.message === "I like football.");
    const w2 = loadWindow({ loggedIn: true });
    openNative(w2); // DOI 30/10: tro chuyen doi sang trang rieng
    click(w2, '[data-chat="voice"]');
    const rec2 = w2.__srInstances[0];
    rec2.fire("I want to", false);
    await tick(2000);
    check("T3b cau lung + ngung 2 giay van chua gui", w2.__fetchCalls.length === 0);
  }

  // ---- T5: nhan giong live khoa tieng Anh ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("T5 nhan giong live dat en-US", w.__srInstances[0].lang === "en-US");
  }

  // ---- T6: englishOnly chi cho live, khong cho go tay ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(1600);
    const liveCall = w.__fetchCalls[0] || {};
    check("T6a live gui co englishOnly=true + huong dan chi tieng Anh", liveCall.body && liveCall.body.englishOnly === true && String(liveCall.body.context || "").includes("Answer ONLY in English"));
    const w2 = loadWindow({ loggedIn: true });
    openNative(w2); // DOI 30/10: tro chuyen doi sang trang rieng
    click(w2, '[data-chat="type"]');
    const inp = w2.document.querySelector("#chatInp");
    inp.value = "Hello";
    click(w2, "#chatSend");
    await tick(300);
    const typeCall = w2.__fetchCalls[0] || {};
    check("T6b go tay KHONG gui englishOnly, khong co huong dan chi tieng Anh", typeCall.body && typeCall.body.englishOnly !== true && !String(typeCall.body.context || "").includes("Answer ONLY in English"));
  }

  // ---- T7: streaming SSE hien dan, khong dung duong JSON ----
  {
    const w = loadWindow({ loggedIn: true, streamMode: "sse" });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(2000);
    const sc = w.__fetchCalls[0] || {};
    check("T7a live gui stream:true", sc.body && sc.body.stream === true);
    check("T7b tra loi qua SSE hien day du trong box", txt(w.document.querySelector("#chatBox")).includes("Hello world"));
  }

  // ---- T8: streaming loi -> roi ve JSON, phien khong hong ----
  {
    const w = loadWindow({ loggedIn: true, streamMode: "fail" });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(2000);
    check("T8a streaming loi van co tra loi qua JSON", txt(w.document.querySelector("#chatBox")).includes("Nice to meet you"));
    check("T8b co it nhat 2 lan goi (stream roi JSON)", w.__fetchCalls.length >= 2);
    check("T8c giao dien ghi ro dang dung duong du phong", txt(w.document.querySelector("#toast")).includes("đường trả cả câu cũ"));
  }

  // ---- T9: TTS live chi tieng Anh, 1 lan doc, xong mic mo lai ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    const rec = w.__srInstances[0];
    rec.fire("I like football.", false);
    await tick(2000);
    check("T9a live doc 1 lan duy nhat bang en-US, khong tach doan Viet", w.__speakCalls.length === 1 && w.__speakCalls[0].lang === "en-US");
    check("T9b sau khi AI noi xong trang thai la 'Đến lượt bạn nói'", txt(w.document.querySelector("#chatMicStatus")).includes("Đến lượt bạn nói"));
  }

  // ---- T10: loi chao live tieng Anh, go tay van song ngu ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("T10a loi chao live tieng Anh, khong co tieng Viet", txt(w.document.querySelector("#chatBox")).includes("only in English") && !txt(w.document.querySelector("#chatBox")).includes("tiếng Anh đơn giản là chính"));
    const w2 = loadWindow({ loggedIn: true });
    openNative(w2); // DOI 30/10: tro chuyen doi sang trang rieng
    click(w2, '[data-chat="type"]');
    check("T10b loi chao go tay van song ngu", txt(w2.document.querySelector("#chatBox")).includes("tiếng Anh đơn giản là chính"));
  }

  // ---- T11: khung live khong con chon giong Viet, van co chon giong Anh + nhan live ----
  {
    const w = loadWindow({ loggedIn: true });
    openNative(w);
    click(w, '[data-chat="voice"]');
    check("T11a khung live co chon giong Anh, khong con chon giong Viet", !!w.document.querySelector("#chatVoiceEn") && !w.document.querySelector("#chatVoiceVi"));
    check("T11b nhan giong live ghi ro chi tieng Anh", txt(w.document.querySelector("#chatVoiceLabel")).includes("chỉ tiếng Anh"));
  }

  console.log("\n== TỔNG LIVE TURNTAKING: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
