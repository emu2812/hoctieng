/* Probe cân đối bố cục v68 — luật Bùi 20:17 04/11: mọi trang phải đủ hết,
   không ô trống, không khối thiếu, không thừa tràn.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_balance_v68.js
   Kiểm tra: (A) GỠ GAME 04/11: không còn tab Giải trí, lưới game, script game;
   (B) workspace gắn class body ẩn panel phụ + nới lưới, bài thường giữ panel;
   (C) GỠ GAME 04/11: không còn runner 3D, nút Thoát game, overlay r3dWorld;
   (D) GỠ GAME 04/11: không còn Bắn từ rơi, CSS .ts-world; (E) mô phỏng
   auto-placement của CSS grid cho trang chủ ZH (cả fresh và returning)
   và khẳng định không còn hàng lẻ trước tile full-width; EN đã bỏ lưới
   ở v84 nên chỉ kiểm màn đầu sạch (hero + details đóng sẵn).
   jsdom không tính layout thật nên (E) khẳng định bằng mô phỏng placement,
   kiểm mắt trên bản render thật vẫn là chuẩn cuối. v84: trang chủ EN đã bỏ
   lưới bento (màn đầu chỉ hero + details đóng sẵn) nên mô phỏng placement
   chỉ còn áp cho ZH. Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function loadFullWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  w.eval("state.track = 'en'; state.trackChosen = true; saveState();");
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }

/* ---------- A. GỠ GAME 04/11 (lệnh Bùi 21:51): tab Giải trí + lưới game đã gỡ ---------- */
{
  const w = loadFullWindow();
  check("A1 không còn CSS lưới Giải trí .ent-grid", !htmlSrc.includes(".ent-grid"));
  check("A2 không còn CSS thẻ game .ent-card/.ent-img", !htmlSrc.includes(".ent-card") && !htmlSrc.includes(".ent-img"));
  check("A3 không còn thẻ script game nào (5 file game + town3d)", !/src="(word_adventure|language_quest|coop_room|runner3d|type_shooter|town3d)\.js"/.test(htmlSrc));
  check("A4 không còn GAME_WORLD_TYPES / isGameWorldLesson", !htmlSrc.includes("GAME_WORLD_TYPES") && !htmlSrc.includes("isGameWorldLesson"));
  check("A5 DOM không còn lưới game #entGameGrid", !q(w, "#entGameGrid"));
  check("A6 DOM không còn hàng lọc #entFilterRow", !q(w, "#entFilterRow"));
  check("A7 DOM không còn nút lọc [data-entfilter]", qa(w, "[data-entfilter]").length === 0);
  check("A8 nav không còn tab Giải trí", !q(w, '.tab[data-tab="entertainment"]'));
  check("A9 v71: đúng 1 mục Trò chơi ở sidebar (HOME_NAV_MAP trỏ games) (v113 G1: them nut #homeGamesGo o Xem them trang chu, khong tinh vao sidebar)", (htmlSrc.match(/label: "🎮 Trò chơi", target: "games"/g) || []).length === 1 && htmlSrc.includes('target: "games"') && !htmlSrc.includes('target: "entertainment"'));
}

/* ---------- B. Workspace: ẩn panel phụ, nới lưới; bài thường giữ nguyên ---------- */
{
  const w = loadFullWindow();
  w.eval("go('home')");
  w.eval("openLesson({type:'workspace'})");
  check("B1 mở workspace thì body có class workspace-open", w.document.body.classList.contains("workspace-open"));
  check("B2 workspace vẫn có panel .bento-side trong DOM (chỉ CSS ẩn, không xóa)", !!q(w, "#app .bento-side"));
  check("B3 CSS workspace nới lưới bài học thành 1 cột full-width",
    htmlSrc.includes("body.workspace-open #app.lesson-view:has(>.lesson-main){grid-template-columns:minmax(0,1fr)}"));
  check("B4 CSS workspace ẩn panel phụ", htmlSrc.includes("body.workspace-open #app.lesson-view:has(>.lesson-main)>.bento-side{display:none}"));
  check("B5 CSS bài thường vẫn giữ panel phụ (luật gốc còn nguyên, override chỉ gắn workspace-open)",
    htmlSrc.includes("#app.lesson-view:has(>.lesson-main)>.bento-side{display:block"));
  w.eval("backFromLesson()");
  check("B6 thoát workspace thì class workspace-open bị gỡ", !w.document.body.classList.contains("workspace-open"));
}

