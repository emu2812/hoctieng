/* Probe đợt v105 — làm lại giao diện + nội dung 4 game (Bùi chê 19:13–19:14
   06/11, có ảnh chụp thật): (1) Luyện Gõ còn viên chữ cái đơn "V";
   (2) Bắn Bong Bóng "banh mi" phải hiện "bánh mì" + cảnh nước đẹp hơn;
   (3) Rồng Lửa bản đồ thành bản đồ thật; (4) Đấu Bài thành game đấu bài
   chiến thuật thật (Bùi bổ sung 19:18: năng lượng, nhiều lá/lượt, nhiều
   loại lá + trạng thái, xây bộ bài, ý định máy, AI chiến thuật).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_games_polish_v105.js
   Kiểm tra: (A) helper hiển thị có dấu + lọc chữ cái đơn; (B) 0 chữ cái
   đơn Latin trong pool của cả 4 game qua nhiều mẫu 4 track (giữ TP 1 âm
   tiết + ZH 1 chữ); (C) bản đồ Rồng Lửa (DOM thật); (D) Đấu Bài logic
   thuần (năng lượng, nhiều lá/lượt, trạng thái, xây bộ bài, ý định máy,
   AI) + DOM thật; (E) Bắn Bong Bóng vẽ chữ có dấu trên canvas (ctx giả).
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
check("sw.js bump v105 + nạp đủ 6 file g71", swSrc.includes("ielts-cache-v113")
  && ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"].every(function (f) { return swSrc.includes(f); }));
check("G71 có helper mới v105", ["isSingleLetter", "stripDiacritics", "displayWord"].every(function (f) { return typeof w.G71[f] === "function"; }));

/* ---- (A) Helper hiển thị có dấu + lọc chữ cái đơn ---- */
{
  const G = w.G71;
  check("displayWord: 'banh mi' hiện 'bánh mì' (từ vay, nghĩa có dấu)",
    G.displayWord({ w: "banh mi", vi: "bánh mì" }) === "bánh mì");
  check("displayWord: 'pho' hiện 'phở'",
    G.displayWord({ w: "pho", vi: "phở" }) === "phở");
  check("displayWord: từ Anh thường không đổi ('dirty' vẫn 'dirty')",
    G.displayWord({ w: "dirty", vi: "bẩn" }) === "dirty");
  check("displayWord: chữ Hán không đổi, từ Hangul không đổi",
    G.displayWord({ w: "你好", vi: "xin chào" }) === "你好"
    && G.displayWord({ w: "가족", vi: "gia đình" }) === "가족");
  check("displayWord: thẻ thật trong kho 'banh mi' -> 'bánh mì'",
    (function () {
      const p = G.pool().find(function (x) { return x.w === "banh mi"; });
      return !!p && G.displayWord(p) === "bánh mì" && p.vi === "bánh mì";
    })());
  check("isSingleLetter: 'V'/'a' lọc, 'ab'/물/你 không lọc",
    G.isSingleLetter({ type: "V" }) === true && G.isSingleLetter({ type: "a" }) === true
    && G.isSingleLetter({ type: "ab" }) === false && G.isSingleLetter({ type: "물" }) === false
    && G.isSingleLetter({ w: "你" }) === false && G.isSingleLetter({ type: "shan" }) === false);
  check("kho EN thật có chữ cái đơn (lọc không phải kiểm rỗng)",
    (function () {
      w.eval("state.track='en'");
      return G.pool().filter(function (p) { return G.isSingleLetter(p); }).length > 0;
    })());
}

