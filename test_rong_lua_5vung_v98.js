/* Probe Rồng Lửa đủ 5 vùng × 10 ải (v98).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_rong_lua_5vung_v98.js
   Kiểm tra: cấu trúc 5 vùng × 10 ải × 3 trận; HP quái/trùm theo vùng;
   trùm mỗi vùng đổi hệ sau mỗi 1/3 máu; kho từ theo chủ đề đủ 4 track
   (đếm thật — TC R1/R4 mỏng thì web phải ghi rõ + bù kho chung);
   mở vùng theo trùm/XP; thắng trùm Núi Lửa mở Vô Tận; chơi vòng thật
   ở 2 vùng mới (Làng Chài, Hang Pha Lê: gõ tung chiêu, quái bắn đạn,
   đụng mất tim); chơi 1 đợt Vô Tận thật. Render thật + máy thật KHÔNG
   đo được bằng probe này — cần kiểm live + điện thoại thật của Bùi.
   Không đẩy live. */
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
check("app + 6 file g71 nạp được (eval sạch)", evalOk, evalErr);
const RL = w.G71RongLua, L = RL && RL.logic;
check("G71RongLua + logic + 5 vùng tồn tại", !!RL && !!L && Array.isArray(RL.regions) && RL.regions.length === 5);

/* ---- Cấu trúc 5 vùng × 10 ải ---- */
{
  const regs = RL.regions;
  const okNames = regs.every(function (r) { return r.name && r.theme && r.boss && Array.isArray(r.stages) && r.stages.length === 10; });
  const uniqStages = regs.every(function (r) { return new Set(r.stages).size === 10; });
  check("5 vùng: đủ tên/chủ đề/trùm + đúng 10 tên ải riêng mỗi vùng",
    regs.map(function (r) { return r.id; }).join(",") === "1,2,3,4,5" && okNames && uniqStages);
  check("chủ đề 5 vùng đúng thiết kế (thiên nhiên/đời sống/công việc-học tập/cảm xúc-mô tả/tổng hợp)",
    regs[0].theme === "thiên nhiên" && regs[1].theme === "đời sống"
    && regs[2].theme === "công việc và học tập" && regs[3].theme === "cảm xúc và mô tả" && regs[4].theme === "tổng hợp");
  check("trùm riêng từng vùng",
    regs[0].boss === "Trùm Bóng Tối" && regs[1].boss === "Trùm Sóng Đen"
    && regs[2].boss === "Trùm Bóng Đêm" && regs[3].boss === "Trùm Pha Lê Đen" && regs[4].boss === "Trùm Dung Nham");
  check("HP trùm theo vùng: 30/40/50/60/70",
    L.bossHp(1) === 30 && L.bossHp(2) === 40 && L.bossHp(3) === 50 && L.bossHp(4) === 60 && L.bossHp(5) === 70);
  check("HP quái tăng theo vùng: ải 1 vùng 1 = 3, vùng 2 = 5, vùng 5 = 11; ải 10 vùng 5 = 20",
    L.monsterHp(1, 1) === 3 && L.monsterHp(1, 2) === 5 && L.monsterHp(1, 5) === 11 && L.monsterHp(10, 5) === 20);
  check("battleSize giữ nguyên: ải 1 = 4/5/6, ải 10 = 13/14/15",
    L.battleSize(1, 1) === 4 && L.battleSize(1, 3) === 6 && L.battleSize(10, 1) === 13 && L.battleSize(10, 3) === 15);
  check("ngưỡng XP mở vùng: 0/100/300/600/1000",
    L.xpNeedFor(1) === 0 && L.xpNeedFor(2) === 100 && L.xpNeedFor(3) === 300 && L.xpNeedFor(4) === 600 && L.xpNeedFor(5) === 1000);
}

