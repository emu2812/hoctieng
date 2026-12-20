/* v156: S19 PHAN 1/3 — CONG TAC 3 CHE DO PHU DE (Song ngu / Chi ngon ngu goc /
   Chi tieng Viet) tren moi man xem video co phu de: Truyen song ngu, Podcast,
   Shadowing, cot Ban chep cua workspace. Che do luu o state.subMode
   (localStorage) nen mo lai video van giu. Mac dinh "dual" (song ngu).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v156_dual_subtitles.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
function subLabels(w) {
  return Array.from(w.document.querySelectorAll("[data-submode]")).map(el => el.textContent.trim());
}
function clickMode(w, mode) { click(w, '[data-submode="' + mode + '"]'); }
function activeMode(w) {
  const el = w.document.querySelector('[data-submode].btn-amber');
  return el ? el.dataset.submode : null;
}

(async function () {
  const w = loadWindow();
  await land(w);

  /* ===== 1. Truyen song ngu — video VOA (EN) ===== */
  w.eval("var vIdx = videoVOAEnsure(); openLesson({type:'story', idx: vIdx.read});");
  await wait(30);
  const EN0 = "Welcome to English in a Minute.";
  const VI0 = "Chào mừng bạn đến với English in a Minute";
  check("truyen VOA co cong tac 3 che do phu de", JSON.stringify(subLabels(w)) === JSON.stringify(["Song ngữ", "Chỉ ngôn ngữ gốc", "Chỉ tiếng Việt"]), subLabels(w).join("|"));
  check("truyen VOA mac dinh song ngu (nut dual sang)", activeMode(w) === "dual", activeMode(w));
  check("truyen VOA mac dinh hien ca cau goc + dich", appTxt(w).indexOf(EN0) >= 0 && appTxt(w).indexOf(VI0) >= 0);
  clickMode(w, "orig");
  check("truyen VOA che do goc: dich bien mat, cau goc con", appTxt(w).indexOf(VI0) < 0 && appTxt(w).indexOf(EN0) >= 0);
  check("truyen VOA che do goc: nut orig sang", activeMode(w) === "orig");
  clickMode(w, "vi");
  check("truyen VOA che do Viet: cau goc bien mat, dich con", appTxt(w).indexOf(EN0) < 0 && appTxt(w).indexOf(VI0) >= 0);
  clickMode(w, "dual");
  check("truyen VOA ve song ngu: ca hai hien lai", appTxt(w).indexOf(EN0) >= 0 && appTxt(w).indexOf(VI0) >= 0);
  /* (e) nho lua chon: chon orig, roi man, mo lai van giu */
  clickMode(w, "orig");
  check("truyen VOA state.subMode nho duoc orig", w.eval("state.subMode") === "orig", w.eval("state.subMode"));
  check("truyen VOA localStorage luu duoc orig", (function () { try { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1")).subMode; } catch (e) { return "?"; } })() === "orig");
  w.eval("openLesson({type:'story', idx: vIdx.read});");
  await wait(30);
  check("truyen VOA mo lai van giu che do orig", activeMode(w) === "orig" && appTxt(w).indexOf(VI0) < 0 && appTxt(w).indexOf(EN0) >= 0);
  clickMode(w, "dual");

  /* ===== 2. Podcast — video VOA (EN) ===== */
  w.eval("openLesson({type:'podcast', idx: vIdx.speak});");
  await wait(30);
  check("podcast VOA co cong tac 3 che do phu de", subLabels(w).length === 3 && subLabels(w)[0] === "Song ngữ");
  check("podcast VOA mac dinh song ngu", appTxt(w).indexOf(EN0) >= 0 && appTxt(w).indexOf(VI0) >= 0);
  clickMode(w, "orig");
  check("podcast VOA che do goc: dich bien mat, cau goc con", appTxt(w).indexOf(VI0) < 0 && appTxt(w).indexOf(EN0) >= 0);
  clickMode(w, "vi");
  check("podcast VOA che do Viet: cau goc bien mat, dich con", appTxt(w).indexOf(EN0) < 0 && appTxt(w).indexOf(VI0) >= 0);
  clickMode(w, "dual");
  check("podcast VOA ve song ngu: ca hai hien lai", appTxt(w).indexOf(EN0) >= 0 && appTxt(w).indexOf(VI0) >= 0);

  /* ===== 3. Shadowing — video VOA (EN) ===== */
  w.eval("openLesson({type:'skillSpeak', idx: vIdx.speak});");
  await wait(30);
  click(w, "#spTheoryGo");
  await wait(30);
  check("shadowing VOA co cong tac 3 che do phu de", subLabels(w).length === 3);
  check("shadowing VOA mac dinh song ngu", appTxt(w).indexOf(EN0) >= 0 && appTxt(w).indexOf(VI0) >= 0);
  clickMode(w, "orig");
  check("shadowing VOA che do goc: dich bien mat, cau goc con", appTxt(w).indexOf(VI0) < 0 && appTxt(w).indexOf(EN0) >= 0);
  check("shadowing VOA che do goc van co nut Doc cau nay", !!w.document.querySelector("[data-splinerec]"));
  clickMode(w, "vi");
  check("shadowing VOA che do Viet: cau goc bien mat, dich con", appTxt(w).indexOf(EN0) < 0 && appTxt(w).indexOf(VI0) >= 0);
  clickMode(w, "dual");

  /* ===== 4. Cot Ban chep cua workspace — video VOA (EN) ===== */
  w.eval("openLesson({type:'workspace'});");
  await wait(30);
  check("workspace VOA co cong tac 3 che do phu de o cot Ban chep", !!w.document.querySelector("#wsTransCol [data-submode]") && subLabels(w).length === 3);
  check("workspace VOA mac dinh song ngu o cot Ban chep", txt(w, "#wsTransBody").indexOf(EN0) >= 0 && txt(w, "#wsTransBody").indexOf(VI0) >= 0);
  clickMode(w, "orig");
  check("workspace VOA che do goc: dich bien mat khoi Ban chep", txt(w, "#wsTransBody").indexOf(VI0) < 0 && txt(w, "#wsTransBody").indexOf(EN0) >= 0);
  clickMode(w, "vi");
  check("workspace VOA che do Viet: cau goc bien mat khoi Ban chep", txt(w, "#wsTransBody").indexOf(EN0) < 0 && txt(w, "#wsTransBody").indexOf(VI0) >= 0);
  clickMode(w, "dual");
  check("workspace VOA ve song ngu: ca hai hien lai o Ban chep", txt(w, "#wsTransBody").indexOf(EN0) >= 0 && txt(w, "#wsTransBody").indexOf(VI0) >= 0);
  check("workspace VOA nut An/Hien ban chep van hoat dong", (function () { click(w, "#wsTransToggle"); const hidden = w.document.querySelector("#wsTransBody").style.display === "none"; click(w, "#wsTransToggle"); return hidden && w.document.querySelector("#wsTransBody").style.display !== "none"; })());

  /* ===== 5. Podcast — video ZH (zh-e10) ===== */
  const ZH0 = "嗨，小爱，最近怎么样？";
  const ZHVI0 = "Chào Tiểu Ái, dạo này thế nào?";
  w.eval("var zhIdx = videoLinesEnsure('zh-e10'); openLesson({type:'podcast', idx: zhIdx.speak});");
  await wait(30);
  check("podcast ZH co cong tac 3 che do phu de", subLabels(w).length === 3);
  check("podcast ZH mac dinh song ngu", appTxt(w).indexOf(ZH0) >= 0 && appTxt(w).indexOf(ZHVI0) >= 0);
  clickMode(w, "orig");
  check("podcast ZH che do goc: dich bien mat, cau goc con", appTxt(w).indexOf(ZHVI0) < 0 && appTxt(w).indexOf(ZH0) >= 0);
  clickMode(w, "vi");
  check("podcast ZH che do Viet: cau goc bien mat, dich con", appTxt(w).indexOf(ZH0) < 0 && appTxt(w).indexOf(ZHVI0) >= 0);
  clickMode(w, "dual");

  /* ===== 6. Podcast — video TP (tp-e10) ===== */
  const TP0 = "여보세요?";
  const TPVI0 = "A-lô?";
  w.eval("var tpIdx = videoLinesEnsure('tp-e10'); openLesson({type:'podcast', idx: tpIdx.speak});");
  await wait(30);
  check("podcast TP co cong tac 3 che do phu de", subLabels(w).length === 3);
  check("podcast TP mac dinh song ngu", appTxt(w).indexOf(TP0) >= 0 && appTxt(w).indexOf(TPVI0) >= 0);
  clickMode(w, "orig");
  check("podcast TP che do goc: dich bien mat, cau goc con", appTxt(w).indexOf(TPVI0) < 0 && appTxt(w).indexOf(TP0) >= 0);
  clickMode(w, "vi");
  check("podcast TP che do Viet: cau goc bien mat, dich con", appTxt(w).indexOf(TP0) < 0 && appTxt(w).indexOf(TPVI0) >= 0);
  clickMode(w, "dual");
  check("podcast TP ve song ngu: ca hai hien lai", appTxt(w).indexOf(TP0) >= 0 && appTxt(w).indexOf(TPVI0) >= 0);

  console.log("TONG V156 DUAL SUBTITLES: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("CRASH", e && e.stack || e); process.exit(2); });
