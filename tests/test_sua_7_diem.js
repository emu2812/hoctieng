/* Test jsdom đợt sửa 7 điểm Duolingo — 26/10/2026.
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sua_7_diem.js
   Không hoán đổi file thật. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }


function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 20) { /* SUA 13/12 v300 N5: guard 10->20 (6 chang + 6 details phan xa) */
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
}
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo cum truoc roi moi dem/bam
   nut ben trong. Dong cum khong park lai (chi mo lan dau moi tra noi dung ve). */
function openCluster(w, g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }
function openAllPracticeClusters(w) { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g) { openCluster(w, g); }); }

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  // Qua màn mở đầu như test_don_lon_xon: Bỏ qua auth + chọn Tiếng Anh.
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function openEntryCheck(w) {
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'entryCheck', part:'zero'})");
}
function answerQ(w, qi, wantCorrect) {
  const a = w.eval("__TEST_CONTENT.zeroTest[" + qi + "].a");
  const opts = qa(w, ".q-opt");
  const target = opts.find(b => +b.dataset.i === (wantCorrect ? a : (a === 0 ? 1 : 0)));
  if (!target) throw new Error("không thấy nút đáp án qi=" + qi);
  target.click();
  return target;
}
function clickNext(w) {
  const nx = w.document.querySelector("#quizNext");
  if (nx) nx.click();
}

/* ============ P1: Tab Ôn tập có nút chính khi có mục đến hạn ============ */
console.log("\n== P1: On tap ==");
{
  const { w } = loadWindow();
  w.eval("state.hard = {'quiz:gram0:0': {kind:'quiz', q:'câu cũ', options:['a','b'], a:0, why:'vì', fails:3, due:'2000-01-01'}}; go('review');");
  const btn = w.document.querySelector("#reviewStartBtn");
  check("P1a co muc den han: co nut chinh 'Bắt đầu buổi ôn'", !!btn && btn.classList.contains("btn-primary") && btn.textContent.includes("Bắt đầu buổi ôn"));
  if (btn) btn.click();
  check("P1b bam nut chinh: vao thang phien on tron reviewSession", w.eval("curLesson") && w.eval("curLesson.type") === "reviewSession" && (txt(w, "#app") || "").includes("Buổi ôn trộn") && qa(w, ".q-opt").length > 0);
}
{
  const { w } = loadWindow();
  w.eval("go('review');");
  check("P1c khong muc nao: giu man trong hien tai (ran, khong nut chinh on tap)", !w.document.querySelector("#reviewStartBtn") && !!w.document.querySelector("#app svg.snake"));
}

