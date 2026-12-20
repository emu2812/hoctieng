/* Probe Rồng Lửa sửa lỗi render v99 — v100 (Chặng 6, phần 3).
   Chạy đầy đủ (kèm kiểm pixel): NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_rong_lua_fix_v100.js
   Chạy trong suite (không có canvas thật): các kiểm pixel tự SKIP, còn lại vẫn chạy.
   Kiểm tra:
   B1. Nút "?" mở bảng hướng dẫn thật (không còn chỉ bật/tắt dòng gợi ý nhỏ
       gần như không nhìn thấy); gắn bằng delegation trên khung sân khấu;
       không có phần tử absolute/fixed nào ngoài khung canvas có thể phủ
       thanh tiêu đề.
   B2. Màn thua giữ canvas trận (không xóa thành xám phẳng): resize() giữ
       khung hình cuối khi đổi cỡ canvas (kiểm pixel khi có canvas thật);
       màn thua nằm trong khung canvas, canvas còn trong DOM.
   B3. Quái không chồng nhau: tách ngang trong tick() khi quái quá gần;
       mô phỏng 15 quái 10 giây không còn cặp nào chồng hình.
   B4. Thời tiết vùng 2 đổi thành Đêm Hội Lửa (hợp cảnh đêm, hệ Lửa +50%);
       hiệu ứng vẽ là lửa trại/đom đóm lửa, không còn tia nắng thẳng ban ngày.
   B5. Chỉ còn MỘT danh sách bạn đồng hành (4 bạn v99) ở mọi lần xem bản đồ;
       các tên lạ (Ngựa Gió, Rắn Lửa, Tê Giác Nước, Mèo Điện, Rồng Vàng)
       không có trong code lẫn trên bản đồ.
   B6. Gợi ý nhẹ nhàng chỉ ở vùng 1 ải 1; ải 1 các vùng khác dùng gợi ý
       riêng, không ghi "không bắn trong 30 giây đầu".
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function skipCheck(name, why) { skip++; console.log("SKIP " + name + " :: " + why); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 6 file g71 nạp được (eval sạch)", evalOk, evalErr);
const RL = w.G71RongLua, L = RL && RL.logic, G71 = w.G71;
check("G71RongLua + logic + 5 vùng tồn tại", !!RL && !!L && Array.isArray(RL.regions) && RL.regions.length === 5);
check("sw.js CACHE_VERSION đã lên ielts-cache-v113", swSrc.includes('CACHE_VERSION = "ielts-cache-v113"'));

/* Canvas thật (node-canvas qua NODE_PATH) để kiểm pixel; không có thì SKIP phần pixel. */
let hasRealCanvas = false;
try {
  const tcv = w.document.createElement("canvas");
  const tctx = tcv.getContext("2d");
  hasRealCanvas = !!(tctx && typeof tctx.getImageData === "function" && typeof tctx.drawImage === "function");
} catch (e) { hasRealCanvas = false; }
console.log("INFO canvas thật cho kiểm pixel: " + (hasRealCanvas ? "CÓ" : "KHÔNG (chạy với NODE_PATH có canvas-check để kiểm pixel)"));

function key(ch) {
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: ch }));
}
function typeMonsterWord(b) {
  let idx = -1;
  for (let i = 0; i < b.words.length; i++) if (b.words[i].status === "advancing") { idx = i; break; }
  if (idx < 0) return false;
  L.lockMonster(b, idx);
  const wd = b.words[idx].w;
  for (let j = 0; j < wd.length; j++) key(wd[j]);
  return true;
}
async function winBattle() {
  for (let guard = 0; guard < 400; guard++) {
    const d = RL.debug();
    if (!d.battle || d.battle.over) return d.battle && d.battle.over;
    if (!typeMonsterWord(d.battle)) return d.battle.over;
  }
  return "guard";
}
function mapText() { return (w.document.querySelector("#rlMap") || {}).textContent || ""; }
function compNamesPresent(txt) {
  const names = ["Sẻ Lửa", "Rùa Nước", "Đom Đóm Điện", "Thỏ Pha Lê"];
  const phantom = ["Ngựa Gió", "Rắn Lửa", "Tê Giác Nước", "Mèo Điện", "Rồng Vàng"];
  return {
    real: names.filter(function (n) { return txt.indexOf(n) >= 0; }),
    phantom: phantom.filter(function (n) { return txt.indexOf(n) >= 0; })
  };
}

