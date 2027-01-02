/* v261: Sach 2 — Basic Tactics for Listening (24 unit, viet lai theo QT-15).
   Kiem: du 24 unit dung thu tu/ten/ky nang Scope; moi unit du truong (warmup 4-8 tu,
   3 rounds, script 40-90 tu co A:/B:, quiz dung 6 cau, dap an dung duy nhat);
   script + cau hoi quiz la SOAN MOI (khong trung nguyen van OCR sach); khong chuoi
   cam QT-09; render that: tab Luyen tap co du 24 nut (assembly G3 khong lam mat),
   mo Unit 1 + Unit 24 thay tu warmup + 3 nut nghe + Over to You, bam Luyen tap ->
   quiz 6 cau, tra loi dung het -> hoan thanh + ghi skillDone.
   Dap an kiem theo NOI DUNG (rotSets xoay options luc nap nen chi so a trong file !=
   runtime — so runtime o[a] voi dap an dung; click theo data-i = chi so goc runtime).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v261_sach86_b2.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.TP_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function norm(s) { return (s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim(); }

const SPEC = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v261/b2_units.json"), "utf8"));
const OCR = fs.readFileSync(path.join(DIR, "sach86-work/toc/02-full.txt"), "utf8");
const OCR_N = norm(OCR);
const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(idxSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.indexedDB = makeFakeIDB();
w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
const inlines = [...idxSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
let evalErr = "";
try {
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
    "\n;window.__C = CONTENT;");
} catch (e) { evalErr = e.message; }

console.log("\n== T0: nap ==");
check("T0a nap khong loi", !evalErr, evalErr);
const B2 = w.eval("typeof SACH86_B2 !== 'undefined' ? SACH86_B2 : null");
check("T0b SACH86_B2 ton tai", Array.isArray(B2));

console.log("\n== T1: cache sw.js v261 ==");
const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("T1a sw.js co ielts-cache-v333 dung 1 lan; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (sw.match(/ielts-cache-v359/g) || []).length === 1, (sw.match(/ielts-cache-v304/g) || []).length);
check("T1b sw.js khong con ielts-cache-v260", (sw.match(/ielts-cache-v260/g) || []).length === 0, (sw.match(/ielts-cache-v260/g) || []).length);

console.log("\n== T2: du 24 unit dung thu tu/ten/ky nang ==");
check("T2a 24 unit", B2.length === 24, B2.length);
check("T2b thu tu n 1..24", B2.every((u, i) => u.n === i + 1));
check("T2c title dung TOC", B2.every((u, i) => u.title === SPEC[i].title), B2.filter((u, i) => u.title !== SPEC[i].title).map(u => u.n));
check("T2d skill dung Scope", B2.every((u, i) => JSON.stringify(u.skill) === JSON.stringify(SPEC[i].skill)), B2.filter((u, i) => JSON.stringify(u.skill) !== JSON.stringify(SPEC[i].skill)).map(u => u.n));
const rTotal = B2.reduce((s, u) => s + u.rounds.length, 0);
const qTotal = B2.reduce((s, u) => s + u.quiz.length, 0);
check("T2e tong rounds 72", rTotal === 72, rTotal);
check("T2f tong quiz 144 cau", qTotal === 144, qTotal);
console.log("INFO: tong rounds =", rTotal, "| tong quiz =", qTotal);

console.log("\n== T3: du truong + script + quiz hop le ==");
let badWarm = [], badRound = [], badQuiz = [];
B2.forEach(function (u) {
  if (!u.warmup || !u.warmup.q || !u.warmup.qv) badWarm.push("unit" + u.n + ": thieu warmup q/qv");
  if (!Array.isArray(u.warmup.words) || u.warmup.words.length < 4 || u.warmup.words.length > 8) badWarm.push("unit" + u.n + ": warmup words " + (u.warmup.words || []).length);
  (u.warmup.words || []).forEach(function (wd) { if (!wd.w || !wd.vi) badWarm.push("unit" + u.n + ": warmup word thieu w/vi " + JSON.stringify(wd)); });
  if (!Array.isArray(u.rounds) || u.rounds.length !== 3) badRound.push("unit" + u.n + ": rounds " + (u.rounds || []).length);
  (u.rounds || []).forEach(function (r, ri) {
    const wc = (r.script || "").split(/\s+/).filter(Boolean).length;
    if (wc < 40 || wc > 90) badRound.push("unit" + u.n + " r" + ri + ": script " + wc + " tu");
    if ((r.script || "").indexOf("A:") < 0 || (r.script || "").indexOf("B:") < 0) badRound.push("unit" + u.n + " r" + ri + ": script thieu A:/B:");
    if (!r.label || !r.focus || !r.focusVi || !r.scriptVi || r.scriptVi.length < 10) badRound.push("unit" + u.n + " r" + ri + ": thieu label/focus/scriptVi");
  });
  if (!u.over || !u.overVi || u.overVi.length < 10) badRound.push("unit" + u.n + ": thieu over/overVi");
  if (!u.titleVi || !u.skillVi) badRound.push("unit" + u.n + ": thieu titleVi/skillVi");
  if (u.quiz.length !== 6) badQuiz.push("unit" + u.n + ": " + u.quiz.length + " quiz");
  u.quiz.forEach(function (q, qi) {
    if (!q.q || !Array.isArray(q.o) || q.o.length !== 3 || !(q.a >= 0 && q.a < q.o.length) || !q.why || q.why.length <= 10) badQuiz.push("unit" + u.n + " q" + qi + ": cau truc");
    if (new Set(q.o).size !== q.o.length) badQuiz.push("unit" + u.n + " q" + qi + ": lua chon trung nhau");
    if (q.o.filter(function (o) { return o === q.o[q.a]; }).length !== 1) badQuiz.push("unit" + u.n + " q" + qi + ": dap an dung khong duy nhat");
  });
});
check("T3a warmup 4-8 tu + du w/vi", badWarm.length === 0, badWarm.slice(0, 5));
check("T3b 3 rounds/unit, script 40-90 tu co A:/B:, du over/titleVi/skillVi", badRound.length === 0, badRound.slice(0, 5));
check("T3c quiz 6 cau/unit, cau truc hop le, dap an duy nhat", badQuiz.length === 0, badQuiz.slice(0, 5));

console.log("\n== T4: soan moi + khong chuoi cam ==");
const cn = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
check("T4a content-new.js khong co chuoi cam QT-09", cn.indexOf("Wav2Vec"+"2") < 0);
let copiedS = [], copiedQ = [];
B2.forEach(function (u) {
  u.rounds.forEach(function (r) {
    (r.script || "").split("\n").forEach(function (ln) {
      const n = norm(ln);
      if (n.length >= 12 && OCR_N.indexOf(n) >= 0) copiedS.push("unit" + u.n + ": " + ln.trim().slice(0, 80));
    });
  });
  u.quiz.forEach(function (q) {
    const n = norm(q.q);
    if (n.length >= 12 && OCR_N.indexOf(n) >= 0) copiedQ.push("unit" + u.n + ": " + q.q);
  });
});
check("T4b dong script khong trung nguyen van sach", copiedS.length === 0, copiedS.slice(0, 5));
check("T4c cau hoi quiz khong trung nguyen van sach", copiedQ.length === 0, copiedQ.slice(0, 5));

console.log("\n== T5: render that ==");
function click(wd, sel) { const el = wd.document.querySelector(sel); if (!el) throw new Error("khong thay " + sel); el.click(); return el; }
function quizOpt(wd, i) { const el = wd.document.querySelector('#quizBox .q-opt[data-i="' + i + '"]'); if (!el) throw new Error("khong thay dap an " + i); el.click(); }
try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
const pracHtml = w.eval("bkPracticeHTML()");
check("T5a bkPracticeHTML co 24 nut data-sachb2", (pracHtml.match(/data-sachb2="/g) || []).length === 24, (pracHtml.match(/data-sachb2="/g) || []).length);
check("T5b bkPracticeHTML co 1 details 'Basic Tactics for Listening · ' (v267 WB T13 doi ten day du thay 'Sach 2')", (pracHtml.match(/Basic Tactics for Listening · /g) || []).length === 1, (pracHtml.match(/Basic Tactics for Listening · /g) || []).length);
w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); curTab = 'practice'; render();"); /* PIN-B3 v304 S1: onboarding 1 man chan tab — dat state truoc khi render */
/* SUA 13/12 v300 N4: 24 nut sach B2 nam trong cum G3 bi park luc mo tab — mo het cum truoc roi moi dem. */
(function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
const appBtns = w.document.querySelectorAll("[data-sachb2]");
check("T5c tab Luyen tap sau assembly van du 24 nut (khong bi xoa cung bkWrap)", appBtns.length === 24, appBtns.length);
check("T5d details Basic Tactics for Listening nam trong cum Luyen nghe-noi-doc-viet (v267 WB T13 bo tien to 'G3 ·' o tieu de cum)", (function () {
  const g3 = Array.from(w.document.querySelectorAll("details")).find(d => (d.querySelector("summary") || { textContent: "" }).textContent.trim() === "Luyện nghe-nói-đọc-viết");
  if (!g3) return false;
  return g3.querySelectorAll("[data-sachb2]").length === 24;
})());
w.eval("openLesson({type:'sachB2', idx:0, skillKey:'sachB2:0', title:'Unit 1'})");
const appTxt1 = w.document.querySelector("#app").textContent;
check("T5e mo Unit 1 thay tu warmup", B2[0].warmup.words.every(wd => appTxt1.indexOf(wd.w) >= 0), "thieu tu warmup Unit 1");
check("T5f Unit 1 co 3 nut nghe + Over to You", w.document.querySelectorAll("[data-sachlisten]").length === 3 && appTxt1.indexOf("Over to You") >= 0, w.document.querySelectorAll("[data-sachlisten]").length);
check("T5g Unit 1 co nut Luyen tap 6 cau", !!w.document.querySelector("#sachB2Start") && w.document.querySelector("#sachB2Start").textContent.indexOf("6") >= 0);
click(w, "#sachB2Start");
check("T5h sau bam Luyen tap hien quizBox", !!w.document.querySelector("#quizBox"));
let answered = 0, okAll = true;
for (let qi = 0; qi < 6; qi++) {
  const a = w.eval("SACH86_B2[0].quiz[" + qi + "].a");
  try { quizOpt(w, a); click(w, "#quizNext"); answered++; } catch (e) { okAll = false; console.log("FAIL: T5i khong bam duoc cau", qi, e.message); }
}
check("T5i tra loi dung het 6 cau Unit 1", okAll && answered === 6, answered);
const doneTxt = w.document.querySelector("#app").textContent;
check("T5j sau 6 cau dung hien man hoan thanh", doneTxt.indexOf("Hoàn thành bài luyện!") >= 0, doneTxt.slice(0, 120));
const saved = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
check("T5k skillDone ghi sachB2:0", !!(saved.skillDone && saved.skillDone["sachB2:0"]), Object.keys(saved.skillDone || {}).filter(k => k.indexOf("sachB2") === 0));
w.eval("openLesson({type:'sachB2', idx:23, skillKey:'sachB2:23', title:'Unit 24'})");
const appTxt24 = w.document.querySelector("#app").textContent;
check("T5l mo Unit 24 (cuoi) thay tu warmup + Over to You", B2[23].warmup.words.every(wd => appTxt24.indexOf(wd.w) >= 0) && appTxt24.indexOf("Over to You") >= 0, "thieu tu warmup Unit 24");

console.log("\n== TONG KET: " + total + " checks, " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);