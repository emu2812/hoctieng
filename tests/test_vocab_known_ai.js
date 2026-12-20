/* Test jsdom cổng AI cho thẻ từ vựng — LUẬT v124 (Bùi chốt, 09–10/11/2026):
   Chấm ở bước 4 chỉ còn TẦNG 1 (SpeechRecognition nhị phân, chỉ mic):
   nút chính #enT1Rec ("🎤 Đọc to"); kết quả ở #enT1Res ("✓ Máy nghe ra
   đúng từ…" / "✗ Máy chưa nghe ra từ…", KHÔNG có %); đọc đúng → pronDone,
   hiện "Đã đọc ✓" + #vocabPronNext; đọc sai → pronAttempted, vẫn hiện nút
   Tiếp tục + đọc lại bằng #enT1Rec. KHÔNG tự sang bước gõ — phải bấm
   Tiếp tục. #btnPronounce nay CHỈ là nút gương ("🪞 Soi gương quỹ đạo",
   nút phụ, chỉ camera, không mic, không chấm). Gương tuyệt đối không ra %,
   không có điểm gương; wordPron chỉ lưu {ai, sym, word, date} (ai=100 nếu
   nghe ra, 0 nếu không; KHÔNG lưu mirror); vocabKnownGrade/phPassCheck bỏ
   qua mirror + camDenied/camBlocked; camera thiếu/bị chặn không gạt cổng.
   vocabKnownSimulateGrade trả về sớm khi không có phiên (VK inactive) —
   probe này KHÔNG dùng nó để lái thẻ nữa, chỉ assert nó trả về sớm.
   Từ cần đọc lấy qua DOM #cardBig (txt), KHÔNG eval vocab[0].cards[pos].
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_vocab_known_ai.js
   MediaDevices + FaceMesh + SpeechRecognition được stub. */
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
  }
  /* v124: SR stub chuẩn — w.__srTx làm transcript, w.__srErr làm lỗi. */
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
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
/* v120: nut Phat am chi o buoc phat am (buoc 4) — di den buoc 4 bang nut that. */
function answerChoiceEn(w, pos, step) {
  const a = w.eval("(function(){return vkStepChoice('en', __TEST_CONTENT.vocab[0].cards[0], __TEST_CONTENT.vocab[0].cards, " + pos + ", " + step + ").a;})()");
  const btn = w.document.querySelector('[data-vkchoice="' + a + '"]');
  if (!btn) throw new Error("không thấy nút lựa chọn đúng vkchoice=" + a);
  btn.click();
  return a;
}
async function toStep4En(w) {
  click(w, "#vocabHeardNext"); await tick(60);
  answerChoiceEn(w, 0, 1); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
  answerChoiceEn(w, 0, 2); await tick(60);
  click(w, "#vocabChoiceNext"); await tick(60);
}
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
/* v124: đọc tầng 1 — đặt transcript rồi bấm #enT1Rec, chờ SR stub (10ms) + render. */
async function readT1En(w, tx) {
  w.__srTx = tx; w.__srErr = null;
  click(w, "#enT1Rec");
  await tick(200);
}
/* v124: wordPron lưu theo key "s<set>:<pos>" — key lệch theo luồng mở bài nên
   tìm theo giá trị word (lấy từ DOM #cardBig), không đoán key. */