/* ---- Kho từ theo chủ đề, đếm thật ở cả 4 track ---- */
const poolCounts = {};
["en", "zh", "tc", "tp"].forEach(function (tk) {
  w.eval("state.track = '" + tk + "';");
  poolCounts[tk] = {};
  for (let r = 1; r <= 5; r++) {
    const n = L.regionPool(r).filter(function (c) { return w.G71.isTypeable(c); }).length;
    poolCounts[tk][r] = n;
  }
});
console.log("POOL " + JSON.stringify(poolCounts));
{
  /* Nhu cầu tối đa một ải: 13+14+15 = 42 từ khác nhau. */
  const need = 42;
  ["en", "zh", "tp"].forEach(function (tk) {
    const ok = [1, 2, 3, 4, 5].every(function (r) { return poolCounts[tk][r] >= need; });
    check("kho " + tk.toUpperCase() + ": đủ ≥42 từ gõ được ở cả 5 vùng", ok, JSON.stringify(poolCounts[tk]));
  });
  check("kho TOEIC: vùng 2/3/4/5 đủ, vùng 1 MỎNG (dưới 42) — giới hạn thật của kho (SUA 22/11 v236: vùng 4 đủ nhờ +614 thẻ ETS/IIBC)",
    poolCounts.tc[2] >= need && poolCounts.tc[3] >= need && poolCounts.tc[4] >= need && poolCounts.tc[5] >= need
    && poolCounts.tc[1] < need, JSON.stringify(poolCounts.tc));
  /* Kho mỏng: web phải ghi rõ trên bản đồ + bù đủ từ kho chung. */
  w.eval("state.track = 'tc';");
  check("TOEIC vùng 1: web ghi rõ kho mỏng", L.regionPoolNote(1).indexOf("còn ít") >= 0, L.regionPoolNote(1));
  check("TOEIC vùng 4: KHÔNG còn ghi chú kho mỏng (đủ từ sau v236)", L.regionPoolNote(4) === "", L.regionPoolNote(4));
  check("TOEIC vùng 2/3/4/5: không có ghi chú kho mỏng (SUA 22/11 v236: vùng 4 đủ)",
    L.regionPoolNote(2) === "" && L.regionPoolNote(3) === "" && L.regionPoolNote(4) === "" && L.regionPoolNote(5) === "");
  check("EN vùng nào cũng không có ghi chú kho mỏng",
    (function () { w.eval("state.track = 'en';"); return [1, 2, 3, 4, 5].every(function (r) { return L.regionPoolNote(r) === ""; }); })());
  const thin = L.pickRegionWords(1, 42, {});
  check("TOEIC vùng 1 mỏng vẫn đủ 42 từ cho ải 10 (bù kho chung, từ thật, không trùng)",
    thin.length === 42 && new Set(thin.map(function (c) { return c.w; })).size === 42
    && thin.every(function (c) { return w.G71.isTypeable(c) && c.vi; }), "n=" + thin.length);
  /* Từ trùm mỗi vùng: dài ≥7 (kể cả kho mỏng — fallback lấy từ dài toàn track). */
  ["en", "zh", "tc", "tp"].forEach(function (tk) {
    w.eval("state.track = '" + tk + "';");
    const ok = [1, 2, 3, 4, 5].every(function (r) {
      const b = L.pickBossWord({}, r);
      return b && (b.type || b.w).length >= 7;
    });
    check("từ trùm " + tk.toUpperCase() + ": đủ 5 vùng, dài ≥7", ok);
  });
}

/* ---- Trùm mỗi vùng đổi hệ sau mỗi 1/3 máu ---- */
{
  w.eval("state.track = 'en';");
  let allOk = true, detail = "";
  for (let r = 1; r <= 5; r++) {
    const boss = L.createBattle([{ w: "waterfall", vi: "thác nước" }],
      { level: 10, battle: 3, boss: true, hearts: 5, element: "fire", region: r });
    boss.words[0].weak = "fire";
    const hp0 = boss.words[0].hp;
    if (hp0 !== 30 + (r - 1) * 10) { allOk = false; detail += "v" + r + " hp=" + hp0 + "; "; continue; }
    const phases = [];
    for (let n = 0; n < 40 && !boss.over; n++) {
      const el = boss.words[0].weak;
      for (const ch of "waterfall") {
        const rr = L.typeLetter(boss, ch, 1000 + n * 100, el, 1);
        if (rr.bossPhase) phases.push(rr.bossPhase.weak);
      }
    }
    const ok = phases.length === 2 && phases[0] === "water" && phases[1] === "elec" && boss.over === "win";
    if (!ok) { allOk = false; detail += "v" + r + " phases=" + JSON.stringify(phases) + " over=" + boss.over + "; "; }
  }
  check("trùm 5 vùng: HP đúng + đổi hệ đúng 2 lần (Lửa→Nước→Điện) + đánh bại được", allOk, detail);
}

