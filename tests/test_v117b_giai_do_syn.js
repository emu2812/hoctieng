/* Probe v117b L2 — Giai Do chap nhan bien the dung nghia.
   Ca da bao: cau "A ______ bike costs much less." (dap an chuan
   "secondhand", vi "do cu da qua su dung"), go "used" bi cham SAI va
   mat 1 tim. Nguyen nhan goc: acceptFn chi xay bang byVi tu 30 tu cua
   luot choi. Sua: bang dong nghia tu TOAN BO kho cua track (G71.pool)
   + bang bien soan mo rong (secondhand<->used, happy<->glad,
   journey<->trip).
   Kiem: (1) LOGIC.submit that — "used" cho cau secondhand duoc tinh
   dung qua dong nghia, khong mat tim, +10; (2) cac ca cu van dung
   (guide/guidebook, trip/excursion, ca hai chieu) + cap moi
   (journey/trip, glad/happy); (3) van SAI khi gan dung chinh ta /
   khac nghia (sleep/slept, banana/apple, secondhand/old);
   (4) acceptFn THAT (G71GiaiDo._acceptFn, xay tu toan bo kho) — tim
   2 tu trong pool co cung nghia Viet thi chap nhan cheo, tu khac
   nghia thi tu choi; "used" duoc chap nhan cho cau secondhand.
   Chay (can canvas nhu test_v117_giai_do.js):
   NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117b_giai_do_syn.js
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
function ev(expr) { return w.eval(expr); }
// Moi cau hoi mot state moi (submit xong chuyen phase "feedback") — mau test_v117_giai_do.js.
function submitOnce(answer, given, track, acceptFn) {
  const st = ev("G71GiaiDo.logic.createState([{answer:" + JSON.stringify(answer) + ",w:" + JSON.stringify(answer) + ",display:" + JSON.stringify(answer) + ",type:'meaning',vi:'x'}])");
  const r = ev("G71GiaiDo.logic.submit")(st, given, track || "en", acceptFn);
  return { r: r, st: st };
}

(async function () {
  // ---- (1) Ca da bao: "used" cho cau secondhand ----
  var t1 = submitOnce("secondhand", "used");
  check("used-cho-secondhand-dung", t1.r.correct === true && t1.r.viaSynonym === true, JSON.stringify(t1.r));
  check("used-cho-secondhand-khong-mat-tim", t1.st.hearts === 3 && t1.st.score === 10, "hearts=" + t1.st.hearts + " score=" + t1.st.score);
  var t1b = submitOnce("used", "secondhand");
  check("secondhand-cho-used-dung", t1b.r.correct === true, "chieu nguoc cung dung");

  // ---- (2) Cac ca cu van dung + cap moi ----
  check("guide-cho-guidebook-dung", submitOnce("guidebook", "guide").r.correct === true);
  check("guidebook-cho-guide-dung", submitOnce("guide", "guidebook").r.correct === true);
  check("trip-cho-excursion-dung", submitOnce("excursion", "trip").r.correct === true);
  check("excursion-cho-trip-dung", submitOnce("trip", "excursion").r.correct === true);
  check("journey-cho-trip-dung", submitOnce("trip", "journey").r.correct === true);
  check("glad-cho-happy-dung", submitOnce("happy", "glad").r.correct === true);

  // ---- (3) Van SAI: gan dung chinh ta / khac nghia ----
  check("slept-cho-sleep-sai", submitOnce("sleep", "slept").r.correct === false, "gan dung chinh ta khong tinh dung");
  check("apple-cho-banana-sai", submitOnce("banana", "apple").r.correct === false, "khac nghia khong tinh dung");
  check("old-cho-secondhand-sai", submitOnce("secondhand", "old").r.correct === false, "old khong phai dong nghia cua secondhand");

  // ---- (4) acceptFn THAT dung toan bo kho ----
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  try { ev("G71GiaiDo.start()"); } catch (e) { console.log("START_ERR " + e.message); }
  await sleep(100);
  var hasFn = ev("typeof G71GiaiDo._acceptFn");
  check("acceptFn-duoc-mo-ra", hasFn === "function", "typeof=" + hasFn);
  if (hasFn === "function") {
    // Tim 2 tu trong pool co cung nghia Viet (that, khong doan truoc).
    var pair = ev("(function(){var p=G71.pool();var by={};for(var i=0;i<p.length;i++){var k=String(p[i].vi||'').trim();if(!k)continue;(by[k]=by[k]||[]).push(p[i]);}var ks=Object.keys(by);for(var j=0;j<ks.length;j++){var a=by[ks[j]];var ws={};a.forEach(function(x){ws[(x.type||x.w)]=1;});var names=Object.keys(ws);if(names.length>=2)return {vi:ks[j],a:names[0],b:names[1]};}return null;})()");
    check("tim-duoc-cap-cung-nghia-trong-kho", !!pair && !!pair.a && !!pair.b, JSON.stringify(pair));
    if (pair) {
      var okCross = ev("G71GiaiDo._acceptFn('" + pair.b.replace(/'/g, "\\'") + "','" + pair.a.replace(/'/g, "\\'") + "',{vi:'" + pair.vi.replace(/'/g, "\\'") + "'})");
      check("acceptFn-chap-nhan-cheo-cung-nghia", okCross === true, "a=" + pair.a + " b=" + pair.b + " vi=" + pair.vi);
      var okUsed = ev("G71GiaiDo._acceptFn('used','secondhand',{vi:'đồ cũ đã qua sử dụng'})");
      check("acceptFn-used-khong-phai-tu-kho", okUsed === false, "used khong phai the tu vung nen acceptFn (co che kho) tu choi — ca nay do bang bien soan SYN_PAIRS chap nhan, da kiem o muc (1)");
      var okDiff = ev("G71GiaiDo._acceptFn('apple','banana',{vi:'chuối'})");
      check("acceptFn-tu-choi-khac-nghia", okDiff === false, "apple-cho-banana=" + okDiff);
    }
  }

  // ---- Du lieu: the "eight" da doi cau vi du ----
  check("data-eight-cau-moi", contentNewSrc.indexOf("We have eight chairs in the classroom.") >= 0);
  check("data-eight-cau-cu-da-bo", contentNewSrc.indexOf("I sleep for eight hours at night.") < 0, "cau cu gay nham lan voi the sleep da bo");
  check("data-sleep-giu-cau-cu", contentSrc.indexOf("I sleep for eight hours.") >= 0, "the sleep giu nguyen cau dung cua no");

  console.log("V117B_GIAI_DO_SYN_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
