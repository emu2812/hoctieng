/* Probe giao diện v72: khung Parroto (thanh bên + thanh trên + cột giữa) +
   bản đồ đường uốn nút sao kiểu Duolingo + trang Học đầy nội dung thật.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_interface_v72.js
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

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }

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
    /* SUA v304 S1: cua so gan — mo them details phan xa [data-lazy-rest-en] + 11 buoc Viet Band 0 [data-lazy-band0]. */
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

function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

/* SUA v304 S1: man chao moi — khong con #landGuest/#landEn/#onbSkip o luong chinh; bo qua onboarding bang state (trackChosen + onboardingDone) de toi dung man nhu truoc (giu nguyen y do v183). */
w.eval("state.track = 'en'; state.trackChosen = true; state.onboardingDone = true; saveState();");

/* ---- Khung ứng dụng ---- */
check("khung: có thanh bên .home-sidebar + thanh trên + chân trang", !!q(w, "#appSidebar.home-sidebar") && !!q(w, ".app-topbar") && !!q(w, "#appFooter"));
const sideBtns = qa(w, ".home-sidebar .home-navbtn");
check("thanh bên có 8 mục điều hướng (v113 G1: +tab Hướng dẫn, thứ tự mới; SUA v304 S1: gộp tab Lộ trình cá nhân vào Thế giới cấp độ)", sideBtns.length === 8, "buttons=" + sideBtns.length);
check("thanh bên có đúng 1 mục Trò chơi", sideBtns.filter(function (b) { return b.textContent.indexOf("Trò chơi") >= 0; }).length === 1);
check("thanh bên có nút Thu gọn + thẻ hồ sơ (V75: ô tìm kiếm chỉ còn ở thanh trên)", !!q(w, "#sbCollapseBtn") && !!q(w, "#sbProfile"));
check("thanh trên có nút menu + nút Ôn từ + icon 🔍 + ô tìm kiếm + nút Hỏi gia sư AI + Tài khoản (v312 GĐ2-1: desktop giữ ô tìm kiếm + thêm nút Ôn từ; v267 A-A6/A-A9 giữ nguyên)", !!q(w, "#tbMenuBtn") && !!q(w, "#tbFlashBtn") && !!q(w, "#tbSearchBtn") && !!q(w, "#tbSearchInp") && ev(w, "topbarMode()") === "desktop" && w.document.body.classList.contains("tb-desktop") && !q(w, "#tbTrackLabel") && !!q(w, "#tutorFloatBtn") && (txt(w, "#tutorFloatBtn") || "").indexOf("Hỏi gia sư AI") >= 0 && !!q(w, "#tbAccountBtn"));
const tabs = qa(w, "#appSidebarNav .home-navbtn").map(function (t) { return t.dataset.tab; });
check("top tab vẫn đúng 8 tab học (Bùi chốt 20:24 27/11: Luyện nói với AI trước Trò chơi — home,roadmap,practice,review,native,games,mine,guide; SUA v304 S1: bỏ tab Lộ trình cá nhân)", tabs.join(",") === "home,roadmap,practice,review,native,games,mine,guide", tabs.join(","));

