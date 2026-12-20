/* Test WORK1-M1 29/10/2026: phaseExam giu bai cho cham (theo mau mockPending).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_work1_phase_pending.js
   Harness theo mau test_practice_exam.js. Assert:
   P1 Viet: man AI Viet co nut #psKeep; bam Giu -> state.phasePending luu dung
   (phase, skill, w1/w2, ket qua Nghe/Doc) + localStorage co phasePending; mo lai hub
   thay the "Co bai thi dot 1 dang cho cham" + #phPendingResume/#phPendingDrop;
   Resume mo thang man AI Viet (written, w1/w2 khoi phuc); AI xong + du 4 ky nang,
   bam #phSave -> co moc phaseExams VA phasePending bi xoa.
   P2 Drop: the cho cham co san -> bam Bo -> pending null, the bien mat.
   P3 Noi: man AI Noi co nut #psKeep; Giu luu transcript; Resume mo thang man AI
   Noi voi transcript khoi phuc (khong can noi lai).
   Khong hoan doi file that. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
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
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // SUA r2 v304: loader ve cay that
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); // SUA r2 v304: loader ve cay that
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return w;
}
function goPractice(w) { w.eval("go('practice')"); /* SUA 14/12 v300 vong 2 N4: cum G1-G6 bi park luc mo tab Luyen tap — mo het cum truoc khi bam nut trong cum (vd [data-phaseexam] o G4, chua mo thi chua co trong DOM, phaseRun van null -> crash). */ ["G1", "G2", "G3", "G4", "G5"] /* SUA r2 v304 S2: bo G6 */.forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }

// ---- Suite P1: Viet giu -> the cho cham -> resume -> luu moc xoa pending ----
console.log("\n== Suite P1: Viet giu bai dot ==");
{
  const w = loadWindow();
  goPractice(w);
  click(w, '[data-phaseexam="1"]');
  w.eval("phaseRun.results.listening = {c: 8, n: 10, band: 6}; phaseRun.results.reading = {c: 7, n: 10, band: 5.5}; render();");
  click(w, '[data-phskill="writing"]');
  w.document.querySelector("#psW1").value = "Task 1 kept text.";
  w.document.querySelector("#psW2").value = "Task 2 kept text.";
  click(w, "#psWritten");
  check("P1a man AI Viet co nut Giu bai dot", !!w.document.querySelector("#psKeep"));
  click(w, "#psKeep");
  const p = w.eval("state.phasePending");
  check("P1b Giu luu dung phase/skill/w1/w2 + Nghe/Doc", p && p.phase === 1 && p.skill === "writing" && p.w1 === "Task 1 kept text." && p.w2 === "Task 2 kept text." && p.results && p.results.listening && p.results.listening.c === 8 && p.results.reading && p.results.reading.c === 7, JSON.stringify(p));
  const stored = w.localStorage.getItem("ielts_rebuild_v1") || "";
  check("P1c localStorage co phasePending (reload khong mat)", stored.indexOf("phasePending") >= 0 && stored.indexOf("Task 1 kept text.") >= 0);
  check("P1d Giu KHONG day vao phaseExams", (w.eval("state.phaseExams") || []).length === 0);
  /* SUA 14/12 v300 vong 2 N4: #psKeep ve lai tab Luyen tap, cum G1-G6 lai bi park — mo het cum truoc khi bam [data-phaseexam] lan 2 (nut o G4). */
  ["G1", "G2", "G3", "G4", "G5"] /* SUA r2 v304 S2: bo G6 */.forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  click(w, '[data-phaseexam="1"]');
  check("P1e hub hien the cho cham + 2 nut", bodyTxt(w).includes("Có bài thi đợt 1 đang chờ chấm") && !!w.document.querySelector("#phPendingResume") && !!w.document.querySelector("#phPendingDrop"));
  click(w, "#phPendingResume");
  const l = w.eval("curLesson");
  check("P1f Resume mo thang man AI Viet (written, w1/w2 khoi phuc)", l && l.type === "phaseSkill" && l.skill === "writing" && l.written === true && l.w1 === "Task 1 kept text." && l.w2 === "Task 2 kept text." && !!w.document.querySelector("#psSave"), JSON.stringify({ type: l && l.type, skill: l && l.skill, written: l && l.written }));
  w.eval("curLesson.aiW = {t1: {parsed: {full: true, overall: 6}}, t2: {parsed: {full: true, overall: 6}}};");
  click(w, "#psSave");
  check("P1g AI xong Viet thi hub hien Da xong", appTxt(w).includes("Đã xong — Band"));
  w.eval("phaseRun.results.speaking = {band: 6, ai: true}; render();");
  click(w, "#phSave");
  const rec = w.eval("state.phaseExams[state.phaseExams.length-1]");
  check("P1h luu moc dot du 4 ky nang", rec && rec.phase === 1 && rec.listening && rec.reading && rec.speaking && rec.writing, JSON.stringify(rec));
  check("P1i luu moc xoa phasePending", w.eval("state.phasePending") === null);
}

