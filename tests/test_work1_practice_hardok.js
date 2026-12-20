/* Test WORK1-M2+M3 29/10/2026: nut "Kiem tra nhanh ca bo" o tab Luyen tap (EN)
   + nut "Da on xong" khong cong XP.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_work1_practice_hardok.js
   Harness theo mau test_practice_exam.js (rut gon).
   Assert:
   Q1 tab Luyen tap: bo tu vung DA HOC XONG co nut phu data-vocabquick, bo CHUA XONG khong co.
   Q2 bam nut phu -> mo dung man vocabQuick cua bo do (khong tang nac, khong XP do man cu quy dinh).
   Q3 nut phu la btn thuong, khong phai btn-primary, khong nam trong #practiceNextCard.
   H1 bam "Da on xong" o tab On tap: due doi di, XP KHONG tang (ke ca khi muc khong con trong hard).
   Khong hoan doi file that. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}
function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", seed || JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}

// ---- Suite Q: nut kiem tra nhanh o tab Luyen tap ----
console.log("\n== Suite Q: nut kiem tra nhanh o tab Luyen tap ==");
{
  const w = loadWindow();
  const n0 = w.eval("__TEST_CONTENT.vocab[0].cards.length");
  const n1 = w.eval("__TEST_CONTENT.vocab[1].cards.length");
  w.eval("state.pos['vocab:0'] = " + n0 + "; state.pos['vocab:1'] = 0; saveState();");
  w.eval("go('practice')");
  /* SUA 13/12 v300 N4: nut [data-vocabquick] o cum G1 bi park luc mo tab — mo het cum truoc roi moi tim. */
  (function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
  const q0 = w.document.querySelector('[data-vocabquick="0"]');
  const q1 = w.document.querySelector('[data-vocabquick="1"]');
  check("Q1 bo DA XONG co nut phu, bo CHUA XONG khong co", !!q0 && !q1, "q0=" + !!q0 + " q1=" + !!q1);
  if (q0) {
    check("Q3 nut phu la btn thuong, khong phai btn-primary", q0.className.indexOf("btn-primary") < 0 && q0.className.indexOf("btn") >= 0, q0.className);
    const nextCard = w.document.querySelector("#practiceNextCard");
    check("Q3b nut phu khong nam trong #practiceNextCard", !nextCard || !nextCard.contains(q0));
    q0.click();
    const l = w.eval("curLesson");
    check("Q2 bam nut phu mo dung man vocabQuick bo 0", l && l.type === "vocabQuick" && l.setIdx === 0, JSON.stringify({ type: l && l.type, setIdx: l && l.setIdx }));
  } else {
    check("Q2 bam nut phu mo vocabQuick (can Q1)", false, "khong co nut q0");
    check("Q3 nut phu la btn thuong (can Q1)", false, "khong co nut q0");
    check("Q3b nut phu khong nam trong #practiceNextCard (can Q1)", false, "khong co nut q0");
  }
}

// ---- Suite H: "Da on xong" khong cong XP ----
console.log("\n== Suite H: Da on xong khong cong XP ==");
{
  const w = loadWindow();
  w.eval("state.xp = 10; state.hard['quiz:test:0'] = {kind:'quiz', lesson:'test', qi:0, q:'Cau on mau?', options:['A','B'], a:0, why:'Vi A.', streak:0, level:0, due: todayStr()}; saveState();");
  w.eval("go('review')");
  const btn = w.document.querySelector('[data-hard-ok="quiz:test:0"]');
  check("H0 tab On tap co nut Da on xong cho muc den han", !!btn);
  if (btn) {
    btn.click();
    /* v267 D-S04: bam lan 1 CHI hoi xac nhan "Ban da nho chua?" — phai bam them "Da nho ✓" moi doi ngay. */
    const yesBtn = [...w.document.querySelectorAll("button")].find((b) => (b.textContent || "").trim() === "Đã nhớ ✓");
    check("H0b bam 'Da on xong' lan 1 chi hoi xac nhan (v267 D-S04)", !!yesBtn && ((w.document.querySelector("#app") || {}).textContent || "").includes("Bạn đã nhớ chưa?"));
    if (yesBtn) yesBtn.click();
    const xp = w.eval("state.xp");
    const h = w.eval("state.hard['quiz:test:0']");
    check("H1 bam Da on xong: XP KHONG tang (van 10)", xp === 10, "xp=" + xp);
    check("H2 bam Da nho ✓: due van doi di (khong phai hom nay) (SUA v267 D-S04: xac nhan 2 buoc)", h && h.due && h.due !== w.eval("todayStr()"), "due=" + (h && h.due));
  } else {
    check("H1 bam Da on xong: XP KHONG tang (can H0)", false, "khong co nut");
    check("H2 bam Da on xong: due van doi di (can H0)", false, "khong co nut");
  }
}

console.log("\n== TỔNG: " + (total - fails) + " PASS / " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);
