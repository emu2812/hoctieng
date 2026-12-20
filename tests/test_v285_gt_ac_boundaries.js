// v285-082(d): test biên bảng Đọc GT/Academic — rawToBand ở 0, 15, 23, 30, 35, 40 câu đúng.
// Hàm rawToBand(score, total, skill) trong index.html; bảng RB_BAND_TABLE trong content-new.js.
// Căn cứ: đối chiếu ielts.org/IDP 06/12 (chỉ công bố mốc band chẵn; AC Đọc 15→5/23→6/30→7/35→8;
// GT Đọc 15→4/23→5/30→6/35→7, chỉ tới Band 7; sàn GT 1.0 theo T1 §3.4 — bảng GT có [0, 1.0]
// (SUA 07/12 v286: [0,2.0]->[0,1.0], nhu reading/listening).
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v285_gt_ac_boundaries.js
//   tại ~/workspace/ielts-rebuild/.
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
check("d0 RB_BAND_TABLE có đủ 2 bảng reading/readingGT", !!get("RB_BAND_TABLE") && !!get("RB_BAND_TABLE.reading") && !!get("RB_BAND_TABLE.readingGT"));
const ac = { 0: 1.0, 15: 5.0, 23: 6.0, 30: 7.0, 35: 8.0, 40: 9.0 };
const gt = { 0: 1.0, 15: 4.0, 23: 5.0, 30: 6.0, 35: 7.0, 40: 9.0 }; // SUA 07/12 v286: gt[0] 2.0->1.0 theo T1 §3.4 (san GT 1.0 nhu reading/listening)
[0, 15, 23, 30, 35, 40].forEach(function (n) {
  check("d-AC Đọc " + n + " câu → band " + ac[n], get("rawToBand(" + n + ",40,'reading')") === ac[n], "got " + get("rawToBand(" + n + ",40,'reading')"));
  check("d-GT Đọc " + n + " câu → band " + gt[n], get("rawToBand(" + n + ",40,'readingGT')") === gt[n], "got " + get("rawToBand(" + n + ",40,'readingGT')"));
});
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
