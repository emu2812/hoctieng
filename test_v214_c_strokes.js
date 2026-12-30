/* Probe v214 (c) — kiem chung ZH_STROKES SAU KHI chen snippet 318 muc.
   LUU Y VE SO LUONG (doc ky truoc khi sua ky vong):
   - Kho HSK1 co 587 THE (30 bo), nhung so chu Han RIENG BIET trong 587 the la 428.
   - 370 chu hien co: 359 chu nam trong HSK1, 11 chu NGOAI HSK1 (付 灯 川 田 目 足 心 木 土 王 石)
     — van giu nguyen (4 chu 吗 日 开 打 da vao HSK1 qua 280 the moi v219).
   - Con thieu that = 428 - 359 = 69. Sau khi chen: 370 + 69 = 439 (SUA 18/11 v219).
   - Vi vay probe nay assert ZH_STROKES.length = 2120 (SUA 21/11 v229: 439 -> 2115), KHONG phai 587.
   Chay (tren ban copy da chen, mac dinh):
     PROBE_CONTENT_NEW=<duong-dan content-new.js da chen> NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v214_c_strokes.js
   Mac dinh (khong dat PROBE_CONTENT_NEW): kiem file ~/workspace/ielts-rebuild/content-new.js
   (dung sau khi parent ap dung snippet vao nhap that).
   Harness: config.js + content.js tu ~/workspace/english-web-standalone (live),
   content-new.js (configurable) + inline scripts trong index.html + g71_*.js
   tu ~/workspace/ielts-rebuild. Khong day live. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const LIVE = process.env.PROBE_LIVE || "/home/hatch/workspace/ielts-rebuild";
const CONTENT_NEW = process.env.PROBE_CONTENT_NEW || path.join(BASE, "content-new.js");
const htmlSrc = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(LIVE, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(LIVE, "content.js"), "utf8");
const contentNewSrc = fs.readFileSync(CONTENT_NEW, "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = fs.readdirSync(BASE).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(BASE, f), "utf8")).join("\n;\n");

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines + "\n;\n" + g71 +
  "\n;window.__CONTENT = CONTENT; window.__ZH_STROKES = (typeof ZH_STROKES!=='undefined'?ZH_STROKES:null); window.__ZH_WRITE_VIDEOS = (typeof ZH_WRITE_VIDEOS!=='undefined'?ZH_WRITE_VIDEOS:null);");
const C = w.__CONTENT, S = w.__ZH_STROKES, V = w.__ZH_WRITE_VIDEOS;

/* ---- A. Tong so + shape ---- */
// 439 = 370 cu (50 + 318 v214 + 2 v215 (b)) + 69 moi v219 (428 chu HSK1 rieng biet + 11 chu ngoai HSK1 da co).
// 587 la so THE HSK1, KHONG phai so chu — dung assert 587.
check("SUA 30/12 v328: 2120->3076 (+956 so do net); ZH_STROKES.length = 2120 (439 cu + 1676 moi v229 + 5 moi S2-1/S2-3 26/12)", S && S.length === 3076, "got " + (S && S.length));
const FIELDS = ["han", "py", "vi", "src", "note", "st", "d"];
check("moi muc du dung 7 truong han,py,vi,src,note,st,d (khong phai 9)",
  S.every(e => Object.keys(e).length === 7 && FIELDS.every(f => f in e)),
  "bad: " + S.filter(e => !(Object.keys(e).length === 7 && FIELDS.every(f => f in e))).map(e => e.han).join(","));
check("khong trung chu", new Set(S.map(e => e.han)).size === S.length);
check("st.length == d.length o moi muc",
  S.every(e => (e.st || []).length === (e.d || []).length),
  "bad: " + S.filter(e => e.st.length !== e.d.length).map(e => e.han).join(","));
check("moi muc co py + vi khong rong",
  S.every(e => typeof e.py === "string" && e.py.length > 0 && typeof e.vi === "string" && e.vi.length > 0),
  "bad: " + S.filter(e => !e.py || !e.vi).map(e => e.han).join(","));

