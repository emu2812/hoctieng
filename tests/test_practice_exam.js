// Test luyện tập thi: 4 kỹ năng riêng + buổi thi kết thúc đợt + thi thử.
// Harness theo mẫu test_dontknow.js: jsdom + eval inline, localStorage seed.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function bodyTxt(w) { return (w.document.body.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function all(w, sel) { return [...w.document.querySelectorAll(sel)]; }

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
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function hardKeys(w) { try { return Object.keys(w.eval("state.hard") || {}); } catch (e) { return []; } }
/* SUA 13/12 v300 N4: cac nut ky nang o cum G3, nut thi o cum G4 bi park luc mo
   tab — mo ca 2 cum truoc roi moi bam. Dong cum khong park lai. Quay lai tab
   Luyen tap (vd #btnBack) render lai tab moi (cum lai dong + park) nen phai
   mo lai cum sau moi lan quay ve. */
function openPracticeClusters(w) {
  ["G3", "G4"].forEach(function (g6) {
    var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]');
    if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); }
  });
}
function goPractice(w) {
  w.eval("go('practice')");
  openPracticeClusters(w);
}
// Trả lời đúng câu hỏi trắc nghiệm/điền đáp án đang hiện (đọc đáp án từ kho qua eval).
function answerCurrentCorrect(w, getQ) {
  const q = getQ(w);
  if (!q) return false;
  const opts = w.document.querySelectorAll("#quizSlot .q-opt, #quizBox .q-opt");
  const inp = w.document.querySelector("#quizSlot #quizInp, #quizBox #quizInp");
  const o = q.o || q.options;
  if (o) {
    const btn = [...opts].find(b => +b.dataset.i === q.a);
    if (btn) { btn.click(); return true; }
    return false;
  }
  if (inp) {
    inp.value = String(q.answer).split("|")[0];
    const send = w.document.querySelector("#quizSlot #quizSend, #quizBox #quizSend");
    if (send) send.click();
    return true;
  }
  return false;
}
// Tra loi dung tat ca cau trong man thi Nghe dang moi (du cau cung luc, doi dap an duoc toi khi nop).
function answerExamAllCorrect(w, getQs) {
  const qs = getQs(w);
  if (!qs) return false;
  const blocks = [...w.document.querySelectorAll(".exam-q")];
  if (blocks.length !== qs.length) return false;
  blocks.forEach((blk, i) => {
    const q = qs[i];
    if (q.o || q.options) { const btn = blk.querySelector('[data-examopt$=":' + q.a + '"]'); if (btn) btn.click(); }
    else { const inp = blk.querySelector("[data-examinput]"); if (inp) { inp.value = String(q.answer).split("|")[0]; inp.dispatchEvent(new w.Event("input", { bubbles: true })); } }
  });
  return true;
}
// Lái một bài quiz tới cuối: trả lời đúng mọi câu, bấm Tiếp theo sau mỗi câu.
function driveQuizToEnd(w, getQ, maxSteps) {
  for (let i = 0; i < (maxSteps || 200); i++) {
    const next = w.document.querySelector("#quizSlot #quizNext, #quizBox #quizNext");
    if (next && next.style.display !== "none") { next.click(); continue; }
    const hasQ = w.document.querySelector("#quizSlot #quizBox, #quizBox");
    if (!hasQ) return true;
    if (!answerCurrentCorrect(w, getQ)) return false;
  }
  return false;
}
function curSkillQ(w) { // câu hiện tại của bài luyện kỹ năng (đọc/nghe dài/nói): lấy từ curLesson
  const l = w.eval("curLesson");
  if (!l) return null;
  if (l.type === "skillRead") return w.eval("__TEST_CONTENT.reading[" + l.idx + "].questions[" + (l.qi || 0) + "]");
  if (l.type === "skillListenLong") return w.eval("__TEST_CONTENT.listeningPlus[" + l.idx + "].questions[" + (l.qi || 0) + "]");
  if (l.type === "skillSpeak") return w.eval("__TEST_CONTENT.speaking[" + l.idx + "].quiz[" + (l.qi || 0) + "]");
  if (l.type === "skillListen") return null;
  return null;
}

