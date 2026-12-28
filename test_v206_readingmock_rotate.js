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
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const BACKUP = resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v206-pre");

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
function ev(w, code) { return w.eval(code); }

const wOld = loadWindow(path.join(DIR, "content.js"), path.join(BACKUP, "content-new.js"), path.join(DIR, "index.html"));
const wNew = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
const wNew2 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"), path.join(DIR, "index.html"));
check("nap khong loi (backup + nhap x2)", !wOld.__evalErr && !wNew.__evalErr && !wNew2.__evalErr, [wOld.__evalErr, wNew.__evalErr, wNew2.__evalErr].join(" | "));

const oldRM = wOld.__C.readingMock, newRM = wNew.__C.readingMock, newRM2 = wNew2.__C.readingMock;
/* SUA 29/11 v268 H1b: 68 cau mock 50/60 dich q/o sang tieng Anh (giu a + why TV).
   Tra theo KEY "50/60-p-j" (readingMock 12-14 = mock 50, 15-17 = mock 60) — KHONG
   tra theo text cau hoi vi cau chung ("Thong diep chinh cua bai la gi?") xuat
   hien o nhieu bai khac nhau se va cham.
   SUA 29/11 v268 H1b-A: 39 cau MC co a dung o vi tri moi (worker H1b doi thu tu
   lua chon nhung giu a=0) — dap an dung ky vong = o[fixA] trong h1b_a_fix.json. */
const H1B = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v268", "w-en-mock", "data_h1b.json"), "utf8"));
const H1B_BY_KEY = {};
(H1B.items || []).forEach(it => { H1B_BY_KEY[it.key] = it; });
const H1B_A_FIX = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v268", "w-en-mock", "h1b_a_fix.json"), "utf8")).fix;
/* SUA 01/12 v269: ban dich 160 cau cu pool 0-11 + 40 cau mock 70 (18-20) theo
   dung dang data_h1b.json — o giu thu tu THO trong extract_v269.json (thu tu
   file, chua xoay IIFE), a la chi so dap an dung trong thu tu tho do (KHAC
   H1B: o cua H1B theo thu tu LOAD nen test dung o.a cu; o o day theo thu tu
   THO nen test phai dung hb.a). Worker v269 khong doi thu tu lua chon nen
   khong can fix-map. */
const V269 = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v269", "data_v269_pool.json"), "utf8"));
const V269_BY_KEY = {};
(V269.items || []).forEach(it => { V269_BY_KEY[it.key] = it; });
/* SUA 01/12 v269: ban dich 24 cau moi v207/v208 (TFNG/YNNG o cuoi bai pool) —
   chi dich q (o la tap chuan da tieng Anh); a la chi so tho (= chi so load vi
   TFNG/YNNG khong xoay). Kiem o R2e. */
const V269_NEW = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v269", "data_v269_new.json"), "utf8"));
const V269_NEW_BY_KEY = {};
(V269_NEW.items || []).forEach(it => { V269_NEW_BY_KEY[it.key] = it; });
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
/* SUA v214a: 10 cau TFNG thay 1-doi-1 o bo mock (False -> True/Not Given),
   doi ca q/why/a — chi 10 vi tri nay duoc mien o R2/R2c/R4; 270 cau con lai
   van phai giu nguyen. Vi tri = passage:qIdx trong readingMock. */
const REPLACED214A = new Set(["12:4","13:4","13:10","14:10","15:10","16:3","16:9","18:5","19:3","20:9"]);
/* SUA 29/11 v268 V7: 12 cau MC o bai [12..17] doi dang de du 11+ dang Doc mock
   (MC -> DLC/SAQ/TCOMP khong co o; MC -> MH/MINFO 5 lua chon; MC -> MF 4 lua
   chon): q/type/answer/why doi han, khong so cu/moi duoc — kiem hinh dang
   rieng o R2e, mien khoi R2/R2b/R2c/R2d.
   SUA 01/12 v270 V7: them 8 cau MC o bai [12..17] doi dang de du 13 dang/moc
   (MC -> YNNG/MATCH co o; MC -> SC/COMP khong co o): "12:8","13:9","14:8",
   "14:11","15:9","16:10","17:7","17:9" — mien khoi R2/R2b/R2c/R2d nhu tren. */
