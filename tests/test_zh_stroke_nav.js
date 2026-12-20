/* Màn viết chữ: nút chữ trước/sau chuyển xuống DƯỚI khung tập (gần tay người
   học), không còn chen ở thẻ thông tin phía trên; "Về danh sách" thành link
   mờ; chỉ còn đúng 1 nút chính trên màn (nút của khung tập). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (ok) console.log("PASS " + name); else { fails++; console.log("FAIL " + name + (info ? " | " + info : "")); } }
function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return { dom, w };
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : null; }
function guestZh(w) {
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat track ZH + state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.track='zh'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  w.document.querySelector('[data-track-switch="zh"]').click();
}
function order(w, selA, selB) {
  const els = [...w.document.querySelectorAll("#app *")];
  const ia = els.findIndex((el) => el.matches && el.matches(selA));
  const ib = els.findIndex((el) => el.matches && el.matches(selB));
  return { ia, ib };
}

{
  const { w } = loadWindow();
  guestZh(w);
  w.eval("openLesson({type:'zhStroke', han:'人'})");
  const o = order(w, "#zhWriteCanvas", "#zhStrokeNextChar");
  check("N1 nút Chữ sau nằm DƯỚI khung tập viết (sau canvas trong DOM)", o.ia > -1 && o.ib > -1 && o.ia < o.ib, "canvas=" + o.ia + " next=" + o.ib);
  const o2 = order(w, "#zhWriteCanvas", "#zhStrokePrevChar");
  check("N2 nút Chữ trước cũng nằm dưới khung tập", o2.ia > -1 && o2.ib > -1 && o2.ia < o2.ib, "canvas=" + o2.ia + " prev=" + o2.ib);
  const nx = w.document.querySelector("#zhStrokeNextChar");
  const pv = w.document.querySelector("#zhStrokePrevChar");
  const bl = w.document.querySelector("#zhStrokeBackList");
  check("N3 nút chữ trước/sau đều là nút phụ (không tranh nút chính của khung tập)", !!nx && !!pv && !nx.classList.contains("btn-primary") && !pv.classList.contains("btn-primary"), (nx ? nx.className : "?") + " / " + (pv ? pv.className : "?"));
  check("N4 'Về danh sách viết chữ' thành link mờ, không còn là nút pill", !!bl && bl.classList.contains("dimlink"), bl ? bl.className : "không thấy");
  check("N5 màn viết chữ có đúng 1 nút chính là 'Nét tiếp theo' #zhOrderNext; #zhRecallBtn 'Viết từ trí nhớ' xuong nut thuong (SUA 13/12 v300 N12 — REPORT_C.md:170: 2 -> 1, demote nut phu; dong goc test_v120_simple_card.js: nut Nghe ha sau khi tra loi)", (() => {
    const ids = [...w.document.querySelectorAll("#app .btn-primary")].map(b => b.id);
    const rb = w.document.querySelector("#zhRecallBtn");
    return ids.length === 1 && ids.includes("zhOrderNext") && !!rb && !rb.classList.contains("btn-primary");
  })(), "số nút chính: " + w.document.querySelectorAll("#app .btn-primary").length);
  check("N6 thẻ thông tin phía trên KHÔNG còn chứa nút chữ trước/sau", (() => {
    const first = w.document.querySelector("#app .qblock");
    return !!first && !first.querySelector("#zhStrokeNextChar") && !first.querySelector("#zhStrokePrevChar");
  })());
  nx.click();
  check("N7 bấm Chữ sau: sang chữ 上", w.eval("curLesson") && w.eval("curLesson.han") === "上", w.eval("curLesson") && w.eval("curLesson.han"));
  w.document.querySelector("#zhStrokePrevChar").click();
  check("N8 bấm Chữ trước: về chữ 人", w.eval("curLesson") && w.eval("curLesson.han") === "人", w.eval("curLesson") && w.eval("curLesson.han"));
  w.document.querySelector("#zhStrokeBackList").click();
  /* SUA 13/12 v300 N4: ve tab Luyen tap thi cum G3 (chua #zhStrokeCard) bi park — mo cum truoc roi moi kiem. */
  (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  check("N9 bấm Về danh sách: về tab Luyện tập Trung", !!w.document.querySelector("#zhStrokeCard"));
}

console.log("TỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
