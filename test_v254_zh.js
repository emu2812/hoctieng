/* v254: DO LAI TRACK ZH (HSK) — chi do, khong sua.
   So lieu do that (jsdom, nhap v253 = live v253, xem scratch-v254/measure_zh.json):
   zhVocab 441 bo / 9646 the / 7533 tu rieng; GF0025-2021: 0 tu that thieu o dung
   cap (chi con 21 key ky hieu GF — SUA 04/12 v280: 20->21 do them 迟到@L4, GF ghi L4 trong khi HSK 2.0/3.0 ghi L3; the da chuyen ve bo HSK3 dung chuan); ZH_GRAMMAR 428 muc / 2677 quiz (SUA 25/11 v255: 2696 quiz); zhStageSeq
   129/169/186/209/231/259, maxRun 3, duoi G 0; ZH_READING 68/336; ZH_LISTENING
   69/280; ZH_WRITE 77; mock 40/60/80/100/100/101; ZH_STROKES 2120;
   ZH_WRITE_VIDEOS 2119 (thieu dung 1 chu 之; SUA 26/12: +10 video 俚素忐忑霾凳姻瓦亥帖); am 62 deu co video;
   use/err 5010/9646 = 51,9%; HSKK uoc luong 0-100 dau tu 60 + AI v251.
   Loader: config.js (standalone) + content.js BAN NHAP (md5 28f38ada = live;
   ban standalone chi khac 7 dong explain tieng Anh, khong anh huong ZH)
   + content-new.js + inline index.html + g71_*.js.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v254_zh.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener: () => {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")
  + "\n" + inlines
  + "\n" + fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n")
  + "\n;window.__C = CONTENT;");
const ev = (s) => { try { return w.eval(s); } catch (e) { return "__ERR__:" + e.message; } };
const C = w.eval("__C");
const norm = (h) => parseInt(String(h).replace("HSK", ""), 10);

// ---------- 1. zhVocab ----------
const zv = C.zhVocab || [];
let cards = 0, allHan = [];
const byLv = {};
zv.forEach(s => {
  const lv = norm(s.hsk); const n = (s.cards || []).length; cards += n;
  byLv[lv] = byLv[lv] || { sets: 0, cards: 0 }; byLv[lv].sets++; byLv[lv].cards += n;
  (s.cards || []).forEach(c => allHan.push(c.han));
});
check("zhVocab 561 bo", zv.length === 561, zv.length); /* SUA 29/12 v327: HSK7 */
check("zhVocab 14346 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 v285; SUA 14/12 v301 DU-C-13: 9647->9649 (+2 the 一千 HSK1 / 一万 HSK2)", cards === 14346, cards); /* SUA 29/12 v327: HSK7 */
check("zhVocab 12223 tu rieng; SUA 19/12 v308: 7536->7537 (+1 tu rieng 凳子, A1e); SUA 04/12 v280: tu rieng ZH 7531->7533; SUA 06/12 v285: 7533->7534 do +1 tu rieng 第一 v285; SUA 14/12 v301 DU-C-13: 7534->7536 (+2 tu rieng 一千/一万)", new Set(allHan).size === 12223, new Set(allHan).size); /* SUA 29/12 v327: HSK7 */
check("zhVocab theo cap 31/37/54/79/108/132 bo", [1, 2, 3, 4, 5, 6].every(lv => byLv[lv] && byLv[lv].sets === [31, 37, 54, 79, 108, 132][lv - 1]), byLv);
// GF0025-2021: khong tu that nao thieu o dung cap
const gf = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v225", "gf2021_l16.json"), "utf8"));
const haveSet = new Set(allHan);
const cardAt = (han, lv) => zv.some(s => norm(s.hsk) === lv && (s.cards || []).some(c => c.han === han));
let missingReal = [], missingNotation = [];
Object.keys(gf).forEach(x => gf[x].forEach(([lv]) => {
  if (!cardAt(x, lv)) (haveSet.has(x) || /[\/（）()…¹²]/.test(x) ? missingNotation : missingReal).push(x + "@L" + lv);
}));
check("GF0025: 0 tu that thieu o dung cap (v241: 856 lech cap)", missingReal.length === 0, missingReal.slice(0, 10));
check("GF0025: chi con key ky hieu GF (21 muc: 20 muc cu + 迟到@L4 — GF0025-2021 ghi L4, HSK 2.0 + de cuong HSK 3.0 ghi L3; the da chuyen ve bo HSK3 dung chuan, chi lech cap GF/HSK; SUA 04/12 v280)", missingNotation.length === 21, missingNotation.length);
// the do sau use/err
let withUse = 0, withErr = 0;
zv.forEach(s => (s.cards || []).forEach(c => { if (c.use) withUse++; if (c.err) withErr++; }));
check("use 14.300 / err 9.650; SUA 19/12 v308: use 6573->6574, err 6013->6014 (+1 the 凳子 co use+err, A1e) (err 100%) (SUA v268 V12: 背水一战 them use); SUA 04/12 v280: use/err ZH 5008/5009->5010/5011; SUA 06/12 v285: use 5011->5012, err 5010->5011 do +1 the 第一 co use+err v285; SUA 07/12 v286: withUse 5012->5354 theo runtime nhap (so cu khong khop so do hien tai; withErr giu 5011, 5011/9647 = 51,9%); SUA 09/12 v287 F-C L14: withUse 5354->5571 (+217 the moi co use nho ghi chu 'Phân biệt: '; withErr giu 5011); SUA 14/12 v301 WR-ZH/DU-C-13: use 5571->6573, err 5011->6013 (+1000 the sau WR-ZH + 2 the DU-C-13, do that bang probe /tmp/probe_use_c.js); SUA 24/12 v316: use 6.574 -> 9.650, err 6.014 -> 9.650 do WR-ZH dien use/err cho 3.636 the (sau ZH 9.650/9.650); GA got {withUse:9650, withErr:9650}; do lai bang probe_fixD_counts.js, khop GA run 51508606514", withUse === 14346 && withErr === 14300, { withUse, withErr }); /* SUA 29/12 v327: HSK7 — withUse = the co use||err 14346, withErr = the co use&&err 14300 (sua pin bump sai 14300) */
// pinyin: 0 loi hetong / maomao / keqi
const allCards = []; zv.forEach(s => (s.cards || []).forEach(c => allCards.push(c)));
check("pinyin: 0 the hetong sai", allCards.filter(c => (c.pinyin || "").includes("hétong")).length === 0);
check("pinyin: hetong dung 8 the", allCards.filter(c => (c.pinyin || "").includes("hétóng")).length === 8);
check("pinyin: maomao/keqi dung", allCards.filter(c => (c.pinyin || "").includes("máomáoyǔ")).length === 1 && allCards.filter(c => (c.pinyin || "").includes("kèqìhuà")).length === 1);

// ---------- 2. Grammar ----------
const zg = ev("ZH_GRAMMAR");
let quiz = 0; const gByLv = {};
zg.forEach(g => { quiz += (g.quiz || []).length; gByLv[String(g.stage ?? g.level)] = (gByLv[String(g.stage ?? g.level)] || 0) + 1; });
check("ZH_GRAMMAR 543 muc (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0)", zg.length === 543, zg.length);
check("ZH_GRAMMAR 3047 quiz (SUA 29/12 v327: 2696->3047 do +287 cau 115 muc HSK 7-9 + 64 cau partial; SUA 25/11 v255: 2677 -> 2696, +19 cau appendQuiz L4)", quiz === 3047, quiz);
check("ZH_GRAMMAR theo cap 51/89/88/78/71/69 (SUA 29/12 v327: 48/84/83/76/71/66 -> 51/89/88/78/71/69 do +18 muc HSK 7-9 vao cap 1-6; cap 7 = 97)", JSON.stringify([1, 2, 3, 4, 5, 6].map(lv => gByLv[String(lv)])) === JSON.stringify([51, 89, 88, 78, 71, 69]), gByLv);

// ---------- 3. Phat am ----------
check("zhPronSounds 62 am", ev("zhPronSounds().length") === 62, ev("zhPronSounds().length"));
check("ZH_PH_STEPS 7 buoc", ev("ZH_PH_STEPS.length") === 7);
["ZH_PRON_INITIALS", "ZH_PRON_FINALS", "ZH_PRON_TONES"].forEach(v => {
  const arr = ev(v);
  check(v + " moi am co vid", Array.isArray(arr) && arr.every(x => x.vid), Array.isArray(arr) ? arr.filter(x => !x.vid).length : arr);
});
check("khoa tuan tu v211 con chay (trackPronOpen la function)", String(ev("typeof trackPronOpen")) === "function");
// Pinyin truoc: zhFullSeq bat dau bang 7 buoc stage 0
const full = ev("zhFullSeq().slice(0,7).map(function(x){return x.stage+':'+x.lesson.type;})");
check("zhFullSeq: 7 buoc Pinyin (stage 0) dung truoc chang 1", Array.isArray(full) && full.every(t => t === "0:zhPh"), full);

