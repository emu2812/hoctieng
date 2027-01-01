/* Test Parroto-hay 03/11/2026: nghe chép theo câu, shadowing Xem/Luyện, lọc 3 trục +
   mục tiêu thi, mục tiêu ngày + chuỗi ngày, câu đã học vào SRS sẵn có.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const TREE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace"; /* chi dung cho duong dan ngoai cay (fixture/snapshot) neu co */
const htmlSrc = fs.readFileSync(TREE + "/index.html", "utf8");
// SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
const configSrc = fs.readFileSync(TREE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(TREE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(TREE + "/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n")
    + "\n;window.__TEST_CONTENT = CONTENT; window.__TEST_RB = { ch1: RB_CH1_STEPS.length, gate: RB_CH1_GATE_NEED, chapters: RB_CHAPTER_MAP.length };");
  /* SUA v304 S1: vao khach truc tiep qua state (khong con #landGuest/#landEn) — onboarding da xong, track EN. */
  w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; state.onboardingDone=true; saveState(); render();");
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
/* SUA 13/12 v300 N4: the nghe chep / hub Nghe o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi dung. */
function openG3(w) { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } }
function countMasks(s) { return (s.match(/___/g) || []).length; }

const w = loadWindow();
const C = w.__TEST_CONTENT;

/* 1. Số liệu cũ không đổi */
check("SUA 01/01 v335: 574->575 do +1 bo moi Octanove; baseline vocab 574 bộ (SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; SUA 15/12 v303 L-08: 422->423 do +1 bo phu 422; SUA 17/11 v213: +6 bộ Band 0; SUA 20/11 v225: +48 bộ EN C2 mới; SUA 03/12 v276: +44 bộ EN C2 mới); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", C.vocab.length === 575, C.vocab.length);
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; baseline vocab 13798 thẻ (SUA 23/12 v315 F5a: 13784->13785 do +1 the recess bo 53; SUA 23/12 v315 F5b: drift co san tren DRAFT (probe_r6_r10.js: DRAFT vc=13784 truoc F5a; W1-G +1 the speciality); SUA 19/12 v308: 8552->13783 do Đợt A +5.231 thẻ từ lõi EN; SUA 15/12 v303 L-08: 8532->8552 do bo 24 doi thanh bo chao hoi + bo cu doi thanh bo phu 422 (20 the); SUA 07/12 v286: 8592->8532 do 4b gop 10 cap + xoa 1 ban sao EXPAND4; SUA 05/12 v284: 8579->8590 do +10 the so dem bo 421 + 1 the 'shambles' bo 371; SUA 03/12 v276: +903 thẻ EN C2 mới; SUA 28/11 v266 E11: +190 thẻ; SUA 17/11 v213: +120 thẻ Band 0; SUA 20/11 v225: +950 thẻ EN C2 mới); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: EN +2 the bo 421", C.vocab.reduce((a, s) => a + (s.cards || []).length, 0) === 13821);
check("baseline nghe ngắn 266 (SUA 19/12 v308: 256->266 do +10 bài Nghe ngắn C2)", C.listening.length === 266, C.listening.length);
check("baseline nghe dài 174 (SUA 19/12 v308: 164->174 do +10 bộ Nghe dài C2; SUA 05/12 v284: LP 156->164 do +8 bo S4; SUA 28/11 v266 E02: +8 bo completion; SUA 28/11 v265: +6 bo labelling; SUA 05/12 v282: LP 146->156 do V5+L4 +2 bo diagram + L1 +8 bo S1)", C.listeningPlus.length === 174, C.listeningPlus.length);
check("baseline chặng 7 bước, cổng {need:6,total:7} (SUA 15/12 v303: 8->7 do bo buoc test; SUA 07/12 v286: gate 6 -> object {need:6,total:7} do inline index.html override RB_CH1_GATE_NEED; cong that 9/11 buoc o rbGateSteps)", w.__TEST_RB.ch1 === 7 && JSON.stringify(w.__TEST_RB.gate) === JSON.stringify({ need: 6, total: 7 }), JSON.stringify(w.__TEST_RB));
check("baseline 18 chương (SUA 23/12 v315 F5b P2-S2-13: +4 chặng đệm/nâng cao; SUA 20/11 v225: +1 chương Band 8,5 mới)", w.__TEST_RB.chapters === 18);

