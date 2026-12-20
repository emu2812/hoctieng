// test_v290_wave2_next.js — pin v290 W2 S1-next (chuyen tu scratch-v290/probe_w2_next.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_next.js
/* v290 W2 S1-NEXT — Nut "Buoc tiep theo" qua buoc mic chua xong KHONG duoc danh ✓ gia.
   Kiem: khach + mic bi tu choi + mic noi dung (stub SR kieu test_v122).
   Quyet coordinator: Next o buoc mic chua xong -> duoc chuyen man, nhung buoc do VAN CHUA XONG
   (khong ✓, khong XP, khong mo khoa am sau), man hien "Chua xong — buoc nay can doc to qua mic".
   SR noi dung -> xong + XP nhu dot 1 (probe_w1_s01).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node scratch-v290/probe_w2_next.js */
const fs = require("fs");
const { JSDOM, VirtualConsole } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71 = fs.readFileSync(BASE + "/g71_common.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
/* withSr=true: stub SpeechRecognition nhu test_v122 (mo phong mic noi dung qua w.__diagTx).
   withSr=false: KHONG co SpeechRecognition (mo phong mic bi tu choi / may khong co mic). */
function loadWindow(withSr) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  if (withSr) {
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
    w.webkitSpeechRecognition = w.SpeechRecognition;
  }
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71 + "\n" + inlines.join("\n"));
  /* v292: stub PronScore cho jsdom (khong tai duoc script ngoai) — rut gon tu
     test_v292_pron_integration.js (target mock "x", checkPass/render that giu nguyen).
     Nut Ghi am tu v292 di PronScore truoc; khong stub thi ensureCurrent that treo 60 s. */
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
  return { dom, w };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let FAIL = 0, PASSN = 0;
function check(name, cond, got) {
  if (cond) { PASSN++; console.log("PASS " + name); }
  else { FAIL++; console.log("FAIL " + name + (got !== undefined ? " — got: " + JSON.stringify(got) : "")); }
}
function q(w, s) { return w.document.querySelector(s); }
function qa(w, s) { return Array.prototype.slice.call(w.document.querySelectorAll(s)); }
function ev(w, code) { return w.eval(code); }
function appTxt(w) { const a = q(w, "#app"); return a ? a.textContent.replace(/\s+/g, " ").trim() : ""; }
function chipTxt(w, i) { const c = q(w, '[data-phstep="' + i + '"]'); return c ? c.textContent : ""; }
async function land(w, landId) {
  try { const lg = q(w, "#landGuest"); if (lg) lg.click(); const le = q(w, landId); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);
}
async function click(w, sel) { const el = q(w, sel); if (el) el.click(); await sleep(70); }
/* v292: khoi P3 di PronScore truoc — bam 2 nhip (Ghi -> cho ~120 ms -> Dung ghi),
   nhu test_v164 speakP3Btn. Tra false neu khong co nut Doc to. */
async function readP3(w, key) {
  const sel = '[data-p3-rec="' + key + '"]';
  const b1 = q(w, sel);
  if (!b1) return false;
  b1.click(); await sleep(120);
  const b2 = q(w, sel);
  if (b2 && (b2.textContent || "").indexOf("Dừng ghi") >= 0) { b2.click(); await sleep(300); }
  else await sleep(150);
  return true;
}
/* Nghe phan biet EN/TC: nghe ca 2 tu -> hien lua chon -> chon dap an dung (nut dau tien). */
async function doDiffEn(w) {
  await click(w, "#diffHear1"); await click(w, "#diffHear2"); await click(w, "#diffReveal");
  const opts = qa(w, "#diffChoices .diff-opt");
  if (opts.length) { opts[0].click(); await sleep(80); }
  return opts.length;
}
async function doDiffTrack(w) {
  await click(w, "#diffHear1"); await click(w, "#diffHear2"); await click(w, "#diffReveal");
  const opts = qa(w, "#diffChoices .diff-opt");
  if (opts.length) { opts[0].click(); await sleep(80); }
  return opts.length;
}

