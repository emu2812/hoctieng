/* Probe ảnh Canva Rồng Lửa v80 (assets/ronglua/).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_rong_lua_art.js
   Kiểm tra: (A) 9 ảnh tối ưu đúng định dạng/kích thước/dung lượng, bản gốc
   còn nguyên; (B) sw.js precache đủ 9 PNG + cache v80; (C) code g71_rong_lua.js
   có bộ nạp ảnh + nhánh vẽ bằng ảnh + bản vẽ code làm dự phòng còn nguyên;
   (D) luồng DOM thật: bản đồ/cửa hàng/HUD dùng <img> ảnh Canva, luật chơi
   không đổi; (E) trong jsdom ảnh không load được nên đường vẽ fallback
   bằng code phải chạy (ghi lại qua ctx giả) và không được gọi drawImage.
   Vẻ đẹp render thật + máy thật KHÔNG đo được bằng probe này.
   Không đẩy live. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DRAFT = BASE + "/ielts-rebuild";
const ART = DRAFT + "/assets/ronglua";
const SRC_ART = BASE + "/rong-lua-art";
const htmlSrc = fs.readFileSync(DRAFT + "/index.html", "utf8");
const configSrc = fs.readFileSync(DRAFT + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DRAFT + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DRAFT + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js"]
  .map(function (f) { return fs.readFileSync(DRAFT + "/" + f, "utf8"); });
const swSrc = fs.readFileSync(DRAFT + "/sw.js", "utf8");
const rlSrc = g71Src[4];
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/* PNG: magic 8 byte + IHDR (rộng/cao BE, bit depth, color type; 6 = RGBA). */
function pngInfo(p) {
  const b = fs.readFileSync(p);
  if (b.length < 29 || b[0] !== 0x89 || b[1] !== 0x50 || b[2] !== 0x4E || b[3] !== 0x47) return null;
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), depth: b[24], color: b[25], bytes: b.length };
}

/* ---- A. Ảnh tối ưu trên đĩa ---- */
const EXPECT = {
  "nen-rung.png": { w: 1600, h: 900, src: "nen-rung-1920x1080.png" },
  "rong-lua-nho.png": { max: 512, src: "rong-lua-nho.png" },
  "quai-bong-toi.png": { max: 512, src: "quai-bong-toi.png" },
  "quai-lua-badge.png": { w: 128, h: 128, src: "quai-lua.png" },
  "quai-nuoc-badge.png": { w: 128, h: 128, src: "quai-nuoc.png" },
  "quai-dien-badge.png": { w: 128, h: 128, src: "quai-dien.png" },
  "dong-xu-vang.png": { max: 512, src: "dong-xu-vang.png" },
  "binh-thuoc.png": { max: 512, src: "binh-thuoc.png" },
  "khien.png": { max: 512, src: "khien.png" }
};
let totalOpt = 0, totalSrc = 0, allPng = true, allRgba = true, allSize = true;
Object.keys(EXPECT).forEach(function (f) {
  const p = path.join(ART, f);
  const info = fs.existsSync(p) ? pngInfo(p) : null;
  if (!info) { allPng = false; return; }
  const e = EXPECT[f];
  if (e.w && (info.w !== e.w || info.h !== e.h)) allSize = false;
  if (e.max && Math.max(info.w, info.h) > e.max) allSize = false;
  if (info.color !== 6 || info.depth !== 8) allRgba = false;
  totalOpt += info.bytes;
  totalSrc += fs.statSync(path.join(SRC_ART, e.src)).size;
});
check("đủ 9 ảnh tối ưu trong assets/ronglua/, đều là PNG hợp lệ", allPng);
check("đều RGBA (color type 6, 8-bit) — nền trong suốt giữ nguyên", allRgba);
check("kích thước đúng quy ước: nền 1600x900, sprite ≤512, huy hiệu 128x128", allSize);
check("tổng ảnh tối ưu ≤4MB (gốc ~20,9MB)", totalOpt <= 4 * 1024 * 1024, (totalOpt / 1024).toFixed(0) + "KB");
check("mỗi ảnh tối ưu nhẹ hơn bản gốc (bản gốc còn nguyên trong rong-lua-art/)",
  Object.keys(EXPECT).every(function (f) {
    return fs.existsSync(path.join(SRC_ART, EXPECT[f].src))
      && fs.statSync(path.join(SRC_ART, EXPECT[f].src)).size > fs.statSync(path.join(ART, f)).size;
  }), "tổng gốc " + (totalSrc / 1024 / 1024).toFixed(1) + "MB -> tối ưu " + (totalOpt / 1024 / 1024).toFixed(1) + "MB");

