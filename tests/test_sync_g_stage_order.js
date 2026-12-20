/* Probe dong bo cuc ky G — thu tu hoc that tung chang (kiem Lech 7 cu) +
   loai nut ZH tren ban do + noi dung day du tab On tap ZH.
   Moi track: lay thu tu kind/type tu MANG DU LIEU cua chang dau, doi chieu
   voi thu tu nut tren BAN DO (DOM). Lech 7 cu noi TC/TP de Nghe (va Doc)
   truoc Ngu phap — kiem xem mang du lieu va ban do noi gi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_g_stage_order.js tai ~/workspace/ielts-rebuild/ */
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
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n") + "\n;window.__TEST_CONTENT = CONTENT;"); }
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
async function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (b) b.click(); await sleep(80); return !!b; }
/* (v304 S1) ban do EN nap luoi 2 lop: bam nut [data-chapter] mo than chuong ([data-lazy-body]),
   roi mo details [data-lazy-rest-en] moi co du nut buoc cua chuong. */
function openEnChapters() {
  let guard = 0;
  while (d.querySelector("#app [data-lazy-body]") && guard++ < 20) {
    const sec = d.querySelector("#app [data-lazy-body]").closest("section");
    const btn = sec && sec.querySelector("[data-chapter]");
    if (!btn) break;
    btn.click();
  }
  let g2 = 0;
  while (d.querySelector("#app [data-lazy-rest-en]") && g2++ < 20) {
    const det = d.querySelector("#app [data-lazy-rest-en]");
    const sum = det && det.querySelector("summary");
    if (!sum) break;
    sum.click();
    if (det.open && det.hasAttribute("data-lazy-rest-en")) det.dispatchEvent(new w.Event("toggle"));
  }
}

