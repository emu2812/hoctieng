/* Test (CHI DOC): hotfix 6 — nguon am thanh thu hai cho ttsAudioFallback.
   CAP NHAT hotfix 8 (24/12): them mp3 cung nguon lam nguon 0, truoc Google 1.
   CAP NHAT 25/12 lo 2: chen mp3 repo hoctieng-audio lam nguon 1.
   - Thu tu: (0) mp3 cung nguon assets/audio/words/<lang>/<tu>.mp3, (1) mp3 repo
     hoctieng-audio (https://emu2812.github.io/hoctieng-audio/words/<lang>/<tu>.mp3),
     (2) Google 1 (translate.google.com), (3) Google 2 (translate.googleapis.com);
     ca 4 loi/treo -> toast + onend 1 lan. Cau dai >40 ky tu bo qua mp3 (ca web lan repo).
   - Nguon 1 (translate.google.com) loi (onerror/play bi tu choi) hoac treo (timeout)
     -> thu nguon 2 (translate.googleapis.com); nguon 2 loi/treo -> toast + onend 1 lan.
   - Nguon 1 phat duoc -> khong thu nguon 2. Bam lien 2 tu -> khong toast/onend gia.
   - Tuong thich hang so cu __TTS_AUDIO_TIMEOUT_MS (hotfix 5) khi khong co
     __TTS_AUDIO_SRC_TIMEOUT_MS.
   - fcSpeakWord (nut "Nghe lai") trong WebView khong API: nguon 1 loi -> nguon 2
     dung tu (dung truong hop Linh gap 20:39 24/12: toast bao loi sau khi bam Nghe lai).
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
let SS_MODE = "ok";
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

let audioPlayBehavior = "resolve"; // mac dinh khi host khong co trong ban do
let audioBehaviorByHost = {}; // hostname -> "resolve" | "reject" | "hang"
const AUDIOS = [];
w.Audio = function () {
  const self = this;
  self.src = ""; self.playCalls = 0; self.pauseCalls = 0;
  self.onended = null; self.onerror = null; self.onplaying = null; self.oncanplay = null;
  self.play = function () {
    self.playCalls++;
    let host = "";
    try { host = new URL(self.src).hostname; } catch (e) {}
    const beh = (audioBehaviorByHost && audioBehaviorByHost[host]) || audioPlayBehavior;
    if (beh === "reject") return Promise.reject(new Error("play blocked"));
    if (beh === "hang") return new Promise(function () {});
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
function clearAll() {
  UTT.length = 0; AUDIOS.length = 0; audioPlayBehavior = "resolve"; audioBehaviorByHost = {};
  /* QUAN TRONG: timer duoc tao bang setTimeout CUA WINDOW (jsdom) trong code da eval;
     clearTimeout CUA NODE o day khong huy duoc timer jsdom, nen timer cua case truoc co the
     ban trong case sau va chiem mat Audio singleton (da gay FAIL gia o case A). Reset bang
     w.eval de dung clearTimeout cua window + dung binding that cua code. */
  try { w.eval("try { if (__ttsAudioTimer) { clearTimeout(__ttsAudioTimer); __ttsAudioTimer = null; } } catch (e) {} try { __ttsAudio = null; } catch (e) {}"); } catch (e) {}
  try { const el = w.document.getElementById("toast"); if (el) el.textContent = ""; } catch (e) {}
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
/* Doi 1 dieu kien dung, kiem moi 5ms, toi da maxMs. Dung cho cac chuyen doi chay bang
   timer (jsdom timer co the lech so voi dong ho Node) thay vi sleep co dinh sat bien. */
async function waitFor(fn, maxMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) { try { if (fn()) return true; } catch (e) {} await sleep(5); }
  try { return !!fn(); } catch (e) { return false; }
}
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
w.__TTS_FALLBACK_MS = 50;
w.__TTS_AUDIO_SRC_TIMEOUT_MS = 60; // timeout moi nguon ngan de probe nhanh (that: 3000)

