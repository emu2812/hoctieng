/* AUDIT2 — LOI (tieu chi: CHINH XAC — nhan HSK dung ban do chuong trinh).
   Banner ZH_STAGES hien tren ban do/trang chu: chặng 1 ghi "2 bài ngữ âm + 13 chủ đề"
   nhung thuc te mach Pinyin co 4 buoc (tones/finals/initials/rules) va chặng 1 chi co
   1 bo starter (zhStageSets(1) rong vi starter la truong hop rieng); chặng 2 ghi
   "Trọng âm, ngữ điệu" nhung khong co phan he nao cua track Trung day trong am/ngu
   dieu (tieng Trung day thanh dieu, khong day trong am tu/cau kieu tieng Anh) — noi
   dung chặng 2 thuc te la ngu phap 了/过/着/比较 + bo tu doi song. Test phai FAIL tren
   code hien tai; hanh vi dung: mo ta banner phai khop dung so buoc/noi dung that.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_stage_labels.js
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
  check("B5a bang chung: mach Pinyin co 7 buoc, khong phai 2 (SUA v172 F5: +buoc luyen bien dieu sandhi; SUA v180: tach sandhi thanh 3 bai rieng)", w.eval("ZH_PH_STEPS.length") === 7);
  check("B5b bang chung: khong phan he Trung nao co tieu de 'trong am'/'ngu dieu'", w.eval("[].concat(ZH_GRAMMAR,ZH_READING,ZH_LISTENING,ZH_SPEAK,ZH_ROLE,ZH_WRITE).filter(function(x){return /trọng âm|ngữ điệu/i.test(x.title);}).length") === 0);
  const d1 = w.eval("ZH_STAGES[0].desc"), d2 = w.eval("ZH_STAGES[1].title + ' ' + ZH_STAGES[1].desc");
  check("B5c LOI: mo ta chặng 1 KHONG duoc ghi '2 bài ngữ âm'", d1.indexOf("2 bài ngữ âm") < 0, d1);
  check("B5d LOI: mo ta chặng 1 KHONG duoc ghi '13 chủ đề' khi chặng 1 chi co 1 bo starter", d1.indexOf("13 chủ đề") < 0, d1);
  check("B5e LOI: mo ta chặng 2 KHONG duoc ghi 'Trọng âm, ngữ điệu' (khong co noi dung tuong ung)", !/Trọng âm/i.test(d2), d2);
  finish();
}
main();
