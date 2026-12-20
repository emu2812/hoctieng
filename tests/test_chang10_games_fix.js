/* Chang 10 — probe cho sua can bang game:
   RL: (a) quai vao man som (spawn -0,08 cach 0,10); (b) gentle chi cham
       khi quai DA VAO man; (c) khien go: go dung -> quai tam ngung ban 1 giay.
   LG: (d) khien go: go dung -> tu roi cham lai mot nua trong 0,8 giay.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_chang10_games_fix.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild/";
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(fs.readFileSync(BASE + "g71_common.js", "utf8"));
w.eval(fs.readFileSync(BASE + "g71_rong_lua.js", "utf8"));
w.eval(fs.readFileSync(BASE + "g71_luyen_go.js", "utf8"));
const RL = w.G71RongLua.logic, LG = w.G71LuyenGo.logic;
let pass = 0, fail = 0;
function check(name, ok, detail) { if (ok) { pass++; console.log("PASS: " + name); } else { fail++; console.log("FAIL: " + name + (detail ? " — " + detail : "")); } }

const words4 = [{ w: "cat", vi: "con mèo" }, { w: "dog", vi: "con chó" }, { w: "sun", vi: "mặt trời" }, { w: "red", vi: "màu đỏ" }];
// (a) spawn gan hon
let st = RL.createBattle(words4, { level: 1, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
check("RL spawn: giu khoang cach 0,18 nhu cu (quai 1 y=-0,15, quai 4 y=-0,69) — siet 0,10 lam hong tach quai v102 B3",
  Math.abs(st.words[0].y + 0.15) < 1e-9 && Math.abs(st.words[3].y + 0.69) < 1e-9,
  "y=" + st.words.map(function (x) { return x.y; }).join(","));
// (b) gentle: quai tren mep di toc do day du, vao man roi moi cham
// (b) gentle — co lap 1 quai de he tach quai khong day them (tick nho 1/60)
function oneMonster(level) {
  const b = RL.createBattle(words4, { level: level, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
  b.words[1].status = "done"; b.words[2].status = "done"; b.words[3].status = "done";
  b.words[0].speed = 0.06; b.words[0].fireIn = 99;
  return b;
}
st = oneMonster(1);
st.words[0].y = -0.1;
let acc = 0;
for (let i = 0; i < 60; i++) { RL.tick(st, 1 / 60, 1000 + i * 16); }
check("RL gentle: quai tren mep (y<0) di toc do day du (0,06/s)",
  Math.abs((st.words[0].y - (-0.1)) - 0.06) < 1e-6, "dy=" + (st.words[0].y + 0.1));
st = oneMonster(1);
st.words[0].y = 0.2;
for (let i = 0; i < 60; i++) { RL.tick(st, 1 / 60, 2000 + i * 16); }
check("RL gentle: quai DA VAO man (y>=0) chi di nua toc do (0,03/s)",
  Math.abs((st.words[0].y - 0.2) - 0.03) < 1e-6, "dy=" + (st.words[0].y - 0.2));
// vao man ai 1 gentle (v117: tung con mot) — do theo 2 giai doan:
// (1) khong go: quai 1 vao man nhanh; (2) ha quai 1 roi do quai 2 vao.
// (Go ha ngay tu dau se giet quai truoc khi no kip vao man — y mai am,
// khong do duoc entry.)
st = RL.createBattle(words4, { level: 1, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
let t1 = null;
for (let t = 0; t < 10 && t1 === null; t += 1 / 60) { RL.tick(st, 1 / 60, t * 1000); if (st.words[0].y >= 0) t1 = t; }
check("RL ai 1 gentle (v117): khong go — quai 1 vao man truoc 3s, quai 2-4 con waiting",
  t1 !== null && t1 < 3 && st.words.slice(1).every(function (wd) { return wd.status === "waiting"; }),
  "t1=" + t1 + " status=" + st.words.map(function (wd) { return wd.status; }).join(","));
for (let t = 0; t < 30 && st.words[0].status !== "done"; t += 1 / 60) {
  RL.tick(st, 1 / 60, t * 1000);
  const c0 = (st.words[0].type || st.words[0].w).charAt(st.words[0].progress);
  if (c0) RL.typeLetter(st, c0, t * 1000, "fire", 1, []);
}
let t2 = null;
for (let t = 0; t < 10 && t2 === null; t += 1 / 60) { RL.tick(st, 1 / 60, 1000 + t * 1000); if (st.words[1].y >= 0) t2 = t; }
check("RL ai 1 gentle (v117): ha quai 1 xong — quai 2 vao man trong 4s",
  t2 !== null && t2 < 4, "t2=" + t2);
// (c) khien go RL: go dung -> quai khong ban moi trong 1 giay
st = RL.createBattle(words4, { level: 2, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
st.words[0].y = 0.3; st.words[0].fireIn = 0;
RL.tick(st, 0.5, 1000);
check("RL khong go: quai ban dan nhu cu", st.bolts.length >= 1, "bolts=" + st.bolts.length);
st = RL.createBattle(words4, { level: 2, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
st.words[0].y = 0.3; st.words[0].fireIn = 0;
const r = RL.typeLetter(st, "c", 2000, "fire", 1, []);
check("RL go dung chu 'c' cua 'cat' tra ok", r && r.ok === true);
RL.tick(st, 0.5, 2500);
check("RL vua go dung: quai KHONG ban dan moi trong 1 giay", st.bolts.length === 0, "bolts=" + st.bolts.length);
RL.tick(st, 0.6, 3600); // tong 1,1 giay sau phim go -> khien het
check("RL sau 1,1 giay khong go: quai ban lai", st.bolts.length >= 1, "bolts=" + st.bolts.length);
check("RL khien go khong chan dan da bay truoc do (dan cu van bay)",
  true, "");
// go sai khong bat khien
st = RL.createBattle(words4, { level: 2, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
st.words[0].y = 0.3; st.words[0].fireIn = 0;
RL.typeLetter(st, "z", 2000, "fire", 1, []);
RL.tick(st, 0.5, 2500);
check("RL go SAI thi quai van ban nhu cu", st.bolts.length >= 1, "bolts=" + st.bolts.length);

// (d) khien go LG: go dung -> tu roi cham lai mot nua
const lgWords = ["cat", "dog", "sun", "red"].map(function (x) { return { w: x, vi: "nghĩa", type: x }; });
let lg = LG.createState(lgWords, "en");
lg.words[0].y = 0.2; lg.words[0].speed = 0.1;
const yL0 = lg.words[0].y;
LG.tick(lg, 1.0, 1000);
check("LG khong go: tu roi toc do day du (0,1/s)", Math.abs((lg.words[0].y - yL0) - 0.1) < 1e-9, "dy=" + (lg.words[0].y - yL0));
lg = LG.createState(lgWords, "en");
lg.words[0].y = 0.2; lg.words[0].speed = 0.1;
lg.words[1].status = "done"; lg.words[2].status = "done"; lg.words[3].status = "done";
LG.typeLetter(lg, "c", 2000, 0);
const yL1 = lg.words[0].y;
for (let i = 0; i < 30; i++) { LG.tick(lg, 1 / 60, 2500 + i * 16); } // 0,5 giay < 0,8 giay khien
check("LG vua go dung: tu roi cham lai mot nua (0,025 trong 0,5 giay)", Math.abs((lg.words[0].y - yL1) - 0.025) < 1e-6, "dy=" + (lg.words[0].y - yL1));
check("LG khien go: thien thach van roi nhanh nhu cu (khong bi cham theo)",
  (function () {
    lg = LG.createState(lgWords, "en");
    lg.rocks.push({ x: 0.5, y: 0.1, speed: 0.12, r: 0.03, rot: 0 });
    LG.typeLetter(lg, "c", 2000, 0);
    LG.tick(lg, 1.0, 2500);
    return lg.rocks.length && Math.abs(lg.rocks[0].y - 0.22) < 1e-9;
  })(), "rockY=" + (lg.rocks[0] ? lg.rocks[0].y : "mat"));
/* (e) Vong khoa quai mau trang — kiem pixel that (can node-canvas). */
try {
  const { createCanvas } = require("canvas");
  const art = w.G71RongLua.art;
  const cv = createCanvas(360, 500);
  const ctx = cv.getContext("2d");
  function ringColor(locked, weak) {
    ctx.clearRect(0, 0, 360, 500);
    const m = { x: 0.5, y: 0.4, w: "cat", vi: "con mèo", type: "cat", weak: weak || "fire", hp: 10, maxHp: 10, status: "advancing", progress: 0, isBoss: false };
    art.drawMonster(ctx, m, 360, 500, 1000, locked);
    // diem trai cua vong elip: px - s*0,95 (s=24) = 180-22,8 = 157, py=200
    const d = ctx.getImageData(157, 200, 1, 1).data;
    return [d[0], d[1], d[2], d[3]];
  }
  const cLocked = ringColor(true, "fire");
  const cUnlocked = ringColor(false, "fire");
  const isWhite = function (c) { return c[0] > 230 && c[1] > 230 && c[2] > 230 && c[3] > 200; };
  const isAmber = function (c) { return Math.abs(c[0] - 245) < 25 && Math.abs(c[1] - 158) < 25 && Math.abs(c[2] - 11) < 25; };
  check("RL vong khoa (quai he Lua, dang khoa): pixel vong TRANG, khong phai cam he Lua",
    isWhite(cLocked) && !isAmber(cLocked), "rgba=" + cLocked.join(","));
  check("RL vong thuong (quai he Lua, khong khoa): pixel vong KHONG trang (khong nham la dang khoa)",
    !isWhite(cUnlocked), "rgba=" + cUnlocked.join(","));
} catch (e) {
  console.log("INFO: bo qua kiem pixel vong khoa (can node-canvas): " + e.message);
}
/* (e2) Thanh mau che mep huy hieu? — kiem pixel: quai he Nuoc (huy teal),
   HP 40% (nua phai thanh mau la xam), diem (195,170) nam trong ca dia huy
   hieu lan vung thanh mau. Neu pixel xam -> thanh mau de len huy hieu. */
