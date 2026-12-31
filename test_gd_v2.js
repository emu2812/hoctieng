/* SỬA 29/10/2026 (SPEC Dashboard): dải reviewStrip cũ đã thay bằng Dashboard #specToday — các assert dưới dùng #specToday, số liệu không đổi.
   Test jsdom đợt giao diện v2 + giấu chữ (26/10/2026).
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gd_v2.js
   Không hoán đổi file thật. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */ try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
  return { dom, w };
}
function TESTC(w) { return w.eval("__TEST_CONTENT"); }
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

async function main() {
/* ============ Suite H: màn chính người mới ============ */
console.log("\n== Suite H: người mới ==");
{
  const { w } = loadWindow(null);
  check("H1 người mới: đúng 1 nút chính", w.document.querySelectorAll(".btn-primary").length === 1, "found " + w.document.querySelectorAll(".btn-primary").length);
  check("H2 thẻ chào mừng có đúng 2 đường: Học tiếp bài đầu (chính, ghi tên bài thật) + link kiểm tra ở Thế giới cấp độ (v304 S1: nút 'Bỏ qua, học từ đầu' đã bỏ — nút chính giờ là 'Học tiếp: <tên bài> →'; v267 WB S6: #entryStartBtn dời sang Lộ trình cá nhân)", !!w.document.querySelector("#entryWelcome") && !w.document.querySelector("#entryStartBtn") && !!w.document.querySelector("#entryToMyPath") && !!w.document.querySelector("#nextBtn") && w.document.querySelector("#nextBtn").classList.contains("btn-primary") && (txt(w, "#nextBtn") || "").indexOf("Học tiếp: đọc đúng 44 âm tiếng Anh") === 0);
  check("H3 cặp 2812 ở dải chào mừng (cả rồng lẫn rắn)", !!w.document.querySelector("#entryWelcome svg.dragon") && !!w.document.querySelector("#entryWelcome svg.snake"));
  check("H4 lời chào nhắc Rồng Lửa ở mức tối thiểu (v170 L1: 2812 -> Rồng Lửa)", (txt(w, "#homeGreet") || "").includes("Rồng Lửa"));
  w.eval("go('roadmap')");
  var g0 = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && g0++ < 20) { var s0 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var b0 = s0 && s0.querySelector("[data-chapter]"); if (!b0) break; b0.click(); }
  /* (v304 S1) chi tiet Band 0 nap luoi lop 2: mo details [data-lazy-band0] truoc khi dem nac Viet. */
  { var lb0 = w.document.querySelector("#app [data-lazy-band0]"); if (lb0) { var s0b = lb0.querySelector("summary"); if (s0b) { s0b.click(); if (lb0.open && lb0.hasAttribute("data-lazy-band0")) lb0.dispatchEvent(new w.Event("toggle")); } } }
  var det0 = w.document.querySelector('[data-ch-steps="Band 0"]');
  var sec0 = det0 ? det0.closest("section") : null;
  var mainPath0 = sec0 ? sec0.querySelectorAll(".path-v")[0] : null;
  var rows0 = mainPath0 ? mainPath0.querySelectorAll(".step-row") : [];
  var write0 = det0 ? det0.querySelectorAll(".step-row") : [];
  check("H5 (v182) đường đi ở Bản đồ — chương 1 đủ 7 nấc mở đầu + 51 nấc Band 0 (10 Viết + 1 Từ vựng + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói) + nhiệm vụ giao tiếp thật cuối chương (SUA 19/12 v308: 11 -> 51 nấc do Đợt A mở rộng Band 0: +10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói; SUA 29/11 v267 WB T5: bỏ bước 'Phát âm · 44 âm' khỏi chi tiết Band 0 — đã là nấc mở đầu pron1; 12 -> 11 nấc; SUA 28/11 v266 W1: +1 bước Từ vựng Band 0; SUA v213 17/11: 10 -> 11 nấc trong chi tiết Band 0 do +1 bước 'Phát âm · 44 âm' đứng đầu — nay đã bỏ)", rows0.length === 7 && write0.length === 51 && !!(sec0 && (sec0.textContent || "").includes("Nhiệm vụ giao tiếp thật")) && !!(sec0 && (sec0.textContent || "").includes("Phát âm · 44 âm")), "mo-dau=" + rows0.length + " viet=" + write0.length);
  var ban0 = sec0 ? sec0.querySelector(".unit-banner") : null;
  check("H6 (v182) biểu ngữ đơn vị chương 1 + số bước ở Bản đồ (SUA 19/12 v308: 18 -> 58 bước do mở rộng Band 0 11 -> 51; SUA 29/11 v267 WB T5: 19 -> 18 bước do bỏ bước Phát âm Band 0; 7 mở đầu · 10 Viết + 1 Từ vựng Band 0; SUA 28/11 v266 W1: 18 -> 19 buoc do +1 buoc Tu vung Band 0; SUA v213 17/11: 17 -> 18 buoc do +1 buoc Phat am Band 0)", !!ban0 && (ban0.textContent || "").includes("Chương 1") && (ban0.textContent || "").includes("58 bước"), ban0 && ban0.textContent.slice(0, 90));
  w.eval("go('home')");
  check("H7 dải trạng thái mỏng: chuỗi + XP + mục tiêu", !!w.document.querySelector("#homeStatusStrip") && (txt(w, "#homeStatusStrip") || "").includes("Chuỗi") && (txt(w, "#homeStatusStrip") || "").includes("XP"));
  check("H8 (v304 S1 + B2x cho parent, MERGE §2.5/§6) 'Câu biểu đạt mỗi ngày' KHÔNG còn trên màn chính — #u8DailyPhrase đã gỡ khỏi home, chưa có nơi hiển thị mới; dữ liệu câu mỗi ngày vẫn còn nguyên qua u8DayPhrase()", !w.document.querySelector("#u8DailyPhrase") && !!w.eval("u8DayPhrase()") && !!w.eval("u8DayPhrase().en"));
  const ph = w.eval("u8DayPhrase()");
  check("H9 ví dụ câu mỗi ngày là câu KHÁC, không mở đầu bằng câu chính", ph.ex !== ph.en && !ph.ex.startsWith(ph.en), ph.en + " / " + ph.ex);
  click(w, "#nextBtn");
  check("H10 bấm Học tiếp: 1 bấm tới bài 43 âm (khung Mỹ mặc định, SUA 30/12 v330 PR-SYS) (v166 F0) — KHÔNG đánh dấu entrySkipped (SUA 23/12 v315 W1-D N1 v302 CHỦ ĐÍCH: chỉ nút 'Bỏ qua, học từ đầu' mới đánh dấu; bấm Học tiếp giữ entrySkipped=false, index.html:9871)", w.eval("curLesson && curLesson.step && curLesson.step.id") === "pron1" && w.document.querySelectorAll(".ph-btn").length === (w.eval("phEnFrame()") === "us" ? 43 : 44) && w.eval("state.entrySkipped") === false);
  (w.document.querySelector("#vkCloseBtn") || w.document.querySelector("#btnBack")).click(); /* v120: thoat the tu bang nut X, khong con nut Quay lai */
  check("H11 (v182) sau khi bấm Học tiếp rồi quay lại: thẻ chào mừng VẪN hiện, nút chính vẫn Học tiếp <tên bài> → (SUA 23/12 v315 W1-D N1: Học tiếp không đánh dấu entrySkipped nên vẫn hỏi kiểm tra đầu vào; chỉ nút 'Bỏ qua, học từ đầu' mới bỏ qua hẳn)", !!w.document.querySelector("#entryWelcome") && (txt(w, "#nextBtn") || "").indexOf("Học tiếp:") === 0);
}

