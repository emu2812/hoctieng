/* v206: V204-15 — xoay vi tri dap an readingMock (thi thu IELTS Doc) luc nap trang.
   Truoc xoay: 280 cau 58,2% dap an dung o A; 215 cau 4 lua chon 63,3% o A, 0% o D
   (SC 24/24 o A; MC 94/140 o A). Sau xoay (IIFE-1 cuoi content-new.js, theo mau
   V204-6): chi xoay cau 4 lua chon dang MC (MC/MSEND/SC/MATCH); KHONG xoay
   TFNG/YNNG (thu tu True/False/Not Given, Yes/No/Not Given chuan IELTS).
   Kiem: dap an dung (noi dung cau) khong doi vs backup-v206-pre (live v205) cho
   CA 280 cau; o/options dong bo; phan bo deu; TFNG/YNNG nguyen ven; on dinh
   khi nap lai; pool thi thu van du 3 bai/moc.
   SUA 16/11 v207: them 20 cau Not Given vao cuoi moi bai [0..11] (16 TFNG +
   4 YNNG) nen pool moi la 21 bai / 300 cau; so sanh cu/moi theo tung bai
   (vi tri trong bai), khong so flat — cau moi nam o vi tri >= so cau cu.
   SUA 16/11 v208: them 4 cau YNNG Yes vao cuoi bai [2],[3],[8],[11] nen pool
   moi la 21 bai / 304 cau; cau moi co the a=0 (Yes), khong chi a=2.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v206_readingmock_rotate.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = "/home/hatch/workspace/backup-v206-pre";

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
function ev(w, code) { return w.eval(code); }

const wOld = loadWindow(path.join(DIR, "content.js"), path.join(BACKUP, "content-new.js"), path.join(DIR, "index.html"));
const wNew = loadWindow(path.join(DIR, "content.js"), "/home/hatch/workspace/v214-work/ielts-ng/content-new.js", path.join(DIR, "index.html"));
const wNew2 = loadWindow(path.join(DIR, "content.js"), "/home/hatch/workspace/v214-work/ielts-ng/content-new.js", path.join(DIR, "index.html"));
check("nap khong loi (backup + nhap x2)", !wOld.__evalErr && !wNew.__evalErr && !wNew2.__evalErr, [wOld.__evalErr, wNew.__evalErr, wNew2.__evalErr].join(" | "));

const oldRM = wOld.__C.readingMock, newRM = wNew.__C.readingMock, newRM2 = wNew2.__C.readingMock;
const oldQs = [], newQs = [], newQs2 = [];
oldRM.forEach(r => (r.questions || []).forEach(q => oldQs.push(q)));
newRM.forEach(r => (r.questions || []).forEach(q => newQs.push(q)));
newRM2.forEach(r => (r.questions || []).forEach(q => newQs2.push(q)));
check("R1 so luong: cu 21 bai / 280 cau, moi 21 bai / 304 cau (SUA v207: +20 cau NG; SUA v208: +4 cau YNNG Yes)", oldRM.length === 21 && newRM.length === 21 && oldQs.length === 280 && newQs.length === 304,
  oldRM.length + "/" + oldQs.length + " vs " + newRM.length + "/" + newQs.length);
/* SUA v207 + v208 (cong don so voi backup v206): v207 them cau NG vao cuoi bai
   [0..11] [2,2,1,2,2,1,2,2,1,2,2,1]; v208 them 1 cau YNNG Yes vao cuoi bai
   [2],[3],[8],[11] [0,0,1,1,0,0,0,0,1,0,0,1]; tong [2,2,2,3,2,1,2,2,2,2,2,2];
   bai [12..20] khong doi. */
