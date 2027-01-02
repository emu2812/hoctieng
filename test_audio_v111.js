/* Probe v111 — Nhac rung + tieng chim hot khi mo web.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_audio_v111.js
   (khong can canvas that — khong kiem pixel).
   Kiem tra:
   K1. File assets/audio/nhac-rung.mp3 ton tai, la MP3 that, 500KB-2MB.
   K2. Mac dinh BAT nhac (state.forestMusic === true, fmOn() true).
   K3. LAZY — truoc cu cham dau tien thi chua tao Audio nao (khong nang
       trang chu, khong tu phat).
   K4. Sau cu cham dau tien (pointerdown): Audio duoc tao voi src dung,
       loop=true, volume=0.2, preload="none"; play() goi DUNG 1 lan (cham
       lan 2 khong goi play lai).
   K5. Nut loa #fmMusicBtn tren thanh tren: co mat, icon 🔊 luc bat; bam
       -> tam dung nhac + icon 🔇 + state false; bam lai -> phat lai +
       icon 🔊 + state true.
   K6. The cai dat trong Cua toi (Nhac hoc va cai dat): #fmCard co mat,
       checkbox #fmCardToggle tick theo state; bo tick -> tat han (nhac
       dung + nut loa 🔇); tick lai -> bat lai.
   K7. Khong hoi quy: mo ban do Rong Lua + vao ai 1 duoc; ve trang chu
       render duoc; nut tim kiem tren thanh tren van co.
   K8. sw.js CACHE_VERSION van ielts-cache-v168 (parent bump len v111 khi day).
   Khong day live. */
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

let pass = 0, fail = 0, skip = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

/* K1: file nhac tren dia */
const mp3Path = BASE + "/ielts-rebuild/assets/audio/nhac-rung.mp3";
const mp3Exists = fs.existsSync(mp3Path);
const mp3Size = mp3Exists ? fs.statSync(mp3Path).size : 0;
let mp3Magic = false;
if (mp3Exists) {
  const head = fs.readFileSync(mp3Path).slice(0, 4);
  mp3Magic = (head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33) /* ID3 */
    || (head[0] === 0xFF && (head[1] & 0xE0) === 0xE0); /* frame sync */
}
check("K1 file nhac-rung.mp3 ton tai, la MP3, 500KB-2MB", mp3Exists && mp3Magic && mp3Size >= 500000 && mp3Size <= 2000000,
  "size=" + mp3Size + " byte, magic=" + mp3Magic);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
/* Stub Audio TRUOC khi eval: ghi lai moi lan tao/phat/tam dung — jsdom
   tu than khong phat duoc am thanh that. */
