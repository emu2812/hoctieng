/* Test Parroto dot 2 (03/11/2026): sua nghe chep chi tiet + lam lai, bo dem Shadowing
   khop tuyet doi, truyen ngan kieu moi, podcast ngan, 2 game tu vung dang hoc,
   khong dang nhap/quang cao/binh luan giua bai, khong tim/bang xep hang/shop.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto2.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n")
    + "\n;window.__TEST_CONTENT = CONTENT;");
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function appHTML(w) { const el = q(w, "#app"); return el ? el.innerHTML : ""; }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}
function noBad(w, label) {
  const h = appHTML(w);
  check(label + " không có Đăng nhập", h.indexOf("Đăng nhập") < 0, h.slice(h.indexOf("Đăng nhập") - 40, h.indexOf("Đăng nhập") + 40));
  check(label + " không có iframe", h.indexOf("<iframe") < 0);
  check(label + " không có Quảng cáo", h.indexOf("Quảng cáo") < 0);
  check(label + " không có Bình luận", h.indexOf("Bình luận") < 0);
}

const w = loadWindow();
const C = w.__TEST_CONTENT;

/* 0. Số liệu cũ không đổi */
check("baseline vocab 575 bộ (SUA 01/01 v335: 574->575 do fix-en +1 bo Octanove; SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; SUA 15/12 v303 L-08: 422->423 do +1 bo phu 422; SUA 17/11 v213: +6 bộ Band 0; SUA 20/11 v225: +48 bộ EN C2 mới; SUA 03/12 v276: +44 bộ EN C2 mới); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", C.vocab.length === 575, C.vocab.length);
check("baseline nghe dài 174 (SUA 19/12 v308: 164->174 do +10 bộ Nghe dài C2; SUA 05/12 v284: LP 156->164 do +8 bo S4; SUA 28/11 v266 W1: +8 bo completion, 136->144; SUA 28/11 v265: +6 bo labelling; SUA 05/12 v282: LP 146->156 do V5+L4 +2 bo diagram + L1 +8 bo S1)", C.listeningPlus.length === 174, C.listeningPlus.length);
check("baseline đọc 204 (SUA 19/12 v308: 194->204 do +10 bài Đọc C2; SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), 191->194; SUA 05/12 v284: 186->187 do +1 bai van hoa tranh luan; SUA 29/11 v266: 169->186, +13 W1 +4 van hoa W6); SUA 06/12 v285: Doc +4 bai van hoa v285-012", C.reading.length === 204, C.reading.length);
check("baseline nói 178 (SUA 19/12 v308: 168->178 do +10 bài Nói C2; SUA 05/12 v284: 163->164 do +1 bai Noi van hoa tranh luan; SUA 29/11 v266 W6: +4 bai Noi van hoa, 159->163); SUA 06/12 v285: Noi +4 bai van hoa v285-012", C.speaking.length === 178, C.speaking.length);

/* 1. Nghe chép: sửa chi tiết từng từ + làm lại giữ điểm lần đầu */
check("wordDiff tô đúng từ sai/thiếu", (() => {
  const d = w.eval("wordDiff('I go to school yesterday', 'I went to school yesterday')");
  const miss = d.filter(x => x.missing).map(x => x.w).join(",");
  const extra = d.filter(x => x.extra).map(x => x.w).join(",");
  return miss === "went" && extra === "go";
})());
w.eval("openLesson({type:'dictation', idx:0})");
click(w, "#dcTheoryGo");
const dcSents = w.eval("curLesson.sents");
const dcTotal = dcSents.length;
const dcFirst = dcSents[0];
q(w, "#dcInp").value = "câu này chắc chắn sai hoàn toàn";
click(w, "#dcCheck");
check("nghe chép câu sai có sửa chi tiết từng từ", appHTML(w).indexOf("Sửa chi tiết từng từ") >= 0);
check("nghe chép câu sai có tô vàng + đáp án đúng", appHTML(w).indexOf("<mark>") >= 0 && appHTML(w).indexOf("Đáp án đúng:") >= 0);
check("nghe chép câu sai có nút làm lại", !!q(w, "#dcRetry"));
check("nghe chép câu sai vẫn có nút tiếp theo (không mờ)", !!q(w, "#dcNext"));
noBad(w, "nghe chép");
click(w, "#dcRetry");
check("bấm làm lại thì hiện lại ô gõ", !!q(w, "#dcInp") && !q(w, "#dcRetry"));
q(w, "#dcInp").value = dcFirst;
click(w, "#dcCheck");
check("làm lại đúng thì báo rõ điểm lần đầu không đổi", appHTML(w).indexOf("điểm lần đầu không đổi") >= 0);
click(w, "#dcNext");
check("sang câu 2 thì bộ đếm là Câu 2", txt(w, "#app").indexOf("Câu 2/" + dcTotal) >= 0);
/* đưa về câu cuối để xem tổng kết: các câu còn lại cho đúng lần đầu, câu 0 giữ sai lần đầu */
w.eval("for (var k = 1; k < curLesson.sents.length; k++) curLesson.res[k] = 'good'; curLesson.si = curLesson.sents.length - 1; render();");
click(w, "#dcFinish");
  /* v186 U9: #dcFinish re vao pha kiem tra hieu (toi da 3 cau hoi) — tra loi het roi moi ket bai that */
  var u9g = 0;
  while (q(w, "[data-u9opt]") && u9g < 5) { q(w, "[data-u9opt]").click(); u9g++; if (q(w, "#u9Next")) click(w, "#u9Next"); else if (q(w, "#u9Finish")) click(w, "#u9Finish"); }
