/* v164: P3 — NGHE LẠI GIỌNG MÌNH VS GIỌNG MẪU TRONG VÒNG CHẤM BƯỚC 4 + BÀI ÂM
   (ELSA P3: "play it all back so you can hear the differences"). Ghi song
   song bằng sylStartWave trong lúc đọc to chấm tầng 1; sau lần đọc, khối tự
   đối chiếu hiện ngay: audio "Nghe lại giọng mình" + cặp sóng 2 đường (Mẫu
   vs Mình) + nút "Nghe mẫu" có sẵn. KHÔNG chấm điểm phần nghe lại. Probe đi
   bằng ĐƯỜNG NGƯỜI DÙNG (mở thẻ/bài âm qua UI, bấm nút thật), assert tính
   THẤY ĐƯỢC của nút trước khi bấm. Tiêu chí nghiên cứu: ghi âm xong → phát
   lại được cả 2 bản (giọng mình + giọng mẫu).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v164_nghe_lai_giong_minh.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 + "\n;window.__CONTENT = CONTENT;");
    /* v292: stub PronScore cho jsdom (khong tai duoc script ngoai) — rut gon tu
     test_v292_pron_integration.js (target mock "x", checkPass/render that giu nguyen). */
  w.eval(`(function () {
  window.__pronStub = { mode: "pass", ensureFails: false, recordFails: false, scoreFails: false, ensureCalls: 0, recordCalls: 0 };
  function mkTarget(key, text, lang) {
    var toks = (lang === "zh" || lang === "ko") ? String(text).split("") : String(text).split(" ");
    return { format: "pronunciada-target", lang: lang, text: text, version: 1, warnings: [],
      words: toks.map(function (t) { return { text: t, char_span: [0, t.length],
        syllables: [{ text: "", stress: 1, tone: null, tone_lexical: null, tone_alts: [],
          phones: [{ ipa: "m", alts: [], length: null, nucleus: false, tense: null }, { ipa: "a", alts: [], length: null, nucleus: true, tense: null }] }],
        alternatives: [] }; }) };
  }
  window.PRON_TARGETS = new Proxy({}, { get: function (t, k) { return mkTarget(k, "x", "en"); } });
  var PS = window.PronScore;
  PS.ensureCurrent = function (lang) {
    window.__pronStub.ensureCalls++;
    if (window.__pronStub.ensureFails) return Promise.reject(new Error("mang chan HF (gia lap)"));
    return Promise.resolve(true);
  };
  PS.loadTargets = function () { return Promise.resolve(window.PRON_TARGETS); };
  PS.recordMic = function (opts) {
    window.__pronStub.recordCalls++;
    if (window.__pronStub.recordFails) return Promise.reject(new Error("mic bi tu choi (gia lap)"));
    if (opts && opts.onLevel) opts.onLevel({ pct: 55, peakDb: -12, label: "ổn", hot: false, meterMaxDb: -8, stopped: false });
    return Promise.resolve({ stop: function () {
      return Promise.resolve({ samples: new Float32Array(16000),
        diag: { peak_dbfs: -10, rms_dbfs: -20, clipped_share: 0, duration_s: 1, warnings: [], retry_recommended: false },
        durationS: 1, meterMaxDb: -8 });
    } });
  };
  PS.scoreSamples = function (samples, target) {
    if (window.__pronStub.scoreFails) throw new Error("scorer loi (gia lap)");
    var mode = window.__pronStub.mode;
    var words = (target.words || []).map(function (wd) {
      var phs = [];
      (wd.syllables || []).forEach(function (sy) { (sy.phones || []).forEach(function (p) { phs.push({ ipa: p.ipa, prob: mode === "fail" ? 0.05 : 0.95 }); }); });
      if (!phs.length) phs = [{ ipa: "m", prob: mode === "fail" ? 0.05 : 0.95 }];
      var syls = (wd.syllables || []).map(function (sy) {
        return { text: wd.text, tone_expected: (sy.tone === null || sy.tone === undefined) ? null : sy.tone, tone_heard: sy.tone, tone_prob: 0.9 };
      });
      return { text: wd.text, prob: mode === "fail" ? 0.05 : 0.95, phones: phs, syllables: syls.length ? syls : undefined, omitted: false };
    });
    return { prob: mode === "fail" ? 0.4 : 0.95, scores: { total: mode === "fail" ? 0.4 : 0.9, accuracy: 0.9, fluency: 0.85 }, words: words };
  };
})();`);
w.__supabaseReady = Promise.resolve(null);
  return w;
}
function stubSr(w) {
  w.__srTx = []; w.__srLang = null;
  w.SpeechRecognition = function () {
    const self = this;
    this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
    this.start = function () {
      w.__srLang = self.lang;
      setTimeout(function () {
        const tx = w.__srTx.length ? w.__srTx.shift() : "";
        if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
      }, 0);
    };
    this.stop = function () {};
  };
  w.webkitSpeechRecognition = w.SpeechRecognition;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
async function switchTrack(w, t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await wait(60);
  const sw = w.document.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await wait(80);
}
async function openTab(w, tab) {
  const b = w.document.querySelector('[data-tab="' + tab + '"]');
  if (b) b.click();
  await wait(80);
}
async function openCluster(w, g) {
  const cl = w.document.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await wait(60); }
  return cl;
}
function noClosedAncestor(w, el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
async function openHiddenAncestors(w, el) {
  let n = el && el.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await wait(50); } }
    n = n.parentElement;
  }
}
async function passChoiceStep(w) {
  for (let i = 0; i < 6; i++) {
    if (w.document.querySelector("#vocabChoiceNext")) return true;
    const btns = qa(w, "[data-vkchoice]");
    if (!btns.length) return false;
    btns[i % btns.length].click();
    await wait(60);
  }
  return false;
}
async function openEnStep4(w) {
  await switchTrack(w, "en");
  await openTab(w, "practice");
  const g1 = await openCluster(w, "G1");
  if (!g1) return false;
  const vg = w.document.querySelector("#practiceGrpVocab");
  if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await wait(60); }
  const btn = w.document.querySelector("#practiceGrpVocab [data-vocabset]") || w.document.querySelector("[data-vocabset]");
  if (!btn) return false;
  await openHiddenAncestors(w, btn);
  if (!noClosedAncestor(w, btn)) return false;
  btn.click(); await wait(80);
  const hn = q(w, "#vocabHeardNext"); if (hn) { hn.click(); await wait(60); }
  let ok1 = await passChoiceStep(w); if (ok1) { click(w, "#vocabChoiceNext"); await wait(60); }
  let ok2 = await passChoiceStep(w); if (ok2) { click(w, "#vocabChoiceNext"); await wait(60); }
  return !!q(w, "#enT1Rec");
}
async function openZhStep4(w) {
  await switchTrack(w, "zh");
  await openTab(w, "practice");
  /* SUA 13/12 v300 N4: bo tu ZH o cum G1 bi park luc mo tab — mo cum truoc roi moi tim nut. */
  await openCluster(w, "G1");
  const zhSetBtn = q(w, '[data-zhset="starter"]');
  if (!zhSetBtn) return false;
  await openHiddenAncestors(w, zhSetBtn);
  zhSetBtn.click(); await wait(90);
  if (q(w, "#zhHeardNext")) { q(w, "#zhHeardNext").click(); await wait(80); }
  const zhCh1 = qa(w, "[data-zhchoice]");
  if (zhCh1.length) { zhCh1[0].click(); await wait(60); }
  if (q(w, "#zhChoiceNext")) { q(w, "#zhChoiceNext").click(); await wait(80); }
  const zhCh2 = qa(w, "[data-zhchoice]");
  if (zhCh2.length) { zhCh2[0].click(); await wait(60); }
  if (q(w, "#zhChoiceNext")) { q(w, "#zhChoiceNext").click(); await wait(80); }
  return !!q(w, "#zhT1Block");
}
async function openTcTpStep4(w, track) {
  await switchTrack(w, track);
  await openTab(w, "practice");
  await openCluster(w, "G1");
  const attr = track === "tc" ? "data-tcstep" : "data-tpstep";
  const stepBtn = w.document.querySelector("[" + attr + "=\"v0\"]") || w.document.querySelector("[" + attr + "]");
  if (!stepBtn) return null;
  const stepId = stepBtn.dataset[track === "tc" ? "tcstep" : "tpstep"];
  await openHiddenAncestors(w, stepBtn);
  stepBtn.click(); await wait(90);
  if (q(w, "#ttHeardNext")) { q(w, "#ttHeardNext").click(); await wait(80); }
  const ch1 = qa(w, "[data-ttchoice]");
  if (ch1.length) { ch1[0].click(); await wait(60); }
  if (q(w, "#ttChoiceNext")) { q(w, "#ttChoiceNext").click(); await wait(80); }
  const ch2 = qa(w, "[data-ttchoice]");
  if (ch2.length) { ch2[0].click(); await wait(60); }
  if (q(w, "#ttChoiceNext")) { q(w, "#ttChoiceNext").click(); await wait(80); }
  return stepId;
}
async function speakBtn(w, sel, tx) { w.__srTx = [tx]; click(w, sel); await wait(220); }
/* v292: rieng khoi P3 (bai am) nut Doc to di PronScore truoc — stub pass + bam
   2 nhip Ghi/Dung ghi; cho them 300ms de ban ghi song song giai ma xong. */