class FakeAudio {
  constructor(src) {
    this._src = src || "";
    this.loop = false; this.volume = 1; this.preload = "";
    this.paused = true; this.playCalls = 0; this.pauseCalls = 0;
    FakeAudio.instances.push(this);
  }
  get src() { return this._src; }
  set src(v) { this._src = v; }
  play() { this.playCalls++; this.paused = false; return Promise.resolve(); }
  pause() { this.pauseCalls++; this.paused = true; }
}
FakeAudio.instances = [];
w.Audio = FakeAudio;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 6 file g71 nap duoc (eval sach)", evalOk, evalErr);
check("K8 sw.js CACHE_VERSION van ielts-cache-v333 (parent bump len v111 khi day); SUA 26/12 v319: cache v331->v332; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.includes('CACHE_VERSION = "ielts-cache-v359"'));
console.log("INFO parent can them vao CACHE_ASSETS khi bump: " + (swSrc.includes("nhac-rung.mp3") ? "DA CO nhac-rung.mp3" : "CHUA CO — nho them assets/audio/nhac-rung.mp3"));

(async function main() {
  /* K2: mac dinh bat */
  check("K2 mac dinh BAT nhac rung (state.forestMusic === true)", w.state.forestMusic === true && w.fmOn() === true,
    "forestMusic=" + w.state.forestMusic);
  /* K3: lazy — chua tao Audio nao truoc cu cham */
  check("K3 chua tao Audio nao truoc cu cham dau tien (lazy, khong tu phat)", FakeAudio.instances.length === 0,
    "instances=" + FakeAudio.instances.length);

  /* K4: cu cham dau tien -> bat dau phat */
  w.document.dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  await sleep(50);
  const a = FakeAudio.instances[0];
  check("K4 sau cu cham dau tien thi tao Audio + goi play()", !!a && a.playCalls === 1,
    a ? "playCalls=" + a.playCalls : "khong co Audio nao");
  if (a) {
    check("K4b Audio src dung file nhac rung", String(a.src).indexOf("assets/audio/nhac-rung.mp3") >= 0, "src=" + a.src);
    check("K4c Audio loop=true, volume=0.2 (nho, khong lan giong doc), preload=none", a.loop === true && a.volume === 0.2 && a.preload === "none",
      "loop=" + a.loop + " vol=" + a.volume + " preload=" + a.preload);
    check("K4d Audio dang phat (paused=false)", a.paused === false);
  }
  w.document.dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  await sleep(50);
  check("K4e cham lan 2 khong goi play lai (chi phat 1 lan)", !!a && a.playCalls === 1, a ? "playCalls=" + a.playCalls : "khong co Audio");

  /* K5: nut loa tren thanh tren */
  const btn = w.document.getElementById("fmMusicBtn");
  check("K5 nut loa #fmMusicBtn co mat tren thanh tren, icon 🔊 luc bat", !!btn && btn.textContent.trim() === "🔊",
    btn ? "text=" + JSON.stringify(btn.textContent) : "khong co nut");
  if (btn) {
    btn.click();
    await sleep(20);
    check("K5b bam nut loa -> tam dung nhac + icon 🔇 + state false",
      a.pauseCalls === 1 && a.paused === true && btn.textContent.trim() === "🔇" && w.state.forestMusic === false,
      "pauseCalls=" + a.pauseCalls + " icon=" + JSON.stringify(btn.textContent) + " state=" + w.state.forestMusic);
    btn.click();
    await sleep(20);
    check("K5c bam lai nut loa -> phat lai + icon 🔊 + state true",
      a.playCalls === 2 && a.paused === false && btn.textContent.trim() === "🔊" && w.state.forestMusic === true,
      "playCalls=" + a.playCalls + " icon=" + JSON.stringify(btn.textContent) + " state=" + w.state.forestMusic);
  }

  /* K6: the cai dat trong Cua toi */
  try {
    /* Nguoi dung da chon track (khong con la nguoi moi) thi moi thay duoc
       muc Cua toi — neu khong, trang gioi thieu (landing) se hien thay. */
    w.state.trackChosen = true;
    w.go("mineSettings"); /* SUA 22/12 v313 GD3 (muc 2): the Nhac rung (#fmCard) doi sang man Cai dat. */
    await sleep(50);
    const card = w.document.getElementById("fmCard");
    const tog = w.document.getElementById("fmCardToggle");
    check("K6 the Nhac rung #fmCard co trong Cua toi (Nhac hoc va cai dat)", !!card, card ? "" : "khong co #fmCard");
    check("K6b checkbox #fmCardToggle co mat va dang tick (theo state bat)", !!tog && tog.checked === true,
      tog ? "checked=" + tog.checked : "khong co checkbox");
    if (tog) {
      tog.checked = false;
      tog.dispatchEvent(new w.Event("change", { bubbles: true }));
      await sleep(20);
      const btn2 = w.document.getElementById("fmMusicBtn");
      check("K6c bo tick -> tat han: nhac dung + nut loa 🔇 + state false",
        a.paused === true && w.state.forestMusic === false && !!btn2 && btn2.textContent.trim() === "🔇",
        "paused=" + a.paused + " state=" + w.state.forestMusic);
      tog.checked = true;
      tog.dispatchEvent(new w.Event("change", { bubbles: true }));
      await sleep(20);
      check("K6d tick lai -> bat lai: nhac phat + state true",
        a.paused === false && w.state.forestMusic === true,
        "paused=" + a.paused + " state=" + w.state.forestMusic);
    }
    check("K6e the Nhac rung ghi ro 'File nhac that, dung tu do' (SUA 13/12 v300 N9: bo ghi nguon + giay phep Public domain, chi con 'dung tu do')", !!card && card.textContent.indexOf("dùng tự do") >= 0,
      card ? "" : "khong co the");
  } catch (e) { check("K6 the cai dat Nhac rung trong Cua toi", false, e.message); }

  /* K7: khong hoi quy */
  try {
    w.go("home");
    await sleep(50);
    const appHtml = w.document.querySelector("#app").innerHTML;
    check("K7a ve trang chu render duoc (app co noi dung)", appHtml.length > 500, "len=" + appHtml.length);
    check("K7b o tim kiem tren thanh tren van co", !!w.document.getElementById("tbSearchInp"));
  } catch (e) { check("K7a ve trang chu render duoc", false, e.message); }
  try {
    const RL = w.G71RongLua;
    RL.start();
    await sleep(200);
    check("K7c mo ban do Rong Lua duoc (mode map)", RL.debug().mode === "map");
    const lbtn = w.document.querySelector('[data-rl-level="1"]');
    if (lbtn) lbtn.click();
    await sleep(400);
    const d = RL.debug();
    check("K7d vao ai 1 Rong Lua duoc (mode battle)", d.mode === "battle" && !!d.battle, "mode=" + d.mode);
  } catch (e) { check("K7c mo ban do Rong Lua duoc", false, e.message); }

  console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL, " + skip + " SKIP");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL loi chay probe :: " + (e && e.stack || e)); process.exit(1); });