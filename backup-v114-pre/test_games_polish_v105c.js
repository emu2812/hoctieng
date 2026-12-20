/* Probe đợt v105c — vá sau kiểm render v105b (21:40–21:47 06/11) + 2 bổ sung
   của Bùi (màu Điện tím 21:48, bàn phím vẽ tự ẩn 21:56):
   (1) Luyện Gõ: thiên thạch chỉ vẽ khi hiện TRỌN dưới HUD (như viên từ
       v105b) — không còn nửa tảng đá khuất sau thanh thông tin;
   (2) Bắn Bong Bóng: nòng súng hàn vào thân bằng cổ súng ở mọi góc ngắm
       (trước đây nòng 13px chỉ chạm đế qua một điểm, ngắm chéo trông
       tách rời, có khe hở);
   (3) Màu hệ Điện sang tím #8B5CF6 (dark #6D28D9), nhất quán Đấu Bài +
       Rồng Lửa; Lửa/Nước giữ nguyên;
   (4) Luyện Gõ: bàn phím vẽ A–Z tự ẩn khi gõ phím chữ thật (desktop),
       nút "⌨️ Bàn phím" mở lại; cảm ứng không có bàn phím vẽ lẫn nút.
   Chạy đầy đủ (kèm kiểm pixel súng): NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105c.js
   Chạy trong suite (không có canvas thật): kiểm pixel súng tự SKIP.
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
const goSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_luyen_go.js", "utf8");
const bbSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_ban_bong_bong.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function skipCheck(name, why) { skip++; console.log("SKIP " + name + " :: " + why); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function makeStubCtx() {
  const calls = [];
  const ctx = {
    calls: calls,
    fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1, font: "", textAlign: "left",
    shadowColor: "", shadowBlur: 0, lineCap: "", lineJoin: "",
    createLinearGradient: function () { const g = { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; return g; },
    createRadialGradient: function () { const g = { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; return g; },
    fillRect: function (x, y, ww, hh) { calls.push(["fillRect", x, y, ww, hh, ctx.fillStyle]); },
    beginPath: function () {}, moveTo: function () {}, lineTo: function () {},
    arc: function () {}, arcTo: function () {},
    ellipse: function () {}, quadraticCurveTo: function () {}, closePath: function () {},
    fill: function () {}, stroke: function () {}, save: function () {}, restore: function () {},
    translate: function () {}, rotate: function () {}, scale: function () {},
    clearRect: function () {}, drawImage: function () {},
    fillText: function () {}, measureText: function (s) { return { width: String(s).length * 9 }; },
    setLineDash: function () {}
  };
  return ctx;
}
function makeDom(track, touch) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = function (q) {
    return { matches: !!touch && String(q).indexOf("coarse") >= 0, media: q,
      addListener: function () {}, removeListener: function () {},
      addEventListener: function () {}, removeEventListener: function () {} };
  };
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) {
    if (kind === "2d") return stub;
    return null;
  };
  let evalOk = true, evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalOk = false; evalErr = e.message; }
  if (evalOk) {
    try { w.eval("state.track = '" + track + "';"); } catch (e) { evalOk = false; evalErr = e.message; }
  }
  return { dom: dom, w: w, stub: stub, evalOk: evalOk, evalErr: evalErr };
}
function makeVisible(st, idx) {
  st.words.forEach(function (wd, i) { wd.y = (i === idx) ? 0.3 : -1; wd.x = 0.5; });
  st.rocks.length = 0; st.graceUntil = 0;
}
function firstLongWord(st, minLen) {
  for (let i = 0; i < st.words.length; i++) {
    const t = st.words[i].type || st.words[i].w;
    if (t.length >= minLen) return i;
  }
  return -1;
}
function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function hexHue(h) {
  const c = hexRgb(h).map(function (v) { return v / 255; });
  const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
  if (mx === mn) return 0;
  const d = mx - mn;
  let hue = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
  hue *= 60; if (hue < 0) hue += 360;
  return hue;
}
function hexLum(h) {
  const c = hexRgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function hexContrast(a, b) {
  const l1 = hexLum(a), l2 = hexLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

(async function () {
  /* ================= 0. Tĩnh + cache ================= */
  check("sw.js CACHE_VERSION đã lên ielts-cache-v113", swSrc.includes('CACHE_VERSION = "ielts-cache-v113"'));
  check("tĩnh: LOGIC.rockVisible + cổng vẽ thiên thạch có trong g71_luyen_go.js",
    goSrc.indexOf("rockVisible") >= 0 && goSrc.indexOf("LOGIC.rockVisible(st, rk, W, H)") >= 0);
  check("tĩnh: drawGun + cổ súng (colX/colY) có trong g71_ban_bong_bong.js",
    bbSrc.indexOf("function drawGun") >= 0 && bbSrc.indexOf("colX") >= 0 && bbSrc.indexOf("drawGun: drawGun") >= 0);
  check("tĩnh (S11): nút mở lại bàn phím vẽ (g71KbToggle + setKbVisible) ĐÃ BỎ — chỉ còn ô nhập thật",
    goSrc.indexOf("g71KbToggle") < 0 && goSrc.indexOf("setKbVisible") < 0 && goSrc.indexOf('id = "g71TypeInput"') >= 0);

  const d0 = makeDom("en", false);
  check("app + 6 file g71 nạp được (eval sạch)", d0.evalOk, d0.evalErr);
  const w = d0.w;
  const L = w.G71LuyenGo.logic;

  /* ================= A. Thiên thạch Luyện Gõ: chỉ vẽ khi hiện trọn ================= */
  check("A0: LOGIC.rockVisible tồn tại", typeof L.rockVisible === "function");
  if (typeof L.rockVisible === "function") {
    const stA = L.createState([{ w: "test", vi: "thử", type: "test" }], "test");
    stA.canvasW = 360; stA.canvasH = 500;
    const cases = [
      { rk: { y: 0.01, r: 0.03 }, note: "tâm 5px, r 10.8px" },
      { rk: { y: 0.05, r: 0.048 }, note: "tâm 25px, r 17.3px" },
      { rk: { y: 0.2, r: 0.028 }, note: "tâm 100px, r 10.1px" },
      { rk: { y: -0.05, r: 0.04 }, note: "tâm trên mép" }
    ];
    cases.forEach(function (c, i) {
      const expect = c.rk.y * 500 - c.rk.r * 360 * 1.15 - 2 >= 0;
      check("A1." + i + ": rockVisible khớp công thức hình học (" + c.note + " → " + (expect ? "hiện" : "chưa hiện") + ")",
        L.rockVisible(stA, c.rk, 360, 500) === expect);
    });
    check("A2: mặc định không truyền W/H vẫn dùng canvasW/H của trận",
      L.rockVisible(stA, { y: 0.2, r: 0.028 }) === L.rockVisible(stA, { y: 0.2, r: 0.028 }, 360, 500));
    const big = { y: 28 / 700, r: 0.048 }, big2 = { y: 70 / 700, r: 0.048 };
    check("A3: thiên thạch lớn trên màn rộng (1200×700): tâm 28px vẫn CHƯA hiện trọn (ngưỡng visY 28px chưa đủ)",
      L.rockVisible(stA, big, 1200, 700) === false);
    check("A4: thiên thạch lớn trên màn rộng: tâm 70px đã hiện trọn",
      L.rockVisible(stA, big2, 1200, 700) === true);
    /* Mô phỏng 120 giây: đá rơi thật, cổng vẽ chỉ cho đá hiện trọn qua. */
    const words60 = [];
    for (let i = 0; i < 60; i++) words60.push({ w: "w" + i, vi: "nghĩa " + i, type: "w" + i });
    const stS = L.createState(words60, "test");
    stS.canvasW = 360; stS.canvasH = 500; stS.hearts = 1000;
    let badVisible = 0, sawStraddle = false, sawTransition = false, rockSeen = 0;
    const wasHidden = new Set();
    let nowMs = 0;
    for (let step = 0; step < 2400 && !stS.over; step++) {
      nowMs += 50;
      L.tick(stS, 0.05, nowMs);
      stS.rocks.forEach(function (rk) {
        rockSeen++;
        const top = rk.y * 500 - rk.r * 360 * 1.15 - 2;
        const bot = rk.y * 500 + rk.r * 360 * 1.15;
        const vis = L.rockVisible(stS, rk, 360, 500);
        if (vis && top < 0) badVisible++;
        if (top < 0 && bot > 0) sawStraddle = true;
        if (!vis) wasHidden.add(rk);
        else if (wasHidden.has(rk)) sawTransition = true;
      });
    }
    check("A5: mô phỏng 120s có đá rơi qua cổng (" + rockSeen + " lượt đá)", rockSeen > 20, "rockSeen=" + rockSeen);
    check("A6: mô phỏng 120s — KHÔNG đá nào được vẽ khi chưa hiện trọn (top < 0)", badVisible === 0, "badVisible=" + badVisible);
    check("A7: mô phỏng 120s — có đá từng cắt nửa mép trên (cổng vẽ có tác dụng thật, không phải luôn ẩn)",
      sawStraddle, "sawStraddle=" + sawStraddle);
    check("A8: mô phỏng 120s — có đá chuyển từ chưa hiện sang hiện trọn (không kẹt ẩn)",
      sawTransition, "sawTransition=" + sawTransition);
  }

  /* ================= B. Nòng súng Bắn Bong Bóng: hàn vào thân ở mọi góc ================= */
  check("B0: G71BanBongBong.drawGun tồn tại (hàm vẽ súng thật, probe gọi trực tiếp)",
    w.G71BanBongBong && typeof w.G71BanBongBong.drawGun === "function");
  let Canvas = null;
  try { Canvas = require("canvas"); } catch (e) { Canvas = null; }
  if (!Canvas) {
    skipCheck("B1–B4 pixel súng (nối thân + đường tâm + rộng chỗ nối + đầu nòng)", "không có node-canvas (chạy với NODE_PATH có canvas-check để kiểm pixel)");
  } else if (w.G71BanBongBong && typeof w.G71BanBongBong.drawGun === "function") {
    const GUN = [[30, 27, 75], [245, 158, 11], [180, 83, 9], [255, 251, 235], [13, 148, 136]];
    function pxDist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])); }
    function isGunPx(px) { return GUN.some(function (g) { return pxDist(px, g) < 90; }); }
    const aims = [[-90, "thẳng lên"], [-45, "chéo phải"], [-135, "chéo trái"], [-20, "ngang phải"], [-160, "ngang trái"]];
    aims.forEach(function (a) {
      const ang = a[0] * Math.PI / 180, label = a[1];
      const cv = Canvas.createCanvas(360, 500), ctx = cv.getContext("2d");
      const g = ctx.createLinearGradient(0, 0, 0, 500);
      g.addColorStop(0, "#7FB8E8"); g.addColorStop(1, "#1E5F9E");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 360, 500);
      ctx.fillStyle = "#E8C87A"; ctx.fillRect(0, 486, 360, 14);
      w.G71BanBongBong.drawGun(ctx, 360, 500, ang);
      const d = ctx.getImageData(0, 0, 360, 500).data;
      function pxAt(x, y) { const i = (Math.round(y) * 360 + Math.round(x)) * 4; return [d[i], d[i + 1], d[i + 2]]; }
      const cx0 = 180, cy0 = 436;
      /* Flood-fill từ đầu nòng qua pixel màu súng: tới được bệ thì nòng-thân là một khối. */
      const seen = new Uint8Array(360 * 500);
      const stack = [[Math.round(cx0 + Math.cos(ang) * 58), Math.round(cy0 + Math.sin(ang) * 58)]];
      let reached = false;
      while (stack.length) {
        const p = stack.pop(), x = p[0], y = p[1];
        if (x < 0 || y < 0 || x >= 360 || y >= 500) continue;
        const k = y * 360 + x;
        if (seen[k]) continue;
        seen[k] = 1;
        if (!isGunPx(pxAt(x, y))) continue;
        if (Math.abs(x - cx0) < 3 && Math.abs(y - 490) < 3) { reached = true; break; }
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      check("B1 (" + label + "): đầu nòng nối liền tới bệ (flood-fill qua màu súng)", reached);
      /* Đường tâm nòng 24–62px: không còn pixel biển nào. */
      let seaOnLine = 0;
      for (let s = 24; s <= 62; s += 2) {
        if (!isGunPx(pxAt(cx0 + Math.cos(ang) * s, cy0 + Math.sin(ang) * s))) seaOnLine++;
      }
      check("B2 (" + label + "): đường tâm nòng 24–62px toàn màu súng, không khe hở", seaOnLine === 0, "sea=" + seaOnLine);
      /* Rộng chỗ nối tại mép đế (trạm 24px, cắt ngang nòng): cổ súng phải rộng >= 20px
         (trước v105c chỉ 13px — nòng mỏng chạm đế qua một điểm). */
      const px = Math.cos(ang), py = Math.sin(ang);
      const nx = -py, ny = px;
      let run = 0, best = 0;
      for (let o = -18; o <= 18; o++) {
        const gx = Math.round(cx0 + px * 24 + nx * o), gy = Math.round(cy0 + py * 24 + ny * o);
        if (isGunPx(pxAt(gx, gy))) { run++; if (run > best) best = run; } else run = 0;
      }
      check("B3 (" + label + "): chỗ nối nòng–đế rộng " + best + "px (>= 20, cổ súng hàn thật)", best >= 20, "best=" + best);
      /* Đầu nòng vẫn hổ phách ở 58px theo hướng ngắm. */
      const tipPx = pxAt(cx0 + px * 58, cy0 + py * 58);
      check("B4 (" + label + "): đầu nòng 58px vẫn hổ phách #F59E0B",
        pxDist(tipPx, [245, 158, 11]) < 60, "rgb=" + tipPx.join(","));
    });
  }

  /* ================= C. Màu hệ Điện sang tím ================= */
  const DBE = w.G71DauBai.elements, RLE = w.G71RongLua.elements;
  check("C0: Đấu Bài elec.color = #8B5CF6", DBE && DBE.elec && DBE.elec.color === "#8B5CF6", DBE && DBE.elec && DBE.elec.color);
  check("C1: Rồng Lửa elec.color = #8B5CF6", RLE && RLE.elec && RLE.elec.color === "#8B5CF6", RLE && RLE.elec && RLE.elec.color);
  check("C2: Rồng Lửa elec.dark = #6D28D9 (tím đậm, không còn hổ phách #B45309)",
    RLE && RLE.elec && RLE.elec.dark === "#6D28D9", RLE && RLE.elec && RLE.elec.dark);
  check("C3: Lửa giữ #F59E0B + Nước giữ #0D9488 ở cả hai game",
    DBE.fire.color === "#F59E0B" && DBE.water.color === "#0D9488"
    && RLE.fire.color === "#F59E0B" && RLE.water.color === "#0D9488");
  const hueDiff = (function () {
    const d = Math.abs(hexHue("#8B5CF6") - hexHue("#F59E0B"));
    return Math.min(d, 360 - d);
  })();
  check("C4: sắc tím Điện cách sắc cam Lửa " + Math.round(hueDiff) + "° (>= 90° — nhìn nhanh không nhầm)",
    hueDiff >= 90, "hueDiff=" + hueDiff);
  check("C5: tím #8B5CF6 tương phản >= 3 với nền kem #FFFBEB (lá bài) và nền chàm #1E1B4B (trận)",
    hexContrast("#8B5CF6", "#FFFBEB") >= 3 && hexContrast("#8B5CF6", "#1E1B4B") >= 3,
    "kem=" + hexContrast("#8B5CF6", "#FFFBEB").toFixed(2) + " chàm=" + hexContrast("#8B5CF6", "#1E1B4B").toFixed(2));
  /* Đấu Bài DOM thật: viền lá Điện trên màn chọn bài. Gieo bộ sưu tập cố
     định đủ 3 hệ (bộ khởi đầu ngẫu nhiên có thể tình cờ không có lá Điện
     do elFor băm theo từ — không phải lỗi game) rồi mở màn chọn bài. */
  w.eval("state.dauBai = { cards: {"
    + " apple:{w:'apple',vi:'quả táo',type:'apple',el:'fire'}, book:{w:'book',vi:'cuốn sách',type:'book',el:'fire'},"
    + " cat:{w:'cat',vi:'con mèo',type:'cat',el:'fire'}, dog:{w:'dog',vi:'con chó',type:'dog',el:'fire'},"
    + " water:{w:'water',vi:'nước',type:'water',el:'water'}, river:{w:'river',vi:'dòng sông',type:'river',el:'water'},"
    + " rain:{w:'rain',vi:'cơn mưa',type:'rain',el:'water'}, sea:{w:'sea',vi:'biển',type:'sea',el:'water'},"
    + " light:{w:'light',vi:'ánh sáng',type:'light',el:'elec'}, power:{w:'power',vi:'điện năng',type:'power',el:'elec'},"
    + " storm:{w:'storm',vi:'cơn bão',type:'storm',el:'elec'}, energy:{w:'energy',vi:'năng lượng',type:'energy',el:'elec'}"
    + " }, wins:0, losses:0, upgrades:{}, deck:null };");
  w.eval("state.xp = 100;");
  w.eval("go('games')");
  await sleep(30);
  const dbBtn = q(w, '[data-g71game="daubai"]');
  if (dbBtn) dbBtn.click();
  await sleep(30);
  const deckCards = qa(w, "#dbDeck [data-db-deck-card]");
  const elecBtn = deckCards.filter(function (b) { return (b.textContent || "").indexOf("Điện") >= 0; })[0];
  check("C6: màn chọn bài Đấu Bài có lá hệ Điện", !!elecBtn, "lá=" + deckCards.length);
  check("C7: viền lá Điện trên DOM thật là tím #8B5CF6",
    !!elecBtn && (elecBtn.getAttribute("style") || "").toLowerCase().indexOf("8b5cf6") >= 0,
    elecBtn ? elecBtn.getAttribute("style") : "không có lá Điện");
  /* Rồng Lửa canvas thật: huy hiệu/icon hệ Điện vẽ bằng tím (drawMonster + fake ctx ghi màu). */
  const rec = { seq: [] };
  const fctx = {
    fillStyle: "", strokeStyle: "", lineWidth: 1, font: "",
    save: function () {}, restore: function () {}, translate: function () {},
    beginPath: function () {}, moveTo: function () {}, lineTo: function () {},
    arc: function () {}, arcTo: function () {}, ellipse: function () {}, quadraticCurveTo: function () {},
    closePath: function () {}, fill: function () {}, stroke: function () {},
    fillText: function () {}, measureText: function (s) { return { width: String(s).length * 9 }; }
  };
  Object.defineProperty(fctx, "fillStyle", { get: function () { return this._fs; }, set: function (v) { this._fs = v; rec.seq.push({ k: "f", v: v }); }, configurable: true });
  Object.defineProperty(fctx, "strokeStyle", { get: function () { return this._ss; }, set: function (v) { this._ss = v; rec.seq.push({ k: "s", v: v }); }, configurable: true });
  let dmOk = true, dmErr = "";
  try {
    w.G71RongLua.art.drawMonster(fctx,
      { x: 0.5, y: 0.5, weak: "elec", hp: 10, maxHp: 10, isBoss: false, w: "test", type: "test", vi: "thử" },
      360, 500, 0, false);
  } catch (e) { dmOk = false; dmErr = e.message; }
  check("C8: drawMonster quái yếu hệ Điện chạy được với ctx ghi màu", dmOk, dmErr);
  if (dmOk) {
    /* Huy hiệu hệ (v105e): đĩa màu hệ ĐẶC + icon nét trắng — không còn
       nền tối rgba(4,6,15,.55) + vòng màu hệ của drawElBadge cũ. Sau
       fill đĩa tím phải có stroke nét trắng #fff (icon hệ). Lưu ý: mắt
       quái vẫn hổ phách #FBBF24 theo thiết kế "mắt sáng hổ phách"
       (dòng 1476) — đó là màu mắt, không phải màu hệ, nên không cấm
       #FBBF24 trong hình. */
    const seq = rec.seq;
    const hasPurple = seq.some(function (e) { return String(e.v).toLowerCase() === "#8b5cf6"; });
    let badgeOk = false;
    for (let i = 0; i < seq.length; i++) {
      if (seq[i].k === "f" && String(seq[i].v).toLowerCase() === "#8b5cf6") {
        for (let j = i + 1; j < seq.length; j++) {
          if (seq[j].k === "s" && (String(seq[j].v).toLowerCase() === "#fff" || String(seq[j].v).toLowerCase() === "#ffffff")) { badgeOk = true; break; }
        }
        break;
      }
    }
    check("C9: huy hiệu hệ Điện của quái vẽ bằng tím đặc #8B5CF6 + icon nét trắng (v105e)",
      hasPurple && badgeOk,
      "seq=" + seq.map(function (e) { return e.k + ":" + e.v; }).join(" | "));
  }

  /* ================= D. Bàn phím vẽ Luyện Gõ tự ẩn ================= */
  const dDesk = makeDom("en", false);
  check("D0: dom desktop eval sạch", dDesk.evalOk, dDesk.evalErr);
  dDesk.w.G71LuyenGo.start();
  await sleep(120);
  const wD = dDesk.w, stD = wD.G71LuyenGo._st;
  check("D1: trận desktop bắt đầu (có _st)", !!stD);
  const kbD = q(wD, "#g71Kb"), tgD = q(wD, "#g71KbToggle");
  const inpD = q(wD, "#g71TypeInput");
  check("D2 (S11): desktop KHÔNG còn bàn phím vẽ #g71Kb + nút #g71KbToggle; chỉ có ô nhập thật",
    !kbD && !tgD && !!inpD);
  const tdi = firstLongWord(stD, 3);
  check("D3: có từ dài ≥3 chữ để gõ thử bằng phím vật lý", tdi >= 0);
  if (tdi >= 0) {
    makeVisible(stD, tdi);
    const twD = stD.words[tdi], wdD = twD.type || twD.w;
    wD.document.dispatchEvent(new wD.KeyboardEvent("keydown", { key: wdD.charAt(0) }));
    check("D4 (S11): gõ đúng chữ đầu bằng phím vật lý → tiến trình 1 (bàn phím gốc vẫn chơi được)",
      twD.progress === 1, "từ=" + wdD + " progress=" + twD.progress);
  }
  const dTouch = makeDom("en", true);
  check("D10: dom cảm ứng eval sạch", dTouch.evalOk, dTouch.evalErr);
  dTouch.w.G71LuyenGo.start();
  await sleep(120);
  const wT = dTouch.w, stT = wT.G71LuyenGo._st;
  check("D11: trận cảm ứng bắt đầu (có _st)", !!stT);
  check("D12: cảm ứng KHÔNG có bàn phím vẽ #g71Kb", !q(wT, "#g71Kb"));
  check("D13: cảm ứng KHÔNG có nút #g71KbToggle", !q(wT, "#g71KbToggle"));
  check("D14: cảm ứng vẫn có ô nhập thật #g71TypeInput (bàn phím gốc)", !!q(wT, "#g71TypeInput"));

  console.log("\n==== KẾT QUẢ v105c: PASS " + pass + " / FAIL " + fail + " / SKIP " + skip + " ====");
  if (fail > 0) process.exitCode = 1;
})();
