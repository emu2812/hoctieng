// Test dot 16 PHAN 2 (31/10/2026) — Viet Band 0 dang moi "CHEP + DIEN CAU MAU".
// Assert: (1) WRITE tong 104 (94 cu + 10 moi); Band 0 = 10 (5 chep + 5 dien);
// (2) khong bai Band 0 nao mang nhan Task 1/Task 2; (3) moi bai Band 0 co
// >= 4 cau mau kem nghia Viet; bai dien co display + ans; (4) rbChSteps Band 0
// = 10 buoc Viet, rbGateSteps = 10, cong mo kiem tra = ceil(0,8*10) = 8 theo
// cong thuc chung (khong doi nguong 80%); cac chuong khac giu nguyen so buoc
// (doi chieu baseline truoc dot); (5) luong cham qua DOM: mo man Viet Band 0,
// bam Cham -> hien dung/sai + cau sai vao So loi sai, bam Lam lai duoc,
// lam dung het -> ghi skillDone; (6) luong Task 1/Task 2 va Doan van ngan cu
// khong doi (van qua ly thuyet + nut wrTheoryGo, khong co #w0Grade);
// (7) ID video cam = 0 ca 2 file.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand16_writing_b0.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "ielts", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines +
  "\n;window.__W=CONTENT.writing;window.__RB=function(b){return rbChSteps(b);};window.__RG=function(b){return rbGateSteps(b);};window.__CTO=chapterTestOpen;window.__ST=state;");
const W = w.__W;
const b0 = W.map((x, i) => ({ x, i })).filter(o => o.x.band === "Band 0");
check("W1 Tong WRITE = 146 (SUA 31/10 dot expand18: 104 + 42 bai moi)", W.length === 146, W.length);
check("W2 Band 0 = 10 bai", b0.length === 10, b0.length);
check("W3 Band 0: 5 chep + 5 dien", b0.filter(o => o.x.wtype === "Chép câu mẫu").length === 5 && b0.filter(o => o.x.wtype === "Điền câu mẫu").length === 5,
  "chep=" + b0.filter(o => o.x.wtype === "Chép câu mẫu").length + " dien=" + b0.filter(o => o.x.wtype === "Điền câu mẫu").length);
check("W4 Khong bai Band 0 nao nhan Task 1/Task 2", b0.every(o => o.x.type !== "Task 1" && o.x.type !== "Task 2"));
check("W5 Moi bai Band 0 co >= 4 cau mau kem nghia Viet", b0.every(o => (o.x.sentences || []).length >= 4 && o.x.sentences.every(s => s.en && s.vi)),
  b0.map(o => (o.x.sentences || []).length).join(","));
check("W6 Bai dien co display + ans khop so o trong", b0.filter(o => o.x.wtype === "Điền câu mẫu").every(o =>
  o.x.sentences.every(s => s.display && s.ans && s.display.split("___").length - 1 === s.ans.length && s.en)),
  b0.filter(o => o.x.wtype === "Điền câu mẫu").map(o => o.x.sentences.map(s => (s.display.match(/___/g) || []).length + "/" + s.ans.length).join(";")).join(" | "));
check("W7 Tong so cau mau Band 0 = 50 (10 bai x 5 cau)", b0.reduce((n, o) => n + (o.x.sentences || []).length, 0) === 50,
  b0.reduce((n, o) => n + (o.x.sentences || []).length, 0));
check("W8 Task 1 = 46, Task 2 = 58 (SUA 31/10 dot expand18: +13 T1, +17 T2)", W.filter(x => x.type === "Task 1").length === 46 && W.filter(x => x.type === "Task 2").length === 58,
  "T1=" + W.filter(x => x.type === "Task 1").length + " T2=" + W.filter(x => x.type === "Task 2").length);
check("W9 Viet Band 2,0 = 10, Band 7,0 = 18 (SUA 31/10 dot expand18: 2,0 +5; 7,0 khong doi)", W.filter(x => x.band === "Band 2,0").length === 10 && W.filter(x => x.band === "Band 7,0").length === 18);
check("W10 track N = 24 (8 cu + 10 moi + 6 moi dot expand18)", W.filter(x => x.track === "N").length === 24, W.filter(x => x.track === "N").length);
// Lộ trình chương Band 0
const rb0 = w.__RB("Band 0");
check("W11 rbChSteps Band 0 = 10 buoc Viet", rb0.length === 10 && rb0.every(s => s.type === "Viết"),
  rb0.length + " buoc: " + rb0.map(s => s.type).join(","));
