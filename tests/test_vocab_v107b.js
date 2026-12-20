/* Test jsdom v107b — Va loi render buoc 4 tu vung (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v107b.js
   Do: 8 muc sua v107b + quyet XP Trung (+1 nhu the Anh, Bui 09:38 07/11):
   J1  HSK buoc 4: ghi that bai (khong thu duoc am thanh) -> co nut sang buoc go
       (qua nut kiem tra ban ghi + qua timeout tu mo sau khi dung ghi).
   J2  TOEIC buoc 4: sau khi cham xong co ca nut sang buoc go + nut doc lai
       tai cho; bam doc lai thi nut phat am tro lai, ket qua cham cu bien mat.
   J3  IELTS buoc 4: sau luot doc, nut Phat am trong the VAN con + thanh duoi
       co "Doc lai"; bam Phat am lai thi bat duoc luot doc moi.
   J4  Doi buoc trong luong 5 buoc thi cuon the ve dau (scrollIntoView).
       (v108: openLesson/tcOpenStep vao bai tu vung cung goi vkScrollCardTop
       1 lan — dem J4 phai reset sau khi mo bai de chi dem lan cuon cua
       rieng buoc chuyen; khong phai hoi quy, la hanh vi co y cua muc 4 v108.)
   J5  Man ket thuc 0 the thuoc (toan bo qua): KHONG ghi "da hoc xong" (EN/ZH/TC);
       mo lai bo TC da xong thi khong hien "0/15 · 0 giay" gia.
   J6  Nhay lang lan sau khong danh dau "Da bo qua" (chi nhay qua hop thoai
       + chon "Van hoc buoc nay" moi ghi).
   J7  Loi camera phan biet: khong thay camera -> camMissing (khong phai
       camDenied); tu choi that trong hop xin quyen -> camDenied; quyen bi
       chan boi chinh sach/trinh duyet (khong co hop xin quyen) -> camBlocked;
       mo thanh cong thi reset ca ba co. (v107c: NotAllowedError khong co hop
       xin quyen khong con bi do loi "chua cho phep".)
   J8  TOEIC ket "Dang cham…" khi khong co am thanh: thoat som ~1,5 giay thay
       vi treo 12 giay; co audioBlob thi KHONG thoat som.
   J9  Nut "Nghe giong mau": bam thi hien "Dang phat…" + vo hieu hoa, sau do
       khoi phuc nhan cu.
   Khong hoan doi file that. */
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
    w.SpeechRecognition = class {
      constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
      start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
      stop() {}
    };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function setGum(w, fn) {
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: fn }, configurable: true }); } catch (e) { w.navigator.mediaDevices = { getUserMedia: fn }; }
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function visText(root) {
  if (!root) return "";
  let out = "";
  const walk = (node) => {
    if (node.nodeType === 3) { out += node.textContent; return; }
    if (node.nodeType !== 1) return;
    const st = node.getAttribute && node.getAttribute("style");
    if (st && /display\s*:\s*none/.test(st)) return;
    if (node.tagName === "DETAILS" && !node.open) { const sum = node.querySelector("summary"); if (sum) out += sum.textContent; return; }
    for (const ch of node.childNodes) walk(ch);
  };
  walk(root);
  return out.replace(/\s+/g, " ").trim();
}
function visSel(w, sel) { const el = w.document.querySelector(sel); return el ? visText(el) : ""; }
function setInp(w, sel, v) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.value = v; }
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
async function main() {
  console.log("== J1: HSK buoc 4 — ghi that bai thi mo nut sang buoc go ==");
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    check("J1a truoc khi kiem tra (v118b): buoc 4/5 (nut #zhPronCheck), chua co nut sang buoc go",
      !!q(w, "#zhT1Rec") && !q(w, "#zhPronNext"),
      txt(w, ".vocab-main"));
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p class="mut">Chưa ghi được âm thanh — bật mic rồi tập lại.</p>';
    click(w, "#zhT1Rec"); await tick(300);
    check("J1b sau khi bam 'Da ghi xong, kiem tra ban ghi' voi ban ghi that bai: co nut 'Tiếp tục →' (v120)",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
    check("J1c (v113 G3 §4): luat 'diem khong khoa the' doi ve Huong dan #guideVocab (panel buoc 4 da rut gon)",
      htmlSrc.includes("80 là mức đủ tốt để đi tiếp, không khóa thẻ"),
      "guideVocab co cau luat buoc 4/5");
    click(w, "#zhPronNext");
    check("J1d bam sang buoc go (v118b): vao buoc 5/5 Go pinyin, co o go",
      !!q(w, "#zhTypeInp"));
  }
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    click(w, "#zhMirrorBtn"); await tick(300);
    click(w, "#zhMirrorBtn"); await tick(2200);
    /* v124: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut Tiep tuc. */
    click(w, "#zhMirrorBtn"); await tick(150);
    check("J1e (v124) dung ghi that bai: bam dong guong thi tu mo nut sang buoc go, khong can bam them nut kiem tra",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
  }
  console.log("\n== J2: TOEIC buoc 4 — sau khi cham co nut doc lai tai cho ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    /* v124: TC buoc 4 cham tang 1 (chi mic) — SR tra sai tu. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#tcT1Rec"); await tick(150);
    check("J2a (v124) TC doc to sai: co ca nut sang buoc go + nut doc lai tai cho",
      !!q(w, "#ttPronNext") && !!q(w, "#tcT1Rec"),
      txt(w, "#app").slice(0, 300));
    click(w, "#tcT1Rec");
    check("J2b (v124) bam doc lai: nut guong tro lai, van o buoc 4, ket qua tang 1 cu bien mat",
      !q(w, "#ttPronBtn") && !!q(w, "#tcT1Rec"),
      txt(w, "#app").slice(0, 300));
    check("J2c sau khi doc lai: nut sang buoc go van mo (SUA v294)",
      !!q(w, "#ttPronNext"));
  }
  console.log("\n== J3: IELTS buoc 4 — nut Phat am trong the van con sau luot doc ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    /* v124: EN buoc 4 cham tang 1 (chi mic) — SR tra sai tu, roi doc lai dung tu. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    check("J3a (v124) sau doc to sai: nut guong trong the VAN con + nut Doc to de thu lai",
      !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */ && !!q(w, "#enT1Rec"), txt(w, "#app").slice(0, 200));
    check("J3b (v124) thanh duoi AN trong luc hoc the; nut guong ghi 'Soi gương' (khong con 'Phát âm lại'; SUA v213 17/11: 'Soi gương quỹ đạo' -> 'Soi gương', bo thuat ngu 'quỹ đạo')",
      !qa(w, "#bottombar [data-bar-result]").length && q(w, "#bottombar").style.display === "none" && !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */ ,
      "bar display=" + q(w, "#bottombar").style.display);
    w.__srTx = txt(w, "#cardBig"); w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    check("J3c (v124) doc to lai dung tu: 'Đã đọc ✓' + nut Tiep tuc sang buoc go",
      (txt(w, ".vocab-card") || "").includes("Đã đọc ✓") && !!q(w, "#vocabPronNext"));
  }
  console.log("\n== J4: doi buoc cuon the ve dau ==");
  {
    const { w } = loadWindow();
    w.eval("window.__scrollCalls = 0; Element.prototype.scrollIntoView = function () { window.__scrollCalls = (window.__scrollCalls || 0) + 1; };");
    openEn(w);
    /* v108: vao bai tu vung goi vkScrollCardTop 1 lan (muc 4) — reset dem de J4 chi dem lan cuon cua rieng buoc chuyen. */
    w.eval("window.__scrollCalls = 0;");
    click(w, "#vocabHeardNext");
    check("J4a EN sang buoc 2: goi scrollIntoView 1 lan",
      w.eval("window.__scrollCalls") === 1, "calls=" + w.eval("window.__scrollCalls"));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
    click(w, "#vocabChoiceNext");
    check("J4b EN sang buoc 3: goi scrollIntoView them 1 lan",
      w.eval("window.__scrollCalls") === 2, "calls=" + w.eval("window.__scrollCalls"));
  }
  {
    const { w } = loadWindow();
    w.eval("window.__scrollCalls = 0; Element.prototype.scrollIntoView = function () { window.__scrollCalls = (window.__scrollCalls || 0) + 1; };");
    openZh(w);
    /* v108: reset dem sau khi mo bai (xem ghi chu o khoi EN). */
    w.eval("window.__scrollCalls = 0;");
    click(w, "#zhHeardNext");
    check("J4c ZH sang buoc 2: goi scrollIntoView 1 lan",
      w.eval("window.__scrollCalls") === 1, "calls=" + w.eval("window.__scrollCalls"));
  }
  {
    const { w } = loadWindow();
    w.eval("window.__scrollCalls = 0; Element.prototype.scrollIntoView = function () { window.__scrollCalls = (window.__scrollCalls || 0) + 1; };");
    openTc(w);
    /* v108: reset dem sau khi mo bai (xem ghi chu o khoi EN). */
    w.eval("window.__scrollCalls = 0;");
    click(w, "#ttHeardNext");
    check("J4d TC sang buoc 2: goi scrollIntoView 1 lan",
      w.eval("window.__scrollCalls") === 1, "calls=" + w.eval("window.__scrollCalls"));
  }
  console.log("\n== J5 (v120): KHONG con Bo qua het bo — the khong the bo qua, buoc chi xong khi hoc that ==");
  {
    const { w } = loadWindow();
    openEn(w);
    check("J5a (v120) EN KHONG con nut 'Bỏ qua thẻ này' — khong the bo qua het bo",
      !q(w, "#vocabSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này"));
    const appTxt = txt(w, "#app") || "";
    check("J5a2 (v120) EN khong bo qua duoc: van o the 1, KHONG co man 'Đã xem hết bộ này'",
      (w.eval("state.pos['vocab:0'] || 0")) === 0 && !appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("J5b EN bo qua het bo: buoc KHONG tinh xong (lessonDone falsy)",
      !w.eval("state.lessonDone && state.lessonDone['vocab:0']"));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    const xp0 = w.eval("state.xp");
    check("J5c (v120) ZH KHONG con nut 'Bỏ qua thẻ này' — khong the bo qua het bo",
      !q(w, "#zhSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này"));
    const appTxt = txt(w, "#app") || "";
    check("J5c2 (v120) ZH khong bo qua duoc: van o the 1, KHONG co man 'Đã xem hết bộ này'",
      (w.eval("state.pos['zhvocab:starter'] || 0")) === 0 && !appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("J5d ZH bo qua het bo: khong cong XP bo (+10) va khong cong XP the",
      w.eval("state.xp") === xp0 && !w.eval("state.zhDone && state.zhDone['set:starter']"),
      "xp=" + w.eval("state.xp") + " xp0=" + xp0);
  }
  {
    const { w } = loadWindow();
    const tcV = openTc(w);
    const n = w.eval("tcTpVocab5Set('tc','" + tcV + "').cards.length");
    check("J5e (v120) TC KHONG con nut 'Bỏ qua thẻ này' — khong the bo qua het bo",
      !q(w, "#ttSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này"));
    const appTxt = txt(w, "#app") || "";
    check("J5e2 (v120) TC khong bo qua duoc: van o the 1, KHONG co man 'Đã xem hết bộ này'",
      !appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("J5f (v120) TC khong bo qua duoc: bo KHONG tinh xong, KHONG hien thong ke gia '0/" + n + " thẻ thuộc ngay lần đầu'",
      !w.eval("state.tcDone && state.tcDone['" + tcV + "']") && !appTxt.includes("0/" + n + " thẻ thuộc ngay lần đầu"),
      appTxt.slice(0, 300));
  }
  {
    const { w } = loadWindow();
    const id = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
    const n = w.eval("tcTpVocab5Set('tc','" + id + "').cards.length");
    w.eval("if(!state.tcPos) state.tcPos={}; state.tcPos['" + id + "'] = " + n + "; state.track='tc'; tcOpenStep('" + id + "', 'practice');");
    const appTxt = txt(w, "#app") || "";
    check("J5g TC mo lai bo da xong: ghi 'Mở lại bộ đã học xong', KHONG hien '0/" + n + " thẻ thuộc ngay lần đầu · 0 giây' gia",
      appTxt.includes("Mở lại bộ đã học xong") && !appTxt.includes("0/" + n + " thẻ thuộc ngay lần đầu"),
      appTxt.slice(0, 300));
  }
  console.log("\n== J6: nhay lang khong danh dau 'Da bo qua' ==");
  {
    const { w } = loadWindow();
    /* SUA 15/12 v302 E1-E10: fixture phai la nguoi da bo qua kiem tra dau vao — khach chua xep thi nextLearnStep()=entryPlace nen khong hien hop thoai nhay coc; luat "khach chua xep mo tu do" da pin o test_v170_ui_fix.js V3. */
    w.eval("state.entrySkipped = true; saveState();");
    click(w, '#appSidebarNav [data-tab="roadmap"]');
    click(w, '[data-step="gram1"]');
    check("J6a nhay coc lan 1: hien hop thoai nhac",
      q(w, "#nudgeModal") && q(w, "#nudgeModal").style.display === "flex");
    click(w, "#nudgeBack");
    /* v120: bai mo ra sau #nudgeBack la the tu — thoat bang X (#vkCloseBtn), khong con #btnBack. v166 F0: buoc tiep theo gio la 44 am (pron1) — thoat bang #btnBack, fallback giu nguyen. */
    (w.document.querySelector("#vkCloseBtn") || w.document.querySelector("#btnBack")).click();
    click(w, '[data-step="gram1"]');
    check("J6b nhay lang lan 2: di thang, khong nhac lai (v166 F0: gram1 gio la buoc 5; SUA v267 WB S7: speak0 chen vao lam buoc 5, gram1 gio la buoc 6)",
      q(w, "#nudgeModal").style.display !== "flex" && (txt(w, "#app") || "").includes("Bước 6/7"));
    /* v120: bai ngu phap van co #btnBack; dung fallback cho chac. */
    (w.document.querySelector("#vkCloseBtn") || w.document.querySelector("#btnBack")).click();
    const marked = qa(w, ".path-node").filter((n) => (n.textContent || "").indexOf("Đã bỏ qua") >= 0);
    check("J6c sau nhay lang: khong nac nao ghi 'Đã bỏ qua'",
      marked.length === 0, "marked=" + marked.length);
  }
  console.log("\n== J7: loi camera phan biet (camMissing vs camDenied) ==");
  {
    const { w } = loadWindow();
    const slot = w.document.createElement("div");
    slot.innerHTML = w.eval("phPracticeSlotHTML('m')");
    w.document.body.appendChild(slot);
    w.__testSlot = slot;
    setGum(w, () => { const e = new Error("not found"); e.name = "NotFoundError"; return Promise.reject(e); });
    w.eval("mirrorStart(window.__testSlot)"); await tick(150);
    check("J7a getUserMedia loi NotFoundError: MR.camMissing=true, camDenied falsy",
      w.eval("MR.camMissing") === true && !w.eval("MR.camDenied"),
      "camMissing=" + w.eval("MR.camMissing") + " camDenied=" + w.eval("MR.camDenied"));
    setGum(w, () => { const e = new Error("denied"); e.name = "NotAllowedError"; return Promise.reject(e); });
    w.eval("MR.camMissing = false; MR.camDenied = false; MR.camBlocked = false; mirrorStart(window.__testSlot)"); await tick(700);
    check("J7b getUserMedia loi NotAllowedError (khong hop xin quyen): MR.camBlocked=true, camDenied + camMissing falsy",
      w.eval("MR.camBlocked") === true && !w.eval("MR.camDenied") && !w.eval("MR.camMissing"),
      "camBlocked=" + w.eval("MR.camBlocked") + " camDenied=" + w.eval("MR.camDenied") + " camMissing=" + w.eval("MR.camMissing"));
    setGum(w, () => Promise.resolve({ getTracks: () => [{ stop() {} }] }));
    w.eval("mirrorStart(window.__testSlot)"); await tick(300);
    check("J7c mo camera thanh cong: reset ca camMissing, camDenied va camBlocked",
      w.eval("MR.camMissing") === false && w.eval("MR.camDenied") === false && w.eval("MR.camBlocked") === false,
      "camMissing=" + w.eval("MR.camMissing") + " camDenied=" + w.eval("MR.camDenied") + " camBlocked=" + w.eval("MR.camBlocked"));
  }
  console.log("\n== J8 (v124): tang 1 tra ket qua NGAY — khong con cho AI 12 giay ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    /* v124: tang 1 (SR nhi phan) tra ngay — khong co 'Dang cham…' cho AI. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    const t0 = Date.now();
    click(w, "#tcT1Rec"); await tick(150);
    const dt = Date.now() - t0;
    const resTxt = txt(w, "#tcT1Res") || "";
    check("J8a (v124) doc to sai: ket qua tang 1 hien NGAY (< 5 giay, khong cho AI)",
      resTxt.includes("chưa nghe ra") && dt < 5000,
      "dt=" + dt + " res=" + resTxt.slice(0, 200));
    check("J8b (v124) sau ket qua tang 1: co nut sang buoc go (khong ket o buoc 4)",
      !!q(w, "#ttPronNext"));
  }
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    w.__srTx = txt(w, "#cardBig"); w.__srErr = null;
    click(w, "#tcT1Rec"); await tick(150);
    const resTxt = txt(w, "#tcT1Res") || "";
    check("J8c (v124) doc to dung: 'Máy nghe ra' hien NGAY, khong co 'Đang chấm…' cho AI",
      resTxt.includes("Máy nghe ra") && !(txt(w, "#app") || "").includes("Đang chấm lần đọc vừa rồi"),
      resTxt.slice(0, 200));
  }
  console.log("\n== J9 (v118): 1 nut Nghe duy nhat — bam la phat lai, khong gioi han ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const btn = q(w, "#btnSpeak");
    check("J9a EN chi con 1 nut Nghe, khong con nut 'Nghe giong mau' trung",
      !!btn && !q(w, "#vocabListenModel") && (btn.textContent || "").includes("Nghe"));
    btn.click();
    check("J9b EN bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc, khong gioi han)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"),
      "text=" + btn.textContent + " disabled=" + btn.disabled);
    btn.click();
    check("J9c EN bam Nghe lan 2: van phat lai duoc",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    const btn = q(w, "#zhListen");
    check("J9d ZH chi con 1 nut Nghe, khong con nut 'Nghe giong mau' trung",
      !!btn && !q(w, "#zhListenModel") && (btn.textContent || "").includes("Nghe"));
    btn.click();
    check("J9e ZH bam Nghe: nut van bat duoc + van nhan 'Nghe' (phat lai duoc)",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
    btn.click();
    check("J9f ZH bam Nghe lan 2: van phat lai duoc",
      btn.disabled === false && (btn.textContent || "").includes("Nghe"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
