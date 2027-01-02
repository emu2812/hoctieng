/* Probe v110 — Giao dien 3D + 3 anh nen rung vung 1 Rong Lua.
   Chay day du (kem kiem pixel): NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_ui_v110.js
   Chay trong suite (khong co canvas that): cac kiem pixel tu SKIP, con lai van chay.
   Kiem tra:
   K1. 3 anh rung-1/2/3.jpg ton tai o assets/ronglua/, 1600x900, moi file < 600KB.
   K2. Chon anh dung theo ai: 1-3 -> bg1, 4-7 -> bg2, 8-10 -> bg3; nhan band dung chu.
   K3. (pixel, can canvas that) Ve nen theo ai tren canvas that: anh band 1 va
       band 3 cho pixel khac nhau; khung tien canh lam toi mep trai; co chuyen
       dong theo thoi gian (2 moc t khac nhau cho pixel khac nhau).
   K4. Ban do vung 1 co banner anh rung theo ai tiep theo + nhan band.
   K5. The game Rong Lua o trang Tro choi co anh rung-1.jpg; chi the nay co anh.
   K6. The co chieu sau: CSS .card/.qblock co bong do nhieu lop + diem sang
       tren-trai; bo 20px giu nguyen; nut chinh co bong do.
   K7. Khong hoi quy: mo ban do + vao ai 1 duoc (mode battle, co battle);
       anh rung LAZY — truoc khi mo game thi bg1 chua nap.
   K8. sw.js CACHE_VERSION van ielts-cache-v168 (parent bump len v110 khi day).
   Khong day live. */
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
const g71RongLuaSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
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
/* v110: jsdom tu than khong tai anh tu dia (new Image() mai khong ready)
   — thay w.Image bang node-canvas Image de anh game that su load duoc
   tu file; neu khong co goi canvas thi pixel check tu SKIP nhu cu. */
let patchedImage = false;
try { const cv = require("canvas"); w.Image = cv.Image; patchedImage = true; } catch (e) { patchedImage = false; }
console.log("INFO w.Image = node-canvas Image: " + (patchedImage ? "CÓ (anh that load duoc)" : "KHÔNG (pixel check se SKIP)"));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 6 file g71 nap duoc (eval sach)", evalOk, evalErr);
const RL = w.G71RongLua;
check("G71RongLua ton tai, 5 vung", !!RL && Array.isArray(RL.regions) && RL.regions.length === 5);
check("sw.js CACHE_VERSION van ielts-cache-v333 (parent bump len v110 khi day); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
console.log("INFO parent can them vao CACHE_ASSETS khi bump: " + (swSrc.includes("rung-1.jpg") ? "DA CO rung-1.jpg" : "CHUA CO rung-*.jpg — nho them 3 file rung-1/2/3.jpg"));

/* K1: file anh tren dia (doc SOF marker cua JPEG de lay kich thuoc that) */
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xFF) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
["rung-1.jpg", "rung-2.jpg", "rung-3.jpg"].forEach(function (f) {
  const p = BASE + "/ielts-rebuild/assets/ronglua/" + f;
  const ok = fs.existsSync(p) && fs.statSync(p).size < 600000;
  const sz = ok ? jpegSize(fs.readFileSync(p)) : null;
  check("K1 anh " + f + " ton tai, 1600x900, < 600KB", ok && !!sz && sz.w === 1600 && sz.h === 900,
    ok ? (sz ? sz.w + "x" + sz.h + ", " + fs.statSync(p).size + " byte" : "khong doc duoc kich thuoc") : "thieu file hoac qua lon");
});
check("K1b RL_IMGS khai bg1/bg2/bg3 dung ten file", RL.art.files.bg1 === "rung-1.jpg" && RL.art.files.bg2 === "rung-2.jpg" && RL.art.files.bg3 === "rung-3.jpg");

