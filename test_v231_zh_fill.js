/* test_v231_zh_fill.js — v231: lap 266 the moi cho 50 bo ZH mong con lai (phuong an C).
   Bo ZH la bo CHU DE xoan oc (v230): trung lien cap co ly do su pham, dedup co hoc bi loai.
   Chi con 20 tu GF chua co trong kho (toan dang mau/bien the) nen the lap soan moi theo chu de.
   Quy tac chon tu (parent chot): uu tien tu GF o cap bang/thap hon cap bo; tu GF cap cao hon
   chi dung khi chu de can, ghi dung cap GF that vao truong "gfl" (1-6; 0 = ngoai khung GF).
   Kiem: (A) cache v231 + chuoi cam Wav2Vec2 = 0; (B) 441 bo / 9.646 the, 50 bo lap du 20 + the v243,
   chi con 10 bo mong du-theo-chu-de; (C) 1.110 the moi co gfl: du 9 truong, gfl khop GF,
   pinyin khop GF (chap nhan ca 2 dang cua dau "·": giu thanh goc / doc nhe), col/ex chua han;
   (D) the cu cua 50 bo lap giu nguyen (doi chieu file pre-v231); (E) khong trung han trong bo.
   SUA 23/11 v243: kho them 842 the gfl (843 chen - 1 the 有些 trung bo 269 da xoa): B2 9.646 the,
   B4 50 bo lap = 20 + so the v243 cua bo do, C1 1.110 the gfl, C3 gfl phai nam trong TAT CA cap GF
   cua tu (gf_level.json chi giu 1 cap/tu nen sai voi tu da cap), C4 chuan hoa dau nhay cong/thang +
   ngoai le 1 muc GF ghi sai dau (薪水 xīnshuǐ; SUA 28/12 v322 S1-ZH2: 背包 da sua theo GF nen khong con ngoai le), C5 ngoai le 过 guo (thanh nhe, khong dau),
   D1 the N dich them so the v243 cua bo do, E1 het trung 有些 sau khi xoa the moi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v231_zh_fill.js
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
const gf = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v225", "gf2021_l16.json"), "utf8"));
const gfLevel = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v231", "gf_level.json"), "utf8"));
const fillTargets = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v231", "fill_targets.json"), "utf8"));

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (snapshot pre-v231) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function makeWindow(cnPath) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const cnSrc = guardP(fs.readFileSync(cnPath, "utf8"));
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return w;
}
function stripTone(s) {
  const m = { "ā": "a", "á": "a", "ǎ": "a", "à": "a", "ē": "e", "é": "e", "ě": "e", "è": "e", "ī": "i", "í": "i", "ǐ": "i", "ì": "i", "ō": "o", "ó": "o", "ǒ": "o", "ò": "o", "ū": "u", "ú": "u", "ǔ": "u", "ù": "u", "ǖ": "ü", "ǘ": "ü", "ǚ": "ü", "ǜ": "ü" };
  return s.split("").map(ch => m[ch] || ch).join("");
}
// Dau "·" trong GF: am tiet sau "·" giu thanh goc khi doc chuan, thuong doc nhe trong loi noi
// (vd 合同 hé·tóng, 太阳 tài·yáng) — chap nhan ca 2 dang. "∥" la dong tu ly hop.
function gfPyForms(p) {
  const citation = p.replace(/·/g, "").replace(/[\s∥]+/g, "");
  const neutralized = p.replace(/·([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)/g, (_, s) => stripTone(s)).replace(/[\s∥]+/g, "");
  return [citation, neutralized];
}

/* (A) Cache + chuoi cam. */
check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 30/12 v328: bump pin v340->v341; SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
check("A2 sw.js chi co 1 ten cache v359 (khong con v304); SUA 11/12 v294: cache v293->v294; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("A3 khong co chuoi cam Wav2Vec2", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0 && (contentNewSrc.match(/Wav2Vec2/g) || []).length === 0);

const w = makeWindow(path.join(DIR, "content-new.js"));
const zv = w.eval("__C.zhVocab");
check("B1 zhVocab = 561 bo", zv.length === 561, "got " + zv.length); /* SUA 29/12 v327: HSK7 */
const totalCards = zv.reduce((a, s) => a + (s.cards || []).length, 0);
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B2 tong the = 14.346; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e) (8.802 cũ + 842 mới v243); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", totalCards === 14400, "got " + totalCards); /* SUA 23/11 v243 */ /* SUA 29/12 v327: HSK7 */

const BY_DESIGN = new Set(fillTargets.byDesign.map(t => t.topic));
const thin = [];
zv.forEach((s, i) => { const n = (s.cards || []).length; if (n < 20) thin.push({ idx: i, topic: s.topic, n }); });
check("B3 chi con 10 bo mong, dung 10 bo du-theo-chu-de",
  thin.length === 10 && thin.every(t => BY_DESIGN.has(t.topic)) && fillTargets.byDesign.every(t => thin.some(x => x.topic === t.topic)),
  JSON.stringify(thin));
