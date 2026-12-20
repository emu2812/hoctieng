// v283 §6.9 (05/12/2026): pin CEFR Speaking/Writing TOEIC vao man ket qua thi thu.
// - Noi: diem AI /100 -> uoc luong /200 (nhan 2, lam tron buoc 10) -> cefrOfToeicSpeaking.
//   Man ket qua = speakExamAiHTML (chi TC, chi khi da co AI cham day du).
// - Viet: AI cham theo thang band 0-9 (khong co /200) nen CEFR quy tu band AI qua
//   ieltsBandCefr (bang da co tren web); cefrOfToeicWriting pin o muc ham (moi bien).
//   Man ket qua = renderTcWrite buoc 5 (callAiTutorWriting stub, khong goi mang).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v283_cefr_sw.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const cefrS = get("cefrOfToeicSpeaking");
const cefrW = get("cefrOfToeicWriting");
const tcSpeakCefrHTML = get("tcSpeakCefrHTML");
const parseAi = get("parseAiDetailReply");

// ---------- 1. Bien ham cefrOfToeicSpeaking (ETS: A1 50, A2 90, B1 120, B2 160, C1 180) ----------
[ [0, "Dưới A1"], [49, "Dưới A1"], [50, "A1"], [89, "A1"], [90, "A2"], [119, "A2"],
  [120, "B1"], [159, "B1"], [160, "B2"], [179, "B2"], [180, "C1"], [200, "C1"]
].forEach(([s, want]) => check("S fn " + s + " -> " + want, cefrS(s) && cefrS(s).label === want, JSON.stringify(cefrS(s))));
check("S fn: duoi nguong tra code null", cefrS(40).code === null);
check("S fn: khong co C2 (200 -> C1)", cefrS(200).code === "C1");

// ---------- 2. Bien ham cefrOfToeicWriting (ETS: A1 30, A2 70, B1 120, B2 150, C1 180) ----------
[ [0, "Dưới A1"], [29, "Dưới A1"], [30, "A1"], [69, "A1"], [70, "A2"], [100, "A2"],
  [119, "A2"], [120, "B1"], [149, "B1"], [150, "B2"], [179, "B2"], [180, "C1"], [200, "C1"]
].forEach(([s, want]) => check("W fn " + s + " -> " + want, cefrW(s) && cefrW(s).label === want, JSON.stringify(cefrW(s))));
check("W fn: khong co C2 (200 -> C1)", cefrW(200).code === "C1");

// ---------- 3. Helper tcSpeakCefrHTML: AI /100 -> /200 (nhan 2, tron buoc 10) -> CEFR ----------
check("helper 75 -> 150/200 B1 (vd brief)", tcSpeakCefrHTML(75).includes("150/200") && tcSpeakCefrHTML(75).includes("CEFR B1"));
check("helper 20 -> 40/200 Duoi A1", tcSpeakCefrHTML(20).includes("40/200") && tcSpeakCefrHTML(20).includes("Dưới A1"));
check("helper 90 -> 180/200 C1", tcSpeakCefrHTML(90).includes("180/200") && tcSpeakCefrHTML(90).includes("CEFR C1"));
check("helper 24 -> 50/200 A1 (48 lam tron len 50)", tcSpeakCefrHTML(24).includes("50/200") && tcSpeakCefrHTML(24).includes("CEFR A1"));
check("helper 0 -> 0/200 Duoi A1", tcSpeakCefrHTML(0).includes("0/200") && tcSpeakCefrHTML(0).includes("Dưới A1"));
check("helper 100 -> 200/200 C1 (kep tran)", tcSpeakCefrHTML(100).includes("200/200"));
check("helper 150 -> 200/200 C1 (kep tran, AI vuot 100)", tcSpeakCefrHTML(150).includes("200/200"));
check("helper NaN -> rong", tcSpeakCefrHTML(NaN) === "");
check("helper -5 -> rong", tcSpeakCefrHTML(-5) === "");
check("helper ghi ro uoc luong + bang ETS", tcSpeakCefrHTML(75).includes("ước lượng") && tcSpeakCefrHTML(75).includes("Mapping the TOEIC Tests on the CEFR"));

// ---------- 4. Noi ham vao man ket qua (render that speakExamAiHTML) ----------
check("wire: speakExamAiHTML goi tcSpeakCefrHTML khi TC + AI day du",
  (htmlSrc.match(/tcSpeakCefrHTML\(ai\.parsed\.overall\)/g) || []).length === 1);
const speakReply = (v) =>
  "TIÊU CHÍ: Phát âm | Band " + v + " | rõ ràng\n" +
  "TIÊU CHÍ: Trôi chảy và mạch lạc | Band " + v + " | liền mạch\n" +
  "TIÊU CHÍ: Từ vựng | Band " + v + " | đúng từ\n" +
  "TIÊU CHÍ: Ngữ pháp và câu | Band " + v + " | đúng ngữ pháp\n" +
  "BAND CHUNG: " + v + "\nTỐT: câu mẫu — tốt\nSỬA: câu yếu — yếu — Sửa thành: câu đúng\nKHUYẾN NGHỊ: câu mẫu — nên hay hơn — Viết lại: câu hay";
