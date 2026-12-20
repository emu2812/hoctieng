/* Test jsdom đợt phát âm đợt 3 + 3 bổ sung (25/10):
   - Bỏ hình miệng vẽ: chỉ video BBC + miêu tả chi tiết (thay test ảnh động cũ).
   - Khu tập Bước 7 chỉ đúng 1 nút "Phát âm" (camera+mic cùng lần tập, AI chấm luôn).
   - Gỡ hết chỗ chữ cái, chỉ để âm.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ph3.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
  // Qua man mo dau nhu nguoi dung that (26/10/2026): Bo qua (khach) -> chon Tieng Anh.
  // Khong qua buoc nay, man auth chan nen khong co [data-step=pron1].
  { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e = w.document.querySelector("#landEn"); if (e) e.click(); }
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
  click(w, '.tab[data-tab="roadmap"]');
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
  all.forEach((p) => {
    const d = w.phDetailHTML(p);
    var ex1 = p.ex.split(". ")[0]; if (ex1.slice(-1) !== ".") ex1 += ".";
    if (!d.includes(ex1) || !d.includes(p.sen) || !d.includes(p.w) || !d.includes("Chú ý cho người Việt")) bad.push(p.s);
    if (d.includes("ph-anim") || d.includes("Mặt cắt bên") || d.includes("Nhìn trực diện")) bad.push(p.s + ":còn hình vẽ");
  });
  check("A1 miêu tả chi tiết đủ 44 âm: có câu đầu p.ex + câu mẫu + từ ví dụ + chú ý người Việt, không hình vẽ", bad.length === 0, bad.join(","));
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
  const html = app.innerHTML;
  const iVid = html.indexOf('id="phSegFrame"');
  const iDet = html.indexOf("data-ph-detail");
  const iBtn = html.indexOf('id="phSpeakBtn"');
  check("B1 màn đầu: video → miêu tả chi tiết → nút Phát âm (không nút Nghe riêng, không hình vẽ)", iVid >= 0 && iDet > iVid && iBtn > iDet && !html.includes('id="phSpeak"') && !html.includes("ph-anim") && !html.includes("Mặt cắt bên") && !html.includes("Nhìn trực diện"), "idx=" + [iVid, iDet, iBtn].join(","));
  // Đợt video 28/10: caption cũ theo đoạn cắt BBC đổi thành caption video riêng từng âm.
  check("B2 dưới video có dòng video chỉ dạy đúng âm + kênh dạy tiếng Việt", html.includes("Video này chỉ dạy đúng âm /m/") && html.includes("Dan Hauer"), html.slice(iVid, iVid + 300));
  check("B3 Bước 1 chỉ đúng 1 khối miêu tả chi tiết", app.querySelectorAll("[data-ph-detail]").length === 1, "count=" + app.querySelectorAll("[data-ph-detail]").length);
  check("B4 màn đầu có dải chip 6 bước, bước hiện tại là Bước 1 — Xem + tập", !!app.querySelector("#phSteps") && app.querySelectorAll("#phSteps .chip").length === 6 && (app.querySelector("#phSteps").textContent || "").includes("Bước 1 — Xem + tập"), "chips=" + app.querySelectorAll("#phSteps .chip").length);
  check("B5 đầu bài có ký hiệu lớn + từ ví dụ + nghĩa + tiến trình Âm 1 trên 44", html.includes("/m/") && html.includes("man") && html.includes("Âm 1 trên 44 âm"), html.slice(0, 300));
  // Đợt video 28/10: video /m/ đổi từ đoạn cắt BBC sang video riêng của Dan Hauer (không start/end).
  check("B6 iframe video là video riêng âm /m/ của Dan Hauer", (app.querySelector("#phSegFrame") || {}).getAttribute("src") === "https://www.youtube-nocookie.com/embed/8meCF9Hrj4U?rel=0", (app.querySelector("#phSegFrame") || {}).getAttribute("src"));
}

/* ============ Suite C: bản đồ 44 âm phía trên ============ */
console.log("\n== Suite C: bản đồ 44 âm phía trên bài học ============ ");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  openSound(w, "m");
  const map = w.document.querySelector("#phMap");
  check("C1 bài học có bản đồ #phMap phía trên", !!map, "không thấy #phMap");
  const btns = Array.from(map.querySelectorAll(".ph-btn")).map((b) => b.dataset.s);
  check("C2 bản đồ đủ 44 nút theo đúng thứ tự đợt khó phAllOrder", btns.length === 44 && btns.join("|") === w.phAllOrder().join("|"), "n=" + btns.length);
  check("C3 bản đồ có đủ 3 đợt: quen 23, hay lệch 15, khó 6", (map.textContent || "").includes("Đợt 1 — âm quen") && (map.textContent || "").includes("Đợt 2 — âm hay lệch") && (map.textContent || "").includes("Đợt 3 — âm khó"), map.textContent.slice(0, 200));
  const mBtn = map.querySelector('.ph-btn[data-s="m"]');
  const nBtn = map.querySelector('.ph-btn[data-s="n"]');
  check("C4 trạng thái: âm đang học m nổi bật (cur), âm chưa tới n mờ/khóa (lock)", mBtn && mBtn.className.includes("cur") && nBtn && nBtn.className.includes("lock"), "m=" + (mBtn && mBtn.className) + " n=" + (nBtn && nBtn.className));
  nBtn.click();
  check("C5 bấm âm chưa tới trong bản đồ → nhắc học âm trước, không đổi âm đang học", (w.document.querySelector("#toast") || {}).textContent.includes("chưa mở") || (w.document.querySelector("#nudgeModal") || {}).style.display === "flex", "toast/nudge không hiện");
  const { w: w2 } = loadWindow({ ielts_rebuild_v1: seedWith(["m"]) });
  openPronTable(w2);
  openSound(w2, "n");
  const map2 = w2.document.querySelector("#phMap");
  const mBtn2 = map2.querySelector('.ph-btn[data-s="m"]');
  check("C6 âm đã thuộc m trong bản đồ có ✓ (done)", mBtn2 && mBtn2.className.includes("done") && (mBtn2.textContent || "").includes("Đã xong"), mBtn2 ? mBtn2.textContent : "không thấy m");
}

