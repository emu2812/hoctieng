/* Probe SOI GAT ZH + TC (v131) — chi soi, khong sua web.
   Duong nguoi dung (khach) x 2 track ZH/TC + doi chieu EN.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_kd_zh_tc.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function info(name, extra) { console.log("INFO " + name + (extra ? " | " + extra : "")); }
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (!b) return false; b.click(); /* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo het 6 cum de noi dung ben trong (the am yeu, tro giang, nhap vai, chan doan) hien nhu ban cu; dong cum khong park lai. */ if (tab === "practice") { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = d.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); } return true; }
function switchTrack(t) { const b = d.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
function appText() { return norm(app.textContent); }
function goBack() {
  const b = d.querySelector('[data-back], #backBtn, .back-btn');
  if (b) { b.click(); return true; }
  try { w.eval("curLesson=null; render();"); return true; } catch (e) { return false; }
}
function clickBtnText(substr) {
  const bs = qa("#app button");
  for (const b of bs) { if (norm(b.textContent).indexOf(substr) >= 0) { b.click(); return true; } }
  return false;
}
function curLessonStr() { try { return JSON.stringify(w.eval("curLesson")); } catch (e) { return "ERR:" + e.message; } }

(async function () {
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  try { const sk0 = d.querySelector("#onbSkip"); if (sk0) sk0.click(); } catch (e) {} /* SUA 29/11 v268 TRIAGE: bo qua onboarding de vao man chinh that (kd truoc day khong bam skip nen man hien bang hoi onboarding, khong co #zhEntryStartBtn / the hom nay) */
  await sleep(50);

  // ---------- DUMP cau truc ----------
  info("DUMP-zh-stages", JSON.stringify(ev("ZH_STAGES.map(function(s){return s.title||s.name;})")));
  info("DUMP-tc-stages", JSON.stringify(ev("TC_STAGES.map(function(s){return (s.score||'')+' '+(s.title||'');})")));
  info("DUMP-tc-steps-total", "total=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).length;},0)") +
    " v=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^v\\d+$/.test(x);}).length;},0)") +
    " l=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^l\\d+$/.test(x);}).length;},0)") +
    " r=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^r\\d+$/.test(x);}).length;},0)") +
    " g=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^g\\d+$/.test(x);}).length;},0)") +
    " s=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^s\\d+$/.test(x);}).length;},0)") +
    " w=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^w\\d+$/.test(x);}).length;},0)") +
    " c=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^c\\d+$/.test(x);}).length;},0)") +
    " m=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^m\\d+$/.test(x);}).length;},0)"));
  info("DUMP-tc-speak-titles", JSON.stringify(ev("TC_SPEAK.map(function(s){return s.title;})")));
  info("DUMP-zh-entry-n", "ZH_ENTRY_QS=" + ev("ZH_ENTRY_QS.length") + " TC_ENTRY_QS=" + ev("TC_ENTRY_QS.length"));
  info("DUMP-diag-zh", JSON.stringify(ev("PRON_DIAG_SETS.zh.map(function(s){return s.sym;})")));
  info("DUMP-diag-tc", JSON.stringify(ev("PRON_DIAG_SETS.tc.map(function(s){return s.sym;})")));
  info("DUMP-zh-phsteps", JSON.stringify(ev("ZH_PH_STEPS.map(function(s){return s.id;})")));
  info("DUMP-zh-map", "tones=" + ev("ZH_PRON_TONES.length") + " initials=" + ev("ZH_PRON_INITIALS.length") + " finals=" + ev("ZH_PRON_FINALS.length") + " total=" + ev("zhPronSounds().length"));
  info("DUMP-zh-finals-missing", JSON.stringify(ev("['ia','ie','iao','iu','ian','in','iang','ing','iong','ua','uo','uai','ui','uan','un','uang','ueng','er','ong'].filter(function(f){return !zhPronEntry(f);})")));
  info("DUMP-milestones", "zh=" + JSON.stringify(ev("Object.keys(MILESTONES.zh||{})")) + " tc=" + JSON.stringify(ev("Object.keys(MILESTONES.tc||{})")));
  info("DUMP-zh-role-n", "ZH_ROLE=" + ev("ZH_ROLE.length") + " ZH_SPEAK=" + ev("ZH_SPEAK.length") + " ZH_WRITE=" + ev("ZH_WRITE.length"));
  info("DUMP-video-zh-e10", "lines=" + ev("VIDEO_LINES['zh-e10'].length") + " voa=" + ev("VIDEO_LINES['voa-break-the-news'].length"));
  info("DUMP-hub", "zh=" + ev("LISTEN_HUB_ROWS.zh.length") + " tc=" + ev("LISTEN_HUB_ROWS.tc.length") + " en=" + ev("LISTEN_HUB_ROWS.en.length"));
  info("DUMP-hub-note-zh", JSON.stringify(ev("LISTEN_HUB_NOTE.zh")));
  info("DUMP-hub-note-tc", JSON.stringify(ev("LISTEN_HUB_NOTE.tc")));
  info("DUMP-hsknote", JSON.stringify(ev("(function(){var out={};[['ZH_STAGES',ZH_STAGES],['ZH_VOCAB_EXPAND',typeof ZH_VOCAB_EXPAND!=='undefined'?ZH_VOCAB_EXPAND:[]],['ZH_STARTER',ZH_STARTER&&ZH_STARTER.sets?ZH_STARTER.sets:[]]].forEach(function(p){var s='';try{s=JSON.stringify(p[1]);}catch(e){s='';}var m=s.match(/\"hskNote\":\"([^\"]*)\"/g)||[];var u={};m.forEach(function(x){u[x]=1;});out[p[0]]={n:m.length,distinct:Object.keys(u).length,sample:Object.keys(u).slice(0,4)};});return out;})()")));
  info("DUMP-tc-entry-thresholds", "12->" + ev("tcEntryStageFor(12,12)") + " 9->" + ev("tcEntryStageFor(9,12)") + " 7->" + ev("tcEntryStageFor(7,12)") + " 5->" + ev("tcEntryStageFor(5,12)") + " 2->" + ev("tcEntryStageFor(2,12)"));

  // ================= ZH =================
  // --- ZH home ---
  switchTrack("zh"); await sleep(60); clickTab("home"); await sleep(60);
  check("KD-zh-home-entry", !!q("#zhEntryStartBtn"), "co nut Kiem tra HSK");
  check("KD-zh-home-today", !!q("#zhNextBtn") && (q("#zhNextBtn").textContent || "").indexOf("Học tiếp:") === 0, "man chinh ZH (v304 S1) chi co 1 viec tiep theo noi bat nhat — nut chinh ghi ten bai hom nay, khong con the 'N viec hom nay' rieng");
  clickTab("roadmap"); await sleep(80);
  check("KD-zh-home-hskk-link", !!q("#zhHskkCard"), "the HSKK day du nay o The gioi cap do (v304 S1: link gon HSKK da roi khoi man chinh; the day du o roadmap — nhu hsk_track B7)"); clickTab("home"); await sleep(60);
  const zhHomeBtns = qa("#app .btn-primary").length;
  check("KD-zh-home-primary", zhHomeBtns >= 1, "nut chinh=" + zhHomeBtns);

  // --- ZH roadmap: 6 chang HSK ---
  clickTab("roadmap"); await sleep(80);
  const zhRoad = appText();
  check("KD-zh-roadmap-7 (SUA 29/12 v327: 6->7 do +chang 7 HSK 7-9)", ev("ZH_STAGES.length") === 7, "ZH_STAGES=" + ev("ZH_STAGES.length"));
  ["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6"].forEach(function (h) {
    check("KD-zh-roadmap-" + h.replace(" ", ""), zhRoad.indexOf(h) >= 0, "ban do co " + h);
  });

  // --- ZH entry: 16 cau, trac nghiem chu (SUA 29/11 v268: 10->16) ---
  clickTab("home"); await sleep(60);
  const zhEntryBtn = q("#zhEntryStartBtn");
  check("KD-zh-entry-open", !!zhEntryBtn, "nut entry ZH ton tai");
  if (zhEntryBtn) { zhEntryBtn.click(); await sleep(80); }
  const zhEntryTxt = appText();
  check("KD-zh-entry-16q", ev("ZH_ENTRY_QS.length") === 16, "ZH_ENTRY_QS=" + ev("ZH_ENTRY_QS.length"));
  check("KD-zh-entry-q1", zhEntryTxt.length > 200, "man entry render, len=" + zhEntryTxt.length);
  info("KD-zh-entry-q1-text", zhEntryTxt.slice(0, 220));
  goBack(); await sleep(60);

  // --- ZH practice: 6 nhom + the am yeu + tro giang ---
  switchTrack("zh"); await sleep(60); clickTab("practice"); await sleep(80);
  const zhPr = appText();
  ["Từ vựng", "Ngữ pháp", "Nghe", "Thi", "Giải trí"].forEach(function (g) {
    check("KD-zh-practice-grp-" + g, zhPr.indexOf(g) >= 0, "nhom " + g);
  });
  check("KD-zh-practice-grp-Trò chuyện AI", zhPr.indexOf("Trò chuyện AI") < 0 && !!q("#s2AiLink"), "nhom 'Tro chuyen AI' da bo khoi Luyen tap cung G6 (v304 S2) — chi con link 1 dong #s2AiLink cuoi tab sang tab Hoi thoai AI");
  /* SUA 14/12 v300 vong 2 (funcsep F3): full card "Âm yếu của tôi" (#zhPronWeakCard) doi khoi Luyen tap ZH sang hub bai phat am ZH (#trackPhHubWeak) — mo hub roi kiem, roi quay lai Luyen tap cho cac check sau; do that /tmp/probe_pins2e.js (hub co card, practice chi con #zhPronAreaCard). */
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  check("KD-zh-weakcard", !!q("#zhPronWeakCard"), "the Am yeu cua toi trong hub bai phat am ZH (F3 doi khoi Luyen tap)");
  goBack(); await sleep(60); clickTab("practice"); await sleep(80);
  check("KD-zh-tutor", !q("#tutorCardzh") && !!q("#s2AiLink"), "the Tro giang AI da bo khoi Luyen tap ZH cung G6 (v304 S2 — REPORT_S2: '6x G6 tutor' theo thiet ke); bai Tro giang (specTutor) van mo duoc truc tiep, cua AI duy nhat la tab Hoi thoai AI");
  check("KD-zh-role-present", zhPr.indexOf("Nhập vai") >= 0, "co muc Nhap vai (ZH_ROLE)");
  check("KD-zh-story-absent", zhPr.indexOf("Truyện ngắn") < 0, "ZH khong co Truyen ngan kieu LingQ (doi xung EN)");

  // --- ZH chan doan 12 mau ---
  check("KD-zh-diag-12", ev("PRON_DIAG_SETS.zh.length") === 12, "12 mau");
  const zhDiagSyms = ev("PRON_DIAG_SETS.zh.map(function(s){return s.sym;})");
  info("KD-zh-diag-syms", JSON.stringify(zhDiagSyms));
  check("KD-zh-diag-symvi", ev("PRON_DIAG_SETS.zh.every(function(s){return s.symVi && s.symVi.length>3;})") === true, "moi mau co giai thich tieng Viet");
  // SUA 14/12 v300 vong 2 (funcsep F3): nut "Làm chẩn đoán phát âm" doi khoi Luyen tap ZH sang hub bai phat am ZH (#trackPhHubDiag, pronDiagEntryHTML) — mo hub roi bam nut o do; do that /tmp/probe_pins2e.js (hub co #trackPhHubDiag); nut trong the Am yeu da an trung theo v170 V1.
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  const zhDiagBtn = q('#trackPhHubDiag [data-pd-entry="zh"]');
  check("KD-zh-diag-btn", !!zhDiagBtn, "nut Lam chan doan trong hub bai phat am ZH");
  if (zhDiagBtn) { zhDiagBtn.click(); await sleep(80); }
  const zhDiagTxt = appText();
  check("KD-zh-diag-render", zhDiagTxt.indexOf("Chẩn đoán") >= 0 || zhDiagTxt.indexOf("chẩn đoán") >= 0, "man chan doan mo duoc len=" + zhDiagTxt.length);
  goBack(); await sleep(60);

  // --- ZH ban do 40 am + bai am ---
  ev("zhPronSounds().slice(0, zhPronSounds().findIndex(function(x){return x.sym==='thanh 3';})).forEach(function(x){ state.zhPronDone[x.sym] = true; })"); /* SUA v211: mo khoa cac am truoc 'thanh 3' de bai am mo duoc (khoa tuan tu that); chi setup, khong doi assert */
  ev("openLesson({type:'zhPron', sound:'thanh 3', sub:0})"); await sleep(80);
  check("KD-zh-phlesson-open", appText().indexOf("thanh 3") >= 0, "bai am thanh 3 mo duoc");
  check("KD-zh-phlesson-mirror", !q("#phMirrorOpen"), "bai am ZH sub 0 KHONG co nut guong (SUA 17/11 v213: guong CHI o buoc 4 = sub 3)");
  const zhPhTxt0 = appText();
  info("KD-zh-phlesson-sub0-text", zhPhTxt0.slice(0, 400));
  // cac sub cua bai am ZH
  for (let sub = 0; sub <= 5; sub++) {
    ev("curLesson.sub = " + sub + "; render();"); await sleep(60);
    info("KD-zh-phlesson-sub" + sub, "len=" + appText().length + " | " + appText().slice(0, 160));
  }
  goBack(); await sleep(60);
  // bai am zh (quạt luoi) + u
  ev("openLesson({type:'zhPron', sound:'zh', sub:0})"); await sleep(80);
  check("KD-zh-phlesson-zh", appText().indexOf("zh") >= 0, "bai am zh mo duoc");
  info("KD-zh-phlesson-zh-text", appText().slice(0, 300));
  goBack(); await sleep(60);
  ev("openLesson({type:'zhPron', sound:'ü', sub:0})"); await sleep(80);
  check("KD-zh-phlesson-u", appText().indexOf("ü") >= 0, "bai am u mo duoc");
  goBack(); await sleep(60);

  // --- ZH the tu 5 buoc ---
  ev("openLesson({type:'zhVocab', setKey:'starter'})"); await sleep(80);
  const zhVocTxt = appText();
  check("KD-zh-vocab-open", zhVocTxt.length > 100 && zhVocTxt.indexOf("你") >= 0 && zhVocTxt.indexOf("nǐ") >= 0 && zhVocTxt.indexOf("bạn") >= 0, "the tu ZH mo duoc len=" + zhVocTxt.length + " (SUA 29/11 v268 TRIAGE: the gon hien tai ~131 ky tu, kiem noi dung han/pinyin/nghia thay vi nguong 200)");
  info("KD-zh-vocab-text", zhVocTxt.slice(0, 350));
  // tien toi buoc 4: bam nut tiep nhieu lan
  for (let i = 0; i < 5; i++) {
    const advanced = clickBtnText("Tiếp") || clickBtnText("→") || clickBtnText("Thẻ tiếp");
    await sleep(60);
    if (!advanced) break;
  }
  info("KD-zh-vocab-after-next", appText().slice(0, 300));
  goBack(); await sleep(60);

  // --- ZH man chi tiet am tiet: 你好 (bien dieu 3+3) ---
  ev("sylOpen('zh',{word:'你好', sym:'thanh 3', pinyin:'nǐ hǎo'})"); await sleep(80);
  const zhSyl = appText();
  check("KD-zh-syl-open", zhSyl.indexOf("Chi tiết âm tiết") >= 0, "man chi tiet mo duoc");
  check("KD-zh-syl-tone-curve", !!q("#app svg"), "co SVG duong thanh");
  check("KD-zh-syl-sandhi33", zhSyl.indexOf("Biến điệu 3+3") >= 0, "co ghi chu bien dieu 3+3");
  check("KD-zh-syl-snail", !!q("#sylSnail"), "co nut Oc sen 0,5x");
  check("KD-zh-syl-mirror", !q("#phMirrorOpen"), "KHONG co nut guong trong man chi tiet (SUA 17/11 v213: guong o man chi tiet am tiet da go, chi con o buoc 4 bai am)");
  check("KD-zh-syl-sec4", zhSyl.indexOf("Đọc lại") >= 0, "co muc 4 Doc lai cham lai");
  check("KD-zh-syl-sec5", zhSyl.indexOf("Âm yếu của tôi") >= 0, "co muc 5 Am yeu cua toi");
  check("KD-zh-syl-terms-vi", zhSyl.indexOf("Thanh điệu là độ cao") >= 0, "giai thich thanh dieu bang tieng Viet don gian");
  info("KD-zh-syl-text", zhSyl.slice(0, 500));
  goBack(); await sleep(60);
  // man chi tiet zh (quat luoi) + u
  ev("sylOpen('zh',{word:'中国', sym:'zh', pinyin:'zhōng guó'})"); await sleep(80);
  check("KD-zh-syl-zh-note", appText().indexOf("quặt lưỡi") >= 0, "co ghi chu quat luoi zh/ch/sh/r");
  goBack(); await sleep(60);
  ev("sylOpen('zh',{word:'绿', sym:'ü', pinyin:'lǜ'})"); await sleep(80);
  check("KD-zh-syl-u-note", appText().indexOf("Ghi chú ü") >= 0 || appText().indexOf("môi chu như u") >= 0, "co ghi chu u");
  goBack(); await sleep(60);

  // --- ZH "Am yeu cua toi" + "tu con sai" + Hoc ngay (v131) ---
  ev("state.pronDiag = state.pronDiag || {}; state.pronDiag.zh = {weak:[{sym:'thanh 5', symVi:'thanh 5 — âm ngoài bộ chẩn đoán', target:null}], scores:[{sym:'thanh 5', score:0, w:'?', show:'?', read:'', vi:''}]}; state.wordPron = state.wordPron || {}; state.wordPron['zh:你好'] = {ai:50, sym:'thanh 3', word:'你好', date: todayStr()}; state.wordPron['zh:中国'] = {ai:30, sym:'zh', word:'中国', date: todayStr()}; saveState(); render();");
  await sleep(60);
  switchTrack("zh"); await sleep(60);
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am (openLesson zhPron) — do that /tmp/probe_pins2e.js: hub co "thanh 5" + "你好", 3 nut Hoc ngay, chip 你好. */
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  const zhWeakTxt = appText();
  check("KD-zh-weak-seeded", zhWeakTxt.indexOf("thanh 5") >= 0 && zhWeakTxt.indexOf("你好") >= 0, "the Am yeu hien sym ngoai bo chan doan + tu con sai buoc 4");
  info("KD-zh-weak-text", (function () { const el = q("#zhPronWeakCard"); return el ? norm(el.textContent).slice(0, 500) : "NO CARD"; })());
  // bam Hoc ngay o am dau tien (thanh 5 — sym ngoai bo chan doan)
  const weakBtns = qa("#zhPronWeakCard [data-pd-weak-learn]");
  check("KD-zh-weak-btns", weakBtns.length >= 2, "so nut Hoc ngay=" + weakBtns.length);
  if (weakBtns.length) { weakBtns[0].click(); await sleep(80); }
  const cl1 = curLessonStr();
  check("KD-zh-weak-learn-thanh5", cl1.indexOf('"type":"zhPron"') >= 0, "Hoc ngay thanh 5 mo bai am ZH (khong roi ve ban do EN), curLesson=" + cl1.slice(0, 160));
  goBack(); await sleep(60);
  // bam chip tu con sai 你好 trong the Am yeu -> man chi tiet
  switchTrack("zh"); await sleep(60);
  /* SUA 14/12 v300 vong 2 (funcsep F3): chip o the Am yeu trong hub bai phat am ZH. */
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  const chip = q('#zhPronWeakCard [data-elsa-word="你好"]');
  check("KD-zh-weak-chip", !!chip, "chip tu con sai 你好 co trong the Am yeu");
  if (chip) { chip.click(); await sleep(80); }
  check("KD-zh-weak-chip-detail", curLessonStr().indexOf('"type":"sylDetail"') >= 0, "bam chip mo man chi tiet am tiet, curLesson=" + curLessonStr().slice(0, 160));
  goBack(); await sleep(60);
  // Hoc ngay o am thanh 3 (tu buoc 4) — phai mo dung bai am thanh 3
  switchTrack("zh"); await sleep(60);
  /* SUA 14/12 v300 vong 2 (funcsep F3): nut Hoc ngay o the Am yeu trong hub bai phat am ZH. */
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  const weakBtns2 = qa("#zhPronWeakCard [data-pd-weak-learn]");
  // tim nut cua am thanh 3 (nut thu 2 neu thu tu la thanh 5 roi thanh 3)
  let clickedThanh3 = false;
  for (const b of weakBtns2) {
    const row = b.closest(".weak-sound");
    if (row && norm(row.textContent).indexOf("thanh 3") >= 0) { b.click(); clickedThanh3 = true; break; }
  }
  await sleep(80);
  check("KD-zh-weak-learn-thanh3", clickedThanh3 && curLessonStr().indexOf('"type":"zhPron"') >= 0 && curLessonStr().indexOf("thanh 3") >= 0, "Hoc ngay thanh 3 mo bai am ZH thanh 3, clicked=" + clickedThanh3 + " curLesson=" + curLessonStr().slice(0, 160));
  goBack(); await sleep(60);

  // --- ZH hub nghe 8 hang + dict + shadow zh-e10 (SUA v246: 7 -> 8) ---
  switchTrack("zh"); await sleep(60); clickTab("practice"); await sleep(80);
  check("KD-zh-hub-8", ev("LISTEN_HUB_ROWS.zh.length") === 8, "hub ZH 8 hang"); /* SUA v246: hub ZH 7 -> 8 hang */
  const zhHubTxt = appText();
  check("KD-zh-hub-note-stale", ev("LISTEN_HUB_NOTE.zh") === "" && zhHubTxt.indexOf("đang chờ chuyển không gian video") < 0, "ghi chu loi thoi da het: note ZH rong, khong con 'dang cho chuyen khong gian video' — note=" + String(ev("LISTEN_HUB_NOTE.zh")).slice(0, 120)); /* SUA v246: ghi chu loi thoi da duoc xoa (note=""), dao check thanh khang dinh het loi thoi */
  // mo nghe chep truc tiep bang lesson
  ev("openLesson({type:'dictation', video:'zh-e10'})"); await sleep(80);
  const zhDictTxt = appText();
  check("KD-zh-dict-e10", zhDictTxt.length > 100 && (zhDictTxt.indexOf("Nghe chép") >= 0 || zhDictTxt.indexOf("chép") >= 0), "nghe chep zh-e10 mo duoc len=" + zhDictTxt.length);
  info("KD-zh-dict-text", zhDictTxt.slice(0, 300));
  goBack(); await sleep(60);
  // shadowing zh-e10 qua hub: mo skillListenLong shadow
  ev("openLesson({type:'skillListenLong', idx:0, shadow:true, shadowMode:'view'})"); await sleep(80);
  info("KD-zh-shadow-try", "curLesson=" + curLessonStr().slice(0, 120) + " len=" + appText().length + " | " + appText().slice(0, 200));
  goBack(); await sleep(60);

  // --- ZH HSKK ---
  switchTrack("zh"); await sleep(60);
  /* SUA 14/12 v300 vong 2 (funcsep F4): HSKK bo khoi Luyen tap ZH — nay chi o The gioi cap do (#zhHskkCard, 3 nut cap); do that /tmp/probe_pins2.js: roadmap co card 3 nut, bam mo dung bai HSKK "Mục 1/27", cau dau 你好！. */
  clickTab("roadmap"); await sleep(80);
  check("KD-zh-hskk-card", !!q("#zhHskkCard"), "the HSKK o The gioi cap do ZH (F4 doi khoi Luyen tap)");
  check("KD-zh-hskk-btns", !!q("#zhHskkBtn") && !!q("#zhHskkBtnInter") && !!q("#zhHskkBtnAdv"), "du 3 nut So/Trung/Cao");
  const hskkBtn = q("#zhHskkBtn");
  if (hskkBtn) { hskkBtn.click(); await sleep(80); }
  const hskkTxt = appText();
  check("KD-zh-hskk-elem", curLessonStr().indexOf('"type":"zhHskk"') >= 0, "mo bai HSKK So cap, curLesson=" + curLessonStr().slice(0, 120));
  info("KD-zh-hskk-elem-text", hskkTxt.slice(0, 300));
  goBack(); await sleep(60);

  // --- ZH thi thu HSK ---
  ev("openLesson({type:'zhMock', hsk:3})"); await sleep(80);
  const zhMockTxt = appText();
  check("KD-zh-mock-open", zhMockTxt.indexOf("HSK") >= 0, "thi thu HSK3 mo duoc len=" + zhMockTxt.length);
  check("KD-zh-mock-abbrev", zhMockTxt.indexOf("rút gọn") >= 0, "ghi ro ban rut gon");
  check("KD-zh-mock-nospeak", zhMockTxt.indexOf("Không có phần Nói") >= 0, "ghi ro khong co phan Noi");
  info("KD-zh-mock-text", zhMockTxt.slice(0, 350));
  goBack(); await sleep(60);

  // --- ZH cot moc Viet (v128: 4 tieu chi chung) + tro giang ---
  info("KD-zh-milestone-keys", JSON.stringify(ev("Object.keys(MILESTONES.zh||{})")));
  info("KD-zh-milestone-sample", JSON.stringify(ev("(function(){var k=Object.keys(MILESTONES.zh||{})[0];return k?MILESTONES.zh[k]:null;})()")).slice(0, 400));
  check("KD-zh-milestone-writing-fn", ev("typeof callAiTutorWriting") === "function", "callAiTutorWriting ton tai (dung chung 4 track tu v128)");
  // Huong dan: cau noi qua ve cham buoc 4 da sua chua?
  switchTrack("zh"); await sleep(60); clickTab("guide"); await sleep(80);
  const zhGuide = appText();
  check("KD-overstate-gone", zhGuide.indexOf("AI chấm từng âm") < 0 && zhGuide.indexOf("AI chấm ≥ 80") < 0, "khong con cau 'AI cham tung am / AI cham >= 80' trong Huong dan ZH");
  info("KD-zh-guide-step4", (function () { const i = zhGuide.indexOf("Bước 4"); return i >= 0 ? zhGuide.slice(i, i + 220) : "khong thay 'Buoc 4'"; })());
  clickTab("home"); await sleep(60);

  // ================= TC =================
  // --- TC home + roadmap ---
  switchTrack("tc"); await sleep(60); clickTab("home"); await sleep(60);
  check("KD-tc-home-entry", !!q("#tcEntryStartBtn"), "co nut Kiem tra TOEIC (v125d)");
  check("KD-tc-home-today", !!q("#tcNextBtn") && (q("#tcNextBtn").textContent || "").indexOf("Học tiếp:") === 0, "man chinh TC (v304 S1) chi co 1 viec tiep theo noi bat nhat — nut chinh ghi ten bai hom nay, khong con the 'N viec hom nay' rieng");
  clickTab("roadmap"); await sleep(80);
  const tcRoad = appText();
  check("KD-tc-roadmap-6", ev("TC_STAGES.length") === 6 /* SUA 19/12 v308: A4/A4-b +chang 200 + chang 960 */, "TC_STAGES=" + ev("TC_STAGES.length") + " chang");
  ["200", "450", "600", "750", "900", "960"].forEach(function (s) {
    check("KD-tc-roadmap-" + s, tcRoad.indexOf(s) >= 0, "ban do co chang " + s);
  });
  check("KD-tc-steps-total; SUA 21/12 v310 GĐ3: 1104->1110 do F3 +6 tram TC; SUA 19/12 v308: 808->1104 (+290 buoc A4/A4-b: 2 chang moi 145+145); SUA 09/12 v287 F-D B21: +p12 (chang 600), 807->808", ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).length;},0)") === 1110, "tong buoc=" + ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).length;},0)") + " (ky vong 1104; SUA 02/12 v273: 790->804 (SUA 02/12 v273: +14 bai Viet w14-w27); SUA 29/11 v268: 766->790 (+18 tram V2 g22-g39 +6 bai Doc V3 r120-r125); SUA 29/11 v266 W6: 608->766, +4 phat am p8-p11 +12 van hoa, W4/W5 truoc do)");
  check("KD-tc-steps-s8", ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^s\\d+$/.test(x);}).length;},0)") === 18, "bai Noi s* = 18 (SUA 19/12 v308: 12->18, +s12-s17 A4/A4-b; SUA 29/11 v266 W6: 8->12, +s8-s11 van hoa)");
  check("KD-tc-steps-w0", ev("TC_STAGES.reduce(function(a,s){return a+(s.steps||[]).filter(function(x){return /^w\\d+$/.test(x);}).length;},0)") === 42, "bai Viet w* = 42 trong lo trinh (w0-w41; SUA 19/12 v308: 28->42, +w28-w41 A4/A4-b; SUA 02/12 v273: 14->28 do +14 bai Viet w14-w27; SUA 02/12 v273: 14->28 do +14 bai Viet w14-w27; SUA 29/11 v268 TRIAGE: 0->14, w0-w7 tu v152, w8-w13 tu v214 (f) — Viet TC da vao lo trinh tu lau, check cu loi thoi)");

  // --- TC entry 12 cau ---
  clickTab("home"); await sleep(60);
  const tcEntryBtn = q("#tcEntryStartBtn");
  check("KD-tc-entry-open", !!tcEntryBtn, "nut entry TC ton tai");
  if (tcEntryBtn) { tcEntryBtn.click(); await sleep(80); }
  const tcEntryTxt = appText();
  check("KD-tc-entry-16q", ev("TC_ENTRY_QS.length") === 16, /* SUA 19/12 v308: entry TC 12->16 cau (A4) */ "TC_ENTRY_QS=" + ev("TC_ENTRY_QS.length"));
  check("KD-tc-entry-workplace", ["meeting", "office", "manager", "shipment", "policy"].every(function (w) { return JSON.stringify(ev("TC_ENTRY_QS")).indexOf(w) >= 0; }), "cau hoi dung ngu canh cong so");
  /* v217-fix: man entry TC moi 4 ky nang dung "Nghe" lam NHAN ky nang o 3 cho
     ("Nghe · Doc · Noi · Viet" o phu de; "1. Nghe" o chip giai doan; "1. Nghe —
     6 cau" o mo ta giai doan) — nhu mau EN v209. Loai cac nhan nay truoc khi
     soi luat "Nghe" hoa trong cau van thuong. */
  var tcEntryTxtNoChip = tcEntryTxt.split("Nghe · Đọc · Nói · Viết").join("").split("1. Nghe").join("");
  check("KD-tc-entry-textonly", tcEntryTxtNoChip.indexOf("Nghe") < 0 || tcEntryTxtNoChip.indexOf("nghe") >= 0, "man entry render len=" + tcEntryTxt.length);
  info("KD-tc-entry-q1", tcEntryTxt.slice(0, 250));
  // tra loi dung het 12 cau bang cach bam dap an dung (SUA 29/11 v268 TRIAGE: v217 doi entry TC sang 4 ky nang tcEntryFour — #e4tStart bat dau, Nghe 2 doan x 3 cau + Doc 5 cau qua quiz engine, bo qua Noi, Viet tu cham Muc 7; dung het -> eqScore 12/12 -> stage 3 chang 900)
  const tcE4Start = q("#e4tStart");
  if (tcE4Start) { tcE4Start.click(); await sleep(80); }
  async function tcE4Answer(list) {
    let n = 0;
    for (let g = 0; g < 15; g++) {
      const opts = qa("#quizBox .q-opt");
      const inp = q("#quizInp");
      if (!opts.length && !inp) return n;
      const qi = ev("curLesson.qi");
      const qq = list[qi];
      if (!qq) return -1;
      if (opts.length) {
        const correct = qq.o[qq.a];
        let hit = false;
        for (const b of opts) { if (norm(b.textContent) === norm(correct)) { b.click(); hit = true; break; } }
        if (!hit) return -1;
      } else {
        inp.value = String(qq.answer).split("|")[0];
        const snd = q("#quizSend");
        if (!snd) return -1;
        snd.click();
      }
      n++;
      await sleep(60);
      const nx = q("#quizNext");
      if (!nx) return -1;
      nx.click();
      await sleep(60);
    }
    return -1;
  }
  let tcEntryDone = false;
  try {
    for (let li = 0; li < 2; li++) {
      const pl = q("#e4tLisPlay");
      if (pl) { pl.click(); await sleep(50); }
      const ls = q("#e4tLisStart");
      if (ls) { ls.click(); await sleep(80); }
      const lq = ev("TC_LISTEN[TC4_LISTEN[" + li + "].li].qs");
      if ((await tcE4Answer(lq)) !== 3) break;
      await sleep(80);
    }
    const rs = q("#e4tReadStart");
    if (rs) { rs.click(); await sleep(80); }
    const rq = ev("TC_READ[TC4_READ.ri].qs.concat(TC4_READ.extra)");
    if ((await tcE4Answer(rq)) === 5) {
      await sleep(80);
      const sk = q("#e4tSpkSkip");
      if (sk) { sk.click(); await sleep(80); }
      const ta = q("#e4tWriteArea");
      if (ta) { ta.value = "I work in a hospital laboratory. Every day I test blood samples and write reports for doctors. I like my job because it helps patients get the right treatment quickly. I want to improve my English so I can read international medical journals and talk with foreign colleagues."; }
      const ws = q("#e4tWriteSave");
      if (ws) { ws.click(); await sleep(80); }
      for (const k of ["task", "lex", "gram", "spell"]) { const cb = qa("[data-e4tcrit]").find(function (b) { return b.dataset.e4tcrit === k + ":7"; }); if (cb) { cb.click(); await sleep(50); } }
      const wd = q("#e4tWriteDone");
      if (wd) { wd.click(); await sleep(100); }
      tcEntryDone = true;
    }
  } catch (e) { info("KD-tc-entry-answer-err", e.message); }
  await sleep(80);
  info("KD-tc-entry-after", "placed=" + JSON.stringify(ev("state.tcEntryPlaced")) + " | " + appText().slice(0, 200));
  check("KD-tc-entry-place", !!ev("state.tcEntryPlaced") && ev("state.tcEntryPlaced.stage") === 4 /* SUA 19/12 v308 D9: E4 +1 chang, 3->4 (900) */, "lam dung 12/12 -> xep chang 900 (stage 4), placed=" + JSON.stringify(ev("state.tcEntryPlaced")));
  goBack(); await sleep(60);

  // --- TC practice: 6 nhom + am yeu + tro giang + the phat am ---
  switchTrack("tc"); await sleep(60); clickTab("practice"); await sleep(80);
  const tcPr = appText();
  ["Từ vựng", "Ngữ pháp", "Nghe", "Thi", "Giải trí"].forEach(function (g) {
    check("KD-tc-practice-grp-" + g, tcPr.indexOf(g) >= 0, "nhom " + g);
  });
  check("KD-tc-practice-grp-Trò chuyện AI", tcPr.indexOf("Trò chuyện AI") < 0 && !!q("#s2AiLink"), "nhom 'Tro chuyen AI' da bo khoi Luyen tap TC cung G6 (v304 S2) — chi con link 1 dong #s2AiLink cuoi tab sang tab Hoi thoai AI");
  /* SUA 14/12 v300 vong 2 (funcsep F3): full card "Âm yếu của tôi" (#tcPronWeakCard) doi khoi Luyen tap TC sang hub bai phat am TC (#phHubWeak, tcStep p0) — mo hub roi kiem, roi quay lai Luyen tap cho cac check sau; do that /tmp/probe_pins2e.js (hub co card, practice chi con #tcPronAreaCard). */
  ev("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})"); await sleep(80);
  check("KD-tc-weakcard", !!q("#tcPronWeakCard"), "the Am yeu cua toi trong hub bai phat am TC (F3 doi khoi Luyen tap)");
  goBack(); await sleep(60); clickTab("practice"); await sleep(80);
  check("KD-tc-tutor", !q("#tutorCardtc") && !!q("#s2AiLink"), "the Tro giang AI da bo khoi Luyen tap TC cung G6 (v304 S2 — REPORT_S2: '6x G6 tutor' theo thiet ke); bai Tro giang (specTutor) van mo duoc truc tiep, cua AI duy nhat la tab Hoi thoai AI");
  check("KD-tc-pronarea", !!q("#tcPronAreaCard"), "TC co the Phat am 44 am trong G3");
  check("KD-tc-story-absent", tcPr.indexOf("Truyện ngắn") < 0, "TC khong co Truyen ngan kieu LingQ (doi xung EN)");
  check("KD-tc-role-present (SUA 10/12 v290 W2 A4: TC/TP them Noi/Viet/Nhap vai vao G3 theo QT-05 doi xung 4 track — pin cu 'TC khong co Nhap vai' da loi thoi)", tcPr.indexOf("Nhập vai") >= 0, "TC co Nhap vai (doi xung ZH/EN)");

  // --- TC chan doan 12 mau ---
  check("KD-tc-diag-20", ev("PRON_DIAG_SETS.tc.length") === 20, "20 mau (SUA 29/11 v266 W4: TC 12->20)");
  info("KD-tc-diag-syms", JSON.stringify(ev("PRON_DIAG_SETS.tc.map(function(s){return s.sym+':'+s.w;})")));
  check("KD-tc-diag-symvi", ev("PRON_DIAG_SETS.tc.every(function(s){return s.symVi && s.symVi.length>3;})") === true, "moi mau co giai thich tieng Viet");

  // --- TC bai am: vi du cong so hay EN? ---
  ev("phAllOrder().slice(0, phAllOrder().indexOf('θ')).forEach(function(s){ state.phDone[s] = true; })"); /* SUA v211: mo khoa cac am truoc /θ/ de bai am mo duoc (khoa tuan tu that); chi setup, khong doi assert */
  ev("openLesson({type:'pron', step:stepById('pron1'), sound:'θ', sub:5})"); await sleep(80); /* SUA 11/12 v294: cau cong so o man cum/cau sub5, sub0 chi neo */ 
  const tcPhTxt = appText();
  check("KD-tc-pron-open", tcPhTxt.indexOf("θ") >= 0 || tcPhTxt.toLowerCase().indexOf("think") >= 0, "bai am TC mo duoc len=" + tcPhTxt.length);
  const hasWorkplace = ["meeting", "office", "report", "client", "email", "project", "schedule", "thorough", "a thorough check"] /* SUA 11/12 v294: cum/cau TC chua neo thorough o sub5 */.some(function (w) { return tcPhTxt.toLowerCase().indexOf(w) >= 0; });
  check("KD-tc-pron-workplace-ex", hasWorkplace, "bai am TC co vi du ngu canh cong so TOEIC (neu FAIL = van dung vi du EN)");
  info("KD-tc-pron-text", tcPhTxt.slice(0, 400));
  goBack(); await sleep(60);

  // --- TC the tu + man chi tiet am tiet ---
  ev("tcOpenStep('v0','practice')"); await sleep(80);
  const tcVocTxt = appText();
  check("KD-tc-vocab-open", tcVocTxt.length > 200, "the tu TC mo duoc len=" + tcVocTxt.length);
  info("KD-tc-vocab-text", tcVocTxt.slice(0, 300));
  goBack(); await sleep(60);
  ev("sylOpen('tc',{word:'meeting', sym:'m', ipa:'/ˈmiːtɪŋ/'})"); await sleep(80);
  const tcSyl = appText();
  check("KD-tc-syl-open", tcSyl.indexOf("Chi tiết âm tiết") >= 0, "man chi tiet TC mo duoc");
  check("KD-tc-syl-stress", tcSyl.indexOf("trọng âm") >= 0, "co danh dau trong am ● + giai thich tieng Viet");
  check("KD-tc-syl-snail", !!q("#sylSnail"), "co nut Oc sen 0,5x");
  check("KD-tc-syl-split", tcSyl.indexOf("Tách âm tiết") >= 0, "co tach am tiet meeting -> mee-ting");
  info("KD-tc-syl-text", tcSyl.slice(0, 400));
  goBack(); await sleep(60);

  // --- TC "Am yeu" + Hoc ngay (seed loi buoc 4) ---
  ev("state.wordPron = state.wordPron || {}; state.wordPron['tc:think'] = {ai:40, sym:'θ', word:'think', date: todayStr()}; saveState(); render();");
  await sleep(60);
  switchTrack("tc"); await sleep(60);
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TC nay o hub bai phat am TC (tcStep p0) — do that /tmp/probe_pins2e.js: hub co "think", 1 nut Hoc ngay, bam mo bai am pron sound θ. */
  ev("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})"); await sleep(80);
  const tcWeakTxt = appText();
  check("KD-tc-weak-seeded", tcWeakTxt.indexOf("think") >= 0, "the Am yeu TC hien tu con sai buoc 4");
  const tcWeakBtns = qa("#tcPronWeakCard [data-pd-weak-learn]");
  check("KD-tc-weak-btns", tcWeakBtns.length >= 1, "so nut Hoc ngay=" + tcWeakBtns.length);
  if (tcWeakBtns.length) { tcWeakBtns[0].click(); await sleep(80); }
  const clTc = curLessonStr();
  check("KD-tc-weak-learn", clTc.indexOf('"type":"pron"') >= 0, "Hoc ngay TC mo bai am EN 44 am (thiet ke chung, khong co bai TC rieng), curLesson=" + clTc.slice(0, 160));
  goBack(); await sleep(60);

  // --- TC 8 bai Noi (v127) ---
  ev("tcOpenStep('s0','practice')"); await sleep(80);
  const tcSp0 = appText();
  check("KD-tc-speak0-open", tcSp0.indexOf("Chào hỏi đồng nghiệp") >= 0, "bai Noi s0 mo duoc");
  check("KD-tc-speak0-honest", tcSp0.indexOf("không chấm điểm AI") >= 0, "ghi ro khong cham diem AI (trung thuc)");
  check("KD-tc-speak0-theory", tcSp0.indexOf("Tình huống") >= 0 && tcSp0.indexOf("Mẹo thực chiến") >= 0, "man ly thuyet co tinh huong + meo");
  const spStart = q("#tcSpeakStart");
  check("KD-tc-speak0-start", !!spStart, "co nut Vao luyen tap");
  if (spStart) { spStart.click(); await sleep(80); }
  const tcSpP = appText();
  check("KD-tc-speak0-sec1 (SUA 11/12 v294: Bai Noi mot cau/man, muc 1 la Doc mau)", tcSpP.indexOf("Đọc mẫu") >= 0, "co muc 1 Doc mau");
  check("KD-tc-speak0-sec2", tcSpP.indexOf("Nói tự do") >= 0, "co muc 2 Noi tu do");
  check("KD-tc-speak0-sec3", tcSpP.indexOf("Tự đối chiếu 4 tiêu chí") >= 0, "co muc 3 Tu doi chieu 4 tieu chi");
  check("KD-tc-speak0-sample", tcSpP.indexOf("Xem bài mẫu") >= 0, "co bai mau de doi chieu");
  check("KD-tc-speak0-finish-disabled", !!q("#tcSpeakFinish") && q("#tcSpeakFinish").disabled === true, "nut Xong khoa cho toi khi nghe het cau mau");
  const allBtn = q("#tcSpeakAll");
  if (allBtn) { allBtn.click(); await sleep(80); }
  check("KD-tc-speak0-finish-after-listen", !!q("#tcSpeakFinish") && q("#tcSpeakFinish").disabled === false, "nghe het cau mau -> nut Xong mo (chi can nghe, khong can noi — ghi nhan)");
  info("KD-tc-speak0-practice", tcSpP.slice(0, 350));
  goBack(); await sleep(60);
  // bai Noi s7 (xu ly phan nan) — kiem du 8 bai deu co du 3 muc
  ev("tcOpenStep('s7','practice')"); await sleep(80);
  check("KD-tc-speak7-open", appText().indexOf("Xử lý phàn nàn") >= 0, "bai Noi s7 mo duoc");
  const sp7 = q("#tcSpeakStart"); if (sp7) { sp7.click(); await sleep(80); }
  check("KD-tc-speak7-3sec (SUA 11/12 v294: Doc mau mot cau/man)", appText().indexOf("Đọc mẫu") >= 0 && appText().indexOf("Nói tự do") >= 0 && appText().indexOf("Tự đối chiếu 4 tiêu chí") >= 0, "s7 du 3 muc nhu s0");
  goBack(); await sleep(60);

  // --- TC hub nghe 8 hang (SUA v234: TC them dict/shadowView/podcast; SUA v246: them shadowSteps + passive) ---
  check("KD-tc-hub-8", ev("LISTEN_HUB_ROWS.tc.length") === 8, "hub TC 8 hang"); /* SUA v234: hub TC 3 -> 6 hang; SUA v246: 6 -> 8 hang */
  check("KD-tc-hub-missing", ev("LISTEN_HUB_NOTE.tc") === "", "v246: du 8 hang, khong con ghi chu thieu"); /* SUA v246: Shadowing 10 buoc + Nghe thu dong da co, note rong — dao check thanh khang dinh khong con thieu */
  switchTrack("tc"); await sleep(60); clickTab("practice"); await sleep(80);
  const tcHubTxt = appText();
  check("KD-tc-hub-video-tc", tcHubTxt.indexOf("Video có 5 câu đúc kết cuối video") >= 0, "co hang Video TC rieng (SUA 29/11 v268 TRIAGE: TC khong dung hang 'Video co phu de that' cua EN; hang TC la 5 cau duc ket cuoi video — LISTEN_HUB_ROWS.tc)");

  // --- TC thi thu: 200 cau chang 900, 120 cau chang khac ---
  ev("tcOpenStep('m0','practice')"); await sleep(100);
  const tcMockTxt = appText();
  check("KD-tc-mock900-open", tcMockTxt.indexOf("200 câu") >= 0, "thi thu chang 900: 200 cau (SUA 23/12 v315 W3-B: 203->200, bot 3 cau P7; SUA 23/12 v315 F1: 200->203, +1 nhom don P7), len=" + tcMockTxt.length);
  check("KD-tc-mock900-honest", tcMockTxt.indexOf("KHÔNG phải đề thi thật") >= 0, "ghi ro khong phai de thi that");
  info("KD-tc-mock900-text", tcMockTxt.slice(0, 350));
  goBack(); await sleep(60);
  /* SUA 13/12 v300 N4: 'm1' von la id mock TOPIK nen tcOpenStep('m1') no-op ca 2 ban — check cu doc nho text muc thi thu o tab Luyen tap (v299 G4 mo san nen 'rút gọn' lan tu cau ngu phap 'mệnh đề quan hệ rút gọn'). SUA: mo mock chang khac THAT (m600) roi kiem nhan 'rút gọn' tren man thi thu (intro 'Bài rút gọn 120/200 câu (60%)', do that). */
  ev("tcOpenStep('m600','practice')"); await sleep(100);
  const tcMock1Txt = appText();
  check("KD-tc-mock-other-120", tcMock1Txt.indexOf("120 câu") >= 0, "thi thu chang khac 120 cau (rut gon)");
  check("KD-tc-mock-other-label", tcMock1Txt.indexOf("rút gọn") >= 0, "ghi ro rut gon o chang khac");
  info("KD-tc-mock-other-text", tcMock1Txt.slice(0, 300));
  goBack(); await sleep(60);

  // --- TC cot moc ---
  info("KD-tc-milestone-keys", JSON.stringify(ev("Object.keys(MILESTONES.tc||{})")));
  info("KD-tc-milestone-sample", JSON.stringify(ev("(function(){var k=Object.keys(MILESTONES.tc||{})[0];return k?MILESTONES.tc[k]:null;})()")).slice(0, 400));

  // ================= DOI XUNG ZH/TC vs EN =================
  // EN: truyen ngan + roleplay? EN co truyen; ZH co roleplay; TC co roleplay tu v290 W2 A4, chi khong co truyen ngan
  switchTrack("en"); await sleep(60); clickTab("practice"); await sleep(80);
  const enPr = appText();
  check("KD-sym-en-story", enPr.indexOf("Truyện ngắn") >= 0, "EN co Truyen ngan (doi chieu)");
  check("KD-sym-en-tutor", !q("#tutorCarden") && !!q("#s2AiLink"), "EN KHONG con the Tro giang AI tren Luyen tap (v304 S2: bo cung G6) — chi con link #s2AiLink sang tab Hoi thoai AI");
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu EN nay o hub bai phat am EN. */
  ev("openLesson({type:'pron', step:stepById('pron1')})"); await sleep(80);
  check("KD-sym-en-weakcard", !!q("#enPronWeakCard"), "EN co the Am yeu trong hub bai phat am (F3 doi khoi Luyen tap; v125b)");
  goBack(); await sleep(60);
  switchTrack("zh"); await sleep(60); clickTab("practice"); await sleep(80);
  check("KD-sym-zh-tutor", !q("#tutorCardzh") && !!q("#s2AiLink"), "ZH KHONG con the Tro giang AI tren Luyen tap (v304 S2: bo cung G6) — chi con link #s2AiLink sang tab Hoi thoai AI");
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu ZH nay o hub bai phat am ZH. */
  ev("openLesson({type:'zhPron'})"); await sleep(80);
  check("KD-sym-zh-weakcard", !!q("#zhPronWeakCard"), "ZH co the Am yeu trong hub bai phat am (F3 doi khoi Luyen tap)");
  goBack(); await sleep(60);
  switchTrack("tc"); await sleep(60); clickTab("practice"); await sleep(80);
  check("KD-sym-tc-tutor", !q("#tutorCardtc") && !!q("#s2AiLink"), "TC KHONG con the Tro giang AI tren Luyen tap (v304 S2: bo cung G6) — chi con link #s2AiLink sang tab Hoi thoai AI");
  /* SUA 14/12 v300 vong 2 (funcsep F3): the Am yeu TC nay o hub bai phat am TC. */
  ev("openLesson({type:'pron', step:stepById('pron1'), tcStep:'p0'})"); await sleep(80);
  check("KD-sym-tc-weakcard", !!q("#tcPronWeakCard"), "TC co the Am yeu trong hub bai phat am (F3 doi khoi Luyen tap)");
  goBack(); await sleep(60);
  // SRS phat am: khong co phDue/pronDue
  check("KD-sym-no-pron-srs", ev("typeof phDue") === "undefined" && ev("typeof pronDue") === "undefined", "khong co SRS phat am (phDue/pronDue khong ton tai) — am yeu chua vao hang doi on");
  // Muc tieu ngay 3 muc preset?
  switchTrack("tc"); await sleep(60); clickTab("mine"); await sleep(80);
  const mineTxt = appText();
  check("KD-sym-goal-preset", mineTxt.indexOf("101520") >= 0 && mineTxt.indexOf("phút/ngày") >= 0, "Cua toi co preset muc tieu 10/15/20 phut (SUA 29/11 v268 TRIAGE: nut hien so tran '10' '15' '20' + don vi chung 'phút/ngày', khong phai chuoi '10 phút' lien)");
  info("KD-sym-mine-goal", (function () { const i = mineTxt.indexOf("Mục tiêu"); return i >= 0 ? mineTxt.slice(i, i + 200) : "khong thay 'Muc tieu'"; })());

  console.log("KD DONE: " + passes + " PASS, " + fails + " FAIL");
  /* SUA 30/12 v328 GA-fix: thoat chu dong nhu test_kd_en.js — jsdom window giu interval cua app (vd tcMockTimer) nen tien trinh khong tu thoat sau khi xong, GA timeout 180s exit=124 du 128 PASS 0 FAIL. */
  process.exit(fails > 0 ? 1 : 0);
})().catch(function (e) { console.log("KD CRASH: " + (e && e.stack || e)); process.exit(1); });
