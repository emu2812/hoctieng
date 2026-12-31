// Test dot 16 PHAN 2 (31/10/2026) — Viet Band 0 dang moi "CHEP + DIEN CAU MAU".
// Assert: (1) WRITE tong 104 (94 cu + 10 moi); Band 0 = 10 (5 chep + 5 dien);
// (2) khong bai Band 0 nao mang nhan Task 1/Task 2; (3) moi bai Band 0 co
// >= 4 cau mau kem nghia Viet; bai dien co display + ans; (4) rbChSteps Band 0
// = 51 buoc (10 buoc Viet + 1 buoc Tu vung set 305 + 10 Nghe ngan + 10 Nghe dai + 10 Doc + 10 Noi), rbGateSteps = 51, cong mo
// kiem tra = ceil(0,8*51) = 41 theo cong thuc chung (khong doi nguong 80%); SUA 19/12 v308: 11->51 do Đợt A;
// SUA v267 T5: buoc Phat am 44 am KHONG con trong danh sach Band 0 — phat am
// day dau tien qua pron1 trong 7 buoc mo dau ch1; cac chuong khac giu nguyen
// so buoc (doi chieu baseline truoc dot), tru Band 2,0 +1 do gram2 doi xuong
// (v267 S7); (5) luong cham qua DOM: mo man Viet Band 0,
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
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines +
  "\n;window.__W=CONTENT.writing;window.__RB=function(b){return rbChSteps(b);};window.__RG=function(b){return rbGateSteps(b);};window.__CTO=chapterTestOpen;window.__ST=state;");
const W = w.__W;
const b0 = W.map((x, i) => ({ x, i })).filter(o => o.x.band === "Band 0");
check("W1 Tong WRITE = 169 (SUA 19/12 v308: 159->169 do +10 bai Viet C2; SUA 18/12 v306: 158->159 do +1 muc Task 1 Band 7,0 'Biểu đồ hỗn hợp tròn và bảng: nguồn điện và mức tiêu thụ điện' (v266 E15, content.js:41462); SUA 04/12 v279: 154->158 do +4 thu Task 1 GT; SUA 28/11 v266 E15: +4 pie + 4 map; SUA 31/10 dot expand18: 104 + 42 bai moi)", W.length === 169, W.length);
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
check("W8 Task 1 = 64, Task 2 = 63 (SUA 19/12 v308: Task 1 59->64, Task 2 58->63 do +10 bai Viet C2; SUA 18/12 v306: Task 1 58->59 do +1 muc pie Band 7,0 (xem W1); SUA 04/12 v279: Task 1 54->58 do +4 thu Task 1 GT; SUA 28/11 v266 E15: +8 Task 1; SUA 31/10 dot expand18: +13 T1, +17 T2)", W.filter(x => x.type === "Task 1").length === 64 && W.filter(x => x.type === "Task 2").length === 63,
  "T1=" + W.filter(x => x.type === "Task 1").length + " T2=" + W.filter(x => x.type === "Task 2").length);
check("W9 Viet Band 2,0 = 10, Band 7,0 = 21 (SUA 18/12 v306: 7,0 20->21 do +1 muc pie (xem W1); SUA 28/11 v266 E15: 7,0 +2 (1 pie + 1 map); SUA 31/10 dot expand18: 2,0 +5; 7,0 khong doi)", W.filter(x => x.band === "Band 2,0").length === 10 && W.filter(x => x.band === "Band 7,0").length === 21);
check("W10 track N = 24 (8 cu + 10 moi + 6 moi dot expand18)", W.filter(x => x.track === "N").length === 24, W.filter(x => x.track === "N").length);
// Lộ trình chương Band 0
const rb0 = w.__RB("Band 0");
check("W11 rbChSteps Band 0 = 51 buoc: 1 buoc Viet dau + 1 buoc Tu vung (Gia đình, set 305) + 9 buoc Viet + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói (SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0 (10/loai); SUA v267 T5: bo buoc Phat am 44 am khoi danh sach Band 0 — phat am day dau tien qua pron1 trong 7 buoc mo dau ch1; SUA 28/11 v266 E12: +1 buoc Tu vung sau Phat am; SUA 17/11 v213: +1 buoc Phat am dung dau lo trinh, am truoc roi moi Viet; SUA 18/12 v306: rb0[0].doneKey write:94->write:95 do muc pie chen truoc khoi Band 0 dich chi so +1)", rb0.length === 51 && rb0[0].type === "Viết" && rb0[0].doneKey === "write:95" && rb0[1].type === "Từ vựng" && rb0[1].lesson && rb0[1].lesson.setIdx === 305 && rb0.slice(2, 11).every(s => s.type === "Viết") && rb0.slice(11, 21).every(s => s.type === "Nghe ngắn") && rb0.slice(21, 31).every(s => s.type === "Nghe dài") && rb0.slice(31, 41).every(s => s.type === "Đọc") && rb0.slice(41).every(s => s.type === "Nói") && !rb0.some(s => s.doneKey === "pron44" || (s.type || "").indexOf("Phát âm") >= 0),
  rb0.length + " buoc: " + rb0.map(s => s.type).join(","));
check("W12 rbGateSteps Band 0 = 51 (1 buoc Tu vung + 10 buoc Viet + 10 Nghe ngắn + 10 Nghe dài + 10 Đọc + 10 Nói deu tinh cong, khong co familiar/review; SUA 19/12 v308: 11->51 do Đợt A them 40 buoc Band 0; SUA v267 T5: 12 -> 11 do bo buoc Phat am; SUA 28/11 v266 E12: 11 -> 12 do +buoc Tu vung; SUA 17/11 v213: 10 -> 11 do +buoc Phat am)", w.__RG("Band 0").length === 51, w.__RG("Band 0").length);
const BASELINE = { "Band 2,0": [111, 108], /* SUA 19/12 v308: [95,92]->[111,108] do Đợt A them 16 buoc Band 2,0 */ "Band 2,5": [99, 96], "Band 3,0": [143, 141], /* SUA 19/12 v308: [118,116]->[143,141] do Đợt A them 25 buoc Band 3,0 */ "Band 3,5": [93, 91], "Band 4,0": [150, 148], /* SUA 19/12 v308: [102,100]->[150,148] do Đợt A them 48 buoc Band 4,0 */ "Band 4,5": [107, 106], "Band 5,0": [164, 163], /* SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), [161,160]->[164,163] */ "Band 5,5": [221, 220], /* SUA 19/12 v308: [159,158]->[221,220] do Đợt A them 62 buoc Band 5,5 */ /* SUA 18/12 v306: 6,0 [164,163]->[163,162], 6,5 [169,168]->[170,169], 7,0 [279,277]->[280,278] do +1 muc pie Band 7,0 (xem W1); do bang probe_w_counts.js du 12 band, 9 band con lai khop pin */ "Band 6,0": [163, 162], "Band 6,5": [172, 171], "Band 7,0": [280, 278], /* SUA 15/12 v303 L-09/L-10: [278,277]->[279,277] do +1 buoc on xen ke (reviewMid) o Band 7,0 */ "Band 7,5+": [102, 101] }; /* SUA 05/12 v282: Band 4,5 [102,101]->[104,103], 5,5 [157,156]->[159,158], 6,5 [164,163]->[167,166], 7,0 [267,266]->[270,269] do +10 bo Nghe dai §6.8; SUA 05/12 v284: Band 6,0 [162,161]->[164,163], 6,5 [167,166]->[169,168], 7,0 [270,269]->[275,274], 7,5+ [100,99]->[102,101] do +11 buoc tu 8 bo Nghe dai S4 moi v284 + bai Doc/Noi moi + the tu vung moi; SUA 04/12 v279: Band 4,5 [101,100]->[102,101], 5,5 [156,155]->[157,156], 6,5 [163,162]->[164,163], 7,5+ [99,98]->[100,99] do +4 thu Task 1 GT */ /* SUA 29/11 v268 V5: Band 6,5 [162,161]->[163,162], Band 7,0 [266,265]->[267,266] (+1 bo Nghe moi moi chuong) */ /* SUA v267 S7: Band 2,0 [93,90] -> [94,91] do gram2 ("Tôi tên là...") doi tu ch1 xuong chuong 2 */ /* SUA 28/11 v266: +30 buoc (8 LP completion + 1 vocab Band 0 + 8 Viet + 13 Doc); SUA 29/11 v266 W6: +3 muc van hoa moi band 5,0/5,5/6,0/6,5 (1 Doc + 1 Noi + 1 role-play), 158/153/159/159 -> 161/156/162/162 */ /* SUA 28/11 v265: 6 chuong +1 buoc/+1 cong (bo labelling) */ /* SUA 16/11 v203: +14 muc EN trang trong/than mat (3,5:+2, 4,5:+2, 5,0:+3, 5,5:+3, 6,0:+3, 6,5:+1); SUA 15/11 v193: +23 tram ngu phap EN sinh buoc; SUA 17/11 v213: Band 5,0 [156,155] -> [157,156] do +1 tram ngu phap moi */ // SUA 31/10 dot expand18: moi chuong +buoc do them Nghe dai/Viet/Noi (khong con la baseline truoc dot); SUA 31/10 dot expand19: 7,5+ +5 buoc Noi; SUA 04/12 v281: Band 2,0 [94,91]->[95,92] do +1 bo so dem v280 (buoc Tu vung moi)
let baseOk = true, baseMsg = "";
Object.keys(BASELINE).forEach(b => {
  const got = [w.__RB(b).length, w.__RG(b).length];
  if (got[0] !== BASELINE[b][0] || got[1] !== BASELINE[b][1]) { baseOk = false; baseMsg += b + "=" + got + " "; }
});
check("W13 So buoc/cong cac chuong theo baseline dot expand18 (SUA 14/12 v301 DU-EN-08: +3 bài đọc Band 5,0 (read:191-193), Band 5,0 [161,160]->[164,163]; SUA 31/10 dot expand18: baseline moi do them buoc moi chuong); SUA 06/12 v285: 3,0 [115,113]->[118,116], 4,0 [99,97]->[102,100], 4,5 [104,103]->[107,106], 7,0 [275,274]->[278,277] do +4 bai Doc +4 bai Noi +4 role v285-012 (moi band +3 buoc/cong); SUA 19/12 v308: 2,0 [95,92]->[111,108], 3,0 [118,116]->[143,141], 4,0 [102,100]->[150,148], 5,5 [159,158]->[221,220] do Đợt A them buoc moi (tong buoc EN 1773->2014)", baseOk, baseMsg);
// Cổng Band 0 theo công thức chung ceil(0,8*51)=41 (SUA 19/12 v308: 11->51 buoc do Đợt A, can 9/11 -> 41/51; SUA v267 T5: 12 -> 11 buoc do bo buoc Phat am, can 10/12 -> 9/11; SUA 28/11 v266 E12: 11 -> 12 buoc do +buoc Tu vung; SUA 17/11 v213: 10 -> 11 buoc do +buoc Phat am 44 am dung dau)
// Thu tu moi: [0] Viet write:94, [1] Tu vung vocabPos:305, [2..10] Viet write:95-103.
// Luu y: buoc Tu vung (vocabPos:305) khong tinh qua skillDone ma qua state.pos["vocab:305"] = so the da hoc (rbStepDone) — W16c set pos = 30 de mo cong.
w.__ST.skillDone = {};
const b0keys = rb0.map(s => s.doneKey);
const wKeys = b0keys.slice(1); // 50 key: buoc Tu vung + 49 buoc khac (bo buoc Viet dau write:95); set skillDone cho key Tu vung khong tinh (chi tinh qua state.pos)
check("W14 Cong Band 0: 0/51 -> chua mo", w.__CTO("Band 0") === false);
wKeys.slice(0, 7).forEach(k => { w.__ST.skillDone[k] = true; });
check("W15 Cong Band 0: 6/51 -> chua mo (7 key da set nhung key Tu vung chi tinh qua pos)", w.__CTO("Band 0") === false);
w.__ST.skillDone[wKeys[7]] = true;
check("W16 Cong Band 0: 7/51 -> chua mo (can 41/51)", w.__CTO("Band 0") === false);
w.__ST.skillDone[wKeys[8]] = true;
check("W16b Cong Band 0: 8/51 -> chua mo (can 41/51)", w.__CTO("Band 0") === false);
w.__ST.skillDone[wKeys[9]] = true;
wKeys.slice(10, 41).forEach(k => { w.__ST.skillDone[k] = true; }); // SUA 19/12 v308: cong moi 41/51 — set them 31 key (wKeys[10..40]) de du 41 buoc tinh cong (40 qua skillDone + 1 Tu vung qua pos)
w.__ST.pos["vocab:305"] = 31; // SUA 31/12 v332: set 305 30->31 the do +1 the sweet A12; SUA 28/11 v266 E12: buoc Tu vung (vocabPos:305) chi tinh xong khi hoc het 31 the cua set 305 (rbStepDone doc state.pos, khong doc skillDone) — day la cach UI that danh dau xong buoc Tu vung
check("W16c Cong Band 0: 41/51 -> mo (ceil 80% = 41)", w.__CTO("Band 0") === true);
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
