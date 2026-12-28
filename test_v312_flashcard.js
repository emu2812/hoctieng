/* Probe v312 GĐ2-2: phiên Flashcard quiz-style 15 câu (thay scaffold GĐ2-1).
   B2 mở phiên từ topbar | B4 phiên 15 câu + 0-từ | B5 trộn 70/80% + mới ≤5/ngày +
   thứ tự từ mới theo bài/chặng từng track + D2 loại 4 bộ TP | B6 thẻ sai xếp lại |
   B7 chấm SRS đúng luật cũ | B8 màn kết thúc 5 thành phần + "+5 thêm" |
   B10 4 track (+T5) | MCQ vị trí đúng ngẫu nhiên, không lặp vị trí liên tiếp.
   B1 (khối Bắt đầu), B3 (mục đầu menu), B9 (nhắc sáng) thuộc GĐ2-3 — KHÔNG
   test ở đây (chưa làm, không bịa PASS).
   TTS tự phát sau trả lời: jsdom không có SpeechSynthesisUtterance nên chỉ kiểm
   nút 🔊/tắt tiếng không vỡ (không kết luận được audio) — kiểm thật ở probe CDP
   + điện thoại thật (ghi rõ "chưa kiểm" trong báo cáo GĐ2-2).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v312_flashcard.js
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
if (!evalOk) { console.log("TONG V312-FLASHCARD: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }

const T = ev(w, "todayStr()");
const Y = (function () { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate() - 0).padStart(2, "0"); })();
const TOM = ev(w, "addDaysStr(todayStr(), 1)");

function resetState() {
  ev(w, "state.track='en'; state.trackChosen=true; state.onboardingDone=true; state.cards={}; state.hard={}; state.zhHard={}; state.tcHard=[]; state.tpHard=[]; state.t5Hard=[]; state.checkin={}; state.fcDay=undefined; state.fcMuted=false; state.pos={}; state.zhPos={}; saveState();");
}
function seedDueEn(n, box) {
  // s0:0..n-1 — chỉ dùng khi n<=20 (bộ 0 có đúng 20 thẻ; khóa ci vượt sẽ thành thẻ ảo)
  const o = {};
  for (let i = 0; i < n; i++) o["s0:" + i] = { box: box || 1, due: T };
  ev(w, "state.cards=" + JSON.stringify(o) + "; saveState();");
}
function seedDueEnMany(n, box) {
  // nhiều thẻ tới hạn bằng khóa thật: s0:0..19 rồi s24:0.. (mỗi bộ 20 thẻ)
  ev(w, "(function(){var keys=[]; for(var i=0;i<20;i++) keys.push('s0:'+i); for(var j=0;j<20;j++) keys.push('s24:'+j); var o={}; keys.slice(0," + n + ").forEach(function(k){o[k]={box:" + (box || 1) + ",due:todayStr()};}); state.cards=o; saveState();})();");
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
function clickOpt(i) { const b = q(w, '[data-fco="' + i + '"]'); if (b) b.click(); }
function clickNext() { const b = q(w, "#fcNextBtn"); if (b) b.click(); }
function answerCorrect() { clickOpt(curCorrectIdx()); clickNext(); }
function answerWrong() { const a = curCorrectIdx(); clickOpt((a + 1) % 4); clickNext(); }
function clickGot() { const b = q(w, "#fcStudyGotBtn"); if (b) b.click(); } /* v314 */
/* v314: di toi 1 the theo khoa — bam "Da hieu" qua moi the hoc, tra loi dung cac cau khac. */
function gotoKey(key, maxSteps) {
  let n = 0;
  while (curKey() !== key && n++ < (maxSteps || 40)) {
    if (onStudy()) { clickGot(); continue; }
    if (!onQuestion()) break;
    answerCorrect();
  }
  return curKey() === key;
}
function onEndScreen() { return !!q(w, "#fcDoneBtn"); }
function onQuestion() { return qa(w, "[data-fco]").length > 0; }
function onStudy() { return !!q(w, "#fcStudyGotBtn"); } /* v314: thẻ học cho từ mới */
/* Chơi hết phiên: fn(key, isFresh, tries) -> true = trả lời đúng, false = sai. */
function playAll(fn, maxSteps) {
  let steps = 0;
  while (!onEndScreen() && steps < (maxSteps || 80)) {
    if (onStudy()) { clickGot(); steps++; continue; } /* v314: qua the hoc */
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

/* ---- B2: mở phiên từ nút topbar (1 chạm tới thẻ đầu) ---- */
resetState();
check("B2 bấm nút topbar mở phiên flashcardSession (không phải tab Ôn tập cũ)",
  openSession() === "flashcardSession");
check("B2 phiên mở ra: 1 chạm tới thẻ học (từ mới) / câu hỏi (từ đến hạn) — v314 đổi theo thiết kế, không phải hồi quy",
  (onStudy() && qa(w, "[data-fco]").length === 0) || (onQuestion() && qa(w, "[data-fco]").length === 4));
check("B2 topbar vẫn hiện trong phiên (không ẩn như màn học thẻ từ)",
  !!q(w, ".app-topbar") && !w.document.body.classList.contains("lesson-vocab"));

/* ---- B5: thứ tự từ mới theo bài/chặng từng track (Linh 20:47) ---- */
resetState();
check("B5 EN: thứ tự bộ từ vựng là thứ tự band (bộ đầu 24, không phải 0 — homeNextVocabSet)",
  ev(w, "fcEnSetOrder()[0]") === 24 && ev(w, "fcEnSetOrder().slice(-1)[0]") === 422);
check("B5 EN: từ mới đầu tiên là s24:0 (bộ Band thấp nhất), không phải s0:0 (index thô)",
  ev(w, "fcFreshCards('en')[0].key") === "s24:0");
check("B5 EN: gd23FreshCards (index thô) khác thứ tự bài/chặng — GĐ2-2 không dùng nó",
  ev(w, "gd23FreshCards()[0].key") === "s0:0" && ev(w, "fcFreshCards('en')[0].key") !== "s0:0");
check("B5 ZH: từ mới đầu tiên là starter:0 (zhSets: starter rồi chặng 1–6)",
  ev(w, "fcFreshCards('zh')[0].key") === "starter:0");
check("B5 TC: từ mới đầu tiên là tc:v381:0 (tcFlatOrder)",
  ev(w, "fcFreshCards('tc')[0].key") === "tc:v381:0");
check("B5 TP: từ mới đầu tiên là tp:v428:0 (tpFlatOrder)",
  ev(w, "fcFreshCards('tp')[0].key") === "tp:v428:0");
check("B5 T5: từ mới đầu tiên là t5:v0:0 (t5FlatOrder)",
  ev(w, "fcFreshCards('t5')[0].key") === "t5:v0:0");
check("B5 D2: từ mới TP KHÔNG chứa 4 bộ ngoài lộ trình (324/325/326/427)",
  ev(w, "(function(){var bad=[324,325,326,427];return fcFreshCards('tp').every(function(it){return bad.indexOf(tpStepMeta(it.ref).ref)<0;});})()") === true);
check("B5 D2: từ mới TP đủ 535 bộ trong lộ trình (SUA 29/12 v324: 456->535 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: 425->456 do +31 bo NIKL 2003; không thiếu, không thừa 4 bộ ngoài)",
  ev(w, "(function(){var refs={};fcFreshCards('tp').forEach(function(it){refs[tpStepMeta(it.ref).ref]=1;});return Object.keys(refs).length;})()") === 535);

/* ---- B5: trộn 70/80% + mới ≤5/ngày ---- */
resetState(); seedDueEn(20, 1);
openSession();
check("B4 phiên 15 câu khi đủ thẻ tới hạn (20 due -> 15 câu)",
  ev(w, "curLesson.fc.distinctTotal") === 15);
check("B5 trộn đúng tỉ lệ khi đủ thẻ: 11 tới hạn (73%) + 4 mới (27%)",
  ev(w, "curLesson.fc.queue.filter(function(i){return !i.fresh;}).length") === 11
  && ev(w, "curLesson.fc.queue.filter(function(i){return i.fresh;}).length") === 4);
resetState(); seedDueEn(3, 1);
openSession();
check("B4 ít thẻ tới hạn: phiên ngắn hơn, không bịa thẻ (3 due + 5 mới = 8)",
  ev(w, "curLesson.fc.distinctTotal") === 8
  && ev(w, "curLesson.fc.queue.filter(function(i){return !i.fresh;}).length") === 3
  && ev(w, "curLesson.fc.queue.filter(function(i){return i.fresh;}).length") === 5);
resetState(); seedDueEn(20, 1);
ev(w, "state.fcDay={day:todayStr(),newN:4,done:false,wrong:[],wrongTrack:'en'}; saveState();");
openSession();
check("B5 mới ≤5/ngày: đã giới thiệu 4 từ hôm nay thì phiên chỉ thêm tối đa 1 từ mới",
  ev(w, "curLesson.fc.queue.filter(function(i){return i.fresh;}).length") <= 1);
resetState(); seedDueEn(11, 1);
openSession();
check("B5 11 tới hạn: 11 due (73%) + 4 mới — vẫn trong 70–80% due",
  ev(w, "curLesson.fc.queue.filter(function(i){return !i.fresh;}).length") === 11
  && ev(w, "curLesson.fc.queue.filter(function(i){return i.fresh;}).length") === 4);

/* ---- B5: chỉ lấy từ của track đang học ---- */
resetState();
ev(w, "state.cards={'s0:0':{box:1,due:'" + T + "'}}; state.tcHard=[]; saveState();");
// seed 1 thẻ TC tới hạn (tc:v381:0) qua state.cards trực tiếp
ev(w, "state.cards['tc:v381:0']={box:1,due:'" + T + "'}; saveState();");
ev(w, "state.track='en';");
openSession();
check("B5 track EN: hàng đợi chỉ có thẻ EN (không trộn thẻ TC tới hạn)",
  ev(w, "curLesson.fc.queue.every(function(i){return i.bank==='en';})") === true);
ev(w, "state.track='tc'; state.fcDay=undefined; saveState();");
openSession();
check("B5 đổi track sang TC: hàng đợi chỉ có thẻ TC (đổi track đổi hàng đợi)",
  ev(w, "curLesson.fc.track") === "tc"
  && ev(w, "curLesson.fc.queue.every(function(i){return i.bank==='tc';})") === true
  && ev(w, "curLesson.fc.queue.some(function(i){return i.key==='tc:v381:0';})") === true);

/* ---- MCQ: 4 lựa chọn, vị trí đúng ngẫu nhiên, không lặp vị trí liên tiếp ---- */
resetState(); seedDueEn(11, 1); /* GĐ2-4 fix-up 2: seed 11 thẻ tới hạn cho check trộn 2 hướng
  (P(cả 11 cùng 1 hướng) = 2*(1/2)^11 ≈ 0,1%, hết flaky 6,25% của seed 5); assertion giữ nguyên. */
check("MCQ đủ 4 lựa chọn, đáp án đúng xuất hiện đúng 1 lần, vị trí đúng không lặp 2 lần liên tiếp (40 câu)",
  ev(w, "(function(){var prev=-1, seen={}, ok=true; var base=curLesson.fc.queue[0]; for(var n=0;n<40;n++){var it={key:base.key,card:base.card,bank:base.bank,ref:base.ref,ci:base.ci,setCards:base.setCards,fresh:false,dir:(n%2?'w2vi':'vi2w')}; var qq=fcMakeQuestion(it, prev); if(qq.options.length!==4) ok=false; var c=qq.options[qq.a]; if(qq.options.filter(function(o){return o===c;}).length!==1) ok=false; if(qq.a===prev) ok=false; seen[qq.a]=1; prev=qq.a;} return ok && Object.keys(seen).length>=2;})()") === true);
check("MCQ hướng: từ mới chỉ hỏi L2→Việt (dir w2vi)",
  ev(w, "(function(){var b=fcBuildQueue('en'); return b.items.filter(function(i){return i.fresh;}).every(function(i){return i.dir==='w2vi';});})()") === true);
check("MCQ hướng: từ tới hạn trộn 2 hướng (có cả w2vi và vi2w trong 15 câu)",
  ev(w, "(function(){var b=fcBuildQueue('en'); var d={}; b.items.filter(function(i){return !i.fresh;}).forEach(function(i){d[i.dir]=1;}); return !!d.w2vi && !!d.vi2w;})()") === true);

/* ---- GĐ2-4 fix-up 1: phím 1–4 trả lời trong phiên (GD1 §3.3) ---- */
resetState(); seedDueEn(5, 1);
openSession();
if (onStudy()) clickGot(); /* v314: qua the hoc cua tu moi dau phien */
check("GĐ2-4 phím 1–4: dispatch keydown \"1\" ở câu chưa trả lời → đã trả lời, picked=0 (đáp án 1)",
  (function () {
    if (!onQuestion() || ev(w, "curLesson.fc.answered")) return false;
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "1", bubbles: true }));
    return ev(w, "curLesson.fc.answered") === true && ev(w, "curLesson.fc.picked") === 0;
  })() === true);
