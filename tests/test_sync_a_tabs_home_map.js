/* Probe dong bo cuc ky A — tab chung, trang chu, ban do (duong nguoi dung).
   Moi track: bam nut chuyen track [data-track-switch], bam tung tab [data-tab],
   ghi lai: tab co mo duoc khong, the kiem tra dau vao o trang chu, "Viec hom nay",
   so chang/chuong + thu tu buoc trong chang dau tren ban do, chu cup cuoi lo trinh.
   SUA v304 S1: tab "Lộ trình cá nhân" (mypath) đã gộp vào "Thế giới cấp độ"
   (roadmap) — TABS còn 8 mục; thêm check go("mypath") redirect sang roadmap.
   Chay: PROBE_BASE=.../dryrun-S1 NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_a_tabs_home_map.js
   tai ~/workspace/ielts-rebuild/ (mặc định PROBE_BASE = cây thật).
   Khong hoan doi file that. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function clickTab(tab) {
  const b = d.querySelector('[data-tab="' + tab + '"]');
  if (!b) return false;
  b.click(); return true;
}
function switchTrack(t) {
  const b = d.querySelector('[data-track-switch="' + t + '"]');
  if (!b) return false;
  b.click(); return true;
}
function appText() { return norm(app.textContent); }

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  const TABS = ["home", "roadmap", "practice", "review", "games", "native", "mine", "guide"];
  const TRACKS = ["en", "zh", "tc", "tp"];
  const out = {};

  for (const t of TRACKS) {
    const r = { tabs: {}, home: {}, map: {} };
    const swOk = switchTrack(t);
    await sleep(80);
    r.switchClicked = swOk;
    r.trackNow = w.eval("state.track");
    check("a-switch-" + t, swOk && r.trackNow === t, "clicked=" + swOk + " track=" + r.trackNow);

    // Từng tab: bấm nút thật, ghi độ dài nội dung + tiêu đề đầu.
    for (const tab of TABS) {
      const ok = clickTab(tab);
      await sleep(60);
      const txt = appText();
      r.tabs[tab] = { clicked: ok, len: txt.length, head: txt.slice(0, 80) };
      check("a-tab-" + t + "-" + tab, ok && txt.length > 200, "len=" + txt.length + " head=" + txt.slice(0, 50));
    }

    // Trang chủ: thẻ kiểm tra đầu vào + "Việc hôm nay".
    clickTab("home"); await sleep(60);
    const homeTxt = appText();
    r.home.entryWelcome = !!q("#entryWelcome");
    r.home.zhEntryWelcome = !!q("#zhEntryWelcome");
    r.home.entryStartBtn = !!q("#entryStartBtn");
    r.home.zhEntryStartBtn = !!q("#zhEntryStartBtn");
    r.home.hasHomNay = /Hôm nay|Việc hôm nay/i.test(homeTxt);
    r.home.hasNextCard = !!q("#nextCard") || !!q("#zhNextCard") || !!q("#tcNextCard") || !!q("#tpNextCard");
    r.home.head = homeTxt.slice(0, 120);
    console.log("SYNC_A_HOME " + t + " " + JSON.stringify(r.home));

    // Bản đồ: số nút chặng/chương + thứ tự loại bước đầu + cúp.
    clickTab("roadmap"); await sleep(80);
    const nodes = qa("#app .path-node");
    const stepRows = qa("#app .path-node.step-row");
    const types = stepRows.slice(0, 14).map(function (el) {
      const ty = el.querySelector(".pn-type");
      return norm(ty ? ty.textContent : "").split("·")[0].trim();
    });
    const cup = q("#mapCupBtn, #zhMapCupBtn, #tcMapCupBtn, #tpMapCupBtn");
    r.map.pathNodes = nodes.length;
    r.map.stepRows = stepRows.length;
    r.map.firstTypes = types;
    r.map.cupText = cup ? norm(cup.textContent).slice(0, 120) : null;
    r.map.stageNodes = qa("#app .ch-node, #app .stage-node").length;
    // Phát âm trên bản đồ: đếm nút có loại chứa "Phát âm"/"Pinyin"/"Hangul".
    const allTypes = nodes.map(function (el) { const ty = el.querySelector(".pn-type"); return norm(ty ? ty.textContent : ""); });
    r.map.pronNodes = allTypes.filter(function (x) { return /Phát âm|Pinyin/i.test(x); }).length;
    r.map.hangulNodes = allTypes.filter(function (x) { return /Hangul/i.test(x); }).length;
    console.log("SYNC_A_MAP " + t + " " + JSON.stringify(r.map));
    out[t] = r;
  }

  // S1: go("mypath") redirect sang roadmap (tab đã gộp; fixture returning user để không bị landing chặn).
  w.eval("state.entrySkipped=true; state.onboardingDone=true; curLesson=null; curTab='mypath'; render();");
  check("a-gomypath-redirect", w.eval("curTab") === "roadmap" && (q("#app h2") || { textContent: "" }).textContent.indexOf("Thế giới cấp độ") >= 0, "curTab=" + w.eval("curTab"));

  console.log("SYNC_A_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