/* ============ P2: Tab Luyện tập còn đúng 4 nhóm mục đích ============ */
console.log("\n== P2: Luyen tap ==");
{
  const { w } = loadWindow();
  w.eval("go('practice');");
  openAllPracticeClusters(w); /* SUA 13/12 v300 N4: mo het 6 cum truoc roi moi dem nhom */
  check("P2a v117: Luyện tập gom thành 5 nhóm G1–G5 (v304 S2: bo G6; thay 10 cụm K0–K9; kỹ năng nghe-nói-đọc-viết gộp G3, thi=G4; 'Theo chặng' đã gỡ — chặng xem ở Bản đồ; 'Ôn điểm yếu' dời sang tab Ôn tập #s2WeakRow)", !w.document.querySelector("#practiceGrpWeak") && !!w.document.querySelector('[data-g6="G1"]') && !!w.document.querySelector('[data-g6="G5"]') && !w.document.querySelector('[data-g6="G6"]') && !!w.document.querySelector('[data-g6="G4"] #practiceGrpExam') && !w.document.querySelector("#ppStage")); /* SUA 13/12 v300 N4: #practiceG1/#practiceG4 -> [data-g6] */
  w.eval("go('review');");
  const weakOnReview = !!w.document.querySelector("#s2WeakRow");
  w.eval("go('practice');"); openAllPracticeClusters(w);
  check("P2a2 (v304 S2) 'Ôn điểm yếu' nay ở tab Ôn tập (#s2WeakRow), không còn ở Luyện tập", weakOnReview);
  const grpIds = ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpClass", "practiceGrpExam", "u7PlayCardPractice"]; /* (v304 S2) #practiceGrpWeak da doi sang tab On tap (#s2WeakRow, kiem o P2a2) — khong con trong 11 nhom Luyen tap */
  check("P2b v117: đủ 10 nhóm cũ còn trong DOM (tru Weak da doi sang On tap); 3 nhóm đã rã đúng thiết kế (hộp Sách→G2/G3/G4, Bổ trợ→Bản đồ, Luyện mới GĐ2/GĐ3→G4/G3); nhóm Entry (practiceGrpEntry) đã dời sang Lộ trình cá nhân theo funcsep F1 v300 — xem P2e (SUA 14/12 v300 vong 2)", grpIds.every(id => !!w.document.querySelector("#" + id))
    && !w.document.querySelector("#practiceGrpEntry")
    && !w.document.querySelector("#practiceGrpBk") && !w.document.querySelector("#practiceGrpSupport") && !w.document.querySelector("#gd23Practice")
    && !!w.document.querySelector('[data-g6="G4"] [data-mixedquiz]') && !!w.document.querySelector('[data-g6="G3"] [data-clozespeak]') && !!w.document.querySelector('[data-g6="G3"] [data-videounknown]')); /* SUA 13/12 v300 N4: #practiceG4/#practiceG3 -> [data-g6] */
  check("P2c van dung 1 nut chinh 'Tiếp theo nên luyện'", qa(w, "#app .btn-primary").length === 1 && txt(w, "#practiceNextBtn") === "Tiếp theo nên luyện", "primaries " + qa(w, "#app .btn-primary").length);
  check("P2d v117: các tiêu đề nhóm đủ: 5 nhóm G1–G5 (v304 S2: bo G6 'Trò chuyện AI'; 'Ôn điểm yếu' doi sang tab Ôn tập)",
    ["Từ vựng", "Ngữ pháp", "Luyện nghe-nói-đọc-viết", "Thi", "Giải trí"].every(t => (txt(w, "#app") || "").includes(t)) && !(txt(w, "#app") || "").includes("Ôn điểm yếu") && !(txt(w, "#app") || "").includes("Trò chuyện AI") && !!w.document.querySelector("#s2AiLink"));
  /* SUA 14/12 v300 vong 2 (funcsep F1): kiem tra dau vao doi khoi Luyen tap sang Lo trinh ca nhan — nut #myPathEntryBtn mo dung entryPlace; do that /tmp/probe_pins2_p2.js. */
  w.eval("go('roadmap')");
  check("P2e v300 F1: kiểm tra đầu vào chỉ ở Thế giới cấp độ (#mapEntryBtn mở entryPlace; v304 S1: mypath gộp vào roadmap, #myPathEntryBtn đã bỏ)", !!w.document.querySelector("#mapEntryBtn") && (function () { w.document.querySelector("#mapEntryBtn").click(); return w.eval("curLesson && curLesson.type") === "entryPlace"; })());
}

