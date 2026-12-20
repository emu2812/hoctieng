/* Probe v215 (5d) — kiem chung DO KHO CHUNG (DiffAdj) SAU khi ap dung.
   Chay trong thu muc nay (ban sao da ap):
   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_h_diff.js
   Can co: config.js, content.js, content-new.js (ban DA ap), index.html,
   g71_*.js. Du lieu kiem: ket qua luyen mau CO DINH trong probe.
   Khong day live. Khong sua file goc. Khong sua test_kd_*.js. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71 = fs.readdirSync(BASE).filter(function (f) { return /^g71_.*\.js$/.test(f); }).sort();
const g71Src = g71.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n;\n");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;\n" + g71Src + "\n;window.__CONTENT = (typeof CONTENT !== 'undefined' ? CONTENT : null);"); }
catch (e) { evalOk = false; evalErr = e.message; }

const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function appText() { return norm(app ? app.textContent : ""); }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); return true; }
function clickQuizOpt(i) {
  const b = qa("#quizBox .q-opt").filter(function (x) { return +x.dataset.i === i; })[0];
  if (!b) return false; b.click(); return true;
}
function clickNext() { const n = q("#quizNext"); if (!n) return false; n.click(); return true; }
function curQ() {
  const l = ev("curLesson");
  if (!l) return null;
  const qi = l.qi || 0;
  if (l.qs) return l.qs[qi] || null;
  return null;
}
function answerQuiz(correct) {
  const qq = curQ();
  if (!qq) return false;
  const opts = qq.o || qq.options;
  if (opts) {
    const a = qq.a;
    if (correct) { if (!clickQuizOpt(a)) return false; }
    else {
      if (!clickQuizOpt((a + 1) % opts.length)) return false;
      if (!clickQuizOpt(a)) return false;
    }
  } else {
    const ans = String(qq.answer || "").split("|")[0];
    if (!ans) return false;
    let inp = q("#quizInp");
    if (!inp) return false;
    inp.value = correct ? ans : "zzz-khong-dung";
    let send = q("#quizSend"); if (!send) return false; send.click();
    if (!correct) {
      inp = q("#quizInp"); if (!inp) return false;
      inp.value = ans; send = q("#quizSend"); if (!send) return false; send.click();
    }
  }
  return clickNext();
}
function clickBtnByText(txt) {
  const b = qa("button").filter(function (x) { return x.textContent.indexOf(txt) >= 0; })[0];
  if (!b) return false; b.click(); return true;
}
function openMix60FromFilter() {
  const sel = q("#pfSkill"); if (!sel) return false;
  sel.value = "Đọc";
  const go = q("#pfGo"); if (!go) return false;
  go.click();
  return true;
}
function clickPfBtn(txt) {
  const b = qa("#pfResults button").filter(function (x) { return x.textContent.indexOf(txt) >= 0; })[0];
  if (!b) return false; b.click(); return true;
}
function diffKeys() { const v = ev("Object.keys(state.diffAdj || {})"); return Array.isArray(v) ? v.slice().sort() : []; }
function resetDiff() { ev("state.diffAdj = {}; state.mixAdj = {}; saveState();"); }

(async function () {
  check("HARNESS eval xong, ham DiffAdj_* co mat",
    evalOk && ev("typeof DiffAdj_record") === "function" && ev("typeof DiffAdj_get") === "function"
    && ev("typeof DiffAdj_setManual") === "function" && ev("typeof DiffAdj_noteHTML") === "function"
    && ev("typeof DiffAdj_eligible") === "function" && ev("typeof DiffAdj_recordZh") === "function",
    evalErr);
  if (!evalOk) { console.log("TONG V215-H DIFF: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail)); process.exit(1); }
  check("HARNESS ban ap co dinh danh v215 (5d)", htmlSrc.indexOf("DiffAdj_record") >= 0 && htmlSrc.indexOf("v215 (5d)") >= 0);

  // ---------- H1. Nguong + kep (ham thuan, khong can state) ----------
  check("H1a nguong: 64 -> -1, 65 -> 0, 75 -> 0, 76 -> +1",
    ev("DiffAdj_step(64)") === -1 && ev("DiffAdj_step(65)") === 0 && ev("DiffAdj_step(75)") === 0 && ev("DiffAdj_step(76)") === 1);
  check("H1b nguong: 0 -> -1, 100 -> +1, NaN -> 0",
    ev("DiffAdj_step(0)") === -1 && ev("DiffAdj_step(100)") === 1 && ev("DiffAdj_step(NaN)") === 0);
  check("H1c kep: clamp(3)=2, clamp(-3)=-2, clamp(0)=0",
    ev("DiffAdj_clamp(3)") === 2 && ev("DiffAdj_clamp(-3)") === -2 && ev("DiffAdj_clamp(0)") === 0);
  check("H1d nhan tieng Viet: -2 rat de, 0 vua suc, +2 rat kho",
    ev("DiffAdj_label(-2)") === "đang ở mức rất dễ" && ev("DiffAdj_label(-1)") === "đang ở mức dễ hơn"
    && ev("DiffAdj_label(0)") === "đang ở mức vừa sức" && ev("DiffAdj_label(1)") === "đang ở mức khó hơn"
    && ev("DiffAdj_label(2)") === "đang ở mức rất khó");

  // ---------- H2. Kho luu: kep +-2, rieng tung ky nang, chinh tay, di tru U5 ----------
  resetDiff();
  check("H2a nguoi cu chua co nac: bat dau 0 (moi track/ky nang)",
    ev("DiffAdj_get('en','read').shift") === 0 && ev("DiffAdj_get('tc','listen').shift") === 0
    && ev("DiffAdj_get('tp','write').shift") === 0 && ev("DiffAdj_get('zh','grammar').shift") === 0);
  ev("DiffAdj_record('tp','write',100); DiffAdj_record('tp','write',100); DiffAdj_record('tp','write',100);");
  check("H2b kep tren: 3 lan 100% chi len +2 (khong len +3)",
    ev("DiffAdj_get('tp','write').shift") === 2, JSON.stringify(ev("state.diffAdj['tp:write']")));
  ev("DiffAdj_record('tp','write',0); DiffAdj_record('tp','write',0); DiffAdj_record('tp','write',0); DiffAdj_record('tp','write',0); DiffAdj_record('tp','write',0);");
  check("H2c kep duoi: 5 lan 0% chi xuong -2 (khong xuong -3)",
    ev("DiffAdj_get('tp','write').shift") === -2);
  resetDiff();
  ev("DiffAdj_record('en','listen',100);");
  check("H2d rieng tung ky nang: Nghe EN +1, Doc EN va Doc ZH van 0",
    ev("DiffAdj_get('en','listen').shift") === 1 && ev("DiffAdj_get('en','read').shift") === 0
    && ev("DiffAdj_get('zh','read').shift") === 0 && ev("DiffAdj_get('en','listen').lastPct") === 100);
  ev("DiffAdj_record('en','listen',50);");
  check("H2e rieng tung ky nang: Nghe EN 50% -> ve 0, Doc EN van 0",
    ev("DiffAdj_get('en','listen').shift") === 0 && ev("DiffAdj_get('en','read').shift") === 0);
  const m1 = ev("DiffAdj_setManual('en','listen',1)");
  check("H2f chinh tay +1: shift 1, manual true, lastPct giu nguyen",
    m1 && m1.shift === 1 && m1.manual === true, JSON.stringify(m1));
  ev("DiffAdj_setManual('en','listen',1); DiffAdj_setManual('en','listen',1);");
  check("H2g chinh tay kep: +1 lien tuc dung o +2",
    ev("DiffAdj_get('en','listen').shift") === 2);
  ev("DiffAdj_setManual('en','listen',-1);");
  check("H2h chinh tay -1: tu +2 xuong +1",
    ev("DiffAdj_get('en','listen').shift") === 1);
  check("H2i chinh tay sai track/skill: tra null, khong ghi",
    ev("DiffAdj_setManual('xx','read',1)") === null && ev("DiffAdj_record('en','nope',100)") === null);
  resetDiff();
  ev("state.mixAdj = {en:{shift:-1, lastPct:50, at:1}}; saveState();");
  check("H2j di tru U5: Doc EN cu -1 duoc doc len lam nac khoi diem, Nghe van 0",
    ev("DiffAdj_get('en','read').shift") === -1 && ev("DiffAdj_get('en','read').lastPct") === 50
    && ev("DiffAdj_get('en','listen').shift") === 0);
  ev("DiffAdj_record('en','read',100);");
  check("H2k di tru U5: Doc EN 100% -> tu -1 len 0, ban sao mixAdj dong bo 0",
    ev("DiffAdj_get('en','read').shift") === 0 && ev("state.mixAdj.en.shift") === 0 && ev("state.mixAdj.en.lastPct") === 100);
  check("H2l note HTML: co ten ky nang + nut chinh tay 2 chieu + cau may goi y",
    (function () {
      const h = ev("DiffAdj_noteHTML('en','read',80)");
      return h.indexOf("Độ khó Đọc:") >= 0 && h.indexOf("khó hơn") >= 0
        && h.indexOf('data-diffadj-dec="en:read"') >= 0 && h.indexOf('data-diffadj-inc="en:read"') >= 0
        && h.indexOf("Máy chỉ gợi ý độ khó") >= 0 && h.indexOf("80%") >= 0;
    })());

  // ---------- H3. Ghi qua selfRelResultStats (engine EN): ghi dung ky nang, chan thi/dau vao ----------
  resetDiff();
  const outRead = ev("selfRelResultStats({}, [], 'read:0', 'skill', 10, 10)");
  check("H3a bai Doc EN 10/10: ghi en:read +1, man ket qua co nhan + nut chinh tay",
    ev("DiffAdj_get('en','read').shift") === 1 && String(outRead).indexOf("Độ khó Đọc:") >= 0
    && String(outRead).indexOf("khó hơn") >= 0 && String(outRead).indexOf("data-diffadj-dec") >= 0,
    String(outRead).slice(0, 200));
  const outGram = ev("selfRelResultStats({type:'grammar'}, [], 'gram0', 'practice', 6, 10)");
  check("H3b bai Ngu phap EN 6/10 (60%): ghi en:grammar -1, khong dong den en:read",
    ev("DiffAdj_get('en','grammar').shift") === -1 && ev("DiffAdj_get('en','read').shift") === 1,
    String(outGram).slice(0, 200));
  const keysBefore = diffKeys();
  ev("selfRelResultStats({type:'mockTest'}, [], 'mock:en', 'mock', 10, 10);");
  ev("selfRelResultStats({type:'entryCheck'}, [], 'entryZero', 'skill', 10, 10);");
  ev("selfRelResultStats({type:'entryFour'}, [], 'entryFour:read', 'phase', 10, 10);");
  ev("selfRelResultStats({type:'chapterTest'}, [], 'chapterTest:Band 5,0', 'phase', 10, 10);");
  ev("selfRelResultStats({}, [], 'review:Band 5,0', 'skill', 10, 10);");
  ev("selfRelResultStats({}, [], 'mixedQuiz', 'skill', 10, 10);");
  check("H3c thi thu + dau vao + kiem tra cuoi chuong + bai on tron: KHONG ghi them o nao",
    JSON.stringify(diffKeys()) === JSON.stringify(keysBefore),
    "truoc=" + JSON.stringify(keysBefore) + " sau=" + JSON.stringify(diffKeys()));
  ev("selfRelResultStats({}, [], 'read:0', 'skill', 0, 0);");
  check("H3d bai 0 cau (total=0): khong ghi (khong bi -1 oan)",
    ev("DiffAdj_get('en','read').shift") === 1);
  check("H3e eligible: gramOld (phase) duoc ghi, mock mode bi chan",
    ev("DiffAdj_eligible('gramOld:0','phase',{})") === true && ev("DiffAdj_eligible('mock:en','mock',{})") === false
    && ev("DiffAdj_eligible('read:0','skill',{type:'entryCheck'})") === false);

  // ---------- H4. Phien tron 60/20/20 qua UI that (EN) ----------
  resetDiff();
  try { const lg = q("#landGuest"); if (lg) lg.click(); const le = q("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  check("H4a vao Luyen tap", clickTab("practice"));
  await sleep(80);
  check("H4b mo phien tron qua loc Doc", openMix60FromFilter() && clickPfBtn("60/20/20"));
  await sleep(80);
  check("H4c man gioi thieu: du 3 pha + vung 65-75% + dong nac Doc (vua suc, chua co buoi truoc)",
    appText().indexOf("Pha trộn 60/20/20 là gì?") >= 0 && appText().indexOf("Pha 1 · Vừa sức (6 câu)") >= 0
    && appText().indexOf("Vùng vừa sức là 65–75%") >= 0 && appText().indexOf("Độ khó Đọc:") >= 0
    && appText().indexOf("đang ở mức vừa sức") >= 0 && appText().indexOf("Buổi trộn trước") < 0,
    appText().slice(0, 400));
  const incBtn = q('[data-diffadj-inc="en:read"]');
  check("H4d nut chinh tay co tren man gioi thieu", !!incBtn);
  if (incBtn) { incBtn.click(); await sleep(30); }
  check("H4e bam 'Kho hon mot nac' o man gioi thieu: shift len +1, nhan doi thanh 'kho hon'",
    ev("DiffAdj_get('en','read').shift") === 1 && appText().indexOf("đang ở mức khó hơn") >= 0,
    "shift=" + ev("DiffAdj_get('en','read').shift"));
  const decBtn = q('[data-diffadj-dec="en:read"]');
  if (decBtn) { decBtn.click(); await sleep(30); }
  check("H4f bam 'De hon mot nac': shift ve 0, nhan ve 'vua suc'",
    ev("DiffAdj_get('en','read').shift") === 0 && appText().indexOf("đang ở mức vừa sức") >= 0);
  q("#mix60Start").click();
  await sleep(60);
  let okMix = true;
  for (let k = 0; k < 10; k++) { if (!answerQuiz(true)) { okMix = false; break; } await sleep(35); }
  check("H4g phien 1: tra loi dung 10/10 cau", okMix);
  await sleep(60);
  check("H4h phien 1 ket qua: dung 100% + cau verdict U5 + dong nac Doc",
    appText().indexOf("bạn đúng 100%") >= 0 && appText().indexOf("Đang dễ — buổi sau sẽ khó hơn một nấc.") >= 0
    && appText().indexOf("Độ khó Đọc:") >= 0, appText().slice(0, 500));
  check("H4i phien 1: diffAdj en:read +1, ban sao mixAdj.en +1 (probe cu van doc duoc)",
    ev("DiffAdj_get('en','read').shift") === 1 && ev("state.mixAdj.en.shift") === 1 && ev("state.mixAdj.en.lastPct") === 100,
    JSON.stringify(ev("state.diffAdj['en:read']")) + " / " + JSON.stringify(ev("state.mixAdj.en")));
  const resDec = q('[data-diffadj-dec="en:read"]');
  check("H4j nut chinh tay co tren man ket qua phien tron", !!resDec);
  if (resDec) { resDec.click(); await sleep(30); }
  check("H4k bam 'De hon' o man ket qua: shift 1 -> 0, nhan ve 'vua suc', mixAdj dong bo 0",
    ev("DiffAdj_get('en','read').shift") === 0 && ev("state.mixAdj.en.shift") === 0
    && appText().indexOf("đang ở mức vừa sức") >= 0);
  check("H4l ve Luyen tap sau phien 1", clickBtnByText("Về Luyện tập"));
  await sleep(60);
  check("H4m mo lai phien tron: nho buoi truoc 100% + tang 1 nac (cau U5 nguyen van)",
    clickTab("practice") && openMix60FromFilter() && clickPfBtn("60/20/20") && (function () {
      return appText().indexOf("Buổi trộn trước bạn đúng 100%") >= 0 && appText().indexOf("đã tăng 1 nấc") >= 0;
    })(), appText().slice(0, 300));
  await sleep(60);
  q("#mix60Start").click();
  await sleep(60);
  let okMix2 = true;
  for (let k = 0; k < 5; k++) { if (!answerQuiz(true)) { okMix2 = false; break; } await sleep(35); }
  check("H4n phien 2 cau 1-5 dung", okMix2);
  for (let k = 0; k < 5; k++) { if (!answerQuiz(false)) { okMix2 = false; break; } await sleep(35); }
  check("H4o phien 2 cau 6-10 sai lan 1 roi dung", okMix2);
  await sleep(60);
  check("H4p phien 2 ket qua: dung 5/10 (50%) — Hơi khó (cau U5 nguyen van)",
    appText().indexOf("bạn đúng 50%") >= 0 && appText().indexOf("Hơi khó — buổi sau sẽ dễ hơn một nấc.") >= 0,
    appText().slice(0, 500));
  check("H4q phien 2: diffAdj en:read 0 -> -1, mixAdj.en -1",
    ev("DiffAdj_get('en','read').shift") === -1 && ev("state.mixAdj.en.shift") === -1 && ev("state.mixAdj.en.lastPct") === 50,
    JSON.stringify(ev("state.diffAdj['en:read']")));
  const bbEnd = q("#btnBack"); if (bbEnd) bbEnd.click();
  await sleep(60);

  // ---------- H5. ZH qua renderZhQuiz that (goi truc tiep duong ket thuc) ----------
  w.__zhQs = [
    { q: "ZH cau 1", o: ["A", "B", "C"], a: 0, why: "vi A." },
    { q: "ZH cau 2", o: ["A", "B", "C"], a: 1, why: "vi B." }
  ];
  w.__zhL = { qi: 2, score: 2, picked: -1, finished: false, wrong: [], recordErrors: true, zhQuizLesson: "zhRead:0", title: "Đọc ZH thử", typeLabel: "Tiếng Trung" };
  const zhErr = ev("(function(){ try { renderZhQuiz(document.querySelector('#app'), __zhL, __zhQs, function(){}, null, {hints:false}); return ''; } catch (e) { return e.message; } })()");
  check("H5a renderZhQuiz Doc ZH 2/2 chay khong loi", zhErr === "", String(zhErr));
  check("H5b ZH Doc 2/2 (100%): ghi zh:read +1, man ket qua co dong nac Doc",
    ev("DiffAdj_get('zh','read').shift") === 1 && appText().indexOf("Độ khó Đọc:") >= 0,
    "shift=" + ev("DiffAdj_get('zh','read').shift") + " :: " + appText().slice(0, 300));
  w.__zhL3 = { qi: 2, score: 1, picked: -1, finished: false, wrong: [], recordErrors: true, zhQuizLesson: "zhGram:0", title: "Ngữ pháp ZH thử", typeLabel: "Tiếng Trung" };
  const zhErr3 = ev("(function(){ try { renderZhQuiz(document.querySelector('#app'), __zhL3, __zhQs, function(){}, null, {hints:false}); return ''; } catch (e) { return e.message; } })()");
  check("H5c renderZhQuiz Ngu phap ZH 1/2 chay khong loi", zhErr3 === "", String(zhErr3));
  check("H5d ZH Ngu phap 1/2 (50%): ghi zh:grammar -1, zh:read van +1",
    ev("DiffAdj_get('zh','grammar').shift") === -1 && ev("DiffAdj_get('zh','read').shift") === 1);
  const zhKeysBefore = diffKeys();
  w.__zhL2 = { qi: 2, score: 2, picked: -1, finished: false, wrong: [], recordErrors: false, title: "Kiểm tra trình độ HSK", typeLabel: "Tiếng Trung · Xếp chặng" };
  const zhErr2 = ev("(function(){ try { renderZhQuiz(document.querySelector('#app'), __zhL2, __zhQs, function(){}, null, {hints:false}); return ''; } catch (e) { return e.message; } })()");
  check("H5e renderZhQuiz xep chang ZH chay khong loi", zhErr2 === "", String(zhErr2));
  check("H5f xep chang ZH (khong zhQuizLesson, recordErrors=false): KHONG ghi them o nao",
    JSON.stringify(diffKeys()) === JSON.stringify(zhKeysBefore),
    "truoc=" + JSON.stringify(zhKeysBefore) + " sau=" + JSON.stringify(diffKeys()));
  check("H5g skillForZh: zhPh->speak, zhGram->grammar, zhRead->read, zhListen->listen, zhWrite->write, rong->null",
    ev("DiffAdj_skillForZh({zhQuizLesson:'zhPh:tones'})") === "speak" && ev("DiffAdj_skillForZh({zhQuizLesson:'zhGram:0'})") === "grammar"
    && ev("DiffAdj_skillForZh({zhQuizLesson:'zhRead:0'})") === "read" && ev("DiffAdj_skillForZh({zhQuizLesson:'zhListen:0'})") === "listen"
    && ev("DiffAdj_skillForZh({zhQuizLesson:'zhWrite:0'})") === "write" && ev("DiffAdj_skillForZh({})") === null);

  // ---------- H6. TC qua tcWireQuiz that (scope that) ----------
  function tcRun(stepId, nCorrect) {
    w.__tcQs = [
      { q: "TC cau 1", o: ["A", "B", "C"], a: 1, why: "vi B." },
      { q: "TC cau 2", o: ["A", "B", "C"], a: 0, why: "vi A." }
    ];
    const err = ev("(function(){ try {"
      + " var wrap = document.createElement('div');"
      + " wrap.innerHTML = '<div id=\"tcScope\">' + tcQuizBlockHTML(__tcQs, 't', {hints:true}) + '</div><div class=\"row\"><button class=\"btn btn-primary\" id=\"tcFinishBtn\">Xong bài này</button></div>';"
      + " document.body.appendChild(wrap);"
      + " var scope = wrap.querySelector('#tcScope'); scope._tcQs = __tcQs;"
      + " tcWireQuiz(scope, '" + stepId + "', 'tcFinishBtn', {hints:true, lessonId:'tcRead:0', micro:{track:'tc',branch:'read',part:5}});"
      + " window.__tcWrap = wrap; return ''; } catch (e) { return e.message; } })()");
    if (err !== "") return "SETUP_ERR:" + err;
    for (let qi = 0; qi < 2; qi++) {
      const want = (qi < nCorrect) ? w.__tcQs[qi].a : ((w.__tcQs[qi].a + 1) % 3);
      const btn = qa("#tcScope .tcopt").filter(function (x) { return +x.dataset.qi === qi && +x.dataset.oi === want; })[0];
      if (!btn) return "NO_BTN qi=" + qi;
      btn.click();
    }
    return "";
  }
  ev("if(!state.tcHard) state.tcHard={}; if(!state.tpHard) state.tpHard={};");
  let tcErr = tcRun("r0", 2);
  check("H6a tcWireQuiz Doc TC 2/2 chay khong loi", tcErr === "", tcErr);
  check("H6b TC Doc 2/2 (100%): ghi tc:read +1, ghi chu nac hien canh nut Xong",
    ev("DiffAdj_get('tc','read').shift") === 1 && !!q("#tcFinishBtn") && q("#tcFinishBtn").disabled === false
    && !!d.querySelector('[data-diffadj-note="tc:read"]'),
    "shift=" + ev("DiffAdj_get('tc','read').shift"));
  ev("var tw = window.__tcWrap; if (tw && tw.parentNode) tw.parentNode.removeChild(tw);");
  const tcKeysBefore = diffKeys();
  tcErr = tcRun("m0", 2);
  check("H6c tcWireQuiz thi thu TC (m0, kind mock) 2/2: chay khong loi", tcErr === "", tcErr);
  check("H6d thi thu TC: KHONG ghi them o nao, khong co ghi chu nac",
    JSON.stringify(diffKeys()) === JSON.stringify(tcKeysBefore) && !d.querySelector('[data-diffadj-note="tc:read"]'),
    "truoc=" + JSON.stringify(tcKeysBefore) + " sau=" + JSON.stringify(diffKeys()));
  ev("var tw = window.__tcWrap; if (tw && tw.parentNode) tw.parentNode.removeChild(tw);");
  const tcMetaC0 = ev("tcStepMeta('c0')");
  if (tcMetaC0 && tcMetaC0.kind === "check") {
    const tcKeysBefore2 = diffKeys();
    tcErr = tcRun("c0", 2);
    check("H6e tcWireQuiz kiem tra cuoi chang TC (c0, kind check) 2/2: chay khong loi", tcErr === "", tcErr);
    check("H6f kiem tra cuoi chang TC: KHONG ghi them o nao",
      JSON.stringify(diffKeys()) === JSON.stringify(tcKeysBefore2),
      "truoc=" + JSON.stringify(tcKeysBefore2) + " sau=" + JSON.stringify(diffKeys()));
    ev("var tw = window.__tcWrap; if (tw && tw.parentNode) tw.parentNode.removeChild(tw);");
  } else {
    check("H6e/f kiem tra cuoi chang TC: BO QUA (meta c0 khong phai check)", true, "meta=" + JSON.stringify(tcMetaC0));
  }
  check("H6g skillFromKind: gram->grammar, pron/sandhi->speak, check/mock->null",
    ev("DiffAdj_skillFromKind('gram')") === "grammar" && ev("DiffAdj_skillFromKind('pron')") === "speak"
    && ev("DiffAdj_skillFromKind('sandhi')") === "speak" && ev("DiffAdj_skillFromKind('check')") === null
    && ev("DiffAdj_skillFromKind('mock')") === null);

  // ---------- H7. TP qua tpWireQuiz that (scope that) ----------
  function tpRun(stepId, nCorrect) {
    w.__tpQs = [
      { q: "TP cau 1", o: ["A", "B", "C"], a: 1, why: "vi B." },
      { q: "TP cau 2", o: ["A", "B", "C"], a: 0, why: "vi A." }
    ];
    const err = ev("(function(){ try {"
      + " var wrap = document.createElement('div');"
      + " wrap.innerHTML = '<div id=\"tpScope\">' + tpQuizBlockHTML(__tpQs, 't', {hints:true}) + '</div><div class=\"row\"><button class=\"btn btn-primary\" id=\"tpFinishBtn\">Xong bài này</button></div>';"
      + " document.body.appendChild(wrap);"
      + " var scope = wrap.querySelector('#tpScope'); scope._tpQs = __tpQs;"
      + " tpWireQuiz(scope, '" + stepId + "', 'tpFinishBtn', {hints:true, lessonId:'tpRead:0', micro:{track:'tp',branch:'read',part:2}});"
      + " window.__tpWrap = wrap; return ''; } catch (e) { return e.message; } })()");
    if (err !== "") return "SETUP_ERR:" + err;
    for (let qi = 0; qi < 2; qi++) {
      const want = (qi < nCorrect) ? w.__tpQs[qi].a : ((w.__tpQs[qi].a + 1) % 3);
      const btn = qa("#tpScope .tpopt").filter(function (x) { return +x.dataset.qi === qi && +x.dataset.oi === want; })[0];
      if (!btn) return "NO_BTN qi=" + qi;
      btn.click();
    }
    return "";
  }
  let tpErr = tpRun("r0", 2);
  check("H7a tpWireQuiz Doc TP 2/2 chay khong loi", tpErr === "", tpErr);
  check("H7b TP Doc 2/2 (100%): ghi tp:read +1, ghi chu nac hien canh nut Xong",
    ev("DiffAdj_get('tp','read').shift") === 1 && !!q("#tpFinishBtn") && q("#tpFinishBtn").disabled === false
    && !!d.querySelector('[data-diffadj-note="tp:read"]'),
    "shift=" + ev("DiffAdj_get('tp','read').shift"));
  ev("var tw = window.__tpWrap; if (tw && tw.parentNode) tw.parentNode.removeChild(tw);");
  const tpKeysBefore = diffKeys();
  tpErr = tpRun("m0", 2);
  check("H7c tpWireQuiz thi thu TP (m0, kind mock) 2/2: chay khong loi", tpErr === "", tpErr);
  check("H7d thi thu TP: KHONG ghi them o nao, khong co ghi chu nac",
    JSON.stringify(diffKeys()) === JSON.stringify(tpKeysBefore) && !d.querySelector('[data-diffadj-note="tp:read"]'),
    "truoc=" + JSON.stringify(tpKeysBefore) + " sau=" + JSON.stringify(diffKeys()));

  // ---------- H8. Hoi quy: chu U5 + so lan vung 65-75% khong doi ----------
  check("H8a cau verdict + cau nhay coc U5 con nguyen van",
    htmlSrc.indexOf("Hơi khó — buổi sau sẽ dễ hơn một nấc.") >= 0
    && htmlSrc.indexOf("Đang dễ — buổi sau sẽ khó hơn một nấc.") >= 0
    && htmlSrc.indexOf("Vừa sức — đúng nhịp, tốt!") >= 0
    && htmlSrc.indexOf("Chỉ gợi ý độ khó, bạn vẫn nhảy cóc tự do.") >= 0
    && htmlSrc.indexOf("Vùng vừa sức là 65–75%") >= 0);
  check("H8b so lan '65-75|65–75' trong index.html van = 5 nhu goc v214 (khong them thang moi)",
    (htmlSrc.match(/65-75|65–75/g) || []).length === 5,
    "got=" + (htmlSrc.match(/65-75|65–75/g) || []).length);
  check("H8c mix60LearnerLevel doc DiffAdj, khong doc truc tiep mixAdj nua",
    htmlSrc.indexOf("DiffAdj_get(track, \"read\").shift") >= 0
    && htmlSrc.indexOf("((state.mixAdj || {})[track] || {}).shift") < 0);
  check("H8d onFinish xep chang TC/TP (renderTcTpEntryQuiz) khong co DiffAdj",
    (function () {
      const i = htmlSrc.indexOf("function renderTcTpEntryQuiz(");
      const j = htmlSrc.indexOf("\nfunction ", i + 1);
      const span = htmlSrc.slice(i, j < 0 ? undefined : j);
      return span.indexOf("DiffAdj") < 0;
    })());

  console.log("TONG V215-H DIFF: " + pass + " PASS, " + fail + " FAIL / " + (pass + fail));
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("PROBE CRASH: " + e.message); process.exit(1); });
