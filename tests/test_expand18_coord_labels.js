/* Test DIEU PHOI VIEN dot 18 (31/10/2026) — CHI BAN NHAP, KHONG day.
   Pham vi hep: (1) tab Luyen tap Anh tinh "da xong"/"tiep theo" cua bo tu theo
   luat cong rbStepDone (bo qua het bo thi chua xong), khop voi viec bit ke ho
   vocabSkipCard cua worker nhan; nut "Kiem tra nhanh ca bo" van hien khi da xem
   het bo (cong cu on, khong phai dau xong). (2) Khong con chu "phan he" trong
   index.html sau khi sua 2 fallback HSK.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand18_coord_labels.js
   KHONG chay full suite (dieu phoi vien chay cuoi dot). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const inlines = [];
{ const re = /<script>([\s\S]*?)<\/script>/g; let mm; while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]); }
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
check("Khong con chu 'phan he' trong index.html", !htmlSrc.includes("phân hệ"));
check("Khong con '(8 bo)' / '(6 tram)' ghi cung", !htmlSrc.includes("(8 bộ)") && !htmlSrc.includes("(6 trạm)"));
function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(Object.assign(
    { entrySkipped: true, track: "en", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, skipped: [], vocabSkipped: [], skillDone: {}, chapterTestDone: {}, tcDone: {}, tcHard: [], tcMockTests: [], tpDone: {}, tpHard: [], tpMockTests: [] }, seed || {})));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
(function main() {
  // Bo 24 = bo Band 0 dau tien theo thu tu band (v303 L-08: bo 24 doi thanh
  // "Chào hỏi và giới thiệu", 20 the; bo cu doi sang bo phu 422).
  // Dung bo 24 cho assert "tiep theo" vi con tro quet theo thu tu band (Band 0 dung dau),
  // khong theo chi so mang (bo 0 thuoc Band 6,5).
  // SUA 15/12 v303: seed mang srsSet24Done:true (trang thai sau migration)
  // de migrateSrsSet24Greeting khong doi pos/skipped s24:* sang bo phu 422.
  const set24 = { i: 24, topic: "Chào hỏi và giới thiệu", n: 21 }; /* SUA 31/12 v332: bo 24 20->21 the do +1 the like A12 */
  const skippedAll = [];
  for (let i = 0; i < set24.n; i++) skippedAll.push("s24:" + i);
  // Truong hop 1: bo qua HET bo 24.
  {
    const seed = { pos: { "vocab:24": set24.n }, vocabSkipped: skippedAll, srsSet24Done: true };
    const { w } = loadWindow(seed);
    w.eval("viewPractice(document.querySelector('#app'))");
    /* SUA 13/12 v300 N4: nut bo tu o cum Tu vung (G1) bi park luc mo tab — mo cum truoc roi moi doc nut. */
    { var g1 = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (g1) { g1.open = true; g1.dispatchEvent(new w.Event("toggle")); } }
    const btn = w.document.querySelector('[data-vocabset="24"]');
    const btnTxt = btn ? btn.textContent : "";
    check("Bo qua het bo 24: nut bo 24 KHONG co dau ✓", btnTxt.indexOf("✓") < 0, btnTxt);
    check("Bo qua het bo 24: nut 'Kiem tra nhanh ca bo' van hien (cong cu on)", !!w.document.querySelector('[data-vocabquick="24"]'));
    const sum = txt(w, "#practiceGrpVocab");
    check("Bo qua het bo 24: 'tiep theo' tro lai bo 24", !!sum && sum.indexOf("tiếp theo: " + set24.topic) >= 0, sum ? sum.slice(0, 120) : "no summary");
    check("Bo qua het bo 24: rbStepDone = false (cong)", w.eval("rbStepDone({doneKey:'vocabPos:24'})") === false);
  }
  // Truong hop 2 (doi chung): hoc that het bo 24.
  {
    const seed = { pos: { "vocab:24": set24.n }, vocabSkipped: [], srsSet24Done: true };
    const { w } = loadWindow(seed);
    w.eval("viewPractice(document.querySelector('#app'))");
    /* SUA 13/12 v300 N4: nut bo tu o cum Tu vung (G1) bi park luc mo tab — mo cum truoc roi moi doc nut. */
    { var g1 = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (g1) { g1.open = true; g1.dispatchEvent(new w.Event("toggle")); } }
    const btn = w.document.querySelector('[data-vocabset="24"]');
    const btnTxt = btn ? btn.textContent : "";
    check("Hoc that het bo 24: nut bo 24 CO dau ✓", btnTxt.indexOf("✓") >= 0, btnTxt);
    check("Hoc that het bo 24: rbStepDone = true (cong)", w.eval("rbStepDone({doneKey:'vocabPos:24'})") === true);
  }
  // Truong hop 3: bo 24 chua hoc gi -> khong ✓.
  {
    const { w } = loadWindow();
    w.eval("viewPractice(document.querySelector('#app'))");
    /* SUA 13/12 v300 N4: nut bo tu o cum Tu vung (G1) bi park luc mo tab — mo cum truoc roi moi doc nut. */
    { var g1 = w.document.querySelector('#app details.g1-cluster[data-g6="G1"]'); if (g1) { g1.open = true; g1.dispatchEvent(new w.Event("toggle")); } }
    const btn = w.document.querySelector('[data-vocabset="24"]');
    const btnTxt = btn ? btn.textContent : "";
    check("Chua hoc bo 24: nut bo 24 KHONG co dau ✓", btnTxt.indexOf("✓") < 0, btnTxt);
  }
  console.log("\nTONG: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();
