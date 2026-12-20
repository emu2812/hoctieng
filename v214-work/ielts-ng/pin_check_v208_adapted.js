/* v208: YNNG Yes — bo sung 4 cau YNNG dap an Yes vao readingMock (thi thu IELTS Doc).
   Truoc (v207): 21 bai / 300 cau; YNNG 2 Yes / 7 No / 7 Not Given (n=16, Yes 12,5%),
   TFNG 25/28/16 (n=69); thi thu Doc moi moc 45 cau.
   Sau: them 4 cau YNNG Yes (a=0), 1 cau/moc vao bai [2],[3],[8],[11]; pool
   21 bai / 304 cau; YNNG 6/7/7 (n=20, Yes 30%, No 35%, NG 35%), TFNG khong doi;
   thi thu Doc moi moc 45 -> 46 cau (diem quy ve thang 40 de tra band).
   Kiem: phan bo YNNG cu/moi; 4 cau moi dung shape + a=0 + o===options +
   why noi ro Yes + khong trung cau cu; 300 cau cu nguyen ven theo vi tri
   trong bai; moi thi thu 46 cau, 3 bai [0..11], moi moc +1 cau Yes; TFNG
   khong doi; chuoi UI + BK_FORMAT theo so moi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v208_ynng_yes.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = "/home/hatch/workspace/backup-v208-pre"; /* live v207 */

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(cjsPath, cnPath, htmlPath) {
  const htmlSrc = fs.readFileSync(htmlPath, "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "english-web-standalone", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + fs.readFileSync(cnPath, "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function dist(list, type) { const d = [0, 0, 0]; list.filter(q => q.type === type).forEach(q => { if (typeof q.a === "number" && q.a >= 0 && q.a <= 2) d[q.a]++; }); return d; }
function flat(rm) { const out = []; rm.forEach(r => (r.questions || []).forEach(q => out.push(q))); return out; }

const wOld = loadWindow(path.join(DIR, "content.js"), path.join(BACKUP, "content-new.js"), path.join(DIR, "index.html"));
const wNew = loadWindow(path.join(DIR, "content.js"), "/home/hatch/workspace/v214-work/ielts-ng/content-new.js", path.join(DIR, "index.html"));
check("nap khong loi (backup v207 + nhap v208)", !wOld.__evalErr && !wNew.__evalErr, [wOld.__evalErr, wNew.__evalErr].join(" | "));

const oldRM = wOld.__C.readingMock, newRM = wNew.__C.readingMock;
const oldQs = flat(oldRM), newQs = flat(newRM);
const ADDED208 = [0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0];

/* N1: so luong pool. */
check("N1 pool: cu 21 bai / 300 cau, moi 21 bai / 304 cau", oldRM.length === 21 && newRM.length === 21 && oldQs.length === 300 && newQs.length === 304,
  oldRM.length + "/" + oldQs.length + " vs " + newRM.length + "/" + newQs.length);
const perOk = oldRM.every((r, i) => ((newRM[i] || {}).questions || []).length === (r.questions || []).length + ADDED208[i]);
check("N1b so cau moi bai: [0..11] +[0,0,1,1,0,0,0,0,1,0,0,1], [12..20] khong doi", perOk, "");

/* N2/N3: phan bo YNNG/TFNG. */
const dYNold = dist(oldQs, "YNNG"), dYNnew = dist(newQs, "YNNG");
const dTFold = dist(oldQs, "TFNG"), dTFnew = dist(newQs, "TFNG");
check("N2 YNNG cu 2/7/7 (n=16) — dung nhu brief", JSON.stringify(dYNold) === "[2,7,7]", JSON.stringify(dYNold));
check("N2b YNNG moi 6/7/7 (n=20), Yes = 30%, No = 35%, NG = 35%", JSON.stringify(dYNnew) === "[6,7,7]" && (6 / 20 === 0.30), JSON.stringify(dYNnew) + " Yes=" + (100 * 6 / 20).toFixed(1) + "%");
check("N3 TFNG khong doi 25/28/16 (n=69)", JSON.stringify(dTFold) === "[25,28,16]" && JSON.stringify(dTFnew) === "[25,28,16]", JSON.stringify(dTFold) + " -> " + JSON.stringify(dTFnew));

/* N4: 4 cau moi — shape + a=0 + o===options + why noi ro Yes. */
let newBad = [], newList = [];
oldRM.forEach((r, pi) => {
  const oqs = r.questions || [], nqs = (newRM[pi] || {}).questions || [];
  for (let j = oqs.length; j < nqs.length; j++) {
    const n = nqs[j];
    newList.push(n);
    const std = ["Yes", "No", "Not Given"];
    if (n.type !== "YNNG" || n.a !== 0 || JSON.stringify(n.o) !== JSON.stringify(std) || JSON.stringify(n.options) !== JSON.stringify(std)
      || !n.q || !(n.why || "").trim() || (n.why || "").indexOf("Yes") < 0) newBad.push(pi + ":" + j + " " + JSON.stringify(n).slice(0, 80));
  }
});
check("N4 4 cau moi dung shape: YNNG, a=0, o=options=[Yes,No,Not Given], why co 'Yes'", newList.length === 4 && newBad.length === 0, "moi=" + newList.length + " bad=" + newBad.slice(0, 3).join(" | "));

/* N5: cau moi khong trung cau cu (theo q) + khong trung nhau. */
const oldQset = {};
oldQs.forEach(q => { oldQset[q.q] = true; });
const dupOld = newList.filter(q => oldQset[q.q]).map(q => q.q.slice(0, 40));
const seen = {};
let dupNew = 0;
newList.forEach(q => { if (seen[q.q]) dupNew++; seen[q.q] = true; });
check("N5 4 cau moi khong trung 300 cau cu, khong trung nhau", dupOld.length === 0 && dupNew === 0, "trung cu: " + dupOld.join(" | ") + " trung nhau: " + dupNew);

/* N6: 300 cau cu nguyen ven theo vi tri trong bai. */
/* SUA v213: v213 viet lai "why" cua 36 cau (giai thich ngan -> trich dan chung cu tu
   bai doc), q/type/a/o/options khong doi. Cac vi tri why nay duoc mien. */
const WHY213 = new Set(["0:6","11:3","11:12","12:1","12:9","13:3","13:5","14:0","14:1","14:11","14:12","15:0","15:1","15:2","15:4","15:6","15:8","15:11","16:0","16:1","16:2","16:6","16:7","16:11","17:1","17:3","17:9","17:10","18:4","18:12","19:0","19:1","19:2","19:4","19:8","19:11"]);
let diffOld = [];
oldRM.forEach((r, pi) => {
  (r.questions || []).forEach((o, j) => {
    const n = ((newRM[pi] || {}).questions || [])[j];
    if (!n || o.q !== n.q || o.type !== n.type || o.a !== n.a || JSON.stringify(o.o) !== JSON.stringify(n.o) || JSON.stringify(o.options) !== JSON.stringify(n.options) || (o.why !== n.why && !WHY213.has(pi + ":" + j))) diffOld.push(pi + ":" + j);
  });
});
check("N6 300 cau cu nguyen ven (q/type/a/o/options/why theo vi tri trong bai; SUA v213: tru 36 why viet lai)", diffOld.length === 0, "lech " + diffOld.slice(0, 5).join(","));

/* N7: thi thu that — buildMockRun moi moc 40 cau (SUA v213: mock Doc dung bo
   IELTS_MOCKREAD theo moc — 3 bai [12..20], 13+13+14 = 40 cau nhu thi that;
   bo nay KHONG co cau YNNG — YNNG/moc = [0,0,0] o ca 4 moc). */
wNew.eval(`;window.__MOCK208 = (function(){
  var out = {};
  ["4.5","5.5","6.5","7.5"].forEach(function(m){
    var mr = buildMockRun(m);
    out[m] = { n: mr.read.n, titles: mr.read.passages.map(function(r){ return r.title; }),
      yYes: mr.read.passages.reduce(function(a,r){ return a + r.questions.filter(function(q){ return q.type === "YNNG" && q.a === 0; }).length; }, 0),
      yNo: mr.read.passages.reduce(function(a,r){ return a + r.questions.filter(function(q){ return q.type === "YNNG" && q.a === 1; }).length; }, 0),
      yNg: mr.read.passages.reduce(function(a,r){ return a + r.questions.filter(function(q){ return q.type === "YNNG" && q.a === 2; }).length; }, 0) };
  });
  return out;
})();`);
const M = wNew.__MOCK208;
const titleIdx = {};
newRM.forEach((r, i) => { titleIdx[r.title] = i; });
/* Ky vong theo du lieu moi: mock [12..20] khong co cau YNNG (yYes = yNo = yNg = 0),
   giong du lieu cu cung bai. */
let mockBad = [];
["4.5", "5.5", "6.5", "7.5"].forEach(m => {
  const mm = M[m];
  const idxs = mm.titles.map(t => titleIdx[t]);
  const oldY = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "YNNG" && q.a === 0).length, 0);
  const oldN = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "YNNG" && q.a === 1).length, 0);
  const oldG = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "YNNG" && q.a === 2).length, 0);
  if (mm.n !== 40 || mm.titles.length !== 3 || idxs.some(x => x === undefined || x < 12 || x > 20) || mm.yYes !== oldY || mm.yNo !== oldN || mm.yNg !== oldG)
    mockBad.push(m + ": n=" + mm.n + " bai=" + idxs.join(",") + " YNNG=[" + mm.yYes + "," + mm.yNo + "," + mm.yNg + "] (mong [" + oldY + "," + oldN + "," + oldG + "])");
});
check("N7 thi thu 4 moc: Doc 40 cau, 3 bai [12..20], YNNG/moc [0,0,0] (SUA v213: mock dung IELTS_MOCKREAD, khong co cau YNNG)", mockBad.length === 0, mockBad.join(" | "));

