// Probe v32 platformer (scratch): canvas that, phim, nut cam ung, sao, cong,
// khung chan, tam dung, co dich, ky luc tach track, nut On lai tu So loi sai.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_pf_v32_20261101.js
// (Dong bo hoan toan: loop rAF cua jsdom khong chen ngang giua cac lenh test.)
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let FAIL = 0;
function check(name, ok, extra) { if (ok) console.log("  OK " + name); else { FAIL++; console.log("  FAIL " + name, extra || ""); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
function openGame(w, id, track) { if (track) ev(w, 'state.track = "' + track + '"'); ev(w, "lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'game', gameId: '" + id + "' })"); }
function step(w, n) { for (let i = 0; i < (n || 1); i++) ev(w, "curLesson.pfStep()"); }
function toTrack(w, t) { const el = w.document.querySelector('[data-track-switch="' + t + '"]'); if (el) el.click(); }

// ---- The giai tri: so nut ----
console.log("== The giai tri ==");
{
  const w = loadWindow();
  ev(w, "go('practice')");
  check("EN 8 nut (7 cu + platform), khong con shooter/race/speakgame",
    qa(w, "#u7PlayCardPractice [data-gamebtn]").length === 8 && !w.document.querySelector('#u7PlayCardPractice [data-gamebtn="shooter"]') && !w.document.querySelector('#u7PlayCardPractice [data-gamebtn="race"]') && !w.document.querySelector('#u7PlayCardPractice [data-gamebtn="speakgame"]'));
  toTrack(w, "zh"); ev(w, "go('practice')");
  check("ZH 8 nut, khong con shooter/race/speakgame",
    qa(w, "#zhGameCardPractice [data-gamebtn]").length === 8 && !w.document.querySelector('#zhGameCardPractice [data-gamebtn="shooter"]'));
  toTrack(w, "tc"); ev(w, "go('practice')");
  check("TC chi 1 nut platform", qa(w, "#tcGameCardPractice [data-gamebtn]").length === 1 && !!w.document.querySelector('#tcGameCardPractice [data-gamebtn="platform"]'));
  toTrack(w, "tp"); ev(w, "go('practice')");
  check("TP chi 1 nut platform", qa(w, "#tpGameCardPractice [data-gamebtn]").length === 1 && !!w.document.querySelector('#tpGameCardPractice [data-gamebtn="platform"]'));
}

// ---- Game canvas: hien dien + dieu khien ----
console.log("== Canvas + dieu khien ==");
{
  const w = loadWindow();
  openGame(w, "platform", "tc");
  const cv = w.document.querySelector("#pfCanvas");
  check("co canvas #pfCanvas 720x360, co dap ung (width:100%)",
    !!cv && cv.getAttribute("width") === "720" && cv.getAttribute("height") === "360" && (cv.getAttribute("style") || "").indexOf("width:100%") >= 0);
  const ctls = qa(w, "[data-pfctl]").map(b => b.dataset.pfctl).sort().join(",");
  check("du 4 nut cam ung left/right/jump/pause", ctls === "jump,left,pause,right", ctls);
  const jumpBtn = w.document.querySelector('[data-pfctl="jump"]');
  check("nut nhay du lon (min-height 56px)", (jumpBtn.getAttribute("style") || "").indexOf("min-height:56px") >= 0);
  check("HUD co diem/sao/mang/cong", /Điểm: 0/.test(w.document.querySelector("#pfHud").textContent) && /Cổng: 0\/6/.test(w.document.querySelector("#pfHud").textContent));
  check("nhan vat bat dau x=80 tren mat dat", ev(w, "curLesson.pfPlayer.x") === 80 && ev(w, "curLesson.pfPlayer.y") === 300);
  // phim: phai
  ev(w, "curLesson.pfKeys.right = true");
  step(w, 10);
  check("phim phai: nhan vat di chuyen sang phai", ev(w, "curLesson.pfPlayer.x") > 80, "x=" + ev(w, "curLesson.pfPlayer.x"));
  ev(w, "curLesson.pfKeys.right = false");
  // nut cam ung: pointerdown trai
  const leftBtn = w.document.querySelector('[data-pfctl="left"]');
  leftBtn.dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  check("pointerdown nut trai: keys.left = true", ev(w, "curLesson.pfKeys.left") === true);
  leftBtn.dispatchEvent(new w.Event("pointerup", { bubbles: true }));
  check("pointerup nut trai: keys.left = false", ev(w, "curLesson.pfKeys.left") === false);
  // nhay
  ev(w, "curLesson.pfKeys.jump = true");
  step(w, 1);
  check("nhay: vy am + roi khoi mat dat", ev(w, "curLesson.pfPlayer.vy") < 0 && ev(w, "curLesson.pfPlayer.onGround") === false);
  step(w, 40);
  check("roi xuong lai mat dat (khong xuyen dat)", ev(w, "curLesson.pfPlayer.y") === 300 && ev(w, "curLesson.pfPlayer.onGround") === true);
}

// ---- Sao + cong dung/sai + khung chan ----
console.log("== Sao + cong ==");
{
  const w = loadWindow();
  openGame(w, "platform", "tc");
  // nhat sao: dich den sao dau tien
  const c0 = ev(w, "curLesson.pfLevel.coins[0]");
  ev(w, "curLesson.pfPlayer.x = " + c0.x + "; curLesson.pfPlayer.y = " + (c0.y + 22) + "; curLesson.pfPlayer.vy = 0; curLesson.pfPlayer.onGround = true;");
  step(w, 1);
  check("nhat sao: +10 diem, +1 sao, sao da lay", ev(w, "curLesson.score") === 10 && ev(w, "curLesson.pfState.stars") === 1 && ev(w, "curLesson.pfLevel.coins[0].taken") === true);
  // cong 0 dung: dap xuong be dung
  const gi0 = 0;
  const biC = ev(w, "(function(){var g=curLesson.pfLevel.gates[0];for(var i=0;i<g.blocks.length;i++)if(g.blocks[i].correct)return i;return -1;})()");
  const blk = ev(w, "curLesson.pfLevel.gates[0].blocks[" + biC + "]");
  ev(w, "curLesson.pfPlayer.x = " + (blk.x + 55) + "; curLesson.pfPlayer.y = " + (blk.top - 5) + "; curLesson.pfPlayer.vy = 5; curLesson.pfPlayer.onGround = false;");
  const scoreBefore = ev(w, "curLesson.score");
  step(w, 1);
  check("nhay len be dung: cong mo, +20 diem", ev(w, "curLesson.pfLevel.gates[0].done") === true && ev(w, "curLesson.pfState.gates") === 1 && ev(w, "curLesson.score") === scoreBefore + 20);
  // cong 1 sai: dap xuong be sai
  const biW = ev(w, "(function(){var g=curLesson.pfLevel.gates[1];for(var i=0;i<g.blocks.length;i++)if(!g.blocks[i].correct)return i;return -1;})()");
  const blkW = ev(w, "curLesson.pfLevel.gates[1].blocks[" + biW + "]");
  ev(w, "curLesson.pfPlayer.x = " + (blkW.x + 55) + "; curLesson.pfPlayer.y = " + (blkW.top - 5) + "; curLesson.pfPlayer.vy = 5; curLesson.pfPlayer.onGround = false;");
  step(w, 1);
  check("nhay len be sai: mat 1 mang, be bi khoa, ve checkpoint",
    ev(w, "curLesson.pfState.lives") === 2 && ev(w, "curLesson.pfLevel.gates[1].blocks[" + biW + "].disabled") === true && ev(w, "curLesson.pfPlayer.x") === ev(w, "curLesson.pfLevel.gates[1].x0 - 150"));
  check("cau sai vao So loi sai TC (step game:platform)",
    ev(w, "state.tcHard.length") === 1 && ev(w, "state.tcHard[0].step") === "game:platform");
  // cong chua xong chan duong: chay phai tu dau vung cong 1, khong vuot qua be 0 cua cong 1
  const b0x = ev(w, "curLesson.pfLevel.gates[1].blocks[0].x");
  ev(w, "curLesson.pfPlayer.x = " + (ev(w, "curLesson.pfLevel.gates[1].x0") + 5) + "; curLesson.pfPlayer.y = 300; curLesson.pfPlayer.vy = 0; curLesson.pfPlayer.onGround = true; curLesson.pfKeys.right = true;");
  step(w, 200);
  ev(w, "curLesson.pfKeys.right = false");
  check("cong chua xong chan duong (khong vuot qua be dau cong 1)", ev(w, "curLesson.pfPlayer.x") <= b0x - 14, "x=" + ev(w, "curLesson.pfPlayer.x") + " be0x=" + b0x);
  // tam dung
  const pxBefore = ev(w, "curLesson.pfPlayer.x");
  w.document.querySelector('[data-pfctl="pause"]').dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  step(w, 10);
  check("tam dung: nhan vat dung yen", ev(w, "curLesson.pfPlayer.x") === pxBefore && ev(w, "curLesson.pfState.paused") === true);
  w.document.querySelector('[data-pfctl="pause"]').dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  check("bam tam dung lan 2: choi tiep", ev(w, "curLesson.pfState.paused") === false);
}

// ---- Co dich + ky luc tach track + choi lai ----
console.log("== Co dich + ky luc ==");
{
  const w = loadWindow();
  openGame(w, "platform", "tc");
  ev(w, "curLesson.pfPlayer.x = " + (ev(w, "curLesson.pfLevel.flagX") - 5) + "; curLesson.pfPlayer.y = 300; curLesson.pfPlayer.vy = 0; curLesson.pfPlayer.onGround = true; curLesson.pfKeys.right = true;");
  step(w, 3);
  check("cham co: man Het van + luu ky luc track TC",
    w.document.body.textContent.includes("Hết ván!") && !!ev(w, "gameBest('platform','tc')"));
  check("ky luc TP van trong (tach track)", ev(w, "gameBest('platform','tp')") === null);
  const again = w.document.querySelector("#gmAgain");
  if (again) again.click();
  check("Choi lai: van moi (canvas lai, mang 3, diem 0)",
    !!w.document.querySelector("#pfCanvas") && ev(w, "curLesson.pfState.lives") === 3 && ev(w, "curLesson.score") === 0);
  // nut Back huy loop, khong crash
  const back = w.document.querySelector("#btnBack");
  if (back) back.click();
  check("nut Back: thoat game, curLesson null, loop dung", ev(w, "curLesson") === null && ev(w, "curLesson") === null);
}

// ---- On lai cau sai game tu tab On tap (TC) ----
console.log("== On lai tu So loi sai ==");
{
  const w = loadWindow();
  openGame(w, "platform", "tc");
  const biW = ev(w, "(function(){var g=curLesson.pfLevel.gates[0];for(var i=0;i<g.blocks.length;i++)if(!g.blocks[i].correct)return i;return -1;})()");
  const blkW = ev(w, "curLesson.pfLevel.gates[0].blocks[" + biW + "]");
  ev(w, "curLesson.pfPlayer.x = " + (blkW.x + 55) + "; curLesson.pfPlayer.y = " + (blkW.top - 5) + "; curLesson.pfPlayer.vy = 5; curLesson.pfPlayer.onGround = false;");
  step(w, 1);
  check("co cau sai game trong tcHard", ev(w, "state.tcHard.length") === 1);
  ev(w, "go('review')");
  const retry = w.document.querySelector('[data-tcretry="game:platform"]');
  check("tab On tap co nut On lai cho cau sai game", !!retry);
  if (retry) retry.click();
  check("bam On lai: mo lai game platform", ev(w, "curLesson.gameId") === "platform" && ev(w, "curLesson.gameTrack") === "tc");
}

console.log(FAIL === 0 ? "PROBE PF V32: ALL OK" : "PROBE PF V32: " + FAIL + " FAIL");
process.exit(FAIL === 0 ? 0 : 1);
