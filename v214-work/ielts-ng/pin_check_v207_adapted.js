/* v207: TFNG Not Given — bo sung 20 cau Not Given vao readingMock (thi thu IELTS Doc).
   Truoc: 21 bai / 280 cau; TFNG 25 True / 28 False / 0 Not Given (n=53), YNNG
   2 Yes / 7 No / 3 Not Given (n=12) — dap an dung KHONG BAO GIO la Not Given.
   Sau: them 20 cau (16 TFNG + 4 YNNG, a=2) vao cuoi moi bai [0..11]; pool
   21 bai / 300 cau; TFNG 25/28/16 (n=69, NG 23,2%), YNNG 2/7/7 (n=16, NG 43,8%);
   thi thu Doc moi moc 40 -> 45 cau (diem quy ve thang 40 de tra band).
   SUA 16/11 v208: them 4 cau YNNG Yes vao bai [2],[3],[8],[11] nen pool moi
   la 21 bai / 304 cau, thi thu Doc moi moc 45 -> 46 cau; YNNG 2/7/7 -> 6/7/7.
   Kiem: phan bo TFNG/YNNG cu/moi; 20 cau moi dung shape + a=2 + o===options +
   why noi ro Not Given + khong trung cau cu; 280 cau cu nguyen ven theo vi tri
   trong bai; moi thi thu 46 cau, dung 3 bai [0..11] cua band do, gap 5 cau NG
   (4 TFNG + 1 YNNG); chuoi UI + BK_FORMAT theo so moi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v207_tfng_notgiven.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = "/home/hatch/workspace/backup-v207-pre"; /* live v206 */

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
check("nap khong loi (backup v206 + nhap v207)", !wOld.__evalErr && !wNew.__evalErr, [wOld.__evalErr, wNew.__evalErr].join(" | "));

const oldRM = wOld.__C.readingMock, newRM = wNew.__C.readingMock;
const oldQs = flat(oldRM), newQs = flat(newRM);
/* SUA v208: cong don v207 + v208 so voi backup v206 — v207 them cau NG
   [2,2,1,2,2,1,2,2,1,2,2,1]; v208 them 1 cau YNNG Yes vao [2],[3],[8],[11]
   [0,0,1,1,0,0,0,0,1,0,0,1]; tong [2,2,2,3,2,1,2,2,2,2,2,2]. */
