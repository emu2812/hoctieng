/* v112b L4a — probe van vo cay than cay Rồng Lửa SAU SUA.
   Ban Chang 10 (3 vet alpha .22, net 2) chi dem pixel lum>25 nen PASS mu
   trong khi mat thuong van thay den dac (kiem render live v112).
   Ban nay do CHIA SE pixel that su sang (lum>60) trong vung than:
   - trai: do ~16,0% (5 vet alpha .45, net 3) — nguong >= 10%
   - phai: do ~26,9% — nguong >= 15%
   - than van toi: do sang TB vung than < 40 (do trai 25,8 / phai 30,7).
   Chay day du: NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_v112b_bark.js
   Chay trong suite (khong canvas): SKIP. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n"));
const RL = w.G71RongLua;

(async function main() {
  if (!patchedImage) { skipCheck("van vo cay v112b", "khong co node-canvas Image"); console.log("TONG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP"); process.exit(0); }
  RL.start();
  await sleep(300);
  let loaded = false;
  for (let i = 0; i < 50 && !loaded; i++) { await sleep(200); loaded = RL.art.ready("bg1"); }
  if (!loaded) { skipCheck("van vo cay v112b", "anh rung-1.jpg chua load xong trong jsdom"); console.log("TONG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP"); process.exit(0); }
  const { createCanvas } = require("canvas");
  const cv = createCanvas(800, 450);
  const ctx = cv.getContext("2d");
  RL.art.paint(ctx, 800, 450, 1000, 1, 1);
  const d = ctx.getImageData(0, 0, 800, 450).data;
  function lum(x, y) { const i = (y * 800 + x) * 4; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
  function band(x0, x1, y0, y1, step) {
    let over60 = 0, total = 0, sum = 0;
    for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
      const l = lum(x, y);
      total++; sum += l;
      if (l > 60) over60++;
    }
    return { share: over60 / total, mean: sum / total, over60: over60, total: total };
  }
  const left = band(6, 22, 150, 400, 2);
  check("than cay trai: vet van that su sang (lum>60) chiem phan dang ke", left.share >= 0.10, "share=" + (100 * left.share).toFixed(1) + "% (" + left.over60 + "/" + left.total + ")");
  check("than cay trai van toi (khung tien canh)", left.mean < 40, "meanLum=" + left.mean.toFixed(1));
  const right = band(762, 794, 150, 400, 2);
  check("than cay phai: vet van that su sang (lum>60) chiem phan dang ke", right.share >= 0.15, "share=" + (100 * right.share).toFixed(1) + "% (" + right.over60 + "/" + right.total + ")");
  check("than cay phai van toi (khung tien canh)", right.mean < 40, "meanLum=" + right.mean.toFixed(1));
  console.log("TONG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL loi chay :: " + (e && e.stack || e)); process.exit(1); });