/* ============ Suite D: chuẩn đạt — hàm thuần ============ */
console.log("\n== Suite D: chuẩn đạt phPassCheck ==");
{
  const { w } = loadWindow(null);
  check("D1 chưa có điểm AI → không đạt, lý do đăng nhập", !w.phPassCheck(null, null, {}).ok && w.phPassCheck(null, null, {}).reason.includes("đăng nhập"), w.phPassCheck(null, null, {}).reason);
  check("D2 AI 79 + gương 90 → không đạt", !w.phPassCheck(79, 90, {}).ok, "");
  check("D3 AI 90 + chưa có điểm gương → không đạt", !w.phPassCheck(90, null, {}).ok, "");
  check("D4 AI 90 + gương 79 → không đạt", !w.phPassCheck(90, 79, {}).ok, "");
  check("D5 AI 80 + gương 80 (ngưỡng) → đạt", w.phPassCheck(80, 80, {}).ok, "");
  check("D6 AI 90 + gương 90 → đạt", w.phPassCheck(90, 90, {}).ok, "");
  check("D7 camera bị từ chối → không đạt, lý do camera", !w.phPassCheck(90, 90, { camDenied: true }).ok && w.phPassCheck(90, 90, { camDenied: true }).reason.includes("Camera"), "");
  check("D8 mic bị từ chối → không đạt, lý do mic", !w.phPassCheck(90, 90, { micDenied: true }).ok && w.phPassCheck(90, 90, { micDenied: true }).reason.includes("Mic"), "");
}

/* ============ Suite E: màn đầu — đúng 1 nút Phát âm ============ */
console.log("\n== Suite E: màn đầu — 1 nút Phát âm ==");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  openSound(w, "m");
  const box = w.document.querySelector("#phPracticeBox");
  check("E1 màn đầu không còn nút tự đánh dấu, ghi âm riêng, gửi AI riêng, gương riêng, kiểm tra riêng", !w.document.querySelector("#phDone") && !w.document.querySelector("#aiRec") && !w.document.querySelector("#aiSend") && !w.document.querySelector("#phStep7MirrorBtn") && !w.document.querySelector("#phPassBtn"), "");
  check("E2 dot bo luu tay 26/10: khu tập có đúng 1 nút hành động chính tên Phát âm + nút Xóa hết video của thư viện (không còn nút Lưu video mẫu)", !!box && box.querySelectorAll("button").length === 2 && box.querySelector("#phSpeakBtn") && box.querySelector("#phSpeakBtn").textContent.includes("Phát âm") && !box.querySelector(".mr-save") && !!box.querySelector(".mr-clear"), box ? "buttons=" + box.querySelectorAll("button").length : "không thấy box");
  check("E3 khu tập có khung camera người học (.mr-video) và không còn hình mẫu vẽ (.mr-model)", !!w.document.querySelector("#phPracticeSlot .mr-video") && !w.document.querySelector("#phPracticeSlot .mr-model") && !w.document.querySelector(".mr-model"), "");
  check("E4 màn đầu có dòng trạng thái đạt chuẩn", !!w.document.querySelector("#phPassStatus"), "");
  // Chưa đạt: mô phỏng dừng ghi AI 70 + gương 90 → vẫn ở màn đầu, chưa thuộc, nút tập lại chính là nút Phát âm.
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 70, 90)");
  check("E5 dừng ghi chưa đạt (AI 70 + gương 90) → phDone không bật, vẫn ở màn đầu, có nút tập lại là Phát âm", w.eval("!!state.phDone['m']") === false && !!w.document.querySelector("#phSpeakBtn") && (w.document.querySelector("#phPassStatus") || {}).textContent.includes("Chưa đạt chuẩn") && (w.document.querySelector("#phPassStatus") || {}).textContent.includes("Phát âm"), (w.document.querySelector("#phPassStatus") || {}).textContent);
  // Đạt chuẩn: AI 90 + gương 90 → sang âm n màn đầu.
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)");
  check("E6 dừng ghi đạt chuẩn (AI 90 + gương 90) → phDone bật + sang âm n màn đầu", w.eval("!!state.phDone['m']") === true && (w.document.body.textContent || "").includes("Bước 1 — Xem + tập") && !!w.document.querySelector("#phSegFrame"), (w.document.body.textContent || "").slice(0, 200));
}

