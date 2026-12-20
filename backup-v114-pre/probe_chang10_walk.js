/* Chang 10 — probe di dao: render tung man chinh nhu nguoi hoc (khach),
   xuat text hien thi ra /tmp/chang10/view-<ten>.txt de doc soi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_chang10_walk.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const OUT = "/tmp/chang10/";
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

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
class FakeAudio {
  constructor(src) { this._src = src || ""; this.loop = false; this.volume = 1; this.preload = ""; this.paused = true; this.playCalls = 0; this.pauseCalls = 0; }
  get src() { return this._src; } set src(v) { this._src = v; }
  play() { this.playCalls++; this.paused = false; return Promise.resolve(); }
  pause() { this.pauseCalls++; this.paused = true; }
}
w.Audio = FakeAudio;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
console.log("eval:", evalOk ? "OK" : "FAIL " + evalErr);
if (!evalOk) process.exit(1);

function dump(name) {
  const app = w.document.querySelector("#app");
  const raw = (app ? app.textContent : "") || "";
  const txt = raw.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  fs.writeFileSync(OUT + "view-" + name + ".txt", txt);
  // dem the rong: .card khong co text
  const cards = w.document.querySelectorAll(".card");
  let empty = 0;
  cards.forEach(function (c) { if (!c.textContent.trim()) empty++; });
  console.log(name + ": " + txt.length + " ky tu, " + cards.length + " .card, " + empty + " card rong");
  return txt;
}

(async function main() {
  w.state.trackChosen = true;
  const views = ["home", "roadmap", "practice", "review", "mine", "native", "mypath"];
  for (const v of views) {
    try { w.go(v); await sleep(60); dump(v); }
    catch (e) { console.log("LOI view " + v + ": " + e.message); }
  }
  // mo bai hoc dau tien: tim nut mo bai tren trang home
  w.go("home"); await sleep(60);
  // liet ke cac nut co data- attr lien quan lesson
  const btns = Array.from(w.document.querySelectorAll("[data-lesson], [data-open-lesson], button")).slice(0, 5);
  console.log("nut dau trang home:", btns.map(function (b) { return (b.textContent || "").trim().slice(0, 40); }).join(" | "));
  console.log("XONG walk");
  process.exit(0);
})().catch(function (e) { console.log("FAIL loi chay :: " + (e && e.stack || e)); process.exit(1); });
