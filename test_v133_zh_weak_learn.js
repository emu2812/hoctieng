/* v133: VA NUT "HOC NGAY" ZH KHONG MO DUOC BAI AM NGOAI BO CHAN DOAN.
   - Nguyen nhan goc: pronWeakData(track) lay target TU DU LIEU CHAN DOAN
     luu san (pd.scores/pd.weak). Muc weak co target:null (vd sym ngoai bo
     chan doan nhu "thanh 5", du lieu cu) thi sound giu target:null; nut
     [data-pd-weak-learn] o pronWeakWire chi goi pronDiagLearn khi s.target
     co gia tri (if (s && s.target)) nen bam khong mo gi — curLesson=null.
     Ham pronWeakSymInfo (va v131) thi dung, nhung duong nut bam that khong
     di qua no khi target da luu la null.
   - Sua tai goc (pronWeakData/add): target thieu thi giai quyet ngay qua
     pronWeakSymInfo(track, sym). ZH ngoai bo chan doan -> {kind:"zhPron"}
     (mo ban do am ZH), KHONG bao gio roi ve ban do 44 am EN. Chi thay doi
     khi target luu san thieu; muc co target san giu nguyen.
   - Probe nay di bang DUONG NGUOI DUNG THAT (gieo state nhu probe kd,
     render, switchTrack zh, clickTab practice, bam nut that) + goi thang ham.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v133_zh_weak_learn.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

// ---------- A. Tinh: code sua + cache ----------
check("A1-fix co trong pronWeakData/add", idx.indexOf("v133: muc chan doan co the luu target null") >= 0 && idx.indexOf("if (!target) { var info = pronWeakSymInfo(track, sym);") >= 0);
check("A2-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A3-khong con 'ielts-cache-v132' o 3 file", cnt(idx, "ielts-cache-v132") === 0 && cnt(cn, "ielts-cache-v132") === 0 && cnt(sw, "ielts-cache-v132") === 0);
check("A4-khong chuoi cam 'Wav2Vec2' o index.html", cnt(idx, "Wav2Vec2") === 0);
check("A5-M2 da sua (SUA v138): '4–5 tiêu chí' = 0, dung 'AI chấm 4 tiêu chí'", cnt(idx, "4–5 tiêu chí") === 0 && cnt(idx, "AI chấm 4 tiêu chí") >= 1);
check("A6-cau SRS v132 van dung 1 lan", cnt(idx, "làm sai thì nấc giữ nguyên, chuỗi đúng liên tiếp về 0, hẹn ôn lại ngày mai") === 1);

// ---------- B. Nap web vao jsdom (nhu probe kd) ----------
const htmlSrc = idx;
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = cn;
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
check("B0-web nap khong loi eval", evalErr === "", evalErr);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
/* SUA 13/12 v300 N4: the Am yeu o cum Luyen tap bi park luc mo tab — mo het 6 cum
   truoc roi moi tim nut/chip ben trong. Dong cum khong park lai. */