// ---- Suite C: đếm thật từ kho ----
console.log("\n== Suite C: số lượng thật ==");
{
  const w = loadWindow();
  const c = w.eval("skillCounts()");
  /* PHA 3 (27/10/2026, probe test_phase3_counts): doc 120/603, nghe dai 63/315,
     noi 121 = P1 55 + P2 34 + P3 32, nhap vai 75, viet 94 = T1 33 + T2 41 + thu 20,
     drills 66. DOT 3 (27/10/2026) QUYET CONG NHAN 3 DANG MOI: TF/MATCH/COMP deu la
     dang IELTS that (TF 24 + MATCH 30 + COMP 42 = 96 cau), da render dung (TF/MATCH
     dang trac nghiem, COMP o dien), chi thieu nhan tieng Viet — da them 3 nhan vao
     RB_READ_TYPE_VN (index.html). C5 doi 11 -> 14 dang. */
  /* ROADMAP (28/10/2026): doc 120/603 -> 123/618 (+3 bai suy luan); nghe don 245 -> 253
     (+8 nghe nhanh); roleplay 75 -> 82 (+7 mediation). */
  check("C1 đọc 204 bài / 1024 câu (SUA 19/12 v308: 194/974 -> 204/1024 do Đợt A them 10 bai Doc; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 191/962->194/974; SUA 05/12 v284: 186/916->187/946 do +1 bai van hoa tranh luan + 26 cau chen; SUA 31/10 dot expand15; SUA 31/10 dot expand19: +8 bai Doc Band 0); SUA 06/12 v285: 191/962 do +4 bai van hoa v285-012 (Doc tranh luan 186->190 + 4 bai moi)", c.readingItems === 204 && c.readingQs === 1024, JSON.stringify(c));
  check("C2 nghe đơn 266, nghe dài 174 bài / 860 câu (SUA 19/12 v308: 256/164/810 -> 266/174/860 do Đợt A; SUA 05/12 v284: nghe dai 156/770->164/810 do +8 bo S4; SUA 05/12 v282: nghe dai 146/720->156/770 do +10 bo Nghe dai §6.8; SUA 28/11 v265: +6 bo labelling; SUA 31/10 dot expand15; SUA 31/10 dot expand18: +3 nghe don, +56 nghe dai)", c.listenSingles === 266 && c.listenLongItems === 174 && c.listenLongQs === 860, JSON.stringify(c));
  check("C3 M8: nói tab 166 = Part 1/78 + Part 2/48 + Part 3/40 (SUA 19/12 v308: 156=75+45+36 -> 166=78+48+40 do Đợt A; SUA 05/12 v284: P3 34->35 do +1 bai Noi van hoa tranh luan, roleplay 86->87; SUA 31/10 dot expand15: goc 129, tab an 12 ban idx 33-44; SUA 31/10 dot expand18: +21 bai Noi, P3 khong doi; SUA 31/10 dot expand19: +2 P1 +3 P2 o 7,5+; SUA 02/11 dot 14: +2 P2 +2 P3 o Band 5,0), roleplay 91; SUA 06/12 v285: 156=75+45+36 do +4 bai Noi van hoa v285-012; roleplay 87->91", c.speakTotal === 166 && c.speakP1 === 78 && c.speakP2 === 48 && c.speakP3 === 40 && c.roleplay === 91, JSON.stringify(c));
  check("C4 viết 169 = Task 1/57 (A) + Task 2/63 (AG) + thư GT/25 + nền tảng/24, drills 94 (SUA 19/12 v308: 159 -> 169 do Đợt A: T1 52->57, T2 58->63; v304 A3: so 158/T1-51 chi dung voi content.js cu 16/11 o english-web-standalone — cay that v303 da 159/T1-52, doi chieu backup_v303_pre_apply; SUA 05/12 v284: drills 86->94 do +8 drills Band 0 + Band 8,5; SUA 31/10 dot expand16: nen tang 8 + 10 bai Viet Band 0; SUA 31/10 dot expand18: +13 A +17 AG +6 GT +6 N; SUA 04/12 v279: +4 thu Task 1 GT Band 4,5/5,5/6,5/7,5+ mau >=150 tu, 154->158, thu GT 21->25)", c.writeTotal === 169 && c.writeT1 === 57 && c.writeT2 === 63 && c.writeMail === 25 && c.writeBase === 24 && c.writeDrills === 94, JSON.stringify(c));
  /* ROADMAP-N8 (28/10/2026): 14 -> 15 dang (them INF suy luan). */
  check("C5 đọc đủ 13 dạng (SUA 28/11 v266 E03: TF 24 bo + INF 13 cau chuyen sang dang that, 15->13 dang)", (() => { const t = new Set(); w.eval("__TEST_CONTENT.reading").forEach(r => r.questions.forEach(q => t.add(q.type))); return t.size === 13; })());
  check("C5b 4 nhãn dạng mới có tiếng Việt", ["TF", "MATCH", "COMP", "INF"].every((k) => (w.eval("RB_READ_TYPE_VN")[k] || "").length > 0));
}

// ---- Suite P: tab Luyện tập có 4 mục riêng ----
console.log("\n== Suite P: tab Luyện tập ==");
{
  const w = loadWindow();
  goPractice(w);
  const b = bodyTxt(w);
  /* ROADMAP (28/10/2026): Doc 120 -> 123 bai. */
  check("P1 M8: có 4 mục Đọc/Nghe/Nói/Viết riêng (SUA 19/12 v308: Đọc 194->204, Nghe 164->174, Nói 156->166, Viết 159->169 do Đợt A; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), Đọc 191->194 bài; SUA 05/12 v284: Doc 187->191, Nghe 156->164, Noi 152->156; SUA 05/12 v282: Nghe 146->156 bai dai do +10 bo Nghe dai §6.8; SUA 31/10 dot expand15: 161 bài / 74 bài dài / 117 kịch bản / 94 bài; SUA 31/10 dot expand16: Viet 104 bai; SUA 04/12 v279: Viet 154->158 bai do +4 thu GT); SUA 06/12 v285: Doc/Noi +4 bai van hoa v285-012; Viet 159 tren cay that (v304 A3: 158 chi dung voi content.js cu 16/11 — cay that v303 da 159, T1 52)", b.includes("Đọc — 204 bài") && b.includes("Nghe — 174 bài dài") && b.includes("Nói — 166 kịch bản") && b.includes("Viết — 169 bài") /* SUA 31/10 dot expand18 */, b.slice(0, 300));
  check("P2 không còn dòng 'sẽ chuyển sang bản mới ở giai đoạn 2'", !b.includes("sẽ chuyển sang bản mới ở giai đoạn 2"));
  check("P3 có nút Buổi thi kết thúc đợt + Thi thử 4 chặng", !!w.document.querySelector('[data-phaseexam="1"]') && !!w.document.querySelector('[data-mocktest="4.5"]') && !!w.document.querySelector('[data-mocktest="7.5"]'));
  check("P4 có nút đọc/nghe/nói/viết/drill/roleplay", !!w.document.querySelector('[data-skillread="0"]') && !!w.document.querySelector('[data-skilllisten="0"]') && !!w.document.querySelector('[data-skilllistenlong="0"]') && !!w.document.querySelector('[data-skillspeak="0"]') && !!w.document.querySelector('[data-skillwrite="0"]') && !!w.document.querySelector('[data-skilldrill="0"]') && !!w.document.querySelector('[data-skillroleplay="0"]'));
}

