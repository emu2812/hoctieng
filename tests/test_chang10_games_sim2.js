/* Chang 10 — mo phong game (ban 2, mo hinh nguoi that):
   - Rong Lua: CHI go tu cua quai DA VAO MAN (y>=0) — nguoi that khong
     thay duoc tu cua quai ngoai man (ban phim chi hien A-Z, khong hien tu).
   - Luyen Go: tau co ne thien thach (chay xa hon da gan nhat).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_chang10_games_sim2.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild/";
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(fs.readFileSync(BASE + "g71_common.js", "utf8"));
  w.eval(fs.readFileSync(BASE + "g71_rong_lua.js", "utf8"));
  w.eval(fs.readFileSync(BASE + "g71_luyen_go.js", "utf8"));
} catch (e) { console.log("eval FAIL:", e.message); process.exit(1); }
const RL = w.G71RongLua.logic;
const LG = w.G71LuyenGo.logic;

function simRL(level, cps, dodge) {
  const words = [{ w: "cat", vi: "con mèo" }, { w: "dog", vi: "con chó" }, { w: "sun", vi: "mặt trời" }, { w: "red", vi: "màu đỏ" }];
  const st = RL.createBattle(words, { level: level, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
  st.canvasW = 360; st.canvasH = 500;
  let now = 0, nextType = 0.3;
  const visibleAt = [null, null, null, null];
  const snap = {};
  let heartsLost = 0, lastHearts = 5;
  const dt = 1 / 60;
  for (let t = 0; t < 120 && !st.over; t += dt) {
    now = t * 1000;
    RL.tick(st, dt, now);
    st.words.forEach(function (wd, i) {
      if (visibleAt[i] === null && wd.y >= 0) visibleAt[i] = t;
    });
    [1, 3, 5, 10, 15].forEach(function (s) {
      if (snap[s] === undefined && t >= s) {
        const vis = st.words.filter(function (wd) { return wd.status === "advancing" && wd.y >= 0; }).length;
        snap[s] = { con: st.total - st.resolved, vis: vis };
      }
    });
    if (st.hearts < lastHearts) { heartsLost += lastHearts - st.hearts; lastHearts = st.hearts; }
    if (dodge) {
      let near = null;
      st.words.forEach(function (wd) { if (wd.status === "advancing" && wd.y > 0.3 && (!near || wd.y > near.y)) near = wd; });
      if (near) RL.moveDragon(st, ((st.dragon.x < near.x) ? -1 : 1) * 3.5 * dt, 0);
    }
    if (t >= nextType && !st.over) {
      nextType += 1 / cps;
      // chi go quai DA VAO MAN (y>=0), thap nhat
      let low = null;
      st.words.forEach(function (wd) { if (wd.status === "advancing" && wd.y >= 0 && (!low || wd.y > low.y)) low = wd; });
      if (low) {
        const tgt = (low.type || low.w);
        const ch = tgt.charAt(low.progress);
        if (ch) RL.typeLetter(st, ch, now, "fire", 1, []);
      }
    }
  }
  return { over: st.over, hearts: st.hearts, heartsLost: heartsLost, resolved: st.resolved, total: st.total, visibleAt: visibleAt, snap: snap };
}
function runRL(level, cps, dodge, trials) {
  let wins = 0, loses = 0, totLost = 0, totVis = [0, 0, 0, 0], visN = [0, 0, 0, 0];
  let firstSnap = null;
  for (let i = 0; i < trials; i++) {
    const r = simRL(level, cps, dodge);
    if (i === 0) firstSnap = r.snap;
    if (r.over === "win") wins++;
    else if (r.over === "lose") loses++;
    totLost += r.heartsLost;
    r.visibleAt.forEach(function (v, j) { if (v !== null) { totVis[j] += v; visN[j]++; } });
  }
  return { wins: wins, loses: loses, undecided: trials - wins - loses, avgLost: (totLost / trials).toFixed(1),
    avgEnter: totVis.map(function (s, j) { return visN[j] ? +(s / visN[j]).toFixed(1) : null; }),
    snap0: firstSnap };
}
console.log("--- RL ai 1 (gentle), go 2.5cps, rong dung yen, 20 tran ---");
console.log(JSON.stringify(runRL(1, 2.5, false, 20)));
console.log("--- RL ai 1 (gentle), go 2.5cps, rong co ne, 20 tran ---");
console.log(JSON.stringify(runRL(1, 2.5, true, 20)));
console.log("--- RL ai 2, go 2.5cps, rong dung yen, 20 tran ---");
console.log(JSON.stringify(runRL(2, 2.5, false, 20)));
console.log("--- RL ai 2, go 1.5cps (nguoi moi cham), rong dung yen, 20 tran ---");
console.log(JSON.stringify(runRL(2, 1.5, false, 20)));

function simLG(cps, dodge) {
  const words = ["cat", "dog", "sun", "red", "book", "fish", "bird", "cake", "milk", "ball", "tree", "rain", "wind", "star", "moon", "fire", "king", "ship", "door", "hand"]
    .map(function (w) { return { w: w, vi: "nghĩa", type: w }; });
  const st = LG.createState(words, "en");
  let now = 0, nextType = 0.3;
  const dt = 1 / 60;
  for (let t = 0; t < 180 && !st.over; t += dt) {
    now = t * 1000;
    LG.tick(st, dt, now);
    if (dodge) {
      // ne hon da gan nhat dang roi ve phia tau
      let near = null;
      st.rocks.forEach(function (rk) { if (rk.y > 0.3 && rk.y < 0.8 && (!near || rk.y > near.y)) near = rk; });
      if (near) LG.moveShip(st, ((st.ship.x < near.x) ? -1 : 1) * 1.2 * dt);
    }
    if (t >= nextType && !st.over) {
      nextType += 1 / cps;
      const tw = LG.targetWord(st, 0);
      if (tw) {
        const tgt = tw.type || tw.w;
        const ch = tgt.charAt(tw.progress);
        if (ch) LG.typeLetter(st, ch, now, 0);
      }
    }
  }
  return { over: st.over, hearts: st.hearts, score: st.score };
}
function runLG(cps, dodge, trials) {
  let wins = 0, loses = 0, totScore = 0, totHearts = 0;
  for (let i = 0; i < trials; i++) {
    const r = simLG(cps, dodge);
    if (r.over === "win") wins++;
    else if (r.over === "lose") loses++;
    totScore += r.score; totHearts += r.hearts;
  }
  return { wins: wins, loses: loses, undecided: trials - wins - loses, avgScore: (totScore / trials).toFixed(0), avgHeartsLeft: (totHearts / trials).toFixed(1) };
}
console.log("--- LG go 2.5cps, tau co ne, 30 tran ---");
console.log(JSON.stringify(runLG(2.5, true, 30)));
console.log("--- LG go 2.5cps, tau dung yen, 30 tran ---");
console.log(JSON.stringify(runLG(2.5, false, 30)));
console.log("--- LG go 1.5cps (nguoi moi), tau co ne, 30 tran ---");
console.log(JSON.stringify(runLG(1.5, true, 30)));
console.log("--- LG go 4cps, tau co ne, 30 tran ---");
console.log(JSON.stringify(runLG(4, true, 30)));
process.exit(0);
