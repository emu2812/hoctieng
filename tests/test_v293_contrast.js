// test_v293_contrast.js — pin v293 C2: cham doi chieu + cong pro_score EN/TC
// + bo tu moi PH_WORDS (du lieu THAT C1) + dau noi P0 (TP bien am, ZH Noi,
// SRS/am yeu/weakEx/sylDetail co target thi PronScore, khong thi SR).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v293_contrast.js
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
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([{ kind: "audioinput" }]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let loadErr = null;
try { w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); } catch (e) { loadErr = e; }
check("Z0 nap source khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 300); } };
const q = (s) => doc.querySelector(s);
const qa = (s) => Array.prototype.slice.call(doc.querySelectorAll(s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const txt = () => { const a = q("#app"); return a ? a.textContent.replace(/\s+/g, " ").trim() : ""; };

/* ---- Stub PronScore: giu checkPass/checkContrast/render that; scorer theo text ---- */
w.eval(`(function () {
  window.__stub = { probByText: {}, phoneProbByText: {}, scoreCalls: [], throwOnText: null, ensureLangs: [] };
  function mkTarget(text, lang, ipa) {
    var toks = (lang === "zh" || lang === "ko") ? String(text).replace(/\\s+/g, "").split("") : String(text).split(" ");
    return { format: "pronunciada-target", lang: lang, text: text, version: 1, warnings: [],
      words: toks.map(function (t) { return { text: t, char_span: [0, t.length],
        syllables: [{ text: "", stress: 1, tone: null, tone_lexical: null, tone_alts: [],
          phones: [{ ipa: ipa || "m", alts: [], length: null, nucleus: false, tense: null }, { ipa: "a", alts: [], length: null, nucleus: true, tense: null }] }],
        alternatives: [] }; }) };
  }
  window.__mkTarget = mkTarget;
  window.PRON_TARGETS = {
    "en:word:m": mkTarget("man", "en", "m"), "en:anchor:m:word": mkTarget("man", "en", "m"), "en:anchor:m:word:alt": mkTarget("nan", "en", "n"),
    "en:word:m:alt": mkTarget("nan", "en", "n"),
    /* E1 alt cau: "I think so." -> "I sink so." (meta wordIdx=1 nhu du lieu that) */
    "en:sen:θ": mkTarget("I think so.", "en", "θ"),
    "en:sen:θ:alt": mkTarget("I sink so.", "en", "s"),
    "tp:bs:0:0": mkTarget("TPBS0", "ko", "k"),
    "zh:spk:0:0": mkTarget("ZHSPK0", "zh", "n")
  };
  window.PRON_ALT_META = {
    "en:word:m:alt": { altText: "nan", targetText: "man", wordIdx: 0, phoneIdx: 0, targetIpa: "m", altIpa: "n" }, "en:anchor:m:word:alt": { altText: "nan", targetText: "man", wordIdx: 0, phoneIdx: 0, targetIpa: "m", altIpa: "n" },
    "en:sen:θ:alt": { altText: "I sink so.", targetText: "I think so.", wordIdx: 1, phoneIdx: 0, targetIpa: "θ", altIpa: "s" }
  };
  /* v293 C3: file target the tu da nap nhung rong (tu zebra khong co target
     bai am lan the tu -> van phai roi ve SR o F4). */
  window.PRON_VOCAB_TARGETS_EN = {}; window.PRON_VOCAB_TARGETS_TC = {};
  window.PRON_VOCAB_TARGETS_ZH = {}; window.PRON_VOCAB_TARGETS_TP = {};
  var PS = window.PronScore;
  PS.ensureCurrent = function (lang) { window.__stub.ensureLangs.push(lang); return Promise.resolve(true); };
  PS.loadTargets = function () { return Promise.resolve(window.PRON_TARGETS); };
  PS.recordMic = function (opts) {
    if (opts && opts.onLevel) opts.onLevel({ pct: 55, label: "ổn", meterMaxDb: -8 });
    return Promise.resolve({ stop: function () {
      return Promise.resolve({ samples: new Float32Array(16000),
        diag: { peak_dbfs: -10, rms_dbfs: -20, clipped_share: 0, duration_s: 1, warnings: [], retry_recommended: false },
        durationS: 1, meterMaxDb: -8 });
    } });
  };
  PS.scoreSamples = function (samples, target) {
    window.__stub.scoreCalls.push(target.text);
    if (window.__stub.throwOnText === target.text) throw new Error("scorer loi alt (gia lap)");
    var p = (target.text in window.__stub.probByText) ? window.__stub.probByText[target.text] : 0.95;
    var pp = (target.text in window.__stub.phoneProbByText) ? window.__stub.phoneProbByText[target.text] : p;
    var words = (target.words || []).map(function (wd) {
      var phs = [];
      (wd.syllables || []).forEach(function (sy) { (sy.phones || []).forEach(function (ph) { phs.push({ ipa: ph.ipa, prob: pp, score: 1.9 }); }); });
      return { text: wd.text, prob: p, phones: phs, omitted: false };
    });
    return { prob: p, scores: { total: 0.9, accuracy: 0.9, fluency: 0.85 }, words: words };
  };
})();`);
w.eval(`(function () {
  window.__srCalls = 0;
  window.SpeechRecognition = function () {};
  window.SpeechRecognition.prototype.start = function () {
    window.__srCalls++;
    var self = this;
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: window.__srTranscript || "man" }]] }); }, 10);
  };
})();`);

async function land() {
  ev("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();");
  await sleep(60);
}
async function clickBtn(sel) {
  let b = q(sel); if (!b) return "no-btn";
  b.click(); await sleep(120);
  b = q(sel); if (!b) return "no-btn-after";
  const t = b.textContent;
  b.click(); await sleep(160);
  return t;
}

(async () => {
  await land();

  /* ============ A. checkContrast don vi ============ */
  check("A1 checkContrast ton tai", ev("typeof PronScore.checkContrast") === "function");
  const cc = (r, a, m) => ev("PronScore.checkContrast(" + JSON.stringify(r) + "," + JSON.stringify(a) + "," + JSON.stringify(m) + ")");
  let r1 = cc({ words: [{ text: "think", prob: 0.80, phones: [{ ipa: "θ", prob: 0.70 }] }] },
              { words: [{ text: "sink", prob: 0.90, phones: [{ ipa: "s", prob: 0.85 }] }] },
              { altText: "sink", targetText: "think", wordIdx: 0, phoneIdx: 0, targetIpa: "θ", altIpa: "s" });
  check("A2 diff_word>0 + diff_phone>0 -> TRUOT, ly do nghe giong alt + am dich",
    r1.passed === false && r1.diffWord > 0 && r1.diffPhone > 0 && r1.reason.indexOf("nghe giống “sink” hơn “think”") >= 0 && r1.reason.indexOf("/θ/") >= 0, JSON.stringify(r1));
  let r2 = cc({ words: [{ text: "think", prob: 0.90, phones: [{ ipa: "θ", prob: 0.85 }] }] },
              { words: [{ text: "sink", prob: 0.80, phones: [{ ipa: "s", prob: 0.70 }] }] },
              { altText: "sink", targetText: "think", wordIdx: 0, phoneIdx: 0 });
  check("A3 diff<=0 ca hai -> DAT", r2.passed === true && r2.diffWord < 0 && r2.diffPhone < 0, JSON.stringify(r2));
  let r3 = cc({ words: [{ text: "seat", prob: 0.90, phones: [{ ipa: "s", prob: 0.9 }] }] },
              { words: [{ text: "see", prob: 0.95, phones: [{ ipa: "s", prob: 0.99 }] }] },
              { altText: "see", targetText: "seat", wordIdx: 0, phoneIdx: -1 });
  check("A4 phoneIdx=-1 (xoa phu am cuoi): chi diff_word, diffPhone=null, TRUOT",
    r3.passed === false && r3.diffPhone === null && r3.diffWord > 0, JSON.stringify(r3));
  let r4 = cc({ words: [{ text: "seat", prob: 0.95, phones: [{ ipa: "s", prob: 0.9 }] }] },
              { words: [{ text: "see", prob: 0.90, phones: [{ ipa: "s", prob: 0.99 }] }] },
              { altText: "see", targetText: "seat", wordIdx: 0, phoneIdx: -1 });
  check("A5 phoneIdx=-1 + diff_word<=0 -> DAT (khong lay diff phone)", r4.passed === true, JSON.stringify(r4));
  // KO tense: ipa hai ve giong het, word prob bao hoa 1.0, diff_phone tai vi tri tense
  let r5 = cc({ words: [{ text: "다", prob: 1.0, phones: [{ ipa: "t", prob: 0.60 }] }] },
              { words: [{ text: "따", prob: 1.0, phones: [{ ipa: "t", prob: 0.78 }] }] },
              { altText: "따", targetText: "다", wordIdx: 0, phoneIdx: 0, targetIpa: "t", altIpa: "t" });
  check("A6 KO tense: diff_word=0 nhung diff_phone>0 -> TRUOT", r5.passed === false && r5.diffWord === 0 && r5.diffPhone > 0, JSON.stringify(r5));
  let r6 = cc({ words: [] }, { words: [] }, { altText: "x", targetText: "y", wordIdx: 0, phoneIdx: 0 });
  check("A7 thieu du lieu -> khong truot oan", r6.passed === true && r6.diffWord === null, JSON.stringify(r6));

  /* ============ B. Cong pro_score EN/TC ============ */
  const cp = (lang, phoneScore) => ev("PronScore.checkPass({prob:0.9,scores:{total:0.9},words:[{text:'Liver',prob:0.95,phones:[{ipa:'l',prob:0.87" +
    (phoneScore === null ? "" : ",score:" + phoneScore) + "},{ipa:'ɪ',prob:0.98,score:1.9}]}]},'" + lang + "')");
  check("B1 GATE_PHONE_SCORE_EN=0.65 xuat ra", ev("PronScore.GATES.PHONE_SCORE_EN") === 0.65);
  let bEn = cp("en", 1.061); // Liver that WASM: /l/ score 1.061/2=0.531
  check("B2 EN phone score WASM 1.061 (chuan hoa 0.531<0.65) -> TRUOT, ly do neu am /l/ + Liver",
    bEn.passed === false && bEn.reasons.join(" ").indexOf("/l/") >= 0 && bEn.reasons.join(" ").indexOf("Liver") >= 0 && bEn.reasons.join(" ").indexOf("53%") >= 0, JSON.stringify(bEn));
  check("B3 TC cung cong score nhu EN", cp("tc", 1.061).passed === false);
  check("B4 EN score 1.9 (0.95) -> DAT", cp("en", 1.9).passed === true);
  check("B5 EN score raw 0.613 (chuan hoa 0.307) -> TRUOT", cp("en", 0.613).passed === false);
  // E1 sua lo normPhoneScore: thang WASM 0-2 da xac minh (D1), LUON raw/2.
  // Ban cu "raw>1?raw/2:raw" de lot raw (0,65;1,0] qua cong du rat te.
  check("B6 EN score raw 0.80 (chuan hoa 0.40<0,65) -> TRUOT (lo cu: qua cong)", cp("en", 0.80).passed === false);
  check("B11 EN score raw 1.29 (chuan hoa 0.645<0,65) -> TRUOT, ly do 65% nguong", cp("en", 1.29).passed === false);
  check("B12 EN score raw 1.31 (chuan hoa 0.655>=0,65, cong khac dat) -> DAT", cp("en", 1.31).passed === true);
  check("B13 TC score raw 0.80 -> TRUOT nhu EN (luon raw/2)", cp("tc", 0.80).passed === false);
  check("B7 ZH khong ap cong score", cp("zh", 1.061).passed === true);
  check("B8 KO khong ap cong score", cp("ko", 0.473).passed === true);
  check("B9 TP khong ap cong score", cp("tp", 0.473).passed === true);
  check("B10 score vang mat -> bo qua cong, DAT, khong loi", cp("en", null).passed === true);

  /* ============ C. pronDoRead cham 2 lan khi co alt ============ */
  ev("state.xp=0; state.phSpeak={}; __stub.probByText={man:0.80,nan:0.90}; __stub.phoneProbByText={man:0.85,nan:0.92}; __stub.scoreCalls=[]; __stub.throwOnText=null;");
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4})");
  await sleep(80);
  check("C1 mo bai am EN m buoc Tu don", !!q('[data-p3-rec="w"]'));
  await clickBtn('[data-p3-rec="w"]');
  check("C2 cham 2 lan (man + nan)", ev("__stub.scoreCalls.join(',')") === "man,nan", ev("__stub.scoreCalls.join(',')"));
  check("C3 nghe giong nan hon -> Chua dat + ly do doi chieu hien",
    !!q("#pronres-w") && q("#pronres-w").textContent.indexOf("Chưa đạt") >= 0 && q("#pronres-w").textContent.indexOf("nghe giống “nan” hơn “man”") >= 0,
    q("#pronres-w") && q("#pronres-w").textContent.slice(0, 220));
  check("C4 truot doi chieu KHONG ghi kho phSpeak.m.word", ev("!(state.phSpeak && state.phSpeak.m && state.phSpeak.m.word)"));
  check("C5 truot doi chieu KHONG cong XP", ev("state.xp") === 0);
  check("C6 result._contrast luu diffWord/diffPhone/altText",
    ev("curLesson.__pronRes.w.result._contrast && curLesson.__pronRes.w.result._contrast.diffWord > 0 && curLesson.__pronRes.w.result._contrast.diffPhone > 0 && curLesson.__pronRes.w.result._contrast.altText") === "nan",
    JSON.stringify(ev("curLesson.__pronRes.w.result._contrast")));
  check("C7 co nut Doc lai (doc lai toi khi dung)", txt().indexOf("Đọc lại") >= 0);
  // Doc dung: nan thap hon -> Dat
  ev("__stub.probByText={man:0.95,nan:0.70}; __stub.phoneProbByText={man:0.95,nan:0.60}; __stub.scoreCalls=[];");
  await clickBtn('[data-p3-rec="w"]'); // luot 2 sua tu loi (singleWord, khong doi chieu, khong ghi kho)
  check("C8a luot 2 dung -> sang luot 3, chua ghi kho", ev("curLesson.__p3.w.pass") === 3 && ev("!(state.phSpeak.m && state.phSpeak.m.word)"),
    "pass=" + ev("curLesson.__p3.w.pass"));
  ev("__stub.scoreCalls=[];");
  await clickBtn('[data-p3-rec="w"]'); // luot 3 doc ca tu + doi chieu
  check("C8 doc dung (diff<0) -> Dat + ghi kho + cham doi chieu o luot ca tu", !!q("#pronres-w") && q("#pronres-w").textContent.indexOf("Đạt") >= 0 && ev("state.phSpeak.m.word") === true && ev("__stub.scoreCalls.join(',')") === "man,nan",
    q("#pronres-w") && q("#pronres-w").textContent.slice(0, 160));
  // Loi cham lan 2 khong hong luot
  ev("state.phSpeak={}; curLesson.__p3={}; curLesson.phT1={}; curLesson.__pronRes={}; render(); __stub.throwOnText='nan'; __stub.scoreCalls=[];");
  await sleep(80);
  await clickBtn('[data-p3-rec="w"]');
  check("C9 loi cham lan 2 -> fallback ket qua lan 1 (van Dat + ghi kho)",
    ev("state.phSpeak.m.word") === true && !!q("#pronres-w") && q("#pronres-w").textContent.indexOf("Đạt") >= 0,
    q("#pronres-w") && q("#pronres-w").textContent.slice(0, 160));
  ev("__stub.throwOnText=null;");
  // Bo qua khong ✓/XP
  ev("curLesson.sub=5; render();");
  await sleep(80);
  const xpB = ev("state.xp");
  const sk = q('[data-p3-skip="sen"]'); if (sk) sk.click();
  await sleep(80);
  check("C10 Bo qua -> sang buoc sau, khong ghi kho phr, khong XP",
    ev("curLesson.sub") === 6 && ev("!(state.phSpeak.m && state.phSpeak.m.sen)") && ev("state.xp") === xpB);

  /* ============ D. Bo tu moi PH_WORDS that hien du ============ */
  check("D0 PH_WORDS that co mat (C1)", ev("typeof PH_WORDS_EN") === "object" && ev("typeof PH_WORDS_ZH") === "object" && ev("Object.keys(PH_WORDS_EN).length") === 44 && ev("Object.keys(PH_WORDS_ZH).length") === 62);
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:4})");
  await sleep(80);
  const enM = ev("PH_WORDS_EN['m'].length");
  check("D1 EN m sub2 hien du " + enM + " tu PH_WORDS_EN (nut exw)", qa("[data-t1-rec]").filter(b => /^exw\d+$/.test(b.dataset.t1Rec)).length === Math.min(4,enM),
    "hien=" + qa("[data-t1-rec]").length + " can=" + enM);
  check("D2 EN tu them khop text PH_WORDS_EN.m[0] + ghi vi tri",
    ev("curLesson.__t1texts.exw0.text") === ev("PH_WORDS_EN['m'][0].w") && txt().indexOf("âm ở") >= 0,
    ev("curLesson.__t1texts.exw0.text") + " vs " + ev("PH_WORDS_EN['m'][0].w"));
  check("D3 key exw EN dung hop dong", ev("pronTargetKey('en','exw','m',3)") === "en:exw:m:3");
  // TC
  ev("(function(){var o=phAllOrder(); for(var i=0;i<o.indexOf('i:');i++) state.phDone[o[i]]=true;})();");
  ev("openLesson({type:'pron', step: stepById('pron1'), sound:'i:', sub:4, tcStep:'p0'})");
  await sleep(80);
  const tcI = ev("PH_WORDS_TC['i'].length");
  check("D4 TC i sub2 hien du " + tcI + " tu PH_WORDS_TC (sym My)", qa("[data-t1-rec]").filter(b => /^exw\d+$/.test(b.dataset.t1Rec)).length === Math.min(4,tcI),
    "hien=" + qa("[data-t1-rec]").length + " can=" + tcI);
  check("D5 TC tu them khop PH_WORDS_TC.i[0] + key tc:exw:i:0",
    ev("curLesson.__t1texts.exw0.text") === ev("PH_WORDS_TC['i'][0].w") && ev("pronTargetKey('tc','exw','i:',0)") === "tc:exw:i:0");
  // ZH
  ev("openLesson({type:'zhPron', sound:'b', sub:4})");
  await sleep(80);
  const zhW = ev("PH_WORDS_ZH['b'].words.length");
  check("D6 ZH b sub2 co khoi tu them du " + zhW + " tu (QT-05)", qa("[data-t1-rec]").filter(b => /^exw\d+$/.test(b.dataset.t1Rec)).length === Math.min(4,zhW),
    "hien=" + qa("[data-t1-rec]").map(b => b.dataset.t1Rec).join(",") + " can=" + zhW);
  check("D7 ZH tu them khop han PH_WORDS_ZH.b.words[0]", ev("curLesson.__t1texts.exw0.text") === ev("PH_WORDS_ZH['b'].words[0].han"));
  ev("curLesson.sub=5; render();"); await sleep(80);
  const zhP = ev("PH_WORDS_ZH['b'].phrases.length");
  check("D8 ZH b sub3 co cum them du " + zhP, qa("[data-t1-rec]").filter(b => /^exp\d+$/.test(b.dataset.t1Rec)).length === 0,
    "hien=" + qa("[data-t1-rec]").map(b => b.dataset.t1Rec).join(","));
  ev("curLesson.sub=5; render();"); await sleep(80);
  const zhS = ev("PH_WORDS_ZH['b'].sentences.length");
  check("D9 ZH b sub4 co cau them du " + zhS, qa("[data-t1-rec]").filter(b => /^exs\d+$/.test(b.dataset.t1Rec)).length === 0,
    "hien=" + qa("[data-t1-rec]").map(b => b.dataset.t1Rec).join(","));
  // TP
  ev("openLesson({type:'tpPron'})"); await sleep(80);
  const tpFirst = q("[data-pron-sound]");
  const tpSym = tpFirst ? tpFirst.dataset.pronSound : null;
  if (tpFirst) tpFirst.click();
  await sleep(80);
  ev("curLesson.sub=4; render();"); await sleep(80);
  const tpSymNow = ev("curLesson.sound");
  const tpW = ev("PH_WORDS_TP[curLesson.sound] ? PH_WORDS_TP[curLesson.sound].words.length : -1");
  check("D10 TP " + tpSymNow + " sub2 co khoi tu them du " + tpW + " tu (QT-05)",
    tpW > 0 && qa("[data-t1-rec]").filter(b => /^exw\d+$/.test(b.dataset.t1Rec)).length === Math.min(4,tpW),
    "hien=" + qa("[data-t1-rec]").map(b => b.dataset.t1Rec).join(",") + " can=" + tpW);
  ev("curLesson.sub=5; render();"); await sleep(80);
  const tpP = ev("PH_WORDS_TP[curLesson.sound].phrases.length");
  check("D11 TP sub3 co cum them du " + tpP, qa("[data-t1-rec]").filter(b => /^exp\d+$/.test(b.dataset.t1Rec)).length === 0,
    "hien=" + qa("[data-t1-rec]").map(b => b.dataset.t1Rec).join(","));
  ev("curLesson.sub=5; render();"); await sleep(80);
  const tpS = ev("PH_WORDS_TP[curLesson.sound].sentences.length");
  check("D12 TP sub4 co cau them du " + tpS, qa("[data-t1-rec]").filter(b => /^exs\d+$/.test(b.dataset.t1Rec)).length === 0,
    "hien=" + qa("[data-t1-rec]").map(b => b.dataset.t1Rec).join(","));

  /* ============ E. P0: TP bien am + ZH Noi ============ */
  ev("__stub.probByText={}; __stub.phoneProbByText={}; __stub.scoreCalls=[]; state.track='tp'; tpOpenStep('b0','home');");
  await sleep(100);
  check("E1 TP bien am b0 co nut Doc to tung vi du", qa("[data-tpbs-rec]").length >= 1, "n=" + qa("[data-tpbs-rec]").length);
  check("E2 key tp:bs dung hop dong", ev("pronTargetKey('tp','bs',0,0)") === "tp:bs:0:0");
  await clickBtn('[data-tpbs-rec="0"]');
  check("E3 TP bien am cham PronScore target tp:bs:0:0 (text TPBS0) + bang tung am",
    ev("__stub.scoreCalls.join(',')") === "TPBS0" && !!q("#tpbsres-0") && qa("#tpbsres-0 .pron-phone").length >= 1,
    ev("__stub.scoreCalls.join(',')") + " | " + (q("#tpbsres-0") && q("#tpbsres-0").textContent.slice(0, 120)));
  ev("__stub.scoreCalls=[]; openLesson({type:'zhSpeak', idx:0});");
  await sleep(100);
  check("E4 ZH Noi co nut Doc to tung luot", qa("[data-zhspeakrec]").length >= 1, "n=" + qa("[data-zhspeakrec]").length);
  check("E5 key zh:spk dung hop dong", ev("pronTargetKey('zh','spk',0,0)") === "zh:spk:0:0");
  const heardBefore = ev("JSON.stringify(curLesson.heard||{})");
  await clickBtn('[data-zhspeakrec="0"]');
  check("E6 ZH Noi cham PronScore zh:spk:0:0 + bang tung am (chi phan hoi)",
    ev("__stub.scoreCalls.join(',')") === "ZHSPK0" && !!q("#zhspkres-0") && qa("#zhspkres-0 .pron-phone").length >= 1,
    ev("__stub.scoreCalls.join(',')"));
  check("E7 ZH Noi doc to KHONG doi luat dat (heard khong tu ghi)",
    ev("JSON.stringify(curLesson.heard||{})") === heardBefore, heardBefore + " -> " + ev("JSON.stringify(curLesson.heard||{})"));

  /* ============ F. SRS/am yeu/weakEx/syl: co target -> PS, khong -> SR ============ */
  // F1: SRS tu 'man' am m co target en:word:m (+alt) -> PronScore
  ev(`state.pronSrs = { "w:en:man": { track:"en", kind:"word", sym:"m", symVi:"", word:"man", level:0, streak:0, fails:0, due:"2000-01-01", done:false } };
      __stub.probByText={man:0.95,nan:0.60}; __stub.phoneProbByText={man:0.95,nan:0.50}; __stub.scoreCalls=[]; __srCalls=0; state.xp=0;
      openLesson({type:'pronSrs', key:'w:en:man'});`);
  await sleep(100);
  check("F1 SRS co nut Doc to", !!q("#psSpeak"));
  await clickBtn("#psSpeak");
  check("F2 SRS tu co target -> cham PronScore (man+nan doi chieu), khong SR",
    ev("__stub.scoreCalls.join(',')") === "man,nan" && ev("__srCalls") === 0, ev("__stub.scoreCalls.join(',')") + " sr=" + ev("__srCalls"));
  check("F3 SRS Dat -> +5 XP + bang tung am hien sau render",
    ev("state.xp") === 5 && !!q("#psPronRes") && qa("#psPronRes .pron-phone").length >= 1,
    "xp=" + ev("state.xp") + " phones=" + qa("#psPronRes .pron-phone").length);
  // F4: SRS tu khong co target -> SR
  ev(`state.pronSrs = { "w:en:zebra": { track:"en", kind:"word", sym:"z", symVi:"", word:"zebra", level:0, streak:0, fails:0, due:"2000-01-01", done:false } };
      __stub.scoreCalls=[]; __srCalls=0; __srTranscript="zebra";
      openLesson({type:'pronSrs', key:'w:en:zebra'});`);
  await sleep(100);
  const psb = q("#psSpeak"); if (psb) psb.click();
  await sleep(250);
  check("F4 SRS tu khong co target -> giu SR cu (khong cham PronScore)",
    ev("__srCalls") === 1 && ev("__stub.scoreCalls.length") === 0, "sr=" + ev("__srCalls") + " ps=" + ev("__stub.scoreCalls.join(',')"));
  // F5: weak drill co target
  ev(`__stub.scoreCalls=[]; __srCalls=0;
      openLesson({type:'weakPronDrill', track:'en'});`);
  await sleep(80);
  ev(`curLesson.drillItems=[{key:'w:en:man',kind:'word',sym:'m',word:'man',fails:1}]; curLesson.idx=0; curLesson.results=[]; render();`);
  await sleep(80);
  check("F5 weakPronDrill be mat rieng da bo (redirect ban do am)", !q("#wpRec"));
  check("F6 on am yeu qua SRS/bai am, khong drill rieng", !q("#wpPronRes"));
  // F7: weakEx speak co target
  ev(`__stub.scoreCalls=[]; __srCalls=0; openLesson({type:'weakEx', track:'en'});`);
  await sleep(80);
  ev(`curLesson.plan={steps:[{stage:'speak',track:'en',judgeKey:'pron:s:en:m',item:{src:'pron',key:'s:en:m',sym:'m',symVi:'',word:'man',nWords:1,fails:0}}],nErr:0,nPron:1};
      curLesson.i=0; curLesson.judgedKeys={}; curLesson.results=[]; curLesson.weakExBuilt=true; render();`);
  await sleep(80);
  check("F7 weakEx giai doan Noi co nut Doc to", !!q("#WeakExRec"));
  await clickBtn("#WeakExRec");
  check("F8 weakEx tu co target -> PronScore + bang tung am",
    ev("__stub.scoreCalls.join(',')") === "man,nan" && !!q("#WeakExPronRes") && qa("#WeakExPronRes .pron-phone").length >= 1,
    ev("__stub.scoreCalls.join(',')"));
  // F9: sylDetail co target
  ev(`__stub.scoreCalls=[]; __srCalls=0;
      openLesson({type:'sylDetail', track:'en', word:'man', sym:'m', ipa:'/mæn/'});`);
  await sleep(100);
  check("F9 sylDetail co nut Doc lai", !!q("#sylRec"), txt().slice(0, 200));
  await clickBtn("#sylRec");
  check("F10 sylDetail tu co target -> PronScore + bang tung am + wordPron ghi",
    ev("__stub.scoreCalls.join(',')") === "man,nan" && !!q("#sylPronRes") && qa("#sylPronRes .pron-phone").length >= 1 &&
    ev("state.wordPron && state.wordPron['en:syl:man'] && state.wordPron['en:syl:man'].ai") === 90,
    ev("__stub.scoreCalls.join(',')") + " ai=" + ev("state.wordPron && state.wordPron['en:syl:man'] && state.wordPron['en:syl:man'].ai"));

  /* ============ H. E1 alt cau: think trong cau -> sink ============ */
  async function readSentence(probThink, probSink) {
    ev("__stub.probByText={'I think so.':" + probThink + ",'I sink so.':" + probSink + "};" +
       "__stub.phoneProbByText={'I think so.':" + probThink + ",'I sink so.':" + probSink + "};" +
       "__stub.scoreCalls=[]; __stub.throwOnText=null; window.__senOut=null;" +
       "(function(){var b=document.createElement('button');document.body.appendChild(b);" +
       "pronDoRead({l:{},lang:'en',targetKey:'en:sen:θ',btn:b,isFullTarget:true,allowType:false," +
       "onScored:function(result,check){window.__senOut={passed:check.passed,reasons:check.reasons,contrast:result._contrast};}," +
       "onRetry:function(m){window.__senOut={retry:m};},onSrFallback:function(){window.__senOut={sr:true};}});" +
       "window.__senBtn=b;})();");
    await sleep(120);
    ev("__senBtn.click()");
    await sleep(200);
    return ev("window.__senOut");
  }
  let senBad = await readSentence(0.80, 0.90);
  check("H1 cau chua think: cham 2 lan (I think so. + I sink so.)",
    ev("__stub.scoreCalls.join(',')") === "I think so.,I sink so.", ev("__stub.scoreCalls.join(',')"));
  check("H2 nghe giong sink trong cau hon -> TRUOT, ly do alt cau + am dich /θ/",
    senBad && senBad.passed === false && senBad.contrast && senBad.contrast.altText === "I sink so." &&
    senBad.reasons.join(" ").indexOf("nghe giống “I sink so.” hơn “I think so.”") >= 0,
    JSON.stringify(senBad));
  let senOk = await readSentence(0.95, 0.70);
  check("H3 doc dung think trong cau (diff<0) -> DAT",
    senOk && senOk.passed === true && senOk.contrast && senOk.contrast.diffWord < 0, JSON.stringify(senOk));

  /* ============ G. Chu nghia vu ============ */
  check("G1 khong chuoi cam trong index.html", htmlSrc.indexOf(BAD) < 0);
  check("G2 khong ghi ngang ELSA o khoi doi chieu/pro_score (chi 'may uoc luong')",
    htmlSrc.indexOf("ngang ELSA") < 0 && htmlSrc.indexOf("máy ước lượng") >= 0);
  const realJsErrs = jsErrs.filter(e => e.indexOf("scrollTo") < 0 && e.indexOf("Not implemented") < 0);
  check("G3 khong jsdomError (tru scrollTo)", realJsErrs.length === 0, realJsErrs.join(" | ").slice(0, 400));

  console.log("TONG " + (pass + fail) + " FAIL " + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("PROBE CRASH", e && e.stack || e); process.exit(2); });