/* SUA 23/11 v243: 26/50 bo lap nhan them the doi chieu nghia GF — so the moi = 20 + so the v243 (dem tu cards243_*.json). */
const V243_FILL_ADD = { 31: 2, 32: 4, 33: 5, 37: 6, 40: 1, 42: 4, 44: 3, 62: 3, 63: 1, 70: 4, 71: 1, 75: 1, 82: 5, 83: 2, 100: 1, 111: 3, 114: 1, 134: 3, 142: 1, 143: 1, 147: 8, 148: 1, 165: 1, 198: 5, 286: 7, 297: 10 };
/* SUA 04/12 v280: chuyen 迟到 HSK4->HSK3 — bo 33 nhan them 1 the (25->26), bo 147 mat 1 the lap (28->27). */
const V280_FILL_ADD = { 33: 1, 147: -1 };
const V332_FILL_ADD = { 44: 1, 75: 1, 146: 3 }; /* SUA 31/12 v332: bo lap 44 +1 (茶农), 75 +1 (厨余), 146 +3 (粽子/糯米/青椒) do the A12 */
const filledBad = fillTargets.targets.filter(t => (zv[t.idx].cards || []).length !== 20 + (V243_FILL_ADD[t.idx] || 0) + (V280_FILL_ADD[t.idx] || 0) + (V332_FILL_ADD[t.idx] || 0));
check("SUA 31/12 v332: + V332_FILL_ADD (44 +1, 75 +1, 146 +3); B4 50 bo lap deu du 20 the (+ the v243 cua bo do); SUA 04/12 v280: 33 +1, 147 -1 do chuyen 迟到", filledBad.length === 0, JSON.stringify(filledBad.map(t => t.idx)));

/* (C) The moi: truong gfl. */
let gflCards = [];
zv.forEach((s, i) => (s.cards || []).forEach(c => { if (c.gfl !== undefined) gflCards.push({ setIdx: i, c }); }));
check("C1 dung 1.111 the co truong gfl; SUA 26/12 v320: gfl 1110->1111 (+1 the 迟到 gfl:4), do bang runtime; SUA 04/12 v280: gfl 1108->1110 (0:36->38)", gflCards.length === 1111, "got " + gflCards.length); /* SUA 23/11 v243: 266 the v231 + 842 the v243 */
let badFields = [], badGfl = [], badPy = [], badColEx = [], badTone = [];
gflCards.forEach(({ setIdx, c }) => {
  ["han", "pinyin", "vi", "col", "ex", "exv", "use", "err", "gfl"].forEach(k => {
    if (c[k] === undefined || c[k] === "") badFields.push(setIdx + ":" + c.han + ":" + k);
  });
  /* SUA 23/11 v243: gfl phai nam trong TAT CA cap GF cua tu (gf dict), khong phai 1 cap duy
     nhat cua gf_level.json — tu da nghia co nghia khac nhau o cap khac nhau (vd 过 L1 guò + L2 guo). */
  const ART_GFL = { "〇": 1, "面": 2, "有点儿": 2, "称": 5, "差点儿": 5, "好不容易": 6 }; /* the artifact v243: han la THANH PHAN cua muc GF (vd "零/〇"), khong co trong gf_level.json; gfl = cap cua muc GF goc */
  const gfEntries = gf[c.han];
  if (gfEntries === undefined || gfEntries === null) {
    if (ART_GFL[c.han] !== undefined) { if (c.gfl !== ART_GFL[c.han]) badGfl.push(setIdx + ":" + c.han + " gfl=" + c.gfl + " != artifact " + ART_GFL[c.han]); }
    else if (c.gfl !== 0) badGfl.push(setIdx + ":" + c.han + " gfl=" + c.gfl + " (ngoai GF)");
  } else {
    const levels = [...new Set(gfEntries.map(e => e[0]))];
    if (!levels.includes(c.gfl)) badGfl.push(setIdx + ":" + c.han + " gfl=" + c.gfl + " != GF " + JSON.stringify(levels));
  }
  if (gfEntries) {
    /* SUA 23/11 v243: chuan hoa dau nhay cong (GF) / thang (the) truoc khi so; ngoai le 1 muc GF ghi sai dau da sua dung co can cu (SUA 28/12 v322: 背包 da sua theo GF, chi con 薪水). */
    const normQ = s => String(s).replace(/[\s∥]+/g, "").replace(/[’‘]/g, "'");
    const pys = gfEntries.flatMap(e => gfPyForms(e[1]).map(normQ));
    const PY_FIX_V243 = { "薪水": "xīnshuǐ", "一会儿": "yíhuìr", "一下儿": "yíxiàr" }; /* SUA 28/12 v322 S1-ZH2: bo 背包 khoi ngoai le — web da sua bèibāo -> bēibāo, khop GF; GF ghi xīnshui; tu dien + the anh em: xīnshuǐ; SUA v268 I-1d: GF ghi 一会儿 yíhuìr / 一下儿 yíxiàr theo bien dieu, runtime viet thanh goc yīhuìr/yīxiàr theo luat parent; SUA 01/01 v336: fix-zh v2 — runtime nay viet theo bien dieu yíhuìr/yíxiàr (khop GF), map doi theo */
    if (!pys.includes(normQ(c.pinyin)) && PY_FIX_V243[c.han] !== c.pinyin) badPy.push(setIdx + ":" + c.han + " " + c.pinyin + " != GF " + JSON.stringify(pys));
  }
  /* SUA 23/11 v243: ngoai le 过 guo — tro tu kinh nghiem, thanh nhe, khong dau thanh (GF L2). */
  if (!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(c.pinyin) && !(c.han === "过" && c.pinyin === "guo")) badTone.push(setIdx + ":" + c.han + " " + c.pinyin);
  if (typeof c.col === "string" && !c.col.includes(c.han)) badColEx.push(setIdx + ":" + c.han + " col");
  if (typeof c.ex === "string" && !c.ex.includes(c.han)) badColEx.push(setIdx + ":" + c.han + " ex");
});
check("C2 the moi du 9 truong", badFields.length === 0, badFields.slice(0, 3).join("; "));
check("C3 gfl khop cap GF (0 = ngoai GF)", badGfl.length === 0, badGfl.slice(0, 3).join("; "));
check("C4 pinyin the moi khop GF", badPy.length === 0, badPy.slice(0, 3).join("; "));
check("C5 pinyin the moi co dau thanh", badTone.length === 0, badTone.slice(0, 3).join("; "));
check("C6 col/ex the moi chua han", badColEx.length === 0, badColEx.slice(0, 3).join("; "));

