/* Test jsdom dot quiz shadowing (U1, 25/10):
   - Quiz chi o buoc 0 bai phat am (co video BBC), sau phan noi nhai theo.
   - Cau hoi chi tu du kien san co cua chinh am do (tu vi du, cum, cau mau, cap hay nham).
   - Sai vao So loi sai (khoa quiz:pronShadow:<amIdx*10+qIdx>), lam lai duoc.
   - Khong co quiz o buoc phat am khac, o bai Noi TTS, va khong co quiz cho video
     Speaking Band 9 (video nay khong co trong ban moi).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_quiz_shadowing.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(el) { return el ? el.textContent : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openPronTable(w) {
  click(w, '.tab[data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const btns = Array.from(w.document.querySelectorAll(".ph-btn"));
  const b = btns.find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click();
  return b;
}
function shadowOpt(w, i) {
  const btns = Array.from(w.document.querySelectorAll("#shadowQuizBox .shadow-opt"));
  const b = btns.find((x) => +x.dataset.i === i);
  if (!b) throw new Error("không thấy nút quiz shadowing " + i);
  return b;
}

/* ============ Suite A: bo cau hoi du 44 am, chi tu du kien cua chinh am do ============ */
console.log("\n== Suite A: bo cau hoi 44 am ==");
{
  const { w } = loadWindow();
  const order = w.phAllOrder();
  check("A0 du 44 am", order.length === 44, "got " + order.length);
  const bad = [], thin = [];
  order.forEach((sym) => {
    const qs = w.phShadowQuizQs(sym);
    const p = w.phEntry(sym);
    if (qs.length !== 4) { bad.push(sym + ":so cau " + qs.length); return; }
    qs.forEach((q, qi) => {
      if (!q.o || q.o.length < 3) thin.push(sym + ":cau " + qi + " chi " + (q.o ? q.o.length : 0) + " lua chon");
      if (new Set(q.o).size !== q.o.length) bad.push(sym + ":cau " + qi + " lua chon trung nhau");
      if (q.a < 0 || q.a >= q.o.length) bad.push(sym + ":cau " + qi + " dap an ngoai pham vi");
      if (!q.why || !q.why.includes(q.o[q.a])) bad.push(sym + ":cau " + qi + " giai thich khong chua dap an dung");
    });
    if (!qs[0].q.includes(p.w) || qs[0].o[qs[0].a] !== p.vi) bad.push(sym + ":cau nghia khong dung tu/nghia vi du");
    if (qs[1].o[qs[1].a] !== p.w) bad.push(sym + ":cau am khong dung tu vi du");
    if (qs[2].o[qs[2].a] !== (w.RB_PH_PHRASES[sym] || {}).ph) bad.push(sym + ":cau cum khong dung cum trong bai");
    if (qs[3].o[qs[3].a] !== p.sen) bad.push(sym + ":cau mau khong dung cau mau trong bai");
  });
  check("A1 moi am co dung 4 cau, dap an dung la du kien cua chinh am do", bad.length === 0, bad.slice(0, 5).join("; "));
  check("A2 moi cau co it nhat 3 lua chon phan biet", thin.length === 0, thin.slice(0, 5).join("; "));
  const src = htmlSrc;
  check("A3 khong nhung video Speaking Band 9 vao ban moi", !src.includes("k4715CJ0Ii8"), "ban moi khong co video nay nen khong co quiz cho no");
  // Đợt video 28/10: bản mới không còn video BBC; video bài phát âm là video riêng từng âm.
  check("A4 ban moi khong con video BBC, chi nhung youtube-nocookie", !src.includes("QxQUapA-2w4") && (src.match(/youtube-nocookie/g) || []).length >= 1, "so lan youtube-nocookie: " + (src.match(/youtube-nocookie/g) || []).length);
}

