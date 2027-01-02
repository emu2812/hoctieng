/* Probe trang chủ thống nhất — v92 (đợt thống nhất cuối: một khung kiểu v84 EN
   cho cả 4 track).
   TRƯỚC v92: EN 1 cột (hero + 4 details đóng); ZH/TC/TP lưới bento 3 cột
   (TOEIC/TOPIK trống lớn cột giữa, TOPIK trống nhất); "VÀO NHANH THEO LOẠI"
   có ở ZH/TC/TP nhưng không có ở EN; TC/TP hero "Học tiếp → +10 XP" khác
   khung EN; lời chào + số mục gấp khác nhau; ZH có Bảng phát âm/Hệ E/HSKK
   trên trang chủ, EN giàu nhất.
   SAU v92: cả 4 track cùng khung — stat-strip + lời chào + MỘT việc tiếp
   theo "Học tiếp" + dòng tiến trình; các khối còn lại vào details đóng sẵn,
   cùng thứ tự: Việc hôm nay → Đường đi chặng hiện tại → Gợi ý học hôm nay
   → Xem thêm. "VÀO NHANH THEO LOẠI" không còn ở trang chủ (đã có đủ ở
   Luyện tập). Nội dung thật từng track giữ nguyên, chỉ xếp lại vào khung.
   Bài kiểm tra đầu vào: cả 4 track đều có ở hero khi mới (vị trí chung) —
   TC/TP thêm ở v125d, cùng vị trí EN/ZH (trước v125d TC/TP chưa có).
   Không sửa khoảng trắng BÊN TRONG thẻ (việc này chờ Bùi phán trang chủ v84).
   PIN v267 (29/11): sóng A gọn trang chủ (A1 bỏ adaptiveNext khỏi trang chủ,
   A2 homeSuggestMore ĐÓNG mặc định + gộp Từ mới/Kiểm tra nhanh, A8 bỏ homeMore,
   A11 dời Why/FAQ sang Trợ giúp #guideWhy), sóng B S6 dời kiểm tra đầu vào sang
   Lộ trình cá nhân (#myPathEntryBtn) + T5 Band 0 12 -> 11 nấc, sóng D dời Học
   tiếp/Đăng nhập/Làm lại kiểm tra sang Hồ sơ (#mineNextLink/#mineLoginLink/
   #mineEntryRedoBtn). Các assert cũ giữ hành vi v182 đã cập nhật theo các đổi
   trên; mỗi phần tử đã bỏ đều assert KHÔNG còn + phần tử thay thế CÓ và chạy
   được bằng đường người dùng trong jsdom.
   NGOẠI LỆ B2x (DA SUA): "Câu biểu đạt mỗi ngày" (u8DailyPhrase) mat han sau A2 —
   u8DailyHTML() còn nhưng 0 nơi gọi (BUG THẬT, xem scratch-v267/AGENT_v267_PIN_HOME92_STATUS.md).
   FIX-S1s dua ve cuoi man ket qua bai; FIX-B2X-DAILY gioi han 1 lan/ngay theo quyet
   Linh 08:47 17/12 (chi bai dau tien trong ngay) — check B2x hien assert hanh vi
   1 lan/ngay nay, KHONG con FAIL chu dich.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_home_unified_v92.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  /* v183: nguoi moi thay onboarding truoc trang chu — bam Bo qua de toi dung man nhu truoc (giu nguyen y do). */ try { var __sk183 = w.document.querySelector("#onbSkip"); if (__sk183) __sk183.click(); } catch (e) {}
  w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
  return w;
}
/* Khung chung: hero đầu, còn lại details đóng, đúng thứ tự. */
function frameOK(w, label) {
  const clean = q(w, ".home-clean");
  if (!clean) { check(label + " có .home-clean", false, "no .home-clean"); return; }
  const kids = [...clean.children];
  check(label + " màn đầu (v304 S1): hero đầu tiên, không còn Gợi ý học hôm nay (#homeSuggestMore đã bỏ hẳn), không còn khối cũ (adaptiveNext/homeMore đã bỏ)",
    (function (kids) {
      if (kids.length < 1 || !kids[0].classList.contains("home-hero")) return false;
      for (var i = 1; i < kids.length; i++) {
        var el = kids[i];
        if (el.tagName === "SECTION" && (el.id || "").indexOf("adaptiveNext-") === 0) return false; /* v267 A1: da bo khoi trang chu */
        if (el.tagName === "SECTION" && el.id === "DaySumCard") continue; /* v215 5b: tom tat cuoi ngay, chi hien sau 18:00 */
        if (el.tagName === "DETAILS") {
          if (el.open) return false;
          if (el.id === "homeSuggestMore") return false; /* v304 S1: Goi y da bo han */
        }
        if (el.id === "homeMore" || el.id === "homeTodayMore" || el.id === "homePathMore" || el.id === "homeWelcomeMore" || el.id === "homeSuggestMore") return false;
      }
      return !q(w, "#homeSuggestMore");
    })(kids),
    "kids=" + kids.map(function (el) { return el.tagName + "." + (el.id || el.className) + (el.open ? "[open]" : ""); }).join(" "));
  check(label + " không còn #homeSuggestMore trên home (S1 bỏ hẳn)",
    !q(w, "#homeSuggestMore"));
  const order = kids.slice(1).map(function (el) { return el.id; });
  check(label + " thứ tự mục đúng: chỉ còn hero (không còn details Gợi ý sau hero)",
    order.indexOf("homeSuggestMore") < 0,
    "seq=" + order.join(","));
  check(label + " không lưới bento trên trang chủ", !q(w, ".bento-hub") && qa(w, "#app .bento-tile").length === 0);
  check(label + " đúng 1 nút chính trong hero",
    qa(w, ".home-clean > .home-hero .btn-primary").length === 1,
    "n=" + qa(w, ".home-clean > .home-hero .btn-primary").length);
  check(label + " stat-strip còn trên màn đầu (chuỗi + XP)",
    !!q(w, "#homeStatusStrip") && txt(w, "#homeStatusStrip").includes("Chuỗi") && txt(w, "#homeStatusStrip").includes("XP"));
  check(label + " VÀO NHANH THEO LOẠI không còn trên trang chủ",
    !q(w, "#app #typeEntryRow") && !q(w, ".bento-type"));
  check(label + " có lời chào", (q(w, "#homeGreet") || { textContent: "" }).textContent.includes("Rồng Lửa")); /* v170 L1: "2812" -> "Rồng Lửa" */
}