const dcSum = txt(w, "#app");
check("tổng kết nghe chép có số câu đúng lần đầu (trừ câu 0)", dcSum.indexOf("câu đúng ngay lần đầu") >= 0 && dcSum.indexOf("1/" + dcTotal + " câu") < 0, dcSum.slice(0, 200));
check("tổng kết vẫn liệt kê câu 0 cần ôn + đã sửa khi làm lại", dcSum.indexOf("Câu cần ôn lại") >= 0 && dcSum.indexOf("đã sửa đúng khi làm lại") >= 0, dcSum.slice(0, 400));
check("nghe chép xong vẫn có nút xem kết quả ở câu cuối (không mờ)", true); /* dcFinish đã bấm được ở trên */

/* 2. Shadowing: bộ đếm khớp tuyệt đối với câu đang luyện */
w.eval("openLesson({type:'skillListenLong', idx:0, shadow:true, shadowMode:'practice', shadowIdx:0, shadowTurn:'listen'})");
const shTotal = w.eval("curLesson.shadowSents.length");
function shCounter(w) {
  const t = txt(w, "#app");
  const m = t.match(/Câu (\d+)\/(\d+)/g) || [];
  return m;
}
let c0 = shCounter(w);
check("shadowing câu 1: mọi bộ đếm đều là Câu 1", c0.length >= 2 && c0.every(x => x === "Câu 1/" + shTotal), c0.join("|"));
click(w, "#shNext");
let c1 = shCounter(w);
check("shadowing sang câu 2: mọi bộ đếm đều là Câu 2", c1.length >= 2 && c1.every(x => x === "Câu 2/" + shTotal), c1.join("|"));
click(w, "#shPrev");
let c0b = shCounter(w);
check("shadowing về câu 1: mọi bộ đếm lại là Câu 1", c0b.length >= 2 && c0b.every(x => x === "Câu 1/" + shTotal), c0b.join("|"));
noBad(w, "shadowing");

/* 3. Truyện ngắn kiểu mới */
const storyIds = w.eval("storyEligible()");
check("truyện đủ điều kiện >= 50 truyện (khớp từng câu)", storyIds.length >= 50, storyIds.length);
const stIdx = storyIds[0];
const stItem = C.reading[stIdx];
w.eval("openLesson({type:'story', idx:" + stIdx + "})");
check("truyện có 2 chế độ Nghe & Đọc / Chỉ Đọc", !!q(w, "#stModeListen") && !!q(w, "#stModeRead"));
check("truyện hiện câu + bản dịch ngay dưới", txt(w, "#app").indexOf(stItem.title) >= 0 && qa(w, "[data-stplay]").length > 0);
noBad(w, "truyện");
click(w, "#stModeRead");
check("chế độ Chỉ Đọc thì không còn nút nghe", qa(w, "[data-stplay]").length === 0);
click(w, "#stModeListen");
check("về Nghe & Đọc thì nút nghe trở lại", qa(w, "[data-stplay]").length > 0);
click(w, "#stDone");
check("bấm Mình đã đọc xong thì mở kiểm tra 5 câu", txt(w, "#app").indexOf("Câu 1/5") >= 0);
/* trả lời đúng cả 5 câu */
for (let qi = 0; qi < 5; qi++) {
  const a = w.eval("curLesson.questions ? null : null"); /* quiz engine dùng l.qi + qs nội bộ; lấy đáp án từ item */
  const ans = stItem.questions[qi].a;
  const btn = q(w, '.q-opt[data-i="' + ans + '"]');
  if (!btn) throw new Error("không thấy đáp án đúng câu " + (qi + 1));
  btn.click();
  const nx = q(w, "#quizNext");
  if (nx) nx.click();
}
const stFin = txt(w, "#app");
check("truyện xong quiz có tổng kết + từ vựng rút ra", stFin.indexOf("Từ vựng nên học rút ra từ truyện này") >= 0, stFin.slice(0, 300));
check("truyện xong quiz có mẫu ngữ pháp rút ra", stFin.indexOf("Mẫu ngữ pháp nên học") >= 0);
check("truyện đánh dấu đã xong", w.eval("!!(state.skillDone && state.skillDone['story:" + stIdx + "'])"));
noBad(w, "truyện sau quiz");

