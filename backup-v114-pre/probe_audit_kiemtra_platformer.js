// Audit GAME PLATFORMER (chi doc + render, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_kiemtra_platformer.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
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
const ev = (w, code) => w.eval(code);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
function openGame(w, track) { if (track) ev(w, 'state.track = "' + track + '"'); ev(w, "lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({ type: 'game', gameId: 'platform' })"); }
function step(w, n) { for (let i = 0; i < (n || 1); i++) ev(w, "curLesson.pfStep()"); }

console.log("== Dieu khien + kich thuoc nut ==");
{
  const w = loadWindow();
  openGame(w, "tc");
  const cv = w.document.querySelector("#pfCanvas");
  console.log("  canvas:", !!cv, cv ? cv.getAttribute("width") + "x" + cv.getAttribute("height") + " style=" + cv.getAttribute("style") : "");
  qa(w, "[data-pfctl]").forEach(function (b) {
    console.log("  nut " + b.dataset.pfctl + ": style=" + (b.getAttribute("style") || "") + " text=" + (b.textContent || "").trim());
  });
  // Bam dong thoi: trai + nhay
  ev(w, "curLesson.pfKeys.left = true; curLesson.pfKeys.jump = true;");
  console.log("  bam dong thoi trai+nhay:", ev(w, "curLesson.pfKeys.left") === true && ev(w, "curLesson.pfKeys.jump") === true);
  const x0 = ev(w, "curLesson.pfPlayer.x");
  ev(w, "curLesson.pfKeys.jump = false;");
  step(w, 5);
  console.log("  giu trai 5 step: x giam (" + x0 + " -> " + ev(w, "curLesson.pfPlayer.x") + "):", ev(w, "curLesson.pfPlayer.x") < x0);
  ev(w, "curLesson.pfKeys.left = false;");
  // Phim: P/Esc tam dung?
  const pausedBefore = ev(w, "curLesson.pfState.paused");
  console.log("  paused ban dau:", pausedBefore);
  // Khong co shop/upsell tren man game (HUD + nut, tru khoi tu cua cong)
  const hud = (w.document.querySelector("#pfHud") || {}).textContent || "";
  const btnTxt = qa(w, "#app button").map(b => b.textContent || "").join(" ");
  const uiTxt = hud + " " + btnTxt;
  ["mua", "cửa hàng", "xếp hạng", "nạp tiền", "thanh toán", "giá ", "đăng ký gói", "nâng cấp VIP"].forEach(function (k) {
    if (uiTxt.indexOf(k) >= 0) console.log("  CANH BAO: man game co chu '" + k + "'");
  });
  console.log("  HUD:", hud.trim().slice(0, 120));
  console.log("  so mang hien tai:", ev(w, "curLesson.pfState.lives"), "| so cong:", ev(w, "curLesson.pfLevel.gates.length"));
}

console.log("== Luat choi: sai -> mat mang, vao So loi sai; ve dich -> XP + ky luc ==");
{
  const w = loadWindow();
  openGame(w, "tc");
  const xp0 = ev(w, "state.xp || 0");
  // dap be sai cong 1
  const biW = ev(w, "(function(){var g=curLesson.pfLevel.gates[1];for(var i=0;i<g.blocks.length;i++)if(!g.blocks[i].correct)return i;return -1;})()");
  const blkW = ev(w, "curLesson.pfLevel.gates[1].blocks[" + biW + "]");
  ev(w, "curLesson.pfPlayer.x = " + (blkW.x + 55) + "; curLesson.pfPlayer.y = " + (blkW.top - 5) + "; curLesson.pfPlayer.vy = 5; curLesson.pfPlayer.onGround = false;");
  step(w, 1);
  console.log("  dap be sai: lives " + ev(w, "curLesson.pfState.lives") + " (expect 2), be khoa:", ev(w, "curLesson.pfLevel.gates[1].blocks[" + biW + "].disabled"), ", tcHard:", ev(w, "state.tcHard.length"), ev(w, "state.tcHard.length ? state.tcHard[0].step : ''"));
  // ve dich: dich den flagX
  const flagX = ev(w, "curLesson.pfLevel.flagX");
  ev(w, "curLesson.pfPlayer.x = " + flagX + "; curLesson.pfPlayer.y = 300; curLesson.pfPlayer.vy = 0; curLesson.pfPlayer.onGround = true;");
  for (let i = 0; i < 10; i++) { step(w, 1); if (ev(w, "curLesson.stage") === "end") break; }
  console.log("  ve dich: stage=" + ev(w, "curLesson.stage") + ", man 'Hết ván!':", (w.document.querySelector("#app").textContent || "").indexOf("Hết ván!") >= 0);
  console.log("  XP: " + xp0 + " -> " + ev(w, "state.xp || 0") + " (delta " + (ev(w, "state.xp || 0") - xp0) + ", expect +10 1 lan)");
  console.log("  ky luc TC:", JSON.stringify(ev(w, "gameBest('platform')")), "| ky luc TP (expect null):", JSON.stringify(ev(w, "(function(){var t = state.track; state.track = 'tp'; var b = gameBest('platform'); state.track = t; return b;})()")));
  console.log("  nut Choi lai (#gmAgain):", !!w.document.querySelector("#gmAgain"), "| nut Ve Luyen tap (#gmHub):", !!w.document.querySelector("#gmHub"));
  const again = w.document.querySelector("#gmAgain");
  if (again) { again.click(); console.log("  bam Choi lai -> stage:", ev(w, "curLesson.stage"), ", lives reset:", ev(w, "curLesson.pfState.lives")); }
}
console.log("DONE platformer probe");
process.exit(0); // game chay vong rAF lien tuc nen phai thoat chu dong