/* ============ P3: Trong bài — động viên, đếm chuỗi, tự báo khó/dễ ============ */
console.log("\n== P3: Trong bai ==");
{
  const { w } = loadWindow();
  openEntryCheck(w);
  check("P3a co chip dem chuoi canh thanh tien do", !!w.document.querySelector("#quizStreakChip") && txt(w, "#quizStreakChip").includes("lần liên tiếp"));
  answerQ(w, 0, true);
  const dr = w.document.querySelector("#diffRow");
  check("P3b sau khi tra loi: hien 2 nut tu bao 'Quá dễ / Quá khó'", !!dr && dr.style.display === "flex" && !!w.document.querySelector('[data-diff="easy"]') && !!w.document.querySelector('[data-diff="hard"]'));
  const easy = w.document.querySelector('[data-diff="easy"]');
  if (easy) easy.click();
  check("P3c bam 'Quá dễ': ghi nhan vao state.diff, khong doi diem", w.eval("Object.keys(state.diff || {}).length") >= 1 && easy.textContent.includes("Đã ghi nhận") && easy.disabled === true);
  clickNext(w);
  check("P3d tra loi dung lien tiep: chip dem len 1", txt(w, "#quizStreakChip").includes("1 lần liên tiếp"), txt(w, "#quizStreakChip"));
  // Trả lời đúng tiếp tới câu 5 để chạm mốc động viên.
  for (let qi = 1; qi <= 4; qi++) { answerQ(w, qi, true); clickNext(w); }
  const banner = w.document.querySelector("#quizEncourage");
  check("P3e dung 5 cau lien tiep: hien man dong vien ngan", !!banner && banner.style.display !== "none" && banner.textContent.includes("5 câu liên tiếp"), banner ? banner.textContent.slice(0, 80) : "no banner");
  const encOk = w.document.querySelector("#encOk");
  if (encOk) encOk.click();
  check("P3f bam Tiep tuc: banner dong vien an di", !w.document.querySelector("#quizEncourage") || w.document.querySelector("#quizEncourage").style.display === "none");
  // Câu 6 trả lời sai: chuỗi reset về 0 ngay trong handler.
  answerQ(w, 5, false);
  check("P3g tra loi sai: chuoi reset ve 0", w.eval("curLesson.streak") === 0, "streak=" + w.eval("curLesson.streak"));
}

/* ============ P4: Gõ câu vào thẳng bài ============ */
console.log("\n== P4: Go cau ==");
{
  const { w } = loadWindow();
  w.eval("go('practice');");
  openCluster(w, "G3"); /* SUA 13/12 v300 N4: the Go cau (#practiceGrpTyping) o cum G3 bi park */
  const modeBtn = w.document.querySelector('[data-typingmode="nentang"]');
  check("P4a co nut che do Nentang trong tab Luyen tap", !!modeBtn);
  if (modeBtn) modeBtn.click();
  check("P4b bam che do: vao thang bai, khong mo picker", w.eval("curLesson") && w.eval("curLesson.type") === "skillTyping" && !!w.document.querySelector("#tpTheoryGo") && !w.document.querySelector("[data-tset]"));
}

/* ============ P5: Bài đọc hiện sẵn ở pha câu hỏi ============ */
console.log("\n== P5: Bai doc ==");
{
  const { w } = loadWindow();
  w.eval("openLesson({type:'skillRead', idx:0})");
  const theoryGo = w.document.querySelector("#readTheoryGo");
  check("P5a bai doc co pha ly thuyet + nut 'Vào luyện tập'", !!theoryGo);
  if (theoryGo) theoryGo.click();
  const start = w.document.querySelector("#readStart");
  check("P5a2 sau ly thuyet: co nut 'Làm bài' sang pha cau hoi", !!start);
  if (start) start.click();
  const passage = w.document.querySelector("#readPassage");
  const body = w.document.querySelector("#readPassageBody");
  check("P5b pha cau hoi: bai doc hien san (khong nam sau details dong)", !!passage && !!body && body.style.display !== "none" && body.textContent.trim().length > 50);
  // v106c: #quizSlot la khoi tam chi de chay quiz — applyLessonLayout dua
  // frame ra lam con truc tiep cua #app va xoa slot rong, nen neo theo
  // #quizBox (khoi cau hoi that, nam trong .lesson-main sau khi dung trang).
  check("P5c bai doc dung truoc khoi cau hoi trong DOM", !!passage && !!w.document.querySelector("#quizBox") && w.document.querySelector("#app").innerHTML.indexOf('id="readPassage"') < w.document.querySelector("#app").innerHTML.indexOf('id="quizBox"'));
  check("P5d khong con details 'Xem lại bài đọc'", ![...w.document.querySelectorAll("details")].some(d => (d.querySelector("summary") || {}).textContent.includes("Xem lại bài đọc")));
  // Luu y: applyLessonLayout (luoi 2 cot v2, co san) chuyen khoi cau hoi sang
  // .lesson-main, nen assert theo document + thu tu DOM thay vi trong #quizSlot.
  const qb = w.document.querySelector("#quizBox");
  check("P5e cau hoi hien ngay duoi bai doc (sau khoi bai doc trong DOM)", qa(w, ".q-opt").length > 0 && !!qb && !!passage && (passage.compareDocumentPosition(qb) & 4) !== 0);
  const tog = w.document.querySelector("#readPassageToggle");
  const bodyEl = w.document.querySelector("#readPassageBody");
  check("P5f nut An/Hien bai doc ton tai", !!tog && !!bodyEl);
  if (tog) tog.click();
  check("P5g bam An bai doc: khoi bai doc an di, nut doi thanh 'Hiện bài đọc'", !!bodyEl && bodyEl.style.display === "none" && txt(w, "#readPassageToggle").includes("Hiện bài đọc"));
}

