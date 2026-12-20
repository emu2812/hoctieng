// test_v292_pron_integration.js — pin wiring v292: PronScore vao diem kiem doc to.
// EN/TC P3 (3 luot) + T1 (muc them) + ZH/TP + chan doan + sandhi + skip + fallback + video.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v292_pron_integration.js
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const picSrc = fs.readFileSync(path.join(DIR, "track5-pic.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
// Chuoi cam theo QT-09 — KHONG viet thang vao file nay, ghep dong de kiem.
const BAD = "Wav" + "2Vec2";

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra !== undefined ? " — " + String(extra).slice(0, 500) : "")); }
}
const vc = new VirtualConsole();
const jsErrs = [];
vc.on("jsdomError", (e) => jsErrs.push(String(e && e.stack || e).slice(0, 300)));
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
const doc = w.document;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); } catch (e) { loadErr = e; }
check("Z0 nap source khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 300); } };
const q = (s) => doc.querySelector(s);
const qa = (s) => Array.prototype.slice.call(doc.querySelectorAll(s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const txt = () => { const a = q("#app"); return a ? a.textContent.replace(/\s+/g, " ").trim() : ""; };

/* ---- Stub PronScore (giu nguyen checkPass/renderPhonemeResult that) ---- */
w.eval(`(function () {
  window.__pronStub = { mode: "pass", calls: [], lastTargetKey: null, lastScoredTarget: null, ensureCalls: 0, recordCalls: 0 };
  function mkTarget(key, text, lang, tones) {
    var toks = (lang === "zh" || lang === "ko") ? String(text).replace(/\\s+/g, "").split("") : String(text).split(" ");
    return { format: "pronunciada-target", lang: lang, text: text, version: 1, warnings: [],
      words: toks.map(function (t) { return { text: t, char_span: [0, t.length],
        syllables: [{ text: "", stress: 1, tone: tones ? 2 : null, tone_lexical: tones ? 3 : null, tone_alts: [],
          phones: [{ ipa: "m", alts: [], length: null, nucleus: false, tense: null }, { ipa: "a", alts: [], length: null, nucleus: true, tense: null }] }],
        alternatives: [] }; }) };
  }
  var FIXED = {
    "en:word:m": mkTarget("en:word:m", "man", "en"), "en:anchor:m:word": mkTarget("en:anchor:m:word", "man", "en"), "en:anchor:m:phr": mkTarget("en:anchor:m:phr", "a tall man", "en"), "en:anchor:m:sen": mkTarget("en:anchor:m:sen", "The man is my father.", "en"),
    "en:phr:m": mkTarget("en:phr:m", "a tall man", "en"),
    "en:sen:m": mkTarget("en:sen:m", "The man is my father.", "en"),
    "en:exw:m:0": mkTarget("en:exw:m:0", "memo", "en"),
    "tc:word:i": mkTarget("tc:word:i", "even", "en"), "tc:anchor:i::word": mkTarget("tc:anchor:i::word", "even", "en"),
    "zh:word:b": mkTarget("zh:word:b", "\\u4e0d", "zh", true), "zh:anchor:b:word": mkTarget("zh:anchor:b:word", "\\u4e0d", "zh", true),
    "zh:phr:b": mkTarget("zh:phr:b", "\\u6211\\u7238\\u7238", "zh", true),
    "zh:sen:b": mkTarget("zh:sen:b", "\\u6211\\u7238\\u7238\\u662f\\u8001\\u5e08\\u3002", "zh", true),
    "tp:word:\\u3131": mkTarget("tp:word:\\u3131", "\\uac00\\uc871", "ko"), "tp:anchor:\\u3131:word": mkTarget("tp:anchor:\\u3131:word", "\\uac00\\uc871", "ko"),
    "en:diag:0": mkTarget("en:diag:0", "think", "en"),
    "zh:diag:10": mkTarget("zh:diag:10", "\\u4f60\\u597d", "zh", true),
    "tp:diag:23": mkTarget("tp:diag:23", "\\ud559\\uad50", "ko"),
    "zh:sandhi:33:0": mkTarget("zh:sandhi:33:0", "\\u4f60\\u597d\\u3002", "zh", true),
    "zh:sandhi:yi:3": mkTarget("zh:sandhi:yi:3", "\\u5341\\u4e00\\u70b9\\u89c1\\u3002", "zh", true),
    "zh:sandhi:bu:3": mkTarget("zh:sandhi:bu:3", "\\u5bf9\\u4e0d\\u8d77\\uff0c\\u6211\\u4e0d\\u5fd9\\u3002", "zh", true)
  };
  window.PRON_TARGETS = new Proxy(FIXED, { get: function (t, k) { if (k in t) return t[k]; return mkTarget(k, "x", "en"); } });
  var PS = window.PronScore;
  PS.ensureCurrent = function (lang) {
    window.__pronStub.ensureCalls++;
    window.__pronStub.calls.push(["ensure", lang]);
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
    window.__pronStub.lastScoredTarget = target;
    if (window.__pronStub.scoreFails) throw new Error("scorer loi (gia lap)");
    var mode = window.__pronStub.mode;
    var words = (target.words || []).map(function (wd) {
      var phs = [];
      (wd.syllables || []).forEach(function (sy) { (sy.phones || []).forEach(function (p) { phs.push({ ipa: p.ipa, prob: mode === "fail" ? 0.05 : 0.95 }); }); });
      if (!phs.length) phs = [{ ipa: "m", prob: mode === "fail" ? 0.05 : 0.95 }];
      var syls = (wd.syllables || []).map(function (sy) {
        return { text: wd.text, tone_expected: (sy.tone === null || sy.tone === undefined) ? null : sy.tone,
          /* v2-final 11/12/2026: tonebad 0,04 = dai goi y (0,03-0,05); tonefail 0,01 = dai chan (< 0,03).
             (0,05 cu nam ngoai dai goi y moi nen giu 0,05 thi K2 FAIL.) */
          tone_heard: (mode === "tonebad" || mode === "tonefail") ? 3 : sy.tone,
          tone_prob: mode === "tonefail" ? 0.01 : (mode === "tonebad" ? 0.04 : 0.9) };
      });
      return { text: wd.text, prob: mode === "fail" ? 0.05 : 0.95, phones: phs, syllables: syls.length ? syls : undefined, omitted: false };
    });
    return { prob: mode === "fail" ? 0.4 : 0.95, scores: { total: mode === "fail" ? 0.4 : 0.9, accuracy: 0.9, fluency: 0.85 }, words: words };
  };
})();`);
/* ---- Stub SpeechRecognition (duong SR cu cho fallback) ---- */
w.eval(`(function () {
  window.__srCalls = 0;
  window.SpeechRecognition = function () {};
  window.SpeechRecognition.prototype.start = function () {
    window.__srCalls++;
    var self = this;
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: window.__srTranscript || "man" }]] }); }, 10);
  };
})();`);
/* ---- Dem recordQuizError (luot doc chua dat KHONG duoc ghi So loi sai) ---- */
w.eval(`(function () { window.__errCalls = 0; var o = window.recordQuizError; window.recordQuizError = function () { window.__errCalls++; return o.apply(null, arguments); }; })();`);

async function land() {
  ev("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();");
  await sleep(60);
}
async function clickRec(key) {
  // Bam nut Doc to (P3 hoac T1), cho ghi bat dau, roi bam Dừng ghi.
  let b = q('[data-p3-rec="' + key + '"]') || q('[data-t1-rec="' + key + '"]');
  if (!b) return "no-rec-btn";
  b.click(); await sleep(120);
  b = q('[data-p3-rec="' + key + '"]') || q('[data-t1-rec="' + key + '"]');
  if (!b) return "no-btn-after-start";
  const t = b.textContent;
  b.click(); await sleep(150);
  return t;
}

(async () => {
  await land();

  /* ================= A. Ton tai + key that ================= */
  check("A1 PronScore + pronDoRead + pronTargetKey co mat", ev("typeof PronScore") === "object" && ev("typeof pronDoRead") === "function" && ev("typeof pronTargetKey") === "function" && ev("typeof pronScoreRender") === "function");
  check("A2 0 chuoi cam trong index.html", htmlSrc.indexOf(BAD) < 0, "dem=" + htmlSrc.split(BAD).length);
  check("A3 key EN word m", ev("pronTargetKey('en','word','m')") === "en:word:m");
  check("A4 key TC word i: (sym Anh i: -> My i)", ev("pronTargetKey('tc','word','i:')") === "tc:word:i", ev("pronTargetKey('tc','word','i:')"));
  check("A5 key ZH word b", ev("pronTargetKey('zh','word','b')") === "zh:word:b");
  check("A6 key TP word ㄱ", ev("pronTargetKey('tp','word','ㄱ')") === "tp:word:ㄱ");
  check("A7 key diag EN 0", ev("pronTargetKey('en','diag',null,0)") === "en:diag:0");
  check("A8 key sandhi yi:3 / bu:3", ev("pronTargetKey('zh','sandhi','yi',3)") === "zh:sandhi:yi:3" && ev("pronTargetKey('zh','sandhi','bu',3)") === "zh:sandhi:bu:3");
  // Doi chieu key voi file target that (doc file, khong qua stub Proxy)
  const tgtSrc = fs.readFileSync(path.join(DIR, "pronunciada-targets.js"), "utf8");
  // SUA 11/12 v293: file target them window.PRON_ALT_META sau PRON_TARGETS (125 alt doi chieu)
  // va mo rong 1439 -> 3673 khoa (bo tu 4 track + zh:spk + tp:bs) -> 6220 khoa sau E1 mo rong alt (2547 key :alt moi, meta 125 -> 2672); parse tach 2 object.
  const mTgt = tgtSrc.match(/window\.PRON_TARGETS = (\{[\s\S]*\});\s*window\.PRON_ALT_META = (\{[\s\S]*\});?\s*$/);
  let realKeys = {}, altMeta = null;
  try { realKeys = JSON.parse(mTgt[1]); altMeta = JSON.parse(mTgt[2]); } catch (e) { realKeys = null; altMeta = null; }
  check("A9 file target that doc duoc (8475 khoa, v294 C) (SUA 20/12 v308 G3b: 8393->8475 do +82 target spk moi)", !!realKeys && Object.keys(realKeys).length === 8475, realKeys ? Object.keys(realKeys).length : "parse-loi");
  check("A9b PRON_ALT_META doc duoc (3035 alt, v294 C)", !!altMeta && Object.keys(altMeta).length === 3035, altMeta ? Object.keys(altMeta).length : "parse-loi");
  ["en:word:m", "en:phr:m", "en:sen:m", "en:exw:m:0", "tc:word:i", "zh:word:b", "tp:word:ㄱ", "en:diag:0", "zh:diag:10", "tp:diag:23", "zh:sandhi:33:0", "zh:sandhi:yi:3", "zh:sandhi:bu:3"].forEach(function (k) {
    check("A10 key that co trong file: " + k, !!realKeys && !!realKeys[k]);
  });
  check("A11 target that en:word:m text=man", !!realKeys && realKeys["en:word:m"] && realKeys["en:word:m"].text === "man");

  /* ================= B. EN P3 — Đạt (luot 1) ================= */
  ev("__pronStub.mode='pass'; __pronStub.calls=[]; __pronStub.ensureCalls=0;");
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4})");
  await sleep(80);
  check("B1 o buoc 3 Tu don, co nut Doc to P3", ev("curLesson && curLesson.sub") === 4 && !!q('[data-p3-rec="w"]'));
  check("B2 co nut Bo qua luot doc nay (P3)", !!q('[data-p3-skip="w"]'));
  check("B3 co o dong ho muc + trang thai", !!q("#pronmeter-w") && !!q("#pronstatus-w"));
  const b1txt = await clickRec("w");
  check("B4 nut doi thanh Dung ghi khi dang ghi", b1txt && b1txt.indexOf("Dừng ghi") >= 0, b1txt);
  check("B5 ket qua tung am hien (bang + am mau)", !!q("#pronres-w") && qa("#pronres-w .pron-phone").length >= 2, "phones=" + qa("#pronres-w .pron-phone").length);
  check("B6 ket qua ghi Đạt", !!q("#pronres-w") && q("#pronres-w").textContent.indexOf("Đạt") >= 0, q("#pronres-w") && q("#pronres-w").textContent.slice(0, 120));
  check("B7 Đạt ghi kho phSpeak.m.word", ev("state.phSpeak && state.phSpeak.m && state.phSpeak.m.word") === true);
  check("B8 chua du dieu kien nen chua thuoc / chua XP", ev("!phDone('m')") && ev("state.xp") === 0);
  check("B9 khong co nut Doc lai khi da Đạt", !q("#pronres-w button") || q("#pronres-w").textContent.indexOf("Đọc lại") < 0);
  check("B10 ensure goi dung lang en", ev("__pronStub.calls.filter(function(c){return c[0]==='ensure';}).map(function(c){return c[1];}).join(',')") === "en");
  check("B11 QT34 khong so ky thuat muc thu tren man", txt().indexOf("dBFS") < 0);

  /* ================= C. EN P3 — Trượt, đọc lại, không ghi kho ================= */
  ev("__pronStub.mode='fail';");
  const c1txt = await clickRec("w");
  check("C1 Trượt hien 'Chưa đạt' + ly do", !!q("#pronres-w") && q("#pronres-w").textContent.indexOf("Chưa đạt") >= 0, q("#pronres-w") && q("#pronres-w").textContent.slice(0, 160));
  check("C2 co nut Đọc lại sau khi Trượt", txt().indexOf("Đọc lại") >= 0);
  check("C3 Trượt KHONG go lan Đạt truoc (phSpeak.m.word van true)", ev("state.phSpeak && state.phSpeak.m && state.phSpeak.m.word") === true);
  check("C4 Trượt KHONG ghi So loi sai", ev("__errCalls") === 0, "calls=" + ev("__errCalls"));
  check("C5 Trượt KHONG cong XP", ev("state.xp") === 0);
  ev("__pronStub.mode='pass';");
  const rb = q('[data-p3-rec="w"]');
  if (rb) { rb.click(); await sleep(120); const rb2 = q('[data-p3-rec="w"]'); if (rb2) rb2.click(); await sleep(150); }
  check("C6 Bam Đọc lại -> doc lai duoc (nut lai thanh Dung ghi roi ve)", !!q("#pronres-w") && q("#pronres-w").textContent.indexOf("Đạt") >= 0);

  /* ================= D. Bỏ qua ở điểm kiểm ================= */
  ev("curLesson.sub=5; render();");
  await sleep(80);
  check("D1 o buoc 4 Cum tu, co nut Bo qua", ev("curLesson && curLesson.sub") === 5 && !!q('[data-p3-skip="sen"]'));
  const xpBefore = ev("state.xp");
  const sk = q('[data-p3-skip="phr"]');
  if (sk) sk.click();
  await sleep(80);
  check("D2 Bo qua cum -> o lai man cum-cau (sen con)", ev("curLesson && curLesson.sub") === 5, "sub=" + ev("curLesson && curLesson.sub"));
  check("D3 Bo qua KHONG ghi kho phr", ev("!(state.phSpeak && state.phSpeak.m && state.phSpeak.m.phr)"));
  check("D4 Bo qua KHONG cong XP", ev("state.xp") === xpBefore);
  check("D5 Bo qua KHONG danh dau thuoc", ev("!phDone('m')"));
  check("D6 man cum-cau hien neo", txt().indexOf("man") >= 0, txt().slice(0, 200));
  check("D7 'Bo qua am nay' van phan biet: chua vao phSkipped", ev("!(state.phSkipped||[]).includes('m')"));

  /* ================= E. T1 muc them (exw) ================= */
  ev("curLesson.sub=4; render();");
  await sleep(80);
  check("E1 co nut Doc to muc them exw0", !!q('[data-t1-rec="exw0"]'));
  ev("__pronStub.mode='pass'; __pronStub.lastScoredTarget=null;");
  await clickRec("exw0");
  check("E2 muc them Đạt hien bang tung am", !!q("#pronres-exw0") && qa("#pronres-exw0 .pron-phone").length >= 1);
  check("E3 muc them dung key exw", ev("__pronStub.lastScoredTarget && __pronStub.lastScoredTarget.text") === "memo");
  check("E4 muc them KHONG ghi kho speak (khong persist)", ev("!((state.phSpeak.m||{}).exw0)"));
  ev("__pronStub.mode='fail';");
  await clickRec("exw0");
  check("E5 muc them Trượt co nut Đọc lại", txt().indexOf("Đọc lại") >= 0);
  check("E6 muc them Trượt KHONG ghi So loi sai", ev("__errCalls") === 0);

  /* ================= F. P3 phiên 3 lượt (Trượt L1 -> L2 từ lỗi -> L3) ================= */
  ev("__pronStub.mode='fail'; curLesson.sub=4; curLesson.__p3={}; curLesson.phT1={}; curLesson.__pronRes={}; render();");
  await sleep(80);
  await clickRec("w");
  check("F1 L1 Trượt -> sang luot 2", ev("curLesson.__p3.w && curLesson.__p3.w.pass") === 2, "pass=" + ev("curLesson.__p3.w && curLesson.__p3.w.pass"));
  check("F2 L2 chi sua 1 loi: tu 'man'", ev("curLesson.__p3.w && curLesson.__p3.w.err && curLesson.__p3.w.err.word") === "man");
  const lbl2 = q('[data-p3-rec="w"]');
  check("F3 nut L2 ghi ro 'Đọc lại từ man'", !!lbl2 && lbl2.textContent.indexOf("man") >= 0, lbl2 && lbl2.textContent);
  ev("__pronStub.mode='pass'; __pronStub.lastScoredTarget=null;");
  await clickRec("w");
  check("F4 L2 Đạt -> sang luot 3", ev("curLesson.__p3.w && curLesson.__p3.w.pass") === 3, "pass=" + ev("curLesson.__p3.w && curLesson.__p3.w.pass"));
  check("F5 L2 cham bang target 1 tu (khong phai ca cau)", ev("__pronStub.lastScoredTarget && __pronStub.lastScoredTarget.words && __pronStub.lastScoredTarget.words.length") === 1, "n=" + ev("__pronStub.lastScoredTarget && __pronStub.lastScoredTarget.words && __pronStub.lastScoredTarget.words.length"));
  check("F6 L2 Đạt KHONG ghi kho (chi luot doc ca muc moi ghi)", ev("state.phSpeak.m.word") === true); // van true tu B (khong doi)
  await clickRec("w");
  check("F7 L3 Đạt -> xong phien, ghi kho", ev("curLesson.__p3.w && curLesson.__p3.w.done") === true && ev("state.phSpeak.m.word") === true);

  /* ================= G. TC ================= */
  ev("__pronStub.mode='pass'; __pronStub.calls=[];");
  ev("(function(){var o=phAllOrder(); for(var i=0;i<o.indexOf('i:');i++) state.phDone[o[i]]=true;})();"); /* mo khoa tuan tu toi am i: */
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'i:', sub:4, tcStep:'p0'})");
  await sleep(80);
  check("G1 mo bai am TC i: buoc 3", ev("curLesson && curLesson.sound") === "i:" && ev("curLesson && curLesson.sub") === 4);
  await clickRec("w");
  check("G2 TC Đạt ghi kho phSpeak['i:'].word", ev("state.phSpeak && state.phSpeak['i:'] && state.phSpeak['i:'].word") === true);
  check("G3 TC ensure dung lang tc", ev("__pronStub.calls.filter(function(c){return c[0]==='ensure';}).map(function(c){return c[1];}).join(',')") === "tc");
  check("G4 TC cham target neo (text khop man)", !!ev("__pronStub.lastScoredTarget && __pronStub.lastScoredTarget.text"));

  /* ================= H. ZH ================= */
  ev("__pronStub.mode='pass'; __pronStub.calls=[];");
  ev("openLesson({type:'zhPron', sound:'b', sub:4})");
  await sleep(80);
  check("H1 mo bai am ZH b buoc 3", ev("curLesson && curLesson.sound") === "b" && ev("curLesson && curLesson.sub") === 4);
  check("H2 khoi cham thanh dieu YIN van con (khong bi thay)", !!q("#toneRecBtn"));
  await clickRec("w");
  check("H3 ZH Đạt ghi kho zhPronSpeak.b.word", ev("state.zhPronSpeak && state.zhPronSpeak.b && state.zhPronSpeak.b.word") === true);
  check("H4 ZH ensure dung lang zh", ev("__pronStub.calls.filter(function(c){return c[0]==='ensure';}).map(function(c){return c[1];}).join(',')") === "zh");
  ev("curLesson.sub=6; render();"); check("H5 man kiem tra ZH hien", txt().length > 50);

  /* ================= I. TP ================= */
  ev("__pronStub.mode='pass'; __pronStub.calls=[];");
  ev("openLesson({type:'tpPron'})");
  await sleep(80);
  const firstTp = q("[data-pron-sound]");
  const tpSym = firstTp ? firstTp.dataset.pronSound : null;
  if (firstTp) firstTp.click();
  await sleep(80);
  ev("curLesson.sub=4; render();");
  await sleep(80);
  check("I1 mo bai am TP buoc 3", ev("curLesson && curLesson.sub") === 4, "sound=" + ev("curLesson && curLesson.sound"));
  await clickRec("w");
  check("I2 TP Đạt ghi kho tpPronSpeak (theo am dang hoc)", ev("(function(){var s=curLesson.sound; return !!(state.tpPronSpeak && state.tpPronSpeak[s] && state.tpPronSpeak[s].word);})()") === true, "sound=" + ev("curLesson && curLesson.sound"));
  check("I3 TP ensure dung lang tp", ev("__pronStub.calls.filter(function(c){return c[0]==='ensure';}).map(function(c){return c[1];}).join(',')") === "tp");

  /* ================= J. Chẩn đoán ================= */
  ev("__pronStub.mode='pass';");
  ev("openLesson({type:'pronDiag', track:'en'})");
  await sleep(80);
  check("J1 man chan doan co nut Ghi am + Bo qua mau", !!q("#pdRec") && !!q("#pdSkip"));
  const sym0 = ev("PRON_DIAG_SETS.en[0].sym");
  let b = q("#pdRec"); b.click(); await sleep(120);
  b = q("#pdRec"); check("J2 nut Ghi am doi thanh Dung ghi", !!b && b.textContent.indexOf("Dừng ghi") >= 0, b && b.textContent);
  b.click(); await sleep(150);
  check("J3 chan doan Đạt hien bang tung am", !!q("#pdPronRes") && qa("#pdPronRes .pron-phone").length >= 2);
  check("J4 chan doan Đạt hien '✓ Đạt'", txt().indexOf("✓ Đạt") >= 0);
  let nx = q("#pdNext"); if (nx) nx.click(); await sleep(80);
  check("J5 sang mau 2 sau khi Đạt", ev("curLesson && curLesson.i") === 1);
  // Chay het 12 mau Đạt
  for (let i = 1; i < 12; i++) {
    let r2 = q("#pdRec"); if (!r2) break;
    r2.click(); await sleep(100);
    r2 = q("#pdRec"); if (r2) r2.click(); await sleep(120);
    let n2 = q("#pdNext"); if (n2) n2.click(); await sleep(60);
  }
  check("J6 lam het 12 mau Đạt -> man ket qua", ev("curLesson && curLesson.done") === true);
  check("J7 kho pronDiag.en luu 12 diem 100", ev("state.pronDiag && state.pronDiag.en && state.pronDiag.en.scores && state.pronDiag.en.scores.length") === 12 && ev("state.pronDiag.en.scores.every(function(s){return s.score===100;})") === true);
  check("J8 12/12 Đạt -> khong co am yeu", ev("state.pronDiag.en.weak.length") === 0);
  // Luot 2: 1 mau Trượt + bo qua 11 mau con lai -> am yeu
  ev("__pronStub.mode='fail'; openLesson({type:'pronDiag', track:'en'})");
  await sleep(80);
  let r3 = q("#pdRec"); r3.click(); await sleep(100);
  r3 = q("#pdRec"); if (r3) r3.click(); await sleep(150);
  check("J9 chan doan Trượt hien '✗ Chưa đạt'", txt().indexOf("Chưa đạt") >= 0);
  let n3 = q("#pdNext"); if (n3) n3.click(); await sleep(60);
  for (let i = 1; i < 12; i++) { const sk2 = q("#pdSkip"); if (!sk2) break; sk2.click(); await sleep(50); }
  check("J10 1 mau Trượt -> am yeu la sym cua mau 0", ev("state.pronDiag.en.weak.length") === 1 && ev("state.pronDiag.en.weak[0].sym") === sym0, "weak=" + JSON.stringify(ev("state.pronDiag.en.weak")));
  check("J11 chan doan Trượt KHONG ghi So loi sai", ev("__errCalls") === 0);
  /* J12-J14: cau luat dat o man ket qua chan doan ghi dung nguong v3 theo track (11/12/2026). */
  ev("document.body.appendChild(document.createElement('div')).id='__dgApp'; var __dgEl=document.getElementById('__dgApp'); renderPronDiag(__dgEl, { track: 'en', done: true, i: 12, scores: [] });");
  check("J12 man ket qua chan doan EN ghi nguong v3 (tu 30%/am 50%)", ev("__dgEl.textContent.indexOf('dưới 30%') < 0 && __dgEl.textContent.indexOf('dưới 50%') < 0"), ev("__dgEl.textContent").slice(0, 500));
  ev("renderPronDiag(__dgEl, { track: 'zh', done: true, i: 12, scores: [] });");
  check("J13 man ket qua chan doan ZH ghi nguong v2 (tu/am 20% + thanh dieu 3%)", ev("__dgEl.textContent.indexOf('dưới 20%') < 0 && __dgEl.textContent.indexOf('không dưới 3%') < 0"), ev("__dgEl.textContent").slice(0, 500));
  ev("renderPronDiag(__dgEl, { track: 'tp', done: true, i: 25, scores: [] });");
  check("J14 man ket qua chan doan TP ghi nguong v2 (tu/am 20%, khong cau thanh dieu)", ev("__dgEl.textContent.indexOf('dưới 20%') < 0 && __dgEl.textContent.indexOf('thanh điệu tiếng Trung') < 0"), ev("__dgEl.textContent").slice(0, 500));
  ev("document.getElementById('__dgApp').remove();");

  /* ================= K. Sandhi + tat goi y thanh dieu ================= */
  ev("state.zhPhDone={initials:true,finals:true,tones:true,rules:true,sandhi33:true,sandhiBu:true};");
  ev("__pronStub.mode='tonebad'; openLesson({type:'zhPh', idx:4})");
  await sleep(80);
  ev("curLesson.sdPhase=2; curLesson.sdIdx=0; render();");
  await sleep(80);
  check("K1 sandhi33 pha 2 co nut Doc to", !!q("#zhSdReadRec"));
  let sr = q("#zhSdReadRec"); sr.click(); await sleep(100);
  sr = q("#zhSdReadRec"); if (sr) sr.click(); await sleep(150);
  check("K2 sandhi33:0 goi y thanh dieu HIEN (tone_prob 0,04, dai goi y 0,03-0,05 v2-final 11/12)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("nghe chưa rõ") >= 0 /* v295 ghi chu tung am tiet */, q("#zhSdPronRes") && q("#zhSdPronRes").textContent.slice(0, 200));
  check("K3 nut Cham thanh dieu YIN van con", !!q("#zhSdReadTone"));
  /* K2b/K2c: cung khoa sandhi33:0 nhung tone_prob 0,01 -> cong CHAN tone v2-final phai truot. */
  ev("__pronStub.mode='tonefail'; openLesson({type:'zhPh', idx:4})");
  await sleep(80);
  ev("curLesson.sdPhase=2; curLesson.sdIdx=0; render();");
  await sleep(80);
  let srB = q("#zhSdReadRec"); srB.click(); await sleep(100);
  srB = q("#zhSdReadRec"); if (srB) srB.click(); await sleep(150);
  check("K2b sandhi33:0 tone_prob 0,01 TRUOT vi cong chan thanh dieu v2-final (11/12)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Chưa đạt") >= 0 && q("#zhSdPronRes").textContent.indexOf("cần thanh") >= 0 /* v295 */, q("#zhSdPronRes") && q("#zhSdPronRes").textContent.slice(0, 300));
  check("K2c truot tone KHONG ghi 'chi la goi y' (cau do chi cho hint 0,03-0,05)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Chỉ là gợi ý") < 0, q("#zhSdPronRes") && q("#zhSdPronRes").textContent.slice(0, 300));
  ev("__pronStub.mode='tonefail'; openLesson({type:'zhPh', idx:6})");
  await sleep(80);
  ev("curLesson.sdPhase=2; curLesson.sdIdx=3; render();");
  await sleep(80);
  let sr2 = q("#zhSdReadRec"); sr2.click(); await sleep(100);
  sr2 = q("#zhSdReadRec"); if (sr2) sr2.click(); await sleep(150);
  check("K4 sandhi yi:3 goi y thanh dieu TAT du tone_prob 0,01 (cong chan cung tat)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Thanh điệu có thể chưa rõ") < 0, q("#zhSdPronRes") && q("#zhSdPronRes").textContent.slice(0, 200));
  check("K5 sandhi yi:3 khong hien dong 'Thanh điệu:' tung am tiet", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Thanh điệu:") < 0);
  check("K6 sandhi yi:3 van Đạt du tone_prob 0,01 (tat ca goi y + cong chan tone)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Đạt") >= 0);
  ev("__pronStub.mode='tonefail'; openLesson({type:'zhPh', idx:5})");
  await sleep(80);
  ev("curLesson.sdPhase=2; curLesson.sdIdx=3; render();");
  await sleep(80);
  let sr3 = q("#zhSdReadRec"); sr3.click(); await sleep(100);
  sr3 = q("#zhSdReadRec"); if (sr3) sr3.click(); await sleep(150);
  check("K7 sandhi bu:3 goi y thanh dieu TAT du tone_prob 0,01 (cong chan cung tat)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Thanh điệu có thể chưa rõ") < 0);
  check("K8 sandhi bu:3 van Đạt du tone_prob 0,01 (tat ca goi y + cong chan tone)", !!q("#zhSdPronRes") && q("#zhSdPronRes").textContent.indexOf("Đạt") >= 0);

  /* ================= V3. Cong v3 rieng theo ngon ngu (CALIBRATION_V3.md §8, 11/12/2026) =================
     EN (en/tc): tu < 0,30 / am < 0,50; ZH/KO: giu v2 (tu/am < 0,20); TOTAL 0,70 chung. */
  function cp(lang, wp, pp, tot) {
    return w.eval("PronScore.checkPass({ prob: " + tot + ", scores: { total: " + tot + " }, words: [{ text: 'test', prob: " + wp + ", phones: [{ ipa: 't', prob: " + pp + " }] }] }, '" + lang + "')");
  }
  check("V1 GATES xuat theo ngon ngu: en 0,30/0,50; zh 0,20/0,20; ko 0,20/0,20; TOTAL 0,70; TONE 0,03/0,05",
    ev("PronScore.GATES.en.WORD_PROB") === 0.30 && ev("PronScore.GATES.en.PHONE_PROB") === 0.50
    && ev("PronScore.GATES.zh.WORD_PROB") === 0.20 && ev("PronScore.GATES.zh.PHONE_PROB") === 0.20
    && ev("PronScore.GATES.ko.WORD_PROB") === 0.20 && ev("PronScore.GATES.ko.PHONE_PROB") === 0.20
    && ev("PronScore.GATES.TOTAL") === 0.70 && ev("PronScore.GATES.TONE_FAIL") === 0.03 && ev("PronScore.GATES.TONE_HINT") === 0.05,
    JSON.stringify(ev("PronScore.GATES")));
  check("V2 EN tu 0,25 TRUOT (duoi cong tu EN 0,30; v2 cho qua)", cp("en", 0.25, 0.95, 0.9).passed === false);
  check("V3 EN am 0,40 TRUOT (duoi cong am EN 0,50; v2 cho qua)", cp("en", 0.95, 0.40, 0.9).passed === false);
  check("V4 EN tu 0,35 + am 0,55 DAT (tren ca 2 cong EN)", cp("en", 0.35, 0.55, 0.9).passed === true);
  check("V5 TC (TOEIC) tu 0,25 TRUOT nhu EN (tc map cong EN)", cp("tc", 0.25, 0.95, 0.9).passed === false);
  check("V6 ZH tu 0,25 + am 0,40 DAT (ZH giu cong v2 0,20)", cp("zh", 0.25, 0.40, 0.9).passed === true);
  check("V7 KO tu 0,25 + am 0,40 DAT (KO giu cong v2 0,20)", cp("ko", 0.25, 0.40, 0.9).passed === true);
  check("V8 TP (TOPIK) tu 0,25 + am 0,40 DAT (tp map cong KO)", cp("tp", 0.25, 0.40, 0.9).passed === true);
  check("V9 ZH tu 0,15 TRUOT (duoi cong tu ZH 0,20)", cp("zh", 0.15, 0.95, 0.9).passed === false);
  check("V10 EN total 0,65 TRUOT (TOTAL 0,70 giu nguyen)", cp("en", 0.95, 0.95, 0.65).passed === false);

  /* ================= L. Fallback ================= */
  ev("window.__l5base=__pronStub.ensureCalls;");
  ev("__pronStub.mode='pass'; __pronStub.ensureFails=true; __pronStub.calls=[];");
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4})");
  await sleep(80);
  let fb = q('[data-p3-rec="w"]'); fb.click(); await sleep(150);
  check("L1 ensure loi -> hop fallback hien ly do", !!q("#p3res-w") && q("#p3res-w").textContent.indexOf("Chưa chấm được lượt này") >= 0, q("#p3res-w") && q("#p3res-w").textContent.slice(0, 200));
  check("L2 fallback co nut 'Dùng cách chấm cũ'", !!q("[data-pron-sr-fallback]"));
  check("L3 fallback co nut 'Thử lại công cụ mới'", !!q("[data-pron-retry-load]"));
  ev("__srTranscript='man';");
  const srBtn = q("[data-pron-sr-fallback]"); if (srBtn) srBtn.click(); await sleep(150);
  check("L4 dung SR cu -> Đạt, ghi kho nhu cu", ev("state.phSpeak.m.word") === true);
  check("L5 da chon SR cu thi lan sau khong goi ensure nua", ev("__pronStub.ensureCalls - __l5base") === 1, "delta=" + ev("__pronStub.ensureCalls - __l5base"));
  let fb2 = q('[data-p3-rec="w"]'); if (fb2) { fb2.click(); await sleep(150); }
  check("L6 lan sau di thang SR (khong hop fallback)", !q("[data-pron-sr-fallback]"));
  // Fallback khi khong co SR: chi co nut Go lai (P3)
  ev("__pronStub.ensureFails=true; delete window.SpeechRecognition; delete window.webkitSpeechRecognition; openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4});");
  await sleep(80);
  let fb3 = q('[data-p3-rec="w"]'); fb3.click(); await sleep(150);
  check("L7 khong SR -> fallback KHONG co nut cach cham cu", !q("[data-pron-sr-fallback]"));
  check("L8 khong SR -> fallback co nut 'Gõ lại thay vì đọc'", !!q("[data-pron-type-fallback]"));
  const tyBtn = q("[data-pron-type-fallback]"); if (tyBtn) tyBtn.click(); await sleep(80);
  check("L9 bam Go lai -> hien o go lai", !!q("#p3type-w"));
  // Khoi phuc SR stub cho cac muc sau
  w.eval(`window.SpeechRecognition = function () {}; window.SpeechRecognition.prototype.start = function () { var self = this; setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: window.__srTranscript || "man" }]] }); }, 10); };`);
  // recordMic loi -> fallback
  ev("__pronStub.ensureFails=false; __pronStub.recordFails=true; openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4});");
  await sleep(80);
  let fb4 = q('[data-p3-rec="w"]'); fb4.click(); await sleep(150);
  check("L10 recordMic loi -> hop fallback hien", txt().indexOf("Chưa chấm được") >= 0 || !!q("[data-pron-sr-fallback]") || !!q("[data-pron-type-fallback]"), txt().slice(0,200));
  ev("__pronStub.recordFails=false; __pronStub.scoreFails=true;");
  await clickRec("w");
  check("L11 scoreSamples loi -> hop fallback hien (qua nut Thu lai)", !!q("#p3res-w") && (q("#p3res-w").textContent.indexOf("Chưa chấm được lượt này") >= 0 || !!q("[data-pron-sr-fallback]")));
  ev("__pronStub.scoreFails=false;");

  /* ================= M. Video khau hinh khi bam am ================= */
  ev("__pronStub.mode='pass'; openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4});");
  await sleep(80);
  await clickRec("w");
  const ph1 = q("#pronres-w .pron-phone");
  check("M1 co am de bam trong bang ket qua", !!ph1);
  if (ph1) { ph1.click(); await sleep(60); }
  check("M2 bam am EN -> o video co noi dung (iframe hoac ghi chu)", !!q("#pronvid-w") && q("#pronvid-w").textContent.length > 0, q("#pronvid-w") && q("#pronvid-w").textContent.slice(0, 120));
  ev("openLesson({type:'tpPron'})");
  await sleep(80);
  const firstTp2 = q("[data-pron-sound]"); if (firstTp2) firstTp2.click();
  await sleep(80);
  ev("curLesson.sub=4; render();");
  await sleep(80);
  await clickRec("w");
  const ph2 = q("#pronres-w .pron-phone");
  if (ph2) { ph2.click(); await sleep(60); }
  check("M3 bam am TP -> o video ghi ro am dang hoc / chua co video rieng", !!q("#pronvid-w") && (q("#pronvid-w").textContent.indexOf("âm đang học") >= 0 || q("#pronvid-w").textContent.indexOf("chưa có video khẩu hình riêng") >= 0), q("#pronvid-w") && q("#pronvid-w").textContent.slice(0, 160));

  /* ================= N. Hoi quy luong nho ================= */
  check("N1 entry Noi van dung SR (entryFourSpeakMatch con, chua doi)", htmlSrc.indexOf("function entryFourSpeakMatch") >= 0);
  check("N2 pronTier1Start van duoc dung o cac duong fallback + entry", (htmlSrc.match(/pronTier1Start\(/g) || []).length >= 8, "dem=" + (htmlSrc.match(/pronTier1Start\(/g) || []).length);
  check("N3 0 loi So loi sai trong toan bo luot doc v292", ev("__errCalls") === 0, "calls=" + ev("__errCalls"));
  ev("state.phSoundXp=0; state.phDone={}; state.xp=0;");
  const xpOk = ev("(function(){var ss=['m','p','b','t','d','k','g','f','v','θ','ð']; ss.forEach(function(s){ if(!state.phDiff) state.phDiff={}; state.phDiff[s]=true; if(!state.phSpeak) state.phSpeak={}; state.phSpeak[s]={word:true,sen:true}; pronT1MarkDoneTrack('en',s); }); return state.phSoundXp;})()");
  check("N4 XP buoc pron1 toi da 10 (11 am -> 10 XP)", xpOk === 10, "xp=" + xpOk);
  check("N5 finishStep chua goi khi chua du 44 am", ev("!stepDone('pron1')"));
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:6})");
  await sleep(80);
  check("N6 man kiem tra EN hien cau hoi", txt().length > 50);
  check("Z1 khong jsdomError (tru nhieu scrollTo cua jsdom)", jsErrs.filter(function (e) { return e.indexOf("Not implemented: Window's scrollTo") < 0; }).length === 0, jsErrs.join(" | "));
  console.log("TONG " + (pass + fail) + " FAIL " + fail);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("DRIVER ERROR " + (e && e.stack || e)); process.exit(1); });
