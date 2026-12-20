/* Test jsdom giai đoạn 1.5 — gương camera, miệng, phát âm 7 bước, đánh giá mức độ.
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase15.js
   Nạp file trực tiếp qua window.eval, theo mẫu test_phase1.js. */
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
if (!inlines.length) { console.log("FAIL: không tách được script inline từ index.html"); process.exit(1); }

function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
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
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openFirstPron(w) {
  click(w, '.tab[data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
  const open = w.document.querySelector('.ph-btn[data-lock=""]');
  if (!open) throw new Error("không thấy âm mở đợt 1");
  open.click();
}

/* ============ Suite E: phát âm 6 bước, màn đầu tập ngay (bổ sung D) ============ */
console.log("\n== Suite E: phát âm 6 bước ==");
{
  const { w } = loadWindow(null);
  openFirstPron(w);
  check("E1 dot bo luu tay 26/10: Bước 1 Xem + tập, có video + miêu tả + nút Phát âm là nút hành động chính duy nhất (+ nut Xoa het video cua thu vien, khong con nut Luu)", (w.document.body.textContent || "").includes("Bước 1 — Xem + tập") && !!w.document.querySelector("#phSegFrame") && !!w.document.querySelector("#phSpeakBtn") && w.document.querySelectorAll("#phPracticeBox button").length === 2 && !w.document.querySelector("#phPracticeBox .mr-save") && !!w.document.querySelector("#phPracticeBox .mr-clear"));
  click(w, "#phNext");
  check("E2 Bước 2 Từ đơn", (w.document.body.textContent || "").includes("Bước 2 — Từ đơn"));
  click(w, "#phNext");
  const body3 = w.document.body.textContent || "";
  check("E3 Bước 3 Cụm từ có cụm ngắn (a tall man)", body3.includes("Bước 3 — Cụm từ") && body3.includes("a tall man"), body3.slice(0, 300));
  click(w, "#phNext");
  check("E4 Bước 4 Câu mẫu", (w.document.body.textContent || "").includes("Bước 4 — Câu mẫu"));
  click(w, "#phNext");
  const body5 = w.document.body.textContent || "";
  check("E5 Bước 5 Phân biệt", body5.includes("Bước 5 — Phân biệt"));
  const nx5 = w.document.querySelector("#phNext");
  check("E6 chưa chọn đúng thì nút tiếp theo bị khóa", !!nx5 && nx5.disabled === true);
  click(w, "#diffHear1");
  click(w, "#diffHear2");
  const rv = w.document.querySelector("#diffReveal");
  check("E7 nghe cả 2 từ mới mở được nút Hiện lựa chọn", !!rv && rv.disabled === false);
  click(w, "#diffReveal");
  const opts = w.document.querySelectorAll("#diffChoices .diff-opt");
  check("E8 hiện 2 lựa chọn sau khi nghe", opts.length === 2, "found " + opts.length);
  opts[1].click();
  const whyTxt = txt(w, "#diffWhy") || "";
  check("E9 chọn sai hiện đáp án đúng", whyTxt.includes("Chưa đúng") && whyTxt.includes("sum"));
  const st1 = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  const hardKeys = Object.keys(st1.hard || {});
  check("E10 câu sai vào Sổ lỗi sai", hardKeys.some((k) => k.indexOf("pron") >= 0), hardKeys.join(","));
  click(w, "#diffRetry");
  const opts2 = w.document.querySelectorAll("#diffChoices .diff-opt");
  check("E11 chọn lại được sau khi sai", opts2.length === 2);
  opts2[0].click();
  const nx5b = w.document.querySelector("#phNext");
  check("E12 chọn đúng mở nút tiếp theo", !!nx5b && nx5b.disabled === false);
  click(w, "#phNext");
  const bodySum = w.document.body.textContent || "";
  check("E13 Bước 6 Tổng kết có tự đánh giá 3 mức, không điểm giả", bodySum.includes("Bước 6 — Tổng kết") && bodySum.includes("Tự đánh giá") && bodySum.includes("nghe giống mẫu") && (txt(w, "#aiResult") || "") === "");
  check("E14 Tổng kết có nút Quay lại màn tập", !!w.document.querySelector("#phBackToPractice"));
  click(w, "#phBackToPractice");
  check("E15 quay lại màn đầu: Bước 1 Xem + tập, có nút Phát âm", (w.document.body.textContent || "").includes("Bước 1 — Xem + tập") && !!w.document.querySelector("#phSpeakBtn"));
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)");
  check("E16 bổ sung D: dừng ghi đạt chuẩn (AI 90 + gương 90) mới xong 1 âm sang âm sau màn đầu", (w.document.body.textContent || "").includes("Bước 1 — Xem + tập"));
}