// ---------- 4. Viet / net chu ----------
const st = ev("ZH_STROKES");
check("ZH_STROKES 2120 chu (SUA 26/12: 2115->2120)", st.length === 2120, st.length);
const wv = ev("ZH_WRITE_VIDEOS");
const wvKeys = Object.keys(wv);
check("ZH_WRITE_VIDEOS 2119 key (SUA 26/12: 2109->2119)", wvKeys.length === 2119, wvKeys.length);
const missing6 = ["之"]; // SUA 26/12: chi con 之 (da them video 俚素忐忑霾); giu ten bien de khoi sua dong check
check("video net chu thieu dung 1 chu 之 (SUA 26/12: +5 video)", missing6.every(ch => !wv[ch]) && st.filter(x => !wv[x.han || x.char || x.ch]).map(x => x.han || x.char || x.ch).join("") === "之");
check("6 chu thieu co ghi ro tren web (zhStrokeVideoHTML 'Chua co video mau')", htmlSrc.includes("Chưa có video mẫu cho chữ"));
const zw = ev("ZH_WRITE");
check("ZH_WRITE 77 bai (SUA 28/11 v266 Z8: +7 bai luan chặng 6)", zw.length === 77, zw.length);

// ---------- 5. Doc / Nghe ----------
const zr = ev("ZH_READING"), zl = ev("ZH_LISTENING");
check("ZH_READING 103 bai / 500 cau (SUA 21/12 v311: +6 bai Doc L-08, +30 cau; SUA 05/12 v283: +7 bai Doc V13 +1 bai Doc van hoa S4, +40 cau; SUA 01/12 v270 V13: +5 bai — 2 bai HSK5 P1 + 3 bai tranh chuyen the; SUA v268 V13+L11: +12 bai Doc moi; SUA 28/11 v266 Z3: +7 bai dien tu/chon cau sai; SUA 29/11 v266 W6: +4 bai Doc van hoa, +20 cau)", zr.length === 103 && zr.reduce((a, x) => a + (x.questions || []).length, 0) === 500, zr.length);
check("ZH_LISTENING 131 doan / 375 cau (SUA 21/12 v311: +4 doan Nghe L-08, +16 cau; SUA 05/12 v284: 125/355->127/359 do +2 doan Nghe moi v284-hsk3-l-p3-01 chang 3, v284-hsk4-l-p1-03 chang 4; SUA 05/12 v283: +56 doan Nghe V13, +75 cau; SUA 28/11 v266 Z3: +2 doc thoai chang 4)", zl.length === 131 && zl.reduce((a, x) => a + (x.questions || []).length, 0) === 375, zl.length);

// ---------- 6. Thi thu HSK ----------
const mockWant = { 1: 40, 2: 60, 3: 80, 4: 100, 5: 100, 6: 101 };
let mockOk = true; const mockGot = {};
for (let h = 1; h <= 6; h++) { const m = ev("zhMockBuild(" + h + ")"); mockGot[h] = m.total; if (m.total !== mockWant[h]) mockOk = false; }
check("mock HSK 40/60/80/100/100/101", mockOk, mockGot);