check("GĐ2-4 phím 1–4: sau khi đã trả lời, dispatch keydown \"2\" → không đổi đáp án (picked vẫn 0)",
  (function () {
    w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "2", bubbles: true }));
    return ev(w, "curLesson.fc.answered") === true && ev(w, "curLesson.fc.picked") === 0;
  })() === true);
clickNext(); /* hủy timer tự chuyển 2,5s của câu vừa trả lời bằng phím */

/* ---- B6: thẻ sai xếp lại sau 3–5 thẻ khác, tối đa 2 lần thử thêm ---- */
resetState(); seedDueEn(15, 1);
openSession();
// đi tới thẻ tới hạn đầu tiên trong hàng đợi (trả lời đúng các thẻ trước nó)
(function () {
  let guard = 0;
  while (guard++ < 20 && (onStudy() || onQuestion()) && curIsFresh()) { if (onStudy()) clickGot(); else answerCorrect(); }
})();
const key0 = curKey();
const qi0 = ev(w, "curLesson.fc.qi"); // GĐ2-4b: vị trí thật của key0 lúc trả lời sai lần 1
// (hàng đợi đã trộn nên qi0 có thể >0); fcNext chèn lại ở qi0+1+d, d∈{3,4,5}
// → xuất hiện lại ở qi0+4..qi0+6. Kỳ vọng TƯƠNG ĐỐI, không giả định qi0=0.
check("B6 thẻ sai là thẻ tới hạn (không phải thẻ mới) để kiểm xếp lại", key0 && !curIsFresh(), "key=" + key0 + " qi0=" + qi0);
answerWrong(); // lần 1 sai
const lenAfterWrong = ev(w, "curLesson.fc.queue.length");
check("B6 trả lời sai 1 lần: hàng đợi dài thêm 1 (thẻ sai được xếp lại)",
  lenAfterWrong === 16, "len=" + lenAfterWrong);
