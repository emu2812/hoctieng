/* Probe giao diện v75: chống trùng lặp — 1 ô tìm kiếm, sidebar 8 mục đúng
   active, Học gọn (không trùng Trang chủ), bước bỏ qua hiện 1 lần trên
   đường đi, 1 thanh tiến trình có nhãn, không còn "bấm để mở", rương ngoài
   khối đóng, chân trang không còn link điều hướng.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_interface_v75.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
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
function ev(w, expr) { return w.eval(expr); }
function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG V75: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

/* SUA v304 S1: man chao moi — khong con #landGuest/#landEn/#onbSkip o luong chinh; bo qua onboarding bang state (trackChosen + onboardingDone) de toi dung man nhu truoc (giu nguyen y do v183). */
w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; saveState();");
check("sw.js CACHE_VERSION đã lên v86 (SUA 05/11 lat cat Rong Lua v77; SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);

/* ---- 1. Một ô tìm kiếm duy nhất mỗi màn, ô thanh trên còn sống ---- */
ev(w, "go('home')");
check("mỗi màn chỉ có đúng 1 ô tìm kiếm trong DOM: còn #tbSearchInp (đúng 1), mất #sbSearchInp và #homeSearchInp (v312: ô vẫn nằm trong DOM, chỉ thu gọn trên điện thoại — KHÔNG nới thành 0 hoặc 1)",
  !!q(w, "#tbSearchInp") && qa(w, "#tbSearchInp").length === 1 && !q(w, "#sbSearchInp") && !q(w, "#homeSearchInp"));
/* v312 GĐ2-1: điện thoại ô mặc định thu gọn, mở bằng icon 🔍 — đặt innerWidth 360 + syncTopbar rồi kiểm dấu hiệu JS-đọc-được (jsdom không đánh giá @media). */
try { Object.defineProperty(w, "innerWidth", { value: 360, configurable: true }); } catch (e) {}
ev(w, "syncTopbar()");
check("v312 điện thoại: topbarMode()='phone', body.tb-phone, ô tìm kiếm thu gọn mặc định",
  ev(w, "topbarMode()") === "phone" && w.document.body.classList.contains("tb-phone") && !!q(w, "#tbSearchInp") && q(w, "#tbSearchInp").classList.contains("tb-search-collapsed") && !ev(w, "topbarSearchOpen()"));
{
  const sb = q(w, "#tbSearchBtn");
  check("v312 điện thoại: có icon 🔍 #tbSearchBtn + nút Ôn từ #tbFlashBtn", !!sb && !!q(w, "#tbFlashBtn"));
  if (sb) sb.click();
  const inp = q(w, "#tbSearchInp");
  check("v312 bấm 🔍 mở ô nhập thả xuống + focus", !!inp && ev(w, "topbarSearchOpen()") && inp.classList.contains("tb-search-open") && !inp.classList.contains("tb-search-collapsed") && w.document.activeElement === inp);
  inp.value = "nghe";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  const res = qa(w, "#homeSearchResults [data-searchres]");
  check("gõ ở ô thanh trên vẫn tìm ra bài thật", res.length >= 1, "n=" + res.length);
  inp.value = "zzzqqqkhôngcó";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  check("tìm không khớp vẫn báo rõ không có kết quả", (q(w, "#homeSearchResults") || {}).textContent.indexOf("Không tìm thấy") >= 0);
  if (sb) sb.click();
  check("v312 bấm lại 🔍 đóng ô + xóa nội dung + xóa kết quả", !ev(w, "topbarSearchOpen()") && q(w, "#tbSearchInp").value === "" && (q(w, "#homeSearchResults") || {}).textContent.trim() === "");
  ev(w, "go('home')");
}
try { Object.defineProperty(w, "innerWidth", { value: 1024, configurable: true }); } catch (e) {}
ev(w, "syncTopbar()");
check("v312 máy tính: topbarMode()='desktop', body.tb-desktop, ô tìm kiếm hiện sẵn (không thu gọn)",
  ev(w, "topbarMode()") === "desktop" && w.document.body.classList.contains("tb-desktop") && !!q(w, "#tbSearchInp") && !q(w, "#tbSearchInp").classList.contains("tb-search-collapsed"));

/* ---- 2. Sidebar 9 mục, active khớp trang (v113: them tab Huong dan) ---- */
{
  const btns = qa(w, ".home-sidebar .home-navbtn").map(function (b) { return (b.textContent || "").trim(); });
  check("sidebar đúng 8 mục (SUA v304 S1: gộp tab Lộ trình cá nhân vào Thế giới cấp độ)", btns.length === 8, "n=" + btns.length + " :: " + btns.join(" | "));
  const want = ["Bắt đầu", "Thế giới cấp độ", "Luyện tập", "Ôn tập", "Luyện nói với AI", "Trò chơi", "Hồ sơ của tôi", "Trợ giúp"];
  check("sidebar đủ 8 nhãn (Học thay Trang chủ, thêm 4 mục, Luyện tập gộp 1, v113 them Hướng dẫn; SUA v304 S1: bỏ Lộ trình cá nhân)",
    want.every(function (t) { return btns.some(function (b) { return b.indexOf(t) >= 0; }); }), btns.join(" | "));
  check("sidebar không còn mục con Luyện nghe/Shadowing/Từ vựng/Luyện nói/Luyện thi/Truyện riêng",
    !btns.some(function (b) { return b.indexOf("Luyện nói với AI") < 0 && /Luyện nghe|Shadowing|Từ vựng|Luyện nói|Luyện thi|Truyện/.test(b); }));
}
function activeIs(w, label) {
  const on = q(w, ".home-sidebar .home-navbtn.on");
  return !!on && (on.textContent || "").indexOf(label) >= 0;
}
ev(w, "go('home')"); check("active ở Bắt đầu = Bắt đầu", activeIs(w, "Bắt đầu"));
ev(w, "go('practice')"); check("active ở Luyện tập = Luyện tập", activeIs(w, "Luyện tập"));
ev(w, "go('mine')"); check("active ở Hồ sơ của tôi = Hồ sơ của tôi (trước đây không bao giờ tô đậm)", activeIs(w, "Hồ sơ của tôi"));
ev(w, "go('roadmap')"); check("active ở Thế giới cấp độ = Thế giới cấp độ (SUA 05/11 v76: doi nhan Chu de -> Ban do; v196: Ban do -> The gioi cap do)", activeIs(w, "Thế giới cấp độ"));
ev(w, "go('review')"); check("active ở Ôn tập = Ôn tập", activeIs(w, "Ôn tập"));
ev(w, "go('native')"); check("active ở Luyện nói với AI = Luyện nói với AI", activeIs(w, "Luyện nói với AI"));
ev(w, "go('mypath')"); check("active ở Lộ trình cá nhân = Thế giới cấp độ (SUA v304 S1: go('mypath') redirect sang roadmap)", activeIs(w, "Thế giới cấp độ"));
ev(w, "go('games')"); check("active ở Trò chơi = Trò chơi", activeIs(w, "Trò chơi"));
ev(w, "go('guide')"); check("active ở Trợ giúp = Trợ giúp (v113: tab moi)", activeIs(w, "Trợ giúp"));

/* ---- 3. Trang Học gọn: không còn khối trùng ---- */
ev(w, "go('home')");
check("v84 Học KHÔNG còn hàng lối vào theo loại bài (đã về Luyện tập — chỉ một nơi, không trùng)",
  !q(w, ".bento-type") && !q(w, "#typeEntryRow"));
/* SUA 29/11 v267 song A A8: bo khoi Xem them (homeMore) khoi trang chu —
   4 nut cu (#homeMore/#homeGamesGo/#mapGo/#loginLink) khong con; 4 loi vao
   con du o cho thay the, bam thu tung duong bang duong nguoi dung:
   Tro choi qua thanh ben, Ban do qua The gioi cap do, kiem tra dau vao qua
   #myPathEntryBtn o Lo trinh ca nhan, dang nhap qua #mineLoginLink o Ho so. */
check("v267 A8: trang chu KHONG con khoi Xem them (homeMore) + 4 nut cu",
  !q(w, "#homeMore") && !q(w, "#homeGamesGo") && !q(w, "#mapGo") && !q(w, "#loginLink"));
{
  const navGames = qa(w, ".home-sidebar .home-navbtn").find(function (b) { return (b.textContent || "").indexOf("Trò chơi") >= 0; });
  check("v267 A8: loi vao Tro choi con o thanh ben (bam toi tab Tro choi)", !!navGames && (navGames.click(), ev(w, "curTab") === "games"), "curTab=" + ev(w, "curTab"));
  const navMap = qa(w, ".home-sidebar .home-navbtn").find(function (b) { return (b.textContent || "").indexOf("Thế giới cấp độ") >= 0; });
  check("v267 A8: loi vao Ban do con o thanh ben (bam toi The gioi cap do)", !!navMap && (navMap.click(), ev(w, "curTab") === "roadmap"), "curTab=" + ev(w, "curTab"));
}
ev(w, "go('mypath')"); /* SUA v304 S1: go('mypath') redirect sang roadmap — loi vao kiem tra la #mapEntryBtn o dau tab */
{
  const mpe = q(w, "#mapEntryBtn");
  check("v267 A8: loi vao kiem tra dau vao con o The gioi cap do (#mapEntryBtn) (SUA v304 S1: #myPathEntryBtn -> #mapEntryBtn)", !!mpe);
  if (mpe) { mpe.click(); check("v267 A8: bam #mapEntryBtn mo bai kiem tra dau vao (entryPlace)", ev(w, "curLesson && curLesson.type") === "entryPlace", "type=" + ev(w, "curLesson && curLesson.type")); }
}
ev(w, "go('mine')");
{
  const mll = q(w, "#mineLoginLink");
  check("v267 A8: loi vao dang nhap con o Ho so (#mineLoginLink)", !!mll);
  if (mll) { mll.click(); check("v267 A8: bam #mineLoginLink sang man Cai dat co the Tai khoan (#accCard) (SUA 22/12 v313 GD3 muc 2: #mineGrpAccount da bo)", ev(w, "curTab") === "mineSettings" && !!q(w, "#accCard"), "curTab=" + ev(w, "curTab")); }
}
ev(w, "go('home')");
ev(w, "go('mine')");
check("Đóng băng chuỗi đã về Của tôi (#freezeCard, còn N lượt đóng băng)",
  !!q(w, "#freezeCard") && (txt(w, "#freezeCard") || "").indexOf("lượt đóng băng") >= 0);
ev(w, "go('home')");
check("v84 (v182) Học vẫn giữ anh hùng; đường đi đã về Bản đồ; tiến trình chi tiết đã về Của tôi (SUA v304 S1: bỏ hẳn khối Gợi ý #homeSuggestMore khỏi trang chủ — home chỉ hero + 1 nút chính)",
  !!q(w, "#nextBtn") && !q(w, "#homePathMore") && !q(w, "#homeSuggestMore") && !q(w, "#heatCard"));
ev(w, "go('practice')");
check("Luyện tập vẫn giữ hàng lối vào theo loại bài (7 nút, thẻ Tìm bài); SUA 30/12 v328 B1: 7->8 nut (+nut Dich; ZH co bai Dich that, EN nut tat theo luat nut thieu, TC/TP van 7 do an nut thieu; SUA 30/12 v328 FIX2-UI: TP an nut Dich thieu; SUA 30/12 v328 FIX2-UI bo sung: EN 8->7 do an nut Dich thieu theo luat DOT SOI-D9b nhu TC/TP, chi ZH co bai Dich that)", (w.document.body.textContent || "").indexOf("Theo kỹ năng") >= 0 && !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7);

/* ---- 4. Bước bỏ qua: 1 lần, trên đường đi ---- */
ev(w, "state.skipped = ['gram0']; go('roadmap');");
check("Bản đồ không còn danh sách Đã bỏ qua riêng", !q(w, "#skippedList"));
{
  const marked = qa(w, ".path-node").filter(function (n) { return (n.textContent || "").indexOf("Đã bỏ qua") >= 0; });
  check("bước bỏ qua được đánh dấu ngay trên đường đi, đúng 1 lần",
    marked.length === 1 && (marked[0].textContent || "").indexOf("Tôi là") >= 0,
    "marked=" + marked.length);
  const node = q(w, '[data-step="gram0"]');
  check("nút gram0 bấm được (đường đi vẫn mở bước bỏ qua)",
    !!node && node.tagName === "BUTTON");
}
ev(w, "state.skipped = []; go('home');");

/* ---- 5. Một thanh tiến trình có nhãn ---- */
/* SUA v94 (06/11/2026) + v166 F0: bài từ vựng đầu tiên (stepById("classroom"), gio la buoc 2 sau pron1) nay chỉ còn
   đúng 1 thanh — thanh 5 nấc của thẻ, thanh "Tiến độ chương" đã gỡ theo
   luật 1 thanh tiến trình duy nhất trong trang bài. */
{
  const st = ev(w, "stepById(\"classroom\")");
  ev(w, "openStep(stepById(\"classroom\"), {noNudge:true});"); /* v166 F0: classroom gio la buoc 2 (future) — mo truc tiep, khong qua hop nhay coc */
  const bars = qa(w, ".les-progress");
  const cardBars = qa(w, ".lesson-main .bar");
  const labels = qa(w, ".les-progress-label");
  check("bài học từ vựng KHÔNG còn thanh tiến trình cu (v120: chi con thanh tien do mong tren cung .vk-progress)",
    bars.length + cardBars.length === 0 && labels.length === 0, "les=" + bars.length + " cardBar=" + cardBars.length + " labels=" + labels.length);
  check("SUA 31/12 v332: bo 24 20->21 the do +1 the like A12, bo dem 1/20->1/21; tien do the hien o thanh tren + bo dem chu 'Thẻ 1/21 · Bước 1/5' (v170 N4; v120: chan the da bo 'Vòng 1/' 'Nấc nhớ: 0/5' van khong co)",
    ((txt(w, "#app") || "").includes("Thẻ 1/21 · Bước 1/5")) && !((txt(w, "#app") || "").includes("Vòng 1/")) && !((txt(w, "#app") || "").includes("Nấc nhớ: 0/5")) && !!w.document.querySelector(".vk-progress") && (w.document.querySelector(".vk-progress") || {}).getAttribute("aria-valuenow") === "5");
  ev(w, "backFromLesson();");
}
{
  let quizOk = false, quizErr = "";
  try {
    ev(w, "runWrong = []; runFirstTry = {};");
    ev(w, "renderQuizEngine(document.getElementById('app'), { title: 'Kiểm tra thử', sub: '', qi: 0 }, [{ q: 'Q?', o: ['a', 'b'], a: 0, why: 'w' }], 'skill', 'v75probe');");
    const bars = qa(w, ".les-progress");
    const labels = qa(w, ".les-progress-label");
    quizOk = bars.length === 1 && labels.length === 1 && (labels[0].textContent || "").indexOf("Tiến độ bài") >= 0;
    if (!quizOk) quizErr = "bars=" + bars.length + " labels=" + labels.length;
  } catch (e) { quizErr = e.message; }
  check("máy quiz chỉ có đúng 1 thanh tiến trình + nhãn 'Tiến độ bài'", quizOk, quizErr);
  ev(w, "go('home');");
}

/* ---- 6. Không còn "bấm để mở" lặp ---- */
["home", "roadmap", "practice", "mine"].forEach(function (t) {
  ev(w, "go('" + t + "');");
  check("không còn chữ 'bấm để mở' ở trang " + t + " (v170: chi tinh chu HIEN trong #app — ma nguon script o body chua cum nay o tab Goc)",
    ((w.document.querySelector("#app") || {}).textContent || "").indexOf("bấm để mở") < 0 &&
    ((w.document.querySelector("#app") || {}).textContent || "").indexOf("Bấm để mở") < 0);
});

/* ---- 7. Rương ngoài khối đóng ---- */
function openAllLazyEn(w) {
  /* SUA v304 S1: chi chuong hien tai mo san — mo het than chuong + phan xa truoc khi dem ruong. */
  var guard = 0;
  while (w.document.querySelector("#app [data-lazy-body]") && guard++ < 20) {
    var sec = w.document.querySelector("#app [data-lazy-body]").closest("section");
    var btn = sec && sec.querySelector("[data-chapter]");
    if (!btn) break;
    btn.click();
  }
  var g2 = 0;
  while (w.document.querySelector("#app [data-lazy-rest-en]") && g2++ < 20) {
    var det = w.document.querySelector("#app [data-lazy-rest-en]");
    var sum = det && det.querySelector("summary");
    if (!sum) break;
    sum.click();
    if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
  }
  var g3 = 0;
  while (w.document.querySelector("#app [data-lazy-band0]") && g3++ < 5) {
    var det2 = w.document.querySelector("#app [data-lazy-band0]");
    var sum2 = det2 && det2.querySelector("summary");
    if (!sum2) break;
    sum2.click();
    if (det2.open && det2.hasAttribute("data-lazy-band0")) det2.dispatchEvent(new w.Event("toggle"));
  }
}
ev(w, "go('roadmap');");
openAllLazyEn(w);
{
  const chests = qa(w, ".duo-chest");
  const okPath = chests.length >= 1 && chests.every(function (c) { return !!c.closest(".path-v"); });
  const okOpen = chests.every(function (c) {
    const d = c.closest("details");
    return !d || d.open === true;
  });
  check("rương có trên Bản đồ, nằm trong .path-v và không bị kẹt trong details đóng",
    okPath && okOpen, "chests=" + chests.length + " okPath=" + okPath + " okOpen=" + okOpen);
}

/* ---- 8. Chân trang không còn link điều hướng ---- */
check("chân trang không còn nút điều hướng (không [data-footgo])",
  !q(w, "#appFooter [data-footgo]"));
check("chân trang vẫn giữ thương hiệu + cam kết nội dung (SUA v106: bo 'Nội dung tự soạn 100%' o footer theo trim probe; thuong hieu + Mien phi/Khong quang cao con nguyen)",
  (txt(w, "#appFooter") || "").includes("Học ngoại ngữ từ đầu") && (txt(w, "#appFooter") || "").includes("Miễn phí · Không quảng cáo giữa bài.") && !(txt(w, "#appFooter") || "").includes("Nội dung tự soạn 100%"));

/* ---- 9. Điều khiển Luyện tập thống nhất ---- */
ev(w, "go('practice');");
check("nút 'Tìm bài' nổi bật bằng hổ phách (btn-amber) nhưng không chiếm vị trí nút chính duy nhất",
  !!q(w, "#pfGo") && (q(w, "#pfGo").className || "").indexOf("btn-amber") >= 0 &&
  (q(w, "#pfGo").className || "").indexOf("btn-primary") < 0);
check("thẻ lọc Luyện tập vẫn đủ 3 select + ô chủ đề",
  !!q(w, "#pfSkill") && !!q(w, "#pfBand") && !!q(w, "#pfExam") && !!q(w, "#pfTopic"));

/* ---- 10. Lớp làm đẹp V75 BEAUTY (Bùi 11:06: làm đẹp hết trong phạm vi đợt) ---- */
{
  const styleText = (function () { const m = htmlSrc.match(/<style>([\s\S]*?)<\/style>/); return m ? m[1] : ""; })();
  /* v110: bong do the sau hon (2 lop + diem sang tren-trai) — y dinh test giu nguyen:
     the mem, khong vien cung, bo 20, bong mem. */
  check("đẹp: qblock đã thành thẻ mềm (không viền cứng, bo 20, bóng mềm)",
    styleText.includes(".qblock{background:#fff;border:0;border-radius:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 1px 2px rgba(31,36,48,.06),0 12px 28px rgba(31,36,48,.10);padding:16px 20px"));
  check("đẹp: hộp tổng kết hết viền cam dày, nền giấy ấm",
    styleText.includes(".summarybox{background:var(--soft);border:0;border-radius:20px"));
  check("đẹp: dải thống kê thành thẻ mềm bo 20",
    styleText.includes("border-radius:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 1px 2px rgba(31,36,48,.06),0 12px 28px rgba(31,36,48,.10);padding:10px 16px;margin:12px 0;font-size:14px}"));
  check("đẹp: chip + chip kỹ năng lên 14px",
    styleText.includes("padding:3px 10px;font-size:14px;background:#fff}") &&
    styleText.includes("padding:2px 10px;font-size:14px;font-weight:700;background:#fff}"));
  check("đẹp: hộp con bo 16 (hàng bước, đáp án quiz, sumcard)",
    styleText.includes("border-radius:16px;padding:12px 16px;margin:8px 0;background:#fff;cursor:pointer") &&
    styleText.includes("border-radius:16px;padding:14px 16px;margin:8px 0;font-size:16px;cursor:pointer") &&
    styleText.includes(".sumcard{background:var(--paper);border:1px solid var(--line2);border-radius:16px;"));
  check("đẹp: có hover + focus vòng hổ phách thống nhất",
    styleText.includes(".btn:hover:not(:disabled){box-shadow:0 2px 10px") &&
    styleText.includes(".q-opt:hover:not(:disabled){border-color:var(--amber)") &&
    styleText.includes("input[type=text]:focus") &&
    styleText.includes(".btn:focus-visible,.q-opt:focus-visible,.tab:focus-visible,.step-row:focus-visible,.ph-btn:focus-visible,.ph-next-btn:focus-visible{outline:3px solid var(--amber);outline-offset:2px}")); /* SUA 22/12 v313 GD3: vong focus mo rong them .ph-next-btn (cung vong ho phach 3px) — pin cu thieu class nay. */
  check("đẹp: rồng/rắn/dẫn đường có bóng đổ mềm (chiều sâu)",
    styleText.includes(".dragon,.snake,.duo-guide{filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))}"));
  check("đẹp: sao hiện tại phát sáng hổ phách, đường sao có trục gradient hổ phách",
    styleText.includes(".duo-node.cur .duo-star{filter:drop-shadow(0 6px 12px rgba(255,184,0,.5))}") &&
    styleText.includes(".duo-path::before{background:linear-gradient(180deg,rgba(255,184,0,.45),rgba(255,184,0,.12))}"));
  check("đẹp: thẻ Tiếp theo có vạch hổ phách trái (nhận diện anh hùng, không còn mảng vàng)",
    styleText.includes(".next-card{border-left:6px solid var(--amber)}"));
  check("đẹp: nút sidebar có pill kem đọc được trên nền rừng (v117b: bỏ nền trong suốt gây chữ tối trên ảnh rừng tối — ảnh Bùi 22:04; chỉ mục active tô hổ phách)",
    styleText.includes(".app-sidebar .home-navbtn{background:rgba(255,251,235,.96);border-color:rgba(180,83,9,.6);color:var(--ink)}") &&
    styleText.includes(".app-sidebar .home-navbtn:not(.on):hover{background:#FDE68A}"));
  check("đẹp: giảm chuyển động tắt hết animation (sao hiện tại + sao thưởng + bob + pháo giấy)",
    styleText.includes(".duo-node.cur .duo-star{animation:none}.rw-star{animation:none}"));
  check("đẹp: hàng video có kiểu riêng (thẻ mềm + dấu ▶/▼, không bịa thumbnail)",
    styleText.includes(".vrow{background:#fff;border:0;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.03);padding:12px 16px;margin:10px 0}") &&
    styleText.includes('.vrow>summary::before{content:"▶ ";color:var(--coral)}') &&
    styleText.includes('.vrow[open]>summary::before{content:"▼ "}'));
}
{
  function countVrow(fn) {
    try { const html = ev(w, fn + "();"); return (html.match(/class="vrow"/g) || []).length; }
    catch (e) { return -1; }
  }
  check("video: khối giải trí EN render đủ 13 hàng video .vrow", countVrow("enPracticeEntHTML") === 13, "n=" + countVrow("enPracticeEntHTML"));
  check("video: khối giải trí ZH/TC/TP render đủ 5/13/5 hàng video .vrow",
    countVrow("zhPracticeEntHTML") === 5 && countVrow("tcPracticeEntHTML") === 13 && countVrow("tpPracticeFunHTML") === 4 /* SUA 10/12 v290 W2 DU-C-09: 5->4 do xoa iframe Running Man Es0eoMEYiro video chet oEmbed 403 */,
    "zh=" + countVrow("zhPracticeEntHTML") + " tc=" + countVrow("tcPracticeEntHTML") + " tp=" + countVrow("tpPracticeFunHTML"));
  check("video: mẫu video mới render 1 hàng .vrow",
    (function () { try { const html = ev(w, "videoNewDetailHTML({title:'T',channel:'C',id:'dQw4w9WgXcQ',kind:'day',lang:'en',level:'A1',note:'n'});"); return (html.match(/class="vrow"/g) || []).length === 1; } catch (e) { return false; } })());
}

console.log("\n== TONG V75: " + pass + " PASS / " + fail + " FAIL ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }