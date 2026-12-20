/* AUDIT2 — DIEM TOI UU, khong phai loi vo (tieu chi: NHO LAU).
   Thuoc do "nhu Duolingo phien ban CAO CAP": hoc tu Duolingo cam giac on lai lien tuc
   (muc da hoc quay lai dung ngay); vuot Duolingo o cho on theo dung lich gian cach
   1-3-7-14-30 va noi dung HSK that thay vi chi choi qua man. Hien tai: the tu hoc xong
   tron 5 buoc (ke ca qua cua ghi am) hoac tram ngu phap lam dung het deu KHONG vao
   bat cu lich on nao — chi the kho/the sai moi vao zhHard. Hoc xong la xong han, khong
   co lan on dinh ky nao de giu. Test nay phai FAIL tren code hien tai (hanh vi mong
   muon: the/bai da xong phai duoc hen on lai, khong chi muc kho); day la de xuat
   toi uu, khong phai loi lam sai dap an.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_finished_no_review.js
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
  w.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhVocab', setKey:'starter', idx:-1}); ZH_PRON['starter:0'] = {score: null, gradedLanguage: null}; curLesson.vk.step=4; curLesson.vk.pronRecorded=true; curLesson.vk.pronDone=true; render();");
  /* SUA 28/10 (L4): may chu cu + ban ghi -> KHONG mo cua qua, khong co nut Xong the,
     khong tao muc hen on lai tu duong ghi am. */
  check("B6a bang chung (may chu cu, dot honest): KHONG mo #zhMultiFinish", !w.document.querySelector("#zhMultiFinish"));
  check("B6b may chu cu: khong tao muc hen on lai, khong sang the", w.eval("zhDueHard().length") === 0 && Object.keys(w.eval("state.zhHard")).length === 0 && (w.eval("state.zhPos['starter']||0") === 0), "pos=" + w.eval("state.zhPos['starter']||0") + " zhHard=" + JSON.stringify(Object.keys(w.eval("state.zhHard"))) + " due=" + w.eval("zhDueHard().length"));
  const { w: w2 } = loadWindow();
  w2.eval("state.track='zh'; lessonStart=Date.now(); openLesson({type:'zhGram', idx:0, quiz:true, qi:0, score:0, picked:-1, finished:false, wrong:[]})");
  for (let i = 0; i < 10; i++) {
    const b = qa(w2, "[data-zhq]"); if (!b.length) break;
    const qs = w2.eval("ZH_GRAMMAR[0].quiz"), qi = w2.eval("curLesson.qi");
    if (qi >= qs.length) break;
    b[qs[qi].a].click();
    const nx = w2.document.querySelector("#zhQuizNext"); if (nx) nx.click(); else break;
  }
  check("B6c TOI UU: tram ngu phap lam dung het cung nen duoc hen on lai, khong chi ghi zhDone", Object.keys(w2.eval("state.zhHard")).length > 0, "zhDone gram=" + w2.eval("!!state.zhDone['zhGram:le']") + " zhHard=" + JSON.stringify(Object.keys(w2.eval("state.zhHard"))));
  finish();
}
main();
