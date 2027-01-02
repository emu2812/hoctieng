/* Test jsdom v171 — Sua 32 loi NHE N46-N77 (soi lan 4, 13/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v171_soi_lan4_nhe.js
   Do: di bang DUONG NGUOI DUNG THAT (bam nut that, khong goi thang ham render),
   khang dinh tung muc da sua theo "Cach sua" trong bao cao soi lan 4:
   - N46: TC_ENTRY_QS[5] hoi "close at 5 p.m. on Friday" (khong "early").
   - N47: man gioi thieu TP ghi chu 2 cau ngu phap nang cao cuoi (13-14).
   - N48: ü sau n, l giu hai cham (nǚ, lǜ) trong rule + vi du + quiz why.
   - N49: quiz bien dieu 不/一 thay cau lap tones (不会 -> bú huì).
   - N51: chan doan TP: 밥/책/산 hien nghia Viet (cơm/sách/núi), khong "(như cơm)".
   - N53: thanh 3 nua (21) trong mo ta thanh 3.
   - N54/N55/N56: TP_HANGUL ㅐ/ㅒ/ㅖ/ㅚ/ㅞ/ㅈ mo ta dung (ㅐ [ɛ], ㅈ khong rung).
   - N57/N58: RB_PH /k//ɡ/ "Lưng lưỡi...", /ʃ/ gioi han giong mien Nam.
   - N59: seg la du lieu chet (comment ghi ro khong dung de render).
   - N60: batchim TP theo tung nhom (ㅎ lam bat hoi phu am sau, [조타]).
   - N61: goi y Bo ba chi khi phan yeu la phu am dau.
   - N62: er la van mau don (7 don + 13 kep = 36).
   - N63: them quy tac yong/weng (6 quy tac).
   - N64: trong am phu ˌ hien ◐ + chu thich.
   - N65: /n/ /l/ lam nhan am tiet co ghi chu.
   - N66: ZH initials c/q mo ta dung vi tri luoi.
   - N67: SYL_GUESS_EN sh->s / r->l / ch->t mo ta dung co che.
   - N68: 44 am EN co Mẹo trong bai am.
   - N69: dong am tiet TP co chu thich am doc that co the doi.
   - N70: TP_GRAMMAR[6]/[7] doi ten "(ôn + mở rộng)" + ghi chu tram goc.
   - N72: 320 why Nghe/Doc trich cau that trong passage (khong trich gia), dung dinh dang
     chuan U7 (u7RewriteOneWhy): 'Ví dụ: trong đoạn nghe có câu “<câu, cat dấu . cuối>”.
     Vì vậy đáp án “<ans>” đúng. Cách làm: ...' — khong ':' sau 'câu', khong chuoi '.”.'.
   - N73: TP_LISTEN gia nha why dung script that (그래서...).
   - N76: TP_GRAMMAR[7] quiz[5] thanh cau dien truc tiep (자고).
   - Cache: sw.js = ielts-cache-v172; khong con v170; khong co chuoi cam QT-09.
   N50/N52/N71/N77 da xong o v168/v169 (khong kiem lai o day).
   N74 (3 lua chon TC/TP) va N75 (thoi gian luyen rut gon) la lua chon thiet ke,
   khong phai loi — khong sua, khong kiem o day. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {}, }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  /* Stub SR: tra transcript theo hang doi w.__diagTx (mau v168), du phong w.__srTx. */
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } let tx = ""; if (Array.isArray(w.__diagTx) && w.__diagTx.length) tx = w.__diagTx.shift(); else tx = w.__srTx || ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 10); }
    stop() {}
  };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) {} /* PIN-B3 v304 S1: onboarding 1 man (khong con #onbSkip) — dat onboardingDone */
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
function ev(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el ? el.textContent : ""); }
function clickTab(w, tab) { const b = q(w, '[data-tab="' + tab + '"]'); if (b) b.click(); return !!b; }
function switchTrack(w, t) { const b = q(w, '[data-track-switch="' + t + '"]'); if (b) b.click(); return !!b; }
function clickBtnByText(scope, text) {
  const btns = Array.prototype.slice.call(scope.querySelectorAll("button"));
  const b = btns.find(function (x) { return norm(x.textContent) === text; });
  if (b) { b.click(); return true; }
  return false;
}
function clickBtnContains(scope, text) {
  const btns = Array.prototype.slice.call(scope.querySelectorAll("button"));
  const b = btns.find(function (x) { return norm(x.textContent).indexOf(text) >= 0; });
  if (b) { b.click(); return true; }
  return false;
}
/* Tra loi quiz TC/TP: tim block co cau hoi chua `frag`, bam dap an co text `opt`, tra text phan hoi. */
async function answerTcTp(w, kind, frag, opt) {
  const cls = kind === "tc" ? ".tcq" : ".tpq";
  const whyCls = kind === "tc" ? ".tcwhy" : ".tpwhy";
  const blocks = qa(w, cls);
  for (let i = 0; i < blocks.length; i++) {
    if (norm(blocks[i].textContent).indexOf(frag) < 0) continue;
    const ok = clickBtnByText(blocks[i], opt);
    if (!ok) return "NO_BTN:" + opt;
    await tick(60);
    const why = blocks[i].querySelector(whyCls);
    return why ? norm(why.textContent) : "NO_WHY";
  }
  return "NO_BLOCK:" + frag;
}
/* Mo step TC/TP: bam nut lo trinh that truoc, neu khong mo duoc thi dung ham mo cua app. */
async function openTcTpStep(w, kind, id, frag) {
  const attr = kind === "tc" ? "data-tcstep" : "data-tpstep";
  const btn = q(w, "[" + attr + "=\"" + id + "\"]");
  if (btn) { btn.click(); await tick(80); }
  if (appTxt(w).indexOf(frag) < 0) {
    ev(w, (kind === "tc" ? "tcOpenStep" : "tpOpenStep") + "('" + id + "','roadmap')");
    await tick(80);
  }
  if (appTxt(w).indexOf(frag) < 0) {
    const go = qa(w, "button").find(function (b) { return norm(b.textContent) === "Vào luyện tập →"; });
    if (go) { go.click(); await tick(80); }
  }
  return appTxt(w).indexOf(frag) >= 0;
}
/* Chay tron 12 mau chan doan bang stub SR: txs[i] la transcript tra ve o mau i. */
async function runDiag(w, track, txs) {
  ev(w, "openLesson({ type: 'pronDiag', track: '" + track + "' })");
  await tick(60);
  var n = ev(w, "PRON_DIAG_SETS['" + track + "'].length");
  for (let i = 0; i < n; i++) {
    const rec = q(w, "#pdRec");
    if (!rec) return "no-rec@" + i;
    w.__diagTx = [txs[i]];
    /* v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
       (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
    var expW = ev(w, "PRON_DIAG_SETS['" + track + "'][" + i + "].w");
    ev(w, "window.__pronStub.mode = '" + (txs[i] === expW ? "pass" : "fail") + "';");
    rec.click();
    await tick(120);
    const rec2 = q(w, "#pdRec");
    if (rec2) { rec2.click(); await tick(150); }
    const nx = q(w, "#pdNext");
    if (!nx) return "no-next@" + i;
    nx.click();
    await tick(80);
  }
  return "ok";
}
/* Mo bai kiem tra dau vao TC/TP tu trang chu (nut the chao + nut Bat dau).
   viaQuick=true: mo bai trac nghiem cu qua nut phu "Kiem tra nhanh" tren the
   chao (v217: nut chinh mo bai 4 ky nang, nut phu moi mo bai cu). */
async function openEntry(w, track, viaQuick) {
  clickTab(w, "home"); await tick(60);
  switchTrack(w, track); await tick(60);
  clickTab(w, "home"); await tick(60);
  /* PIN-B3 v304 S1: onboarding 1 man (khong con #onbSkip) — da dat onboardingDone o loadWindow. */
  if (viaQuick) {
    const quick = q(w, track === "tc" ? "#tcEntryQuickBtn" : "#tpEntryQuickBtn");
    if (!quick) return "NO_QUICK_BTN";
    quick.click(); await tick(60);
    return "intro";
  }
  const start = q(w, track === "tc" ? "#tcEntryStartBtn" : "#tpEntryStartBtn");
  if (!start) return "NO_START_BTN";
  start.click(); await tick(60);
  return "intro";
}
async function answerEntryCorrect(w, qsName, n) {
  for (let i = 0; i < n; i++) {
    const qi = ev(w, "curLesson.qi");
    if (qi !== i) return "QI_LECH qi=" + qi + " expect=" + i;
    const a = ev(w, qsName + "[" + qi + "].a");
    const disp = String(ev(w, "curLesson.tcTpDisp[" + qi + "].join(',')")).split(",").map(Number);
    let dd = -1;
    for (let j = 0; j < disp.length; j++) { if (disp[j] === a) { dd = j; break; } }
    if (dd < 0) return "NO_OPT qi=" + qi;
    const btn = q(w, '[data-tcentryq="' + dd + '"]');
    if (!btn) return "NO_BTN qi=" + qi;
    btn.click(); await tick(40);
    const nx = q(w, "#tcTpEntryNext");
    if (!nx) return "NO_NEXT qi=" + qi;
    nx.click(); await tick(40);
  }
  return "done";
}
/* Mo buoc pinyin ZH idx=target: mo idx=0 roi bam #zhPhSkip cho toi khi toi noi. */
async function goZhPh(w, target) {
  ev(w, "openLesson({type:'zhPh', idx:0})"); await tick(80);
  for (let tries = 0; tries < 4; tries++) {
    if (ev(w, "curLesson && curLesson.type==='zhPh' && curLesson.idx") === target) return true;
    const sk = q(w, "#zhPhSkip");
    if (sk) sk.click(); else ev(w, "openLesson({type:'zhPh', idx:" + (ev(w, "curLesson.idx") + 1) + "})");
    await tick(80);
  }
  return ev(w, "curLesson.idx") === target;
}
/* Tra loi quiz ZH (renderZhQuiz): bam nut co text dung = dap an, tra text .why.show. */
async function answerZhByText(w, optText) {
  const btns = qa(w, "[data-zhq]");
  const b = btns.find(function (x) { return norm(x.textContent) === optText; });
  if (!b) return "NO_BTN:" + optText;
  b.click(); await tick(60);
  const why = q(w, ".why.show");
  return why ? norm(why.textContent) : "NO_WHY";
}
async function zhQuizNext(w) { const nx = q(w, "#zhQuizNext"); if (nx) { nx.click(); await tick(60); return true; } return false; }
/* Tra loi quiz engine chung (skillListenLong/skillRead): bam .q-opt[data-i=a], tra #quizWhy. */
async function answerQuizEngine(w, a) {
  const b = q(w, '#quizBox .q-opt[data-i="' + a + '"]');
  if (!b) return "NO_OPT:" + a;
  b.click(); await tick(60);
  const why = q(w, "#quizWhy");
  return why ? norm(why.textContent) : "NO_WHY";
}
async function quizEngineNext(w) { const nx = q(w, "#quizNext"); if (nx) { nx.click(); await tick(60); return true; } return false; }

(async function () {
  /* ---------- C0. Cache + cam chuoi cam ---------- */
  check("c0-cache-v172; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0, "sw.js co v172");
  check("c0-cache-v170-absent", swSrc.indexOf("ielts-cache-v170") < 0, "sw.js khong con v170");
  check("c0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec"+"2") < 0 && contentNewSrc.indexOf("Wav2Vec"+"2") < 0, "khong co chuoi cam trong index/content-new");

  /* ---------- N46. TC entry Q5 hoi dung thong bao ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    const opened = await openEntry(w, "tc", true);
    check("n46-open", opened === "intro", opened);
    const go = q(w, "#tcEntryGo"); if (go) { go.click(); await tick(60); }
    const r = await answerEntryCorrect(w, "TC_ENTRY_QS", 5);
    check("n46-answer-5", r === "done", r);
    const t = appTxt(w);
    check("n46-q5-text", t.indexOf("Why will the office close at 5 p.m. on Friday?") >= 0, t.slice(0, 220));
    check("n46-q5-no-early", t.indexOf("close early") < 0, "khong con 'close early'");
    check("n46-q5-num (SUA 19/12 v308: entry TC 12 -> 16 cau do Đợt A)", t.indexOf("Câu 6/16") >= 0, "dang o cau 6/16");
  }

  /* ---------- N47. TP entry intro ghi chu 2 cau ngu phap nang cao ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    const opened = await openEntry(w, "tp", true);
    check("n47-open", opened === "intro", opened);
    const t = appTxt(w);
    check("n47-note", t.indexOf("Bài có 2 câu ngữ pháp nâng cao ở cuối (câu 13–14)") >= 0, t.slice(0, 300));
    check("n47-note-kind", t.indexOf("cứ chọn đáp án thấy hợp nhất rồi làm tiếp") >= 0, "ghi chu khuyen khich");
  }

  /* ---------- ZH pinyin: N48 (ü sau n,l), N49 (biến điệu 不/一), N62 (er), N63 (yong/weng), N53 (thanh 3 nửa), N66 (c/q) ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "zh"); await tick(60);
    // N62: buoc finals (idx=1)
    let ok = await goZhPh(w, 1);
    check("n62-open", ok, "mo duoc zhPh idx=1, curLesson.idx=" + ev(w, "curLesson.idx"));
    let t = appTxt(w);
    check("n62-7don", t.indexOf("7 vận mẫu đơn") >= 0, t.slice(0, 400));
    check("n62-13kep", t.indexOf("13 vận mẫu kép") >= 0, "13 van mau kep");
    check("n62-er-don", t.indexOf("er — 7 vận mẫu đơn") >= 0 || (t.indexOf("er") >= 0 && t.indexOf("7 vận mẫu đơn") >= 0), "er trong nhom don");
    // N53: buoc tones (idx=2) — mo ta thanh 3 nua hien qua ban do am (chip thanh 3 -> sylDetail)
    // (man ly thuyet buoc tones khong render desc cua ZH_PRON_TONES — desc chi hien o ban do/sylDetail)
    ok = await goZhPh(w, 2);
    check("n53-open", ok, "mo duoc zhPh idx=2");
    ev(w, "openLesson({type:'zhPron'})"); await tick(80);
    const tone3 = q(w, '[data-pron-sound="thanh 3"]');
    check("n53-map-chip", !!tone3, "co chip thanh 3 tren ban do am");
    if (tone3) { ev(w, "zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 3';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 3' */ tone3.click(); await tick(80); ev(w, "curLesson.sub = 2; render();"); await tick(60); }
    t = appTxt(w);
    check("n53-tone3-half", t.indexOf("thanh 3 nửa") >= 0, t.slice(0, 400));
    // N48 + N63: buoc rules (idx=3)
    ok = await goZhPh(w, 3);
    check("n48-open", ok, "mo duoc zhPh idx=3");
    t = appTxt(w);
    check("n48-nv-lv", t.indexOf("nǚ (nữ), lǜ (xanh lá)") >= 0, t.slice(0, 600));
    check("n63-yong", t.indexOf("yong") >= 0, "co quy tac yong");
    check("n63-weng", t.indexOf("weng") >= 0, "co quy tac weng");
    check("n63-6rules-data", String(ev(w, "ZH_PH_STEPS[3].hook")).indexOf("6 quy tắc") >= 0, "hook: " + ev(w, "ZH_PH_STEPS[3].hook"));
    check("n48-rule-data", String(ev(w, "ZH_PH_STEPS[3].rule")).indexOf("n, l vẫn giữ hai chấm") >= 0, "rule (so it) co ngoai le n/l");
    // SUA 11/12 v294: quiz chu ZH_PH da bo — kiem du lieu why con dung, UI khong quiz
    check("n48-quiz-why-data", String(ev(w, "ZH_PH_STEPS[3].quiz[0].why")).indexOf("nǚ, lǜ") >= 0);
    check("n49-q5-data", String(ev(w, "ZH_PH_STEPS[3].quiz[5].q")).indexOf("不会") >= 0 && String(ev(w, "ZH_PH_STEPS[3].quiz[5].why")).indexOf("bú huì") >= 0);
    check("n49-ui-khong-quiz", !q(w, "[data-zhq]"));
  }

  /* ---------- N51. Chan doan TP: 밥/책/산 hien nghia Viet ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    const r = await runDiag(w, "tp", ["가", "까", "카", "다", "따", "타", "바", "빠", "파", "xyz", "xyz", "xyz", "달", "밤", "방", "자", "짜", "차", "사", "싸", "회", "의사", "와", "학교", "국어"]);
    check("n51-diag-run", r === "ok", r);
    const t = appTxt(w);
    check("n51-bap-com", t.indexOf("cơm") >= 0, t.slice(0, 400));
    check("n51-chaek-sach", t.indexOf("sách") >= 0, "co 'sách'");
    check("n51-san-nui", t.indexOf("núi") >= 0, "co 'núi'");
    check("n51-no-nhu-com", t.indexOf("(như cơm)") < 0, "khong con '(như cơm)'");
  }

  /* ---------- N66 + N53 qua sylDetail ZH ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    ev(w, "sylOpen('zh', {word:'菜', sym:'c', pinyin:'cài', han:'菜'})"); await tick(80);
    let t = appTxt(w);
    check("n66-c", t.indexOf("chân răng trên") >= 0, t.slice(0, 300));
    ev(w, "sylOpen('zh', {word:'七', sym:'q', pinyin:'qī', han:'七'})"); await tick(80);
    t = appTxt(w);
    check("n66-q", t.indexOf("vòm cứng") >= 0, t.slice(0, 300));
    ev(w, "sylOpen('zh', {word:'马', sym:'thanh 3', pinyin:'mǎ', han:'马'})"); await tick(80);
    t = appTxt(w);
    check("n53-syl", t.indexOf("thanh 3 nửa") >= 0, t.slice(0, 400));
  }

  /* ---------- N54/N55/N56. Ban do phat am TP: bam tung am, doc mo ta ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    async function openTpSound(sym) {
      ev(w, "openLesson({type:'tpPron'})"); await tick(80);
      const b = qa(w, "#app button").find(function (x) { return norm(x.textContent).indexOf(sym + " ·") === 0; });
      if (!b) return "NO_BTN:" + sym;
      ev(w, "tpPronSounds().slice(0, tpPronSounds().findIndex(function(x){return x.sym==='" + sym + "';})).forEach(function(x){ state.tpPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc am nay */
      b.click(); await tick(80);
      ev(w, "curLesson.sub = 2; render();"); await tick(60);
      return appTxt(w);
    }
    let t = await openTpSound("ㅐ");
    check("n54-ae", String(t).indexOf("'em'") >= 0 && String(t).indexOf("mở rộng hơn") >= 0, String(t).slice(0, 300));
    check("n54-ae-no-cat", String(t).indexOf("cat") < 0, "khong con vi von 'cat'");
    t = await openTpSound("ㅒ");
    check("n55-yae", String(t).indexOf("[jɛ]") >= 0, String(t).slice(0, 300));
    t = await openTpSound("ㅖ");
    check("n55-ye", String(t).indexOf("[je]") >= 0, String(t).slice(0, 300));
    t = await openTpSound("ㅚ");
    check("n55-oe", String(t).indexOf("[ø]") >= 0 && String(t).indexOf("không trượt") >= 0, String(t).slice(0, 300));
    t = await openTpSound("ㅞ");
    check("n55-we", String(t).indexOf("[we]") >= 0 && String(t).indexOf("trượt từ u sang ê") >= 0, String(t).slice(0, 300));
    t = await openTpSound("ㅈ");
    check("n56-j", String(t).indexOf("không rung dây thanh") >= 0, String(t).slice(0, 300));
  }

  /* ---------- N57/N58/N68. Bai am EN: /k/, /ʃ/, /θ/ co ex moi + Mẹo ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    async function openPhSound(sym) {
      ev(w, "openLesson({type:'pron'})"); await tick(80);
      const b = q(w, '#phTable .ph-btn[data-s="' + sym + '"]');
      if (!b) return "NO_BTN:" + sym;
      ev(w, "phAllOrder().slice(0, phAllOrder().indexOf('" + sym + "')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc am nay */
      b.click(); await tick(80);
      ev(w, "curLesson.sub = 2; render();"); await tick(60);
      return appTxt(w);
    }
    let t = await openPhSound("k");
    check("n57-k-ex", String(t).indexOf("Lưng lưỡi nâng lên chạm vòm mềm") >= 0, String(t).slice(0, 300));
    check("n68-k-tip", String(ev(w, "phEntry('k').tipText")).indexOf("Lưng lưỡi chạm vòm mềm rồi bật") >= 0, "tip /k/ trong du lieu");
    t = await openPhSound("ʃ");
    check("n58-sh-ex", String(t).indexOf("chỉ đúng với giọng miền Nam") >= 0, String(t).slice(0, 300));
    check("n68-sh-tip", String(ev(w, "phEntry('ʃ').tipText")).indexOf("thổi xì tròn và mềm") >= 0, "tip /ʃ/ trong du lieu");
    t = await openPhSound("θ");
    check("n68-th-tip", String(t).indexOf("thò ra một chút") >= 0, "co Meo /θ/: " + String(t).slice(0, 200));
    check("n68-tip-count", ev(w, "RB_PH1.concat(RB_PH2).filter(function(x){return x.tipText;}).length") === 44, "44/44 am co tipText");
  }

  /* ---------- N60/N61/N69. sylDetail TP: 좋다 ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    ev(w, "sylOpen('tp', {word:'좋다', sym:'ㅎ'})"); await tick(80);
    let t = appTxt(w);
    check("n60-h", t.indexOf("làm âm sau bật hơi mạnh hơn") /* SUA 12/12 v296 */ >= 0 && t.indexOf("[조타]") >= 0, t.slice(0, 400));
    check("n69-real", t.indexOf("âm đọc thật có thể đổi") >= 0, "co chu thich am doc that");
    check("n61-no-trio-h", t.indexOf("Bộ ba căng/chùng/bật hơi") < 0, "ㅎ khong hien goi y Bo ba");
    check("n60-no-generic", t.indexOf("đọc khép miệng ở phụ âm đó") < 0, "khong con cau batchim chung sai");
    ev(w, "sylOpen('tp', {word:'좋다', sym:'ㅈ'})"); await tick(80);
    t = appTxt(w);
    check("n61-trio-j", t.indexOf("Bộ ba căng/chùng/bật hơi") >= 0, "ㅈ (phu am dau) co goi y Bo ba");
  }

  /* ---------- N64/N65. sylDetail EN: trọng âm phụ + phụ âm làm nhân ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    ev(w, "sylOpen('en', {word:'international', ipa:'/ˌɪntəˈnæʃənəl/', sym:''})"); await tick(80);
    let t = appTxt(w);
    check("n64-sec", t.indexOf("◐") >= 0, t.slice(0, 400));
    check("n64-sec-note", t.indexOf("trọng âm phụ") >= 0, "co chu thich ◐");
    ev(w, "sylOpen('en', {word:'television', ipa:'/ˈtelɪvɪʒn/', sym:''})"); await tick(80);
    t = appTxt(w);
    check("n65-n-syl", t.indexOf("/n/ ở đây làm nhân âm tiết") >= 0, t.slice(0, 400));
    check("n65-n-note", t.indexOf("phụ âm làm nhân") >= 0, "co chu thich phu am lam nhan");
  }

  /* ---------- N67. Đoán lỗi đọc EN: sh->s, r->l, ch->t ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    async function guess(word, ipa, heard, frag) {
      ev(w, "sylOpen('en', {word:'" + word + "', ipa:'" + ipa + "', sym:''})"); await tick(80);
      const rec = q(w, "#sylRec");
      if (!rec) return "NO_REC";
      w.__diagTx = [heard];
      rec.click(); await tick(200);
      return appTxt(w).indexOf(frag) >= 0 ? "ok" : "MISS:" + appTxt(w).slice(0, 400);
    }
    check("n67-sh-s", (await guess("she", "/ʃiː/", "see", "môi chưa chu ra, lưỡi chưa đưa ra sau" /* SUA 12/12 v296: meo suy luan SYL_GUESS doi thuong */)) === "ok", "sh->s mo ta dung vi tri luoi");
    check("n67-r-l", (await guess("red", "/red/", "led", "đầu lưỡi đang chạm chỗ lợi sau răng trên" /* SUA 12/12 v296: meo suy luan SYL_GUESS doi thuong */)) === "ok", "r->l mo ta dung");
    check("n67-ch-t", (await guess("chair", "/tʃeə/", "tair", "bật lưỡi rồi xì hơi ngay sau đó" /* SUA 12/12 v297: meo suy luan SYL_GUESS doi thuong */)) === "ok", "ch->t mo ta dung co che bat+xi");
  }

  /* ---------- N70/N76. Ngu phap TP g6/g7 ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "tp"); await tick(60);
    clickTab(w, "roadmap"); await tick(80);
    let opened = await openTcTpStep(w, "tp", "g6", "학교에 가요");
    check("n70-g6-open", opened, "mo duoc g6");
    let t = appTxt(w);
    check("n70-g6-name", t.indexOf("(ôn + mở rộng)") >= 0, t.slice(0, 300));
    /* v173 F6: TP co man ly thuyet truoc — frag mo g6 phai nam tren man ly thuyet ("학교에 가요" la vi du); frag cu "친구가 서울" chi co trong quiz nen helper tu bam sang man quiz, lam mat text explain. */
    check("n70-g6-explain", t.indexOf("đến từ Hàn Quốc") >= 0 && t.indexOf("trạm [2]") >= 0, "explain noi ro tram goc + noi xuat phat");
    opened = await openTcTpStep(w, "tp", "g7", "보고 싶어요");
    check("n70-g7-open", opened, "mo duoc g7");
    t = appTxt(w);
    check("n70-g7-name", t.indexOf("(ôn + mở rộng)") >= 0, t.slice(0, 300));
    check("n70-g7-explain", t.indexOf("trạm [4]") >= 0 && t.indexOf("고 싶지 않아요") >= 0, "explain noi ro tram goc + phu dinh");
    /* v173 F6: TP co man ly thuyet truoc — bam "Vao luyen tap ->" de vao man quiz roi moi tra loi. */
    { const go = qa(w, "button").find(function (b) { return norm(b.textContent) === "Vào luyện tập →"; }); if (go) { go.click(); await tick(80); } }
    const why = await answerTcTp(w, "tp", "저는 (자다) 싶어요", "자고");
    check("n76-fill", String(why).indexOf("자다 → 자고 싶어요") >= 0, why);
    check("n76-fill-correct", String(why).indexOf("✓ Đúng") >= 0, "dap dung duoc ghi nhan");
  }

  /* ---------- N73. TP_LISTEN gia nha: why dung script that ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    switchTrack(w, "tp"); await tick(60);
    clickTab(w, "roadmap"); await tick(80);
    const opened = await openTcTpStep(w, "tp", "l35", "Vì sao người nam sống xa?");
    check("n73-open", opened, "mo duoc l35");
    const lis = q(w, "#tpListenBtn"); if (lis) { lis.click(); await tick(60); } // SOI-C4: dap an chi mo sau khi bam Nghe
    check("n73-unlocked", !q(w, '.tpopt[disabled]'), "dap an mo sau khi bam Nghe");
    const why = await answerTcTp(w, "tp", "Vì sao người nam sống xa?", "Vì giá nhà đắt");
    check("n73-why", String(why).indexOf("Bài nói '그래서 멀리 살아요' ngay sau khi nói giá nhà đắt") >= 0, why);
    check("n73-no-fake", String(why).indexOf("집값이 비싸서 멀리 살아요") < 0, "khong con cau khong co trong script");
  }

  /* ---------- N72. Nghe/Doc: why trich cau that (mau UI + quet toan bo 320) ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    // LP-A[0]: mo bai, nghe, lam bai, doc why Q0/Q1
    ev(w, "openLesson({type:'skillListenLong', idx:74})"); await tick(80);
    const th = q(w, "#lpTheoryGo"); if (th) { th.click(); await tick(60); }
    const play = q(w, "#lpPlay"); if (play) { play.click(); await tick(60); }
    const st = q(w, "#lpStart"); if (st) { st.click(); await tick(80); }
    const a0 = ev(w, "__TEST_CONTENT.listeningPlus[74].questions[0].a");
    let why = await answerQuizEngine(w, a0);
    check("n72-lp-q0", String(why).indexOf("Lan wakes up at 6 o'clock") >= 0 && String(why).indexOf("o'clock”.") >= 0, why);
    check("n72-lp-q0-nofake", String(why).indexOf("Lan thức dậy lúc 6 giờ vì") < 0 && String(why).indexOf(".”.") < 0, "khong con trich gia tieng Viet, khong co chuoi cam '.”.'");
    await quizEngineNext(w);
    const a1 = ev(w, "__TEST_CONTENT.listeningPlus[74].questions[1].a");
    why = await answerQuizEngine(w, a1);
    check("n72-lp-q1", String(why).indexOf("She washes her face and eats bread for breakfast") >= 0, why);
    // READ19[0]: mo bai, vao luyen tap, doc why Q0
    ev(w, "openLesson({type:'skillRead', idx:161})"); await tick(80);
    const go2 = qa(w, "button").find(function (b) { return norm(b.textContent) === "Vào luyện tập →"; });
    if (go2) { go2.click(); await tick(80); }
    const rs = q(w, "#readStart"); if (rs) { rs.click(); await tick(80); } // nhip 2: "Lam bai (5 cau)" moi hien quiz
    const ra0 = ev(w, "__TEST_CONTENT.reading[161].questions[0].a");
    why = await answerQuizEngine(w, ra0);
    check("n72-read-q0", String(why).indexOf("I have one sister") >= 0, why);
    // Quet toan bo 320 why: dinh dang moi chuan U7 (khong ':', cat '.' cuoi cau trich) + cau trich ton tai trong passage + khong chuoi cam '.”.'
    const sweep = ev(w, "(function(){var sets=[LP_EXPAND18_A,LP_EXPAND18_B,LP_EXPAND18_C,READING_EXPAND19];var total=0,okFmt=0,okSent=0,dotBad=0,bad=[];sets.forEach(function(s){s.forEach(function(it){(it.questions||[]).forEach(function(q){total++;var m=(q.why||'').match(/Ví dụ: trong (?:đoạn nghe|bài) có câu “([^”]+)”/);if(m)okFmt++;if(m&&it.text&&it.text.indexOf(m[1])>=0)okSent++;else if(m)bad.push(it.text.slice(0,30)+' || '+m[1]);if((q.why||'').indexOf('.”.')>=0)dotBad++;});});});return total+':'+okFmt+':'+okSent+':'+dotBad+':'+bad.slice(0,2).join(' | ');})()");
    check("n72-sweep", String(sweep).indexOf("320:320:320:0:") === 0, "total:fmt:sent:dotBad = " + sweep);
  }

  /* ---------- N59. seg la du lieu chet (comment ghi ro) ---------- */
  check("n59-seg-comment", contentNewSrc.indexOf("không dùng để render") >= 0, "comment tren RB_PH ghi ro seg khong dung de render");
  check("n59-seg-kept", contentNewSrc.indexOf("chỉ giữ để đối chiếu — không dùng để render") >= 0, "comment ghi ro seg chi de doi chieu, khong dung de render");

  console.log("==== KET QUA: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(", ") : ""));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });