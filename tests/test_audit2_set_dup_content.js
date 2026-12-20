/* AUDIT2 — NHÓM ƯU TIÊN 1 "Nội dung thừa và lặp": cùng một ý xuất hiện
   2 lần trên cùng một màn (tab Của tôi).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_dup_content.js
   Bằng chứng (index.html, tab Của tôi — viewMine):
   (a) Câu "Mỗi kỹ năng có 5 chấm — mỗi chấm là 20% số bài đã xong của
       kỹ năng đó" xuất hiện 2 lần trên cùng tab:
       - gd23MasteryHTML() (mục Tiến trình, #skillMastery): "...Đây là mức
         theo tiến trình, không phải điểm thi."
       - notesHTML() (mục Ghi chú, #mineGrpNotes): "...% từng kỹ năng là
         % bài đã xong, không phải điểm thi."
   (b) Câu "đủ 5 nấc là thuộc hẳn" xuất hiện 2 lần trên cùng tab:
       - RB_GLOSSARY "Nấc nhớ" (Bảng chú giải trong mục Tiến trình):
         "Mỗi thẻ từ có 5 nấc nhớ, đúng thì lên nấc, đủ 5 nấc là thuộc hẳn."
       - notesHTML() (Ghi chú): "Thẻ từ có 5 nấc nhớ: ôn đúng thì lên nấc,
         hẹn lần sau xa dần theo bảng; đủ 5 nấc là thuộc hẳn."
   Hành vi đúng (luật một thông tin một lần trên một màn): mỗi ý chỉ còn
   1 bản trên tab — giữ bản trong luồng đọc chính (mục Tiến trình), xóa
   bản lặp ở vị trí phụ (hoặc gộp thành 1 bản đủ ý nếu mỗi bản có ý riêng).
   Test này phải FAIL trên code hiện tại (mỗi câu đếm được 2 lần). */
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
function count(txt, sub) { return txt.split(sub).length - 1; }
const w = loadWindow();
w.eval("go('mine')");
const appTxt = (w.document.querySelector("#app") || {}).textContent.replace(/\s+/g, " ").trim();
check("CO-muc: tab Của tôi có Tiến trình (#skillMastery); Ghi chú/Cách tính điểm nay ở tab Hướng dẫn (#guideScore)",
  !!w.document.querySelector("#skillMastery") && (function () { w.eval("go('guide')"); return !!w.document.querySelector("#guideScore"); })());
w.eval("go('mine')");
const cDots = count(appTxt, "mỗi chấm là 20%");
console.log("DEM 'mỗi chấm là 20%' trong tab Của tôi: " + cDots);
check("MOTLAN-5cham: câu 5 chấm 20% chỉ xuất hiện tối đa 1 lần trên tab Của tôi", cDots <= 1, "đếm=" + cDots);
const cBox = count(appTxt, "đủ 5 nấc là thuộc hẳn");
console.log("DEM 'đủ 5 nấc là thuộc hẳn' trong tab Của tôi: " + cBox);
check("MOTLAN-5nac: câu đủ 5 nấc là thuộc hẳn chỉ xuất hiện tối đa 1 lần trên tab Của tôi", cBox <= 1, "đếm=" + cBox);
console.log("\nTỔNG DUP-CONTENT: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
