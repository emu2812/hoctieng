/* Probe v312 GĐ2-3: khối Ôn nhanh đầu trang Bắt đầu (D5) + nhắc sáng (D4, route deep-link, dừng sau ~7 ngày im lặng).
   C1 khối N>0 (đủ 4 số thật, thứ bậc D5: flashcard trước "Học tiếp") | C2 N=0 thu 1 dòng ("Đã ôn hết ✓", "Học tiếp" chính) |
   C3 bấm khối mở thẳng phiên Flashcard GĐ2-2 (curLesson.type === "flashcardSession", hàng đợi của track đang học) |
   C4 đổi track đổi khối + đổi N theo | C5 giờ nhắc mặc định 07:00 | C6 route deep-link #flashcard mở đúng phiên |
   C7 nhắc sáng: tiêu đề streak + số từ tới hạn theo track, dừng sau ~7 ngày im lặng | C8 nhắc tại chỗ gắn deep-link.
   Phím 1–4: KHÔNG test ở đây — kiểm bằng grep + probe CDP cho thấy phiên GĐ2-2 CHƯA có handler phím nào
   (renderFcQuestion chỉ nối [data-fco] onclick; toàn cây không có keydown nào cho phiên flashcard).
   Brief GĐ2-3 ghi "phiên GĐ2-2 đã có" là SAI — đây là thiếu sót của GĐ2-2, không do GĐ2-3 gây ra,
   worker không tự sửa core; đã báo coordinator quyết (xem REPORT GĐ2-3 §6).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v312_home_remind.js
   Không đẩy live. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function ev(w, expr) { return w.eval(expr); }
function txt(w, sel) { const el = q(w, sel); return el ? (el.textContent || "") : ""; }

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
let evalOk = true, evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalOk = false; evalErr = e.message; }
check("app + 4 file g71 nạp được (eval sạch)", evalOk, evalErr);
if (!evalOk) { console.log("TONG V312-HOME-REMIND: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

const T = ev(w, "todayStr()");
function daysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
const Y = daysAgo(1);

function resetState() {
  ev(w, "state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.cards={}; state.hard={}; state.zhHard={}; state.tcHard=[]; state.tpHard=[]; state.t5Hard=[]; state.checkin={}; state.fcDay=undefined; state.fcMuted=false; state.pos={}; state.zhPos={}; state.xp=50; state.push={enabled:false,time:'07:00',types:{srs:true,path:true,checkin:true},permission:'default',subscribed:false,serverSynced:false,lastLocalDay:'',lastActiveDay:''}; saveState(); curLesson=null; go('home');");
}
function seedStreak2() {
  ev(w, "state.checkin={}; state.checkin['" + T + "']=true; state.checkin['" + Y + "']=true; saveState();");
}
function seedDueEn(n) {
  const o = {};
  for (let i = 0; i < n; i++) o["s0:" + i] = { box: 1, due: T };
  ev(w, "state.cards=" + JSON.stringify(o) + "; saveState();");
}
function goHome() { ev(w, "curLesson=null; go('home');"); }
function blockText() { return txt(w, "#homeFlashcardBlock"); }
function blockBeforeNextBtn() {
  const html = w.document.getElementById("app").innerHTML;
  return html.indexOf('id="homeFlashcardBlock"') >= 0 && html.indexOf('id="homeFlashcardBlock"') < html.indexOf('id="nextBtn"');
}
function nextBtnBeforeBlock() {
  const html = w.document.getElementById("app").innerHTML;
  return html.indexOf('id="nextBtn"') >= 0 && html.indexOf('id="nextBtn"') < html.indexOf('id="homeFlashcardBlock"');
}

/* ---- C1: khối N>0 EN — đủ 4 số thật, thứ bậc D5 ---- */
resetState(); seedStreak2(); seedDueEn(3); goHome();
check("C1 khối flashcard hiện ở trang Bắt đầu khi N>0 (EN, 3 thẻ tới hạn)", !!q(w, "#homeFlashcardBlock") && !!q(w, "#homeFlashcardBtn"));
check("C1 khối ghi đúng số từ phiên thật (3 due + 5 mới = 8 từ, ~3 phút — không ghi cứng 15)",
  blockText().indexOf("8 từ") >= 0 && blockText().indexOf("~3 phút") >= 0, blockText().replace(/\s+/g, " ").slice(0, 120));
