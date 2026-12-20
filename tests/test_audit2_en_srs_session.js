/* AUDIT2 EN — phien on khong noi vao SRS: tra loi dung o phien on khong tinh
   vao chuoi tot nghiep 2 lan cach quang.
   [NHO LAU] Duolingo hoc duoc: on dung ngay, cam giac tien bo lien tuc.
   Vuot Duolingo: tot nghiep dua tren dap an dung that o lan on cach quang,
   kem dap an dung + giai thich, khong chi dem ngay chuoi.
   Ky vong: 1 cau sai den han, tra loi DUNG trong phien on (weakSession hoac
   reviewSession) thi streak cua muc do phai tang (1/2) hoac it nhat lich on
   phai doi. Hien tai: ca hai phien deu khong goi hardJudge / khong sua
   state.hard — tra loi dung xong muc van y nguyen, chi co nut "Da on xong"
   o tab danh sach moi doi duoc -> FAIL (diem can noi, khong phai hanh vi
   hien thi sai).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_srs_session.js */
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
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
function seedHard(w) {
  w.eval("state.hard['quiz:test:0'] = {kind:'quiz', lesson:'test', qi:0, q:'Cau on mau?', options:['Dap an dung','Dap an sai'], a:0, why:'Vi dap an dung la A.', streak:0, level:0, fails:1, due: todayStr()}; saveState();");
}
async function main() {
  {
    const { w } = loadWindow();
    seedHard(w);
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'weakSession'})");
    const hasQ = (txt(w, "#app") || "").includes("Cau on mau?");
    check("S0 buoi on diem yeu lay duoc cau sai den han", hasQ, txt(w, "#app"));
    if (hasQ) {
      qa(w, "[data-wi]")[0].click();
      const nx = w.document.querySelector("#wsNext"); if (nx) nx.click();
      const h = JSON.parse(w.eval("JSON.stringify(state.hard['quiz:test:0'])"));
      check("S1 tra loi DUNG o buoi on diem yeu: streak phai tang len 1", h.streak === 1, "streak=" + h.streak + " due=" + h.due + " done=" + h.done);
    }
  }
  {
    const { w } = loadWindow();
    seedHard(w);
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'reviewSession'})");
    const hasQ = (txt(w, "#app") || "").includes("Cau on mau?");
    check("S2 phien on tron lay duoc cau sai den han", hasQ, (txt(w, "#app") || "").slice(0, 200));
    if (hasQ) {
      const a = w.eval("curLesson.qs[0].a");
      w.document.querySelector('#quizBox .q-opt[data-i="' + a + '"]').click(); /* v169 (a): bam theo data-i goc */
      const nx = w.document.querySelector("#quizNext"); if (nx) nx.click();
      const h = JSON.parse(w.eval("JSON.stringify(state.hard['quiz:test:0'])"));
      check("S3 tra loi DUNG o phien on tron: streak phai tang len 1", h.streak === 1, "streak=" + h.streak + " due=" + h.due + " done=" + h.done);
    }
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
