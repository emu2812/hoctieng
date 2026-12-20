/* Probe v117 P3 — Vá 2 lỗi game Giải Đố (từ kiểm render v116).
   (a) Chấm khớp chính xác quá khắt khe: gõ "guide" mà đáp án là
   "guidebook", "trip" mà đáp án là "excursion" vẫn tính sai. Sửa: bảng
   đồng nghĩa biên soạn 2 chiều + chấp nhận từ trong kho có nghĩa Việt
   y hệt (acceptFn) + gợi ý độ dài + chữ cái đầu khi ra câu; sửa câu
   "I sleep for eight hours" (thẻ "eight" đổi sang câu khác).
   (b) Nút "?" rời game mất ván. Sửa: mở hộp thoại tại chỗ, không rời
   game, không mất ván.
   Chạy (cần canvas thật để game vẽ câu hỏi): NODE_PATH=/home/hatch/workspace/tools/canvas-check/node_modules:/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117_giai_do.js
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
const giaiDoSrc = fs.readFileSync(BASE + "/ielts-rebuild/g71_giai_do.js", "utf8");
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
function ev(expr) { return w.eval(expr); }
// Mỗi câu hỏi một state mới (submit xong chuyển phase "feedback").
function submitOnce(answer, given, track, acceptFn) {
  const st = ev("G71GiaiDo.logic.createState([{answer:" + JSON.stringify(answer) + ",w:" + JSON.stringify(answer) + ",display:" + JSON.stringify(answer) + ",type:'meaning',vi:'x'}])");
  const r = ev("G71GiaiDo.logic.submit")(st, given, track || "en", acceptFn);
  return { r: r, st: st };
}

(async function () {
  // ---- (a1) Đồng nghĩa 2 chiều từ bảng biên soạn ----
  check("gd-syn-guidebook-guide", submitOnce("guidebook", "guide").r.correct === true && submitOnce("guidebook", "guide").r.viaSynonym === true);
  check("gd-syn-guide-guidebook", submitOnce("guide", "guidebook").r.correct === true, "chieu nguoc cung dung");
  check("gd-syn-excursion-trip", submitOnce("excursion", "trip").r.correct === true);
  check("gd-syn-trip-excursion", submitOnce("trip", "excursion").r.correct === true, "chieu nguoc cung dung");
  check("gd-syn-sleep-slept-no", submitOnce("sleep", "slept").r.correct === false, "gan dung chinh ta khong tinh dung");
  check("gd-syn-banana-apple-no", submitOnce("banana", "apple").r.correct === false, "khac nghia khong tinh dung");
  check("gd-syn-hearts", (function () { const t = submitOnce("guidebook", "guide"); return t.st.hearts === 3 && t.st.score === 10; })(), "dung nho dong nghia khong mat tim, +10");
  // ---- (a2) acceptFn: từ trong kho có nghĩa Việt y hệt ----
  const acc = function (given, want, qq) { return given === "joyful" && want === "happy"; };
  check("gd-acceptfn-same-vi", submitOnce("happy", "joyful", "en", acc).r.correct === true);
  check("gd-acceptfn-other-no", submitOnce("happy", "sad", "en", acc).r.correct === false);
  // ---- (a3) Gợi ý độ dài + chữ đầu khi ra câu (nguồn + render) ----
  check("src-hint-text", giaiDoSrc.indexOf("Gợi ý:") >= 0 && giaiDoSrc.indexOf("chữ cái") >= 0 && giaiDoSrc.indexOf("bắt đầu bằng") >= 0);
  // ---- (a4) Câu "eight" đã sửa: không còn câu ví dụ trùng với "sleep" ----
  check("data-eight-new-ex", contentNewSrc.indexOf("We have eight chairs in the classroom.") >= 0);
  check("data-eight-old-gone", contentNewSrc.indexOf("I sleep for eight hours at night.") < 0, "cau cu gay nham lan voi the sleep da bo");
  check("data-sleep-kept", contentSrc.indexOf("I sleep for eight hours.") >= 0, "the sleep giu nguyen cau dung cua no");

  // ---- (b) Nút "?" mở hộp tại chỗ, không mất ván ----
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='en'; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  ev("G71GiaiDo.start()");
  await sleep(80);
  check("gd-stage-open", !!q("#g71Stage"), "game mo san khau");
  const stBefore = ev("G71GiaiDo._st");
  check("gd-state-alive", !!stBefore && stBefore.phase === "ask" && stBefore.hearts === 3);
  const hintTxt = norm((q("#gdHint") || {}).textContent);
  check("gd-hint-on-screen", hintTxt.indexOf("Gợi ý:") >= 0 && hintTxt.indexOf("chữ cái") >= 0 && hintTxt.indexOf("bắt đầu bằng") >= 0, hintTxt);
  const helpBtn = q("#g71Help");
  check("gd-help-btn", !!helpBtn);
  if (helpBtn) helpBtn.click();
  await sleep(40);
  check("gd-helpbox-opens", !!q("#g71HelpBox"), "hop thoai mo tai cho");
  check("gd-stage-still-there", !!q("#g71Stage"), "san khau van con — khong roi game");
  check("gd-helpbox-inside-wrap", !!q("#g71CanvasWrap #g71HelpBox"), "hop nam trong khung canvas, khong phu thanh tieu de");
  check("gd-state-kept", ev("G71GiaiDo._st") === stBefore && ev("G71GiaiDo._st").phase === "ask" && ev("G71GiaiDo._st").hearts === 3, "van dang choi, khong mat tim");
  check("gd-helpbox-has-close", !!q("#g71HelpClose") && !!q("#g71HelpFull"));
  const closeBtn = q("#g71HelpClose");
  if (closeBtn) closeBtn.click();
  await sleep(40);
  check("gd-helpbox-closes", !q("#g71HelpBox"), "nut Dong do hop, quay lai game");
  check("gd-stage-after-close", !!q("#g71Stage") && ev("G71GiaiDo._st").phase === "ask", "van tiep tuc choi sau khi dong hop");

  console.log("V117_GIAI_DO_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