/* ============ Suite B: luong quiz o buoc 0 am /m/ ============ */
console.log("\n== Suite B: luong quiz buoc 0 ==");
{
  const { w } = loadWindow();
  openPronTable(w);
  openSound(w, "m");
  check("B1 buoc 0 co iframe video + khoi quiz shadowing", !!w.document.querySelector("#phSegFrame") && !!w.document.querySelector("#phShadowQuiz") && !!w.document.querySelector("#shadowQuizStart"), txt(w.document.querySelector("#phShadowQuiz")).slice(0, 80));
  check("B1b dot bo luu tay 26/10: khoi quiz nam NGOAI hop tap: hop tap chi con nut Phat am + nut Xoa het video cua thu vien (khong con nut Luu)", (() => { const box = w.document.querySelector("#phPracticeBox"); return !!box && box.querySelectorAll("button").length === 2 && !!box.querySelector("#phSpeakBtn") && !box.querySelector(".mr-save") && !!box.querySelector(".mr-clear"); })(), "buttons=" + (w.document.querySelector("#phPracticeBox") ? w.document.querySelector("#phPracticeBox").querySelectorAll("button").length : "no box"));
  check("B2 truoc khi tap, bam quiz khong mo (van o nut bat dau)", (() => { click(w, "#shadowQuizStart"); return !!w.document.querySelector("#shadowQuizStart") && !w.document.querySelector("#shadowQuizBox"); })());
  click(w, "#phSpeakBtn"); // jsdom: mrSupported false -> toast, nhung shadowDone da danh dau (quiz la bai luyen, khong phai cong dat chuan)
  check("B3 sau khi bam Phat am, quiz mo duoc", (() => { click(w, "#shadowQuizStart"); return !!w.document.querySelector("#shadowQuizBox") && txt(w.document.querySelector("#shadowQuizBox")).includes("Câu 1/4"); })());
  const qs = w.phShadowQuizQs("m");
  const wrong0 = qs[0].o.map((_, i) => i).find((i) => i !== qs[0].a);
  shadowOpt(w, wrong0).click();
  const mIdx = w.phAllOrder().indexOf("m");
  const hardKey = "quiz:pronShadow:" + (mIdx * 10 + 0);
  check("B4 sai lan 1: hien goi y thu lai, chua hien dap an, loi vao So loi sai", txt(w.document.querySelector("#shadowQuizWhy")).includes("Chưa đúng") && !txt(w.document.querySelector("#shadowQuizWhy")).includes("Đáp án đúng") && !!(w.state && w.state.hard && w.state.hard[hardKey]) && w.state.hard[hardKey].fails === 1, "hardKey=" + hardKey + " fails=" + (w.state.hard[hardKey] && w.state.hard[hardKey].fails));
  const wrong0b = qs[0].o.map((_, i) => i).find((i) => i !== qs[0].a && i !== wrong0);
  shadowOpt(w, wrong0b).click();
  check("B5 sai lan 2: hien dap an dung + yeu cau bam dap an dung", txt(w.document.querySelector("#shadowQuizWhy")).includes("Đáp án đúng") && txt(w.document.querySelector("#shadowQuizWhy")).includes(qs[0].o[qs[0].a]));
  shadowOpt(w, qs[0].a).click();
  check("B6 bam dap an dung sau khi hien dap an: hien nut Cau tiep theo", !!w.document.querySelector("#shadowQuizNext") && w.document.querySelector("#shadowQuizNext").style.display !== "none");
  click(w, "#shadowQuizNext");
  check("B7 sang Cau 2/4", txt(w.document.querySelector("#shadowQuizBox")).includes("Câu 2/4"));
  for (let qi = 1; qi < 4; qi++) {
    const q = w.phShadowQuizQs("m")[qi];
    shadowOpt(w, q.a).click();
    click(w, "#shadowQuizNext");
  }
  check("B8 xong quiz: ket qua 3/4 dung ngay lan dau + danh sach cau chua vung + nut lam lai", txt(w.document.body).includes("Kết quả quiz shadowing: 3/4") && !!w.document.querySelector("#shadowQuizRedo") && txt(w.document.body).includes("Câu chưa vững"), txt(w.document.body).slice(txt(w.document.body).indexOf("Kết quả quiz"), txt(w.document.body).indexOf("Kết quả quiz") + 60));
  check("B9 loi van o So loi sai sau khi xong quiz", !!(w.state.hard && w.state.hard[hardKey]));
  click(w, "#shadowQuizRedo");
  check("B10 lam lai: ve Cau 1/4, loi cu khong bi xoa", txt(w.document.querySelector("#shadowQuizBox")).includes("Câu 1/4") && !!(w.state.hard && w.state.hard[hardKey]));
}

/* ============ Suite C: quiz khong xuat hien o noi khong co shadowing ============ */
console.log("\n== Suite C: quiz chi o buoc 0 ==");
{
  const { w } = loadWindow();
  openPronTable(w);
  openSound(w, "m");
  click(w, "#phSpeakBtn");
  click(w, "#shadowQuizStart");
  check("C1 dang lam quiz buoc 0 thi co khoi quiz", !!w.document.querySelector("#shadowQuizBox"));
  // Sang buoc 1 (tu don): khong co video doan + khong co quiz shadowing.
  click(w, "#phNext");
  check("C2 buoc 1 khong co quiz shadowing", !w.document.querySelector("#phShadowQuiz") && !w.document.querySelector("#shadowQuizStart"));
  // Bai Noi dung TTS (khong co video): khong co quiz shadowing.
  click(w, '.tab[data-tab="practice"]');
  click(w, '[data-skillspeak="0"]');
  check("C3 bai Noi TTS khong co quiz shadowing", !w.document.querySelector("#phShadowQuiz") && !w.document.querySelector("#shadowQuizStart"));
}

/* ============ Suite D: doi am thi quiz reset theo am moi ============ */
console.log("\n== Suite D: reset theo am ==");
{
  const { w } = loadWindow();
  const fake = { shadow: { sym: "m", started: true, qi: 2, wrongs: 0, wrongList: [], firstN: 0, answered: false, revealed: false, disabled: [], logged: [], whyText: "" } };
  const htmlForN = w.phShadowQuizHTML(fake, "n");
  check("D1 doi sang am khac thi quiz ve trang thai bat dau (khong giu cau 3 cua am cu)", htmlForN.includes("shadowQuizStart") && !htmlForN.includes("Câu 3/4"));
  check("D2 phShadowReady chi dung cho dung am da tap", (() => { const l2 = { shadowDone: true, shadowDoneSym: "m" }; return w.phShadowReady(l2, "m") === true && w.phShadowReady(l2, "n") === false; })());
}

console.log("\n== TỔNG QUIZ SHADOWING: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