// trả lời đúng cho tới khi gặp lại key0
let reappearQi = -1, steps = 0;
while (steps++ < 30 && (onQuestion() || onStudy())) {
  if (onStudy()) { clickGot(); continue; }
  if (curKey() === key0) { reappearQi = ev(w, "curLesson.fc.qi"); break; }
  answerCorrect();
}
check("B6 thẻ sai xuất hiện lại sau 3–5 thẻ khác (qi qi0+4..qi0+6)",
  reappearQi >= qi0 + 4 && reappearQi <= qi0 + 6, "qi0=" + qi0 + " qi=" + reappearQi);
answerWrong(); // lần 2 sai
let reappear2 = -1; steps = 0;
while (steps++ < 30 && (onQuestion() || onStudy())) {
  if (onStudy()) { clickGot(); continue; }
  if (curKey() === key0) { reappear2 = ev(w, "curLesson.fc.qi"); break; }
  answerCorrect();
}
check("B6 thẻ sai lần 2 vẫn xếp lại (thấy lần 3)", reappear2 >= 0, "qi=" + reappear2);
answerWrong(); // lần 3 sai — hết lượt xếp lại
let seenAgain = false; steps = 0;
while (steps++ < 40 && (onQuestion() || onStudy())) {
  if (onStudy()) { clickGot(); continue; }
  if (curKey() === key0) { seenAgain = true; break; }
  answerCorrect();
}
check("B6 sai 3 lần thì không xếp lại nữa (tối đa thấy 3 lần)", seenAgain === false);
check("B6 thẻ sai 3 lần: SRS đã hẹn ngày mai, nấc GIỮ NGUYÊN 1 (vocabBoxJudge(false) giữ nấc khi thẻ tới hạn — luật cũ trong code)",
  ev(w, "state.cards['" + key0 + "'].box") === 1 && ev(w, "state.cards['" + key0 + "'].due") === TOM,
  "box/due=" + ev(w, "JSON.stringify(state.cards['" + key0 + "'])"));
