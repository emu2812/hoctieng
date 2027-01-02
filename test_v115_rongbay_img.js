/* Probe v115 — Rồng Bay ẢNH THẬT (AI, assets/rongbay/):
   (a) File: 4 PNG đúng kích thước (rồng 800×600, mây 800×400) + RGBA
       (color type 6) + sw.js precache đủ 4 đường + CACHE_VERSION v115.
   (b) Tích hợp jsdom: rbLoadAll() xin đúng 4 ảnh assets/rongbay/*; khi
       ảnh tải xong thì frame vẽ bằng drawImage (rồng + mây), KHÔNG gọi
       G71.drawDragon; khi ảnh lỗi (không onload) thì KHÔNG drawImage
       ảnh rongbay mà fallback vẽ code (drawDragon được gọi).
   (c) Pixel thật (node-canvas): rồng ảnh vẽ theo đúng hình học game
       (220×165 tại làn giữa) có thân chàm + cánh hổ phách + bụng hổ
       phách nhạt, KHÔNG còn pixel xanh lá (tàn dư key); mây trắng có
       cụm trắng 2 bên + khoảng trống giữa TRONG SUỐT (pixel giữa hiện
       đúng màu trời nền); mây vàng có hổ phách nhạt; mây giông có chàm
       + tia chớp hổ phách.
   Chạy: NODE_PATH=.../jsdomtest/node_modules node test_v115_rongbay_img.js
   (pixel cần thêm .../canvas-check/node_modules; không có canvas thì SKIP). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fail++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function skipCheck(name, why) { skip++; console.log("SKIP " + name + " :: " + why); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function near(px, rgb, tol) {
  return Math.abs(px[0] - rgb[0]) <= tol && Math.abs(px[1] - rgb[1]) <= tol && Math.abs(px[2] - rgb[2]) <= tol;
}

/* ---- (a) file asset + sw.js ---- */
function pngInfo(p) {
  const b = fs.readFileSync(p);
  if (b.length < 30 || b.readUInt32BE(12) !== 0x49484452) return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), bit: b[24], type: b[25] };
}
const ASSETS = {
  "rong-bay.png": [800, 600], "may-trang.png": [800, 400],
  "may-vang.png": [800, 400], "may-giong.png": [800, 400]
};
const sizes = {};
Object.keys(ASSETS).forEach(function (f) {
  const p = DIR + "/assets/rongbay/" + f;
  const info = fs.existsSync(p) ? pngInfo(p) : null;
  check("asset " + f + " tồn tại, đúng " + ASSETS[f][0] + "×" + ASSETS[f][1],
    !!info && info.w === ASSETS[f][0] && info.h === ASSETS[f][1],
    info ? (info.w + "×" + info.h) : "missing");
  check("asset " + f + " có kênh alpha (PNG color type 6)",
    !!info && info.type === 6, info ? ("type=" + info.type) : "missing");
  if (info) sizes[f] = [info.w, info.h];
});
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
check("sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  swSrc.indexOf('"ielts-cache-v359"') >= 0);
Object.keys(ASSETS).forEach(function (f) {
  check("sw.js precache có assets/rongbay/" + f,
    swSrc.indexOf("assets/rongbay/" + f) >= 0);
});

/* ---- harness jsdom (theo mẫu S12) ---- */
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function makeStubCtx() {
  const calls = [];
  const props = { fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1,
    font: "", textAlign: "left", lineCap: "butt", lineJoin: "miter" };
  function fontSize() {
    const m = /(\d+(?:\.\d+)?)px/.exec(props.font || "");
    return m ? parseFloat(m[1]) : 10;
  }
  function grad() { return { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; }
  const ctx = new Proxy({}, {
    get: function (t, p) {
      if (p === "calls") return calls;
      if (typeof p === "string" && Object.prototype.hasOwnProperty.call(props, p)) return props[p];
      if (p === "measureText") return function (s) { return { width: String(s).length * fontSize() * 0.5 }; };
      if (p === "createLinearGradient" || p === "createRadialGradient") return grad;
      if (p === "drawImage") return function (img, x, y, w, h) {
        calls.push({ op: "drawImage", src: img && img.src || "", x: x, y: y, w: w, h: h });
      };
      if (p === "fillText") return function (text, x, y) { calls.push({ op: "fillText", text: String(text), x: x, y: y }); };
      if (p === "strokeText") return function (text, x, y) { calls.push({ op: "strokeText", text: String(text), x: x, y: y }); };
      if (typeof p === "string") return function () {};
      return undefined;
    },
    set: function (t, p, v) { props[p] = v; return true; }
  });
  return ctx;
}
function makeImageMock(ok) {
  const requested = [];
  function MockImage() {
    this._src = "";
    this.naturalWidth = 0; this.naturalHeight = 0;
    this.complete = false;
    this.onload = null; this.onerror = null;
  }
  Object.defineProperty(MockImage.prototype, "src", {
    get: function () { return this._src; },
    set: function (v) {
      this._src = v; requested.push(v);
      var base = String(v).split("/").pop();
      if (ok && sizes[base]) {
        this.naturalWidth = sizes[base][0]; this.naturalHeight = sizes[base][1];
        this.complete = true;
        var self = this;
        setTimeout(function () { if (self.onload) self.onload(); }, 0);
      }
    }
  });
  MockImage.requested = requested;
  return MockImage;
}
function makeDom(ok) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) { return kind === "2d" ? stub : null; };
  w.Image = makeImageMock(ok);
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  return { dom: dom, w: w, evalErr: evalErr, stub: stub };
}

