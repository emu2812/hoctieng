/* v177: ELSA 11 — ĐÓNG VAI AI (1 tình huống + 5 câu hỏi tiếp nối + tóm tắt 3 chiều).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (tab Luyện tập → cụm G6 → thẻ Đóng vai AI →
   bấm nút thật, mở màn thật), assert tính THẤY ĐƯỢC của nút trước khi bấm.
   Kiểm: đủ 4 track cùng luồng; tình huống đúng khung + tự tạo + Surprise me
   ra tình huống khác; 5 câu hỏi đúng lượt không lặp; cổng VIP (không VIP →
   thông báo + Yêu cầu VIP, không nút AI, không gọi Gemini — đếm fetch;
   VIP → tóm tắt 3 chiều + TỐT + SỬA + câu đúng gợi ý; AI lỗi → báo lỗi rõ,
   buổi vẫn lưu); không mic → gõ lại + nút tiếp tục luôn mở; lịch sử lưu +
   xem lại được.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v177_elsa11.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function visible(w, sel) { const el = q(w, sel); return !!el && !el.hidden && el.style.display !== "none" && !!el.closest("#app"); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
const AI_REPLY = "TỪ VỰNG: Bạn dùng đúng từ vựng phỏng vấn, có từ deadline và report.\nNGỮ PHÁP: Câu có đủ chủ ngữ và động từ, thì hiện tại đơn dùng đúng.\nPHÁT ÂM: Máy nghe ra đúng hầu hết các từ, từ schedule nghe rõ.\nTỐT: \"I finished the report yesterday\" — thì quá khứ đơn dùng đúng.\nSỬA: \"I go to work yesterday\" — sai thì, phải dùng quá khứ — Sửa thành: I went to work yesterday.\nKHUYẾN NGHỊ: \"I am fine\" — nói chung chung, nên thêm chi tiết — Viết lại: I'm doing well, I just finished a big project.";
function loadWindow(withSR) {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  if (withSR) {
    w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
    w.__srTx = [];
    w.SpeechRecognition = function () {
      const self = this;
      this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
      this.start = function () { setTimeout(function () { const tx = w.__srTx.length ? w.__srTx.shift() : ""; if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] }); }, 0); };
      this.stop = function () {};
    };
    w.webkitSpeechRecognition = w.SpeechRecognition;
  }
  /* Stub fetch + supabase cho cổng AI (đếm số lần gọi = kiểm "không gọi Gemini"). */
  w.__fetchCalls = 0; w.__fetchMode = "ok"; w.__aiReply = AI_REPLY;
  w.fetch = function (url, opts) {
    w.__fetchCalls++;
    if (w.__fetchMode === "err") return Promise.resolve({ ok: false, status: 500, json: function () { return Promise.resolve({}); } });
    return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ reply: w.__aiReply }); } });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__RP_SCEN = ROLEPLAY_SCEN; window.__RP_GQ = ROLEPLAY_GENERIC_Q;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  return w;
}
/* PIN F2 v270 (01/12): cổng chặn khách/thường dùng Đóng vai AI từ cửa vào
   (renderRoleplayAI) — khách/thường không vào được màn chọn tình huống. land()
   mặc định chạy dưới quyền VIP (set CẢ user + vip — chỉ set vip mà không set
   user thì chatGateState vẫn tính là khách, cổng vẫn chặn). landGuest /
   landRegular giữ lại trạng thái khách/thường để viết lại các check tóm tắt
   không-VIP thành assert cổng. */
async function landAs(w, mode) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try {
    if (mode === "regular") w.eval("authState.authLoading=false; authState.user={id:'u1',email:'thuong@test.vn'}; authState.vip=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();");
    else if (mode === "guest") w.eval("authState.authLoading=false; authState.user=null; authState.vip=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();");
    else w.eval("authState.authLoading=false; authState.user={id:'u1',email:'vip@test.vn'}; authState.vip=true; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();");
  } catch (e) { console.log("LAND_ERR", e.message); }
  await wait(50);
}
async function land(w) { return landAs(w, "vip"); }
async function landGuest(w) { return landAs(w, "guest"); }
async function landRegular(w) { return landAs(w, "regular"); }
/* Mở thẻ Đóng vai AI ở cửa sổ cổng (khách/thường): trả về true nếu màn cổng
   hiện đúng trạng thái (khách → đăng nhập, thường → VIP), không vào pick. */
async function openRoleplayGate(w, track) {
  await switchTrack(w, track);
  await openTab(w, "practice");
  const ok = await openRoleplayCard(w, track);
  return ok;
}
async function switchTrack(w, t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await wait(60);
  const sw = w.document.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await wait(80);
}
async function openTab(w, tab) {
  /* v182: hang nut tren (#tabBar [data-tab]) da bo — mo tab bang nut thanh ben (#appSidebarNav .home-navbtn, theo HOME_NAV_MAP). */
  const btns = Array.from(w.document.querySelectorAll("#appSidebarNav .home-navbtn"));
  const b = btns.find(function (x) { try { return w.eval("HOME_NAV_MAP[" + x.dataset.homenav + "].target") === tab; } catch (e) { return false; } });
  if (b) b.click();
  await wait(80);
}
async function openCluster(w, g) {
  const cl = w.document.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await wait(60); }
  return cl;
}
async function openHiddenAncestors(w, el) {
  let n = el && el.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await wait(50); } }
    n = n.parentElement;
  }
}
async function openRoleplayCard(w, track) {
  /* PIN-B3 v304 S2: G6 da bo — the #roleplayAICard khong con render o tab
     Luyen tap (ham roleplayAICardEl van con nhung put(G6) khong con dich).
     Bai Dong vai AI van mo duoc bang goi truc tiep openLesson (giong
     specTutor o test_v129); cong VIP/khach van nam trong renderRoleplayAI. */
  w.eval("openLesson({ type: 'roleplayAI', track: '" + track + "' })");
  await wait(80);
  const t = appTxt(w);
  return t.indexOf("Chọn tình huống") >= 0 || t.indexOf("cần đăng nhập") >= 0 || t.indexOf("chỉ mở cho VIP") >= 0;
}
function scen(w, track, i) { return w.__RP_SCEN[track][i]; }
async function answerCurrent(w, text, viaSend) {
  const ta = q(w, "#rpType");
  if (!ta) return false;
  ta.value = text;
  if (viaSend) { const s = q(w, "#rpSendType"); if (!s) return false; s.click(); await wait(60); }
  const nx = q(w, "#rpNext");
  if (!nx) return false;
  nx.click();
  await wait(80);
  return true;
}
async function runFullSession(w, track, answers) {
  /* Đang ở màn chọn tình huống: bấm tình huống 0 rồi trả lời 5 câu. */
  const b0 = q(w, '[data-rpscen="0"]');
  if (!b0) return "no-scen0";
  b0.click(); await wait(80);
  for (let i = 0; i < 5; i++) {
    const ok = await answerCurrent(w, answers[i], i === 0);
    if (!ok) return "no-answer@" + i;
  }
  return "ok";
}