check("B6 điểm chỉ tính lần đầu: thẻ sai lần đầu rồi đúng lại vẫn tính sai",
  (function () { playAll(null, 80); return txt(w, ".card").indexOf("14/15") >= 0 || ev(w, "curLesson.fc.score ? (curLesson.fc.score.correct + '/' + curLesson.fc.score.total) : '?'") === "14/15"; })() === true,
  "score=" + ev(w, "curLesson.fc.score ? (curLesson.fc.score.correct + '/' + curLesson.fc.score.total) : '?'"));

/* ---- B6b: thẻ sai ĐÚNG LẠI ở lần thử lại thì KHÔNG xếp lại nữa ----
   (fix lỗi thật do probe CDP GĐ2-2 phát hiện: điều kiện cũ !it.firstOk trong
   fcNext xếp lại cả khi đã đúng lại — thẻ chỉ sai 1 lần đầu xuất hiện 3 lần,
   hàng đợi 15 -> 19 thay vì 17. Điều kiện đúng: !it.lastOk.) */
resetState(); seedDueEn(15, 1);
openSession();
(function () {
  let guard = 0;
  while (guard++ < 20 && (onStudy() || onQuestion()) && curIsFresh()) { if (onStudy()) clickGot(); else answerCorrect(); }
})();
const keyB = curKey();
check("B6b thẻ sai là thẻ tới hạn (không phải thẻ mới) để kiểm xếp lại", keyB && !curIsFresh(), "key=" + keyB);
answerWrong(); // lần 1 sai
check("B6b sai lần 1: hàng đợi dài thêm 1 (thẻ sai được xếp lại)",
  ev(w, "curLesson.fc.queue.length") === 16, "len=" + ev(w, "curLesson.fc.queue.length"));
