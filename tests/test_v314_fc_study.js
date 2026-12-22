/* Probe v314 GĐ2: thẻ học trước trắc nghiệm cho từ mới trong phiên Flashcard.
   Thiết kế chốt theo scratch-v312/fc-study-card/GD1_REPORT.md §4–§5:
   cổng renderFcStudy ở renderFlashcardSession (fresh && !studied); nút duy nhất
   "Đã hiểu →" (>=44px), không tự đánh giá, không ghi SRS/XP, không tính vào
   15 câu; tái dùng mảnh hiển thị của renderVocabFlash + đường âm fcSpeakWord.
   TTS tự phát: jsdom không có SpeechSynthesisUtterance nên chỉ kiểm nút nghe
   không vỡ + tôn trọng fcMuted bằng spy speakAuto (không kết luận được audio
   thật) — kiểm thật ở probe CDP + điện thoại thật (R5, chưa kiểm).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v314_fc_study.js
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
if (!evalOk) { console.log("TONG V314-FC-STUDY: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

const T = ev(w, "todayStr()");
const TOM = ev(w, "addDaysStr(todayStr(), 1)");

function resetState() {
  ev(w, "state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.cards={}; state.hard={}; state.zhHard={}; state.tcHard=[]; state.tpHard=[]; state.t5Hard=[]; state.checkin={}; state.fcDay=undefined; state.fcMuted=false; state.pos={}; state.zhPos={}; saveState();");
}
function seedDueEn(n, box) {
  const o = {};
  for (let i = 0; i < n; i++) o["s0:" + i] = { box: box || 1, due: T };
  ev(w, "state.cards=" + JSON.stringify(o) + "; saveState();");
}
function openSession() {
  ev(w, "curLesson=null; go('home');");
  const b = q(w, "#tbFlashBtn");
  if (b) b.click();
  return ev(w, "curLesson && curLesson.type");
}
function curKey() { return ev(w, "curLesson && curLesson.fc && curLesson.fc.queue[curLesson.fc.qi] ? curLesson.fc.queue[curLesson.fc.qi].key : null"); }
function curIsFresh() { return ev(w, "curLesson && curLesson.fc ? !!curLesson.fc.queue[curLesson.fc.qi].fresh : false"); }
function curCorrectIdx() { return ev(w, "curLesson && curLesson.fc && curLesson.fc.q ? curLesson.fc.q.a : -1"); }
function onStudy() { return !!q(w, "#fcStudyGotBtn"); }
function onQuestion() { return qa(w, "[data-fco]").length > 0; }
function onEndScreen() { return !!q(w, "#fcDoneBtn"); }
function clickOpt(i) { const b = q(w, '[data-fco="' + i + '"]'); if (b) b.click(); }
function clickNext() { const b = q(w, "#fcNextBtn"); if (b) b.click(); }
function clickGot() { const b = q(w, "#fcStudyGotBtn"); if (b) b.click(); }
function answerCorrect() { clickOpt(curCorrectIdx()); clickNext(); }
function answerWrong() { const a = curCorrectIdx(); clickOpt((a + 1) % 4); clickNext(); }
/* Đi tới thẻ học đầu tiên trong phiên: trả lời đúng các câu hỏi trước nó. */
function gotoFirstStudy(maxSteps) {
  let n = 0;
  while (!onStudy() && onQuestion() && n++ < (maxSteps || 30)) answerCorrect();
  return onStudy();
}
/* Đi tới 1 thẻ theo khóa: bấm "Đã hiểu" qua mọi thẻ học, trả lời đúng các câu khác. */
function gotoKey(key, maxSteps) {
  let n = 0;
  while (curKey() !== key && n++ < (maxSteps || 40)) {
    if (onStudy()) { clickGot(); continue; }
    if (!onQuestion()) break;
    answerCorrect();
  }
  return curKey() === key;
}
function playAllStudy(fn, maxSteps) {
  let steps = 0;
  while (!onEndScreen() && steps < (maxSteps || 100)) {
    if (onStudy()) { clickGot(); steps++; continue; }
    if (!onQuestion()) break;
    const k = curKey();
    const ok = fn ? fn(k, curIsFresh()) : true;
    if (ok) answerCorrect(); else answerWrong();
    steps++;
  }
  return { steps: steps, ended: onEndScreen() };
}

ev(w, "state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState();");
ev(w, "go('home')");

