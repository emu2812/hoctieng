// Test đợt nội dung chuẩn 26/10/2026: lấp đủ 10 loại bước × 13 chương,
// kiểm tra cuối chương chặng 2-13, mẫu lý thuyết trước - thực hành sau,
// game lấy nguồn theo chặng đang học. Harness theo mẫu test_top10_audit.js.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }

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
  /* SUA 07/12 v286: doi loader — nap content.js/config.js tu cay nhap (DIR)
     thay cho cay cu ~/workspace/english-web-standalone/ (EN 8.539, cu tu 16/11,
     khong co thay doi buoc 3/4b); theo Q1 coordinator + mau T1 §3.9 (test_v202). */
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
  /* (v304 S1) onboarding moi 1 man #onbOneCard; dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function openLesson(w, lesson) { w.eval("openLesson(" + JSON.stringify(lesson) + ")"); }
function btnTexts(w) { return [...w.document.querySelectorAll("button")].map(b => (b.textContent || "").trim()); }

/* P0-8: them loai buoc Phat am giua Nghe dai va Noi.
   ROADMAP-N7 (28/10/2026): them loai buoc "Ôn xen kẽ" -> 12 loai. */
const TYPES11 = ["Từ vựng", "Ngữ pháp", "Đọc", "Nghe ngắn", "Nghe dài", "Phát âm", "Nói", "Nhập vai", "Viết", "Luyện viết", "Gõ câu", "Ôn xen kẽ"];
const BANDS12 = ["Band 2,0", "Band 2,5", "Band 3,0", "Band 3,5", "Band 4,0", "Band 4,5", "Band 5,0", "Band 5,5", "Band 6,0", "Band 6,5", "Band 7,0", "Band 7,5+"];

