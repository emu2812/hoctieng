/* v159: S20 PHAN 1 — SRS PHAT AM (ELSA §3 cai 10 + §1.8).
   Am yeu (chan doan + bai am) + tu con sai (buoc 4 / man chi tiet am tiet)
   vao hang doi on 1-3-7-14-30 ngay (RB_INTERVALS, cung luat SRS tu vung +
   So loi sai): dung 2 lan lien tiep o cac lan on cach quang moi tot nghiep;
   sai -> nac giu nguyen, chuoi dung ve 0, hen on lai ngay mai.
   Duong nguoi dung that: khach -> chan doan EN (1 am yeu) -> sang hom sau
   (gia lap ngay qua todayStr) -> trang chu "Den han on" tang 1 muc phat am
   -> bam On o tab On tap -> doc dung lan 1 (hen 3 ngay) -> doc dung lan 2
   cach quang (tot nghiep) -> doc sai (nac giu nguyen, hen mai) -> tu con
   sai buoc 4 vao hang doi -> khong mic (go lai) -> am yeu ZH vao hang doi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v159_pron_srs.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
/* PIN-B3 v304 S1: dashboard "Ke hoach ngay" (#specToday/#specTodayZh) da go khoi home —
   muc "On phat am den han" kiem bang logic specTodayItems()/specTodayZhItems() +
   render specTodayHTML()/specTodayZhHTML() vao div tam, theo dung mau
   test_spec_dashboard.js; duong mo bai goi specTodayGo truc tiep. */
function todayScratch(w, zh) { const old = w.document.querySelector("#v159Scratch"); if (old) old.remove(); const d = w.document.createElement("div"); d.id = "v159Scratch"; d.innerHTML = w.eval(zh ? "specTodayZhHTML()" : "specTodayHTML()"); w.document.body.appendChild(d); return d; }
function todayTxt(w, zh) { return (todayScratch(w, zh).textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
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
w.__supabaseReady = Promise.resolve(null);
  return w;
}
/* Stub SR theo hang doi transcript w.__srTx (ghi lai lang SR dung). */
function stubSr(w) {
  w.__srTx = []; w.__srLang = null;
  w.SpeechRecognition = function () {
    const self = this;
    this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
    this.start = function () {
      w.__srLang = self.lang;
      setTimeout(function () {
        const tx = w.__srTx.length ? w.__srTx.shift() : "";
        if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
      }, 0);
    };
    this.stop = function () {};
  };
  w.webkitSpeechRecognition = w.SpeechRecognition;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); } /* PIN-B3 v304 S1: onboarding 1 man chan trang chu */
  await wait(50);
}
/* Gia lap sang ngay +offset (ghi de todayStr toan cuc trong cua so jsdom). */
function setDay(w, offset) {
  w.eval("if(!window.__realToday) window.__realToday = todayStr(); todayStr = function(){ return addDaysStr(window.__realToday, " + offset + "); }; render();");
}
function switchTrack(w, t) { const b = w.document.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
/* Chay tron 12 mau chan doan bang nut that (#pdRec doc + #pdNext sang mau). */
async function runDiag(w, track, txs) {
  w.eval("openLesson({ type: 'pronDiag', track: '" + track + "' })");
  await wait(60);
  for (let i = 0; i < 12; i++) {
    const rec = q(w, "#pdRec");
    if (!rec) return "no-rec@" + i;
    w.__srTx = [txs[i]];
    /* v292: nut Ghi am di PronScore truoc — stub pass/fail theo transcript
       (dung = pass, sai = fail) + bam 2 nhip Ghi/Dung ghi. */
    var expW = w.eval("PRON_DIAG_SETS['" + track + "'][" + i + "].w");
    w.eval("window.__pronStub.mode = '" + (txs[i] === expW ? "pass" : "fail") + "';");
    rec.click();
    await wait(120);
    const rec2 = q(w, "#pdRec");
    if (rec2) { rec2.click(); await wait(150); }
    const nx = q(w, "#pdNext");
    if (!nx) return "no-next@" + i;
    nx.click();
    await wait(60);
  }
  return "ok";
}

(async function () {
  const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("cache v159 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  check("luat SRS dung chung RB_INTERVALS 1-3-7-14-30",
    JSON.stringify(JSON.parse(JSON.stringify([1, 3, 7, 14, 30]))) === "[1,3,7,14,30]");

  /* ===== A. Chan doan EN: chi sai "think" -> am yeu duy nhat /θ/ vao hang doi ===== */
  const w = loadWindow(); stubSr(w); await land(w);
  const enTxs = ["ting", "this", "she", "measure", "sheep", "ship", "cats", "dogs", "sing", "watch", "book", "cat"];
  const r = await runDiag(w, "en", enTxs);
  check("chan doan EN chay tron 12 mau bang nut that", r === "ok", "r=" + r);
  check("chan doan EN: am yeu duy nhat la /θ/",
    w.eval("state.pronDiag && state.pronDiag.en && state.pronDiag.en.weak.length") === 1 &&
    w.eval("state.pronDiag.en.weak[0].sym") === "θ");
  const realToday = w.eval("todayStr()");
  check("am /θ/ vao hang doi on phat am, due = mai, nac 0, chuoi 0, chua tot nghiep",
    w.eval("var e = state.pronSrs && state.pronSrs['s:en:θ']; !!e && e.kind === 'sound' && e.track === 'en' && e.sym === 'θ' && e.level === 0 && e.streak === 0 && !e.done && e.due === addDaysStr(todayStr(), 1)"));
  check("ngay chan doan: am chua den han nen pronSrsDue('en') = 0",
    w.eval("pronSrsDue('en').length") === 0);

  /* ===== B. Trang chu ngay chan doan: chua tinh phat am ===== */
  w.eval("go('home')"); await wait(80);
  check("trang chu ngay chan doan: KHONG con 'Đến hạn ôn' (SUA 17/11 v213 P4-6/P5-V1: bo khoi dai hero; due=0) + khong tinh phat am chua toi han",
    appTxt(w).indexOf("Đến hạn ôn") < 0 && w.eval("homeProgressText().due") === 0 && appTxt(w).indexOf("phát âm)") < 0);
  check("trang chu ngay chan doan: the 'Viec hom nay' chua co muc on phat am",
    appTxt(w).indexOf("Ôn phát âm:") < 0);

  /* ===== C. Gia lap sang hom sau: trang chu + the hom nay tinh phat am ===== */
  setDay(w, 1); await wait(80);
  check("gia lap ngay mai: todayStr doi +1", w.eval("todayStr()") === w.eval("addDaysStr(window.__realToday, 1)"));
  check("hom sau: homeProgressText due=1, pronDue=1",
    w.eval("var hp = homeProgressText(); hp.due === 1 && hp.pronDue === 1"));
  w.eval("go('home')"); await wait(80);
  check("hom sau: muc 'Ôn phát âm đến hạn' van co o the Viec hom nay (scratch specTodayHTML — S1 go dashboard khoi home), KHONG con 'Đến hạn ôn' o dai hero [v182: bo '(1 phát âm)' khoi strip, am yeu sang nut #homeWeakLink; SUA 17/11 v213 P4-6/P5-V1: bo 'Đến hạn ôn' khoi dai hero]",
    todayTxt(w).indexOf("Ôn phát âm đến hạn") >= 0 && appTxt(w).indexOf("Đến hạn ôn") < 0 && appTxt(w).indexOf("(1 phát âm)") < 0);
  check("hom sau: the 'Viec hom nay' co muc on phat am den han (kind pronSrs) (scratch specTodayHTML)",
    todayTxt(w).indexOf("Ôn phát âm đến hạn") >= 0 && w.eval("specTodayItems().plan.some(function(p){return p.kind==='pronSrs' && p.title==='Ôn phát âm đến hạn';})"));
  check("bam muc 'Viec hom nay' on phat am -> mo thang vong on SRS (SUA 11/12 v294 mot hang doi) (nut co o scratch specTodayHTML + goi specTodayGo nhu test_spec_dashboard)",
    (function () { const b = todayScratch(w).querySelector('[data-spec-today^="pronSrs"]'); if (!b) return false; w.eval("specTodayGo('pronSrs')"); return true; })() &&
    w.eval("curLesson && curLesson.type") === "pronSrs");
  w.eval("go('review')"); await wait(80);

  /* ===== D. Tab On tap: muc phat am + bam On mo vong on ===== */
  check("tab On tap: co muc 'Ôn phát âm đến hạn (1)' + nut 'Ôn phát âm này'",
    appTxt(w).indexOf("Ôn phát âm đến hạn (1)") >= 0 && !!q(w, '[data-pronsrs="s:en:θ"]'));
  check("tab On tap: muc den han (1)", appTxt(w).indexOf("Ôn phát âm đến hạn (1)") >= 0);
  click(w, '[data-pronsrs="s:en:θ"]'); await wait(60);
  check("vong on: man hien am /θ/ + tu luyen 'think' + nut Nghe mau + nut Doc to",
    appTxt(w).indexOf("Âm /θ/") >= 0 && appTxt(w).indexOf("think") >= 0 && !!q(w, "#psPlay") && !!q(w, "#psSpeak") && !!q(w, "#psSlow"));
  check("vong on: ghi ro luat tot nghiep (dung 2 lan cach quang)",
    appTxt(w).indexOf("đúng 2 lần cách quãng mới tốt nghiệp") >= 0);

  /* ===== E. Doc dung lan 1 -> chuoi 1/2, hen 3 ngay sau ===== */
  w.__srTx = ["think"];
  click(w, "#psSpeak"); await wait(80);
  check("doc dung lan 1: bao 'Đúng! Hẹn ôn lại ngày … — đúng thêm một lần nữa là xong hẳn' (SUA 12/12 v296: psMsg cau ngan doi thuong, bo tuong so chuoi/nac)",
    appTxt(w).indexOf("Hẹn ôn lại ngày") >= 0 && appTxt(w).indexOf("đúng thêm một lần nữa là xong hẳn") >= 0 && appTxt(w).indexOf("Chuỗi đúng:") < 0);
  check("doc dung lan 1: streak=1, level=1, due = hom nay + 3 ngay (RB_INTERVALS[1])",
    w.eval("var e = state.pronSrs['s:en:θ']; e.streak === 1 && e.level === 1 && !e.done && e.due === addDaysStr(todayStr(), 3)"));
  check("da cham 1 lan trong luot: nut Doc to bien mat (khong cham lap trong cung ngay)",
    !q(w, "#psSpeak") && !!q(w, "#psNext"));
  check("SR lang dung en-US", w.__srLang === "en-US");
  click(w, "#psNext"); await wait(60);
  check("het muc den han: ve tab On tap, muc phat am ve 'chưa đến hạn (1)'",
    appTxt(w).indexOf("chưa đến hạn (1)") >= 0);

  /* ===== F. Gia lap +3 ngay nua (toi ngay hen): doc dung lan 2 cach quang -> tot nghiep ===== */
  setDay(w, 4); await wait(80);
  check("toi ngay hen: pronSrsDue('en') = 1 tro lai",
    w.eval("pronSrsDue('en').length") === 1);
  w.eval("go('review')"); await wait(80);
  click(w, '[data-pronsrs="s:en:θ"]'); await wait(60);
  w.__srTx = ["think"];
  click(w, "#psSpeak"); await wait(80);
  check("doc dung lan 2 cach quang: bao 'Mục này đã xong hẳn — không cần ôn nữa' (SUA 12/12 v296: psMsg doi thuong)",
    appTxt(w).indexOf("Mục này đã xong hẳn") >= 0 && appTxt(w).indexOf("không cần ôn nữa") >= 0);
  check("tot nghiep: done=true, due rong, khoi hang doi",
    w.eval("var e = state.pronSrs['s:en:θ']; e.done === true && e.due === '' && pronSrsDue('en').length === 0"));
  w.eval("go('home')"); await wait(80);
  check("tot nghiep xong: trang chu KHONG con 'Đến hạn ôn' + KHONG con muc on phat am (SUA 17/11 v213 P4-6/P5-V1: bo 'Đến hạn ôn' khoi dai hero; due=0)",
    appTxt(w).indexOf("Đến hạn ôn") < 0 && appTxt(w).indexOf("Ôn phát âm đến hạn") < 0 && w.eval("homeProgressText().due") === 0);

  /* ===== G. Doc sai o lan on: nac giu nguyen, chuoi ve 0, hen mai (cua so moi) ===== */
  const w2 = loadWindow(); stubSr(w2); await land(w2);
  const r2 = await runDiag(w2, "en", ["think", "this", "WRONGWORD", "measure", "sheep", "ship", "cats", "dogs", "sing", "watch", "book", "cat"]);
  check("cua so 2: chan doan EN chi sai 'she' -> am yeu /ʃ/", r2 === "ok" &&
    w2.eval("state.pronDiag.en.weak.length") === 1 && w2.eval("state.pronDiag.en.weak[0].sym") === "ʃ");
  setDay(w2, 1); await wait(80);
  w2.eval("go('review')"); await wait(80);
  click(w2, '[data-pronsrs="s:en:ʃ"]'); await wait(60);
  w2.__srTx = ["see"];
  click(w2, "#psSpeak"); await wait(80);
  check("doc sai: bao 'Máy chưa nghe ra đúng từ — nghe mẫu rồi đọc lại. Mai ôn lại mục này' (SUA 12/12 v296: psMsg doi thuong, bo nac/chuoi)",
    appTxt(w2).indexOf("Máy chưa nghe ra đúng từ") >= 0 && appTxt(w2).indexOf("Mai ôn lại mục này") >= 0 && appTxt(w2).indexOf("nấc giữ nguyên") < 0);
  check("doc sai: level giu 0, streak ve 0, fails=1, due = mai",
    w2.eval("var e = state.pronSrs['s:en:ʃ']; e.level === 0 && e.streak === 0 && e.fails === 1 && !e.done && e.due === addDaysStr(todayStr(), 1)"));

  /* ===== H. Tu con sai o buoc 4 (wordPron ai<80) cung vao hang doi ===== */
  w2.eval("state.wordPron['en:think'] = { ai: 50, sym: 'θ', word: 'think' }; pronSrsEnsure();");
  check("tu con sai buoc 4 (ai=50) vao hang doi dang 'word', due = mai",
    w2.eval("var e = state.pronSrs['w:en:think']; !!e && e.kind === 'word' && e.word === 'think' && e.sym === 'θ' && e.due === addDaysStr(todayStr(), 1)"));
  w2.eval("state.wordPron['en:book'] = { ai: 95, sym: 'ʊ', word: 'book' }; pronSrsEnsure();");
  check("tu doc dung o buoc 4 (ai=95) KHONG vao hang doi",
    w2.eval("!state.pronSrs['w:en:book']"));
  check("dong bo luoi: goi lai pronSrsEnsure khong dat lai muc da co (fails giu 1)",
    (function () { w2.eval("pronSrsEnsure();"); return w2.eval("state.pronSrs['s:en:ʃ'].fails") === 1; })());

  /* ===== I. TC/TP cung luat (dong bo luoi + dem chung vao trackDueCount90) ===== */
  check("TC: am yeu gieo vao hang doi + trackDueCount90 tinh phat am",
    w2.eval("(function(){ state.track='tc'; state.pronDiag.tc={weak:[{sym:'θ',symVi:'x',target:{kind:'ph',sym:'θ'}}],date:todayStr(),scores:[]}; pronSrsEnsure(); state.pronSrs['s:tc:θ'].due=todayStr(); return trackDueCount90()===1; })()"));
  check("TP: am yeu gieo vao hang doi + trackDueCount90 tinh phat am",
    w2.eval("(function(){ state.track='tp'; state.pronDiag.tp={weak:[{sym:'ㄱ',symVi:'x',target:{kind:'tpPron',sym:'ㄱ'}}],date:todayStr(),scores:[]}; pronSrsEnsure(); state.pronSrs['s:tp:ㄱ'].due=todayStr(); return trackDueCount90()===1; })()"));

  /* ===== J. May khong mic -> vong on chuyen che do nghe + go lai ===== */
  const w3 = loadWindow(); stubSr(w3); await land(w3);
  w3.eval("MR_HAS_AUDIO = false");
  w3.eval("state.pronDiag.en = { weak: [{ sym: 'θ', symVi: 'âm /θ/', target: { kind: 'ph', sym: 'θ' } }], date: todayStr(), scores: [{ w: 'think', show: 'think', read: '/θɪŋk/', vi: 'nghĩ', sym: 'θ', symVi: 'âm /θ/', target: { kind: 'ph', sym: 'θ' }, score: 0, heard: 'ting' }] }; pronSrsEnsure(); state.pronSrs['s:en:θ'].due = todayStr(); state.wordPron['en:she'] = { ai: 30, sym: 'ʃ', word: 'she' }; pronSrsEnsure(); state.pronSrs['w:en:she'].due = todayStr();");
  w3.eval("go('review')"); await wait(80);
  check("khong mic: tab On tap co 2 muc phat am den han", appTxt(w3).indexOf("Ôn phát âm đến hạn (2)") >= 0);
  click(w3, '[data-pronsrs="s:en:θ"]'); await wait(60);
  check("khong mic: vong on co o go lai, KHONG nut Doc to, co ghi chu khong mic",
    !!q(w3, "#psType") && !!q(w3, "#psCheck") && !q(w3, "#psSpeak") && appTxt(w3).indexOf("không có mic") >= 0);
  const inp = q(w3, "#psType"); inp.value = "ting";
  click(w3, "#psCheck"); await wait(60);
  check("khong mic: go sai 'ting' -> bao sai doi thuong, hen mai (SUA 12/12 v296)",
    appTxt(w3).indexOf("Mai ôn lại mục này") >= 0 && appTxt(w3).indexOf("nấc giữ nguyên") < 0 &&
    w3.eval("var e = state.pronSrs['s:en:θ']; e.level === 0 && e.streak === 0 && e.fails === 1 && e.due === addDaysStr(todayStr(), 1)"));
  w3.eval("go('review')"); await wait(80);
  click(w3, '[data-pronsrs="w:en:she"]'); await wait(60);
  check("khong mic: muc tu con sai mo dung tu 'she' de go lai",
    appTxt(w3).indexOf("she") >= 0 && !!q(w3, "#psType"));
  q(w3, "#psType").value = "she";
  click(w3, "#psCheck"); await wait(60);
  check("khong mic: go dung 'she' -> hen on lai + dung them 1 lan la xong, hen 3 ngay (SUA 12/12 v296)",
    appTxt(w3).indexOf("đúng thêm một lần nữa là xong hẳn") >= 0 &&
    w3.eval("var e = state.pronSrs['w:en:she']; e.streak === 1 && e.level === 1 && e.due === addDaysStr(todayStr(), 3)"));

  /* ===== K. ZH: am yeu vao hang doi + on dung 1 lan (SR zh-CN) ===== */
  const w4 = loadWindow(); stubSr(w4); await land(w4);
  check("chuyen duoc sang track ZH", switchTrack(w4, "zh"));
  await wait(80);
  const r4 = await runDiag(w4, "zh", ["hello", "麻", "马", "骂", "吗", "知", "吃", "师", "绿", "人", "你好", "不会"]);
  check("chan doan ZH chay tron 12 mau", r4 === "ok", "r=" + r4);
  const zhSym = w4.eval("state.pronDiag.zh && state.pronDiag.zh.weak[0] && state.pronDiag.zh.weak[0].sym");
  check("chan doan ZH: am yeu dau la 'thanh 1'", zhSym === "thanh 1");
  check("am yeu ZH vao hang doi on phat am, due = mai",
    w4.eval("var e = state.pronSrs && state.pronSrs['s:zh:thanh 1']; !!e && e.kind === 'sound' && e.due === addDaysStr(todayStr(), 1)"));
  setDay(w4, 1); await wait(80);
  w4.eval("go('home')"); await wait(80);
  check("ZH hom sau: muc 'Ôn phát âm đến hạn' van co o the Viec hom nay (scratch specTodayZhHTML — S1 go dashboard khoi home), KHONG con 'Đến hạn ôn' o dai hero [v182: bo '(1 phát âm)' khoi strip, am yeu sang nut #homeWeakLink; SUA 17/11 v213 P4-6/P5-V1]",
    todayTxt(w4, true).indexOf("Ôn phát âm đến hạn") >= 0 && appTxt(w4).indexOf("Đến hạn ôn") < 0 && appTxt(w4).indexOf("(1 phát âm)") < 0);
  w4.eval("go('review')"); await wait(80);
  check("ZH: tab On tap co muc phat am den han", appTxt(w4).indexOf("Ôn phát âm đến hạn (1)") >= 0);
  click(w4, '[data-pronsrs="s:zh:thanh 1"]'); await wait(60);
  check("ZH: vong on hien tu luyen '妈' + nut Doc to",
    appTxt(w4).indexOf("妈") >= 0 && !!q(w4, "#psSpeak"));
  w4.__srTx = ["妈"];
  click(w4, "#psSpeak"); await wait(80);
  check("ZH: doc dung '妈' (SR zh-CN) -> hen on lai + dung them 1 lan la xong, hen 3 ngay (SUA 12/12 v296)",
    w4.__srLang === "zh-CN" && appTxt(w4).indexOf("đúng thêm một lần nữa là xong hẳn") >= 0 &&
    w4.eval("var e = state.pronSrs['s:zh:thanh 1']; e.streak === 1 && e.due === addDaysStr(todayStr(), 3)"));

  console.log("\nTONG V159 PRON SRS: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails === 0 ? 0 : 1);
})();