/* ---- C1: từ mới EN hiện thẻ học trước (không có trắc nghiệm) ---- */
resetState();
openSession();
check("C1 tài khoản mới: phiên mở ra hiện thẻ học, KHÔNG có 4 lựa chọn",
  onStudy() && qa(w, "[data-fco]").length === 0, "study=" + onStudy() + " opts=" + qa(w, "[data-fco]").length);
check("C1 thẻ học có nút duy nhất 'Đã hiểu →' (btn-primary, min-height 44px)",
  (function () { const b = q(w, "#fcStudyGotBtn"); return b && b.textContent.indexOf("Đã hiểu") >= 0 && (b.className || "").indexOf("btn-primary") >= 0 && (b.getAttribute("style") || "").indexOf("min-height:44px") >= 0; })() === true);
check("C1 thẻ học hiện đủ từ + nghĩa + ví dụ + chip 'Từ mới' của đúng thẻ đầu hàng đợi",
  (function () {
    const card = ev(w, "curLesson.fc.queue[curLesson.fc.qi].card");
    const body = txt(w, ".vocab-card");
    return body.indexOf(card.w) >= 0 && body.indexOf(card.vi) >= 0
      && (!card.ex || body.indexOf(card.ex) >= 0)
      && body.indexOf("Từ mới") >= 0;
  })() === true, "key=" + curKey());
check("C1 thẻ học có dòng tiến độ 'Đã xong 0/N thẻ'",
  txt(w, ".vocab-card").indexOf("Đã xong 0/") >= 0);

/* ---- C2: bấm "Đã hiểu →" ra đúng câu hỏi của cùng từ ---- */
resetState();
openSession();
const keyC2 = curKey();
clickGot();
check("C2 bấm 'Đã hiểu →' ra câu hỏi trắc nghiệm 4 lựa chọn của cùng từ (chip Mới, hướng w2vi)",
  onQuestion() && qa(w, "[data-fco]").length === 4 && curKey() === keyC2
  && curIsFresh() === true
  && ev(w, "curLesson.fc.queue[curLesson.fc.qi].dir") === "w2vi"
  && txt(w, ".vocab-card").indexOf("Mới") >= 0
  && txt(w, ".vocab-card").indexOf("Nghĩa là gì?") >= 0,
  "key=" + curKey() + " want=" + keyC2);

/* ---- C3: thẻ học không tính vào 15 câu ---- */
resetState(); seedDueEn(20, 1);
openSession();
gotoFirstStudy();
const doneBefore = ev(w, "curLesson.fc.distinctDone");
const totalC3 = ev(w, "curLesson.fc.distinctTotal");
check("C3 trên thẻ học: distinctTotal vẫn 15, distinctDone chưa tăng",
  totalC3 === 15 && doneBefore >= 0 && txt(w, ".vocab-card").indexOf("Đã xong " + doneBefore + "/15 thẻ") >= 0,
  "total=" + totalC3 + " done=" + doneBefore);
clickGot();
check("C3 bấm 'Đã hiểu →' không đổi số đếm (done giữ nguyên)",
  ev(w, "curLesson.fc.distinctDone") === doneBefore && ev(w, "curLesson.fc.distinctTotal") === 15);
answerCorrect();
check("C3 trả lời xong 1 câu thì distinctDone tăng đúng 1",
  ev(w, "curLesson.fc.distinctDone") === doneBefore + 1);

/* ---- C4: từ đến hạn vào thẳng trắc nghiệm ---- */
resetState(); seedDueEn(15, 1);
ev(w, "state.fcDay={day:todayStr(),newN:5,done:false,wrong:[],wrongTrack:'en'}; saveState();");
openSession();
check("C4 hết lượt mới + 15 thẻ tới hạn: hàng đợi 0 từ mới, phiên mở ra vào thẳng trắc nghiệm",
  ev(w, "curLesson.fc.queue.filter(function(i){return i.fresh;}).length") === 0
  && onQuestion() && !onStudy());
check("C4 thẻ tới hạn đầu tiên không có chip 'Mới' (không phải từ mới)",
  curIsFresh() === false);

