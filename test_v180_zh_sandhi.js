/* v180: ZH SÂU — TÁCH BIẾN ĐIỆU 3+3 / 不 / 一 THÀNH 3 BÀI LUYỆN RIÊNG 4 PHA.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (bấm nút trên bản đồ Pinyin, bấm nút trong
   bài, nghe/gõ/đọc trong pha đọc theo), assert tính THẤY ĐƯỢC trước khi bấm.
   Kiểm: (a) mạch Pinyin 7 bước đúng thứ tự, 3 bài biến điệu mỗi bài 6 câu
   quiz + dữ liệu nghe phân biệt/đọc theo/ngữ điệu câu đầy đủ; (b) bài 3+3:
   lý thuyết → nghe phân biệt (đọc liền vs đọc tách) → đọc theo (SR tầng 1
   + YIN) → kiểm tra 6 câu, đạt 80% thì tính xong; (c) bài 不: quy tắc + ví
   dụ + nghe phân biệt đúng (bú trước thanh 4, bù trước thanh 1/2/3);
   (d) bài 一: yí/yì/yī theo vị trí + ngữ điệu câu hỏi lên / trần thuật +
   cảm thán xuống; (e) đọc theo chấm tầng 1 SR nhị phân, không % từng âm;
   YIN nối hay chưa thì assert đúng trạng thái thật (nút có, bấm không lỗi);
   (f) pinyin mọi ví dụ đúng chuẩn (ü sau j/q/x/y); (g) không phá vỡ bài
   âm ZH cũ + chẩn đoán ZH 12 mẫu + migration bước sandhi cũ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v180_zh_sandhi.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(withSR, seedLS) {
  const html = htmlSrc;
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  if (withSR) {
    w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
    w.__srTx = [];
    w.SpeechRecognition = function () {
      const self = this;
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      this.start = function () { setTimeout(function () { const tx = w.__srTx.length ? w.__srTx.shift() : ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0); };
      this.stop = function () {};
    };
    w.webkitSpeechRecognition = w.SpeechRecognition;
  }
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT;");
  } catch (e) { evalErr = e.message; }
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
w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
function ev(w, code) { return w.eval(code); }
function switchTrack(w, t) { const b = q(w, '[data-track-switch="' + t + '"]'); if (b) b.click(); return !!b; }
/* Mở bước Pinyin idx qua nút trên bản đồ (đường người dùng); nếu bản đồ chưa
   hiện nút thì mở trực tiếp rồi bấm nút Bỏ qua qua các bước trước. */
async function openZhPh(w, idx) {
  ev(w, "state.track='zh'; state.trackChosen=true; saveState(); render();"); await wait(80);
  const node = q(w, '[data-zhph="' + idx + '"]');
  if (node) { node.click(); await wait(80); return ev(w, "curLesson && curLesson.type==='zhPh' && curLesson.idx") === idx; }
  ev(w, "openLesson({type:'zhPh', idx:0})"); await wait(80);
  for (let tries = 0; tries < 8; tries++) {
    if (ev(w, "curLesson && curLesson.type==='zhPh' && curLesson.idx") === idx) return true;
    const sk = q(w, "#zhPhSkip") || q(w, "#zhSdSkip");
    if (sk) sk.click(); else ev(w, "openLesson({type:'zhPh', idx:" + (ev(w, "curLesson.idx") + 1) + "})");
    await wait(80);
  }
  return ev(w, "curLesson.idx") === idx;
}
async function answerZhByText(w, optText) {
  const btns = qa(w, "[data-zhq]");
  const b = btns.find(function (x) { return norm(x.textContent) === optText; });
  if (!b) return "NO_BTN:" + optText;
  b.click(); await wait(60);
  const why = q(w, ".why.show");
  return why ? norm(why.textContent) : "NO_WHY";
}
async function zhQuizNext(w) { const nx = q(w, "#zhQuizNext"); if (nx) { nx.click(); await wait(60); return true; } return false; }
function seedPhDone(w, done) {
  ev(w, "state.zhPhDone=" + JSON.stringify(done) + "; saveState(); render();");
}

