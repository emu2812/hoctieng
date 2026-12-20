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
    click(w, "#nextBtn");
    const appTxt = w.document.querySelector("#app").textContent || "";
    check("L1 thẻ bài học: không còn nút/chữ Đã thuộc/Chưa thuộc",
      !w.document.querySelector("#btnKnow") && !w.document.querySelector("#btnNotKnow")
      && !appTxt.includes("Đã thuộc") && !appTxt.includes("Chưa thuộc"), appTxt.slice(0, 200));
    check("L2 thẻ bài học: chỉ còn một nút Phát âm cho cả camera lẫn mic",
      !!w.document.querySelector("#btnPronounce"));
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce");
    await tick(120);
    check("L3 bấm Phát âm: chưa qua thẻ, chưa +XP (đang chờ AI chấm)",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0);
    w.eval("vocabKnownSimulateGrade(90, 90)");
    /* L4 (sua 27/10, tien le G4e; v107): L4 cu ma hoa luat 17:03 25/10 (phat am dat la
       tu qua ngay). Luat moi hon (Bui 10:38–10:39 26/10) bat dat o buoc dau
       chi ghi nhan, chua qua the, chua +XP. v107: chi ghi nhan la "Phát âm: AI 90/100"
       o tieu de buoc. */
    check("L4 AI đạt 80/80 ở bước đầu: chỉ ghi 'Phát âm: AI 90/100', chưa qua thẻ, chưa +XP",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0 && (txt(w, ".vocab-main") || "").includes("Phát âm: AI 90/100"),
      "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
    w.eval("if (VK.active) vocabKnownStopCheck()");
  }

  /* ============ Suite F: chưa đạt -> khối miêu tả + Đọc lại ============ */
  console.log("\n== Suite F: chưa đạt ==");
  {
    const { w } = loadWindow(null, true);
    click(w, "#nextBtn");
    const first = txt(w, "#cardBig");
    const xp0 = w.eval("state.xp");
    click(w, "#btnPronounce");
    await tick(120);
    w.eval("vocabKnownSimulateGrade(70, 60)");
    const res = txt(w, "#vocabCheckResult") || "";
    check("F1 chưa đạt thì ở lại thẻ, không +XP",
      txt(w, "#cardBig") === first && w.eval("state.xp") === xp0);
    check("F2 khối miêu tả có đủ hai phần trăm riêng (tiếng AI + khớp miệng)",
      res.includes("70/100") && res.includes("60%"), res);
    check("F3 dot panel gon 26/10: khoi ket qua ghi ro hai diem rieng tren 1 dong (70/100 · 60%), khong gop thanh 1 so chung",
      /70\/100 · .*60%/.test(res), res);
    check("F4 dot panel gon 26/10: khoi ket qua co dong hanh dong + nut Doc lai O THANH DUOI",
      res.includes("Nghe mẫu rồi đọc to") && !!([...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((b) => (b.textContent || "").includes("Đọc lại"))), res);
    [...w.document.querySelectorAll("#bottombar [data-bar-result]")].find((b) => (b.textContent || "").includes("Đọc lại")).click();
    await tick(120);
    check("F5 bấm Đọc lại thì cổng chạy lại (VK.active)",
      w.eval("VK.active") === true);
    w.eval("vocabKnownSimulateGrade(90, 90)");
    /* F6 (sua 27/10, tien le G4e): F6 cu ma hoa luat 17:03 25/10. Luat moi hon
       (Bui 10:38–10:39 26/10) bat dat o buoc dau chi ghi nhan, chua qua the. */
    check("F6 đọc lại đạt ở bước đầu: chỉ ghi 'Phát âm: AI 90/100', chưa qua thẻ",
      txt(w, "#cardBig") === first && (txt(w, ".vocab-main") || "").includes("Phát âm: AI 90/100"));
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
    click(w, '.tab[data-tab="review"]');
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
    check("D1 camera bị từ chối: báo rõ, không tính đạt",
      r1.ok === false && /Camera bị từ chối/.test(r1.reason), r1.reason);
    const r2 = w.eval("vocabKnownGrade(null, 90, {estimatedOnly: true})");
    check("D2 chưa đăng nhập (chỉ ước lượng tại chỗ): báo rõ, không tính đạt",
      r2.ok === false && /ước lượng tại chỗ/.test(r2.reason) && /chưa tính đạt chuẩn/.test(r2.reason), r2.reason);
    const r3 = w.eval("vocabKnownGrade(90, 90, {micDenied: true})");
    check("D3 mic bị từ chối: báo rõ, không tính đạt",
      r3.ok === false && /Mic bị từ chối/.test(r3.reason), r3.reason);
  }

  /* ============ Suite N: trình duyệt không hỗ trợ ============ */
  console.log("\n== Suite N: không hỗ trợ ==");
  {
    const { w } = loadWindow(null, false);
    click(w, "#nextBtn");
    const first = txt(w, "#cardBig");
    click(w, "#btnPronounce");
    check("N1 không có mediaDevices: báo rõ, không qua thẻ",
      txt(w, "#cardBig") === first && (txt(w, "#vocabCheckResult") || "").includes("chưa hỗ trợ camera/mic"),
      txt(w, "#vocabCheckResult"));
  }

  console.log("\n== TỔNG VOCAB NO KNOWN LABELS: " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