/* ---- Trang Học (tab Học) ---- */
ev(w, "go('home')");
check("thanh bên tô đậm đúng mục Bắt đầu (V75: Trang chủ đổi tên thành Học; v196: Học -> Bắt đầu)", !!q(w, ".home-sidebar .home-navbtn.on") && q(w, ".home-sidebar .home-navbtn.on").textContent.indexOf("Bắt đầu") >= 0);
check("trang Học (v182): không còn đường đi hiện tại #homePath — đường học ở Bản đồ", !q(w, "#homePath"));
check("trang Học (v182): khách mới thấy thẻ chào mừng #entryWelcome (CHÀO BẠN MỚI) + link kiểm tra đầu vào ở Thế giới cấp độ + nút chính Học tiếp ghi tên bài đầu (SUA v304 S1: bỏ nút \"Bỏ qua, học từ đầu\", home chỉ 1 nút chính; v267 WB S6: #entryStartBtn dời sang #myPathEntryBtn, nay là #mapEntryBtn ở Thế giới cấp độ)", !!q(w, "#entryWelcome") && !q(w, "#entryStartBtn") && !!q(w, "#entryToMyPath") && (txt(w, "#nextBtn") || "").indexOf("Học tiếp:") === 0);
q(w, "#entryToMyPath").click();
check("trang Học (v182): bấm link kiểm tra tới đúng Thế giới cấp độ + nút kiểm tra mở đúng màn chọn 3 bài (SUA v304 S1: go('mypath') redirect sang roadmap; #myPathEntryBtn -> #mapEntryBtn)", ev(w, "curTab") === "roadmap" && !!q(w, "#mapEntryBtn") && (function () { q(w, "#mapEntryBtn").click(); return !!ev(w, "curLesson") && ev(w, "curLesson.type") === "entryPlace" && qa(w, "[data-entrypart]").length === 3; })());
ev(w, "go('home')");
check("trang Học (v182): trang Học không lặp 'Bạn đang ở đây' (chỉ ở Bản đồ)", ((txt(w, "#app") || "").match(/Bạn đang ở đây/g) || []).length === 0);
q(w, "#nextBtn").click();
check("trang Học (v182): bấm Học tiếp mở thẳng bài đầu (44 âm, pron1) để thắng ngay (SUA v304 S1: nút chính đổi nhãn, cùng đích mở bài đầu)", !!ev(w, "curLesson") && ev(w, "curLesson.step && curLesson.step.id") === "pron1");
/* SUA v304 S1: the "Tu moi" bo khoi trang Hoc (home gon: hero + 1 nut chinh) — bo tu that nay o tab Luyen tap (423 nut [data-vocabset]); bam mo dung bai the tu. */
ev(w, "go('practice')");
{ var _cl = w.document.querySelectorAll('#app details.g1-cluster'); _cl.forEach(function (d) { d.open = true; d.dispatchEvent(new w.Event("toggle")); }); }
const vocabBtns = qa(w, "[data-vocabset]");
var vocabSetIdx = vocabBtns.length ? +vocabBtns[0].dataset.vocabset : -1;
check("trang Luyện tập: có khối Từ mới thật (SUA v304 S1: dời khỏi trang Học)", vocabBtns.length >= 1 && (vocabBtns[0].textContent || "").trim().length > 0, "vocabbtns=" + vocabBtns.length); /* v103 P2.10: cua vao gon — chi 1 nut "Hoc bo tu nay", khong liet ke tu */
if (vocabBtns.length) vocabBtns[0].click();
check("trang Luyện tập: bấm bộ từ đầu mở đúng bài thẻ từ", !!ev(w, "curLesson") && ev(w, "curLesson.type") === "vocab" && ev(w, "curLesson.setIdx") === vocabSetIdx, "setIdx=" + vocabSetIdx);
ev(w, "go('practice')");
/* SUA 13/12 v300 N4: khoi Nghe chep o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi dem/bam. */
{ const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
check("trang Luyện tập: có khối Nghe chép chính tả đủ các bài nghe chép (v267 A-A2: khối 'Nghe hôm nay' dời khỏi trang Học về Luyện tập — cùng bài đầu, nay đủ 144 bài; SUA v304 S2: #practiceGrpDict gộp vào mục Nghe G3, vẫn đủ nút [data-dictation])", (txt(w, "#app") || "").indexOf("Nghe chép chính tả") >= 0 && qa(w, '[data-g6="G3"] [data-dictation]').length >= 3, "dictbtns=" + qa(w, '[data-g6="G3"] [data-dictation]').length);
(function () { var db = q(w, '[data-g6="G3"] [data-dictation]'); if (db) db.click(); })();
check("trang Luyện tập: bấm bài nghe chép đầu mở đúng bài Nghe chép (cùng bài đầu 'Nghe hôm nay' cũ)", !!ev(w, "curLesson") && ev(w, "curLesson.type") === "dictation" && ev(w, "curLesson.idx") === 0);
/* SUA v304 S1: nut "Kiem tra nhanh ca bo" doi tu the Tu moi o trang Hoc xuong man ket thuc bai the tu — di thang toi man ket thuc roi bam nut. */
ev(w, "openLesson({type:'vocab', setIdx:" + vocabSetIdx + "}); state.pos['vocab:" + vocabSetIdx + "'] = 9999; render();"); /* pos lon hon so the -> man ket thuc */
check("màn kết thúc bài thẻ từ: có nút 'Kiểm tra nhanh cả bộ' (SUA v304 S1: dời khỏi trang Học)", (txt(w, "#app") || "").indexOf("Kiểm tra nhanh cả bộ") >= 0);
(function () { var hb2 = [...w.document.querySelectorAll("#app button")].find(function (b) { return (b.textContent || "").trim() === "Kiểm tra nhanh cả bộ"; }); if (hb2) hb2.click(); })();
check("bấm 'Kiểm tra nhanh cả bộ' mở đúng bài kiểm tra nhanh từ vựng", !!ev(w, "curLesson") && ev(w, "curLesson.type") === "vocabQuick");
ev(w, "go('home')");
ev(w, "go('home')");
if (ev(w, "topbarMode()") === "phone" && !ev(w, "topbarSearchOpen()")) { const _sb = q(w, "#tbSearchBtn"); if (_sb) _sb.click(); } /* v312 GĐ2-1: điện thoại mở ô bằng 🔍 trước khi gõ */
const tbSearch = q(w, "#tbSearchInp");
if (tbSearch) { tbSearch.value = "nghe"; tbSearch.dispatchEvent(new w.Event("input", { bubbles: true })); }
check("tìm kiếm ở thanh trên chạy ra kết quả bài học", !!q(w, "#homeSearchResults") && q(w, "#homeSearchResults").children.length > 0, "results=" + (q(w, "#homeSearchResults") ? q(w, "#homeSearchResults").children.length : "none"));

/* ---- Bản đồ ---- */
ev(w, "go('roadmap')");
openAllLazy(w, "en"); /* v170 N3: bieu ngu + nut So tay o than chuong nap luoi */
const banners = qa(w, ".chapter-row .unit-banner");
check("bản đồ: 17 biểu ngữ đơn vị chương (v170 N3: Chương 1/Band 0 ở thẻ trên, không lặp — biểu ngữ của nó ở thẻ Chương 1) (SUA 23/12 v315 F5b: 13->17 do ban do 14->18 chang (them Band 1,0/1,5/8,0/9,0); SUA 20/11 v225: +1 chuong Band 8,5 moi)", banners.length === 17, "banners=" + banners.length);
check("bản đồ: biểu ngữ nào cũng có PHẦN", banners.length > 0 && banners.every(function (b) { return (b.textContent || "").indexOf("PHẦN") >= 0; }));
check("bản đồ: mỗi chương có nút Sổ tay chương mở sổ tay (v113: bỏ chữ HƯỚNG DẪN khỏi nhãn, nút vẫn mở sổ tay)", qa(w, "[data-gbopen]").length >= 13 && txt(w, "#app").indexOf("Sổ tay chương") >= 0, "gbopen=" + qa(w, "[data-gbopen]").length);
const det20 = q(w, '[data-ch-steps="Band 2,0"]');
if (det20) det20.open = true;
const b20rows = det20 ? det20.querySelectorAll(".path-v .step-row") : [];
const b20data = ev(w, "rbChSteps('Band 2,0').length");
check("bản đồ: chương Band 2,0 mở ra đường uốn đủ số bước thật của kho", b20rows.length === b20data, "rows=" + b20rows.length + " data=" + b20data);
const dots20 = det20 ? det20.querySelectorAll(".step-row .dot") : [];
check("bản đồ: nút bước có emoji theo loại bài (SUA 06/11 v88: doi sao ★/☆ sang emoji loai bai theo mau HSK)", dots20.length > 0 && Array.prototype.every.call(dots20, function (d) { return ["📚", "📖", "📄", "🎧", "🎤", "🗣️", "🎭", "✍️", "⌨️", "🔁"].indexOf((d.textContent || "").trim()) >= 0; }), "dots=" + dots20.length);
const allCur = qa(w, "#app .step-row.cur");
check("bản đồ: khách chưa xếp lớp KHÔNG có nút .cur / 'Bạn đang ở đây' (SUA 15/12 v302 E1-E10: khách mới chưa có bước đang học — nextLearnStep() là entryPlace, không phải bước lộ trình; probe jsdom P1: .step-row.cur=0; cùng quyết đã ghi ở test_map_unified_v86/v88, test_v113_g3_focus, test_chat_loc, test_dan_xen_20261101; bất biến 'đúng 1 .cur' chỉ áp cho khách đã xếp/bỏ qua kiểm tra — xem test_interface_roadmap R12/R13, test_expand19_ui_gate)", allCur.length === 0 && ((txt(w, "#app") || "").match(/Bạn đang ở đây/g) || []).length === 0, "cur=" + allCur.length);
const chests = qa(w, "[data-chchest]");
check("bản đồ: có rương cuối chương ở các chương có bước", chests.length >= 1 && chests.every(function (c) { return !!c.closest(".path-v"); }), "chests=" + chests.length);
if (chests.length) {
  chests[0].click();
  check("bấm rương chương mở thẳng kiểm tra cuối chương (SUA v274: cổng 80% chỉ còn là gợi ý — rương không còn báo 'chưa mở', mở thẳng bài kiểm tra)", !!ev(w, "curLesson") && ev(w, "curLesson.type") === "chapterTest", "curLesson=" + (ev(w, "curLesson") && ev(w, "curLesson.type")));
}
ev(w, "go('roadmap')");
openAllLazy(w, "en"); /* SUA v274: quay lại Bản đồ sau khi bấm rương (rương mở thẳng bài kiểm tra nên phải về lại Bản đồ mới thấy cúp) */
check("bản đồ: có cúp cuối lộ trình + số kiểm tra đã qua", !!q(w, "#mapCupBtn") && txt(w, "#mapCupCard").indexOf("Cúp cuối lộ trình") >= 0 && txt(w, "#mapCupCard").indexOf("kiểm tra cuối chương") >= 0);

/* ---- Không phá v71 + không lấy đồ cấm ---- */
ev(w, "go('games')");
check("hub Trò chơi vẫn đủ 5 game g71 (4 thẻ + 1 nút G0 Bắt đầu với Rồng Lửa) (v113 G1; SUA 13/12 v299 E3: thẻ Rồng Lửa G1 đã bỏ, còn 5 nút)", (function () { var bs = qa(w, "[data-g71game]"); var keys = {}; bs.forEach(function (b) { keys[b.dataset.g71game] = 1; }); return bs.length === 5 && Object.keys(keys).length === 5; })(), "btns=" + qa(w, "[data-g71game]").length);
check("không còn chuỗi game cũ / trò chơi cũ", !htmlSrc.includes("game-world") && !htmlSrc.includes("viewEntertainment") && !htmlSrc.includes("entGameGrid"));
check("không có bảng xếp hạng / cửa hàng / gem (tiền tệ game)", !htmlSrc.includes("Bảng xếp hạng") && !htmlSrc.includes("Cửa hàng") && !/\bgems?\b/i.test(htmlSrc));
check("sw.js bump v77 + nạp 6 file g71, không nạp file cũ (SUA 05/11 v85: bump cache v84 -> v85; SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].every(function (f) { return swSrc.includes(f); })
  && !/word_adventure|language_quest|coop_room/.test(swSrc));

console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);