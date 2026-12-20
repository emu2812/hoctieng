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
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  w.__supabaseReady = Promise.resolve(null);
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
  check("A1 đếm kho mới (SUA 31/10 dot expand15: doc 161/808, nghe dai 74/360, noi tab 117, drills 86; SUA 31/10 dot expand16: viet 104 = 94 + 10 bai Viet Band 0; SUA 31/10 dot expand18: nghe don 256, nghe dai 130/640, noi tab 138, viet 146; SUA 31/10 dot expand19: doc 169/848, noi tab 143; SUA 02/11 dot 14: noi tab 147)", c.readingItems === 169 && c.readingQs === 848 && c.listenSingles === 256 && c.listenLongItems === 130 && c.listenLongQs === 640 && c.speakTotal === 147 && c.roleplay === 82 && c.writeTotal === 146 && c.writeDrills === 86, JSON.stringify(c));
  /* PHA 3: tong moi — noi P1 55, vocab 131, ngu phap 94, typing 131; kho cu giu
     nguyen da chung minh bang cau truc (content.js md5 khong doi; content-new.js
     pha 3 chi append sau prefix truoc pha 3, cmp prefix khop). */
  /* ROADMAP (28/10/2026): ngu phap 94 -> 99 (4 ho tu + 1 rut gon). */
  /* SUA 29/10 (spec 4): vocab 131 -> 143 (12 bo moi); noi/typing giu nguyen. */
  check("A2 M8: tổng kho (SUA 31/10 dot expand15: vocab 303 giữ nguyên, ngữ pháp 111; nói P1 53, typing 131 giữ nguyên; SUA 31/10 dot expand18: noi P1 53 -> 69; SUA 31/10 dot expand19: noi P1 69 -> 71; SUA 02/11 dot 14: vocab 303 -> 323)", c.speakP1 === 71 && w.eval("__TEST_CONTENT.vocab.length") === 323 && w.eval("__TEST_CONTENT.grammar.length") === 111 && w.eval("__TEST_CONTENT.typing.length") === 131, JSON.stringify(c));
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
  check("A4 tổng bước chặng 2-13 = 1518 (SUA 31/10 dot expand15: 1359 + 18 bai Doc; SUA 31/10 dot expand18: +112 buoc moi LP/W/S/LS ngoai Band 0; SUA 31/10 dot expand19: +5 buoc Noi 7,5+; SUA 02/11 dot 14: +24 buoc Band 5,0)", tot === 1518, "got " + tot);
  check("A5 chương 1 giữ cấu trúc đặc biệt 8 bước (7 học + test, SUA 01/11 dot V7: +nghe+doc)", w.eval("RB_CH1_STEPS.length") === 8);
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
  check("B3 màn cổng đóng ghi rõ cần 80% (chuẩn nội bộ)", appTxt(w).includes("chưa mở") || appTxt(w).includes("80%"), appTxt(w).slice(0, 200));
  // Mở cổng: đánh dấu xong 80% bước chương 2,0 rồi vào kiểm tra thật.
  const w2 = loadWindow();
  w2.eval("(function(){ var steps = rbChSteps('Band 2,0'); var need = Math.ceil(steps.length*0.8); for (var i=0;i<need;i++){ var dk = steps[i].doneKey; if (dk.indexOf('vocabPos:')===0){ var vi = +dk.split(':')[1]; if(!state.pos) state.pos={}; state.pos['vocab:'+vi] = (__TEST_CONTENT.vocab[vi]||{cards:[]}).cards.length; } else { if(!state.skillDone) state.skillDone={}; state.skillDone[dk]=true; } } })()");
  check("B4 cổng mở khi đủ 80% bước", w2.eval("chapterTestOpen('Band 2,0')") === true);
  w2.eval("go('roadmap')");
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
  check("C17 thẻ từ: có thanh tiến trình 5 kiểu + chỉ hiện pha đang làm (SUA 02/11 D16: bo day pha tinh, khong hien ca '1. Lý thuyết' + '2. Thực hành' cung luc; thanh .bar nam truoc .vocab-card, khong phai trong no; v107: buoc 1 la Nghe + cau that, khong con Lat the)", !!w.document.querySelector(".bar[title='Tiến trình 5 kiểu học của thẻ này']") && appTxt(w).includes("Kiểu 1/5") && appTxt(w).includes("Nghe + câu thật") && !(appTxt(w).includes("1. Lý thuyết") && appTxt(w).includes("2. Thực hành")));
  const btns = btnTexts(w);
  check("C18 không đưa trở lại nút 'Tôi không biết' hay nút 'Gương' riêng ở thẻ từ", !btns.includes("Tôi không biết") && !btns.includes("Gương"), btns.join(" | ").slice(0, 300));
}