let reB = -1, stB = 0;
while (stB++ < 30 && (onQuestion() || onStudy())) {
  if (onStudy()) { clickGot(); continue; }
  if (curKey() === keyB) { reB = ev(w, "curLesson.fc.qi"); break; }
  answerCorrect();
}
check("B6b thẻ sai xuất hiện lại (lần 2)", reB >= 0, "qi=" + reB);
answerCorrect(); // lần 2 ĐÚNG
check("B6b đúng lại ở lần thử lại: hàng đợi KHÔNG dài thêm nữa",
  ev(w, "curLesson.fc.queue.length") === 16, "len=" + ev(w, "curLesson.fc.queue.length"));
let seen3 = 0; stB = 0;
while (stB++ < 40 && (onQuestion() || onStudy())) {
  if (onStudy()) { clickGot(); continue; }
  if (curKey() === keyB) seen3++;
  answerCorrect();
}
check("B6b thẻ đúng lại không xuất hiện lần 3 (chỉ thấy đúng 2 lần)", seen3 === 0, "seen3=" + seen3);

/* ---- B7: chấm SRS đúng luật cũ ---- */
resetState(); seedDueEn(1, 1);
openSession();
// đi tới thẻ tới hạn duy nhất s0:0
gotoKey("s0:0");
check("B7 tìm được thẻ tới hạn s0:0 trong phiên", curKey() === "s0:0", "key=" + curKey());
answerCorrect();
check("B7 EN đúng lần đầu: nấc 1→2, hẹn +3 ngày (RB_INTERVALS[1]=3)",
  ev(w, "state.cards['s0:0'].box") === 2 && ev(w, "state.cards['s0:0'].due") === ev(w, "addDaysStr(todayStr(),3)"),
  "card=" + ev(w, "JSON.stringify(state.cards['s0:0'])"));
resetState();
ev(w, "state.cards={'s0:0':{box:2,due:'" + T + "'}}; saveState();");
openSession();
gotoKey("s0:0");
answerWrong();
check("B7 EN sai: nấc GIỮ NGUYÊN 2, hẹn ngày mai (vocabBoxJudge(false) giữ nấc khi thẻ tới hạn)",
  ev(w, "state.cards['s0:0'].box") === 2 && ev(w, "state.cards['s0:0'].due") === TOM,
  "card=" + ev(w, "JSON.stringify(state.cards['s0:0'])"));
