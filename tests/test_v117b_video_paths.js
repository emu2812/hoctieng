/* Probe v117b L1 — Duong vao bai tap nghe chep video VOA "Break the News".
   Bai hoc v117: probe cu chi goi thang openLesson({type:"workspace"}) nen
   PASS trong khi nguoi dung that khong tim duoc bai. Probe nay DI BANG
   DUONG NGUOI DUNG THAT:
   (A) go "Break the News" / "Break" vao o Tim bai hoc -> bam ket qua
       tim duoc -> workspace mo ra;
   (B) mo G5 (Giai tri) -> mo the video VOA trong khoi video giai tri
       (the ent co iframe that ngay sau render, khong phai lazy) ->
       bam nut "Luyen nghe chep video ->" tren the -> workspace mo ra;
   (C) mo G3 -> thay ngay hang "Video co phu de that" (v117c: hang rieng
       trong G3, khong nam trong the hub) -> bam hang -> workspace mo ra.
   Workspace phai co: cot ban chep + 11 cau + nut Tu dong dung + iframe VOA. (SUA 07/12 v286: 12->11 theo transcript VOA moi)
   (D) demo "bua trua gia dinh" phai ghi ro la nghe chep bang AM THANH,
       khong goi la video.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117b_video_paths.js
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
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(expr) { return w.eval(expr); }

function workspaceOpen() {
  return !!q("#wsAutoStopBtn") && !!q("#wsTransCol") && !!q("#wsTransBody");
}
function workspaceInfo() {
  if (!workspaceOpen()) return "workspace chua mo";
  var rows = qa("#wsTransBody ol li").length;
  var frame = q('#wsTransCol iframe, #wsVideoCol iframe, iframe[src*="BKNJxpdNAtY"]');
  return "rows=" + rows + " frame=" + (!!frame) + " autoStop=" + norm((q("#wsAutoStopBtn") || {}).textContent || "");
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };

  // ---- (A) Tim kiem: go "Break the News" vao o Tim bai hoc ----
  var inp = q("#tbSearchInp");
  check("search-input-co", !!inp, inp ? "co o tim kiem" : "thieu #tbSearchInp");
  check("search-v312-co-nut-on-tu-va-icon-tim-kiem", !!q("#tbFlashBtn") && !!q("#tbSearchBtn"), "v312: topbar them #tbFlashBtn + #tbSearchBtn, o tim kiem van trong DOM");
  if (inp) {
    if (!w.eval("topbarSearchOpen()")) { var _sbA = q("#tbSearchBtn"); if (_sbA) _sbA.click(); await sleep(60); } /* v312 GĐ2-1: mở ô bằng 🔍 trước khi gõ */
    inp.value = "Break the News";
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(60);
    var resBtns = qa("[data-searchres]").filter(function (b) { return norm(b.textContent).indexOf("Break the News") >= 0; });
    check("search-break-the-news-tim-thay", resBtns.length > 0, "ket qua chua 'Break the News'=" + resBtns.length);
    if (resBtns.length) {
      resBtns[0].click();
      await sleep(80);
      check("search-click-mo-workspace", workspaceOpen(), workspaceInfo());
      var bc = norm((q(".ws-crumb") || q("#app") || {}).textContent || "");
      check("search-workspace-breadcrumb", bc.indexOf("Break the News") >= 0, bc.slice(0, 80));
      var tr = qa("#wsTransBody ol li").length;
      check("search-workspace-11-cau", tr === 11, "rows=" + tr); /* SUA 07/12 v286: 12->11 theo transcript VOA moi (QD-0612-23) */
    } else check("search-click-mo-workspace", false, "khong co nut ket qua de bam");
  }
  // Tu khoa ngan "Break" cung phai tim thay.
  await go("go('home')");
  inp = q("#tbSearchInp");
  if (inp) {
    if (!w.eval("topbarSearchOpen()")) { var _sbB = q("#tbSearchBtn"); if (_sbB) _sbB.click(); await sleep(60); } /* v312 GĐ2-1: mở ô bằng 🔍 trước khi gõ */
    inp.value = "Break";
    inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    await sleep(60);
    var res2 = qa("[data-searchres]").filter(function (b) { return norm(b.textContent).indexOf("Break the News") >= 0; });
    check("search-break-ngan-tim-thay", res2.length > 0, "ket qua=" + res2.length);
  }

  // ---- (B) The video VOA trong khoi video giai tri (G5) ----
  // The VOA nam trong entVideoBlock (video giai tri EN), co iframe THAT
  // ngay sau khi khoi ent duoc dien (practiceEntLazy, setTimeout 0) —
  // KHONG phai the lazy nhu Video moi. Duong nguoi dung that: mo G5 ->
  // mo the VOA -> bam nut "Luyen nghe chep video ->" -> workspace mo ra.
  await go("state.track='en'; go('practice')");
  await sleep(120);
  var g5b = d.querySelector('[data-g6="G5"]');
  if (g5b && !g5b.open) { g5b.querySelector("summary").click(); await sleep(60); }
  var voaDet = qa("#app details.vrow").filter(function (el) { var s = el.querySelector("summary"); return s && s.textContent.indexOf("Break the News") >= 0; })[0];
  check("voa-card-co-the", !!voaDet, voaDet ? "co the VOA" : "thieu the VOA");
  if (voaDet) {
    check("voa-card-co-iframe-ngay-sau-render", !!voaDet.querySelector("iframe") && !voaDet.querySelector(".vid-lazy"), "the ent co iframe that, khong phai khung cho lazy");
    voaDet.querySelector("summary").click();
    await sleep(80);
  } else check("voa-card-co-iframe-ngay-sau-render", false, "thieu the VOA");
  var frame = q('iframe[src*="BKNJxpdNAtY"]');
  check("voa-card-co-iframe", !!frame, frame ? "co iframe VOA" : "khong thay iframe BKNJxpdNAtY");
  var wsBtn = q("[data-wsvoa]");
  check("voa-card-co-nut-nghe-chep", !!wsBtn, wsBtn ? norm(wsBtn.textContent).slice(0, 40) : "thieu [data-wsvoa]");
  if (wsBtn) {
    wsBtn.click();
    await sleep(80);
    check("voa-card-bam-mo-workspace", workspaceOpen(), workspaceInfo());
  } else check("voa-card-bam-mo-workspace", false, "khong co nut de bam");

  // ---- (C) Hang "Video co phu de that" — hang rieng trong G3 (v117c L2) ----
  // Duong nguoi dung that: vao Luyen tap -> bam mo G3 (summary) -> thay ngay
  // hang video (khong can mo them the hub) -> bam hang -> workspace mo ra.
  await go("state.track='en'; go('practice')");
  var g3c = d.querySelector('[data-g6="G3"]');
  check("hub-G3-dong-ban-dau", !!g3c && !g3c.open, g3c ? "open=" + g3c.open : "thieu G3");
  /* SUA 13/12 v300 N4: hang video o cum G3 bi park luc mo tab — bam mo G3 (summary,
     dung duong nguoi dung that nhu comment goc) truoc roi moi tim nut hub. */
  if (g3c && !g3c.open) { g3c.querySelector("summary").click(); await sleep(80); }
  var hubBtn = q('[data-lhub="video"]');
  check("hub-video-co-nut", !!hubBtn, hubBtn ? "co nut data-lhub=video" : "thieu nut hub video");
  if (g3c && hubBtn) {
    var hubCard = q("#listenHubCard");
    check("hub-the-hub-dong-ban-dau", !!hubCard && !hubCard.open, hubCard ? "open=" + hubCard.open : "thieu #listenHubCard");
    check("hub-video-la-con-truc-tiep-cua-G3 (SUA v304 S2: hang video doi vao trong muc Nghe #practiceGrpListen cua G3 — van la hau due truc tiep cua G3, khong nam trong the hub)", !!(hubBtn.closest("#listenVideoRow") && hubBtn.closest("#listenVideoRow").parentElement && hubBtn.closest("#listenVideoRow").parentElement.id === "practiceGrpListen" && hubBtn.closest('[data-g6="G3"]') === g3c), "hang video phai nam trong muc Nghe cua G3");
    check("hub-video-khong-nam-trong-the-hub", !hubBtn.closest("#listenHubCard"), "hang video phai o ngoai the hub");
    check("hub-G3-mo-truoc-khi-bam", g3c.open, "open=" + g3c.open);
    check("hub-the-hub-van-dong-khi-bam", !!hubCard && !hubCard.open, "mo G3 la thay hang, khong can mo the hub");
    hubBtn.click();
    await sleep(80);
    check("hub-video-bam-mo-workspace", workspaceOpen(), workspaceInfo());
  } else {
    check("hub-the-hub-dong-ban-dau", false, "thieu G3 hoac nut hub");
    check("hub-video-la-con-truc-tiep-cua-G3", false, "thieu G3 hoac nut hub");
    check("hub-video-khong-nam-trong-the-hub", false, "thieu G3 hoac nut hub");
    check("hub-G3-mo-truoc-khi-bam", false, "thieu G3 hoac nut hub");
    check("hub-the-hub-van-dong-khi-bam", false, "thieu G3 hoac nut hub");
    check("hub-video-bam-mo-workspace", false, "khong co nut hub de bam");
  }

  // ---- (D) Demo "bua trua gia dinh" la am thanh, khong goi la video ----
  // Khoi demo nam trong nhom G3 (the Video moi), khong phai G5.
  // Chi kiem CHU HIEN (body.textContent lan ca noi dung <script>).
  await go("state.track='en'; go('practice')");
  var g3 = d.querySelector('[data-g6="G3"]');
  var g3txt = g3 ? norm(g3.textContent) : "";
  check("demo-khong-goi-video-mau", g3txt.indexOf("Video mẫu") < 0, g3txt.indexOf("Video mẫu") >= 0 ? "G3 van con chu 'Video mẫu'" : "G3 het chu 'Video mẫu'");
  check("demo-mau-thu-da-bo-khoi-G3 (v299 E1: khoi Mau thu co che 4 dang bai da bo, demo bua trua gia dinh khong con hien o Luyen tap)", g3txt.indexOf("bữa trưa gia đình") < 0 && g3txt.indexOf("Mẫu nghe chép bằng âm thanh") < 0, g3txt.slice(0, 160));

  console.log("V117B_VIDEO_PATHS_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
