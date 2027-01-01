/* Probe v213 DOT D — kiem chung noi dung SAU patch (EN Band 0 +120, HSK6 +200,
   ZH_STROKES +20, TC_SPEAK 11, TP_SPEAK 6) tren BAN COPY.
   Chay: mkdir /tmp/v213_verify_D; copy index.html + content-new.js + content.js +
   config.js + g71_*.js + sw.js vao do; chay patch voi argv tro vao thu muc copy;
   roi chay probe voi cwd=/tmp/v213_verify_D:
     cd /tmp/v213_verify_D && NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node /home/hatch/workspace/ielts-rebuild/test_v213_content.js
   (BASE mac dinh = process.cwd(); co the chi dinh bang PROBE_BASE.)
   Khong day live. Khong sua MEMORY.md / check-list. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || process.cwd();
const htmlSrc = fs.readFileSync(BASE + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/content-new.js", "utf8");
const g71Files = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"];
const g71Src = g71Files.map(function (f) { return fs.readFileSync(BASE + "/" + f, "utf8"); }).join("\n");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
function nonEmpty(v) { return typeof v === "string" && v.trim().length > 0; }

check("Z0 khong co chuoi cam trong content-new.js", contentNewSrc.indexOf("Wav2Vec2") < 0);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
let loadErr = null;
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\nwindow.__CONTENT = CONTENT;");
} catch (e) { loadErr = e; }
check("Z1 load 1 eval (config + content + content-new + inline + g71) khong loi", !loadErr, loadErr ? loadErr.message : "");
if (loadErr) { console.log("\nTONG v213 DOT D: " + pass + " PASS, " + fail + " FAIL"); console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
const C = w.__CONTENT;

/* ---- A. EN Band 0 ---- */
const band0Sets = C.vocab.filter(function (s) { return s.band === "Band 0"; });
const band0Cards = band0Sets.reduce(function (n, s) { return n + (s.cards || []).length; }, 0);
check("A1 EN Band 0 tong ~226 the (46 + 120 + 60 moi v266 E11)", band0Cards >= 224 && band0Cards <= 228, "thuc te=" + band0Cards);
check("A2 EN Band 0 co 8 bo (2 cu + 6 moi)", band0Sets.length === 8, "thuc te=" + band0Sets.length);
const NEW_TOPICS = ["Số đếm 1–20", "Màu sắc", "Gia đình", "Cơ thể", "Đồ ăn và thức uống", "Động vật và ngày trong tuần"];
const newSets = band0Sets.filter(function (s) { return NEW_TOPICS.indexOf(s.topic) >= 0; });
check("A3 6 bo moi Band 0 deu co mat", newSets.length === 6, "tim thay=" + newSets.map(function (s) { return s.topic; }).join(" | "));
check("SUA 31/12 v332: bo Gia dinh 30->31 do +1 the sweet A12; A4 6 bo moi, moi bo dung 30 the (rieng Gia dinh 31 the) (SUA 28/11 v266 E11: 20 -> 30 the)", newSets.length === 6 && newSets.every(function (s) { return s.cards.length === (s.topic === "Gia đình" ? 31 : 30); }),
  newSets.map(function (s) { return s.topic + "=" + s.cards.length; }).join(", "));
check("A5 moi the moi co du 8 truong w/ipa/vi/col/ex/exv/use/err, khong rong",
  newSets.every(function (s) { return s.cards.every(function (c) {
    return ["w", "ipa", "vi", "col", "ex", "exv", "use", "err"].every(function (k) { return nonEmpty(c[k]); });
  }); }));
check("A6 120 the moi khong trung nhau (theo w, khong phan biet hoa/thuong)",
  (function () { const seen = {}; let dup = 0;
    newSets.forEach(function (s) { s.cards.forEach(function (c) { const k = c.w.toLowerCase(); if (seen[k]) dup++; seen[k] = 1; }); });
    return dup === 0; })());
const enTotal = C.vocab.reduce(function (n, s) { return n + (s.cards || []).length; }, 0);
check("SUA 01/01 v335: 13806->13821 do +15 the moi Octanove; SUA 31/12 v332: 13798->13806 do +8 the moi A12 (EN); SUA 30/12 v330: 13.801->13.798 do xoa 3 the programer/programing/phenix (VC-TC); SUA 26/12 v320: 13.800->13.801 do +1 the minster; SUA 25/12 v317 doi chieu: 13785->13800 do +15 the CEFR-J v1.6; A7 tong the EN toan kho = 13.798 (SUA 23/12 v315 F5a: 13.784->13.785 do +1 the recess bo 53; SUA 23/12 W1-G: 13.783 -> 13.784 do +1 the speciality bo 563; SUA 19/12 v308: 8.552 -> 13.783 do Đợt A them 5.231 the CEFR-J; SUA 05/12 v284: 8579->8590 do set 371 +1 shambles, set 421 +10 so thu tu) (SUA 03/12 v276: +903 the 44 bo EN C2 moi; SUA 28/11 v266 E11: +190 the; SUA 20/11 v225: +950 the 48 bo EN C2 moi); SUA 04/12 v280: EN 421/8559->422/8579 (+1 bo so dem v280); SUA 06/12 v285: 8590->8592 do +2 the billion/one million bo 421 (v285-012/EN-NEW-03); SUA 07/12 v286: 8592->8532 (dedup buoc 3/4b; do lai runtime census 07/12: EN 8.532 the)", enTotal === 13821, "thuc te=" + enTotal);