/* ZH: seed 1 thẻ zhHard tới hạn từ dữ liệu thật (starter:0) */
resetState();
ev(w, "(function(){var c=ZH_STARTER.cards[0]; state.zhHard={'starter:0':{kind:'card',setKey:'starter',idx:0,han:c.han,pinyin:c.pinyin,vi:c.vi,level:1,streak:1,fails:0,due:todayStr(),done:false}}; saveState();})();");
ev(w, "state.track='zh'; saveState();");
openSession();
check("B7 ZH: phiên track ZH chỉ có thẻ ZH",
  ev(w, "curLesson.fc.track") === "zh" && ev(w, "curLesson.fc.queue.some(function(i){return i.key==='starter:0';})") === true);
gotoKey("starter:0");
check("B7 ZH tìm được thẻ starter:0 trong phiên", curKey() === "starter:0", "key=" + curKey());
answerCorrect();
check("B7 ZH đúng lần 2 cách quãng: streak 1→2, tốt nghiệp (done=true, vocabFlashGradeZh)",
  ev(w, "state.zhHard['starter:0'].done") === true && ev(w, "state.zhHard['starter:0'].streak") === 2,
  "zh=" + ev(w, "JSON.stringify(state.zhHard['starter:0'])"));
resetState();
ev(w, "(function(){var c=ZH_STARTER.cards[0]; state.zhHard={'starter:0':{kind:'card',setKey:'starter',idx:0,han:c.han,pinyin:c.pinyin,vi:c.vi,level:1,streak:1,fails:0,due:todayStr(),done:false}}; saveState();})();");
ev(w, "state.track='zh'; saveState();");
openSession();
gotoKey("starter:0");
answerWrong();
check("B7 ZH sai: streak về 0, nấc giữ 1, hẹn ngày mai",
  ev(w, "state.zhHard['starter:0'].streak") === 0 && ev(w, "state.zhHard['starter:0'].level") === 1 && ev(w, "state.zhHard['starter:0'].due") === TOM,
  "zh=" + ev(w, "JSON.stringify(state.zhHard['starter:0'])"));

/* ---- B4: trạng thái 0 từ ---- */
resetState();
ev(w, "state.fcDay={day:todayStr(),newN:5,done:false,wrong:[],wrongTrack:'en'}; state.cards={'s0:0':{box:1,due:'" + TOM + "'}}; saveState();");
openSession();
check("B4 0 từ (hết lượt mới hôm nay + 0 tới hạn): màn chúc mừng, không để trống",
  txt(w, ".card").indexOf("Đã ôn hết!") >= 0 && txt(w, ".card").indexOf("0 từ tới hạn") >= 0);
check("B4 0 từ: có nút ôn thêm 5 câu trộn bonus (đã có thẻ học rồi)",
  !!q(w, "#fcBonusBtn"));
q(w, "#fcBonusBtn").click();
check("B4 bonus: bấm ôn thêm mở phiên 1 câu trộn (chỉ có 1 thẻ đã học)",
  ev(w, "curLesson.fc.mode") === "bonus" && ev(w, "curLesson.fc.distinctTotal") === 1);
answerCorrect();
check("B4 bonus: trả lời xong tới màn kết thúc, KHÔNG chấm SRS (nấc/due giữ nguyên)",
  onEndScreen() && ev(w, "state.cards['s0:0'].box") === 1 && ev(w, "state.cards['s0:0'].due") === TOM);
resetState();
ev(w, "state.fcDay={day:todayStr(),newN:5,done:false,wrong:[],wrongTrack:'en'}; saveState();");
openSession();
check("B4 0 từ + chưa có thẻ nào đã học: vẫn chúc mừng, không có nút bonus",
  txt(w, ".card").indexOf("Đã ôn hết!") >= 0 && !q(w, "#fcBonusBtn"));