/* ============ Suite S: buổi học hôm nay + thứ tự ôn trước ============ */
console.log("\n== Suite S: buổi học hôm nay ==");
{
  const t = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  const seed = JSON.stringify({
    progress: { "ch1:classroom": { done: true, at: Date.now() } }, xp: 1250, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false,
    cards: {}, hard: { "quiz:test:0": { kind: "quiz", lesson: "test", qi: 0, q: "Câu sai mẫu", options: ["A", "B"], a: 0, why: "Vì A đúng.", streak: 0, level: 0, fails: 1, due: t } },
  });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  check("S1 (v182) có mục đến hạn: eyebrow hero nêu ÔN TRƯỚC, nút chính là Học tiếp: Ôn 1 câu trong phiên trộn → (SUA 23/12 v315 W1-D REVIEW-01: nút đổi sang số câu phiên trộn thật)", (txt(w, "#nextCard .eyebrow") || "").includes("ÔN TRƯỚC") && (txt(w, "#nextBtn") || "").includes("Ôn 1 câu trong phiên trộn"), (txt(w, "#nextCard .eyebrow") || "") + " | " + txt(w, "#nextBtn"));
  check("S2 (v304 S1: #specToday đã bỏ khỏi home) dải ôn tập: thẻ chính #nextCard là ÔN TRƯỚC — 1 việc ôn 1 câu trong phiên trộn (SUA 23/12 v315 W1-D REVIEW-01), không còn danh sách 'Việc hôm nay' riêng lặp lại (SUA 02/11 A4: an muc on trung the chinh)", !!w.document.querySelector("#nextCard") && (txt(w, "#nextCard .eyebrow") || "").includes("ÔN TRƯỚC") && (txt(w, "#nextBtn") || "").includes("Ôn 1 câu trong phiên trộn") && !w.document.querySelector("#specToday"));
  click(w, "#nextBtn");
  check("S3 1 bấm từ màn chính tới Ôn tập (không qua màn chọn)", w.eval("curTab") === "review" && !w.eval("curLesson"));
  const { w: w2 } = loadWindow({ ielts_rebuild_v1: JSON.stringify({ progress: { "ch1:classroom": { done: true, at: Date.now() } }, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, cards: {}, hard: {} }) });
  check("S4 (v303 L-08 reset ch1:classroom — parent chap nhan 17:50 15/12: seed chi xong classroom, xp 0, 0 cards -> migration xoa progress, isNewUser()=true) the chao mung hien thay #nextCard, nut chinh 'Học tiếp: đọc đúng 44 âm tiếng Anh →' (v304 S1: 'Bỏ qua, học từ đầu' đã bỏ)", !!w2.document.querySelector("#entryWelcome") && !w2.document.querySelector("#nextCard") && (txt(w2, "#nextBtn") || "") === "Học tiếp: đọc đúng 44 âm tiếng Anh →" && w2.eval("isNewUser()") === true && w2.eval("doneLearnCount()") === 0, txt(w2, "#nextBtn") + " | entryWelcome=" + !!w2.document.querySelector("#entryWelcome") + " nextCard=" + !!w2.document.querySelector("#nextCard"));
  click(w2, "#nextBtn");
  /* SUA 28/10 (UI GD-01): chip 2/6 -> 2/5. SUA 01/11 (dot V7): 2/5 -> 2/7. SUA v166 F0: pron1 (buoc 1) chua xong nen buoc ke tiep la pron1 — 2/7 -> 1/7. */
  /* SUA 13/12 v300 N12 (REPORT_C 4.3): nut "Hoc tiep →" trang chu nay mo thang bai hoc tiep theo (openSessionTarget), khong di qua Ban do nua — thiet ke v182 cu ("nut Hoc tiep di qua Ban do") da dao nguoc thu tu. */
  check("S5 (v303 L-08 reset — parent chap nhan 17:50 15/12: nguoi moi sau reset) 1 bam 'Hoc tiep' mo thang bai 43 am (khung My mac dinh, SUA 30/12 v330 PR-SYS) pron1 — KHÔNG đánh dấu entrySkipped (SUA 23/12 v315 W1-D N1: chỉ nút 'Bỏ qua, học từ đầu' mới đánh dấu; nút này nay chỉ có ở onboarding, không còn trên home)", w2.eval("curLesson") && w2.eval("curLesson.type") === "pron" && w2.eval("curLesson.step && curLesson.step.id") === "pron1" && w2.eval("state.entrySkipped") === false && w2.document.querySelectorAll(".ph-btn").length === (w2.eval("phEnFrame()") === "us" ? 43 : 44));
  w2.eval("go('roadmap')");
  check("S5b (v303 L-08 reset + SUA 23/12 v315 W1-D N1: sau khi bam 'Hoc tiep' o S5 (khong danh dau entrySkipped), nextLearnStep()=entryPlace — Ban do KHONG co .step-row.cur nao, co callout 'Kiểm tra trình độ đầu vào'; 17 phan tu .cur chi la SPAN.chip.cur 'Chưa tới · 0/N bước' cua chuong, khong phai step-row)", (function(){ var nls = w2.eval("nextLearnStep()"); var curs = w2.document.querySelectorAll(".step-row.cur"); var appTxt = ((w2.document.querySelector("#app") || { textContent: "" }).textContent || ""); return nls && nls.id === "entryPlace" && curs.length === 0 && w2.eval("state.entrySkipped") === false && appTxt.indexOf("Kiểm tra trình độ đầu vào") >= 0; })());
}

