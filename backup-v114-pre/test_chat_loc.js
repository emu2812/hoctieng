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
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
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
console.log("\n== A: So tay chang 13 chuong + can-do ==");
{
  const w = loadWindow();
  click(w, '.tab[data-tab="roadmap"]');
  check("A1 du 13 the So tay chang", w.document.querySelectorAll(".clGuidebook").length === 13, "found " + w.document.querySelectorAll(".clGuidebook").length);
  const gb20 = w.document.querySelector('[data-cl-gb="Band 2,0"]');
  check("A2 So tay Band 2,0 co ngu phap tu soan", !!gb20 && gb20.textContent.includes("Thì hiện tại đơn cho thói quen"));
  check("A3 (dot don lon xon 25/10: chuong 2,0 da mo) So tay Band 2,0 khong con ghi dinh huong, khong chuong nao con ghi", !!gb20 && !gb20.textContent.includes("chỉ là định hướng") && ![...w.document.querySelectorAll(".clGuidebook")].some(g => g.textContent.includes("chỉ là định hướng")));
  /* ROADMAP-N10 (28/10/2026): can-do cu thay bang 3 cau lo trinh chuan moi chuong
     (cu "Hiểu hàm ý" khong con) — ghim cum moi cua chang 12 thay the. */
  check("A4 Trang can-do du 13 cap", !!w.document.querySelector("#clCanDo") && txt(w, "#clCanDo").includes("Band 7,5+") && txt(w, "#clCanDo").includes("ý ngầm và sắc thái"));
}

// ---- Suite B: Co lo trinh ----
console.log("\n== B: Co lo trinh ==");
{
  const w = loadWindow();
  click(w, '.tab[data-tab="roadmap"]');
  check("B1 buoc dang hoc co co 'Ban dang o day'", stepRowText(w, "20 từ dùng trong lớp học").includes("Bạn đang ở đây"), stepRowText(w, "20 từ dùng trong lớp học"));
  check("B2 (V5 01/11: chip 'Tiep theo' 2 nghia da go) buoc chua toi gram0 khong con chip 'Tiep theo' gay nham", !stepRowText(w, "Tôi là...").includes("Tiếp theo"), stepRowText(w, "Tôi là..."));
  const seed = JSON.stringify({ xp: 0, hard: { "quiz:gram0:0": { kind: "quiz", q: "câu cũ", options: ["a", "b"], a: 0, why: "vì", fails: 3, due: dstr(-1) } }, progress: { "ch1:gram0": { done: true } }, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed);
  click(w2, '.tab[data-tab="roadmap"]');
  check("B3 buoc da xong co loi sai chua on co co 'On lai'", stepRowText(w2, "Tôi là...").includes("Ôn lại"), stepRowText(w2, "Tôi là..."));
}

// ---- Suite C: Hua XP (dinh chinh 26/10: nguoi moi co 2 duong Kiem tra + Bo qua) ----
console.log("\n== C: Hua XP ==");
{
  const w = loadWindow();
  check("C1 man chinh nguoi moi van dung 1 CTA chinh (Kiem tra dau vao)", w.document.querySelectorAll("#entryWelcome .btn-primary").length === 1 && txt(w, "#entryStartBtn") === "Kiểm tra đầu vào");
  check("C2 nut phu la Bo qua, hoc tu dau (dinh chinh 26/10)", txt(w, "#nextBtn") === "Bỏ qua, học từ đầu");
  const seed = JSON.stringify({ progress: { "ch1:classroom": { done: true, at: Date.now() } }, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, cards: {}, hard: {} });
  const w2 = loadWindow(seed);
  check("C3 loi hua +10 XP in ngay tren nut chinh man chinh nguoi da hoc (dot sua 7 diem: bo chip roi)", (txt(w2, "#nextBtn") || "").includes("+10 XP"));
}

// ---- Suite D: Meo nho + nhan lich on ----
console.log("\n== D: Meo nho + lich on ==");
{
  const w = loadWindow();
  click(w, "#nextBtn");
  check("D1 the tu co o nhap meo nho", !!w.document.querySelector("#vocabMemoInp"));
  const inp = w.document.querySelector("#vocabMemoInp");
  inp.value = "nhớ bằng hình ảnh lớp học";
  click(w, "#vocabMemoSave");
  const sv = saved(w);
  check("D2 meo nho luu duoc theo the", sv.mems && sv.mems["s24:0"] === "nhớ bằng hình ảnh lớp học", JSON.stringify(sv.mems));
  const today = dstr(0);
  const seed2 = JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: { "s24:0": { box: 1, due: today } }, mems: { "s24:0": "nhớ bằng hình ảnh lớp học" }, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed2);
  click(w2, '.tab[data-tab="review"]');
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
  check("E1 cau moi co nhan DANG MOI", txt(w, "#quizBox").includes("DẠNG MỚI"), txt(w, "#quizBox").slice(0, 120));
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
  check("E3e hoi lai xong: 1/1 dung ngay lan dau", bodyTxt(w).includes("1/1 câu đúng ngay lần đầu"), bodyTxt(w).slice(0, 300));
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
  click(w, '.tab[data-tab="mine"]');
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
  click(w2, '.tab[data-tab="mine"]');
  const cell = w2.document.querySelector('[data-cl-cal="' + today + '"]');
  check("F5 lich diem danh thang co dau ✓ ngay hom nay", !!w2.document.querySelector("#clCal") && !!cell && cell.textContent.includes("✓"));
}

// ---- Suite G: Luat cu con nguyen + yeu nhat truoc ----
console.log("\n== G: Luat cu ==");
{
  const w = loadWindow();
  check("G1 man chinh khong co chu 'Toi khong biet'", !bodyTxt(w).includes("Tôi không biết"));
  click(w, "#nextBtn");
  const vt = ((w.document.querySelector("#app") || {}).textContent || "").replace(/\s+/g, " ");
  check("G2 the tu khong co chu Da thuoc/Chua thuoc", !vt.includes("Đã thuộc") && !vt.includes("Chưa thuộc"), vt.slice(0, 200));
  const seed = JSON.stringify({ xp: 0, hard: {
    "quiz:x:0": { kind: "quiz", q: "câu ít sai", options: ["a", "b"], a: 0, why: "vì", fails: 1, due: dstr(-1) },
    "quiz:y:0": { kind: "quiz", q: "câu sai nhiều nhất", options: ["a", "b"], a: 0, why: "vì", fails: 5, due: dstr(-1) }
  }, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const w2 = loadWindow(seed);
  click(w2, '.tab[data-tab="review"]');
  const firstWeak = w2.document.querySelector("#reviewList .sumcard");
  check("G3 hang doi on: sai nhieu nhat len dau", !!firstWeak && firstWeak.textContent.includes("câu sai nhiều nhất") && firstWeak.textContent.includes("Đã sai 5 lần"));
}

console.log("\nTOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
