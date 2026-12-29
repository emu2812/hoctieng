/* Mo cong kiem tra/thi thu HSK chang 5/6 (Bui chon 13:11 27/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gate_zh56.js */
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
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let pass = 0, fail = 0;
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
const map5 = w.eval("zhChapterTestMapHTML(5)");
const map6 = w.eval("zhChapterTestMapHTML(6)");
const map1 = w.eval("zhChapterTestMapHTML(1)");
check("GATE map chang 5 co nut kiem tra, khong 'chua co'", map5.indexOf('data-zhchaptertest="5"') >= 0 && map5.indexOf("chưa có") < 0, map5);
check("GATE map chang 6 co nut kiem tra, khong 'chua co'", map6.indexOf('data-zhchaptertest="6"') >= 0 && map6.indexOf("chưa có") < 0, map6);
check("GATE map chang 1 (B8) (SUA 29/12 v327: 0/148->0/151 do +3 muc ngu phap chang 1 (map ghi tong = seq-1 = 151, theo zhChapterTestCount); SUA 25/12 GĐ2 B-S3-03: 0/147->0/148 do +1 buoc Viet chu zhStroke chang 1; SUA 21/12 v311 run13-fix: 0/137->0/147 do +10 buoc L-08 chang 1: 6 Doc + 4 Nghe, GĐ2; do that runtime: map1 ghi '0/148 buoc hoc') co nut kiem tra, dang mo mem 'van bam duoc' (SUA v274: cong 80% khong khoa cung — nut hien so buoc hien xong + 'van bam duoc', khong con 'chua mo') (SUA 05/12 v283: 0/134->0/135 do +1 bai Doc V13 chang 1 (v283-hsk1-r-p3-01); SUA 19/12 v308: 0/135->0/137 (+2 buoc zhRad chang 1))", map1.indexOf('data-zhchaptertest="1"') >= 0 && map1.indexOf("vẫn bấm được") >= 0 && map1.indexOf("0/151") >= 0, map1);
const ex = w.eval("zhPracticeExamHTML()");
check("GATE exam hub liet ke kiem tra chang 5/6", ex.indexOf('data-zhchaptertest="5"') >= 0 && ex.indexOf('data-zhchaptertest="6"') >= 0, ex.slice(0, 300));
check("GATE exam hub liet ke thi thu HSK5/HSK6", ex.indexOf('data-zhmock="5"') >= 0 && ex.indexOf('data-zhmock="6"') >= 0, ex.slice(0, 300));
check("GATE exam hub ghi chu khong con '1/5/6', thi thu cap 1 da co 40 cau dung de that (SUA v213 17/11: mock cap 1 50 -> 40 cau — lat cat moi [20,20,0] du cau theo de that HSK1, Viết de that khong co phan Viet; truoc day 40->50 do +10 Viet luyen them)", ex.indexOf("1/5/6") < 0 && ex.indexOf("chờ phân hệ") < 0 && ex.indexOf("đã có 40 câu") >= 0 && ex.indexOf("Nghe 20 + Đọc 20") >= 0, ex.slice(-300));
const q5 = w.eval("zhChapterTestQuestions(5).reduce(function(a,p){return a+p.qs.length;},0)");
const q6 = w.eval("zhChapterTestQuestions(6).reduce(function(a,p){return a+p.qs.length;},0)");
check("GATE kiem tra cuoi chang 5 = 30 cau (SUA 30/10 dot expand2: 10+10+10)", q5 === 30, String(q5));
check("GATE kiem tra cuoi chang 6 = 30 cau (SUA 30/10 dot expand2: 10+10+10)", q6 === 30, String(q6));
const m5 = w.eval("zhMockBuild(5).total"), m6 = w.eval("zhMockBuild(6).total");
check("GATE thi thu HSK5 = 100 cau (SUA v214 (d): du cau theo de mau HSK 3.0, lat cat [45,45,10] = 100/100; SUA v213: rut gon 94/100 — thieu Nghe 5 + Viet 1)", m5 === 100, String(m5));
check("GATE thi thu HSK6 = 101 cau (SUA v214 (d): du cau theo de mau HSK 3.0, lat cat [50,50,1] = 101/101; SUA v213: rut gon 90/101 — thieu Nghe 10)", m6 === 101, String(m6));
console.log("\nTONG GATE ZH56: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
