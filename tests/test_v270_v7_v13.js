/* test_v270_v7_v13.js — v270 luồng G: dư sót V7 + V13 (phát hiện luồng E).
   V7: mỗi mốc Đọc mock IELTS đủ 13 dạng, 40 câu/mốc; đáp án 10 câu mới đúng
   theo CHUỖI sau xoay IIFE v206 (MC xoay, YNNG/MATCH/SC/COMP/TCOMP không xoay).
   V13: HSK5 Đọc P1 đủ 15 câu; tranh HSK1 P1/P2 + HSK2 P1 mỗi phần 5 câu
   (dạng chuyển thể, hskPart tường minh); ZH_READING 84->89, 430 câu (v270); 89->97, 470 câu (SUA 05/12 v283: +7 bai Doc V13 +1 bai Doc van hoa S4);
   tổng câu mock HSK không đổi 40/60/80/100/100/101.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v270_v7_v13.js
   tại ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else console.log("PASS:", name); }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
let evalErr = "";
try {
  w.eval(fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
} catch (e) { evalErr = e.message; }
check("nap khong loi", !evalErr, evalErr);

/* ---------- V7 ---------- */
const MOCKS = { "4.5": "IELTS_MOCKREAD_50", "5.5": "IELTS_MOCKREAD_60", "6.5": "IELTS_MOCKREAD_65", "7.5+": "IELTS_MOCKREAD_75" };
const ALL13 = ["MC", "TFNG", "YNNG", "MATCH", "MSEND", "SC", "COMP", "TCOMP", "DLC", "SAQ", "MH", "MINFO", "MF"];
for (const [m, k] of Object.entries(MOCKS)) {
  const arr = w[k];
  const n = arr.reduce((a, s) => a + (s.questions || []).length, 0);
  const types = {};
  arr.forEach(s => (s.questions || []).forEach(q => { types[q.type] = (types[q.type] || 0) + 1; }));
  check("V7 " + m + ": 40 cau, du 13 dang", n === 40 && ALL13.every(t => types[t] >= 1),
    "n=" + n + " " + JSON.stringify(types));
}
/* đáp án 10 câu mới theo CHUỖI (sau xoay IIFE lúc nạp) + bằng chứng trong đoạn */
const EXPECT = [
  ["4.5", 0, 8, "YNNG", "No", "Both sides enjoy this friendly talk"],
  ["4.5", 1, 9, "MATCH", "Minh's father", "His father held the back of the bicycle"],
  ["4.5", 2, 8, "SC", "night", "watching television all night"],
  ["4.5", 2, 11, "COMP", "teenagers", "especially for teenagers"],
  ["5.5", 0, 9, "YNNG", "No", "trees alone cannot solve all health problems"],
  ["5.5", 1, 10, "MATCH", "Sellers who answer questions quickly and honestly", "Sellers who answer questions quickly and honestly tend to keep their customers"],
  ["5.5", 2, 7, "SC", "understand", "still not understand it"],
  ["5.5", 2, 9, "COMP", "ready", "before their brains are ready"],
  ["6.5", 1, 11, "TCOMP", "next step", "a clear next step"],
  ["7.5+", 1, 3, "COMP", "compound interest", "understand compound interest"],
];
for (const [m, pi, qi, type, exp, ev] of EXPECT) {
  const q = w[MOCKS[m]][pi].questions[qi];
  const got = q.o ? q.o[q.a] : (q.answer || "").split("|")[0];
  check("V7 dap an " + m + " P" + pi + " q" + qi + " (" + type + ") = " + exp,
    q.type === type && got === exp, "type=" + q.type + " got=" + JSON.stringify(got));
  check("V7 bang chung trong doan " + m + " P" + pi + " q" + qi,
    w[MOCKS[m]][pi].text.includes(ev), "thieu: " + ev);
  if (q.o) check("V7 o/options dong bo " + m + " P" + pi + " q" + qi,
    JSON.stringify(q.o) === JSON.stringify(q.options), "");
}
/* thi thử thật vẫn 40 câu/mốc, TFNG Not Given = 2/mốc, YNNG Not Given = 0 */
let mockBad = [];
["4.5", "5.5", "6.5", "7.5"].forEach(m => {
  const mr = w.eval('buildMockRun("' + m + '")');
  const ngTF = mr.read.passages.reduce((a, r) => a + r.questions.filter(q => q.type === "TFNG" && q.a === 2).length, 0);
  const ngYN = mr.read.passages.reduce((a, r) => a + r.questions.filter(q => q.type === "YNNG" && q.a === 2).length, 0);
  if (mr.read.n !== 40 || ngTF !== 2 || ngYN !== 0) mockBad.push(m + ": n=" + mr.read.n + " NG-TF=" + ngTF + " NG-YN=" + ngYN);
});
check("V7 thi thu that 4 moc: Doc 40 cau, NG-TF=2, NG-YN=0", mockBad.length === 0, mockBad.join(" | "));

/* ---------- V13 ---------- */
const R = w.ZH_READING;
check("SUA 30/12 v328: Doc 103->161 bai, 500->790 cau (+58 bai chặng 7); V13 ZH_READING 89 -> 161, 790 cau (SUA 21/12 v311 run13-fix: 97->103, 470->500 do +6 bai Doc L-08 chang 1, GĐ2, moi bai 5 cau) (SUA 05/12 v283: +7 bai Doc V13 +1 bai Doc van hoa S4, +40 cau)", R.length === 161 && R.reduce((a, x) => a + (x.questions || []).length, 0) === 790,
  R.length + "/" + R.reduce((a, x) => a + (x.questions || []).length, 0));
check("V13 hskPart tuong minh 22 -> 85 (SUA 05/12 v283: +7 bai Doc V13 moi deu co hskPart); SUA 14/12 v301 DU-ZH-05: hskPart tuong minh 29->85", R.filter(x => x.hskPart).length === 85,
  "n=" + R.filter(x => x.hskPart).length);
check("V13 theo chang: 1:22, 2:14, 5:19 (SUA 21/12 v311 run13-fix: chang 1 16->22 do +6 bai Doc L-08, GĐ2) (SUA 05/12 v283: chang 1 15->16, chang 2 13->14 do +1 bai Doc V13 moi chang)", R.filter(x => x.stage === 1).length === 22 &&
  R.filter(x => x.stage === 2).length === 14 && R.filter(x => x.stage === 5).length === 19,
  [1, 2, 3, 4, 5, 6].map(s => R.filter(x => x.stage === s).length).join("/"));
const perPart = {};
R.forEach(it => {
  const p = w.eval("zhHskPartFor('read'," + JSON.stringify(it) + ")");
  if (p) { const k = "HSK" + p.stage + " P" + p.part; perPart[k] = (perPart[k] || 0) + (it.questions || []).length; }
});
check("V13 HSK5 Doc P1 du 15 cau", perPart["HSK5 P1"] === 15, "got=" + perPart["HSK5 P1"]);
check("V13 HSK1 Doc P1 (tranh, chuyen the) du 5 cau", perPart["HSK1 P1"] === 5, "got=" + perPart["HSK1 P1"]);
check("V13 HSK1 Doc P2 (tranh, chuyen the) du 5 cau", perPart["HSK1 P2"] === 5, "got=" + perPart["HSK1 P2"]);
check("V13 HSK2 Doc P1 (tranh, chuyen the) du 5 cau", perPart["HSK2 P1"] === 5, "got=" + perPart["HSK2 P1"]);
const NEWIDS = ["v270-s5-read-tiankong-1", "v270-s5-read-tiankong-2", "v270-s1-read-pic-1", "v270-s1-read-pic-2", "v270-s2-read-pic-1"];
let newBad = [];
NEWIDS.forEach(id => {
  const it = R.find(x => x.id === id);
  if (!it) { newBad.push(id + ":thieu"); return; }
  if (!it.text || !it.pinyin || !it.vi || !it.note || (it.questions || []).length !== 5) newBad.push(id + ":thieu-truong");
  (it.questions || []).forEach((q, i) => {
    if (!q.q || !Array.isArray(q.o) || q.o.length !== 4 || typeof q.a !== "number" || !q.why) newBad.push(id + ":q" + i);
    else if (it.text.indexOf(q.o[q.a]) < 0) newBad.push(id + ":q" + i + ":dap-an-khong-trong-bai");
  });
});
check("V13 5 bai moi du truong, 5 cau/bai, dap an dung co trong doan", newBad.length === 0, newBad.join(";"));
check("SUA 30/12 v328: slice(90)->slice(90,103) (giu dung 13 muc idx 90-102; 58 bai Doc chặng 7 chen sau idx 102, khong con o cuoi mang); V13 5 bai moi v270 o cuoi mang (98-102), (SUA 21/12 v311 run13-fix: 92-96 -> 98-102 do +6 bai Doc L-08 chen truoc (idx 61-66), day duoi mang xuong 6; slice(84)->slice(90), danh sach duoi giong het) sau V13 Doc v283 + van hoa (SUA 05/12 v283: V13 Doc chen idx 78-84 day 5 bai v270 tu 84-88 -> 92-96; s4-duanwujie o 91)",
  JSON.stringify(R.slice(90, 103).map(x => x.id)) === JSON.stringify(["v283-hsk6-r-p3-02", "s2-chunjie", "s3-zhongqiu", "s4-liyi", "s5-chizhuo", "s1-cha", "s6-changcheng", "s4-duanwujie", "v270-s5-read-tiankong-1", "v270-s5-read-tiankong-2", "v270-s1-read-pic-1", "v270-s1-read-pic-2", "v270-s2-read-pic-1"]),
  R.slice(84).map(x => x.id).join(","));
/* 3 bài tranh ghi rõ chuyển thể trong note + nhãn phần thi có "chuyển thể" */
["v270-s1-read-pic-1", "v270-s1-read-pic-2", "v270-s2-read-pic-1"].forEach(id => {
  const it = R.find(x => x.id === id);
  if (!it) { check("V13 " + id + ": note + nhan ghi dang chuyen the", false, "thieu bai"); return; }
  const lbl = w.eval("zhHskPartLabel('read'," + it.stage + "," + it.hskPart + ",true)");
  check("V13 " + id + ": note + nhan ghi dang chuyen the",
    /chuyển thể/.test(it.note || "") && /chuyển thể/.test(lbl), lbl);
});
const expTotals = { 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 };
let totBad = [];
for (let h = 1; h <= 6; h++) { const t = w.eval("zhMockBuild(" + h + ").total"); if (t !== expTotals[h]) totBad.push("HSK" + h + "=" + t); }
check("V13 tong cau mock HSK khong doi 40/60/80/100/100/101", totBad.length === 0, totBad.join(";"));

console.log("==== test_v270_v7_v13: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
if (fails) process.exit(1);
