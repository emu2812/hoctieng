/* test_v252_listen_labels.js — v252 song 1: nhan trung thuc giong may / giong that o MOI duong nghe.
   Kiem: A helper listenVoiceLabelHTML tra dung 3 kind + alias listenVoiceNoteHTML;
   B moi man TTS render ra nhan tts (hub compre/dict/shadow/podcast x4 track, thi thu Nghe x4,
   nghe trong bai hoc, entry 4 ky nang, HSKK); C duong giong that render ra nhan real,
   workspace nhan mixed + chu "giong may" (khong con "giong doc mau" o workspace);
   D cho da co nhan dung thi KHONG gan trung (ZH/TC/TP compre, podcast);
   E kiem tra cuoi chang TC/TP: co nut Nghe script + nhan tts.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v252_listen_labels.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const contentNewSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

const TTS = "🔊 Giọng máy — bài nghe này dùng giọng đọc tổng hợp trên trình duyệt, chưa phải giọng người thật. Web sẽ thay bằng giọng thật khi có bản ghi.";
const REAL = "🎙 Giọng thật — audio người thật (video).";
const MIXED = "🎙 Video giọng thật; bài tập theo câu đang dùng giọng máy.";
const TTS_HTML = '<p class="mut">' + TTS + '</p>';

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const D = w.document;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
function appHTML() { return D.getElementById("app").innerHTML; }
function hasTTS() { return appHTML().indexOf(TTS) >= 0; }
function hasREAL() { return appHTML().indexOf(REAL) >= 0; }
function hasMIXED() { return appHTML().indexOf(MIXED) >= 0; }
function click(sel) { const el = D.querySelector(sel); if (!el) return false; el.click(); return true; }
function openPractice(track, fn) { w.eval("state.track='" + track + "';"); w.eval("var __app=document.querySelector('#app'); " + fn + "(__app);"); /* SUA 13/12 v300 N4: cum G1-G6 bi park luc mo tab — mo het cum truoc roi moi kiem (khoi phuc hanh vi v299). */ ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }

/* (A) Helper chung. */
check("A1 helper tts tra dung chuoi + class mut", w.eval("listenVoiceLabelHTML('tts')") === TTS_HTML);
check("A2 helper real tra dung chuoi", w.eval("listenVoiceLabelHTML('real')") === '<p class="mut">' + REAL + '</p>');
check("A3 helper mixed tra dung chuoi", w.eval("listenVoiceLabelHTML('mixed')") === '<p class="mut">' + MIXED + '</p>');
check("A4 kind la mac dinh ve tts", w.eval("listenVoiceLabelHTML('xxx')") === TTS_HTML);
check("A5 listenVoiceNoteHTML la alias tts", w.eval("listenVoiceNoteHTML()") === TTS_HTML);
check("A6 chi 1 dinh nghia helper", (htmlSrc.match(/function listenVoiceLabelHTML/g) || []).length === 1);
check("A7 khong con 'giong doc mau' o workspace (chi con 2 cho nhac nen)", (htmlSrc.match(/giọng đọc mẫu/g) || []).length === 2 && htmlSrc.indexOf("phần nghe theo câu dùng giọng máy") >= 0, "count=" + (htmlSrc.match(/giọng đọc mẫu/g) || []).length);