// ---- Suite P2: Drop ----
console.log("\n== Suite P2: Bo bai cho cham ==");
{
  const w = loadWindow();
  w.eval("state.phasePending = {phase: 1, skill: 'writing', results: {listening: {c: 8, n: 10, band: 6}}, w1: 'a', w2: 'b', transcript: ''}; saveState();");
  goPractice(w);
  click(w, '[data-phaseexam="1"]');
  check("P2a the cho cham hien khi co pending", bodyTxt(w).includes("Có bài thi đợt 1 đang chờ chấm") && !!w.document.querySelector("#phPendingDrop"));
  click(w, "#phPendingDrop");
  check("P2b Bo -> pending null, the bien mat", w.eval("state.phasePending") === null && !bodyTxt(w).includes("Có bài thi đợt 1 đang chờ chấm"));
}

// ---- Suite P3: Noi giu transcript -> resume vao thang man AI ----
console.log("\n== Suite P3: Noi giu transcript ==");
{
  const w = loadWindow();
  w.eval("authState.vip = true"); // v104: duong AI cham chi mo cho VIP
  goPractice(w);
  click(w, '[data-phaseexam="1"]');
  click(w, '[data-phskill="speaking"]');
  click(w, "#psSpoken");
  click(w, "#psSpoken");
  check("P3a sang man AI Noi", !!w.document.querySelector("#spAiBtn") && !!w.document.querySelector("#psKeep"));
  w.eval("curLesson.spRec = {transcript: 'Hello, this is my speaking test.'};");
  click(w, "#psKeep");
  const p = w.eval("state.phasePending");
  check("P3b Giu luu skill Noi + transcript", p && p.phase === 1 && p.skill === "speaking" && p.transcript === "Hello, this is my speaking test.", JSON.stringify(p));
  /* SUA 14/12 v300 vong 2 N4: #psKeep ve lai tab Luyen tap, cum G1-G6 lai bi park — mo het cum truoc khi bam [data-phaseexam] lan 2 (nut o G4), nhu P1e. */
  ["G1", "G2", "G3", "G4", "G5"] /* SUA r2 v304 S2: bo G6 */.forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
  click(w, '[data-phaseexam="1"]');
  check("P3c the cho cham noi phan Noi", bodyTxt(w).includes("Có bài thi đợt 1 đang chờ chấm") && bodyTxt(w).includes("Nói"));
  click(w, "#phPendingResume");
  const l = w.eval("curLesson");
  check("P3d Resume vao thang man AI Noi, transcript khoi phuc", l && l.type === "phaseSkill" && l.skill === "speaking" && l.spoken === true && l.spRec && l.spRec.transcript === "Hello, this is my speaking test." && !!w.document.querySelector("#psSave"), JSON.stringify({ spoken: l && l.spoken, tr: l && l.spRec && l.spRec.transcript }));
}

console.log("\n== TỔNG: " + (total - fails) + " PASS / " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);
