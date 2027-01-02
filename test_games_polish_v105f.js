/* Probe đợt v105f — Rồng Lửa: icon huy hiệu LỬA vẽ sai thành giọt nước.
   KIỂM RENDER THẬT 02:11–02:14 07/11 trên live v105e: Điện ĐẠT (nền tím
   đậm đặc + tia sét trắng), Nước ĐẠT (nền xanh ngọc đặc + giọt nước
   trắng), Lửa nền cam ĐẠT nhưng icon trắng ở giữa KHÔNG phải ngọn lửa —
   phóng to 4x thấy giọt nước đối xứng (đầu nhọn, đáy tròn, rỗng giữa),
   giống hệt icon hệ Nước; chỉ khác màu nền.
   Cách sửa: vẽ lại nhánh fire trong drawElIcon thành NGỌN LỬA thật
   (đầu nhọn cong sang phải, hông trái có eo chữ S, đốm lửa trong đặt
   thấp + lệch phải để không chạm tâm huy hiệu).
   BÀI HỌC TỪ v105e: probe cũ chỉ đếm pixel trắng trong đĩa nên không
   bắt được icon sai hình. Probe này kiểm HÌNH DÁNG trên node-canvas:
   render 3 icon ra canvas thật rồi assert (a) pixel Lửa KHÁC pixel
   Nước, (b) điểm mẫu đặc trưng của lửa (đầu cong sang phải, đốm trong)
   mà giọt nước không có và ngược lại, (c) tâm huy hiệu vẫn đúng màu
   hệ đặc cả 3 hệ. Thêm kiểm bằng mắt: PNG 3 huy hiệu xuất ra /tmp.
   Chạy đầy đủ (kèm pixel): NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105f.js
   Chạy trong suite (không có canvas thật): kiểm pixel tự SKIP.
   Không đẩy live. */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const BASE = "/home/hatch/workspace";
const rlSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
const rlOldSrc = fs.readFileSync(resolveBackupPath(BASE + "/luu-tru-web-cu/backup-v105f-pre/g71_rong_lua.js"), "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");

let Canvas = null;
try { Canvas = require("canvas"); } catch (e) { Canvas = null; }

let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function skipCheck(name, why) { skip++; console.log("SKIP " + name + " :: " + why); }

/* ================= 0. Tĩnh: cache + màu hệ + nhánh lửa ================= */
check("0.1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  swSrc.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("0.2 màu hệ đã chốt không đổi (Điện #8B5CF6, Lửa #F59E0B, Nước #0D9488)",
  rlSrc.indexOf('fire: { key: "fire", name: "Lửa", icon: "🔥", color: "#F59E0B"') >= 0
  && rlSrc.indexOf('water: { key: "water", name: "Nước", icon: "💧", color: "#0D9488"') >= 0
  && rlSrc.indexOf('color: C.violet500') >= 0);
check("0.3 nhánh fire trong drawElIcon có đốm lửa trong + đầu nhọn cong phải (0.25r, -r)",
  rlSrc.indexOf("Đốm lửa trong") >= 0 && rlSrc.indexOf("ctx.moveTo(0.25 * r, -r);") >= 0);
check("0.4 huy hiệu vẫn gọi drawElIcon nét trắng (..., 12, true) sau đĩa màu đặc r=17",
  rlSrc.indexOf("drawElIcon(ctx, m.weak, bgx, bgy, 12, true)") >= 0
  && rlSrc.indexOf("ctx.arc(bgx, bgy, 17, 0, Math.PI * 2)") >= 0);

/* Trích hàm drawElIcon thật từ source (đếm ngoặc cân bằng) để render. */
function extractDrawElIcon(src) {
  const start = src.indexOf("function drawElIcon(ctx, el, x, y, r, stroke)");
  if (start < 0) throw new Error("khong thay drawElIcon");
  let i = src.indexOf("{", start), depth = 0, j = i;
  for (; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}") { depth--; if (depth === 0) break; }
  }
  return src.slice(start, j + 1);
}
const ELEMENTS = {
  fire: { color: "#F59E0B", dark: "#B45309" },
  water: { color: "#0D9488", dark: "#0D9488" },
  elec: { color: "#8B5CF6", dark: "#6D28D9" }
};
function makeIconFn(src) {
  // eslint-disable-next-line no-new-func
  return new Function("ELEMENTS", "return (" + extractDrawElIcon(src) + ");")(ELEMENTS);
}
let iconFn = null, iconFnOld = null;
try {
  iconFn = makeIconFn(rlSrc);
  iconFnOld = makeIconFn(rlOldSrc);
  check("0.5 trích được drawElIcon từ file mới + file cũ (backup-v105f-pre)", true);
} catch (e) {
  check("0.5 trích được drawElIcon từ file mới + file cũ (backup-v105f-pre)", false, e.message);
}

