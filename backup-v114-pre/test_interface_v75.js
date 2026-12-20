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

try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
check("sw.js CACHE_VERSION đã lên v86 (SUA 05/11 lat cat Rong Lua v77; SUA 05/11 v86: bump cache v85 -> v86)", swSrc.indexOf("ielts-cache-v113") >= 0);

/* ---- 1. Một ô tìm kiếm duy nhất mỗi màn, ô thanh trên còn sống ---- */
ev(w, "go('home')");
check("mỗi màn chỉ có 1 ô tìm kiếm: còn #tbSearchInp, mất #sbSearchInp và #homeSearchInp",
  !!q(w, "#tbSearchInp") && !q(w, "#sbSearchInp") && !q(w, "#homeSearchInp"));
{
  const inp = q(w, "#tbSearchInp");
  inp.value = "nghe";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  const res = qa(w, "#homeSearchResults [data-searchres]");
  check("gõ ở ô thanh trên vẫn tìm ra bài thật", res.length >= 1, "n=" + res.length);
  inp.value = "zzzqqqkhôngcó";
  inp.dispatchEvent(new w.Event("input", { bubbles: true }));
  check("tìm không khớp vẫn báo rõ không có kết quả", (q(w, "#homeSearchResults") || {}).textContent.indexOf("Không tìm thấy") >= 0);
  ev(w, "go('home')");
}

/* ---- 2. Sidebar 9 mục, active khớp trang (v113: them tab Huong dan) ---- */
{
  const btns = qa(w, ".home-sidebar .home-navbtn").map(function (b) { return (b.textContent || "").trim(); });
  check("sidebar đúng 9 mục", btns.length === 9, "n=" + btns.length + " :: " + btns.join(" | "));
  const want = ["Học", "Bản đồ", "Lộ trình riêng", "Luyện tập", "Ôn tập", "Giao tiếp bản địa", "Trò chơi", "Của tôi", "Hướng dẫn"];
  check("sidebar đủ 9 nhãn (Học thay Trang chủ, thêm 4 mục, Luyện tập gộp 1, v113 them Hướng dẫn)",
    want.every(function (t) { return btns.some(function (b) { return b.indexOf(t) >= 0; }); }), btns.join(" | "));
  check("sidebar không còn mục con Luyện nghe/Shadowing/Từ vựng/Luyện nói/Luyện thi/Truyện riêng",
    !btns.some(function (b) { return /Luyện nghe|Shadowing|Từ vựng|Luyện nói|Luyện thi|Truyện/.test(b); }));
}
function activeIs(w, label) {
  const on = q(w, ".home-sidebar .home-navbtn.on");
  return !!on && (on.textContent || "").indexOf(label) >= 0;
}
ev(w, "go('home')"); check("active ở Học = Học", activeIs(w, "Học"));
ev(w, "go('practice')"); check("active ở Luyện tập = Luyện tập", activeIs(w, "Luyện tập"));
ev(w, "go('mine')"); check("active ở Của tôi = Của tôi (trước đây không bao giờ tô đậm)", activeIs(w, "Của tôi"));
ev(w, "go('roadmap')"); check("active ở Bản đồ = Bản đồ (SUA 05/11 v76: doi nhan Chu de -> Ban do)", activeIs(w, "Bản đồ"));
ev(w, "go('review')"); check("active ở Ôn tập = Ôn tập", activeIs(w, "Ôn tập"));
ev(w, "go('native')"); check("active ở Giao tiếp bản địa = Giao tiếp bản địa", activeIs(w, "Giao tiếp bản địa"));
ev(w, "go('mypath')"); check("active ở Lộ trình riêng = Lộ trình riêng", activeIs(w, "Lộ trình riêng"));
ev(w, "go('games')"); check("active ở Trò chơi = Trò chơi", activeIs(w, "Trò chơi"));
ev(w, "go('guide')"); check("active ở Hướng dẫn = Hướng dẫn (v113: tab moi)", activeIs(w, "Hướng dẫn"));

/* ---- 3. Trang Học gọn: không còn khối trùng ---- */
ev(w, "go('home')");
check("v84 Học KHÔNG còn hàng lối vào theo loại bài (đã về Luyện tập — chỉ một nơi, không trùng)",
  !q(w, ".bento-type") && !q(w, "#typeEntryRow"));
check("Học GIỮ khối Xem thêm (homeMore) v113: lối vào Trò chơi, bản đồ, kiểm tra đầu vào, đăng nhập — Chơi thử đã về tab Trò chơi (nut homeGamesGo); Kiểm tra nhanh gộp vào Làm lại kiểm tra đầu vào; Đóng băng chuỗi đã về Của tôi (#freezeCard); Không gian bài học 3 cột nay là dang bai hoc chuan (v94)",
  !!q(w, "#homeMore") && !!q(w, "#homeGamesGo") && !!q(w, "#mapGo") && !!q(w, "#loginLink"));
