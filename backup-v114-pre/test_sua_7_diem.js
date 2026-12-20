/* Test jsdom đợt sửa 7 điểm Duolingo — 26/10/2026.
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sua_7_diem.js
   Không hoán đổi file thật. */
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
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  // Qua màn mở đầu như test_don_lon_xon: Bỏ qua auth + chọn Tiếng Anh.
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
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
  check("P2a v113: Luyện tập gom thành 10 cụm K0–K9 (thay 4 nhóm mục đích cũ: yếu=K8, kỹ năng=K1–K6, thi=K7; 'Theo chặng' đã gỡ — chặng xem ở Bản đồ)", !!w.document.querySelector("#practiceK8 #practiceGrpWeak") && !!w.document.querySelector("#practiceK1") && !!w.document.querySelector("#practiceK7 #practiceGrpExam") && !w.document.querySelector("#ppStage"));
  const grpIds = ["practiceGrpVocab", "practiceGrpRead", "practiceGrpListen", "practiceGrpSpeak", "practiceGrpWrite", "practiceGrpGram", "practiceGrpTyping", "practiceGrpWeak", "practiceGrpClass", "practiceGrpExam", "practiceGrpEntry", "u7PlayCardPractice"];
  check("P2b v113: đủ 12 nhóm cũ còn trong DOM; 3 nhóm đã rã đúng thiết kế (hộp Sách→K2/K4/K6/K7, Bổ trợ→Bản đồ, Luyện mới GĐ2/GĐ3→K7/K5/K3)", grpIds.every(id => !!w.document.querySelector("#" + id))
    && !w.document.querySelector("#practiceGrpBk") && !w.document.querySelector("#practiceGrpSupport") && !w.document.querySelector("#gd23Practice")
    && !!w.document.querySelector("#practiceK7 [data-mixedquiz]") && !!w.document.querySelector("#practiceK5 [data-clozespeak]") && !!w.document.querySelector("#practiceK3 [data-videounknown]"));
  check("P2c van dung 1 nut chinh 'Tiếp theo nên luyện'", qa(w, "#app .btn-primary").length === 1 && txt(w, "#practiceNextBtn") === "Tiếp theo nên luyện", "primaries " + qa(w, "#app .btn-primary").length);
  check("P2d v113: các tiêu đề cụm đủ: Ôn điểm yếu (K8) + 6 kỹ năng (K1–K6) + Thi & Kiểm tra (K7)",
    ["Ôn điểm yếu", "Từ vựng", "Ngữ pháp", "Nghe", "Đọc", "Nói", "Viết", "Thi & Kiểm tra"].every(t => (txt(w, "#app") || "").includes(t)));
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
  if (zhBtn) zhBtn.click();
  check("P6b bam nut chinh chang 2: vao thang bo tu that, khong ve on pinyin chang 1", w.eval("curLesson") && w.eval("curLesson.type") === "zhVocab", "type=" + (w.eval("curLesson") && w.eval("curLesson.type")));
}
{
  const { w } = loadWindow();
  w.eval("state.track = 'zh'; go('roadmap');");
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
  check("P6e ban do khong con khoi cau noi cu cho chang 2-3", !(txt(w, "#app") || "").includes("chưa có bộ từ riêng") && (txt(w, "#app") || "").includes("Gia đình"));
}

/* ============ P7: Lộ trình + màn chính ============ */
console.log("\n== P7: Lo trinh + man chinh ==");
{
  const { w } = loadWindow();
  w.eval("state.progress = {'ch1:classroom': {done: true}}; render();");
  const nb = txt(w, "#nextBtn") || "";
  check("P7a nut chinh in loi hua XP ngay tren nut", nb.startsWith("Học tiếp:") && nb.includes("+10 XP"), nb);
  check("P7b khong con chip hua XP roi", !w.document.querySelector("#nextXpPromise"));
  const nodes = qa(w, "#homePath .path-node").map(n => n.textContent).join(" ");
  check("P7c nac man chinh co icon loai buoc (khong chi ✓/▶/○)", ["📚", "🔤", "📖", "🎧", "🗣️", "🎭", "✍️", "🎤", "⌨️", "📝"].some(ic => nodes.includes(ic)), nodes.slice(0, 120));
}
{
  const { w } = loadWindow();
  w.eval("go('roadmap');");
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
