/* Probe v238 W-B: chan doan dau vao tren ban do 43 am khi mo tu TC phai dung
   du lieu TC (PRON_DIAG_SETS.tc) thay vi ban EN. (SUA 07/12 v286: 44->43 do R6/QĐ-0612-23 N1; ban do EN giu 44 am.)
   Duong nguoi dung that: khach -> chon track TOEIC -> Ban do -> buoc Phat am
   p0 -> "Vao ban do 43 am" -> the "Chan doan phat am dau vao" -> bam
   "Lam chan doan phat am" -> doc to 20 mau TC -> ket qua am yeu TC ->
   nut "Hoc ngay am nay" mo dung bai am TC (tcPron).
   Hoi quy: ban do EN khong doi (12 mau EN, state.pronDiag.en rieng).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v238_tc_diag_map.js
   Khong day live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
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

/* Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong hang doi w.__diagTx. */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () {
      if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
    }, 0);
  };
};

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (!sw) return false;
  sw.click();
  return true;
}
function openAllLazyTc() {
  var guard = 0;
  while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
    var sec = w.document.querySelector("#app [data-lazy-stage]").closest("section");
    var btn = sec && sec.querySelector("[data-stage-node]");
    if (!btn) break;
    btn.click();
  }
}
function clickStep(id) { const b = d.querySelector('[data-tcstep="' + id + '"]'); if (!b) return false; b.click(); return true; }
/* Chay tron 1 dot chan doan (track en/tc): transcripts[i] la cau tra loi cho mau i.
   Tra ve true neu di het N mau toi man ket qua. */
