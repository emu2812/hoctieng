// v279: probe thi thu IELTS General Training — chi do, khong sua noi dung.
// 4 bo Doc GT 40 cau/bo, tong tu 2150-2375/bo; readingGT dung cac moc;
// buildMockRun("GT-5.5") tra gt + Doc GT_60 + T1 thu GT mau >=150 tu + Nghe/Noi/T2 nhu Academic;
// mock Academic khong doi; hub co 8 nut data-mocktest (4 Academic + 4 GT);
// cache sw.js = ielts-cache-v333.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v279_gt.js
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
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT; /* CONTENT la const: giu lai qua __C */");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const doc = w.document;
const words = (s) => (s || "").split(/\s+/).filter(Boolean).length;

// ---------- 1. Bo Doc GT: 3 bai, 40 cau, tong tu 2150-2375 ----------
["GT_50", "GT_60", "GT_65", "GT_75"].forEach(function (suf) {
  const arr = get("IELTS_MOCKREAD_" + suf);
  check("GT " + suf + ": 3 bai", Array.isArray(arr) && arr.length === 3, "got " + (arr || []).length);
  const counts = (arr || []).map(p => p.questions.length);
  check("GT " + suf + ": 13+13+14=40 cau", JSON.stringify(counts) === "[13,13,14]", "got " + JSON.stringify(counts));
  const tot = (arr || []).reduce((a, p) => a + words(p.text), 0);
  check("GT " + suf + ": tong tu 2150-2375", tot >= 2150 && tot <= 2375, "got " + tot);
});
check("Academic MOCKREAD khong doi: 50/60/65/70/75 moi bo 3 bai",
  ["IELTS_MOCKREAD_50", "IELTS_MOCKREAD_60", "IELTS_MOCKREAD_65", "IELTS_MOCKREAD_70", "IELTS_MOCKREAD_75"].every(n => (get(n) || []).length === 3));

// ---------- 2. RB_BAND_TABLE.readingGT dung tung so (§2 coordinator) ----------
check("readingGT: dung bang §2 (SUA 07/12 v286: moc cuoi [0,2.0]->[0,1.0] theo T1 §3.4 — san GT 1.0 nhu reading/listening v284-11; KHONG revert noi dung; SUA 10/12 v291 B1: chen [2,1.5] — quyet v291 thay D1: raw 2-3 -> 1,5)",
  JSON.stringify(get("RB_BAND_TABLE.readingGT")) === JSON.stringify([[40, 9.0], [39, 8.5], [37, 8.0], [36, 7.5], [34, 7.0], [32, 6.5], [30, 6.0], [27, 5.5], [23, 5.0], [19, 4.5], [15, 4.0], [12, 3.5], [9, 3.0], [6, 2.5], [4, 2.0], [2, 1.5], [0, 1.0]]),
  JSON.stringify(get("RB_BAND_TABLE.readingGT")));
check("reading/listening khong doi (SUA 05/12 v284: v284-11 band floor raw 0-1 -> 1.0: [4,2.5],[0,2.0] -> [4,2.5],[2,2.0],[0,1.0]; SUA v306 (a): Nghe 4,0 10->11 + hang [1,1.5] moi cho ca 2 bang)",
  JSON.stringify(get("RB_BAND_TABLE.reading")) === JSON.stringify([[39, 9.0], [37, 8.5], [35, 8.0], [33, 7.5], [30, 7.0], [27, 6.5], [23, 6.0], [19, 5.5], [15, 5.0], [13, 4.5], [10, 4.0], [8, 3.5], [6, 3.0], [4, 2.5], [2, 2.0], [1, 1.5], [0, 1.0]])
  && JSON.stringify(get("RB_BAND_TABLE.listening")) === JSON.stringify([[39, 9.0], [37, 8.5], [35, 8.0], [32, 7.5], [30, 7.0], [26, 6.5], [23, 6.0], [18, 5.5], [16, 5.0], [13, 4.5], [11, 4.0], [8, 3.5], [6, 3.0], [4, 2.5], [2, 2.0], [1, 1.5], [0, 1.0]]));

