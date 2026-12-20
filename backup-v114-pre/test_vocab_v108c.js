/* Test jsdom v108c — Soi ky + lam lai phan tu vung (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v108c.js
   Do (theo phan quyet Bui 15:03 07/11: tu vung "qua loan", "qua lo", "khong co muc dich ghi nho", "chua dong bo"):
   K1  Moi buoc chi hien thu can nho: buoc 1 day du; buoc 2 an nghia + ban dich +
       CHE tu trong cau vi du; buoc 3 che tu trong cau vi du; buoc 4 chi con
       tu + phien am + giong mau de doc theo (AN nghia + cau + dich); buoc 5
       chi con nghia o de bai.
   v108d: sua cac assert K1b/K1d/K1g/K1i/K1l/K1n/K1p/K1r — ban cu ma hoa sai
       thiet ke da code (che chi o buoc 3, day du o buoc 4) thay vi thiet ke
       da bao cao, nen probe cu PASS 44/0 nhung live van FAIL o buoc 2 + 4.
   K2  Moi buoc co dong "Buoc nay nho: ..." noi ro thu can nho.
   K3  Dong bo 4 track: thanh tien trinh 5 buoc + Vong + Nac nho (du 5 nac la
       thuoc han) + khoi Phuong phap truoc the + dong vi tri #u7Position.
   K4  De bai buoc 5 TC/TP chi cho nghia (khong in tu can go nhu truoc).
   K5  Hoc xong bo tu vung tu danh sach Luyen tap cung tinh xong buoc chuong 1
       (truoc day chi mo tu lo trinh moi goi finishStep -> so dem 0/7 dung yen).
   K6  ZH hoc lai cung the cung ngay khong +XP (nhu EN/TC/TP — chan boxDay).
   K7  Tieu chi Shadowing buoc 10 giong nhau o Nghe ngan va Nghe dai (1 mang duy nhat).
   K8  ZH khong con 2 nut trung nhau (chi con "Xong the" trong panel).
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
/* v113 G3: g3VocabFocus chuyen khoi Phuong phap (#vocabMethods97) xuong SAU the
   (truoc day dung truoc the) — chi hien 1 dong summary. */
