/* Probe v103 — THONG NHAT CACH HOC TU VUNG (Bui chot 16:01 06/11 "Lam het theo de xuat").
   10 muc P0/P1/P2: kho the chung, bo tu danh dau nac TC/TP, bai 5 buoc TC/TP,
   flashcard + kiem tra nhanh + khoi phuong phap 4 track, 1 trang On tap + buoi on tron TC/TP,
   1 tu EN 1 muc trong buoi on, tach So loi sai ZH, form nhap tay du truong chuan,
   cua vao gon + nut "Hoc bo tiep theo", game ghi tu lo vao SRS + Tu Dien Rong hien trang thai SRS.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_unified_v103.js
*/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function makeStubCtx() {
  function baseObj() {
    return {
      canvas: { width: 360, height: 780 }, fillStyle: "", strokeStyle: "", font: "", lineWidth: 1,
      globalAlpha: 1, globalCompositeOperation: "", textAlign: "", textBaseline: "", shadowColor: "",
      shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0,
      setLineDash: function () {}, getLineDash: function () { return []; },
      save: function () {}, restore: function () {},
      clearRect: function () {}, fillRect: function () {}, strokeRect: function () {},
      fillText: function () {}, strokeText: function () {},
      measureText: function (t) { return { width: (t || "").length * 7 }; },
      beginPath: function () {}, closePath: function () {},
      moveTo: function () {}, lineTo: function () {}, quadraticCurveTo: function () {}, bezierCurveTo: function () {}, arc: function () {}, arcTo: function () {},
      fill: function () {}, stroke: function () {}, clip: function () {},
      drawImage: function () {}, translate: function () {}, rotate: function () {}, scale: function () {},
      setTransform: function () {}, resetTransform: function () {},
      createLinearGradient: function () { return { addColorStop: function () {} }; },
      createRadialGradient: function () { return { addColorStop: function () {} }; },
      createPattern: function () { return {}; },
      rect: function () {}, ellipse: function () {}
    };
  }
  const ctx = baseObj();
  ctx._log = []; ctx._paths = [];
  return ctx;
}

function makeDom() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel: function () {}, speak: function () {}, getVoices: function () { return []; } };
  w.matchMedia = function (q) { return { matches: false, media: q, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} }; };
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) { if (kind === "2d") return stub; return null; };
  /* v107: stub mediaDevices + FaceMesh de cong cham phat am (vocabKnownStart)
     chay duoc trong jsdom — mrSupported() can getUserMedia; mirrorStart can FaceMesh. */
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: function () { return Promise.resolve({ getTracks: function () { return [{ stop: function () {} }]; } }); } }, configurable: true }); } catch (e) {}
  w.FaceMesh = function () { this.setOptions = function () {}; this.onResults = function () {}; this.send = function () {}; };
    w.SpeechRecognition = class {
      constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
      start() { const self = this; if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }
      stop() {}
    };
  let evalOk = true, evalErr = "";
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__CONTENT = CONTENT;"); }
  catch (e) { evalOk = false; evalErr = e.message; }
  if (evalOk) {
    // Mau probe v90: bo qua man chao (landing) nhu khach moi — neu khong, render() hien landing thay cho tab.
    try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.dispatchEvent(new w.Event("click", { bubbles: true })); var le = w.document.querySelector("#landEn"); if (le) le.dispatchEvent(new w.Event("click", { bubbles: true })); } catch (e) {}
  }
  return { dom: dom, w: w, stub: stub, evalOk: evalOk, evalErr: evalErr };
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }
function txt(w, sel) { var el = q(w, sel); return el ? el.textContent : ""; }
function clickEl(w, el) { if (el) el.dispatchEvent(new w.Event("click", { bubbles: true })); }
function setVal(w, el, v) { if (el) { el.value = v; el.dispatchEvent(new w.Event("input", { bubbles: true })); } }
const tick103 = (ms) => new Promise((r) => setTimeout(r, ms || 60)); /* SUA 11/12 v293: fallback SR sau pronVocabRead la async (Promise) */
function goReview(w, tr) { w.eval("state.track='" + tr + "'; state.trackChosen=true; state.onboardingDone=true; saveState(); go('review');"); } /* PIN-B3 v304 S1: onboarding 1 man chan tab On tap — dat state truoc khi go */

