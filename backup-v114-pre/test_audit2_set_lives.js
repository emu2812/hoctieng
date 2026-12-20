/* AUDIT2 — LỖI THẬT §5 "Không tim/mạng sống" (cả 2 track, chung 1 đường code).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_lives.js
   Bằng chứng: index.html — game "Quiz leo thang" (renderArcadeLesson):
     - khởi tạo: l.lives = 3 (nhánh gameId === "quiz");
     - hiển thị: 'Mạng còn: ' + "❤️".repeat(l.lives);
     - sai: l.lives--, thông báo "Mất 1 mạng." / "Hết mạng.";
     - kết thúc sớm: if (l.qi >= l.qs.length || l.lives <= 0) finish(...).
   Hành vi đúng mong đợi: game quiz không có khái niệm mạng/tim; sai thì
   vào Sổ lỗi sai và vẫn được làm hết các câu còn lại, không bị cắt ván.
   Test này phải FAIL trên code hiện tại (màn quiz đầu tiên đã hiện tim).
   SUA dot game 03/11: game platformer da XOA sach theo lenh Bui, moc cat
   nhanh quiz doi sang comment ngay sau ham arcade (khong con nhanh platform). */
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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const t = w.document.querySelector("#landEn"); if (t) t.click(); } catch (e) {}
  return w;
}
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
const w = loadWindow();
w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'game', gameId:'quiz'})");
const appTxt = (w.document.querySelector("#app") || {}).textContent || "";
const lives = w.eval("curLesson && curLesson.lives");
console.log("RENDERED quiz header: " + appTxt.slice(0, 200));
check("KHONG-tim: màn quiz không hiện tim ❤️", !appTxt.includes("❤️"), appTxt.slice(0, 200));
check("KHONG-mang: màn quiz không có chữ 'Mạng còn'", !appTxt.includes("Mạng còn"), appTxt.slice(0, 200));
check("KHONG-lives: curLesson không có trường lives = 3", lives == null, "lives=" + lives);
const quizBranch = htmlSrc.slice(htmlSrc.indexOf('\n  if (l.gameId === "quiz") {'), htmlSrc.indexOf('\n/* 4. Go cau'));
check("KHONG-mat-mang: không có chuỗi 'Mất 1 mạng'/'Hết mạng'/tim/'Mạng còn' trong NHÁNH QUIZ",
  !quizBranch.includes("Mất 1 mạng") && !quizBranch.includes("Hết mạng.") && !quizBranch.includes("❤️") && !quizBranch.includes("Mạng còn"));
console.log("\nTỔNG LIVES: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