/* ---- A. sw.js ---- */
check("A1 sw.js CACHE_VERSION đã lên ielts-cache-v333 (SUA 29/11 v268: bump cache v267 -> v268); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);

/* ---- B. EN returning (khách, 19 mục đến hạn như ảnh Bùi) — khung v84 giữ nguyên ---- */
{
  const w = loadWindow();
  w.eval(`state.entrySkipped = true;
var h = {}; for (var i = 0; i < 19; i++) h["hard" + i] = { step: "s" + i, kind: "quiz", q: "Q" + i + "?", options: ["A", "B"], a: 0, why: "vi A", due: "2026-11-01", fails: 1, done: false };
state.hard = h; saveState(); go('home');`);
  frameOK(w, "B EN returning");
  check("B1 EN hero Ôn 20 câu trong phiên trộn",
    (q(w, "#nextCard h2") || { textContent: "" }).textContent.includes("Ôn 20 câu trong phiên trộn"));
  check("B2 (v267; SUA v304 S1: #specToday + Gợi ý + nút luyện nhanh trên home đã bỏ) EN nội dung còn đủ sau gọn trang chủ: hero + dòng tiến độ + Nhiệm vụ giao tiếp ở Ôn tập + Trò chơi/Bản đồ/Đăng nhập qua thanh bên/Hồ sơ",
    !!q(w, "#nextCard") && !q(w, "#nextCard #specToday") && !q(w, "#specToday") &&
    !q(w, "[data-home-vocabset]") && !q(w, "[data-home-quick]") && !q(w, "#homeSuggestMore") &&
    !q(w, "#homeMore") && !q(w, "#msHomeCard") && !q(w, "#loginLink") &&
    (() => { w.eval("go('review')"); const ok = (txt(w, "#app") || "").includes("Nhiệm vụ thực chiến"); w.eval("go('home')"); return ok; })() &&
    (() => { const g = q(w, '#appSidebarNav [data-tab="games"]'); if (!g) return false; g.click(); if (w.eval("curTab") !== "games") return false; w.eval("go('home')"); const r = q(w, '#appSidebarNav [data-tab="roadmap"]'); if (!r) return false; r.click(); if (w.eval("curTab") !== "roadmap") return false; w.eval("go('home')"); return true; })() &&
    (() => { w.eval("go('mine')"); const l = q(w, "#mineLoginLink"); if (!l) return false; l.click(); const ok = w.eval("curTab") === "mineSettings" && !!q(w, "#accCard"); w.eval("go('home')"); return ok; })()); /* SUA 22/12 v313 GD3 muc 2: #mineGrpAccount da bo — bam Dang nhap sang man Cai dat co #accCard. */
  w.eval("go('roadmap')");
  var gB2 = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && gB2++ < 20) { var sB2 = w.document.querySelector("#app [data-lazy-body]").closest("section"); var bB2 = sB2 && sB2.querySelector("[data-chapter]"); if (!bB2) break; bB2.click(); }
  var detB2 = w.document.querySelector('[data-ch-steps="Band 0"]');
  var secB2 = detB2 ? detB2.closest("section") : null;
  var mainB2 = secB2 ? secB2.querySelectorAll(".path-v")[0] : null;
  check("B2b (v267; SUA v304 S1: 51 nấc Band 0 nạp lười — mở details trước khi đếm) đường đi còn đủ ở Bản đồ: chương 1 có 7 nấc mở đầu + 51 nấc Band 0 (50 Viết + 1 Từ vựng) + banner 0/58 bước (SUA 19/12 v308: Band 0 11->51, chuong 1 18->58; SUA 29/11 v267 WB T5: bỏ bước Phát âm khỏi Band 0, 12 -> 11)",
    (function () {
      if (!secB2 || !detB2) return false;
      if ((mainB2 ? mainB2.querySelectorAll(".step-row").length : 0) !== 7) return false;
      if ((txt(w, "#app") || "").indexOf("0/58 bước") < 0) return false;
      if (detB2.tagName !== "DETAILS" || detB2.open !== false) return false;
      detB2.open = true; detB2.dispatchEvent(new w.Event("toggle"));
      return detB2.querySelectorAll(".step-row").length === 51;
    })());
  w.eval("go('home')");
  const nb = q(w, "#nextBtn");
  if (nb) nb.click();
  check("B3 bấm Học tiếp (Ôn 19 mục) vẫn vào đúng tab Ôn tập",
    (q(w, "#app h2") || { textContent: "" }).textContent.includes("Ôn tập"));
}

