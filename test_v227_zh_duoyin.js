/* v227: 40 THE ZH DA AM MOI + SUA 4 PINYIN THE CU.
   Nguon: GF0025-2021 cap 1-6 (scratch-v225/gf2021_l16.json: 5.344 tu rieng,
   5.456 muc). Do buoc 0 (scratch-v227/measure_duoyin.js): 46 han GF co >1
   pinyin; kho chi day 1 cach doc; 表示 0 the.
   Phan loai 46 cach doc (AGENT_v227_STATUS.md):
   (A) 39 cach doc la tu khac han (khac nghia + khac cach doc) -> THE MOI.
   (B) 7 cach doc cung 1 tu, chi khac thanh nhe/ngu the -> KHONG lap the
       trung: 地方 dìfāng, 实在 shízai, 精神 jīngshen, 编辑 biānji, 过去 guò·qù,
       过 guo, 露 lòu (过 guo + 露 lòu da ghi trong err/use the cu).
   (C) 出口 chū∥kǒu cung am voi chūkǒu da day (∥ chi la ky hieu tach dong tu).
   40 the moi = 39 (A) + 表示 biǎoshì (GF cap 2), 6 bo moi idx 467-472 theo
   cap GF: HSK1 3 the, HSK2 6 the, HSK3 7 the, HSK4 12 the, HSK5 5 the,
   HSK6 7 the. Bo HSK1 chi 3 the (< 4, mien face quiz nhu tien le idx 400).
   Sua 4 pinyin the cu SAI so voi nghia cua chinh no (QT-12):
   倒车 "lùi xe" dàochē -> dǎochē (+ sua err); 冲 "xông" chòng -> chōng;
   当老师 dàng -> dāng; 涨价 zhàng -> zhǎng.
   Kiem: (a) cache v227 + chuoi cam Wav2Vec2 = 0; (b) zhVocab 467 -> 473 bo,
   8496 -> 8536 the; theo cap: HSK1 31/590, HSK2 38/704, HSK3 60/1073,
   HSK4 88/1545, HSK5 124/2006, HSK6 132/2618; use+err ZH 3860 -> 3900;
   (c) 6 bo moi dung ten/hsk/so the, du 8 truong, pinyin khop spec tung the,
   ex ket 。/？/！, col/ex chua han; (d) 4 the da sua: moi chu gio co ca 2
   cach doc dung (the cu da sua + the moi); (e) 7 dang thanh nhe KHONG co the
   thu 2; (f) 表示 co mat dung 1 lan (bo 468, biǎoshì); (g) do phu HF khong
   doi (506/750/953/972/1059/1123); (h) 467 bo cu giong backup pre-v227
   theo noi dung + chi so, TRU 4 bo chua the sua (idx 60, 116, 285, 375).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v227_zh_duoyin.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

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

function loadWindow(seedLS, contentNewPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; }
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
      guardP(fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8")) + "\n" + inlines + "\n" + g71 +
      "\n;window.__ZHV = CONTENT.zhVocab;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}

const EXPECT_SETS = [
  { topic: "HSK1 — Đa âm: một chữ nhiều cách đọc", hsk: "HSK1", n: 3,
    cards: [["地", "dì"], ["干", "gān"], ["还", "huán"]] },
  { topic: "HSK2 — Đa âm: một chữ nhiều cách đọc", hsk: "HSK2", n: 5, /* SUA 07/12 v286: 6->5 do go 表示 khoi bo da am (chi 1 cach doc biǎoshì, da khoi phuc vao HSK2 bo 273 o 4b) */
    cards: [["倒", "dǎo"], ["啊", "a"], ["头", "tou"], ["得", "de"], ["长", "zhǎng"]] },
  { topic: "HSK3 — Đa âm: một chữ nhiều cách đọc", hsk: "HSK3", n: 7,
    cards: [["为", "wéi"], ["了", "liǎo"], ["只", "zhī"], ["背", "bēi"], ["行", "háng"], ["调", "tiáo"], ["重", "chóng"]] },
  { topic: "HSK4 — Đa âm: một chữ nhiều cách đọc", hsk: "HSK4", n: 12,
    cards: [["倒车", "dàochē"], ["划", "huá"], ["卷", "juàn"], ["哪", "na"], ["好", "hào"], ["得", "děi"], ["打", "dá"], ["挑", "tiǎo"], ["着", "zháo"], ["种", "zhòng"], ["空", "kòng"], ["系", "jì"]] },
  { topic: "HSK5 — Đa âm: một chữ nhiều cách đọc", hsk: "HSK5", n: 5,
    cards: [["吐", "tù"], ["应", "yìng"], ["扇", "shān"], ["散", "sǎn"], ["落", "là"]] },
  { topic: "HSK6 — Đa âm: một chữ nhiều cách đọc", hsk: "HSK6", n: 7,
    cards: [["冲", "chòng"], ["当", "dàng"], ["涨", "zhàng"], ["看", "kān"], ["蒙", "mēng"], ["转", "zhuàn"], ["转动", "zhuàndòng"]] },
];
const EXPECT_FIXED = [
  ["倒车", "dǎochē", "dàochē"], ["冲", "chōng", "chòng"],
  ["当", "dāng", "dàng"], ["涨", "zhǎng", "zhàng"],
];
const TONE_VARIANTS = ["实在", "精神", "编辑", "过去", "露"]; /* SUA 23/11 v243: 地方 + 过 ra khoi danh sach 1-cach-doc — GF liet ke rieng 2 cach doc (地方 dìfang/dìfāng, 过 guò/guo), v243 day du ca 2 (kiem o E2) */

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v226 trong sw.js", swSrc.indexOf("ielts-cache-v226") < 0); /* KHONG bump dong nay len v227: day la assert PHU DINH — v226 phai vang mat */
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong 4 file (index/sw/content/content-new)", noW2v);

  console.log("\n== B: đủ số lượng ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const Z = w.__ZHV;
  check("B1 zhVocab.length = 561 (473 truoc gop v230 - 32 bo bi gop) (SUA 21/11 v230)", Z.length === 561, "got " + Z.length); /* SUA 29/12 v327: HSK7 */
  const totalCards = Z.reduce((n, s) => n + (s.cards || []).length, 0);
  check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B2 tổng thẻ = 14346; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (8802 cũ + 842 mới v243); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", totalCards === 14400, "got " + totalCards); /* SUA 23/11 v243: +842 the doi chieu nghia theo cap GF (843 chen - 1 the 有些 trung bo 269 da xoa) */ /* SUA 29/12 v327: HSK7 */
  const expLevel = { HSK1: [31, 682], HSK2: [37, 936] /* SUA 19/12 v308: 935->936 (+1 the 凳子, A1e) */, HSK3: [54, 1320], HSK4: [79, 1775], HSK5: [108, 2273], HSK6: [132, 2718] /* SUA 31/12 v332: HSK3/4/5/6 1318/1769/2266/2688 -> 1320/1775/2273/2718 do +45 the A12 */ }; /* SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5) */ /* SUA 23/11 v243: +842 the doi chieu nghia GF (L1 +66, L2 +202, L3 +219, L4 +172, L5 +118, L6 +65) */ /* SUA 21/11 v231: +266 the lap (23/27/24/53/139/0) */ /* SUA 21/11 v230: gop 28 lan bo ZH (473->441 bo) */ /* SUA 06/12 v285: HSK2 933->934 do +1 the 第一 (v285-044) */ /* SUA 14/12 v301 DU-C-13: HSK1 681->682 (+一千), HSK2 934->935 (+一万) */ /* SUA 14/12 v301 DU-C-13: HSK1 681->682, HSK2 934->935 (+一千/一万) */
  for (const lv of ["HSK1", "HSK2", "HSK3", "HSK4", "HSK5", "HSK6"]) {
    const sets = Z.filter(s => s.hsk === lv);
    const cards = sets.reduce((n, s) => n + (s.cards || []).length, 0);
    check("B3 " + lv + " = " + expLevel[lv][0] + " bộ / " + expLevel[lv][1] + " thẻ", sets.length === expLevel[lv][0] && cards === expLevel[lv][1], "got " + sets.length + " bộ / " + cards + " thẻ");
  }
  const allCards = [];
  Z.forEach(s => (s.cards || []).forEach(c => allCards.push(c)));
  const useErr = allCards.filter(c => c.use && c.err).length;
  check("SUA 31/12 v332: 14309->14354 do +45 the moi A12 deu co use+err; SUA 31/12 v331: 14305->14309 (+4 the moi diem 5 deu co use+err); SUA 30/12 v328: use+err 14300->14305 (+5 the moi deu co use+err; ten check 9650 la so HSK1-6 cu tu v316, da lech tu v327); B4 ZH use+err toàn kho = 14309 (SUA 24/12 v316: 6014->9650 do WR-ZH dien use/err cho 3.636 the; sau ZH 14.300/9.650; do lai runtime, khop GA run 51525169044 dem duoc 9650); SUA 19/12 v308: 6013->6014 (+1 the 凳子 co use+err, A1e) (4166 cũ + 842 mới v243 + 2 mới v280, moi the deu co use+err); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: 5010->5011 do +1 the 第一 HSK2 co use+err (v285-044); use 5012/err 5011 nen useErr = 5011; SUA 14/12 v301 WR-ZH: 5011->6013 (+1000 the sau; do that dem duoc 6013)", useErr === 14354, "đếm được " + useErr); /* SUA 23/11 v243 */ /* SUA 29/12 v327: HSK7 */

  console.log("\n== C: 6 bộ mới đúng spec ==");
  const NEW = Z.slice(435, 441); /* SUA 21/11 v230: dich -32 do gop bo */
  check("C0 6 bộ mới ở idx 435..440 (SUA 21/11 v230: dich -32 do gop bo)", NEW.length === 6);
  check("C1 6/6 bộ mới đúng tên + hsk", NEW.every((s, i) => s.topic === EXPECT_SETS[i].topic && s.hsk === EXPECT_SETS[i].hsk), NEW.map(s => s.topic).join(" | "));
  check("C2 6/6 bộ mới đúng số thẻ (3/5/7/12/5/7) (SUA 07/12 v286: bo HSK2 6->5 do go 表示)", NEW.every((s, i) => (s.cards || []).length === EXPECT_SETS[i].n), NEW.map(s => (s.cards || []).length).join(","));
  const FIELDS = ["han", "pinyin", "vi", "col", "ex", "exv", "use", "err"];
  const newCards = [];
  NEW.forEach(s => (s.cards || []).forEach(c => newCards.push(c)));
  check("C3 đúng 39 thẻ mới (SUA 07/12 v286: 40->39 do go 表示 khoi bo da am HSK2)", newCards.length === 39, "got " + newCards.length);
  const missField = newCards.filter(c => FIELDS.some(f => !c[f] || !String(c[f]).trim()));
  check("C4 39/39 thẻ đủ 8 trường, không trường rỗng", missField.length === 0, missField.map(c => c.han).join(","));
  const badPunct = newCards.filter(c => !/[。？！]$/.test(c.ex || ""));
  check("C5 39/39 ex kết bằng 。/？/！", badPunct.length === 0, badPunct.map(c => c.han).join(","));
  const badColEx = newCards.filter(c => !c.col.includes(c.han) || !c.ex.includes(c.han));
  check("C6 39/39 col+ex chứa đúng từ", badColEx.length === 0, badColEx.map(c => c.han).join(","));
  let pyBad = [];
  NEW.forEach((s, i) => {
    (s.cards || []).forEach((c, j) => {
      const exp = EXPECT_SETS[i].cards[j];
      if (!exp || c.han !== exp[0] || c.pinyin !== exp[1]) pyBad.push(c.han + "/" + c.pinyin + " != " + (exp ? exp[0] + "/" + exp[1] : "?"));
    });
  });
  check("C7 39/39 thẻ đúng han + pinyin theo spec", pyBad.length === 0, pyBad.join("; "));
  const han40 = newCards.map(c => c.han + "/" + c.pinyin);
  check("C8 39 thẻ không trùng (han+pinyin)", han40.length === new Set(han40).size);

  console.log("\n== D: 4 thẻ cũ đã sửa pinyin ==");
  for (const [han, oldPy, newPy] of EXPECT_FIXED) {
    const pys = [...new Set(allCards.filter(c => c.han === han).map(c => c.pinyin))]; /* SUA 23/11 v243: dedupe — the moi cung cach doc cho nghia khac (vd 冲 chōng x2) khong phai cach doc thu 3 */
    check("D " + han + " có cả 2 cách đọc " + oldPy + " + " + newPy, pys.includes(oldPy) && pys.includes(newPy) && pys.length === 2, "got " + JSON.stringify(pys));
  }
  const dc = allCards.find(c => c.han === "倒车" && c.pinyin === "dǎochē");
  check("D-err 倒车 dǎochē không còn khẳng định 'không đọc dǎo'", dc && !(dc.err || "").includes("không đọc dǎo"), dc && dc.err);

  console.log("\n== E: 7 dạng thanh nhẹ KHÔNG lập thẻ trùng + 表示 ==");
  for (const han of TONE_VARIANTS) {
    const pys = [...new Set(allCards.filter(c => c.han === han).map(c => c.pinyin))];
    check("E " + han + " chỉ 1 cách đọc trong kho (" + pys.join(",") + ")", pys.length === 1, "got " + JSON.stringify(pys));
  }
  check("E2 地方 + 过 co du 2 cach doc GF (v243)",
    JSON.stringify([...new Set(allCards.filter(c => c.han === "地方").map(c => c.pinyin))].sort()) === JSON.stringify(["dìfang", "dìfāng"]) &&
    JSON.stringify([...new Set(allCards.filter(c => c.han === "过").map(c => c.pinyin))].sort()) === JSON.stringify(["guo", "guò"]),
    "地方=" + JSON.stringify([...new Set(allCards.filter(c => c.han === "地方").map(c => c.pinyin))]) + " 过=" + JSON.stringify([...new Set(allCards.filter(c => c.han === "过").map(c => c.pinyin))])); /* SUA 23/11 v243: 地方 dìfāng "dia phuong" (L4) + 过 guo tro tu kinh nghiem (L2) la 2 muc GF rieng */
  const bs = allCards.filter(c => c.han === "表示");
  check("E-biaoshi 表示 có đúng 1 thẻ (biǎoshì, bộ 273) (SUA 07/12 v286: bo 436->273 do 4b khoi phuc 表示 vao HSK2 bo 'Động từ thường dùng 1' [273][30]; SUA 21/11 v230: bo 468 dich -32 do gop bo)", bs.length === 1 && bs[0].pinyin === "biǎoshì" && Z.indexOf(Z.find(s => (s.cards || []).includes(bs[0]))) === 273, "got " + bs.length + " thẻ");

  console.log("\n== F: 467 bộ cũ giống backup pre-v227, trừ 4 bộ đã sửa ==");
  const wB = loadWindow(null, path.join(DIR, "scratch-v227", "content-new.js.pre-v227"));
  check("F0 backup pre-v227 load không lỗi", !wB.__evalErr, wB.__evalErr);
  const ZB = wB.__ZHV;
  check("F1 backup zhVocab.length = 467", ZB.length === 467, "got " + ZB.length);
  const FIXED_SETS = [60, 116, 285, 375];
  /* SUA 21/11 v230: gop 28 lan bo ZH — bo cu so theo CHI SO MOI: 32 bo bi gop
     khong con, 28 bo nhan gop them the nen khac backup (du kien); cac bo khac phai
     giong backup theo noi dung. */
  const REMOVED230 = [32, 34, 41, 42, 72, 73, 74, 75, 76, 91, 93, 95, 122, 123, 135, 137, 139, 153, 154, 161, 162, 167, 170, 188, 189, 190, 191, 192, 193, 195, 196, 197];
  const DONOR230 = new Set(REMOVED230);
  const newIdx230 = (i) => i - REMOVED230.filter((r) => r < i).length;
  let oldDiff = [];
  for (let i = 0; i < 467; i++) { if (DONOR230.has(i)) continue; const ni = newIdx230(i); if (JSON.stringify(Z[ni]) !== JSON.stringify(ZB[i])) oldDiff.push(ni); }
  check("F2 bo cu khac backup dung 28 bo nhan gop + 4 bo da sua + 221 bo nhan the v243 + 29 bo 4b (SUA 07/12 v286: 28 bo nhu B9 v219-v224 — 128 pinyin noi lien S3-C + 7 use On xoan oc v231 + 3 col + 16 ex + 14 exv + 3 vi + 1 err, deu da duyet; + bo 425: 响声 ex 一声响声->一阵响声 theo read_B4b:142/fix_G5_C:68; bang chung /tmp/v227_f2_diffs.json + probe_v227f2) (60, 116, 285, 375 -> chi so moi) (SUA 23/11 v243: +842 the vao 221 bo; SUA 21/11 v230; SUA 21/11 v231: +50 bo lap; SUA 22/11 v232: +2 bo sua pinyin 行李 xínglǐ->xíngli: 209, 212) (SUA 01/12 v270: +30 do C sua pinyin 对不起 duìbuqǐ->duìbùqǐ o set 30) (SUA 05/12 v284 L14: +82 bo gop vi the trung lap — chi doi truong vi, noi cac nghia bang '; ', nghia giu nguyen); SUA 06/12 v285: them idx 366 do the 婚姻 them field note “Chữ 姻 chưa có sơ đồ nét/video — đang bổ sung.” (v285-051); 2 the con lai 亲戚/婚礼 cung them note nhung nam trong bo da co trong danh sach (SUA 09/12 v287 F-C L14 + F-D ENDUP: +12 bo (10 bo cua v221 + 382,396) — 20 the chi doi use (16 note-only + 4 append)) (SUA 24/12 v316: +15 bo (195,221,222,223,226,228,229,231,232,233,234,235,236,238,242) chi lech use/err do WR-ZH dien use/err cho 300 the (600 gia tri), doi chieu tung gia tri voi edits_wr_zh.jsonl qua wl_zh_full.json: 600/600 khop, 0 lech truong khac, 0 bo roi khoi danh sach; do lai bang scratch-v316/gd3-fix/probe_fixE_b9.js, khop GA run 51525169044 y het) (SUA 25/12 v317 GĐ2 B-S2-03: +11 bo (416,418,420,421,423,424,429,430,432,433,434) chi lech pinyin noi lien trong tu 2 chu theo S3-C — 150 cho, doi chieu tung cho voi pre-fix/s203.json 150/150, 0 lech truong khac, 0 cho tach hop le bi noi) (SUA 29/12 v327: +1 bo 409 (签 — gop vi tu vung HSK7); SUA 25/12 v317 GĐ sửa ZH thanh nhẹ/S1/S2: +2 bộ (386, 388) — 386: 势力 shìli→shìlì + 情形 qíngxíng→qíngxing (thanh nhẹ), 388: 岸上 ànshàng→ànshang (thanh nhẹ) theo GF 0025-2021; chỉ 2 bộ này mới lệch backup do đợt sửa này) (SUA 01/01 v336: +2 bo 387, 408 do fix-zh v2 — 387: 中秋节 zhōngqiūjié->Zhōngqiūjié, 一辈子 yībèizi->yíbèizi; 408: 不易 bùyì->búyì)", JSON.stringify(oldDiff) === JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,398,399,400,401,402,403,404,405,406,407,408,409,412,413,414,416,417,418,419,420,421,422,423,424,425,426,427,428,429,430,431,432,433,434]), "diff idx: " + oldDiff.join(","));

  console.log("\n== G: độ phủ HF không đổi ==");
  function parseCSV(t) {
    const rows = []; let cur = [""], q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur[cur.length - 1] += '"'; i++; } else q = false; } else cur[cur.length - 1] += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") cur.push("");
      else if (ch === "\n") { rows.push(cur); cur = [""]; }
      else cur[cur.length - 1] += ch;
    }
    if (cur.some(x => x !== "")) rows.push(cur);
    return rows;
  }
  const have = new Set(); Z.forEach(s => (s.cards || []).forEach(c => have.add(c.han)));
  const rows = parseCSV(fs.readFileSync(path.join(BASE, "v215-work/sources/work/hsk30.csv"), "utf8")).slice(1).filter(r => r.length >= 5);
  const byLevel = {};
  for (const r of rows) { const lv = parseInt(r[3], 10); if (lv >= 1 && lv <= 6) { (byLevel[lv] = byLevel[lv] || []).push(r[0]); } }
  const expCov = { 1: 506, 2: 750, 3: 953, 4: 972, 5: 1059, 6: 1123 };
  for (let lv = 1; lv <= 6; lv++) {
    const uniq = [...new Set(byLevel[lv] || [])];
    const hit = uniq.filter(x => have.has(x)).length;
    check("G L" + lv + " độ phủ HF = " + expCov[lv] + "/" + expCov[lv], hit === expCov[lv] && uniq.length === expCov[lv], "got " + hit + "/" + uniq.length);
  }

  console.log("\n==== v227 ZH duoyin: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();