/* 2. Trang chủ: mục tiêu ngày + chuỗi ngày */
check("home có #homeTodayGoal", !!q(w, "#homeTodayGoal"));
check("home goal strip ghi Hôm nay + phút", txt(w, "#homeTodayGoal").indexOf("Hôm nay:") >= 0 && txt(w, "#homeTodayGoal").indexOf("phút") >= 0, txt(w, "#homeTodayGoal"));
check("home vẫn có chuỗi ngày", txt(w, "#homeStatusStrip").indexOf("Chuỗi") >= 0);

/* 3. Trang Luyện tập: khung lọc + thẻ nghe chép */
w.eval("go('practice')");
openG3(w); /* SUA 13/12 v300 N4: the nghe chep o cum G3 bi park — mo cum truoc roi moi kiem. */
check("practice có khung lọc", !!q(w, "#practiceFilterCard"));
check("lọc có đủ 4 ô (kỹ năng, band, thi, chủ đề)", !!q(w, "#pfSkill") && !!q(w, "#pfBand") && !!q(w, "#pfExam") && !!q(w, "#pfTopic") && !!q(w, "#pfGo"));
/* SUA v304 S2: the Nghe chep chinh ta rieng #practiceGrpDict da gop vao muc Nghe o G3 — G3 van co "Nghe chép chính tả" + nut bai [data-dictation]. */
check("practice khong con the nghe chep rieng #practiceGrpDict (da gop vao muc Nghe G3)", !q(w, "#practiceGrpDict") && (function () { const g3 = q(w, '[data-g6="G3"]'); return !!g3 && g3.textContent.indexOf("Nghe chép chính tả") >= 0; })());
check("thẻ nghe chép có nút bài", qa(w, "[data-dictation]").length > 0, qa(w, "[data-dictation]").length);
w.eval("go('roadmap')");
check("lộ trình đan xen không vỡ: còn nhóm theo chặng (G1: #ppStage bỏ, nhóm theo chương ở tab Bản đồ)", qa(w, ".chapter-row").length > 0, qa(w, ".chapter-row").length);
w.eval("go('practice')");

/* 4. Lọc: kỹ năng Nghe + chủ đề, rồi mục tiêu thi khác track */
try {
  q(w, "#pfSkill").value = "Nghe"; click(w, "#pfGo");
  check("lọc Nghe trả về kết quả", qa(w, "[data-pfidx]").length > 0, qa(w, "[data-pfidx]").length);
} catch (e) { check("lọc Nghe trả về kết quả", false, e.message); }
try {
  q(w, "#pfSkill").value = ""; q(w, "#pfTopic").value = "thư viện"; click(w, "#pfGo");
  check("lọc chủ đề thư viện có kết quả", qa(w, "[data-pfidx]").length > 0);
} catch (e) { check("lọc chủ đề thư viện có kết quả", false, e.message); }
try {
  q(w, "#pfExam").value = "HSK"; click(w, "#pfGo");
  check("mục tiêu thi HSK hiện nút chuyển track", !!q(w, "#pfSwitchTrack"), txt(w, "#pfResults").slice(0, 120));
} catch (e) { check("mục tiêu thi HSK hiện nút chuyển track", false, e.message); }

/* 5. Che từ 3 mức: dễ < vừa < khó */
try {
  const s = "Hello world this is a test today";
  const e = w.eval("dictScaffold('" + s + "', dictMaskFor('" + s + "', 'easy'), {})");
  const md = w.eval("dictScaffold('" + s + "', dictMaskFor('" + s + "', 'medium'), {})");
  const h = w.eval("dictScaffold('" + s + "', dictMaskFor('" + s + "', 'hard'), {})");
  check("che từ dễ < vừa < khó", countMasks(e) < countMasks(md) && countMasks(md) < countMasks(h), "easy=" + countMasks(e) + " medium=" + countMasks(md) + " hard=" + countMasks(h));
} catch (e) { check("che từ dễ < vừa < khó", false, e.message); }