// ---- Suite R: đọc ----
console.log("\n== Suite R: bài đọc ==");
{
  const w = loadWindow();
  goPractice(w);
  click(w, '[data-skillread="0"]');
  click(w, "#readTheoryGo");
  const r0 = w.eval("__TEST_CONTENT.reading[0]");
  check("R1 mở bài đọc: tiêu đề + đoạn văn từ kho, không bịa", bodyTxt(w).includes(r0.title) && bodyTxt(w).includes(r0.text.slice(0, 60)));
  click(w, "#readStart");
  check("R2 câu hỏi đầu tiên đúng văn bản kho", txt(w, "#quizBox").includes(r0.questions[0].q) || bodyTxt(w).includes(r0.questions[0].q));
  const q0 = r0.questions[0];
  const o0 = q0.o || q0.options;
  if (o0) {
    click(w, '#quizBox .q-opt[data-i="' + q0.a + '"]');
    check("R3 trả lời đúng → hiện 'Đúng rồi!' + nút Tiếp theo", txt(w, "#quizWhy").includes("Đúng rồi!") && w.document.querySelector("#quizNext").style.display !== "none");
    click(w, "#quizNext");
    check("R4 KHONG con nut xin bo qua o cau tiep theo", !w.document.querySelector("#btnDontKnow"));
    const q1 = r0.questions[1]; const o1 = q1.o || q1.options;
    if (o1) {
      const wrong1 = q1.a === 0 ? 1 : 0;
      click(w, '#quizBox .q-opt[data-i="' + wrong1 + '"]');
      check("R5 tra loi sai: goi y hien + cau vao So loi sai (quiz:read:0:1)", txt(w, "#quizWhy").includes("Gợi ý 1:") && hardKeys(w).indexOf("quiz:read:0:1") >= 0, hardKeys(w).join(","));
      click(w, '#quizBox .q-opt[data-i="' + q1.a + '"]');
      check("R6 bam dap an dung sau khi sai thi di tiep duoc", txt(w, "#quizWhy").includes("Đúng rồi!") && w.document.querySelector("#quizNext").style.display !== "none");
    } else {
      const inp = w.document.querySelector("#quizInp"); inp.value = "sai co y"; click(w, "#quizSend");
      check("R5 gõ sai: goi y hien + cau vao So loi sai (quiz:read:0:1)", txt(w, "#quizWhy").includes("Gợi ý 1:") && hardKeys(w).indexOf("quiz:read:0:1") >= 0, hardKeys(w).join(","));
    }
  } else {
    check("R3 (câu đầu là điền đáp án) trả lời đúng → Tiếp theo", (() => { const inp = w.document.querySelector("#quizInp"); inp.value = String(q0.answer).split("|")[0]; click(w, "#quizSend"); return txt(w, "#quizWhy").includes("Đúng rồi!"); })());
  }
}

// ---- Suite T: câu điền đáp án (nghe dài, bài Mai có COMP) ----
console.log("\n== Suite T: điền đáp án ==");
{
  const w = loadWindow();
  goPractice(w);
  click(w, '[data-skilllistenlong="0"]');
  click(w, "#lpTheoryGo");
  click(w, "#lpPlay");
  click(w, "#lpStart");
  // Đi tới câu điền đáp án đầu tiên, trả lời đúng các câu trắc nghiệm trước đó.
  let foundText = false;
  for (let i = 0; i < 10; i++) {
    const l = w.eval("curLesson");
    const q = w.eval("__TEST_CONTENT.listeningPlus[0].questions[" + (l.qi || 0) + "]");
    if (!q) break;
    if (q.o || q.options) { click(w, '#quizBox .q-opt[data-i="' + q.a + '"]'); click(w, "#quizNext"); }
    else { foundText = true; break; }
  }
  check("T1 tìm được câu điền đáp án trong bài nghe dài đầu tiên", foundText);
  if (foundText) {
    const inp = w.document.querySelector("#quizInp");
    inp.value = "sai hoàn toàn";
    click(w, "#quizSend");
    check("T2 gõ sai → gợi ý 1 hiện, chưa qua câu", txt(w, "#quizWhy").includes("Gợi ý 1"));
    const l = w.eval("curLesson");
    const q = w.eval("__TEST_CONTENT.listeningPlus[0].questions[" + (l.qi || 0) + "]");
    const inp2 = w.document.querySelector("#quizInp");
    inp2.value = "sai nữa";
    click(w, "#quizSend");
    check("T3 gõ sai lần 2 → lộ đáp án đúng + yêu cầu gõ đúng", txt(w, "#quizWhy").includes("Đáp án đúng:") && txt(w, "#quizWhy").includes("gõ đúng đáp án"), txt(w, "#quizWhy"));
    const inp3 = w.document.querySelector("#quizInp");
    inp3.value = String(q.answer).split("|")[0];
    click(w, "#quizSend");
    check("T4 gõ đúng sau khi lộ đáp án → 'Đúng rồi!' + Tiếp theo", txt(w, "#quizWhy").includes("Đúng rồi!") && w.document.querySelector("#quizNext").style.display !== "none");
  }
}