/* ---------- C. GỠ GAME 04/11: runner 3D + nút Thoát game đã gỡ ---------- */
{
  check("C1 không còn thẻ script runner3d.js", !htmlSrc.includes('src="runner3d.js"'));
  check("C2 không còn nhánh dispatch runner3d", !htmlSrc.includes("runner3d"));
  check("C3 không còn nút Thoát game #gameWorldExit", !htmlSrc.includes("gameWorldExit"));
  check("C4 không còn overlay runner r3dWorld", !htmlSrc.includes("r3dWorld"));
  check("C5 không còn chuỗi Phố 3D / Chạy 3D trong index.html", !htmlSrc.includes("Phố 3D") && !htmlSrc.includes("Chạy 3D"));
}

/* ---------- D. GỠ GAME 04/11: Bắn từ rơi + CSS .ts-world đã gỡ ---------- */
{
  check("D1 không còn thẻ script type_shooter.js", !htmlSrc.includes('src="type_shooter.js"'));
  check("D2 không còn CSS .ts-world", !htmlSrc.includes(".ts-world"));
  check("D3 không còn chuỗi Bắn từ rơi / typeshooter trong index.html", !htmlSrc.includes("Bắn từ rơi") && !htmlSrc.includes("typeshooter"));
}

/* ---------- E. Mô phỏng auto-placement CSS grid cho trang chủ ---------- */
/* v84: hub EN không còn lưới bento nữa nên nhánh isEnHub dưới đây không còn
   đường gọi — giữ lại để khỏi vỡ hàm khi gọi với isEnHub=true. */
