/* Probe v237 W-A (lệch 4) — AI CHẤM SÂU bước 4 từ vựng TP.
   Đường người dùng thật (như test_v123 E): Luyện tập TP -> nhóm Từ vựng ->
   bộ v0 -> đi hết bước 1-3 -> bước 4 đọc to tầng 1 -> khối AI chấm sâu.
   Assert: (a) VIP thấy nút AI, không VIP thấy thông báo VIP + không nút AI;
   (b) không VIP / ẩn danh thì KHÔNG có lời gọi nào tới ai-tutor;
   (c) AI lỗi (403 vip_required / trả trống) thì hiện lỗi rõ, không tự sinh band,
   kết quả tầng 1 giữ nguyên; (d) bước 4 TC không thay đổi (không nút AI mới);
   (e) tầng 1 + nút Tiếp tục vẫn hoạt động như cũ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v237_tp_step4_ai.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");

const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));

/* Stub fetch: đếm mọi lời gọi tới ai-tutor + ghi lại body để kiểm prompt/mode.
   aiMode: "ok" (trả đúng định dạng 4 tiêu chí) | "403" (máy chủ chặn VIP) | "empty" (trả trống). */
let aiCalls = 0; const aiBodies = [];
let aiMode = "ok";
let tpWord = "";
w.fetch = function (url, opts) {
  const u = String(url || "");
  if (u.indexOf("ai-tutor") >= 0) {
    aiCalls++;
    let body = {}; try { body = JSON.parse((opts && opts.body) || "{}"); } catch (e) {}
    aiBodies.push(body);
    if (aiMode === "403") return Promise.resolve({ ok: false, status: 403, json: () => Promise.resolve({ error: "vip_required" }) });
    if (aiMode === "empty") return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ reply: "" }) });
    const reply = [
      "TIÊU CHÍ: Phát âm | Band 7 | Đọc đúng các âm tiết, patchim rõ.",
      "TIÊU CHÍ: Trôi chảy | Band 7 | Đọc liền một hơi, không ngắt quãng.",
      "TIÊU CHÍ: Từ vựng | Band 8 | Đọc đúng từ cần đọc, không nhầm từ khác.",
      "TIÊU CHÍ: Ngữ pháp và câu | Band 7 | Đọc đúng dạng từ như trong câu ví dụ.",
      "BAND CHUNG: 7",
      "TỐT: " + tpWord + " — Đọc đúng từ cần đọc.",
      "SỬA: " + tpWord + " — Âm cuối hơi nhẹ — Sửa thành: " + tpWord,
      "KHUYẾN NGHỊ: " + tpWord + " — Đọc rõ patchim hơn sẽ hay hơn — Viết lại: " + tpWord
    ].join("\n");
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ reply: reply }) });
  }
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
};
/* Stub Supabase: phiên đăng nhập do w.__sess điều khiển (null = ẩn danh).
   GÁN SAU eval vì config.js cũng gán window.__supabaseReady lúc nạp; hàm AI
   chỉ đọc nó lúc gọi nên gán sau vẫn đúng. */
w.__sess = { access_token: "tok-test" };
w.SUPABASE_URL = "https://example.supabase.co";

/* Stub SpeechRecognition: mỗi lần start() trả transcript tiếp theo trong hàng đợi w.__diagTx. */
w.SpeechRecognition = function () {
  this.lang = ""; this.interimResults = false; this.maxAlternatives = 1;
  const self = this;
  this.start = function () {
    const tx = ((w.__diagTx || []).shift() || "");
    setTimeout(function () {
      if (tx === "__ERR__") { if (self.onerror) self.onerror({ error: "no-speech" }); return; }
      if (self.onresult) self.onresult({ results: [[{ transcript: tx }]] });
    }, 0);
  };
};

