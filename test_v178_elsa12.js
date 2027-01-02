/* v178: ELSA 12 — BÁO CÁO NÓI DÀI 5 CHIỀU (đính vào tóm tắt đóng vai AI v177).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (tab Luyện tập → cụm G6 → thẻ Đóng vai AI →
   chạy trọn buổi → tóm tắt → báo cáo 5 chiều), assert tính THẤY ĐƯỢC trước khi bấm.
   Kiểm: (a) đủ 4 track đều có báo cáo 5 chiều đúng 5 tên + mẹo 1 câu/chiều;
   (b) band/CEFR dự đoán kèm "chỉ để tham khảo"; (c) Rephrase ra câu đúng hơn;
   (d) bấm từ trong transcript hiện phản hồi theo chiều; (e) WPM đo thật khớp
   transcript + thời gian (chuẩn 100–140, ngoài chuẩn ghi chậm/nhanh);
   (f) Word Stress là chỉ số riêng trong phát âm (tra kho); (g) ghi rõ AI chưa
   chấm được Coherence/Interaction; (h) cổng VIP 2 chiều + AI lỗi; (i) máy
   không mic → gõ lại vẫn xem báo cáo phần gõ, chiều phát âm/ngữ điệu ghi rõ
   cần mic; (j) lịch sử báo cáo lưu + xem lại được.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v178_elsa12.js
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
const AI_REPLY_3 = "TỪ VỰNG: Bạn dùng đúng từ vựng phỏng vấn, có từ deadline và report.\nNGỮ PHÁP: Câu có đủ chủ ngữ và động từ, thì hiện tại đơn dùng đúng.\nPHÁT ÂM: Máy nghe ra đúng hầu hết các từ, từ schedule nghe rõ.\nTỐT: \"I finished the report yesterday\" — thì quá khứ đơn dùng đúng.\nSỬA: \"I go to work yesterday\" — sai thì, phải dùng quá khứ — Sửa thành: I went to work yesterday.\nKHUYẾN NGHỊ: \"I am fine\" — nói chung chung, nên thêm chi tiết — Viết lại: I'm doing well, I just finished a big project.";
const AI_REPLY_5 = "PHÁT ÂM: cần sửa — Đọc chậm lại các từ đa âm tiết như manager và yesterday, nhấn đúng âm tiết đầu.\nNGỮ ĐIỆU: tốt — Giọng lên xuống tự nhiên ở cuối câu hỏi.\nTRÔI CHẢY: tốt — Nói liền mạch, ít ngập ngừng.\nNGỮ PHÁP: cần sửa — Chú ý thì quá khứ đơn khi kể việc đã xong.\nTỪ VỰNG: tốt — Dùng đúng từ công sở như report và manager.\nBAND DỰ ĐOÁN: 6,5\nCEFR: B2\nTỐT: \"I finished the report yesterday\" — thì quá khứ đơn dùng đúng.\nSỬA: \"I go to work yesterday\" — sai thì, phải dùng quá khứ — Sửa thành: I went to work yesterday.\nKHUYẾN NGHỊ: \"I am fine\" — nói chung chung, nên thêm chi tiết — Viết lại: I'm doing well, I just finished a big project.";
const REPHRASE_REPLY = "VIẾT LẠI: I finished the report yesterday and sent it to my manager right away.\nVÌ SAO: Thêm \"right away\" cho tự nhiên hơn, giữ nguyên ý.";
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
  /* Stub fetch + supabase cho cổng AI (đếm số lần gọi = kiểm "không gọi Gemini").
     Phân biệt 3 loại gọi theo nội dung message: 5 chiều / Rephrase / 3 chiều. */
  w.__fetchCalls = 0; w.__fetchMode = "ok"; w.__fetch5 = 0; w.__fetchRe = 0; w.__fetch3 = 0;
  w.fetch = function (url, opts) {
    w.__fetchCalls++;
    if (w.__fetchMode === "err") return Promise.resolve({ ok: false, status: 500, json: function () { return Promise.resolve({}); } });
    let msg = "";
    try { msg = JSON.parse(opts.body).message || ""; } catch (e) {}
    if (msg.indexOf("5 chiều") >= 0) { w.__fetch5++; return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ reply: AI_REPLY_5 }); } }); }
    if (msg.indexOf("Viết lại câu") >= 0) { w.__fetchRe++; return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ reply: REPHRASE_REPLY }); } }); }
    w.__fetch3++;
    return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ reply: AI_REPLY_3 }); } });
  };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__RP_SCEN = ROLEPLAY_SCEN;");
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
/* Mở thẻ Đóng vai AI ở cửa sổ cổng (khách/thường): bấm nút vào, màn cổng hiện. */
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
async function answerViaMic(w, text) {
  /* Gõ SR giả: đặt transcript rồi bấm 🎤, đợi onresult, bấm Tiếp theo. */
  w.__srTx = [text];
  const rec = q(w, "#rpRec");
  if (!rec) return "no-rec";
  rec.click(); await wait(80);
  const nx = q(w, "#rpNext");
  if (!nx) return "no-next";
  nx.click(); await wait(80);
  return "ok";
}
async function runFullSession(w, track, answers) {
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

  /* ---------- Kiểm hàm đo/thống kê/stress trực tiếp (đơn vị thật) ---------- */
  let u = null;
  try {
    u = w.eval("({ st: rpSpeech5Stats('en', [{answer:'I finished the report yesterday and sent it to my manager.', via:'mic', secs:6},{answer:'I usually start by checking emails and making a to-do list.', via:'mic', secs:6},{answer:'', via:'skip'}]), stress: rpSpeech5Stress('en', 'I finished the report yesterday and sent it to my manager'), zh: rpSpeech5Stress('zh', '我喜欢学中文，遽然觉得很有意思'), tp: rpSpeech5Stress('tp', '이것은 가족입니다'), tc: rpSpeech5Stress('tc', 'We reached an agreement yesterday and signed the contract') })");
  } catch (e) { u = { err: e.message }; }
  check("U1 rpSpeech5Stats: 22 từ / 12 giây → WPM 110 đúng chuẩn", !!(u && u.st && u.st.words === 22 && u.st.wpm === 110 && /đúng chuẩn/.test(u.st.verdict || "")), JSON.stringify(u && u.st));
  check("U2 Word Stress EN tra kho: manager/yesterday đa âm tiết, trọng âm âm tiết 1", !!(u && u.stress && u.stress.multi.some(function (x) { return x.word === "manager" && x.stressedIdx === 0; }) && u.stress.multi.some(function (x) { return x.word === "yesterday" && x.stressedIdx === 0; })), JSON.stringify(u && u.stress && u.stress.multi));
  check("U3 Word Stress ZH tra pinyin: 我 (wǒ) + 喜欢 (xǐhuan) + 中文 (zhōngwén) có trong kho; 遽然 chưa có trong kho (tách thành 遽/然, ghi rõ, không bịa) (SUA 29/12 v327: 骤然 đã có thẻ HSK7, đổi sang 遽然 — tu + ca 2 chu deu vang trong kho) (SUA 18/11 v219: 中文 đã có thẻ đợt 07, đổi từ vắng sang 因为; SUA 19/11 v220: 因为 đã có thẻ HSK2 mới, đổi ví dụ sang 突然 — vẫn vắng trong kho; SUA 19/11 v221: 突然 đã có thẻ HSK3 mới, đổi ví dụ sang 猛然 — vẫn vắng trong kho; SUA 20/11 v224: 猛 đã có thẻ đơn HSK6 mới (idx 451), đổi ví dụ sang 骤然 (cấp 7 trong hsk30.csv, vẫn vắng trong kho)", !!(u && u.zh && u.zh.items.some(function (x) { return x.word === "我" && x.found && x.py === "wǒ"; }) && u.zh.items.some(function (x) { return x.word === "喜欢" && x.found && /xǐ/.test(x.py || ""); }) && u.zh.items.some(function (x) { return x.word === "中文" && x.found && x.py === "zhōngwén"; }) && u.zh.items.some(function (x) { return x.word === "遽" && !x.found; })), JSON.stringify(u && u.zh && u.zh.items));
  check("U4 Word Stress TP tra RR: '가족입니다' bóc ra gốc 가족 có RR gajok", !!(u && u.tp && u.tp.items.some(function (x) { return x.word === "가족" && x.found && x.rr === "gajok"; })), JSON.stringify(u && u.tp && u.tp.items));
  check("U5 Word Stress TC tra kho: agreement/contract đa âm tiết", !!(u && u.tc && u.tc.multi.some(function (x) { return x.word === "agreement"; }) && u.tc.multi.some(function (x) { return x.word === "contract"; })), JSON.stringify(u && u.tc && u.tc.multi));
  let p5 = null;
  try { p5 = w.eval("parseSpeech5Reply(" + JSON.stringify(AI_REPLY_5) + ")"); } catch (e) { p5 = { err: e.message }; }
  check("U6 parseSpeech5Reply: đủ 5 chiều + band 6,5 + CEFR B2 + full", !!(p5 && p5.full && p5.band === 6.5 && p5.cefr === "B2" && p5.dims.pron && p5.dims.inton && p5.dims.flu && p5.dims.gram && p5.dims.lex), JSON.stringify(p5 && { full: p5.full, band: p5.band, cefr: p5.cefr }));

  await land(w);

  /* ---------- EN: buổi gõ, không VIP ---------- */
  await switchTrack(w, "en");
  await openTab(w, "practice");
  await openRoleplayCard(w, "en");
  const r1 = await runFullSession(w, "en", [
    "I finished the report yesterday and sent it to my manager.",
    "I usually start by checking emails and making a to-do list.",
    "Yes, I worked part-time at a coffee shop last summer.",
    "I am good at working with people and learning new tools quickly.",
    "Thank you for your time, I look forward to hearing from you."
  ]);
  check("E1 chạy trọn 5 câu hỏi EN (gõ)", r1 === "ok", r1);
  const t1 = appTxt(w);
  check("E2 tóm tắt EN có khối Báo cáo nói dài 5 chiều", t1.includes("Báo cáo nói dài 5 chiều"));
  check("E3 ghi rõ AI chưa chấm được Coherence/Interaction", t1.includes("Coherence") && t1.includes("Interaction"));
  check("E4 ghi rõ điểm/band chỉ là hướng dẫn luyện, không phải điểm thi", t1.includes("không phải điểm thi"));
  check("E5 bài gõ: tốc độ chưa đo được + chiều phát âm/ngữ điệu cần mic", t1.includes("chưa đo được") && t1.includes("cần mic mới chấm được"));
  /* PIN F2 v270: E6/E7 viết lại thành assert cổng trên cửa sổ khách/thường
     riêng — tóm tắt không-VIP (5 ô tự đối chiếu + nút Yêu cầu VIP trong tóm
     tắt) không còn tới được qua giao diện; giữ ý đồ "không-VIP không được AI
     chấm 5 chiều". Khối báo cáo 5 chiều (tiêu đề/mẹo/Coherence/Interaction)
     là phần chung VIP + không-VIP nên vẫn kiểm ở E2-E5 dưới VIP. */
  {
    const wG = loadWindow(true);
    await landGuest(wG);
    await openRoleplayGate(wG, "en");
    check("E6 khách: Đóng vai AI ra màn cổng đăng nhập, không vào được buổi, không gọi Gemini (PIN F2: thay check 5 ô tự đối chiếu không-VIP)", appTxt(wG).includes("cần đăng nhập") && !!q(wG, "#chatGateToAccount") && !q(wG, "[data-rpscen]") && !q(wG, "#rpS5Go") && wG.__fetchCalls === 0, "fetchCalls=" + wG.__fetchCalls);
  }
  {
    const wG = loadWindow(true);
    await landRegular(wG);
    await openRoleplayGate(wG, "en");
    check("E7 thường chưa VIP: Đóng vai AI ra màn cổng VIP + nút Yêu cầu VIP, không vào được buổi, không gọi Gemini (PIN F2: thay check tóm tắt không-VIP)", appTxt(wG).includes("chỉ mở cho VIP") && !!q(wG, "#aiVipReqBtn") && !q(wG, "[data-rpscen]") && !q(wG, "#rpS5Go") && wG.__fetchCalls === 0, "fetchCalls=" + wG.__fetchCalls);
  }
  check("E8 transcript có nút bấm từng từ (manager, yesterday)", !!q(w, '[data-rps5word="manager"]') && !!q(w, '[data-rps5word="yesterday"]'));
  check("E9 khối Trọng âm từ hiện + manager có dấu trọng âm ●", t1.includes("Trọng âm từ") && t1.includes("manager") && t1.includes("●"));
  check("E10 buổi gõ đủ 54 từ → không hiện ghi chú 'còn ngắn'", !t1.includes("còn ngắn"));
  /* Bấm từ khi chưa có AI → phản hồi "chưa có nhận xét AI". */
  q(w, '[data-rps5word="manager"]').click(); await wait(80);
  check("E11 bấm từ manager → chi tiết từ + câu chứa từ + chưa có nhận xét AI", appTxt(w).includes("Từ “manager”") && appTxt(w).includes("Chưa có nhận xét AI"));

  /* ---------- EN: VIP — AI chấm 5 chiều + Rephrase ---------- */
  /* PIN F2 v270: land() đã set VIP (CẢ user + vip) nên dòng này chỉ nhắc lại
     cho rõ — KHÔNG được chỉ set vip=true mà thiếu user (bẫy F2 §7). */
  await w.eval("authState.user={id:'u1',email:'vip@test.vn'}; authState.vip = true;");
  await w.eval("curLesson = null; render();"); await wait(60);
  await openTab(w, "practice"); await openRoleplayCard(w, "en");
  const r2 = await runFullSession(w, "en", [
    "I finished the report yesterday and sent it to my manager.",
    "I usually start by checking emails and making a to-do list.",
    "Yes, I worked part-time at a coffee shop last summer.",
    "I am good at working with people and learning new tools quickly.",
    "Thank you for your time, I look forward to hearing from you."
  ]);
  check("V1 chạy trọn buổi EN thứ 2 (VIP)", r2 === "ok", r2);
  check("V2 VIP: có nút AI chấm 5 chiều, không còn thông báo khóa", !!q(w, "#rpS5Go") && !appTxt(w).includes("chỉ mở cho VIP"));
  const fc5 = w.__fetch5;
  q(w, "#rpS5Go").click(); await wait(400);
  check("V3 VIP: bấm AI chấm 5 chiều gọi đúng 1 lần ai-tutor (mode speaking)", w.__fetch5 === fc5 + 1 && w.__fetchCalls === fc5 + w.__fetch3 + w.__fetchRe + 1, "fetch5=" + w.__fetch5 + " total=" + w.__fetchCalls);
  const t2 = appTxt(w);
  check("V4 VIP: đủ 5 chiều đúng 5 tên + mẹo 1 câu mỗi chiều", ["Phát âm:", "Ngữ điệu:", "Trôi chảy:", "Ngữ pháp:", "Từ vựng:"].every(function (n) { return t2.includes(n); }) && t2.includes("nhấn đúng âm tiết đầu"));
  check("V5 VIP: Band IELTS ước lượng nội bộ 6,5 + CEFR ước lượng B2 kèm 'chỉ để tham khảo' (SUA 06/12 v285: 'Band IELTS dự đoán' -> 'Band IELTS ước lượng nội bộ', 'CEFR dự đoán' -> 'CEFR ước lượng')", t2.includes("Band IELTS ước lượng nội bộ: 6,5") && t2.includes("CEFR ước lượng: B2") && t2.includes("chỉ để tham khảo"));
  check("V6 VIP: có PHẦN ỔN + PHẦN CẦN SỬA + Sửa thành: + NÓI HAY HƠN", t2.includes("PHẦN ỔN") && t2.includes("PHẦN CẦN SỬA") && t2.includes("Sửa thành:") && t2.includes("NÓI HAY HƠN"));
  check("V7 VIP: báo cáo 5 chiều đã lưu vào buổi trong lịch sử", w.eval("state.roleplayLog[0] && state.roleplayLog[0].speech5 && state.roleplayLog[0].speech5.parsed && state.roleplayLog[0].speech5.parsed.full") === true);
  /* Bấm từ có AI → phản hồi theo chiều (TỐT: yesterday nằm trong câu tốt). */
  q(w, '[data-rps5word="yesterday"]').click(); await wait(80);
  check("V8 bấm từ yesterday (có AI) → phản hồi 'đúng' theo chiều", appTxt(w).includes("Từ “yesterday”") && appTxt(w).includes("đúng"));
  /* Rephrase câu chứa từ yesterday. */
  const fcRe = w.__fetchRe;
  const rpBtn = q(w, "#rpS5Rephrase");
  check("V9 có nút Rephrase câu này (VIP)", !!rpBtn);
  if (rpBtn) { rpBtn.click(); await wait(400); }
  check("V10 Rephrase gọi đúng 1 lần + hiện câu viết lại + vì sao", w.__fetchRe === fcRe + 1 && appTxt(w).includes("Viết lại:") && appTxt(w).includes("right away"), "fetchRe=" + w.__fetchRe);
  check("V11 Rephrase đã lưu vào buổi trong lịch sử", w.eval("state.roleplayLog[0] && state.roleplayLog[0].speech5 && state.roleplayLog[0].speech5.rephrases && Object.keys(state.roleplayLog[0].speech5.rephrases).length") === 1);
  /* AI lỗi: đổi fetch sang lỗi rồi bấm Chấm lại. */
  w.__fetchMode = "err";
  q(w, "#rpS5Again").click(); await wait(400);
  check("V12 AI lỗi: báo lỗi rõ, toàn văn buổi + báo cáo vẫn còn, buổi vẫn lưu", /lỗi|thử lại/i.test(appTxt(w)) && appTxt(w).includes("Toàn văn buổi đóng vai") && appTxt(w).includes("Báo cáo nói dài 5 chiều") && w.eval("state.roleplayLog.length") === 2, appTxt(w).slice(0, 200));
  w.__fetchMode = "ok";
  /* Xem lại buổi VIP có AI + Rephrase từ lịch sử. */
  q(w, "#rpAgain").click(); await wait(80);
  const histDet = qa(w, "details.card").find(function (d) { return (d.textContent || "").includes("Buổi đã luyện"); });
  if (histDet && !histDet.open) { const sm = histDet.querySelector(":scope > summary"); if (sm) sm.click(); await wait(60); }
  q(w, '[data-rphist="0"]').click(); await wait(80);
  const t3 = appTxt(w);
  check("V13 xem lại buổi cũ hiện báo cáo 5 chiều đã lưu + band + Rephrase (SUA 06/12 v285: 'Band IELTS dự đoán' -> 'Band IELTS ước lượng nội bộ')", t3.includes("Báo cáo nói dài 5 chiều (đã lưu)") && t3.includes("Band IELTS ước lượng nội bộ: 6,5") && t3.includes("Câu đã viết lại (Rephrase)"));
  q(w, "#rpHistBack").click(); await wait(80);

  /* ---------- WPM ĐO THẬT: 2 lượt mic, secs gieo 6s/lượt ---------- */
  await openRoleplayCard(w, "en");
  q(w, '[data-rpscen="0"]').click(); await wait(80);
  const m1 = await answerViaMic(w, "I finished the report yesterday and sent it to my manager.");
  check("W1 trả lời lượt 1 bằng mic (SR giả) → sang câu 2", m1 === "ok" && appTxt(w).includes("Câu hỏi 2/5"), m1);
  check("W2 lượt mic lưu được secs là số (stub SR trả ngay nên secs có thể = 0 — gieo lại ở W4)", w.eval("typeof curLesson.rpAnswers[0].secs === 'number'") === true, "secs=" + w.eval("curLesson.rpAnswers[0] && curLesson.rpAnswers[0].secs"));
  const m2 = await answerViaMic(w, "I usually start by checking emails and making a to-do list.");
  check("W3 trả lời lượt 2 bằng mic → sang câu 3", m2 === "ok" && appTxt(w).includes("Câu hỏi 3/5"), m2);
  w.eval("curLesson.rpAnswers[0].secs = 6; curLesson.rpAnswers[1].secs = 6;");
  for (let i = 2; i < 5; i++) { await answerCurrent(w, "I like learning English because it is useful for my work.", false); }
  const t4 = appTxt(w);
  check("W4 WPM đo thật: 22 từ / 12 giây = 110 từ/phút, đúng chuẩn", t4.includes("110") && t4.includes("đúng chuẩn 100–140 từ/phút"), t4.slice(0, 300));
  check("W5 hiển thị 12 giây nói qua mic (2 lượt)", t4.includes("12 giây nói qua mic (2 lượt)"));

  /* ---------- Buổi ngắn (1 câu) → ghi chú 'còn ngắn' ---------- */
  q(w, "#rpAgain").click(); await wait(80);
  await openRoleplayCard(w, "en");
  q(w, '[data-rpscen="0"]').click(); await wait(80);
  await answerCurrent(w, "I want to buy a ticket to Hanoi tomorrow morning.", true);
  q(w, "#rpEnd").click(); await wait(80);
  check("S1 buổi ngắn (10 từ) → ghi chú bài nói còn ngắn, dưới 40", appTxt(w).includes("còn ngắn") && appTxt(w).includes("dưới 40"));

  /* ---------- ZH: thanh điệu; TC: stress kho; TP: không trọng âm từ ---------- */
  /* PIN F2 v270: BỎ dòng trả về không-VIP cũ — ZH/TC/TP ở lại VIP (cổng F2
     chặn không-VIP ngay từ cửa vào nên đường tự đối chiếu 5 chiều không còn
     tới được). Nội dung khối báo cáo 5 chiều (thanh điệu, chữ Hán/phút,
     trọng âm, RR) là phần chung VIP + không-VIP nên Z3-Z5/T2/P2/P3 giữ nguyên
     dưới VIP; chỉ Z2 (5 ô tự đối chiếu) viết lại thành assert cổng. */
  await w.eval("authState.user={id:'u1',email:'vip@test.vn'}; authState.vip = true;");
  await switchTrack(w, "zh");
  await openTab(w, "practice");
  await openRoleplayCard(w, "zh");
  const rZh = await runFullSession(w, "zh", [
    "我喜欢学中文，遽然觉得很有意思。",
    "我每天早上七点起床，然后去学校。",
    "我家有四口人，爸爸妈妈和弟弟。",
    "昨天我去市场买了苹果和香蕉。",
    "谢谢你，我下次再来。"
  ]);
  check("Z1 chạy trọn 5 câu hỏi ZH", rZh === "ok", rZh);
  const tZh = appTxt(w);
  /* PIN F2 v270: Z2 viết lại thành assert cổng (thường, ZH) — 5 ô tự đối chiếu
     chỉ có ở nhánh không-VIP của tóm tắt nên không còn tới được; phần "Báo
     cáo nói dài 5 chiều" vẫn kiểm ở Z3-Z5 dưới VIP. */
  {
    const wG = loadWindow(true);
    await landRegular(wG);
    await openRoleplayGate(wG, "zh");
    check("Z2 thường chưa VIP: Đóng vai AI ZH ra màn cổng VIP + nút Yêu cầu VIP, không vào được buổi, không gọi Gemini (PIN F2: thay check 5 ô tự đối chiếu ZH không-VIP)", appTxt(wG).includes("chỉ mở cho VIP") && !!q(wG, "#aiVipReqBtn") && !q(wG, "[data-rpscen]") && !q(wG, "#rpS5Go") && wG.__fetchCalls === 0, "fetchCalls=" + wG.__fetchCalls);
  }
  check("Z3 ZH: khối trọng âm ghi rõ thanh điệu thay cho trọng âm từ", tZh.includes("thanh điệu"));
  check("Z4 ZH: tốc độ tính theo chữ Hán/phút", tZh.includes("chữ Hán/phút"));
  check("Z5 ZH: từ ngoài kho (遽然) ghi rõ 'chưa có trong kho', không bịa pinyin (SUA 29/12 v327: 骤然 đã có thẻ HSK7, đổi sang 遽然 (SUA 18/11 v219: 中文/学 đã có thẻ, đổi ví dụ sang 因为/意思; SUA 19/11 v220: 因为/意思 đã có thẻ HSK2 mới, đổi ví dụ sang 突然 — vẫn vắng trong kho; SUA 19/11 v221: 突然 đã có thẻ HSK3 mới, đổi ví dụ sang 猛然 — vẫn vắng trong kho; SUA 20/11 v224: 猛 đã có thẻ đơn HSK6 mới (idx 451), đổi ví dụ sang 骤然 (cấp 7 trong hsk30.csv, vẫn vắng trong kho)", tZh.includes("chưa có trong kho"));

  await switchTrack(w, "tc");
  await openTab(w, "practice");
  await openRoleplayCard(w, "tc");
  const rTc = await runFullSession(w, "tc", [
    "Good morning, everyone. I am Linh from the sales team.",
    "We reached an agreement yesterday and signed the contract.",
    "The client will arrive at 2 p.m. and we will welcome them.",
    "I will send the report to you before Friday.",
    "Thank you for calling, I will check and call you back."
  ]);
  check("T1 chạy trọn 5 câu hỏi TC", rTc === "ok", rTc);
  const tTc = appTxt(w);
  check("T2 tóm tắt TC có báo cáo 5 chiều + agreement/contract trong khối trọng âm", tTc.includes("Báo cáo nói dài 5 chiều") && tTc.includes("agreement") && tTc.includes("contract") && tTc.includes("●"));

  await switchTrack(w, "tp");
  await openTab(w, "practice");
  await openRoleplayCard(w, "tp");
  const rTp = await runFullSession(w, "tp", [
    "안녕하세요, 저는 링입니다. 만나서 반갑습니다.",
    "이것은 가족입니다. 가족은 네 명입니다.",
    "지하철역은 이쪽으로 가면 됩니다.",
    "이 옷은 얼마예요?",
    "감사합니다. 내일 다시 오겠습니다."
  ]);
  check("P1 chạy trọn 5 câu hỏi TP", rTp === "ok", rTp);
  const tTp = appTxt(w);
  check("P2 tóm tắt TP có báo cáo 5 chiều + ghi rõ tiếng Hàn không có trọng âm từ", tTp.includes("Báo cáo nói dài 5 chiều") && tTp.includes("không có trọng âm từ"));
  check("P3 TP: từ 가족 tra được RR trong khối trọng âm", tTp.includes("가족") && tTp.includes("gajok"));

  /* ---------- KHÔNG MIC: gõ lại vẫn xem báo cáo phần gõ ---------- */
  const w2 = loadWindow(false);
  check("M0 cửa sổ không mic nạp OK", w2.__evalErr === "", w2.__evalErr);
  await land(w2);
  await switchTrack(w2, "en");
  await openTab(w2, "practice");
  await openRoleplayCard(w2, "en");
  const rM = await runFullSession(w2, "en", [
    "I finished the report yesterday and sent it to my manager.",
    "I usually start by checking emails and making a to-do list.",
    "Yes, I worked part-time at a coffee shop last summer.",
    "I am good at working with people and learning new tools quickly.",
    "Thank you for your time, I look forward to hearing from you."
  ]);
  check("M1 không mic: chạy trọn buổi bằng gõ", rM === "ok", rM);
  const tM = appTxt(w2);
  check("M2 không mic: báo cáo 5 chiều vẫn hiện (phần gõ) + ghi rõ cần mic", tM.includes("Báo cáo nói dài 5 chiều") && tM.includes("cần mic mới chấm được") && tM.includes("chưa đo được"));
  check("M3 không mic: không gọi Gemini", w2.__fetchCalls === 0, "fetchCalls=" + w2.__fetchCalls);

  console.log("==== V178_SUMMARY passes=" + (total - fails) + " fails=" + fails + " ====");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_CRASH " + (e && e.stack || e)); process.exit(2); });