/* v207: TFNG Not Given — bo sung 20 cau Not Given vao readingMock (thi thu IELTS Doc).
   Truoc: 21 bai / 280 cau; TFNG 25 True / 28 False / 0 Not Given (n=53), YNNG
   2 Yes / 7 No / 3 Not Given (n=12) — dap an dung KHONG BAO GIO la Not Given.
   Sau: them 20 cau (16 TFNG + 4 YNNG, a=2) vao cuoi moi bai [0..11]; pool
   21 bai / 300 cau; TFNG 25/28/16 (n=69, NG 23,2%), YNNG 2/7/7 (n=16, NG 43,8%);
   thi thu Doc moi moc 40 -> 45 cau (diem quy ve thang 40 de tra band).
   SUA 16/11 v208: them 4 cau YNNG Yes vao bai [2],[3],[8],[11] nen pool moi
   la 21 bai / 304 cau, thi thu Doc moi moc 45 -> 46 cau; YNNG 2/7/7 -> 6/7/7.
   SUA 01/12 v270 V7: them 2 cau YNNG dap an No o mock 50/60 (12:8, 15:9)
   nen YNNG 6/7/7 -> 6/9/7 (n=22, NG 31,8%); TFNG khong doi; N6 khong lech
   (8 vi tri doi dang deu nam trong REWRITTEN268 nen da duoc mien).
   Kiem: phan bo TFNG/YNNG cu/moi; 20 cau moi dung shape + a=2 + o===options +
   why noi ro Not Given + khong trung cau cu; 207 cau cu (tru 73 cau viet lai v268) nguyen ven theo vi tri
   trong bai; moi thi thu 46 cau, dung 3 bai [0..11] cua band do, gap 5 cau NG
   (4 TFNG + 1 YNNG); chuoi UI + BK_FORMAT theo so moi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v207_tfng_notgiven.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v207-pre"); /* live v206 */

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (backup) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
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
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(cjsPath, "utf8") + "\n" + guardP(fs.readFileSync(cnPath, "utf8")) + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  return w;
}
function dist(list, type) { const d = [0, 0, 0]; list.filter(q => q.type === type).forEach(q => { if (typeof q.a === "number" && q.a >= 0 && q.a <= 2) d[q.a]++; }); return d; }
function flat(rm) { const out = []; rm.forEach(r => (r.questions || []).forEach(q => out.push(q))); return out; }

const wOld = loadWindow(path.join(DIR, "content.js"), path.join(BACKUP, "content-new.js"), path.join(DIR, "index.html"));
const wNew = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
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
check("N2b TFNG moi 29/18/22 (n=69), NG = 31,9% (SUA v214a: +4 True, +6 NG o bo mock, -10 False)", JSON.stringify(dTFnew) === "[29,18,22]" && (22 / 69 >= 0.30 && 22 / 69 <= 0.35), JSON.stringify(dTFnew) + " NG=" + (100 * 22 / 69).toFixed(1) + "%");
check("N3 YNNG cu 2/7/3 (n=12) — dung nhu brief", JSON.stringify(dYNold) === "[2,7,3]", JSON.stringify(dYNold));
check("N3b YNNG moi 7/10/7 (n=24), NG = 29,2% (SUA v208: +4 cau Yes) (SUA v270 V7: +2 cau YNNG dap an No o mock 50/60); SUA 05/12 v282: V7 chuyen 2 cau MC->YNNG trong pool (bai 12 cau 3 a=1 No + bai 15 cau 1 a=0 Yes — cung 2 cap V7 _50/_60, da pin o test_v282_v7.js)", JSON.stringify(dYNnew) === "[7,10,7]", JSON.stringify(dYNnew) + " NG=" + (100 * 7 / 24).toFixed(1) + "%");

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
/* SUA v214a: 10 cau TFNG thay 1-doi-1 o bo mock (q/type/a/why doi) — mien khoi N6. */
/* SUA 29/11 v268: 73 cau o bai 12-17 viet lai co chu dich — H1 dich q/o VI->EN,
   H1b-A sua chi so dap an dung (da kiem doc lap 56/56 MC + 12/12 TFNG, test_v206 13/0),
   V7 doi 12 cau sang SAQ/DLC/MH/MINFO/MF (12 vi tri type doi trung khop CONVERTED_V7
   cua test_v206) — mien khoi N6; noi dung moi do test_v206 kiem. */
