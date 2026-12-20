/* AUDIT2 EN — NHOM UU TIEN 2: 1 man 1 nut chinh (man phat am + tab On tap).
   [Goc-4 + DE DUNG] Duolingo hoc duoc: moi man 1 viec, 1 nut hanh dong chinh.
   Vuot Duolingo: nut chinh dan theo cong 80/80 + lo trinh am tuan tu, khong chi qua man.
   - Bai phat am, buoc 1 (Xem + tap): cung luc co 3 .btn-primary HIEN THAT:
     "Phat am" (tap am) + "Lam quiz shadowing" (quiz sau video) + "Buoc tiep theo"
     (sang buoc 2). Ba viec khac nhau tren cung mot man.
   - Tab On tap (co muc den han): cung luc co 2 .btn-primary: "Bat dau buoi on"
     + "Phat am" cua the den han. Nut chinh cua tab phai la buoi on; nut the
     phai la nut phu.
   Dem chi tinh nut hien that (khong display:none, khong trong details dong).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_btn_pron_primary.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
function isVis(el) {
  let n = el;
  while (n && n.nodeType === 1) {
    const st = n.getAttribute && n.getAttribute("style");
    if (st && /display\s*:\s*none/.test(st)) return false;
    if (n.tagName === "DETAILS" && !n.open) return false;
    n = n.parentNode;
  }
  return true;
}
function visPrimaries(w) { return [...w.document.querySelectorAll("#app .btn-primary")].filter(isVis).map((b) => (b.textContent || "").trim()); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
async function main() {
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'pron', step:{id:'pron1',title:'Phat am',type:'Phat am'}, sound:'m', sub:0})");
    const prim = visPrimaries(w);
    check("C1 bai phat am buoc 1: chi 1 nut chinh hien that trong #app", prim.length === 1, "co " + prim.length + ": " + JSON.stringify(prim));
  }
  {
    const { w } = loadWindow();
    w.eval("state.hard['quiz:test:0'] = {kind:'quiz', lesson:'test', qi:0, q:'Cau on mau?', options:['Dap an dung','Dap an sai'], a:0, why:'Vi sao.', streak:0, level:0, fails:1, due: todayStr()}; state.cards['s0:0'] = {box:1, due: todayStr()}; saveState(); go('review');");
    const prim = visPrimaries(w);
    check("C2 tab On tap co muc den han: chi 1 nut chinh hien that trong #app", prim.length === 1, "co " + prim.length + ": " + JSON.stringify(prim));
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