/* ============ Suite P: đặt chặng từ kiểm tra đầu vào ============ */
console.log("\n== Suite P: đặt chặng ==");
{
  const { w } = loadWindow(null);
  check("P0 ánh xạ điểm: Band 0 đủ 5/6 lên 2,0; 1-4/6 lên 1,0 (SUA 28/12 v322 F2); trial 14/16 lên 7,5+; trial 2/16 REDIRECT_FOUR (v303 L-01, do that)", w.eval("entryBandFor('zero', 6, 6)") === "Band 2,0" && w.eval("entryBandFor('zero', 3, 6)") === "Band 1,0" /* SUA 28/12 v322 F2: 1-4/6 -> Band 1,0 */ && w.eval("entryBandFor('trial', 14, 16)") === "Band 7,5+" && w.eval("entryBandFor('trial', 2, 16)") === "REDIRECT_FOUR" && w.eval("entryBandFor('trial', 5, 6)") === "REDIRECT_FOUR");
  click(w, "#entryToMyPath"); /* v267 WB S6: kiểm tra đầu vào dời sang Lộ trình cá nhân — đi bằng link ở thẻ chào mừng */
  check("P0b link thẻ chào mừng tới đúng Thế giới cấp độ + có nút kiểm tra đầu vào (v304 S1: mypath đã gộp vào roadmap; nút kiểm tra là #mapEntryBtn)", w.eval("curTab") === "roadmap" && !!w.document.querySelector("#mapEntryBtn"));
  click(w, "#mapEntryBtn");
  check("P1 màn chọn kiểm tra có 3 bài", w.document.querySelectorAll("[data-entrypart]").length === 3);
  click(w, '[data-entrypart="zero"]');
  const qs = TESTC(w).zeroTest;
  for (let qi = 0; qi < qs.length; qi++) {
    const a = qs[qi].a;
    const btns = [...w.document.querySelectorAll("#quizBox .q-opt")];
    if (btns.length) { var cb169 = btns.filter(function (b) { return +b.dataset.i === a; })[0] || btns[0]; cb169.click(); } /* v169 (a): bam theo data-i goc */
    else {
      const inp = w.document.querySelector("#quizInp");
      const snd = w.document.querySelector("#quizSend");
      if (inp && snd) { inp.value = String(qs[qi].answer || "").split("|")[0]; snd.click(); }
    }
    const nx = w.document.querySelector("#quizNext");
    if (nx) nx.click();
  }
  check("P2 làm xong Band 0 đúng hết: tự đặt chặng 2,0 + ghi rõ trên tổng kết", w.eval("state.entryPlaced") && w.eval("state.entryPlaced.band") === "Band 2,0" && (w.document.body.textContent || "").includes("Chương 2"));
  check("P3 nút thanh dưới nêu đúng bước chặng đã đặt", !!w.document.querySelector("#bottombar #btnNextStep") && (txt(w, "#bottombar #btnNextStep") || "").startsWith("Học tiếp:"));
  click(w, "#bottombar #btnNextStep");
  check("P4 bấm nút thanh dưới: vào đúng bài chặng 2,0 (không về màn chọn)", !!w.eval("curLesson"));
  (w.document.querySelector("#vkCloseBtn") || w.document.querySelector("#btnBack")).click(); /* v120: thoat the tu bang nut X neu la the tu, khong thi nut Quay lai cu */
  check("P5a (v182) màn chính sau đặt chặng: không còn thẻ chào mừng", !w.document.querySelector("#entryWelcome"));
  w.eval("go('roadmap')");
  var g2 = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && g2++ < 20) { var s2 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var b2 = s2 && s2.querySelector("[data-chapter]"); if (!b2) break; b2.click(); }
  var det2 = w.document.querySelector('[data-ch-steps="Band 2,0"]');
  var sec2 = det2 ? det2.closest("section") : null;
  var ban2 = sec2 ? sec2.querySelector(".unit-banner") : null;
  check("P5b (v182) Bản đồ sau đặt chặng: có chặng Band 2,0 với biểu ngữ đúng (nut .cur van o buoc dau chua xong pron1 — hanh vi co san, nut Hoc tiep moi theo chang da dat)", !!ban2 && (ban2.textContent || "").includes("Band 2,0"), ban2 && ban2.textContent.slice(0, 60));
  const { w: w3 } = loadWindow(null);
  w3.eval("state.entryPlaced = {band:'Band 5,0', part:'trial', score:8, total:16, at: Date.now()}; saveState(); go('home');");
  check("P6a (v182) màn chính chặng đã đặt 5,0: không còn thẻ chào mừng", !w3.document.querySelector("#entryWelcome"));
  w3.eval("go('roadmap')");
  var g8 = 0;
  while (w3.document.querySelector("#app [data-lazy-body]") && g8++ < 20) { var s8 = w3.document.querySelector("#app [data-lazy-body]").closest("section"); var b8 = s8 && s8.querySelector("[data-chapter]"); if (!b8) break; b8.click(); }
  var det8 = w3.document.querySelector('[data-ch-steps="Band 5,0"]');
  var sec8 = det8 ? det8.closest("section") : null;
  var ban8 = sec8 ? sec8.querySelector(".unit-banner") : null;
  check("P6b (v182) Bản đồ chặng đã đặt 5,0: có chặng Band 5,0 với biểu ngữ đúng (nut .cur van o buoc dau chua xong pron1 — hanh vi co san)", !!ban8 && (ban8.textContent || "").includes("Band 5,0"), ban8 && ban8.textContent.slice(0, 60));
}

