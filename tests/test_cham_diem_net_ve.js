// Viet chu nho kieu tu vung — thay the Cham diem (28/10/2026).
// Ly do: kiem chung doi khang cho thay may cham khong dat cuc chinh xac
// (chu thu nho 0.3x van 100 diem; ve 入 thay cho 人 van 82 diem) nen bo han
// nut Cham diem + ham cham, thay bang luong: Viet tu tri nho -> So voi mau
// -> tu danh dau Nho roi / Chua nho (vao hang doi on SRS zhHard kind "stroke").
// Quy uoc: chay voi NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const dir = "/home/hatch/workspace/ielts-rebuild";
const html = fs.readFileSync(dir + "/index.html", "utf8");
const config = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8");
const content = fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content.js", "utf8");
const contentNew = fs.readFileSync(dir + "/content-new.js", "utf8");
const inlines = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);

function loadWindow() {
  const dom = new JSDOM(html, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.SpeechSynthesisUtterance = function () {};
  w.indexedDB = { open: () => ({ onsuccess: null, onerror: null, onupgradeneeded: null }) };
  try {
    Object.defineProperty(w.navigator, "mediaDevices", {
      value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
      configurable: true,
    });
  } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
  w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  w.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
  w.IntersectionObserver = function () { this.observe = () => {}; this.disconnect = () => {}; };
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.eval(config + "\n" + content + "\n" + contentNew + "\n" + inlines.join("\n"));
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  return w;
}

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const txt = (w, sel) => { const el = w.document.querySelector(sel); return el ? el.textContent || "" : ""; };
const click = (w, sel) => { const el = w.document.querySelector(sel); if (el) el.click(); return !!el; };

const w = loadWindow();
w.eval("lessonStart = Date.now(); openLesson({type:'zhStroke', han:'人'})");

// A. Che do hoc: canvas + Hien mau mo + Xoa + Viet tu tri nho; KHONG con Cham diem / may uoc luong.
check("A che do hoc: canvas + Hien mau mo + Xoa + Viet tu tri nho, KHONG Cham diem",
  !!w.document.querySelector("#zhWriteCanvas") && !!w.document.querySelector("#zhCanvasModel")
  && !!w.document.querySelector("#zhCanvasClear") && !!w.document.querySelector("#zhRecallBtn")
  && !w.document.querySelector("#zhCanvasScore") && !txt(w, "#app").includes("Chấm điểm")
  && !txt(w, "#app").includes("máy ước lượng"));

// B. Vao che do nho: tieu de doi, an chu Han + video, hien nut So voi mau.
click(w, "#zhRecallBtn");
check("B Viet tu tri nho: tieu de doi, an chu Han + video, co nut So voi mau",
  (txt(w, "#app") || "").includes("Viết chữ từ trí nhớ")
  && !w.document.querySelector(".zh-han") && !w.document.querySelector("#zhStrokeVideoFrame")
  && !!w.document.querySelector("#zhCompareBtn") && !w.document.querySelector("#zhCanvasModel"));

// C. So voi mau khi canvas trong: nhac viet truoc, khong sang che do so.
click(w, "#zhCompareBtn");
check("C So voi mau khi canvas trong: nhac viet truoc, chua sang che do so",
  txt(w, "#zhRecallMsg").includes("Viết vào khung trước đã") && w.eval("curLesson.compared") !== true);

// D. Co net ve roi bam So voi mau: sang che do so, mau mo bat, co 2 nut danh dau.
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}],[{x:140,y:40},{x:240,y:220}]];");
click(w, "#zhCompareBtn");
check("D So voi mau khi co net: sang che do so, mau mo bat, co Nho roi / Chua nho / Viet lai",
  w.eval("curLesson.compared") === true && w.eval("curLesson.modelOn") === true
  && !!w.document.querySelector("#zhRememberedBtn") && !!w.document.querySelector("#zhForgotBtn")
  && !!w.document.querySelector("#zhRewriteBtn") && !!w.document.querySelector(".zh-han"));

// E. Viet lai: ve che do nho, xoa net, tat mau.
click(w, "#zhRewriteBtn");
check("E Viet lai: ve che do nho, net da xoa, mau tat",
  w.eval("curLesson.compared") === false && w.eval("curLesson.writeStrokes.length") === 0
  && w.eval("curLesson.modelOn") === false && !!w.document.querySelector("#zhCompareBtn"));

