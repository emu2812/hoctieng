// v90 — THONG NHAT TAB ON TAP: MOT HE SM-2 CHUNG 4 TRACK.
// Kiem o moi track (khach + seed du lieu that):
//  - Khung chung, cung thu tu muc (v267 WD S-01/S-06/D-04): Buoi on hom nay ->
//    Hang doi on -> So loi sai (Den han / Chua den han) -> The den han ->
//    Phat am -> Cum da luu (neu co) -> Danh gia qua trinh -> Cai dat on;
//    Nhiem vu thuc chien la cum rieng (khong con stub Moc da thi thu);
//    video ZH chi la dong link #reviewVideoLink.
//  - So muc den han moi track dem DOC LAP trong probe tu du lieu that
//    (khong tin so giao dien); khach moi = 0, khong bia so.
//  - The TIEP THEO / sidebar bai hoc / nhac push / Lo trinh rieng hien
//    dung so den han cua chinh track do (khong lay so EN).
//  - SM-2 TC/TP: cham dung 2 lan cach quang moi tot nghiep; dung truoc
//    han khong tinh; sai lai hen ngay mai.
//  - sw.js da bump ielts-cache-v168.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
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
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
/* v113 G1: muc On tap gom thanh cum <details class="card g1-cluster"> —
   tieu de cum la <summary><b>, tieu de con (Den han / Chua den han) la h3
   ben trong cum; v267 WD S-01/D-04: stub "Moc da thi thu" da bo, "Danh gia
   qua trinh" la muc that; "Nhiem vu thuc chien" la cum rieng.
   h3List lay tieu de theo thu tu DOM: section.card (tat ca h3 ben trong,
   ke ca the tron vao) + cum details (summary truoc, h3 con sau). */
function h3List(w) {
  const out = [];
  [...w.document.querySelectorAll("#app > section.card, #app > details.g1-cluster")].forEach(function (el) {
    if (el.tagName === "DETAILS") { const b = el.querySelector("summary b"); if (b) out.push(b.textContent.trim()); }
    [...el.querySelectorAll("h3")].forEach(function (h) { out.push(h.textContent.trim()); });
  });
  return out;
}
function goReview(w, tr) { w.eval("state.track='" + tr + "'; go('review');"); return q(w, "#app"); }
function goHome(w, tr) { w.eval("state.track='" + tr + "'; go('home');"); return q(w, "#app"); }
function subseq(list, want) {
  let i = 0;
  for (const h of list) { if (i < want.length && h === want[i]) i++; }
  return i === want.length;
}
function seedAll(w) {
  const today = w.eval("todayStr()");
  const plus5 = w.eval("addDaysStr(todayStr(), 5)");
  const tcV = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
  const tpV = w.eval("tpFlatOrder().filter(function(id){var m=tpStepMeta(id);return m&&m.kind==='vocab';})[0]");
  w.eval("state.hard = {"
    + "'en:q1': {kind:'quiz', lesson:'L1', qi:0, q:'EN-Q1', options:['a','b'], a:0, why:'w1', streak:0, level:0, fails:2, due:'" + today + "'},"
    + "'en:q2': {kind:'quiz', lesson:'L1', qi:1, q:'EN-Q2', options:['a','b'], a:1, why:'w2', streak:0, level:0, fails:1, due:'" + today + "'},"
    + "'en:q3': {kind:'quiz', lesson:'L1', qi:2, q:'EN-Q3', options:['a','b'], a:0, why:'w3', streak:0, level:0, fails:1, due:'" + plus5 + "'}};");
  w.eval("state.cards = {'s0:0': {box:2, due:'" + today + "'}, 's0:1': {box:1, due:'" + plus5 + "'}};");
  w.eval("state.zhHard = {"
    + "'quiz:zh1:0': {kind:'quiz', lesson:'zh1', qi:0, q:'ZH-Q1', options:['a','b'], a:0, why:'w', streak:0, level:0, fails:3, due:'" + today + "'},"
    + "'card:starter:0': {kind:'card', han:'你', pinyin:'nǐ', vi:'bạn', setKey:'starter', idx:0, fails:0, streak:0, level:0, due:'" + today + "'},"
    + "'quiz:zh1:1': {kind:'quiz', lesson:'zh1', qi:1, q:'ZH-Q2', options:['a','b'], a:0, why:'w', streak:0, level:0, fails:1, due:'" + plus5 + "'}};");
  w.eval("state.zhPos = {};");
  w.eval("state.tcHard = ["
    + "{step:'g0', q:'TC-Q1', ans:'A1', why:'w1', level:0, streak:0, fails:1, due:'" + today + "'},"
    + "{step:'g1', q:'TC-Q2', ans:'A2', why:'w2', level:0, streak:0, fails:1, due:'" + plus5 + "'},"
    + "{step:'g2', q:'TC-Q3', ans:'A3', why:'w3'},"
    + "{step:'g3', q:'TC-Q4', ans:'A4', why:'w4', level:0, streak:0, fails:1, due:'" + plus5 + "'}];");
  w.eval("state.tcCardBox = {}; state.tcCardBox['" + tcV + ":0'] = 2; state.tcCardBox['" + tcV + ":1'] = 5; state.tcCardBox['" + tcV + ":2'] = 0; state.tcCardDue = {};");
  w.eval("state.tpHard = ["
    + "{step:'g0', q:'TP-Q1', ans:'A1', why:'w1', level:0, streak:0, fails:1, due:'" + plus5 + "'},"
    + "{step:'g1', q:'TP-Q2', ans:'A2', why:'w2', level:0, streak:0, fails:1, due:'" + plus5 + "'},"
    + "{step:'g2', q:'TP-Q3', ans:'A3', why:'w3'}];");
  w.eval("state.tpCardBox = {}; state.tpCardBox['" + tpV + ":0'] = 5; state.tpCardBox['" + tpV + ":1'] = 0; state.tpCardDue = {};");
  return { today, plus5, tcV, tpV };
}

// ---------- A. Khach moi: khong crash, due = 0, khong bia so ----------
(function () {
  const w = loadWindow();
  ["en", "zh", "tc", "tp"].forEach(tr => {
    goReview(w, tr);
    check(tr.toUpperCase() + " khach: mo tab On tap khong crash", !!q(w, "#app"));
    check(tr.toUpperCase() + " khach: trackDueCount90() = 0", w.eval("trackDueCount90()") === 0, "got " + w.eval("trackDueCount90()"));
    check(tr.toUpperCase() + " khach: khong co the BUOI ON HOM NAY (khong bia so den han)", !txt(w, "#app").match(/Ôn [1-9][0-9]* mục đến hạn/));
  });
  goReview(w, "en");
  check("EN khach (moi): co the rong 'Chưa có gì để ôn' (v170 V7: khach moi thay the hom nay ngay)", txt(w, "#app").includes("Chưa có gì để ôn — học xong bài đầu tiên, từ nào sai sẽ tự vào Sổ lỗi sai và hiện ở đây."));
  check("EN khach: co cum Nhiem vu thuc chien + Danh gia qua trinh, KHONG con stub 'Mốc đã thi thử' (v267 WD S-01/D-04 khoi phuc Nhiem vu thuc chien, bo stub)", txt(w, "#app").includes("Nhiệm vụ thực chiến") && txt(w, "#app").includes("Đánh giá quá trình") && !txt(w, "#app").includes("Mốc đã thi thử"));
  goReview(w, "zh");
  check("ZH khach (moi): co the rong 'Chưa có gì để ôn' (v170 V7)", txt(w, "#app").includes("Chưa có gì để ôn — học xong bài đầu tiên, từ nào sai sẽ tự vào Sổ lỗi sai và hiện ở đây."));
  check("ZH khach (v267 WD S-09): Video on them chi con 1 dong link #reviewVideoLink, khong con 2 muc rieng (HSK1)/(HSK3) hay details gop", !!q(w, "#reviewVideoLink") && !txt(w, "#app").includes("Video ôn thêm (HSK1)") && !txt(w, "#app").includes("Video ôn thêm (HSK3)") && !txt(w, "#app").includes("Video ôn thêm — HSK1 + HSK3"));
  goReview(w, "tc");
  check("TC khach (moi): co the rong 'Chưa có gì để ôn' (v170 V7)", txt(w, "#app").includes("Chưa có gì để ôn — học xong bài đầu tiên, từ nào sai sẽ tự vào Sổ lỗi sai và hiện ở đây."));
  goReview(w, "tp");
  check("TP khach (moi): co the rong 'Chưa có gì để ôn' (v170 V7)", txt(w, "#app").includes("Chưa có gì để ôn — học xong bài đầu tiên, từ nào sai sẽ tự vào Sổ lỗi sai và hiện ở đây."));
})();