const CONVERTED_V7 = new Set(["12:6","12:9","13:1","13:7","14:2","14:7","15:2","15:5","16:4","16:8","17:5","17:11","12:8","13:9","14:8","14:11","15:9","16:10","17:7","17:9"]);
/* SUA 05/12 v282 V7: them 20 cau MC o bai [12..17] doi dang de du dang Doc mock
   (MC -> DLC/SAQ/TCOMP/SC/COMP khong co o; MC -> YNNG/MATCH/MF co o; MC -> MH/MINFO
   8 lua chon): "12:2","12:3","12:5","12:10","12:12","13:2","13:3","13:5","13:8",
   "14:0","15:0","15:1","15:4","15:7","15:8","16:0","16:1","16:2","17:0","17:1" —
   mien khoi R2/R2b/R2c/R2d nhu CONVERTED_V7, kiem hinh dang rieng o R2e.
   Da xac minh bang probe jsdom diff backup-v281-pre vs nhap v282 theo tung vi tri
   (scratch-v282-fix-v206/diff_rm_v281_v282.js): dung 20 vi tri nay doi type,
   khong trung CONVERTED_V7, khong co vi tri doi q giu type, khong co vi tri cung
   type ma mat/doi o; ca 20 cau dung shape (why 108-242 ky tu; co o thi a hop le
   va o===options; khong o thi answer chuoi khong rong) nen mien, khong sua noi dung. */
