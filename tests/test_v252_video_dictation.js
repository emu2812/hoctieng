/* test_v252_video_dictation.js — v252 song 2-E: noi audio THAT cua video vao
   Nghe chep + Shadowing cho 4 video VIDEO_LINES (thay TTS doc phu de).
   Thiet ke (b): VIDEO_LINES khong co moc thoi gian tung cau nen khong seek theo
   cau — hien player YouTube nocookie ca video (giong that) + transcript tung cau,
   ghi ro "Nghe giọng thật trong video; chưa có mốc từng câu nên nghe cả đoạn
   rồi chép từng câu theo phụ đề."
   Kiem: A VIDEO_LINES 4 key dung so cau + khong co truong moc; B moi video:
   man nghe chep co iframe nocookie dung videoId + nhan real + cau ghi ro,
   KHONG nhan tts, nut dcPlay phat video (autoplay=1) va KHONG goi TTS,
   du so cau; C Shadowing Xem/Luyen (skillSpeak + skillListenLong view) tuong tu;
   D Shadowing 10 buoc (buoc 1 + buoc 2) tuong tu; E muc nghe chep KHONG tu video
   (listeningPlus thuong, TP_LISTEN, skillSpeak thuong) van TTS + nhan giong may,
   khong iframe video.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v252_video_dictation.js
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
const NOTE = "Nghe giọng thật trong video; chưa có mốc từng câu nên nghe cả đoạn rồi chép từng câu theo phụ đề.";

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const D = w.document;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let speakCalls = 0;
w.speechSynthesis = { cancel() {}, speak() { speakCalls++; }, getVoices() { return []; } };
w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
function appHTML() { return D.getElementById("app").innerHTML; }
function hasTTS() { return appHTML().indexOf(TTS) >= 0; }
function hasREAL() { return appHTML().indexOf(REAL) >= 0; }
function hasNOTE() { return appHTML().indexOf(NOTE) >= 0; }
function frame() { return D.getElementById("videoRealFrame"); }
function frameSrc() { const f = frame(); return f ? f.getAttribute("src") : ""; }
function click(sel) { const el = D.querySelector(sel); if (!el) return false; el.click(); return true; }
function resetSpeak() { speakCalls = 0; }
function normT(t) { return String(t || "").replace(/\s+/g, " ").trim(); }
function sentsCoverLines(v) {
  const joined = normT(w.eval("curLesson.sents.join(' ')"));
  const lines = w.eval("VIDEO_LINES['" + v.key + "']");
  return lines.every(function (x) { return joined.indexOf(normT(x.en)) >= 0; });
}

const VIDEOS = [
  { key: "voa-break-the-news", vid: "BKNJxpdNAtY", n: 11 }, /* SUA 07/12 v286: 12->11 theo transcript VOA moi (QD-0612-23) */
  { key: "zh-e10", vid: "5IgodoE6WUk", n: 24 },
  /* SUA 29/11 v266 W4 TC#13: tc-e5 BBC NzYxS_Xy0oM (30 cau) -> Friends S8SfNWz4LPg (5 cum da kiem chung);
     5 cum ngan gop thanh 2 cau chep (s: 2) nhung van bao het 5 cum (sentsCoverLines). */
  { key: "tc-e5", vid: "S8SfNWz4LPg", n: 5, s: 2 },
  { key: "tp-e10", vid: "O8cvIyMcBUY", n: 11 }
];

/* (A) VIDEO_LINES: dung so cau, khong co moc thoi gian. */
VIDEOS.forEach(function (v) {
  const lines = w.eval("VIDEO_LINES['" + v.key + "']");
  check("A " + v.key + " co " + v.n + " cau phu de", lines && lines.length === v.n, "got=" + (lines && lines.length));
  check("A " + v.key + " khong co moc start/end/time", lines && lines.every(function (x) { return !("start" in x) && !("end" in x) && !("t" in x) && !("time" in x); }));
});