function openAllPracticeClusters() {
  ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) {
    var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]');
    if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); }
  });
}
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
function goBack() {
  const b = d.querySelector('[data-back], #backBtn, .back-btn');
  if (b) { b.click(); return true; }
  try { w.eval("curLesson=null; render();"); return true; } catch (e) { return false; }
}
function curLessonStr() { try { return JSON.stringify(w.eval("curLesson")); } catch (e) { return "ERR:" + e.message; } }

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) {}
  await sleep(50);

  // ---------- B. Goi thang ham (tuong duong D2 probe v131) ----------
  const info5 = ev("pronWeakSymInfo('zh','thanh 5')");
  check("B1-truc tiep pronWeakSymInfo('thanh 5') -> zhPron, khong ph", info5 && info5.target && info5.target.kind === "zhPron", JSON.stringify(info5));
  const info3 = ev("pronWeakSymInfo('zh','thanh 3')");
  check("B2-truc tiep pronWeakSymInfo('thanh 3') -> zhPron/thanh 3", info3 && info3.target && info3.target.kind === "zhPron" && info3.target.sym === "thanh 3", JSON.stringify(info3));

  // ---------- C. Duong nguoi dung that (gieo state nhu probe kd) ----------
  ev("state.pronDiag = state.pronDiag || {}; state.pronDiag.zh = {weak:[{sym:'thanh 5', symVi:'thanh 5 — âm ngoài bộ chẩn đoán', target:null}], scores:[{sym:'thanh 5', score:0, w:'?', show:'?', read:'', vi:''}]}; state.wordPron = state.wordPron || {}; state.wordPron['zh:你好'] = {ai:50, sym:'thanh 3', word:'你好', date: todayStr()}; state.wordPron['zh:中国'] = {ai:30, sym:'zh', word:'中国', date: todayStr()}; saveState(); render();");
  await sleep(60);
  // C0: tang du lieu — target cua thanh 5 da duoc giai quyet ngay trong pronWeakData
  const d0 = ev("pronWeakData('zh')");
  const s5 = d0 && d0.sounds ? d0.sounds.filter(function (s) { return s.sym === "thanh 5"; })[0] : null;
  check("C0-pronWeakData('zh') thanh 5 co target zhPron (khong null)", !!(s5 && s5.target && s5.target.kind === "zhPron"), JSON.stringify(s5 && s5.target));
  const s3 = d0 && d0.sounds ? d0.sounds.filter(function (s) { return s.sym === "thanh 3"; })[0] : null;
  check("C0b-pronWeakData('zh') thanh 3 co target zhPron/thanh 3", !!(s3 && s3.target && s3.target.kind === "zhPron" && s3.target.sym === "thanh 3"), JSON.stringify(s3 && s3.target));

  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am ZH (#trackPhHubWeak, mo details truoc khi dung) — do that /tmp/probe_pins2e.js: hub co "thanh 5" + "你好", 3 nut "Học ngay", chip 你好. */
  switchTrack("zh"); await sleep(60); w.eval("openLesson({type:'zhPron'})"); await sleep(80);
  (function () { var dd = q("#trackPhHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  const zhWeakTxt = appText();
  check("C1-the Am yeu hien thanh 5 + tu con sai 你好", zhWeakTxt.indexOf("thanh 5") >= 0 && zhWeakTxt.indexOf("你好") >= 0);
  const weakBtns = qa("#zhPronWeakCard [data-pd-weak-learn]");
  check("C2-co >= 2 nut Hoc ngay trong the Am yeu ZH", weakBtns.length >= 2, "so nut=" + weakBtns.length);
  if (weakBtns.length) { weakBtns[0].click(); await sleep(80); }
  const cl1 = curLessonStr();
  check("C3-bam Hoc ngay thanh 5 mo bai am ZH (khong null, khong EN)", cl1.indexOf('"type":"zhPron"') >= 0, "curLesson=" + cl1.slice(0, 160));
  goBack(); await sleep(60);

  // C4: Hoc ngay thanh 3 van mo dung bai am thanh 3
  /* SUA 14/12 v300 vong 2 (funcsep F3): nhu tren — the Am yeu ZH o hub bai phat am ZH. */
  switchTrack("zh"); await sleep(60); w.eval("openLesson({type:'zhPron'})"); await sleep(80);
  (function () { var dd = q("#trackPhHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 3';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 3' de Hoc ngay mo dung bai am */
  const weakBtns2 = qa("#zhPronWeakCard [data-pd-weak-learn]");
  let clickedThanh3 = false;
  for (const b of weakBtns2) {
    const row = b.closest(".weak-sound");
    if (row && norm(row.textContent).indexOf("thanh 3") >= 0) { b.click(); clickedThanh3 = true; break; }
  }
  await sleep(80);
  const cl3 = curLessonStr();
  check("C4-bam Hoc ngay thanh 3 mo zhPron/thanh 3", clickedThanh3 && cl3.indexOf('"type":"zhPron"') >= 0 && cl3.indexOf("thanh 3") >= 0, "clicked=" + clickedThanh3 + " curLesson=" + cl3.slice(0, 160));
  goBack(); await sleep(60);

  // C5: chip tu con sai van mo man chi tiet am tiet
  /* SUA 14/12 v300 vong 2 (funcsep F3): nhu tren — the Am yeu ZH o hub bai phat am ZH. */
  switchTrack("zh"); await sleep(60); w.eval("openLesson({type:'zhPron'})"); await sleep(80);
  (function () { var dd = q("#trackPhHubWeak"); if (dd && !dd.open) { dd.open = true; dd.dispatchEvent(new w.Event("toggle")); } })();
  await sleep(60);
  const chip = q('#zhPronWeakCard [data-elsa-word="你好"]');
  check("C5-chip tu con sai 你好 co trong the Am yeu", !!chip);
  if (chip) { chip.click(); await sleep(80); }
  const clc = curLessonStr();
  check("C6-bam chip 你好 mo man chi tiet am tiet", clc.indexOf('"type":"sylDetail"') >= 0, "curLesson=" + clc.slice(0, 160));
  goBack(); await sleep(60);

  // ---------- D. Chong hoi quy: target luu san giu nguyen (EN) ----------
  ev("state.pronDiag = state.pronDiag || {}; state.pronDiag.en = {weak:[{sym:'θ', symVi:'âm /θ/', target:{kind:'ph', sym:'θ'}}], scores:[{sym:'θ', score:0, w:'think', show:'think', read:'think', vi:'nghĩ'}]}; saveState(); render();");
  await sleep(60);
  const de = ev("pronWeakData('en')");
  const se = de && de.sounds ? de.sounds.filter(function (s) { return s.sym === "θ"; })[0] : null;
  check("D1-target luu san cua EN giu nguyen (ph/θ)", !!(se && se.target && se.target.kind === "ph" && se.target.sym === "θ"), JSON.stringify(se && se.target));

  console.log("\nTONG V133 ZH WEAK LEARN: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e.message); process.exit(1); });