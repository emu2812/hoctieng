/* AUDIT2 EN — tot nghiep SRS chi bang 2 lan bam "Da on xong", khong can tra loi.
   [NHO LAU + CHINH XAC] Duolingo hoc duoc: on dung ngay, tien bo lien tuc.
   Vuot Duolingo: tot nghiep phai dua tren dap an dung that o lan on cach quang
   (kieu phat am 80/80 khong cho tu danh dau), khong phai tu bao "da nho".
   Ky vong: nut "Da on xong" o tab On tap KHONG duoc tu no tang streak/tot nghiep
   mot muc cau sai neu nguoi hoc chua tra loi dung cau do o lan on cach quang.
   Hien tai: hardJudge(key,true) duoc goi truc tiep tu nut; bam 2 lan (lan 2 sau
   khi dua due ve hom nay) -> done=true, khong co cau hoi nao duoc tra loi -> FAIL.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_srs_selfmark.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
async function main() {
  const { w } = loadWindow();
  w.eval("state.hard['quiz:test:0'] = {kind:'quiz', lesson:'test', qi:0, q:'Cau on mau?', options:['Dap an dung','Dap an sai'], a:0, why:'Vi dap an dung la A.', streak:0, level:0, fails:1, due: todayStr()}; saveState(); go('review');");
  const btn1 = w.document.querySelector("[data-hard-ok='quiz:test:0']");
  check("M0 tab On tap co nut 'Da on xong' cho muc den han", !!btn1);
  if (btn1) btn1.click();
  const after1 = JSON.parse(w.eval("JSON.stringify(state.hard['quiz:test:0'])"));
  check("M1 chi bam 'Da on xong' lan 1 (khong tra loi): streak KHONG tang", after1.streak === 0, "streak=" + after1.streak + " due=" + after1.due);
  // Lan on cach quang thu 2: dua due ve hom nay, mo lai tab, bam tiep — van khong tra loi cau nao.
  w.eval("state.hard['quiz:test:0'].due = todayStr(); saveState(); go('review');");
  const btn2 = w.document.querySelector("[data-hard-ok='quiz:test:0']");
  if (btn2) btn2.click();
  const after2 = JSON.parse(w.eval("JSON.stringify(state.hard['quiz:test:0'])"));
  check("M2 bam 'Da on xong' lan 2 (khong tra loi cau nao): muc KHONG tot nghiep", after2.done !== true, "done=" + after2.done + " streak=" + after2.streak);
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
