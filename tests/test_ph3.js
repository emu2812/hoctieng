/* Test jsdom đợt phát âm đợt 3 + 3 bổ sung (25/10):
   - Bỏ hình miệng vẽ: chỉ video BBC + miêu tả chi tiết (thay test ảnh động cũ).
   - Khu tập Bước 7 chỉ đúng 1 nút "Phát âm" (camera+mic cùng lần tập, AI chấm luôn).
   - Gỡ hết chỗ chữ cái, chỉ để âm.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ph3.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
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
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* v176 N8: gia lap may co mic (SR) de khoi P3 ve o che do noi — khong stub thi khoi ve o go (luat v112). */
  w.SpeechRecognition = function () {}; w.webkitSpeechRecognition = w.SpeechRecognition;
  // Qua man mo dau nhu nguoi dung that (26/10/2026): Bo qua (khach) -> chon Tieng Anh.
  // Khong qua buoc nay, man auth chan nen khong co [data-step=pron1].
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  /* v183: onboarding 1 man S1 — da dat onboardingDone=true o tren, khong can bam Bo qua nua. */
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function phEntry(w, sym) {
  return (w.RB_PH1 || []).concat(w.RB_PH2 || []).find((x) => x.s === sym);
}
function seedWith(doneSyms) {
  const phDone = {};
  doneSyms.forEach((s) => { phDone[s] = true; });
  return JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: phDone, testDone: false, xpClaimed: {}, migrated: false });
}
function openPronTable(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") click(w, "#nudgeGo");
}
function openSound(w, sym) {
  const btns = Array.from(w.document.querySelectorAll(".ph-btn"));
  const b = btns.find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click();
  return b;
}

/* ============ Suite A: không hình vẽ, video + miêu tả chi tiết đủ 44 âm ============ */
console.log("\n== Suite A: video + miêu tả chi tiết, không hình vẽ ==");
{
  const { w } = loadWindow(null);
  const all = (w.RB_PH1 || []).concat(w.RB_PH2 || []);
  check("A0 đủ 44 âm", all.length === 44, "got " + all.length);
  const bad = [];
  /* SUA 12/12 v294 F S2-1/S3: phDetailHTML chết đã gỡ; tipText tới người học
     ở dòng 3 màn khẩu hình (pronFlowMouthLines), câu/từ neo ở pronFlowAnchorData. */
  all.forEach((p) => {
    const lines = w.pronFlowMouthLines("en", p.s);
    const d = w.pronFlowAnchorData("en", p.s);
    /* SUA 30/12 v330: khung mac dinh la My — tipText so theo khung dang bat (phUsKey/phEntry),
       giong v294 S2-1; 10 am My co tipText My rieng. /ɡ/ van fail (phUsKey ɡ->g khong co entry,
       dong khau hinh /ɡ/ rong o khung My — loi map PR-SYS v330, loai (c), giong v294). */
    const usM = (typeof w.phEnFrame === "function" && w.phEnFrame() === "us");
    const pe = usM ? w.phEntry(w.phUsKey(p.s), true) : null;
    const tip = (pe && pe.tipText) ? pe.tipText : p.tipText;
    if (!lines.some((ln) => ln.includes(tip))) bad.push(p.s + ":tip");
    if (!d.anchor || !d.sentence || !d.phrase) bad.push(p.s + ":anchor");
    if (lines.join(" ").includes("ph-anim")) bad.push(p.s + ":còn hình vẽ");
  });
  check("A1 đủ 44 âm: tipText ở dòng khẩu hình + neo/cụm/câu, phDetailHTML đã gỡ (SUA 30/12 v330: tipText so theo khung My mac dinh)", bad.length === 0 && typeof w.phDetailHTML === "undefined", bad.join(","));
  check("A2 hàm vẽ miệng đã gỡ khỏi code", typeof w.mouthSVG === "undefined" && typeof w.frontMouthSVG === "undefined" && typeof w.mouthFiguresHTML === "undefined" && typeof w.phAnimFrames === "undefined" && typeof w.mirrorModelHTML === "undefined", [typeof w.mouthSVG, typeof w.mouthFiguresHTML].join(","));
  check("A3 hàm renderAz đã gỡ", typeof w.renderAz === "undefined" && typeof w.RB_AZ_GROUPS === "undefined" && typeof w.RB_AZ_QUIZ === "undefined", [typeof w.renderAz, typeof w.RB_AZ_GROUPS].join(","));
}