const ADDED207 = [2, 2, 2, 3, 2, 1, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const ADDED_V207_ONLY = [2, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0];

/* N1: so luong pool. */
check("N1 pool: cu 21 bai / 280 cau, moi 21 bai / 304 cau (SUA v208: +4 cau YNNG Yes)", oldRM.length === 21 && newRM.length === 21 && oldQs.length === 280 && newQs.length === 304,
  oldRM.length + "/" + oldQs.length + " vs " + newRM.length + "/" + newQs.length);
const perOk = oldRM.every((r, i) => ((newRM[i] || {}).questions || []).length === (r.questions || []).length + ADDED207[i]);
check("N1b so cau moi bai: [0..11] +[2,2,2,3,2,1,2,2,2,2,2,2] (v207+v208), [12..20] khong doi", perOk, "");

/* N2/N3: phan bo TFNG/YNNG. */
const dTFold = dist(oldQs, "TFNG"), dTFnew = dist(newQs, "TFNG");
const dYNold = dist(oldQs, "YNNG"), dYNnew = dist(newQs, "YNNG");
check("N2 TFNG cu 25/28/0 (n=53) — dung nhu brief", JSON.stringify(dTFold) === "[25,28,0]", JSON.stringify(dTFold));
check("N2b TFNG moi 25/28/16 (n=69), NG = 23,2% (muc tieu 20-25%)", JSON.stringify(dTFnew) === "[25,28,16]" && (16 / 69 >= 0.20 && 16 / 69 <= 0.25), JSON.stringify(dTFnew) + " NG=" + (100 * 16 / 69).toFixed(1) + "%");
check("N3 YNNG cu 2/7/3 (n=12) — dung nhu brief", JSON.stringify(dYNold) === "[2,7,3]", JSON.stringify(dYNold));
check("N3b YNNG moi 6/7/7 (n=20), NG = 35,0% (SUA v208: +4 cau Yes)", JSON.stringify(dYNnew) === "[6,7,7]", JSON.stringify(dYNnew) + " NG=" + (100 * 7 / 20).toFixed(1) + "%");

/* N4: 24 cau moi — tach 2 dot: 20 cau v207 (TFNG/YNNG, a=2, why co 'Not Given')
   + 4 cau v208 (YNNG, a=0, why co 'Yes'); phan tach theo ADDED_V207_ONLY. */
let newBad = [], newList = [], new208Bad = [], new208List = [];
oldRM.forEach((r, pi) => {
  const oqs = r.questions || [], nqs = (newRM[pi] || {}).questions || [];
  const cut = oqs.length + ADDED_V207_ONLY[pi];
  for (let j = oqs.length; j < nqs.length; j++) {
    const n = nqs[j];
    newList.push(n);
    const std = n.type === "TFNG" ? ["True", "False", "Not Given"] : n.type === "YNNG" ? ["Yes", "No", "Not Given"] : null;
    if (j < cut) {
      if (!std || n.a !== 2 || JSON.stringify(n.o) !== JSON.stringify(std) || JSON.stringify(n.options) !== JSON.stringify(std)
        || !n.q || !(n.why || "").trim() || (n.why || "").indexOf("Not Given") < 0) newBad.push(pi + ":" + j + " " + JSON.stringify(n).slice(0, 80));
    } else {
      new208List.push(n);
      if (n.type !== "YNNG" || n.a !== 0 || JSON.stringify(n.o) !== JSON.stringify(["Yes", "No", "Not Given"]) || JSON.stringify(n.options) !== JSON.stringify(["Yes", "No", "Not Given"])
        || !n.q || !(n.why || "").trim() || (n.why || "").indexOf("Yes") < 0) new208Bad.push(pi + ":" + j + " " + JSON.stringify(n).slice(0, 80));
    }
  }
});
check("N4 20 cau v207 dung shape: TFNG/YNNG, a=2, o=options=tap chuan 3 lua chon, why co 'Not Given'", newList.length === 24 && newBad.length === 0, "moi=" + newList.length + " bad=" + newBad.slice(0, 3).join(" | "));
check("N4b 4 cau v208 dung shape: YNNG, a=0, o=options=[Yes,No,Not Given], why co 'Yes'", new208List.length === 4 && new208Bad.length === 0, "moi=" + new208List.length + " bad=" + new208Bad.slice(0, 3).join(" | "));

/* N5: cau moi khong trung cau cu (theo q) + khong trung nhau. */
const oldQset = {};
oldQs.forEach(q => { oldQset[q.q] = true; });
const dupOld = newList.filter(q => oldQset[q.q]).map(q => q.q.slice(0, 40));
const seen = {};
let dupNew = 0;
newList.forEach(q => { if (seen[q.q]) dupNew++; seen[q.q] = true; });
check("N5 24 cau moi khong trung 280 cau cu, khong trung nhau", dupOld.length === 0 && dupNew === 0, "trung cu: " + dupOld.join(" | ") + " trung nhau: " + dupNew);

/* N6: 280 cau cu nguyen ven theo vi tri trong bai. */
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
check("N6 280 cau cu nguyen ven (q/type/a/o/options/why theo vi tri trong bai; SUA v213: tru 36 why viet lai)", diffOld.length === 0, "lech " + diffOld.slice(0, 5).join(","));

/* N7: thi thu that — buildMockRun moi moc 40 cau (SUA v213: mock Doc dung bo
   IELTS_MOCKREAD theo moc — 3 bai [12..20], 13+13+14 = 40 cau nhu thi that;
   bo nay co cau TFNG nhung KHONG co dap an Not Given, khong co cau YNNG —
   NG-TF = NG-YN = 0 o ca 4 moc). */
wNew.eval(`;window.__MOCK207 = (function(){
  var out = {};
  ["4.5","5.5","6.5","7.5"].forEach(function(m){
    var mr = buildMockRun(m);
    out[m] = { n: mr.read.n, titles: mr.read.passages.map(function(r){ return r.title; }),
      ngTF: mr.read.passages.reduce(function(a,r){ return a + r.questions.filter(function(q){ return q.type === "TFNG" && q.a === 2; }).length; }, 0),
      ngYN: mr.read.passages.reduce(function(a,r){ return a + r.questions.filter(function(q){ return q.type === "YNNG" && q.a === 2; }).length; }, 0) };
  });
  return out;
})();`);
const M = wNew.__MOCK207;
const titleIdx = {};
newRM.forEach((r, i) => { titleIdx[r.title] = i; });
/* Ky vong theo du lieu moi: mock [12..20] khong co dap an Not Given (TFNG-NG = 0,
   YNNG-NG = 0), giong du lieu cu cung bai. */
let mockBad = [];
["4.5", "5.5", "6.5", "7.5"].forEach(m => {
  const mm = M[m];
  const idxs = mm.titles.map(t => titleIdx[t]);
  const oldNGyn = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "YNNG" && q.a === 2).length, 0);
  const oldNGtf = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "TFNG" && q.a === 2).length, 0);
  if (mm.n !== 40 || mm.titles.length !== 3 || idxs.some(x => x === undefined || x < 12 || x > 20) || mm.ngTF !== oldNGtf || mm.ngYN !== oldNGyn)
    mockBad.push(m + ": n=" + mm.n + " bai=" + idxs.join(",") + " NG-TF=" + mm.ngTF + " (mong " + oldNGtf + ") NG-YN=" + mm.ngYN + " (mong " + oldNGyn + ")");
});
check("N7 thi thu 4 moc: Doc 40 cau, 3 bai [12..20], NG-TF/NG-YN = 0 (SUA v213: mock dung IELTS_MOCKREAD 13+13+14)", mockBad.length === 0, mockBad.join(" | "));

/* N8: chuoi UI + BK_FORMAT theo so moi. */
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync("/home/hatch/workspace/v214-work/ielts-ng/content-new.js", "utf8");
check("N8 UI thi thu: 'Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật' (SUA v213: mock Doc 46 -> 40 cau), khong con 'mỗi bài 15–16 câu (thi thật 40 câu'", htmlSrc.indexOf("Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật") >= 0 && htmlSrc.indexOf("mỗi bài 15–16 câu (thi thật 40 câu") < 0, "");
check("N8b BK_FORMAT: 'phần Đọc của web có 40 câu như thi thật' (SUA v213: 46 -> 40 do thi thu dung bo IELTS_MOCKREAD rieng), khong con 'có 46 câu'/'có 45 câu'", cnSrc.indexOf("phần Đọc của web có 40 câu như thi thật") >= 0 && cnSrc.indexOf("phần Đọc của web có 46 câu") < 0 && cnSrc.indexOf("phần Đọc của web có 45 câu") < 0, "");

console.log("==== v207 TFNG Not Given: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
console.log("   TFNG cu " + JSON.stringify(dTFold) + " -> moi " + JSON.stringify(dTFnew) + " | YNNG cu " + JSON.stringify(dYNold) + " -> moi " + JSON.stringify(dYNnew));
if (fails) process.exit(1);