// ---- Suite A: bao phủ 13 chương x 10 loại ----
{
  const w = loadWindow();
  const c = w.eval("skillCounts()");
  /* PHA 3 (27/10/2026): kho moi — doc 120 bai/603 cau, nghe dai 63 bai/315 cau,
     noi 121, nhap vai 75, viet 94, luyen viet 66 (probe test_phase3_counts). */
  /* ROADMAP (28/10/2026): +3 bai doc suy luan (15 cau) +8 bai nghe nhanh +7 bai mediation. */
  check("A1 đếm kho mới (SUA 19/12 v308 Đợt A: Doc 194/974->204/1024, Nghe don 256->266, Nghe dai 164/810->174/860, Noi 156->166, Viet 159->169; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), Doc 191/962->194/974; SUA 05/12 v284: Doc 186/916->191/962, Nghe dai 156/770->164/810, Noi 151->156, nhap vai 86->91, drills 86->94; SUA 05/12 v282: nghe dai 146/720->156/770 do +10 bo Nghe dai §6.8; SUA 28/11 v266: doc 186/916, nghe dai 146/720, viet 158 (SUA 04/12 v279: viet 154->158 do +4 thu Task 1 GT; SUA 07/12 v286: viet 158->159 do loader ve cay nhap (do lai runtime)); SUA 28/11 v265: nghe dai 130/640 -> 136/670 (+6 bo labelling); SUA 31/10 dot expand15: doc 161/808, nghe dai 74/360, noi tab 117, drills 86; SUA 31/10 dot expand16: viet 104 = 94 + 10 bai Viet Band 0; SUA 31/10 dot expand18: nghe don 256, nghe dai 130/640, noi tab 138, viet 146; SUA 31/10 dot expand19: doc 169/848, noi tab 143; SUA 02/11 dot 14: noi tab 147); SUA 06/12 v285: Doc 191/962, Noi tab 156, Nhap vai 91 (van hoa v285-012)", c.readingItems === 204 && c.readingQs === 1024 && c.listenSingles === 266 && c.listenLongItems === 174 && c.listenLongQs === 860 && c.speakTotal === 166 && c.roleplay === 91 && c.writeTotal === 169 && c.writeDrills === 94, JSON.stringify(c));
  /* PHA 3: tong moi — noi P1 55, vocab 131, ngu phap 94, typing 131; kho cu giu
     nguyen da chung minh bang cau truc (content.js md5 khong doi; content-new.js
     pha 3 chi append sau prefix truoc pha 3, cmp prefix khop). */
  /* ROADMAP (28/10/2026): ngu phap 94 -> 99 (4 ho tu + 1 rut gon). */
  /* SUA 29/10 (spec 4): vocab 131 -> 143 (12 bo moi); noi/typing giu nguyen. */
  check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; A2 M8: tổng kho (SUA 19/12 v308 Đợt A: vocab 423 -> 574 bo do bo sung tu loi CEFR-J, Noi P1 75 -> 78; SUA 31/10 dot expand15: vocab 303 giữ nguyên, ngữ pháp 134; nói P1 53, typing 131 giữ nguyên; SUA 31/10 dot expand18: noi P1 53 -> 69; SUA 31/10 dot expand19: noi P1 69 -> 71; SUA 02/11 dot 14: vocab 303 -> 323; SUA 15/11 v193: grammar 111 -> 134; SUA 17/11 v213: vocab 323 -> 329 do +6 bo Band 0, grammar 148 -> 149 do +1 muc ke chuyen thi qua khu; SUA 20/11 v225: vocab 329 -> 377, grammar 149 -> 161; SUA 03/12 v276: vocab 377 -> 421, +44 bo EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: Noi P1 tab 73->75 do +2 bai Noi van hoa v285-012 (P1)", c.speakP1 === 78 && w.eval("__TEST_CONTENT.vocab.length") === 575 && w.eval("__TEST_CONTENT.grammar.length") === 161 /* SUA 15/12 v303 L-08: 422->423 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422 (tong bo tang 1) */ /* SUA 20/11 v225: vocab 329 -> 377 (+48 bo EN C2 moi); grammar 149 -> 161 (+12 muc EN C2 moi); SUA v213: vocab 323 -> 329; grammar 148 -> 149; SUA 03/12 v276: vocab 377 -> 421 (+44 bo EN C2 moi) */ && w.eval("__TEST_CONTENT.typing.length") === 131, JSON.stringify(c));
  let allFull = true, tot = 0;
  BANDS12.forEach(b => {
    const steps = w.eval("rbChSteps(" + JSON.stringify(b) + ")");
    tot += steps.length;
    const have = new Set(steps.map(s => s.type));
    /* P0: 11 loai; rieng 5,5 duoc thieu Luyen viet vi drills 5,5 doi ve 5,0 (P0-7)
       — ton dong giai doan 2, khong giau. */
    const miss = TYPES11.filter(t => !have.has(t));
    if (miss.length > 0 && !(b === "Band 5,5" && miss.length === 1 && miss[0] === "Luyện viết")) allFull = false;
    const rbMiss = w.eval("rbChMissing(" + JSON.stringify(b) + ")");
    if (rbMiss.length > 0 && !(b === "Band 5,5" && rbMiss.length === 1 && rbMiss[0] === "Luyện viết")) allFull = false;
  });
  check("A3 mọi chương 2-13 đủ loại bước (12/12; rieng 5,5 thieu Luyen viet theo P0-7, cho giai doan 2)", allFull, "total=" + tot);
  /* ROADMAP (28/10/2026): 1134 -> 1139 (-30 Go cau band cao +23 bai moi +12 on xen ke).
     SUA 28/10 (dot trung T-V5): 1139 -> 1127 (bo 12 buoc Noi la speaking Roleplay). */
  /* SUA 29/10 (spec 4): tong buoc 1127 -> 1139 (+12 bo moi). */
  check("A4 tổng bước chặng 2-13 = 1805 (SUA 19/12 v308: 1652 -> 1803 do Đợt A: Band 2,0 95->111, 3,0 118->143, 4,0 102->150, 5,5 159->221; SUA 15/12 v303 L-09/L-10: 1651->1652 do +1 buoc on xen ke (reviewMid) o Band 7,0 (rbChSteps Band 7,0: 279->280); SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 1648->1651; SUA 05/12 v284: 1624->1635 do +11 buoc; SUA 05/12 v282: 1614->1624 do +10 bo Nghe dai §6.8; SUA 04/12 v281: 1613->1614 do +1 bo so dem v280; SUA 04/12 v279: 1609->1613 do +4 thu Task 1 GT; SUA 29/11 v267 (TRIAGE-A): S7 doi gram2 'Toi ten la...' tu ch1 xuong Band 2,0: 1606->1607; SUA 28/11 v266: +29 buoc (8 LP + 8 Viet + 13 Doc); SUA 28/11 v265: +6 buoc labelling; SUA 31/10 dot expand15: 1359 + 18 bai Doc; SUA 31/10 dot expand18: +112 buoc moi LP/W/S/LS ngoai Band 0; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0; SUA 15/11 v193: +23 tram ngu phap EN; SUA 16/11 v203: +14 muc EN trang trong/than mat; SUA 17/11 v213: +1 buoc muc EN ke chuyen thi qua khu); SUA 06/12 v285: +12 buoc van hoa v285-012; SUA 07/12 v286: 1647->1648 do loader ve cay nhap (do lai runtime)", tot === 1805, "got " + tot);
  check("A5 chương 1 giữ cấu trúc đặc biệt 7 bước (7 học; buoc test DA BO — kiem tra cuoi chuong nay o nut [data-chtest], SUA 15/12 v303)", w.eval("RB_CH1_STEPS.length") === 7);
  /* ROADMAP-N8 (28/10/2026): RB_READ_FORM_GUIDE 11 -> 12 (them INF). */
  check("A6 map lý thuyết đủ dạng", w.eval("Object.keys(RB_READ_FORM_GUIDE).length") === 12 && w.eval("Object.keys(RB_LISTEN_TYPE_GUIDE).length") === 5 && w.eval("Object.keys(RB_WRITE_STRUCT).length") === 11 && w.eval("RB_GRAMMAR_MISTAKES.length") === 64 && w.eval("RB_NEW_GRAMMAR_MISTAKES.length") === 3);
  /* P0-2: tram ngu phap 0 giu nguyen chi so, chi them hau to "on + nang cao" vao ten. */
  check("A7 chỉ số cũ nguyên vẹn (P0-2: tram 0 them hau to, chi so giu nguyen)", w.eval("__TEST_CONTENT.vocab[69].topic") === "Bảng chữ cái và phát âm" && w.eval("__TEST_CONTENT.grammar[0].name").indexOf("Hiện tại đơn và hiện tại tiếp diễn — ôn + nâng cao:") === 0);
  check("A8 mọi câu DLC đều có trường answer (sửa lỗi kho cũ)", w.eval("__TEST_CONTENT.reading.every(r => r.questions.every(q => q.type !== 'DLC' || (typeof q.answer === 'string' && q.answer)))") === true);
}

// ---- Suite B: kiểm tra cuối chương ----
{
  const w = loadWindow();
  let ok = true, det = "";
  BANDS12.forEach(b => {
    const p = w.eval("chapterTestQuestions(" + JSON.stringify(b) + ")");
    const total = p.reduce((a, x) => a + x.qs.length, 0);
    /* SUA 31/10 dot expand14: lat cat kiem tra cuoi chuong 8+6+6=20 -> 10+10+10=30 cau
       theo tieu chi du (kiem tra cuoi chang >= 30 cau); Band 0 van 15 cau do thieu ngan hang. */
    const expect = 30;
    if (p.length !== 3 || total !== expect) { ok = false; det += b + ":" + p.length + " phần/" + total + " câu; "; }
  });
  check("B1 kiểm tra cuối chương đủ 3 phần, 30 câu cả 12 chương (SUA 31/10 dot expand14: 20 -> 30 theo tieu chi du >= 30 cau)", ok, det);
  check("B2 cổng đóng khi chưa học gì", w.eval("chapterTestOpen('Band 2,0')") === false);
  openLesson(w, { type: "chapterTest", band: "Band 2,0" });
  check("B3 (SUA v274: cổng 80% chỉ còn là gợi ý) mở bài khi chưa đủ 80%: vào được bài + banner nhắc nhẹ ghi Hiện xong 0/108, Cần 87; SUA 19/12 v308: 0/92 Can 74 -> 0/108 Can 87 do Đợt A: Band 2,0 95/92 -> 111/108 buoc/cong; SUA 04/12 v281: 0/91->0/92, Cần 73->74 do +1 bo so dem v280", appTxt(w).includes("Hiện xong: 0/108") && appTxt(w).includes("Cần: 87") && appTxt(w).includes("Câu 1/"), appTxt(w).slice(0, 300));
  // Mở cổng: đánh dấu xong 80% bước chương 2,0 rồi vào kiểm tra thật.
  const w2 = loadWindow();
  w2.eval("(function(){ var steps = rbChSteps('Band 2,0'); var need = Math.ceil(steps.length*0.8); for (var i=0;i<need;i++){ var dk = steps[i].doneKey; if (dk.indexOf('vocabPos:')===0){ var vi = +dk.split(':')[1]; if(!state.pos) state.pos={}; state.pos['vocab:'+vi] = (__TEST_CONTENT.vocab[vi]||{cards:[]}).cards.length; } else { if(!state.skillDone) state.skillDone={}; state.skillDone[dk]=true; } } })()");
  check("B4 cổng mở khi đủ 80% bước", w2.eval("chapterTestOpen('Band 2,0')") === true);
  w2.eval("go('roadmap')");
  /* (v304 S1) ban do nap luoi: mo than chuong Band 2,0 truoc khi tim nut kiem tra cuoi chuong. */
  { var chSec = w2.document.querySelector('#app [data-chapter="Band 2,0"]'); if (chSec) chSec.click(); }
  const ctBtn = w2.document.querySelector('[data-chtest="Band 2,0"]');
  check("B5 thẻ chương hiện nút kiểm tra cuối chương khi đã mở", !!ctBtn, "btn=" + (ctBtn && ctBtn.textContent));
  if (ctBtn) ctBtn.click();
  check("B6 bấm nút kiểm tra mở đúng bài thi (có khung câu hỏi)", !!w2.document.querySelector("#quizBox"), appTxt(w2).slice(0, 150));
  check("B7 bài thi KHÔNG chèn lý thuyết (không có nút Vào luyện tập)", !btnTexts(w2).includes("Vào luyện tập"));
}

// ---- Suite C: mẫu lý thuyết trước - thực hành sau ----
{
  const w = loadWindow();
  // Ngữ pháp cũ
  openLesson(w, { type: "skillGramOld", idx: 0 });
  check("C1 trạm cũ: màn lý thuyết có chỉ báo pha mới Ví dụ → Quy tắc → Thực hành + lỗi hay gặp + slot video + nút Vào luyện tập (SUA 02/11 D14)", appTxt(w).includes("Ví dụ") && appTxt(w).includes("Quy tắc") && appTxt(w).includes("Thực hành") && !appTxt(w).includes("1. Lý thuyết") && appTxt(w).includes("Lỗi hay gặp") && appTxt(w).includes("Video lý thuyết") && !!w.document.querySelector("#gramOldStart") && w.document.querySelector("#gramOldStart").textContent.includes("Vào luyện tập"), appTxt(w).slice(0, 200));
  click(w, "#gramOldStart");
  check("C2 trạm cũ: bấm Vào luyện tập sang màn thực hành (khung câu hỏi + pha Thực hành theo thanh pha mới) (SUA 02/11 D14)", !!w.document.querySelector("#quizBox") && appTxt(w).includes("Ví dụ") && appTxt(w).includes("Quy tắc") && appTxt(w).includes("Thực hành") && !appTxt(w).includes("2. Thực hành"));
  // Ngữ pháp mới Band 0
  openLesson(w, { type: "grammar", gIdx: 0 });
  check("C3 trạm mới: màn lý thuyết có lỗi hay gặp + slot video + nút Vào luyện tập", appTxt(w).includes("Lỗi hay gặp") && appTxt(w).includes("Video lý thuyết") && !!w.document.querySelector("#gramStart") && w.document.querySelector("#gramStart").textContent.includes("Vào luyện tập"));
  click(w, "#gramStart");
  check("C4 trạm mới: bấm Vào luyện tập sang thực hành", !!w.document.querySelector("#quizBox"));
  // Đọc mới (idx 61 = bài TFNG Band 2.0 đầu tiên)
  openLesson(w, { type: "skillRead", idx: 61 });
  check("C5 bài Đọc mới: màn lý thuyết có hướng dẫn dạng bài + nút Vào luyện tập", appTxt(w).includes("True / False / Not Given") && !!w.document.querySelector("#readTheoryGo"), appTxt(w).slice(0, 200));
  click(w, "#readTheoryGo");
  check("C6 bài Đọc: sang màn thực hành pha 2, có nút Làm bài", appTxt(w).includes("2. Thực hành") && !!w.document.querySelector("#readStart"));
  // Nghe ngắn mới (idx 205 = câu Section 4 Band 6.5 đầu tiên)
  openLesson(w, { type: "skillListen", idx: 205 });
  check("C7 nghe ngắn mới: màn lý thuyết + nút Vào luyện tập", appTxt(w).includes("1. Lý thuyết") && !!w.document.querySelector("#lisTheoryGo"));
  click(w, "#lisTheoryGo");
  check("C8 nghe ngắn: sang màn nghe pha 2", appTxt(w).includes("2. Thực hành") && !!w.document.querySelector("#lisPlay"));
  // Nghe dài mới (idx 14 = bài Section 1 Band 2.0 đầu tiên)
  openLesson(w, { type: "skillListenLong", idx: 14 });
  check("C9 nghe dài mới: màn lý thuyết + nút Vào luyện tập", appTxt(w).includes("1. Lý thuyết") && !!w.document.querySelector("#lpTheoryGo"));
  click(w, "#lpTheoryGo");
  check("C10 nghe dài: sang màn nghe pha 2", appTxt(w).includes("2. Thực hành") && !!w.document.querySelector("#lpPlay"));
  // Nói mới (idx 71 = Part 2 Band 4.5 đầu tiên)
  openLesson(w, { type: "skillSpeak", idx: 71 });
  check("C11 bài Nói mới: lý thuyết có khung trả lời + 4 tiêu chí chấm nói", appTxt(w).includes("Khung trả lời") && appTxt(w).includes("4 tiêu chí chấm nói") && !!w.document.querySelector("#spTheoryGo"));
  // Nhập vai mới (idx 20 = kịch bản Band 2.0 đầu tiên)
  openLesson(w, { type: "skillRoleplay", idx: 20 });
  check("C12 nhập vai mới: lý thuyết có bối cảnh + cụm câu + nút Vào luyện tập", appTxt(w).includes("Bối cảnh") && appTxt(w).includes("Cụm câu dùng trong tình huống này") && !!w.document.querySelector("#rpTheoryGo"));
  // Viết mới (idx 40 = đoạn văn Band 2.0 đầu tiên)
  openLesson(w, { type: "skillWrite", idx: 40 });
  check("C13 bài Viết mới: lý thuyết có cấu trúc dạng bài + 4 tiêu chí chấm viết", appTxt(w).includes("Cấu trúc dạng bài này") && appTxt(w).includes("4 tiêu chí chấm viết") && !!w.document.querySelector("#wrTheoryGo"));
  // Luyện viết mới (idx 24 = bài combine Band 2.0 đầu tiên)
  openLesson(w, { type: "skillDrill", idx: 24 });
  check("C14 luyện viết mới: lý thuyết có kỹ thuật + nút Vào luyện tập, chưa lộ bài mẫu", appTxt(w).includes("Kỹ thuật") && !!w.document.querySelector("#drTheoryGo"));
  // Gõ câu: đợt sửa 7 điểm Duolingo — mở chỉ có mode thì vào thẳng bài (lý thuyết bộ kế tiếp), không qua picker.
  openLesson(w, { type: "skillTyping", mode: "nentang" });
  check("C15 gõ câu: vào thẳng bài, không qua picker", w.eval("curLesson.type") === "skillTyping" && !!w.document.querySelector("#tpTheoryGo") && !w.document.querySelector("[data-tset]"));
  check("C16 gõ câu: màn lý thuyết có mẫu câu của bộ + nút Vào luyện tập", appTxt(w).includes("Mẫu câu của bộ này") && !!w.document.querySelector("#tpTheoryGo"), appTxt(w).slice(0, 200));
  // Từ vựng: thẻ chính là lý thuyết
  openLesson(w, { type: "vocab", setIdx: 0 });
  check("C17 (v120) thẻ từ: KHÔNG còn thanh tiến trình 5 kiểu (tien do chi o thanh tren .vk-progress 1/20 + bo dem 'Thẻ 1/20 · Bước 1/5' (v170 N4)) + chỉ hiện pha đang làm + KHONG con nhan 'Kieu 1/5' (SUA 02/11 D16: bo day pha tinh, khong hien ca '1. Lý thuyết' + '2. Thực hành' cung luc; v107: buoc 1 la Nghe + cau that, khong con Lat the)", !w.document.querySelector(".bar[title='Tiến trình 5 kiểu học của thẻ này']") && !appTxt(w).includes("Kiểu 1/5") && appTxt(w).includes("Thẻ 1/20 · Bước 1/5") && !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5" && !(appTxt(w).includes("1. Lý thuyết") && appTxt(w).includes("2. Thực hành")));
  const btns = btnTexts(w);
  check("C18 không đưa trở lại nút 'Tôi không biết' hay nút 'Gương' riêng ở thẻ từ", !btns.includes("Tôi không biết") && !btns.includes("Gương"), btns.join(" | ").slice(0, 300));
}

// ---- Suite D: game lay nguon theo kho that cua track dang hoc (v265: flipmatch/wordfall v58 + gameCurrentBand/fmBuildWords/wfBuildWords DA GO khoi web — game hien tai la Rong Lua, lay tu theo chu de vung tu CONTENT.vocab (v91/v98); SUA 28/11 v265: viet lai Suite D theo G71RongLua.logic, nap g71_common.js + g71_rong_lua.js rieng cho Suite D, khong doi loader chung) ----
{
  const w = loadWindow();
  w.eval("window.CONTENT = __TEST_CONTENT;"); /* jsdom: const CONTENT khong xuyen qua cac lan eval — bac cau de G71 thay kho (o trinh duyet that khong can) */
  w.eval(fs.readFileSync(path.join(DIR, "g71_common.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "g71_rong_lua.js"), "utf8"));
  check("D1 Rong Lua mo duoc: du 5 vung + logic san", w.eval("window.G71RongLua && G71RongLua.logic.regions.length") === 5 && w.eval("G71RongLua.logic.battleSize(1,1)") === 4);
  check("D2 vung 1 lay tu that theo chu de thien nhien (460 tu, 0 tu la)", w.eval("(function(){var pool=G71RongLua.logic.regionPool(1);var idx={};__TEST_CONTENT.vocab.forEach(function(s){(s.cards||[]).forEach(function(c){idx[c.w+'||'+c.vi]=1;});});return pool.length>0 && pool.every(function(p){return idx[p.w+'||'+p.vi];});})()") === true);
  check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; D3 vung 5 tong hop = toan kho track EN (SUA 23/12 v315 G3-B2: 13783->13785 do +2 the EN: recess set 53 idx 5 + speciality set 563 idx 7 (do that runtime G71.pool()=13800; G3-B1 kiem chung); SUA 19/12 v308: 8552 -> 13783 do Đợt A bo sung 5.231 tu loi CEFR-J, vocab 423 -> 574 bo; SUA 15/12 v303 L-08: 8532->8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422 (20 the, ca 2 bo deu vao vung 5); SUA 07/12 v286: 8592->8532 do dedup 4b + doi loader ve cay nhap theo Q1 coordinator, QĐ-0612-24 §6 EN 8.532; SUA 05/12 v284: 8592 tu do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 03/12 v276: 8579 tu; SUA 28/11 v266 E11: 7656 tu; SUA 28/11 v265: 7562 tu); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", w.eval("G71RongLua.logic.regionPool(5).length") === w.eval("G71.pool().length") && w.eval("G71.pool().length") === 13821);
  check("D4 pickRegionWords(vung 1, 6): du 6 tu khac nhau, go duoc, khong tu 1 chu cai", w.eval("(function(){var ws=G71RongLua.logic.pickRegionWords(1,6,{});return ws.length===6 && new Set(ws.map(function(x){return x.w;})).size===6 && ws.every(function(x){return G71.isTypeable(x) && !/^[A-Za-z]$/.test(x.w);});})()") === true);
  check("D5 vung 3 (cong viec/hoc tap) loc khac vung 1 (842/849 tu vung 3 khong o vung 1)", w.eval("(function(){var p1=G71RongLua.logic.regionPool(1),p3=G71RongLua.logic.regionPool(3);var s1={};p1.forEach(function(x){s1[x.w]=1;});var diff=p3.filter(function(x){return !s1[x.w];}).length;return p1.length>0 && p3.length>0 && diff>0 && diff<p3.length;})()") === true);
}

console.log("\nTỔNG: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 2 : 0);