/* ---- (B) 0 chữ cái đơn trong pool của cả 4 game, 4 track ---- */
{
  const G = w.G71;
  ["en", "zh", "tc", "tp"].forEach(function (tr) {
    w.eval("state.track='" + tr + "'");
    let singles = 0, total = 0, oneSyll = 0, oneHan = 0;
    for (let i = 0; i < 40; i++) {
      const got = G.pickTypingWords(20);
      total += got.words.length;
      got.words.forEach(function (wd) {
        if (G.isSingleLetter(wd)) singles++;
        if (tr === "tp" && wd.type && [...wd.type].length === 1) oneSyll++;
        if (tr === "zh" && wd.w && [...wd.w].length === 1) oneHan++;
      });
    }
    check(tr.toUpperCase() + " pickTypingWords 40 mẫu: 0 chữ cái đơn Latin",
      total > 0 && singles === 0, "total=" + total + " singles=" + singles);
    if (tr === "tp") check("TP giữ từ 1 âm tiết (mẫu có từ 1 âm tiết Hangul)",
      oneSyll > 0, "oneSyll=" + oneSyll);
    if (tr === "zh") check("ZH giữ chữ Hán 1 chữ (mẫu có chữ Hán 1 chữ)",
      oneHan > 0, "oneHan=" + oneHan);
  });
  /* Rồng Bay: vòng theo chủ đề + vòng thường đều không có chữ cái đơn. */
  w.eval("state.track='en'");
  let rbSingles = 0, rbRounds = 0, rbDispOk = true;
  for (let i = 0; i < 20; i++) {
    const rounds = w.G71RongBay.buildThemedRounds(10, 2);
    rbRounds += rounds.length;
    rounds.forEach(function (rd) {
      if (!rd.disp) rbDispOk = false;
      rd.options.forEach(function (o) { if (w.G71.isSingleLetter({ w: o, type: o })) rbSingles++; });
      if (rd.disp && rd.disp[rd.correct] !== undefined) {
        const pc = w.G71.pool().find(function (p) { return p.w === rd.correct; });
        if (pc && rd.disp[rd.correct] !== w.G71.displayWord(pc)) rbDispOk = false;
      }
    });
  }
  check("Rồng Bay buildThemedRounds 20 mẫu: 0 chữ cái đơn, có bản đồ hiển thị đúng",
    rbRounds > 0 && rbSingles === 0 && rbDispOk, "rounds=" + rbRounds + " singles=" + rbSingles);
  /* Bắn Bong Bóng: buildRounds có bản đồ hiển thị đúng. */
  let bbSingles = 0, bbRounds = 0, bbDispOk = true;
  for (let i = 0; i < 20; i++) {
    const rounds = w.G71.buildRounds(15, 3);
    bbRounds += rounds.length;
    rounds.forEach(function (rd) {
      if (!rd.disp) bbDispOk = false;
      if (w.G71.isSingleLetter({ w: rd.correct, type: rd.correct })) bbSingles++;
      rd.options.forEach(function (o) { if (w.G71.isSingleLetter({ w: o, type: o })) bbSingles++; });
      Object.keys(rd.disp || {}).forEach(function (k) {
        const pc = w.G71.pool().find(function (p) { return p.w === k; });
        if (pc && rd.disp[k] !== w.G71.displayWord(pc)) bbDispOk = false;
      });
    });
  }
  check("Bắn Bong Bóng buildRounds 20 mẫu: 0 chữ cái đơn, disp khớp displayWord",
    bbRounds > 0 && bbSingles === 0 && bbDispOk, "rounds=" + bbRounds + " singles=" + bbSingles);
  /* Rồng Lửa: kho vùng không còn chữ cái đơn (hồi quy v102). */
  const RL = w.G71RongLua.logic;
  let rlSingles = 0, rlTotal = 0;
  [1, 2, 3, 4, 5].forEach(function (rg) {
    const words = RL.pickRegionWords(rg, 42, {});
    rlTotal += words.length;
    words.forEach(function (wd) { if (w.G71.isSingleLetter(wd)) rlSingles++; });
  });
  check("Rồng Lửa pickRegionWords 5 vùng × 42: 0 chữ cái đơn",
    rlTotal > 0 && rlSingles === 0, "total=" + rlTotal);
}