/* ============ Suite B: thanh dính dưới + ăn mừng ============ */
console.log("\n== Suite B: thanh dưới + ăn mừng ==");
{
  const { w } = loadWindow(null);
  w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: the tu lop hoc gio la buoc 2 — mo truc tiep */
  /* (sua 27/10, tien le G4e): vong lap 20x Phat am + AI dat cu ma hoa luat
     17:03 25/10 (phat am dat la tu qua ngay). Luat moi hon (Bui 10:38–10:39
     26/10: moi tu hoc qua 5 buoc — nghe -> chon x2 -> phat am -> go)
     bat di het bo 21 the theo luong moi moi toi man tong ket (SUA 31/12 v332: bo 24 20->21 do +1 the like A12); cac assert
     B1–B4 giu nguyen y (da kiem chung bang probe chay that luong moi). */
  for (let c = 0; c < 21; c++) {
    /* v107: luong moi — nghe -> chon x2 -> phat am 90/90 (tu sang buoc go) -> go dung -> xong the.
       SUA 28/10 (L10): buoc go an tu to — doc tu o buoc 0 (luc con hien de hoc). */
    const wordEl = w.document.querySelector("#cardBig");
    const word = wordEl ? (wordEl.textContent || "").trim() : "";
    click(w, "#vocabHeardNext");
    for (let s = 0; s < 2; s++) {
      let nextBtn = null, tries = 0;
      while (!nextBtn && tries < 4) {
        const opts = Array.from(w.document.querySelectorAll("[data-vkchoice]"));
        if (!opts.length) break;
        opts[tries].click(); tries++;
        nextBtn = w.document.querySelector("#vocabChoiceNext");
      }
      if (!nextBtn) throw new Error("the " + (c + 1) + ": khong qua duoc buoc chon " + (s + 1));
      nextBtn.click();
    }
    /* v124: tang 1 — doc dung tu qua #enT1Rec (SR stub, tu lay tu #cardBig),
       roi bam #vocabPronNext moi sang buoc go (khong tu sang, khong simulateGrade). */
    w.__srTx = word; w.__srErr = null;
    click(w, "#enT1Rec"); await tick(150);
    if (!w.document.querySelector("#vocabPronNext")) throw new Error("the " + (c + 1) + ": khong thay #vocabPronNext sau khi doc dung");
    click(w, "#vocabPronNext"); await tick(60);
    const inp = w.document.querySelector("#vocabTypeInp");
    if (inp) inp.value = word;
    click(w, "#vocabTypeCheck");
    click(w, "#vocabMultiFinish");
    /* SUA 28/10 (L10): sau moi 5 the co vong on ngan cho the sai trong khoi (test bam thu-sai o buoc chon nen the vao danh sach on) — tra loi het vong on roi moi sang the sau. */
    for (let vr = 0; vr < 20; vr++) {
      const vrOpts = w.document.querySelectorAll("[data-vrchoice]");
      if (!vrOpts.length) break;
      vrOpts[0].click();
      const vrNx = w.document.querySelector("#vrNext");
      if (!vrNx) break;
      vrNx.click();
    }
  }
  check("B1 tổng kết có hoa giấy (12 mảnh) + cặp 2812 ăn mừng", w.document.querySelectorAll(".summarybox .confetti i").length === 12 && !!w.document.querySelector(".summarybox svg.dragon") && !!w.document.querySelector(".summarybox svg.snake"));
  check("B2 nút Sang bài tiếp CHỈ ở thanh dưới, không lặp trong thẻ", !!w.document.querySelector("#bottombar #btnNextStep") && !w.document.querySelector(".summarybox #btnNextStep"));
  check("B3 nút chính trong lúc học không nằm trong thẻ tổng kết lặp lại", w.document.querySelectorAll(".summarybox .btn-primary").length === 0);
  click(w, "#btnNextStep");
  /* SUA 28/10 (UI GD-01): nhu S5, chip 2/6 -> 2/5. SUA 01/11 (dot V7): 2/5 -> 2/7. SUA v166 F0: pron1 (buoc 1) chua xong nen nut thanh duoi dua ve pron1 — 2/7 -> 1/7. SUA 15/12 v302 E1-E10: khach chua xep lop — nut thanh duoi dua ve kiem tra dau vao entryPlace. */
  check("B4 bấm nút thanh dưới tới đúng bước kế tiếp (kiểm tra đầu vào entryPlace — khach chua xep lop) (SUA 15/12 v302 E1-E10)", (w.document.body.textContent || "").includes("Kiểm tra trình độ đầu vào"));
  const { w: w2 } = loadWindow(null);
  w2.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: #nextBtn (Bo qua) gio toi bai 44 am — mo truc tiep the tu lop hoc (buoc 2) de kiem B5/B6 dung y */
  check("B5 trong lúc học: không có linh vật trong bài (không xao nhãng)", !w2.document.querySelector("#app svg.dragon") && !w2.document.querySelector("#app svg.snake"));
  check("B6 (v120) trong lúc học thẻ từ: thanh dưới AN han (khong nut nao, ke ca nut chinh lap)", !!w2.document.querySelector("#bottombar") && w2.document.querySelector("#bottombar").style.display === "none" && !w2.document.querySelector("#bottombar #btnNextStep"));
}