ev(w, "go('mine')");
check("Đóng băng chuỗi đã về Của tôi (#freezeCard, còn N lượt đóng băng)",
  !!q(w, "#freezeCard") && (txt(w, "#freezeCard") || "").indexOf("lượt đóng băng") >= 0);
ev(w, "go('home')");
check("v84 Học vẫn giữ anh hùng + đường đi + gợi ý trong details đóng; tiến trình chi tiết đã về Của tôi",
  !!q(w, "#nextBtn") && !!q(w, "#homePathMore #homePath") && !!q(w, "#homeSuggestMore #u8DailyPhrase") && !q(w, "#heatCard"));
ev(w, "go('practice')");
check("Luyện tập vẫn giữ hàng lối vào theo loại bài (7 nút, thẻ Tìm bài)", (w.document.body.textContent || "").indexOf("Theo kỹ năng") >= 0 && !!q(w, "#practiceFilterCard #typeEntryRow") && qa(w, "#practiceFilterCard #typeEntryRow button").length === 7);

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
/* SUA v94 (06/11/2026): bài từ vựng đầu tiên (learningSteps()[0]) nay chỉ còn
   đúng 1 thanh — thanh 5 nấc của thẻ, thanh "Tiến độ chương" đã gỡ theo
   luật 1 thanh tiến trình duy nhất trong trang bài. */
{
  const st = ev(w, "learningSteps()[0]");
  ev(w, "openStep(learningSteps()[0]);");
  const bars = qa(w, ".les-progress");
  const cardBars = qa(w, ".lesson-main .bar");
  const labels = qa(w, ".les-progress-label");
  check("bài học chỉ có đúng 1 thanh tiến trình (SUA v94: thanh chương gỡ, giữ thanh 5 nấc của thẻ)",
    bars.length + cardBars.length === 1 && labels.length === 0, "les=" + bars.length + " cardBar=" + cardBars.length + " labels=" + labels.length);
  check("thanh còn lại là thanh 5 nấc của thẻ từ vựng (SUA v94)",
    cardBars.length === 1 && (cardBars[0].getAttribute("title") || "").indexOf("Tiến trình 5 kiểu học") >= 0);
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
  check("không còn chữ 'bấm để mở' ở trang " + t,
    (w.document.body.textContent || "").indexOf("bấm để mở") < 0 &&
    (w.document.body.textContent || "").indexOf("Bấm để mở") < 0);
});

/* ---- 7. Rương ngoài khối đóng ---- */
ev(w, "go('roadmap');");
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
    styleText.includes(".btn:focus-visible,.q-opt:focus-visible,.tab:focus-visible,.step-row:focus-visible,.ph-btn:focus-visible{outline:3px solid var(--amber);outline-offset:2px}"));
  check("đẹp: rồng/rắn/dẫn đường có bóng đổ mềm (chiều sâu)",
    styleText.includes(".dragon,.snake,.duo-guide{filter:drop-shadow(0 4px 6px rgba(0,0,0,.15))}"));
  check("đẹp: sao hiện tại phát sáng hổ phách, đường sao có trục gradient hổ phách",
    styleText.includes(".duo-node.cur .duo-star{filter:drop-shadow(0 6px 12px rgba(255,184,0,.5))}") &&
    styleText.includes(".duo-path::before{background:linear-gradient(180deg,rgba(255,184,0,.45),rgba(255,184,0,.12))}"));
  check("đẹp: thẻ Tiếp theo có vạch hổ phách trái (nhận diện anh hùng, không còn mảng vàng)",
    styleText.includes(".next-card{border-left:6px solid var(--amber)}"));
  check("đẹp: nút sidebar không còn pill trắng trên nền trắng (chỉ mục active tô hổ phách)",
    styleText.includes(".app-sidebar .home-navbtn{background:transparent;border-color:transparent}") &&
    styleText.includes(".app-sidebar .home-navbtn:not(.on):hover{background:var(--soft)}"));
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
    countVrow("zhPracticeEntHTML") === 5 && countVrow("tcPracticeEntHTML") === 13 && countVrow("tpPracticeFunHTML") === 5,
    "zh=" + countVrow("zhPracticeEntHTML") + " tc=" + countVrow("tcPracticeEntHTML") + " tp=" + countVrow("tpPracticeFunHTML"));
  check("video: mẫu video mới render 1 hàng .vrow",
    (function () { try { const html = ev(w, "videoNewDetailHTML({title:'T',channel:'C',id:'dQw4w9WgXcQ',kind:'day',lang:'en',level:'A1',note:'n'});"); return (html.match(/class="vrow"/g) || []).length === 1; } catch (e) { return false; } })());
}

console.log("\n== TONG V75: " + pass + " PASS / " + fail + " FAIL ==");
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