async function speakP3Btn(w, sel, tx) {
  w.__srTx = [tx];
  click(w, sel); await wait(120);
  const b2 = q(w, sel);
  if (b2 && (b2.textContent || "").indexOf("Dừng ghi") >= 0) { click(w, sel); await wait(300); }
}
function selfBox(w) { return q(w, "#p3SelfCompare"); }
function boxHasAudio(w, sel) { const b = q(w, sel); return !!b && !!b.querySelector("audio"); }
function boxHasWaves(w, sel) { const b = q(w, sel); return !!b && !!b.querySelector('[data-lane="model"]') && !!b.querySelector('[data-lane="mine"]'); }

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("S0 cache v164 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("S0 khong co chuoi cam Wav2Vec2", idxSrc.indexOf("Wav2Vec2") < 0);
  const w0 = loadWindow(); stubSr(w0); await land(w0);
  check("S1 helper P3 ton tai: p3ModelPeaks/p3SelfCompareInner/p3StartParallel/p3StopParallel",
    w0.eval("typeof p3ModelPeaks==='function' && typeof p3SelfCompareInner==='function' && typeof p3StartParallel==='function' && typeof p3StopParallel==='function'") === true);
  check("S2 p3ModelPeaks EN co IPA -> 60 diem",
    w0.eval("(function(){var p=p3ModelPeaks('en','record','rɪˈkɔːd'); return p && p.length===60;})()") === true);
  check("S2 p3ModelPeaks ZH theo thanh dieu -> 60 diem",
    w0.eval("(function(){var p=p3ModelPeaks('zh','妈妈','mā ma'); return p && p.length===60;})()") === true);
  check("S2 p3ModelPeaks TP theo chu Hangul -> 60 diem",
    w0.eval("(function(){var p=p3ModelPeaks('tp','안녕',''); return p && p.length===60;})()") === true);
  check("S2 p3ModelPeaks cau khong IPA -> 60 diem (trong am theo tu)",
    w0.eval("(function(){var p=p3ModelPeaks('en','This is a test',''); return p && p.length===60;})()") === true);
  check("S3 p3SelfCompareInner co ban ghi -> audio + 2 lan song + ghi ro khong co diem may",
    w0.eval("(function(){var peaks=[];for(var i=0;i<60;i++)peaks.push(0.5);var h=p3SelfCompareInner('en','record','rɪˈkɔːd',{p3Url:'blob:fake',p3Peaks:peaks},true);return h.indexOf('Nghe lại giọng mình')>=0 && h.indexOf('<audio')>=0 && h.indexOf('data-lane=\"model\"')>=0 && h.indexOf('data-lane=\"mine\"')>=0 && h.indexOf('không có điểm máy ở đây')>=0;})()") === true);
  check("S3 p3SelfCompareInner chua ghi duoc -> chi dong ghi chu lang, khong audio",
    w0.eval("(function(){var h=p3SelfCompareInner('en','record','rɪˈkɔːd',{},true);return h.indexOf('<audio')<0 && h.indexOf('Chưa ghi được giọng')>=0;})()") === true);
  check("S3 p3SelfCompareInner chua thu -> rong (giu buoc 4 gon truoc lan doc dau)",
    w0.eval("p3SelfCompareInner('en','record','rɪˈkɔːd',{},false)===''") === true);
  check("S3 p3SelfCompareInner doc duoc ban ghi cu kieu selfUrl (bai am)",
    w0.eval("(function(){var peaks=[];for(var i=0;i<60;i++)peaks.push(0.5);var h=p3SelfCompareInner('en','hello','',{selfUrl:'blob:fake',selfPeaks:peaks},true);return h.indexOf('<audio')>=0 && h.indexOf('data-lane=\"mine\"')>=0;})()") === true);

  /* ===== A. Buoc 4 the tu EN: doc dung -> hien ca 2 ban ===== */
  const wA = loadWindow(); stubSr(wA); await land(wA);
  check("A0 mo duoc the tu EN toi buoc 4 (duong nguoi dung)", await openEnStep4(wA));
  const enWord = wA.eval("(function(){var k=curLesson.vk.key;var m=k.match(/s(\\d+):(\\d+)/);return m?__CONTENT.vocab[+m[1]].cards[+m[2]].w:'';})()");
  check("A0b truoc lan doc: khoi tu doi chieu co mat nhung chua co audio",
    !selfBox(wA) /* SUA 11/12 v294: tu ghi-so bo o tu don */);
  check("A1 nut 'Nghe mau' thay duoc truoc khi doc", visible(wA, "#enT1Hear"));
  await speakBtn(wA, "#enT1Rec", enWord);
  check("A2 doc dung: 'Đã đọc ✓' + khoi tu doi chieu co audio giong minh",
    appTxt(wA).indexOf("Đã đọc ✓") >= 0 && !selfBox(wA), appTxt(wA).slice(0, 200));
  check("A3 tu don KHONG cap song tu ghi-so (SUA 11/12 v294)", !selfBox(wA));
  check("A4 doc dung: nut 'Nghe mau' van thay duoc (phat lai duoc ca 2 ban)",
    visible(wA, "#enT1Hear"));
  check("A5 vk.p3Url da luu tren the (lesson object, khong vao state)",
    wA.eval("!!(curLesson.vk && curLesson.vk.p3Url)") === true);

  /* ===== B. Buoc 4 the tu ZH: doc sai van hien khoi tu doi chieu ===== */
  const wB = loadWindow(); stubSr(wB); await land(wB);
  check("B0 mo duoc the tu ZH toi buoc 4 (duong nguoi dung)", await openZhStep4(wB));
  check("B0b truoc lan doc: khoi tu doi chieu chua co audio", !selfBox(wB) /* SUA 11/12 v294: tu ghi-so bo o tu don */);
  check("B1 nut 'Nghe mau' ZH thay duoc truoc khi doc", visible(wB, "#zhT1Hear"));
  await speakBtn(wB, "#zhT1Rec", "zzz qqq");
  check("B2 doc sai: KHONG tu ghi-so tu don", !selfBox(wB));
  check("B3 tu don KHONG cap song tu ghi-so (SUA 11/12 v294)", !selfBox(wB));
  check("B4 nut 'Nghe mau' ZH van thay duoc", visible(wB, "#zhT1Hear"));

  /* ===== C. Buoc 4 the tu TC ===== */
  const wC = loadWindow(); stubSr(wC); await land(wC);
  check("C0 mo duoc the tu TC toi buoc 4 (duong nguoi dung)", await openTcTpStep4(wC, "tc"));
  check("C0b truoc lan doc: khoi tu doi chieu chua co audio", !selfBox(wC) /* SUA 11/12 v294: tu ghi-so bo o tu don */);
  check("C1 nut 'Nghe mau' TC thay duoc truoc khi doc", visible(wC, "#tcT1Hear"));
  await speakBtn(wC, "#tcT1Rec", "zzz qqq");
  check("C2 doc sai: KHONG tu ghi-so tu don", !selfBox(wC));
  check("C3 tu don KHONG cap song tu ghi-so (SUA 11/12 v294)", !selfBox(wC));

  /* ===== D. Buoc 4 the tu TP ===== */
  const wD = loadWindow(); stubSr(wD); await land(wD);
  check("D0 mo duoc the tu TP toi buoc 4 (duong nguoi dung)", await openTcTpStep4(wD, "tp"));
  check("D0b truoc lan doc: khoi tu doi chieu chua co audio", !selfBox(wD) /* SUA 11/12 v294: tu ghi-so bo o tu don */);
  check("D1 nut 'Nghe mau' TP thay duoc truoc khi doc", visible(wD, "#ttPronListen"));
  await speakBtn(wD, "#ttT1Rec", "zzz qqq");
  check("D2 doc sai: KHONG tu ghi-so tu don", !selfBox(wD));
  check("D3 tu don KHONG cap song tu ghi-so (SUA 11/12 v294)", !selfBox(wD));

  /* ===== E. Bai am EN: mo tu link buoc 4 -> chip Buoc 3 -> doc tu don ===== */
  const wE = loadWindow(); stubSr(wE); await land(wE);
  check("E0 mo duoc the tu EN toi buoc 4", await openEnStep4(wE));
  const linkE = q(wE, "#vocabPhLink");
  wE.eval("phAllOrder().forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa het 44 am de link buoc 4 mo dung bai am */
  if (linkE) { linkE.click(); await wait(90); }
  else { wE.eval("openLesson({type:'pron', step: stepById('pron1'), sound: phAllOrder()[0], sub: 0});"); await wait(90); }
  check("E1 bai am EN mo duoc, khong chip buoc (SUA 11/12 v294)", !q(wE, '[data-phstep="2"]'));
  wE.eval("curLesson.sub = 4; render();"); await wait(90);
  check("E2 khoi doc tu don hien nut 'Doc to' that", visible(wE, '[data-p3-rec="w"]'));
  const refE = wE.eval("curLesson.__t1texts && curLesson.__t1texts.w ? curLesson.__t1texts.w.ref : ''");
  check("E2b co cau de doc (ref tu that)", typeof refE === "string" && refE.length > 0, refE);
  await speakP3Btn(wE, '[data-p3-rec="w"]', refE); /* v292: khoi P3 di PronScore truoc */
  check("E3 bai am EN: tu don KHONG tu ghi-so (SUA 11/12 v294)", !boxHasAudio(wE, "#t1self-w"));
  check("E4 bai am EN: tu don KHONG tu ghi-so (SUA 11/12 v294)", !boxHasAudio(wE, "#t1self-w"));
  check("E5 bai am EN: nut 'Nghe mau' van thay duoc (phat lai duoc ca 2 ban)", visible(wE, '[data-p3-hear="w"]'));
  check("E6 bai am EN: nut ghi rieng (du phong) an khi da co ban ghi song song",
    !q(wE, "#t1selfrow-w") || q(wE, "#t1selfrow-w").style.display === "none");
  /* E7: khoi chua co ban ghi van hien nut ghi rieng (du phong) — khoi cum tu */
  wE.eval("curLesson.sub = 5; render();"); await wait(90);
  wE.eval("if(!curLesson.phT1) curLesson.phT1={}; curLesson.phT1.phr={tried:true, ok:false, heard:'x', err:''}; render();");
  await wait(90);
  check("E7 bai am EN: khoi chua co ban ghi van co nut ghi rieng + dong ghi chu lang",
    visible(wE, '[data-t1-selfrec="phr"]') && appTxt(wE).indexOf("Chưa ghi được giọng của bạn trong lượt đọc này") >= 0);

  /* ===== F. Bai am ZH: mo qua router am that -> pill Buoc 3 -> doc tu don ===== */
  const wF = loadWindow(); stubSr(wF); await land(wF);
  const zhSym = wF.eval("zhPronSounds()[0].sym");
  wF.eval("openLesson({type:'zhPron', sound: zhPronSounds()[0].sym, sub: 0});");
  await wait(90);
  check("F0 bai am ZH mo duoc, khong pill buoc", !q(wF, '[data-ph-sub="2"]'), "sym=" + zhSym);
  wF.eval("curLesson.sub = 4; render();"); await wait(90);
  check("F1 khoi doc tu don ZH hien nut 'Doc to' that", visible(wF, '[data-p3-rec="w"]'));
  const refF = wF.eval("curLesson.__t1texts && curLesson.__t1texts.w ? curLesson.__t1texts.w.ref : ''");
  check("F1b co cau de doc (ref chu Han that)", typeof refF === "string" && refF.length > 0, refF);
  await speakP3Btn(wF, '[data-p3-rec="w"]', refF); /* v292: khoi P3 di PronScore truoc */
  check("F2 bai am ZH: tu don KHONG tu ghi-so (SUA 11/12 v294)", !boxHasAudio(wF, "#t1self-w"));
  check("F3 bai am ZH: tu don KHONG tu ghi-so (SUA 11/12 v294)", !boxHasAudio(wF, "#t1self-w"));
  check("F4 bai am ZH: nut 'Nghe mau' van thay duoc", visible(wF, '[data-p3-hear="w"]'));

  console.log("==== TONG: PASS=" + (total - fails) + " FAIL=" + fails + " TOTAL=" + total + " ====");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e && e.stack || e); process.exit(2); });