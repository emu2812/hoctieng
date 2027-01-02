/* Probe lát cắt Rồng Lửa v77 (vùng 1 Rừng Xanh), cập nhật chuẩn v98:
   tiến trình 5 vùng (progress["1"].unlocked/cleared), thẻ hub "5 Vùng",
   bản đồ 10 ải/vùng. Luật vùng 1 giữ nguyên (3 trận/ải, trùm HP 30 ở
   ải 10 — ải 3 cũ đã chuyển thành ải 10; probe trùm dùng LOGIC trực tiếp
   với level 3 battle 3 nên vẫn đúng). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js"]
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
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 5 file g71 (kể cả g71_rong_lua.js) nạp được (eval sạch)", evalOk, evalErr);
const RL = w.G71RongLua, L = RL && RL.logic;
check("G71RongLua + logic tồn tại", !!RL && !!L);
check("3 game cũ vẫn tồn tại", !!(w.G71LuyenGo && w.G71RongBay && w.G71BanBongBong));

/* ---- Vòng hệ khắc (chuỗi nextEl) + khớp hệ qua sát thương ---- */
check("vòng khắc: Lửa→Nước→Điện→Lửa (Nước khắc Lửa, Điện khắc Nước, Lửa khắc Điện)",
  L.nextEl("fire") === "water" && L.nextEl("water") === "elec" && L.nextEl("elec") === "fire"
  && Object.keys(L.elements).length === 3);

/* ---- Sát thương + combo ---- */
{
  check("damageFor: đúng hệ 2, sai hệ 1 (nửa, tối thiểu 1)",
    L.damageFor(3, 1, true, 0) === 2 && L.damageFor(3, 1, false, 0) === 1);
  check("damageFor: từ dài ≥7 +1, cấp từ +1/cấp",
    L.damageFor(9, 1, true, 0) === 3 && L.damageFor(3, 3, true, 0) === 4);
  check("damageFor: combo nhân tới x3, không vượt x3",
    L.damageFor(3, 1, true, 2) === 6 && L.damageFor(3, 1, true, 10) === 6);
  check("battleSize = 2+level+battle: ải 1 = 4/5/6, ải 2 = 5/6/7, ải 3 = 6/7/8",
    L.battleSize(1, 1) === 4 && L.battleSize(1, 3) === 6
    && L.battleSize(2, 2) === 6 && L.battleSize(3, 1) === 6 && L.battleSize(3, 3) === 8);
  {
    const bossB = L.createBattle([{ w: "waterfall", vi: "thác nước" }, { w: "cat", vi: "mèo" }, { w: "dog", vi: "chó" }],
      { level: 3, battle: 3, boss: true, hearts: 5, element: "fire" });
    check("trận trùm: đúng 3 quái (1 trùm + 2 quái thường), trùm HP 30",
      bossB.total === 3 && bossB.words[0].isBoss === true && bossB.words[0].hp === 30);
  }
}

