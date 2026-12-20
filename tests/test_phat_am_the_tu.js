/* Test jsdom dot "Phat am day du cho moi the tu" + 4 bo sung (26/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phat_am_the_tu.js
   Do: 4 thanh phan tren tung mat the (nghe mau, IPA/pinyin, guong + AI cham
   hoac guong + ghi am + bao cho nang cap voi the Trung, khung video ban dia);
   panel ket qua gon (toi da 2 dong hanh dong) + nut Doc lai/Bo qua o thanh duoi;
   thu vien 1 clip dung nhat moi khoa, bo han luu tay; bo cuc the 2 cot;
   khu lap theo luat 1 thong tin 1 lan / man.
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

/* ---- IndexedDB giả (đủ cho mrDb/mrVidAll/mrVidAddFull/mrVidDelete/mrVidClear) ---- */
function makeFakeIDB() {
  const dbs = {};
  function mkReq() {
    const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null };
    r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); };
    r._err = (e) => { r.error = e; setTimeout(() => { if (r.onerror) r.onerror({ target: r }); }, 0); };
    return r;
  }
  function mkStore(st) {
    return {
      getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; },
      add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; },
      delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; },
      clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; },
      openCursor() {
        const r = mkReq(); let i = 0;
        const fire = () => {
          if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); }
          else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); }
        };
        setTimeout(fire, 0); return r;
      },
    };
  }
  function mkDB(rec) {
    return {
      objectStoreNames: { contains: (n) => !!rec.stores[n] },
      createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; },
      transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; },
      close() {},
    };
  }
  return {
    open(name, version) {
      const r = mkReq();
      setTimeout(() => {
        let rec = dbs[name]; const isNew = !rec;
        if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; }
        const db = mkDB(rec); r.result = db;
        if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r });
        if (r.onsuccess) r.onsuccess({ target: r });
      }, 0);
      return r;
    },
  };
}

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  /* v124: stub SR tang 1 chuan — w.__srTx la transcript tra ve, w.__srErr la loi. */
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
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
  w.eval("window.__pronStub.ensureFails = true;"); /* v292: ep duong fallback SR cu */
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function barBtn(w, label) {
  return qa(w, "#bottombar [data-bar-result]").find((b) => (b.textContent || "").includes(label));
}
function openPronTable(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const b = qa(w, ".ph-btn").find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click(); return b;
}

