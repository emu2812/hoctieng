/* test_v230_zh_merge.js — v230: gop 28 lan bo tu vung ZH chu de trung lap (473 -> 441 bo).
   Bo ZH la bo CHU DE xoan oc (khong phai bo thuan cap): trung lien cap co ly do su pham,
   dedup co hoc bi loai (phuong an D). v230 chi gop khi doc the that thay CUNG chu de THAT
   + CUNG cap; bo gop dat 20-29 the (khong bo nao >29); tong the khong doi 8.536.
   Nguon: scratch-v230/merges_v230.json (28 lan gop + ly do) + migration_v230.json
   (32 bo bi gop, offset tung bo) + thin_by_design.json (10 bo mong du-theo-chu-de).
   Kiem: (A) cache v230 + chuoi cam Wav2Vec2 = 0; (B) 441 bo / 8.536 the, bo theo chang
   31/37/54/79/108/132, the theo chang khong doi; (C) 28 bo gop dung ten + dung so the;
   (D) max 29 the/bo, 0 trung han trong bo; (E) zhStageSeq 127/167/184/205/229/249 (SUA 23/11 v244)
   (tong 1.156); (F) migrateZhMerge230: zhPos cong don tuan tu, zhHard/mems/zhSkipped
   remap dung, quiz key dich dung, co chay 1 lan; (G) han goc giu nguyen vi tri moi
   (doi chieu file pre-v230); (H) mergeGuestIntoAccount: khach da remap + tai khoan
   cu (va nguoc lai) khong bi dich nham lan 2; (I) khong con text "473 bo".
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v230_zh_merge.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const contentNewSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const merges = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v230", "merges_v230.json"), "utf8")).merges;
const mig = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v230", "migration_v230.json"), "utf8"));

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

function makeWindow(cnPath) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const cnSrc = fs.readFileSync(cnPath, "utf8");
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return w;
}

/* (A) Cache + chuoi cam. */
check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
check("A2 sw.js chi co 1 ten cache v359 (khong con v304); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("A3 khong co chuoi cam Wav2Vec2", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0 && (contentNewSrc.match(/Wav2Vec2/g) || []).length === 0);

const w = makeWindow(path.join(DIR, "content-new.js"));
const zv = w.eval("__C.zhVocab");
check("B0 ham migrateZhMerge230 ton tai", typeof w.migrateZhMerge230 === "function");
check("B1 zhVocab = 561 bo (473 - 32)", zv.length === 561, "got " + zv.length); /* SUA 29/12 v327: HSK7 */
const totalCards = zv.reduce((a, s) => a + (s.cards || []).length, 0);
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B2 tong the = 14.346; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (8.802 cũ + 842 mới v243); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", totalCards === 14400, "got " + totalCards); /* SUA 23/11 v243: +842 the doi chieu nghia GF (843 chen - 1 the 有些 trung bo 269 da xoa) */ /* SUA v231: lap 266 the moi vao 50 bo mong (HSK1 +23, HSK2 +27, HSK3 +24, HSK4 +53, HSK5 +139) */ /* SUA 29/12 v327: HSK7 */
const stageSets = [1, 2, 3, 4, 5, 6].map(st => w.zhStageSets(st).length);
check("B3 bo theo chang 31/37/54/79/108/132", JSON.stringify(stageSets) === JSON.stringify([31, 37, 54, 79, 108, 132]), "got " + JSON.stringify(stageSets));
const stageCards = [1, 2, 3, 4, 5, 6].map(st => w.zhStageSets(st).reduce((a, d) => a + d.set.cards.length, 0));
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: the theo chang 1768->1769, 2263->2266, 2683->2684 (+5 the moi vao bo chặng 4/5/6); SUA 31/12 v332: B4 the theo chang 682/936/1320/1775/2273/2718 do +45 the A12; B4 the theo chang 682/936/1320/1775/2273/2718; SUA 19/12 v308: HSK2 935->936 (+1 the 凳子, A1e) (v243 +842 the); SUA 04/12 v280: HSK1 679->681, HSK3 1316->1318, HSK4 1770->1768; SUA 06/12 v285: HSK2 933->934 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", JSON.stringify(stageCards) === JSON.stringify([682, 936, 1320, 1775, 2273, 2718]), "got " + JSON.stringify(stageCards)); /* SUA 23/11 v243: +842 the doi chieu nghia GF (L1 +66, L2 +202, L3 +219, L4 +172, L5 +118, L6 +65) */ /* SUA v231: lap the moi theo chang HSK1 +23, HSK2 +27, HSK3 +24, HSK4 +53, HSK5 +139, HSK6 +0 */

/* (C) 28 bo gop dung ten + dung so the. */
/* SUA 23/11 v243: 9 bo nhan gop nhan them the doi chieu nghia GF — M1 (idx 39) +2, M12 (idx 123) +1, M15 (idx 95) +3, M16 (idx 84) +2, M17 (idx 74) +5, M19 (idx 23) +4, M23 (idx 69) +1, M26 (idx 97) +3, M28 (idx 92) +4. */
const V243_MERGED_ADD = { 39: 2, 123: 1, 95: 3, 84: 2, 74: 5, 23: 4, 69: 1, 97: 3, 92: 4 };
/* SUA 04/12 v280: chuyen 迟到 HSK4->HSK3 — bo gop 61 nhan them 1 the, bo gop 122 mat 1 the (bo 33 khong phai bo gop). */
const V280_MERGED_ADD = { 61: 1, 122: -1 };
const V332_MERGED_ADD = { 45: 1, 124: 5 }; /* SUA 31/12 v332: bo gop 45 (HSK4 Doi song va suc khoe nang cao) +1 the A12, bo gop 124 (HSK5 Nong nghiep va thuc pham) +5 the A12 */
let cOk = true, cBad = [];
mig.merges.forEach(m => {
  const s = zv[m.receiverNewIdx];
  const want = m.receiverNewN + (V243_MERGED_ADD[m.receiverNewIdx] || 0) + (V280_MERGED_ADD[m.receiverNewIdx] || 0) + (V332_MERGED_ADD[m.receiverNewIdx] || 0);
  if (!s || s.topic !== m.newTopic || s.cards.length !== want) { cOk = false; cBad.push(m.id + ": idx " + m.receiverNewIdx + " got " + (s ? s.topic + "/" + s.cards.length : "null") + " want " + m.newTopic + "/" + want); }
});
check("C1 28 bo gop dung ten + dung so the; SUA 04/12 v280: 61 +1, 122 -1 do chuyen 迟到", cOk, cBad.slice(0, 3).join(" | "));
check("C2 merges_v230.json co dung 28 lan gop", merges.length === 28, "got " + merges.length);

/* (D) Tran 29 the, khong trung han trong bo. */
let maxN = 0, dupSets = [], emptySets = [];
zv.forEach((s, i) => {
  const n = (s.cards || []).length;
  if (n > maxN) maxN = n;
  if (n === 0) emptySets.push(i);
  const seen = {};
  (s.cards || []).forEach(c => { if (seen[c.han]) dupSets.push(i + ":" + c.han); seen[c.han] = true; });
});
check("D1 max the/bo = 43 (khong bo nao vuot tran)", maxN === 43, "got " + maxN); /* SUA 23/11 v243: bo 326 "HSK3 — Danh tu truu tuong" nhan +23 the GF (20 -> 43); cac bo chu de van giu nguyen, khong tach bo */
/* SUA 29/12 v327: 10 cap da am HSK7 cho phep trung han trong cung bo (DUOYIN_DUP.HSK7, da pin o test_v216_dedup_hsk15.js — ca 10 cap deu trung trong cung bo, do that bang probe jsdom tren nhap). */
const V327_DUP_OK = new Set(["456:大意", "457:担", "466:缝", "478:晃", "498:麻", "498:码", "499:闷", "503:拧", "509:呛", "553:制服"]);
const dupBad = dupSets.filter(d => !V327_DUP_OK.has(d));
check("D2 0 bo trung han noi bo (SUA 29/12 v327: tru 10 cap da am HSK7 cho phep 456:大意, 457:担, 466:缝, 478:晃, 498:麻, 498:码, 499:闷, 503:拧, 509:呛, 553:制服)", dupBad.length === 0 && dupSets.filter(d => V327_DUP_OK.has(d)).length === 10, dupBad.slice(0, 3).join(", "));
check("D3 0 bo rong", emptySets.length === 0, JSON.stringify(emptySets));

/* (E) zhStageSeq. */
const seqLens = [1, 2, 3, 4, 5, 6, 7].map(st => w.zhStageSeq(st).length); /* SUA 29/12 v327: +chang 7 */
check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); E1 zhStageSeq 152/180/209/230/262/288/420 (tong 1.741) (SUA 29/12 v327: +chang 7 219 buoc); SUA 21/12 v311: chang 1 138->148 (+10 bai Doc/Nghe L-08), tong 1287->1297; SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad), tong 1285->1287 (SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +1 doan Nghe moi moi chang) (SUA 05/12 v283: tong 1.217->1.283 do V13 + van hoa S4; SUA 01/12 v270 V13: tong 1.212->1.217 do +5 bai Doc — chang 1 +2, chang 2 +1, chang 5 +2) (SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin; SUA v268 V13+L11: +3/+0/+2/+2/+5/+4 buoc Doc/Noi/Nhap vai moi; SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang + bai Doc/Nghe/Viet moi; SUA 23/11 v244: chang 2 164->167, chang 3 182->184 do +5 muc ngu phap moi v244-l2-52/53/54, v244-l3-47/48)", JSON.stringify(seqLens) === JSON.stringify([152, 180, 209, 230, 262, 288, 420]), "got " + JSON.stringify(seqLens));