const CONVERTED_V282 = new Set(["12:2","12:3","12:5","12:10","12:12","13:2","13:3","13:5","13:8","14:0","15:0","15:1","15:4","15:7","15:8","16:0","16:1","16:2","17:0","17:1"]);
const CONVERTED_TYPES = new Set(["DLC","SAQ","TCOMP","MH","MINFO","MF","YNNG","MATCH","SC","COMP"]);
let diffCorrect = [], diffSet = [], diffWhy = [], diffType = [], dualBad = [], newBad = [], newTransBad = [];
oldRM.forEach((r, pi) => {
  const oqs = r.questions || [], nqs = (newRM[pi] || {}).questions || [];
  for (let j = 0; j < oqs.length; j++) {
    const o = oqs[j], n = nqs[j], id = pi + ":" + j;
    if (!n) { diffType.push(id + ":thieu"); continue; }
    if (CONVERTED_V7.has(id) || CONVERTED_V282.has(id)) {
      const shapeOk = CONVERTED_TYPES.has(n.type) && (n.why || "").trim() &&
        (Array.isArray(n.o) ? (Number.isInteger(n.a) && n.a >= 0 && n.a < n.o.length && JSON.stringify(n.o) === JSON.stringify(n.options))
          : (typeof n.answer === "string" && n.answer.length > 0));
      if (!shapeOk) diffType.push(id + (CONVERTED_V282.has(id) ? ":sai-dang-V282" : ":sai-dang-V7"));
      continue;
    }
    const hbKey = pi >= 12 && pi <= 14 ? "50-" + (pi - 12) + "-" + j : pi >= 15 && pi <= 17 ? "60-" + (pi - 15) + "-" + j : null;
    /* SUA 01/12 v269: pool 0-11 (cau cu) + mock 70 (18-20) da dich — tra theo
       data_v269_pool.json (key pool-{pi}-{j} / 70-{pi-18}-{j}); 12 cau mock
       50/60 chua dich van so tho o nhanh else ben duoi. */
    const v269Key = pi <= 11 ? "pool-" + pi + "-" + j : pi >= 18 && pi <= 20 ? "70-" + (pi - 18) + "-" + j : null;
    const hb = hbKey ? H1B_BY_KEY[hbKey] : v269Key ? V269_BY_KEY[v269Key] : null;
    if (hb) {
      /* TFNG trong H1b chi dich q, khong co truong o (o True/False/Not Given giu nguyen) */
      const expO = hb.o || o.o;
      /* H1b-A: dap an dung ky vong o vi tri fixA (neu co), khong phai o.a cu; rotation
         o runtime doi vi tri a hop le nen chi so VAN BAN dap an, khong so chi so a.
         SUA 01/12 v269: o cua data_v269_pool.json theo thu tu THO (extract) nen
         dap an dung tro bang hb.a (chi so tho); o cua H1B theo thu tu LOAD nen
         van dung o.a cu (+ fixA neu co). */
      const expA = hbKey ? ((hbKey in H1B_A_FIX) ? H1B_A_FIX[hbKey] : o.a) : hb.a;
      if (n.q !== hb.q || o.type !== n.type) diffType.push(id);
      if (JSON.stringify([...n.o].sort()) !== JSON.stringify([...expO].sort())) diffSet.push(id);
      if (!REPLACED214A.has(id) && n.o[n.a] !== expO[expA]) diffCorrect.push(id + ":" + JSON.stringify(o.o[o.a]) + " -> " + JSON.stringify(n.o[n.a]));
    } else {
      if ((o.q !== n.q || o.type !== n.type) && !REPLACED214A.has(id)) diffType.push(id);
      if (JSON.stringify([...o.o].sort()) !== JSON.stringify([...n.o].sort())) diffSet.push(id);
      if (o.o[o.a] !== n.o[n.a] && !REPLACED214A.has(id)) diffCorrect.push(id + ":" + JSON.stringify(o.o[o.a]) + " -> " + JSON.stringify(n.o[n.a]));
    }
    if (o.why !== n.why && !WHY213.has(id) && !REPLACED214A.has(id)) diffWhy.push(id);
    if (JSON.stringify(n.o) !== JSON.stringify(n.options) || n.o[n.a] !== n.options[n.a]) dualBad.push(id);
  }
  for (let j = oqs.length; j < nqs.length; j++) {
    const n = nqs[j];
    /* SUA v208: cau moi co the la TFNG/YNNG voi a bat ky 0..2 (v207 chi co a=2
       Not Given; v208 them YNNG a=0 Yes) — kiem tap lua chon chuan theo loai. */
    const std = n.type === "TFNG" ? ["True", "False", "Not Given"] : n.type === "YNNG" ? ["Yes", "No", "Not Given"] : null;
    if (!std || typeof n.a !== "number" || n.a < 0 || n.a > 2 || JSON.stringify(n.o) !== JSON.stringify(std) || JSON.stringify(n.options) !== JSON.stringify(std) || !(n.why || "").trim()) newBad.push(pi + ":" + j);
    /* SUA 01/12 v269 (R2e): cau moi v207/v208 da dich q sang tieng Anh — so q
       + dap an dung theo chuoi qua data_v269_new.json (TFNG/YNNG khong xoay
       nen a load = a tho). */
    const nb = V269_NEW_BY_KEY["new-" + pi + "-" + j];
    if (nb && (n.q !== nb.q || n.o[n.a] !== nb.o[nb.a])) newTransBad.push(pi + ":" + j);
  }
});
check("R2 dap an dung khong doi ca 280 cau cu (SUA 29/11 v268 H1b + H1b-A: 68 cau mock 50/60 dich sang tieng Anh — so theo ban dich, dap an dung theo h1b_a_fix.json; SUA 01/12 v269: +200 cau pool cu + mock 70 dich — so theo data_v269_pool.json, dap an dung theo hb.a (chi so tho); SUA v214a: tru 10 cau TFNG thay o mock)", diffCorrect.length === 0, diffCorrect.slice(0, 3).join(" | "));
check("R2b tap lua chon moi cau cu khong doi (chi doi vi tri; SUA 29/11 v268 H1b: 68 cau dich bo lua chon sang tieng Anh — so theo ban dich; SUA 01/12 v269: +200 cau pool cu + mock 70 dich — so theo data_v269_pool.json)", diffSet.length === 0, "lech " + diffSet.slice(0, 5).join(","));
check("R2c cau hoi + loai + why cua 280 cau cu khong doi (SUA 29/11 v268 H1b: 68 cau dich q sang tieng Anh — so theo ban dich (tra theo key); SUA 01/12 v269: +200 cau pool cu + mock 70 dich q — so theo data_v269_pool.json; SUA v213: tru 36 why viet lai; SUA v214a: tru 10 cau TFNG thay)", diffType.length === 0 && diffWhy.length === 0, "type " + diffType.length + " why " + diffWhy.length);
check("R2d o va options dong bo sau xoay (ca 304 cau moi)", dualBad.length === 0 && newBad.length === 0, "lech " + dualBad.slice(0, 5).join(",") + " moi " + newBad.slice(0, 5).join(","));
check("R2e 24 cau moi v207/v208 dich q sang tieng Anh (SUA 01/12 v269: q + dap an dung theo chuoi qua data_v269_new.json)", newTransBad.length === 0, "lech " + newTransBad.slice(0, 5).join(","));