(async function () {
  const w = loadWindow(true);
  check("C0 EVAL_OK (không lỗi cú pháp khi nạp window)", w.__evalErr === "", w.__evalErr);
  check("C1 sw.js CACHE_VERSION là ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("C2 không có chuỗi cấm QT-09 trong index.html", fs.readFileSync(path.join(DIR, "index.html"), "utf8").indexOf("Wav2Vec"+"2") < 0);

  /* ---------- DỮ LIỆU TÌNH HUỐNG ---------- */
  const tracks = ["en", "zh", "tc", "tp"];
  let dataOk = true, dataWhy = "";
  try {
    tracks.forEach(function (t) {
      const arr = w.__RP_SCEN[t];
      if (!arr || arr.length !== 6) { dataOk = false; dataWhy += t + ": " + (arr ? arr.length : "none") + " tình huống; "; return; }
      const titles = new Set();
      arr.forEach(function (s, i) {
        if (!s.title || titles.has(s.title)) { dataOk = false; dataWhy += t + "#" + i + " tiêu đề trùng/trống; "; }
        titles.add(s.title);
        if (!s.q || s.q.length !== 5) { dataOk = false; dataWhy += t + "#" + i + " không đủ 5 câu hỏi; "; return; }
        s.q.forEach(function (qq, j) {
          if (!qq.t || !qq.vi || !qq.hint) { dataOk = false; dataWhy += t + "#" + i + " q" + j + " thiếu t/vi/hint; "; }
          if (t === "zh" && !qq.py) { dataOk = false; dataWhy += t + "#" + i + " q" + j + " thiếu py; "; }
          if (t === "tp" && !qq.rr) { dataOk = false; dataWhy += t + "#" + i + " q" + j + " thiếu rr; "; }
        });
        if (!s.setting || !s.you || !s.partner || !s.goal || !s.tip) { dataOk = false; dataWhy += t + "#" + i + " thiếu trường bối cảnh; "; }
      });
      const gq = w.__RP_GQ[t];
      if (!gq || gq.length !== 5 || !gq.every(function (g) { return g.t && g.vi; })) { dataOk = false; dataWhy += t + ": câu hỏi chung thiếu; "; }
    });
  } catch (e) { dataOk = false; dataWhy = "exception: " + e.message; }
  check("C3 ROLEPLAY_SCEN đủ 4 track × 6 tình huống × 5 câu hỏi (ZH có py, TP có rr)", dataOk, dataWhy);
  const enTitles = w.__RP_SCEN.en.map(function (s) { return s.title; }).join(" ");
  check("C4 khung EN có phỏng vấn/họp", /Phỏng vấn|Họp/.test(enTitles), enTitles);
  const zhTitles = w.__RP_SCEN.zh.map(function (s) { return s.title; }).join(" ");
  check("C5 khung ZH có giao tiếp đời sống HSKK", /Khám bệnh|Hỏi đường|Thuê nhà/.test(zhTitles), zhTitles);
  const tcTitles = w.__RP_SCEN.tc.map(function (s) { return s.title; }).join(" ");
  check("C6 khung TC có công sở TOEIC", /Đặt phòng họp|Đón khách|Báo cáo/.test(tcTitles), tcTitles);
  const tpTitles = w.__RP_SCEN.tp.map(function (s) { return s.title; }).join(" ");
  check("C7 khung TP có TOPIK", /Phỏng vấn|Mua sắm|Gọi món/.test(tpTitles), tpTitles);

  await land(w);

  /* ---------- EN: luồng đầy đủ + Surprise + tự tạo + lịch sử ---------- */
  await switchTrack(w, "en");
  await openTab(w, "practice");
  await openCluster(w, "G6"); /* SUA 13/12 v300 N4: the Dong vai AI o cum G6 bi park luc mo tab. */
  check("E1 (S2) tab Luyen tap EN KHONG con G6 / the Dong vai AI; bai van mo duoc qua openLesson + co link AI sang tab Native", !q(w, "#roleplayAICarden") && !q(w, '[data-g6="G6"]') && !!q(w, "#s2AiLink"), appTxt(w).slice(0, 120));
  const openedEn = await openRoleplayCard(w, "en");
  check("E2 bấm thẻ Đóng vai AI mở màn chọn tình huống EN", openedEn && appTxt(w).includes("Chọn tình huống"), appTxt(w).slice(0, 150));
  check("E3 màn chọn hiện đủ 6 tình huống EN", tracks.length && qa(w, "[data-rpscen]").length === 6, "n=" + qa(w, "[data-rpscen]").length);
  check("E4 có nút Surprise me + Tự tạo tình huống", !!q(w, "#rpSurprise") && !!q(w, "#rpCustomNew"));
  /* Surprise me 2 lần phải ra tình huống khác nhau. */
  q(w, "#rpSurprise").click(); await wait(80);
  const sTitle1 = appTxt(w).match(/Mục tiêu: ([^]+?)💡/) ? appTxt(w) : "";
  const firstScenTitle = w.eval("curLesson && curLesson.rpScen && curLesson.rpScen.title") || "";
  check("E5 Surprise me mở được 1 buổi đóng vai", !!firstScenTitle && appTxt(w).includes("Câu hỏi 1/5"), firstScenTitle);
  await w.eval("curLesson = null; render();"); await wait(60);
  await openTab(w, "practice"); await openRoleplayCard(w, "en");
  q(w, "#rpSurprise").click(); await wait(80);
  const secondScenTitle = w.eval("curLesson && curLesson.rpScen && curLesson.rpScen.title") || "";
  check("E6 Surprise me lần 2 ra tình huống khác lần 1", !!secondScenTitle && secondScenTitle !== firstScenTitle, firstScenTitle + " vs " + secondScenTitle);
  /* Về màn chọn, chạy trọn 1 buổi bằng gõ + nút Gửi + nút Tiếp theo. */
  await w.eval("curLesson = null; render();"); await wait(60);
  await openTab(w, "practice"); await openRoleplayCard(w, "en");
  const q1t = scen(w, "en", 0).q[0].t;
  check("E7 màn chọn hiện tình huống 0 đúng tiêu đề", appTxt(w).includes(scen(w, "en", 0).title));
  const r1 = await runFullSession(w, "en", [
    "I finished the report yesterday and sent it to my manager.",
    "I usually start by checking emails and making a to-do list.",
    "Yes, I worked part-time at a coffee shop last summer.",
    "I am good at working with people and learning new tools quickly.",
    "Thank you for your time, I look forward to hearing from you."
  ]);
  check("E8 chạy trọn 5 câu hỏi EN (gõ + Gửi + Tiếp theo)", r1 === "ok", r1);
  check("E9 tóm tắt EN hiện toàn văn buổi đóng vai", appTxt(w).includes("Toàn văn buổi đóng vai") && appTxt(w).includes("I finished the report yesterday"));
  /* PIN F2 v270: tóm tắt không-VIP không còn tới được qua giao diện (cổng chặn
     Đóng vai AI từ cửa vào) — E10/E11/E12 viết lại thành assert cổng trên cửa
     sổ khách/thường riêng, giữ nguyên ý đồ "không-VIP không được AI chấm".
     Cửa sổ chính w vẫn là VIP nên luồng EN tiếp tục bình thường sau đó. */
  let wGateGuest = null, wGateReg = null;
  {
    wGateGuest = loadWindow(true);
    await landGuest(wGateGuest);
    await openRoleplayGate(wGateGuest, "en");
    check("E10 khách: Đóng vai AI ra màn cổng đăng nhập, không vào được màn chọn tình huống (PIN F2: thay check tóm tắt không-VIP)", appTxt(wGateGuest).includes("cần đăng nhập") && !!q(wGateGuest, "#chatGateToAccount") && !q(wGateGuest, "[data-rpscen]") && !q(wGateGuest, "#rpType") && !q(wGateGuest, "#rpAiGo"), appTxt(wGateGuest).slice(0, 150));
  }
  {
    wGateReg = loadWindow(true);
    await landRegular(wGateReg);
    await openRoleplayGate(wGateReg, "en");
    check("E11 thường chưa VIP: Đóng vai AI ra màn cổng VIP + nút Yêu cầu VIP, không vào được buổi, không gọi Gemini (PIN F2: thay check tóm tắt không-VIP)", appTxt(wGateReg).includes("chỉ mở cho VIP") && !!q(wGateReg, "#aiVipReqBtn") && !q(wGateReg, "[data-rpscen]") && !q(wGateReg, "#rpAiGo") && wGateReg.__fetchCalls === 0, "fetchCalls=" + wGateReg.__fetchCalls);
  }
  {
    const b = q(wGateGuest, "#chatGateToAccount");
    if (b) b.click(); await wait(80);
    check("E12 khách bấm Sang thẻ Tài khoản ở màn cổng: về tab Của tôi có thẻ Tài khoản (PIN F2: thay check 3 ô tự đối chiếu không-VIP — ô này không còn tới được)", !!q(wGateGuest, "#accCard"));
  }
  check("E13 buổi EN đã lưu vào lịch sử (1 buổi, 5 lượt)", w.eval("state.roleplayLog && state.roleplayLog.length") === 1 && w.eval("state.roleplayLog[0].turns.length") === 5, "log=" + w.eval("state.roleplayLog && state.roleplayLog.length"));
  check("E14 xong buổi được +10 XP", w.eval("state.xp") >= 10, "xp=" + w.eval("state.xp"));
  /* Tự tạo tình huống: form điền sẵn 5 câu hỏi chung, lưu xong mở buổi mới. */
  q(w, "#rpAgain").click(); await wait(80);
  q(w, "#rpCustomNew").click(); await wait(80);
  check("E15 form tự tạo hiện đủ 5 câu hỏi mẫu", [0, 1, 2, 3, 4].every(function (i) { const el = q(w, "#rpCQ" + i); return el && el.value.trim().length > 0; }));
  const ct = q(w, "#rpCTitle"); ct.value = "Hỏi mua vé tàu";
  q(w, "#rpCSave").click(); await wait(80);
  check("E16 lưu tình huống tự tạo xong mở buổi với đúng tiêu đề", appTxt(w).includes("Hỏi mua vé tàu") && appTxt(w).includes("Câu hỏi 1/5"), appTxt(w).slice(0, 150));
  check("E17 tình huống tự tạo đã lưu (tối đa 10)", w.eval("state.roleplayCustom && state.roleplayCustom.en && state.roleplayCustom.en.length") === 1);
  /* Kết thúc buổi sớm sau 1 câu trả lời. */
  await answerCurrent(w, "I want to buy a ticket to Hanoi tomorrow morning.", true);
  q(w, "#rpEnd").click(); await wait(80);
  check("E18 nút Kết thúc buổi sau 1 câu → tóm tắt, buổi vẫn lưu", appTxt(w).includes("Toàn văn buổi đóng vai") && w.eval("state.roleplayLog.length") === 2, "log=" + w.eval("state.roleplayLog.length"));
  /* Lịch sử: về màn chọn, mở buổi cũ xem lại. */
  q(w, "#rpAgain").click(); await wait(80);
  check("E19 màn chọn hiện mục Buổi đã luyện (2)", appTxt(w).includes("Buổi đã luyện (2)"));
  const histDet = qa(w, "details.card").find(function (d) { return (d.textContent || "").includes("Buổi đã luyện"); });
  if (histDet && !histDet.open) { const sm = histDet.querySelector(":scope > summary"); if (sm) sm.click(); await wait(60); }
  check("E20 có nút Xem lại buổi cũ", !!q(w, '[data-rphist="0"]'));
  q(w, '[data-rphist="0"]').click(); await wait(80);
  check("E21 xem lại buổi cũ hiện toàn văn + nút về", appTxt(w).includes("Toàn văn buổi đóng vai") && !!q(w, "#rpHistBack"));
  q(w, "#rpHistBack").click(); await wait(80);
  check("E22 nút về đưa lại màn chọn tình huống", appTxt(w).includes("Chọn tình huống"));

  /* ---------- ZH: bỏ qua câu + Kết thúc khi chưa trả lời thì ở lại ---------- */
  await switchTrack(w, "zh");
  await openTab(w, "practice");
  await openCluster(w, "G6"); /* SUA 13/12 v300 N4: the Dong vai AI o cum G6 bi park luc mo tab. */
  check("Z1 (S2) tab Luyen tap ZH KHONG con G6 / the Dong vai AI", !q(w, "#roleplayAICardzh") && !q(w, '[data-g6="G6"]'));
  await openRoleplayCard(w, "zh");
  check("Z2 màn chọn ZH đủ 6 tình huống", qa(w, "[data-rpscen]").length === 6);
  q(w, '[data-rpscen="0"]').click(); await wait(80);
  check("Z3 câu hỏi ZH hiện pinyin + dịch Việt", appTxt(w).includes(scen(w, "zh", 0).q[0].py) && appTxt(w).includes(scen(w, "zh", 0).q[0].vi));
  q(w, "#rpEnd").click(); await wait(80);
  check("Z4 Kết thúc khi chưa trả lời câu nào → vẫn ở câu 1 (toast + ở lại)", appTxt(w).includes("Câu hỏi 1/5"));
  const nxZh = q(w, "#rpNext");
  check("Z5 nút Câu tiếp theo luôn mở (bỏ qua câu vẫn sang được)", !!nxZh && visible(w, "#rpNext"));
  nxZh.click(); await wait(80);
  check("Z6 bỏ qua câu 1 vẫn sang câu 2 đúng lượt, không lặp", appTxt(w).includes("Câu hỏi 2/5") && appTxt(w).includes(scen(w, "zh", 0).q[1].t));
  for (let i = 1; i < 5; i++) { await answerCurrent(w, "我喜欢学中文，因为很有意思。", false); }
  check("Z7 tóm tắt ZH hiện toàn văn, buổi lưu (câu 1 bỏ qua)", appTxt(w).includes("Toàn văn buổi đóng vai") && appTxt(w).includes("(bỏ qua — chưa trả lời)") && w.eval("state.roleplayLog.length") === 3, "log=" + w.eval("state.roleplayLog.length"));
  /* PIN F2 v270: Z8 viết lại thành assert cổng (thường, ZH) — tóm tắt ZH
     không-VIP không còn tới được; giữ ý đồ "không-VIP không được AI chấm". */
  {
    const wG = loadWindow(true);
    await landRegular(wG);
    await openRoleplayGate(wG, "zh");
    check("Z8 thường chưa VIP: Đóng vai AI ZH ra màn cổng VIP + nút Yêu cầu VIP, không vào được buổi, không gọi Gemini (PIN F2: thay check tóm tắt ZH không-VIP)", appTxt(wG).includes("chỉ mở cho VIP") && !!q(wG, "#aiVipReqBtn") && !q(wG, "[data-rpscen]") && !q(wG, "#rpAiGo") && wG.__fetchCalls === 0, "fetchCalls=" + wG.__fetchCalls);
  }

  /* ---------- TC: trọn buổi công sở ---------- */
  await switchTrack(w, "tc");
  await openTab(w, "practice");
  await openCluster(w, "G6"); /* SUA 13/12 v300 N4: the Dong vai AI o cum G6 bi park luc mo tab. */
  check("T1 (S2) tab Luyen tap TC KHONG con G6 / the Dong vai AI", !q(w, "#roleplayAICardtc") && !q(w, '[data-g6="G6"]'));
  await openRoleplayCard(w, "tc");
  const rTc = await runFullSession(w, "tc", [
    "Good morning, everyone. I am Linh from the sales team.",
    "Yes, I booked the meeting room for 10 o'clock.",
    "The client will arrive at 2 p.m. and we will welcome them at the lobby.",
    "I will send the report to you before Friday.",
    "Thank you for calling, I will check and call you back."
  ]);
  check("T2 chạy trọn 5 câu hỏi TC đúng lượt", rTc === "ok", rTc);
  /* PIN F2 v270: T3 tách làm 2 — phần "buổi lưu" vẫn kiểm được dưới VIP (tóm tắt
     VIP có nút AI chấm thay cho "không nút AI"); phần cổng viết lại thành
     assert cổng (thường, TC). */
  check("T3 tóm tắt TC VIP có nút AI chấm + buổi lưu (PIN F2: thay 'không VIP')", appTxt(w).includes("Toàn văn buổi đóng vai") && !!q(w, "#rpAiGo") && w.eval("state.roleplayLog.length") === 4, "log=" + w.eval("state.roleplayLog.length") + " fetch=" + w.__fetchCalls);
  {
    const wG = loadWindow(true);
    await landRegular(wG);
    await openRoleplayGate(wG, "tc");
    check("T3g thường chưa VIP: Đóng vai AI TC ra màn cổng VIP, không vào được buổi, không gọi Gemini (PIN F2)", appTxt(wG).includes("chỉ mở cho VIP") && !!q(wG, "#aiVipReqBtn") && !q(wG, "[data-rpscen]") && !q(wG, "#rpAiGo") && wG.__fetchCalls === 0, "fetchCalls=" + wG.__fetchCalls);
  }

  /* ---------- TP: VIP — AI chấm 3 chiều + AI lỗi + xem lại buổi có AI ---------- */
  /* PIN F2 v270: land() đã set VIP (CẢ user + vip) nên dòng này chỉ nhắc lại
     cho rõ — KHÔNG được chỉ set vip=true mà thiếu user (bẫy F2 §7). */
  await w.eval("authState.user={id:'u1',email:'vip@test.vn'}; authState.vip = true;");
  await switchTrack(w, "tp");
  await openTab(w, "practice");
  await openCluster(w, "G6"); /* SUA 13/12 v300 N4: the Dong vai AI o cum G6 bi park luc mo tab. */
  check("P1 (S2) tab Luyen tap TP KHONG con G6 / the Dong vai AI", !q(w, "#roleplayAICardtp") && !q(w, '[data-g6="G6"]'));
  await openRoleplayCard(w, "tp");
  const rTp = await runFullSession(w, "tp", [
    "안녕하세요, 저는 링입니다. 만나서 반갑습니다.",
    "저는 하노이에서 왔습니다.",
    "지하철역은 이쪽으로 가면 됩니다.",
    "이 옷은 얼마예요?",
    "감사합니다. 내일 다시 오겠습니다."
  ]);
  check("P2 chạy trọn 5 câu hỏi TP đúng lượt", rTp === "ok", rTp);
  check("P3 VIP: có nút AI chấm 3 chiều, không còn thông báo khóa", !!q(w, "#rpAiGo") && !appTxt(w).includes("chỉ mở cho VIP"));
  const fcBefore = w.__fetchCalls;
  q(w, "#rpAiGo").click(); await wait(400);
  check("P4 VIP: bấm AI chấm gọi đúng 1 lần ai-tutor", w.__fetchCalls === fcBefore + 1, "fetchCalls=" + w.__fetchCalls);
  check("P5 VIP: tóm tắt đủ 3 chiều (từ vựng, ngữ pháp, phát âm)", appTxt(w).includes("Từ vựng:") && appTxt(w).includes("Ngữ pháp:") && appTxt(w).includes("Phát âm:"));
  check("P6 VIP: có PHẦN ỔN + điểm sửa + câu đúng gợi ý (Sửa thành:)", appTxt(w).includes("PHẦN ỔN") && appTxt(w).includes("PHẦN CẦN SỬA") && appTxt(w).includes("Sửa thành:") && appTxt(w).includes("NÓI HAY HƠN"));
  check("P7 VIP: tóm tắt AI đã lưu vào buổi trong lịch sử", w.eval("state.roleplayLog[0] && state.roleplayLog[0].ai && state.roleplayLog[0].ai.full") === true);
  /* AI lỗi: đổi fetch sang lỗi rồi bấm Chấm lại. */
  w.__fetchMode = "err";
  q(w, "#rpAiAgain").click(); await wait(400);
  check("P8 AI lỗi: báo lỗi rõ, toàn văn buổi vẫn còn, buổi vẫn lưu", /lỗi|thử lại/i.test(appTxt(w)) && appTxt(w).includes("Toàn văn buổi đóng vai") && w.eval("state.roleplayLog.length") === 5, appTxt(w).slice(0, 200));
  w.__fetchMode = "ok";
  /* Xem lại buổi TP có AI từ lịch sử. */
  q(w, "#rpAgain").click(); await wait(80);
  const histDet2 = qa(w, "details.card").find(function (d) { return (d.textContent || "").includes("Buổi đã luyện"); });
  if (histDet2 && !histDet2.open) { const sm = histDet2.querySelector(":scope > summary"); if (sm) sm.click(); await wait(60); }
  q(w, '[data-rphist="0"]').click(); await wait(80);
  check("P9 xem lại buổi TP hiện tóm tắt AI đã lưu", appTxt(w).includes("AI chấm 3 chiều") && appTxt(w).includes("PHẦN ỔN"));

  /* ---------- KHÔNG MIC: gõ lại + nút tiếp tục luôn mở ---------- */
  const w2 = loadWindow(false);
  check("M0 cửa sổ không mic nạp OK", w2.__evalErr === "", w2.__evalErr);
  await land(w2);
  await switchTrack(w2, "en");
  await openTab(w2, "practice");
  await openRoleplayCard(w2, "en");
  q(w2, '[data-rpscen="0"]').click(); await wait(80);
  check("M1 không mic: hiện ghi chú gõ lại thay vì bắt bấm mic", appTxt(w2).includes("không có mic"));
  check("M2 không mic: nút Câu tiếp theo luôn mở", !!q(w2, "#rpNext") && visible(w2, "#rpNext"));
  const okNoMic = await answerCurrent(w2, "I would like to introduce myself to the team.", false);
  check("M3 không mic: gõ câu trả lời rồi sang câu 2 được", okNoMic && appTxt(w2).includes("Câu hỏi 2/5"));

  console.log("==== TONG: PASS " + (total - fails) + " / FAIL " + fails + " / TOTAL " + total + " ====");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_CRASH " + (e && e.stack || e)); process.exit(2); });