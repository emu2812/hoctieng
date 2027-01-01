/* Test dot tinh chinh Parroto 3 (03/11/2026): cong tac an/hien, cham tu de tra/luu,
   the bai thong nhat (trinh do/thoi luong/dau xong), hinh SVG tu ve, trang thai rong,
   khong nhan tra phi trong luoi bai. Giu nguyen mau/font/he thi giac san co.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto3.js */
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
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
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

const w = loadWindow();
/* SUA 13/12 v300 N4: the truyen/podcast o cum Giai tri (G5) bi park luc mo tab — mo cum truoc roi moi dung. */
/* SUA 13/12 v300 N4: the truyen/podcast o cum Luyen nghe-noi-doc-viet (G3), khong phai Giai tri (G5) — mo ca 2 cum (do that: mo G3 xong #practiceGrpStory/#storyMeta moi hien). */
function openG5(w) { ["G3", "G5"].forEach(function (g6) { const c = w.document.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); }

const C = w.__TEST_CONTENT;

/* 0. Baseline không đổi + tab Luyện tập vẫn đúng 1 nút chính */
check("baseline vocab 575 bộ (SUA 01/01 v335: 574->575 do fix-en +1 bo Octanove; SUA 19/12 v308: 423->574 do Đợt A +151 bộ từ lõi EN; SUA 15/12 v303 L-08: 422->423 do +1 bo phu 422; SUA 17/11 v213: +6 bộ Band 0; SUA 20/11 v225: +48 bộ EN C2 mới; SUA 03/12 v276: +44 bộ EN C2 mới); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280)", C.vocab.length === 575);
w.eval("go('practice')");
openG5(w);
const prims = qa(w, "#app .btn-primary");
check("practice vẫn đúng 1 nút chính (Tiếp theo nên luyện)", prims.length === 1 && prims[0].textContent.trim() === "Tiếp theo nên luyện", prims.map(b => b.textContent.trim()).join("|"));

/* 1. Thẻ chọn truyện/podcast: dòng meta + dấu xong
   (v304 S2) ô chọn <select> #storySel/#podSel đã thay bằng danh sách tìm được:
   ô tìm kiếm #storySearch/#podSearch + danh sách nút [data-s2pick] (hiện 10,
   bấm #storyMore/#podMore xem thêm) + dòng đếm #storyMeta/#podMeta.
   Trình độ nay in ngay trên từng nút ("… · Band X"); số câu/phút của từng bài
   vẫn có trong storyMetaText()/podMetaText() (dùng khi mở bài). */
function metaCount(m) { const mm = (m || "").match(/Tìm thấy (\d+)/); return mm ? +mm[1] : -1; }
check("thẻ truyện có dòng meta đếm + trình độ trên từng nút", !!q(w, "#storyMeta") && txt(w, "#storyMeta").indexOf("Tìm thấy 175") >= 0 && txt(w, "#storyMeta").indexOf("hiện 10") >= 0 && txt(w, "#storyMeta").indexOf("Xem thêm") >= 0 && qa(w, "#storyList [data-s2pick]").length === 10 && qa(w, "#storyList [data-s2pick]").every(function (b) { return b.textContent.indexOf("Band") >= 0; }) && txt(w, "#storyMore").indexOf("165 còn lại") >= 0, txt(w, "#storyMeta"));
check("thẻ podcast có dòng meta đếm + trình độ trên từng nút", !!q(w, "#podMeta") && txt(w, "#podMeta").indexOf("Tìm thấy 178") >= 0 && txt(w, "#podMeta").indexOf("hiện 10") >= 0 && txt(w, "#podMeta").indexOf("Xem thêm") >= 0 && qa(w, "#podList [data-s2pick]").length === 10 && qa(w, "#podList [data-s2pick]").every(function (b) { return b.textContent.indexOf("Band") >= 0; }) && txt(w, "#podMore").indexOf("168 còn lại") >= 0, txt(w, "#podMeta"));
const firstMeta = txt(w, "#storyMeta");
const stSearch = q(w, "#storySearch");
stSearch.value = "Môi trường";
stSearch.dispatchEvent(new w.Event("input", { bubbles: true }));
check("gõ tìm truyện thì dòng meta cập nhật (lọc hẹp lại)", metaCount(txt(w, "#storyMeta")) >= 1 && metaCount(txt(w, "#storyMeta")) < 175, txt(w, "#storyMeta"));
stSearch.value = "";
stSearch.dispatchEvent(new w.Event("input", { bubbles: true }));
check("xóa ô tìm thì dòng meta về đủ 175 truyện (SUA 19/12 v308: 167->175 do +8 truyện C2)", txt(w, "#storyMeta").indexOf("Tìm thấy 175") >= 0, txt(w, "#storyMeta"));

/* 2. Truyện: SVG chủ đề + ẩn/hiện bản dịch + bấm từ tra/lưu */
const stIdx = w.eval("storyEligible()")[0];
const stItem = C.reading[stIdx];
w.eval("openLesson({type:'story', idx:" + stIdx + "})");
check("truyện có hình SVG tự vẽ theo chủ đề", !!q(w, "#app svg") && txt(w, "#app").indexOf("hình tự vẽ") >= 0);
/* SUA v156 S19: nut nhi phan #stToggleVi thay bang cong tac 3 che do phu de [data-submode] */
check("truyện có công tắc 3 chế độ phụ đề", qa(w, "[data-submode]").length === 3);
const stVi0 = stItem.translation;
check("truyện mặc định hiện bản dịch", txt(w, "#app").indexOf(stVi0.split(/(?<=[.!?])\s+/)[0].slice(0, 30)) >= 0);
click(w, '[data-submode="orig"]');
check("truyện ẩn bản dịch được", txt(w, "#app").indexOf(stVi0.split(/(?<=[.!?])\s+/)[0].slice(0, 30)) < 0);
click(w, '[data-submode="dual"]');
check("truyện hiện lại bản dịch", txt(w, "#app").indexOf(stVi0.split(/(?<=[.!?])\s+/)[0].slice(0, 30)) >= 0);
const stBank = w.eval("Object.keys(podWordViMap())");
const stSpan = qa(w, "[data-stword]").find(el => stBank.indexOf(el.dataset.stword || "") >= 0);
if (stSpan) {
  stSpan.click();
  const box = stSpan.closest(".qblock").querySelector("[id^='stLook']");
  check("truyện bấm từ thì hiện tra từ hoặc báo chưa có", !!box && box.textContent.length > 0, box ? box.textContent : "");
  const saveBtn = box ? box.querySelector("[data-stsave]") : null;
  if (saveBtn) {
    saveBtn.click();
    const keys = w.eval("Object.keys(state.hard || {}).filter(function(k){ return k.indexOf('srs:saved:story') >= 0; })");
    check("truyện lưu từ vào ôn tập chung (SRS)", keys.length >= 1, JSON.stringify(keys));
    const item = w.eval("state.hard[Object.keys(state.hard).filter(function(k){ return k.indexOf('srs:saved:story') >= 0; })[0]]");
    check("từ lưu có dạng hỏi nghĩa + đáp án", !!item && item.q.indexOf("nghĩa tiếng Việt là gì?") >= 0 && Array.isArray(item.options) && item.options.length === 3, item ? item.q : "");
  } else {
    check("truyện từ chưa có kho thì không có nút lưu (báo rõ)", box.textContent.indexOf("chưa có trong kho") >= 0, box.textContent);
  }
}
/* huy hiệu tóm tắt cuối bài truyện */
click(w, "#stDone");
for (let qi = 0; qi < 5; qi++) {
  const ans = stItem.questions[qi].a;
  const btn = q(w, '.q-opt[data-i="' + ans + '"]');
  if (!btn) throw new Error("không thấy đáp án đúng câu " + (qi + 1));
  btn.click();
  const nx = q(w, "#quizNext");
  if (nx) nx.click();
}
check("truyện xong quiz có huy hiệu SVG tóm tắt", !!q(w, "#app svg"));
/* dấu xong hiện ở ô chọn truyện */
w.eval("go('practice')");
openG5(w);
/* (v304 S2) dấu xong nay in trên nút truyện trong danh sách: tìm theo tên bài để
   nút hiện ra dù truyện không nằm trong 10 nút đầu. */
(function () { const s = q(w, "#storySearch"); s.value = C.reading[stIdx].title; s.dispatchEvent(new w.Event("input", { bubbles: true })); })();
check("truyện đã xong thì ô chọn hiện dấu xong", (function () { const b = q(w, '#storyList [data-s2pick="' + stIdx + '"]'); return !!b && b.textContent.indexOf("✓") >= 0; })());

/* 3. Podcast: chế độ Chỉ nghe + lưu từ + huy hiệu */
w.eval("openLesson({type:'podcast', idx:0})");
const podItem = C.speaking[0];
check("podcast có nút Chỉ nghe (ẩn chữ)", !!q(w, "#podListenOnly"));
const podEn0 = podItem.lines[0].en;
check("podcast mặc định hiện transcript", txt(w, "#app").indexOf(podEn0.slice(0, 30)) >= 0);
click(w, "#podListenOnly");
check("podcast Chỉ nghe thì ẩn transcript tiếng Anh", txt(w, "#app").indexOf(podEn0.slice(0, 30)) < 0 && !!q(w, "#podListenOnly") && txt(w, "#app").indexOf("Hiện transcript") >= 0);
check("podcast Chỉ nghe vẫn còn nút nghe từng câu", qa(w, "[data-pplay]").length === podItem.lines.length);
click(w, "#podListenOnly");
check("podcast hiện lại transcript", txt(w, "#app").indexOf(podEn0.slice(0, 30)) >= 0);
const pBank = w.eval("Object.keys(podWordViMap())");
const pSpan = qa(w, "[data-pword]").find(el => pBank.indexOf(el.dataset.pword || "") >= 0);
if (pSpan) {
  pSpan.click();
  const box = pSpan.closest(".qblock").querySelector("[id^='podLook']");
  const saveBtn = box ? box.querySelector("[data-psave]") : null;
  if (saveBtn) {
    saveBtn.click();
    const keys = w.eval("Object.keys(state.hard || {}).filter(function(k){ return k.indexOf('srs:saved:podcast') >= 0; })");
    check("podcast lưu từ vào ôn tập chung (SRS)", keys.length >= 1, JSON.stringify(keys));
  } else {
    check("podcast từ chưa có kho thì không có nút lưu", box.textContent.indexOf("chưa có trong kho") >= 0, box.textContent);
  }
}
click(w, "#podDoneBtn");
check("podcast xong có huy hiệu SVG tóm tắt", !!q(w, "#app svg"));

/* 4. Game v58 da go (SUA v287 F-B, D3 muc 2a/2b): game lat the + san tu roi
   da go theo lenh Bui 21:51 04/11 — khong con #gwMeta trong code live
   (xem test_parroto2.js:184-195). Thay 2 check meta cu bang assert go game. */
w.eval("openLesson({type:'game', gameId:'wordfall'})");
check("game săn từ rơi cũ không còn vào game (curLesson null, không #gwMeta)", w.eval("curLesson") === null && !q(w, "#gwMeta"));
w.eval("openLesson({type:'game', gameId:'flipmatch'})");
check("game lật thẻ cũ không còn vào game (curLesson null, không #gwMeta)", w.eval("curLesson") === null && !q(w, "#gwMeta"));

/* 5. Lọc rỗng: hình trạng thái rỗng + không nhãn trả phí */
w.eval("go('practice')");
openG5(w);
q(w, "#pfSkill").value = "";
q(w, "#pfTopic").value = "zzzz_khong_co_bai_nao_12345";
click(w, "#pfGo");
check("lọc rỗng có hình SVG trạng thái rỗng", !!q(w, "#pfResults svg") && txt(w, "#pfResults").indexOf("Không tìm thấy bài nào khớp") >= 0);
/* SUA v287 F-B (D3 muc 2a): man game cu wordfall chi la man trong (khong kiem duoc gi).
   Chuyen man thu 3 sang tab Tro choi (hub 5 game g71 con ton tai). */
w.eval("go('games')");
check("màn Trò chơi (g71) có đủ 5 game", qa(w, "[data-g71game]").length >= 5, qa(w, "[data-g71game]").map(function (b) { return b.getAttribute("data-g71game"); }).join(","));
check("màn mới không có nhãn trả phí/VIP/mua lượt", (() => {
  const screens = [];
  w.eval("openLesson({type:'story', idx:" + stIdx + "})"); screens.push(txt(w, "#app"));
  w.eval("openLesson({type:'podcast', idx:0})"); screens.push(txt(w, "#app"));
  w.eval("go('games')"); screens.push(txt(w, "#app"));
  return screens.every(t => t.indexOf("VIP") < 0 && t.indexOf("Trả phí") < 0 && t.indexOf("Mua lượt") < 0 && t.indexOf("Mua thêm") < 0);
})());

console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