/* (F) Migration tren state gia (chi so cu). */
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function sameObj(a, b) { const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]); }
const migFn = w.migrateZhMerge230;
// F1: zhPos cong don tuan tu — bo nhan xong (17) + donor do 3/8 -> 20; dung o phan do.
let st1 = { zhPos: { "zhvocab:43": 17, "zhvocab:74": 3, "zhvocab:100": 5, "zhvocab:472": 2 } };
migFn(st1);
check("F1 zhPos: nhan xong + donor do -> 20; bo thuong dich 100->88; bo cuoi 472->440",
  sameObj(st1.zhPos, { "zhvocab:39": 20, "zhvocab:88": 5, "zhvocab:440": 2 }),
  JSON.stringify(st1.zhPos));
// F2: bo nhan do 10/17 -> dung o 10, bo qua donor (du donor co do 8).
let st2 = { zhPos: { "zhvocab:43": 10, "zhvocab:74": 8 } };
migFn(st2);
check("F2 zhPos: nhan do -> dung o 10 (khong cong donor)", st2.zhPos["zhvocab:39"] === 10, JSON.stringify(st2.zhPos));
// F3: nhan xong + donor xong -> 25 (17+8).
let st3 = { zhPos: { "zhvocab:43": 17, "zhvocab:74": 8 } };
migFn(st3);
check("F3 zhPos: nhan xong + donor xong -> 25", st3.zhPos["zhvocab:39"] === 25, JSON.stringify(st3.zhPos));
// F4: chi co donor (khong co nhan) -> ve 0 (the nhan dung truoc; the donor giu qua zhHard).
let st4 = { zhPos: { "zhvocab:74": 3 } };
migFn(st4);
check("F4 zhPos: chi co donor -> ve 0 (the nhan dung truoc)", st4.zhPos["zhvocab:39"] === 0, JSON.stringify(st4.zhPos));
// F5: gop 3 chieu M17 — nhan 83 do 7/7, donor 162 do 6/6, donor 95 do 4/10 -> 7+6+4=17.
let st5 = { zhPos: { "zhvocab:83": 7, "zhvocab:162": 6, "zhvocab:95": 4 } };
migFn(st5);
check("F5 zhPos gop 3 chieu M17: 7+6+4=17", st5.zhPos["zhvocab:74"] === 17, JSON.stringify(st5.zhPos));
// F6: zhHard the + quiz key + truong setKey/idx.
let st6 = {
  zhHard: {
    "zhvocab:74:3": { setKey: "zhvocab:74", idx: 3, han: "X", q: "q1" },
    "zhvocab:100:2": { setKey: "zhvocab:100", idx: 2, han: "Y", q: "q2" },
    "quiz:zhVocabMulti:zhvocab:74:39": { lesson: "zhVocabMulti:zhvocab:74", q: "q3" },
    "quiz:zhFace:zhvocab:74:5": { lesson: "zhFace:zhvocab:74", q: "q4" }
  }
};
migFn(st6);
check("F6 zhHard: the donor 74:3 -> 39:20, setKey/idx cap nhat",
  st6.zhHard["zhvocab:39:20"] && st6.zhHard["zhvocab:39:20"].setKey === "zhvocab:39" && st6.zhHard["zhvocab:39:20"].idx === 20,
  JSON.stringify(Object.keys(st6.zhHard)));
check("F7 zhHard: the thuong 100:2 -> 88:2",
  st6.zhHard["zhvocab:88:2"] && st6.zhHard["zhvocab:88:2"].setKey === "zhvocab:88" && st6.zhHard["zhvocab:88:2"].idx === 2,
  JSON.stringify(Object.keys(st6.zhHard)));
check("F8 zhHard quiz VocabMulti: qi dich them offset*10 (39 -> 209), lesson remap",
  st6.zhHard["quiz:zhVocabMulti:zhvocab:39:209"] && st6.zhHard["quiz:zhVocabMulti:zhvocab:39:209"].lesson === "zhVocabMulti:zhvocab:39",
  JSON.stringify(Object.keys(st6.zhHard)));
check("F9 zhHard quiz Face: chi doi chi so bo, giu nguyen qi (5)",
  !!st6.zhHard["quiz:zhFace:zhvocab:39:5"],
  JSON.stringify(Object.keys(st6.zhHard)));
// F10: mems + zhSkipped.
let st10 = { mems: { "s74:3": "a", "s100:2": "b" }, zhSkipped: ["zhvocab:74:3", "zhvocab:100:2"] };
migFn(st10);
check("F10 mems + zhSkipped remap dung", st10.mems["s39:20"] === "a" && st10.mems["s88:2"] === "b" && st10.zhSkipped[0] === "zhvocab:39:20" && st10.zhSkipped[1] === "zhvocab:88:2",
  JSON.stringify(st10));
