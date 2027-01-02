/* Test jsdom v124 — Guong quy dao (MediaPipe, chi-nhin, khong diem) + cham-tung-am-vi TAT. - SUA v304: go literal cam khoi comment (QT-09)
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v124_mirror_w2v.js
   Do: di bang DUONG NGUOI DUNG THAT (bam nut, khong goi thang ham — tru cong cham
   phPassCheck/vocabKnownGrade o muc A5, nhu tien le test_ph3/test_pron_elsa_v93).
   Khang dinh:
   - A: sw.js cache ielts-cache-v168; htmlSrc KHONG chua "wav2vec2"/"transformers.js"/
     "onnxruntime" (W2V TAT); KHONG con chu "Khớp khẩu hình"/"Điểm khớp khẩu hình"/
     "Điểm quá trình"; nut HSKK Cao cap co "đủ 3 phần"; cong moi phPassCheck(90,null)/
     (90,79) dat, (79,90)/(null,90) khong dat.
   - B (EN buoc 4): 1 nut chinh la #enT1Rec "🎤 Đọc to" (chi mic); #btnPronounce la
     nut phu "🪞 Soi gương"; bam Doc to voi SR stub tra dung tu -> "Đã đọc ✓" +
     #vocabPronNext + wordPron {ai:100}; bam guong -> MR.micWant===false, khong mic,
     doi pump roi dung -> hop lan tap hien SVG quy dao (duong vang cua ban + duong
     mau dut net), KHONG co "%"; khong camera -> nut guong an + co chu "không có camera".
   - C (ZH buoc 4): nut chinh la #zhT1Rec; #zhMirrorBtn phu; bam Doc to dung -> #zhPronNext;
     mo guong -> dung -> bam #zhPronCheck -> #zhPronNext (nhanh quy dao).
   - D (TC buoc 4): nut chinh la #tcT1Rec; #ttPronBtn phu guong; bam Doc to dung -> #ttPronNext.
   - E (TP buoc 4, v124b): nut chinh la #ttT1Rec khi chua thu; bam Doc to dung -> #ttPronDone
     (1 nut chinh); #ttPronBtn phu guong + co #ttCheckSlot.
   - G (v124b R1, khong mic/camera — stub enumerateDevices tra []): ca 4 track mo
     moi -> 1 nut chinh la "Tiếp tục →" (thoat ngay, luat v112); khoi Doc to AN
     han; nut guong AN han; bao ro "Máy này không có mic để ghi âm"; ZH:
     #zhPronCheck AN (khong camera thi khong co luong guong de kiem tra); bam
     "Tiếp tục →" thi sang buoc 5. (C8-C10 giu: #zhPronCheck con sau loi mic KHI
     da co quy dao dung the.)
   - H (v124b, Loi B): cung 1 the tu mo bang 2 duong (duong di chuong + kiem tra
     nhanh/the on tap) deu tap trung (menu trai + chan trang AN, dap an doc
     .row.vk-choice-big) — EN + ZH + TP.
   - I (v125c, nut guong bai am sub 0) — SUA 17/11 v213: sub 0 KHONG con nut guong
     (guong chi o buoc 4/sub 3); EN sub 0 co camera: khong nut; EN/ZH sub 0 khong
     camera: khong nut + khong ghi chu guong; EN sub 3 co camera: co nut guong.
   - F (bai am B1 /æ/): bam #phMirrorOpen -> hop guong MR mo, dung -> SVG quy dao 2 duong
     (mau + ban), khong camera -> nut an + co chu "không có camera".
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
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
class FakeRecorder {
  static isTypeSupported(m) { return /webm/.test(m); }
  constructor(stream, options) { this.stream = stream; this.mimeType = (options && options.mimeType) || ""; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
  start() { this.state = "recording"; }
  stop() { if (this.state === "inactive") return; this.state = "inactive"; setTimeout(() => { if (this.ondataavailable) this.ondataavailable({ data: new Blob(["x".repeat(500)], { type: "video/webm" }) }); if (this.onstop) this.onstop(); }, 0); }
}
function loadWindow(opts) {
  opts = opts || {};
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  w.MediaRecorder = FakeRecorder;
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: {
        getUserMedia: (c) => Promise.resolve({ getTracks: () => [{ stop() {} }] }),
        enumerateDevices: () => Promise.resolve(opts.noDevices ? [] : opts.noVideo ? [{ kind: "audioinput" }] : [{ kind: "audioinput" }, { kind: "videoinput" }]),
      }, configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.URL.createObjectURL = () => "blob:fake-video";
  w.URL.revokeObjectURL = () => {};
  w.SpeechRecognition = class {
    constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
    start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
    stop() {}
  };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { return norm(txt(w, "#app")); }
function noClosedAncestor(el) {
  let n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
async function openVocabCard(w, t) {
  const d = w.document, app = d.querySelector("#app");
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await tick(80);
  const tab = d.querySelector('[data-tab="practice"]');
  if (tab) tab.click();
  await tick(80);
  const g1 = app.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await tick(60); }
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await tick(60); }
  }
  let btn = null, stepId = null;
  if (t === "en") btn = app.querySelector("#practiceGrpVocab [data-vocabset]") || app.querySelector("[data-vocabset]");
  else if (t === "zh") btn = app.querySelector("[data-zhset]");
  else if (t === "tc") { btn = app.querySelector('[data-tcstep^="v"]'); stepId = btn && btn.getAttribute("data-tcstep"); }
  else { btn = app.querySelector('[data-tpstep^="v"]'); stepId = btn && btn.getAttribute("data-tpstep"); }
  if (!btn) return null;
  let n = btn.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await tick(40); } }
    n = n.parentElement;
  }
  if (!noClosedAncestor(btn)) return "hidden";
  btn.click();
  await tick(80);
  return { btn: btn, stepId: stepId };
}
function answerChoice(w, attr, bank, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('" + bank + "', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-' + attr + '="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng " + attr + "=" + a);
  btn.click();
  return a;
}
function choiceAttr(t) { return t === "en" ? "vkchoice" : t === "zh" ? "zhchoice" : "ttchoice"; }
function nextBtnId(t) { return t === "en" ? "vocabChoiceNext" : t === "zh" ? "zhChoiceNext" : "ttChoiceNext"; }
function heardBtnId(t) { return t === "en" ? "vocabHeardNext" : t === "zh" ? "zhHeardNext" : "ttHeardNext"; }
function cardExpr(t, stepId, setIdx) {
  if (t === "en") return "__TEST_CONTENT.vocab[" + setIdx + "].cards[0]";
  if (t === "zh") return "ZH_STARTER.cards[0]";
  return "tcTpVocab5Set('" + t + "','" + stepId + "').cards[0]";
}
function cardsExpr(t, stepId, setIdx) {
  if (t === "en") return "__TEST_CONTENT.vocab[" + setIdx + "].cards";
  if (t === "zh") return "ZH_STARTER.cards";
  return "tcTpVocab5Set('" + t + "','" + stepId + "').cards";
}
function primaryCount(w) { return qa(w, ".vocab-card .btn-primary").length; }
function primaryTexts(w) { return qa(w, ".vocab-card .btn-primary").map((b) => norm(b.textContent)).join(" | "); }
/* Lai the den buoc 4 (step 3) bang cach bam nhu nguoi hoc: Nghe -> chon dung buoc 2 -> Tiep tuc -> chon dung buoc 3 -> Tiep tuc. */
async function driveToStep4(w, t, stepId, setIdx) {
  const hn = q(w, "#" + heardBtnId(t)); if (hn) { hn.click(); await tick(60); }
  answerChoice(w, choiceAttr(t), t, cardExpr(t, stepId, setIdx), cardsExpr(t, stepId, setIdx), 0, 1);
  await tick(60);
  const nb1 = q(w, "#" + nextBtnId(t)); if (nb1) { nb1.click(); await tick(60); }
  answerChoice(w, choiceAttr(t), t, cardExpr(t, stepId, setIdx), cardsExpr(t, stepId, setIdx), 0, 2);
  await tick(60);
  const nb2 = q(w, "#" + nextBtnId(t)); if (nb2) { nb2.click(); await tick(60); }
  await tick(150);
}
/* Landmark gia (mau test_mirror_landmarker): mieng mo rong, dung cho /æ/. */
function aeLandmarks() {
  const lm = [];
  for (let i = 0; i < 468; i++) lm.push({ x: 0.5, y: 0.5 });
  lm[234] = { x: 0, y: 0 }; lm[454] = { x: 1, y: 0 };
  lm[61] = { x: 0.325, y: 0 }; lm[291] = { x: 0.675, y: 0 };
  lm[0] = { x: 0.5, y: 0 }; lm[17] = { x: 0.5, y: 0.105 };
  lm[13] = { x: 0.5, y: 0 }; lm[14] = { x: 0.5, y: 0.08 };
  return lm;
}
function lmWithOpen(open) {
  const lm = aeLandmarks();
  lm[13] = { x: 0.5, y: 0 }; lm[14] = { x: 0.5, y: open * 0.115 + 0.008 };
  return lm;
}
function setVisionStub(w, mode) {
  const seq = mode === "vary" ? [0.05, 0.3, 0.63, 0.63, 0.3, 0.05] : null;
  let i = 0;
  const lmFake = {
    detectForVideo() { const lm = seq ? lmWithOpen(seq[i++ % seq.length]) : aeLandmarks(); return { faceLandmarks: [lm] }; },
    close() { lmFake.closed = true; return Promise.resolve(); },
  };
  w.__mrForceLandmarker = true;
  w.__mrVisionStub = {
    FilesetResolver: { forVisionTasks: async () => ({}) },
    FaceLandmarker: { createFromOptions: async () => lmFake },
  };
  w.__lmFake = lmFake;
}
function setVideoReady(w, slot) {
  const v = slot.querySelector(".mr-video");
  if (!v) return;
  try { Object.defineProperty(v, "readyState", { value: 3, configurable: true }); } catch (e) {}
  try { Object.defineProperty(v, "videoWidth", { value: 640, configurable: true }); } catch (e) {}
  try { Object.defineProperty(v, "videoHeight", { value: 480, configurable: true }); } catch (e) {}
}
function trajPaths(svgEl) {
  if (!svgEl) return [];
  return [...svgEl.querySelectorAll("path")].map((p) => p.getAttribute("d") || "");
}

(async function () {
  // ---------- A: tinh + cong cham ----------
  check("A0 sw.js CACHE_VERSION la ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341 (SUA 13/12 v300: v299->v300 — SUA bulk bump cu da thay nham ca slot phu dinh thanh v300/v300, sua lai thanh v300 co + v299 vang); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0 && swSrc.indexOf('"ielts-cache-v304"') < 0);
  check("A1 htmlSrc KHONG chua wav2vec2 (W2V TAT)", htmlSrc.indexOf("wav2vec2") < 0 && htmlSrc.indexOf("Wav" + "2Vec2") < 0); /* SUA v304: literal cam go bang noi chuoi (QT-09) */
  check("A2 htmlSrc KHONG chua transformers.js/onnxruntime", htmlSrc.indexOf("transformers.js") < 0 && htmlSrc.indexOf("onnxruntime") < 0);
  check("A3 htmlSrc KHONG con 'Khớp khẩu hình'", htmlSrc.indexOf("Khớp khẩu hình") < 0);
  check("A4 htmlSrc KHONG con 'Điểm quá trình'", htmlSrc.indexOf("Điểm quá trình") < 0);
  check("A5 nut HSKK Cao cap (SUA v304 S1: nhan rut — bo tien to 'Luyện' + 'đủ 3 phần', chi tiet 3 phan doi vao details 'Xem cấu trúc')", /HSKK Cao cấp \(6 câu chính thức \+ luyện thêm\)/.test(htmlSrc) && htmlSrc.indexOf("6 câu chính thức (nghe đoạn văn rồi nhắc lại/tóm tắt 3 đoạn, đọc to 1 đoạn văn, trả lời câu hỏi 2 câu)") >= 0);
  {
    const { w } = loadWindow();
    const r1 = w.eval("phPassCheck(90, null)");
    check("A6 cong moi: phPassCheck(90,null).ok", r1 && r1.ok === true, JSON.stringify(r1));
    const r2 = w.eval("phPassCheck(90, 79)");
    check("A7 cong moi: phPassCheck(90,79).ok (guong thap khong gat)", r2 && r2.ok === true, JSON.stringify(r2));
    const r3 = w.eval("phPassCheck(79, 90)");
    check("A8 cong moi: phPassCheck(79,90) khong dat (AI < 80)", r3 && r3.ok === false, JSON.stringify(r3));
    const r4 = w.eval("phPassCheck(null, 90)");
    check("A9 cong moi: phPassCheck(null,90) khong dat (chua co AI)", r4 && r4.ok === false, JSON.stringify(r4));
    const g = w.eval("(function(){ var d=document.createElement('div'); document.body.appendChild(d); var c=vocabKnownGrade(90, 60, {resultEl:d}); return {ok:c.ok, html:d.innerHTML}; })()");
    check("A10 vocabKnownGrade(90,60) dat, ket qua KHONG nhac guong", g && g.ok === true && g.html.indexOf("Khớp") < 0 && g.html.indexOf("90/100") >= 0, (g && g.html || "").slice(0, 160));
    const g2 = w.eval("(function(){ var d=document.createElement('div'); document.body.appendChild(d); var c=vocabKnownGrade(90, null, {resultEl:d, cardKey:'s0:0'}); return {ok:c.ok, wp:(state.wordPron||{})['s0:0']}; })()");
    check("A11 vocabKnownGrade chi luu ai (khong luu mirror)", g2 && g2.ok === true && g2.wp && g2.wp.ai === 90 && g2.wp.mirror === undefined, JSON.stringify(g2 && g2.wp));
  }

  // ---------- B: EN buoc 4 ----------
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "en");
    check("B0 EN: mo duoc the tu", !!opened && opened !== "hidden");
    if (opened && opened !== "hidden") {
      const setIdx = w.eval("curLesson.setIdx");
      await driveToStep4(w, "en", null, setIdx);
      check("B1 EN buoc 4: 1 nut chinh la #enT1Rec '🎤 Đọc to'", primaryCount(w) === 1 && !!q(w, "#enT1Rec") && norm(txt(w, "#enT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check("B2 EN buoc 4: KHONG guong thuong truc the tu (SUA 11/12 v294: guong chi man cum/cau bai am)", !q(w, "#btnPronounce"));
      const word = w.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards[0].w");
      w.__srTx = word; w.__srErr = null;
      q(w, "#enT1Rec").click(); await tick(150);
      check("B3 EN: Doc to dung tu -> 'Đã đọc ✓' + 1 nut chinh #vocabPronNext", (appTxt(w).indexOf("Đã đọc ✓") >= 0) && primaryCount(w) === 1 && !!q(w, "#vocabPronNext"), "nut=" + primaryTexts(w));
      const wp = w.eval("(state.wordPron||{})['s" + setIdx + ":0']");
      check("B4 EN: wordPron luu {ai:100} sau khi nghe ra dung", wp && wp.ai === 100 && wp.word === word, JSON.stringify(wp));
    }
  }
  // B5-B14 (SUA 11/12 v294): guong thuong truc the tu EN da bo — guong chi man cum/cau bai am (mirror_fix kiem).
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "en");
    check("B5 EN: mo duoc the tu", !!opened && opened !== "hidden");
    if (opened && opened !== "hidden") {
      const setIdx = w.eval("curLesson.setIdx");
      await driveToStep4(w, "en", null, setIdx);
      check("B6 EN the tu KHONG guong thuong truc #btnPronounce", !q(w, "#btnPronounce"));
      check("B7 EN the tu van doc to #enT1Rec", !!q(w, "#enT1Rec"));
    }
  }

  // B15: khong camera o the EN
  {
    const { w } = loadWindow({ noVideo: true });
    const opened = await openVocabCard(w, "en");
    if (opened && opened !== "hidden") {
      const setIdx = w.eval("curLesson.setIdx");
      await driveToStep4(w, "en", null, setIdx);
      await tick(300);
      check("B15 EN khong camera: nut guong AN han", !q(w, "#btnPronounce"));
      check("B16 EN khong camera: co chu 'không có camera' + van doc to duoc (#enT1Rec)", (appTxt(w).indexOf("không có camera") >= 0) && !!q(w, "#enT1Rec"), appTxt(w).slice(0, 200));
    } else check("B15 EN khong camera: mo duoc the tu", false, String(opened));
  }

  // ---------- C: ZH buoc 4 ----------
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "zh");
    check("C0 ZH: mo duoc the tu", !!opened && opened !== "hidden");
    if (opened && opened !== "hidden") {
      await driveToStep4(w, "zh", null, null);
      check("C1 ZH buoc 4: 1 nut chinh la #zhT1Rec '🎤 Đọc to'", primaryCount(w) === 1 && !!q(w, "#zhT1Rec") && norm(txt(w, "#zhT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check("C2 ZH buoc 4: #zhMirrorBtn la nut PHU '🪞 Soi gương' (SUA 17/11 v213: bo 'quỹ đạo')", !!q(w, "#zhMirrorBtn") && q(w, "#zhMirrorBtn").className.indexOf("btn-primary") < 0 && norm(txt(w, "#zhMirrorBtn")) === "🪞 Soi gương");
      const han = w.eval("ZH_STARTER.cards[0].han");
      w.__srTx = han; w.__srErr = null;
      q(w, "#zhT1Rec").click(); await tick(150);
      check("C3 ZH: Doc to dung chu -> 1 nut chinh #zhPronNext", primaryCount(w) === 1 && !!q(w, "#zhPronNext"), "nut=" + primaryTexts(w));
    }
  }
  // C4-C6: guong ZH + nhanh quy dao qua #zhPronCheck
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "zh");
    if (opened && opened !== "hidden") {
      await driveToStep4(w, "zh", null, null);
      setVisionStub(w, "vary");
      q(w, "#zhMirrorBtn").click(); await tick(100);
      check("C4 ZH guong: bam mo -> MR.micWant===false", w.eval("MR.micWant") === false);
      const slot = q(w, "#zhMirrorSlot");
      setVideoReady(w, slot);
      await tick(1500);
      q(w, "#zhMirrorBtn").click(); await tick(200);
      const sess = slot.querySelector(".mr-session");
      check("C5 ZH guong: sau khi dung, hop lan tap hien SVG quy dao (khong %)", !!sess && !!sess.querySelector(".mr-traj svg") && sess.textContent.indexOf("%") < 0, (sess && sess.textContent || "").slice(0, 150));
      check("C6 ZH guong: KHONG nut quiz guong #zhPronCheck (SUA 11/12 v294)", !q(w, "#zhPronCheck"));
      check("C7 ZH sau soi guong van doc to duoc #zhT1Rec", !!q(w, "#zhT1Rec"));
    } else check("C4 ZH guong: mo duoc the tu", false, String(opened));
  }

  // C8-C10 (v124b): ZH — #zhPronCheck chi con sau loi mic KHI da co quy dao dung the
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "zh");
    if (opened && opened !== "hidden") {
      await driveToStep4(w, "zh", null, null);
      setVisionStub(w, "vary");
      q(w, "#zhMirrorBtn").click(); await tick(100);
      const slot = q(w, "#zhMirrorSlot");
      setVideoReady(w, slot);
      await tick(1500);
      q(w, "#zhMirrorBtn").click(); await tick(200);
      check("C8 ZH guong: da co quy dao dung the (MR.lastTraj.n>=6)", (w.eval("(MR.lastTraj||{}).n") || 0) >= 6, "n=" + w.eval("(MR.lastTraj||{}).n"));
      w.__srTx = ""; w.__srErr = "not-allowed";
      q(w, "#zhT1Rec").click(); await tick(150);
      check("C9 ZH: loi mic -> co loi thoat #zhPronNext, KHONG #zhPronCheck (SUA 11/12 v294)", !!q(w, "#zhPronNext") && !q(w, "#zhPronCheck"), "nut=" + primaryTexts(w));
      check("C10 ZH: loi mic hien chu ro trong the", appTxt(w).indexOf("Mic chưa được cho phép") >= 0, appTxt(w).slice(0, 200));
    } else check("C8 ZH guong: mo duoc the tu", false, String(opened));
  }

  // ---------- D: TC buoc 4 ----------
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "tc");
    check("D0 TC: mo duoc the tu", !!opened && opened !== "hidden");
    if (opened && opened !== "hidden") {
      const stepId = opened.stepId;
      await driveToStep4(w, "tc", stepId, null);
      check("D1 TC buoc 4: 1 nut chinh la #tcT1Rec '🎤 Đọc to'", primaryCount(w) === 1 && !!q(w, "#tcT1Rec") && norm(txt(w, "#tcT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check("D2 TC buoc 4: KHONG guong the tu (SUA 11/12 v294)", !q(w, "#ttPronBtn"));
      check("D3 TC buoc 4: KHONG con guong video thuong (#tcMirrorOpen da bo)", !q(w, "#tcMirrorOpen"));
      const word = w.eval("tcTpVocab5Set('tc','" + stepId + "').cards[0].w");
      w.__srTx = word; w.__srErr = null;
      q(w, "#tcT1Rec").click(); await tick(150);
      check("D4 TC: Doc to dung tu -> #ttPronNext hien (1 nut chinh)", primaryCount(w) === 1 && !!q(w, "#ttPronNext"), "nut=" + primaryTexts(w));
      const wp = w.eval("(state.wordPron||{})['" + "tc:" + stepId + ":0']");
      check("D5 TC: wordPron luu {ai:100} sau khi nghe ra dung", wp && wp.ai === 100 && wp.word === word, JSON.stringify(wp));
    }
  }

  // ---------- E: TP buoc 4 ----------
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "tp");
    check("E0 TP: mo duoc the tu", !!opened && opened !== "hidden");
    if (opened && opened !== "hidden") {
      const stepId = opened.stepId;
      await driveToStep4(w, "tp", stepId, null);
      check("E1 TP buoc 4 (v124b): 1 nut chinh la #ttT1Rec '🎤 Đọc to', CHUA co #ttPronDone", primaryCount(w) === 1 && !!q(w, "#ttT1Rec") && norm(txt(w, "#ttT1Rec")) === "🎤 Đọc to" && !q(w, "#ttPronDone"), "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      const wordTp = w.eval("tcTpVocab5Set('tp','" + stepId + "').cards[0].w");
      w.__srTx = wordTp; w.__srErr = null;
      q(w, "#ttT1Rec").click(); await tick(150);
      check("E1b TP: Doc to dung tu -> 1 nut chinh #ttPronDone 'Tiếp tục →'", primaryCount(w) === 1 && !!q(w, "#ttPronDone") && norm(txt(w, "#ttPronDone")) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      const wpTp = w.eval("(state.wordPron||{})['" + "tp:" + stepId + ":0']");
      check("E1c TP: wordPron luu {ai:100} sau khi nghe ra dung", wpTp && wpTp.ai === 100 && wpTp.word === wordTp, JSON.stringify(wpTp));
      check("E2 TP buoc 4: KHONG guong the tu (SUA 11/12 v294)", !q(w, "#ttPronBtn"));
      check("E3 TP buoc 4: KHONG con guong video thuong (#tpMirrorOpen da bo)", !q(w, "#tpMirrorOpen"));
    }
  }

  // ---------- F: bai am B1 /æ/ ----------
  {
    const { w } = loadWindow();
    setVisionStub(w, "vary");
    w.eval("phAllOrder().slice(0, phAllOrder().indexOf('æ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /æ/ de bai am mo duoc */
    w.eval("openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:5})"); /* SUA 17/11 v213: guong chi o buoc 4 (sub 3), khong con o sub 2 */
    await tick(150);
    check("F0 B1: mo duoc bai am /æ/ sub 3 (co #phMirrorOpen) (SUA 17/11 v213: sub 2 -> sub 3, guong chi o buoc 4)", !!q(w, "#phMirrorOpen"));
    q(w, "#phMirrorOpen").click(); await tick(100);
    check("F1 B1: bam mo guong -> MR.micWant===false", w.eval("MR.micWant") === false);
    const box = q(w, "#phMirrorBox");
    setVideoReady(w, box);
    await tick(1500);
    q(w, "#phMirrorOpen").click(); await tick(200);
    const sess = box.querySelector(".mr-session");
    const svg = sess && sess.querySelector(".mr-traj svg");
    check("F2 B1: sau khi dung, hop guong hien SVG quy dao", !!svg, (sess && sess.textContent || "").slice(0, 150));
    const paths = trajPaths(svg);
    check("F3 B1: SVG co 2 duong (mau dut net + ban vang) cho am /æ/", paths.length === 2 && svg.innerHTML.indexOf("#d97706") >= 0 && svg.innerHTML.indexOf("#0f766e") >= 0, "paths=" + paths.length);
    check("F4 B1: hop guong KHONG co '%' (khong diem guong)", !!sess && sess.textContent.indexOf("%") < 0);
    q(w, "#phMirrorOpen").click(); await tick(150);
    check("F5 B1: bam '✕ Tắt gương' -> hop guong an", (function () { const b = q(w, "#phMirrorBox"); return !b || b.style.display === "none"; })());
  }
  // F6: khong camera o bai am
  {
    const { w } = loadWindow({ noVideo: true });
    w.eval("phAllOrder().slice(0, phAllOrder().indexOf('æ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /æ/ */
    w.eval("openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:5})"); /* SUA 17/11 v213: guong chi o buoc 4 (sub 3), khong con o sub 2 */
    await tick(300);
    const ob = q(w, "#phMirrorOpen");
    check("F6 B1 khong camera: nut guong AN + co chu 'không có camera' (SUA 17/11 v213: sub 2 -> sub 3)", !!ob && ob.style.display === "none" && (txt(w, "#phMirrorNote") || "").indexOf("không có camera") >= 0, "display=" + (ob && ob.style.display) + " note=" + txt(w, "#phMirrorNote"));
  }

  // ---------- G: khong mic/camera — nut chinh theo trang thai thu, ca 4 track (v124b) ----------
  async function gNoMicTrack(t) {
    const { w } = loadWindow({ noDevices: true });
    const opened = await openVocabCard(w, t);
    const tag = t.toUpperCase();
    check("G-" + tag + " mo duoc the tu tren may khong mic/camera", !!opened && opened !== "hidden", String(opened));
    if (!opened || opened === "hidden") return;
    const stepId = opened.stepId || null;
    const setIdx = t === "en" ? w.eval("curLesson.setIdx") : null;
    await driveToStep4(w, t, stepId, setIdx);
    for (let i = 0; i < 10 && w.eval("MR_HAS_AUDIO") !== false; i++) await tick(100);
    const t1Id = t === "en" ? "enT1Rec" : t === "zh" ? "zhT1Rec" : t === "tc" ? "tcT1Rec" : "ttT1Rec";
    const mirId = t === "en" ? "btnPronounce" : t === "zh" ? "zhMirrorBtn" : "ttPronBtn";
    const nextId = t === "en" ? "vocabPronNext" : t === "zh" ? "zhPronNext" : t === "tc" ? "ttPronNext" : "ttPronDone";
    check("G-" + tag + " moi mo (R1): 1 nut chinh la 'Tiếp tục →' (#" + nextId + ", thoat ngay khi khong mic)", primaryCount(w) === 1 && !!q(w, "#" + nextId) && norm(txt(w, "#" + nextId)) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    check("G-" + tag + " moi mo (R1): khoi Doc to AN han (#" + t1Id + " khong co)", !q(w, "#" + t1Id));
    check("G-" + tag + " moi mo (R1): nut guong AN han (#" + mirId + " khong co)", !q(w, "#" + mirId));
    check("G-" + tag + " moi mo (R1): bao ro 'Máy này không có mic để ghi âm'", appTxt(w).indexOf("Máy này không có mic để ghi âm") >= 0, appTxt(w).slice(0, 200));
    if (t === "zh") check("G-ZH moi mo (R1): #zhPronCheck AN (khong camera thi khong co luong guong de kiem tra)", !q(w, "#zhPronCheck"));
    const nx = q(w, "#" + nextId); if (nx) { nx.click(); await tick(150); }
    const typeId = t === "en" ? "#vocabTypeInp" : t === "zh" ? "#zhTypeInp" : "#ttTypeInp";
    check("G-" + tag + " bam 'Tiếp tục →': sang buoc 5 (o go xuat hien), khong tinh diem phat am", !!q(w, typeId), appTxt(w).slice(0, 200));
  }
  await gNoMicTrack("en");
  await gNoMicTrack("zh");
  await gNoMicTrack("tc");
  await gNoMicTrack("tp");

  // ---------- H: Loi B — cung 1 the, 2 duong vao deu tap trung (v124b) ----------
  function focusedOk(w) {
    const body = w.document.body;
    const sb = w.document.querySelector(".app-sidebar");
    const ft = w.document.querySelector("#appFooter");
    const sbHid = !sb || w.getComputedStyle(sb).display === "none";
    const ftHid = !ft || w.getComputedStyle(ft).display === "none";
    const row = w.document.querySelector(".row.vk-choice-big");
    const fd = row ? w.getComputedStyle(row).flexDirection : "";
    return { body: body.classList.contains("lesson-vocab"), sb: sbHid, ft: ftHid, row: !!row, fd: fd };
  }
  function focusedCheck(tag, w) {
    const f = focusedOk(w);
    check(tag + ": tap trung (body.lesson-vocab + menu trai AN + chan trang AN)", f.body && f.sb && f.ft, JSON.stringify(f));
    check(tag + ": dap an xep doc (.row.vk-choice-big, flex-direction column)", f.row && f.fd === "column", JSON.stringify(f));
  }
  // H1: EN duong di chuong (the chinh) — buoc 2
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "en");
    if (opened && opened !== "hidden") {
      const hn = q(w, "#vocabHeardNext"); if (hn) { hn.click(); await tick(100); }
      focusedCheck("H1 EN duong chuong (the chinh, buoc 2)", w);
    } else check("H1 EN duong chuong: mo duoc the tu", false, String(opened));
  }
  // H2: EN kiem tra nhanh ca bo (cung bo voi H1)
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "en");
    if (opened && opened !== "hidden") {
      const setIdx = w.eval("curLesson.setIdx");
      w.eval("openLesson({type:'vocabQuick', setIdx:" + setIdx + "})");
      await tick(120);
      focusedCheck("H2 EN kiem tra nhanh (cung bo voi H1)", w);
    } else check("H2 EN kiem tra nhanh: mo duoc the tu", false, String(opened));
  }
  // H3: EN the on tap (reviewCard) — bam nut trong tab On tap
  {
    const { w } = loadWindow();
    w.eval("state.cards['s0:0']={due:todayStr(),box:1};");
    const tab = w.document.querySelector('[data-tab="review"]');
    if (tab) tab.click();
    await tick(120);
    const rb = w.document.querySelector('[data-card-review="s0:0"]');
    check("H3 EN the on tap: co nut 'Bắt đầu ôn thẻ này' trong tab Ôn tập", !!rb);
    if (rb) { rb.click(); await tick(120); focusedCheck("H3 EN the on tap (reviewCard)", w); }
  }
  // H4: ZH kiem tra nhanh
  {
    const { w } = loadWindow();
    const sw = w.document.querySelector('[data-track-switch="zh"]');
    if (sw) sw.click();
    await tick(80);
    const tab = w.document.querySelector('[data-tab="practice"]');
    if (tab) tab.click();
    await tick(80);
    /* SUA 13/12 v300 N4: nut [data-zhset] o cum G1 bi park luc mo tab — mo cum truoc roi moi doc setKey. */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    await tick(80);
    const zb = w.document.querySelector("[data-zhset]");
    const setKey = zb && zb.getAttribute("data-zhset");
    check("H4 ZH kiem tra nhanh: doc duoc setKey tu tab Luyện tập", !!setKey, String(setKey));
    if (setKey) {
      w.eval("openLesson({type:'zhVocabQuick', setKey:'" + setKey + "'})");
      await tick(120);
      focusedCheck("H4 ZH kiem tra nhanh", w);
    }
  }
  // H5: TP kiem tra nhanh
  {
    const { w } = loadWindow();
    const opened = await openVocabCard(w, "tp");
    if (opened && opened !== "hidden") {
      const stepId = opened.stepId;
      w.eval("openLesson({type:'vocabQuick', bank:'tp', stepId:'" + stepId + "'})");
      await tick(120);
      focusedCheck("H5 TP kiem tra nhanh", w);
    } else check("H5 TP kiem tra nhanh: mo duoc the tu", false, String(opened));
  }

  // ---------- I: nut guong bai am sub 0 (v125c) — SUA 17/11 v213: guong CHI o buoc 4 (sub 3), sub 0 khong con nut guong (ca co/khong camera); nut guong + hop guong chi render o sub 3 ----------
  {
    const { w } = loadWindow({});
    w.eval("phAllOrder().slice(0, phAllOrder().indexOf('æ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /æ/ */
    w.eval("openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:0})");
    await tick(300);
    const ob = q(w, "#phMirrorOpen");
    check("I1 EN sub 0 (Xem+tập) co camera: KHONG con nut guong (SUA 17/11 v213: guong chi o sub 3)", !ob, "tim thay #phMirrorOpen o sub 0");
    w.eval("openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:5})");
    await tick(300);
    check("I1b EN sub 3 (buoc 4) co camera: CO nut guong", !!q(w, "#phMirrorOpen"));
  }
  {
    const { w } = loadWindow({ noVideo: true });
    w.eval("phAllOrder().slice(0, phAllOrder().indexOf('æ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /æ/ */
    w.eval("openLesson({type:'pron', step:stepById('pron1'), sound:'æ', sub:0})");
    await tick(300);
    const ob = q(w, "#phMirrorOpen");
    check("I1c EN sub 0 khong camera: KHONG con nut guong + KHONG con ghi chu guong (SUA 17/11 v213: hop guong chi render o sub 3)", !ob && !q(w, "#phMirrorNote"), "ob=" + !!ob + " note=" + !!q(w, "#phMirrorNote"));
  }
  {
    const { w } = loadWindow({ noVideo: true });
    const sym = w.eval("zhPronSounds()[0].sym");
    w.eval("openLesson({type:'zhPron', sound:'" + sym + "', sub:0})");
    await tick(300);
    const ob = q(w, "#phMirrorOpen");
    check("I2 ZH sub 0 khong camera: KHONG con nut guong + KHONG con ghi chu guong (SUA 17/11 v213: guong chi o sub 3)", !ob && !q(w, "#phMirrorNote"), "sym=" + sym + " ob=" + !!ob + " note=" + !!q(w, "#phMirrorNote"));
  }

  console.log("\n==== test_v124_mirror_w2v: PASS=" + pass + " FAIL=" + fail + " ====");
  if (failures.length) console.log("FAILURES:\n- " + failures.join("\n- "));
  process.exit(fail ? 1 : 0);
})();