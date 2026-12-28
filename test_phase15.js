/* Test jsdom giai đoạn 1.5 — gương camera, miệng, phát âm 7 bước, đánh giá mức độ.
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase15.js
   Nạp file trực tiếp qua window.eval, theo mẫu test_phase1.js. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); // SUA r2 v304: loader ve cay that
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
  /* v176 N8: gia lap may co mic (SR) de khoi P3 ve o che do noi — khong stub thi khoi ve o go (luat v112). */
  w.SpeechRecognition = function () {}; w.webkitSpeechRecognition = w.SpeechRecognition;
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh. */
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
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
/* SUA 15/12 v303: mo het than chuong lazy (moi cho G5 — nut [data-chtest="Band 0"] nam trong than chuong Band 0). */
function openAllLazy(w) {
  let guard = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
    const sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
    const btn = sec && sec.querySelector("[data-chapter]");
    if (!btn) break;
    btn.click();
  }
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openFirstPron(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
  const open = w.document.querySelector(".ph-btn");
  if (!open) throw new Error("không thấy âm mở đợt 1");
  open.click();
}

/* ============ Suite E: phát âm 6 bước v122 (Xem → Phân biệt → Từ đơn → Cụm từ → Câu mẫu → Thuộc) ============ */
console.log("\n== Suite E: phát âm 6 bước ==");
{
  const { w } = loadWindow(null);
  openFirstPron(w);
  check("E1 (SUA 11/12 v294: 7 man) Man 1/7 Neo am, co nut Nghe neo, chua video/hop tap", (w.document.body.textContent || "").includes("Màn 1/7 — Neo âm") && !w.document.querySelector("#phSegFrame") && !!w.document.querySelector("#phHearEx") && !w.document.querySelector("#phSpeakBtn") && !w.document.querySelector("#phPracticeBox"));
  click(w, "#phNext"); click(w, "#phNext"); click(w, "#phNext");
  check("E2 Man 4/7 Nghe phan biet (qua video + khau hinh)", (w.document.body.textContent || "").includes("Màn 4/7 — Nghe phân biệt"));
  const nx2 = w.document.querySelector("#phNext");
  check("E3 chưa chọn đúng thì nút tiếp theo bị khóa", !!nx2 && nx2.disabled === true);
  click(w, "#diffHear1");
  click(w, "#diffHear2");
  const rv = w.document.querySelector("#diffReveal");
  check("E4 nghe cả 2 từ mới mở được nút Hiện lựa chọn", !!rv && rv.disabled === false);
  click(w, "#diffReveal");
  const opts = w.document.querySelectorAll("#diffChoices .diff-opt");
  check("E5 hiện 2 lựa chọn sau khi nghe", opts.length === 2, "found " + opts.length);
  opts[1].click();
  const whyTxt = txt(w, "#diffWhy") || "";
  check("E6 chọn sai hiện đáp án đúng (SUA 11/12 v294: cap neo man/sun, dap an man)", whyTxt.includes("Chưa đúng") && whyTxt.includes("man"));
  const st1 = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  const hardKeys = Object.keys(st1.hard || {});
  check("E7 câu sai vào Sổ lỗi sai", hardKeys.some((k) => k.indexOf("pron") >= 0), hardKeys.join(","));
  click(w, "#diffRetry");
  click(w, "#diffHear1"); click(w, "#diffHear2");
  const rv2 = w.document.querySelector("#diffReveal"); if (rv2 && !rv2.disabled) rv2.click();
  const opts2 = w.document.querySelectorAll("#diffChoices .diff-opt");
  check("E8 chọn lại được sau khi sai", opts2.length === 2);
  opts2[0].click();
  const nx2b = w.document.querySelector("#phNext");
  check("E9 chọn đúng mở nút tiếp theo", !!nx2b && nx2b.disabled === false);
  click(w, "#phNext");
  const body3 = w.document.body.textContent || "";
  check("E10 Man 5/7 Doc tu co tu neo man + nut Doc to", body3.includes("Màn 5/7 — Đọc từ") && body3.includes("man") && !!w.document.querySelector('[data-p3-rec="w"]'));
  w.eval("curLesson.sub = 5; render();");
  const body4 = w.document.body.textContent || "";
  check("E11 Man 6/7 Cum -> cau co cum chua neo (a tall man) + cau chua neo", body4.includes("Màn 6/7 — Cụm → câu") && body4.includes("a tall man") && body4.includes("The man is my father."), body4.slice(0, 300));
  w.eval("curLesson.sub = 6; render();");
  const bodySum = w.document.body.textContent || "";
  check("E13 Man 7/7 Kiem tra + thuoc: 3 cau kiem tra + bang trang thai, khong diem gia", bodySum.includes("Màn 7/7 — Kiểm tra + thuộc") && bodySum.includes("Câu kiểm tra 1/3") && bodySum.includes("Nghe phân biệt đúng từ neo") && (txt(w, "#aiResult") || "") === "");
  check("E14 Man kiem tra co nut Am sau sang am ke tiep", !!w.document.querySelector("#phNextSound2"));
  w.eval("curLesson.sub = 0; render();");
  check("E15 quay lai man dau: Man 1/7 Neo am, co nut Nghe neo", (w.document.body.textContent || "").includes("Màn 1/7 — Neo âm") && !!w.document.querySelector("#phHearEx"));
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)");
  check("E16 dung ghi dat chuan (AI 90 + guong 90) xong 1 am sang am sau man neo", (w.document.body.textContent || "").includes("Màn 1/7 — Neo âm"));
}