/* (B/C/D) Moi video: dictation + shadow view (2 duong) + shadow 10 buoc. */
VIDEOS.forEach(function (v) {
  const zi = w.eval("videoLinesEnsure('" + v.key + "')");
  check("B " + v.key + " videoLinesEnsure tra idx", !!zi && typeof zi.listen === "number" && typeof zi.speak === "number", JSON.stringify(zi));

  /* B1 — Nghe chep: man ly thuyet co video. */
  resetSpeak();
  w.eval("openLesson({type:'dictation', idx:" + zi.listen + "})");
  check("B1 " + v.key + " dict ly thuyet co iframe nocookie dung videoId", frameSrc() === "https://www.youtube-nocookie.com/embed/" + v.vid + "?rel=0", frameSrc());
  check("B1 " + v.key + " dict ly thuyet iframe >=200px", !!frame() && (frame().getAttribute("style") || "").indexOf("min-height:200px") >= 0);
  check("B1 " + v.key + " dict ly thuyet co nhan real + cau ghi ro", hasREAL() && hasNOTE());
  check("B1 " + v.key + " dict ly thuyet KHONG nhan tts", !hasTTS());
  /* B2 — Nghe chep: man chinh. */
  check("B2 " + v.key + " dict co nut Vao nghe chep", click("#dcTheoryGo"));
  check("B2 " + v.key + " dict man chinh co du " + v.n + " cau phu de trong cau chep (splitSentencesEN tach cau dai thanh " + w.eval("curLesson.sents.length") + " cau chep; tc-e5: 5 cum ngan gop thanh 2 cau chep)", sentsCoverLines(v) && w.eval("curLesson.sents.length") >= (v.s || v.n), "sents=" + w.eval("curLesson.sents.length"));
  check("B2 " + v.key + " dict man chinh co iframe nocookie dung videoId", frameSrc() === "https://www.youtube-nocookie.com/embed/" + v.vid + "?rel=0", frameSrc());
  check("B2 " + v.key + " dict man chinh co nhan real + cau ghi ro", hasREAL() && hasNOTE());
  check("B2 " + v.key + " dict man chinh KHONG nhan tts", !hasTTS());
  const dcPlay = D.getElementById("dcPlay");
  check("B2 " + v.key + " nut dcPlay ghi phat video", !!dcPlay && dcPlay.textContent.indexOf("Phát video") >= 0, dcPlay && dcPlay.textContent);
  check("B2 " + v.key + " dict KHONG co nut toc do TTS", !D.getElementById("dcRate"));
  resetSpeak();
  check("B2 " + v.key + " bam dcPlay phat video (autoplay=1)", click("#dcPlay") && frameSrc().indexOf("autoplay=1") >= 0, frameSrc());
  check("B2 " + v.key + " bam dcPlay KHONG goi TTS", speakCalls === 0, "speakCalls=" + speakCalls);

  /* C1 — Shadowing Xem/Luyen qua skillSpeak (nut bai tap cua video). */
  resetSpeak();
  w.eval("openLesson({type:'skillSpeak', idx:" + zi.speak + "})");
  check("C1 " + v.key + " skillSpeak ly thuyet co iframe dung videoId", frameSrc() === "https://www.youtube-nocookie.com/embed/" + v.vid + "?rel=0", frameSrc());
  check("C1 " + v.key + " skillSpeak ly thuyet co nhan real + cau ghi ro", hasREAL() && hasNOTE());
  check("C1 " + v.key + " skillSpeak ly thuyet KHONG nhan tts", !hasTTS());
  check("C1 " + v.key + " skillSpeak co nut Vao luyen tap", click("#spTheoryGo"));
  check("C1 " + v.key + " skillSpeak du " + v.n + " cau hoi thoai", w.eval("__C.speaking[" + zi.speak + "].lines.length") === v.n);
  check("C1 " + v.key + " skillSpeak 1 cau/man (SUA 11/12 v294)", D.querySelectorAll("[data-speakline]").length === 1, "got=" + D.querySelectorAll("[data-speakline]").length);
  check("C1 " + v.key + " skillSpeak man luyen co iframe dung videoId", frameSrc() === "https://www.youtube-nocookie.com/embed/" + v.vid + "?rel=0", frameSrc());
  check("C1 " + v.key + " skillSpeak man luyen co nhan real + cau ghi ro", hasREAL() && hasNOTE());
  check("C1 " + v.key + " skillSpeak man luyen KHONG nhan tts", !hasTTS());
  resetSpeak();
  const sl = D.querySelector("[data-speakline]");
  check("C1 " + v.key + " bam nghe 1 cau phat video (autoplay=1)", !!sl && (sl.click(), frameSrc().indexOf("autoplay=1") >= 0), frameSrc());
  check("C1 " + v.key + " bam nghe 1 cau KHONG goi TTS", speakCalls === 0, "speakCalls=" + speakCalls);

  /* C2 — Shadowing Xem/Luyen qua skillListenLong view. */
  resetSpeak();
  w.eval("openLesson({type:'skillListenLong', idx:" + zi.listen + ", shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
  check("C2 " + v.key + " shadow view co du " + v.n + " cau phu de trong cau nhai (tc-e5: 5 cum ngan gop thanh 3 cau nhai)", (function () { const joined = normT(w.eval("curLesson.shadowSents.join(' ')")); return w.eval("VIDEO_LINES['" + v.key + "']").every(function (x) { return joined.indexOf(normT(x.en)) >= 0; }); })() && w.eval("curLesson.shadowSents.length") >= (v.s || v.n), "sents=" + w.eval("curLesson.shadowSents.length"));
  check("C2 " + v.key + " shadow view co iframe dung videoId", frameSrc() === "https://www.youtube-nocookie.com/embed/" + v.vid + "?rel=0", frameSrc());
  check("C2 " + v.key + " shadow view co nhan real + cau ghi ro", hasREAL() && hasNOTE());
  check("C2 " + v.key + " shadow view KHONG nhan tts", !hasTTS());
  const shPlay = D.getElementById("shPlay");
  check("C2 " + v.key + " nut shPlay ghi phat video", !!shPlay && shPlay.textContent.indexOf("Phát video") >= 0, shPlay && shPlay.textContent);
  resetSpeak();
  check("C2 " + v.key + " bam shPlay phat video (autoplay=1)", click("#shPlay") && frameSrc().indexOf("autoplay=1") >= 0, frameSrc());
  check("C2 " + v.key + " bam shPlay KHONG goi TTS", speakCalls === 0, "speakCalls=" + speakCalls);

  /* D — Shadowing 10 buoc: buoc 1 (nghe toan bai) + buoc 2 (nghe cau mau). */
  resetSpeak();
  w.eval("openLesson({type:'skillListenLong', idx:" + zi.listen + ", shadow:true, shadowMode:'steps', shadowStep:1, shadowStepsDone:{}, shadowWeak:[], shadowStepIdx:0, shadowTurn:'listen', shadowRecUrl:'', shadowStepsFinished:false})");
  check("D " + v.key + " shadow buoc 1 co iframe dung videoId", frameSrc() === "https://www.youtube-nocookie.com/embed/" + v.vid + "?rel=0", frameSrc());
  check("D " + v.key + " shadow buoc 1 co nhan real + cau ghi ro", hasREAL() && hasNOTE());
  check("D " + v.key + " shadow buoc 1 KHONG nhan tts", !hasTTS());
  const spAll = D.getElementById("shStepPlayAll");
  check("D " + v.key + " nut Nghe toan bai doi thanh phat video", !!spAll && spAll.textContent.indexOf("Phát video") >= 0, spAll && spAll.textContent);
  resetSpeak();
  check("D " + v.key + " bam Nghe toan bai phat video (autoplay=1)", click("#shStepPlayAll") && frameSrc().indexOf("autoplay=1") >= 0, frameSrc());
  check("D " + v.key + " bam Nghe toan bai KHONG goi TTS", speakCalls === 0, "speakCalls=" + speakCalls);
  check("D " + v.key + " sang buoc 2 duoc", click("#shStepDone"));
  const sp2 = D.getElementById("shStepPlay");
  check("D " + v.key + " buoc 2 nut nghe doi thanh phat video", !!sp2 && sp2.textContent.indexOf("Phát video") >= 0, sp2 && sp2.textContent);
  resetSpeak();
  check("D " + v.key + " buoc 2 bam nghe phat video (autoplay=1)", click("#shStepPlay") && frameSrc().indexOf("autoplay=1") >= 0, frameSrc());
  check("D " + v.key + " buoc 2 bam nghe KHONG goi TTS", speakCalls === 0, "speakCalls=" + speakCalls);
});

/* (E) Hoi quy: muc nghe chep KHONG tu video van TTS + nhan giong may. */
w.eval("openLesson({type:'dictation', idx:0})"); click("#dcTheoryGo");
check("E1 dict listeningPlus thuong co nhan tts", hasTTS());
check("E1 dict listeningPlus thuong KHONG co iframe video", !frame());
check("E1 dict listeningPlus thuong nut dcPlay la Nghe cau", !!D.getElementById("dcPlay") && D.getElementById("dcPlay").textContent.indexOf("Nghe câu") >= 0);
check("E1 dict listeningPlus thuong co nut toc do TTS", !!D.getElementById("dcRate"));
resetSpeak();
click("#dcPlay");
check("E1 dict listeningPlus thuong bam Nghe cau GOI TTS", speakCalls === 1, "speakCalls=" + speakCalls);

w.eval("openLesson({type:'dictation', idx:0, src:'tpListen'})"); click("#dcTheoryGo");
check("E2 dict TP_LISTEN co nhan tts", hasTTS());
check("E2 dict TP_LISTEN KHONG co iframe video", !frame());

w.eval("openLesson({type:'skillListenLong', idx:0, shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
check("E3 shadow view listeningPlus thuong co nhan tts", hasTTS());
check("E3 shadow view listeningPlus thuong KHONG co iframe video", !frame());

const spPlain = w.eval("(function(){ for (var i=0;i<__C.speaking.length;i++) if (!__C.speaking[i].videoKey) return i; return -1; })()");
if (spPlain >= 0) {
  w.eval("openLesson({type:'skillSpeak', idx:" + spPlain + "})"); click("#spTheoryGo");
  check("E4 skillSpeak thuong co nhan tts", hasTTS());
  check("E4 skillSpeak thuong KHONG co iframe video", !frame());
} else { check("E4 skillSpeak thuong (khong tim duoc bai thuong)", false); }

/* (F) Chi 1 dinh nghia helper moi, khong dinh nghia lai listenVoiceLabelHTML. */
check("F1 chi 1 dinh nghia videoRealVoiceHTML", (htmlSrc.match(/function videoRealVoiceHTML/g) || []).length === 1);
check("F2 chi 1 dinh nghia videoRealVoiceInfoForItem", (htmlSrc.match(/function videoRealVoiceInfoForItem/g) || []).length === 1);
check("F3 chi 1 dinh nghia listenVoiceLabelHTML (khong dinh nghia lai)", (htmlSrc.match(/function listenVoiceLabelHTML/g) || []).length === 1);
check("F4 comment v252 co mat", (htmlSrc.match(/v252: video giong that dict\/shadow/g) || []).length >= 10, "count=" + (htmlSrc.match(/v252: video giong that dict\/shadow/g) || []).length);

console.log("\nTOTAL: " + total + " checks, FAIL: " + fails);
process.exit(fails ? 1 : 0);
