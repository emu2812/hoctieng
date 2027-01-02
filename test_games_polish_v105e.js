/* Probe đợt v105e — vá sau kiểm render v105d (00:14–00:19 07/11):
   Rồng Lửa huy hiệu hệ Điện NHÌN VẪN NHẠT Ở GIỮA dù v105d đã vẽ đĩa
   tím sau ảnh: ảnh badge Canva hệ Điện tự thân nhạt nên đĩa tím chỉ
   hiện thành vành ngoài, nền chính giữa vẫn lavender nhạt.
   Cách sửa: BỎ ảnh badge Canva làm nền huy hiệu — vẽ đĩa màu hệ ĐẶC
   (r=17) + icon hệ bằng NÉT trắng ở giữa, thống nhất cả 3 hệ; nét
   trắng không che điểm chính giữa nên tâm huy hiệu là màu hệ đặc.
   Kiểm bằng PIXEL THẬT trên node-canvas (drawMonster thật): điểm
   chính giữa huy hiệu mỗi hệ phải ra đúng màu hệ đặc.
   Chạy đầy đủ (kèm pixel): NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105e.js
   Chạy trong suite (không có canvas thật): kiểm pixel tự SKIP.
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

let Canvas = null;
try { Canvas = require("canvas"); } catch (e) { Canvas = null; }

let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function skipCheck(name, why) { skip++; console.log("SKIP " + name + " :: " + why); }

/* ctx ghi lại mọi lần gán màu/độ dày + mọi lệnh vẽ (kiểm cấu trúc, không cần canvas thật). */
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
function makeDom(imgMode) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.matchMedia = function () { return { matches: false, media: "", addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {} }; };
  if (imgMode === "real" && Canvas) {
    /* Ảnh thật từ đĩa (node-canvas Image): rlReady(...) = true để đi
       đường ảnh Canva thật, vẽ bằng pixel thật. */
    w.Image = Canvas.Image;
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
function badgeCenter(m, W, H) {
  const px = m.x * W, py = Math.max(m.y * H, 64), s = m.isBoss ? 34 : 24;
  return { x: px + s * 0.85, y: py - s * 0.75, s: s };
}
function pxHex(ctx, x, y) {
  const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
  return "#" + [d[0], d[1], d[2]].map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("").toUpperCase();
}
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
  check("0.2 tĩnh: đĩa huy hiệu r=17 + icon nét trắng drawElIcon(..., 12, true) trong drawMonster",
    rlSrc.indexOf("ctx.arc(bgx, bgy, 17") >= 0 && rlSrc.indexOf("drawElIcon(ctx, m.weak, bgx, bgy, 12, true)") >= 0);
  check("0.3 tĩnh: drawMonster KHÔNG còn vẽ ảnh badge Canva, KHÔNG còn fallback drawElBadge",
    rlSrc.indexOf("drawImage(rlImg[badgeKey]") < 0 && rlSrc.indexOf("drawElBadge(ctx, m.weak, bgx, bgy") < 0);
  check("0.4 tĩnh: drawElIcon có nhánh stroke (nét trắng #fff, dày 2px)",
    (function () {
      const s = rlSrc.indexOf("function drawElIcon");
      const e = rlSrc.indexOf("function drawElBadge", s);
      const body = rlSrc.slice(s, e);
      return body.indexOf('ctx.strokeStyle = "#fff"') >= 0 && body.indexOf("ctx.lineWidth = 2") >= 0
        && body.indexOf("if (stroke) ctx.stroke(); else ctx.fill();") >= 0;
    })());
  check("0.5 tĩnh: viền thẻ từ theo hệ vẫn nguyên (v105d, không động vào)",
    rlSrc.indexOf("ELEMENTS[m.weak] ? ELEMENTS[m.weak].color : C.ink200") >= 0
    && rlSrc.indexOf("ctx.strokeStyle = locked ? C.amber500") >= 0);

  const dImg = makeDom("real");
  check("app + 6 file g71 nạp được, đường ảnh thật (eval sạch)", dImg.evalOk, dImg.evalErr);
  const dNoImg = makeDom("none");
  check("app + 6 file g71 nạp được, đường không ảnh (eval sạch)", dNoImg.evalOk, dNoImg.evalErr);
  if (!dImg.evalOk || !dNoImg.evalOk) { console.log("\n==== KẾT QUẢ v105e: PASS " + pass + " / FAIL " + fail + " / SKIP " + skip + " ===="); process.exit(1); }

  const EL = dImg.w.G71RongLua.elements;
  check("0.6 màu hệ đã chốt không đổi (Điện #8B5CF6, Lửa #F59E0B, Nước #0D9488)",
    EL.elec.color === "#8B5CF6" && EL.fire.color === "#F59E0B" && EL.water.color === "#0D9488"
    && EL.elec.dark === "#6D28D9");
  check("0.7 helper drawMonster có sẵn",
    typeof dImg.w.G71RongLua.art.drawMonster === "function");
  if (!Canvas) {
    skipCheck("0.8 đường ảnh thật: ảnh quái đã load (rlReady monster = true)", "không có node-canvas (đường ảnh thật chỉ kiểm được với canvas-check)");
  } else {
    check("0.8 đường ảnh thật: ảnh quái đã load (rlReady monster = true)",
      dImg.w.G71RongLua.art.ready("monster") === true);
  }
  check("0.9 đường không ảnh: ảnh quái chưa load (rlReady monster = false)",
    dNoImg.w.G71RongLua.art.ready("monster") === false);

  const ELS = ["fire", "water", "elec"];
  /* ================= A. Pixel thật: huy hiệu cả 3 hệ, 2 đường ảnh, quái thường + trùm ================= */
  if (!Canvas) {
    skipCheck("A1–A3 pixel huy hiệu (tâm + vành + nét trắng) cả 3 hệ × 2 đường × thường/trùm",
      "không có node-canvas (chạy với NODE_PATH có canvas-check để kiểm pixel)");
  } else {
    [["img", dImg], ["noimg", dNoImg]].forEach(function (pair) {
      const tag = pair[0], dom = pair[1];
      ELS.forEach(function (el) {
        [false, true].forEach(function (boss) {
          const m = monster(el, false, boss);
          const cv = Canvas.createCanvas(500, 700);
          const ctx = cv.getContext("2d");
          ctx.fillStyle = "#123456"; ctx.fillRect(0, 0, 500, 700); /* nền lạ, khác mọi màu hệ + trắng */
          let err = "";
          try { dom.w.G71RongLua.art.drawMonster(ctx, m, 500, 700, 0, false); }
          catch (e) { err = e.message; }
          const bc = badgeCenter(m, 500, 700);
          const col = EL[el].color;
          const label = "A-" + tag + "-" + el + (boss ? "-boss" : "");
          check(label + ": drawMonster chạy không lỗi", err === "", err);
          if (err) return;
          check(label + ": tâm huy hiệu đúng màu hệ đặc " + col,
            pxHex(ctx, bc.x, bc.y) === col, "tâm=" + pxHex(ctx, bc.x, bc.y));
          check(label + ": vành trong huy hiệu (tâm+14px) đúng màu hệ " + col,
            pxHex(ctx, bc.x + 14, bc.y) === col, "vành=" + pxHex(ctx, bc.x + 14, bc.y));
          /* Nét trắng icon: đếm pixel gần trắng trong đĩa r<15 — chứng minh icon có vẽ mà không lấp tâm. */
          const d = ctx.getImageData(Math.round(bc.x) - 16, Math.round(bc.y) - 16, 33, 33).data;
          let white = 0;
          for (let yy = 0; yy < 33; yy++) for (let xx = 0; xx < 33; xx++) {
            const dx = xx - 16, dy = yy - 16;
            if (dx * dx + dy * dy >= 225) continue;
            const i = (yy * 33 + xx) * 4;
            if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) white++;
          }
          check(label + ": nét trắng icon có vẽ trong đĩa (20–800 px trắng, tâm không bị lấp)",
            white >= 20 && white <= 800, "trắng=" + white);
        });
      });
      /* Khóa không đổi huy hiệu: quái Điện khóa vẫn tím đặc ở tâm. */
      (function () {
        const m = monster("elec", true, false);
        const cv = Canvas.createCanvas(500, 700);
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#123456"; ctx.fillRect(0, 0, 500, 700);
        let err = "";
        try { dom.w.G71RongLua.art.drawMonster(ctx, m, 500, 700, 0, true); }
        catch (e) { err = e.message; }
        const bc = badgeCenter(m, 500, 700);
        check("A-" + tag + "-elec-khoa: quái khóa tâm huy hiệu vẫn tím đặc #8B5CF6",
          err === "" && pxHex(ctx, bc.x, bc.y) === "#8B5CF6", err || ("tâm=" + pxHex(ctx, bc.x, bc.y)));
      })();
    });
  }

  /* ================= B. Cấu trúc (ghi log, không cần canvas thật) ================= */
  ELS.forEach(function (el) {
    const ctx = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonster(ctx, monster(el, false, false), 500, 700, 0, false);
    const col = EL[el].color;
    check("B-" + el + ": đĩa huy hiệu fill đúng màu hệ đầy đủ " + col + " (arc r=17)",
      hasFillAfterArc(ctx.ev, 17, col));
    check("B-" + el + ": KHÔNG còn drawImage ảnh badge 26x26 trong drawMonster",
      !ctx.ev.some(function (e) { return e[0] === "drawImage" && e[3] === 26 && e[4] === 26; }));
    check("B-" + el + ": icon hệ vẽ bằng nét trắng dày 2px (stroke #fff, lw 2)",
      hasStroke(ctx.ev, "#fff", 2));
    const ctx2 = makeRecCtx();
    dNoImg.w.G71RongLua.art.drawMonster(ctx2, monster(el, false, false), 500, 700, 0, false);
    check("B-" + el + "-noimg: không ảnh, đĩa + nét trắng vẫn như đường ảnh",
      hasFillAfterArc(ctx2.ev, 17, col) && hasStroke(ctx2.ev, "#fff", 2));
  });

  /* ================= C. Hồi quy v105d: viền thẻ từ theo hệ (v117: thẻ vẽ ở drawMonsterPill) ================= */
  ELS.forEach(function (el) {
    const ctx = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonsterPill(ctx, monster(el, false, false), 500, 700, 0, false);
    const ls = lastStroke(ctx.ev);
    check("C-" + el + ": mở khóa viền thẻ từ đúng màu hệ " + EL[el].color + " (stroke cuối, 2px)",
      !!ls && ls[1] === EL[el].color && ls[2] === 2, ls ? JSON.stringify(ls) : "không có stroke nào");
    const ctx2 = makeRecCtx();
    dImg.w.G71RongLua.art.drawMonsterPill(ctx2, monster(el, false, false), 500, 700, 0, true);
    const ls2 = lastStroke(ctx2.ev);
    check("C-" + el + "-khoa: khóa giữ viền thẻ từ VÀNG #F59E0B (stroke cuối, 2px)",
      !!ls2 && ls2[1] === "#F59E0B" && ls2[2] === 2, ls2 ? JSON.stringify(ls2) : "không có stroke nào");
  });

  console.log("\n==== KẾT QUẢ v105e: PASS " + pass + " / FAIL " + fail + " / SKIP " + skip + " ====");
  process.exit(fail ? 1 : 0);
})();