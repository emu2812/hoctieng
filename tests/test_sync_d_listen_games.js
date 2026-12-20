/* Probe dong bo cuc ky D — hub nghe (bam that) + video + game (duong nguoi dung).
   Moi track: Luyen tap -> mo G3 -> bam hang video -> workspace nghe chep co mo
   khong; bam hang nghe chep trong hub (neu co); dem video theo track; tab Tro
   choi: 5 the game + kho tu theo track (G71.pool) + mo game Giai Do that.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_d_listen_games.js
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
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { return w.eval(x); }
async function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (b) b.click(); await sleep(70); return !!b; }
async function openG3() {
  await clickTab("practice");
  const g3 = app.querySelector('[data-g6="G3"]');
  if (!g3) return false;
  if (!g3.open) { const sm = g3.querySelector(":scope > summary"); if (sm) sm.click(); await sleep(70); }
  return g3.open;
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // So video theo track (du lieu that, lam co so cho hang video).
  const vidCounts = ev("(function(){var o={};['en','zh','tc','tp'].forEach(function(t){var vs=VIDEO_NEW.filter(function(v){return v.track===t;});o[t]={total:vs.length,day:vs.filter(function(v){return v.kind==='day';}).length,fun:vs.filter(function(v){return v.kind!=='day';}).length};});o.lines=Object.keys(VIDEO_LINES);return o;})()");
  console.log("SYNC_D_VIDEOS " + JSON.stringify(vidCounts));

  for (const t of ["en", "zh", "tc", "tp"]) {
    const sw = d.querySelector('[data-track-switch="' + t + '"]');
    if (sw) sw.click();
    await sleep(80);
    const r = { listen: {}, games: {} };
    // --- Nghe: vao Luyen tap, mo G3, ghi hang hub truoc khi bam ---
    const g3ok = await openG3();
    r.listen.g3open = g3ok;
    const hub0 = q("#listenHubCard");
    r.listen.hubRows = hub0 ? qa('#listenHubCard [data-lhub]').map(function (b) { return b.getAttribute("data-lhub"); }) : [];
    r.listen.hubMissingNote = hub0 ? (norm(hub0.textContent).match(/Chưa có ở track này[^.]*\.?/) || [""])[0].slice(0, 200) : "";
    const vb = q('#listenVideoRow [data-lhub="video"]');
    r.listen.videoRowBtn = !!vb;
    if (vb) {
      vb.click(); await sleep(100);
      r.listen.videoWorkspace = !!q("#wsAutoStopBtn") && !!q("#wsTransCol");
      r.listen.videoWsTitle = r.listen.videoWorkspace ? norm(q("#wsTransCol") ? q("#wsTransCol").textContent : "").slice(0, 80) : null;
      r.listen.videoWsBreadcrumb = norm(app.textContent).match(/IELTS >[^<]{0,80}|HSK >[^<]{0,80}|TOEIC >[^<]{0,80}|TOPIK >[^<]{0,80}/) ? norm(app.textContent).match(/IELTS >[^<]{0,80}|HSK >[^<]{0,80}|TOEIC >[^<]{0,80}|TOPIK >[^<]{0,80}/)[0] : null;
      check("d-video-ws-" + t, r.listen.videoWorkspace, "breadcrumb=" + r.listen.videoWsBreadcrumb);
    } else check("d-video-ws-" + t, false, "khong co nut hang video");
    // Ve lai Luyen tap, mo G3, bam hang nghe chep trong hub (neu co).
    // Nghe chep mo bai dictation (lesson rieng), khong phai workspace VOA.
    await openG3();
    const dictBtn = q('#listenHubCard [data-lhub="dict"]');
    r.listen.dictRowInHub = !!dictBtn;
    if (dictBtn) {
      dictBtn.click(); await sleep(100);
      r.listen.dictLessonType = ev("curLesson && curLesson.type");
      r.listen.dictLesson = r.listen.dictLessonType === "dictation" && /Nghe chép/i.test(norm(app.textContent));
      check("d-dict-ws-" + t, r.listen.dictLesson, "type=" + r.listen.dictLessonType);
    }
    // --- Game: tab Tro choi ---
    await clickTab("games");
    const cardKeys = qa("#app [data-g71game]").map(function (b) { return b.getAttribute("data-g71game"); });
    const distinct = cardKeys.filter(function (v, i, a) { return a.indexOf(v) === i; });
    r.games.cards = distinct;
    r.games.cardButtons = cardKeys.length;
    r.games.poolLen = ev("G71.pool().length");
    r.games.trackKey = ev("G71.trackKey()");
    try { r.games.poolSample = JSON.stringify(ev("G71.pool().slice(0,3)")).slice(0, 200); } catch (e) { r.games.poolSample = "ERR " + e.message; }
    check("d-games-5-" + t, distinct.length === 5 && distinct.slice().sort().join(",") === "bubble,dragon,giaido,go,ronglua", "distinct=" + distinct.join(",") + " buttons=" + cardKeys.length);
    // Mo game Giai Do that (jsdom khong co canvas that -> chi ghi nhan man hinh
    // game co mo khong, khong ket luan choi duoc; phan choi that can live).
    const gd = q('[data-g71game="giaido"]');
    if (gd) {
      gd.click(); await sleep(150);
      const gt = norm(app.textContent);
      r.games.giaidoStage = !!q("#app canvas") || /Trình duyệt này chưa hỗ trợ canvas|Giải Đố/.test(gt);
      r.games.giaidoHead = gt.slice(0, 150);
      r.games.giaidoNoCanvasMsg = /chưa hỗ trợ canvas/.test(gt);
      check("d-giaido-open-" + t, r.games.giaidoStage, r.games.giaidoHead.slice(0, 100));
      await clickTab("games");
    } else { r.games.giaidoStage = false; check("d-giaido-open-" + t, false, "khong co nut Giai Do"); }
    console.log("SYNC_D_TRACK " + t + " " + JSON.stringify(r));
  }

  console.log("SYNC_D_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