/* ============ Suite F: không còn nút Gương riêng ở từ vựng (Phát âm đã mở gương) ============ */
console.log("\n== Suite F: gương ở từ vựng ==");
{
  const { w } = loadWindow(null);
  click(w, "#nextBtn");
  check("F1 thẻ chữ không còn nút Gương riêng, vẫn có nút Phát âm", !w.document.querySelector("#btnMirror") && !!w.document.querySelector("#btnPronounce"));
  check("F2 (v113 G3 §4): ghi chu Phat am buoc 4/5 doi ve Huong dan #guideVocab ('Buoc 4 doc to — AI cham tung am...'); chan the chi con dem the/vong/nac",
      htmlSrc.includes("Bước 4 đọc to — AI chấm từng âm") && !!(txt(w, ".vocab-foot") || "").includes("Nấc nhớ:"));
  check("F3 không còn ô gương riêng của nút Gương cũ", !w.document.querySelector("#vocabMirrorSlot"));
}

/* ============ Suite G: đánh giá mức độ ============ */
console.log("\n== Suite G: đánh giá mức độ ==");
{
  const { w } = loadWindow(null);
  click(w, '.tab[data-tab="mine"]');
  const lvl = txt(w, "#mineLevel") || "";
  check("G1 chưa thi: trạng thái trống thật, không band giả", lvl.includes("Chưa có bài kiểm tra") && !lvl.includes("Band ước lượng:"), lvl.slice(0, 200));
}
{
  const seed = JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: true, xpClaimed: {}, migrated: false, lastTest: { score: 6, total: 8, band: 5.0, parts: [{ name: "Từ lớp học", c: 4, n: 5, pct: 80 }, { name: "Âm và chào hỏi", c: 2, n: 3, pct: 67 }], date: "2026-10-25", passed: true } });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '.tab[data-tab="mine"]');
  const lvl = txt(w, "#mineLevel") || "";
  check("G2 có kết quả: band + % từng phần + phần yếu nhất", lvl.includes("Band ước lượng: 5,0") && lvl.includes("80%") && lvl.includes("Phần yếu nhất"), lvl.slice(0, 300));
  check("G3 kèm disclaimer band chỉ là ước lượng (SUA v106: rut thanh 'Band ước lượng, chỉ để tham khảo')", lvl.includes("Band ước lượng, chỉ để tham khảo."));
  check("G4 có nút luyện phần yếu nhất", !!w.document.querySelector("#levelWeakBtn"));
}
{
  const prog = {};
  ["classroom", "gram0", "listen0", "gram1", "gram2", "pron1"].forEach((id) => { prog["ch1:" + id] = { done: true }; }); // SUA 01/11 dot V7: can 6/7 buoc moi mo cong
  const seed = JSON.stringify({ progress: prog, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '.tab[data-tab="roadmap"]');
  click(w, "#gateBtn");
  const qs = w.RB_CH1_TEST.questions;
  for (let qi = 0; qi < qs.length; qi++) {
    click(w, '.q-opt[data-i="' + qs[qi].a + '"]');
    click(w, "#quizNext");
  }
  const st = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("G5 làm kiểm tra thật lưu lastTest (band + từng phần)", !!st.lastTest && typeof st.lastTest.band === "number" && Array.isArray(st.lastTest.parts) && st.lastTest.parts.length === 2, JSON.stringify(st.lastTest || null));
  click(w, '.tab[data-tab="mine"]');
  const lvl = txt(w, "#mineLevel") || "";
  check("G6 Của tôi đọc được lastTest vừa lưu", lvl.includes("Band ước lượng:") && lvl.includes("Phần yếu nhất"), lvl.slice(0, 300));
}

console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
if (failures.length) console.log("FAIL list: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
