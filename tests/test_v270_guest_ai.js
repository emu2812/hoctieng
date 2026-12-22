// Test v270 F2 (mở rộng từ test F — 56 check gốc giữ nguyên) — cổng chặn khách
// dùng AI cho AI Coach, giải thích lộ trình riêng, và Đóng vai AI (quyết parent
// 12:53 01/12, áp quyết Bùi 11:33 01/12):
// - Khách: không nút AI Coach / ppExplain; Đóng vai AI → cổng đăng nhập.
// - Thường chưa VIP: thông báo VIP + nút Yêu cầu VIP (bấm không gọi AI).
// - VIP: dùng bình thường cả 3 cổng (gửi thật gọi ai-tutor mode chat).
// - Nhập vai kịch bản không AI (skillRoleplay) KHÔNG bị chặn — khách vẫn mở được.
// Harness + cách chạy giống test F:
//   NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v270_guest_ai_F2.js
// Mặc định đọc nháp ~/workspace/ielts-rebuild; để kiểm bản patch thử thì đặt
// V270_DIR=<thư mục chứa index.html đã patch>.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.V270_DIR || "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function txt(w, sel) { const el = w.document.querySelector(sel); return (el && el.textContent || "").replace(/\s+/g, " "); }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (el) el.click(); return el; }
function q(w, sel) { return w.document.querySelector(sel); }
const tick = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, progress: {}, cards: {}, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { constructor() { this.started = false; } start() { this.started = true; } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.__fetchCalls = [];
  w.fetch = (url, opts) => {
    const u = String(url || "");
    let body = null; try { body = opts && opts.body ? JSON.parse(opts.body) : null; } catch (e) {}
    w.__fetchCalls.push({ url: u, body });
    if (u.includes("ai-tutor")) return Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Xin chào! Tôi là AI trò chuyện." }) });
    return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // F2: content.js/config.js ở DIR/english-web-standalone (bản copy thử trong
  // work/) hoặc DIR/../english-web-standalone (khi DIR là nháp gốc).
  const ews = fs.existsSync(path.join(DIR, "ielts-rebuild", "content.js")) ? path.join(DIR, "ielts-rebuild") : path.join(DIR, "..", "ielts-rebuild");
  const contentJs = fs.readFileSync(path.join(ews, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(ews, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve({ auth: { getSession: () => Promise.resolve({ data: { session: { access_token: "tok", user: { id: "u1", email: "test@test.vn" } } } }) } });
  /* PIN-B3 v304 S1: nut land va nut onbSkip da bo; onboarding 1 man chan dieu huong tab qua sidebar — dat state truc tiep truoc khi render. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
function setState(w, mode) {
  if (mode === "guest") w.eval("authState.user = null; authState.vip = false; render();");
  else if (mode === "regular") w.eval("authState.user = {id:'u1', email:'thuong@test.vn'}; authState.vip = false; render();");
  else w.eval("authState.user = {id:'u1', email:'vip@test.vn'}; authState.vip = true; render();");
}
function openNativeChat(w, mode) {
  click(w, '#appSidebarNav [data-tab="native"]');
  click(w, '[data-chat="' + mode + '"]');
}
function openFloat(w) { click(w, "#tutorFloatBtn"); }
function openMine(w) { click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); } /* SUA 22/12 v313 GD3 (muc 2): khoi Gia su AI + AI Coach doi sang man Cai dat — cac muc Ho so cua file nay deu o do. */

async function main() {
  // ---- G1: khách — màn trò chuyện gõ tay: cổng đăng nhập, không ô nhập/gửi ----
  {
    const w = loadWindow(); setState(w, "guest");
    openNativeChat(w, "type");
    check("G1a khách gõ tay: không có ô nhập #chatInp", !q(w, "#chatInp"));
    check("G1b khách gõ tay: không có nút Gửi #chatSend", !q(w, "#chatSend"));
    check("G1c khách gõ tay: không có khung chat #chatBox", !q(w, "#chatBox"));
    check("G1d khách gõ tay: cổng ghi rõ cần đăng nhập", appTxt(w).includes("cần đăng nhập"));
    check("G1e khách gõ tay: có nút Sang thẻ Tài khoản", !!q(w, "#chatGateToAccount"));
    click(w, "#chatGateToAccount");
    check("G1f khách bấm Sang thẻ Tài khoản: về tab Của tôi có thẻ Tài khoản", !!q(w, "#accCard"));
  }
  // ---- G2: khách — nói live: cổng đăng nhập, không mic, không ô gõ live ----
  {
    const w = loadWindow(); setState(w, "guest");
    openNativeChat(w, "voice");
    check("G2a khách live: không có nút mic #chatMicStart", !q(w, "#chatMicStart"));
    check("G2b khách live: không có nút Dừng #chatMicStop", !q(w, "#chatMicStop"));
    check("G2c khách live: không có ô gõ live #chatVoiceTextInp", !q(w, "#chatVoiceTextInp"));
    check("G2d khách live: không có nút gửi live #chatVoiceTextSend", !q(w, "#chatVoiceTextSend"));
    check("G2e khách live: cổng ghi rõ cần đăng nhập", appTxt(w).includes("cần đăng nhập"));
  }
  // ---- G3: khách — gia sư nổi: khối đăng nhập, ẩn form, ẩn khối VIP ----
  {
    const w = loadWindow(); setState(w, "guest");
    openFloat(w);
    check("G3a khách float: khối đăng nhập hiện", q(w, "#tutorFloatLogin") && q(w, "#tutorFloatLogin").style.display === "block");
    check("G3b khách float: form gửi ẩn", q(w, "#tutorFloatForm") && q(w, "#tutorFloatForm").style.display === "none");
    check("G3c khách float: khối VIP ẩn", q(w, "#tutorFloatVip") && q(w, "#tutorFloatVip").style.display === "none");
    check("G3d khách float: chú thích đúng trạng thái khách", txt(w, "#tutorFloatNote").includes("Cần đăng nhập"));
  }
  // ---- G4: khách — Hồ sơ: không có ô nhập/nút AI của Gia sư ----
  {
    const w = loadWindow(); setState(w, "guest");
    openMine(w);
    check("G4a khách Hồ sơ: không có nút Thử gọi gia sư #tutorTry", !q(w, "#tutorTry"));
    check("G4b khách Hồ sơ: không có ô nhập #tutorModeInp", !q(w, "#tutorModeInp"));
    check("G4c khách Hồ sơ: không có nút AI giải thích", !q(w, "#tutorExplainBtn"));
    check("G4d khách Hồ sơ: không có nút AI sửa câu", !q(w, "#tutorFixBtn"));
    check("G4e khách Hồ sơ: khối Gia sư ghi cần đăng nhập", appTxt(w).includes("Cần đăng nhập để dùng AI"));
  }
  // ---- R1: thường chưa VIP — gõ tay: thông báo VIP + nút Yêu cầu VIP ----
  {
    const w = loadWindow(); setState(w, "regular");
    openNativeChat(w, "type");
    check("R1a thường gõ tay: không có ô nhập #chatInp", !q(w, "#chatInp"));
    check("R1b thường gõ tay: không có nút Gửi #chatSend", !q(w, "#chatSend"));
    check("R1c thường gõ tay: cổng ghi chỉ mở cho VIP", appTxt(w).includes("chỉ mở cho VIP"));
    check("R1d thường gõ tay: có nút Yêu cầu VIP #aiVipReqBtn", !!q(w, "#aiVipReqBtn"));
  }
  // ---- R2: thường chưa VIP — live + float + Hồ sơ ----
  {
    const w = loadWindow(); setState(w, "regular");
    openNativeChat(w, "voice");
    check("R2a thường live: không có nút mic #chatMicStart", !q(w, "#chatMicStart"));
    check("R2b thường live: không có nút gửi live #chatVoiceTextSend", !q(w, "#chatVoiceTextSend"));
    check("R2c thường live: có nút Yêu cầu VIP", !!q(w, "#aiVipReqBtn"));
  }
  {
    const w = loadWindow(); setState(w, "regular");
    openFloat(w);
    check("R2d thường float: khối VIP hiện", q(w, "#tutorFloatVip") && q(w, "#tutorFloatVip").style.display === "block");
    check("R2e thường float: khối đăng nhập ẩn", q(w, "#tutorFloatLogin") && q(w, "#tutorFloatLogin").style.display === "none");
    check("R2f thường float: form gửi ẩn", q(w, "#tutorFloatForm") && q(w, "#tutorFloatForm").style.display === "none");
    check("R2g thường float: có nút Yêu cầu VIP #tutorFloatVipReq", !!q(w, "#tutorFloatVipReq"));
    check("R2h thường float: chú thích ghi chỉ mở cho VIP", txt(w, "#tutorFloatNote").includes("chỉ mở cho tài khoản VIP"));
  }
  {
    const w = loadWindow(); setState(w, "regular");
    openMine(w);
    check("R2i thường Hồ sơ: không có nút Thử gọi gia sư", !q(w, "#tutorTry"));
    check("R2j thường Hồ sơ: không có ô nhập #tutorModeInp", !q(w, "#tutorModeInp"));
    check("R2k thường Hồ sơ: có nút Yêu cầu VIP #mineTutorVipReq", !!q(w, "#mineTutorVipReq"));
  }
  // ---- V1: VIP — gõ tay dùng được, gửi thật nhận trả lời ----
  {
    const w = loadWindow(); setState(w, "vip");
    openNativeChat(w, "type");
    check("V1a VIP gõ tay: có ô nhập #chatInp", !!q(w, "#chatInp"));
    check("V1b VIP gõ tay: có nút Gửi #chatSend", !!q(w, "#chatSend"));
    check("V1c VIP gõ tay: có khung chat #chatBox", !!q(w, "#chatBox"));
    q(w, "#chatInp").value = "Hello, I like football.";
    click(w, "#chatSend");
    await tick(400);
    check("V1d VIP gõ tay: gửi gọi ai-tutor mode chat đúng 1 lần", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 1 && w.__fetchCalls.filter(c => c.url.includes("ai-tutor"))[0].body.mode === "chat");
    check("V1e VIP gõ tay: khung chat có câu trả lời AI", txt(w, "#chatBox").includes("Tôi là AI trò chuyện"));
  }
  // ---- V2: VIP — live có mic + ô gõ live; float + Hồ sơ có form ----
  {
    const w = loadWindow(); setState(w, "vip");
    openNativeChat(w, "voice");
    check("V2a VIP live: có nút mic #chatMicStart", !!q(w, "#chatMicStart"));
    check("V2b VIP live: có nút Dừng #chatMicStop", !!q(w, "#chatMicStop"));
    check("V2c VIP live: có ô gõ live #chatVoiceTextInp", !!q(w, "#chatVoiceTextInp"));
    check("V2d VIP live: có nút gửi live #chatVoiceTextSend", !!q(w, "#chatVoiceTextSend"));
  }
  {
    const w = loadWindow(); setState(w, "vip");
    openFloat(w);
    check("V2e VIP float: form gửi hiện", q(w, "#tutorFloatForm") && q(w, "#tutorFloatForm").style.display !== "none");
    check("V2f VIP float: khối đăng nhập + khối VIP đều ẩn", q(w, "#tutorFloatLogin").style.display === "none" && !!q(w, "#tutorFloatVip") && q(w, "#tutorFloatVip").style.display === "none");
    check("V2g VIP float: chú thích sẵn sàng", txt(w, "#tutorFloatNote").includes("Đã sẵn sàng"));
    q(w, "#tutorFloatInput").value = "Giải thích thì hiện tại đơn";
    click(w, "#tutorFloatSend");
    await tick(400);
    check("V2h VIP float: gửi nhận được câu trả lời AI", txt(w, "#tutorFloatPanel").includes("Tôi là AI trò chuyện"));
  }
  {
    const w = loadWindow(); setState(w, "vip");
    openMine(w);
    check("V2i VIP Hồ sơ: có nút Thử gọi gia sư #tutorTry", !!q(w, "#tutorTry"));
    check("V2j VIP Hồ sơ: có ô nhập #tutorModeInp", !!q(w, "#tutorModeInp"));
    check("V2k VIP Hồ sơ: có nút AI giải thích + AI sửa câu", !!q(w, "#tutorExplainBtn") && !!q(w, "#tutorFixBtn"));
  }
  // ---- E1: 403 vip_required — đúng thông báo VIP, không còn câu khóa sai ----
  {
    const w = loadWindow();
    const msg = w.eval("aiErrMessage(403, 'vip_required', 'Cần đăng nhập (đăng nhập ở mục Hồ sơ của tôi → Tài khoản).', 'Tính năng AI chỉ mở cho tài khoản VIP do quản trị viên cấp. Bạn chưa có quyền VIP nên chưa dùng được tính năng này.')");
    check("E1a 403 vip_required: trả đúng thông báo VIP của máy chủ", msg.includes("chỉ mở cho tài khoản VIP"));
    check("E1b 403 vip_required: không còn câu khóa AI sai", !msg.includes("Khóa AI không còn hợp lệ"));
    const msg2 = w.eval("aiErrMessage(403, 'invalid_key', 'Cần đăng nhập.', '')");
    check("E1c 403 khác (không phải vip_required): giữ câu khóa như cũ", msg2.includes("Khóa AI không còn hợp lệ"));
    const msg3 = w.eval("aiErrMessage(401, 'unauthorized', 'Cần đăng nhập để dùng AI.', '')");
    check("E1d 401: vẫn trả thông báo đăng nhập", msg3.includes("Cần đăng nhập"));
    let errMsg = "";
    try {
      await w.eval("aiReject({status: 403, json: () => Promise.resolve({error: 'vip_required', message: 'Tính năng AI chỉ mở cho tài khoản VIP do quản trị viên cấp.'})}, 'Cần đăng nhập.')");
    } catch (e) { errMsg = e.message || String(e); }
    check("E1e aiReject 403 vip_required: lỗi ném ra là thông báo VIP", errMsg.includes("chỉ mở cho tài khoản VIP"));
  }

  // ==== F2: AI Coach — khách/thường/VIP (Hồ sơ) ====
  {
    const w = loadWindow(); setState(w, "guest");
    openMine(w);
    check("F2-C-G1a khách Coach: không có nút AI #u8CoachAiBtn", !q(w, "#u8CoachAiBtn"));
    check("F2-C-G1b khách Coach: thẻ ghi cần đăng nhập để dùng gợi ý (SUA v304 S3: cau cu 'Cần đăng nhập để dùng AI Coach' doi thanh 'Cần đăng nhập để dùng gợi ý này' khi gop Coach vao muc AI duy nhat o Ho so; doi chieu backup v303 dong 7311)", appTxt(w).includes("Cần đăng nhập để dùng gợi ý này"));
    check("F2-C-G1c khách Coach: không có nút Yêu cầu VIP #u8CoachVipReq", !q(w, "#u8CoachVipReq"));
    // Lớp phòng thủ thứ hai (F2-2): nút AI có hiện ra thì bấm cũng không gọi AI.
    const fake = w.document.createElement("button"); fake.id = "u8CoachAiBtn"; w.document.body.appendChild(fake);
    const aiBefore = w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length;
    fake.click(); await tick(200);
    check("F2-C-G1d khách Coach: bấm nút AI (dựng lại) cũng không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === aiBefore);
    fake.remove();
  }
  {
    const w = loadWindow(); setState(w, "regular");
    openMine(w);
    check("F2-C-R1a thường Coach: không có nút AI #u8CoachAiBtn", !q(w, "#u8CoachAiBtn"));
    check("F2-C-R1b thường Coach: thẻ ghi AI chỉ mở cho VIP", appTxt(w).includes("AI viết lại gợi ý chỉ mở cho tài khoản VIP"));
    check("F2-C-R1c thường Coach: có nút Yêu cầu VIP #u8CoachVipReq", !!q(w, "#u8CoachVipReq"));
    click(w, "#u8CoachVipReq"); await tick(400);
    check("F2-C-R1d thường Coach: bấm Yêu cầu VIP không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
  }
  {
    const w = loadWindow(); setState(w, "vip");
    openMine(w);
    check("F2-C-V1a VIP Coach: có nút AI #u8CoachAiBtn", !!q(w, "#u8CoachAiBtn"));
    click(w, "#u8CoachAiBtn"); await tick(400);
    check("F2-C-V1b VIP Coach: bấm gọi ai-tutor mode chat đúng 1 lần", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 1 && w.__fetchCalls.filter(c => c.url.includes("ai-tutor"))[0].body.mode === "chat");
    check("F2-C-V1c VIP Coach: câu AI đã lưu vào state.u8.coachAi", w.eval("!!(state.u8 && state.u8.coachAi)"));
  }
  // ==== F2: giải thích lộ trình riêng — khách/thường/VIP (Lộ trình cá nhân) ====
  {
    const w = loadWindow(); setState(w, "guest");
    w.eval("go('roadmap')");
    /* PIN-B3 v304 S1: go('mypath') redirect sang roadmap; the Lo trinh ca nhan (#ppCard) nam trong details nap luoi #myPathMerge — mo truoc roi moi kiem. */
    (function () { var d = q(w, "#myPathMerge"); if (d && !d.open) { d.open = true; d.dispatchEvent(new w.Event("toggle")); } })();
    check("F2-P-G1a khách lộ trình: không có thẻ ppCard", !q(w, "#ppCard"));
    check("F2-P-G1b khách lộ trình: không có nút AI #ppExplainBtn", !q(w, "#ppExplainBtn"));
    check("F2-P-G1c khách lộ trình: không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
  }
  {
    const w = loadWindow(); setState(w, "regular");
    w.eval("go('roadmap')");
    /* PIN-B3 v304 S1: go('mypath') redirect sang roadmap; the Lo trinh ca nhan (#ppCard) nam trong details nap luoi #myPathMerge — mo truoc roi moi kiem. */
    (function () { var d = q(w, "#myPathMerge"); if (d && !d.open) { d.open = true; d.dispatchEvent(new w.Event("toggle")); } })();
    check("F2-P-R1a thường lộ trình: không có nút AI #ppExplainBtn", !q(w, "#ppExplainBtn"));
    check("F2-P-R1b thường lộ trình: thẻ ghi AI chỉ mở cho VIP", appTxt(w).includes("AI giải thích lộ trình chỉ mở cho tài khoản VIP"));
    check("F2-P-R1c thường lộ trình: có nút Yêu cầu VIP #ppExplainVipReq", !!q(w, "#ppExplainVipReq"));
    click(w, "#ppExplainVipReq"); await tick(400);
    check("F2-P-R1d thường lộ trình: bấm Yêu cầu VIP không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
  }
  {
    const w = loadWindow(); setState(w, "vip");
    w.eval("go('roadmap')");
    /* PIN-B3 v304 S1: go('mypath') redirect sang roadmap; the Lo trinh ca nhan (#ppCard) nam trong details nap luoi #myPathMerge — mo truoc roi moi kiem. */
    (function () { var d = q(w, "#myPathMerge"); if (d && !d.open) { d.open = true; d.dispatchEvent(new w.Event("toggle")); } })();
    check("F2-P-V1a VIP lộ trình: có nút AI #ppExplainBtn", !!q(w, "#ppExplainBtn"));
    click(w, "#ppExplainBtn"); await tick(400);
    check("F2-P-V1b VIP lộ trình: bấm gọi ai-tutor mode chat đúng 1 lần", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 1 && w.__fetchCalls.filter(c => c.url.includes("ai-tutor"))[0].body.mode === "chat");
    check("F2-P-V1c VIP lộ trình: câu AI đã lưu vào state.personalExplain", w.eval("!!state.personalExplain"));
  }
  // ==== F2: Đóng vai AI — khách/thường/VIP (Luyện tập → G6) ====
  async function playRoleplayFull(w) {
    // Chơi trọn 1 buổi 5 câu (gõ tay) rồi tới tóm tắt; trả về true nếu tới được.
    for (let i = 0; i < 5; i++) {
      const ta = q(w, "#rpType"); if (!ta) return false;
      ta.value = "I would like to buy a ticket please.";
      const send = q(w, "#rpSendType"); if (send) send.click();
      const next = q(w, "#rpNext"); if (!next) return false;
      next.click(); await tick(50);
    }
    return appTxt(w).includes("Buổi đóng vai đã xong");
  }
  {
    const w = loadWindow(); setState(w, "guest");
    w.eval("go('practice')");
    /* PIN-B3 v304 S2: G6 bo — nut Dong vai AI khong con trong Luyen tap (roleplayAICardEl van duoc build nhung put(G6) khong con dich sau khi s2NormalizePractice go G6); loi vao AI chung la #s2AiLink sang tab Native, hoac mo truc tiep bang openLesson. */
    check("F2-RP-G1a khách Đóng vai: Luyện tập không còn nút Đóng vai AI (G6 đã bỏ, S2)", !q(w, '[data-roleplayai="en"]') && !!q(w, "#s2AiLink"));
    w.eval("openLesson({type:'roleplayAI', track:'en'})");
    check("F2-RP-G1b khách Đóng vai: cổng ghi rõ cần đăng nhập", appTxt(w).includes("cần đăng nhập"));
    check("F2-RP-G1c khách Đóng vai: không vào được màn chọn tình huống", !q(w, "[data-rpscen]"));
    check("F2-RP-G1d khách Đóng vai: không có ô gõ buổi #rpType", !q(w, "#rpType"));
    check("F2-RP-G1e khách Đóng vai: có nút Sang thẻ Tài khoản", !!q(w, "#chatGateToAccount"));
    click(w, "#chatGateToAccount");
    check("F2-RP-G1f khách Đóng vai: bấm Sang thẻ Tài khoản về tab Của tôi có thẻ Tài khoản", !!q(w, "#accCard"));
    check("F2-RP-G1g khách Đóng vai: không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
  }
  {
    // Khách mở thẳng qua openLesson (kể cả đường onboarding rpScenId) vẫn bị cổng.
    const w = loadWindow(); setState(w, "guest");
    w.eval("openLesson({type:'roleplayAI', track:'en'})");
    check("F2-RP-G2a khách mở thẳng roleplayAI: cổng đăng nhập, không vào pick", appTxt(w).includes("cần đăng nhập") && !q(w, "[data-rpscen]"));
    const w2 = loadWindow(); setState(w2, "guest");
    w2.eval("openLesson({type:'roleplayAI', track:'en', rpScenId:'buy-ticket'})");
    check("F2-RP-G2b khách mở qua onboarding rpScenId: cổng đăng nhập, không vào buổi", appTxt(w2).includes("cần đăng nhập") && !q(w2, "#rpType"));
    check("F2-RP-G2c khách mở qua onboarding: không gọi ai-tutor", w2.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
  }
  {
    const w = loadWindow(); setState(w, "regular");
    w.eval("go('practice')");
    /* PIN-B3 v304 S2: nhu G1a — khong con nut Dong vai AI trong Luyen tap; mo truc tiep bang openLesson. */
    check("F2-RP-R1a0 thường Đóng vai: Luyện tập không còn nút Đóng vai AI (G6 đã bỏ, S2)", !q(w, '[data-roleplayai="en"]'));
    w.eval("openLesson({type:'roleplayAI', track:'en'})");
    check("F2-RP-R1a thường Đóng vai: cổng ghi chỉ mở cho VIP", appTxt(w).includes("chỉ mở cho VIP"));
    check("F2-RP-R1b thường Đóng vai: có nút Yêu cầu VIP #aiVipReqBtn", !!q(w, "#aiVipReqBtn"));
    check("F2-RP-R1c thường Đóng vai: không vào được màn chọn tình huống", !q(w, "[data-rpscen]"));
    click(w, "#aiVipReqBtn"); await tick(400);
    check("F2-RP-R1d thường Đóng vai: bấm Yêu cầu VIP không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
    const w2 = loadWindow(); setState(w2, "regular");
    w2.eval("openLesson({type:'roleplayAI', track:'en'})");
    check("F2-RP-R1e thường mở thẳng roleplayAI: cổng VIP, không vào pick", appTxt(w2).includes("chỉ mở cho VIP") && !q(w2, "[data-rpscen]"));
  }
  {
    const w = loadWindow(); setState(w, "vip");
    /* PIN-B3 v304 S2: nhu G1a — khong con nut Dong vai AI trong Luyen tap; mo truc tiep bang openLesson. */
    w.eval("openLesson({type:'roleplayAI', track:'en'})");
    check("F2-RP-V1a VIP Đóng vai: vào được màn chọn tình huống", !!q(w, "[data-rpscen]"));
    q(w, "[data-rpscen]").click();
    check("F2-RP-V1b VIP Đóng vai: vào được buổi (ô gõ #rpType)", !!q(w, "#rpType"));
    const reached = await playRoleplayFull(w);
    check("F2-RP-V1c VIP Đóng vai: chơi trọn buổi tới được tóm tắt", reached);
    check("F2-RP-V1d VIP Đóng vai: tóm tắt có nút AI chấm 3 chiều #rpAiGo", !!q(w, "#rpAiGo"));
    click(w, "#rpAiGo"); await tick(400);
    check("F2-RP-V1e VIP Đóng vai: bấm AI chấm gọi ai-tutor mode chat đúng 1 lần", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 1 && w.__fetchCalls.filter(c => c.url.includes("ai-tutor"))[0].body.mode === "chat");
  }
  {
    // Nhập vai kịch bản KHÔNG AI (skillRoleplay) không bị chặn — khách vẫn mở được.
    const w = loadWindow(); setState(w, "guest");
    w.eval("go('practice')");
    /* SUA 13/12 v300 N4 (sua 14/12): nut Nhap vai kich ban [data-skillroleplay] o cum G3 bi park luc mo tab — mo cum truoc roi moi tim (do bang probe /tmp/probe_v270.js: mo G3 thi nut hien). */
    (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
    const btn = q(w, '[data-skillroleplay="0"]');
    check("F2-RP-G3a khách nhập vai kịch bản: nút mở còn", !!btn);
    if (btn) btn.click();
    check("F2-RP-G3b khách nhập vai kịch bản: mở được bài (không bị cổng AI chặn)", appTxt(w).includes("Nhập vai") && !appTxt(w).includes("chỉ mở cho VIP") && !q(w, "#chatGateToAccount"));
    check("F2-RP-G3c khách nhập vai kịch bản: không gọi ai-tutor", w.__fetchCalls.filter(c => c.url.includes("ai-tutor")).length === 0);
  }

  console.log("\n== TỔNG V270 GUEST AI F2: " + (total - fails) + " PASS / " + fails + " FAIL / " + total + " ==");
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