check("C1 khối ghi đúng streak thật (🔥 2 ngày, từ state.checkin hôm nay + hôm qua)",
  blockText().indexOf("🔥 2 ngày") >= 0, blockText().replace(/\s+/g, " ").slice(0, 120));
check("C1 khối ghi đúng số từ tới hạn thật (Còn 3 từ tới hạn)",
  blockText().indexOf("Còn 3 từ tới hạn") >= 0, blockText().replace(/\s+/g, " ").slice(0, 120));
check("C1 thứ bậc D5: khối flashcard đứng TRƯỚC nút Học tiếp (#nextBtn)",
  blockBeforeNextBtn());
check("C1 nút khối cao ≥44px (inline min-height:56px)",
  (function () { const b = q(w, "#homeFlashcardBtn"); return b && (b.getAttribute("style") || "").indexOf("min-height:56px") >= 0; })() === true);

/* ---- C3: bấm khối mở thẳng phiên Flashcard GĐ2-2 ---- */
check("C3 bấm khối mở thẳng phiên flashcardSession (không mở phiên khác)",
  (function () { q(w, "#homeFlashcardBtn").click(); return ev(w, "curLesson && curLesson.type") === "flashcardSession"; })() === true);
check("C3 phiên mở ra là phiên của track đang học (fc.track=en, hàng đợi toàn thẻ EN)",
  ev(w, "curLesson.fc && curLesson.fc.track") === "en"
  && ev(w, "curLesson.fc.queue.every(function(i){return i.bank==='en';})") === true);
check("C3 phiên có đúng 8 câu (3 due + 5 mới); màn đầu là thẻ học (từ mới, 0 lựa chọn) hoặc câu hỏi 4 lựa chọn (từ đến hạn) — v314 đổi theo thiết kế, không phải hồi quy",
  (function () {
    if (ev(w, "curLesson.fc.distinctTotal") !== 8) return false;
    if (q(w, "#fcStudyGotBtn")) { /* v314: màn đầu là thẻ học cho từ mới */
      if (qa(w, "[data-fco]").length !== 0) return false; /* thẻ học: 0 lựa chọn */
      q(w, "#fcStudyGotBtn").click(); /* qua thẻ học → câu hỏi cùng từ */
      return qa(w, "[data-fco]").length === 4 && ev(w, "curLesson.fc.distinctTotal") === 8 && ev(w, "curLesson.fc.distinctDone") === 0; /* thẻ học không tính vào 15 câu */
    }
    return qa(w, "[data-fco]").length === 4;
  })() === true);
goHome();

/* ---- C2: N=0 — thu 1 dòng, Học tiếp làm chính ---- */
resetState(); seedStreak2(); goHome();
check("C2 N=0: khối thu thành 1 dòng 'Đã ôn hết ✓' (không còn 'Ôn nhanh')",
  blockText().indexOf("Đã ôn hết") >= 0 && blockText().indexOf("Ôn nhanh") < 0, blockText().replace(/\s+/g, " ").slice(0, 80));
check("C2 thứ bậc D5: N=0 thì nút Học tiếp (#nextBtn) đứng TRƯỚC khối flashcard",
  nextBtnBeforeBlock());
check("C2 nút 1 dòng cao ≥44px (inline min-height:44px)",
  (function () { const b = q(w, "#homeFlashcardBtn"); return b && (b.getAttribute("style") || "").indexOf("min-height:44px") >= 0; })() === true);