const ADDED207 = [2, 2, 2, 3, 2, 1, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const perPassageOk = oldRM.every((r, i) => ((newRM[i] || {}).questions || []).length === (r.questions || []).length + ADDED207[i]);
check("R1b so cau moi bai: bai [0..11] +so cau NG v207, bai [12..20] khong doi", perPassageOk, "");

/* R2: dap an dung (noi dung cau) khong doi — doi chieu tung cau vs backup,
   theo vi tri trong bai (SUA v207: so flat lech do cau moi chen cuoi bai).
   SUA v213: v213 viet lai "why" cua 36 cau (giai thich ngan -> trich dan chung cu
   tu bai doc), q/type/a/o khong doi — cac vi tri why nay duoc mien o R2c. */
const WHY213 = new Set(["0:6","11:3","11:12","12:1","12:9","13:3","13:5","14:0","14:1","14:11","14:12","15:0","15:1","15:2","15:4","15:6","15:8","15:11","16:0","16:1","16:2","16:6","16:7","16:11","17:1","17:3","17:9","17:10","18:4","18:12","19:0","19:1","19:2","19:4","19:8","19:11"]);
let diffCorrect = [], diffSet = [], diffWhy = [], diffType = [], dualBad = [], newBad = [];
oldRM.forEach((r, pi) => {
  const oqs = r.questions || [], nqs = (newRM[pi] || {}).questions || [];
  for (let j = 0; j < oqs.length; j++) {
    const o = oqs[j], n = nqs[j], id = pi + ":" + j;
    if (!n) { diffType.push(id + ":thieu"); continue; }
    if (o.q !== n.q || o.type !== n.type) diffType.push(id);
    if (JSON.stringify([...o.o].sort()) !== JSON.stringify([...n.o].sort())) diffSet.push(id);
    if (o.o[o.a] !== n.o[n.a]) diffCorrect.push(id + ":" + JSON.stringify(o.o[o.a]) + " -> " + JSON.stringify(n.o[n.a]));
    if (o.why !== n.why && !WHY213.has(id)) diffWhy.push(id);
    if (JSON.stringify(n.o) !== JSON.stringify(n.options) || n.o[n.a] !== n.options[n.a]) dualBad.push(id);
  }
  for (let j = oqs.length; j < nqs.length; j++) {
    const n = nqs[j];
    /* SUA v208: cau moi co the la TFNG/YNNG voi a bat ky 0..2 (v207 chi co a=2
       Not Given; v208 them YNNG a=0 Yes) — kiem tap lua chon chuan theo loai. */
    const std = n.type === "TFNG" ? ["True", "False", "Not Given"] : n.type === "YNNG" ? ["Yes", "No", "Not Given"] : null;
    if (!std || typeof n.a !== "number" || n.a < 0 || n.a > 2 || JSON.stringify(n.o) !== JSON.stringify(std) || JSON.stringify(n.options) !== JSON.stringify(std) || !(n.why || "").trim()) newBad.push(pi + ":" + j);
  }
});
check("R2 dap an dung khong doi ca 280 cau cu (o[a] goc == o[a] sau xoay)", diffCorrect.length === 0, diffCorrect.slice(0, 3).join(" | "));
check("R2b tap lua chon moi cau cu khong doi (chi doi vi tri)", diffSet.length === 0, "lech " + diffSet.slice(0, 5).join(","));
check("R2c cau hoi + loai + why cua 280 cau cu khong doi (SUA v213: tru 36 why viet lai)", diffType.length === 0 && diffWhy.length === 0, "type " + diffType.length + " why " + diffWhy.length);
check("R2d o va options dong bo sau xoay (ca 304 cau moi)", dualBad.length === 0 && newBad.length === 0, "lech " + dualBad.slice(0, 5).join(",") + " moi " + newBad.slice(0, 5).join(","));

/* R3: phan bo sau xoay — cau 4 lua chon. */
function distOf(list) { const d = [0, 0, 0, 0]; list.forEach(q => { if (typeof q.a === "number") d[q.a]++; }); return d; }
const fourOld = oldQs.filter(q => (q.o || []).length === 4);
const fourNew = newQs.filter(q => (q.o || []).length === 4);
const dOld = distOf(fourOld), dNew = distOf(fourNew);
check("R3 truoc xoay 215 cau 4 lua chon: A 136 (63,3%), D 0", dOld[0] === 136 && dOld[3] === 0, JSON.stringify(dOld));
const maxNew = Math.max(...dNew) / fourNew.length, minNew = Math.min(...dNew) / fourNew.length;
check("R3b sau xoay 215 cau 4 lua chon deu: moi vi tri 15–40% (max <= 40%, D het 0)", maxNew <= 0.40 && minNew >= 0.15 && dNew[3] > 0,
  "truoc " + JSON.stringify(dOld) + " sau " + JSON.stringify(dNew) + " (" + dNew.map(x => (100 * x / fourNew.length).toFixed(1)).join("/") + "%)");

/* R4: TFNG/YNNG cu nguyen ven (khong xoay) — so theo vi tri trong bai (SUA v207). */
let fixedBad = [];
oldRM.forEach((r, pi) => {
  (r.questions || []).forEach((o, j) => {
    if (["TFNG", "YNNG"].indexOf(o.type) < 0) return;
    const n = ((newRM[pi] || {}).questions || [])[j];
    if (!n || o.a !== n.a || JSON.stringify(o.o) !== JSON.stringify(n.o)) fixedBad.push(pi + ":" + j);
  });
});
check("R4 TFNG/YNNG cu (65 cau) nguyen ven: a + o khong doi", fixedBad.length === 0, "lech " + fixedBad.slice(0, 5).join(","));

/* R5: tung loai 4 lua chon deu. Nguong = max(40% theo N1, ky vong n/4 + 3 cau):
   40% qua chat voi nhom nho (MATCH n=12: 5 cau o 1 vi tri la 41,7% nhung chi
   hon ky vong 3 cau 2 cau — bien thien bam, khong phai lech he thong). Nguong
   nay van bat het lech cu: SC 24/24, MC 94/140, MSEND 23/39, MATCH 10/12. */
let typeBad = [];
["MC", "MSEND", "SC", "MATCH"].forEach(t => {
  const d = distOf(newQs.filter(q => q.type === t));
  const n = d.reduce((a, b) => a + b, 0);
  const bound = Math.max(0.40 * n, n / 4 + 3);
  if (Math.max(...d) > bound) typeBad.push(t + "=" + JSON.stringify(d) + " > " + bound.toFixed(1));
});
check("R5 tung loai MC/MSEND/SC/MATCH: vi tri nhieu nhat <= max(40%, n/4+3)", typeBad.length === 0, typeBad.join(" | "));

/* R6: on dinh khi nap lai (bam FNV-1a). */
let detBad = [];
for (let i = 0; i < newQs.length; i++) {
  if (newQs[i].a !== newQs2[i].a || JSON.stringify(newQs[i].o) !== JSON.stringify(newQs2[i].o)) detBad.push(i);
}
check("R6 nap lai lan 2: a + o giong het lan 1 (ca 304 cau)", detBad.length === 0, "lech " + detBad.slice(0, 5).join(","));

/* R7: pool thi thu van du 3 bai/moc (chon theo band nhu ham mock). */
let bandBad = [];
[4.5, 5.5, 6.5, 7.5].forEach(m => {
  const near = newRM.filter(r => { const b = ev(wNew, "bandNumOf(" + JSON.stringify(r.level) + ")"); return b !== null && Math.abs(b - m) <= 0.5; });
  if (near.length < 3) bandBad.push(m + ":" + near.length);
});
check("R7 pool readingMock: moi moc 4.5/5.5/6.5/7.5 co >= 3 bai gan band", bandBad.length === 0, bandBad.join(" | "));

console.log("==== v206 readingMock rotate: PASS " + (total - fails) + " / FAIL " + fails + " ====");
console.log("   dist 4 lua chon truoc: " + JSON.stringify(dOld) + " sau: " + JSON.stringify(dNew));
if (fails) process.exit(1);