const REWRITTEN268 = new Set(["12:0","12:1","12:2","12:3","12:5","12:6","12:7","12:8","12:9","12:10","12:11","12:12","13:0","13:1","13:2","13:3","13:5","13:6","13:7","13:8","13:9","13:11","13:12","14:0","14:1","14:2","14:3","14:4","14:5","14:6","14:7","14:8","14:9","14:11","14:12","14:13","15:0","15:1","15:2","15:3","15:4","15:5","15:6","15:7","15:8","15:9","15:11","15:12","16:0","16:1","16:2","16:4","16:5","16:6","16:7","16:8","16:10","16:11","16:12","17:0","17:1","17:2","17:3","17:4","17:5","17:6","17:7","17:8","17:9","17:10","17:11","17:12","17:13"]);
/* SUA 01/12 v269: 200 cau pool cu (0-11) + mock 70 (18-20) dich q/o VI->EN
   (doi seed FNV nen xoay lai phuong an luc nap) — mien khoi N6; noi dung moi
   do test_v206 R2/R2b/R2c kiem theo chuoi qua scratch-v269/data_v269_pool.json. */
const REWRITTEN269 = new Set(["0:0", "0:1", "0:2", "0:3", "0:4", "0:5", "0:6", "0:7", "0:8", "0:9", "0:10", "0:11", "0:12", "1:0", "1:1", "1:2", "1:3", "1:4", "1:5", "1:6", "1:7", "1:8", "1:9", "1:10", "1:11", "1:12", "2:0", "2:1", "2:2", "2:3", "2:4", "2:5", "2:6", "2:7", "2:8", "2:9", "2:10", "2:11", "2:12", "2:13", "3:0", "3:1", "3:2", "3:3", "3:4", "3:5", "3:6", "3:7", "3:8", "3:9", "3:10", "3:11", "3:12", "4:0", "4:1", "4:2", "4:3", "4:4", "4:5", "4:6", "4:7", "4:8", "4:9", "4:10", "4:11", "4:12", "5:0", "5:1", "5:2", "5:3", "5:4", "5:5", "5:6", "5:7", "5:8", "5:9", "5:10", "5:11", "5:12", "5:13", "6:0", "6:1", "6:2", "6:3", "6:4", "6:5", "6:6", "6:7", "6:8", "6:9", "6:10", "6:11", "6:12", "7:0", "7:1", "7:2", "7:3", "7:4", "7:5", "7:6", "7:7", "7:8", "7:9", "7:10", "7:11", "7:12", "8:0", "8:1", "8:2", "8:3", "8:4", "8:5", "8:6", "8:7", "8:8", "8:9", "8:10", "8:11", "8:12", "8:13", "9:0", "9:1", "9:2", "9:3", "9:4", "9:5", "9:6", "9:7", "9:8", "9:9", "9:10", "9:11", "9:12", "10:0", "10:1", "10:2", "10:3", "10:4", "10:5", "10:6", "10:7", "10:8", "10:9", "10:10", "10:11", "10:12", "11:0", "11:1", "11:2", "11:3", "11:4", "11:5", "11:6", "11:7", "11:8", "11:9", "11:10", "11:11", "11:12", "11:13", "18:0", "18:1", "18:2", "18:3", "18:4", "18:5", "18:6", "18:7", "18:8", "18:9", "18:10", "18:11", "18:12", "19:0", "19:1", "19:2", "19:3", "19:4", "19:5", "19:6", "19:7", "19:8", "19:9", "19:10", "19:11", "19:12", "20:0", "20:1", "20:2", "20:3", "20:4", "20:5", "20:6", "20:7", "20:8", "20:9", "20:10", "20:11", "20:12", "20:13"]);
/* SUA 01/12 v269: 24 cau moi v207/v208 o cuoi bai pool cung da dich q VI->EN
   — mien khoi N6; noi dung dich do test_v206 R2e kiem qua data_v269_new.json. */
const REWRITTEN269_NEW = new Set(["0:13", "0:14", "1:13", "1:14", "2:14", "2:15", "3:13", "3:14", "3:15", "4:13", "4:14", "5:14", "6:13", "6:14", "7:13", "7:14", "8:14", "8:15", "9:13", "9:14", "10:13", "10:14", "11:14", "11:15"]);
const REPLACED214A = new Set(["12:4","13:4","13:10","14:10","15:10","16:3","16:9","18:5","19:3","20:9"]);
let diffOld = [];
oldRM.forEach((r, pi) => {
  (r.questions || []).forEach((o, j) => {
    if (REPLACED214A.has(pi + ":" + j)) return;
    if (REWRITTEN268.has(pi + ":" + j)) return;
    if (REWRITTEN269.has(pi + ":" + j)) return;
    if (REWRITTEN269_NEW.has(pi + ":" + j)) return;
    const n = ((newRM[pi] || {}).questions || [])[j];
    if (!n || o.q !== n.q || o.type !== n.type || o.a !== n.a || JSON.stringify(o.o) !== JSON.stringify(n.o) || JSON.stringify(o.options) !== JSON.stringify(n.options) || (o.why !== n.why && !WHY213.has(pi + ":" + j))) diffOld.push(pi + ":" + j);
  });
});
check("N6 280 cau cu nguyen ven (q/type/a/o/options/why theo vi tri trong bai; SUA v213: tru 36 why viet lai; SUA v214a: tru 10 cau TFNG thay; SUA 01/12 v269: tru 200 cau pool cu + mock 70 dich + 24 cau moi v207/v208 dich — noi dung do test_v206 kiem)", diffOld.length === 0, "lech " + diffOld.slice(0, 5).join(","));