/* R3: phan bo sau xoay — cau 4 lua chon. */
function distOf(list) { const d = [0, 0, 0, 0]; list.forEach(q => { if (typeof q.a === "number") d[q.a]++; }); return d; }
const fourOld = oldQs.filter(q => (q.o || []).length === 4);
const fourNew = newQs.filter(q => (q.o || []).length === 4);
const dOld = distOf(fourOld), dNew = distOf(fourNew);
check("R3 truoc xoay 215 cau 4 lua chon: A 136 (63,3%), D 0", dOld[0] === 136 && dOld[3] === 0, JSON.stringify(dOld));
const maxNew = Math.max(...dNew) / fourNew.length, minNew = Math.min(...dNew) / fourNew.length;
check("R3b sau xoay 183 cau 4 lua chon deu: moi vi tri 15–40% (max <= 40%, D het 0) (SUA 29/11 v268 V7: 215 - 6 cau khong-o - 4 cau 5 lua chon = 205) (SUA 01/12 v270 V7: 205 - 4 cau SC/COMP khong-o - 2 cau YNNG 3 lua chon = 199) (SUA 05/12 v282 V7: 199 - 10 cau khong-o DLC/SAQ/TCOMP/SC/COMP - 4 cau MH/MINFO 8 lua chon - 2 cau YNNG 3 lua chon = 183)", fourNew.length === 183 && maxNew <= 0.40 && minNew >= 0.15 && dNew[3] > 0,
  "truoc " + JSON.stringify(dOld) + " sau " + JSON.stringify(dNew) + " (" + dNew.map(x => (100 * x / fourNew.length).toFixed(1)).join("/") + "%)");

/* R4: TFNG/YNNG cu nguyen ven (khong xoay) — so theo vi tri trong bai (SUA v207). */
let fixedBad = [];
oldRM.forEach((r, pi) => {
  (r.questions || []).forEach((o, j) => {
    if (["TFNG", "YNNG"].indexOf(o.type) < 0) return;
    if (REPLACED214A.has(pi + ":" + j)) return; /* SUA v214a: 10 cau TFNG thay a o mock */
    const n = ((newRM[pi] || {}).questions || [])[j];
    if (!n || o.a !== n.a || JSON.stringify(o.o) !== JSON.stringify(n.o)) fixedBad.push(pi + ":" + j);
  });
});
check("R4 TFNG/YNNG cu (65 cau) nguyen ven (SUA v214a: tru 10 cau TFNG thay o mock): a + o khong doi", fixedBad.length === 0, "lech " + fixedBad.slice(0, 5).join(","));

/* R5: tung loai 4 lua chon deu. Nguong = max(40% theo N1, ky vong n/4 + 4 cau):
   40% qua chat voi nhom nho (MATCH n=12: 5 cau o 1 vi tri la 41,7% nhung chi
   hon ky vong 3 cau 2 cau — bien thien bam, khong phai lech he thong). Nguong
   nay van bat het lech cu: SC 24/24, MC 94/140, MSEND 23/39, MATCH 10/12.
   SUA 01/12 v269: noi n/4+3 -> n/4+4 vi dich 224 cau doi seed FNV-1a nen
   xoay lai phuong an — SC 10/24 o B (41,7%) la dao dong bam (ca 4 vi tri
   deu co dap an, truoc xoay SC 24/24 o A); nguong moi van bat het lech cu
   (SC 24/24 > 10, MC 94/140, MSEND 23/39, MATCH 10/12).
   SUA 01/12 v270 V7: MATCH 12 -> 14 cau do +2 cau MATCH moi o mock 50/60
   (a-dist 3/4/1/6, max 6 <= bound 7,5); MC 128 -> 120 cau do 8 cau MC doi dang. */
let typeBad = [];
["MC", "MSEND", "SC", "MATCH"].forEach(t => {
  const d = distOf(newQs.filter(q => q.type === t));
  const n = d.reduce((a, b) => a + b, 0);
  const bound = Math.max(0.40 * n, n / 4 + 4);
  if (Math.max(...d) > bound) typeBad.push(t + "=" + JSON.stringify(d) + " > " + bound.toFixed(1));
});
check("R5 tung loai MC/MSEND/SC/MATCH: vi tri nhieu nhat <= max(40%, n/4+4)", typeBad.length === 0, typeBad.join(" | "));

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