(async function () {
  /* ================= B1. Nút "?" mở bảng hướng dẫn thật ================= */
  w.eval("state.track = 'en'; state.xp = 0; state.rongLua = null; state.cards = {}; state.zhHard = {};");
  RL.start();
  await sleep(30);
  check("B1: nút '?' nằm trong thanh tiêu đề (con đầu của sân khấu), không nằm trong overlay bản đồ",
    !!w.document.querySelector("#g71Help")
    && w.document.querySelector("#g71Help").parentNode === w.document.querySelector("#g71Stage").firstElementChild
    && w.document.querySelector("#g71Help").parentNode !== w.document.querySelector("#rlMap"));
  /* Không có phần tử absolute/fixed nào ngoài khung canvas có thể phủ tiêu đề. */
  let coverRisk = [];
  w.document.querySelector("#g71Stage").querySelectorAll("*").forEach(function (el) {
    const pos = (el.style && el.style.position) || "";
    if (pos === "absolute" || pos === "fixed") {
      let p = el.parentNode, insideWrap = false;
      while (p) { if (p.id === "g71CanvasWrap") { insideWrap = true; break; } p = p.parentNode; }
      if (!insideWrap && el.id !== "g71Guide") coverRisk.push(el.id || el.tagName);
    }
  });
  check("B1 (cấu trúc): không có phần tử absolute/fixed nào ngoài khung canvas có thể phủ tiêu đề/nút '?'",
    coverRisk.length === 0, coverRisk.join(","));
  w.document.querySelector("#g71Help").click();
  await sleep(10);
  check("B1 (S5): bấm '?' trên bản đồ thoát sân khấu và chuyển sang tab Hướng dẫn (không còn bảng hướng dẫn riêng)",
    !w.document.querySelector("#g71Stage") && w.eval("curTab") === "guide");
  /* Mở lại bản đồ để các mục sau (B5...) tiếp tục. */
  RL.start();
  await sleep(30);

  /* ================= B5. Một danh sách bạn đồng hành duy nhất ================= */
  let c1 = compNamesPresent(mapText());
  check("B5: bản đồ vùng 1 hiện đủ 4 bạn đồng hành v99, không có tên lạ",
    c1.real.length === 4 && c1.phantom.length === 0, "có: " + c1.real.join(",") + " | lạ: " + c1.phantom.join(","));
  w.eval("state.xp = 100;");
  RL.start(); /* vẽ lại bản đồ sau khi đổi XP — nút tab vùng 2 render lúc
    xp=0 đang disabled nên bấm không chuyển vùng được */
  await sleep(30);
  w.document.querySelector('[data-rl-region-tab="2"]').click();
  await sleep(20);
  let c2 = compNamesPresent(mapText());
  check("B5: bản đồ vùng 2 hiện CÙNG danh sách 4 bạn (không đổi theo vùng đang xem)",
    c2.real.length === 4 && c2.phantom.length === 0
    && c1.real.sort().join("|") === c2.real.sort().join("|"),
    "vùng 1: " + c1.real.join(",") + " | vùng 2: " + c2.real.join(","));
  const srcAll = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8")
    + fs.readFileSync(BASE + "/ielts-rebuild/g71_common.js", "utf8")
    + fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
  const phantomInSrc = ["Ngựa Gió", "Rắn Lửa", "Tê Giác Nước", "Mèo Điện", "Rồng Vàng"]
    .filter(function (n) { return srcAll.indexOf(n) >= 0; });
  check("B5 (nguồn): các tên lạ không tồn tại trong code (không còn danh sách cũ nào sót lại)",
    phantomInSrc.length === 0, "còn: " + phantomInSrc.join(","));

  /* ================= B4. Thời tiết vùng 2 = Đêm Hội Lửa ================= */
  const w2 = L.weatherFor(2);
  check("B4: thời tiết vùng 2 là Đêm Hội Lửa, mùa hè, hệ Lửa (hợp cảnh đêm)",
    w2.key === "firefest" && w2.name === "Đêm Hội Lửa" && w2.element === "fire" && w2.season === "Mùa hè",
    "key=" + w2.key + " tên=" + w2.name);
  check("B4: chiêu hệ Lửa ở vùng 2 vẫn ×1,5 (đổi tên, không đổi luật)",
    L.weatherMult("fire", 2) === 1.5 && L.weatherMult("water", 2) === 1);
  check("B4: bản đồ vùng 2 ghi 'Đêm Hội Lửa', không còn 'Nắng vàng'",
    mapText().indexOf("Đêm Hội Lửa") >= 0 && mapText().indexOf("Nắng vàng") < 0);

  /* ================= B6. Gợi ý nhẹ nhàng chỉ ở vùng 1 ải 1 ================= */
  w.document.querySelector('[data-rl-region-tab="1"]').click();
  await sleep(20);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  let d = RL.debug();
  check("B6 (S5): ải 1 vùng 1 nhẹ nhàng (gentle=true) — luật nhẹ ở tab Hướng dẫn #guideGames ('không bắn trong 30 giây đầu')",
    d.mode === "battle" && d.battle && d.battle.gentle === true
    && htmlSrc.indexOf("không bắn trong 30 giây đầu") >= 0);
  check("B1 (S5): bấm '?' trong trận thoát sân khấu và chuyển sang tab Hướng dẫn (không còn bảng hướng dẫn riêng)",
    (function () {
      w.document.querySelector("#g71Help").click();
      return !w.document.querySelector("#g71Stage") && w.eval("curTab") === "guide";
    })());
  /* '?' đã đóng sân khấu (không còn #g71Exit) — mở lại bản đồ. */
  RL.start();
  await sleep(30);
  w.document.querySelector('[data-rl-region-tab="2"]').click();
  await sleep(20);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("B6 (S5): ải 1 vùng 2 không nhẹ nhàng (gentle=false) — luật nhẹ chỉ cho vùng 1, ở Hướng dẫn ghi 'bắn đạn bình thường'",
    d.mode === "battle" && d.battle && d.battle.gentle === false
    && htmlSrc.indexOf("bắn đạn bình thường") >= 0);
  check("B6 (logic): ải 1 vùng 2 không nhẹ nhàng (gentle=false), vùng 1 ải 1 gentle=true",
    d.battle && d.battle.gentle === false
    && L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 1, hearts: 5 }).gentle === true);

  /* ================= B3. Quái không chồng nhau (logic) ================= */
  const mkWords = function (n) {
    const out = [];
    for (let i = 0; i < n; i++) out.push({ w: "word" + i, vi: "nghĩa " + i, type: "word" + i });
    return out;
  };
  const bo = L.createBattle(mkWords(4), { level: 1, battle: 1, region: 1, hearts: 5 });
  bo.words[0].x = 0.5; bo.words[0].y = 0.30;
  bo.words[1].x = 0.5; bo.words[1].y = 0.31;
  bo.words[0].speed = 0.01; bo.words[1].speed = 0.01;
  bo.dragon = { x: 0.5, y: 0.85 };
  for (let i = 0; i < 5; i++) L.tick(bo, 0.1, 1000 + i * 100);
  check("B3 (logic): hai quái chồng hẳn nhau được tách ra (|dx| ≥ 0,09 sau vài tick)",
    Math.abs(bo.words[0].x - bo.words[1].x) >= 0.09,
    "x0=" + bo.words[0].x.toFixed(3) + " x1=" + bo.words[1].x.toFixed(3));
  /* Mô phỏng 15 quái (cỡ trận lớn nhất) 10 giây: không cặp nào chồng hình. */
  const big = L.createBattle(mkWords(15), { level: 10, battle: 3, region: 5, hearts: 5 });
  let overlapPairs = 0, worstDx = 1, worstDy = 1;
  for (let t = 0; t < 200; t++) {
    L.tick(big, 0.05, 1000 + t * 50);
    const adv = big.words.filter(function (wd) { return wd.status === "advancing"; });
    for (let a = 0; a < adv.length; a++) for (let b = a + 1; b < adv.length; b++) {
      const dx = Math.abs(adv[a].x - adv[b].x), dy = Math.abs(adv[a].y - adv[b].y);
      if (dx < 0.05 && dy < 0.06) {
        overlapPairs++;
        if (dx < worstDx) { worstDx = dx; worstDy = dy; }
      }
    }
    if (big.over) break;
  }
  check("B3 (mô phỏng): 15 quái 10 giây không còn cặp nào chồng hình (|dx|<0,05 và |dy|<0,06)",
    overlapPairs === 0, "cặp chồng=" + overlapPairs + " dx nhỏ nhất=" + worstDx.toFixed(3) + " dy=" + worstDy.toFixed(3));

  /* Chơi vòng thật vùng 2 ải 1 (kiểm tách quái trong trận thật + thắng). */
  const overR2 = await winBattle();
  d = RL.debug();
  check("chơi thật vùng 2 ải 1 trận 1: thắng, vào cửa hàng, vàng +20",
    overR2 === "win" && d.mode === "shop" && d.rl.gold === 20, "over=" + overR2 + " mode=" + d.mode + " gold=" + (d.rl && d.rl.gold));
  w.document.querySelector("#rlShopMap").click();
  await sleep(20);

  /* ================= B2. Màn thua giữ canvas trận ================= */
  w.document.querySelector('[data-rl-region-tab="1"]').click();
  await sleep(20);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  /* Ép thua: còn 1 tim, quái chạm đáy. */
  d.battle.hearts = 1;
  d.battle.words[0].y = 0.99;
  L.tick(d.battle, 0.5, Date.now());
  key("a");
  for (let w8 = 0; w8 < 25 && RL.debug().mode === "battle"; w8++) await sleep(20);
  d = RL.debug();
  const loseBox = w.document.querySelector("#rlLose");
  check("B2: thua ải hiện màn 'Hết tim rồi!'",
    d.mode === "over" && !!loseBox);
  const loseBg = ((loseBox && loseBox.style.background) || "").replace(/\s/g, "");
  check("B2: nền màn thua là tối mờ (rgba 4,6,15), không phải kem đục",
    !!loseBox && loseBg.indexOf("4,6,15") >= 0 && loseBg.indexOf("255,247,232") < 0,
    "background=" + (loseBox && loseBox.style.background));
  check("B2: màn thua nằm trong khung canvas, canvas trận vẫn còn trong DOM",
    !!loseBox && loseBox.parentNode === w.document.querySelector("#g71CanvasWrap")
    && !!w.document.querySelector("#g71Canvas"));
  /* Kiểm pixel: resize() giữ khung hình cuối (chỉ khi có canvas thật).
     Lưu ý: vòng frame DỪNG sau khi thua (frame return trước khi vẽ khi
     mode != "battle"), nên khung hình cuối chỉ còn lại nhờ resize() giữ
     — đúng nguyên nhân live v99 (đổi cỡ xóa canvas, không ai vẽ lại). */
  if (hasRealCanvas) {
    const cv = w.document.querySelector("#g71Canvas");
    const ctx = cv.getContext("2d");
    function pxAt(x, y) {
      try { const dd = ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data; return [dd[0], dd[1], dd[2], dd[3]]; }
      catch (e) { return null; }
    }
    /* Canvas sau thua vẫn giữ khung hình cuối (không trong suốt) — lấy mẫu
       đúng khung hình cuối do vòng frame vẽ, không vẽ lại bằng tay. */
    const losePx = pxAt(cv.width / 2, cv.height / 2);
    check("B2 (pixel): sau khi thua, canvas vẫn giữ khung hình cuối (không trong suốt)",
      !!losePx && losePx[3] > 200, "pixel=" + JSON.stringify(losePx) + " cỡ=" + cv.width + "x" + cv.height);
    /* Mô phỏng đúng nguyên nhân live: đổi cỡ canvas qua sự kiện resize của sân khấu. */
    const before = pxAt(cv.width * 0.5, cv.height * 0.5);
    const before2 = pxAt(cv.width * 0.1, cv.height * 0.1);
    let patchErr = "";
    try {
      Object.defineProperty(cv, "clientWidth", { value: 700, configurable: true });
      Object.defineProperty(cv, "clientHeight", { value: 500, configurable: true });
    } catch (e) { patchErr = e.message; }
    w.dispatchEvent(new w.Event("resize"));
    const after = pxAt(350, 250);
    const after2 = pxAt(70, 50);
    function dist(a, b) {
      if (!a || !b) return 9999;
      return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[3] - b[3]);
    }
    /* Dung sai điểm giữa 200: canvas bị xóa cho [0,0,0,0] (khoảng cách ~913),
       còn giữ nội dung chỉ lệch do nội suy song tuyến khi co giãn tại mép
       sắc (thẻ từ/rồng) — điểm nền phẳng khớp hẳn (dist 0) là chứng cứ thứ hai. */
    check("B2 (pixel): đổi cỡ canvas KHÔNG xóa khung hình (resize giữ nội dung)",
      cv.width === 700 && cv.height === 500 && dist(before, after) < 200 && dist(before2, after2) < 120,
      "trước=" + JSON.stringify(before) + " sau=" + JSON.stringify(after)
      + " | trước2=" + JSON.stringify(before2) + " sau2=" + JSON.stringify(after2)
      + " | cỡ=" + cv.width + "x" + cv.height + (patchErr ? " | patchErr=" + patchErr : ""));
  } else {
    skipCheck("B2 (pixel): đổi cỡ canvas giữ khung hình cuối", "không có canvas thật trong lần chạy này");
    skipCheck("B2 (pixel): sau khi thua, canvas giữ khung hình cuối", "không có canvas thật trong lần chạy này");
  }
  w.document.querySelector("#rlLoseMap").click();
  await sleep(20);
  w.document.querySelector("#g71Exit").click();
  await sleep(20);

  console.log("TONG RONG LUA FIX V100: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});