// F11: co chay 1 lan — chay lai khong doi gi.
const before11 = JSON.stringify(st10);
migFn(st10);
check("F11 chay lai lan 2 la no-op (co zhMerge230Done)", JSON.stringify(st10) === before11);
check("F12 co zhMerge230Done duoc dat", st10.zhMerge230Done === true);

/* (G) Han goc giu nguyen vi tri moi — doi chieu file pre-v230. */
const oldZv = require(path.join(DIR, "scratch-v214", "loader.js")).loadAll(path.join(DIR, "scratch-v230", "content-new.js.pre-v230"));
check("G0 file pre-v230 co 473 bo", oldZv.length === 473, "got " + oldZv.length);
function hanAt(z, i, p) { return z[i] && z[i].cards[p] ? z[i].cards[p].han : null; }
check("G1 han donor 74:3 -> bo moi 39:20", hanAt(oldZv, 74, 3) === hanAt(zv, 39, 20) && hanAt(zv, 39, 20) != null, "old=" + hanAt(oldZv, 74, 3) + " new=" + hanAt(zv, 39, 20));
check("G2 han donor 32:2 -> bo moi 23:22", hanAt(oldZv, 32, 2) === hanAt(zv, 23, 22) && hanAt(zv, 23, 22) != null, "old=" + hanAt(oldZv, 32, 2) + " new=" + hanAt(zv, 23, 22));
check("G3 han donor 162:0 -> bo moi 74:7 (gop 3 chieu)", hanAt(oldZv, 162, 0) === hanAt(zv, 74, 7) && hanAt(zv, 74, 7) != null, "old=" + hanAt(oldZv, 162, 0) + " new=" + hanAt(zv, 74, 7));
check("G4 han donor 95:9 -> bo moi 74:22 (donor thu 3)", hanAt(oldZv, 95, 9) === hanAt(zv, 74, 22) && hanAt(zv, 74, 22) != null, "old=" + hanAt(oldZv, 95, 9) + " new=" + hanAt(zv, 74, 22));
check("G5 han bo nhan 43:0 giu nguyen tai 39:0", hanAt(oldZv, 43, 0) === hanAt(zv, 39, 0) && hanAt(zv, 39, 0) != null, "old=" + hanAt(oldZv, 43, 0) + " new=" + hanAt(zv, 39, 0));

