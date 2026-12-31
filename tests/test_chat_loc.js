// Test jsdom dot CHAT LOC TINH TUY (GĐ2) - 25/10/2026
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_chat_loc.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
function dstr(off) { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }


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
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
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

function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", seed || JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn + #onbSkip da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function saved(w) { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}"); }
function stepRowText(w, needle) {
  const rows = [...w.document.querySelectorAll(".step-row")];
  const r = rows.find(x => (x.textContent || "").includes(needle));
  return r ? (r.textContent || "").replace(/\s+/g, " ") : "";
}

// ---- Suite A: So tay chang + trang can-do ----
console.log("\n== A: So tay chang 18 chuong + can-do ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w, "en"); /* v170 N3: so tay chuong o than chuong nap luoi */
  check("A1 du 18 the So tay chang (SUA 23/12 v315 F5b: 14->18 do ban do 14->18 chang (them Band 1,0/1,5/8,0/9,0); SUA 20/11 v225: +1 so tay chuong Band 8,5 moi)", w.document.querySelectorAll(".clGuidebook").length === 18, "found " + w.document.querySelectorAll(".clGuidebook").length);
  const gb20 = w.document.querySelector('[data-cl-gb="Band 2,0"]');
  check("A2 So tay Band 2,0 co ngu phap tu soan", !!gb20 && gb20.textContent.includes("Thì hiện tại đơn cho thói quen"));
  check("A3 (dot don lon xon 25/10: chuong 2,0 da mo) So tay Band 2,0 khong con ghi dinh huong, khong chuong nao con ghi", !!gb20 && !gb20.textContent.includes("chỉ là định hướng") && ![...w.document.querySelectorAll(".clGuidebook")].some(g => g.textContent.includes("chỉ là định hướng")));
  /* ROADMAP-N10 (28/10/2026): can-do cu thay bang 3 cau lo trinh chuan moi chuong
     (cu "Hiểu hàm ý" khong con) — ghim cum moi cua chang 12 thay the. */
  click(w, '#appSidebarNav [data-tab="guide"]'); /* v170 L5: clCanDo chuyen sang tab Huong dan */
  check("A4 (v304 S3) Trang can-do DA DOI khoi tab Huong dan (v267 WD D-12: bo 2 the EN-only bkRoadmapCard/clCanDo; SUA 13/12 v300 N6+N11: bo nut #guideClGo; chuan/CEFR nay o trang Chuan tham chieu qua link #guideStandardsLink)", !w.document.querySelector("#clCanDo") && !w.document.querySelector("#guideClGo") && !!w.document.querySelector("#guideStandardsLink"));
  click(w, "#guideStandardsLink");
  check("A4b (v304 S3) trang Chuan tham chieu co noi dung Khung CEFR (SUA 13/12 v300 N6: cefrGuideHTML doi sang trang Chuan tham chieu #stdExams; khong con duong sang tab Ho so #mineGrpSources)", !!w.document.querySelector("#stdExams") && (w.document.querySelector("#app").textContent || "").includes("Khung CEFR"));
}

