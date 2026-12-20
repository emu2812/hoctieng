/* AUDIT2 — LOI (tieu chi: NHO LAU).
   SRS Trung tuyen bo "dung 2 lan lien tiep o cac lan on CACH QUANG moi tot nghiep"
   (lich 1-3-7-14-30) nhung viewReviewZh ve nut "Da nho roi" cho MOI muc chua xong o
   muc So loi sai, bat ke muc do co den han hay khong. Sau lan bam 1 (due doi sang
   +3 ngay), muc van hien o So voi nut bam tiep, bam lan 2 CUNG NGAY la tot nghiep.
   Test phai FAIL tren code hien tai; hanh vi dung: muc chua den han khong co nut
   "Da nho roi" (hoac bam khong tang streak) cho toi dung ngay den han.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_srs_same_day.js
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
  w.eval("state.track='zh'; state.zhHard={'starter:0':{kind:'card',han:'\u4f60',pinyin:'n\u01d0',vi:'b\u1ea1n',setKey:'starter',idx:0,fails:0,streak:0,level:0,due:''}}; saveState(); go('review')");
  const btns = qa(w, "[data-zhhard-done]").filter((b) => b.dataset.zhhardDone === "starter:0");
  /* SUA 28/10: hanh vi dung (B2c/B2d) da co san — muc den han chi 1 nut 'Da nho roi' (o muc Den han, khong lap o So). */
  check("B2a (da sua theo B2c): muc den han chi co 1 nut 'Da nho roi' (o muc Den han hom nay)", btns.length === 1, "count=" + btns.length);
  btns[0].click();
  /* SUA 28/10 (L2): "Da nho roi" chi doi ngay on, KHONG tinh streak/on dung. */
  check("B2b bang chung (honest): sau bam 1, streak giu nguyen, due doi sang tuong lai", w.eval("state.zhHard['starter:0'].streak") === 0 && !!w.eval("state.zhHard['starter:0'].due"), "streak=" + w.eval("state.zhHard['starter:0'].streak") + " due=" + w.eval("state.zhHard['starter:0'].due"));
  const btns2 = qa(w, "[data-zhhard-done]").filter((b) => b.dataset.zhhardDone === "starter:0");
  check("B2c LOI: muc CHUA den han (due tuong lai) KHONG duoc co nut 'Da nho roi' de bam tiep cung ngay", btns2.length === 0, "van co " + btns2.length + " nut sau bam 1");
  if (btns2.length) btns2[0].click();
  check("B2d LOI: khong the tot nghiep bang 2 lan bam CUNG NGAY", w.eval("state.zhHard['starter:0'].done") !== true, "done=" + w.eval("state.zhHard['starter:0'].done") + " streak=" + w.eval("state.zhHard['starter:0'].streak"));
  finish();
}
main();
