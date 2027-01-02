/* v260: Sach 1 — Vocabulary in Use Elementary (60 unit, viet lai theo QT-15).
   Kiem: du 60 unit dung thu tu/nhom/ten TOC; moi unit du truong (words 15-80, du 6 truong,
   IPA /.../ khong dau ".", quiz dung 6 cau, dap an dung duy nhat); vi du + cau hoi quiz
   la SOAN MOI (khong trung nguyen van OCR sach); khong chuoi cam QT-09; render that:
   tab Luyen tap co du 60 nut (assembly G1 khong lam mat), mo Unit 1 + Unit 60 thay bang
   tu, bam Luyen tap -> quiz 6 cau, tra loi dung het -> hoan thanh + ghi skillDone.
   Dap an kiem theo NOI DUNG (rotSets xoay options luc nap nen chi so a trong file !=
   runtime — so runtime o[a] voi dap an dung; click theo data-i = chi so goc runtime).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v260_sach86_b1.js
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

const SPEC = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v260/b1_units.json"), "utf8"));
const OCR = fs.readFileSync(path.join(DIR, "sach86-work/toc/01-full.txt"), "utf8");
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
const B1 = w.eval("typeof SACH86_B1 !== 'undefined' ? SACH86_B1 : null");
check("T0b SACH86_B1 ton tai", Array.isArray(B1));

console.log("\n== T1: cache sw.js v260 ==");
const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("T1a sw.js co ielts-cache-v333 dung 1 lan; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (sw.match(/ielts-cache-v359/g) || []).length === 1, (sw.match(/ielts-cache-v304/g) || []).length);
check("T1b sw.js khong con ielts-cache-v259", (sw.match(/ielts-cache-v259/g) || []).length === 0, (sw.match(/ielts-cache-v259/g) || []).length);

console.log("\n== T2: du 60 unit dung thu tu/nhom/ten ==");
check("T2a 60 unit", B1.length === 60, B1.length);
check("T2b thu tu n 1..60", B1.every((u, i) => u.n === i + 1));
check("T2c title dung TOC", B1.every((u, i) => u.title === SPEC[i].title), B1.filter((u, i) => u.title !== SPEC[i].title).map(u => u.n));
check("T2d group dung 9 nhom", B1.every((u, i) => u.group === SPEC[i].group));
const wTotal = B1.reduce((s, u) => s + u.words.length, 0);
const qTotal = B1.reduce((s, u) => s + u.quiz.length, 0);
check("T2e tong quiz 360 cau", qTotal === 360, qTotal);
console.log("INFO: tong tu =", wTotal, "| tong quiz =", qTotal);

console.log("\n== T3: du truong + IPA + quiz hop le ==");
let badWords = [], badIpa = [], badQuiz = [];
B1.forEach(function (u) {
  if (!(u.words.length >= 15 && u.words.length <= 80)) badWords.push("unit" + u.n + ": " + u.words.length + " tu");
  u.words.forEach(function (wd) {
    if (!wd.w || !wd.ipa || !wd.vi || !wd.col || !wd.ex || !wd.exv) badWords.push("unit" + u.n + ": thieu truong " + JSON.stringify(wd));
    if (!/^\/[^\/]+\/$/.test(wd.ipa || "") || (wd.ipa || "").indexOf(".") >= 0) badIpa.push("unit" + u.n + ": " + wd.w + " " + wd.ipa);
  });
  if (u.quiz.length !== 6) badQuiz.push("unit" + u.n + ": " + u.quiz.length + " quiz");
  u.quiz.forEach(function (q, qi) {
    if (!q.q || !Array.isArray(q.o) || q.o.length < 3 || q.o.length > 4 || !(q.a >= 0 && q.a < q.o.length) || !q.why || q.why.length <= 10) badQuiz.push("unit" + u.n + " q" + qi + ": cau truc");
    if (new Set(q.o).size !== q.o.length) badQuiz.push("unit" + u.n + " q" + qi + ": lua chon trung nhau");
    if (q.o.filter(function (o) { return o === q.o[q.a]; }).length !== 1) badQuiz.push("unit" + u.n + " q" + qi + ": dap an dung khong duy nhat");
  });
});
check("T3a words 15-80/unit + du 6 truong", badWords.length === 0, badWords.slice(0, 5));
check("T3b IPA /.../ khong dau .", badIpa.length === 0, badIpa.slice(0, 5));
check("T3c quiz 6 cau/unit, cau truc hop le, dap an duy nhat", badQuiz.length === 0, badQuiz.slice(0, 5));

console.log("\n== T4: soan moi + khong chuoi cam ==");
const cn = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
check("T4a content-new.js khong co chuoi cam QT-09", cn.indexOf("Wav2Vec"+"2") < 0);
let copiedEx = [], copiedQ = [];
B1.forEach(function (u) {
  u.words.forEach(function (wd) {
    const n = norm(wd.ex);
    if (n.length >= 12 && OCR_N.indexOf(n) >= 0) copiedEx.push("unit" + u.n + ": " + wd.ex);
  });
  u.quiz.forEach(function (q) {
    const n = norm(q.q);
    if (n.length >= 12 && OCR_N.indexOf(n) >= 0) copiedQ.push("unit" + u.n + ": " + q.q);
  });
});
check("T4b vi du khong trung nguyen van sach", copiedEx.length === 0, copiedEx.slice(0, 5));
check("T4c cau hoi quiz khong trung nguyen van sach", copiedQ.length === 0, copiedQ.slice(0, 5));

console.log("\n== T5: render that ==");
function click(wd, sel) { const el = wd.document.querySelector(sel); if (!el) throw new Error("khong thay " + sel); el.click(); return el; }
function quizOpt(wd, i) { const el = wd.document.querySelector('#quizBox .q-opt[data-i="' + i + '"]'); if (!el) throw new Error("khong thay dap an " + i); el.click(); }
try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
const pracHtml = w.eval("bkPracticeHTML()");
check("T5a bkPracticeHTML co 60 nut data-sachb1", (pracHtml.match(/data-sachb1="/g) || []).length === 60, (pracHtml.match(/data-sachb1="/g) || []).length);
check("T5b bkPracticeHTML co 9 details 'Vocabulary in Use Elementary · ' (v267 WB T13 doi ten day du thay 'Sach 1')", (pracHtml.match(/Vocabulary in Use Elementary · /g) || []).length === 9, (pracHtml.match(/Vocabulary in Use Elementary · /g) || []).length);
w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); curTab = 'practice'; render();"); /* PIN-B3 v304 S1: onboarding 1 man chan tab — dat state truoc khi render */
/* SUA 13/12 v300 N4: 60 nut sach B1 nam trong cum G1 bi park luc mo tab — mo het cum truoc roi moi dem (cung goc test_v261_sach86_b2.js T5c/T5d). */
(function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
const appBtns = w.document.querySelectorAll("[data-sachb1]");
check("T5c tab Luyen tap sau assembly van du 60 nut (khong bi xoa cung bkWrap)", appBtns.length === 60, appBtns.length);
check("T5d 9 details Vocabulary in Use Elementary nam trong cum Tu vung (v267 WB T13 bo tien to 'G1 ·' o tieu de cum)", (function () {
  const g1 = Array.from(w.document.querySelectorAll("details")).find(d => (d.querySelector("summary") || { textContent: "" }).textContent.trim().indexOf("Từ vựng") === 0); /* PIN-B3 v304 S1/S2: tieu de cum gio ghi them "· tiep theo: ..." sau ten cum — khop theo tien to thay vi bang nhau tuyet doi; 60 nut van nam trong cum G1 */
  if (!g1) return false;
  return g1.querySelectorAll("[data-sachb1]").length === 60;
})());
w.eval("openLesson({type:'sachB1', idx:0, skillKey:'sachB1:0', title:'Unit 1'})");
const appTxt1 = w.document.querySelector("#app").textContent;
check("T5e mo Unit 1 thay bang tu (hang dau tien)", B1[0].words.every(wd => appTxt1.indexOf(wd.w) >= 0), "thieu tu trong bang");
check("T5f Unit 1 co nut Luyen tap 6 cau", !!w.document.querySelector("#sachB1Start") && w.document.querySelector("#sachB1Start").textContent.indexOf("6") >= 0);
click(w, "#sachB1Start");
check("T5g sau bam Luyen tap hien quizBox", !!w.document.querySelector("#quizBox"));
let answered = 0, okAll = true;
for (let qi = 0; qi < 6; qi++) {
  const rq = B1[0].quiz[qi];
  const a = w.eval("SACH86_B1[0].quiz[" + qi + "].a");
  try { quizOpt(w, a); click(w, "#quizNext"); answered++; } catch (e) { okAll = false; console.log("FAIL: T5h khong bam duoc cau", qi, e.message); }
}
check("T5h tra loi dung het 6 cau Unit 1", okAll && answered === 6, answered);
const doneTxt = w.document.querySelector("#app").textContent;
check("T5i sau 6 cau dung hien man hoan thanh", doneTxt.indexOf("Hoàn thành bài luyện!") >= 0, doneTxt.slice(0, 120));
const saved = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
check("T5j skillDone ghi sachB1:0", !!(saved.skillDone && saved.skillDone["sachB1:0"]), Object.keys(saved.skillDone || {}).filter(k => k.indexOf("sachB1") === 0));
w.eval("openLesson({type:'sachB1', idx:59, skillKey:'sachB1:59', title:'Unit 60'})");
const appTxt60 = w.document.querySelector("#app").textContent;
check("T5k mo Unit 60 (nhom cuoi) thay bang tu", B1[59].words.every(wd => appTxt60.indexOf(wd.w) >= 0), "thieu tu Unit 60");

console.log("\n== TONG KET: " + total + " checks, " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);