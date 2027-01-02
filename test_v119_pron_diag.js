/* Probe v119 — CHAN DOAN PHAT AM DAU VAO du 4 track (ELSA muc 1) + 3 cho lech nho the tu.
   Chuan v119 (Bui 10:10 + 10:19 09/11): 4 ngon ngu GIONG HET NHAU — cung man hinh,
   cung buoc, cung cach cham, cung dang ket qua; chi khac noi dung theo he am.
   - EN/ZH/TC 12 mau doc to, TP 25 mau (v176 S2), cham nhi phan 0/100 bang SpeechRecognition (stub o day),
     cung ham cham cho ca 4 track; ket qua: liet ke toi da 5 am yeu + nut
     "Hoc ngay am nay" cho tung am (bam vao thi vao ngay bai luyen am do tren
     ban do am rieng cua track — ZH: ban do Pinyin (zhPron), TP: ban do Hangul
     (tpPron), EN/TC: ban do am tieng Anh; khong con di qua khoa tuan tu
     zhPh/tpHangul — v123). Khoa Hangul van hien dung modal khi bam truc tiep
     bai khoa tren tab Luyen tap (khong nut chet).
   - Duong nguoi dung that: vao khu phat am tung track -> bam nut chan doan ->
     doc 12 mau -> thay danh sach am yeu + nut Hoc ngay -> bam nut toi dung cho.
   - 3 cho lech the tu (gop v119, giu nho): (a) hang Nghe o the TC/TP phai nam
     DUOI panel (nhu EN/ZH), khong chen giua tu va lua chon; (b) khoi "Soi guong"
     chi o buoc 4 VA nam TRONG the (nhu EN/ZH), khong nam duoi the o moi buoc;
     (c) nut "<- The truoc" co o MOI buoc TC/TP nhu EN/ZH (btn-sm o buoc 2).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v119_pron_diag.js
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

/* Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong hang doi w.__diagTx. */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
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
function choiceAttr(t) { return t === "en" ? "vkchoice" : t === "zh" ? "zhchoice" : "ttchoice"; }
function nextBtnId(t) { return t === "en" ? "vocabChoiceNext" : t === "zh" ? "zhChoiceNext" : "ttChoiceNext"; }
function heardBtnId(t) { return t === "en" ? "vocabHeardNext" : t === "zh" ? "zhHeardNext" : "ttHeardNext"; }
function wordSel(t) { return t === "zh" ? "#zhCardHan" : "#cardBig"; }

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
  /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab Luyen tap — mo het cum truoc roi moi kiem (khoi phuc hanh vi v299). */
  if (tab === "practice") {
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    await sleep(80);
  }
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
  else if (t === "zh") btn = app.querySelector('[data-zhset]');
  else if (t === "tc") btn = app.querySelector('[data-tcstep^="v"]');
  else btn = app.querySelector('[data-tpstep^="v"]');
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
async function passChoiceStep(t) {
  const attr = choiceAttr(t), nb = nextBtnId(t);
  for (let i = 0; i < 6; i++) {
    if (d.querySelector("#" + nb)) return true;
    const btns = qa("[data-" + attr + "]");
    if (!btns.length) return false;
    btns[i % btns.length].click();
    await sleep(60);
  }
  return !!d.querySelector("#" + nb);
}
/* Chay tron 12 mau chan doan bang stub SR: txs[i] la transcript tra ve o mau i.
   v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
   (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
async function runDiag(track, txs) {
  w.eval("openLesson({ type: 'pronDiag', track: '" + track + "' })");
  await sleep(60);
  const n = w.eval("PRON_DIAG_SETS['" + track + "'].length");
  for (let i = 0; i < n; i++) {
    const rec = q("#pdRec");
    if (!rec) return "no-rec@" + i;
    w.__diagTx = [txs[i]];
    var expW = w.eval("PRON_DIAG_SETS['" + track + "'][" + i + "].w");
    w.eval("window.__pronStub.mode = '" + (txs[i] === expW ? "pass" : "fail") + "';");
    rec.click();
    await sleep(120);
    const rec2 = q("#pdRec");
    if (rec2) { rec2.click(); await sleep(150); }
    const nx = q("#pdNext");
    if (!nx) return "no-next@" + i;
    nx.click();
    await sleep(60);
  }
  return "ok";
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C1 so mau chan doan theo thiet ke tung track (EN/ZH 12, TC 20 — SUA 29/11 v266 W4 TC#16, TP 25 — v176 S2)", ev("PRON_DIAG_SETS.en.length") === 12 && ev("PRON_DIAG_SETS.zh.length") === 12 && ev("PRON_DIAG_SETS.tc.length") === 20 && ev("PRON_DIAG_SETS.tp.length") === 25);
  check("C2 pronDiagScore: EN dung/sai + ZH/TP so khop chuoi", ev("pronDiagScore('I saw a man','man','en')") === 100 && ev("pronDiagScore('hello','man','en')") === 0 && ev("pronDiagScore('你好','你好','zh')") === 100 && ev("pronDiagScore('你','你好','zh')") === 0 && ev("pronDiagScore('밥','밥','tp')") === 100 && ev("pronDiagScore('밥','책','tp')") === 0);

  // ---- A. Diem vao chan doan bang duong nguoi dung that, ca 4 track ----
  {
    w.eval("openLessonFor(stepById('pron1'))");
    await sleep(60);
    const b = q("#phEntryBtn");
    check("A1 EN: khu phat am co nut chan doan (#phEntryBtn)", !!b);
    if (b) { b.click(); await sleep(60); }
    check("A2 EN: bam nut mo dung man chan doan (Mau 1/12 + think + nut Ghi am)", appTxt().includes("Mẫu 1/12") && appTxt().includes("think") && !!q("#pdRec"));
  }
  {
    await switchTrack("zh");
    await openTab("roadmap");
    const b = q('[data-pd-entry="zh"]');
    check("A3 ZH: ban do (tab Ban do) co nut chan doan", !!b && noClosedAncestor(b));
    if (b) { b.click(); await sleep(60); }
    check("A4 ZH: bam nut tren ban do mo dung man chan doan (Mau 1/12 + 妈)", appTxt().includes("Mẫu 1/12") && appTxt().includes("妈") && !!q("#pdRec"));
  }
  {
    await switchTrack("zh");
    /* SUA 14/12 v300 vong 2 (funcsep F3): link-row chan doan + nut [data-pd-entry="zh"] bo khoi Luyen tap ZH — chan doan nay o hub bai phat am ZH (#trackPhHubDiag); duong vao Ban do van o A3/A4; do that /tmp/probe_pins2f.js: bam nut hub mo "Mẫu 1/12" + #pdRec. */
    w.eval("openLesson({type:'zhPron'})");
    await sleep(80);
    check("A5 ZH: hub bai phat am co the chan doan + nut chan doan (#trackPhHubDiag [data-pd-entry=\"zh\"]) (F3 doi khoi Luyen tap)",
      !!q("#trackPhHubDiag") && !!q('#trackPhHubDiag [data-pd-entry="zh"]'));
    { const dd = q("#trackPhHubDiag"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } await sleep(60); } /* mo details hub truoc khi kiem thay duoc (dong mac dinh) */
    const b = q('#trackPhHubDiag [data-pd-entry="zh"]');
    check("A5b ZH: nut chan doan thay duoc trong hub", !!b && noClosedAncestor(b));
    if (b) { b.click(); await sleep(60); }
    check("A6 ZH: bam nut o hub mo dung man chan doan", appTxt().includes("Mẫu 1/12") && !!q("#pdRec"));
  }
  {
    await switchTrack("tc");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the chan doan TC doi khoi Luyen tap (G3) sang hub bai phat am TC (#phHubDiag, nut #phEntryBtn); do that /tmp/probe_pins2f.js: bam mo "Mẫu 1/20" + thorough + #pdRec. */
    w.eval("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})");
    await sleep(80);
    const b = q("#phEntryBtn");
    check("A7 TC: hub bai phat am co the chan doan (#phHubDiag + nut #phEntryBtn) (F3 doi khoi Luyen tap G3)", !!q("#phHubDiag") && !!b);
    { const dd = q("#phHubDiag"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } await sleep(60); } /* mo details hub truoc khi kiem thay duoc (dong mac dinh) */
    /* SUA 22/12 v313 GD3 (muc 4): #phHubDiag nam trong details ngoai #phHubMore (dong mac dinh) — mo ca no thi nut moi thay duoc. */
    { const dm = q("#phHubMore"); if (dm && !dm.open) { dm.open = true; dm.dispatchEvent(new w.Event("toggle")); } await sleep(60); }
    check("A8 TC: nut chan doan thay duoc trong hub", !!b && noClosedAncestor(b));
    if (b) { b.click(); await sleep(60); }
    check("A9 TC: bam nut mo dung man chan doan (Mau 1/20 + thorough) (SUA 29/11 v266 W4 TC#16)", appTxt().includes("Mẫu 1/20") && appTxt().includes("thorough") && !!q("#pdRec"));
  }
  {
    await switchTrack("tp");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the chan doan TP doi khoi Luyen tap (G3) sang hub bai phat am TP (#trackPhHubDiag [data-pd-entry="tp"]); do that /tmp/probe_pins2f.js: bam mo "Mẫu 1/25" + 가 + #pdRec. */
    w.eval("openLesson({type:'tpPron'})");
    await sleep(80);
    const b = q('#trackPhHubDiag [data-pd-entry="tp"]');
    check("A10 TP: hub bai phat am co the chan doan (#trackPhHubDiag + nut chan doan) (F3 doi khoi Luyen tap G3)", !!q("#trackPhHubDiag") && !!b);
    { const dd = q("#trackPhHubDiag"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } await sleep(60); } /* mo details hub truoc khi kiem thay duoc (dong mac dinh) */
    check("A11 TP: nut chan doan thay duoc trong hub", !!b && noClosedAncestor(b));
    if (b) { b.click(); await sleep(60); }
    check("A12 TP: bam nut mo dung man chan doan (Mau 1/25 + 가)", appTxt().includes("Mẫu 1/25") && appTxt().includes("가") && !!q("#pdRec"));
  }

  // ---- B. Chay tron chan doan 4 track: cung dang ket qua, toi da 5 am yeu + nut Hoc ngay ----
  {
    const r = await runDiag("en", ["think", "this", "she", "measure", "sheep", "ship", "hello", "hello", "hello", "hello", "hello", "hello"]);
    check("B1 EN: chay tron 12 mau bang nut that", r === "ok", "r=" + r);
    check("B2 EN: man ket qua liet ke dung dang (12 dong + 'Âm nên học trước (5)')", appTxt().includes("Kết quả chẩn đoán phát âm") && appTxt().includes("Âm nên học trước (5)"), appTxt().slice(0, 200));
    check("B3 EN: du 5 nut 'Học ngay âm này' (toi da 5, khong don am da dung)", qa("[data-pd-learn]").length === 5, "dem=" + qa("[data-pd-learn]").length);
    check("B4 EN: ket qua luu vao state.pronDiag.en (weak 5 am, co ngay)", !!ev("state.pronDiag && state.pronDiag.en") && ev("state.pronDiag.en.weak.length") === 5 && !!ev("state.pronDiag.en.date"));
    check("B5 EN: man ket qua KHONG footer nguong lap (SUA 11/12 v294 QT-34), van co ket qua", !appTxt().includes("chưa chấm được trọng âm") && appTxt().includes("Âm nên học trước"));
    // Hoc ngay am /s/: mo san khi /s/ la am tiep theo (danh dau xong 5 am truoc no).
    w.eval("if (!state.phDone) state.phDone = {}; ['m','n','p','b','f'].forEach(function(s){ state.phDone[s] = true; }); saveState();");
    const lb = q('[data-pd-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B6 EN: bam 'Học ngay' am /s/ -> vao bai phat am /s/", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "s", "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
  }
  {
    // Chi sai 'think' -> am yeu duy nhat /θ/ (khoa doi voi khach moi) -> modal nhac dung hanh vi web.
    const r = await runDiag("en", ["hello", "this", "she", "measure", "sheep", "ship", "cats", "dogs", "sing", "watch", "book", "cat"]);
    check("B7 EN: chay lai chi sai 1 mau (think)", r === "ok", "r=" + r);
    check("B8 EN: am yeu duy nhat la /θ/", appTxt().includes("Âm nên học trước (1)") && qa("[data-pd-learn]").length === 1);
    ev("phAllOrder().slice(0, phAllOrder().indexOf('θ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /θ/ de Hoc ngay mo dung bai am */
    const lb = q('[data-pd-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B9 EN (v122): am /θ/ yếu -> bấm 'Học ngay' mở thẳng bài âm, không modal khóa", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "θ", "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
    const later = q("#phNudgeLater"); if (later) { later.click(); await sleep(40); }
  }
  {
    // Doc dung het 12 mau -> khong co am yeu, co nut xem am kho + nut mo khu phat am.
    const r = await runDiag("en", ["think", "this", "she", "measure", "sheep", "ship", "cats", "dogs", "sing", "watch", "book", "cat"]);
    check("B10 EN: chay lai doc dung het 12 mau", r === "ok", "r=" + r);
    check("B11 EN: doc dung het -> bao ro + nut 'Xem các âm khó nên luyện thêm'", appTxt().includes("đọc đúng hết 12 mẫu") && !!q("#pdMore") && qa("[data-pd-learn]").length === 0);
    const more = q("#pdMore"); if (more) { more.click(); await sleep(60); }
    check("B12 EN: bam nut xem am kho -> ve khu phat am EN", ev("curLesson && curLesson.type") === "pron", "type=" + ev("curLesson && curLesson.type"));
  }
  {
    const r = await runDiag("zh", ["妈", "麻", "马", "骂", "吗", "hello", "hello", "hello", "hello", "hello", "hello", "hello"]);
    check("B13 ZH: chay tron 12 mau", r === "ok", "r=" + r);
    check("B14 ZH: cung dang ket qua nhu EN (12 dong + 'Âm nên học trước (5)')", appTxt().includes("Kết quả chẩn đoán phát âm") && appTxt().includes("Âm nên học trước (5)"));
    check("B15 ZH: du 5 nut 'Học ngay âm này'", qa("[data-pd-learn]").length === 5, "dem=" + qa("[data-pd-learn]").length);
    check("B16 ZH: ket qua luu vao state.pronDiag.zh", !!ev("state.pronDiag && state.pronDiag.zh") && ev("state.pronDiag.zh.weak.length") === 5);
    // v123: am yeu dau la zh -> "Hoc ngay" mo thang bai am zh tren ban do Pinyin (khong con khoa tuan tu zhPh).
    ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='zh';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'zh' de Hoc ngay mo dung bai am */
    const lb = q('[data-pd-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B17 ZH: bam 'Học ngay' am zh -> mo bai am zh (ban do Pinyin)", ev("curLesson && curLesson.type") === "zhPron" && ev("curLesson && curLesson.sound") === "zh" && appTxt().includes("Âm zh"), "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
  }
  {
    // Chi sai thanh 1 -> hoc ngay mo dung bai am thanh 1 (v123: zhPron, khong con zhPh idx 0).
    const r = await runDiag("zh", ["hello", "麻", "马", "骂", "吗", "知", "吃", "师", "绿", "人", "你好", "不会"]);
    check("B18 ZH: chay lai chi sai thanh 1", r === "ok", "r=" + r);
    check("B19 ZH: am yeu duy nhat la thanh 1", appTxt().includes("Âm nên học trước (1)") && qa("[data-pd-learn]").length === 1);
    ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 1';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 1' de Hoc ngay mo dung bai am */
    const lb = q('[data-pd-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B20 ZH: bam 'Học ngay' thanh 1 -> mo bai am 'thanh 1' (ban do Pinyin, v123)", ev("curLesson && curLesson.type") === "zhPron" && ev("curLesson && curLesson.sound") === "thanh 1" && appTxt().includes("Âm thanh 1"), "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
  }
  {
    const r = await runDiag("tc", ["thorough", "though", "schedule", "decision", "leave", "ticket", "hello", "hello", "hello", "hello", "hello", "hello"]);
    check("B21 TC: chay tron 12 mau", r === "ok", "r=" + r);
    check("B22 TC: cung dang ket qua nhu EN/ZH (5 am yeu + 5 nut Hoc ngay)", appTxt().includes("Âm nên học trước (5)") && qa("[data-pd-learn]").length === 5);
    check("B23 TC: ket qua luu vao state.pronDiag.tc", !!ev("state.pronDiag && state.pronDiag.tc") && ev("state.pronDiag.tc.weak.length") === 5);
    w.eval("if (!state.phDone) state.phDone = {}; ['m','n','p','b','f'].forEach(function(s){ state.phDone[s] = true; }); saveState();");
    const lb = q('[data-pd-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B24 TC: bam 'Học ngay' am /s/ -> vao bai phat am /s/ (cung he am EN)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "s", "type=" + ev("curLesson && curLesson.type"));
  }
  {
    const r = await runDiag("tp", ["가", "까", "카", "다", "따", "타", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello", "hello"]);
    check("B25 TP: chay tron 25 mau", r === "ok", "r=" + r);
    check("B26 TP: cung dang ket qua nhu 3 track kia (5 am yeu + 5 nut Hoc ngay)", appTxt().includes("Âm nên học trước (5)") && qa("[data-pd-learn]").length === 5);
    check("B27 TP: ket qua luu vao state.pronDiag.tp", !!ev("state.pronDiag && state.pronDiag.tp") && ev("state.pronDiag.tp.weak.length") === 5);
    // v123: am yeu dau la ㅂ chung -> "Hoc ngay" mo thang bai am ㅂ tren ban do Hangul (khong con di qua khoa Hangul h2).
    ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㅂ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㅂ' de Hoc ngay mo dung bai am */
    const lb = q('[data-pd-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B28 TP: bam 'Học ngay' am ㅂ -> mo bai am ㅂ (ban do Hangul)", ev("curLesson && curLesson.type") === "tpPron" && ev("curLesson && curLesson.sound") === "ㅂ" && appTxt().includes("Âm ㅂ"), "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
    // Khoa Hangul van con: bam truc tiep bai h2 tren tab Luyen tap khi chua xong h0+h1 -> modal khoa.
    await switchTrack("tp");
    await openTab("practice");
    /* SUA 22/12 v313 GD3 (muc 5): cum G1–G5 nay nam trong #s2SkillFold (dong mac dinh) — mo fold truoc thi nut h2 moi thay duoc (noClosedAncestor). */
    { const sf = app.querySelector("#s2SkillFold"); if (sf && !sf.open) { sf.open = true; sf.dispatchEvent(new w.Event("toggle")); } await sleep(60); }
    await openCluster("G1");
    const h2b = q('[data-tpstep="h2"]');
    check("B28b TP: nut bai Hangul h2 THAY DUOC tren tab Luyen tap", !!h2b && noClosedAncestor(h2b));
    if (h2b) { h2b.click(); await sleep(60); }
    const nm = q("#nudgeModal");
    check("B28c TP: bai Hangul h2 khoa -> hien modal khoa (nut 'Học: ...', khong nut chet)", !!nm && nm.style.display === "flex" && !!q("#lockGo"));
    // Danh dau xong h0+h1 roi bam lai "Hoc ngay" tu muc Am yeu -> van vao bai am ㅂ (khong phu thuoc khoa Hangul).
    w.eval("if (!state.tpDone) state.tpDone = {}; state.tpDone.h0 = true; state.tpDone.h1 = true; saveState();");
    const lc = q("#lockClose"); if (lc) { lc.click(); await sleep(40); }
    /* SUA 14/12 v300 vong 2 (funcsep F3): muc Am yeu TP nay o hub bai phat am TP — mo hub roi bam Hoc ngay; do that /tmp/probe_pins2f.js (nut [0] -> tpPron ㅂ). */
    w.eval("openLesson({type:'tpPron'})"); await sleep(80);
    const lb2 = q('#tpPronWeakCard [data-pd-weak-learn="0"]');
    if (lb2) { lb2.click(); await sleep(80); }
    check("B29 TP: sau khi xong h0+h1, bam lai 'Học ngay' tu muc Am yeu (hub) -> van vao bai am ㅂ", ev("curLesson && curLesson.type") === "tpPron" && ev("curLesson && curLesson.sound") === "ㅂ", "type=" + ev("curLesson && curLesson.type"));
  }

  // ---- C. The tu TC/TP: (a) hang Nghe duoi panel, (b) Soi guong chi buoc 4 trong the, (c) v120: KHONG con nut The truoc/Bo qua (thoat bang X) ----
  async function cardChecks(t) {
    const pfx = t === "tc" ? "tc" : "tp";
    const r = await openVocabCard(t);
    check("C-" + t + "1 mo duoc the tu dau tien", !!r && r !== "hidden");
    if (!r || r === "hidden") return;
    const cardHTML = q(".vocab-card") ? q(".vocab-card").innerHTML : "";
    check("C-" + t + "2 buoc 1: KHONG con nut '<- Thẻ trước' (#ttPrev — v120 bo)", !q("#ttPrev"));
    check("C-" + t + "3 buoc 1: co nut X dong + thanh tien do (v120 thay cho nut Quay lai/The truoc)", !!q("#vkCloseBtn") && !!q(".vk-progress"));
    check("C-" + t + "4 buoc 1: nut Nghe ve co thuong (khong btn-sm, nhu EN/ZH buoc 1/3)", !!q("#ttListen") && q("#ttListen").className.indexOf("btn-sm") < 0);
    check("C-" + t + "5 buoc 1: hang Nghe nam SAU panel (khong chen giua tu va noi dung)", cardHTML.indexOf('id="ttListen"') > cardHTML.indexOf('id="ttHeardNext"'));
    check("C-" + t + "6 buoc 1: hang hanh dong (chi Nghe, khong The truoc) la phan tu CUOI trong the", !!q(".vocab-card") && q(".vocab-card").lastElementChild && q(".vocab-card").lastElementChild.textContent.indexOf("Nghe") >= 0 && q(".vocab-card").lastElementChild.textContent.indexOf("Thẻ trước") < 0);
    check("C-" + t + "7 buoc 1: KHONG co khoi Soi guong duoi the", !q("#" + pfx + "MirrorOpen"));
    // v120: nut "Bo qua" + nut "The truoc" BO HAN — khong con duong sang the 2 bang Bo qua
    // hay ve the 1 bang The truoc; chi khang dinh 2 nut da mat + chi 1 nut chinh.
    check("C-" + t + "8 buoc 1: KHONG con nut 'Bỏ qua thẻ này' (#ttSkipBtn — v120 bo)", !q("#ttSkipBtn"));
    check("C-" + t + "9 buoc 1: dung 1 nut chinh 'Tiếp tục →' (#ttHeardNext)", !!q("#ttHeardNext") && norm(q("#ttHeardNext").textContent) === "Tiếp tục →");
    // Buoc 2: Nghe + The truoc nho, lang (btn-sm); khong co Soi guong; Nghe sau lua chon.
    const hb = q("#ttHeardNext"); if (hb) { hb.click(); await sleep(80); }
    const card2 = q(".vocab-card") ? q(".vocab-card").innerHTML : "";
    check("C-" + t + "10 buoc 2: nut Nghe co thuong (khong btn-sm — v120)", !!q("#ttListen") && q("#ttListen").className.indexOf("btn-sm") < 0);
    check("C-" + t + "11 buoc 2: KHONG con nut The truoc (v120 bo)", !q("#ttPrev"));
    check("C-" + t + "12 buoc 2: hang Nghe nam SAU khoi lua chon nghia", card2.indexOf('id="ttListen"') > card2.indexOf("vk-choice-big"));
    check("C-" + t + "13 buoc 2: KHONG co khoi Soi guong", !q("#" + pfx + "MirrorOpen"));
    // Buoc 3: Nghe ve co thuong; tu an '···'; khong Soi guong.
    let ok = await passChoiceStep(t);
    check("C-" + t + "14 buoc 2 tra loi duoc", ok);
    const nb = q("#" + nextBtnId(t)); if (nb) { nb.click(); await sleep(80); }
    check("C-" + t + "15 buoc 3: nut Nghe tro ve co thuong (khong btn-sm)", !!q("#ttListen") && q("#ttListen").className.indexOf("btn-sm") < 0);
    check("C-" + t + "16 buoc 3: tu an thanh '···'", !!q(wordSel(t)) && norm(q(wordSel(t)).textContent) === "···");
    check("C-" + t + "17 buoc 3: KHONG co khoi Soi guong", !q("#" + pfx + "MirrorOpen"));
    // Buoc 4: tra loi buoc 3 xong -> sang buoc 4 (doc to tang 1 + guong).
    ok = await passChoiceStep(t);
    check("C-" + t + "18 buoc 3 tra loi duoc", ok);
    const nb2 = q("#" + nextBtnId(t)); if (nb2) { nb2.click(); await sleep(80); }
    /* v124: khoi Soi guong cu (vocabMirrorHTML, #tcMirrorOpen/#tpMirrorOpen)
       da go khoi buoc 4; thay bang nut guong #ttPronBtn (nut phu, chi
       camera) + slot #ttCheckSlot trong panel + nut Doc to tang 1
       (#tcT1Rec cho TC, #ttT1Rec cho TP) la nut chinh.
       SUA v213: nut doi ten "Soi gương quỹ đạo" -> "Soi gương" (bo "quỹ đạo"). */
    const mirBtn = q("#ttPronBtn");
    const recBtn = q(t === "tc" ? "#tcT1Rec" : "#ttT1Rec");
    check("C-" + t + "19 buoc 4: KHONG guong the tu + nut Doc to (SUA 11/12 v294)", !mirBtn && !!recBtn && !q("#" + pfx + "MirrorOpen"));
    check("C-" + t + "20 buoc 4: nut Doc to nam TRONG the (.vocab-card)", !!recBtn && !!recBtn.closest(".vocab-card"));
    /* v124 (them): doc dung bang tang 1 — tu lay qua DOM #cardBig, khong
       eval vocab[0].cards[pos] (pos lech). */
    const word4 = q("#cardBig") ? norm(q("#cardBig").textContent) : "";
    w.__diagTx = [word4];
    if (recBtn) { recBtn.click(); await sleep(150); }
    if (t === "tc") check("C-" + t + "21 buoc 4: doc dung bang tang 1 -> 'Đã đọc ✓' + nut Tiếp tục", appTxt().includes("Đã đọc ✓") && !!q("#ttPronNext"), "word=" + word4);
    else check("C-" + t + "21 buoc 4: doc dung bang tang 1 -> hien 'Nghe ra đúng'", appTxt().includes("Nghe ra đúng"), "word=" + word4);
  }
  await cardChecks("tc");
  await cardChecks("tp");
  {
    // Doi chieu EN/ZH buoc 2: nut The truoc btn-sm (da co o probe v118c) — khang dinh giong nhau.
    await openVocabCard("en");
    const hb = q("#vocabHeardNext"); if (hb) { hb.click(); await sleep(80); }
    check("C-EN buoc 2: KHONG con nut The truoc (v120 bo — mau de TC/TP theo)", !q("#btnPrev"));
    await openVocabCard("zh");
    const hb2 = q("#zhHeardNext"); if (hb2) { hb2.click(); await sleep(80); }
    check("C-ZH buoc 2: KHONG con nut The truoc (v120 bo — mau de TC/TP theo)", !q("#zhPrev"));
  }

  console.log("V119_SUMMARY passes=" + passes + " fails=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_CRASH " + (e && e.stack || e)); process.exit(1); });