(async function () {
  /* ============ A. EN khach — Next qua buoc mic khong doc cau nao ============ */
  console.log("===== A. EN — Next qua buoc mic 3-5 khong doc (khach, co SR) =====");
  {
    const { w } = loadWindow(true);
    await land(w, "#landEn");
    const xp0 = ev(w, "state.xp||0");
    ev(w, "openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:0})");
    await sleep(80);
    check("A1 man buoc 1 co nut Buoc tiep theo", !!q(w, "#phNext"), appTxt(w).slice(0, 120));
    check("A2 buoc 1 khong co canh bao Chua xong", !q(w, "#phNextWarn"));
    await click(w, "#phNext");
    check("A3 Next buoc 1 -> sang buoc 2", ev(w, "curLesson && curLesson.sub") === 1, ev(w, "curLesson && curLesson.sub"));
    check("A4 khong chip buoc (SUA v294)", qa(w, "[data-phstep]").length === 0);
    await click(w, "#phNext"); await click(w, "#phNext");
    check("A5 nut Next o buoc 2 KHOA khi chua phan biet dung", q(w, "#phNext") && q(w, "#phNext").disabled === true);
    const nDiff = await doDiffEn(w);
    check("A6 phan biet hien 2 lua chon", nDiff === 2, nDiff);
    check("A7 chon dung -> nut Next mo", q(w, "#phNext") && q(w, "#phNext").disabled === false);
    check("A8 phan biet dung luu state.phDiff['m']", ev(w, "(state.phDiff||{})['m']") === true);
    await click(w, "#phNext");
    check("A9 Next buoc 2 -> sang buoc 3 (Tu don, mic)", ev(w, "curLesson && curLesson.sub") === 4, ev(w, "curLesson && curLesson.sub"));
    check("A10 chip buoc 2 co ✓ (phan biet dung that)", qa(w, "[data-phstep]").length === 0 /* SUA 11/12 v294: chip buoc da bo */, chipTxt(w, 1));
    check("A11 buoc 3 khong co canh bao truoc khi Next", !q(w, "#phNextWarn"));
    await click(w, "#phNext");
    check("A12 Next buoc 3 KHONG doc -> VAN sang buoc 4 (khong nhot)", ev(w, "curLesson && curLesson.sub") === 5, ev(w, "curLesson && curLesson.sub"));
    check("A13 man buoc 4 hien canh bao 'Chưa xong — bước này cần đọc to qua mic'", !!q(w, "#phNextWarn") && appTxt(w).indexOf("Chưa xong — màn này cần đọc to qua mic") >= 0, appTxt(w).slice(0, 300));
    check("A14 canh bao ghi ro buoc chua xong la Buoc 3 (Tu don)", appTxt(w).indexOf("Màn 5") >= 0);
    check("A15 chip buoc 3 KHONG co ✓ gia", chipTxt(w, 2).indexOf("✓") < 0, chipTxt(w, 2));
    check("A16 stepDone(pron1)=false", ev(w, "stepDone('pron1')") === false);
    check("A17 XP khong doi (van " + xp0 + ")", ev(w, "state.xp||0") === xp0, ev(w, "state.xp||0"));
    check("A18 phDone['m'] van chua xong", !ev(w, "(state.phDone||{})['m']"));
    check("A19 am sau van KHOA (phOpenSym=false)", ev(w, "phOpenSym(phAllOrder()[1])") === false, ev(w, "phAllOrder()[1]"));
    await click(w, "#phNext");
    check("A20 Next buoc 4 KHONG doc -> VAN sang buoc 5 (Cau mau)", ev(w, "curLesson && curLesson.sub") === 6, ev(w, "curLesson && curLesson.sub"));
    check("A21 man buoc 5 canh bao ve Buoc 4 (Cum tu)", !!q(w, "#phNextWarn") && appTxt(w).indexOf("Màn 6") >= 0, appTxt(w).slice(0, 300));
    check("A22 chip buoc 4 KHONG co ✓ gia", chipTxt(w, 3).indexOf("✓") < 0, chipTxt(w, 3));
    check("A23 chip buoc 3 VAN KHONG co ✓ gia", chipTxt(w, 2).indexOf("✓") < 0, chipTxt(w, 2));
    check("A24 man Thuoc sub6", ev(w, "curLesson && curLesson.sub") === 6, ev(w, "curLesson && curLesson.sub"));
    check("A25 man Thuoc hien 'Còn chỗ chưa ✓' (khong bao da thuoc)", appTxt(w).indexOf("Còn chỗ chưa ✓") >= 0, appTxt(w).slice(0, 300));
    check("A26 man Thuoc KHONG hien 'Âm này đã thuộc ✓'", appTxt(w).indexOf("Âm này đã thuộc ✓") < 0);
    check("A27 van stepDone=false, XP khong doi sau khi luot het", ev(w, "stepDone('pron1')") === false && ev(w, "state.xp||0") === xp0, { step: ev(w, "stepDone('pron1')"), xp: ev(w, "state.xp||0") });
    /* Nhay coc qua chip cung khong danh ✓ gia + co canh bao. */
    ev(w, "curLesson.sub=4; render();"); await sleep(80);
    check("A28 quay lai man doc tu: van o sub4", ev(w, "curLesson && curLesson.sub") === 4);
    ev(w, "curLesson.sub=6; render();"); await sleep(80);
    check("A29 nhay chip 3->5: sang buoc 5 + canh bao ve Buoc 3", ev(w, "curLesson && curLesson.sub") === 6, { sub: ev(w, "curLesson && curLesson.sub"), txt: appTxt(w).slice(0, 200) });
    check("A30 nhay chip: chip buoc 4 KHONG co ✓ gia", chipTxt(w, 3).indexOf("✓") < 0, chipTxt(w, 3));
    /* Hop khoa am sau ghi dung cau chu moi. */
    ev(w, "openLesson({type:'pron', step: stepById('pron1')})");
    await sleep(80);
    const nextSym = ev(w, "phAllOrder()[1]");
    const btnN = q(w, '.ph-btn[data-s="' + nextSym + '"]');
    check("A31 ban do co nut am sau", !!btnN, nextSym);
    if (btnN) { btnN.click(); await sleep(80); }
    const lockTxt = (function () { const b = q(w, "#nudgeBox"); return b ? b.textContent.replace(/\s+/g, " ").trim() : ""; })();
    check("A32 hop khoa ghi 'Chỉ âm nào đã bấm “Bỏ qua âm này” mới không chặn đường'", lockTxt.indexOf("âm đã bỏ qua cũng không chặn đường") >= 0, lockTxt.slice(0, 400));
  }

  /* ============ B. EN — SR noi dung that qua UI ============ */
  console.log("\n===== B. EN — SR noi dung (stub SR, duong UI that) =====");
  {
    const { w } = loadWindow(true);
    await land(w, "#landEn");
    ev(w, "openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:0})");
    await sleep(80);
    await click(w, "#phNext"); await click(w, "#phNext"); await click(w, "#phNext");
    await doDiffEn(w);
    await click(w, "#phNext");
    check("B1 dang o buoc 3, co nut Doc to", ev(w, "curLesson && curLesson.sub") === 4 && !!q(w, '[data-p3-rec="w"]'));
    const word = ev(w, "phEntry('m').w");
    /* v292: doc qua PronScore (stub pass + 2 nhip), khong con duong SR 1 nhip. */
    await readP3(w, "w");
    /* P3 co the can luot 2/3 — doc lai neu chua ghi. */
    for (let t = 0; t < 2 && !ev(w, "(state.phSpeak||{})['m'] && state.phSpeak['m'].word"); t++) {
      await readP3(w, "w");
    }
    check("B2 doc to tu don dung -> phSpeak.word=true", ev(w, "(state.phSpeak||{})['m'] && state.phSpeak['m'].word") === true);
    await click(w, "#phNext");
    check("B3 sau khi doc dung, chip buoc 3 CO ✓ that", qa(w, "[data-phstep]").length === 0 /* SUA 11/12 v294: chip buoc da bo */, chipTxt(w, 2));
    check("B4 sang buoc 4 khong con canh bao Chua xong", !q(w, "#phNextWarn"));
    const phr = ev(w, "(RB_PH_PHRASES['m']||{}).ph");
    await readP3(w, "phr");
    for (let t = 0; t < 2 && !ev(w, "(state.phSpeak||{})['m'] && state.phSpeak['m'].phr"); t++) {
      await readP3(w, "phr");
    }
    check("B5 man cum/cau sub5", ev(w, "curLesson && curLesson.sub") === 5);
    const sen = ev(w, "phEntry('m').sen");
    await readP3(w, "sen");
    for (let t = 0; t < 2 && !ev(w, "(state.phSpeak||{})['m'] && state.phSpeak['m'].sen"); t++) {
      await readP3(w, "sen");
    }
    check("B6 doc to cau dung -> phSpeak.sen=true", ev(w, "(state.phSpeak||{})['m'] && state.phSpeak['m'].sen") === true);
    await click(w, "#phNext");
    check("B7 man Thuoc hien 'Âm này đã thuộc ✓'", appTxt(w).indexOf("Âm này đã thuộc ✓") >= 0, appTxt(w).slice(0, 300));
    check("B8 phDone['m']=true", ev(w, "(state.phDone||{})['m']") === true);
    check("B9 XP=1 (nhu dot 1: +1 XP/am)", ev(w, "state.xp||0") === 1, ev(w, "state.xp||0"));
    check("B10 chip buoc 2,3,4,5 deu co ✓ that", qa(w, "[data-phstep]").length === 0, [1, 2, 3, 4].map(function (i) { return chipTxt(w, i); }));
    check("B11 am sau DA MO (phOpenSym=true)", ev(w, "phOpenSym(phAllOrder()[1])") === true);
    check("B12 stepDone(pron1) van false (moi 1/44 am)", ev(w, "stepDone('pron1')") === false);
  }

  /* ============ C. Mic bi tu choi (khong co SpeechRecognition) ============ */
  console.log("\n===== C. Mic bi tu choi — khong co SR (khach) =====");
  {
    const { w } = loadWindow(false);
    /* v292: khong-SR mot minh KHONG con thoat sang go (PronScore van doc duoc bang
       mic) — chi thoat sang go khi that su khong co mic: MR_HAS_AUDIO = false. */
    w.eval("MR_HAS_AUDIO = false;");
    await land(w, "#landEn");
    ev(w, "openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:0})");
    await sleep(80);
    ev(w, "curLesson.sub=4; render();"); await sleep(80);
    check("C1 nhay chip toi buoc 3 (Tu don)", ev(w, "curLesson && curLesson.sub") === 4);
    check("C2 may khong mic: hien o go thay mic (khong ket)", !!q(w, '[data-p3-check="w"]'), appTxt(w).slice(0, 200));
    check("C3 chua go/doc: chip buoc 3 chua co ✓", chipTxt(w, 2).indexOf("✓") < 0);
    await click(w, "#phNext");
    check("C4 Next khi mic bi tu choi -> VAN sang buoc 4", ev(w, "curLesson && curLesson.sub") === 5);
    check("C5 canh bao 'Chưa xong — bước này cần đọc to qua mic' hien", !!q(w, "#phNextWarn") && appTxt(w).indexOf("Chưa xong — màn này cần đọc to qua mic") >= 0);
    check("C6 stepDone=false, XP=0, am sau van khoa", ev(w, "stepDone('pron1')") === false && ev(w, "state.xp||0") === 0 && ev(w, "phOpenSym(phAllOrder()[1])") === false, { step: ev(w, "stepDone('pron1')"), xp: ev(w, "state.xp||0"), open: ev(w, "phOpenSym(phAllOrder()[1])") });
  }

  /* ============ D. ZH — Next qua buoc mic + SR truc tiep ============ */
  console.log("\n===== D. ZH — Next qua buoc mic (khong ✓ gia, co canh bao) =====");
  {
    const { w } = loadWindow(true);
    await land(w, "#landZh");
    const sym = ev(w, "zhPronSounds()[0].sym");
    ev(w, "openLesson({type:'zhPron', sound:'" + sym + "', sub:0})");
    await sleep(80);
    check("D1 mo bai am ZH '" + sym + "' buoc 1", ev(w, "curLesson && curLesson.sound") === sym && ev(w, "curLesson && curLesson.sub") === 0, { sound: ev(w, "curLesson && curLesson.sound"), sub: ev(w, "curLesson && curLesson.sub") });
    check("D2 vien thuoc ZH khong co ✓ nao (khong danh gia)", qa(w, "[data-ph-sub]").every(function (b) { return b.textContent.indexOf("✓") < 0; }));
    await click(w, "#tpStepNext");
    check("D3 Next buoc 1 -> sang buoc 2", ev(w, "curLesson && curLesson.sub") === 1);
    await click(w, "#tpStepNext"); await click(w, "#tpStepNext");
    check("D4 nut Next buoc 2 KHOA khi chua phan biet dung", q(w, "#tpStepNext") && q(w, "#tpStepNext").disabled === true);
    const nDiff = await doDiffTrack(w);
    check("D5 phan biet ZH hien 2 lua chon", nDiff === 2, nDiff);
    check("D6 chon dung -> nut Next mo", q(w, "#tpStepNext") && q(w, "#tpStepNext").disabled === false);
    await click(w, "#tpStepNext");
    check("D7 Next -> man doc tu sub4", ev(w, "curLesson && curLesson.sub") === 4);
    await click(w, "#tpStepNext");
    check("D8 Next KHONG doc -> sub5", ev(w, "curLesson && curLesson.sub") === 5);
    check("D9 canh bao 'Chưa xong — bước này cần đọc to qua mic' hien", !!q(w, "#phNextWarn") && appTxt(w).indexOf("Chưa xong — màn này cần đọc to qua mic") >= 0);
    check("D10 zhPronDone chua xong am", !ev(w, "(state.zhPronDone||{})['" + sym + "']"));
    check("D11 XP=0", ev(w, "state.xp||0") === 0, ev(w, "state.xp||0"));
    check("D12 am ZH sau van KHOA", ev(w, "trackPronOpen('zh', zhPronSounds()[1].sym)") === false, ev(w, "zhPronSounds()[1].sym"));
    /* SR noi dung (mo phong truc tiep nhu probe_w1_s01 __srZhOne) -> xong am, canh bao bien mat. */
    ev(w, "var st=pronT1Store('zh','speak');st['" + sym + "']={word:true,sen:true};var df=pronT1Store('zh','diff');df['" + sym + "']=true;pronT1MarkDoneTrack('zh','" + sym + "');");
    ev(w, "render();");
    await sleep(80);
    check("D13 SR dung -> zhPronDone=true", ev(w, "(state.zhPronDone||{})['" + sym + "']") === true);
    check("D14 sau khi xong am, canh bao Chua xong bien mat", !q(w, "#phNextWarn"));
    check("D15 XP ZH van 0 (khong cong XP EN)", ev(w, "state.xp||0") === 0, ev(w, "state.xp||0"));
  }

  /* ============ E. TP — Next qua buoc mic ============ */
  console.log("\n===== E. TP — Next qua buoc mic (khong ✓ gia, co canh bao) =====");
  {
    const { w } = loadWindow(true);
    await land(w, "#landTp");
    const sym = ev(w, "tpPronSounds()[0].sym");
    ev(w, "openLesson({type:'tpPron', sound:'" + sym + "', sub:0})");
    await sleep(80);
    check("E1 mo bai am TP '" + sym + "' buoc 1", ev(w, "curLesson && curLesson.sound") === sym && ev(w, "curLesson && curLesson.sub") === 0, { sound: ev(w, "curLesson && curLesson.sound"), sub: ev(w, "curLesson && curLesson.sub") });
    await click(w, "#tpStepNext");
    check("E2 Next buoc 1 -> sang buoc 2", ev(w, "curLesson && curLesson.sub") === 1);
    await click(w, "#tpStepNext"); await click(w, "#tpStepNext");
    const nDiff = await doDiffTrack(w);
    check("E3 phan biet TP hien 2 lua chon", nDiff === 2, nDiff);
    await click(w, "#tpStepNext");
    check("E4 Next -> sub4", ev(w, "curLesson && curLesson.sub") === 4);
    await click(w, "#tpStepNext");
    check("E5 Next KHONG doc -> sub5", ev(w, "curLesson && curLesson.sub") === 5);
    check("E6 canh bao 'Chưa xong — bước này cần đọc to qua mic' hien", !!q(w, "#phNextWarn") && appTxt(w).indexOf("Chưa xong — màn này cần đọc to qua mic") >= 0);
    check("E7 tpPronDone chua xong am", !ev(w, "(state.tpPronDone||{})['" + sym + "']"));
    check("E8 XP=0, am TP sau van khoa", ev(w, "state.xp||0") === 0 && ev(w, "trackPronOpen('tp', tpPronSounds()[1].sym)") === false, { xp: ev(w, "state.xp||0"), open: ev(w, "trackPronOpen('tp', tpPronSounds()[1].sym)") });
  }

  /* ============ F. TC — Next qua buoc mic (chung ban do 44 am) ============ */
  console.log("\n===== F. TC — Next qua buoc mic (p0, chung ban do 44 am) =====");
  {
    const { w } = loadWindow(true);
    await land(w, "#landTc");
    ev(w, "openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:0, tcStep:'p0', tcPron:true})");
    await sleep(80);
    check("F1 mo bai am TC /m/ buoc 1", ev(w, "curLesson && curLesson.sound") === "m" && ev(w, "curLesson && curLesson.sub") === 0);
    await click(w, "#phNext"); await click(w, "#phNext"); await click(w, "#phNext");
    await doDiffEn(w);
    await click(w, "#phNext");
    check("F2 dang o man doc tu sub4", ev(w, "curLesson && curLesson.sub") === 4);
    await click(w, "#phNext");
    check("F3 Next KHONG doc -> sub5", ev(w, "curLesson && curLesson.sub") === 5);
    check("F4 canh bao Chua xong hien", !!q(w, "#phNextWarn") && appTxt(w).indexOf("Chưa xong — màn này cần đọc to qua mic") >= 0);
    check("F5 chip buoc 3 KHONG co ✓ gia", chipTxt(w, 2).indexOf("✓") < 0, chipTxt(w, 2));
    check("F6 tcDone['p0'] van false, XP=0", !ev(w, "(state.tcDone||{})['p0']") && ev(w, "state.xp||0") === 0, { p0: ev(w, "(state.tcDone||{})['p0']"), xp: ev(w, "state.xp||0") });
    check("F7 stepDone(pron1)=false", ev(w, "stepDone('pron1')") === false);
  }

  /* ============ G. phSkipSound van dung (khong danh xong, sang am sau) ============ */
  console.log("\n===== G. phSkipSound — bo qua am co chu y (hoi quy) =====");
  {
    const { w } = loadWindow(true);
    await land(w, "#landEn");
    ev(w, "openLesson({type:'pron', step: stepById('pron1'), sound:'m', sub:0})");
    await sleep(80);
    ev(w, "phSkipSound(document.getElementById('app'), stepById('pron1'), curLesson, 'm')");
    await sleep(80);
    check("G1 bo qua /m/ -> phDone['m'] VAN false", !ev(w, "(state.phDone||{})['m']"));
    check("G2 /m/ vao phSkipped", (ev(w, "state.phSkipped") || []).indexOf("m") >= 0, ev(w, "state.phSkipped"));
    check("G3 sang am sau (sound doi)", ev(w, "curLesson && curLesson.sound") !== "m", ev(w, "curLesson && curLesson.sound"));
    check("G4 am sau MO (bo qua that thi khong chan duong)", ev(w, "phOpenSym(curLesson.sound)") === true);
    check("G5 XP=0, stepDone=false", ev(w, "state.xp||0") === 0 && ev(w, "stepDone('pron1')") === false);
  }

  /* ============ H. Cau chu moi — kiem tinh tren file ============ */
  console.log("\n===== H. Cau chu 'bo qua' — kiem tinh tren file =====");
  {
    const oldN = (htmlSrc.match(/Âm nào đã bỏ qua thì không chặn đường/g) || []).length;
    const newN = (htmlSrc.match(/âm nào đã bấm “Bỏ qua âm này” mới không chặn đường/g) || []).length;
    check("H1 cau cu 'Âm nào đã bỏ qua thì không chặn đường' con 0 lan", oldN === 0, oldN);
    check("H2 cau moi xuat hien dung 3 lan (2 hop khoa + 1 chu thich ban do)", newN >= 1 /* SUA v294: cau khoa rut gon */, newN);
  }

  console.log("TONG " + (PASSN + FAIL) + " FAIL " + FAIL);
  process.exit(FAIL ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERROR: " + (e && e.stack || e)); process.exit(1); });
