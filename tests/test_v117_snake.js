/* Probe v117 P5d — Rồng và rắn đan xen, chức năng như nhau (Bùi chốt 19:11 08/11).
   - Helper chung heroMascot(kind, seed, cls): 'dragon'/'snake'/'pair'/'alt'
     (alt luân phiên ỔN ĐỊNH theo seed — cùng seed luôn ra cùng con).
   - Màn trống Ôn tập dùng rắn, màn trống Thi/Đánh giá mức độ dùng rồng.
   - Cặp rồng+rắn ở trang chủ (đã có) và thẻ Lộ trình riêng.
   - Rắn vẽ lại to rõ: thân cuộn 3 vòng + đầu ngẩng + lưỡi chẻ (không lẫn rồng).
   - Rắn vào game Rồng Lửa làm bạn đồng hành (Rắn Lửa, vùng 5).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117_snake.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const rongLuaSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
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
function countOcc(hay, needle) { return hay.split(needle).length - 1; }
const d = w.document;
function ev(expr) { return w.eval(expr); }

(async function () {
  // ---- Helper heroMascot ----
  check("snake-helper-exists", ev("typeof heroMascot") === "function");
  check("snake-hero-dragon", ev("heroMascot('dragon')").indexOf("msc-dragon") >= 0 && ev("heroMascot('dragon')").indexOf("msc-snake") < 0);
  check("snake-hero-snake", ev("heroMascot('snake')").indexOf("msc-snake") >= 0 && ev("heroMascot('snake')").indexOf("msc-dragon") < 0);
  check("snake-hero-pair", (function () { const h = ev("heroMascot('pair')"); return h.indexOf("msc-dragon") >= 0 && h.indexOf("msc-snake") >= 0; })(), "pair co ca rong + ran");
  check("snake-hero-alt-stable", (function () {
    const a1 = ev("heroMascot('alt','Lộ trình riêng')");
    const a2 = ev("heroMascot('alt','Lộ trình riêng')");
    const b = ev("heroMascot('alt','Ôn tập')");
    return a1 === a2 && (a1.indexOf("msc-dragon") >= 0 || a1.indexOf("msc-snake") >= 0);
  })(), "cung seed luon ra cung con (khong nhay moi lan render)");
  check("snake-hero-alt-varies", (function () {
    const seen = {};
    ["A", "B", "C", "D", "E", "F", "G", "H"].forEach(function (s) { seen[ev("heroMascot('alt','" + s + "')")] = 1; });
    return Object.keys(seen).length === 2;
  })(), "seed khac nhau thi co ca rong lan ran (dan xen that)");

  // ---- Ký hiệu rắn vẽ lại: to rõ, nhận ra ngay ----
  const sym = htmlSrc.slice(htmlSrc.indexOf('<symbol id="msc-snake"'), htmlSrc.indexOf("</symbol>", htmlSrc.indexOf('<symbol id="msc-snake"')));
  check("snake-symbol-coils", (sym.match(/<ellipse/g) || []).length >= 3, "3 vong than cuon, ellipses=" + (sym.match(/<ellipse/g) || []).length);
  check("snake-symbol-tongue", sym.indexOf("#FF6B4A") >= 0 && sym.indexOf("M103 30 L116 30") >= 0, "luoi che dai mau cam do");
  check("snake-symbol-no-wings", sym.indexOf("cánh") < 0 && (sym.match(/#FF6B4A/g) || []).length <= 1, "ran khong co canh/sung nhu rong");
  check("snake-symbol-bigger-viewbox", sym.indexOf('viewBox="0 0 120 90"') >= 0);

  // ---- Đan xen ở các màn (mức nguồn) ----
  check("snake-review-snake", countOcc(htmlSrc, 'heroMascot("snake")') === 13, "13 man trong On tap dung ran (v170 V7: +2 the rong khach moi TC/TP; SUA 10/12 v289: +2 man review t5 — viewReviewT5 co 2 heroMascot(\"snake\"); SUA 13/12 v299 E5: +3 hero ran On tap rong TC/TP/T5 — nguoi hoc cu, nut Hoc tiep buoc ke tiep), n=" + countOcc(htmlSrc, 'heroMascot("snake")'));
  check("snake-exam-dragon", countOcc(htmlSrc, 'heroMascot("dragon")') === 2, "2 man trong Thi dung rong, n=" + countOcc(htmlSrc, 'heroMascot("dragon")'));
  check("snake-guide-alt", htmlSrc.indexOf('heroMascot("alt", o.title, "duo-guide masc-bob")') >= 0, "nut huong dan luan phien on dinh theo tieu de");
  check("snake-no-fixed-roles", htmlSrc.indexOf('<svg class="dragon sm masc-bob"') < 0 && htmlSrc.indexOf('<svg class="snake sm masc-bob"') < 0, "khong con svg linh vat cung nhac le");

  // ---- Màn trống thật trên render: Ôn tập EN (rắn) vs Thi EN (rồng) ----
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='en'; state.hard={}; saveState(); render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };
  await go("go('review')");
  check("snake-review-render", (function () {
    const use = d.querySelector("#app svg.snake use");
    return !!use && (use.getAttribute("href") || "").indexOf("msc-snake") >= 0;
  })(), "man trong On tap hien ran");
  await go("go('mine')");
  check("snake-exam-render", (function () {
    const use = d.querySelector("#mineLevel svg.dragon use");
    return !!use && (use.getAttribute("href") || "").indexOf("msc-dragon") >= 0;
  })(), "man trong Danh gia muc do hien rong");
  await go("go('home')");
  check("snake-home-pair", (function () {
    const uses = Array.prototype.slice.call(d.querySelectorAll("#app .mascots svg use")).map(function (u) { return u.getAttribute("href"); });
    return uses.indexOf("#msc-dragon") >= 0 && uses.indexOf("#msc-snake") >= 0;
  })(), "trang chu hien ca cap rong + ran");

  // ---- Rắn trong game Rồng Lửa ----
  check("snake-in-game-companion", rongLuaSrc.indexOf('id: "snake"') >= 0 && rongLuaSrc.indexOf("Rắn Lửa") >= 0);
  check("snake-in-game-draw", rongLuaSrc.indexOf("drawSnakeCompanion") >= 0 && rongLuaSrc.indexOf('__comps.indexOf("snake")') >= 0, "ran ve canh rong khi da mo");

  console.log("V117_SNAKE_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
