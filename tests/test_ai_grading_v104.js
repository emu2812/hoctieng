// Test Chặng 7 v104 — AI chấm sâu Nói/Viết chỉ mở cho VIP (06/11/2026):
// - VIP được AI chấm 4 tiêu chí + band + TỐT/SỬA/KHUYẾN NGHỊ ở MỌI đường:
//   bài Nói, bài Viết, thi thử Nói/Viết, nhiệm vụ giao tiếp thật (milestone).
// - Tài khoản thường/khách thấy rõ "AI chấm chỉ dành cho VIP" + bảng tự đối
//   chiếu, KHÔNG có nút AI, KHÔNG có band máy.
// - AI lỗi → báo lỗi rõ, không tự chấm thay; thi thử lỗi AI → không lưu mốc.
// Ghi chú: gọi AI thật bị stub bằng fetch giả (không có phiên VIP thật);
// kiểm chứng AI thật trên phiên VIP live nằm ngoài phạm vi, chờ Bùi thử.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ai_grading_v104.js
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
const wait = (ms) => new Promise(r => setTimeout(r, ms));
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
const AIW = "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band 6 | Đủ ý chính.\nTIÊU CHÍ: Mạch lạc và liên kết | Band 6 | Nối ý ổn.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nBAND CHUNG: 6\nTỐT: The chart shows an increase — Câu mở rõ ý.\nSỬA: My grammar is bads — Sai dạng của tính từ — Sửa thành: My grammar is bad.\nKHUYẾN NGHỊ: The chart shows an increase — Nên dùng từ đắt hơn — Viết lại: The chart shows a clear increase.";
function loadWindow(opts) {
  opts = opts || {};
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechRecognition = class { start() {} stop() {} }; w.webkitSpeechRecognition = w.SpeechRecognition;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = (url) => {
    const u = String(url || "");
    if (u.includes("ai-tutor")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: w.__stubAiReply || AIW }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  /* SUA 19/12 v308: man chao moi tu v304 — khong con #landGuest/#landEn o luong chinh
     (test nay crash tu v304 vi loadWindow chi bam 2 nut cu, app dung o man chao nen
     go('practice') khong render, curLesson=null -> crash 'qi' o answerSpeakQuiz;
     da kiem chung crash y het tren file live v307). Vao thang bang state
     (trackChosen + onboardingDone), nhu test_dan_xen_20261101.js. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState();"); } catch (e) {}
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  if (opts.vip) w.eval("authState.vip = true");
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return w;
}
function goPractice(w) {
  w.eval("go('practice')");
  /* SUA 19/12 v308: Luyen tap nap luoi — mo 2 details chua nut can dung (ky nang
     "Luyện nghe-nói-đọc-viết" + "Thi"), keo toggle dong bo vi jsdom giao toggle
     bat dong bo (neu khong mo, [data-skillspeak]/[data-mocktest] khong co trong DOM). */
  ["Luyện nghe-nói-đọc-viết", "Thi"].forEach(function (t) {
    const det = [...w.document.querySelectorAll("#app details")].find(d => { const s = d.querySelector("summary"); return s && s.textContent.includes(t); });
    if (det) { const sum = det.querySelector("summary"); sum.click(); if (det.open) det.dispatchEvent(new w.Event("toggle")); }
  });
}
/* Trả lời hết quiz của bài Nói: bấm đáp án đúng rồi bấm Tiếp tục. */
function answerSpeakQuiz(w) {
  for (let guard = 0; guard < 40; guard++) {
    const qi = w.eval("curLesson.qi || 0");
    const n = w.eval("(__TEST_CONTENT.speaking[curLesson.idx].quiz || []).length");
    if (qi >= n) return true;
    const q = w.eval("__TEST_CONTENT.speaking[curLesson.idx].quiz[" + qi + "]");
    const enc = w.document.querySelector("#encOk"); if (enc) { enc.click(); continue; }
    if (q.o) {
      const btn = w.document.querySelector('.q-opt[data-i="' + q.a + '"]');
      if (!btn) return false;
      btn.click();
    } else {
      const inp = w.document.querySelector("#quizInp");
      if (!inp) return false;
      inp.value = String(q.answer).split("|")[0];
      const send = w.document.querySelector("#quizSend"); if (send) send.click();
    }
    const nx = w.document.querySelector("#quizNext");
    if (nx) nx.click();
  }
  return false;
}
function speakAiReply(w) {
  const first = w.eval("__TEST_CONTENT.speaking[0].lines[0].en");
  return "TIÊU CHÍ: Nói trôi chảy và mạch lạc | Band 6 | Nói khá trôi chảy.\nTIÊU CHÍ: Từ vựng | Band 6 | Đủ dùng.\nTIÊU CHÍ: Ngữ pháp và câu | Band 6 | Ít lỗi.\nTIÊU CHÍ: Phát âm | Band 6 | Rõ ràng.\nBAND CHUNG: 6\nTỐT: " + first + " — Câu mở rõ ràng.\nSỬA: " + first + " — Nên nối ý mượt hơn — Sửa thành: " + first + "\nKHUYẾN NGHỊ: " + first + " — Nên thêm một câu mở rộng — Viết lại: " + first + " I like it very much.";
}

(async () => {
  // ---- Grep-level: cổng VIP có mặt trong code ----
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("G0 aiVipNoticeHTML ton tai + ca hai khoi cham deu cong VIP", html.includes("function aiVipNoticeHTML") && html.includes("if (!msIsVip()) return '<div class=\"qblock\">' + aiVipNoticeHTML(\"writing\")") && html.includes("if (!msIsVip()) h += aiVipNoticeHTML(\"speaking\")"));

  // ---- Cổng VIP ở mức hàm khối chấm (không cần lái UI) ----
  console.log("\n== Khối chấm dùng chung (mức hàm) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    const fakeParts = [{ label: "Part 1", script: { lines: [{ who: "A", en: "Hello world." }] }, transcript: "Hello world.", pronounce: null }];
    const spVip = w.eval("speakAiBlockHTML({}, " + JSON.stringify(fakeParts) + ")");
    check("S0 VIP: speakAiBlockHTML co nut AI cham, khong co thong bao VIP", spVip.includes('id="spAiBtn"') && !spVip.includes("chỉ mở cho VIP"));
    const wrVip = w.eval("writingAiBlockHTML({aiW:{}})");
    check("S1 VIP: writingAiBlockHTML co nut AI cham, khong co thong bao VIP", wrVip.includes('id="aiWriteBtn"') && !wrVip.includes("chỉ mở cho VIP"));
    const notice = w.eval("aiVipNoticeHTML('writing')");
    check("S2 aiVipNoticeHTML: noi ro VIP + bang tu doi chieu, khong co nut AI/band", notice.includes("chỉ mở cho VIP") && notice.includes("Tự đối chiếu theo bảng tiêu chí") && !notice.includes("aiWriteBtn") && !notice.includes("Band"));
  }
  {
    const w = loadWindow({ loggedIn: true });
    const fakeParts = [{ label: "Part 1", script: { lines: [{ who: "A", en: "Hello world." }] }, transcript: "Hello world.", pronounce: null }];
    const spReg = w.eval("speakAiBlockHTML({}, " + JSON.stringify(fakeParts) + ")");
    check("S3 thuong: speakAiBlockHTML thay thong bao VIP + bang tu doi chieu, khong nut AI", spReg.includes("chỉ mở cho VIP") && spReg.includes("Tự đối chiếu theo bảng tiêu chí") && !spReg.includes('id="spAiBtn"'));
    const wrReg = w.eval("writingAiBlockHTML({aiW:{}})");
    check("S4 thuong: writingAiBlockHTML thay thong bao VIP, khong nut AI", wrReg.includes("chỉ mở cho VIP") && !wrReg.includes('id="aiWriteBtn"'));
  }

  // ---- Bài Nói: VIP ----
  console.log("\n== Bài Nói (VIP) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    w.__stubAiReply = speakAiReply(w);
    goPractice(w);
    click(w, '[data-skillspeak="0"]');
    click(w, "#spTheoryGo");
    click(w, "#spStart"); // buoc nhai theo (shadowing) truoc quiz
    check("S5 VIP: lam xong quiz thi man tong ket co khoi AI cham Noi", answerSpeakQuiz(w) && !!w.document.querySelector("#spLessonAiSlot"), "qi=" + w.eval("curLesson.qi || 0"));
    check("S6 VIP: khoi AI Noi co nut ghi am, chua co nut AI cham (chua ghi am)", !!w.document.querySelector("#spLessonRecBtn") && !w.document.querySelector("#spAiBtn"));
    click(w, "#spLessonRecBtn"); // jsdom khong co MediaRecorder -> trang thai failed
    click(w, "#spLessonRecBtn"); // nut "Khong ghi am duoc" -> bo qua, sang buoc cham
    check("S7 VIP: sau khi bo qua ghi am thi co nut AI cham Noi 4 tieu chi", !!w.document.querySelector("#spAiBtn"));
    click(w, "#spAiBtn");
    await wait(150);
    check("S8 VIP: chua co ban ghi thi AI bao ro, khong tu cham thay", appTxt(w).includes("Chưa có bản ghi để AI chấm") && !appTxt(w).includes("Band chung"));
    w.eval("var ref = __TEST_CONTENT.speaking[curLesson.idx].lines.map(function(ln){return ln.en;}).join(' '); curLesson.spRec = { transcript: ref }; render();");
    click(w, "#spAiBtn");
    await wait(300);
    check("S9 VIP: AI cham Noi du 4 tieu chi + PHAN ON/CAN SUA + band + May uoc luong", bodyTxt(w).includes("Nói trôi chảy và mạch lạc") && bodyTxt(w).includes("Phát âm") && bodyTxt(w).includes("PHẦN ỔN") && bodyTxt(w).includes("PHẦN CẦN SỬA") && bodyTxt(w).includes("Máy ước lượng"));
    const sa = w.eval("curLesson.spAi");
    check("S10 VIP: luu band AI Noi (firstOverall=6, full=true)", sa && sa.first && sa.first.full === true && sa.firstOverall === 6, JSON.stringify(sa && { firstOverall: sa.firstOverall, full: sa.first && sa.first.full }));
  }

  // ---- Bài Nói: tài khoản thường ----
  console.log("\n== Bài Nói (tài khoản thường) ==");
  {
    const w = loadWindow({ loggedIn: true });
    goPractice(w);
    click(w, '[data-skillspeak="0"]');
    click(w, "#spTheoryGo");
    click(w, "#spStart"); // buoc nhai theo (shadowing) truoc quiz
    check("S11 thuong: lam xong quiz thi man tong ket co khoi AI cham Noi", answerSpeakQuiz(w) && !!w.document.querySelector("#spLessonAiSlot"));
    const slot = txt(w, "#spLessonAiSlot");
    check("S12 thuong: khoi Noi thay thong bao VIP + bang tu doi chieu, khong nut ghi am/AI", slot.includes("chỉ mở cho VIP") && slot.includes("Tự đối chiếu theo bảng tiêu chí") && !w.document.querySelector("#spLessonRecBtn") && !w.document.querySelector("#spAiBtn"));
  }

  // ---- Thi thử Nói: VIP ----
  console.log("\n== Thi thử Nói (VIP) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    w.__stubAiReply = speakAiReply(w);
    goPractice(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    w.eval("mockRun.stage = 'speak'; mockRun.listen = {n: 40, c: 20}; mockRun.read = {n: 15, c: 8}; mockRun.write = {band: 6, ai: true, firstBand: 6};");
    w.eval("render()");
    await wait(50);
    for (let p = 0; p < 3; p++) { click(w, "#mkSpPartNext"); click(w, "#mkSpPartNext"); await wait(20); }
    check("S13 VIP: xong 3 Part thi thu thi toi man AI cham Noi", !!w.document.querySelector("#spAiBtn"), "pi=" + w.eval("mockRun.speak.pi"));
    w.eval("mockRun.speak.aiParts.forEach(function(p){ p.transcript = (p.script.lines||[]).map(function(ln){return ln.en;}).join(' '); }); render();");
    click(w, "#spAiBtn");
    await wait(300);
    check("S14 VIP: AI cham Noi thi thu du 4 tieu chi + band", bodyTxt(w).includes("Nói trôi chảy và mạch lạc") && bodyTxt(w).includes("BAND CHUNG") && bodyTxt(w).includes("Máy ước lượng"));
    click(w, "#mkSNext");
    check("S15 VIP: co band AI thi sang bang diem, speak.ai=true", w.eval("mockRun.stage") === "sheet" && w.eval("mockRun.speak.ai") === true, "stage=" + w.eval("mockRun.stage"));
  }

  // ---- Thi thử Nói: tài khoản thường + VIP AI lỗi ----
  console.log("\n== Thi thử Nói (thường + VIP AI lỗi) ==");
  {
    const w = loadWindow({ loggedIn: true });
    goPractice(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    w.eval("mockRun.stage = 'speak'; mockRun.listen = {n: 40, c: 20}; mockRun.read = {n: 15, c: 8}; mockRun.write = {band: 6, ai: true, firstBand: 6};");
    w.eval("render()");
    await wait(50);
    for (let p = 0; p < 3; p++) { click(w, "#mkSpPartNext"); click(w, "#mkSpPartNext"); await wait(20); }
    check("S16 thuong: man AI cham Noi thi thu thay thong bao VIP, khong nut AI", appTxt(w).includes("chỉ mở cho VIP") && !w.document.querySelector("#spAiBtn"));
    click(w, "#mkSNext");
    check("S17 thuong: khong sang bang diem, khong luu moc thi thu", w.eval("mockRun.stage") === "speak" && !w.eval("state.mockTests && state.mockTests['4.5']"));
  }
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    w.__stubAiReply = "xin loi toi khong hieu de bai nay";
    goPractice(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    w.eval("mockRun.stage = 'speak'; mockRun.listen = {n: 40, c: 20}; mockRun.read = {n: 15, c: 8}; mockRun.write = {band: 6, ai: true, firstBand: 6};");
    w.eval("render()");
    await wait(50);
    for (let p = 0; p < 3; p++) { click(w, "#mkSpPartNext"); click(w, "#mkSpPartNext"); await wait(20); }
    w.eval("mockRun.speak.aiParts.forEach(function(p){ p.transcript = (p.script.lines||[]).map(function(ln){return ln.en;}).join(' '); }); render();");
    click(w, "#spAiBtn");
    await wait(300);
    check("S18 VIP + AI loi: bao ro loi dinh dang, khong co band", appTxt(w).includes("chưa đúng định dạng") && !w.eval("curLesson.speakAi && curLesson.speakAi.first && curLesson.speakAi.first.full"));
    click(w, "#mkSNext");
    check("S19 VIP + AI loi: khong sang bang diem, khong luu moc thi thu", w.eval("mockRun.stage") === "speak" && !w.eval("state.mockTests && state.mockTests['4.5']"));
  }

  // ---- Nhiệm vụ giao tiếp thật (milestone): VIP vs thường ----
  console.log("\n== Milestone giao tiếp thật ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    w.eval("msOpen('en', 'Band 0')");
    check("S20 VIP milestone Noi: co nut AI gop y theo 4 tieu chi", !!w.document.querySelector("#msAiSpkBtn"));
    w.eval("curLesson.msTranscript = 'Hello! My name is Lan. I am a student.'; render();");
    click(w, "#msAiSpkBtn");
    await wait(300);
    check("S21 VIP milestone Noi: AI gop y hien ra (khong phai diem thi)", appTxt(w).includes("Trả lời đúng yêu cầu đề") || appTxt(w).includes("AI góp ý"), appTxt(w).slice(0, 200));
  }
  {
    const w = loadWindow({ loggedIn: true });
    w.eval("msOpen('en', 'Band 0')");
    check("S22 thuong milestone Noi: thay bang tu doi chieu, khong nut AI", appTxt(w).includes("Tự đối chiếu theo bảng tiêu chí") && !w.document.querySelector("#msAiSpkBtn"));
  }
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    w.eval("msOpen('en', 'Band 4,0')");
    click(w, "#wbNext"); // buoc 0 -> 1 (Builder v185)
    w.document.querySelector("#wbIdeas").value = "Ý 1: dậy sớm.\nÝ 2: ăn sáng và đi học.";
    click(w, "#wbNext"); // 1 -> 2
    w.document.querySelector("#wbOutline").value = "Mở đầu: một ngày bình thường.\nThân bài: dậy sớm, ăn sáng, đi học.\nKết bài: hết.";
    click(w, "#wbNext"); // 2 -> 3
    w.document.querySelector(".wbSent").value = "On a normal day, I get up at 6 o'clock. I have breakfast and go to school.";
    click(w, "#wbNext"); // 3 -> 4
    click(w, "#wbNext"); // 4 -> 5
    check("S23 VIP milestone Viet: co nut AI cham 4 tieu chi", !!w.document.querySelector("#wbAiBtn"));
    click(w, "#wbAiBtn");
    await wait(300);
    check("S24 VIP milestone Viet: AI cham du 4 tieu chi + band", bodyTxt(w).includes("Trả lời đúng yêu cầu đề") && bodyTxt(w).includes("BAND CHUNG") && bodyTxt(w).includes("Máy ước lượng"));
  }
  {
    const w = loadWindow({ loggedIn: true });
    w.eval("msOpen('en', 'Band 4,0')");
    click(w, "#wbNext"); // buoc 0 -> 1 (Builder v185)
    w.document.querySelector("#wbIdeas").value = "Ý 1: dậy sớm.\nÝ 2: ăn sáng và đi học.";
    click(w, "#wbNext"); // 1 -> 2
    w.document.querySelector("#wbOutline").value = "Mở đầu: một ngày bình thường.\nThân bài: dậy sớm, ăn sáng, đi học.\nKết bài: hết.";
    click(w, "#wbNext"); // 2 -> 3
    w.document.querySelector(".wbSent").value = "On a normal day, I get up at 6 o'clock. I have breakfast and go to school.";
    click(w, "#wbNext"); // 3 -> 4
    click(w, "#wbNext"); // 4 -> 5
    check("S25 thuong milestone Viet: thay bang tu doi chieu, khong nut AI", appTxt(w).includes("Tự đối chiếu theo bảng tiêu chí") && !w.document.querySelector("#wbAiBtn"));
  }

  console.log("\n== TỔNG AI GRADING v104: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("ERROR:", e && e.stack || e); process.exit(1); });
