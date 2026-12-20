/* Chang 10 — mo phong game de kiem chung cac quan sat:
   S1. Rong Lua: "Quai con: N" vs so quai NHIN THAY tren san theo thoi gian.
   S2. Rong Lua: mat tim trong luc go o toc do go that (2.5 ky tu/giay),
       ai 1 vung 1 (gentle) va ai 2 (khong gentle), rong dung yen vs rong ne.
   S3. Luyen Go: ty le thang khi go 2.5 va 4 ky tu/giay (20 tu, 3 tim).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_chang10_games_sim.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace/ielts-rebuild/";
const dom = new JSDOM("<!doctype html><html><body><canvas id='c'></canvas></body></html>", { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let ok = true;
try {
  w.eval(fs.readFileSync(BASE + "g71_common.js", "utf8"));
  w.eval(fs.readFileSync(BASE + "g71_rong_lua.js", "utf8"));
  w.eval(fs.readFileSync(BASE + "g71_luyen_go.js", "utf8"));
} catch (e) { console.log("eval FAIL:", e.message); ok = false; }
if (!ok) process.exit(1);
const RL = w.G71RongLua.logic;
const LG = w.G71LuyenGo.logic;
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
  return cond;
}
function sleep() {}

/* ---------- S1+S2: Rong Lua ---------- */
function simRongLua(level, cps, dodge) {
  // cps = ky tu/giay nguoi choi go; dodge = rong co ne khong
  const words = [{ w: "cat", vi: "con mèo" }, { w: "dog", vi: "con chó" }, { w: "sun", vi: "mặt trời" }, { w: "red", vi: "màu đỏ" }];
  const st = RL.createBattle(words, { level: level, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
  st.canvasW = 360; st.canvasH = 500;
  let now = 0, nextType = 0.3; // bat dau go sau 0.3s
  const visibleAt = [null, null, null, null];
  const snap = {};
  let heartsLost = 0, lastHearts = 5;
  const dt = 1 / 60;
  for (let t = 0; t < 90 && !st.over; t += dt) {
    now = t * 1000;
    RL.tick(st, dt, now);
    st.words.forEach(function (wd, i) {
      if (visibleAt[i] === null && wd.y >= 0) visibleAt[i] = t;
    });
    [1, 3, 5, 10].forEach(function (s) {
      if (snap[s] === undefined && t >= s) {
        const vis = st.words.filter(function (wd) { return wd.status === "advancing" && wd.y >= 0; }).length;
        snap[s] = { con: st.total - st.resolved, vis: vis };
      }
    });
    if (st.hearts < lastHearts) { heartsLost += lastHearts - st.hearts; lastHearts = st.hearts; }
    // ne: rong chay xa quai gan nhat theo x
    if (dodge) {
      let near = null;
      st.words.forEach(function (wd) { if (wd.status === "advancing" && wd.y > 0.3 && (!near || wd.y > near.y)) near = wd; });
      if (near) {
        const dir = (st.dragon.x < near.x) ? -1 : 1;
        RL.moveDragon(st, dir * 0.35 * dt * 10, 0);
      }
    }
    // go: moi 1/cps giay go 1 ky tu cua quai thap nhat dang tien
    if (t >= nextType && !st.over) {
      nextType += 1 / cps;
      let low = null;
      st.words.forEach(function (wd) { if (wd.status === "advancing" && (!low || wd.y > low.y)) low = wd; });
      if (low) {
        const tgt = (low.type || low.w);
        const ch = tgt.charAt(low.progress);
        if (ch) RL.typeLetter(st, ch, now, "fire", 1, []);
      }
    }
  }
  return { over: st.over, hearts: st.hearts, heartsLost: heartsLost, resolved: st.resolved, total: st.total, visibleAt: visibleAt, snap: snap };
}

/* S1 (v117): tung con mot — do theo 2 giai doan: (1) khong go, do thoi
   diem quai 1 vao man; (2) ha tung quai roi do quai ke tiep vao man sau
   bao lau. (Go ngay tu dau giet quai truoc khi no kip vao man — y mai
   am, khong do duoc entry; do KHONG go thi quai 2-4 mai waiting.) */
function measureEntry(level) {
  const words = [{ w: "cat", vi: "con mèo" }, { w: "dog", vi: "con chó" }, { w: "sun", vi: "mặt trời" }, { w: "red", vi: "màu đỏ" }];
  const st = RL.createBattle(words, { level: level, battle: 1, region: 1, hearts: 5, shield: 0, element: "fire" });
  st.canvasW = 360; st.canvasH = 500;
  const visibleAt = [null, null, null, null];
  const dt = 1 / 60;
  let t = 0;
  for (; t < 30 && visibleAt[0] === null; t += dt) {
    RL.tick(st, dt, t * 1000);
    if (st.words[0].y >= 0) visibleAt[0] = t;
  }
  for (let i = 0; i < 3; i++) {
    for (let guard = 0; guard < 600 && st.words[i].status !== "done"; guard++, t += dt) {
      RL.tick(st, dt, t * 1000);
      const adv = st.words[i];
      const ch = (adv.type || adv.w).charAt(adv.progress);
      if (ch) RL.typeLetter(st, ch, t * 1000, "fire", 1, []);
    }
    for (let guard = 0; guard < 600 && visibleAt[i + 1] === null; guard++, t += dt) {
      RL.tick(st, dt, t * 1000);
      if (st.words[i + 1].y >= 0) visibleAt[i + 1] = t;
    }
  }
  return visibleAt;
}
console.log("--- S1: Quai con vs quai nhin thay (ai 1, 4 quai) ---");
const s1entry = measureEntry(1);
console.log("thoi diem tung quai vao man (giay):", JSON.stringify(s1entry.map(function (v) { return v === null ? null : +v.toFixed(1); })));
check("S1 (v117): tung con mot — quai 1 vao man truoc 3s; quai sau vao trong 6s sau quai truoc (ha quai moi cho vao)", s1entry[0] !== null && s1entry[0] <= 3 && s1entry.every(function (v, i) { return v !== null && (i === 0 || v - s1entry[i - 1] < 6); }), JSON.stringify(s1entry));

console.log("--- S2: mat tim trong luc go ---");
function runRL(level, cps, dodge, trials) {
  let wins = 0, loses = 0, totLost = 0;
  for (let i = 0; i < trials; i++) {
    const r = simRongLua(level, cps, dodge);
    if (r.over === "win") wins++;
    else if (r.over === "lose") loses++;
    totLost += r.heartsLost;
  }
  return { wins: wins, loses: loses, undecided: trials - wins - loses, avgLost: (totLost / trials).toFixed(1) };
}
console.log("ai 1 gentle, go 2.5 cps, rong dung yen (10 tran):", JSON.stringify(runRL(1, 2.5, false, 10)));
console.log("ai 1 gentle, go 2.5 cps, rong co ne (10 tran):", JSON.stringify(runRL(1, 2.5, true, 10)));
console.log("ai 2, go 2.5 cps, rong dung yen (10 tran):", JSON.stringify(runRL(2, 2.5, false, 10)));
console.log("ai 2, go 4 cps, rong co ne (10 tran):", JSON.stringify(runRL(2, 4, true, 10)));

/* ---------- S3: Luyen Go ---------- */
function simLuyenGo(cps, trials) {
  const words = ["cat", "dog", "sun", "red", "book", "fish", "bird", "cake", "milk", "ball", "tree", "rain", "wind", "star", "moon", "fire", "king", "ship", "door", "hand"]
    .map(function (w) { return { w: w, vi: "nghĩa", type: w }; });
  let wins = 0, loses = 0, totScore = 0, totHearts = 0;
  for (let n = 0; n < trials; n++) {
    const st = LG.createState(words, "en");
    let now = 0, nextType = 0.3;
    const dt = 1 / 60;
    for (let t = 0; t < 120 && !st.over; t += dt) {
      now = t * 1000;
      LG.tick(st, dt, now);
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
    if (st.over === "win") wins++;
    else if (st.over === "lose") loses++;
    totScore += st.score; totHearts += st.hearts;
  }
  return { wins: wins, loses: loses, undecided: trials - wins - loses, avgScore: (totScore / trials).toFixed(0), avgHeartsLeft: (totHearts / trials).toFixed(1) };
}
console.log("--- S3: Luyen Go (20 tu, 3 tim) ---");
console.log("go 2.5 cps (10 tran):", JSON.stringify(simLuyenGo(2.5, 10)));
console.log("go 4 cps (10 tran):", JSON.stringify(simLuyenGo(4, 10)));
console.log("go 6 cps (10 tran):", JSON.stringify(simLuyenGo(6, 10)));

console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