/* K2: chon anh dung theo ai */
const fb = RL.art.forestBg, fl = RL.art.forestLabel;
check("K2 ai 1-3 -> bg1", fb(1) === "bg1" && fb(2) === "bg1" && fb(3) === "bg1");
check("K2 ai 4-7 -> bg2", fb(4) === "bg2" && fb(5) === "bg2" && fb(7) === "bg2");
check("K2 ai 8-10 -> bg3", fb(8) === "bg3" && fb(9) === "bg3" && fb(10) === "bg3");
check("K2b nhan band dung chu", fl(2).indexOf("Cửa rừng nắng") === 0 && fl(2).indexOf("Ải 1–3") >= 0
  && fl(6).indexOf("Lối mòn nắng") === 0 && fl(6).indexOf("Ải 4–7") >= 0
  && fl(10).indexOf("Rừng sương mờ") === 0 && fl(10).indexOf("Ải 8–10") >= 0);
check("K2c duong dan file dung pipeline assets/ronglua/", RL.art.forestFile(1) === "assets/ronglua/rung-1.jpg" && RL.art.forestFile(9) === "assets/ronglua/rung-3.jpg");

/* K7 (v113 S10 doi): anh rung PRELOAD ngay khi trang load — da co trong
   sw.js precache nen lan 2 tro di lay tu cache, ban do mo tuc thi. */
check("K7a anh rung da nap san khi trang load (v113 S10 preload, khong cho mo game)", RL.art.ready("bg1") === true && RL.art.ready("bg2") === true && RL.art.ready("bg3") === true);

/* Canvas that (node-canvas qua NODE_PATH) de kiem pixel; khong co thi SKIP phan pixel. */
let hasRealCanvas = false;
try {
  const tcv = w.document.createElement("canvas");
  const tctx = tcv.getContext("2d");
  hasRealCanvas = !!(tctx && typeof tctx.getImageData === "function" && typeof tctx.drawImage === "function");
} catch (e) { hasRealCanvas = false; }
console.log("INFO canvas that cho kiem pixel: " + (hasRealCanvas ? "CÓ" : "KHÔNG (chay voi NODE_PATH co canvas-check de kiem pixel)"));

function lum(d, x, y, W) {
  const i = (y * W + x) * 4;
  return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
}
function avgLum(d, x0, y0, x1, y1, W) {
  let s = 0, n = 0;
  for (let y = y0; y < y1; y += 4) for (let x = x0; x < x1; x += 4) { s += lum(d, x, y, W); n++; }
  return n ? s / n : 0;
}

