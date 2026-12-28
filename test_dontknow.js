// Test dao quyet dinh 25/10/2026: BO HAN nut xin bo qua khoi moi noi.
// Khong con nut, khong con chu do trong file san pham; luong tra loi thuong
// (sai -> goi y/giai thich + So loi sai, dung -> qua) van chay o bai luyen,
// kiem tra cuoi chuong, kiem tra nhanh. Harness theo mau test_chat_split.js.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return {
    open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  };
}

function loadWindow(seed) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", seed || JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake";
  w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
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
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}

function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function hardKeys(w) { try { return Object.keys(w.eval("state.hard") || {}); } catch (e) { return []; } }
function openAzQuiz(w) { /* bổ sung 25/10: quiz AZ đã gỡ theo chữ cái; dùng quiz ngữ pháp gram0 (8 câu) thay thế, cùng máy chấm quiz */ w.eval("curLesson = {type:'grammar', step: stepById('gram0'), gIdx: 0, quiz:true}; runWrong=[]; runFirstTry={}; render();"); }

function testSeed() {
  const prog = {};
  ["classroom", "gram0", "listen0", "gram1", "read0", "gram2", "pron1"].forEach((id) => { prog["ch1:" + id] = { done: true }; }); // SUA 01/11 dot V7: 7 buoc hoc hien tai mo cong (bo video/game cu)
  return JSON.stringify({ progress: prog, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
}

// ---- D0: file san pham khong con chu/nut/id cu ----
console.log("\n== D0: grep file san pham ==");
{
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("D0 index.html khong con chu xin bo qua, khong con id nut cu", !src.includes("Tôi không biết") && !src.includes("btnDontKnow") && !src.includes("data-examdk"));
}

// ---- Suite P: bai luyen — khong nut, sai roi dung van qua ----
console.log("\n== Suite P: bai luyen ==");
{
  const w = loadWindow();
  openAzQuiz(w);
  check("P1 luyen gram0: KHONG co nut xin bo qua, cac dap an dang mo", !w.document.querySelector("#btnDontKnow") && !w.document.querySelector('.q-opt[data-i="0"]').disabled);
  const q0 = w.RB_NEW_GRAMMAR[0].quiz[0];
  const wrongI = q0.a === 0 ? 1 : 0;
  click(w, '.q-opt[data-i="' + wrongI + '"]');
  check("P2 tra loi sai: goi y 1 hien, cau vao runWrong + So loi sai (quiz:gram0:0)", txt(w, "#quizWhy").includes("Gợi ý 1:") && w.eval("runWrong").indexOf(0) >= 0 && hardKeys(w).indexOf("quiz:gram0:0") >= 0, txt(w, "#quizWhy"));
  click(w, '.q-opt[data-i="' + q0.a + '"]');
  check("P3 bam dap an dung sau khi sai thi di tiep duoc", txt(w, "#quizWhy").includes("Đúng rồi!") && w.document.querySelector("#quizNext").style.display !== "none");
  click(w, "#quizNext");
  check("P4 sang Cau 2/8, van khong co nut", bodyTxt(w).includes("Câu 2/8") && !w.document.querySelector("#btnDontKnow"));
  for (let qi = 1; qi < 8; qi++) { const qq = w.RB_NEW_GRAMMAR[0].quiz[qi]; click(w, '.q-opt[data-i="' + qq.a + '"]'); click(w, "#quizNext"); }
  const b = bodyTxt(w);
  check("P5a ket qua: 7/8 dung ngay lan dau (cau sai lan dau tinh la sai)", b.includes("7/8 câu đúng ngay lần đầu"), b.slice(b.indexOf("Kết quả"), b.indexOf("Kết quả") + 120));
  check("P5b ket qua liet ke 1 cau chua vung kem dap an dung", b.includes("Câu chưa vững (1)") && b.includes(q0.q), b.slice(b.indexOf("Câu chưa vững"), b.indexOf("Câu chưa vững") + 300));
  check("P5c cau sai vao So loi sai", hardKeys(w).indexOf("quiz:gram0:0") >= 0, hardKeys(w).join(","));
  click(w, "#btnRedo");
  check("P6 lam lai: Cau 1/8 sach — khong loi giai cu, khong nut", bodyTxt(w).includes("Câu 1/8") && !txt(w, "#quizWhy").includes("Đáp án đúng:") && !w.document.querySelector("#btnDontKnow"));
}

function openAllLazy(w, tr) {
  /* (copy tu test_phase1.js v170 N3) ban do nap luoi — mo het than chuong truoc khi dem. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  }
}

// ---- Suite T: kiem tra cuoi chuong — khong nut, sai tinh nhu cu ----
console.log("\n== Suite T: kiem tra cuoi chuong ==");
{
  const w = loadWindow(testSeed());
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  /* SUA 15/12 v303 (GAP): #gateBtn DA BO — nut kiem tra cuoi chuong moi [data-chtest="Band 0"] nam trong than chuong Band 0 (mo lazy truoc); mo luon, khong disabled. */
  openAllLazy(w, "en");
  click(w, '[data-chtest="Band 0"]');
  check("T1 kiem tra cuoi chuong: KHONG co nut xin bo qua o Cau 1/30 (SUA 31/10 dot expand18: chuong 1 8->30 cau)", bodyTxt(w).includes("Câu 1/30") && !w.document.querySelector("#btnDontKnow"));
  /* SUA 15/12 v303: RB_CH1_TEST DA BO — cau hoi moi lay tu chapterTestQuestions("Band 0") (3 phan x 10: Ngu phap/Doc/Nghe dai), flatten truoc khi lam; cau go (flat 23, 27) dap an o q.answer. */
  /* SUA 28/12 v322 F4: nhu test_expand18 — doc cau that tu curLesson.qs, khong snapshot chapterTestQuestions (xao moi lan goi). Cau dau tren DOM luon thuoc phan Ngu phap. */
  const q0 = w.eval("curLesson.qs[0]");
  const wrongI = q0.a === 0 ? 1 : 0;
  click(w, '.q-opt[data-i="' + wrongI + '"]');
  check("T2 tra loi sai: dap an dung to sang, loi giai hien, cau vao So loi sai (quiz:chapterTest:Band 0:0), chua cong diem", txt(w, "#quizWhy").includes("Đáp án đúng:") && txt(w, "#quizWhy").includes((q0.o || q0.options)[q0.a]) && w.eval("runWrong").indexOf(0) >= 0 && hardKeys(w).indexOf("quiz:chapterTest:Band 0:0") >= 0);
  click(w, "#quizNext");
  for (let qi = 1; qi < 30; qi++) { const q = w.eval("curLesson.qs[curLesson.qi||0]"); const opts = q.o || q.options; if (opts) { click(w, '.q-opt[data-i="' + q.a + '"]'); } else { const inp = w.document.querySelector("#quizInp"); if (!inp) throw new Error("khong thay #quizInp o cau " + qi); inp.value = String(q.answer).split("|")[0]; inp.dispatchEvent(new w.Event("input", { bubbles: true })); click(w, "#quizSend"); } click(w, "#quizNext"); }
  const b = bodyTxt(w);
  check("T3a ket qua: 29/30 cau dung (SUA 31/10 dot expand18: chuong 1 8->30 cau, sai 1 cau dau)", b.includes("29/30 câu đúng"), b.slice(b.indexOf("Kết quả"), b.indexOf("Kết quả") + 100));
  check("T3b ket qua liet ke cau sai kem dap an dung", b.includes("Câu chưa vững") && b.includes(q0.q));
  check("T3c % tung phan tru cau sai (Ngu phap 9/10, Doc 10/10, Nghe dai 10/10) (SUA 15/12 v303: phan moi 3x10 thay phan cu 'Am va cau noi hang ngay' 18 cau)", b.includes('Phần "Ngữ pháp": 9/10 (90%) — đạt') && b.includes('Phần "Đọc": 10/10 (100%) — đạt') && b.includes('Phần "Nghe dài": 10/10 (100%) — đạt'), b.slice(b.indexOf("Phần"), b.indexOf("Phần") + 300));
}

// ---- Suite Q: kiem tra nhanh — khong nut, sai khong vao SRS ----
console.log("\n== Suite Q: kiem tra nhanh ==");
{
  const w = loadWindow();
  /* FIX-QUICKCHECK (v267): D-14 xoa #quickCheckBtn khoi Ho so ma khong thay
     duong mo nao — bai Kiem tra nhanh chi mo duoc bang lenh truc tiep (hoi quy).
     Da khoi phuc nut ngay duoi tom tat tien trinh, canh mineHardBtn (nhan giu
     nguyen v266). Pin Q0 doi lai: assert nut CO + bam nut that de mo bai —
     uu tien duong nguoi dung thay vi mo truc tiep bang openLesson. */
  click(w, '#appSidebarNav [data-tab="mine"]');
  check("Q0 nut Kiem tra nhanh CO o Ho so (W1-D N2: doi nhan, giu id/wiring), ngay duoi tom tat tien trinh, canh mineHardBtn (FIX-QUICKCHECK: khoi phuc duong mo D-14 xoa nham; SUA 13/12 v300 N6: nhom Tien do doi thanh #mineGrpNext)", !!w.document.querySelector("#mineGrpNext #quickCheckBtn") && (w.document.querySelector("#quickCheckBtn").textContent || "").includes("Kiểm tra nhanh (trắc nghiệm ngắn)"));
  click(w, "#quickCheckBtn");
  check("Q1 kiem tra nhanh: KHONG co nut xin bo qua", txt(w, "#app").includes("Kiểm tra nhanh (tùy chọn)") && !w.document.querySelector("#btnDontKnow"));
  const qs = w.RB_QUICKCHECK_QS, idxs = [0, 1, 2, 3]; /* SUA 15/12 v303 (GAP): RB_CH1_TEST DA BO — kiem tra nhanh moi la RB_QUICKCHECK_QS (4 cau, idx 0-3) */
  const wrongI = qs[0].a === 0 ? 1 : 0;
  click(w, '.q-opt[data-i="' + wrongI + '"]');
  check("Q2 tra loi sai: hien dap an dung + qua cau tiep duoc, khong cong diem", txt(w, "#quizWhy").includes("Đáp án đúng:"));
  click(w, "#quizNext");
  idxs.slice(1).forEach((qi) => { click(w, '.q-opt[data-i="' + qs[qi].a + '"]'); click(w, "#quizNext"); });
  const b = bodyTxt(w);
  check("Q3 ket qua: dung 3/4 (cau sai tinh la sai)", b.includes("Bạn đúng 3/4 câu"), b.slice(b.indexOf("Kết quả"), b.indexOf("Kết quả") + 100));
  check("Q4 kiem tra nhanh khong ghi So loi sai (nhu moi cau sai cua no)", hardKeys(w).length === 0, hardKeys(w).join(","));
}

console.log("\n== TỔNG: " + (total - fails) + " PASS / " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);
