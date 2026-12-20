/* Test jsdom DOT "Tu vung nhieu kieu" (27/10/2026) + SUA v107 (07/11/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_tu_vung_nhieu_kieu.js
   Do: moi the (Anh + Trung) hoc qua nhieu kieu trong cung luong the, moi kieu mot buoc
   man rieng (v107): nghe giong mau + thay tu trong cau that -> chon nghia (hoac hinh
   khi co hinh) -> dung trong cau that (dien vao vi du neu co cau that, khong thi
   nghia->tu) -> doc lai duoc AI cham tung am + diem % -> go tu (Anh: tung chu cai;
   Trung: pinyin, bo dau thanh khi cham). The chi xong khi go dung o buoc go;
   Bo qua -> khong dat, khong XP, giu lich on; cau sai o kieu go/chon vao So loi sai.
   Tra tu dien + man on tap khong doi. Khong hoan doi file that. */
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
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
function barBtn(w, label) { return qa(w, "#bottombar [data-bar-result]").find((b) => (b.textContent || "").includes(label)); }
function openEn(w) { w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})"); }
function openZh(w) { w.eval("lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})"); }
function setInp(w, sel, v) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.value = v; return el; }
function pickChoice(w, attr, wantCorrect) {
  const btns = qa(w, "[" + attr + "]");
  if (!btns.length) throw new Error("không có nút chọn " + attr);
  return btns;
}