/* ============ Suite F: màn 2 = Từ đơn (không còn màn Khẩu hình riêng) ============ */
console.log("\n== Suite F: màn 2 — Từ đơn ==");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  openSound(w, "m");
  click(w, "#phNext");
  const app = w.document.querySelector("#app");
  check("F1 màn 2 là Từ đơn: có từ man + nút Nghe, không còn video lặp ở màn này", (app.textContent || "").includes("Bước 2 — Từ đơn") && (app.textContent || "").includes("man") && !!app.querySelector("#phSpeak") && !app.querySelector("#phSegFrame"), "");
  check("F2 màn Từ đơn không còn nút Gương riêng", !app.querySelector("#phMirrorBtn") && !app.querySelector("#phMirrorSlot"), "");
  check("F3 màn Từ đơn có dòng từ ví dụ chính trong kho cũ", (app.textContent || "").includes("Từ ví dụ chính"), (app.textContent || "").slice(0, 300));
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
  check("H1 lộ trình không còn bước letters/azreview, còn 8 bước (7 học + test, SUA 01/11 dot V7), bước đầu là classroom", steps.length === 8 && !steps.find((s) => s.id === "letters" || s.id === "azreview" || s.kind === "az") && steps[0].id === "classroom", steps.map((s) => s.id).join(","));
  check("H2 cổng chương 1 là 6/7 bước học (SUA 01/11 dot V7: +nghe+doc)", w.RB_CH1_GATE_NEED === 6 && w.learningSteps().length === 7, "gate=" + w.RB_CH1_GATE_NEED);
  check("H3 source không còn renderAz / RB_AZ_* / Jack Hartmann / nhóm tên chữ / 26 chữ cái", !htmlSrc.includes("function renderAz") && !contentNewSrc.includes("RB_AZ_GROUPS") && !contentNewSrc.includes("RB_AZ_QUIZ") && !htmlSrc.includes("Jack Hartmann") && !htmlSrc.includes("nhóm tên chữ") && !htmlSrc.includes("26 chữ cái") && !contentNewSrc.includes("26 chữ cái"), "");
  click(w, '.tab[data-tab="roadmap"]');
  const roadTxt = w.document.querySelector("#app").textContent || "";
  check("H4 trang Lộ trình không còn bước chữ cái, không còn chuỗi 26 chữ cái, có chương Chào hỏi và 44 âm", !w.document.querySelector('[data-step="letters"]') && !w.document.querySelector('[data-step="azreview"]') && !roadTxt.includes("26 chữ cái") && roadTxt.includes("Chào hỏi và 44 âm"), roadTxt.slice(0, 300));
  click(w, '.tab[data-tab="practice"]');
  const pracTxt = w.document.querySelector("#app").textContent || "";
  check("H5 trang Luyện tập không còn hàng Chữ cái A-Z, vẫn có Phát âm · 44 âm", !w.document.querySelector('[data-practice="letters"]') && !pracTxt.includes("Chữ cái A-Z") && pracTxt.includes("Phát âm · 44 âm"), pracTxt.slice(0, 300));
  click(w, '.tab[data-tab="home"]');
  click(w, '#nextBtn');
  check("H6 màn chính: Bắt đầu học đi thẳng vào bước đầu còn lại (từ lớp học), không phải thẻ chữ cái", (w.document.querySelector("#cardBig") || {}).textContent === "alphabet" || (w.document.body.textContent || "").includes("Từ vựng lớp học"), (w.document.querySelector("#cardBig") || {}).textContent);
  check("H7 trang phát âm vẫn đủ 44 âm", (() => { openPronTable(w); const n = w.document.querySelectorAll(".ph-btn").length; return n === 44; })(), "");
}

console.log("\n== KẾT QUẢ PH3 BỔ SUNG: " + pass + " PASS, " + fail + " FAIL ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
process.exit(0);