const speakExamAiHTML = get("speakExamAiHTML");
const speakExamIsOpen = get("speakExamIsOpen");
const tcTpSpeakExamNorm = get("tcTpSpeakExamNorm");
const TC_SPEAK_MOCK = get("TC_SPEAK_MOCK");
const TP_SPEAK_MOCK = get("TP_SPEAK_MOCK");
function openJ(items, track) {
  for (let j = 0; j < items.length; j++) if (speakExamIsOpen(track, tcTpSpeakExamNorm(track, items[j], j))) return j;
  return -1;
}
w.eval("authState = { vip: true };");
const tcOpen = openJ(TC_SPEAK_MOCK, "tc");
check("TC_SPEAK_MOCK co nhiem vu mo (de AI cham)", tcOpen >= 0, "tcOpen=" + tcOpen);
function speakLesson(v) {
  const l = { examOpen: {}, examAi: { parsed: parseAi(v === null ? "" : speakReply(v), "speaking") } };
  l.examOpen[tcOpen] = { heard: "Hello, this is my answer." };
  return l;
}
let h75 = speakExamAiHTML(speakLesson(75), "tc", TC_SPEAK_MOCK);
check("render Noi TC AI 75: co '150/200 — CEFR B1 (uoc luong...)'", h75.includes("150/200") && h75.includes("CEFR B1 (ước lượng, chỉ để tham khảo)"), h75.slice(0, 200));
let h20 = speakExamAiHTML(speakLesson(20), "tc", TC_SPEAK_MOCK);
check("render Noi TC AI 20: co '40/200' + 'Dưới A1'", h20.includes("40/200") && h20.includes("Dưới A1"));
let hNoAi = speakExamAiHTML({ examOpen: { [tcOpen]: { heard: "Hello." } }, examAi: {} }, "tc", TC_SPEAK_MOCK);
check("render Noi TC chua AI cham: khong co dong CEFR", !hNoAi.includes("Điểm Speaking ước lượng"));
w.eval("authState = { vip: false };");
let hNonVip = speakExamAiHTML(speakLesson(75), "tc", TC_SPEAK_MOCK);
check("render Noi TC khong VIP: khong co dong CEFR (chi thong bao VIP)", !hNonVip.includes("Điểm Speaking ước lượng") && hNonVip.includes("chỉ mở cho tài khoản VIP"));
w.eval("authState = { vip: true };");
const tpOpen = openJ(TP_SPEAK_MOCK, "tp");
let hTp = speakExamAiHTML({ examOpen: { [tpOpen]: { heard: "안녕하세요." } }, examAi: { parsed: parseAi(speakReply(75), "speaking") } }, "tp", TP_SPEAK_MOCK);
check("render Noi TP khong doi: khong co dong CEFR TOEIC", !hTp.includes("Điểm Speaking ước lượng"));

// ---------- 5. Viet: render that renderTcWrite buoc 5, AI stub (band 0-9) ----------
const writeReply = (b) =>
  "TIÊU CHÍ: Trả lời đúng yêu cầu đề | Band " + b + " | đúng yêu cầu\n" +
  "TIÊU CHÍ: Mạch lạc và liên kết | Band " + b + " | mạch lạc\n" +
  "TIÊU CHÍ: Từ vựng | Band " + b + " | đúng từ\n" +
  "TIÊU CHÍ: Ngữ pháp và câu | Band " + b + " | đúng ngữ pháp\n" +
  "BAND CHUNG: " + b + "\nTỐT: đoạn mẫu — tốt\nSỬA: đoạn yếu — yếu — Sửa thành: câu đúng\nKHUYẾN NGHỊ: đoạn mẫu — nên hay hơn — Viết lại: câu hay";
async function renderWriteWithAi(bandStr) {
  w.eval("authState = { vip: true };");
  w.eval("callAiTutorWriting = function(){ return Promise.resolve({ reply: " + JSON.stringify(writeReply(bandStr)) + " }); };");
  const app = w.document.createElement("div");
  w.document.body.appendChild(app);
  w.eval("renderTcWrite")(app, { ref: 0 }, "w0", "practice", "");
  const jump = [...app.querySelectorAll("[data-wbstep]")].find(x => x.dataset.wbstep === "5");
  if (!jump) return { app, html: app.innerHTML, noStep5: true };
  jump.click();
  await sleep(10);
  const btn = w.document.getElementById("wrAiBtn");
  if (!btn) return { app, html: app.innerHTML, noAiBtn: true };
  btn.click();
  await sleep(50);
  const html = app.innerHTML;
  app.remove();
  return { app, html };
}
(async () => {
  const r50 = await renderWriteWithAi("5");
  check("render Viet band 5,0: co CEFR 'cuối B1 - bắt đầu B2' (quy tu band AI)", r50.html.includes("CEFR (ước lượng, chỉ để tham khảo): cuối B1 - bắt đầu B2"), r50.noStep5 ? "khong co buoc 5" : r50.noAiBtn ? "khong co nut AI" : r50.html.slice(0, 300));
  check("render Viet band 5,0: ghi ro co so band AI + chua co /200 ETS", r50.html.includes("quy từ band AI 5,0") && r50.html.includes("chưa có điểm TOEIC Writing thang 0–200"));
  const r30 = await renderWriteWithAi("3");
  check("render Viet band 3,0: co CEFR A2", r30.html.includes("CEFR (ước lượng, chỉ để tham khảo): A2"), r30.html.slice(0, 300));
  // Khong VIP: khong co dong CEFR (chi thong bao VIP)
  w.eval("authState = { vip: false };");
  const app2 = w.document.createElement("div");
  w.document.body.appendChild(app2);
  w.eval("renderTcWrite")(app2, { ref: 0 }, "w0", "practice", "");
  const jump2 = [...app2.querySelectorAll("[data-wbstep]")].find(x => x.dataset.wbstep === "5");
  if (jump2) jump2.click();
  await sleep(10);
  check("render Viet khong VIP: khong co dong CEFR", !app2.innerHTML.includes("CEFR (ước lượng, chỉ để tham khảo)"));
  app2.remove();
  console.log("TOTAL:", total, "FAIL:", fails);
  process.exit(fails ? 1 : 0);
})();
