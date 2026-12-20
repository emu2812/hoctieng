/* AUDIT2 — LỖI THẬT §1 (đã dời theo v267 A11, pin theo hành vi mới):
   quy tắc SRS chi tiết + điều kiện tốt nghiệp từng rò ra ngoài Ghi chú tại
   thẻ "Vì sao học kiểu này nhớ lâu" ở trang chủ (#u7WhyCard). Sóng A A11 đã
   DỜI nguyên văn Why/FAQ sang Trợ giúp (#guideWhy, đóng sẵn), trang chủ
   không còn thẻ này. Pin: (1) trang chủ bạn mới KHÔNG còn #u7WhyCard;
   (2) Trợ giúp #guideWhy chứa đúng nội dung Why cũ + đóng sẵn;
   (3) đối chứng: bản chi tiết SRS + tốt nghiệp vẫn đủ trong #guideReview.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_notes_leak.js
   Không sửa file thật. */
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
w.eval("go('home')");
const whyEl = w.document.querySelector("#u7WhyCard");
console.log("WHYCARD: " + (whyEl ? "CON" : "khong con"));
check("CO-the (SUA v267 A11): trang chủ bạn mới KHÔNG còn #u7WhyCard (Why/FAQ đã dời sang Trợ giúp #guideWhy)", !whyEl);
// Đối chứng: nội dung Why cũ nằm nguyên văn ở Trợ giúp, đóng sẵn.
// SUA v304 S3: #guideWhy gop vao #guideHow (Tro giup chi con 5 muc) — pin o nha moi #guideHow.
w.eval("go('guide')");
const guideWhyEl = w.document.querySelector("#guideHow");
const guideWhyTxt = guideWhyEl ? guideWhyEl.textContent.replace(/\s+/g, " ").trim() : "";
console.log("GUIDEWHY: " + guideWhyTxt.slice(0, 260));
check("DOI-v267-A11: Trợ giúp #guideHow chứa đúng nội dung Why cũ + đóng sẵn (SUA 13/12 v300 N11: 'Lịch ôn: 1-3-7-14-30' viet gon thanh 'lịch ôn giãn cách'; SUA v304 S3: #guideWhy gop vao #guideHow)",
  !!guideWhyEl && guideWhyEl.open === false &&
  guideWhyTxt.includes("Vì sao học kiểu này nhớ lâu") &&
  guideWhyTxt.includes("Ôn đúng lúc sắp quên") && guideWhyTxt.includes("lịch ôn giãn cách") &&
  guideWhyTxt.includes("Học theo dạng bài") && guideWhyTxt.includes("Chẩn đoán trước khi học") &&
  guideWhyTxt.includes("Mỗi ngày học bao lâu?") && guideWhyTxt.includes("Làm sai có sao không?"),
  "open=" + (guideWhyEl && guideWhyEl.open));
// Đối chứng: bản chi tiết ĐÚNG là phải nằm trong Hướng dẫn (v113: Ghi chú đã dời sang tab Hướng dẫn → Ôn tập & Sổ lỗi sai).
const notesEl = w.document.querySelector("#guideReview");
const notesTxt = notesEl ? notesEl.textContent.replace(/\s+/g, " ").trim() : "";
check("DOICHUNG v113: Hướng dẫn → Ôn tập vẫn giữ đủ lịch SRS + tốt nghiệp (SUA 13/12 v300 N11: 'Lịch ôn: 1-3-7-14-30' viet gon thanh 'lịch ôn giãn cách')",
  notesTxt.includes("lịch ôn giãn cách") && notesTxt.includes("2 lần liên tiếp"));
console.log("\nTỔNG NOTES-LEAK: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