check("C2 bấm dòng 'Đã ôn hết' vẫn mở phiên (5 từ mới — chưa học từ nào)",
  (function () { q(w, "#homeFlashcardBtn").click(); return ev(w, "curLesson && curLesson.type") === "flashcardSession" && ev(w, "curLesson.fc && curLesson.fc.distinctTotal") === 5 && ev(w, "curLesson.fc.queue.every(function(i){return i.fresh===true;})") === true; })() === true);
goHome();

/* ---- C4: đổi track đổi khối + đổi N theo (nút chuyển track thật) ---- */
resetState(); seedStreak2(); seedDueEn(3); /* seedDueEn GHI DE state.cards nen phai seed TC SAU (loi test lan 1: seed TC truoc roi bi xoa) */
ev(w, "state.cards['tc:v381:0']={box:1,due:'" + T + "'}; state.cards['tc:v381:1']={box:1,due:'" + T + "'}; saveState();");
goHome();
check("C4 EN: khối ghi 'Còn 3 từ tới hạn' trước khi đổi track",
  blockText().indexOf("Còn 3 từ tới hạn") >= 0, blockText().replace(/\s+/g, " ").slice(0, 100));
check("C4 bấm nút chuyển track thật sang TC đổi khối theo (Còn 2 từ tới hạn)",
  (function () { const b = q(w, '[data-track-switch="tc"]'); if (!b) return false; b.click(); return ev(w, "state.track") === "tc" && txt(w, "#homeFlashcardBlock").indexOf("Còn 2 từ tới hạn") >= 0; })() === true,
  txt(w, "#homeFlashcardBlock").replace(/\s+/g, " ").slice(0, 100));
check("C4 bấm khối ở track TC mở phiên TC (hàng đợi toàn thẻ TC, có tc:v381:0)",
  (function () { q(w, "#homeFlashcardBtn").click(); return ev(w, "curLesson && curLesson.type") === "flashcardSession" && ev(w, "curLesson.fc.track") === "tc" && ev(w, "curLesson.fc.queue.some(function(i){return i.key==='tc:v381:0';})") === true; })() === true);
goHome();
check("C4 đổi lại EN: khối trở về 'Còn 3 từ tới hạn'",
  (function () { const b = q(w, '[data-track-switch="en"]'); if (!b) return false; b.click(); return ev(w, "state.track") === "en" && txt(w, "#homeFlashcardBlock").indexOf("Còn 3 từ tới hạn") >= 0; })() === true);

/* ---- C4b: ZH + TP + T5 — khối theo đúng hàm đếm từng track ---- */
resetState();
ev(w, "(function(){var c=ZH_STARTER.cards[0]; state.zhHard={'starter:0':{kind:'card',setKey:'starter',idx:0,han:c.han,pinyin:c.pinyin,vi:c.vi,level:1,streak:1,fails:0,due:todayStr(),done:false}}; state.track='zh'; saveState(); curLesson=null; go('home');})();");
check("C4b ZH: khối ghi 'Còn 1 từ tới hạn' (đếm qua zhDueCards90, không dùng dueCountAll.cards=0)",
  txt(w, "#homeFlashcardBlock").indexOf("Còn 1 từ tới hạn") >= 0, txt(w, "#homeFlashcardBlock").replace(/\s+/g, " ").slice(0, 100));
check("C4b ZH: bấm khối mở phiên ZH có thẻ starter:0",
  (function () { q(w, "#homeFlashcardBtn").click(); return ev(w, "curLesson.fc.track") === "zh" && ev(w, "curLesson.fc.queue.some(function(i){return i.key==='starter:0';})") === true; })() === true);
goHome();
resetState();
ev(w, "state.cards['tp:v428:0']={box:1,due:'" + T + "'}; state.track='tp'; saveState(); curLesson=null; go('home');");
check("C4b TP: khối ghi 'Còn 1 từ tới hạn'",
  txt(w, "#homeFlashcardBlock").indexOf("Còn 1 từ tới hạn") >= 0);
