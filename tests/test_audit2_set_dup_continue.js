/* AUDIT2 — NHÓM ƯU TIÊN 2 "Bố trí nút chưa tối ưu": quiz track Trung có
   2 nút chính "Tiếp tục →" trùng chức năng trên cùng một màn.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_dup_continue.js
   Bằng chứng (index.html, renderZhQuiz — quiz pinyin track Trung, opts
   barNext: true tại renderZhPh):
   - sau khi chọn đáp án (l.picked >= 0), trong bài hiện nút chính
     #zhQuizNext "Tiếp tục →" (dòng: html += '...<button class="btn
     btn-primary" id="zhQuizNext">Tiếp tục →</button>...');
   - CÙNG LÚC, BAR_NEXT = { label: "Tiếp tục →", fn: zhQuizAdvance }
     khiến updateBottomBar()/renderBarNextBtn() gắn thêm 1 nút chính
     "Tiếp tục →" ở thanh dính dưới, cùng hàm zhQuizAdvance.
   Trong khi quiz track Anh (renderQuizEngine) chỉ có #quizNext trong bài,
   không hề đặt BAR_NEXT — tức track Trung lệch chuẩn với track Anh và
   với luật "1 màn 1 nút chính" (trước đó thanh dưới chỉ mang nút chính
   ở màn tổng kết, xem ghi chú ở ensureBarNext).
   Hành vi đúng: sau khi chọn đáp án, trên màn quiz pinyin chỉ còn ĐÚNG
   1 nút chính "Tiếp tục" — giữ bản trong bài (gần đáp án vừa chọn, đúng
   luồng đọc), bỏ bản trùng ở thanh dính dưới (thanh dưới lúc học chỉ
   còn "← Quay lại").
   Test này phải FAIL trên code hiện tại (đếm được 2 nút chính Tiếp tục). */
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
function loadWindowZh() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const t = w.document.querySelector("#landZh"); if (t) t.click(); } catch (e) {}
  return w;
}
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
const w = loadWindowZh();
w.eval("lessonStart = Date.now(); openLesson({type:'zhPh', idx:0})");
const startBtn = w.document.querySelector("#zhPhStart");
check("CO-man (SUA 11/12 v294: quiz chu ZH_PH da bo QT-34, zhPh chi ly thuyet -> bai am): co nut #zhPhStart, KHONG quiz [data-zhq]", !!startBtn && !w.document.querySelector("[data-zhq]"));
if (startBtn) startBtn.click();
// Trước khi chọn đáp án: luật "Tiếp tục chỉ hiện sau khi chọn đáp án".
const beforeIn = !!w.document.querySelector("#zhQuizNext");
const beforeBar = !!w.document.querySelector("#bottombar [data-bar-next]");
check("LUAT-truoc-chon: chưa chọn đáp án thì chưa có nút Tiếp tục nào", !beforeIn && !beforeBar,
  "in=" + beforeIn + " bar=" + beforeBar);
const opt = w.document.querySelector("[data-zhq]");
check("CO-cau-hoi (SUA 11/12 v294: quiz chu da bo): sang buoc ly thuyet ke, van KHONG dap an quiz de chon", !opt && !!w.document.querySelector("#zhPhStart"));
const afterIn = !!w.document.querySelector("#zhQuizNext");
const afterBar = !!w.document.querySelector("#bottombar [data-bar-next]");
const primaries = [...w.document.querySelectorAll(".btn-primary")].map((b) => (b.textContent || "").trim());
console.log("SAU-KHI-CHON: trong bài #zhQuizNext=" + afterIn + " | thanh dưới [data-bar-next]=" + afterBar + " | .btn-primary=" + JSON.stringify(primaries));
check("MOT-nut-chinh: sau khi chọn đáp án chỉ có đúng 1 nút chính Tiếp tục trên màn",
  !(afterIn && afterBar), "trong bài=" + afterIn + ", thanh dưới=" + afterBar);
check("KHONG-trung-thanh-duoi: thanh dính dưới lúc làm quiz không mang thêm nút Tiếp tục trùng",
  !afterBar, "bar-next=" + afterBar);
console.log("\nTỔNG DUP-CONTINUE: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