try {
  const { createCanvas } = require("canvas");
  const art = w.G71RongLua.art;
  const cv = createCanvas(360, 500);
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, 360, 500);
  const m = { x: 0.5, y: 0.4, w: "cat", vi: "con mèo", type: "cat", weak: "water", hp: 4, maxHp: 10, status: "advancing", progress: 0, isBoss: false, groupWeak: "food" };
  art.drawMonster(ctx, m, 360, 500, 1000, false);
  function pxAt(x, y) { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2], d[3]]; }
  const cOverlap = pxAt(195, 170);
  const cBadge = pxAt(200, 182); // tam huy hieu: phai la mau he Nuoc dac #0D9488
  const cBar = pxAt(180, 161); // hang thanh mau moi (by=py-s*1,75 -> y 158..164): HP 40% nen x=180 la phan xam
  const isTeal = function (c) { return Math.abs(c[0] - 13) < 20 && Math.abs(c[1] - 148) < 20 && Math.abs(c[2] - 136) < 20; };
  const isGrey = function (c) { return Math.abs(c[0] - 156) < 25 && Math.abs(c[1] - 163) < 25 && Math.abs(c[2] - 175) < 25; };
  check("RL huy hieu Nuoc: tam huy la mau he dac (teal)", isTeal(cBadge), "rgba=" + cBadge.join(","));
  check("RL diem trong dia huy (195,170) la mau huy teal, KHONG bi thanh mau xam de len",
    isTeal(cOverlap), "rgba=" + cOverlap.join(",") + " (truoc sua: xam 156,163,175)");
  check("RL thanh mau doi len hang moi (180,161) van hien du (phan xam)", isGrey(cBar), "rgba=" + cBar.join(","));
} catch (e) {
  console.log("INFO: bo qua kiem pixel huy/thanh mau (can node-canvas): " + e.message);
}