/* ============ Suite B: thứ tự HTML Bước 1 ============ */
console.log("\n== Suite B: bố cục Bước 1 ==");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  openSound(w, "m");
  const app = w.document.querySelector("#app");
  /* SUA 11/12 v294: bai am 7 man: sub0 neo -> sub1 video -> sub2 khau hinh; chip buoc/ban do da bo khoi man bai. */
  let html = app.innerHTML;
  check("B1 màn đầu sub0 neo: tu neo + nut Nghe, chua video/khoi mieu ta dai", html.includes("Neo âm") && !!app.querySelector("#phHearEx") && !app.querySelector("#phSegFrame") && !html.includes("data-ph-detail") && !html.includes('id="phSpeak"'));
  w.eval("curLesson.sub = 1; render();"); html = app.innerHTML;
  check("B2 sub1 video: caption video day dung am + kenh day tieng Viet", html.includes("Video dạy âm /m/") && html.includes("Dan Hauer"));
  w.eval("curLesson.sub = 2; render();"); html = app.innerHTML;
  check("B3 sub2 khau hinh gon, khong khoi mieu ta chi tiet cu", html.includes("Khẩu hình") && app.querySelectorAll("[data-ph-detail]").length === 0);
  check("B4 man bai KHONG dai chip buoc/ban do (QT-34), chi mot dong dinh huong Man x/7", !app.querySelector("#phSteps") && html.includes("Màn 3/7"));
  w.eval("curLesson.sub = 0; render();"); html = app.innerHTML;
  check("B5 đầu bài có ký hiệu + từ neo + nghĩa", html.includes("/m/") && html.includes("man") && html.includes("người đàn ông"), html.slice(0, 300));
  w.eval("curLesson.sub = 1; render();");
  check("B6 iframe video là video riêng âm /m/ của Dan Hauer", (app.querySelector("#phSegFrame") || {}).getAttribute("src") === "https://www.youtube-nocookie.com/embed/8meCF9Hrj4U?rel=0", (app.querySelector("#phSegFrame") || {}).getAttribute("src"));
}

/* ============ Suite C: man chon am 44 (SUA 11/12 v294: ban do #phMap trong man bai da bo) ============ */
console.log("\n== Suite C: man chon am ============ ");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  check("C1 man chon bai co 43 nut am (khung My mac dinh; 44 o khung Anh), KHONG #phMap trong man bai", w.document.querySelectorAll(".ph-btn").length === 43 && !w.document.querySelector("#phMap"));
  const btns = Array.from(w.document.querySelectorAll(".ph-btn")).map((b) => b.dataset.s);
  check("C2 du 43 nut (khung My) theo dung thu tu phAllOrder tru ɒ (SUA 30/12 v330)", btns.length === 43 && btns.join("|") === w.phAllOrder().filter((s) => s !== "ɒ").join("|"), "n=" + btns.length);
  const mBtn = w.document.querySelector('.ph-btn[data-s="m"]');
  const nBtn = w.document.querySelector('.ph-btn[data-s="n"]');
  check("C4 trang thai: am dang hoc m noi bat (cur), am sau n KHOA (lock)", mBtn && mBtn.className.includes("cur") && nBtn && nBtn.className.includes("lock"), "m=" + (mBtn && mBtn.className) + " n=" + (nBtn && nBtn.className));
  nBtn.click();
  check("C5 bam am sau -> KHOA: khong mo bai, hien hop khoa", w.eval("curLesson && curLesson.sound") !== "n" && (w.document.querySelector("#nudgeModal") || {}).style.display === "flex", "sound=" + w.eval("curLesson && curLesson.sound"));
  const { w: w2 } = loadWindow({ ielts_rebuild_v1: seedWith(["m"]) });
  openPronTable(w2);
  const mBtn2 = w2.document.querySelector('.ph-btn[data-s="m"]');
  check("C6 am da thuoc m co done", mBtn2 && mBtn2.className.includes("done"), mBtn2 ? mBtn2.textContent : "không thấy m");
}

/* ============ Suite D: chuẩn đạt — hàm thuần ============ */
console.log("\n== Suite D: chuẩn đạt phPassCheck ==");
{
  const { w } = loadWindow(null);
  check("D1 chưa có điểm AI → không đạt, lý do đăng nhập", !w.phPassCheck(null, null, {}).ok && w.phPassCheck(null, null, {}).reason.includes("đăng nhập"), w.phPassCheck(null, null, {}).reason);
  check("D2 AI 79 + gương 90 → không đạt", !w.phPassCheck(79, 90, {}).ok, "");
  check("D3 (v124) AI 90 + KHONG co diem guong -> van dat (guong khong gat)", w.phPassCheck(90, null, {}).ok, "");
  check("D4 (v124) AI 90 + guong 79 -> van dat (guong khong gat)", w.phPassCheck(90, 79, {}).ok, "");
  check("D5 AI 80 + gương 80 (ngưỡng) → đạt", w.phPassCheck(80, 80, {}).ok, "");
  check("D6 AI 90 + gương 90 → đạt", w.phPassCheck(90, 90, {}).ok, "");
  check("D7 (v124) camera bi tu choi -> van dat (guong khong gat)", w.phPassCheck(90, 90, { camDenied: true }).ok, "");
  check("D8 mic bị từ chối → không đạt, lý do mic", !w.phPassCheck(90, 90, { micDenied: true }).ok && w.phPassCheck(90, 90, { micDenied: true }).reason.includes("Mic"), "");
}