// ---- Suite L: nghe câu đơn ----
console.log("\n== Suite L: nghe câu đơn ==");
{
  const w = loadWindow();
  goPractice(w);
  click(w, '[data-skilllisten="0"]');
  click(w, "#lisTheoryGo");
  click(w, "#lisPlay");
  click(w, "#lisStart");
  const s0 = w.eval("__TEST_CONTENT.listening[0]");
  const opts = all(w, "#quizBox .q-opt").map(b => b.textContent.replace(/\s+/g, " ").trim());
  check("L1 3 lựa chọn, trong đó có đúng câu của kho", opts.length === 3 && opts.includes(s0.text.replace(/\s+/g, " ").trim()), opts.join(" | "));
  const qiBtn = all(w, "#quizBox .q-opt").filter(function (b) { return b.textContent.replace(/\s+/g, " ").trim() === s0.text.replace(/\s+/g, " ").trim(); })[0];
  if (qiBtn) qiBtn.click(); /* v169 (a): bam theo noi dung chu, vi data-i goc khong bang vi tri DOM sau khi xao tron */
  check("L2 chọn đúng câu → 'Đúng rồi!' + Tiếp theo", txt(w, "#quizWhy").includes("Đúng rồi!"));
  click(w, "#quizNext");
  check("L3 kết quả 1/1 + đánh dấu đã luyện", bodyTxt(w).includes("1/1 câu đúng ngay lần đầu") && w.eval("state.skillDone['listen:0']") === true);
  // Nghe cau don: khong nut xin bo qua, sai thi vao So loi sai
  const w2 = loadWindow();
  goPractice(w2);
  click(w2, '[data-skilllisten="0"]');
  click(w2, "#lisTheoryGo");
  click(w2, "#lisPlay");
  click(w2, "#lisStart");
  const s02 = w2.eval("__TEST_CONTENT.listening[0]");
  const opts2 = all(w2, "#quizBox .q-opt").map(b => b.textContent.replace(/\s+/g, " ").trim());
  const wrongBtn2 = all(w2, "#quizBox .q-opt").filter(function (b) { return b.textContent.replace(/\s+/g, " ").trim() !== s02.text.replace(/\s+/g, " ").trim(); })[0];
  check("L4a nghe don KHONG co nut xin bo qua", !w2.document.querySelector("#btnDontKnow"));
  if (wrongBtn2) wrongBtn2.click(); /* v169 (a): bam nut sai theo noi dung chu, khong theo vi tri DOM */
  check("L4b chon sai o nghe don = sai + vao So loi sai", hardKeys(w2).indexOf("quiz:listen:0:0") >= 0 && txt(w2, "#quizWhy").includes("Gợi ý 1:"), hardKeys(w2).join(","));
}

// ---- Suite S: nói ----
console.log("\n== Suite S: kịch bản nói ==");
{
  const w = loadWindow();
  goPractice(w);
  click(w, '[data-skillspeak="0"]');
  click(w, "#spTheoryGo");
  const s0 = w.eval("__TEST_CONTENT.speaking[0]");
  check("S1 hiện hội thoại mẫu từ kho (Examiner + Candidate)", bodyTxt(w).includes(s0.lines[0].en.slice(0, 40)) && bodyTxt(w).includes("Part 1"));
  click(w, "#spStart");
  check("S2 câu hỏi từ bài mẫu hiện", bodyTxt(w).includes((s0.quiz[0] || {}).q || "___missing___"));
}

