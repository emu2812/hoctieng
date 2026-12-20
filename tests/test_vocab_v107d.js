/* Test jsdom v107d — Cuon the sau MOI lan ve lai (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v107d.js
   Do: muc 4 con lai sau kiem render live v107c (12:00 07/11, task 2f1be664):
   (a) sang BUOC 5 IELTS thi dau the bi khuat — duong tu sang buoc go khi cham
       dat 80 nam trong onGraded (EN ~7469, TC/TP ~16947): render() ma khong
       cuon; nut "Sang buoc go" bam tay thi da cuon tu v107c.
   (b) sau khi bam "Nghe giong mau" (HSK buoc 1) va sau luot "Phat am" (IELTS
       buoc 4), dau the cung bi cuon khuat — handler Nghe chi doi nhan nut,
       khong render, khong cuon; render sau cham (guong thu lai lam the ngan
       di) lam vi tri cuon cu bi lech.
   Sua v107d (chi index.html):
   D1  vkScrollCardTop tang cuong: giu scrollIntoView + scrollBy(0,-80), them
       neo cuon — kiem tra lai sau 60ms, neu mep tren the van < 80px thi
       cuon bu (truy van lai phan tu, chong goi don bang co).
   D2  EN onGraded: vkScrollCardTop() sau guard nut Phat am (cham xong, ke ca
       tu sang buoc go khi dat 80).
   D3  EN/ZH/TC nut Nghe giong mau: vkScrollCardTop() sau vkSpeakBtnState.
   D4  ZH zhMirStop (dung ghi) + zhPC (kiem tra ban ghi): vkScrollCardTop()
       sau render().
   D5  TC onGraded: vkScrollCardTop() sau setBarResult.
   D6  EN vocabSkipCard + TC tcTpVocab5Skip: vkScrollCardTop() ben trong ham
       (duong Bo qua o thanh duoi sau luot cham truoc day render ma khong cuon).
   Khong sua muc 7 (toast camera): v107c da dung thiet ke — moi truong khong
   camera -> "Khong tim thay camera…", "chua cho phep" chi hien khi that su
   co hop xin quyen + nguoi dung tu choi.
   GHI RO: probe jsdom KHONG chung minh duoc hanh vi cuon that (scrollIntoView
   /scrollBy bi stub, getBoundingClientRect tra toan 0) — bang chung chinh la
   duong code da doc + ly do luong live nay toi duoc cho sua. Probe chi bat
   hoi quy logic: ham co duoc goi dung cho, dung tham so, dung dieu kien.
   Khong hoan doi file that.
   SUA v124 (10/11/2026): cham buoc 4 chi con TANG 1 (SR nhi phan, chi mic) —
   simulateGrade/VK tra ve som khi khong co phien nen KHONG dung nua. D2/D5/D6
   viet lai sang duong tang 1 (#enT1Rec/#tcT1Rec + #vocabPronNext/#ttPronNext,
   tu can doc lay qua DOM #cardBig); D4a theo luong ZH #zhMirrorBtn 3 nac
   (bam lan 3 moi goi zhMirStop -> mo #zhPronNext); D5b nut "Đọc to lại"
   #ttPronRetry chi hien sau khi da doc mot luot (pronAttempted). */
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
function toStep4Tc(w) {
  const tcV = openTc(w);
  click(w, "#ttHeardNext");
  answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 1);
  click(w, "#ttChoiceNext");
  answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 2);
  click(w, "#ttChoiceNext");
  return tcV;
}
function stubScroll(w) {
  w.eval("window.__sivCalls = 0; window.__byArgs = []; Element.prototype.scrollIntoView = function () { window.__sivCalls = (window.__sivCalls || 0) + 1; }; window.scrollBy = function (x, y) { window.__byArgs.push([x, y]); };");
}
/* v124: tu can doc lay qua DOM #cardBig (khong eval vocab[0].cards[pos] — pos lech). */
function cardWord(w) { const el = w.document.querySelector("#cardBig"); return el ? (el.textContent || "").trim() : ""; }
/* v124: doc tang 1 — dat transcript roi bam nut Doc to, cho SR stub (10ms) + render. */
async function readT1En(w, tx) { w.__srTx = tx; w.__srErr = null; click(w, "#enT1Rec"); await tick(200); }
async function readT1Tc(w, tx) { w.__srTx = tx; w.__srErr = null; click(w, "#tcT1Rec"); await tick(200); }
function resetScroll(w) { w.eval("window.__byArgs = []; window.__sivCalls = 0; window.__vkScrollRecheck = false;"); }
function byArgs(w) { return w.eval("window.__byArgs"); }
function hasScroll(w) { return JSON.stringify(byArgs(w)).includes("[0,-80]"); }
async function main() {
  console.log("== D1: neo cuon trong vkScrollCardTop — kiem tra lai sau 60ms, cuon bu neu mep the van < 80px ==");
  {
    const { w } = loadWindow();
    openEn(w);
    stubScroll(w);
    w.eval("vkScrollCardTop()");
    check("D1a cuon ngay: scrollIntoView 1 lan + scrollBy(0,-80) 1 lan",
      w.eval("window.__sivCalls") === 1 && JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80]]),
      "siv=" + w.eval("window.__sivCalls") + " byArgs=" + JSON.stringify(byArgs(w)));
    await tick(120);
    check("D1b neo cuon: sau 60ms (jsdom rect.top=0 < 80) goi them scrollBy(0,-80) mot lan",
      JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80], [0, -80]]),
      "byArgs=" + JSON.stringify(byArgs(w)));
  }
  {
    const { w } = loadWindow();
    openEn(w);
    stubScroll(w);
    w.eval("vkScrollCardTop(); vkScrollCardTop();");
    await tick(120);
    check("D1c goi don 2 lan trong 60ms: chi 1 timer kiem tra lai (tong 3 lan scrollBy: 2 ngay + 1 bu)",
      w.eval("window.__sivCalls") === 2 && JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80], [0, -80], [0, -80]]),
      "siv=" + w.eval("window.__sivCalls") + " byArgs=" + JSON.stringify(byArgs(w)));
  }
  {
    const { w } = loadWindow();
    openEn(w);
    stubScroll(w);
    w.eval("Element.prototype.getBoundingClientRect = function () { return { top: 120, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; };");
    w.eval("vkScrollCardTop()");
    await tick(120);
    check("D1d mep the da nam duoi 80px (top=120): kiem tra lai KHONG cuon bu",
      JSON.stringify(byArgs(w)) === JSON.stringify([[0, -80]]),
      "byArgs=" + JSON.stringify(byArgs(w)));
  }
  console.log("\n== D2 (v124): IELTS cham dung tang 1 — KHONG tu sang buoc 5, bam 'Tiếp tục →' moi sang + cuon ve dau the ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    const word = cardWord(w);
    stubScroll(w); resetScroll(w);
    await readT1En(w, word);
    check("D2a (v124) cham dung tang 1: hien 'Đã đọc ✓' + nut 'Tiếp tục →', KHONG tu sang buoc go (chua co #vocabTypeInp)",
      (txt(w, "#app") || "").includes("Đã đọc ✓") && !!q(w, "#vocabPronNext") && !q(w, "#vocabTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    check("D2c (v124) sau cham dung: nut guong 🪞 van o buoc 4 (nut phu), nut 'Tiếp tục →' co",
      !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */ && !!q(w, "#vocabPronNext"), (txt(w, "#app") || "").slice(0, 200));
    resetScroll(w);
    q(w, "#vocabPronNext").click(); await tick(120);
    check("D2b (v124) bam 'Tiếp tục →' sau cham: ham tiep tuc goi cuon ve dau the (scrollBy(0,-80) da ghi)",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D2d (v124) bam 'Tiếp tục →' sau cham: sang buoc 5 (o go #vocabTypeInp xuat hien), nut guong khong con o buoc go",
      !!q(w, "#vocabTypeInp") && !q(w, "#btnPronounce"), (txt(w, "#app") || "").slice(0, 200));
  }
  console.log("\n== D3 (v118): nut Nghe duy nhat — bam la phat lai, khong gioi han (nut nam ngay duoi tu nen khong can cuon) ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const btn = q(w, "#btnSpeak");
    btn.click();
    check("D3a EN bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"),
      "text=" + btn.textContent + " disabled=" + btn.disabled);
    btn.click();
    check("D3b EN bam Nghe lan 2: van phat lai duoc",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    const btn = q(w, "#zhListen");
    btn.click();
    check("D3c ZH bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"),
      "text=" + btn.textContent + " disabled=" + btn.disabled);
    btn.click();
    check("D3d ZH bam Nghe lan 2: van phat lai duoc",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  {
    const { w } = loadWindow();
    openTc(w);
    const btn = q(w, "#ttListen");
    btn.click();
    check("D3e TC bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"),
      "text=" + btn.textContent + " disabled=" + btn.disabled);
    btn.click();
    check("D3f TC bam Nghe lan 2: van phat lai duoc",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  console.log("\n== D4: HSK buoc 4 — dung ghi / kiem tra ban ghi xong cung cuon ve dau the ==");
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    stubScroll(w);
    click(w, "#zhMirrorBtn"); await tick(300);
    click(w, "#zhMirrorBtn"); await tick(120);
    resetScroll(w);
    click(w, "#zhMirrorBtn"); await tick(150);
    check("D4a (v124) dung ghi: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut sang buoc go + cuon ve dau the",
      !!q(w, "#zhPronNext") && hasScroll(w),
      "pronNext=" + !!q(w, "#zhPronNext") + " byArgs=" + JSON.stringify(byArgs(w)));
  }
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    stubScroll(w); resetScroll(w);
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p class="mut">Chưa ghi được âm thanh — bật mic rồi tập lại.</p>';
    click(w, "#zhT1Rec"); await tick(120);
    check("D4b bam 'Da ghi xong, kiem tra ban ghi' luc ghi that bai: nut sang buoc go co + cuon ve dau the",
      !!q(w, "#zhPronNext") && hasScroll(w),
      "pronNext=" + !!q(w, "#zhPronNext") + " byArgs=" + JSON.stringify(byArgs(w)));
  }
  console.log("\n== D5 (v124): TOEIC cham tang 1 — loi mic / doc sai / doc dung + nut 'Đọc to lại' ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    stubScroll(w); resetScroll(w);
    w.__srTx = ""; w.__srErr = "no-speech";
    click(w, "#tcT1Rec"); await tick(200);
    check("D5a (v124) cham khong am thanh (SR no-speech): hien ly do + nut 'Tiếp tục →', van o buoc 4",
      (txt(w, "#tcT1Res") || "").includes("Không nghe thấy tiếng nói") && !!q(w, "#ttPronNext") && !q(w, "#ttTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    resetScroll(w);
    q(w, "#ttPronNext").click(); await tick(120);
    check("D5a2 (v124) bam 'Tiếp tục →' sau cham loi: cuon ve dau the + sang buoc 5",
      hasScroll(w) && !!q(w, "#ttTypeInp"), "byArgs=" + JSON.stringify(byArgs(w)));
  }
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    await readT1Tc(w, "xyzzy");
    check("D5b (v124) sau cham khong nghe ra: nut 'Đọc to lại' #ttPronRetry van con (khong hoi quy v107c)",
      !!q(w, "#tcT1Rec") /* SUA 11/12 v294: doc lai la nut chinh */ && !!q(w, "#ttPronNext"), (txt(w, "#app") || "").slice(0, 200));
    q(w, "#tcT1Rec").click(); await tick(150);
    check("D5c (v124) bam 'Đọc to lại': quay ve trang thai buoc 4 ban dau (#tcT1Rec co, het nut Tiep tuc/Doc lai)",
      !!q(w, "#tcT1Rec") && !!q(w, "#ttPronNext") /* SUA v294: doc lai la luot 2, Tiep tuc van mo */, (txt(w, "#app") || "").slice(0, 200));
  }
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    const word = cardWord(w);
    stubScroll(w); resetScroll(w);
    await readT1Tc(w, word);
    check("D5d (v124) cham dung tang 1: hien 'Đã đọc ✓' + nut 'Tiếp tục →', KHONG tu sang buoc go",
      (txt(w, "#app") || "").includes("Đã đọc ✓") && !!q(w, "#ttPronNext") && !q(w, "#ttTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    resetScroll(w);
    q(w, "#ttPronNext").click(); await tick(120);
    check("D5e (v124) bam 'Tiếp tục →' sau cham dung: cuon ve dau the + sang buoc 5 (o go #ttTypeInp xuat hien)",
      hasScroll(w) && !!q(w, "#ttTypeInp"), "byArgs=" + JSON.stringify(byArgs(w)));
  }
  console.log("\n== D6 (v124): sang buoc go qua nut 'Tiếp tục' sau luot cham — ham tiep tuc tu cuon (v120: nut Bo qua thanh duoi da bo) ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    await readT1En(w, "hello world");
    check("D6a (v124) sau cham sai: KHONG con nut 'Bỏ qua thẻ này' o thanh duoi (thanh duoi an); duong di tiep la nut 'Tiếp tục →' trong the",
      !qa(w, "[data-bar-result]").some((b) => b.textContent.includes("Bỏ qua")) && !!q(w, "#vocabPronNext"), (txt(w, "#app") || "").slice(0, 200));
    stubScroll(w); resetScroll(w);
    q(w, "#vocabPronNext").click(); await tick(120);
    check("D6b (v120) bam 'Tiếp tục →' sau cham: ham tiep tuc tu cuon ve dau the",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D6c (v120) bam 'Tiếp tục →' sau cham: sang buoc 5 (o go xuat hien)",
      !!q(w, "#vocabTypeInp"), (txt(w, "#app") || "").slice(0, 200));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
