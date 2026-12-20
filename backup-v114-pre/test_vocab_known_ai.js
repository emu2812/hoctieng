/* SỬA 29/10/2026 (SPEC Dashboard): dải reviewStrip cũ đã thay bằng Dashboard #specToday — assert dưới dùng #specToday, số liệu không đổi.
   Test jsdom cổng AI cho thẻ từ vựng — LUẬT MỚI 17:03 25/10 (Bùi chốt):
   Bỏ hẳn nút "Đã thuộc"/"Chưa thuộc"; bấm "Phát âm" (một nút bật cả camera
   lẫn mic) rồi AI chấm đạt 80/80 thì TỰ qua thẻ, không cần bấm thêm.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_known_ai.js
   MediaDevices + FaceMesh được stub (giống test gương cũ); điểm AI/khớp được
   mô phỏng qua vocabKnownSimulateGrade, đúng vai trò của phPracticeFinish
   ở bài phát âm (test gọi trực tiếp, trình duyệt thật gọi qua wait-grade). */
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

function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function loadWindow(seed, stubMedia) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  if (stubMedia) {
    try {
      Object.defineProperty(w.navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
        configurable: true,
      });
    } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
    w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  }
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;");
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
/* (dot panel gon 26/10) nut Doc lai/Bo qua o thanh duoi, khong con trong panel. */
function clickBarRetry(w) {
  const b = [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((x) => (x.textContent || "").includes("Đọc lại"));
  if (!b) throw new Error("không thấy nút Đọc lại ở thanh dưới");
  b.click();
  return b;
}
function barBtn(w, label) {
  return [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((x) => (x.textContent || "").includes(label));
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
  /* ============ Suite L: thẻ bài học ============ */
  console.log("\n== Suite L: thẻ bài học (luật mới) ==");
  {
    const { w } = loadWindow(null, true);
    click(w, "#nextBtn");
    const first = txt(w, "#cardBig");
    check("L1 thẻ đầu KHÔNG còn nút/chữ Đã thuộc/Chưa thuộc, có nút Phát âm",
      !w.document.querySelector("#btnKnow") && !w.document.querySelector("#btnNotKnow")
      && !!w.document.querySelector("#btnPronounce")
      && !(txt(w, "#vocabKnowNote") || "").includes("Đã thuộc")
      && !(txt(w, "#vocabKnowNote") || "").includes("Chưa thuộc"));
    check("L1b v107 + v113 G3 §4: luat moi 'diem khong khoa the' doi ve Huong dan #guideVocab; chan the chi con dem the/vong/nac",
      htmlSrc.includes("điểm không khóa thẻ, chưa đạt thì tập lại") && !!(txt(w, ".vocab-foot") || "").includes("Nấc nhớ: 0/5"));
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce");
    await tick(120);
    check("L2 bấm Phát âm: bật cổng AI, KHÔNG qua thẻ, không +XP",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0 && w.eval("VK.active") === true,
      "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
    check("L3 một lần bấm bật cả camera lẫn mic cùng lúc",
      !!w.eval("MR.stream") && w.eval("MR.micOn") === true, "stream=" + !!w.eval("MR.stream") + " micOn=" + w.eval("MR.micOn"));
    check("L4 cổng từ vựng BẬT auto-grade (luật mới, khác đợt một nút)",
      w.eval("MR.autoGradeOn") === true, "autoGradeOn=" + w.eval("MR.autoGradeOn"));
    w.eval("vocabKnownSimulateGrade(70, 90)");
    check("L5 dot panel gon 26/10: AI 70 (<80) thi khong qua the, khong +XP, panel gon (2 diem + dong hanh dong + dong nho Bo qua), nut Doc lai/Bo qua o THANH DUOI",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0
      && (txt(w, "#vocabCheckResult") || "").includes("70/100")
      && (txt(w, "#vocabCheckResult") || "").includes("90%")
      && (txt(w, "#vocabCheckResult") || "").includes("Bỏ qua không tính là đạt")
      && !w.document.querySelector("#vocabCheckResult .vocab-retry")
      && !w.document.querySelector("#vocabCheckResult .vocab-skip")
      && !!barBtn(w, "Đọc lại") && !!barBtn(w, "Bỏ qua thẻ này"), txt(w, "#vocabCheckResult"));
    clickBarRetry(w);
    await tick(120);
    check("L5b nút Đọc lại khởi động lại cổng (VK.active)",
      w.eval("VK.active") === true);
    w.eval("vocabKnownSimulateGrade(90, 70)");
    check("L6 khớp 70% (<80) thì không qua thẻ dù AI đủ",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0);
    clickBarRetry(w);
    await tick(120);
    w.eval("vocabKnownSimulateGrade(90, 90)");
    /* L7 (sua 27/10, tien le G4e): L7 cu ma hoa luat 17:03 25/10 (phat am dat la
       tu qua ngay). Luat moi hon (Bui 10:38–10:39 26/10: phat am la cong qua
       trong luong 5 buoc) bat dat o buoc dau chi ghi nhan, chua qua the. */
    check("L7 AI 90 + khớp 90 ở bước đầu: chỉ ghi 'Phát âm: AI 90/100', chưa qua thẻ, chưa +XP",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0 && (txt(w, ".vocab-main") || "").includes("Phát âm: AI 90/100"),
      "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
    w.eval("if (VK.active) vocabKnownStopCheck()");
  }

  /* ============ Suite R: thẻ Ôn tập ============ */
  console.log("\n== Suite R: thẻ Ôn tập (luật mới) ==");
  {
    const t = todayStr();
    const seed = JSON.stringify({
      progress: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false,
      cards: { "s69:0": { box: 1, due: t } },
      hard: { "quiz:gram0:0": { kind: "quiz", lesson: "gram0", qi: 0, q: "Câu hỏi mẫu?", options: ["A", "B"], a: 0, why: "Vì A đúng.", streak: 0, level: 0, due: t, done: false } }
    });
    const { w } = loadWindow({ ielts_rebuild_v1: seed }, true);
    click(w, '.tab[data-tab="review"]');
    /* SUA 28/10 (L10): tab On tap test-truoc-hien-sau — khong con nut Phat am trong
       danh sach; on 1 the bang cach tra loi cau hoi (sai thi giu nac, hen mai; dung lan dau thi tang nac). */
    check("R1 tab Ôn tập có thẻ đến hạn + nút Bắt đầu ôn thẻ này, KHÔNG còn nút Đã/Chưa thuộc, không còn nút Phát âm trong danh sách",
      !!w.document.querySelector('[data-card-review="s69:0"]') && !w.document.querySelector('[data-card-ok="s69:0"]') && !w.document.querySelector('[data-card-no="s69:0"]') && !w.document.querySelector('[data-card-speak="s69:0"]'));
    const card69 = w.eval("__TEST_CONTENT.vocab[69].cards[0]");
    function answerReviewCard(w, card, wantOk) {
      const kind = w.eval("curLesson.rc.kind");
      const expected = (kind === "w2vi" ? card.vi : card.w).trim();
      const opts = Array.from(w.document.querySelectorAll("[data-rc]"));
      const opt = wantOk ? opts.find((b) => (b.textContent || "").trim() === expected) : opts.find((b) => (b.textContent || "").trim() !== expected);
      if (!opt) throw new Error("khong thay lua chon phu hop (kind=" + kind + ", wantOk=" + wantOk + ")");
      opt.click();
    }
    click(w, '[data-card-review="s69:0"]');
    answerReviewCard(w, card69, false);
    check("R2 trả lời sai ở màn ôn 1 thẻ: nấc giữ 1, hẹn sang ngày khác",
      w.eval("state.cards['s69:0'].box") === 1 && w.eval("state.cards['s69:0'].due") !== t);
    click(w, "#rcDone");
    check("R2b sau khi ôn sai: thẻ hết đến hạn hôm nay (không còn nút ôn thẻ này)",
      !w.document.querySelector('[data-card-review="s69:0"]'));
    w.eval("state.cards['s69:0'].due = '" + t + "'; saveState(); go('review')");
    click(w, '[data-card-review="s69:0"]');
    answerReviewCard(w, card69, true);
    check("R3 trả lời đúng ngay lần đầu: nấc 1->2",
      w.eval("state.cards['s69:0'].box") === 2);
    click(w, "#rcDone");
    click(w, '.tab[data-tab="home"]');
    check("R3b màn chính: dải ôn tập còn 1 việc (bước tiếp theo, không trùng mục đã ôn) (SUA 02/11 A4)",
      (txt(w, "#specToday") || "").includes("1 việc hôm nay"), txt(w, "#specToday"));
  }

  /* ============ Suite D: từ chối quyền / chưa đăng nhập / thiếu điểm ============ */
  console.log("\n== Suite D: cổng chặn ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("window.__vkPass = 0;");
    const r1 = w.eval("vocabKnownGrade(null, 90, {estimatedOnly: true, onPass: function(){ window.__vkPass = 1; }})");
    check("D1 chưa đăng nhập (chỉ ước lượng tại chỗ) thì không tính đạt",
      r1.ok === false && /ước lượng tại chỗ/.test(r1.reason) && /chưa tính đạt chuẩn/.test(r1.reason) && w.eval("window.__vkPass") === 0, r1.reason);
    const r2 = w.eval("vocabKnownGrade(90, 90, {camDenied: true})");
    check("D2 camera bị từ chối thì không đạt", r2.ok === false && /Camera bị từ chối/.test(r2.reason), r2.reason);
    const r3 = w.eval("vocabKnownGrade(90, 90, {micDenied: true})");
    check("D3 mic bị từ chối thì không đạt", r3.ok === false && /Mic bị từ chối/.test(r3.reason), r3.reason);
    check("D4 thiếu điểm khớp thì không đạt",
      w.eval("vocabKnownGrade(90, null, {})").ok === false);
    check("D5 AI 79 thì không đạt",
      w.eval("vocabKnownGrade(79, 90, {})").ok === false);
    const r6 = w.eval("vocabKnownGrade(90, 90, {onPass: function(){ window.__vkPass = 1; }})");
    check("D6 đủ cả hai đường 90/90 thì đạt và gọi onPass",
      r6.ok === true && w.eval("window.__vkPass") === 1);
    const div = w.document.createElement("div");
    w.document.body.appendChild(div);
    w.__rdiv = div;
    w.eval("vocabKnownGrade(70, 90, {resultEl: __rdiv, fixHint: 'letter'})");
    check("D7 dot panel gon 26/10: khoi ket qua ghi ro hai diem rieng (khong gop thanh 1 so chung) + dong hanh dong tu du kien AI",
      (div.textContent || "").includes("70/100")
      && (div.textContent || "").includes("90%")
      && (div.textContent || "").includes("Cần sửa: letter."), div.textContent);
  }

  /* ============ Suite N: trình duyệt không hỗ trợ camera/mic ============ */
  console.log("\n== Suite N: không hỗ trợ ==");
  {
    const { w } = loadWindow(null, false);
    click(w, "#nextBtn");
    const first = txt(w, "#cardBig");
    click(w, "#btnPronounce");
    check("N1 không có mediaDevices: bấm Phát âm báo rõ, không qua thẻ",
      txt(w, "#cardBig") === first && (txt(w, "#vocabCheckResult") || "").includes("chưa hỗ trợ camera/mic"), txt(w, "#vocabCheckResult"));
  }

  console.log("\n== TỔNG VOCAB KNOWN AI (LUẬT MỚI): " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
