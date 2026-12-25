/* Test (CHI DOC): hotfix 8 — mp3 cung nguon truoc trong ttsAudioFallback.
   CAP NHAT 25/12 lo 2: chen mp3 repo hoctieng-audio lam nguon 1.
   - Thu tu nguon: (0) mp3 cung nguon assets/audio/words/<lang>/<tu ma hoa>.mp3
     (chi khi text ngan <=40 ky tu va lang en/zh/ko), (1) mp3 repo hoctieng-audio
     (https://emu2812.github.io/hoctieng-audio/words/<lang>/<tu>.mp3),
     (2) Google nguon 1 (translate.google.com), (3) Google nguon 2
     (translate.googleapis.com); ca 4 loi/treo -> toast + onend 1 lan.
   - Tu co mp3 cung nguon -> phat mp3, KHONG goi Google. Tu chua co mp3 (404/onerror)
     -> roi xuong repo, repo 404 -> Google nhu cu. Ten file dung quy uoc encodeURIComponent(
     tu.trim().toLowerCase()): "one hundred" -> one%20hundred.mp3, "café" ->
     caf%C3%A9.mp3, " Teacher " -> teacher.mp3.
   - Cau dai (>40 ky tu) bo qua buoc mp3, bat dau tu Google 1. Bam lien 2 tu ->
     khong toast/onend gia. Hoi quy: trinh duyet thuong + co voice -> native;
     trinh duyet thuong + khong API -> giu hanh vi cu (khong Audio, goi onend).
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

let audioPlayBehavior = "resolve";
let audioBehaviorByHost = {};
const AUDIOS = [];
w.Audio = function () {
  const self = this;
  self.src = ""; self.playCalls = 0; self.pauseCalls = 0;
  self.onended = null; self.onerror = null; self.onplaying = null; self.oncanplay = null;
  self.play = function () {
    self.playCalls++;
    let host = "";
    try { host = new URL(self.src, "http://localhost/").hostname; } catch (e) {}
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
  /* Timer duoc tao bang setTimeout CUA WINDOW (jsdom) trong code da eval; clearTimeout
     CUA NODE khong huy duoc timer jsdom, nen reset bang w.eval (bai hoc hotfix 6). */
  try { w.eval("try { if (__ttsAudioTimer) { clearTimeout(__ttsAudioTimer); __ttsAudioTimer = null; } } catch (e) {} try { __ttsAudio = null; } catch (e) {}"); } catch (e) {}
  try { const el = w.document.getElementById("toast"); if (el) el.textContent = ""; } catch (e) {}
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function waitFor(fn, maxMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) { try { if (fn()) return true; } catch (e) {} await sleep(5); }
  try { return !!fn(); } catch (e) { return false; }
}
function audioUrl(a) { try { return new URL(a.src, "http://localhost/"); } catch (e) { return null; } }
function isLocal(a) { const u = audioUrl(a); return !!u && u.pathname.indexOf("/assets/audio/words/") === 0; }
function localPath(a) { const u = audioUrl(a); return u ? u.pathname : ""; }
function toastText() { const el = w.document.getElementById("toast"); return el ? String(el.textContent || "") : ""; }
function setNoAPI() { try { delete w.speechSynthesis; } catch (e) {} try { delete w.SpeechSynthesisUtterance; } catch (e) {} }
function restoreAPI() { w.speechSynthesis = SS_STUB; w.SpeechSynthesisUtterance = UTT_STUB; }