(async function () {
  // ================= 0. TINH =================
  (function () {
    check("0.1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
    check("0.2 co renderTcTpVocab5 + tcTpVocab5Sess", htmlSrc.indexOf("function renderTcTpVocab5") >= 0 && htmlSrc.indexOf("tcTpVocab5Sess") >= 0);
    check("0.3 co migrateTcTpCards103", htmlSrc.indexOf("function migrateTcTpCards103") >= 0);
    check("0.4 co vocabFlashGradeZh + vocabHardCardKey + recordGameMiss + gameSrsStatusFor + gameMissCardFor",
      ["function vocabFlashGradeZh", "function vocabHardCardKey", "function recordGameMiss", "function gameSrsStatusFor", "function gameMissCardFor"].every(function (s) { return htmlSrc.indexOf(s) >= 0; }));
    check("0.5 co tcTpReviewSessionQuestions + renderTcTpReviewSession",
      htmlSrc.indexOf("function tcTpReviewSessionQuestions") >= 0 && htmlSrc.indexOf("function renderTcTpReviewSession") >= 0);
    check("0.6 KHONG con 'Da sua xong' trong index.html", htmlSrc.indexOf("Đã sửa xong") < 0);
    check("0.7 KHONG con 'Nho roi (+1 nac)' trong index.html", htmlSrc.indexOf("Nhớ rồi (+1 nấc)") < 0);
    check("0.8 KHONG con nut tcmark/tpmark trong index.html", htmlSrc.indexOf("tcmark") < 0 && htmlSrc.indexOf("tpmark") < 0);
    check("0.9 KHONG con 'Da hoc xong bo nay (+10 XP)' trong index.html", htmlSrc.indexOf("Đã học xong bộ này (+10 XP)") < 0);
    var hw = htmlSrc.slice(htmlSrc.indexOf("function homeWordsHTML"), htmlSrc.indexOf("function homeWordsHTML") + 3000);
    check("0.10 homeWordsHTML gon: khong liet ke 6 tu (khong slice(0, 6))", hw.indexOf("slice(0, 6)") < 0 && hw.indexOf("Học bộ từ này →") >= 0);
  })();

  // ================= B. P0.2 kho the chung + "The da thuoc" =================
  (function () {
    const d0 = makeDom(); const w = d0.w;
    check("B0 eval khong loi", d0.evalOk, d0.evalErr);
    const tcV = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
    const tpV = w.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]");
    const today = w.eval("todayStr()");
    // B1: migration tu truong cu sang kho chung
    w.eval("state.tcCardBox = {}; state.tcCardBox['" + tcV + ":0'] = 2; state.tcCardDue = {}; state.tcCardDue['" + tcV + ":0'] = '" + today + "'; state.tcHard = [];");
    w.eval("tcNorm();");
    check("B1 migration: tcCardBox box2 -> state.cards['tc:" + tcV + ":0'].box = 2", w.eval("state.cards['tc:" + tcV + ":0'] && state.cards['tc:" + tcV + ":0'].box") === 2);
    check("B1b migration: xoa han truong cu tcCardBox/tcCardDue", w.eval("typeof state.tcCardBox === 'undefined' && typeof state.tcCardDue === 'undefined'"));
    // B2: "The da thuoc" = tot nghiep ca 4 track (box 5 / streak 2)
    w.eval("state.cards = {'s0:0': {box:5, due:'" + today + "'}, 's0:1': {box:4, due:'" + today + "'}, 'tc:" + tcV + ":0': {box:5, due:'" + today + "'}, 'tp:" + tpV + ":0': {box:5, due:'" + today + "'}, 'tc:" + tcV + ":1': {box:2, due:'" + today + "'}};");
    w.eval("state.zhHard = {'card:starter:0': {kind:'card', han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0, done:true, fails:0, streak:2, level:0, due:'" + today + "'}, 'card:starter:1': {kind:'card', han:'好', pinyin:'hǎo', vi:'tốt', setKey:'starter', idx:1, done:false, fails:0, streak:1, level:0, due:'" + today + "'}};");
    w.eval("state.track='en';");
    check("B2a EN 'The da thuoc' = 1 (chi box5, khong tinh box4)", w.eval("trackKnownCards89()") === 1, "got " + w.eval("trackKnownCards89()"));
    w.eval("state.track='tc';");
    check("B2b TC 'The da thuoc' = 1 (chi box5)", w.eval("trackKnownCards89()") === 1, "got " + w.eval("trackKnownCards89()"));
    w.eval("state.track='tp';");
    check("B2c TP 'The da thuoc' = 1 (chi box5)", w.eval("trackKnownCards89()") === 1, "got " + w.eval("trackKnownCards89()"));
    w.eval("state.track='zh';");
    check("B2d ZH 'The da thuoc' = 1 (chi the done, khong tinh the dang on)", w.eval("trackKnownCards89()") === 1, "got " + w.eval("trackKnownCards89()"));
    // B3: tcTpDueCards90 doc kho chung — box 0 CUNG den han (v103 P2.8, nhu EN)
    w.eval("state.track='tc'; state.cards = {'tc:" + tcV + ":0': {box:2, due:'" + today + "'}, 'tc:" + tcV + ":1': {box:0, due:'" + today + "'}, 'tc:" + tcV + ":2': {box:5, due:'" + today + "'}, 's0:0': {box:2, due:'" + today + "'}};");
    var due = w.eval("tcTpDueCards90(true)");
    var dueKeys = due ? due.map(function (d) { return d.key; }).sort().join(",") : "";
    check("B3 tcTpDueCards90 tra the box0-4 den han (ca box 0), khong tinh box5, khong lan EN", due && due.length === 2 && dueKeys === "tc:" + tcV + ":0,tc:" + tcV + ":1", dueKeys);
  })();

  // ================= C. P0.1 + P1.6 On tap TC/TP =================
  (function () {
    const w = makeDom().w;
    const tcV = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
    const today = w.eval("todayStr()");
    const tomo = w.eval("addDaysStr(todayStr(), 1)");
    const xp0 = w.eval("state.xp || 0");
    w.eval("state.tcHard = [{step:'g0', q:'TC-Q1', ans:'A1', why:'w1', level:0, streak:0, fails:1, due:'" + today + "'}];");
    w.eval("state.cards = {'tc:" + tcV + ":0': {box:2, due:'" + today + "'}};");
    goReview(w, "tc");
    check("C1 tab On tap TC co nut 'Da on xong' thay cho 'Da sua xong'", txt(w, "#app").indexOf("Đã ôn xong") >= 0 && txt(w, "#app").indexOf("Đã sửa xong") < 0);
    check("C2 tab On tap TC co 'Bat dau buoi on'", txt(w, "#app").indexOf("Bắt đầu buổi ôn") >= 0);
    var btn = q(w, "[data-tcdone]");
    clickEl(w, btn);
    /* v267 D-S04: bam lan 1 CHI hoi xac nhan "Ban da nho chua?" — phai bam them "Da nho ✓" moi doi ngay. */
    check("C2b bam 'Da on xong' lan 1 chi hoi xac nhan, chua doi ngay (v267 D-S04)", (txt(w, "#app").indexOf("Bạn đã nhớ chưa?") >= 0) && w.eval("state.tcHard[0].due") === today);
    var yesBtn = Array.prototype.slice.call(w.document.querySelectorAll("button")).filter(function (b) { return (b.textContent || "").trim() === "Đã nhớ ✓"; })[0];
    clickEl(w, yesBtn);
    check("C3 bam 'Da nho ✓': doi ngay sang mai (RB_INTERVALS[0]=1), KHONG tang nac (SUA v267 D-S04: xac nhan 2 buoc)", w.eval("state.tcHard[0].due") === tomo && w.eval("state.tcHard[0].level") === 0, "due=" + w.eval("state.tcHard[0].due"));
    check("C4 bam 'Da on xong': KHONG cong XP", (w.eval("state.xp || 0")) === xp0);
    var qs = (function () {
      // C3 da doi ngay cua muc loi cu sang mai -> seed lai 1 muc den han truoc khi kiem buoi on.
      w.eval("state.tcHard = [{step:'g0', q:'TC-Q1', ans:'A1', why:'w1', level:0, streak:0, fails:1, due:'" + today + "'}];");
      return w.eval("tcTpReviewSessionQuestions(true)");
    })();
    check("C5 buoi on tron TC: co cau loi sai + cau the den han, toi da 20 cau", qs && qs.length >= 2 && qs.length <= 20, "n=" + (qs && qs.length));
    check("C6 buoi on tron TC: cau the mang key chung tc:", qs && qs.some(function (qq) { return qq.key === "tc:" + tcV + ":0"; }));
  })();

  // ================= D. P1.4 bai 5 buoc TC/TP (D1) — v107: nghe -> chon x2 -> doc lai -> go =================
  await (async function () { /* SUA 11/12 v293: async de cho fallback SR sau pronVocabRead */
    const w = makeDom().w;
    const tcV = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
    w.eval("state.track='tc'; tcOpenStep('" + tcV + "', 'practice');");
    check("D1 (v120) TC mo bai 5 buoc: co nut Nghe, tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/11 · Bước 1/5' (v170 N4) (SUA 19/12 v308 Dot A: bo TC dau tien gio la v381 bo A1 moi 'Chào hỏi và giới thiệu' 11 the (SUA 20/12 v308 Dot B verifier: G2 dedup xoa welcome trung, 12->11), thay bo cu 15 the), khong con tcmark", !!q(w, "#ttHeardNext") && txt(w, "#app").indexOf("Thẻ 1/11 · Bước 1/5") >= 0 && !!q(w, ".vk-progress") && !q(w, ".tcmark"));
    check("D1b (v120) TC 5 buoc: KHONG con 'Nấc nhớ: 0/5' (chan the da bo)", txt(w, "#app").indexOf("Nấc nhớ:") < 0);
    clickEl(w, q(w, "#ttHeardNext"));
    check("D2 TC buoc 1: nghe xong sang buoc chon nghia (4 nut)", qa(w, "[data-ttchoice]").length === 4, "n=" + qa(w, "[data-ttchoice]").length);
    var a2 = w.eval("(function(){var s=tcTpVocab5Set('tc','" + tcV + "');var c=s.cards[0];return vkStepChoice('tc', c, s.cards, 0, 1).a;})()");
    clickEl(w, q(w, '[data-ttchoice="' + a2 + '"]'));
    check("D3 (v120) TC buoc 1: chon dung -> hien nut 'Tiếp tục →' sang buoc dung trong cau", !!q(w, "#ttChoiceNext") && txt(w, "#ttChoiceNext").indexOf("Tiếp tục") >= 0);
    clickEl(w, q(w, "#ttChoiceNext"));
    var a3 = w.eval("(function(){var s=tcTpVocab5Set('tc','" + tcV + "');var c=s.cards[0];return vkStepChoice('tc', c, s.cards, 0, 2).a;})()");
    clickEl(w, q(w, '[data-ttchoice="' + a3 + '"]'));
    check("D4 (v120) TC buoc 2: chon dung -> hien nut 'Tiếp tục →' sang buoc phat am", !!q(w, "#ttChoiceNext") && txt(w, "#ttChoiceNext").indexOf("Tiếp tục") >= 0);
    clickEl(w, q(w, "#ttChoiceNext"));
    check("D5 (v124) TC buoc 3 (doc lai): hien nut Doc to tang 1 (chinh) + nut Soi guong (phu)", !!q(w, "#tcT1Rec") && !q(w, "#ttPronBtn"));
    /* TC buoc 3: cham AI qua vocabKnownSimulateGrade — dat 80/80 thi tu sang buoc go. */
    var word = w.eval("tcTpVocab5Set('tc','" + tcV + "').cards[0].w");
    w.__srTx = word; w.__srErr = null;
    clickEl(w, q(w, "#tcT1Rec")); await tick103(80);
    clickEl(w, q(w, "#ttPronNext"));
    check("D6 (v124) TC doc to dung: bam Tiep tuc sang buoc go (co o go)", !!q(w, "#ttTypeInp"));
    setVal(w, q(w, "#ttTypeInp"), word);
    clickEl(w, q(w, "#ttTypeCheck"));
    check("D7 TC go dung: co nut Xong the", !!q(w, "#ttMultiFinish"));
    clickEl(w, q(w, "#ttMultiFinish"));
    check("D7b TC xong the: the tang len nac 1 trong kho chung", w.eval("state.cards['tc:" + tcV + ":0'] && state.cards['tc:" + tcV + ":0'].box") === 1);
    // D8: go sai ghi loi vao So loi sai
    const w2 = makeDom().w;
    w2.eval("state.track='tc'; tcOpenStep('" + tcV + "', 'practice');");
    clickEl(w2, q(w2, "#ttHeardNext"));
    for (let st = 1; st <= 2; st++) {
      var ax = w2.eval("(function(){var s=tcTpVocab5Set('tc','" + tcV + "');var c=s.cards[0];return vkStepChoice('tc', c, s.cards, 0, " + st + ").a;})()");
      clickEl(w2, q(w2, '[data-ttchoice="' + ax + '"]'));
      clickEl(w2, q(w2, "#ttChoiceNext"));
    }
    var word2 = w2.eval("tcTpVocab5Set('tc','" + tcV + "').cards[0].w");
    w2.__srTx = word2; w2.__srErr = null;
    clickEl(w2, q(w2, "#tcT1Rec")); await tick103(80);
    clickEl(w2, q(w2, "#ttPronNext"));
    setVal(w2, q(w2, "#ttTypeInp"), "zzz-sai");
    clickEl(w2, q(w2, "#ttTypeCheck"));
    check("D8 TC go sai: ghi 1 muc vao So loi sai TC", w2.eval("state.tcHard.length") === 1, "n=" + w2.eval("state.tcHard.length"));
    // D9: TP di het 5 buoc bang click (phat am tu doc to + xac nhan)
    const w3 = makeDom().w;
    const tpV = w3.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]");
    w3.eval("state.track='tp'; tpOpenStep('" + tpV + "', 'practice');");
    clickEl(w3, q(w3, "#ttHeardNext"));
    for (let st = 1; st <= 2; st++) {
      var bx = w3.eval("(function(){var s=tcTpVocab5Set('tp','" + tpV + "');var c=s.cards[0];return vkStepChoice('tp', c, s.cards, 0, " + st + ").a;})()");
      clickEl(w3, q(w3, '[data-ttchoice="' + bx + '"]'));
      clickEl(w3, q(w3, "#ttChoiceNext"));
    }
    /* v124b (R1): TP nhu TC — tang 1 doc to truoc, nut Tiep tuc mo sau. */
    check("D9 TP buoc 3: nut '🎤 Đọc to' (tang 1, chi mic) la nut chinh", !!q(w3, "#ttT1Rec") && q(w3, "#ttT1Rec").className.indexOf("btn-primary") >= 0);
    w3.__srTx = w3.eval("tcTpVocab5Set('tp','" + tpV + "').cards[0].w"); w3.__srErr = null;
    clickEl(w3, q(w3, "#ttT1Rec")); await tick103(80);
    check("D9 TP buoc 3: doc to dung -> hien nut 'Tiếp tục →' (#ttPronDone)", !!q(w3, "#ttPronDone"));
    clickEl(w3, q(w3, "#ttPronDone"));
    check("D9b TP doc to xong: sang buoc go (co o go)", !!q(w3, "#ttTypeInp"));
    var wtp = w3.eval("tcTpVocab5Set('tp','" + tpV + "').cards[0].w");
    setVal(w3, q(w3, "#ttTypeInp"), wtp);
    clickEl(w3, q(w3, "#ttTypeCheck"));
    check("D10 TP go dung: co nut Xong the", !!q(w3, "#ttMultiFinish"));
    clickEl(w3, q(w3, "#ttMultiFinish"));
    check("D10b TP het 5 buoc: the tang len nac 1 trong kho chung", w3.eval("state.cards['tp:" + tpV + ":0'] && state.cards['tp:" + tpV + ":0'].box") === 1);
  })();

  // ================= E. P1.5 flashcard + kiem tra nhanh + khoi phuong phap (D3) =================
  (function () {
    const w = makeDom().w;
    const tcV = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
    const tpV = w.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]");
    // E1: flashcard TC
    w.eval("state.track='tc'; openLesson({type:'vocabFlash', bank:'tc', stepId:'" + tcV + "'});");
    check("E1 TC flashcard: mo duoc, co nut Lat the", !!q(w, "#flFlip"));
    clickEl(w, q(w, "#flFlip"));
    check("E2 TC flashcard: lat xong co 4 nut tu danh gia", qa(w, "[data-flgrade]").length === 4, "n=" + qa(w, "[data-flgrade]").length);
    clickEl(w, q(w, '[data-flgrade="2"]'));
    check("SUA 31/12 v332 B4: tu danh gia sau khi lat the KHONG con tang nac SRS (g=2 ha ve 1) — can Linh chot truoc khi gop; E3 TC flashcard: danh gia 'nho tot' -> the GIU nac 0", w.eval("state.cards['tc:" + tcV + ":0'] && state.cards['tc:" + tcV + ":0'].box") === 0);
    // E4: kiem tra nhanh TP
    w.eval("state.track='tp'; openLesson({type:'vocabQuick', bank:'tp', stepId:'" + tpV + "'});");
    check("E4 TP kiem tra nhanh: mo duoc, co nut dap an", qa(w, "[data-qc]").length >= 2, "n=" + qa(w, "[data-qc]").length);
    // E5: khoi phuong phap trong bai 5 buoc TC + mo flashcard tu do
    w.eval("state.track='tc'; tcOpenStep('" + tcV + "', 'practice');");
    check("E5 (v120) TC 5 buoc: khoi 'Them' DA BO — the khong con lua chon che do hoc nao", !q(w, "#vocabMethods97") && qa(w, "[data-meth]").length === 0, "n=" + qa(w, "[data-meth]").length);
    /* v120: nut che do hoc tren the da bo — mo bai flashcard truc tiep. */
    w.eval("state.track='tc'; openLesson({type:'vocabFlash', bank:'tc', stepId:'" + tcV + "'});");
    check("E6 (v120) TC 5 buoc: bai flashcard van mo duoc truc tiep", w.eval("curLesson && curLesson.type") === "vocabFlash" && !!q(w, "#flFlip"));
    // E7: flashcard ZH (luong 5 buoc ZH van giu, flashcard mo them)
    const zhKey = w.eval("zhSets()[0].key");
    w.eval("state.track='zh'; openLesson({type:'vocabFlash', bank:'zh', setKey:'" + zhKey + "'});");
    check("E7 ZH flashcard: mo duoc, co chu Han + nut Lat the", !!q(w, "#flFlip") && txt(w, "#flFlip") !== "");
    // E8: cham ZH 2 lan -> tot nghiep (streak 2, khong phai nac 5)
    var r1 = w.eval("(function(){var s=zhSets()[0];var c=s.set.cards[0];var g=vocabFlashGradeZh(s.key+':'+0, 2, c, s.key, 0);return JSON.stringify({gained:g.gained, done:!!g.done});})()");
    var r2 = w.eval("(function(){var s=zhSets()[0];var c=s.set.cards[0];var g=vocabFlashGradeZh(s.key+':'+0, 2, c, s.key, 0);return JSON.stringify({gained:g.gained, done:!!g.done});})()");
    check("E8a ZH flashcard: danh gia 2 (nho tot) lan 1 -> tang nac, chua tot nghiep", JSON.parse(r1).gained === true && JSON.parse(r1).done === false, r1);
    check("SUA 31/12 v332 B1 (phong thu tang ham): dung lan 2 trong ngay CHUA TINH — chi tinh khi cach quang; E8b ZH flashcard: danh gia 2 lan 2 -> lan 2 KHONG tinh (gained=false, done=false)", JSON.parse(r2).done === false && JSON.parse(r2).gained === false, r2);
  })();

  // ================= F. P1.7 1 tu EN 1 muc trong buoi on =================
  (function () {
    const w = makeDom().w;
    const today = w.eval("todayStr()");
    w.eval("state.hard = {'quiz:vocabMulti:0:0': {kind:'quiz', lesson:'vocabMulti:0', qi:0, q:'EN-Q', options:['a','b'], a:0, why:'w', streak:0, level:0, fails:1, due:'" + today + "'}, 'quiz:vocabMulti:0:1': {kind:'quiz', lesson:'vocabMulti:0', qi:1, q:'EN-Q2', options:['a','b'], a:0, why:'w', streak:0, level:0, fails:1, due:'" + today + "'}};");
    w.eval("state.cards = {'s0:0': {box:2, due:'" + today + "'}};");
    var qs = w.eval("reviewMixQuestions()");
    var s00 = qs ? qs.filter(function (qq) { return qq.key === "s0:0"; }) : [];
    var legacy = qs ? qs.filter(function (qq) { return qq.key === "quiz:vocabMulti:0:0"; }) : [];
    check("F1 1 tu EN 1 muc: chi 1 cau co key 's0:0' trong buoi on", s00.length === 1, "n=" + s00.length);
    check("F2 cau the 's0:0' mang theo hardKey cua 1 muc loi cu (khong mat muc loi)", s00.length === 1 && (s00[0].hardKey === "quiz:vocabMulti:0:0" || s00[0].hardKey === "quiz:vocabMulti:0:1"), "hardKey=" + (s00[0] && s00[0].hardKey));
    check("F3 khong con cau rieng voi key loi cu 'quiz:vocabMulti:0:0'", legacy.length === 0, "n=" + legacy.length);
    check("F4 vocabHardCardKey suy dung: vocabMulti:0 qi9 -> s0:0", w.eval("vocabHardCardKey({lesson:'vocabMulti:0', qi:9})") === "s0:0");
    check("F5 vocabHardCardKey suy dung: vocabMulti:2 qi21 -> s2:2", w.eval("vocabHardCardKey({lesson:'vocabMulti:2', qi:21})") === "s2:2");
    check("F6 vocabHardCardKey: tu da luu (kind srs) va bai khac -> null", w.eval("vocabHardCardKey({kind:'srs', lesson:'saved', qi:'w:x'})") === null && w.eval("vocabHardCardKey({lesson:'L1', qi:0})") === null);
  })();

  // ================= G. D4 tach So loi sai ZH =================
  (function () {
    const w = makeDom().w;
    const today = w.eval("todayStr()");
    w.eval("state.zhHard = {"
      + "'quiz:zh1:0': {kind:'quiz', lesson:'zh1', qi:0, q:'ZH-Q', options:['a','b'], a:0, why:'w', streak:0, level:0, fails:2, due:'" + today + "'},"
      + "'card:starter:0': {kind:'card', han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0, fails:0, streak:0, level:0, due:'" + today + "'}};");
    goReview(w, "zh");
    var t = txt(w, "#app");
    check("G1 So loi sai ZH: co 2 nhom 'Cau sai that (1)' + 'The dang on (1)'", t.indexOf("Câu sai thật (1)") >= 0 && t.indexOf("Thẻ đang ôn (1)") >= 0);
    // Nhan dien muc the qua nut "Hoc lai the nay" (data-zhhard-review="card:starter:0") — mat chu
    // van an theo thiet ke v89 (khong lo mat chu truoc buoi on), chi nhan duoc qua khoa muc.
    var appHtml = q(w, "#app").innerHTML;
    var iQuiz = appHtml.indexOf("ZH-Q"), iReal = appHtml.indexOf("Câu sai thật"), iOn = appHtml.indexOf("Thẻ đang ôn");
    var iCardBtn = appHtml.indexOf('data-zhhard-review="card:starter:0"');
    var iQuizBtn = appHtml.indexOf('data-zhhard-review="quiz:zh1:0"');
    check("G2 cau sai that nam duoi nhom 'Cau sai that', the dang on nam duoi nhom 'The dang on'", iReal >= 0 && iReal < iQuizBtn && iQuizBtn < iOn && iOn < iCardBtn, "real=" + iReal + " quizBtn=" + iQuizBtn + " on=" + iOn + " cardBtn=" + iCardBtn);
    check("G3 zhIsRealWrong: quiz fails>0 la that, card fails=0 la dang on", w.eval("zhIsRealWrong({kind:'quiz', fails:2})") === true && w.eval("zhIsRealWrong({kind:'card', fails:0})") === false);
  })();

  // ================= H. P2.9 form nhap tay du truong chuan =================
  (function () {
    const w = makeDom().w;
    w.eval("document.getElementById('app').innerHTML = supplementHTML(); wireSupplement();; /* v170 V8: form nap luoi — mo details Noi dung cua ban thi than moi nap (y nhu toggle handler o mine) */     var _sd = document.getElementById('mineGrpSupplement'); _sd.open = true; var _sb = document.getElementById('mineSupplementBody'); if (!_sb.hasAttribute('data-filled')) { _sb.setAttribute('data-filled', '1'); _sb.innerHTML = supplementBodyHTML(); wireSupplement(); }");
    var sel = q(w, "#myFTrack");
    sel.value = "tp"; sel.dispatchEvent(new w.Event("change", { bubbles: true }));
    var setSel = q(w, "#myFSet");
    setSel.value = setSel.options[0].value; setSel.dispatchEvent(new w.Event("change", { bubbles: true }));
    setVal(w, q(w, "#myFW"), "이웃"); setVal(w, q(w, "#myFVi"), "hàng xóm");
    clickEl(w, q(w, "#myFSave"));
    check("H1 TP thieu phien am Latin -> CHAN, khong luu", w.eval("state.myWords.length") === 0 && txt(w, "#myFMsg").indexOf("phiên âm Latin") >= 0, txt(w, "#myFMsg"));
    setVal(w, q(w, "#myFR"), "iut"); setVal(w, q(w, "#myFCol"), "a close neighbour");
    clickEl(w, q(w, "#myFSave"));
    check("H2 TP du phien am + cum tu -> luu, giu du r + col", w.eval("state.myWords.length") === 1 && w.eval("state.myWords[0].r") === "iut" && w.eval("state.myWords[0].col") === "a close neighbour");
    check("H3 myDisplayCard truyen du r + col", w.eval("myDisplayCard(state.myWords[0]).r") === "iut" && w.eval("myDisplayCard(state.myWords[0]).col") === "a close neighbour");
    // ZH thieu pinyin -> chan
    const w2 = makeDom().w;
    w2.eval("document.getElementById('app').innerHTML = supplementHTML(); wireSupplement();; /* v170 V8: form nap luoi — mo details Noi dung cua ban thi than moi nap (y nhu toggle handler o mine) */     var _sd = document.getElementById('mineGrpSupplement'); _sd.open = true; var _sb = document.getElementById('mineSupplementBody'); if (!_sb.hasAttribute('data-filled')) { _sb.setAttribute('data-filled', '1'); _sb.innerHTML = supplementBodyHTML(); wireSupplement(); }");
    var s2 = q(w2, "#myFTrack"); s2.value = "zh"; s2.dispatchEvent(new w2.Event("change", { bubbles: true }));
    var ss2 = q(w2, "#myFSet"); ss2.value = ss2.options[0].value; ss2.dispatchEvent(new w2.Event("change", { bubbles: true }));
    setVal(w2, q(w2, "#myFW"), "你"); setVal(w2, q(w2, "#myFVi"), "bạn");
    clickEl(w2, q(w2, "#myFSave"));
    check("H4 ZH thieu pinyin -> CHAN, khong luu", w2.eval("state.myWords.length") === 0 && txt(w2, "#myFMsg").indexOf("pinyin") >= 0);
    // EN thieu IPA -> chan
    const w3 = makeDom().w;
    w3.eval("document.getElementById('app').innerHTML = supplementHTML(); wireSupplement();; /* v170 V8: form nap luoi — mo details Noi dung cua ban thi than moi nap (y nhu toggle handler o mine) */     var _sd = document.getElementById('mineGrpSupplement'); _sd.open = true; var _sb = document.getElementById('mineSupplementBody'); if (!_sb.hasAttribute('data-filled')) { _sb.setAttribute('data-filled', '1'); _sb.innerHTML = supplementBodyHTML(); wireSupplement(); }");
    var s3 = q(w3, "#myFTrack"); s3.value = "en"; s3.dispatchEvent(new w3.Event("change", { bubbles: true }));
    var ss3 = q(w3, "#myFSet"); ss3.value = ss3.options[0].value; ss3.dispatchEvent(new w3.Event("change", { bubbles: true }));
    setVal(w3, q(w3, "#myFW"), "friend"); setVal(w3, q(w3, "#myFVi"), "bạn");
    clickEl(w3, q(w3, "#myFSave"));
    check("H5 EN thieu IPA -> CHAN, khong luu", w3.eval("state.myWords.length") === 0 && txt(w3, "#myFMsg").indexOf("IPA") >= 0);
  })();

  // ================= I. P2.10 cua vao gon + nut "Hoc bo tiep theo" =================
  (function () {
    const w = makeDom().w;
    var hw = w.eval("homeWordsHTML()");
    var nBtn = (hw.match(/data-home-vocabset=/g) || []).length;
    check("I1 homeWordsHTML chi con 1 nut 'Hoc bo tu nay' (khong liet ke tu + nghia)", nBtn === 1 && hw.indexOf("Học bộ từ này →") >= 0, "nBtn=" + nBtn);
    var nxt = w.eval("vocabNextSetInfo('en', 0)");
    check("I2 vocabNextSetInfo EN bo 0 -> bo 1", nxt && nxt.title === w.eval("__CONTENT.vocab[1].topic"), JSON.stringify(nxt));
    w.eval("state.track='en'; openLesson({type:'vocabFlash', setIdx:0});");
    w.eval("curLesson.fl.qi = curLesson.fl.order.length; render();");
    check("I3 man ket flashcard EN co nut 'Hoc bo tiep theo'", !!q(w, "#flNextSet"));
    // man ket kiem tra nhanh EN
    w.eval("state.track='en'; openLesson({type:'vocabQuick', setIdx:0});");
    w.eval("curLesson.qc.qi = curLesson.qc.order.length; render();");
    check("I4 man ket kiem tra nhanh EN co nut 'Hoc bo tiep theo'", !!q(w, "#qcNextSet"));
  })();

  // ================= J. P2.8 game ghi tu lo vao SRS + D2 =================
  (function () {
    const w = makeDom().w;
    const today = w.eval("todayStr()");
    const plus5 = w.eval("addDaysStr(todayStr(), 5)");
    var enW0 = w.eval("__CONTENT.vocab[0].cards[0].w");
    var enW1 = w.eval("__CONTENT.vocab[0].cards[1].w");
    // J1: EN the box3 hen xa -> keo ngay hen ve hom nay, giu nac
    w.eval("state.cards = {'s0:0': {box:3, due:'" + plus5 + "'}};");
    w.eval("recordGameMiss('" + enW0 + "', 'test');");
    check("J1 recordGameMiss EN box3: keo due ve hom nay, giu nac 3", w.eval("state.cards['s0:0'].due") === today && w.eval("state.cards['s0:0'].box") === 3, "due=" + w.eval("state.cards['s0:0'].due"));
    // J2: EN chua hoc -> tao the box0 den han ngay
    w.eval("recordGameMiss('" + enW1 + "', 'test');");
    check("J2 recordGameMiss EN chua hoc: tao the box0 den han hom nay", w.eval("state.cards['s0:1'] && state.cards['s0:1'].box") === 0 && w.eval("state.cards['s0:1'].due") === today);
    // J3: TC chua hoc -> tao the box0 den han hom nay trong kho chung (khong muc srs trong state.hard)
    var tcW = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';}).map(function(id){return tcTpVocab5Set('tc', id).cards[0].w;})[0]");
    w.eval("state.track='tc'; state.cards = {}; state.hard = {};");
    var tcHit = w.eval("gameMissCardFor('" + tcW + "')");
    w.eval("recordGameMiss('" + tcW + "', 'test');");
    check("J3 recordGameMiss TC chua hoc: tao the box0 den han hom nay trong kho chung", tcHit && w.eval("state.cards['" + tcHit.key + "'] && state.cards['" + tcHit.key + "'].box") === 0 && w.eval("state.cards['" + tcHit.key + "'].due") === today, "key=" + (tcHit && tcHit.key));
    check("J3b TC: KHONG tao muc srs trong state.hard (chi EN doc)", w.eval("Object.keys(state.hard).length") === 0);
    var tcDue = w.eval("tcTpDueCards90(true)");
    check("J3c TC: the lo hien trong 'The den han' cua tab On tap TC", tcHit && tcDue && tcDue.some(function (d) { return d.key === tcHit.key; }));
    // J4: ZH chua hoc -> tao muc zhHard kind card
    var zhHan = w.eval("zhSets()[0].set.cards[0].han");
    w.eval("state.track='zh'; state.zhHard = {}; recordGameMiss('" + zhHan + "', 'test');");
    var zhKeys = w.eval("Object.keys(state.zhHard)");
    check("J4 recordGameMiss ZH chua hoc: tao 1 muc the trong zhHard", zhKeys && zhKeys.length === 1 && w.eval("state.zhHard['" + zhKeys[0] + "'].kind") === "card", JSON.stringify(zhKeys));
    // J5: gameSrsStatusFor
    w.eval("state.track='en'; state.cards = {'s0:0': {box:3, due:'" + today + "'}, 's0:1': {box:5, due:'" + plus5 + "'}};");
    var st0 = w.eval("gameSrsStatusFor('" + w.eval("__CONTENT.vocab[0].cards[2].w") + "')");
    var st3 = w.eval("gameSrsStatusFor('" + enW0 + "')");
    var st5 = w.eval("gameSrsStatusFor('" + enW1 + "')");
    check("J5a gameSrsStatusFor chua hoc -> 'Chua hoc'", st0 === "Chưa học", st0);
    check("J5b gameSrsStatusFor box3 -> 'Nac nho 3/5'", st3.indexOf("Nấc nhớ 3/5") >= 0, st3);
    check("J5c gameSrsStatusFor box5 -> 'Da thuoc ✓'", st5.indexOf("Đã thuộc ✓") >= 0, st5);
  })();

  // ================= J6. Luyen Go e2e: tu roi -> ghi vao SRS =================
  await (async function () {
    const w = makeDom().w;
    const today = w.eval("todayStr()");
    var word = null;
    try {
      w.eval("G71LuyenGo.start();");
      await sleep(150);
      var st = w.G71LuyenGo._st;
      if (!st || !st.words || !st.words.length) { check("J6 Luyen Go: khoi dong game co tu", false, "no st"); return; }
      word = st.words[0].w;
      w.eval("G71LuyenGo._st.hearts = 1;");
      w.eval("G71LuyenGo._st.words[0].y = 1.03;");
      w.G71LuyenGo.logic.tick(st, 0.1, 0);
      await sleep(400);
      var over = w.eval("G71LuyenGo._st && G71LuyenGo._st.over");
      check("J6a Luyen Go: tu roi -> game ket thuc (het tim)", over === "lose", "over=" + over);
      check("J6c Luyen Go: man ket hien nut Choi lai (endScreen khong crash)", !!q(w, "#g71Replay"));
      var keyObj = w.eval("gameMissCardFor('" + word + "')");
      var key = keyObj && keyObj.key;
      check("J6b Luyen Go: tu roi duoc ghi vao SRS den han hom nay", key && w.eval("state.cards['" + key + "'] && state.cards['" + key + "'].due") === today, "key=" + key);
    } catch (e) { check("J6 Luyen Go e2e", false, e.message); }
  })();

  // ================= J7. Rong Lua D2: 3 lan thu thap -> cap 3 -> tang nac SRS =================
  (function () {
    const w = makeDom().w;
    const today = w.eval("todayStr()");
    var word = w.eval("__CONTENT.vocab[0].cards[0].w");
    var vi = w.eval("__CONTENT.vocab[0].cards[0].vi");
    try {
      w.eval("G71RongLua.start();");
      w.eval("G71RongLua.mergeCollected([{w:'" + word + "', vi:'" + vi + "', el:'fire'}]);");
      w.eval("G71RongLua.mergeCollected([{w:'" + word + "', vi:'" + vi + "', el:'fire'}]);");
      var keyObj = w.eval("gameMissCardFor('" + word + "')");
      var key = keyObj && keyObj.key;
      check("J7a Rong Lua: thu thap 2 lan -> cap 2, chua tang nac SRS", w.eval("state.cards['" + key + "']") == null || w.eval("state.cards['" + key + "'].box") !== 1);
      w.eval("G71RongLua.mergeCollected([{w:'" + word + "', vi:'" + vi + "', el:'fire'}]);");
      check("J7b Rong Lua: thu thap lan 3 -> cap 3 -> the tang len nac 1 trong SRS", w.eval("state.cards['" + key + "'] && state.cards['" + key + "'].box") === 1, "key=" + key);
    } catch (e) { check("J7 Rong Lua D2", false, e.message); }
  })();

  // ================= J8. Rong Lua endBattle e2e: quai thoat -> ghi vao SRS =================
  await (async function () {
    const w = makeDom().w;
    const today = w.eval("todayStr()");
    try {
      w.eval("G71RongLua.start();");
      await sleep(100);
      var btn = q(w, '[data-rl-level="1"]');
      if (!btn) { check("J8 Rong Lua: co nut Choi ai 1", false); return; }
      clickEl(w, btn);
      await sleep(200);
      var dbg = w.G71RongLua.debug();
      if (!dbg.battle || !dbg.battle.words || !dbg.battle.words.length) { check("J8 Rong Lua: tran bat dau co quai", false, JSON.stringify(dbg)); return; }
      var mw = dbg.battle.words[0].w;
      w.eval("G71RongLua.debug().battle.hearts = 1;");
      w.eval("G71RongLua.debug().battle.words[0].y = 1.0;");
      await sleep(600);
      var keyObj = w.eval("gameMissCardFor('" + mw + "')");
      var key = keyObj && keyObj.key;
      check("J8 Rong Lua: quai thoat (het tim) -> tu ghi vao SRS den han hom nay", key && w.eval("state.cards['" + key + "'] && state.cards['" + key + "'].due") === today, "key=" + key + " word=" + mw);
    } catch (e) { check("J8 Rong Lua endBattle e2e", false, e.message); }
  })();

  console.log("\n==== TONG: PASS " + pass + " / FAIL " + fail + " ====");
  process.exit(fail ? 1 : 0);
})();