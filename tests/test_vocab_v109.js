/* Test jsdom v109 — Chup anh do vat them tu vung (07/11/2026, Bui yeu cau 09:38-09:40 07/11).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_v109.js
   Do:
   P1  Nut vao "Chup anh them tu" la muc lon o G1 ca 4 track (v118c, Bui 08:30:
       nut KHONG con trong the tu; muc lon o khu Tu vung G1, nut TO btn-primary).
   P2  Bam nut lon o G1 -> sang tab Cua toi, mo dung khu chup anh (camera + chon anh).
   P3  Luong vui EN: chon anh -> nhan dien tren may -> goi y -> xac nhan/sua -> luu thanh the kem anh.
   P4  Duong du phong: mo hinh tai khong duoc -> nhap tay van luu duoc.
   P5  Do tin cay thap -> tu danh unsure + nhan "Cần đối chiếu giáo trình".
   P6  Kiem tra khi luu: thieu truong / trung tu / tran tong 2MB anh.
   P7  Du 4 the co anh trong cung bo -> buoc 2 thanh chon hinh.
   P8  Anh chi hien o buoc 1 + 3, an o buoc 2/4/5.
   P9  Khong hoi quy: the thuong khong anh van chay dang bai chu.
   P10 Luu the anh cho ZH (pinyin) + TP (phien am Latin).
   P11 (v109b) Dong trang thai hien ngay tu dau + nut bam co phan hoi + bo mac
       dinh la bo tu vung + mo hinh loi thi bao ro va chi toi "Nhập từ tay".
   GIOI HAN: jsdom khong tai duoc anh (Image onload khong chay) nen stub
   photoLoadImage/photoCompress; mo hinh MobileNet that khong tai trong jsdom
   nen stub w.mobilenet — nen anh that + nhan dien that tren anh that + camera
   that chi kiem duoc tren dien thoai that. Khong hoan doi file that. */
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
function openTp(w) { const id = w.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]"); w.eval("state.track='tp'; tpOpenStep('" + id + "', 'practice');"); return id; }
async function openPhotoBig(w, t) {
  /* v118c (Bui 08:30): nut vao chup anh DOI THANH muc lon o G1 — mo tab
     Luyen tap -> G1 -> (EN: mo them #practiceGrpVocab) -> nut lon. */
  const d = w.document;
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await tick(80);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await tick(80);
  const tab = d.querySelector('[data-tab="practice"]');
  if (tab) tab.click();
  await tick(80);
  const g1 = d.querySelector('[data-g6="G1"]');
  if (!g1) return null;
  if (!g1.open) { const sm = g1.querySelector(":scope > summary"); if (sm) sm.click(); await tick(60); }
  if (t === "en") {
    const vg = d.querySelector("#practiceGrpVocab");
    if (vg && !vg.open) { const vsm = vg.querySelector(":scope > summary"); if (vsm) vsm.click(); await tick(60); }
  }
  return d.querySelector(".photo-entry-big [data-photoentry]");
}
function answerChoice(w, attr, bank, cardExpr, cardsExpr, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('" + bank + "', " + cardExpr + ", " + cardsExpr + ", " + pos + ", " + step + ").a;})()");
  const btn = q(w, '[data-' + attr + '="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng " + attr + "=" + a);
  btn.click();
  return a;
}
const TINY = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const GUESS_HI = [{ className: "tabby, tabby cat", probability: 0.92 }, { className: "tiger cat", probability: 0.05 }, { className: "lynx", probability: 0.02 }];
const GUESS_LO = [{ className: "mug", probability: 0.30 }, { className: "cup", probability: 0.2 }];
function stubPhoto(w, guesses, opts) {
  opts = opts || {};
  w.__tiny = TINY;
  w.mobilenet = { load: opts.rejectModel ? () => Promise.reject(new Error("no net")) : () => Promise.resolve({ classify: () => Promise.resolve(guesses || GUESS_HI) }) };
  w.photoLoadImage = () => Promise.resolve({ naturalWidth: 100, naturalHeight: 100, width: 100, height: 100 });
  w.photoCompress = (u) => Promise.resolve(u);
}
function goMine(w) { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): form Bo sung doi sang man Cai dat; PIN-B3 v304 S1: onboarding 1 man chan tab Cua toi — dat state truoc khi go; v170 V8: mo details Noi dung cua ban de nap than form anh */ w.eval("(function(){var d=document.getElementById('mineGrpSupplement'); if(d){d.open=true; d.dispatchEvent(new Event('toggle'));}})(); /* v170 V8: mo details Noi dung cua ban de nap than form */"); }
function addPhotoWords(w, n, bank, setIdx) {
  w.eval("(function(){ for (var i=0;i<" + n + ";i++){ state.myWords.push({id:'ph'+Date.now()+i, bank:'" + bank + "', setIdx:" + setIdx + ", w:'w'+i, vi:'nghĩa '+i, ipa:'', pinyin:'', r:'', col:'', ex:'', sen:'', senVi:'', pos:'', tip:'', note:'', img:window.__tiny, unsure:0, createdAt:Date.now()+i}); } injectMyWords(); })()");
}
async function main() {
  /* ============ P1: nut vao "Chup anh them tu" la muc lon o G1, 4 track (v118c) ============ */
  console.log("== P1: nut vao (muc lon G1) ==");
  for (const t of ["en", "zh", "tc", "tp"]) {
    const { w } = loadWindow();
    const btn = await openPhotoBig(w, t);
    /* SUA v267 WB T11: nhan nut rut gon "Chup anh them tu" -> "Chup anh" (tieu de section van "Chup anh them tu"); nut van o G1, 20px, nen ho phach, khong btn-primary. */
    const sec = btn ? btn.closest(".photo-entry-big") : null;
    const h3 = sec ? sec.querySelector("h3") : null;
    check("P1-" + t + ": muc lon G1 co nut [data-photoentry] 'Chụp ảnh' + tieu de 'Chụp ảnh thêm từ' (TO 20px, nen ho phach, KHONG btn-primary; SUA v267 T11)",
      !!btn && (btn.textContent || "").includes("Chụp ảnh") && !!h3 && (h3.textContent || "").includes("Chụp ảnh thêm từ") && btn.style.fontSize === "20px" && btn.className.indexOf("btn-primary") < 0);
  }
  /* ============ P2: bam nut lon o G1 -> tab Cua toi, mo dung khu chup anh ============ */
  console.log("\n== P2: bam nut lon o G1 ==");
  {
    const { w } = loadWindow();
    const btn = await openPhotoBig(w, "en");
    check("P2 nut lon ton tai de bam", !!btn);
    if (btn) btn.click();
    await tick(80);
    check("P2a bam nut: sang man Cai dat (mineSettings — SUA 22/12 v313 GD3 muc 2: form chup anh doi sang Cai dat; photoOpenEntry doi go('mine')->go('mineSettings'))",
      w.eval("curTab") === "mineSettings");
    const det = q(w, "#mineGrpSupplement");
    check("P2b khu 'Bổ sung nội dung' mo ra + co section #photoWordSection + nut Chup/Chon anh",
      !!det && det.open === true && !!q(w, "#photoWordSection") && !!q(w, "#phFCamera") && !!q(w, "#phFPick"));
    check("P2c 2 input file an: camera co capture=environment, chon anh co accept image",
      !!q(w, "#phFFile") && q(w, "#phFFile").getAttribute("capture") === "environment" && (q(w, "#phFPickFile") || {}).accept === "image/*");
  }
  /* ============ P3: luong vui EN — nhan dien -> goi y -> luu thanh the ============ */
  console.log("\n== P3: luong vui EN ==");
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_HI);
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    check("P3a sau khi chon anh: draft san sang (status ready), co goi y 'tabby cat'",
      w.eval("photoDraft && photoDraft.status") === "ready" && (txt(w, "#photoDraftBox") || "").includes("tabby cat"));
    check("P3b tu duoc dien san tu goi y dau (EN): #phFW = 'tabby cat'",
      q(w, "#phFW") && q(w, "#phFW").value === "tabby cat");
    check("P3c form co du 3 o bat buoc: tu + nghia Viet + IPA",
      !!q(w, "#phFW") && !!q(w, "#phFVi") && !!q(w, "#phFPron"));
    setInp(w, "#phFVi", "mèo mướp");
    setInp(w, "#phFPron", "ˈtæbi kæt");
    const before = w.eval("(state.myWords||[]).length");
    click(w, "#phFSave");
    const saved = w.eval("(state.myWords||[]).slice(-1)[0]");
    check("P3d luu xong: myWords +1, the co du tu + nghia + IPA + anh, unsure=0",
      w.eval("(state.myWords||[]).length") === before + 1 && saved && saved.w === "tabby cat" && saved.vi === "mèo mướp" && saved.ipa === "ˈtæbi kæt" && saved.img === TINY && saved.unsure === 0);
    check("P3e the moi duoc chen vao bo (injectMyWords): the cuoi bo 0 la the ca nhan co anh",
      w.eval("(function(){var cs=__TEST_CONTENT.vocab[0].cards; var c=cs[cs.length-1]; return c && c.personal===1 && c.w==='tabby cat' && !!c.img;})()") === true);
    const listTxt = txt(w, "#app") || "";
    check("P3f 'Từ của tôi' hien tu moi kem anh minh hoa (khong nhan chua chac)",
      listTxt.includes("tabby cat") && qa(w, '#app img[alt="Ảnh của từ"]').length >= 1 && !listTxt.includes("Cần đối chiếu giáo trình"));
  }
  /* ============ P4: duong du phong — mo hinh tai khong duoc thi nhap tay ============ */
  console.log("\n== P4: duong du phong nhap tay ==");
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_HI, { rejectModel: true });
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    check("P4a mo hinh loi: draft ve trang thai 'manual', bao ro 'Không tải được mô hình'",
      w.eval("photoDraft && photoDraft.status") === "manual" && (txt(w, "#photoDraftBox") || "").includes("Không tải được mô hình"));
    setInp(w, "#phFW", "table");
    setInp(w, "#phFVi", "cái bàn");
    setInp(w, "#phFPron", "ˈteɪbl");
    click(w, "#phFSave");
    const saved = w.eval("(state.myWords||[]).slice(-1)[0]");
    check("P4b nhap tay van luu duoc thanh the kem anh",
      !!saved && saved.w === "table" && saved.vi === "cái bàn" && !!saved.img);
  }
  /* ============ P5: do tin cay thap -> tu danh unsure + nhan tren the ============ */
  console.log("\n== P5: unsure ==");
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_LO);
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    check("P5a goi y do tin cay 30%: lowConf, o 'chưa chắc' tu tick",
      w.eval("photoDraft && photoDraft.lowConf") === true && q(w, "#phFUnsure") && q(w, "#phFUnsure").checked === true);
    setInp(w, "#phFVi", "cái cốc");
    setInp(w, "#phFPron", "mʌɡ");
    click(w, "#phFSave");
    const saved = w.eval("(state.myWords||[]).slice(-1)[0]");
    check("P5b the luu co unsure=1; danh sach hien nhan 'Cần đối chiếu giáo trình'",
      !!saved && saved.unsure === 1 && (txt(w, "#app") || "").includes("Cần đối chiếu giáo trình"));
  }
  /* ============ P6: kiem tra khi luu — thieu truong / trung tu / tran anh ============ */
  console.log("\n== P6: kiem tra khi luu ==");
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_HI);
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    setInp(w, "#phFVi", "");
    click(w, "#phFSave");
    check("P6a thieu nghia: khong luu, bao 'Hãy nhập từ và nghĩa'",
      w.eval("(state.myWords||[]).length") === 0 && (txt(w, "#phFMsg") || "").includes("Hãy nhập từ và nghĩa"));
    setInp(w, "#phFVi", "quả táo");
    setInp(w, "#phFPron", "ˈæpl");
    // tu goi y "tabby cat" doi thanh "apple" de test trung
    setInp(w, "#phFW", "apple");
    click(w, "#phFSave");
    check("P6b luu 'apple' lan 1 OK", w.eval("(state.myWords||[]).length") === 1);
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    setInp(w, "#phFW", "apple");
    setInp(w, "#phFVi", "quả táo");
    setInp(w, "#phFPron", "ˈæpl");
    click(w, "#phFSave");
    check("P6c trung tu trong cung bo: khong ghi de, bao 'đã có trong bộ rồi'",
      w.eval("(state.myWords||[]).length") === 1 && (txt(w, "#phFMsg") || "").includes("đã có trong bộ rồi"));
  }
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_HI);
    w.eval("(function(){ state.myWords.push({id:'big1', bank:'en', setIdx:0, w:'x', vi:'x', img:new Array(1999951).join('x'), unsure:0}); })()");
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    setInp(w, "#phFVi", "cái cốc");
    setInp(w, "#phFPron", "mʌɡ");
    click(w, "#phFSave");
    check("P6d tran tong 2MB anh: khong luu, bao 'Đã đủ ảnh'",
      w.eval("(state.myWords||[]).length") === 1 && (txt(w, "#phFMsg") || "").includes("Đã đủ ảnh"));
  }
  /* ============ P7: nhanh chon hinh o buoc 2 khi du 4 the co anh ============ */
  console.log("\n== P7: nhanh chon hinh ==");
  {
    const { w } = loadWindow();
    stubPhoto(w, GUESS_HI);
    addPhotoWords(w, 4, "en", 0);
    const pos = w.eval("__TEST_CONTENT.vocab[0].cards.length - 4");
    w.eval("state.pos['vocab:0'] = " + pos + "; lessonStart = Date.now(); openLesson({type:'vocab', setIdx:0})");
    check("P7a mo dung the co anh (the ca nhan dau tien trong 4 the)",
      w.eval("__TEST_CONTENT.vocab[0].cards[" + pos + "].personal") === 1 && !!q(w, "#cardPhoto"));
    click(w, "#vocabHeardNext");
    const kind = w.eval("vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[" + pos + "], __TEST_CONTENT.vocab[0].cards, " + pos + ", 1).kind");
    check("P7b buoc 2 cua the co anh: vkStepChoice tra kind 'image' (khong phai w2vi chu)",
      kind === "image");
    const imgBtns = qa(w, "[data-vkchoice] img");
    check("P7c panel hien 4 nut hinh (moi nut 1 anh) de chon",
      qa(w, "[data-vkchoice]").length === 4 && imgBtns.length === 4);
    check("P7d anh cua the KHONG hien o than the buoc 2 (neu hien thi lo dap an)",
      !q(w, "#cardPhoto"));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[" + pos + "]", "__TEST_CONTENT.vocab[0].cards", pos, 1);
    check("P7e chon dung hinh: hien 'Đúng rồi' + nut sang buoc tiep",
      (txt(w, "#app") || "").includes("Đúng rồi") && !!q(w, "#vocabChoiceNext"));
  }
  /* ============ P8: anh chi hien o buoc 1 + 3, an o buoc 2/4/5 ============ */
  console.log("\n== P8: anh theo buoc ==");
  {
    const { w } = loadWindow();
    stubPhoto(w, GUESS_HI);
    addPhotoWords(w, 4, "en", 0);
    const pos = w.eval("__TEST_CONTENT.vocab[0].cards.length - 4");
    w.eval("state.pos['vocab:0'] = " + pos + "; lessonStart = Date.now(); openLesson({type:'vocab', setIdx:0})");
    check("P8a buoc 1: co #cardPhoto", !!q(w, "#cardPhoto"));
    click(w, "#vocabHeardNext");
    check("P8b buoc 2: KHONG co #cardPhoto", !q(w, "#cardPhoto"));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[" + pos + "]", "__TEST_CONTENT.vocab[0].cards", pos, 1);
    click(w, "#vocabChoiceNext");
    check("P8c buoc 3: co #cardPhoto", !!q(w, "#cardPhoto"));
    answerChoice(w, "vkchoice", "en", "__TEST_CONTENT.vocab[0].cards[" + pos + "]", "__TEST_CONTENT.vocab[0].cards", pos, 2);
    click(w, "#vocabChoiceNext");
    check("P8d buoc 4: KHONG co #cardPhoto (chi con tu + IPA de doc theo)", !q(w, "#cardPhoto"));
    /* SUA v294: khong con nut guong */ await tick(150);
    w.eval("vocabKnownSimulateGrade(85, 90)"); await tick(150);
    check("P8e buoc 5: KHONG co #cardPhoto (de bai chi cho nghia)", !q(w, "#cardPhoto"));
  }
  /* ============ P9: khong hoi quy — the thuong khong anh van chay chu ============ */
  console.log("\n== P9: khong hoi quy ==");
  {
    const { w } = loadWindow();
    openEn(w);
    check("P9a the thuong buoc 1: khong co #cardPhoto",
      !q(w, "#cardPhoto"));
    check("P9b2 the thuong buoc 1: co nut 'Tiếp tục →' (v120)",
      !!q(w, "#vocabHeardNext") && (txt(w, "#vocabHeardNext") || "").trim() === "Tiếp tục →");
    click(w, "#vocabHeardNext");
    const kind = w.eval("vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, 0, 1).kind");
    check("P9b the thuong buoc 2: kind 'w2vi' (chon nghia bang chu, khong phai hinh)",
      kind === "w2vi");
    check("P9c nut vao chup anh khong lam hong luong: buoc 2 hien du nut chon nghia",
      qa(w, "[data-vkchoice]").length >= 2);
  }
  /* ============ P10: luu the anh cho ZH + TP ============ */
  console.log("\n== P10: ZH + TP ==");
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_HI);
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    w.eval("var tr=document.getElementById('phFTrack'); tr.value='zh'; tr.dispatchEvent(new Event('change',{bubbles:true}));");
    await tick(100);
    setInp(w, "#phFW", "猫");
    setInp(w, "#phFVi", "con mèo");
    setInp(w, "#phFPron", "māo");
    click(w, "#phFSave");
    const saved = w.eval("(state.myWords||[]).slice(-1)[0]");
    check("P10a ZH: luu duoc, pinyin 'māo' vao dung truong pinyin",
      !!saved && saved.bank === "zh" && saved.pinyin === "māo" && saved.w === "猫" && !!saved.img);
    check("P10b ZH: map the hien dung chu Han (han='猫')",
      w.eval("(function(){var cs=__TEST_CONTENT.zhVocab[0].cards; for(var i=cs.length-1;i>=0;i--){ if(cs[i].personal===1 && cs[i].w==='猫') return cs[i].han==='猫'; } return false; })()") === true);
  }
  {
    const { w } = loadWindow();
    goMine(w);
    stubPhoto(w, GUESS_HI);
    w.eval("photoHandleFile(window.__tiny)");
    await tick(300);
    w.eval("var tr=document.getElementById('phFTrack'); tr.value='tp'; tr.dispatchEvent(new Event('change',{bubbles:true}));");
    await tick(100);
    setInp(w, "#phFW", "선풍기");
    setInp(w, "#phFVi", "quạt điện");
    setInp(w, "#phFPron", "seonpunggi");
    click(w, "#phFSave");
    const saved = w.eval("(state.myWords||[]).slice(-1)[0]");
    check("P10c TP: luu duoc, phien am Latin 'seonpunggi' vao dung truong r",
      !!saved && saved.bank === "tp" && saved.r === "seonpunggi" && saved.w === "선풍기" && !!saved.img);
  }
  /* ============ P11 (v109b): dong trang thai + bo mac dinh ============ */
  console.log("\n== P11: trang thai hien thi (v109b) ==");
  {
    const { w } = loadWindow();
    goMine(w);
    check("P11a luc moi mo khu chup anh, #phFStatus co chu (khong rong) — mo chi tiet la chay kiem tra mo hinh ngay (v109b) nen hien 'Đang tải mô hình…' (v170 V8)",
      (txt(w, "#phFStatus") || "").includes("Đang tải mô hình"));
  }
  {
    const { w } = loadWindow();
    goMine(w);
    click(w, "#phFCamera");
    check("P11b1 bam 'Chụp ảnh': #phFStatus doi chu ngay (nhac mo camera)",
      (txt(w, "#phFStatus") || "").toLowerCase().includes("camera"));
    click(w, "#phFPick");
    check("P11b2 bam 'Chọn ảnh có sẵn': #phFStatus doi chu ngay (hop chon anh)",
      (txt(w, "#phFStatus") || "").includes("hộp chọn ảnh"));
  }
  {
    const { w } = loadWindow();
    goMine(w);
    const selTxt = w.eval("(function(){var s=document.getElementById('phFSet'); return s.options[s.selectedIndex].textContent;})()");
    const allOpts = w.eval("(function(){var s=document.getElementById('phFSet'); return Array.from(s.options).map(function(o){return o.textContent;}).join(' | ');})()");
    check("P11c1 bo mac dinh EN la bo tu vung (khong phai bo phat am)",
      (selTxt || "").includes("Học tập và giáo dục") && !(selTxt || "").includes("Phát âm"));
    check("P11c2 danh sach bo khong con bo phat am nao",
      !/Phát âm/i.test(allOpts || ""));
    w.eval("var tr=document.getElementById('phFTrack'); tr.value='zh'; tr.dispatchEvent(new Event('change',{bubbles:true}));");
    const selZh = w.eval("(function(){var s=document.getElementById('phFSet'); return s.options[s.selectedIndex].textContent;})()");
    check("P11c3 doi track sang ZH: bo mac dinh ve bo tu vung dau tien cua ZH",
      (selZh || "").includes("Logistics 1"));
  }
  {
    const { w } = loadWindow();
    stubPhoto(w, GUESS_HI, { rejectModel: true });
    const btn = await openPhotoBig(w, "en");
    check("P11d nut lon ton tai de bam", !!btn);
    if (btn) btn.click();
    await tick(200);
    const st = txt(w, "#phFStatus") || "";
    check("P11d mo hinh tai loi: trang thai bao ro + chi toi 'Nhập từ tay'",
      st.includes("Không tải được mô hình") && st.includes("Nhập từ tay"));
  }
  {
    const { w } = loadWindow();
    stubPhoto(w, GUESS_HI);
    const btn = await openPhotoBig(w, "en");
    check("P11e nut lon ton tai de bam", !!btn);
    if (btn) btn.click();
    await tick(200);
    check("P11e mo hinh tai duoc: trang thai bao 'đã sẵn sàng'",
      (txt(w, "#phFStatus") || "").includes("đã sẵn sàng"));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL" + (fail ? " :: " + failures.join(" | ") : ""));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
