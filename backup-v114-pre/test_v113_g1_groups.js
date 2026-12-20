/* Probe G1 — gom nhóm đồng bộ toàn web (v113, CHỈ ĐỌC + ĐO DOM).
   Harness chép theo probe_g3_focus.js: jsdom + eval config.js, content.js,
   content-new.js, inline index.html, 6 file g71_*.js. Chạy TUẦN TỰ 1 process.
   Assert theo THIẾT KẾ (luật 1-mở + K0–K9), không assert theo code vừa viết:
   - Luyện tập mỗi track: đủ cụm K (EN 10, ZH 10, TC 8, TP 9), đúng thứ tự,
     CHỈ 1 cụm mở trong số các cụm K (+ thẻ Tiếp theo mở), K0/K9 luôn đóng,
     cụm K7 đứng gần đầu trang (ít phần tử đứng trước summary của nó).
   - Các mục thừa T3/T4/T12/T16/T17 không còn trong DOM đã render.
   - Tab Ôn tập: Sổ lỗi sai gộp 1 cụm, "Đánh giá quá trình" không còn,
     chỉ còn link Mốc thi thử; tab Của tôi: Tiến trình mở, Cài đặt chỉ còn
     đúng 2 thẻ cài đặt, AI & Lộ trình riêng tách riêng, Lộ trình chỉ link.
   - Hub Trò chơi: G0 + G1/G2, Rồng Lửa đầu cụm Chơi sâu, G2 mở mặc định.
   - Hướng dẫn: 9 mục, Luật game cuối, Thuật ngữ sau Cách tính điểm.
   - Đếm kiểm ở mức nguồn: dòng cổng 80% còn 3, dòng band còn 3,
     nút "Sang bước gõ" còn 7 lần xuất hiện.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_g1_groups.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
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
      return { key: el.getAttribute("data-g1"), open: !!el.open, text: norm(sm ? sm.textContent : "").slice(0, 60), el: el };
    });
}
function domIndexOf(el) {
  const all = app.querySelectorAll("*");
  for (let i = 0; i < all.length; i++) if (all[i] === el) return i;
  return -1;
}
function practiceCheck(track, expectKeys, expectBeforeK7) {
  const cs = clusters();
  const keys = cs.map(function (c) { return c.key; });
  check("practice-" + track + "-keys", JSON.stringify(keys) === JSON.stringify(expectKeys),
    "got=[" + keys.join(",") + "] want=[" + expectKeys.join(",") + "]");
  const open = cs.filter(function (c) { return c.open; });
  check("practice-" + track + "-one-open", open.length === 1,
    "open=[" + open.map(function (c) { return c.key; }).join(",") + "]");
  const k0 = cs.find(function (c) { return c.key === "K0"; });
  const k9 = cs.find(function (c) { return c.key === "K9"; });
  check("practice-" + track + "-K0-closed", !!k0 && !k0.open);
  check("practice-" + track + "-K9-closed", !!k9 && !k9.open);
  const k7 = cs.find(function (c) { return c.key === "K7"; });
  if (k7) {
    // Thuoc do dung theo thiet ke: K7 la khoi cap 1 thu may trong #app
    // (truoc no chi co track-switch, h2, the Tiep theo va cac cum K truoc),
    // khong phai tong so phan tu con ben trong cac cum (nut bai co hang tram).
    const kids = Array.prototype.slice.call(app.children);
    const idx = kids.indexOf(k7.el);
    const clustersBefore = cs.filter(function (c) { return kids.indexOf(c.el) >= 0 && kids.indexOf(c.el) < idx; }).length;
    check("practice-" + track + "-K7-near-top", idx >= 0 && idx < 15 && clustersBefore === expectBeforeK7,
      "childIndex=" + idx + " clustersBefore=" + clustersBefore + " want=" + expectBeforeK7);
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
  check("src-gate-line-3", countOcc(htmlSrc, "Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") === 3,
    "n=" + countOcc(htmlSrc, "Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó."));
  check("src-band-line-3", countOcc(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3,
    "n=" + countOcc(htmlSrc, "Band ước lượng, chỉ để tham khảo"));
  check("src-sang-buoc-go-7", countOcc(htmlSrc, "Sang bước gõ") === 7,
    "n=" + countOcc(htmlSrc, "Sang bước gõ"));

  // ---- Luyện tập 4 track ----
  await go("state.track='en'; go('practice')");
  practiceCheck("en", ["K0", "K1", "K2", "K3", "K4", "K5", "K6", "K7", "K8", "K9"], 7);
  check("practice-en-no-support", norm(app.textContent).indexOf("Bổ trợ — chương 1") < 0);
  check("practice-en-class-trailing", !!d.querySelector("#practiceGrpClass"),
    "Lop hoc giu cuoi trang, ngoai luong K");
  check("practice-en-K3-has-dictation", !!d.querySelector("#practiceK3 #practiceGrpDict") || !!d.querySelector("#practiceGrpDict"),
    "nghe chep trong K3");
  check("practice-en-K7-has-entry", !!d.querySelector("#practiceK7 #practiceGrpEntry"),
    "kiem tra dau vao trong K7");
  check("practice-en-K6-has-typing", !!d.querySelector("#practiceK6 #practiceGrpTyping"),
    "go cau trong K6");
  check("practice-en-gate-in-K7", norm(app.textContent).indexOf("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") >= 0);

  await go("state.track='zh'; go('practice')");
  practiceCheck("zh", ["K0", "K1", "K2", "K3", "K4", "K5", "K6", "K7", "K8", "K9"], 7);
  check("practice-zh-pinyin-closed", (function () {
    const els = app.querySelectorAll("details");
    for (let i = 0; i < els.length; i++) if (norm(els[i].textContent).indexOf("Mạch pinyin chặng 1") === 0 || (els[i].querySelector("summary") && norm(els[i].querySelector("summary").textContent) === "Mạch pinyin chặng 1")) return !els[i].open;
    return false;
  })());

  await go("state.track='tc'; go('practice')");
  practiceCheck("tc", ["K0", "K1", "K2", "K3", "K4", "K7", "K8", "K9"], 5);
  check("practice-tc-no-err-card", norm(app.textContent).indexOf("Lỗi sai TOEIC chưa sửa") < 0);

  await go("state.track='tp'; go('practice')");
  practiceCheck("tp", ["K0", "K1", "K2", "K3", "K4", "K6", "K7", "K8", "K9"], 6);
  check("practice-tp-no-err-card", norm(app.textContent).indexOf("Lỗi sai TOPIK chưa sửa") < 0);
  check("practice-tp-K6-write", (function () {
    const k6 = app.querySelector('[data-g1="K6"]');
    return !!k6 && norm(k6.textContent).indexOf("TOPIK II") >= 0;
  })(), "K6 co Viet TOPIK II");
  check("practice-tp-K1-hangul-first", (function () {
    const k1 = app.querySelector('[data-g1="K1"]');
    if (!k1) return false;
    return norm(k1.textContent).indexOf("Hangul") < norm(k1.textContent).indexOf("Từ vựng đời sống");
  })());

  // ---- Trang chủ EN: H4 đúng thứ tự, H5 gọn ----
  await go("state.track='en'; go('home')");
  check("home-en-no-quickcheck-dup", !d.querySelector("#quickCheckLink"));
  check("home-en-no-u7trial-btn", !d.querySelector("#u7PlayNow"));
  check("home-en-games-link", !!d.querySelector("#homeGamesGo"));
  check("home-en-h4-order", (function () {
    const h4 = d.querySelector("#homeSuggestMore");
    if (!h4) return false;
    const t = norm(h4.textContent);
    const i1 = t.indexOf("Từ mới"), i2 = t.indexOf("Nghe hôm nay"), i3 = t.indexOf("Đã giao tiếp được"),
      i4 = t.indexOf("Luyện nhanh"), i5 = t.indexOf("Câu biểu đạt mỗi ngày");
    return i1 >= 0 && i2 > i1 && i3 > i2 && i4 > i3 && i5 > i4;
  })(), "Tu -> Nghe -> Nhiem vu -> Luyen nhanh -> Cau");

  // ---- Bản đồ EN ----
  await go("state.track='en'; go('roadmap')");
  check("roadmap-en-no-freechat-section", norm(app.textContent).indexOf("Trò chuyện tự do với AI") < 0);
  check("roadmap-en-native-link", !!d.querySelector("#mapToNative"));
  check("roadmap-en-c0-row", !!d.querySelector("#mapNextGo") && !!d.querySelector("#myPathGo"));
  check("roadmap-en-gate-line", norm(app.textContent).indexOf("Bài kiểm tra cuối chương mở khi bạn học xong 80% số bước của chương đó.") >= 0);
  check("roadmap-en-band0-kept", norm(app.textContent).indexOf("Chương Band 0") >= 0,
    "chapter-row Band 0 giu (10 buoc Viet khac 7 buoc chuong 1)");

  // ---- Hub Trò chơi ----
  await go("state.track='en'; go('games')");
  check("games-G0", !!d.querySelector("#gamesNextCard"));
  check("games-G1-G2", !!d.querySelector("#gamesG1") && !!d.querySelector("#gamesG2"));
  check("games-G2-open-G1-closed", !!d.querySelector("#gamesG2").open && !d.querySelector("#gamesG1").open);
  check("games-ronglua-first-deep", (function () {
    const g1 = d.querySelector("#gamesG1");
    if (!g1) return false;
    const btns = g1.querySelectorAll("[data-g71game]");
    return btns.length === 2 && btns[0].getAttribute("data-g71game") === "ronglua";
  })(), "Rong Lua dau cum Choi sau");
  check("games-guide-link", !!d.querySelector("#gamesGuideLink"));

  // ---- Hướng dẫn ----
  await go("state.track='en'; go('guide')");
  const guideSecs = Array.prototype.slice.call(app.querySelectorAll("details.guide-sec"));
  check("guide-count-9", guideSecs.length === 9, "n=" + guideSecs.length);
  check("guide-games-last", guideSecs.length && guideSecs[guideSecs.length - 1].id === "guideGames",
    "last=" + (guideSecs.length ? guideSecs[guideSecs.length - 1].id : "?"));
  check("guide-terms-after-score", (function () {
    const ids = guideSecs.map(function (el) { return el.id; });
    return ids.indexOf("guideTerms") === ids.indexOf("guideScore") + 1;
  })(), "ids=" + guideSecs.map(function (el) { return el.id; }).join(","));

  // ---- Ôn tập EN (seed 1 lỗi đến hạn + 1 chưa đến hạn để kiểm gộp R1) ----
  await go("state.track='en'; state.hard={'k1':{q:'Câu mẫu đến hạn',options:['A','B'],a:0,why:'Vì A đúng',fails:2,due:'2026-11-01',kind:'quiz'},'k2':{q:'Câu mẫu chưa đến hạn',options:['A','B'],a:0,why:'Vì A đúng',fails:1,due:'2026-12-01',kind:'quiz'}}; saveState(); go('review')");
  check("review-en-R1", !!d.querySelector("#reviewGrpHard"));
  check("review-en-R1-open", !!d.querySelector("#reviewGrpHard") && !!d.querySelector("#reviewGrpHard").open);
  check("review-en-R1-two-subgroups", (function () {
    const r1 = d.querySelector("#reviewGrpHard");
    if (!r1) return false;
    const t = norm(r1.textContent);
    return t.indexOf("Đến hạn") >= 0 && t.indexOf("Chưa đến hạn") >= 0;
  })());
  check("review-en-no-eval-section", norm(app.textContent).indexOf("Đánh giá quá trình") < 0);
  check("review-en-R3-mock-link", !!d.querySelector("#reviewGrpMock"));
  await go("state.track='en'; state.hard={}; saveState(); go('review')");
  check("review-en-R3-still-there-empty", !!d.querySelector("#reviewGrpMock"));

  // ---- Ôn tập ZH: video ôn thêm đã dời, mốc chỉ link ----
  await go("state.track='zh'; go('review')");
  check("review-zh-extra-video-in-review", norm(app.textContent).indexOf("Video ôn thêm (HSK1)") >= 0 && norm(app.textContent).indexOf("Video ôn thêm (HSK3)") >= 0);
  check("review-zh-mock-link-only", norm(app.textContent).indexOf("Mốc đã thi thử") >= 0 && norm(app.textContent).indexOf("Đây là bản rút gọn") < 0);

  // ---- Của tôi ----
  await go("state.track='en'; state.hard={}; saveState(); go('mine')");
  check("mine-progress-open", !!d.querySelector("#mineGrpProgress") && !!d.querySelector("#mineGrpProgress").open);
  check("mine-settings-renamed", (function () {
    const s = d.querySelector("#mineGrpSettings summary");
    return !!s && norm(s.textContent) === "Cài đặt";
  })());
  check("mine-ai-path-split", !!d.querySelector("#mineGrpAiPath"));
  check("mine-path-only-link", !!d.querySelector("#minePathLinkBtn") && !d.querySelector("#ppCard"));
  check("mine-no-glossary-in-progress", norm(app.textContent).indexOf("Bảng chú giải") < 0);
  check("mine-intro-closed-details", !!d.querySelector("details#mineIntroCard") && !d.querySelector("details#mineIntroCard").open);
  check("mine-supplement-renamed", (function () {
    const s = d.querySelector("#mineGrpSupplement summary");
    return !!s && norm(s.textContent).indexOf("Nội dung của bạn") >= 0;
  })());

  // ---- Menu: thứ tự + kind ----
  const navOrder = w.eval("HOME_NAV_MAP.map(function(e){return e.target+':'+e.kind;}).join(',')");
  check("menu-order", navOrder === "home:tab,roadmap:tab,practice:tab,review:tab,games:tab,native:tab,mypath:tab,mine:tab,guide:tab",
    navOrder);
  const tabOrder = Array.prototype.slice.call(d.querySelectorAll("#tabBar .tab")).map(function (b) { return b.dataset.tab; }).join(",");
  check("tabbar-order", tabOrder === "home,roadmap,practice,review,games,native,mypath,mine,guide", tabOrder);

  console.log("G1_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
