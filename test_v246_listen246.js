/* test_v246_listen246.js — v246: nghe chep + Shadowing TP + Shadowing 10 buoc ZH/TC/TP + Nghe thu dong — video EN/TC/TP.
   (a) TP_LISTEN gan engine nghe chep + Shadowing theo mau EN/video: tpListenItem map sang shape
   listeningPlus (topic/title, section "TOPIK — Nghe", band "TOPIK Part N", questions MC, text=script,
   giu nguyen nhan "여자:"/"남자:"); listenHubGo tp dict/shadowView qua TP_LISTEN (bai dau chua xong
   theo skillDone dictationTp:/listenLongTp:), khong mo video tp-e10 nua; skillKey dictationTp:/listenLongTp:;
   SRS lessonId "tp:"+idx; loi "dictationTp"/"shadowLongTp:"/"shadowTp:".
   (b) Shadowing 10 buoc cho ZH/TC/TP theo mau EN: cung 10 buoc (SHADOW_STEPS), cung co che cham/tién
   trinh; zh qua videoLinesEnsure zh-e10, tc qua tc-e5, tp qua TP_LISTEN; SR + phat theo he chu
   (shadowSrLang / speakAuto); cau khong phai tieng Anh khong nut bam tu tra IPA, khong checkbox "Hien phien am".
   (c) Hang "Nghe thu dong — video" vao hub nghe EN/TC/TP theo mau ZH: hub ZH/TC/TP 8 hang, EN 9 hang
   (tu v252: them hang "Nghe giong that — VOA" sau compre, chi EN); cung thu tu
   compre,dict,shadowView,shadowSteps,podcast,passive,video,link (EN chen voa sau compre); LISTEN_HUB_NOTE ca 4 ""; muc thu dong
   EN 3 video (Friends en-e2..e4; en-e1 dead — SUA 07/12 v286: 4->3 do en-e1 dead, T2 P7), TC 5 video, TP 10 video, render bang vidLazyHTML tu VIDEO_NEW kind giaitri;
   ZH giu nguyen "Luyen nghe va doc HSK1 trong 30 ngay (29 tap)".
   Kiem: (A) cache v246 + chuoi cam; (B) hang hub + ghi chu; (C) TP dictation chay tron 1 bai;
   (D) Shadowing 10 buoc ca 4 track; (E) muc thu dong trong tab Luyen tap + listenHubGo passive;
   (F) tong so khong doi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v246_listen246.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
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

/* (A) Cache + chuoi cam. */
check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341 (SUA 28/11 v266: v265->v266; SUA 29/11 v268: bump v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
check("A2 sw.js v304===0 && v359===1 (am phu dinh dang an toan; SUA 29/11 v268: am phu dinh v267->v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v304=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v350=" + (swSrc.match(/ielts-cache-v359/g) || []).length);
check("A3 khong co chuoi cam Wav2Vec2", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0 && (contentNewSrc.match(/Wav2Vec2/g) || []).length === 0);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const D = w.document;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
/* listeningPlus tang len khi videoLinesEnsure chay (zh-e10/tc-e5 moi them 1 muc) — do truoc khi goi no. */
const lpLen0 = w.eval("__C.listeningPlus.length");
function appHTML() { return D.getElementById("app").innerHTML; }
function click(sel) { const el = D.querySelector(sel); if (!el) return false; el.click(); return true; }

/* (B) Hang hub + ghi chu. */
const CANON = ["compre", "dict", "shadowView", "shadowSteps", "podcast", "passive", "video", "link"];
const CANON_EN = ["compre", "voa", "dict", "shadowView", "shadowSteps", "podcast", "passive", "video", "link"]; /* v252: EN them hang voa sau compre */
const rows = w.eval("LISTEN_HUB_ROWS");
const note = w.eval("LISTEN_HUB_NOTE");
["en", "zh", "tc", "tp"].forEach(function (tr) {
  const exp = tr === "en" ? CANON_EN : CANON;
  check("B hub " + tr + " " + exp.length + " hang, dung thu tu", rows[tr] && rows[tr].length === exp.length && JSON.stringify(rows[tr].map(r => r.k)) === JSON.stringify(exp),
    rows[tr] ? JSON.stringify(rows[tr].map(r => r.k)) : "MISSING");
  check("B note " + tr + ' === ""', note[tr] === "", JSON.stringify(note[tr]));
});

/* (C) TP dictation chay tron 1 bai. */
check("C0 TP_LISTEN 74 muc, TP_LISTEN[0] dung du lieu (SUA 29/11 v266 W5: +4 bai Nghe p4 dai, 70->74)", w.eval("TP_LISTEN.length") === 74 && w.eval("TP_LISTEN[0].title") === "Nghe câu ngắn 1" && w.eval("TP_LISTEN[0].script") === "이것은 사과입니다.");
w.eval('listenHubGo("tp","dict")');
let l = w.curLesson;
check("C1 listenHubGo tp dict -> dictation/src tpListen/idx 0", l && l.type === "dictation" && l.src === "tpListen" && l.idx === 0,
  JSON.stringify(l && { type: l.type, src: l.src, idx: l.idx }));
check("C2 skillKey dictationTp:0", l && l.skillKey === "dictationTp:0", l && l.skillKey);
check("C3 sents tu script TP_LISTEN[0]", l && JSON.stringify(l.sents) === JSON.stringify(["이것은 사과입니다."]), JSON.stringify(l && l.sents));
check("C4 HTML co tieu de bai", appHTML().indexOf("Nghe câu ngắn 1") >= 0);
check("C5 click dcTheoryGo vao bai", click("#dcTheoryGo"));
const inp = D.getElementById("dcInp");
check("C6 co o go dcInp", !!inp);
if (inp) { inp.value = "이것은 사과입니다."; }
check("C7 click dcCheck", click("#dcCheck"));
check("C8 res good sau khi go dung", l.res && l.res[0] === "good", "res=" + JSON.stringify(l.res));
check("C9 click dcFinish -> pha U9 quiz", click("#dcFinish") && l.u9phase === true, "u9phase=" + l.u9phase);
check("C10 U9 quiz hien cau hoi TP_LISTEN[0]", appHTML().indexOf("Người nói đang nói về cái gì?") >= 0);
check("C11 chon dap an dung U9", click('[data-u9opt="' + l.u9quizQs[0].a + '"]'));
check("C12 U9 tra loi dung", l.u9ans && l.u9ans[0] && l.u9ans[0].ok === true, JSON.stringify(l.u9ans));
check("C13 click u9Finish -> xong bai", click("#u9Finish"));
check("C14 skillDone dictationTp:0", !!(w.state.skillDone && w.state.skillDone["dictationTp:0"]));
check("C15 SRS key srs:dictation:tp:0:0", !!(w.state.hard && w.state.hard["srs:dictation:tp:0:0"]), Object.keys(w.state.hard || {}).join(","));
check("C16 HTML tong ket Xong bai nghe chep", appHTML().indexOf("Xong bài nghe chép!") >= 0);
w.eval('listenHubGo("tp","dict")');
check("C17 hub dict tp chon bai 1 sau khi xong bai 0", w.curLesson && w.curLesson.idx === 1, "idx=" + (w.curLesson && w.curLesson.idx));

/* (D) Shadowing 10 buoc ca 4 track. */
check("D0 SHADOW_STEPS = 10 buoc", w.eval("SHADOW_STEPS.length") === 10, "got " + w.eval("SHADOW_STEPS.length"));
w.eval('listenHubGo("tp","shadowSteps")');
l = w.curLesson;
check("D1 tp shadowSteps -> skillListenLong/shadow steps buoc 1", l && l.type === "skillListenLong" && l.src === "tpListen" && l.shadow === true && l.shadowMode === "steps" && l.shadowStep === 1,
  JSON.stringify(l && { type: l.type, src: l.src, mode: l.shadowMode, step: l.shadowStep }));
check("D2 tp shadowSteps HTML Buoc 1/10", appHTML().indexOf("Bước 1/10") >= 0);
check("D3 click shStepDone buoc 1 -> buoc 2", click("#shStepDone") && l.shadowStep === 2, "step=" + l.shadowStep);
check("D4 tp buoc 2 cau Han text thuong, khong nut IPA", appHTML().indexOf("data-sw=") < 0 && appHTML().indexOf("이것은 사과입니다.") >= 0);
w.eval('listenHubGo("zh","shadowSteps")');
l = w.curLesson;
const zhIdx = w.eval('videoLinesEnsure("zh-e10").listen');
check("D5 zh shadowSteps qua video zh-e10, buoc 1", l && l.type === "skillListenLong" && l.shadowMode === "steps" && l.shadowStep === 1 && l.idx === zhIdx,
  JSON.stringify(l && { idx: l.idx, mode: l.shadowMode, step: l.shadowStep }) + " videoListen=" + zhIdx);
check("D6 zh HTML Buoc 1/10", appHTML().indexOf("Bước 1/10") >= 0);
w.eval('listenHubGo("tc","shadowSteps")');
l = w.curLesson;
const tcIdx = w.eval('videoLinesEnsure("tc-e5").listen');
check("D7 tc shadowSteps qua video tc-e5, buoc 1", l && l.type === "skillListenLong" && l.shadowMode === "steps" && l.shadowStep === 1 && l.idx === tcIdx,
  JSON.stringify(l && { idx: l.idx, mode: l.shadowMode, step: l.shadowStep }) + " videoListen=" + tcIdx);
w.eval('listenHubGo("en","shadowSteps")');
l = w.curLesson;
check("D8 en shadowSteps van chay, buoc 1", l && l.shadowMode === "steps" && l.shadowStep === 1, JSON.stringify(l && { mode: l.shadowMode, step: l.shadowStep }));
check("D9 click shStepDone EN buoc 1 -> buoc 2 co nut tu data-sw", click("#shStepDone") && appHTML().indexOf("data-sw=") >= 0);
w.eval('listenHubGo("tp","shadowView")');
l = w.curLesson;
check("D10 tp shadowView -> skillListenLong view, khong nut IPA/checkbox", l && l.type === "skillListenLong" && l.shadowMode === "view" && appHTML().indexOf("data-sw=") < 0 && appHTML().indexOf('id="shIpa"') < 0,
  JSON.stringify(l && { type: l.type, mode: l.shadowMode }));

/* (E) Muc thu dong trong tab Luyen tap + listenHubGo passive. */
function openPractice(track, fn) {
  w.eval("state.track='" + track + "';");
  w.eval("var __app=document.querySelector('#app'); " + fn + "(__app);");
}
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo cum truoc roi moi dem/bam
   nut ben trong. Dong cum khong park lai (chi mo lan dau moi tra noi dung ve). */
function openCluster(g6) { var c = D.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }
function closeCluster(g6) { var c = D.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && c.open) { c.open = false; c.dispatchEvent(new w.Event("toggle")); } }
openPractice("en", "viewPractice");
openCluster("G5"); /* E1/E2: videoNew + dong dan o cum Giai tri G5 */
openCluster("G3"); /* E3: 8 nut data-lhub o cum Luyen nghe-nói-doc-viet G3 */
check("E1 EN khong con #passiveVideoEn; G5 #videoNewEnten co 3 video Friends hien ngay (v267 WB T3/S11) (SUA 07/12 v286: 4->3 do en-e1 dead, T2 P7)", !D.getElementById("passiveVideoEn") && (function () { var e = D.getElementById("videoNewEnten"); return e && e.querySelectorAll(".vrow").length === 3 && e.textContent.indexOf("Friends") >= 0; })());
check("E2 EN G5 co dong dan Nghe thu dong (v267 WB T3)", (function () { var g = D.querySelector('[data-g6="G5"]'); return g && g.textContent.indexOf("Nghe thụ động — chỉ nghe và xem cho vui") >= 0; })());
check("E3 EN hub co 8 nut data-lhub (v267 WB T4: bo hang dict — EN da co the Nghe chep rieng trong G3)", D.querySelectorAll('#app [data-lhub]').length === 8, "got " + D.querySelectorAll('#app [data-lhub]').length);
closeCluster("G5"); /* E4: dong G5 truoc de listenHubGo mo lai that (khong phai mo san) */
w.eval('listenHubGo("en","passive")');
check("E4 listenHubGo en passive mo nhom G5 (v267 WB T3)", (function () { var g = D.querySelector('[data-g6="G5"]'); return g && g.open === true; })(), "open=" + (D.querySelector('[data-g6="G5"]') || {}).open);
openPractice("tc", "viewPracticeTc");
openCluster("G5"); /* E5: videoNew o G5 */
openCluster("G3"); /* E6: 8 nut data-lhub o G3 */
check("E5 TC khong con #passiveVideoTc; G5 #videoNewEnttc co 5 video hien ngay (v267 WB T3/S11)", !D.getElementById("passiveVideoTc") && (function () { var e = D.getElementById("videoNewEnttc"); return e && e.querySelectorAll(".vrow").length === 5; })());
check("E6 TC hub co 8 nut data-lhub", D.querySelectorAll('#app [data-lhub]').length === 8, "got " + D.querySelectorAll('#app [data-lhub]').length);
closeCluster("G5"); /* E7: dong G5 truoc de listenHubGo mo lai that */
w.eval('listenHubGo("tc","passive")');
check("E7 listenHubGo tc passive mo nhom G5 (v267 WB T3)", (function () { var g = D.querySelector('[data-g6="G5"]'); return g && g.open === true; })(), "open=" + (D.querySelector('[data-g6="G5"]') || {}).open);
openPractice("tp", "viewPracticeTp");
openCluster("G5"); /* E8: videoNew o G5 */
openCluster("G3"); /* E9: 8 nut data-lhub o G3 */
check("E8 TP khong con #passiveVideoTp; G5 #videoNewEnttp co 10 video hien ngay (v267 WB T3/S11)", !D.getElementById("passiveVideoTp") && (function () { var e = D.getElementById("videoNewEnttp"); return e && e.querySelectorAll(".vrow").length === 10; })());
check("E9 TP hub co 8 nut data-lhub", D.querySelectorAll('#app [data-lhub]').length === 8, "got " + D.querySelectorAll('#app [data-lhub]').length);
closeCluster("G5"); /* E10: dong G5 truoc de listenHubGo mo lai that */
w.eval('listenHubGo("tp","passive")');
check("E10 listenHubGo tp passive mo nhom G5 (v267 WB T3)", (function () { var g = D.querySelector('[data-g6="G5"]'); return g && g.open === true; })(), "open=" + (D.querySelector('[data-g6="G5"]') || {}).open);
openPractice("zh", "viewPracticeZh");
openCluster("G3"); /* E11/E12/E13: muc HSK1 thu dong + 8 nut data-lhub o G3 */
check("E11 ZH giu muc thu dong HSK1 29 tap", appHTML().indexOf("Luyện nghe và đọc HSK1 trong 30 ngày (29 tập)") >= 0);
check("E12 ZH hub co 8 nut data-lhub", D.querySelectorAll('#app [data-lhub]').length === 8, "got " + D.querySelectorAll('#app [data-lhub]').length);
w.eval('listenHubGo("zh","passive")');
(function () {
  const dts = D.querySelectorAll("#app details");
  let opened = false;
  for (let d = 0; d < dts.length; d++) { const sm = dts[d].querySelector("summary"); if (sm && sm.textContent.indexOf("Luyện nghe và đọc HSK1") === 0 && dts[d].open) opened = true; }
  check("E13 listenHubGo zh passive mo muc HSK1", opened);
})();