// ---- Suite W: viết 3 bước ----
console.log("\n== Suite W: viết 3 bước ==");
{
  const w = loadWindow();
  // Harness luyen tap mac dinh chua dang nhap: gia lap phien + AI tra du 4 tieu chi.
  // v104: duong AI cham chi mo cho VIP — mo phong VIP de kiem duong AI.
  w.eval("authState.vip = true");
  w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
  const aiW = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý chính.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Nối ý ổn.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nBAND CHUNG: 6\nTỐT: The chart shows an increase — Câu mở rõ ý.\nSỬA: My grammar is bads — Sai dạng của tính từ — Sửa thành: My grammar is bad.\nKHUYẾN NGHỊ: The chart shows an increase — Nên dùng từ đắt hơn — Viết lại: The chart shows a clear increase.";
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: aiW }) });
  const t1idx = w.eval("__TEST_CONTENT.writing.findIndex(w => w.type === 'Task 1')");
  goPractice(w);
  click(w, '[data-skillwrite="' + t1idx + '"]');
  click(w, "#wrTheoryGo");
  check("W1 hiện đề bài Task 1 từ kho", bodyTxt(w).includes(w.eval("__TEST_CONTENT.writing[" + t1idx + "].prompt").slice(0, 40)));
  // Builder v185: di 0 -> 5, 1 cau = ban nhap
  click(w, "#wbNext");
  w.document.querySelector("#wbIdeas").value = "Ý 1: biểu đồ tăng.\nÝ 2: ví dụ.";
  click(w, "#wbNext");
  w.document.querySelector("#wbOutline").value = "Mở đầu: mô tả biểu đồ.\nThân bài: số liệu tăng.\nKết bài: tóm lại.";
  click(w, "#wbNext");
  w.document.querySelector(".wbSent").value = "My draft essay about the chart. It shows an increase.";
  click(w, "#wbNext");
  click(w, "#wbNext");
  check("W2 sang bước AI chấm 4 tiêu chí, không còn tự chấm", !!w.document.querySelector("#wrAiBtn") && all(w, '[data-self]').length === 0);
  // Chua AI cham thi khong luu duoc (cong o nut Luu buoc 5)
  w.document.querySelector("#wbRewrite").value = "My revised essay. The chart shows a clear increase over time.";
  click(w, "#wbSave");
  check("W2b chưa có điểm AI thì không lưu được", !w.eval("state.writingAttempts['write:" + t1idx + "']"));
  // Harness luyen tap chay dong bo: ghi truc tiep ket qua AI (duong AI bat dong bo that
  // duoc bao phu o test_writing_ai_only, async).
  w.eval("curLesson.aiWrite = {parsed: {full: true, criteria: [{name: 'Trả lời đúng yêu cầu đề', band: 6, note: 'Đủ ý chính.'}, {name: 'Mạch lạc và liên kết', band: 6, note: 'Nối ý ổn.'}, {name: 'Từ vựng', band: 6, note: 'Đủ dùng.'}, {name: 'Ngữ pháp và câu', band: 6, note: 'Ít lỗi.'}], overall: 6, good: [], fix: [], tips: [], raw: ''}}; render();");
  check("W2c AI chấm đủ 4 tiêu chí + Máy ước lượng", bodyTxt(w).includes("Trả lời đúng yêu cầu đề") && bodyTxt(w).includes("Máy ước lượng"));
  check("W3 o viet lai co san ban sua + hien band AI cham", !!w.document.querySelector("#wbRewrite") && bodyTxt(w).includes("Band bản nháp"));
  w.document.querySelector("#wbRewrite").value = "My revised essay. The chart shows a clear increase over time.";
  click(w, "#wbSave");
  check("W4 lưu cả hai bản + band AI chấm 6,0 + đánh dấu đã luyện", bodyTxt(w).includes("6,0") && w.eval("state.writingAttempts['write:" + t1idx + "']") && w.eval("state.writingAttempts['write:" + t1idx + "']").draft.includes("My draft") && w.eval("state.writingAttempts['write:" + t1idx + "']").aiBand === 6 && w.eval("state.skillDone['write:" + t1idx + "']") === true);
}

// ---- Suite D: drill viết ----
console.log("\n== Suite D: drill viết ==");
{
  const w = loadWindow();
  goPractice(w);
  click(w, '[data-skilldrill="0"]');
  click(w, "#drTheoryGo");
  w.document.querySelector("#drInp").value = "My sentence.";
  click(w, "#drShow");
  check("D1 so với bài mẫu: hiện bài mẫu từ kho", bodyTxt(w).includes(w.eval("__TEST_CONTENT.writingDrills[0].model")));
  click(w, "#drBad");
  check("D2 tự chấm chưa đúng → vào Sổ lỗi sai", hardKeys(w).indexOf("drill:0") >= 0, hardKeys(w).join(","));
}