/* ---- B2x. SUA v304 FIX-B2X-DAILY (quyet Linh 08:47 17/12): "Câu biểu đạt mỗi ngày"
   chi hien o man ket qua bai hoc DAU TIEN trong ngay, 1 lan/ngay; bai thu hai
   cung ngay khong hien; sang ngay moi hien lai. Co ngay: state.u8.lastDailyShown
   (+ lastDailyKey de render lai cung man sau khi bam Luu van thay the).
   Kiem: mo bai Noi EN idx 0, nhay qi toi man ket qua -> the hien dung 1 lan sau
   .summarybox; bam Luu -> ghi state + the van hien; mo bai Doc EN idx 0 cung ngay
   -> the an; doi ngay da ghi ve hom qua, mo bai Noi idx 1 -> the hien lai.
   Lich su: BUG THAT v267 A2 — mat han sau khi A2 bo u8DailyHTML() khoi trang chu;
   FIX-S1s dua ve cuoi man ket qua bai; FIX-B2X-DAILY gioi han 1 lan/ngay (xem
   scratch-v304/REPORT_B2X_DAILY_V304.md). */
{
  const w = loadWindow();
  w.eval("state.entrySkipped = true; saveState(); go('home')");
  const ph = w.eval("u8DayPhrase()");
  w.eval("state.trackChosen=true;state.authSkipped=true;state.entryPlaced={band:'Band 4,0'};state.entrySkipped=true;state.zhEntrySkipped=true;state.tcEntryPlaced=true;state.tcEntrySkipped=true;state.tpEntryPlaced=true;state.tpEntrySkipped=true;state.t5EntryPlaced=true;state.t5EntrySkipped=true;if(typeof landingBypass!=='undefined')landingBypass=true;");
  const toResult = (type, idx) => {
    w.eval("(function(){try{openLesson({type:'" + type + "',idx:" + idx + ",theoryDone:true,quiz:true,qi:0,streak:0,wrongs:0,revealed:false,hint:'',answered:false});return 1;}catch(e){return 'ERR '+e.message}})()");
    w.eval("(function(){try{curLesson.qi=9999;render();return 1;}catch(e){return 'ERR '+e.message}})()");
  };
  const cardN = () => qa(w, "#app #u8DailyPhrase").length;
  const primN = () => qa(w, "#app .btn-primary, #bottombar .btn-primary").filter((b) => b.style.display !== "none").length;
  /* Bai dau tien trong ngay: the hien dung 1 lan, sau .summarybox, co ngay = hom nay */
  toResult("skillSpeak", 0);
  const card1 = cardN();
  const sum = q(w, "#app .summarybox"), card = q(w, "#app #u8DailyPhrase");
  const afterSum = !!(sum && card && (sum.compareDocumentPosition(card) & 4) !== 0);
  const flagToday = w.eval("state.u8 && state.u8.lastDailyShown") === w.eval("todayStr()");
  /* Bam Luu: ghi state + the van hien sau render lai cung man */
  const saveBtn = card ? card.querySelector("[data-u8savephrase]") : null;
  let savedOk = false, cardStays = false, savedLabel = false;
  if (saveBtn) {
    saveBtn.click();
    savedOk = w.eval("!!(state.u8 && state.u8.savedPhrases && state.u8.savedPhrases['phrase:" + ph.en.replace(/'/g, "\\'") + "'])");
    cardStays = cardN() === 1;
    const sb2 = q(w, "#app #u8DailyPhrase [data-u8savephrase]");
    savedLabel = !!sb2 && sb2.disabled === true && (sb2.textContent || "").includes("Đã lưu");
  }
  const prim1 = primN();
  /* Bai thu hai cung ngay: the an, van 1 nut chinh */
  toResult("skillRead", 0);
  const card2 = cardN();
  const prim2 = primN();
  /* Sang ngay moi (doi ngay da ghi ve hom qua): the hien lai */
  w.eval("(function(){normU8(); state.u8.lastDailyShown = addDaysStr(todayStr(), -1); state.u8.lastDailyKey = ''; saveState(); return 1;})()");
  toResult("skillSpeak", 1);
  const card3 = cardN();
  const prim3 = primN();
  let foundTab = "";
  ["home", "practice", "roadmap", "review"].forEach(function (t) { w.eval("curLesson=null; go('" + t + "')"); if ((txt(w, "#app") || "").includes(ph.en)) foundTab = t; });
  check("B2x (SUA v304 FIX-B2X-DAILY) Câu biểu đạt mỗi ngày 1 lần/ngày: bài đầu '" + ph.en + "' hiện đúng 1 lần sau .summarybox, bấm Lưu ghi state + thẻ vẫn hiện, bài thứ hai cùng ngày ẩn, sang ngày mới hiện lại, không trùng ở tab nào",
    card1 === 1 && afterSum && flagToday && savedOk && cardStays && savedLabel && prim1 === 1 && card2 === 0 && prim2 === 1 && card3 === 1 && prim3 === 1 && foundTab === "",
    "bai1=" + card1 + " sauSummary=" + afterSum + " coNgay=" + flagToday + " luu=" + savedOk + " theVanHien=" + cardStays + " daLuu=" + savedLabel + " nutChinh1=" + prim1 + " bai2=" + card2 + " nutChinh2=" + prim2 + " ngayMoi=" + card3 + " nutChinh3=" + prim3 + " tabTrung=" + (foundTab || "khong"));
}

/* ---- B2x-2. SUA v310 B2X-1: bấm "Làm lại" rồi học lại xong CÙNG bài CÙNG ngày -> thẻ KHÔNG hiện lại.
   (Guard mới trong u8DailyHTML(): thẻ chỉ hiện ở lần gọi đầu tiên trong phiên trang, hoặc khi
   thẻ đang nằm trong DOM lúc vẽ lại CÙNG màn kết quả (vd sau bấm Lưu); "Làm lại" thay màn kết quả
   bằng màn làm bài nên thẻ không còn trong DOM -> lần xong thứ hai cùng ngày trả "".
   Xem fixspec_logic.md §B2X + index.html u8DailyHTML().) */
{
  const w = loadWindow();
  w.eval("state.entrySkipped = true; saveState(); go('home')");
  const ph = w.eval("u8DayPhrase()");
  w.eval("state.trackChosen=true;state.authSkipped=true;state.entryPlaced={band:'Band 4,0'};state.entrySkipped=true;state.zhEntrySkipped=true;state.tcEntryPlaced=true;state.tcEntrySkipped=true;state.tpEntryPlaced=true;state.tpEntrySkipped=true;state.t5EntryPlaced=true;state.t5EntrySkipped=true;if(typeof landingBypass!=='undefined')landingBypass=true;");
  const toResult = (type, idx) => {
    w.eval("(function(){try{openLesson({type:'" + type + "',idx:" + idx + ",theoryDone:true,quiz:true,qi:0,streak:0,wrongs:0,revealed:false,hint:'',answered:false});return 1;}catch(e){return 'ERR '+e.message}})()");
    w.eval("(function(){try{curLesson.qi=9999;render();return 1;}catch(e){return 'ERR '+e.message}})()");
  };
  const cardN = () => qa(w, "#app #u8DailyPhrase").length;
  /* Bài đầu tiên trong ngày: thẻ hiện đúng 1 lần */
  toResult("skillSpeak", 0);
  const card1 = cardN();
  const dayKey1 = w.eval("state.u8 && state.u8.lastDailyShown") + "/" + w.eval("state.u8 && state.u8.lastDailyKey");
  /* Bấm "Làm lại" ở màn kết quả -> học lại xong cùng bài cùng ngày: thẻ KHÔNG hiện lại */
  const redo = q(w, "#btnRedo");
  let redoClicked = false, card2 = -1;
  if (redo) { redo.click(); redoClicked = true; toResult("skillSpeak", 0); card2 = cardN(); }
  const dayKey2 = w.eval("state.u8 && state.u8.lastDailyShown") + "/" + w.eval("state.u8 && state.u8.lastDailyKey");
  check("B2x-2 (SUA v310 B2X-1) Làm lại rồi học lại xong cùng bài cùng ngày: thẻ KHÔNG hiện lại, ngày/khóa vẫn nguyên",
    card1 === 1 && redoClicked && card2 === 0 && dayKey1 === dayKey2 && dayKey2.split("/")[0] === w.eval("todayStr()"),
    "bai1=" + card1 + " redo=" + redoClicked + " bai1-lan2=" + card2 + " ngayKhoa1=" + dayKey1 + " ngayKhoa2=" + dayKey2);
}

/* ---- C. EN fresh — chào mừng + FAQ trong details đóng ---- */
{
  const w = loadWindow();
  w.eval("go('home')");
  frameOK(w, "C EN fresh");
  check("C1 (v267; SUA v304 S1: fresh thấy onboarding 1 màn trước, bấm Để sau mới tới thẻ chào) EN fresh: onboarding 1 màn + thẻ chào mừng sau khi bỏ qua + Why/FAQ ở Trợ giúp + kiểm tra đầu vào ở Lộ trình (nút #mapEntryBtn)",
    (function () {
      if (!q(w, "#onbOneCard")) return false;
      if (!q(w, "#onbOneSkip")) return false;
      q(w, "#onbOneSkip").click();
      if (!q(w, "#entryWelcome")) return false;
      if (q(w, "#entryWelcome #specToday")) return false; /* S1: thẻ chào không còn Kế hoạch ngày */
      if (q(w, "#homeWelcomeMore") || q(w, "#u7WhyCard") || q(w, "#u7Faq")) return false;
      var b = qa(w, "#entryWelcome button").find(function (x) { return x.textContent.includes("Thế giới cấp độ"); });
      if (!b) return false;
      b.click();
      if (w.eval("curTab") !== "roadmap" || !q(w, "#mapEntryBtn")) return false; /* S1: go("mypath") redirect sang roadmap */
      q(w, "#mapEntryBtn").click();
      if (w.eval("curLesson && curLesson.type") !== "entryPlace") return false;
      w.eval("curLesson=null; go('home')");
      w.eval("go('guide')");
      /* SUA v304 S3: FAQ gop vao #guideHow (khong con #guideWhy rieng). */
      var ok = !!q(w, "#guideHow") && (txt(w, "#app") || "").includes("Câu hỏi thường gặp") && (txt(w, "#app") || "").includes("Vì sao học kiểu này nhớ lâu");
      w.eval("go('home')");
      return ok;
    })());
}

/* ---- D. ZH fresh — entry test ở hero, nội dung ZH còn đủ ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'zh'; state.trackChosen = true; state.zhEntrySkipped = false; state.zhEntryPlaced = false; state.zhDone = {}; state.zhPos = {}; state.zhPhDone = {}; saveState(); go('home')");
  frameOK(w, "D ZH fresh");
  check("D1 (v182; SUA v304 S1: fresh ZH thấy onboarding 1 màn trước) ZH fresh: onboarding 1 màn, bấm Để sau → hero chào mừng có nút Kiểm tra đầu vào HSK + xem chặng qua tab Bản đồ",
    (function () {
      if (!q(w, "#onbOneCard")) return false;
      if (!q(w, "#onbOneSkip")) return false;
      q(w, "#onbOneSkip").click();
      return !!q(w, "#zhEntryWelcome #zhEntryStartBtn") && !!q(w, '#appSidebarNav [data-tab="roadmap"]');
    })());
  w.eval("go('roadmap')");
  check("SUA 29/12 v327: chang 1 149->152 do +3 muc ngu phap chang 1; SUA 25/12 GĐ2 B-S3-03: chang 1 148->149 (+1 buoc Viet chu zhStroke; ban do hien tong seq = 149, khac cong 80% = 148 vi cong tru kiem tra cuoi chang); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); D2 (v182) ZH đường đi ở Bản đồ: Chặng 1, 0/149 bước học (SUA 19/12 v308 A1d: 0/136->0/148 do +2 bai chu Han zhRad; SUA 05/12 v283: 0/135->0/136 do +1 bai Doc V13 chang 1; SUA 01/12 v270: 132->135 do +3 buoc chang 1 — zhStageSeq(1)=135, do that bang jsdom; SUA 29/11 v268 L11+L16: 129->132 do +3 bai van hoa Tra chang 1; SUA 29/11 v266: 127->129, +1 tiankong W1 +1 kiem tra cuoi chang W3; (SUA 15/11 v192: 76->82 do +6 muc ngu phap chang 1; SUA 15/11 v194: 82->87 do +5 muc ngu phap chang 1; SUA v218: 87->112 do +25 muc ngu phap chang 1; SUA 18/11 v219: 112->126 do +14 bo tu vung HSK1 chang 1); SUA 21/11 v227: 126->127 do +1 bo da am HSK1",
    (txt(w, "#app") || "").includes("Chặng 1") && (txt(w, "#app") || "").includes("0/152")); /* SUA 25/12 GĐ2 B-S3-03: 0/148->0/149 (zhStageSeq(1)=149); SUA 01/12 v270: 132->135 do +3 buoc chang 1 (zhStageSeq(1)=135 do that); SUA 29/11 v268 L11+L16: 129->132 do +3 bai van hoa Tra chang 1; SUA 21/11 v227: 126->127 do +1 bo da am HSK1 */
  w.eval("go('home')");
  check("D3 (v267; SUA v304 S1: Gợi ý đã bỏ khỏi home — HSKK + Hệ E đầy đủ ở Bản đồ) ZH: HSKK + Hệ E ở Thế giới cấp độ + Nhiệm vụ giao tiếp ở Ôn tập (sóng A A2: msHomeCard bỏ khỏi trang chủ)",
    !q(w, "#homeSuggestMore") && !q(w, "#msHomeCard") &&
    (() => { w.eval("go('roadmap')"); const ok = !!q(w, "#zhHskkCard") && !!q(w, "#zhSystemE"); w.eval("go('home')"); return ok; })() &&
    (() => { w.eval("go('review')"); const ok = (txt(w, "#app") || "").includes("Nhiệm vụ thực chiến"); w.eval("go('home')"); return ok; })());
  check("D4 (v267) ZH xem thêm: bản đồ qua thanh bên + đăng nhập qua Hồ sơ; đóng băng chuỗi đã về Của tôi (đúng 1 lần) (sóng A A8 bỏ homeMore; sóng D S-08 mineLoginLink)",
    !q(w, "#homeMore") && !q(w, "#homeMore #zhHomeFullMapBtn") && !q(w, "#homeMore #zhLoginLink") &&
    (() => { const r = q(w, '#appSidebarNav [data-tab="roadmap"]'); if (!r) return false; r.click(); const ok = w.eval("curTab") === "roadmap"; w.eval("go('home')"); return ok; })() &&
    (() => { w.eval("go('mine')"); const t = (q(w, "#app") || { textContent: "" }).textContent; const n = (t.match(/còn \d+ lượt/g) || []).length; const ok = !!q(w, "#freezeCard") && n === 1; const l = q(w, "#mineLoginLink"); if (!l) return false; l.click(); const okLogin = w.eval("curTab") === "mineSettings" && !!q(w, "#accCard"); w.eval("state.track='zh'; go('home')"); return ok && okLogin; })()); /* SUA 22/12 v313 GD3 muc 2: #mineGrpAccount da bo — bam Dang nhap sang man Cai dat co #accCard. */
  check("D5 ZH không còn tile đóng băng/tài khoản riêng (đã vào Xem thêm)",
    !q(w, "#zhHomeFreeze") && !q(w, "#zhHomeAccount"));
}

/* ---- E. ZH returning — hero Học tiếp, Việc hôm nay có ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'zh'; state.trackChosen = true; state.zhEntrySkipped = true; saveState(); go('home')");
  frameOK(w, "E ZH returning");
  check("E1 (v182; SUA v304 S1: nút chính ghi tên bài) ZH returning: hero Học tiếp: <tên bài>, xem chặng qua tab Bản đồ",
    !!q(w, "#zhNextCard #zhNextBtn") && (q(w, "#zhNextBtn") || { textContent: "" }).textContent.trim().indexOf("Học tiếp: ") === 0 && !!q(w, '#appSidebarNav [data-tab="roadmap"]'));
  check("E2 (v267; SUA v304 S1: Gợi ý + Kế hoạch ngày đã bỏ khỏi home) ZH returning: Việc hôm nay trống thì KHÔNG hiện ô trống, hero còn đủ — HSKK + Hệ E ở Bản đồ, làm lại kiểm tra ở Hồ sơ",
    !q(w, "#homeTodayMore") && !q(w, "#homePathMore") && !!q(w, "#zhNextCard") &&
    !q(w, "#homeSuggestMore") && !q(w, "#specTodayZh") &&
    !q(w, "#msHomeCard") && !q(w, "#homeMore") &&
    (() => { w.eval("go('roadmap')"); const ok = !!q(w, "#zhHskkCard") && !!q(w, "#zhSystemE"); w.eval("go('home')"); return ok; })() &&
    (() => { w.eval("go('mine')"); const b = q(w, "#mineEntryRedoBtn"); if (!b) return false; b.click(); const ok = w.eval("curLesson && curLesson.type") === "zhEntryFour"; w.eval("curLesson=null; state.track='zh'; go('home')"); return ok; })(),
    "Kế hoạch ngày (specTodayZh) đã bỏ khỏi home ở S1 — chỉ còn dòng tiến độ 1 dòng; làm lại kiểm tra ở Hồ sơ → Tiến trình (#mineEntryRedoBtn)");
  const wE2 = loadWindow();
  wE2.eval("state.track = 'zh'; state.trackChosen = true; state.zhEntrySkipped = true; state.zhPos = { starter: 5 }; saveState(); go('home')");
  check("E2b (v182; SUA v304 S1: specTodayZh đã bỏ khỏi home) ZH returning có bộ từ dở dang: hero còn nút Học tiếp: <tên bài> + dòng tiến độ, không còn Kế hoạch ngày",
    !!q(wE2, "#zhNextCard") && !q(wE2, "#specTodayZh") &&
    (txt(wE2, "#zhNextBtn") || "").trim().indexOf("Học tiếp: ") === 0 &&
    (txt(wE2, "#zhNextCard") || "").includes("đã xong"));
  const nb = q(w, "#zhNextBtn");
  if (nb) { try { nb.click(); } catch (e) {} }
  check("E3 bấm Học tiếp ZH không crash, rời khỏi trang chủ",
    !q(w, "#zhNextCard"), "vẫn ở trang chủ sau khi bấm");
}

/* ---- F. TC returning — khung chung, nội dung TC còn đủ ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'tc'; state.trackChosen = true; saveState(); go('home')");
  frameOK(w, "F TC");
  check("F1 (v125d; SUA v304 S1: fresh TC thấy onboarding 1 màn trước) TC hero khi mới: bấm Để sau → thẻ chào kiểm tra đầu vào như EN/ZH",
    (function () {
      if (!q(w, "#onbOneCard")) return false;
      if (!q(w, "#onbOneSkip")) return false;
      q(w, "#onbOneSkip").click();
      return !!q(w, "#tcEntryWelcome #tcEntryStartBtn") &&
        (q(w, "#tcEntryStartBtn") || { textContent: "" }).textContent.includes("Kiểm tra đầu vào 4 kỹ năng") &&
        qa(w, "#tcEntryWelcome .btn-primary").length === 1;
    })());
  w.eval("go('roadmap')");
  check("F2 (v182) TC đường đi ở Bản đồ: lộ trình 4 chặng còn đủ",
    ["Chặng 450", "Chặng 600", "Chặng 750", "Chặng 900"].every(function (c) { return (txt(w, "#app") || "").includes(c); }));
  w.eval("go('home')");
  check("F3 (v267; SUA 14/12 v300 vong 2 funcsep F4 + U3; SUA v304 S1: Gợi ý đã bỏ khỏi home — Luyện Nói TOEIC đầy đủ ở Bản đồ) TC: luyện nói ở Thế giới cấp độ + Nhiệm vụ giao tiếp ở Ôn tập + nút kiểm tra đầu vào ở Bản đồ (đoạn giải thích 'TOEIC Nghe–Đọc là gì?' đã khỏi home — ứng viên chuyển sang Trợ giúp, Bước 3)",
    !q(w, "#homeSuggestMore") && !q(w, "#msHomeCard") &&
    (() => { w.eval("go('roadmap')"); const ok = !!q(w, "#tcSpeakCard") && !!q(w, "#tcRoadmapEntryBtn"); w.eval("go('home')"); return ok; })() &&
    (() => { w.eval("go('review')"); const ok = (txt(w, "#app") || "").includes("Nhiệm vụ thực chiến"); w.eval("go('home')"); return ok; })());
  check("F4 (v267) TC xem thêm: nút bản đồ TOEIC đã về thanh bên Thế giới cấp độ (sóng A A8 bỏ homeMore)",
    !q(w, "#homeMore") && !q(w, "#homeMore #tcHomeMapBtn") &&
    (() => { const r = q(w, '#appSidebarNav [data-tab="roadmap"]'); if (!r) return false; r.click(); const ok = w.eval("curTab") === "roadmap"; w.eval("go('home')"); return ok; })());
  check("F5 (v125d; SUA v304 S1) TC có bài kiểm tra đầu vào ở hero khi mới (sau khi bỏ qua onboarding)",
    !!q(w, "#tcEntryWelcome") && (txt(w, "#tcEntryWelcome") || "").includes("Kiểm tra đầu vào 4 kỹ năng"));
  w.eval("state.tcEntrySkipped = true; saveState(); go('home')");
  check("F1b (v182; SUA v304 S1: nút chính ghi tên bài) TC đã bỏ qua kiểm tra: hero Học tiếp: <tên bài> đúng dạng EN",
    !!q(w, "#tcNextCard #tcNextBtn") &&
    (q(w, "#tcNextBtn") || { textContent: "" }).textContent.trim().indexOf("Học tiếp: ") === 0);
  const nb = q(w, "#tcNextBtn");
  if (nb) { try { nb.click(); } catch (e) {} }
  check("F6 bấm Học tiếp TC không crash, rời khỏi trang chủ",
    !q(w, "#tcNextCard"), "vẫn ở trang chủ sau khi bấm");
}

/* ---- G. TP returning — khung chung, nội dung TP còn đủ ---- */
{
  const w = loadWindow();
  w.eval("state.track = 'tp'; state.trackChosen = true; saveState(); go('home')");
  frameOK(w, "G TP");
  check("G1 (v125d; SUA v304 S1: fresh TP thấy onboarding 1 màn trước) TP hero khi mới: bấm Để sau → thẻ chào kiểm tra đầu vào như EN/ZH",
    (function () {
      if (!q(w, "#onbOneCard")) return false;
      if (!q(w, "#onbOneSkip")) return false;
      q(w, "#onbOneSkip").click();
      return !!q(w, "#tpEntryWelcome #tpEntryStartBtn") &&
        (q(w, "#tpEntryStartBtn") || { textContent: "" }).textContent.includes("Kiểm tra đầu vào 4 kỹ năng") &&
        qa(w, "#tpEntryWelcome .btn-primary").length === 1;
    })());
  w.eval("go('roadmap')");
  check("G2 (v182) TP đường đi ở Bản đồ: lộ trình có TOPIK I + TOPIK II",
    (txt(w, "#app") || "").includes("TOPIK I") &&
    (txt(w, "#app") || "").includes("TOPIK II"));
  w.eval("go('home')");
  check("G3 (v267; SUA 14/12 v300 vong 2 funcsep F4 + U3; SUA v304 S1: Gợi ý đã bỏ khỏi home — Luyện Nói TOPIK đầy đủ ở Bản đồ) TP: luyện nói ở Thế giới cấp độ + Nhiệm vụ giao tiếp ở Ôn tập + nút kiểm tra đầu vào ở Bản đồ (đoạn giải thích 'TOPIK là gì?' đã khỏi home — ứng viên chuyển sang Trợ giúp, Bước 3)",
    !q(w, "#homeSuggestMore") && !q(w, "#msHomeCard") &&
    (() => { w.eval("go('roadmap')"); const ok = !!q(w, "#tpSpeakCard") && !!q(w, "#tpRoadmapEntryBtn"); w.eval("go('home')"); return ok; })() &&
    (() => { w.eval("go('review')"); const ok = (txt(w, "#app") || "").includes("Nhiệm vụ thực chiến"); w.eval("go('home')"); return ok; })());
  check("G4 (v267) TP xem thêm: nút bản đồ TOPIK đã về thanh bên Thế giới cấp độ (sóng A A8 bỏ homeMore)",
    !q(w, "#homeMore") && !q(w, "#homeMore #tpHomeMapBtn") &&
    (() => { const r = q(w, '#appSidebarNav [data-tab="roadmap"]'); if (!r) return false; r.click(); const ok = w.eval("curTab") === "roadmap"; w.eval("go('home')"); return ok; })());
  check("G5 (v125d; SUA v304 S1) TP có bài kiểm tra đầu vào ở hero khi mới (sau khi bỏ qua onboarding)",
    !!q(w, "#tpEntryWelcome") && (txt(w, "#tpEntryWelcome") || "").includes("Kiểm tra đầu vào 4 kỹ năng"));
  w.eval("state.tpEntrySkipped = true; saveState(); go('home')");
  check("G1b (v182; SUA v304 S1: nút chính ghi tên bài) TP đã bỏ qua kiểm tra: hero Học tiếp: <tên bài> đúng dạng EN",
    !!q(w, "#tpNextCard #tpNextBtn") &&
    (q(w, "#tpNextBtn") || { textContent: "" }).textContent.trim().indexOf("Học tiếp: ") === 0);
  const nb = q(w, "#tpNextBtn");
  if (nb) { try { nb.click(); } catch (e) {} }
  check("G6 bấm Học tiếp TP không crash, rời khỏi trang chủ",
    !q(w, "#tpNextCard"), "vẫn ở trang chủ sau khi bấm");
}

/* ---- H. Luyện tập vẫn có Vào nhanh theo loại (đã dời khỏi trang chủ) ---- */
{
  const w = loadWindow();
  w.eval("go('practice')");
  check("H1 Luyện tập EN vẫn có Vào nhanh theo loại đủ 7 nút; SUA 30/12 v328 B1: 7->8 nut (+nut Dich; ZH co bai Dich that, EN nut tat theo luat nut thieu, TC/TP van 7 do an nut thieu; SUA 30/12 v328 FIX2-UI: TP an nut Dich thieu; SUA 30/12 v328 FIX2-UI bo sung: EN 8->7 do an nut Dich thieu theo luat DOT SOI-D9b nhu TC/TP, chi ZH co bai Dich that)",
    !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7);
  w.eval("state.track = 'zh'; state.trackChosen = true; saveState(); go('practice')");
  check("H2 Luyện tập ZH vẫn có Vào nhanh theo loại",
    !!q(w, "#app #typeEntryRow") && qa(w, "#app #typeEntryRow button").length >= 5);
}

console.log("\nTONG HOME UNIFIED v92: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);