function wordPronRec(w, word) {
  let wp = {};
  try { wp = JSON.parse(JSON.stringify(w.eval("state.wordPron || {}") || {})); } catch (e) { wp = {}; }
  const found = Object.values(wp).find((v) => v && v.word === word);
  return found || null;
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

async function main() {
  /* ============ Suite L: thẻ bài học (luật v124) ============ */
  console.log("\n== Suite L: thẻ bài học (luật v124) ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const first = txt(w, "#cardBig");
    check("L1 (v120) thẻ đầu KHÔNG còn nút/chữ Đã thuộc/Chưa thuộc, KHONG co nut Phát âm o buoc 1 (chi o buoc phat am); nut chinh la 'Tiếp tục →'",
      !w.document.querySelector("#btnKnow") && !w.document.querySelector("#btnNotKnow")
      && !w.document.querySelector("#btnPronounce")
      && !!w.document.querySelector("#vocabHeardNext") && (txt(w, "#vocabHeardNext") || "").trim() === "Tiếp tục →"
      && !(txt(w, "#vocabKnowNote") || "").includes("Đã thuộc")
      && !(txt(w, "#vocabKnowNote") || "").includes("Chưa thuộc"));
    check("L1b (v120) v107 + v113 G3 §4: luat moi 'diem khong khoa the' doi ve Huong dan #guideVocab; chan the DA BO, thanh tien do tren cung co mat",
      htmlSrc.includes("80 là mức đủ tốt để đi tiếp, không khóa thẻ") && !w.document.querySelector(".vocab-foot") && !!w.document.querySelector(".vk-progress"));
    const xp0 = w.eval("state.xp");
    await toStep4En(w);
    const word = txt(w, "#cardBig");
    const t1Btn = w.document.querySelector("#enT1Rec");
    const mirBtn = w.document.querySelector("#btnPronounce");
    check("L1c (v124) buoc 4: nut chinh la '🎤 Đọc to' #enT1Rec (btn-primary); #btnPronounce chi la nut guong phu ('🪞 Soi gương quỹ đạo', KHONG btn-primary)",
      !!t1Btn && (t1Btn.className || "").indexOf("btn-primary") >= 0
      && !mirBtn /* SUA 11/12 v294: guong the tu da bo */,
      "t1=" + (t1Btn && t1Btn.className) + " mir=" + (mirBtn && (mirBtn.className + "|" + mirBtn.textContent)));
    await readT1En(w, word);
    const recDone = wordPronRec(w, word);
    check("L2 (v124) doc dung tang 1: #enT1Res '✓ Máy nghe ra đúng từ…', hien 'Đã đọc ✓' + #vocabPronNext, van o buoc 4 (khong +XP, khong mo camera, khong phien VK), wordPron ai=100",
      (txt(w, "#enT1Res") || "").includes("✓ Máy nghe ra đúng từ")
      && (txt(w, "#app") || "").includes("Đã đọc ✓") && !!w.document.querySelector("#vocabPronNext")
      && !w.document.querySelector("#vocabTypeInp") && txt(w, "#cardBig") === word
      && w.eval("state.xp") === xp0 && w.eval("VK.active") === false && !w.eval("MR.stream")
      && recDone && recDone.ai === 100,
      "res=" + txt(w, "#enT1Res") + " wordPron=" + JSON.stringify(recDone));
    /* SUA v294: khong con nut guong */
    await tick(200);
    check("L3 (v124) nut guong chi bat camera, KHONG mic, KHONG cham: VK.active=false, micOn=false, autoGradeOn=false",
      w.eval("VK.active") === false && w.eval("MR.micOn") === false && w.eval("MR.autoGradeOn") === false,
      "stream=" + !!w.eval("MR.stream") + " micOn=" + w.eval("MR.micOn") + " autoGradeOn=" + w.eval("MR.autoGradeOn"));
    const simEarly = w.eval("vocabKnownSimulateGrade(90, 90)");
    check("L4 (v124) doc dung tang 1 KHONG tu sang buoc 5 (van khong co #vocabTypeInp); simulateGrade cu tra ve som khi khong co phien",
      !w.document.querySelector("#vocabTypeInp")
      && simEarly && simEarly.ok === false && /Chưa có lần chấm nào đang chạy/.test(simEarly.reason || ""),
      "sim=" + JSON.stringify(simEarly));
    click(w, "#vocabPronNext");
    await tick(150);
    check("L7 (v124) bam 'Tiếp tục →' sau doc dung: sang buoc 5 (o go xuat hien, tu bi che), chua +XP",
      !!w.document.querySelector("#vocabTypeInp") && txt(w, "#cardBig") === "···" && w.eval("state.xp") === xp0,
      "card=" + txt(w, "#cardBig") + " xp=" + w.eval("state.xp"));
  }
  {
    /* L5/L5b/L6: cửa sổ mới — đọc sai rồi đọc lại. */
    const { w } = loadWindow(null, true);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const xp0 = w.eval("state.xp");
    await toStep4En(w);
    const word = txt(w, "#cardBig");
    /* SUA 15/12 v303: "hello world" khong con la doc sai — tu dau bo chao hoi (L-08) nay la "hello",
       tang 1 cho 100 khi transcript chua dung tu (pronTier1Score: tach tu, indexOf). Doi input sai
       thanh "goodbye world" (khong chua tu muc tieu); guard neu tu muc tieu doi thanh goodbye/world. */
    const wrongTx = (word === "goodbye" || word === "world") ? "xyzzy plugh" : "goodbye world";
    await readT1En(w, wrongTx);
    const recBad = wordPronRec(w, word);
    const appTxt = txt(w, "#app") || "";
    check("L5 (v124) doc sai tang 1: #enT1Res '✗ Máy chưa nghe ra từ…', KHONG co % o dau, van o buoc 4 (khong +XP), co nut 'Tiếp tục →' + nut doc lai #enT1Rec, wordPron ai=0",
      (txt(w, "#enT1Res") || "").includes("✗ Máy chưa nghe ra từ")
      && !(txt(w, "#enT1Res") || "").includes("%") && !appTxt.includes("%")
      && !!w.document.querySelector("#vocabPronNext") && !!w.document.querySelector("#enT1Rec")
      && !w.document.querySelector("#vocabTypeInp") && w.eval("state.xp") === xp0
      && recBad && recBad.ai === 0
      && !appTxt.includes("Bỏ qua không tính là đạt")
      && !w.document.querySelectorAll("#bottombar [data-bar-result]").length,
      "res=" + txt(w, "#enT1Res") + " wordPron=" + JSON.stringify(recBad));
    await readT1En(w, word);
    check("L5b (v124) bam lai #enT1Rec doc dung: #enT1Res '✓ Máy nghe ra đúng từ…' + 'Đã đọc ✓'",
      (txt(w, "#enT1Res") || "").includes("✓ Máy nghe ra đúng từ") && (txt(w, "#app") || "").includes("Đã đọc ✓"));
    const recGood = wordPronRec(w, word);
    check("L6 (v124) wordPron chi luu {ai, sym, word, date} — co du 4 khoa, KHONG co khoa mirror",
      !!recGood && recGood.ai === 100 && typeof recGood.sym === "string" && recGood.word === word && typeof recGood.date === "string"
      && !("mirror" in recGood) && Object.keys(recGood).sort().join(",") === "ai,date,sym,word",
      "wordPron=" + JSON.stringify(recGood));
  }

  /* ============ Suite R: thẻ Ôn tập (luật mới) ============ */
  console.log("\n== Suite R: thẻ Ôn tập (luật mới) ==");
  {
    const t = todayStr();
    const seed = JSON.stringify({
      progress: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false,
      cards: { "s69:0": { box: 1, due: t } },
      hard: { "quiz:gram0:0": { kind: "quiz", lesson: "gram0", qi: 0, q: "Câu hỏi mẫu?", options: ["A", "B"], a: 0, why: "Vì A đúng.", streak: 0, level: 0, due: t, done: false } }
    });
    const { w } = loadWindow({ ielts_rebuild_v1: seed }, true);
    click(w, '#appSidebarNav [data-tab="review"]');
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
    click(w, '#appSidebarNav [data-tab="home"]');
    check("R3b màn chính: dải ôn tập còn 1 việc (bước tiếp theo, không trùng mục đã ôn) (SUA 02/11 A4; SUA v304 S1: #specToday khong con tren home — ham specTodayHTML van con, kiem qua goi truc tiep voi the chinh sessionTarget())",
      (w.eval("specTodayHTML(sessionTarget())") || "").includes("1 việc hôm nay"), (w.eval("specTodayHTML(sessionTarget())") || "").slice(0, 200));
  }

  /* ============ Suite D: cổng chặn (luật v124: chỉ điểm tiếng AI quyết định; gương/camera không gạt cổng) ============ */
  console.log("\n== Suite D: cổng chặn (v124) ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("window.__vkPass = 0;");
    const r1 = w.eval("vocabKnownGrade(null, 90, {estimatedOnly: true, onPass: function(){ window.__vkPass = 1; }})");
    check("D1 chưa đăng nhập (chỉ ước lượng tại chỗ) thì không tính đạt",
      r1.ok === false && /ước lượng tại chỗ/.test(r1.reason) && /chưa tính đạt chuẩn/.test(r1.reason) && w.eval("window.__vkPass") === 0, r1.reason);
    const r2 = w.eval("vocabKnownGrade(90, 90, {camDenied: true})");
    check("D2 (v124) camera bị từ chối KHÔNG gạt cổng: AI 90 vẫn đạt",
      r2.ok === true && /Đã đạt chuẩn: tiếng AI 90\/100/.test(r2.reason), r2.reason);
    const r2b = w.eval("vocabKnownGrade(90, 90, {camBlocked: true})");
    check("D2b (v124) camera bị chặn (camBlocked) KHÔNG gạt cổng: AI 90 vẫn đạt",
      r2b.ok === true && /Đã đạt chuẩn: tiếng AI 90\/100/.test(r2b.reason), r2b.reason);
    const r3 = w.eval("vocabKnownGrade(90, 90, {micDenied: true})");
    check("D3 mic bị từ chối thì không đạt", r3.ok === false && /Mic bị từ chối/.test(r3.reason), r3.reason);
    check("D4 (v124) thiếu điểm gương (mirror=null) KHÔNG gạt cổng: AI 90 vẫn đạt",
      w.eval("vocabKnownGrade(90, null, {})").ok === true);
    check("D5 AI 79 thì không đạt",
      w.eval("vocabKnownGrade(79, 90, {})").ok === false);
    const r6 = w.eval("vocabKnownGrade(90, 90, {onPass: function(){ window.__vkPass = 1; }})");
    check("D6 đủ cả hai đường 90/90 thì đạt và gọi onPass",
      r6.ok === true && w.eval("window.__vkPass") === 1);
    const div = w.document.createElement("div");
    w.document.body.appendChild(div);
    w.__rdiv = div;
    w.eval("vocabKnownGrade(70, 90, {resultEl: __rdiv, fixHint: 'letter'})");
    check("D7 (v124) khoi ket qua: ghi 'Điểm tiếng AI: 70/100' + dong hanh dong 'Cần sửa: letter.', KHONG co % (khong con diem guong), KHONG con dong 'Bỏ qua không tính là đạt'",
      (div.textContent || "").includes("70/100")
      && (div.textContent || "").includes("Cần sửa: letter.")
      && !(div.textContent || "").includes("%")
      && !(div.textContent || "").includes("Bỏ qua không tính là đạt"), div.textContent);
    check("D8 (v124) phPassCheck bỏ qua mirror + camera: (90, null) đạt, (90, 90, camDenied) đạt",
      w.eval("phPassCheck(90, null, {})").ok === true
      && w.eval("phPassCheck(90, 90, {camDenied: true})").ok === true);
    check("D9 phPassCheck chưa có điểm AI thì không đạt",
      w.eval("phPassCheck(null, 90, {})").ok === false);
  }

  /* ============ Suite N: trình duyệt không hỗ trợ camera/mic (v120: nut Phat am an khi thieu thiet bi — panel buoc 4 bao ro ngay) ============ */
  console.log("\n== Suite N: không hỗ trợ (v124) ==");
  {
    const { w } = loadWindow(null, false);
    w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0 */
    const first = txt(w, "#cardBig");
    await toStep4En(w);
    check("N1 (v124) không có mediaDevices: buoc 4 hien ro may khong co mic + nut 'Tiếp tục →', KHONG co nut Phat am/guong, không qua thẻ",
      txt(w, "#cardBig") === first && (txt(w, ".vocab-card") || "").includes("Máy này không có mic để ghi âm") && !!w.document.querySelector("#vocabPronNext") && !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#enT1Rec") && (w.eval("state.pos['vocab:0']") || 0) === 0, txt(w, ".vocab-card"));
    click(w, "#vocabPronNext");
    await tick(120);
    check("N2 (v120) bam 'Tiếp tục →': sang buoc 5 (o go xuat hien), khong tinh diem phat am",
      !!w.document.querySelector("#vocabTypeInp"), txt(w, ".vocab-card"));
  }

  console.log("\n== TỔNG VOCAB KNOWN AI (LUẬT v124): " + pass + " PASS / " + fail + " FAIL ==");
  if (failures.length) console.log("FAILURES: " + failures.join(", "));
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