/* ============ Suite E: màn đầu — Xem + nghe, không còn hộp tập (v122) ============ */
console.log("\n== Suite E: màn đầu — Xem + nghe (v122) ==");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  openSound(w, "m");
  const box = w.document.querySelector("#phPracticeBox");
  check("E1 màn đầu không còn nút tự đánh dấu, ghi âm riêng, gửi AI riêng, gương riêng, kiểm tra riêng", !w.document.querySelector("#phDone") && !w.document.querySelector("#aiRec") && !w.document.querySelector("#aiSend") && !w.document.querySelector("#phStep7MirrorBtn") && !w.document.querySelector("#phPassBtn"), "");
  check("E2 dot bo luu tay 26/10: hộp tập camera+mic đã GỠ khỏi màn đầu (v122) — chỉ còn video + nút Nghe từ ví dụ, không còn nút Lưu video mẫu; KHONG con nut guong o man dau (SUA v213 17/11: guong chi o buoc 4/sub 3, da go o sub 0/2/4)", !box && !!w.document.querySelector("#phHearEx") && !w.document.querySelector("#phMirrorOpen") && !w.document.querySelector(".mr-save"), box ? "box còn tồn tại" : "không thấy box");
  check("E3 màn đầu không còn khung camera người học (.mr-video) và không còn hình mẫu vẽ (.mr-model)", !w.document.querySelector("#phPracticeSlot .mr-video") && !w.document.querySelector("#phPracticeSlot .mr-model") && !w.document.querySelector(".mr-model"), "");
  check("E4 màn đầu không còn dòng trạng thái đạt chuẩn giả (#phPassStatus đã gỡ — điểm chỉ có ở khối tầng 1 các màn Nói)", !w.document.querySelector("#phPassStatus"), "");
  // Chưa đạt: mô phỏng dừng ghi AI 70 + gương 90 → vẫn ở màn đầu, chưa thuộc, không còn dòng trạng thái giả.
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
  check("E5 dừng ghi chưa đạt (AI 70 + gương 90) → phDone không bật, vẫn ở màn đầu, không dòng trạng thái giả", w.eval("!!state.phDone['m']") === false && (w.document.body.textContent || "").includes("Màn 1/7 — Neo âm") && !w.document.querySelector("#phPassStatus"), "");
  // Đạt chuẩn: AI 90 + gương 90 → sang âm n màn đầu.
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)");
  check("E6 dừng ghi đạt chuẩn (AI 90 + gương 90) → phDone bật + sang âm n màn đầu", w.eval("!!state.phDone['m']") === true && (w.document.body.textContent || "").includes("Màn 1/7 — Neo âm") && w.eval("curLesson.sound") === "n", (w.document.body.textContent || "").slice(0, 200));
}

/* ============ Suite F: màn 2 = Nghe phân biệt, màn 3 = Từ đơn (v122) ============ */
console.log("\n== Suite F: màn 2 — Nghe phân biệt, màn 3 — Từ đơn ==");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  openSound(w, "m");
  w.eval("curLesson.sub = 3; render();");
  const app = w.document.querySelector("#app");
  check("F1 (SUA 11/12 v294) Man 4/7 Nghe phan biet: nut Nghe ca 2 tu + Hien lua chon, khong video lap", (app.textContent || "").includes("Màn 4/7 — Nghe phân biệt") && !!app.querySelector("#diffHear1") && !!app.querySelector("#diffHear2") && !app.querySelector("#phSegFrame"), "");
  check("F2 màn Nghe phân biệt không còn nút Gương riêng", !app.querySelector("#phMirrorBtn") && !app.querySelector("#phMirrorSlot"), "");
  w.eval("curLesson.sub = 4; render();");
  check("F3 Man 5/7 Doc tu co tu neo man + nut Doc to, KHONG nut Soi guong (guong chi sub5 cum/cau)", (app.textContent || "").includes("Màn 5/7 — Đọc từ") && (app.textContent || "").includes("man") && !!app.querySelector('[data-p3-rec="w"]') && !app.querySelector("#phMirrorOpen"), (app.textContent || "").slice(0, 300));
}