/* ---- C5: lần thử lại không hiện lại thẻ học ---- */
resetState(); seedDueEn(15, 1);
openSession();
gotoFirstStudy();
const keyC5 = curKey();
check("C5 thẻ sai là thẻ mới (để kiểm cờ studied mang theo bản sao fcNext)", curIsFresh() === true, "key=" + keyC5);
clickGot();
answerWrong(); // lần 1 sai -> xếp lại sau 3-5 thẻ
let reshowStudy = false, retryIsQuestion = false, steps5 = 0;
while (steps5++ < 40 && (onQuestion() || onStudy())) {
  if (onStudy()) {
    if (curKey() === keyC5) { reshowStudy = true; break; }
    clickGot(); continue;
  }
  if (!onQuestion()) break;
  if (curKey() === keyC5) { retryIsQuestion = true; break; }
  answerCorrect();
}
check("C5 thẻ mới trả lời sai rồi xếp lại: lần thử lại vào thẳng câu hỏi, KHÔNG hiện lại thẻ học",
  retryIsQuestion === true && reshowStudy === false, "retryQ=" + retryIsQuestion + " reshow=" + reshowStudy);

/* ---- C6: quick/bonus không bao giờ có thẻ học ---- */
// quick: tạo 1 từ sai rồi ôn lại từ màn kết thúc
resetState(); seedDueEn(1, 1);
openSession();
gotoKey("s0:0");
answerWrong();
gotoKey("s0:0");
answerWrong();
gotoKey("s0:0");
answerWrong();
playAllStudy(null, 80);
check("C6 (chuẩn bị quick): phiên có từ sai tới màn kết thúc", onEndScreen() === true);
q(w, "#fcReviewWrongBtn").click();
check("C6 quick (từ sai cũ): vào thẳng câu hỏi, không thẻ học",
  ev(w, "curLesson.fc.mode") === "quick" && onQuestion() && !onStudy());
// bonus: 0 từ + đã có thẻ học -> ôn thêm
resetState();
ev(w, "state.fcDay={day:todayStr(),newN:5,done:false,wrong:[],wrongTrack:'en'}; state.cards={'s0:0':{box:1,due:'" + TOM + "'}}; saveState();");
openSession();
q(w, "#fcBonusBtn").click();
check("C6 bonus (chỉ thẻ đã học): vào thẳng câu hỏi, không thẻ học",
  ev(w, "curLesson.fc.mode") === "bonus" && onQuestion() && !onStudy());

/* ---- C7: đủ 5 track — thẻ học đúng trường theo chữ viết ---- */
["en", "zh", "tc", "tp", "t5"].forEach(function (tr) {
  resetState();
  ev(w, "state.track='" + tr + "'; saveState();");
  openSession();
  const got = onStudy();
  const l2 = ev(w, "(function(){var it=curLesson.fc.queue[curLesson.fc.qi]; return it.bank==='zh'?it.card.han:it.card.w;})()");
  const pron = ev(w, "(function(){var it=curLesson.fc.queue[curLesson.fc.qi], c=it.card; return it.bank==='zh'?(c.pinyin||''): (it.bank==='tp'?((c.r||'')+(c.ipa?' · '+c.ipa:'')):(c.ipa||''));})()");
  const vi = ev(w, "curLesson.fc.queue[curLesson.fc.qi].card.vi");
  const note = ev(w, "curLesson.fc.queue[curLesson.fc.qi].card.note || ''");
  check("C7 " + tr.toUpperCase() + ": từ mới hiện thẻ học với đúng từ (" + l2 + ") + phiên âm + nghĩa",
    got === true && txt(w, ".bigletter") === l2
    && (!pron || txt(w, ".vocab-card").indexOf(pron) >= 0)
    && txt(w, ".vocab-card").indexOf(vi) >= 0,
    "key=" + curKey() + " pron=" + pron);
  if (tr === "t5") {
    check("C7 T5: thẻ học hiện thêm ghi chú (note) khi thẻ có note",
      !note || txt(w, "#fcStudyMeaning").indexOf(note) >= 0, "note=" + note);
  }
  if (tr === "zh") {
    check("C7 ZH: thẻ học hiện chữ Hán + pinyin (không hiện trường w)",
      ev(w, "curLesson.fc.queue[curLesson.fc.qi].card.han") === l2
      && txt(w, ".vocab-card").indexOf(pron) >= 0);
  }
  if (tr === "tp") {
    check("C7 TP: phiên âm hiện dạng 'r · ipa' khi thẻ có cả hai",
      !pron || pron.indexOf("·") < 0 || txt(w, ".vocab-card").indexOf(pron) >= 0);
  }
});