function tileSpec(el, isEnHub) {
  const c = el.classList;
  if (isEnHub) {
    /* v82: hub EN desktop — cột chính trái (cột 1-2) + ray phải (cột 3-4). */
    if (c.contains("bento-hero")) return { id: "hero", cs: 2, rs: 1, fc: 1, fr: 1 };
    if (c.contains("bento-progress")) return { id: "progress", cs: 2, rs: 1, fc: 3, fr: 4 };
    if (c.contains("bento-wide")) return { id: "wide", cs: 2, rs: 1 };
    if (c.contains("bento-today")) return { id: "today", cs: 2, rs: 1, fc: 1, fr: 2 };
    if (c.contains("bento-type")) return { id: "type", cs: 2, rs: 1, fc: 3, fr: 1 };
    if (c.contains("bento-ms")) return { id: "ms", cs: 2, rs: 1, fc: 3, fr: 2 };
    if (c.contains("bento-u8")) return { id: "u8", cs: 2, rs: 1, fc: 3, fr: 3 };
    return { id: el.id || "tile", cs: 1, rs: 1 };
  }
  if (c.contains("bento-hero")) return { id: "hero", cs: 2, rs: 2 };
  if (c.contains("bento-wide")) return { id: "wide", cs: 4, rs: 1 };
  if (c.contains("bento-today")) return { id: "today", cs: 1, rs: 1, fc: 3, fr: 1 };
  if (c.contains("bento-type")) return { id: "type", cs: 1, rs: 1, fc: 4, fr: 1 };
  if (c.contains("bento-ms")) return { id: "ms", cs: 1, rs: 1, fc: 3, fr: 2 };
  if (c.contains("bento-u8")) return { id: "u8", cs: 1, rs: 1, fc: 4, fr: 2 };
  return { id: el.id || "tile", cs: 1, rs: 1 };
}
function simulate(tiles, cols) {
  /* Mô phỏng đơn giản hoá đúng cho các lưới này: tile fixed đặt trước, tile
     auto quét hàng-major từ hàng 1 tìm chỗ vừa span (hero 2×2 đầu tiên). */
  const grid = {};
  function free(r, c, cs, rs) { for (let rr = r; rr < r + rs; rr++) for (let cc = c; cc < c + cs; cc++) if (grid[rr + "," + cc]) return false; return true; }
  function place(t, r, c) { for (let rr = r; rr < r + t.rs; rr++) for (let cc = c; cc < c + t.cs; cc++) grid[rr + "," + cc] = t.id; t.row = r; t.col = c; }
  tiles.forEach(t => { if (t.fc) place(t, t.fr, t.fc); });
  tiles.forEach(t => {
    if (t.fc) return;
    let r = 1, placed = false;
    while (!placed) {
      for (let c = 1; c + t.cs - 1 <= cols; c++) { if (free(r, c, t.cs, t.rs)) { place(t, r, c); placed = true; break; } }
      if (!placed) r++;
    }
  });
  return grid;
}
function assertNoPartialBeforeWide(name, w) {
  const hub = q(w, ".bento-hub");
  const isEnHub = !!(hub && hub.classList.contains("bento-hub-en"));
  const tiles = qa(w, ".bento-hub > .bento-tile").map(function (el) { return tileSpec(el, isEnHub); });
  const grid = simulate(tiles, 4);
  const wideRows = tiles.filter(t => t.id === "wide").map(t => t.row);
  let ok = wideRows.length > 0;
  let detail = "";
  wideRows.forEach(wr => {
    for (let r = 1; r < wr; r++) for (let c = 1; c <= 4; c++) {
      if (!grid[r + "," + c]) { ok = false; detail += " trống r" + r + "c" + c + ";"; }
    }
  });
  check(name, ok, "tiles=" + tiles.map(t => t.id + "@" + (t.row || "?") + "," + (t.col || "?")).join(" ") + detail);
  return tiles;
}
{
  /* v84: trang chủ EN không còn lưới bento — màn đầu chỉ hero + details đóng
     sẵn; mô phỏng placement lưới không còn áp dụng cho EN. */
  const w1 = loadFullWindow();
  w1.eval("go('home')");
  check("E1 trang chủ EN fresh: không lưới bento, hero + details đóng sẵn",
    !q(w1, ".bento-hub") && !!q(w1, ".home-clean > .home-hero") &&
    [...(q(w1, ".home-clean") || { children: [] }).children].slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; }));
  check("E2 EN fresh có đủ hero + đường đi + gợi ý trong details",
    !!q(w1, "#entryWelcome") && !!q(w1, "#homePathMore #homePath") && !!q(w1, "#homeSuggestMore #u8DailyPhrase"));
  const w2 = loadFullWindow();
  w2.eval("state.entrySkipped = true; saveState(); go('home')");
  check("E3 trang chủ EN returning: không lưới bento, hero là việc tiếp theo duy nhất",
    !q(w2, ".bento-hub") && !!q(w2, "#nextCard") && qa(w2, ".home-clean > .home-hero .btn-primary").length === 1);
}
{
  /* v92: trang chủ ZH cùng khung v84 EN — không còn lưới bento nên mô phỏng
     placement lưới không còn áp dụng; đóng băng chuỗi + đăng nhập vào trong
     "Xem thêm" như EN (không còn tile riêng). */
  const w3 = loadFullWindow();
  w3.eval("state.track = 'zh'; state.zhEntrySkipped = false; state.zhEntryPlaced = false; state.zhDone = {}; state.zhPos = {}; state.zhPhDone = {}; saveState(); go('home')");
  check("E4 trang chủ ZH fresh: không lưới bento, hero + details đóng sẵn",
    !q(w3, ".bento-hub") && !!q(w3, ".home-clean > .home-hero") && !!q(w3, "#zhEntryWelcome") &&
    [...(q(w3, ".home-clean") || { children: [] }).children].slice(1).every(function (el) { return el.tagName === "DETAILS" && el.open === false; }));
  check("E5 ZH fresh: đóng băng + đăng nhập nằm TRONG Xem thêm, không còn tile riêng",
    !q(w3, "#zhHomeFreeze") && !q(w3, "#zhHomeAccount") &&
    (q(w3, "#homeMore") || { textContent: "" }).textContent.includes("Đóng băng chuỗi") &&
    !!q(w3, "#homeMore #zhLoginLink"));
  check("E6 ZH fresh: số lượt đóng băng chỉ xuất hiện 1 lần (không lặp nội dung)",
    (w3.document.querySelector("#app").textContent.match(/còn \d+ lượt/g) || []).length === 1);
  const w4 = loadFullWindow();
  w4.eval("state.track = 'zh'; state.zhEntrySkipped = true; saveState(); go('home')");
  check("E7 trang chủ ZH returning: không lưới bento, hero là việc tiếp theo duy nhất",
    !q(w4, ".bento-hub") && !!q(w4, "#zhNextCard") && qa(w4, ".home-clean > .home-hero .btn-primary").length === 1);
  check("E8 ZH returning: không còn tile đóng băng/tài khoản riêng",
    !q(w4, "#zhHomeFreeze") && !q(w4, "#zhHomeAccount"));
  check("E9 ZH returning: Xem thêm CÓ đoạn đóng băng (như EN, đã dời vào trong)",
    (q(w4, "#homeMore") || { textContent: "" }).textContent.includes("Đóng băng chuỗi"));
  check("E10 ZH: Xem thêm là details cuối cùng, đoạn đóng băng đứng sau nút bản đồ (cả 2 trạng thái)", (function () {
    function ok(w) {
      const kids = [...(q(w, ".home-clean") || { children: [] }).children];
      const more = q(w, "#homeMore");
      if (!more || kids[kids.length - 1] !== more) return false;
      const t = more.textContent || "";
      return t.indexOf("Xem toàn bộ bản đồ 6 chặng") >= 0 &&
        t.indexOf("Đóng băng chuỗi") > t.indexOf("Xem toàn bộ bản đồ 6 chặng");
    }
    return ok(w3) && ok(w4);
  })());
}

console.log("\nTỔNG BALANCE v68: " + pass + " PASS / " + fail + " FAIL");
if (fail) { console.log("Failures: " + failures.join(", ")); process.exit(1); }
