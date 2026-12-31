/* Probe v117 P2 — Nghe chép chính tả bằng video (Bùi lệnh 18:53 08/11).
   Harness chép theo test_ui_home_workspace.js: jsdom + eval config.js,
   content.js, content-new.js, inline index.html, 6 file g71_*.js.
   Assert theo THIẾT KẾ (tham chiếu 5 ảnh Parroto: video trái, bản chép
   phải từng câu + dịch, từng từ kèm phiên âm, tự động dừng, ghi âm/phát
   lại, ẩn/hiện bản chép, chế độ luyện điền từ còn thiếu):
   - Workspace VOA vẫn đủ 3 cột, breadcrumb, 11 câu, nút Bắt đầu/Phát lại. (SUA 07/12 v286: 12->11 theo transcript VOA moi, QD-0612-23)
   - Dải từ kèm IPA dưới video cho câu hiện tại (Welcome /ˈwelkəm/ …);
     từ không có trong bảng thì hiện trơn, không đoán.
   - Chế độ LUYỆN: câu có ô trống để điền từ còn thiếu (câu 1: 3 ô),
     chip từ gợi ý, chấm đúng/sai từng ô, ghi rõ từ chưa đúng.
   - Nút tự động dừng sau mỗi câu (mặc định Bật); nút ghi âm/phát lại
     (ghi âm cần mic thật — jsdom chỉ kiểm nút + hàm wsRecToggle tồn tại).
   - Video dạy chưa có phụ đề thật: ghi rõ "Chưa có bài tập — đang chờ
     phụ đề thật."; khung workspace dùng chung theo video key.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117_video_dictation.js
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

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  const go = async function (expr) { try { w.eval(expr); } catch (e) { console.log("GO_ERR " + expr + " " + e.message); } await sleep(60); };

  // ---- Khung dùng chung theo video key ----
  check("ws-data-default-voa", (function () { const r = ev("workspaceData()"); return r && r.lines.length === 11 && r.key === "voa-break-the-news" && r.trackName === "IELTS"; })()); /* SUA 07/12 v286: 12->11 theo transcript VOA moi (QD-0612-23) */
  check("ws-data-key-param", (function () { const r = ev("workspaceData({wsVideoKey:'voa-break-the-news'})"); return r && r.lines.length === 11; })()); /* SUA 07/12 v286: 12->11 theo transcript VOA moi */
  check("ws-data-no-lines-empty", (function () { const r = ev("workspaceData({wsVideoKey:'khong-co-video-nay'})"); return r && r.lines.length === 0; })(), "video chua co phu de that thi lines rong (khong bia)");
  check("ws-gap-blanks-s1", (function () { const g = ev("wsGapBlanks('Welcome to English in a Minute.')"); return g.length === 3 && g.map(function (x) { return x.word; }).join(",") === "Welcome,English,Minute"; })(), "cau 1 co 3 tu de dien");
  check("ws-gap-blanks-short", (function () { const g = ev("wsGapBlanks('What is it?')"); return g.length === 0; })(), "cau ngan khong co tu de dien");

  // ---- Mở workspace ----
  await go("openLesson({type:'workspace'})");
  check("ws-open", ev("curLesson") !== null && ev("curLesson.type") === "workspace");
  const bc = norm((q("#wsBreadcrumb") || {}).textContent);
  check("ws-breadcrumb", bc.indexOf("IELTS") >= 0 && bc.indexOf("Video giải trí") >= 0 && bc.indexOf("Break the News") >= 0 && bc.indexOf("Nghe chép") >= 0, bc);
  check("ws-3-cols", qa(".ws-grid .ws-col").length === 3, "n=" + qa(".ws-grid .ws-col").length);
  check("ws-trans-11", qa("#wsTransBody ol li").length === 11, "n=" + qa("#wsTransBody ol li").length); /* SUA 07/12 v286: 12->11 theo transcript VOA moi */
  check("ws-start-replay", !!q("#wsStart") && !!q("#wsReplay"));

  // ---- Dải từ kèm IPA dưới video ----
  const wsTxt = norm((q("#wsWords") || {}).textContent);
  check("ws-ipa-strip", wsTxt.indexOf("Welcome") >= 0 && wsTxt.indexOf("ˈwelkəm") >= 0 && wsTxt.indexOf("ˈɪŋglɪʃ") >= 0 && wsTxt.indexOf("ˈmɪnɪt") >= 0, wsTxt.slice(0, 160)); /* SUA 30/12 v330 PR-SYS WS-31: VOA mac dinh khung My — strip dung WS_IPA (g thuong U+0067), khong phai WS_IPA_GB (ɡ U+0261) */
  check("ws-ipa-note", norm((q("#wsMediaCol") || {}).textContent).indexOf("chỉ ghi phiên âm đã chắc chắn") >= 0);

  // ---- Nút tự động dừng + ghi âm ----
  check("ws-autostop-btn", !!q("#wsAutoStopBtn") && norm(q("#wsAutoStopBtn").textContent).indexOf("Bật") >= 0);
  check("ws-autostop-limit-note", norm((q("#wsExCol") || {}).textContent).indexOf("không dừng thật được trên video") >= 0, "ghi ro gioi han iframe YouTube");
  check("ws-rec-btn", !!q("#wsRec") && norm(q("#wsRec").textContent).indexOf("Ghi âm") >= 0);
  check("ws-rec-fn", ev("typeof wsRecToggle") === "function");

  // ---- Chế độ LUYỆN: điền từ còn thiếu ----
  const gapBtn = qa("[data-wsmode]").filter(function (b) { return b.dataset.wsmode === "gap"; })[0];
  check("ws-mode-btns", qa("[data-wsmode]").length === 2, "n=" + qa("[data-wsmode]").length);
  if (gapBtn) gapBtn.click();
  await sleep(40);
  check("ws-gap-inputs", qa(".ws-gap").length === 3, "cau 1 co 3 o trong, n=" + qa(".ws-gap").length);
  check("ws-gap-chips", qa(".ws-gapchip").length === 3, "n=" + qa(".ws-gapchip").length);
  check("ws-gap-no-dict-input", !q("#wsInp"), "che do luyen khong co o go ca cau");
  // Điền đúng hết -> chấm đúng
  const ins = qa(".ws-gap");
  const words = ["Welcome", "English", "Minute"];
  ins.forEach(function (inp, i) { inp.value = words[i]; });
  const ck = q("#wsCheck");
  if (ck) ck.click();
  await sleep(40);
  check("ws-gap-all-correct", norm((q("#wsResult") || {}).textContent).indexOf("đúng 3/3") >= 0, norm((q("#wsResult") || {}).textContent));
  // Điền sai 1 từ -> ghi rõ từ chưa đúng
  const gapBtn2 = qa("[data-wsmode]").filter(function (b) { return b.dataset.wsmode === "gap"; })[0];
  if (gapBtn2) gapBtn2.click();
  await sleep(40);
  const ins2 = qa(".ws-gap");
  ins2.forEach(function (inp, i) { inp.value = (i === 1) ? "Spanish" : words[i]; });
  const ck2 = q("#wsCheck");
  if (ck2) ck2.click();
  await sleep(40);
  const res2 = norm((q("#wsResult") || {}).textContent);
  check("ws-gap-one-wrong", res2.indexOf("đúng 2/3") >= 0 && res2.indexOf("English") >= 0, res2);
  // Chip gợi ý điền vào ô trống đầu tiên
  const ins3 = qa(".ws-gap");
  ins3.forEach(function (inp) { inp.value = ""; });
  const chip0 = qa(".ws-gapchip")[0];
  if (chip0) chip0.click();
  await sleep(30);
  check("ws-gap-chip-fills", ins3.length && ins3[0].value === "Welcome", ins3.length ? ins3[0].value : "no-input");

  // ---- Về chế độ nghe chép cả câu: hành vi cũ còn nguyên ----
  // (reset trạng thái thử của câu 1 — lúc nãy đã thử sai 1 lần ở chế độ Luyện,
  // nên không reset thì đáp án đúng sẽ tính là "làm lại", đúng luật SRS)
  ev("curLesson.wsTried = {}; curLesson.wsRes = {}; curLesson.wsGapRes = {}; curLesson.wsGapMiss = {}; render();");
  await sleep(40);
  const dictBtn = qa("[data-wsmode]").filter(function (b) { return b.dataset.wsmode === "dict"; })[0];
  if (dictBtn) dictBtn.click();
  await sleep(40);
  check("ws-dict-input-back", !!q("#wsInp"));
  const inp2 = q("#wsInp");
  if (inp2) inp2.value = "Welcome to English in a Minute.";
  const ck3 = q("#wsCheck");
  if (ck3) ck3.click();
  await sleep(40);
  check("ws-dict-correct", norm((q("#wsResult") || {}).textContent).indexOf("Đúng ngay lần đầu") >= 0, norm((q("#wsResult") || {}).textContent));

  // ---- Video dạy chưa có phụ đề thật (SUA 13/12 v300 N7: bo dong trong lap duoi
  // moi video day — videoFormatStatusHTML(kind:'day') nay tra ve rong) ----
  check("ws-day-video-line (SUA 13/12 v300 N7: khong con dong trong 'Chưa có bài tập — đang chờ phụ đề thật.' duoi moi video day)", ev("videoFormatStatusHTML({key:'x-day',kind:'day'})") === "");
  check("ws-ent-no-lines-empty", ev("videoFormatStatusHTML({key:'x-ent',kind:'giaitri'})") === "", "video giai tri khong dong thi rong (nhan chung o dau the)");

  await go("go('home')");
  console.log("V117_VIDEO_DICT_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