/* SUA 13/12 v300 N5: ban do TC/TP gapping cua so xa — mo het details phan xa (data-lazy-rest) truoc khi doc thu tu nut; jsdom giao toggle bat dong bo nen dispatch tay. */
function openFar() {
  let guard = 0;
  while (d.querySelector("#app [data-lazy-rest]") && guard++ < 10) {
    const det = d.querySelector("#app [data-lazy-rest]");
    const sum = det && det.querySelector("summary");
    if (!sum) break;
    sum.click();
    if (det.open && det.hasAttribute("data-lazy-rest")) det.dispatchEvent(new w.Event("toggle"));
  }
}

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // --- EN: thu tu hoc that, so CUNG LOAI voi CUNG LOAI (SUA v287 F-B, D3 muc 3) ---
  // Test cu so data Band 2,0 (type tran) voi 12 nut dau tren ban do (7 nut Chuong 1
  // + 5 nut Band 0, nhan day du) — hai danh sach khac nhau, hai dinh dang khac nhau.
  // (a) Chuong 1: RB_CH1_STEPS (tru nut kiem tra "test") so voi 7 nut data-step dau.
  //     Nut dau pron1 = Phat am 44 am truoc — dung am -> tu -> cau.
  const ch1Ids = ev("RB_CH1_STEPS.filter(function(s){return s.id!=='test';}).map(function(s){return s.id;})");
  await clickTab("roadmap");
  openEnChapters(); /* (v304 S1) mo het chuong + phan con lai truoc khi doc nut Band 2,0 */
  const mapCh1 = qa("#app .path-node.step-row[data-step]").slice(0, 7).map(function (el) { return el.getAttribute("data-step"); });
  console.log("SYNC_G_EN_CH1_DATA " + JSON.stringify(ch1Ids));
  console.log("SYNC_G_EN_CH1_MAP " + JSON.stringify(mapCh1));
  check("g-en-ch1-order", JSON.stringify(ch1Ids) === JSON.stringify(mapCh1), "data=" + ch1Ids.join(",") + " map=" + mapCh1.join(","));
  // (b) Band 2,0: rbChSteps so voi nut data-rstep="Band 2,0:i" (pn-type o rbChBody
  //     la type tran — index.html:6687 — nen so type voi type la cung loai).
  //     Phat am o idx 2 la thiet ke dan xen da duyet v172 F2 + v47 (content-new.js:977-984),
  //     khong phai sai thu tu: nguoi hoc da xong 44 am o Chuong 1.
  const enData = ev("rbChSteps('Band 2,0').slice(0,12).map(function(s){return s.type;})");
  const enMap = qa('#app .path-node.step-row[data-rstep^="Band 2,0:"]').slice(0, 12).map(function (el) { const ty = el.querySelector(".pn-type"); return ty ? norm(ty.textContent) : "?"; });
  console.log("SYNC_G_EN_DATA " + JSON.stringify(enData));
  console.log("SYNC_G_EN_MAP " + JSON.stringify(enMap));
  check("g-en-b20-order", JSON.stringify(enData) === JSON.stringify(enMap), "data=" + enData.join("/") + " map=" + enMap.join("/"));

  // --- ZH: mang du lieu chang 1 vs nut ban do (ZH khong dung .step-row) ---
  let sw = d.querySelector('[data-track-switch="zh"]'); if (sw) sw.click(); await sleep(80);
  const zhData = ev("zhStageSeq(1).map(function(s){return s.target.lesson.type;}).slice(0,14)");
  await clickTab("roadmap");
  const zhMap = qa("#app .path-node").slice(0, 14).map(function (el) { const ty = el.querySelector(".pn-type"); const ti = el.querySelector(".pn-title"); return (ty ? norm(ty.textContent) : "?") + "::" + (ti ? norm(ti.textContent).slice(0, 40) : ""); });
  console.log("SYNC_G_ZH_DATA " + JSON.stringify(zhData));
  console.log("SYNC_G_ZH_MAP " + JSON.stringify(zhMap));
  // --- ZH: noi dung day du tab On tap (vi sao dai gap 4 lan EN) ---
  await clickTab("review");
  const zhRev = norm(app.textContent);
  console.log("SYNC_G_ZH_REVIEW len=" + zhRev.length + " FULL=" + zhRev.slice(0, 2000));

  // --- TC: mang du lieu chang 0 vs nut ban do ---
  sw = d.querySelector('[data-track-switch="tc"]'); if (sw) sw.click(); await sleep(80);
  const tcData = ev("TC_STAGES[0].steps.slice(0,12)");
  const tcDataKind = tcData.map(function (s) { return s[0]; });
  await clickTab("roadmap");
  openFar(); /* SUA 13/12 v300 N5: mo phan xa de 12 nut dau khop du lieu (khong mo thi nut 11-12 la finals c0/m450 thay vi l0/v321). */
  const tcMap = qa("#app .path-node.step-row").slice(0, 12).map(function (el) { const ty = el.querySelector(".pn-type"); return { id: el.getAttribute("data-tcstep"), type: ty ? norm(ty.textContent) : "?" }; });
  console.log("SYNC_G_TC_DATA " + JSON.stringify(tcData) + " kinds=" + tcDataKind.join(""));
  console.log("SYNC_G_TC_MAP " + JSON.stringify(tcMap));
  check("g-tc-order", JSON.stringify(tcData) === JSON.stringify(tcMap.map(function (m) { return m.id; })), "data=" + tcData.join(",") + " map=" + tcMap.map(function (m) { return m.id; }).join(","));

  // --- TP: mang du lieu chang 0 + 1 vs nut ban do ---
  sw = d.querySelector('[data-track-switch="tp"]'); if (sw) sw.click(); await sleep(80);
  const tpData0 = ev("TP_STAGES[0].steps.slice(0,12)");
  const tpData1 = ev("TP_STAGES[1].steps.slice(0,12)");
  await clickTab("roadmap");
  openFar(); /* SUA 13/12 v300 N5: mo phan xa nhu nhanh TC. */
  const tpMap = qa("#app .path-node.step-row").slice(0, 12).map(function (el) { const ty = el.querySelector(".pn-type"); return { id: el.getAttribute("data-tpstep"), type: ty ? norm(ty.textContent) : "?" }; });
  console.log("SYNC_G_TP_DATA0 " + JSON.stringify(tpData0));
  console.log("SYNC_G_TP_DATA1 " + JSON.stringify(tpData1));
  console.log("SYNC_G_TP_MAP " + JSON.stringify(tpMap));
  check("g-tp-order", JSON.stringify(tpData0) === JSON.stringify(tpMap.map(function (m) { return m.id; })), "data0=" + tpData0.join(",") + " map=" + tpMap.map(function (m) { return m.id; }).join(","));

  console.log("SYNC_G_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
