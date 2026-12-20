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
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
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
  // v124: cham tang 1 nhi phan qua #enT1Rec — tu lay qua DOM #cardBig (khong
  // eval vocab[0].cards[pos]); doc dung -> "✓ Máy nghe ra…" + wordPron {ai:100},
  // KHONG co %, KHONG tu sang buoc go.
  const word = (w.document.querySelector("#cardBig") || { textContent: "" }).textContent.trim();
  w.document.querySelector("#vocabHeardNext").click(); await tick(60);
  for (let st = 1; st <= 2; st++) {
    const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice('en', c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
    w.document.querySelector('[data-vkchoice="' + a + '"]').click();
    w.document.querySelector("#vocabChoiceNext").click(); await tick(60);
  }
  w.__srTx = word; w.__srErr = null;
  w.document.querySelector("#enT1Rec").click(); await tick(150);
  check("D0 (v124) phat am dat o buoc 4 (tang 1): chua qua the (pos 0), #enT1Res ghi 'Máy nghe ra', wordPron {ai:100}, chua sang buoc go", (w.eval("state.pos['vocab:0']") || 0) === 0 && (txt(w, "#enT1Res") || "").includes("Máy nghe ra") && (w.eval("state.wordPron && state.wordPron['s0:0'] && state.wordPron['s0:0'].ai") || 0) === 100 && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#vocabTypeInp"), txt(w, "#enT1Res"));
  const panel = txt(w, ".vocab-card") || "";
  const n = (panel.match(/Máy nghe ra đúng từ/g) || []).length;
  check("D1 (v124) o buoc doc lai: verdict 'Máy nghe ra đúng từ' chi xuat hien 1 lan trong the (khong lap, khong %)", n === 1, "dem=" + n + " panel=" + panel.slice(0, 300));
  w.document.querySelector("#vocabPronNext").click(); await tick(60);
  check("D2 (v124) sau cham dat + bam Tiep tuc: the sang buoc go (o go xuat hien), chua co nut Xong the", !!w.document.querySelector("#vocabTypeInp") && !w.document.querySelector("#vocabMultiFinish"), panel.slice(0, 200));
  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
}
main().catch((e) => { console.log("ERROR " + (e && e.stack || e)); process.exit(1); });