/* 6. Nghe chép: lý thuyết -> thực hành -> gõ đúng -> gợi ý tính lỗi -> sai -> xong bài */
try {
  w.eval("go('practice')");
openG3(w);
  const firstDic = q(w, "[data-dictation]"); if (firstDic) firstDic.click();
  check("nghe chép mở màn lý thuyết", !!q(w, "#dcTheoryGo"));
  click(w, "#dcTheoryGo");
  check("nghe chép màn thực hành có ô gõ + kiểm tra + nghe + gợi ý", !!q(w, "#dcInp") && !!q(w, "#dcCheck") && !!q(w, "#dcPlay") && !!q(w, "#dcHint"));
  check("nghe chép có đủ 3 nút mức", qa(w, "[data-dclevel]").length === 3, qa(w, "[data-dclevel]").length);
  check("nghe chép hiện tiến độ câu 1", txt(w, "#app").indexOf("Câu 1/") >= 0 || w.document.body.textContent.indexOf("Câu 1/") >= 0);
  const sent1 = w.eval("curLesson.sents[curLesson.si]");
  q(w, "#dcInp").value = sent1; click(w, "#dcCheck");
  check("gõ đúng câu 1 -> báo đúng ngay lần đầu", w.document.body.textContent.indexOf("Đúng ngay lần đầu") >= 0);
  check("gõ đúng xong có nút câu tiếp theo", !!q(w, "#dcNext"));
  click(w, "#dcNext");
  click(w, "#dcHint");
  check("bấm gợi ý đánh dấu hintUsed", w.eval("curLesson.hintUsed") === true);
  const sent2 = w.eval("curLesson.sents[curLesson.si]");
  q(w, "#dcInp").value = sent2; click(w, "#dcCheck");
  check("đúng sau gợi ý -> tính là lỗi", w.document.body.textContent.indexOf("tính là lỗi") >= 0);
  check("câu gợi ý vào Sổ lỗi sai", Object.keys(JSON.parse(w.eval("JSON.stringify(state.hard)"))).some(k => k.indexOf("dictation") >= 0));
  click(w, "#dcNext");
  q(w, "#dcInp").value = "câu này cố tình gõ sai hoàn toàn"; click(w, "#dcCheck");
  check("gõ sai -> báo chưa đúng + hiện câu đúng", w.document.body.textContent.indexOf("Chưa đúng") >= 0);
  let guard = 0;
  while (q(w, "#dcNext") && guard < 40) { click(w, "#dcNext"); guard++; const inp = q(w, "#dcInp"); if (inp) { inp.value = w.eval("curLesson.sents[curLesson.si]"); click(w, "#dcCheck"); } }
  if (q(w, "#dcFinish")) click(w, "#dcFinish");
  /* v186 U9: #dcFinish re vao pha kiem tra hieu (toi da 3 cau hoi) — tra loi het roi moi ket bai that */
  var u9g = 0;
  while (q(w, "[data-u9opt]") && u9g < 5) { q(w, "[data-u9opt]").click(); u9g++; if (q(w, "#u9Next")) click(w, "#u9Next"); else if (q(w, "#u9Finish")) click(w, "#u9Finish"); }
  check("nghe chép xong bài có màn tổng kết", w.document.body.textContent.indexOf("Xong bài nghe chép!") >= 0);
  check("nghe chép xong ghi skillDone", w.eval("!!(state.skillDone && state.skillDone['dictation:' + curLesson.idx])") === true || w.eval("JSON.stringify(Object.keys(state.skillDone||{}))").indexOf("dictation") >= 0);
  check("câu đúng vào hàng đợi SRS (kind srs)", Object.keys(JSON.parse(w.eval("JSON.stringify(state.hard)"))).some(k => k.indexOf("srs:dictation:") === 0));
} catch (e) { check("luồng nghe chép đầy đủ", false, e.message + " | " + e.stack.split("\n")[1]); }