/* ============ P6: HSK chặng 2–3 hết ngõ cụt ============ */
console.log("\n== P6: HSK chang 2-3 ==");
{
  const { w } = loadWindow();
  w.eval("state.track = 'zh'; state.zhEntryPlaced = {stage: 2}; go('home');");
  const zhBtn = w.document.querySelector("#zhNextBtn");
  check("P6a man chinh Trung (xep chang 2): co nut chinh", !!zhBtn);
  /* SUA 13/12 v300 (nhu test_gd_v2 S5): nut "Hoc tiep →" nay mo thang bai tiep theo
     (openSessionTarget), khong di qua Ban do nua — bam mo thang bo tu chang 2
     (zhvocab:8 "Gia đình"). Phan Ban do kiem rieng o duoi. */
  if (zhBtn) zhBtn.click();
  check("P6b (v182) bam nut chinh chang 2: mo thang bo tu chang 2 that (khong qua Ban do)", w.eval("curLesson") && w.eval("curLesson.type") === "zhVocab", "type=" + (w.eval("curLesson") && w.eval("curLesson.type")));
  w.eval("go('roadmap');");
  check("P6b2 Ban do: buoc hien tai (co 'Bạn đang ở đây') la bo tu chang 2 — bam vao mo thang bo tu that", (function () { var n = w.document.querySelector(".path-node.cur"); if (!n) return false; n.click(); return w.eval("curLesson") && w.eval("curLesson.type") === "zhVocab"; })(), "type=" + (w.eval("curLesson") && w.eval("curLesson.type")));
}
{
  const { w } = loadWindow();
  w.eval("state.track = 'zh'; go('roadmap');");
  openAllLazy(w, "zh"); /* SUA 13/12 v300 N5: mo het chang + phan xa truoc khi dem bo tu (luc mo chi 4 [data-zhset]) */
  // [2b] Đảo ngược có chủ ý: chặng 2–3 đã có bộ từ thật nên không còn nút cầu
  // nối "học nối" và không còn dòng "chưa có bộ từ riêng" — bản đồ phải hiện
  // đường vào bộ thật thay thế.
  check("P6c ban do Trung: chang 2-3 co bo tu that, khong con nut hoc noi", qa(w, "[data-zhbridge]").length === 0 && !(txt(w, "#app") || "").includes("chưa có bộ từ riêng") && qa(w, "[data-zhset]").length >= 17, "bridges " + qa(w, "[data-zhbridge]").length);
  const setBtn = Array.from(qa(w, "[data-zhset]")).find(function (b) { return (b.textContent || "").includes("Gia đình"); });
  if (setBtn) setBtn.click();
  check("P6d bam nut bo tu that chang 2 (Gia đình): mo bo tu that", w.eval("curLesson") && w.eval("curLesson.type") === "zhVocab");
}
{
  // Check thật P6e trên bản đồ chưa bấm nút (tránh nhiễu sau khi vào bài).
  // [2b] Đảo ngược có chủ ý: khối cầu nối cũ đã hết; bản đồ nay ghi đúng hiện
  // trạng là chặng 2–3 đã có bộ từ riêng (phần còn chờ chỉ là mở rộng sau).
  const { w } = loadWindow();
  w.eval("state.track = 'zh'; go('roadmap');");
  check("P6e ban do khong con khoi cau noi cu cho chang 2-3 (SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: cua so ban do luc mo chi con 1 nut bo tu (starter 'Chào hỏi và làm quen') vi cac bo tu vung nay trai deu — zhvocab:18 'Gia đình' o vi tri 7 trong seq chang 1, ngoai cua so render luc mo (truoc day HeadVocab don 3 bo ve vi tri 3-5 nen thay 3 nut); 'Gia đình' van duoc kiem o P6c/P6d (mo het lazy); do that probe probe-p6e-shift2.log vs probe-p6e-real.log)", !(txt(w, "#app") || "").includes("chưa có bộ từ riêng") && (txt(w, "#app") || "").includes("Chào hỏi và làm quen"));
}