/* N8: chuoi UI + BK_FORMAT theo so moi. */
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync("/home/hatch/workspace/v214-work/ielts-ng/content-new.js", "utf8");
check("N8 UI thi thu: 'Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật' (SUA v213: mock Doc 46 -> 40 cau), khong con 'mỗi bài 15–16 câu (thi thật 40 câu'", htmlSrc.indexOf("Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật") >= 0 && htmlSrc.indexOf("mỗi bài 15–16 câu (thi thật 40 câu") < 0, "");
check("N8b BK_FORMAT: 'phần Đọc của web có 40 câu như thi thật' (SUA v213: 46 -> 40 do thi thu dung bo IELTS_MOCKREAD rieng), khong con 'có 46 câu'/'có 45 câu'", cnSrc.indexOf("phần Đọc của web có 40 câu như thi thật") >= 0 && cnSrc.indexOf("phần Đọc của web có 46 câu") < 0 && cnSrc.indexOf("phần Đọc của web có 45 câu") < 0, "");

console.log("==== v208 YNNG Yes: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
console.log("   YNNG cu " + JSON.stringify(dYNold) + " -> moi " + JSON.stringify(dYNnew) + " | TFNG cu " + JSON.stringify(dTFold) + " -> moi " + JSON.stringify(dTFnew));
if (fails) process.exit(1);
