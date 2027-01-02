// v93 — PHAT AM KIEU ELSA (Chặng 3).
// Kiem khung ELSA moi:
//  - 44 am EN: moi am co video rieng + mo ta + hint khau hinh; khong am nao
//    thieu du lieu (neu thieu thi verdict phai ghi "can doi chieu giao trinh").
//  - % theo tung tu tu ket qua AI (100 neu nghe dung; <100 la uoc luong tu
//    ban ghi, khong phai % rieng cua may chu); khong co ket qua AI -> null.
//  - Loi theo tung am: Correct/Almost/Incorrect (+ "Chua do duoc" khi chua
//    co ket qua AI), kem huong dan dat luoi/ha mieng bang tieng Viet.
//  - Loi theo tung am tiet tieng Trung tu words[] + toneIssues[].
//  - Chuan dat 80: chi dat khi AI >= 80 VA guong >= 80; thieu mot trong hai
//    thi khong tinh dat. v122: khoa tuan tu phat am da BO — mo het 44 am.
//  - The tu vung EN + ZH mang du bo phat am + dong diem lan gan nhat
//    (chi hien khi do duoc, khong bia diem).
//  - Trinh duyet khong co nhan giong -> hien ro "chua do duoc tren may nay".
//  - sw.js da bump ielts-cache-v168.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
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
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // SUA r2 v304: loader ve cay that
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); // SUA r2 v304: loader ve cay that
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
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
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function tick(ms) { return new Promise(r => setTimeout(r, ms)); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function openPron(w) {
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

async function main() {
  /* ============ A: du lieu 44 am — du video + mo ta + hint khau hinh ============ */
  console.log("\n== A: du lieu 44 am ==");
  {
    const w = loadWindow();
    const n = w.eval("phAllOrder().length");
    check("A1 du 44 am", n === 44, "found " + n);
    const missing = w.eval("phAllOrder().filter(function(s){ var e = phEntry(s); var m = RB_MIRROR_TARGETS[s]; return !e || !e.w || !e.vid || !e.ex || !m || !m.hint; })");
    check("A2 moi am co tu vi du + video rieng + mo ta + hint khau hinh", missing.length === 0, JSON.stringify(missing));
    const vids = w.eval("phAllOrder().map(function(s){ return phEntry(s).vid; })");
    check("A3 44 video rieng biet (khong dung chung clip)", new Set(vids).size === 44, "distinct=" + new Set(vids).size);
    const noFallback = w.eval("phAllOrder().filter(function(s){ var v = elsaSoundVerdict(s, phEntry(s).w, null); return v.guide.join(' ').indexOf('cần đối chiếu giáo trình') >= 0; })");
    check("A4 huong dan sua am nao cung co du lieu that (khong am nao roi ve 'can doi chieu giao trinh')", noFallback.length === 0, JSON.stringify(noFallback));
    const noVidNote = w.eval("phAllOrder().filter(function(s){ return (RB_PH_ALL_EXAMPLES[s]||'') === ''; })");
    check("A5 moi am co tu vi du de AI doi chieu", noVidNote.length === 0, JSON.stringify(noVidNote));
  }

  /* ============ B: ham thuan ELSA ============ */
  console.log("\n== B: ham thuan ELSA ==");
  {
    const w = loadWindow();
    check("B1 elsaLev: giong het nhau = 1", w.eval("elsaLev('man','man')") === 1);
    check("B2 elsaLev: khac han ~ 0", w.eval("elsaLev('a','zzzzzz')") < 0.2, "got " + w.eval("elsaLev('a','zzzzzz')"));
    check("B3 elsaLev: rong = 0, ca hai rong = 1", w.eval("elsaLev('','x')") === 0 && w.eval("elsaLev('','')") === 1);
    check("B4 elsaWordPct: AI nghe dung tu -> 100%", w.eval("elsaWordPct('man', {words:[{word:'man',ok:true}], issues:[], transcript:'man'}).pct") === 100);
    check("B5 elsaWordPct: nghe sai 'men' thay 'man' -> uoc luong 67%, khong phai 0/100", w.eval("elsaWordPct('man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men'}).pct") === 67, "got " + w.eval("elsaWordPct('man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men'}).pct"));
    check("B6 elsaWordPct: khong co ket qua AI -> null (khong bia %)", w.eval("elsaWordPct('man', null).pct") === null);
    check("B7 elsaWordPct: nghe dung thi method 'ai', uoc luong thi 'est'", w.eval("elsaWordPct('man', {words:[{word:'man',ok:true}], issues:[], transcript:'man'}).method") === "ai" && w.eval("elsaWordPct('man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men'}).method") === "est");
    const vCorrect = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:true}], issues:[], transcript:'man', score: 90})");
    check("B8 verdict: AI nghe dung tu -> Correct", vCorrect.level === "correct" && vCorrect.label.indexOf("Đúng") >= 0, JSON.stringify(vCorrect));
    const vWrongSound = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men',sound:'æ'}], transcript:'men', score: 30})");
    check("B9 verdict: may chu dinh vi loi dung o am /æ/ (sound == sym) -> Incorrect", vWrongSound.level === "incorrect" && vWrongSound.heard.indexOf("/æ/") >= 0, JSON.stringify(vWrongSound));
    const vElsewhere = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men',sound:'e'}], transcript:'men', score: 30})");
    check("B9b verdict: loi dinh vi o am khac /e/ (sound != sym) -> am nay Đúng + ghi ro loi o /e/", vElsewhere.level === "correct" && vElsewhere.heard.indexOf("/e/") >= 0, JSON.stringify(vElsewhere));
    const vAlmost = w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men', score: 70})");
    check("B10 verdict: nghe sai nhung gan (AI 70) -> Almost", vAlmost.level === "almost", JSON.stringify(vAlmost));
    const vNone = w.eval("elsaSoundVerdict('æ', 'man', null)");
    check("B11 verdict: chua co ket qua AI -> 'Chưa đo được', khong ket luan sai", vNone.level === "none" && vNone.label.indexOf("Chưa đo được") >= 0, JSON.stringify(vNone));
    check("B12 verdict nao cung co huong dan dat luoi/ha mieng tieng Viet", w.eval("elsaSoundVerdict('æ', 'man', {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men',sound:'e'}], transcript:'men', score: 30}).guide.join(' ')").includes("Nhìn miệng:") && w.eval("elsaSoundVerdict('æ', 'man', null).guide.join(' ')").includes("Cách đặt lưỡi/môi:"));
    const zhHtml = w.eval("elsaZhSyllableHTML({words:[{word:'你',ok:true},{word:'好',ok:false}], toneIssues:[{char:'好',pinyin:'hǎo',heardTone:1}], transcript:'你好', score: 70})");
    check("B13 am tiet Trung: chu dung -> Đúng, chu dung + thanh sai -> Thanh sai (SUA 12/12 v295: binary do/xanh, thanh sai la ✗ do thay ~ vang)", zhHtml.includes("你 ✓ Đúng") && zhHtml.includes("好 ✗ Thanh sai") && zhHtml.includes("máy nghe như thanh 1") /* SUA 12/12 v296: ghi chu doi thuong */, zhHtml.slice(0, 200));
    const zhHtml2 = w.eval("elsaZhSyllableHTML({words:[{word:'你',ok:false}], toneIssues:[], transcript:'', score: 40})");
    check("B14 am tiet Trung: chu sai khong thanh sai -> Sai", zhHtml2.includes("你 ✗ Sai"), zhHtml2.slice(0, 200));
    check("B15 am tiet Trung: khong co du lieu AI -> 'Chưa đo được'", w.eval("elsaZhSyllableHTML(null)").includes("Chưa đo được"));
    const chipsOld = w.eval("pronWordChipsHTML([{word:'man',ok:true},{word:'cat',ok:false}], null)");
    check("B16 pronWordChipsHTML cu (khong aiRes): van 100/0 + ghi chu cu", chipsOld.includes("man ✓ 100%") && chipsOld.includes("cat ✗ 0%") && chipsOld.includes("100% hoặc 0%"), chipsOld.slice(0, 200));
    const chipsNew = w.eval("pronWordChipsHTML([{word:'man',ok:false}], [{word:'man',heard:'men'}], {words:[{word:'man',ok:false}], issues:[{word:'man',heard:'men'}], transcript:'men', score: 70})");
    check("B17 pronWordChipsHTML moi (co aiRes): % uoc luong + ghi ro khong phai % rieng cua may chu", chipsNew.includes("67%") && chipsNew.includes("không phải điểm riêng từng âm") && chipsNew.includes("Vì sao có %?") /* SUA 12/12 v296: giai thich % gap vao details, cau doi thuong */, chipsNew.slice(0, 300));
  }

  /* ============ C: bai phat am EN — man Noi cham tang 1 (v122) ============
     Man dau khong con khung tap camera+mic (#phPracticeSlot/#phPracticeResult
     da go); noi o man Tu don/Cum tu/Cau mau, cham tang 1 (SR nhi phan, chi
     mic, khong camera, khong % gia, khong dinh vi am loi). */
  console.log("\n== C: bai phat am EN ==");
  {
    const w = loadWindow();
    // Stub SpeechRecognition: moi lan start() tra transcript tiep theo trong w.__diagTx.
    w.SpeechRecognition = function () {
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      const self = this;
      this.start = function () {
        const tx = ((w.__diagTx || []).shift() || "");
        setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
      };
    };
    openPron(w);
    check("C1 man Phat am mac dinh khung My: du 43 nut am (SUA 30/12 v330 PR-SYS INF-07: EN mac dinh khung My 43 am — khong co /ɒ/; khung Anh 44 am; Linh quyet 08:35 giu ca 2 khung)", qa(w, ".ph-btn").length === 43, "found " + qa(w, ".ph-btn").length);
    click(w, '#phFrameTabs [data-phframe="uk"]');
    check("C1b man Phat am khung Anh: du 44 nut am", qa(w, ".ph-btn").length === 44, "found " + qa(w, ".ph-btn").length);
    click(w, '#phFrameTabs [data-phframe="us"]'); /* ve khung My mac dinh cho cac check sau */
    const sym = w.eval("phNextSym()");
    const exWord = w.eval("phEntry(phNextSym()).w");
    const exVid = w.eval("phEntry(phNextSym()).vid");
    openSound(w, sym);
    check("C2a (SUA 11/12 v294: ) man neo chua video/khung tap", !q(w, "#phSegFrame") && !q(w, "#phPracticeSlot"));
    w.eval("curLesson.sub = 1; render();");
    const segFrame = q(w, "#phSegFrame");
    check("C2 man video sub1: co video rieng dung am (iframe youtube-nocookie); KHONG khung tap camera+mic", !!segFrame && (segFrame.getAttribute("src") || "").indexOf(exVid) >= 0 && !q(w, "#phPracticeSlot") && !q(w, "#phPracticeResult"), "src=" + (segFrame ? segFrame.getAttribute("src") : "?") + " vid=" + exVid);
    w.eval("curLesson.sub = 4; render();");
    check("C3 man Tu don co nut Doc to cham tang 1 (chi mic, khong camera)", !!q(w, '[data-p3-rec="w"]') && txt(w, "#app").includes("Máy chấm từng âm (máy ước lượng)"), "btn=" + txt(w, '[data-p3-rec="w"]'));
    // Truong hop nghe sai "men" thay "man": tang 1 chi noi "chua nghe ra" + tu
    // may nghe duoc, tuyet doi khong bia % va khong dinh vi loi o am nao.
    w.__diagTx = ["men"];
    q(w, '[data-p3-rec="w"]').click();
    await tick(120);
    /* v292: nut Doc to di PronScore truoc — stub ep loi tai (ensureFails) nen hien
       hop fallback; bam nut "Dung cach cham cu" de SR chay. */
    const fbC4 = q(w, "[data-pron-sr-fallback]"); if (fbC4) { fbC4.click(); await tick(150); }
    const resA = txt(w, "#p3res-w") || "";
    check("C4 tang 1 nghe sai 'men' thay 'man': verdict 'Máy chưa nghe ra' + tu nghe duoc + ghi ro chua phai diem tung am, khong % gia", resA.includes("Máy chưa nghe ra") && resA.includes("men") && resA.includes("chưa phải điểm từng âm") && !resA.includes("%"), resA.slice(0, 300));
    check("C4b tang 1 KHONG dinh vi loi o am nao (khong '/e/') — chi biet may nghe ra hay khong", !resA.includes("/e/"), resA.slice(0, 200));
    // phPracticeFinish van tra ve ok=false khi AI < 80 (ham giu nguyen).
    w.eval("MR.lastPronWords = [{word: '" + exWord + "', ok: false}]; MR.lastPronIssues = [{word: '" + exWord + "', heard: 'men'}]; MR.lastPronTranscript = 'men';");
    const rAlmost = w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym + "', 70, 90)");
    check("C5 Almost thi KHONG dat chuan (AI < 80)", rAlmost.ok === false, JSON.stringify(rAlmost));
    // Truong hop nghe dung: tang 1 bao "may nghe ra", van khong % gia.
    w.__diagTx = [exWord];
    q(w, '[data-p3-rec="w"]').click();
    await tick(120);
    const fbC6 = q(w, "[data-pron-sr-fallback]"); if (fbC6) { fbC6.click(); await tick(150); } /* v292: di thang SR neu co __pronFallback tu C4, khong thi di duong fallback */
    const resO = txt(w, "#p3res-w") || "";
    check("C6 tang 1 nghe dung tu: verdict 'Máy nghe ra' + nguoi nghe thuong hieu duoc, khong % gia", resO.includes("Máy nghe ra") && resO.includes("người nghe thường hiểu được") && !resO.includes("%"), resO.slice(0, 200));
    // Truong hop chua co AI: phPracticeFinish tra ok=false (ham giu nguyen).
    w.eval("MR.lastPronWords = [{word: '" + exWord + "', ok: false}]; MR.lastPronIssues = [{word: '" + exWord + "', heard: 'men', sound: 'e', ipa: '/men/'}]; MR.lastPronTranscript = 'men';");
    const rElse = w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym + "', 70, 90)");
    check("C6b loi o am khac (AI 70): ca bai van chua dat", rElse.ok === false, JSON.stringify(rElse));
    const w2 = loadWindow();
    openPron(w2);
    const sym2 = w2.eval("phNextSym()");
    openSound(w2, sym2);
    w2.eval("curLesson.sub = 4; render();");
    check("C7 chua doc to: khoi ket qua tang 1 TRONG (khong verdict gia, khong chip %)", (txt(w2, "#p3res-w") || "").trim() === "", JSON.stringify(txt(w2, "#p3res-w")));
    w2.eval("MR.lastPronWords = null; MR.lastPronIssues = null; MR.lastPronTranscript = '';");
    const rNone = w2.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, '" + sym2 + "', null, 90)");
    check("C7b chua co AI: phPracticeFinish khong dat", rNone.ok === false, JSON.stringify(rNone));
  }

  /* ============ D: khoa tuan tu 44 am (v211 lam lai khoa that; v122 da go) ============ */
  console.log("\n== D: khoa tuan tu 44 am ==");
  {
    const w = loadWindow();
    const cur = w.eval("phNextSym()");
    const order = w.eval("phAllOrder()");
    const next = order[order.indexOf(cur) + 1];
    check("D1 am dang hoc mo duoc", w.eval("phTryOpenSound('" + cur + "')") === true);
    check("D2 am sau KHOA (v211) + hien hop khoa + khong vao danh sach bo qua", w.eval("phTryOpenSound('" + next + "')") === false && (w.eval("state.phSkipped") || []).indexOf(next) < 0 && w.eval("document.getElementById('nudgeModal').style.display") === "flex", "skipped=" + JSON.stringify(w.eval("state.phSkipped")));
    check("D3 am sau chua mo (phOpenSym false)", w.eval("phOpenSym('" + next + "')") === false);
    check("D3b xong am dang hoc thi am sau mo", (function () { w.eval("state.phDone['" + cur + "'] = true"); return w.eval("phTryOpenSound('" + next + "')") === true && w.eval("phOpenSym('" + next + "')") === true; })());
  }

  /* ============ E: chuan dat 80 (AI VA guong) ============ */
  console.log("\n== E: chuan dat 80 ==");
  {
    const w = loadWindow();
    check("E1 80/80 dat", w.eval("phPassCheck(80, 80).ok") === true);
    check("E2 90/90 dat", w.eval("phPassCheck(90, 90).ok") === true);
    check("E3 thieu AI (null/90) khong dat", w.eval("phPassCheck(null, 90).ok") === false);
    check("E4 (v124) thieu guong (90/null) VAN dat (guong khong gat)", w.eval("phPassCheck(90, null).ok") === true);
    check("E5 AI 79 khong dat", w.eval("phPassCheck(79, 90).ok") === false);
    check("E6 (v124) guong 79 VAN dat (guong khong gat)", w.eval("phPassCheck(90, 79).ok") === true);
    check("E7 ly do thieu diem ghi ro 'chua du dieu kien' chu khong phai 'sai'", (w.eval("phPassCheck(null, 90).reason") || "").length > 0 && (w.eval("phPassCheck(null, 90).reason") || "").indexOf("Chưa có điểm") >= 0, w.eval("phPassCheck(null, 90).reason"));
  }

  /* ============ F: the tu vung EN — du bo phat am + diem lan gan nhat ============ */
  console.log("\n== F: the tu vung EN ==");
  {
    const w = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const ipa = w.eval("__TEST_CONTENT.vocab[0].cards[0].ipa");
    check("F1 (v120) the Anh buoc 1: tu + IPA + nut Nghe, KHONG co nut Phat am (chi o buoc 4)", txt(w, "#cardBig") === word && (txt(w, ".vocab-main") || "").includes(ipa) && !!q(w, "#btnSpeak") && !q(w, "#btnPronounce"), "big=" + txt(w, "#cardBig"));
    check("F2 the Anh: co slot guong + vung ket qua + video ban dia", !!q(w, "#vocabCheckSlot") && !!q(w, "#vocabCheckResult") && !!q(w, "#ygBox") && q(w, "#ygBox").dataset.nativeWord === word);
    check("F3 the moi (chua do): khong hien dong diem lan gan nhat", !q(w, "#vocabLastPron"));
    w.eval("state.wordPron = {'s0:0': {ai: 85, mirror: 90, date: '2026-11-06'}}; render();");
    check("F4 (v120) the da do: dong 'Phát âm lần gần nhất' DA BO khoi chan the (du lieu van luu o state.wordPron)", !q(w, "#vocabLastPron") && JSON.stringify(w.eval("state.wordPron['s0:0']")) === JSON.stringify({ ai: 85, mirror: 90, date: '2026-11-06' }), JSON.stringify(w.eval("state.wordPron['s0:0']")));
    // Cham qua the (v120): Phat am chi o buoc 4 — di toi buoc 4 truoc roi moi bam Phat am.
    click(w, "#vocabHeardNext");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const btn = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!btn) throw new Error("không thấy đáp án " + a + " ở bước " + st);
      btn.click(); click(w, "#vocabChoiceNext");
    }
    /* v124: buoc 4 cham tang 1 (chi mic) — SR stub tra sai tu 'x'. */
    w.SpeechRecognition = function () {
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      const self = this;
      this.start = function () {
        const tx = ((w.__diagTx || []).shift() || "");
        setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
      };
    };
    w.__diagTx = ["x"];
    q(w, "#enT1Rec").click();
    await tick(150);
    const resF = txt(w, "#enT1Res") || "";
    check("F5 (v124) cham the tang 1 nghe sai: 'Máy chưa nghe ra' + tu nghe duoc + khong %, khong 'Đã đạt chuẩn'", resF.includes("Máy chưa nghe ra") && resF.includes("x") && !resF.includes("%") && !resF.includes("Đã đạt chuẩn"), resF.slice(0, 300));
    check("F6 (v124) diem lan gan nhat duoc luu (tang 1: AI 0, khong diem guong)", JSON.stringify(w.eval("state.wordPron['s0:0']")) === JSON.stringify({ ai: 0, sym: "", word: "curriculum", date: w.eval("todayStr()") }) /* v119b: luu them sym+word de gom tu sai theo am */, JSON.stringify(w.eval("state.wordPron['s0:0']")));
  }

  /* ============ G: the tu vung ZH — du bo phat am + am tiet ============ */
  console.log("\n== G: the tu vung ZH ==");
  {
    const w = loadWindow();
    w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    const han = w.eval("ZH_STARTER.cards[0].han");
    const pinyin = w.eval("ZH_STARTER.cards[0].pinyin");
    check("G1 (v120) the Trung buoc 1: chu Han + pinyin + nut Nghe, KHONG co nut Soi guong (chi o buoc 4)", txt(w, "#zhCardHan") === han && (txt(w, ".vocab-main") || "").includes(pinyin) && !!q(w, "#zhListen") && !q(w, "#zhMirrorBtn"), "han=" + txt(w, "#zhCardHan"));
    check("G2 the Trung: co slot guong + vung ket qua + video ban dia chinese", !!q(w, "#zhMirrorSlot") && !!q(w, "#zhMirrorResult") && q(w, "#ygBox") && q(w, "#ygBox").dataset.nativeLang === "chinese");
    check("G3 the Trung moi (chua do): khong hien dong diem lan gan nhat", !q(w, "#zhLastPron"));
    w.eval("ZH_PRON['starter:0'] = {score: 85, gradedLanguage: 'zh', toneIssues: [], words: [], issues: [], transcript: ''}; render();");
    check("G4 (v120) the Trung da do: dong 'Phát âm lần gần nhất' DA BO khoi chan the (du lieu van luu o ZH_PRON)", !q(w, "#zhLastPron") && w.eval("ZH_PRON['starter:0'] && ZH_PRON['starter:0'].score") === 85, JSON.stringify(w.eval("ZH_PRON['starter:0']")));
    const panelHtml = w.eval("(function(){ var c = ZH_STARTER.cards[0]; var chs = c.han.split(''); ZH_PRON['starter:0'] = {score: 85, gradedLanguage: 'zh', toneIssues: (chs.length>1?[{char: chs[1], pinyin: c.pinyin, heardTone: 1}]:[]), words: chs.map(function(ch,i){return {word: ch, ok: i===0};}), issues: [], transcript: c.han}; return vkZhPanelHTML({step: 3, flipped: true}, c, ZH_STARTER.cards, 0, {key: 'starter'}); })()");
    check("G5 buoc 4 the Trung (Soi guong + ghi am): co khoi loi theo tung am tiet (elsa-syl) + chu dung", panelHtml.includes("elsa-syl") && panelHtml.includes("✓ Đúng"), panelHtml.slice(0, 300));
    const multi = w.eval("ZH_STARTER.cards[0].han.split('').length > 1");
    if (multi) check("G6 buoc 4 the Trung (tu 2 am tiet): am tiet thu 2 'Thanh sai'", panelHtml.includes("~ Thanh sai") && panelHtml.includes("bạn nói thanh 1"), panelHtml.slice(0, 400));
    const panelNoAi = w.eval("vkZhPanelHTML({step: 3, flipped: true}, ZH_STARTER.cards[1], ZH_STARTER.cards, 1, {key: 'starter'})");
    check("G7 buoc 4 the Trung chua do (v113 G3 §4): panel KHONG tuyen bo diem nao (khong 'AI cham:', khong 'null%'), van co nut kiem tra ban ghi", !panelNoAi.includes("AI chấm:") && !panelNoAi.includes("null%") && panelNoAi.includes("zhT1Rec"), panelNoAi.slice(0, 200));
  }

  /* ============ H: sw.js + khong co nhan giong ============ */
  console.log("\n== H: sw.js + khong nhan giong ==");
  {
    const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
    check("H1 sw.js CACHE_VERSION da len ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes('CACHE_VERSION = "ielts-cache-v359"'));
    const w = loadWindow();
    w.eval("MR.sym = 'æ';");
    const slot = w.document.createElement("div");
    slot.innerHTML = '<p class="mr-mic-status">Mic sẽ tự bật cùng camera.</p>';
    w.document.body.appendChild(slot);
    w.eval("mrMicStart(document.body.lastChild)");
    await tick(150);
    const stTxt = txt(w, ".mr-mic-status") || "";
    check("H2 trinh duyet khong co nhan giong: hien ro 'chưa đo được trên máy này'", stTxt.includes("chưa đo được trên máy này") && stTxt.includes("không có nhận giọng"), stTxt);
  }

  console.log("\n== TONG: " + total + " checks, " + fails + " FAIL ==");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { console.error("CRASH: " + (e && e.stack || e)); process.exit(2); });