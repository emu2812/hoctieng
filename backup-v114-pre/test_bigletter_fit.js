/* Test sua loi the tu ngat giua tu 04/11/2026 (dot v53): .bigletter 76px + .qblock
   overflow-wrap:break-word lam tu dai bi ngat ("distanc e", "interdis ciplinar y").
   Sua: .bigletter cam ngat giua tu + fitBigLetter() thu font vua khung.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_bigletter_fit.js */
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
let pass = 0, fail = 0; const failures = [];
function check(name, cond, extra) { if (cond) { pass++; console.log("PASS " + name); } else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); } }
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
const styleText = (htmlSrc.match(/<style>([\s\S]*?)<\/style>/) || ["", ""])[1];
const bigRule = (styleText.match(/\.bigletter\{[^}]*\}/) || [""])[0];
check("CSS .bigletter cam ngat giua tu (overflow-wrap:normal)", /overflow-wrap\s*:\s*normal/.test(bigRule), bigRule);
check("CSS .bigletter cam ngat giua tu (word-break:normal)", /word-break\s*:\s*normal/.test(bigRule), bigRule);
check("CSS .bigletter giu co 76px mac dinh", /font-size\s*:\s*76px/.test(bigRule), bigRule);
check("Ham fitBigLetter ton tai", typeof w.fitBigLetter === "function");
check("renderVocab goi fitBigLetter sau khi ve the", /function renderVocab[\s\S]{0,8000}?fitBigLetter\(\)/.test(inlines.join("\n")));
try { w.fitBigLetter(); check("fitBigLetter chay khong loi khi khong co layout (jsdom)", true); }
catch (e) { check("fitBigLetter chay khong loi khi khong co layout (jsdom)", false, String(e)); }
const card = w.document.createElement("div");
card.className = "bigletter"; card.id = "cardBig"; card.textContent = "interdisciplinary";
w.document.body.appendChild(card);
try { w.fitBigLetter(); check("fitBigLetter khong doi font khi khong do duoc layout", card.style.fontSize === ""); }
catch (e) { check("fitBigLetter khong doi font khi khong do duoc layout", false, String(e)); }
console.log("TỔNG: PASS " + pass + " / FAIL " + fail);
if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