/* ---- C8: ví dụ + nút nghe, tôn trọng tắt tiếng, không vỡ với stub ---- */
resetState();
openSession();
check("C8 thẻ học có ví dụ (ex/exv) + nút '🔊 Nghe lại'",
  (function () {
    const card = ev(w, "curLesson.fc.queue[curLesson.fc.qi].card");
    const body = txt(w, ".vocab-card");
    return (!card.ex || body.indexOf(card.ex) >= 0) && (!card.exv || body.indexOf(card.exv) >= 0) && !!q(w, "#fcStudyListenBtn");
  })() === true);
check("C8 bấm nút 'Nghe lại' không vỡ (speechSynthesis chỉ là stub)",
  (function () { try { q(w, "#fcStudyListenBtn").click(); return true; } catch (e) { return false; } })() === true);
// spy speakAuto để đếm lần gọi phát (tôn trọng fcMuted)
const origSpeakAuto = w.speakAuto;
w.__speakCalls = 0;
w.speakAuto = function () { w.__speakCalls++; };
ev(w, "state.fcMuted=false; render();"); // vẽ lại thẻ học khi đang mở tiếng -> phát tự động
const callsUnmuted = ev(w, "window.__speakCalls");
check("C8 đang mở tiếng: vẽ lại thẻ học thử phát tự động 1 lần qua fcSpeakWord/speakAuto",
  callsUnmuted >= 1, "calls=" + callsUnmuted);
ev(w, "state.fcMuted=true; render();"); // vẽ lại thẻ học khi đã tắt tiếng -> không phát
const callsMuted = ev(w, "window.__speakCalls");
check("C8 đã tắt tiếng: vẽ lại thẻ học KHÔNG phát thêm (tôn trọng fcMuted)",
  callsMuted === callsUnmuted, "before=" + callsUnmuted + " after=" + callsMuted);
(function () { try { q(w, "#fcStudyListenBtn").click(); } catch (e) {} })();
check("C8 đã tắt tiếng: bấm 'Nghe lại' cũng không phát (fcSpeakWord chặn)",
  ev(w, "window.__speakCalls") === callsUnmuted);
w.speakAuto = origSpeakAuto;
ev(w, "state.fcMuted=false; saveState();");

/* ---- C9: bỏ dở tại thẻ học không tiêu newN, không tạo bản ghi state.cards ---- */
resetState();
openSession();
const keyC9 = curKey();
check("C9 (chuẩn bị): đang ở thẻ học của từ mới", onStudy() && curIsFresh() === true, "key=" + keyC9);
ev(w, "curLesson=null; go('home');"); // bỏ dở: quay về trang chính ngay tại thẻ học
check("C9 bỏ dở tại thẻ học: newN vẫn 0 (không tiêu lượt mới trong ngày)",
  ev(w, "fcDayNorm().newN") === 0);
check("C9 bỏ dở tại thẻ học: không tạo bản ghi state.cards cho từ đó (vẫn 'mới' ở phiên sau)",
  ev(w, "state.cards['" + keyC9 + "']") === undefined);
openSession();
check("C9 mở lại phiên: từ đó vẫn là mới trong hàng đợi và khi tới lượt vẫn hiện thẻ học trước",
  (function () {
    if (ev(w, "curLesson.fc.queue.some(function(i){return i.key==='" + keyC9 + "' && i.fresh;})") !== true) return false;
    let n = 0;
    while (n++ < 30) {
      if (onStudy() && curKey() === keyC9) return true;
      if (onStudy()) { clickGot(); continue; }
      if (!onQuestion()) return false;
      answerCorrect();
    }
    return false;
  })() === true, "key=" + curKey());

/* ---- C10: phím 1–4 vô hiệu trên thẻ học ---- */
resetState();
openSession();
check("C10 (chuẩn bị): đang ở thẻ học, fc.q === null", onStudy() && ev(w, "curLesson.fc.q") === null);
[1, 2, 3, 4].forEach(function (k) {
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: String(k), bubbles: true }));
});
check("C10 phím 1–4 trên thẻ học: không ghi đáp án, vẫn ở thẻ học, fc.q vẫn null",
  onStudy() && ev(w, "curLesson.fc.answered") === false && ev(w, "curLesson.fc.picked") === -1
  && ev(w, "curLesson.fc.q") === null && qa(w, "[data-fco]").length === 0);

console.log("TONG V314-FC-STUDY: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
