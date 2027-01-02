// test_v289_track5_views.js — pin hanh vi track 5 (Lop IELTS 0-3, Daily Vocabulary WEEK 1–3; cap nhat v305 dryrun).
// Can cu: scratch-v288/track5/ARCH_MAP.md §1.3/§3.3/§5 + probe_t5_smoke.js (C2, 47 PASS 09/12/2026).
// Phu: nut track t5 + chuyen track khong loi; 4 view t5 render; roadmap 5 chang/70 buoc;
// home "Buoc tiep theo" dung (p0 -> g0 -> c0 o cong 80%); 3 bai tranh du hotspot 15/14/11,
// tra loi dung +1, sai hien dap an dung; SRS t5DueCards/t5DueCount (the EN khong lot vao t5);
// 4 track cu van render binh thuong (home/roadmap moi track).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v289_track5_views.js
//   tai ~/workspace/ielts-rebuild/.
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 300)); } else { console.log("PASS:", name); } }
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const picSrc = fs.readFileSync(path.join(DIR, "track5-pic.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const doc = w.document;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.Audio = function () { this.play = function () {}; this.pause = function () {}; };
let loadErr = null;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + g71Src + "\n" + picSrc + "\n" + inlines);
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const ev = (s) => { try { return w.eval(s); } catch (e) { return "ERR:" + String(e && e.message).slice(0, 120); } };
const q = (sel, root) => (root || doc).querySelector(sel);
const qa = (sel, root) => Array.from((root || doc).querySelectorAll(sel));
const click = (el) => { if (!el) return false; el.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); return true; };
const appHTML = () => { const a = q("#app"); return a ? a.innerHTML : ""; };
const appText = () => { const a = q("#app"); return a ? a.textContent : ""; };
function goTab(track, tab) {
  return ev("landingBypass=true; state.track='" + track + "'; state.trackChosen=true; state.onboardingDone=true; saveState(); curTab='" + tab + "'; curLesson=null; render(); 'ok'"); /* PIN-B3 v304 S1: onboarding 1 man chan home/tab — dat onboardingDone trong goTab */
}

/* ---------- A. Chuyen sang track t5 ---------- */
check("A1 bam nut trackSwitch t5 tren man EN -> state.track='t5', home T5 render",
  (function () {
    goTab("en", "home");
    const btn = q('[data-track-switch="t5"]');
    if (!btn) return false;
    if (!click(btn)) return false;
    return ev("state.track") === "t5" && appText().indexOf("Lớp IELTS 0–3") >= 0;
  })(), "track=" + ev("state.track"));
check("A2 chuyen track t5 khong loi JS (render tra ve ok, #app co noi dung)",
  goTab("t5", "home") === "ok" && appHTML().length > 500);

/* ---------- B. 4 view t5 render ---------- */
check("B1 home T5: chao moi + nut bat dau (nguoi moi: #t5EntryWelcome) hoac nut hoc tiep (nguoi cu: #t5NextCard)",
  goTab("t5", "home") === "ok" && appText().indexOf("Lớp IELTS 0–3") >= 0 &&
  (!!q("#t5EntryWelcome") || !!q("#t5NextCard")) &&
  (appText().indexOf("Bắt đầu học") >= 0 || appText().indexOf("Học tiếp") >= 0),
  "entry=" + !!q("#t5EntryWelcome") + " next=" + !!q("#t5NextCard"));