/* ---- Mở vùng theo trùm/XP + Vô Tận ---- */
{
  w.eval("state.xp = 0;");
  w.eval("state.rongLua = null;");
  const fresh = RL.store.fresh();
  check("fresh v98: vùng 1, Vô Tận chưa mở, kỷ lục 0",
    fresh.region === 1 && fresh.endless === false && fresh.endlessBest === 0
    && fresh.progress["1"].unlocked === 1);
  check("XP 0: vùng 2 khóa, vùng 5 khóa",
    L.regionOpen(fresh, 2) === false && L.regionOpen(fresh, 5) === false);
  w.eval("state.xp = 100;");
  check("XP 100: vùng 2 mở (chưa qua trùm), vùng 3 vẫn khóa",
    L.regionOpen(fresh, 2) === true && L.regionOpen(fresh, 3) === false);
  w.eval("state.xp = 600;");
  check("XP 600: vùng 4 mở, vùng 5 vẫn khóa",
    L.regionOpen(fresh, 4) === true && L.regionOpen(fresh, 5) === false);
  w.eval("state.xp = 1000;");
  check("XP 1000: vùng 5 mở", L.regionOpen(fresh, 5) === true);
  w.eval("state.xp = 0;");
  /* Qua trùm vùng 1 mở vùng 2 ngay cả khi XP = 0. */
  w.eval("state.rongLua = { gold: 0, dict: {}, shield: 0, progress: { '1': { unlocked: 10, cleared: { '10': true } } }, region: 1 };");
  const afterBoss = RL.store.load();
  check("qua trùm vùng 1 (XP 0): vùng 2 mở theo trùm", afterBoss.region >= 2);
  /* Thắng trùm Núi Lửa mở Vô Tận. */
  w.eval("state.rongLua = { gold: 0, dict: {}, shield: 0, progress: { '5': { unlocked: 10, cleared: { '10': true } } }, region: 5 };");
  const afterFinal = RL.store.load();
  check("thắng trùm Núi Lửa: Vô Tận mở", afterFinal.endless === true && afterFinal.region === 5);
  /* Migration dạng cũ. */
  w.eval("state.rongLua = { gold: 42, dict: {}, unlocked: 3, cleared: { 1: true, 2: true, 3: true }, shield: 0 };");
  const mig = RL.store.load();
  check("migration dạng cũ: vàng + 3 ải vùng 1 giữ nguyên",
    mig.gold === 42 && mig.progress["1"].unlocked === 3
    && mig.progress["1"].cleared["1"] === true && mig.progress["1"].cleared["3"] === true);
  w.eval("state.rongLua = null; state.xp = 0;");
}

/* ---- Luồng DOM thật: bản đồ 5 vùng + chơi 2 vùng mới + Vô Tận ---- */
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
async function winOneEndlessWave() {
  const startWave = RL.debug().run.wave;
  for (let guard = 0; guard < 600; guard++) {
    const d = RL.debug();
    if (!d.battle) return "nobattle";
    if (d.run.wave > startWave) return "wave-done";
    if (d.battle.over) return d.battle.over;
    if (!typeMonsterWord(d.battle)) {
      /* v117: quái sau "waiting", chỉ kích hoạt ở tick (rAF) — chờ 1 nhịp. */
      await sleep(40);
      continue;
    }
    await sleep(30);
  }
  return "guard";
}

(async function () {
  w.eval("state.track = 'en'; state.trackChosen = true; state.xp = 100;");
  w.eval("go('games')");
  await sleep(30);
  w.document.querySelector('[data-g71game="ronglua"]').click();
  await sleep(30);
  let d = RL.debug();
  const mapEl = w.document.querySelector("#rlMap");
  check("mở game: bản đồ 5 vùng, tab đủ 5 vùng, vùng 1 đang xem",
    d.mode === "map" && !!mapEl
    && w.document.querySelectorAll("[data-rl-region-tab]").length === 5
    && (mapEl.textContent || "").indexOf("Rừng Xanh") >= 0
    && (mapEl.textContent || "").indexOf("Núi Lửa") >= 0);
  check("bản đồ vùng 1: đúng 10 ải, ải 1 mở, ải 2 khóa",
    w.document.querySelectorAll("#rlMap [data-rl-level]").length === 1
    && !!w.document.querySelector('[data-rl-level="1"]')
    && !w.document.querySelector('[data-rl-level="2"]')
    && (mapEl.textContent || "").indexOf("Ải 10") >= 0);
  check("bản đồ: vùng 2 mở nhờ XP 100, vùng 5 khóa (cần 1000 XP) — v105: tab khóa KHÔNG disabled, chữ chàm đậm đọc được, bấm để xem trước",
    !w.document.querySelector('[data-rl-region-tab="2"]').disabled
    && w.document.querySelector('[data-rl-region-tab="5"]').disabled === false
    && (w.document.querySelector('[data-rl-region-tab="5"]').getAttribute("style") || "").indexOf("#1E1B4B") >= 0);
  w.document.querySelector('[data-rl-region-tab="5"]').click();
  await sleep(30);
  check("bấm tab vùng 5 khóa: xem trước bản đồ kèm banner 'chưa mở', không có nút Chơi ải",
    (w.document.querySelector("#rlMap").textContent || "").indexOf("chưa mở") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("1000 XP") >= 0
    && w.document.querySelectorAll("#rlMap [data-rl-level]").length === 0);
  w.document.querySelector('[data-rl-region-tab="1"]').click();
  await sleep(30);

  /* --- Chơi vòng thật ở vùng 2 Làng Chài --- */
  w.document.querySelector('[data-rl-region-tab="2"]').click();
  await sleep(30);
  d = RL.debug();
  check("chọn tab vùng 2: hiện Làng Chài, chủ đề đời sống, trùm Sóng Đen",
    d.curRegion === 2
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Trùm Sóng Đen") >= 0
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("đời sống") >= 0);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("vào ải 1 vùng 2: HUD 'V2 · Ải 1-1', quái HP 5 (tăng theo vùng), ô nhập gốc #rlTypeInput (S11)",
    d.mode === "battle" && d.run.region === 2 && d.battle.region === 2
    && (w.document.querySelector("#g71Hud").textContent || "").indexOf("V2 · Ải 1-1") >= 0
    && d.battle.words[0].hp === 5
    && !!w.document.querySelector("#rlTypeInput") && !w.document.querySelector("#g71KbRl"),
    "hp=" + (d.battle && d.battle.words[0].hp));
  const overR2 = await winBattle();
  await sleep(30);
  d = RL.debug();
  check("thắng trận 1 vùng 2 (4 quái): qua cửa hàng, vàng +20",
    overR2 === "win" && d.mode === "shop" && d.rl.gold === 20, "mode=" + d.mode + " gold=" + (d.rl && d.rl.gold));
  /* --- Chơi vòng thật ở vùng 4 Hang Pha Lê (mở bằng XP 600) ---
     Đặt XP 600 TRƯỚC khi về bản đồ: tab vùng 4 chỉ bật khi bản đồ render
     với đủ XP (nút disabled không bấm được). */
  w.eval("state.xp = 600;");
  w.document.querySelector("#rlShopMap").click();
  await sleep(30);
  w.document.querySelector('[data-rl-region-tab="4"]').click();
  await sleep(30);
  check("tab vùng 4 mở nhờ XP 600: hiện Hang Pha Lê, trùm Pha Lê Đen",
    RL.debug().curRegion === 4
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Trùm Pha Lê Đen") >= 0);
  w.document.querySelector('[data-rl-level="1"]').click();
  await sleep(30);
  d = RL.debug();
  check("vào ải 1 vùng 4: quái HP 9, HUD 'V4 · Ải 1-1'",
    d.mode === "battle" && d.run.region === 4 && d.battle.words[0].hp === 9
    && (w.document.querySelector("#g71Hud").textContent || "").indexOf("V4 · Ải 1-1") >= 0,
    "hp=" + (d.battle && d.battle.words[0].hp));
  /* Quái bắn đạn từ xa. */
  d.battle.words[0].y = 0.3; d.battle.words[0].fireIn = 0;
  const boltsBefore = d.battle.bolts.length;
  L.tick(d.battle, 0.1, Date.now());
  check("quái vùng 4 bắn đạn (đạn bay về phía rồng)", d.battle.bolts.length > boltsBefore,
    "bolts=" + d.battle.bolts.length);
  /* Quái đụng rồng mất tim.
     v117: chỉ quái ĐANG TIẾN (words[0]) mới được tick xử lý — words[1]
     đang "waiting" nên đặt y=0.99 cũng không chạm rồng, không mất tim
     và cũng không trốn thoát (vàng về sau sai 40 thay vì 35). */
  const heartsBefore = d.battle.hearts;
  d.battle.words[0].y = 0.99;
  L.tick(d.battle, 0.5, Date.now());
  check("quái chạm rồng: mất 1 tim, ân hạn 500ms",
    d.battle.hearts === heartsBefore - 1 && d.battle.graceUntil > 0,
    "hearts=" + d.battle.hearts);
  /* Chờ hết ân hạn 500ms rồi mới gõ tiếp (trong ân hạn gõ bị chặn). */
  await sleep(600);
  const overR4 = await winBattle();
  await sleep(30);
  d = RL.debug();
  /* Vàng 35 = 20 (vùng 2) + 3×5: quái đã trốn thoát ở phép thử mất tim
     không rơi vàng — đúng luật (chỉ quái bị đánh bại mới rơi vàng). */
  check("thắng trận 1 vùng 4: qua cửa hàng, vàng cộng dồn 35",
    overR4 === "win" && d.mode === "shop" && d.rl.gold === 35, "mode=" + d.mode + " gold=" + (d.rl && d.rl.gold));
  w.document.querySelector("#g71Exit").click();
  await sleep(20);
  check("thoát sân vùng 4: gỡ khỏi DOM, dọn trạng thái",
    !w.document.querySelector("#g71Stage") && RL.debug().battle === null);

  /* --- Vô Tận sau trùm Núi Lửa --- */
  w.eval("state.rongLua = { gold: 40, dict: {}, shield: 0, progress: { '5': { unlocked: 10, cleared: { '10': true } } }, region: 5 }; state.xp = 0;");
  w.eval("go('games')");
  await sleep(30);
  w.document.querySelector('[data-g71game="ronglua"]').click();
  await sleep(30);
  check("bản đồ khi đã thắng Núi Lửa: thẻ Vô Tận hiện, kỷ lục 0 đợt",
    !!w.document.querySelector("#rlEndlessBtn")
    && (w.document.querySelector("#rlMap").textContent || "").indexOf("Chế độ Vô Tận") >= 0);
  w.document.querySelector("#rlEndlessBtn").click();
  await sleep(30);
  d = RL.debug();
  check("vào Vô Tận: HUD 'Vô Tận · Đợt 1', 5 tim, quái vùng 5",
    d.mode === "battle" && d.run.endless === true && d.run.wave === 1 && d.battle.region === 5
    && d.battle.hearts === 5
    && (w.document.querySelector("#g71Hud").textContent || "").indexOf("Vô Tận · Đợt 1") >= 0);
  const wave1 = await winOneEndlessWave();
  await sleep(30);
  d = RL.debug();
  check("thắng đợt 1 Vô Tận: tự sang đợt 2, kỷ lục 1, tim mang theo",
    wave1 === "wave-done" && d.mode === "battle" && d.run.wave === 2 && d.rl.endlessBest === 1,
    "wave=" + wave1 + " run.wave=" + (d.run && d.run.wave) + " best=" + (d.rl && d.rl.endlessBest));
  /* Thua ở đợt 2: màn kết thúc Vô Tận. */
  d.battle.hearts = 1;
  d.battle.words[0].y = 0.99;
  L.tick(d.battle, 0.5, Date.now());
  key("a");
  for (let w8 = 0; w8 < 25 && RL.debug().mode === "battle"; w8++) await sleep(20);
  d = RL.debug();
  check("thua đợt 2 Vô Tận: màn kết thúc ghi rõ đợt + kỷ lục",
    d.mode === "over" && !!w.document.querySelector("#rlLose")
    && (w.document.querySelector("#rlLose").textContent || "").indexOf("Vô Tận kết thúc ở đợt 2") >= 0
    && d.rl.endlessBest === 1, "mode=" + d.mode);
  w.document.querySelector("#rlRetry").click();
  await sleep(30);
  d = RL.debug();
  check("chơi lại Vô Tận: về đợt 1 mới, đủ 5 tim",
    d.mode === "battle" && d.run.endless === true && d.run.wave === 1 && d.battle.hearts === 5);

  check("sw.js bump v98 + nạp đủ 6 file g71, không nạp file game cũ; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
    swSrc.includes("ielts-cache-v359") && swSrc.includes("g71_rong_lua.js") && swSrc.includes("g71_giai_do.js")
    && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"].every(function (f) { return swSrc.includes(f); })
    && !/word_adventure|language_quest|coop_room/.test(swSrc));
  check("index.html nối script g71_rong_lua.js + hub ghi '5 Vùng'",
    htmlSrc.includes('<script src="g71_rong_lua.js"></script>')
    && htmlSrc.includes("Rồng Lửa — 5 Vùng"));

  console.log("TONG RONG LUA 5 VUNG V98: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});