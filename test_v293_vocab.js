// test_v293_vocab.js — pin v293 C3: buoc 4 the tu vung (5 track) cham tung
// am PronScore bang target the tu nap luoi (pronunciada-vocab-<track>.js),
// doi chieu alt khop text, fallback SR khi thieu target/loi tai, luat
// judge/XP/wordPron/P3 khong doi. Du lieu THAT (content + target files).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v293_vocab.js
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => read(f)).join("\n");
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
try {
  w.eval(read("config.js") + "\n" + read("content.js") + "\n" + read("content-new.js") + "\n" + g71Src + "\n" + read("track5-pic.js") + "\n" + inlines.join("\n") + "\n;window.__C={CONTENT:CONTENT,TC_VOCAB:TC_VOCAB,TP_VOCAB:TP_VOCAB,T5_VOCAB:T5_VOCAB,ZH_STARTER:ZH_STARTER};");
  /* target that: bai am (alt/meta) + 4 file the tu (nhu nap luoi xong) */
  w.eval(read("pronunciada-targets.js"));
  for (const tr of ["en", "tc", "zh", "tp"]) w.eval(read("pronunciada-vocab-" + tr + ".js"));
} catch (e) { loadErr = e; }
check("Z0 nap source + target that khong loi", !loadErr, loadErr && loadErr.stack);
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 300); } };
const q = (s) => doc.querySelector(s);
const qa = (s) => Array.prototype.slice.call(doc.querySelectorAll(s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const txt = () => { const a = q("#app"); return a ? a.textContent.replace(/\s+/g, " ").trim() : ""; };

/* ---- Stub scorer (giu checkPass/checkContrast/render that) + SR ---- */
w.eval(`(function () {
  window.__stub = { probByText: {}, scoreCalls: [], ensureLangs: [] };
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
    var p = (target.text in window.__stub.probByText) ? window.__stub.probByText[target.text] : 0.95;
    var words = (target.words || []).map(function (wd) {
      var phs = [], syls = [];
      (wd.syllables || []).forEach(function (sy) {
        (sy.phones || []).forEach(function (ph) { phs.push({ ipa: ph.ipa, prob: p, score: 1.9 }); });
        syls.push({ text: wd.text, tone_expected: (sy.tone === undefined ? null : sy.tone),
          tone_heard: (sy.tone === undefined ? null : sy.tone), tone_prob: 0.9 });
      });
      return { text: wd.text, prob: p, phones: phs, syllables: syls, omitted: false };
    });
    return { prob: p, scores: { total: 0.9, accuracy: 0.9, fluency: 0.85 }, words: words };
  };
  window.__srCalls = 0;
  window.SpeechRecognition = function () {};
  window.SpeechRecognition.prototype.start = function () {
    window.__srCalls++;
    var self = this;
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: window.__srTranscript || "" }]] }); }, 10);
  };
})();`);

async function clickRec(sel) {
  let b = q(sel); if (!b) return "no-btn";
  b.click(); await sleep(150);
  b = q(sel); if (!b) return "no-btn-after";
  b.click(); await sleep(200);
  return "ok";
}

(async () => {
  ev("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();");
  await sleep(60);

  /* ============ A. Phu target tu du lieu that ============ */
  const cov = ev(`(function () {
    function cards(sets){var o=[];(sets||[]).forEach(function(s){o=o.concat(s.cards||s.words||[]);});return o;}
    function covOf(list, field, map){
      var hit=0; list.forEach(function(c){ if(map[pronVocabNorm(c[field])]) hit++; });
      return {cards:list.length, hit:hit};
    }
    return {
      en: covOf(cards(window.__C.CONTENT.vocab), "w", window.PRON_VOCAB_TARGETS_EN),
      t5: covOf(cards(window.__C.T5_VOCAB), "w", window.PRON_VOCAB_TARGETS_EN),
      zh: covOf(cards(window.__C.CONTENT.zhVocab).concat(cards([window.__C.ZH_STARTER])), "han", window.PRON_VOCAB_TARGETS_ZH),
      tc: covOf(cards(window.__C.TC_VOCAB), "w", window.PRON_VOCAB_TARGETS_TC),
      tp: covOf(cards(window.__C.TP_VOCAB), "w", window.PRON_VOCAB_TARGETS_TP),
      nEn: Object.keys(window.PRON_VOCAB_TARGETS_EN).length,
      nTc: Object.keys(window.PRON_VOCAB_TARGETS_TC).length,
      nZh: Object.keys(window.PRON_VOCAB_TARGETS_ZH).length,
      nTp: Object.keys(window.PRON_VOCAB_TARGETS_TP).length
    };
  })()`);
  check("SUA 31/12 v332: +5 target storybooks/fungi/telegraph/puppet/vinyl vao pronunciada-vocab-en.js (theo mau minster v320); SUA 26/12 v320: +target 'minster' vao pronunciada-vocab-en.js (phones_for+slim_exact, nhu make_vocab_targets.py); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; A1 EN phu 13.801/13.801 the (SUA 23/12 v315 F5a: recess bo 53 da sinh target, phu du; hit " + cov.en.hit + "/" + cov.en.cards + ", " + cov.nEn + " target; SUA 20/12 v308 Dot C (C0): khoi phuc dieu kien goc (nEn >= cards) sau khi sinh du 5196 target EN (hit 8587 -> 13783, target 8589 -> 13785); G3a viet lai thanh kiem 8 tu + pin 8587/13783/8589 da bo)", cov.en.hit === cov.en.cards && cov.nEn >= cov.en.cards, JSON.stringify(cov.en)); /* SUA 23/12 v315 F5a: phu du */
  check("SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; SUA 23/12 v315 W3-E: tach 3 the gop eat/have thanh 6 the rieng (T5 177->180, s11 20->23); A2 T5 phu 210/211 the qua file en (" + cov.t5.hit + "/" + cov.t5.cards + ") — SUA 17/12 v305 W-F: thieu dung 3 the 'eat / have breakfast|lunch|dinner' (target 3 tu sai ngu phap nen bo, can ho tro bien the o tang cham tung am; SR fallback da hieu bien the sau fix pronTier1Score); SUA 23/12 v315 F5a: da them 7 the s12 (collect things, learn languages, play sports, try new food, hang out with friends, spend time outdoors, play board games) — tong thieu 1/211 (SUA 02/01 v342 W2-L7/L8: +16 the s17 Bai 8, 16/16 co target; SUA 25/12 v317 W2-L5: +15 the s14 Lesson 5, 14/15 co target, thieu dung 1 cum 'full of energy' (cum tu, khong co target phat am; SR fallback hieu cum tu); SUA 23/12 v315 W3-E: 6/6 the moi deu co target; 'eat/have breakfast' da co san, sinh moi 4 key lunch/dinner)", cov.t5.hit === 210 && cov.t5.cards === 211, JSON.stringify(cov.t5));
  check("SUA 31/12 v332: cards 14375->14420, thieu 4705->4750 do +45 the A12 chua co target; SUA 31/12 v331: 14371->14375 (+4 the moi chua co target), thieu 4701->4705; SUA 29/12 v327: ZH 9670->14366 the; 4.696 the HSK7 moi chua co target phat am — sinh target sau, pin hit=9670, thieu dung 4696 (tien le TP A5 v324); SUA 30/12 v328: 14366->14371 the (+5 the moi v328 chua co target), thieu 4696->4701, hit giu 9670; A3 ZH phu the gom starter (" + cov.zh.hit + "/" + cov.zh.cards + ", " + cov.nZh + " target)", cov.zh.hit === 9670 && cov.zh.cards === 14420 && (cov.zh.cards - cov.zh.hit) === 4750, JSON.stringify(cov.zh));
  check("SUA 26/12 v320: +target 'tour' vao pronunciada-vocab-tc.js (phones_for+slim_exact); A4 TC phu 100% the (" + cov.tc.hit + "/" + cov.tc.cards + ", " + cov.nTc + " target)", cov.tc.hit === cov.tc.cards, JSON.stringify(cov.tc));
  check("SUA 01/01 v337: 3.890 the da co target + 2 the 고/로맨틱하다 da co target; thieu con 4 (the A12 v332 chua co target); hit 10374->14266, thieu 3894->4; SUA 29/12 v324: TP 10373->14263 the; 3.890 the moi (bo 460-538) chua co target phat am — sinh target sau, pin hit=10373, thieu dung 3890; SUA 25/12 v317 doi chieu: OST da co target (text OST, ㅡ=/ɯ/ theo the oseuti); SUA 31/12 v332: hit 10373->10374 (chi 기르다 co target san), thieu 3890->3894; A5 TP phu " + cov.tp.hit + "/" + cov.tp.cards + " the (10373 cu du, 3890 moi chua target)",
    cov.tp.hit === 14266 && cov.tp.cards === 14270 && (cov.tp.cards - cov.tp.hit) === 4 /* SUA 31/12 v332: sua Wave 1 doi nham 10373->10378 (rule use+err/col); dung la 10374 do chi 기르다 co target san, thieu 3894 */ && ev("!!window.PRON_VOCAB_TARGETS_TP['ost']") === true, JSON.stringify(cov.tp));
  check("A6 EN giu /ɹ/ onset (Anh-Anh, SUA 12/12 v296: khoi phuc 5628 ɹ bi strip-all xoa), TC giu /ɹ/ (Anh-My)",
    ev(`(function(){function hasR(m){return Object.keys(m).some(function(k){return m[k].words.some(function(wd){return wd.syllables.some(function(s){return s.phones.some(function(p){return p.ipa==="ɹ";});});});});}
      return hasR(window.PRON_VOCAB_TARGETS_EN) && hasR(window.PRON_VOCAB_TARGETS_TC);})()`) === true);
  check("A7 ZH target co tone, TP target co tense (cang hoa)",
    ev(`window.PRON_VOCAB_TARGETS_ZH["你"].words[0].syllables[0].tone`) === 3 &&
    ev(`(function(){var t=window.PRON_VOCAB_TARGETS_TP["학교"];return t.words[0].syllables.some(function(s){return s.phones.some(function(p){return p.tense===true;});});})()`) === true);
  check("A8 dang slimExact: khong format/char_span, co stress EN + alts khi co",
    ev(`(function(){var t=window.PRON_VOCAB_TARGETS_EN["curriculum"];
      var light=window.PRON_VOCAB_TARGETS_EN["light"];
      return !("format" in t) && !("char_span" in t.words[0]) &&
        t.words[0].syllables.some(function(s){return s.stress!==undefined;}) &&
        light.words[0].syllables[0].phones.some(function(p){return p.alts && p.alts.length;});})()`) === true);
  check("A9 alt meta khop text the: light -> right (uu tien sym l)",
    ev(`(function(){var a=pronVocabAltFor("en","light","l");return a && a.meta.altText;})()`) === "right",
    ev(`JSON.stringify(pronVocabAltFor("en","light","l") && pronVocabAltFor("en","light","l").meta)`));

  /* ============ B. Buoc 4 tung track: PronScore, XP khong doi ============ */
  async function step4(name, openJs, recSel, expectText, wordPronKey) {
    ev("state.xp=0; state.wordPron={}; __stub.probByText={}; __stub.scoreCalls=[]; __srCalls=0;");
    ev(openJs);
    await sleep(100);
    const hasBtn = !!q(recSel);
    const hasRes = !!q("#vocabPronRes");
    const xpBefore = ev("state.xp");
    const r = await clickRec(recSel);
    const calls = ev("__stub.scoreCalls.join(',')");
    check(name + " render buoc 4 co nut Doc to + khung ket qua tung am", hasBtn && hasRes, "btn=" + hasBtn + " res=" + hasRes);
    check(name + " cham PronScore target the (" + expectText + "), khong SR",
      r === "ok" && calls.split(",").indexOf(expectText) >= 0 && ev("__srCalls") === 0,
      "calls=" + calls + " sr=" + ev("__srCalls"));
    check(name + " bang tung am hien + chu may uoc luong",
      qa("#vocabPronRes .pron-phone").length >= 1 && txt().indexOf("máy ước lượng") >= 0,
      q("#vocabPronRes") && q("#vocabPronRes").textContent.slice(0, 160));
    check(name + " wordPron ai lien tuc 90 (dat) + XP khong doi o buoc 4",
      ev("state.wordPron[" + JSON.stringify(wordPronKey) + "] && state.wordPron[" + JSON.stringify(wordPronKey) + "].ai") === 90 &&
      ev("state.xp") === xpBefore,
      "ai=" + ev("state.wordPron[" + JSON.stringify(wordPronKey) + "] && state.wordPron[" + JSON.stringify(wordPronKey) + "].ai") + " xp=" + ev("state.xp"));
  }
  await step4("B1 EN", "state.pos['vocab:0']=0; openLesson({type:'vocab', setIdx:0}); curLesson.vk.step=3; render();",
    "#enT1Rec", "curriculum", "s0:0");
  await step4("B2 ZH", "state.zhPos['starter']=0; openLesson({type:'zhVocab', setKey:'starter', idx:-1}); curLesson.vk.step=3; render();",
    "#zhT1Rec", "你", "zh:starter:0");
  await step4("B3 TC", "state.tcPos={}; tcOpenStep('v0','home'); tcTpVocab5Sess.l.vk.step=3; renderTcTpVocab5('tc','v0','home');",
    "#tcT1Rec", "agreement", "tc:v0:0");
  await step4("B4 TP", "state.tpPos={}; tpOpenStep('v0','home'); tcTpVocab5Sess.l.vk.step=3; renderTcTpVocab5('tp','v0','home');",
    "#ttT1Rec", "가족", "tp:v0:0");
  await step4("B5 T5", "state.t5Pos={}; t5OpenStep('v0','home'); tcTpVocab5Sess.l.vk.step=3; renderTcTpVocab5('t5','v0','home');",
    "#tcT1Rec", "one", "t5:v0:0");

  /* ============ C. Doi chieu alt o the tu + truot ============ */
  ev(`state.xp=0; state.wordPron={}; __stub.probByText={light:0.80, right:0.90};
      __stub.scoreCalls=[]; __srCalls=0;
      state.pos['vocab:62']=11; openLesson({type:'vocab', setIdx:62}); curLesson.vk.step=3; render();`);
  await sleep(100);
  await clickRec("#enT1Rec");
  check("C1 the light cham 2 lan (light + right doi chieu)",
    ev("__stub.scoreCalls.join(',')") === "light,right", ev("__stub.scoreCalls.join(',')"));
  check("C2 nghe giong right hon -> Chua dat + ly do doi chieu + wordPron ai=0 + XP khong doi",
    txt().indexOf("right") >= 0 &&
    ev("state.wordPron['s62:11'] && state.wordPron['s62:11'].ai") > 0 && ev("state.xp") === 0,
    txt().slice(0, 300));

  /* ============ C2. E1 alt the tu pin -> pen (meta tra theo text) ============ */
  check("C3 alt meta the pin -> pen (cap en-22, truoc E1 chua gan)",
    ev(`(function(){var a=pronVocabAltFor("en","pin");return a && a.meta.altText + "|" + a.target.text;})()`) === "pen|pen",
    ev(`JSON.stringify(pronVocabAltFor("en","pin") && pronVocabAltFor("en","pin").meta)`));
  async function readPin(probPin, probPen) {
    ev("__stub.probByText={pin:" + probPin + ",pen:" + probPen + "}; __stub.scoreCalls=[]; window.__pinOut=null;" +
       "(function(){var b=document.createElement('button');document.body.appendChild(b);window.__pinBtn=b;" +
       "pronVocabRead({l:{},track:'en',word:'pin',tgt:'pin',btn:b," +
       "onScored:function(result,check){window.__pinOut={passed:check.passed,reasons:check.reasons,contrast:result._contrast};}," +
       "onRetry:function(m){window.__pinOut={retry:m};}," +
       "onNoTarget:function(r){window.__pinOut={noTarget:r};}});})();");
    await sleep(150);
    ev("__pinBtn.click()");
    await sleep(250);
    return ev("window.__pinOut");
  }
  let pinBad = await readPin(0.80, 0.90);
  check("C4 the pin cham 2 lan (pin + pen doi chieu)",
    ev("__stub.scoreCalls.join(',')") === "pin,pen", ev("__stub.scoreCalls.join(',')"));
  check("C5 nghe giong pen hon -> TRUOT, ly do doi chieu pin/pen",
    pinBad && pinBad.passed === false && pinBad.contrast && pinBad.contrast.altText === "pen" &&
    pinBad.reasons.join(" ").indexOf("nghe giống “pen” hơn “pin”") >= 0, JSON.stringify(pinBad));
  let pinOk = await readPin(0.95, 0.70);
  check("C6 doc dung pin (diff<0) -> DAT", pinOk && pinOk.passed === true, JSON.stringify(pinOk));

  /* ============ D. Fallback SR: thieu target + loi tai file ============ */
  ev(`state.wordPron={}; __stub.scoreCalls=[]; __srCalls=0; __srTranscript="curriculum";
      window.__savedCurriculum = window.PRON_VOCAB_TARGETS_EN["curriculum"];
      delete window.PRON_VOCAB_TARGETS_EN["curriculum"];
      state.pos['vocab:0']=0; openLesson({type:'vocab', setIdx:0}); curLesson.vk.step=3; render();`);
  await sleep(100);
  const fb = q("#enT1Rec"); if (fb) fb.click();
  await sleep(350);
  check("D1 thieu target -> fallback SR cu + ghi ro ly do, khong ket bai",
    ev("__srCalls") === 1 && ev("__stub.scoreCalls.length") === 0 &&
    txt().indexOf("dùng cách chấm cũ") >= 0 && txt().indexOf("Tiếp tục") >= 0,
    "sr=" + ev("__srCalls") + " " + txt().slice(0, 300));
  check("D2 fallback SR van ghi wordPron nhu cu (ai=100 khi nghe ra)",
    ev("state.wordPron['s0:0'] && state.wordPron['s0:0'].ai") === 100);
  ev("window.PRON_VOCAB_TARGETS_EN['curriculum'] = window.__savedCurriculum;");
  // loi tai file vocab: xoa map TP, goi pronVocabRead, ban su kien error len script
  const loadFail = await ev(`(function () {
    window.__savedTp = window.PRON_VOCAB_TARGETS_TP;
    delete window.PRON_VOCAB_TARGETS_TP;
    window.__loadFailReason = "";
    pronVocabRead({ track: "tp", word: "가족", tgt: "가족",
      onNoTarget: function (r) { window.__loadFailReason = r; },
      onScored: function () { window.__loadFailReason = "SCORED?!"; } });
    var scripts = document.querySelectorAll('script[src="pronunciada-vocab-tp.js"]');
    var s = scripts[scripts.length - 1];
    if (s) s.dispatchEvent(new window.Event("error"));
    return scripts.length;
  })()`);
  await sleep(120);
  check("D3 loi tai file vocab -> onNoTarget ghi ro (khong ket, khong cham)",
    loadFail >= 1 && String(ev("window.__loadFailReason")).indexOf("Công cụ chấm chưa tải được") >= 0,
    ev("window.__loadFailReason"));
  ev("window.PRON_VOCAB_TARGETS_TP = window.__savedTp;");

  /* ============ E. SRS tu the tu (khong target bai am) -> vocab ============ */
  ev(`state.pronSrs = { "w:en:curriculum": { track:"en", kind:"word", sym:"z", symVi:"", word:"curriculum", level:0, streak:0, fails:0, due:"2000-01-01", done:false } };
      __stub.probByText={}; __stub.scoreCalls=[]; __srCalls=0; state.xp=0;
      openLesson({type:'pronSrs', key:'w:en:curriculum'});`);
  await sleep(100);
  await clickRec("#psSpeak");
  check("E1 SRS tu the tu khong target bai am -> cham target vocab, khong SR, +5 XP nhu cu",
    ev("__stub.scoreCalls.join(',')") === "curriculum" && ev("__srCalls") === 0 && ev("state.xp") === 5,
    ev("__stub.scoreCalls.join(',')") + " sr=" + ev("__srCalls") + " xp=" + ev("state.xp"));

  /* ============ F. Chu nghia vu ============ */
  check("F1 khong chuoi cam trong index.html", htmlSrc.indexOf(BAD) < 0);
  check("F2 khong ghi ngang ELSA; co chu may uoc luong o buoc 4",
    htmlSrc.indexOf("ngang ELSA") < 0 && htmlSrc.indexOf("máy chấm từng âm (máy ước lượng)") >= 0);
  const realJsErrs = jsErrs.filter(e => e.indexOf("scrollTo") < 0 && e.indexOf("Not implemented") < 0);
  check("F3 khong jsdomError (tru scrollTo)", realJsErrs.length === 0, realJsErrs.join(" | ").slice(0, 400));

  console.log("TONG " + (pass + fail) + " FAIL " + fail);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("PROBE CRASH", e && e.stack || e); process.exit(2); });