// ---- Suite E: buổi thi kết thúc đợt ----
console.log("\n== Suite E: buổi thi kết thúc đợt ==");
{
  const w = loadWindow();
  w.eval("authState.vip = true"); // v104: duong AI cham chi mo cho VIP
  goPractice(w);
  click(w, '[data-phaseexam="1"]');
  check("E1 hub buổi thi có 4 kỹ năng riêng", bodyTxt(w).includes("Nghe") && bodyTxt(w).includes("Đọc") && bodyTxt(w).includes("Nói") && bodyTxt(w).includes("Viết") && !!w.document.querySelector("#phSave"));
  check("E2 chưa đủ 4 kỹ năng thì nút Lưu bị khóa", w.document.querySelector("#phSave").disabled === true);
  // Nghe đợt 1 = listeningPlus[0] — dang thi dot 2: mo khoa roi moi chon, du cau + nop.
  click(w, '[data-phskill="listening"]');
  click(w, "#psStart");
  click(w, "#examListenDone");
  const okL = answerExamAllCorrect(w, (ww) => ww.eval("__TEST_CONTENT.listeningPlus[0].questions.filter(q=>q.type!=='TF')"));
  if (okL) { click(w, "#examSubmit"); click(w, "#examContinue"); }
  const lr = w.eval("phaseRun.results.listening");
  check("E3 thi Nghe đợt 1 xong, đủ 5/5 câu chính thức (v304 A3: listeningPlus[0] tren cay that co 5 cau, deu khong phai TF — cau TF cu da duoc thay bang MC tu truoc v303, doi chieu backup_v303_pre_apply; file cu 16/11 moi co 4 cau khong-TF)", okL && lr && lr.c === 5 && lr.n === 5 && appTxt(w).includes("Đã xong — Band"), JSON.stringify(lr));
  // Đọc đợt 1 = reading[itemIdx] — dang thi dot 2: du cau cung luc + nop moi cham.
  click(w, '[data-phskill="reading"]');
  click(w, "#psStart");
  const okR = answerExamAllCorrect(w, (ww) => ww.eval("__TEST_CONTENT.reading[curLesson.itemIdx].questions"));
  if (okR) { click(w, "#examReadSubmit"); click(w, "#examReadContinue"); }
  const rr = w.eval("phaseRun.results.reading");
  check("E4 thi Đọc đợt 1 xong, đúng hết câu của đúng bài (xếp theo band)", okR && rr && rr.c === rr.n && appTxt(w).includes("Đã xong — Band"), JSON.stringify(rr));
  // Nói đợt 1 = speaking[0] — luat moi: chi AI cham, khong tu danh gia.
  // Harness luyen tap khong co MediaRecorder nen nut gop roi vao trang thai mic loi,
  // bam tiep thi sang man AI cham (khong luu duoc khi khach chua dang nhap).
  click(w, '[data-phskill="speaking"]');
  check("E5a thi Noi chi co 1 nut chinh, khong con spRecBtn/spStopBtn", !!w.document.querySelector("#psSpoken") && !w.document.querySelector("#spRecBtn") && !w.document.querySelector("#spStopBtn"));
  click(w, "#psSpoken");
  check("E5b khong co ghi am thi nut thanh Khong ghi am duoc", txt(w, "#psSpoken").includes("Không ghi âm được"));
  click(w, "#psSpoken");
  check("E5c sang man AI cham 4 tieu chi, khong con tu danh gia", !!w.document.querySelector("#spAiBtn") && all(w, '[data-self^="ps:"]').length === 0);
  // De E7 van kiem duoc luu dot du 4 ky nang: ghi truc tiep ket qua Noi (AI) vao phaseRun.
  // Luu Noi day du bang AI that duoc bao phu o test_exam_format Suite C (da dang nhap, async).
  w.eval("phaseRun.results.speaking = {band: 6, ai: true, aiScore: 90};");
  click(w, "#btnBack");
  openPracticeClusters(w); /* SUA 13/12 v300 N4: quay ve tab Luyen tap render lai — mo lai G4 truoc khi bam */
  click(w, '[data-phaseexam="1"]');
  // Viết đợt 1
  click(w, '[data-phskill="writing"]');
  w.document.querySelector("#psW1").value = "Task 1 text.";
  w.document.querySelector("#psW2").value = "Task 2 text.";
  click(w, "#psWritten");
  click(w, "#psSave");
  check("E6a thi Viết chưa có điểm AI thì không lưu được", !w.eval("phaseRun.results.writing"));
  // Harness dong bo khong cho duoc AI bat dong bo: ghi truc tiep ket qua AI (luu AI that
  // duoc bao phu o test_exam_format Suite E, async).
  w.eval("curLesson.aiW = {t1: {parsed: {full: true, overall: 6}}, t2: {parsed: {full: true, overall: 6}}};");
  click(w, "#psSave");
  check("E6 thi Viết đợt 1 xong theo AI", appTxt(w).includes("Đã xong — Band"));
  click(w, "#phSave");
  const rec = w.eval("state.phaseExams[state.phaseExams.length-1]");
  check("E7 lưu kết quả đợt 1: đủ 4 kỹ năng + band", rec && rec.phase === 1 && rec.listening && rec.reading && rec.speaking && rec.writing && typeof rec.listening.band === "number", JSON.stringify(rec));
  check("E8 màn lưu hiện bảng kết quả đợt", appTxt(w).includes("Kết quả đợt 1") && appTxt(w).includes("Band ước lượng, chỉ để tham khảo"));
  // So sánh đợt: seed 2 đợt rồi vào Của tôi
  const w2 = loadWindow(JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, phaseExams: [
    { phase: 1, date: "2026-10-20", listening: { c: 3, n: 5, band: 5.0 }, reading: { c: 3, n: 5, band: 5.0 }, speaking: { band: 5.0, self: true }, writing: { band: 5.0, self: true } },
    { phase: 2, date: "2026-10-25", listening: { c: 4, n: 5, band: 6.0 }, reading: { c: 4, n: 5, band: 6.0 }, speaking: { band: 6.0, self: true }, writing: { band: 5.5, self: true } }
  ], mockTests: [] }));
  w2.eval("go('mine')");
  check("E9 Của tôi hiện so sánh đợt (mũi tên tăng + đợt trước)", bodyTxt(w2).includes("Buổi thi kết thúc đợt — trình độ qua các đợt") && bodyTxt(w2).includes("▲") && bodyTxt(w2).includes("Đợt trước (Đợt 1"));
}

