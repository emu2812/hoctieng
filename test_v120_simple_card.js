/* Test jsdom v120b — The tu don gian nhu Duolingo/Memrise (Bui phan 12:05 09/11) + va 3 cho
   kiem render live v120 (Bui 15:45 09/11): (1) 4 o dap an TO full-width 1 o 1 hang;
   (2) an luon menu trai + chan trang khi dang hoc the; (3) sau dap an sai co nut
   "Tiep tuc ->" (khong bat bam dap an dung moi di tiep).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v120_simple_card.js
   Do: mo the tu bang DUONG NGUOI DUNG THAT (tab Luyen tap -> nhom G1 -> nut bo),
   di du 5 buoc moi track (en/zh/tc/tp) va khang dinh:
   - Man hoc chi con thanh tien do mong + nut dong (X); thanh tren (.app-topbar)
     AN HAN trong man hoc, hien lai khi thoat; thanh duoi (#bottombar) cung an.
   - Moi buoc chi 1 viec, dung 1 nut hanh dong chinh (btn-primary): buoc nghe/
     chon nghia/dien ngu canh/phat am/go tu; truoc khi tra loi buoc chon thi
     0 nut chinh (chinh 4 o dap an la hanh dong) — TRU buoc 2 (nghe roi chon
     nghia): dung 1 nut chinh "🔊 Nghe" ca 4 track (N12: v300 EN/ZH,
     SUA 14/12 v301 P1-A mo rong sang TC/TP/T5).
   - Khong con: "Bo qua the nay", "<- The truoc", "<- Quay lai" (thanh duoi),
     video nguoi ban dia o buoc != buoc nghe, nut Phat am/Soi guong o buoc
     != buoc phat am, chan the (.vocab-foot), khoi "Them" (meo nho/tra tu).
   - Buoc 4 phat am la man rieng day du (mic/guongs/diem AI); buoc 5 go tu
     van hoat dong (go sai co phan hoi, go dung moi hien "Tiep tuc").
   - Nut "Nghe" phat lai tu dang hoi thi GIU (mot phan cua cau hoi).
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
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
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
function dispOf(w, el) { if (!el) return "khong-co"; try { return w.getComputedStyle(el).display; } catch (e) { return "?"; } }
function appTxt(w) { return norm(txt(w, "#app")); }
function noClosedAncestor(el) {
  let n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
/* Mo the tu dau tien cua track bang duong nguoi dung that (nhu probe v118c). */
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
/* Bam dap an dung cua cau chon o buoc hien tai (tinh qua vkStepChoice). */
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
function listenId(t) { return t === "en" ? "btnSpeak" : t === "zh" ? "zhListen" : "ttListen"; }
function prevId(t) { return t === "en" ? "btnPrev" : t === "zh" ? "zhPrev" : "ttPrev"; }
function skipId(t) { return t === "en" ? "vocabSkipBtn" : t === "zh" ? "zhSkipBtn" : "ttSkipBtn"; }
/* v120 probe: bo EN mo duoc qua nut G1 la bo 24 ("Tu vung lop hoc dau tien"),
   KHONG phai bo 0 — phai doc setIdx that tu curLesson, khong hardcode. */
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
function totalCards(w, t, stepId, setIdx) {
  if (t === "en") return w.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards.length");
  if (t === "zh") return w.eval("ZH_STARTER.cards.length");
  return w.eval("tcTpVocab5Set('" + t + "','" + stepId + "').cards.length");
}
/* So nut hanh dong chinh (btn-primary) trong the hien tai. */
function primaryCount(w) { return qa(w, ".vocab-card .btn-primary").length; }
function primaryTexts(w) { return qa(w, ".vocab-card .btn-primary").map((b) => norm(b.textContent)).join(" | "); }
/* Khang dinh chung cho moi buoc: man hoc toi gian (khong nut thua, khong chan/khoi Them). */
function checkMinimal(w, t, stepName) {
  check(t + " " + stepName + ": KHONG con nut 'Bỏ qua thẻ này' (" + skipId(t) + ")", !q(w, "#" + skipId(t)));
  check(t + " " + stepName + ": KHONG con nut '← Thẻ trước' (" + prevId(t) + ")", !q(w, "#" + prevId(t)));
  check(t + " " + stepName + ": KHONG con nut '← Quay lại' tren the (chi con X dong man hoc)", !qa(w, ".vocab-card button").some((b) => norm(b.textContent).indexOf("Quay lại") >= 0));
  check(t + " " + stepName + ": KHONG con chan the (.vocab-foot — bo dem The/Vong/Nac nho)", !q(w, ".vocab-foot"));
  check(t + " " + stepName + ": KHONG con khoi 'Thêm' (meo nho/tra tu/danh dau kho) trong the", !q(w, "#vocabMemoInp") && !q(w, "#zhHardBtn") && !q(w, "#ttHardBtn"));
  check(t + " " + stepName + ": KHONG con chu 'Bỏ qua thẻ này' trong man hoc", appTxt(w).indexOf("Bỏ qua thẻ này") < 0);
  check(t + " " + stepName + ": nut dong (X) + thanh tien do con do", !!q(w, "#vkCloseBtn") && !!q(w, ".vk-progress"));
  check(t + " " + stepName + ": thanh tren AN (body.lesson-vocab + .app-topbar display:none)", w.document.body.classList.contains("lesson-vocab") && dispOf(w, q(w, ".app-topbar")) === "none", "bodyCls=" + w.document.body.className + " topbar=" + dispOf(w, q(w, ".app-topbar")));
  check(t + " " + stepName + ": menu trai AN (.app-sidebar display:none — desktop)", dispOf(w, q(w, ".app-sidebar")) === "none", "sidebar=" + dispOf(w, q(w, ".app-sidebar")));
  check(t + " " + stepName + ": chan trang AN (#appFooter display:none)", dispOf(w, q(w, "#appFooter")) === "none", "footer=" + dispOf(w, q(w, "#appFooter")));
  check(t + " " + stepName + ": thanh duoi AN (#bottombar display:none — mat nut Quay lai/Bo qua)", dispOf(w, q(w, "#bottombar")) === "none", "bottombar=" + dispOf(w, q(w, "#bottombar")));
}

(async function () {
  check("C0 sw.js CACHE_VERSION la ielts-cache-v334; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C1 CSS: man hoc an thanh tren (body.lesson-vocab .app-topbar{display:none})", /body\.lesson-vocab \.app-topbar\{display:none\}/.test(htmlSrc));
  check("C1b CSS: man hoc an menu trai + chan trang (body.lesson-vocab .app-sidebar/#appFooter display:none)", /body\.lesson-vocab \.app-frame \.app-sidebar\{display:none\}/.test(htmlSrc) && /body\.lesson-vocab #appFooter\{display:none\}/.test(htmlSrc));
  check("C1c CSS: 4 o dap an to full-width 1 o 1 hang (.row.vk-choice-big column + button 22px/16px/60px)", /\.row\.vk-choice-big\{display:flex;flex-direction:column/.test(htmlSrc) && /\.row\.vk-choice-big button\{width:100%/.test(htmlSrc));
  check("C2 index.html KHONG con chu 'Sang bước gõ' (nut sang buoc goi chung 'Tiếp tục →')", (htmlSrc.match(/Sang bước gõ/g) || []).length === 0, "n=" + (htmlSrc.match(/Sang bước gõ/g) || []).length);

  for (const t of ["en", "zh", "tc", "tp"]) {
    const { w } = loadWindow();
    const xp0 = w.eval("state.xp");
    const opened = await openVocabCard(w, t);
    check(t + ": mo duoc the tu bang nut bo that trong G1", !!opened && opened !== "hidden", String(opened && opened.btn ? norm(opened.btn.textContent).slice(0, 60) : opened));
    if (!opened || opened === "hidden") continue;
    const stepId = opened.stepId;
    const setIdx = t === "en" ? w.eval("curLesson.setIdx") : null;
    const total = totalCards(w, t, stepId, setIdx);
    const hasVideoTrack = (t === "en" || t === "zh");

    // ---------- Buoc 1 (step 0): NGHE — tu + nghia + cau that, video chi o day ----------
    checkMinimal(w, t, "buoc 1 (nghe)");
    check(t + " buoc 1: dung 1 nut chinh 'Tiếp tục →' (" + heardBtnId(t) + ")", primaryCount(w) === 1 && !!q(w, "#" + heardBtnId(t)) && norm(txt(w, "#" + heardBtnId(t))) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    check(t + " buoc 1: nut Nghe GIU (phat lai tu dang hoi, khong phai nut chinh)", !!q(w, "#" + listenId(t)) && q(w, "#" + listenId(t)).className.indexOf("btn-primary") < 0);
    check(t + " buoc 1: KHONG con nut Phat am/Soi guong (khong phai buoc phat am)", !q(w, "#btnPronounce") && !q(w, "#zhMirrorBtn") && !q(w, "#ttPronBtn"));
    if (hasVideoTrack) {
      check(t + " buoc 1: video nguoi ban dia CON (#ygBox + nut Xem nguoi ban dia noi)", !!q(w, "#ygBox") && !!q(w, "#ygLoadBtn"));
    } else {
      check(t + " buoc 1: KHONG co video (TC/TP von khong co — CHO THIEU da biet tu v118c)", !q(w, "#ygBox") && !q(w, "#ygLoadBtn"));
    }
    {
      const bar = q(w, ".vk-progress i");
      check(t + " buoc 1: thanh tien do = the 1/" + total + " (" + Math.round(100 / total) + "%)", !!bar && bar.style.width === Math.round(100 / total) + "%", "width=" + (bar && bar.style.width));
    }
    const hn = q(w, "#" + heardBtnId(t)); if (hn) { hn.click(); await tick(60); }

    // ---------- Buoc 2 (step 1): CHON NGHIA — 1 cau hoi + 4 o dap an to ----------
    checkMinimal(w, t, "buoc 2 (chon nghia)");
    check(t + " buoc 2: KHONG con video (#ygBox mat — video chi o buoc nghe)", !q(w, "#ygBox") && !q(w, "#ygLoadBtn"));
    check(t + " buoc 2: KHONG con nut Phat am/Soi guong", !q(w, "#btnPronounce") && !q(w, "#zhMirrorBtn") && !q(w, "#ttPronBtn"));
    check(t + " buoc 2: du 4 o dap an to", qa(w, "[data-" + choiceAttr(t) + "]").length === 4, "n=" + qa(w, "[data-" + choiceAttr(t) + "]").length);
    {
      const opts2 = qa(w, "[data-" + choiceAttr(t) + "]");
      const cs0 = opts2.length ? w.getComputedStyle(opts2[0]) : null;
      const cont2 = q(w, ".vocab-card .vk-choice-big");
      const cc2 = cont2 ? w.getComputedStyle(cont2) : null;
      check(t + " buoc 2: 4 o dap an TO — xep doc 1 o 1 hang (flex-direction:column)", !!cc2 && cc2.flexDirection === "column", "fd=" + (cc2 && cc2.flexDirection));
      check(t + " buoc 2: 4 o dap an TO — full-width (width:100%)", !!cs0 && cs0.width === "100%", "width=" + (cs0 && cs0.width));
      check(t + " buoc 2: 4 o dap an TO — chu 22px dam", !!cs0 && cs0.fontSize === "22px" && +cs0.fontWeight >= 600, "fs=" + (cs0 && cs0.fontSize) + " fw=" + (cs0 && cs0.fontWeight));
      check(t + " buoc 2: 4 o dap an TO — padding lon + cao toi thieu (16px/60px)", !!cs0 && parseFloat(cs0.paddingTop) >= 16 && parseFloat(cs0.minHeight) >= 60, "padTop=" + (cs0 && cs0.paddingTop) + " minH=" + (cs0 && cs0.minHeight));
      check(t + " buoc 2: 4 o dap an TO — khong con dang vien thuoc (border-radius 16px)", !!cs0 && cs0.borderRadius === "16px", "br=" + (cs0 && cs0.borderRadius));
    }
    /* SUA 13/12 v300 N12 + SUA 14/12 v301 P1-A: buoc 2 ca 4 track co dung 1 nut
       chinh la "🔊 Nghe" (viec chinh cua buoc la nghe roi chon nghia;
       REPORT_C §4 + index.html renderVocab/renderZhVocab/renderTtVocab:
       #btnSpeak/#zhListen/#ttListen primary khi step===1). P1-A mo rong N12
       (v300 chi EN/ZH) sang TC/TP/T5 — khong con nhanh "CHUA co nut chinh". */
    check(t + " buoc 2: truoc khi tra loi dung 1 nut chinh '🔊 Nghe' (" + listenId(t) + ") (SUA 13/12 v300 N12; SUA 14/12 v301 P1-A: mo rong sang TC/TP/T5)", primaryCount(w) === 1 && !!q(w, "#" + listenId(t)) && q(w, "#" + listenId(t)).className.indexOf("btn-primary") >= 0 && norm(txt(w, "#" + listenId(t))) === "🔊 Nghe", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    {
      const kind = w.eval("(function(){return vkStepChoice('" + t + "', " + cardExpr(t, stepId, setIdx) + ", " + cardsExpr(t, stepId, setIdx) + ", 0, 1).kind;})()");
      const listenBtn = q(w, "#" + (t === "en" ? "vocabChoiceListen" : t === "zh" ? "zhChoiceListen" : "ttChoiceListen"));
      if (kind === "listen") check(t + " buoc 2 (dang nghe-chon): co nut 'Nghe lại' — nghe-chon la man rieng cua no", !!listenBtn);
      else check(t + " buoc 2 (dang " + kind + ", khong phai nghe-chon): khong co nut Nghe lai", !listenBtn);
    }
    answerChoice(w, choiceAttr(t), t, cardExpr(t, stepId, setIdx), cardsExpr(t, stepId, setIdx), 0, 1);
    await tick(60);
    check(t + " buoc 2: tra loi dung -> phan hoi 'Đúng rồi ✓' ngay tai cho", (txt(w, t === "en" ? "#vocabChoiceWhy" : t === "zh" ? "#zhChoiceWhy" : "#ttChoiceWhy") || "").indexOf("Đúng rồi") >= 0);
    check(t + " buoc 2: sau khi tra loi dung 1 nut chinh 'Tiếp tục →' (" + nextBtnId(t) + ")", primaryCount(w) === 1 && !!q(w, "#" + nextBtnId(t)) && norm(txt(w, "#" + nextBtnId(t))) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    const nb1 = q(w, "#" + nextBtnId(t)); if (nb1) { nb1.click(); await tick(60); }

    // ---------- Buoc 3 (step 2): DIEN VAO NGU CANH ----------
    checkMinimal(w, t, "buoc 3 (dien ngu canh)");
    check(t + " buoc 3: KHONG con video (#ygBox mat — video chi o buoc nghe)", !q(w, "#ygBox") && !q(w, "#ygLoadBtn"));
    check(t + " buoc 3: KHONG con nut Phat am/Soi guong", !q(w, "#btnPronounce") && !q(w, "#zhMirrorBtn") && !q(w, "#ttPronBtn"));
    check(t + " buoc 3: CHUA co o go", !q(w, t === "en" ? "#vocabTypeInp" : t === "zh" ? "#zhTypeInp" : "#ttTypeInp"));
    check(t + " buoc 3: truoc khi tra loi CHUA co nut chinh", primaryCount(w) === 0, "n=" + primaryCount(w));
    {
      const opts3 = qa(w, "[data-" + choiceAttr(t) + "]");
      const cs3 = opts3.length ? w.getComputedStyle(opts3[0]) : null;
      check(t + " buoc 3: dap an cung chuan o to (22px, full-width)", opts3.length === 4 && !!cs3 && cs3.fontSize === "22px" && cs3.width === "100%", "fs=" + (cs3 && cs3.fontSize) + " width=" + (cs3 && cs3.width));
    }
    answerChoice(w, choiceAttr(t), t, cardExpr(t, stepId, setIdx), cardsExpr(t, stepId, setIdx), 0, 2);
    await tick(60);
    check(t + " buoc 3: sau khi tra loi dung 1 nut chinh 'Tiếp tục →'", primaryCount(w) === 1 && !!q(w, "#" + nextBtnId(t)) && norm(txt(w, "#" + nextBtnId(t))) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    const nb2 = q(w, "#" + nextBtnId(t)); if (nb2) { nb2.click(); await tick(60); }

    // ---------- Buoc 4 (step 3): PHAT AM — man rieng, chi thu cua phat am ----------
    checkMinimal(w, t, "buoc 4 (phat am)");
    check(t + " buoc 4: KHONG con video (#ygBox mat — video chi o buoc nghe)", !q(w, "#ygBox") && !q(w, "#ygLoadBtn"));
    check(t + " buoc 4: CHUA co o go", !q(w, t === "en" ? "#vocabTypeInp" : t === "zh" ? "#zhTypeInp" : "#ttTypeInp"));
    if (t === "en") {
      check(t + " buoc 4: nut '🎤 Đọc to' (tang 1, chi mic) la nut chinh duy nhat", primaryCount(w) === 1 && !!q(w, "#enT1Rec") && norm(txt(w, "#enT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: KHONG guong the tu EN (SUA 11/12 v294)", !q(w, "#btnPronounce"));
      check(t + " buoc 4: nut Nghe GIU (nghe lai tu de doc theo)", !!q(w, "#btnSpeak"));
      const wordEn = w.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards[0].w");
      w.__srTx = wordEn; w.__srErr = null;
      click(w, "#enT1Rec"); await tick(150);
      check(t + " buoc 4: Doc to dung tu -> 'Đã đọc ✓' + 1 nut chinh 'Tiếp tục →' (#vocabPronNext)", (appTxt(w).indexOf("Đã đọc ✓") >= 0) && primaryCount(w) === 1 && !!q(w, "#vocabPronNext") && norm(txt(w, "#vocabPronNext")) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: van KHONG guong sau khi doc xong", !q(w, "#btnPronounce"));
      const pn = q(w, "#vocabPronNext"); if (pn) { pn.click(); await tick(60); }
    } else if (t === "zh") {
      check(t + " buoc 4: nut '🎤 Đọc to' (tang 1, chi mic) la nut chinh duy nhat", primaryCount(w) === 1 && !!q(w, "#zhT1Rec") && norm(txt(w, "#zhT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: nut guong '🪞 Soi gương' la nut PHU (SUA 17/11 v213: bo 'quỹ đạo')", !!q(w, "#zhMirrorBtn") && q(w, "#zhMirrorBtn").className.indexOf("btn-primary") < 0 && norm(txt(w, "#zhMirrorBtn")) === "🪞 Soi gương");
      check(t + " buoc 4: co o ket qua guong (#zhMirrorResult)", !!q(w, "#zhMirrorResult"));
      check(t + " buoc 4: nut Nghe GIU (nghe lai chu de doc theo)", !!q(w, "#zhListen"));
      w.__srTx = w.eval("ZH_STARTER.cards[0].han"); w.__srErr = null;
      click(w, "#zhT1Rec"); await tick(150);
      check(t + " buoc 4: sau khi ghi xong 1 nut chinh 'Tiếp tục →' (#zhPronNext)", primaryCount(w) === 1 && !!q(w, "#zhPronNext") && norm(txt(w, "#zhPronNext")) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: nut Soi gương van la nut phu (khong con la nut chinh)", !!q(w, "#zhMirrorBtn") && q(w, "#zhMirrorBtn").className.indexOf("btn-primary") < 0);
      const pn = q(w, "#zhPronNext"); if (pn) { pn.click(); await tick(60); }
    } else if (t === "tc") {
      check(t + " buoc 4: nut '🎤 Đọc to' (tang 1, chi mic) la nut chinh duy nhat", primaryCount(w) === 1 && !!q(w, "#tcT1Rec") && norm(txt(w, "#tcT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: KHONG guong the tu TC/TP (SUA 11/12 v294)", !q(w, "#ttPronBtn"));
      check(t + " buoc 4: KHONG con guong video thuong (#tcMirrorOpen da bo o v124)", !q(w, "#tcMirrorOpen"));
      check(t + " buoc 4: nut Nghe GIU (nghe lai tu de doc theo)", !!q(w, "#ttListen"));
      const wordTc = w.eval("tcTpVocab5Set('tc','" + stepId + "').cards[0].w");
      w.__srTx = wordTc; w.__srErr = null;
      click(w, "#tcT1Rec"); await tick(150);
      check(t + " buoc 4: Doc to dung tu -> 1 nut chinh 'Tiếp tục →' (#ttPronNext)", primaryCount(w) === 1 && !!q(w, "#ttPronNext") && norm(txt(w, "#ttPronNext")) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: nut phu '🎤 Đọc to lại' van co de tap lai (khong phai nut chinh)", !!q(w, "#ttPronRetry") && q(w, "#ttPronRetry").className.indexOf("btn-primary") < 0);
      const pn = q(w, "#ttPronNext"); if (pn) { pn.click(); await tick(60); }
    } else {
      check(t + " buoc 4: nut '🎤 Đọc to' (tang 1, chi mic) la nut chinh duy nhat", primaryCount(w) === 1 && !!q(w, "#ttT1Rec") && norm(txt(w, "#ttT1Rec")) === "🎤 Đọc to", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      check(t + " buoc 4: KHONG guong the tu TC/TP (SUA 11/12 v294)", !q(w, "#ttPronBtn"));
      check(t + " buoc 4: KHONG con guong video thuong (#tpMirrorOpen da bo o v124)", !q(w, "#tpMirrorOpen"));
      check(t + " buoc 4: nut Nghe mau GIU (#ttPronListen)", !!q(w, "#ttPronListen"));
      const wordTp = w.eval("tcTpVocab5Set('tp','" + stepId + "').cards[0].w");
      w.__srTx = wordTp; w.__srErr = null;
      click(w, "#ttT1Rec"); await tick(150);
      check(t + " buoc 4: Doc to dung tu -> 1 nut chinh 'Tiếp tục →' (#ttPronDone)", primaryCount(w) === 1 && !!q(w, "#ttPronDone") && norm(txt(w, "#ttPronDone")) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      const pd = q(w, "#ttPronDone"); if (pd) { pd.click(); await tick(60); }
    }

    // ---------- Buoc 5 (step 4): GO TU ----------
    checkMinimal(w, t, "buoc 5 (go tu)");
    const inpSel = t === "en" ? "#vocabTypeInp" : t === "zh" ? "#zhTypeInp" : "#ttTypeInp";
    const chkSel = t === "en" ? "#vocabTypeCheck" : t === "zh" ? "#zhTypeCheck" : "#ttTypeCheck";
    const finSel = t === "en" ? "#vocabMultiFinish" : t === "zh" ? "#zhMultiFinish" : "#ttMultiFinish";
    check(t + " buoc 5: co o go", !!q(w, inpSel));
    check(t + " buoc 5: truoc khi go dung chi 1 nut chinh 'Kiểm tra' (" + chkSel + ")", primaryCount(w) === 1 && !!q(w, chkSel) && norm(txt(w, chkSel)) === "Kiểm tra", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    check(t + " buoc 5: CHUA co nut hoan thanh the (" + finSel + ")", !q(w, finSel));
    check(t + " buoc 5: KHONG con nut Phat am/Soi guong", !q(w, "#btnPronounce") && !q(w, "#zhMirrorBtn") && !q(w, "#ttPronBtn"));
    const word = t === "en" ? w.eval("__TEST_CONTENT.vocab[" + setIdx + "].cards[0].w")
      : t === "zh" ? w.eval("ZH_STARTER.cards[0].pinyin").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ü/g, "v")
      : w.eval("tcTpVocab5Set('" + t + "','" + stepId + "').cards[0].w");
    const inp = q(w, inpSel);
    if (inp) { inp.value = "zzz-khong-dung"; }
    const chk = q(w, chkSel); if (chk) { chk.click(); await tick(60); }
    check(t + " buoc 5: go sai -> co phan hoi loi, CHUA xong the", !q(w, finSel) && !!(q(w, t === "en" ? "#vocabTypeWhy" : t === "zh" ? "#zhTypeWhy" : "#ttTypeWhy")));
    const inp2 = q(w, inpSel);
    if (inp2) { inp2.value = word; }
    const chk2 = q(w, chkSel); if (chk2) { chk2.click(); await tick(60); }
    check(t + " buoc 5: go dung -> phan hoi 'Đúng rồi ✓' + o go + nut Kiem tra AN HAN", (txt(w, t === "en" ? "#vocabTypeOk" : t === "zh" ? "#zhTypeOk" : "#ttTypeOk") || "").indexOf("Đúng rồi") >= 0 && !q(w, inpSel) && !q(w, chkSel));
    check(t + " buoc 5: go dung -> 1 nut chinh 'Tiếp tục →' (" + finSel + ")", primaryCount(w) === 1 && !!q(w, finSel) && norm(txt(w, finSel)) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
    const fin = q(w, finSel); if (fin) { fin.click(); await tick(80); }
    {
      /* Luu y: probe go sai co y 1 lan o buoc 5 nen the nay KHONG sach — box SRS
         o 0 la dung thiet ke (sai thi khong tang nac); chi khang dinh pos/tu doi + XP. */
      const adv = t === "en" ? w.eval("state.pos['vocab:" + setIdx + "']") === 1
        : t === "zh" ? w.eval("state.zhPos['starter']") === 1
        : txt(w, "#cardBig") === w.eval("tcTpVocab5Set('" + t + "','" + stepId + "').cards[1].w");
      check(t + ": xong the 1: sang the 2, +1 XP", adv && w.eval("state.xp") === xp0 + 1, "xp=" + w.eval("state.xp") + " xp0=" + xp0);
    }
    {
      const bar = q(w, ".vk-progress i");
      check(t + ": sau khi xong the 1: thanh tien do = the 2/" + total + " (" + Math.round(200 / total) + "%)", !!bar && bar.style.width === Math.round(200 / total) + "%", "width=" + (bar && bar.style.width));
    }

    // ---------- The 2, buoc 2: TRA LOI SAI -> phan hoi + 1 nut "Tiep tuc" (v120b) ----------
    {
      const hn2 = q(w, "#" + heardBtnId(t));
      if (hn2) { hn2.click(); await tick(60); }
      const whySel = t === "en" ? "#vocabChoiceWhy" : t === "zh" ? "#zhChoiceWhy" : "#ttChoiceWhy";
      const card2Expr = t === "en" ? "__TEST_CONTENT.vocab[" + setIdx + "].cards[1]"
        : t === "zh" ? "ZH_STARTER.cards[1]"
        : "tcTpVocab5Set('" + t + "','" + stepId + "').cards[1]";
      const cards2Expr = t === "en" ? "__TEST_CONTENT.vocab[" + setIdx + "].cards"
        : t === "zh" ? "ZH_STARTER.cards"
        : "tcTpVocab5Set('" + t + "','" + stepId + "').cards";
      check(t + " the 2 buoc 2: du 4 o dap an to", qa(w, "[data-" + choiceAttr(t) + "]").length === 4, "n=" + qa(w, "[data-" + choiceAttr(t) + "]").length);
      const a2 = w.eval("(function(){return vkStepChoice('" + t + "', " + card2Expr + ", " + cards2Expr + ", 1, 1).a;})()");
      const wrong2 = (a2 + 1) % 4;
      const wb2 = q(w, '[data-' + choiceAttr(t) + '="' + wrong2 + '"]');
      check(t + " the 2 buoc 2: co nut dap an sai de bam", !!wb2, "a=" + a2 + " wrong=" + wrong2);
      if (wb2) { wb2.click(); await tick(60); }
      const why2 = txt(w, whySel) || "";
      check(t + " the 2 buoc 2: tra loi sai -> phan hoi 'Chưa đúng' + hien dap an dung (v267 WB T15: phan hoi 1 dong 'Chưa đúng — đáp án là X.')", why2.indexOf("Chưa đúng") >= 0 && why2.indexOf("đáp án là") >= 0, why2.slice(0, 120));
      check(t + " the 2 buoc 2: sau khi tra loi sai dung 1 nut chinh 'Tiếp tục →' (" + nextBtnId(t) + ")", primaryCount(w) === 1 && !!q(w, "#" + nextBtnId(t)) && norm(txt(w, "#" + nextBtnId(t))) === "Tiếp tục →", "n=" + primaryCount(w) + " nut=" + primaryTexts(w));
      const nbW = q(w, "#" + nextBtnId(t));
      if (nbW) { nbW.click(); await tick(60); }
      check(t + " the 2 buoc 2: bam 'Tiếp tục →' sau dap an sai -> sang buoc 3 (het cau chon, chua co nut chinh)", !q(w, whySel) && primaryCount(w) === 0 && qa(w, "[data-" + choiceAttr(t) + "]").length === 4, "why=" + !!q(w, whySel) + " n=" + primaryCount(w) + " opts=" + qa(w, "[data-" + choiceAttr(t) + "]").length);
    }

    // ---------- Thoat man hoc bang nut X: thanh tren hien lai ----------
    const xc = q(w, "#vkCloseBtn");
    check(t + ": nut X van co o the 2", !!xc);
    if (xc) { xc.click(); await tick(80); }
    check(t + ": sau khi bam X: het man hoc (khong con .vocab-card), thanh tren HIEN lai", !q(w, ".vocab-card") && !w.document.body.classList.contains("lesson-vocab") && dispOf(w, q(w, ".app-topbar")) !== "none", "topbar=" + dispOf(w, q(w, ".app-topbar")) + " bodyCls=" + w.document.body.className);
    check(t + ": sau khi bam X: het bai hoc (curLesson=null) + thanh duoi VAN AN (dung thiet ke: ngoai bai hoc thanh duoi an)", w.eval("!curLesson") === true && dispOf(w, q(w, "#bottombar")) === "none", "bottombar=" + dispOf(w, q(w, "#bottombar")));
    check(t + ": sau khi bam X: menu trai HIEN lai (.app-sidebar khong con display:none)", dispOf(w, q(w, ".app-sidebar")) !== "none", "sidebar=" + dispOf(w, q(w, ".app-sidebar")));
    check(t + ": sau khi bam X: chan trang HIEN lai (#appFooter khong con display:none)", dispOf(w, q(w, "#appFooter")) !== "none", "footer=" + dispOf(w, q(w, "#appFooter")));
  }

  console.log("\nV120B_SUMMARY passes=" + pass + " fails=" + fail);
  if (failures.length) console.log("FAILURES: " + failures.join(" | "));
  process.exit(fail ? 1 : 0);
  function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });