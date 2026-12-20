/* Mo cong kiem tra/thi thu HSK chang 5/6 (Bui chon 13:11 27/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_gate_zh56.js */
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
check("GATE map chang 1 (B8) co nut kiem tra, dang khoa 'chua mo'", map1.indexOf('data-zhchaptertest="1"') >= 0 && map1.indexOf("chưa mở") >= 0, map1);
const ex = w.eval("zhPracticeExamHTML()");
check("GATE exam hub liet ke kiem tra chang 5/6", ex.indexOf('data-zhchaptertest="5"') >= 0 && ex.indexOf('data-zhchaptertest="6"') >= 0, ex.slice(0, 300));
check("GATE exam hub liet ke thi thu HSK5/HSK6", ex.indexOf('data-zhmock="5"') >= 0 && ex.indexOf('data-zhmock="6"') >= 0, ex.slice(0, 300));
check("GATE exam hub ghi chu khong con '1/5/6', thi thu chang 1 khong con cho phan he ma da co 50 cau (SUA 01/11 dot noi-dung-giai-tri: mock cap 1 40->50 do +10 Viet luyen them)", ex.indexOf("1/5/6") < 0 && ex.indexOf("chờ phân hệ") < 0 && ex.indexOf("đã có 50 câu") >= 0, ex.slice(-300));
const q5 = w.eval("zhChapterTestQuestions(5).reduce(function(a,p){return a+p.qs.length;},0)");
const q6 = w.eval("zhChapterTestQuestions(6).reduce(function(a,p){return a+p.qs.length;},0)");
check("GATE kiem tra cuoi chang 5 = 30 cau (SUA 30/10 dot expand2: 10+10+10)", q5 === 30, String(q5));
check("GATE kiem tra cuoi chang 6 = 30 cau (SUA 30/10 dot expand2: 10+10+10)", q6 === 30, String(q6));
const m5 = w.eval("zhMockBuild(5).total"), m6 = w.eval("zhMockBuild(6).total");
check("GATE thi thu HSK5 = 79 cau (SUA 01/11 dot noi-dung-giai-tri: Viet 2->9 het ngan hang)", m5 === 79, String(m5));
check("GATE thi thu HSK6 = 90 cau (SUA 01/11 dot noi-dung-giai-tri: Viet 2->10)", m6 === 90, String(m6));
console.log("\nTONG GATE ZH56: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
