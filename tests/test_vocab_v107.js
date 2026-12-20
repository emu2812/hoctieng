/* Test jsdom v107 — Tu vung kieu ELSA + Duolingo (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v107.js
   Do: luong 5 buoc moi tren ca 4 track — (1) Nghe + cau that -> (2) Chon nghia
   (hoac chon hinh khi the co hinh) -> (3) Dung trong cau that -> (4) Doc lai,
   AI cham tung am, diem % hien + phan hoi theo am, diem KHONG khoa the ->
   (5) Go tu (chi o cuoi). The khong hinh khong hien dang chon hinh va khong
   de o trong; SRS/XP/tien trinh khong doi; khong con lat the / peek / cong
   phat am o bai tu vung. Khong hoan doi file that. */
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
function btnByText(w, text) { return qa(w, "#app button").find((b) => b.textContent.trim() === text); }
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
function openTp(w) { const id = w.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]"); w.eval("state.track='tp'; tpOpenStep('" + id + "', 'practice');"); return id; }
/* Bam dap an dung cua cau chon o buoc hien tai (tinh qua vkStepChoice). */
function answerChoice(w, attr, bank, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('" + bank + "', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-' + attr + '="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng " + attr + "=" + a);
  btn.click();
  return a;
}
async function main() {
  console.log("== A: the Anh — buoc 1 nghe + cau that: tu/nghia/cau hien ngay, khong lat, khong go ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
    const ex = w.eval("__TEST_CONTENT.vocab[0].cards[0].ex");
    check("A1 buoc 1/5 (v118b: KHONG con nhan 'Kieu 1/5'): tu to + co 1 nut Nghe (#btnSpeak) + nut sang buoc chon (v118: nut 'Nghe giong mau' trung da bo)",
      txt(w, "#cardBig") === word && !!q(w, "#btnSpeak") && !q(w, "#vocabListenModel") && !!q(w, "#vocabHeardNext"),
      txt(w, "#vocabMulti"));
    check("A2 buoc 1: tu + IPA + nghia + cau that hien ngay (khong lat the)",
      txt(w, "#cardBig") === word && visSel(w, ".vocab-main").includes(vi) && visSel(w, ".vocab-main").includes(ex),
      "vis=" + visSel(w, ".vocab-main").slice(0, 160));
    check("A3 buoc 1: khong co nut Lat the / Xem lai nghia / o go",
      !q(w, "#vocabFlipBtn") && !q(w, "#vocabPeekBtn") && !q(w, "#vocabTypeInp") && !q(w, "#vocabMultiNext"),
      txt(w, "#app") ? txt(w, "#app").slice(0, 120) : "");
    click(w, "#vocabHeardNext");
    check("A4 sang buoc 2/5 (v118b): KHONG nhan 'Kieu 2/5', tu thu nho 28px, du 4 nut lua chon, dap an dung la nghia",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 2/5") && ((q(w, "#cardBig") || {}).className || "").indexOf("step2word") >= 0 && qa(w, "[data-vkchoice]").length === 4
      && !!qa(w, "[data-vkchoice]").find((b) => b.textContent === vi), "panel=" + (txt(w, "#vocabMulti") || "").slice(0, 150));
    check("A5 buoc 2: van chua co o go", !q(w, "#vocabTypeInp"));
  }
  console.log("\n== B: the Anh — chon sai sua chi tiet + vao So loi sai; buoc 3 dung cau that ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
    click(w, "#vocabHeardNext");
    const wrong1 = qa(w, "[data-vkchoice]").find((b) => b.textContent !== vi);
    wrong1.click();
    const whyC = q(w, "#vocabChoiceWhy");
    check("B1 chon sai buoc 2: .why show + dap an dung + vao So loi sai",
      !!whyC && whyC.classList.contains("show") && whyC.textContent.includes(vi)
      && !!w.eval("state.hard['quiz:vocabMulti:0:0']"), whyC ? whyC.textContent : "không có why");
    qa(w, "[data-vkchoice]").find((b) => b.textContent === vi).click();
    check("B2 (v120) chon dung: co nut 'Tiếp tục →' sang buoc dung trong cau", !!q(w, "#vocabChoiceNext") && txt(w, "#vocabChoiceNext").includes("Tiếp tục"));
    click(w, "#vocabChoiceNext");
    const panel = txt(w, ".vocab-main") || ""; /* v113 G3: tieu de "Kieu N/5" da hoist ra khoi #vocabMulti len .vocab-main */
    const kind2 = w.eval("vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, 0, 2).kind");
    check("B3 buoc 3/5 (v118b): KHONG nhan 'Kieu 3/5', dong hoi van hien, KHONG dung cau '___ (nghĩa: ...)' khong co cau that",
      !panel.includes("Kiểu 3/5") && (panel.includes("Điền từ đúng") || panel.includes("là từ nào?")) && !panel.includes("___ (nghĩa:"),
      "kind=" + kind2 + " panel=" + panel.slice(0, 200));
    if (kind2 === "fill") check("B3b buoc 3 dang dien: cau hoi co cho trong ___ trong cau that",
      panel.includes("___") && panel.length > 60, panel.slice(0, 200));
    else check("B3b buoc 3 dang nghia->tu (the khong co cau chua tu): dap an dung la tu",
      !!qa(w, "[data-vkchoice]").find((b) => b.textContent === w.eval("__TEST_CONTENT.vocab[0].cards[0].w")));
    check("B4 buoc 3: van chua co o go", !q(w, "#vocabTypeInp"));
    /* Don vi vkStepChoice: the khong cau -> vi2w; the co cau -> fill co ___. */
    check("B5 don vi: the khong cau that -> buoc 3 dung vi2w, khong dung fill rong",
      w.eval("vkStepChoice('en', {w:'zzq', vi:'nghĩa thử', ex:'', col:'', ex2:''}, __TEST_CONTENT.vocab[0].cards, 0, 2).kind") === "vi2w");
    check("B6 don vi: the co cau that -> buoc 3 dung fill, cau hoi co ___ trong cau",
      w.eval("vkStepChoice('en', {w:'apple', vi:'quả táo', ex:'I eat an apple every day.', col:'', ex2:''}, __TEST_CONTENT.vocab[0].cards, 0, 2).kind") === "fill"
      && w.eval("vkStepChoice('en', {w:'apple', vi:'quả táo', ex:'I eat an apple every day.', col:'', ex2:''}, __TEST_CONTENT.vocab[0].cards, 0, 2).q").includes("___")
      && w.eval("vkStepChoice('en', {w:'apple', vi:'quả táo', ex:'I eat an apple every day.', col:'', ex2:''}, __TEST_CONTENT.vocab[0].cards, 0, 2).q").includes("I eat an"));
    check("B7 don vi ZH: the khong cau -> vi2w; the co cau chua chu Han -> fill",
      w.eval("vkStepChoice('zh', {han:'zz', pinyin:'zz', vi:'nghĩa thử', ex:'', col:''}, ZH_STARTER.cards, 0, 2).kind") === "vi2w"
      && w.eval("vkStepChoice('zh', {han:'你好', pinyin:'nǐ hǎo', vi:'xin chào', ex:'你好吗？', col:''}, ZH_STARTER.cards, 0, 2).kind") === "fill");
  }
  console.log("\n== C: the Anh — doc lai cham 70/90: o lai buoc 4, diem hien, sang go duoc; go dung -> xong the ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    click(w, "#vocabHeardNext");
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
    click(w, "#vocabChoiceNext");
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 2);
    click(w, "#vocabChoiceNext");
    check("C1 buoc 4/5 (v118b): KHONG nhan 'Kieu 4/5', co nut Phat am, chua co nut Xong the",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 4/5") && !q(w, "#btnPronounce") /* SUA 11/12 v294: guong the tu EN/TC/TP da bo */ && !q(w, "#vocabMultiFinish"),
      txt(w, "#vocabMulti"));
    check("C2 buoc 4: van chua co o go", !q(w, "#vocabTypeInp"));
    const xp0 = w.eval("state.xp");
    /* v124: buoc 4 cham tang 1 (chi mic) — SR tra sai tu. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    const resTxt = txt(w, "#enT1Res") || "";
    check("C3 (v124) doc to sai: o lai buoc 4 (khong khoa the theo diem), ket qua tang 1 hien trong o ket qua",
      resTxt.includes("chưa nghe ra") && !!q(w, "#vocabPronNext"),
      "res=" + resTxt.slice(0, 200));
    check("C4 (v124) doc to sai: o ket qua hien loi tang 1 + nut 'Tiếp tục →'",
      (txt(w, "#enT1Res") || "").includes("chưa nghe ra") && !!q(w, "#vocabPronNext") && (txt(w, "#vocabPronNext") || "").trim() === "Tiếp tục →",
      txt(w, "#vocabMulti"));
    check("C5 cham 70/90: chua xong the, chua cong XP",
      (w.eval("state.pos['vocab:0']") || 0) === 0 && w.eval("state.xp") === xp0);
    click(w, "#vocabPronNext");
    check("C6 sang buoc 5/5 (v118b): KHONG nhan 'Kieu 5/5', co o go, chua co nut Xong the",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 5/5") && !!q(w, "#vocabTypeInp") && !q(w, "#vocabMultiFinish"));
    setInp(w, "#vocabTypeInp", "B"); click(w, "#vocabTypeCheck");
    const whyT = q(w, "#vocabTypeWhy");
    check("C7 go sai o buoc 5: .why show + chi ro chu sai + vao So loi sai",
      !!whyT && whyT.classList.contains("show") && whyT.textContent.includes("vị trí 1")
      && !!w.eval("state.hard['quiz:vocabMulti:0:9']"), whyT ? whyT.textContent : "không có why");
    setInp(w, "#vocabTypeInp", word); click(w, "#vocabTypeCheck");
    check("C8 go dung: hien nut Xong thẻ", !!q(w, "#vocabMultiFinish"));
    click(w, "#vocabMultiFinish");
    check("C9 xong the (co 1 loi go truoc do): sang the sau, +1 XP, nac GIU 0 (SRS: sai thi khong tang nac)",
      w.eval("state.pos['vocab:0']") === 1 && w.eval("state.xp") === xp0 + 1
      && w.eval("state.cards['s0:0'] && state.cards['s0:0'].box") === 0,
      "pos=" + w.eval("state.pos['vocab:0']") + " xp=" + w.eval("state.xp") + " box=" + w.eval("state.cards['s0:0'] && state.cards['s0:0'].box"));
  }
  console.log("\n== D: the Anh — doc lai dat 90/90: tu sang buoc go; phan hoi theo tung am ==");
  {
    const { w } = loadWindow();
    openEn(w);
    click(w, "#vocabHeardNext");
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
    click(w, "#vocabChoiceNext");
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 2);
    click(w, "#vocabChoiceNext");
    /* v124: tang 1 doc dung tu -> bam Tiep tuc sang buoc go (khong tu sang). */
    w.__srTx = txt(w, "#cardBig"); w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    click(w, "#vocabPronNext"); await tick(60);
    check("D1 (v124) doc to dung o buoc 4: bam Tiep tuc sang buoc 5 go",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 5/5") && !!q(w, "#vocabTypeInp"),
      txt(w, ".vocab-main"));
    const wordD = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const xpD = w.eval("state.xp");
    setInp(w, "#vocabTypeInp", wordD); click(w, "#vocabTypeCheck");
    click(w, "#vocabMultiFinish");
    check("D1b di sach (khong loi): xong the -> sang the sau, +1 XP, nac 1 (SRS khong doi)",
      w.eval("state.pos['vocab:0']") === 1 && w.eval("state.xp") === xpD + 1
      && w.eval("state.cards['s0:0'] && state.cards['s0:0'].box") === 1,
      "pos=" + w.eval("state.pos['vocab:0']") + " xp=" + w.eval("state.xp"));
    check("D2 phan hoi theo tung am: elsaSoundVerdictHTML tra loi sai theo am + cach sua",
      w.eval("elsaSoundVerdictHTML('æ', 'cat', {words:[{word:'cat', ok:false}], issues:[{word:'cat', sound:'æ', heard:'ket'}], transcript:'ket', score:70})").includes("Cách sửa")
      && w.eval("elsaSoundVerdictHTML('æ', 'cat', {words:[{word:'cat', ok:false}], issues:[{word:'cat', sound:'æ', heard:'ket'}], transcript:'ket', score:70})").includes("✗ Sai"));
  }
  console.log("\n== E (v120): KHONG con Bo qua o buoc 1; chon hinh chi khi the co hinh ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const xp0 = w.eval("state.xp");
    check("E1 (v120) KHONG con nut 'Bỏ qua thẻ này' — the khong the bo qua o buoc 1",
      !w.document.querySelector("#vocabSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này"));
    check("E1b (v120) khong bo qua duoc: van o the 1, pos 0, vocabSkipped rong, khong +XP",
      (w.eval("state.pos['vocab:0'] || 0")) === 0 && w.eval("state.xp") === xp0 && (w.eval("state.vocabSkipped") || []).length === 0,
      "pos=" + w.eval("state.pos['vocab:0']") + " xp=" + w.eval("state.xp"));
  }
  {
    const { w } = loadWindow();
    check("E2 the khong hinh: buoc 2 dung chon nghia bang chu (w2vi), khong phai chon hinh",
      w.eval("vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, 0, 1).kind") === "w2vi"
      && w.eval("vkCardImage(__TEST_CONTENT.vocab[0].cards[0])") === null);
    w.eval("__TEST_CONTENT.vocab[0].cards.slice(0,4).forEach(function(c,i){c.img='img'+i+'.png';});");
    const ch = w.eval("vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, 0, 1)");
    check("E3 the co hinh: buoc 2 dung chon hinh — du 4 anh, dap an dung la anh cua the",
      ch.kind === "image" && ch.options.length === 4 && ch.options[ch.a] === "img0.png" && new Set(ch.options).size === 4,
      JSON.stringify(ch));
    openEn(w);
    click(w, "#vocabHeardNext");
    check("E4 panel buoc 2 co hinh (v118b): hien 4 nut anh, khong de o trong, KHONG dong hoi lap tu",
      qa(w, "#vocabMulti img").length === 4 && !q(w, ".vocab-card p[style*='font-size:20px']") && !(txt(w, "#vocabMulti") || "").includes("Hình nào là"),
      txt(w, "#vocabMulti"));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[0]", "__TEST_CONTENT.vocab[0].cards", 0, 1);
    check("E5 chon dung hinh: co nut sang buoc dung trong cau", !!q(w, "#vocabChoiceNext"));
  }
  console.log("\n== F: the Trung — di het 5 buoc KHONG can diem AI (bo cong phat am) ==");
  {
    const { w } = loadWindow();
    openZh(w);
    const han = w.eval("ZH_STARTER.cards[0].han");
    const py = w.eval("ZH_STARTER.cards[0].pinyin");
    const vi = w.eval("ZH_STARTER.cards[0].vi");
    check("F1 buoc 1/5 Trung: chu Han + pinyin + nghia hien ngay, khong lat/khong go",
      txt(w, "#zhCardHan") === han && visSel(w, ".vocab-main").includes(py) && visSel(w, ".vocab-main").includes(vi)
      && !q(w, "#zhFlipBtn") && !q(w, "#zhPeekBtn") && !q(w, "#zhTypeInp"),
      "vis=" + visSel(w, ".vocab-main").slice(0, 150));
    click(w, "#zhHeardNext");
    check("F2 buoc 2/5 (v118b): KHONG nhan 'Kieu 2/5', chu thu nho 28px, du 4 nut, dap an dung la nghia",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 2/5") && ((q(w, "#zhCardHan") || {}).className || "").indexOf("step2word") >= 0 && qa(w, "[data-zhchoice]").length === 4
      && !!qa(w, "[data-zhchoice]").find((b) => b.textContent === vi));
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
    click(w, "#zhChoiceNext");
    check("F3 buoc 3/5 (v118b): KHONG nhan 'Kieu 3/5', dong hoi van hien, KHONG dung cau '___ (nghĩa:' khong co cau that",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 3/5") && ((txt(w, "#zhMulti") || "").includes("Điền chữ đúng") || (txt(w, "#zhMulti") || "").includes("là chữ nào?")) && !(txt(w, ".vocab-main") || "").includes("___ (nghĩa:"));
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
    click(w, "#zhChoiceNext");
    check("F4 buoc 4/5 (v113 G3 §4; v118b: KHONG nhan 'Kieu 4/5'): panel KHONG tuyen bo diem nao (khong 'AI cham:', khong 'null%'), chua co nut Xong the",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 4/5")
      && !(txt(w, "#zhMulti") || "").includes("AI chấm:") && !(txt(w, "#zhMulti") || "").includes("null%") && !q(w, "#zhMultiFinish"),
      txt(w, "#zhMulti"));
    check("F5 buoc 4: van chua co o go pinyin", !q(w, "#zhTypeInp"));
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p><b>Nghe lại bản ghi của bạn:</b></p><p class="mut">Bản ghi đã có.</p>';
    click(w, "#zhT1Rec"); await tick(300);
    check("F6 da ghi am xong: hien nut 'Tiếp tục →' (v120, khong can diem AI)",
      !!q(w, "#zhPronNext") && (txt(w, "#zhPronNext") || "").trim() === "Tiếp tục →", txt(w, "#zhMulti"));
    click(w, "#zhPronNext");
    check("F7 buoc 5/5 (v118b): KHONG nhan 'Kieu 5/5', co o go",
      !(txt(w, ".vocab-main") || "").includes("Kiểu 5/5") && !!q(w, "#zhTypeInp"));
    setInp(w, "#zhTypeInp", "ni"); click(w, "#zhTypeCheck");
    check("F8 go pinyin khong dau dung: hien nut Xong thẻ", !!q(w, "#zhMultiFinish"));
    const xp0 = w.eval("state.xp");
    click(w, "#zhMultiFinish");
    check("F9 (v107b, Bui quyet 09:38 07/11) xong the Trung: sang the sau, the vao hang doi on (zhHard co hen), +1 XP nhu the Anh",
      w.eval("state.zhPos['starter']") === 1 && !!w.eval("state.zhHard['starter:0']") && !!w.eval("state.zhHard['starter:0'].due")
      && w.eval("state.xp") === xp0 + 1, "pos=" + w.eval("state.zhPos['starter']"));
  }
  console.log("\n== G: the Trung — co diem AI thi hien diem + loi theo tung am tiet ==");
  {
    const { w } = loadWindow();
    w.eval("ZH_PRON['starter:0'] = {score: 85, gradedLanguage: 'zh', words: [{word:'你', ok:true},{word:'好', ok:false}], toneIssues: []};");
    openZh(w);
    click(w, "#zhHeardNext");
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
    click(w, "#zhChoiceNext");
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
    click(w, "#zhChoiceNext");
    const panel = txt(w, "#zhMulti") || "";
    check("G1 buoc 4 co diem 85: hien 'AI chấm theo từ (ước lượng): 85% — trên mốc nội bộ 80' + loi theo tung am tiet (chip Đúng/Sai) (SUA 06/12 v285: 'AI chấm: 85%' -> 'AI chấm theo từ (ước lượng): 85% — trên mốc nội bộ 80')",
      panel.includes("AI chấm theo từ (ước lượng): 85%") && panel.includes("trên mốc nội bộ 80") && panel.includes("Lỗi theo từng âm tiết") && panel.includes("✓ Đúng") && panel.includes("✗ Sai"),
      panel.slice(0, 300));
    check("G2 co diem 85: co nut sang buoc go ngay (khong can ghi am lai)", !!q(w, "#zhPronNext"));
  }
  {
    const { w } = loadWindow();
    w.eval("ZH_PRON['starter:0'] = {score: 60, gradedLanguage: 'zh', words: [{word:'你', ok:false}], toneIssues: []};");
    openZh(w);
    click(w, "#zhHeardNext");
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
    click(w, "#zhChoiceNext");
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
    click(w, "#zhChoiceNext");
    check("G3 diem 60 (<80): hien 'AI chấm theo từ (ước lượng): 60% — dưới mốc nội bộ 80' NHUNG van sang buoc go duoc (diem khong khoa the) (SUA 06/12 v285: 'chưa đạt 80' -> 'dưới mốc nội bộ 80')",
      (txt(w, "#zhMulti") || "").includes("AI chấm theo từ (ước lượng): 60%") && (txt(w, "#zhMulti") || "").includes("dưới mốc nội bộ 80") && !!q(w, "#zhPronNext"),
      txt(w, "#zhMulti"));
  }
  console.log("\n== H: TOEIC — di het 5 buoc; cham 70/90 o lai, dat 90/90 tu sang go ==");
  {
    const { w } = loadWindow();
    const tcV = openTc(w);
    const word = w.eval("tcTpVocab5Set('tc','" + tcV + "').cards[0].w");
    const vi = w.eval("tcTpVocab5Set('tc','" + tcV + "').cards[0].vi");
    check("H1 buoc 1/5 TC: tu + nghia hien ngay, khong lat/khong go",
      txt(w, "#cardBig") === word && (txt(w, "#app") || "").includes(vi)
      && !q(w, "#ttFlipBtn") && !q(w, "#ttPeekBtn") && !q(w, "#ttTypeInp"));
    click(w, "#ttHeardNext");
    check("H2 buoc 2/5 (v118b): KHONG nhan 'Kieu 2/5', tu thu nho 28px, du 4 nut", !(txt(w, "#app") || "").includes("Kiểu 2/5") && ((q(w, "#cardBig") || {}).className || "").indexOf("step2word") >= 0 && qa(w, "[data-ttchoice]").length === 4);
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 1);
    click(w, "#ttChoiceNext");
    check("H3 buoc 3/5 (v118b): KHONG nhan 'Kieu 3/5', dong hoi van hien, chua co o go",
      !(txt(w, "#app") || "").includes("Kiểu 3/5") && ((txt(w, "#app") || "").includes("Điền từ đúng") || (txt(w, "#app") || "").includes("là từ nào?")) && !q(w, "#ttTypeInp"));
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 2);
    click(w, "#ttChoiceNext");
    check("H4 buoc 4/5 (v118b): KHONG nhan 'Kieu 4/5', co nut phat am AI",
      !(txt(w, "#app") || "").includes("Kiểu 4/5") && !q(w, "#ttPronBtn"));
    const xp0 = w.eval("state.xp");
    /* v124: TC buoc 4 cham tang 1 (chi mic) — SR tra sai tu. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#tcT1Rec"); await tick(150);
    check("H5 (v124) TC doc to sai: o lai buoc 4, ket qua tang 1 hien trong o ket qua, co nut sang buoc go",
      (txt(w, "#tcT1Res") || "").includes("chưa nghe ra") && !!q(w, "#ttPronNext"),
      txt(w, "#app").slice(0, 300));
    click(w, "#ttPronNext");
    check("H6 buoc 5/5 TC: co o go, chua xong the", !!q(w, "#ttTypeInp") && !q(w, "#ttMultiFinish"));
    setInp(w, "#ttTypeInp", word); click(w, "#ttTypeCheck");
    check("H7 go dung: hien nut Xong thẻ", !!q(w, "#ttMultiFinish"));
    click(w, "#ttMultiFinish");
    check("H8 xong the TC: nac 1 trong kho chung, +1 XP",
      w.eval("state.cards['tc:" + tcV + ":0'] && state.cards['tc:" + tcV + ":0'].box") === 1 && w.eval("state.xp") === xp0 + 1,
      "box=" + w.eval("state.cards['tc:" + tcV + ":0'] && state.cards['tc:" + tcV + ":0'].box"));
  }
  {
    const { w } = loadWindow();
    const tcV = openTc(w);
    click(w, "#ttHeardNext");
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 1);
    click(w, "#ttChoiceNext");
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 2);
    click(w, "#ttChoiceNext");
    /* v124: tang 1 doc dung tu -> bam Tiep tuc sang buoc go (khong tu sang). */
    w.__srTx = txt(w, "#cardBig"); w.__srErr = null;
    click(w, "#tcT1Rec"); await tick(150);
    click(w, "#ttPronNext"); await tick(60);
    check("H9 (v124) TC doc to dung o buoc 4: bam Tiep tuc sang buoc 5 go",
      !(txt(w, "#app") || "").includes("Kiểu 5/5") && !!q(w, "#ttTypeInp"));
  }
  console.log("\n== I: TOPIK — doc to tu xac nhan sang buoc go (khong xong the ngay); phuong phap moi ==");
  {
    const { w } = loadWindow();
    const tpV = openTp(w);
    const word = w.eval("tcTpVocab5Set('tp','" + tpV + "').cards[0].w");
    check("I1 buoc 1/5 TP: tu hien ngay, khong lat/khong go",
      txt(w, "#cardBig") === word && !q(w, "#ttFlipBtn") && !q(w, "#ttPeekBtn") && !q(w, "#ttTypeInp"));
    click(w, "#ttHeardNext");
    answerChoice(w, "ttchoice", "tp", "tcTpVocab5Set('tp','" + tpV + "').cards[0]", "tcTpVocab5Set('tp','" + tpV + "').cards", 0, 1);
    click(w, "#ttChoiceNext");
    answerChoice(w, "ttchoice", "tp", "tcTpVocab5Set('tp','" + tpV + "').cards[0]", "tcTpVocab5Set('tp','" + tpV + "').cards", 0, 2);
    click(w, "#ttChoiceNext");
    check("I2 buoc 4/5 TP (v118b): KHONG nhan 'Kieu 4/5', co nut '🎤 Đọc to' (tang 1, chi mic) la nut chinh",
      !(txt(w, "#app") || "").includes("Kiểu 4/5") && !!q(w, "#ttT1Rec") && q(w, "#ttT1Rec").className.indexOf("btn-primary") >= 0);
    /* v124b (R1): TP nhu TC — tang 1 doc dung tu -> mo nut Tiep tuc. */
    w.__srTx = word; w.__srErr = null;
    click(w, "#ttT1Rec"); await tick(150);
    check("I2b TP doc to dung -> co nut 'Tiếp tục →' (#ttPronDone)", !!q(w, "#ttPronDone"));
    const xp0 = w.eval("state.xp");
    click(w, "#ttPronDone");
    check("I3 TP xac nhan da doc to (v118b): sang buoc 5 go (KHONG xong the ngay), chua cong XP",
      !(txt(w, "#app") || "").includes("Kiểu 5/5") && !!q(w, "#ttTypeInp") && w.eval("state.xp") === xp0);
    setInp(w, "#ttTypeInp", word); click(w, "#ttTypeCheck");
    check("I4 go dung: hien nut Xong thẻ", !!q(w, "#ttMultiFinish"));
    click(w, "#ttMultiFinish");
    check("I5 xong the TP: nac 1 trong kho chung",
      w.eval("state.cards['tp:" + tpV + ":0'] && state.cards['tp:" + tpV + ":0'].box") === 1);
  }
  {
    const { w } = loadWindow();
    openEn(w);
    check("I6 the tu (v118b): KHONG con tieu de 'Kieu 1/5: Nghe + cau that' + dong 'Buoc nay nho' (Bui 06:16: khong can tieu de the)",
      !(txt(w, "#app") || "").includes("Kiểu 1/5") && !(txt(w, "#app") || "").includes("Bước này nhớ:") && !!q(w, "#btnSpeak") && !!q(w, "#vocabHeardNext"),
      (txt(w, "#app") || "").slice(0, 200));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
