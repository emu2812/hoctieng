/* AUDIT2 — DIEM TOI UU (tieu chi: DE DUNG — cam giac tien bo lien tuc).
   Thuoc do "nhu Duolingo phien ban CAO CAP": hoc tu Duolingo phan hoi thuong ngay sau
   moi bai (diem, chuoi, buoc ke tiep nhin thay); vuot Duolingo o cho thuong theo dung
   lo trinh HSK va XP that cua web thay vi tim/tien ao. Hien tai: man tong ket bai Trung
   co confetti + loi chuc 2812 nhung KHONG ghi XP vua nhan (+10 XP tu zhAwardOnce) va
   khong ghi buoc ke tiep theo lo trinh — nguoi hoc khong thay tien bo bang so ngay tai
   cho (chi thay "+10 XP" o the "Hoc tiep" tren trang chu, cho BAI KE, khong phai bai
   vua xong). Test phai FAIL tren code hien tai; day la de xuat toi uu.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_finish_reward.js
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
  w.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhGram', idx:0, quiz:true, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
  for (let i = 0; i < 10; i++) {
    const b = qa(w, "[data-zhq]"); if (!b.length) break;
    const qs = w.eval("ZH_GRAMMAR[0].quiz"), qi = w.eval("curLesson.qi");
    if (qi >= qs.length) break;
    b[qs[qi].a].click();
    const nx = w.document.querySelector("#zhQuizNext"); if (nx) nx.click(); else break;
  }
  const t = txt(w, "#app");
  check("B8a bang chung: tong ket co loi chuc 2812 + confetti (da co, giu lai)", t.includes("chúc mừng") || t.includes("làm tốt lắm"), t.slice(0, 160));
  check("B8b bang chung: XP thuc te da tang (zhAwardOnce chay)", w.eval("state.xp") >= 10, "xp=" + w.eval("state.xp"));
  check("B8c TOI UU: man tong ket phai ghi ro XP vua nhan (vd '+10 XP') ngay tai cho", t.includes("+10 XP") || t.includes("10 XP"), t.slice(0, 300));
  finish();
}
main();