/* (H) mergeGuestIntoAccount — khach da remap + tai khoan cu (va nguoc lai). */
const mergeFn = w.mergeGuestIntoAccount;
check("H0 ham mergeGuestIntoAccount ton tai", typeof mergeFn === "function");
if (typeof mergeFn === "function") {
  // H1: khach moi (39:25, co) + tai khoan cu (43:10) -> merged 39:10, khong co 37.
  const g1 = { xp: 0, zhPos: { "zhvocab:39": 25 }, mems: { "s39:20": "g" }, zhMerge230Done: true };
  const a1 = { zhPos: { "zhvocab:43": 10 }, mems: { "s74:3": "a" } };
  const m1 = mergeFn(clone(g1), clone(a1)).state;
  check("SUA 31/12 v332 B6: zhPos gop theo tung khoa, vi tri lay lon hon (khach 39:25 moi thang tai khoan 39:10 cu — luat tai khoan thang cu chinh la loi S1-5); H1 khach moi + tai khoan cu: zhPos chi con 39:25 (khong dich thanh 37, khong key 0 gia)",
    sameObj(m1.zhPos, { "zhvocab:39": 25 }), JSON.stringify(m1.zhPos));
  check("H2 khach moi + tai khoan cu: mems tai khoan thang, key da remap (s39:20)",
    m1.mems["s39:20"] === "a" && !("s37:3" in m1.mems), JSON.stringify(m1.mems));
  check("H3 merged co co zhMerge230Done", m1.zhMerge230Done === true);
  // H4: nguoc lai — khach cu (43:17 + 74:3) + tai khoan moi (39:20, co) -> merged 39:20.
  const g4 = { xp: 0, zhPos: { "zhvocab:43": 17, "zhvocab:74": 3 }, mems: { "s74:3": "g" } };
  const a4 = { zhPos: { "zhvocab:39": 20 }, mems: { "s39:20": "a" }, zhMerge230Done: true };
  const m4 = mergeFn(clone(g4), clone(a4)).state;
  check("H4 khach cu + tai khoan moi: zhPos chi con 39:20 (khong key thua, khong key 0 gia)",
    sameObj(m4.zhPos, { "zhvocab:39": 20 }), JSON.stringify(m4.zhPos));
  check("H5 khach cu + tai khoan moi: mems 39:20", m4.mems["s39:20"] === "a", JSON.stringify(m4.mems));
}

/* (I) Khong con text dem cu. */
check("I1 khong con text \"473 bộ\"", (htmlSrc.match(/473 bộ/g) || []).length === 0 && (contentNewSrc.match(/473 bộ/g) || []).length === 0);

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