/* ============ Suite F: phản hồi thu gọn + màn đọc/nghe 1 nút chính ============ */
console.log("\n== Suite F: phản hồi + màn bài ==");
{
  const { w } = loadWindow(null);
  w.eval("curLesson = {type:'entryCheck', part:'zero'}; lessonStart = Date.now(); runWrong = []; runFirstTry = {}; render();");
  const qs = TESTC(w).zeroTest;
  const clickWrong = () => {
    const a = qs[0].a;
    const btns = [...w.document.querySelectorAll("#quizBox .q-opt")];
    const wrong = btns.find((b) => +b.dataset.i !== a); /* v169 (a): sai = nut co data-i khac dap an dung */
    if (wrong) wrong.click();
  };
  clickWrong(); clickWrong();
  const why = w.document.querySelector("#quizWhy");
  check("F1 sau 2 lần sai: lý do đầy đủ thu gọn sau 1 lần bấm", !!why && !!why.querySelector("details.why-more") && (why.querySelector("summary") || {}).textContent === "Xem giải thích đầy đủ");
  check("F2 kết quả vẫn lên trước (câu đầu ngắn gọn)", !!why && (why.querySelector("b") || {}).textContent.length > 0);
  const { w: w2 } = loadWindow(null);
  w2.eval("curLesson = {type:'skillRead', idx:0}; render();");
  check("F3 bài đọc: đúng 1 nút chính (Làm bài)", w2.document.querySelectorAll("#app .btn-primary").length === 1, "found " + w2.document.querySelectorAll("#app .btn-primary").length);
  w2.eval("curLesson = {type:'skillListen', idx:0}; render();");
  check("F4 bài nghe: đúng 1 nút chính (Chọn câu đã nghe)", w2.document.querySelectorAll("#app .btn-primary").length === 1, "found " + w2.document.querySelectorAll("#app .btn-primary").length);
  w2.eval("openStep(stepById('gram0'), {noNudge:true})");
  check("F5 trạm ngữ pháp: quy tắc thu gọn sau 1 lần bấm, ví dụ vẫn hiện", !!w2.document.querySelector("details.rule-more") && (w2.document.body.textContent || "").includes("Nghe ví dụ trước"));
}

