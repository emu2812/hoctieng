/* Test jsdom v108 — Neo cuon ve DAU BAI (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v108.js
   Do: kiem render live v107d (12:49 07/11, task 18841f3c, 1920x999, vai khach):
   (1) IELTS 4->5: chu "word" thay tron nhung tieu de bai + "Chuong 1 · Buoc 1/7" +
       "Tu vung · Tu lop hoc" nam tren khung nhin — phai cuon len 180-200px.
   (2) IELTS buoc 4, sau luot "Phat am": trang cuon manh xuong — chu + phien am +
       tieu de bien mat, phai cuon len ~120px moi thay chu, ~315px moi thay tieu de.
   (3) HSK buoc 1, bam "Nghe giong mau": trang cuon xuong ~250px — tieu de chi
       con mep chu bi cat o dinh; cac lan chuyen 1->2->3->4 khong dua tieu de ve.
   (4) Vao bai tu vung IELTS/HSK: trang da cuon san, phai bam Home moi thay dau the.
   TAC NHAN GOC (da doc dung duong code):
   - EN: "#app section.card" trung <section class="card mr-lib-section"> (dong
     7361, trong <details> "Them" DONG) -> phan tu khong co box nen
     scrollIntoView la no-op, chi con scrollBy(0,-80); sau render() thu guong
     (the dai -> the ngan) trang o lai qua thap. Day la tac nhan cuon xuong
     cua muc (2): khong phai co gi cuon them SAU vkScrollCardTop — ma chinh
     vkScrollCardTop khong cuon duoc gi (neo vo hinh), nen vi tri sau render
     (qua thap do the ngan lai) khong duoc sua.
   - ZH/TC: khong co section.card trong bai -> roi ve .vocab-card ->
     scrollIntoView CHAY nhung neo sai: dua MEP THE (cach tieu de ~180-250px)
     len dinh viewport -> tieu de bi day len tren khung nhin. Day la tac nhan
     cua muc (1) va (3).
   Sua v108 (chi index.html):
   E0  vkScrollAnchor(): thu tu neo #app .lessonframe (khoi tieu de stepHeader,
       co o EN/ZH) -> #app section.card (o TC/TP day CHINH LA the tieu de:
       eyebrow + h2 o dau section, khong co .lessonframe) -> .vocab-card ->
       #app .qblock. vkScrollCardTop + neo 60ms dung chung helper nay.
       Giu scrollIntoView + scrollBy(0,-80) nen probe v107d (D1a-D1d) van pass.
   E4  openLesson: vao bai tu vung EN/ZH (type vocab/zhVocab) thi
       vkScrollCardTop() ngay sau render(). tcOpenStep/tpOpenStep: nhanh
       kind vocab cung vkScrollCardTop() sau renderTcTpVocab5.
   Khong sua duong cham Phat am / nut Nghe (da cuon tu v107d, chi doi neo).
   GHI RO: probe jsdom KHONG chung minh duoc hanh vi cuon that (scrollIntoView
   /scrollBy bi stub, getBoundingClientRect mac dinh tra toan 0) — bang chung
   chinh la duong code da doc + phan tu neo that. Probe chi bat hoi quy:
   ham cuon co nham DUNG PHAN TU (lessonframe / section tieu de) hay khong,
   va co duoc goi dung cho hay khong. Bang chung quyet dinh la kiem render
   that sau khi day. HSK 4->5 chi kiem bang probe (moi truong khong
   camera/mic nen khong co nut "Sang buoc go" o render that) — ghi ro o E5.
   Khong hoan doi file that.
   SUA v124 (10/11/2026): cham buoc 4 chi con TANG 1 (SR nhi phan, chi mic) —
   simulateGrade/VK tra ve som khi khong co phien nen KHONG dung nua. E2 viet
   lai sang duong tang 1 (#enT1Rec + #vocabPronNext, tu can doc lay qua DOM
   #cardBig); E5a theo luong ZH #zhMirrorBtn 3 nac (bam lan 3 moi mo
   #zhPronNext). */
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
  /* v124: SR stub chuẩn — w.__srTx làm transcript, w.__srErr làm lỗi. */
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, ok, info) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + " :: " + (info || "")); }
}
function openEn(w) { w.eval("lessonStart = Date.now(); openLesson({type:'vocab', setIdx:0})"); }
function openZh(w) { w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})"); }
function openTc(w) { const id = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]"); w.eval("state.track='tc'; tcOpenStep('" + id + "', 'practice');"); return id; }
function answerChoice(w, attr, bank, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('" + bank + "', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-' + attr + '="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng " + attr + "=" + a);
  btn.click();
  return a;
}
function toStep4En(w) {
  openEn(w);
  click(w, "#vocabHeardNext");
  answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
  click(w, "#vocabChoiceNext");
  answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 2);
  click(w, "#vocabChoiceNext");
}
function toStep4Zh(w) {
  openZh(w);
  click(w, "#zhHeardNext");
  answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
  click(w, "#zhChoiceNext");
  answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
  click(w, "#zhChoiceNext");
}
/* Stub cuon ghi lai DUNG PHAN TU duoc scrollIntoView (tag + class + id) thay
   vi chi dem so lan — de bat hoi quy neo sai (the tu / muc thu vien). */
