/* Render PNG pixel thật cho nền vùng 3–5 (kèm thời tiết) + cảnh trận có quái/rồng,
   và vùng 2 với thời tiết mới Đêm Hội Lửa — kiểm bằng mắt.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node render_bg_v100.js
   Ảnh ra: ~/workspace/v100-evidence/*.png */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const OUT = BASE + "/v100-evidence";
fs.mkdirSync(OUT, { recursive: true });
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n"));
const RL = w.G71RongLua, L = RL.logic;

function savePng(cv, name) {
  const dataUrl = cv.toDataURL("image/png");
  const b64 = dataUrl.split(",")[1];
  const buf = Buffer.from(b64, "base64");
  fs.writeFileSync(OUT + "/" + name, buf);
  console.log(name + "  " + buf.length + " byte");
}
function newCanvas(wd, ht) {
  const cv = w.document.createElement("canvas");
  cv.width = wd; cv.height = ht;
  return cv;
}
const W = 800, H = 600, NOW = 2000;

[3, 4, 5, 2].forEach(function (region) {
  const suffix = "r" + region + (region === 2 ? "-firefest" : "");
  /* Nền + thời tiết (không quái). */
  const cvBg = newCanvas(W, H);
  const ctxBg = cvBg.getContext("2d");
  RL.art.paint(ctxBg, W, H, NOW, region);
  RL.art.paintWeather(ctxBg, W, H, NOW, region);
  savePng(cvBg, "bg-" + suffix + ".png");
  /* Cảnh trận: nền + thời tiết + quái + rồng. */
  const words = L.pickRegionWords(region, 8, {}).map(function (x) {
    return { w: x.w, vi: x.vi, type: x.type || x.w };
  });
  const battle = L.createBattle(words, { level: 5, battle: 2, region: region, hearts: 5 });
  battle.words.forEach(function (m, i) {
    m.x = 0.12 + (i % 4) * 0.25;
    m.y = 0.22 + Math.floor(i / 4) * 0.16;
    m.status = "advancing";
    m.hp = (i % 3) + 1;
  });
  battle.active = 0;
  battle.dragon = { x: 0.5, y: 0.85 };
  const cvSc = newCanvas(W, H);
  const ctxSc = cvSc.getContext("2d");
  RL.art.paint(ctxSc, W, H, NOW, region);
  RL.art.paintWeather(ctxSc, W, H, NOW, region);
  L.layoutPills(ctxSc, battle.words, W, H);
  battle.words.forEach(function (m, i) {
    RL.art.drawMonster(ctxSc, m, W, H, NOW, battle.active === i);
  });
  RL.art.drawDragonUp(ctxSc, battle.dragon.x * W, battle.dragon.y * H, 22, NOW, false);
  savePng(cvSc, "scene-" + suffix + ".png");
});
console.log("XONG render v100 -> " + OUT);