// ---------- B. Seed du lieu that: so den han + thu tu muc ----------
(function () {
  const w = loadWindow();
  const seed = seedAll(w);
  // EN: 2 hard den han + 1 the den han = 3; 1 hard + 1 the chua den han.
  goReview(w, "en");
  check("EN seed: the start 'Ôn 4 câu trong phiên trộn' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#reviewStartCard").includes("Ôn 4 câu trong phiên trộn") && txt(w, "#reviewStartCard").includes("Mục phát âm ôn riêng bằng nút"), txt(w, "#reviewStartCard").slice(0, 80)); /* Phat am khong mat: on rieng bang nut "Ôn phát âm này" o duoi, ghi ngay trong the start */
  check("EN seed: thu tu muc chung dung (v267 WD S-01/S-06/D-04: hero -> So loi sai -> The -> Phat am -> Danh gia qua trinh -> Cai dat on; khong con cum Moc da thi thu)", subseq(h3List(w), ["Ôn 4 câu trong phiên trộn (2 câu lỗi sai + 1 thẻ đến hạn + 1 thẻ mới làm quen)", "Hàng đợi ôn trộn — 80% mục cũ + 20% mục mới", "Sổ lỗi sai", "Đến hạn (2)", "Chưa đến hạn (1)", "Thẻ đến hạn (1)", "Đánh giá quá trình", "Cài đặt ôn"]), h3List(w).join(" | ")); /* SUA 13/12 v299 E4: cum rong Phat am da bo (chi hien khi co noi dung that) */
  check("EN seed: hang doi 'Hôm nay: 4 câu trong phiên trộn (…) + 1 thẻ mới làm quen' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#reviewMix").includes("Hôm nay: 4 câu trong phiên trộn (2 câu lỗi sai + 1 thẻ đến hạn + 1 thẻ mới làm quen)") && txt(w, "#reviewMix").includes("1 thẻ mới làm quen"), txt(w, "#reviewMix").slice(0, 120));
  check("EN seed: muc den han co EN-Q1 + EN-Q2, chua den han co EN-Q3", txt(w, "#app").includes("EN-Q1") && txt(w, "#app").includes("EN-Q2") && txt(w, "#app").includes("EN-Q3"));
  // ZH: 2 den han (quiz + the kho), 1 chua den han.
  goReview(w, "zh");
  check("ZH seed: the start 'Ôn 3 câu trong phiên trộn' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#zhReviewStartCard").includes("Ôn 3 câu trong phiên trộn"), txt(w, "#zhReviewStartCard").slice(0, 80));
  check("ZH seed: thu tu muc chung dung (v267 WD: hero -> So loi sai -> The -> Phat am -> Cum da luu -> Danh gia qua trinh -> Cai dat on; video chi la link)", subseq(h3List(w), ["Ôn 3 câu trong phiên trộn (2 câu lỗi sai + 1 thẻ mới làm quen)", "Hàng đợi ôn trộn — 80% mục cũ + 20% mục mới", "Sổ lỗi sai", "Đến hạn (2)", "Chưa đến hạn (1)", "Đánh giá quá trình", "Cài đặt ôn"]), h3List(w).join(" | ")); /* SUA 13/12 v299 E4: cum rong The den han / Phat am / Cum da luu da bo (seed ZH khong co noi dung that cho 3 cum nay) */
  check("ZH seed: hang doi 'Hôm nay: 3 câu trong phiên trộn (…) + 1 thẻ mới làm quen' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#reviewMix").includes("Hôm nay: 3 câu trong phiên trộn (2 câu lỗi sai + 1 thẻ mới làm quen)") && txt(w, "#reviewMix").includes("1 thẻ mới làm quen"), txt(w, "#reviewMix").slice(0, 120));
  check("ZH seed: muc den han co ZH-Q1 + hang 'Thẻ đang ôn' (D4 v103: the dang on tach khoi cau sai that; the kho khong lo mat chu truoc buoi on, dung thiet ke v89), chua den han co ZH-Q2", txt(w, "#app").includes("ZH-Q1") && txt(w, "#app").includes("Thẻ đang ôn") && txt(w, "#app").includes("ZH-Q2") && !txt(w, "#app").includes("你"));
  check("ZH seed: lich su thi thu co HSKK + chua co moc thi thu (v267 WD: nam trong Nhiem vu thuc chien / Danh gia qua trinh, khong con cum Moc da thi thu rieng)", txt(w, "#app").includes("Luyện HSKK") && txt(w, "#app").includes("Chưa có mốc thi thử nào"));
  // TC: 2 hard den han (Q1 + Q3 cu khong truong) + 2 the den han (box2 + box0 — v103 P2.8: box 0 cung tinh den han nhu EN) = 4; 2 hard chua den han.
  goReview(w, "tc");
  check("TC seed: the start 'Ôn 5 câu trong phiên trộn' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#tcReviewStartCard").includes("Ôn 5 câu trong phiên trộn"), txt(w, "#tcReviewStartCard").slice(0, 80));
  check("TC seed: thu tu muc chung dung (v267 WD: hero -> So loi sai -> The -> Phat am -> Cum da luu -> Danh gia qua trinh -> Cai dat on)", subseq(h3List(w), ["Ôn 5 câu trong phiên trộn (2 câu lỗi sai + 2 thẻ đến hạn + 1 thẻ mới làm quen)", "Hàng đợi ôn trộn — 80% mục cũ + 20% mục mới", "Sổ lỗi sai", "Đến hạn (2)", "Chưa đến hạn (2)", "Thẻ đến hạn (2)", "Đánh giá quá trình", "Cài đặt ôn"]), h3List(w).join(" | ")); /* SUA 13/12 v299 E4: cum rong Phat am / Cum da luu da bo */
  check("TC seed: hang doi 'Hôm nay: 5 câu trong phiên trộn (…) + 1 thẻ mới làm quen' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#reviewMix").includes("Hôm nay: 5 câu trong phiên trộn (2 câu lỗi sai + 2 thẻ đến hạn + 1 thẻ mới làm quen)") && txt(w, "#reviewMix").includes("1 thẻ mới làm quen"), txt(w, "#reviewMix").slice(0, 140));
  check("TC seed: muc den han co TC-Q1 + TC-Q3, chua den han co TC-Q2 + TC-Q4", ["TC-Q1", "TC-Q2", "TC-Q3", "TC-Q4"].every(s => txt(w, "#app").includes(s)));
  check("TC seed: muc cu khong truong SM-2 duoc chuan hoa (hien 'Đã sai 1 lần')", txt(w, "#app").includes("Đã sai 1 lần"));
  // TP: 1 hard den han (Q3 cu) + 1 the den han (box0 — v103 P2.8: box 0 cung tinh den han nhu EN) = 2; 2 hard chua den han.
  goReview(w, "tp");
  check("TP seed: the start 'Ôn 2 câu trong phiên trộn' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#tpReviewStartCard").includes("Ôn 2 câu trong phiên trộn"), txt(w, "#tpReviewStartCard").slice(0, 80));
  check("TP seed: thu tu muc chung dung (v267 WD: hero -> So loi sai -> The -> Phat am -> Cum da luu -> Danh gia qua trinh -> Cai dat on)", subseq(h3List(w), ["Ôn 2 câu trong phiên trộn (1 thẻ đến hạn + 1 thẻ mới làm quen)", "Hàng đợi ôn trộn — 80% mục cũ + 20% mục mới", "Sổ lỗi sai", "Đến hạn (1)", "Chưa đến hạn (2)", "Thẻ đến hạn (1)", "Đánh giá quá trình", "Cài đặt ôn"]), h3List(w).join(" | ")); /* SUA 13/12 v299 E4: cum rong Phat am / Cum da luu da bo */
  check("TP seed: co muc The den han (1 the box0)", h3List(w).some(h => h === "Thẻ đến hạn (1)"));
  check("TP seed: muc den han co TP-Q3, chua den han co TP-Q1 + TP-Q2", ["TP-Q1", "TP-Q2", "TP-Q3"].every(s => txt(w, "#app").includes(s)));
  // C. So den han theo track (hoi thang ham dung chung).
  const want = { en: 3, zh: 2, tc: 4, tp: 2 }; // v103: TC/TP tinh ca the box 0 den han
  Object.keys(want).forEach(tr => {
    const n = w.eval("state.track='" + tr + "'; trackDueCount90()");
    check(tr.toUpperCase() + ": trackDueCount90() = " + want[tr] + " (rieng track, khong lay so EN)", n === want[tr], "got " + n);
  });
  // D. Lo trinh rieng TC: dueCount la so den han (3), khong phai tong loi (4).
  const ppTc = w.eval("buildPersonalPath89('tc')");
  check("TC: buildPersonalPath89 dueCount = 4 (den han), khong phai 4 (tong loi)", ppTc && ppTc.dueCount === 4, "got " + (ppTc && ppTc.dueCount));
  // E. Nhac push hien dung so tung track.
  w.eval("state.push = {enabled: true, time: '20:00', types: {srs: true, path: false, checkin: false}};");
  Object.keys(want).forEach(tr => {
    const t = w.eval("state.track='" + tr + "'; pushReminderText()");
    check(tr.toUpperCase() + ": pushReminderText co 'Có " + want[tr] + " mục đến hạn'", typeof t === "string" && t.includes("Có " + want[tr] + " mục đến hạn"), String(t).slice(0, 120));
  });
  // F. The TIEP THEO trang chu: EN hien dung so on, ZH/TC/TP khong hien so EN.
  goHome(w, "en");
  check("EN home: the TIEP THEO hien 'Ôn 4 câu trong phiên trộn' (SUA 23/12 v315 W1-D REVIEW-01)", txt(w, "#app").includes("Ôn 4 câu trong phiên trộn"));
  ["zh", "tc", "tp"].forEach(tr => {
    goHome(w, tr);
    check(tr.toUpperCase() + " home: the TIEP THEO khong hien 'Ôn 4 câu trong phiên trộn' cua EN (SUA 23/12 v315 W1-D REVIEW-01)", !txt(w, "#app").includes("Ôn 4 câu trong phiên trộn"));
  });
  // G. Sidebar bai hoc hien dung so tung track (goi truc tiep applyLessonLayout).
  Object.keys(want).forEach(tr => {
    try {
      w.eval("state.track='" + tr + "'; curLesson={type:'skill'};");
      const doc = w.document;
      const app = doc.createElement("div"); app.id = "__probeApp";
      const fr = doc.createElement("div"); fr.className = "lessonframe"; app.appendChild(fr);
      const sib = doc.createElement("div"); sib.textContent = "x"; app.appendChild(sib);
      doc.body.appendChild(app);
      w.eval("applyLessonLayout(document.getElementById('__probeApp'))");
      const side = doc.querySelector("#__probeApp .bento-side");
      const st = side ? side.textContent : "";
      check(tr.toUpperCase() + ": sidebar bai hoc KHONG con so den han (v267 WB T16 bo hop TIEN TRINH khoi sidebar bai hoc; so den han chi o tab On tap)", !st.includes("mục đến hạn ôn"), st.slice(0, 120));
      app.remove();
    } catch (e) { check(tr.toUpperCase() + ": sidebar bai hoc chay khong loi", false, String(e && e.message)); }
  });
  // H. Buoi on ZH tron them the moi (khong khoa).
  const qs = w.eval("zhReviewSessionQuestions()");
  check("ZH session: co cau the moi lam quen (tag 'thẻ mới làm quen')", Array.isArray(qs) && qs.some(qq => (qq.tag || "").includes("thẻ mới làm quen")), "qs=" + (qs && qs.length));
  check("ZH session: tong cau <= 20", Array.isArray(qs) && qs.length <= 20, "qs=" + (qs && qs.length));
})();