/* ---- (D1) Đấu Bài logic thuần: hệ bài + năng lượng ---- */
{
  const L = w.G71DauBai.logic;
  function mk(wd, vi, el, kind, power, cost) {
    return { w: wd, vi: vi, type: wd, el: el, power: power, kind: kind, cost: cost };
  }
  check("khắc hệ vòng giữ nguyên (Nước>Lửa, Điện>Nước, Lửa>Điện)",
    L.beats("water", "fire") && L.beats("elec", "water") && L.beats("fire", "elec"));
  check("sát thương giữ nguyên: đúng hệ gấp đôi (6→12), bằng hệ đủ, sai hệ một nửa",
    L.dmgFor(6, "water", "fire") === 12 && L.dmgFor(6, "fire", "fire") === 6 && L.dmgFor(6, "fire", "water") === 3);
  const deck = L.buildDeck([{ w: "cat", vi: "con mèo" }, { w: "elephant", vi: "con voi" }, { w: "beautiful", vi: "đẹp" }]);
  check("buildDeck: đủ 7 loại lá logic — lá có kind + cost 1–3, sức = độ dài từ",
    deck.length === 3 && deck.every(function (c) { return L.kinds[c.kind] && c.cost >= 1 && c.cost <= 3 && c.power === c.type.length; }),
    JSON.stringify(deck.map(function (c) { return [c.w, c.kind, c.cost]; })));
  check("kindFor ổn định theo từ (cùng từ luôn cùng loại)",
    L.buildDeck([{ w: "apple", vi: "quả táo" }])[0].kind === L.buildDeck([{ w: "apple", vi: "quả táo" }])[0].kind);
  check("costFor: lá tấn công dài (sức>=7) tốn 2 ⚡, lá trạng thái dài tốn 3 ⚡",
    L.costFor({ power: 9, kind: "attack" }) === 2 && L.costFor({ power: 9, kind: "burn" }) === 3
    && L.costFor({ power: 3, kind: "attack" }) === 1 && L.costFor({ power: 4, kind: "heal" }) === 1);
  /* Năng lượng: đánh lá 2 ⚡ thì còn 1 ⚡; lá 2 ⚡ nữa thì không đủ. */
  const pE = [mk("elephant", "con voi", "fire", "attack", 8, 2), mk("cat", "con mèo", "water", "attack", 3, 1), mk("dog", "con chó", "elec", "attack", 3, 1)];
  const mE = [mk("tiger", "con hổ", "fire", "attack", 5, 1), mk("lion", "con sư tử", "water", "attack", 4, 1), mk("wolf", "con sói", "elec", "attack", 4, 1)];
  while (pE.length < 12) pE.push(mk("w" + pE.length, "từ", "fire", "attack", 3, 1));
  while (mE.length < 12) mE.push(mk("m" + mE.length, "từ", "water", "attack", 3, 1));
  const stE = L.createMatch(pE, mE);
  check("tạo trận mới: máu 30/30, năng lượng 3/3, ý định máy đã có",
    stE.pHp === 30 && stE.mHp === 30 && stE.pEnergy === 3 && stE.mEnergy === 3
    && Array.isArray(stE.mIntent) && stE.turn === "player" && !stE.over);
  stE.pHand = [mk("elephant", "con voi", "fire", "attack", 8, 2), mk("tiger", "con hổ", "fire", "attack", 5, 2), mk("cat", "con mèo", "water", "attack", 3, 1)];
  const play1 = L.playCard(stE, "player", 0);
  check("chọn lá 2 ⚡: lá rời tay, chờ gõ", play1.ok && stE.pending && stE.pHand.length === 2);
  "elephant".split("").forEach(function (ch) { L.typeLetter(stE, ch); });
  check("gõ xong lá 2 ⚡: năng lượng 3→1, máy mất máu, vẫn lượt bạn (máy chưa đánh)",
    stE.pEnergy === 1 && stE.mHp < 30 && stE.turn === "player" && stE.mHand.length === 3 && !stE.pending);
  const playNoEnergy = L.playCard(stE, "player", 0);
  check("không đủ ⚡: lá 2 ⚡ bị chặn (why=energy), lá vẫn ở tay",
    playNoEnergy && playNoEnergy.ok === false && playNoEnergy.why === "energy" && stE.pHand.length === 2);
  /* Một lượt đánh được nhiều lá. */
  const stM = L.createMatch(pE, mE);
  stM.pHand = [mk("cat", "con mèo", "water", "attack", 3, 1), mk("dog", "con chó", "elec", "attack", 3, 1), mk("pig", "con lợn", "fire", "attack", 3, 1)];
  stM.mHand = [mk("ant", "con kiến", "fire", "attack", 3, 1)];
  stM.mDeck = []; stM.mDiscard = [];
  const hpM0 = stM.mHp, logM0 = stM.log.length;
  L.playCard(stM, "player", 0); "cat".split("").forEach(function (ch) { L.typeLetter(stM, ch); });
  const after1 = stM.mHp;
  L.playCard(stM, "player", 0); "dog".split("").forEach(function (ch) { L.typeLetter(stM, ch); });
  check("một lượt đánh 2 lá 1 ⚡: máy mất máu 2 lần, vẫn lượt bạn, máy chưa đánh lại",
    stM.mHp < after1 && after1 < hpM0 && stM.turn === "player" && stM.pEnergy === 1
    && stM.log.slice(logM0).every(function (l) { return l.indexOf("Máy đánh") < 0 && l.indexOf("Máy dùng") < 0; }),
    "mHp=" + stM.mHp + " pEnergy=" + stM.pEnergy);
  /* Đổi lá khi đang gõ: trả lá về tay, không mất ⚡. */
  const stC = L.createMatch(pE, mE);
  stC.pHand = [mk("cat", "con mèo", "water", "attack", 3, 1), mk("dog", "con chó", "elec", "attack", 3, 1)];
  L.playCard(stC, "player", 0);
  const cancelOk = L.cancelPending(stC);
  check("Đổi lá khi đang gõ: lá về tay, không mất ⚡, hết chờ gõ",
    cancelOk === true && !stC.pending && stC.pHand.length === 2 && stC.pEnergy === 3);
}