async function main() {
  if (loadErr) { console.log(R.join("\n")); process.exitCode = 1; return; }

  // (r1) Hoi quy: WebView + khong API -> nguon dau la mp3 cung nguon (hotfix 8), khong phai Google
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    w.ttsSpeak("curriculum", "en-US", 1, function () {});
    await sleep(20);
    const a = AUDIOS[0]; const url = a ? audioUrl(a) : null;
    log("R1 WebView + khong API: nguon dau la mp3 cung nguon", AUDIOS.length === 1 && !!url && url.hostname === "localhost" && url.pathname === "/assets/audio/words/en/curriculum.mp3", "audios=" + AUDIOS.length + " src=" + (a ? a.src : ""));
    log("R1 WebView + khong API: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
    restoreAPI();
  } catch (e) { log("R1", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (a) SUA 25/12 lo 2: mp3 cung nguon onerror -> repo audio; repo onerror -> Google 1, phat duoc thi khong toast
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // mp3 cung nguon loi (404)
    await sleep(20);
    const ur = a ? audioUrl(a) : null;
    log("A mp3 loi: chuyen sang repo audio (emu2812.github.io)", !!ur && ur.hostname === "emu2812.github.io" && ur.pathname === "/hoctieng-audio/words/en/hello.mp3", "src=" + (a ? a.src : ""));
    log("A mp3 loi: goi play lan 2 (repo)", a && a.playCalls === 2, "playCalls=" + (a ? a.playCalls : "?"));
    if (a && a.onerror) a.onerror(); // repo loi (404)
    await sleep(20);
    const url2 = a ? audioUrl(a) : null;
    log("A repo loi: chuyen sang Google 1 (translate.google.com)", !!url2 && url2.hostname === "translate.google.com" && url2.searchParams.get("q") === "hello", "src=" + (a ? a.src : ""));
    log("A repo loi: goi play lan 3 (Google 1)", a && a.playCalls === 3, "playCalls=" + (a ? a.playCalls : "?"));
    if (a && a.onplaying) a.onplaying(); // Google 1 dang phat
    await sleep(20);
    log("A Google 1 phat duoc: khong toast", toastText().indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(toastText()));
    log("A Google 1 phat duoc: chua goi onend", endedCount === 0, "endedCount=" + endedCount);
    if (a && a.onended) a.onended();
    await sleep(20);
    log("A Google 1 phat xong: onend dung 1 lan, khong toast", endedCount === 1 && toastText().indexOf("Không phát được âm thanh") === -1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("A", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (b) SUA 25/12 lo 2: mp3 treo (khong su kien) -> het timeout 60ms -> repo; repo treo -> het timeout -> Google 1; Google 1 treo -> het timeout -> Google 2
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    audioBehaviorByHost = { "translate.google.com": "hang", "translate.googleapis.com": "resolve" };
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(20);
    const a = AUDIOS[0];
    log("B mp3 treo: sau 20ms van o mp3 cung nguon", !!a && audioUrl(a).hostname === "localhost" && audioUrl(a).pathname === "/assets/audio/words/en/hello.mp3" && a.playCalls === 1, "src=" + (a ? a.src : ""));
    await waitFor(function () { return !!a && audioUrl(a).hostname === "emu2812.github.io"; }, 400);
    log("B mp3 treo: het timeout thi chuyen repo audio", !!a && audioUrl(a).hostname === "emu2812.github.io" && audioUrl(a).pathname === "/hoctieng-audio/words/en/hello.mp3", "src=" + (a ? a.src : ""));
    log("B mp3 treo: goi play lan 2 (repo)", a && a.playCalls === 2, "playCalls=" + (a ? a.playCalls : "?"));
    await waitFor(function () { return !!a && audioUrl(a).hostname === "translate.google.com"; }, 400);
    log("B repo treo: het timeout thi chuyen Google 1", !!a && audioUrl(a).hostname === "translate.google.com", "src=" + (a ? a.src : ""));
    log("B repo treo: goi play lan 3 (Google 1)", a && a.playCalls === 3, "playCalls=" + (a ? a.playCalls : "?"));
    await waitFor(function () { return !!a && audioUrl(a).hostname === "translate.googleapis.com"; }, 400);
    const url2 = a ? audioUrl(a) : null;
    log("B Google 1 treo: het timeout thi chuyen Google 2", !!url2 && url2.hostname === "translate.googleapis.com", "src=" + (a ? a.src : ""));
    log("B Google 1 treo: goi play lan 4 (Google 2)", a && a.playCalls === 4, "playCalls=" + (a ? a.playCalls : "?"));
    log("B Google 1 treo: chua toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()) + " endedCount=" + endedCount);
    if (a && a.onplaying) a.onplaying();
    await sleep(20);
    log("B Google 2 phat duoc: khong toast", toastText().indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(toastText()));
    restoreAPI();
  } catch (e) { log("B", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (c) SUA 25/12 lo 2: mp3 + repo treo (timeout) roi Google 1/2 play() bi tu choi -> toast dung 1 lan + onend 1 lan
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    audioBehaviorByHost = { "translate.google.com": "reject", "translate.googleapis.com": "reject" };
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await waitFor(function () { return toastText().indexOf("Không phát được âm thanh") !== -1; }, 800);
    const txt = toastText();
    log("C mp3/repo treo + ca 2 Google play bi tu choi: toast bao loi", txt.indexOf("Không phát được âm thanh") !== -1, "toast=" + JSON.stringify(txt));
    log("C mp3/repo treo + ca 2 Google play bi tu choi: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    await sleep(150);
    log("C mp3/repo treo + ca 2 Google play bi tu choi: khong goi onend lan 2", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("C", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (c2) SUA 25/12 lo 2: Ca 4 nguon onerror (thu cong) -> toast dung 1 lan + onend 1 lan
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // mp3 loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // repo loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 1 loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 2 loi
    await sleep(50);
    const txt = toastText();
    log("C2 ca 4 nguon onerror: toast bao loi", txt.indexOf("Không phát được âm thanh") !== -1, "toast=" + JSON.stringify(txt));
    log("C2 ca 4 nguon onerror: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    await sleep(150);
    log("C2 ca 4 nguon onerror: khong goi onend lan 2", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("C2", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (d) mp3 cung nguon phat duoc -> khong thu Google (hotfix 8)
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onplaying) a.onplaying(); // mp3 dang phat
    await sleep(20);
    log("D mp3 phat duoc: van o mp3 cung nguon, chi goi play 1 lan", !!a && audioUrl(a).hostname === "localhost" && audioUrl(a).pathname === "/assets/audio/words/en/hello.mp3" && a.playCalls === 1, "src=" + (a ? a.src : "") + " playCalls=" + (a ? a.playCalls : "?"));
    log("D mp3 phat duoc: khong toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()));
    if (a && a.onended) a.onended();
    await sleep(20);
    log("D mp3 phat xong: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("D", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (e) Bam lien 2 tu -> khong toast/onend gia, tu 2 bat dau lai tu mp3 cung nguon (hotfix 8)
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let ended1 = 0, ended2 = 0;
    w.ttsSpeak("one", "en-US", 1, function () { ended1++; });
    await sleep(10);
    w.ttsSpeak("two", "en-US", 1, function () { ended2++; });
    await sleep(15);
    const a = AUDIOS[0];
    log("E bam lien 2 tu: tu 2 bat dau lai tu mp3 cung nguon", !!a && audioUrl(a).hostname === "localhost" && audioUrl(a).pathname === "/assets/audio/words/en/two.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onplaying) a.onplaying(); // tu 2 dang phat
    await sleep(200);
    const txt = toastText();
    log("E bam lien 2 tu: khong goi onend cua tu 1", ended1 === 0, "ended1=" + ended1);
    log("E bam lien 2 tu: khong toast gia", txt.indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(txt));
    log("E bam lien 2 tu: tu 2 dang phat nen chua goi onend", ended2 === 0, "ended2=" + ended2);
    restoreAPI();
  } catch (e) { log("E", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (f) SUA 25/12 lo 2: Tuong thich hang so cu: chi co __TTS_AUDIO_TIMEOUT_MS=60, ca 4 treo -> toast sau ~240ms
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    try { delete w.__TTS_AUDIO_SRC_TIMEOUT_MS; } catch (e) {}
    w.__TTS_AUDIO_TIMEOUT_MS = 60;
    audioBehaviorByHost = { "translate.google.com": "hang", "translate.googleapis.com": "hang" };
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    const a = AUDIOS[0];
    await waitFor(function () { return !!a && audioUrl(a).hostname === "translate.googleapis.com"; }, 400);
    log("F hang so cu: sau timeout 1 (da chuyen nguon 2) chua toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()) + " endedCount=" + endedCount);
    await waitFor(function () { return toastText().indexOf("Không phát được âm thanh") !== -1; }, 400);
    log("F hang so cu: het 4 timeout thi toast + onend 1 lan", toastText().indexOf("Không phát được âm thanh") !== -1 && endedCount === 1, "toast=" + JSON.stringify(toastText()) + " endedCount=" + endedCount);
    w.__TTS_AUDIO_SRC_TIMEOUT_MS = 60;
    restoreAPI();
  } catch (e) { log("F", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (g) SUA 25/12 lo 2: fcSpeakWord (Nghe lai) WebView + khong API + mp3/repo/Google 1 loi -> Google 2 dung tu
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    try { w.state.fcMuted = false; } catch (e) {}
    w.fcSpeakWord({ bank: "en", card: { w: "teacher" } });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // mp3 loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // repo loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 1 loi (dung truong hop Linh gap 20:39)
    await sleep(20);
    const url2 = a ? audioUrl(a) : null;
    log("G Nghe lai + mp3/repo/Google 1 loi: chuyen Google 2, dung tu teacher", !!url2 && url2.hostname === "translate.googleapis.com" && url2.searchParams.get("q") === "teacher", "src=" + (a ? a.src : ""));
    log("G Nghe lai + mp3/repo/Google 1 loi: khong toast ngay", toastText().indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(toastText()));
    restoreAPI();
  } catch (e) { log("G", false, "ERR " + (e && e.message)); restoreAPI(); }

  const total = R.length - 1; // tru T0
  const fails = R.filter(x => x.indexOf("FAIL") === 0).length;
  console.log(R.join("\n"));
  console.log("TONG: " + total + " muc (khong tinh T0), FAIL=" + fails);
  process.exitCode = fails ? 1 : 0;
}

main();