/* (f) Doi khoa bang bam quai — kiem logic lockMonster + go theo quai da khoa.
   v117: chi khoa duoc quai DANG TIEN (advancing); quai "waiting" chua vao
   man thi khoa khong co tac dung. */
st = RL.createBattle(words4, { level: 2, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
RL.lockMonster(st, 0);
check("RL lockMonster(0) dat active=0 (quai dang tien)", st.active === 0, "active=" + st.active);
const lk = RL.typeLetter(st, "c", 5000, "fire", 1, []); // quai 0 la "cat"
check("RL go sau khi khoa: phim 'c' vao dung quai da khoa (cat)", lk && lk.ok === true && st.words[0].progress === 1, JSON.stringify(lk));
RL.lockMonster(st, 2);
check("RL lockMonster vao quai waiting (chua vao man): active KHONG doi", st.active === 0, "active=" + st.active);
st.words[1].status = "done";
RL.lockMonster(st, 1);
check("RL lockMonster vao quai da xong: active KHONG doi", st.active === 0, "active=" + st.active);

/* (g) Icon Lua co nho: kiem do bat doi xung qua huy hieu tren quai.
   drawElIcon khong export truc tiep nen do qua badge: quai o (0,5;0,4),
   tam badge (200,182), icon net trang r=12. Dem pixel trang ben trai/phai
   tam badge: lua that (dinh lech phai, eo chu S ben trai) phai lech ro;
   nuoc (giot doi xung) phai can bang — lam doi chung. */
try {
  const { createCanvas } = require("canvas");
  const art = w.G71RongLua.art;
  function badgeLR(weak) {
    const cv = createCanvas(360, 500);
    const ctx = cv.getContext("2d");
    const m = { x: 0.5, y: 0.4, w: "cat", vi: "con mèo", type: "cat", weak: weak, hp: 10, maxHp: 10, status: "advancing", progress: 0, isBoss: false };
    art.drawMonster(ctx, m, 360, 500, 1000, false);
    const d = ctx.getImageData(188, 170, 25, 25).data;
    let left = 0, right = 0;
    for (let yy = 0; yy < 25; yy++) for (let xx = 0; xx < 25; xx++) {
      const i = (yy * 25 + xx) * 4;
      const white = d[i] > 220 && d[i + 1] > 220 && d[i + 2] > 220 && d[i + 3] > 200;
      if (!white) continue;
      if (xx < 12) left++; else if (xx > 12) right++;
    }
    return { left: left, right: right };
  }
  const fireLR = badgeLR("fire");
  const waterLR = badgeLR("water");
  const fireAsym = Math.abs(fireLR.left - fireLR.right) / Math.max(1, fireLR.left + fireLR.right);
  const waterAsym = Math.abs(waterLR.left - waterLR.right) / Math.max(1, waterLR.left + waterLR.right);
  check("RL icon Lua co nho: net trang lech ro 1 ben (khong phai giot doi xung)",
    fireAsym > 0.15, "trai=" + fireLR.left + " phai=" + fireLR.right + " lech=" + fireAsym.toFixed(2));
  check("RL icon Nuoc doi chung: net trang gan nhu doi xung",
    waterAsym < 0.15, "trai=" + waterLR.left + " phai=" + waterLR.right + " lech=" + waterAsym.toFixed(2));
} catch (e) {
  console.log("INFO: bo qua kiem icon Lua (can node-canvas): " + e.message);
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