/* ---- (D2) Đấu Bài logic thuần: trạng thái kéo dài qua lượt ---- */
{
  const L = w.G71DauBai.logic;
  function mk(wd, vi, el, kind, power, cost) {
    return { w: wd, vi: vi, type: wd, el: el, power: power, kind: kind, cost: cost };
  }
  function quietMatch() {
    const p = [], m = [];
    for (let i = 0; i < 12; i++) { p.push(mk("p" + i + "x", "từ", "fire", "attack", 3, 1)); m.push(mk("q" + i + "x", "từ", "water", "attack", 3, 1)); }
    const st = L.createMatch(p, m);
    st.mHand = []; st.mDeck = []; st.mDiscard = []; st.mIntent = [];
    st.pHand = [mk("cat", "con mèo", "water", "attack", 3, 1)];
    return st;
  }
  /* Đốt: sức 9 -> 3 máu/lượt, 2 lượt. */
  const stB = quietMatch();
  L.forceCast(stB, "player", mk("fireball", "quả cầu lửa", "fire", "burn", 9, 3), "burn");
  check("Đốt: máy dính trạng thái Đốt 3 máu/lượt × 2 lượt",
    stB.mStatus.length === 1 && stB.mStatus[0].kind === "burn" && stB.mStatus[0].amount === 3 && stB.mStatus[0].turns === 2);
  L.endPlayerTurn(stB);
  check("Đốt trừ máu qua lượt 1: máy 30→27, còn 1 lượt",
    stB.mHp === 27 && stB.mStatus.length === 1 && stB.mStatus[0].turns === 1, "mHp=" + stB.mHp);
  L.endPlayerTurn(stB);
  check("Đốt trừ máu qua lượt 2 rồi hết đúng số lượt: máy 27→24, trạng thái hết",
    stB.mHp === 24 && !stB.mStatus.some(function (s) { return s.kind === "burn"; }), "mHp=" + stB.mHp);
  /* Độc: sức 8 -> 2 máu/lượt, 3 lượt. */
  const stP = quietMatch();
  L.forceCast(stP, "player", mk("venomxx", "nọc độc", "water", "poison", 8, 3), "poison");
  check("Độc: máy dính trạng thái Độc 2 máu/lượt × 3 lượt",
    stP.mStatus.length === 1 && stP.mStatus[0].kind === "poison" && stP.mStatus[0].amount === 2 && stP.mStatus[0].turns === 3);
  L.endPlayerTurn(stP); L.endPlayerTurn(stP); L.endPlayerTurn(stP);
  check("Độc trừ máu đủ 3 lượt rồi hết: máy 30→24, không còn Độc",
    stP.mHp === 24 && !stP.mStatus.some(function (s) { return s.kind === "poison"; }), "mHp=" + stP.mHp);
  /* Làm yếu: đòn máy còn một nửa. Lá làm yếu hệ Lửa (thế người chơi
     thành Lửa; đòn Lửa của máy gặp thế Lửa = đủ 8, làm yếu halving -> 4). */
  const stW = quietMatch();
  L.forceCast(stW, "player", mk("weakxxx", "làm yếu", "fire", "weaken", 7, 3), "weaken");
  L.forceCast(stW, "machine", mk("elephant", "con voi", "fire", "attack", 8, 2), "attack");
  check("Làm yếu: đòn 8 sức của máy chỉ gây 4 máu",
    stW.pHp === 26, "pHp=" + stW.pHp);
  /* Tăng sức: đòn bạn +2. */
  const stU = quietMatch();
  L.forceCast(stU, "player", mk("powerup", "tăng sức", "fire", "buff", 5, 1), "buff");
  L.forceCast(stU, "player", mk("swordx", "kiếm", "fire", "attack", 5, 1), "attack");
  check("Tăng sức: đòn 5 sức của bạn gây 7 máu",
    stU.mHp === 23, "mHp=" + stU.mHp);
  /* Đỡ chặn hoàn toàn + Hồi kẹp tối đa (luật cũ giữ nguyên). */
  const stD = quietMatch();
  stD.pHp = 20;
  L.forceCast(stD, "player", mk("shieldx", "khiên", "fire", "defend", 5, 2), "defend");
  const blocked = L.forceCast(stD, "machine", mk("tigerxx", "con hổ", "water", "attack", 8, 2), "attack");
  check("Đỡ chặn hoàn toàn đòn mạnh khắc hệ: không mất máu, khiên vỡ",
    blocked.blocked === true && stD.pHp === 20 && stD.pShield === false);
  const stH = quietMatch();
  stH.pHp = 28;
  L.forceCast(stH, "player", mk("healxxx", "hồi máu", "water", "heal", 6, 2), "heal");
  check("Hồi kẹp ở máu tối đa 30", stH.pHp === 30);
  /* Hết bộ bài: xáo lại chồng đã đánh. */
  const stR = quietMatch();
  stR.pDeck = []; stR.pDiscard = [mk("apple", "quả táo", "fire", "attack", 5, 1)];
  const drawn = L.draw(stR, "player");
  check("hết bộ bài: xáo lại chồng đã đánh để bốc tiếp", drawn && drawn.w === "apple");
}

/* ---- (D3) Đấu Bài logic thuần: ý định máy + AI chiến thuật ---- */
{
  const L = w.G71DauBai.logic;
  function mk(wd, vi, el, kind, power, cost) {
    return { w: wd, vi: vi, type: wd, el: el, power: power, kind: kind, cost: cost };
  }
  function mkMatch(pHand, mHand, opts) {
    const p = [], m = [];
    for (let i = 0; i < 12; i++) { p.push(mk("p" + i + "x", "từ", "fire", "attack", 3, 1)); m.push(mk("q" + i + "x", "từ", "water", "attack", 3, 1)); }
    const st = L.createMatch(p, m);
    st.pHand = pHand; st.mHand = mHand;
    if (opts) Object.keys(opts).forEach(function (k) { st[k] = opts[k]; });
    st.mIntent = L.planMachine(st);
    return st;
  }
  /* Ý định: tổng giá <= 3 ⚡, lá nào cũng có trong tay máy. */
  const stI = mkMatch([mk("cat", "con mèo", "water", "attack", 3, 1)],
    [mk("tiger", "con hổ", "fire", "attack", 5, 1), mk("lion", "con sư tử", "water", "attack", 4, 1), mk("wolf", "con sói", "elec", "defend", 4, 2)]);
  const intentCost = stI.mIntent.reduce(function (s, p) { return s + p.cost; }, 0);
  check("ý định máy: tổng giá <= 3 ⚡, mọi lá đều trong tay máy",
    intentCost <= 3 && stI.mIntent.every(function (p) { return stI.mHand.some(function (c) { return c.w === p.w; }); }),
    "cost=" + intentCost + " plan=" + JSON.stringify(stI.mIntent.map(function (p) { return [p.w, p.kind, p.cost]; })));
  /* Ý định khớp hành động thật sau khi kết thúc lượt. */
  const plannedWords = stI.mIntent.map(function (p) { return p.w; });
  stI.mDeck = []; stI.mDiscard = [];
  L.endPlayerTurn(stI);
  check("ý định khớp hành động thật: máy đánh đúng các lá đã hiện",
    plannedWords.every(function (wd) { return stI.log.some(function (l) { return l.indexOf("Máy") >= 0 && l.indexOf(wd) >= 0; }); }),
    "planned=" + plannedWords.join(",") + " log=" + stI.log.slice(-6).join(" | "));
  check("sau lượt máy: ý định mới được tính, tổng giá <= 3 ⚡",
    Array.isArray(stI.mIntent) && stI.mIntent.reduce(function (s, p) { return s + p.cost; }, 0) <= 3 && stI.turn === "player");
  /* AI không đánh lá vượt năng lượng còn lại. */
  const stE2 = mkMatch([mk("cat", "con mèo", "water", "attack", 3, 1)],
    [mk("abcdefghij", "từ dài", "fire", "burn", 10, 3), mk("klmnopqrst", "từ dài", "water", "poison", 10, 3), mk("uvwxyzabcd", "từ dài", "elec", "weaken", 10, 3)]);
  const planCost = stE2.mIntent.reduce(function (s, p) { return s + p.cost; }, 0);
  check("AI không đánh lá vượt năng lượng: 3 lá 3 ⚡ thì kế hoạch tối đa 1 lá",
    stE2.mIntent.length <= 1 && planCost <= 3, "plan=" + stE2.mIntent.length + " cost=" + planCost);
  /* AI yếu máu thì hồi trước. */
  const stH2 = mkMatch([mk("cat", "con mèo", "water", "attack", 3, 1)],
    [mk("healxxx", "hồi máu", "water", "heal", 6, 2), mk("tiger", "con hổ", "fire", "attack", 9, 2)],
    { mHp: 8 });
  check("AI yếu máu (8/30): kế hoạch mở đầu bằng Hồi",
    stH2.mIntent.length > 0 && stH2.mIntent[0].kind === "heal", "plan=" + JSON.stringify(stH2.mIntent.map(function (p) { return p.kind; })));
  /* AI có lá khắc hệ thì đánh lá đó. */
  const stK = mkMatch([mk("cat", "con mèo", "water", "attack", 3, 1)],
    [mk("aquaxx", "nước", "water", "attack", 5, 1), mk("flame", "lửa", "fire", "attack", 9, 2)],
    { pStance: "fire" });
  check("AI có lá khắc hệ của bạn (Nước ×2 = 10 > Lửa 9): đánh lá Nước trước",
    stK.mIntent.length > 0 && stK.mIntent[0].kind === "attack" && stK.mIntent[0].el === "water",
    "plan=" + JSON.stringify(stK.mIntent.map(function (p) { return [p.w, p.el]; })));
  /* AI bị khắc hệ toàn bộ thì đỡ, không đánh bừa. */
  const stD2 = mkMatch([mk("cat", "con mèo", "water", "attack", 3, 1)],
    [mk("flame", "lửa", "fire", "attack", 9, 2), mk("ember", "than hồng", "fire", "attack", 4, 1), mk("guardx", "đỡ", "water", "defend", 5, 2)],
    { pStance: "water" });
  check("AI bị khắc hệ toàn bộ (Lửa gặp Nước): đỡ, không đánh lá bị khắc",
    stD2.mIntent.some(function (p) { return p.kind === "defend"; })
    && !stD2.mIntent.some(function (p) { return p.kind === "attack"; }),
    "plan=" + JSON.stringify(stD2.mIntent.map(function (p) { return [p.w, p.kind]; })));
  /* Thắng/thua đầu-cuối ở tầng logic. */
  const stW2 = mkMatch([mk("elephant", "con voi", "fire", "attack", 8, 2)],
    [mk("ant", "con kiến", "fire", "attack", 3, 1)], { mHp: 1 });
  L.forceCast(stW2, "player", mk("elephant", "con voi", "fire", "attack", 8, 2), "attack");
  check("thắng ở tầng logic: thưởng 20 vàng",
    stW2.over === "win" && stW2.goldEarned === 20 && !!stW2.finishCard);
  const stL2 = mkMatch([mk("cat", "con mèo", "water", "attack", 3, 1)],
    [mk("elephant", "con voi", "fire", "attack", 8, 2)], { pHp: 2 });
  L.forceCast(stL2, "machine", mk("elephant", "con voi", "fire", "attack", 8, 2), "attack");
  check("thua ở tầng logic: máy đánh trúng, trận kết thúc",
    stL2.over === "lose" && stL2.pHp <= 0);
}

/* ---- (C) Rồng Lửa: bản đồ thật (DOM) ---- */
(async function () {
  w.eval("state.track='en'; state.trackChosen = true; state.xp = 0;");
  w.eval("state.rongLua = { gold: 30, dict: {}, unlocked: 1, cleared: {}, shield: 0 };");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="ronglua"]').click();
  await sleep(30);
  const RL = w.G71RongLua;
  const d = RL.debug();
  const mapEl = q(w, "#rlMap");
  check("bản đồ: có đường SVG uốn lượn + 10 nút ải trên đường",
    d.mode === "map" && !!mapEl && !!q(w, "#rlMapSvg") && qa(w, "#rlMap .rlNode").length === 10);
  const names = qa(w, "#rlMap .rlStageName").map(function (el) { return el.textContent.trim(); });
  const expNames = RL.regions[0].stages.slice();
  check("bản đồ: 10 tên ải đúng, không ngắt giữa chừng (white-space:nowrap)",
    names.length === 10 && names.every(function (n, i) { return n === expNames[i]; })
    && qa(w, "#rlMap .rlStageName").every(function (el) { return el.style.whiteSpace === "nowrap"; }),
    names.join(" | "));
  const subs = qa(w, "#rlMap .rlStageSub").map(function (el) { return el.textContent.trim(); });
  check("bản đồ: 10 phụ đề ải RIÊNG từng đôi một (không còn dòng trùng '3 trận · chủ đề')",
    subs.length === 10 && new Set(subs).size === 10, subs.slice(0, 3).join(" | "));
  check("bản đồ: phụ đề ải 1 dùng số thật (4–6 quái/trận, 3 máu)",
    subs[0].indexOf("4–6 quái") >= 0 && subs[0].indexOf("3 máu") >= 0, subs[0]);
  check("bản đồ: phụ đề ải 10 dùng số thật (Trùm Bóng Tối · 30 máu · đổi hệ)",
    subs[9].indexOf("Trùm Bóng Tối") >= 0 && subs[9].indexOf("30 máu") >= 0
    && subs[9].indexOf("Trùm Trùm") < 0 && subs[9].indexOf("đổi hệ") >= 0, subs[9]);
  check("bản đồ: còn dòng thời tiết vùng + Bạn đồng hành (đủ 4 bạn) + nút Từ Điển Rồng",
    (mapEl.textContent || "").indexOf("Mưa phùn") >= 0
    && (mapEl.textContent || "").indexOf("Bạn đồng hành") >= 0
    && (mapEl.textContent || "").indexOf("Sẻ Lửa") >= 0
    && (mapEl.textContent || "").indexOf("Rùa Nước") >= 0
    && !!q(w, "#rlDictBtn"));
  /* Nút Vô Tận chỉ hiện khi đã thắng trùm Núi Lửa (RL.endless) — không
     yêu cầu ở bản đồ mới mở. */
  const tab5 = q(w, '[data-rl-region-tab="5"]');
  check("vùng khóa: tab KHÔNG disabled, chữ chàm đậm đọc được (không xám mờ)",
    tab5 && tab5.disabled === false
    && (tab5.getAttribute("style") || "").indexOf("#1E1B4B") >= 0);
  tab5.click();
  await sleep(30);
  const mapEl5 = q(w, "#rlMap");
  check("bấm tab vùng khóa: xem trước bản đồ kèm banner 'chưa mở', KHÔNG có nút Chơi ải",
    (mapEl5.textContent || "").indexOf("chưa mở") >= 0
    && (mapEl5.textContent || "").indexOf("1000 XP") >= 0
    && qa(w, "#rlMap [data-rl-level]").length === 0);
  q(w, '[data-rl-region-tab="1"]').click();
  await sleep(30);
  check("về vùng 1: chỉ ải 1 có nút Chơi, ải 2 chưa có nút",
    !!q(w, '[data-rl-level="1"]') && !q(w, '[data-rl-level="2"]')
    && qa(w, "#rlMap [data-rl-level]").length === 1);
  q(w, "#g71Exit").click();
  await sleep(20);

  /* ---- (D4) Đấu Bài: xây bộ bài + DOM trận ---- */
  w.eval("state.dauBai = undefined; state.xp = 100;");
  const xp0 = w.eval("state.xp");
  const gold0 = w.eval("(function(){ var g = 0; try { g = (state && state.gold) || 0; } catch(e){} return g; })()");
  w.eval("go('games')");
  await sleep(30);
  q(w, '[data-g71game="daubai"]').click();
  await sleep(30);
  const DB = w.G71DauBai;
  let dbg = DB.debug();
  check("Đấu Bài: mở màn chọn bài — đủ 12 lá trong bộ sưu tập, nút Vào trận bật",
    dbg.mode === "deck" && !!q(w, "#dbDeck") && qa(w, "#dbDeck [data-db-deck-card]").length === 12
    && dbg.deckSel.length === 12 && !q(w, "#dbStart").disabled);
  /* Xây bộ bài: chọn đúng 12 lá đã có trong bộ sưu tập rồi vào trận. */
  const cards12 = Object.keys(dbg.db.cards);
  check("bộ sưu tập mặc định đủ 12 lá để xây bộ bài", cards12.length >= 12, "cards=" + cards12.length);
  w.eval("state.dauBai.deck = " + JSON.stringify(cards12.slice(0, 12)) + ";");
  w.eval("G71DauBai.start();");
  await sleep(30);
  dbg = DB.debug();
  check("xây bộ bài: bộ đã chọn được ghi nhớ đủ 12 lá",
    dbg.mode === "deck" && dbg.deckSel.length === 12
    && dbg.deckSel.every(function (k) { return dbg.db.cards[k]; }));
  q(w, "#dbStart").click();
  await sleep(30);
  dbg = DB.debug();
  const m0 = dbg.match;
  const allWords = m0.pHand.concat(m0.pDeck, m0.pDiscard).map(function (c) { return c.w; });
  check("vào trận với bộ đã chọn: tay + bộ bài chỉ chứa các từ đã chọn",
    dbg.mode === "battle" && allWords.length === 12
    && allWords.every(function (wd) { return cards12.slice(0, 12).indexOf(wd) >= 0; }),
    "words=" + allWords.join(","));
  check("giao diện trận: lá có viền hệ, khu máy có lá vừa đánh + ý định, không nút Đánh/Đỡ/Hồi cũ",
    !!q(w, "#dbArena") && qa(w, "#dbArena [data-db-card]").length === 3
    && !!q(w, "[data-db-intent]") && !!q(w, "[data-db-mlast]") && !!q(w, "[data-db-endturn]")
    && qa(w, "[data-db-action]").length === 0);
  check("bàn phím KHÔNG hiện khi chưa gõ từ",
    qa(w, "[data-db-key]").length === 0);
  check("thanh máu có số + năng lượng 3/3 đầu lượt",
    (q(w, "#dbArena").textContent || "").indexOf("30/30") >= 0
    && (q(w, "#dbArena").textContent || "").indexOf("còn 3 ⚡") >= 0);
  check("ý định máy hiện trước lượt máy (chữ 'Máy định' + từ trong tay máy)",
    (function () {
      const t = (q(w, "[data-db-intent]") || {}).textContent || "";
      return t.indexOf("Máy định") >= 0 && m0.mIntent.some(function (p) { return t.indexOf(p.w) >= 0 || t.indexOf(w.G71.displayWord(p.card)) >= 0; });
    })(), (q(w, "[data-db-intent]") || {}).textContent);
  /* Thắng một trận trên DOM: đặt máy còn 1 máu, tay có lá tấn công, gõ đúng. */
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
  check("bàn phím chỉ hiện khi đang gõ (26 phím A–Z)",
    qa(w, "[data-db-key]").length === 26);
  q(w, '[data-db-key="Z"]').click();
  await sleep(20);
  check("gõ sai 1 chữ: báo 'gõ sai rồi', tiến trình vẫn 0",
    (q(w, "#dbArena").textContent || "").indexOf("gõ sai rồi") >= 0);
  "ELEPHANT".split("").forEach(function (ch) { q(w, '[data-db-key="' + ch + '"]').click(); });
  await sleep(40);
  dbg = DB.debug();
  const cardsAfterWin = Object.keys(dbg.db.cards).length;
  check("thắng trên DOM: màn thắng +10 XP +20 vàng +1 lá mới, wins=1",
    dbg.mode === "over" && dbg.match.over === "win" && w.eval("state.xp") === xp0 + 10
    && dbg.db.wins === 1 && cardsAfterWin === cards12.length + 1,
    "xp=" + w.eval("state.xp") + " wins=" + dbg.db.wins + " cards=" + cardsAfterWin);
  /* Thua một trận trên DOM: chơi lại -> tay 3 lá -> hủy gõ -> gõ 1 lá -> kết thúc lượt. */
  q(w, "#g71Replay").click();
  await sleep(30);
  q(w, "#dbStart").click();
  await sleep(30);
  dbg = DB.debug();
  const m2 = dbg.match;
  m2.pHp = 1;
  m2.pHand = [{ w: "cat", vi: "con mèo", type: "cat", el: "water", power: 3, kind: "attack", cost: 1 },
    { w: "dog", vi: "con chó", type: "dog", el: "elec", power: 3, kind: "attack", cost: 1 },
    { w: "pig", vi: "con lợn", type: "pig", el: "fire", power: 3, kind: "attack", cost: 1 }];
  const killer = { w: "elephant", vi: "con voi", type: "elephant", el: "fire", power: 8, kind: "attack", cost: 2 };
  m2.mHand = [killer];
  m2.mIntent = [{ card: killer, kind: "attack", w: "elephant", el: "fire", power: 8, cost: 2 }];
  m2.mDeck = []; m2.mDiscard = [];
  DB.render();
  await sleep(20);
  check("ý định máy trên DOM khớp lá máy sẽ đánh ('elephant')",
    ((q(w, "[data-db-intent]") || {}).textContent || "").indexOf("elephant") >= 0);
  q(w, '[data-db-card="0"]').click();
  await sleep(20);
  q(w, '[data-db-card="0"]').click();
  await sleep(20);
  q(w, "[data-db-cancel]").click();
  await sleep(20);
  dbg = DB.debug();
  check("hủy gõ trên DOM: lá về cuối tay ([dog, pig, cat]), ⚡ vẫn 3, bàn phím ẩn",
    dbg.match.pHand.length === 3 && dbg.match.pHand.map(function (c) { return c.w; }).join(",") === "dog,pig,cat"
    && dbg.match.pEnergy === 3 && !dbg.match.pending
    && qa(w, "[data-db-key]").length === 0);
  /* Lá vừa hủy nằm cuối tay (cancelPending push) nên bấm lá 2 để gõ lại. */
  q(w, '[data-db-card="2"]').click();
  await sleep(20);
  q(w, '[data-db-card="2"]').click();
  await sleep(20);
  "CAT".split("").forEach(function (ch) { q(w, '[data-db-key="' + ch + '"]').click(); });
  await sleep(30);
  dbg = DB.debug();
  check("gõ xong lá 1 ⚡ trên DOM: năng lượng còn 2 ⚡, máy mất máu",
    dbg.match.pEnergy === 2 && dbg.match.mHp < 30 && dbg.match.turn === "player",
    "pEnergy=" + dbg.match.pEnergy + " mHp=" + dbg.match.mHp);
  q(w, "[data-db-endturn]").click();
  await sleep(40);
  dbg = DB.debug();
  check("thua trên DOM: máy đánh đúng lá đã hiện ý định, màn thua, không cộng XP, bộ sưu tập giữ nguyên, losses=1",
    dbg.mode === "over" && dbg.match.over === "lose" && w.eval("state.xp") === xp0 + 10
    && dbg.db.losses === 1 && Object.keys(dbg.db.cards).length === cardsAfterWin,
    "xp=" + w.eval("state.xp") + " losses=" + dbg.db.losses);
  q(w, "#g71Exit").click();
  await sleep(20);

  /* ---- (E) Bắn Bong Bóng: chữ vẽ trên canvas là dạng có dấu, không chữ cái đơn ----
     Nhãn bong bóng có thể là cụm từ nhiều chữ (vd "submit a report" —
     collocation lưu dạng w trong kho) nên drawFitText ngắt thành nhiều
     dòng; khẳng định ở mức NHÃN ĐẦY ĐỦ (nội dung game), còn dòng ngắt chỉ
     cần là mảnh của nhãn đó (bỏ dấu "…" cắt dòng ở cuối). */
  const drawnTexts = [];
  const fullLabels = [];
  const origDrawFitText = w.G71.drawFitText;
  w.G71.drawFitText = function (ctx, text) {
    fullLabels.push(String(text));
    return origDrawFitText.apply(this, arguments);
  };
  const fakeCtx = {
    canvas: null, fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "", textBaseline: "", globalAlpha: 1, lineCap: "", lineJoin: "",
    save() {}, restore() {}, clearRect() {}, fillRect() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, arc() {}, ellipse() {}, fill() {}, stroke() {}, translate() {}, scale() {}, rotate() {}, setLineDash() {}, drawImage() {},
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(t) { return { width: String(t).length * 9 }; },
    fillText(t) { drawnTexts.push(String(t)); },
    strokeText() {}
  };
  w.HTMLCanvasElement.prototype.getContext = function () { return fakeCtx; };
  w.eval("state.track='en'; state.trackChosen = true;");
  w.G71BanBongBong.start();
  await sleep(600);
  const dispSet = new Set();
  w.G71.pool().forEach(function (p) { dispSet.add(p.w); dispSet.add(w.G71.displayWord(p)); });
  const distinctLabels = [...new Set(fullLabels)];
  const badLabels = distinctLabels.filter(function (t) { return /^[A-Za-z]$/.test(t); });
  const unknownLabels = distinctLabels.filter(function (t) { return !dispSet.has(t); });
  check("Bắn Bong Bóng vẽ >= 4 nhãn bong bóng đầy đủ trên canvas (ctx giả)",
    distinctLabels.length >= 4, "labels=" + distinctLabels.join(", "));
  check("Bắn Bong Bóng: không nhãn nào là chữ cái đơn Latin",
    badLabels.length === 0, "bad=" + badLabels.join(","));
  check("Bắn Bong Bóng: mọi nhãn đều là từ thật hoặc dạng hiển thị có dấu trong kho",
    unknownLabels.length === 0, "unknown=" + unknownLabels.join(","));
  const distinctDrawn = [...new Set(drawnTexts)];
  const badLines = distinctDrawn.filter(function (t) {
    if (dispSet.has(t)) return false;
    const bare = t.replace(/…$/, "");
    if (!bare) return false;
    return !distinctLabels.some(function (lb) { return lb.indexOf(bare) >= 0; });
  });
  check("Bắn Bong Bóng: mọi dòng ngắt đều là mảnh của nhãn thật (không chữ lạ)",
    badLines.length === 0, "bad=" + badLines.join(",") + " drawn=" + distinctDrawn.join(", "));
  const exitBtn = q(w, "#g71Exit");
  if (exitBtn) exitBtn.click();
  await sleep(20);

  console.log("TONG GAMES POLISH v105: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})().catch(function (e) {
  console.log("FAIL probe crash :: " + (e && e.stack || e));
  process.exit(1);
});
