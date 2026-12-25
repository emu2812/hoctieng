/* Probe (CHI DOC): hotfix 5 — WebView Android khong co Web Speech API.
   CAP NHAT hotfix 8 (24/12): them mp3 cung nguon lam nguon 0, truoc Google 1.
   Thu tu: (0) mp3 cung nguon, (1) Google 1, (2) Google 2; ca 3 loi/treo -> toast.
   - ttsSpeak trong WebView phai di thang toi ttsAudioFallback, KHONG return som o
     `if (!hasSpeech)` (loi nay lam MOI tieng flashcard cam: tu phat khi hien the,
     "Nghe lai", phat sau khi tra loi — deu qua fcSpeakWord -> speakAuto -> ttsSpeak).
   - ttsAudioFallback co timeout: audio treo (khong onplaying/oncanplay, khong
     onended/onerror) thi bao toast + goi onend mot lan, khong goi onend hai lan.
   Nap index.html + config/content/content-new/g71 cua cay dang kiem
   (tren GA: stage /tmp/hoctieng-stage qua symlink /home/hatch/workspace/ielts-rebuild).
   Khong sua file nhap; chi doc + danh gia. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";

const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71Src = fs.readFileSync(BASE + "/g71_common.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.innerWidth = 360; w.innerHeight = 800;

let SS_VOICES = [];
let SS_MODE = "ok"; // "ok" | "silent" | "error"
const UTT = [];
const SS_STUB = {
  cancel() { UTT.push({ cancel: true }); },
  speak(u) {
    UTT.push({ text: String(u.text), lang: String(u.lang || ""), rate: u.rate, voice: (u.voice && u.voice.lang) || "" });
    if (SS_MODE === "ok") { try { if (u.onstart) u.onstart(); } catch (e) {} }
    else if (SS_MODE === "error") { try { if (u.onerror) u.onerror({ error: "not-allowed" }); } catch (e) {} }
  },
  getVoices() { return SS_VOICES.slice(); }
};
const UTT_STUB = function (t) { this.text = t; this.lang = ""; this.rate = 1; this.voice = null; this.onstart = null; this.onend = null; this.onerror = null; this.onboundary = null; };
w.speechSynthesis = SS_STUB;
w.SpeechSynthesisUtterance = UTT_STUB;
w.Element.prototype.scrollIntoView = function () {};
w.fetch = () => Promise.reject(new Error("no network in probe"));

let audioPlayBehavior = "resolve"; // "resolve" | "reject" | "hang"
const AUDIOS = [];
w.Audio = function () {
  const self = this;
  self.src = ""; self.playCalls = 0; self.pauseCalls = 0;
  self.onended = null; self.onerror = null; self.onplaying = null; self.oncanplay = null;
  self.play = function () {
    self.playCalls++;
    if (audioPlayBehavior === "reject") return Promise.reject(new Error("play blocked"));
    if (audioPlayBehavior === "hang") return new Promise(function () {});
    return Promise.resolve();
  };
  self.pause = function () { self.pauseCalls++; };
  self.removeAttribute = function (n) {};
  AUDIOS.push(self);
};
if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });

const R = [];
function log(name, ok, detail) { R.push((ok ? "PASS" : "FAIL") + " | " + name + " | " + (detail || "")); }
function utt() { return UTT.filter(x => !x.cancel); }
function clearAll() { UTT.length = 0; AUDIOS.length = 0; audioPlayBehavior = "resolve"; try { w.__ttsAudio = null; } catch (e) {} try { const el = w.document.getElementById("toast"); if (el) el.textContent = ""; } catch (e) {} /* toast() khong xoa textContent (chi an sau 3200ms) nen phai xoa tay giua cac case, neu khong toast cua case truoc lam nhiem case "khong toast" sau */ }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function audioUrl(a) { try { return new URL(a.src, "http://localhost/"); } catch (e) { return null; } } /* hotfix 8: base de URL tuong doi (mp3 cung nguon) phan tich duoc */
function toastText() { const el = w.document.getElementById("toast"); return el ? String(el.textContent || "") : ""; }
function setNoAPI() { try { delete w.speechSynthesis; } catch (e) {} try { delete w.SpeechSynthesisUtterance; } catch (e) {} }
function restoreAPI() { w.speechSynthesis = SS_STUB; w.SpeechSynthesisUtterance = UTT_STUB; }
function hasAPI() { return !!(w.speechSynthesis && w.SpeechSynthesisUtterance); }

