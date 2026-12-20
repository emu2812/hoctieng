/* AUDIT2 — ĐIỂM TỐI ƯU "DỄ HIỂU": thuật ngữ CEFR trong bảng quy đổi
   không có giải thích ngắn ngay chỗ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_cefr_gloss.js
   Bằng chứng: index.html notesBandTableHTML() render bảng với cột
   "CEFR (tham khảo)" và các giá trị C2 / C1–C2 (vùng biên) / B2 (đầu dải) /
   "cuối B1 - bắt đầu B2" — nhưng không có câu nào giải thích CEFR là gì
   (ví dụ "Khung tham chiếu chung châu Âu"), và Bảng chú giải
   (RB_GLOSSARY) cũng không có mục CEFR (chỉ có Nấc nhớ, Sổ lỗi sai,
   Chặng, Ôn giãn cách, IPA, Band).
   Hành vi đúng mong đợi (theo tiêu chí DỄ HIỂU: thuật ngữ khó có giải
   thích ngắn ngay chỗ, ví dụ trước quy tắc sau): ngay dưới/cạnh bảng
   quy đổi phải có 1 dòng ngắn kiểu "CEFR là khung trình độ chung châu
   Âu (A1 thấp nhất tới C2 cao nhất)" để người mới đọc bảng là hiểu.
   v113: bảng quy đổi + dòng giải thích đã dời về tab Hướng dẫn →
   "Cách tính điểm" (#guideScore, hàm notesScoreHTML89) — test này
   assert ở nhà mới đó, không phải ở Ghi chú cũ nữa. */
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
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
  function mkStore(st) { return { getAll() { const r = mkReq(); r._ok(st.records.slice()); return r; }, add(v) { const r = mkReq(); const c = Object.assign({}, v); if (st.autoIncrement && c[st.keyPath] == null) c[st.keyPath] = st.nextId++; st.records.push(c); r._ok(c[st.keyPath]); return r; }, delete(id) { const r = mkReq(); st.records = st.records.filter((x) => x[st.keyPath] !== id); r._ok(undefined); return r; }, clear() { const r = mkReq(); st.records = []; r._ok(undefined); return r; }, openCursor() { const r = mkReq(); let i = 0; const fire = () => { if (i < st.records.length) { const cur = { value: st.records[i], continue: () => { i++; setTimeout(fire, 0); } }; r.result = cur; if (r.onsuccess) r.onsuccess({ target: r }); } else { r.result = null; if (r.onsuccess) r.onsuccess({ target: r }); } }; setTimeout(fire, 0); return r; } }; }
  function mkDB(rec) { return { objectStoreNames: { contains: (n) => !!rec.stores[n] }, createObjectStore(n, opts) { const st = { name: n, keyPath: opts && opts.keyPath, autoIncrement: !!(opts && opts.autoIncrement), records: [], nextId: 1 }; rec.stores[n] = st; return st; }, transaction() { return { objectStore: (n) => mkStore(rec.stores[n]) }; }, close() {} }; }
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
  /* SUA v304 S1: #landGuest/#landEn da bo — vao bang state truc tiep. */
  w.eval("state.trackChosen = true; state.track = 'en'; state.onboardingDone = true; saveState();");
  return w;
}
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
const w = loadWindow();
w.eval("go('guide')");
const guideTxt = (w.document.querySelector("#app") || {}).textContent.replace(/\s+/g, " ").trim();
const scoreEl = w.document.querySelector("#guideScore");
const scoreTxt = scoreEl ? scoreEl.textContent.replace(/\s+/g, " ").trim() : "";
check("CO-bang: tab Hướng dẫn → Cách tính điểm có bảng quy đổi với cột CEFR (v267 D-S11: 1 bang gop thay 2 bang rieng — tieu de 'Bang quy doi diem tho', cot Nghe ≥ / Doc ≥ / CEFR (tham khao))", scoreTxt.includes("CEFR") && scoreTxt.includes("Bảng quy đổi điểm thô") && scoreTxt.includes("Nghe ≥") && scoreTxt.includes("Đọc ≥") && scoreTxt.includes("CEFR (tham khảo)"),
  "guideScore co CEFR=" + scoreTxt.includes("CEFR") + ", co tieu de bang=" + scoreTxt.includes("Bảng quy đổi điểm thô") + ", co Nghe/Doc=" + (scoreTxt.includes("Nghe ≥") && scoreTxt.includes("Đọc ≥")));
check("GIAITHICH-CEFR: ngay dưới bảng quy đổi có dòng ngắn giải thích CEFR là khung trình độ chung (châu Âu, A1–C2)",
  scoreTxt.includes("CEFR") && scoreTxt.includes("khung trình độ"),
  "guideScore có CEFR=" + scoreTxt.includes("CEFR") + ", có giải thích=" + scoreTxt.includes("khung trình độ"));
console.log("\nTỔNG CEFR-GLOSS: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