// ---- Suite M: thi thử ----
console.log("\n== Suite M: thi thử ==");
{
  const w = loadWindow();
  w.eval("authState.vip = true"); // v104: duong AI cham chi mo cho VIP
  goPractice(w);
  click(w, '[data-mocktest="4.5"]');
  check("M1 hub thi thử: 40 câu Nghe, 3 bài Đọc, Task 1+2, Part 1-2-3, giờ tham khảo", bodyTxt(w).includes("40 câu") && bodyTxt(w).includes("3 bài") && bodyTxt(w).includes("Task 1") && bodyTxt(w).includes("Part 1") && bodyTxt(w).includes("30 phút") && bodyTxt(w).includes("60 phút") && bodyTxt(w).includes("14 phút"));
  check("M2 thi thử Đọc đủ 40 câu (13 + 13 + 14) như thi thật, không còn giới hạn 15 câu (SUA 17/11 v213: Đọc thi thử 46 -> 40 câu, 3 bài 13+13+14, điểm tra band trực tiếp không quy đổi)", bodyTxt(w).includes("Đọc: 3 bài = 40 câu") && bodyTxt(w).includes("13 + 13 + 14") && !bodyTxt(w).includes("(chưa đủ 40 câu như thi thật)"));
  click(w, "#mkStart");
  const curMockQ = (ww) => {
    const mr = ww.eval("mockRun"); const l = ww.eval("curLesson");
    if (mr.stage === "listen") { const g = mr.listen.groups[mr.listen.gi]; return g ? g.questions[l.qi || 0] : null; }
    if (mr.stage === "read") { const p = mr.read.passages[mr.read.pi]; return p ? p.questions[l.qi || 0] : null; }
    return null;
  };
  // Lái hết Nghe dang thi dot 2 (mo khoa roi moi chon, du cau + nop, tung nhom)
  // roi Doc dang nop-moi-cham (du cau + nop, tung bai).
  let drove = true;
  let giGuard = 0;
  while (w.eval("mockRun.stage") === "listen" && giGuard++ < 12) {
    const g = w.eval("mockRun.listen.groups[mockRun.listen.gi]");
    if (!g) break;
    const done = w.document.querySelector("#examListenDone");
    if (done) done.click();
    if (!answerExamAllCorrect(w, () => g.questions)) { drove = false; break; }
    click(w, "#examSubmit"); click(w, "#examContinue");
  }
  let rdGuard = 0;
  while (w.eval("mockRun.stage") === "read" && rdGuard++ < 10) {
    const p = w.eval("mockRun.read.passages[mockRun.read.pi]");
    if (!p) break;
    if (!answerExamAllCorrect(w, () => p.questions)) { drove = false; break; }
    click(w, "#examReadSubmit"); click(w, "#examReadContinue");
  }
  check("M3 lái hết Nghe + Đọc của thi thử, sang phần Viết", drove && w.eval("mockRun.stage") === "write", "stage=" + w.eval("mockRun.stage"));
  if (w.eval("mockRun.stage") === "write") {
    w.document.querySelector("#mkW1").value = "Task 1 mock.";
    w.document.querySelector("#mkW2").value = "Task 2 mock.";
    click(w, "#mkWritten");
    click(w, "#mkWNext");
    check("M4a thi thử Viết chưa có điểm AI thì không sang Nói", w.eval("mockRun.stage") === "write");
    // Harness dong bo khong cho duoc AI bat dong bo: ghi truc tiep ket qua AI (luu AI that
    // duoc bao phu o test_writing_ai_only Suite thi thu, async).
    w.eval("curLesson.aiW = {t1: {parsed: {full: true, overall: 6}}, t2: {parsed: {full: true, overall: 6}}};");
    click(w, "#mkWNext");
    check("M4 xong Viết thi thử theo AI, sang Nói", w.eval("mockRun.stage") === "speak", "stage=" + w.eval("mockRun.stage"));
    for (let p = 0; p < 3; p++) { let nxt = w.document.querySelector("#mkSpPartNext"); if (!nxt) break; nxt.click(); nxt = w.document.querySelector("#mkSpPartNext"); if (nxt) nxt.click(); }
    check("M4b thi thu Noi: het 3 Part thi sang man AI cham, khong con tu danh gia", !!w.document.querySelector("#spAiBtn") && all(w, '[data-self^="mk:"]').length === 0);
    // Harness dong bo khong cho duoc AI bat dong bo: ghi truc tiep ket qua AI (luu AI that
    // duoc bao phu o test_exam_format2 Suite F, async).
    w.eval("curLesson.speakAi.first = {full:true, criteria:[{name:'A',band:6,note:'x'},{name:'B',band:6,note:'x'},{name:'C',band:6,note:'x'},{name:'D',band:6,note:'x'}], overall:6}; curLesson.speakAi.firstOverall = 6;");
    click(w, "#mkSNext");
    check("M5 bảng điểm thi thử: đủ 4 kỹ năng + Overall + giờ giới hạn (doi wording dot sua dang thi)", w.eval("mockRun.stage") === "sheet" && bodyTxt(w).includes("Overall ước lượng") && bodyTxt(w).includes("giới hạn"));
    click(w, "#mkSave");
    const mk = w.eval("state.mockTests[state.mockTests.length-1]");
    check("M6 lưu mốc thi thử (chặng 4.5, overall là số)", mk && mk.milestone === "4.5" && typeof mk.overall === "number", JSON.stringify(mk));
  }
}

