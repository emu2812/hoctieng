/* SỬA 29/10/2026 (SPEC Dashboard): dải reviewStrip cũ đã thay bằng Dashboard #specToday — các assert dưới dùng #specToday, số liệu không đổi.
   Test jsdom giai đoạn 1 — shell mới ~/workspace/ielts-rebuild/index.html
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase1.js
   Không dựng server (nạp file trực tiếp qua window.eval, theo mẫu smoke.js cũ).
   Không hoán đổi file thật. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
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

function openAllLazy(w, tr) {
  /* v170 N3: ban do nap luoi — mo het than chuong/chang chua nap truoc khi dem.
     EN: bam nut [data-chapter] cua section chua [data-lazy-body];
     ZH: bam summary cua details[data-zhlazy]; TC/TP: bam nut [data-stage-node]
     cua section chua [data-lazy-stage]. Nap dong bo ngay khi bam. */
  var guard = 0;
  if (tr === "en") {
    while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
      var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
      var btn = sec && sec.querySelector("[data-chapter]");
      if (!btn) break;
      btn.click();
    }
  } else if (tr === "zh") {
    while (w.document.querySelector("#app [data-zhlazy]") && guard++ < 10) {
      var det = w.document.querySelector("#app [data-zhlazy]");
      var sum = det && det.querySelector("summary");
      if (!sum) break;
      sum.click();
      if (det.open && det.hasAttribute("data-zhlazy")) det.dispatchEvent(new w.Event("toggle"));
    }
  } else {
    while (w.document.querySelector("#app [data-lazy-stage]") && guard++ < 10) {
      var sec2 = w.document.querySelector("#app [data-lazy-stage]").closest("section");
      var btn2 = sec2 && sec2.querySelector("[data-stage-node]");
      if (!btn2) break;
      btn2.click();
    }
  }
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
  w.SpeechRecognition = class { constructor() { w.__srInstance = this; this.onresult = null; this.onerror = null; } start() { const self = this; setTimeout(() => { if (w.__srErr) { if (self.onerror) self.onerror({ error: w.__srErr }); return; } if (self.onresult) self.onresult({ results: [[{ transcript: w.__srTx || "" }]] }); }, 10); } stop() {} };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  /* Gộp tất cả vào MỘT lần eval để mô phỏng đúng cách các thẻ <script> chia
     sẻ biến toàn cục (const CONTENT...) trong trình duyệt thật — theo mẫu smoke.js cũ. */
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
/* ============ Suite A: hồ sơ trống ============ */
console.log("\n== Suite A: hồ sơ trống ==");
{
  const { w } = loadWindow(null);
  /* SUA 02/11 VIP 1b: lần vẽ đầu cố ý hiện "Đang tải tài khoản…" cho tới khi authRefresh xong, nên mô phỏng auth đã xong rồi mới kiểm tra banner khách. */
  w.eval("authState.authLoading=false; render()");
  check("A1 banner khách hiển thị (đợt tài khoản đổi 'xem trước' thành 'khách' có chủ đích)", !!txt(w, "#previewBanner") && txt(w, "#previewBanner").includes("chế độ khách"));
  check("A2 màn chính có lời chào 1 dòng", !!txt(w, "#homeGreet"));
  check("A3 màn chính đúng 1 nút hành động chính", w.document.querySelectorAll(".btn-primary").length === 1, "found " + w.document.querySelectorAll(".btn-primary").length);
  check("A4 (v304 S1: #specToday đã bỏ khỏi home; hồ sơ trống VẪN có thẻ chào mừng #entryWelcome, 1 việc: làm kiểm tra trình độ đầu vào ở Thế giới cấp độ)", !!w.document.querySelector("#entryWelcome") && txt(w, "#entryWelcome").includes("kiểm tra trình độ đầu vào"), (txt(w, "#entryWelcome") || "").slice(0, 200));
  check("A5 người mới: có nút Kiểm tra đầu vào (ở Thế giới cấp độ) + nút chính ghi tên bài đầu thật (v304 S1: nút 'Bỏ qua, học từ đầu' đã bỏ; nút chính giờ là 'Học tiếp: <tên bài> →'; SUA 29/11 v267 WB S6: kiểm tra đầu vào dời sang Lộ trình cá nhân, #entryStartBtn bỏ, thay bằng #entryToMyPath)", !!w.document.querySelector("#entryToMyPath") && (txt(w, "#entryToMyPath") || "").includes("Làm kiểm tra đầu vào") && !!w.document.querySelector("#nextBtn") && w.document.querySelector("#nextBtn").classList.contains("btn-primary") && txt(w, "#nextBtn") === "Học tiếp: đọc đúng 44 âm tiếng Anh →", txt(w, "#nextBtn"));
  click(w, "#nextBtn");
  check("A6 1 bấm tới bước đầu mới (44 âm, v166 F0)", (w.document.body.textContent || "").includes("44 âm"), txt(w, "#cardBig"));
  w.eval("state.entrySkipped=true; saveState();"); /* W1-D N1: "Hoc tiep" khong con am tham dat entrySkipped — Suite A gia dinh nguoi dung da chon "hoc tu dau" o wizard (duong hop le dat co nay) de buoc tiep sau classroom van la pron1 nhu thiet ke cu cua A11/A15/A16 */
  w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: the tu lop hoc gio la buoc 2 — mo truc tiep de kiem tiep */
  check("SUA 31/12 v332: bo 24 20->21 do +1 the like A12; A7 (v120) tien do the o thanh tren .vk-progress 1/21 (chan the + #cardCounter da bo)", !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5" && !w.document.querySelector("#cardCounter"));
  check("A8 thẻ từ thường không có video chữ riêng", !w.document.querySelector("#vidBox iframe"));
  check("A9 (v120) buoc 1 (Nghe): co nut Nghe, KHONG co nut Phat am (chi o buoc 4), khong nut Guong rieng", !!w.document.querySelector("#btnSpeak") && !w.document.querySelector("#btnPronounce") && !w.document.querySelector("#btnMirror"));
  /* (sua 27/10, tien le G4e): vong lap 20x Phat am + AI dat cu ma hoa luat
     17:03 25/10 (phat am dat la tu qua ngay). Luat moi hon (Bui 10:38–10:39
     26/10: moi tu hoc qua 5 buoc — nghe -> chon x2 -> phat am -> go) bat di
     het bo 21 the theo luong moi moi toi man tong ket (SUA 31/12 v332: bo 24 20->21 do +1 the like A12); assert A10/A11 giu
     nguyen y (da kiem chung bang probe chay that luong moi). */
  for (let c = 0; c < 21; c++) {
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
  check("SUA 31/12 v332: bo 24 20->21 do +1 the like A12; A10 hết 21 từ → màn kết thúc có Tiếp tục sang bài tiếp", !!w.document.querySelector(".summarybox") && !!w.document.querySelector("#btnNextStep"));
  click(w, "#btnNextStep");
  /* SUA 28/10 (UI GD-01): chip buoc hoc mau so 5 nen 2/6 -> 2/5 (A11/A16/A17). SUA 01/11 (dot V7): 2/5 -> 2/7; A17: 3/5 -> 4/7 vi gram1 gio la buoc 4. SUA v166 F0: classroom buoc 2, gram0 buoc 3, gram1 buoc 5; pron1 chua xong nen buoc tiep theo sau classroom van la pron1 — A11/A16: 2/7 -> 1/7, A17: 4/7 -> 5/7. */
  check("A11 Tiếp tục sang bài tiếp tới đúng bước 1 (44 âm pron1 chưa xong, v166 F0)", (w.document.body.textContent || "").includes("Bước 1/7"), "body lacks Bước 1/7");
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  /* SUA 15/12 v303 (GAP): #gateBtn DA BO; nut kiem tra cuoi chuong moi [data-chtest="Band 0"] nam trong than chuong Band 0 (mo lazy truoc) — cong mo luon, khong disabled. */
  openAllLazy(w, "en");
  check("A12 lộ trình: cổng test chương 1 mở luôn (SUA v274: cổng 80% chỉ còn là gợi ý — chưa đủ 6 bước vẫn bấm được; SUA 15/12 v303 GAP: #gateBtn bo, nut moi [data-chtest=\"Band 0\"])", !!w.document.querySelector('[data-chtest="Band 0"]') && w.document.querySelector('[data-chtest="Band 0"]').disabled === false && (w.document.querySelector('[data-chtest="Band 0"]').textContent || "").includes("Kiểm tra cuối chương"));
  check("A13 lộ trình: luật 80% hiển thị rõ (SUA 07/12 v286: cau cong cu -> cau moi 'mo luon'; SUA v306 (b); SUA v106: cau cong rut thanh 1 dong ngan o dau Ban do)", (txt(w, "#app") || "").includes("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
  check("A14 lộ trình: bản đồ đủ 17 hàng chương (v170 N3: Chương 1 ở thẻ trên, không lặp — 17 hàng + 1 thẻ = 18 chương) (SUA 23/12 v315 F5b P2-S2-13: +4 hàng chương đệm/nâng cao; SUA 20/11 v225: +1 hàng chương Band 8,5 mới)", w.document.querySelectorAll(".chapter-row").length === 17, "found " + w.document.querySelectorAll(".chapter-row").length);
  click(w, '[data-step="gram1"]');
  check("A15 nhảy cóc hiện nhắc nhẹ 1 lần", w.document.querySelector("#nudgeModal") && w.document.querySelector("#nudgeModal").style.display === "flex");
  click(w, "#nudgeBack");
  check("A16 Quay lại bước tiếp theo → đúng bước 1 (pron1 chưa xong, v166 F0)", (w.document.body.textContent || "").includes("Bước 1/7"));
  click(w, "#btnBack");
  click(w, '[data-step="gram1"]');
  check("A17 lần nhảy sau đi thẳng, không nhắc lại", w.document.querySelector("#nudgeModal").style.display !== "flex" && (w.document.body.textContent || "").includes("Bước 6/7")); /* SUA 29/11 v267 WB S7: speak0 chen vao lam buoc 5, gram1 doi 5/7 -> 6/7 */
  click(w, "#btnBack");
  /* v107b: nhay lang lan sau (hop thoai da tat) KHONG danh dau "Da bo qua" —
     chi nac nao nguoi hoc da doc hop thoai nhay coc va chon "Van hoc buoc nay"
     moi ghi. Sau lan nhay lang A17, khong nac nao duoc ghi bo qua. */
  check("A18 (v107b) nhay lang khong danh dau Bo qua: khong nac nao ghi 'Đã bỏ qua'", (function () { var ns = Array.from(w.document.querySelectorAll(".path-node")).filter(function (n) { return (n.textContent || "").indexOf("Đã bỏ qua") >= 0; }); return ns.length === 0 && !w.document.querySelector("#skippedList"); })());
  /* A18b (v107b): cua so moi — nhay qua hop thoai + bam "Van hoc buoc nay"
     thi nac bi bo qua VAN ghi "Da bo qua". (SUA 15/12 v302: cua so moi da bo qua kiem tra — xem fixture ben duoi.) */
  {
    const w2 = loadWindow().w;
    /* SUA 15/12 v302 E1-E10: fixture phai la nguoi da bo qua kiem tra dau vao — khach chua xep thi nextLearnStep()=entryPlace nen khong hien hop thoai nhay coc; luat "khach chua xep mo tu do" da pin o test_v170_ui_fix.js V3. */
    w2.eval("state.entrySkipped = true; saveState();");
    click(w2, '#appSidebarNav [data-tab="roadmap"]');
    click(w2, '[data-step="gram1"]');
    check("A18b hop thoai nhay coc hien o cua so moi", w2.document.querySelector("#nudgeModal") && w2.document.querySelector("#nudgeModal").style.display === "flex");
    click(w2, "#nudgeGo");
    click(w2, "#btnBack");
    check("A18b nhay qua hop thoai + 'Vẫn học bước này' → nấc bị bỏ qua ghi 'Đã bỏ qua'", (function () { var ns = Array.from(w2.document.querySelectorAll(".path-node")).filter(function (n) { return (n.textContent || "").indexOf("Đã bỏ qua") >= 0; }); return ns.length >= 1 && ns.some(function (n) { return (n.textContent || "").indexOf("Tôi là") >= 0; }); })());
  }
  click(w, '[data-step="pron1"]');
  check("A19 U6 (v122): mọi âm đều mở, không còn nhãn khóa, dải vẫn đủ 43 nút (khung Mỹ mặc định; 44 ở khung Anh) (SUA 30/12 v330)", !w.document.querySelector('.ph-btn[data-lock="1"]') && w.document.querySelectorAll(".ph-btn").length === 43);
  const later = Array.from(w.document.querySelectorAll(".ph-btn")).find((b) => b.dataset.s === "ɪ");
  check("A20 có âm đợt 2 bấm được", !!later);
  if (later) {
    later.click();
    check("A20b (SUA v211): bấm âm /ɪ/ KHÓA — không mở bài, hiện hộp khóa", w.eval("curLesson && curLesson.sound") !== "ɪ" && (w.document.querySelector("#nudgeModal") || {}).style.display === "flex");
    const laterBtn = w.document.querySelector("#phNudgeLater"); if (laterBtn) laterBtn.click();
    click(w, '#appSidebarNav [data-tab="roadmap"]');
    click(w, '[data-step="pron1"]');
  }
  const open = w.document.querySelector(".ph-btn"); /* v122: mọi âm đều mở, không còn data-lock */
  check("A21 (v122): âm đầu danh sách mở sẵn (mọi âm đều mở)", !!open);
  if (open) {
    open.click();
    check("A22 vào bài học âm → Màn 1/7 Neo âm (SUA 11/12 v294: 7 man)", (w.document.body.textContent || "").includes("Màn 1/7 — Neo âm"));
    click(w, "#btnBack");
  }
  click(w, '#appSidebarNav [data-tab="practice"]');
  /* SUA 13/12 v300 N4: nut #speakToNative o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc. */
  { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
  check("A23 (DOI 30/10: tro chuyen doi sang trang rieng) Luyen tap -> Noi chi co nut sang trang Giao tiep ban dia", !!w.document.querySelector("#speakToNative") && !w.document.querySelector('[data-chat="type"]') && !w.document.querySelector('[data-chat="voice"]'));
  click(w, "#speakToNative");
  const chatT = w.document.querySelector('[data-chat="type"]');
  const chatV = w.document.querySelector('[data-chat="voice"]');
  check("A23b trang Giao tiep ban dia co 2 loai rieng go tay + noi live, chip Chi VIP ke ben (SUA 05/12 v284: 'Dang mo'->'Chi VIP' v284-04; v170 V10: 'Dang mo' ra chip rieng ke nut)", !!chatT && !!chatV && (chatT.parentElement.textContent || "").includes("Chỉ VIP") && (chatV.parentElement.textContent || "").includes("Chỉ VIP"));
  if (chatT) {
    chatT.click();
    check("A24 bấm mở phòng trò chuyện AI, lời chào tự nhận là AI", (w.document.body.textContent || "").includes("không phải người thật"));
    click(w, "#btnBack");
  }
  click(w, '#appSidebarNav [data-tab="mine"]');
  check("SUA 31/12 v332: sau drive 21 the classroom, XP = 31 (21 the x 1 XP qua advance + 10 XP finishStep chuong 1 lan dau — do bang XP-PROBE tren layout v332: after-drive 31, checkin={}); A25 cu kiem includes(\"0 XP\") la substring nen PASS tinh co o v331 (20 the + 10 = 30 XP, \"30 XP\" chua \"0 XP\") — khong phai hoi quy code (advance/awardXp/finishStep byte-identical v331/v332, mini probe +1 XP/the giong het 2 layout); A25 ho so sau buoc chuong 1: XP = 31 o Cua toi (v304 S1/v300 N6: #mineStats nay chỉ còn thẻ 'Điểm thưởng' — XP/chuỗi/cấp hiện ở dòng tóm tắt #mineProgressSummary)", (txt(w, "#mineProgressSummary") || "").includes("31 XP") && (txt(w, "#mineProgressSummary") || "").includes("Chuỗi 0 ngày"), txt(w, "#mineProgressSummary"));
  check("A26 mục tiêu mặc định 30, chuỗi 0 ngày", w.document.querySelector("#goalInp") && w.document.querySelector("#goalInp").value === "30" && (w.document.body.textContent || "").includes("Chuỗi 0 ngày"));
  check("A27 (DOI 30/10) Ho so cua toi ghi tro chuyen voi AI da mo o trang Hoi thoai AI", (w.document.body.textContent || "").includes("Luyện nói với AI"));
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
  check("B6 sau gỡ chữ cái: màn chính đi vào bước đầu còn lại (44 âm, v166 F0), dù vị trí cũ vocab:69 còn giữ", (w.document.body.textContent || "").includes("44 âm"), txt(w, "#cardBig"));
  w.eval("openStep(stepById('classroom'), {noNudge:true})"); /* v166 F0: the tu lop hoc gio la buoc 2 — mo truc tiep de kiem tiep */
  check("B7 (v120) tien do the o thanh tren .vk-progress 1/20 (chan the + #cardCounter da bo)", !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5" && !w.document.querySelector("#cardCounter"));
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
  check("C1 (v304 S1: #specToday đã bỏ khỏi home — thẻ chính #nextCard nay là ÔN TRƯỚC, 1 việc ôn 3 câu, không còn danh sách 'Việc hôm nay' riêng lặp lại) dải ôn tập: the chinh da la ON TRUOC, chi hien 1 viec on 3 cau (2 den han + 1 moi), so den han that van 2 (SUA 02/11 A4/B1, nhat quan S2/R3b)", !!w.document.querySelector("#nextCard") && (txt(w, "#nextCard .eyebrow") || "").includes("ÔN TRƯỚC") && (txt(w, "#nextBtn") || "").includes("Ôn 3 câu trong phiên trộn") && !w.document.querySelector("#specToday") && w.eval("specTodayItems().due") === 2, txt(w, "#nextCard"));
  click(w, '#appSidebarNav [data-tab="review"]');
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
  click(w, '#appSidebarNav [data-tab="home"]');
  check("C3 (v304 S1: #specToday đã bỏ) ôn xong 1 thẻ → the chinh van la ON TRUOC, chi hien 1 viec on 1 cau, so den han that con 1 (SUA 02/11 A4/B1)", !!w.document.querySelector("#nextCard") && (txt(w, "#nextCard .eyebrow") || "").includes("ÔN TRƯỚC") && (txt(w, "#nextBtn") || "").includes("Ôn 1 câu trong phiên trộn") && !w.document.querySelector("#specToday") && w.eval("specTodayItems().due") === 1, txt(w, "#nextCard"));
  click(w, '#appSidebarNav [data-tab="review"]');
  click(w, '[data-hard-ok="quiz:gram0:0"]');
  check("C4 ôn xong mục khó → hết hàng đợi, trạng thái rỗng thật", (w.document.body.textContent || "").includes("Hôm nay không có mục nào đến hạn ôn"));
}

/* ============ Suite D: cổng kiểm tra + kiểm tra nhanh ============ */
console.log("\n== Suite D: cổng kiểm tra ==");
{
  const prog = {};
  ["classroom", "gram0", "listen0", "speak0", "gram1", "pron1"].forEach((id) => { prog["ch1:" + id] = { done: true }; }); // SUA 29/11 v267 WB S7: gram2 doi xuong chuong 2 (Band 2,0), ch1 gom pron1/classroom/gram0/listen0/speak0/gram1/read0 — seed 6/7 (thay gram2 bang speak0) moi mo cong
  /* SUA 19/12 v308: Band 0 mo rong 11 -> 51 buoc cong (can 41 = 80%) do Dot A them 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi — seed du 51/51 buoc cong (10 Viet write:95-104 + 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi + bo Tu vung Gia dinh pos vocab:305) de qua chuong theo L-05 (DU 80% buoc + qua kiem tra); SUA 15/12 v303: seed them 9 buoc cong Viet (skillDone write:95-103) + bo Tu vung Gia dinh du 30/30 the (pos vocab:305) de du 10/11 buoc cong (>=9) — qua chuong can DU 80% buoc + qua kiem tra (L-05). */
  const skillDoneD = {}; ["write:95", "write:96", "write:97", "write:98", "write:99", "write:100", "write:101", "write:102", "write:103", "write:104", "listen:1", "listen:96", "listen:97", "listen:107", "listen:241", "listen:242", "listen:243", "listen:244", "listen:253", "listen:254", "listenLong:0", "listenLong:73", "listenLong:74", "listenLong:75", "listenLong:76", "listenLong:77", "listenLong:78", "listenLong:79", "listenLong:80", "listenLong:81", "read:54", "read:55", "read:161", "read:162", "read:163", "read:164", "read:165", "read:166", "read:167", "read:168", "speak:30", "speak:31", "speak:121", "speak:122", "speak:123", "speak:124", "speak:125", "speak:126", "speak:127", "speak:128"].forEach(function (k) { skillDoneD[k] = true; });
  const seed = JSON.stringify({ progress: prog, skillDone: skillDoneD, pos: { "vocab:305": 30 }, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false });
  const { w } = loadWindow({ ielts_rebuild_v1: seed });
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openAllLazy(w, "en");
  check("D1 đủ 6 bước học → cổng test mở (không disabled) (SUA 15/12 v303 GAP: #gateBtn bo, nut moi [data-chtest=\"Band 0\"] trong than chuong Band 0)", !!w.document.querySelector('[data-chtest="Band 0"]') && w.document.querySelector('[data-chtest="Band 0"]').disabled === false);
  click(w, '[data-chtest="Band 0"]');
  check("D2 vào bài kiểm tra chương: Câu 1/30 (SUA 31/10 dot expand18: chuong 1 8->30 cau)", (w.document.body.textContent || "").includes("Câu 1/30"));
  /* SUA 28/12 v322 F4: nhu test_expand18 — doc cau that tu curLesson.qs, khong snapshot chapterTestQuestions (xao moi lan goi). */
  const qs = w.eval("curLesson.qs");
  for (let qi = 0; qi < qs.length; qi++) {
    const qD = w.eval("curLesson.qs[curLesson.qi||0]");
    const optsD = qD.o || qD.options; /* SUA 15/12 v303: cau Doc dung truong options, cau Ngu phap/Nghe dung o */
    if (optsD && optsD.length) { click(w, '.q-opt[data-i="' + qD.a + '"]'); }
    else { const inpD = w.document.querySelector("#quizInp"); if (!inpD) throw new Error("khong thay #quizInp o cau " + qi); inpD.value = String(qD.answer).split("|")[0]; inpD.dispatchEvent(new w.Event("input", { bubbles: true })); click(w, "#quizSend"); }
    click(w, "#quizNext");
  }
  const body = w.document.body.textContent || "";
  check("D3 làm đúng hết → kết quả có Band ước lượng", body.includes("Band ước lượng"));
  check("D4 làm đúng hết → đạt (mỗi phần ≥ 50%) (SUA 15/12 v303: man ket qua moi ghi 'đã xong chương 1!', khong con cau cu 'đã qua bài kiểm tra cuối chương 1')", body.includes("đã xong chương 1"), body.slice(body.indexOf("Kết quả"), body.indexOf("Kết quả") + 400));
  const st = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("D5 chapterTestDone luu lai (SUA 15/12 v303: testDone cu KHONG con duoc ghi — qua chuong luu o chapterTestDone[\"Band 0\"])", st.chapterTestDone && st.chapterTestDone["Band 0"] === true);
  const { w: w2 } = loadWindow(null);
  /* v113: nut Kiem tra nhanh doi khoi man chinh sang Cua toi (#quickCheckBtn). */
  click(w2, '#appSidebarNav [data-tab="mine"]');
  click(w2, "#quickCheckBtn");
  check("D6 kiểm tra nhanh mở được", (w2.document.body.textContent || "").includes("Kiểm tra nhanh (tùy chọn)"));
  /* SUA 15/12 v303 (GAP): RB_CH1_TEST DA BO — kiem tra nhanh moi la RB_QUICKCHECK_QS (4 cau, idx 0-3). */
  const idxs = [0, 1, 2, 3];
  idxs.forEach((qi) => {
    click(w2, '.q-opt[data-i="' + w2.eval("RB_QUICKCHECK_QS")[qi].a + '"]');
    click(w2, "#quizNext");
  });
  check("D7 kiểm tra nhanh kết thúc gợi ý điểm bắt đầu, không khóa", (w2.document.body.textContent || "").includes("Kết quả kiểm tra nhanh") && (w2.document.body.textContent || "").includes("không bắt buộc"));
}

console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
if (failures.length) console.log("FAIL list: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.log("HARNESS ERROR: " + (e && e.stack || e)); process.exit(2); });