/* ---- B. sw.js precache + cache ---- */
check("sw.js cache v80 + precache đủ 9 PNG + đủ 5 file g71; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  swSrc.includes("ielts-cache-v359")
  && Object.keys(EXPECT).every(function (f) { return swSrc.includes("assets/ronglua/" + f); })
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js"]
    .every(function (f) { return swSrc.includes(f); }),
  "precache thiếu PNG sẽ làm ảnh không lên khi offline");

/* ---- C. Code: bộ nạp ảnh + nhánh ảnh + fallback code còn nguyên ---- */
check("code có bộ nạp ảnh (RL_ART + RL_IMGS đủ 9 file + rlReady/rlDrawCover/rlImgTag)",
  rlSrc.includes('var RL_ART = "assets/ronglua/"')
  && ["bg", "dragon", "monster", "badge_fire", "badge_water", "badge_elec", "coin", "potion", "shield"]
    .every(function (k) { return rlSrc.includes(k + ":"); })
  && rlSrc.includes("function rlReady") && rlSrc.includes("function rlDrawCover")
  && rlSrc.includes("function rlImgTag"));
check("paintForest: ảnh cover khi có, code khi không (gradient trời + hàng cây còn nguyên)",
  rlSrc.includes('if (useImg) {') && rlSrc.includes('rlDrawCover(ctx, "bg1", W, H)') && rlSrc.includes('rlDrawCover(ctx, "bg3", W, H)')
  && rlSrc.includes("createLinearGradient(0, 0, 0, H)") && rlSrc.includes("Hàng cây giữa"));
check("drawDragonUp: nhánh ảnh (bổng + nghiêng + nhấp nháy khi bị thương), code cũ còn nguyên",
  rlSrc.includes('if (rlReady("dragon"))') && rlSrc.includes("Math.sin(t / 500)")
  && rlSrc.includes("Cánh hổ phách hai bên"));
check("drawMonster: nhánh ảnh quái + vòng khóa hổ phách, thân code còn nguyên làm dự phòng",
  rlSrc.includes('if (rlReady("monster"))') && rlSrc.includes("Thân khối bóng tối (bản vẽ code, dự phòng)")
  && rlSrc.includes("Gai bóng tối trên đầu"));
check("huy hiệu hệ: đĩa màu hệ đặc (r=17) + icon hệ nét trắng, không dùng ảnh badge Canva làm nền (v105e)",
  rlSrc.includes("ctx.arc(bgx, bgy, 17")
  && rlSrc.includes("drawElIcon(ctx, m.weak, bgx, bgy, 12, true)")
  && rlSrc.indexOf("drawImage(rlImg[badgeKey]") < 0
  && rlSrc.indexOf("drawElBadge(ctx, m.weak, bgx, bgy") < 0);
check("DOM dùng ảnh Canva: bản đồ (coin/shield), cửa hàng (potion/shield), HUD (coin), tag khiên",
  rlSrc.includes('rlImgTag("coin", 20)') && rlSrc.includes('rlImgTag("shield", 20)')
  && rlSrc.includes('rlImgTag("potion", 22)') && rlSrc.includes('rlImgTag("shield", 22)')
  && rlSrc.includes('rlImgTag("coin", 16)') && rlSrc.includes('rlImgTag("shield", 18)'));
check("logic game không đổi: damageFor/battleSize/trùm còn nguyên trong code",
  rlSrc.includes("function damageFor") && rlSrc.includes("battleSize: function (level, battle)")
  && rlSrc.includes("isBoss"));

/* ---- D+E. Runtime jsdom: ctx giả ghi lại đường vẽ; ảnh không load được ---- */
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
/* ctx 2D giả: nuốt mọi lệnh vẽ, ghi lại những lệnh cần kiểm. */
const drawLog = { drawImage: 0, gradient: 0, arc: 0, fillRect: 0, ellipse: 0 };
w.HTMLCanvasElement.prototype.getContext = function () {
  const grad = { addColorStop: function () {} };
  return new w.Proxy({}, {
    get: function (t, p) {
      if (p === "createLinearGradient" || p === "createRadialGradient") return function () { drawLog.gradient++; return grad; };
      if (p === "measureText") return function () { return { width: 10 }; };
      if (p === "drawImage") return function () { drawLog.drawImage++; };
      if (p === "arc") return function () { drawLog.arc++; };
      if (p === "fillRect") return function () { drawLog.fillRect++; };
      if (p === "ellipse") return function () { drawLog.ellipse++; };
      if (p in t) return t[p];
      return function () {};
    },
    set: function (t, p, v) { t[p] = v; return true; }
  });
};
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 5 file g71 nạp được (eval sạch, kể cả bộ nạp ảnh mới)", evalOk, evalErr);
const RL = w.G71RongLua, L = RL && RL.logic;
check("G71RongLua.art export đúng: base + đủ 9 file ảnh",
  !!(RL && RL.art) && RL.art.base === "assets/ronglua/"
  && ["bg", "dragon", "monster", "badge_fire", "badge_water", "badge_elec", "coin", "potion", "shield"]
    .every(function (k) { return RL.art.files[k]; })
  && RL.art.files.bg === "nen-rung.png" && RL.art.files.dragon === "rong-lua-nho.png"
  && RL.art.files.monster === "quai-bong-toi.png", RL && RL.art && JSON.stringify(RL.art.files));