/* ---- Kho từ thiên nhiên từ CONTENT.vocab ---- */
{
  const pool = L.naturePool();
  const single = pool.every(function (c) { return /^[A-Za-z]+$/.test(c.w); }); /* SUA 17/11 v213: A-Za-z thay cho a-z — bo Band 0 moi "Động vật và ngày trong tuần" lọt pool qua theme Animals, 7 ngay trong tuan la danh tu rieng viet hoa dung chinh ta; game go khong phan biet hoa/thuong (g71_rong_lua.js:815,823 toLowerCase) */
  const uniq = new Set(pool.map(function (c) { return c.w.toLowerCase(); })).size === pool.length;
  check("naturePool: đủ từ (≥50), chỉ từ đơn chữ cái, nghĩa tiếng Việt, không trùng",
    pool.length >= 50 && single && uniq && pool.every(function (c) { return c.vi && c.vi.length > 0; }),
    "n=" + pool.length);
  const boss = L.pickBossWord({});
  check("pickBossWord: từ trùm dài ≥7 chữ", boss.w.length >= 7, boss.w);
  const hearts = RL.heartsSvg(3, 5);
  check("heartsSvg: tim vector hổ phách (svg), không dùng ký tự ♥ đỏ",
    hearts.indexOf("<svg") >= 0 && hearts.indexOf("♥") < 0 && (hearts.match(/#F59E0B/g) || []).length === 3);
}

/* ---- Lưu tiến trình ---- */
{
  const fresh = RL.store.fresh();
  check("fresh: vàng 0, vùng 1 mở ải 1, từ điển rỗng",
    fresh.gold === 0 && fresh.region === 1 && fresh.progress["1"].unlocked === 1 && Object.keys(fresh.dict).length === 0);
  w.eval("state.rongLua = { gold: 42, dict: {}, unlocked: 2, cleared: { 1: true }, shield: 0 };");
  const loaded = RL.store.load();
  check("load: migration dạng cũ v78–v97 → progress vùng 1 (vàng 42, mở ải 2, đã qua ải 1)",
    loaded.gold === 42 && loaded.progress["1"].unlocked === 2 && loaded.progress["1"].cleared["1"] === true);
  loaded.gold = 43; RL.store.save(loaded);
  check("save: ghi lại vào state.rongLua", w.eval("state.rongLua.gold") === 43);
  w.eval("state.rongLua = null;");
}

/* ---- Logic trận: gõ, combo, tim, ân hạn ---- */
{
  const st = L.createBattle([{ w: "cat", vi: "mèo" }, { w: "dog", vi: "chó" }],
    { level: 1, battle: 1, hearts: 5, element: "fire" });
  st.words[0].weak = "fire";
  check("createBattle: quái HP 3, 5 tim, 2 quái", st.words[0].hp === 3 && st.hearts === 5 && st.total === 2);
  let r = L.typeLetter(st, "x", 1000, "fire", 1);
  check("gõ sai chữ: không mất tim, combo về 0", r.wrong === true && st.hearts === 5 && st.combo === 0);
  r = L.typeLetter(st, "c", 1100, "fire", 1);
  check("gõ đúng 1 chữ: tiến trình từ tăng, chưa hoàn thành", r.ok === true && !r.completed && st.words[0].progress === 1);
  r = L.typeLetter(st, "a", 1200, "fire", 1);
  r = L.typeLetter(st, "t", 1300, "fire", 1);
  check("gõ đủ từ đúng hệ: sát thương 2, quái còn 1 máu, combo 1",
    r.completed === true && r.dmg === 2 && st.words[0].hp === 1 && st.combo === 1 && st.words[0].status === "advancing");
  r = L.typeLetter(st, "c", 1400, "fire", 1);
  r = L.typeLetter(st, "a", 1500, "fire", 1);
  r = L.typeLetter(st, "t", 1600, "fire", 1);
  check("gõ lại từ: sát thương combo x2 = 4, quái chết, +5 vàng, thu từ",
    r.killed === true && r.dmg === 4 && st.goldEarned === 5 && st.collected.length === 1 && st.collected[0].w === "cat");
}
{ /* Sai hệ đo ở trận riêng (combo 0) để không bị combo nhân lệch. */
  const st2 = L.createBattle([{ w: "dog", vi: "chó" }], { level: 1, battle: 1, hearts: 5, element: "fire" });
  st2.words[0].weak = "water";
  let r2 = L.typeLetter(st2, "d", 1700, "fire", 1);
  r2 = L.typeLetter(st2, "o", 1800, "fire", 1);
  r2 = L.typeLetter(st2, "g", 1900, "fire", 1);
  check("sai hệ: sát thương 1 (nửa của 2), quái còn 2 máu",
    r2.dmg === 1 && r2.match === false && st2.words[0].hp === 2);
}
{
  const st = L.createBattle([{ w: "cat", vi: "mèo" }, { w: "dog", vi: "chó" }], { level: 1, battle: 1, hearts: 2, element: "fire" });
  st.words[0].y = 0.99;
  L.tick(st, 0.5, 1000);
  check("quái chạm rồng: mất 1 tim, ân hạn 500ms, trận chưa hết (còn quái)",
    st.hearts === 1 && st.graceUntil === 1500 && st.over === null);
  const rg = L.typeLetter(st, "d", 1200, "fire", 1);
  check("trong ân hạn: gõ bị chặn (không trừ gì thêm)", rg.grace === true && st.hearts === 1);
  st.words[1].y = 0.99;
  L.tick(st, 0.5, 2000);
  check("quái thứ hai chạm rồng khi hết tim: thua trận", st.hearts === 0 && st.over === "lose");
}
{
  const st = L.createBattle([{ w: "cat", vi: "mèo" }], { level: 1, battle: 1, hearts: 5, shield: 1, element: "fire" });
  st.words[0].y = 0.99;
  L.tick(st, 0.5, 1000);
  check("khiên chặn 1 đòn: không mất tim, khiên hết", st.hearts === 5 && st.shield === 0
    && st.events.some(function (e) { return e.type === "shieldBlock"; }));
}

/* ---- Trùm đổi hệ sau mỗi 1/3 máu ---- */
{
  const boss = L.createBattle([{ w: "waterfall", vi: "thác nước" }],
    { level: 3, battle: 3, boss: true, hearts: 5, element: "fire" });
  boss.words[0].weak = "fire";
  check("trùm: HP 30, từ dài", boss.words[0].hp === 30 && boss.words[0].w.length >= 7);
  const phases = [];
  for (let n = 0; n < 15 && !boss.over; n++) {
    const el = boss.words[0].weak; /* luôn gõ đúng hệ hiện tại của trùm */
    for (const ch of "waterfall") {
      const r = L.typeLetter(boss, ch, 1000 + n * 100, el, 1);
      if (r.bossPhase) phases.push(r.bossPhase.weak);
    }
  }
  check("trùm đổi hệ đúng 2 lần: Lửa→Nước (≤20) rồi Nước→Điện (≤10)",
    phases.length === 2 && phases[0] === "water" && phases[1] === "elec", JSON.stringify(phases));
  check("đánh bại trùm: thắng trận", boss.over === "win" && boss.resolved === 1);
}

/* ---- Luồng DOM thật ---- */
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
  w.eval("state.trackChosen = true;"); /* qua cổng landing: người dùng đã chọn lộ trình */
  w.eval("go('games')");
  await sleep(30);
  const cards = w.document.querySelectorAll("[data-g71game]");
  check("hub Trò chơi: 5 nút game (v299 E3 QT-34: the Rong Lua trung o G1 da bo, chi con 1 cua vao o hero G0)", cards.length === 5,
    Array.prototype.map.call(cards, function (b) { return b.getAttribute("data-g71game"); }).join(","));
  check("3 game cũ vẫn có nút trong hub",
    !!w.document.querySelector('[data-g71game="go"]')
    && !!w.document.querySelector('[data-g71game="dragon"]')
    && !!w.document.querySelector('[data-g71game="bubble"]'));
  /* SUA 13/12 v299 (E3 QT-34): Rong Lua chi con o hero G0 (#gamesNextCard), khong con trong G1. */
  const rlBtn = w.document.querySelector('#gamesNextCard [data-g71game="ronglua"]');
  check("thẻ Rồng Lửa ở hero G0 — game chủ lực, 5 vùng × 10 ải (v299 E3: G1 khong con Rong Lua)", !!rlBtn
    && rlBtn.closest("section").textContent.indexOf("Rồng Lửa — game chủ lực") >= 0
    && rlBtn.closest("section").textContent.indexOf("5 vùng × 10 ải") >= 0);
  check("G1 khong con the Rong Lua (v299 E3)", !w.document.querySelector('#gamesG1 [data-g71game="ronglua"]'));
  rlBtn.click();
  await sleep(30);
  let d = RL.debug();
  check("mở game: bản đồ Rừng Xanh hiện, ải 1 mở, ải 2 khóa",
    d.mode === "map" && !!w.document.querySelector("#rlMap")
    && !!w.document.querySelector('[data-rl-level="1"]')
    && !w.document.querySelector('[data-rl-level="2"]'));
  check("bản đồ: hiện cốt truyện Bóng Tối Câm Lặng + vàng", (w.document.querySelector("#rlMap").textContent || "").indexOf("Bóng Tối Câm Lặng") >= 0);
  const xp0 = w.eval("state.xp") || 0; /* đọc XP ngay trước khi vào ải */
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("vào ải 1 trận 1: sân trận, thanh hệ 3 nút, ô nhập gốc #rlTypeInput (S11)",
    d.mode === "battle" && d.battle && d.battle.level === 1 && d.battle.battle === 1
    && w.document.querySelectorAll("#rlElBar [data-rl-el]").length === 3
    && !!w.document.querySelector("#rlTypeInput") && !w.document.querySelector("#g71KbRl"));
  check("HUD trận: Ải 1-1 + tim vector svg + vàng + combo",
    (w.document.querySelector("#g71Hud").textContent || "").indexOf("Ải 1-1") >= 0
    && (w.document.querySelector("#g71Hud").innerHTML || "").indexOf("<svg") >= 0);
  /* Đổi hệ bằng phím 1/2/3. */
  key("2");
  check("phím 2 đổi hệ chiêu sang Nước", RL.debug().battle.element === "water");
  key("1");
  check("phím 1 đổi hệ chiêu về Lửa", RL.debug().battle.element === "fire");

  const over1 = await winBattle();
  await sleep(30);
  d = RL.debug();
  check("thắng trận 1 (4 quái): qua cửa hàng, XP +5, vàng +20",
    over1 === "win" && d.mode === "shop" && !!w.document.querySelector("#rlShop")
    && (w.eval("state.xp") || 0) === xp0 + 5 && d.rl.gold === 20,
    "mode=" + d.mode + " gold=" + (d.rl && d.rl.gold) + " xp=" + w.eval("state.xp"));
  check("cửa hàng trận 1: vàng 20 chưa đủ mua khiên 25; bình máu không mua được vì đang đầy tim",
    w.document.querySelector("#rlBuyPotion").disabled === true
    && w.document.querySelector("#rlBuyShield").disabled === true);
  w.document.querySelector("#rlNextBattle").click();
  await sleep(30);
  check("sang trận 2", RL.debug().mode === "battle" && RL.debug().battle.battle === 2);
  const over2 = await winBattle();
  await sleep(30);
  d = RL.debug();
  check("thắng trận 2 (5 quái): vàng 45, cửa hàng lại mở", over2 === "win" && d.mode === "shop" && d.rl.gold === 45,
    "gold=" + (d.rl && d.rl.gold));
  w.document.querySelector("#rlBuyShield").click();
  await sleep(20);
  d = RL.debug();
  check("mua khiên 25 vàng: vàng còn 20, khiên 1", d.rl.gold === 20 && d.run.shield === 1 && d.rl.shield === 1,
    "gold=" + d.rl.gold + " shield=" + d.run.shield);
  w.document.querySelector("#rlNextBattle").click();
  await sleep(30);
  const over3 = await winBattle();
  await sleep(30);
  d = RL.debug();
  check("thắng trận 3: qua ải 1, mở ải 2, về bản đồ",
    over3 === "win" && d.mode === "map" && d.rl.progress["1"].cleared["1"] === true && d.rl.progress["1"].unlocked === 2
    && !!w.document.querySelector("#rlMap"), "mode=" + d.mode + " unlocked=" + (d.rl && d.rl.progress["1"].unlocked));
  const dictCount = Object.keys(d.rl.dict).length;
  check("từ đánh bại vào Từ Điển Rồng (15 từ 3 trận: 4+5+6)", dictCount === 15, "n=" + dictCount);
  w.document.querySelector("#rlDictBtn").click();
  await sleep(20);
  check("mở Từ Điển Rồng: hiện đủ 15 thẻ từ, có hệ + cấp",
    !!w.document.querySelector("#rlDict")
    && w.document.querySelectorAll("#rlDict .card").length === 15
    && (w.document.querySelector("#rlDict").textContent || "").indexOf("Cấp") >= 0);
  w.document.querySelector("#rlDictBack").click();
  await sleep(20);
  check("Từ Điển Rồng: nút về bản đồ", RL.debug().mode === "map" && !!w.document.querySelector("#rlMap"));

  /* Thua ải giữ tiến trình. Khiên mua ở cửa hàng trước đó vẫn mang vào trận này. */
  const goldBefore = RL.debug().rl.gold, dictBefore = Object.keys(RL.debug().rl.dict).length;
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("khiên mua từ cửa hàng mang vào trận mới", d.battle.shield === 1, "shield=" + d.battle.shield);
  d.battle.hearts = 1;
  d.battle.words[0].y = 0.99;
  L.tick(d.battle, 0.5, Date.now());
  d = RL.debug();
  check("quái chạm lần 1: khiên chặn, không mất tim, trận chưa hết",
    d.battle.shield === 0 && d.battle.hearts === 1 && d.battle.over === null);
  d.battle.words[1].y = 0.99;
  L.tick(d.battle, 0.5, Date.now());
  key("a"); /* feed → maybeEnd (dự phòng; vòng lặp khung cũng gọi maybeEnd) */
  for (let w8 = 0; w8 < 25 && RL.debug().mode === "battle"; w8++) await sleep(20);
  d = RL.debug();
  check("thua ải: màn hết tim hiện, vàng + từ điển giữ nguyên",
    d.mode === "over" && !!w.document.querySelector("#rlLose")
    && d.rl.gold === goldBefore && Object.keys(d.rl.dict).length === dictBefore,
    "mode=" + d.mode + " gold=" + (d.rl && d.rl.gold));
  w.document.querySelector("#rlRetry").click();
  await sleep(30);
  d = RL.debug();
  check("chơi lại ải: trận 1 mới, đủ 5 tim", d.mode === "battle" && d.battle.battle === 1 && d.battle.hearts === 5);

  /* Thoát sân. */
  w.document.querySelector("#g71Exit").click();
  await sleep(20);
  check("thoát sân: gỡ khỏi DOM, dọn trạng thái", !w.document.querySelector("#g71Stage")
    && RL.debug().battle === null);

  check("sw.js bump v98 + nạp đủ 6 file g71, không nạp file game cũ; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    swSrc.includes("ielts-cache-v359") && swSrc.includes("g71_rong_lua.js") && swSrc.includes("g71_giai_do.js")
    && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"].every(function (f) { return swSrc.includes(f); })
    && !/word_adventure|language_quest|coop_room/.test(swSrc));
  check("index.html nối script g71_rong_lua.js", htmlSrc.includes('<script src="g71_rong_lua.js"></script>'));
  check("mục Bổ sung nội dung còn nguyên (không đụng v73)", htmlSrc.includes("mineGrpSupplement"));

  console.log("TONG RONG LUA SLICE: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});