goHome();
resetState();
ev(w, "state.cards['t5:v0:0']={box:1,due:'" + T + "'}; state.track='t5'; saveState(); curLesson=null; go('home');");
check("C4b T5: khối ghi 'Còn 1 từ tới hạn'",
  txt(w, "#homeFlashcardBlock").indexOf("Còn 1 từ tới hạn") >= 0);
goHome();

/* ---- C5: giờ nhắc mặc định 07:00 (D4) ---- */
check("C5 freshState().push.time mặc định mới là 07:00 (không còn 20:00 tối)",
  ev(w, "freshState().push.time") === "07:00");
check("C5 pushPrefs() mặc định mới là 07:00",
  (function () { ev(w, "state.push={}; saveState();"); return ev(w, "pushPrefs().time") === "07:00"; })() === true);
check("C5 không còn literal 20:00 nào làm mặc định nhắc trong cây",
  htmlSrc.indexOf('"20:00"') < 0);

/* ---- C6: route deep-link #flashcard ---- */
check("C6 flashcardDeepLinkURL() trả URL kết thúc bằng #flashcard",
  (function () { const u = ev(w, "flashcardDeepLinkURL()"); return typeof u === "string" && u.slice(-10) === "#flashcard"; })() === true,
  ev(w, "flashcardDeepLinkURL()"));
resetState();
check("C6 hash rỗng: checkFlashcardDeepLink() trả false, không mở phiên",
  ev(w, "checkFlashcardDeepLink()") === false && ev(w, "curLesson") === null);
check("C6 gọi route thật với #flashcard: mở đúng phiên flashcardSession",
  (function () { w.location.hash = "#flashcard"; const ok = ev(w, "checkFlashcardDeepLink()"); return ok === true && ev(w, "curLesson && curLesson.type") === "flashcardSession"; })() === true);
goHome();
check("C6 biến thể #/flashcard cũng mở phiên",
  (function () { ev(w, "curLesson=null;"); w.location.hash = "#/flashcard"; const ok = ev(w, "checkFlashcardDeepLink()"); return ok === true && ev(w, "curLesson && curLesson.type") === "flashcardSession"; })() === true);
goHome();
check("C6 hashchange thật: đặt #flashcard rồi dispatch sự kiện hashchange thì phiên tự mở (listener đã nối ở boot)",
  (function () { ev(w, "curLesson=null;"); w.location.hash = "#flashcard"; w.dispatchEvent(new w.Event("hashchange")); return ev(w, "curLesson && curLesson.type") === "flashcardSession"; })() === true);
goHome();
w.location.hash = "";
check("C6 hash lạ (#roadmap) không mở phiên flashcard",
  (function () { ev(w, "curLesson=null;"); w.location.hash = "#roadmap"; return ev(w, "checkFlashcardDeepLink()") === false && ev(w, "curLesson") === null; })() === true);
w.location.hash = "";

/* ---- C7: nhắc sáng — tiêu đề thật + dừng sau ~7 ngày im lặng ---- */
resetState(); seedStreak2(); seedDueEn(3);
ev(w, "state.push={enabled:true,time:'07:00',types:{srs:true,path:true,checkin:true},permission:'granted',subscribed:false,serverSynced:false,lastLocalDay:'',lastActiveDay:''}; saveState();");
check("C7 tiêu đề nhắc có streak + số từ tới hạn thật theo track (🔥 2 ngày · Còn 3 từ tới hạn)",
  ev(w, "pushReminderTitle()") === "🔥 2 ngày · Còn 3 từ tới hạn", ev(w, "pushReminderTitle()"));
check("C7 pushDaysInactive(): chưa ghi lần nào → 0 ngày (không dừng nhắc đột ngột với người dùng cũ)",
  ev(w, "pushDaysInactive()") === 0);