/* ================= A. Pixel thật: hình dáng icon (cần node-canvas) ================= */
function renderIcon(fn, el, r, stroke) {
  const S = 200, c = S / 2;
  const cv = Canvas.createCanvas(S, S), ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, S, S);
  fn(ctx, el, c, c, r, stroke);
  return { cv: cv, ctx: ctx, c: c, r: r, S: S };
}
function whiteMask(render) {
  const d = render.ctx.getImageData(0, 0, render.S, render.S).data;
  const mask = new Set();
  for (let y = 0; y < render.S; y++) for (let x = 0; x < render.S; x++) {
    const i = (y * render.S + x) * 4;
    if (d[i + 3] > 128 && d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) mask.add(y * render.S + x);
  }
  return mask;
}
function iconStats(render) {
  const mask = whiteMask(render), c = render.c, r = render.r, S = render.S;
  let topY = 1e9, topX = 0, leftTop = 0, rightTop = 0, interior = 0;
  mask.forEach(function (k) {
    const x = k % S, y = Math.floor(k / S);
    if (y < topY) { topY = y; topX = x; }
    const dx = x - c, dy = y - c;
    if (dy < 0) { if (dx < 0) leftTop++; else if (dx > 0) rightTop++; }
    if (dx >= -0.1 * r && dx <= 0.45 * r && dy >= 0 && dy <= 0.65 * r) interior++;
  });
  return {
    total: mask.size,
    topDxInR: (topX - c) / r,
    ratioR_L: leftTop ? rightTop / leftTop : 99,
    interior: interior,
    mask: mask
  };
}
function symDiffRatio(a, b) {
  let inter = 0;
  a.forEach(function (k) { if (b.has(k)) inter++; });
  const union = a.size + b.size - inter;
  return union ? (union - inter) / union : 0;
}
function pxHex(ctx, x, y) {
  const d = ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
  return "#" + [d[0], d[1], d[2]].map(function (v) { return v.toString(16).padStart(2, "0"); }).join("").toUpperCase();
}
/* Huy hiệu đầy đủ như drawMonster vẽ: đĩa màu hệ đặc r=17 + icon nét trắng r=12. */
function renderBadge(fn, el, scale) {
  const R = 17 * scale, IR = 12 * scale, S = 120 * scale, c = S / 2;
  const cv = Canvas.createCanvas(S, S), ctx = cv.getContext("2d");
  ctx.fillStyle = ELEMENTS[el].color;
  ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = ELEMENTS[el].dark; ctx.lineWidth = 2 * scale;
  ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
  fn(ctx, el, c, c, IR, true);
  return { cv: cv, ctx: ctx, c: c };
}

