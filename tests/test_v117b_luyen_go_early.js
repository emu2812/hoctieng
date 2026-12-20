/* Probe v117b L5 — Luyen Go: dau van nhe tay cho nguoi moi.
   Loi that (kiem render live v117): thua 0/20 hai lan trong vai giay —
   da cham tau truoc khi go xong tu dai. Sua: hon da dau xuat hien muon
   hon (2s -> 4s), da dau van cham hon (x0,75 khi chua xong 5 tu),
   gioi han so da cung roi o dau van (toi da 2 khi chua xong 5 tu,
   3 khi chua xong 10 tu). GIU luat v117 (go xong tu ha da gan nhat
   trong 0,35) + luat ne da xa.
   Kiem: (1) 3s dau khong co hon da nao; (2) hon da dau cham hon
   (toc do <= 0,121); (3) dau van khong qua 2 hon cung luc; (4) ve sau
   (resolved>=5) toc do day tro lai va tran nang len; (5) luat v117
   van dung: go xong tu ha da gan.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117b_luyen_go_early.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const vm = require("vm");
const BASE = "/home/hatch/workspace";
const src = fs.readFileSync(BASE + "/ielts-rebuild/g71_luyen_go.js", "utf8");
const ctx = { window: {}, console: console };
ctx.window.G71 = {
  displayWord: function (m) { return m.w; },
  shuffle: function (a) { return a; },
  pool: function () { return []; },
  isTypeable: function () { return true; },
  escHtml: function (s) { return String(s); },
  rr: function () {},
  fitFont: function () {}
};
vm.createContext(ctx);
vm.runInContext(src, ctx);
const L = ctx.window.G71LuyenGo.logic;

let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function mkState() {
  const st = L.createState([
    { w: "directions", vi: "lời chỉ đường đến một nơi" },
    { w: "teammate", vi: "đồng đội" },
    { w: "deforestation", vi: "phá rừng" }
  ], "en");
  return st;
}
function tickN(st, n, dt) {
  for (var i = 0; i < n; i++) L.tick(st, dt || 0.1, Date.now());
}
function typeWord(st, word) {
  let last = null;
  word.split("").forEach(function (ch) { last = L.typeLetter(st, ch, Date.now()); });
  return last;
}

// ---- (1) 3s dau khong co hon da nao; tim con nguyen ----
{
  const st = mkState();
  check("early-rockTimer-4s", st.rockTimer === 4.0, "rockTimer=" + st.rockTimer);
  tickN(st, 30); // 3,0s
  check("early-khong-da-3s", st.rocks.length === 0, "rocks=" + st.rocks.length);
  check("early-tim-con-3-sau-3s", st.hearts === 3, "hearts=" + st.hearts);
}
// ---- (2) Hon da dau xuat hien sau 4s va cham hon (<=0,121) ----
{
  const st = mkState();
  tickN(st, 45); // 4,5s — da dau da spawn
  check("early-da-dau-da-xuat-hien", st.rocks.length >= 1, "rocks=" + st.rocks.length);
  check("early-da-dau-cham", st.rocks.length >= 1 && st.rocks[0].speed <= 0.121, "speed=" + (st.rocks[0] || {}).speed);
}
// ---- (3) Dau van khong qua 2 hon cung luc ----
{
  const st = mkState();
  st.rocks = [
    { x: 0.10, y: 0.20, r: 0.04, speed: 0.09 },
    { x: 0.80, y: 0.30, r: 0.04, speed: 0.09 }
  ];
  st.rockTimer = 0; // ep spawn ngay
  L.tick(st, 0.1, Date.now());
  check("early-tran-2-da", st.rocks.length === 2, "rocks=" + st.rocks.length + " (da du 2, khong spawn them)");
}
// ---- (4) Ve sau tran nang + toc do day tro lai ----
{
  const st = mkState();
  st.resolved = 6; // da xong 6 tu
  st.rocks = [
    { x: 0.10, y: 0.20, r: 0.04, speed: 0.12 },
    { x: 0.80, y: 0.30, r: 0.04, speed: 0.12 }
  ];
  st.rockTimer = 0;
  L.tick(st, 0.1, Date.now());
  check("late-tran-3-da", st.rocks.length === 3, "rocks=" + st.rocks.length + " (resolved=6, duoc them hon thu 3)");
  // Toc do day co the dat muc cu (0,10-0,16) — kiem tren nhieu lan spawn.
  var fastSeen = false;
  for (var i = 0; i < 40 && !fastSeen; i++) {
    var st2 = mkState();
    st2.resolved = 6;
    st2.rockTimer = 0;
    L.tick(st2, 0.1, Date.now());
    if (st2.rocks.length && st2.rocks[0].speed > 0.121) fastSeen = true;
  }
  check("late-da-nhanh-tro-lai", fastSeen, "sau resolved>=5 co hon toc do >0,121");
}
// ---- (5) Luat v117 van dung: go xong tu ha da gan ----
{
  const st = mkState();
  st.words[0].y = 0.38; st.words[0].x = 0.82;
  st.rocks = [
    { x: 0.75, y: 0.55, r: 0.04, speed: 0.12 }, // ngay duoi tu directions
    { x: 0.10, y: 0.10, r: 0.04, speed: 0.12 }  // xa — phai con
  ];
  const r = typeWord(st, "directions");
  check("v117-go-xong-ha-da-gan", r && r.completed === true && !!r.rockShot, "rockShot=" + (r && r.rockShot));
  check("v117-da-xa-con-lai", st.rocks.length === 1 && st.rocks[0].x === 0.10, "rocks=" + st.rocks.length);
}

console.log("V117B_LUYEN_GO_EARLY_SUMMARY pass=" + passes + " fail=" + fails);
process.exit(fails ? 1 : 0);