/* ---- B. HSK6 ---- */
const hsk6Sets = C.zhVocab.filter(function (s) { return s.hsk === "HSK6"; });
const hsk6Cards = hsk6Sets.reduce(function (n, s) { return n + (s.cards || []).length; }, 0);
check("SUA 31/12 v332: HSK6 2688->2718 do +30 the moi A12 (HSK6); SUA 31/12 v331: HSK6 2684->2688 (+4 the moi diem 5); SUA 30/12 v328: HSK6 2683->2684 (+1 the 暴发 vao bo Y tế 3); B1 HSK6 tong 2.688 the (2.618 cu + 65 the L6 v243) (SUA 23/11 v243; SUA v214; SUA v215 (a))", hsk6Cards === 2718, "thuc te=" + hsk6Cards); /* SUA 19/11 v224: HSK6 2160 -> 2611 the (+451 the HSK6 moi) */
check("B2 HSK6 co 132 bo (90 cu + 10 D + 8 moi (b) + 23 moi v224 + 1 moi v227) (SUA v214)", hsk6Sets.length === 132, "thuc te=" + hsk6Sets.length); /* SUA 19/11 v224: HSK6 108 -> 131 bo (+23 bo HSK6 moi) */
const NEW_HSK6_TOPICS = ["HSK6 — Thành ngữ kinh điển (1)", "HSK6 — Thành ngữ kinh điển (2)", "HSK6 — Từ ngữ hành chính trang trọng", "HSK6 — Kinh tế số và công nghệ mới", "HSK6 — Môi trường và phát triển xanh", "HSK6 — Y tế và sức khỏe cộng đồng", "HSK6 — Pháp luật và tư pháp", "HSK6 — Giáo dục và nghiên cứu học thuật", "HSK6 — Văn hóa và đời sống đương đại", "HSK6 — Cảm xúc và tâm lý nâng cao"];
const newHsk6 = hsk6Sets.filter(function (s) { return NEW_HSK6_TOPICS.indexOf(s.topic) >= 0; });
check("B3 10 bo moi HSK6 deu co mat", newHsk6.length === 10, "tim thay=" + newHsk6.length);
const EXPECT_HSK6_NEW = [21, 20, 20, 20, 20, 30, 22, 24, 20, 23]; /* SUA 31/12 v332: [0] 20->21 do +白头偕老 A12 vao bo Thanh ngu kinh dien (1) (set 239); SUA 23/11 v243: 4/10 bo nhan them the doi chieu nghia GF (+10/+2/+4/+3 = 19 the) */
check("B4 10 bo moi, dung so the theo EXPECT_HSK6_NEW", newHsk6.length === 10 && newHsk6.every(function (s, i) { return s.cards.length === EXPECT_HSK6_NEW[i]; }),
  newHsk6.map(function (s) { return s.cards.length; }).join(","));
check("B5 moi the HSK6 moi co du 6 truong han/pinyin/vi/col/ex/exv, khong rong",
  newHsk6.every(function (s) { return s.cards.every(function (c) {
    return ["han", "pinyin", "vi", "col", "ex", "exv"].every(function (k) { return nonEmpty(c[k]); });
  }); }));
const oldHsk6Han = {}; const newHsk6Han = {};
hsk6Sets.forEach(function (st) { st.cards.forEach(function (c) {
  if (NEW_HSK6_TOPICS.indexOf(st.topic) >= 0) newHsk6Han[c.han] = 1; else oldHsk6Han[c.han] = 1; }); });
