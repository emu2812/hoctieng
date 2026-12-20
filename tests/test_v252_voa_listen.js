/* test_v252_voa_listen.js — v252 song 2-D: 3 bai nghe giong that VOA (EN).
   Kiem: A kho VOA_LISTEN_EN du truong, audio mp3 VOA, transcript day + khop cau hoi;
   B hub EN co hang voa, hub ZH/TC/TP khong co;
   C man bai: audio tag src dung, nhan giong that, nut hien/an transcript hoat dong;
   D quiz 4 cau qua renderQuizEngine: dung/sai cham dung, xong bai ghi skillDone + XP;
   E listenHubGo("en","voa") mo bai voaListen, track khac khong mo;
   F lo trinh EN: 3 bai nam o chuong Band 3,0 / 3,5 / 4,0, moi chuong 1 bai.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v252_voa_listen.js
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

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
const D = w.document;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
function appHTML() { return D.getElementById("app").innerHTML; }
function click(sel) { const el = D.querySelector(sel); if (!el) return false; el.click(); return true; }
function clickOpt(origIdx) {
  const btns = Array.from(D.querySelectorAll("#quizBox .q-opt"));
  const b = btns.find(x => +x.dataset.i === origIdx);
  if (!b) return false; b.click(); return true;
}
function clickNext() { return click("#quizNext"); }

const VOA = w.eval("VOA_LISTEN_EN");
const LABEL = "🎙 Giọng thật — người đọc VOA (giọng Mỹ, tốc độ chậm ~100 từ/phút). Không phải giọng Anh-Anh. Audio + transcript: VOA Learning English (public domain).";

/* (A) Kho du lieu. */
check("A1 kho co dung 3 bai", Array.isArray(VOA) && VOA.length === 3, "len=" + (VOA && VOA.length));
check("A2 id duy nhat", new Set(VOA.map(r => r.id)).size === 3, VOA.map(r => r.id).join(","));
VOA.forEach(function (r, i) {
  check("A3." + i + " du truong id/title/topic/band/audio/article/source/transcript/qs",
    !!(r.id && r.title && r.topic && r.band && r.audio && r.article && r.source && r.transcript && r.qs));
  check("A4." + i + " audio dang mp3 VOA",
    /^https:\/\/voa-audio\.voanews\.eu\/vle\/\d{4}\/\d{2}\/\d{2}\/[0-9a-f-]+\.mp3$/.test(r.audio), r.audio);
  check("A5." + i + " source dung chuoi chuan",
    r.source === "VOA Learning English — Words and Their Stories", r.source);
  check("A6." + i + " transcript day (>2000 ky tu), co cau chao ket Anna Matteo",
    r.transcript.length > 2000 && r.transcript.indexOf("Anna Matteo") >= 0, "len=" + r.transcript.length);
  check("A7." + i + " transcript khong lan phan tu dien cuoi bai",
    r.transcript.indexOf("Words in This Story") < 0);
  check("A8." + i + " dung 4 cau hoi, moi cau 4 lua chon + dap an hop le + why",
    r.qs.length === 4 && r.qs.every(function (q) { return q.q && q.o && q.o.length === 4 && q.a >= 0 && q.a <= 3 && q.why; }),
    "qs=" + r.qs.length);
  check("A9." + i + " dap an dung neo dung noi dung transcript (>=2 tu noi dung, hoac 1 tu neu dap an chi co 1 tu)",
    r.qs.every(function (q) {
      const words = String(q.o[q.a]).toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(function (x) { return x.length >= 4; });
      const t = r.transcript.toLowerCase();
      const hit = words.filter(function (x) { return t.indexOf(x) >= 0; }).length;
      return words.length <= 1 ? hit === words.length : hit >= 2;
    }));
});
check("A10 band 3 bai la 3,0 / 3,5 / 4,0 (A2–B1)",
  VOA.map(r => r.band).join("|") === "Band 3,0|Band 3,5|Band 4,0", VOA.map(r => r.band).join(","));
check("A11 comment kho v252 co trong content-new.js",
  contentNewSrc.indexOf("/* v252: 3 bai nghe giong that VOA, public domain */") >= 0);

/* (B) Hub. */
["en", "zh", "tc", "tp"].forEach(function (t) {
  const h = w.eval("listenHubHTML('" + t + "')");
  if (t === "en") {
    check("B1 hub EN co hang voa", h.indexOf('data-lhub="voa"') >= 0);
    check("B2 hub EN ghi ten hang dung", h.indexOf("Nghe giọng thật — VOA") >= 0);
  } else {
    check("B3 hub " + t.toUpperCase() + " khong co hang voa", h.indexOf('data-lhub="voa"') < 0);
  }
});

