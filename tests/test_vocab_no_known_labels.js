/* Test jsdom đợt thẻ từ luật mới 17:03 25/10 (Bùi chốt): bỏ hẳn chữ/nút
   "Đã thuộc"/"Chưa thuộc"; AI chấm đạt 80/80 thì TỰ qua thẻ, chưa đạt thì
   ở lại kèm khối miêu tả (phần trăm + mục cần sửa) và nút "Đọc lại".
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_no_known_labels.js
   Điểm AI/khớp mô phỏng qua vocabKnownSimulateGrade (trình duyệt thật gọi
   qua wait-grade sau khi tự chấm). */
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
    w.SpeechRecognition = class {
      constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; }
      start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); }
      stop() {}
    };
  }
  w.eval("window.PRON_TARGETS={};window.PRON_VOCAB_TARGETS_EN={};window.PRON_VOCAB_TARGETS_TC={};window.PRON_VOCAB_TARGETS_ZH={};window.PRON_VOCAB_TARGETS_TP={};"); /* SUA 11/12 v293: buoc 4/SRS/am yeu di PronScore nap luoi file vocab+targets (jsdom khong tai script ngoai -> treo 60s); preset map rong de ep duong fallback SR cu, giu nguyen y do kiem verdict SR (duong PronScore da pin test_v293_vocab/contrast) */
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
  console.log("\n== Suite L: thẻ bài học ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const appTxt = w.document.querySelector("#app").textContent || "";
    check("L1 thẻ bài học: không còn nút/chữ Đã thuộc/Chưa thuộc",
      !w.document.querySelector("#btnKnow") && !w.document.querySelector("#btnNotKnow")
      && !appTxt.includes("Đã thuộc") && !appTxt.includes("Chưa thuộc"), appTxt.slice(0, 200));
    check("L2 (v120) buoc 1: KHONG co nut Phat am (chi o buoc 4)",
      !w.document.querySelector("#btnPronounce"));
    /* v120: di toi buoc 4 truoc (Nghe -> chon x2) roi moi bam Phat am. */
    click(w, "#vocabHeardNext");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const b2 = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!b2) throw new Error("không thấy đáp án " + a + " ở bước " + st);
      b2.click(); click(w, "#vocabChoiceNext");
    }
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    /* v124: buoc 4 cham bang tang 1 (chi mic) — SR stub tra dung tu. */
    const wordL = txt(w, "#cardBig");
    w.__srTx = wordL; w.__srErr = null;
    click(w, "#enT1Rec");
    await tick(150);
    check("L3 (v124) Doc to dung tu: 'Đã đọc ✓', chua qua the, chua +XP",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0 && (txt(w, ".vocab-card") || "").includes("Đã đọc ✓"));
    check("L4 (v124) Doc to dung -> bam 'Tiếp tục →' moi sang buoc 5 (go), chua +XP",
      !!w.document.querySelector("#vocabPronNext"), "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
    click(w, "#vocabPronNext");
    await tick(60);
    check("L4b (v124) sang buoc 5: co o go, chua +XP",
      !!w.document.querySelector("#vocabTypeInp") && w.eval("state.xp") === xp0);
    w.eval("if (VK.active) vocabKnownStopCheck()");
  }

  /* ============ Suite F: chưa đạt -> khối miêu tả + Đọc lại ============ */
  console.log("\n== Suite F: chưa đạt ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    /* v120: Phat am chi o buoc 4 — di toi buoc 4 truoc (Nghe -> chon x2). */
    click(w, "#vocabHeardNext");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const b2 = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!b2) throw new Error("không thấy đáp án " + a + " ở bước " + st);
      b2.click(); click(w, "#vocabChoiceNext");
    }
    /* v124: tang 1 khong nghe ra -> o lai the, mo nut Tiep tuc, khong diem guong. */
    w.__srTx = "zzzzqq"; w.__srErr = null;
    click(w, "#enT1Rec");
    await tick(150);
    const res = txt(w, "#enT1Res") || "";
    check("F1 (v124) Doc to sai tu thi ở lại thẻ, không +XP",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0);
    check("F2 (v124) ket qua tang 1 chi co nhan xet nghe ra/khong, KHONG co diem guong",
      res.includes("chưa nghe ra") && res.indexOf("%") < 0 && !(txt(w, ".vocab-card") || "").includes("Khớp"), res);
    check("F3 (v124) khong con dong '70/100 · 60%' (chi con 1 ket qua tang 1)",
      !(txt(w, ".vocab-card") || "").includes("70/100"), res);
    check("F4 (v124) nut guong '🪞 Soi gương' la nut phu + nut 'Tiếp tục →' mo de di tiep (SUA v213 17/11: nhan 'Soi gương quỹ đạo' -> 'Soi gương', bo thuat ngu 'quỹ đạo')",
      !w.document.querySelector("#btnPronounce") && !!w.document.querySelector("#vocabPronNext"), res);
    const wordF = txt(w, "#cardBig");
    w.__srTx = wordF; w.__srErr = null;
    w.document.querySelector("#enT1Rec").click();
    await tick(150);
    check("F5 (v124) Doc to lai dung tu -> 'Đã đọc ✓'",
      (txt(w, ".vocab-card") || "").includes("Đã đọc ✓"));
    click(w, "#vocabPronNext");
    await tick(60);
    check("F6 (v124) bam 'Tiếp tục →' sang buoc 5 (go)",
      !!w.document.querySelector("#vocabTypeInp"));
    w.eval("if (VK.active) vocabKnownStopCheck()");
  }

  /* ============ Suite R: thẻ Ôn tập ============ */
  console.log("\n== Suite R: thẻ Ôn tập ==");
  {
    const t = todayStr();
    const seed = JSON.stringify({
      progress: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false,
      cards: { "s69:0": { box: 1, due: t } },
      hard: {}
    });
    const { w } = loadWindow({ ielts_rebuild_v1: seed }, true);
    click(w, '#appSidebarNav [data-tab="review"]');
    const appTxt = w.document.querySelector("#app").textContent || "";
    /* SUA 28/10 (L10): tab On tap test-truoc-hien-sau — khong con nut Phat am trong
       danh sach; chi co nut "Bat dau on the nay", tra loi dung lan dau moi tang nac. */
    check("R1 thẻ Ôn tập: không còn nút/chữ Đã thuộc/Chưa thuộc, không còn nút Phát âm trong danh sách, chỉ có nút Bắt đầu ôn thẻ này",
      !!w.document.querySelector('[data-card-review="s69:0"]')
      && !w.document.querySelector('[data-card-speak="s69:0"]')
      && !w.document.querySelector('[data-card-ok="s69:0"]')
      && !w.document.querySelector('[data-card-no="s69:0"]')
      && !appTxt.includes("Đã thuộc") && !appTxt.includes("Chưa thuộc"));
    click(w, '[data-card-review="s69:0"]');
    (function () {
      const kind = w.eval("curLesson.rc.kind");
      const card = w.eval("__TEST_CONTENT.vocab[69].cards[0]");
      const expected = (kind === "w2vi" ? card.vi : card.w).trim();
      const opt = Array.from(w.document.querySelectorAll("[data-rc]")).find((b) => (b.textContent || "").trim() === expected);
      if (!opt) throw new Error("khong thay dap an dung (kind=" + kind + ")");
      opt.click();
    })();
    check("R2 thẻ Ôn tập: trả lời đúng ngay lần đầu thì tăng nấc 1->2",
      w.eval("state.cards['s69:0'].box") === 2);
    click(w, "#rcDone");
    check("R2b thẻ Ôn tập: sau khi ôn đúng thì không còn nút ôn thẻ này",
      !w.document.querySelector('[data-card-review="s69:0"]'));
  }

  /* ============ Suite D: thiếu quyền / chưa đăng nhập ============ */
  console.log("\n== Suite D: cổng chặn ==");
  {
    const { w } = loadWindow(null, true);
    const r1 = w.eval("vocabKnownGrade(90, 90, {camDenied: true})");
    check("D1 (v124) camera bị từ chối: guong khong gat cong, AI 90 van dat",
      r1.ok === true && /tiếng AI 90\/100/.test(r1.reason), r1.reason);
    const r2 = w.eval("vocabKnownGrade(null, 90, {estimatedOnly: true})");
    check("D2 chưa đăng nhập (chỉ ước lượng tại chỗ): báo rõ, không tính đạt",
      r2.ok === false && /ước lượng tại chỗ/.test(r2.reason) && /chưa tính đạt chuẩn/.test(r2.reason), r2.reason);
    const r3 = w.eval("vocabKnownGrade(90, 90, {micDenied: true})");
    check("D3 mic bị từ chối: báo rõ, không tính đạt",
      r3.ok === false && /Mic bị từ chối/.test(r3.reason), r3.reason);
  }

  /* ============ Suite N (v120): trình duyệt không hỗ trợ ============ */
  console.log("\n== Suite N: không hỗ trợ ==");
  {
    const { w } = loadWindow(null, false);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const first = txt(w, "#cardBig");
    /* v120: Phat am chi o buoc 4 — di toi buoc 4; may khong mic/camera thi nut Phat am an han, hien nut Tiep tuc. */
    click(w, "#vocabHeardNext");
    for (let st = 1; st <= 2; st++) {
      const a = w.eval("(function(){var pos=state.pos['vocab:0'] || 0;var c=__TEST_CONTENT.vocab[0].cards[pos];return vkStepChoice(__TEST_CONTENT.vocab[0], c, __TEST_CONTENT.vocab[0].cards, pos, " + st + ").a;})()");
      const b2 = w.document.querySelector('[data-vkchoice="' + a + '"]'); if (!b2) throw new Error("không thấy đáp án " + a + " ở bước " + st);
      b2.click(); click(w, "#vocabChoiceNext");
    }
    check("N1 (v124) không có mediaDevices: buoc 4 bao ro 'không có mic', co nut Tiep tuc, KHONG co nut Phat am/guongs",
      txt(w, "#cardBig") === first && (txt(w, ".vocab-card") || "").includes("không có mic") && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#btnPronounce"),
      txt(w, "#vocabCheckResult"));
  }

  console.log("\n== TỔNG VOCAB NO KNOWN LABELS: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
