/* Màn viết chữ: nút chữ trước/sau chuyển xuống DƯỚI khung tập (gần tay người
   học), không còn chen ở thẻ thông tin phía trên; "Về danh sách" thành link
   mờ; chỉ còn đúng 1 nút chính trên màn (nút của khung tập). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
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
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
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
  check("N5 màn viết chữ chỉ còn đúng 1 nút chính (nút 'Viết từ trí nhớ')", w.document.querySelectorAll("#app .btn-primary").length === 1, "số nút chính: " + w.document.querySelectorAll("#app .btn-primary").length);
  check("N6 thẻ thông tin phía trên KHÔNG còn chứa nút chữ trước/sau", (() => {
    const first = w.document.querySelector("#app .qblock");
    return !!first && !first.querySelector("#zhStrokeNextChar") && !first.querySelector("#zhStrokePrevChar");
  })());
  nx.click();
  check("N7 bấm Chữ sau: sang chữ 上", w.eval("curLesson") && w.eval("curLesson.han") === "上", w.eval("curLesson") && w.eval("curLesson.han"));
  w.document.querySelector("#zhStrokePrevChar").click();
  check("N8 bấm Chữ trước: về chữ 人", w.eval("curLesson") && w.eval("curLesson.han") === "人", w.eval("curLesson") && w.eval("curLesson.han"));
  w.document.querySelector("#zhStrokeBackList").click();
  check("N9 bấm Về danh sách: về tab Luyện tập Trung", !!w.document.querySelector("#zhStrokeCard"));
}

console.log("TỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