/* (C) Man bai nghe — bai 0. */
w.eval("openLesson({type:'voaListen', idx:0})");
check("C1 man bai co nhan giong that dung chuoi", appHTML().indexOf(LABEL) >= 0);
const au0 = D.querySelector("audio");
check("C2 co the audio, src dung mp3 bai 0", !!au0 && au0.getAttribute("src") === VOA[0].audio, au0 && au0.getAttribute("src"));
check("C3 audio co controls + preload none", !!au0 && au0.hasAttribute("controls") && au0.getAttribute("preload") === "none");
check("C4 transcript an luc dau", !!D.querySelector("#voaTr") && D.querySelector("#voaTr").style.display === "none");
check("C5 nut transcript + nut Lam bai co mat", !!D.querySelector("#voaTrBtn") && !!D.querySelector("#voaStart"));
click("#voaTrBtn");
check("C6 bam nut hien transcript -> hien + doi nhan nut", D.querySelector("#voaTr").style.display === "block" && D.querySelector("#voaTrBtn").textContent === "Ẩn transcript");
check("C7 transcript hien dung noi dung bai (cau mo dau VOA)", D.querySelector("#voaTr").textContent.indexOf("And now, Words and Their Stories") >= 0);
click("#voaTrBtn");
check("C8 bam lai -> an transcript", D.querySelector("#voaTr").style.display === "none");
const auBefore = D.querySelector("audio");
click("#voaStart");
check("C9 bam Lam bai -> vao quiz Cau 1/4", appHTML().indexOf("Câu 1/4") >= 0);
check("C10 the audio van con sau khi vao quiz", !!D.querySelector("audio") && D.querySelector("audio").getAttribute("src") === VOA[0].audio);
const auQuiz = D.querySelector("audio"); /* v252: VOA giong that — pha quiz khong ve lai <audio> */

/* (D) Quiz 4 cau: Q1 dung, Q2 sai, Q3+Q4 dung -> 3/4 ngay lan dau. */
const qs0 = VOA[0].qs;
check("D1 tra loi dung Q1", clickOpt(qs0[0].a));
check("D2 sau khi tra loi dung, nut Tiep tuc hien", D.querySelector("#quizNext") && D.querySelector("#quizNext").style.display !== "none");
clickNext();
check("D3 sang Cau 2/4", appHTML().indexOf("Câu 2/4") >= 0);
check("D3b the audio khong bi ve lai khi chuyen cau trong quiz (cung node DOM)", D.querySelector("audio") === auQuiz);
const wrong1 = (qs0[1].a + 1) % 4;
check("D4 tra loi sai Q2 lan 1 -> duoc goi y thu lai (khong lo dap an ngay)",
  clickOpt(wrong1) && appHTML().indexOf("Gợi ý 1") >= 0);
check("D5 tra loi sai Q2 lan 2 -> goi y 2 hien giai thich dung bai",
  clickOpt(wrong1) && appHTML().indexOf(qs0[1].why.slice(0, 20)) >= 0);
check("D5b sau 2 lan sai, bam dap an dung moi di tiep duoc", clickOpt(qs0[1].a) && D.querySelector("#quizNext").style.display !== "none");
clickNext();
check("D6 sang Cau 3/4", appHTML().indexOf("Câu 3/4") >= 0);
check("D7 tra loi dung Q3", clickOpt(qs0[2].a));
clickNext();
check("D8 sang Cau 4/4", appHTML().indexOf("Câu 4/4") >= 0);
check("D9 tra loi dung Q4", clickOpt(qs0[3].a));
clickNext();
check("D10 xong bai: man tong ket + 3/4 dung ngay lan dau", appHTML().indexOf("Hoàn thành bài luyện!") >= 0 && appHTML().indexOf("3/4") >= 0, appHTML().slice(0, 200));
check("D11 skillDone voaListen:0 duoc ghi", !!(w.eval("state.skillDone") && w.eval("state.skillDone")["voaListen:0"]));
check("D12 cau sai Q2 vao So loi sai (state.hard co khoa quiz voaListen:0)",
  Object.keys(w.eval("state.hard") || {}).some(function (k) { return k.indexOf("quiz:voaListen:0:1") === 0; }),
  Object.keys(w.eval("state.hard") || {}).filter(function (k) { return k.indexOf("quiz:voaListen") === 0; }).join(","));

/* (E) Hub go. */
w.eval("curLesson = null;");
w.eval("listenHubGo('en','voa')");
check("E1 listenHubGo EN voa mo bai voaListen", w.eval("curLesson && curLesson.type") === "voaListen", String(w.eval("curLesson && curLesson.type")));
w.eval("curLesson = null;");
w.eval("listenHubGo('zh','voa')");
check("E2 listenHubGo ZH voa khong mo bai", w.eval("curLesson") === null);

/* (F) Lo trinh EN. */
[["Band 3,0", 0], ["Band 3,5", 1], ["Band 4,0", 2]].forEach(function (pair) {
  const steps = w.eval("rbChSteps('" + pair[0] + "')");
  const found = steps.filter(function (s) { return s.lesson && s.lesson.type === "voaListen"; });
  check("F1 chuong " + pair[0] + " co dung 1 buoc VOA idx " + pair[1],
    found.length === 1 && found[0].lesson.idx === pair[1] && found[0].doneKey === "voaListen:" + pair[1] && found[0].type === "Nghe giọng thật",
    "found=" + found.length);
});
check("F2 chuong Band 5,0 khong co buoc VOA",
  w.eval("rbChSteps('Band 5,0')").filter(function (s) { return s.lesson && s.lesson.type === "voaListen"; }).length === 0);
check("F3 icon buoc Nghe giong that la tai nghe", w.eval("mapStepEmoji('Nghe giọng thật')") === "🎧");
check("F4 typeMap co voaListen", w.eval("(function(){var m=null;return true;})()") && htmlSrc.indexOf('voaListen: "Nghe giọng thật — VOA"') >= 0);

console.log("\n== " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);
