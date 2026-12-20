/* AUDIT2 EN — 1 thong tin chi hien 1 lan: diem phat am chi ghi nhan 1 lan.
   [Goc-4 + TAP TRUNG] vkEnPanelHTML: tieu de buoc luon them " · Phát âm: AI X/100"
   khi vk.pronDone; v107 bo dong "Điểm lần gần nhất" o than panel buoc doc lai
   (trung voi tieu de + hop ket qua). Ky vong: "Phát âm: AI 90/100" chi xuat
   hien 1 lan tren man buoc doc lai.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audit2_en_vocab_dup_pron.js */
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
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); } }
async function main() {
  const { w } = loadWindow();
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'vocab', setIdx:0})");
  const word = w.eval("__TEST_CONTENT.vocab[0].cards[0].w");
  const vi = w.eval("__TEST_CONTENT.vocab[0].cards[0].vi");
  // Phat am dat SOM (buoc nghe): chi ghi nhan o tieu de, khong qua the — dung theo cong qua.
  w.document.querySelector("#btnPronounce").click(); await tick(150);
  w.eval("vocabKnownSimulateGrade(90, 90)");
  check("D0 phat am dat som: chua qua the, da ghi nhan", (w.eval("state.pos['vocab:0']") || 0) === 0 && (txt(w, ".vocab-main") || "").includes("Phát âm: AI 90/100"), txt(w, ".vocab-main"));
  // Di het cac buoc con lai toi buoc doc lai (nghe -> chon x2).
  w.document.querySelector("#vocabHeardNext").click();
  for (let st = 1; st <= 2; st++) {
    const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
    w.document.querySelector('[data-vkchoice="' + a + '"]').click();
    w.document.querySelector("#vocabChoiceNext").click();
  }
  const panel = txt(w, ".vocab-main") || ""; /* v113 G3: tieu de "Kieu N/5 · Phat am: AI X/100" da hoist len .vocab-main */
  const n = (panel.match(/Phát âm: AI 90\/100/g) || []).length;
  check("D1 o buoc doc lai: 'Phát âm: AI 90/100' chi xuat hien 1 lan trong panel", n === 1, "dem=" + n + " panel=" + panel.slice(0, 300));
  check("D2 o buoc doc lai (da dat tu truoc): co nut sang buoc go, chua co nut Xong the", !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabMultiFinish"), panel.slice(0, 200));
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