if (!Canvas || !iconFn) {
  skipCheck("A1–A7 pixel hình dáng icon Lửa/Nước/Điện", "không có node-canvas (chạy với NODE_PATH có canvas-check để kiểm pixel)");
} else {
  const R = 60;
  const fire = iconStats(renderIcon(iconFn, "fire", R, true));
  const water = iconStats(renderIcon(iconFn, "water", R, true));
  const elec = iconStats(renderIcon(iconFn, "elec", R, true));
  const fireOld = iconStats(renderIcon(iconFnOld, "fire", R, true));
  const waterOld = iconStats(renderIcon(iconFnOld, "water", R, true));
  const elecOld = iconStats(renderIcon(iconFnOld, "elec", R, true));

  /* (a) Lửa KHÁC Nước về hình dáng — không chỉ khác màu nền. */
  const dFW = symDiffRatio(fire.mask, water.mask);
  check("A1 pixel Lửa KHÁC pixel Nước (diffRatio >= 0.90, đo được " + dFW.toFixed(3) + ")",
    dFW >= 0.90, "diffRatio=" + dFW.toFixed(3));
  /* Đối chứng: Lửa CŨ gần như trùng Nước về đối xứng (bài học v105e:
     chỉ đếm pixel thì Lửa cũ vs Nước cũng khác 0.877 — nên các check
     dưới đây mới là bằng chứng hình dáng thật). */
  check("A1b đối chứng: Lửa CŨ đối xứng như Nước (topDx~0, tỉ lệ phải/trái~1)",
    Math.abs(fireOld.topDxInR) <= 0.08 && fireOld.ratioR_L >= 0.8 && fireOld.ratioR_L <= 1.25,
    "cu topDx=" + fireOld.topDxInR.toFixed(3) + " ratio=" + fireOld.ratioR_L.toFixed(2));

  /* (b1) Đầu lửa cong sang phải: pixel trắng cao nhất lệch phải tâm. */
  check("A2 đầu Lửa cong sang phải (pixel cao nhất lệch phải >= +0.15r, đo được " + fire.topDxInR.toFixed(3) + "r)",
    fire.topDxInR >= 0.15, "topDx=" + fire.topDxInR.toFixed(3) + "r");
  check("A2b đối chứng: đầu giọt Nước ở giữa (|lệch| <= 0.08r, đo được " + water.topDxInR.toFixed(3) + "r)",
    Math.abs(water.topDxInR) <= 0.08, "topDx=" + water.topDxInR.toFixed(3) + "r");

  /* (b2) Lửa bất đối xứng (hông trái có eo), Nước đối xứng. */
  check("A3 nửa trên Lửa lệch phải rõ (tỉ lệ phải/trái >= 1.30, đo được " + fire.ratioR_L.toFixed(2) + ")",
    fire.ratioR_L >= 1.30, "ratio=" + fire.ratioR_L.toFixed(2));
  check("A3b đối chứng: nửa trên Nước đối xứng (tỉ lệ 0.80–1.25, đo được " + water.ratioR_L.toFixed(2) + ")",
    water.ratioR_L >= 0.80 && water.ratioR_L <= 1.25, "ratio=" + water.ratioR_L.toFixed(2));

  /* (b3) Đốm lửa trong: giữa Lửa có nét trắng, giữa Nước rỗng. */
  check("A4 đốm lửa trong có vẽ (pixel trắng vùng trong Lửa >= 60, đo được " + fire.interior + ")",
    fire.interior >= 60, "interior=" + fire.interior);
  check("A4b đối chứng: giữa giọt Nước rỗng (pixel trắng vùng trong <= 30, đo được " + water.interior + ")",
    water.interior <= 30, "interior=" + water.interior);

  /* (c) Tâm huy hiệu vẫn đúng màu hệ đặc cả 3 hệ (cỡ thật r=17/r=12). */
  ["fire", "water", "elec"].forEach(function (el) {
    const b = renderBadge(iconFn, el, 1);
    check("A5 tâm huy hiệu " + el + " đúng màu hệ đặc " + ELEMENTS[el].color,
      pxHex(b.ctx, b.c, b.c) === ELEMENTS[el].color, "tâm=" + pxHex(b.ctx, b.c, b.c));
    if (el === "fire") {
      try { fs.writeFileSync("/tmp/badge_fire_v105f.png", b.cv.toBuffer("image/png")); } catch (e) {}
    }
  });

  /* (d) Chế độ tô (drawElBadge): ngọn lửa tô đặc không bị khoét lỗ. */
  ["fire", "water", "elec"].forEach(function (el) {
    const S = 200, c = S / 2, r = 60;
    const cv = Canvas.createCanvas(S, S), ctx = cv.getContext("2d");
    ctx.fillStyle = "#04060F"; ctx.fillRect(0, 0, S, S);
    iconFn(ctx, el, c, c, r, false);
    check("A6 tô đặc " + el + ": tâm + điểm trong đốm đều là màu hệ (không khoét lỗ)",
      pxHex(ctx, c, c) === ELEMENTS[el].color && pxHex(ctx, c + 0.1 * r, c + 0.3 * r) === ELEMENTS[el].color,
      "tâm=" + pxHex(ctx, c, c) + " trong=" + pxHex(ctx, c + 0.1 * r, c + 0.3 * r));
  });

  /* (e) Chỉ Lửa đổi: Nước + Điện giống hệt bản cũ, Lửa khác bản cũ. */
  check("A7 Nước không đổi so với bản cũ (pixel trùng khớp)",
    symDiffRatio(water.mask, waterOld.mask) === 0, "diff=" + symDiffRatio(water.mask, waterOld.mask).toFixed(3));
  check("A7b Điện không đổi so với bản cũ (pixel trùng khớp)",
    symDiffRatio(elec.mask, elecOld.mask) === 0, "diff=" + symDiffRatio(elec.mask, elecOld.mask).toFixed(3));
  const dFireOldNew = symDiffRatio(fire.mask, fireOld.mask);
  check("A7c Lửa khác bản cũ (diffRatio >= 0.30, đo được " + dFireOldNew.toFixed(3) + ")",
    dFireOldNew >= 0.30, "diff=" + dFireOldNew.toFixed(3));

  /* PNG kiểm bằng mắt (đã xuất ở A5 cho Lửa; thêm Nước + Điện). */
  try {
    ["water", "elec"].forEach(function (el) {
      const b = renderBadge(iconFn, el, 3);
      fs.writeFileSync("/tmp/badge_" + el + "_v105f.png", b.cv.toBuffer("image/png"));
    });
    const bf = renderBadge(iconFn, "fire", 3);
    fs.writeFileSync("/tmp/badge_fire_v105f.png", bf.cv.toBuffer("image/png"));
  } catch (e) {}
}

console.log("\n==== KẾT QUẢ v105f: PASS " + pass + " / FAIL " + fail + " / SKIP " + skip + " ====");
process.exit(fail ? 1 : 0);