/* 7. Shadowing gắn vào bài Nghe dài + Nghe ngắn */
try {
  w.eval("go('practice')");
openG3(w);
  click(w, "[data-lhub='shadowView']");
  check("bài Nghe dài có chế độ Shadowing Xem/Luyện qua hub K3 (S9)", !!q(w, "#shModeView") && !!q(w, "#shModePractice"));
  click(w, "#shModePractice");
  check("shadow màn luyện có nút nghe mẫu + từ bấm được + công tắc phiên âm (nut Hien dich #shVi da go theo S9)", !!q(w, "#shPlay") && qa(w, "[data-sw]").length > 0 && !!q(w, "#shIpa") && !q(w, "#shVi"));
  check("trong bài KHÔNG còn dải mục tiêu ngày (v304 S5 §2.8: bỏ dải meta trên màn bài kỹ năng)", !q(w, "#lessonGoalStrip"));
  const swBtn = q(w, "[data-sw]"); if (swBtn) swBtn.click();
  check("bấm từ trong câu hiện dòng phiên âm", !!q(w, "#shadowIpaLine"));
  w.eval("curLesson.shadowTurn='user'; render();");
  check("luyện tự dừng: hiện ghi âm + tự đánh giá", !!q(w, "#shRec") && !!q(w, "#shGood") && !!q(w, "#shWeak"));
  click(w, "#shGood");
  check("tự đánh giá nhại được -> câu vào SRS shadow", Object.keys(JSON.parse(w.eval("JSON.stringify(state.hard)"))).some(k => k.indexOf("srs:shadow:long:0:0") === 0));
} catch (e) { check("luồng shadowing Nghe dài", false, e.message + " | " + (e.stack || "").split("\n")[1]); }
try {
  w.eval("lessonStart = Date.now(); runWrong = []; runFirstTry = {}; openLesson({type:'skillListen', idx:0, shadow:true, shadowMode:'view', shadowIdx:0, shadowTurn:'listen'})");
  check("bài Nghe ngắn mở Shadowing Xem trực tiếp (S9: không còn nút trên bài)", w.eval("curLesson.shadowMode") === "view" && qa(w, "[data-sw]").length > 0);
  check("shadow Nghe ngắn render được câu", qa(w, "[data-sw]").length > 0);
} catch (e) { check("luồng shadowing Nghe ngắn", false, e.message); }

/* 8. SRS sẵn có nhận mục srs + tab Ôn tập gắn nhãn, không hệ ôn thứ hai */
try {
  w.eval("state.hard['srs:test:0:0'] = {kind:'srs', lesson:'test', qi:0, q:'Ôn lại câu đã học: chọn đúng câu.', options:['Câu đúng','Câu sai'], a:0, why:'Câu đúng là Câu đúng.', streak:0, level:0, fails:0, due: todayStr()}; saveState();");
  const hasSrs = w.eval("reviewMixQuestions().some(function(q){ return q.key && q.key.indexOf('srs:') === 0; })");
  check("buổi ôn trộn nhận mục srs", hasSrs === true);
  w.eval("go('review')");
  check("tab Ôn tập gắn nhãn Câu đã học — ôn lại", w.document.body.textContent.indexOf("Câu đã học — ôn lại") >= 0);
} catch (e) { check("SRS nhận mục srs", false, e.message); }

/* 9. Không thêm thứ cấm: bảng xếp hạng / cửa hàng / upsell trong thẻ mới */
try {
  w.eval("go('practice')");
openG3(w);
  const newCards = (txt(w, "#practiceFilterCard") + " " + txt(w, "#practiceGrpDict"));
  check("thẻ mới không có bảng xếp hạng/cửa hàng/upsell", newCards.indexOf("Bảng xếp hạng") < 0 && newCards.indexOf("Cửa hàng") < 0 && newCards.indexOf("Mua lượt") < 0 && newCards.indexOf("Mua thêm") < 0 && newCards.indexOf("đổi quà") < 0, newCards.slice(0, 200));
} catch (e) { check("thẻ mới không có thứ cấm", false, e.message); }

console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
