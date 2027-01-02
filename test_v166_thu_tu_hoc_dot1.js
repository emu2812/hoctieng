/* Probe v166 — SỬA THỨ TỰ HỌC ĐỢT 1 (F0+F9+F1+F7, soi thu tu hoc 12/11).
   F0: RB_CH1_STEPS — pron1 (44 âm) lên BƯỚC 1 cho người mới; cổng 9/11 (Band 0) (SUA 07/12 v286: 6/7->9/11 do T1 §3.3).
   F9: RB_CH1_GUIDEBOOK.goal + RB_CHAPTER_MAP[0].goal/can — 44 âm liệt kê TRƯỚC.
   F1: sau entry xếp chặng, màn chính mời làm chẩn đoán phát âm (cả 4 track),
       không chặn đường học; EN xếp Band 2,0+ thêm nút "Ôn nhanh 44 âm".
   F7: quy tắc ngữ pháp EN/ZH mở sẵn lần đầu vào bài, các lần sau nhớ trạng thái.
   + sw.js CACHE_VERSION = ielts-cache-v168.
   Đường người dùng (khách): màn chính -> bấm nút -> vào bài; chẩn đoán qua nút
   trên màn chính; ngữ pháp qua bước trên bản đồ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v166_thu_tu_hoc_dot1.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  /* v183: onboarding 1 man S1 — da dat onboardingDone=true o tren, khong can bam Bo qua nua. */
  return { dom, w };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function ev(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? (el.textContent || "") : ""; }

