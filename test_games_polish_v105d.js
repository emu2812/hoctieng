/* Probe đợt v105d — vá sau kiểm render v105c (22:48–22:56 06/11):
   Rồng Lửa huy hiệu hệ Điện nhạt/nhỏ + viền thẻ tên quái một màu chung.
   CẬP NHẬT v105e (07/11): huy hiệu bỏ ảnh badge Canva — đĩa màu hệ
   ĐẶC (r=17) + icon hệ nét trắng ở giữa, thống nhất cả 3 hệ; các
   check ảnh badge 26x26 / fallback vector cũ đổi sang chuẩn mới.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105d.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const rlSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* ctx ghi lại mọi lần gán màu/độ dày + mọi lệnh vẽ, để đo màu thật. */
function makeRecCtx() {
  const ev = [];
  let _fill = "", _stroke = "", _lw = 1;
  const ctx = {
    ev: ev,
    get fillStyle() { return _fill; }, set fillStyle(v) { _fill = v; ev.push(["fillStyle", v]); },
    get strokeStyle() { return _stroke; }, set strokeStyle(v) { _stroke = v; ev.push(["strokeStyle", v]); },
    get lineWidth() { return _lw; }, set lineWidth(v) { _lw = v; ev.push(["lineWidth", v]); },
    globalAlpha: 1, font: "", textAlign: "left",
    shadowColor: "", shadowBlur: 0, lineCap: "", lineJoin: "",
    createLinearGradient: function () { return { addColorStop: function () {} }; },
    createRadialGradient: function () { return { addColorStop: function () {} }; },
    fillRect: function (x, y, w, h) { ev.push(["fillRect", _fill]); },
    beginPath: function () {}, moveTo: function () {}, lineTo: function () {},
    arc: function (x, y, r) { ev.push(["arc", x, y, r]); },
    arcTo: function () {}, ellipse: function () {}, quadraticCurveTo: function () {},
    closePath: function () {},
    fill: function () { ev.push(["fill", _fill]); },
    stroke: function () { ev.push(["stroke", _stroke, _lw]); },
    save: function () {}, restore: function () {},
    translate: function () {}, rotate: function () {}, scale: function () {},
    clearRect: function () {},
    drawImage: function (img, x, y, w, h) { ev.push(["drawImage", x, y, w, h]); },
    fillText: function () {}, measureText: function (s) { return { width: String(s).length * 9 }; },
    setLineDash: function () {}
  };
  return ctx;
}
function makeDom(imgStub) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = function () { return { matches: false, media: "", addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} }; };
  if (imgStub) {
    /* Ảnh "load" ngay: rlReady(...) = true để đi đường ảnh Canva thật. */
    w.Image = function () {
      this.complete = true; this.naturalWidth = 120; this.naturalHeight = 120; this._src = "";
    };
    Object.defineProperty(w.Image.prototype, "src", {
      set: function (v) { this._src = v; if (typeof this.onload === "function") this.onload(); },
      get: function () { return this._src; }
    });
  }
  const stub = makeRecCtx();
  w.HTMLCanvasElement.prototype.getContext = function () { return stub; };
  let evalOk = true, evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalOk = false; evalErr = e.message; }
  if (evalOk) {
    try { w.eval("state.track = 'en';"); } catch (e) { evalOk = false; evalErr = e.message; }
  }
  return { dom: dom, w: w, evalOk: evalOk, evalErr: evalErr };
}
function monster(el, locked, boss) {
  return { x: 0.5, y: 0.35, hp: boss ? 40 : 4, maxHp: boss ? 70 : 5, weak: el,
    w: boss ? "thunderstorm" : "waterfall", type: boss ? "thunderstorm" : "waterfall",
    vi: boss ? "bão giông" : "thác nước", progress: 2, isBoss: !!boss };
}
/* Quét log ghi: lần fill() nào mà arc gần nhất trước đó có bán kính r và màu fill = col. */
function hasFillAfterArc(ev, r, col) {
  let lastArcR = null;
  for (let i = 0; i < ev.length; i++) {
    if (ev[i][0] === "arc") lastArcR = ev[i][3];
    if (ev[i][0] === "fill" && ev[i][1] === col && lastArcR === r) return true;
  }
  return false;
}
function hasStroke(ev, col, lw) {
  return ev.some(function (e) { return e[0] === "stroke" && e[1] === col && (lw === undefined || e[2] === lw); });
}
function lastStroke(ev) {
  for (let i = ev.length - 1; i >= 0; i--) if (ev[i][0] === "stroke") return ev[i];
  return null;
}