/* ============ Suite M: màn trống + màu + rào chắn ============ */
console.log("\n== Suite M: màn trống, màu, rào chắn ==");
{
  const { w } = loadWindow(null);
  click(w, '#appSidebarNav [data-tab="review"]');
  check("M1 ôn tập trống: chỉ có rắn (gọn), không có rồng", !!w.document.querySelector("#app svg.snake") && !w.document.querySelector("#app svg.dragon"));
  /* (v304 S1) tab mypath da gop vao roadmap; cap linh vat rong+ran cua lo trinh rieng (khach)
     nay o the chao mung #entryWelcome tren man chinh (cung noi dat nut kiem tra dau vao). */
  click(w, '#appSidebarNav [data-tab="home"]');
  check("M2 lộ trình riêng (khách): cặp rồng+rắn ở thẻ chào mừng màn chính (đan xen v117)", !!w.document.querySelector("#entryWelcome svg.dragon") && !!w.document.querySelector("#entryWelcome svg.snake"));
  check("M3 đủ 6 màu nhấn kỹ năng (chip + biến CSS)", ["--sk-vocab", "--sk-grammar", "--sk-read", "--sk-listen", "--sk-speak", "--sk-write"].every((k) => htmlSrc.includes(k)) && htmlSrc.includes(".skill-chip.sk-read"));
  check("M4 giảm chuyển động tắt hẳn nhún nhảy + hoa giấy", htmlSrc.includes("@media (prefers-reduced-motion:reduce)") && htmlSrc.includes(".masc-bob{animation:none}"));
  const symStart = htmlSrc.indexOf('<symbol id="msc-dragon"');
  const symEnd = htmlSrc.indexOf("</defs>", symStart);
  const symBytes = Buffer.byteLength(htmlSrc.slice(symStart, symEnd), "utf8");
  check("M5 SVG linh vật nội tuyến nhỏ (không asset ngoài)", symBytes > 0 && symBytes < 5000, "bytes=" + symBytes);
  check("M6 rào chắn: không nút Tôi không biết, không nút Gương riêng, không tự chấm thẻ từ", !htmlSrc.includes("btnMirror") && !htmlSrc.includes("vocabMirrorSlot") && !htmlSrc.includes("gd23SelfRate") && !htmlSrc.includes('"Tôi không biết"'));
  check("M7 giữ nguyên dòng Đã thuộc X/44 âm ở bản đồ phát âm", htmlSrc.includes("Đã thuộc") && htmlSrc.includes("/44 âm"));
  check("M8 thanh tiến độ trong bài quiz + bước chặng", (() => { const { w: w2 } = loadWindow(null); w2.eval("curLesson = {type:'entryCheck', part:'zero'}; render();"); return !!w2.document.querySelector(".les-progress"); })());
}
console.log("\nTỔNG: PASS " + pass + " / FAIL " + fail + (failures.length ? " :: " + failures.join(" | ") : ""));
process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