(async function main() {
  // ---------- S0. Cache v166 ----------
  check("S0 cache v166 trong sw.js; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0, "");

  // ---------- A. F0 — dữ liệu ----------
  {
    const { w } = loadWindow(null);
    const ids = ev(w, "RB_CH1_STEPS.map(function(s){return s.id;})");
    /* SUA v267 TRIAGE-B (S7): ch1 them speak0 sau listen0 (gram2 doi xuong
       Band 2,0); RB_CH1_STEPS hien tai [pron1,classroom,gram0,listen0,speak0,
       gram1,read0,test] — da doi chieu worker TRIAGE1 (dan_xen 206 checks/0). */
    check("A1 RB_CH1_STEPS: pron1 lên đầu, rồi classroom, gram0, listen0, speak0, gram1, read0 (buoc test DA BO — kiem tra cuoi chuong nay o nut [data-chtest], SUA 15/12 v303)",
      JSON.stringify(ids) === JSON.stringify(["pron1", "classroom", "gram0", "listen0", "speak0", "gram1", "read0"]), JSON.stringify(ids));
    check("A2 cổng 41/51 (Band 0; 7 bước học, chỉ đổi thứ tự) (SUA 19/12 v308: 9/11 -> 41/51 do Đợt A mở rộng Band 0: 11 -> 51 bước; SUA 07/12 v286: 6/7->9/11 do T1 §3.3)", ev(w, "rbGateSteps('Band 0').length") === 51 && ev(w, "learningSteps().length") === 7, "gate=" + ev(w, "rbGateSteps('Band 0').length"));
    check("A3 nextLearnStep() của khách mới là kiểm tra đầu vào entryPlace (SUA 15/12 v302 E1-E10: khach chua xep lop thi buoc tiep theo la kiem tra dau vao, khong con pron1)", ev(w, "nextLearnStep().id") === "entryPlace" && ev(w, "nextLearnStep().type") === "Kiểm tra đầu vào · xếp đúng chặng", ev(w, "nextLearnStep().id"));
  }

  // ---------- B. F0 — đường người dùng: màn chính ----------
  {
    const { w } = loadWindow(null);
    click(w, "#nextBtn"); /* khách mới: "Bỏ qua, học từ đầu" -> bước đầu tiên còn lại */
    check("B1 bấm Bỏ qua trên màn chính: vào thẳng bài 44 âm (không phải thẻ từ)", (w.document.body.textContent || "").indexOf("44 âm") >= 0 && !w.document.querySelector("#cardBig"), "");
    check("B2 bài phát âm khung Mỹ mặc định: đủ 43 nút âm (SUA 30/12 v330 PR-SYS INF-07: EN mặc định khung Mỹ 43 âm, khung Anh 44 âm)", w.document.querySelectorAll(".ph-btn").length === 43, "ph-btn=" + w.document.querySelectorAll(".ph-btn").length);
    (function(){ var t = w.document.querySelector('#phFrameTabs [data-phframe="uk"]'); if (t) t.click(); })();
    check("B2b bài phát âm khung Anh: đủ 44 nút âm", w.document.querySelectorAll(".ph-btn").length === 44, "ph-btn=" + w.document.querySelectorAll(".ph-btn").length);
    (function(){ var t = w.document.querySelector('#phFrameTabs [data-phframe="us"]'); if (t) t.click(); })(); /* về khung Mỹ mặc định */
  }
  {
    const seed = JSON.stringify({ entrySkipped: true, track: "en", progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
    const { w } = loadWindow({ ielts_rebuild_v1: seed });
    await sleep(40);
    check("B3 người đã bỏ qua kiểm tra: nút chính ghi tên bài 44 âm, h2 nêu bước 44 âm [v182; SUA r2 v304 S1: nút chính ghi tên bài thật 'Học tiếp: đọc đúng 44 âm tiếng Anh →', không còn 'Học tiếp →' chung]", ((txt(w, "#nextBtn") || "").trim().indexOf("Học tiếp:") === 0 && (txt(w, "#nextBtn") || "").indexOf("44 âm") >= 0) && (txt(w, "#nextCard h2") || "").indexOf("44 âm") >= 0, txt(w, "#nextBtn") + " | " + txt(w, "#nextCard h2"));
    check("B4 trang chu KHONG con duong di [v182]", !w.document.querySelector("#homePath"));
    /* SUA 13/12 v300 (REPORT_C 4.3, giong S5 test_gd_v2.js): nut "Hoc tiep ->" nay mo thang
       bai 44 am tiep theo, khong di qua Ban do nua — mo Ban do truc tiep bang go('roadmap')
       roi moi kiem nac dau chuong 1. */
    ev(w, "go('roadmap')"); await sleep(80);
    const firstNode = w.document.querySelector(".path-node");
    check("B4 đường đi chương 1 tren Ban do: nấc đầu là 44 âm, đang học [v182]", !!firstNode && (firstNode.textContent || "").indexOf("44 âm") >= 0 && (firstNode.textContent || "").indexOf("Đang học") >= 0, norm(firstNode && firstNode.textContent).slice(0, 120));
  }

  // ---------- C. F9 — câu mục tiêu chương 1 ----------
  {
    const { w } = loadWindow(null);
    const goal = ev(w, "RB_CH1_GUIDEBOOK.goal");
    check("SUA 31/12 v332: bo 24 20->21 do +1 the like A12; C1 GUIDEBOOK.goal liệt kê 44 âm TRƯỚC 21 từ lớp học", String(goal).indexOf("44 âm") >= 0 && String(goal).indexOf("44 âm") < String(goal).indexOf("21 từ"), goal);
    const mgoal = ev(w, "RB_CHAPTER_MAP[0].goal");
    check("SUA 31/12 v332: bo 24 20->21 do +1 the like A12; C2 CHAPTER_MAP[0].goal liệt kê 44 âm TRƯỚC 21 từ lớp học", String(mgoal).indexOf("44 âm") >= 0 && String(mgoal).indexOf("44 âm") < String(mgoal).indexOf("21 từ"), mgoal);
    check("C3 can-do sống của chương 0 (RB_CAN_ROADMAP ghi đè can): mục đầu nêu 44 âm, trước chào hỏi", String(ev(w, "RB_CHAPTER_MAP[0].can[0]")).indexOf("44 âm") >= 0 && String(ev(w, "RB_CHAPTER_MAP[0].can[1]")).indexOf("Chào hỏi") >= 0, JSON.stringify(ev(w, "RB_CHAPTER_MAP[0].can")));
    check("C4 tiêu đề chương vẫn 'Chào hỏi và 44 âm' (chỉ đổi thứ tự liệt kê, không đổi tên chương)", ev(w, "RB_CHAPTER_MAP[0].title") === "Chào hỏi và 44 âm", "");
  }

  // ---------- D. F1 — EN ----------
  {
    // D1: xếp Band 5,0 -> màn chính có lời mời + nút Ôn nhanh 44 âm
    const { w } = loadWindow(null);
    ev(w, "state.entryPlaced = {band:'Band 5,0', part:'trial', score:8, total:16, at: Date.now()}; saveState(); go('home');");
    await sleep(40);
    /* SUA v267 TRIAGE-B (A1): the moi lon #pronDiagInviteCard bo khoi trang chu;
       chi con 1 dong link nho [data-pd-invite-go] trong #homeSideLinks (probe6).
       Nut "On nhanh 44 am" (trong the cu) cung mat khoi man chinh; 44 am co o
       tab Luyen tap (#enPronAreaCard, S4) — D2/D4 kiem duong moi nay. */
    check("D1 EN xếp Band 5,0: màn chính có link mời chẩn đoán phát âm (A1: link nhỏ thay thẻ lớn)", !!w.document.querySelector("[data-pd-invite-go='en']") && !!w.document.querySelector("#homeSideLinks"), "");
    check("D2 EN xếp Band 5,0: không còn thẻ mời/nút 'Ôn nhanh 44 âm' trên màn chính; 44 âm có ở tab Luyện tập", !w.document.querySelector("#pronDiagInviteCard") && !w.document.querySelector("[data-pd-invite-pron='en']") && (function () { var t = w.document.querySelector('[data-tab="practice"]'); if (t) t.click(); /* SUA 13/12 v300 N4: #enPronAreaCard o cum G3 bi park luc mo tab — mo cum truoc roi moi tim. */ var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } return !!w.document.querySelector("#enPronAreaCard"); })(), "");
    ev(w, "go('home');");
    await sleep(40);
    check("D3 nút chính Học tiếp vẫn là 1 nút btn-primary duy nhất trên màn chính", w.document.querySelectorAll("#nextCard .btn-primary").length === 1 && !!w.document.querySelector("#nextBtn"), "primary=" + w.document.querySelectorAll("#nextCard .btn-primary").length);
    // D4: bấm vào mục 44 âm ở tab Luyện tập -> mở bản đồ 44 âm
    { var _pt = w.document.querySelector('[data-tab="practice"]'); if (_pt) _pt.click(); await sleep(60); /* SUA 13/12 v300 N4: [data-pron-area='en'] o cum G3 bi park luc mo tab — mo cum truoc. */ var _c3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (_c3 && !_c3.open) { _c3.open = true; _c3.dispatchEvent(new w.Event("toggle")); } }
    click(w, "[data-pron-area='en']");
    await sleep(40);
    check("D4 bấm 'Vào mục phát âm 44 âm' (tab Luyện tập): mở bài phát âm (khung Mỹ mặc định 43 nút) (SUA 30/12 v330 PR-SYS INF-07)", ev(w, "curLesson && curLesson.type") === "pron" && w.document.querySelectorAll(".ph-btn").length === 43, "type=" + ev(w, "curLesson && curLesson.type"));
    (function(){ var t = w.document.querySelector('#phFrameTabs [data-phframe="uk"]'); if (t) t.click(); })();
    check("D4b bài phát âm khung Anh: đủ 44 nút âm", w.document.querySelectorAll(".ph-btn").length === 44, "ph-btn=" + w.document.querySelectorAll(".ph-btn").length);
    (function(){ var t = w.document.querySelector('#phFrameTabs [data-phframe="us"]'); if (t) t.click(); })(); /* về khung Mỹ mặc định */
  }
  {
    // D5: v268 KHOI PHUC nut "De sau" canh loi moi (index.html:12204) — bam thi
    // dat co pronDiagInviteDismissed + an loi moi; vao lai man chinh link da an.
    // Pin cu (v267 TRIAGE-B: khong con nut bo qua) da loi thoi.
    const { w } = loadWindow(null);
    ev(w, "state.entryPlaced = {band:'Band 5,0', part:'trial', score:8, total:16, at: Date.now()}; saveState(); go('home');");
    await sleep(40);
    check("D5a link mời hiện trên màn chính (A1: link nhỏ thay thẻ lớn)", !!w.document.querySelector("[data-pd-invite-go='en']"));
    check("D5b màn chính có nút 'Để sau' cho lời mời (SUA 29/11 v268: khôi phục nút 'Để sau' cạnh lời mời) — nút Học tiếp vẫn đó", !!w.document.querySelector("[data-pd-invite-skip='en']") && !!w.document.querySelector("#nextBtn"), "");
    { var _sk5 = w.document.querySelector("[data-pd-invite-skip='en']"); if (_sk5) _sk5.click(); }
    await sleep(40);
    check("D5c bấm 'Để sau' đặt trạng thái bỏ qua + ẩn lời mời (SUA 29/11 v268: khôi phục nút 'Để sau')", ev(w, "state.pronDiagInviteDismissed && state.pronDiagInviteDismissed.en") === true && !w.document.querySelector("[data-pd-invite-go='en']"), "");
    ev(w, "go('home');");
    await sleep(40);
    check("D5d vào lại màn chính sau khi bấm 'Để sau': link mời đã ẩn (SUA 29/11 v268)", !w.document.querySelector("[data-pd-invite-go='en']"), "");
  }
  {
    // D6: bấm "Làm chẩn đoán phát âm" -> mở bài chẩn đoán
    const { w } = loadWindow(null);
    ev(w, "state.entryPlaced = {band:'Band 2,0', part:'trial', score:8, total:16, at: Date.now()}; saveState(); go('home');");
    await sleep(40);
    click(w, "[data-pd-invite-go='en']");
    await sleep(40);
    check("D6 bấm 'Làm chẩn đoán phát âm': mở bài chẩn đoán (pronDiag)", ev(w, "curLesson && curLesson.type") === "pronDiag" && (w.document.body.textContent || "").indexOf("Chẩn đoán phát âm") >= 0, "type=" + ev(w, "curLesson && curLesson.type"));
  }
  {
    // D7: xếp Band 0 -> có lời mời (link nhỏ A1) nhưng KHÔNG có nút Ôn nhanh (pron1 đã là bước 1; nút này cũng không còn trên màn chính từ A1)
    const { w } = loadWindow(null);
    ev(w, "state.entryPlaced = {band:'Band 0', part:'zero', score:6, total:6, at: Date.now()}; saveState(); go('home');");
    await sleep(40);
    check("D7 EN xếp Band 0: có link mời, không có nút 'Ôn nhanh 44 âm'", !!w.document.querySelector("[data-pd-invite-go='en']") && !w.document.querySelector("[data-pd-invite-pron='en']"), "");
  }
  {
    // D8: đã làm chẩn đoán rồi -> không hiện lời mời
    const { w } = loadWindow(null);
    ev(w, "state.entryPlaced = {band:'Band 5,0', part:'trial', score:8, total:16, at: Date.now()}; state.pronDiag = {en:{weak:[], date:'2026-11-13', scores:[]}}; saveState(); go('home');");
    await sleep(40);
    check("D8 EN đã chẩn đoán rồi: không hiện lời mời", !w.document.querySelector("#pronDiagInviteCard") && !w.document.querySelector("[data-pd-invite-go='en']"), "");
  }
  {
    // D9: chưa xếp chặng (khách mới) -> không hiện lời mời
    const { w } = loadWindow(null);
    await sleep(40);
    check("D9 khách mới chưa xếp chặng: không hiện lời mời", !w.document.querySelector("#pronDiagInviteCard") && !w.document.querySelector("[data-pd-invite-go='en']"), "");
  }

  // ---------- E. F1 — ZH / TC / TP ----------
  async function inviteTrack(track, placedExpr, label) {
    const { w } = loadWindow(null);
    ev(w, "state.track='" + track + "'; " + placedExpr + " saveState(); go('home');");
    await sleep(40);
    /* SUA 29/11 v268: nut "De sau" [data-pd-invite-skip] da khoi phuc canh link
       moi [data-pd-invite-go]; pin cu (v267 TRIAGE-B: khong con nut bo qua) loi thoi. */
    check(label + "a màn chính có link mời chẩn đoán (A1)", !!w.document.querySelector("[data-pd-invite-go='" + track + "']"), "");
    check(label + "b link mời có nút làm chẩn đoán + nút để sau trên màn chính (SUA 29/11 v268: khôi phục nút 'Để sau')", !!w.document.querySelector("[data-pd-invite-go='" + track + "']") && !!w.document.querySelector("[data-pd-invite-skip='" + track + "']"), "");
    ev(w, "go('home');");
    await sleep(40);
    check(label + "c vào lại màn chính: link mời vẫn đó (chưa làm chẩn đoán)", !!w.document.querySelector("[data-pd-invite-go='" + track + "']"), "");
    await sleep(40);
    check(label + "d vào lại lần nữa vẫn không mất link mời", !!w.document.querySelector("[data-pd-invite-go='" + track + "']"), "");
  }
  await inviteTrack("zh", "state.zhEntryPlaced={stage:3,score:8,total:16,at:Date.now()};", "E1 ZH xếp chặng 3: ");
  await inviteTrack("tc", "state.tcEntryPlaced={stage:1,score:5,total:12,at:Date.now()};", "E2 TC xếp chặng 600: ");
  await inviteTrack("tp", "state.tpEntryPlaced={stage:2,score:5,total:16,at:Date.now()};", "E3 TP xếp chặng 2: ");
  {
    // E4: ZH bấm "Làm chẩn đoán" -> mở bài chẩn đoán ZH
    const { w } = loadWindow(null);
    ev(w, "state.track='zh'; state.zhEntryPlaced={stage:3,score:8,total:16,at:Date.now()}; saveState(); go('home');");
    await sleep(40);
    click(w, "[data-pd-invite-go='zh']");
    await sleep(40);
    check("E4 ZH bấm 'Làm chẩn đoán phát âm': mở bài chẩn đoán (pronDiag)", ev(w, "curLesson && curLesson.type") === "pronDiag", "type=" + ev(w, "curLesson && curLesson.type"));
  }

  // ---------- F. F7 — quy tắc ngữ pháp mở sẵn lần đầu ----------
  {
    const { w } = loadWindow(null);
    ev(w, "openStep(stepById('gram0'), {noNudge:true});");
    await sleep(40);
    const d = w.document.querySelector("[data-gram-rule]");
    check("F1 EN bài ngữ pháp gram0 lần đầu: khối quy tắc MỞ sẵn", !!d && d.open === true && d.getAttribute("data-gram-rule") === "en:0", d ? "open=" + d.open : "no details");
    check("F2 EN nút 'Vào luyện tập →' vẫn có, không bị khóa khi quy tắc mở", !!w.document.querySelector("#gramStart") && !w.document.querySelector("#gramStart").disabled, "");
    // người học đóng quy tắc -> nhớ trạng thái
    d.querySelector("summary").click();
    await sleep(40);
    check("F3 EN đóng quy tắc: state ghi nhớ đóng", ev(w, "state.gramRuleOpen && state.gramRuleOpen['en:0']") === false, "saved=" + ev(w, "JSON.stringify(state.gramRuleOpen)"));
    ev(w, "openStep(stepById('gram0'), {noNudge:true});");
    await sleep(40);
    const d2 = w.document.querySelector("[data-gram-rule]");
    check("F4 EN vào lại bài: khối quy tắc NHỚ trạng thái đóng", !!d2 && d2.open === false, d2 ? "open=" + d2.open : "no details");
    check("F5 EN vào lại: nút 'Vào luyện tập →' vẫn có, không bị khóa khi quy tắc đóng", !!w.document.querySelector("#gramStart") && !w.document.querySelector("#gramStart").disabled, "");
    // mở lại -> nhớ mở
    d2.querySelector("summary").click();
    await sleep(40);
    check("F6 EN mở lại quy tắc: state ghi nhớ mở", ev(w, "state.gramRuleOpen && state.gramRuleOpen['en:0']") === true, "");
    ev(w, "openStep(stepById('gram0'), {noNudge:true});");
    await sleep(40);
    const d3 = w.document.querySelector("[data-gram-rule]");
    check("F7 EN vào lại lần 3: khối quy tắc NHỚ trạng thái mở", !!d3 && d3.open === true, d3 ? "open=" + d3.open : "no details");
  }
  {
    const { w } = loadWindow(null);
    ev(w, "state.track='zh'; openLesson({type:'zhGram', idx:0});");
    await sleep(40);
    const d = w.document.querySelector("[data-gram-rule]");
    check("F8 ZH bài ngữ pháp đầu lần đầu: khối quy tắc MỞ sẵn", !!d && d.open === true && d.getAttribute("data-gram-rule") === "zh:0", d ? "open=" + d.open : "no details");
    check("F9 ZH nút 'Vào luyện tập →' vẫn có, không bị khóa", !!w.document.querySelector("#zhGramStart") && !w.document.querySelector("#zhGramStart").disabled, "");
    d.querySelector("summary").click();
    await sleep(40);
    check("F10 ZH đóng quy tắc: state ghi nhớ đóng (khóa riêng zh:0, không lẫn en:0)", ev(w, "state.gramRuleOpen && state.gramRuleOpen['zh:0']") === false && ev(w, "state.gramRuleOpen && state.gramRuleOpen['en:0']") === undefined, "saved=" + ev(w, "JSON.stringify(state.gramRuleOpen)"));
    ev(w, "openLesson({type:'zhGram', idx:0});");
    await sleep(40);
    const d2 = w.document.querySelector("[data-gram-rule]");
    check("F11 ZH vào lại bài: khối quy tắc NHỚ trạng thái đóng", !!d2 && d2.open === false, d2 ? "open=" + d2.open : "no details");
  }

  console.log("\n==== TONG: PASS=" + pass + " FAIL=" + fail + " ====");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
  process.exit(0);
})();