/* (F) Tong so khong doi. */
check("SUA 01/01 v335: TC_LISTEN 240->242 do F4 +2 hoi thoai Part 3; SUA 30/12 v328: Nghe ZH 131->167 (+36 doan chặng 7); TC 240 + LP 174 khong doi; F1 ZH_LISTENING 167 / TC_LISTEN 240 / listeningPlus 174 (SUA 21/12 v311 run13-fix: ZH 127->131 do +4 doan Nghe L-08 chang 1, GĐ2) (SUA 19/12 v308 Dot A: TC_LISTEN 160->240 do +80 muc 4 mang ADD, LP 164->174 do +10 muc Nghe dai; SUA 05/12 v284: ZH_LISTENING 125->127 do +2 doan Nghe moi v284-hsk3-l-p3-01 + v284-hsk4-l-p1-03, LP 156->164 do +8 bo Nghe EN S4; SUA 05/12 v283: ZH_LISTENING 69->125 do +56 doan Nghe V13; SUA 29/11 v268 (TRIAGE w-t2-en-b): V5 +2 bo Nghe EN, 144->146; SUA 28/11 v266: listeningPlus 136->144 do that tu runtime; SUA 28/11 v266 Z3: +2 doc thoai chang 4; SUA 28/11 v265: +6 bo labelling; do truoc videoLinesEnsure; SUA 05/12 v282: LP 146->156 do V5+L4 +2 bo diagram + L1 +8 bo S1)", w.eval("ZH_LISTENING.length") === 167 && w.eval("TC_LISTEN.length") === 242 && lpLen0 === 174,
  "zh=" + w.eval("ZH_LISTENING.length") + " tc=" + w.eval("TC_LISTEN.length") + " lp0=" + lpLen0);
