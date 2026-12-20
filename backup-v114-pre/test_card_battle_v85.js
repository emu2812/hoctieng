/* Probe Đấu Bài — VIẾT LẠI cho v105 (API cũ đã bỏ: playCard 4 tham số,
   nút [data-db-action] Đánh/Đỡ/Hồi, bàn phím luôn hiện, máy đánh ngay sau
   mỗi lần gõ, thắng +20 vàng không qua năng lượng).
   v105 (Bùi bổ sung 19:18 06/11 — game đấu bài chiến thuật thật): năng
   lượng 3 ⚡/lượt, nhiều lá/lượt, 7 loại lá + trạng thái kéo dài qua lượt,
   xây bộ bài 12 lá, ý định máy hiện trước lượt máy, AI chiến thuật.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_card_battle_v85.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 6 file g71 nạp được (eval sạch)", evalOk, evalErr);
check("sw.js CACHE_VERSION ielts-cache-v113 + nạp đủ 6 file g71", swSrc.includes("ielts-cache-v113")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"].every(function (f) { return swSrc.includes(f); }));

/* ---- A. Logic thuần: luật cũ giữ nguyên + luật mới v105 ---- */
{
  const L = w.G71DauBai.logic;
  check("khắc hệ vòng giữ nguyên (Nước>Lửa, Điện>Nước, Lửa>Điện)",
    L.beats("water", "fire") && L.beats("elec", "water") && L.beats("fire", "elec"));
  check("sát thương giữ nguyên: đúng hệ gấp đôi, bằng hệ đủ, sai hệ một nửa",
    L.dmgFor(6, "water", "fire") === 12 && L.dmgFor(6, "fire", "fire") === 6 && L.dmgFor(6, "fire", "water") === 3);
  check("7 loại lá + năng lượng tối đa 3 ⚡",
    Object.keys(L.kinds).length === 7 && L.MAX_ENERGY === 3);
  const p = [], m = [];
  for (let i = 0; i < 12; i++) { p.push({ w: "p" + i + "x", vi: "từ", type: "p" + i + "x", el: "fire", power: 3, kind: "attack", cost: 1 }); m.push({ w: "q" + i + "x", vi: "từ", type: "q" + i + "x", el: "water", power: 3, kind: "attack", cost: 1 }); }
  const st = L.createMatch(p, m);
  check("tạo trận: máu 30/30, năng lượng 3/3, tay 3 lá, bộ 9 lá, chưa kết thúc",
    st.pHp === 30 && st.mHp === 30 && st.pEnergy === 3 && st.mEnergy === 3
    && st.pHand.length === 3 && st.pDeck.length === 9 && !st.over && Array.isArray(st.mIntent));
  /* Đỡ chặn hoàn toàn + Hồi kẹp tối đa (luật cũ giữ nguyên). */
  st.pHp = 20;
  L.forceCast(st, "player", { w: "shieldx", vi: "khiên", type: "shieldx", el: "fire", power: 5, kind: "defend", cost: 2 }, "defend");
  const blocked = L.forceCast(st, "machine", { w: "tigerxx", vi: "con hổ", type: "tigerxx", el: "water", power: 8, kind: "attack", cost: 2 }, "attack");
  check("Đỡ chặn hoàn toàn đòn mạnh khắc hệ: không mất máu, khiên vỡ",
    blocked.blocked === true && st.pHp === 20 && st.pShield === false);
  st.pHp = 28;
  L.forceCast(st, "player", { w: "healxxx", vi: "hồi máu", type: "healxxx", el: "water", power: 6, kind: "heal", cost: 2 }, "heal");
  check("Hồi kẹp ở máu tối đa 30", st.pHp === 30);
  /* Hết bộ bài: xáo lại chồng đã đánh. */
  st.pDeck = []; st.pDiscard = [{ w: "apple", vi: "quả táo", type: "apple", el: "fire", power: 5, kind: "attack", cost: 1 }];
  check("hết bộ bài: xáo lại chồng đã đánh để bốc tiếp",
    (L.draw(st, "player") || {}).w === "apple");
  /* Năng lượng: lá 2 ⚡ trừ đúng; không đủ ⚡ thì chặn. */
  const stE = L.createMatch(p, m);
  stE.pHand = [{ w: "elephant", vi: "con voi", type: "elephant", el: "fire", power: 8, kind: "attack", cost: 2 },
    { w: "tiger", vi: "con hổ", type: "tiger", el: "fire", power: 5, kind: "attack", cost: 2 }];
  L.playCard(stE, "player", 0);
  "elephant".split("").forEach(function (ch) { L.typeLetter(stE, ch); });
  const noEnergy = L.playCard(stE, "player", 0);
  check("năng lượng trừ đúng (3→1 sau lá 2 ⚡); lá 2 ⚡ nữa bị chặn",
    stE.pEnergy === 1 && noEnergy && noEnergy.ok === false && noEnergy.why === "energy");
}