/* N7: thi thu that — buildMockRun moi moc 40 cau (SUA v213: mock Doc dung bo
   IELTS_MOCKREAD theo moc — 3 bai [12..20], 13+13+14 = 40 cau nhu thi that;
   SUA v214a: mock dung IELTS_MOCKREAD, moi bo co 2 cau TFNG dap an Not Given —
   NG-TF = 2 o ca 4 moc, NG-YN = 0 khong doi). */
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
/* v265: 6.5/7.5 dung IELTS_MOCKREAD_65/75, khong nam trong readingMock nen tieu de
   khong tra duoc qua readingMock[12..20] — doi sang tra theo bo mock cua tung moc.
   Quy tac giu nguyen: 40 cau, 3 bai dung bo mock cua moc, NG-TF = 2, NG-YN = 0
   (4.5/5.5 van doi chieu oldRM nhu cu; 6.5/7.5 chuan NG-YN = 0). */
const mockSets207 = { "4.5": "IELTS_MOCKREAD_50", "5.5": "IELTS_MOCKREAD_60", "6.5": "IELTS_MOCKREAD_65", "7.5": "IELTS_MOCKREAD_75" };
let mockBad = [];
["4.5", "5.5", "6.5", "7.5"].forEach(m => {
  const mm = M[m];
  const idxs = mm.titles.map(t => titleIdx[t]);
  const expTitles = wNew.eval(mockSets207[m] + ".map(function(r){ return r.title; })");
  const titlesOk = JSON.stringify(mm.titles) === JSON.stringify(expTitles);
  const oldNGyn = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "YNNG" && q.a === 2).length, 0);
  const oldNGtf = idxs.reduce((a, pi) => a + (oldRM[pi] || { questions: [] }).questions.filter(q => q.type === "TFNG" && q.a === 2).length, 0);
  if (mm.n !== 40 || mm.titles.length !== 3 || !titlesOk || mm.ngTF !== 2 || mm.ngYN !== oldNGyn)
    mockBad.push(m + ": n=" + mm.n + " bai=[" + mm.titles.join(" | ") + "] NG-TF=" + mm.ngTF + " (mong 2) NG-YN=" + mm.ngYN + " (mong " + oldNGyn + ")");
});
check("N7 thi thu 4 moc: Doc 40 cau, 3 bai dung bo mock cua moc, NG-TF = 2, NG-YN = 0 (SUA v214a: mock dung IELTS_MOCKREAD, moi bo co 2 cau TFNG dap an Not Given; SUA v265: 6.5/7.5 dung MOCKREAD_65/75 ngoai readingMock)", mockBad.length === 0, mockBad.join(" | "));

/* N8: chuoi UI + BK_FORMAT theo so moi. */
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
check("N8 UI thi thu: 'Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật' (SUA v213: mock Doc 46 -> 40 cau), khong con 'mỗi bài 15–16 câu (thi thật 40 câu'", htmlSrc.indexOf("Phần Đọc 40 câu: 3 bài đọc (13 + 13 + 14 câu) như thi thật") >= 0 && htmlSrc.indexOf("mỗi bài 15–16 câu (thi thật 40 câu") < 0, "");
check("N8b BK_FORMAT: 'phần Đọc của web có 40 câu như thi thật' (SUA v213: 46 -> 40 do thi thu dung bo IELTS_MOCKREAD rieng), khong con 'có 46 câu'/'có 45 câu'", cnSrc.indexOf("phần Đọc của web có 40 câu như thi thật") >= 0 && cnSrc.indexOf("phần Đọc của web có 46 câu") < 0 && cnSrc.indexOf("phần Đọc của web có 45 câu") < 0, "");

console.log("==== v207 TFNG Not Given: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
console.log("   TFNG cu " + JSON.stringify(dTFold) + " -> moi " + JSON.stringify(dTFnew) + " | YNNG cu " + JSON.stringify(dYNold) + " -> moi " + JSON.stringify(dYNnew));
if (fails) process.exit(1);