let evalErr = "";
w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
catch (e) { evalErr = e.message; }
w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: w.__sess } }); } } });
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s, root) { return (root || d).querySelector(s); }
function qa(s, root) { return Array.prototype.slice.call((root || d).querySelectorAll(s)); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function ev(x) { return w.eval(x); }
function appTxt() { return norm(app ? app.textContent : ""); }
function noClosedAncestor(el) {
  if (!el) return false;
  var n = el;
  while (n) { if (n.tagName === "DETAILS" && !n.open) return false; n = n.parentElement; }
  return true;
}
async function switchTrack(t) {
  try { w.eval("curLesson = null; render();"); } catch (e) {}
  await sleep(60);
  const sw = d.querySelector('[data-track-switch="' + t + '"]');
  if (sw) sw.click();
  await sleep(80);
}
async function openTab(tab) {
  const b = d.querySelector('[data-tab="' + tab + '"]');
  if (b) b.click();
  await sleep(80);
}
async function openCluster(g) {
  const cl = app.querySelector('[data-g6="' + g + '"]');
  if (!cl) return null;
  if (!cl.open) { const sm = cl.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(60); }
  return cl;
}
async function openHiddenAncestors(el) {
  let n = el && el.parentElement;
  while (n) {
    if (n.tagName === "DETAILS" && !n.open) { const sm = n.querySelector(":scope > summary"); if (sm) { sm.click(); await sleep(50); } }
    n = n.parentElement;
  }
}
/* Đi từ đầu thẻ tới bước 4 (step 3): Nghe -> chọn nghĩa -> dùng trong câu -> đọc to. */
async function walkToStep4() {
  if (q("#ttHeardNext")) { q("#ttHeardNext").click(); await sleep(80); }
  const ch1 = qa("[data-ttchoice]");
  if (ch1.length) { ch1[0].click(); await sleep(60); }
  if (q("#ttChoiceNext")) { q("#ttChoiceNext").click(); await sleep(80); }
  const ch2 = qa("[data-ttchoice]");
  if (ch2.length) { ch2[0].click(); await sleep(60); }
  if (q("#ttChoiceNext")) { q("#ttChoiceNext").click(); await sleep(80); }
}

(async function () {
  check("A0 code nạp được, không có chuỗi cấm", evalErr === "" && htmlSrc.indexOf("Wav2Vec2") < 0);
  check("A0b hàm mới callAiTutorTpWord + khối TP tồn tại", typeof ev("callAiTutorTpWord") === "function" && typeof ev("tpWordAiBlockHTML") === "function" && typeof ev("tpWordAiResultHTML") === "function");
  check("A0c mặc định KHÔNG phải VIP", ev("msIsVip()") === false);
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // ---- TP: mở bộ v0, đi tới bước 4 ----
  await switchTrack("tp");
  await openTab("practice");
  await openCluster("G1");
  const tpStepBtn = q('[data-tpstep="v0"]');
  check("B1 nhóm Từ vựng TP có bước v0, mở được", !!tpStepBtn);
  if (tpStepBtn) { await openHiddenAncestors(tpStepBtn); }
  check("B1b nút v0 THẤY ĐƯỢC trước khi bấm", !!tpStepBtn && noClosedAncestor(tpStepBtn));
  if (tpStepBtn) { tpStepBtn.click(); await sleep(90); }
  check("B2 thẻ từ TP mở ra ở bước Nghe (nút Tiếp tục)", !!q("#ttHeardNext"));
  await walkToStep4();
  check("B3 bước 4 TP: khối đọc to tầng 1 hiện, CHƯA có khối AI (chưa đọc to)", !!q("#tpT1Block") && !!q("#ttT1Rec") && !q("#tpAiBlock") && !q("#ttTpAiBtn"));
  tpWord = ev("tcTpVocab5Set('tp','v0').cards[0].w");
  check("B3b thẻ đầu tiên có từ Hangul thật", typeof tpWord === "string" && tpWord.length > 0, tpWord);
  w.__diagTx = [tpWord];
  if (q("#ttT1Rec")) { q("#ttT1Rec").click(); await sleep(250); }
  check("B4 (e) tầng 1 vẫn chấm được: đọc đúng -> 'Nghe ra đúng' + lưu wordPron ai=100", appTxt().includes("Nghe ra đúng") && ev("Object.keys(state.wordPron).some(function(k){return k.indexOf('tp:')===0 && state.wordPron[k].ai===100;})"));

  // ---- (a)+(b) không VIP: không nút AI, có thông báo VIP, KHÔNG gọi ai-tutor ----
  check("C1 (a) không VIP: KHÔNG có nút AI chấm sâu", !q("#ttTpAiBtn"));
  check("C2 (a) không VIP: có khối AI + thông báo 'chỉ mở cho VIP' + bảng tự đối chiếu", !!q("#tpAiBlock") && appTxt().includes("chỉ mở cho VIP") && appTxt().includes("Tự đối chiếu theo bảng tiêu chí"));
  const vipReq = q("#aiVipReqBtn");
  check("C3 (a) không VIP: có nút 'Yêu cầu VIP' đã gắn onclick", !!vipReq && typeof vipReq.onclick === "function");
  check("C4 (b) không VIP: KHÔNG có lời gọi nào tới ai-tutor", aiCalls === 0, "aiCalls=" + aiCalls);
  check("C5 (e) tầng 1 xong vẫn có nút 'Tiếp tục →' (#ttPronDone)", !!q("#ttPronDone"));

  // ---- (b) ẩn danh: gọi thẳng hàm thì bị chặn ở phiên, KHÔNG gọi ai-tutor ----
  w.__sess = null;
  const anonRes = await Promise.resolve(w.eval("callAiTutorTpWord('test','Từ cần đọc: test',100,'chi tiết').then(function(){return 'OK'},function(e){return 'ERR:'+((e&&e.message)||e)})"));
  check("C6 (b) ẩn danh: callAiTutorTpWord bị chặn 'Cần đăng nhập', không gọi ai-tutor", String(anonRes).indexOf("Cần đăng nhập") >= 0 && aiCalls === 0, String(anonRes) + " aiCalls=" + aiCalls);
  w.__sess = { access_token: "tok-test" };

  // ---- (a) VIP: có nút AI, không còn thông báo VIP ----
  w.eval("authState.vip = true;");
  check("D1 đặt VIP xong msIsVip() true", ev("msIsVip()") === true);
  w.eval("renderTcTpVocab5('tp','v0','practice');");
  await sleep(80);
  const aiBtn = q("#ttTpAiBtn");
  check("D2 (a) VIP: có nút 'AI chấm sâu 4 tiêu chí'", !!aiBtn && norm(aiBtn.textContent).indexOf("AI chấm sâu 4 tiêu chí") >= 0);
  check("D3 (a) VIP: không còn thông báo 'chỉ mở cho VIP'", appTxt().indexOf("chỉ mở cho VIP") < 0);
  check("D4 (a) VIP: không còn nút 'Yêu cầu VIP' trong khối AI", !q("#aiVipReqBtn"));

  // ---- (c) AI lỗi 403: báo lỗi rõ, không band, tầng 1 giữ nguyên ----
  aiMode = "403";
  if (aiBtn) { aiBtn.click(); await sleep(250); }
  check("E1 (c) AI lỗi 403: hiện lỗi rõ 'chỉ mở cho tài khoản VIP'", appTxt().includes("chỉ mở cho tài khoản VIP"));
  check("E2 (c) AI lỗi 403: KHÔNG tự sinh band ('Band chung' vắng)", appTxt().indexOf("Band chung") < 0);
  check("E3 (c) AI lỗi 403: kết quả tầng 1 'Nghe ra đúng' vẫn còn + nút Tiếp tục còn", appTxt().includes("Nghe ra đúng") && !!q("#ttPronDone"));
  check("E4 (c) AI lỗi 403: đúng 1 lời gọi ai-tutor", aiCalls === 1, "aiCalls=" + aiCalls);

  // ---- VIP chấm thành công: đủ 4 tiêu chí đã parse, đúng prompt riêng ----
  aiMode = "ok";
  const aiBtn2 = q("#ttTpAiBtn");
  check("F1 nút AI vẫn còn sau lỗi để chấm lại", !!aiBtn2);
  if (aiBtn2) { aiBtn2.click(); await sleep(250); }
  check("F2 VIP: hiện 'Band chung (Máy ước lượng): 7,5' (trung bình 4 tiêu chí 7/7/8/7)", appTxt().includes("Band chung (Máy ước lượng): 7,5"));
  check("F3 VIP: đủ 4 tiêu chí đã parse", appTxt().includes("Phát âm: Band 7") && appTxt().includes("Trôi chảy: Band 7") && appTxt().includes("Từ vựng: Band 8") && appTxt().includes("Ngữ pháp và câu: Band 7"));
  check("F4 VIP: có PHẦN ỔN + PHẦN CẦN SỬA + NOTE đọc hay hơn", appTxt().includes("PHẦN ỔN") && appTxt().includes("PHẦN CẦN SỬA") && appTxt().includes("ĐỌC HAY HƠN"));
  check("F5 VIP: nút đổi thành 'Chấm lại bằng AI'", !!q("#ttTpAiBtn") && norm(q("#ttTpAiBtn").textContent).indexOf("Chấm lại bằng AI") >= 0);
  check("F6 VIP: đúng 2 lời gọi ai-tutor sau 2 lần bấm", aiCalls === 2, "aiCalls=" + aiCalls);
  const lastBody = aiBodies[aiBodies.length - 1] || {};
  check("F7 prompt riêng: mode 'speaking', nhắc 'từ tiếng Hàn', KHÔNG copy prompt IELTS", lastBody.mode === "speaking" && String(lastBody.message || "").indexOf("từ tiếng Hàn") >= 0 && String(lastBody.message || "").indexOf("Chấm bài Nói IELTS") < 0);
  check("F8 body gửi đúng: transcript = bản ghi SR + refText có từ Hangul + điểm pronounce 100%", String(lastBody.context || "").indexOf(tpWord) >= 0 && String(lastBody.context || "").indexOf("100%") >= 0, String(lastBody.context || "").slice(0, 120));

  // ---- (c) AI trả trống khi chấm lại: báo lỗi, giữ kết quả cũ ----
  aiMode = "empty";
  const aiBtn3 = q("#ttTpAiBtn");
  if (aiBtn3) { aiBtn3.click(); await sleep(250); }
  check("G1 (c) AI trả trống: hiện lỗi 'AI trả về trống'", appTxt().includes("AI trả về trống"));
  check("G2 (c) AI trả trống: kết quả chấm trước vẫn giữ (Band chung 7,5 còn)", appTxt().includes("Band chung (Máy ước lượng): 7,5"));
  check("G3 (c) AI trả trống: nút Tiếp tục vẫn còn (không khóa thẻ)", !!q("#ttPronDone"));

  // ---- (e) Tiếp tục sang bước 5 gõ từ ----
  if (q("#ttPronDone")) { q("#ttPronDone").click(); await sleep(80); }
  check("H1 (e) bấm 'Tiếp tục →' sang bước 5 gõ từ (#ttTypeInp)", !!q("#ttTypeInp"));

  // ---- (d) TC bước 4 (VIP vẫn bật) — SUA v238: TC nay CÓ AI chấm sâu như TP (v238 W-A) ----
  w.eval("tcOpenStep('v0','practice');");
  await sleep(90);
  check("I1 TC: mở được bộ v0 ở bước Nghe", !!q("#ttHeardNext"));
  await walkToStep4();
  check("I2 TC: bước 4 có khối đọc to TC (#tcT1Rec), KHÔNG có khối/nút AI mới", !!q("#tcT1Rec") && !q("#tpAiBlock") && !q("#ttTpAiBtn") && appTxt().indexOf("AI chấm sâu 4 tiêu chí") < 0);
  const tcWord = ev("tcTpVocab5Set('tc','v0').cards[0].w");
  w.__diagTx = [tcWord];
  if (q("#tcT1Rec")) { q("#tcT1Rec").click(); await sleep(250); }
  check("I3 TC: tầng 1 TC vẫn chấm được như cũ", appTxt().includes("Máy nghe ra đúng từ"));
  /* SUA v238: TC bước 4 nay CÓ AI chấm sâu (v238 W-A, mirror TP) — nút #ttTcAiBtn + khối #tcAiBlock hiện sau khi đọc to xong (VIP bật). */
  check("I4 (d) TC sau khi đọc to xong CÓ nút AI mới #ttTcAiBtn (v238)", !!q("#ttTcAiBtn") && !!q("#tcAiBlock") && appTxt().indexOf("AI chấm sâu 4 tiêu chí") >= 0);
  check("I5 (d) TC không gọi thêm ai-tutor (vẫn 3 lời gọi từ TP)", aiCalls === 3, "aiCalls=" + aiCalls);

  console.log("TONG: " + passes + " PASS, " + fails + " FAIL");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERROR " + (e && e.stack || e)); process.exit(2); });