/* ---- B. Ten net hop le + so net khop GF 0023-2020 ---- */
const ALLOWED = new Set(["横", "竖", "撇", "捺", "点", "提", "横折", "竖折", "横撇", "撇折", "撇点", "横钩", "竖钩", "竖提", "横折钩", "竖折折钩", "横折弯钩", "竖折弯钩", "横折折撇", "横折提", "斜钩", "卧钩", "弯钩", "竖弯钩", "横斜钩", "横折折折钩", "竖折撇", "横折折折", "竖折折"]); // SUA 26/12: +3 ten chuan (横斜钩 凳/瓦/轨, 横折折折钩 绣/阵, 竖折撇 转) — deu la ten net chuan, khop STROKE_ALLOW o test_p0_rule_sweep.js; SUA 30/12 v328: +2 ten chuan (横折折折 凸, 竖折折 鼎 — 2 chu moi chang 7)
check("ten net thuoc tap cho phep",
  (() => {
    const bad = [];
    S.forEach(e => e.st.forEach(n => { if (!ALLOWED.has(n)) bad.push(e.han + ":" + n); }));
    if (bad.length) console.log("  bad: " + bad.slice(0, 10).join(", "));
    return bad.length === 0;
  })());
check("duong d chi dung M/L/Q, toa do 0..100",
  S.every(e => e.d.every(p => !/[CAZ]/.test(p) &&
    p.split(/[\s,]+/).filter(t => /^-?\d+$/.test(t)).every(n => { const v = +n; return v >= 0 && v <= 100; }))));

/* ---- C. Phu du 353 chu HSK1 ---- */
const sets = (C.zhVocab || []).filter(s => s.hsk === "HSK1");
const cards = []; sets.forEach(s => (s.cards || []).forEach(c => cards.push(c)));
const CJK = /[\u4e00-\u9fff]/;
const hsk1chars = new Set();
cards.forEach(c => [...String(c.han || "")].forEach(ch => { if (CJK.test(ch)) hsk1chars.add(ch); }));
const have = new Set(S.map(e => e.han));
const missingHsk1 = [...hsk1chars].filter(ch => !have.has(ch));
check("du 428 chu HSK1 rieng biet (587 the) (SUA 18/11 v219: 353 chu/328 the -> 428 chu/587 the, +69 muc net)", missingHsk1.length === 0, "missing: " + missingHsk1.join(","));
check("11 chu ngoai HSK1 van con (SUA 18/11 v219: 15 -> 11, 吗/日/开/打 da vao HSK1)",
  ["付", "灯", "川", "田", "目", "足", "心", "木", "土", "王", "石"].every(h => have.has(h)));

/* ---- D. Video: khong co truong video trong muc; ZH_WRITE_VIDEOS chi co ID that ---- */
check("khong muc nao co truong video (video o ZH_WRITE_VIDEOS rieng)",
  S.every(e => !("video" in e) && !("videoId" in e) && !("vid" in e)));
check("ZH_WRITE_VIDEOS = 2119 muc (SUA 24/11 v248; SUA 26/12: 2109->2119), tat ca la ID YouTube 11 ky tu hop le",
  V && Object.keys(V).length === 2119 && Object.values(V).every(id => /^[A-Za-z0-9_-]{11}$/.test(id)),
  "count=" + (V && Object.keys(V).length));
check("20 chu moi v213 DA co video (20/20) (SUA 24/11 v248)",
  ["日", "月", "山", "川", "田", "口", "目", "耳", "手", "足", "心", "木", "土", "竹", "大", "下", "中", "王", "白", "石"].every(h => !!V[h]));
check("30 chu goc van co video",
  ["人", "上", "女", "子", "小", "马", "不", "天", "午", "见", "车", "水", "火", "牛", "开", "友", "今", "付", "打", "外", "市", "好", "吗", "妈", "年", "早", "自", "灯", "再", "米"].every(h => !!V[h]));

console.log(`\n${pass} PASS, ${fail} FAIL` + (failures.length ? " :: " + failures.join("; ") : ""));
process.exit(fail ? 1 : 0);