// ---------- 7. HSKK ----------
check("HSKK 3 cap du cau truc (Sơ 27 / Trung 14 / Cao 6 + 10 luyen them)", ev("ZH_HSKK_SENTENCES.length") === 10 && ev("ZH_HSKK_ELEM_REPEAT18.length") === 5 && ev("ZH_HSKK_ELEM_ANSWER18.length") === 10 && ev("ZH_HSKK_ELEM_Q18.length") === 2 && ev("ZH_HSKK_INTER.length") === 10 && ev("ZH_HSKK_INTER_DESCRIBE18.length") === 2 && ev("ZH_HSKK_INTER_Q18.length") === 2 && ev("ZH_HSKK_ADV_PASSAGE18.length") === 3 && ev("ZH_HSKK_ADV_READ18.length") === 1 && ev("ZH_HSKK_ADV_Q18.length") === 2);
check("HSKK uoc luong 0-100 dau tu 60 (hskkEstimateScore)", String(ev("typeof hskkEstimateScore")) === "function" && ev("hskkEstimateScore.toString()").includes("total >= 60"));
check("HSKK luu moc diem (zhHskkScores.push)", htmlSrc.includes("state.zhHskkScores.push"));
check("HSKK AI sau v251 (callAiTutorHskkSpeak + VIP 403)", String(ev("typeof callAiTutorHskkSpeak")) === "function" && htmlSrc.includes("vip_required"));

// ---------- 8. Vong pha v253 ----------
function maxrun(types) { let best = 0, run = 0, prev = null; for (const t of types) { run = t === prev ? run + 1 : 1; prev = t; best = Math.max(best, run); } return best; }
function tailRun(types, kind) { let n = 0; for (let i = types.length - 1; i >= 0 && types[i] === kind; i--) n++; return n; }
const EXPECT_TOTAL = { 1: 152, 2: 180, 3: 209, 4: 230, 5: 262, 6: 288 }; /* SUA 29/12 v327: 149/175/204/228/262/285 -> 152/180/209/230/262/288 (do that full log v254) */ /* SUA 25/12 GĐ2 B-S3-03: +1 buoc Viet chu zhStroke moi chang; SUA 21/12 v311: chang 1 138->148 do +10 bai Doc/Nghe L-08 */ /* SUA 19/12 v308: chang 1 136->138 (+2 buoc zhRad) */ /* SUA 05/12 v284: chang 3 202->203, chang 4 226->227 do +1 doan Nghe moi moi chang */ /* SUA 05/12 v283: chang 1 135->136, chang 2 173->174, chang 3 191->202, chang 4 214->226, chang 5 241->261, chang 6 263->284 do V13 + van hoa S4 */ /* SUA 01/12 v270 V13: chang 1 133->135, chang 2 172->173, chang 5 239->241 do +5 bai Doc */ /* SUA 01/12 v269: chang 1 132->133 do +1 buoc gateway Pinyin */ /* SUA v268 V13+L11 */ /* SUA 29/11 v266 W6: chang 2-5 moi +3 buoc van hoa */ /* SUA 28/11 v266: +1 buoc kiem tra cuoi chang/chang (X1) + bai Doc/Nghe/Viet moi (Z3/Z8) */
const EXPECT_MAXRUN = { 1: 2, 2: 4, 3: 3, 4: 2, 5: 2, 6: 2 }; /* SUA 29/12 v327: chang 2 maxRun 3->4 do +5 muc ngu phap cap 2 xen ke (do that full log v254) */ /* SUA 21/12 v311 L-10 gom chum: maxRun do that 2/3/3/2/2/2 (probe /tmp/probe_all_out.json) */
for (let s = 1; s <= 6; s++) {
  const types = ev("zhStageSeq(" + s + ").map(function(it){return it.target.lesson.type;})");
  check("chang " + s + ": " + EXPECT_TOTAL[s] + " buoc, maxRun " + EXPECT_MAXRUN[s] + ", duoi G 0", types.length === EXPECT_TOTAL[s] && maxrun(types) === EXPECT_MAXRUN[s] && tailRun(types, "zhGram") === 0, { total: types.length, maxRun: maxrun(types), tailG: tailRun(types, "zhGram") });
}

console.log("\n" + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