check("trong jsdom ảnh không load được: art.ready() false cho bg/dragon/monster (đường fallback chạy)",
  typeof RL.art.ready === "function"
  && RL.art.ready("bg") === false && RL.art.ready("dragon") === false && RL.art.ready("monster") === false);
check("logic không đổi sau khi sửa vẽ: damageFor đúng/sai hệ + battleSize ải 1",
  L.damageFor(3, 1, true, 0) === 2 && L.damageFor(3, 1, false, 0) === 1
  && L.battleSize(1, 1) === 4 && L.battleSize(1, 3) === 6);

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
  for (let guard = 0; guard < 600; guard++) {
    const d = RL.debug();
    if (!d.battle || d.battle.over) return d.battle && d.battle.over;
    if (!typeMonsterWord(d.battle)) {
      /* v117: quái sau ở trạng thái "waiting", chỉ kích hoạt ở tick (rAF)
         khi quái trước đã hạ — chờ 1 nhịp rồi thử lại. */
      await sleep(40);
      continue;
    }
    await sleep(30);
  }
  return "guard";
}

(async function () {
  w.eval("state.trackChosen = true;");
  w.eval("state.rongLua = { gold: 30, dict: {}, unlocked: 1, cleared: {}, shield: 0 };");
  w.eval("go('games')");
  await sleep(30);
  const rlBtn = w.document.querySelector('[data-g71game="ronglua"]');
  rlBtn.click();
  await sleep(30);
  const mapHtml = (w.document.querySelector("#rlMap") || {}).innerHTML || "";
  check("bản đồ: vàng dùng ảnh coin Canva (img src assets/ronglua/dong-xu-vang.png)",
    mapHtml.includes('src="assets/ronglua/dong-xu-vang.png"') && mapHtml.indexOf("Vàng: 30") >= 0, mapHtml.slice(0, 200));
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(120); /* để vài khung hình chạy qua ctx giả */
  let d = RL.debug();
  check("vào ải 1 trận 1: HUD có ảnh coin Canva",
    d.mode === "battle" && (w.document.querySelector("#g71Hud").innerHTML || "").includes('src="assets/ronglua/dong-xu-vang.png"'));
  check("fallback vẽ bằng code chạy thật trong khung hình: gradient trời + arc + ellipse được gọi",
    drawLog.gradient > 0 && drawLog.arc > 0 && drawLog.ellipse > 0,
    JSON.stringify(drawLog));
  check("fallback không gọi drawImage lần nào (ảnh chưa sẵn sàng trong jsdom)",
    drawLog.drawImage === 0, JSON.stringify(drawLog));
  const over1 = await winBattle();
  await sleep(30);
  d = RL.debug();
  check("thắng trận 1: qua cửa hàng, vàng 30+20=50",
    over1 === "win" && d.mode === "shop" && d.rl.gold === 50, "mode=" + d.mode + " gold=" + (d.rl && d.rl.gold));
  const shopHtml = (w.document.querySelector("#rlShop") || {}).innerHTML || "";
  check("cửa hàng: bình máu + khiên dùng ảnh Canva",
    shopHtml.includes('src="assets/ronglua/binh-thuoc.png"')
    && shopHtml.includes('src="assets/ronglua/khien.png"')
    && shopHtml.indexOf("Bình máu") >= 0 && shopHtml.indexOf("Khiên") >= 0);
  w.document.querySelector("#rlBuyShield").click();
  await sleep(20);
  d = RL.debug();
  check("mua khiên 25 vàng vẫn chạy: vàng còn 25, khiên 1",
    d.rl.gold === 25 && d.rl.shield === 1, "gold=" + d.rl.gold + " shield=" + d.rl.shield);
  w.document.querySelector("#rlShopMap").click();
  await sleep(20);
  const mapHtml2 = (w.document.querySelector("#rlMap") || {}).innerHTML || "";
  check("về bản đồ: khiên dùng ảnh Canva + vàng 25",
    mapHtml2.includes('src="assets/ronglua/khien.png"') && mapHtml2.indexOf("Vàng: 25") >= 0);
  w.document.querySelector("#g71Exit").click();
  await sleep(20);
  check("thoát sân: gỡ khỏi DOM, dọn trạng thái",
    !w.document.querySelector("#g71Stage") && RL.debug().battle === null);

  console.log("TONG RONG LUA ART: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});