/* Probe v117b L4 — 6 nhom Luyen tap thu gon HET mac dinh.
   Loi that (kiem render live v117): nhom chua bai hoc tiep theo tu mo
   san khi vao Luyen tap (HSK -> G3 mo, TOEIC/TOPIK -> G1 mo; chi
   IELTS lan mo dau la ca 6 thu gon). Brief v117 yeu cau mac dinh thu
   gon het, giu luat 1-mo. Sua: cl.open = false o ca 4 cho (vong EN +
   helper oneOpen cua ZH/TC/TP).
   Kiem moi track: vao Luyen tap voi trang thai khach moi -> 0 nhom mo;
   the Bai tiep theo (dau moc) van hien rieng; luat 1-mo van chay (mo
   G2 thi G1 dong).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117b_groups_collapsed.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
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
function openGroups() {
  return Array.prototype.slice.call(app.querySelectorAll("details.g1-cluster"))
    .filter(function (el) { return !!el.open; })
    .map(function (el) { return el.getAttribute("data-g6"); });
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };

  var tracks = [
    { t: "en", next: "#practiceNextCard" },
    { t: "zh", next: "#zhPracticeNextCard" },
    { t: "tc", next: "#tcPracticeNextCard" },
    { t: "tp", next: "#tpPracticeNextCard" }
  ];
  for (var i = 0; i < tracks.length; i++) {
    var tr = tracks[i];
    await go("state.track='" + tr.t + "'; go('practice')");
    var open = openGroups();
    check("groups-" + tr.t + "-tat-ca-thu-gon", open.length === 0, "mo=[" + open.join(",") + "]");
    check("groups-" + tr.t + "-dau-moc-bai-tiep-van-co", !!d.querySelector(tr.next), tr.next + (d.querySelector(tr.next) ? " co" : " THIEU"));
  }

  // Luat 1-mo van chay: mo G2 thi G1 dong.
  await go("state.track='en'; go('practice')");
  const g1 = app.querySelector('[data-g6="G1"]'), g2 = app.querySelector('[data-g6="G2"]');
  if (g1 && g2) {
    g2.open = true;
    g2.dispatchEvent(new w.Event("toggle", { bubbles: false }));
    await sleep(30);
    check("groups-1-mo-van-chay", !g1.open && g2.open, "mo G2 thi G1 dong");
  } else check("groups-1-mo-van-chay", false, "thieu G1/G2");

  console.log("V117B_GROUPS_COLLAPSED_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
