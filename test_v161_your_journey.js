/* v161: S20 PHAN 3 — YOUR JOURNEY (ELSA 8).
   Khoi theo doi tien do truc quan ngay duoi ke hoach ngay trong the
   "Viec hom nay" (ca 4 track cung vi tri/cau truc): cap hien tai ->
   cap tiep theo -> thanh % da xong chang hien tai -> uoc tinh thoi gian
   toi moc tiep theo (tu toc do that 7 ngay: state.stepLog + state.studyLog).
   Duong nguoi dung that: khach moi -> trang chu -> the Viec hom nay:
   (a) khoi Your Journey hien ngay duoi dong ke hoach ngay, co cap hien
   tai -> cap tiep theo -> thanh % -> uoc tinh; (b) gieo tien do that EN
   (chang 1: 5/18 buoc, muc tieu ngay 30 phut, toc do 7 ngay = 2 buoc/ngay,
   30 phut/ngay) -> 28% + uoc tinh con ~7 ngay (13 buoc con lai / 2 buoc/ngay);
   (c) khach moi khong du lieu -> 0% + dong "chua du du lieu de uoc tinh";
   (d) doi muc tieu ngay 30 -> 15 phut thi uoc tinh doi theo (1,9 tuan);
   (e) ZH (chang HSK) + TP (cap TOPIK): khoi hien dung cap + % that;
   (f) khoi khong lam vo the Viec hom nay (3 nhiem vu ngay van du,
   khong mat nut nao); (g) ghi stepLog that: finishStep/tcMarkDone/
   tpMarkDone/zhAwardOnce/logStepDoneIfRb chi ghi buoc lo trinh vua xong.
   Luu y so that (SUA 17/11 v213: khoi Your Journey BO dong dem buoc khoi text
   hien — so buoc chi con trong yourJourneyInfo(track): chang 1 EN 18 buoc (7 mo dau + 11 buoc hoc) (SUA v288 Đ1 S1-C2 (09/12/2026));
   ZH nguoi moi o chang 0 Pinyin 7 buoc (khong phai chang 1 HSK 87 buoc);
   TC chang 450 co 279 buoc hoc (282 buoc gom p0/c0/m450); TP chang Hangul
   co 5 buoc hoc (8 buoc gom s0/s1/k0).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v161_your_journey.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function appTxt(w) { const el = w.document.querySelector("#app"); return (el && el.textContent || "").replace(/\s+/g, " "); }
function click(w, sel) { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); return el; }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeSR { start() { const self = this; setTimeout(() => { if (self.onresult) self.onresult({ results: [[{ transcript: "" }]] }); }, 10); } stop() {} }
  w.SpeechRecognition = FakeSR; w.webkitSpeechRecognition = FakeSR;
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
async function land(w) {
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await wait(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; render();"); } catch (e) { console.log("LAND_ERR", e.message); }
  /* PIN-B3 v304 S1: onboarding 1 man (khong con #onbSkip) — dat onboardingDone roi render. */
  await wait(50);
  await wait(50);
}
function switchTrack(w, t) { const b = w.document.querySelector('[data-track-switch="' + t + '"]'); if (!b) return false; b.click(); return true; }
/* PIN-B3 v304 S1: dashboard "Ke hoach ngay" (#specToday + #yourJourney) da go khoi home
   (chi con dong tien do 1 dong homeProgressLine); logic yourJourneyHTML/specTodayItems/
   specTodayHTML KHONG doi — kiem noi dung bang cach render vao div tam (scratch),
   theo dung mau test_spec_dashboard.js (merge v304). Moi lan goi tao lai div de khoi
   doc phai ban cu sau khi doi state. */