// ---------- 3. rawToBand voi readingGT ----------
[40, 9.0, 39, 8.5, 37, 8.0, 36, 7.5, 34, 7.0, 32, 6.5, 30, 6.0, 27, 5.5, 23, 5.0, 19, 4.5, 15, 4.0, 12, 3.5, 9, 3.0].reduce(function (acc, v, i, a) { if (i % 2 === 0) acc.push([v, a[i + 1]]); return acc; }, []).forEach(function (kv) {
  check("rawToBand GT " + kv[0] + " -> " + kv[1], get("rawToBand(" + kv[0] + ",40,'readingGT')") === kv[1], "got " + get("rawToBand(" + kv[0] + ",40,'readingGT')"));
});

// ---------- 4. 4 thu GT o cuoi CONTENT.writing; 3 thu G cu giu nguyen ----------
check("4 thu GT moi trong CONTENT.writing (band 4,5/5,5/6,5/7,5+, mau >=150) (SUA 19/12 v308: khong con o cuoi mang nua — 10 bai Viet C2 duoc chen sau 4 thu GT; tim theo loc Task 1/track G/mau>=150 thay vi slice(-4))",
  (function () {
    const all = get("__C.writing") || [];
    const new4 = all.filter(x => x.type === "Task 1" && x.track === "G" && words(x.model) >= 150);
    return new4 && new4.length === 4 && JSON.stringify(new4.map(x => x.band)) === JSON.stringify(["Band 4,5", "Band 5,5", "Band 6,5", "Band 7,5+"])
      && new4.every(x => x.type === "Task 1" && x.track === "G" && words(x.model) >= 150);
  })(), JSON.stringify(((get("__C.writing") || []).filter(x => x.type === "Task 1" && x.track === "G").map(x => [x.band, words(x.model)]))));
check("3 thu G cu con nguyen (Task 1, mau <150, khong doi type)",
  (function () {
    const old = get("__C.writing.filter(function(w){return w.type==='Task 1' && w.track==='G';})");
    return old && old.length === 7 && old.slice(0, 3).every(x => words(x.model) < 150);
  })(), "got " + (get("__C.writing.filter(function(w){return w.type==='Task 1' && w.track==='G';})") || []).length + " thu G Task 1");

// ---------- 5. buildMockRun GT-5.5 ----------
const gt = get("buildMockRun('GT-5.5')");
check("GT-5.5: gt true", gt && gt.gt === true, "got " + (gt && gt.gt));
check("GT-5.5: mNum 5.5", gt && gt.mNum === 5.5, "got " + (gt && gt.mNum));
check("GT-5.5: Doc la bo GT_60 (40 cau)", gt && gt.read.n === 40 && JSON.stringify(gt.read.passages.map(p => p.title)) === JSON.stringify(get("IELTS_MOCKREAD_GT_60").map(p => p.title)),
  gt ? gt.read.n + " cau: " + gt.read.passages.map(p => p.title).join(" | ") : "khong co mockRun");
check("GT-5.5: T1 la thu GT mau >=150 tu", gt && gt.write.t1 && gt.write.t1.track === "G" && words(gt.write.t1.model) >= 150,
  gt ? (gt.write.t1.title + " | " + words(gt.write.t1.model) + " tu") : "khong co mockRun");
check("GT-5.5: Nghe 40 cau nhu Academic", gt && gt.listen.n === 40, "got " + (gt && gt.listen.n));
check("GT-5.5: T2 + Noi 3 Part co du", gt && !!gt.write.t2 && Array.isArray(gt.speak.scripts) && gt.speak.scripts.length === 3);

// ---------- 6. buildMockRun Academic 5.5 khong doi ----------
const ac = get("buildMockRun('5.5')");
check("5.5 Academic: gt falsy", ac && !ac.gt, "got " + (ac && ac.gt));
check("5.5 Academic: Doc la bo Academic 60 (40 cau)", ac && ac.read.n === 40 && JSON.stringify(ac.read.passages.map(p => p.title)) === JSON.stringify(get("IELTS_MOCKREAD_60").map(p => p.title)));
check("5.5 Academic: T1 la Academic (track !== G)", ac && ac.write.t1 && ac.write.t1.track !== "G", ac ? ac.write.t1.title + " | track " + ac.write.t1.track : "khong co mockRun");
check("GT-4.5/6.5/7.5: gt true + Doc 40 cau + mNum dung",
  ["GT-4.5", "GT-6.5", "GT-7.5"].every(function (m) { const r = get("buildMockRun('" + m + "')"); return r && r.gt === true && r.read.n === 40; })
  && get("buildMockRun('GT-4.5')").mNum === 4.5 && get("buildMockRun('GT-6.5')").mNum === 6.5 && get("buildMockRun('GT-7.5')").mNum === 7.5);