// ---- Suite N: không chép nội dung sách ----
console.log("\n== Suite N: nguồn nội dung ==");
{
  const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("N1 renderer kỹ năng chỉ đọc từ CONTENT (kho tự soạn), không chứa đoạn văn mới", src.includes("CONTENT.reading[l.idx]") && src.includes("CONTENT.listeningPlus[l.idx]") && src.includes("CONTENT.speaking[l.idx]") && src.includes("CONTENT.writing[l.idx]"));
  check("N2 tab Luyện tập ghi rõ nguồn kho tự soạn + không chép sách", src.includes("kho tự soạn của web") && src.includes("Không có bài nào chép từ sách"));
}

// ---- Suite G: cổng giáo trình siết sâu ----
console.log("\n== Suite G: cổng giáo trình ==");
{
  const w = loadWindow();
  goPractice(w);
  const lpOrder = w.eval("[...document.querySelectorAll('[data-skilllistenlong]')].map(b=>+b.dataset.skilllistenlong)");
  const lpBands = lpOrder.map(i => w.eval("__TEST_CONTENT.listeningPlus[" + i + "].band"));
  const lpNums = lpBands.map(b => parseFloat(b.replace("Band ", "").replace("+", "")) || 0);
  /* (v304 S2) Nghe dai chia theo Section, trong Section xep theo band (index.html:11036: "chia theo Section, trong Section xep theo band (lpOrder)") — pin moi: trong tung Section band tang dan, khong doi tang dan toan cuc nua. */
  check("G1 Nghe dài trong tab: trong từng Section xếp theo band tăng dần", w.eval("(function(){var groups={};[...document.querySelectorAll('[data-skilllistenlong]')].forEach(function(b){var d=b.closest('details');var k=d?(d.querySelector('summary')||{}).textContent||'':'';(groups[k]=groups[k]||[]).push(+b.dataset.skilllistenlong);});return Object.keys(groups).every(function(k){var ns=groups[k].map(function(i){return parseFloat(__TEST_CONTENT.listeningPlus[i].band.replace('Band ','').replace('+',''))||0;});return ns.every(function(n,i){return i===0||n>=ns[i-1];});});})()"), lpBands.slice(0, 6).join(","));
  check("G5 tab Viết ghi rõ Thư và email = General Training Task 1", bodyTxt(w).includes("General Training"));
  click(w, '[data-mocktest="4.5"]');
  const mg = w.eval("mockRun.listen.groups"); const mn = w.eval("mockRun.listen.n");
  check("G2 thi thử Nghe đủ 40 câu, không còn câu đúng/sai", mn === 40 && !mg.some(g => g.questions.some(q => q.type === "TF")), "n=" + mn);
  goPractice(w);
  click(w, '[data-phaseexam="1"]');
  click(w, '[data-phskill="listening"]');
  check("G3 buổi thi Nghe đợt 1 ghi 5 câu, không còn câu đúng/sai để bỏ (v304 A3: listeningPlus[0] tren cay that co 5 cau deu khong phai TF — ghi chu 'da bo ... cau dung/sai' chi hien khi co cau TF bi loai, nay khong con)", bodyTxt(w).includes("5 câu") && !bodyTxt(w).includes("đã bỏ 1 câu đúng/sai"));
  const wR = loadWindow(); goPractice(wR);
  click(wR, '[data-phaseexam="1"]'); click(wR, '[data-phskill="reading"]');
  const rBand = wR.eval("__TEST_CONTENT.reading[curLesson.itemIdx].level");
  const wS = loadWindow(); goPractice(wS);
  click(wS, '[data-phaseexam="1"]'); click(wS, '[data-phskill="speaking"]');
  const sPart = wS.eval("__TEST_CONTENT.speaking[curLesson.itemIdx].partNum");
  check("G7 đợt 1: Đọc bài Band 0, Nói Part 1 (tiến trình theo đợt)", rBand === "Band 0" && sPart === 1, "read=" + rBand + " speakPart=" + sPart);
  const crit = w.eval("RB_SPEAK_CRITERIA.length") === 4 && w.eval("RB_WRITE_CRITERIA.length") === 4;
  const anchors = w.eval("rawToBand(15, 40, 'reading')") === 5.0 && w.eval("rawToBand(16, 40, 'listening')") === 5.0
    && w.eval("rawToBand(23, 40, 'listening')") === 6.0 && w.eval("rawToBand(30, 40, 'reading')") === 7.0;
  const labels = w.eval("RB_READ_TYPE_VN.SC") === "Hoàn thành bản tóm tắt" && w.eval("RB_READ_TYPE_VN.TCOMP") === "Hoàn thành câu/bảng";
  check("G4+G6 4 tiêu chí Nói/Viết + neo band Mindset + nhãn dạng bài Đọc đúng chuẩn", crit && anchors && labels);
}

console.log("\n== TỔNG: " + (total - fails) + " PASS / " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);
