/* AUDIT2 — LOI (tieu chi: DE DUNG — duong nac nhin thay duoc).
   Nhanh xep chặng 2/3 cua zhSessionTarget di theo tung chang (zhStageSeq: het bo tu
   thi sang ngu phap/doc/nghe/noi/nhap vai/viet cua DUNG chang do roi moi sang chang ke).
   Nhanh xep chặng 4 (placed>=4) chi quet BO TU cua chang>=4, khong bao gio tra ve
   phan he chặng 4: hoc xong bo tu chặng 4 ma phan he chặng 4 chua xong, nut "Hoc tiep"
   nhay sang bo tu chặng 5; hoc xong het bo tu 4-6 ma phan he chặng 4 van chua xong,
   "Hoc tiep" quay ve Pinyin chặng 1. Test phai FAIL tren code hien tai; hanh vi dung:
   placed=4 cung phai di theo zhStageSeq(4) nhu nhanh 2/3.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_stage4_path.js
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
  w.eval("state.track='zh'; state.zhEntryPlaced={stage:4,score:10,total:10,at:Date.now()}; zhStageSets(4).forEach(function(d){ state.zhPos[d.key]=999; }); saveState();");
  const t1 = w.eval("zhSessionTarget()");
  check("B4a LOI: xep chặng 4, xong bo tu chặng 4, phan he chặng 4 chua xong -> 'Hoc tiep' phai la phan he chặng 4", t1 && t1.lesson && t1.lesson.type === "zhGram" && t1.lesson.idx === 12, JSON.stringify(t1));
  const { w: w2 } = loadWindow();
  w2.eval("state.track='zh'; state.zhEntryPlaced={stage:4,score:10,total:10,at:Date.now()}; zhSets().forEach(function(d){ if(d.stage>=4) state.zhPos[d.key]=999; }); saveState();");
  const t2 = w2.eval("zhSessionTarget()");
  check("B4b LOI: xep chặng 4, xong het bo tu 4-6, phan he chặng 4 chua xong -> 'Hoc tiep' KHONG duoc quay ve Pinyin chặng 1", !(t2 && t2.lesson && t2.lesson.type === "zhPh"), JSON.stringify(t2));
  finish();
}
main();