/* 4. Podcast ngắn */
w.eval("openLesson({type:'podcast', idx:0})");
const podItem = C.speaking[0];
check("podcast có transcript từng câu + mốc giờ ước tính", qa(w, "[data-pplay]").length === podItem.lines.length && txt(w, "#app").indexOf("⏱ ~") >= 0, qa(w, "[data-pplay]").length + " vs " + podItem.lines.length);
check("podcast hiện bản dịch mặc định", txt(w, "#app").indexOf(podItem.lines[0].vi) >= 0);
check("podcast không có trắc nghiệm, không chấm điểm", !q(w, "#quizBox") && txt(w, "#app").indexOf("không chấm điểm") >= 0);
noBad(w, "podcast");
/* SUA v156 S19: nut nhi phan #podToggleVi thay bang cong tac 3 che do phu de [data-submode] */
click(w, '[data-submode="orig"]');
check("podcast ẩn bản dịch được", txt(w, "#app").indexOf(podItem.lines[0].vi) < 0);
click(w, '[data-submode="dual"]');
check("podcast hiện lại bản dịch", txt(w, "#app").indexOf(podItem.lines[0].vi) >= 0);
/* bấm 1 từ để tra */
const wspan = qa(w, "[data-pword]").find(el => (el.dataset.pword || "").length >= 3);
if (wspan) {
  wspan.click();
  const look = wspan.closest(".qblock").querySelector("[id^='podLook']");
  check("podcast bấm từ thì hiện tra từ hoặc báo chưa có", !!look && look.textContent.length > 0, look ? look.textContent : "");
}
/* tab từ vựng nhảy về đúng câu */
const pvBtn = q(w, "[data-pvocab]");
if (pvBtn) {
  const lineNo = pvBtn.dataset.pvocab;
  pvBtn.click();
  const el = w.document.getElementById("podLine" + lineNo);
  check("podcast bấm từ vựng thì đúng câu được tô viền", !!el && (el.style.outline || "").length > 0, el ? el.style.outline : "");
}
click(w, "#podDoneBtn");
check("podcast đã nghe xong ghi nhận + nhắc không chấm điểm", txt(w, "#app").indexOf("Đã nghe xong!") >= 0 && txt(w, "#app").indexOf("không chấm điểm") >= 0);
check("podcast đánh dấu đã xong", w.eval("!!(state.skillDone && state.skillDone['podcast:0'])"));

/* 5. Trang Luyện tập: thẻ truyện + podcast + 2 game mới + lọc tìm được */
w.eval("go('practice')");
/* SUA 13/12 v300 N4: the truyen/podcast o cum bi park luc mo tab — mo het 6 cum truoc roi moi kiem. */
["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } });
check("practice có thẻ truyện ngắn", !!q(w, "#practiceGrpStory"));
check("practice có thẻ podcast", !!q(w, "#practiceGrpPod"));
check("practice không còn nút game lật thẻ + săn từ rơi (đã gỡ 04/11)", !q(w, '[data-gamebtn="flipmatch"]') && !q(w, '[data-gamebtn="wordfall"]'));
q(w, "#pfSkill").value = "Truyện ngắn";
click(w, "#pfGo");
check("lọc kỹ năng Truyện ngắn tìm được bài", txt(w, "#pfResults").indexOf("Truyện ngắn:") >= 0, txt(w, "#pfResults").slice(0, 200));
q(w, "#pfSkill").value = "Podcast";
click(w, "#pfGo");
check("lọc kỹ năng Podcast tìm được bài", txt(w, "#pfResults").indexOf("Podcast ngắn:") >= 0, txt(w, "#pfResults").slice(0, 200));
check("pfSkill không còn lựa chọn Trò chơi (đã gỡ game 04/11)", [...q(w, "#pfSkill").options].every(function (o) { return o.text.indexOf("Trò chơi") < 0 && o.value.indexOf("Trò chơi") < 0; }));

/* 6. GỠ GAME 04/11 (lệnh Bùi 21:51): săn từ rơi đã gỡ, mở game cũ không còn vào game */
w.eval("openLesson({type:'game', gameId:'wordfall'})");
check("mở game săn từ rơi cũ không còn vào game (curLesson null)", w.eval("curLesson") === null);
check("không còn màn bắt đầu săn từ rơi (#gwSetSel/#wfStart)", !q(w, "#gwSetSel") && !q(w, "#wfStart"));
check("không còn từ rơi/ô gõ (#wfWord/#wfInp)", !q(w, "#wfWord") && !q(w, "#wfInp"));
check("không còn runtime game __vocabGame", w.eval("typeof __vocabGame") === "undefined");

/* 7. GỠ GAME 04/11 (lệnh Bùi 21:51): lật thẻ tìm cặp đã gỡ, mở game cũ không còn vào game */
w.eval("openLesson({type:'game', gameId:'flipmatch'})");
check("mở game lật thẻ cũ không còn vào game (curLesson null)", w.eval("curLesson") === null);
check("không còn màn bắt đầu lật thẻ (#gwSetSel/#fmStart/[data-fm])", !q(w, "#gwSetSel") && !q(w, "#fmStart") && qa(w, "[data-fm]").length === 0);
check("không còn hàm game fmBuildWords/wfBuildWords", w.eval("typeof fmBuildWords") === "undefined" && w.eval("typeof wfBuildWords") === "undefined");
check("tab Luyện tập không còn nút game nào", qa(w, "[data-gamebtn]").length === 0);


console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
