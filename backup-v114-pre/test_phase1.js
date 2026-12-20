/* SỬA 29/10/2026 (SPEC Dashboard): dải reviewStrip cũ đã thay bằng Dashboard #specToday — các assert dưới dùng #specToday, số liệu không đổi.
   Test jsdom giai đoạn 1 — shell mới ~/workspace/ielts-rebuild/index.html
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase1.js
   Không dựng server (nạp file trực tiếp qua window.eval, theo mẫu smoke.js cũ).
   Không hoán đổi file thật. */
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
if (!inlines.length) { console.log("FAIL: không tách được script inline từ index.html"); process.exit(1); }

function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  /* Stub camera/mic cho cổng AI của thẻ từ (đợt vocab-known-ai, luật mới
     17:03 25/10: bấm Phát âm bật check, điểm được mô phỏng qua vocabKnownSimulateGrade). */
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  /* Gộp tất cả vào MỘT lần eval để mô phỏng đúng cách các thẻ <script> chia
     sẻ biến toàn cục (const CONTENT...) trong trình duyệt thật — theo mẫu smoke.js cũ. */
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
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
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ============ Suite A: hồ sơ trống ============ */
console.log("\n== Suite A: hồ sơ trống ==");
{
  const { w } = loadWindow(null);
  /* SUA 02/11 VIP 1b: lần vẽ đầu cố ý hiện "Đang tải tài khoản…" cho tới khi authRefresh xong, nên mô phỏng auth đã xong rồi mới kiểm tra banner khách. */
  w.eval("authState.authLoading=false; render()");
  check("A1 banner khách hiển thị (đợt tài khoản đổi 'xem trước' thành 'khách' có chủ đích)", !!txt(w, "#previewBanner") && txt(w, "#previewBanner").includes("chế độ khách"));
  check("A2 màn chính có lời chào 1 dòng", !!txt(w, "#homeGreet"));
  check("A3 màn chính đúng 1 nút hành động chính", w.document.querySelectorAll(".btn-primary").length === 1, "found " + w.document.querySelectorAll(".btn-primary").length);
  check("A4 hồ sơ trống: không dải ôn tập", !w.document.querySelector("#specToday"));
  check("A5 người mới: có nút Kiểm tra đầu vào (chính) + nút Bỏ qua, học từ đầu (đính chính 26/10: không đẩy thẳng chương 1 mà không hỏi)", !!w.document.querySelector("#entryStartBtn") && w.document.querySelector("#entryStartBtn").classList.contains("btn-primary") && txt(w, "#nextBtn") === "Bỏ qua, học từ đầu", txt(w, "#nextBtn"));
  click(w, "#nextBtn");
  check("A6 1 bấm tới thẻ từ lớp học đầu tiên (alphabet)", txt(w, "#cardBig") === "alphabet", txt(w, "#cardBig"));
  check("A7 đếm thẻ tách bạch: Thẻ 1/20 trong bộ này", (txt(w, "#cardCounter") || "").includes("Thẻ 1/20"), txt(w, "#cardCounter"));
  check("A8 thẻ từ thường không có video chữ riêng", !w.document.querySelector("#vidBox iframe"));
  check("A9 thẻ từ có nút Nghe + Phát âm, không còn nút Gương riêng (Phát âm đã mở gương)", !!w.document.querySelector("#btnSpeak") && !!w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror"));
  /* (sua 27/10, tien le G4e): vong lap 20x Phat am + AI dat cu ma hoa luat
     17:03 25/10 (phat am dat la tu qua ngay). Luat moi hon (Bui 10:38–10:39
     26/10: moi tu hoc qua 5 buoc — nghe -> chon x2 -> phat am -> go) bat di
     het bo 20 the theo luong moi moi toi man tong ket; assert A10/A11 giu
     nguyen y (da kiem chung bang probe chay that luong moi). */
  for (let c = 0; c < 20; c++) {
    /* v107: luong moi — nghe -> chon x2 -> phat am 90/90 (tu sang buoc go) -> go dung -> xong the.
       SUA 28/10 (L10): buoc go an tu to — doc tu o buoc 0 (luc con hien de hoc), khong doc o buoc go nua. */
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
    click(w, "#btnPronounce"); w.eval("vocabKnownSimulateGrade(90, 90)");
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
  check("A10 hết 20 từ → màn kết thúc có Tiếp tục sang bài tiếp", !!w.document.querySelector(".summarybox") && !!w.document.querySelector("#btnNextStep"));
  click(w, "#btnNextStep");
  /* SUA 28/10 (UI GD-01): chip buoc hoc mau so 5 nen 2/6 -> 2/5 (A11/A16/A17). SUA 01/11 (dot V7): 2/5 -> 2/7; A17: 3/5 -> 4/7 vi gram1 gio la buoc 4. */
  check("A11 Tiếp tục sang bài tiếp tới đúng bước 2", (w.document.body.textContent || "").includes("Bước 2/7"), "body lacks Bước 2/7");
  click(w, '.tab[data-tab="roadmap"]');
  check("A12 lộ trình: cổng test disabled khi chưa đủ 6 bước (SUA 01/11 dot V7)", !!w.document.querySelector("#gateBtn") && w.document.querySelector("#gateBtn").disabled === true);
  check("A13 lộ trình: luật 80% hiển thị rõ (SUA v106: cau cong rut thanh 1 dong ngan o dau Ban do)", (txt(w, "#app") || "").includes("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
  check("A14 lộ trình: bản đồ đủ 13 chương (1 đang mở + 12 sắp mở)", w.document.querySelectorAll(".chapter-row").length === 13, "found " + w.document.querySelectorAll(".chapter-row").length);
  click(w, '[data-step="gram1"]');
  check("A15 nhảy cóc hiện nhắc nhẹ 1 lần", w.document.querySelector("#nudgeModal") && w.document.querySelector("#nudgeModal").style.display === "flex");
  click(w, "#nudgeBack");
  check("A16 Quay lại bước tiếp theo → đúng bước 2", (w.document.body.textContent || "").includes("Bước 2/7"));
  click(w, "#btnBack");
  click(w, '[data-step="gram1"]');
  check("A17 lần nhảy sau đi thẳng, không nhắc lại", w.document.querySelector("#nudgeModal").style.display !== "flex" && (w.document.body.textContent || "").includes("Bước 4/7"));
  click(w, "#btnBack");
  /* v107b: nhay lang lan sau (hop thoai da tat) KHONG danh dau "Da bo qua" —
     chi nac nao nguoi hoc da doc hop thoai nhay coc va chon "Van hoc buoc nay"
     moi ghi. Sau lan nhay lang A17, khong nac nao duoc ghi bo qua. */
  check("A18 (v107b) nhay lang khong danh dau Bo qua: khong nac nao ghi 'Đã bỏ qua'", (function () { var ns = Array.from(w.document.querySelectorAll(".path-node")).filter(function (n) { return (n.textContent || "").indexOf("Đã bỏ qua") >= 0; }); return ns.length === 0 && !w.document.querySelector("#skippedList"); })());
  /* A18b (v107b): cua so moi — nhay qua hop thoai + bam "Van hoc buoc nay"
     thi nac bi bo qua VAN ghi "Da bo qua". */
  {
    const w2 = loadWindow().w;
    click(w2, '.tab[data-tab="roadmap"]');
    click(w2, '[data-step="gram1"]');
    check("A18b hop thoai nhay coc hien o cua so moi", w2.document.querySelector("#nudgeModal") && w2.document.querySelector("#nudgeModal").style.display === "flex");
    click(w2, "#nudgeGo");
    click(w2, "#btnBack");
    check("A18b nhay qua hop thoai + 'Vẫn học bước này' → nấc bị bỏ qua ghi 'Đã bỏ qua'", (function () { var ns = Array.from(w2.document.querySelectorAll(".path-node")).filter(function (n) { return (n.textContent || "").indexOf("Đã bỏ qua") >= 0; }); return ns.length >= 1 && ns.some(function (n) { return (n.textContent || "").indexOf("Tôi là") >= 0; }); })());
  }
  click(w, '[data-step="pron1"]');
  check("A19 U6: âm sau chưa mở có nhãn khóa, dải vẫn hiện đủ 44 nút", !!w.document.querySelector('.ph-btn[data-lock="1"]') && w.document.querySelectorAll(".ph-btn").length === 44);
  const later = Array.from(w.document.querySelectorAll(".ph-btn")).find((b) => b.dataset.s === "ɪ");
  check("A20 có âm đợt 2 bấm được", !!later);
  if (later) {
    later.click();
    check("A20b bấm âm khóa lần đầu hiện hộp nhắc, không mở bài", (w.document.querySelector("#nudgeModal") || {}).style.display === "flex" && (txt(w, "#nudgeBox") || "").includes("chưa mở"));
    const laterBtn = w.document.querySelector("#phNudgeLater"); if (laterBtn) laterBtn.click();
    click(w, '.tab[data-tab="roadmap"]');
    click(w, '[data-step="pron1"]');
  }
  const open = w.document.querySelector('.ph-btn[data-lock=""]');
  check("A21 có âm mở đầu đợt 1", !!open);
  if (open) {
    open.click();
    check("A22 vào bài học âm → Bước 1 Xem + tập", (w.document.body.textContent || "").includes("Bước 1 — Xem + tập"));
    click(w, "#btnBack");
  }
  click(w, '.tab[data-tab="practice"]');
  check("A23 (DOI 30/10: tro chuyen doi sang trang rieng) Luyen tap -> Noi chi co nut sang trang Giao tiep ban dia", !!w.document.querySelector("#speakToNative") && !w.document.querySelector('[data-chat="type"]') && !w.document.querySelector('[data-chat="voice"]'));
  click(w, "#speakToNative");
  const chatT = w.document.querySelector('[data-chat="type"]');
  const chatV = w.document.querySelector('[data-chat="voice"]');
  check("A23b trang Giao tiep ban dia co 2 loai rieng go tay + noi live, nhan Dang mo", !!chatT && !!chatV && (chatT.textContent || "").includes("Đang mở") && (chatV.textContent || "").includes("Đang mở"));
  if (chatT) {
    chatT.click();
    check("A24 bấm mở phòng trò chuyện AI, lời chào tự nhận là AI", (w.document.body.textContent || "").includes("không phải người thật"));
    click(w, "#btnBack");
  }
  click(w, '.tab[data-tab="mine"]');
  check("A25 hồ sơ trống: XP = 0 ở Của tôi", (txt(w, "#mineStats") || "").includes("0 XP"), txt(w, "#mineStats"));
  check("A26 mục tiêu mặc định 30, chuỗi 0 ngày", w.document.querySelector("#goalInp") && w.document.querySelector("#goalInp").value === "30" && (w.document.body.textContent || "").includes("Chuỗi 0 ngày"));
  check("A27 (DOI 30/10) Cua toi ghi tro chuyen voi AI da mo o trang Giao tiep ban dia", (w.document.body.textContent || "").includes("Giao tiếp bản địa"));
}

/* ============ Suite B: migration từ khóa cũ thật ============ */
console.log("\n== Suite B: migration ==");
{
  const cards = {};
  for (let i = 0; i < 12; i++) cards["s69:" + i] = { box: 1, due: "2999-01-01" };
  const oldVal = JSON.stringify({ progress: {}, cards, hard: {}, xp: { total: 120 }, checkin: {}, studyLog: {}, savedWords: {}, goal: 45 });
  const { w } = loadWindow({ ielts_standalone_v1: oldVal });
  check("B1 khóa cũ đọc lại nguyên vẹn", w.localStorage.getItem("ielts_standalone_v1") === oldVal);
  const nw = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("B2 khóa mới có migrated=true", nw.migrated === true);
  check("B3 vị trí suy ra đúng: pos vocab:69 = 12", nw.pos && nw.pos["vocab:69"] === 12, JSON.stringify(nw.pos));
  check("B4 XP cũ 120 chuyển sang", nw.xp === 120, "xp=" + nw.xp);
  check("B5 goal cũ 45 chuyển sang", nw.goal === 45, "goal=" + nw.goal);
  click(w, "#nextBtn");
  check("B6 sau gỡ chữ cái: màn chính đi vào bước đầu còn lại (từ lớp học), dù vị trí cũ vocab:69 còn giữ", txt(w, "#cardBig") === "alphabet", txt(w, "#cardBig"));
  check("B7 đếm đúng: Thẻ 1/20 trong bộ này", (txt(w, "#cardCounter") || "").includes("Thẻ 1/20"), txt(w, "#cardCounter"));
}

/* ============ Suite C: ôn tập (hàng đợi thật) ============ */
console.log("\n== Suite C: ôn tập ==");
{
  const t = todayStr();
  const seed = JSON.stringify({
    progress: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false,
    cards: { "s69:0": { box: 1, due: t } },
    hard: { "quiz:gram0:0": { kind: "quiz", lesson: "gram0", qi: 0, q: "Câu hỏi mẫu?", options: ["A", "B"], a: 0, why: "Vì A đúng.", streak: 0, level: 0, due: t, done: false } }
  });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  check("C1 dải ôn tập: the chinh da la ON TRUOC nen VIEC HOM NAY an muc on trung, chi hien buoc tiep theo (1 việc), so den han that van 2 (SUA 02/11 A4/B1, nhat quan S2/R3b)", !!w.document.querySelector("#specToday") && (txt(w, "#specToday") || "").includes("1 việc hôm nay") && !(txt(w, "#specToday") || "").includes("Ôn 2 mục đến hạn") && w.eval("specTodayItems().due") === 2, txt(w, "#specToday"));
  click(w, '.tab[data-tab="review"]');
  check("C2 tab Ôn tập liệt kê mục khó", !!w.document.querySelector("#reviewList") && (txt(w, "#reviewList") || "").includes("Câu hỏi mẫu?"));
  /* SUA 28/10 (L10): tab On tap doi thanh test-truoc-hien-sau — khong con nut Phat am
     trong danh sach; bam "Bat dau on the nay" roi tra loi dung ngay lan dau moi tang nac. */
  check("C2b tab On tap co nut Bat dau on the nay, khong con nut Phat am trong danh sach",
    !!w.document.querySelector('[data-card-review="s69:0"]') && !w.document.querySelector('[data-card-speak="s69:0"]'));
  click(w, '[data-card-review="s69:0"]');
  check("C2c bam nut mo man on 1 the (reviewCard)", w.eval("curLesson && curLesson.type") === "reviewCard");
  (function () {
    const kind = w.eval("curLesson.rc.kind");
    const card = w.eval("__TEST_CONTENT.vocab[69].cards[0]");
    const expected = (kind === "w2vi" ? card.vi : card.w).trim();
    const opt = Array.from(w.document.querySelectorAll("[data-rc]")).find((b) => (b.textContent || "").trim() === expected);
    if (!opt) throw new Error("khong thay dap an dung cho on 1 the (kind=" + kind + ")");
    opt.click();
  })();
  check("C2d tra loi dung lan dau: nac 1->2", w.eval("state.cards['s69:0'].box") === 2);
  click(w, "#rcDone");
  click(w, '.tab[data-tab="home"]');
  check("C3 ôn xong 1 thẻ → the chinh van la ON TRUOC nen VIEC HOM NAY van an muc on trung, chi hien buoc tiep theo (1 việc), so den han that con 1 (SUA 02/11 A4/B1)", !!w.document.querySelector("#specToday") && (txt(w, "#specToday") || "").includes("1 việc hôm nay") && !(txt(w, "#specToday") || "").includes("Ôn 1 mục đến hạn") && w.eval("specTodayItems().due") === 1, txt(w, "#specToday"));
  click(w, '.tab[data-tab="review"]');
  click(w, '[data-hard-ok="quiz:gram0:0"]');
  check("C4 ôn xong mục khó → hết hàng đợi, trạng thái rỗng thật", (w.document.body.textContent || "").includes("Hôm nay không có mục nào đến hạn ôn"));
}

/* ============ Suite D: cổng kiểm tra + kiểm tra nhanh ============ */
console.log("\n== Suite D: cổng kiểm tra ==");
{
  const prog = {};
  ["classroom", "gram0", "listen0", "gram1", "gram2", "pron1"].forEach((id) => { prog["ch1:" + id] = { done: true }; }); // SUA 01/11 dot V7: can 6/7 buoc moi mo cong
  const seed = JSON.stringify({ progress: prog, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '.tab[data-tab="roadmap"]');
  check("D1 đủ 6 bước học → cổng test mở (không disabled)", !!w.document.querySelector("#gateBtn") && w.document.querySelector("#gateBtn").disabled === false);
  click(w, "#gateBtn");
  check("D2 vào bài kiểm tra chương: Câu 1/30 (SUA 31/10 dot expand18: chuong 1 8->30 cau)", (w.document.body.textContent || "").includes("Câu 1/30"));
  const qs = w.RB_CH1_TEST.questions;
  for (let qi = 0; qi < qs.length; qi++) {
    const a = qs[qi].a;
    click(w, '.q-opt[data-i="' + a + '"]');
    click(w, "#quizNext");
  }
  const body = w.document.body.textContent || "";
  check("D3 làm đúng hết → kết quả có Band ước lượng", body.includes("Band ước lượng"));
  check("D4 làm đúng hết → đạt (mỗi phần ≥ 50%)", body.includes("đã qua bài kiểm tra cuối chương 1"), body.slice(body.indexOf("Kết quả"), body.indexOf("Kết quả") + 400));
  const st = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("D5 testDone lưu lại", st.testDone === true);
  const { w: w2 } = loadWindow(null);
  /* v113: nut Kiem tra nhanh doi khoi man chinh sang Cua toi (#quickCheckBtn). */
  click(w2, '.tab[data-tab="mine"]');
  click(w2, "#quickCheckBtn");
  check("D6 kiểm tra nhanh mở được", (w2.document.body.textContent || "").includes("Kiểm tra nhanh (tùy chọn)"));
  const idxs = [0, 2, 4, 6];
  idxs.forEach((qi) => {
    click(w2, '.q-opt[data-i="' + w2.RB_CH1_TEST.questions[qi].a + '"]');
    click(w2, "#quizNext");
  });
  check("D7 kiểm tra nhanh kết thúc gợi ý điểm bắt đầu, không khóa", (w2.document.body.textContent || "").includes("Kết quả kiểm tra nhanh") && (w2.document.body.textContent || "").includes("không bắt buộc"));
}

console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
if (failures.length) console.log("FAIL list: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
