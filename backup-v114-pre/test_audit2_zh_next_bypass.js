/* AUDIT2 — LOI (tieu chi: DE DUNG + NHO LAU).
   The tu Trung 5 buoc: nut "The tiep theo" (#zhNext) o hang nut the luon mo va
   tien pos+1 ma khong can lat the / go pinyin / chon dap an / ghi am — cua phat am
   (chi mo #zhMultiFinish khi co "Nghe lai ban ghi") bi vo hieu hoa. Ban Anh khong co
   nut tuong duong (chi Prev + Phat am, qua the bang cua phat am). Test nay phai FAIL
   tren code hien tai; hanh vi dung: o buoc 0, #zhNext khong duoc tien the (an/disable
   hoac chi mo sau khi xong 5 buoc), va the chua xong khong duoc ghi la da qua.
   v108c (07/11/2026): #zhNext DA GO HAN — trung lap voi "Xong the" (#zhMultiFinish)
   trong panel (cung goi zhFinishCard); duong tat qua the khong con ton tai. Test
   cap nhat theo hanh vi moi: o buoc 0 khong co nut nao qua the.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_next_bypass.js
   Khong sua file that. */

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
if (!inlines.length) { console.log("FAIL: khong tach duoc script inline"); process.exit(1); }
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction(names) { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
  return { open(name, version) { const r = mkReq(); setTimeout(() => { let rec = dbs[name]; const isNew = !rec; if (isNew) { rec = { version: version || 1, stores: {} }; dbs[name] = rec; } const db = mkDB(rec); r.result = db; if (isNew && r.onupgradeneeded) r.onupgradeneeded({ target: r }); if (r.onsuccess) r.onsuccess({ target: r }); }, 0); return r; } };
}
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
function finish() { console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL"); if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); } process.exit(0); }

function main() {
  const { w } = loadWindow();
  w.eval("state.track='zh'; lessonStart = Date.now(); openLesson({type:'zhVocab', setKey:'starter', idx:-1})");
  check("B1a bang chung: o buoc 0 chua co #zhMultiFinish (cua phat am chua mo)", !w.document.querySelector("#zhMultiFinish"));
  check("B1b v108c: o buoc 0 KHONG con #zhNext (nut trung lap voi 'Xong the' da go — khong con duong tat qua the)", !w.document.querySelector("#zhNext"));
  const pos0 = w.eval("state.zhPos['starter']||0");
  check("B1c LOI: o buoc 0 khong co nut nao qua the (khong #zhNext, khong #zhMultiFinish) — pos dung yen", !w.document.querySelector("#zhNext") && !w.document.querySelector("#zhMultiFinish") && (w.eval("state.zhPos['starter']||0") === pos0), "pos " + pos0);
  const pos1 = w.eval("state.zhPos['starter']||0");
  check("B1d LOI: the bo qua kieu nay KHONG duoc roi khoi luong on (khong vao zhHard, khong tinh xong)", Object.keys(w.eval("state.zhHard")).length === 0 && (w.eval("state.zhPos['starter']||0") === pos0), "pos=" + pos1 + " zhHard=" + JSON.stringify(Object.keys(w.eval("state.zhHard"))));
  finish();
}
main();