const WV_UA = "Mozilla/5.0 (Linux; Android 13; TECNO SPARK 30C Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.0 Mobile Safari/537.36";
const DEFAULT_UA = String(w.navigator.userAgent || "");
function setUA(ua) { try { Object.defineProperty(w.navigator, "userAgent", { value: String(ua), configurable: true }); } catch (e) {} return String(w.navigator.userAgent || ""); }

let loadErr = null;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71Src + "\n" + inlines.join("\n") + "\n;window.CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : undefined);");
} catch (e) { loadErr = e; }
log("T0 load sources", !loadErr, loadErr ? String(loadErr && loadErr.stack || loadErr).slice(0, 300) : "eval OK");
w.__TTS_FALLBACK_MS = 50; // luoi an toan native ngan de probe nhanh
w.__TTS_AUDIO_TIMEOUT_MS = 60; // timeout audio ngan de probe nhanh (that: 5000)

async function main() {
  if (loadErr) { console.log(R.join("\n")); process.exitCode = 1; return; }

  // W1 (LOI CHINH): WebView UA + KHONG co Web Speech API -> ttsSpeak van goi Audio fallback
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    log("W1 setup: UA WebView + khong co API", String(w.navigator.userAgent || "").indexOf("; wv)") !== -1 && !hasAPI(), "ua has wv=" + (String(w.navigator.userAgent || "").indexOf("; wv)") !== -1) + " hasAPI=" + hasAPI());
    SS_VOICES = []; SS_MODE = "silent";
    let ended = false;
    w.ttsSpeak("curriculum", "en-US", 1, function () { ended = true; });
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("W1 WebView + khong API: goi Audio fallback (mp3 cung nguon, hotfix 8)", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/en/curriculum.mp3", "audios=" + AUDIOS.length + " src=" + (a ? a.src : "KHONG CO AUDIO"));
    log("W1 WebView + khong API: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
    log("W1 WebView + khong API: chua goi onend khi audio dang cho", ended === false, "ended=" + ended);
    restoreAPI();
  } catch (e) { log("W1", false, "ERR " + (e && e.message)); restoreAPI(); }

  // W2: duong flashcard "Nghe lai" (fcSpeakWord) — WebView + khong API -> Audio dung tu
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    try { w.state.fcMuted = false; } catch (e) {}
    w.fcSpeakWord({ bank: "en", card: { w: "curriculum" } });
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("W2 fcSpeakWord (Nghe lai) WebView + khong API: Audio dung tu (mp3 cung nguon, hotfix 8)", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/en/curriculum.mp3", "audios=" + AUDIOS.length + " src=" + (a ? a.src : ""));
    log("W2 fcSpeakWord: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
    restoreAPI();
  } catch (e) { log("W2", false, "ERR " + (e && e.message)); restoreAPI(); }

  // W2b: fcSpeakWord bank zh — WebView + khong API -> Audio tl=zh-CN, q dung chu Han
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    try { w.state.fcMuted = false; } catch (e) {}
    w.fcSpeakWord({ bank: "zh", card: { han: "谢谢" } });
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("W2b fcSpeakWord zh WebView + khong API: Audio mp3 cung nguon thu muc zh (hotfix 8, ma hoa kep)", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/zh/%25E8%25B0%25A2%25E8%25B0%25A2.mp3", "audios=" + AUDIOS.length + " src=" + (a ? a.src : ""));
    restoreAPI();
  } catch (e) { log("W2b", false, "ERR " + (e && e.message)); restoreAPI(); }

  // W3: duong tu phat (speakAuto) — WebView + khong API -> Audio dung tu
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    w.speakAuto("hello");
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("W3 speakAuto (tu phat) WebView + khong API: Audio dung tu (mp3 cung nguon, hotfix 8)", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/en/hello.mp3", "audios=" + AUDIOS.length + " src=" + (a ? a.src : ""));
    log("W3 speakAuto: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
    restoreAPI();
  } catch (e) { log("W3", false, "ERR " + (e && e.message)); restoreAPI(); }

  // W4: UA thuong + khong API -> GIU hanh vi cu (return, khong Audio — tranh jsdomError)
  try {
    clearAll(); setUA(DEFAULT_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let ended = false;
    w.ttsSpeak("curriculum", "en-US", 1, function () { ended = true; });
    await sleep(20);
    log("W4 UA thuong + khong API: khong goi Audio", AUDIOS.length === 0, "audios=" + AUDIOS.length);
    log("W4 UA thuong + khong API: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
    log("W4 UA thuong + khong API: van goi onend", ended === true, "ended=" + ended);
    restoreAPI();
  } catch (e) { log("W4", false, "ERR " + (e && e.message)); restoreAPI(); }

  // W5: audio treo (play khong tra loi, khong event) -> het timeout: toast + onend 1 lan
  // (hotfix 8: 3 nguon x 60ms = ~180ms moi toi toast, nen doi 300ms thay vi 150ms)
  try {
    clearAll(); setUA(DEFAULT_UA); restoreAPI();
    SS_VOICES = [{ lang: "fr-FR", name: "Google français", default: true }]; SS_MODE = "ok";
    audioPlayBehavior = "hang";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(300);
    const txt = toastText();
    log("W5 audio treo: het timeout thi toast bao loi", txt.indexOf("Không phát được âm thanh") !== -1, "toast=" + JSON.stringify(txt));
    log("W5 audio treo: goi onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    await sleep(120);
    log("W5 audio treo: khong goi onend lan 2", endedCount === 1, "endedCount=" + endedCount);
  } catch (e) { log("W5", false, "ERR " + (e && e.message)); }

  // W6: onplaying truoc timeout -> xoa timeout, khong toast, chua goi onend
  try {
    clearAll(); setUA(DEFAULT_UA); restoreAPI();
    SS_VOICES = [{ lang: "fr-FR", name: "Google français", default: true }]; SS_MODE = "ok";
    audioPlayBehavior = "hang";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onplaying) a.onplaying();
    await sleep(200);
    const txt = toastText();
    log("W6 onplaying truoc timeout: khong toast", txt.indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(txt));
    log("W6 onplaying truoc timeout: chua goi onend", endedCount === 0, "endedCount=" + endedCount);
  } catch (e) { log("W6", false, "ERR " + (e && e.message)); }

  // W7: onended truoc timeout -> onend dung 1 lan, khong toast, khong goi them
  try {
    clearAll(); setUA(DEFAULT_UA); restoreAPI();
    SS_VOICES = [{ lang: "fr-FR", name: "Google français", default: true }]; SS_MODE = "ok";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onended) a.onended();
    await sleep(150);
    const txt = toastText();
    log("W7 onended truoc timeout: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    log("W7 onended truoc timeout: khong toast", txt.indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(txt));
  } catch (e) { log("W7", false, "ERR " + (e && e.message)); }

  // W8: hotfix 2 giu nguyen — WebView + CO API + co voice khop -> van di thang Audio
  try {
    clearAll(); setUA(WV_UA); restoreAPI();
    SS_VOICES = [{ lang: "en-US", name: "Google US English", default: true }]; SS_MODE = "ok";
    w.ttsSpeak("curriculum", "en-US", 1, function () {});
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("W8 WebView + co API + co voice: van di thang Audio (mp3 cung nguon, hotfix 8)", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/en/curriculum.mp3", "audios=" + AUDIOS.length);
    log("W8 WebView + co API + co voice: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
  } catch (e) { log("W8", false, "ERR " + (e && e.message)); }

  // W9 (hoi quy): UA thuong + co API + co voice -> native, khong Audio
  try {
    clearAll(); setUA(DEFAULT_UA); restoreAPI();
    SS_VOICES = [{ lang: "en-US", name: "Google US English", default: true }]; SS_MODE = "ok";
    w.ttsSpeak("curriculum", "en-US", 1, function () {});
    await sleep(120);
    const u = utt();
    log("W9 UA thuong + co voice: native dung tu/giong", u.length === 1 && u[0].text === "curriculum" && u[0].voice === "en-US", "utt=" + JSON.stringify(u));
    log("W9 UA thuong + co voice: khong Audio", AUDIOS.length === 0, "audios=" + AUDIOS.length);
  } catch (e) { log("W9", false, "ERR " + (e && e.message)); }

  // W10 (hoi quy): UA thuong + co API + khong voice khop -> Audio, khong native
  // (hotfix 8: kiem o 20ms de src van o mp3 cung nguon; o 120ms timeout 60ms da day
  //  sang Google 1 nen kiem URL se phu thuoc thoi gian)
  try {
    clearAll(); setUA(DEFAULT_UA); restoreAPI();
    SS_VOICES = [{ lang: "fr-FR", name: "Google français", default: true }]; SS_MODE = "ok";
    w.ttsSpeak("curriculum", "en-US", 1, function () {});
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("W10 UA thuong + khong voice khop: Audio dung URL (mp3 cung nguon, hotfix 8)", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/en/curriculum.mp3", "audios=" + AUDIOS.length);
    log("W10 UA thuong + khong voice khop: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
  } catch (e) { log("W10", false, "ERR " + (e && e.message)); }

  // W11: WebView + khong API + audio onerror ca 3 nguon -> toast + onend 1 lan (hotfix 8)
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // mp3 loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 1 loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 2 loi
    await sleep(120);
    const txt = toastText();
    log("W11 WebView + khong API + audio loi: toast bao", txt.indexOf("Không phát được âm thanh") !== -1, "toast=" + JSON.stringify(txt));
    log("W11 WebView + khong API + audio loi: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("W11", false, "ERR " + (e && e.message)); restoreAPI(); }

  // W12: khoi phuc UA mac dinh -> native lai chay (chong ro ri UA)
  try {
    clearAll(); setUA(DEFAULT_UA); restoreAPI();
    SS_VOICES = [{ lang: "en-US", name: "Google US English", default: true }]; SS_MODE = "ok";
    w.ttsSpeak("curriculum", "en-US", 1, function () {});
    await sleep(120);
    const u = utt();
    log("W12 UA thuong tro lai: native dung tu", u.length === 1 && u[0].text === "curriculum", "utt=" + JSON.stringify(u));
    log("W12 UA thuong tro lai: khong Audio", AUDIOS.length === 0, "audios=" + AUDIOS.length);
  } catch (e) { log("W12", false, "ERR " + (e && e.message)); }

  // W13: bam lien 2 tu — timeout cua lan 1 phai bi huy, khong toast/onend gia
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let ended1 = 0, ended2 = 0;
    w.ttsSpeak("one", "en-US", 1, function () { ended1++; });
    await sleep(10);
    w.ttsSpeak("two", "en-US", 1, function () { ended2++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onplaying) a.onplaying(); // tu 2 dang phat -> xoa timeout cua no
    await sleep(200);
    const txt = toastText();
    log("W13 bam lien 2 tu: khong goi onend cua tu 1", ended1 === 0, "ended1=" + ended1);
    log("W13 bam lien 2 tu: khong toast gia tu timer mo coi", txt.indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(txt));
    log("W13 bam lien 2 tu: tu 2 dang phat nen chua goi onend", ended2 === 0, "ended2=" + ended2);
    restoreAPI();
  } catch (e) { log("W13", false, "ERR " + (e && e.message)); restoreAPI(); }

  const total = R.length - 1; // tru T0
  const fails = R.filter(x => x.indexOf("FAIL") === 0).length;
  console.log(R.join("\n"));
  console.log("TONG: " + total + " muc (khong tinh T0), FAIL=" + fails);
  process.exitCode = fails ? 1 : 0;
}

main();