function methodsAfterCard(w) {
  const h = w.document.querySelector("#app").innerHTML;
  const mi = h.indexOf("vocabMethods97"); const ci = h.indexOf("vocab-card");
  return mi >= 0 && ci >= 0 && mi > ci;
}
async function driveEnCard(w, setIdx, pos) {
  const cardsExpr = "__TEST_CONTENT.vocab[" + setIdx + "].cards";
  const cardExpr = cardsExpr + "[" + pos + "]";
  click(w, "#vocabHeardNext");
  answerChoice(w, "vkchoice", "en", cardExpr, cardsExpr, pos, 1);
  click(w, "#vocabChoiceNext");
  answerChoice(w, "vkchoice", "en", cardExpr, cardsExpr, pos, 2);
  click(w, "#vocabChoiceNext");
  click(w, "#btnPronounce"); await tick(150);
  w.eval("vocabKnownSimulateGrade(85, 90)"); await tick(150);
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
  click(w, "#zhMirrorBtn"); await tick(300);
  click(w, "#zhMirrorBtn"); await tick(2200);
  if (q(w, "#zhPronNext")) click(w, "#zhPronNext");
  const py = w.eval("zhStripTone(ZH_STARTER.cards[" + pos + "].pinyin)");
  q(w, "#zhTypeInp").value = py;
  click(w, "#zhTypeCheck");
  click(w, "#zhMultiFinish");
}
async function main() {
  /* ============ K1+K2+K3: EN (IELTS) — 5 buoc the 0 bo 0 ============ */
  console.log("== K1/K2/K3: EN ==");
  {
    const { w } = loadWindow();
    openEn(w);
    let t = txt(w, "#app") || "";
    check("K1a EN buoc 1: hien du tu + IPA + nghia + cau + dich",
      t.includes("curriculum") && t.includes("/kəˈrɪkjələm/") && t.includes("chương trình giảng dạy") && t.includes("The school curriculum") && t.includes("Chương trình học nên bao gồm"));
    check("K2a EN buoc 1: co dong 'Buoc nay nho: cach doc va nghia...'",
      (txt(w, "#app") || "").includes("Bước này nhớ: cách đọc và nghĩa của từ trong câu thật."));
    check("K3a EN (v113 G3): khoi Phuong phap SAU the + co thanh tien trinh + dem Vong/Nac nho (giai thich 'du 5 nac' doi ve Thuat ngu o Huong dan)",
      methodsAfterCard(w) && !!q(w, "#app .bar") && t.includes("Vòng 1/4") && t.includes("Nấc nhớ: 0/5") && w.eval("RB_GLOSSARY.some(function(g){return g.t==='Nấc nhớ' && g.d.indexOf('đủ 5 nấc là thuộc hẳn')>=0;})"));
    click(w, "#vocabHeardNext");
    t = txt(w, "#app") || "";
    check("K1b EN buoc 2 (v108d): AN nghia + ban dich + CHE tu trong cau vi du (co '___', khong con 'curriculum' trong than the)",
      !q(w, "#vocabMeaning") && !(txt(w, "#vocabMeaningBody") || "").includes("Chương trình học nên bao gồm") && (txt(w, "#vocabMeaningBody") || "").includes("___") && !(txt(w, "#vocabMeaningBody") || "").includes("curriculum"));
    check("K2b EN buoc 2: 'Buoc nay nho: nghia cua tu.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: nghĩa của từ."));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
    click(w, "#vocabChoiceNext");
    t = txt(w, "#app") || "";
    check("K1c EN buoc 3: tu bi che trong cau vi du (co '___', khong con 'curriculum' trong than the)",
      (txt(w, "#vocabMeaningBody") || "").includes("___") && !(txt(w, "#vocabMeaningBody") || "").includes("curriculum") && (txt(w, "#vocabMeaning") || "").includes("chương trình giảng dạy"));
    check("K2c EN buoc 3: 'Buoc nay nho: dung tu dung cho trong cau that.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: dùng từ đúng chỗ trong câu thật."));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 2);
    click(w, "#vocabChoiceNext");
    t = txt(w, "#app") || "";
    check("K1d EN buoc 4 (v108d + v113 G3 §4): chi con tu + IPA de doc theo — AN nghia + cau + dich khoi than the, nut Nghe con; cau dan buoc 4 doi ve Huong dan (#guideVocab, dung 1 lan)",
      (txt(w, "#cardBig") || "") === "curriculum" && !(txt(w, "#vocabMeaningBody") || "").includes("chương trình giảng dạy") && !(txt(w, "#vocabMeaningBody") || "").includes("The school curriculum") && !!q(w, "#btnSpeak") && htmlSrc.split("Bước 4 đọc to — AI chấm từng âm, đạt khi AI chấm và khớp miệng đều ≥ 80").length - 1 === 1);
    check("K2d EN buoc 4: 'Buoc nay nho: doc dung tung am cua tu.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: đọc đúng từng âm của từ."));
    click(w, "#btnPronounce"); await tick(150);
    w.eval("vocabKnownSimulateGrade(85, 90)"); await tick(150);
    t = txt(w, "#app") || "";
    check("K1e EN buoc 5: tu bien mat khoi man (the '···', khong con 'curriculum' trong #app) — de bai chi cho nghia",
      (txt(w, "#cardBig") || "") === "···" && !t.includes("curriculum") && (txt(w, "#vocabMulti") || "").includes("Gõ từ tiếng Anh có nghĩa: chương trình giảng dạy"));
    check("K2e EN buoc 5: 'Buoc nay nho: viet dung chinh ta cua tu.' (ghi chu chan the 'Buoc 4/5 doc lai...' la thong tin dung cua the, hien o moi buoc — hoan B2)",
      (txt(w, "#app") || "").includes("Bước này nhớ: viết đúng chính tả của từ."));
  }
  /* ============ K1+K2+K3: ZH (HSK) — 5 buoc the 0 bo starter ============ */
  console.log("\n== K1/K2/K3: ZH ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh';");
    openZh(w);
    let t = txt(w, "#app") || "";
    check("K1f ZH buoc 1: hien du chu + pinyin + nghia + cum + vi du",
      t.includes("你") && t.includes("nǐ") && t.includes("bạn") && t.includes("你好吗？"));
    check("K2f ZH buoc 1: 'Buoc nay nho: cach doc va nghia cua chu...' + khoi Phuong phap SAU the (v113 G3) + dem Vong/Nac nho",
      (txt(w, "#app") || "").includes("Bước này nhớ: cách đọc và nghĩa của chữ trong câu thật.") && methodsAfterCard(w) && t.includes("Vòng 1/4") && t.includes("Nấc nhớ: 0/5"));
    check("K3f ZH: co dong vi tri #u7Position dung pham vi chặng (khong phai 0/7 cua Anh)",
      !!q(w, "#u7Position") && (txt(w, "#u7Position") || "").indexOf("Chặng 1") >= 0);
    const stroke0 = txt(w, "#zhStrokeArea") || "";
    check("K1f2 ZH buoc 1: co khoi thu tu net (du la dong 'Chua co...')", stroke0.length > 0);
    click(w, "#zhHeardNext");
    t = txt(w, "#app") || "";
    check("K1g ZH buoc 2 (v108d): AN nghia + ban dich + CHE chu Han trong cau vi du (co '___', khong con '你好吗？' trong than the); pinyin van hien",
      !q(w, "#zhMeaning") && !(txt(w, "#zhMeaningBody") || "").includes("Bạn có khỏe không?") && t.includes("nǐ") && (txt(w, "#zhMeaningBody") || "").includes("___") && !(txt(w, "#zhMeaningBody") || "").includes("你好吗？"));
    check("K2g ZH buoc 2: 'Buoc nay nho: nghia cua chu.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: nghĩa của chữ."));
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
    click(w, "#zhChoiceNext");
    t = txt(w, "#app") || "";
    check("K1h ZH buoc 3: chu Han bi che trong cau vi du (co '___', khong con '你好吗？')",
      (txt(w, "#zhMeaningBody") || "").includes("___") && !(txt(w, "#zhMeaningBody") || "").includes("你好吗？"));
    check("K2h ZH buoc 3: 'Buoc nay nho: dung chu dung cho trong cau that.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: dùng chữ đúng chỗ trong câu thật."));
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
    click(w, "#zhChoiceNext");
    check("K1i ZH buoc 4 (v108d + v113 G3 §4): chi con chu + pinyin de doc theo — AN nghia + cum + vi du + dich khoi than the, chu to chinh la ten chu, nut Nghe con",
      (txt(w, "#zhCardHan") || "") === "你" && (txt(w, "#app") || "").includes("nǐ") && (txt(w, "#zhMeaningBody") || "") === "" && !!q(w, "#zhListen"));
    check("K2i ZH buoc 4: 'Buoc nay nho: doc dung tung am tiet cua chu.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: đọc đúng từng âm tiết của chữ."));
    click(w, "#zhMirrorBtn"); await tick(300);
    click(w, "#zhMirrorBtn"); await tick(2200);
    if (q(w, "#zhPronNext")) click(w, "#zhPronNext");
    t = txt(w, "#app") || "";
    check("K1j ZH buoc 5: chu Han van hien (la cau hoi) nhung pinyin + nghia bien mat khoi man",
      (txt(w, "#zhCardHan") || "") === "你" && !t.includes("nǐ") && !q(w, "#zhMeaning") && (txt(w, "#zhMulti") || "").includes("Gõ pinyin của chữ: 你 (bạn)"));
    check("K2j ZH buoc 5: 'Buoc nay nho: viet dung pinyin cua chu.' + khong con nut 'The tiep theo' trung lap + khoi net an",
      (txt(w, "#app") || "").includes("Bước này nhớ: viết đúng pinyin của chữ.") && !q(w, "#zhNext") && (txt(w, "#zhStrokeArea") || "") === "");
  }
  /* ============ K1+K2+K3+K4: TC (TOEIC) ============ */
  console.log("\n== K1/K2/K3/K4: TC ==");
  {
    const { w } = loadWindow();
    const id = openTc(w);
    let t = txt(w, "#app") || "";
    check("K1k TC buoc 1: hien du tu + IPA + nghia + cau",
      t.includes("agreement") && t.includes("thỏa thuận") && t.includes("Both companies reached an agreement yesterday."));
    check("K3k TC (v113 G3): co thanh tien trinh + Vong/Nac nho + Phuong phap SAU the + #u7Position TOEIC",
      !!q(w, "#app .bar") && t.includes("Vòng 1/") && t.includes("Nấc nhớ: 0/5") && methodsAfterCard(w) && !!q(w, "#u7Position") && (txt(w, "#u7Position") || "").indexOf("TOEIC") === 0);
    check("K2k TC buoc 1: 'Buoc nay nho: cach doc va nghia...'",
      (txt(w, "#app") || "").includes("Bước này nhớ: cách đọc và nghĩa của từ trong câu thật."));
    click(w, "#ttHeardNext");
    check("K1l TC buoc 2 (v108d): AN nghia + ban dich + CHE tu trong cau vi du (co '___', khong con 'an agreement yesterday' o #vocabMeaningBody)",
      !(txt(w, "#vocabMeaningBody") || "").includes("thỏa thuận") && !(txt(w, "#vocabMeaningBody") || "").includes("Hai công ty") && (txt(w, "#vocabMeaningBody") || "").includes("___") && !(txt(w, "#vocabMeaningBody") || "").includes("an agreement yesterday"));
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + id + "').cards[0]", "tcTpVocab5Set('tc','" + id + "').cards", 0, 1);
    click(w, "#ttChoiceNext");
    check("K1m TC buoc 3: tu bi che trong cau vi du (co '___', khong con 'an agreement yesterday' trong than the)",
      (txt(w, "#vocabMeaningBody") || "").includes("___") && !(txt(w, "#vocabMeaningBody") || "").includes("an agreement yesterday"));
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + id + "').cards[0]", "tcTpVocab5Set('tc','" + id + "').cards", 0, 2);
    click(w, "#ttChoiceNext");
    check("K1n TC buoc 4 (v108d + v113 G3 §4): chi con tu + IPA de doc theo — AN nghia + cau + dich khoi than the, nut Nghe con, nut Sang buoc go co san",
      (txt(w, "#cardBig") || "") === "agreement" && !(txt(w, "#app") || "").includes("Both companies reached an agreement yesterday.") && !!q(w, "#ttListen") && (!!q(w, "#ttPronNext") || !!q(w, "#ttPronBtn")));
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownSimulateGrade(85, 90)"); await tick(150);
    t = txt(w, "#app") || "";
    check("K4a TC buoc 5: de bai chi cho nghia ('Gõ từ tiếng Anh có nghĩa: thỏa thuận') + tu bien mat khoi man",
      (txt(w, "#app") || "").includes("Gõ từ tiếng Anh có nghĩa: thỏa thuận") && !t.includes("agreement") && (txt(w, "#cardBig") || "") === "···");
    check("K2n TC buoc 5: 'Buoc nay nho: viet dung chinh ta cua tu.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: viết đúng chính tả của từ."));
  }
  /* ============ K1+K2+K3+K4: TP (TOPIK) ============ */
  console.log("\n== K1/K2/K3/K4: TP ==");
  {
    const { w } = loadWindow();
    const id = openTp(w);
    let t = txt(w, "#app") || "";
    check("K1o TP buoc 1: hien du tu + phien am + nghia + cau",
      t.includes("가족") && t.includes("gajok") && t.includes("gia đình") && t.includes("이것은 가족입니다."));
    check("K3o TP (v113 G3): co thanh tien trinh + Vong/Nac nho + Phuong phap SAU the + #u7Position TOPIK",
      !!q(w, "#app .bar") && t.includes("Vòng 1/") && t.includes("Nấc nhớ: 0/5") && methodsAfterCard(w) && !!q(w, "#u7Position") && (txt(w, "#u7Position") || "").indexOf("TOPIK") === 0);
    check("K2o TP buoc 1: 'Buoc nay nho: cach doc va nghia...'",
      (txt(w, "#app") || "").includes("Bước này nhớ: cách đọc và nghĩa của từ trong câu thật."));
    click(w, "#ttHeardNext");
    check("K1p TP buoc 2 (v108d): AN nghia + ban dich + CHE tu trong cau vi du (co '___', khong con '가족입니다' o #vocabMeaningBody)",
      !(txt(w, "#vocabMeaningBody") || "").includes("gia đình") && !(txt(w, "#vocabMeaningBody") || "").includes("Đây là gia đình") && (txt(w, "#vocabMeaningBody") || "").includes("___") && !(txt(w, "#vocabMeaningBody") || "").includes("가족입니다"));
    answerChoice(w, "ttchoice", "tp", "tcTpVocab5Set('tp','" + id + "').cards[0]", "tcTpVocab5Set('tp','" + id + "').cards", 0, 1);
    click(w, "#ttChoiceNext");
    check("K1q TP buoc 3: tu bi che trong cau vi du (co '___', khong con '가족입니다' trong than the)",
      (txt(w, "#vocabMeaningBody") || "").includes("___") && !(txt(w, "#vocabMeaningBody") || "").includes("가족입니다"));
    answerChoice(w, "ttchoice", "tp", "tcTpVocab5Set('tp','" + id + "').cards[0]", "tcTpVocab5Set('tp','" + id + "').cards", 0, 2);
    click(w, "#ttChoiceNext");
    check("K1r TP buoc 4 (v108d + v113 G3 §4): ten buoc 'Nghe + doc to' (khong co cham AI tieng Han — ghi ro, giu nguyen) + chi con tu + phien am de doc theo — AN nghia + cau + dich khoi than the, nut Nghe con, nut xac nhan da doc to co san",
      (txt(w, "#app") || "").includes("Kiểu 4/5: Nghe + đọc to") && (txt(w, "#app") || "").includes("Bước này nhớ: đọc to từ này cho trôi chảy.") && (txt(w, "#cardBig") || "") === "가족" && !(txt(w, "#app") || "").includes("이것은 가족입니다.") && !!q(w, "#ttListen") && !!q(w, "#ttPronDone"));
    click(w, "#ttPronDone"); await tick(100);
    t = txt(w, "#app") || "";
    check("K4b TP buoc 5: de bai chi cho nghia ('Gõ từ này (bàn phím tiếng Hàn) có nghĩa: gia đình') + tu bien mat khoi man",
      (txt(w, "#app") || "").includes("Gõ từ này (bàn phím tiếng Hàn) có nghĩa: gia đình") && !t.includes("가족") && (txt(w, "#cardBig") || "") === "···");
    check("K2r TP buoc 5: 'Buoc nay nho: viet dung tu tieng Han.'",
      (txt(w, "#app") || "").includes("Bước này nhớ: viết đúng từ tiếng Hàn."));
  }
  /* ============ K5: bo dem chuong 1 — hoc tu Luyen tap cung tinh xong ============ */
  console.log("\n== K5: bo dem chuong 1 ==");
  {
    const { w } = loadWindow();
    const len = w.eval("__TEST_CONTENT.vocab[24].cards.length");
    w.eval("state.pos['vocab:24'] = " + (len - 1) + "; saveState();");
    w.eval("lessonStart = Date.now(); openLesson({type:'vocab', setIdx:24});");
    await driveEnCard(w, 24, len - 1);
    check("K5a xong bo 24 qua Luyen tap: stepDone(classroom)=true + doneLearnCount=1/7 (truoc day van 0/7)",
      w.eval("stepDone('classroom')") === true && w.eval("doneLearnCount()") === 1);
    check("K5b rbStepDone(vocabPos:24) cung true — hai he dem khop nhau",
      w.eval("rbStepDone({doneKey:'vocabPos:24'})") === true);
  }
  /* ============ K6: XP ZH hoc lai cung ngay ============ */
  console.log("\n== K6: XP ZH ==");
  {
    const { w } = loadWindow();
    w.eval("state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'});");
    await driveZhCard(w, 0);
    const xp1 = w.eval("state.xp || 0");
    check("K6a xong the ZH lan 1: +1 XP", xp1 === 1, "xp=" + xp1);
    click(w, "#zhPrev");
    await driveZhCard(w, 0);
    const xp2 = w.eval("state.xp || 0");
    check("K6b hoc lai cung the cung ngay: KHONG +XP them (truoc day +1 nua)",
      xp2 === xp1, "xp1=" + xp1 + " xp2=" + xp2);
  }
  /* ============ K7: tieu chi Shadowing buoc 10 ============ */
  console.log("\n== K7: Shadowing buoc 10 (v113 S9: loi vao Shadowing doi ve hub 'Cach luyen nghe' o K3; khong con nut trong man bai Nghe) ==");
  {
    const { w } = loadWindow();
    /* Nghe ngan: hub chi mo Nghe dai — mo truc tiep bang tham so shadow (luong renderShadowListen khong doi). */
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:0, shadow:true, shadowMode:'steps', shadowStep:1, shadowStepsDone:{}, shadowWeak:[], shadowStepIdx:0, shadowTurn:'listen', shadowRecUrl:'', shadowStepsFinished:false})");
    click(w, "[data-shstep='10']");
    const shortTxt = txt(w, "#app") || "";
    const { w: w2 } = loadWindow();
    /* Nghe dai: di duong that cua nguoi hoc — vao Luyen tap, hub 'Cach luyen nghe', nut 'Shadowing 10 buoc'. */
    try { const lg = w2.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w2.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
    w2.eval("go('practice')");
    click(w2, "[data-lhub='shadowSteps']");
    click(w2, "[data-shstep='10']");
    const longTxt = txt(w2, "#app") || "";
    const crits = ["Nghe rõ từng âm", "Đúng nhịp và ngắt câu", "Đúng ngữ điệu", "Trôi chảy"];
    const same = crits.every(function (c) { return shortTxt.includes(c) && longTxt.includes(c); });
    const noOld = !shortTxt.includes("Nghe có tự nhiên không") && !longTxt.includes("Nghe có tự nhiên không");
    check("K7a Nghe ngan va Nghe dai buoc 10: cung 4 tieu chi, khong co bo cu", same && noOld);
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL" + (fail ? " :: " + failures.join(" | ") : ""));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