// ---------- 7. Hub Luyen tap: 8 nut data-mocktest ----------
w.eval("state.track = 'en'; state.trackChosen = true; saveState();"); // nhu test_interface_v76: qua man chao moi vao duoc Luyen tap
w.eval("go('practice')");
/* SUA 13/12 v300 N4: 8 nut thi thu [data-mocktest] o cum G4 bi park luc mo tab — mo het cum truoc roi moi dem. */
(function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = doc.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
check("Hub: 8 nut data-mocktest (4 Academic + 4 GT)",
  doc.querySelectorAll("[data-mocktest]").length === 8, "got " + doc.querySelectorAll("[data-mocktest]").length);
check("Hub: du 4 nut Academic cu", ["4.5", "5.5", "6.5", "7.5"].every(m => !!doc.querySelector('[data-mocktest="' + m + '"]')));
check("Hub: du 4 nut GT moi", ["GT-4.5", "GT-5.5", "GT-6.5", "GT-7.5"].every(m => !!doc.querySelector('[data-mocktest="' + m + '"]')));
check("Hub: co tieu de 2 hang Academic + General Training",
  /Thi thử IELTS Academic/.test(doc.getElementById("app").innerHTML) && /Thi thử IELTS General Training/.test(doc.getElementById("app").innerHTML));

// ---------- 8. Man hub mock GT: tieu de + ghi chu ----------
doc.querySelector('[data-mocktest="GT-5.5"]').click();
check("Man hub GT-5.5: tieu de 'Thi thử — General Training 5,5'",
  /Thi thử — General Training 5,5/.test(doc.getElementById("app").innerHTML), (doc.getElementById("app").textContent || "").slice(0, 120));
check("Man hub GT-5.5: khong co chu 'Chặng' trong tieu de",
  !/Thi thử — Chặng/.test(doc.getElementById("app").innerHTML));
check("Man hub GT-5.5: co dong ghi chu Nghe/Noi giong Academic",
  /Nghe\/Nói giống Academic; Đọc\/Viết Task 1 theo format General Training \(ielts\.org\)/.test(doc.getElementById("app").innerHTML));
check("Man hub GT-5.5: Doc 3 bai = 40 cau",
  /Đọc:<\/b> 3 bài = 40 câu/.test(doc.getElementById("app").innerHTML));
check("Man hub GT-5.5: T1 hien thu GT Band 5,5",
  (function () { const h = doc.getElementById("app").innerHTML; return /Thư phàn nàn về thang máy hỏng/.test(h); })(), (doc.getElementById("app").textContent || "").slice(0, 400));

// Man hub mock Academic van "Chang".
w.eval("go('practice')");
/* SUA 14/12 v300 vong 2 N4: go('practice') lan 2 render lai tab, cum G1-G6 lai bi park — mo het cum truoc khi bam nut thi thu (nhu muc 7 o tren). */
(function () { ["G1", "G2", "G3", "G4", "G5", "G6"].forEach(function (g6) { var c = doc.querySelector('#app details.g1-cluster[data-g6="' + g6 + '"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } }); })();
doc.querySelector('[data-mocktest="5.5"]').click();
check("Man hub 5.5 Academic: tieu de 'Thi thử — Chặng 5,5'",
  /Thi thử — Chặng 5,5/.test(doc.getElementById("app").innerHTML));
check("Man hub 5.5 Academic: khong co dong ghi chu GT",
  !/Nghe\/Nói giống Academic; Đọc\/Viết Task 1 theo format General Training/.test(doc.getElementById("app").innerHTML));

// ---------- 9. Cache v279 ----------
check("sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/var CACHE_VERSION = "[^"]*"/) || ["?"])[0] === 'var CACHE_VERSION = "ielts-cache-v359"', "got: " + (swSrc.match(/var CACHE_VERSION = "[^"]*"/) || ["?"])[0]);
check("sw.js khong con chuoi ielts-cache-v304; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0, "con " + (swSrc.match(/ielts-cache-v359/g) || []).length + " lan");

console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
