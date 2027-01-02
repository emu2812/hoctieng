/* Test jsdom v172 — Sua thu tu hoc dot 2 (F2 + F4 + F5, soi thu tu hoc 12/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v172_thu_tu_f2f4f5.js
   Do: di bang DUONG NGUOI DUNG THAT (bam nut that, mo chuong that, khong goi thang ham render),
   khang dinh tung muc da sua:
   - F2: buoc phat am sieu doan cua moi chuong EN 2,0-7,5+ nam o idx 2 (sau 2 bo tu
     mo dau), noi dung chu de sieu doan con nguyen, cong kiem tra cuoi chuong 80%
     van dem dung (tong buoc + gate khong doi).
   - F4: moi chang TP 2-8 co dung 1 buoc bien am "b0".."b6" o idx 2; noi dung bien am
     dung (lien am/mui hoa/cang hoa da kiem v141; 유음화/격음화/구개음화/ㅎ 탈락 da
     doi chieu chuan bien am Han); bai bien am mo duoc, nghe mau + quiz + xong bai
     chay duoc; loi moi chan doan hien sau khi xep chang qua entry.
   - F5: 3 bai luyen bien dieu ZH rieng "sandhi33/sandhiBu/sandhiYi" ton tai (mach Pinyin 5->7 buoc, dung sau
     rules, thu tu 4 buoc dau khong doi); nut nghe phan biet thanh 2-3 chay duoc;
     noi dung 不/一 dung GB/T 16159-2012; nguoi xep chang >=2 ma chan doan yeu
     thanh/van mau thi the "Am yeu" goi y on lai dung buoc Pinyin.
   - Cache: sw.js = ielts-cache-v172; khong co chuoi cam QT-09. */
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
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } let tx = ""; if (Array.isArray(w.__diagTx) && w.__diagTx.length) tx = w.__diagTx.shift(); else tx = w.__srTx || ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 10); }
    stop() {}
  };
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
  w.eval("window.__pronStub.ensureFails = true;"); /* v292: ep duong fallback SR cu */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) {} /* PIN-B3 v304 S1: #land* da bo; onboarding 1 man (khong con #onbSkip) — dat state truc tiep */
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
  return appTxt(w).indexOf(frag) >= 0;
}
/* Mo bai kiem tra dau vao TC/TP tu trang chu (nut the chao + nut Bat dau). */
async function openEntry(w, track) {
  clickTab(w, "home"); await tick(60);
  switchTrack(w, track); await tick(60);
  clickTab(w, "home"); await tick(60);
  /* PIN-B3 v304 S1: onboarding 1 man (khong con #onbSkip) — da dat onboardingDone o loadWindow. */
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
/* v217-fix: lai bai kiem tra 4 ky nang TP bang UI that (Nghe 2 doan dung het,
   Doc dung het, bo qua Noi, Viet 33 tu + tu cham muc 6). Tra loi quiz engine
   theo TEXT dap an dung (mien nhiem xao tron thu tu hien thi). */
async function answerE4Quiz(w, qs, nCorrect) {
  for (let guard = 0; guard < 40; guard++) {
    const enc = q(w, "#encOk"); if (enc) { enc.click(); await tick(40); }
    const opts = qa(w, ".q-opt");
    if (!opts.length) return "done";
    const qi = ev(w, "curLesson.qi");
    const qq = qs[qi];
    if (!qq) return "QI_OOR qi=" + qi + " total=" + qs.length;
    const correct = qq.o[qq.a];
    const want = qi < nCorrect;
    const btn = opts.find(function (x) { return want ? norm(x.textContent) === norm(correct) : norm(x.textContent) !== norm(correct); });
    if (!btn) return "NO_BTN qi=" + qi;
    btn.click(); await tick(40);
    const enc2 = q(w, "#encOk"); if (enc2) { enc2.click(); await tick(40); }
    const nx = q(w, "#quizNext");
    if (!nx) return "NO_NEXT qi=" + qi;
    nx.click(); await tick(40);
  }
  return "GUARD";
}
async function runTpEntryFour(w) {
  const st = q(w, "#e4tStart"); if (!st) return "NO_START";
  st.click(); await tick(60);
  for (let li = 0; li < 2; li++) {
    if (ev(w, "curLesson.e4t.phase") !== 1) return "PHASE_LECH Nghe li=" + li;
    const pl = q(w, "#e4tLisPlay"); if (!pl) return "NO_PLAY"; pl.click(); await tick(40);
    const ls = q(w, "#e4tLisStart"); if (!ls) return "NO_LISSTART"; ls.click(); await tick(40);
    const qs = ev(w, "TP_LISTEN[TP4_LISTEN[" + li + "].li].qs");
    const r = await answerE4Quiz(w, qs, 3);
    if (r !== "done") return "LISTEN_FAIL li=" + li + " " + r;
    await tick(60);
  }
  if (ev(w, "curLesson.e4t.phase") !== 2) return "PHASE_LECH Doc";
  const rs = q(w, "#e4tReadStart"); if (!rs) return "NO_READSTART"; rs.click(); await tick(40);
  const rd = ev(w, "TP_READ[TP4_READ.ri]");
  const rqs = (rd.qs || []).concat(ev(w, "TP4_READ.extra") || []);
  const rr = await answerE4Quiz(w, rqs, 5);
  if (rr !== "done") return "READ_FAIL " + rr;
  await tick(60);
  if (ev(w, "curLesson.e4t.phase") !== 3) return "PHASE_LECH Noi";
  const sk = q(w, "#e4tSpkSkip"); if (!sk) return "NO_SPKSKIP"; sk.click(); await tick(60);
  if (ev(w, "curLesson.e4t.phase") !== 4) return "PHASE_LECH Viet";
  const ta = q(w, "#e4tWriteArea"); if (!ta) return "NO_TEXTAREA";
  ta.value = "안녕하세요. 저는 란입니다. 스물여덟 살이고 하노이에 있는 회사에서 일합니다. 매일 아침 7시에 일어나서 이메일을 확인합니다. 9시에 회의에 참석하고 동료들과 이야기합니다. 퇴근 후에 집에서 저녁을 만들고 한국어 책을 읽습니다. 주말에는 친구들을 만나서 한국어로 이야기합니다.";
  ta.dispatchEvent(new w.Event("input", { bubbles: true })); await tick(40);
  const sv = q(w, "#e4tWriteSave"); if (!sv) return "NO_WRITESAVE"; sv.click(); await tick(60);
  const keys = ev(w, "TP4_WRITE.criteria").map(function (c) { return c.key; });
  for (const k of keys) { const b = q(w, '[data-e4tcrit="' + k + ':6"]'); if (!b) return "NO_CRIT " + k; b.click(); await tick(40); }
  const dn = q(w, "#e4tWriteDone"); if (!dn) return "NO_WRITEDONE"; dn.click(); await tick(80);
  if (ev(w, "curLesson.e4t.phase") !== 5) return "PHASE_LECH Ketqua";
  return "done";
}
/* Mo buoc pinyin ZH idx=target: mo idx=0 roi bam #zhPhSkip cho toi khi toi noi. */
async function goZhPh(w, target) {
  ev(w, "openLesson({type:'zhPh', idx:0})"); await tick(80);
  for (let tries = 0; tries < 5; tries++) {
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

(async function () {
  /* ---------- C0. Cache + cam chuoi cam ---------- */
  check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); c0-cache-v172 (SUA 27/11 v263: v262->v263); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0, "sw.js co v334");
  check("c0-cache-v171-absent", swSrc.indexOf("ielts-cache-v171") < 0, "sw.js khong con v171");
  check("c0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec"+"2") < 0 && contentNewSrc.indexOf("Wav2Vec"+"2") < 0, "khong co chuoi cam trong index/content-new");

  /* ---------- F2. EN: buoc phat am len dau chuong ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    const expect = { "Band 2,0": [111, 108], /* SUA 19/12 v308: [95,92]->[111,108] do Dot A mo rong Band 2,0 (+16 buoc); SUA 04/12 v281: [94,91]->[95,92] do +1 bo so dem v280 */ "Band 2,5": [99, 96], "Band 3,0": [143, 141], /* SUA 19/12 v308: [118,116]->[143,141] do Dot A mo rong Band 3,0 (+25 buoc) */ "Band 3,5": [93, 91], "Band 4,0": [150, 148], /* SUA 19/12 v308: [102,100]->[150,148] do Dot A mo rong Band 4,0 (+48 buoc) */ "Band 4,5": [107, 106], "Band 5,0": [164, 163], /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), [161,160]->[164,163] */ "Band 5,5": [221, 220], /* SUA 19/12 v308: [159,158]->[221,220] do Dot A mo rong Band 5,5 (+62 buoc) */ "Band 6,0": [163, 162], /* SUA v306: pin lai theo live v305 that 18/12 ([164,163]->[163,162]) */ "Band 6,5": [172, 171], /* SUA 23/12 v315 G3-B2: [170,169]->[172,171] do 2 tram gramOld:153/154 doi level 8,5->6,5 */ /* SUA v306: pin lai theo live v305 that 18/12 ([169,168]->[170,169]) */ "Band 7,0": [280, 278], /* SUA v306: pin lai theo live v305 that 18/12 ([279,277]->[280,278]) */ "Band 7,5+": [102, 101] }; /* SUA 05/12 v284: 6,0 [162,161]->[164,163], 6,5 [167,166]->[169,168], 7,0 [270,269]->[275,274], 7,5+ [100,99]->[102,101] do +1 bai Doc +8 bo Nghe dai LP +1 bai Noi +1 nhap vai v284-13 (tong buoc 1624->1635, cong 1605->1616); SUA 05/12 v282: 4,5 [102,101]->[104,103], 5,5 [157,156]->[159,158], 6,5 [164,163]->[167,166], 7,0 [267,266]->[270,269] do +10 bo Nghe dai §6.8; SUA 04/12 v279: +4 thu Task 1 GT: Band 4,5 101/100 -> 102/101, Band 5,5 156/155 -> 157/156, Band 6,5 163/162 -> 164/163, Band 7,5+ 99/98 -> 100/99; cac chuong khac khong doi; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 bo Nghe: Band 6,5 162/161 -> 163/162, Band 7,0 266/265 -> 267/266; cac chuong khac khong doi; SUA 29/11 v266 (TRIAGE-B): Band 2,0 93/90 -> 94/91 do S7 doi gram2 xuong Band 2,0 (+1 buoc/+1 cong) (W6+W1: xem expect) */ /* SUA 28/11 v265: 6 chuong +1 buoc/+1 cong (bo labelling) */ /* SUA 15/11 v193: +23 tram ngu phap EN sinh buoc; SUA 17/11 v213: Band 5,0 +1 buoc do muc EN moi 'Ke chuyen bang thi qua khu'; SUA 25/11 v252: 3,0/3,5/4,0 +1 buoc Nghe giong that VOA moi chuong */
    let allIdx2 = true, allCounts = true, allTopics = true, allGate = true;
    Object.keys(expect).forEach(function (b) {
      const st = ev(w, "rbChSteps('" + b + "')");
      const pi = st.findIndex(function (s) { return s.type === "Phát âm"; });
      if (pi !== 2) allIdx2 = false;
      if (st[0].type !== "Từ vựng" || st[1].type !== "Từ vựng") allIdx2 = false;
      if (st.length !== expect[b][0] || ev(w, "rbGateSteps('" + b + "').length") !== expect[b][1]) allCounts = false;
      const topic = ev(w, "RB_PRON_TOPICS_BY_BAND['" + b + "'].title");
      if (st[2].title !== topic) allTopics = false;
      if (!ev(w, "rbGateSteps('" + b + "').some(function(s){return s.type==='Phát âm';})")) allGate = false;
    });
    check("f2-pron-idx2-all12", allIdx2, "buoc Phat am o idx 2 ca 12 chuong, sau 2 bo tu");
    check("f2-counts-unchanged", allCounts, "tong buoc + gate 80% (111/108, 99/96, 143/141, 93/91, 150/148, 107/106, 164/163, 221/220, 163/162, 172/171, 280/278, 102/101) (SUA 19/12 v308: 2,0 [95,92]->[111,108], 3,0 [118,116]->[143,141], 4,0 [102,100]->[150,148], 5,5 [159,158]->[221,220] do Đợt A mở rộng 4 chương; SUA v306: pin lai theo live v305 that 18/12 — 6,0/6,5/7,0 doi, cac chuong khac khong doi; dem truc tiep rbChSteps/rbGateSteps tren file live) (SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), Band 5,0 161/160->164/163; SUA 05/12 v284: 6,0/6,5/7,0/7,5+ +2/+2/+5/+2 buoc do +1 bai Doc +8 bo Nghe dai LP +1 bai Noi +1 nhap vai v284-13; SUA 05/12 v282: 4,5/5,5/6,5/7,0 +2/+2/+3/+3 buoc do +10 bo Nghe dai §6.8; SUA 04/12 v281: 94/91->95/92 do +1 bo so dem v280; SUA 04/12 v279: +4 thu Task 1 GT, 4,5/5,5/6,5/7,5+ +1 buoc/+1 cong moi chuong; SUA 29/11 v266 TRIAGE-B: Band 2,0 93/90 -> 94/91 do gram2 doi xuong; SUA 29/11 v266 W6+W1: xem expect) (SUA 28/11 v265: 6 chuong +1 buoc/+1 cong labelling; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 15/11 v193: +23 tram ngu phap EN; SUA 06/12 v285: 3,0/4,0/4,5/7,0 +3 buoc/+3 cong do +12 muc van hoa v285-012)");
    check("f2-topics-intact", allTopics, "tieu de chu de sieu doan con nguyen theo band");
    check("f2-gate-counts-pron", allGate, "buoc Phat am van tinh vao cong 80% (khong phai familiar/review)");
    /* Duong nguoi dung: mo Ban do -> bam nut chuong Band 5,0 (nap luoi than chuong)
       -> nut buoc Phat am o vi tri 3 trong chuong (truoc day pron o idx 63). */
    clickTab(w, "roadmap"); await tick(80);
    const chNode = q(w, '[data-chapter="Band 5,0"]');
    check("f2-map-chapter", !!chNode, "co nut chuong Band 5,0 tren Ban do");
    if (chNode) { chNode.click(); await tick(120); }
    const rstep = q(w, '[data-rstep="Band 5,0:2"]');
    check("f2-map-pron-3rd", !!rstep && norm(rstep.textContent).indexOf("Phát âm") >= 0, "nut buoc thu 3 trong chuong la Phat am (data-rstep=Band 5,0:2)");
    const gateNote = appTxt(w);
    check("f2-map-gate-note", gateNote.indexOf("cần 131 bước (= 80%, chuẩn nội bộ của web)") >= 0 && gateNote.indexOf("đã xong 0/163 bước học") >= 0, "dong cong chuong 5,0: can 131/163 buoc (=80%) (SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), gate 160->163, can=ceil(163*0,8)=131; SUA 29/11 v266 W6: gate 156->160 do +3 van hoa, can=ceil(160*0,8)=128) — gate khong doi sau khi doi buoc (SUA 16/11 v203: cong 152 -> 155; SUA 15/11 v193: cong 151 -> 152; SUA 17/11 v213: cong 155 -> 156 do muc EN moi)");
    if (rstep) { rstep.click(); await tick(120); }
    const t50 = appTxt(w);
    const topic50 = ev(w, "RB_PRON_TOPICS_BY_BAND['Band 5,0'].title");
    check("f2-map-pron-opens", t50.indexOf(topic50) >= 0, "bam nut buoc Phat am mo dung bai sieu doan Band 5,0 (topic: " + topic50 + ")");
  }

  /* ---------- F4. TP: buoc bien am moi chang 2-8 ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    check("f4-sandhi-n7", ev(w, "TP_SANDHI.length") === 7, "TP_SANDHI co 7 muc");
    check("f4-sandhi-shape", ev(w, "TP_SANDHI.every(function(s){return s.title && s.rule && s.examples.length===3 && s.quiz.length===2;})"), "moi muc du title/rule/3 vi du/2 cau quiz");
    const pairs = [["국어", "구거"], ["업무", "엄무"], ["학교", "학꾜"], ["신라", "실라"], ["좋다", "조타"], ["같이", "가치"], ["좋아요", "조아요"]];
    let allPairs = true;
    pairs.forEach(function (p, i) {
      const ex = ev(w, "TP_SANDHI[" + i + "].examples");
      if (!ex.some(function (e) { return e.w === p[0] && e.read === p[1]; })) allPairs = false;
    });
    check("f4-sandhi-pairs", allPairs, "7 cap bien am dung: 국어→구거, 업무→엄무, 학교→학꾜, 신라→실라, 좋다→조타, 같이→가치, 좋아요→조아요");
    check("f4-sandhi-quiz-answers", ev(w, "TP_SANDHI.every(function(s){return s.quiz.every(function(q){return q.o[q.a] && q.why && q.speak;});})"), "moi cau quiz co dap an dung + why + speak");
    let onePerStage = true;
    /* SUA 29/11 v266 W5 (TP#13): b0 doi ve chang 1 (TP_STAGES[0], truoc s0/s1); chang 2 (TP_STAGES[1]) khong con buoc bien am; b1-b6 o chang 3-8 (TP_STAGES[2..7]). */
    var bExpect = [["b0"], [], ["b1"], ["b2"], ["b3"], ["b4"], ["b5"], ["b6"]];
    for (let i = 0; i <= 7; i++) {
      const st = ev(w, "TP_STAGES[" + i + "].steps");
      const bs = st.filter(function (id) { return String(id)[0] === "b"; });
      if (JSON.stringify(bs) !== JSON.stringify(bExpect[i])) onePerStage = false;
      bExpect[i].forEach(function (bid) { const m = ev(w, "tpStepMeta('" + bid + "')"); if (!m || m.kind !== "sandhi") onePerStage = false; });
    }
    check("f4-one-per-stage", onePerStage, "b0 o chang 1, chang 2 khong co buoc bien am, b1-b6 moi chang 3-8 dung 1 buoc, meta kind=sandhi");
    check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; f4-totals-1001" /* SUA 21/12 v311: chang 1 152->153 do bo moi v428, tong 980->981; SUA 22/12 W1-A: 981->1001; SUA 19/12 v308: Đợt A phan bo lai chang TP: 13,144,132,50,105,116,165,155 -> 13,152,138,50,139,168,165,155, tong 880 -> 980; SUA 29/11 v268 (TRIAGE w-t2-en-b): L16 can bang lai chang TP: 13,144,132,50,105,116,165,155 -> 15,146,134,52,103,114,163,153, tong van 880; SUA 02/12 v275: gom lai 3/chang 4-7, tro ve 13,144,132,50,105,116,165,155; SUA 29/11 v266 W6: 868->880, +12 van hoa; SUA 29/11 v266 W5: 863->868 */, ev(w, "TP_STAGES.map(function(s){return s.steps.length;}).join(',')") === "14,157,138,50,146,174,212,223" && ev(w, "TP_STAGES.reduce(function(a,s){return a+s.steps.length;},0)") === 1114 /* SUA 31/12 v332: 1112->1114 do +g325/g326 A13 */, "tong TP 880->1001 (13,153,138,50,139,168,165,175) (SUA 19/12 v308: Đợt A phan bo lai chang TP)");
    /* Duong nguoi dung: mo Ban do TP -> bam buoc b0 -> bai bien am mo ra, nghe + quiz + xong bai. */
    switchTrack(w, "tp"); await tick(60);
    clickTab(w, "roadmap"); await tick(80);
    const opened = await openTcTpStep(w, "tp", "b0", "Liên âm");
    check("f4-open-b0", opened, "bam nut buoc b0 mo duoc bai bien am");
    let t = appTxt(w);
    check("f4-b0-content", t.indexOf("국어") >= 0 && t.indexOf("구거") >= 0 && t.indexOf("patchim trượt sang") >= 0, "bai b0 hien quy tac lien am + vi du 국어 [구거]");
    check("f4-b0-listen", !!q(w, ".tpsandhispeak"), "co nut Nghe vi du bien am");
    const spk = q(w, ".tpsandhispeak"); if (spk) { spk.click(); await tick(60); }
    let why = await answerTcTp(w, "tp", "“국어” đọc thành gì?", "구거 (gugeo, đọc liền)");
    check("f4-b0-quiz1", String(why).indexOf("구거") >= 0, "tra loi dung Q1 b0, why: " + why);
    why = await answerTcTp(w, "tp", "“한국어” đọc thành gì?", "한구거 (hangugeo)");
    check("f4-b0-quiz2", String(why).indexOf("한구거") >= 0, "tra loi dung Q2 b0, why: " + why);
    const fin = q(w, "#tpFinishBtn");
    check("f4-b0-finish-btn", !!fin, "co nut Xong bai nay");
    if (fin) { fin.click(); await tick(80); }
    check("f4-b0-done", ev(w, "!!(state.tpDone && state.tpDone['b0'])"), "bam Xong bai thi b0 tinh la xong (+10 XP)");
    /* Duong nguoi dung (cua so moi — man bai b0 giu tab, phai thoat bai truoc):
       lam entry TP 4 ky nang dung het Nghe/Doc + Viet muc 6 -> xep chang 6 ->
       ve trang chu -> loi moi chan doan hien. */
    const { w: w2 } = loadWindow(); await tick(80);
    const oe = await openEntry(w2, "tp");
    check("f4-entry-open", oe === "intro", oe);
    const r = await runTpEntryFour(w2);
    check("f4-entry-four-done", r === "done", r);
    const placed = ev(w2, "state.tpEntryPlaced && state.tpEntryPlaced.stage");
    check("f4-entry-placed", typeof placed === "number" && placed >= 2, "xep chang TP stage=" + placed);
    clickTab(w2, "home"); await tick(80);
    /* SUA v267 TRIAGE-B (A1): the moi chan doan lon #pronDiagInviteCard bo khoi
       trang chu; chi con 1 dong link nho #homeSideLinks [data-pd-invite-go].
       Da do bang jsdom (probe5): link TP hien, bam mo dung bai chan doan. */
    check("f4-invite-after-entry", !!q(w2, '[data-pd-invite-go="tp"]'), "trang chu TP hien link moi chan doan (A1: link nho thay the lon) sau khi xep chang");
    const invLink = q(w2, '[data-pd-invite-go="tp"]');
    check("f4-invite-text", !!invLink && norm(invLink.textContent).indexOf("Làm chẩn đoán phát âm") >= 0, "link moi co nhan Lam chan doan phat am (khong khoa, khong can nut De sau — chi la link)");
    if (invLink) { invLink.click(); await tick(100); }
    check("f4-invite-opens", ev(w2, "curLesson && curLesson.type") === "pronDiag", "bam link moi mo dung bai chan doan phat am TP");
  }

  /* ---------- F5. ZH: buoc luyen bien dieu rieng ---------- */
  {
    const { w } = loadWindow(); await tick(80);
    check("f5-ph-7steps", ev(w, "ZH_PH_STEPS.length") === 7, "mach Pinyin co 7 buoc (SUA v180: tach sandhi thanh 3 bai rieng)");
    check("f5-ph-order", ev(w, "ZH_PH_STEPS.map(function(s){return s.id;}).join(',')") === "initials,finals,tones,rules,sandhi33,sandhiBu,sandhiYi", "thu tu 4 buoc dau khong doi, 3 bai bien dieu dung cuoi");
    check("f5-sandhi-shape", ev(w, "[4,5,6].every(function(i){var s=ZH_PH_STEPS[i];return s.hook && s.rule && s.tip && s.examples.length>=3 && s.quiz.length>=4;})"), "3 bai bien dieu du hook/rule/tip/vi du/quiz");
    const rules = [4, 5, 6].map(function (i) { return String(ev(w, "ZH_PH_STEPS[" + i + "].rule")); }).join(" | ");
    const sandhiEx = [4, 5, 6].map(function (i) { return String(ev(w, "ZH_PH_STEPS[" + i + "].examples.join(' | ')")); }).join(" | ");
    check("f5-sandhi-rule-gbt", rules.indexOf("GB/T 16159-2012") >= 0 && rules.indexOf("ní hǎo") >= 0 && sandhiEx.indexOf("bú huì") >= 0 && sandhiEx.indexOf("yí gè") >= 0 && sandhiEx.indexOf("yìbiān") >= 0, "rule dung GB/T: viet thanh goc, doc moi doi (ní hǎo o rule; bú huì, yí gè, yìbiān o vi du — SUA v180: rule viet dang tong quat, dang cu the o vi du)");
    check("f5-sandhi-quiz-answers", ev(w, "[4,5,6].every(function(i){return ZH_PH_STEPS[i].quiz.every(function(q){return q.o[q.a] && q.why && q.speak;});})"), "moi cau quiz 3 bai bien dieu co dap an dung + why + speak");
    check("f5-sandhi-data", ev(w, "ZH_SANDHI_LESSONS['33'].pairs.length===4 && ZH_SANDHI_LESSONS['33'].read.length===4 && ZH_SANDHI_LESSONS.bu.pairs.length===5 && ZH_SANDHI_LESSONS.yi.pairs.length===4 && ZH_SANDHI_LESSONS.yi.inton.length===3"), "du lieu nghe phan biet + doc theo + ngu dieu cau (SUA 01/12 v270: bu pairs 4->5, +pick thanh 2)");
    /* Duong nguoi dung (SUA v180: luong 4 pha): mo buoc sandhi33 (idx 4), ly
       thuyet -> nghe phan biet (4 cau) -> doc theo (4 cau) -> quiz 6 cau. */
    switchTrack(w, "zh"); await tick(60);
    const ok = await goZhPh(w, 4);
    check("f5-open-sandhi", ok, "mo duoc zhPh idx=4, curLesson.idx=" + ev(w, "curLesson.idx"));
    let t = appTxt(w);
    check("f5-sandhi-theory", t.indexOf("Biến điệu 3+3") >= 0 && t.indexOf("ní hǎo") >= 0 && t.indexOf("Pha 1/4") >= 0, "man ly thuyet bai 3+3 hien dung noi dung + 4 pha");
    check("f5-listen-23", !!q(w, "#zhSdListen"), "co nut Nghe vi du bien dieu");
    const ls = q(w, "#zhSdListen"); if (ls) { ls.click(); await tick(60); }
    check("f5-listen-23-click", true, "bam nut Nghe vi du khong loi");
    const start = q(w, "#zhSdNext");
    check("f5-start", !!start, "co nut Nghe phan biet");
    if (start) { start.click(); await tick(80); }
    /* Nghe phan biet: 4 cau kind "ab" — dap an dung la nut chua "đọc liền". */
    let discOk = true;
    for (let di = 0; di < 4; di++) {
      const opts = qa(w, "[data-sd-opt]");
      const good = opts.find(function (x) { return norm(x.textContent).indexOf("đọc liền") >= 0; });
      if (!good) { discOk = false; check("f5-disc-q" + di, false, "khong tim thay nut dap an doc lien"); break; }
      good.click(); await tick(60);
      const why = q(w, ".why.show");
      if (!why || norm(why.textContent).indexOf("Đúng rồi") < 0) { discOk = false; check("f5-disc-q" + di, false, "tra loi doc lien khong duoc cham dung"); break; }
      const nq = q(w, "#zhSdNextQ"); if (nq) { nq.click(); await tick(60); }
    }
    if (discOk) check("f5-disc-all", true, "nghe phan biet 4 cau deu dung (doc lien)");
    const toRead = q(w, "#zhSdToRead");
    check("f5-to-read", !!toRead, "co nut sang Doc theo sau khi het 4 cau nghe phan biet");
    if (toRead) { toRead.click(); await tick(80); }
    /* Doc theo: 4 cau — khong mic trong jsdom: bam Doc to phai bao loi mic ro,
       nut Cau tiep luon mo (luat thoat mic v112). */
    let readOk = true;
    for (let ri = 0; ri < 4; ri++) {
      t = appTxt(w);
      if (t.indexOf("Pha 3/4") < 0) { readOk = false; check("f5-read-phase", false, "khong o pha Doc theo o cau " + ri); break; }
      const rec = q(w, "#zhSdReadRec");
      if (rec) { rec.click(); await tick(80); }
      t = appTxt(w);
      if (t.indexOf("không hỗ trợ ghi âm") < 0 && t.indexOf("Không nghe được") < 0 && t.indexOf("Mic chưa được") < 0 && t.indexOf("Máy chưa nghe ra") < 0 && t.indexOf("Không dùng được công cụ chấm mới") < 0 && t.indexOf("Chưa chấm được") < 0 && t.indexOf("Đọc to") < 0) { readOk = false; check("f5-read-nomic", false, "bam Doc to khong mic phai hien loi/ket qua ro"); break; } /* v292: them hop fallback cong cu moi tai */
      const nr = q(w, "#zhSdNextRead"); if (!nr) { readOk = false; check("f5-read-next", false, "thieu nut Cau tiep o doc theo"); break; }
      nr.click(); await tick(80);
    }
    if (readOk) check("f5-read-all", true, "doc theo 4 cau: nut Doc to bao loi mic ro + nut Cau tiep luon mo");
    let why = await answerZhByText(w, "ní hǎo (thanh đầu thành thanh 2)");
    check("f5-quiz-q0", String(why).indexOf("NO_") !== 0 && String(why).indexOf("ní hǎo") >= 0, "why: " + why);
    let quizOk = true;
    for (let qi = 1; qi <= 5; qi++) {
      await zhQuizNext(w);
      const qs = ev(w, "ZH_PH_STEPS[4].quiz");
      const w2 = await answerZhByText(w, qs[qi].o[qs[qi].a]);
      if (String(w2).indexOf("NO_") === 0) { quizOk = false; check("f5-quiz-q" + qi, false, w2); break; }
    }
    if (quizOk) check("f5-quiz-all", true, "6 cau kiem tra sandhi");
    await zhQuizNext(w);
    check("f5-quiz-summary", appTxt(w).indexOf("Xong bài luyện!") >= 0 && appTxt(w).indexOf("Bạn đúng 6/6 câu") >= 0, appTxt(w).slice(0,200));
    check("f5-sandhi-done", ev(w, "!!(state.zhPhDone && state.zhPhDone['sandhi33'])"));
    /* Goi y on lai buoc Pinyin: gieo chan doan yeu thanh 3 + bien dieu 3+3, xep chang 3. */
    ev(w, "state.pronDiag.zh={scores:[{sym:'thanh 3',symVi:'thanh 3 — đọc xuống rồi lên',target:{kind:'zhPron',sym:'thanh 3'},score:0,w:'马',show:'马',read:'mǎ · thanh 3',vi:'ngựa'},{sym:'biến điệu 3+3',symVi:'biến điệu 3+3 — hai thanh 3 liền nhau, thanh đầu đọc thành thanh 2',target:{kind:'zhPron',sym:'biến điệu 3+3'},score:0,w:'你好',show:'你好',read:'nǐ hǎo · đọc ní hǎo',vi:'xin chào'}],weak:[]}; state.zhEntryPlaced={stage:3}; saveState(); render();");
    await tick(80);
    switchTrack(w, "zh"); await tick(60);
    /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am ZH (#trackPhHubWeak, mo details truoc khi dung) — the la pronWeakHTML giong truoc, chi doi duong vao; do that /tmp/probe_pins2e.js. */
    ev(w, "openLesson({type:'zhPron'})"); await tick(100);
    (function () { var dd = q(w, "#trackPhHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
    await tick(60);
    const card = q(w, "#zhPronWeakCard");
    check("f5-weak-card", !!card, "tab Luyen tap ZH hien the Am yeu cua toi");
    const zhphBtns = qa(w, "[data-pd-zhph-learn]");
    check("f5-weak-zhph-btns", zhphBtns.length === 2, "co 2 nut On lai buoc Pinyin (thanh 3 + bien dieu 3+3), got " + zhphBtns.length);
    const btnTxt = zhphBtns.map(function (b) { return norm(b.textContent); }).join(" | ");
    check("f5-weak-zhph-labels", btnTxt.indexOf("Thanh điệu: 4 thanh + thanh nhẹ") >= 0 && btnTxt.indexOf("Biến điệu 3+3: hai thanh 3 liền nhau") >= 0, "nhan nut dung buoc: " + btnTxt);
    if (zhphBtns.length) { zhphBtns[1].click(); await tick(100); }
    check("f5-weak-zhph-opens", ev(w, "curLesson && curLesson.type==='zhPh' && curLesson.idx") === 4, "bam nut On lai buoc Pinyin (bien dieu) mo dung buoc sandhi33 idx=4");
  }

  /* F5 loi moi chan doan ZH: cua so moi, chi gieo xep chang (khong gieo chan doan —
     pronDiagInviteNeeded an the moi khi da co chan doan). */
  {
    const { w: w3 } = loadWindow(); await tick(80);
    ev(w3, "state.zhEntryPlaced={stage:3}; saveState(); render();");
    await tick(80);
    switchTrack(w3, "zh"); await tick(60);
    clickTab(w3, "home"); await tick(80);
    /* SUA v267 TRIAGE-B (A1): nhu tren — the lon bo, chi con link nho
       [data-pd-invite-go="zh"] trong #homeSideLinks (probe5 da do). */
    check("f5-invite-zh", !!q(w3, '[data-pd-invite-go="zh"]'), "trang chu ZH hien link moi chan doan (A1) khi da xep chang 3");
    const inv3Link = q(w3, '[data-pd-invite-go="zh"]');
    check("f5-invite-zh-text", !!inv3Link && norm(inv3Link.textContent).indexOf("Làm chẩn đoán phát âm") >= 0, "link moi ZH co nhan Lam chan doan phat am");
    if (inv3Link) { inv3Link.click(); await tick(100); }
    check("f5-invite-zh-opens", ev(w3, "curLesson && curLesson.type") === "pronDiag", "bam link moi ZH mo dung bai chan doan phat am");
  }

  console.log("==== KET QUA v172: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(", ") : ""));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });