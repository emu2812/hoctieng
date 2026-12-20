/* AUDIT2 EN — NHOM UU TIEN 2: nut trung chuc nang tren cung mot man (the tu).
   [Goc-4 + DE DUNG] Sau khi cham phat am rot (AI 70 < 80) o the tu:
   (a) "Bo qua the nay" xuat hien 2 lan: 1 trong panel (#vocabSkipBtn) + 1 o
       thanh dinh duoi ([data-bar-result] do setBarResult trong
       vocabKnownRenderResult, index.html ~3696/3712). Ky vong: 1 nut Bo qua.
   (b) Thu lai cung xuat hien 2 lan: nut chinh "Phat am" trong the (bam lai la
       bat dau ghi moi) + nut "Doc lai" o thanh duoi (vocabKnownRetry goi lai
       dung vocabKnownStart). Ky vong: 1 hanh dong thu lai.
   v120 (Bui 12:05 + 12:09 09/11): the don gian nhu Duolingo/Memrise — BO HAN
   nut "Bo qua the nay" (ca trong the lan o thanh duoi) + nut "The truoc";
   nut Phat am chi o buoc phat am (buoc 4). Probe nay doi theo: di den buoc 4
   bang nut that, cham rot, roi khang dinh 0 nut Bo qua + chi 1 hanh dong
   thu lai trong the ("Phat am lai", nut phu) + thanh duoi an.
   v124: nut thu lai la #enT1Rec (Doc to lai, tang 1); #btnPronounce chi la
   nut guong phu, khong cham.
   (c) O luong khong dung thanh duoi (vd tab On tap), nut thu lai lai la
       <button class="dimlink vocab-retry"> — link chu nho, padding 0, khong co
       min-height 44px nhu .btn (CSS ~35), kho bam tren mobile. Ky vong: nut
       thu lai phai la .btn that.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_btn_dup.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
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
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
function q(w, sel) { return w.document.querySelector(sel); }
/* Bam dap an dung cua cau chon o buoc hien tai (tinh qua vkStepChoice). */
function answerChoice(w, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
async function main() {
  const { w } = loadWindow();
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
  // v120: nut Phat am chi o buoc phat am (buoc 4) — di qua 3 buoc dau bang nut that.
  const card = "__TEST_CONTENT.vocab[0].cards[0]", cards = "__TEST_CONTENT.vocab[0].cards";
  q(w, "#vocabHeardNext").click(); await tick(60);
  answerChoice(w, card, cards, 0, 1); await tick(60);
  q(w, "#vocabChoiceNext").click(); await tick(60);
  answerChoice(w, card, cards, 0, 2); await tick(60);
  q(w, "#vocabChoiceNext").click(); await tick(60);
  /* v124: cham rot tang 1 — doc SAI tu (SR tra ve tu khac) qua #enT1Rec;
     #btnPronounce chi la nut guong phu, khong cham, khong bam o day. */
  const word = (w.document.querySelector("#cardBig") || { textContent: "" }).textContent.trim();
  w.__srTx = "zzzqqq-khong-phai-tu-nay"; w.__srErr = null;
  q(w, "#enT1Rec").click(); await tick(150);
  const skips = [...w.document.querySelectorAll("button")].filter((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này");
  check("B1 (v120) sau cham rot: KHONG con nut 'Bỏ qua thẻ này' tren toan man (Bui bo han)", skips.length === 0, "dem=" + skips.length);
  const barBtns = [...w.document.querySelectorAll("#bottombar [data-bar-result]")];
  const barDisp = w.getComputedStyle(w.document.querySelector("#bottombar")).display;
  /* v124: hanh dong thu lai duy nhat la #enT1Rec (Doc to lai, nut phu) trong
     the; nut guong #btnPronounce la phu nhung KHONG phai hanh dong thu lai
     (chi camera, khong cham); van co nut Tiep tuc de di tiep du cham rot. */
  const retry = w.document.querySelector("#enT1Rec");
  const mirror = w.document.querySelector("#btnPronounce");
  check("B2 (v124, v163 P1; SUA 11/12 v294: doc lai la nut CHINH khi truot, guong thuong truc the tu da bo QT-34) sau cham rot: chi 1 hanh dong thu lai trong the (#enT1Rec 'Đọc lại từ …', nut chinh) + thanh duoi AN (0 nut bar-result)", !!retry && (retry.textContent || "").includes("Đọc lại từ") && retry.className.indexOf("btn-primary") >= 0 && !mirror && !!w.document.querySelector("#vocabPronNext") && barBtns.length === 0 && barDisp === "none", "retry=" + (retry && retry.textContent) + " mirror=" + (mirror && mirror.textContent) + " barBtns=" + barBtns.length + " barDisp=" + barDisp);
  check("B3 nut thu lai o luong khong-thanh-duoi phai la .btn (khong phai link dimlink)", !htmlSrc.includes('class="dimlink vocab-retry"'), "con chuoi dimlink vocab-retry trong vocabKnownRenderResult");
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