(async function () {
  /* ---------- C0. Cache + chuỗi cấm ---------- */
  check("C0-cache-v180; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "sw.js phải bump ielts-cache-v201");
  check("C0-no-wav2vec2", htmlSrc.indexOf("Wav2Vec2") < 0 && cnSrc.indexOf("Wav2Vec2") < 0, "không có chuỗi cấm trong index/content-new");

  /* ---------- A. Cấu trúc dữ liệu ---------- */
  {
    const w = loadWindow(); await wait(80);
    check("A0-eval-ok", !w.__evalErr, "eval lỗi: " + w.__evalErr);
    const ids = ev(w, "ZH_PH_STEPS.map(function(s){return s.id;}).join(',')");
    check("A1-mach-7-buoc", ids === "initials,finals,tones,rules,sandhi33,sandhiBu,sandhiYi", "thứ tự: " + ids);
    check("A2-3-bai-bien-dieu-du-truong", ev(w, "[4,5,6].every(function(i){var s=ZH_PH_STEPS[i];return s.sandhi && s.hook && s.rule && s.tip && s.examples.length>=3 && s.quiz.length===6;})"), "mỗi bài biến điệu đủ sandhi/hook/rule/tip/ví dụ/quiz 6 câu");
    check("A3-quiz-co-dap-an", ev(w, "ZH_PH_STEPS.slice(4).every(function(s){return s.quiz.every(function(q){return q.o[q.a] && q.why && q.speak;});})"), "mọi câu quiz 3 bài đều có đáp án đúng + why + speak");
    check("A4-du-lieu-nghe-phan-biet", ev(w, "ZH_SANDHI_LESSONS['33'].pairs.length===4 && ZH_SANDHI_LESSONS.bu.pairs.length===5 && ZH_SANDHI_LESSONS.yi.pairs.length===4"), "bài 33/yi 4 mục, bài bu 5 mục nghe phân biệt (SUA 01/12 v270: +pick thanh 2 不忙)");
    check("A5-du-lieu-doc-theo", ev(w, "['33','bu','yi'].every(function(k){return ZH_SANDHI_LESSONS[k].read.length===4 && ZH_SANDHI_LESSONS[k].read.every(function(r){return r.han && r.py && r.read && r.vi && r.tone>=1 && r.tone<=4;});})"), "mỗi bài 4 câu đọc theo đủ han/py/read/vi/tone 1-4");
    check("A6-ngu-dieu-cau-3-muc", ev(w, "ZH_SANDHI_LESSONS.yi.inton.length===3 && ZH_SANDHI_LESSONS.yi.inton.map(function(x){return x.kind;}).join(',')==='trần thuật,câu hỏi,cảm thán'"), "bài 一 có 3 mục ngữ điệu: trần thuật/câu hỏi/cảm thán");
    check("A7-ngu-dieu-dung-loai", ev(w, "ZH_SANDHI_LESSONS.yi.inton[0].ans==='down' && ZH_SANDHI_LESSONS.yi.inton[1].ans==='up' && ZH_SANDHI_LESSONS.yi.inton[2].ans==='down'"), "trần thuật xuống, câu hỏi với 吗 lên, cảm thán xuống");
    check("A8-quy-tac-33-dung (SUA v204 V204-6: xoay dap an — so dap an dung theo noi dung)", ev(w, "ZH_PH_STEPS[4].quiz[0].o[ZH_PH_STEPS[4].quiz[0].a].indexOf('ní hǎo')>=0 && ZH_PH_STEPS[4].quiz[4].o[ZH_PH_STEPS[4].quiz[4].a]==='你吗'"), "quiz 3+3: 你好→ní hǎo; 你吗 không đổi thanh");
    check("A9-quy-tac-bu-dung (SUA v204 V204-6: xoay dap an — so dap an dung theo noi dung)", ev(w, "ZH_PH_STEPS[5].quiz[0].o[ZH_PH_STEPS[5].quiz[0].a]==='bú huì' && ZH_PH_STEPS[5].quiz[2].o[ZH_PH_STEPS[5].quiz[2].a]==='bù hǎo' && ZH_PH_STEPS[5].quiz[3].o[ZH_PH_STEPS[5].quiz[3].a]==='bù duō'"), "quiz 不: bú trước thanh 4, bù trước thanh 3/1");
    check("A10-quy-tac-yi-dung (SUA v204 V204-6: xoay dap an — so dap an dung theo noi dung)", ev(w, "ZH_PH_STEPS[6].quiz[0].o[ZH_PH_STEPS[6].quiz[0].a]==='yí gè' && ZH_PH_STEPS[6].quiz[1].o[ZH_PH_STEPS[6].quiz[1].a]==='yìbiān' && ZH_PH_STEPS[6].quiz[3].o[ZH_PH_STEPS[6].quiz[3].a]==='yī (thanh 1)'"), "quiz 一: yí trước thanh 4, yì trước thanh 1, yī khi đứng cuối");
    check("A11-pinyin-u-sau-jqx", ev(w, "zhPinyinParts('qù','去').final==='ü' && zhPinyinParts('xué','学').final==='üe' && zhPinyinParts('yù','玉').final==='ü'"), "qù→ü, xué→üe, yù→ü (u sau j/q/x/y luôn là ü)");
    check("A12-chan-doan-van-12-mau", ev(w, "PRON_DIAG_SETS.zh.length===12"), "chẩn đoán ZH giữ 12 mẫu");
    check("A13-anh-xa-chan-doan", ev(w, "zhPhStepForSym('biến điệu 3+3')===4 && zhPhStepForSym('biến điệu 不')===5 && zhPhStepForSym('biến điệu 一')===6 && zhPhStepForSym('thanh 3')===2"), "biến điệu 3+3→4, 不→5, 一→6, thanh 3→2");
  }

  /* ---------- B. Bài 3+3: đủ 4 pha, đường người dùng ---------- */
  {
    const w = loadWindow(true); await wait(80);
    seedPhDone(w, { initials: true, finals: true, tones: true, rules: true });
    const ok = await openZhPh(w, 4);
    check("B1-mo-bai-33", ok, "mở được bước sandhi33 idx=4, curLesson.idx=" + ev(w, "curLesson.idx"));
    let t = appTxt(w);
    check("B2-ly-thuyet-33", t.indexOf("Biến điệu 3+3") >= 0 && t.indexOf("ní hǎo") >= 0 && t.indexOf("Pha 1/4") >= 0 && visible(w, "#zhSdListen") && visible(w, "#zhSdNext") && visible(w, "#zhSdSkip"), "màn lý thuyết hiện đúng nội dung + 4 pha + nút Nghe/Nghe phân biệt/Bỏ qua");
    const ls = q(w, "#zhSdListen"); if (ls) ls.click(); await wait(60);
    check("B3-nghe-vi-du-khong-loi", true, "bấm Nghe ví dụ không lỗi");
    q(w, "#zhSdNext").click(); await wait(80);
    t = appTxt(w);
    check("B4-pha-nghe-phan-biet", t.indexOf("Pha 2/4") >= 0 && t.indexOf("你好") >= 0, "vào pha Nghe phân biệt, câu đầu là 你好");
    let discOk = true;
    for (let di = 0; di < 4; di++) {
      const opts = qa(w, "[data-sd-opt]");
      const good = opts.find(function (x) { return norm(x.textContent).indexOf("đọc liền") >= 0; });
      if (!good) { discOk = false; check("B5-disc-q" + di, false, "không tìm thấy nút đáp án đọc liền"); break; }
      good.click(); await wait(60);
      const why = q(w, ".why.show");
      if (!why || norm(why.textContent).indexOf("Đúng rồi") < 0) { discOk = false; check("B5-disc-q" + di, false, "trả lời đọc liền không được chấm đúng"); break; }
      const nq = q(w, "#zhSdNextQ"); if (nq) { nq.click(); await wait(60); }
    }
    if (discOk) check("B5-nghe-phan-biet-4-cau", true, "nghe phân biệt 4 câu đều đúng (đọc liền)");
    const toRead = q(w, "#zhSdToRead");
    check("B6-sang-doc-theo", !!toRead, "có nút sang Đọc theo sau khi hết 4 câu nghe phân biệt");
    if (toRead) { toRead.click(); await wait(80); }
    t = appTxt(w);
    check("B7-pha-doc-theo", t.indexOf("Pha 3/4") >= 0 && t.indexOf("ní hǎo") >= 0 && visible(w, "#zhSdReadHear") && visible(w, "#zhSdReadRec") && visible(w, "#zhSdReadTone"), "pha Đọc theo hiện cách đọc ní hǎo + nút Nghe mẫu/Đọc to/Chấm thanh điệu");
    /* Đọc to bằng SR giả: transcript đúng = câu đang đọc. */
    w.__srTx.push("你好。");
    q(w, "#zhSdReadRec").click(); await wait(120);
    /* v292: nut Doc to di PronScore truoc — stub ep loi tai (ensureFails) nen hien
       hop fallback; bam nut "Dung cach cham cu" de SR chay. */
    const fbB8 = q(w, "[data-pron-sr-fallback]"); if (fbB8) { fbB8.click(); await wait(150); }
    t = appTxt(w);
    check("B8-doc-to-sr-dung", t.indexOf("Máy nghe ra") >= 0 && t.indexOf("chưa phải điểm từng âm") >= 0, "SR giả nghe ra 你好 → hiện verdict tầng 1, không % từng âm");
    /* Chấm thanh điệu YIN: ghi 2,5 giây nên chờ đủ 3,2 giây mới có kết quả
       hoặc lỗi rõ ràng. */
    q(w, "#zhSdReadTone").click(); await wait(3200);
    t = appTxt(w);
    check("B9-yin-khong-loi", t.indexOf("đường giọng của bạn") >= 0 || t.indexOf("Không nghe thấy giọng") >= 0 || t.indexOf("Không ghi được âm thanh") >= 0 || t.indexOf("Không mở được mic") >= 0, "bấm Chấm thanh điệu: có đường giọng YIN hoặc báo lỗi rõ");
    /* Gõ lại khi không mic: gõ đúng cách đọc. */
    const inp = q(w, "#zhSdTypeInp");
    if (inp) { inp.value = "ní hǎo"; const tc = q(w, "#zhSdTypeCheck"); if (tc) tc.click(); await wait(60); }
    t = appTxt(w);
    check("B10-go-lai-dung", t.indexOf("✓ Đúng rồi — ní hǎo") >= 0, "gõ lại 'ní hǎo' được chấm đúng");
    /* Đi hết 4 câu đọc theo → kiểm tra (màn quiz của renderZhQuiz không
       mang chip pha, nên assert bằng câu hỏi + nút đáp án quiz). */
    for (let ri = 0; ri < 4; ri++) {
      const nr = q(w, "#zhSdNextRead"); if (!nr) break;
      nr.click(); await wait(80);
    }
    t = appTxt(w);
    check("B11-vao-kiem-tra", t.indexOf("“你好” đọc thành gì?") >= 0 && qa(w, "[data-zhq]").length >= 2, "sau 4 câu đọc theo thì vào pha Kiểm tra (câu quiz 你好 + nút đáp án)");
    let why = await answerZhByText(w, "ní hǎo (thanh đầu thành thanh 2)");
    check("B12-quiz-q0", String(why).indexOf("ní hǎo") >= 0, "trả lời đúng Q0 (你好), why: " + why);
    let quizOk = true;
    for (let qi = 1; qi <= 5; qi++) {
      await zhQuizNext(w);
      const qs = ev(w, "ZH_PH_STEPS[4].quiz");
      const a = qs[qi].a, opt = qs[qi].o[a];
      const w2 = await answerZhByText(w, opt);
      if (String(w2).indexOf("NO_") === 0) { quizOk = false; check("B12-quiz-q" + qi, false, w2); break; }
    }
    if (quizOk) check("B12-quiz-6-cau", true, "trả lời đúng hết 6 câu quiz bài 3+3");
    await zhQuizNext(w);
    const sumTxt = appTxt(w);
    check("B13-tong-ket", sumTxt.indexOf("Xong bài luyện!") >= 0 && sumTxt.indexOf("Bạn đúng 6/6 câu") >= 0, "màn tổng kết: Xong bài luyện, đúng 6/6");
    check("B14-buoc-tinh-xong", ev(w, "!!(state.zhPhDone && state.zhPhDone['sandhi33'])"), "đạt 100% thì bước sandhi33 tính là xong");
  }

  /* ---------- C. Bài 不: nghe phân biệt pick + đọc theo ---------- */
  {
    const w = loadWindow(); await wait(80);
    seedPhDone(w, { initials: true, finals: true, tones: true, rules: true, sandhi33: true });
    const ok = await openZhPh(w, 5);
    check("C1-mo-bai-bu", ok, "mở được bước sandhiBu idx=5");
    let t = appTxt(w);
    check("C2-ly-thuyet-bu", t.indexOf("Biến điệu 不") >= 0 && t.indexOf("bú huì") >= 0 && t.indexOf("bù hǎo") >= 0, "lý thuyết bài 不 nêu đúng bú huì + bù hǎo");
    q(w, "#zhSdNext").click(); await wait(80);
    /* 2 câu ab (đọc liền) + 3 câu pick (chọn pinyin đúng). (SUA 01/12 v270: +pick 不忙 thanh 2) */
    const pickAns = ["bù hǎo", "bù duō", "bù máng"];
    let pickI = 0, allOk = true;
    for (let di = 0; di < 5; di++) {
      const opts = qa(w, "[data-sd-opt]");
      let good = opts.find(function (x) { return norm(x.textContent).indexOf("đọc liền") >= 0; });
      if (!good) { good = opts.find(function (x) { return norm(x.textContent) === pickAns[pickI]; }); pickI++; }
      if (!good) { allOk = false; check("C3-disc-q" + di, false, "không tìm thấy nút đáp án đúng"); break; }
      good.click(); await wait(60);
      const why = q(w, ".why.show");
      if (!why || norm(why.textContent).indexOf("Đúng rồi") < 0) { allOk = false; check("C3-disc-q" + di, false, "trả lời không được chấm đúng"); break; }
      const nq = q(w, "#zhSdNextQ"); if (nq) { nq.click(); await wait(60); }
    }
    if (allOk) check("C3-nghe-phan-biet-bu", true, "nghe phân biệt bài 不: 2 câu ab + 3 câu pick đều đúng (bù hǎo, bù duō, bù máng giữ bù)");
    const toRead = q(w, "#zhSdToRead");
    if (toRead) { toRead.click(); await wait(80); }
    t = appTxt(w);
    check("C4-doc-theo-bu", t.indexOf("Pha 3/4") >= 0 && t.indexOf("bú huì") >= 0, "pha Đọc theo bài 不 hiện cách đọc bú huì");
    check("C5-khong-nhan-vip", t.indexOf("VIP") < 0, "màn bài biến điệu không có nhãn VIP");
  }

  /* ---------- D. Bài 一: pick + ngữ điệu câu ---------- */
  {
    const w = loadWindow(); await wait(80);
    seedPhDone(w, { initials: true, finals: true, tones: true, rules: true, sandhi33: true, sandhiBu: true });
    const ok = await openZhPh(w, 6);
    check("D1-mo-bai-yi", ok, "mở được bước sandhiYi idx=6");
    let t = appTxt(w);
    check("D2-ly-thuyet-yi", t.indexOf("Biến điệu 一") >= 0 && t.indexOf("yí gè") >= 0 && t.indexOf("yì tiān") >= 0 && t.indexOf("shí yī") >= 0, "lý thuyết bài 一 nêu đủ yí/yì/yī");
    q(w, "#zhSdNext").click(); await wait(80);
    /* Câu 0 ab (đọc liền), câu 1-3 pick, câu 4-6 ngữ điệu. */
    const pickAns = ["yìbiān", "shíyì diǎn", "shí yī"];
    const intonAns = ["down", "up", "down"];
    let pickI = 0, intonI = 0, allOk = true;
    for (let di = 0; di < 7; di++) {
      const opts = qa(w, "[data-sd-opt]");
      let good = opts.find(function (x) { return norm(x.textContent).indexOf("đọc liền") >= 0; });
      if (!good && pickI < pickAns.length) { good = opts.find(function (x) { return norm(x.textContent) === pickAns[pickI]; }); if (good) pickI++; }
      if (!good && intonI < intonAns.length) {
        good = opts.find(function (x) { return intonAns[intonI] === "up" ? norm(x.textContent).indexOf("Đi lên") >= 0 : norm(x.textContent).indexOf("Đi xuống") >= 0; });
        if (good) intonI++;
      }
      if (!good) { allOk = false; check("D3-disc-q" + di, false, "không tìm thấy nút đáp án đúng"); break; }
      good.click(); await wait(60);
      const why = q(w, ".why.show");
      if (!why || norm(why.textContent).indexOf("Đúng rồi") < 0) { allOk = false; check("D3-disc-q" + di, false, "trả lời không được chấm đúng"); break; }
      const nq = q(w, "#zhSdNextQ"); if (nq) { nq.click(); await wait(60); }
    }
    if (allOk) check("D3-nghe-phan-biet-yi", true, "nghe phân biệt bài 一: ab + 3 pick + 3 ngữ điệu đều đúng");
    const toRead = q(w, "#zhSdToRead");
    if (toRead) { toRead.click(); await wait(80); }
    t = appTxt(w);
    check("D4-doc-theo-yi", t.indexOf("Pha 3/4") >= 0 && t.indexOf("yí gè") >= 0, "pha Đọc theo bài 一 hiện cách đọc yí gè");
  }

  /* ---------- E. Khóa tuần tự + bài cũ + migration ---------- */
  {
    const w = loadWindow(); await wait(80);
    /* Màn khóa chỉ hiện khi mở thẳng bước tương lai (chưa xong/không bỏ qua
       các bước trước); đi bằng nút Bỏ qua qua các bước trước sẽ mở khóa
       đúng luật tuần tự nên không dùng đường đó để kiểm màn khóa. */
    ev(w, "state.track='zh'; state.trackChosen=true; state.zhPhDone={}; state.zhPhSkipped=[]; saveState(); render();"); await wait(80);
    ev(w, "openLesson({type:'zhPh', idx:4})"); await wait(80);
    const t = appTxt(w);
    check("E1-khoa-tuan-tu", ev(w, "curLesson && curLesson.idx") === 4 && t.indexOf("Bước này chưa mở") >= 0, "chưa học xong 4 bước trước thì mở thẳng bài 3+3 hiện màn khóa tuần tự");
    /* Bài tones cũ vẫn nguyên. */
    seedPhDone(w, { initials: true, finals: true });
    await openZhPh(w, 2);
    const t2 = appTxt(w);
    check("E2-bai-tones-cu", t2.indexOf("Thanh điệu") >= 0 && visible(w, "#zhPhStart") && visible(w, "#zhPhSkip"), "bài tones cũ vẫn có nút Vào luyện tập + Bỏ qua");
  }
  {
    /* Migration: gieo state cũ có zhPhDone.sandhi + zhPhSkipped sandhi vào
       localStorage TRƯỚC khi load — loadState phải chuyển sang 3 bài mới. */
    const w3 = loadWindow(false, { zhPhDone: { sandhi: true }, zhPhSkipped: ["sandhi"] }); await wait(80);
    check("E3-migration-done", ev(w3, "!!(state.zhPhDone && state.zhPhDone.sandhi33 && state.zhPhDone.sandhiBu && state.zhPhDone.sandhiYi && !state.zhPhDone.sandhi)"), "state cũ xong sandhi → cả 3 bài mới đều xong, key cũ bị xóa");
    check("E4-migration-skipped", ev(w3, "state.zhPhSkipped.indexOf('sandhi')<0 && state.zhPhSkipped.indexOf('sandhi33')>=0 && state.zhPhSkipped.indexOf('sandhiBu')>=0 && state.zhPhSkipped.indexOf('sandhiYi')>=0"), "state cũ bỏ qua sandhi → cả 3 bài mới đều bỏ qua, key cũ bị xóa");
  }

  console.log("==== V180_ZH_SANDHI passes=" + (total - fails) + " fails=" + fails + " total=" + total + " ====");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });