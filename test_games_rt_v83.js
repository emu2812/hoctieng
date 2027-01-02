/* Probe chơi thời gian thực v83 (Bùi chọn Hướng 1, 18:23 05/11: "chơi thời
   gian thực, né và bắn" — thua vì bị trúng đòn/chậm tay, không phải vì
   trả lời sai).
   Chạy: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_rt_v83.js
   (mac dinh PROBE_BASE = cay that).
   Kiểm tra: (1) Luyện Gõ: lái tàu được (kẹp mép), thiên thạch rơi + đâm
   tàu mất tim + ân hạn 500ms, đá rơi xa tàu không sao, gõ sai không mất
   tim; (2) Rồng Bay: đợt mây trôi từ phải sang, bay vào mây đúng +điểm,
   bay vào mây sai mất tim, mây giông đâm phải mất tim / né được thì
   không sao; (3) Rồng Lửa: rồng lái được (kẹp biên), quái bắn đạn, đạn
   trúng rồng mất tim, né đạn thì không mất tim, quái đụng rồng mất tim;
   (4) DOM: sân khấu 2 game mở đúng + hint nói rõ cách chơi mới; Rồng
   Lửa trên DOM thật: phím mũi tên lái rồng, quái bắn đạn thật trong
   vòng lặp khung, kéo chuột né được đạn.
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js"]
  .map(function (f) { return fs.readFileSync(TREE + "/" + f, "utf8"); });
const swSrc = fs.readFileSync(TREE + "/sw.js", "utf8");
const rbSrc = fs.readFileSync(TREE + "/g71_rong_bay.js", "utf8"); /* v267 S-1/C-2: kiem pill nghia + cum vat pham */
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function makeStubCtx() {
  const calls = [], gradients = [];
  const ctx = {
    calls: calls, gradients: gradients,
    fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1, font: "", textAlign: "left",
    shadowColor: "", shadowBlur: 0,
    createLinearGradient: function (x0, y0, x1, y1) {
      const g = { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } };
      gradients.push(g); calls.push(["gradient", x0, y0, x1, y1]); return g;
    },
    fillRect: function (x, y, ww, hh) { calls.push(["fillRect", x, y, ww, hh, ctx.fillStyle]); },
    beginPath: function () { calls.push(["beginPath"]); },
    moveTo: function (x, y) { calls.push(["moveTo", x, y]); },
    lineTo: function (x, y) { calls.push(["lineTo", x, y]); },
    arc: function (x, y, r) { calls.push(["arc", x, y, r, ctx.fillStyle]); },
    arcTo: function () { calls.push(["arcTo"]); },
    ellipse: function (x, y, rx, ry) { calls.push(["ellipse", x, y, rx, ry, ctx.fillStyle]); },
    quadraticCurveTo: function () { calls.push(["quadraticCurveTo"]); },
    closePath: function () { calls.push(["closePath"]); },
    fill: function () { calls.push(["fill", ctx.fillStyle, ctx.globalAlpha]); },
    stroke: function () { calls.push(["stroke", ctx.strokeStyle]); },
    save: function () { calls.push(["save"]); },
    restore: function () { calls.push(["restore"]); },
    translate: function (x, y) { calls.push(["translate", x, y]); },
    rotate: function (a) { calls.push(["rotate", a]); },
    scale: function (x, y) { calls.push(["scale", x, y]); },
    clearRect: function () { calls.push(["clearRect"]); },
    drawImage: function () { calls.push(["drawImage"]); },
    fillText: function (txt, x, y) { calls.push(["fillText", String(txt), x, y]); },
    measureText: function (s) { return { width: String(s).length * 9 }; },
    setLineDash: function () {}
  };
  return ctx;
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
/* Stub canvas 2d (giong test_luyen_go_native_v101.js): neu khong co, LG dung
   o buoc kiem tra ctx va khong tao o nhap — khong kiem duoc DOM that. */
const stubCtx83 = makeStubCtx();
w.HTMLCanvasElement.prototype.getContext = function (kind) {
  if (kind === "2d") return stubCtx83;
  return null;
};
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 5 file g71 nạp được (eval sạch)", evalOk, evalErr);
check("sw.js bump v83 + nạp đủ 6 file g71 (SUA 05/11 v85: them game thu 5; SUA 05/11 v86: bump cache v85 -> v86); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes("ielts-cache-v359")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].every(function (f) { return swSrc.includes(f); }));

/* ---- (1) Luyện Gõ thời gian thực ---- */
{
  const L = w.G71LuyenGo.logic;
  const st = L.createState([{ w: "cat", vi: "con mèo" }, { w: "dog", vi: "con chó" }], "Động vật");
  check("LG v83: tàu ở giữa sân, chưa có thiên thạch", st.ship.x === 0.5 && Array.isArray(st.rocks) && st.rocks.length === 0);
  L.moveShip(st, -10);
  check("LG v83: lái trái kẹp ở mép 0,06", st.ship.x === 0.06);
  L.moveShip(st, 10);
  check("LG v83: lái phải kẹp ở mép 0,94", st.ship.x === 0.94);
  L.setShipX(st, 0.5);
  check("LG v83: đặt tàu giữa sân", st.ship.x === 0.5);
  st.rockTimer = 0;
  L.tick(st, 0.1, 1000);
  check("LG v83: thiên thạch rơi (có x/y/tốc độ/bán kính)", st.rocks.length === 1 && st.rocks[0].y < 0 && st.rocks[0].speed > 0 && st.rocks[0].r > 0);
  st.rockTimer = 99;
  st.rocks[0].x = st.ship.x; st.rocks[0].y = 0.85; st.rocks[0].r = 0.04;
  L.tick(st, 0.1, 1100);
  check("LG v83: thiên thạch đâm tàu mất 1 tim, đá vỡ, ân hạn 500ms", st.hearts === 2 && st.rocks.length === 0 && st.graceUntil === 1600);
  st.rocks.push({ x: st.ship.x, y: 0.85, speed: 0.1, r: 0.04, rot: 0 });
  L.tick(st, 0.1, 1200);
  check("LG v83: trong ân hạn đá đâm không mất tim (đá vẫn vỡ)", st.hearts === 2 && st.rocks.length === 0);
  st.rocks.push({ x: st.ship.x, y: 0.85, speed: 0.1, r: 0.04, rot: 0 });
  L.tick(st, 0.1, 2200);
  check("LG v83: hết ân hạn đá đâm lại mất tim", st.hearts === 1);
  st.rocks.push({ x: 0.05, y: 1.06, speed: 0.1, r: 0.04, rot: 0 });
  L.tick(st, 0.1, 3000);
  check("LG v83: đá rơi qua đáy ở xa tàu không mất tim", st.hearts === 1 && st.rocks.length === 0);
  const r = L.typeLetter(st, "z", 4000);
  check("LG v83: gõ sai không mất tim, chỉ gõ lại (luật Hướng 1)", r.wrong === true && st.hearts === 1);
  const stW = L.createState([{ w: "a", vi: "một" }], "T");
  L.tick(stW, 2.0, 1000); /* SUA 06/11 v101: từ phải vào màn (y >= 0) mới gõ được */
  L.typeLetter(stW, "a", 1000);
  check("LG v83: gõ hết từ vẫn thắng, +10 điểm", stW.over === "win" && stW.score === 10);
}

/* ---- (2) Rồng Bay bay liên tục ---- */
function mkRounds(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push({ vi: "nghĩa " + i, correct: "w" + i, options: ["w" + i, "x" + i, "y" + i] });
  return out;
}
{
  const R = w.G71RongBay.logic;
  const st = R.createState(mkRounds(3));
  check("RB v83: lúc đầu chưa có mây, chưa thả đợt", st.clouds.length === 0 && st.waveLive === false);
  R.spawnWave(st);
  check("RB v83: thả đợt mây — 3 mây từ, mỗi làn 1 mây, ở ngoài mép phải",
    st.waveLive === true && st.clouds.filter(function (c) { return c.kind === "word"; }).length === 3
    && st.clouds.every(function (c) { return c.x > 1; }));
  const x0 = st.clouds[0].x;
  R.tickClouds(st, 1.0, 1000, 1);
  check("RB v83: mây trôi sang trái theo thời gian", st.clouds[0].x < x0, "x0=" + x0 + " x1=" + st.clouds[0].x);
}
{
  const R = w.G71RongBay.logic;
  /* Mây ở làn nào phải mang đúng từ của làn đó (như spawnWave làm:
     word = options[lane]) — đáp án đúng ở làn 1. */
  const st = R.createState([{ vi: "nghĩa 0", correct: "w0", options: ["x0", "w0", "y0"] }]);
  st.clouds = [
    { lane: 0, x: 1.3, kind: "word", word: "x0", golden: false },
    { lane: 1, x: 0.17, kind: "word", word: "w0", golden: false },
    { lane: 2, x: 1.35, kind: "word", word: "y0", golden: false }
  ];
  st.waveLive = true;
  const evs = R.tickClouds(st, 0.05, 1000, 1);
  check("RB v83: bay vào đúng mây khớp nghĩa +10, hết đợt",
    evs.some(function (e) { return e.type === "correct"; }) && st.score === 10 && st.round === 1 && st.waveLive === false);
}
{
  const R = w.G71RongBay.logic;
  const st = R.createState(mkRounds(2));
  st.clouds = [
    { lane: 0, x: 1.3, kind: "word", word: "w0", golden: false },
    { lane: 1, x: 0.17, kind: "word", word: "x0", golden: false },
    { lane: 2, x: 1.35, kind: "word", word: "y0", golden: false }
  ];
  st.waveLive = true;
  const evs = R.tickClouds(st, 0.05, 1000, 1); /* rồng bay làn 1, đâm mây sai "x0" */
  check("RB v83: bay vào mây sai mất tim, hiện đáp án đúng",
    evs.some(function (e) { return e.type === "wrong"; }) && st.hearts === 2 && st.waveLive === false);
}
{
  const R = w.G71RongBay.logic;
  const st = R.createState(mkRounds(2));
  st.clouds = [{ lane: 1, x: 0.17, kind: "storm" }];
  st.waveLive = true;
  const evs = R.tickClouds(st, 0.05, 1000, 1);
  check("RB v83: đâm mây giông mất 1 tim", evs.some(function (e) { return e.type === "stormHit"; }) && st.hearts === 2);
}
{
  const R = w.G71RongBay.logic;
  const st = R.createState(mkRounds(2));
  st.clouds = [{ lane: 1, x: 0.17, kind: "storm" }];
  st.waveLive = true;
  const evs = R.tickClouds(st, 0.05, 1000, 0);
  check("RB v83: né sang làn khác thì mây giông trôi qua, không mất tim",
    evs.length === 0 && st.hearts === 3 && st.clouds[0].x < 0.17);
}

/* ---- (3) Rồng Lửa chiến đấu thời gian thực ---- */
{
  const L = w.G71RongLua.logic;
  const st = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, hearts: 5, element: "fire" });
  check("RL v83: rồng ở giữa đáy sân, chưa có đạn quái", st.dragon.x === 0.5 && st.dragon.y === 0.85 && Array.isArray(st.bolts) && st.bolts.length === 0);
  L.moveDragon(st, -10, 0);
  check("RL v83: lái rồng trái kẹp ở biên 0,08", st.dragon.x === 0.08);
  L.moveDragon(st, 0, 10);
  check("RL v83: lái rồng xuống kẹp ở biên 0,92", st.dragon.y === 0.92);
  L.moveDragon(st, 0, -10);
  check("RL v83: lái rồng lên kẹp ở biên 0,5", st.dragon.y === 0.5);
  L.setDragon(st, 0.5, 0.85);
  check("RL v83: đặt rồng về giữa đáy sân", st.dragon.x === 0.5 && st.dragon.y === 0.85);
}
{
  const L = w.G71RongLua.logic;
  const st = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, hearts: 5, element: "fire" });
  st.words[0].y = 0.3; st.words[0].x = 0.5; st.words[0].fireIn = 0.1;
  L.tick(st, 0.2, 1000);
  check("RL v83: quái ở xa bắn đạn về phía rồng", st.bolts.length === 1 && st.bolts[0].vy > 0, "bolts=" + st.bolts.length);
  st.bolts[0].x = st.dragon.x; st.bolts[0].y = st.dragon.y - 0.05; st.bolts[0].vx = 0; st.bolts[0].vy = 0.45;
  L.tick(st, 0.2, 2000);
  check("RL v83: đạn trúng rồng mất 1 tim, ân hạn 500ms", st.hearts === 4 && st.graceUntil === 2500);
}
{
  const L = w.G71RongLua.logic;
  const st = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, hearts: 5, element: "fire" });
  st.words[0].y = 0.3; st.words[0].x = 0.5; st.words[0].fireIn = 0.1;
  L.tick(st, 0.2, 1000);
  L.setDragon(st, 0.1, 0.85);
  L.tick(st, 1.0, 1200);
  check("RL v83: né sang chỗ khác thì đạn bay qua, không mất tim", st.hearts === 5 && st.bolts.length <= 1);
}
{
  const L = w.G71RongLua.logic;
  const st = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, hearts: 5, element: "fire" });
  st.words[0].y = 0.84; st.words[0].x = 0.5;
  L.tick(st, 0.1, 1000);
  check("RL v83: quái đụng trúng rồng mất 1 tim", st.hearts === 4 && st.words[0].status === "escaped");
}
{
  const L = w.G71RongLua.logic;
  const st = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, hearts: 5, shield: 1, element: "fire" });
  st.words[0].y = 0.3; st.words[0].x = 0.5; st.words[0].fireIn = 0.1;
  L.tick(st, 0.2, 1000);
  st.bolts[0].x = st.dragon.x; st.bolts[0].y = st.dragon.y - 0.05; st.bolts[0].vx = 0; st.bolts[0].vy = 0.45;
  L.tick(st, 0.2, 2000);
  check("RL v83: khiên chặn đạn quái, không mất tim", st.hearts === 5 && st.shield === 0
    && st.events.some(function (e) { return e.type === "shieldBlock"; }));
}

/* ---- (4) DOM ---- */
function key(ch) { w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: ch })); }
function keyUp(ch) { w.document.dispatchEvent(new w.KeyboardEvent("keyup", { key: ch })); }

(async function () {
  /* Luyện Gõ: sân khấu mở, hint nói rõ né thiên thạch + gõ sai không mất tim. */
  w.G71LuyenGo.start();
  check("DOM LG v83 (S5+S11): sân khấu mở, không còn #g71Hint; chỉ có ô nhập thật",
    !!q(w, "#g71Stage") && !q(w, "#g71Hint") && !!q(w, "#g71TypeInput"));
  q(w, "#g71Exit").click();
  check("DOM LG v83: thoát gỡ sân khấu", !q(w, "#g71Stage"));

  /* Rồng Bay: HUD đầu game + hint nói rõ bay liên tục + né mây giông. */
  w.G71RongBay.start();
  const rbHud = q(w, "#g71Hud");
  /* v267 S-1: nghĩa RỜI HUD — vẽ thành pill canvas trên đầu rồng; HUD chỉ giữ Tim/Vòng/%/Điểm. */
  check("DOM RB v83 (S-1): HUD đầu game Vòng 1/10 + Điểm 0, KHÔNG còn Nghĩa (nghĩa lên pill canvas trên đầu rồng)",
    !!rbHud && rbHud.textContent.indexOf("Vòng 1/10") >= 0 && rbHud.textContent.indexOf("Điểm 0") >= 0
    && rbHud.textContent.indexOf("Nghĩa:") < 0, rbHud ? rbHud.textContent : "no hud");
  check("DOM RB v83 (S-1): nghĩa vẽ thành pill canvas trên đầu rồng (code)",
    rbSrc.indexOf('("Nghĩa: " + rd.vi)') >= 0);
  check("DOM RB v83 (S5): sân khấu mở, không còn #g71Hint",
    !!q(w, "#g71Stage") && !q(w, "#g71Hint"));
  q(w, "#g71Exit").click();
  check("DOM RB v83: thoát gỡ sân khấu", !q(w, "#g71Stage"));
  /* SUA v304 S1: vao khach truc tiep qua state (khong con #landGuest/#landEn). */
  w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; state.onboardingDone=true; saveState(); render();");
  /* SUA v304 S3 + MERGE: #guideGames DA GO khoi Tro giup; luat game nay o #gamesRules trong tab Tro choi (S4). */
  check("DOM Guide (D-D13): #guideGames da go, luat game o #gamesRules",
    htmlSrc.indexOf('id="guideGames"') < 0 && htmlSrc.indexOf('id="gamesRules"') >= 0);
  w.eval("go('games')");
  const hubTxt = (q(w, "#app") || {}).textContent || "";
  check("DOM Guide (S5/D-D13): luật Luyện Gõ ở thẻ game tab Trò chơi — né thiên thạch + gõ sai chỉ gõ lại",
    hubTxt.indexOf("thiên thạch") >= 0 && hubTxt.indexOf("gõ sai chỉ gõ lại") >= 0, hubTxt.slice(0, 200));
  check("DOM Guide (S5/D-D13): luật Rồng Bay ở thẻ game tab Trò chơi — né mây giông + mất 1 tim + 10 vòng; mây vàng/chuỗi/vật phẩm còn trong code game",
    hubTxt.indexOf("mây giông") >= 0 && hubTxt.indexOf("mất 1 tim") >= 0 && hubTxt.indexOf("10 vòng") >= 0
    && rbSrc.indexOf("Mây vàng") >= 0 && rbSrc.indexOf("Chuỗi dài nhất") >= 0 && rbSrc.indexOf("g71ItemStar") >= 0, hubTxt.slice(0, 200));

  /* Rồng Lửa: vào trận thật, phím mũi tên lái rồng, quái bắn đạn, kéo né được đạn. */
  const RL = w.G71RongLua;
  w.eval("state.trackChosen = true;");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="ronglua"]').click();
  await sleep(30);
  q(w, '[data-rl-level="1"]').click();
  await sleep(30);
  let d = RL.debug();
  check("DOM RL v83: vào được ải 1 trận 1", d.mode === "battle" && d.battle && d.battle.level === 1);
  const x0 = d.battle.dragon.x;
  key("ArrowLeft");
  await sleep(250);
  keyUp("ArrowLeft");
  d = RL.debug();
  check("DOM RL v83: giữ phím ← rồng chạy sang trái", d.battle.dragon.x < x0, "x0=" + x0 + " x1=" + d.battle.dragon.x);
  d.battle.words[0].y = 0.3; d.battle.words[0].x = 0.5; d.battle.words[0].fireIn = 0.05;
  /* v99: ải 1 vùng 1 nhẹ nhàng — 30 giây đầu quái không bắn. Đặt elapsed
     qua 30 giây để kiểm đúng việc quái bắn trong vòng lặp khung thật
     (luật nhẹ nhàng đã được kiểm riêng ở probe v99). */
  d.battle.elapsed = 31;
  await sleep(300);
  d = RL.debug();
  check("DOM RL v83: quái bắn đạn trong vòng lặp khung thật", d.battle.bolts.length >= 1, "bolts=" + d.battle.bolts.length);
  const hearts0 = d.battle.hearts;
  /* Kéo chuột sang mép trái để né viên đạn đang bay về chỗ cũ. */
  const cv = q(w, "#g71Stage canvas");
  cv.getBoundingClientRect = function () { return { left: 0, top: 0, width: 800, height: 600, right: 800, bottom: 600 }; };
  const ev = new w.Event("pointermove", { bubbles: true });
  ev.clientX = 60; ev.clientY = 510; ev.buttons = 1; ev.pointerType = "mouse";
  cv.dispatchEvent(ev);
  await sleep(50);
  d = RL.debug();
  check("DOM RL v83: kéo chuột lái rồng sang trái", d.battle.dragon.x < 0.2, "x=" + d.battle.dragon.x);
  await sleep(1300);
  d = RL.debug();
  check("DOM RL v83: né được đạn quái bay về chỗ cũ, không mất tim",
    d.battle.hearts === hearts0, "hearts0=" + hearts0 + " hearts=" + d.battle.hearts);
  q(w, "#g71Exit").click();
  await sleep(30);
  check("DOM RL v83: thoát gỡ sân khấu", !q(w, "#g71Stage"));

  console.log("TONG GAMES RT v83: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();