// ---- Suite D: game lay nguon theo chang dang hoc (v58: chi flipmatch + wordfall) ----
{
  const w = loadWindow();
  check("D1 chưa có vị trí: chặng hiện tại = chương đầu chưa xong (2,0), game vẫn chơi được", w.eval("gameCurrentBand()") === "Band 2,0" && (() => { openLesson(w, { type: "game", gameId: "flipmatch" }); return !!w.document.querySelector("#gwSetSel"); })());
  check("D1b học xong hết mọi bước: gameCurrentBand() = null, game vẫn đủ nguồn (6 cặp / 10 từ)", w.eval("(function(){ ['Band 2,0','Band 2,5','Band 3,0','Band 3,5','Band 4,0','Band 4,5','Band 5,0','Band 5,5','Band 6,0','Band 6,5','Band 7,0','Band 7,5+'].forEach(function(b){ rbChSteps(b).forEach(function(st){ var dk = st.doneKey; if (dk.indexOf('vocabPos:')===0){ var vi = +dk.split(':')[1]; if(!state.pos) state.pos={}; state.pos['vocab:'+vi] = (__TEST_CONTENT.vocab[vi]||{cards:[]}).cards.length; } else { if(!state.skillDone) state.skillDone={}; state.skillDone[dk]=true; } }); }); return gameCurrentBand(); })()") === null && w.eval("(function(){ var l = {gameTrack:'en'}; return fmBuildWords(l, 6).length === 6 && wfBuildWords(l).length === 10; })()") === true);
  w.eval("state.entryPlaced = {band:'Band 5,0'}");
  check("D2 đã xếp chặng 5,0: gameCurrentBand() = Band 5,0", w.eval("gameCurrentBand()") === "Band 5,0");
  openLesson(w, { type: "game", gameId: "flipmatch" });
  click(w, "#fmStart");
  check("D3 lật thẻ lấy đúng bộ từ chặng 5,0", w.eval("(function(){ var ps = curLesson.fmPairs || []; var sets = __TEST_CONTENT.vocab.filter(function(s){ return s.band === 'Band 5,0'; }); return ps.length === 6 && ps.every(function(p){ return sets.some(function(s){ return s.cards.some(function(c){ return c.w === p.w; }); }); }); })()") === true);
  openLesson(w, { type: "game", gameId: "wordfall" });
  click(w, "#wfStart");
  check("D4 săn từ rơi lấy đúng nguồn đang học chặng 5,0", w.eval("(function(){ var ws = curLesson.wfWords || []; var sets = __TEST_CONTENT.vocab.filter(function(s){ return s.band === 'Band 5,0'; }); return ws.length === 10 && ws.every(function(x){ return sets.some(function(s){ return s.cards.some(function(c){ return c.w === x.w; }); }); }); })()") === true);
  openLesson(w, { type: "game", gameId: "flipmatch" });
  click(w, "#fmStart");
  let guard = 0;
  while (!appTxt(w).includes("Thắng cấp") && guard < 20) {
    const cs = w.eval("curLesson.fmCards");
    if (!cs) break;
    let fwi = -1, fvi = -1, pi = -1;
    for (let i = 0; i < cs.length; i++) if (!w.eval("curLesson.fmPairDone[" + cs[i].pi + "]") && cs[i].kind === "w") { fwi = i; pi = cs[i].pi; break; }
    if (fwi < 0) break;
    for (let i = 0; i < cs.length; i++) if (cs[i].pi === pi && cs[i].kind === "vi") fvi = i;
    click(w, '[data-fm="' + fwi + '"]');
    click(w, '[data-fm="' + fvi + '"]');
    guard++;
  }
  click(w, "#fmNext");
  check("D5 lật thẻ thắng cấp 1 lên cấp 2 có 8 cặp (độ khó tăng dần)", w.eval("curLesson.fmLevel") === 2 && w.eval("curLesson.fmPairs.length") === 8 && appTxt(w).includes("Cấp 2"));
}

console.log("\nTỔNG: " + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 2 : 0);
