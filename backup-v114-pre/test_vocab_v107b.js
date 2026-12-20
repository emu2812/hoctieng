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
async function main() {
  console.log("== J1: HSK buoc 4 — ghi that bai thi mo nut sang buoc go ==");
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    check("J1a truoc khi kiem tra: buoc 4/5, chua co nut sang buoc go",
      (txt(w, ".vocab-main") || "").includes("Kiểu 4/5") && !q(w, "#zhPronNext"),
      txt(w, ".vocab-main"));
    const res = q(w, "#zhMirrorResult");
    res.innerHTML = '<p class="mut">Chưa ghi được âm thanh — bật mic rồi tập lại.</p>';
    click(w, "#zhPronCheck");
    check("J1b sau khi bam 'Da ghi xong, kiem tra ban ghi' voi ban ghi that bai: co nut 'Sang bước gõ pinyin'",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
    check("J1c (v113 G3 §4): luat 'diem khong khoa the' doi ve Huong dan #guideVocab (panel buoc 4 da rut gon)",
      htmlSrc.includes("điểm không khóa thẻ, chưa đạt thì tập lại"),
      "guideVocab co cau luat buoc 4/5");
    click(w, "#zhPronNext");
    check("J1d bam sang buoc go: vao buoc 5/5 Go pinyin, co o go",
      (txt(w, ".vocab-main") || "").includes("Kiểu 5/5: Gõ pinyin") && !!q(w, "#zhTypeInp"));
  }
  {
    const { w } = loadWindow();
    toStep4Zh(w);
    click(w, "#zhMirrorBtn"); await tick(300);
    click(w, "#zhMirrorBtn"); await tick(2200);
    check("J1e dung ghi that bai (timeout 1500ms): tu mo nut sang buoc go, khong can bam them nut kiem tra",
      !!q(w, "#zhPronNext"), txt(w, "#zhMulti"));
  }
  console.log("\n== J2: TOEIC buoc 4 — sau khi cham co nut doc lai tai cho ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    check("J2a TC cham 70/90: co ca nut sang buoc go + nut doc lai tai cho",
      !!q(w, "#ttPronNext") && !!q(w, "#ttPronRetry"),
      txt(w, "#app").slice(0, 300));
    click(w, "#ttPronRetry");
    check("J2b bam doc lai: nut phat am tro lai, van o buoc 4, ket qua cham cu bien mat",
      !!q(w, "#ttPronBtn") && (txt(w, "#app") || "").includes("Kiểu 4/5")
      && !(txt(w, "#app") || "").includes("AI 70/100"),
      txt(w, "#app").slice(0, 300));
    check("J2c sau khi doc lai: khong con nut sang buoc go (chua cham luot moi)",
      !q(w, "#ttPronNext"));
  }
  console.log("\n== J3: IELTS buoc 4 — nut Phat am trong the van con sau luot doc ==");
  {
    const { w } = loadWindow();
    toStep4En(w);
    click(w, "#btnPronounce"); await tick(150);
    w.eval("vocabKnownSimulateGrade(70, 90)");
    check("J3a sau cham 70/90: nut Phat am trong the VAN con",
      !!q(w, "#btnPronounce"), txt(w, "#app").slice(0, 200));
    const barRetry = qa(w, "#bottombar [data-bar-result]").some((b) => (b.textContent || "").includes("Đọc lại"));
    check("J3b thanh duoi van co nut 'Đọc lại' (duong tap lai thu hai giu nguyen)",
      barRetry && q(w, "#bottombar").style.display === "flex",
      "bar display=" + q(w, "#bottombar").style.display);
    click(w, "#btnPronounce"); await tick(150);
    check("J3c bam Phat am trong the sau luot doc: bat duoc luot doc moi (VK.active)",
      w.eval("VK.active") === true);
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
  console.log("\n== J5: man ket thuc 0 the thuoc — khong ghi 'da hoc xong' ==");
  {
    const { w } = loadWindow();
    openEn(w);
    let guard = 0;
    while (q(w, "#vocabSkipBtn") && guard < 30) { click(w, "#vocabSkipBtn"); guard++; }
    const appTxt = txt(w, "#app") || "";
    check("J5a EN bo qua het bo: tieu de 'Đã xem hết bộ này', KHONG ghi 'Bạn đã học xong bộ này!'",
      appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("J5b EN bo qua het bo: buoc KHONG tinh xong (lessonDone falsy)",
      !w.eval("state.lessonDone && state.lessonDone['vocab:0']"));
  }
  {
    const { w } = loadWindow();
    openZh(w);
    const xp0 = w.eval("state.xp");
    let guard = 0;
    while (q(w, "#zhSkipBtn") && guard < 30) { click(w, "#zhSkipBtn"); guard++; }
    const appTxt = txt(w, "#app") || "";
    check("J5c ZH bo qua het bo: tieu de 'Đã xem hết bộ này', KHONG ghi 'Bạn đã học xong bộ này!'",
      appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("J5d ZH bo qua het bo: khong cong XP bo (+10) va khong cong XP the",
      w.eval("state.xp") === xp0 && !w.eval("state.zhDone && state.zhDone['set:starter']"),
      "xp=" + w.eval("state.xp") + " xp0=" + xp0);
  }
  {
    const { w } = loadWindow();
    const tcV = openTc(w);
    const n = w.eval("tcTpVocab5Set('tc','" + tcV + "').cards.length");
    let guard = 0;
    while (q(w, "#ttSkipBtn") && guard < 30) { click(w, "#ttSkipBtn"); guard++; }
    const appTxt = txt(w, "#app") || "";
    check("J5e TC bo qua het bo: tieu de 'Đã xem hết bộ này', KHONG ghi 'Bạn đã học xong bộ này!'",
      appTxt.includes("Đã xem hết bộ này") && !appTxt.includes("Bạn đã học xong bộ này!"),
      appTxt.slice(0, 300));
    check("J5f TC bo qua het bo: dong thong ke ghi 'chưa xong thẻ nào', KHONG hien '0/" + n + " thẻ thuộc ngay lần đầu'",
      appTxt.includes("chưa xong thẻ nào") && !appTxt.includes("0/" + n + " thẻ thuộc ngay lần đầu"),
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
    click(w, '.tab[data-tab="roadmap"]');
    click(w, '[data-step="gram1"]');
    check("J6a nhay coc lan 1: hien hop thoai nhac",
      q(w, "#nudgeModal") && q(w, "#nudgeModal").style.display === "flex");
    click(w, "#nudgeBack");
    click(w, "#btnBack");
    click(w, '[data-step="gram1"]');
    check("J6b nhay lang lan 2: di thang, khong nhac lai",
      q(w, "#nudgeModal").style.display !== "flex" && (txt(w, "#app") || "").includes("Bước 4/7"));
    click(w, "#btnBack");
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
  console.log("\n== J8: 'Dang cham…' thoat som khi khong co am thanh ==");
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    click(w, "#ttPronBtn"); await tick(150);
    const t0 = Date.now();
    w.eval("vocabKnownStopAndGrade()");
    await tick(2500);
    const dt = Date.now() - t0;
    const appTxt = txt(w, "#app") || "";
    check("J8a khong am thanh: ket qua cham hien trong ~2,5 giay (thoat som, khong cho 12 giay)",
      appTxt.includes("Điểm tiếng AI: chưa có") && dt < 5000,
      "dt=" + dt + " app=" + appTxt.slice(0, 200));
    check("J8b sau thoat som: co nut sang buoc go (khong ket o buoc 4)",
      !!q(w, "#ttPronNext"));
  }
  {
    const { w } = loadWindow();
    toStep4Tc(w);
    click(w, "#ttPronBtn"); await tick(150);
    w.eval("vocabKnownStopAndGrade()");
    w.eval("MR.audioBlob = {size: 1};");
    await tick(2500);
    const appTxt = txt(w, "#app") || "";
    check("J8c co audioBlob: KHONG thoat som (van 'Đang chấm…' sau 2,5 giay, cho AI tra)",
      appTxt.includes("Đang chấm lần đọc vừa rồi") && !appTxt.includes("Điểm tiếng AI: chưa có"),
      appTxt.slice(0, 200));
  }
  console.log("\n== J9: nut 'Nghe giong mau' co trang thai dang phat ==");
  {
    const { w } = loadWindow();
    openEn(w);
    const btn = q(w, "#vocabListenModel");
    btn.click();
    check("J9a EN bam Nghe giong mau: nut hien 'Đang phát…' + vo hieu hoa",
      btn.textContent.includes("Đang phát") && btn.disabled === true,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
    await tick(6000); /* tu dau tien "curriculum" (10 ky tu) -> timeout khoi phuc 5000ms */
    check("J9b EN sau timeout: nut khoi phuc nhan cu + bam lai duoc",
      btn.textContent.includes("Nghe giọng mẫu") && btn.disabled === false,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
  }
  {
    const { w } = loadWindow();
    openZh(w);
    const btn = q(w, "#zhListenModel");
    btn.click();
    check("J9c ZH bam Nghe giong mau: nut hien 'Đang phát…' + vo hieu hoa",
      btn.textContent.includes("Đang phát") && btn.disabled === true,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
    await tick(5000); /* v107c: cua so hien toi thieu tang 2500 -> 3500ms */
    check("J9d ZH sau timeout: nut khoi phuc nhan cu + bam lai duoc",
      btn.textContent.includes("Nghe giọng mẫu") && btn.disabled === false,
      "text=" + btn.textContent + " disabled=" + btn.disabled);
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
