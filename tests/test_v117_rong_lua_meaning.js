/* Probe v117 P5a+P5b+P5c — Rồng Lửa chiến đấu theo nghĩa + từng con quái một
   + nhãn không bị rồng che (Bùi chốt 19:08 08/11, ảnh image-61.png).
   (a) Quái hiện NGHĨA tiếng Việt, từ ẩn trong lúc đánh, gợi ý chữ đầu +
   độ dài; đánh trúng hiện lại từ đầy đủ kèm nghĩa.
   (b) Mỗi lúc chỉ MỘT con quái lên đánh; quái sau chỉ xuất hiện khi quái
   trước đã hạ (trước đây quái chồng nhau, lỗi v99).
   (c) Nhãn từ vẽ SAU rồng (lớp trên cùng) nên luôn đọc được trọn vẹn.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117_rong_lua_meaning.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const vm = require("vm");
const BASE = "/home/hatch/workspace";
const src = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
const ctx = { window: {}, console: console };
ctx.window.G71 = {
  displayWord: function (m) { return m.w; },
  shuffle: function (a) { return a; },
  pool: function () { return []; },
  isTypeable: function () { return true; },
  escHtml: function (s) { return String(s); },
  rr: function () {},
  fitFont: function () {},
  trackKey: function () { return "en"; }
};
vm.createContext(ctx);
vm.runInContext(src, ctx);
const RL = ctx.window.G71RongLua, L = RL.logic;

let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function typeWord(st, word, el) {
  let last = null;
  word.split("").forEach(function (ch) { last = L.typeLetter(st, ch, Date.now(), el || st.element, 1, []); });
  return last;
}

// ---- (b) Từng con quái một ----
const st = L.createBattle([
  { w: "herbivore", vi: "động vật ăn cỏ" },
  { w: "forest", vi: "rừng" },
  { w: "river", vi: "sông" }
], { level: 1, battle: 1, region: 1, hearts: 5 });
check("rl-one-statuses", st.words.map(function (w) { return w.status; }).join(",") === "advancing,waiting,waiting",
  "chi quai dau len danh, 2 quai sau cho: " + st.words.map(function (w) { return w.status; }).join(","));
check("rl-one-only-first-on-field", st.words.filter(function (w) { return w.status === "advancing"; }).length === 1);

// ---- (a) pillLines: dòng trên là nghĩa, dòng dưới là gợi ý (chữ đầu + ô trống) ----
const pl = L.pillLines(st.words[1]);
check("rl-pill-top-is-meaning", pl.top === "rừng", "top=" + JSON.stringify(pl.top));
check("rl-pill-bot-is-hint", pl.bot === "f _ _ _ _ _", "bot=" + JSON.stringify(pl.bot) + " (tu an, chi hien chu dau + o trong)");
const plCat = L.pillLines(L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, region: 1, hearts: 5 }).words[0]);
check("rl-pill-cat", plCat.top === "mèo" && plCat.bot === "c _ _", JSON.stringify(plCat));
const mhEn = L.meaningHint(st.words[1], "en");
check("rl-hint-en", mhEn.first === "f" && mhEn.len === 6 && mhEn.unit === "chữ cái", JSON.stringify(mhEn));
check("rl-hint-zh", L.meaningHint(st.words[1], "zh").unit === "ký tự (chữ + số thanh điệu)"); /* SUA 28/11 v266 W3: go ZH sang pinyin kem so thanh, unit "chữ cái pinyin" -> "ký tự (chữ + số thanh điệu)" */
check("rl-hint-tp", L.meaningHint(st.words[1], "tp").unit === "âm tiết");

// ---- (a) Gõ đúng từ theo nghĩa -> quái mất máu / hạ ----
st.words[0].weak = st.element; st.words[0].hp = 3;
const r = typeWord(st, "herbivore");
check("rl-type-by-meaning-kills", r && r.completed === true && st.words[0].status === "done" && st.words[0].hp === 0,
  "go dung tu theo nghia thi quai ha (hp=" + st.words[0].hp + ")");
