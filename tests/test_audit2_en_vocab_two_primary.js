/* AUDIT2 EN — 1 man 1 nut chinh trong bai.
   [Goc-4 + DE DUNG] Duolingo hoc duoc: moi man 1 viec, 1 nut hanh dong chinh noi bat.
   Vuot Duolingo: nut chinh dan theo cong phat am 80/80 + 5 buoc, khong chi bam qua man.
   Ky vong: trong #app cua the tu chi co 1 .btn-primary tai 1 thoi diem.
   Hien tai: buoc lat co 2 (Lat the + Phat am), buoc go co 2 (Kiem tra + Phat am);
   man cloze cung co 2 (Nghe mau + Noi lai) -> FAIL.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_vocab_two_primary.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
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
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
async function main() {
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const prim0 = qa(w, "#app .btn-primary").map((b) => (b.textContent || "").trim());
    /* v120: buoc nghe co DUNG 1 nut chinh "Tiếp tục →" (moi man 1 viec, 1 nut hanh dong chinh). */
    check("P1 (v120) the tu buoc nghe: dung 1 nut chinh 'Tiếp tục →'", prim0.length === 1 && prim0[0] === "Tiếp tục →", "co " + prim0.length + ": " + JSON.stringify(prim0));
    /* v107: di het luong moi toi buoc go (nghe -> chon x2 -> phat am 90/90 tu sang buoc go). */
    w.document.querySelector("#vocabHeardNext").click();
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const cbtn = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (cbtn) cbtn.click();
      const cnx = w.document.querySelector("#vocabChoiceNext"); if (cnx) cnx.click();
    }
    /* SUA 11/12 v294: guong the tu da bo; cham mo phong truc tiep. */
    w.eval("vocabKnownSimulateGrade(90, 90)");
    const prim1 = qa(w, "#app .btn-primary").map((b) => (b.textContent || "").trim());
    check("P2 the tu buoc go: chi 1 nut chinh trong #app", prim1.length === 1, "co " + prim1.length + ": " + JSON.stringify(prim1));
  }
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'clozeSpeak'})");
    const prim = qa(w, "#app .btn-primary").map((b) => (b.textContent || "").trim());
    if (w.document.querySelector("#clozeHear")) {
      check("P3 luyen noi cloze: chi 1 nut chinh trong #app", prim.length === 1, "co " + prim.length + ": " + JSON.stringify(prim));
    } else check("P3 luyen noi cloze mo duoc man luyen (co nut Nghe mau)", false, "khong thay #clozeHear");
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