async function main() {
  console.log("\n== A: chon 4 dap an + xoay the loai (qua UI the, khong goi helper truc tiep) ==");
  /* Luu y harness: script inline ~720KB duoc nap qua window.eval nen w.eval truc tiep
     goi cac ham o giua script khong on dinh; cac ham van chay tot trong handler (suite
     B/D chung minh). Vi vay suite A di qua UI that: mo the, nghe, doc 2 cau
     chon cua the va doi chieu voi du lieu kho qua __TEST_CONTENT / ZH_STARTER.
     v107: buoc 1 luon la chon nghia (w2vi, the co hinh thi chon hinh), buoc 2 la
     dien vao vi du (the co cau that) hoac nghia->tu (the khong cau that). */
  {
    const kindsSeenEn = {};
    for (let p = 0; p < 4; p++) {
      const { w } = loadWindow();
      w.eval("state.pos['vocab:0'] = " + p + "; lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
      const word = w.eval("__TEST_CONTENT.vocab[0].cards[" + p + "].w");
      const vi = w.eval("__TEST_CONTENT.vocab[0].cards[" + p + "].vi");
      const poolW = JSON.parse(w.eval("JSON.stringify(__TEST_CONTENT.vocab[0].cards.map(function(c){return c.w}))"));
      const poolVi = JSON.parse(w.eval("JSON.stringify(__TEST_CONTENT.vocab[0].cards.map(function(c){return c.vi}))"));
      click(w, "#vocabHeardNext");
      for (let ci = 0; ci < 2; ci++) {
        const btns = qa(w, "[data-vkchoice]");
        const panel = txt(w, "#vocabMulti") || "";
        let kind = ["Từ → nghĩa", "Nghĩa → từ", "Nghe → từ", "Điền vào ví dụ", "Hình → từ"].find((k) => panel.includes("(" + k + ")")) || "?";
        if (kind === "?") {
          // v118b: dong hoi (kem nhan loai) AN o buoc 2 — suy loai tu nut lua chon.
          const btexts = btns.map((b) => b.textContent);
          if (btns.some((b) => b.querySelector("img"))) kind = "Hình → từ";
          else if (btexts.length && btexts.every((t) => poolVi.includes(t))) kind = "Từ → nghĩa";
          else if (btexts.length && btexts.every((t) => poolW.includes(t))) kind = "Nghĩa → từ";
        }
        kindsSeenEn[kind] = true;
        const texts = btns.map((b) => b.textContent);
        const correct = kind === "Từ → nghĩa" ? vi : word;
        const pool = kind === "Từ → nghĩa" ? poolVi : poolW;
        check("A-EN the " + p + " cau " + (ci + 1) + " (" + kind + "): du 4 lua chon, dap an dung, nhieu tu cung bo",
          btns.length === 4 && new Set(texts).size === 4 && texts.includes(correct) && texts.every((t) => pool.includes(t)),
          "btns=" + JSON.stringify(texts) + " correct=" + correct);
        if (kind === "Nghe → từ") check("A-EN the " + p + ": loai nghe co nut Nghe", !!w.document.querySelector("#vocabChoiceListen"));
        if (kind === "Điền vào ví dụ") check("A-EN the " + p + ": loai dien co cho trong ___", panel.includes("___"), panel.slice(0, 150));
        btns.find((b) => b.textContent === correct).click();
        if (ci === 0) click(w, "#vocabChoiceNext");
      }
    }
    check("A-EN xoay: 4 the dau — buoc 1 luon chon nghia, buoc 2 dien vao vi du (the co cau that)",
      kindsSeenEn["Từ → nghĩa"] === true && kindsSeenEn["Điền vào ví dụ"] === true, Object.keys(kindsSeenEn).join(", "));
  }
  {
    const kindsSeenZh = {};
    for (let p = 0; p < 4; p++) {
      const { w } = loadWindow();
      w.eval("state.zhPos['starter'] = " + p + "; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
      const han = w.eval("ZH_STARTER.cards[" + p + "].han");
      const py = w.eval("ZH_STARTER.cards[" + p + "].pinyin");
      const vi = w.eval("ZH_STARTER.cards[" + p + "].vi");
      const poolH = JSON.parse(w.eval("JSON.stringify(ZH_STARTER.cards.map(function(c){return c.han}))"));
      const poolVi = JSON.parse(w.eval("JSON.stringify(ZH_STARTER.cards.map(function(c){return c.vi}))"));
      click(w, "#zhHeardNext");
      for (let ci = 0; ci < 2; ci++) {
        const btns = qa(w, "[data-zhchoice]");
        const panel = txt(w, "#zhMulti") || "";
        let kind = ["Từ → nghĩa", "Nghĩa → từ", "Nghe → từ", "Điền vào ví dụ", "Hình → từ"].find((k) => panel.includes("(" + k + ")")) || "?";
        if (kind === "?") {
          // v118b: dong hoi (kem nhan loai) AN o buoc 2 — suy loai tu nut lua chon.
          const btexts = btns.map((b) => b.textContent);
          if (btns.some((b) => b.querySelector("img"))) kind = "Hình → từ";
          else if (btexts.length && btexts.every((t) => poolVi.includes(t))) kind = "Từ → nghĩa";
          else if (btexts.length && btexts.every((t) => poolH.includes(t))) kind = "Nghĩa → từ";
        }
        kindsSeenZh[kind] = true;
        const texts = btns.map((b) => b.textContent);
        const correct = kind === "Từ → nghĩa" ? vi : han;
        const pool = kind === "Từ → nghĩa" ? poolVi : poolH;
        check("A-ZH the " + p + " cau " + (ci + 1) + " (" + kind + "): du 4 lua chon, dap an dung, nhieu tu cung bo",
          btns.length === 4 && new Set(texts).size === 4 && texts.includes(correct) && texts.every((t) => pool.includes(t)),
          "btns=" + JSON.stringify(texts) + " correct=" + correct);
        if (kind === "Nghe → từ") check("A-ZH the " + p + ": loai nghe co nut Nghe", !!w.document.querySelector("#zhChoiceListen"));
        if (kind === "Điền vào ví dụ") check("A-ZH the " + p + ": loai dien co cho trong ___", panel.includes("___"), panel.slice(0, 150));
        btns.find((b) => b.textContent === correct).click();
        if (ci === 0) click(w, "#zhChoiceNext");
      }
    }
    check("A-ZH xoay: 4 the dau — buoc 1 luon chon nghia, buoc 2 dien vao vi du (the co cau that)",
      kindsSeenZh["Từ → nghĩa"] === true && kindsSeenZh["Điền vào ví dụ"] === true, Object.keys(kindsSeenZh).join(", "));
  }
  {
    /* Go pinyin nhieu am tiet, cach nhau bang khoang trang, khong dau. */
    const { w } = loadWindow();
    w.eval("state.zhPos['starter'] = 7; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter'})");
    const py = w.eval("ZH_STARTER.cards[7].pinyin");
    click(w, "#zhHeardNext");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.zhPos['starter'] || 0;var c=ZH_STARTER.cards[pos];return vkStepChoice('zh', c, ZH_STARTER.cards, pos, " + st + ").a;})()");
      const btn = w.document.querySelector('[data-zhchoice="' + a + '"]'); if (!btn) throw new Error("không thấy đáp án " + a + " bước " + st);
      btn.click(); click(w, "#zhChoiceNext");
    }
    /* Buoc ghi am: chua ghi am + chua diem -> hien nut kiem tra ban ghi; dat
       pronRecorded de sang buoc go (v107: diem khong khoa the). */
    w.eval("curLesson.vk.pronRecorded = true; render();");
    click(w, "#zhPronNext");
    setInp(w, "#zhTypeInp", "xie xie"); click(w, "#zhTypeCheck");
    check("A-ZH go pinyin 'xie xie' (khong dau, cach khoang) cho " + py + ": dung -> co nut Xong the",
      !!w.document.querySelector("#zhMultiFinish"), "panel=" + (txt(w, "#zhMulti") || "").slice(0, 120));
  }

  console.log("\n== B: the Anh — nghe -> chon x2 -> doc lai (AI cham) -> go (v107) ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
    const ipa = w.eval("__TEST_CONTENT.vocab[0].cards[0].ipa");
    check("B1 buoc nghe: tu + IPA + nghia + cau that hien ngay, co 1 nut Nghe (#btnSpeak, v118)",
      txt(w, "#cardBig") === word && visSel(w, ".vocab-main").includes(ipa) && visSel(w, ".vocab-main").includes(vi)
      && !!w.document.querySelector("#btnSpeak") && !w.document.querySelector("#vocabListenModel") && !!w.document.querySelector("#vocabHeardNext"),
      "vis=" + visSel(w, ".vocab-main").slice(0, 150));
    check("B1b tra tu dien / man on tap khong doi: nghia van co trong DOM", (txt(w, ".vocab-main") || "").includes(vi));
    click(w, "#vocabHeardNext");
    check("B2 sang buoc chon nghia: du 4 nut", qa(w, "[data-vkchoice]").length === 4);
    const wrong1 = qa(w, "[data-vkchoice]").find((b) => b.textContent !== vi);
    wrong1.click();
    const whyC = w.document.querySelector("#vocabChoiceWhy");
    check("B3 chon sai (tu->nghia): .why show + dap an dung + vao So loi sai",
      !!whyC && whyC.classList.contains("show") && whyC.textContent.includes(vi)
      && !!w.eval("state.hard['quiz:vocabMulti:0:0']"), whyC ? whyC.textContent : "không có why");
    qa(w, "[data-vkchoice]").find((b) => b.textContent === vi).click();
    check("B4 chon dung: co nut sang buoc dung trong cau", !!w.document.querySelector("#vocabChoiceNext"));
    click(w, "#vocabChoiceNext");
    check("B5 buoc dung trong cau (dien vao vi du): du 4 nut, dap an dung la tu, cau co ___",
      qa(w, "[data-vkchoice]").length === 4 && !!qa(w, "[data-vkchoice]").find((b) => b.textContent === word)
      && (txt(w, "#vocabMulti") || "").includes("___"));
    qa(w, "[data-vkchoice]").find((b) => b.textContent === word).click();
    click(w, "#vocabChoiceNext");
    check("B6 sang buoc doc lai (SUA 11/12 v294: guong the tu da bo): co nut Doc to #enT1Rec (chinh), chua co nut Xong the",
      !!w.document.querySelector("#enT1Rec") && !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#vocabMultiFinish"));
    const xp0 = w.eval("state.xp");
    /* v124: buoc 4 cham tang 1 (chi mic) — SR tra sai tu. */
    w.__srTx = "zzz-sai"; w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    check("B7 (v124) bam Doc to: tang 1 chay, chua qua the", !!w.document.querySelector("#enT1Res") && (w.eval("state.pos['vocab:0']") || 0) === 0);
    check("B8 (v124) doc to sai thi chua xong the, khong XP, o lai buoc doc lai",
      (w.eval("state.pos['vocab:0']") || 0) === 0 && w.eval("state.xp") === xp0 && !w.document.querySelector("#vocabTypeInp"),
      "pos=" + w.eval("state.pos['vocab:0']"));
    /* v124: doc to lai dung tu -> bam Tiep tuc sang buoc go (khong tu sang). */
    w.__srTx = word; w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    click(w, "#vocabPronNext"); await tick(60);
    check("B9 (v124) doc to dung + bam Tiep tuc thi sang buoc go (co o go), chua xong the",
      !!w.document.querySelector("#vocabTypeInp") && !w.document.querySelector("#vocabMultiFinish"));
    setInp(w, "#vocabTypeInp", "B"); click(w, "#vocabTypeCheck");
    const whyT = w.document.querySelector("#vocabTypeWhy");
    check("B10 go sai: .why show + chi ro chu sai + vao So loi sai",
      !!whyT && whyT.classList.contains("show") && whyT.textContent.includes("vị trí 1")
      && !!w.eval("state.hard['quiz:vocabMulti:0:9']"), whyT ? whyT.textContent : "không có why");
    setInp(w, "#vocabTypeInp", word); click(w, "#vocabTypeCheck");
    check("B11 go dung: co nut Xong the", !!w.document.querySelector("#vocabMultiFinish"));
    click(w, "#vocabMultiFinish");
    check("B12 xong the: sang the sau, co XP",
      w.eval("state.pos['vocab:0']") === 1 && w.eval("state.xp") === xp0 + 1, "pos=" + w.eval("state.pos['vocab:0']") + " xp=" + w.eval("state.xp"));
  }

  console.log("\n== C: the Anh — phat am dat som KHONG tu qua the; Bo qua (v107) ==");
  {
    const { w } = loadWindow();
    openEn(w);
    /* v120: Phat am chi o buoc 4 — di toi buoc 4 truoc (Nghe -> chon x2). */
    click(w, "#vocabHeardNext");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const b2 = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!b2) throw new Error("không thấy đáp án " + a + " ở bước " + st);
      b2.click(); click(w, "#vocabChoiceNext");
    }
    /* v124: tang 1 doc dung tu -> bam Tiep tuc sang buoc go; diem luu o wordPron {ai:100}. */
    w.__srTx = txt(w, "#cardBig"); w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    click(w, "#vocabPronNext"); await tick(60);
    check("C1 (v124) doc to dung o buoc 4: the sang buoc 5 (go) — KHONG qua the, chua +XP, diem tang 1 luu {ai:100}",
      (w.eval("state.pos['vocab:0']") || 0) === 0 && w.eval("state.xp") === 0 && !!w.document.querySelector("#vocabTypeInp") && (w.eval("JSON.stringify(state.wordPron)") || "").includes('"ai":100'), txt(w, "#vocabCheckResult"));
  }
  {
    const { w } = loadWindow();
    openEn(w);
    const xp0 = w.eval("state.xp");
    check("C2 (v120) KHONG con nut 'Bỏ qua thẻ này' — the khong the bo qua o buoc nghe",
      !w.document.querySelector("#vocabSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này") && (w.eval("state.pos['vocab:0'] || 0")) === 0 && w.eval("state.xp") === xp0 && (w.eval("state.vocabSkipped") || []).length === 0,
      "pos=" + w.eval("state.pos['vocab:0']") + " xp=" + w.eval("state.xp"));
  }

  console.log("\n== D: the Trung — nghe -> chon x2 -> ghi am (AI cham) -> go pinyin (v107) ==");
  {
    const { w } = loadWindow();
    openZh(w);
    const han = w.eval("ZH_STARTER.cards[0].han");
    const py = w.eval("ZH_STARTER.cards[0].pinyin");
    const vi = w.eval("ZH_STARTER.cards[0].vi");
    check("D1 buoc nghe: chu Han + pinyin + nghia hien ngay, co 1 nut Nghe (#zhListen, v118)",
      txt(w, "#zhCardHan") === han && visSel(w, ".vocab-main").includes(py) && visSel(w, ".vocab-main").includes(vi)
      && !!w.document.querySelector("#zhListen") && !w.document.querySelector("#zhListenModel") && !!w.document.querySelector("#zhHeardNext"),
      "vis=" + visSel(w, ".vocab-main").slice(0, 150));
    click(w, "#zhHeardNext");
    check("D2 sang buoc chon nghia: du 4 nut", qa(w, "[data-zhchoice]").length === 4);
    const wrong1 = qa(w, "[data-zhchoice]").find((b) => b.textContent !== vi);
    wrong1.click();
    const whyC = w.document.querySelector("#zhChoiceWhy");
    check("D3 chon sai (chu->nghia): .why show + dap an dung + vao So loi sai Trung",
      !!whyC && whyC.classList.contains("show") && whyC.textContent.includes(vi)
      && !!w.eval("state.zhHard['quiz:zhVocabMulti:starter:0']"), whyC ? whyC.textContent : "không có why");
    qa(w, "[data-zhchoice]").find((b) => b.textContent === vi).click();
    click(w, "#zhChoiceNext");
    check("D4 the loai thu 2 (dien vao vi du): du 4 nut, dap an dung la chu Han, cau co ___",
      qa(w, "[data-zhchoice]").length === 4 && !!qa(w, "[data-zhchoice]").find((b) => b.textContent === han)
      && (txt(w, "#zhMulti") || "").includes("___"));
    qa(w, "[data-zhchoice]").find((b) => b.textContent === han).click();
    click(w, "#zhChoiceNext");
    const pronTxt = txt(w, "#zhMulti") || "";
    check("D5 sang buoc ghi am (v5, dot 2; v107: buoc 4; v113 G3 §4): panel KHONG tuyen bo diem nao (khong 'AI cham:', khong 'null%'), chua co nut Xong the, KHONG diem gia",
      !pronTxt.includes("AI chấm:") && !pronTxt.includes("null%")
      && !pronTxt.includes("Điểm tiếng (AI chấm)") && !w.document.querySelector("#zhMultiFinish"), pronTxt.slice(0, 200));
    w.__srTx = han; w.__srErr = null;
    click(w, "#zhT1Rec") /* SUA 11/12 v294: id nut Doc to ZH moi */;
    await tick(200);
    check("D6 (SUA 11/12 v294: nut kiem tra guong #zhPronCheck da bo; Doc to SR dung chu) da doc dung: co nut Tiep tuc #zhPronNext, chua Xong the",
      !!w.document.querySelector("#zhPronNext") && !w.document.querySelector("#zhMultiFinish"));
    /* SUA 28/10 (L4) + v107: may chu cu + ban ghi -> KHONG qua buoc phat am, khong co nut
       Xong the, van khong diem gia; the khong sang duoc khi chua go pinyin. */
    check("D7 da ghi am xong (may chu cu): KHONG co nut Xong the, van khong diem gia",
      !w.document.querySelector("#zhMultiFinish") && !(txt(w, "#zhMulti") || "").includes("Điểm tiếng (AI chấm)"), txt(w, "#zhMulti"));
    const xp0 = w.eval("state.xp");
    check("D8 may chu cu: the KHONG sang (pos giu 0), khong cong XP",
      (w.eval("state.zhPos['starter']") || 0) === 0 && w.eval("state.xp") === xp0, "pos=" + w.eval("state.zhPos['starter']"));
    /* Da ghi am -> co nut sang buoc go; go pinyin sai/roi dung moi xong the. */
    click(w, "#zhPronNext");
    check("D9 sang buoc go pinyin: co o go", !!w.document.querySelector("#zhTypeInp"));
    setInp(w, "#zhTypeInp", "na"); click(w, "#zhTypeCheck");
    const whyT = w.document.querySelector("#zhTypeWhy");
    check("D10 go pinyin sai: .why show + pinyin dung + vao So loi sai Trung",
      !!whyT && whyT.classList.contains("show") && whyT.textContent.includes(py)
      && !!w.eval("state.zhHard['quiz:zhVocabMulti:starter:9']"), whyT ? whyT.textContent : "không có why");
    setInp(w, "#zhTypeInp", "ni"); click(w, "#zhTypeCheck");
    check("D11 go pinyin khong dau dung: co nut Xong the", !!w.document.querySelector("#zhMultiFinish"));
    click(w, "#zhMultiFinish");
    check("D12 xong the Trung: sang the sau, the vao hang doi on (zhHard co hen)",
      w.eval("state.zhPos['starter']") === 1 && !!w.eval("state.zhHard['starter:0']") && !!w.eval("state.zhHard['starter:0'].due"),
      "pos=" + w.eval("state.zhPos['starter']") + " xp=" + w.eval("state.xp"));
    /* GHI CHU v107b (Bui quyet 09:38 07/11): xong the Trung +1 XP nhu the Anh
       (zhFinishCard goi awardXp(1)) — lech cu tu v106d da duoc sua. */
  }

  console.log("\n== E: the Trung — Bo qua; tra tu dien van hien du ==");
  {
    const { w } = loadWindow();
    openZh(w);
    const xp0 = w.eval("state.xp");
    check("E1 (v120) KHONG con nut 'Bỏ qua thẻ này' — the Trung khong the bo qua, van o the 1, khong XP",
      !w.document.querySelector("#zhSkipBtn") && ![...w.document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Bỏ qua thẻ này") && (w.eval("state.zhPos['starter'] || 0")) === 0 && w.eval("state.xp") === xp0 && !w.eval("state.zhHard['starter:0']"),
      "pos=" + w.eval("state.zhPos['starter']"));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    /* v120: nut 'Tra tu' nam trong khoi 'Them' da bo — khong con tra tu dien tren the. */
    check("E2 (v120) KHONG con nut 'Tra tu' tren the Trung (khoi 'Them' da bo)",
      !w.document.querySelector("#zhCardDictBtn") && !w.document.querySelector("#zhDictPopup"));
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
