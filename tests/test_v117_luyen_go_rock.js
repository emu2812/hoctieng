/* Probe v117 P4 — Luyện Gõ: gõ đúng từ mà thiên thạch vẫn rơi làm mất mạng
   (lỗi thật Bùi gặp trên máy thật 19:06 08/11, ảnh image-60.png).
   NGUYÊN NHÂN GỐC (đã truy vết): từ (viên) và đá là 2 vật độc lập — đá rơi
   nhanh hơn từ (0,10-0,16 so với 0,075-0,105), không bắn được, chỉ né —
   nhưng mắt thường thấy đá nằm ngay dưới viên từ nên người chơi hiểu là
   một cặp; trong lúc gõ "directions" (10 chữ) đá rơi tới tàu trước và mất
   tim, dù từ đã gõ đúng. Sửa: gõ đúng từ thì thiên thạch GẦN NHẤT với từ
   đó (trong vòng 0,35) bị hạ ngay; đá xa vẫn phải né như cũ.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117_luyen_go_rock.js
   tại ~/workspace/ielts-rebuild/ */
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
function typeWord(st, word) {
  let last = null;
  word.split("").forEach(function (ch) { last = L.typeLetter(st, ch, Date.now()); });
  return last;
}
function mkState() {
  const st = L.createState([
    { w: "directions", vi: "lời chỉ đường đến một nơi" },
    { w: "teammate", vi: "đồng đội" },
    { w: "deforestation", vi: "phá rừng" }
  ], "en");
  st.words[0].y = 0.38; st.words[0].x = 0.82;
  st.words[1].y = 0.20; st.words[1].x = 0.30;
  st.words[2].y = 0.05; st.words[2].x = 0.55;
  return st;
}

// ---- Gõ đúng "directions" với đá ngay dưới từ -> đá bị hạ, không mất tim ----
{
  const st = mkState();
  st.rocks = [
    { x: 0.75, y: 0.55, r: 0.04, speed: 0.12 }, // ngay dưới từ directions (0.82, 0.38)
    { x: 0.10, y: 0.10, r: 0.04, speed: 0.12 }  // xa — phải còn
  ];
  const r = typeWord(st, "directions");
  check("rock-near-shot", r && r.completed === true && !!r.rockShot, "go xong tra ve rockShot");
  check("rock-near-gone", st.rocks.length === 1 && st.rocks[0].x === 0.10, "da gan bien mat, da xa con lai (rocks=" + st.rocks.length + ")");
  check("rock-hearts-kept", st.hearts === 3, "tim khong doi, hearts=" + st.hearts);
  check("rock-score", st.score === 10 && st.words[0].status === "done", "tu xong +10, score=" + st.score);
}
// ---- Đá xa hơn 0,35 thì không bị hạ ----
{
  const st = mkState();
  st.rocks = [{ x: 0.05, y: 0.05, r: 0.04, speed: 0.12 }];
  const r = typeWord(st, "directions");
  check("rock-far-kept", r && r.completed === true && !r.rockShot && st.rocks.length === 1, "da xa van con, phai ne nhu cu");
  check("rock-far-hearts", st.hearts === 3);
}
// ---- Không có đá thì vẫn xong bình thường ----
{
  const st = mkState();
  const r = typeWord(st, "directions");
  check("rock-none-ok", r && r.completed === true && !r.rockShot && st.words[0].status === "done");
}
// ---- Gõ sai không trừ tim (chỉ gõ lại) ----
{
  const st = mkState();
  const r = L.typeLetter(st, "z", Date.now());
  check("rock-wrong-no-heart", r && r.ok === false && st.hearts === 3, "go sai khong mat tim");
  const r2 = L.typeLetter(st, "d", Date.now());
  check("rock-then-right", r2 && r2.ok === true && st.words[0].progress === 1, "go dung sau do van nhan");
}
// ---- Đá rơi tới tàu mà chưa gõ xong thì vẫn mất tim (luật cũ giữ nguyên) ----
{
  const st = mkState();
  st.rocks = [{ x: 0.50, y: 0.80, r: 0.04, speed: 0.12 }];
  st.ship.x = 0.50;
  L.tick(st, 0.1, Date.now());
  check("rock-hit-ship-loses-heart", st.hearts === 2, "da dam tau thi mat tim (luat cu), hearts=" + st.hearts);
}

console.log("V117_LUYEN_GO_ROCK_SUMMARY pass=" + passes + " fail=" + fails);
process.exit(fails ? 1 : 0);
