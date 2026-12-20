/* Test dot tinh chinh Parroto 3 (03/11/2026): cong tac an/hien, cham tu de tra/luu,
   the bai thong nhat (trinh do/thoi luong/dau xong), hinh SVG tu ve, trang thai rong,
   khong nhan tra phi trong luoi bai. Giu nguyen mau/font/he thi giac san co.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_parroto3.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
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
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + String(extra).slice(0, 300) : "")); }
}

const w = loadWindow();
const C = w.__TEST_CONTENT;

/* 0. Baseline không đổi + tab Luyện tập vẫn đúng 1 nút chính */
check("baseline vocab 323 bộ", C.vocab.length === 323);
w.eval("go('practice')");
const prims = qa(w, "#app .btn-primary");
check("practice vẫn đúng 1 nút chính (Tiếp theo nên luyện)", prims.length === 1 && prims[0].textContent.trim() === "Tiếp theo nên luyện", prims.map(b => b.textContent.trim()).join("|"));

/* 1. Thẻ chọn truyện/podcast: dòng meta + dấu xong */
check("thẻ truyện có dòng meta trình độ/câu/phút", !!q(w, "#storyMeta") && txt(w, "#storyMeta").indexOf("Trình độ:") >= 0 && txt(w, "#storyMeta").indexOf("Khoảng") >= 0 && txt(w, "#storyMeta").indexOf("phút") >= 0, txt(w, "#storyMeta"));
check("thẻ podcast có dòng meta trình độ/câu/phút", !!q(w, "#podMeta") && txt(w, "#podMeta").indexOf("Trình độ:") >= 0 && txt(w, "#podMeta").indexOf("Khoảng") >= 0, txt(w, "#podMeta"));
const stSel = q(w, "#storySel");
const firstMeta = txt(w, "#storyMeta");
stSel.value = String(w.eval("storyEligible()")[1] || stSel.value);
stSel.dispatchEvent(new w.Event("change", { bubbles: true }));
check("đổi truyện thì dòng meta cập nhật", txt(w, "#storyMeta").length > 0, txt(w, "#storyMeta"));
stSel.value = String(w.eval("storyEligible()")[0]);
stSel.dispatchEvent(new w.Event("change", { bubbles: true }));

/* 2. Truyện: SVG chủ đề + ẩn/hiện bản dịch + bấm từ tra/lưu */
const stIdx = w.eval("storyEligible()")[0];
const stItem = C.reading[stIdx];
w.eval("openLesson({type:'story', idx:" + stIdx + "})");
check("truyện có hình SVG tự vẽ theo chủ đề", !!q(w, "#app svg") && txt(w, "#app").indexOf("hình tự vẽ") >= 0);
check("truyện có nút ẩn bản dịch", !!q(w, "#stToggleVi"));
const stVi0 = stItem.translation;
check("truyện mặc định hiện bản dịch", txt(w, "#app").indexOf(stVi0.split(/(?<=[.!?])\s+/)[0].slice(0, 30)) >= 0);
click(w, "#stToggleVi");
check("truyện ẩn bản dịch được", !!q(w, "#stToggleVi") && txt(w, "#app").indexOf("Hiện bản dịch") >= 0);
click(w, "#stToggleVi");
check("truyện hiện lại bản dịch", txt(w, "#app").indexOf("Ẩn bản dịch") >= 0);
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
check("truyện đã xong thì ô chọn hiện dấu xong", q(w, "#storySel").textContent.indexOf("✓") >= 0);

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

/* 4. Game: dòng meta theo bộ */
w.eval("openLesson({type:'game', gameId:'wordfall'})");
check("game săn từ rơi có dòng meta số từ/mạng (v58)", !!q(w, "#gwMeta") && txt(w, "#gwMeta").indexOf("10 từ") >= 0 && txt(w, "#gwMeta").indexOf("3 mạng") >= 0, txt(w, "#gwMeta"));
w.eval("openLesson({type:'game', gameId:'flipmatch'})");
check("game lật thẻ có dòng meta số cặp/mạng (v58)", !!q(w, "#gwMeta") && txt(w, "#gwMeta").indexOf("6 cặp") >= 0 && txt(w, "#gwMeta").indexOf("3 mạng") >= 0, txt(w, "#gwMeta"));

/* 5. Lọc rỗng: hình trạng thái rỗng + không nhãn trả phí */
w.eval("go('practice')");
q(w, "#pfSkill").value = "";
q(w, "#pfTopic").value = "zzzz_khong_co_bai_nao_12345";
click(w, "#pfGo");
check("lọc rỗng có hình SVG trạng thái rỗng", !!q(w, "#pfResults svg") && txt(w, "#pfResults").indexOf("Không tìm thấy bài nào khớp") >= 0);
check("màn mới không có nhãn trả phí/VIP/mua lượt", (() => {
  const screens = [];
  w.eval("openLesson({type:'story', idx:" + stIdx + "})"); screens.push(txt(w, "#app"));
  w.eval("openLesson({type:'podcast', idx:0})"); screens.push(txt(w, "#app"));
  w.eval("openLesson({type:'game', gameId:'wordfall'})"); screens.push(txt(w, "#app"));
  return screens.every(t => t.indexOf("VIP") < 0 && t.indexOf("Trả phí") < 0 && t.indexOf("Mua lượt") < 0 && t.indexOf("Mua thêm") < 0);
})());

console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
