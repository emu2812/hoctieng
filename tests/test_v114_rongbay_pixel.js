/* Probe v114 — Rồng Bay PIXEL THẬT (node-canvas): đo màu pixel thật của
   bầu trời + rồng sau khi vẽ lại theo ART_DIRECTION.md.
   (p1) Trời: đỉnh chàm nhạt #C7D2FE, giữa trời sáng ấm, mặt trời hổ phách.
   (p2) Rồng cỡ 52: điểm (250,300) và (140,300) — ngoài thân rồng cỡ 38 cũ
       (rx 41,8) nhưng trong thân cỡ 52 (rx 57,2) — phải là chàm #312E81;
       bụng hổ phách nhạt; đủ nhiều pixel hổ phách (cánh/sừng) + chàm (thân).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_v114_rongbay_pixel.js
   Không có node-canvas thì SKIP pixel, exit 0 (như mẫu v110). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fail++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function skipCheck(name, why) { skip++; console.log("SKIP " + name + " :: " + why); }
function near(px, rgb, tol) {
  return Math.abs(px[0] - rgb[0]) <= tol && Math.abs(px[1] - rgb[1]) <= tol && Math.abs(px[2] - rgb[2]) <= tol;
}
let canvasLib = null;
try { canvasLib = require("canvas"); } catch (e) { canvasLib = null; }

(function () {
  if (!canvasLib) {
    skipCheck("pixel trời + rồng", "không có node-canvas");
    console.log("----");
    console.log("V114-RBPIXEL: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
    process.exit(0);
  }
  const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
  const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
  const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
  const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
  const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
    .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
  const inlines = [];
  const re = /<script>([\s\S]*?)<\/script>/g; let mm;
  while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  check("app + g71 nạp được (eval sạch)", !evalErr, evalErr);
  if (evalErr) { console.log("----\nV114-RBPIXEL: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

  /* ---- (p1) bầu trời 390x772 ---- */
  const skyC = canvasLib.createCanvas(390, 772);
  const sctx = skyC.getContext("2d");
  w.G71.paintSky(sctx, 390, 772, 0);
  function px(ctx, x, y) { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; }
  const top = px(sctx, 195, 4);
  check("trời (p1a): đỉnh chàm nhạt #C7D2FE", near(top, [199, 210, 254], 30), "got rgb(" + top.join(",") + ")");
  const mid = px(sctx, 30, 400);
  check("trời (p1b): giữa trời sáng ấm (lerp chàm nhạt → kem)", near(mid, [228, 231, 244], 30), "got rgb(" + mid.join(",") + ")");
  const sun = px(sctx, 335, 93);
  check("trời (p1c): mặt trời hổ phách #F59E0B", near(sun, [245, 158, 11], 45), "got rgb(" + sun.join(",") + ")");

  /* ---- (p2) rồng cỡ 52 tại (195,300) ---- */
  const dgC = canvasLib.createCanvas(390, 772);
  const dctx = dgC.getContext("2d");
  w.G71.drawDragon(dctx, 195, 300, 52);
  const bodyR = px(dctx, 250, 300);
  check("rồng (p2a): điểm (250,300) là chàm thân — chỉ vừa với cỡ 52, cỡ 38 cũ không tới",
    near(bodyR, [49, 46, 129], 35), "got rgb(" + bodyR.join(",") + ")");
  const bodyL = px(dctx, 140, 300);
  check("rồng (p2b): điểm (140,300) là chàm thân (đối xứng trái)",
    near(bodyL, [49, 46, 129], 35), "got rgb(" + bodyL.join(",") + ")");
  const belly = px(dctx, 203, 310);
  check("rồng (p2c): bụng hổ phách nhạt #FDE68A", near(belly, [253, 230, 138], 40), "got rgb(" + belly.join(",") + ")");
  /* Đếm pixel theo họ màu trên toàn canvas rồng. */
  const img = dctx.getImageData(0, 0, 390, 772).data;
  let amber = 0, indigo = 0, paleAmber = 0, green = 0;
  for (let i = 0; i < img.length; i += 4) {
    if (img[i + 3] < 10) continue;
    const r = img[i], g = img[i + 1], b = img[i + 2];
    if (near([r, g, b], [245, 158, 11], 45)) amber++;
    else if (near([r, g, b], [49, 46, 129], 40)) indigo++;
    else if (near([r, g, b], [253, 230, 138], 40)) paleAmber++;
    if (g > 120 && r < 90 && b < 110) green++;
  }
  check("rồng (p2d): đủ pixel chàm thân (>800)", indigo > 800, "indigo=" + indigo);
  check("rồng (p2e): đủ pixel hổ phách cánh/sừng (>150)", amber > 150, "amber=" + amber);
  check("rồng (p2f): đủ pixel hổ phách nhạt bụng (>100)", paleAmber > 100, "paleAmber=" + paleAmber);
  check("rồng (p2g): KHÔNG còn pixel xanh lá cũ", green === 0, "green=" + green);

  console.log("----");
  console.log("V114-RBPIXEL: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})();
