/* Probe dong bo cuc ky B — tab Luyen tap 5 nhom G1-G5 (duong nguoi dung).
   v304 S2: bo G6 (Tro giang AI) khoi Luyen tap — AI chi con 1 cua duy nhat la
   tab Hoi thoai AI (#s2AiLink). Moi track: vao Luyen tap, mo tung nhom bang cach
   bam summary that, dem hang trong tung nhom, dem hang hub trong #listenHubCard,
   kiem #listenVideoRow nam ngoai hub, the Tro giang, the Diem yeu, kiem tra dau
   vao + thi thu o G4.
   Chay: PROBE_BASE=.../dryrun-merge NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_b_practice.js
   tai ~/workspace/ielts-rebuild/ (mac dinh PROBE_BASE = cay that). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(TREE + "/" + f, "utf8"); });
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

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  for (const t of ["en", "zh", "tc", "tp"]) {
    const sw = d.querySelector('[data-track-switch="' + t + '"]');
    if (sw) sw.click();
    await sleep(80);
    const tab = d.querySelector('[data-tab="practice"]');
    if (tab) tab.click();
    await sleep(80);
    const r = { groups: {}, hub: {}, misc: {} };
    // 5 nhóm (v304 S2: bo G6): tiêu đề + trạng thái mặc định + số hàng con.
    for (const g of ["G1", "G2", "G3", "G4", "G5"]) {
      const el = app.querySelector('[data-g6="' + g + '"]');
      if (!el) { r.groups[g] = null; continue; }
      const sm = el.querySelector(":scope > summary");
      const info = { title: norm(sm ? sm.textContent : "").slice(0, 50), openDefault: !!el.open };
      // Mở nhóm bằng bấm summary thật rồi đếm hàng con thấy được.
      if (!el.open) { sm.click(); await sleep(50); }
      info.rows = el.querySelectorAll("details.vrow, details.card, .step-row, button.step-row").length;
      info.cards = el.querySelectorAll(":scope > details, :scope > .card").length;
      info.textHead = norm(el.textContent).slice(0, 200);
      r.groups[g] = info;
    }
    // Hub nghe: hàng trong thẻ hub + hàng video riêng ngoài hub.
    const hub = q("#listenHubCard");
    const hubBtns = hub ? Array.prototype.slice.call(hub.querySelectorAll("[data-lhub]")).map(function (b) { return b.getAttribute("data-lhub") + ":" + norm(b.parentNode.textContent).slice(0, 40); }) : [];
    const videoRow = q("#listenVideoRow");
    r.hub = {
      cardPresent: !!hub,
      rowsInCard: hubBtns.length,
      rowKeys: hubBtns,
      missingNote: hub ? /Chưa có ở track này/.test(norm(hub.textContent)) : false,
      missingNoteText: hub ? (norm(hub.textContent).match(/Chưa có ở track này[^.]*\.?/) || [""])[0].slice(0, 160) : "",
      videoRowOutside: !!videoRow,
      videoRowInG3: !!(videoRow && videoRow.closest('[data-g6="G3"]')),
      videoRowText: videoRow ? norm(videoRow.textContent).slice(0, 80) : ""
    };
    // Thẻ khác.
    r.misc.tutorCard = !!q("#practiceGrpTutor");
    r.misc.tutorFloat = !!d.querySelector('[data-tutorfloat="' + t + '"]');
    r.misc.weakCard = !!q("#practiceGrpWeak, #zhWeakCard, #tcWeakCard, #tpWeakCard");
    r.misc.entryInG4 = !!q('[data-g6="G4"] #practiceGrpEntry, [data-g6="G4"] [data-entrycheck]');
    r.misc.mockInG4 = /Thi thử/.test(norm((q('[data-g6="G4"]') || { textContent: "" }).textContent));
    r.misc.filterCard = !!q("#practiceFilterCard");
    console.log("SYNC_B_PRACTICE " + t + " " + JSON.stringify(r));
    check("b-groups5-" + t, ["G1", "G2", "G3", "G4", "G5"].every(function (g) { return !!r.groups[g]; }) && !app.querySelector('[data-g6="G6"]'));
    check("b-video-row-outside-" + t, r.hub.videoRowOutside && r.hub.videoRowInG3, "text=" + r.hub.videoRowText);
  }

  console.log("SYNC_B_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