/* (B1) EN compre / Nghe ngan / dict / shadow (qua alias listenVoiceNoteHTML). */
w.eval("openLesson({type:'skillListenLong', idx:0})");
check("B1a EN compre man ly thuyet chua co nut phat (nhan o man nghe, xem B1b)", !!D.getElementById("lpTheoryGo") && appHTML().indexOf(TTS) < 0);
click("#lpTheoryGo");
check("B1b EN compre man nghe co nhan tts", hasTTS());
w.eval("openLesson({type:'skillListenLong', idx:0})"); click("#lpTheoryGo"); click("#lpStart");
check("B1c EN compre man quiz (nghe lai) co nhan tts", hasTTS());
w.eval("openLesson({type:'skillListen', idx:0})"); click("#lisTheoryGo");
check("B1d EN nghe ngan co nhan tts", hasTTS());
w.eval("openLesson({type:'dictation', idx:0})"); click("#dcTheoryGo");
check("B1e EN nghe chep co nhan tts", hasTTS());
w.eval("openLesson({type:'skillListenLong', idx:0, shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
check("B1f EN shadow xem/luyen co nhan tts", hasTTS());
w.eval("openLesson({type:'skillListenLong', idx:0, shadow:true, shadowMode:'steps', shadowStep:1, shadowStepsDone:{}, shadowWeak:[], shadowStepIdx:0, shadowTurn:'listen', shadowRecUrl:'', shadowStepsFinished:false})");
check("B1g EN shadow 10 buoc co nhan tts", hasTTS());

/* (B2) Nghe trong bai hoc EN: ch1 + entry 4 ky nang. */
w.eval("openLesson({type:'ch1listen'})");
check("B2a EN ch1 Nghe co nhan tts", hasTTS());
w.eval("openLesson({type:'entryFour'})"); click("#e4Start");
check("B2b EN entry 4KN Nghe co nhan tts", hasTTS());

/* (B3) ZH/TC/TP compre — giu nhan cu, khong gan trung helper o man dau; ZH man quiz co helper. */
w.eval("state.track='zh'; viewGuide(document.querySelector('#app'))");
check("B3a ZH compre giu nhan cu zh-CN (SUA 14/12 v301 U1: nhan zh-CN chuyen ve Tro giup → Cach tinh diem → \"Diem HSK\" 1 lan, khong con lap o tung bai Nghe)", appHTML().indexOf("Điểm HSK") >= 0 && appHTML().indexOf("Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn.") >= 0);
w.eval("openLesson({type:'zhListen', idx:0})");
check("B3b ZH compre man dau khong trung helper", appHTML().indexOf(TTS) < 0);
click("#zhLisStart");
check("B3c ZH compre man quiz co nhan tts", hasTTS());
w.eval("listenHubGo('tc','compre')");
check("B3d TC compre giu nhan cu giong may", appHTML().indexOf("Bấm Nghe để nghe script bằng giọng máy") >= 0);
check("B3e TC compre khong trung helper", appHTML().indexOf(TTS) < 0);
w.eval("listenHubGo('tp','compre')");
check("B3f TP compre giu nhan cu giong may", appHTML().indexOf("Bấm Nghe để nghe script bằng giọng máy tiếng Hàn") >= 0);
check("B3g TP compre khong trung helper", appHTML().indexOf(TTS) < 0);

/* (B4) Dict / shadow ZH/TC mo tu phu de video that — tu v252 song 2-E: giong that video (nhan real, khong nhan tts); TP qua TP_LISTEN van TTS. */
w.eval("listenHubGo('zh','dict')"); click("#dcTheoryGo");
check("B4a ZH dict (phu de video) co nhan real, khong nhan tts", hasREAL() && !hasTTS());
w.eval("listenHubGo('tc','dict')"); click("#dcTheoryGo");
check("B4b TC dict (phu de video) co nhan real, khong nhan tts", hasREAL() && !hasTTS());
w.eval("listenHubGo('tp','dict')"); click("#dcTheoryGo");
check("B4c TP dict (TP_LISTEN) co nhan tts", hasTTS());
w.eval("listenHubGo('zh','shadowView')"); click("#spTheoryGo");
check("B4d ZH shadow xem (skillSpeak) co nhan real, khong nhan tts", hasREAL() && !hasTTS());
w.eval("listenHubGo('tc','shadowView')"); click("#spTheoryGo");
check("B4e TC shadow xem (skillSpeak) co nhan real, khong nhan tts", hasREAL() && !hasTTS());
w.eval("listenHubGo('tp','shadowView')");
check("B4f TP shadow xem co nhan tts", hasTTS());
w.eval("listenHubGo('zh','shadowSteps')");
check("B4g ZH shadow 10 buoc co nhan real, khong nhan tts", hasREAL() && !hasTTS());
w.eval("listenHubGo('tc','shadowSteps')");
check("B4h TC shadow 10 buoc co nhan real, khong nhan tts", hasREAL() && !hasTTS());
w.eval("listenHubGo('tp','shadowSteps')");
check("B4i TP shadow 10 buoc co nhan tts", hasTTS());

/* (B5) Podcast 4 track — giu nhan moc cu, khong gan trung. */
w.eval("openLesson({type:'podcast', idx:0})");
check("B5a EN podcast giu nhan moc giong may", appHTML().indexOf("Mốc ⏱ là ước tính theo giọng máy") >= 0);
check("B5b EN podcast khong trung helper", appHTML().indexOf(TTS) < 0);
w.eval("listenHubGo('zh','podcast')");
check("B5c ZH podcast giu nhan moc giong may", appHTML().indexOf("Mốc ⏱ là ước tính theo giọng máy") >= 0);
w.eval("listenHubGo('tc','podcast')");
check("B5d TC podcast giu nhan moc giong may", appHTML().indexOf("Mốc ⏱ là ước tính theo giọng máy") >= 0);
w.eval("listenHubGo('tp','podcast')");
check("B5e TP podcast giu nhan moc giong may", appHTML().indexOf("Mốc ⏱ là ước tính theo giọng máy") >= 0);

/* (B6) Entry 4 ky nang ZH/TC/TP. */
w.eval("openLesson({type:'zhEntryFour'})"); click("#e4tStart");
check("B6a ZH entry 4KN Nghe co nhan tts", hasTTS());
w.eval("openLesson({type:'tcEntryFour'})"); click("#e4tStart");
check("B6b TC entry 4KN Nghe co nhan tts", hasTTS());
w.eval("openLesson({type:'tpEntryFour'})"); click("#e4tStart");
check("B6c TP entry 4KN Nghe co nhan tts", hasTTS());

/* (B7) HSKK — nut Nghe mau. */
w.eval("openLesson({type:'zhHskk'})");
check("B7 HSKK co nhan tts", hasTTS(), appHTML().slice(0, 200));

/* (B8) Thi thu Nghe 4 track. */
w.eval("openLesson({type:'mockTest', milestone:'4.5'})"); click("#mkStart");
check("B8a EN thi thu Nghe co nhan tts", hasTTS());
w.eval("openLesson({type:'zhMock', hsk:1})"); click("#zhMockStart");
check("B8b ZH thi thu HSK Nghe co nhan tts", hasTTS());
w.eval("tcOpenMock('practice','m0')"); click("#tcMockStart");
check("B8c TC thi thu TOEIC Nghe co nhan tts", hasTTS());
w.eval("tpOpenMock('practice')"); click("#tpMockStart");
check("B8d TP thi thu TOPIK I Nghe co nhan tts", hasTTS());
w.eval("tpOpenMock2('practice')"); click("#tpMock2Start");
check("B8e TP thi thu TOPIK II Nghe co nhan tts", hasTTS());

/* (C) Duong giong that + hon hop. */
openPractice("en", "viewPractice");
check("C1 EN passive (v267 WB T3/S11: bo details #passiveVideoEn; video giai tri ve G5 #videoNewEnten hien ngay; hub passive mo G5)", !D.getElementById("passiveVideoEn") && !!D.getElementById("videoNewEnten") && D.getElementById("videoNewEnten").querySelectorAll(".vrow").length > 0 && (function () { w.eval("listenHubGo('en','passive')"); var g5 = D.querySelector('[data-g6="G5"]'); return !!g5 && g5.open === true; })());
check("C2 EN link box co nhan real", !!D.getElementById("myListenLinkBox") && D.getElementById("myListenLinkBox").innerHTML.indexOf(REAL) >= 0);
openPractice("tc", "viewPracticeTc");
check("C3 TC passive (v267 WB T3/S11: bo details #passiveVideoTc; video giai tri ve G5 #videoNewEnttc hien ngay; hub passive mo G5)", !D.getElementById("passiveVideoTc") && !!D.getElementById("videoNewEnttc") && D.getElementById("videoNewEnttc").querySelectorAll(".vrow").length > 0 && (function () { w.eval("listenHubGo('tc','passive')"); var g5 = D.querySelector('[data-g6="G5"]'); return !!g5 && g5.open === true; })());
openPractice("tp", "viewPracticeTp");
check("C4 TP passive (v267 WB T3/S11: bo details #passiveVideoTp; video giai tri ve G5 #videoNewEnttp hien ngay; hub passive mo G5)", !D.getElementById("passiveVideoTp") && !!D.getElementById("videoNewEnttp") && D.getElementById("videoNewEnttp").querySelectorAll(".vrow").length > 0 && (function () { w.eval("listenHubGo('tp','passive')"); var g5 = D.querySelector('[data-g6="G5"]'); return !!g5 && g5.open === true; })());
openPractice("zh", "viewPracticeZh");
check("C5 ZH passive HSK1 co nhan real", appHTML().indexOf(REAL) >= 0);
w.eval("openLesson({type:'workspace', wsVideoKey:'voa-break-the-news'})");
check("C6 workspace co nhan mixed", hasMIXED());
check("C7 workspace ghi 'giong may' o phan bai tap theo cau", appHTML().indexOf("phần nghe theo câu dùng giọng máy") >= 0);

/* (E) Kiem tra cuoi chang TC/TP: nut Nghe script + nhan tts. */
w.eval("tcOpenStep('c0','practice')");
check("E1 TC check co nhan tts", hasTTS());
check("E2 TC check co nut Nghe script", D.querySelectorAll(".tcCheckListen").length > 0, "got " + D.querySelectorAll(".tcCheckListen").length);
check("E3 TC check nut dau tien co script tieng Anh", (D.querySelector(".tcCheckListen") || {}).dataset && D.querySelector(".tcCheckListen").dataset.script && D.querySelector(".tcCheckListen").dataset.script.length > 5, (D.querySelector(".tcCheckListen") || {}).dataset && D.querySelector(".tcCheckListen").dataset.script);
if (D.querySelector(".tcCheckListen")) { click(".tcCheckListen"); check("E4 TC check bam nut Nghe khong loi", true); }
w.eval("tpOpenStep('k1','practice')"); /* k0 chi co cau Hangul, khong co cau Nghe — dung k1 (4 cau Nghe) */
check("E5 TP check co nhan tts", hasTTS());
check("E6 TP check co nut Nghe script", D.querySelectorAll(".tpCheckListen").length > 0, "got " + D.querySelectorAll(".tpCheckListen").length);
check("E7 TP check nut dau tien co script tieng Han", (D.querySelector(".tpCheckListen") || {}).dataset && /[가-힣]/.test(D.querySelector(".tpCheckListen").dataset.script || ""), (D.querySelector(".tpCheckListen") || {}).dataset && D.querySelector(".tpCheckListen").dataset.script);
if (D.querySelector(".tpCheckListen")) { click(".tpCheckListen"); check("E8 TP check bam nut Nghe khong loi", true); }

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