// F. Chua nho: ghi zhHard kind stroke, hen ngay mai, sang chu sau.
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}],[{x:140,y:40},{x:240,y:220}]];");
click(w, "#zhCompareBtn");
click(w, "#zhForgotBtn");
const hard = w.eval("state.zhHard['stroke:人']");
const tomorrow = w.eval("addDaysStr(todayStr(), 1)");
check("F Chua nho: ghi zhHard stroke:人, hen ngay mai, sang chu sau",
  !!hard && hard.kind === "stroke" && hard.han === "人" && hard.fails === 1 && hard.due === tomorrow
  && w.eval("curLesson.han") === "上",
  hard ? JSON.stringify(hard) : "no entry");

// G. Nho roi: tinh 1 lan on dung cach quang (streak 1), sang chu sau.
w.eval("openLesson({type:'zhStroke', han:'人'})");
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}],[{x:140,y:40},{x:240,y:220}]];");
click(w, "#zhRecallBtn");
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}],[{x:140,y:40},{x:240,y:220}]];");
click(w, "#zhCompareBtn");
click(w, "#zhRememberedBtn");
const hard2 = w.eval("state.zhHard['stroke:人']");
check("G Nho roi khi chua den hen: V15 due-gate chan, streak giu 0, due giu ngay mai, sang chu sau (SUA 29/11 v268 V15: zhHardJudge tra null khi due > hom nay, nhu tcTpHardJudge90)",
  !!hard2 && hard2.streak === 0 && hard2.due === tomorrow && !hard2.done && w.eval("curLesson.han") === "上",
  hard2 ? JSON.stringify(hard2) : "no entry");

// G2. Nho roi khi da den hen: tinh 1 lan on dung cach quang (streak 1), sang chu sau.
w.eval("state.zhHard['stroke:人'].due = todayStr();");
w.eval("openLesson({type:'zhStroke', han:'人'})");
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}],[{x:140,y:40},{x:240,y:220}]];");
click(w, "#zhRecallBtn");
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}],[{x:140,y:40},{x:240,y:220}]];");
click(w, "#zhCompareBtn");
click(w, "#zhRememberedBtn");
const hard3 = w.eval("state.zhHard['stroke:人']");
check("G2 Nho roi khi da den hen: streak len 1 (chua tot nghiep ngay), due = hom nay + 3 (RB_INTERVALS[1]), sang chu sau",
  !!hard3 && hard3.streak === 1 && !hard3.done && hard3.due === w.eval("addDaysStr(todayStr(), 3)") && w.eval("curLesson.han") === "上",
  hard3 ? JSON.stringify(hard3) : "no entry");

// H. Xem lai bai: ve che do hoc, video + chu Han hien lai.
w.eval("openLesson({type:'zhStroke', han:'人'})");
click(w, "#zhRecallBtn");
click(w, "#zhRecallBackBtn");
check("H Xem lai bai: ve che do hoc, video + chu Han hien lai",
  !!w.document.querySelector("#zhStrokeVideoFrame") && !!w.document.querySelector(".zh-han")
  && !!w.document.querySelector("#zhRecallBtn"));

// I. Xoa: xoa sach net ve.
w.eval("curLesson.writeStrokes = [[{x:60,y:30},{x:90,y:200}]];");
click(w, "#zhCanvasClear");
check("I Xoa: xoa sach net ve", w.eval("curLesson.writeStrokes.length") === 0);

// J. Du lieu net (30 chu): st/d khop + path parse duoc (du lieu giu nguyen lam tham chieu).
const zhCount = w.eval("ZH_STROKES.length");
const dataOk = w.eval("ZH_STROKES.every(function(e){ return e.st && e.d && e.st.length === e.d.length && e.d.every(function(d){ return zhPathToPoints(d).length >= 2; }); })");
check("J du lieu net (" + zhCount + " chu): st/d khop + path parse duoc", dataOk === true);

console.log("RESULT pass=" + pass + " fail=" + fail);
process.exit(fail ? 1 : 0);