/* ============ Suite G: CSS desktop 3 mốc + không còn CSS hình vẽ ============ */
console.log("\n== Suite G: CSS desktop ==");
{
  check("G1 .wrap có mốc 900px → 1080px", htmlSrc.includes("@media (min-width:900px){.wrap{max-width:1080px}}"), "");
  check("G2 .wrap có mốc 1200px → min(1360px,94vw), padding ngang 24px", htmlSrc.includes("@media (min-width:1200px){.wrap{max-width:min(1360px,94vw);padding:12px 24px 96px}}"), "");
  check("G3 không còn khóa max-width:300px cho hình khẩu hình", !htmlSrc.includes("max-width:300px"), "");
  check("G4 video gương desktop tới 640px", htmlSrc.includes("@media (min-width:1200px){.mr-video,.mr-stage{max-width:640px}}"), "");
  check("G5 không còn CSS hình vẽ (.ph-anim/.ph-figs/.ph-fig)", !htmlSrc.includes(".ph-anim{") && !htmlSrc.includes(".ph-figs{") && !htmlSrc.includes(".ph-fig{"), "");
  check("G6 chữ đọc giới hạn 820px", htmlSrc.includes(".qblock p{max-width:820px}"), "");
}

/* ============ Suite H: gỡ chữ cái khỏi luồng học ============ */
console.log("\n== Suite H: gỡ chữ cái, chỉ để âm ==");
{
  const { w } = loadWindow(null);
  const steps = w.RB_CH1_STEPS || [];
  check("H1 lộ trình không còn bước letters/azreview, còn 7 bước (7 học; buoc test DA BO — kiem tra cuoi chuong nay o nut [data-chtest], SUA 15/12 v303), bước đầu là pron1 44 âm (v166 F0)", steps.length === 7 && !steps.find((s) => s.id === "letters" || s.id === "azreview" || s.kind === "az" || s.id === "test") && steps[0].id === "pron1", steps.map((s) => s.id).join(","));
  check("H2 cổng chương 1 là 41/51 bước học (Band 0) (SUA 19/12 v308: 9/11 -> 41/51 do Đợt A mở rộng Band 0: 11 -> 51 bước; SUA 07/12 v286: 6/7->9/11 do T1 §3.3; RB_CH1_GATE_NEED object chi la tham chieu cu)", w.eval("rbGateSteps('Band 0').length") === 51 && w.learningSteps().length === 7, "gate=" + w.eval("rbGateSteps('Band 0').length"));
  check("H3 source không còn renderAz / RB_AZ_* / Jack Hartmann / nhóm tên chữ / 26 chữ cái", !htmlSrc.includes("function renderAz") && !contentNewSrc.includes("RB_AZ_GROUPS") && !contentNewSrc.includes("RB_AZ_QUIZ") && !htmlSrc.includes("Jack Hartmann") && !htmlSrc.includes("nhóm tên chữ") && !htmlSrc.includes("26 chữ cái") && !contentNewSrc.includes("26 chữ cái"), "");
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  const roadTxt = w.document.querySelector("#app").textContent || "";
  check("H4 trang Lộ trình không còn bước chữ cái, không còn chuỗi 26 chữ cái, có chương Chào hỏi và 44 âm", !w.document.querySelector('[data-step="letters"]') && !w.document.querySelector('[data-step="azreview"]') && !roadTxt.includes("26 chữ cái") && roadTxt.includes("Chào hỏi và 44 âm"), roadTxt.slice(0, 300));
  click(w, '#appSidebarNav [data-tab="practice"]');
  const pracTxt = w.document.querySelector("#app").textContent || "";
  check("H5 trang Luyện tập không còn hàng Chữ cái A-Z, muc 'Tiếp theo nên luyện' la Kiểm tra trình độ đầu vào (khach chua xep lop) (SUA 15/12 v302 E1-E10: nextLearnStep khach moi = entryPlace, khong con 'Phát âm · 44 âm' o muc nay)", !w.document.querySelector('[data-practice="letters"]') && !pracTxt.includes("Chữ cái A-Z") && pracTxt.includes("Kiểm tra trình độ đầu vào"), pracTxt.slice(0, 300));
  click(w, '#appSidebarNav [data-tab="home"]');
  click(w, '#nextBtn');
  check("H6 màn chính: Bắt đầu học đi thẳng vào bước đầu còn lại (44 âm, v166 F0), không phải thẻ chữ cái", (w.document.body.textContent || "").includes("44 âm") && !w.document.querySelector("#cardBig"), (w.document.querySelector("#cardBig") || {}).textContent);
  check("H7 trang phát âm vẫn đủ 43 âm (khung My mac dinh; 44 o khung Anh) (SUA 30/12 v330)", (() => { openPronTable(w); const n = w.document.querySelectorAll(".ph-btn").length; return n === 43; })(), "");
}

console.log("\n== KẾT QUẢ PH3 BỔ SUNG: " + pass + " PASS, " + fail + " FAIL ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