check("W12 rbGateSteps Band 0 = 10 (buoc Viet tinh cong, khong co familiar/review)", w.__RG("Band 0").length === 10, w.__RG("Band 0").length);
const BASELINE = { "Band 2,0": [91, 88], "Band 2,5": [96, 93], "Band 3,0": [110, 108], "Band 3,5": [87, 85], "Band 4,0": [93, 91], "Band 4,5": [95, 94], "Band 5,0": [152, 151], "Band 5,5": [140, 139], "Band 6,0": [148, 147], "Band 6,5": [148, 147], "Band 7,0": [260, 259], "Band 7,5+": [98, 97] }; // SUA 31/10 dot expand18: moi chuong +buoc do them Nghe dai/Viet/Noi (khong con la baseline truoc dot); SUA 31/10 dot expand19: 7,5+ +5 buoc Noi
let baseOk = true, baseMsg = "";
Object.keys(BASELINE).forEach(b => {
  const got = [w.__RB(b).length, w.__RG(b).length];
  if (got[0] !== BASELINE[b][0] || got[1] !== BASELINE[b][1]) { baseOk = false; baseMsg += b + "=" + got + " "; }
});
check("W13 So buoc/cong cac chuong theo baseline dot expand18 (SUA 31/10 dot expand18: baseline moi do them buoc moi chuong)", baseOk, baseMsg);
// Cổng Band 0 theo công thức chung ceil(0,8*10)=8
w.__ST.skillDone = {};
const b0keys = rb0.map(s => s.doneKey);
check("W14 Cong Band 0: 0/10 -> chua mo", w.__CTO("Band 0") === false);
b0keys.slice(0, 7).forEach(k => { w.__ST.skillDone[k] = true; });
check("W15 Cong Band 0: 7/10 -> chua mo", w.__CTO("Band 0") === false);
w.__ST.skillDone[b0keys[7]] = true;
check("W16 Cong Band 0: 8/10 -> mo (ceil 80%)", w.__CTO("Band 0") === true);
w.__ST.skillDone = {}; w.__ST.hard = {};
// Luồng chấm qua DOM
function openWrite(idx) {
  w.eval("openLesson({type:'skillWrite',idx:" + idx + "})");
  w.eval("render()");
}
const doc = w.document;
const copyIdx = b0.find(o => o.x.wtype === "Chép câu mẫu").i;
const fillIdx = b0.find(o => o.x.wtype === "Điền câu mẫu").i;
let flowErr = "";
try {
  openWrite(copyIdx);
  const gradeBtn = doc.querySelector("#w0Grade");
  const inps = [...doc.querySelectorAll(".w0inp")];
  check("W17 Man chep: co nut Cham + 5 o nhap, khong co luong 3 buoc Task", !!gradeBtn && inps.length === 5 && !doc.querySelector("#wrTheoryGo") && !doc.querySelector("#app").innerHTML.includes("AI chấm 4 tiêu chí"),
    "grade=" + !!gradeBtn + " inps=" + inps.length);
  // 1 cau sai ("Hi!" thay cho "Hello!") + 1 cau dung nho chuan hoa (hoa/thuong + dau cuoi cau)
  const cs = W[copyIdx].sentences.map(s => s.en);
  inps[0].value = "Hi!"; inps[1].value = "good morning"; inps[2].value = cs[2]; inps[3].value = cs[3]; inps[4].value = cs[4];
  doc.querySelector("#w0Grade").click();
  const resTxt = doc.body.innerHTML;
  check("W18 Cham chep: 4/5 dung (chuan hoa hoa/thuong + dau cuoi cau), 1 sai hien cau dung", resTxt.includes("Bạn đúng 4/5 câu") && resTxt.includes("Chưa đúng") && resTxt.includes(cs[0]),
    resTxt.slice(resTxt.indexOf("Kết quả chấm"), resTxt.indexOf("Kết quả chấm") + 200));
  check("W19 Cau chep sai vao So loi sai (hard writeB0)", !!w.__ST.hard["writeB0:" + copyIdx + ":0"], Object.keys(w.__ST.hard).join(","));
  check("W20 Chua dung het -> chua ghi skillDone", !w.__ST.skillDone["write:" + copyIdx]);
  doc.querySelector("#w0Redo").click();
  const inps2 = [...doc.querySelectorAll(".w0inp")];
  check("W21 Lam lai chep: o nhap trong + nut Cham tro lai", inps2.length === 5 && inps2.every(i => i.value === "") && !!doc.querySelector("#w0Grade"),
    "inps=" + inps2.length + " vals=" + inps2.map(i => JSON.stringify(i.value)).join(","));
  inps2.forEach((inp, k) => { inp.value = cs[k]; });
  doc.querySelector("#w0Grade").click();
  check("W22 Chep dung het -> ket thuc + ghi skillDone", doc.body.innerHTML.includes("Làm đúng hết rồi!") && w.__ST.skillDone["write:" + copyIdx] === true);
} catch (e) { flowErr = "chep: " + (e && e.message); check("W17-W22 Luong chep qua DOM khong loi", false, flowErr); }
try {
  openWrite(fillIdx);
  const finps = [...doc.querySelectorAll(".w0inp")];
  const fs = W[fillIdx].sentences;
  const expBlanks = fs.reduce((n, s) => n + (s.ans || []).length, 0);
  check("W23 Man dien: so o nhap = tong so cho trong cua bai", finps.length === expBlanks, finps.length + " vs " + expBlanks);
  // Dien sai o dau tien, con lai dung
  let k = 0;
  fs.forEach(s => { s.ans.forEach(a => { finps[k].value = (k === 0 ? "WRONGWORD" : a); k++; }); });
  doc.querySelector("#w0Grade").click();
  check("W24 Cham dien: sai 1 cau -> vao So loi sai, chua xong bai", doc.body.innerHTML.includes("Bạn đúng 4/5 câu") && !!w.__ST.hard["writeB0:" + fillIdx + ":0"] && !w.__ST.skillDone["write:" + fillIdx]);
  doc.querySelector("#w0Redo").click();
  const finps2 = [...doc.querySelectorAll(".w0inp")];
  let k2 = 0;
  fs.forEach(s => { s.ans.forEach(a => { finps2[k2].value = a; k2++; }); });
  doc.querySelector("#w0Grade").click();
  check("W25 Dien dung het -> ket thuc + ghi skillDone", doc.body.innerHTML.includes("Làm đúng hết rồi!") && w.__ST.skillDone["write:" + fillIdx] === true);
} catch (e) { check("W23-W25 Luong dien qua DOM khong loi", false, "dien: " + (e && e.message)); }
try {
  // Bai dien cuoi ("Do vat cua toi") co 1 cau 2 cho trong -> tong 6 o nhap
  const fill2Idx = b0.filter(o => o.x.wtype === "Điền câu mẫu").slice(-1)[0].i;
  openWrite(fill2Idx);
  const f2inps = [...doc.querySelectorAll(".w0inp")];
  const f2s = W[fill2Idx].sentences;
  check("W25b Bai dien 2 cho trong: 6 o nhap, cau cuoi 2 o", f2inps.length === 6 && f2s[4].ans.length === 2, f2inps.length + " o, cau cuoi " + f2s[4].ans.length + " dap an");
  let k3 = 0;
  f2s.forEach(s => { s.ans.forEach(a => { f2inps[k3].value = a; k3++; }); });
  doc.querySelector("#w0Grade").click();
  check("W25c Dien 2 cho trong dung het -> ket thuc + ghi skillDone", doc.body.innerHTML.includes("Làm đúng hết rồi!") && w.__ST.skillDone["write:" + fill2Idx] === true);
} catch (e) { check("W25b-W25c Bai dien 2 cho trong khong loi", false, e && e.message); }
// Luồng cũ không đổi
try {
  const oldIdx = W.findIndex(x => x.band === "Band 2,0");
  openWrite(oldIdx);
  check("W26 Bai Doan van ngan cu: van ly thuyet + nut wrTheoryGo, khong co #w0Grade", !!doc.querySelector("#wrTheoryGo") && !doc.querySelector("#w0Grade"));
  const t1Idx = W.findIndex(x => x.type === "Task 1");
  openWrite(t1Idx);
  check("W27 Bai Task 1 cu: van ly thuyet 3 buoc + nut wrTheoryGo, khong co #w0Grade", !!doc.querySelector("#wrTheoryGo") && !doc.querySelector("#w0Grade") && doc.body.innerHTML.includes("3 bước"));
} catch (e) { check("W26-W27 Luong cu khong loi", false, e && e.message); }
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const both = fs.readFileSync(DIR + "/index.html", "utf8") + fs.readFileSync(DIR + "/content-new.js", "utf8");
check("W28 ID video cam = 0 ca 2 file", BANNED.every(id => both.indexOf(id) < 0));
check("W29 Nhom Luyen tap doi nhan Nen tang gom Chep/Dien (index.html)", html.includes("Nền tảng — Đoạn văn ngắn, Chép câu mẫu, Điền câu mẫu"));
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
