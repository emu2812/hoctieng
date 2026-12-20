/* Probe v117b L3 — Chu menu sidebar doc duoc tren nen rung.
   Bang chung: anh that cua Bui 22:04 08/11 (image-64.png, track TOPIK,
   man hinh hep): nen rung toi, cac muc chua chon (Ban do / Luyen tap /
   On tap / Tro choi / Giao tiep ban dia / Lo trinh rieng) la chu toi
   tren nen toi — gan nhu khong doc duoc; chi muc "Hoc" dang chon (nen
   vang) va nut "Thu gon"/"Dang nhap" (nen kem/trang) moi doc ro.
   Nguyen nhan goc: quy tac V75 (index.html dong 363 cu)
   `.app-sidebar .home-navbtn{background:transparent;...}` thang quy
   tac rung nen kem (dong 191) vi dung sau, cung do dac hieu; chu nut
   toi vi UA stylesheet gan `color: ButtonText` cho button.
   Sua: nen kem + chu muc ro rang cho moi nut menu.
   Kiem: (1) quy tac THANG trong cascade (quy tac cuoi cung cho
   `.app-sidebar .home-navbtn` tron) la nen kem sang + chu muc;
   (2) khong con quy tac nao dat nen trong suot cho nut menu;
   (3) mau nen TINH (getComputedStyle) cua nut chua chon la kem sang;
   (4) moi nut menu deu co chu; (5) muc dang chon van nen vang.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117b_sidebar.js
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

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // ---- (1) Quy tac thang trong cascade cho nut menu tron ----
  var styleTxt = "";
  qa("style").forEach(function (st) { styleTxt += st.textContent + "\n"; });
  if (!styleTxt) { var m2 = /<style>([\s\S]*?)<\/style>/g, mm2; while ((mm2 = m2.exec(htmlSrc))) styleTxt += mm2[1] + "\n"; }
  var plainRules = [];
  var reRule = /\.app-sidebar\s+\.home-navbtn\{([^}]*)\}/g, rm;
  while ((rm = reRule.exec(styleTxt))) plainRules.push(rm[1]);
  check("sidebar-co-quy-tac-nut-menu", plainRules.length >= 1, "so quy tac tron=" + plainRules.length);
  var last = plainRules.length ? plainRules[plainRules.length - 1] : "";
  check("sidebar-quy-tac-thang-nen-kem", /background\s*:\s*rgba\(\s*255\s*,\s*251\s*,\s*235/.test(last), "quy tac cuoi: " + last.slice(0, 120));
  check("sidebar-quy-tac-thang-chu-muc", /color\s*:\s*var\(--ink\)/.test(last), "quy tac cuoi: " + last.slice(0, 120));
  check("sidebar-khong-con-nen-trong-suot", plainRules.every(function (r) { return r.indexOf("transparent") < 0; }), "cac quy tac: " + plainRules.join(" || ").slice(0, 200));

  // ---- (2) Nut menu tren DOM + mau nen tinh ----
  var btns = qa(".app-sidebar .home-navbtn");
  check("sidebar-du-nut-menu", btns.length >= 7, "nut=" + btns.length + " [" + btns.map(function (b) { return norm(b.textContent); }).join(" / ") + "]");
  check("sidebar-moi-nut-co-chu", btns.length > 0 && btns.every(function (b) { return norm(b.textContent).length > 0; }));
  var unselected = btns.filter(function (b) { return !b.classList.contains("on"); });
  check("sidebar-co-nut-chua-chon", unselected.length >= 6, "chua chon=" + unselected.length);
  function isLightCream(bg) {
    var m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(bg || "");
    if (!m) return false;
    return (+m[1]) > 240 && (+m[2]) > 240 && (+m[3]) > 200;
  }
  var comp = unselected.map(function (b) { return w.getComputedStyle(b).backgroundColor; });
  check("sidebar-nut-chua-chon-nen-kem-tinh", unselected.length > 0 && comp.every(isLightCream), "computed=[" + comp.join(" | ") + "]");

  // ---- (3) Muc dang chon van nen vang (khong lam hong cai dang tot) ----
  var onRule = /\.app-sidebar\s+\.home-navbtn\.on\{([^}]*)\}/.exec(styleTxt);
  check("sidebar-muc-chon-van-nen-vang", !!onRule && /var\(--amber\)/.test(onRule[1]), onRule ? onRule[1].slice(0, 80) : "thieu quy tac .on");
  var onBtn = btns.filter(function (b) { return b.classList.contains("on"); });
  check("sidebar-co-1-muc-dang-chon", onBtn.length === 1, "on=" + onBtn.length + " [" + onBtn.map(function (b) { return norm(b.textContent); }).join(",") + "]");

  console.log("V117B_SIDEBAR_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