check("rl-damage-dealt", r && r.dmg > 0, "dmg=" + (r && r.dmg));
// ---- (b) Hạ quái đầu xong, quái thứ hai mới lên ----
L.tick(st, 0.1, Date.now());
check("rl-next-after-kill", st.words.map(function (w) { return w.status; }).join(",") === "done,advancing,waiting",
  "quai 2 len danh sau khi quai 1 ha: " + st.words.map(function (w) { return w.status; }).join(","));
check("rl-third-still-waits", st.words[2].status === "waiting");
// ---- Gõ đúng một phần thì gợi ý hiện chữ đã gõ ----
const st2 = L.createBattle([{ w: "forest", vi: "rừng" }], { level: 1, battle: 1, region: 1, hearts: 5 });
L.typeLetter(st2, "f", Date.now(), st2.element, 1, []);
check("rl-hint-progress", L.pillLines(st2.words[0]).bot === "f _ _ _ _ _", "chu da go dung hien ra: " + L.pillLines(st2.words[0]).bot);
L.typeLetter(st2, "o", Date.now(), st2.element, 1, []);
check("rl-hint-progress-2", L.pillLines(st2.words[0]).bot === "f o _ _ _ _", L.pillLines(st2.words[0]).bot);

// ---- Trùm: trùm đánh trước, lính chờ sau ----
const stb = L.createBattle([
  { w: "boss", vi: "trùm" }, { w: "min1", vi: "lính 1" }, { w: "min2", vi: "lính 2" }
], { level: 10, battle: 3, region: 1, boss: true, hearts: 5 });
check("rl-boss-first", stb.words[0].isBoss === true && stb.words[0].status === "advancing" && stb.words[1].status === "waiting" && stb.words[2].status === "waiting",
  stb.words.map(function (w) { return w.status + ":" + (w.isBoss ? "boss" : "min"); }).join(","));

// ---- (c) Nhãn vẽ SAU rồng trong frame() (lớp trên cùng) ----
check("rl-pill-after-dragon", (function () {
  const iDragon = src.indexOf("drawDragonUp(ctx, battle.dragon.x");
  const iPill = src.indexOf("drawMonsterPill(ctx, m, W, H, now", iDragon);
  return iDragon >= 0 && iPill > iDragon;
})(), "vong ve drawMonsterPill dung SAU drawDragonUp trong frame()");
check("rl-pill-exported", typeof RL.art.drawMonsterPill === "function" && typeof RL.art.drawSnakeCompanion === "function", "art xuat drawMonsterPill + drawSnakeCompanion");
check("rl-pill-not-in-drawMonster", (function () {
  const dm = src.slice(src.indexOf("function drawMonster("), src.indexOf("function drawMonsterPill("));
  return dm.indexOf("pillLines") < 0 && dm.indexOf("Viên từ gắn dưới quái") < 0;
})(), "the khong con ve trong drawMonster nua");

// ---- (d) Rắn làm bạn đồng hành ----
check("rl-snake-companion", (function () {
  const sn = RL.companions.filter(function (c) { return c.id === "snake"; })[0];
  return !!sn && sn.region === 5 && sn.icon === "🐍";
})(), "COMPANIONS co Ran Lua (vung 5)");
check("rl-snake-bonus-all", L.companionDmgBonus("fire", ["snake"]) === 1 && L.companionDmgBonus("water", ["snake"]) === 1 && L.companionDmgBonus("elec", ["snake"]) === 1,
  "ran +1 sat thuong moi he");
check("rl-sparrow-still-typed", L.companionDmgBonus("water", ["sparrow"]) === 0, "Se Lua chi tang he Lua nhu cu");

console.log("V117_RONG_LUA_MEANING_SUMMARY pass=" + passes + " fail=" + fails);
process.exit(fails ? 1 : 0);
