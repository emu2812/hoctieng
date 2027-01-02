/* Probe v119b — "AM YEU CUA TOI" + "TU CON SAI" GOM THEO AM (ELSA muc 2).
   Chuan v119b (Bui 10:10 + 10:19 09/11): 4 ngon ngu GIONG HET NHAU — cung mot muc
   trong khu phat am, cung dang ket qua, cung cach bam vao am de hoc ngay;
   chi khac noi dung theo he am. Du lieu THAT duy nhat:
   (1) chan doan v119 (state.pronDiag — am yeu + tu score 0);
   (2) doc lai the tu buoc 4 (state.wordPron — chi muc ai<80 VA co sym+word,
       luu tu v119b; muc cu khong co sym/word thi khong gom duoc).
   - Duong nguoi dung that: vao khu phat am tung track -> thay muc am yeu ->
     bam vao mot am -> vao ngay bai luyen am do; dong tom tat o trang chu.
   - Truong hop chua co du lieu: muc hien trang thai trong dung, khong hien
     so lieu gia; trang chu khong hien dong tom tat.
   - Doc lai dung (ai>=80) thi am/tu tu bien mat khoi danh sach (tu lam sach).
   - v123: diem doc lai buoc 4 tang 1 DA LUU vao state.wordPron ca ZH/TP
     (ghi chu cu "chua luu diem buoc 4" da het — muc ghi ro nguon moi:
     tu con sai lay tu chan doan + diem doc lai buoc 4). Rieng diem AI
     soi guong ZH van chi o trong phien, chua luu state.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v119b_weak_sounds.js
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
/* Chay tron 12 mau chan doan bang stub SR: txs[i] la transcript tra ve o mau i. */
async function runDiag(track, txs) {
  w.eval("openLesson({ type: 'pronDiag', track: '" + track + "' })");
  await sleep(60);
  var n = w.eval("PRON_DIAG_SETS['" + track + "'].length");
  for (let i = 0; i < n; i++) {
    const rec = q("#pdRec");
    if (!rec) return "no-rec@" + i;
    w.__diagTx = [txs[i]];
    /* v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
       (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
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
/* Mo the tu dau tien roi di thang toi buoc 4 (doc lai); tra tu cua the.
   v124: buoc 4 chi con TANG 1 (SR nhi phan, chi mic) — bam nut Doc to
   (#enT1Rec EN / #tcT1Rec TC) voi transcript SAI co dinh ("zzzqqq", chac
   chan khong trung tu the) de luu wordPron {ai:0, sym, word, date}.
   Nut guong (#btnPronounce/#ttPronBtn) chi mo camera, KHONG cham, khong
   duoc dung de cham nua. Tu lay qua DOM #cardBig (khong eval cards[pos]). */
async function gotoStep4(t) {
  const r = await openVocabCard(t);
  if (!r || r === "hidden") return null;
  const w0 = norm(q(wordSel(t)) ? q(wordSel(t)).textContent : "");
  const hb = q("#" + heardBtnId(t)); if (hb) { hb.click(); await sleep(80); }
  let ok = await passChoiceStep(t);
  if (!ok) return "stuck2";
  const nb = q("#" + nextBtnId(t)); if (nb) { nb.click(); await sleep(80); }
  ok = await passChoiceStep(t);
  if (!ok) return "stuck3";
  const nb2 = q("#" + nextBtnId(t)); if (nb2) { nb2.click(); await sleep(80); }
  const slotId = (t === "tc" || t === "tp") ? "#ttCheckSlot" : "#vocabCheckSlot";
  if (!q(slotId)) return "no-step4";
  /* Buoc 4 tang 1: bam nut Doc to voi transcript sai -> luu wordPron ai:0. */
  const t1b = q(t === "tc" ? "#tcT1Rec" : "#enT1Rec");
  if (!t1b) return "no-t1btn";
  w.__diagTx = ["zzzqqq"];
  t1b.click(); await sleep(150);
  return w0;
}
function weakCard(t) { return q("#" + t + "PronWeakCard"); }
function weakRows(t) { const c = weakCard(t); return c ? qa(".weak-sound", c) : []; }
/* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu theo track nay o hub bai phat am, khong con o Luyen tap G3 — mo hub + mo details #phHubWeak (EN/TC) / #trackPhHubWeak (ZH/TP) truoc khi dung the; do that /tmp/probe_pins2l.js. */
async function openHubWeak(t) {
  if (t === "zh") w.eval("openLesson({type:'zhPron'})");
  else if (t === "tp") w.eval("openLesson({type:'tpPron'})");
  else if (t === "tc") w.eval("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})");
  else w.eval("openLesson({type:'pron', step:stepById('pron1')})");
  await sleep(80);
  const id = (t === "zh" || t === "tp") ? "#trackPhHubWeak" : "#phHubWeak";
  const d2 = q(id); if (d2 && !d2.open) { d2.open = true; d2.dispatchEvent(new w.Event("toggle")); }
  await sleep(60);
  /* SUA 22/12 v313 GD3 (muc 4 khu tru): the Am yeu/chan doan nay nam trong details ngoai #phHubMore (dong mac dinh) — mo ca no thi the moi thay duoc (noClosedAncestor). */
  const d3 = q("#phHubMore"); if (d3 && !d3.open) { d3.open = true; d3.dispatchEvent(new w.Event("toggle")); }
  await sleep(60);
}
/* Doc lai sau khi doc sai (v124): bam lai nut Doc to tang 1 voi transcript
   DUNG (= chinh tu the, lay qua DOM) -> wordPron ai:100, tu bien mat khoi
   danh sach am yeu. Khong con nut "Doc lai" rieng / simulateGrade. */
async function retryGrade90(t, w0) {
  const sel = t === "tc" ? "#tcT1Rec" : "#enT1Rec";
  const rb = q(sel);
  if (!rb) return { hasBtn: false, graded: false };
  w.__diagTx = [w0];
  rb.click(); await sleep(150);
  const graded = ev("(function(){ var ks = Object.keys(state.wordPron || {}); for (var i=0;i<ks.length;i++){ var p = state.wordPron[ks[i]]; if (p && p.word === " + JSON.stringify(w0) + " && p.ai === 100) return true; } return false; })()");
  return { hasBtn: true, graded: !!graded };
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  check("C0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C1 ham v119b co mat (pronWeakData/pronWeakHTML/pronWeakWire/pronWeakGo/pronWeakStripHTML; v182: dong tom tat tren trang chu gop vao strip)", ev("typeof pronWeakData") === "function" && ev("typeof pronWeakHTML") === "function" && ev("typeof pronWeakWire") === "function" && ev("typeof pronWeakGo") === "function" && ev("typeof pronWeakStripHTML") === "function");
  check("C2 state.wordPron co san trong freshState (khong crash khi doc)", ev("!!(state.wordPron && typeof state.wordPron === 'object')"));

  // ---- A. Trang thai trong: chua co du lieu — muc hien dung, khong so gia; trang chu khong co dong tom tat ----
  {
    w.eval("openLessonFor(stepById('pron1'))");
    await sleep(60);
    /* SUA 13/12 v300 A: the Am yeu nay trong details #phHubWeak (dong mac dinh) — mo details truoc roi moi kiem thay duoc; dong 'Chưa có dữ liệu' da bo theo N7 (REPORT_B), chi con mo ta 'Chẩn đoán đọc to 12 mẫu...' + nut 'Làm chẩn đoán phát âm'. */
    /* SUA 22/12 v313 GD3 (muc 4): #phHubWeak nam trong details ngoai #phHubMore (dong mac dinh) — mo ca no thi the moi thay duoc. */
    (function () { var d2 = q("#phHubWeak"); if (d2 && !d2.open) { d2.open = true; d2.dispatchEvent(new w.Event("toggle")); } var d3 = q("#phHubMore"); if (d3 && !d3.open) { d3.open = true; d3.dispatchEvent(new w.Event("toggle")); } })();
    await sleep(60);
    const c = weakCard("en");
    check("A1 EN: khu phat am co muc 'Âm yếu của tôi' (#enPronWeakCard)", !!c && noClosedAncestor(c));
    check("A2 EN: chua co du lieu -> bao ro, man co nut lam chan doan rieng o tren (v170 V1: nut trung trong the Am yeu da an)", !!c && c.textContent.indexOf("Chẩn đoán đọc to 12 mẫu") >= 0 && !!q("#phEntryBtn"));
    const b = q("#phEntryBtn");
    if (b) { b.click(); await sleep(60); }
    check("A3 EN: bam nut chan doan tren man -> mo dung man chan doan", appTxt().includes("Mẫu 1/12") && !!q("#pdRec"));
  }
  {
    await switchTrack("zh");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am ZH (#trackPhHubWeak, mo details truoc khi dung); nut chan doan nam o the chan doan #trackPhHubDiag ke ben, khong nam trong the Am yeu (v170 V1 an nut trung) — do that /tmp/probe_pins2l.js. */
    await openHubWeak("zh");
    const c = weakCard("zh");
    check("A4 ZH: hub bai phat am co muc am yeu (#zhPronWeakCard), thay duoc", !!c && noClosedAncestor(c));
    check("A5 ZH: muc trong bao ro + KHONG con ghi chu cu 'chua luu diem buoc 4' (v123 da luu tang 1) (SUA 13/12 v300 N7: dong 'Chưa có dữ liệu' da bo — muc trong nay chi mo ta 'Chẩn đoán đọc to 12 mẫu...' + nut 'Làm chẩn đoán phát âm' o the chan doan ke ben)", !!c && c.textContent.indexOf("Chẩn đoán đọc to 12 mẫu") >= 0 && c.textContent.indexOf("chưa lưu điểm") < 0 && !!q('#trackPhHubDiag [data-pd-entry="zh"]'));
    check("A6 ZH: chi MOT muc am yeu trong ca web (khong nhan doi)", qa("#zhPronWeakCard").length === 1);
    w.eval("curLesson = null; render();"); await sleep(60);
    await openTab("roadmap");
    check("A7 ZH: tab Ban do KHONG co muc am yeu (mot muc duy nhat o hub bai phat am)", !q("#zhPronWeakCard"));
    await openTab("practice");
    check("A7b ZH: tab Luyen tap KHONG con muc am yeu (F3 doi sang hub)", !q("#zhPronWeakCard"));
  }
  {
    await switchTrack("tc");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TC nay o hub bai phat am TC (#phHubWeak). */
    await openHubWeak("tc");
    const c = weakCard("tc");
    check("A8 TC: hub bai phat am co muc am yeu (#tcPronWeakCard), thay duoc", !!c && noClosedAncestor(c));
    check("A9 TC: muc trong bao ro 'Chẩn đoán đọc to 20 mẫu' (SUA 13/12 v300 N7: dong 'Chưa có dữ liệu' da bo — muc trong chi mo ta + nut 'Làm chẩn đoán phát âm')", !!c && c.textContent.indexOf("Chẩn đoán đọc to 20 mẫu") >= 0);
  }
  {
    await switchTrack("tp");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TP nay o hub bai phat am TP (#trackPhHubWeak); nut chan doan nam o the chan doan #trackPhHubDiag ke ben — do that /tmp/probe_pins2l.js. */
    await openHubWeak("tp");
    const c = weakCard("tp");
    check("A10 TP: hub bai phat am co muc am yeu (#tpPronWeakCard), thay duoc", !!c && noClosedAncestor(c));
    check("A11 TP: muc trong bao ro + KHONG con ghi chu cu 'chua luu diem buoc 4' (v123 da luu tang 1) (SUA 13/12 v300 N7: dong 'Chưa có dữ liệu' da bo — muc trong chi mo ta 'Chẩn đoán đọc to 25 mẫu...' + nut 'Làm chẩn đoán phát âm' o the chan doan ke ben)", !!c && c.textContent.indexOf("Chẩn đoán đọc to 25 mẫu") >= 0 && c.textContent.indexOf("chưa lưu điểm") < 0 && !!q('#trackPhHubDiag [data-pd-entry="tp"]'));
  }
  {
    w.eval("curLesson = null; go('home');");
    await sleep(80);
    check("A12 Trang chu: chua co du lieu -> KHONG hien dong tom tat am yeu (khong so gia; v182: nut strip #homeWeakLink)", !q("#homeWeakLink"));
  }

  // ---- C. Luu diem buoc 4 that (duong the tu that + tang 1 doc sai) + tu lam sach khi doc dung ----
  async function step4Cycle(t, wordCheck) {
    const w0 = await gotoStep4(t);
    if (!w0 || w0 === "stuck2" || w0 === "stuck3" || w0 === "no-step4" || w0 === "no-t1btn") return { err: w0 };
    /* v124: tang 1 doc sai luu wordPron {ai:0, sym, word, date} — sym lay tu
       code (EN/TC: firstSymFromIpa(c.ipa)); khong con ai=60 qua simulateGrade. */
    const got = ev("(function(){ var ks = Object.keys(state.wordPron || {}); for (var i=0;i<ks.length;i++){ var p = state.wordPron[ks[i]]; if (p && p.word === " + JSON.stringify(w0) + " && p.ai === 0) return {key: ks[i], sym: p.sym || '', ai: p.ai}; } return null; })()");
    if (!got) return { err: "no-wordPron", w0: w0 };
    return { w0: w0, sym: got.sym, key: got.key };
  }
  {
    const c = await step4Cycle("en");
    check("C3 EN: doc sai SR luu wordPron {ai:0,sym:\"\"} khong suy am sai (SUA 11/12 v294)", !c.err && c.sym === "", "err=" + (c.err || "") + " w0=" + (c.w0 || "") + " sym=" + (c.sym || ""));
    if (!c.err) {
      const agg = ev("pronWeakData('en')");
      check("C4 EN: SR sai khong tao am yeu gia (sym rong)", agg && agg.sounds.length === 0, "sounds=" + (agg ? agg.sounds.length : "null"));
      // Doc lai ngay tren the cu: bam lai nut Doc to tang 1 voi tu dung.
      const rg = await retryGrade90("en", c.w0);
      check("C5 (v124) EN: sau doc sai, bam lai nut 'Đọc to' (tầng 1) de doc lai that", rg.hasBtn);
      check("C6 EN: doc lai dung duoc ghi nhan (wordPron ai=100)", rg.graded);
      w.eval("openLessonFor(stepById('pron1'))");
      await sleep(60);
      /* SUA 13/12 v300 A: the Am yeu trong details #phHubWeak (dong) — mo details truoc roi moi kiem; dong 'Chưa có dữ liệu' da bo theo N7. */
      (function () { var d2 = q("#phHubWeak"); if (d2 && !d2.open) { d2.open = true; d2.dispatchEvent(new w.Event("toggle")); } })();
      await sleep(60);
      check("C7 EN: doc lai dung -> am/tu tu bien mat, muc lai trong (tu lam sach)", weakRows("en").length === 0 && !!weakCard("en") && weakCard("en").textContent.indexOf("Chẩn đoán đọc to 12 mẫu") >= 0, "rows=" + weakRows("en").length);
    }
  }
  {
    const c = await step4Cycle("tc");
    check("C8 TC: doc sai SR luu wordPron {ai:0,sym:\"\"} (khoa tc:)", !c.err && c.sym === "" && c.key.indexOf("tc:") === 0, "err=" + (c.err || "") + " w0=" + (c.w0 || "") + " sym=" + (c.sym || "") + " key=" + (c.key || ""));
    if (!c.err) {
      const agg = ev("pronWeakData('tc')");
      check("C9 TC: SR sai khong tao am yeu gia", agg && agg.sounds.length === 0, "sounds=" + (agg ? agg.sounds.length : "null"));
      const rg = await retryGrade90("tc", c.w0);
      check("C10 TC: doc lai dung duoc ghi nhan (bam lai 'Đọc to' tang 1, wordPron ai=100)", rg.hasBtn && rg.graded, "hasBtn=" + rg.hasBtn + " graded=" + rg.graded);
      await switchTrack("tc");
      /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TC nay o hub bai phat am TC. */
      await openHubWeak("tc");
      check("C11 TC: doc lai dung -> am/tu tu bien mat khoi muc", weakRows("tc").length === 0, "rows=" + weakRows("tc").length);
    }
  }

  // ---- B. Du lieu tu chan doan that (chay tron 12 mau nhu probe v119) ----
  {
    const r = await runDiag("en", ["think", "this", "she", "measure", "sheep", "ship", "hello", "hello", "hello", "hello", "hello", "hello"]);
    check("B1 EN: chay tron 12 mau chan doan", r === "ok", "r=" + r);
    /* runDiag khong doi state.track — chuyen track ve EN de dong tom tat trang chu doc dung track. */
    await switchTrack("en");
    w.eval("openLessonFor(stepById('pron1'))");
    await sleep(60);
    const rows = weakRows("en");
    check("B2 EN: muc am yeu gom du 6 am score 0 tu chan doan (danh sach ca nhan day du, khong cat 5 nhu man ket qua)", rows.length === 6, "rows=" + rows.length);
    check("B3 EN: tu sai that hien dung ten (cats, dogs)", !!weakCard("en") && weakCard("en").textContent.indexOf("cats") >= 0 && weakCard("en").textContent.indexOf("dogs") >= 0);
    check("B4 EN: moi am co nut 'Học ngay âm này'", qa("#enPronWeakCard [data-pd-weak-learn]").length === 6, "dem=" + qa("#enPronWeakCard [data-pd-weak-learn]").length);
    w.eval("if (!state.phDone) state.phDone = {}; ['m','n','p','b','f'].forEach(function(s){ state.phDone[s] = true; }); saveState();");
    const lb = q('#enPronWeakCard [data-pd-weak-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B5 EN: bam 'Học ngay' am /s/ (cats) -> vao bai phat am /s/", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "s", "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
    w.eval("curLesson = null; go('home');");
    await sleep(80);
    const hl = q("#homeWeakLink"); /* v182: dong tom tat am yeu gop vao nut trong stat-strip */
    check("B6 Trang chu EN: co dong tom tat am yeu (/s/ + 6 tu con sai)", !!hl && hl.textContent.indexOf("/s/") >= 0 && hl.textContent.indexOf("6 từ còn sai") >= 0, hl ? norm(hl.textContent) : "khong co");
    if (hl) { const lk = q("#homeWeakLink"); if (lk) { lk.click(); await sleep(80); } }
    check("B7 Trang chu EN: bam dong tom tat -> vao khu phat am EN", ev("curLesson && curLesson.type") === "pron", "type=" + ev("curLesson && curLesson.type"));
  }
  {
    const r = await runDiag("zh", ["妈", "麻", "马", "骂", "吗", "hello", "hello", "hello", "hello", "hello", "hello", "hello"]);
    check("B8 ZH: chay tron 12 mau chan doan", r === "ok", "r=" + r);
    await switchTrack("zh");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am ZH. */
    await openHubWeak("zh");
    const rows = weakRows("zh");
    check("B9 ZH: muc am yeu gom du 7 am score 0 tu chan doan (danh sach day du)", rows.length === 7, "rows=" + rows.length);
    check("B10 ZH: muc ghi ro tu con sai lay tu chan doan + diem doc lai buoc 4 (v123, khong con ghi chu cu)", !!weakCard("zh") && weakCard("zh").textContent.indexOf("Từ còn sai lấy từ chẩn đoán phát âm và điểm đọc lại thẻ từ (bước 4)") >= 0 && weakCard("zh").textContent.indexOf("chưa lưu điểm") < 0);
    // Chan doan lai chi sai thanh 1 -> danh sach tu cap nhat chi con 1 am.
    const r2 = await runDiag("zh", ["hello", "麻", "马", "骂", "吗", "知", "吃", "师", "绿", "人", "你好", "不会"]);
    check("B11 ZH: chan doan lai chi sai thanh 1", r2 === "ok", "r=" + r2);
    await switchTrack("zh");
    /* SUA 14/12 v300 vong 2 (funcsep F3): nhu tren — the Am yeu ZH o hub bai phat am ZH. */
    await openHubWeak("zh");
    check("B12 ZH: danh sach tu cap nhat theo lan chan doan moi (chi con 1 am)", weakRows("zh").length === 1, "rows=" + weakRows("zh").length);
    ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 1';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 1' de Hoc ngay mo dung bai am */
    const lb = q('#zhPronWeakCard [data-pd-weak-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B13 ZH: bam 'Học ngay' thanh 1 -> mo bai am 'thanh 1' (ban do Pinyin, v123)", ev("curLesson && curLesson.type") === "zhPron" && ev("curLesson && curLesson.sound") === "thanh 1" && appTxt().includes("Âm thanh 1"), "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
  }
  {
    const r = await runDiag("tc", ["thorough", "though", "schedule", "decision", "leave", "ticket", "hello", "hello", "hello", "hello", "hello", "hello", "channel", "available", "report", "welcome", "service", "place", "focus", "client"]); /* SUA 29/11 v266 W4: +8 mau moi, doc dung -> khong them am yeu (mau v168) */
    check("B14 TC: chay tron 20 mau chan doan (SUA 29/11 v266 W4: TC 12->20)", r === "ok", "r=" + r);
    await switchTrack("tc");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TC nay o hub bai phat am TC. */
    await openHubWeak("tc");
    const rows = weakRows("tc");
    check("B15 TC: muc am yeu gom du 6 am score 0 tu chan doan (o hub bai phat am)", rows.length === 6, "rows=" + rows.length);
    w.eval("if (!state.phDone) state.phDone = {}; ['m','n','p','b','f'].forEach(function(s){ state.phDone[s] = true; }); saveState();");
    const lb = q('#tcPronWeakCard [data-pd-weak-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B16 TC: bam 'Học ngay' am /s/ -> vao bai phat am /s/ (cung he am EN)", ev("curLesson && curLesson.type") === "pron" && ev("curLesson && curLesson.sound") === "s", "type=" + ev("curLesson && curLesson.type"));
  }
  {
    const r = await runDiag("tp", ["가", "까", "카", "다", "따", "타", "hello", "hello", "hello", "hello", "hello", "hello", "달", "밤", "방", "자", "짜", "차", "사", "싸", "회", "의사", "와", "학교", "국어"]);
    check("B17 TP: chay tron 25 mau chan doan", r === "ok", "r=" + r);
    await switchTrack("tp");
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TP nay o hub bai phat am TP. */
    await openHubWeak("tp");
    const rows = weakRows("tp");
    check("B18 TP: muc am yeu gom du 6 am score 0 tu chan doan (o hub bai phat am)", rows.length === 6, "rows=" + rows.length);
    check("B19 TP: muc ghi ro tu con sai lay tu chan doan + diem doc lai buoc 4 (v123, khong con ghi chu cu)", !!weakCard("tp") && weakCard("tp").textContent.indexOf("Từ còn sai lấy từ chẩn đoán phát âm và điểm đọc lại thẻ từ (bước 4)") >= 0 && weakCard("tp").textContent.indexOf("chưa lưu điểm") < 0);
    ev("tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='ㅂ';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'ㅂ' de Hoc ngay mo dung bai am */
    const lb = q('#tpPronWeakCard [data-pd-weak-learn="0"]');
    if (lb) { lb.click(); await sleep(60); }
    check("B20 TP: bam 'Học ngay' am ㅂ -> mo bai am ㅂ (ban do Hangul, v123)", ev("curLesson && curLesson.type") === "tpPron" && ev("curLesson && curLesson.sound") === "ㅂ" && appTxt().includes("Âm ㅂ"), "type=" + ev("curLesson && curLesson.type") + " sound=" + ev("curLesson && curLesson.sound"));
    w.eval("if (!state.tpDone) state.tpDone = {}; state.tpDone.h0 = true; state.tpDone.h1 = true; saveState();");
    await switchTrack("tp");
    /* SUA 14/12 v300 vong 2 (funcsep F3): nhu tren — the Am yeu TP o hub bai phat am TP. */
    await openHubWeak("tp");
    const lb2 = q('#tpPronWeakCard [data-pd-weak-learn="0"]');
    if (lb2) { lb2.click(); await sleep(80); }
    check("B21 TP: sau khi xong h0+h1, bam lai 'Học ngay' -> van vao bai am ㅂ (khong phu thuoc khoa Hangul)", ev("curLesson && curLesson.type") === "tpPron" && ev("curLesson && curLesson.sound") === "ㅂ", "type=" + ev("curLesson && curLesson.type"));
  }

  console.log("V119B_SUMMARY passes=" + passes + " fails=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_CRASH " + (e && e.stack || e)); process.exit(1); });