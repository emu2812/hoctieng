/* Test jsdom: mot nut Phat am cho ca camera lan mic + tu chuyen sang AI cham
   + net ve guong manh lai (Bui che 16:55 + 16:57 25/10).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_pron_one_button.js
   MediaDevices + FaceMesh duoc stub (giong test guong cu). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function loadWindow(seed, stubMedia) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  if (stubMedia) {
    try {
      Object.defineProperty(w.navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
        configurable: true,
      });
    } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
    w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  }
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
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* SUA v304 S1: man chao moi — khong con #landGuest/#landEn o luong chinh; vao thang bang state (trackChosen + onboardingDone) roi go(tab). */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState();"); } catch (e) {}
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? (el.textContent || "") : ""; }

async function main() {
  /* ============ Suite A: khung tap + muc thu vien rieng (khong con hop guong) ============
     Đợt dọn code thừa: mã hộp gương cũ đã gỡ nên "hộp gương 1 nút" không còn tồn tại.
     Nút Phát âm duy nhất nay nằm NGOÀI khung tập (màn bài phát âm #phSpeakBtn,
     màn thẻ từ #btnPronounce); khung tập chỉ giữ nút Lưu + ghi chú, nút Xóa hết
     video nằm ở mục thư viện riêng. Vẫn giữ đủ 6 assert, chỉ đổi điểm kiểm tra
     sang đúng vị trí mới của từng thành phần. */
  console.log("\n== Suite A: khung tap + muc thu vien rieng ==");
  {
    const { w } = loadWindow(null, true);
    const slotHtml = w.eval("phPracticeSlotHTML('m')");
    const d2 = w.document.createElement("div");
    d2.innerHTML = slotHtml;
    check("A1 khung tap khong co nut cam/mic rieng nao",
      !d2.querySelector(".mr-start") && !d2.querySelector(".mr-stop") && !d2.querySelector(".mr-mic") && !d2.querySelector(".mr-speak"));
    check("A2 dot bo luu tay 26/10: khung tap KHONG con nut Luu video mau, KHONG con dong giai thich luu tay",
      !d2.querySelector(".mr-save") && !d2.querySelector(".mr-save-note"));
    const libHtml = w.eval("mrLibSectionHTML()");
    const d3 = w.document.createElement("div");
    d3.innerHTML = libHtml;
    check("A3 muc thu vien rieng co nut Xoa het video + khung .mr-lib + dong dem",
      !!d3.querySelector(".mr-clear") && (d3.querySelector(".mr-clear").textContent || "").includes("Xóa hết video")
      && !!d3.querySelector(".mr-lib") && !!d3.querySelector(".mr-lib-count"));
    check("A4 (v124) khung guong CHI NHIN, khong ghi am/khong cham: trang thai noi ro + duong cham la nut Doc to tang 1 rieng (#enT1Rec)",
      (d2.querySelector(".mr-status") && (d2.querySelector(".mr-status").textContent || "").includes("chỉ nhìn, không ghi âm, không chấm điểm"))
      && !slotHtml.includes("tự chuyển sang")
      && htmlSrc.includes('id="enT1Rec"'));
    check("A5 khung tap khong con chu Tat camera / Mic kem theo rieng",
      !slotHtml.includes("Tắt camera") && !slotHtml.includes("Mic kèm theo"));
    check("A6 v122: man bai phat am KHONG con nut Phat am bat camera+mic (#phSpeakBtn da go); man Noi co nut Doc to chi-mic ([data-t1-rec]), guong la nut tuy chon rieng (#phMirrorOpen), khong nut Guong rieng ep camera",
      !htmlSrc.includes('id="phSpeakBtn"') && htmlSrc.includes('data-t1-rec') && htmlSrc.includes('id="phMirrorOpen"') && !htmlSrc.includes('id="btnMirror"'));
  }

  /* ============ Suite B: nut Doc to tang 1 — chi mic, khong camera (v122) ============
     Nut Phat am 1-lan-bat-ca-camera-lan-mic (#phSpeakBtn) da GO khoi bai
     phat am o v122. Man Noi moi: nut "Doc to" chi bat mic (v292: cham tung am
     PronScore truoc, bam 2 nhip Ghi/Dung ghi), khong bat camera; ket qua
     "Đạt" hien ngay; doc dung thi luu vao state.phSpeak va bang kiem man
     Thuoc cap nhat. */
  console.log("\n== Suite B: 1 nut Doc to tang 1 (chi mic) ==");
  {
    const { w } = loadWindow(null, true);
    w.SpeechRecognition = function () {
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      const self = this;
      this.start = function () {
        const tx = ((w.__diagTx || []).shift() || "");
        setTimeout(function () { if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0);
      };
    };
    const click = (sel) => { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); };
    click('#appSidebarNav [data-tab="roadmap"]');
    click('[data-step="pron1"]');
    const nudge = w.document.querySelector("#nudgeModal");
    if (nudge && nudge.style.display === "flex") click("#nudgeGo");
    const snd = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "m");
    if (!snd) throw new Error("không thấy nút âm m");
    snd.click();
    w.eval("curLesson.sub = 4; render();"); /* SUA 11/12 v294: doc tu sub4 */
    const btn = w.document.querySelector('[data-p3-rec="w"]');
    check("B0 tim thay nut Doc to duy nhat cua man Tu don", !!btn);
    w.__diagTx = ["man"];
    btn.click();
    await tick(120);
    /* v292: nut Doc to di PronScore truoc — stub pass + bam 2 nhip Ghi/Dung ghi. */
    w.document.querySelector('[data-p3-rec="w"]').click();
    await tick(150);
    check("B1 mot lan bam Doc to chi bat mic (PronScore cham tung am), KHONG bat camera",
      !w.eval("MR.stream") && (txt(w, "#p3res-w") || "").includes("Đạt"),
      "stream=" + !!w.eval("MR.stream") + " res=" + txt(w, "#p3res-w"));
    check("B2 doc dung thi luu vao state.phSpeak (tu don da doc duoc)",
      w.eval("!!(state.phSpeak && state.phSpeak.m && state.phSpeak.m.word)") === true);
    check("B3 (SUA 11/12 v294) tu don KHONG tu ghi-so (chi cum/cau)",
      !w.document.querySelector('[data-t1-selfrec="w"]'));
    // Doc cau mau (man 5) cung bang tang 1, khong camera.
    w.eval("curLesson.sub = 5; render();");
    w.__diagTx = [w.eval("phEntry('m').sen")];
    w.document.querySelector('[data-p3-rec="sen"]').click();
    await tick(120);
    /* v292: nut Doc to di PronScore truoc — stub pass + bam 2 nhip Ghi/Dung ghi. */
    w.document.querySelector('[data-p3-rec="sen"]').click();
    await tick(150);
    check("B4 doc cau mau bang tang 1: cham tung am dat, khong bat camera",
      (txt(w, "#p3res-sen") || "").includes("Đạt") && !w.eval("MR.stream"),
      txt(w, "#p3res-sen"));
    w.eval("curLesson.sub = 6; render();");
    check("B5 bang trang thai man Kiem tra: tu neo + cau chua neo da co dau ✓",
      (w.document.body.textContent || "").includes("✓ Đọc từ neo đạt") && (w.document.body.textContent || "").includes("✓ Đọc câu chứa từ neo đạt"),
      (w.document.body.textContent || "").slice(0, 300));
  }

  /* ============ Suite C: thieu dieu kien thi khong tu cham ============ */
  console.log("\n== Suite C: thieu dieu kien thi khong tu cham ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("MR.sessionActive=true; MR.autoGradeOn=true; MR.autoGraded=false; MR.camDenied=false; MR.micDenied=false; MR.mouthOpened=true; MR.audioTranscript=''; MR.onAutoGrade=function(){MR.__fired=true;};");
    w.eval("mrMaybeAutoGrade();");
    check("C1 co mo mom nhung CHUA nghe duoc am thanh thi khong tu cham",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.mouthOpened=false; MR.audioTranscript='chair'; mrMaybeAutoGrade();");
    check("C2 co am thanh nhung CHUA mo mom thi khong tu cham",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.mouthOpened=true; MR.micDenied=true; mrMaybeAutoGrade();");
    check("C3 mic bi tu choi thi khong tu cham (khong duong lach)",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.micDenied=false; MR.camDenied=true; mrMaybeAutoGrade();");
    check("C4 camera bi tu choi thi khong tu cham",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.camDenied=false; MR.mouthOpened=true; MR.audioTranscript='chair'; mrMaybeAutoGrade();");
    check("C5 du ca hai + du quyen thi tu cham ngay",
      w.eval("MR.__fired") === true && w.eval("MR.autoGraded") === true);
  }

  /* ============ Suite D: the tu vung — guong chi-camera, cham chi tang 1 (v124) ============
     Nut Phat am (#btnPronounce) nay CHI la guong (chi camera, khong mic,
     khong cham, khong auto-grade); cham o buoc 4 chi qua nut Doc to tang 1
     (#enT1Rec, chi mic). Doc dung -> "Da doc ✓" + nut Tiep tuc, KHONG tu
     sang buoc go — phai bam Tiep tuc moi sang. */
  console.log("\n== Suite D: the tu vung — guong rieng, cham tang 1 (v124) ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("document.querySelector('#nextBtn') && document.querySelector('#nextBtn').click();");
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: #nextBtn (Bo qua) gio toi bai 44 am — mo truc tiep the tu lop hoc (buoc 2) */
    /* v120: Phat am chi o buoc 4 — di toi buoc 4 truoc (Nghe -> chon x2). */
    w.eval("document.querySelector('#vocabHeardNext').click();");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const b2 = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!b2) throw new Error("không thấy đáp án " + a + " ở bước " + st);
      b2.click(); w.document.querySelector("#vocabChoiceNext").click();
    }
    const btn = w.document.querySelector("#enT1Rec");
    if (btn) {
      const first = (w.document.querySelector("#cardBig") || {}).textContent;
      check("D1 (SUA 11/12 v294) the tu KHONG guong thuong truc, KHONG auto-grade",
        !w.document.querySelector("#btnPronounce") && w.eval("MR.autoGradeOn") !== true && w.eval("VK.active") !== true);
      check("D1b van o buoc 4, chua co nut Tiep tuc truoc khi doc",
        !w.document.querySelector("#vocabPronNext") && (w.document.querySelector("#cardBig") || {}).textContent === first);
      /* Doc dung bang tang 1: transcript = chinh tu tren the (lay qua DOM #cardBig). */
      w.__srTx = first; w.__srErr = undefined;
      w.document.querySelector("#enT1Rec").click();
      await tick(150);
      check("D2 (v124) doc dung bang tang 1: 'Đã đọc ✓' + nut Tiep tuc, KHONG tu sang buoc 5 (go), wordPron ai=100",
        (w.document.body.textContent || "").includes("Đã đọc ✓") && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabTypeInp") && w.eval("(function(){ var wp = state.wordPron || {}; for (var k in wp) if (wp[k] && wp[k].word === " + JSON.stringify(first) + " && wp[k].ai === 100) return true; return false; })()") === true,
        "card=" + ((w.document.querySelector("#cardBig") || {}).textContent) + " wp=" + JSON.stringify(w.eval("state.wordPron"))); /* khoa wordPron theo set that mo duoc (o day s24:0, khong phai s0:0) — tim theo word, khong cung khoa. */
      w.document.querySelector("#vocabPronNext").click();
      await tick(80);
      check("D2b bam 'Tiếp tục →' moi sang buoc 5 (go): co o go, tu bi che '···'",
        !!w.document.querySelector("#vocabTypeInp") && (w.document.querySelector("#cardBig") || {}).textContent === "···");
    } else {
      check("D1 tim nut enT1Rec", false, "khong co #enT1Rec");
      check("D2 (bo qua)", false, "khong co #enT1Rec");
    }
  }

  /* ============ Suite E: net ve guong manh hon truoc ============ */
  console.log("\n== Suite E: net ve guong manh ==");
  {
    const { w } = loadWindow(null, true);
    const host = w.document.createElement("div");
    host.innerHTML = '<video class="mr-video"></video><canvas class="mr-overlay"></canvas>';
    const cv = host.querySelector(".mr-overlay");
    const widths = [];
    const radii = [];
    const fakeCtx = {
      clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
      stroke() {}, fill() {},
      arc(x, y, r) { radii.push(r); },
      set lineWidth(v) { widths.push(v); }, get lineWidth() { return widths.length ? widths[widths.length - 1] : 0; },
    };
    cv.getContext = () => fakeCtx;
    const lm = [];
    for (let i = 0; i < 478; i++) lm.push({ x: 0.5, y: 0.5 });
    w.eval("mrDrawFrame")(host, lm);
    const maxW = widths.length ? Math.max.apply(null, widths) : 99;
    const maxDot = radii.length ? Math.max.apply(null, radii) : 99;
    check("E1 net vong moi <= 2.5 (truoc la 4)",
      maxW <= 2.5, "maxLineWidth=" + maxW);
    check("E2 ban kinh cham/mo <= 6 (truoc: cham 8, quang 12)",
      maxDot <= 6, "maxRadius=" + maxDot);
    check("E3 co ve ca vong moi lan cham moc", widths.length >= 2 && radii.length >= 6,
      "widths=" + widths.length + " arcs=" + radii.length);
  }

  /* ============ Suite F: hoi quy F1 — hop guong thu hai van nhan mat ============ */
  console.log("\n== Suite F: hai hop guong, hop thu hai van chay ==");
  {
    const { w } = loadWindow(null, true);
    const mk = () => {
      const slot = w.document.createElement("div");
      w.document.body.appendChild(slot);
      slot.innerHTML = w.eval("phPracticeSlotHTML('æ')");
      return slot;
    };
    const startSlot = (slot) => {
      w.__startSlot = slot;
      w.eval('MR.micWant = true; mirrorStart(__startSlot);');
    };
    const slotA = mk();
    const slotB = mk();
    startSlot(slotA);
    await tick(120);
    startSlot(slotB);
    await tick(120);
    check("F1 bam nut hop thu hai thi BAT chu khong tat (stream van chay, slot hien tai la hop B)",
      !!w.eval("MR.stream") && w.eval("MR.slot") === slotB, "slotIsB=" + (w.eval("MR.slot") === slotB));
    const lm = [];
    for (let i = 0; i < 468; i++) lm.push({ x: 0.5, y: 0.5 });
    lm[234] = { x: 0, y: 0 }; lm[454] = { x: 1, y: 0 };
    lm[61] = { x: 0.325, y: 0 }; lm[291] = { x: 0.675, y: 0 };
    lm[0] = { x: 0.5, y: 0 }; lm[17] = { x: 0.5, y: 0.105 };
    lm[13] = { x: 0.5, y: 0 }; lm[14] = { x: 0.5, y: 0.08 };
    w.eval("mrHandleLandmarks")(slotB, lm);
    const diagB = (slotB.querySelector(".mr-diag").textContent || "");
    check("F2 hop thu hai nhan mat + cham diem (khong ket o cho khung hinh dau tien)",
      /đã thấy/.test(diagB) && /đang chạy/.test(diagB), diagB);
    w.eval("mirrorStop();");
  }

  console.log("\n== TỔNG PRON ONE BUTTON: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0); /* v124: thoat tuong minh nhu cac probe khac — cua so jsdom con vong rAF/interval cua guong co the giu event loop, khong phai FAIL. */
}
main().catch((e) => { console.log("FAIL crash: " + (e && e.stack || e)); process.exit(1); });