check("B2 roadmap T5: WEEK 1 + WEEK 2 + WEEK 3 + WEEK 4 + WEEK 5 + ÔN TẬP ×4, dung 99 nut buoc, cup 0/5 (SUA v304 S1: tuan khong phai hien tai thu thanh details nap luoi — mo truoc roi moi dem; v305: them WEEK 3; W2 v315: them WEEK 4 + on tap; SUA 25/12 v317 W2-L5: them WEEK 5; SUA 28/12 W2-L6: them on tap Hobbies 6 buoc; SUA 31/12 W2-L7/L8: them on tap thi hien tai 3 buoc + on tap House & Home 10 buoc)",
  goTab("t5", "roadmap") === "ok" && appText().indexOf("WEEK 1") >= 0 &&
  appText().indexOf("WEEK 2") >= 0 && appText().indexOf("WEEK 3") >= 0 && appText().indexOf("WEEK 4") >= 0 && appText().indexOf("WEEK 5") >= 0 && appText().indexOf("ÔN TẬP") >= 0 && (function () { Array.from(w.document.querySelectorAll("[data-lazy-t5week]")).forEach(function (d) { if (!d.open) { d.open = true; d.dispatchEvent(new w.Event("toggle")); } }); return true; })() && qa("[data-t5step]").length === 99 &&
  appText().indexOf("Đã qua 0/5 kiểm tra cuối tuần") >= 0,
  "nut buoc=" + qa("[data-t5step]").length);