const WV_UA = "Mozilla/5.0 (Linux; Android 13; TECNO SPARK 30C Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.0 Mobile Safari/537.36";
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

  // (S1) WebView + khong API, tu "teacher" (co mp3 lo 1) -> nguon dau la mp3 cung nguon
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(20);
    const a = AUDIOS[0];
    log("S1 tu co mp3: nguon dau la mp3 cung nguon", AUDIOS.length === 1 && !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/teacher.mp3", "audios=" + AUDIOS.length + " src=" + (a ? a.src : ""));
    log("S1 tu co mp3: chi goi play 1 lan, chua toast/chua onend", !!a && a.playCalls === 1 && toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "playCalls=" + (a ? a.playCalls : "?"));
    restoreAPI();
  } catch (e) { log("S1", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S2) mp3 cung nguon phat duoc -> khong toast; phat xong -> onend dung 1 lan
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("student", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onplaying) a.onplaying(); // mp3 dang phat
    await sleep(20);
    log("S2 mp3 phat duoc: van o mp3 cung nguon, khong toast, chua onend", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/student.mp3" && toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "src=" + (a ? a.src : ""));
    if (a && a.onended) a.onended();
    await sleep(20);
    log("S2 mp3 phat xong: onend dung 1 lan, khong toast, khong goi Google", endedCount === 1 && toastText().indexOf("Không phát được âm thanh") === -1 && a.playCalls === 1, "endedCount=" + endedCount + " playCalls=" + (a ? a.playCalls : "?"));
    restoreAPI();
  } catch (e) { log("S2", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S3) SUA 25/12 lo 2: mp3 cung nguon 404 (onerror) -> repo audio, repo 404 -> Google 1, phat duoc thi khong toast
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // mp3 web 404
    await sleep(20);
    const ur = a ? audioUrl(a) : null;
    log("S3 mp3 404: roi xuong repo audio (emu2812.github.io/hoctieng-audio/words/en/teacher.mp3)", !!ur && ur.hostname === "emu2812.github.io" && ur.pathname === "/hoctieng-audio/words/en/teacher.mp3", "src=" + (a ? a.src : ""));
    log("S3 mp3 404: goi play lan 2 (repo)", !!a && a.playCalls === 2, "playCalls=" + (a ? a.playCalls : "?"));
    if (a && a.onerror) a.onerror(); // repo 404 (repo chua co file / chua tao)
    await sleep(20);
    const u1 = a ? audioUrl(a) : null;
    log("S3 repo 404: roi xuong Google 1 (translate.google.com), dung tu", !!u1 && u1.hostname === "translate.google.com" && u1.searchParams.get("q") === "teacher", "src=" + (a ? a.src : ""));
    log("S3 repo 404: goi play lan 3 (Google 1)", !!a && a.playCalls === 3, "playCalls=" + (a ? a.playCalls : "?"));
    if (a && a.onplaying) a.onplaying(); // Google 1 dang phat
    await sleep(20);
    log("S3 Google 1 phat duoc: khong toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()));
    if (a && a.onended) a.onended();
    await sleep(20);
    log("S3 Google 1 phat xong: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("S3", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S4) SUA 25/12 lo 2: Tu KHONG co mp3 (curriculum, ngoai lo 1) -> thu mp3 web (404) -> repo (404) -> Google 1
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("curriculum", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    log("S4 tu chua co mp3: nguon dau van thu mp3 cung nguon", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/curriculum.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // mp3 web 404
    await sleep(20);
    const ur = a ? audioUrl(a) : null;
    log("S4 tu chua co mp3: 404 roi xuong repo audio, dung tu", !!ur && ur.hostname === "emu2812.github.io" && ur.pathname === "/hoctieng-audio/words/en/curriculum.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // repo 404
    await sleep(20);
    const u1 = a ? audioUrl(a) : null;
    log("S4 tu chua co mp3: repo 404 roi xuong Google 1, dung tu", !!u1 && u1.hostname === "translate.google.com" && u1.searchParams.get("q") === "curriculum", "src=" + (a ? a.src : ""));
    if (a && a.onplaying) a.onplaying();
    await sleep(20);
    log("S4 Google 1 phat duoc: khong toast", toastText().indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(toastText()));
    restoreAPI();
  } catch (e) { log("S4", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S5) SUA 25/12 lo 2: Ca 4 nguon loi (mp3 onerror -> repo onerror -> Google 1 onerror -> Google 2 onerror) -> toast 1 lan + onend 1 lan
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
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
    log("S5 ca 4 nguon loi: toast bao loi", txt.indexOf("Không phát được âm thanh") !== -1, "toast=" + JSON.stringify(txt));
    log("S5 ca 4 nguon loi: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    await sleep(150);
    log("S5 ca 4 nguon loi: khong goi onend lan 2", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("S5", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S6) SUA 25/12 lo 2: mp3 treo (khong su kien) -> het timeout 60ms -> repo audio; repo 404 -> Google 1, phat duoc thi khong toast
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(20);
    const a = AUDIOS[0];
    log("S6 mp3 treo: sau 20ms van o mp3 cung nguon", !!a && isLocal(a) && a.playCalls === 1, "src=" + (a ? a.src : ""));
    await waitFor(function () { return !!a && audioUrl(a).hostname === "emu2812.github.io"; }, 400);
    const ur = a ? audioUrl(a) : null;
    log("S6 mp3 treo: het timeout thi chuyen repo audio", !!ur && ur.hostname === "emu2812.github.io" && ur.pathname === "/hoctieng-audio/words/en/teacher.mp3", "src=" + (a ? a.src : ""));
    log("S6 mp3 treo: chua toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()));
    if (a && a.onerror) a.onerror(); // repo 404
    await sleep(20);
    const u1 = a ? audioUrl(a) : null;
    log("S6 repo 404: roi xuong Google 1", !!u1 && u1.hostname === "translate.google.com", "src=" + (a ? a.src : ""));
    if (a && a.onplaying) a.onplaying();
    await sleep(20);
    log("S6 Google 1 phat duoc: khong toast", toastText().indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(toastText()));
    restoreAPI();
  } catch (e) { log("S6", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S7) Ten file dung quy uoc — MA HOA KEP (SUA 25/12): ten file chua "%20" that
  // ("one hundred" -> file "one%20hundred.mp3") nen URL phai la one%2520hundred.mp3
  // de server giai ma 1 lan ve dung ten file; ma hoa don (%20) giai thanh khoang
  // trang -> 404 (da kiem live: wash%20the%20car -> 404, wash%2520the%2520car -> 200).
  // Tuong tu "café" -> file caf%C3%A9.mp3 nen URL la caf%25C3%25A9.mp3.
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    w.ttsSpeak("one hundred", "en-US", 1, function () {});
    await sleep(15);
    const a1 = AUDIOS[0];
    log("S7 'one hundred': ten file one%20hundred.mp3 (URL kep one%2520hundred.mp3)", !!a1 && localPath(a1) === "/assets/audio/words/en/one%2520hundred.mp3", "src=" + (a1 ? a1.src : ""));
    clearAll();
    w.ttsSpeak("café", "en-US", 1, function () {});
    await sleep(15);
    const a2 = AUDIOS[0];
    log("S7 'café': ten file caf%C3%A9.mp3 (URL kep caf%25C3%25A9.mp3)", !!a2 && localPath(a2) === "/assets/audio/words/en/caf%25C3%25A9.mp3", "src=" + (a2 ? a2.src : ""));
    restoreAPI();
  } catch (e) { log("S7", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S8) Cau dai (>40 ky tu) bo qua mp3, bat dau tu Google 1
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    const longText = "This is a very long sentence that is definitely more than forty characters long.";
    w.ttsSpeak(longText, "en-US", 1, function () {});
    await sleep(15);
    const a = AUDIOS[0];
    const u = a ? audioUrl(a) : null;
    log("S8 cau dai: bo qua mp3, nguon dau la Google 1", !!u && u.hostname === "translate.google.com" && u.searchParams.get("q") === longText, "src=" + (a ? a.src : ""));
    restoreAPI();
  } catch (e) { log("S8", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S9) SUA 25/12 lo 2: Tu tieng Trung: thu muc zh, web 404 -> repo zh 404 -> Google 1 voi tl=zh-CN
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    w.ttsSpeak("谢谢", "zh-CN", 1, function () {});
    await sleep(15);
    const a = AUDIOS[0];
    log("S9 tu ZH: mp3 cung nguon o thu muc zh, ten ma hoa KEP dung", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/zh/%25E8%25B0%25A2%25E8%25B0%25A2.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // mp3 ZH web chua co (lo 1 chi co EN)
    await sleep(20);
    const ur = a ? audioUrl(a) : null;
    log("S9 tu ZH: web 404 roi xuong repo audio (thu muc zh)", !!ur && ur.hostname === "emu2812.github.io" && ur.pathname === "/hoctieng-audio/words/zh/%25E8%25B0%25A2%25E8%25B0%25A2.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // repo ZH chua co
    await sleep(20);
    const u1 = a ? audioUrl(a) : null;
    log("S9 tu ZH: repo 404 roi xuong Google 1, tl=zh-CN", !!u1 && u1.hostname === "translate.google.com" && u1.searchParams.get("tl") === "zh-CN", "src=" + (a ? a.src : ""));
    restoreAPI();
  } catch (e) { log("S9", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S10) Bam lien 2 tu -> khong toast/onend gia, tu 2 bat dau lai tu mp3 cung nguon
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let ended1 = 0, ended2 = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { ended1++; });
    await sleep(10);
    w.ttsSpeak("student", "en-US", 1, function () { ended2++; });
    await sleep(15);
    const a = AUDIOS[0];
    log("S10 bam lien 2 tu: tu 2 bat dau lai tu mp3 cung nguon, dung file", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/student.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onplaying) a.onplaying(); // tu 2 dang phat
    await sleep(200);
    const txt = toastText();
    log("S10 bam lien 2 tu: khong goi onend cua tu 1", ended1 === 0, "ended1=" + ended1);
    log("S10 bam lien 2 tu: khong toast gia", txt.indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(txt));
    log("S10 bam lien 2 tu: tu 2 dang phat nen chua goi onend", ended2 === 0, "ended2=" + ended2);
    restoreAPI();
  } catch (e) { log("S10", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S11) fcSpeakWord (Nghe lai) WebView + khong API, tu "teacher" -> mp3 cung nguon truoc
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    try { w.state.fcMuted = false; } catch (e) {}
    w.fcSpeakWord({ bank: "en", card: { w: "teacher" } });
    await sleep(15);
    const a = AUDIOS[0];
    log("S11 Nghe lai: nguon dau la mp3 cung nguon, dung tu teacher", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/teacher.mp3", "src=" + (a ? a.src : ""));
    log("S11 Nghe lai: khong goi native speak", utt().length === 0, "utt=" + JSON.stringify(utt()));
    restoreAPI();
  } catch (e) { log("S11", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S12) Hoi quy: trinh duyet thuong + co voice -> native, khong tao Audio
  try {
    clearAll(); setUA("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    SS_VOICES = [{ lang: "en-US", default: true }]; SS_MODE = "ok";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(20);
    const u = utt();
    log("S12 trinh duyet thuong + co voice: dung native speak", u.length === 1 && u[0].text === "teacher" && u[0].lang === "en-US", "utt=" + JSON.stringify(u));
    log("S12 trinh duyet thuong + co voice: khong tao Audio", AUDIOS.length === 0, "audios=" + AUDIOS.length);
    restoreAPI();
  } catch (e) { log("S12", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S13) Hoi quy: trinh duyet thuong + khong API -> giu hanh vi cu (khong Audio, goi onend)
  try {
    clearAll(); setUA("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(20);
    log("S13 trinh duyet thuong + khong API: khong tao Audio (giu hanh vi cu)", AUDIOS.length === 0, "audios=" + AUDIOS.length);
    log("S13 trinh duyet thuong + khong API: goi onend", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("S13", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S14) Chuan hoa tu: " Teacher " (hoa + khoang trang) -> teacher.mp3
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    w.ttsSpeak(" Teacher ", "en-US", 1, function () {});
    await sleep(15);
    const a = AUDIOS[0];
    log("S14 ' Teacher ': chuan hoa ve teacher.mp3", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/teacher.mp3", "src=" + (a ? a.src : ""));
    restoreAPI();
  } catch (e) { log("S14", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (S15) SUA 25/12 lo 2: Chuoi day du: mp3 404 -> repo treo (timeout) -> Google 1 treo (timeout) -> Google 2 phat duoc, khong toast
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // mp3 404
    await waitFor(function () { return !!a && audioUrl(a).hostname === "emu2812.github.io"; }, 400);
    log("S15 chuoi day du: sau mp3 404 thi o repo audio", !!a && audioUrl(a).hostname === "emu2812.github.io" && audioUrl(a).pathname === "/hoctieng-audio/words/en/teacher.mp3", "src=" + (a ? a.src : ""));
    await waitFor(function () { return !!a && audioUrl(a).hostname === "translate.google.com"; }, 400);
    log("S15 chuoi day du: repo treo thi het timeout chuyen Google 1", !!a && audioUrl(a).hostname === "translate.google.com", "src=" + (a ? a.src : ""));
    await waitFor(function () { return !!a && audioUrl(a).hostname === "translate.googleapis.com"; }, 400);
    const u2 = a ? audioUrl(a) : null;
    log("S15 chuoi day du: Google 1 treo thi het timeout chuyen Google 2", !!u2 && u2.hostname === "translate.googleapis.com", "src=" + (a ? a.src : ""));
    if (a && a.onplaying) a.onplaying(); // Google 2 dang phat
    await sleep(20);
    log("S15 Google 2 phat duoc: khong toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()));
    restoreAPI();
  } catch (e) { log("S15", false, "ERR " + (e && e.message)); restoreAPI(); }

  const total = R.length - 1; // tru T0
  const fails = R.filter(x => x.indexOf("FAIL") === 0).length;
  console.log(R.join("\n"));
  console.log("TONG: " + total + " muc (khong tinh T0), FAIL=" + fails);
  process.exitCode = fails ? 1 : 0;
}

main();