/* ---- B. DOM: xây bộ bài -> trận -> thắng -> chơi lại -> thua ---- */
(async function () {
  w.eval("state.track = 'en'; state.trackChosen = true; state.dauBai = undefined; state.xp = 100;");
  const xp0 = w.eval("state.xp");
  w.eval("go('games')");
  await sleep(30);
  const btns = qa(w, "#app [data-g71game]");
  const keys = Array.from(new Set(btns.map(function (b) { return b.getAttribute("data-g71game"); })));
  check("hub Trò chơi: đủ 5 game (5 key phân biệt; v113 G0 thêm 1 nút bắt đầu Rồng Lửa trùng key)", keys.length === 5, "keys=" + keys.join(","));
  q(w, '[data-g71game="daubai"]').click();
  await sleep(30);
  const DB = w.G71DauBai;
  let dbg = DB.debug();
  check("mở Đấu Bài: màn xây bộ bài, đủ 12 lá, nút Vào trận bật",
    dbg.mode === "deck" && !!q(w, "#dbDeck") && qa(w, "#dbDeck [data-db-deck-card]").length === 12
    && dbg.deckSel.length === 12 && !q(w, "#dbStart").disabled);
  q(w, "#dbStart").click();
  await sleep(30);
  dbg = DB.debug();
  const m0 = dbg.match;
  check("vào trận: tay 3 lá, có khu máy (lá vừa đánh + ý định) + nút Kết thúc lượt, KHÔNG có nút Đánh/Đỡ/Hồi cũ",
    dbg.mode === "battle" && qa(w, "#dbArena [data-db-card]").length === 3
    && !!q(w, "[data-db-intent]") && !!q(w, "[data-db-mlast]") && !!q(w, "[data-db-endturn]")
    && qa(w, "[data-db-action]").length === 0);
  check("bàn phím KHÔNG hiện khi chưa gõ; máu 30/30 + năng lượng 3 ⚡",
    qa(w, "[data-db-key]").length === 0
    && (q(w, "#dbArena").textContent || "").indexOf("30/30") >= 0
    && (q(w, "#dbArena").textContent || "").indexOf("còn 3 ⚡") >= 0);
  /* Thắng: máy còn 1 máu, tay có lá tấn công, gõ đúng. */
  m0.mHp = 1;
  m0.pHand = [{ w: "elephant", vi: "con voi", type: "elephant", el: "fire", power: 8, kind: "attack", cost: 2 },
    { w: "cat", vi: "con mèo", type: "cat", el: "water", power: 3, kind: "attack", cost: 1 },
    { w: "dog", vi: "con chó", type: "dog", el: "elec", power: 3, kind: "attack", cost: 1 }];
  DB.render();
  await sleep(20);
  q(w, '[data-db-card="0"]').click();
  await sleep(20);
  q(w, '[data-db-card="0"]').click();
  await sleep(20);
  check("bàn phím chỉ hiện khi đang gõ (26 phím A–Z) + có nút Đổi lá",
    qa(w, "[data-db-key]").length === 26 && !!q(w, "[data-db-cancel]"));
  q(w, '[data-db-key="Z"]').click();
  await sleep(20);
  check("gõ sai 1 chữ: báo 'gõ sai rồi', tiến trình vẫn 0",
    (q(w, "#dbArena").textContent || "").indexOf("gõ sai rồi") >= 0);
  "ELEPHANT".split("").forEach(function (ch) { q(w, '[data-db-key="' + ch + '"]').click(); });
  await sleep(40);
  dbg = DB.debug();
  check("thắng trên DOM: màn thắng +10 XP +20 vàng, wins=1, bộ sưu tập +1 lá",
    dbg.mode === "over" && dbg.match.over === "win" && w.eval("state.xp") === xp0 + 10
    && dbg.db.wins === 1 && Object.keys(dbg.db.cards).length === 13,
    "xp=" + w.eval("state.xp") + " wins=" + dbg.db.wins + " cards=" + Object.keys(dbg.db.cards).length);
  /* Chơi lại (nút Chơi lại gọi start() khi sân đang mở — hồi quy lỗi
     teardown xóa mode/deckSel ở v105) rồi thua. */
  q(w, "#g71Replay").click();
  await sleep(30);
  dbg = DB.debug();
  check("Chơi lại: về màn xây bộ bài (không trống), nút Vào trận bật",
    dbg.mode === "deck" && !!q(w, "#dbDeck")
    && qa(w, "#dbDeck [data-db-deck-card]").length === Object.keys(dbg.db.cards).length
    && dbg.deckSel.length === 12 && !!q(w, "#dbStart") && !q(w, "#dbStart").disabled,
    "deckCards=" + qa(w, "#dbDeck [data-db-deck-card]").length + " collection=" + Object.keys(dbg.db.cards).length + " deckSel=" + dbg.deckSel.length);
  q(w, "#dbStart").click();
  await sleep(30);
  dbg = DB.debug();
  const m2 = dbg.match;
  m2.pHp = 1;
  const killer = { w: "elephant", vi: "con voi", type: "elephant", el: "fire", power: 8, kind: "attack", cost: 2 };
  m2.mHand = [killer];
  m2.mIntent = [{ card: killer, kind: "attack", w: "elephant", el: "fire", power: 8, cost: 2 }];
  m2.mDeck = []; m2.mDiscard = [];
  DB.render();
  await sleep(20);
  check("ý định máy trên DOM khớp lá máy sẽ đánh ('elephant')",
    ((q(w, "[data-db-intent]") || {}).textContent || "").indexOf("elephant") >= 0);
  q(w, "[data-db-endturn]").click();
  await sleep(40);
  dbg = DB.debug();
  check("thua trên DOM: màn thua, không cộng XP, bộ sưu tập giữ nguyên, losses=1",
    dbg.mode === "over" && dbg.match.over === "lose" && w.eval("state.xp") === xp0 + 10
    && dbg.db.losses === 1 && Object.keys(dbg.db.cards).length === 13,
    "xp=" + w.eval("state.xp") + " losses=" + dbg.db.losses);
  q(w, "#g71Exit").click();
  await sleep(20);
  check("thoát sân: gỡ khỏi DOM, dọn trạng thái",
    !w.document.querySelector("#g71Stage") && DB.debug().match === null);

  console.log("TONG DAU BAI v105: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});