/* ---- B8: màn kết thúc đủ 5 thành phần + "+5 thêm" ---- */
resetState();
ev(w, "state.checkin={}; state.checkin['" + T + "']=true; state.checkin['" + Y + "']=true; saveState();");
seedDueEnMany(30, 1);
openSession();
playAll(null, 80);
check("B8 chơi hết 30 due (phiên 15): tới màn kết thúc", onEndScreen() === true);
check("B8 (1) điểm lớn '15/15 · 100%'",
  txt(w, ".card").indexOf("15/15 · 100%") >= 0);
check("B8 (2) streak '🔥 2 ngày' (dùng lại state.checkin, không bịa)",
  txt(w, ".card").indexOf("🔥 2 ngày") >= 0);
check("B8 (3) 'Ngày mai tới hạn: N từ' khớp số đếm thật fcDueTomorrow",
  txt(w, ".card").indexOf("Ngày mai tới hạn:") >= 0
  && txt(w, ".card").indexOf("Ngày mai tới hạn: " + ev(w, "fcDueTomorrow('en')") + " từ") >= 0,
  "text=" + txt(w, ".card").slice(0, 200));
check("B8 (4) không còn từ sai: hiện 'Không còn từ sai' (không có nút ôn lại)",
  txt(w, ".card").indexOf("Không còn từ sai") >= 0 && !q(w, "#fcReviewWrongBtn"));
check("B8 (5) có nút Hoàn thành (chính) + '+5 thêm' (phụ)",
  !!q(w, "#fcDoneBtn") && !!q(w, "#fcMoreBtn"));
q(w, "#fcMoreBtn").click();
check("B8 '+5 thêm' mở phiên mới (13 due còn lại + 2 mới = 15 câu, bấm nhiều lần được)",
  ev(w, "curLesson.fc.mode") === "main" && ev(w, "curLesson.fc.distinctTotal") === 15,
  "total=" + ev(w, "curLesson.fc ? curLesson.fc.distinctTotal : '?'"));
/* Phiên có từ sai: sai 3 lần 1 thẻ -> danh sách sai + nút ôn lại */
resetState(); seedDueEn(1, 1);
openSession();
gotoKey("s0:0");
answerWrong();
gotoKey("s0:0");
answerWrong();
gotoKey("s0:0");
answerWrong();
playAll(null, 80);
check("B8 phiên có từ sai: tới màn kết thúc, điểm 5/6 · 83%",
  onEndScreen() && txt(w, ".card").indexOf("5/6 · 83%") >= 0,
  "text=" + txt(w, ".card").slice(0, 160));
check("B8 (4) danh sách sai liệt kê đúng từ + nút 'Ôn lại từ sai (1)'",
  txt(w, ".card").indexOf("Ôn lại từ sai (1)") >= 0 && !!q(w, "#fcReviewWrongBtn")
  && txt(w, ".card").indexOf("curriculum") >= 0);
q(w, "#fcReviewWrongBtn").click();
check("B8 bấm 'Ôn lại từ sai' mở kiểm tra nhanh đúng 1 từ sai",
  ev(w, "curLesson.fc.mode") === "quick" && ev(w, "curLesson.fc.distinctTotal") === 1);
playAll(null, 20);
check("B8 kiểm tra nhanh xong: danh sách sai trong ngày đã sạch (ôn đúng hết)",
  ev(w, "fcDayNorm().wrong.length") === 0);
/* Quay lại cùng ngày: chỉ đề nghị ôn từ sai */
resetState(); seedDueEn(1, 1);
openSession();
gotoKey("s0:0");
answerWrong();
gotoKey("s0:0");
answerWrong();
gotoKey("s0:0");
answerWrong();
playAll(null, 80);
check("B8 xong phiên có từ sai: fcDay ghi done + wrong 1 từ", 
  ev(w, "fcDayNorm().done") === true && ev(w, "fcDayNorm().wrong.length") === 1);
openSession();
check("B9-quay-lại-cùng-ngày: mở lại chỉ đề nghị 'Kiểm tra nhanh: 1 từ' (không mở phiên đầy đủ mới)",
  !!q(w, "#fcQuickBtn") && txt(w, ".card").indexOf("Kiểm tra nhanh: 1 từ") >= 0);
q(w, "#fcQuickBtn").click();
check("B9-quay-lại-cùng-ngày: bấm kiểm tra nhanh mở đúng phiên 1 từ sai",
  ev(w, "curLesson.fc.mode") === "quick" && ev(w, "curLesson.fc.distinctTotal") === 1);

