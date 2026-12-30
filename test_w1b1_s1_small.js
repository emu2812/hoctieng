// test_w1b1_s1_small.js — pin hanh vi sau sua W1-B1 (S1-1, S1-2, S1-6).
// S1-1: Part 2 thi thu rut gon (450/600/750) script chi con cau hoi — nut Nghe
//   (.tcmocklisten, index.html:39665) doc speak(ML[i].script) nen khong ro ri dap an.
// S1-2: Part 1 thi thu rut gon ve dung dang de that nhu TC_MOCK_L: q tieng Anh
//   "Which statement describes the picture?", 4 lua chon tieng Anh, script = 4 mo ta.
// S1-6: T5_EX x0-x9 (101 items) + pool kiem tra c0/c1 co alts; ham that t5SaIsOk
//   chap nhan moi alt; 2 vi du audit (Lan lives / on the weekend) nay true.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_w1b1_s1_small.js
//   tai ~/workspace/ielts-rebuild/ (hoac W1B1_DIR=/duong/dan/cay-khac de chay tren cay do).
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.W1B1_DIR || "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 300)); } else { console.log("PASS:", name); } }
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src);
const get = (n) => w.eval("typeof " + n + " !== 'undefined' ? " + n + " : undefined");
const VI_SPEC = /[ăâđêôơưãõĩũạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/;
const afterQ = (s) => { const i = (s || "").indexOf("?"); return i < 0 ? null : s.slice(i + 1).trim(); };

const isLeak = (x) => { const a = afterQ(x.script); return a !== null && a !== ""; };

["TC_MOCK450_L", "TC_MOCK600_L", "TC_MOCK750_L"].forEach((n) => {
  const A = get(n);
  const p2 = A.filter((x) => x.part === 2);
  check("W1B1 S1-1 " + n + ": P2 15/15 script chi-cau-hoi (0 ro ri)",
    p2.length === 15 && p2.every((x) => !isLeak(x) && (x.script || "").indexOf("?") > -1),
    p2.length + " items, leak=" + p2.filter(isLeak).length);
  const p1 = A.filter((x) => x.part === 1);
  check("W1B1 S1-2 " + n + ": P1 3/3 dang de that (q EN + 4 lua chon EN + script 4 mo ta, dap an dung nam trong script)",
    p1.length === 3 && p1.every((x) =>
      x.q === "Which statement describes the picture?" &&
      (x.o || []).length === 4 && x.o.every((t) => !VI_SPEC.test(t)) &&
      (x.script || "").split(". ").length >= 4 && (x.script || "").indexOf(x.o[x.a]) > -1),
    JSON.stringify(p1.map((x) => x.q)));
});

// Bank chinh khong doi (W0-C: TC_LISTEN P2 60/60 + MOCK_L P2 25/25 chi-cau-hoi;
// v330 Full P2 (FULL_P2_REPORT.md §4, quyet B): 3 script thong bao cu (tau Hue,
// thoi tiet, chuyen bay VN456) da chuyen ve script==q — khong con script nao
// khong co "?" trong P2 mock full; du kien (Platform 3 / 2:15 p.m.; mua ca chieu /
// 26 do; VN456 / Gate 12) giu nguyen trong o/a/why.)
const mainLeak = get("TC_LISTEN").filter((x) => x.part === 2).filter(isLeak).length
  + get("TC_MOCK_L").filter((x) => x.part === 2).filter(isLeak).length;
const mainNoQ = get("TC_MOCK_L").filter((x) => x.part === 2 && (x.script || "").indexOf("?") < 0).length;
check("W1B1 S1-1 bank chinh khong doi (TC_LISTEN + TC_MOCK_L P2, ro ri 0; Full P2 v330: 3 script thong bao -> script==q, noQ=0)",
  mainLeak === 0 && mainNoQ === 0, "leak=" + mainLeak + " noQ=" + mainNoQ);

// S1-6
const t5 = get("T5_EX").slice(0, 10);
const tot = t5.reduce((n, e) => n + (e.items || []).length, 0);
const withAlts = t5.reduce((n, e) => n + (e.items || []).filter((it) => it.alts && it.alts.length).length, 0);
const nAlts = t5.reduce((n, e) => n + (e.items || []).reduce((s, it) => s + ((it.alts || []).length), 0), 0);
check("W1B1 S1-6 T5_EX x0-x9: 101/101 items co alts (tong " + nAlts + " alts)",
  tot === 101 && withAlts === 101 && nAlts === 144, tot + "/" + withAlts + "/" + nAlts);
[0, 1].forEach((wi) => {
  const qs = w.eval("t5CheckQuestions(" + wi + ")");
  const sa = qs.filter((q) => q.type === "SA");
  check("W1B1 S1-6 pool c" + wi + ": SA " + sa.filter((q) => q.alts && q.alts.length).length + "/" + sa.length + " co alts",
    sa.length > 0 && sa.every((q) => q.alts && q.alts.length));
});
let badAlts = [];
t5.forEach((ex) => (ex.items || []).forEach((it) => (it.alts || []).forEach((al) => {
  if (!w.eval("t5SaIsOk(" + JSON.stringify(al) + ", " + JSON.stringify(it).replace(/</g, "\\u003c") + ")")) badAlts.push(ex.id + ":" + al);
})));
check("W1B1 S1-6 ham that t5SaIsOk chap nhan 144/144 alts", badAlts.length === 0, badAlts.slice(0, 3).join(" | "));
check("W1B1 S1-6 vi du audit 1: 'Lan lives...' duoc chap nhan",
  w.eval('t5SaIsOk("Lan lives with her uncle and aunt in the city.", T5_EX[4].items[1])') === true);
check("W1B1 S1-6 vi du audit 2: '...on the weekend' duoc chap nhan",
  w.eval('t5SaIsOk("My sister often goes shopping on the weekend.", T5_EX[2].items[1])') === true);
check("W1B1 S1-6 dap an sai that van false",
  w.eval('t5SaIsOk("Lan lives with her uncle and aunt in the village.", T5_EX[4].items[1])') === false
  && w.eval('t5SaIsOk("My sister often goes shopping on Monday.", T5_EX[2].items[1])') === false);
const w3 = get("T5_EX_W3");
check("W1B1 S1-6 T5_EX_W3 (45 items / 15 co alts, tong 26 alts) (SUA W1-INT v315: W2 Buoc 2 doi s11e3 mcq->fill_table 6 cau, ca 6 deu co alts (11 alts); truoc W2 la 9 co alts / 15 alts tong; so item giu 45; s11e3 da pin rieng o test_w2_step2.js C5)",
  w3.reduce((n, e) => n + (e.items || []).length, 0) === 45
  && w3.reduce((n, e) => n + (e.items || []).filter((it) => it.alts && it.alts.length).length, 0) === 15
  && w3.reduce((n, e) => n + (e.items || []).reduce((s, it) => s + ((it.alts || []).length), 0), 0) === 26);

console.log("TOTAL: " + total + " checks, FAIL: " + fails);
process.exit(fails ? 1 : 0);