check("F2 VIDEO_NEW en 19 / zh 23 / tc 22 / tp 31 (SUA 19/12 v308 Dot A: tp 29->31 do khoi phuc tp-w12/tp-w18; SUA 28/11 v266: zh 24->23 do song 2 go zh-e7 private, VIDEO_NEW 93->92; SUA 01/12 v271: tp 28->29, tp-w10/tp-w12/tp-w17/tp-w18 thay bang tp-w10a/b/c + tp-w17a/b; SUA 07/12 v286: en 20->19 do en-e1 dead, T2 P7; SUA 26/12 v319: tc 21->22 do thêm tc-w17 (oEmzTPz4wfQ, IIG))", w.eval('videoNewList("en").length') === 19 && w.eval('videoNewList("zh").length') === 23 && w.eval('videoNewList("tc").length') === 22 && w.eval('videoNewList("tp").length') === 31,
  "en=" + w.eval('videoNewList("en").length') + " zh=" + w.eval('videoNewList("zh").length') + " tc=" + w.eval('videoNewList("tc").length') + " tp=" + w.eval('videoNewList("tp").length'));
check("F3 VIDEO_LINES 12 khoa (SUA 05/12 v284 v284-02: +8 key phu de video giai tri — en-e2/e3/e4, tc-e1/e3/e4, tp-e6/e8)", Object.keys(w.eval("VIDEO_LINES") || {}).length === 12, JSON.stringify(Object.keys(w.eval("VIDEO_LINES") || {})));

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);