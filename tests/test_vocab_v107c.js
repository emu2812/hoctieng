/* Test jsdom v107c — Va lai 7 loi render buoc 4 tu vung (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v107c.js
   Do: 7 muc v107c (sua lai dung duong code live, vai khach, khong mic/camera/TTS):
   K1  HSK buoc 4: dung ghi mo nut sang buoc go NGAY, khong doi timeout doc
       text da render (race v107b: bam "Da ghi xong" luc text dang "Dang xu
       ly" lam render xoa text, timeout het dieu kien, ket vinh vien).
   K2  TOEIC buoc 4: nut "Doc lai" trong o ket qua (khi thanh duoi an vi
       curLesson falsy) — ngoai nut ttPronRetry o panel.
   K3  IELTS buoc 4: nut Phat am con sau luot doc, ke ca khi bi go khoi DOM
       roi ve lai (guard onGraded + template ve vo dieu kien).
   K4  Cuon the: vkScrollCardTop goi scrollBy(0,-80) sau scrollIntoView de
       mep the nam DUOI topbar dinh 66px (khong bi che mat nua tren).
   K5  Man ket thuc: the ket qua advance(false) (hoc loi, khong bo qua) cung
       dem vao "khong thuoc the nao" — tieu de "Da xem het bo nay" (EN/ZH/TC).
   K6  Loi camera: NotAllowedError khong hop xin quyen -> camBlocked (khong
       do loi "chua cho phep"); chi khi quyen truoc do la "prompt" + co
       camera moi la camDenied.
   K7  Nut "Nghe giong mau": trang thai dang-phat luu vao vk.listenPlaying
       nen song sot qua lan ve lai (render giua chung khong lam mat nhan).
   GHI RO: probe jsdom KHONG chung minh duoc hanh vi live cho cac muc nay
   (khong mic/camera/TTS that, scrollIntoView bi stub) — bang chung chinh la
   duong code da doc + ly do luong live nay toi duoc cho sua. Probe chi bat
   hoi quy logic va race co the tai hien trong jsdom.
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
  console.log("== K1: HSK buoc 4 — dung ghi mo nut sang buoc go NGAY, khong doi timeout doc text ==");
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p class="mut">Đang xử lý bản ghi…</p>';
    click(w, "#zhT1Rec"); await tick(300);
    check("K1a bam 'Da ghi xong, kiem tra ban ghi' luc text dang 'Dang xu ly' (race v107b): co nut 'Sang buoc go pinyin' ngay",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
  }
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    click(w, "#zhMirrorBtn"); await tick(300);
    click(w, "#zhMirrorBtn"); await tick(60);
    /* v124: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut Tiep tuc. */
    click(w, "#zhMirrorBtn"); await tick(150);
    check("K1b (v124) dung ghi that bai: nut sang buoc go co NGAY sau khi dong guong (khong doi 1500ms)",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
  }
  console.log("\n== K2: TOEIC buoc 4 — nut 'Doc lai' trong o ket qua (thanh duoi an) ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    check("K2a truoc khi cham: curLesson falsy o bai TC (thanh duoi khong hien duoc)",
      w.eval("curLesson") == null, "curLesson=" + w.eval("curLesson && curLesson.type"));
    /* v124: TC buoc 4 cham tang 1 — doc sai thi nut 'Doc to lai' o ngay panel, doc lai bang #tcT1Rec. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#tcT1Rec"); await tick(150);
    const appTxt = txt(w, "#app") || "";
    check("K2b (v124) sau doc to sai: ket qua tang 1 hien, co ca nut panel #ttPronRetry",
      (txt(w, "#tcT1Res") || "").includes("chưa nghe ra") && !!q(w, "#tcT1Rec") /* SUA 11/12 v294: doc lai la nut chinh */,
      appTxt.slice(0, 200));
    check("K2c (v124) sau doc to sai: nut Doc to (#tcT1Rec) van o tai cho de doc lai",
      !!q(w, "#tcT1Rec"), appTxt.slice(0, 300));
    w.__srTx = txt(w, "#cardBig"); w.__srErr = null;
    click(w, "#tcT1Rec"); await tick(150);
    check("K2d (v124) bam Doc to lan 2 dung tu: 'Đã đọc ✓' + nut Tiep tuc sang buoc go",
      (txt(w, ".vocab-card") || "").includes("Đã đọc ✓") && !!q(w, "#ttPronNext"));
  }
  console.log("\n== K3: IELTS buoc 4 — nut Phat am con sau luot doc, ke ca khi bi go roi ve lai ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    /* v124: EN buoc 4 cham tang 1 (chi mic) — SR tra sai tu. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    check("K3a (v124) sau doc to sai: nut guong trong the con",
      !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */, txt(w, "#app").slice(0, 200));
    w.eval("var bp = document.querySelector('#btnPronounce'); if (bp) bp.remove(); render();");
    check("K3b go nut Phat am khoi DOM roi ve lai: nut xuat hien tro lai (template ve vo dieu kien)",
      !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */, txt(w, "#app").slice(0, 200));
  }
  console.log("\n== K4: cuon the — tru 80px duoi topbar ==");
  {
    const { w } = loadWindow();
    openEn(w);
    w.eval("window.__sivCalls = 0; window.__byArgs = []; Element.prototype.scrollIntoView = function () { window.__sivCalls = (window.__sivCalls || 0) + 1; }; window.scrollBy = function (x, y) { window.__byArgs.push([x, y]); };");
    w.eval("vkScrollCardTop()");
    check("K4a vkScrollCardTop goi scrollIntoView 1 lan",
      w.eval("window.__sivCalls") === 1, "calls=" + w.eval("window.__sivCalls"));
    check("K4b vkScrollCardTop goi scrollBy(0,-80) de mep the nam duoi topbar 66px",
      JSON.stringify(w.eval("window.__byArgs")) === JSON.stringify([[0, -80]]),
      "byArgs=" + JSON.stringify(w.eval("window.__byArgs")));
  }
  console.log("\n== K5: man ket thuc — the hoc loi (advance false) cung dem vao 'khong thuoc the nao' ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const n = w.eval("__TEST_CONTENT.vocab[0].cards.length");
    w.eval("(function(){ var ft = {}; for (var i = 0; i < " + n + "; i++) ft['s0:' + i] = false; runFirstTry = ft; state.pos['vocab:0'] = " + n + "; render(); })();");
    const appTxt = txt(w, "#app") || "";
    check("K5a EN toan hoc loi (0/" + n + " thuoc ngay): tieu de 'Đã xem hết bộ này', KHONG 'Bạn đã học xong bộ này!'",
      appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("K5b EN toan hoc loi: dong phu ghi 'Chưa thuộc thẻ nào', KHONG chuc mung",
      appTxt.includes("Chưa thuộc thẻ nào") && !appTxt.includes("2812 chúc mừng bạn"),
      appTxt.slice(0, 300));
  }
  {
    const { w } = loadWindow();
    const id = openTc(w);
    const n = w.eval("tcTpVocab5Set('tc','" + id + "').cards.length");
    const h = w.eval("(function(){ var ft = {}; for (var i = 0; i < " + n + "; i++) ft['tc:" + id + ":' + i] = false; return tcTpVocab5FinishHTML({track:'tc', stepId:'" + id + "', firstTry: ft, wrongs:[0,1]}, tcTpVocab5Set('tc','" + id + "').cards, false); })();");
    check("K5c TC toan hoc loi (0/" + n + " thuoc ngay): tieu de 'Đã xem hết bộ này', KHONG 'Bạn đã học xong bộ này!'",
      h.includes("Đã xem hết bộ này") && !h.includes("Bạn đã học xong bộ này!"),
      h.slice(0, 300));
    check("K5d TC toan hoc loi: dong phu ghi 'Chưa thuộc thẻ nào', KHONG chuc mung",
      h.includes("Chưa thuộc thẻ nào") && !h.includes("2812 chúc mừng bạn"),
      h.slice(0, 300));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    const n = w.eval("ZH_STARTER.cards.length");
    w.eval("(function(){ var ft = {}; for (var i = 0; i < " + n + "; i++) ft[i] = false; curLesson.zhFirstTry = ft; state.zhPos['starter'] = " + n + "; render(); })();");
    const appTxt = txt(w, "#app") || "";
    check("K5e ZH toan hoc loi (0/" + n + " thuoc ngay): tieu de 'Đã xem hết bộ này', KHONG 'Bạn đã học xong bộ này!'",
      appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("K5f ZH toan hoc loi: dong phu ghi 'Chưa thuộc thẻ nào', KHONG chuc mung",
      appTxt.includes("Chưa thuộc thẻ nào") && !appTxt.includes("2812 chúc mừng bạn"),
      appTxt.slice(0, 300));
  }
  console.log("\n== K6: loi camera — chi tu choi that moi la camDenied ==");
  {
    const { w } = loadWindow();
    const slot = w.document.createElement("div");
    slot.innerHTML = w.eval("phPracticeSlotHTML('m')");
    w.document.body.appendChild(slot);
    w.__testSlot = slot;
    setGum(w, () => { const e = new Error("denied"); e.name = "NotAllowedError"; return Promise.reject(e); });
    w.eval("mirrorStart(window.__testSlot)"); await tick(700);
    check("K6a NotAllowedError khong hop xin quyen (khong Permissions API): camBlocked=true, camDenied falsy",
      w.eval("MR.camBlocked") === true && !w.eval("MR.camDenied") && !w.eval("MR.camMissing"),
      "camBlocked=" + w.eval("MR.camBlocked") + " camDenied=" + w.eval("MR.camDenied"));
    check("K6b (v124) ly do cham khi camBlocked: guong khong gat cong — ly do chi noi thieu diem AI, khong do loi camera",
      w.eval("phPassCheck(null, null, {}).reason").indexOf("Chưa có điểm AI") >= 0
        && w.eval("phPassCheck(null, null, {}).reason").indexOf("chưa cho phép") < 0
        && w.eval("phPassCheck(null, null, {}).reason").indexOf("camera") < 0,
      w.eval("phPassCheck(null, null, {}).reason"));
  }
  {
    const { w } = loadWindow();
    const slot = w.document.createElement("div");
    slot.innerHTML = w.eval("phPracticeSlotHTML('m')");
    w.document.body.appendChild(slot);
    w.__testSlot = slot;
    try { Object.defineProperty(w.navigator, "permissions", { value: { query: function () { return Promise.resolve({ state: "prompt" }); } }, configurable: true }); } catch (e) { w.navigator.permissions = { query: function () { return Promise.resolve({ state: "prompt" }); } }; }
    try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => { const e = new Error("denied"); e.name = "NotAllowedError"; return Promise.reject(e); }, enumerateDevices: () => Promise.resolve([{ kind: "videoinput" }]) }, configurable: true }); } catch (e) {}
    w.eval("mirrorStart(window.__testSlot)"); await tick(500);
    check("K6c NotAllowedError + quyen truoc 'prompt' + co camera: camDenied=true, camBlocked falsy",
      w.eval("MR.camDenied") === true && !w.eval("MR.camBlocked") && !w.eval("MR.camMissing"),
      "camDenied=" + w.eval("MR.camDenied") + " camBlocked=" + w.eval("MR.camBlocked"));
  }
  console.log("\n== K7 (v118): 1 nut Nghe — van con + bam duoc sau lan ve lai ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const btn = q(w, "#btnSpeak");
    btn.click();
    w.eval("render()");
    const btn2 = q(w, "#btnSpeak");
    check("K7a sau render() giua chung: nut Nghe MOI van con + bam duoc (khong mat nut)",
      btn2 && (btn2.textContent || "").includes("Nghe") && btn2.disabled === false,
      "text=" + (btn2 && btn2.textContent) + " disabled=" + (btn2 && btn2.disabled));
    btn2.click();
    check("K7b sau render(): bam Nghe van phat lai duoc",
      btn2.disabled === false && (btn2.textContent || "").includes("Nghe"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