const overlap = Object.keys(newHsk6Han).filter(function (h) { return oldHsk6Han[h]; });
check("B6 0 trung han: 200 the moi khong trung voi 1.800 the HSK6 cu", overlap.length === 0, "trung=" + overlap.join(","));
check("SUA 31/12 v332: 219->220 do +白头偕老 A12 vao bo moi (han moi het); B6b 220 the moi noi bo khong trung nhau (200 dot D + 19 the v243 + 1 the v332, han moi het)", Object.keys(newHsk6Han).length === 220, "khac nhau=" + Object.keys(newHsk6Han).length); /* SUA 23/11 v243 */
check("SUA 31/12 v332: +29 han rieng moi tu 44 the A12 vao bo cu, 2464->2493; SUA 31/12 v331: +4 han moi 制瓷/陶工/瓷土/贵校, 2460->2464; B6c (ghi nhan) HSK6 ngoai khoi D: 2.493 han rieng (2.414 cu + 45 han moi tu the v243 + 29 han moi A12) — trung noi bo da don sach o v214 (SUA 23/11 v243; SUA v214; SUA v215 (a))",
  Object.keys(oldHsk6Han).length === 2493, "han ngoai-D khac nhau=" + Object.keys(oldHsk6Han).length); /* SUA 19/11 v224: HSK6 ngoai-D 1960 -> 2411 han rieng (+451 the HSK6 moi) */
const zhTotal = C.zhVocab.reduce(function (n, s) { return n + (s.cards || []).length; }, 0);
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); B7 tong the ZH toan kho = 8.802 + 842 + 2 = 14.346 (SUA 19/12 v308: 9.649 -> 9.650 do Đợt A them 1 the; SUA 23/11 v243: +842 the doi chieu nghia GF; SUA 21/11 v231: +266 the lap; SUA v214; SUA v215 (a): +190; SUA v216 (1): dedup HSK1-5 -796 the; SUA 18/11 v219: +280 the HSK1 moi; SUA 19/11 v220: +528 the HSK2 moi; SUA 19/11 v221: +675 the HSK3 moi; SUA 19/11 v223: +844 the HSK5 moi; SUA 19/11 v224: +451 the HSK6 moi); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", zhTotal === 14400, "thuc te=" + zhTotal); /* SUA 19/11 v224: 8045 -> 8496 the (+451 the HSK6 moi); SUA 19/11 v223: 7201 -> 8045 the (+844 the HSK5 moi); SUA 19/11 v222: 6479 -> 7201 the (+722 the HSK4 moi) */ /* SUA 29/12 v327: HSK7 */

/* ---- C. ZH_STROKES ---- */
const strokes = w.ZH_STROKES;
check("SUA 30/12 v328: 2120->3076 (+956 so do net); SUA 26/12 v320: 2115->2120 do +5 muc net S2-1/S2-3; C1 ZH_STROKES 2120 (50 -> 368 v214 + 2 chu 是/呢 v215 (b) + 69 chu HSK1 con thieu v219) (SUA v214: +318 chu HSK1 con thieu; SUA v215 (b): +2; SUA 18/11 v219: +69 muc net; SUA 21/11 v229: 439 -> 2115, +1676 chu)", strokes.length === 3076, "thuc te=" + strokes.length);
const NEW_HAN = ["日", "月", "山", "川", "田", "口", "目", "耳", "手", "足", "心", "木", "土", "竹", "大", "下", "中", "王", "白", "石"];
const newStrokes = strokes.filter(function (s) { return NEW_HAN.indexOf(s.han) >= 0; });
check("C2 du 20 chu moi trong ZH_STROKES", newStrokes.length === 20, "tim thay=" + newStrokes.map(function (s) { return s.han; }).join(""));
const ALLOWED = ["撇", "捺", "横", "竖", "点", "提", "横折", "横钩", "竖钩", "斜钩", "卧钩", "横折钩", "竖弯钩", "撇点", "横撇", "撇折", "竖折折钩", "竖折", "竖提", "横折提", "横折弯钩", "横折折撇", "竖折撇"];
check("C3 moi muc moi: st.length === d.length", newStrokes.every(function (s) { return s.st.length === s.d.length; }),
  newStrokes.filter(function (s) { return s.st.length !== s.d.length; }).map(function (s) { return s.han; }).join(",") || "ok");
check("C4 moi muc moi: st chi chua ten net hop le", newStrokes.every(function (s) { return s.st.every(function (n) { return ALLOWED.indexOf(n) >= 0; }); }));
check("C5 moi muc moi: du truong han/py/vi/src, khong rong", newStrokes.every(function (s) {
  return nonEmpty(s.han) && nonEmpty(s.py) && nonEmpty(s.vi) && nonEmpty(s.src);
}));

/* ---- D. TC_SPEAK_MOCK + TP_SPEAK_MOCK ---- */
/* LUY Y: TC_SPEAK (8 bai hoi thoai v127) va TP_SPEAK (16 bai v136) DA CO trong file,
   renderer index.html doc .title — dot nay KHONG ghi de, dung ten _MOCK cho du lieu thi that. */
