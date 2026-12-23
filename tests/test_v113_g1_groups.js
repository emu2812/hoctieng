/* Probe G1 — gom nhóm đồng bộ toàn web (v113, CHỈ ĐỌC + ĐO DOM).
   Harness chép theo probe_g3_focus.js: jsdom + eval config.js, content.js,
   content-new.js, inline index.html, 6 file g71_*.js. Chạy TUẦN TỰ 1 process.
   Assert theo THIẾT KẾ (luật 1-mở + G1–G6, v117), không assert theo code vừa viết:
   - Luyện tập mỗi track (SUA v304 S2: bo G6, con G1–G5): đủ 5 nhóm G1–G5, đúng thứ tự,
     0 nhóm mở mặc định (v117b: thu gọn hết, không tự mở nhóm chứa
     bài tiếp theo), G5 luôn đóng, luật 1-mở vẫn chạy khi bấm mở,
     nhóm G4 đứng gần đầu trang (ít phần tử đứng trước summary của nó).
   - Các mục thừa T3/T4/T12/T16/T17 không còn trong DOM đã render.
   - Tab Ôn tập: Sổ lỗi sai gộp 1 cụm, "Đánh giá quá trình" GIỮ NGUYÊN
     (v267 D-S06: regroup giữ mục này, không stub), chỉ còn link Mốc thi thử;
     "Cụm đã lưu" ẩn hẳn khi trống (v267 D-11); tab Của tôi: Tiến trình mở,
     Cài đặt chỉ còn đúng 2 thẻ cài đặt, AI & Lộ trình riêng tách riêng,
     Lộ trình chỉ link (v267 A5/C6: #minePathLinkTop; D-03/D-08: link thay thẻ).
   - Hub Trò chơi: G0 + G1/G2, Rồng Lửa đầu cụm Chơi sâu, G2 mở mặc định.
   - Hướng dẫn (SUA v304 S3: con 5 muc): guideStart, guideHow, guideReview,
     guideScore (gom ca Luat dat/khong dat cua guidePass cu), guideAccount;
     Thuật ngữ gom vao guideHow; Luat game doi sang tab Tro choi (#gamesRules).
   - Menu/thanh bên (SUA v304 S1: bo tab Lo trinh ca nhan): Bắt đầu → Thế giới cấp độ
     → Luyện tập → Ôn tập → Hội thoại AI → Trò chơi → Hồ sơ của tôi → Trợ giúp.
   - Đếm kiểm ở mức nguồn: dòng cổng 80% còn 3, dòng band còn 4,
     nút "Sang bước gõ" còn 0 lần (v120: goi chung "Tiếp tục →").
   Chạy: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v113_g1_groups.js
   tại ~/workspace/ielts-rebuild/ (mặc định PROBE_BASE = cây thật). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(TREE + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
console.log("MD5_INDEX=" + require("crypto").createHash("md5").update(htmlSrc).digest("hex"));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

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

function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function countOcc(hay, needle) { return hay.split(needle).length - 1; }

const d = w.document;
const app = d.querySelector("#app");
function clusters() {
  return Array.prototype.slice.call(app.querySelectorAll("details.g1-cluster"))
    .map(function (el) {
      const sm = el.querySelector(":scope > summary");
      return { key: el.getAttribute("data-g6"), open: !!el.open, text: norm(sm ? sm.textContent : "").slice(0, 60), el: el };
    });
}
function domIndexOf(el) {
  const all = app.querySelectorAll("*");
  for (let i = 0; i < all.length; i++) if (all[i] === el) return i;
  return -1;
}
/* SUA 13/12 v300 N4: cum Luyen tap bi park luc mo tab — mo cum truoc roi moi dem/bam
   nut ben trong. Dong cum khong park lai (chi mo lan dau moi tra noi dung ve). */