check("C7 pushDaysInactive(): lastActiveDay 8 ngày trước → 8",
  (function () { ev(w, "state.push.lastActiveDay='" + daysAgo(8) + "'; saveState();"); return ev(w, "pushDaysInactive()") === 8; })() === true);
check("C7 dừng nhắc sau ~7 ngày im lặng: lastActiveDay 8 ngày trước → pushShowTodayReminder() trả false, không ghi lastLocalDay",
  (function () { const r = ev(w, "pushShowTodayReminder()"); return r === false && ev(w, "state.push.lastLocalDay") === ""; })() === true);
check("C7 ngày im lặng đã ghi lại hôm nay (mở web = hoạt động trở lại) để mai nhắc lại bình thường",
  ev(w, "state.push.lastActiveDay") === T);
check("C7 lastActiveDay 3 ngày trước → nhắc lại bình thường (trả true, ghi lastLocalDay hôm nay)",
  (function () { ev(w, "state.push.lastActiveDay='" + daysAgo(3) + "'; state.push.lastLocalDay=''; saveState();"); const r = ev(w, "pushShowTodayReminder()"); return r === true && ev(w, "state.push.lastLocalDay") === T; })() === true);
check("C7 đã nhắc hôm nay rồi thì không nhắc lại lần 2 trong ngày",
  ev(w, "pushShowTodayReminder()") === false);
check("C7 pushMarkActive(): ngày khác → ghi hôm nay + trả true; gọi lại cùng ngày → false",
  (function () { ev(w, "state.push.lastActiveDay='" + daysAgo(1) + "'; saveState();"); const a = ev(w, "pushMarkActive()"); const b = ev(w, "pushMarkActive()"); return a === true && b === false && ev(w, "state.push.lastActiveDay") === T; })() === true);
check("C7 nhắc tắt (enabled=false) thì không nhắc",
  (function () { ev(w, "state.push.enabled=false; state.push.lastLocalDay=''; saveState();"); return ev(w, "pushShowTodayReminder()") === false; })() === true);
check("C7 tiêu đề nhắc theo track: sang TC (2 từ tới hạn) thì tiêu đề đổi số theo TC",
  (function () { ev(w, "state.cards['tc:v381:0']={box:1,due:'" + T + "'}; state.cards['tc:v381:1']={box:1,due:'" + T + "'}; state.track='tc'; saveState();"); return ev(w, "pushReminderTitle()") === "🔥 2 ngày · Còn 2 từ tới hạn"; })() === true,
  ev(w, "pushReminderTitle()"));
check("C7 phần 'Học tiếp' trong nội dung nhắc theo track (TC: tên bước TOEIC, không phải bước EN)",
  (function () { const t = ev(w, "pushNextStepTitle()"); const tc = ev(w, "tcNextStep() && tcNextStep().meta.title"); return t === tc && t !== ""; })() === true,
  ev(w, "pushNextStepTitle()"));

/* ---- C8: nhắc tại chỗ gắn deep-link (stub Notification) ---- */
ev(w, "window.__notifs=[]; window.Notification=function(t,o){this.title=t;this.opts=o;window.__notifs.push(this);}; window.Notification.permission='granted';");
check("C8 pushLocalNotify tạo Notification có data.url kết thúc #flashcard",
  (function () { ev(w, "pushLocalNotify('T','B')"); const n = w.__notifs[0]; return !!n && typeof n.opts.data.url === "string" && n.opts.data.url.slice(-10) === "#flashcard"; })() === true);
check("C8 bấm vào nhắc (Notification.onclick) mở thẳng phiên flashcardSession",
  (function () { ev(w, "curLesson=null;"); w.__notifs[0].onclick(); return ev(w, "curLesson && curLesson.type") === "flashcardSession"; })() === true);
goHome();
ev(w, "delete window.Notification; delete window.__notifs;");

console.log("TONG V312-HOME-REMIND: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