check("D0 bai hoc Noi cu con nguyen: TC_SPEAK 18 bai + TP_SPEAK 20 bai, van co title (SUA 19/12 v308: TC_SPEAK 12 -> 18 do Đợt A them 6 bai Noi TC)",
  Array.isArray(w.TC_SPEAK) && w.TC_SPEAK.length === 18 && nonEmpty(w.TC_SPEAK[0].title) &&
  Array.isArray(w.TP_SPEAK) && w.TP_SPEAK.length === 20 && nonEmpty(w.TP_SPEAK[0].title),
  "TC=" + (w.TC_SPEAK && w.TC_SPEAK.length) + " TP=" + (w.TP_SPEAK && w.TP_SPEAK.length));
const tc = w.TC_SPEAK_MOCK, tp = w.TP_SPEAK_MOCK;
check("D1 TC_SPEAK_MOCK.length = 11", Array.isArray(tc) && tc.length === 11, "thuc te=" + (tc && tc.length));
check("D2 TP_SPEAK_MOCK.length = 6", Array.isArray(tp) && tp.length === 6, "thuc te=" + (tp && tp.length));
/* v217 (18/11): pin D3 cap nhat theo bang ETS dung — Q3-4 prep 45/speak 30 (ban cu
   dao nguoc 30/45), Q8-10 prep 3/cau + infoSecs 45 o Q8 + twice o Q10, Q11 prep 45.
   SUA 28/11 v264: bo muc propose Q10 (30/60) + them muc mo ta tranh Q4 (45/30);
   TC_TIME moi, infoSecs o i=7, twice o i=9. */
const TC_TIME = [[45, 45], [45, 45], [45, 30], [45, 30], [3, 15], [3, 15], [3, 30], [3, 15], [3, 15], [3, 30], [45, 60]];
check("D3 moi muc TC_SPEAK_MOCK co du kind/no/en/vi/prep/speak, thoi gian dung chuan ETS",
  Array.isArray(tc) && tc.length === 11 && tc.every(function (it, i) {
    return nonEmpty(it.kind) && it.no === i + 1 && nonEmpty(it.en) && nonEmpty(it.vi)
      && it.prep === TC_TIME[i][0] && it.speak === TC_TIME[i][1]
      && (i !== 7 || it.infoSecs === 45) && (i !== 9 || it.twice === true);
  }), tc ? tc.map(function (it) { return it.no + ":" + it.prep + "/" + it.speak; }).join(" ") : "thieu");
check("D4 TC_SPEAK_MOCK: 2 doc to + 2 mo ta tranh (co sitEn, ghi dang chuyen the) + 3 tra loi + 3 theo thong tin + 1 neu y kien (SUA 28/11 v264: mo ta 1->2, bo de xuat)",
  Array.isArray(tc) && tc.length === 11 &&
  tc.filter(function (it) { return it.kind === "readaloud"; }).length === 2 &&
  tc.filter(function (it) { return it.kind === "describe"; }).length === 2 &&
  tc.filter(function (it) { return it.kind === "describe"; }).every(function (it) { return nonEmpty(it.sitEn) && it.sitVi.indexOf("chuyển thể") >= 0; }) &&
  tc.filter(function (it) { return it.kind === "answer"; }).length === 3 &&
  tc.filter(function (it) { return it.kind === "info"; }).length === 3 &&
  tc.filter(function (it) { return it.kind === "propose"; }).length === 0 &&
  tc.filter(function (it) { return it.kind === "question"; }).length === 1);
const TP_TIME = [[20, 30], [30, 40], [40, 60], [40, 60], [70, 80], [70, 80]];
check("D5 moi muc TP_SPEAK_MOCK co du kind/no/w/rom/vi/prep/speak, thoi gian dung chuan NIKL",
  Array.isArray(tp) && tp.length === 6 && tp.every(function (it, i) {
    return nonEmpty(it.kind) && it.no === i + 1 && nonEmpty(it.w) && nonEmpty(it.rom) && nonEmpty(it.vi)
      && it.prep === TP_TIME[i][0] && it.speak === TP_TIME[i][1];
  }), tp ? tp.map(function (it) { return it.no + ":" + it.prep + "/" + it.speak; }).join(" ") : "thieu");
check("D6 TP_SPEAK_MOCK: nhiem vu tranh (2,3,5) co mo ta bang chu, ghi dang chuyen the",
  Array.isArray(tp) && tp.length === 6 &&
  [1, 2, 4].every(function (i) { return nonEmpty(tp[i].sitKo) && nonEmpty(tp[i].sitRom) && tp[i].sitVi.indexOf("chuyển thể") >= 0; }));
check("D7 TP_SPEAK_MOCK phien am RR: khong ghi am cang sai chuan (kiem tra mau 학교 khong xuat hien dang 'hakkyo')",
  Array.isArray(tp) && tp.every(function (it) { return (it.rom || "").indexOf("hakkyo") < 0 && (it.sitRom || "").indexOf("hakkyo") < 0; }));

console.log("\nTONG v213 DOT D: " + pass + " PASS, " + fail + " FAIL");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