function scratchDiv(w, html) { const old = w.document.querySelector("#yjScratch"); if (old) old.remove(); const d = w.document.createElement("div"); d.id = "yjScratch"; d.innerHTML = html; w.document.body.appendChild(d); return d; }
function journeyTxt(w) { const el = scratchDiv(w, w.eval("yourJourneyHTML(state.track)")); return el ? el.textContent.replace(/\s+/g, " ") : ""; }
function journeyBar(w) { const el = scratchDiv(w, w.eval("yourJourneyHTML(state.track)")); const b = el.querySelector(".bar i"); return b ? b.style.width : ""; }
function todayScratchTxt(w) { const el = scratchDiv(w, w.eval("specTodayHTML()")); return el ? el.textContent.replace(/\s+/g, " ") : ""; }
function todayScratchBtns(w) { const el = scratchDiv(w, w.eval("specTodayHTML()")); return el.querySelectorAll("button[data-spec-today]").length; }
function seedPace(w, stepsPerDay, minsPerDay) {
  w.eval("(function(){ var i, d; state.stepLog = {}; state.studyLog = {}; for (i=0;i<7;i++){ d = addDaysStr(todayStr(), -i); state.stepLog[d] = " + stepsPerDay + "; state.studyLog[d] = " + minsPerDay + "; } saveState(); })()");
}
async function home(w) { w.eval("go('home')"); await wait(80); }