/* ============ P7: Lộ trình + màn chính ============ */
console.log("\n== P7: Lo trinh + man chinh ==");
{
  const { w } = loadWindow();
  w.eval("state.progress = {'ch1:classroom': {done: true}}; render();");
  const nb = txt(w, "#nextBtn") || "";
  check("P7a (v182) nut chinh chi ghi ten bai tiep theo, khong hua XP (v304 S1: nut chinh ghi ten bai that 'Học tiếp: <ten bai> →', khong con 'Học tiếp →' chung)", nb.trim().indexOf("Học tiếp:") === 0 && nb.indexOf("XP") < 0, nb);
  check("P7b khong con chip hua XP roi", !w.document.querySelector("#nextXpPromise"));
  w.eval("go('roadmap')");
  const dots = qa(w, ".step-row .dot").slice(0, 7).map(function (d) { return (d.textContent || "").trim(); });
  check("P7c (v182) nac Ban do co icon loai buoc (khong chi ✓/▶/○)", dots.length === 7 && dots.every(function (t) { return ["📚", "🔤", "📖", "🎧", "🗣️", "🎭", "✍️", "🎤", "⌨️", "📝", "📄", "🔁"].indexOf(t) >= 0; }), dots.join(" "));
}
{
  const { w } = loadWindow();
  w.eval("go('roadmap');");
  openAllLazy(w, "en"); /* v170 N3: nut So tay o than chuong nap luoi */
  check("P7d moi chuong co nut 'Sổ tay chặng' ngay tren bieu ngu don vi", qa(w, "[data-gbopen]").length >= 13, "found " + qa(w, "[data-gbopen]").length);
  /* SUA 29/10 (don bo cuc): the "So tay chuong 1" tren cung Ban do da bo vi trung voi so tay trong the chuong 1 — gio bam nut so tay cua the chuong 1 (Band 0). */
  const gb = w.document.querySelector('[data-gbopen="Band 0"]');
  if (gb) gb.click();
  check("P7e bam nut So tay chuong 1: mo dung so tay chuong 1", !!w.document.querySelector('[data-cl-gb="Band 0"]') && w.document.querySelector('[data-cl-gb="Band 0"]').open === true);
  const gb2 = qa(w, "[data-gbopen]").find(b => b.dataset.gbopen && b.dataset.gbopen !== "ch1");
  if (gb2) gb2.click();
  check("P7f bam nut So tay chuong khac: mo dung so tay chuong do", !!gb2 && !!w.document.querySelector('[data-cl-gb="' + gb2.dataset.gbopen + '"]') && w.document.querySelector('[data-cl-gb="' + gb2.dataset.gbopen + '"]').open === true);
}

console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
