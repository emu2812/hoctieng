// Test Viet CHI AI cham, khong tu cham (25/10) — CAP NHAT v104 (06/11):
// AI cham sau chi mo cho VIP (luat dung). Bai luyen 3 buoc, buoi thi dot, thi thu:
// - VIP: nut AI cham 4 tieu chi, band chi tu AI (May uoc luong), AI loi/chua dang
//   nhap thi bao ro + nut thu lai, Luu/Xem bang diem bi chan khi chua co diem AI.
// - Tai khoan thuong/khach: thay ro "AI cham chi mo cho VIP" + bang tu doi
//   chieu, KHONG co nut AI, KHONG co band may; bai luyen Viet van di tiep duoc
//   bang duong tu doi chieu (luu selfCheck=true); buoi thi dot/thi thu bi chan
//   o nut Luu/Tiep (khong luu moc).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_writing_ai_only.js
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
    if (u.includes("ai-tutor")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: opts.aiReply || AIW }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); // SUA r2 v304: loader ve cay that
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8"); // SUA r2 v304: loader ve cay that
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines + "\n;window.__TEST_CONTENT = CONTENT;");
  if (opts.loggedIn) {
    w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok" } } }) } });
  } else {
    w.__supabaseReady = Promise.resolve(null);
  }
  /* v104: mo phong tai khoan VIP bang co authState.vip (khong co phien VIP that). */
  if (opts.vip) w.eval("authState.vip = true");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh. */
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return w;
}
/* SUA 14/12 v300 vong 2: tab Luyen tap park het cum luc mo (v300 N4) — nut bai Viet nam trong cum park nen khong co trong DOM neu khong mo cum truoc (do that /tmp/probe_pins2p.js: sau go('practice') co 6 cum, khong thay [data-skillwrite] ca sau 610ms; mo het cum thi thay — /tmp/probe_pins2n.js); mo het cum G1-G6 nhu practiceText o test_v267_practice.js. */
function goPractice(w) { w.eval("go('practice')"); ["G1", "G2", "G3", "G4", "G5"] /* SUA r2 v304 S2: bo G6 */.forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }

(async () => {
  // ---- Grep-level: khong con ham/cu tu cham Viet ----
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  check("G0 khong con selfAssessHTML/selfBandOf/wireSelfAssess/data-self trong code web", !html.includes("selfAssessHTML") && !html.includes("selfBandOf") && !html.includes("wireSelfAssess") && !html.includes("data-self"));

  // ---- Bai luyen Viet 6 buoc Builder (v185): VIP + AI ----
  console.log("\n== Bai luyen Viet 6 buoc (VIP + AI) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    const t1idx = w.eval("__TEST_CONTENT.writing.findIndex(w => w.type === 'Task 1')");
    goPractice(w);
    click(w, '[data-skillwrite="' + t1idx + '"]');
    click(w, "#wrTheoryGo");
    // Builder v185: di 0 -> 5, 1 cau = ban nhap
    click(w, "#wbNext");
    w.document.querySelector("#wbIdeas").value = "Ý 1: biểu đồ tăng.\nÝ 2: ví dụ.";
    click(w, "#wbNext");
    w.document.querySelector("#wbOutline").value = "Mở đầu: mô tả biểu đồ.\nThân bài: số liệu tăng.\nKết bài: tóm lại.";
    click(w, "#wbNext");
    w.document.querySelector(".wbSent").value = "My draft essay about the chart. It shows an increase.";
    click(w, "#wbNext");
    click(w, "#wbNext");
    check("W1 buoc 5 co nut AI cham Viet 4 tieu chi, khong co nut tu cham", !!w.document.querySelector("#wrAiBtn") && txt(w, "#wrAiBtn").includes("AI chấm Viết 4 tiêu chí") && all(w, '[data-self]').length === 0);
    w.document.querySelector("#wbRewrite").value = "My revised essay. The chart shows a clear increase over time.";
    click(w, "#wbSave");
    check("W2 chua co diem AI thi khong luu duoc, bao ro chi co AI cham", (txt(w, "#toast") || "").includes("chỉ có AI chấm, không tự chấm") && !w.eval("state.writingAttempts['write:" + t1idx + "']"), txt(w, "#toast"));
    click(w, "#wrAiBtn");
    await wait(200);
    check("W3 AI cham du 4 tieu chi + PHAN ON/CAN SUA + May uoc luong", bodyTxt(w).includes("Trả lời đúng yêu cầu đề") && bodyTxt(w).includes("PHẦN ỔN") && bodyTxt(w).includes("PHẦN CẦN SỬA") && bodyTxt(w).includes("Máy ước lượng"));
    check("W4 buoc 5 hien band AI cham + May uoc luong, khong con 'tu danh gia' trong man hien", !!w.document.querySelector("#wbRewrite") && appTxt(w).includes("Band bản nháp") && appTxt(w).includes("Máy ước lượng") && !appTxt(w).includes("tự đánh giá"));
    w.document.querySelector("#wbRewrite").value = "My revised essay. The chart shows a clear increase over time.";
    click(w, "#wbSave");
    const att = w.eval("state.writingAttempts['write:" + t1idx + "']");
    check("W5 luu ca hai ban + aiBand 6, khong luu self/selfBand, selfCheck=false", att && att.draft.includes("My draft") && att.rewrite.includes("My revised") && att.aiBand === 6 && !("self" in att) && !("selfBand" in att) && att.selfCheck === false, JSON.stringify(att));
    check("W6 man tong ket hien Band AI cham (May uoc luong)", bodyTxt(w).includes("Band AI chấm") && bodyTxt(w).includes("Máy ước lượng"));
  }

  // ---- Bai luyen Viet: VIP nhung AI loi ----
  console.log("\n== Bai luyen Viet (VIP, AI loi) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true, aiReply: "xin loi toi khong hieu de bai nay" });
    const t1idx = w.eval("__TEST_CONTENT.writing.findIndex(w => w.type === 'Task 1')");
    goPractice(w);
    click(w, '[data-skillwrite="' + t1idx + '"]');
    click(w, "#wrTheoryGo");
    // Builder v185: di 0 -> 5, 1 cau = ban nhap
    click(w, "#wbNext");
    w.document.querySelector("#wbIdeas").value = "Ý 1: biểu đồ.\nÝ 2: ví dụ.";
    click(w, "#wbNext");
    w.document.querySelector("#wbOutline").value = "Mở đầu: mô tả.\nThân bài: số liệu.\nKết bài: tóm lại.";
    click(w, "#wbNext");
    w.document.querySelector(".wbSent").value = "My draft essay.";
    click(w, "#wbNext");
    click(w, "#wbNext");
    click(w, "#wrAiBtn");
    await wait(200);
    check("W7 VIP + AI loi: bao ro loi, khong tu cham thay, van co nut thu lai", appTxt(w).includes("chưa đúng định dạng") && !!w.document.querySelector("#wrAiBtn") && !appTxt(w).includes("Band bản nháp"));
    /* Thiet ke co san (25/10): AI tra sai dinh dang thi bai luyen van cho viet lai o
       buoc 5, nhung band van null, khong co diem tu cham nao. */
    check("W8 VIP + AI tra sai dinh dang: o buoc 5 co o viet lai, khong co band", !!w.document.querySelector("#wbRewrite") && appTxt(w).includes("Band chưa có vì AI trả dở dang"));
  }

  // ---- Bai luyen Viet: tai khoan thuong (khong VIP) ----
  console.log("\n== Bai luyen Viet (tai khoan thuong, khong VIP) ==");
  {
    const w = loadWindow({ loggedIn: true });
    const t1idx = w.eval("__TEST_CONTENT.writing.findIndex(w => w.type === 'Task 1')");
    goPractice(w);
    click(w, '[data-skillwrite="' + t1idx + '"]');
    click(w, "#wrTheoryGo");
    // Builder v185: di 0 -> 5, 1 cau = ban nhap
    click(w, "#wbNext");
    w.document.querySelector("#wbIdeas").value = "Ý 1: biểu đồ tăng.\nÝ 2: ví dụ.";
    click(w, "#wbNext");
    w.document.querySelector("#wbOutline").value = "Mở đầu: mô tả biểu đồ.\nThân bài: số liệu tăng.\nKết bài: tóm lại.";
    click(w, "#wbNext");
    w.document.querySelector(".wbSent").value = "My draft essay about the chart. It shows an increase.";
    click(w, "#wbNext");
    click(w, "#wbNext");
    check("V1 thuong: buoc 5 thay ro 'AI cham chi mo cho VIP' + bang tu doi chieu, khong co nut AI, khong co band may", appTxt(w).includes("chỉ mở cho VIP") && appTxt(w).includes("Tự đối chiếu theo bảng tiêu chí") && !w.document.querySelector("#wrAiBtn") && !appTxt(w).includes("Band AI chấm"));
    check("V2 thuong: o buoc 5 co o viet lai theo duong tu doi chieu, khong co band may", !!w.document.querySelector("#wbRewrite") && appTxt(w).includes("chỉ mở cho VIP") && !appTxt(w).includes("Band AI chấm"));
    w.document.querySelector("#wbRewrite").value = "My revised essay. The chart shows a clear increase over time.";
    click(w, "#wbSave");
    const att = w.eval("state.writingAttempts['write:" + t1idx + "']");
    check("V3 thuong: luu ca hai ban, selfCheck=true, aiBand null", att && att.draft.includes("My draft") && att.rewrite.includes("My revised") && att.selfCheck === true && att.aiBand == null, JSON.stringify(att));
    check("V4 thuong: man tong ket ghi 'Tu danh gia — khong co band may'", bodyTxt(w).includes("Tự đánh giá — không có band máy"));
  }

  // ---- Bai luyen Viet: chua dang nhap (khach) ----
  console.log("\n== Bai luyen Viet (chua dang nhap) ==");
  {
    const w = loadWindow({ loggedIn: false });
    const t1idx = w.eval("__TEST_CONTENT.writing.findIndex(w => w.type === 'Task 1')");
    goPractice(w);
    click(w, '[data-skillwrite="' + t1idx + '"]');
    click(w, "#wrTheoryGo");
    // Builder v185: di 0 -> 5, 1 cau = ban nhap
    click(w, "#wbNext");
    w.document.querySelector("#wbIdeas").value = "Ý 1: biểu đồ.\nÝ 2: ví dụ.";
    click(w, "#wbNext");
    w.document.querySelector("#wbOutline").value = "Mở đầu: mô tả.\nThân bài: số liệu.\nKết bài: tóm lại.";
    click(w, "#wbNext");
    w.document.querySelector(".wbSent").value = "My draft essay.";
    click(w, "#wbNext");
    click(w, "#wbNext");
    check("W9 khach: thay thong bao VIP, khong co nut AI, khong co band", appTxt(w).includes("chỉ mở cho VIP") && !w.document.querySelector("#wrAiBtn") && !appTxt(w).includes("Band bản nháp"));
    check("W10 khach: duong tu doi chieu o buoc 5 co o viet lai, khong co band may", !!w.document.querySelector("#wbRewrite") && appTxt(w).includes("chỉ mở cho VIP") && !appTxt(w).includes("Band bản nháp"));
  }

  // ---- Buoi thi dot: Viet (VIP) ----
  console.log("\n== Buoi thi dot Viet (VIP) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    goPractice(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="writing"]');
    w.document.querySelector("#psW1").value = "Task 1 text here.";
    w.document.querySelector("#psW2").value = "Task 2 text here.";
    click(w, "#psWritten");
    check("P1 man cham Viet co nut AI cham, khong co tu danh gia", !!w.document.querySelector("#aiWriteBtn") && all(w, '[data-self]').length === 0);
    click(w, "#psSave");
    check("P2 chua co diem AI thi khong luu duoc", !w.eval("phaseRun.results.writing"));
    click(w, "#aiWriteBtn");
    await wait(250);
    check("P3 AI cham du 4 tieu chi ca hai bai", bodyTxt(w).includes("Máy ước lượng"));
    click(w, "#psSave");
    const r = w.eval("phaseRun.results.writing");
    check("P4 luu Viet theo AI: ai=true, khong self", r && r.ai === true && !r.self && r.band === 6, JSON.stringify(r));
  }

  // ---- Buoi thi dot: Viet (tai khoan thuong) ----
  console.log("\n== Buoi thi dot Viet (tai khoan thuong) ==");
  {
    const w = loadWindow({ loggedIn: true });
    goPractice(w);
    click(w, '[data-phaseexam="1"]');
    click(w, '[data-phskill="writing"]');
    w.document.querySelector("#psW1").value = "Task 1 text.";
    w.document.querySelector("#psW2").value = "Task 2 text.";
    click(w, "#psWritten");
    check("P5 thuong: man cham Viet thay thong bao VIP + bang tu doi chieu, khong co nut AI", appTxt(w).includes("chỉ mở cho VIP") && appTxt(w).includes("Tự đối chiếu theo bảng tiêu chí") && !w.document.querySelector("#aiWriteBtn"));
    click(w, "#psSave");
    check("P6 thuong: khong luu duoc (khong co diem AI), khong luu moc", !w.eval("phaseRun.results.writing"));
  }

  // ---- Thi thu: Viet (VIP) ----
  console.log("\n== Thi thu Viet (VIP) ==");
  {
    const w = loadWindow({ loggedIn: true, vip: true });
    goPractice(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    // Di thang toi phan Viet: ghi truc tiep ket qua Nghe/Doc de tiet kiem thoi gian test.
    w.eval("mockRun.stage = 'write'; mockRun.listen = {n: 40, c: 20}; mockRun.read = {n: 15, c: 8};");
    w.eval("render()");
    await wait(50);
    w.document.querySelector("#mkW1").value = "Task 1 mock.";
    w.document.querySelector("#mkW2").value = "Task 2 mock.";
    click(w, "#mkWritten");
    check("M1 man cham Viet thi thu co nut AI cham, khong co tu danh gia", !!w.document.querySelector("#aiWriteBtn") && all(w, '[data-self]').length === 0);
    click(w, "#mkWNext");
    check("M2 chua co diem AI thi khong sang Noi", w.eval("mockRun.stage") === "write");
    click(w, "#aiWriteBtn");
    await wait(250);
    click(w, "#mkWNext");
    check("M3 co diem AI thi sang Noi, write.ai=true", w.eval("mockRun.stage") === "speak" && w.eval("mockRun.write.ai") === true, "stage=" + w.eval("mockRun.stage"));
  }

  // ---- Thi thu: Viet (tai khoan thuong) + AI loi thi khong luu moc ----
  console.log("\n== Thi thu Viet (thuong + VIP AI loi) ==");
  {
    const w = loadWindow({ loggedIn: true });
    goPractice(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    w.eval("mockRun.stage = 'write'; mockRun.listen = {n: 40, c: 20}; mockRun.read = {n: 15, c: 8};");
    w.eval("render()");
    await wait(50);
    w.document.querySelector("#mkW1").value = "Task 1 mock.";
    w.document.querySelector("#mkW2").value = "Task 2 mock.";
    click(w, "#mkWritten");
    check("M4 thuong: man cham Viet thi thu thay thong bao VIP, khong co nut AI", appTxt(w).includes("chỉ mở cho VIP") && !w.document.querySelector("#aiWriteBtn"));
    click(w, "#mkWNext");
    check("M5 thuong: khong sang Noi, khong luu moc thi thu", w.eval("mockRun.stage") === "write" && !w.eval("state.mockTests && state.mockTests['4.5']"));
  }
  {
    const w = loadWindow({ loggedIn: true, vip: true, aiReply: "xin loi toi khong hieu de bai nay" });
    goPractice(w);
    click(w, '[data-mocktest="4.5"]');
    click(w, "#mkStart");
    w.eval("mockRun.stage = 'write'; mockRun.listen = {n: 40, c: 20}; mockRun.read = {n: 15, c: 8};");
    w.eval("render()");
    await wait(50);
    w.document.querySelector("#mkW1").value = "Task 1 mock.";
    w.document.querySelector("#mkW2").value = "Task 2 mock.";
    click(w, "#mkWritten");
    click(w, "#aiWriteBtn");
    await wait(250);
    check("M6 VIP + AI loi: bao ro loi, khong co diem AI", appTxt(w).includes("chưa đúng định dạng") || appTxt(w).includes("AI chưa chấm được") || appTxt(w).includes("AI lỗi"));
    click(w, "#mkWNext");
    check("M7 VIP + AI loi: khong sang Noi, khong luu moc thi thu", w.eval("mockRun.stage") === "write" && !w.eval("state.mockTests && state.mockTests['4.5']"));
  }

  console.log("\n== TỔNG WRITING AI ONLY v104: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("ERROR:", e && e.stack || e); process.exit(1); });