(async function main() {
  /* ===== A. Khach moi EN: khoi hien, 0%, chua du du lieu ===== */
  const w1 = loadWindow(); await land(w1); await home(w1);
  check("A1 (S1) home KHONG con khoi Your Journey tren hero (dashboard da go); hero chi con dong tien do 1 dong (SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0 11 -> 51)", !q(w1, "#yourJourney") && !q(w1, "#specToday") && appTxt(w1).indexOf("Band 0 → Band 1,0 · đã xong 0/58 bước") >= 0);
  check("A2 khoi co tieu de Your Journey + cap hien tai Band 0", journeyTxt(w1).indexOf("YOUR JOURNEY") >= 0 && journeyTxt(w1).indexOf("Band 0") >= 0);
  check("A3 cap tiep theo la Band 1,0", journeyTxt(w1).indexOf("Band 1,0") >= 0); /* SUA 23/12 v315 G3-B2: cap tiep theo 2,0->1,0 do F5b +chang dem Band 1,0 */
  check("A4 khach moi: yourJourneyInfo 0/58 buoc, khoi HIEN dong dem buoc 'Đã xong 0/58 bước chặng này' (SUA v291 S2-C2: tra lai dong dem buoc, thay v213 P4-5; van KHONG hien %; SUA 19/12 v308: 0/18 -> 0/58 do mo rong Band 0 11 -> 51; SUA v288 Đ1 S1-C2 (09/12/2026): 0/7->0/18)", w1.eval("yourJourneyInfo()").done === 0 && w1.eval("yourJourneyInfo()").total === 58 && journeyTxt(w1).indexOf("Đã xong 0/58 bước chặng này") >= 0 && journeyTxt(w1).indexOf("(0%)") < 0);
  check("A5 khach moi: dong chua du du lieu de uoc tinh", journeyTxt(w1).indexOf("Chưa đủ dữ liệu để ước tính") >= 0);
  check("A6 khoi nam ngay duoi dong ke hoach ngay (kiem o scratch specTodayHTML — S1 go khoi home, logic giu nguyen)", (function () { const t = todayScratchTxt(w1); return t.indexOf("Kế hoạch ngày") >= 0 && t.indexOf("Kế hoạch ngày") < t.indexOf("YOUR JOURNEY"); })());
  check("A7 thanh % rong 0% (scratch yourJourneyHTML)", journeyBar(w1) === "0%");
  check("A8 the Viec hom nay khach moi van nguyen (2 viec: bat dau + hoc tiep) — logic + scratch", (function () { const d = w1.eval("specTodayItems()"); return d.plan.length === 2 && todayScratchBtns(w1) === d.plan.length + d.extras.length; })());
  check("A9 tieu de the hien du 2 viec hom nay (scratch specTodayHTML)", todayScratchTxt(w1).indexOf("2 việc hôm nay") >= 0);

  /* ===== B. Gieo tien do that EN: 5/58 buoc chang 1 + toc do 2 buoc/ngay ===== */
  w1.eval("(function(){ learningSteps().slice(0,5).forEach(function(s){ state.progress['ch1:'+s.id] = {done:true, at: Date.now()}; }); state.goal = 30; saveState(); })()");
  seedPace(w1, 2, 30);
  await home(w1);
  check("B1 gieo 5/58 buoc chang 1 -> yourJourneyInfo 5/58, khoi HIEN dong dem buoc 'Đã xong 5/58 bước chặng này' (SUA v291 S2-C2: tra lai dong dem buoc, thay v213 P4-5; thanh % 9% kiem o B2; SUA 19/12 v308: 5/18 (28%) -> 5/58 (9%) do mo rong Band 0 11 -> 51; SUA v288 Đ1 S1-C2 (09/12/2026): 5/7->5/18)", w1.eval("yourJourneyInfo()").done === 5 && w1.eval("yourJourneyInfo()").total === 58 && journeyTxt(w1).indexOf("Đã xong 5/58 bước chặng này") >= 0 && journeyTxt(w1).indexOf("(28%)") < 0);
  check("B2 thanh % rong 9% (scratch yourJourneyHTML) (SUA 19/12 v308: 28% -> 9%, 5/58=8,6% lam tron 9%)", journeyBar(w1) === "9%");
  check("B3 uoc tinh dung cong thuc: 53 buoc con lai / 2 buoc/ngay = con khoang 3,8 tuan (SUA 19/12 v308: 13 buoc/7 ngay -> 53 buoc/3,8 tuan do mo rong Band 0)", journeyTxt(w1).indexOf("Học 30 phút/ngày thì còn khoảng 3,8 tuần tới Band 1,0") >= 0, journeyTxt(w1));
  /* (d) doi muc tieu ngay 30 -> 15 phut thi uoc tinh doi theo */
  w1.eval("state.goal = 15; saveState(); render();"); await wait(80);
  check("B4 doi muc tieu ngay 30 -> 15 phut: toc do du kien 1 buoc/ngay -> con khoang 1,8 thang (SUA 19/12 v308: 1,9 tuan -> 1,8 thang do 53 buoc con lai)", journeyTxt(w1).indexOf("Học 15 phút/ngày thì còn khoảng 1,8 tháng tới Band 1,0") >= 0, journeyTxt(w1));
  check("B5 (S1) home KHONG con khoi Your Journey (dashboard da go) + khong co #homeTodayMore; khoi van render day du o scratch", !q(w1, "#homeTodayMore") && !q(w1, ".home-hero #yourJourney") && journeyTxt(w1).indexOf("YOUR JOURNEY") >= 0);

  /* ===== G. Ghi stepLog that qua duong hoan thanh buoc ===== */
  const w2 = loadWindow(); await land(w2);
  check("G1 finishStep ghi stepLog (buoc ch1 vua xong lan dau)", (function () { w2.eval("state.stepLog = {}; finishStep('gram0');"); return w2.eval("state.stepLog[todayStr()]") === 1; })());
  check("G2 finishStep lai buoc da xong thi KHONG ghi them", (function () { w2.eval("finishStep('gram0');"); return w2.eval("state.stepLog[todayStr()]") === 1; })());
  check("G3 logStepDoneIfRb ghi key buoc RB that (read:0), loai key luyen tu do", (function () { w2.eval("logStepDoneIfRb('read:0'); logStepDoneIfRb('mix60:en'); logStepDoneIfRb('vocabPos:0'); logStepDoneIfRb('entryZero');"); return w2.eval("state.stepLog[todayStr()]") === 2; })());
  check("G4 tcMarkDone ghi stepLog, lam lai khong ghi them", (function () { w2.eval("state.tcDone = {}; tcMarkDone('v0'); tcMarkDone('v0');"); return w2.eval("state.stepLog[todayStr()]") === 3; })());
  check("G5 tpMarkDone ghi stepLog", (function () { w2.eval("state.tpDone = {}; tpMarkDone('h0');"); return w2.eval("state.stepLog[todayStr()]") === 4; })());
  check("G6 zhAwardOnce ghi buoc ZH (zhGram), KHONG ghi buoc pinyin (ph:)", (function () {
    const g = w2.eval("ZH_GRAMMAR.filter(function(g){return g.stage===1;})[0].id");
    w2.eval("zhAwardOnce('zhGram:" + g + "'); zhAwardOnce('ph:someid');");
    return w2.eval("state.stepLog[todayStr()]") === 5;
  })());

  /* ===== C. ZH: khoi hien dung cap HSK + % that ===== */
  const w3 = loadWindow(); await land(w3);
  check("C0 chuyen duoc sang track ZH", switchTrack(w3, "zh")); await wait(80); await home(w3);
  check("C1 khoi Your Journey ZH: Pinyin · Chặng 0 -> HSK 1, yourJourneyInfo 0/7 buoc (SUA 17/11 v213: ZH nguoi moi o chang 0 Pinyin 7 buoc, khong phai HSK 1 -> HSK 2, 0/87 buoc; SUA 15/11 v192: 0/76->0/82 do +6 muc ngu phap chang 1; SUA 15/11 v194: 0/82->0/87 do +5 muc ngu phap chang 1)", journeyTxt(w3).indexOf("Pinyin") >= 0 && journeyTxt(w3).indexOf("Chặng 0") >= 0 && journeyTxt(w3).indexOf("HSK 1") >= 0 && journeyTxt(w3).indexOf("0/87 bước") < 0 && w3.eval("yourJourneyInfo('zh')").done === 0 && w3.eval("yourJourneyInfo('zh')").total === 7, journeyTxt(w3));
  check("C2 ZH khach moi: chua du du lieu de uoc tinh", journeyTxt(w3).indexOf("Chưa đủ dữ liệu để ước tính") >= 0);
  w3.eval("(function(){ ZH_PH_STEPS.slice(0,2).forEach(function(s){ if(!state.zhPhDone) state.zhPhDone={}; state.zhPhDone[s.id]=true; }); saveState(); })()"); /* SUA 17/11 v213: ZH nguoi moi o chang 0 Pinyin — gieo 2 buoc Pinyin (khong phai 2 muc ngu phap chang 1, vi scope89 chang 0 khong dem ngu phap) */
  await home(w3);
  check("C3 ZH gieo 2 buoc Pinyin -> yourJourneyInfo 2/7 buoc (SUA 17/11 v213: 2/87 (2%) -> 2/7; SUA 15/11 v192: 2/76 (3%)->2/82 (2%) do +6 muc ngu phap chang 1; SUA 15/11 v194: 2/82->2/87 do +5 muc ngu phap chang 1)", w3.eval("yourJourneyInfo('zh')").done === 2 && w3.eval("yourJourneyInfo('zh')").total === 7 && journeyTxt(w3).indexOf("2/87 bước") < 0, journeyTxt(w3));
  check("C4 (S1) home ZH KHONG con khoi Your Journey (dashboard da go); khoi van render day du o scratch", !q(w3, "#homeTodayMore") && !q(w3, ".home-hero #yourJourney") && journeyTxt(w3).indexOf("YOUR JOURNEY") >= 0);

  /* ===== D. TP: khoi hien dung cap TOPIK + % that ===== */
  const w4 = loadWindow(); await land(w4);
  check("D0 chuyen duoc sang track TP", switchTrack(w4, "tp")); await wait(80); await home(w4);
  const tpNext = w4.eval("TP_STAGES[1].title");
  check("D1 khoi Your Journey TP: Hangul -> " + tpNext + ", yourJourneyInfo 0/6 buoc hoc (SUA 25/12 GĐ2 B-S3-03: 0/5 -> 0/6 do +st0 Viet chu Hangul, dem nhu buoc hoc; SUA 17/11 v213: 0/8 -> 0/5, scope89 chi dem 5 buoc hoc h0-h4, loai s0/s1/k0)", journeyTxt(w4).indexOf("Hangul") >= 0 && journeyTxt(w4).indexOf(tpNext) >= 0 && journeyTxt(w4).indexOf("0/8 bước") < 0 && w4.eval("yourJourneyInfo('tp')").done === 0 && w4.eval("yourJourneyInfo('tp')").total === 6, journeyTxt(w4));
  w4.eval("(function(){ TP_STAGES[0].steps.slice(0,3).forEach(function(id){ if(!state.tpDone) state.tpDone={}; state.tpDone[id]=true; }); saveState(); })()");
  await home(w4);
  check("D2 TP gieo 3/6 buoc hoc chang Hangul -> yourJourneyInfo 3/6 + thanh 50% (SUA 25/12 GĐ2 B-S3-03: 3/5 (60%) -> 3/6 (50%) do +st0; SUA 17/11 v213: 3/8 (38%) -> 3/5 (60%))", w4.eval("yourJourneyInfo('tp')").done === 3 && w4.eval("yourJourneyInfo('tp')").total === 6 && journeyTxt(w4).indexOf("3/8 bước") < 0 && journeyBar(w4) === "50%", journeyTxt(w4));

  /* ===== E. TC: khoi hien dung chang TOEIC + % that ===== */
  const w5 = loadWindow(); await land(w5);
  check("E0 chuyen duoc sang track TC", switchTrack(w5, "tc")); await wait(80); await home(w5);
  const tcNext = w5.eval("TC_STAGES[1].title");
  check("E1 khoi Your Journey TC: " + w5.eval("TC_STAGES[0].title") + " -> " + tcNext + ", SUA 31/12 v332: 0/135->0/136 do +g59 A13 vao chang 200 TC; yourJourneyInfo 0/136 buoc hoc (SUA 21/12 v310 GĐ3: 0/132->0/135 do F3 +3 tram TC chang 200; SUA 19/12 v308: 0/289 -> 0/132 do Đợt A chia lai TC: chang 200 304 -> 145 buoc, buoc hoc 289 -> 132; SUA 04/12 v280: 0/286 -> 0/289, +3 buoc so dem v378-v380 vao chang 450; SUA 02/12 v273: 0/283 -> 0/286, +3 bai Viet w14,w15,w24 vao chang 450; SUA 29/11 v268 V2: 0/281 -> 0/283, +2 tram g22/g38 vao chang 450; SUA 29/11 v266 W6: 0/279 -> 0/281; SUA 23/11 v242: 0/275 -> 0/279, +4 buoc tu vung v374-v377 vao chang 450; SUA 22/11 v236: 0/234 -> 0/275, +41 buoc tu vung v333-v373 vao chang 450; SUA 22/11 v235: 0/220 -> 0/234, +14 buoc tu vung v319-v332 vao chang 450; SUA 20/11 v226: 0/191 -> 0/220, +29 buoc tu vung v290-v318 vao chang 450; SUA v214 (f): 0/188 -> 0/191, +w8-w13; SUA 17/11 v213: 0/191 -> 0/188, scope89 loai p0/c0/m450; SUA v167 F3; khoi KHONG hien dong dem buoc — v213 P4-5 bo dong dem khoi text hien, chi kiem total qua yourJourneyInfo)", journeyTxt(w5).indexOf("Chặng 450") >= 0 && journeyTxt(w5).indexOf(tcNext) >= 0 && journeyTxt(w5).indexOf("0/275 bước") < 0 && w5.eval("yourJourneyInfo('tc')").done === 0 && w5.eval("yourJourneyInfo('tc')").total === 136, journeyTxt(w5));
  w5.eval("(function(){ if(!state.tcDone) state.tcDone={}; TC_STAGES[0].steps.slice(0,19).forEach(function(id){ state.tcDone[id]=true; }); saveState(); })()");
  await home(w5);
  check("E2 TC gieo 19 buoc chang 200 -> SUA 31/12 v332: 16/135->16/136 do +g59 A13 (16/136=11,8% lam tron 12%, thanh giu 12%); yourJourneyInfo 16/136 buoc hoc + thanh 12% (SUA 21/12 v311 L-09/L-10: 17/135 (13%) -> 16/135 (12%) do gom chum: o44 (nhap vai) doi vao 19 buoc dau chang 200 (p13/p14 + o44 khong tinh buoc hoc theo trackCurrentScope89 learnKinds); tong buoc hoc 135 khong doi; SUA 21/12 v310 GĐ3: 17/132->17/135 do F3 +3 tram TC chang 200, 17/135=12,6% lam tron 13%; SUA 19/12 v308: 15/289 (5%) -> 17/132 (13%) do Đợt A chia lai TC: chang 200 304 -> 145 buoc, buoc hoc 289 -> 132; 19 buoc dau nay co 2 buoc khong tinh buoc hoc, chi 17 buoc hoc, 17/132=12,9% lam tron 13%; SUA 04/12 v280: tong 286->289 do +3 buoc so dem v378-v380, 15/289=5,2% lam tron 5%; SUA 02/12 v273: 16/286 -> 15/286, thanh 6%->5%: dan xen lai chang 450 dua o0 (role, khong tinh buoc hoc) vao 19 buoc dau — 19 buoc dau nay co 3 phat am p0/p4/p5 + 1 nhap vai o0, chi 15 buoc hoc, 15/286=5,2% lam tron 5%; tong 283->286 do +3 bai Viet w14,w15,w24; SUA 29/11 v268 V2: 16/281 -> 16/283, +2 tram g22/g38 vao chang 450; SUA 29/11 v267 (TRIAGE-A): S1 dan xen lai chang 450 TC (interleaveStage450) — p8 doi tu vi tri 12 xuong 115 nen 19 buoc dau chi con 3 phat am (p0/p4/p5), buoc hoc 15->16, thanh 5%->6%; SUA 29/11 v266 W6: 18/279 (6%) -> 15/281 (5%), Math.round(15/281*100)=5 — 19 buoc dau nay co 4 buoc phat am p0/p4/p5/p8 khong tinh vao buoc hoc; SUA 23/11 v242: 18/275 (7%) -> 18/279 (6%), Math.round(18/279*100)=6; SUA 22/11 v236: 18/234 (8%) -> 18/275 (7%), Math.round(18/275*100)=7; SUA 22/11 v235: 18/220 (8%) -> 18/234 (8%), Math.round(18/234*100)=8; SUA 20/11 v226: 18/191 (9%) -> 18/220 (8%), Math.round(18/220*100)=8; SUA v214 (f): 18/188 (10%) -> 18/191 (9%), Math.round(18/191*100)=9; 19 buoc dau co p0 khong tinh vao buoc hoc; SUA v167 F3)", w5.eval("yourJourneyInfo('tc')").done === 16 && w5.eval("yourJourneyInfo('tc')").total === 136 && journeyTxt(w5).indexOf("18/279 bước") < 0 && journeyBar(w5) === "12%", journeyTxt(w5));

  /* ===== F. The Viec hom nay van du 3 nhiem vu (khong mat nut) ===== */
  const w6 = loadWindow(); await land(w6);
  w6.eval("(function(){ state.pronDiag = { en: { weak: [{ sym: 'θ', symVi: 'âm /θ/', target: { kind: 'ph', sym: 'θ' } }, { sym: 'ʃ', symVi: 'âm /ʃ/', target: { kind: 'ph', sym: 'ʃ' } }], date: todayStr(), scores: [{ w: 'think', show: 'think', read: '/θɪŋk/', vi: 'nghĩ', sym: 'θ', symVi: 'âm /θ/', target: { kind: 'ph', sym: 'θ' }, score: 0, heard: 'ting' }] } }; state.hard = { 'w:think': { kind: 'srs', qi: 'w:think', fails: 2, done: false } }; saveState(); })()");
  await home(w6);
  check("F1 the Viec hom nay van du 3 nhiem vu ngay (2 am yeu + 1 tu sai)", (function () { const d = w6.eval("specTodayItems()"); return d.plan.length === 3; })(), "plan=" + w6.eval("specTodayItems().plan.length"));
  check("F2 so nut Vao lam trong the = so nhiem vu ke hoach + muc cho cham (scratch specTodayHTML)", (function () { const d = w6.eval("specTodayItems()"); return todayScratchBtns(w6) === d.plan.length + d.extras.length; })());
  check("F3 khoi Your Journey khong day mat tieu de 3 viec hom nay (scratch specTodayHTML)", todayScratchTxt(w6).indexOf("3 việc hôm nay") >= 0);

  console.log("TONG: pass=" + (total - fails) + " fail=" + fails + " total=" + total);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log("ERROR", e); process.exit(1); });