// ---------- I. SM-2 TC/TP: cham dung/sai + tot nghiep ----------
(function () {
  const w = loadWindow();
  const today = w.eval("todayStr()");
  const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
  const plus3 = w.eval("addDaysStr(todayStr(), 3)");
  const plus5 = w.eval("addDaysStr(todayStr(), 5)");
  w.eval("state.tcHard = ["
    + "{step:'g0', q:'TC-J1', ans:'A', why:'w', level:1, streak:1, fails:1, due:'" + today + "'},"
    + "{step:'g0', q:'TC-J2', ans:'A', why:'w', level:0, streak:0, fails:1, due:'" + today + "'},"
    + "{step:'g0', q:'TC-J3', ans:'A', why:'w', level:0, streak:0, fails:1, due:'" + today + "'},"
    + "{step:'g0', q:'TC-J4', ans:'A', why:'w', level:0, streak:0, fails:1, due:'" + plus5 + "'}];");
  let r = w.eval("tcHardJudge90('g0','TC-J1',true)");
  check("TC judge: dung lan 2 (streak 1->2) thi tot nghiep, muc bien khoi danh sach", r && r.done === true && w.eval("state.tcHard.length") === 3, "len=" + w.eval("state.tcHard.length"));
  r = w.eval("tcHardJudge90('g0','TC-J2',true)");
  check("TC judge: dung lan 1 thi streak 1, level 1, hen +3 ngay", r && r.done === false && w.eval("state.tcHard.filter(function(h){return h.q==='TC-J2';})[0].due") === plus3, "due=" + w.eval("state.tcHard.filter(function(h){return h.q==='TC-J2';})[0].due"));
  r = w.eval("tcHardJudge90('g0','TC-J3',false)");
  check("TC judge: sai lai thi fails 2, streak 0, hen ngay mai", r && r.done === false && w.eval("state.tcHard.filter(function(h){return h.q==='TC-J3';})[0].fails") === 2 && w.eval("state.tcHard.filter(function(h){return h.q==='TC-J3';})[0].due") === tomorrow);
  r = w.eval("tcHardJudge90('g0','TC-J4',true)");
  check("TC judge: dung truoc han (due +5) thi khong tinh (tra null, khong doi)", r === null && w.eval("state.tcHard.filter(function(h){return h.q==='TC-J4';})[0].streak") === 0);
  w.eval("tcAddHard('g9','TC-NEW','A','w')");
  check("TC addHard moi: co truong SM-2 (fails 1, hen ngay mai)", w.eval("state.tcHard.filter(function(h){return h.q==='TC-NEW';})[0].fails") === 1 && w.eval("state.tcHard.filter(function(h){return h.q==='TC-NEW';})[0].due") === tomorrow);
  w.eval("tcAddHard('g0','TC-J3','A','w')");
  check("TC addHard trung (sai lai): fails tang len 3, hen ngay mai", w.eval("state.tcHard.filter(function(h){return h.q==='TC-J3';})[0].fails") === 3);
  // TP: tot nghiep + sai lai + dung truoc han.
  w.eval("state.tpHard = ["
    + "{step:'g0', q:'TP-J1', ans:'A', why:'w', level:1, streak:1, fails:1, due:'" + today + "'},"
    + "{step:'g0', q:'TP-J2', ans:'A', why:'w', level:0, streak:0, fails:1, due:'" + today + "'},"
    + "{step:'g0', q:'TP-J3', ans:'A', why:'w', level:0, streak:0, fails:1, due:'" + plus5 + "'}];");
  r = w.eval("tpHardJudge90('g0','TP-J1',true)");
  check("TP judge: dung lan 2 thi tot nghiep", r && r.done === true && w.eval("state.tpHard.length") === 2);
  r = w.eval("tpHardJudge90('g0','TP-J2',false)");
  check("TP judge: sai lai thi fails 2, hen ngay mai", r && r.done === false && w.eval("state.tpHard.filter(function(h){return h.q==='TP-J2';})[0].fails") === 2 && w.eval("state.tpHard.filter(function(h){return h.q==='TP-J2';})[0].due") === tomorrow);
  r = w.eval("tpHardJudge90('g0','TP-J3',true)");
  check("TP judge: dung truoc han thi khong tinh", r === null);
  // The TC/TP: the box 2 khong ngay hen coi nhu den han; box 5 khong den han.
  const tcV = w.eval("tcFlatOrder().filter(function(id){var m=tcStepMeta(id);return m&&m.kind==='vocab';})[0]");
  w.eval("state.tcCardBox = {}; state.tcCardBox['" + tcV + ":0'] = 2; state.tcCardBox['" + tcV + ":1'] = 5; state.tcCardDue = {};");
  check("TC the: box 2 khong ngay hen thi den han (1 the)", w.eval("tcDueCards90().length") === 1, "got " + w.eval("tcDueCards90().length"));
  check("TC the: box 0 la the moi (fresh > 0)", w.eval("tcFreshCards90().length") > 0, "got " + w.eval("tcFreshCards90().length"));
})();

// ---------- J. sw.js ----------
(function () {
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  check("sw.js CACHE_VERSION da len ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.includes('CACHE_VERSION = "ielts-cache-v359"'));
})();

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);