/* v120: nut Phat am chi o buoc phat am (buoc 4) — di den buoc 4 bang nut that. */
function answerChoiceEn(w, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, " + pos + ", " + step + ").a;})()");
  const btn = w.document.querySelector('[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}
async function toStep4En(w) {
  click(w, "#vocabHeardNext"); await tick(60);
  answerChoiceEn(w, 0, 1); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
  answerChoiceEn(w, 0, 2); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
}
function answerChoiceZh(w, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('zh', ZH_STARTER.cards[0], ZH_STARTER.cards, " + pos + ", " + step + ").a;})()");
  const btn = w.document.querySelector('[data-zhchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng zhchoice=" + a);
  btn.click();
  return a;
}
async function toStep4Zh(w) {
  click(w, "#zhHeardNext"); await tick(60);
  answerChoiceZh(w, 0, 1); await tick(60);
  click(w, "#zhChoiceNext"); await tick(60);
  answerChoiceZh(w, 0, 2); await tick(60);
  click(w, "#zhChoiceNext"); await tick(60);
}
async function main() {
  /* ============ A: thẻ bài học tiếng Anh — đủ 4 thành phần + bố cục ============ */
  console.log("\n== A: thẻ Anh ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const ipa = w.eval("__TEST_CONTENT.vocab[0].cards[0].ipa");
    const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
    const band = w.eval("__TEST_CONTENT.vocab[0].band");
    const mainTxt = txt(w, ".vocab-main") || "";
    check("A1 thẻ Anh: từ + IPA + nghĩa đủ trong cột trái", txt(w, "#cardBig") === word && mainTxt.includes(ipa) && mainTxt.includes(vi), "big=" + txt(w, "#cardBig") + " main=" + mainTxt.slice(0, 120));
    check("A2 (v120) thẻ Anh buoc 1: có nút Nghe, KHONG co nut Phat am (Phat am chi o buoc phat am)", !!w.document.querySelector("#btnSpeak") && !w.document.querySelector("#btnPronounce"));
    check("A3 thẻ Anh: có slot gương + vùng kết quả trong cột phải", !!w.document.querySelector("#vocabCheckSlot") && !!w.document.querySelector("#vocabCheckResult") && !!w.document.querySelector(".vocab-pron #vocabCheckSlot"));
    const yg = w.document.querySelector("#ygBox");
    check("A4 thẻ Anh: khung video bản địa đúng từ + ngôn ngữ english", !!yg && yg.dataset.nativeWord === word && yg.dataset.nativeLang === "english" && !!w.document.querySelector("#ygLoadBtn"), yg ? yg.dataset.nativeWord + "/" + yg.dataset.nativeLang : "không có ygBox");
    const order = qa(w, ".vocab-layout > *").map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : (el.className || "").includes("vocab-foot") ? "foot" : (el.querySelector && el.querySelector("[data-photoentry]")) ? "photo" : (el.className || "").includes("mr-lib-section") ? "lib" : el.tagName === "DETAILS" ? "more" : "?");
    check("A5 thứ tự DOM (v120): nội dung trái → cột phát âm phải → nút hành động (chan the + khoi Them da BO HAN)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions"]), JSON.stringify(order));
    check("A6 (v120) tien do chuyen len thanh tren: co nut X + thanh tien do 1/20 (5%), KHONG con chan the (#cardCounter/#vocabRound da bo)", !!w.document.querySelector("#vkCloseBtn") && !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5" && !w.document.querySelector("#cardCounter") && !w.document.querySelector("#vocabRound"), "valuenow=" + ((w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow")));
    check("A7 cột phụ bài học đã bỏ: không còn lesson-side / sideRoadmap / sideReview", !w.document.querySelector(".lesson-side") && !w.document.querySelector("#sideRoadmap") && !w.document.querySelector("#sideReview"));
    const appTxt = txt(w, "#app") || "";
    check("A8 màn thẻ không còn chữ lưu tay / Lưu video mẫu", !appTxt.includes("Video lưu tay") && !appTxt.includes("Lưu video mẫu") && !appTxt.includes("lưu tay"));
    check("A9 (v120) band KHONG xuat hien tren man the toi gian (tieu de phu + tom tat bai da bo)", band ? (appTxt.split(band).length - 1 === 0) : true, "band=" + band + " count=" + (band ? appTxt.split(band).length - 1 : "?"));
  }

  /* ============ B: buoc 4 tang 1 + guong rieng (v124) ============
     Nut Phat am (#btnPronounce) nay CHI la guong (chi camera, khong mic,
     khong cham, khong mo phien VK); cham o buoc 4 chi qua nut Doc to tang 1
     (#enT1Rec, chi mic, SR nhi phan, khong %). Doc dung -> "Da doc ✓" +
     nut Tiep tuc (khong tu sang buoc go); doc sai -> van co nut Tiep tuc
     + bam lai Doc to de doc lai. Panel ket qua cu (#vocabCheckResult)
     khong con diem % nao. */
  console.log("\n== B: buoc 4 tang 1 + guong rieng (v124) ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    await toStep4En(w);
    /* B1: bam nut Phat am (guong) chi mo slot soi quy dao — KHONG mo phien
       cham (VK.active van false), khong "Da doc ✓", khong nut Tiep tuc. */
    await tick(150);
    check("B1 (v124; SUA 11/12 v294: guong thuong truc the tu da bo QT-34, guong chi o man cum/cau bai am): the tu buoc 4 KHONG nut guong, KHONG mo phien cham (VK.active=false), chua qua the", !w.document.querySelector("#btnPronounce") && w.eval("VK.active") === false && txt(w, "#cardBig") === first && !w.document.querySelector("#vocabPronNext"));
    /* B2: doc dung bang tang 1 — transcript = chinh tu tren the (#cardBig). */
    w.__srTx = first; w.__srErr = undefined;
    click(w, "#enT1Rec");
    await tick(150);
    const res = txt(w, "#enT1Res") || "";
    check("B2 (v124) doc dung tang 1: '✓ Máy nghe ra đúng từ' + ten tu, khong %, co 'Đã đọc ✓' + nut Tiep tuc, wordPron ai=100", res.includes("✓ Máy nghe ra đúng từ") && res.includes(first) && !res.includes("%") && (txt(w, "#app") || "").includes("Đã đọc ✓") && !!w.document.querySelector("#vocabPronNext") && w.eval("(function(){ var wp = state.wordPron || {}; for (var k in wp) if (wp[k] && wp[k].word === " + JSON.stringify(first) + " && wp[k].ai === 100 && wp[k].sym === '') return true; return false; })()") === true, "res=" + res.slice(0, 200));
    const resOld = txt(w, "#vocabCheckResult") || "";
    check("B3 (v124) panel ket qua cu KHONG con diem so: #vocabCheckResult khong co '%' hay '/100'", !resOld.includes("%") && !resOld.includes("/100"), resOld.slice(0, 200));
    check("B4 panel KHÔNG còn nút Đọc lại/Bỏ qua trong panel", !w.document.querySelector("#vocabCheckResult .vocab-retry") && !w.document.querySelector("#vocabCheckResult .vocab-skip"));
    check("B5 (v124; SUA 11/12 v294: guong the tu da bo) thanh duoi AN (0 nut bar-result) + trong the KHONG nut guong + 'Tiếp tục →', KHONG co nut Bo qua", qa(w, "#bottombar [data-bar-result]").length === 0 && !w.document.querySelector("#btnPronounce") && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabSkipBtn"), "bar=" + (txt(w, "#bottombar") || ""));
    /* B6: doc lai — bam lai nut Doc to tang 1 voi transcript sai: van o
       buoc 4, van the cu, van co nut Tiep tuc (khong ket, khong khoa). */
    w.__srTx = "zzzqqq";
    click(w, "#enT1Rec");
    await tick(150);
    check("B6 (v124) bấm lại 'Đọc to' với từ sai: '✗ Máy chưa nghe ra', vẫn ở bước 4, vẫn thẻ cũ, vẫn có 'Tiếp tục →'", (txt(w, "#enT1Res") || "").includes("✗ Máy chưa nghe ra") && txt(w, "#cardBig") === first && !w.document.querySelector("#vocabTypeInp") && !!w.document.querySelector("#vocabPronNext"));
    const xpBeforeNext = w.eval("state.xp");
    w.document.querySelector("#vocabPronNext").click();
    await tick(60);
    check("B7 (v120) bam 'Tiếp tục →': sang buoc 5 (o go xuat hien, tu bi che '···'), chua xong the, khong +XP", !!w.document.querySelector("#vocabTypeInp") && txt(w, "#cardBig") === "···" && w.eval("(state.pos['vocab:0'] || 0)") === 0 && w.eval("state.xp") === xpBeforeNext, "pos=" + w.eval("state.pos['vocab:0']"));
    check("B8 (v120) khong co the nao vao dien bo qua (vocabSkipped rong — nut Bo qua da bo)", (w.eval("state.vocabSkipped") || []).length === 0, JSON.stringify(w.eval("state.vocabSkipped")));
  }

  /* ============ C: thẻ đến hạn tab Ôn tập — nút Nghe ============ */
  console.log("\n== C: thẻ ôn tập ==");
  {
    const { w } = loadWindow();
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.speechSynthesis = { cancel() {}, speak(u) { w.__spoken = u; }, getVoices() { return []; } };
    w.eval("state.cards = {'s0:0': {box: 0, due: '2000-01-01'}}; go('review');");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    /* SUA 28/10 (L10): danh sach den han test-truoc-hien-sau — khong con nut Nghe/Phat am
       trong danh sach (nghe la lo dap an); chi co nut "Bat dau on the nay" mo man test 1 the. */
    check("C1 thẻ đến hạn có nút Bắt đầu ôn thẻ này, không còn nút Nghe/Phát âm trong danh sách", !!w.document.querySelector("[data-card-review='s0:0']") && !w.document.querySelector("[data-card-listen='s0:0']") && !w.document.querySelector("[data-card-speak='s0:0']"));
    click(w, "[data-card-review='s0:0']");
    w.eval("curLesson.rc.kind = 'listen'; render();");
    w.document.querySelector("#rcListen").click();
    check("C2 bấm Nghe ở câu nghe của màn ôn 1 thẻ: đọc đúng từ bằng giọng en-GB", !!w.__spoken && w.__spoken.text === word && w.__spoken.lang === "en-GB", w.__spoken ? w.__spoken.text + "/" + w.__spoken.lang : "không đọc");
    check("C3 luồng ôn tập KHÔNG có nút Bỏ qua mới", !w.document.querySelector("#app .vocab-skip") && !barBtn(w, "Bỏ qua thẻ này"));
  }

  /* ============ D: thẻ từ track Trung ============ */
  console.log("\n== D: thẻ Trung ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    const han = w.eval("ZH_STARTER.cards[0].han");
    const pinyin = w.eval("ZH_STARTER.cards[0].pinyin");
    check("D1 thẻ Trung: chữ Hán + pinyin + nghĩa đủ", txt(w, "#zhCardHan") === han && (txt(w, ".vocab-main") || "").includes(pinyin), "han=" + txt(w, "#zhCardHan"));
    check("D2 (v120) thẻ Trung buoc 1: có nút Nghe, KHONG co nut Soi gương (chi o buoc phat am)", !!w.document.querySelector("#zhListen") && !w.document.querySelector("#zhMirrorBtn"));
    check("D3 thẻ Trung: có slot gương + vùng kết quả + khung video bản địa chinese", !!w.document.querySelector("#zhMirrorSlot") && !!w.document.querySelector("#zhMirrorResult") && w.document.querySelector("#ygBox") && w.document.querySelector("#ygBox").dataset.nativeLang === "chinese" && w.document.querySelector("#ygBox").dataset.nativeWord === han);
    const order = qa(w, ".vocab-layout > *").map((el) => (el.className || "").includes("vocab-main") ? "main" : (el.className || "").includes("vocab-pron") ? "pron" : (el.className || "").includes("vocab-actions") ? "actions" : el.id === "zhStrokeArea" ? "zhStrokeArea" : (el.className || "").includes("vocab-foot") ? "foot" : (el.querySelector && el.querySelector("[data-photoentry]")) ? "photo" : el.tagName === "DETAILS" ? "more" : "?");
    /* SUA 28/10: the Trung co them khoang tap viet (zhStrokeArea) sau hang nut — muc rieng cua tieng Trung, da duoc test_got_chu_phat_am (GIU) chot cau truc. Thu tu cot loi main → pron → actions van giu, foot cuoi cung. SUA 02/11 D4: tra tu/danh dau kho gom vao details 'Thêm' giua actions va zhStrokeArea. v118: nut 'Chup anh them tu' doi xuong duoi the (sau foot). */
    check("D4 thẻ Trung cùng bố cục (v120): nội dung → cột phát âm → nút hành động → khoảng tập viết (khoi Them + chan the da BO HAN)", JSON.stringify(order) === JSON.stringify(["main", "pron", "actions", "zhStrokeArea"]), JSON.stringify(order));
    await toStep4Zh(w);
    check("D4b (v124) buoc 4: nut Soi gương CO (nut phu, khong btn-primary) + nut Doc to tang 1 (#zhT1Rec) la nut chinh", !!w.document.querySelector("#zhMirrorBtn") && (w.document.querySelector("#zhMirrorBtn").className || "").indexOf("btn-primary") < 0 && !!w.document.querySelector("#zhT1Rec") && (w.document.querySelector("#zhT1Rec").className || "").indexOf("btn-primary") >= 0);
    click(w, "#zhMirrorBtn");
    await tick(200);
    check("D5 bấm Soi gương: slot gương hiện, ghi rõ đang tập chữ nào", w.document.querySelector("#zhMirrorSlot").style.display === "block" && (txt(w, "#zhMirrorSlot") || "").includes(han), "slot=" + (txt(w, "#zhMirrorSlot") || "").slice(0, 120));
    w.eval("mrFinishAudio(document.querySelector('#zhMirrorSlot'))");
    const zr = txt(w, "#zhMirrorResult") || "";
    check("D6 kết thúc ghi âm Trung không có bản ghi: báo chưa ghi được âm thanh, KHÔNG có điểm AI (LẬT CÓ CHỦ Ý v5 27/10/2026 — v5 đã nối AI chấm zh nên không còn chữ chờ nâng cấp; nửa an toàn 'không điểm AI' giữ nguyên)", zr.includes("Chưa ghi được âm thanh") && !zr.includes("Điểm tiếng (AI chấm)") && !zr.includes("đang chờ nâng cấp"), zr.slice(0, 200));
  }

  /* ============ E: thư viện 1 clip/khóa, bỏ hẳn lưu tay (v124) ============
     v124: guong KHONG ra diem — mrSaveSessionClip luu score:null, clip MOI
     NHAT thay clip cu cung khoa (khong so sanh diem nua); mrPruneLibBest
     giu 1 clip moi nhat moi khoa, xoa ban ghi luu tay cu (khong auto). */
  console.log("\n== E: thư viện video ==");
  {
    const { w } = loadWindow();
    w.eval("VK.active = false; MR.sym = 'a';");
    await w.eval("mrSaveSessionClip(null, null, 85, 'shot1', 'moment')");
    await tick(150);
    let list = await w.eval("mrVidAll()");
    check("E1 (v124) clip đầu được lưu, khong co diem guong (score=null)", list.length === 1 && list[0].score === null && list[0].shot === "shot1", JSON.stringify(list.map((v) => v.score)));
    w.eval("MR.sessionMoment = null;");
    await w.eval("mrSaveSessionClip(null, null, 90, 'shot2', 'moment')");
    await tick(150);
    list = await w.eval("mrVidAll()");
    check("E2 (v124) clip mới THAY clip cũ — vẫn 1 clip/khóa, lay shot moi nhat (khong so diem)", list.length === 1 && list[0].shot === "shot2" && list[0].score === null, JSON.stringify(list.map((v) => v.shot)));
    w.eval("MR.sessionMoment = null;");
    await w.eval("mrSaveSessionClip(null, null, 80, 'shot3', 'moment')");
    await tick(150);
    list = await w.eval("mrVidAll()");
    check("E3 (v124) clip mới THẤP ĐIỂM CŨNG THAY clip cũ (mới nhất thắng, guong khong cham diem)", list.length === 1 && list[0].shot === "shot3" && list[0].score === null, JSON.stringify(list.map((v) => v.shot)));
    await w.eval("mrVidAddFull({key:'a', sym:'a', auto:false, kind:'video', score:null, ts:1, shot:''})");
    await w.eval("mrVidAddFull({key:'b', sym:'b', auto:true, kind:'moment', score:85, ts:2, shot:''})");
    await w.eval("mrVidAddFull({key:'b', sym:'b', auto:true, kind:'moment', score:95, ts:3, shot:''})");
    await tick(150);
    await w.eval("mrPruneLibBest()");
    await tick(250);
    list = await w.eval("mrVidAll()");
    const byKey = {};
    list.forEach((v) => { byKey[v.key || v.sym] = (byKey[v.key || v.sym] || []).concat(v.score); });
    check("E4 (v124) dọn kho: mỗi khóa 1 clip MỚI NHẤT, clip lưu tay cũ bị xóa", list.length === 2 && byKey.a && byKey.a[0] === null && byKey.b && byKey.b[0] === 95, JSON.stringify(byKey));
    /* v113 B-V10: thu vien video mau da CAT khoi man the tu — chi con tren
       man phat am (renderPronLesson). Mo man phat am thay vi mo bai tu vung. */
    openPronTable(w);
    openSound(w, "m");
    const sec = w.document.querySelector(".mr-lib-section");
    await tick(200);
    check("E5 (SUA 11/12 v294: thu vien/xoa video da bo khoi man bai QT-34; kho clip IndexedDB van don o E1-E4) man phat am KHONG con .mr-lib-section", !sec);
    check("E6 DOM không còn nút lưu tay / ghi chú lưu tay", !w.document.querySelector(".mr-save") && !w.document.querySelector(".mr-save-note"));
  }

  /* ============ F: khung video bản địa (YouGlish, stub YG) ============ */
  console.log("\n== F: video bản địa ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    w.YG = { Widget: function (el, opts) { this.el = el; this.opts = opts; const self = this; this.fetch = function (q, l) { self.q = q; self.l = l; if (opts.events && opts.events.onFetchDone) opts.events.onFetchDone({ totalResult: 7, query: q, lang: l }); }; } };
    w.eval("window.__YG_WIDGET = null;");
    click(w, "#ygLoadBtn");
    const got = w.eval("YG_WIDGET");
    check("F1 bấm xem video: widget tìm đúng từ + ngôn ngữ english", !!got && got.q === word && got.l === "english", got ? got.q + "/" + got.l : "không tạo widget");
    check("F2 widget bật chế độ hạn chế, không tự phát, có phụ đề + điều khiển", !!got && got.opts.restrictionMode === 1 && got.opts.autoStart === 0 && (got.opts.components & 8) !== 0 && (got.opts.components & 64) !== 0, got ? JSON.stringify(got.opts) : "?");
    check("F3 (v118) có kết quả thì trạng thái KHÔNG báo số kết quả lan man (chi bao clip phat am, khong bia clip)", (txt(w, "#ygBox .yg-status") || "").includes("Video người bản địa nói từ này") && !(txt(w, "#ygBox .yg-status") || "").includes("kết quả"), txt(w, "#ygBox .yg-status"));
    check("F4 (v118) khung KHONG con dong Powered by YouGlish tren the (ghi chu nguon van o tab Huong dan)", !(txt(w, "#ygBox") || "").includes("Powered by YouGlish.com"));
  }

  /* ============ G: panel gọn mặt bài luyện âm (v122: kết quả ở khối tầng 1) ============ */
  console.log("\n== G: panel luyện âm ==");
  {
    const { w } = loadWindow();
    openPronTable(w);
    openSound(w, "m");
    check("G1 khung tập luyện âm không còn nút lưu tay", !w.document.querySelector("#phPracticeSlot .mr-save"));
    // v122: panel kết quả AI/gương cũ (#phPracticeResult/#phPassStatus) đã gỡ
    // khỏi bài âm; kết quả đọc to hiện ở khối tầng 1 màn Từ đơn (nhị phân,
    // không % giả, không đoạn "Chưa đạt chuẩn: ..." dài).
    w.SpeechRecognition = function () {
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      const self = this;
      this.start = function () {
        const tx = ((w.__diagTx || []).shift() || "");
        setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
      };
    };
    w.eval("curLesson.sub=4; render()"); /* SUA 11/12 v294: chip buoc da bo khoi man bai, vao thang man doc neo+tu sub4 */
    await tick(60);
    w.__diagTx = ["men"];
    w.document.querySelector('[data-p3-rec="w"]').click();
    await tick(120);
    /* v292: nut Doc to di PronScore truoc — stub ep loi tai (ensureFails) nen hien
       hop fallback; bam nut "Dung cach cham cu" de SR chay. */
    const fbG2 = w.document.querySelector("[data-pron-sr-fallback]"); if (fbG2) { fbG2.click(); await tick(150); }
    const res = txt(w, "#p3res-w") || "";
    check("G2 khối tầng 1 gọn: verdict nhị phân 'Máy chưa nghe ra' + từ nghe được, không % giả, không lặp đoạn 'Chưa đạt chuẩn: ...' dài", res.includes("Máy chưa nghe ra") && res.includes("men") && res.includes("chưa phải điểm từng âm") && !res.includes("%") && !res.includes("Chưa đạt chuẩn:"), res.slice(0, 200));
    check("G3 sau khi đọc sai (SUA 11/12 v294: tu ghi-so chi o cum/cau, bo o tu don): vẫn có nút Đọc to để thử lại, KHONG nut tu ghi giong o tu don", !!w.document.querySelector('[data-p3-rec="w"]') && !w.document.querySelector('[data-t1-selfrec="w"]'));
    w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
    check("G4 nút Bỏ qua âm này lên thanh dưới, không còn #phSkipBtn trong màn", !w.document.querySelector("#phSkipBtn") && !!barBtn(w, "Bỏ qua âm này"));
    barBtn(w, "Bỏ qua âm này").click();
    check("G5 bấm Bỏ qua âm: sang âm khác, âm cũ chưa xong + vào danh sách bỏ qua", w.eval("curLesson.sound") !== "m" && (w.eval("state.phSkipped") || []).includes("m") && w.eval("!!state.phDone['m']") === false, "sound=" + w.eval("curLesson.sound"));
    check("G6 sang âm mới thì nút thanh dưới đã dọn (không sót nút bài cũ)", qa(w, "#bottombar [data-bar-result]").length === 0);
  }

  /* ============ H: khử lặp các màn chính ============ */
  console.log("\n== H: khử lặp ==");
  {
    const { w } = loadWindow();
    w.eval("go('review');");
    const appTxt = txt(w, "#app") || "";
    check("H1 màn Ôn tập trống (khách mới): câu 'Chưa có gì để ôn' chỉ 1 lần (v170 V7)", appTxt.split("Chưa có gì để ôn").length - 1 === 1, appTxt.slice(0, 200));
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const appTxt2 = txt(w, "#app") || "";
    /* v108c: HOAN B2 — ghi chu "Buoc 4/5 doc lai..." la thong tin DUNG cua the
       (chan the .vocab-foot), khong phai thong tin thua theo buoc: G4h/R2d khoa
       no hien ngay tu buoc 1 (the tu CHI AI cham, doc trong luc soi guong).
       Chi dong diem lan gan nhat (lastPronLine) moi chi hien o buoc 4. */
    check("H2 (v118) cau huong dan Phat am KHONG con tren the (don ve tab Huong dan, the chi giu 1 chi so)", appTxt2.split("Bước 4/5 đọc lại: soi gương + AI chấm từng âm").length - 1 === 0, appTxt2.slice(0, 200));
    check("H3 không còn nút điều hướng lặp ở cột phụ trên mọi màn bài học", !w.document.querySelector("#sideRoadmap") && !w.document.querySelector("#sideReview"));
  }

  /* ============ I: cầu nối HSK 2–3 (câu chữ khớp hành vi) ============ */
  console.log("\n== I: cầu nối HSK ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhEntry', quiz:true, qi:16, score:5, picked:-1, finished:false, wrong:[]})");
    const t = txt(w, "#app") || "";
    check("I1 xếp chặng 2: kết quả nói tới bộ từ gần nhất (học nối)", t.includes("bộ từ gần nhất") && t.includes("chặng 2"), t.slice(0, 300));
    check("I2 không còn câu cũ 'ôn lại mạch pinyin chặng 1'", !t.includes("ôn lại mạch pinyin chặng 1"), t.slice(0, 300));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