function stubScrollTarget(w) {
  w.eval("window.__sivTargets = []; window.__byArgs = []; window.__vkScrollRecheck = false; Element.prototype.scrollIntoView = function () { window.__sivTargets.push({ tag: this.tagName, cls: this.className, id: this.id || '' }); }; window.scrollBy = function (x, y) { window.__byArgs.push([x, y]); };");
}
function sivTargets(w) { return w.eval("window.__sivTargets"); }
function byArgs(w) { return w.eval("window.__byArgs"); }
function isLessonframe(t) { return t && t.cls && String(t.cls).split(" ").indexOf("lessonframe") >= 0; }
function isTitleSection(t) { return t && t.tag === "SECTION" && String(t.cls).split(" ").indexOf("card") >= 0 && String(t.cls).indexOf("mr-lib-section") < 0; }
function isLibSection(t) { return t && String(t.cls).indexOf("mr-lib-section") >= 0; }
function isVocabCard(t) { return t && String(t.cls).indexOf("vocab-card") >= 0; }
/* v124: tu can doc lay qua DOM #cardBig (khong eval vocab[0].cards[pos] — pos lech). */
function cardWord(w) { const el = w.document.querySelector("#cardBig"); return el ? (el.textContent || "").trim() : ""; }
async function readT1En(w, tx) { w.__srTx = tx; w.__srErr = null; click(w, "#enT1Rec"); await tick(200); }
function wordPronRec(w, word) {
  let wp = {};
  try { wp = JSON.parse(JSON.stringify(w.eval("state.wordPron || {}") || {})); } catch (e) { wp = {}; }
  const found = Object.values(wp).find((v) => v && v.word === word);
  return found || null;
}
async function main() {
  console.log("== E0: neo cuon la DAU BAI (.lessonframe o EN/ZH; section tieu de o TC/TP) ==");
  {
    const { w } = loadWindow();
    stubScrollTarget(w);
    openEn(w);
    await tick(120); /* cho timer neo cua lan cuon luc vao bai chay xong roi moi do */
    w.eval("window.__sivTargets = []; window.__byArgs = []; window.__vkScrollRecheck = false;");
    w.eval("vkScrollCardTop()");
    const t0 = sivTargets(w)[0];
    check("E0a (v120) EN: scrollIntoView nham .vocab-card (tieu de bai da bo, khong con .lessonframe), khong phai muc thu vien",
      isVocabCard(t0) && !isLibSection(t0) && !isLessonframe(t0), JSON.stringify(t0));
    check("E0b EN: van scrollBy(0,-80) tru topbar nhu cu",
      JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80]]), "byArgs=" + JSON.stringify(byArgs(w)));
    await tick(120);
    check("E0c EN: neo 60ms (jsdom rect.top=0 < 80) cuon bu them [0,-80] mot lan",
      JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80], [0, -80]]), "byArgs=" + JSON.stringify(byArgs(w)));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    stubScrollTarget(w);
    w.eval("vkScrollCardTop()");
    const t0 = sivTargets(w)[0];
    check("E0d (v120) ZH: scrollIntoView nham .vocab-card (tieu de bai da bo, khong con .lessonframe)",
      isVocabCard(t0) && !isLessonframe(t0), JSON.stringify(t0));
  }
  {
    const { w } = loadWindow();
    openTc(w);
    stubScrollTarget(w);
    w.eval("vkScrollCardTop()");
    const t0 = sivTargets(w)[0];
    check("E0e TC: scrollIntoView nham <section class=card> tieu de (khong co .lessonframe o TC/TP)",
      isTitleSection(t0) && !isVocabCard(t0), JSON.stringify(t0));
  }
  {
    const { w } = loadWindow();
    stubScrollTarget(w);
    openEn(w);
    await tick(120); /* cho timer neo cua lan cuon luc vao bai chay xong roi moi do */
    w.eval("window.__sivTargets = []; window.__byArgs = []; window.__vkScrollRecheck = false;");
    w.eval("Element.prototype.getBoundingClientRect = function () { return { top: 30, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; };");
    w.eval("vkScrollCardTop()");
    await tick(120);
    check("E0f neo 60ms do tren CHINH neo moi: rect.top=30 -> cuon bu [0,-50]",
      JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80], [0, -50]]), "byArgs=" + JSON.stringify(byArgs(w)));
  }
  console.log("\n== E2 (v124): IELTS cham dung tang 1 + bam 'Tiếp tục →' — neo ve dau bai, khong phai muc thu vien trong details dong ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    const word = cardWord(w);
    stubScrollTarget(w);
    await readT1En(w, word);
    check("E2a (v124) cham dung tang 1: hien 'Đã đọc ✓' + nut 'Tiếp tục →', KHONG tu sang buoc go",
      (txt(w, "#app") || "").includes("Đã đọc ✓") && !!q(w, "#vocabPronNext") && !q(w, "#vocabTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    q(w, "#vocabPronNext").click(); await tick(150);
    const tg = sivTargets(w);
    check("E2b (v124) cham xong + bam Tiep tuc: moi lan cuon deu nham .vocab-card (khong co lan nao nham mr-lib-section)",
      tg.length > 0 && tg.every(isVocabCard) && !tg.some(isLibSection),
      "targets=" + JSON.stringify(tg));
    const recDone = wordPronRec(w, word);
    check("E2c (v124) sau cham dung + bam Tiep tuc: sang buoc 5 (o go xuat hien) — nut Doc to chi o buoc 4, wordPron ai=100",
      !!q(w, "#vocabTypeInp") && !q(w, "#enT1Rec") && recDone && recDone.ai === 100, (txt(w, "#app") || "").slice(0, 200));
  }
  console.log("\n== E3: HSK bam 'Nghe giong mau' — cuon ve dau bai (truoc day cuon xuong ~250px vi neo .vocab-card) ==");
  /* v118: nut 'Nghe giong mau' trung da bo — chi con 1 nut Nghe, bam la phat lai. */
  {
    const { w } = loadWindow();
    openZh(w);
    const btn = q(w, "#zhListen");
    btn.click();
    check("E3a ZH bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
    btn.click();
    check("E3b ZH bam Nghe lan 2: van phat lai duoc",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  {
    const { w } = loadWindow();
    openEn(w);
    const btn = q(w, "#btnSpeak");
    btn.click();
    check("E3c EN bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  console.log("\n== E4: vao bai tu vung — cuon ve dau the ngay khi bai mo (khong con trang thai cuon san) ==");
  {
    const { w } = loadWindow();
    stubScrollTarget(w);
    openEn(w);
    check("E4a (v120) vao bai IELTS (openLesson vocab): cuon ngay, nham .vocab-card",
      sivTargets(w).length > 0 && isVocabCard(sivTargets(w)[0]), JSON.stringify(sivTargets(w)));
  }
  {
    const { w } = loadWindow();
    stubScrollTarget(w);
    openZh(w);
    check("E4b (v120) vao bai HSK (openLesson zhVocab): cuon ngay, nham .vocab-card",
      sivTargets(w).length > 0 && isVocabCard(sivTargets(w)[0]), JSON.stringify(sivTargets(w)));
  }
  {
    const { w } = loadWindow();
    stubScrollTarget(w);
    openTc(w);
    check("E4c vao bai TOEIC (tcOpenStep kind vocab): cuon ngay, nham section tieu de",
      sivTargets(w).length > 0 && isTitleSection(sivTargets(w)[0]), JSON.stringify(sivTargets(w)));
  }
  console.log("\n== E5: HSK 4->5 bang duong code (CHUA kiem duoc bang render: moi truong khong camera/mic) ==");
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    stubScrollTarget(w);
    click(w, "#zhMirrorBtn"); await tick(300);
    click(w, "#zhMirrorBtn"); await tick(120);
    click(w, "#zhMirrorBtn"); await tick(150);
    check("E5a (v124) dung ghi: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut 'Sang buoc go pinyin' (mo duong 4->5)",
      !!q(w, "#zhPronNext"), (txt(w, "#app") || "").slice(0, 200));
    stubScrollTarget(w);
    click(w, "#zhPronNext"); await tick(120);
    check("E5b bam 'Sang buoc go pinyin': sang buoc 5 (o go #zhTypeInp xuat hien)",
      !!q(w, "#zhTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    check("E5c (v120) bam 'Tiếp tục →' sang buoc go pinyin: cuon nham .vocab-card",
      sivTargets(w).length > 0 && isVocabCard(sivTargets(w)[0]), JSON.stringify(sivTargets(w)));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
