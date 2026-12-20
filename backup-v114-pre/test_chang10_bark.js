/* Chang 10 — probe van vo cay than cay Rồng Lửa (v110: khung than cay
   hai mep chi la elip dac mau cham, khong thay van vo).
   Ve nen rung ai 1 len canvas that (can node-canvas Image + anh rung-1.jpg),
   do vung than cay trai: truoc sua toan pixel deu toi uniform; sau sua co
   cac vet doc sang hon (van vo) nhung than cay van toi (khung tien canh).
   Chay day du: NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_chang10_bark.js
   Chay trong suite (khong canvas): SKIP. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_dau_bai.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) { if (ok) { pass++; console.log("PASS: " + name); } else { fail++; console.log("FAIL: " + name + (extra ? " — " + extra : "")); } }
function skipCheck(name, why) { skip++; console.log("SKIP: " + name + " — " + why); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
let patchedImage = false;
try { const cv = require("canvas"); w.Image = cv.Image; patchedImage = true; } catch (e) { patchedImage = false; }
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n"));
const RL = w.G71RongLua;

(async function main() {
  if (!patchedImage) { skipCheck("van vo cay", "khong co node-canvas Image"); console.log("TONG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP"); process.exit(0); }
  RL.start();
  await sleep(300);
  let loaded = false;
  for (let i = 0; i < 50 && !loaded; i++) { await sleep(200); loaded = RL.art.ready("bg1"); }
  if (!loaded) { skipCheck("van vo cay", "anh rung-1.jpg chua load xong trong jsdom"); console.log("TONG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP"); process.exit(0); }
  const { createCanvas } = require("canvas");
  const cv = createCanvas(800, 450);
  const ctx = cv.getContext("2d");
  RL.art.paint(ctx, 800, 450, 1000, 1, 1);
  const d = ctx.getImageData(0, 0, 800, 450).data;
  function lum(x, y) { const i = (y * 800 + x) * 4; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
  // Vung than cay trai: tam x~12, y 150..400 (elip rx=36, ry=189, tam y=279).
  // Vet van: rgba(165,180,252,.22) tren nen cham #04060F -> lum ~40-45.
  let streak = 0, total = 0, sum = 0;
  for (let y = 150; y < 400; y += 2) for (let x = 6; x < 22; x += 2) {
    const l = lum(x, y);
    total++; sum += l;
    if (l > 25) streak++;
  }
  const mean = sum / total;
  check("than cay trai co vet van vo (pixel sang hon nen cham)", streak > 20, "vet=" + streak + "/" + total + " meanLum=" + mean.toFixed(1));
  check("than cay van toi (khung tien canh, khong sang loa)", mean < 40, "meanLum=" + mean.toFixed(1));
  console.log("TONG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL loi chay :: " + (e && e.stack || e)); process.exit(1); });