/* (D) The cu cua 50 bo lap giu nguyen (doi chieu file pre-v231).
   Chu y: 5 the cua khoi N (v201) append luc load nam SAU the trong file, nen so sanh
   theo vi tri tuyet doi se lech: the trong file (0..fileCount-1) giu nguyen; the moi
   chen vao fileCount..fileCount+slots-1; the N dich sang cuoi (fileCount+slots..).
   fileCount = t.n (so the runtime truoc v231) - so the N cua bo do.
   NGOAI LE DUY NHAT: 3 the cu 行李 (13:6, 91:17, 127:6) doi pinyin xínglǐ -> xíngli
   theo GF0025-2021 (行李 = xíngli, 李 luon nhe) — sua o ca 3 the cu + 2 the lap moi
   de khoi thong nhat; pin v204 B1/B2 sua theo. Cac truong khac cua 3 the nay van giu nguyen. */
const PY_FIX231 = { "13:6": "xíngli", "91:17": "xíngli", "127:6": "xíngli", "31:2": "fùqián", "98:7": "xīnshui" }; /* SUA 07/12 v286: 31:2 付钱 pinyin noi lien S3-C (giong B9 v219-v224); SUA 25/12 v318 GA-fix: 98:7 薪水 xīnshuǐ->xīnshui theo GF 0025-2021 (thanh nhe) */
/* SUA 05/12 v284 L14: gop vi the trung lap — vi cu (trong ban pre-v231) co the da gop thanh vi moi o runtime; chuan hoa vi theo bang L14 (l14_edits.json) truoc khi so, de check van bat duoc moi doi khac ngoai L14. */
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(DIR, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
/* SUA v268 V12: 3 the doi theo bien dieu — 27:4 一百 (pinyin + err viet lai), 297:8 一路顺风 (pinyin), 297:9 一路平安 (pinyin). Chi bo qua dung cac truong nay. */
/* SUA 06/12 v285: v285-045 gop vi trung lap 采访 100:2 “phỏng vấn; phỏng vấn (báo chí)” -> “phỏng vấn (báo chí)” */
const V285_FIX_VI = { "100:2": "phỏng vấn (báo chí)" };
/* SUA 07/12 v286: 3 diff D1 da duyet — (a) 27[8].use them cau On xoan oc v231 (giong 7 use B9 v219-v224); (b) 27[11].vi + 29[2].vi: L14 gop vi thanh 2 nghia lap, G5-C S3-01 (read_B4a Phu luc A) rut gon lai 1 nghia — 小时 chi giu gio (tieng dong ho), 饱 chi giu no; 菜 giu nguyen mon an; rau vi 2 nghia khac nhau, khong rut. */
const USE_FIX231 = { "27:8": "Dùng với 这 hoặc 下 khi nói tuần này hoặc tuần sau (这个星期很忙). Ôn xoắn ốc: đã học ở bộ \u201cThời gian\u201d — ôn lại, không phải từ mới.", "31:1": "Dùng khi mặc cả (可以讲价一下吗？). Phân biệt: mặc cả chung (thương lượng giá); 砍价 là trả giá mạnh (ép giá xuống), 讨价还价 là qua lại nhiều vòng." }; /* SUA 07/12 v286: 31:1 them phan biet 讲价/砍价/讨价还价 — khop thiet ke da xac minh verifier_eye_C:298 (讲价 [31][1] mac ca chung, 砍价 [69][19] tra gia manh) */
const ERR_FIX231 = { "29:2": "吃饱了 là 'ăn no rồi'; nói 我饱了 cũng đúng (Tôi no rồi)." }; /* SUA 07/12 v286: 29:2 饱 err sua theo read_B4a S1-03 — 我饱了 la cach noi dung, bo cau cam sai */
/* SUA 14/12 v301 WR-ZH: + V301_FIX_V231 (v301_fix_v231.json, 306 gia tri use/err cua 153 the WR-ZH trong 50 bo lap, sinh tu dump D1 + doi chieu toa do set:card voi worklist_zh.json/wr_zh_all.json 306/306) — chi chap nhan lech use/err dung gia tri bang, cac truong khac van so khop tuyet doi. */
/* SUA 24/12 v316: + V316_FIX_V231 (v316_fix_v231.json, 844 gia tri use/err cua 422 the WR-ZH dien moi trong 50 bo lap — use 353 + err 491, 42 bo; doi chieu tung gia tri voi edits_wr_zh.jsonl qua wl_zh_full.json: 844/844 khop, 0 lech, 0 mo ho; dump day du scratch-v316/gd3-fix/v231_d1_full.json, verify scratch-v316/gd3-fix/probe_fixE_v231_verify.js) — chi chap nhan lech use/err dung gia tri bang. */
const V301_FIX_V231 = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v231.json"), "utf8"));
const V316_FIX_V231 = JSON.parse(fs.readFileSync(path.join(DIR, "v316_fix_v231.json"), "utf8"));
/* SUA 25/12 v317 GĐ2 B-S2-01: + V317_FIX_V231 (v317_fix_v231.json, 85 gia tri use cua 85 the trong 50 bo lap, 28 bo; doi chieu tung gia tri voi fixes_s201.json ZH + fixes_s305.json 85/85 (han + newUse + oldUse==pre-GĐ2), 0 diff truong khac; FAIL goc chi in 3 muc dau cua changedOld nen 3 muc dau chi la phan noi — dump day du v231_d1_full.json 82 muc con lai) — chi chap nhan lech use/err dung gia tri bang. */
const V317_FIX_V231 = JSON.parse(fs.readFileSync(path.join(DIR, "v317_fix_v231.json"), "utf8"));
/* SUA 07/12 v286: D1 chap nhan 176 diff da duyet o 4b theo ho (bang chung /tmp/v231_d1_diffs.json) — (1) use: 105/105 them cau On xoan oc v231; (2) pinyin: 30/30 noi lien S3-C; (3) vi: 21/24 rut gon gloss lap L14 (G5-C S3-01); (4) 17 ex/exv/col + 3 vi le theo map (B4a S2 le/S2-13/S2-20/S2-48, fix_G4_ZH:39, read_B9:477). */
function useSpiral231(got, old) {
  if (typeof got !== "string") return false;
  if (typeof old === "string") return got.indexOf(old + " Ôn xoắn ốc:") === 0;
  return got.indexOf("Ôn xoắn ốc:") === 0;
}
/* SUA 09/12 v287 F-C L14: chap nhan ghi chu "Phân biệt: " append vao `use` (D1: 3 the — 年 27[10], 公斤 31[12], 袋子 31[14], deu append sau use cu; 袋子 con lech col nhung col da whitelist COL_FIX231) — chi khi use cu khong co "Phân biệt: " (tien le normL14Use test_v211 D12i-a). */
function useL14_231(got, old) {
  if (typeof got !== "string") return false;
  if (typeof old !== "string" || old === "") return got.indexOf("Phân biệt: ") === 0;
  if (old.indexOf("Phân biệt: ") >= 0) return false;
  return got.indexOf(old + " Phân biệt: ") === 0;
}
function pyJoined231(got, old) {
  return typeof got === "string" && typeof old === "string" && got === old.replace(/\s+/g, "");
}
function viCondensed231(got, want) {
  if (typeof got !== "string" || typeof want !== "string") return false;
  if (got.length >= want.length) return false;
  var wset = {};
  (want.toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []).forEach(function (w) { wset[w] = 1; });
  return (got.toLowerCase().match(/[a-zà-ỹ0-9]+/g) || []).every(function (w) { return wset[w]; });
}
const COL_FIX231 = { "31:14": "装进袋子", "40:3": "换季节" }; /* SUA 07/12 v286: col B4a S2 le (fix_G4_ZH:39) */
const EX_FIX231 = { "73:0": "我们一起庆祝春节。", "135:8": "温度下降了。", "142:3": "护照过期了。", "143:5": "老板要求很高。" }; /* SUA 07/12 v286: ex B4a S2-20 (庆祝) + S2-13 (bo dem 值得思考) */
const EXV_FIX231 = { "66:17": "Điểm số của anh ấy đã tiến bộ.", "73:0": "Chúng ta cùng nhau đón Tết Nguyên đán.", "75:4": "Chúng ta phải bảo vệ rừng, ai cũng có trách nhiệm.", "75:10": "Chúng ta phải tìm hiểu việc kiểm soát khí thải.", "82:13": "Tôi đi thăm giáo sư.", "91:5": "Tôi đã đặt một phòng, ngày mai nhận phòng.", "91:11": "Chúng ta đến sân bay đón người.", "96:5": "Chúng ta phải tìm hiểu việc tiêm vắc xin.", "98:6": "Ngày mai anh ấy đi phỏng vấn, đã chuẩn bị rất kỹ.", "107:2": "Nhân viên phục vụ cung cấp dịch vụ gọi món.", "107:15": "Món đặc trưng của quán này rất ngon." }; /* SUA 07/12 v286: exv B4a S2 le (S2-17/20/23/24/26/34/35/43/44/47/48) */
const VI_FIX231 = { "27:11": "giờ (tiếng đồng hồ)", "29:2": "no", "96:7": "khoa cấp cứu", "107:15": "món đặc trưng của quán (món tủ)", "134:12": "tiền tiết kiệm", "40:8": "vị trí (thanh nhẹ)", "98:7": "lương (thanh nhẹ)", "147:2": "học sinh, sinh viên (thanh nhẹ)", "100:10": "người hâm mộ, người theo dõi; miến; bún tàu" }; /* SUA 29/12 v327: +1 vi gop 粉丝 100[10] (HSK7 merge: them "miến; bún tàu") */ /* SUA 25/12 v318 GA-fix: +3 vi "(thanh nhẹ)" GF 0025-2021 — 位置 40[8], 薪水 98[7], 学生 147[2] (147[2] vi cu L14-normalized "học sinh, sinh viên", chi them chu thich) */ /* SUA 07/12 v286: 96:7 急诊 cap cuu -> khoa cap cuu + 134:12 储蓄 tiet kiem -> tien tiet kiem (read_B9:477 dang D); 107:15 招牌菜 bo signature (read_B4a S2-48) */
const V268_FIX = { "27:4": ["pinyin", "err"], "297:8": ["pinyin"], "297:9": ["pinyin"] };
const N_IN_TARGET = { "27": ["几", "半"], "29": ["杯"], "37": ["东", "西"] };
/* SUA 06/12 v285: chuan hoa dau cau toan giac -> nua giac truoc khi so (v285-017 quet dau cau: 3 the N 27 半, 29 杯, 37 东 chi doi .exv 。->.) */
const PUNCT_MAP = { "，": ",", "。": ".", "、": ",", "？": "?", "！": "!", "；": ";", "：": ":", "“": '"', "”": '"', "‘": "'", "’": "'", "（": "(", "）": ")", "《": "<", "》": ">" };
function normPunct(v) { return (typeof v === "string") ? v.replace(/[，。、？！；：""''（）《》]/g, function (m) { return PUNCT_MAP[m] || m; }) : v; }
const wOld = makeWindow(path.join(DIR, "scratch-v231", "content-new.js.pre-v231"));
const zvOld = wOld.eval("__C.zhVocab");
let changedOld = [];
fillTargets.targets.forEach(t => {
  const nN = (N_IN_TARGET[String(t.idx)] || []).length;
  const fileCount = t.n - nN;
  const oldCards = zvOld[t.idx].cards || [];
  const newCards = zv[t.idx].cards || [];
  if (oldCards.length !== t.n) changedOld.push(t.idx + ": old count " + oldCards.length + " != " + t.n);
  const v243n = V243_FILL_ADD[t.idx] || 0; /* SUA 23/11 v243: bo lap nhan them the v243 chen cuoi file, truoc the N append-luc-load */
  const v280n = V280_FILL_ADD[t.idx] || 0; /* SUA 04/12 v280: chuyen 迟到 — bo 33 +1, bo 147 -1 */
  const v332n = V332_FILL_ADD[t.idx] || 0; /* SUA 31/12 v332: bo 44 +1, 75 +1, 146 +3 do the A12 */
  if (newCards.length !== 20 + v243n + v280n + v332n) changedOld.push(t.idx + ": new count " + newCards.length + " != " + (20 + v243n + v280n + v332n));
  for (let j = 0; j < fileCount; j++) {
    if (newCards[j].han !== oldCards[j].han) { changedOld.push(t.idx + "[" + j + "]: " + newCards[j].han + " != " + oldCards[j].han); break; }
    ["pinyin", "vi", "col", "ex", "exv", "use", "err"].forEach(k => {
      if (V268_FIX[t.idx + ":" + j] && V268_FIX[t.idx + ":" + j].indexOf(k) >= 0) return; /* SUA v268 V12 */
      let want = (k === "pinyin" && PY_FIX231[t.idx + ":" + j]) ? PY_FIX231[t.idx + ":" + j] : oldCards[j][k];
      if (k === "vi" && L14_VI[oldCards[j].han + "\0" + oldCards[j].vi]) want = L14_VI[oldCards[j].han + "\0" + oldCards[j].vi]; /* SUA 05/12 v284 L14: 27[11] 小时, 29[1] 菜, 29[2] 饱 gop vi */
      if (k === "vi" && V285_FIX_VI[t.idx + ":" + j]) want = V285_FIX_VI[t.idx + ":" + j]; /* SUA 06/12 v285: v285-045 */
      if (k === "vi" && VI_FIX231[t.idx + ":" + j]) want = VI_FIX231[t.idx + ":" + j]; /* SUA 07/12 v286: G5-C S3-01 rut gon vi lap L14 ve 1 nghia */
      if (k === "use" && USE_FIX231[t.idx + ":" + j]) want = USE_FIX231[t.idx + ":" + j]; /* SUA 07/12 v286: use them cau On xoan oc v231 / phan biet cap de nham */
      if (k === "err" && ERR_FIX231[t.idx + ":" + j]) want = ERR_FIX231[t.idx + ":" + j]; /* SUA 07/12 v286: err sua theo read_B4a S1-03 */
      if ((k === "use" || k === "err") && V301_FIX_V231[t.idx + ":" + j + ":" + k] === newCards[j][k]) want = newCards[j][k]; /* SUA 14/12 v301 WR-ZH: chi chap nhan use/err dung gia tri writer jsonl (V301_FIX_V231, 306 gia tri) */
      if ((k === "use" || k === "err") && V316_FIX_V231[t.idx + ":" + j + ":" + k] === newCards[j][k]) want = newCards[j][k]; /* SUA 25/12 v317 GĐ2: + V317_FIX_V231 */
      if ((k === "use" || k === "err") && V317_FIX_V231[t.idx + ":" + j + ":" + k] === newCards[j][k]) want = newCards[j][k]; /* SUA 24/12 v316 WR-ZH: chi chap nhan use/err dung gia tri writer jsonl (V316_FIX_V231, 844 gia tri: 37[0], 40[1], 40[6] + 841 gia tri nua o 42 bo) */
      if (k === "pinyin" && pyJoined231(newCards[j][k], oldCards[j][k])) want = newCards[j][k]; /* SUA 07/12 v286: pinyin noi lien S3-C */
      if (k === "use" && useSpiral231(newCards[j][k], oldCards[j][k])) want = newCards[j][k]; /* SUA 07/12 v286: use them cau On xoan oc v231 */
      if (k === "use" && useL14_231(newCards[j][k], oldCards[j][k])) want = newCards[j][k]; /* SUA 09/12 v287 F-C L14: use them ghi chu "Phân biệt: " (年 27[10], 公斤 31[12], 袋子 31[14]) */
      if (k === "vi" && viCondensed231(newCards[j][k], want)) want = newCards[j][k]; /* SUA 07/12 v286: vi rut gon gloss lap L14 (G5-C S3-01) */
      if (k === "col" && COL_FIX231[t.idx + ":" + j]) want = COL_FIX231[t.idx + ":" + j]; /* SUA 07/12 v286: col B4a S2 le */
      if (k === "ex" && EX_FIX231[t.idx + ":" + j]) want = EX_FIX231[t.idx + ":" + j]; /* SUA 07/12 v286: ex B4a S2-13/S2-20 */
      if (k === "exv" && EXV_FIX231[t.idx + ":" + j]) want = EXV_FIX231[t.idx + ":" + j]; /* SUA 07/12 v286: exv B4a S2 le */
      if (JSON.stringify(normPunct(newCards[j][k])) !== JSON.stringify(normPunct(want))) changedOld.push(t.idx + "[" + j + "]." + k);
    });
  }
  for (let k = 0; k < nN; k++) {
    const want = N_IN_TARGET[String(t.idx)][k];
    const newPos = fileCount + (20 - t.n) + v243n + k;
    const got = newCards[newPos];
    const oldN = oldCards[fileCount + k];
    if (!got || got.han !== want) changedOld.push(t.idx + ": N-card " + want + " khong o vi tri moi " + newPos + " (got " + (got && got.han) + ")");
    else ["pinyin", "vi", "col", "ex", "exv", "use", "err"].forEach(f => {
      if ((f === "use" || f === "err") && V301_FIX_V231[t.idx + ":" + newPos + ":" + f] === got[f]) return; /* SUA 14/12 v301 WR-ZH: chi chap nhan use/err dung gia tri writer jsonl (V301_FIX_V231) */
      if ((f === "use" || f === "err") && V316_FIX_V231[t.idx + ":" + newPos + ":" + f] === got[f]) return; /* SUA 25/12 v317 GĐ2: + V317_FIX_V231 */
      if ((f === "use" || f === "err") && V317_FIX_V231[t.idx + ":" + newPos + ":" + f] === got[f]) return; /* SUA 24/12 v316 WR-ZH: chi chap nhan use/err dung gia tri writer jsonl (V316_FIX_V231) */
      if (JSON.stringify(normPunct(got[f])) !== JSON.stringify(normPunct(oldN[f]))) changedOld.push(t.idx + ": N-card " + want + "." + f + " doi");
    });
  }
});
check("D1 the trong file cua 50 bo lap giu nguyen 100% (han + pinyin/vi/col/ex/exv/use/err) (SUA 29/12 v327: +1 diff da duyet — 100[10].vi 粉丝 gop vi HSK7; SUA 25/12 v318 GA-fix: +4 diff da duyet — 40[8].vi 位置, 98[7].pinyin+vi 薪水, 147[2].vi 学生: thanh nhe GF 0025-2021, do bang probe_v231.js; 147[2] vi cu da L14-normalized) (SUA 05/12 v284 L14: 3 the gop vi — 27[11] 小时, 29[1] 菜, 29[2] 饱, chuan hoa vi theo l14_edits.json); SUA 06/12 v285: v285-017: 3 the N (27 半, 29 杯, 37 东) chi doi dau cau .exv (。->.), da chuan hoa dau cau truoc khi so (SUA 07/12 v286: chap nhan 27[8].use them cau On xoan oc v231 + 27[11].vi/29[2].vi G5-C S3-01 rut gon vi lap L14 ve 1 nghia) (SUA 09/12 v287 F-C L14: chap nhan 3 the them ghi chu \"Phân biệt: \" vao use — 年 27[10], 公斤 31[12], 袋子 31[14], qua useL14_231) (SUA 14/12 v301 WR-ZH: chap nhan 306 diff use/err dung gia tri writer jsonl — 153 the, V301_FIX_V231) (SUA 24/12 v316: + V316_FIX_V231, 844 gia tri use/err WR-ZH dien moi (use 353 + err 491) o 422 the, 42 bo; 844/844 khop edits writer, khop GA run 51525169044 — log GA chi in 3 muc dau cua danh sach) (SUA 25/12 v317 GĐ2: + V317_FIX_V231, 85 gia tri use GĐ2 o 85 the / 28 bo, doi chieu fix 85/85)", changedOld.length === 0, changedOld.slice(0, 3).join("; "));

/* (E) Khong trung han trong bo. */
let dupSets = [];
zv.forEach((s, i) => {
  const seen = new Set();
  (s.cards || []).forEach(c => { if (seen.has(c.han)) dupSets.push(i + ":" + c.han); seen.add(c.han); });
});
/* SUA 29/12 v327: 10 cap da am HSK7 cho phep trung han trong cung bo (DUOYIN_DUP.HSK7, da pin o test_v216_dedup_hsk15.js — ca 10 cap deu trung trong cung bo, do that bang probe jsdom tren nhap). */
const V327_DUP_OK = new Set(["456:大意", "457:担", "466:缝", "478:晃", "498:麻", "498:码", "499:闷", "503:拧", "509:呛", "553:制服"]);
const dupBad = dupSets.filter(d => !V327_DUP_OK.has(d));
check("E1 khong trung han trong bat ky bo nao (SUA 29/12 v327: tru 10 cap da am HSK7 cho phep 456:大意, 457:担, 466:缝, 478:晃, 498:麻, 498:码, 499:闷, 503:拧, 509:呛, 553:制服)", dupBad.length === 0 && dupSets.filter(d => V327_DUP_OK.has(d)).length === 10, dupBad.slice(0, 3).join("; "));

/* (F) Migration tien trinh hoc vien: 5 the khoi N dich vi tri trong 3 bo. */
check("F0 ham migrateZhFill231 ton tai", typeof w.migrateZhFill231 === "function");
(function () {
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sameObj(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  const mig = w.migrateZhFill231;
  // F1: zhPos — chi dich khi pos >= fileCount cua bo dich.
  const s1 = { zhPos: { "zhvocab:27": 15, "zhvocab:29": 6, "zhvocab:37": 16, "zhvocab:28": 5, "zhvocab:27x": 9 } };
  mig(s1);
  check("F1 zhPos: 27:15->18, 29:6->19, 37:16->19, bo khac giu nguyen",
    sameObj(s1.zhPos, { "zhvocab:27": 18, "zhvocab:29": 19, "zhvocab:37": 19, "zhvocab:28": 5, "zhvocab:27x": 9 }) && s1.zhFill231Done === true, JSON.stringify(s1.zhPos));
  // F2: zhHard the thuong + h.idx.
  const s2 = { zhHard: { "zhvocab:27:15": { idx: 15, setKey: "zhvocab:27" }, "zhvocab:29:6": { idx: 6 }, "zhvocab:27:3": { idx: 3 }, "zhvocab:37:16": { idx: 16 } } };
  mig(s2);
  check("F2 zhHard the thuong dich dung + h.idx doi theo",
    s2.zhHard["zhvocab:27:18"] && s2.zhHard["zhvocab:27:18"].idx === 18 &&
    s2.zhHard["zhvocab:29:19"] && s2.zhHard["zhvocab:29:19"].idx === 19 &&
    s2.zhHard["zhvocab:27:3"] && s2.zhHard["zhvocab:27:3"].idx === 3 &&
    s2.zhHard["zhvocab:37:19"] && s2.zhHard["zhvocab:37:19"].idx === 19 &&
    !s2.zhHard["zhvocab:27:15"] && !s2.zhHard["zhvocab:29:6"], JSON.stringify(Object.keys(s2.zhHard)));
  // F3: mems.
  const s3 = { mems: { "s27:15": "a", "s29:6": "b", "s37:16": "c", "s27:2": "d", "s28:9": "e" } };
  mig(s3);
  check("F3 mems dich dung", sameObj(s3.mems, { "s27:18": "a", "s29:19": "b", "s37:19": "c", "s27:2": "d", "s28:9": "e" }), JSON.stringify(s3.mems));
  // F4: zhSkipped.
  const s4 = { zhSkipped: ["zhvocab:27:15", "zhvocab:29:6", "zhvocab:37:14", "zhvocab:28:1"] };
  mig(s4);
  check("F4 zhSkipped dich dung (37:14 < 15 giu nguyen)", sameObj(s4.zhSkipped, ["zhvocab:27:18", "zhvocab:29:19", "zhvocab:37:14", "zhvocab:28:1"]), JSON.stringify(s4.zhSkipped));
  // F5: quiz Multi qi = pos*10+k.
  const s5 = { zhHard: { "quiz:zhVocabMulti:zhvocab:27:153": { qi: 153 }, "quiz:zhVocabMulti:zhvocab:29:62": { qi: 62 }, "quiz:zhVocabMulti:zhvocab:27:33": { qi: 33 }, "quiz:zhVocabMulti:zhvocab:28:151": { qi: 151 } } };
  mig(s5);
  check("F5 quiz Multi qi dich theo pos (27:153->183, 29:62->192, 27:33 giu, 28 giu) + h.qi doi theo",
    s5.zhHard["quiz:zhVocabMulti:zhvocab:27:183"] && s5.zhHard["quiz:zhVocabMulti:zhvocab:27:183"].qi === 183 &&
    s5.zhHard["quiz:zhVocabMulti:zhvocab:29:192"] && s5.zhHard["quiz:zhVocabMulti:zhvocab:29:192"].qi === 192 &&
    s5.zhHard["quiz:zhVocabMulti:zhvocab:27:33"] && s5.zhHard["quiz:zhVocabMulti:zhvocab:28:151"], JSON.stringify(Object.keys(s5.zhHard)));
  // F6: zhFace key khong doi (qi la chi so cau hoi trong bai da tron, khong phai vi tri the).
  const s6 = { zhHard: { "quiz:zhFace:zhvocab:27:5": { qi: 5 } } };
  mig(s6);
  check("F6 quiz zhFace key giu nguyen", !!s6.zhHard["quiz:zhFace:zhvocab:27:5"], JSON.stringify(Object.keys(s6.zhHard)));
  // F7: goi lan 2 la no-op (co zhFill231Done).
  const s7 = { zhPos: { "zhvocab:27": 18 }, zhFill231Done: true };
  mig(s7);
  check("F7 goi lan 2 khong dich them", s7.zhPos["zhvocab:27"] === 18, JSON.stringify(s7.zhPos));
})();

/* (F8-F13) SUA 04/12 v280: migration migrateZhFill280 — chuyen 迟到 HSK4->HSK3
   (122:17 -> 33:25, 147:18 -> 61:23; the sau dich -1: bo 122 nguong 18, bo 147
   nguong 19). Seed state cu (pos truoc khi chuyen), chay migration, assert pos
   sau dung; goi lan 2 khong dich them (co zhFill280Done). */
check("F8 ham migrateZhFill280 ton tai", typeof w.migrateZhFill280 === "function");
(function () {
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sameObj(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  const mig = w.migrateZhFill280;
  // F9: zhPos — chi SHIFT, khong MOVE (pos 17 o bo 122 / pos 18 o bo 147 giu nguyen:
  // the ke tiep sau khi xoa chinh la the cu pos 18/19; bo 33/61 append cuoi).
  const s9a = { zhPos: { "zhvocab:122": 18, "zhvocab:147": 19, "zhvocab:33": 25, "zhvocab:61": 23, "zhvocab:100": 5 } };
  mig(s9a);
  const s9b = { zhPos: { "zhvocab:122": 17, "zhvocab:147": 18 } };
  mig(s9b);
  check("F9 zhPos: 122:18->17, 147:19->18, 122:17/147:18 giu nguyen, bo khac giu nguyen + co zhFill280Done",
    sameObj(s9a.zhPos, { "zhvocab:122": 17, "zhvocab:147": 18, "zhvocab:33": 25, "zhvocab:61": 23, "zhvocab:100": 5 }) && s9a.zhFill280Done === true
    && s9b.zhPos["zhvocab:122"] === 17 && s9b.zhPos["zhvocab:147"] === 18, JSON.stringify(s9a.zhPos) + " / " + JSON.stringify(s9b.zhPos));
  // F10: zhHard the thuong — MOVE 迟到 + SHIFT + h.idx/h.setKey doi theo.
  const s10 = { zhHard: { "zhvocab:122:17": { idx: 17, setKey: "zhvocab:122" }, "zhvocab:147:18": { idx: 18, setKey: "zhvocab:147" }, "zhvocab:122:18": { idx: 18 }, "zhvocab:147:19": { idx: 19 }, "zhvocab:122:16": { idx: 16 }, "zhvocab:33:24": { idx: 24 } } };
  mig(s10);
  check("F10 zhHard: 122:17->33:25, 147:18->61:23, 122:18->122:17, 147:19->147:18, duoi nguong giu nguyen + h.idx/h.setKey doi theo",
    s10.zhHard["zhvocab:33:25"] && s10.zhHard["zhvocab:33:25"].idx === 25 && s10.zhHard["zhvocab:33:25"].setKey === "zhvocab:33" &&
    s10.zhHard["zhvocab:61:23"] && s10.zhHard["zhvocab:61:23"].idx === 23 && s10.zhHard["zhvocab:61:23"].setKey === "zhvocab:61" &&
    s10.zhHard["zhvocab:122:17"] && s10.zhHard["zhvocab:122:17"].idx === 17 &&
    s10.zhHard["zhvocab:147:18"] && s10.zhHard["zhvocab:147:18"].idx === 18 &&
    s10.zhHard["zhvocab:122:16"] && s10.zhHard["zhvocab:122:16"].idx === 16 &&
    s10.zhHard["zhvocab:33:24"] && s10.zhHard["zhvocab:33:24"].idx === 24 &&
    !s10.zhHard["zhvocab:122:18"] && !s10.zhHard["zhvocab:147:19"], JSON.stringify(Object.keys(s10.zhHard)));
  // F11: mems — MOVE + SHIFT.
  const s11 = { mems: { "s122:17": "a", "s147:18": "b", "s122:18": "c", "s147:19": "d", "s122:16": "e", "s33:24": "f" } };
  mig(s11);
  check("F11 mems: s122:17->s33:25, s147:18->s61:23, s122:18->s122:17, s147:19->s147:18, duoi nguong giu nguyen",
    sameObj(s11.mems, { "s33:25": "a", "s61:23": "b", "s122:17": "c", "s147:18": "d", "s122:16": "e", "s33:24": "f" }), JSON.stringify(s11.mems));
  // F12: zhSkipped — MOVE + SHIFT.
  const s12 = { zhSkipped: ["zhvocab:122:17", "zhvocab:147:18", "zhvocab:122:18", "zhvocab:147:19", "zhvocab:122:16", "zhvocab:100:1"] };
  mig(s12);
  check("F12 zhSkipped: 122:17->33:25, 147:18->61:23, 122:18->122:17, 147:19->147:18, duoi nguong/bo khac giu nguyen",
    sameObj(s12.zhSkipped, ["zhvocab:33:25", "zhvocab:61:23", "zhvocab:122:17", "zhvocab:147:18", "zhvocab:122:16", "zhvocab:100:1"]), JSON.stringify(s12.zhSkipped));
  // F13: quiz Multi qi = pos*10+k — MOVE doi ca bo + qi, SHIFT dich qi theo pos;
  // zhFace giu nguyen; goi lan 2 la no-op.
  const s13 = { zhHard: { "quiz:zhVocabMulti:zhvocab:122:173": { qi: 173, lesson: "zhVocabMulti:zhvocab:122" }, "quiz:zhVocabMulti:zhvocab:147:189": { qi: 189, lesson: "zhVocabMulti:zhvocab:147" }, "quiz:zhVocabMulti:zhvocab:122:185": { qi: 185 }, "quiz:zhVocabMulti:zhvocab:147:195": { qi: 195 }, "quiz:zhVocabMulti:zhvocab:122:163": { qi: 163 }, "quiz:zhFace:zhvocab:122:5": { qi: 5 } } };
  mig(s13);
  const ok13 = s13.zhHard["quiz:zhVocabMulti:zhvocab:33:253"] && s13.zhHard["quiz:zhVocabMulti:zhvocab:33:253"].qi === 253 && s13.zhHard["quiz:zhVocabMulti:zhvocab:33:253"].lesson === "zhVocabMulti:zhvocab:33" &&
    s13.zhHard["quiz:zhVocabMulti:zhvocab:61:239"] && s13.zhHard["quiz:zhVocabMulti:zhvocab:61:239"].qi === 239 && s13.zhHard["quiz:zhVocabMulti:zhvocab:61:239"].lesson === "zhVocabMulti:zhvocab:61" &&
    s13.zhHard["quiz:zhVocabMulti:zhvocab:122:175"] && s13.zhHard["quiz:zhVocabMulti:zhvocab:122:175"].qi === 175 &&
    s13.zhHard["quiz:zhVocabMulti:zhvocab:147:185"] && s13.zhHard["quiz:zhVocabMulti:zhvocab:147:185"].qi === 185 &&
    s13.zhHard["quiz:zhVocabMulti:zhvocab:122:163"] && s13.zhHard["quiz:zhFace:zhvocab:122:5"] &&
    !s13.zhHard["quiz:zhVocabMulti:zhvocab:122:173"] && !s13.zhHard["quiz:zhVocabMulti:zhvocab:147:189"];
  mig(s13);
  const keys13 = Object.keys(s13.zhHard).sort().join("|");
  mig(s13);
  check("F13 quiz Multi qi MOVE (122:173->33:253, 147:189->61:239) + SHIFT (122:185->175, 147:195->185) + zhFace giu nguyen + goi lan 2 khong dich them",
    ok13 && Object.keys(s13.zhHard).sort().join("|") === keys13, JSON.stringify(Object.keys(s13.zhHard)));
})();
check("F14 index.html dau noi migrateZhFill280 (loadState + mergeGuest + syncPull + syncPush)",
  htmlSrc.includes("migrateZhFill243(st); migrateZhFill280(st)") &&
  htmlSrc.includes("migrateZhFill280(guest)") && htmlSrc.includes("migrateZhFill280(acc)") &&
  htmlSrc.includes('r.item_key === "zhFill280"') && htmlSrc.includes('row("meta", "zhFill280"'));

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);