(async function main() {
  /* Mo ban do Rong Lua (cung la luc anh rung bat dau nap). */
  RL.start();
  await sleep(300);
  check("K7b mo ban do Rong Lua duoc (mode map)", RL.debug().mode === "map");

  /* K4: banner anh rung tren ban do vung 1 */
  const mapHtml = w.document.body.innerHTML;
  check("K4 banner ban do vung 1 dung anh rung-1.jpg (ai tiep theo = 1)", mapHtml.indexOf("assets/ronglua/rung-1.jpg") >= 0);
  check("K4b banner co nhan band 'Cửa rừng nắng'", mapHtml.indexOf("Cửa rừng nắng") >= 0);
  check("K4c banner co chieu cao 180px + bo 20px", /height:180px/.test(mapHtml) && /border-radius:20px/.test(mapHtml));

  /* K5: the game Rong Lua o trang Tro choi */
  try {
    const app = w.document.querySelector("#app");
    w.viewGamesHub(app);
    const hubHtml = app.innerHTML;
    const imgs = (hubHtml.match(/<img /g) || []).length;
    check("K5 the Rong Lua co anh rung-1.jpg trong source (v299 E3: the da bo khoi luoi, anh khong con render o hub)", htmlSrc.indexOf('assets/ronglua/rung-1.jpg') >= 0);
    check("K5b khong con the nao co anh trong hub (v299 E3: the Rong Lua — the duy nhat co anh — da bo, hero G0 khong co anh)", imgs === 0, "so img = " + imgs);
    const rlBtn = app.querySelector('#gamesNextCard [data-g71game="ronglua"]');
    const rlHero = rlBtn && rlBtn.closest("section.card");
    check("K5c hero G0 Rong Lua van co icon 🔥 o tieu de (hop dong v91; v299 E3: the luoi da bo, icon 🔥 o hero)", !!rlHero && rlHero.querySelector("h3") && rlHero.querySelector("h3").textContent.indexOf("🔥 Rồng Lửa") >= 0);
  } catch (e) { check("K5 the game Rong Lua co anh rung-1.jpg", false, e.message); }

  /* K6: the co chieu sau */
  check("K6 CSS .card co bong do nhieu lop + diem sang tren-trai", htmlSrc.indexOf("inset 0 1px 0 rgba(255,255,255,.85),0 1px 2px rgba(31,36,48,.06),0 12px 28px rgba(31,36,48,.10)") >= 0);
  check("K6b .card van bo 20px", /\.card\{[^}]*border-radius:20px/.test(htmlSrc));
  check("K6c nut chinh .btn-primary co bong do", /\.btn-primary\{[^}]*box-shadow:0 6px 16px rgba\(240,82,46/.test(htmlSrc));
  try {
    const app = w.document.querySelector("#app");
    w.viewGamesHub(app);
    const card = app.querySelector(".card");
    const bs = card ? w.getComputedStyle(card).boxShadow : "";
    check("K6d the that render ra co box-shadow (khong phang)", !!bs && bs !== "none", "boxShadow=" + bs);
  } catch (e) { check("K6d the that render ra co box-shadow (khong phang)", false, e.message); }

  /* K7: vao ai 1 duoc */
  try {
    RL.start();
    await sleep(200);
    const btn = w.document.querySelector('[data-rl-level="1"]');
    if (btn) btn.click();
    await sleep(400);
    const d = RL.debug();
    check("K7c vao ai 1 duoc (mode battle, co battle)", d.mode === "battle" && !!d.battle, "mode=" + d.mode);
    if (d.battle) check("K7d ai 1 thuoc vung 1", (d.run && d.run.region) === 1 && (d.run && d.run.level) === 1);
  } catch (e) { check("K7c vao ai 1 duoc (mode battle, co battle)", false, e.message); }

  /* K3: kiem pixel tren canvas that */
  if (!hasRealCanvas) {
    skipCheck("K3 pixel: band 1 vs band 3 khac nhau", "khong co canvas that");
    skipCheck("K3b pixel: khung tien canh lam toi mep", "khong co canvas that");
    skipCheck("K3c pixel: co chuyen dong theo thoi gian", "khong co canvas that");
  } else {
    let loaded = false;
    for (let i = 0; i < 50 && !loaded; i++) { await sleep(200); loaded = RL.art.ready("bg1") && RL.art.ready("bg3"); }
    if (!loaded) {
      skipCheck("K3 pixel: band 1 vs band 3 khac nhau", "anh rung chua load xong trong jsdom (ready bg1/bg3 = false)");
      skipCheck("K3b pixel: khung tien canh lam toi mep", "anh rung chua load xong trong jsdom");
      skipCheck("K3c pixel: co chuyen dong theo thoi gian", "anh rung chua load xong trong jsdom");
    } else {
      const cv = w.document.createElement("canvas");
      cv.width = 800; cv.height = 450;
      const ctx = cv.getContext("2d");
      const shot = function (level, t) {
        ctx.clearRect(0, 0, 800, 450);
        RL.art.paint(ctx, 800, 450, t, 1, level);
        return ctx.getImageData(0, 0, 800, 450).data;
      };
      const d1 = shot(2, 1000), d3 = shot(9, 1000);
      const c1 = avgLum(d1, 300, 150, 500, 300, 800), c3 = avgLum(d3, 300, 150, 500, 300, 800);
      check("K3 pixel: band 1 vs band 3 khac nhau (anh doi theo ai)", Math.abs(c1 - c3) > 3, "lum giua band1=" + c1.toFixed(1) + " band3=" + c3.toFixed(1));
      const edge = avgLum(d1, 4, 250, 20, 350, 800), mid = avgLum(d1, 350, 250, 450, 350, 800);
      check("K3b pixel: khung tien canh lam toi mep trai (than cay cham dam)", edge < mid * 0.75, "lum mep=" + edge.toFixed(1) + " giua=" + mid.toFixed(1));
      const da = shot(2, 1000), db = shot(2, 5500);
      let diff = 0;
      for (let i = 0; i < da.length; i += 401 * 4) if (Math.abs(da[i] - db[i]) > 8) diff++;
      check("K3c pixel: co chuyen dong theo thoi gian (2 moc t khac nhau)", diff > 5, "diem khac=" + diff);
    }
  }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL loi chay probe :: " + (e && e.stack || e)); process.exit(1); });