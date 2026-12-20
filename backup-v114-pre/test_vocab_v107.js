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
    check("A1 buoc 1/5: ten buoc 'Nghe + câu thật', co nut Nghe giong mau + nut sang buoc chon",
      (txt(w, ".vocab-main") || "").includes("Kiểu 1/5: Nghe + câu thật") && !!q(w, "#vocabListenModel") && !!q(w, "#vocabHeardNext"),
      txt(w, "#vocabMulti"));
    check("A2 buoc 1: tu + IPA + nghia + cau that hien ngay (khong lat the)",
      txt(w, "#cardBig") === word && visSel(w, ".vocab-main").includes(vi) && visSel(w, ".vocab-main").includes(ex),
      "vis=" + visSel(w, ".vocab-main").slice(0, 160));
    check("A3 buoc 1: khong co nut Lat the / Xem lai nghia / o go",
      !q(w, "#vocabFlipBtn") && !q(w, "#vocabPeekBtn") && !q(w, "#vocabTypeInp") && !q(w, "#vocabMultiNext"),
      txt(w, "#app") ? txt(w, "#app").slice(0, 120) : "");
    click(w, "#vocabHeardNext");
    check("A4 sang buoc 2/5: ten buoc 'Chọn nghĩa', du 4 nut lua chon, dap an dung la nghia",
      (txt(w, ".vocab-main") || "").includes("Kiểu 2/5: Chọn nghĩa") && qa(w, "[data-vkchoice]").length === 4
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
    check("B2 chon dung: co nut sang buoc dung trong cau", !!q(w, "#vocabChoiceNext") && txt(w, "#vocabChoiceNext").includes("dùng trong câu"));
    click(w, "#vocabChoiceNext");
    const panel = txt(w, ".vocab-main") || ""; /* v113 G3: tieu de "Kieu N/5" da hoist ra khoi #vocabMulti len .vocab-main */
    const kind2 = w.eval("vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, 0, 2).kind");
    check("B3 buoc 3/5: ten buoc 'Dùng trong câu', KHONG dung cau '___ (nghĩa: ...)' khong co cau that",
      panel.includes("Kiểu 3/5: Dùng trong câu") && !panel.includes("___ (nghĩa:"),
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
    check("C1 buoc 4/5: ten buoc 'Đọc lại — AI chấm', chua co nut Xong the",
      (txt(w, ".vocab-main") || "").includes("Kiểu 4/5: Đọc lại — AI chấm") && !q(w, "#vocabMultiFinish"),
      txt(w, "#vocabMulti"));
    check("C2 buoc 4: van chua co o go", !q(w, "#vocabTypeInp"));
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce"); await tick(150);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    const resTxt = txt(w, "#vocabCheckResult") || "";
    check("C3 cham 70/90: o lai buoc 4 (khong khoa the theo diem), diem % hien trong o ket qua",
      (txt(w, ".vocab-main") || "").includes("Kiểu 4/5") && resTxt.includes("70/100") && resTxt.includes("90%"),
      "res=" + resTxt.slice(0, 200));
    check("C4 cham 70/90: panel hien diem lan gan nhat + nut 'Sang bước gõ'",
      (txt(w, ".vocab-main") || "").includes("AI 70/100") && !!q(w, "#vocabPronNext"),
      txt(w, "#vocabMulti"));
    check("C5 cham 70/90: chua xong the, chua cong XP",
      (w.eval("state.pos['vocab:0']") || 0) === 0 && w.eval("state.xp") === xp0);
    click(w, "#vocabPronNext");
    check("C6 sang buoc 5/5: ten buoc 'Gõ từ', co o go, chua co nut Xong the",
      (txt(w, ".vocab-main") || "").includes("Kiểu 5/5: Gõ từ") && !!q(w, "#vocabTypeInp") && !q(w, "#vocabMultiFinish"));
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
    click(w, "#btnPronounce"); await tick(150);
    w.eval("vocabKnownSimulateGrade(90, 90)");
    check("D1 cham 90/90 o buoc 4: tu sang buoc 5 go (khong can bam them)",
      (txt(w, ".vocab-main") || "").includes("Kiểu 5/5: Gõ từ") && !!q(w, "#vocabTypeInp"),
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
  console.log("\n== E: the Anh — Bo qua o buoc 1; chon hinh chi khi the co hinh ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const xp0 = w.eval("state.xp");
    click(w, "#vocabSkipBtn");
    check("E1 Bo qua o buoc 1: sang the sau, khong XP, the vao hang doi on (nac 0 + hen on)",
      w.eval("state.pos['vocab:0']") === 1 && w.eval("state.xp") === xp0
      && (w.eval("state.vocabSkipped") || []).includes("s0:0")
      && w.eval("state.cards['s0:0'] && state.cards['s0:0'].box === 0 && !!state.cards['s0:0'].due") === true,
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
    check("E4 panel buoc 2 co hinh: hien 4 nut anh, khong de o trong",
      qa(w, "#vocabMulti img").length === 4 && (txt(w, "#vocabMulti") || "").includes("Hình → từ"),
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
    check("F2 buoc 2/5: ten buoc 'Chọn nghĩa', du 4 nut, dap an dung la nghia",
      (txt(w, ".vocab-main") || "").includes("Kiểu 2/5: Chọn nghĩa") && qa(w, "[data-zhchoice]").length === 4
      && !!qa(w, "[data-zhchoice]").find((b) => b.textContent === vi));
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 1);
    click(w, "#zhChoiceNext");
    check("F3 buoc 3/5: ten buoc 'Dùng trong câu', KHONG dung cau '___ (nghĩa:' khong co cau that",
      (txt(w, ".vocab-main") || "").includes("Kiểu 3/5: Dùng trong câu") && !(txt(w, ".vocab-main") || "").includes("___ (nghĩa:"));
    answerChoice(w, "zhchoice", "zh", "ZH_STARTER.cards[0]", "ZH_STARTER.cards", 0, 2);
    click(w, "#zhChoiceNext");
    check("F4 buoc 4/5 (v113 G3 §4): ten buoc 'Soi gương + ghi âm' o .vocab-main, panel KHONG tuyen bo diem nao (khong 'AI cham:', khong 'null%'), chua co nut Xong the",
      (txt(w, ".vocab-main") || "").includes("Kiểu 4/5: Soi gương + ghi âm")
      && !(txt(w, "#zhMulti") || "").includes("AI chấm:") && !(txt(w, "#zhMulti") || "").includes("null%") && !q(w, "#zhMultiFinish"),
      txt(w, "#zhMulti"));
    check("F5 buoc 4: van chua co o go pinyin", !q(w, "#zhTypeInp"));
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p><b>Nghe lại bản ghi của bạn:</b></p><p class="mut">Bản ghi đã có.</p>';
    click(w, "#zhPronCheck");
    check("F6 da ghi am xong: hien nut 'Sang bước gõ pinyin' (khong can diem AI)",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
    click(w, "#zhPronNext");
    check("F7 buoc 5/5: ten buoc 'Gõ pinyin', co o go",
      (txt(w, ".vocab-main") || "").includes("Kiểu 5/5: Gõ pinyin") && !!q(w, "#zhTypeInp"));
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
    check("G1 buoc 4 co diem 85: hien 'AI chấm: 85%' + loi theo tung am tiet (chip Đúng/Sai)",
      panel.includes("AI chấm: 85%") && panel.includes("Lỗi theo từng âm tiết") && panel.includes("✓ Đúng") && panel.includes("✗ Sai"),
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
    check("G3 diem 60 (<80): hien 'chưa đạt 80' NHUNG van sang buoc go duoc (diem khong khoa the)",
      (txt(w, "#zhMulti") || "").includes("chưa đạt 80") && !!q(w, "#zhPronNext"),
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
    check("H2 buoc 2/5: ten buoc 'Chọn nghĩa', du 4 nut", (txt(w, "#app") || "").includes("Kiểu 2/5: Chọn nghĩa") && qa(w, "[data-ttchoice]").length === 4);
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 1);
    click(w, "#ttChoiceNext");
    check("H3 buoc 3/5: ten buoc 'Dùng trong câu', chua co o go",
      (txt(w, "#app") || "").includes("Kiểu 3/5: Dùng trong câu") && !q(w, "#ttTypeInp"));
    answerChoice(w, "ttchoice", "tc", "tcTpVocab5Set('tc','" + tcV + "').cards[0]", "tcTpVocab5Set('tc','" + tcV + "').cards", 0, 2);
    click(w, "#ttChoiceNext");
    check("H4 buoc 4/5: ten buoc 'Đọc lại — AI chấm', co nut phat am AI",
      (txt(w, "#app") || "").includes("Kiểu 4/5: Đọc lại — AI chấm") && !!q(w, "#ttPronBtn"));
    const xp0 = w.eval("state.xp");
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    check("H5 TC cham 70/90: o lai buoc 4, diem hien, co nut sang buoc go",
      (txt(w, "#app") || "").includes("Kiểu 4/5") && (txt(w, "#app") || "").includes("AI 70/100") && !!q(w, "#ttPronNext"),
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
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownSimulateGrade(90, 90)");
    check("H9 TC cham 90/90 o buoc 4: tu sang buoc 5 go",
      (txt(w, "#app") || "").includes("Kiểu 5/5: Gõ từ") && !!q(w, "#ttTypeInp"));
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
    check("I2 buoc 4/5 TP: ten buoc 'Nghe + đọc to', co nut tu xac nhan (chua co cham AI tieng Han)",
      (txt(w, "#app") || "").includes("Kiểu 4/5: Nghe + đọc to") && !!q(w, "#ttPronDone"));
    const xp0 = w.eval("state.xp");
    click(w, "#ttPronDone");
    check("I3 TP xac nhan da doc to: sang buoc 5 go (KHONG xong the ngay), chua cong XP",
      (txt(w, "#app") || "").includes("Kiểu 5/5: Gõ từ") && !!q(w, "#ttTypeInp") && w.eval("state.xp") === xp0);
    setInp(w, "#ttTypeInp", word); click(w, "#ttTypeCheck");
    check("I4 go dung: hien nut Xong thẻ", !!q(w, "#ttMultiFinish"));
    click(w, "#ttMultiFinish");
    check("I5 xong the TP: nac 1 trong kho chung",
      w.eval("state.cards['tp:" + tpV + ":0'] && state.cards['tp:" + tpV + ":0'].box") === 1);
  }
  {
    const { w } = loadWindow();
    openEn(w);
    check("I6 khoi 'Phương pháp học gợi ý' mo ta luong moi (nghe -> chon nghia -> dung trong cau -> doc lai -> go)",
      (txt(w, "#vocabMethods97") || "").includes("nghe → chọn nghĩa → dùng trong câu → đọc lại → gõ"),
      txt(w, "#vocabMethods97"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