function openCluster(g6) { var c = app.querySelector('details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }
function practiceCheck(track, expectKeys, expectBeforeG4) {
  const cs = clusters();
  const keys = cs.map(function (c) { return c.key; });
  check("practice-" + track + "-keys", JSON.stringify(keys) === JSON.stringify(expectKeys),
    "got=[" + keys.join(",") + "] want=[" + expectKeys.join(",") + "]");
  const open = cs.filter(function (c) { return c.open; });
  /* v117b L4: mac dinh thu gon HET (0 nhom mo) — truoc day 1 nhom
     (nhom chua bai tiep theo) tu mo. Luat 1-mo van chay khi bam mo. */
  check("practice-" + track + "-all-closed", open.length === 0,
    "open=[" + open.map(function (c) { return c.key; }).join(",") + "]");
  const g5 = cs.find(function (c) { return c.key === "G5"; });
  check("practice-" + track + "-G5-closed", !!g5 && !g5.open);
  const g4 = cs.find(function (c) { return c.key === "G4"; });
  if (g4) {
    // Thuoc do dung theo thiet ke: G4 la khoi cap 1 thu may trong #app
    // (truoc no chi co track-switch, h2, the Tiep theo va cac nhom G truoc),
    // khong phai tong so phan tu con ben trong cac cum (nut bai co hang tram).
    // SUA 22/12 v313 GD3 (muc 5 khu tru): cum G1–G5 nay nam trong #s2SkillFold (dong mac dinh) — do vi tri cua FOLD trong #app + vi tri G4 trong fold.
    const fold = app.querySelector("#s2SkillFold");
    const kids = Array.prototype.slice.call(app.children);
    const idx = fold ? kids.indexOf(fold) : -1;
    const foldClusters = fold ? Array.prototype.slice.call(fold.querySelectorAll("details.g1-cluster")) : [];
    const clustersBefore = foldClusters.indexOf(g4.el) >= 0 ? foldClusters.slice(0, foldClusters.indexOf(g4.el)).length : -1;
    check("practice-" + track + "-G4-near-top", idx >= 0 && idx < 15 && clustersBefore === expectBeforeG4,
      "foldIndex=" + idx + " clustersBefore=" + clustersBefore + " want=" + expectBeforeG4);
  }
  const next = app.querySelector(".next-card");
  check("practice-" + track + "-next-card", !!next, next ? norm(next.textContent).slice(0, 60) : "missing");
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };

  // ---- Đếm kiểm ở mức nguồn (không phụ thuộc render) ----
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
  check("src-gate-line-3 (SUA v306 (b): dem cau cong moi)", countOcc(htmlSrc, "Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") === 2,
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
    "n=" + countOcc(htmlSrc, "Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ."));
  check("src-band-line-3", countOcc(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3,
    "n=" + countOcc(htmlSrc, "Band ước lượng, chỉ để tham khảo"));
  check("src-sang-buoc-go-0 (v120)", countOcc(htmlSrc, "Sang bước gõ") === 0,
    "n=" + countOcc(htmlSrc, "Sang bước gõ"));

  // ---- Luyện tập 4 track ----
  await go("state.track='en'; go('practice')");
  practiceCheck("en", ["G1", "G2", "G3", "G4", "G5"], 3); /* SUA v304 S2: bo G6 */
  openCluster("G3"); openCluster("G4"); /* SUA 13/12 v300 N4: mo G3/G4 truoc roi moi dem nhom ben trong */
  check("practice-en-no-support", norm(app.textContent).indexOf("Bổ trợ — chương 1") < 0);
  check("practice-en-class-trailing", !!d.querySelector("#practiceGrpClass"),
    "Lop hoc giu cuoi trang, ngoai luong G");
  /* SUA v304 S2: #practiceGrpDict da gop vao muc Nghe trong G3 — khong con the
     tu dien rieng; nghe chep van co trong muc Nghe gop, Doc/Noi/Viet/Go con du. */
  check("practice-en-G3-has-dictation", !d.querySelector("#practiceGrpDict") && (function () { const g = app.querySelector('[data-g6="G3"]'); return !!g && norm(g.textContent).indexOf("Nghe chép chính tả") >= 0 && !!g.querySelector("#practiceGrpRead") && !!g.querySelector("#practiceGrpSpeak") && !!g.querySelector("#practiceGrpWrite") && !!g.querySelector("#practiceGrpTyping"); })(),
    "nghe chep gop vao muc Nghe trong G3");
  check("practice-en-G4-no-entry", !d.querySelector('[data-g6="G4"] #practiceGrpEntry'),
    "kiem tra dau vao doi khoi G4 sang Lo trinh ca nhan (funcsep F1 v300 — SUA 14/12 v300 vong 2)");
  await go("go('mypath')");
  check("practice-en-entry-in-mypath", w.eval("curTab") === "roadmap" && !!d.querySelector("#mapEntryBtn") && (function () { d.querySelector("#mapEntryBtn").click(); return w.eval("curLesson && curLesson.type") === "entryPlace"; })(),
    "S1: go('mypath') redirect sang roadmap; kiem tra dau vao la nut #mapEntryBtn tren Ban do, mo entryPlace");
  await go("state.track='en'; go('practice')");
  openCluster("G3"); openCluster("G4"); /* khoi phuc cum cho cac check sau */
  check("practice-en-G3-has-typing", !!d.querySelector('[data-g6="G3"] #practiceGrpTyping'),
    "go cau trong G3"); /* SUA 13/12 v300 N4: #practiceG3 -> [data-g6="G3"] */
  check("practice-en-gate-in-G4 (SUA v306 (b))", norm(app.textContent).indexOf("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") >= 0);

  await go("state.track='zh'; go('practice')");
  practiceCheck("zh", ["G1", "G2", "G3", "G4", "G5"], 3); /* SUA v304 S2: bo G6 */
  openCluster("G3"); /* SUA 13/12 v300 N4: details "Mạch pinyin chặng 1" o cum G3 (khong phai G1) — mo G3 truoc roi moi tim */
  check("practice-zh-pinyin-closed", (function () {
    const els = app.querySelectorAll("details");
    for (let i = 0; i < els.length; i++) if (norm(els[i].textContent).indexOf("Mạch pinyin chặng 1") === 0 || (els[i].querySelector("summary") && norm(els[i].querySelector("summary").textContent) === "Mạch pinyin chặng 1")) return !els[i].open;
    return false;
  })());

  await go("state.track='tc'; go('practice')");
  practiceCheck("tc", ["G1", "G2", "G3", "G4", "G5"], 3); /* SUA v304 S2: bo G6 */
  check("practice-tc-no-err-card", norm(app.textContent).indexOf("Lỗi sai TOEIC chưa sửa") < 0);

  await go("state.track='tp'; go('practice')");
  practiceCheck("tp", ["G1", "G2", "G3", "G4", "G5"], 3); /* SUA v304 S2: bo G6 */
  openCluster("G1"); openCluster("G3"); /* SUA 13/12 v300 N4: mo G1/G3 truoc roi moi doc nhom ben trong */
  check("practice-tp-no-err-card", norm(app.textContent).indexOf("Lỗi sai TOPIK chưa sửa") < 0);
  check("practice-tp-G3-write", (function () {
    const g3 = app.querySelector('[data-g6="G3"]');
    return !!g3 && norm(g3.textContent).indexOf("TOPIK II") >= 0;
  })(), "G3 co Viet TOPIK II");
  check("practice-tp-G1-hangul-first", (function () {
    const g1 = app.querySelector('[data-g6="G1"]');
    if (!g1) return false;
    return norm(g1.textContent).indexOf("Hangul") < norm(g1.textContent).indexOf("Từ vựng đời sống");
  })());

  // ---- Trang chủ EN: H4 gọn theo sóng A (A2/A8) ----
  await go("state.track='en'; go('home')");
  /* SUA v304 S1: khach moi thay onboarding 1 man truoc — bam De sau moi toi home. */
  (function () { const sk = d.querySelector("#onbOneSkip"); if (sk) sk.click(); })();
  check("home-en-no-quickcheck-dup", !d.querySelector("#quickCheckLink"));
  check("home-en-no-u7trial-btn", !d.querySelector("#u7PlayNow"));
  check("home-en-no-games-link (v267 A8: nut Tro choi/ban do thua bo khoi trang chu, vao Tro choi bang thanh ben)", !d.querySelector("#homeGamesGo") && !d.querySelector("#mapGo"));
  /* SUA v304 S1: #homeSuggestMore DA BO HAN khoi home — khong con khoi H4
     Tu moi/Kiem tra nhanh/Cau bieu dat; home chi con the chao + nut chinh Hoc tiep. */
  check("home-en-h4-order (v304 S1: homeSuggestMore da bo)", !d.querySelector("#homeSuggestMore") && !!d.querySelector("#app .btn-primary"), "prim=" + norm(d.querySelector("#app .btn-primary") && d.querySelector("#app .btn-primary").textContent));
  const homeNextBtn = d.querySelector("#app .btn-primary");
  if (homeNextBtn) { homeNextBtn.click(); await sleep(60); }
  check("home-en-h4-next-goes-to-lesson", !!w.eval("curLesson && curLesson.type") && String(w.eval("curLesson.type")) === "pron", "curLesson.type=" + (function () { try { return w.eval("curLesson && curLesson.type"); } catch (e) { return "err"; } })());
  await go("state.track='en'; go('home')");

  // ---- Bản đồ EN ----
  await go("state.track='en'; go('roadmap')");
  check("roadmap-en-no-freechat-section", norm(app.textContent).indexOf("Trò chuyện tự do với AI") < 0);
  /* SUA v304 S1: BO cua AI khoi Lo trinh — AI chi con 1 cua duy nhat la tab Hoi thoai AI. */
  check("roadmap-en-native-link", !d.querySelector("#mapToNative") && norm(app.textContent).indexOf("Hội thoại AI") < 0);
  check("roadmap-en-c0-row", !!d.querySelector("#mapNextGo") && !!d.querySelector("#mapEntryBtn") && !d.querySelector("#myPathGo"));
  check("roadmap-en-gate-line (SUA v306 (b))", norm(app.textContent).indexOf("Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") >= 0);
  check("SUA 20/12 v308 G5: nhan sua 06:22 20/12: 10 Viet + 40 ky nang + 1 Tu vung (khong con 50 Viet); roadmap-en-band0-kept (v267 B-T5: bo buoc Phat am 44 am khoi Band 0, 12->11 buoc; SUA 19/12 v308: 11 -> 51 buoc do Đợt A mở rộng Band 0; banner 0/58, 10 Viết + 40 kỹ năng + 1 Từ vựng)", (function () { const det = d.querySelector("[data-lazy-band0]"); if (!det) return false; if (!det.open) { det.open = true; det.dispatchEvent(new w.Event("toggle")); } return true; })() && d.querySelectorAll('[data-ch-steps="Band 0"] .step-row').length === 51 && d.querySelectorAll('#roadmapBox [data-step]').length === 7 && norm(app.textContent).indexOf("0/58 bước (7 mở đầu · 10 Viết + 40 kỹ năng + 1 Từ vựng Band 0)") >= 0,
    "Band0 step-rows=" + d.querySelectorAll('[data-ch-steps="Band 0"] .step-row').length + " (v267: 11, khong lap buoc Phat am)");

  // ---- Hub Trò chơi ----
  await go("state.track='en'; go('games')");
  check("games-G0", !!d.querySelector("#gamesNextCard"));
  check("games-G1-G2", !!d.querySelector("#gamesG1") && !!d.querySelector("#gamesG2"));
  check("games-G2-open-G1-closed", !!d.querySelector("#gamesG2").open && !d.querySelector("#gamesG1").open);
  /* SUA 13/12 v299 (E3 QT-34): Rong Lua chi con 1 cua vao o hero G0; G1 chi con Giai Do. */
  check("games-ronglua-only-hero-G0", (function () {
    const all = d.querySelectorAll('[data-g71game="ronglua"]');
    const g0 = d.querySelector("#gamesNextCard");
    const g1 = d.querySelector("#gamesG1");
    return all.length === 1 && !!g0 && !!g0.querySelector('[data-g71game="ronglua"]')
      && !!g1 && g1.querySelectorAll("[data-g71game]").length === 1
      && g1.querySelector("[data-g71game]").getAttribute("data-g71game") === "giaido";
  })(), "Rong Lua chi o G0, G1 chi Giai Do");
  /* SUA v304 MERGE: link #gamesGuideLink DA GO (S3 go G12 khoi Tro giup, luat game nay o #gamesRules trong tab Tro choi). */
  check("games-guide-link", !d.querySelector("#gamesGuideLink") && !!d.querySelector("#gamesRules"));

  // ---- Hướng dẫn ----
  await go("state.track='en'; go('guide')");
  const guideSecs = Array.prototype.slice.call(app.querySelectorAll("details.guide-sec"));
  const guideIds = guideSecs.map(function (el) { return el.id; });
  check("guide-count-5 (SUA v304 S3: Tro giup con dung 5 muc; guideGames/guideStandards/guideSources/guidePass/guideWhy/guideVocab/guideTerms da go/gop)", guideSecs.length === 5 && JSON.stringify(guideIds) === JSON.stringify(["guideStart", "guideHow", "guideReview", "guideScore", "guideAccount"]), "n=" + guideSecs.length + " ids=" + guideIds.join(","));
  check("guide-games-last (SUA v304 S3: muc cuoi la guideAccount; khong con guideGames)", guideSecs.length && guideSecs[guideSecs.length - 1].id === "guideAccount" && guideIds.indexOf("guideGames") < 0,
    "last=" + (guideSecs.length ? guideSecs[guideSecs.length - 1].id : "?"));
  check("guide-order-score-pass-terms (SUA v304 S3: guidePass GOP vao guideScore; thuat ngu GOP vao guideHow)", (function () {
    const gs = d.querySelector("#guideScore"), gh = d.querySelector("#guideHow");
    return guideIds.indexOf("guidePass") < 0 && guideIds.indexOf("guideTerms") < 0
      && !!gs && norm(gs.textContent).indexOf("Luật đạt") >= 0
      && !!gh && norm(gh.textContent).indexOf("Thuật ngữ") >= 0;
  })(), "ids=" + guideIds.join(","));

  // ---- Ôn tập EN (seed 1 lỗi đến hạn + 1 chưa đến hạn để kiểm gộp R1; seed 1 mốc thi thử để kiểm R3 mới) ----
  /* SUA 01/12 v269: k2 den han tuong doi (hom nay + 30 ngay) thay vi ngay co dinh 2026-12-01 — ngay co dinh den han dung 01/12/2026 lam mat nhom "Chua den han" (dueHard: due <= today). k1 giu ngay co dinh qua khu (luon den han). */
  const dueK2 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  await go("state.track='en'; state.hard={'k1':{q:'Câu mẫu đến hạn',options:['A','B'],a:0,why:'Vì A đúng',fails:2,due:'2026-11-01',kind:'quiz'},'k2':{q:'Câu mẫu chưa đến hạn',options:['A','B'],a:0,why:'Vì A đúng',fails:1,due:'" + dueK2 + "',kind:'quiz'}}; state.mockTests=[{milestone:'Band 0',date:'2026-11-20',listen:5.5,read:6,write:5.5,speak:6,overall:6}]; saveState(); go('review')");
  check("review-en-R1", !!d.querySelector("#reviewGrpHard"));
  check("review-en-R1-open", !!d.querySelector("#reviewGrpHard") && !!d.querySelector("#reviewGrpHard").open);
  check("review-en-R1-two-subgroups", (function () {
    const r1 = d.querySelector("#reviewGrpHard");
    if (!r1) return false;
    const t = norm(r1.textContent);
    return t.indexOf("Đến hạn") >= 0 && t.indexOf("Chưa đến hạn") >= 0;
  })());
  check("review-en-eval-kept (v267 D-S06: regroup GIU muc Danh gia qua trinh, khong stub; thu tu moi So loi sai -> The -> Phat am -> Cum da luu -> Danh gia -> Cai dat)", (function () {
    const ev = d.querySelector("#reviewGrpEval");
    if (!ev) return false;
    const t = norm(ev.textContent);
    if (t.indexOf("Nhiệm vụ thực chiến") < 0 || !d.querySelector("#reviewToPracticeBk")) return false;
    /* SUA 13/12 v299 (E4 QT-34): cum rong khong con placeholder nen cum co the vang mat — chi kiem thu tu TANG DAN giua cac cum CO MAT (khong bat buoc du ca 5). */
    const order = ["reviewGrpHard", "reviewGrpCards", "reviewGrpPron", "reviewGrpEval", "reviewGrpSettings"]
      .map(function (id) { return domIndexOf(d.querySelector("#" + id)); })
      .filter(function (v) { return v >= 0; });
    return order.length >= 2 && order.every(function (v, i) { return i === 0 || v > order[i - 1]; });
  })(), "eval=" + norm(d.querySelector("#reviewGrpEval") && d.querySelector("#reviewGrpEval").textContent).slice(0, 60));
  check("review-en-R3-mock-link (v267 D-04: bo stub reviewGrpMock; lich su thi thu THAT trong Danh gia qua trinh + nut Xem moc ve Ho so)", (function () {
    if (d.querySelector("#reviewGrpMock")) return false;
    const t = norm(app.textContent);
    return t.indexOf("Lịch sử thi thử") >= 0 && !!d.querySelector("#reviewToMineMock");
  })());
  const rmmBtn = d.querySelector("#reviewToMineMock");
  if (rmmBtn) { rmmBtn.click(); await sleep(60); }
  check("review-en-R3-mock-link-goes-to-mine", !!d.querySelector("#mineMock") && norm(d.querySelector("#mineMock").textContent).indexOf("Chặng Band 0 (2026-11-20)") >= 0, "mineMock=" + norm(d.querySelector("#mineMock") && d.querySelector("#mineMock").textContent).slice(0, 80));
  await go("state.track='en'; state.hard={}; saveState(); go('review')");
  check("review-en-R3-gone-empty (v267 D-04: het hard van khong hien lai stub Moc)", !d.querySelector("#reviewGrpMock"));

  // ---- Ôn tập ZH: video ôn thêm thành link, mốc chỉ link thật (v267 D-04/S-09) ----
  await go("state.track='zh'; go('review')");
  check("review-zh-video-is-link (v267 S-09: details Video on them doi thanh 1 dong link #reviewVideoLink sang Luyen tap)", (function () {
    const vl = d.querySelector("#reviewVideoLink");
    if (!vl) return false;
    const t = norm(vl.textContent);
    return t.indexOf("🎬 Video ôn thêm (HSK1 + HSK3) — xem ở tab Luyện tập →") === 0
      && !!vl.querySelector("button") && norm(vl.querySelector("button").textContent) === "Mở Luyện tập";
  })(), "link=" + norm(d.querySelector("#reviewVideoLink") && d.querySelector("#reviewVideoLink").textContent));
  const zhVidBtn = d.querySelector("#reviewVideoLink button");
  if (zhVidBtn) { zhVidBtn.click(); await sleep(60); }
  check("review-zh-video-link-goes-to-practice", !!d.querySelector("#app h2") && norm(d.querySelector("#app h2").textContent).indexOf("Luyện tập") === 0, "h2=" + norm(d.querySelector("#app h2") && d.querySelector("#app h2").textContent));
  await go("state.track='zh'; go('review')");
  check("review-zh-no-mock-stub (v267 D-04: bo stub 'Moc da thi thu' ca 4 track; ZH chua co moc that thi ghi ro + nut Xem moc ve Ho so)", norm(app.textContent).indexOf("Mốc đã thi thử") < 0 && norm(app.textContent).indexOf("Chưa có mốc thi thử nào") >= 0 && !!d.querySelector("#zhReviewToMineMock"));

  // ---- Của tôi ----
  await go("state.track='en'; state.hard={}; saveState(); go('mine')");
  check("mine-progress-open (SUA 13/12 v300 N6: nhom Tien trinh doi thanh #mineGrpNext 'Tôi đang ở đâu + học gì tiếp', mo san)", !!d.querySelector("#mineGrpNext") && !!d.querySelector("#mineGrpNext").open);
  /* SUA 22/12 v313 GD3 (muc 2): #mineGrpAccount + #mineGrpSupplement doi sang man Cai dat (mineSettings) — kiem o do. */
  await go("go('mineSettings')");
  check("mine-settings-renamed (SUA 22/12 v313 GD3 muc 2: #mineGrpAccount da bo — man Cai dat co h2 'Cài đặt & tài khoản' + the #accCard; truoc SUA 13/12 v300 N6: khong con #mineGrpSettings rieng — cai dat gom vao #mineGrpAccount 'Tài khoản & cài đặt')", (function () {
    const h2 = d.querySelector("#app h2");
    return !!h2 && norm(h2.textContent) === "Cài đặt & tài khoản" && !!d.querySelector("#accCard");
  })());
  check("mine-ai-path-split (SUA 22/12 v313 GD3 muc 2: #mineGrpAccount da bo — AI la 1 details '🤖 AI — Hỏi gia sư AI' tren man Cai dat (SUA 23/12 v315 W1-D doi nhan); truoc SUA 13/12 v300 N6: khong con #mineGrpAiPath rieng — AI gom thanh 1 details trong #mineGrpAccount)", (function () {
    return [...d.querySelectorAll("#app details")].some(function (el) { return norm((el.querySelector("summary") || {}).textContent).indexOf("Hỏi gia sư AI") >= 0; }); /* SUA 23/12 v315 W1-D: summary AI doi thanh "🤖 AI — Hỏi gia sư AI" (chu "Gia sư AI" viet hoa dau cau khong con khop) — do that tren DOM mineSettings: 3 details, [1] "🤖 AI — Hỏi gia sư AI" */
  })());
  /* Quay lai man Ho so hoc tap: #minePathLinkTop nam trong nhom Tien trinh (#mineGrpNext) o man mine. */
  await go("go('mine')");
  const plTop = d.querySelector("#minePathLinkTop");
  check("mine-path-link-top (v267 A5/C6: #minePathLinkBtn da xoa han, thay bang #minePathLinkTop o dau nhom Tien trinh)", !!plTop && norm(plTop.textContent) === "Xem lộ trình cá nhân →" && !d.querySelector("#minePathLinkBtn") && !d.querySelector("#ppCard"),
    "top=" + norm(plTop && plTop.textContent));
  if (plTop) { plTop.click(); await sleep(60); }
  check("mine-path-link-top-goes-to-mypath", !!d.querySelector("#app h2") && norm(d.querySelector("#app h2").textContent) === "Thế giới cấp độ",
    "S1: go('mypath') redirect sang roadmap — h2=" + norm(d.querySelector("#app h2") && d.querySelector("#app h2").textContent));
  await go("state.track='en'; go('mine')");
  check("mine-no-glossary-in-progress", norm(app.textContent).indexOf("Bảng chú giải") < 0);
  check("mine-intro-is-link (v267 D-08: bo mineIntroCard; link Xem lai trang gioi thieu cuoi Cai dat + Xem huong dan)", (function () {
    return !d.querySelector("details#mineIntroCard") && !d.querySelector("#mineIntroCard")
      && !!d.querySelector("#mineIntroLink") && norm(d.querySelector("#mineIntroLink").textContent) === "Xem lại màn chào mừng →" /* SUA 23/12 v315 W1-D MINE-02: index.html:13541 */
      && !!d.querySelector("#mineGuideLink") && norm(d.querySelector("#mineGuideLink").textContent) === "Xem hướng dẫn →";
  })());
  const mgL = d.querySelector("#mineGuideLink");
  if (mgL) { mgL.click(); await sleep(60); }
  check("mine-guide-link-goes-to-guide", !!d.querySelector("#guideStart"),
    "h2=" + norm(d.querySelector("#app h2") && d.querySelector("#app h2").textContent));
  await go("state.track='en'; go('mine')");
  const miL = d.querySelector("#mineIntroLink");
  if (miL) { miL.click(); await sleep(60); }
  check("mine-intro-link-goes-to-intro", !!d.querySelector("#app h2") && norm(d.querySelector("#app h2").textContent) === "Học ngoại ngữ từ đầu, đi từng bước một",
    "h2=" + norm(d.querySelector("#app h2") && d.querySelector("#app h2").textContent));
  const introEnter = d.querySelector("#introEnter");
  if (introEnter) { introEnter.click(); await sleep(60); }
  await go("state.track='en'; go('mineSettings')"); /* SUA 22/12 v313 GD3 (muc 2): #mineGrpSupplement doi sang man Cai dat. */
  check("mine-supplement-renamed", (function () {
    const s = d.querySelector("#mineGrpSupplement summary");
    return !!s && norm(s.textContent).indexOf("Nội dung của bạn") >= 0;
  })());

  // ---- Menu: thứ tự Bùi chốt 20:24 27/11 (v267 S-13: Hội thoại AI TRƯỚC Trò chơi) ----
  const navOrder = w.eval("HOME_NAV_MAP.map(function(e){return e.target+':'+e.kind;}).join(',')");
  check("menu-order", navOrder === "home:tab,roadmap:tab,practice:tab,review:tab,native:tab,games:tab,mine:tab,guide:tab", /* SUA v304 S1: bo tab Lo trinh ca nhan */
    navOrder);
  const tabOrder = Array.prototype.slice.call(d.querySelectorAll("#appSidebarNav .home-navbtn")).map(function (b) { return b.dataset.tab; }).join(",");
  check("tabbar-order", tabOrder === "home,roadmap,practice,review,native,games,mine,guide", tabOrder); /* SUA v304 S1: bo tab Lo trinh ca nhan */

  console.log("G1_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