(function () {
  /* ================= 0. Tĩnh + cache ================= */
  check("0.1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
  check("0.2 tĩnh: đĩa huy hiệu r=17 + icon nét trắng drawElIcon(..., 12, true), không ảnh badge trong drawMonster",
    rlSrc.indexOf("ctx.arc(bgx, bgy, 17") >= 0 && rlSrc.indexOf("drawElIcon(ctx, m.weak, bgx, bgy, 12, true)") >= 0
    && rlSrc.indexOf("drawImage(rlImg[badgeKey]") < 0 && rlSrc.indexOf("drawElBadge(ctx, m.weak, bgx, bgy") < 0);
  check("0.3 tĩnh: viền thẻ từ theo hệ (ELEMENTS[m.weak].color, khóa giữ vàng)",
    rlSrc.indexOf("ELEMENTS[m.weak] ? ELEMENTS[m.weak].color : C.ink200") >= 0
    && rlSrc.indexOf("ctx.strokeStyle = locked ? C.amber500") >= 0);
  check("0.4 tĩnh: drawElBadge viền dày 3px",
    (function () {
      const s = rlSrc.indexOf("function drawElBadge");
      const e = rlSrc.indexOf("/* Rừng Xanh", s);
      return s >= 0 && rlSrc.slice(s, e).indexOf("ctx.lineWidth = 3") >= 0;
    })());

  const dImg = makeDom(true);
  check("app + 6 file g71 nạp được, đường ảnh (eval sạch)", dImg.evalOk, dImg.evalErr);
  const dNoImg = makeDom(false);
  check("app + 6 file g71 nạp được, đường dự phòng (eval sạch)", dNoImg.evalOk, dNoImg.evalErr);
  if (!dImg.evalOk || !dNoImg.evalOk) { console.log("\n==== KẾT QUẢ v105d: PASS " + pass + " / FAIL " + fail + " / SKIP " + skip + " ===="); process.exit(1); }

  const EL = dImg.w.G71RongLua.elements;
  check("0.5 màu hệ đã chốt không đổi (Điện #8B5CF6, Lửa #F59E0B, Nước #0D9488)",
    EL.elec.color === "#8B5CF6" && EL.fire.color === "#F59E0B" && EL.water.color === "#0D9488"
    && EL.elec.dark === "#6D28D9");
  check("0.6 helper drawMonster + G71.rr/drawImage có sẵn",
    typeof dImg.w.G71RongLua.art.drawMonster === "function" && typeof dImg.w.G71.rr === "function");

  const ELS = ["fire", "water", "elec"];
  /* ================= A. Huy hiệu: đường ảnh Canva (live thật) — v105e: không dùng ảnh nữa ================= */
  ELS.forEach(function (el) {
    const ctx = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonster(ctx, monster(el, false, false), 500, 700, 0, false);
    const col = EL[el].color, dark = EL[el].dark;
    check("A-" + el + ": đĩa huy hiệu fill đúng màu hệ đầy đủ " + col + " (arc r=17)",
      hasFillAfterArc(ctx.ev, 17, col));
    check("A-" + el + ": viền đĩa huy hiệu màu đậm " + dark,
      hasStroke(ctx.ev, dark, 2));
    check("A-" + el + ": KHÔNG còn drawImage ảnh badge 26x26 (v105e bỏ ảnh làm nền)",
      !ctx.ev.some(function (e) { return e[0] === "drawImage" && e[3] === 26 && e[4] === 26; }));
    check("A-" + el + ": icon hệ vẽ bằng nét trắng dày 2px (stroke #fff, lw 2)",
      hasStroke(ctx.ev, "#fff", 2));
    /* Đĩa vẽ TRƯỚC thanh máu (thanh máu fill xám #9CA3AF qua G71.rr + fill()). */
    const discIdx = ctx.ev.findIndex(function (e) { return e[0] === "fill" && e[1] === col; });
    const hpIdx = ctx.ev.findIndex(function (e) { return e[0] === "fill" && e[1] === "#9CA3AF"; });
    check("A-" + el + ": đĩa huy hiệu vẽ trước thanh máu (không bị thanh máu che)",
      discIdx >= 0 && hpIdx >= 0 && discIdx < hpIdx);
  });
  /* Trùm Điện: đĩa tím vẫn đầy đủ. */
  (function () {
    const ctx = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonster(ctx, monster("elec", false, true), 500, 700, 0, false);
    check("A-boss: trùm Điện đĩa huy hiệu tím đầy đủ #8B5CF6 (arc r=17)",
      hasFillAfterArc(ctx.ev, 17, "#8B5CF6"));
    check("A-boss: trùm Điện icon nét trắng dày 2px, không ảnh badge",
      hasStroke(ctx.ev, "#fff", 2)
      && !ctx.ev.some(function (e) { return e[0] === "drawImage" && e[3] === 26 && e[4] === 26; }));
  })();

  /* ================= B. Huy hiệu: đường vector dự phòng — v105e: hai đường vẽ như nhau ================= */
  ELS.forEach(function (el) {
    const ctx = makeRecCtx();
    dNoImg.w.G71RongLua.art.drawMonster(ctx, monster(el, false, false), 500, 700, 0, false);
    const col = EL[el].color;
    check("B-" + el + ": không ảnh, đĩa huy hiệu fill đúng màu hệ đầy đủ " + col + " (arc r=17)",
      hasFillAfterArc(ctx.ev, 17, col));
    check("B-" + el + ": không ảnh, icon hệ nét trắng dày 2px (stroke #fff, lw 2)",
      hasStroke(ctx.ev, "#fff", 2));
    check("B-" + el + ": không ảnh, KHÔNG còn drawImage ảnh badge 26x26",
      !ctx.ev.some(function (e) { return e[0] === "drawImage" && e[3] === 26 && e[4] === 26; }));
  });

  /* ================= C. Viền thẻ từ theo hệ (v117: thẻ vẽ ở drawMonsterPill, tách khỏi drawMonster) ================= */
  ELS.forEach(function (el) {
    const ctx = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonsterPill(ctx, monster(el, false, false), 500, 700, 0, false);
    const ls = lastStroke(ctx.ev);
    check("C-" + el + ": mở khóa viền thẻ từ đúng màu hệ " + EL[el].color + " (stroke cuối, 2px)",
      !!ls && ls[1] === EL[el].color && ls[2] === 2, ls ? JSON.stringify(ls) : "không có stroke nào");
    check("C-" + el + ": mở khóa viền thẻ từ KHÔNG còn màu tím nhạt chung #C7D2FE",
      !ctx.ev.some(function (e) { return e[0] === "stroke" && e[1] === "#C7D2FE"; }));
    const ctx2 = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonsterPill(ctx2, monster(el, false, false), 500, 700, 0, true);
    const ls2 = lastStroke(ctx2.ev);
    check("C-" + el + "-khoa: khóa giữ viền thẻ từ VÀNG #F59E0B (stroke cuối, 2px)",
      !!ls2 && ls2[1] === "#F59E0B" && ls2[2] === 2, ls2 ? JSON.stringify(ls2) : "không có stroke nào");
  });
  /* Trùm mở khóa: viền thẻ từ tím Điện. */
  (function () {
    const ctx = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonsterPill(ctx, monster("elec", false, true), 500, 700, 0, false);
    const ls = lastStroke(ctx.ev);
    check("C-boss: trùm Điện mở khóa viền thẻ từ tím #8B5CF6",
      !!ls && ls[1] === "#8B5CF6" && ls[2] === 2, ls ? JSON.stringify(ls) : "không có stroke nào");
  })();
  /* Đường dự phòng: viền thẻ từ cũng theo hệ. */
  (function () {
    const ctx = makeRecCtx();
    dNoImg.w.G71RongLua.art.drawMonsterPill(ctx, monster("elec", false, false), 500, 700, 0, false);
    const ls = lastStroke(ctx.ev);
    check("C-fallback: không ảnh, mở khóa viền thẻ từ vẫn tím #8B5CF6",
      !!ls && ls[1] === "#8B5CF6" && ls[2] === 2, ls ? JSON.stringify(ls) : "không có stroke nào");
  })();

  /* ================= D. Không đổi luật/điểm khác ================= */
  check("D1: Từ Điển Rồng không đổi (không thêm viền hệ vào mục từ)",
    rlSrc.indexOf("📖 Từ Điển Rồng") >= 0 && rlSrc.indexOf("dictLevel") >= 0);
  check("D2: khóa quái vẽ vòng TRẮNG quanh quái (ảnh load, locked) — Chang 10: vòng vàng cũ trùng màu hệ Lửa #F59E0B nên đổi trắng; viền thẻ từ vẫn vàng",
    (function () {
      const ctx = makeRecCtx();
      dImg.w.G71RongLua.art.drawMonster(ctx, monster("fire", false, false), 500, 700, 0, true);
      return hasStroke(ctx.ev, "#FFFFFF", 3);
    })());

  console.log("\n==== KẾT QUẢ v105d: PASS " + pass + " / FAIL " + fail + " / SKIP " + skip + " ====");
  process.exit(fail ? 1 : 0);
})();