// v282 V7 (05/12/2026): pin rebalance 8 bo Doc thi thu IELTS — chi do, khong sua noi dung.
// Moi bo dung 3 bai, 40 cau (13+13+14); 13 dang MC/TFNG/YNNG/MSEND/MATCH/MF/MH/MINFO/SC/SAQ/COMP/TCOMP/DLC
// deu >=2 cau/bo; moi cau co why tieng Viet khong rong; a nam trong khoang o; answer khong rong.
// Chuyen dang trong cung bai doc, khong them/bot cau, khong doi tieu de bai.
// Luu y: so chuyen thuc te la 60 (GT_50=8, GT_60=6, GT_75=7) thay vi 53 trong brief,
// vi so 5/4/5 cua brief de lai MATCH/DLC/MF/COMP/DLC/TCOMP = 1 cau, khong dat muc tieu >=2.
// IELTS_MOCKREAD_70 khong duoc buildMockRun dung — giu nguyen (MC 30/MSEND 5/TFNG 5).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v282_v7.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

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

const TYPES13 = ["MC", "TFNG", "YNNG", "MSEND", "MATCH", "MF", "MH", "MINFO", "SC", "SAQ", "COMP", "TCOMP", "DLC"];
const OPT_TYPES = new Set(["MC", "TFNG", "YNNG", "MSEND", "MATCH", "MF", "MH", "MINFO"]);
const ANS_TYPES = new Set(["SC", "SAQ", "COMP", "TCOMP", "DLC"]);
const SETS = ["IELTS_MOCKREAD_50", "IELTS_MOCKREAD_60", "IELTS_MOCKREAD_65", "IELTS_MOCKREAD_75",
  "IELTS_MOCKREAD_GT_50", "IELTS_MOCKREAD_GT_60", "IELTS_MOCKREAD_GT_65", "IELTS_MOCKREAD_GT_75"];

SETS.forEach(name => {
  const s = get(name);
  check(name + ": 3 bai", Array.isArray(s) && s.length === 3, "got " + (s && s.length));
  const per = s.map(p => (p.questions || []).length);
  check(name + ": 13+13+14 cau/bai", per[0] === 13 && per[1] === 13 && per[2] === 14, JSON.stringify(per));
  const all = s.flatMap(p => p.questions || []);
  check(name + ": tong 40 cau", all.length === 40, "got " + all.length);
  const tc = {};
  all.forEach(q => { tc[q.type] = (tc[q.type] || 0) + 1; });
  TYPES13.forEach(t => {
    check(name + ": " + t + " >= 2", (tc[t] || 0) >= 2, "got " + (tc[t] || 0));
  });
  check(name + ": chi dung 13 dang chuan", Object.keys(tc).every(t => TYPES13.includes(t)), JSON.stringify(tc));
  let badWhy = 0, badA = 0, badAns = 0, badO = 0;
  all.forEach(q => {
    if (!q.why || !String(q.why).trim()) badWhy++;
    if (OPT_TYPES.has(q.type)) {
      if (!Array.isArray(q.o) || q.o.length < 2) badO++;
      else if (!Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length) badA++;
      if (JSON.stringify(q.options) !== JSON.stringify(q.o)) badO++;
    } else if (ANS_TYPES.has(q.type)) {
      if (!q.answer || !String(q.answer).trim()) badAns++;
    } else badO++;
  });
  check(name + ": moi cau co why khong rong", badWhy === 0, "bad: " + badWhy);
  check(name + ": a nam trong khoang o, o/options khop", badA === 0 && badO === 0, "badA=" + badA + " badO=" + badO);
  check(name + ": answer khong rong (dang dien)", badAns === 0, "bad: " + badAns);
});

// _70 khong dong
const s70 = get("IELTS_MOCKREAD_70");
const tc70 = {};
s70.forEach(p => (p.questions || []).forEach(q => { tc70[q.type] = (tc70[q.type] || 0) + 1; }));
check("_70 khong doi: MC 30/MSEND 5/TFNG 5, tong 40",
  tc70.MC === 30 && tc70.MSEND === 5 && tc70.TFNG === 5 &&
  s70.reduce((n, p) => n + p.questions.length, 0) === 40, JSON.stringify(tc70));

// SUA 05/12 v282 (verifier doc lap): 2 cau V7 sua lai cho key duy nhat
const q50 = get("IELTS_MOCKREAD_50")[0].questions[12];
check("_50 P1 q12 MINFO sua verifier: hoi 'heart of the market has not changed' (chi co o E), a=4",
  q50.type === "MINFO" && q50.q === "Which paragraph says that the heart of the market has not changed?" && q50.a === 4,
  JSON.stringify(q50.q) + " a=" + q50.a);
check("_50 P1 q12: doan H khong con la dap an nhieu (chi E noi 'heart of the market')",
  get("IELTS_MOCKREAD_50")[0].text.split(/\n\s*\n/)[7].indexOf("heart of the market") < 0);
const q60 = get("IELTS_MOCKREAD_60")[0].questions[7];
check("_60 P1 q7 MH sua verifier: hoi 'not as simple as it looks' (chi co o C), a=2",
  q60.type === "MH" && q60.q === "Which paragraph says that planting trees in a city is not as simple as it looks?" && q60.a === 2,
  JSON.stringify(q60.q) + " a=" + q60.a);

// Mock chay that van on: 4.5 + GT-7.5 khong substituted, du 3 bai 13+13+14
["4.5", "GT-7.5"].forEach(m => {
  const r = get("buildMockRun('" + m + "')");
  check("buildMockRun " + m + ": substituted=false, 3 bai 13+13+14",
    r && r.substituted === false && r.read.passages.length === 3 &&
    r.read.passages.map(p => p.questions.length).join(",") === "13,13,14",
    r ? "substituted=" + r.substituted + " Q=" + r.read.passages.map(p => p.questions.length).join(",") : "no run");
});

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
