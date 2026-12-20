/* AUDIT2 EN — nut phan hoi quiz phai la "Tiep tuc ->" va CHI hien sau khi chon.
   [Goc-2 + DE DUNG] Duolingo hoc duoc: sau moi cau co 1 nut Continue lon, ro rang.
   Vuot Duolingo: phan hoi kem dap an dung + giai thich + vao So loi sai, khong chi dung/sai.
   Ky vong: (a) trong the, nut sau khi tra loi phai ghi dung "Tiep tuc ->";
   (b) thanh duoi cung phai co nut "Tiep tuc ->" (giong track Trung, test_why_show V4)
   sau khi chon, va khong co truoc khi chon. Hien tai EN dung "Cau tiep theo"
   va khong co nut thanh duoi -> test FAIL.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_quiznext.js */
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
function barNext(w) { return qa(w, "#bottombar [data-bar-next]").find((b) => (b.textContent || "").includes("Tiếp tục")); }
async function main() {
  console.log("\n== EN quizEngine (ngu phap kho cu) ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillGramOld', idx:0, quiz:true, qi:0, streak:0, answered:false, wrongs:0, revealed:false, hint:''})");
    const qn0 = w.document.querySelector("#quizNext");
    check("Q1 truoc khi chon: #quizNext an (display:none) — tinh hien thi, khong chi DOM", !!qn0 && qn0.style.display === "none", qn0 ? qn0.style.display : "khong co #quizNext");
    check("Q2 truoc khi chon: thanh duoi CHUA co nut Tiep tuc", !barNext(w));
    const a = w.eval("__TEST_CONTENT.grammar[0].quiz[0].a");
    w.document.querySelector('#quizBox .q-opt[data-i="' + a + '"]').click(); /* v169 (a): bam theo data-i goc, vi vi tri hien thi nay da xao tron */
    const why = w.document.querySelector("#quizWhy");
    check("Q3 sau khi chon dung: .why co class show (phan hoi hien that)", !!why && why.classList.contains("show"), why ? why.textContent.slice(0, 120) : "khong co why");
    const qn = w.document.querySelector("#quizNext");
    check("Q4 sau khi chon: #quizNext HIEN (display != none)", !!qn && qn.style.display !== "none", qn ? qn.style.display : "khong co");
    check("Q5 sau khi chon: nut trong the phai ghi dung 'Tiếp tục →'", !!qn && (qn.textContent || "").trim() === "Tiếp tục →", qn ? JSON.stringify(qn.textContent) : "khong co");
    check("Q6 sau khi chon: thanh duoi KHONG co nut 'Tiếp tục →' (SUA 02/11 D1: chi 1 nut trong the, het trung lap)", !barNext(w), "bottombar=" + (txt(w, "#bottombar") || ""));
    check("Q7 khong con chu 'Đã hiểu' tren man quiz EN", !(txt(w, "#app") || "").includes("Đã hiểu"));
  }
  console.log("\n== EN the tu — nut sau khi chon dap an ==");
  {
    const { w } = loadWindow();
    w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
    const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
    const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
    w.document.querySelector("#vocabHeardNext").click();
    qa(w, "[data-vkchoice]").find((b) => b.textContent === vi).click();
    const nx = w.document.querySelector("#vocabChoiceNext");
    check("V1 chon dung: co nut chuyen buoc", !!nx, txt(w, "#vocabMulti"));
    check("V2 nut chuyen buoc sau khi chon phai ghi dung 'Tiếp tục →' (v120: moi man dung 1 nut chinh chung)", !!nx && (nx.textContent || "").trim() === "Tiếp tục →", nx ? JSON.stringify(nx.textContent) : "khong co");
  }
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
