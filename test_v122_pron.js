/* Probe v122 — PHAT AM LAM LAI (dot 1): het ket + mo 44 am + bai am 4 man + mot thang cham tang 1.
   Duong nguoi dung that (khong goi thang ham render): vao khu phat am -> bam nut chan doan ->
   bo qua/luyen nghe thay -> doc 12 mau -> vao bai am /ɪ/ -> bam vien thuoc buoc -> nghe phan biet
   -> doc to tu/cum/cau (stub SR) -> man Thuoc -> the tu buoc 4 -> nut Shadowing -> Noi Part 1
   -> tim kiem -> doi ten -> Huong dan.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v122_pron.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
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
w.eval("window.__pronStub.ensureFails = true;"); /* v292: ep duong fallback SR cu */

/* Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong hang doi w.__diagTx.
   "__ERR__" -> goi onerror (mo phong mic loi / khong nghe thay). */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () {
      if (tx === "__ERR__") { if (self.onerror) self.onerror({ error: "no-speech" }); return; }
      if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
    }, 0);
  };
};

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function ev(x) { return w.eval(x); }
function appTxt() { return norm(app ? app.textContent : ""); }
function noClosedAncestor(el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
async function openTab(tab) {
  const b = d.querySelector('[data-tab="' + tab + '"]');
  if (b) b.click();
  await sleep(80);
}
async function openSearch() { /* v312 GĐ2-1: mở ô tìm kiếm thả xuống bằng icon 🔍 trước khi gõ (điện thoại ô mặc định thu gọn; máy tính bấm cũng không hại — ô vẫn hiện, dây oninput giữ nguyên) */
  try { if (!ev("topbarSearchOpen()")) { const sb = q("#tbSearchBtn"); if (sb) sb.click(); } } catch (e) {}
  await sleep(40);
}
async function openCluster(g) {
  const cl = app.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  return cl;
}
async function openVocabCard(t) {
  await switchTrack(t);
  await openTab("practice");
  const g1 = await openCluster("G1");
  if (!g1) return null;
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await sleep(60); }
  }
  let btn = null;
  if (t === "en") btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
  if (!btn) return null;
  let n = btn.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(40); } }
    n = n.parentElement;
  }
  if (!noClosedAncestor(btn)) return "hidden";
  btn.click();
  await sleep(80);
  return btn;
}
async function passChoiceStep() {
  for (let i = 0; i < 6; i++) {
    if (d.querySelector("#vocabChoiceNext")) return true;
    const btns = qa("[data-vkchoice]");
    if (!btns.length) return false;
    btns[i % btns.length].click();
    await sleep(60);
  }
  return !!d.querySelector("#vocabChoiceNext");
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);

  // ---- VD1: thoi gian that (khong con 29903461 phut) ----
  check("V1a elapsedText tra '—' khi chua mo bai (lessonStart=0)", ev("lessonStart = 0; elapsedText()") === "—");
  check("V1b elapsedText 125 giay = '2 phút 5 giây'", ev("lessonStart = Date.now() - 125000; elapsedText()") === "2 phút 5 giây");
  check("V1c elapsedText 4000 giay = '1 giờ 6 phút'", ev("lessonStart = Date.now() - 4000000; elapsedText()") === "1 giờ 6 phút");
  ev("openLesson({type:'entryCheck', part:'zero'})");
  await sleep(60);
  check("V1d openLesson dat lessonStart ve hien tai", ev("Date.now() - lessonStart < 5000") === true);
  ev("backFromLesson()");
  await sleep(60);

  // ---- VD2: chan doan — bo qua / luyen nghe thay / loi tren man / ket qua ----
  ev("openLesson({ type: 'pronDiag', track: 'en' })");
  await sleep(60);
  check("D1 man chan doan co nut Bo qua + Luyen nghe thay", appTxt().includes("Mẫu 1/12") && !!q("#pdSkip") && !!q("#pdListenInstead") && !!q("#pdRec"));
  const symSkip = ev("PRON_DIAG_SETS.en[0].sym"), symListen = ev("PRON_DIAG_SETS.en[1].sym");
  q("#pdSkip").click(); await sleep(60);
  check("D2 bam Bo qua -> sang Mau 2/12 (khong ket)", appTxt().includes("Mẫu 2/12"));
  q("#pdListenInstead").click(); await sleep(60);
  check("D3 bam Luyen nghe thay -> hien nut Da nghe", !!q("#pdListened") && !!q("#pdListenBack"));
  q("#pdListened").click(); await sleep(60);
  check("D4 bam Da nghe -> sang Mau 3/12 (khong ket)", appTxt().includes("Mẫu 3/12"));
  w.__diagTx = ["__ERR__"];
  /* v292: nut Ghi am di PronScore truoc — stub ep loi tai (ensureFails) nen hien
     hop fallback; bam nut "Dung cach cham cu" de SR chay va bao loi "__ERR__". */
  q("#pdRec").click(); await sleep(120);
  const fbD5 = q("[data-pron-sr-fallback]"); if (fbD5) { fbD5.click(); await sleep(150); }
  check("D5 loi mic hien DONG CHU tren man (khong chi toast) + van o Mau 3/12", (q("#pdErr") ? q("#pdErr").textContent : "").length > 5 && appTxt().includes("Mẫu 3/12"), q("#pdErr") ? q("#pdErr").textContent : "khong co #pdErr");
  const restWords = ev("PRON_DIAG_SETS.en.slice(2).map(function(x){return x.w;})");
  for (let i = 0; i < 10; i++) {
    const rec = q("#pdRec");
    if (!rec) { check("D6 doc het 10 mau con lai", false, "mat nut ghi am o mau " + (i + 3)); break; }
    w.__diagTx = [restWords[i]];
    rec.click(); await sleep(90);
    const nx = q("#pdNext");
    if (!nx) { check("D6 doc het 10 mau con lai", false, "mat nut tiep o mau " + (i + 3)); break; }
    nx.click(); await sleep(60);
  }
  check("D7 ket qua: mau bo qua + chi nghe KHONG tinh am yeu (doc dung het)", appTxt().includes("Bạn đọc đúng hết 12 mẫu"), appTxt().slice(0, 200));
  check("D8 ket qua ghi ro so mau bo qua / chi nghe", appTxt().includes("Đã bỏ qua 1 mẫu") && appTxt().includes("chỉ nghe 1 mẫu"), appTxt().slice(0, 300));

  // ---- VD3: khoa tuan tu 44 am (v211 lam lai khoa that; v122 da go) ----
  check("M1 am dau /m/ mo + am /ɪ/ KHOA khi chua xong am truoc (SUA v211)", ev("phOpenSym('m')") === true && ev("phTryOpenSound('m')") === true && ev("phOpenSym('ɪ')") === false && ev("phTryOpenSound('ɪ')") === false);
  ev("openLessonFor(stepById('pron1'))");
  await sleep(60);
  check("M2 ban do danh dau am khoa 'Chưa mở' + 🔒 (SUA v211)", appTxt().includes("Chưa mở") && appTxt().includes("🔒"), appTxt().slice(0, 400));
  check("M3 ban do noi ro khoa tuan tu (SUA v211)", appTxt().includes("xong âm trước mới mở âm sau"));
  check("M4 chua co muc 'Đã bỏ qua (phát âm)' khi chua bo qua am nao", !appTxt().includes("Đã bỏ qua (phát âm)"));
  const btnI = qa('.ph-btn[data-s="ɪ"]')[0];
  check("M5 co nut am /ɪ/ tren ban do", !!btnI);
  if (btnI) { btnI.click(); await sleep(80); }
  check("M6 bam am /ɪ/ KHOA thi hien hop khoa, khong mo bai am (SUA v211)", ev("curLesson && curLesson.sound") !== "ɪ" && (q("#nudgeModal") ? q("#nudgeModal").style.display === "flex" : false));
  check("M7 bam am chua hoc KHONG ghi vao phSkipped", (ev("state.phSkipped") || []).indexOf("ɪ") < 0);
  const btnM = qa('.ph-btn[data-s="m"]')[0];
  check("M8 nut am dang hoc /m/ mo duoc", !!btnM);
  if (btnM) { btnM.click(); await sleep(80); }
  check("M9 bam am /m/ mo thang bai am", ev("curLesson && curLesson.sound") === "m" && appTxt().includes("Âm /m/"));
  /* v211: /ɪ/ la am dau dot 2 (vi tri 23) — muon mo /ɪ/ phai xong het 23 am dot 1 truoc. Danh dau xong dot 1 roi mo /ɪ/ de cac muc B/N sau luyen dung am nhu cu (truoc day M6 mo /ɪ/ ngay vi chua khoa). Dung openLesson (khong sound) de ve ban do: openLessonFor bo qua khi dang o cung buoc. */
  ev("RB_PH_WAVES[1].forEach(function (s) { state.phDone[s] = true; })");
  ev("openLesson({type:'pron', step: stepById('pron1')})"); ev("render()");
  await sleep(60);
  const btnI2 = qa('.ph-btn[data-s="ɪ"]')[0];
  check("M10 xong het am truoc thi am sau mo + het 🔒 (SUA v211)", !!btnI2 && !btnI2.textContent.includes("🔒"));
  if (btnI2) { btnI2.click(); await sleep(80); }
  check("M11 bam am /ɪ/ sau khi xong dot 1 mo thang bai am", ev("curLesson && curLesson.sound") === "ɪ" && appTxt().includes("Âm /ɪ/"));

  // ---- Bai am 4 man: vien thuoc buoc + Nghe phan biet + phan hoi ton tai ----
  check("B0 man 1 (Thay): co Nghe tu vi du, KHONG con hop tap camera+mic", !!q("#phHearEx") && !q("#phSpeakBtn") && !q("#phPracticeBox"));
  check("B1 KHONG chip buoc trong man bai (SUA 11/12 v294 QT-34)", !q('[data-phstep="1"]'));
  ev("curLesson.sub = 3; render();"); await sleep(80);
  check("B2 buoc 2 = Nghe phan biet (nut Nghe 2 tu + Hien lua chon)", !!q("#diffHear1") && !!q("#diffHear2") && !!q("#diffReveal"));
  check("B3 nut Hien lua chon khoa cho toi khi nghe ca 2 tu", q("#diffReveal") && q("#diffReveal").disabled === true);
  q("#diffHear1").click(); await sleep(60);
  q("#diffHear2").click(); await sleep(60);
  check("B4 nghe ca 2 tu thi mo nut Hien lua chon", q("#diffReveal") && q("#diffReveal").disabled === false);
  q("#diffReveal").click(); await sleep(60);
  const opts = qa("#diffChoices .diff-opt");
  check("B5 hien 2 lua chon phan biet", opts.length === 2, "opts=" + opts.length);
  if (opts.length) { opts[0].click(); await sleep(80); }
  check("B6 chon dung -> phan hoi 'Đúng rồi!' VAN HIEN sau render (VD6)", appTxt().includes("Đúng rồi!") && appTxt().includes(ev("RB_PH_PAIRS['ɪ'].a")), appTxt().slice(0, 250));
  check("B6b pronTier1Score cham dung ca cum + cau (khong chi tu don)", ev("pronTier1Score('a tall man','a tall man','en')") === 100 && ev("pronTier1Score('the man is my father','The man is my father.','en')") === 100 && ev("pronTier1Score('hello','The man is my father.','en')") === 0);
  check("B7 phan biet dung luu vao state.phDiff", ev("(state.phDiff||{})['ɪ']") === true);
  check("B8 phan biet dung mo nut Buoc tiep theo", q("#phNext") && q("#phNext").disabled === false);

  // ---- Man Noi: tu don / cum tu / cau mau (tang 1, stub SR) ----
  ev("curLesson.sub = 4; render();"); await sleep(80);
  check("N1 buoc 3 = Tu don: co Nghe mau + Doc to (tang 1) + KHONG con guong o sub 2 (SUA 17/11 v213: guong chi o buoc 4/sub 3, sub 2 chi mic)", !!q('[data-p3-hear="w"]') && !!q('[data-p3-rec="w"]') && !q("#phMirrorOpen"));
  ev("window.__savedSR = window.SpeechRecognition; window.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined;");
  q('[data-p3-rec="w"]').click(); await sleep(120);
  /* v292: khong co SR mot minh khong con la loi (PronScore van doc duoc bang mic) —
     khi ca cong cu moi cung tai (stub ensureFails) thi hop fallback hien ro trong
     #p3res-w, co nut "Thu lai cong cu moi", khong diem gia. */
  check("N2 khong co SR + cong cu moi tai -> hop fallback ro tren man (khong ket, khong diem gia)", (q("#p3res-w") ? q("#p3res-w").textContent : "").indexOf("Chưa chấm được lượt này") >= 0 && !!q("[data-pron-retry-load]") && (q("#p3res-w") ? q("#p3res-w").textContent : "").indexOf("Đạt") < 0, q("#p3res-w") ? q("#p3res-w").textContent : "khong co #p3res-w");
  ev("window.SpeechRecognition = window.__savedSR;");
  /* v176 N8: loi khong-SR vua render lai khoi o che do go (khong nut Doc to);
     mo lai chip Buoc 3 de ve lai khoi o che do noi truoc khi doc. */
  ev("curLesson.sub = 4; render();"); await sleep(80);
  const wI = ev("phEntry('ɪ').w");
  w.__diagTx = [wI];
  q('[data-p3-rec="w"]').click(); await sleep(120);
  const fbN3 = q("[data-pron-sr-fallback]"); if (fbN3) { fbN3.click(); await sleep(150); } /* v292: di duong fallback SR cu */
  check("N3 doc to tu don: may nghe ra + luu phSpeak.word", (q("#p3res-w") ? q("#p3res-w").textContent : "").indexOf("Máy nghe ra") >= 0 && ev("(state.phSpeak||{})['ɪ'] && state.phSpeak['ɪ'].word") === true, q("#p3res-w") ? q("#p3res-w").textContent : "khong co #p3res-w");
  ev("curLesson.sub = 5; render();"); await sleep(80);
  check("N4 Man 6/7 Cum -> cau: co khoi Doc to cho cum chua neo", !!q('[data-t1-rec="phr"]'));
  w.__diagTx = [ev("RB_PH_PHRASES['ɪ'].ph")];
  q('[data-t1-rec="phr"]').click(); await sleep(120);
  const fbN5 = q("[data-pron-sr-fallback]"); if (fbN5) { fbN5.click(); await sleep(150); } /* v292: di duong fallback SR cu (neu chua co co __pronFallback) */
  check("N5 doc to cum: luu phSpeak.phr", ev("(state.phSpeak||{})['ɪ'] && state.phSpeak['ɪ'].phr") === true);
  ev("curLesson.sub = 5; render();"); await sleep(80);
  check("N6 buoc 5 = Cau mau (shadowing): co khoi Doc to cho cau mau", !!q('[data-p3-rec="sen"]') && appTxt().includes("shadowing"));
  w.__diagTx = [ev("phEntry('ɪ').sen")];
  q('[data-p3-rec="sen"]').click(); await sleep(120);
  const fbN7 = q("[data-pron-sr-fallback]"); if (fbN7) { fbN7.click(); await sleep(150); } /* v292: di duong fallback SR cu (neu chua co co __pronFallback) */
  check("N7 doc to cau: luu phSpeak.sen", ev("(state.phSpeak||{})['ɪ'] && state.phSpeak['ɪ'].sen") === true);
  ev("curLesson.sub = 6; render();"); await sleep(80);
  check("N8 man Thuoc: hien bang kiem 4 muc + 'Âm này đã thuộc ✓'", appTxt().includes("Kiểm tra + thuộc âm /ɪ/") && appTxt().includes("Âm này đã thuộc ✓"), appTxt().slice(0, 300));
  check("N9 man Thuoc co nut Am sau de di tiep", !!q("#phNextSound2"));
  if (q("#phNextSound2")) { q("#phNextSound2").click(); await sleep(80); }
  check("N10 nut Am sau chuyen that sang bai am ke", ev("curLesson && curLesson.sound") !== "ɪ" && ev("curLesson && curLesson.sub") === 0, "sound=" + ev("curLesson && curLesson.sound"));

  // ---- The tu buoc 4: khong "Da doc ✓" gia + link ve bai am ----
  const vb = await openVocabCard("en");
  check("T0 mo duoc the tu vung EN (duong nguoi dung)", !!vb && vb !== "hidden");
  if (vb && vb !== "hidden") {
    const hn = q("#vocabHeardNext"); if (hn) { hn.click(); await sleep(60); }
    check("T1 buoc 2 the tu van 4 o dap an to (luat v120 giu nguyen)", qa("[data-vkchoice]").length === 4, "n=" + qa("[data-vkchoice]").length);
    let ok1 = await passChoiceStep(); if (ok1) { q("#vocabChoiceNext").click(); await sleep(60); }
    let ok2 = await passChoiceStep(); if (ok2) { q("#vocabChoiceNext").click(); await sleep(60); }
    check("T2 buoc 4 chua cham thi KHONG hien 'Đã đọc ✓' gia", !appTxt().includes("Đã đọc ✓"), appTxt().slice(0, 200));
    const lk = q("#vocabPhLink");
    check("T3 buoc 4 co link ve bai am cua tu", !!lk, lk ? lk.textContent : "khong co link");
    if (lk) {
      const mSym = (lk.textContent.match(/\/([^\/]+)\//) || [])[1];
      const mOpen = ev("phOpenSym('" + mSym + "')");
      lk.click(); await sleep(80);
      check("T4 bam link ve bai am: am mo thi mo dung bai am, am khoa thi hien hop khoa (SUA v211)", mOpen ? (ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === mSym) : (ev("curLesson && curLesson.sound") !== mSym && (q("#nudgeModal") ? q("#nudgeModal").style.display === "flex" : false)), "sound=" + ev("curLesson && curLesson.sound") + " linkSym=" + mSym + " open=" + mOpen);
      ev("backFromLesson()"); await sleep(60);
    }
  }

  // ---- v124: cham buoc 4 chi con TANG 1 (SR nhi phan, chi mic) — khong con
  // chuoi VK (vocabKnownStart/StopAndGrade da chet trong UI live; goi thang
  // cung tra ve som vi VK inactive). SR loi/trong -> pronAttempted + nut
  // Tiep tuc, bam Tiep tuc sang buoc go (khong ket, khong "Da doc ✓" gia). ----
  const vb2 = await openVocabCard("en");
  check("T5 mo lai the tu vung EN de cham khong am thanh", !!vb2 && vb2 !== "hidden");
  if (vb2 && vb2 !== "hidden") {
    const hn2 = q("#vocabHeardNext"); if (hn2) { hn2.click(); await sleep(60); }
    let ok1b = await passChoiceStep(); if (ok1b) { q("#vocabChoiceNext").click(); await sleep(60); }
    let ok2b = await passChoiceStep(); if (ok2b) { q("#vocabChoiceNext").click(); await sleep(60); }
    const t1b = q("#enT1Rec");
    const pb2 = q("#btnPronounce");
    check("T5a buoc 4 co nut Doc to (#enT1Rec); KHONG guong the tu (SUA 11/12 v294)", !!t1b && !pb2);
    // SR loi (no-speech) -> pronAttempted + nut Tiep tuc, khong "Da doc ✓".
    w.__diagTx = ["__ERR__"];
    if (t1b) { t1b.click(); await sleep(150); }
    check("T5b SR loi (no-speech): hien ly do tren man, KHONG 'Đã đọc ✓' gia, VAN co nut Tiep tuc", appTxt().includes("Không nghe thấy tiếng nói") && !appTxt().includes("Đã đọc ✓") && !!q("#vocabPronNext"), appTxt().slice(0, 200));
    // SR trong (transcript "") -> cham 0, van pronAttempted + nut Tiep tuc.
    w.__diagTx = [""];
    const t1b2 = q("#enT1Rec");
    if (t1b2) { t1b2.click(); await sleep(150); }
    check("T5b2 SR trong: 'Máy chưa nghe được gì — đọc lại nhé' (v163 P1: khong nghe duoc gi thi khong dem luot), KHONG 'Đã đọc ✓' gia, VAN co nut Tiep tuc", appTxt().includes("Máy chưa nghe được gì") && !appTxt().includes("Đã đọc ✓") && !!q("#vocabPronNext"), appTxt().slice(0, 200));
    const pn = q("#vocabPronNext");
    if (pn) { pn.click(); await sleep(80); }
    check("T5c bam Tiep tuc -> sang buoc go (khong ket o buoc 4)", !!q("#vocabTypeInp"), appTxt().slice(0, 150));
  }

  // ---- Shadowing mo dung bai noi that (khong phai bai nghe 0 cau) ----
  await openTab("home"); await sleep(60);
  /* SUA 13/12 v299 (E1 QT-34): nut 'Thu Shadowing mau' da bo khoi DOM — mo truc tiep bai Noi mau qua videoSampleEnsure (dung ham wire cu videoSampleWire), khong qua nut. */
  check("S0 (v299 E1) Luyen tap EN khong con nut 'Thử Shadowing mẫu'", !q('[data-vsample="shadow"]'));
  ev("var __si = videoSampleEnsure(); lessonStart = Date.now(); openLesson({type:'skillSpeak', idx: __si.speak});"); await sleep(80);
  check("S1 Shadowing mo bai Noi that (skillSpeak), khong phai bai nghe 0 cau", ev("curLesson && curLesson.type") === "skillSpeak" && !appTxt().includes("Làm bài (0 câu)"), "type=" + ev("curLesson && curLesson.type"));
  const thGo = q("#spTheoryGo");
  if (thGo) { thGo.click(); await sleep(60); }
  check("S2 bai Shadowing co cau hoi thoai de nhai theo, khong co nut 'Lam cau hoi (0 cau)'", qa("[data-speakline]").length > 0 && !appTxt().includes("Làm câu hỏi (0 câu)"), "lines=" + qa("[data-speakline]").length);
  ev("backFromLesson()"); await sleep(60);

  // ---- Noi Part 1: ghi am tung cau (tang 1) ----
  const greetIdx = ev("window.__TEST_CONTENT.speaking.findIndex(function(s){return (s.topic||'').indexOf('Greetings')>=0;})");
  check("P0 tim duoc bai 'Nói Part 1 — Greetings'", greetIdx >= 0, "idx=" + greetIdx);
  if (greetIdx >= 0) {
    ev("openLesson({type:'skillSpeak', idx:" + greetIdx + "})");
    await sleep(80);
    const spGo = q("#spTheoryGo");
    if (spGo) { spGo.click(); await sleep(60); }
    const nLines = ev("window.__TEST_CONTENT.speaking[" + greetIdx + "].lines.length");
    check("P1 Bai Noi mot cau mot man: 1 nut Doc to (SUA 11/12 v294)", qa("[data-splinerec]").length === 1 && nLines > 0, "rec=" + qa("[data-splinerec]").length + "/" + nLines);
    const firstEn = ev("window.__TEST_CONTENT.speaking[" + greetIdx + "].lines[0].en");
    w.__diagTx = [firstEn];
    const rb0 = q('[data-splinerec="0"]');
    if (rb0) { rb0.click(); await sleep(120); }
    const fbP = q("[data-pron-sr-fallback]"); if (fbP) { fbP.click(); await sleep(150); }
    check("P2 doc to cau 1: may nghe ra ngay tai cho", appTxt().includes("Máy nghe ra") || appTxt().includes("Đạt"), appTxt().slice(0, 250));
    ev("backFromLesson()"); await sleep(60);
  }

  // ---- Tim kiem phat am + xoa khi doi track ----
  await openTab("home"); await sleep(60);
  const si = q("#tbSearchInp");
  check("K0 co o tim kiem tren thanh tren (v312: o van trong DOM + co nut On tu + icon tim kiem)", !!si && !!q("#tbFlashBtn") && !!q("#tbSearchBtn"));
  if (si) {
    await openSearch();
    si.value = "phát âm";
    si.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(80);
    const resBox = q("#homeSearchResults");
    const resTxt = resBox ? resBox.textContent : "";
    check("K1 go 'phát âm' tra ra Chẩn đoán + Âm yếu + 44 âm", resTxt.includes("Chẩn đoán phát âm đầu vào") && resTxt.includes("Âm yếu của tôi") && resTxt.includes("Phát âm · 44 âm"), resTxt.slice(0, 200));
    check("K1b EN co ca muc buoc lo trinh (44 am, tinh) + muc ban do theo khung My 43 am (SUA 30/12 v330 PR-SYS INF-07: nhan ban do theo khung — mac dinh My 43 am, Anh 44 am; buoc lo trinh RB_CH1_STEPS van ghi tinh 'Phát âm · 44 âm')", resTxt.split("Phát âm · 44 âm").length === 2 && resTxt.split("Phát âm · Mỹ 43 âm").length === 2, "44am lan=" + (resTxt.split("Phát âm · 44 âm").length - 1) + " 43am lan=" + (resTxt.split("Phát âm · Mỹ 43 âm").length - 1));
    const resBtns = qa("#homeSearchResults [data-searchres]");
    let clicked = false;
    for (const b of resBtns) { if (b.textContent.includes("Chẩn đoán phát âm đầu vào")) { b.click(); clicked = true; break; } }
    await sleep(80);
    check("K2 bam ket qua mo dung man Chẩn đoán phát âm", clicked && ev("curLesson && curLesson.type") === "pronDiag", "type=" + ev("curLesson && curLesson.type"));
    ev("backFromLesson()"); await sleep(60);
    await openSearch();
    si.value = "phát âm";
    si.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(80);
    const swZh = d.querySelector('[data-track-switch="zh"]');
    if (swZh) swZh.click();
    await sleep(80);
    check("K3 doi track xoa sach o tim kiem + ket qua + DONG o tha xuong (v312 mo rong: wireTrackSwitch dong ca o mo)", q("#tbSearchInp").value === "" && (q("#homeSearchResults") ? q("#homeSearchResults").textContent.trim() === "" : true) && !ev("topbarSearchOpen()"));
    const siZh = q("#tbSearchInp");
    await openSearch();
    siZh.value = "phát âm";
    siZh.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(80);
    const resZh = q("#homeSearchResults") ? q("#homeSearchResults").textContent : "";
    check("K4 ZH: go 'phát âm' tra ra Chẩn đoán; 44 am chi xuat hien 1 lan (buoc lo trinh, khong co muc ban do EN)", resZh.includes("Chẩn đoán phát âm đầu vào") && resZh.split("Phát âm · 44 âm").length === 2, resZh.slice(0, 200));
    await switchTrack("tc");
    const siTc = q("#tbSearchInp");
    await openSearch();
    siTc.value = "phát âm";
    siTc.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(80);
    const resTc = q("#homeSearchResults") ? q("#homeSearchResults").textContent : "";
    check("K5 TC: go 'phát âm' tra ra Chẩn đoán + 44 am (cung he am EN, 2 lan xuat hien)", resTc.includes("Chẩn đoán phát âm đầu vào") && resTc.includes("Phát âm · 43 âm"), resTc.slice(0, 200));
    await switchTrack("tp");
    const siTp = q("#tbSearchInp");
    await openSearch();
    siTp.value = "phát âm";
    siTp.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(80);
    const resTp = q("#homeSearchResults") ? q("#homeSearchResults").textContent : "";
    check("K6 TP: go 'phát âm' tra ra Chẩn đoán; 44 am chi xuat hien 1 lan (buoc lo trinh, khong co muc ban do EN)", resTp.includes("Chẩn đoán phát âm đầu vào") && resTp.split("Phát âm · 44 âm").length === 2, resTp.slice(0, 200));
    await switchTrack("en");
  }

  // ---- Doi ten "Kiem tra dau vao" ----
  // Nut chao ban moi chi hien voi khach moi tinh (trulyNew) nen kiem ten moi bang
  // 2 duong: chuoi trong code + man Xep lop dau vao (entryPlace).
  /* SUA 29/11 v267 song A: nut kiem tra dau vao doi sang Lo trinh ca nhan
     (#myPathEntryBtn, van nhan "Kiểm tra trình độ đầu vào (trắc nghiệm)");
     id cu entryStartBtn da bo. */
  check("R1 nut chao ban moi doi ten ro rang (trong code)", htmlSrc.indexOf('id="myPathEntryBtn"') >= 0 && htmlSrc.indexOf("entryStartBtn") === -1 && htmlSrc.indexOf("Kiểm tra trình độ đầu vào (trắc nghiệm)") >= 0);
  ev("openLesson({type:'entryPlace'})");
  await sleep(60);
  check("R1b man Xep lop dung ten moi", appTxt().includes("Kiểm tra trình độ đầu vào (trắc nghiệm)"), appTxt().slice(0, 150));
  /* SUA 14/12 v300 vong 2 (funcsep F1): nhom kiem tra dau vao doi khoi Luyen tap sang Xep lop dau vao (entryPlace, mo tu Lo trinh ca nhan #myPathEntryBtn); ten day du "Kiểm tra trình độ đầu vào — Band 0" la tieu de bai kiem tra khi bam nut "Kiểm tra Band 0" — do that /tmp/probe_pins2r.js (entryPlace co "Kiểm tra đầu vào 4 kỹ năng", khong co "Kiểm tra đầu vào — Band"; nut Band 0 mo bai dung ten day du). */
  check("R2 man Xep lop dung ten moi, khong con ten cu", appTxt().includes("Kiểm tra đầu vào 4 kỹ năng") && appTxt().indexOf("Kiểm tra đầu vào — Band") < 0, appTxt().slice(0, 200));
  const band0Btn = Array.from(d.querySelectorAll("#app button")).find(function (b) { return (b.textContent || "").indexOf("Kiểm tra Band 0") >= 0; });
  if (band0Btn) { band0Btn.click(); await sleep(60); }
  check("R2b bam nut Kiem tra Band 0 -> bai dung ten day du", appTxt().includes("Kiểm tra trình độ đầu vào — Band 0"), appTxt().slice(0, 150));
  ev("backFromLesson()"); await sleep(60);
  await openTab("practice"); await sleep(60);
  /* SUA 13/12 v300 N4: muc kiem tra dau vao o cum Thi (G4) bi park luc mo tab — mo het 6 cum truoc roi moi doc. */
  for (const g of ["G1", "G2", "G3", "G4", "G5", "G6"]) { await openCluster(g); }
  check("R2c Luyen tap KHONG con nhom kiem tra dau vao (F1 doi sang Lo trinh ca nhan)", appTxt().indexOf("Kiểm tra đầu vào 4 kỹ năng") < 0, appTxt().slice(0, 200));

  // ---- Huong dan: cach cham phat am moi (SUA 17/11 v213: 'một thang, ba tầng' -> PRON_TIER_GUIDE_HTML 'Cách chấm phát âm' — 3 kieu kiem tra: nghe ra dung tu/cau, am yeu gom lai, thanh dieu tieng Trung) ----
  // SUA 29/11 v267 D-S11: PRON_TIER_GUIDE_HTML ("Cách chấm phát âm" 3 kieu) da bo
  // khoi notesScoreHTML89 — tieu chi Noi/Viet van o day dang 2 dong rieng + bang
  // band gop; muc "Từ vựng" trong Tro giup giu cau tier 1 (nghe ra dung tu).
  // CANH BAO (ghi cho parent): tier 2 "Âm yếu gom lại" + tier 3 "Thanh điệu
  // tiếng Trung" khong con cho nao trong Tro giup — ly do D-S11 ghi "da co o
  // muc Tu vung" chi dung 1/3; can quyet co khoi phuc khong.
  // SUA 29/11 v268 D-S11 (quyet v122): DA KHOI PHUC tier 2+3 ("Âm yếu gom lại",
  // "Thanh điệu tiếng Trung") vao notesScoreHTML89 dang PRON_TIER23_HTML —
  // "Cách chấm phát âm" lai CO o day; tier 1 ("Máy có nghe ra đúng từ/câu không")
  // van o muc Tu vung, khong lap lai o day; khong con "một thang, ba tầng"/"Tầng 1".
  // Pin H1–H4 cap nhat theo G6 (test_v123:372); CANH BAO v267 o tren da het.
  check("H1 Huong dan EN giai thich cach cham phat am moi (SUA 29/11 v268 D-S11: khoi phuc tier 2+3 'Cách chấm phát âm' vao notesScoreHTML89; tieu chi van du dang 2 dong + bang gop, tier 1 con o muc Tu vung, khong lap lai o day)", ev("notesScoreHTML89()").indexOf("4 tiêu chí chấm nói") >= 0 && ev("notesScoreHTML89()").indexOf("4 tiêu chí chấm viết") >= 0 && ev("notesScoreHTML89()").indexOf("Nghe ≥") >= 0 && ev("notesScoreHTML89()").indexOf("Cách chấm phát âm") >= 0 && ev("notesScoreHTML89()").indexOf("Âm yếu gom lại") >= 0 && ev("notesScoreHTML89()").indexOf("Thanh điệu tiếng Trung") < 0 /* SUA 13/12 v300 A: muc Thanh dieu chi o ZH */ && ev("notesScoreHTML89()").indexOf("Máy có nghe ra đúng từ/câu không") < 0 && ev("notesScoreHTML89()").indexOf("một thang, ba tầng") < 0 && ev("notesScoreHTML89()").indexOf("Tầng 1") < 0 && htmlSrc.indexOf("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không") >= 0);
  await switchTrack("zh");
  check("H2 Huong dan ZH cung co cach cham phat am moi (SUA 29/11 v268 D-S11: nhu H1)", ev("notesScoreHTML89()").indexOf("Cách chấm phát âm") >= 0 && ev("notesScoreHTML89()").indexOf("Âm yếu gom lại") >= 0 && ev("notesScoreHTML89()").indexOf("Thanh điệu tiếng Trung") >= 0 && ev("notesScoreHTML89()").indexOf("Máy có nghe ra đúng từ/câu không") < 0 && ev("notesScoreHTML89()").indexOf("một thang, ba tầng") < 0 && ev("notesScoreHTML89()").indexOf("Tầng 1") < 0 && htmlSrc.indexOf("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không") >= 0);
  await switchTrack("tc");
  check("H3 Huong dan TC cung co cach cham phat am moi (SUA 29/11 v268 D-S11: nhu H1)", ev("notesScoreHTML89()").indexOf("Cách chấm phát âm") >= 0 && ev("notesScoreHTML89()").indexOf("Âm yếu gom lại") >= 0 && ev("notesScoreHTML89()").indexOf("Thanh điệu tiếng Trung") < 0 /* SUA 13/12 v300 A: muc Thanh dieu chi o ZH */ && ev("notesScoreHTML89()").indexOf("Máy có nghe ra đúng từ/câu không") < 0 && ev("notesScoreHTML89()").indexOf("một thang, ba tầng") < 0 && ev("notesScoreHTML89()").indexOf("Tầng 1") < 0 && htmlSrc.indexOf("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không") >= 0);
  await switchTrack("tp");
  check("H4 Huong dan TP cung co cach cham phat am moi (SUA 29/11 v268 D-S11: nhu H1)", ev("notesScoreHTML89()").indexOf("Cách chấm phát âm") >= 0 && ev("notesScoreHTML89()").indexOf("Âm yếu gom lại") >= 0 && ev("notesScoreHTML89()").indexOf("Thanh điệu tiếng Trung") < 0 /* SUA 13/12 v300 A: muc Thanh dieu chi o ZH */ && ev("notesScoreHTML89()").indexOf("Máy có nghe ra đúng từ/câu không") < 0 && ev("notesScoreHTML89()").indexOf("một thang, ba tầng") < 0 && ev("notesScoreHTML89()").indexOf("Tầng 1") < 0 && htmlSrc.indexOf("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không") >= 0);
  await switchTrack("en");

  console.log("TONG: " + passes + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERROR " + (e && e.stack || e)); process.exit(2); });