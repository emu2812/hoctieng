/* Test (CHI DOC): 25/12 lo 2 — nguon mp3 repo hoctieng-audio trong ttsAudioFallback.
   - Thu tu nguon: (0) mp3 web assets/audio/words/<lang>/<tu>.mp3, (1) mp3 repo
     https://emu2812.github.io/hoctieng-audio/words/<lang>/<tu>.mp3 (cung origin
     emu2812.github.io, khong can CORS), (2) Google 1 (translate.google.com),
     (3) Google 2 (translate.googleapis.com); ca 4 loi/treo -> toast + onend 1 lan.
   - R1 tu chi co o repo (local 404 -> phat repo, dung hostname + pathname).
     R2 tu co tren web -> nguon 0 van la web, khong qua repo.
     R3 tu khong co o dau -> chuoi local->repo->G1->G2->toast dung 1 lan
     (silent=false), va silent=true -> khong toast.
     R4 text >40 ky tu -> bo qua ca local lan repo, bat dau o Google 1.
     R5 override van thang local (n=0).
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
function clearAll() {
  UTT.length = 0; AUDIOS.length = 0; audioPlayBehavior = "resolve"; audioBehaviorByHost = {};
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
function localPath(a) { const u = audioUrl(a); return u ? u.pathname : ""; } /* SUA 25/12: so sanh theo pathname (co dau /), khong so theo a.src tuong doi (khong co dau /) — 4 assert R1/R2/R5 dung src.indexOf("/assets/...") nen FAIL gia o lan chay dau */
function isRepo(a) { const u = audioUrl(a); return !!u && u.hostname === "emu2812.github.io" && u.pathname.indexOf("/hoctieng-audio/words/") === 0; }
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

  // (R0) Ham ttsAudioUrlRepo: dung URL tuyet doi repo, dung quy uoc ten file; dai/la thi ""
  try {
    clearAll();
    log("R0 ttsAudioUrlRepo('teacher','en-US') dung URL repo tuyet doi", w.ttsAudioUrlRepo("teacher", "en-US") === "https://emu2812.github.io/hoctieng-audio/words/en/teacher.mp3", "got=" + w.ttsAudioUrlRepo("teacher", "en-US"));
    log("R0 ttsAudioUrlRepo(' Teacher ','en-US') chuan hoa ve teacher.mp3", w.ttsAudioUrlRepo(" Teacher ", "en-US") === "https://emu2812.github.io/hoctieng-audio/words/en/teacher.mp3", "got=" + w.ttsAudioUrlRepo(" Teacher ", "en-US"));
    log("R0 ttsAudioUrlRepo('one hundred','en-US') ma hoa KEP khoang trang (ten file chua %20 that)", w.ttsAudioUrlRepo("one hundred", "en-US") === "https://emu2812.github.io/hoctieng-audio/words/en/one%2520hundred.mp3", "got=" + w.ttsAudioUrlRepo("one hundred", "en-US"));
    log("R0 ttsAudioUrlRepo('谢谢','zh-CN') dung thu muc zh (ma hoa kep)", w.ttsAudioUrlRepo("谢谢", "zh-CN") === "https://emu2812.github.io/hoctieng-audio/words/zh/%25E8%25B0%25A2%25E8%25B0%25A2.mp3", "got=" + w.ttsAudioUrlRepo("谢谢", "zh-CN"));
    log("R0 ttsAudioUrlRepo cau dai >40 ky tu tra ''", w.ttsAudioUrlRepo("This is a very long sentence that is definitely more than forty characters long.", "en-US") === "", "got=" + JSON.stringify(w.ttsAudioUrlRepo("This is a very long sentence that is definitely more than forty characters long.", "en-US")));
    log("R0 ttsAudioUrlRepo lang la (fr-FR) tra ''", w.ttsAudioUrlRepo("bonjour", "fr-FR") === "", "got=" + JSON.stringify(w.ttsAudioUrlRepo("bonjour", "fr-FR")));
  } catch (e) { log("R0", false, "ERR " + (e && e.message)); }

  // (R1) Tu chi co o repo (curriculum — ngoai lo 1): local 404 -> phat repo, dung hostname + pathname
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("curriculum", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    log("R1 tu chi co o repo: nguon dau van thu mp3 web", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/curriculum.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // mp3 web 404
    await sleep(20);
    log("R1 local 404: chuyen repo audio, hostname emu2812.github.io", !!a && isRepo(a), "src=" + (a ? a.src : ""));
    const u = a ? audioUrl(a) : null;
    log("R1 local 404: pathname repo dung /hoctieng-audio/words/en/curriculum.mp3", !!u && u.pathname === "/hoctieng-audio/words/en/curriculum.mp3", "src=" + (a ? a.src : ""));
    log("R1 local 404: goi play lan 2 (repo)", !!a && a.playCalls === 2, "playCalls=" + (a ? a.playCalls : "?"));
    if (a && a.onplaying) a.onplaying(); // repo dang phat
    await sleep(20);
    log("R1 repo phat duoc: van o repo, khong toast, chua onend, khong goi Google", !!a && isRepo(a) && toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "src=" + (a ? a.src : "") + " toast=" + JSON.stringify(toastText()));
    if (a && a.onended) a.onended();
    await sleep(20);
    log("R1 repo phat xong: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("R1", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (R2) Tu co tren web (teacher — lo 1): nguon 0 van la web, khong qua repo
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("teacher", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    log("R2 tu co tren web: nguon dau la mp3 web teacher.mp3", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/teacher.mp3", "src=" + (a ? a.src : ""));
    if (a && a.onplaying) a.onplaying(); // mp3 web dang phat
    await sleep(100);
    log("R2 mp3 web phat duoc: van o web, chi goi play 1 lan, khong qua repo", !!a && isLocal(a) && a.playCalls === 1 && !isRepo(a), "src=" + (a ? a.src : "") + " playCalls=" + (a ? a.playCalls : "?"));
    log("R2 mp3 web phat duoc: khong toast, chua onend", toastText().indexOf("Không phát được âm thanh") === -1 && endedCount === 0, "toast=" + JSON.stringify(toastText()));
    if (a && a.onended) a.onended();
    await sleep(20);
    log("R2 mp3 web phat xong: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("R2", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (R3) Tu khong co o dau: chuoi local->repo->G1->G2->toast dung 1 lan (silent=false); silent=true -> khong toast
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; });
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // local loi
    await sleep(15);
    log("R3 sau local loi: o repo audio", !!a && isRepo(a), "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // repo loi
    await sleep(15);
    log("R3 sau repo loi: o Google 1", !!a && audioUrl(a).hostname === "translate.google.com", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // Google 1 loi
    await sleep(15);
    log("R3 sau Google 1 loi: o Google 2", !!a && audioUrl(a).hostname === "translate.googleapis.com", "src=" + (a ? a.src : ""));
    if (a && a.onerror) a.onerror(); // Google 2 loi
    await sleep(50);
    const txt = toastText();
    log("R3 ca 4 nguon loi (silent=false): toast bao loi", txt.indexOf("Không phát được âm thanh") !== -1, "toast=" + JSON.stringify(txt));
    log("R3 ca 4 nguon loi (silent=false): onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    await sleep(150);
    log("R3 ca 4 nguon loi (silent=false): khong goi onend lan 2", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("R3", false, "ERR " + (e && e.message)); restoreAPI(); }
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("hello", "en-US", 1, function () { endedCount++; }, true); // silent=true: phat am tu dong
    await sleep(15);
    const a = AUDIOS[0];
    if (a && a.onerror) a.onerror(); // local loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // repo loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 1 loi
    await sleep(15);
    if (a && a.onerror) a.onerror(); // Google 2 loi
    await sleep(50);
    log("R3 ca 4 nguon loi (silent=true): khong toast", toastText().indexOf("Không phát được âm thanh") === -1, "toast=" + JSON.stringify(toastText()));
    log("R3 ca 4 nguon loi (silent=true): van goi onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("R3-silent", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (R4) Text >40 ky tu -> bo qua ca local lan repo, bat dau o Google 1
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    const longText = "This is a very long sentence that is definitely more than forty characters long.";
    w.ttsSpeak(longText, "en-US", 1, function () {});
    await sleep(15);
    const a = AUDIOS[0];
    const u = a ? audioUrl(a) : null;
    log("R4 cau dai: bo qua mp3 web + repo, nguon dau la Google 1", !!u && u.hostname === "translate.google.com" && u.searchParams.get("q") === longText, "src=" + (a ? a.src : ""));
    log("R4 cau dai: chi goi play 1 lan", !!a && a.playCalls === 1, "playCalls=" + (a ? a.playCalls : "?"));
    restoreAPI();
  } catch (e) { log("R4", false, "ERR " + (e && e.message)); restoreAPI(); }

  // (R5) Override van thang local (n=0): tc|live -> live__laiv.mp3 tren web
  try {
    clearAll(); setUA(WV_UA); setNoAPI();
    SS_VOICES = []; SS_MODE = "silent";
    let endedCount = 0;
    w.ttsSpeak("live", "en-US", 1, function () { endedCount++; }, false, "tc|live");
    await sleep(15);
    const a = AUDIOS[0];
    log("R5 override tc|live: nguon 0 la file override live__laiv.mp3 (web)", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/live__laiv.mp3", "src=" + (a ? a.src : ""));
    log("R5 override tc|live: chi goi play 1 lan, khong qua repo", !!a && a.playCalls === 1 && !isRepo(a), "src=" + (a ? a.src : "") + " playCalls=" + (a ? a.playCalls : "?"));
    if (a && a.onplaying) a.onplaying(); // override dang phat
    await sleep(20);
    log("R5 override phat duoc: van o file override, khong toast", !!a && isLocal(a) && localPath(a) === "/assets/audio/words/en/live__laiv.mp3" && toastText().indexOf("Không phát được âm thanh") === -1, "src=" + (a ? a.src : ""));
    if (a && a.onended) a.onended();
    await sleep(20);
    log("R5 override phat xong: onend dung 1 lan", endedCount === 1, "endedCount=" + endedCount);
    restoreAPI();
  } catch (e) { log("R5", false, "ERR " + (e && e.message)); restoreAPI(); }

  const total = R.length - 1; // tru T0
  const fails = R.filter(x => x.indexOf("FAIL") === 0).length;
  console.log(R.join("\n"));
  console.log("TONG: " + total + " muc (khong tinh T0), FAIL=" + fails);
  process.exitCode = fails ? 1 : 0;
}

main();
