/* AUDIT2 — DIEM TOI UU (tieu chi: CHINH XAC — dung cau truc HSKK da chot, khong mo nhan).
   The HSKK tuyen bo 3 cap rieng va mo ta de So cap 27 cau/20 phut (nhac lai 15 + tra
   loi 10 + hoi 2), nhung bai luyen thuc te chi co 10 cau nhac lai, khong co dong ho,
   khong co phan "nghe tra loi" va "tra loi cau hoi"; cap Trung/Cao chi co dong "format
   se bo sung", khong co bai luyen nao. The co ghi "hien web moi co bai luyen So cap"
   nen day KHONG phai loi bia — nhung nguoi hoc bam "Luyen HSKK So cap" se tuong duoc
   luyen du de 27 cau. Test phai FAIL tren code hien tai; mong muon: co bai luyen
   Trung/Cao hoac nut So cap ghi ro pham vi that (10 cau nhac lai, chua phai du de).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_hskk_label.js
   Khong sua file that. */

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
  check("B10a bang chung: bai luyen HSKK hien tai chi co 10 cau nhac lai", w.eval("ZH_HSKK_SENTENCES.length") === 10, "sentences=" + w.eval("ZH_HSKK_SENTENCES.length"));
  check("B10b bang chung: the HSKK tuyen bo de So cap 27 cau", w.eval("zhHskkHTML()").includes("27 câu"), "the ghi 27 cau nhung bai luyen chi 10 cau");
  check("B10c TOI UU: phai co bai luyen HSKK Trung cap (khong chi dong 'se bo sung')", w.eval("zhHskkHTML()").includes("HSKK Trung cấp (14 câu)") && w.eval("zhHskkHTML()").includes("zhHskkBtnInter"), "the HSKK hien tai chi co nut 'Luyện HSKK Sơ cấp', Trung/Cao chi co chu 'se bo sung'"); /* (v304 S1) the HSKK rut gon: nut doi ten 'Luyện HSKK Trung cấp' -> 'HSKK Trung cấp (14 câu)' (#zhHskkBtnInter) — bai luyen Trung cap co that, khong con dong 'se bo sung' */
  finish();
}
main();