check("B3 practice T5: du 5 nhom G1-G5 + 3 nut tranh + link AI 1 dong sang tab Native (SUA v304 S2: bo G6, thay bang #s2AiLink/#s2AiGo; SUA 13/12 v300 N4: 3 nut tranh (G1) bi park luc mo tab — mo het cum truoc roi moi kiem)",
  goTab("t5", "practice") === "ok" && (function () { ["G1", "G2", "G3", "G4", "G5"].forEach(function (g6) { var c = q('[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); return true; })() && qa("[data-g6]").length === 5 &&
  !!q("#t5PicRoomBtn") && !!q("#t5PicClothesBtn") && !!q("#t5PicPrepBtn") &&
  !!q("#s2AiLink") && !!q("#s2AiGo") && !q("#tutorCardt5") && !q('[data-g6="G6"]') &&
  (function () { var b = q("#s2AiGo"); if (!b) return false; b.click(); return ev("curTab") === "native"; })(),
  "G=" + qa("[data-g6]").length);
check("B4 review T5: tieu de + trang thai rong dung",
  goTab("t5", "review") === "ok" && appText().indexOf("Ôn tập · Lớp IELTS 0–3") >= 0 &&
  appText().indexOf("Chưa có gì để ôn") >= 0);

/* ---------- C. 3 bai tranh: hotspot + cham diem ---------- */
check("C1 tranh phong khach (x6): du 15 hotspot + anh t5-room.png",
  (function () { ev("t5OpenStep('x6','practice')"); return qa(".t5pic-hotspot").length === 15 &&
    (q(".t5pic-stage img") || { getAttribute: function () { return ""; } }).getAttribute("src") === "assets/track5/t5-room.png"; })(),
  "hotspot=" + qa(".t5pic-hotspot").length);
check("C2 tranh phong khach: tra loi dung 1 cau -> diem 1/15 + feedback 'Đúng rồi'",
  (function () {
    ev("t5OpenStep('x6','practice')");
    const hs = qa(".t5pic-hotspot")[0]; if (!click(hs)) return false;
    const qtext = (q(".t5pic-qtext") || { textContent: "" }).textContent;
    const item = ev("T5_EX[6].items").find(function (it) { return qtext.indexOf(it.q) >= 0; });
    if (!item) return false;
    const opt = qa(".t5pic-opt").find(function (o) { return o.dataset.value === item.a; });
    if (!opt || !click(opt)) return false;
    const sc = (q(".t5pic-score") || { textContent: "" }).textContent;
    const fb = (q(".t5pic-feedback") || { textContent: "" }).textContent;
    return sc.indexOf("1 / 15") >= 0 && fb.indexOf("Đúng rồi") >= 0;
  })(), "score=" + (q(".t5pic-score") || { textContent: "?" }).textContent);
check("C3 tranh phong khach: tra loi sai -> feedback 'Chưa đúng' + hien dap an dung",
  (function () {
    ev("t5OpenStep('x6','practice')");
    const hs = qa(".t5pic-hotspot")[1]; if (!click(hs)) return false;
    const qtext = (q(".t5pic-qtext") || { textContent: "" }).textContent;
    const item = ev("T5_EX[6].items").find(function (it) { return qtext.indexOf(it.q) >= 0; });
    if (!item) return false;
    const wrong = qa(".t5pic-opt").find(function (o) { return o.dataset.value !== item.a; });
    if (!wrong || !click(wrong)) return false;
    const fb = (q(".t5pic-feedback") || { textContent: "" }).textContent;
    return fb.indexOf("Chưa đúng") >= 0 && fb.indexOf("Đáp án đúng là") >= 0 && fb.indexOf(item.a) >= 0;
  })(), "fb=" + (q(".t5pic-feedback") || { textContent: "?" }).textContent.slice(0, 120));
check("C4 tranh quan ao (x9): du 14 hotspot + anh t5-clothes.png",
  (function () { ev("t5OpenStep('x9','practice')"); return qa(".t5pic-hotspot").length === 14 &&
    (q(".t5pic-stage img") || { getAttribute: function () { return ""; } }).getAttribute("src") === "assets/track5/t5-clothes.png"; })(),
  "hotspot=" + qa(".t5pic-hotspot").length);
check("C5 tranh gioi tu (practice lazy): du 11 hotspot, hotspot dau 'in' o 12%/18%",
  (function () {
    goTab("t5", "practice");
    /* SUA 13/12 v300 N4: nut tranh gioi tu #t5PicPrepBtn o cum G1 bi park — mo cum truoc roi moi bam. */
    ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = q('[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
    if (!click(q("#t5PicPrepBtn"))) return false;
    if (qa("#t5PicPrepBox .t5pic-hotspot").length !== 11) return false;
    const hs0 = qa("#t5PicPrepBox .t5pic-hotspot")[0];
    return hs0.style.left === "12%" && hs0.style.top === "18%";
  })(), "prep=" + qa("#t5PicPrepBox .t5pic-hotspot").length);

/* ---------- D. SRS: t5DueCards / t5DueCount, the EN khong lot vao t5 ---------- */
check("D1 t5DueCards chay duoc, ban dau 0 the den han (chua gap the nao)",
  ev("t5DueCards().length") === 0);
check("D2 the t5 box 1 den han qua (t5:v0:0) -> t5DueCards thay 1, dung khoa t5:",
  (function () {
    ev("state.cards['t5:v0:0']={box:1,due:'2000-01-01'}; state.cards['t5:v0:1']={box:2,due:'2999-01-01'};");
    const d = ev("t5DueCards()");
    return d && d.length === 1 && d[0].key === "t5:v0:0";
  })(), JSON.stringify(ev("t5DueCards().map(function(x){return x.key;})")));
check("D3 the EN (s0:0) den han KHONG lot vao t5DueCards",
  (function () {
    ev("state.cards['s0:0']={box:1,due:'2000-01-01'};");
    const d = ev("t5DueCards()");
    return d && d.length === 1 && d.every(function (x) { return x.key.indexOf("t5:") === 0; });
  })(), JSON.stringify(ev("t5DueCards().map(function(x){return x.key;})")));
check("D4 t5DueCount().cards = t5DueCards().length; dueCountAll('t5').cards khop",
  ev("t5DueCount().cards") === ev("t5DueCards().length") &&
  ev("dueCountAll('t5').cards") === ev("t5DueCards().length") &&
  ev("dueCountAll('t5').total") === ev("dueCountAll('t5').hard") + ev("dueCountAll('t5').cards") + ev("dueCountAll('t5').pron"),
  JSON.stringify(ev("dueCountAll('t5')")));
check("D5 the t5 box>=5 duoc dem 'da thuoc' (t5KnownCount), the EN box 5 khong dem",
  (function () {
    ev("state.cards['t5:v0:2']={box:5,due:'2000-01-01'}; state.cards['s0:1']={box:5,due:'2000-01-01'};");
    return ev("t5KnownCount()") === 1 && ev("trackKnownCards89()") >= 0;
  })(), "t5Known=" + ev("t5KnownCount()"));
check("D6 t5FreshCards: the da gap khong con la the moi (211 - so the da gap) (SUA 23/12 v315 W3-E: 177->180; SUA 25/12 v317 W2-L5: 180->195; SUA 31/12 W2-L7/L8: 195->211)",
  ev("t5FreshCards().length") === 211 - 3, "fresh=" + ev("t5FreshCards().length"));

/* ---------- E. 4 track cu van render binh thuong ---------- */
[["en", "Band 0 → Band 1,0", "IELTS"], ["zh", "HSK", "HSK"], ["tc", "TOEIC", "TOEIC"], ["tp", "TOPIK", "TOPIK"]].forEach(function (t) { /* SUA 23/12 v315 F5b: marker home EN 'Band 0 → Band 2,0' -> 'Band 0 → Band 1,0' do ban do 14->18 chang, chang ke Band 0 la Band 1,0 (yourJourneyInfo('en').next='Band 1,0'). SUA v304 S1: marker home EN doi '44 âm' -> 'Band 0 → Band 2,0' (dong tien do 1 dong homeProgressLine) — '44 âm' chi con o nut chao mung nguoi moi that; muc D cua file nay seed the (state.cards non-empty) nen isNewUser()=false, home hien the tiep theo 'Kiem tra trinh do dau vao' thay vi man chao mung; dong tien do on dinh ca 2 trang thai. SUA 13/12 v300 B: EN home/roadmap #app khong con nut chuyen track 'Tiếng Anh · IELTS' (doi sang sidebar #sbTrackSwitch). */
  check("E-home-" + t[0] + " render binh thuong", goTab(t[0], "home") === "ok" && appText().indexOf(t[1]) >= 0);
  check("E-roadmap-" + t[0] + " render binh thuong", goTab(t[0], "roadmap") === "ok" && appText().indexOf(t[2]) >= 0);
});

/* ---------- F. Home "Buoc tiep theo" dung (lam cuoi vi doi state.t5Done) ---------- */
check("F1 trang moi: t5NextStep = p0 (44 am) + home nguoi cu hien <h2> dung ten buoc p0",
  (function () {
    ev("state.t5Done={}; state.t5EntryPlaced=null; state.t5EntrySkipped=true;");
    const n = ev("t5NextStep()");
    if (!n || n.id !== "p0") return false;
    goTab("t5", "home");
    const h2 = q("#t5NextCard h2");
    return !!h2 && h2.textContent === n.meta.title;
  })(), "next=" + JSON.stringify(ev("t5NextStep()")) + " h2=" + ((q("#t5NextCard h2") || {}).textContent || "?"));
check("F2 xong p0 -> buoc tiep theo la g0 + home hien <h2> dung ten buoc g0",
  (function () {
    ev("t5MarkDone('p0')");
    const n = ev("t5NextStep()");
    if (!n || n.id !== "g0") return false;
    goTab("t5", "home");
    const h2 = q("#t5NextCard h2");
    return !!h2 && h2.textContent === n.meta.title;
  })(), "next=" + JSON.stringify(ev("t5NextStep()")) + " h2=" + ((q("#t5NextCard h2") || {}).textContent || "?"));
check("F3 xong 80% buoc hoc WEEK 1 -> buoc tiep theo chuyen sang kiem tra c0",
  (function () {
    // WEEK 1 co 13 buoc hoc + c0; can >= ceil(0.8*13)=11 buoc hoc (p0 da xong o F2)
    ["g0", "v0", "x0", "g1", "x1", "g2", "v1", "x2", "g3", "x3"].forEach(function (id) { ev("t5MarkDone('" + id + "')"); });
    const n = ev("t5NextStep()");
    return n && n.id === "c0";
  })(), "next=" + JSON.stringify(ev("t5NextStep()")));

console.log("TONG " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