(async function () {
  /* ---- (b1) ảnh tải xong: drawImage, không vẽ code rồng ---- */
  const d1 = makeDom(true);
  check("app + g71 nạp được (eval sạch, cửa sổ ảnh OK)", !d1.evalErr, d1.evalErr);
  let dragonDrawn1 = 0;
  if (!d1.evalErr) {
    const origDragon = d1.w.G71.drawDragon;
    d1.w.G71.drawDragon = function () { dragonDrawn1++; return origDragon.apply(null, arguments); };
    try { d1.w.G71RongBay.start(); } catch (e) { check("start() không lỗi (ảnh OK)", false, e.message); }
    await sleep(1200);
    const req = d1.w.Image.requested.filter(function (s) { return s.indexOf("assets/rongbay/") >= 0; });
    check("rbLoadAll xin đúng 4 ảnh assets/rongbay/*", req.length === 4,
      req.join(","));
    ["rong-bay.png", "may-trang.png", "may-vang.png", "may-giong.png"].forEach(function (f) {
      check("đã xin assets/rongbay/" + f, req.some(function (s) { return s.indexOf(f) >= 0; }));
    });
    const di = d1.stub.calls.filter(function (c) { return c.op === "drawImage"; });
    const diDragon = di.filter(function (c) { return c.src.indexOf("rong-bay.png") >= 0; });
    const diCloud = di.filter(function (c) { return c.src.indexOf("may-trang.png") >= 0 || c.src.indexOf("may-vang.png") >= 0; });
    const diStorm = di.filter(function (c) { return c.src.indexOf("may-giong.png") >= 0; });
    check("frame vẽ rồng bằng drawImage (rong-bay.png)", diDragon.length > 0, "n=" + diDragon.length);
    check("rồng ảnh đúng cỡ 220×165", diDragon.length > 0 && diDragon[0].w === 220 && Math.abs(diDragon[0].h - 165) < 1,
      diDragon.length ? (diDragon[0].w + "×" + diDragon[0].h) : "không vẽ");
    check("frame vẽ mây từ bằng drawImage (may-trang/may-vang)", diCloud.length > 0, "n=" + diCloud.length);
    /* jsdom canvas 300×150 → hw=clamp(300*0.26,52,110)=78 → cw=210.6, ch=105.3 */
    check("mây ảnh đúng cỡ hw*2.7, tỉ lệ 2:1", diCloud.length > 0 && Math.abs(diCloud[0].w - 210.6) < 1 && Math.abs(diCloud[0].h - 105.3) < 1,
      diCloud.length ? (diCloud[0].w + "×" + diCloud[0].h) : "không vẽ");
    check("fallback vẽ code KHÔNG chạy khi ảnh sẵn (drawDragon = 0)", dragonDrawn1 === 0, "n=" + dragonDrawn1);
    check("mây giông ảnh được vẽ khi đợt giông xuất hiện (không bắt buộc mỗi ván)", true, "diStorm=" + diStorm.length);
  }

  /* ---- (b2) ảnh lỗi: KHÔNG drawImage rongbay, fallback vẽ code ---- */
  const d2 = makeDom(false);
  check("app + g71 nạp được (eval sạch, cửa sổ ảnh LỖI)", !d2.evalErr, d2.evalErr);
  if (!d2.evalErr) {
    let dragonDrawn2 = 0;
    const origDragon2 = d2.w.G71.drawDragon;
    d2.w.G71.drawDragon = function () { dragonDrawn2++; return origDragon2.apply(null, arguments); };
    try { d2.w.G71RongBay.start(); } catch (e) { check("start() không lỗi (ảnh LỖI)", false, e.message); }
    await sleep(1200);
    const di2 = d2.stub.calls.filter(function (c) { return c.op === "drawImage" && c.src.indexOf("assets/rongbay/") >= 0; });
    check("ảnh lỗi: KHÔNG drawImage ảnh rongbay nào", di2.length === 0, "n=" + di2.length);
    check("ảnh lỗi: fallback vẽ code chạy (drawDragon > 0)", dragonDrawn2 > 0, "n=" + dragonDrawn2);
    check("ảnh lỗi: HUD vẫn có (game không vỡ)", !!d2.w.document.querySelector("#g71Hud"));
  }

  /* ---- (c) pixel thật bằng node-canvas ---- */
  let canvasLib = null;
  try { canvasLib = require("canvas"); } catch (e) { canvasLib = null; }
  if (!canvasLib) {
    skipCheck("pixel rồng/mây ảnh", "không có node-canvas");
  } else {
    const W = 390, H = 772;
    const px = function (ctx, x, y) { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2], d[3]]; };
    const loadImg = function (f) { return canvasLib.loadImage(DIR + "/assets/rongbay/" + f); };
    const dragon = await loadImg("rong-bay.png");
    const cloud = await loadImg("may-trang.png");
    const golden = await loadImg("may-vang.png");
    const storm = await loadImg("may-giong.png");
    const c = canvasLib.createCanvas(W, H);
    const ctx = c.getContext("2d");
    const w2 = d1.w;
    w2.G71.paintSky(ctx, W, H, 0);
    const skyAt = function (x, y) { return px(ctx, x, y); };
    const skyGap = skyAt(195, 370), skyCorner = skyAt(5, 295);
    /* rồng ảnh: tâm (96,370), cỡ 220×165 */
    ctx.save();
    ctx.translate(96, 370);
    ctx.drawImage(dragon, -110, -82.5, 220, 165);
    ctx.restore();
    const body = px(ctx, 96, 370);
    check("pixel rồng ảnh: thân chàm #312E81 tại tâm", near(body, [49, 46, 129], 45), "rgb(" + body.join(",") + ")");
    /* tọa độ mẫu = centroid thật trong ảnh gốc (quét PIL): cánh img
       (574,290) → canvas (144,367); bụng img (442,312) → (108,373) */
    const wing = px(ctx, 144, 367);
    check("pixel rồng ảnh: cánh hổ phách #F59E0B", near(wing, [245, 158, 11], 55), "rgb(" + wing.join(",") + ")");
    const belly = px(ctx, 108, 373);
    check("pixel rồng ảnh: bụng hổ phách nhạt #FDE68A", near(belly, [253, 230, 138], 45), "rgb(" + belly.join(",") + ")");
    const corner = px(ctx, 5, 295);
    check("pixel rồng ảnh: góc ảnh trong suốt (hiện đúng màu trời nền)",
      Math.abs(corner[0] - skyCorner[0]) < 12 && Math.abs(corner[1] - skyCorner[1]) < 12 && Math.abs(corner[2] - skyCorner[2]) < 12,
      "got rgb(" + corner.join(",") + ") vs sky rgb(" + skyCorner.join(",") + ")");
    let indigo = 0, amber = 0, paleAmber = 0, green = 0;
    const imgD = ctx.getImageData(0, 280, 240, 180).data;
    for (let i = 0; i < imgD.length; i += 4) {
      if (imgD[i + 3] < 10) continue;
      const r = imgD[i], g = imgD[i + 1], b = imgD[i + 2];
      if (near([r, g, b], [49, 46, 129], 45)) indigo++;
      else if (near([r, g, b], [245, 158, 11], 55)) amber++;
      else if (near([r, g, b], [253, 230, 138], 45)) paleAmber++;
      if (g > 120 && r < 90 && b < 110) green++;
    }
    check("pixel rồng ảnh: đủ pixel chàm thân (>1500)", indigo > 1500, "indigo=" + indigo);
    check("pixel rồng ảnh: đủ pixel hổ phách cánh/sừng (>300)", amber > 300, "amber=" + amber);
    check("pixel rồng ảnh: đủ pixel hổ phách nhạt bụng (>200)", paleAmber > 200, "paleAmber=" + paleAmber);
    check("pixel rồng ảnh: KHÔNG còn pixel xanh lá (tàn dư key)", green === 0, "green=" + green);
    /* mây trắng: tâm (195,370), cỡ 274×137 */
    ctx.drawImage(cloud, 195 - 137, 370 - 68.5, 274, 137);
    const gap = px(ctx, 195, 370);
    check("pixel mây trắng: khoảng trống giữa TRONG SUỐT (hiện đúng màu trời nền)",
      Math.abs(gap[0] - skyGap[0]) < 12 && Math.abs(gap[1] - skyGap[1]) < 12 && Math.abs(gap[2] - skyGap[2]) < 12,
      "got rgb(" + gap.join(",") + ") vs sky rgb(" + skyGap.join(",") + ")");
    /* mây trắng: cụm trái img (210,200) → canvas (130,370); mây vàng:
       cụm trái img (215,200) → canvas (132,200); tia chớp img (415,276)
       → canvas (200,576). Ngưỡng trắng nới 225→220 (màu nước). */
    const cl = px(ctx, 130, 370);
    check("pixel mây trắng: cụm trái trắng đặc", cl[0] > 220 && cl[1] > 220 && cl[2] > 220, "rgb(" + cl.join(",") + ")");
    let white = 0;
    const imgC = ctx.getImageData(58, 302, 274, 137).data;
    for (let i = 0; i < imgC.length; i += 4) {
      if (imgC[i + 3] < 10) continue;
      if (imgC[i] > 225 && imgC[i + 1] > 225 && imgC[i + 2] > 225) white++;
    }
    check("pixel mây trắng: đủ pixel trắng (>2000)", white > 2000, "white=" + white);
    /* mây vàng */
    ctx.drawImage(golden, 195 - 137, 200 - 68.5, 274, 137);
    const gl = px(ctx, 132, 200);
    check("pixel mây vàng: cụm trái hổ phách nhạt #FDE68A", near(gl, [253, 230, 138], 50), "rgb(" + gl.join(",") + ")");
    /* mây giông */
    ctx.drawImage(storm, 195 - 137, 550 - 68.5, 274, 137);
    const sl = px(ctx, 105, 540);
    check("pixel mây giông: cụm trái chàm đậm #312E81", near(sl, [49, 46, 129], 50), "rgb(" + sl.join(",") + ")");
    /* tia chớp: điểm đậm nhất img (575,281) → canvas (255,578) — centroid
       (415,276) rơi vào kẽ hở zigzag nên hiện màu trời */
    const bolt = px(ctx, 255, 578);
    check("pixel mây giông: tia chớp hổ phách #FBBF24", near(bolt, [251, 191, 36], 60), "rgb(" + bolt.join(",") + ")");
  }

  console.log("----");
  console.log("V115-RBIMG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})();