// ---- Suite B: Co lo trinh ----
console.log("\n== B: Co lo trinh ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  check("B1 khach chua xep lop: buoc 44 am KHONG co co 'Ban dang o day' + nextLearnStep() la entryPlace (SUA 15/12 v302 E1-E10: khach moi chua co buoc dang hoc; probe jsdom P1: flag=0)", !stepRowText(w, "đọc đúng 44 âm").includes("Bạn đang ở đây") && w.eval("nextLearnStep().id") === "entryPlace", stepRowText(w, "đọc đúng 44 âm"));
  check("B2 (V5 01/11: chip 'Tiep theo' 2 nghia da go) buoc chua toi gram0 khong con chip 'Tiep theo' gay nham", !stepRowText(w, "Tôi là...").includes("Tiếp theo"), stepRowText(w, "Tôi là..."));
  const seed = JSON.stringify({ xp: 0, hard: { "quiz:gram0:0": { kind: "quiz", q: "câu cũ", options: ["a", "b"], a: 0, why: "vì", fails: 3, due: dstr(-1) } }, progress: { "ch1:gram0": { done: true } }, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed);
  click(w2, '#appSidebarNav [data-tab="roadmap"]');
  check("B3 buoc da xong co loi sai chua on co co 'On lai'", stepRowText(w2, "Tôi là...").includes("Ôn lại"), stepRowText(w2, "Tôi là..."));
}

// ---- Suite C: Hua XP (dinh chinh 26/10: nguoi moi co 2 duong Kiem tra + Bo qua) ----
console.log("\n== C: Hua XP ==");
{
  const w = loadWindow();
  check("C1 (v304 S1) man chinh nguoi moi van dung 1 CTA chinh — nut chinh ghi ten bai dau that, kiem tra dau vao la link #entryToMyPath sang The gioi cap do (v267 WB S6)", w.document.querySelectorAll("#entryWelcome .btn-primary").length === 1 && txt(w, "#nextBtn") === "Học tiếp: đọc đúng 44 âm tiếng Anh →" && !!w.document.querySelector("#entryToMyPath") && txt(w, "#entryToMyPath").includes("Thế giới cấp độ"));
  check("C2 (v304 S1) nut chinh ghi ten bai dau that (dinh chinh 26/10; S1 doi nhan nut theo bai that)", txt(w, "#nextBtn") === "Học tiếp: đọc đúng 44 âm tiếng Anh →");
  const seed = JSON.stringify({ progress: { "ch1:gram0": { done: true, at: Date.now() } }, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, cards: {}, hard: {} }); /* SUA 15/12 v303: seed cu ch1:classroom bi migration L-08 xoa khi load (noi dung doi 100%, quyet parent 17:50 15/12) -> khong con la nguoi da hoc; doi sang ch1:gram0 */
  const w2 = loadWindow(seed);
  check("C3 (v304 S1) nut chinh man chinh nguoi da hoc ghi 'Học tiếp: <ten bai tiep> →' — ten bai that, loi hua +10 XP khong in tren nut, chi cong khi xong bai (v182)", (function () { const t = (txt(w2, "#nextBtn") || "").trim(); return t.indexOf("Học tiếp:") === 0 && t.indexOf("XP") < 0 && t.indexOf("+10") < 0; })());
}

// ---- Suite D: Meo nho + nhan lich on ----
console.log("\n== D: Meo nho + lich on ==");
{
  const w = loadWindow();
  w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
  check("D1 (v120) o nhap meo nho DA BO khoi the tu (khoi 'Them' da bo han theo lenh don gian hoa)", !w.document.querySelector("#vocabMemoInp") && !w.document.querySelector("#vocabMemoSave"));
  /* D2 (v120): duong luu qua the khong con — chi kiem du lieu meo nho cu van duoc giu trong state (khong bi xoa khi mo the). */
  const sv = saved(w);
  check("D2 (v120) state van giu kho mems (meo nho cu khong bi mat khi mo the)", sv.mems && typeof sv.mems === "object", JSON.stringify(sv.mems));
  const today = dstr(0);
  const seed2 = JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: { "s24:0": { box: 1, due: today } }, mems: { "s24:0": "nhớ bằng hình ảnh lớp học" }, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed2);
  click(w2, '#appSidebarNav [data-tab="review"]');
  const rt = bodyTxt(w2);
  /* SUA 28/10 (L10): danh sach den han test-truoc-hien-sau — KHONG hien meo nho
     (meo co the chua dap an) va khong hien khoang cach lan sau; chi hien ngay + nac + nut on. */
  check("D3 On tap KHONG hien meo nho truoc khi test (chong lo dap an)", !rt.includes("nhớ bằng hình ảnh lớp học"));
  check("D4 On tap hien ngay den han + nac + nut Bat dau on the nay", rt.includes("Thẻ đến hạn từ ngày " + today) && rt.includes("Nấc 1/5") && rt.includes("Bắt đầu ôn thẻ này"), rt.slice(rt.indexOf("Thẻ đến hạn"), rt.indexOf("Thẻ đến hạn") + 120));
}

