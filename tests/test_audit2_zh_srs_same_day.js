/* AUDIT2 — LOI (tieu chi: NHO LAU). Pin theo luong dung v267 D-S04 (da pin
   trong test_zh_review_srs.js F5/F5b/F6/F7/F8, 38/0): nut "Da nho roi" bam lan 1
   CHI hien hop xac nhan tai cho ("Bạn đã nhớ chưa? [Đã nhớ ✓] [Chưa, ôn lại]"),
   due CHUA doi; chi khi bam "Đã nhớ ✓" moi doi ngay on sang +1 ngay (level 0),
   KHONG tinh streak, KHONG tot nghiep, KHONG cong XP. Vi vay khong the tot
   nghiep bang 2 lan bam CUNG NGAY: sau khi xac nhan, muc het den han nen khong
   con nut de bam tiep.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_zh_srs_same_day.js
   Khong sua file that. */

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
if (!inlines.length) { console.log("FAIL: khong tach duoc script inline"); process.exit(1); }
function makeFakeIDB() {
  const dbs = {};
  function mkReq() { const r = { result: undefined, error: undefined, onsuccess: null, onerror: null, onupgradeneeded: null }; r._ok = (v) => { r.result = v; setTimeout(() => { if (r.onsuccess) r.onsuccess({ target: r }); }, 0); }; return r; }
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
function finish() { console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL"); if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); } process.exit(0); }

function main() {
  const { w } = loadWindow();
  w.eval("state.track='zh'; state.trackChosen=true; state.onboardingDone=true; state.zhHard={'starter:0':{kind:'card',han:'\u4f60',pinyin:'n\u01d0',vi:'b\u1ea1n',setKey:'starter',idx:0,fails:0,streak:0,level:0,due:''}}; saveState(); go('review')");
  const btns = qa(w, "[data-zhhard-done]").filter((b) => b.dataset.zhhardDone === "starter:0");
  /* SUA 28/10: hanh vi dung (B2c/B2d) da co san — muc den han chi 1 nut 'Da nho roi' (o muc Den han, khong lap o So). */
  check("B2a (da sua theo B2c): muc den han chi co 1 nut 'Da nho roi' (o muc Den han hom nay)", btns.length === 1, "count=" + btns.length);
  /* SUA v267 D-S04: bam lan 1 CHI hoi xac nhan tai cho — due CHUA doi, streak giu nguyen. */
  const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
  btns[0].click();
  const yesBtn = [...w.document.querySelectorAll(".btn-amber")].find((b) => (b.textContent || "").includes("Đã nhớ"));
  check("B2b bang chung (honest, SUA v267 S-04): sau bam 1, chi hien hop xac nhan 'Bạn đã nhớ chưa?' + nut 'Đã nhớ ✓', streak giu nguyen, due CHUA doi", w.eval("state.zhHard['starter:0'].streak") === 0 && w.eval("state.zhHard['starter:0'].due") === "" && (w.document.body.textContent || "").includes("Bạn đã nhớ chưa?") && !!yesBtn, "streak=" + w.eval("state.zhHard['starter:0'].streak") + " due=" + w.eval("state.zhHard['starter:0'].due"));
  if (yesBtn) yesBtn.click();
  check("B2b2 bam 'Đã nhớ ✓' moi doi ngay on (+1 ngay, level 0), KHONG tinh streak, KHONG tot nghiep", w.eval("state.zhHard['starter:0'].streak") === 0 && w.eval("state.zhHard['starter:0'].due") === tomorrow && w.eval("state.zhHard['starter:0'].done") !== true, "streak=" + w.eval("state.zhHard['starter:0'].streak") + " due=" + w.eval("state.zhHard['starter:0'].due") + " tomorrow=" + tomorrow);
  const btns2 = qa(w, "[data-zhhard-done]").filter((b) => b.dataset.zhhardDone === "starter:0");
  check("B2c LOI: muc CHUA den han (due tuong lai) KHONG duoc co nut 'Da nho roi' de bam tiep cung ngay", btns2.length === 0, "van co " + btns2.length + " nut sau bam 1");
  if (btns2.length) btns2[0].click();
  check("B2d LOI: khong the tot nghiep bang 2 lan bam CUNG NGAY", w.eval("state.zhHard['starter:0'].done") !== true, "done=" + w.eval("state.zhHard['starter:0'].done") + " streak=" + w.eval("state.zhHard['starter:0'].streak"));
  finish();
}
main();