/* ---- B10: 4 track (+T5) ---- */
["tc", "tp", "t5"].forEach(function (tr) {
  resetState();
  ev(w, "state.track='" + tr + "'; saveState();");
  const stepId = tr === "tc" ? "v381" : (tr === "tp" ? "v428" : "v0");
  ev(w, "state.cards['" + tr + ":" + stepId + ":0']={box:1,due:'" + T + "'}; saveState();");
  openSession();
  check("B10 " + tr.toUpperCase() + ": phiên mở ra, có câu hỏi 4 lựa chọn (hoặc thẻ học khi item đầu là từ mới — v314), chứa thẻ tới hạn " + tr + ":" + stepId + ":0",
    ev(w, "curLesson.fc.track") === tr && ((onQuestion() && qa(w, "[data-fco]").length === 4) || onStudy())
    && ev(w, "curLesson.fc.queue.some(function(i){return i.key==='" + tr + ":" + stepId + ":0';})") === true);
  gotoKey(tr + ":" + stepId + ":0");
  if (curKey() === tr + ":" + stepId + ":0") {
    answerCorrect();
    check("B10 " + tr.toUpperCase() + ": đúng lần đầu chấm SRS nấc 1→2",
      ev(w, "state.cards['" + tr + ":" + stepId + ":0'].box") === 2,
      "card=" + ev(w, "JSON.stringify(state.cards['" + tr + ":" + stepId + ":0'])"));
  } else {
    check("B10 " + tr.toUpperCase() + ": tìm được thẻ tới hạn trong phiên", false, "key=" + curKey());
  }
});

/* ---- Phản hồi ngay + nút loa + tắt tiếng (jsdom: chỉ kiểm DOM, không kiểm được audio) ---- */
resetState(); seedDueEn(5, 1);
openSession();
if (onStudy()) clickGot(); /* v314: qua the hoc cua tu moi dau phien */
const a0 = curCorrectIdx();
clickOpt((a0 + 1) % 4); // trả lời sai (chưa bấm Tiếp)
check("Phản hồi ngay: sai hiện đáp án đúng xanh ✓ + lựa chọn đã chọn đỏ ✗ + nghĩa Việt + ví dụ",
  !!q(w, ".why.show") && txt(w, ".why.show").indexOf("Chưa đúng") >= 0
  && txt(w, ".why.show").indexOf("Đáp án đúng:") >= 0 && txt(w, ".why.show").indexOf("Ví dụ:") >= 0);
check("Phản hồi ngay: có nút '🔊 Nghe lại' + nút 'Tiếp →' sau khi trả lời",
  !!q(w, "#fcListenBtn") && !!q(w, "#fcNextBtn"));
check("Tắt tiếng: bấm nút tắt tiếng đổi state.fcMuted=true (giữ theo người dùng)",
  (function () { q(w, "#fcMuteBtn").click(); return ev(w, "state.fcMuted") === true; })() === true);
check("Tắt tiếng: bấm lại mở tiếng (fcMuted=false)",
  (function () { q(w, "#fcMuteBtn").click(); return ev(w, "state.fcMuted") === false; })() === true);
check("Nút loa bấm lại không vỡ (jsdom không có SpeechSynthesisUtterance — audio chưa kiểm)",
  (function () { try { q(w, "#fcListenBtn").click(); return true; } catch (e) { return false; } })() === true);
clickNext();
if (onStudy()) clickGot(); /* v314: cau tiep theo co the la the hoc cua tu moi */
check("Nút 'Tiếp' chuyển sang câu tiếp theo",
  onQuestion() && ev(w, "curLesson.fc.qi") === 1);
const a1 = curCorrectIdx();
clickOpt(a1); // trả lời đúng
check("Phản hồi ngay: đúng hiện 'Đúng rồi!' + nghĩa đúng",
  !!q(w, ".why.show") && txt(w, ".why.show").indexOf("Đúng rồi!") >= 0);
check("Nút đáp án ≥44px theo CSS inline (min-height:44px, đo px thật ở probe CDP)",
  (function () { const b = q(w, "[data-fco]"); return b && (b.getAttribute("style") || "").indexOf("min-height:44px") >= 0; })() === true);

console.log("TONG V312-FLASHCARD: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
