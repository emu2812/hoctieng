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
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
  console.log("\n== D2: IELTS cham xong (onGraded) — tu sang buoc 5 khi dat 80 + cuon ve dau the ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    stubScroll(w); resetScroll(w);
    click(w, "#btnPronounce"); await tick(150);
    w.eval("vocabKnownSimulateGrade(85, 90)");
    await tick(2500);
    check("D2a cham 85/90: tu sang buoc go (o go #vocabTypeInp xuat hien)",
      !!q(w, "#vocabTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    check("D2b cham xong: onGraded goi cuon ve dau the (scrollBy(0,-80) da ghi)",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D2c sau cham: nut Phat am trong the van con (khong hoi quy v107c)",
      !!q(w, "#btnPronounce"), (txt(w, "#app") || "").slice(0, 200));
  }
  console.log("\n== D3: nut 'Nghe giong mau' — bam Nghe cung dua dau the ve khung nhin ==");
  {
    const { w } = loadWindow();
    openEn(w);
    stubScroll(w); resetScroll(w);
    const btn = q(w, "#vocabListenModel");
    btn.click();
    check("D3a EN bam Nghe giong mau: cuon ngay ve dau the",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D3b EN bam Nghe: nut van hien 'Đang phát…' + vo hieu hoa (khong hoi quy v107c)",
      btn.textContent.includes("Đang phát") && btn.disabled === true,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
  }
  {
    const { w } = loadWindow();
    openZh(w);
    stubScroll(w); resetScroll(w);
    const btn = q(w, "#zhListenModel");
    btn.click();
    check("D3c ZH bam Nghe giong mau: cuon ngay ve dau the",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D3d ZH bam Nghe: nut van hien 'Đang phát…' + vo hieu hoa",
      btn.textContent.includes("Đang phát") && btn.disabled === true,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
  }
  {
    const { w } = loadWindow();
    openTc(w);
    stubScroll(w); resetScroll(w);
    const btn = q(w, "#ttListenModel");
    btn.click();
    check("D3e TC bam Nghe giong mau: cuon ngay ve dau the",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D3f TC bam Nghe: nut van hien 'Đang phát…' + vo hieu hoa",
      btn.textContent.includes("Đang phát") && btn.disabled === true,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
  }
  console.log("\n== D4: HSK buoc 4 — dung ghi / kiem tra ban ghi xong cung cuon ve dau the ==");
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    stubScroll(w);
    click(w, "#zhMirrorBtn"); await tick(300);
    resetScroll(w);
    click(w, "#zhMirrorBtn"); await tick(120);
    check("D4a dung ghi that bai: nut sang buoc go co + cuon ve dau the",
      !!q(w, "#zhPronNext") && hasScroll(w),
      "pronNext=" + !!q(w, "#zhPronNext") + " byArgs=" + JSON.stringify(byArgs(w)));
  }
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    stubScroll(w); resetScroll(w);
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p class="mut">Chưa ghi được âm thanh — bật mic rồi tập lại.</p>';
    click(w, "#zhPronCheck"); await tick(120);
    check("D4b bam 'Da ghi xong, kiem tra ban ghi' luc ghi that bai: nut sang buoc go co + cuon ve dau the",
      !!q(w, "#zhPronNext") && hasScroll(w),
      "pronNext=" + !!q(w, "#zhPronNext") + " byArgs=" + JSON.stringify(byArgs(w)));
  }
  console.log("\n== D5: TOEIC cham xong (onGraded) — cuon ve dau the + tu sang buoc 5 khi dat 80 ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    stubScroll(w); resetScroll(w);
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownStopAndGrade()");
    await tick(2500);
    check("D5a cham khong am thanh: onGraded goi cuon ve dau the",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D5b sau cham khong am thanh: nut 'Đọc to lại' van con (khong hoi quy v107c)",
      !!q(w, "#ttPronRetry"), (txt(w, "#app") || "").slice(0, 200));
  }
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    stubScroll(w); resetScroll(w);
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownSimulateGrade(85, 90)");
    await tick(2500);
    check("D5c cham 85/90: tu sang buoc go (o go #ttTypeInp xuat hien)",
      !!q(w, "#ttTypeInp"), (txt(w, "#app") || "").slice(0, 200));
    check("D5d cham 85/90: onGraded goi cuon ve dau the",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
  }
  console.log("\n== D6: bo qua the qua nut thanh duoi sau luot cham — ham skip tu cuon ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    click(w, "#btnPronounce"); await tick(150);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    await tick(2500);
    const barBtn = qa(w, "[data-bar-result]").find((b) => b.textContent.includes("Bỏ qua"));
    check("D6a sau cham: thanh duoi co nut 'Bỏ qua thẻ này' (duong onSkip thanh duoi ton tai)",
      !!barBtn, (txt(w, "#app") || "").slice(0, 200));
    const before = txt(w, "#app") || "";
    stubScroll(w); resetScroll(w);
    barBtn.click(); await tick(120);
    const after = txt(w, "#app") || "";
    check("D6b bam 'Bỏ qua' o thanh duoi: ham skip tu cuon ve dau the moi",
      hasScroll(w), "byArgs=" + JSON.stringify(byArgs(w)));
    check("D6c bam 'Bỏ qua' o thanh duoi: the chuyen sang the ke tiep",
      before !== after && after.length > 50,
      "before=" + before.slice(0, 80) + " after=" + after.slice(0, 80));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
