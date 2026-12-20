/* AUDIT2 — LỖI THẬT §4 "dọn kho khi tải web: 1 clip tốt nhất mỗi khóa,
   TỐI ĐA 12 clip tổng" — phần "tối đa 12" chưa được thực thi.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_set_mirror_prune.js
   Bằng chứng: index.html function mrPruneLibBest() chỉ xóa clip không đạt
   (>=80%, tự lưu) và clip thừa cùng khóa, nhưng KHÔNG có bước nào giới
   hạn tổng số còn lại <= 12. mrVidAddFull() thì có chặn 12 khi THÊM mới,
   nhưng kho cũ (thời còn lưu tay / chưa có chặn) có thể đã > 12 khóa khác
   nhau — đúng trường hợp hàm dọn kho khi tải web sinh ra để dọn — thì
   sau mrPruneLibBest() vẫn còn nguyên > 12 clip, và mrRenderLib() hiện
   hết số đó trong mục "Video mẫu đúng của bạn".
   Hành vi đúng: sau khi dọn kho lúc tải web, tổng số clip <= 12 (giữ
   1 clip tốt nhất mỗi khóa, rồi nếu vẫn thừa thì chỉ giữ tối đa 12).
   Test gieo 15 khóa khác nhau, mỗi khóa 1 clip đạt 95 điểm (đều "đúng"),
   gọi mrPruneLibBest() rồi đếm bằng mrVidAll(): phải FAIL vì còn 15. */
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
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
async function main() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.indexedDB = makeFakeIDB();
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  const res = await w.eval(`(async function () {
    var db = await mrDb();
    var adds = [];
    for (var i = 0; i < 15; i++) {
      (function (k) {
        adds.push(new Promise(function (res2, rej) {
          var tx = db.transaction("videos", "readwrite");
          var req = tx.objectStore("videos").add({ key: "k" + k, sym: "k" + k, ts: 1700000000000 + k * 1000, blob: null, shot: "", kind: "moment", score: 95, auto: true });
          req.onsuccess = function () { res2(req.result); };
          req.onerror = function () { rej(req.error); };
        }));
      })(i);
    }
    await Promise.all(adds);
    var before = (await mrVidAll()).length;
    await mrPruneLibBest();
    var afterList = await mrVidAll();
    var keys = {};
    afterList.forEach(function (v) { keys[mrVidKeyOf(v)] = 1; });
    return { before: before, after: afterList.length, distinctKeys: Object.keys(keys).length };
  })()`);
  console.log("PRUNE legacy 15 keys: before=" + res.before + " after=" + res.after + " distinctKeys=" + res.distinctKeys);
  check("DONKHO-1khoa: sau dọn vẫn 1 clip mỗi khóa", res.distinctKeys === res.after, JSON.stringify(res));
  check("DONKHO-12cap: sau dọn tổng số clip <= 12", res.after <= 12, JSON.stringify(res));
  console.log("\nTỔNG PRUNE: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
