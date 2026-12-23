/* Test jsdom v108d — Sua cac diem kiem render live v108c bat duoc (17:42 07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v108d.js
   Kiem TREN DOM DA RENDER (probe v108c chi assert thiet ke da code nen PASS
   nhung live van FAIL — xem ghi chu v108d trong test_vocab_v108c.js):
   D1  The "question" bo 24 (dung the kiem render da dung): (v118b) buoc 2 AN HAN
       cau vi du khoi dau the (tu thu nho 28px); buoc 3 tu an "···", dong hoi mang
       cau ngu canh; buoc 4 chi con tu + IPA de doc theo; buoc 5 de bai chi cho nghia.
   D2  Dong dem dung CHINH XAC mau "Thẻ X/Y · Vòng R/T · Nấc nhớ: B/5
       (đủ 5 nấc là thuộc hẳn)" o ca 4 track (khong chen "trong bo nay"/"HSK1").
   D3  ZH buoc 5: nut "Xong the" CHUA co truoc khi kiem tra; go dung "ni" ->
       hien dong "Dung roi" + nut; go sai -> hien ly do sai, khong co nut.
   D4  EN buoc 5: tuong tu D3 (go dung -> "Dung roi" + nut; go sai -> ly do).
   D5  Nut "Bo qua the nay" o buoc 4: bo ca the, sang the tiep theo o buoc 1
       (hanh vi cu tu v107, GIU NGUYEN — chi xac nhan khong doi).
   D6  ZH buoc 4: khong co nut "Tra tu" + bam vao chu Han khong mo tu dien.
   Khong hoan doi file that.
   SUA v124 (10/11/2026): cham buoc 4 chi con TANG 1 (SR nhi phan, chi mic) —
   simulateGrade/VK tra ve som khi khong co phien nen KHONG dung nua.
   driveEnCard/toStep5En viet lai sang tang 1 (#enT1Rec + #vocabPronNext, tu
   lay qua DOM #cardBig); driveZhCard/toStep5Zh viet lai sang nut guong ZH
   3 nac (bam lan 3 moi mo #zhPronNext). D1h dung toStep5En moi. */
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
function openTp(w) { const id = w.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]"); w.eval("state.track='tp'; tpOpenStep('" + id + "', 'practice');"); return id; }
function toStep4Tp(w) {
  const tpV = openTp(w);
  click(w, "#ttHeardNext");
  answerChoice(w, "ttchoice", "tp", "tcTpVocab5Set('tp','" + tpV + "').cards[0]", "tcTpVocab5Set('tp','" + tpV + "').cards", 0, 1);
  click(w, "#ttChoiceNext");
  answerChoice(w, "ttchoice", "tp", "tcTpVocab5Set('tp','" + tpV + "').cards[0]", "tcTpVocab5Set('tp','" + tpV + "').cards", 0, 2);
  click(w, "#ttChoiceNext");
  return tpV;
}
function methodsBeforeCard(w) {
  const h = w.document.querySelector("#app").innerHTML;
  const mi = h.indexOf("vocabMethods97"); const ci = h.indexOf("vocab-card");
  return mi >= 0 && ci >= 0 && mi < ci;
}
/* v124: tu can doc lay qua DOM #cardBig (khong eval vocab[0].cards[pos] — pos lech). */
function cardWord(w) { const el = w.document.querySelector("#cardBig"); return el ? (el.textContent || "").trim() : ""; }
/* v124: doc tang 1 EN — dat transcript roi bam #enT1Rec, cho SR stub + render. */
async function readT1En(w, tx) { w.__srTx = tx; w.__srErr = null; click(w, "#enT1Rec"); await tick(200); }
async function driveEnCard(w, setIdx, pos) {
  const cardsExpr = "__TEST_CONTENT.vocab[" + setIdx + "].cards";
  const cardExpr = cardsExpr + "[" + pos + "]";
  click(w, "#vocabHeardNext");
  answerChoice(w, "vkchoice", "en", cardExpr, cardsExpr, pos, 1);
  click(w, "#vocabChoiceNext");
  answerChoice(w, "vkchoice", "en", cardExpr, cardsExpr, pos, 2);
  click(w, "#vocabChoiceNext");
  /* v124: tang 1 doc dung tu -> bam Tiep tuc sang buoc go. */
  await readT1En(w, cardWord(w));
  click(w, "#vocabPronNext"); await tick(150);
  const word = w.eval(cardExpr + ".w");
  q(w, "#vocabTypeInp").value = word;
  click(w, "#vocabTypeCheck");
  click(w, "#vocabMultiFinish");
}
async function driveZhCard(w, pos) {
  const cardsExpr = "ZH_STARTER.cards";
  const cardExpr = cardsExpr + "[" + pos + "]";
  click(w, "#zhHeardNext");
  answerChoice(w, "zhchoice", "zh", cardExpr, cardsExpr, pos, 1);
  click(w, "#zhChoiceNext");
  answerChoice(w, "zhchoice", "zh", cardExpr, cardsExpr, pos, 2);
  click(w, "#zhChoiceNext");
  /* v124: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut Tiep tuc. */
  click(w, "#zhMirrorBtn"); await tick(300);
  click(w, "#zhMirrorBtn"); await tick(120);
  click(w, "#zhMirrorBtn"); await tick(150);
  click(w, "#zhPronNext");
  const py = w.eval("zhStripTone(ZH_STARTER.cards[" + pos + "].pinyin)");
  q(w, "#zhTypeInp").value = py;
  click(w, "#zhTypeCheck");
  click(w, "#zhMultiFinish");
}
const COUNT_RE = /^Thẻ \d+\/\d+ · Vòng \d+\/\d+ · Nấc nhớ: \d\/5$/; /* v113 G3 §4: chan the rut gon, bo "(du 5 nac la thuoc han)" — giai thich doi ve Thuat ngu o Huong dan */
function countLine(w, sel) { const el = w.document.querySelector(sel); return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : null; }
/* v113: TC/TP co them section.card o lessonHead nen "section.card p.mut" dau tien
   la dong tieu de chặng, khong phai dong dem the — tim dong bat dau bang "Thẻ ". */