async function runDiag(transcripts) {
  w.__diagTx = transcripts.slice();
  var trk = w.eval("curLesson && curLesson.track");
  for (let i = 0; i < transcripts.length; i++) {
    const rec = q("#pdRec");
    if (!rec) return false;
    /* v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
       (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
    var expW = w.eval("PRON_DIAG_SETS['" + trk + "'][" + i + "].w");
    w.eval("window.__pronStub.mode = '" + (transcripts[i] === expW ? "pass" : "fail") + "';");
    rec.click();
    await sleep(120);
    const rec2 = q("#pdRec");
    if (rec2) { rec2.click(); await sleep(150); }
    const nx = q("#pdNext");
    if (!nx) return false;
    nx.click();
    await sleep(60);
  }
  return true;
}

(async function () {
  check("app + 4 file g71 nap duoc (eval sach)", evalOk, evalErr);
  if (!evalOk) { console.log("TONG V238 TC DIAG MAP: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("khong co chuoi cam trong index.html", htmlSrc.indexOf("Wav2Vec2") < 0);

  // ---------- A. Du lieu PRON_DIAG_SETS.tc (doi chieu kho TOEIC that) ----------
  const tc = ev("PRON_DIAG_SETS.tc");
  const en = ev("PRON_DIAG_SETS.en");
  check("PRON_DIAG_SETS.tc co 20 mau (SUA 29/11 v266 W4 TC#16: 12 -> 20)", tc && tc.length === 20, "got=" + (tc && tc.length));
  check("PRON_DIAG_SETS.en van 12 mau", en && en.length === 12, "got=" + (en && en.length));
  check("Moi mau tc du w/show/read/vi/sym/symVi/target.kind ph", tc && tc.every(function (s) { return s.w && s.show && s.read && s.vi && s.sym && s.symVi && s.target && s.target.kind === "ph" && s.target.sym === s.sym; }), JSON.stringify(tc && tc.map(function (s) { return s.w; })));
  check("19 sym tc khac nhau — schedule + message cung /dʒ/ (SUA 10/12 v290 W2: schedule sym ʃ->dʒ theo IPA My /ˈskedʒuːl/ — Cambridge US /ˈskedʒ.uːl/, MW ske-jul; ca 2 tu deu chua /dʒ/ that nen trung la dung; truoc day 20 sym khac nhau chi vi schedule ghi sai ʃ; SUA 29/11 v266 W4 TC#16)", tc && new Set(tc.map(function (s) { return s.sym; })).size === 19 && tc.filter(function (s) { return s.sym === "dʒ"; }).map(function (s) { return s.w; }).join(",") === "schedule,message");
  check("IPA tc dang /.../ bao quanh, khong dau '.'", tc && tc.every(function (s) { return /^\/[^./]+\/$/.test(s.read); }), JSON.stringify(tc && tc.map(function (s) { return s.read; })));
  check("IPA tc en-US (khong /əʊ/ /ɒ/ /ɜː/ Anh; SUA 07/12 v286)", tc && tc.every(function (s) {
    const inner = s.read.slice(1, -1);
    return inner.indexOf("əʊ") < 0 && inner.indexOf("ɒ") < 0 && inner.indexOf("ɜː") < 0;
  }), JSON.stringify(tc && tc.map(function (s) { return s.read; })));
  // Kho TOEIC that: TC_VOCAB + EXPAND..EXPAND9
  const khoOk = ev("(function(){var set={};['TC_VOCAB','TC_VOCAB_EXPAND','TC_VOCAB_EXPAND2','TC_VOCAB_EXPAND3','TC_VOCAB_EXPAND4','TC_VOCAB_EXPAND5','TC_VOCAB_EXPAND6','TC_VOCAB_EXPAND7','TC_VOCAB_EXPAND8','TC_VOCAB_EXPAND9'].forEach(function(n){var v=window[n];if(v)v.forEach(function(s){(s.cards||[]).forEach(function(c){if(!set[c.w])set[c.w]=c;});});});window.__tcKho=set;return Object.keys(set).length;})()") ;
  check("Kho TOEIC nap duoc (>5000 tu)", typeof khoOk === "number" && khoOk > 5000, "got=" + khoOk);
  check("12 tu mau tc deu co trong kho TOEIC", tc && tc.every(function (s) { return !!ev("window.__tcKho['" + s.w + "']"); }), JSON.stringify(tc && tc.filter(function (s) { return !ev("window.__tcKho['" + s.w + "']"); }).map(function (s) { return s.w; })));
  check("IPA mau tc khop IPA kho (chuan hoa ː->: + ɹ->r; SUA 13/12 v298: hien thi ɹ chuan, kho broad 'r' — cung am, chi khac ky hieu)", tc && tc.every(function (s) {
    const k = ev("window.__tcKho['" + s.w + "']");
    if (!k) return false;
    return String(k.ipa || "").replace(/ː/g, ":").replace(/ɹ/g, "r") === String(s.read || "").replace(/ː/g, ":").replace(/ɹ/g, "r");
  }), JSON.stringify(tc && tc.map(function (s) { var k = ev("window.__tcKho['" + s.w + "']"); return s.w + ":" + s.read + " vs kho " + (k && k.ipa); })));
  check("Nghia Viet mau tc khop kho (chua nhau)", tc && tc.every(function (s) {
    const k = ev("window.__tcKho['" + s.w + "']");
    if (!k) return false;
    return String(k.vi || "").indexOf(s.vi) >= 0 || String(s.vi).indexOf(k.vi) >= 0;
  }));
  check("7 mau viet lai v238 co mat (thorough/though/ticket/minutes/terms/booking/fulfill)", tc && ["thorough", "though", "ticket", "minutes", "terms", "booking", "fulfill"].every(function (w2) { return tc.some(function (s) { return s.w === w2; }); }), JSON.stringify(tc && tc.map(function (s) { return s.w; })));
  check("Tu cu sai kho khong con (three/that/live/reports/orders/meeting/full)", tc && ["three", "that", "live", "reports", "orders", "meeting", "full"].every(function (w2) { return !tc.some(function (s) { return s.w === w2; }); }));
  check("The chan doan TC o tab Luyen tap dung track tc (SUA 29/11 v266 W4 TC#16: 20 mau)", ev("pronDiagEntryHTML('tc')").indexOf('data-pd-entry="tc"') >= 0 && ev("pronDiagEntryHTML('tc')").indexOf("20 mẫu") >= 0);
  check("The chan doan EN van dung track en", ev("pronDiagEntryHTML('en')").indexOf('data-pd-entry="en"') >= 0);

  // ---------- B. Ban do 43 am mo tu TC: the chan doan TC (SUA 07/12 v286: 44->43 do R6) ----------
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);
  // Gieo ket qua EN cu de thu the TC co lan sang EN khong
  ev("state.pronDiag.en={weak:[{sym:'ʃ',symVi:'am /ʃ/',target:{kind:'ph',sym:'ʃ'}}],date:'2026-11-20',scores:[]}; saveState();");
  check("Chuyen sang track TOEIC", await switchTrack("tc"));
  await sleep(50);
  w.eval("go('roadmap')"); await sleep(50);
  openAllLazyTc();
  check("Bam p0 mo man Phat am TC", clickStep("p0"));
  await sleep(50);
  check("Man p0 co nut Vao ban do 43 am (SUA 07/12 v286: 44->43 do R6)", !!q("#tcPronMapGo"));
  q("#tcPronMapGo").click(); await sleep(50);
  check("Vao ban do mo dung bai 43 am (pron1, tcStep p0) (SUA 07/12 v286: 44->43 do R6)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.step && curLesson.step.id") === "pron1" && ev("curLesson && curLesson.tcStep") === "p0");
  check("Ban do 43 am hien du 43 nut am (SUA 07/12 v286: 44->43 do R6/QĐ-0612-23 N1)", d.querySelectorAll(".ph-btn").length === 43, "got=" + d.querySelectorAll(".ph-btn").length);
  check("The chan doan tren ban do TC ghi 20 mau (SUA 29/11 v266 W4 TC#16)", appText().indexOf("20 mẫu đọc to") >= 0);
  check("The chan doan TC KHONG hien ket qua EN cu (ngay 2026-11-20)", appText().indexOf("2026-11-20") < 0, appText().slice(0, 300));
  check("Nut #phEntryBtn co tren ban do TC", !!q("#phEntryBtn"));
  q("#phEntryBtn").click(); await sleep(50);
  check("Bam Lam chan doan tu ban do TC mo dung bo tc", ev("curLesson && curLesson.type") === "pronEntry" && ev("curLesson && curLesson.track") === "tc", "type=" + ev("curLesson && curLesson.type") + " track=" + ev("curLesson && curLesson.track"));
  check("Man chan doan TC: Mau 1/20 la thorough /ˈθɝɹoʊ/ (SUA 07/12 v286)", appText().indexOf("Mẫu 1/20") >= 0 && appText().indexOf("thorough") >= 0 && appText().indexOf("/ˈθɝɹoʊ/") >= 0, appText().slice(0, 300));

  // ---------- C. Lam tron 20 mau TC: sai thorough (θ) + terms (z) (SUA 29/11 v266 W4 TC#16: them 8 mau dung) ----------
  const tcTx = ["toro", "though", "schedule", "decision", "leave", "ticket", "minutes", "tums", "booking", "message", "fulfill", "plan", "channel", "available", "report", "welcome", "service", "place", "focus", "client"];
  check("Lam tron 20 mau TC (2 sai)", await runDiag(tcTx));
  await sleep(50);
  check("Ket qua TC liet ke am yeu /θ/ va /z/", appText().indexOf("/θ/") >= 0 && appText().indexOf("/z/") >= 0, appText().slice(0, 500));
  check("state.pronDiag.tc.weak = [θ, z]", ev("state.pronDiag.tc && state.pronDiag.tc.weak.map(function(x){return x.sym;}).join(',')") === "θ,z", JSON.stringify(ev("state.pronDiag.tc && state.pronDiag.tc.weak")));
  check("state.pronDiag.tc.scores du 20 (thorough/terms = 0, con lai 100) (SUA 29/11 v266 W4 TC#16)", ev("state.pronDiag.tc && state.pronDiag.tc.scores.length") === 20 && ev("state.pronDiag.tc.scores.filter(function(s){return s.score===0;}).map(function(s){return s.w;}).join(',')") === "thorough,terms" && ev("state.pronDiag.tc.scores.filter(function(s){return s.score===100;}).length") === 18);
  check("Ket qua EN cu khong bi ghi de (van ʃ / 2026-11-20)", ev("state.pronDiag.en && state.pronDiag.en.date") === "2026-11-20" && ev("state.pronDiag.en.weak.map(function(x){return x.sym;}).join(',')") === "ʃ");
  check("Man ket qua TC co 2 nut Hoc ngay am nay", qa("[data-pd-learn]").length === 2, "got=" + qa("[data-pd-learn]").length);
  // Mo khoa tuan tu tam de thu nut Hoc ngay (mo phong nguoi da hoc xong 44 am)
  ev("phAllOrder().forEach(function(s){state.phDone[s]=true;}); saveState();");
  qa("[data-pd-learn]")[0].click(); await sleep(50);
  check("Nut Hoc ngay am /θ/ mo dung bai am TC (tcPron)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "θ" && ev("curLesson && curLesson.tcPron") === true, "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound") + " tcPron=" + ev("curLesson && curLesson.tcPron"));
  // Quay lai ban do TC: the Am yeu + the chan doan hien ket qua TC
  w.eval("openLesson({type:'pron', step: stepById('pron1'), tcStep:'p0'});"); await sleep(50);
  check("Ve lai ban do TC: the chan doan hien am yeu TC /θ/ /z/", appText().indexOf("/θ/") >= 0 && appText().indexOf("/z/") >= 0);

  // ---------- D. Hoi quy: ban do EN khong doi ----------
  check("Chuyen sang track tieng Anh", await switchTrack("en"));
  await sleep(50);
  w.eval("state.track='en'; openLesson({type:'pron', step: stepById('pron1')});"); await sleep(50);
  check("Ban do EN mo dung (useTcMap false)", ev("curLesson && curLesson.type") === "pron" && appText().indexOf("12 mẫu đọc to") >= 0);
  check("The chan doan EN hien ket qua EN cu (2026-11-20, /ʃ/)", appText().indexOf("2026-11-20") >= 0 && appText().indexOf("/ʃ/") >= 0);
  q("#phEntryBtn").click(); await sleep(50);
  check("Bam Lam chan doan tu ban do EN mo dung bo en", ev("curLesson && curLesson.type") === "pronEntry" && ev("curLesson && curLesson.track") === "en");
  check("Man chan doan EN: Mau 1/12 la think /θɪŋk/", appText().indexOf("Mẫu 1/12") >= 0 && appText().indexOf("think") >= 0, appText().slice(0, 300));
  const enTx = ["tink", "this", "she", "measure", "sheep", "ship", "cats", "dogs", "sing", "watch", "book", "cat"];
  check("Lam tron 12 mau EN (chi sai think)", await runDiag(enTx));
  await sleep(50);
  check("Ket qua EN: am yeu chi /θ/", ev("state.pronDiag.en && state.pronDiag.en.weak.map(function(x){return x.sym;}).join(',')") === "θ", JSON.stringify(ev("state.pronDiag.en && state.pronDiag.en.weak")));
  check("Ket qua TC khong bi ghi de (van θ,z)", ev("state.pronDiag.tc && state.pronDiag.tc.weak.map(function(x){return x.sym;}).join(',')") === "θ,z");
  check("Man ket qua EN co 1 nut Hoc ngay am nay", qa("[data-pd-learn]").length === 1, "got=" + qa("[data-pd-learn]").length);
  qa("[data-pd-learn]")[0].click(); await sleep(50);
  check("Nut Hoc ngay EN mo bai am EN (khong co tcPron)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "θ" && !ev("curLesson && curLesson.tcPron"), "tcPron=" + ev("curLesson && curLesson.tcPron"));

  console.log("TONG V238 TC DIAG MAP: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
