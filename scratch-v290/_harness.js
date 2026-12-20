/* v288 Đ1 — kiểm chứng S1-A3: tab Ôn tập TC/TP chỉ Nhập vai tới Thế giới cấp độ (nơi có thật),
   không còn chỉ tới "mục Nhập vai" ở Luyện tập (không tồn tại). Hồi quy EN/ZH giữ nguyên. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71 = fs.readFileSync(BASE + "/g71_common.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + g71 + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); } catch (e) {}
  return { dom, w };
}
var FAIL = 0;
function check(name, cond, got) {
  console.log((cond ? "PASS " : "FAIL ") + name + (cond ? "" : " — got: " + JSON.stringify(got)));
  if (!cond) FAIL++;
}
function goPractice(w, landId, track) {
  const d = w.document;
  const lb = d.querySelector(landId); if (lb) lb.click();
  /* PIN-B3 v304 S1: #land* da bo, onboarding 1 man chan tab khi chua xong — dat state truoc roi moi go(). */
  w.eval("state.track='" + track + "'; state.trackChosen=true; state.onboardingDone=true; try{saveState();}catch(e){} go('practice');");
  /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi kiem (khoi phuc hanh vi v299 cho moi test dung harness nay). */
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  return d;
}
function g3Of(d) { return d.querySelector('[data-g6="G3"]'); }
function childIdx(g3, el) { return Array.prototype.indexOf.call(g3.children, el); }
function lastReadIdx(g3) {
  let idx = -1;
  Array.prototype.forEach.call(g3.children, function (c, i) {
    const h = c.querySelector("h3");
    if (h && /^Đọc (Part|dạng)/.test(h.textContent.trim())) idx = i;
  });
  return idx;
}