/* ============ Suite F: không còn nút Gương riêng ở từ vựng (Phát âm đã mở gương) ============ */
console.log("\n== Suite F: gương ở từ vựng ==");
{
  const { w } = loadWindow(null);
  w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
  check("F1 (v120) buoc 1: khong nut Guong rieng, KHONG co nut Phat am (chi o buoc 4)", !w.document.querySelector("#btnMirror") && !w.document.querySelector("#btnPronounce"));
  check("F2 (v120) (v113 G3 §4): ghi chu Phat am buoc 4/5 doi ve Huong dan #guideVocab ('Buoc 4 doc to — may chi kiem tra co nghe ra dung tu hay khong...'; SUA v213 17/11: cau moi bo '(chấm tầng 1...)' + 'quỹ đạo miệng'); chan the DA BO hoan toan (khong .vocab-foot)",
      htmlSrc.includes("Bước 4 đọc to — máy chỉ kiểm tra có nghe ra đúng từ hay không") && !w.document.querySelector(".vocab-foot") && !!w.document.querySelector(".vk-progress"));
  check("F3 không còn ô gương riêng của nút Gương cũ", !w.document.querySelector("#vocabMirrorSlot"));
}

/* ============ Suite G: đánh giá mức độ ============ */
console.log("\n== Suite G: đánh giá mức độ ==");
{
  const { w } = loadWindow(null);
  click(w, '#appSidebarNav [data-tab="mine"]');
  const lvl = txt(w, "#mineLevel") || "";
  check("G1 chưa thi: trạng thái trống thật, không band giả", lvl.includes("Chưa có bài kiểm tra") && !lvl.includes("Band ước lượng:"), lvl.slice(0, 200));
}
{
  /* SUA 15/12 v303 (GAP): lastTest DA BO khoi runtime — du lieu kiem tra chuong moi luu o chapterTestDone + chapterTestParts (moi chuong: score/total/parts/date/ts/passed). */
  const seed = JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, xpClaimed: {}, migrated: false, chapterTestDone: { "Band 0": true }, chapterTestParts: { "Band 0": { score: 6, total: 8, parts: [{ name: "Từ lớp học", c: 4, n: 5, pct: 80 }, { name: "Âm và chào hỏi", c: 2, n: 3, pct: 67 }], date: "2026-10-25", ts: 1, passed: true } } });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '#appSidebarNav [data-tab="mine"]');
  const lvl = txt(w, "#mineLevel") || "";
  check("G2 co ket qua: so chuong da qua + phan yeu nhat + % (SUA 15/12 v303: khong con 'Band ước lượng: X' o muc nay; SUA 23/12 v315 W3-A2: 1/18 -> 1/14 do chi 14 chuong co bai kiem tra that)", lvl.includes("Đã qua kiểm tra cuối chương: 1/14 chương") && lvl.includes("Phần yếu nhất: Âm và chào hỏi") && lvl.includes("67%"), lvl.slice(0, 300));
  check("G3 ghi ro uoc luong band chi o thi thu du 4 ky nang (SUA 15/12 v303: thay cho disclaimer 'Band ước lượng, chỉ để tham khảo' cu)", lvl.includes("ước lượng band chỉ ở thi thử đủ 4 kỹ năng"));
  check("G4 khong con nut luyen phan yeu nhat rieng (SUA 15/12 v303: #levelWeakBtn DA BO; dong yeu nhat van hien trong #mineLevel)", !w.document.querySelector("#levelWeakBtn") && lvl.includes("Phần yếu nhất"));
}
{
  const prog = {};
  ["classroom", "gram0", "listen0", "gram1", "speak0", "pron1"].forEach((id) => { prog["ch1:" + id] = { done: true }; }); // SUA 29/11 v267: gram2->speak0 (S7 doi gram2 xuong Band 2,0; can 6/7 buoc moi mo cong) // SUA 01/11 dot V7: can 6/7 buoc moi mo cong
  const seed = JSON.stringify({ progress: prog, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  /* SUA 15/12 v303: #gateBtn + RB_CH1_TEST DA BO; kiem tra chuong moi: nut [data-chtest="Band 0"] trong than chuong Band 0 (mo lazy truoc), 30 cau = 3 phan x 10 (Ngu phap / Doc / Nghe dai), co ca cau go dap an (#quizInp + #quizSend). */
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w);
  const testBtn = w.document.querySelector('[data-chtest="Band 0"]');
  if (!testBtn) throw new Error("không thấy nút kiểm tra cuối chương Band 0");
  testBtn.click();
  /* SUA 28/12 v322 F4: nhu test_expand18 — doc cau that tu curLesson.qs, khong snapshot chapterTestQuestions (xao moi lan goi). Sai o buoc 20/21 = 2 cau dau phan Nghe dai theo VI TRI DOM. */
  const nQ = w.eval("curLesson.qs.length");
  if (nQ !== 30) throw new Error("chapterTest Band 0 khong du 30 cau: " + nQ);
  for (let qi = 0; qi < nQ; qi++) {
    const q = w.eval("curLesson.qs[curLesson.qi||0]");
    const wrong = qi === 20 || qi === 21; /* SUA 15/12 v303: CHI 2 cau dau phan Nghe dai (flat 20, 21) tra loi SAI de co phan yeu nhat ro rang — dung qi>=20 lam sai ca 10 cau Nghe (0/10) */
    const optsQ = q.o || q.options; /* SUA 15/12 v303: cau Doc dung truong options, cau Ngu phap/Nghe dung o — ca hai deu MC sau normSkillQ */
    if (optsQ && optsQ.length) {
      const ans = wrong ? (q.a + 1) % optsQ.length : q.a;
      click(w, '.q-opt[data-i="' + ans + '"]');
    } else {
      const inp = w.document.querySelector("#quizInp");
      if (!inp) throw new Error("không thấy #quizInp ở câu " + qi);
      inp.value = wrong ? "sai" : String(q.answer).split("|")[0];
      inp.dispatchEvent(new w.Event("input", { bubbles: true }));
      click(w, "#quizSend");
    }
    click(w, "#quizNext");
  }
  const st = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  const parts = st.chapterTestParts && st.chapterTestParts["Band 0"];
  check("G5 lam kiem tra that luu chapterTestParts (3 phan, tong 30, dung 28 — 2 cau Nghe dai sai co y)", !!parts && Array.isArray(parts.parts) && parts.parts.length === 3 && parts.total === 30 && parts.score === 28, JSON.stringify(parts || null));
  check("G5b chuong chua qua (seed chi 6/7 buoc ch1, chua du 9/11 buoc cong) nen chapterTestDone khong ghi Band 0", !st.chapterTestDone || !st.chapterTestDone["Band 0"], JSON.stringify(st.chapterTestDone || null));
  click(w, '#appSidebarNav [data-tab="mine"]');
  const lvl = txt(w, "#mineLevel") || "";
  check("G6 Cua toi doc duoc chapterTestParts vua luu: hero 'chua qua chuong nao' + phan yeu nhat Nghe dai 80%", lvl.includes("chưa qua chương nào") && lvl.includes("Phần yếu nhất: Nghe dài") && lvl.includes("80%"), lvl.slice(0, 300));
}

console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
if (failures.length) console.log("FAIL list: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