function countLineCard(w) { const ps = [...w.document.querySelectorAll("section.card p.mut")]; const el = ps.find((p) => /^Thẻ \d+\//.test((p.textContent || "").trim())); return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : null; }
async function toStep5En(w, setIdx, pos) {
  const cardsExpr = "__TEST_CONTENT.vocab[" + setIdx + "].cards";
  const cardExpr = cardsExpr + "[" + pos + "]";
  click(w, "#vocabHeardNext");
  answerChoice(w, "vkchoice", "en", cardExpr, cardsExpr, pos, 1);
  click(w, "#vocabChoiceNext");
  answerChoice(w, "vkchoice", "en", cardExpr, cardsExpr, pos, 2);
  click(w, "#vocabChoiceNext");
  /* v124: tang 1 doc dung tu -> bam Tiep tuc sang buoc go. */
  await readT1En(w, cardWord(w));
  click(w, "#vocabPronNext"); await tick(150);
}
async function toStep5Zh(w, pos) {
  const cardsExpr = "ZH_STARTER.cards";
  const cardExpr = cardsExpr + "[" + pos + "]";
  click(w, "#zhHeardNext");
  answerChoice(w, "zhchoice", "zh", cardExpr, cardsExpr, pos, 1);
  click(w, "#zhChoiceNext");
  answerChoice(w, "zhchoice", "zh", cardExpr, cardsExpr, pos, 2);
  click(w, "#zhChoiceNext");
  /* v124: nut guong ZH 3 nac — bam lan 3 (dong, ghi nhan) moi mo nut Tiep tuc. */
  click(w, "#zhMirrorBtn"); await tick(300);
  click(w, "#zhMirrorBtn"); await tick(120);
  click(w, "#zhMirrorBtn"); await tick(150);
  click(w, "#zhPronNext");
}
async function main() {
  /* ============ D1: the "question" bo 24 — dung the kiem render da dung ============ */
  console.log("== D1: EN bo phu 422 the 'question' (SUA 15/12 v303 L-08: the 'question' theo bo lop hoc cu sang bo phu 422) ==");
  {
    const { w } = loadWindow();
    const qpos = w.eval("__TEST_CONTENT.vocab[422].cards.findIndex(function(c){return c.w==='question';})");
    check("D1a tim duoc the 'question' trong bo phu 422", qpos >= 0, "pos=" + qpos);
    w.eval("lessonStart = Date.now(); openLesson({type:'vocab', setIdx:422});");
    w.eval("state.pos['vocab:422'] = " + qpos + "; saveState(); render();");
    let t = txt(w, "#app") || "";
    check("D1b buoc 1: hien du tu + IPA + nghia + cau + dich",
      (txt(w, "#cardBig") || "") === "question" && t.includes("câu hỏi") && t.includes("Please ask a question in class."));
    click(w, "#vocabHeardNext");
    const body2 = txt(w, "#vocabMeaningBody") || "";
    check("D1c buoc 2 (v118b): cau vi du AN HAN khoi dau the (than the rong, khong con '___' + khong con 'question')",
      (body2 || "").trim() === "" && !body2.includes("question"), JSON.stringify(body2));
    check("D1d buoc 2: nghia + ban dich an (#vocabMeaning bien mat)",
      !q(w, "#vocabMeaning") && !body2.includes("Hãy đặt một câu hỏi trong lớp."));
    const cardsExpr = "__TEST_CONTENT.vocab[24].cards";
    answerChoice(w, "vkchoice", "en", cardsExpr + "[" + qpos + "]", cardsExpr, qpos, 1);
    click(w, "#vocabChoiceNext");
    const body3 = txt(w, "#vocabMeaningBody") || "";
    check("D1e buoc 3 (v118b): cau vi du AN HAN khoi dau the (than the rong); dong hoi mang cau ngu canh (co '___', khong lo 'question')",
      (body3 || "").trim() === "" && (txt(w, ".vocab-card p[style*='font-size:20px']") || "").includes("___") && !(txt(w, ".vocab-card p[style*='font-size:20px']") || "").includes("question"));
    answerChoice(w, "vkchoice", "en", cardsExpr + "[" + qpos + "]", cardsExpr, qpos, 2);
    click(w, "#vocabChoiceNext");
    const body4 = txt(w, "#vocabMeaningBody") || "";
    check("D1f buoc 4: AN nghia + cau + dich khoi than the (than the rong)",
      body4 === "" && !q(w, "#vocabMeaning"), JSON.stringify(body4));
    check("D1g buoc 4 (v113 G3 §4): tu + IPA van hien de doc theo, nut Nghe con (cau dan 'Doc to tu...' da doi ve Huong dan #guideVocab; SUA v213 17/11: cau moi '...nghe ra đúng từ hay không...', bo '(chấm tầng 1...)' + 'quỹ đạo miệng')",
      (txt(w, "#cardBig") || "") === "question" && (txt(w, "#app") || "").includes("/ˈkwɛstʃən/") /* SUA 23/12 v315 W1-E: /e/ -> /ɛ/ trong IPA the question (set 422:3) */ && !!q(w, "#btnSpeak") && htmlSrc.includes("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không"));
    /* v124: tang 1 doc dung tu -> bam Tiep tuc sang buoc go. */
    await readT1En(w, cardWord(w));
    click(w, "#vocabPronNext"); await tick(150);
    check("D1h buoc 5: de bai chi cho nghia, tu bien mat (the '···')",
      (txt(w, "#cardBig") || "") === "···" && (txt(w, "#vocabMulti") || "").includes("Gõ từ tiếng Anh có nghĩa: câu hỏi"));
  }
  /* ============ D2: dong dem dung chinh xac mau o ca 4 track ============ */
  console.log("\n== D2: dong dem dung mau ==");
  {
    const { w } = loadWindow();
    openEn(w);
    check("D2a (v120) EN: KHONG con #cardCounter / 'Vòng · Nấc nhớ' — tien do o thanh tren .vk-progress 1/20 + bo dem 'Thẻ 1/20 · Bước 1/5' (v170 N4)",
      !q(w, "#cardCounter") && ((txt(w, "#app") || "").includes("Thẻ 1/20 · Bước 1/5")) && !!q(w, ".vk-progress") && (q(w, ".vk-progress") || {}).getAttribute("aria-valuenow") === "5");
  }
  {
    const { w } = loadWindow();
    w.eval("state.track='zh';");
    openZh(w);
    check("D2b (v120) ZH: KHONG con dong dem cu o chan the (khong 'trong bo nay', khong 'HSK1') — tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/20 · Bước 1/5' (v170 N4)",
      !q(w, ".vocab-foot") && ((txt(w, "#app") || "").includes("Thẻ 1/20 · Bước 1/5")) && !!q(w, ".vk-progress") && parseInt(((q(w, ".vk-progress") || {}).getAttribute("aria-valuenow") || "0"), 10) > 0);
  }
  {
    const { w } = loadWindow();
    openTc(w);
    check("D2c (v120) TC: tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/11 · Bước 1/5' (v170 N4) (SUA 19/12 v308 Dot A: bo TC dau tien gio la v381 bo A1 moi 11 the; SUA 20/12 v308 Dot B verifier: G2 dedup xoa welcome trung, 12->11)",
      ((txt(w, "#app") || "").includes("Thẻ 1/11 · Bước 1/5")) && !!q(w, ".vk-progress") && parseInt(((q(w, ".vk-progress") || {}).getAttribute("aria-valuenow") || "0"), 10) > 0);
  }
  {
    const { w } = loadWindow();
    openTp(w);
    check("D2d (v120) TP: tien do o thanh tren .vk-progress + bo dem 'Thẻ 1/20 · Bước 1/5' (v170 N4) (SUA 21/12 v311 run13-fix: bo TP dau tien gio la v428 bo 'Chao hoi va gioi thieu' 20 the (L-08), khong con v0 15 the)",
      ((txt(w, "#app") || "").includes("Thẻ 1/20 · Bước 1/5")) && !!q(w, ".vk-progress") && parseInt(((q(w, ".vk-progress") || {}).getAttribute("aria-valuenow") || "0"), 10) > 0);
  }
  /* ============ D3: ZH buoc 5 — phan hoi dung/sai + nut Xong the ============ */
  console.log("\n== D3: ZH buoc 5 phan hoi ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh';");
    openZh(w);
    await toStep5Zh(w, 0);
    check("D3a ZH buoc 5 moi vao: CHUA co nut 'Xong the' (truoc day kiem render thay co san)",
      !q(w, "#zhMultiFinish") && !q(w, "#zhTypeOk"));
    q(w, "#zhTypeInp").value = "wo";
    click(w, "#zhTypeCheck");
    check("D3b ZH go sai 'wo': hien ly do sai (#zhTypeWhy), van khong co nut 'Xong the'",
      !!q(w, "#zhTypeWhy") && (txt(w, "#zhTypeWhy") || "").includes("Chưa đúng") && !q(w, "#zhMultiFinish"));
    q(w, "#zhTypeInp").value = "ni";
    click(w, "#zhTypeCheck");
    check("D3c ZH go dung 'ni': hien dong 'Dung roi' + nut 'Xong the'",
      !!q(w, "#zhTypeOk") && (txt(w, "#zhTypeOk") || "").includes("Đúng rồi") && !!q(w, "#zhMultiFinish"));
  }
  /* ============ D4: EN buoc 5 — phan hoi dung/sai + nut Xong the ============ */
  console.log("\n== D4: EN buoc 5 phan hoi ==");
  {
    const { w } = loadWindow();
    openEn(w);
    await toStep5En(w, 0, 0);
    check("D4a EN buoc 5 moi vao: CHUA co nut 'Xong the'",
      !q(w, "#vocabMultiFinish") && !q(w, "#vocabTypeOk"));
    q(w, "#vocabTypeInp").value = "curriculun";
    click(w, "#vocabTypeCheck");
    check("D4b EN go sai: hien ly do sai (#vocabTypeWhy), van khong co nut 'Xong the'",
      !!q(w, "#vocabTypeWhy") && (txt(w, "#vocabTypeWhy") || "").includes("Chưa đúng") && !q(w, "#vocabMultiFinish"));
    q(w, "#vocabTypeInp").value = "curriculum";
    click(w, "#vocabTypeCheck");
    check("D4c EN go dung: hien dong 'Dung roi' + nut 'Xong the'",
      !!q(w, "#vocabTypeOk") && (txt(w, "#vocabTypeOk") || "").includes("Đúng rồi") && !!q(w, "#vocabMultiFinish"));
  }
  /* ============ D5 (v120): KHONG con nut Bo qua o buoc 4 ============ */
  console.log("\n== D5: Bo qua o buoc 4 ==");
  {
    const { w } = loadWindow();
    openEn(w);
    toStep4En(w);
    const w0 = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const xp0 = w.eval("state.xp");
    check("D5a (v120) buoc 4: KHONG con nut 'Bỏ qua thẻ này' — the khong the bo qua, van o the dau o buoc 4",
      !q(w, "#vocabSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này") && (txt(w, "#cardBig") || "") === w0 && !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */ && w.eval("state.xp") === xp0,
      "big=" + (txt(w, "#cardBig") || ""));
  }
  /* ============ D6: ZH buoc 4 — khong Tra tu, khong mo tu dien ============ */
  console.log("\n== D6: ZH buoc 4 chan tu dien ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh';");
    openZh(w);
    check("D6a (v120) ZH buoc 1: KHONG con nut 'Tra tu' (nam trong khoi 'Them' da bo)",
      !q(w, "#zhCardDictBtn"));
    toStep4Zh(w);
    check("D6b ZH buoc 4: KHONG co nut 'Tra tu'",
      !q(w, "#zhCardDictBtn"));
    const han = q(w, "#zhCardHan");
    if (han) han.click();
    await tick(100);
    check("D6c ZH buoc 4: bam vao chu Han khong mo popup tu dien (khong co .dict-pop)",
      !q(w, ".dict-pop") && !q(w, "#dictPop"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL" + (fail ? " :: " + failures.join(" | ") : ""));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