// ---- Suite E: Quiz - mung dap an dung, nhan chuan, thu lai nao ----
console.log("\n== E: Quiz engine ==");
function openGramQuiz(w) { w.eval("curLesson = {type:'grammar', step: stepById('gram0'), gIdx: 0, quiz:true}; runWrong=[]; runFirstTry={}; render();"); }
{
  const w = loadWindow();
  openGramQuiz(w);
  check("E1 cau moi co nhan DANG MOI (SUA 13/12 v300 N9: 'DẠNG MỚI' -> 'Dạng bài mới')", txt(w, "#quizBox").includes("Dạng bài mới"), txt(w, "#quizBox").slice(0, 120));
  const q0 = w.RB_NEW_GRAMMAR[0].quiz[0];
  click(w, '.q-opt[data-i="' + q0.a + '"]');
  check("E2 tra loi dung: hien cau dung + meo", txt(w, "#quizWhy").includes("Đúng rồi!") && txt(w, "#quizWhy").includes("Câu đúng: " + q0.o[q0.a]) && txt(w, "#quizWhy").includes("Mẹo: đọc lại câu đúng"), txt(w, "#quizWhy"));
}
{
  const w = loadWindow();
  openGramQuiz(w);
  const quiz = w.RB_NEW_GRAMMAR[0].quiz;
  for (let iter = 0; iter < 8; iter++) {
    const qi = w.eval("curLesson.qi || 0");
    if (qi >= quiz.length) break;
    const q = quiz[qi];
    const wrongI = q.a === 0 ? 1 : 0;
    if (iter === 0) {
      click(w, '.q-opt[data-i="' + wrongI + '"]');
      check("E3a sai lan 1: goi y 1 hien", txt(w, "#quizWhy").includes("Gợi ý 1:"));
      click(w, '.q-opt[data-i="' + q.a + '"]');
    } else {
      click(w, '.q-opt[data-i="' + q.a + '"]');
    }
    const nx = w.document.querySelector("#quizNext");
    if (nx && nx.style.display !== "none") nx.click();
  }
  check("E3b cuoi bai co Pha on loi cuoi phien", !!w.document.querySelector("#clRetryPhase") && txt(w, "#clRetryBtn").includes("Ôn lại 1 câu sai"), txt(w, "#clRetryBtn"));
  click(w, "#clRetryBtn");
  check("E3c cau hoi lai co nhan 'Thu lai nao'", txt(w, "#quizBox").includes("Thử lại nào"), txt(w, "#quizBox").slice(0, 160));
  check("E3d cau hoi lai dung la cau sai ban dau", txt(w, "#quizBox").includes(quiz[0].q), txt(w, "#quizBox").slice(0, 160));
  click(w, '.q-opt[data-i="' + quiz[0].a + '"]');
  const nx2 = w.document.querySelector("#quizNext");
  if (nx2 && nx2.style.display !== "none") nx2.click();
  check("SUA 31/12 v332 B2+B3: pha on lai cau sai co firstN = 0 vi moi cau on lai deu sai o lan dau (khong con tinh 1/1 nhu cong thuc cu total - runWrong); E3e hoi lai xong: 0/1 dung ngay lan dau", bodyTxt(w).includes("0/1 câu đúng ngay lần đầu"), bodyTxt(w).slice(0, 300));
  const hk = Object.keys(w.eval("state.hard") || {});
  check("E3f hoi lai khong sinh them khoa So loi sai", hk.filter(k => k.indexOf("quiz:gram0:") === 0).length === 1, hk.join(","));
}
{
  const seed = JSON.stringify({ xp: 0, hard: { "quiz:gram0:0": { kind: "quiz", q: "câu cũ", options: ["a", "b"], a: 0, why: "vì", fails: 3, due: dstr(-1) } }, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w = loadWindow(seed);
  openGramQuiz(w);
  check("E4 cau sai cu co nhan LOI SAI CU + BAI TAP KHO", txt(w, "#quizBox").includes("LỖI SAI CŨ") && txt(w, "#quizBox").includes("BÀI TẬP KHÓ"), txt(w, "#quizBox").slice(0, 200));
}

// ---- Suite F: Ke hoach ngay dich + lich diem danh ----
console.log("\n== F: Ke hoach + lich ==");
{
  const w = loadWindow();
  click(w, '#appSidebarNav [data-tab="mine"]');
  check("F1 co form ke hoach ngay dich", !!w.document.querySelector("#planBandSel") && !!w.document.querySelector("#planDateInp"));
  check("F2 chua co ke hoach thi ghi ro", txt(w, "#planStatus").includes("Chưa có kế hoạch"));
  w.document.querySelector("#planBandSel").value = "Band 2,0";
  w.document.querySelector("#planDateInp").value = dstr(30);
  click(w, "#planSaveBtn");
  check("F3 du ngay thi 'Dang dung tien do'", txt(w, "#planStatus").includes("Đang đúng tiến độ"), txt(w, "#planStatus"));
  w.document.querySelector("#planDateInp").value = dstr(1);
  click(w, "#planSaveBtn");
  check("F4 thieu ngay thi 'Dang cham 1 ngay'", txt(w, "#planStatus").includes("Đang chậm 1 ngày"), txt(w, "#planStatus"));
  const today = dstr(0);
  const chk = {}; chk[today] = true;
  const seed = JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: chk, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed);
  click(w2, '#appSidebarNav [data-tab="mine"]');
  const cell = w2.document.querySelector('[data-cl-cal="' + today + '"]');
  check("F5 lich diem danh thang DA BO khoi Ho so (v267 WD D-05: heatmap 90 ngay la luoi duy nhat; nut diem danh van ghi nhan ngay hom nay)", !w2.document.querySelector("#clCal") && !!w2.document.querySelector("#heatCard") && (txt(w2, "#checkinBtn") || "").trim() === "Đã điểm danh");
}

// ---- Suite G: Luat cu con nguyen + yeu nhat truoc ----
console.log("\n== G: Luat cu ==");
{
  const w = loadWindow();
  check("G1 man chinh khong co chu 'Toi khong biet'", !bodyTxt(w).includes("Tôi không biết"));
  w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
  const vt = ((w.document.querySelector("#app") || {}).textContent || "").replace(/\s+/g, " ");
  check("G2 the tu khong co chu Da thuoc/Chua thuoc", !vt.includes("Đã thuộc") && !vt.includes("Chưa thuộc"), vt.slice(0, 200));
  const seed = JSON.stringify({ xp: 0, hard: {
    "quiz:x:0": { kind: "quiz", q: "câu ít sai", options: ["a", "b"], a: 0, why: "vì", fails: 1, due: dstr(-1) },
    "quiz:y:0": { kind: "quiz", q: "câu sai nhiều nhất", options: ["a", "b"], a: 0, why: "vì", fails: 5, due: dstr(-1) }
  }, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed);
  click(w2, '#appSidebarNav [data-tab="review"]');
  const firstWeak = w2.document.querySelector("#reviewList .sumcard");
  check("G3 hang doi on: sai nhieu nhat len dau", !!firstWeak && firstWeak.textContent.includes("câu sai nhiều nhất") && firstWeak.textContent.includes("Đã sai 5 lần"));
}

console.log("\nTOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
